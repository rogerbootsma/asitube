// Four-tailed white cat for any WebGL2 scene. No dependencies. Body base: MakeHuman (CC0).
import { createRig, calm, type Head, type Mood } from './rig'
import { createTails, NODES, TAILS, type Field, type TailSetup } from './tails'
import { createMane } from './mane'
import { add, cross, dot, euler, len, mul, sub, turn, unit, type V3 } from './math'
import { sources } from './shaders'
export { calm, type Mood, type V3, type Field }
export type Light = { keyDir: V3; keyColor: V3; skyColor: V3; groundColor: V3; backDir?: V3; backColor?: V3; screenL?: V3; screenR?: V3; screenDir?: V3; rightDir?: V3; upDir?: V3 }
export type Look = { glowColor: V3; glow: number; irisDeep: V3; irisMid: V3; irisPale: V3; pupil: number }
export const look: Look = { glowColor: [.34, .78, 1.25], glow: 1, irisDeep: [.010, .030, .125], irisMid: [.018, .092, .262], irisPale: [.095, .262, .455], pupil: .27 }
const TW = 512, LAMP = 250, SHADE = 1024

export async function readCat(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(await new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), view = new DataView(bytes.buffer), size = view.getUint32(0, true)
  const head = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + size))) as Head
  let at = 4 + size
  const f: Record<string, Int16Array | Uint16Array | Uint8Array | Int8Array> = {}
  for (const [name, width, type, delta, length] of head.fields) {
    const n = head.n, wide = type.endsWith('16'), out = type === 'int16' ? new Int16Array(n * width) : type === 'uint16' ? new Uint16Array(n * width) : type === 'int8' ? new Int8Array(n * width) : new Uint8Array(n * width)
    for (let c = 0; c < width; c++) {
      const lo = at + c * n * (wide ? 2 : 1), hi = lo + n
      let v = 0
      for (let i = 0; i < n; i++) { let z = wide ? bytes[lo + i] | bytes[hi + i] << 8 : bytes[lo + i]; if (delta) { v += (z >>> 1) ^ -(z & 1); z = v } out[i * width + c] = z }
    }
    at += length; f[name] = out
  }
  const index = new Uint32Array(head.tris * 3)
  let v = 0
  for (let i = 0; i < index.length; i++) { let z = 0, s = 0, b; do { b = bytes[at++]; z += (b & 127) * 2 ** s; s += 7 } while (b > 127); v += z % 2 ? -(z + 1) / 2 : z / 2; index[i] = v }
  const guides = new Int16Array(bytes.slice(at, at + head.guides.bytes).buffer)
  return { head, f, index, guides }
}
export type CatData = Awaited<ReturnType<typeof readCat>>
const oct = (a: Int8Array, i: number): V3 => { let x = a[2 * i] / 127, y = a[2 * i + 1] / 127; const z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(-z, 0); x += x >= 0 ? -t : t; y += y >= 0 ? -t : t; return unit([x, y, z]) }

