import * as THREE from 'three'
import { lightGLSL, steplight, withDistance } from './light'
import { aisle, ceiling, columns, cornice as ledge, door, downGrid, downlights, floorAt, lampAt, lens, room, screen, seat, stage, stair, steps, tier, topAt } from './plan'
import { createDrape, createSheets, drawPile, pileGLSL, sheetGLSL } from './cloth'
import { drawLabels } from './fittings'
import { woodGLSL } from './wood'

const n4 = (v: number) => v.toFixed(4)

// The room around the seats: floor, stairs, stage, curtains, columns, lamps.
// Things that repeat are drawn as instances of one model.
export const M = { carpet: 0, ceiling: 1, wall: 2, wood: 3, brass: 4, black: 5, stairs: 6, globe: 7, lens: 8, disc: 9, film: 10, trim: 11, glass: 12, platform: 13, cove: 15 }

export class Build {
  p: number[] = []; n: number[] = []; m: number[] = []; i: number[] = []
  get count() { return this.p.length / 3 }
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: number, faces = 'xXyYzZ') {
    const lo = [Math.min(x0, x1), y0, z0], hi = [Math.max(x0, x1), y1, z1]
    for (const f of faces) {
      const a = 'xyz'.indexOf(f.toLowerCase()), up = f < 'a', b = (a + 1) % 3, c = (a + 2) % 3, s = this.count
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const q = [0, 0, 0]; q[a] = up ? hi[a] : lo[a]; q[b] = u ? hi[b] : lo[b]; q[c] = v ? hi[c] : lo[c]
        const n = [0, 0, 0]; n[a] = up ? 1 : -1
        this.p.push(...q); this.n.push(...n); this.m.push(mat)
      }
      this.i.push(...(up ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((k) => s + k))
    }
    return this
  }
  // A profile swept along a path in plan. `path`: x, z, and the way out.
  sweep(path: number[][], profile: number[][], mat: (k: number) => number, closed = false) {
    for (let k = 0; k + 1 < profile.length; k++) {
      const [o0, y0] = profile[k], [o1, y1] = profile[k + 1], l = Math.hypot(o1 - o0, y1 - y0) || 1, no = (y1 - y0) / l, ny = -(o1 - o0) / l
      const s = this.count, N = path.length
      for (const [x, z, nx, nz, k2 = 1] of path) for (const [o, y] of [[o0, y0], [o1, y1]]) {
        this.p.push(x + nx * o * k2, y, z + nz * o * k2); const m = Math.hypot(nx, nz); this.n.push((nx / m) * no, ny, (nz / m) * no); this.m.push(mat(k))
      }
      for (let i = 0; i + 1 < N + (closed ? 1 : 0); i++) { const a = s + 2 * (i % N), b = s + 2 * ((i + 1) % N); this.i.push(a, a + 1, b, b, a + 1, b + 1) }
    }
    return this
  }
  // Turned shapes. `profile`: radius, height along the axis.
  lathe(at: number[], axis: number[], profile: number[][], mat: number, n = 36) {
    const w = new THREE.Vector3(...axis).normalize(), u = new THREE.Vector3(Math.abs(w.y) > 0.9 ? 1 : 0, Math.abs(w.y) > 0.9 ? 0 : 1, 0).cross(w).normalize(), v = w.clone().cross(u), s = this.count, L = profile.length
    for (let k = 0; k < L; k++) {
      const a = profile[Math.max(0, k - 1)], b = profile[Math.min(L - 1, k + 1)], dr = b[0] - a[0], dh = b[1] - a[1], l = Math.hypot(dr, dh) || 1
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * Math.PI * 2, c = Math.cos(t), d = Math.sin(t), [r, h] = profile[k]
        for (const [j, e] of ['x', 'y', 'z'].entries()) { const f = e as 'x'; this.p.push(at[j] + (u[f] * c + v[f] * d) * r + w[f] * h); this.n.push((u[f] * c + v[f] * d) * (dh / l) - w[f] * (dr / l)) }
        this.m.push(mat)
      }
    }
    for (let k = 0; k + 1 < L; k++) for (let i = 0; i < n; i++) { const a = s + k * (n + 1) + i, b = a + n + 1; this.i.push(a, a + 1, b, b, a + 1, b + 1) }
    return this
  }
  tube(path: number[][], r: number, mat: number, n = 14) {
    const s = this.count, pts = path.map((p) => new THREE.Vector3(...p))
    for (let k = 0; k < pts.length; k++) {
      const d = pts[Math.min(k + 1, pts.length - 1)].clone().sub(pts[Math.max(0, k - 1)]).normalize(), u = new THREE.Vector3(0, 0, 1), v = d.clone().cross(u)
      for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, q = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)); this.n.push(q.x, q.y, q.z); q.multiplyScalar(r).add(pts[k]); this.p.push(q.x, q.y, q.z); this.m.push(mat) }
    }
    for (let k = 0; k + 1 < pts.length; k++) for (let i = 0; i < n; i++) { const a = s + k * (n + 1) + i, b = a + n + 1; this.i.push(a, b, a + 1, b, b + 1, a + 1) }
    return this
  }
  done() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('mat', new THREE.Float32BufferAttribute(this.m, 1)); g.setIndex(this.i)
    return g
  }
}

