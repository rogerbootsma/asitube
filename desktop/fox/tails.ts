// Nine tails. Each is a chain of round cones, so the distance to a tail is an
// exact signed distance field. They feel each other, the seats and a visitor's
// hand through those fields, and that same feeling starts their games.
import { add, cross, dot, len, mixv, sub, turn, unit, between, mul, type Quat, type V3 } from './rig'

export const TAILS = 9, NODES = 20
const SEG = NODES - 1, STEP = 1 / 120
const ease = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
// Outer edge of the fur along the tail, in centimetres. Shared with the shader.
// Narrow at the root, widest before the middle, then one long taper to a fine point.
export const plume = (s: number) => (2.5 + 7.4 * ease(.03, .45, s)) * (1 - .955 * Math.max(0, Math.min(1, (s - .38) / .63)) ** 1.65)
export const plumeText = 'float plume(float s){return (2.5+7.4*smoothstep(.03,.45,s))*(1.-.955*pow(clamp((s-.38)/.63,0.,1.),1.65));}'

export type Field = (p: V3) => number
export type TailSetup = {
  length?: number          // centimetres
  spread?: number          // half opening of the fan, radians
  tilt?: number            // lean of the fan away from her back, radians
  rise?: number            // share of the tail that first runs along `lead`
  lead?: V3                // direction of that first part, in fox space
  sag?: number
  hook?: number            // how far the tips curl, radians
  full?: number            // 1 is the whole plume, less is slimmer
  lean?: number            // turns the whole fan sideways, radians
  fields?: Field[]         // solid things: seats, doors, the free view of the film
  rest?: number            // 0 is the fan, 1 is all tails at rest along `drape`
  drape?: ((place: number, layer: number) => V3[]) | null // points a resting tail lies on, place -1 to 1 across the fan
}
export type Play = { kind: 'nudge' | 'twine' | 'stroke' | 'chase' | 'ripple' | 'curl'; a: number; b: number; start: number; time: number; seed: number; met?: boolean; answer?: boolean }

