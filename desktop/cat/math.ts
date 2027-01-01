// Small vector and quaternion helpers. Centimetres, +Y up, +Z ahead, +X her left.
export type V3 = [number, number, number]
export type Quat = [number, number, number, number]
const rad = Math.PI / 180

export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2])
export const unit = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
export const mixv = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

export const mul = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]
export const inv = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]]
export function turn(q: Quat, v: V3): V3 {
  const t = cross([q[0], q[1], q[2]], v), u = cross([q[0], q[1], q[2]], [t[0] + q[3] * v[0], t[1] + q[3] * v[1], t[2] + q[3] * v[2]])
  return [v[0] + 2 * u[0], v[1] + 2 * u[1], v[2] + 2 * u[2]]
}
// Degrees, yaw then pitch then roll, like the recorded joints.
export function euler(yaw: number, pitch: number, roll = 0): Quat {
  const [cy, sy, cx, sx, cz, sz] = [Math.cos(yaw * rad / 2), Math.sin(yaw * rad / 2), Math.cos(pitch * rad / 2), Math.sin(pitch * rad / 2), Math.cos(roll * rad / 2), Math.sin(roll * rad / 2)]
  return mul(mul([0, sy, 0, cy], [sx, 0, 0, cx]), [0, 0, sz, cz])
}
export function between(a: V3, b: V3): Quat {
  const c = cross(a, b), w = 1 + dot(a, b), l = Math.hypot(c[0], c[1], c[2], w)
  return l < 1e-5 ? [0, 1, 0, 0] : [c[0] / l, c[1] / l, c[2] / l, w / l]
}
export function slerp(a: Quat, b: Quat, t: number): Quat {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
  const s = d < 0 ? -1 : 1
  const o: Quat = [0, 0, 0, 0]
  for (let i = 0; i < 4; i++) o[i] = a[i] * (1 - t) + b[i] * s * t
  const l = Math.hypot(...o)
  return [o[0] / l, o[1] / l, o[2] / l, o[3] / l]
}