// Short coat: sown over the skin by area, in random order so any share of it covers evenly.
function sow(d: CatData, rnd: () => number, share: number) {
  const { head, f, index } = d, g = 1 / head.scale, pos = f.pos, fur = f.fur as Uint16Array, dens = f.dens as Uint8Array, mat = f.mat as Uint8Array
  const at = (i: number): V3 => [pos[3 * i] * g, pos[3 * i + 1] * g, pos[3 * i + 2] * g], list: number[] = []
  const N = new Float32Array(head.n * 3), C = new Float32Array(head.n * 3)
  for (let i = 0; i < head.n; i++) { if (!fur[i] || mat[i] > 2) continue; const n = oct(f.normal as Int8Array, i); let c = oct(f.comb as Int8Array, i); c = unit(add(c, n, -dot(c, n))); N.set(n, 3 * i); C.set(c, 3 * i) }
  for (let t = 0; t < index.length; t += 3) {
    const a = index[t], b = index[t + 1], c = index[t + 2]
    if (mat[a] > 2 || fur[a] + fur[b] + fur[c] < 900) continue
    const A = at(a), B = at(b), D = at(c), area = len(cross(sub(B, A), sub(D, A))) / 2, l = (fur[a] + fur[b] + fur[c]) / 24000
    const near = A[1] > 130 && A[1] < 160 && A[2] > -2 && Math.abs(A[0]) < 10, short = 1 - Math.min(1, Math.max(0, (l - .25) / 1.1)), want = area * (dens[a] + dens[b] + dens[c]) / 300 * (15 + 62 * short * short) * (near ? Math.max(.68, share) : share)
    for (let k = Math.floor(want + rnd()); k > 0; k--) {
      let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v }
      const w = 1 - u - v, p: V3 = [0, 1, 2].map(i => A[i] * w + B[i] * u + D[i] * v) as V3, home = w > u && w > v ? a : u > v ? b : c, o = 3 * home, n: V3 = [N[o], N[o + 1], N[o + 2]], m: V3 = [C[o], C[o + 1], C[o + 2]], e = sub(p, at(home))
      list.push(home, dot(e, m), dot(e, cross(n, m)), p[0], p[1], p[2])
    }
  }
  // The face comes first and is always drawn whole: there every gap shows.
  const face: number[] = [], rest: number[] = []
  for (let i = 0; i < list.length; i += 6) { const y = list[i + 4], near = y > 130 && y < 160 && list[i + 5] > -2 && Math.abs(list[i + 3]) < 10; (near ? face : rest).push(...list.slice(i, i + 6)) }
  const first = face.length / 6; list.length = 0
  for (const part of [face, rest]) for (let i = 0; i < part.length; i++) list.push(part[i])
  const n = list.length / 6, out = new ArrayBuffer(n * 28), U = new Uint32Array(out), F = new Float32Array(out), B = new Uint8Array(out), order = new Uint32Array(n)
  for (let i = 0; i < n; i++) { const from = i < first ? 0 : first, j = from + Math.floor(rnd() * (i + 1 - from)); order[i] = order[j]; order[j] = i }
  for (let i = 0; i < n; i++) { const s = order[i] * 6, o = i * 7; U[o] = list[s]; F[o + 1] = list[s + 1]; F[o + 2] = list[s + 2]; for (let k = 0; k < 4; k++) B[i * 28 + 12 + k] = rnd() * 255; F[o + 4] = list[s + 3]; F[o + 5] = list[s + 4]; F[o + 6] = list[s + 5] }
  return { n, first, data: new Uint8Array(out) }
}
function growPlume(count: number, length: number, rnd: () => number) {
  const ease = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, r = (s: number) => (3.2 + 6.3 * ease(.02, .46, s)) * (1 - .60 * ease(.72, 1, s))
  const LOCKS = 460, locks = Array.from({ length: LOCKS }, (_, i) => ({ s: Math.pow((i + .5) / LOCKS, .92), a: i * 2.39996 % 6.28319, k: .3 + .5 * rnd(), w: rnd() })), data = new Float32Array(count * 12)
  for (let i = 0; i < count; i++) {
    let s = 0; do s = rnd(); while (rnd() * 1.05 > .42 + .58 * r(s) / 9.5)
    const a = rnd() * 6.28319, end = ease(.84, 1, s), root = r(s) * .38 * (1 - .75 * end), guard = rnd() < .14
    let radial = (r(s) - root) * (.64 + .40 * Math.sqrt(rnd())) * (guard ? 1.18 : 1)
    const lay = .52 + .16 * (rnd() - .5) + .12 * ease(.25, 0, s)
    let along = radial / Math.tan(lay) * (.86 + .3 * rnd()) * (1 - .25 * ease(.1, 0, s)) + end * 3.4; radial *= 1 - .62 * end
    along = Math.min(along, (1.085 + .05 * rnd() - s) * length)
    let around = (rnd() - .5) * radial * .34, best = 9, lock = locks[0]
    for (let n = Math.max(0, Math.floor(s * LOCKS) - 28); n < Math.min(LOCKS, Math.floor(s * LOCKS) + 28); n++) { const q = locks[n], da = Math.atan2(Math.sin(q.a - a), Math.cos(q.a - a)) * r(s) * .72, d = (q.s - s) ** 2 * length * length * .36 + da * da; if (d < best) { best = d; lock = q } }
    if (best < 9) { const da = Math.atan2(Math.sin(lock.a - a), Math.cos(lock.a - a)) * r(s); around += da * lock.k * .8; along += (lock.s - s) * length * lock.k * .5; radial *= .93 + .14 * lock.w }
    along = Math.max(.4, along); const l = Math.hypot(along, radial, around)
    data.set([s, a, root, Math.floor(lock.w * 8) + Math.min(.999, rnd()), along / l, radial / l, around / l, l, -.05, .13 + .07 * rnd(), .05 * (rnd() - .5), guard ? .045 : .03 + .018 * rnd()], i * 12)
  }
  return data
}
function growMane(h: Head, per: number, rnd: () => number) {
  const { n, kind, len: L, short } = h.guides, total = n * per, data = new Float32Array(total * 12)
  // neighbours wave almost together, so the hair falls in broad soft waves
  const traits = Array.from({ length: n }, (_, g) => { const [x, z] = h.guides.at[g], a = Math.atan2(x, z); return [kind[g] + (h.guides.thin[g] ? .3 : 0), L[g], 1.7 * Math.sin(a * 1.7 + 1) + 1.1 * Math.sin(a * 4.3) + (rnd() - .5) * 2.4, (short[g] ? 13 : 17) + 2.2 * Math.sin(a * 2.9 + 2) + 2 * (rnd() - .5)] })
  for (let i = 0; i < total; i++) { const g = i % n, a = rnd() * 6.28319, r = Math.sqrt(rnd()); data.set([g, Math.cos(a) * r, Math.sin(a) * r, .022 + .018 * rnd(), rnd(), 1 - .38 * rnd() ** 1.5, rnd(), rnd(), ...traits[g]], i * 12) }
  return { data, total }
}

