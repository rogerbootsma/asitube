import * as T from 'three'
import { LoopSubdivision, trimCage, type XYZ } from './geometry/LoopSubdivision'
import type { pose } from './cues'

export type Frame = {
  appearance?: import('./CadillacAppearance').CabinAppearance
  focusCard?: import('./avatars/cardAttention').FlightTarget
  passingCards?: readonly import('./avatars/cardAttention').FlightTarget[]
  passingSide?: number
  ride?: typeof import('./CabinMenu').initialRide
  yaw?: number
  zoom?: number
  pitch?: number
  eye?: number
  actor?: string
  frog?: boolean
  hop?: number
  mouth?: number
  loadCabinCast?: typeof import('./classicAssets').loadCabinCast
  loadFox?: () => Promise<import('../fox/cadillac').CadillacFox>
  peek?: number                         // somebody in front turns round: -1 the driver, 1 the passenger
  loadCat?: () => Promise<import('../cat/cadillac').CadillacCat>
  own?: import('./places').OwnBody
  loadBody?: typeof import('./bodyAssets').loadBody
  actorReady?: (name: string, ok: boolean) => void
  watching?: boolean
  /** The film runs now: not waiting, not paused. */
  playing?: boolean
  flybys?: boolean
  screenTint?: number
  screenZones?: Float32Array | null
  expanded?: boolean
  frameGlow?: number
  atmosphere?: number
  t: number
  aspect: number
  eco: boolean
  selected: string | null
  orbit: import('./orbits').Orbit
  viewer: boolean
  passenger: boolean
  hello: number
  interior: number
  trippy: boolean
  glance: number
  reduced: boolean
  bend: number
  twilight: boolean
  reaction: ReturnType<typeof pose>
}
export type Stage = {
  cancel?: () => void
  scene: T.Scene
  update: (frame: Frame) => void
  pick?: (x: number, y: number) => string | null
}
export const half = Math.tan(Math.PI / 6)
export function random(seed = 64) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

export function mesh<M extends T.Material>(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  material: M,
  x = 0,
  y = 0,
  z = 0,
  w = 1,
  h = 1,
  d = 1,
) {
  const m = new T.Mesh(geometry, material)
  parent.add(m)
  m.position.set(x, y, z)
  m.scale.set(w, h, d)
  return m
}
// Uniform Catmull-Rom with clamped ends. Hull, coaming and rails share this path.
export function spline(pts: XYZ[], steps: number) {
  const point = (i: number) => new T.Vector3(...pts[Math.max(0, Math.min(i, pts.length - 1))])
  return Array.from({ length: steps + 1 }, (_, j) => {
    const u = (j * (pts.length - 1)) / steps,
      i = Math.floor(u),
      t = u - i
    return point(i)
      .multiplyScalar(1 + t * t * (1.5 * t - 2.5))
      .addScaledVector(point(i - 1), -0.5 * t * (1 - t) ** 2)
      .addScaledVector(point(i + 1), 0.5 * t * (1 + t * (4 - 3 * t)))
      .addScaledVector(point(i + 2), 0.5 * t * t * (t - 1))
  })
}
export function line(parent: T.Object3D, pts: XYZ[], r: number, material: T.Material) {
  const path = spline(pts, pts.length * 5),
    xyz: number[] = [],
    indices: number[] = []
  const up = new T.Vector3(0, 0, 1)
  path.forEach((v, i) => {
    const axis = (path[i + 1] ?? v)
      .clone()
      .sub(path[i - 1] ?? v)
      .normalize()
    if (!i && Math.abs(axis.z) > 0.9) up.set(0, 1, 0)
    const side = axis.clone().cross(up).normalize()
    up.crossVectors(side, axis)
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4,
        k = i * 8 + j,
        l = i * 8 + ((j + 1) % 8)
      xyz.push(
        ...v
          .clone()
          .addScaledVector(up, r * Math.cos(a))
          .addScaledVector(side, r * Math.sin(a))
          .toArray(),
      )
      if (i) indices.push(k - 8, l - 8, k, k, l - 8, l)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return mesh(parent, g, material)
}
export const paint = (color: number, shininess = 24) => new T.MeshPhongMaterial({ color, shininess })
export function finish<TMat extends T.Material>(
  m: TMat,
  kind: 'chrome' | 'paint' | 'leather' | 'dial' | 'lights' | 'deck',
) {
  m.userData.finish = ['', 'chrome', 'paint', 'leather', 'dial', 'lights', 'deck'].indexOf(kind)
  return m
}
export const glow = (color: number) => new T.MeshBasicMaterial({ color })

// Bake static transforms and colour into one buffer for repeated props.
export function batch() {
  const positions: number[] = [],
    normals: number[] = [],
    colors: number[] = []
  function add(
    shape: T.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rz = 0,
    ry = 0,
    rx = 0,
  ) {
    const g = shape.index ? shape.toNonIndexed() : shape.clone()
    g.scale(w, h, d).rotateZ(rz).rotateY(ry).rotateX(rx).translate(x, y, z)
    const rgb = new T.Color(color)
    for (let i = 0; i < g.attributes.position.count; i++) {
      for (const [attr, dest] of [
        [g.attributes.position, positions],
        [g.attributes.normal, normals],
      ] as const)
        dest.push(attr.getX(i), attr.getY(i), attr.getZ(i))
      colors.push(rgb.r, rgb.g, rgb.b)
    }
    g.dispose()
  }
  function geometry() {
    const g = new T.BufferGeometry()
    for (const [name, data] of Object.entries({ position: positions, normal: normals, color: colors }))
      g.setAttribute(name, new T.Float32BufferAttribute(data, 3))
    return g
  }
  return { add, geometry }
}

export function sky(scene: T.Scene, body: string, panorama = false) {
  const mat = new T.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      bend: { value: 0 },
      atmosphere: { value: 0 },
      drop: { value: 0 },
      eco: { value: false },
    },
    depthWrite: false,
    vertexShader: panorama
      ? `varying vec3 dir;
      void main(){
        vec2 screen=position.xy/vec2(1000.,300.);
        vec3 ray=vec3(screen.x/projectionMatrix[0][0],screen.y/projectionMatrix[1][1],-1.);
        dir=ray*mat3(modelViewMatrix);
        gl_Position=vec4(screen,.99999,1.);
      }`
      : `varying vec3 dir;
      void main(){dir=(modelViewMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 dir;
      uniform float time,drop,bend,aspect,atmosphere;
      uniform bool eco;
      float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      float fbm(vec2 p){
        float a=.5,v=0.;
        for(int i=0;i<6;i++){
          if(eco && i==4)break;
          v+=a*noise(p);
          p=mat2(1.6,-1.22,1.22,1.6)*p+13.54;
          a*=.52;
        }
        return v;
      }
      void main(){
        vec2 p=dir.xy/max(.5,-dir.z)+vec2(0.,drop);
        ${body}
        gl_FragColor=vec4(col,1.);
      }`,
  })
  const skyPlane = mesh(scene, new T.PlaneGeometry(2000, 600), mat, 0, 0, -230)
  skyPlane.renderOrder = -10
  skyPlane.frustumCulled = false
  return mat.uniforms
}