function shell() {
  const b = new Build(), W = room.wall + 0.2, F = room.front, B = room.back, a0 = aisle.from, a1 = aisle.to
  b.box(-W, 0, F, W, 0, tier.first + tier.pitch, M.carpet, 'Y')
  // The ceiling, one field for every height, and the risers between them.
  const at = [F, ...columns.slice(1, 4).map((z) => z - ceiling.half), B]
  for (let k = 0; k < 4; k++) {
    const y = topAt((at[k] + at[k + 1]) / 2)
    b.box(-W, y, at[k], W, y + 0.1, at[k + 1], M.ceiling, 'y')
    // Plaster: a moulded frame round every lamp, and a rosette it sits in.
    for (const [x, z] of downlights) if (z > at[k] && z < at[k + 1]) {
      ceilingFrame(b, x, z, y, 1.78, 1.40)
      b.lathe([x, y, z], [0, -1, 0], [[0.40, 0], [0.40, 0.010], [0.385, 0.018], [0.365, 0.016], [0.355, 0.007], [0.30, 0.007], [0.285, 0.014], [0.25, 0.030], [0.215, 0.034], [0.195, 0.028], [0.188, 0.014], [0.17, 0.012], [0.15, 0.012]], M.ceiling, 48)
    }
    if (k) b.box(-W, y + 0.06, at[k] - 0.005, W, y + ceiling.drop, at[k] + 0.1, M.ceiling, 'z')
  }
  b.box(-W, 0, F - 0.1, W, room.top, F, M.wall, 'Z')
  // The back wall, with the window of the projection room.
  const T = topAt(B), wy0 = lens.y - 0.2, wy1 = lens.y + 0.2, wx = 0.82
  for (const s of [-1, 1]) { const L = door.x - door.half, R = door.x + door.half, H = floorAt(B) + door.high; b.box(s * wx, 0, B, s * L, T, B + 0.1, M.wall, 'z').box(s * L, H, B, s * R, T, B + 0.1, M.wall, 'z').box(s * L, 0, B, s * R, floorAt(B), B + 0.1, M.wall, 'z').box(s * R, 0, B, s * W, T, B + 0.1, M.wall, 'z') }
  b.box(-wx, 0, B, wx, wy0, B + 0.1, M.wall, 'z').box(-wx, wy1, B, wx, T, B + 0.1, M.wall, 'z')
  b.box(-wx, wy0, B, wx, wy1, B + 0.5, M.black, 'Z')
  for (const [x0, y0, x1, y1] of [[-wx - 0.05, wy0 - 0.05, wx + 0.05, wy0], [-wx - 0.05, wy1, wx + 0.05, wy1 + 0.05], [-wx - 0.05, wy0, -wx, wy1], [wx, wy0, wx + 0.05, wy1]]) b.box(x0, y0, B - 0.03, x1, y1, B, M.wood)
  b.box(-0.17, lens.y - 0.12, B + 0.1, 0.17, lens.y + 0.12, B + 0.4, M.black, 'xXyYz')
  b.lathe([0, lens.y, B + 0.12], [0, 0, -1], [[0.115, 0], [0.115, 0.06], [0.106, 0.07], [0.096, 0.06], [0.09, 0.035]], M.trim)
  b.lathe([0, lens.y, B + 0.08], [0, 0, -1], [[0.092, 0], [0.07, 0.014], [0.035, 0.024], [0, 0.027]], M.lens)
  // Tiers under the seats and the stairs in the aisles
  for (let r = 1; r < tier.rows; r++) {
    const y = tier.rise * r, z = tier.first + tier.pitch * r, z1 = r === tier.rows - 1 ? B : z + tier.pitch
    b.box(-a0, y - tier.rise, z, a0, y, z1, M.carpet, 'xXYz')
    for (const s of [-1, 1]) b.box(s * a1, y - tier.rise, z, s * W, y, z1, M.carpet, 'xXYz')
  }
  for (const s of [-1, 1]) for (const [k, q] of steps.entries()) b.box(s * a0, q.y - stair.high, q.z, s * a1, q.y, k === steps.length - 1 ? B : q.z + stair.deep, M.carpet, 'Yz')
  for (const s of [-1, 1]) for (const [k, q] of steps.entries()) if (k % 3 < 2) for (const x of [a0, a1]) b.box(s * x - 0.004, 0, q.z, s * x + 0.004, q.y, q.z + stair.deep, M.carpet, 'xX')
  return b.done()
}
// A rectangular moulding on the ceiling, with a brass bead on its inner side.
function ceilingFrame(b: Build, x: number, z: number, y: number, hx: number, hz: number) {
  const p = [[0, 0], [0, -0.012], [-0.012, -0.030], [-0.030, -0.036], [-0.046, -0.030], [-0.056, -0.016], [-0.072, -0.013], [-0.076, -0.020], [-0.084, -0.020], [-0.088, -0.012], [-0.10, -0.010], [-0.104, 0]]
  p.slice(1).forEach((q, k) => {
    const o = p[k], l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, no = -(q[1] - o[1]) / l, ny = (q[0] - o[0]) / l
    for (const [ux, uz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const s = b.count
      for (const e of [-1, 1]) for (const [d, h] of [o, q]) { const a = hx + d, c = hz + d; b.p.push(x + (ux ? ux * a : e * a), y + h, z + (uz ? uz * c : e * c)); b.n.push(ux * no, ny, uz * no); b.m.push(k >= 6 && k <= 8 ? M.trim : M.ceiling) }
      b.i.push(s, s + 1, s + 2, s + 2, s + 1, s + 3)
    }
  })
}
function stageModel() {
  // A low platform with round ends and a polished wooden rim, and one broad
  // step up to it in the middle.
  const b = new Build()
  platform(b, stage.half, room.front, stage.front, 1.25, stage.high)
  platform(b, 1.5, stage.front - 0.02, stage.front + 0.42, 0.34, stage.high / 2)
  // The front is panelled: raised frames with a brass line inside.
  const n = 8, wide = 7.8 / n
  for (let i = 0; i < n; i++) {
    const x0 = -3.9 + i * wide + 0.05, x1 = x0 + wide - 0.10, y0 = 0.086, y1 = stage.high - 0.122, z = stage.front, t = 0.012
    if (Math.abs((x0 + x1) / 2) < 1.6) continue // behind the step
    for (const [w, d, m] of [[0, t, M.wood], [t + 0.006, 0.004, M.brass]] as const) {
      const a = x0 + w, c = x1 - w, e = y0 + w, f = y1 - w, k = m === M.brass ? 0.003 : t
      b.box(a, e, z, c, e + k, z + d, m).box(a, f - k, z, c, f, z + d, m).box(a, e + k, z, a + k, f - k, z + d, m).box(c - k, e + k, z, c, f - k, z + d, m)
    }
  }
  return b.done()
}
function platform(b: Build, X: number, back: number, Z: number, r: number, h: number) {
  const path: number[][] = []
  path.push([X, back, 1, 0])
  for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI / 2; path.push([X - r + r * Math.cos(a), Z - r + r * Math.sin(a), Math.cos(a), Math.sin(a)]) }
  for (let i = 0; i <= 24; i++) { const a = Math.PI / 2 + (i / 24) * Math.PI / 2; path.push([-X + r + r * Math.cos(a), Z - r + r * Math.sin(a), Math.cos(a), Math.sin(a)]) }
  path.push([-X, back, -1, 0])
  b.sweep(path, [[-0.02, 0], [0.015, 0], [0.015, 0.05], [0.0, 0.065], [0, h - 0.10], [0.012, h - 0.09], [0.04, h - 0.075], [0.055, h - 0.045], [0.055, h - 0.02], [0.045, h - 0.005], [0.028, h], [-0.09, h], [-0.10, h - 0.004]], () => M.wood)
  const s = b.count
  b.p.push(0, h - 0.004, (back + Z) / 2); b.n.push(0, 1, 0); b.m.push(M.platform)
  for (const [x, z, nx, nz] of path) { b.p.push(x - nx * 0.1, h - 0.004, z - nz * 0.1); b.n.push(0, 1, 0); b.m.push(M.platform) }
  for (let i = 1; i < path.length; i++) b.i.push(s, s + i + 1, s + i)
  b.i.push(s, s + 1, s + path.length) // and the straight back edge
  // A brass line let into the rim
  b.sweep(path, [[-0.030, h + 0.0004], [-0.036, h + 0.0004]], () => M.brass)
}
// A moulding from arcs and straights: [out, up] pairs. 'c' curves inwards, 'o' outwards.
function profileOf(steps: (string | number)[][]) {
  const p: number[][] = []
  for (const [kind, x, y] of steps as [string, number, number][]) {
    const l = p[p.length - 1]
    if (kind === 'l' || !l) p.push([x, y])
    else for (let i = 1; i <= 7; i++) { const a = (i / 7) * Math.PI / 2, s = Math.sin(a), c = 1 - Math.cos(a); p.push(kind === 'c' ? [l[0] + (x - l[0]) * c, l[1] + (y - l[1]) * s] : [l[0] + (x - l[0]) * s, l[1] + (y - l[1]) * c]) }
  }
  return p
}
// Smooth normals along a profile, but sharp corners stay sharp.
function edges(p: number[][]) {
  const n = p.slice(1).map((q, i) => { const dx = q[0] - p[i][0], dy = q[1] - p[i][1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l] })
  const soft = (a: number[], b?: number[]) => { if (!b || a[0] * b[0] + a[1] * b[1] < 0.8) return a; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l] }
  return n.map((q, i) => [soft(q, n[i - 1]), soft(q, n[i + 1])])
}
function column(H: number) {
  // Origin at the wall, facing +X. Turned round for the other side.
  const b = new Build(), w = 0.27, d = 0.4
  const quad = (p: number[][], n: number[][], mat: number) => { const s = b.count; p.forEach((q, i) => { b.p.push(...q); b.n.push(...n[i]); b.m.push(mat) }); b.i.push(s, s + 1, s + 2, s + 2, s + 1, s + 3) }
  // Mouldings that run round the three free sides: foot, waist, head.
  const round = (profile: number[][], mat: number) => {
    const n = edges(profile)
    for (const [p, q, ox, oz] of [[[0, -w], [d, -w], 0, -1], [[d, -w], [d, w], 1, 0], [[d, w], [0, w], 0, 1]] as [number[], number[], number, number][])
      n.forEach(([n0, n1], k) => {
        const pts: number[][] = [], ns: number[][] = []
        for (const c of [p, q]) for (const [e, m] of [[profile[k], n0], [profile[k + 1], n1]]) { pts.push([c[0] + (c[0] ? e[0] : 0), e[1], c[1] + Math.sign(c[1]) * e[0]]); ns.push([ox * m[0], m[1], oz * m[0]]) }
        quad(pts, ns, mat)
      })
  }
  round(profileOf([['l', 0.05, 0], ['l', 0.05, 0.24], ['l', 0.044, 0.25], ['c', 0.016, 0.3], ['l', 0.016, 0.31], ['l', 0, 0.316]]), M.wood)
  round(profileOf([['l', 0, 0.316], ['l', 0.012, 0.318], ['o', 0.018, 0.326], ['l', 0.012, 0.334], ['l', 0, 0.336]]), M.brass)
  const neck = H - 0.86
  round(profileOf([['l', 0, neck], ['l', 0.012, neck + 0.002], ['o', 0.02, neck + 0.012], ['l', 0.012, neck + 0.022], ['l', 0, neck + 0.024]]), M.brass)
  round([[0, neck + 0.024], [0, neck + 0.2]], M.wood)
  round(profileOf([['l', 0, neck + 0.2], ['l', 0.014, neck + 0.202], ['l', 0.014, neck + 0.216], ['c', 0.058, neck + 0.3], ['l', 0.066, neck + 0.3], ['l', 0.066, neck + 0.318], ['o', 0.112, neck + 0.385], ['l', 0.112, neck + 0.4], ['l', 0.122, neck + 0.402], ['l', 0.122, neck + 0.5]]), M.wood)
  round(profileOf([['l', 0.122, neck + 0.5], ['l', 0.128, neck + 0.502], ['o', 0.134, neck + 0.51], ['l', 0.128, neck + 0.518], ['l', 0.122, neck + 0.52]]), M.brass)
  round(profileOf([['l', 0.122, neck + 0.52], ['c', 0.165, neck + 0.62], ['l', 0.172, neck + 0.622], ['l', 0.172, H]]), M.wood)
  // The sides, and the front as a frame round sunken panels.
  const y0 = 0.336, y1 = neck
  for (const s2 of [-1, 1]) quad([[0, y0, s2 * w], [0, y1, s2 * w], [d, y0, s2 * w], [d, y1, s2 * w]], Array(4).fill([0, 0, s2]), M.wood)
  const stile = 0.062, panels = [[y0 + 0.07, 1.58], [1.72, y1 - 0.66], [y1 - 0.52, y1 - 0.07]], face = [1, 0, 0]
  const flat = (a: number, b2: number, z0: number, z1: number) => quad([[d, a, z0], [d, b2, z0], [d, a, z1], [d, b2, z1]], Array(4).fill(face), M.wood)
  flat(y0, y1, -w, -w + stile); flat(y0, y1, w - stile, w)
  flat(y0, panels[0][0], -w + stile, w - stile); for (let i = 1; i < panels.length; i++) flat(panels[i - 1][1], panels[i][0], -w + stile, w - stile); flat(panels[2][1], y1, -w + stile, w - stile)
  // Steps into the panel: how far in from the frame, how deep, and of what.
  const cut = [[0, 0], [0.003, 0.004], [0.007, 0.006], [0.011, 0.004], [0.014, -0.002], [0.017, -0.012], [0.022, -0.019], [0.028, -0.022], [0.034, -0.022], [0.034, -0.0195], [0.040, -0.0195], [0.040, -0.022], [0.056, -0.022], [0.066, -0.019], [0.082, -0.012], [0.086, -0.0085]]
  const brassAt = new Set([8, 9, 10]), n = edges(cut)
  for (const [a, c] of panels) {
    n.forEach(([m0, m1], k) => {
      const [i0, h0] = cut[k], [i1, h1] = cut[k + 1], z = w - stile, mat = brassAt.has(k) ? M.brass : M.wood
      const ring = (i: number) => [[a + i, -z + i], [c - i, -z + i], [c - i, z - i], [a + i, z - i]]
      const A = ring(i0), B2 = ring(i1), way = [[0, -1], [1, 0], [0, 1], [-1, 0]]
      for (let e = 0; e < 4; e++) {
        const f = (e + 1) % 4, [uy, uz] = way[e]
        const N0 = [Math.abs(m0[1]), m0[0] * uy, m0[0] * uz], N1 = [Math.abs(m1[1]), m1[0] * uy, m1[0] * uz]
        quad([[d + h0, ...A[e]], [d + h0, ...A[f]], [d + h1, ...B2[e]], [d + h1, ...B2[f]]], [N0, N0, N1, N1], mat)
      }
    })
    const [i, h] = cut[cut.length - 1], z = w - stile - i
    quad([[d + h, a + i, -z], [d + h, c - i, -z], [d + h, a + i, z], [d + h, c - i, z]], Array(4).fill(face), M.wood)
  }
  return b.done()
}
// The crown moulding: out from the wall, up to the ceiling at T.
const crown = (y: number, T: number) => profileOf([['l', 0.27, y + 0.16], ['l', 0.27, y], ['l', 0.285, y], ['o', 0.3, y + 0.012], ['l', 0.3, y + 0.04], ['l', 0.306, y + 0.042], ['c', 0.36, y + 0.15], ['l', 0.368, y + 0.152], ['l', 0.368, y + 0.17], ['o', 0.43, y + 0.26], ['l', 0.43, y + 0.29], ['l', 0.44, y + 0.292], ['l', 0.44, T]])
// A cornice over the curtains. Behind it hides a strip of light that washes
// down the folds.
function cornice() {
  const b = new Build(), low = room.top - ledge.y
  const run = (z0: number, z1: number, T: number) => {
    const y = T - low, p = crown(y, T), n = edges(p)
    for (const s2 of [-1, 1]) {
      n.forEach(([a, c], k) => {
        const s = b.count
        for (const z of [z0, z1]) for (const [e, m] of [[p[k], a], [p[k + 1], c]]) { b.p.push(s2 * (6.7 - e[0]), e[1], z); b.n.push(-s2 * m[0], m[1], 0); b.m.push(M.wood) }
        b.i.push(s, s + 1, s + 2, s + 2, s + 1, s + 3)
      })
      b.box(s2 * 6.424, y + 0.02, z0, s2 * 6.415, y + 0.034, z1, M.cove, 'xXy')
      b.box(s2 * 6.4, y + 0.052, z0, s2 * 6.392, y + 0.06, z1, M.brass, 'xXyY')
    }
  }
  const at = [room.front, ...columns.slice(1, 4).map((z) => z - ceiling.half), room.back]
  for (let k = 0; k < 4; k++) run(at[k], at[k + 1], topAt((at[k] + at[k + 1]) / 2))
  // A profile laid across the room from wall to wall. Points: depth, height.
  const across = (p: number[][], mat: (k: number) => number) => edges(p).forEach(([a, c], k) => {
    const s = b.count
    for (const x of [-6.8, 6.8]) for (const [e, m] of [[p[k], a], [p[k + 1], c]]) { b.p.push(x, e[1], e[0]); b.n.push(0, m[1], m[0]); b.m.push(mat(k)) }
    b.i.push(s, s + 1, s + 2, s + 2, s + 1, s + 3)
  })
  // The back wall gets the same crown, and the same light behind it.
  {
    const T = topAt(room.back), y = T - low, o = room.back + 0.12
    const p = crown(y, T).map(([e, h]) => [o - e, h])
    edges(p).forEach(([a, c], k) => { const s = b.count; for (const x of [-6.8, 6.8]) for (const [e, m] of [[p[k], a], [p[k + 1], c]]) { b.p.push(x, e[1], e[0]); b.n.push(0, -m[1], -m[0]); b.m.push(M.wood) } b.i.push(s, s + 1, s + 2, s + 2, s + 1, s + 3) })
    b.box(-6.6, y + 0.02, o - 0.276, 6.6, y + 0.034, o - 0.285, M.cove, 'zZy').box(-6.6, y + 0.052, o - 0.3, 6.6, y + 0.06, o - 0.308, M.brass, 'zZyY')
  }
  // A beam rests on every pair of columns, with their sunken panel and brass
  // line on its underside. Where the ceiling steps, its front carries a lip.
  for (const [i, z] of columns.entries()) {
    const L = topAt(z), u = L - ceiling.sill, w = ceiling.half, step = i > 0 && i < 4
    const half = [[w, u], [w - 0.062, u], [w - 0.065, u + 0.004], [w - 0.073, u - 0.002], [w - 0.079, u + 0.012], [w - 0.09, u + 0.022], [w - 0.096, u + 0.0195], [w - 0.104, u + 0.0195], [w - 0.106, u + 0.022]]
    const side = [[w + 0.05, L], [w + 0.05, u + 0.075], [w + 0.042, u + 0.07], ...[1, 2, 3, 4, 5].map((k) => { const a = (k / 5) * Math.PI / 2; return [w + 0.042 - 0.042 * Math.sin(a), u + 0.07 - 0.045 * (1 - Math.cos(a))] })]
    const lip = [[w - 0.004, L + 0.06], [w + 0.13, L + 0.06], [w + 0.13, L + 0.2], [w + 0.15, L + 0.2], [w + 0.156, L + 0.194], [w + 0.156, L + 0.18], [w + 0.15, L + 0.174], [w + 0.15, L + 0.12], ...[1, 2, 3, 4, 5, 6].map((k) => { const a = (k / 6) * Math.PI / 2; return [w + 0.15 - 0.09 * Math.sin(a), L + 0.12 - 0.1 * (1 - Math.cos(a))] }), [w + 0.05, L + 0.02]]
    const front = [...(step ? lip : []), ...side, ...half], back = [...side, ...half].reverse(), brass = new Set([1, 2, 5, 6])
    const p = [...front.map(([e, h]) => [z - e, h]), ...back.map(([e, h]) => [z + e, h])], f = front.length, h0 = f - half.length, g = p.length
    across(p, (k) => (step && k >= 3 && k <= 5 || brass.has(k - h0) || brass.has(g - 2 - k - (side.length)) ? M.brass : M.wood))
    // A pier carries the column on to the higher ceiling. Cornice, lip and beam end on it.
    if (step) for (const s2 of [-1, 1]) b.box(s2 * 6.232, u, z - 0.442, s2 * 6.8, L + ceiling.drop, z + 0.2, M.wood, s2 > 0 ? 'xz' : 'Xz').box(s2 * 6.128, u - 0.012, z - 0.442, s2 * 6.8, u - 0.002, z + 0.442, M.wood, 'Y')
    if (step) b.box(-6.3, L + 0.066, z - w - 0.075, 6.3, L + 0.08, z - w - 0.045, M.cove, 'zZY')
  }
  return b.done()
}
export function sconce() {
  // Origin at the middle of the globe. The wall is towards +X.
  const b = new Build(), r = lampAt.r, wall = 0.16
  const ball: number[][] = []
  for (let i = 0; i <= 26; i++) { const a = -Math.PI / 2 + 0.36 + (i / 26) * (Math.PI - 0.36); ball.push([Math.max(0, r * Math.cos(a)), r * Math.sin(a)]) }
  b.lathe([0, 0, 0], [0, 1, 0], ball, M.globe, 48)
  // Finial, gallery, stem and drop
  b.lathe([0, r - 0.003, 0], [0, 1, 0], [[0.03, 0], [0.031, 0.004], [0.027, 0.008], [0.013, 0.011], [0.008, 0.016], [0.0085, 0.021], [0.012, 0.027], [0.0115, 0.033], [0.006, 0.039], [0, 0.041]], M.brass, 28)
  b.lathe([0, -r, 0], [0, 1, 0], [[0, -0.125], [0.008, -0.122], [0.012, -0.112], [0.008, -0.102], [0.012, -0.096], [0.019, -0.09], [0.019, -0.04], [0.026, -0.034], [0.03, -0.026], [0.03, -0.02], [0.045, -0.012], [0.056, 0.0], [0.058, 0.018], [0.054, 0.024], [0.05, 0.02]], M.brass)
  const arm: number[][] = []
  for (let i = 0; i <= 18; i++) { const t = i / 18; arm.push([wall * t, -r - 0.065 - 0.035 * Math.sin(t * Math.PI), 0]) }
  b.tube(arm, 0.0125, M.brass)
  b.lathe([wall + 0.1, -r - 0.065, 0], [-1, 0, 0], [[0.088, 0], [0.088, 0.078], [0.083, 0.088], [0.074, 0.09], [0.07, 0.097], [0.052, 0.102], [0.034, 0.112], [0.024, 0.122], [0, 0.124]], M.brass, 40)
  return b.done()
}
function downlight() {
  return new Build().lathe([0, 0, 0], [0, -1, 0], [[0.155, 0], [0.155, 0.006], [0.148, 0.013], [0.13, 0.014], [0.118, 0.008], [0.112, -0.004]], M.trim, 40).lathe([0, 0, 0], [0, -1, 0], [[0.114, 0.003], [0.06, 0.004], [0, 0.004]], M.disc, 40).done()
}

