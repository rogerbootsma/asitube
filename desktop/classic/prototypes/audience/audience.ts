import * as THREE from 'three'
import type { ClassicCinema } from '../classic/cinema'
import { crowdBudget } from '../../quality'
import type { AssetLoader } from '../classic/light'
import { places, screen } from '../classic/plan'
import { Limbs, type Act } from './arms'
import { createProps } from './props'
import { emotions, Guest, type Emotion } from './acting'
import { openPack, openShape, picture, type Member, type Script, type Shape } from './cast'
import { POSE, RIG, shadowMaterial, skinMaterial } from './skin'

// ---------------------------------------------------------------------------
// Seats the cast in the classic cinema, without changing the cinema itself.
//
//   const audience = await createAudience(cinema, { url: 'cast/' })
//   audience.fill(60)
//   audience.cue('laugh')               // the whole house
//   audience.tell(24, 'wink')           // one guest
// ---------------------------------------------------------------------------
export type Level = 0 | 1 | 2 // finest, finer, light
type Group = { mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.RawShaderMaterial>; crew: THREE.Vector4[]; count: number; shape: Shape }
type Options = { load?: AssetLoader; autoQuality?: boolean; url?: string; base?: ArrayBuffer; lite?: boolean; hold?: Level; arms?: boolean }
const lightNames = ['volR', 'volG', 'volB', 'volN', 'film', 'lampTone', 'curtainTone', 'globes', 'ceilingLamps', 'stairs', 'filmGain', 'filmWide', 'shine', 'hall', 'doors']
const get = async (url: string) => { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); return r.arrayBuffer() }

