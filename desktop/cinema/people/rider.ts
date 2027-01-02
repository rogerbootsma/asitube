// Your own body in the Cadillac: one of the low-poly people on the seat you look from, without the head.
// Everything happens in the space of the person: metres of the body, its zero on the floor of the car under
// the hips, looking along -Z like the car. `size` and `at` lead from there into the car.
import { use } from './engine.js'
import data from './bases.js'
import { buildPerson, B } from './builder.js'
import { makeMesh, makeColours } from './look.js'
import { pace } from './cloth.js'
import { add, both, hand, foot, fingers, noise, pose, solve } from './move.js'
import { parsePerson } from './list'
import { cabinLight, frontSeat, rearSeat, solids, type CabinLight } from '../../fox/cabin'
import { createContact } from '../../fox/contact'
import type { OwnBody } from '../places'

type V3 = [number, number, number]
const FLOOR = .32
// Measured on the car. hip: where the hip joint lies, height of the cushion there; back: how far the trunk leans back;
// leg: how far the legs are stretched; apart: how far the feet stand from the middle.
type Seat = { x: number; z: number; cushion: number; back: number; leg: [number, number]; apart: number; arms: 'wheel' | 'lap' | 'thighs'; rear: boolean; out?: number }
const seats: Seat[] = [
  { x: 0, z: .885, cushion: .535, back: .50, leg: [.79, .73], apart: .085, arms: 'lap', rear: true },
  { x: -.414, z: -.055, cushion: .505, back: .36, leg: [.97, .955], apart: .175, arms: 'wheel', rear: false, out: .42 },
  { x: .414, z: -.055, cushion: .525, back: .44, leg: [.93, .87], apart: .09, arms: 'thighs', rear: false },
  { x: -.385, z: .875, cushion: .535, back: .46, leg: [.78, .74], apart: .085, arms: 'lap', rear: true },
  { x: .385, z: .875, cushion: .535, back: .46, leg: [.74, .78], apart: .085, arms: 'thighs', rear: true },
]
const wheel = { at: [-.4205, .865, -.339] as V3, up: [0, .936, -.352] as V3, radius: .207 }
const cushions = (z: number, rear: boolean) => { const e = z - (rear ? .51 : -.42); return (rear ? .595 : .557) - .9 * Math.max(0, .09 - e) ** 1.4 - .30 * Math.max(0, e - .15) ** 1.15 }
const backrest = (y: number, rear: boolean) => (rear ? .985 : .06) + Math.max(0, y - .58) * .46

const shading = `
uniform vec3 keyDir,keyColor,skyColor,groundColor,backDir,backColor,screenL,screenR,screenDir,rightDir;uniform float deep;
float exposureHint(){return .8;}
vec4 finish(vec3 c){c=clamp(c,0.,24.);c=mix(c,1.-.30*exp((.70-c)/.30),step(.70,c));return vec4(pow(c,vec3(.4545)),1.);}
vec3 light(vec3 a,vec3 N,vec3 V,float rough,float gloss){
  // Down in the footwell little light arrives.
  float open=mix(deep,1.,smoothstep(.06,.50,world.y)),nv=clamp(dot(N,V),.02,1.),rim=pow(1.-nv,3.);
  vec3 e=keyColor*max(0.,dot(N,keyDir)*.85+.15)+mix(groundColor,skyColor,.5+.5*N.y)+backColor*max(0.,dot(N,backDir)*.7+.1);
  e+=screenL*max(0.,dot(N,screenDir)*.8+.2)+screenR*max(0.,dot(N,rightDir)*.8+.2);
  vec3 c=a*e*open*.86,H=normalize(keyDir+V);
  c+=(.03+gloss*.5)*keyColor*open*pow(max(0.,dot(N,H)),mix(70.,7.,rough))*(1.1-rough)+(backColor*max(0.,dot(N,backDir)*.5+.5)+screenL*.6)*a*rim*.5*open;
  return c;
}`

