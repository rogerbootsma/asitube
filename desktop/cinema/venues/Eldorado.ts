import { cabinGuests } from './cabinGuests'
import { ownBody } from './ownBody'
import { foxRider, catRider } from './foxRider'
import { eyeAt } from '../places'
import * as T from 'three'
import { chauffeur } from '../avatars/Chauffeur'
import { passenger } from '../avatars/Passenger'
import { finish, mesh, paint, disposeStage, type Frame } from '../stage'
import { cabinData } from './cabinData'

type Header = {
  meshes: [string, string, number, number, number, number, number][]
  images: Record<string, number>
}

// Assign materials only to stationary interior meshes. Keep the exterior paint,
// glass, mirrors, existing animated wheel and gauges on their release surfaces.
export function upholsteryZone(name: string, material: string) {
  if (material === 'Leather') {
    if (/^Leather_(F_seat_0[15]|R_seat_01)/.test(name)) return 1
    if (/^Leather_(F_seat_03|R_seat_0[234])/.test(name)) return 0
    if (/F_seat_06/.test(name)) return 18
    if (/seat/.test(name)) return 2
    return /doors|side/.test(name) ? 4 : 3
  }
  if (material === 'Plastic_color') return /Seats/.test(name) ? 18 : /Steering/.test(name) ? 16 : 5
  if (material === 'Fabric' || material === 'Fabric_02') return 6
  if (material === 'Wood') return 7
  if (material === 'Metal - Chrome' && /Interior_lines|Dash_frames|seats|Steering_lines/.test(name)) return 17
}

