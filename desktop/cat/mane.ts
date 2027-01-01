// Long hair: guides that want to keep their groomed shape, and lag behind when she moves.
import { inv, mul, sub, turn, type Quat, type V3 } from './math'
import type { Head, Rig } from './rig'
export function createMane(h: Head, points: Int16Array, rig: Rig) {
  const { n, k: K } = h.guides, count = n * K
  const P = (set: number, i: number): V3 => { const o = (set * count + i) * 3; return [points[o] * .01, points[o + 1] * .01, points[o + 2] * .01] }
  // groomed shape relative to head and chest, for both postures
  const local = [0, 1].map(s => {
    const H = rig.held[s].head, C = rig.held[s].spine01, a = new Float32Array(count * 3), b = new Float32Array(count * 3), w = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const p = P(s, i), u = turn(inv(H.q), sub(p, H.p)), v = turn(inv(C.q), sub(p, C.p)), t = Math.max(0, Math.min(1, (H.p[1] - 1 - p[1]) / 30))
      a.set(u, i * 3); b.set(v, i * 3); w[i] = h.guides.kind[Math.floor(i / K)] === 0 ? 0 : t * t * (3 - 2 * t) * .86
    }
    return { a, b, w }
  })
  const seg = new Float32Array(count), x = new Float32Array(count * 3), old = new Float32Array(count * 3), goal = new Float32Array(count * 3)
  const texture = new Float32Array(K * n * 2 * 4)
  let ready = false, spare = 0, clock = 0
  const mat = (q: Quat, p: V3) => { const X = turn(q, [1, 0, 0]), Y = turn(q, [0, 1, 0]), Z = turn(q, [0, 0, 1]); return [X[0], Y[0], Z[0], p[0], X[1], Y[1], Z[1], p[1], X[2], Y[2], Z[2], p[2]] }
  // hair lies on the head down to about the ears; from there it hangs freely
  const leave = [0, 1].map(s => { const o = new Uint8Array(n); for (let g = 0; g < n; g++) { let k = 1; while (k < K - 2 && local[s].a[(g * K + k) * 3 + 1] > 3.5) k++; o[g] = h.guides.kind[g] === 0 ? Math.max(k, 5) : k } return o })
  const loose = (k: number, from: number, long: number) => { const t = Math.max(0, Math.min(1, (k - from) / (K * .30))); return .9 * t * t * (3 - 2 * t) * long }
  function aim(stand: number) {
    const hi = rig.id.head, H = mat(rig.rot[hi], rig.at[hi]), C = mat(rig.rot[rig.id.spine01], rig.at[rig.id.spine01])
    goal.fill(0)
    for (let s = 0; s < 2; s++) {
      const f = s ? stand : 1 - stand; if (f <= 0) continue
      const { a, b, w } = local[s]
      // what the head has turned since the hair was combed, and how much of that is a plain turn to the side
      const q = mul(rig.rot[hi], inv(rig.held[s].head.q)), l = Math.hypot(q[1], q[3]) || 1, T = mat(mul([0, q[1] / l, 0, q[3] / l], rig.held[s].head.q), [0, 0, 0])
      for (let g = 0, i = 0, o = 0; g < n; g++) {
        const from = leave[s][g], r = o + from * 3, rx = H[0] * a[r] + H[1] * a[r + 1] + H[2] * a[r + 2] + H[3], ry = H[4] * a[r] + H[5] * a[r + 1] + H[6] * a[r + 2] + H[7], rz = H[8] * a[r] + H[9] * a[r + 1] + H[10] * a[r + 2] + H[11], long = Math.min(1, h.guides.len[g] / 26)
        for (let k = 0; k < K; k++, i++, o += 3) {
          const c = w[i], m = loose(k, from, long), ax = a[o], ay = a[o + 1], az = a[o + 2], dx = ax - a[r], dy = ay - a[r + 1], dz = az - a[r + 2], bx = b[o], by = b[o + 1], bz = b[o + 2]
          // hanging freely from its root: turned with the head, but never tilted
          const hx = H[0] * ax + H[1] * ay + H[2] * az + H[3], hy = H[4] * ax + H[5] * ay + H[6] * az + H[7], hz = H[8] * ax + H[9] * ay + H[10] * az + H[11]
          const px = hx + (rx + T[0] * dx + T[1] * dy + T[2] * dz - hx) * m, py = hy + (ry + T[4] * dx + T[5] * dy + T[6] * dz - hy) * m, pz = hz + (rz + T[8] * dx + T[9] * dy + T[10] * dz - hz) * m
          goal[o] += f * (px + (C[0] * bx + C[1] * by + C[2] * bz + C[3] - px) * c * (1 - .45 * m)); goal[o + 1] += f * (py + (C[4] * bx + C[5] * by + C[6] * bz + C[7] - py) * c * (1 - .45 * m)); goal[o + 2] += f * (pz + (C[8] * bx + C[9] * by + C[10] * bz + C[11] - pz) * c * (1 - .45 * m))
        }
      }
    }
    // and it stays outside the head
    const e = h.eye, base = rig.rest[hi], S = e.scale, c0: V3 = [e.origin[0] - base[0], e.origin[1] - base[1] - .6 * S, e.origin[2] - base[2] - .2 * S]
    const mid = turn(rig.rot[hi], c0), mx = mid[0] + H[3], my = mid[1] + H[7], mz = mid[2] + H[11], far = (9.3 * S) ** 2, low = my - 12 * S
    for (let g = 0; g < n; g++) if (h.guides.kind[g] > 0) for (let k = 2; k < K; k++) {
      const o = (g * K + k) * 3, wx = goal[o] - mx, wy = goal[o + 1] - my, wz = goal[o + 2] - mz
      if (goal[o + 1] < low) break
      if (wx * wx + wy * wy + wz * wz > far) continue
      const x = (H[0] * wx + H[4] * wy + H[8] * wz) / (7.7 * S), y = (H[1] * wx + H[5] * wy + H[9] * wz) / (8.9 * S), z = (H[2] * wx + H[6] * wy + H[10] * wz) / (8.6 * S), d = Math.sqrt(x * x + y * y + z * z)
      if (d >= 1.04 || d < .01) continue
      const u = 1.04 / d - 1, px = x * u * 7.7 * S, py = y * u * 8.9 * S, pz = z * u * 8.6 * S
      goal[o] += H[0] * px + H[1] * py + H[2] * pz; goal[o + 1] += H[4] * px + H[5] * py + H[6] * pz; goal[o + 2] += H[8] * px + H[9] * py + H[10] * pz
    }
  }
  const gusts = new Float32Array(64), holds = Float32Array.from({ length: K }, (_, k) => .018 + .30 * (1 - k / (K - 1)) ** 2.4)
  function step(wind: V3) {
    for (let i = 0; i < 64; i++) gusts[i] = .5 + .5 * Math.sin(clock * 1.7 + i * .0982)
    const wx = wind[0] * .018, wy = wind[1] * .018, wz = wind[2] * .018
    for (let g = 0; g < n; g++) {
      const fringe = h.guides.kind[g] === 0
      for (let k = 0; k < K; k++) {
        const o = (g * K + k) * 3, gx = goal[o], gy = goal[o + 1], gz = goal[o + 2], nx = x[o], ny = x[o + 1], nz = x[o + 2]
        if (k < 2) { old[o] = nx; old[o + 1] = ny; old[o + 2] = nz; x[o] = gx; x[o + 1] = gy; x[o + 2] = gz; continue }
        const keep = fringe ? .30 : holds[k], puff = gusts[(g * 7 + k * 3) & 63] * k / (K - 1)
        let vx = (nx - old[o]) * .90, vy = (ny - old[o + 1]) * .90, vz = (nz - old[o + 2]) * .90
        vx = vx > 3 ? 3 : vx < -3 ? -3 : vx; vy = vy > 3 ? 3 : vy < -3 ? -3 : vy; vz = vz > 3 ? 3 : vz < -3 ? -3 : vz
        old[o] = nx; old[o + 1] = ny; old[o + 2] = nz
        // keep every piece as long as it is
        const ax = x[o - 3], ay = x[o - 2], az = x[o - 1], lx = gx - goal[o - 3], ly = gy - goal[o - 2], lz = gz - goal[o - 1]
        const dx = nx + vx + (gx - nx) * keep + wx * puff - ax, dy = ny + vy + (gy - ny) * keep + wy * puff - ay, dz = nz + vz + (gz - nz) * keep + wz * puff - az
        const f = Math.sqrt(lx * lx + ly * ly + lz * lz) / (Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6)
        x[o] = ax + dx * f; x[o + 1] = ay + dy * f; x[o + 2] = az + dz * f
      }
      // no kinks: every point stays near the line between its neighbours
      for (let k = K - 2; k > 1; k--) {
        const o = (g * K + k) * 3
        x[o] += ((x[o - 3] + x[o + 3]) / 2 - x[o]) * .22; x[o + 1] += ((x[o - 2] + x[o + 4]) / 2 - x[o + 1]) * .22; x[o + 2] += ((x[o - 1] + x[o + 5]) / 2 - x[o + 2]) * .22
      }
    }
  }
  function frames() {
    const hx = rig.at[rig.id.head][0], hy = rig.at[rig.id.head][1] + 4, hz = rig.at[rig.id.head][2] - .01
    for (let g = 0; g < n; g++) {
      let sx = 1, sy = 0, sz = 0
      for (let k = 0; k < K; k++) {
        const o = (g * K + k) * 3, A = (g * K + Math.max(0, k - 1)) * 3, B = (g * K + Math.min(K - 1, k + 1)) * 3
        let tx = x[B] - x[A], ty = x[B + 1] - x[A + 1], tz = x[B + 2] - x[A + 2], l = 1 / (Math.sqrt(tx * tx + ty * ty + tz * tz) + 1e-9); tx *= l; ty *= l; tz *= l
        if (!k) { const rx = x[o] - hx, ry = x[o + 1] - hy, rz = x[o + 2] - hz; sx = ty * rz - tz * ry; sy = tz * rx - tx * rz; sz = tx * ry - ty * rx }
        // carry the side along: drop what has turned into the strand's own direction
        const d = sx * tx + sy * ty + sz * tz; sx -= tx * d; sy -= ty * d; sz -= tz * d; l = 1 / (Math.sqrt(sx * sx + sy * sy + sz * sz) + 1e-9); sx *= l; sy *= l; sz *= l
        const q = (g * 2 * K + k) * 4, r = q + K * 4; texture[q] = x[o]; texture[q + 1] = x[o + 1]; texture[q + 2] = x[o + 2]; texture[q + 3] = 1 + h.guides.kind[g]; texture[r] = sx; texture[r + 1] = sy; texture[r + 2] = sz
      }
    }
  }
  return { texture, K, n, update(dt: number, stand: number, wind: V3) {
    aim(stand)
    if (!ready) { x.set(goal); old.set(goal); ready = true }
    spare += Math.min(.06, dt); while (spare >= 1 / 60) { spare -= 1 / 60; clock += 1 / 60; step(wind) }
    frames()
  }, reset() { ready = false } }
}
export type Mane = ReturnType<typeof createMane>
