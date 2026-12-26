import * as THREE from 'three'

// Upholstery built from pads: a rounded outline, a fillet, and a soft crown.
// Every point knows how far it is from the piped seam and how far along it, so
// stitches run properly round each cushion.
export const shapes = { classic: 'Classic', royal: 'Royal', shell: 'Shell', heart: 'Heart' } as const
export type Shape = keyof typeof shapes
type P2 = [number, number]
type Pad = {
  outline: P2[]; middle: P2; inner: number; half: number; fillet: number; front: number; rear: number
  place: (x: number, y: number, z: number) => [number, number, number]
  zones: [number, number]; hinge?: boolean; right?: boolean; flip?: boolean
}
// zone numbers from shaders/cabin.ts
const BACK = 0, CUSHION = 1, ARM = 4, METAL = 9, DARK = 15, SHELL = 18, WOOD = 7, PILLOW = 2

function roundRect(w0: number, w1: number, y0: number, y1: number, r: [number, number, number, number], n = 60): P2[] {
  // corners: bottom right, top right, top left, bottom left. Even steps along the edge.
  const pts: P2[] = [], corner = (cx: number, cy: number, r: number, from: number) => {
    const steps = r > 0.06 ? 10 : 4
    for (let i = 0; i <= steps; i++) { const a = from + (i / steps) * Math.PI / 2; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]) }
  }
  corner(w1 - r[0], y0 + r[0], r[0], -Math.PI / 2)
  corner(w1 - r[1], y1 - r[1], r[1], 0)
  corner(w0 + r[2], y1 - r[2], r[2], Math.PI / 2)
  corner(w0 + r[3], y0 + r[3], r[3], Math.PI)
  // Corners keep their fine steps, and the straight runs get a few points each.
  const out: P2[] = [], gap = Math.max(0.02, (2 * (w1 - w0 + y1 - y0)) / n)
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], far = Math.hypot(b[0] - a[0], b[1] - a[1]); if (far < 1e-6) return; const k = Math.max(1, Math.round(far / gap / 1.6)); for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]) })
  return out
}
function even(pts: P2[], n: number): P2[] {
  const far = [0]
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; far.push(far[i] + Math.hypot(b[0] - a[0], b[1] - a[1])) }
  const out: P2[] = []
  for (let k = 0, i = 0; k < n; k++) {
    const d = (k / n) * far[pts.length]
    while (far[i + 1] < d) i++
    const t = (d - far[i]) / Math.max(1e-9, far[i + 1] - far[i]), a = pts[i], b = pts[(i + 1) % pts.length]
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
  }
  return out
}
function backOutline(shape: Shape): { pts: P2[]; middle: P2 } {
  const N = 72
  if (shape === 'classic') return { pts: roundRect(-0.412, 0.412, 0.1, 1.14, [0.03, 0.165, 0.165, 0.03], N), middle: [0, 0.62] }
  const pts: P2[] = [[0.31, 0.1], [0.33, 0.13], [0.334, 0.5]]
  const right: P2[] = []
  if (shape === 'royal') {
    // Shoulders, then a high arch with a small crest.
    for (let i = 0; i <= 30; i++) { const t = i / 30, x = 0.336 * (1 - t); right.push([x, 0.98 + 0.20 * Math.pow(Math.cos((x / 0.336) * Math.PI / 2), 0.8) + 0.03 * Math.exp(-((x / 0.05) ** 2)) - 0.05 * Math.pow(x / 0.336, 10)]) }
  } else if (shape === 'shell') {
    // Scallops round a fan.
    for (let i = 0; i <= 70; i++) { const a = -0.1 + (i / 70) * (Math.PI / 2 + 0.1), r = 1 + 0.045 * Math.abs(Math.sin((a + 0.0) * 4.5 + Math.PI / 4)) ; right.push([0.332 * r * Math.cos(a), 0.74 + 0.38 * r * Math.sin(a)]) }
  } else {
    for (let i = 0; i <= 60; i++) { const a = 0.05 + (i / 60) * Math.PI * 0.93, x = 0.165 + 0.165 * Math.cos(a), y = 0.86 + 0.25 * Math.sin(a); if (x > 0.004) right.push([x, y]) }
    pts.length = 0; pts.push([0.17, 0.1], [0.19, 0.14], [0.2, 0.42], [0.31, 0.72])
    right.push([0, 0.985])
  }
  pts.push(...right)
  const left = pts.filter((p) => p[0] > 1e-6).reverse().map(([x, y]) => [-x, y] as P2)
  // Drawn for a narrower chair, then stretched to this one.
  return { pts: even([...pts, ...left], N).map(([x, y]) => [x * 1.225, 0.1 + (y - 0.1) * 1.03] as P2), middle: [0, shape === 'heart' ? 0.68 : 0.62] }
}