// How somebody sits in a car: leaning back, the knees up, the feet on the floor in front of the seat.
function ride(t: number, who: any, s: Seat, size: number, turn: number, still: boolean, p = pose() as any) {
  const { body } = who, P = body.P, T = P[B['thigh.L']], f = who.female, br = still ? 0 : Math.sin(t * 1.45 + who.a * 6), n = still ? 0 : noise(t * .7, who.a)
  const low = (s.cushion - FLOOR) / size + body.seat - .020, R = s.back
  p.off[1] += low - T[1]; p.off[2] += -T[2]
  add(p, 'hips', -R * .78, 0, n * .008); add(p, 'spine', -R * .22 + br * .006, 0, n * .01); add(p, 'chest', R * .16 + br * .012, 0, n * .006)
  add(p, 'neck', R * .44); add(p, 'head', R * .40); both(p, 'clavicle', 0, 0, .01 + br * .012)
  const length = body.thigh + body.shin, ankle = P[B['foot.L']][1], knees: V3[] = []
  ;(['L', 'R'] as const).forEach((side, i) => {
    const d = length * s.leg[i], down = low - ankle, z = Math.sqrt(Math.max(.01, d * d - down * down)), x = s.apart + (f ? -.01 : .012)
    foot(p, side, body, x, z, 0, 0, f ? .04 : .16, s.out ?? (f ? 0 : .10))
    // The knee, where the two bones meet. The joint is asked to go up rather than forward.
    const a = (body.thigh ** 2 + d * d - body.shin ** 2) / (2 * d), h = Math.sqrt(Math.max(0, body.thigh ** 2 - a * a))
    knees.push([(T[0] + x) / 2, low - down * a / d + z / d * h, z * a / d + down / d * h])
  })
  p.up = true
  const onThigh = (side: 'L' | 'R', k: number, inward = 0) => {
    const q = knees[side === 'L' ? 0 : 1], r = body.thighR + (body.kneeR - body.thighR) * k + body.cloth, l = Math.hypot(q[1] - low, q[2]), up: V3 = [0, q[2] / l, -(q[1] - low) / l], along: V3 = [0, (q[1] - low) / l, q[2] / l]
    const lift = r + (who.skirt ? .044 : .032)
    hand(p, side, 1, [T[0] + (q[0] - T[0]) * k + (f ? .004 : .026) - inward, low + (q[1] - low) * k + up[1] * lift, q[2] * k + up[2] * lift - .03], [.9, -.35, -.3], [-.12 - inward * 6, along[1] - .10, along[2]], [.05, -up[1], -up[2]])
    fingers(p, side, .12 + .04 * n, .06)
  }
  if (s.arms === 'wheel') for (const side of 'LR' as unknown as ('L' | 'R')[]) {
    const m = side === 'L' ? 1 : -1, angle = (m > 0 ? Math.PI - .38 : .38) + turn, c = Math.cos(angle), q = Math.sin(angle)
    // The point of the rim in the space of the person, who looks along +Z while the limbs are set.
    const at = [0, 1, 2].map(i => wheel.at[i] + wheel.radius * ((i ? 0 : c) + wheel.up[i] * q)), rim: V3 = [(s.x - at[0]) / size, (at[1] - FLOOR) / size, (s.z - at[2]) / size]
    const point: V3 = [-.34, .62, .70]
    hand(p, side, 1, [rim[0] * m + .052, rim[1] - .062, rim[2] - .058], [.55, -1, -.25], point, [-.80, -.10, .45])
    fingers(p, side, .95, .03)
  } else if (s.arms === 'lap') { onThigh('L', .52, .035); onThigh('R', .60) } else { onThigh('L', .62); onThigh('R', .56, .02) }
  return p
}

