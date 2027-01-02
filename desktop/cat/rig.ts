import { add, cross, dot, euler, inv, len, mul, slerp, sub, turn, unit, between, type Quat, type V3 } from './math'
export type Head = {
  n: number; tris: number; fields: [string, number, string, number, number][]; index: number; names: string[]; parent: number[]; rest: V3[]
  sit: { root: V3; q: Quat[] }; stand: { root: V3; q: Quat[] }; scale: number
  guides: { n: number; k: number; kind: number[]; len: number[]; short: number[]; thin: number[]; at: number[][]; bytes: number }
  eye: { at: V3; r: number; out: number; origin: V3; scale: number; fold: number[] }
}
export type Mood = {
  stand: number                       // 0 sitting, 1 standing
  yaw: number; pitch: number; roll: number; eyes: [number, number]
  blink: [number, number]; squint: number; ears: [number, number]
  breath: number; lean: number; sway: number; shrug: number
  seat?: Seated
}
// Sitting on a real seat, feet on the floor. Places in centimetres, left side first.
export type Seated = {
  hip: V3                             // the root joint, about 9 above what she sits on
  recline: number                     // pelvis and back, degrees backwards
  bend: number                        // how much the upper back comes forward again, degrees
  feet: [V3, V3]; toes: number        // ankles, and how far the toes point outwards, degrees
  knees: number                       // how far the knees fall outwards
  hands: [V3, V3]                     // wrists, measured from the middle of each thigh
}
export const calm = (): Mood => ({ stand: 0, yaw: 0, pitch: 0, roll: 0, eyes: [0, 0], blink: [0, 0], squint: 0, ears: [0, 0], breath: 0, lean: 0, sway: 0, shrug: 0 })