// Which points of a closed outline are enough to stay within `off` of it.
function sparse(pts: P2[], off: number, gap: number) {
  const n = pts.length, keep = [0], p = (i: number) => pts[i % n]
  for (let from = 0; from < n; ) {
    let to = from + 1
    for (let t = from + 2; t <= n; t++) {
      const a = p(from), b = p(t), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy)
      if (l > gap || l < 1e-6) break
      let far = 0; for (let i = from + 1; i < t; i++) far = Math.max(far, Math.abs((p(i)[0] - a[0]) * dy - (p(i)[1] - a[1]) * dx) / l)
      if (far > off) break
      to = t
    }
    keep.push(from = to)
  }
  return keep
}
export function buildSeat(shape: Shape) {
  const position: number[] = [], normal: number[] = [], work: number[] = [], kind: number[] = [], index: number[] = []
  // Lighter versions for seats further away leave out rows of the same points, so
  // every normal, seam and shadow stays that of the full model.
  const light: number[][] = [[], [], []]
  const vertex = (p: number[], n: number[], seam: number, run: number, zone: number, hinge: boolean, right: boolean, wear: number) => {
    position.push(...p); normal.push(...n); work.push(seam, run, wear); kind.push(zone, hinge ? 1 : 0, right ? 1 : 0)
    return position.length / 3 - 1
  }
  function pad(o: Pad) {
    const n = o.outline.length, start = position.length / 3
    const wide = Math.max(...o.outline.map((p) => Math.abs(p[0] - o.middle[0]))), tall = Math.max(...o.outline.map((p) => Math.abs(p[1] - o.middle[1])))
    // Filling: one smooth dome over the whole pad, so shine glides over it.
    const dome = (x: number, y: number, inset: number) => {
      const u = Math.min(1, Math.abs(x) / wide), v = Math.min(1, Math.abs(y) / tall), t = Math.min(1, Math.max(0, (inset - o.fillet) / (0.3 * o.inner)))
      return ((1 - u ** 2.2) * (1 - v ** 2.2)) ** 0.55 * t * (2 - t)
    }
    const at = (inset: number, z: number, i: number, rise = 0) => {
      const [x, y] = o.outline[((i % n) + n) % n], k = 1 - inset / o.inner, dx = (x - o.middle[0]) * k, dy = (y - o.middle[1]) * k
      return o.place(o.middle[0] + dx, o.middle[1] + dy, z + (rise ? rise * dome(dx, dy, inset) : 0))
    }
    // Rings from the middle of the front, over the fillet, to the middle of the rear.
    const crown = (i: number, h: number) => h * (1 - Math.pow(1 - Math.min(1, i / o.inner), 2.6))
    const rings: { inset: number; z: number; zone: number; seam: number; rise?: number }[] = []
    const face = [1, 0.88, 0.76, 0.64, 0.52, 0.41, 0.31, 0.22, 0.15, 0.1].map((v) => v * (o.inner - 0.0005))
    const f = o.fillet
    for (const i of face) if (i > f * 1.02) rings.push({ inset: i, z: o.half, rise: o.front, zone: o.zones[0], seam: i - f * 0.9 })
    // A piped seam: a small bead between two valleys.
    for (const [i, z] of [[1.0, 0], [0.86, -0.004], [0.74, 0.0015], [0.62, -0.001], [0.52, -0.005]]) rings.push({ inset: f * i, z: o.half - f * (1 - Math.sqrt(Math.max(0, 1 - (1 - i) ** 2))) + z, zone: o.zones[0], seam: Math.abs(i - 0.74) * f + (i === 0.74 ? 0 : 0.003) })
    for (const a of [0.36, 0.2, 0.07, 0]) rings.push({ inset: f * a, z: o.half - f * (1 - Math.sqrt(1 - (1 - a) ** 2)), zone: o.zones[0], seam: f * (0.74 - a) + 0.003 })
    for (const a of [0, 0.1, 0.3, 0.62, 1]) rings.push({ inset: f * a, z: -o.half + f * (1 - Math.sqrt(1 - (1 - a) ** 2)), zone: o.zones[1], seam: 0.03 + f * a })
    for (const i of [0.28, 0.6, 1].map((v) => v * (o.inner - 0.0005))) if (i > f * 1.05) rings.push({ inset: i, z: -o.half - crown(i - f, o.rear), zone: o.zones[1], seam: 0.04 + i })
    const run: number[] = [0]
    for (let i = 0; i < n; i++) { const a = o.outline[i], b = o.outline[(i + 1) % n]; run.push(run[i] + Math.hypot(a[0] - b[0], a[1] - b[1])) }
    const L = rings.length, P = rings.map((r) => Array.from({ length: n + 1 }, (_, i) => new THREE.Vector3(...at(r.inset, r.z, i, r.rise))))
    const du = new THREE.Vector3(), dv = new THREE.Vector3(), nn = new THREE.Vector3()
    // The very middle faces the way the ring round it does on average.
    const slope = (r: number, i: number) => { du.subVectors(P[r][(i + 1) % n], P[r][(i + n - 1) % n]); dv.subVectors(P[r + 1][i], P[r - 1][i]); nn.crossVectors(dv, du).normalize(); if (o.flip) nn.negate(); return nn }
    const pole = (r: number) => { const sum = new THREE.Vector3(); for (let i = 0; i < n; i++) sum.add(slope(r ? L - 2 : 1, i)); nn.copy(sum.normalize()) }
    for (let r = 0; r < L; r++) for (let i = 0; i <= n; i++) {
      if (r === 0 || r === L - 1) pole(r)
      else slope(r, i)
      const ring = rings[r], worn = Math.exp(-(((ring.inset - 0.2 * f) / (0.4 * f)) ** 2))
      vertex(P[r][i].toArray(), nn.toArray(), ring.seam, run[i], ring.zone, !!o.hinge, !!o.right, worn)
    }
    for (let r = 0; r + 1 < L; r++) for (let i = 0; i < n; i++) {
      const a = start + r * (n + 1) + i, b = a + n + 1
      if (o.flip) index.push(a, a + 1, b, b, a + 1, b + 1)
      else index.push(a, b, a + 1, b, b + 1, a + 1)
    }
    const flats = face.filter((i) => i > f * 1.02).length, rear = L - (flats + 14)
    light.forEach((out, k) => {
      const rows = [
        [...Array(flats).keys()].filter((i) => i % 2 === 0 || i === flats - 1).concat([0, 1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 13].map((i) => flats + i), rear > 1 ? [L - 2, L - 1] : [L - 1]),
        [...Array(flats).keys()].filter((i) => i % 2 === 0 || i === flats - 1).concat([0, 2, 4, 6, 8, 9, 11, 13].map((i) => flats + i), rear > 1 ? [L - 2, L - 1] : [L - 1]),
        [0, flats >> 1, flats - 2, flats - 1, ...[0, 2, 4, 6, 8, 9, 11, 13].map((i) => flats + i), L - 1],
      ][k].filter((v, i, a) => v < L && a.indexOf(v) === i)
      const cols = sparse(o.outline, [0.0007, 0.0018, 0.004][k], [0.1, 0.16, 0.24][k])
      for (let r = 0; r + 1 < rows.length; r++) for (let c = 0; c + 1 < cols.length; c++) {
        const a = start + rows[r] * (n + 1) + cols[c], a1 = start + rows[r] * (n + 1) + cols[c + 1], b = start + rows[r + 1] * (n + 1) + cols[c], b1 = start + rows[r + 1] * (n + 1) + cols[c + 1]
        if (o.flip) out.push(a, a1, b, b, a1, b1); else out.push(a, b, a1, b, b1, a1)
      }
    })
  }
  // The back leans a little, and curls round the shoulders.
  const lean = (y: number) => (y - 0.45) * 0.13
  const back = backOutline(shape)
  pad({ outline: back.pts, middle: back.middle, inner: 0.32, half: 0.078, fillet: 0.058, front: 0.046, rear: 0.014, zones: [BACK, SHELL], flip: true,
    place: (x, y, z) => [x, y, -z + lean(y) - 0.15 * x * x] })
  // A soft pillow for the head
  if (shape === 'classic' || shape === 'royal') pad({ outline: roundRect(-0.315, 0.315, 0.80, 1.07, [0.09, 0.115, 0.115, 0.09], 56), middle: [0, 0.935], inner: 0.13, half: 0.036, fillet: 0.036, front: 0.034, rear: 0, zones: [PILLOW, PILLOW], flip: true,
    place: (x, y, z) => [x, y, -z - 0.112 + lean(y) - 0.15 * x * x] })
  // Cushion: outline in plan, z runs forwards. Its front edge rolls down.
  pad({ outline: roundRect(-0.348, 0.348, -0.045, 0.665, [0.02, 0.09, 0.09, 0.02], 56), middle: [0, 0.31], inner: 0.33, half: 0.094, fillet: 0.058, front: 0.036, rear: 0, zones: [CUSHION, CUSHION], hinge: true,
    place: (x, y, z) => [x, 0.385 + z - 0.034 * Math.max(0, (y - 0.44) / 0.22) ** 2 + 0.035 * (y / 0.66), -y] })
  // Front panel below it
  pad({ outline: roundRect(-0.348, 0.348, 0.075, 0.325, [0.03, 0.03, 0.03, 0.03], 32), middle: [0, 0.2], inner: 0.12, half: 0.05, fillet: 0.026, front: 0.012, rear: 0, zones: [CUSHION, CUSHION], flip: true,
    place: (x, y, z) => [x, y, -0.575 - z] })
  // Arms: outline from the side. The right one shows only at the end of a row.
  const top = 0.665, front = 0.715, bend = 0.095
  for (const s of [-1, 1]) {
    pad({ outline: roundRect(-0.035, front, 0.05, top, [0.03, bend, 0.05, 0.03], 52), middle: [0.34, 0.36], inner: 0.29, half: 0.097, fillet: 0.034, front: 0.004, rear: 0.004, zones: [ARM, ARM], right: s > 0,
      place: (x, y, z) => [s * 0.45 + z, y, -x] })
    // A band of polished wood, inlaid along the top and down over the front,
    // with a thin brass edge on both sides.
    const path: number[][] = [] // forwards, up, normal forwards, normal up, length so far
    const go = (x: number, y: number, nx: number, ny: number) => { const p = path[path.length - 1]; path.push([x, y, nx, ny, p ? p[4] + Math.hypot(x - p[0], y - p[1]) : 0]) }
    go(0.055, top, 0, 1)
    for (let i = 1; i <= 6; i++) go(0.055 + (front - bend - 0.055) * (i / 6), top, 0, 1)
    for (let i = 1; i <= 9; i++) { const a = (i / 9) * Math.PI / 2; go(front - bend + bend * Math.sin(a), top - bend + bend * Math.cos(a), Math.sin(a), Math.cos(a)) }
    for (let i = 1; i <= 4; i++) go(front, top - bend - (top - bend - 0.13) * (i / 4), 1, 0)
    const w = 0.062, h = 0.0075
    // across, height, normal across, normal up, zone
    const rim: number[][] = [[-w - 0.0045, -0.003, -1, 0, METAL], [-w - 0.0045, h - 0.001, -1, 0.5, METAL], [-w - 0.0035, h + 0.0006, -0.3, 1, METAL], [-w, h + 0.0006, 0, 1, METAL], [-w, h, -0.25, 1, WOOD], [-w + 0.006, h + 0.0016, -0.12, 1, WOOD], [0, h + 0.0026, 0, 1, WOOD], [w - 0.006, h + 0.0016, 0.12, 1, WOOD], [w, h, 0.25, 1, WOOD], [w, h + 0.0006, 0, 1, METAL], [w + 0.0035, h + 0.0006, 0.3, 1, METAL], [w + 0.0045, h - 0.001, 1, 0.5, METAL], [w + 0.0045, -0.003, 1, 0, METAL]]
    const start = position.length / 3, across = rim.length
    for (const [px, py, nx, ny, far] of path) for (const [x, y, u, v, z] of rim) { const l = Math.hypot(u, v); vertex([s * 0.45 + x, py + ny * y, -(px + nx * y)], [u / l, (ny * v) / l, -(nx * v) / l], 0.5, far, z, false, s > 0, x) }
    for (let i = 0; i + 1 < path.length; i++) for (let k = 0; k + 1 < across; k++) { const a = start + i * across + k, b = a + across; index.push(a, a + 1, b, b, a + 1, b + 1) }
    light.forEach((out, l) => {
      const rows = l > 1 ? [0, 6, 9, 12, 15, 19] : [0, 3, 6, 8, 10, 12, 15, 19], cols = l > 1 ? [0, 3, 4, 8, 9, 12] : [0, 2, 3, 4, 6, 8, 9, 10, 12]
      for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k + 1 < cols.length; k++) { const a = start + rows[i] * across + cols[k], a1 = start + rows[i] * across + cols[k + 1], b = start + rows[i + 1] * across + cols[k], b1 = start + rows[i + 1] * across + cols[k + 1]; out.push(a, a1, b, b, a1, b1) }
    })
    // Rounded ends
    for (const [i, turn] of [[0, 1], [path.length - 1, -1]]) { const [px, py, nx, ny, far] = path[i], c = vertex([s * 0.45, py, -px], [0, turn < 0 ? -1 : 0, turn > 0 ? 1 : 0], 0.5, far, METAL, false, s > 0, 0); for (let k = 0; k + 1 < across; k++) { const a = start + i * across + k; for (const out of [index, ...light]) turn > 0 ? out.push(c, a + 1, a) : out.push(c, a, a + 1) } }
    // Cup holder: a brass ring and a dark well, set into the wood.
    const c = [s * 0.45, top + 0.0095, -0.54], n = 32, first = position.length / 3
    const profile: [number, number, number, number, number][] = [
      // radius, height, normal out, normal up, zone
      [0.0525, -0.002, 1, 0.2, METAL], [0.052, 0.0025, 0.8, 0.6, METAL], [0.0495, 0.0045, 0.2, 1, METAL], [0.0455, 0.0045, -0.2, 1, METAL], [0.0425, 0.0025, -0.7, 0.7, METAL], [0.0415, -0.001, -1, 0.1, METAL],
      [0.0415, -0.001, -1, 0.1, DARK], [0.039, 0.0012, -1, 0.4, DARK], [0.0001, 0.001, 0, 1, DARK],
    ]
    for (const [r, h, no, nu, z] of profile) for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, l = Math.hypot(no, nu)
      vertex([c[0] + r * Math.cos(a), c[1] + h, c[2] + r * Math.sin(a)], [no * Math.cos(a) / l, nu / l, no * Math.sin(a) / l], 0.5, r / 0.0415, z, false, s > 0, 0)
    }
    for (let r = 0; r + 1 < profile.length; r++) if (r !== 5) for (let i = 0; i < n; i++) { const a = first + r * (n + 1) + i, b = a + n + 1; index.push(a, b, a + 1, b, b + 1, a + 1) }
    light.forEach((out, l) => {
      const rows = l > 1 ? [[0, 3, 5], [6, 8]] : [[0, 2, 3, 5], [6, 7, 8]], step = l > 1 ? 4 : l ? 2 : 1
      for (const set of rows) for (let r = 0; r + 1 < set.length; r++) for (let i = 0; i < n; i += step) { const a = first + set[r] * (n + 1) + i, b = first + set[r + 1] * (n + 1) + i; out.push(a, b, a + step, b, b + step, a + step) }
    })
  }
  // The switches that recline it: a brass plate with two keys, inside the left arm.
  const block = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, zone: number) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), s = position.length / 3; for (let i = 0; i < 24; i++) vertex([0, 1, 2].map((k) => g.attributes.position.array[i * 3 + k]), [0, 1, 2].map((k) => g.attributes.normal.array[i * 3 + k]), 0.5, 0, zone, false, false, 0); for (const i of g.index!.array) for (const out of [index, ...light]) out.push(s + i); g.dispose() }
  block(-0.356, 0.520, -0.585, -0.345, 0.572, -0.475, METAL)
  for (const z of [-0.578, -0.527]) { block(-0.346, 0.527, z, -0.3445, 0.565, z + 0.046, DARK); block(-0.346, 0.531, z + 0.004, -0.341, 0.561, z + 0.042, METAL) }
  // A dark plinth, so the seat stands on something.
  const box = new THREE.BoxGeometry(0.76, 0.09, 0.56).translate(0, 0.045, -0.27), base = position.length / 3
  for (let i = 0; i < 24; i++) vertex([0, 1, 2].map((k) => box.attributes.position.array[i * 3 + k]), [0, 1, 2].map((k) => box.attributes.normal.array[i * 3 + k]), 0.5, 0, DARK, false, false, 0)
  for (const i of box.index!.array) for (const out of [index, ...light]) out.push(base + i)

  const g = new THREE.InstancedBufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3))
  g.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 3))
  g.setAttribute('work', new THREE.Float32BufferAttribute(shade(position, normal, work, kind), 4))
  g.setIndex(index)
  g.userData.levels = [g.index, ...light.map((v) => new THREE.BufferAttribute(new Uint16Array(v), 1))]
  return g
}

