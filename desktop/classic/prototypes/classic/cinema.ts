import * as THREE from 'three'
import { createFilmView } from './filmView'
import { createPacer } from '../../quality'
import { createFilm, type Film } from './film'
import { createFittings } from './fittings'
import { createFoyer } from './foyer'
import { createLens } from './lensing'
import { createLight, type AssetLoader } from './light'
import { door, eyeTop, floorAt, hallway, lens as projector, places, room, screen, stage, tier } from './plan'
import { createRoom } from './room'
import { buildSeat, shapes, type Shape } from './seatShape'
import { covers, createWardrobe, drawScroll, lookOf, toneOf } from './wear'

// ---------------------------------------------------------------------------
// The classic cinema. Sixty seats, any cover and color on each of them.
//
//   const cinema = createClassicCinema(canvas, { load })
//   await cinema.ready
//   cinema.dress([12, 13], { cover: 'velvet', color: '#1746c8' }, { from: 12 })
//   cinema.film.show('orbit')
//   cinema.go('center')
// ---------------------------------------------------------------------------
export type Outfit = { cover: string; shade?: string; color?: string; shape: Shape }
export type RoomTheme = { name: string; swatch: string; curtain: number; carpet: number; wood: number; wall: number; lamp: number; seat: string }
export const themes: Record<string, RoomTheme> = {
  classic: { name: 'Classic red', swatch: '#a30f1f', curtain: 0x7c0a1e, carpet: 0x4a3a62, wood: 0x85512c, wall: 0x3a3f4c, lamp: 0xffa655, seat: '#a90d28' },
  midnight: { name: 'Midnight blue', swatch: '#1c3a9c', curtain: 0x142a80, carpet: 0x1c2136, wood: 0x6a4630, wall: 0x1e2430, lamp: 0xffb870, seat: '#1d3fb0' },
  emerald: { name: 'Emerald', swatch: '#0c6a48', curtain: 0x0a5136, carpet: 0x2a2a20, wood: 0xa8682e, wall: 0x232a28, lamp: 0xffaf58, seat: '#0d7350' },
  plum: { name: 'Plum', swatch: '#6b1f78', curtain: 0x561a66, carpet: 0x2a1c30, wood: 0x7a4428, wall: 0x29232f, lamp: 0xff9a62, seat: '#7c2a90' },
  gold: { name: 'Golden age', swatch: '#c48a2a', curtain: 0xa06a1a, carpet: 0x4a1c1c, wood: 0x6e3a1c, wall: 0x2e2622, lamp: 0xffb052, seat: '#c08a28' },
  noir: { name: 'Black box', swatch: '#26262b', curtain: 0x17171b, carpet: 0x1a1a1e, wood: 0x2c2826, wall: 0x18191d, lamp: 0xe8dccc, seat: '#3a3a42' },
}
export const views: Record<string, { name: string; at: number[]; look: number[]; fov: number; side?: number }> = {
  center: { name: 'Center aisle', at: [0, 3.75, 6.7], look: [0, 2.95, -9], fov: 48 },
  corner: { name: 'High corner', at: [-5.0, 4.3, 6.9], look: [1.3, 1.75, -5.6], fov: 62 },
  stage: { name: 'From the wall', at: [0, 2.5, -9.6], look: [0, 2.05, 6], fov: 62 },
  aisle: { name: 'Right aisle', at: [2.95, 3.25, 6.1], look: [2.9, 2.35, -4], fov: 58 },
  velvet: { name: 'Seat close-up', at: [3.95, 1.18, -3.75], look: [2.3, 0.84, -1.6], fov: 50 },
  walkway: { name: 'Between the rows', at: [-3.35, 2.42, 2.85], look: [2.4, 1.45, 1.75], fov: 60 },
  doors: { name: 'The doors', at: [1.7, 3.85, 2.6], look: [4.75, 2.75, 8.1], fov: 50, side: 1 },
  hallway: { name: 'Hallway', at: [4.38, 3.45, 9.0], look: [4.32, 3.3, 15.3], fov: 62, side: 1 },
  middle: { name: 'Best seat', at: [0.45, 2.27, 3.3], look: [0, 3.35, -11.4], fov: 60 },
}
export type Lamps = 'house' | 'film' | 'show'
type Seat = Outfit & { tone: THREE.Color; from: THREE.Color; at: number; fold: number; glow: number; next?: { outfit: Outfit; at: number; done: boolean }; wave: number }