export function createTails(random: () => number = Math.random) {
  const count = TAILS * NODES
  const x = new Float32Array(count * 3), old = new Float32Array(count * 3), goal = new Float32Array(count * 3), speed = new Float32Array(count * 3)
  // Rows per tail: place + radius, side vector + glow, speed + squeeze, nearest points on three neighbours.
  const texture = new Float32Array(NODES * TAILS * 4 * 4)
  const friends = new Int32Array(TAILS * 3)
  const near = new Float32Array(TAILS * TAILS).fill(99), param = new Float32Array(TAILS * TAILS * NODES)
  const flare = new Float32Array(TAILS), touch = new Float32Array(TAILS)
  const plays: Play[] = []
  const range = (a: number, b: number) => a + (b - a) * random()
  const own = Array.from({ length: TAILS }, (_, i) => ({
    a: (i - 4) / 4, layer: i % 2, p: range(0, 6.28), q: range(0, 6.28), w: range(.52, .74), v: range(.36, .55), curl: range(.72, 1.12), reach: range(.94, 1.04),
  }))
  const radius = Array.from({ length: NODES }, (_, k) => plume(k / SEG))
  let setup: Required<TailSetup> = { length: 104, spread: 1.5, tilt: .5, rise: 0, lead: [0, 0, -1], sag: .16, hook: 2.1, full: 1, lean: 0, fields: [], rest: 0, drape: null }
  let seg = setup.length / SEG, round = 0, clock = 0, spare = 0, next = .8, ready = false, ripple = -9, rippleSide = 1
  const P = (i: number, k: number): V3 => { const o = (i * NODES + k) * 3; return [x[o], x[o + 1], x[o + 2]] }
  const roots: V3[] = own.map(() => [0, 0, 0])
  let heading: V3 = [0, 0, -1]

  // Signed distance from p to the fur of tail b: negative is inside. Also where.
  const hit = { d: 0, u: 0, k: 0, t: 0, n: [0, 0, 0] as V3, r: 0 }
  function field(p0: number, p1: number, p2: number, b: number, lo = 0, hi = SEG) {
    let best = 1e9
    for (let k = lo; k < hi; k++) {
      const o = (b * NODES + k) * 3
      const ax = x[o], ay = x[o + 1], az = x[o + 2], dx = x[o + 3] - ax, dy = x[o + 4] - ay, dz = x[o + 5] - az
      let t = ((p0 - ax) * dx + (p1 - ay) * dy + (p2 - az) * dz) / (dx * dx + dy * dy + dz * dz + 1e-6)
      t = t < 0 ? 0 : t > 1 ? 1 : t
      const ex = p0 - ax - dx * t, ey = p1 - ay - dy * t, ez = p2 - az - dz * t
      const r = radius[k] + (radius[k + 1] - radius[k]) * t, l = Math.sqrt(ex * ex + ey * ey + ez * ez), d = l - r
      if (d < best) { best = d; hit.k = k; hit.t = t; hit.r = r; hit.u = k + t; const s = l > 1e-4 ? 1 / l : 0; hit.n[0] = ex * s; hit.n[1] = ey * s; hit.n[2] = ez * s }
    }
    return (hit.d = best)
  }

  function fan(i: number, s: number, t: number, lively: number): V3 {
    const o = own[i]
    const since = t - ripple - .65, place = (o.a * rippleSide + 1) / 2
    const pass = Math.exp(-(((since * .80 - place - s * .28) / .24) ** 2)) * lively
    const wave = lively * (.17 * Math.sin(o.w * 2 * t + o.p - 2.6 * s) + .08 * Math.sin(o.w * 3.7 * t + o.q - 4.4 * s)) * (.25 + s)
    const nod = lively * (.14 * Math.sin(o.v * 2 * t + o.q - 2.1 * s) + .05 * Math.sin(o.v * 4.6 * t + o.p - 3.5 * s)) * (.25 + s)
    let a = setup.lean + o.a * setup.spread * (1 + .16 * s) + wave + .42 * pass * rippleSide
    // Every tail ends in a hook: the high ones bow outward, the low ones sweep up again.
    const low = Math.abs(o.a * setup.spread) > 1.2 ? -1 : 1
    a += (o.a < 0 || (o.a === 0 && o.p > 3.14) ? -1 : 1) * low * o.curl * setup.hook * ease(.60, 1.04, s) ** 1.25 * (1 + .22 * Math.sin(o.v * 2.6 * t + o.p) * lively)
    const b = setup.tilt + (o.layer ? .2 : -.1) + nod - .5 * pass - .12 * s
    const d: V3 = [Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), -Math.sin(b)]
    d[1] -= setup.sag * s * s * (1 + Math.abs(Math.sin(a)))
    return unit(d)
  }
  // At rest a tail lies along a line, over a backrest for example, and hangs on from its end.
  // They settle one after the other, the outer ones first, and rise again in the same way.
  const settled = (i: number) => { const late = .50 * (1 - Math.abs(own[i].a)) + .13 * own[i].layer; return ease(0, 1, setup.rest * 1.63 - late) }
  function lie(i: number, t: number, lively: number) {
    const w = settled(i)
    if (w <= 0 || !setup.drape) return
    const o = own[i], line = [roots[i], ...setup.drape(o.a, o.layer)], step = seg * o.reach
    let n = 0, used = 0, p = line[0]
    for (let k = 1; k < NODES; k++) {
      let left = step
      while (n < line.length - 2 && len(sub(line[n + 1], line[n])) - used < left) { left -= len(sub(line[n + 1], line[n])) - used; n++; used = 0 }
      used += left
      p = add(line[n], unit(sub(line[n + 1], line[n])), used)
      // Breath and road move a hanging tail a little, its tip the most.
      const s = k / SEG, sway = lively * ease(.5, 1, s) * (2.4 * Math.sin(o.v * t + o.p - 2 * s) + 1.1 * Math.sin(o.w * 1.9 * t + o.q)), q = (i * NODES + k) * 3
      goal[q] += (p[0] + sway - goal[q]) * w; goal[q + 1] += (p[1] - goal[q + 1]) * w; goal[q + 2] += (p[2] + .3 * sway - goal[q + 2]) * w
    }
  }
  function plan(t: number, lively: number, hand?: { at: V3; reach: number } | null) {
    for (let i = 0; i < TAILS; i++) {
      let p = roots[i]
      for (let k = 0; k < NODES; k++) {
        const o = (i * NODES + k) * 3
        goal[o] = p[0]; goal[o + 1] = p[1]; goal[o + 2] = p[2]
        const s = (k + .5) / SEG, rise = setup.rise
        // On the way up behind her back they already lie side by side.
        const o1 = own[i], up: V3 = [setup.lead[0] + o1.a * .34, setup.lead[1], setup.lead[2] + (o1.layer ? .10 : -.08)]
        const first = mixv(heading, rise ? unit(up) : fan(i, s, t, lively), ease(0, rise ? .1 : .3, s))
        const d = rise ? unit(mixv(first, fan(i, s, t, lively), ease(rise - .12, rise + .2, s))) : unit(first)
        p = add(p, d, seg * own[i].reach)
      }
    }
    if (setup.rest > 0) for (let i = 0; i < TAILS; i++) lie(i, t, lively)
    for (const play of plays) {
      const age = t - play.start, w = ease(0, .22, age / play.time) * (1 - ease(.74, 1, age / play.time))
      if (w <= 0) continue
      const { a, b, seed } = play
      const G = (i: number, k: number): V3 => { const o = (i * NODES + k) * 3; return [goal[o], goal[o + 1], goal[o + 2]] }
      const pull = (i: number, k: number, to: V3, amount: number) => { const o = (i * NODES + k) * 3; for (let c = 0; c < 3; c++) goal[o + c] += (to[c] - goal[o + c]) * amount }
      if (play.kind === 'twine') {
        // Both wind around their common middle, tip last, and unwind again.
        const turns = (seed > .5 ? 1 : -1) * (.75 + .6 * seed) * ease(.06, .5, age / play.time) * (1 - ease(.62, .96, age / play.time))
        const mid: V3[] = []
        for (let k = 0; k < NODES; k++) mid.push(mixv(G(a, k), G(b, k), .5))
        let side = unit(sub(G(a, 9), G(b, 9)))
        for (let k = 3; k < NODES; k++) {
          const s = k / SEG, axis = unit(sub(mid[Math.min(SEG, k + 1)], mid[k - 1]))
          side = unit(sub(side, [axis[0] * dot(side, axis), axis[1] * dot(side, axis), axis[2] * dot(side, axis)]))
          const up = cross(axis, side), phi = turns * 6.283 * ease(.3, 1.05, s), r = radius[k] * .62
          const off: V3 = [0, 1, 2].map(c => (side[c] * Math.cos(phi) + up[c] * Math.sin(phi)) * r) as V3
          const m = w * ease(.16, .5, s)
          pull(a, k, add(mid[k], off), m)
          pull(b, k, add(mid[k], off, -1), m)
        }
      } else if (play.kind === 'nudge') {
        // Lean over until the field says the fur touches, press, let go.
        const press = play.met ? 2.4 : 1
        for (let k = 4; k < NODES; k++) {
          const q = P(a, k), d = field(q[0], q[1], q[2], b), s = k / SEG
          const gap = Math.max(-3, d + radius[k] * .55 + press)
          pull(a, k, add(q, hit.n as V3, -gap), w * .85 * ease(.3, .85, s))
        }
      } else if (play.kind === 'stroke') {
        // The tip glides along the other tail, just inside its fur.
        const u = .34 + .58 * (.5 - .5 * Math.cos(age * 2.1 + seed * 6)), f = u * SEG, k0 = Math.min(SEG - 1, Math.floor(f))
        const spot = mixv(P(b, k0), P(b, k0 + 1), f - k0), q = P(a, SEG)
        const n = unit(sub(q, spot)), target = add(spot, n, plume(u) * .62)
        for (let k = 8; k < NODES; k++) { const s = k / SEG; pull(a, k, add(target, sub(G(a, k), G(a, SEG)), .8), w * .8 * ease(.5, 1, s)) }
      } else if (play.kind === 'chase') {
        const q = P(a, SEG), e = P(b, SEG), away = unit(sub(e, q)), gap = len(sub(e, q))
        const around = unit(cross(away, [Math.sin(seed * 9), .4, Math.cos(seed * 9)]))
        for (let k = 7; k < NODES; k++) {
          const m = ease(.42, 1, k / SEG) * w
          pull(a, k, add(add(G(a, k), sub(e, G(a, SEG)), .8), around, 4 * Math.sin(age * 4)), m * .8)
          pull(b, k, add(add(G(b, k), away, 11 * (1 - ease(6, 30, gap))), around, 8 * Math.sin(age * 2.6)), m)
        }
      } else if (play.kind === 'curl') {
        const q = G(a, 9), ax = unit(sub(G(a, 9), G(a, 7))), side = unit(cross(ax, [Math.sin(seed * 20), .2, Math.cos(seed * 20)]))
        let d = ax, p = q
        for (let k = 10; k < NODES; k++) { const c = Math.cos(.36), s = Math.sin(.36), up = cross(side, d); d = unit([d[0] * c + up[0] * s, d[1] * c + up[1] * s, d[2] * c + up[2] * s]); p = add(p, d, seg); pull(a, k, p, w * (setup.rest > .4 ? .35 * ease(.55, 1, k / SEG) : .85)) }
      }
    }
    if (hand) for (let i = 0; i < TAILS; i++) {
      // A visitor's hand is one more round field: the nearest tails come and feel it.
      const tip = P(i, SEG), d = len(sub(tip, hand.at)), m = (1 - ease(hand.reach * .5, hand.reach, d)) * .8
      if (m <= 0) continue
      const n = unit(sub(tip, hand.at)), to = add(hand.at, n, 5)
      for (let k = 7; k < NODES; k++) { const o = (i * NODES + k) * 3, e = (i * NODES + SEG) * 3, f = m * ease(.42, 1, k / SEG); for (let c = 0; c < 3; c++) goal[o + c] += (to[c] - goal[e + c]) * f * .8 }
    }
  }
  function solve(force: V3, last: boolean) {
    const damp = .945, last3 = [0, 0, 0]
    for (let i = 0; i < TAILS; i++) for (let k = 0; k < NODES; k++) {
      const o = (i * NODES + k) * 3, s = k / SEG
      if (!k) last3.fill(0)
      if (k < 2) { for (let c = 0; c < 3; c++) { old[o + c] = x[o + c]; x[o + c] = goal[o + c] } continue }
      const hold = .012 + .12 * (1 - s) ** 2.2
      for (let c = 0; c < 3; c++) {
        const now = x[o + c]
        // Neighbouring pieces drag each other along, so a tip can trail but never whirl.
        const mine = now - old[o + c], before = last3[c]
        last3[c] = mine
        let v = (mine + (before - mine) * .30) * damp
        v = Math.max(-1.7, Math.min(1.7, v))
        old[o + c] = now
        x[o + c] = now + v + force[c] * STEP * STEP * s + (goal[o + c] - now) * hold
      }
    }
    // Tail against tail. Outer fur gives way softly, the core does not.
    near.fill(99); round++
    for (let a = 0; a < TAILS; a++) for (let b = 0; b < TAILS; b++) {
      if (a === b) continue
      const A = (a * NODES + 9) * 3, B = (b * NODES + 9) * 3
      if (Math.hypot(x[A] - x[B], x[A + 1] - x[B + 1], x[A + 2] - x[B + 2]) > setup.length * 1.15) continue
      for (let k = 2; k < NODES; k++) {
        // Start where the neighbour was last found; look everywhere now and then.
        const o = (a * NODES + k) * 3, slot = (a * TAILS + b) * NODES + k, was = Math.floor(param[slot]), all = (round + a + b * 2 + k) % 7 === 0 || was < 1
        const d = field(x[o], x[o + 1], x[o + 2], b, all ? 1 : Math.max(1, was - 2), all ? SEG : Math.min(SEG, was + 3))
        param[slot] = hit.u
        const gap = d - radius[k]
        if (k > 2 && gap < near[a * TAILS + b]) near[a * TAILS + b] = gap
        const both = radius[k] + hit.r, dist = d + hit.r, soft = both * .74, hard = both * .46
        if (dist >= soft) continue
        // Close to the rump they grow from one place and may share it.
        const free = ease(.1, .34, Math.min(k, hit.u) / SEG)
        const push = ((soft - dist) * .09 + Math.max(0, hard - dist) * .6) * free * .5
        const q = (b * NODES + hit.k) * 3, t = hit.t
        for (let c = 0; c < 3; c++) {
          // Fur gives way without bouncing: most of the push is not turned into speed.
          const n = hit.n[c] * push, e = n * .6
          x[o + c] += n; old[o + c] += e
          if (hit.k > 1) { x[q + c] -= n * (1 - t); old[q + c] -= e * (1 - t) }
          if (hit.k > 0) { x[q + 3 + c] -= n * t; old[q + 3 + c] -= e * t }
        }
      }
      for (let k = 0; k < 2; k++) param[(a * TAILS + b) * NODES + k] = param[(a * TAILS + b) * NODES + 2]
    }
    for (let i = 0; i < TAILS; i++) {
      for (const sd of setup.fields) for (let k = 3; k < NODES; k++) {
        const o = (i * NODES + k) * 3, p: V3 = [x[o], x[o + 1], x[o + 2]], r = radius[k] * .5, d = sd(p)
        if (d >= r) continue
        const e = .4, g = unit([sd([p[0] + e, p[1], p[2]]) - sd([p[0] - e, p[1], p[2]]), sd([p[0], p[1] + e, p[2]]) - sd([p[0], p[1] - e, p[2]]), sd([p[0], p[1], p[2] + e]) - sd([p[0], p[1], p[2] - e])])
        for (let c = 0; c < 3; c++) { x[o + c] += g[c] * (r - d) * .6; old[o + c] += (x[o + c] - old[o + c]) * .12 }
      }
      for (let pass = 0; pass < 4; pass++) for (let k = 2; k < NODES; k++) {
        const o = (i * NODES + k) * 3
        // No sharp kinks: two steps must still cover most of their length.
        if (k > 2) link(o - 6, o, seg * 1.91, k > 3 ? .5 : 1, true)
        link(o - 3, o, seg, k > 2 ? .5 : 1, false)
      }
      // The last correction only tidies the length. It must not add speed.
      for (let k = 2; k < NODES; k++) { const q = (i * NODES + k) * 3, a = x[q], b = x[q + 1], c = x[q + 2]; link(q - 3, q, seg, 1, false); old[q] += x[q] - a; old[q + 1] += x[q + 1] - b; old[q + 2] += x[q + 2] - c }
    }
    if (last) for (let n = 0; n < count * 3; n++) speed[n] += ((x[n] - old[n]) / STEP - speed[n]) * .35
  }
  function link(p: number, q: number, want: number, share: number, minimum: boolean) {
    const dx = x[q] - x[p], dy = x[q + 1] - x[p + 1], dz = x[q + 2] - x[p + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6
    if (minimum && l >= want) return
    const f = (want - l) / l, a = f * share, b = f * (1 - share)
    x[q] += dx * a; x[q + 1] += dy * a; x[q + 2] += dz * a
    if (b) { x[p] -= dx * b; x[p + 1] -= dy * b; x[p + 2] -= dz * b }
  }
  function games(t: number, energy: number) {
    for (let n = plays.length - 1; n >= 0; n--) {
      const p = plays[n]
      if (p.b >= 0 && !p.met && near[p.a * TAILS + p.b] < -3.2 && t - p.start > .25) {
        p.met = true
        touch[p.a] = touch[p.b] = .7
        // The one that was touched often answers.
        if (p.kind === 'nudge' && !p.answer && random() < .7 * energy) plays.push({ kind: random() < .35 ? 'twine' : 'nudge', a: p.b, b: p.a, start: t + range(.5, 1.1), time: range(1.5, 2.4) + (random() < .3 ? 1.5 : 0), seed: random(), answer: true })
      }
      if (t - p.start > p.time) plays.splice(n, 1)
    }
    if (t < next || energy <= 0) return
    next = t + range(.7, 2.1) / Math.max(.25, energy)
    // At rest only a tip stirs now and then.
    if (setup.rest > .4) {
      next = t + range(5, 12)
      if (!plays.length) plays.push({ kind: 'curl', a: Math.floor(random() * TAILS), b: -1, start: t, time: range(2.4, 4), seed: random() })
      return
    }
    if (plays.length > 4) return
    const busy = new Set(plays.flatMap(p => [p.a, p.b])), idle = own.map((_, i) => i).filter(i => !busy.has(i))
    if (!idle.length) return
    const a = idle[Math.floor(random() * idle.length)], dice = random()
    // Partners are found by distance, not by number.
    let b = -1, best = 26
    for (const i of idle) if (i !== a) { const d = Math.min(near[a * TAILS + i], near[i * TAILS + a]) + range(0, 9); if (d < best) { best = d; b = i } }
    if (dice < .12) { ripple = t; rippleSide = random() < .5 ? 1 : -1; return }
    if (b < 0 || dice < .25) { plays.push({ kind: 'curl', a, b: -1, start: t, time: range(2, 3.6), seed: random() }); return }
    const kind = dice < .52 ? 'nudge' : dice < .72 ? 'twine' : dice < .87 ? 'stroke' : 'chase'
    plays.push({ kind, a, b, start: t, time: kind === 'twine' ? range(4.4, 7) : kind === 'nudge' ? range(1.5, 2.6) : range(2.8, 4.6), seed: random() })
  }
  // The hair follows a softened chain, so a bend never shows as a ring.
  const soft = (i: number, k: number): V3 => { if (k < 1 || k >= SEG) return P(i, k); const a = P(i, k - 1), b = P(i, k), c = P(i, k + 1); return [0, 1, 2].map(n => b[n] * .5 + (a[n] + c[n]) * .25) as V3 }
  function frames() {
    // Parallel transport from the rump keeps the fur from spinning.
    for (let i = 0; i < TAILS; i++) {
      const line = Array.from({ length: NODES }, (_, k) => soft(i, k))
      let t0 = unit(sub(line[1], line[0])), side: V3 = unit(cross(t0, [.31, .2, .93]))
      if (i % 2) side = [-side[0], -side[1], -side[2]]
      const order = Array.from({ length: TAILS }, (_, b) => b).filter(b => b !== i).sort((p, q) => Math.min(near[i * TAILS + p], near[p * TAILS + i]) - Math.min(near[i * TAILS + q], near[q * TAILS + i])).slice(0, 3)
      for (let c = 0; c < 3; c++) friends[i * 3 + c] = order[c]
      for (let k = 0; k < NODES; k++) {
        const t1 = unit(sub(line[Math.min(SEG, k + 1)], line[Math.max(0, k - 1)]))
        side = unit(turn(between(t0, t1), side)); t0 = t1
        const row = (n: number) => ((i * 4 + n) * NODES + k) * 4, o = (i * NODES + k) * 3
        texture.set([...line[k], radius[k]], row(0))
        texture.set([side[0], side[1], side[2], flare[i]], row(1))
        texture.set([speed[o], speed[o + 1], speed[o + 2], 0], row(2))
        texture.set([...order.map(b => param[(i * TAILS + b) * NODES + k]), 0], row(3))
      }
    }
  }
  return {
    texture, friends, plays, near, touch,
    configure(next: TailSetup) { setup = { ...setup, ...next }; seg = setup.length / SEG; radius.forEach((_, k) => (radius[k] = plume(k / SEG) * setup.full)) },
    get setup() { return setup },
    // `base` holds nine root points and the direction in which they leave the body.
    update(dt: number, base: V3[], direction: V3, options: { energy?: number; lively?: number; force?: V3; hand?: { at: V3; reach: number } | null } = {}) {
      const energy = options.energy ?? 1, lively = options.lively ?? 1
      base.forEach((p, i) => (roots[i] = p)); heading = unit(direction)
      if (!ready) {
        plan(0, lively); x.set(goal); old.set(goal); ready = true
        for (let n = 0; n < 150; n++) solve([0, 0, 0], false)
      }
      spare += Math.min(.05, Math.max(0, dt))
      while (spare >= STEP) {
        spare -= STEP; clock += STEP
        if (Math.round(clock / STEP) % 4 === 0) games(clock, energy)
        plan(clock, lively, options.hand)
        solve(options.force ?? [0, 0, 0], spare < STEP)
      }
      for (let i = 0; i < TAILS; i++) { touch[i] *= Math.exp(-dt * 1.3); flare[i] += (touch[i] - flare[i]) * (1 - Math.exp(-dt * 7)) }
      frames()
    },
    // Greatest overlap of the firm inner halves, for the tests.
    clash() {
      let worst = 0
      for (let a = 0; a < TAILS; a++) for (let b = 0; b < TAILS; b++) if (a !== b) for (let k = 6; k < NODES; k++) { const p = P(a, k), d = field(p[0], p[1], p[2], b, 5) + hit.r; worst = Math.max(worst, (radius[k] + hit.r) * .46 - d) }
      return worst
    },
    // Distance from any point to the fur of the nearest tail, a little coarser.
    distance(p: V3) {
      let best = 99
      for (let b = 0; b < TAILS; b++) for (let k = 1; k < SEG - 1; k += 3) {
        const o = (b * NODES + k) * 3, e = (b * NODES + Math.min(SEG, k + 3)) * 3, dx = x[e] - x[o], dy = x[e + 1] - x[o + 1], dz = x[e + 2] - x[o + 2]
        let t = ((p[0] - x[o]) * dx + (p[1] - x[o + 1]) * dy + (p[2] - x[o + 2]) * dz) / (dx * dx + dy * dy + dz * dz + 1e-6)
        t = t < 0 ? 0 : t > 1 ? 1 : t
        const d = Math.hypot(p[0] - x[o] - dx * t, p[1] - x[o + 1] - dy * t, p[2] - x[o + 2] - dz * t) - radius[Math.min(SEG, k + Math.round(3 * t))] * .8
        if (d < best) best = d
      }
      return best
    },
    // What each tail feels right now: nearest places on the others, for drawing.
    contacts(within: number) {
      const list: { from: V3; to: V3; gap: number }[] = []
      for (let a = 0; a < TAILS; a++) for (let b = a + 1; b < TAILS; b++) for (let k = 5; k < NODES; k++) {
        const p = P(a, k), d = field(p[0], p[1], p[2], b, 3) - radius[k]
        if (d < within) list.push({ from: p, to: add([p[0], p[1], p[2]], hit.n as V3, -(hit.d + hit.r)), gap: d })
      }
      return list
    },
    node: P, startRipple() { ripple = clock; rippleSide = random() < .5 ? 1 : -1 },
    start(kind: Play['kind'], a: number, b: number, time = 4) { plays.push({ kind, a, b, start: clock, time, seed: random() }) },
  }
}
export type Tails = ReturnType<typeof createTails>
// Where the tails leave the body, in the rest pose: a small arc on the rump.
export const roots: V3[] = Array.from({ length: TAILS }, (_, i) => { const a = (i - 4) / 4; return [a * 4.3, 31.6 + (i % 2 ? 1.5 : -.9) - 1.5 * a * a, -21.2 - (i % 2 ? .2 : .9) + 1.6 * a * a] })
export const towards = (a: V3, b: V3): Quat => mul([0, 0, 0, 1], between(unit(a), unit(b)))
