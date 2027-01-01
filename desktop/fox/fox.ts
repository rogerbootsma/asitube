// White nine-tailed fox for any WebGL2 scene. No dependencies.
// Body, rest pose and hair roots after London Fox by Peter Gostev, MIT License.
import { createRig, calm, darts, type Bones, type Mood, type V3 } from './rig'
import { createTails, roots, plume as outline, NODES, TAILS, type TailSetup } from './tails'
import { sources } from './shaders'
export { calm, darts, type Mood, type V3 }
export type { TailSetup }

export type Light = {
  keyDir: V3; keyColor: V3; skyColor: V3; groundColor: V3
  backDir?: V3; backColor?: V3
  screenL?: V3; screenR?: V3; screenDir?: V3
  rightDir?: V3; upDir?: V3
}
export type Look = { glowColor: V3; glow: number; iris: V3; pupil: number }
export const look: Look = { glowColor: [.34, .78, 1.25], glow: 1, iris: [.24, .74, 1], pupil: .45 }

async function inflate(buffer: ArrayBuffer) {
  return new Uint8Array(await new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
}
type Layout = { n: number; fields: [number, 1 | 2][]; delta?: number }
// Columns are stored byte by byte. Positions are zigzag differences.
function columns(bytes: Uint8Array, at: number, n: number, widths: number[], delta: number[] = []) {
  const stride = (9 + widths.reduce((a, b) => a + b, 0)) & ~3, out = new Uint8Array(n * stride), view = new DataView(out.buffer)
  for (let c = 0; c < 3; c++) {
    let v = 0
    for (let i = 0; i < n; i++) { const z = bytes[at + i] | bytes[at + n + i] << 8; v = (v + ((z >>> 1) ^ -(z & 1))) << 16 >> 16; view.setInt16(i * stride + 2 * c, v, true) }
    at += 2 * n
  }
  let o = 6
  widths.forEach((w, f) => { for (let c = 0; c < w; c++, o++) { let v = 0; const d = delta.includes(f + 1); for (let i = 0; i < n; i++) { v = d ? v + bytes[at + i] & 255 : bytes[at + i]; out[i * stride + o] = v } at += n } })
  return { data: out, stride, at }
}
export async function readFox(buffer: ArrayBuffer) {
  const bytes = await inflate(buffer), view = new DataView(bytes.buffer), size = view.getUint32(0, true)
  const head = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + size))) as { joints: number; names: string[]; vertices: number; triangles: number; index: number; whiskers: number; coat: number[]; scale: number }
  let at = 4 + size
  const floats = (n: number) => { const f = new Float32Array(bytes.slice(at, at + n * 4).buffer); at += n * 4; return f }
  const bones: Bones = { names: head.names, count: head.joints, rest: floats(head.joints * 4), sit: floats(head.joints * 7), stand: floats(head.joints * 7) }
  const skin = columns(bytes, at, head.vertices, [2, 2, 3, 4, 4, 1]); at = skin.at
  const index = new Uint16Array(head.triangles * 3)
  let v = 0
  for (let i = 0; i < index.length; i++) { let z = 0, s = 0, b; do { b = bytes[at++]; z += (b & 127) * 2 ** s; s += 7 } while (b > 127); v += z % 2 ? -(z + 1) / 2 : z / 2; index[i] = v }
  const widths = [3, 1, 3, 1, 2, 1, 1, 1, 4, 4]
  const whiskers = columns(bytes, at, head.whiskers, widths); at = whiskers.at
  const coat = []
  for (const n of head.coat.slice(0, 2)) { const c = columns(bytes, at, n, widths, [2]); at = c.at; coat.push(c.data) }
  return { head, bones, skin, index, whiskers: whiskers.data, coat }
}
export async function readCoat(buffer: ArrayBuffer, counts: number[]) {
  const bytes = await inflate(buffer), out: Uint8Array[] = []
  let at = 0
  for (const n of counts.slice(2)) { const c = columns(bytes, at, n, [3, 1, 3, 1, 2, 1, 1, 1, 4, 4], [2]); at = c.at; out.push(c.data) }
  return out
}
export type FoxData = Awaited<ReturnType<typeof readFox>>