export const noiseGLSL = `float h1(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);
  return mix(mix(mix(h1(i),h1(i+e.yxx),f.x),mix(h1(i+e.xyx),h1(i+e.yyx),f.x),f.y),mix(mix(h1(i+e.xxy),h1(i+e.yxy),f.x),mix(h1(i+e.xyy),h1(i+1.),f.x),f.y),f.z);}
`
const common = `precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
uniform vec3 cameraPosition;
${lightGLSL}${steplight}${woodGLSL}
uniform sampler2D scroll;uniform vec3 carpetTone,woodTone,wallTone;uniform float time,idle,polish;
${noiseGLSL}float floorHeight(vec3 p){
  float a=abs(p.x);
  if(a>${aisle.from}&&a<${aisle.to})return ${n4(stair.high)}*clamp(floor((p.z-(${n4(stair.first)}))/${n4(stair.deep)})+1.,0.,15.);
  return ${n4(tier.rise)}*clamp(floor((p.z-(${n4(tier.first)}))/${n4(tier.pitch)}),0.,5.);
}
// The hidden strip above the curtains, for whatever hangs or stands below it.
vec3 coveLight(vec3 p,vec3 n){
  float s=p.x<0.?-1.:1.;float up=ledgeAt(p.z)+.04;vec3 v=vec3(s*6.40-p.x,up-p.y,0.);
  float d=length(v);v/=d;
  return lampTone*globes*.030*max(0.,.12+.88*dot(n,v))/(d+.10)*smoothstep(up,up-.08,p.y);
}
// The strips on the beams, for the ceiling in front of each and its riser.
vec3 stepLight(vec3 p,vec3 n){
  if(p.z>${n4(columns[3] - ceiling.half + 0.05)})return vec3(0.);
  float zf=${n4(columns[1] - ceiling.half)}+4.2*max(0.,ceil((p.z-(${n4(columns[1] - ceiling.half)})-.02)/4.2)),L=topAt(zf+.1);
  vec3 v=vec3(0.,L+.10-p.y,zf-.06-p.z);float d=length(v);v/=d;
  return lampTone*globes*.13*max(0.,.10+.90*dot(n,v))/(d+.18);
}
// Contact shadow of the seats on the floor around them.
float underSeats(vec3 p){
  float a=abs(p.x),r=clamp(floor((p.z-(${n4(tier.first)}))/${n4(tier.pitch)}),0.,5.),z=p.z-(${n4(tier.first + seat.depth)}+${n4(tier.pitch)}*r);
  float dx=a<4.4?max(0.,a-3.70):max(0.,abs(a-${n4(seat.side)})-.545),dz=max(0.,abs(z+.30)-.38);
  float d=length(vec2(dx,dz));
  float step2=r>=5.?9.:max(0.,${n4(tier.pitch)}*(r+1.)+(${n4(tier.first)})-p.z);
  return mix(.10,1.,smoothstep(-.02,.42,d))*mix(.45,1.,smoothstep(0.,.30,step2));
}
`
const vertex = `precision highp float;
in vec3 position,normal;in float mat;
#ifdef INSTANCED
in mat4 instanceMatrix;
#endif
uniform mat4 projectionMatrix,viewMatrix,modelMatrix;
centroid out vec3 world,axis,rest;out float kind,which;
void main(){
  vec4 p=vec4(position,1.);vec3 n=normal;which=0.;
#ifdef INSTANCED
  p=instanceMatrix*p;n=mat3(instanceMatrix)*n;which=float(gl_InstanceID);
#endif
  p=modelMatrix*p;
  world=p.xyz;axis=n;rest=position;kind=mat;
  gl_Position=projectionMatrix*viewMatrix*p;
}`
const fragment = `${common}
centroid in vec3 world,axis,rest;in float kind,which;out vec4 pixel;
void main(){
  int k=int(kind+.01);
#ifdef INSTANCED
  const bool isPost=true;
#else
  const bool isPost=false;
#endif
  vec3 N=normalize(axis),V=normalize(cameraPosition-world),P=world,smoothN=N;
  if(dot(N,V)<-.15)N=-N;
  float nv=clamp(dot(N,V),0.,1.);
  if(k==${M.globe}){
    // Opal glass, lit from inside: a soft hot middle and a warmer rim.
    vec3 c=globes*.095*mix(vec3(.9,.62,.38),vec3(1.),min(1.,globes*.06))*(lampTone*(.62+.55*pow(nv,1.5))+vec3(1.,.86,.62)*.32*pow(nv,3.)*min(1.,globes*.06));
    c*=mix(.20,1.,pow(nv,.85))*(1.-.22*smoothstep(.02,-.13,rest.y));
    c+=.05*roomSpace(P,reflect(-V,N),.06,vec3(0.))*(1.-nv);
    pixel=vec4(c,1.);return;
  }
  if(k==${M.disc}){pixel=vec4((lampTone*1.15+.2*vec3(1.,.8,.55))*ceilingLamps*.0066*(.55+.6*smoothstep(.115,.0,length(rest.xz))),1.);return;}
  if(k==${M.lens}){
    vec3 c=textureLod(film,vec2(.5),8.).rgb*filmGain;
    pixel=vec4(c*(1.1+3.*c*pow(nv,8.))+.02,1.);return;
  }
  if(k==${M.cove}){pixel=vec4((lampTone+vec3(.2,.14,.08))*globes*.10,1.);return;}
  if(k==${M.stairs}){pixel=vec4((lampTone*vec3(1.35,1.05,.8)+vec3(.25,.12,.03))*stairs*.24,1.);return;}
  Light l=lightAt(P+N*.13,k==${M.carpet});
  vec3 e=matte(l,N)+doorLight(P,N),base=vec3(.5),col;
  float ao=1.,rough=.9,metal=0.,coat=0.;
#ifdef SOFT
  if(k==${M.carpet}||k==${M.platform}){
    bool plat=k!=${M.carpet};
    vec2 u=abs(N.y)>.5?P.xz:abs(N.z)>.5?P.xy:P.zy;
    vec4 t=texture(scroll,u/(plat?.5:.62));
    float px=length(fwidth(u)),fine=1.-smoothstep(.0008,.005,px);
    float yarn=mix(.5,n3(vec3(u*420.,1.)),fine),tuft=n3(vec3(u*60.,4.));
    base=carpetTone*(.62+.75*t.b)*(.7+.35*yarn+.25*tuft);
    if(plat)base*=vec3(.70,.88,.92);
    N=normalize(N+.35*(abs(N.y)>.5?vec3(t.r-.5,0.,t.g-.5):vec3(t.r-.5,t.g-.5,0.))*(1.-smoothstep(.002,.012,px)));
    e=matte(l,N)+doorLight(P,N);
    if(!plat){
      bool walk=abs(P.x)>${aisle.from}&&abs(P.x)<${aisle.to};
      if(abs(smoothN.y)>.5){ao=walk?1.:underSeats(P);if(P.z>${n4(stair.first)}&&walk){float q=fract((P.z-(${n4(stair.first)}))/${n4(stair.deep)})*${n4(stair.deep)};ao*=mix(.45,1.,smoothstep(0.,.16,${n4(stair.deep)}-q));}}
      else ao=mix(.5,1.,smoothstep(0.,.12,fract(P.y/(walk?${n4(stair.high)}:${n4(tier.rise)})+1e-3)*(walk?${n4(stair.high)}:${n4(tier.rise)})));
      if(P.z<-5.)ao*=mix(.45,1.,smoothstep(0.,.3,length(max(abs(P.xz-vec2(0.,${n4((room.front + stage.front) / 2)}))-vec2(${n4(stage.half)},${n4((stage.front - room.front) / 2)}),0.))));
      e+=stairLight(P,smoothN);
    }
    col=base*e*ao+base*pow(1.-nv,3.)*mean(l)*ao*1.2;
    if(plat||polish>.01&&smoothN.y>.5){
      // Stage: black walnut boards under many coats of lacquer. Floor: dark
      // polished stone, if chosen. Both mirror whatever plays above them.
      float silk;vec3 q=P,b2;float on=plat?1.:polish,wear=n3(vec3(P.xz*2.3,3.))*.6+n3(vec3(P.xz*7.,8.))*.4;
      if(plat){
        float board=P.z/.16,at2=abs(fract(board)-.5);
        b2=walnut((fract(board)-.5)*.16,P.x,floor(board)*1.7,woodTone*.36,silk)*(1.-.8*smoothstep(.485,.497,at2));
      }else{
        vec2 tile=abs(fract(P.xz/.9)-.5);
        float vein=pow(1.-abs(2.*n3(vec3(P.xz*1.7+1.6*n3(vec3(P.xz*2.6,2.)),5.))-1.),14.);
        b2=mix(vec3(.016,.014,.018),carpetTone*.5,.35)*(.7+.6*wear)+vec3(.10,.085,.075)*vein*.55;
        b2*=1.-.7*smoothstep(.494,.498,max(tile.x,tile.y));
      }
      vec3 n2=normalize(smoothN+.006*vec3(n3(vec3(P.xz*5.,1.))-.5,0.,n3(vec3(P.xz*5.,9.))-.5));
      vec3 r=reflect(-V,n2);float f=.05+.95*pow(1.-clamp(dot(n2,V),0.,1.),5.);
      vec3 hard=b2*(matte(l,smoothN)+(plat?lampTone*globes*.010/(abs(P.z-(${n4(stage.front - 0.2)}))*1.6+.12)*smoothstep(4.5,3.6,abs(P.x)):vec3(0.)))*ao+f*roomSpace(P,r,mix(.10,.24,wear),matte(l,r)*.4)*mix(.35,1.,ao);
      col=mix(col,hard,on);
    }
  }else if(k==${M.film}){
    vec2 h=vec2(P.x,P.y-${((screen.high + screen.low) / 2).toFixed(3)});
    vec2 uv=h/vec2(${(2 * screen.half).toFixed(3)},${(screen.high - screen.low).toFixed(3)})+.5;
    vec2 aa=fwidth(h),in2=smoothstep(-aa,aa,vec2(filmWide,1.5)-abs(h));
    // A real screen is a little brighter in the middle.
    vec3 c=texture(film,uv).rgb*filmGain*(1.06-.16*dot(uv-.5,uv-.5)*2.);
    vec2 g=smoothstep(vec2(.0),vec2(.02),vec2(filmWide,${n4((screen.high - screen.low) / 2)})-abs(h));
    c*=mix(1.18,1.,g.x*g.y);
    pixel=vec4(c+.012*e,1.);return;
  }else
#endif
#if !defined(SOFT)&&!defined(PLASTER)
  if(k==${M.wood}){
    vec3 q=rest;
    float silk;
#ifdef INSTANCED
    {
      float nth=floor((P.z+9.6)/4.2+.5),own=nth+(P.x<0.?0.:5.),H=topAt(nth*4.2-9.6)-${n4(ceiling.sill)},yb=H-1.45;
      // Rails run across, stiles and panels run up, each cut from its own plank.
      bool rail=abs(q.x-.4)<.001&&(q.y<.41||abs(q.y-1.65)<.075||abs(q.y-yb)<.075||q.y>H-.935)&&abs(q.z)<.208||q.y<.317||q.y>H-.86;
      bool inner=abs(q.z)<.13&&!rail;
      float side2=abs(smoothN.z)>.7?q.x-.2:q.z,plank=own*3.+(inner?1.:0.)+(q.y>yb?.8:q.y>1.65?.5:0.)+(rail?floor(q.y*3.)*.13+2.:0.)+(abs(smoothN.z)>.7?sign(smoothN.z)*.21:0.);
      // The panel is bookmatched: two halves of one plank, opened like a book.
      base=walnut(rail?q.y:inner?abs(side2):side2,rail?q.z+q.x+own:q.y,plank,woodTone,silk);
      vec3 near2=globeLight(P,N,.12);e+=near2/(1.+.55*max(near2.r,near2.g));
      ao=mix(.35,1.,smoothstep(.085,.17,length(vec2(q.z,q.y-(${(lampAt.y - lampAt.r - 0.065).toFixed(3)})))));
      if(abs(smoothN.x)>.3&&abs(q.z)<.21){
        float y2=q.y<1.65?min(q.y-.406,1.58-q.y):q.y<yb?min(q.y-1.72,yb-.07-q.y):min(q.y-yb-.07,H-.93-q.y),e2=min(.208-abs(q.z),y2);
        ao*=1.-.6*exp(-pow((e2-.030)/.010,2.))*step(0.,e2);
      }
    }
#else
    bool high=P.y>3.,beam=high&&abs(P.x)<6.225;
    float nth=floor((P.z+9.6)/4.2+.5)*4.2-9.6;bool pier=high&&!beam&&P.y>topAt(nth)-.12&&P.z>nth-.45&&P.z<nth&&nth>-6.&&nth<4.;
    // Round the stage the boards follow its edge: across is up and then inwards.
    vec2 sq=abs(vec2(P.x,P.z-(${n4((room.front + stage.front) / 2)})))-vec2(${n4(stage.half - 1.25)},${n4((stage.front - room.front) / 2 - 1.25)});
    float inwards=P.z>${n4(stage.front + 0.06)}?-P.z:-length(max(sq,0.))-min(max(sq.x,sq.y),0.);
    // Beams run across the room, cornices along it, each cut from its own plank.
    base=walnut(pier?P.z+P.x:beam?P.y*.9+P.z:high?P.y*.8+abs(P.x):P.y+inwards*1.6,pier?P.y:beam?P.x:high?P.z:P.x-P.z*sign(P.x)*smoothstep(3.6,5.2,abs(P.x)),beam?20.+floor((P.z+11.7)/4.2):high?3.+sign(P.x):9.,woodTone,silk)*(high?1.:1.15);
    if(beam||pier)e+=stepLight(P,N)*(pier?.16:.6);
    if(high&&N.y>.9)ao=.05; // tops lie in the shade of what stands on them
    if(high)e+=globeLight(P,N,.12);
#endif
    // Satin lacquer: the wood itself shimmers, the coat above it mirrors.
    base*=1.+.7*silk*(.35+2.*dot(V,vec3(.0,.35,.6)));
    base*=1.5;
    rough=isPost?.30:.26;coat=.8;col=base*e*ao;
    if(P.y>ledgeAt(P.z)-.6)col+=base*coveLight(P,N)*.6*ao;
  }else if(k==${M.brass}||k==${M.trim}){
    metal=1.;base=k==${M.brass}?vec3(.86,.55,.22):vec3(.62,.45,.30);rough=k==${M.brass}?.24:.4;
    e+=globeLight(P,N,.2)*.25;col=base*e*.45;
    if(k==${M.trim}&&P.y>4.5)col+=base*lampTone*ceilingLamps*.0012;
  }else
#endif
#ifdef PLASTER
  if(k==${M.ceiling}){
    base=vec3(.135,.080,.057)*(.86+.28*n3(smoothN.y<-.5?P*vec3(90.,1.,90.):P*vec3(90.,90.,1.)))*(.9+.2*n3(P*3.));
    e+=globeLight(P,N,.0)+stepLight(P,smoothN);
    vec2 g=downNear(P.xz);
    float r=length(P.xz-g);
    if(smoothN.y<-.5)e+=lampTone*ceilingLamps*(.003*exp(-(r-.14)*7.)+.0006*exp(-r*1.6));
    ao=mix(.55,1.,smoothstep(0.,.5,6.3-abs(P.x)));
    // Satin paint: the picture skims along it.
    vec3 skim=reflect(-V,normalize(N+.03*vec3(n3(P*vec3(4.,1.,4.))-.5,0.,n3(P*vec3(4.,1.,4.)+7.)-.5)));
    col=base*e*ao+(.03+.5*pow(1.-nv,4.))*roomSpace(P,skim,.46,vec3(0.))*.5*ao;
  }else if(k==${M.wall}){
    float line2=0.;
    e+=globeLight(P,N,.0)*.8;
    ao=mix(.45,1.,smoothstep(0.,.35,room_h(P)));
    if(P.z>${n4(room.back - 0.2)}){float dy=ledgeAt(P.z)+.04-P.y;e+=lampTone*globes*.10*step(0.,dy)/(dy+.16)*(.25+.75/(1.+dy*.8));}
    // Front and back are lined with slim walnut slats, which every glow rakes across.
    float slat=P.x/.115,x=fract(slat)-.5,px=fwidth(slat),soft=1.-smoothstep(.10,.38,px);
    float gap=smoothstep(.36,.44,abs(x)),round2=clamp(x/.36,-1.,1.);
    float silk;base=mix(walnut(x*.115,P.y,floor(slat)+40.,woodTone*.42,silk),vec3(.004),gap*soft);
    if(P.z<${n4(room.front + 0.2)}){
      // The picture spills onto the wall round it, in the colors at its rim. With
      // nothing playing, a fine line of lamplight shows the space that is free.
      vec2 c=vec2(0.,${n4((screen.high + screen.low) / 2)}),h=vec2(filmWide,${n4((screen.high - screen.low) / 2)}),q=P.xy-c,o=max(abs(q)-h,0.);
      vec2 uv=clamp(clamp(q,-h,h)/vec2(${n4(2 * screen.half)},${n4(screen.high - screen.low)})+.5,.04,.96);
      float out2=length(o),in2=min(h.x-abs(q.x),h.y-abs(q.y));
      vec2 away=o.x+o.y>0.?normalize(P.xy-c-clamp(P.xy-c,-h,h)+1e-4):sign(q)*.5;
      float rake=mix(1.,.35+1.1*max(0.,.55-away.x*round2*.85),soft*step(abs(x),.42));
      e+=rake*(textureLod(film,uv,4.5).rgb*filmGain*2.4+.02)*(out2>0.?exp(-out2*2.1):exp(-max(in2,0.)*1.4));
      e+=idle*lampTone*(.9*exp(-abs(out2>0.?out2:in2)*7.)+(.10+.42*exp(-max(in2,0.)*.42))*step(out2,0.));
      // The footlights reach the wall from below.
      e+=lampTone*globes*.0105*smoothstep(5.4,2.6,abs(P.x))*exp(-max(0.,P.y-.3)*.85)*mix(1.,.4+.9*abs(round2),soft);
      line2=idle*(1.-smoothstep(.006,.006+fwidth(out2-max(in2,0.)),abs(out2-max(in2,0.))));
    }
    col=base*e*ao+lampTone*1.4*line2;
  }else
#endif
  if(k==${M.glass}){
    col=vec3(0.);coat=1.;
  }else{base=vec3(.008);col=base*e;}
  // Fine mouldings far away would glitter, so their shine is spread instead.
  vec3 bend=fwidth(N);rough=min(.8,sqrt(rough*rough+min(.4,dot(bend,bend)*.9)));
  vec3 R=reflect(-V,N);
  if(metal>.5)col+=base*roomSpace(P,R,rough,matte(l,R)*.8+globeLight(P,R,.3)*.22);
  if(coat>0.){
    float f=.04+.96*pow(1.-nv,5.);
    vec3 s=roomSpace(P,R,rough,matte(l,R)*.35);
    col=col*(1.-f*coat)+f*coat*s*ao;
  }
  float a=k==${M.glass}?.22+.5*pow(1.-nv,4.):1.;
  if(any(isnan(col)))col=vec3(0.);
  pixel=vec4(clamp(col,0.,24.),a);
}`.replace('room_h(P)', 'min(P.y-floorHeight(P),topAt(P.z)-P.y)')

