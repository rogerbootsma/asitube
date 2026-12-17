import { passenger } from '../avatars/Passenger'
import * as T from 'three'
import { batch, dust, finish, mesh, paint, random, room, sky, type Stage } from '../stage'
import { highway } from '../shaders/highway'
import { cockpit } from './Cockpit'
import { loadEldorado } from './Eldorado'
import { LoopSubdivision, trimCage } from '../geometry/LoopSubdivision'

export function Desert(ready = () => {}): Stage {
  const { scene, trim } = room(0x9baccf, 0xffd5a5, false)
  const route = highway(scene)
  const fog = new T.FogExp2(0x9c5e65, 0.019)

  const air = sky(
    scene,
    `
    vec3 col=mix(vec3(1.,.55,.29),vec3(.59,.22,.43),smoothstep(.0,.22,p.y));
    col=mix(col,vec3(.045,.056,.21),smoothstep(.13,.56,p.y));
    float d=distance(p,vec2(drop>0.?-.17:-.64,drop>0.?.088:.13));
    col+=vec3(1.,.75,.34)*(.35*exp(-d*9.)+(1.-smoothstep(.066,.069,d)));
    vec2 q=p*vec2(4.,38.)+time*.008;
    col+=.13*vec3(1.,.67,.51)*smoothstep(.56,.85,noise(q)+noise(q*3.)*.23);
  `,
    true,
  )
  const sunset = scene.children.at(-1)!
  const stars = dust(scene, 2200, 0xffebdc, 1.2)
  stars.material.fog = false
  const sand = new T.PlaneGeometry(240, 130, 180, 90).rotateX(-Math.PI / 2).translate(0, -2.55, -63)
  const p = sand.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i)
    const h = T.MathUtils.smoothstep(Math.max(Math.abs(x) * 2, -z), 27, 64)
    p.setY(
      i,
      -2.55 +
        h *
          (6 +
            3 * Math.sin(x * 0.13 + z * 0.11) +
            1.4 * Math.cos(z * 0.32 - x * 0.08) +
            0.63 * Math.sin(x * 0.42)),
    )
  }
  sand.computeVertexNormals()
  const dunes = mesh(scene, sand, paint(0x9c4844, 2))

  const fleet = createFleet()
  scene.add(fleet)
  const spill = new T.PointLight(0xffbf89, 2, 3.8)
  spill.position.set(0, -0.22, -3.35)
  scene.add(spill)
  scene.name = 'loading'
  let active = true,
    interior: ReturnType<typeof cockpit> | undefined
  loadEldorado(trim, route?.road)
    .then((car) => {
      if (!active) {
        car?.dispose()
        return
      }
      if (car) {
        car.root.userData.cabinLayer = true
        if (route?.road) route.road.userData.cabinLayer = false
        scene.userData.hasCabin = true
        scene.add(car.root)
        scene.name = 'eldorado'
        interior = car.update
      } else installClassic()
      ready()
    })
    .catch((e) => {
      if (!active) return
      console.warn('Using classic cabin', e)
      installClassic()
      ready()
    })
  function installClassic() {
    const cabin = new T.Scene()
    cabin.userData.cabinLayer = true
    scene.userData.hasCabin = true
    scene.add(cabin)
    const guest = passenger(cabin, trim),
      classic = cockpit(cabin, trim)
    scene.name = 'starlight'
    interior = (f) => {
      classic(f)
      guest(f)
    }
  }
  const beacons = roadside(scene, fleet)
  return {
    scene,
    cancel() {
      active = false
    },
    update(f) {
      // Inverse view rotation at the rear seat. The sky samples world directions.
      scene.rotation.set(-(f.pitch || 0), -(f.yaw || 0), 0, 'XYZ')
      scene.position.y = scene.name === 'starlight' ? -(f.eye || 0) * 0.62 : 0
      const portrait = f.aspect < 1.16
      const shear = portrait ? 0.048 : 0
      for (const m of [dunes, fleet]) {
        m.matrixAutoUpdate = false
        m.matrix.makeShear(0, 0, 0, 0, 0, shear)
        m.matrixWorldNeedsUpdate = true
      }
      scene.fog = f.twilight ? fog : null
      fleet.visible = dunes.visible = sunset.visible = f.twilight
      // The desktop shader already draws its stars behind the planet.
      stars.visible = !route || f.twilight
      scene.userData.rim = f.ride?.enabled ? f.ride : null
      interior?.(f)
      route?.update(f)
      beacons.visible = f.twilight
      beacons.matrixAutoUpdate = false
      beacons.matrix.makeShear(0, 0, 0, 0, 0, shear)
      beacons.matrixWorldNeedsUpdate = true
      air.drop.value = shear
      air.time.value = f.t
      stars.geometry.setDrawRange(0, f.eco ? 800 : 2200)
      spill.intensity = 2 + 0.28 * Math.sin(f.t * 1.5)
    },
  }
}
// Transparent lamp halos are a single points pass. The 40 bodies, trim,
// windows, lamp housings and tyres remain a single instanced draw.
function roadside(scene: T.Scene, fleet: T.InstancedMesh) {
  const group = new T.Group()
  scene.add(group)
  const matrix = new T.Matrix4(),
    xyz: number[] = [],
    colors: number[] = []
  for (let i = 0; i < fleet.count; i++) {
    fleet.getMatrixAt(i, matrix)
    const front = i % 5 === 1
    for (const s of [-1, 1]) {
      const v = new T.Vector3((front ? 0.72 : 0.814) * s, 0.61, front ? -2.18 : 2.18).applyMatrix4(
        matrix,
      )
      xyz.push(...v.toArray())
      colors.push(...new T.Color(front ? 0xffdda3 : 0xff361b).toArray())
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const halos = new T.Points(
    geo,
    new T.PointsMaterial({
      vertexColors: true,
      size: 28,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  halos.material.userData.finish = 7
  halos.renderOrder = 12
  group.add(halos)
  const c = document.createElement('canvas')
  c.width = 640
  c.height = 340
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#150e1c'
  ctx.fillRect(0, 0, 640, 340)
  ctx.strokeStyle = '#ff5948'
  ctx.shadowColor = '#ff2400'
  ctx.shadowBlur = 14
  ctx.lineWidth = 7
  ctx.strokeRect(12, 12, 616, 316)
  ctx.font = 'italic 100px Georgia'
  ctx.fillStyle = '#ffc579'
  ctx.textAlign = 'center'
  ctx.fillText('Starlight', 320, 123)
  ctx.shadowColor = '#10e7fb'
  ctx.fillStyle = '#baf9ff'
  ctx.font = 'bold 72px Georgia'
  ctx.fillText('D R I V E - I N', 320, 218)
  ctx.fillStyle = '#ffda7e'
  ctx.shadowColor = '#ff9921'
  for (let i = 0; i < 12; i++) {
    ctx.beginPath()
    ctx.arc(57 + i * 48, 280, 8, 0, 7)
    ctx.fill()
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  mesh(group, new T.PlaneGeometry(6.7, 3.55), new T.MeshBasicMaterial({ map }), 11, 1.95, -20)
  for (const x of [9, 13]) mesh(group, new T.BoxGeometry(0.14, 3, 0.14), paint(0x28121b), x, -1.25, -20)
  return group
}
export function createFleet() {
  const cars = batch()
  const soft = LoopSubdivision(trimCage(), 1)
  cars.add(soft, 0x211728, 0, 0.47, 0, 2.1, 0.56, 4.2)
  cars.add(soft, 0x1b2230, 0, 0.84, -0.06, 1.76, 0.64, 1.88)
  cars.add(soft, 0x553749, 0, 1.15, -0.06, 1.65, 0.108, 1.94)
  cars.add(soft, 0x9e8a7f, 0, 0.29, 2.05, 2.08, 0.105, 0.15)
  for (const s of [-1, 1]) {
    cars.add(soft, 0x4e2730, 0.9 * s, 0.72, 1.31, 0.155, 0.33, 1.53)
    cars.add(soft, 0xff4024, 0.814 * s, 0.6, 2.063, 0.285, 0.119, 0.084)
    cars.add(soft, 0xffdd90, 0.72 * s, 0.59, -2.066, 0.36, 0.175, 0.1)
    for (const z of [-1, 1]) cars.add(soft, 0x0d1017, 0.88 * s, 0.32, z * 1.21, 0.33, 0.64, 0.65)
  }
  const fleet = new T.InstancedMesh(
    cars.geometry(),
    finish(new T.MeshPhongMaterial({ vertexColors: true }), 'lights'),
    40,
  )
  const rand = random()
  for (let i = 0; i < 40; i++) {
    const row = Math.floor(i / 8),
      x = ((i % 8) - 3.5) * 3.1
    fleet.setMatrixAt(
      i,
      new T.Matrix4()
        .makeRotationY(x * 0.022 + (i % 5 === 1 ? Math.PI : 0))
        .setPosition(x, -2.55, -12.8 - row * 5.2 - rand() * 0.55),
    )
  }
  fleet.name = 'Drive-in • 40 cars'
  return fleet
}
