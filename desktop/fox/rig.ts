// Skeleton of the white fox. Centimetres, +Y up, +Z to the muzzle, +X her left.
// Rest pose and sitting muscles come from London Fox by Peter Gostev (MIT, see NOTICE).
export type V3 = [number, number, number]
export type Quat = [number, number, number, number]
export type Posture = 'sit' | 'stand' | 'drive'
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

export type Bones = { names: string[]; count: number; rest: Float32Array; sit: Float32Array; stand: Float32Array }
export type Mood = {
  posture: Posture
  yaw: number; pitch: number; roll: number        // head, radians
  eyes: [number, number]                          // gaze inside the head, radians
  blink: number; squint: number
  ears: [number, number]                          // -1 folded back, 1 perked
  jaw: number; breath: number; lean: number; sway: number
  steer: number                                   // wheel angle, radians
  hands?: [V3, V3]                                // paw targets in fox space
  feet?: [V3, V3]
  paws?: number                                   // pitch of the front paws in degrees
  toes?: V3                                       // where the hind paws point
}
/** Living eyes never rest on one point: small quick jumps, a moment of stillness, the next jump. */
export function darts(t: number, size = .05): [number, number] {
  const n = Math.floor(t / .85), f = t / .85 - n, h = (k: number) => { const s = Math.sin(k * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) }
  // About every third jump stays out, so that there is no beat to it.
  const at = (k: number): [number, number] => { while (h(k + 500) < .36) k--; return [(h(k) - .5) * 2 * size, (h(k + 900) - .5) * size] }
  const a = at(n - 1), b = at(n), x = Math.min(1, f / .07), s = x * x * (3 - 2 * x)
  return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]
}
export const calm = (posture: Posture = 'sit'): Mood => ({ posture, yaw: 0, pitch: 0, roll: 0, eyes: [0, 0], blink: 0, squint: 0, ears: [0, 0], jaw: 0, breath: 0, lean: 0, sway: 0, steer: 0 })

// Yaw, pitch, roll in degrees. What is not named stays at rest.
const body: Record<Posture, Record<string, V3>> = {
  sit: { Hips: [0, -37, 0], Loin: [0, -12, 0], Rib: [0, 4, 0], Chest: [0, 4, 0], Withers: [0, -8, 0], Throat: [0, -6, 0], Nape: [0, 33, 0], Skull: [0, 22, 0] },
  stand: { Hips: [0, 0, 0], Loin: [0, 0, 0], Rib: [0, 0, 0], Chest: [0, 1, 0], Withers: [0, -22, 0], Throat: [0, -23, 0], Nape: [0, 25, 0], Skull: [0, 25, 0] },
  drive: { Hips: [0, -61, 0], Loin: [0, -15, 0], Rib: [0, -3, 0], Chest: [0, 5, 0], Withers: [0, 2, 0], Throat: [0, 13, 0], Nape: [0, 36, 0], Skull: [0, 26, 0] },
}
export const hipHeight: Record<Posture, number> = { sit: 7.2, stand: 34.3, drive: 7.2 }

