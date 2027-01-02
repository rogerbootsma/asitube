// Skirts, gowns and coat tails as real cloth: points held together by threads, pulled
// down by their weight and kept outside the legs, the hips, the chair and the floor.
import { B, BONES } from './builder.js'
import { CHAIR, apply } from './move.js'

const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const RINGS = [0, 2, 4, 5, 6, 8, 10]
// How far a point stays off the skin. Between two points the cloth runs straight and a leg is round.
const MARGIN = 0.013

// How much time cloth may take. `until`: new clothes fall into place until this moment, then go on in the next picture.
// `easy`: clothes of people who sit quietly are worked out 30 times a second, and rest as soon as nothing moves.
export const pace = { until: 0, easy: false }
export function createCloth(person) {
  if (!person.cloth.length) return null
  const { V, W, F, body, P } = person, index = new Map(), rest = [], pinned = [], bones = []
  const id = (v) => { let i = index.get(v); if (i === undefined) { i = rest.length; index.set(v, i); rest.push(V[v]); bones.push(W[v]); pinned.push(0) } return i }
  const links = [], tether = [], follow = [], hold = [], hipY = P[B.hips][1]
  const link = (a, b, stretch, squash) => { const p = rest[a], q = rest[b], l = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (l > 1e-4) links.push([a, b, l, stretch, squash]) }
  for (const sheet of person.cloth) {
    const g = sheet.grid.map((r) => r.map(id)), n = g[0].length, last = g.length - 1
    // held where it lies on the hips; below that it is free
    g.forEach((r, i) => r.forEach((q) => { if (i === 0) pinned[q] = 1; else if (rest[q][1] > hipY + 0.030) pinned[q] = pinned[q] || 2 }))
    const cols = sheet.closed ? n : n - 1
    for (let i = 0; i <= last; i++) for (let j = 0; j < n; j++) {
      const open = (c) => c === sheet.slit && i >= sheet.slitRow
      if (j < cols && !(open(j) && i > sheet.slitRow)) link(g[i][j], g[i][(j + 1) % n], 1, 0.10)
      if (i < last) { link(g[i][j], g[i + 1][j], 1, 0.35); if (j < cols && !open(j)) { link(g[i][j], g[i + 1][(j + 1) % n], 0.45, 0.05); link(g[i][(j + 1) % n], g[i + 1][j], 0.45, 0.05) } }
      if (i + 2 <= last) link(g[i][j], g[i + 2][j], 0, 0.10) // a little stiffness against sharp folds
    }
    for (let j = 0; j < n; j++) { let top = 0; while (top < last && pinned[g[top + 1][j]]) top++; let l = 0; for (let i = top + 1; i <= last; i++) { const p = rest[g[i][j]], q = rest[g[i - 1][j]]; l += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); tether.push([g[i][j], g[top][j], l * 1.03]) } }
    g.forEach((r, i) => r.forEach((q) => (hold[q] = 1 - i / (last + 1))))
    for (const [c, p] of sheet.follow) follow.push([c, id(p), [V[c][0] - V[p][0], V[c][1] - V[p][1], V[c][2] - V[p][2]]])
  }
  const soft = pinned.flatMap((p, i) => (p === 2 ? [i] : [])) // these go with the hips, but a rising thigh may push them out
  const n = rest.length, x = new Float64Array(n * 3), o = new Float64Array(n * 3), goal = new Float64Array(n * 3), L = links.length
  const la = new Int32Array(L), lb = new Int32Array(L), ll = new Float64Array(L), ls = new Float64Array(L), lq = new Float64Array(L); links.forEach(([a, b, l, s, q], i) => { la[i] = a; lb[i] = b; ll[i] = l; ls[i] = s; lq[i] = q })
  const own = new Map([...index].map(([v, i]) => [v, i])); follow.forEach(([c], k) => own.set(c, n + k))
  // the legs and hips as a chain of round pieces
  const pieces = [], weight = (a, s) => person.legW(a, s)
  const balls = [], ball = (p, w, r) => { balls.push({ p, w, r, at: [0, 0, 0] }); return balls.length - 1 }
  for (const s of ['L', 'R']) { const m = s === 'L' ? 1 : -1, ids = RINGS.map((a) => { const q = body.legs[a]; return ball([q.c[0] * m, q.c[1], q.c[2]], weight(a, s), q.r + MARGIN + (!person.over && a > 1 && a < 9 ? 0.006 : 0)) }); for (let i = 0; i + 1 < ids.length; i++) pieces.push([ids[i], ids[i + 1]]); const ft = body.legs[11]; pieces.push([ids.at(-1), ball([ft.c[0] * m, 0.05, ft.c[2] + 0.02], [B['foot.' + s], B['foot.' + s], 0], ft.r + 0.022)]) ; pieces.push([balls.length - 1, ball([(ft.c[0] + 0.022) * m, 0.036, ft.c[2] + 0.17], [B['foot.' + s], B['foot.' + s], 0], 0.060)]) }
  for (const q of body.pelvis) pieces.push([ball([q.x, q.y, q.z], [B.hips, B.hips, 0], q.r + MARGIN), ball([-q.x, q.y, q.z], [B.hips, B.hips, 0], q.r + MARGIN)])
  if (person.over) for (const q of balls) q.r += person.over // over trousers
  const NP = pieces.length, seg = new Float64Array(NP * 13)
  const reach = person.cloth[0].grid.length, support = clamp(0.010 + 0.05 * (person.support ?? 0.3), 0, 0.05)
  let fresh = true, still = 0, clock = 0, careful = false, settle = 0, settling = 0
  const place = (world, w, v, out, at) => { const a = apply(world[w[0]], v), t = w[2]; if (t > 0 && w[1] !== w[0]) { const b = apply(world[w[1]], v); out[at] = a[0] + (b[0] - a[0]) * t; out[at + 1] = a[1] + (b[1] - a[1]) * t; out[at + 2] = a[2] + (b[2] - a[2]) * t } else { out[at] = a[0]; out[at + 1] = a[1]; out[at + 2] = a[2] } }
  const HIPS = [B.hips, B.hips, 0]
  const seat = { on: 0, x: 0, y: 0, z: 0, floor: 0 }

  const hang = [0, 0, 0]
  function legs(world, k = 1) {
    for (const q of balls) { place(world, q.w, q.p, q.at, 0); if (k < 1) { place(world, HIPS, q.p, hang, 0); for (let c = 0; c < 3; c++) q.at[c] = hang[c] + (q.at[c] - hang[c]) * k } }
    for (let i = 0; i < NP; i++) { const a = balls[pieces[i][0]], b = balls[pieces[i][1]], k = i * 13, R = Math.max(a.r, b.r); seg[k + 9] = Math.min(a.at[1], b.at[1]) - R; seg[k + 10] = Math.max(a.at[1], b.at[1]) + R; seg[k + 11] = Math.min(a.at[0], b.at[0]) - R; seg[k + 12] = Math.max(a.at[0], b.at[0]) + R; seg[k] = a.at[0]; seg[k + 1] = a.at[1]; seg[k + 2] = a.at[2]; seg[k + 3] = b.at[0] - a.at[0]; seg[k + 4] = b.at[1] - a.at[1]; seg[k + 5] = b.at[2] - a.at[2]; seg[k + 6] = 1 / (seg[k + 3] ** 2 + seg[k + 4] ** 2 + seg[k + 5] ** 2 + 1e-9); seg[k + 7] = a.r; seg[k + 8] = b.r }
  }
  // hands and forearms that rest on the lap press the cloth down instead of sinking into it
  const presses = []; for (const s of ['L', 'R']) { const e = P[B['forearm.' + s]], w = P[B['hand.' + s]], m = P[B['middle1.' + s]], one = (a, n) => [B[n + '.' + s], B[n + '.' + s], 0], tip = [0, 1, 2].map((k) => w[k] + (m[k] - w[k]) * 2.1); presses.push({ a: e, b: w, wa: one(0, 'forearm'), wb: one(0, 'forearm'), r: 0.066 }, { a: w, b: tip, wa: one(0, 'hand'), wb: one(0, 'hand'), r: 0.056 }) }
  const pr = new Float64Array(presses.length * 8), spot = [0, 0, 0]; let lying = 0
  function arms(world, sat) { lying = sat > 0.6 ? presses.length : 0; for (let k = 0; k < lying; k++) { const q = presses[k], i = k * 8; place(world, q.wa, q.a, spot, 0); pr[i] = spot[0]; pr[i + 1] = spot[1]; pr[i + 2] = spot[2]; place(world, q.wb, q.b, spot, 0); pr[i + 3] = spot[0] - pr[i]; pr[i + 4] = spot[1] - pr[i + 1]; pr[i + 5] = spot[2] - pr[i + 2]; pr[i + 6] = 1 / (pr[i + 3] ** 2 + pr[i + 5] ** 2 + 1e-6); pr[i + 7] = q.r } }
  function press(k) { for (let q = 0; q < lying; q++) { const i = q * 8, dx = x[k] - pr[i], dz = x[k + 2] - pr[i + 2]; let t = (dx * pr[i + 3] + dz * pr[i + 5]) * pr[i + 6]; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = dx - pr[i + 3] * t, ez = dz - pr[i + 5] * t, d2 = ex * ex + ez * ez, r = pr[i + 7]; if (d2 > r * r) continue; const y = pr[i + 1] + pr[i + 4] * t, low = y - 0.024; if (x[k + 1] > low && x[k + 1] < y + 0.22) { x[k + 1] = low; o[k + 1] = Math.max(o[k + 1], low) } } }
  function outside(i, grip) { // pushes a point out of whatever it is in
    const k = i * 3; if (lying && pinned[i] !== 1) press(k); let px = x[k], py = x[k + 1], pz = x[k + 2], touch = 0
    if (seat.on && seat.push) { spot[0] = px; spot[1] = py; spot[2] = pz; seat.push(spot); px = spot[0]; py = spot[1]; pz = spot[2] } // another seat knows its own shape
    else if (seat.on) { // the cushion: up onto it or out in front of it; between the arms; off the back
      const sx = px - seat.x, sy = py - seat.y, f = seat.z - pz // f: forward of the back of the chair
      if (f < CHAIR.edge && sy < CHAIR.top && Math.abs(sx) < 0.36 && sy > 0) { const up = CHAIR.top - sy, fo = CHAIR.edge - f; if (fo < up * 1.2 && fo < 0.16) pz = seat.z - CHAIR.edge; else py = seat.y + CHAIR.top }
      if (sy < CHAIR.arm.top && f < CHAIR.arm.end && Math.abs(sx) > 0.355 && Math.abs(sx) < 0.54) { if (CHAIR.arm.top - sy < Math.abs(sx) - 0.355) py = seat.y + CHAIR.arm.top; else px = seat.x + Math.sign(sx) * 0.355 }
      const bk = CHAIR.back(sy); if (f < bk && sy > 0.3 && sy < 1.1) pz = seat.z - bk
    }
    for (let r = 0, hit = 1; r < 2 && hit; r++) { hit = 0; for (let s = 0; s < NP; s++) {
      const q = s * 13; if (py < seg[q + 9] || py > seg[q + 10] || px < seg[q + 11] || px > seg[q + 12]) continue
      const dx = px - seg[q], dy = py - seg[q + 1], dz = pz - seg[q + 2]; let t = (dx * seg[q + 3] + dy * seg[q + 4] + dz * seg[q + 5]) * seg[q + 6]; t = t < 0 ? 0 : t > 1 ? 1 : t
      const ex = dx - seg[q + 3] * t, ey = dy - seg[q + 4] * t, ez = dz - seg[q + 5] * t, R = seg[q + 7] + (seg[q + 8] - seg[q + 7]) * t, d2 = ex * ex + ey * ey + ez * ez
      if (d2 < R * R) { const d = Math.sqrt(d2) || 1e-5, m = (R - d) / d; px += ex * m; py += ey * m; pz += ez * m; hit = 1; touch = 1 }
    } }
    if (py < seat.floor + 0.012) py = seat.floor + 0.012
    if (touch && grip) { o[k] += (px - o[k]) * 0.6; o[k + 1] += (py - o[k + 1]) * 0.6; o[k + 2] += (pz - o[k + 2]) * 0.6 } // cloth rubs on the leg and stays where it lies
    x[k] = px; x[k + 1] = py; x[k + 2] = pz
  }
  // the middle of every thread as well, so that no knee slips through between two points
  function threads() {
    for (let i = 0; i < L; i++) {
      if (ls[i] !== 1) continue
      const a = la[i] * 3, b = lb[i] * 3, px = (x[a] + x[b]) * 0.5, py = (x[a + 1] + x[b + 1]) * 0.5, pz = (x[a + 2] + x[b + 2]) * 0.5
      for (let s = 0; s < NP; s++) {
        const q = s * 13; if (py < seg[q + 9] || py > seg[q + 10] || px < seg[q + 11] || px > seg[q + 12]) continue
        const dx = px - seg[q], dy = py - seg[q + 1], dz = pz - seg[q + 2]; let t = (dx * seg[q + 3] + dy * seg[q + 4] + dz * seg[q + 5]) * seg[q + 6]; t = t < 0 ? 0 : t > 1 ? 1 : t
        const ex = dx - seg[q + 3] * t, ey = dy - seg[q + 4] * t, ez = dz - seg[q + 5] * t, R = seg[q + 7] + (seg[q + 8] - seg[q + 7]) * t - 0.003, d2 = ex * ex + ey * ey + ez * ez
        if (d2 < R * R) { const d = Math.sqrt(d2) || 1e-5, wa = pinned[la[i]] ? 0 : 1, wb = pinned[lb[i]] ? 0 : 1, m = ((R - d) / d) * (wa + wb === 1 ? 1.6 : 1); if (wa) { x[a] += ex * m; x[a + 1] += ey * m; x[a + 2] += ez * m } if (wb) { x[b] += ex * m; x[b + 1] += ey * m; x[b + 2] += ez * m } }
      }
    }
  }
  function step(h, sat) {
    const drag = 0.972, g = 9.8 * h * h, sup = support * (1 - sat)
    for (let i = 0; i < n; i++) {
      const k = i * 3
      if (pinned[i]) { o[k] = x[k]; o[k + 1] = x[k + 1]; o[k + 2] = x[k + 2]; continue }
      for (let c = 0; c < 3; c++) { const v = clamp((x[k + c] - o[k + c]) * drag, -0.045, 0.045); o[k + c] = x[k + c]; x[k + c] += v - (c === 1 ? g : 0) }
      if (sup > 0) { const s = sup * (0.25 + hold[i]); x[k] += (goal[k] - x[k]) * s; x[k + 1] += (goal[k + 1] - x[k + 1]) * s * 0.5; x[k + 2] += (goal[k + 2] - x[k + 2]) * s }
    }
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < L; i++) {
        const a = la[i], b = lb[i], p = a * 3, q = b * 3, dx = x[q] - x[p], dy = x[q + 1] - x[p + 1], dz = x[q + 2] - x[p + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, e = d - ll[i], s = e > 0 ? ls[i] : lq[i]
        if (!s) continue
        const wa = pinned[a] ? 0 : 1, wb = pinned[b] ? 0 : 1, w = wa + wb; if (!w) continue
        const m = (e / d / w) * s; if (wa) { x[p] += dx * m; x[p + 1] += dy * m; x[p + 2] += dz * m } if (wb) { x[q] -= dx * m; x[q + 1] -= dy * m; x[q + 2] -= dz * m }
      }
      if (it > 1) for (const [i, t, l] of tether) { const k = i * 3, q = t * 3, dx = x[k] - x[q], dy = x[k + 1] - x[q + 1], dz = x[k + 2] - x[q + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d > l) { const m = l / d; x[k] = x[q] + dx * m; x[k + 1] = x[q + 1] + dy * m; x[k + 2] = x[q + 2] + dz * m } }
      if (it === 2 || careful) threads()
      if (it === 0 && soft.length) for (const i of soft) outside(i, false)
      if (it === 1 || it === 3 || careful) for (let i = 0; i < n; i++) if (!pinned[i]) outside(i, it === 3)
    }
  }
  // moves on by dt. `sat` 0 standing .. 1 seated; `chair` the place it belongs to, if one is near
  function update(world, dt, sat, floor, chair, wholly = false) {
    arms(world, fresh || settling ? 0 : sat)
    seat.on = chair ? 1 : 0; if (chair) { seat.x = chair.x; seat.y = chair.y; seat.z = chair.z; seat.push = chair.push } seat.floor = floor
    const before = fresh ? 0 : 1, easy = pace.easy && sat >= 1 && !settling, steps = fresh ? 1 : easy ? clamp(Math.round(dt * 30), 1, 2) : clamp(Math.round(dt * 60), 1, 4)
    if (before) { let m = 0; const a = goal[0], b = goal[1], c = goal[2], t = balls[3].at, u = balls[3 + RINGS.length + 2].at, k0 = t[0] + t[1] + t[2] + u[0] + u[1] + u[2]; target(world); legs(world); m = Math.abs(goal[0] - a) + Math.abs(goal[1] - b) + Math.abs(goal[2] - c) + Math.abs(t[0] + t[1] + t[2] + u[0] + u[1] + u[2] - k0); if (m > 1.2) fresh = true; still = settling ? 0 : m < (easy ? 0.12 * dt : 0.0004) ? still + dt : 0; if (still > (easy ? 1.2 : 2.5) && (clock = (clock + 1) % 6)) return false }
    if (fresh) { // It has just been put on, or its wearer was moved: start from the hanging shape and let it settle.
      // The legs begin straight down and swing to where they really are, so the cloth ends up on top of them.
      target(world); x.set(goal); o.set(goal); fresh = false; settle = settling = sat > 0.05 ? 170 : 70
    }
    if (settling > 0) { // spread over a few pictures, unless all of it is wanted now
      const on = seat.on, until = pace.easy ? pace.until : performance.now() + 5; careful = true
      while (settling > 0 && (wholly || performance.now() < until)) { const i = settle - settling--, k = sat > 0.05 ? Math.min(1, i / 110) : 1; legs(world, k * k * (3 - 2 * k)); seat.on = on && k > 0.75 ? 1 : 0; for (let q = 0; q < n; q++) if (pinned[q]) for (let d = 0; d < 3; d++) x[q * 3 + d] = goal[q * 3 + d]; step(1 / 60, sat * k) }
      seat.on = on; careful = false; legs(world); return true
    }
    const s0 = x.slice(); for (let q = 1; q <= steps; q++) { for (let i = 0; i < n; i++) if (pinned[i]) { const k = i * 3, f = q / steps; for (let c = 0; c < 3; c++) x[k + c] = s0[k + c] + (goal[k + c] - s0[k + c]) * f } step(dt / steps, sat) }
    return true
  }
  function target(world) { for (let i = 0; i < n; i++) place(world, pinned[i] ? bones[i] : HIPS, rest[i], goal, i * 3) }
  // where a corner of the mesh is now
  function write(array, corners, world) {
    const h = world[B.hips]
    for (let c = 0; c < corners.length; c++) { const i = corners[c]; if (i < n) { array[c * 3] = x[i * 3]; array[c * 3 + 1] = x[i * 3 + 1]; array[c * 3 + 2] = x[i * 3 + 2] } else { const [, p, d] = follow[i - n]; array[c * 3] = x[p * 3] + h[0] * d[0] + h[1] * d[1] + h[2] * d[2]; array[c * 3 + 1] = x[p * 3 + 1] + h[4] * d[0] + h[5] * d[1] + h[6] * d[2]; array[c * 3 + 2] = x[p * 3 + 2] + h[8] * d[0] + h[9] * d[1] + h[10] * d[2] } }
  }
  return { update, write, own, get ready() { return !fresh && !settling }, reset: () => (fresh = true), points: n, links: L, x, index }
}
// Which faces of a person are cloth.
export const isCloth = (own, f) => own && f.every((v) => own.has(v))