// ---------------------------------------------------------------------------
// Curtains. One finely divided cloth, instanced for every bay. The folds are a
// formula, so the light can be worked out per pixel, valleys and all.
// ---------------------------------------------------------------------------
const folds = `
// Folds as a tailor makes them: pinched at even distances along the rail, then
// falling free. Some run together, some open up, none is quite straight.
float fold(float s,float y,float seed){
  float drop=clamp((${n4(ledge.rail)}-y)/6.,0.,1.),free=smoothstep(.02,.30,drop);
  float w=s*25.1+free*(1.25*sin(s*1.9+seed)+.75*sin(s*4.7+seed*2.3))+drop*(.42*sin(y*.8+s*2.3+seed)+.55*sin(s*7.9+seed*1.3));
  float a=.5+.5*sin(w),b=.5+.5*sin(w*.5+seed);
  float pinch=pow(a,2.6),full=1.-pow(1.-a,1.7);
  float f=mix(pinch,full,free);
  // Lower down every second fold pushes forward and its neighbour sinks back.
  f*=mix(1.,.50+.62*b,smoothstep(.12,.8,drop));
  f+=free*(.055*sin(w*2.+seed+y*.6)+.035*sin(s*61.+y*1.3+seed));
  return f*.88;
}
`
const depths = `
uniform float open;
// Depth of the folds: gathered tight at the rail, fuller further down.
float deep(float y){return mix(.055,.175,smoothstep(${n4(ledge.rail)},${n4(ledge.rail - 2)},y));}
`
const cloth = {
  vertex: `precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
${lightGLSL}
in vec3 position;in vec4 bay,look;in vec2 sheet; // bay: start, length, side, seed. look: kind, height from, height to, and how much lower it hangs
uniform mat4 projectionMatrix,viewMatrix;
${depths}${sheetGLSL}
out vec3 world,filmIn,filmWay;out vec2 at;out float above;flat out vec4 spec;flat out vec2 leaf;
// One sixth of the picture as a soft lamp. It changes slowly along the cloth, so
// the points of the mesh work it out and the pixels only read it.
void patch2(vec2 c){
  vec3 v=vec3((c.x-.5)*${n4(2 * screen.half)},mix(${n4(screen.low)},${n4(screen.high)},c.y),${n4(screen.z)})-world;
  float d2=dot(v,v);v/=sqrt(d2);
  vec3 color=textureLod(film,c,8.).rgb*filmGain;
  color=max(vec3(0.),mix(vec3(dot(color,vec3(.25,.6,.15))),color,1.45))*${n4((2 * screen.half * (screen.high - screen.low)) / 6 / 3.1416)}*max(0.,-v.z)/(d2+3.);
  filmIn+=color;filmWay+=v*(dot(color,vec3(.34))+1e-6);
}
void main(){
  bool pelmet=look.x>.1&&look.x<.5;
  float s=position.x*bay.y,low=look.y;
  // A pelmet hangs in swags, one for every 85 cm or so.
  if(pelmet){float n=max(1.,floor(bay.y/.85+.5)),c=2.*fract(position.x*n*.99999)-1.;low-=.21*(1.-c*c);}
  float real=mix(low,look.z,position.y),y=pelmet?${n4(ledge.rail - 0.06)}-.5*(look.z-real):real+look.w;above=real-low;
  float stretch=1.,f=foldAt(s,y,sheet);
  if(look.x<.5)world=vec3(bay.z*((pelmet?6.500:6.665)-deep(y)*f),real,bay.x+s);
  else{
    // The stage curtain: the same cloth pushed together as it opens.
    float wide=mix(6.62,1.1,open),slide=open*open*1.1;
    stretch=wide/bay.y;
    float swing=.10*sin(y*1.1+time_())*open*(1.-open)*4.;
    world=vec3(bay.z*(6.62-wide+s*stretch+slide+swing*(1.-position.y)),y,-10.75+deep(y)*f*mix(1.,1.9,open));
  }
  filmIn=vec3(0.);filmWay=vec3(0.);
  if(look.x<.5){
    patch2(vec2(.1667,.25));patch2(vec2(.5,.25));patch2(vec2(.8333,.25));patch2(vec2(.1667,.75));patch2(vec2(.5,.75));patch2(vec2(.8333,.75));
    filmWay=normalize(filmWay);
    filmIn*=mix(.25,1.,pastSeats(world+vec3(-.1*bay.z,0.,0.),filmWay,.22));
  }else filmWay=vec3(0.,0.,-1.);
  at=vec2(s,y);leaf=sheet;spec=vec4(look.x,bay.z,bay.w,stretch);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`.replace('time_()', '0.'),
  fragment: `${common}${depths}${sheetGLSL}${pileGLSL}
uniform float velvet;in vec3 world,filmIn,filmWay;in vec2 at;in float above;flat in vec4 spec;flat in vec2 leaf;out vec4 pixel;
void main(){
  float s=at.x,y=at.y,seed=spec.z,k=spec.x>.5?mix(1.,1.9,open):1.;
  // Height and slope of the folds come from the sheet, softened as finely as
  // this pixel is wide.
  vec3 sheet=texture(sheets,onSheet(s,y,leaf),-.7).rgb;
  float h=sheet.r,D=deep(y)*k,ds=sheet.g*D/spec.w,dy=sheet.b*D;
  // Cloth space: along the wall, up, and out into the room.
  vec3 T,O;
  if(spec.x<.5){T=vec3(0.,0.,1.);O=vec3(-spec.y,0.,0.);}else{T=vec3(spec.y,0.,0.);O=vec3(0.,0.,1.);}
  float wide2=length(fwidth(at)),near=1.-smoothstep(.001,.006,wide2),mid=1.-smoothstep(.004,.03,wide2);
  vec3 nap=near>0.?vec3(pileAt(vec2(s*900.,y*220.)).x,pileAt(vec2(s*220.+31.,y*900.)).w,.5)-.5:vec3(0.);
  // Crushed pile: long strokes down the folds, small creases across them.
  vec4 q1=pileAt(vec2(s*34.+seed*13.,y*3.2+seed)),q2=pileAt(vec2(s*85.+7.,y*11.+seed*5.));
  vec3 c1=q1.xyz+.5*q2.xyz;float c0=c1.x;
  float pull=exp(-max(0.,${n4(ledge.y)}-y)*3.2)*sin(s*50.2+1.6)*sin(y*46.+3.*sin(s*9.));
  vec3 N=normalize(O-T*ds-vec3(0.,1.,0.)*(dy+.16*pull)-mid*(T*c1.y*.55+vec3(0.,c1.z*.30,0.))+near*.55*(T*nap.x+vec3(0.,nap.y,0.)));
  vec3 V=normalize(cameraPosition-world);
  float nv=clamp(dot(N,V),0.,1.);
  float valley=smoothstep(-.05,.85,h),ao=mix(.07,1.,valley*valley);
  ao*=mix(.35,1.,smoothstep(0.,.35,world.y-floorHeight(world)))*mix(.35,1.,smoothstep(0.,.5,${n4(ledge.y + 0.2)}-y));
  Light l=lightAt(world+O*.16,spec.x>.5);
  vec3 e=(matte(l,N)+doorLight(world,N))*ao,glow=mean(l)*ao;
  // The globes beside the cloth, with every fold shading the next.
  float g=0.,sheen=0.;
  for(int i=0;i<${columns.length};i++){
    vec3 v=lampPlace(world.x<0.?i:i+${columns.length})-world;float d2=dot(v,v),d=sqrt(d2);
    if(d>5.)continue;
    vec3 w=v/d;
    float along=dot(w,T),out2=max(.05,dot(w,O)),lit=1.;
    if(d<3.4)for(float j=1.;j<4.;j++){
      float q=j*.045;
      lit=min(lit,1.-smoothstep(-.004,.020,foldAt(s+q*sign(along)/spec.w,y+q*w.y/max(.05,abs(along)),leaf)*D-(h*D+q*out2/max(.05,abs(along)))));
    }
    float a=LAMP_R*LAMP_R/(d2+.01)*mix(.12,1.,lit);
    g+=a*max(0.,(dot(N,w)+.18)/1.18);
    // Velvet shines where the light skims the pile.
    sheen+=a*pow(1.-abs(dot(N,normalize(w+V))),2.)*.9;
  }
  if(spec.x>.5){
    // Footlights along the stage warm the front curtain from below.
    float up=max(.1,world.y-.2),away=.55;vec3 w=normalize(vec3(0.,-up*.5,away));
    g=(.032*exp(-up*.42)+.012*exp(-(7.4-world.y)*.8))*max(0.,.25+.75*dot(N,w))*mix(.35,1.,valley);sheen=g*.35;
  }
  vec3 lamp=lampTone*globes;
  if(spec.x<.5){
    // Light from the hidden strip rakes down the cloth and picks out each fold.
    float dy2=max(0.,${n4(ledge.y + 0.04)}-y),reach=1./(dy2*1.15+.16);vec3 w=normalize(O*.62+vec3(0.,.30+dy2*.10,0.));
    float lit=pow(max(0.,dot(N,w)),1.4)*mix(.10,1.,smoothstep(.15,.85,h));
    g+=.019*reach*lit;sheen+=.012*reach*lit;
  }
  // The film on velvet. The picture counts as six soft lamps, each in its own
  // color. The pile stands up and catches what skims over it, so the folds light
  // up along their shoulders, in the colors nearest to them on the wall.
  vec3 play=vec3(0.);
  if(spec.x<.5&&filmGain*velvet>0.){
    vec3 w=normalize(filmWay);
    float along=dot(w,T),out2=max(.05,dot(w,O)),way=sign(along),up2=w.y/max(.05,abs(along)),lift=out2/max(.05,abs(along));
    float lit=(1.-smoothstep(-.012,.045,foldAt(s+.05*way,y+.05*up2,leaf)*D-(h*D+.05*lift)))*(1.-smoothstep(-.012,.045,foldAt(s+.13*way,y+.13*up2,leaf)*D-(h*D+.13*lift)));
    float stroke=clamp(.62+.75*(c0-.75)*mid+.5*(nap.x+nap.y)*near,.15,1.5);
    vec3 hue=curtainTone/max(.02,max(curtainTone.r,max(curtainTone.g,curtainTone.b)));
    float dn=dot(N,w),nl=clamp((dn+.38)/1.38,0.,1.),nh=dot(N,normalize(w+V));
    float pile=pow(max(0.,1.-nh*nh),1.35)/(4.*(nl+nv-nl*nv)+.35);
    // Fiber tips on a fold's rim pass the light on towards the eye.
    float through=max(0.,-dot(w,V)),rim=pow(1.-nv,2.4)*(.35+.65*through*sqrt(through));
    float tip=rim*1.9*smoothstep(-.75,.1,dn)+nl*pile*1.3;
    // The tips keep the film's own color, the depth of the pile dyes it.
    play=filmIn*(tip*mix(hue,vec3(1.),.74)+nl*(pile*.6+.12)*mix(hue,vec3(1.),.12));
    play*=mix(.30,1.,lit)*stroke*mix(.05,1.,ao)*7.2*velvet;
  }
  // A sewn hem.
  bool pelmet=spec.x>.1&&spec.x<.5;
  float foot=pelmet?above:spec.x>.5?world.y-${n4(stage.high)}:world.y-floorHeight(world),long2=pelmet?.075:spec.x>.5?.20:.11,hem=foot-long2,sewnLine=exp(-pow((hem-.055)/.005,2.));
  ao*=1.-.4*sewnLine;
  float brush=.72+.36*n3(vec3(s*9.,y*1.6,seed))+(.34*(c0-.75)*mid)+.30*(nap.x+nap.y)*near;
  vec3 base=curtainTone*brush;
  // Gold: a woven braid, and below it a fringe of twisted cord.
  float gold=0.,cord=0.;
  if(hem<.034){
    float big=spec.x>.5?.30:1.,fine2=1.-smoothstep(.0012,.006,wide2*big);
    float q=s*(hem<0.?150.:95.)*big,t=hem<0.?sin(q*6.2832+(spec.x>.5?.35:.9)*sin(foot*40.+s*9.)):sin(q*3.1416+hem*220.*big)*sin(q*3.1416-hem*220.*big);
    cord=mix(0.,t,fine2);gold=smoothstep(.034,.030,hem);
    base=mix(base,vec3(.50,.29,.085)*(.62+.38*cord)*(hem<0.?mix(.55,1.,smoothstep(0.,long2,foot)):1.15),gold);
  }
  vec3 col=base*(e*1.15+lamp*g*1.35)+curtainTone*1.9*brush*(pow(1.-nv,1.7)*(glow*2.+e*1.1)+lamp*sheen*(.12+pow(1.-nv,1.2)));
  // Metal thread keeps a little of whatever shines on it, the film too.
  if(gold>0.)col=mix(col,base*(e*1.25+lamp*g*1.5+glow*.9+lamp*sheen*(.5+.5*cord)),gold);
  col+=play*mix(1.,.35,gold);
  if(any(isnan(col)))col=vec3(0.);
  pixel=vec4(col,1.);
}`,
}
export type Finish = { carpet: THREE.Color; wood: THREE.Color; wall: THREE.Color }