export async function makeRider(load: (body: string) => Promise<any>, T: any) {
  const engine = { ...T, DataTexture, RawShaderMaterial, DoubleSide: 2, DynamicDrawUsage: 35048, FloatType: 0, GLSL3: '', RGBAFormat: 0, SRGBColorSpace: 'srgb' }
  const shapes = new Map<string, Promise<void>>()
  let now: Body | undefined, wanted = '', gone = false, gl: WebGL2RenderingContext | undefined, gpu: ReturnType<typeof upload> | undefined, program: ReturnType<typeof compile> | undefined
  let contact: ReturnType<typeof createContact> | undefined, laid = -1, clock = 0, seen = true
  const state = { t: 0, seat: 0, turn: 0, yaw: 0, pitch: 0, still: false, eye: [0, 0, 0] as V3 }
  function dressed(id: string) {
    const who = parsePerson(id)!, base: any = data.people.find((b: any) => b.code === who.body), built: any = buildPerson(base, who.outfit, data.hand)
    // With the knees this high a skirt lies tight. A little more room keeps the skin under it.
    if (built.cloth.length && !built.over) built.over = .012
    const mesh: any = makeMesh(built, makeColours(who.seed, { male: base.sex === 'm', tone: who.tone === 'b' ? 'bright' : 'mellow', patches: who.skin === 'p' } as any), 'fcp'.indexOf(who.finish), shading, {}, true)
    const P = built.P, a = (who.seed * .6180339) % 1, eyes = [0, 1, 2].map(k => built.eyes.reduce((s: number, [v]: any) => s + built.V[v][k], 0) / built.eyes.length - P[B.head][k])
    return { id, mesh, P, eyes, who: { a, female: base.sex === 'f', body: built.body, skirt: built.over === .012 }, at: [0, 0, 0] as V3, size: 1, seat: -1, neck: [0, 0, 0] as V3, pose: pose() as any, points: [] as V3[], head: 0, last: -1, fresh: true }
  }
  type Body = ReturnType<typeof dressed>
  const world = (b: Body, name: string): V3 => { const i = B[name] * 12, m = b.mesh.material.uniforms.bones.value, q = b.P[B[name]]; return [0, 1, 2].map(r => m[i + r * 4] * q[0] + m[i + r * 4 + 1] * q[1] + m[i + r * 4 + 2] * q[2] + m[i + r * 4 + 3]) as V3 }
  const toCar = (b: Body, p: V3): V3 => [b.at[0] + p[0] * b.size, b.at[1] + p[1] * b.size, b.at[2] + p[2] * b.size]
  function place(b: Body, seat: number) {
    const s = seats[seat]
    b.seat = seat; b.at = [s.x, FLOOR, s.z]; b.size = 1
    // As tall as the view asks for, within reason.
    for (let i = 0; i < 2; i++) {
      solve(b.P, ride(0, b.who, s, b.size, 0, true), [0, 0, 0], Math.PI, b.mesh.material.uniforms.bones.value)
      b.size = Math.max(.90, Math.min(1, b.size * (1.205 - FLOOR) / (toCar({ ...b, size: 1, at: [0, 0, 0] } as Body, world(b, 'head'))[1] * b.size + b.eyes[1] * b.size)))
    }
    solve(b.P, ride(0, b.who, s, b.size, 0, true), [0, 0, 0], Math.PI, b.mesh.material.uniforms.bones.value)
    b.neck = toCar(b, world(b, 'head')); b.points = ['hand.L', 'hand.R', 'shin.L', 'shin.R', 'hips', 'chest', 'foot.L', 'foot.R', 'forearm.L', 'forearm.R'].map(k => toCar(b, world(b, k)))
    b.pose = undefined; b.fresh = true; b.mesh.userData.cloth?.reset(); laid = -1
  }
  const seat = {
    x: 0, y: 0, z: 0,
    // What the clothes may not enter: the cushion, the backrest and the step behind the feet.
    push(p: V3) {
      const b = now!, s = seats[b.seat], y = b.at[1] + p[1] * b.size, z = b.at[2] + p[2] * b.size, edge = s.rear ? .505 : -.425
      if (z > edge) { const top = cushions(z, s.rear) + .016; if (y < top && y > .40) { if (z - edge < (top - y) * 1.2 && z - edge < .12) p[2] = (edge - b.at[2]) / b.size; else p[1] = (top - b.at[1]) / b.size } }
      const back = backrest(y, s.rear) - .006; if (y > .6 && z > back) p[2] = (back - b.at[2]) / b.size
      if (s.rear && z > .44 && y < .43) p[1] = (.432 - b.at[1]) / b.size
    },
  }
  return {
    get ready() { return !!now && now.id === wanted }, get triangles() { return now?.mesh.userData.triangles ?? 0 }, get body() { return now },
    // Whom to show. The next person is dressed first, then the two change places.
    async wear(id: string) {
      wanted = id
      const who = parsePerson(id)
      if (!who) throw Error('No such person')
      const base: any = data.people.find((b: any) => b.code === who.body)
      if (!base.head) {
        if (!shapes.has(who.body)) shapes.set(who.body, load(who.body).then(shape => {
          if (shape?.code !== who.body || !shape.head?.v?.length) throw Error('Unusable body')
          Object.assign(base, shape)
        }).finally(() => shapes.delete(who.body)))
        await shapes.get(who.body)
      }
      if (gone || wanted !== id || now?.id === id) return
      use(engine)
      const next = dressed(id)
      gpu?.dispose(); gpu = undefined; now?.mesh.geometry.dispose(); now = next
    },
    update(f: { t: number; seat: number; turn: number; yaw: number; pitch: number; still: boolean; eye: V3; own: OwnBody }) {
      if (!now) return
      if (now.seat !== f.seat) place(now, f.seat)
      Object.assign(state, f)
      f.own.seat = f.seat; f.own.neck = now.neck; f.own.eyes = [(now.eyes[2] + .018) * now.size, (now.eyes[1] + .012) * now.size]
    },
    draw(context: WebGL2RenderingContext, view: ArrayLike<number>, projection: ArrayLike<number>, light: CabinLight) {
      if (!now || gone || now.seat < 0) return
      const b = now
      if (gl !== context) { gpu?.dispose(); contact?.dispose(); program?.dispose(); gpu = contact = program = undefined; gl = context; laid = -1 }
      program ??= compile(gl, b.mesh.material)
      if (!program.ready(state.still)) return
      gpu ??= upload(gl, b.mesh)
      const u = b.mesh.material.uniforms, s = seats[b.seat], cloth = b.mesh.userData.cloth
      // Nothing of the body in the picture: nothing to work out and nothing to draw, once the clothes have settled.
      const side = 1 / projection[0], tall = 1 / projection[5]
      seen = b.points.some(p => {
        const q = [0, 1, 2].map(i => view[i] * p[0] + view[4 + i] * p[1] + view[8 + i] * p[2] + view[12 + i])
        return Math.abs(q[0]) + q[2] * side < .2 * Math.hypot(1, side) && Math.abs(q[1]) + q[2] * tall < .2 * Math.hypot(1, tall)
      })
      if (!seen && !b.fresh && (!cloth || cloth.ready)) return
      const t = state.t, dt = b.fresh ? 1 / 60 : Math.max(0, Math.min(.1, t - clock)); clock = t
      // The shoulders go a little with the view.
      const yaw = Math.max(-1.5, Math.min(1.5, state.yaw)), before = b.head
      b.head = b.fresh || state.still ? yaw : b.head + (yaw - b.head) * (1 - Math.exp(-dt * 9))
      const g = ride(t, b.who, s, b.size, state.turn, state.still)
      add(g, 'chest', 0, b.head * .12, 0); add(g, 'spine', 0, b.head * .07, 0); add(g, 'neck', 0, b.head * .34, 0); add(g, 'head', Math.max(0, -state.pitch) * .5, b.head * .4, 0)
      if (!b.fresh || !state.still || before !== b.head || cloth && !cloth.ready) solve(b.P, g, [0, 0, 0], Math.PI, u.bones.value)
      if (cloth) { pace.easy = true; pace.until = state.still ? Infinity : performance.now() + 4; b.mesh.userData.moveCloth(matrices(u.bones.value), Math.min(dt, 1 / 30), 1, 0, seat, state.still); gpu.cloth() }
      b.fresh = false
      if (!seen || cloth && !cloth.ready) return
      contact ??= createContact(gl, solids, b.size / 100)
      if (laid !== b.seat) { laid = b.seat; contact.lay(s.rear ? rearSeat : frontSeat, s.x, .30) }
      const cm = (name: string) => world(b, name).map(v => v * 100) as V3
      contact.feel([[cm('thigh.L'), cm('shin.L'), 7.5], [cm('thigh.R'), cm('shin.R'), 7.5], [cm('hips'), cm('chest'), 12]], () => 99, p => [0, 1, 2].map(i => (p[i] - b.at[i]) / b.size * 100) as V3)
      contact.draw(view, projection)
      u.hide.value = 1
      program.draw(gpu, view, projection, b.at, b.size, state.eye.map((v, i) => (v - b.at[i]) / b.size) as V3, light)
    },
    get visible() { return seen },
    dispose() { gone = true; gpu?.dispose(); contact?.dispose(); program?.dispose(); now?.mesh.geometry.dispose(); now = undefined },
  }
}
export type Rider = Awaited<ReturnType<typeof makeRider>>