export async function createAudience(cinema: ClassicCinema, options: Options = {}) {
  const { renderer, camera } = cinema, gl = renderer.getContext() as WebGL2RenderingContext, url = options.url ?? 'cast/', lite = !!options.lite
  const load = options.load ?? ((name: string) => get(url + name))
  let disposed = false
  const dead = () => disposed || cinema.disposed
  function check() { if (dead()) throw new DOMException('Classic room closed', 'AbortError') }
  await cinema.ready
  check()
  const pack = openPack(options.base ?? await load('base.bin'))
  check()
  const script = pack.head.script as Script, cast = script.cast, morphs = script.morphs.length
  const shapes = await Promise.all(cast.map(c => openShape(pack.read(c.code + '-far'), c.levels[2], script.steps[2], morphs)))
  check()
  // Pictures in stacks: one layer per character, so nobody needs a material of their own.
  const stack = (size: number, layers: number, color: boolean, repeat = false) => {
    const t = new THREE.DataArrayTexture(null, size, size, layers), own = gl.createTexture()!, p = renderer.properties.get(t) as Record<string, unknown>
    p.__webglTexture = own; p.__webglInit = true
    renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, own)
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(size) + 1, color ? gl.SRGB8_ALPHA8 : gl.RGBA8, size, size, layers)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE)
    const fine = gl.getExtension('EXT_texture_filter_anisotropic'); if (fine) gl.texParameteri(gl.TEXTURE_2D_ARRAY, fine.TEXTURE_MAX_ANISOTROPY_EXT, lite ? 2 : 4)
    return {
      texture: t, bytes: (size * size * layers * 4 * 4) / 3,
      put(layer: number, image: ImageBitmap) {
        if (dead()) { image.close(); return }
        renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, own)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
        gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, image); image.close()
      },
      finish() { renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, own); gl.generateMipmap(gl.TEXTURE_2D_ARRAY) },
      free() { renderer.properties.remove(t); gl.deleteTexture(own) },
    }
  }
  const skins = stack(512, cast.length, true), forms = stack(512, cast.length, false), grain = stack(512, 4, false, true), armSkins = stack(256, cast.length, true)
  const SHARP = lite ? 0 : 4 // how many characters can wear their sharp skin at once
  let sharpSkins: ReturnType<typeof stack> | null = null, sharpForms: ReturnType<typeof stack> | null = null
  const sheets: THREE.Texture[] = []
  async function sheet(name: string, color: boolean) {
    const image = await picture(pack.read(name))
    if (dead()) { image.close(); check() }
    const t = new THREE.Texture(image)
    sheets.push(t)
    return Object.assign(t, { colorSpace: color ? THREE.SRGBColorSpace : THREE.NoColorSpace, flipY: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, anisotropy: lite ? 2 : 8, needsUpdate: true, premultiplyAlpha: false })
  }
  function freeImages() {
    for (const t of sheets) { (t.image as ImageBitmap).close(); t.dispose() }
    for (const s of [skins, forms, grain, armSkins, sharpSkins, sharpForms]) s?.free()
  }
  // Release the original bitmap after its four tiles have been decoded.
  async function unpackGrain() {
    const b = await picture(pack.read('grain'))
    try {
      check()
      await Promise.all([0,1,2,3].map(i => createImageBitmap(b, i * 512, 0, 512, 512).then(c => grain.put(i, c))))
    } finally { b.close() }
  }
  let lids: THREE.Texture, irisMap: THREE.Texture, veinMap: THREE.Texture
  try {
    ;[lids, irisMap, veinMap] = await Promise.all([sheet('lids', true), sheet('iris', false), sheet('veins', false)])
    check()
    await Promise.all([
      ...cast.flatMap((c, i) => [picture(pack.read(c.code + '-skin')).then(b => skins.put(i, b)), picture(pack.read(c.code + '-form')).then(b => forms.put(i, b)), picture(pack.read(c.code + '-arms')).then(b => armSkins.put(i, b))]),
      unpackGrain(),
    ])
    check()
  } catch (e) {
    disposed = true; freeImages()
    for (const s of shapes) { s.geometry.dispose(); s.moves.dispose() }
    throw e
  }
  skins.finish(); forms.finish(); grain.finish(); armSkins.finish()

  // Rigs: where everybody's joints are. Written once.
  const rigs = new Float32Array(RIG * cast.length * 4)
  cast.forEach((c, i) => {
    const put = (k: number, ...v: number[]) => rigs.set(v, (i * RIG + k) * 4)
    put(0, ...c.head); put(1, ...c.jawAt); put(2, ...c.tuftAt); c.eyeAt.forEach((e, k) => put(3 + k, ...e, c.radius[k])); put(6, c.rough[0], c.rough[1], c.iris, c.kind); put(220, ...c.alpha); c.rims.forEach((r, e) => r.forEach((v, k) => put(160 + e * 17 + k, ...v))); put(7, ...c.eyes.map((n) => (n === 'L' ? 1 : n === 'R' ? -1 : 0)))
    c.lids.forEach((l, k) => put(8 + k, ...l)); put(224, ...c.arms.thumb)
  })
  const float = (a: Float32Array, w: number, h: number) => { const t = new THREE.DataTexture(a, w, h, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t }
  const poses = new Float32Array(POSE * places.length * 4), poseMap = float(poses, POSE, places.length), rigMap = float(rigs, RIG, cast.length)
  const own: Record<string, THREE.IUniform> = {
    poses: { value: poseMap }, rigs: { value: rigMap }, skins: { value: skins.texture }, forms: { value: forms.texture }, lids: { value: lids }, irisMap: { value: irisMap }, veinMap: { value: veinMap }, grain: { value: grain.texture }, armSkins: { value: armSkins.texture }, palette: { value: script.palette.flat().map((c) => new THREE.Vector3(...c)) },
    sharpSkins: { value: skins.texture }, sharpForms: { value: forms.texture }, eyeShine: { value: 1.7 }, seeForm: { value: 1 },
  }
  const root = new THREE.Group(); root.name = 'audience'
  let material: THREE.RawShaderMaterial | null = null, shadow: Group['mesh'] | null = null
  const light: Record<string, THREE.IUniform> = {}
  const groups = new Map<string, Group>()
  function add(who: number, level: Level, shape: Shape) {
    if (dead()) { shape.geometry.dispose(); shape.moves.dispose(); return }
    const m = material!, crew = Array.from({ length: 60 }, () => new THREE.Vector4())
    const mat = new THREE.RawShaderMaterial({ name: m.name, glslVersion: THREE.GLSL3, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, side: m.side, uniforms: { ...m.uniforms, moves: { value: shape.moves }, crew: { value: crew }, who: { value: who }, cell: { value: cast[who].cell }, unit: { value: 1 / script.steps[level][0] }, slot: { value: -1 } } })
    const mesh = new THREE.Mesh(shape.geometry, mat); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = -1; mesh.matrixAutoUpdate = false
    groups.set(who + '/' + level, { mesh, crew, count: 0, shape }); root.add(mesh)
  }


  // Guests -----------------------------------------------------------------
  type Seated = { guest: Guest; who: number; member: Member; level: Level; look: number; seen: boolean; px: number; hue: number[]; seed: number; owed: number; fresh: boolean; limbs: Limbs; since: number }
  const house: (Seated | null)[] = places.map(() => null)
  const chance = (() => { let x = 20261225; return () => { x = (Math.imul(x, 1664525) + 1013904223) | 0; return (x >>> 0) / 4294967296 } })()
  function invite(seat: number, who: number) {
    const p = places[seat], m = cast[who], scale = 0.69 * (0.96 + 0.08 * chance()) * (m.size[0] > 0.93 ? 0.95 : 1)
    const at = { x: p.x, y: p.y + 0.432 - m.low * scale, z: p.z - 0.175 - (m.size[2] / 2) * scale * 0.94 }
    const guest = new Guest(m.code, at, scale, seat * 31 + who + 1), r = chance(), limbs = new Limbs(guest, m, [p.x, p.y, p.z], settings.snacks ? { popcorn: r < 0.62, drink: r > 0.42 } : { popcorn: false, drink: false }, seat * 131 + who * 17 + 5)
    guest.extra = (want, dt, strong, lively) => { if (settings.arms) limbs.think(want, dt, strong, lively) }
    house[seat] = { guest, limbs, since: 0, who, member: m, level: 2, look: 0, seen: true, px: 0, hue: [0.94 + 0.12 * chance()], seed: chance(), fresh: true, owed: 0 }
  }
  function meet() {
    house.forEach((a, i) => { if (!a) return; a.guest.mates = house.flatMap((b, j) => { if (!b || i === j) return []; const d = Math.hypot(places[i].x - places[j].x, (places[i].z - places[j].z) * 0.8); return d < 2.4 ? [{ guest: b.guest, near: d }] : [] }).sort((x, y) => x.near - y.near) })
  }
  // The best seats go first, and no two of a kind sit side by side.
  const order = places.map((p) => p.id).sort((a, b) => rank(a) - rank(b))
  function rank(i: number) { const p = places[i]; return Math.abs(p.x) * 1.15 + Math.abs(p.row - 1.2) * 1.3 + (p.end ? 4 : 0) }
  function fill(count: number, who?: number[]) {
    count = Math.min(count, limit)
    const deck: number[] = []
    house.fill(null)
    for (let n = 0; n < Math.min(count, places.length); n++) {
      if (!deck.length) deck.push(...cast.map((_, i) => i).sort(() => chance() - 0.5))
      const seat = order[n], near = [-10, -1, 1, 10].map((d) => house[seat + d]?.who); let k = deck.findIndex((w) => !near.includes(w)); if (k < 0) k = 0
      invite(seat, who ? who[n % who.length] : deck.splice(k, 1)[0])
    }
    meet(); cinema.velvet(1)
  }

  // Finer models and sharp skins arrive when somebody comes close --------------
  let mid: 'no' | 'busy' | 'yes' = 'no', failed = 0
  async function fetchMid() {
    if (dead() || mid !== 'no' || failed > 2) return
    mid = 'busy'
    try {
      const p = openPack(await load('mid.bin'))
      // One after another, so the picture never stops for it.
      for (let i = 0; i < cast.length && !dead(); i++) { add(i, 1, await openShape(p.read(cast[i].code + '-mid'), cast[i].levels[1], script.steps[1], morphs)); await new Promise((r) => setTimeout(r)) }
      if (!dead()) { mid = 'yes'; cinema.velvet(1) }
    } catch { mid = 'no'; failed++ }
  }
  const slots: { who: number; used: number; ready: boolean }[] = [], asked = new Map<number, 'busy' | 'yes' | 'no'>(), store = new Map<number, ReturnType<typeof openPack>>()
  async function fetchDetail(who: number) {
    if (dead() || lite || asked.get(who) || [...asked.values()].includes('busy')) return
    asked.set(who, 'busy')
    try {
      const p = openPack(await load(`detail/${cast[who].code}.bin`))
      if (dead()) return
      add(who, 0, await openShape(p.read('near'), cast[who].levels[0], script.steps[0], morphs))
      if (dead()) return
      store.set(who,p); asked.set(who,'yes'); cinema.velvet(1)
    } catch { asked.set(who, 'no') }
  }
  async function wear(who: number, clock: number) {
    let s = slots.find((q) => q.who === who)
    if (s) { s.used = clock; return s.ready ? slots.indexOf(s) : -1 }
    const p = store.get(who); if (!p || !SHARP) return -1
    if (slots.length < SHARP) slots.push((s = { who, used: clock, ready: false }))
    else { s = slots.reduce((a, b) => (a.used < b.used ? a : b)); if (clock - s.used < 1 || !s.ready) return -1; Object.assign(s, { who, used: clock, ready: false }) }
    if (!sharpSkins) { sharpSkins = stack(2048, SHARP, true); sharpForms = stack(1024, SHARP, false); own.sharpSkins.value = sharpSkins.texture; own.sharpForms.value = sharpForms.texture; for (const g of groups.values()) { g.mesh.material.uniforms.sharpSkins = own.sharpSkins; g.mesh.material.uniforms.sharpForms = own.sharpForms } }
    const layer = slots.indexOf(s), [a, b] = await Promise.all([picture(p.read('skin')), picture(p.read('form'))])
    if (dead() || s.who !== who) { a.close(); b.close(); return -1 }
    sharpSkins.put(layer, a); sharpForms!.put(layer, b); sharpSkins.finish(); sharpForms!.finish(); s.ready = true; cinema.velvet(1)
    return layer
  }

  // How bright is the film? Read back late and small, so nothing waits for it.
  const eye = new THREE.WebGLRenderTarget(4, 2, { depthBuffer: false }), flat = new THREE.Camera(), seen = new Uint8Array(32)
  const peek = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { film: { value: cinema.film.texture } }, vertexShader: 'in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}', fragmentShader: 'precision highp float;in vec2 uv;out vec4 o;uniform sampler2D film;void main(){o=vec4(sqrt(clamp(textureLod(film,uv,8.).rgb,0.,1.)),1.);}' }))
  peek.frustumCulled = false
  let reading = false, readAt = 0, bright = 0, slow = 0, flash = 0
  function watchFilm(clock: number) {
    if (reading || clock - readAt < 0.09) return
    reading = true; readAt = clock
    const was = renderer.getRenderTarget(); renderer.setRenderTarget(eye); renderer.render(peek, flat)
    // Ask for the pixels while the small target is still bound: three binds the wrong
    // buffer of a multisampled target afterwards, which would lose the whole frame.
    renderer.readRenderTargetPixelsAsync(eye, 0, 0, 4, 2, seen).then(() => {
      let s = 0; for (let i = 0; i < 32; i++) if (i % 4 < 3) s += seen[i] / 255
      bright = s / 24; if (bright - slow > 0.16) flash = 1; slow += (bright - slow) * 0.25; reading = false
    }, () => { reading = false })
    renderer.setRenderTarget(was)
  }

  // Every frame --------------------------------------------------------------
  const q = new THREE.Quaternion(), e = new THREE.Euler(), ball = new THREE.Sphere(new THREE.Vector3(), 0.62), cone = new THREE.Frustum(), M = new THREE.Matrix4()
  // Mouths may go a little further than they were built for; that is where the fun is.
  const more: Record<string, number> = { Smile: 1.3, Frown: 1.35, Pout: 1.25, Sneer: 1.25, Smirk: 1.2, 'Cheek puff': 1.2, 'Lower lip': 1.2 }, strong = script.morphs.map((m) => more[m] ?? 1), edge = script.morphs.map((m) => /Brow|Cheek raise/.test(m)) // the lids are sewn to these, so they stay in range
  const mv = script.morphs, film = { x: 0, y: (screen.low + screen.high) / 2, z: screen.z }, you = { x: 0, y: 0, z: 0 }
  const settings = { lively: true, hold: options.hold as Level | undefined, only: -1, auto: false, shadow: true, detail: true, arms: options.arms ?? true, snacks: true }
  let clock = 0, last = 0, stepBy = -1, thinking = 0, turn = 0
  const put = (o: number, a: number, b: number, c: number, d: number) => { poses[o] = a; poses[o + 1] = b; poses[o + 2] = c; poses[o + 3] = d }
  const quat = (o: number, x: number, y: number, z: number) => { q.setFromEuler(e.set(x, y, z, 'ZYX')); put(o, q.x, q.y, q.z, q.w) }
  function write(i: number, s: Seated) {
    const g = s.guest, v = g.v, l = g.look, m = s.member, o = i * POSE * 4
    put(o, g.at.x, g.at.y, g.at.z - v.Slide, g.scale)
    quat(o + 4, -0.24 * v.Nod - l.tip, 0.48 * v.Turn + l.turn, -0.19 * v.Lean)
    put(o + 8, m.jaw * Math.max(-0.06, v['Jaw open']), 0.007 * v.Smile, v['Brow slope'], v['Lid tilt'])
    quat(o + 12, 0.37 * v['Tuft lift'], 0, -0.31 * v['Tuft sway'])
    const up = l.eyeY / 0.32, upper = 0.75 * v['Heavy lid'] + 0.41 * v.Squint + 0.095 * v['Brow knit'] - 0.105 * up - 0.157 * v['Wide eyes'], lower = 0.59 * v.Squint + 0.091 * v['Cheek raise'] + 0.055 * up - 0.157 * v['Wide eyes'], blink = Math.min(1, Math.max(0, v.Blink))
    for (let k = 0; k < m.eyes.length; k++) {
      const n = m.eyes[k], wink = Math.min(1, Math.max(0, n === 'L' ? v['Wink L'] : n === 'R' ? v['Wink R'] : Math.max(v['Wink L'], v['Wink R']))), side = n === 'L' ? 1 : n === 'R' ? -1 : 0
      quat(o + 16 + 4 * k, -l.eyeY, l.eyeX - side * (0.044 + 0.2 * v.Cross), 0)
      put(o + 28 + 4 * k, upper, lower, blink + (1 - blink) * wink, 0.092 * Math.max(blink, wink) ** 2)
    }
    put(o + 40, Math.max(0, v.Hop), 1 + v.Squash, -0.045 * v.Lean, 0.02 * v.Nod)
    quat(o + 44, 0, Math.PI + l.body, 0)
    for (let k = 0; k < mv.length; k++) { const w = (v as Record<string, number>)[mv[k]] * strong[k]; poses[o + 48 + k] = edge[k] ? Math.min(1, Math.max(0, w)) : w }
    poses[o + 50] *= m.seal * (1 - Math.min(1, v['Jaw open']))
    put(o + 72, v.Sick, v.Flush * 0.5, s.hue[0], 0)
    put(o + 80, Math.min(1, Math.max(0, v.Sore)), Math.min(1, Math.max(0, v.Tear)), Math.min(0.62, Math.max(0.15, 0.40 + 0.22 * v.Dilate - 0.25 * v.Contract)), s.seed)
    put(o + 76, (m.size[0] / 2) * g.scale, m.size[1] * g.scale, 1, (m.size[2] / 2) * g.scale)
  }
  function choose(px: number, s: Seated): Level {
    if (settings.hold !== undefined) return settings.hold
    const near = lite ? 1e9 : s.level === 0 ? 330 : 380, some = s.level <= 1 ? 105 : 125
    return px > near ? 0 : px > some ? 1 : 2
  }
  const budget = crowdBudget()
  let limit = lite ? 24 : 60
  function frame() {
    if (!material || !root.visible) return
    const start = performance.now(), t = start / 1000, dt = stepBy >= 0 ? stepBy : Math.min(0.1, last ? t - last : 0); last = t; clock += dt
    if (options.autoQuality && !lite && settings.lively && stepBy < 0 && house.some(Boolean)) {
      const cap = budget.sample(start, cinema.pacer.budget <= 1200000 || cinema.pixels.w * cinema.pixels.h <= 1200000)
      if (cap < limit) {
        limit = cap
        // Keep the remaining cast, poses, snacks and neighbour relationships.
        for (const id of order.slice(cap)) house[id] = null
        meet()
      }
    } else budget.reset()
    if (settings.lively) watchFilm(clock)
    const a = camera.position; you.x = a.x; you.y = a.y; you.z = a.z
    const glow = Math.min(1, 0.32 * Math.min(1, light.globes.value / 28) + bright * Math.min(1.3, light.filmGain.value * light.shine.value * 0.5))
    if (flash && settings.lively) { flash = 0; for (const s of house) if (s && !s.guest.busy && chance() < 0.12) s.guest.feel(s.guest.temper.brave < 0.3 ? 'gasp' : 'wow', 0.7, chance() * 0.5) }
    if (settings.auto && settings.lively) direct(dt)
    // Guests who are small or out of sight think every second or fourth picture.
    turn++
    if (dt > 0) house.forEach((s, i) => {
      if (!s) return
      s.owed += dt
      const every = stepBy >= 0 || dt > 0.024 ? 1 : !s.seen ? 4 : s.px < 90 ? 2 : 1
      if ((turn + i) % every === 0) { s.guest.step(Math.min(0.1, s.owed), film, you, glow, settings.lively); s.since += s.owed; s.owed = 0; s.fresh = true }
    })
    for (const g of groups.values()) g.count = 0
    props?.begin()
    M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); cone.setFromProjectionMatrix(M)
    const tall = cinema.pixels.h * camera.projectionMatrix.elements[5] * 0.5
    let most = 0
    house.forEach((s, i) => {
      if (!s) return
      ball.center.set(s.guest.at.x, s.guest.at.y + 0.36, s.guest.at.z)
      s.seen = cone.intersectsSphere(ball) && cinema.sitting !== i && (settings.only < 0 || settings.only === i)
      if (!s.seen) return
      s.px = (tall * s.guest.scale) / Math.max(0.2, ball.center.distanceTo(a)); most = Math.max(most, s.px)
      s.level = choose(s.px, s)
      if (settings.detail) { if (s.level < 2) fetchMid(); if (s.level === 0) fetchDetail(s.who) }
      let level: Level = s.level
      while (level < 2 && !groups.has(s.who + '/' + level)) level++
      s.level = s.level === 0 && level > 0 ? 0 : level
      const g = groups.get(s.who + '/' + level) ?? groups.get(s.who + '/2')
      if (!g) return
      let slot = -1
      if (s.level === 0 && asked.get(s.who) === 'yes') { const r = slots.findIndex((x) => x.who === s.who && x.ready); void wear(s.who, clock).catch(() => { asked.set(s.who, 'no') }); slot = r }
      s.look = slot >= 0 ? Math.min(1, s.look + dt * 3 + (stepBy >= 0 ? 1 : 0)) : 0
      if (!g.count) g.mesh.material.uniforms.slot.value = slot
      g.crew[g.count++].set(i, s.look, 0, 0)
      if (s.fresh) { write(i, s); s.fresh = false; if (settings.arms) { s.limbs.move(Math.min(0.1, s.since), poses, i * POSE * 4); throwing(s.limbs) } else poses.fill(-99, (i * POSE + 24) * 4, (i * POSE + 45) * 4); s.since = 0 }
      if (settings.arms) props?.place(i, s.px, s.limbs.table.popcorn, s.limbs.table.drink, s.limbs.hold ? s.limbs.kernels : 0)
    })
    let n = 0
    for (const g of groups.values()) { g.mesh.visible = g.count > 0; g.mesh.geometry.instanceCount = g.count; g.mesh.geometry.setDrawRange(0, settings.arms ? Infinity : g.shape.bare); g.mesh.material.uniformsNeedUpdate = true; if (g.count) n++ }
    if (shadow) {
      const crew = shadow.material.uniforms.crew.value as THREE.Vector4[]; let k = 0
      house.forEach((s, i) => { if (s?.seen) crew[k++].set(i, 0, 0, 0) })
      shadow.geometry.instanceCount = k * 2; shadow.visible = k > 0 && settings.shadow; shadow.material.uniformsNeedUpdate = true
    }
    props?.end(clock, settings.arms)
    poseMap.needsUpdate = true
    thinking += (performance.now() - start - thinking) * 0.08
    stats.draws = n + (props?.stats.draws ?? 0); stats.guests = house.filter((s) => s?.seen).length; stats.thinking = thinking; stats.triangles = [...groups.values()].reduce((x, g) => x + g.count * (settings.arms ? g.shape.triangles : g.shape.bare / 3), props?.stats.triangles ?? 0); stats.biggest = most
  }
  const throwing = (l: Limbs) => { for (const f of l.fling) props?.throw(f.from, f.speed, f.life, f.size, clock); l.fling.length = 0 }
  let props: ReturnType<typeof createProps> | null = null
  async function join(into: THREE.Scene) {
    let found: Record<string, THREE.IUniform> | null = null
    into.traverse((o) => { const u = ((o as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.uniforms; if (!found && u?.volR && u.doors) found = u })
    if (!found) throw new Error('Missing Classic light uniforms')
    for (const k of lightNames) light[k] = (found as Record<string, THREE.IUniform>)[k]
    material = skinMaterial({ ...light, ...own })
    shapes.forEach((s, i) => add(i, 2, s))
    props = createProps(light, own.poses); root.add(props.root)
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3])
    shadow = new THREE.Mesh(g, shadowMaterial({ poses: own.poses, crew: { value: Array.from({ length: 60 }, () => new THREE.Vector4()) } })) as unknown as Group['mesh']
    shadow.frustumCulled = false; shadow.renderOrder = 3; root.add(shadow)
    root.matrixAutoUpdate = false; root.visible = false; into.add(root)
    // The driver prepares the shaders in the background; the guests appear when it is done.
    const list = new THREE.Scene(); list.add(groups.get('0/2')!.mesh.clone(), shadow.clone(), ...props.root.children.map((m) => { const c = m.clone(); c.visible = true; return c }))
    list.children[0].visible = true
    await renderer.compileAsync(list, camera)
    if (dead()) return
    compiled = true; root.visible = shown; cinema.velvet(1)
  }
  // A programme of its own, for a house without a film script.
  let nextCue = 3
  function direct(dt: number) {
    nextCue -= dt; if (nextCue > 0) return
    nextCue = 5 + chance() * 7
    const list: Emotion[] = ['laugh', 'gasp', 'wow', 'laugh', 'scared', 'cheer', 'cry', 'smitten', 'gross', 'laugh']
    cue(list[Math.floor(chance() * list.length)], { share: 0.5 + 0.45 * chance() })
  }
  // An emotion runs through the rows. Not everybody joins, and not at once.
  function cue(id: Emotion, { k = 1, from = -1, share = 0.85 } = {}) {
    const a = from >= 0 ? places[from] : { x: (chance() - 0.5) * 5, z: -3 }
    house.forEach((s, i) => {
      if (!s) return
      const g = s.guest, p = places[i], m = g.temper, d = Math.hypot(p.x - a.x, p.z - a.z)
      const taste = id === 'laugh' ? 0.35 + m.giggle : id === 'scared' ? 1.25 - m.brave : id === 'smitten' || id === 'cry' ? 0.3 + m.love : id === 'gasp' ? 1.2 - m.brave * 0.6 : id === 'bored' ? 0.5 + m.grump + m.sleep * 0.3 : id === 'angry' ? 0.3 + m.grump : 0.85
      if (chance() > share * (0.55 + 0.6 * taste)) { if (chance() < 0.5 && m.grump > 0.6) g.feel('skeptical', 0.9, 0.6 + d * 0.08); return }
      g.calm(); g.feel(id === 'laugh' && m.giggle < 0.25 ? 'skeptical' : id, k * Math.min(1.15, 0.65 + 0.4 * taste), 0.03 + (id === 'gasp' || id === 'scared' ? 0.03 : 0.07) * d + 0.35 * chance() ** 2)
    })
  }
  let compiled = false, shown = true
  const stats = { draws: 0, guests: 0, thinking: 0, triangles: 0, biggest: 0 }
  const timers = new Set<number>()
  function later(fn: () => void, ms: number) {
    const id = window.setTimeout(() => { timers.delete(id); if (!dead()) fn() }, ms)
    timers.add(id)
  }
  function reset() { last = 0; budget.reset() }
  let unbind: (() => void) | undefined
  function dispose() {
    if (disposed) return
    disposed = true; unbind?.(); root.removeFromParent()
    for (const id of timers) clearTimeout(id)
    timers.clear(); store.clear(); slots.length = 0
    for (const g of groups.values()) { g.mesh.geometry.dispose(); g.mesh.material.dispose(); g.shape.moves.dispose() }
    if (!groups.size) for (const s of shapes) { s.geometry.dispose(); s.moves.dispose() }
    root.clear(); groups.clear(); material?.dispose()
    props?.dispose(); shadow?.geometry.dispose(); shadow?.material.dispose()
    freeImages(); poseMap.dispose(); rigMap.dispose(); eye.dispose(); peek.geometry.dispose(); peek.material.dispose()
  }
  try {
    unbind = cinema.bindGuests({ draw: frame, active: () => root.visible && settings.lively && house.some(Boolean), reset, dispose })
  } catch (e) { dispose(); throw e }
  const isReady = join(cinema.scene).catch(e => { dispose(); throw e })
  return {
    get limit() { return limit },
    cast, house: house as readonly (Readonly<Seated> | null)[], stats, settings, uniforms: own, emotions, fill, cue, root,
    invite(seat: number, who: number) { invite(seat, who); meet() },
    leave(seat: number) { house[seat] = null; meet() },
    tell(seat: number, id: Emotion, k = 1) { house[seat]?.guest.feel(id, k) },
    calm() { house.forEach((s) => s?.guest.calm()) },
    // Hands out popcorn and drinks, or takes them away.
    serve(on: boolean) { cinema.velvet(1); settings.snacks = on; house.forEach((s) => { if (!s) return; const r = chance(); s.fresh = true; s.limbs.act = null; s.limbs.hold = 0; s.limbs.cupHeld = false; Object.assign(s.limbs.table, on ? { popcorn: r < 0.62, drink: r > 0.42 } : { popcorn: false, drink: false }) }) },
    // Something with the hands: one guest, or the whole house one after another.
    act(id: Act, seat = -1) { house.forEach((s, i) => { if (!s || (seat >= 0 && seat !== i)) return; const to = id === 'throw' ? house[i + (chance() < 0.5 ? -9 : -11)]?.limbs ?? house[i - 10]?.limbs ?? house[i + 1]?.limbs ?? house[i - 1]?.limbs ?? null : null; if (seat >= 0) s.limbs.start(id, to); else if (chance() < (id === 'throw' ? 0.35 : 0.9)) later(() => s.limbs.start(id, to), chance() * 1600) }) },
    ready: isReady,
    show(v: boolean) { shown = v; root.visible = compiled && v && !dead(); reset(); cinema.velvet(1) },
    // For tests: every drawing moves the guests by exactly this much. -1: real time.
    clock(seconds: number) { stepBy = seconds },
    run(seconds: number) {
      for (let t = 0; t < seconds; t += 1 / 60) { clock += 1 / 60; house.forEach((s, i) => { if (!s) return; s.guest.step(1 / 60, film, you, 0.4, settings.lively); write(i, s); if (settings.arms) { s.limbs.move(1 / 60, poses, i * POSE * 4); throwing(s.limbs) } }) }
    },
    async prepare(level: Level, who?: number[]) { if (level < 2) await fetchMid(); if (level === 0) for (const w of who ?? cast.keys()) { await fetchDetail(w) } },
    wear, memory: () => (skins.bytes + forms.bytes + grain.bytes + armSkins.bytes + (4 * 4 * (2048 * 512 + 1024 * 1024)) / 3 + (sharpSkins?.bytes ?? 0) + (sharpForms?.bytes ?? 0)) / 1e6,
    dispose,
  }
}
export type Audience = Awaited<ReturnType<typeof createAudience>>
