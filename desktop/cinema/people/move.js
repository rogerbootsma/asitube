// Poses and animation. A pose is a small turn for each bone about its joint, in world
// axes of the resting person, plus targets for hands and feet: a foot is planted
// somewhere and a hand rests on something, and the limb bends to reach it.
// The person's own space: x to their left, y up from the floor, z forward.
import { B, BONES, PARENT } from './builder.js'

const S = Math.sin, C = Math.cos, TAU = Math.PI * 2
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t) }
const ramp = (a, b, x) => ease((x - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t
const NB = BONES.length
// Targets. Foot: weight, ankle x y z, pitch (toes down), yaw, knee outwards, toe bend.
// Hand: weight, wrist x y z, elbow direction x y z, fingers point x y z, palm faces x y z, weight of the hand's own direction.
export const pose = () => ({ r: BONES.map(() => [0, 0, 0]), off: [0, 0, 0], foot: { L: new Array(8).fill(0), R: new Array(8).fill(0) }, hand: { L: new Array(14).fill(0), R: new Array(14).fill(0) } })
const blendLimb = (a, b, t, o) => { const w = a[0] * (1 - t) + b[0] * t, k = w > 1e-6 ? (b[0] * t) / w : t; for (let i = 1; i < a.length; i++) o[i] = a[i] + (b[i] - a[i]) * k; o[0] = w }
export function mix(a, b, t, out = pose(), what = 3) {
  if (what & 1) { for (let i = 0; i < NB; i++) for (let k = 0; k < 3; k++) out.r[i][k] = a.r[i][k] + (b.r[i][k] - a.r[i][k]) * t; for (const s of 'LR') blendLimb(a.hand[s], b.hand[s], t, out.hand[s]) }
  if (what & 2) { for (let k = 0; k < 3; k++) out.off[k] = a.off[k] + (b.off[k] - a.off[k]) * t; for (const s of 'LR') blendLimb(a.foot[s], b.foot[s], t, out.foot[s]) }
  return out
}
const add = (p, name, x = 0, y = 0, z = 0) => { const r = p.r[B[name]]; r[0] += x; r[1] += y; r[2] += z }
const both = (p, name, x, y, z) => { add(p, name + '.L', x, y, z); add(p, name + '.R', x, -y, -z) }
const sgn = (s) => (s === 'L' ? 1 : -1)
function fingers(p, side, curl, spread = 0) { const s = -sgn(side); for (const [d, k] of [['index', 0.8], ['middle', 1], ['ring', 1.1], ['pinky', 1.2]]) { add(p, d + '1.' + side, spread * (k - 1), 0, s * curl * k); add(p, d + '2.' + side, 0, 0, s * curl * k * 1.1) } add(p, 'thumb1.' + side, -curl * 0.25, 0, s * curl * 0.2) }
// x of a hand target is counted outwards from the middle, so one line serves both sides
function hand(p, s, w, [x, y, z], elbow, point, palm, own = 1) { const m = sgn(s); p.hand[s] = [w, x * m, y, z, elbow[0] * m, elbow[1], elbow[2], point[0] * m, point[1], point[2], palm[0] * m, palm[1], palm[2], own] }
// Puts a foot down: where its ankle would be when flat, and how far it has rolled over the heel or the ball.
function foot(p, s, body, x, z, floor = 0, pitch = 0, yaw = 0, out = 0) {
  const a = body.P[B['foot.' + s]], t = body.P[B['toe.' + s]], m = sgn(s), piv = pitch > 0 ? t[2] - a[2] : -0.052, c = C(pitch), n = S(pitch)
  // turn the ankle about the point that touches the floor
  const dy = a[1], dz = -piv, y = dy * c - dz * n, zz = dy * n + dz * c
  p.foot[s] = [1, x * m + S(yaw * m) * (piv + zz), floor + y, z + C(yaw) * (piv + zz), pitch, yaw * m, out * m, -Math.max(0, pitch) * 0.92]
}
const noise = (t, k) => S(t * 0.73 + k * 7.1) * 0.5 + S(t * 1.31 + k * 3.7) * 0.3 + S(t * 2.17 + k * 11.3) * 0.2 // slow wandering, -1..1

// ---- standing ---------------------------------------------------------------
export const STANDS = ['loose', 'hip', 'clasped']
export function stand(t, who, p = pose(), arms = 0) {
  const { body } = who, f = who.female, P = body.P, br = S(t * 1.5 + who.a * 6)
  // the weight rests on one leg for a while, then on the other
  const w = clamp(S(t * 0.21 + who.a * 9) * 2.2, -1, 1), n = noise(t, who.a)
  const wide = f ? 0.066 : 0.098, L = clamp(w), R = clamp(-w)
  foot(p, 'L', body, wide, -0.01 + R * 0.055, 0, R * 0.05, 0.16 + R * 0.10, 0.10 + R * 0.12); foot(p, 'R', body, wide, -0.01 + L * 0.055, 0, L * 0.05, 0.16 + L * 0.10, 0.10 + L * 0.12)
  p.off[0] += w * (f ? 0.036 : 0.030) + n * 0.004; p.off[1] += -0.010 - 0.004 * Math.abs(w); p.off[2] += 0.004 * noise(t, who.b)
  add(p, 'hips', 0.01, -w * 0.05, w * (f ? 0.075 : 0.045)); add(p, 'spine', 0.01, w * 0.03, -w * (f ? 0.085 : 0.05)); add(p, 'chest', -0.015 + br * 0.014, w * 0.03, -w * 0.018 + n * 0.008)
  add(p, 'neck', 0.02, 0, w * 0.02); add(p, 'head', -br * 0.008, 0, w * 0.015 + n * 0.012); both(p, 'clavicle', 0, 0, 0.012 + br * 0.014)
  hang(p, who, t)
  if (arms === 1) { const s = who.b > 0.5 ? 'L' : 'R', h = P[B.hips]; hand(p, s, 1, [body.hipX + 0.030, h[1] + 0.085 + p.off[1], 0.045 + h[2]], [0.95, 0.05, -0.5], [-0.35, -0.45, 0.62], [-0.85, 0.1, -0.35]); fingers(p, s, 0.25) }
  if (arms === 2) { const y = P[B.hips][1] + 0.02, z = body.front + 0.050; hand(p, 'L', 1, [0.075, y, z], [0.7, -0.2, -0.4], [-0.86, -0.38, 0.24], [0.1, -0.2, -1]); hand(p, 'R', 1, [0.070, y - 0.012, z + 0.034], [0.7, -0.2, -0.4], [-0.88, -0.36, 0.22], [0.1, -0.2, -1]); fingers(p, 'L', 0.30); fingers(p, 'R', 0.42) }
  return p
}
// Arms that hang: as close to the body as the clothes allow, never quite still.
function hang(p, who, t) {
  const a = who.body.armIn, br = S(t * 1.5 + who.a * 6)
  for (const s of 'LR') { const m = sgn(s), n = noise(t * 0.8, who.a + m); add(p, 'upperArm.' + s, 0.045 + n * 0.018, 0, -m * (a - br * 0.006)); add(p, 'forearm.' + s, -0.20 + n * 0.03, m * -0.10, m * 0.05); add(p, 'hand.' + s, 0.02, 0, m * 0.03); fingers(p, s, 0.16 + n * 0.05) }
}

// ---- walking ------------------------------------------------------------------
// One cycle is two steps. Length of a cycle at a pace (1 = the usual walk).
export const stride = (who, k = 1) => who.body.leg * (who.female ? 1.30 : 1.46) * (0.55 + 0.45 * clamp(k, 0, 1.4))
const DUTY = 0.62
export function walk(phase, who, k = 1, p = pose(), ground = () => 0) {
  const { body } = who, f = who.female, L = stride(who, k), P = body.P, z0 = L * 0.265, q = clamp(0.35 + 0.65 * k, 0, 1.2)
  const hipAt = [], feet = {}
  for (const [s, o] of [['L', 0], ['R', 0.5]]) {
    const u = (((phase + o) % 1) + 1) % 1; let z, pitch, up = 0, floor
    if (u < DUTY) { // on the floor: it stays where it is while the body travels over it
      z = z0 - L * u; pitch = u < 0.09 ? -0.30 * (1 - ease(u / 0.09)) : u > 0.34 ? (f ? 0.80 : 0.90) * ((u - 0.34) / (DUTY - 0.34)) ** 1.7 : 0; floor = ground(s, z)
    } else { // through the air: pushes off, bends, reaches out with the heel
      const v = (u - DUTY) / (1 - DUTY), m = -L * (1 - DUTY), a = z0 - L * DUTY, v2 = v * v, v3 = v2 * v
      z = (2 * v3 - 3 * v2 + 1) * a + (v3 - 2 * v2 + v) * m + (-2 * v3 + 3 * v2) * z0 + (v3 - v2) * m
      const top = f ? 0.80 : 0.90; pitch = v < 0.6 ? lerp(top, -0.06, ease(v / 0.6)) : lerp(-0.06, -0.30, ease((v - 0.6) / 0.4)); up = S(Math.PI * v) ** 1.3 * (0.035 + 0.02 * q)
      const gone = L * (1 - DUTY), from = ground(s, a - gone * v), to = ground(s, z0 + gone * (1 - v)); floor = lerp(from, to, ramp(0.05, 0.75, v)) + Math.max(0, to - from) * S(Math.PI * v) * 0.45
    }
    pitch *= q; foot(p, s, body, f ? 0.046 : 0.082, z, floor + up, pitch, f ? 0.07 : 0.13, 0.04); feet[s] = p.foot[s]
  }
  const c = (d) => C((phase - d) * TAU)
  p.off[0] += c(0.31) * (f ? 0.024 : 0.020); p.off[2] += 0.006 * C((phase * 2 - 0.1) * TAU)
  add(p, 'hips', 0.035, -c(0.02) * (f ? 0.13 : 0.09) * q, c(0.27) * (f ? 0.075 : 0.040)); add(p, 'spine', 0.015, c(0.04) * (f ? 0.12 : 0.09) * q, -c(0.27) * (f ? 0.085 : 0.045)); add(p, 'chest', -0.01, c(0.06) * 0.11 * q, c(0.30) * 0.012)
  add(p, 'neck', 0.02, -c(0.06) * 0.05 * q, 0); add(p, 'head', -0.05 + 0.012 * C((phase * 2 - 0.15) * TAU), -c(0.06) * 0.06 * q, 0)
  // The body sinks just enough for both legs to reach, which gives the walk its gentle rise and fall.
  let low = -0.008
  for (const s of 'LR') { const h = P[B['thigh.' + s]], a = feet[s], dx = h[0] + p.off[0] - a[1], dz = h[2] + p.off[2] - a[3], reach = body.leg * 0.992; low = Math.min(low, a[2] + Math.sqrt(Math.max(0.01, reach * reach - dx * dx - dz * dz)) - h[1]) }
  p.off[1] += low
  for (const [s, o] of [['L', 0], ['R', 0.5]]) {
    const m = sgn(s), a = C((phase + o - 0.03) * TAU), late = C((phase + o - 0.09) * TAU), amp = (f ? 0.34 : 0.40) * q
    add(p, 'clavicle.' + s, 0, m * a * 0.05 * q, m * 0.012); add(p, 'upperArm.' + s, a * amp + 0.03, m * -a * 0.05, -m * (body.armIn - 0.03)); add(p, 'forearm.' + s, -0.20 * q - clamp(-late) * 0.20 * q, m * 0.30, m * 0.04); add(p, 'hand.' + s, late * 0.10, 0, 0); fingers(p, s, 0.24 + 0.08 * late)
  }
  return p
}

// ---- sitting --------------------------------------------------------------------
// The chair, seen from the place where the person stands in front of it: how far back
// its cushion ends, how high it is, the armrests and the back.
export const CHAIR = { stand: 0.80, top: 0.43, edge: 0.62, half: 0.335, arm: { x: 0.45, half: 0.085, top: 0.65, end: 0.695 }, back: (y) => 0.035 - (y - 0.45) * 0.13 }
export const LEGS = ['flat', 'forward', 'ankles', 'crossed', 'tucked'], ARMS = ['thighs', 'lap', 'armrests', 'one', 'loose']
export function sit(t, who, legs = 0, arms = 0, p = pose()) {
  const { body } = who, P = body.P, f = who.female, m0 = who.b > 0.5 ? 1 : -1, br = S(t * 1.45 + who.a * 6), n = noise(t * 0.7, who.a), n2 = noise(t * 0.5, who.b + 2)
  const H = P[B.hips], T = P[B['thigh.L']], back = CHAIR.stand
  // far enough back for the calves to clear the cushion, low enough to press into it
  const fwd = Math.max(0.27, CHAIR.edge + body.calf + 0.030 - body.thigh * 0.985) - back, low = CHAIR.top + body.seat - 0.022
  const slouch = (f ? 0.05 : 0.12) + who.a * 0.10 + (arms === 2 ? 0.05 : 0)
  p.off[0] += n2 * 0.010; p.off[1] += low - T[1]; p.off[2] += fwd - T[2]
  add(p, 'hips', -0.13 - slouch * 0.5, 0, n2 * 0.030); add(p, 'spine', -0.13 - slouch * 0.45 + br * 0.007, n * 0.02, -n2 * 0.034 + n * 0.02); add(p, 'chest', -0.01 + slouch * 0.15 + br * 0.016, n * 0.03, n * 0.018); both(p, 'clavicle', 0, 0, 0.01 + br * 0.016)
  add(p, 'neck', 0.13 + slouch * 0.35, 0, -n * 0.02); add(p, 'head', 0.10 + slouch * 0.32 - br * 0.008, 0, n * 0.025)
  const kz = fwd + body.thigh, near = CHAIR.edge + body.calf + 0.035 - back // the knee, and the closest a shin may come to the chair
  const x = T[0], tap = clamp(S(t * 0.19 + who.a * 20) * 6 - 5) * Math.max(0, S(t * 7.5)) // now and then a foot keeps time
  const set = (s, dx, dz, pitch = 0, yaw = 0.12, out = 0) => foot(p, s, body, x + dx, Math.max(near, kz - 0.02) + dz, 0, pitch, yaw, out)
  if (legs === 0) { const o = f ? -0.045 : 0.040; set('L', o, 0.015, 0, f ? 0.02 : 0.20, f ? -0.02 : 0.24); set('R', o, 0.0 + n * 0.004, -tap * 0.16, f ? 0.02 : 0.20, f ? -0.02 : 0.24) }
  if (legs === 1) { const [a, b] = m0 > 0 ? 'LR' : 'RL', o = f ? -0.035 : 0.030; set(a, o, 0.17, -tap * 0.18, f ? 0.06 : 0.18, f ? 0 : 0.18); set(b, o, 0.0, 0, 0.10, f ? 0.02 : 0.20) }
  if (legs === 2) { const [a, b] = m0 > 0 ? 'LR' : 'RL'; set(a, -x - 0.045, 0.21, -0.16, 0.12, f ? 0.05 : 0.30); set(b, -x + 0.035 - 0.075, 0.115, 0, -0.10, f ? 0.05 : 0.30); p.foot[b][1] = -sgn(b) * 0.040; p.foot[a][1] = -sgn(a) * 0.055 }
  if (legs === 3) { // one knee over the other
    const [a, b] = m0 > 0 ? 'LR' : 'RL', ma = sgn(a), bob = S(t * 1.7) * 0.10 * clamp(S(t * 0.23 + who.b * 9) * 3)
    set(b, -0.050, -0.005, 0, 0.06, -0.10)
    p.foot[a] = [1, -ma * (0.075 + body.calf * 0.6), CHAIR.top * 0.60 + body.calf * 0.5, kz + 0.150, 0.42 + bob, -ma * 0.10, ma * -0.20, 0.10]
    p.foot[a][6] = ma * 0.02; p.lift = a; add(p, 'hips', 0, ma * -0.07, ma * 0.055); add(p, 'spine', 0, ma * 0.05, -ma * 0.05)
  }
  if (legs === 4) { const o = f ? -0.050 : 0.02; set('L', o, -0.005, 0.30, 0.02, f ? 0.02 : 0.2); set('R', o, 0.030, 0.12, 0.02, f ? 0.02 : 0.2) }
  // ---- hands: on the thighs, folded, or along the armrests
  const kneeY = body.P[B['foot.L']][1] + body.shin * 0.985, topAt = (k) => lerp(low, Math.min(kneeY, low + 0.02), k) + lerp(body.thighR, body.kneeR, k) + body.cloth
  const onThigh = (s, k, dx = 0) => { const lift = legs === 3 && s === (m0 > 0 ? 'L' : 'R') ? body.thighR * 1.25 * k + 0.02 : 0; hand(p, s, 1, [x + (f ? 0.0 : 0.035) + dx, topAt(k) + 0.034 + lift, fwd + body.thigh * k - 0.035], [0.9, -0.25, -0.35], [-0.10, -0.24, 0.96], [0.04, -0.97, -0.22]); fingers(p, s, 0.10 + 0.05 * noise(t * 1.3, sgn(s)), 0.06) }
  const onArm = (s) => { const a = CHAIR.arm; hand(p, s, 1, [a.x - 0.012, a.top + 0.036, a.end - back - 0.165 + n * 0.006], [0.75, -0.45, -0.7], [-0.06, -0.20, 0.97], [0.02, -0.98, -0.18]); fingers(p, s, 0.20 + 0.10 * clamp(S(t * 0.31 + who.b * 8) * 4 - 3) * Math.max(0, S(t * 9 + sgn(s)))) }
  if (arms === 0) { onThigh('L', 0.66); onThigh('R', 0.60) }
  if (arms === 1) {
    const y = topAt(0.40) + 0.040 + (legs === 3 ? body.thighR * 0.62 : 0), z = Math.max(fwd + body.thigh * 0.40, body.front + p.off[2] + 0.085)
    hand(p, 'L', 1, [0.070, y, z], [0.9, -0.3, -0.35], [-0.90, -0.16, 0.38], [0.05, -0.95, -0.25]); hand(p, 'R', 1, [0.062, y + 0.030, z + 0.018], [0.9, -0.3, -0.35], [-0.90, -0.22, 0.36], [0.05, -0.95, -0.25]); fingers(p, 'L', 0.22); fingers(p, 'R', 0.36)
  }
  if (arms === 2) { onArm('L'); onArm('R') }
  if (arms === 3) { const [a, b] = m0 > 0 ? 'LR' : 'RL'; onArm(a); onThigh(b, 0.55) }
  if (arms === 4) { onThigh('L', 0.80, 0.02); hand(p, 'R', 1, [x - 0.02, topAt(0.34) + 0.036, fwd + body.thigh * 0.34], [0.95, -0.2, -0.3], [-0.62, -0.20, 0.72], [0.05, -0.96, -0.2]); fingers(p, 'R', 0.24) }
  return p
}
// On the way down and up: the trunk leans out over the feet, the hands reach for the chair.
export function between(p, k, who) { const b = S(k * Math.PI), { body } = who; add(p, 'hips', b * 0.42); add(p, 'spine', b * 0.22); add(p, 'neck', -b * 0.18); add(p, 'head', -b * 0.24); p.off[2] += b * 0.10 * (1 - k); for (const s of 'LR') p.foot[s][2] += 0; return p }

// ---- things done on top of standing or sitting ------------------------------------
// k is how much (0..1), t the time within, beat how strongly the voice stresses just now.
const at = (p, who, x, dy, z) => { const c = who.body.P[B['upperArm.L']]; return [x, c[1] + p.off[1] + dy, c[2] + p.off[2] + z + (who.seated ? -0.10 : 0)] }
function reach(p, s, k, target, elbow, point, palm, own = 1) { const q = pose(); hand(q, s, 1, target, elbow, point, palm, own); blendLimb(p.hand[s], q.hand[s], k, p.hand[s]) }
export const gestures = {
  nod: { long: 1.3, do: (p, t, k) => { add(p, 'head', Math.max(0, S(t * 9.5)) * 0.19 * k); add(p, 'neck', Math.max(0, S(t * 9.5 - 0.3)) * 0.07 * k) } },
  shake: { long: 1.4, do: (p, t, k) => { add(p, 'head', 0, S(t * 9) * 0.22 * k); add(p, 'neck', 0, S(t * 9 - 0.3) * 0.08 * k) } },
  tilt: { long: 2.6, do: (p, t, k, who) => add(p, 'head', 0.03 * k, 0, who.side * 0.17 * k) },
  wave: { long: 2.3, do: (p, t, k, who) => { const a = S(t * 10.5); reach(p, 'R', k, at(p, who, 0.36 + a * 0.050, 0.17, 0.20), [0.75, -0.75, -0.1], [0.16 + a * 0.34, 0.94, 0.05], [0, 0.06, 1]); fingers(p, 'R', -0.12 * k, 0.10); add(p, 'head', 0, -0.08 * k, -0.07 * k); add(p, 'chest', 0, 0, 0.03 * k) } },
  laugh: { long: 2.8, do: (p, t, k, who) => { const f = Math.max(0, S(t * 1.12)), j = S(t * 24) * k * (0.5 + 0.5 * C(t * 2.2)); add(p, 'spine', (0.10 * f - 0.05) * k); add(p, 'chest', -0.06 * k + j * 0.022); add(p, 'neck', -0.06 * k); add(p, 'head', (-0.16 + 0.22 * f) * k + j * 0.030, 0, S(t * 2.4) * 0.07 * k); both(p, 'clavicle', 0, 0, 0.05 * k + j * 0.03) } },
  clap: { long: 2.6, do: (p, t, k, who) => { const o = 0.030 + 0.075 * (0.5 + 0.5 * C(t * 17)); for (const s of 'LR') reach(p, s, k, at(p, who, o + (s === 'L' ? 0.012 : 0), -0.10, 0.30), [0.8, -0.65, -0.1], [-0.10, 0.52, 0.84], [-1, 0.05, s === 'L' ? 0.25 : -0.05]); add(p, 'head', S(t * 5) * 0.03 * k) } },
  talk: { long: 4.6, do: (p, t, k, who, beat = 0) => { // the hands speak along: small circles in front, a stroke on every stressed word
    const s = who.b > 0.5 ? 'R' : 'L', o = s === 'L' ? 'R' : 'L', a = noise(t * 2.6, who.a), b = noise(t * 2.2, who.b + 5)
    reach(p, s, k, at(p, who, 0.20 + a * 0.055, -0.20 + b * 0.040 - beat * 0.050, 0.27 + a * 0.03), [0.8, -0.7, -0.25], [-0.28 + a * 0.3, 0.16 - beat * 0.35, 0.90], [-0.62, 0.50 + b * 0.3, 0.1]); fingers(p, s, 0.10 + 0.10 * b, 0.05)
    if (who.a > 0.45) { const g = k * ramp(0.35, 0.65, 0.5 + 0.5 * S(t * 1.3 + who.a * 9)); reach(p, o, g, at(p, who, 0.21 - a * 0.05, -0.22 - b * 0.030 - beat * 0.040, 0.25), [0.8, -0.7, -0.25], [-0.25, 0.14, 0.92], [-0.62, 0.50, 0.1]) }
    add(p, 'head', beat * 0.07 * k + b * 0.03 * k, a * 0.07 * k, b * 0.05 * k); add(p, 'chest', beat * 0.02 * k, a * 0.05 * k, 0) } },
  stretch: { long: 3.6, do: (p, t, k, who) => { for (const s of 'LR') reach(p, s, k, at(p, who, 0.16, 0.42, 0.02), [1, 0.1, -0.15], [-0.45, 0.88, 0], [0, 0.3, 1], 0.7); add(p, 'chest', -0.16 * k); add(p, 'spine', -0.08 * k); add(p, 'head', -0.14 * k); both(p, 'clavicle', 0, 0, 0.22 * k) } },
  wow: { long: 2.0, do: (p, t, k, who) => { add(p, 'chest', -0.07 * k); add(p, 'neck', -0.05 * k); add(p, 'head', -0.05 * k); both(p, 'clavicle', 0, 0, 0.08 * k); if (who.a > 0.5) { const h = who.body.P[B.head]; reach(p, 'R', k, [0.055, h[1] + p.off[1] - 0.035, h[2] + p.off[2] + 0.150 + (who.seated ? -0.12 : 0)], [0.6, -0.8, 0.2], [-0.55, 0.80, -0.1], [0, 0.15, -1]); fingers(p, 'R', 0.12) } } },
  hair: { long: 2.6, do: (p, t, k, who) => { const h = who.body.P[B.head], a = S(clamp(t / 2.6) * Math.PI); reach(p, 'L', k, [0.150, h[1] + p.off[1] + 0.030 + a * 0.02, h[2] + p.off[2] + 0.045 - a * 0.05 + (who.seated ? -0.12 : 0)], [0.95, -0.4, 0.2], [-0.35, 0.72, -0.60], [-0.9, -0.1, -0.2]); fingers(p, 'L', 0.35); add(p, 'head', 0.03 * k, 0.05 * k, 0.10 * k) } },
  lean: { long: 4.4, do: (p, t, k, who) => { add(p, 'spine', 0, 0, -who.side * 0.09 * k); add(p, 'chest', 0, who.side * 0.10 * k, -who.side * 0.05 * k); add(p, 'head', 0, 0, -who.side * 0.06 * k) } },
}

// ---- from turns and targets to matrices ---------------------------------------------
const M = () => new Float64Array(12)
function local(out, pivot, rot, off) {
  const [x, y, z] = rot, cx = C(x), sx = S(x), cy = C(y), sy = S(y), cz = C(z), sz = S(z)
  // R = Ry * Rz * Rx
  put(out, cy * cz, sy * sx - cy * sz * cx, cy * sz * sx + sy * cx, sz, cz * cx, -cz * sx, -sy * cz, sy * sz * cx + cy * sx, -sy * sz * sx + cy * cx); return pin(out, pivot, pivot[0] + off[0], pivot[1] + off[1], pivot[2] + off[2])
}
function put(o, a, b, c, d, e, f, g, h, i) { o[0] = a; o[1] = b; o[2] = c; o[4] = d; o[5] = e; o[6] = f; o[8] = g; o[9] = h; o[10] = i }
function pin(o, p, x, y, z) { o[3] = x - (o[0] * p[0] + o[1] * p[1] + o[2] * p[2]); o[7] = y - (o[4] * p[0] + o[5] * p[1] + o[6] * p[2]); o[11] = z - (o[8] * p[0] + o[9] * p[1] + o[10] * p[2]); return o }
const keep = M()
function times(out, a, b) { // out may be a or b
  for (let i = 0; i < 3; i++) { const a0 = a[i * 4], a1 = a[i * 4 + 1], a2 = a[i * 4 + 2], a3 = a[i * 4 + 3]; for (let j = 0; j < 4; j++) keep[i * 4 + j] = a0 * b[j] + a1 * b[4 + j] + a2 * b[8 + j] + (j === 3 ? a3 : 0) }
  out.set(keep); return out
}
export const apply = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2] + m[3], m[4] * v[0] + m[5] * v[1] + m[6] * v[2] + m[7], m[8] * v[0] + m[9] * v[1] + m[10] * v[2] + m[11]]
const turnv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[4] * v[0] + m[5] * v[1] + m[6] * v[2], m[8] * v[0] + m[9] * v[1] + m[10] * v[2]]
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], flat = (a, n) => { const d = dot(a, n); return [a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d] }
const spin = M()
// Turns a bone about a point of space: axis and angle, or from one direction to another.
function twist(m, joint, where, axis, angle) { const c = C(angle), s = S(angle), k = 1 - c, [x, y, z] = axis; put(spin, x * x * k + c, x * y * k - z * s, x * z * k + y * s, x * y * k + z * s, y * y * k + c, y * z * k - x * s, x * z * k - y * s, y * z * k + x * s, z * z * k + c); spin[3] = spin[7] = spin[11] = 0; times(m, spin, m); pin(m, joint, where[0], where[1], where[2]) }
function swing(m, joint, where, from, to) { const a = unit(from), b = unit(to), n = cross(a, b), s = len(n), c = dot(a, b); if (s < 1e-7) { if (c > 0) pin(m, joint, where[0], where[1], where[2]); return } twist(m, joint, where, [n[0] / s, n[1] / s, n[2] / s], Math.atan2(s, c)) }
const world = BONES.map(M), locals = BONES.map(M), root = M(), none = [0, 0, 0]
const KIDS = BONES.map((_, i) => { const o = []; for (let k = i + 1; k < NB; k++) { let q = k; while (q > i) q = PARENT[q]; if (q === i) o.push(k) } return o })
const again = (i) => { for (const k of KIDS[i]) times(world[k], world[PARENT[k]], locals[k]) }
// Bends a limb of two bones so that its end lies on the target.
function bend(P, a, b, c, target, pole, w, hinge) {
  const s = apply(world[a], P[a]), m0 = apply(world[b], P[b]), e0 = apply(world[c], P[c]), t = [0, 1, 2].map((i) => e0[i] + (target[i] - e0[i]) * w)
  const l1 = len(sub(P[b], P[a])), l2 = len(sub(P[c], P[b])), to = sub(t, s), d = clamp(len(to), Math.abs(l1 - l2) + 0.03, (l1 + l2) * 0.9985), dir = unit(to)
  let side = flat(sub(m0, s), dir); const want = unit(flat(pole, dir)); if (w >= 1 || len(side) < 1e-4) side = want; else { side = unit(side); side = unit([0, 1, 2].map((i) => side[i] + (want[i] - side[i]) * w)) }
  const ca = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca), m = [0, 1, 2].map((i) => s[i] + dir[i] * l1 * ca + side[i] * l1 * sa), e = [0, 1, 2].map((i) => s[i] + dir[i] * d)
  swing(world[a], P[a], s, sub(m0, s), sub(m, s))
  if (hinge) { // the knee is a hinge: turn the thigh until it folds the right way
    const ax = unit(sub(m, s)), x = unit(flat(turnv(world[a], [1, 0, 0]), ax)), h = unit(flat(cross(side, dir), ax)); twist(world[a], P[a], s, ax, Math.atan2(dot(cross(x, h), ax), dot(x, h)) * w)
  }
  times(world[b], world[a], locals[b]); swing(world[b], P[b], m, sub(apply(world[b], P[c]), m), sub(e, m))
  times(world[c], world[b], locals[c]); pin(world[c], P[c], e[0], e[1], e[2]); return e
}
// Arms and hands stay outside the trunk and the thighs, whatever the pose asks for. `P.guard` holds the
// outline of the dressed body: how far it reaches at every height and angle, and the thickness of the legs.
const saved = M(), FEEL = { L: null, R: null }
for (const s of 'LR') FEEL[s] = [['middle1', 0.020], ['index1', 0.016], ['pinky1', 0.015], ['ring1', 0.016], ['middle2', 0.012], ['index2', 0.012], ['pinky2', 0.011], ['thumb2', 0.012]].map(([n, r]) => [B[n + '.' + s], r])
const pushed = [0, 0, 0]
function pushOut(g, v, r) { // the way out for a round thing of radius r at v; returns how deep it was
  let deep = 0; pushed[0] = pushed[1] = pushed[2] = 0
  for (const t of g.thighs) {
    const w = world[t.bone], p = apply(w, t.a), q = apply(w, t.b), d = sub(q, p), u = clamp(dot(sub(v, p), d) / dot(d, d)), o = [v[0] - p[0] - d[0] * u, v[1] - p[1] - d[1] * u, v[2] - p[2] - d[2] * u], l = len(o) || 1e-5, e = lerp(t.r0, t.r1, u) + r - l
    if (e > deep) { deep = e; for (let c = 0; c < 3; c++) pushed[c] = (o[c] / l) * e }
  }
  for (const t of g.trunk) {
    const w = world[t.bone], x = v[0] - w[3], y = v[1] - w[7], z = v[2] - w[11], qy = w[1] * x + w[5] * y + w[9] * z; if (qy < t.from || qy >= t.to) continue
    const qx = w[0] * x + w[4] * y + w[8] * z, qz = w[2] * x + w[6] * y + w[10] * z, l = Math.hypot(qx, qz) || 1e-5, h = clamp((qy - g.y0) / g.dy, 0, g.rows.length - 1.001), an = ((Math.atan2(qx, qz) / TAU + 1) % 1) * g.n, i = Math.floor(h), j = Math.floor(an), fh = h - i, fa = an - j, A = g.rows[i], C_ = g.rows[i + 1], j1 = (j + 1) % g.n
    const e = lerp(lerp(A[j % g.n], A[j1], fa), lerp(C_[j % g.n], C_[j1], fa), fh) + r - l - ramp(t.to - 0.06, t.to, qy) * (t.soft ?? 0)
    if (e > deep) { deep = e; const ox = (qx / l) * e, oz = (qz / l) * e; pushed[0] = w[0] * ox + w[2] * oz; pushed[1] = w[4] * ox + w[6] * oz; pushed[2] = w[8] * ox + w[10] * oz }
  }
  return deep
}
const first = [M(), M(), M()]
function shift(P, ua, fa, ha, w, e, rolled) { // wrist to w, elbow towards e, the hand itself keeps its direction
  const sh = apply(world[ua], P[ua]); saved.set(world[ha]); bend(P, ua, fa, ha, w, sub(e, sh), 1, false)
  if (rolled) { const k = apply(world[fa], P[fa]), t = apply(world[ha], P[ha]); twist(world[fa], P[fa], k, unit(sub(t, k)), rolled) }
  const t = apply(world[fa], P[ha]); world[ha].set(saved); pin(world[ha], P[ha], t[0], t[1], t[2]); again(ha)
}
function keepOut(P, s, ua, fa, ha, rolled) {
  const g = P.guard, e0 = apply(world[fa], P[fa]), w0 = apply(world[ha], P[ha]); let e = e0, w = w0, moved = false
  first[0].set(world[ua]); first[1].set(world[fa]); first[2].set(world[ha])
  for (let round = 0; round < 7; round++) {
    const de = [0, 0, 0], dw = [0, 0, 0]; let me = 0, mw = 0
    const more = (deep, u) => { if (deep < 0.001) return; const n = u * u + (1 - u) * (1 - u), a = (deep * (1 - u)) / n, b = (deep * u) / n; if (a > me) { me = a; for (let c = 0; c < 3; c++) de[c] = (pushed[c] * (1 - u)) / n } if (b > mw) { mw = b; for (let c = 0; c < 3; c++) dw[c] = (pushed[c] * u) / n } }
    for (let u = 0; u <= 1.001; u += 0.2) more(pushOut(g, [0, 1, 2].map((c) => e[c] + (w[c] - e[c]) * u), lerp(g.arm, g.wrist, u)), u)
    for (const [b, r] of FEEL[s]) more(pushOut(g, apply(world[b], P[b]), r), 1)
    if (me < 0.0015 && mw < 0.0015) break
    moved = true; shift(P, ua, fa, ha, [0, 1, 2].map((c) => w[c] + clamp(dw[c], -0.05, 0.05)), [0, 1, 2].map((c) => e[c] + clamp(de[c], -0.05, 0.05) * 1.15), rolled)
    e = apply(world[fa], P[fa]); w = apply(world[ha], P[ha])
  }
  if (!g.ease) return
  // on a living person the correction itself comes and goes gently
  const q = (g.soft ??= { L: new Float64Array(6), R: new Float64Array(6) })[s]; let size = 0
  for (let c = 0; c < 3; c++) { q[c] += (e[c] - e0[c] - q[c]) * g.ease; q[c + 3] += (w[c] - w0[c] - q[c + 3]) * g.ease; size += Math.abs(q[c]) + Math.abs(q[c + 3]) }
  if (!moved && size < 0.001) return
  world[ua].set(first[0]); world[fa].set(first[1]); world[ha].set(first[2])
  shift(P, ua, fa, ha, [0, 1, 2].map((c) => w0[c] + q[c + 3]), [0, 1, 2].map((c) => e0[c] + q[c]), rolled)
}
const goal = M()
// Bone matrices for a pose of a person standing at (x,y,z) looking along `yaw`.
export function solve(P, p, at_, yaw, out) {
  for (let i = 0; i < NB; i++) { local(locals[i], P[i], p.r[i], i === B.hips ? p.off : none); if (PARENT[i] < 0) world[i].set(locals[i]); else times(world[i], world[PARENT[i]], locals[i]) }
  for (const s of 'LR') {
    const f = p.foot[s], a = B['thigh.' + s], b = B['shin.' + s], c = B['foot.' + s]
    if (f[0] > 0.001) {
      const e = bend(P, a, b, c, [f[1], f[2], f[3]], [f[6] + S(f[5]) * 0.5, p.lift === s ? 0.55 : 0.12, 1], f[0], true)
      local(goal, P[c], [f[4], 0, 0], none); const y = f[5]; local(root, [0, 0, 0], [0, y, 0], none); times(goal, root, goal); world[c].set(goal); pin(world[c], P[c], e[0], e[1], e[2])
      const toe = B['toe.' + s]; local(locals[toe], P[toe], [f[7] + p.r[toe][0], 0, 0], none); again(c)
    }
  }
  for (const s of 'LR') {
    let rolled = 0; const h = p.hand[s], ua = B['upperArm.' + s], fa = B['forearm.' + s], ha = B['hand.' + s]
    if (h[0] > 0.001) {
      const e = bend(P, ua, fa, ha, [h[1], h[2], h[3]], [h[4], h[5], h[6]], h[0], false), w = h[0] * h[13]
      if (w > 0.001) { // the hand's own direction, half of its roll carried by the forearm
        const along = unit(sub(P[ha], P[fa])), palm0 = handFrame(s, along), d = unit([h[7], h[8], h[9]]), n = unit(flat([h[10], h[11], h[12]], d))
        const now = turnv(world[ha], along); const g = [0, 1, 2].map((i) => now[i] + (d[i] - now[i]) * w); swing(world[ha], P[ha], e, now, g)
        const ax = unit(g), x = unit(flat(turnv(world[ha], palm0), ax)), y = unit(flat(n, ax)), roll = Math.atan2(dot(cross(x, y), ax), dot(x, y)) * w
        const m = apply(world[fa], P[fa]), fx = unit(sub(e, m)); rolled = roll * 0.62; twist(world[fa], P[fa], m, fx, rolled); twist(world[ha], P[ha], e, ax, roll)
      }
      again(ha)
    }
    if (P.guard) keepOut(P, s, ua, fa, ha, rolled)
  }
  local(root, [0, 0, 0], [0, yaw, 0], at_)
  for (let i = 0; i < NB; i++) { times(world[i], root, world[i]); out.set(world[i], i * 12) }
  return world
}
const frames = new Map()
function handFrame(s, along) { const key = s + along[0].toFixed(3) + along[1].toFixed(3); let n = frames.get(key); if (!n) { const f = unit(flat([0, 0, 1], along)); n = unit(cross(along, f)); if (n[0] * sgn(s) > 0) n = [-n[0], -n[1], -n[2]]; frames.set(key, n) } return n }