// `plain` draws every hair with half the points: for a cat who sits at some distance.
export function createCat(gl: WebGL2RenderingContext, data: CatData, options: { coat?: number; plume?: number; mane?: number; plain?: boolean; random?: () => number } = {}) {
  if (!gl.getExtension('EXT_color_buffer_float')) throw Error('This graphics card cannot draw to float textures')
  const SEGS = options.plain ? 15 : 34, parallel = gl.getExtension('KHR_parallel_shader_compile')
  const rnd = options.random ?? Math.random, h = data.head, rig = createRig(h), tails = createTails(rnd), mane = createMane(h, data.guides, rig), tailCount = options.plume ?? 22000
  const TH = Math.ceil(h.n / TW), text = sources(LAMP, TW, h.eye), K = mane.K
  const programs: Record<string, { program: WebGLProgram; u: Record<string, WebGLUniformLocation> }> = {}, shaders: WebGLShader[] = []
  for (const [name, vs, fs] of [['pose', text.poseVertex, text.posePaint], ['skin', text.skinVertex, text.surface], ['core', text.coreVertex, text.surface], ['coat', text.coatVertex, text.hair], ['plume', text.plumeVertex, text.hair], ['mane', text.maneVertex, text.hair], ['eye', text.eyeVertex, text.eyePaint], ['dSkin', text.depthSkin, text.nothing], ['dCore', text.depthCore, text.nothing], ['dMane', text.depthMane, text.nothing], ['halo', text.halo, text.haloPaint]]) {
    const program = gl.createProgram()!
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, source.replaceAll('GUIDENODES', String(K)).replace('BAREFACE', options.plain ? '9' : '-1')); gl.compileShader(s); gl.attachShader(program, s); shaders.push(s) }
    gl.linkProgram(program); programs[name] = { program, u: {} }
  }
  const settle = () => {
    for (const [name, p] of Object.entries(programs)) {
      if (!gl.getProgramParameter(p.program, gl.LINK_STATUS)) throw Error('Cat ' + name + ': ' + gl.getAttachedShaders(p.program)?.map(s => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(p.program))
      for (let i = 0; i < gl.getProgramParameter(p.program, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p.program, i)!.name.replace('[0]', ''); p.u[n] = gl.getUniformLocation(p.program, n)! }
    }
    shaders.forEach(s => gl.deleteShader(s)); shaders.length = 0
  }
  const buffers: WebGLBuffer[] = [], arrays: WebGLVertexArrayObject[] = [], textures: WebGLTexture[] = []
  const make = (target: number, bytes: ArrayBufferView) => { const b = gl.createBuffer()!; gl.bindBuffer(target, b); gl.bufferData(target, bytes, gl.STATIC_DRAW); buffers.push(b); return b }
  const array = () => { const a = gl.createVertexArray()!; arrays.push(a); gl.bindVertexArray(a); return a }
  const point = (i: number, n: number, type: number, norm: boolean, stride: number, offset: number, each = 0) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, stride, offset); gl.vertexAttribDivisor(i, each) }
  const fields: Record<string, WebGLBuffer> = {}
  for (const [k, a] of Object.entries(data.f)) fields[k] = make(gl.ARRAY_BUFFER, k === 'fur' ? Float32Array.from(a, v => v / 8000) : a)
  // rows of three bytes are padded by the driver where needed
  const column = (i: number, k: string, n: number, type: number, norm = false) => { gl.bindBuffer(gl.ARRAY_BUFFER, fields[k]); point(i, n, type, norm, 0, 0) }
  const poseArray = array(); column(0, 'pos', 3, gl.SHORT); column(1, 'normal', 2, gl.BYTE, true); column(2, 'comb', 2, gl.BYTE, true); column(3, 'fur', 1, gl.FLOAT); column(4, 'joints', 4, gl.UNSIGNED_BYTE); column(5, 'weights', 4, gl.UNSIGNED_BYTE, true); column(6, 'sit', 3, gl.SHORT); column(7, 'stand', 3, gl.SHORT); column(8, 'ao', 2, gl.UNSIGNED_BYTE, true); column(9, 'press', 1, gl.UNSIGNED_BYTE, true)
  const skinArray = array(); column(0, 'pos', 3, gl.SHORT); column(1, 'mat', 1, gl.UNSIGNED_BYTE); column(2, 'color', 3, gl.UNSIGNED_BYTE, true); column(3, 'fur', 1, gl.FLOAT); make(gl.ELEMENT_ARRAY_BUFFER, data.index)
  const fibre: number[] = []; for (let c = 0; c < 3; c++) for (let k = 0; k < 4; k++) { const a = c * 10 + k * 2; if (!options.plain) fibre.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else if (k % 2 === 0) fibre.push(a, a + 1, a + 4, a + 1, a + 5, a + 4) }
  const fur = sow(data, rnd, options.coat ?? 1), coat = array(); make(gl.ARRAY_BUFFER, fur.data); const fibreIndex = make(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(fibre))
  gl.enableVertexAttribArray(0); gl.vertexAttribIPointer(0, 1, gl.UNSIGNED_INT, 28, 0); gl.vertexAttribDivisor(0, 1); point(1, 2, gl.FLOAT, false, 28, 4, 1); point(2, 4, gl.UNSIGNED_BYTE, true, 28, 12, 1); point(3, 3, gl.FLOAT, false, 28, 16, 1)
  const plume = array(); make(gl.ARRAY_BUFFER, growPlume(tailCount, tails.setup.length, rnd)); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, fibreIndex); for (let i = 0; i < 3; i++) point(i, 4, gl.FLOAT, false, 48, i * 16, 1)
  const hairs = growMane(h, options.mane ?? 180, rnd), maneArray = array(); make(gl.ARRAY_BUFFER, hairs.data); for (let i = 0; i < 3; i++) point(i, 4, gl.FLOAT, false, 48, i * 16, 1)
  const core = array(), RING = 14, ROWS = 50, tube: number[] = [], faces: number[] = []
  for (let k = 0; k <= ROWS; k++) for (let a = 0; a < RING; a++) { tube.push(k / ROWS, a / RING * 6.28319); if (k) { const p = k * RING + a, q = k * RING + (a + 1) % RING; faces.push(p - RING, q - RING, p, p, q - RING, q) } }
  make(gl.ARRAY_BUFFER, new Float32Array(tube)); point(0, 2, gl.FLOAT, false, 8, 0); make(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces))
  const ball = array(), BN = 56, bv: number[] = [], bi: number[] = []
  for (let i = 0; i <= BN; i++) for (let j = 0; j <= BN; j++) { const t = (i / BN) ** 1.0 * 1.9, a = j / BN * 6.283185; bv.push(Math.sin(t) * Math.cos(a), Math.sin(t) * Math.sin(a), Math.cos(t)); if (i && j) { const p = i * (BN + 1) + j; bi.push(p - BN - 2, p - BN - 1, p - 1, p - 1, p - BN - 1, p) } }
  make(gl.ARRAY_BUFFER, new Float32Array(bv)); point(0, 3, gl.FLOAT, false, 12, 0); make(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(bi))
  const empty = array(); gl.bindVertexArray(null)
  const texture = (w: number, hh: number, internal: number, format: number, type: number) => { const t = gl.createTexture()!; textures.push(t); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, hh, 0, format, type, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t }
  // Whoever drew before may have left pictures upside down.
  const flipped = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL), plainRows = (flip: boolean) => { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip ? 1 : 0) }
  plainRows(false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0)
  const tintT = texture(TW, TH, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE), tintTexels = new Uint8Array(TW * TH * 4)
  for (let i = 0; i < h.n; i++) for (let c = 0; c < 3; c++) tintTexels[4 * i + c] = data.f.color[3 * i + c]
  // how much soft light reaches the hollow above the eye
  for (let i = 0; i < h.n; i++) { const x = Math.abs(data.f.pos[3 * i] / h.scale), y = data.f.pos[3 * i + 1] / h.scale, z = data.f.pos[3 * i + 2] / h.scale; let w = Math.min(1, Math.max(0, (4.4 - Math.hypot(x - 3.1, y - 146.6)) / 3)); w = z > 4 ? w * w * (3 - 2 * w) : 0; const s = (v: number) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v) }; tintTexels[4 * i + 3] = 255 * Math.max(w, .62 * s((z - 1) / 4) * s((y - 133) / 3)) }
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TW, TH, gl.RGBA, gl.UNSIGNED_BYTE, tintTexels)
  plainRows(flipped)
  const BONES = h.names.length * 3, boneTexels = new Float32Array(BONES * 4), bones = texture(BONES, 1, gl.RGBA32F, gl.RGBA, gl.FLOAT), chain = texture(NODES, TAILS * 4, gl.RGBA32F, gl.RGBA, gl.FLOAT), guides = texture(K, h.guides.n * 2, gl.RGBA32F, gl.RGBA, gl.FLOAT)
  const skinT = [0, 1, 2].map(() => texture(TW, TH, gl.RGBA32F, gl.RGBA, gl.FLOAT)), depth = texture(SHADE, SHADE, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT)
  const held0 = gl.getParameter(gl.FRAMEBUFFER_BINDING), shadeTarget = gl.createFramebuffer()!, poseTarget = gl.createFramebuffer()!
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadeTarget); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE)
  gl.bindFramebuffer(gl.FRAMEBUFFER, poseTarget); skinT.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers([0, 1, 2].map(i => gl.COLOR_ATTACHMENT0 + i)); gl.bindFramebuffer(gl.FRAMEBUFFER, held0)

  const bind = (unit_: number, t: WebGLTexture | null) => { gl.activeTexture(gl.TEXTURE0 + unit_); gl.bindTexture(gl.TEXTURE_2D, t) }
  let fresh = false, settled = false, ready = false
  const friendly = new Float32Array(TAILS * 3), wind: V3 = [.25, .02, -.15]
  const eyes = (['L', 'R'] as const).map((k, i) => ({ k, x: i ? -1 : 1, rest: rig.rest[rig.id['globe.' + k]], lids: [rig.id['lidU.' + k], rig.id['lidL.' + k]] }))
  let shadow = 0, lampBefore: number[] = []
  const cat = {
    // Ready to draw without holding up the page for the shaders.
    get compiled() { return settled || !parallel || Object.values(programs).every(p => gl.getProgramParameter(p.program, parallel.COMPLETION_STATUS_KHR)) },
    rig, tails, mane, look: { ...look } as Look, mood: calm() as Mood, wind, data,
    get strands() { return { face: fur.first * 3, coat: fur.n * 3, tails: tailCount * TAILS * 3, mane: hairs.total } },
    tailRoots(): V3[] { return [[3.5, 87.6, -5.0], [1.4, 89.4, -4.8], [-1.4, 89.4, -4.8], [-3.5, 87.6, -5.0]].map(p => rig.point('root', p as V3)) },
    update(dt: number, state: { energy?: number; lively?: number; force?: V3; hand?: { at: V3; reach: number } | null; heading?: V3 } = {}) {
      rig.pose(cat.mood); tails.update(dt, cat.tailRoots(), state.heading ?? rig.dir('root', [0, .25, -1]), state); mane.update(dt, cat.mood.stand, wind); fresh = true; ready = true
    },
    draw(view: ArrayLike<number>, projection: ArrayLike<number>, model: ArrayLike<number>, lampDir: V3, light: Light, screen: [number, number], quality: { coat?: number; tails?: number; mane?: number } = {}, time = 0) {
      if (!ready) return null
      if (!settled) { settle(); settled = true }
      const unitSize = Math.hypot(model[0], model[1], model[2]), held = gl.getParameter(gl.FRAMEBUFFER_BINDING), port = gl.getParameter(gl.VIEWPORT), m = cat.mood, dark = !options.plain || shadow++ % 2 === 0, lamp = dark ? lampMatrix(model, lampDir, unitSize) : lampBefore
      lampBefore = lamp
      const put = (name: string) => {
        const { program, u } = programs[name]; gl.useProgram(program)
        const m4 = (k: string, v: ArrayLike<number>) => u[k] && gl.uniformMatrix4fv(u[k], false, v as Float32Array), v3 = (k: string, v: V3 | undefined, d: V3 = [0, 0, 0]) => { if (u[k]) { const q = v ?? d; gl.uniform3f(u[k], q[0], q[1], q[2]) } }, f1 = (k: string, v: number) => u[k] && gl.uniform1f(u[k], v), i1 = (k: string, v: number) => u[k] && gl.uniform1i(u[k], v)
        m4('model', model); m4('view', view); m4('projection', projection); m4('lamp', lamp)
        v3('keyDir', light.keyDir); v3('keyColor', light.keyColor); v3('skyColor', light.skyColor); v3('groundColor', light.groundColor); v3('backDir', light.backDir, [0, 0, -1]); v3('backColor', light.backColor); v3('screenL', light.screenL); v3('screenR', light.screenR); v3('screenDir', light.screenDir, [0, 0, -1]); v3('rightDir', light.rightDir, [1, 0, 0]); v3('upDir', light.upDir, [0, 1, 0])
        const k = cat.look; v3('glowColor', k.glowColor); v3('irisDeep', k.irisDeep); v3('irisMid', k.irisMid); v3('irisPale', k.irisPale); f1('pupil', k.pupil); f1('glow', k.glow)
        f1('unitSize', unitSize); f1('time', time); f1('grid', 1 / h.scale); f1('tailLength', tails.setup.length); v3('wind', wind); f1('standing', m.stand); f1('breath', m.breath); f1('segments', SEGS)
        v3('skull', rig.point('head', [0, 148.4, 1.2])); v3('chest', rig.point('spine02', [0, 110, -1]))
        i1('depthMap', 3); i1('bones', 1); i1('tails', 2); i1('mane', 4); i1('skinP', 5); i1('skinN', 6); i1('skinC', 7); i1('skinK', 8)
        if (u.screen) gl.uniform2f(u.screen, screen[0], screen[1]); if (u.size) gl.uniform2f(u.size, TW, TH)
        return u
      }
      const eachTail = (u: Record<string, WebGLUniformLocation>, draw: () => void) => { for (let i = 0; i < TAILS; i++) { gl.uniform1i(u.tail, i); if (u.friends) gl.uniform3i(u.friends, tails.friends[i * 3], tails.friends[i * 3 + 1], tails.friends[i * 3 + 2]); if (u.friendly) gl.uniform3f(u.friendly, friendly[i * 3], friendly[i * 3 + 1], friendly[i * 3 + 2]); draw() } }
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.CULL_FACE); const before = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL); plainRows(false)
      for (let i = 5; i < 8; i++) bind(i, null); bind(3, null)
      if (fresh) {
        fresh = false; boneTexels.set(rig.matrices)
        bind(1, bones); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, BONES, 1, gl.RGBA, gl.FLOAT, boneTexels); bind(2, chain); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NODES, TAILS * 4, gl.RGBA, gl.FLOAT, tails.texture); bind(4, guides); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, K, h.guides.n * 2, gl.RGBA, gl.FLOAT, mane.texture)
        for (let i = 0; i < TAILS; i++) for (let n = 0; n < 3; n++) { const b = tails.friends[i * 3 + n], g = Math.min(tails.near[i * TAILS + b], tails.near[b * TAILS + i]); friendly[i * 3 + n] = Math.max(0, Math.min(1, (6 - g) / 6)) }
        gl.bindFramebuffer(gl.FRAMEBUFFER, poseTarget); gl.viewport(0, 0, TW, TH); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(poseArray)
        const u = put('pose'); gl.uniform3fv(u.eyeRest, eyes.flatMap(e => e.rest)); gl.uniform3fv(u.eyeNow, eyes.flatMap(e => rig.at[rig.id['globe.' + e.k]])); gl.uniform2iv(u.lids, eyes.flatMap(e => e.lids))
        gl.drawArrays(gl.POINTS, 0, h.n); gl.enable(gl.DEPTH_TEST)
      }
      bind(1, bones); bind(2, chain); bind(4, guides); skinT.forEach((t, i) => bind(5 + i, t)); bind(8, tintT)
      if (dark) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, shadeTarget); gl.viewport(0, 0, SHADE, SHADE); gl.clear(gl.DEPTH_BUFFER_BIT)
        gl.bindVertexArray(skinArray); put('dSkin'); gl.drawElements(gl.TRIANGLES, data.index.length, gl.UNSIGNED_INT, 0)
        gl.bindVertexArray(core); eachTail(put('dCore'), () => gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0))
        gl.bindVertexArray(empty); put('dMane'); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, K * 2, h.guides.n)
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, held); gl.viewport(port[0], port[1], port[2], port[3]); bind(3, depth)
      gl.bindVertexArray(skinArray); put('skin'); gl.drawElements(gl.TRIANGLES, data.index.length, gl.UNSIGNED_INT, 0)
      gl.bindVertexArray(core); eachTail(put('core'), () => gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0))
      let u = put('eye'); gl.bindVertexArray(ball)
      eyes.forEach((e, i) => {
        const j = rig.id['globe.' + e.k], q = mul(rig.rot[j], euler(e.x * h.eye.out * 57.3, 0)), R = h.eye.r * h.eye.scale, X = turn(q, [R, 0, 0]), Y = turn(q, [0, R, 0]), Z = turn(q, [0, 0, R]), p = rig.at[j], shut = Math.min(1, m.blink[i] + .36 * m.squint)
        gl.uniformMatrix4fv(u.globe, false, [...X, 0, ...Y, 0, ...Z, 0, ...p, 1]); gl.uniform1f(u.side, e.x); gl.uniform1f(u.lidUp, .41 - .72 * shut - m.eyes[1] * -1); gl.uniform1f(u.lidLow, .375 - m.eyes[1]); gl.drawElements(gl.TRIANGLES, bi.length, gl.UNSIGNED_SHORT, 0)
      })
      // Seen through a window of the page, only opaque hair hides what lies behind it.
      gl.colorMask(true, true, true, !!options.plain)
      const part = (total: number, share?: number) => Math.max(1, Math.round(total * Math.min(1, share ?? 1))), fat = (total: number, n: number) => Math.min(4, (total / n) ** .85)
      let n = Math.round(fur.first + (fur.n - fur.first) * Math.min(1, quality.coat ?? 1)); u = put('coat'); gl.uniform1f(u.thicken, 1.3 * fat(fur.n - fur.first, Math.max(1, n - fur.first))); gl.bindVertexArray(coat); gl.drawElementsInstanced(gl.TRIANGLES, fibre.length, gl.UNSIGNED_SHORT, 0, n)
      n = part(tailCount, quality.tails); u = put('plume'); gl.uniform1f(u.thicken, 1.25 * fat(tailCount, n)); gl.bindVertexArray(plume); eachTail(u, () => gl.drawElementsInstanced(gl.TRIANGLES, fibre.length, gl.UNSIGNED_SHORT, 0, n))
      n = part(hairs.total, quality.mane); u = put('mane'); gl.uniform1f(u.thicken, 1.2 * fat(hairs.total, n)); gl.bindVertexArray(maneArray); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEGS + 1) * 2, n)
      if (cat.look.glow > 0) { put('halo'); gl.bindVertexArray(empty); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, TAILS); gl.depthMask(true); gl.disable(gl.BLEND) }
      gl.colorMask(true, true, true, true); for (let t = 8; t >= 0; t--) bind(t, null); gl.bindVertexArray(null); gl.useProgram(null); plainRows(before)
      return { depth, lamp, range: LAMP }
    },
    dispose() { buffers.forEach(b => gl.deleteBuffer(b)); arrays.forEach(a => gl.deleteVertexArray(a)); Object.values(programs).forEach(p => gl.deleteProgram(p.program)); textures.forEach(t => gl.deleteTexture(t)); gl.deleteFramebuffer(shadeTarget); gl.deleteFramebuffer(poseTarget) },
  }
  function lampMatrix(model: ArrayLike<number>, dir: V3, unitSize: number) {
    const R = LAMP / 2 * unitSize, at: V3 = [0, cat.mood.stand * 20 + 66, cat.mood.stand * 20 - 8], c = [0, 1, 2].map(i => model[i] * at[0] + model[4 + i] * at[1] + model[8 + i] * at[2] + model[12 + i]), f = unit(dir), s = unit(cross(Math.abs(f[1]) > .95 ? [1, 0, 0] : [0, 1, 0], f)), t = cross(f, s), d = (v: V3) => -(v[0] * c[0] + v[1] * c[1] + v[2] * c[2]) / R
    return [s[0] / R, t[0] / R, -f[0] / R, 0, s[1] / R, t[1] / R, -f[1] / R, 0, s[2] / R, t[2] / R, -f[2] / R, 0, d(s), d(t), -d(f), 1]
  }
  return cat
}
export type Cat = ReturnType<typeof createCat>