// One tail's worth of hair, grown from a seed and shared by all nine.
function growPlume(count: number, length: number) {
  let seed = 9173
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const ease = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
  const r = outline
  const LOCKS = 360
  // Locks: hairs lean towards a few hundred shared tips.
  const locks = Array.from({ length: LOCKS }, (_, i) => ({ s: (i + .5) / LOCKS, a: i * 2.39996 % 6.28319, k: .5 + .42 * rnd(), w: rnd() }))
  const data = new Float32Array(count * 12)
  for (let i = 0; i < count; i++) {
    let s = 0
    do s = rnd(); while (rnd() * 1.05 > .40 + .60 * r(s) / 9.7)
    const a = rnd() * 6.28319, end = ease(.74, 1, s), root = r(s) * .42 * (1 - .8 * end), guard = rnd() < .13
    let radial = (r(s) - root) * (.66 + .38 * Math.sqrt(rnd())) * (guard ? 1.16 : 1)
    const lay = .40 + .15 * (rnd() - .5) + .10 * ease(.25, .0, s)
    let along = radial / Math.tan(lay) * (.86 + .3 * rnd()) * (1 - .25 * ease(.1, 0, s)) + end * 7.5 + 1
    radial *= 1 - .62 * end
    along = Math.min(along, (.985 + .20 * rnd() * rnd() - s) * length)
    let around = (rnd() - .5) * (radial * .34 + end * 2.4)
    let best = 9, lock = locks[0]
    for (let n = Math.max(0, Math.floor(s * LOCKS) - 24); n < Math.min(LOCKS, Math.floor(s * LOCKS) + 24); n++) { const q = locks[n], da = Math.atan2(Math.sin(q.a - a), Math.cos(q.a - a)) * r(s) * .72, d = (q.s - s) ** 2 * length * length * .36 + da * da; if (d < best) { best = d; lock = q } }
    if (best < 9) { const da = Math.atan2(Math.sin(lock.a - a), Math.cos(lock.a - a)) * r(s); around += da * lock.k * .8; along += (lock.s - s) * length * lock.k * .5; radial *= .93 + .14 * lock.w }
    // Towards the tip the hair gathers in a few wisps of their own length.
    if (end > 0) { const w = Math.floor(rnd() * 7), q = Math.sin(w * 12.9 + 1) * .5 + .5; radial += end * (q - .35) * 1.5; around += end * Math.sin(w * 4.7) * 1.5; along += end * (q - .5) * 4.5 }
    along = Math.max(.4, along)
    const l = Math.hypot(along, radial, around)
    const depth = Math.min(.999, radial / (r(s) - root + .01) * .8)
    data.set([s, a, root, Math.floor(lock.w * 8) + Math.min(.999, rnd()), along / l, radial / l, around / l, l, -.05, .13 + .07 * rnd(), .05 * (rnd() - .5), guard ? .036 : .024 + .016 * rnd()], i * 12)
  }
  return data
}