// How much of its surroundings each point can see: the seat itself, its
// neighbours, the row in front and the floor. Marched through rounded boxes.
function shade(position: number[], normal: number[], work: number[], kind: number[]) {
  // Each seat: a thin round-shouldered back, a cushion, and arms between them.
  const box = (x: number, y: number, z: number, b: number[], r: number) => {
    const qx = Math.abs(x - b[0]) - b[3] + r, qy = Math.abs(y - b[1]) - b[4] + r, qz = Math.abs(z - b[2]) - b[5] + r
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(0, Math.max(qx, qy, qz)) - r
  }
  const sd = (x: number, y: number, z: number) => {
    let d = y
    for (const c of [-0.9, 0, 0.9]) {
      const r = y > 0.6 ? 0.15 : 0.03, qx = Math.abs(x - c) - 0.395 + r, qy = Math.abs(y - 0.62) - 0.5 + r
      const flat = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(0, Math.max(qx, qy)) - r, thick = Math.abs(z - (y - 0.45) * 0.13) - 0.035
      d = Math.min(d, Math.hypot(Math.max(flat, 0), Math.max(thick, 0)) + Math.min(0, Math.max(flat, thick)), box(x, y, z, [c, 0.215, -0.3, 0.335, 0.215, 0.32], 0.05))
    }
    for (const c of [-1.35, -0.45, 0.45, 1.35]) d = Math.min(d, box(x, y, z, [c, 0.325, -0.335, 0.085, 0.325, 0.36], 0.03))
    return d
  }
  const out = new Float32Array((position.length / 3) * 4), rays = 22
  const seen = new Map<string, number>()
  for (let i = 0; i * 3 < position.length; i++) {
    const [px, py, pz] = position.slice(i * 3, i * 3 + 3), [nx, ny, nz] = normal.slice(i * 3, i * 3 + 3)
    const key = [px, py, pz, nx, ny, nz].map((v) => v.toFixed(2)).join()
    let v = seen.get(key)
    if (v === undefined) {
      let sum = 0
      for (let k = 0; k < rays; k++) {
        const c = 1 - (2 * k + 1) / rays, a = 2.399963 * k, s = Math.sqrt(1 - c * c)
        let dx = nx + s * Math.cos(a) * 0.98, dy = ny + c * 0.98, dz = nz + s * Math.sin(a) * 0.98
        const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l
        let t = 0.025, open = 1
        for (let j = 0; j < 9 && t < 0.7; j++) {
          const d = sd(px + dx * t, py + dy * t, pz + dz * t)
          open = Math.min(open, (d * 7) / t)
          if (d < 0.002) { open = 0; break }
          t += Math.max(0.02, d)
        }
        sum += Math.max(0, Math.min(1, open))
      }
      seen.set(key, (v = sum / rays))
    }
    const zone = kind[i * 3]
    out.set([zone === 9 || zone === 7 ? Math.max(0.75, v) : Math.min(1, v * 1.12), work[i * 3], work[i * 3 + 1], work[i * 3 + 2]], i * 4)
  }
  return out
}