export function createRoom(renderer: THREE.WebGLRenderer, light: Record<string, THREE.IUniform>, scroll: THREE.Texture, lite: boolean) {
  const group = new THREE.Group(), gone: { dispose(): void }[] = []
  const shared = { ...light, scroll: { value: scroll }, time: { value: 0 }, carpetTone: { value: new THREE.Color() }, woodTone: { value: new THREE.Color() }, wallTone: { value: new THREE.Color() }, open: { value: 1 }, idle: { value: 1 }, polish: { value: 0 }, velvet: { value: 1 }, labels: { value: drawLabels() }, pile: { value: drawPile() }, sheets: { value: null as THREE.Texture | null } }
  const make = (instanced: boolean, extra: THREE.ShaderMaterialParameters = {}) => { const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: shared, vertexShader: vertex, fragmentShader: withDistance(fragment), defines: instanced ? { INSTANCED: 1 } : {}, side: THREE.DoubleSide, ...extra }); gone.push(m); return m }
  // Three shaders for what stands still: floors and picture, ceiling and walls,
  // wood and brass. The driver prepares them side by side.
  const plain = make(false), soft = make(false, { defines: { SOFT: 1 } }), plaster = make(false, { defines: { PLASTER: 1 } }), many = make(true)
  // Long parts are drawn from the near end to the far end, whichever way one looks.
  const long: { g: THREE.BufferGeometry; order: THREE.BufferAttribute[] }[] = []
  const inDepth = (g: THREE.BufferGeometry) => {
    const p = g.attributes.position, i = g.index!.array, z = (k: number) => p.getZ(i[k]) + p.getZ(i[k + 1]) + p.getZ(i[k + 2]), all: [number, number][] = []
    for (let k = 0; k < i.length; k += 3) all.push([z(k), k])
    all.sort((a, b) => b[0] - a[0])
    const list = (v: [number, number][]) => new THREE.Uint32BufferAttribute(v.flatMap(([, k]) => [i[k], i[k + 1], i[k + 2]]), 1), order = [list(all), list([...all].reverse())]
    g.setIndex(order[0]); long.push({ g, order }); return g
  }
  const split = (g: THREE.BufferGeometry) => {
    const kind = g.attributes.mat, index = g.index!.array, a: number[] = [], b: number[] = [], c: number[] = [], easy = new Set([M.carpet, M.platform, M.film]), flat = new Set([M.ceiling, M.wall])
    for (let i = 0; i < index.length; i += 3) (easy.has(kind.getX(index[i])) ? a : flat.has(kind.getX(index[i])) ? c : b).push(index[i], index[i + 1], index[i + 2])
    const part = (list: number[], m: THREE.Material) => { const q = new THREE.BufferGeometry(); Object.assign(q.attributes, g.attributes); q.setIndex(list); inDepth(q); const o = new THREE.Mesh(q, m); o.frustumCulled = false; o.matrixAutoUpdate = false; gone.push(q); return o }
    const main = part(b, plain); if (a.length) main.add(part(a, soft)); if (c.length) main.add(part(c, plaster)); return main
  }
  const parts: Record<string, THREE.Object3D> = {}
  const add = (name: string, o: THREE.Mesh) => { o.frustumCulled = false; o.matrixAutoUpdate = false; o.name = name; group.add(o); parts[name] = o; gone.push(o.geometry); return o }
  add('shell', split(shell()))
  add('stage', split(stageModel()))
  const place = (name: string, g: THREE.BufferGeometry, at: THREE.Matrix4[]) => { const m = new THREE.InstancedMesh(g, many, at.length); at.forEach((q, i) => m.setMatrixAt(i, q)); add(name, m) }
  const sides = [-1, 1].flatMap((s) => columns.map((z) => [s, z] as const))
  add('cornice', new THREE.Mesh(inDepth(cornice()), plain))
  for (const [i, H] of [...new Set(columns.map((z) => topAt(z)))].entries()) place('columns' + (i || ''), column(H - ceiling.sill), sides.filter(([, z]) => topAt(z) === H).map(([s, z]) => new THREE.Matrix4().makeRotationY(s > 0 ? Math.PI : 0).setPosition(s * 6.7, 0, z)))
  place('lamps', sconce(), sides.map(([s, z]) => new THREE.Matrix4().makeRotationY(s > 0 ? 0 : Math.PI).setPosition(s * lampAt.x, lampAt.y, z)))
  place('downlights', downlight(), downlights.map(([x, z]) => new THREE.Matrix4().setPosition(x, topAt(z), z)))
  place('strips', new Build().box(-0.5, -0.011, -0.012, 0.5, 0.004, 0.012, M.stairs).done(), [-1, 1].flatMap((s) => steps.map((q) => new THREE.Matrix4().makeScale(1.12, 1, 1).setPosition(s * (aisle.from + aisle.to) / 2, q.y, q.z - 0.002))))
  // Where the picture lands when the cinema itself draws one. Hidden otherwise.
  const film = new Build().box(-screen.half, screen.low, screen.z - 0.045, screen.half, screen.high, screen.z, M.film, 'Z')
  add('screen', new THREE.Mesh(film.done(), soft))

  const velvet = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: shared, vertexShader: cloth.vertex, fragmentShader: withDistance(cloth.fragment), side: THREE.DoubleSide })
  gone.push(velvet)
  const edges = [room.front + 0.02, ...columns.flatMap((z) => [z - 0.25, z + 0.25]), room.back], bays: number[][] = []
  for (const s of [-1, 1]) for (let i = 0; i < edges.length; i += 2) bays.push([edges[i], edges[i + 1] - edges[i], s, 1.7 * i + 3 * s + 5])
  // Curtains, a pelmet in swags over every bay, tucked behind the cornice, and
  // the stage curtain. Every bay has its own sheet of folds.
  const halves = [[0, 9.4, -1, 2.2], [0, 9.4, 1, 6.1]]
  const sheets = createSheets(renderer, folds, [...bays, ...halves].map((q) => [q[1], q[3]]), lite)
  shared.sheets.value = sheets.texture; gone.push(sheets)
  const fine: [number, number][] = lite ? [[260, 14], [160, 12]] : [[520, 34], [260, 28], [160, 20]]
  const drape = (name: string, at: number[][], look: (q: number[]) => number[], first = 0) => {
    const d = createDrape(velvet, at.map((bay, i) => {
      const l = look(bay), side = first ? new THREE.Box3(new THREE.Vector3(bay[2] < 0 ? -7.8 : -0.1, 0, -10.8), new THREE.Vector3(bay[2] < 0 ? 0.1 : 7.8, room.top, -10.3)) : new THREE.Box3(new THREE.Vector3(bay[2] < 0 ? -6.7 : 6.3, Math.max(0, l[1] - 0.25), bay[0]), new THREE.Vector3(bay[2] < 0 ? -6.3 : 6.7, l[2], bay[0] + bay[1]))
      return { bay, look: l, sheet: [first + i, 1 / (bay[1] + 0.3)], box: side, middle: side.getCenter(new THREE.Vector3()) }
    }), fine)
    d.group.children.forEach((o) => { o.name = name }); d.group.matrixAutoUpdate = false
    group.add(d.group); parts[name] = d.group; gone.push(d); return d
  }
  const drapes = [
    drape('pelmets', bays, (q) => { const T = topAt(q[0] + q[1] / 2); return [0.3, T - 0.86, T - 0.30, room.top - T] }),
    drape('curtains', bays, (q) => { const T = topAt(q[0] + q[1] / 2); return [0, 0, T, room.top - T] }),
    drape('stageCurtain', halves, () => [1, 0.02, room.top, 0], bays.length),
  ]
  const front = parts.stageCurtain
  // Nearest to the visitor first, so that what is hidden is never worked out:
  // columns before curtains, curtains and picture before the walls behind.
  const turn: Record<string, number> = { lamps: 0.1, cornice: 0.2, pelmets: 0.25, curtains: 0.3, stageCurtain: 0.3, screen: 0.35, stage: 0.4, shell: 0.6 }
  for (const [name, o] of Object.entries(parts)) o.traverse((q) => { q.renderOrder = turn[name] ?? (name.startsWith('columns') ? 0.1 : 0.5) })
  front.visible = false
  const show = { screen: true }
  return {
    group, parts, shared, show, ready: () => sheets.draw(),
    // What of the cloth is in view, and how finely it is drawn.
    fit(eye: THREE.Vector3, view: THREE.Frustum, px: number, way: number) { for (const l of long) l.g.setIndex(l.order[way < 0 ? 0 : 1]); for (const d of drapes) d.fit(eye, view, px, way) },
    finish(f: Finish) { shared.carpetTone.value.copy(f.carpet); shared.woodTone.value.copy(f.wood); shared.wallTone.value.copy(f.wall) },
      // How much of a picture there is: 0 leaves the wall free.
    // Behind a video player lies the same soft glow, so the wall there need not be drawn.
    picture(shown: number) { shared.idle.value = 1 - shown; parts.screen.visible = shown > 0.01 && show.screen },
  // 0 closed, 1 out of sight
    curtain(open: number) { shared.open.value = open; front.visible = open < 0.995 },
    dispose() { gone.forEach((d) => d.dispose()); shared.labels.value.dispose(); shared.pile.value.dispose() },
  }
}