export function createFox(gl: WebGL2RenderingContext, data: FoxData, options: { plume?: number; random?: () => number } = {}) {
  const LAMP = 190, tailCount = options.plume ?? 15000
  const rig = createRig(data.bones), tails = createTails(options.random)
  let tailLength = tails.setup.length
  const text = sources(tailLength, LAMP)
  const programs: Record<string, { program: WebGLProgram; u: Record<string, WebGLUniformLocation> }> = {}
  const shaders: WebGLShader[] = []
  for (const [name, vs, fs] of [['coat', text.coatVertex, text.hair], ['plume', text.plumeVertex, text.hair], ['skin', text.skinVertex, text.surface], ['core', text.coreVertex, text.surface], ['shadeSkin', text.depthSkin, text.nothing], ['shadeCore', text.depthCore, text.nothing], ['halo', text.halo, text.haloPaint]]) {
    const program = gl.createProgram()!
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s); shaders.push(s) }
    gl.linkProgram(program)
    programs[name] = { program, u: {} }
  }
  // Let the driver compile in the background where it can, so the car never stutters.
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  const compiled = () => !parallel || Object.values(programs).every(p => gl.getProgramParameter(p.program, parallel.COMPLETION_STATUS_KHR))
  const settle = () => {
    for (const [name, p] of Object.entries(programs)) {
      if (!gl.getProgramParameter(p.program, gl.LINK_STATUS)) throw Error('Fox ' + name + ': ' + gl.getAttachedShaders(p.program)?.map(s => gl.getShaderInfoLog(s)).join('\n') + gl.getProgramInfoLog(p.program))
      for (let i = 0; i < gl.getProgramParameter(p.program, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p.program, i)!.name.replace('[0]', ''); p.u[n] = gl.getUniformLocation(p.program, n)! }
    }
    shaders.forEach(s => gl.deleteShader(s)); shaders.length = 0
  }
  const buffers: WebGLBuffer[] = [], arrays: WebGLVertexArrayObject[] = []
  const make = (target: number, bytes: ArrayBufferView | number) => { const b = gl.createBuffer()!; gl.bindBuffer(target, b); typeof bytes === 'number' ? gl.bufferData(target, bytes, gl.STATIC_DRAW) : gl.bufferData(target, bytes, gl.STATIC_DRAW); buffers.push(b); return b }
  const array = () => { const a = gl.createVertexArray()!; arrays.push(a); gl.bindVertexArray(a); return a }
  const point = (i: number, n: number, type: number, norm: boolean, stride: number, offset: number, each = 0) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, stride, offset); gl.vertexAttribDivisor(i, each) }
  // Never touch the vertex array the scene has bound.
  gl.bindVertexArray(null)
  // Three hairs of five pieces each.
  const fibre: number[] = []
  for (let c = 0; c < 3; c++) for (let k = 0; k < 5; k++) { const a = c * 12 + k * 2; fibre.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
  const strandIndex = make(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(fibre))
  function coatArray(bytes: Uint8Array | number) {
    const vao = array(), buffer = make(gl.ARRAY_BUFFER, bytes), S = 28, B = gl.BYTE, U = gl.UNSIGNED_BYTE
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, strandIndex)
    point(0, 3, gl.SHORT, false, S, 0, 1); point(2, 3, B, true, S, 6, 1); point(3, 1, U, true, S, 9, 1); point(4, 3, B, true, S, 10, 1); point(5, 1, U, true, S, 13, 1)
    point(6, 2, B, true, S, 14, 1); point(1, 2, U, true, S, 16, 1); point(7, 1, U, true, S, 18, 1); point(8, 4, U, false, S, 19, 1); point(9, 4, U, true, S, 23, 1)
    return { vao, buffer }
  }
  const total = data.head.coat.reduce((a, b) => a + b, 0), fur = coatArray(total * 28)
  let grown = 0
  // Files are sorted by place, which packs small. Mixed again here, any first
  // share of the hairs covers the whole fox evenly.
  const mixed = (bytes: Uint8Array) => {
    const rows = new Uint32Array(bytes.slice().buffer), n = bytes.length / 28
    let seed = 77
    for (let i = n - 1; i > 0; i--) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; const k = Math.floor(seed / 4294967296 * (i + 1)); for (let c = 0; c < 7; c++) { const v = rows[i * 7 + c]; rows[i * 7 + c] = rows[k * 7 + c]; rows[k * 7 + c] = v } }
    return rows
  }
  const grow = (parts: Uint8Array[]) => { gl.bindBuffer(gl.ARRAY_BUFFER, fur.buffer); for (const p of parts) { gl.bufferSubData(gl.ARRAY_BUFFER, grown * 28, mixed(p)); grown += p.length / 28 } }
  grow(data.coat)
  const whiskers = coatArray(data.whiskers)
  const skin = array(); make(gl.ARRAY_BUFFER, data.skin.data)
  { const S = data.skin.stride; point(0, 3, gl.SHORT, false, S, 0); point(1, 2, gl.BYTE, true, S, 6); point(2, 2, gl.UNSIGNED_BYTE, true, S, 8); point(3, 3, gl.UNSIGNED_BYTE, true, S, 10); point(4, 4, gl.UNSIGNED_BYTE, false, S, 13); point(5, 4, gl.UNSIGNED_BYTE, true, S, 17); point(6, 1, gl.UNSIGNED_BYTE, true, S, 21) }
  make(gl.ELEMENT_ARRAY_BUFFER, data.index)
  const plume = array(); make(gl.ARRAY_BUFFER, growPlume(tailCount, tailLength)); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, strandIndex)
  for (let i = 0; i < 3; i++) point(i, 4, gl.FLOAT, false, 48, i * 16, 1)
  const core = array(), RING = 14, ROWS = 46, tube: number[] = [], faces: number[] = []
  for (let k = 0; k <= ROWS; k++) for (let a = 0; a < RING; a++) { tube.push(k / ROWS, a / RING * 6.28319); if (k) { const p = k * RING + a, q = k * RING + (a + 1) % RING; faces.push(p - RING, q - RING, p, p, q - RING, q) } }
  make(gl.ARRAY_BUFFER, new Float32Array(tube)); point(0, 2, gl.FLOAT, false, 8, 0); make(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces))
  const empty = array(); gl.bindVertexArray(null)

  const texture = (w: number, h: number, internal: number, format: number, type: number) => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t }
  const SHADE = 768
  const rows = Math.ceil(data.head.joints * 3 / 240), boneTexels = new Float32Array(240 * rows * 4)
  const bones = texture(240, rows, gl.RGBA32F, gl.RGBA, gl.FLOAT), chain = texture(NODES, TAILS * 4, gl.RGBA32F, gl.RGBA, gl.FLOAT)
  const depth = texture(SHADE, SHADE, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT)
  const shadeTarget = gl.createFramebuffer()!
  const heldFrame = gl.getParameter(gl.FRAMEBUFFER_BINDING)
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadeTarget)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0)
  gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE)
  gl.bindFramebuffer(gl.FRAMEBUFFER, heldFrame)

  let fresh = true, settled = false, ready = false
  const friendly = new Float32Array(TAILS * 3)
  const wind: V3 = [0, 0, 0]
  const fox = {
    rig, tails, look: { ...look } as Look, mood: calm('sit') as Mood,
    get settled() { return settled },
    get strands() { return { coat: grown * 3, tails: tailCount * TAILS * 3 } },
    addCoat: grow, wind,
    tailRoots(): V3[] { return roots.map(p => rig.point('Hips', p)) },
    update(dt: number, state: { energy?: number; lively?: number; force?: V3; hand?: { at: V3; reach: number } | null; heading?: V3; fade?: number } = {}) {
      rig.pose(fox.mood, state.fade, dt)
      const base = fox.tailRoots()
      tails.update(dt, base, state.heading ?? rig.dir('Hips', [0, .1, -1]), state)
      fresh = true; ready = true
    },
    // Lamp direction in scene space; `model` puts fox centimetres into the scene.
    draw(view: ArrayLike<number>, projection: ArrayLike<number>, model: ArrayLike<number>, lampDir: V3, light: Light, screen: [number, number], quality: { coat?: number; tails?: number; full?: boolean; wait?: boolean; shaded?: boolean } = {}, time = 0) {
      if (!ready) return
      if (!settled) { if (!quality.wait && !compiled()) return; settle(); settled = true }
      const unitSize = Math.hypot(model[0], model[1], model[2])
      const held = gl.getParameter(gl.FRAMEBUFFER_BINDING), port = gl.getParameter(gl.VIEWPORT)
      if (fresh) {
        fresh = false
        boneTexels.set(rig.matrices)
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, bones); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0)
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 240, rows, gl.RGBA, gl.FLOAT, boneTexels)
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, chain)
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NODES, TAILS * 4, gl.RGBA, gl.FLOAT, tails.texture)
        for (let i = 0; i < TAILS; i++) for (let n = 0; n < 3; n++) { const b = tails.friends[i * 3 + n], g = Math.min(tails.near[i * TAILS + b], tails.near[b * TAILS + i]); friendly[i * 3 + n] = Math.max(0, Math.min(1, (6 - g) / 6)) }
      }
      const lamp = lampMatrix(model, lampDir, unitSize)
      const put = (name: string) => {
        const { program, u } = programs[name]
        gl.useProgram(program)
        const m4 = (k: string, v: ArrayLike<number>) => u[k] && gl.uniformMatrix4fv(u[k], false, v as Float32Array)
        const v3 = (k: string, v: V3 | undefined, d: V3 = [0, 0, 0]) => { if (u[k]) { const q = v ?? d; gl.uniform3f(u[k], q[0], q[1], q[2]) } }
        const f1 = (k: string, v: number) => u[k] && gl.uniform1f(u[k], v)
        const i1 = (k: string, v: number) => u[k] && gl.uniform1i(u[k], v)
        m4('model', model); m4('view', view); m4('projection', projection); m4('lamp', lamp)
        v3('keyDir', light.keyDir); v3('keyColor', light.keyColor); v3('skyColor', light.skyColor); v3('groundColor', light.groundColor)
        v3('backDir', light.backDir, [0, 0, -1]); v3('backColor', light.backColor); v3('screenL', light.screenL); v3('screenR', light.screenR); v3('screenDir', light.screenDir, [0, 0, -1])
        v3('rightDir', light.rightDir, [1, 0, 0]); v3('upDir', light.upDir, [0, 1, 0]); v3('glowColor', fox.look.glowColor); v3('irisColor', fox.look.iris)
        f1('unitSize', unitSize); f1('time', time); f1('glow', fox.look.glow); f1('pupil', fox.look.pupil); f1('grid', data.head.scale); f1('tailLength', tailLength); f1('fullness', tails.setup.full); v3('wind', wind)
        i1('depthMap', 3); i1('bones', 1); i1('tails', 2)
        if (u.screen) gl.uniform2f(u.screen, screen[0], screen[1])
        if (u.gazing) gl.uniform4f(u.gazing, fox.mood.eyes[0], fox.mood.eyes[1], Math.min(1, fox.mood.blink + fox.mood.squint * .42), fox.mood.jaw)
        const g = data.bones.rest, L = rig.id.GlobeL * 4, R = rig.id.GlobeR * 4
        v3('globeL', [g[L], g[L + 1], g[L + 2]]); v3('globeR', [g[R], g[R + 1], g[R + 2]])
        return u
      }
      const eachTail = (u: Record<string, WebGLUniformLocation>, draw: () => void) => {
        for (let i = 0; i < TAILS; i++) {
          gl.uniform1i(u.tail, i)
          if (u.friends) gl.uniform3i(u.friends, tails.friends[i * 3], tails.friends[i * 3 + 1], tails.friends[i * 3 + 2])
          if (u.friendly) gl.uniform3f(u.friendly, friendly[i * 3], friendly[i * 3 + 1], friendly[i * 3 + 2])
          draw()
        }
      }
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.CULL_FACE)
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, null)
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, bones); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, chain)
      if (!quality.shaded) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadeTarget); gl.viewport(0, 0, SHADE, SHADE); gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.bindVertexArray(skin); put('shadeSkin'); gl.drawElements(gl.TRIANGLES, data.index.length, gl.UNSIGNED_SHORT, 0)
      gl.bindVertexArray(core); eachTail(put('shadeCore'), () => gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0))
      gl.bindFramebuffer(gl.FRAMEBUFFER, held); gl.viewport(port[0], port[1], port[2], port[3])
      }
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, depth)
      gl.bindVertexArray(skin); put('skin'); gl.drawElements(gl.TRIANGLES, data.index.length, gl.UNSIGNED_SHORT, 0)
      gl.bindVertexArray(core); eachTail(put('core'), () => gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0))
      const full = quality.full ?? true, per = full ? 90 : 30
      const share = Math.min(1, quality.coat ?? 1), n = Math.max(1, Math.round(grown * share)), m = Math.max(1, Math.round(tailCount * Math.min(1, quality.tails ?? 1)))
      let u = put('coat')
      gl.uniform1i(u.whisker, 0); gl.uniform1f(u.thicken, 1.3 * Math.min(2.7, (total / n) ** .85) * (full ? 1 : 1.75))
      gl.bindVertexArray(fur.vao); gl.drawElementsInstanced(gl.TRIANGLES, per, gl.UNSIGNED_SHORT, 0, n)
      gl.uniform1i(u.whisker, 1); gl.uniform1f(u.thicken, 1)
      gl.bindVertexArray(whiskers.vao); gl.drawElementsInstanced(gl.TRIANGLES, 30, gl.UNSIGNED_SHORT, 0, data.head.whiskers)
      u = put('plume'); gl.uniform1f(u.thicken, 1.25 * Math.min(3, (15000 / m) ** .85) * (full ? 1 : 1.75))
      gl.bindVertexArray(plume); eachTail(u, () => gl.drawElementsInstanced(gl.TRIANGLES, per, gl.UNSIGNED_SHORT, 0, m))
      if (fox.look.glow > 0) {
        put('halo'); gl.bindVertexArray(empty); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false)
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, TAILS)
        gl.depthMask(true); gl.disable(gl.BLEND)
      }
      for (const t of [3, 2, 1, 0]) { gl.activeTexture(gl.TEXTURE0 + t); gl.bindTexture(gl.TEXTURE_2D, null) }
      gl.bindVertexArray(null); gl.useProgram(null)
    },
    setTailLength(l: number) { tailLength = l; tails.configure({ length: l }) },
    dispose() {
      buffers.forEach(b => gl.deleteBuffer(b)); arrays.forEach(a => gl.deleteVertexArray(a)); Object.values(programs).forEach(p => gl.deleteProgram(p.program))
      for (const t of [bones, chain, depth]) gl.deleteTexture(t)
      gl.deleteFramebuffer(shadeTarget)
    },
  }
  function lampMatrix(model: ArrayLike<number>, dir: V3, unitSize: number) {
    const R = LAMP / 2 * unitSize, at = rig.where('Rib'), c = [0, 1, 2].map(i => model[i] * at[0] + model[4 + i] * (at[1] + 14) + model[8 + i] * (at[2] - 14) + model[12 + i])
    const z = Math.hypot(...dir), f = dir.map(v => v / z), a = Math.abs(f[1]) > .95 ? [1, 0, 0] : [0, 1, 0]
    let s = [a[1] * f[2] - a[2] * f[1], a[2] * f[0] - a[0] * f[2], a[0] * f[1] - a[1] * f[0]]; const sl = Math.hypot(...s); s = s.map(v => v / sl)
    const t = [f[1] * s[2] - f[2] * s[1], f[2] * s[0] - f[0] * s[2], f[0] * s[1] - f[1] * s[0]]
    const d = (v: number[]) => -(v[0] * c[0] + v[1] * c[1] + v[2] * c[2]) / R
    return [s[0] / R, t[0] / R, -f[0] / R, 0, s[1] / R, t[1] / R, -f[1] / R, 0, s[2] / R, t[2] / R, -f[2] / R, 0, d(s), d(t), -d(f), 1]
  }
  return fox
}
export type Fox = ReturnType<typeof createFox>