// Plain holders for what look.js asks Three.js for. Here they go straight to the graphics card.
class DataTexture { image: any; constructor(d: Float32Array, width: number, height: number) { this.image = { data: d, width, height } } dispose() {} }
class RawShaderMaterial { [k: string]: any; constructor(o: object) { Object.assign(this, o) } dispose() {} }

const rows = Array.from({ length: 44 }, () => new Float64Array(12))
const matrices = (flat: Float32Array) => { for (let i = 0; i < 44; i++) rows[i].set(flat.subarray(i * 12, i * 12 + 12)); return rows }

function compile(gl: WebGL2RenderingContext, material: any) {
  const program = gl.createProgram()!, names = ['position', 'nrm', 'aux', 'skin', 'info'], later = gl.getExtension('KHR_parallel_shader_compile')
  for (const [type, text] of [[gl.VERTEX_SHADER, material.vertexShader], [gl.FRAGMENT_SHADER, material.fragmentShader]] as const) {
    const s = gl.createShader(type)!; gl.shaderSource(s, '#version 300 es\n#define OWN\n' + text); gl.compileShader(s); gl.attachShader(program, s); gl.deleteShader(s)
  }
  names.forEach((n, i) => gl.bindAttribLocation(program, i, n)); gl.linkProgram(program)
  let u: Record<string, WebGLUniformLocation | null> | undefined
  const look = new Proxy({} as any, { get: (_, k: string) => (u![k] !== undefined ? u![k] : u![k] = gl.getUniformLocation(program, k)) })
  return {
    // The film goes on while the graphics card prepares.
    ready(now: boolean) {
      if (u) return true
      if (!now && later && !gl.getProgramParameter(program, later.COMPLETION_STATUS_KHR)) return false
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program) || 'Body shader failed')
      u = {}; return true
    },
    draw(mesh: ReturnType<typeof upload>, view: ArrayLike<number>, projection: ArrayLike<number>, at: V3, size: number, eye: V3, light: CabinLight) {
      const v = Float32Array.from(view), m = mesh.uniforms, lit: any = cabinLight(light)
      for (let i = 0; i < 4; i++) v[12 + i] += v[i] * at[0] + v[4 + i] * at[1] + v[8 + i] * at[2]
      for (let i = 0; i < 12; i++) v[i] *= size
      gl.useProgram(program); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true)
      gl.uniformMatrix4fv(look.viewMatrix, false, v); gl.uniformMatrix4fv(look.projectionMatrix, false, projection as Float32Array); gl.uniform3fv(look.cameraPosition, eye)
      for (const k of ['keyDir', 'keyColor', 'skyColor', 'groundColor', 'backDir', 'backColor', 'screenL', 'screenR', 'screenDir', 'rightDir']) gl.uniform3fv(look[k], lit[k])
      gl.uniform1f(look.deep, .42); gl.uniform4fv(look['bones[0]'], m.bones.value); gl.uniform1fv(look['face[0]'], m.face.value); gl.uniform1f(look.skew, 0); gl.uniform1f(look.seed, m.seed.value)
      gl.uniform1f(look.style, m.style.value); gl.uniform1f(look.patches, m.patches.value); gl.uniform2f(look.gaze, 0, 0); gl.uniform1f(look.hide, m.hide.value); gl.uniform3fv(look.nape, m.nape.value.toArray()); gl.uniform3fv(look['pal[0]'], mesh.colours)
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, mesh.shapes); gl.uniform1i(look.shapes, 0)
      gl.bindVertexArray(mesh.array); gl.drawArrays(gl.TRIANGLES, 0, mesh.count)
      gl.bindVertexArray(null); gl.bindTexture(gl.TEXTURE_2D, null); gl.useProgram(null)
    },
    dispose() { gl.deleteProgram(program) },
  }
}
function upload(gl: WebGL2RenderingContext, mesh: any) {
  const array = gl.createVertexArray()!, buffers: WebGLBuffer[] = [], g = mesh.geometry.attributes, uniforms = mesh.material.uniforms, held = gl.getParameter(gl.VERTEX_ARRAY_BINDING)
  gl.bindVertexArray(array)
  ;['position', 'nrm', 'aux', 'skin', 'info'].forEach((name, i) => {
    const q = gl.createBuffer()!; buffers.push(q); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, g[name].array, i ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW)
    gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, g[name].itemSize, gl.FLOAT, false, 0, 0)
  })
  gl.bindVertexArray(held)
  const shapes = gl.createTexture()!, { data: d, width, height } = uniforms.shapes.value.image, flip = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shapes)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, width, height, 0, gl.RGBA, gl.FLOAT, d)
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)
  gl.bindTexture(gl.TEXTURE_2D, null); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip)
  const position = g.position
  return {
    array, shapes, uniforms, count: position.count as number, colours: new Float32Array(uniforms.pal.value.flatMap((c: any) => [c.r, c.g, c.b])),
    // Only the loose cloth moves point by point.
    cloth() {
      for (const r of position.updateRanges) { gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]); gl.bufferSubData(gl.ARRAY_BUFFER, r.start * 4, position.array, r.start, r.count) }
      position.clearUpdateRanges(); gl.bindBuffer(gl.ARRAY_BUFFER, null)
    },
    dispose() { gl.deleteVertexArray(array); for (const q of buffers) gl.deleteBuffer(q); gl.deleteTexture(shapes) },
  }
}
