// Finds the sewn seams in upholstery from its shape alone. A seam is a valley
// line: the surface folds inwards there and nowhere more than on the line.
// Every vertex then learns how far it is from the nearest seam (metres) and
// how far along that seam it sits, so a shader can sew real stitches beside it.
export const reach = 0.045

export function seams(position: Float32Array, normal: Float32Array, index: ArrayLike<number>, sharp = 60) {
  const count = position.length / 3
  // Weld corners that were split for shading, so seams run on across them.
  const ids = new Map<number, number>(), weld = new Uint32Array(count), first: number[] = []
  for (let i = 0; i < count; i++) {
    const x = Math.round(position[3 * i] * 2e4) + 32768,
      y = Math.round(position[3 * i + 1] * 2e4) + 32768,
      z = Math.round(position[3 * i + 2] * 2e4) + 65536
    const key = (x * 65536 + y) * 131072 + z
    let id = ids.get(key)
    if (id === undefined) ids.set(key, (id = first.push(i) - 1))
    weld[i] = id
  }
  const n = first.length
  const P = new Float32Array(3 * n), N = new Float32Array(3 * n)
  first.forEach((i, k) => { for (let c = 0; c < 3; c++) P[3 * k + c] = position[3 * i + c] })
  for (let i = 0; i < count; i++) for (let c = 0; c < 3; c++) N[3 * weld[i] + c] += normal[3 * i + c]
  for (let i = 0; i < n; i++) {
    const l = Math.hypot(N[3 * i], N[3 * i + 1], N[3 * i + 2]) || 1
    N[3 * i] /= l; N[3 * i + 1] /= l; N[3 * i + 2] /= l
  }
  // Neighbours as a compact list. Triangles list each inner edge twice.
  const start = new Uint32Array(n + 1)
  for (let i = 0; i < index.length; i++) start[weld[index[i]] + 1] += 2
  for (let i = 0; i < n; i++) start[i + 1] += start[i]
  const near = new Uint32Array(start[n]), fill = start.slice()
  for (let i = 0; i < index.length; i += 3) {
    const a = weld[index[i]], b = weld[index[i + 1]], c = weld[index[i + 2]]
    near[fill[a]++] = b; near[fill[a]++] = c
    near[fill[b]++] = a; near[fill[b]++] = c
    near[fill[c]++] = a; near[fill[c]++] = b
  }
  // Bend across the sharpest direction: negative folds in, positive folds out.
  const bend = new Float32Array(n), swell = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    let lo = 0, hi = 0
    for (let e = start[i]; e < start[i + 1]; e++) {
      const j = near[e]
      if (j === i) continue
      let d = 0, l = 0
      for (let c = 0; c < 3; c++) {
        const s = P[3 * j + c] - P[3 * i + c]
        l += s * s
        d += s * (N[3 * j + c] - N[3 * i + c])
      }
      if (l < 1e-9) continue
      d /= l
      if (d < lo) lo = d
      if (d > hi) hi = d
    }
    bend[i] = lo; swell[i] = hi
  }
  const crease = new Uint8Array(n)
  for (let i = 0; i < n; i++) {
    if (bend[i] > -sharp) continue
    let keep = 1
    for (let e = start[i]; e < start[i + 1]; e++) if (bend[near[e]] < 1.22 * bend[i]) { keep = 0; break }
    crease[i] = keep
  }
  // Join crease vertices into lines. Short fragments are wrinkles, not seams.
  const along = new Float32Array(n).fill(-1)
  const chains: number[] = []
  for (let seed = 0; seed < n; seed++) {
    if (!crease[seed] || along[seed] >= 0) continue
    // Start from an end: walk once from anywhere, then again from the last one.
    let from = seed, members: number[] = [], length = 0
    for (let lap = 0; lap < 2; lap++) {
      for (const m of members) along[m] = -1
      members = [from]; along[from] = 0
      for (let q = 0; q < members.length; q++) {
        const i = members[q]
        for (let e = start[i]; e < start[i + 1]; e++) {
          const j = near[e]
          if (!crease[j] || along[j] >= 0) continue
          along[j] = along[i] + Math.hypot(P[3 * j] - P[3 * i], P[3 * j + 1] - P[3 * i + 1], P[3 * j + 2] - P[3 * i + 2])
          members.push(j)
        }
      }
      from = members[members.length - 1]
      length = along[from]
    }
    if (length < 0.05) for (const m of members) crease[m] = 0
    else for (const m of members) for (let e = start[m]; e < start[m + 1]; e++) {
      const j = near[e]
      if (j > m && crease[j]) chains.push(m, j)
    }
  }
  // Grow outwards from the seams, nearest first, measuring to the real line.
  const best = new Float32Array(n).fill(reach), param = new Float32Array(n), owner = new Int32Array(n).fill(-1)
  const buckets: number[][] = Array.from({ length: 91 }, () => [])
  function offer(i: number, s: number) {
    const a = chains[s], b = chains[s + 1]
    let ab = 0, t = 0
    for (let c = 0; c < 3; c++) {
      const u = P[3 * b + c] - P[3 * a + c]
      ab += u * u
      t += u * (P[3 * i + c] - P[3 * a + c])
    }
    t = Math.min(1, Math.max(0, ab ? t / ab : 0))
    let d = 0
    for (let c = 0; c < 3; c++) d += (P[3 * a + c] + t * (P[3 * b + c] - P[3 * a + c]) - P[3 * i + c]) ** 2
    d = Math.sqrt(d)
    if (d >= best[i] - 1e-7) return
    best[i] = d
    owner[i] = s
    param[i] = along[a] + t * (along[b] - along[a])
    buckets[Math.min(90, Math.floor((d / reach) * 90))].push(i)
  }
  for (let s = 0; s < chains.length; s += 2) { offer(chains[s], s); offer(chains[s + 1], s) }
  for (const bucket of buckets) for (let q = 0; q < bucket.length; q++) {
    const i = bucket[q], s = owner[i]
    for (let e = start[i]; e < start[i + 1]; e++) offer(near[e], s)
  }
  const seam = new Float32Array(2 * count), edge = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    seam[2 * i] = best[weld[i]]
    seam[2 * i + 1] = param[weld[i]]
    edge[i] = Math.min(1, Math.max(0, (swell[weld[i]] - 25) / 160))
  }
  return { seam, edge, lines: chains.length / 2 }
}