export function dust(scene: T.Scene, count: number, color: number, size: number, near = false) {
  const rand = random(count),
    coords: number[] = []
  for (let i = 0; i < count; i++) {
    const z = near ? 2 + rand() * 12 : 100 + rand() * 60
    coords.push((rand() - 0.5) * z * 3, (rand() - 0.5) * z * 1.6, -z)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  const points = new T.Points(
    geo,
    new T.PointsMaterial({
      color,
      size,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  points.renderOrder = 10
  scene.add(points)
  return points
}

export function room(ambient: number, key: number, companion = true) {
  const scene = new T.Scene()
  const light = new T.DirectionalLight(key, 2.1)
  light.position.set(-5, 7, 3)
  const fill = new T.HemisphereLight(ambient, 0xa18ca7, 1.5)
  scene.add(fill, light)
  const trim = LoopSubdivision(trimCage(), 2)
  const ball = new T.SphereGeometry(1, 28, 16)
  if (!companion) return { scene, light, fill, trim, ball, animate: () => {} }
  const bot = new T.Group(),
    head = new T.Group()
  scene.add(bot)
  bot.add(head)
  const shell = paint(0x70798b, 60),
    glass = paint(0x10162a, 90),
    accent = paint(0xc48547),
    cyan = glow(0xffdeb0)
  mesh(bot, ball, shell, 0, -0.8, 0, 0.53, 0.58, 0.42)
  mesh(bot, ball, glass, 0, -0.35, 0, 0.31, 0.26, 0.31)
  mesh(bot, ball, cyan, 0, -0.74, 0.405, 0.1, 0.1, 0.04)
  mesh(head, ball, shell, 0, 0, 0, 0.72, 0.56, 0.58)
  mesh(head, ball, glass, 0, 0, 0.22, 0.66, 0.45, 0.43)
  const eyes = [-1, 1].map((s) => {
    mesh(head, ball, accent, s * 0.692, 0, 0, 0.097, 0.21, 0.23)
    mesh(bot, ball, accent, s * 0.51, -0.76, 0, 0.14, 0.29, 0.21).rotation.z = s * 0.3
    return mesh(head, ball, cyan, s * 0.21, 0.02, 0.622, 0.045, 0.125, 0.045)
  })
  line(
    head,
    [
      [-0.6, 0.24, 0.21],
      [-0.52, 0.62, 0.03],
      [0, 0.71, 0],
      [0.52, 0.62, 0.03],
      [0.6, 0.24, 0.21],
    ],
    0.034,
    accent,
  )
  function animate(f: Frame) {
    bot.visible = f.viewer
    const a = f.reaction
    bot.position.set(half * f.aspect * 0.74, -0.438, -1)
    bot.scale.setScalar(0.092 * Math.min(1, f.aspect * 1.25))
    bot.rotation.y = -0.65
    bot.rotation.x = -0.24
    head.rotation.set(a.pitch, 0, a.roll)
    head.position.y = a.rise
    eyes.forEach((e) => (e.scale.y = 0.125 * a.eyes))
  }
  return { scene, light, fill, trim, ball, animate }
}

export function disposeStage({ scene, cancel }: Stage) {
  cancel?.()
  const resources = new Set<{ dispose: () => void }>()
  scene.traverse((obj) => {
    obj.userData.releasePassengers?.()
    obj.userData.releaseFox?.()
    obj.userData.releaseCat?.()
    obj.userData.releaseBody?.()
    if (obj instanceof T.Scene) obj.userData.disposed = true
    if (obj instanceof T.Mesh || obj instanceof T.Points || obj instanceof T.Line) {
      resources.add(obj.geometry)
      if (obj instanceof T.InstancedMesh) resources.add(obj)
      for (const mat of [obj.material].flat()) {
        resources.add(mat)
        if (mat.map) {
          resources.add(mat.map)
          mat.map.image?.close?.()
        }
      }
    }
  })
  resources.forEach((r) => r.dispose())
  scene.clear()
}