// Preserve indexed corner normals and UV seams. Positions are float32 deltas
// coded as unsigned integers so reconstruction is exact, even across sign changes.
function unpack(bytes: Uint8Array) {
  const n = new DataView(bytes.buffer).getUint32(0, true)
  let at = 4 + n
  const header: Header = JSON.parse(new TextDecoder().decode(bytes.subarray(4, at)))
  function planes(count: number, width: number) {
    const b = new Uint8Array(count * width)
    for (let p = 0; p < width; p++) for (let i = p; i < b.length; i += width) b[i] = bytes[at++]
    return b.buffer
  }
  const shapes = header.meshes.map(([name, material, original, count, triangles, length, moving]) => {
    const coords = planes(count, 12)
    const bits = new Uint32Array(coords)
    for (let i = 3; i < bits.length; i++) bits[i] += bits[i - 3]
    const positions = new Float32Array(coords)
    const codes = new Int16Array(planes(count, 4))
    const normals = new Float32Array(count * 3),
      colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const k = i * 3
      // Blender Z up, facing -Y. Three Y up, facing -Z.
      const y = positions[k + 1]
      positions[k] = -positions[k]
      positions[k + 1] = positions[k + 2]
      positions[k + 2] = y
      let x = codes[2 * i] / 2047,
        b = codes[2 * i + 1] / 2047
      const z = 1 - Math.abs(x) - Math.abs(b),
        t = Math.max(0, -z)
      x += x < 0 ? t : -t
      b += b < 0 ? t : -t
      const inv = 1 / Math.sqrt(x * x + b * b + z * z)
      normals[k] = -x * inv
      normals[k + 1] = z * inv
      normals[k + 2] = b * inv
      const occlusion = bytes[at++] / 255
      colors[k] = colors[k + 1] = colors[k + 2] = occlusion
    }
    const uv = header.images[material] ? new Float32Array(planes(count, 8)) : null
    const indices = new Uint16Array(triangles * 3)
    const end = at + length
    let index = 0
    for (let i = 0; i < indices.length; i++) {
      let a = bytes[at++],
        v = a & 127,
        s = 7
      while (a >= 128) {
        a = bytes[at++]
        v |= (a & 127) << s
        s += 7
      }
      index += (v >>> 1) ^ -(v & 1)
      if (index < 0 || index >= count || count > 65535) throw Error(name)
      indices[i] = index
    }
    if (at !== end) throw Error(name)
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.BufferAttribute(positions, 3))
    geo.setAttribute('normal', new T.BufferAttribute(normals, 3))
    geo.setAttribute('color', new T.BufferAttribute(colors, 3))
    if (uv) geo.setAttribute('uv', new T.BufferAttribute(uv, 2))
    return { name, material, original, geo, indices, moving }
  })
  const images = Object.entries(header.images).map(([name, size]) => {
    const blob = new Blob([bytes.slice(at, at + size)], { type: 'image/jpeg' })
    at += size
    return createImageBitmap(blob, { imageOrientation: 'flipY' }).then(
      (image) => [name, image] as const,
    )
  })
  if (at !== bytes.length) throw Error('Cabin byte count')
  return { shapes, images }
}
export async function loadEldorado(trim: T.BufferGeometry, road?: T.Mesh) {
  const bytes = await cabinData()
  if (!bytes) return null
  const { shapes, images } = unpack(bytes)
  const maps = Object.fromEntries(await Promise.all(images))
  const root = new T.Scene(),
    body = new T.Scene(),
    wheel = new T.Group()
  root.add(body)
  body.add(wheel)
  if (road) body.add(road)
  const leather = finish(paint(0xedd3a9, 21), 'leather')
  const vinyl = finish(paint(0xd5b98a, 29), 'leather')
  const enamel = finish(paint(0x722331, 86), 'paint')
  const glass = new T.MeshBasicMaterial({
    color: 0xbce7ff,
    transparent: true,
    opacity: 0.047,
    depthWrite: false,
  })
  glass.userData.finish = 13
  const surfaces: Record<string, T.MeshPhongMaterial | T.MeshBasicMaterial> = {
    Leather: leather,
    Plastic_color: vinyl,
    Carpaint: enamel,
    Fabric: paint(0x6a4432, 3),
    Fabric_02: paint(0x352720, 4),
    Glass_white: glass,
    Glass_red: glass,
    'Metal - Chrome': finish(paint(0xf6e9d8, 93), 'chrome'),
    Metal_mirror: finish(paint(0xc5cfe3, 105), 'chrome'),
    Metal_satin: finish(paint(0x969493, 40), 'chrome'),
    Metal_Anisotropic: paint(0x98989b, 56),
    Rubber: paint(0x17141a, 14),
    Shadow_planes: paint(0x100d0f, 2),
    Wood: finish(paint(0xffe6ce, 54), 'paint'),
    Gauges: finish(new T.MeshBasicMaterial({ color: 0xffeacd }), 'dial'),
    Badges_1: finish(paint(0xffffff, 78), 'paint'),
  }
  for (const [key, img] of Object.entries(maps)) {
    const map = new T.Texture(img)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    map.needsUpdate = true
    surfaces[key].map = map
  }
  const radius = 0.213 / 0.262
  const pivot = new T.Vector3(-0.4205, 0.865, -0.339)
  const tilt = -0.36
  const toWheel = new T.Matrix4()
    .makeScale(1 / radius, 1 / radius, 1 / radius)
    .multiply(new T.Matrix4().makeRotationX(-tilt))
    .multiply(new T.Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z))
  const upholstery: { geometry: T.BufferGeometry; zone: number }[] = []
  for (const { geo, name, material, indices, moving } of shapes) {
    const mat = surfaces[material]
    if (!mat) throw Error(material)
    mat.side = T.DoubleSide
    const split = indices.length - 3 * moving
    if (moving) {
      const g = split ? geo.clone() : geo
      g.setIndex(new T.BufferAttribute(indices.subarray(split), 1))
      g.applyMatrix4(toWheel)
      mesh(wheel, g, mat).name = name
    }
    if (split) {
      geo.setIndex(new T.BufferAttribute(indices.subarray(0, split), 1))
      const part = mesh(body, geo, mat)
      part.name = name
      const zone = upholsteryZone(name, material)
      if (zone !== undefined) {
        part.userData.upholsteryZone = zone
        upholstery.push({ geometry: geo, zone })
      }
      if (mat === glass) part.renderOrder = 14
    }
  }
  wheel.position.copy(pivot)
  wheel.scale.setScalar(radius)
  body.position.set(0, -1.125, -1.265)
  body.userData.seated = true
  const driver = chauffeur(body, wheel, trim),
    guest = passenger(body, trim),
    cast = cabinGuests(body),
    fox = foxRider(body, wheel),
    cat = catRider(body),
    self = ownBody(body)
  root.matrixAutoUpdate = false
  const look = new T.Matrix4()
  let tracking = 0, last = 0
  function update(f: Frame) {
    // A single off-axis perspective fits the rear-seat view to the display.
    // Preserve the same focal length in X and Y, including on narrow screens.
    const eye = eyeAt(f)
    const front = f.ride?.seat === 1 || f.ride?.seat === 2
    const zoom = Math.min(front ? .84 : 1.05, f.aspect * 0.9)
    body.position.set(-eye.x, -eye.y, -eye.z)
    let shift =
      -0.022 +
      (f.watching ? Math.min(0.33, 0.065 + Math.max(0, f.aspect - 0.52) * 0.53) : 0) +
      Math.max(0, 1.3 - f.aspect) * 0.075
    if (road && !f.twilight) {
      // Slide gently under the movie. Keep the low horizon and road on the same lens.
      const target = Number(!!f.watching)
      const dt = Math.max(0, f.t - last)
      last = f.t
      tracking += (target - tracking) * (f.reduced ? 1 : 1 - Math.exp(-Math.min(dt, 0.075) * 5))
      shift = 0.084 + 0.08 * zoom + 0.06 * tracking + 0.01 * Math.max(0, 1.65 - f.aspect)
    }
    // The cinema's low horizon is only needed when facing the screen.
    if (f.ride) {
      const side = T.MathUtils.smoothstep(Math.abs(f.yaw || 0), .25, 1.5)
      shift = T.MathUtils.lerp(shift, -.06, side) * Math.cos(f.pitch || 0)
    }
    root.matrix.set(zoom, 0, 0, 0, 0, zoom, shift, 0, 0, 0, 1, 0, 0, 0, 0, 1)
    if (road && root.parent && (f.yaw || f.pitch)) {
      // Lens shift belongs in view space, after looking around. Applying it
      // to the world first makes a level road slope away on a side glance.
      look.makeRotationFromEuler(root.parent.rotation)
      root.matrix.multiply(look).premultiply(look.transpose())
    }
    root.matrixWorldNeedsUpdate = true
    leather.color.setHex(f.interior)
    if (f.interior === 0xedd3a9) leather.color.setRGB(0.79, 0.753, 0.56)
    vinyl.color.copy(leather.color).multiplyScalar(0.82)
    leather.userData.acid = vinyl.userData.acid = f.trippy ? f.t : -1
    wheel.rotation.set(tilt, 0, -0.31 * f.bend)
    driver(f)
    guest(f)
    cast(f)
    fox(f); cat(f); self(f, wheel.rotation.z)
  }
  async function prepare(materials: NonNullable<Frame['appearance']>['materials'], signal: AbortSignal) {
    const panels = upholstery.map(({geometry,zone}) => {
      const { position, normal, color } = geometry.attributes
      return { position: position.array as Float32Array, normal: normal.array as Float32Array,
        color: color.array as Float32Array, index: geometry.index!.array, zone }
    })
    const data = await materials.preparePanels(panels, signal)
    signal.throwIfAborted()
    upholstery.forEach(({geometry}, i) => geometry.setAttribute('cabinWork', new T.BufferAttribute(data[i], 4)))
  }
  return { root, update, prepare, dispose: () => disposeStage({ scene: root, update }) }
}