export function createClassicCinema(canvas: HTMLCanvasElement, options: { load: AssetLoader; lite?: boolean; only?: string[]; still?: boolean }) {
  let disposed = false, compiled = false
  type Guests = { draw: () => void; active: () => boolean; reset: () => void; dispose: () => void }
  let guests: Guests | null = null
  const lite = !!options.lite, has = (part: string) => !options.only?.length || options.only.includes(part)
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false, preserveDrawingBuffer: !!options.still })
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
  renderer.toneMapping = THREE.NoToneMapping
  renderer.autoClear = false
  renderer.setClearColor(0, 1)
  const gl = renderer.getContext() as WebGL2RenderingContext, pacer = createPacer(gl)
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1, 0.05, 40)
  scene.matrixAutoUpdate = false
  const film = createFilm(renderer, lite), filmMap = { value: film.texture as THREE.Texture }
  const light = createLight(renderer, filmMap, options.load), scroll = drawScroll(lite ? 512 : 1024)
  const lens = createLens(renderer, filmMap, lite)
  lens.haze = has('beam'); lens.glow = has('glow')
  const hall = createRoom(renderer, light.shared, scroll, lite)
  const foyer = createFoyer(hall.shared)
  const fittings = createFittings(hall.shared)
  scene.add(hall.group, foyer.group); hall.parts.foyer = foyer.group; hall.group.add(fittings.mesh); hall.parts.fittings = fittings.mesh
  for (const [name, o] of Object.entries(hall.parts)) if (name !== 'stageCurtain') o.visible = has(name === 'shell' || name === 'screen' ? name : 'room') || has(name)
  hall.show.screen = has('screen')

  // Seats: positions and colors live in one tiny texture, the list of who wears
  // what in another. One draw per cover, however many seats wear it.
  const table = new Float32Array(64 * 4 * 4), list = new Float32Array(64 * 4)
  const dataMap = (a: Float32Array, w: number, h: number) => { const t = new THREE.DataTexture(a, w, h, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t }
  const seatMap = dataMap(table, 64, 4), orderMap = dataMap(list, 64, 1)
  const wardrobe = createWardrobe(renderer, light.shared, seatMap, orderMap, scroll, lite)
  const models = new Map<Shape, THREE.InstancedBufferGeometry>()
  const model = (s: Shape) => { if (!models.has(s)) models.set(s, buildSeat(s)); return models.get(s)! }
  // Every seat opens in the same outfit: one model, one leather, sixty times.
  const house: Outfit = { cover: 'lounge', color: '#86101f', shape: 'classic' }
  const base = (o: Partial<Outfit>): Outfit => ({ ...house, ...o })
  const seats: Seat[] = places.map(() => ({ ...base({}), tone: new THREE.Color(house.color), from: new THREE.Color(house.color), at: -9, fold: 0, glow: 0, wave: -9 }))
  type Level = { mesh: THREE.Mesh; depth: THREE.Mesh; own: THREE.RawShaderMaterial[] }
  type Batch = { levels: Level[]; layers: number; ids: number[] }
  const batches = new Map<string, Batch>(), prepared = new Map<string, Promise<THREE.RawShaderMaterial>>()
  const coverKey = (o: Outfit) => o.cover + '/' + (o.shade ?? ''), batchKey = (o: Outfit) => o.shape + '|' + coverKey(o)
  const depthMaterial = wardrobe.depth()
  const holder = new THREE.Group()
  scene.add(holder)
  // Prepares a cover in the background, so the picture never stops for it.
  function prepare(o: Outfit) {
    const key = coverKey(o)
    let p = prepared.get(key)
    if (!p) {
      const m = wardrobe.material(o.cover, o.shade), g = new THREE.InstancedBufferGeometry(), src = model(o.shape)
      Object.assign(g.attributes, src.attributes); g.index = src.index; g.instanceCount = 1
      const probe = new THREE.Mesh(g, m), s = new THREE.Scene(); probe.frustumCulled = false; s.add(probe)
      renderer.setRenderTarget(lens.main)
      p = Promise.all([renderer.compileAsync(s, camera), wardrobe.fabric(o.cover)]).then(() => m)
      prepared.set(key, p)
    }
    return p
  }
  // The same program and settings, with its own place in the seat list.
  const share = (m: THREE.RawShaderMaterial) => new THREE.RawShaderMaterial({ name: m.name, glslVersion: THREE.GLSL3, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, depthFunc: m.depthFunc, colorWrite: m.colorWrite, uniforms: { ...m.uniforms, base: { value: 0 } } })
  const readyCovers = new Map<string, THREE.RawShaderMaterial>()
  let regroup = true, changed = true, chosen = new Set<number>(), hover = -1, now = 0
  function group() {
    regroup = false
    const want = new Map<string, number[]>()
    seats.forEach((s, i) => { const k = batchKey(s); want.set(k, [...(want.get(k) ?? []), i]) })
    for (const [k, b] of batches) if (!want.has(k)) { for (const l of b.levels) { holder.remove(l.mesh, l.depth); l.mesh.geometry.dispose(); l.depth.geometry.dispose(); l.own.forEach((m) => m.dispose()) } batches.delete(k) }
    for (const [k, ids] of want) {
      let b = batches.get(k)
      if (!b) {
        const s = seats[ids[0]], src = model(s.shape), look = readyCovers.get(coverKey(s))!
        const levels = (src.userData.levels as THREE.BufferAttribute[]).map((index) => {
          const make = (m: THREE.RawShaderMaterial, turn: number) => { const g = new THREE.InstancedBufferGeometry(); Object.assign(g.attributes, src.attributes); g.index = index; const o = new THREE.Mesh(g, m); o.renderOrder = turn; o.frustumCulled = false; o.matrixAutoUpdate = false; return o }
          const own = [share(look), share(depthMaterial)], l = { mesh: make(own[0], 1), depth: make(own[1], -2), own }
          holder.add(l.mesh, l.depth)
          return l
        })
        b = { levels, layers: look.uniforms.layers.value as number, ids }
        batches.set(k, b)
      }
      b.ids = ids
    }
  }
  // Which seats are in view, the nearest first, and how finely each is drawn.
  // Nobody should see the change: the lighter models stray less than a pixel.
  const ball = new THREE.Sphere(new THREE.Vector3(), 0.98), stray = [0, 0.0011, 0.0032, 0.0065]
  let stats = { seats: 0, triangles: 0 }
  function arrange(px: number) {
    const far = places.map((p) => { ball.center.set(p.x, p.y + 0.58, p.z - 0.27); return seen.intersectsSphere(ball) ? Math.max(0.3, ball.center.distanceTo(camera.position) - 0.6) : -1 })
    let n = 0, moved = false; stats = { seats: 0, triangles: 0 }
    for (const b of batches.values()) {
      const near = b.ids.filter((i) => far[i] >= 0).sort((a, c) => far[a] - far[c]), at = b.levels.map(() => [] as number[])
      for (const i of near) { let k = b.levels.length - 1; while (k > 0 && (stray[k] * px) / far[i] > 0.8) k--; at[k].push(i) }
      b.levels.forEach((l, k) => {
        const ids = at[k]
        l.mesh.visible = l.depth.visible = ids.length > 0
        l.own.forEach((m) => { m.uniforms.base.value = n })
        ;(l.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = ids.length * b.layers
        ;(l.depth.geometry as THREE.InstancedBufferGeometry).instanceCount = ids.length
        stats.seats += ids.length; stats.triangles += (ids.length * (1 + b.layers) * l.mesh.geometry.index!.count) / 3
        for (const id of ids) { if (list[4 * n] !== id) { list[4 * n] = id; moved = true } n++ }
      })
    }
    if (moved) orderMap.needsUpdate = true
  }
  const cover = (o: Outfit) => toneOf(o.cover, o.shade, new THREE.Color(o.color ?? '#a90d28'))
  function writeSeats() {
    let busy = false
    const tint = light.seatTint.image.data as unknown as Float32Array
    seats.forEach((s, i) => {
      if (s.next && now >= s.next.at) {
        // The cushion tips up, the cover changes, the cushion comes down.
        const t = (now - s.next.at) / 0.42, newCover = batchKey(s) !== batchKey({ ...s, ...s.next.outfit })
        if (!newCover || t >= 1) {
          s.from.copy(s.tone); s.at = now
          Object.assign(s, { shade: undefined, ...s.next.outfit }); s.tone = cover(s)
          if (newCover) { regroup = true; s.from.copy(s.tone) }
          s.next = undefined
        } else { const k = Math.min(1, t); s.fold = k * k * (3 - 2 * k) }
      } else if (!s.next && s.fold > 0) s.fold = Math.max(0, s.fold - Math.max(0.004, step * 2.6 * (0.25 + s.fold)))
      const w = now - s.wave; s.glow = w > 0 && w < 1.3 ? Math.sin((w / 1.3) * Math.PI) ** 2 : 0
      const k = Math.min(1, Math.max(0, (now - s.at) / 0.6)), p = places[i]
      if (s.next || s.fold > 0 || k < 1 || w < 1.3) busy = true
      table.set([p.x, p.y, p.z, k * k * (3 - 2 * k)], i * 4)
      table.set([s.tone.r, s.tone.g, s.tone.b, 1], (64 + i) * 4)
      table.set([s.from.r, s.from.g, s.from.b, 1], (128 + i) * 4)
      table.set([s.fold, s.glow, chosen.has(i) ? 1 : hover === i ? 0.55 : 0, (p.end ? 1 : 0) + (p.col < 2 || p.col > 8 ? 2 : 0)], (192 + i) * 4)
      const mix = (a: number, b: number) => (a + (b - a) * k) * 1
      tint.set([mix(s.from.r, s.tone.r) + s.glow * 2, mix(s.from.g, s.tone.g) + s.glow * 1.3, mix(s.from.b, s.tone.b) + s.glow * 0.5, 1], i * 4)
    })
    seatMap.needsUpdate = light.seatTint.needsUpdate = true
    return busy
  }

  // Lamps, room colors and the stage curtain glide to where they should be.
  const level = { globes: 1, ceiling: 1, stairs: 1, film: 1, open: 1, exposure: 1, throws: 1.2, shown: 0, shine: 1, polish: 0, left: 0, right: 0 }, goal = { ...level }
  const tone = { lamp: new THREE.Color(), curtain: new THREE.Color(), carpet: new THREE.Color(), wood: new THREE.Color(), wall: new THREE.Color() }
  const aim = { lamp: new THREE.Color(), curtain: new THREE.Color(), carpet: new THREE.Color(), wood: new THREE.Color(), wall: new THREE.Color() }
  // Lamps follow the film by themselves, until somebody picks a light by hand.
  let follow = true, told: boolean | null = null
  const autoLamps = (): Lamps => film.film === 'none' ? 'house' : (film.film === 'player' ? told ?? true : film.moving) ? 'film' : 'show'
  let themeNow = 'classic', lampsNow: Lamps = 'house'
  function theme(id: string, at_once = false) {
    const t = themes[id]; if (!t) return
    themeNow = id
    for (const k of ['lamp', 'curtain', 'carpet', 'wood', 'wall'] as const) { aim[k].set(t[k]); if (at_once) tone[k].copy(aim[k]) }
    changed = true
  }
  function lamps(mode: Lamps, at_once = false) {
    lampsNow = mode
    Object.assign(goal, mode === 'house' ? { globes: 1, ceiling: 1, stairs: 1, film: 1, exposure: 1, throws: 1.2, shine: 1.2 } : mode === 'film' ? { globes: 0.045, ceiling: 0.0, stairs: 0.4, film: 1.15, exposure: 1.35, throws: 4.6, shine: 2.8 } : { globes: 0.45, ceiling: 0.22, stairs: 1, film: 1.1, exposure: 1.15, throws: 2.4, shine: 1.9 })
    if (at_once) Object.assign(level, goal)
    changed = true
  }
  theme('classic', true); lamps('house', true)

  // The visitor
  const pose = { at: new THREE.Vector3(), yaw: 0, pitch: 0, fov: 50 }, away = { yaw: 0, pitch: 0 }
  let trip: null | { from: typeof pose; to: typeof pose; t: number; long: number; lift: number } = null, sitting = -1
  const poseOf = (at: number[], look: number[], fov: number) => {
    const d = new THREE.Vector3(...look).sub(new THREE.Vector3(...at)).normalize()
    return { at: new THREE.Vector3(...at), yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(d.y), fov }
  }
  // Doors open by themselves for a visitor who walks up to them, and close behind.
  const route: (typeof pose)[] = [], byItself = [false, false]; let left2 = -1
  const key = (side: number) => (side ? 'right' : 'left') as 'right' | 'left'
  const doors = (side: number, open: boolean, at_once = false) => { goal[key(side)] = open ? 1 : 0; if (at_once) level[key(side)] = goal[key(side)]; changed = true }
  function near() {
    for (const side of [0, 1]) {
      const d = Math.hypot(pose.at.x - (side ? door.x : -door.x), pose.at.z - door.z)
      if (d < 1.9 && !goal[key(side)]) { byItself[side] = true; doors(side, true) } else if (d > 2.6 && byItself[side]) { byItself[side] = false; doors(side, false) }
    }
  }
  // Into a hallway or out of it the way leads through the door, not the wall.
  function travel(to: typeof pose, at_once = false) {
    route.length = 0
    const out = pose.at.z > room.back, into = to.at.z > room.back
    if (!at_once && out !== into) {
      const s = Math.sign((into ? to : pose).at.x) || 1, side = s > 0 ? 1 : 0, stop = (z: number, by: number[]) => ({ ...poseOf([s * door.x, 3.35, z], by, 60) })
      if (!goal[key(side)]) { byItself[side] = true; doors(side, true) }
      left2 = side
      const corner = [s * door.x, 3.35, 14], far = Math.abs((into ? to : pose).at.x) > hallway.x1
      if (into) { route.push(stop(6.9, [s * door.x, 3.2, 14])); if (far) route.push(poseOf(corner, [s * 9, 3.3, 14.1], 62)) }
      else { if (far) route.push(poseOf(corner, [s * door.x, 3.2, 8], 62)); route.push(stop(8.9, [s * door.x * 0.7, 2.8, -4])) }
      route.push(to); leg(route.shift()!)
    } else leg(to, at_once)
  }
  function leg(to: typeof pose, at_once = false) {
    if (at_once) { pose.at.copy(to.at); pose.yaw = to.yaw; pose.pitch = to.pitch; pose.fov = to.fov; trip = null }
    else {
      const turn = ((((to.yaw - pose.yaw) % 6.28319) + 9.42478) % 6.28319) - 3.14159
      const far = pose.at.distanceTo(to.at)
      trip = { from: { at: pose.at.clone(), yaw: pose.yaw, pitch: pose.pitch, fov: pose.fov }, to: { ...to, yaw: pose.yaw + turn }, t: 0, long: 0.7 + 0.13 * far, lift: Math.min(0.6, far * 0.09) }
    }
    changed = true
  }
  let aspect = 16 / 9
  const reach = (fov: number) => (aspect < 1.5 ? Math.min(92, (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * Math.min(2.2, 1.5 / aspect)) * 180) / Math.PI) : fov)

  const shift = { x: 0, y: 0 }, shiftTo = { x: 0, y: 0 }
  const filmView = createFilmView()
  let step = 0, last = 0, animated = true, newFilm = true
  function advance(dt: number) {
    step = dt; if (animated) now += dt
    goal.shown = film.film === 'none' ? 0 : 1
    // House lights fade like in a theatre: slowly down, a little quicker up.
    const ease = 1 - Math.exp(-dt * 2.6), slow = 1 - Math.exp(-dt * (goal.globes < level.globes ? 0.95 : 1.5))
    if (follow && lampsNow !== autoLamps()) lamps(autoLamps())
    let busy = filmView.advance(dt, !!player && told === true, animated)
    for (const k of Object.keys(level) as (keyof typeof level)[]) {
      const d = goal[k] - level[k]
      if (Math.abs(d) > 0.001) { level[k] += k === 'left' || k === 'right' ? Math.sign(d) * Math.min(Math.abs(d), dt * (0.25 + 1.5 * Math.sqrt(Math.min(Math.abs(d), 1.02 - Math.abs(d))))) : k === 'open' ? Math.sign(d) * Math.min(Math.abs(d), dt * 0.30) : d * (k === 'shown' || k === 'polish' ? ease : slow); busy = true } else level[k] = goal[k]
    }
    for (const k of Object.keys(tone) as (keyof typeof tone)[]) { const d = Math.abs(tone[k].r - aim[k].r) + Math.abs(tone[k].g - aim[k].g) + Math.abs(tone[k].b - aim[k].b); if (d > 0.0005) { tone[k].lerp(aim[k], ease); busy = true } else tone[k].copy(aim[k]) }
    for (const k of ['x', 'y'] as const) { const d = shiftTo[k] - shift[k]; if (Math.abs(d) > 0.001) { shift[k] += d * (1 - Math.exp(-dt * 6)); busy = true } else shift[k] = shiftTo[k] }
    if (trip) {
      trip.t = Math.min(1, trip.t + dt / trip.long)
      const k = trip.t * trip.t * trip.t * (trip.t * (trip.t * 6 - 15) + 10)
      pose.at.lerpVectors(trip.from.at, trip.to.at, k); pose.at.y += Math.sin(k * Math.PI) * trip.lift
      pose.yaw = trip.from.yaw + (trip.to.yaw - trip.from.yaw) * k; pose.pitch = trip.from.pitch + (trip.to.pitch - trip.from.pitch) * k; pose.fov = trip.from.fov + (trip.to.fov - trip.from.fov) * k
      if (trip.t >= 1) { trip = null; const next = route.shift(); if (next) leg(next); else if (left2 >= 0) { near(); left2 = -1 } }
      busy = true
    }
    return busy
  }
  const sight = new THREE.Matrix4(), seen = new THREE.Frustum()
  function draw(target: THREE.WebGLRenderTarget | null = null) {
    const u = light.shared
    const amber = tone.lamp
    // Everything is in one unit: how bright a white wall right at the screen would look.
    u.lampTone.value.copy(amber); u.curtainTone.value.copy(tone.curtain)
    u.globes.value = 28 * level.globes; u.ceilingLamps.value = 720 * level.ceiling; u.stairs.value = 7 * level.stairs
    u.filmGain.value = 0.92 * level.film * level.shown * Math.min(1, level.open * 1.4)
    u.shine.value = level.shine; hall.shared.polish.value = level.polish
    u.hall.value = 28 * (0.3 + 0.7 * level.globes); u.doors.value.set(level.left, level.right); foyer.swing(0, level.left); foyer.swing(1, level.right)
    u.fill.value = 0.045 * level.ceiling
    u.filmThrow.value = 0.55 * level.throws
    hall.finish(tone); hall.curtain(level.open); hall.picture(level.shown); wardrobe.shared.woodTone.value.copy(tone.wood)
    hall.shared.time.value = wardrobe.shared.time.value = lens.air.time.value = now
    lens.air.gain.value = 1.0 * u.filmGain.value; lens.air.grain.value = (now * 7.3) % 1
    lens.final.exposure.value = 1.2 * level.exposure
    if (regroup) group()
    light.update(newFilm); newFilm = false
    camera.position.copy(pose.at); camera.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ'); camera.fov = reach(pose.fov); camera.aspect = aspect
    if (player) filmView.place(camera, pose, shift)
    camera.updateMatrixWorld()
    camera.updateProjectionMatrix()
    // Leave room for a panel: the middle of the view moves to the middle of what is free.
    if (!target && !options.still) {
      const m = camera.projectionMatrix.elements
      m[5] *= frameFraction
      m[8] = shift.x
      m[9] = (1 + shift.y) * frameFraction - 1
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    }
    seen.setFromProjectionMatrix(sight.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    const px = pixels.h * camera.projectionMatrix.elements[5] * 0.5
    hall.fit(camera.position, seen, px, -Math.cos(camera.rotation.y)); foyer.fit(seen); arrange(px)
    renderer.setRenderTarget(lens.main); renderer.clear()
    guests?.draw()
    if (scene.children.length) renderer.render(scene, camera)
    lens.finish(camera, target)
  }
  holder.visible = has('seats')
  // Pixels of the element to pixels of the canvas, through the camera's own lens.
  let player: HTMLElement | null = null, playerWide = 0, placed = '', hiddenPlayer = false
  let safeArea: HTMLElement | null = null, frameFraction = 1
  function frameSize(w: number, h: number, full: boolean) {
    // Frame the film above the dock, then extend the frustum down through the seats.
    const usable = full ? h : Math.min(h, safeArea?.clientHeight || h)
    if (aspect !== w / usable || frameFraction !== usable / h) changed = true
    aspect = w / usable
    frameFraction = usable / h
  }
  const corner = new THREE.Vector4(), whole = new THREE.Matrix4(), step1 = new THREE.Matrix4()
  const properties = ['position','left','top','width','height','transform-origin','transform']
  let restore: (() => void) | null = null
  function sit(id: number, at_once = false) {
    if (!places[id]) return
    if (player && id % 10 !== 4 && id % 10 !== 5) id = Math.floor(id / 10) * 10 + 4
    const p = places[id]
    sitting = id
    filmView.center()
    travel(poseOf([p.x, p.y + 1.18, p.z - 0.3], [p.x * 0.25, 3.3, screen.z], 62), at_once || !!player || !animated)
  }
  function attach(el: HTMLElement | null) {
    if (el === player || (disposed && el)) return
    restore?.(); restore = null; player = el
    safeArea = el?.closest<HTMLElement>('.asi-screen') ?? null
    filmView.detach()
    playerWide = 0; placed = ''; hiddenPlayer = false; changed = true
    if (!el) { if (film.film === 'player') film.show('none'); return }
    const previous = properties.map(k => [k, el.style.getPropertyValue(k), el.style.getPropertyPriority(k)])
    const hidden = el.getAttribute('data-hidden')
    const docked = el.hasAttribute('data-corner')
    restore = () => {
      for (const [k,v,p] of previous) el.style.setProperty(k,v,p)
      el.toggleAttribute('data-corner', docked)
      if (hidden === null) el.removeAttribute('data-hidden')
      else el.setAttribute('data-hidden',hidden)
    }
    if (film.film !== 'player') film.show('player')
    level.open = goal.open = 1
    sit(sitting < 0 ? 24 : sitting, true)
  }
  function placePlayer() {
    const el = player
    if (!el) return
    const w = canvas.clientWidth, h = canvas.clientHeight, { half, low, high, z } = screen
    whole.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    const at = [[-half, high], [half, high], [half, low], [-half, low]].map(([x, y]) => { corner.set(x, y, z, 1).applyMatrix4(whole); return [corner.x, corner.y, corner.w] })
    // Keep one usable, visible player when the projection would clip its controls.
    // The projected screen stays on the front wall. Never reparent the iframe.
    const dock = at.some(([x,y,d]) => d < .4 || Math.abs(x) > d || y > d || y < (1 - 2 * frameFraction) * d)
    if (el.hasAttribute('data-corner') !== dock) el.toggleAttribute('data-corner', dock)
    let away = !w || !h || level.open < .995
    if (!away && !dock) {
      let blocked = 0
      for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) {
        hit.set(-half + (half * i) / 4, low + ((high - low) * j) / 5, z)
        ray.origin.copy(camera.position); ray.direction.copy(hit).sub(camera.position).normalize()
        // From a hallway the picture shows only through the open door.
        if (pose.at.z > door.z) { const t = (pose.at.z - door.z) / (pose.at.z - z), u = pose.at.x + (hit.x - pose.at.x) * t, v = pose.at.y + (hit.y - pose.at.y) * t - floorAt(room.back); if (Math.abs(Math.abs(u) - door.x) > door.half - 0.06 || v > door.high || level[key(u > 0 ? 1 : 0)] < 0.98) { blocked++; continue } }
        if (parts.some((p, k) => k !== sitting && p.some((b) => ray.intersectsBox(b)))) blocked++
      }
      away = blocked > 2
    }
    // Out of sight, the wall itself shows the player's soft colors instead.
    if (hiddenPlayer !== away) { hiddenPlayer = away; changed = true }
    if (el.hasAttribute('data-hidden') !== away) el.toggleAttribute('data-hidden', away)
    if (away || dock) return
    // As many real pixels as it covers, so the player picks a fitting quality.
    const on = Math.hypot(((at[1][0] / at[1][2] - at[0][0] / at[0][2]) * w) / 2, ((at[1][1] / at[1][2] - at[0][1] / at[0][2]) * h) / 2)
    if (!playerWide || (!trip && !filmView.moving && Math.abs(on / playerWide - 1) > 0.2)) playerWide = Math.max(640, Math.min(2560, Math.round(on / 160) * 160))
    const W = playerWide, H = (W * 9) / 16
    step1.set((2 * half) / W, 0, 0, -half, 0, -(high - low) / H, 0, high, 0, 0, 0, z, 0, 0, 0, 1)
    whole.multiply(step1)
    step1.set(w / 2, 0, 0, w / 2, 0, -h / 2, 0, h / 2, 0, 0, 0, 0, 0, 0, 0, 1)
    const m = step1.multiply(whole).elements
    m[8] = m[9] = m[11] = m[14] = m[2] = m[6] = 0; m[10] = 1
    const matrix = `matrix3d(${m.map((v) => +v.toPrecision(9)).join(',')})`
    if (matrix !== placed || !el.style.transform) {
      placed = matrix
      Object.assign(el.style, { position: 'absolute', left: '0', top: '0', width: W + 'px', height: H + 'px', transformOrigin: '0 0', transform: matrix })
    }
  }
  let pixels = { w: 0, h: 0 }
  function resize(force?: { w: number; h: number }) {
    const w = canvas.clientWidth || 1280, h = canvas.clientHeight || 720
    const most = w * h * Math.min(devicePixelRatio, 2) ** 2, k = lite ? Math.min(1, Math.sqrt(9e5 / (w * h))) : Math.min(Math.min(devicePixelRatio, 2), Math.sqrt(pacer.budget / (w * h)))
    const W = force?.w ?? Math.max(1, Math.round(w * k)), H = force?.h ?? Math.max(1, Math.round(h * k))
    frameSize(force ? W : w, force ? H : h, !!force || !!options.still)
    if (W !== pixels.w || H !== pixels.h) { pixels = { w: W, h: H }; renderer.setPixelRatio(1); renderer.setSize(W, H, false); lens.resize(W, H); changed = true }
    return most
  }
  let running = false, frame = 0
  function loop(t: number) {
    if (!running) return
    frame = requestAnimationFrame(loop)
    if (!compiled || document.hidden) { last = t; guests?.reset(); return }
    const dt = Math.min(0.1, (t - last) / 1000); last = t
    owed += dt
    const most = resize(), moves = advance(dt), seatsMove = writeSeats()
    if (follow && lampsNow !== autoLamps()) changed = true
    // A visitor who moves gets every picture the screen can show. When only the
    // film or a guest moves, 60 to 80 a second are plenty, also on a faster screen.
    const quick = moves || seatsMove || changed
    if (!quick && t - shownAt < 9.5) return
    // Nothing new to see? Then nothing is drawn.
    const live = (newFilm = film.update(owed) || newFilm) || quick || breeze || guests?.active() || (animated && seats.some((s) => lively.has(s.cover)))
    owed = 0
    if (!live && idle++ > 2) return
    if (live) idle = 0
    changed = breeze = false; shownAt = t
    pacer.begin(most); draw(); pacer.end(); placePlayer()
    count++
  }
  let idle = 0, count = 0, owed = 0, shownAt = 0, breeze = false
  const lively = new Set(['psychedelic', 'galaxy', 'tech', 'neon', 'hologram', 'living-lava', 'disco', 'miami', 'pastel-cloud-ombre', 'pastel-watercolor', 'pastel-aurora-silk', 'yarn-self-knitting', 'yarn-granny-square', 'yarn-rainbow-loom', 'felt-embroidered-stars', 'liquid-mercury', 'bioluminescent-coral', 'audio-eq-velvet', 'alien-goo', 'crt-scanline', 'hairy-fur', 'arcade-90s-carpet', 'iridescent-soap-bubble'])

  // Which seat is under the pointer?
  const ray = new THREE.Ray(), hit = new THREE.Vector3(), boxes = places.map((p) => new THREE.Box3(new THREE.Vector3(p.x - 0.46, p.y, p.z - 0.72), new THREE.Vector3(p.x + 0.46, p.y + 1.2, p.z + 0.2)))
  const parts = places.map((p) => [new THREE.Box3(new THREE.Vector3(p.x - 0.46, p.y, p.z - 0.72), new THREE.Vector3(p.x + 0.46, p.y + 0.66, p.z + 0.05)), new THREE.Box3(new THREE.Vector3(p.x - 0.4, p.y + 0.3, p.z - 0.12), new THREE.Vector3(p.x + 0.4, p.y + 1.16, p.z + 0.18))])
  function pick(x: number, y: number) {
    const v = new THREE.Vector3(x * 2 - 1, 1 - y * 2, 0.5).unproject(camera)
    ray.origin.copy(camera.position); ray.direction.copy(v.sub(camera.position)).normalize()
    let best = Infinity, id = -1
    boxes.forEach((b, i) => {
      if (i === sitting || !ray.intersectsBox(b)) return
      for (const q of parts[i]) { const p = ray.intersectBox(q, hit); if (p) { const d = p.distanceToSquared(ray.origin); if (d < best) { best = d; id = i } } }
    })
    return id
  }
  async function dress(ids: number[], outfit: Partial<Outfit>, { from = -1, at_once = false, slow = 0.07, glow = true } = {}) {
    const jobs = ids.map((id) => { const s = seats[id], was = s.next?.outfit ?? s; const o: Outfit = { cover: outfit.cover ?? was.cover, shade: 'cover' in outfit ? outfit.shade : was.shade, color: outfit.color ?? was.color, shape: outfit.shape ?? was.shape }; return { id, o } })
    const unique = new Map(jobs.map((j) => [coverKey(j.o), j.o]))
    await Promise.all([...unique].map(async ([k, o]) => { const m = await prepare(o); readyCovers.set(k, m) }))
    const a = places[from >= 0 ? from : ids[0]]
    for (const { id, o } of jobs) {
      const s = seats[id], p = places[id], wait = at_once ? 0 : Math.hypot(p.x - a.x, (p.z - a.z)) * slow
      if (at_once) { Object.assign(s, { shade: undefined, ...o }); s.tone = cover(s); s.from.copy(s.tone); s.at = -9; s.next = undefined; s.fold = 0; regroup = true }
      else { s.next = { outfit: o, at: now + wait, done: false }; if (glow) s.wave = now + wait }
    }
    changed = true
  }
  const ready = (async () => {
    await Promise.all([light.ready, light.warm(), film.warm(), lens.warm()])
    if (disposed) return
    // The seats and the room side by side: the driver works on several at once.
    const seat = prepare(base({}))
    // The room's own materials too, so the page stays alive while the driver works.
    renderer.setRenderTarget(lens.main)
    const [look] = await Promise.all([seat, hall.ready(), renderer.compileAsync(hall.group, camera, scene), renderer.compileAsync(foyer.group, camera, scene)])
    if (disposed) return
    readyCovers.set(coverKey(base({})), look)
    group()
    await renderer.compileAsync(holder, camera, scene)
    if (disposed) return
    writeSeats(); resize(); film.update(0)
    if (sitting < 0) travel(poseOf(views.center.at, views.center.look, views.center.fov), true)
    compiled = true
  })()

  return {
    get disposed() { return disposed },
    get scene() { return scene },
    bindGuests(hooks: Guests) {
      if (disposed || guests) throw new Error('Classic room unavailable')
      guests = hooks
      return () => { if (guests === hooks) { guests = null; changed = true } }
    },
    ready, renderer, film, seats: seats as readonly Readonly<Seat>[], places, covers, themes, views, shapes, pacer, camera, viewProjection: sight.elements,
    dress, theme, pick,
    // The doors to the hallways: 0 left, 1 right, as seen from the seats' backs.
    doors(side: 0 | 1 | 'both', open: boolean, at_once = false) { for (const i of side === 'both' ? [0, 1] : [side]) { byItself[i] = false; doors(i, open, at_once) } },
    doorOpen: (side: 0 | 1) => goal[key(side)] > 0.5,
    // Which doorway is under the pointer? -1 for none.
    pickDoor(x: number, y: number) {
      const v = new THREE.Vector3(x * 2 - 1, 1 - y * 2, 0.5).unproject(camera).sub(camera.position), t = (door.z - camera.position.z) / v.z
      if (!(t > 0)) return -1
      const u = camera.position.x + v.x * t, h = camera.position.y + v.y * t - floorAt(room.back)
      return Math.abs(Math.abs(u) - door.x) < door.half && h > 0 && h < door.high && pick(x, y) < 0 ? (u > 0 ? 1 : 0) : -1
    },
    // How strongly the side curtains catch the film. 1 is normal, 0 is off.
    velvet(k: number) { if (hall.shared.velvet.value !== k) changed = true; hall.shared.velvet.value = k; breeze = true },
    // 'auto' lets the lamps dim when a film runs and come back when it stops.
    lamps(mode: Lamps | 'auto', at_once = false) { follow = mode === 'auto'; if (mode === 'auto') { changed = true; return } lamps(mode, at_once) },
    get lampsFollow() { return follow },
    // Tell the cinema whether the YouTube player is playing. null: assume it is.
    playing(on: boolean | null) { told = on; changed = true },
    // Carpet, or a dark polished floor that mirrors the film.
    floor(kind: 'carpet' | 'stone') { goal.polish = kind === 'stone' ? 1 : 0; changed = true },
    get floorName() { return goal.polish ? 'stone' : 'carpet' }, prepare, projector,
    get themeName() { return themeNow }, get lampsName() { return lampsNow }, get sitting() { return sitting }, get frames() { return count }, get pixels() { return pixels },
    curtain(open: boolean, at_once = false) { goal.open = open ? 1 : 0; if (at_once) level.open = goal.open; changed = true },
    // Lays any element, such as a YouTube player, into the free space and keeps it
    // there from every seat. It must share the canvas's parent. The element gets
    // data-corner for a clipped view and data-hidden for a blocked screen.
    player: attach,
    choose(ids: Iterable<number>) { chosen = new Set(ids); changed = true },
    point(id: number) { if (id !== hover) { hover = id; changed = true } },
    pop(id: number, x: number, y: number, z: number) { const p = places[id]; wardrobe.pop(x - p.x + 0.414, y - p.y, z - p.z); changed = true },
    go(view: string, at_once = false) { const v = views[view]; if (player || !v) return; sitting = -1; if (v.side !== undefined) { byItself[v.side] = true; doors(v.side, true, at_once) } travel(poseOf(v.at, v.look, v.fov), at_once) },
    sit,
    look(dx: number, dy: number) {
      if (!Number.isFinite(dx + dy) || (!dx && !dy)) return
      if (player) filmView.look()
      trip = null; route.length = 0
      const k = pose.fov / 50
      pose.yaw += dx * k; pose.pitch = Math.max(-1.2, Math.min(1.1, pose.pitch + dy * k))
      changed = true
    },
    zoom(k: number) { if (k > 0) { if (player) filmView.look(); pose.fov = Math.max(player ? 24 : 16, Math.min(78, pose.fov * k)); changed = true } },
    walk(ahead: number, side: number, up: number) {
      if (player) return
      trip = null; route.length = 0; sitting = -1
      const s = Math.sin(pose.yaw), c = Math.cos(pose.yaw)
      // Free to go: the room, a doorway that stands open, and the hallways.
      const free = (x: number, z: number) => {
        const a = Math.abs(x)
        return (a < 5.9 && z > -8.1 && z < 7.8) || (Math.abs(a - door.x) < 0.42 && z > 7.7 && z < 9 && level[key(x > 0 ? 1 : 0)] > 0.55)
          || (a > hallway.x0 + 0.4 && a < hallway.x1 - 0.4 && z > hallway.z0 + 0.35 && z < hallway.z1 - 0.45) || (a > hallway.x0 + 0.4 && a < hallway.x2 - 0.5 && z > hallway.turn + 0.4 && z < hallway.z1 - 0.45)
      }
      const x = pose.at.x - s * ahead + c * side, z = pose.at.z - c * ahead - s * side
      if (free(x, z)) { pose.at.x = x; pose.at.z = z } else if (free(x, pose.at.z)) pose.at.x = x; else if (free(pose.at.x, z)) pose.at.z = z
      const past = pose.at.z > 7.8, floor = past ? floorAt(7.8) + 1.25 : tier.rise * Math.max(0, Math.min(5, (pose.at.z - tier.first) / tier.pitch)) + 1.25
      // Whoever floats high ducks for the door.
      const roof = past ? (pose.at.z < 9 ? 3.75 : hallway.top - 0.45) : Math.min(eyeTop(pose.at.z), Math.abs(Math.abs(pose.at.x) - door.x) < 0.5 ? 3.75 + Math.max(0, 7.4 - pose.at.z) : 99)
      pose.at.y = Math.max(floor, Math.min(roof, pose.at.y + up)); near(); changed = true
    },
    // Parts of the picture covered by a panel, as shares of its width and height.
    cover(right: number, bottom: number) { shiftTo.x = right; shiftTo.y = -bottom; changed = true },
    sound(level: number) { wardrobe.shared.audio.value = level },
    // Switch a part off, for tests: seats, beam, glow, shell, curtains, columns, lamps, stage ...
    part(name: string, on: boolean) { if (name === 'seats') holder.visible = on; else if (name === 'beam') lens.haze = on; else if (name === 'glow') lens.glow = on; else if (hall.parts[name]) hall.parts[name].visible = on; changed = true },
    calm(on: boolean) { animated = !on; changed = true },
    start() { if (!running && !disposed) { running = true; changed = true; last = performance.now(); frame = requestAnimationFrame(loop) } },
    stop() { running = false; guests?.reset(); cancelAnimationFrame(frame) },
    // One frame at an exact size, for tests and pictures.
    still(w: number, h: number, dt = 0) { if (!compiled || disposed) return; resize({ w, h }); advance(dt); writeSeats(); newFilm = film.update(dt) || newFilm; draw(); placePlayer() },
    settle(seconds: number) { for (let t = 0; t < seconds; t += 0.05) { advance(0.05); writeSeats(); if (regroup) group() } },
    lookOf, get drawn() { return stats },
    dispose() {
      if (disposed) return
      disposed = true; this.stop(); guests?.dispose(); attach(null)
      for (const b of batches.values()) for (const l of b.levels) {
        l.mesh.geometry.dispose(); l.depth.geometry.dispose(); l.own.forEach(m => m.dispose())
      }
      wardrobe.dispose(); hall.dispose(); foyer.dispose(); fittings.dispose()
      light.dispose(); film.dispose(); lens.dispose(); scroll.dispose(); seatMap.dispose(); orderMap.dispose()
      models.forEach(m => m.dispose()); pacer.dispose(); renderer.dispose(); renderer.forceContextLoss()
    },
  }
}
export type ClassicCinema = ReturnType<typeof createClassicCinema>