export function createRig(h: Head) {
  const n = h.names.length, id: Record<string, number> = {}
  h.names.forEach((k, i) => (id[k] = i))
  const rest = h.rest, parent = h.parent, offset = rest.map((p, i): V3 => parent[i] < 0 ? p : sub(p, rest[parent[i]]))
  const spin: Quat[] = rest.map(() => [0, 0, 0, 1]), at: V3[] = rest.map(p => [...p] as V3), rot: Quat[] = rest.map(() => [0, 0, 0, 1])
  // joints can come after their children's numbers only at the end, parents always first
  const matrices = new Float32Array(n * 12)
  let root: V3 = [0, 0, 0]
  function forward(from = 0) {
    for (let i = from; i < n; i++) {
      const p = parent[i]
      if (p < 0) { at[i] = add(offset[i], root); rot[i] = spin[i]; continue }
      rot[i] = mul(rot[p], spin[i]); at[i] = add(at[p], turn(rot[p], offset[i]))
    }
  }
  function reach(a: number, b: number, c: number, goal: V3, pole: V3, palm?: Quat) {
    const l1 = len(sub(rest[b], rest[a])), l2 = len(sub(rest[c], rest[b]))
    let to = sub(goal, at[a]); const d = Math.min(len(to), (l1 + l2) * .9985); to = unit(to)
    const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), side = Math.sqrt(Math.max(0, l1 * l1 - along * along))
    const out = unit(add(pole, to, -dot(pole, to))), elbow = add(add(at[a], to, along), out, side), hand = add(at[a], to, d)
    const aim = (j: number, child: number, target: V3) => {
      const next = mul(between(unit(turn(rot[j], sub(rest[child], rest[j]))), unit(sub(target, at[j]))), rot[j])
      spin[j] = mul(inv(rot[parent[j]]), next); forward(j)
    }
    aim(a, b, elbow); aim(b, c, hand)
    if (palm) { spin[c] = mul(inv(rot[parent[c]]), palm); forward(c) }
  }
  function base(s: number) {
    root = [0, 1, 2].map(i => h.sit.root[i] + (h.stand.root[i] - h.sit.root[i]) * s) as V3
    for (let i = 0; i < n; i++) spin[i] = s <= 0 ? [...h.sit.q[i]] as Quat : s >= 1 ? [...h.stand.q[i]] as Quat : slerp(h.sit.q[i], h.stand.q[i], s)
    forward()
  }
  const spine = h.names.filter(k => /^(root|spine|neck|head)/.test(k)), legs = h.names.filter(k => /^(pelvis|upperleg|lowerleg)/.test(k)), mul3 = (v: V3, k: number): V3 => [v[0] * k, v[1] * k, v[2] * k]
  // where hands and feet belong while the body breathes above them
  const held = [0, 1].map(s => { base(s); return Object.fromEntries(['wrist.L', 'wrist.R', 'foot.L', 'foot.R', 'lowerarm01.L', 'lowerarm01.R', 'lowerleg01.L', 'lowerleg01.R', 'head', 'spine01', 'root'].map(k => [k, { p: [...at[id[k]]] as V3, q: [...rot[id[k]]] as Quat }])) })
  const by = (name: string, x: number, y = 0, z = 0) => { const i = id[name]; spin[i] = mul(spin[i], euler(y, x, z)) }
  const twist = (a: number) => { by('spine03', 0, a * .5); by('spine04', 0, a * .5) }
  // Pelvis and back start from the straight body, not from the pose in the picture, and lean back together.
  function sitDown(seat: Seated) {
    root = sub(seat.hip, offset[id.root])
    for (const k of spine) spin[id[k]] = [0, 0, 0, 1]
    spin[id.root] = euler(0, -seat.recline, 0)
    by('spine04', seat.bend * .3); by('spine03', seat.bend * .3); by('spine02', seat.bend * .4)
    const rest = seat.recline - seat.bend
    by('neck01', rest * .3); by('neck02', rest * .3); by('head', rest * .4)
    for (const k of legs) spin[id[k]] = [...h.stand.q[id[k]]] as Quat
    forward()
  }
  function pose(m: Mood) {
    const s = m.stand
    base(s)
    const live = s > 0 && s < 1 ? 0 : 1, seat = m.seat
    if (seat) sitDown(seat)
    root = [root[0] + s * m.sway * 2.2, root[1] - s * .25 * Math.abs(m.sway) + s * .05 * m.breath, root[2]]
    by('root', 0, m.sway * 1.2 * s, -m.sway * 2.2 * s)
    by('spine04', m.lean * .5 - .25 * m.breath, 0, m.sway * (1.1 * s - .5 * (1 - s)))
    by('spine02', m.lean * .5 - .5 * m.breath, m.sway * .8 + m.yaw * 57.3 * .13, m.sway * (1.4 * s - .5 * (1 - s)))
    by('spine01', -.35 * m.breath, m.yaw * 57.3 * .13, 0)
    if (m.seat) twist(m.yaw * 57.3 * .16)
    for (const [k, x] of [['L', 1], ['R', -1]] as const) { by('clavicle.' + k, -.3 * m.breath, 0, x * (.55 * m.breath + 5 * m.shrug)); by('breast.' + k, -.5 * m.breath) }
    forward()
    // the turn of the head is shared by the neck, about an upright axis
    const share: [string, number][] = [['neck01', .16], ['neck02', .20], ['neck03', .22], ['head', .42]]
    for (const [name, k] of share) {
      const i = id[name], up = turn(inv(rot[i]), unit([0, 1, .12])), q = m.yaw * .74 * k / 2, t = Math.sin(q)
      spin[i] = mul(spin[i], [up[0] * t, up[1] * t, up[2] * t, Math.cos(q)])
      by(name, m.pitch * k * 57.3, 0, m.roll * k * 57.3); forward(i)
    }
    for (const [k, e] of [['L', 0], ['R', 1]] as const) {
      const x = e ? -1 : 1, v = m.ears[e], back = Math.max(0, -v), perk = Math.max(0, v)
      by('ear.' + k, -14 * back + 5 * perk, x * (26 * back - 9 * perk), x * (-24 * back + 4 * perk)); by('earTip.' + k, -7 * back, 0, -x * 9 * back)
      by('globe.' + k, m.eyes[1] * 57.3, m.eyes[0] * 57.3)
      const shut = Math.min(1, m.blink[e] + .36 * m.squint)
      // lids turn about the axis through both eye corners
      const o = x * h.eye.out * 57.3
      spin[id['lidU.' + k]] = mul(mul(euler(o, 0, x * 14), euler(0, 40 * shut + 7 * Math.max(-.5, Math.min(.6, m.eyes[1])) * (1 - shut))), inv(euler(o, 0, x * 14)))
      spin[id['lidL.' + k]] = mul(mul(euler(o, 0, x * 14), euler(0, -11 * Math.min(1, m.blink[e] + .7 * m.squint) + 4 * m.eyes[1])), inv(euler(o, 0, x * 14)))
    }
    forward()
    if (live) for (const k of ['L', 'R']) {
      const x = k === 'L' ? 1 : -1, H = held[s ? 1 : 0]
      if (seat) {
        const i = k === 'L' ? 0 : 1, out = x * seat.toes * Math.PI / 360
        reach(id['upperleg01.' + k], id['lowerleg01.' + k], id['foot.' + k], seat.feet[i], [x * seat.knees, 1, .55], mul([0, Math.sin(out), 0, Math.cos(out)], held[1]['foot.' + k].q))
        forward()
        // The palm lies along the thigh, as steep as that is. The left one mirrors the right one.
        const hip = at[id['upperleg01.' + k]], knee = at[id['lowerleg01.' + k]], thigh = mul3(add(hip, knee), .5), wrist = add(thigh, seat.hands[i]), steep = Math.asin(unit(sub(knee, hip))[1]) * 57.3, palm = H['wrist.R'].q
        reach(id['upperarm01.' + k], id['lowerarm01.' + k], id['wrist.' + k], wrist, [x * .75, -.35, -1], mul(euler(0, -steep - 9), [palm[0], x < 0 ? palm[1] : -palm[1], x < 0 ? palm[2] : -palm[2], palm[3]]))
      } else if (!s) reach(id['upperarm01.' + k], id['lowerarm01.' + k], id['wrist.' + k], H['wrist.' + k].p, sub(H['lowerarm01.' + k].p, H['wrist.' + k].p), H['wrist.' + k].q)
      else reach(id['upperleg01.' + k], id['lowerleg01.' + k], id['foot.' + k], H['foot.' + k].p, [x * .12, 0, 1], H['foot.' + k].q)
    }
    forward()
    for (let i = 0; i < n; i++) {
      const [x, y, z, w] = rot[i], o = i * 12, p = rest[i]
      const r = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]
      for (let c = 0; c < 3; c++) { matrices[o + c * 4] = r[c * 3]; matrices[o + c * 4 + 1] = r[c * 3 + 1]; matrices[o + c * 4 + 2] = r[c * 3 + 2]; matrices[o + c * 4 + 3] = at[i][c] - (r[c * 3] * p[0] + r[c * 3 + 1] * p[1] + r[c * 3 + 2] * p[2]) }
    }
  }
  return { id, matrices, pose, held, at, rot, rest, point: (j: string, p: V3): V3 => { const i = id[j]; return add(at[i], turn(rot[i], sub(p, rest[i]))) }, dir: (j: string, v: V3): V3 => turn(rot[id[j]], v) }
}
export type Rig = ReturnType<typeof createRig>