export function createRig(bones: Bones) {
  const n = bones.count, id: Record<string, number> = {}
  bones.names.forEach((name, i) => (id[name] = i))
  const rest: V3[] = [], parent: number[] = []
  for (let i = 0; i < n; i++) { rest.push([bones.rest[4 * i], bones.rest[4 * i + 1], bones.rest[4 * i + 2]]); parent.push(bones.rest[4 * i + 3]) }
  const named = (i: number) => { while (i >= bones.names.length) i = parent[i]; return bones.names[i] }
  const home = Array.from({ length: n }, (_, i) => named(i))
  const offset = rest.map((p, i): V3 => parent[i] < 0 ? p : sub(p, rest[parent[i]]))
  const read = (src: Float32Array, i: number): [V3, Quat] => [[src[7 * i], src[7 * i + 1], src[7 * i + 2]], [src[7 * i + 3], src[7 * i + 4], src[7 * i + 5], src[7 * i + 6]]]
  const shift: V3[] = offset.map(v => [...v] as V3), spin: Quat[] = offset.map(() => [0, 0, 0, 1])
  const at: V3[] = offset.map(v => [...v] as V3), rot: Quat[] = offset.map(() => [0, 0, 0, 1])
  const matrices = new Float32Array(n * 12)

  function forward(from = 0) {
    for (let i = from; i < n; i++) {
      const p = parent[i]
      if (p < 0) { at[i] = shift[i]; rot[i] = spin[i]; continue }
      rot[i] = mul(rot[p], spin[i])
      at[i] = add(at[p], turn(rot[p], shift[i]))
    }
  }
  const hind = /^(Hips|H[LR](Thigh|Knee|Hock|Foot|Toe))$/
  // Two-bone reach with the elbow kept on the side of `pole`.
  function reach(upper: string, lower: string, end: string, goal: V3, pole: V3, palm?: Quat) {
    const a = id[upper], b = id[lower], c = id[end]
    const l1 = len(offset[b]), l2 = len(offset[c])
    let to = sub(goal, at[a]), d = Math.min(len(to), (l1 + l2) * .995)
    to = unit(to)
    const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), side = Math.sqrt(Math.max(0, l1 * l1 - along * along))
    const out = unit(sub(pole, [to[0] * dot(pole, to), to[1] * dot(pole, to), to[2] * dot(pole, to)]))
    const elbow = add(add(at[a], to, along), out, side), hand = add(at[a], to, d)
    const aim = (joint: number, child: number, target: V3) => {
      const now = unit(turn(rot[joint], offset[child]))
      const next = mul(between(now, unit(sub(target, at[joint]))), rot[joint])
      spin[joint] = mul(inv(rot[parent[joint]]), next)
      forward(joint)
    }
    aim(a, b, elbow)
    aim(b, c, hand)
    if (palm) { spin[c] = mul(inv(rot[b]), palm); forward(c) }
  }

  // A change of posture can take its time: the old pose fades into the new one.
  let was: Posture | undefined, mix = 0, heldSpin: Quat[] = [], heldShift: V3[] = []
  function pose(m: Mood, fade = 0, dt = 0) {
    if (fade && was && was !== m.posture) { heldSpin = spin.map(q => [...q] as Quat); heldShift = shift.map(v => [...v] as V3); mix = 1 }
    was = m.posture; mix = fade ? Math.max(0, mix - dt / fade) : 0
    const plan = body[m.posture], soft = m.posture === 'stand' ? bones.stand : bones.sit
    for (let i = 0; i < n; i++) {
      const name = home[i], own = i < bones.names.length
      if (own) {
        const [dx] = [0]
        shift[i] = [offset[i][0] + dx, offset[i][1], offset[i][2]]
        spin[i] = [0, 0, 0, 1]
        // Folded hind legs of the sitting fox, and her real stance.
        if (m.posture !== 'drive' && /^H[LR]/.test(name)) { const [t, q] = read(soft, i); shift[i] = t; spin[i] = q }
        if (m.posture === 'stand' && /^F[LR]/.test(name)) { const [, q] = read(soft, i); spin[i] = slerp([0, 0, 0, 1], q, .55) }
      } else if (m.posture !== 'drive' && hind.test(name)) {
        const [t, q] = read(soft, i)
        shift[i] = t; spin[i] = q
      } else { shift[i] = [...offset[i]] as V3; spin[i] = [0, 0, 0, 1] }
    }
    for (const [name, [y, p, r]] of Object.entries(plan)) spin[id[name]] = euler(y, p, r)
    shift[id.Root] = [0, 0, 0]
    shift[id.Hips] = [0, hipHeight[m.posture], 0]
    if (m.posture === 'sit') { const loin = id.Loin; shift[loin] = [offset[loin][0], offset[loin][1] + 3.4, offset[loin][2]] }
    // Breath and weight, strongest in the ribs.
    const turnBy = (name: string, yaw: number, pitch: number, roll = 0) => (spin[id[name]] = mul(spin[id[name]], euler(yaw / rad, pitch / rad, roll / rad)))
    turnBy('Loin', m.sway * .4, -.012 * m.breath + m.lean * .3, m.sway * .12)
    turnBy('Rib', m.sway * .4, .01 * m.breath + m.lean * .3)
    turnBy('Chest', m.sway * .3, -.014 * m.breath + m.lean * .2)
    // The turn of the head starts between the shoulders.
    const share: [string, number][] = [['Withers', .22], ['Throat', .29], ['Nape', .27], ['Skull', .22]]
    for (const [name, k] of share) turnBy(name, 0, m.pitch * k)
    forward()
    for (const [name, k] of share) {
      const i = id[name], upright = m.posture === 'drive' || m.posture === 'sit'
      // Turn about the upright axis instead of the slanted neck.
      const axis = turn(inv(rot[i]), upright ? unit([0, 1, name === 'Skull' ? 0 : .25]) : [0, 1, 0])
      const s = Math.sin(m.yaw * k / 2)
      spin[i] = mul(spin[i], [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(m.yaw * k / 2)])
      forward(i)
    }
    turnBy('Skull', 0, 0, m.roll)
    // Face.
    for (const [s, k] of [['L', 0], ['R', 1]] as const) {
      const sign = k ? -1 : 1, e = m.ears[k]
      turnBy('Ear' + s, sign * (.34 * Math.max(0, -e) - .1 * Math.max(0, e)), -.5 * Math.max(0, -e) + .07 * Math.max(0, e), sign * (-.62 * Math.max(0, -e) + .05 * Math.max(0, e)))
      turnBy('EarTip' + s, 0, -.16 * Math.max(0, -e), sign * -.2 * Math.max(0, -e))
      const shut = Math.min(1, m.blink + m.squint * .42)
      turnBy('Globe' + s, m.eyes[0], m.eyes[1])
      // A closing lid presses the ball back a little.
      const ball = id['Globe' + s]; shift[ball] = add(offset[ball], [.573 * sign, .225, .788], -.15 * shut)
      // Lids slide over the ball, along an axis through both corners of the eye.
      const fold = (name: string, angle: number) => { const h = Math.sin(angle / 2); spin[id[name + s]] = mul(spin[id[name + s]], [0.7219 * h, 0.3173 * h * sign, -0.6150 * h * sign, Math.cos(angle / 2)]) }
      fold('LidU', .68 * shut + .12 * m.eyes[1]); fold('LidL', -.22 * shut + .08 * m.eyes[1])
    }
    turnBy('Jaw', 0, .48 * m.jaw - .035 * (1 - m.jaw))
    forward()
    for (const [s, k] of [['L', 0], ['R', 1]] as const) {
      const f = 'F' + s, h = 'H' + s, x = k ? -1 : 1
      const hand = m.hands?.[k] ?? (m.posture === 'sit' ? [x * 3.9, 5.0, 23.5 + (k ? 1.1 : 0)] as V3 : m.posture === 'stand' ? (k ? [-3.4, 6.5, 30.6] : [2.9, 6.5, 38.4]) as V3 : undefined)
      if (hand) {
        const pole: V3 = m.posture === 'drive' ? [x * .34, -1, -.25] : [x * .1, 0, -1]
        const palm = m.posture === 'drive' ? mul(euler(-x * 6, (m.paws ?? 18)), euler(0, 0, -x * 9 + m.steer / rad * .55)) : euler(x * 5, 0)
        reach(f + 'Arm', f + 'Elbow', f + 'Wrist', hand, pole, palm)
      }
      const foot = m.feet?.[k]
      if (foot) {
        const sole = unit(sub(rest[id[h + 'Foot']], rest[id[h + 'Hock']])), aim = unit(m.toes ? [m.toes[0] * x, m.toes[1], m.toes[2]] : [x * .2, .3, 1])
        reach(h + 'Thigh', h + 'Knee', h + 'Hock', foot, [x * .5, 1, .3], mul(euler(0, 0, -x * 12), between(sole, aim)))
      }
    }
    if (mix > 0) { const k = mix * mix * (3 - 2 * mix); for (let i = 0; i < n; i++) { spin[i] = slerp(spin[i], heldSpin[i], k); shift[i] = mixv(shift[i], heldShift[i], k) } }
    forward()
    for (let i = 0; i < n; i++) {
      const [x, y, z, w] = rot[i], o = i * 12
      const r = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]
      for (let c = 0; c < 3; c++) {
        matrices[o + c * 4] = r[c * 3]; matrices[o + c * 4 + 1] = r[c * 3 + 1]; matrices[o + c * 4 + 2] = r[c * 3 + 2]
        matrices[o + c * 4 + 3] = at[i][c] - (r[c * 3] * rest[i][0] + r[c * 3 + 1] * rest[i][1] + r[c * 3 + 2] * rest[i][2])
      }
    }
  }
  return {
    id, matrices, pose,
    // A point that is fixed to a joint, given in the rest pose.
    point: (joint: string, p: V3): V3 => { const i = id[joint]; return add(at[i], turn(rot[i], sub(p, rest[i]))) },
    dir: (joint: string, v: V3): V3 => turn(rot[id[joint]], v),
    where: (joint: string): V3 => at[id[joint]],
  }
}
export type Rig = ReturnType<typeof createRig>
