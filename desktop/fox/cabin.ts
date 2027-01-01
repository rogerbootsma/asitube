// What every animal that draws itself needs to know about the Cadillac. Car space: metres, +X right, -Z ahead.
import type { Light, V3 } from './fox'

export type CabinLight = {
  solar?: V3; solarColor?: V3; cabin?: V3; dim?: number; screenL?: V3; screenR?: V3; screenDir?: V3; rightDir?: V3
  rim?: { intensity: number; saturation: number } | null
}
export const ease = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
export const box = (p: V3, c: V3, h: V3, r: number) => {
  const q = [0, 1, 2].map(i => Math.abs(p[i] - c[i]) - h[i] + r)
  return Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(q[0], q[1], q[2]), 0) - r
}
// Measured on the car: cushions, backrests with headrests, doors.
export const solids = (p: V3) => Math.min(
  box(p, [0, .47, -.13], [.72, .10, .29], .05), box([p[0], p[1], p[2] - .16 * (p[1] - .8)], [0, .80, .29], [.71, .29, .085], .06),
  box(p, [0, .47, .79], [.70, .11, .28], .05), box([p[0], p[1], p[2] - .2 * (p[1] - .8)], [0, .78, 1.20], [.70, .26, .09], .06),
  box([Math.abs(p[0]), p[1], p[2]], [.95, .55, .2], [.13, .42, 1.3], .05))

// A line over cushion and backrest, for her shadow: [height, depth].
export const frontSeat: [number, number][] = [[.50, -.43], [.57, -.40], [.57, .14], [.60, .17], [.80, .205], [1.05, .245], [1.09, .28], [1.09, .38]]
export const rearSeat: [number, number][] = [[.50, .50], [.58, .53], [.58, 1.05], [.61, 1.075], [.78, 1.11], [.99, 1.155], [1.035, 1.19], [1.035, 1.29]]
// From the site's light values to a small studio light around the fox.
export function cabinLight(l: CabinLight, tint?: V3): Light {
  const dim = l.dim ?? 0, sun = l.solarColor ?? [0, 0, 0], power = Math.max(...sun), night = l.cabin && l.cabin[2] > 0 ? 1 : 0
  const keep = 1 - .55 * dim, base = .76 * keep, seen = !!l.solar && power > .02, strong = seen ? ease(.45, 1.15, power) : 0
  // A strong sun is the main light. A weak or distant one draws a warm edge
  // around her, while the soft light of the cabin models the fur.
  const soft: V3 = [-.45, .80, .40], dir = [0, 1, 2].map(i => soft[i] * (1 - strong) + (l.solar?.[i] ?? 0) * strong) as V3, n = Math.hypot(...dir) || 1
  const mild: V3 = night ? [.86, .91, .98] : [1, .97, .92], cool: V3 = [.20, .27, .38], warm = seen ? 1 - strong : 0
  return {
    keyDir: [dir[0] / n, dir[1] / n, dir[2] / n], keyColor: [0, 1, 2].map(i => mild[i] * base * (1 - .45 * strong - .16 * warm) + sun[i] * (.25 + .6 * strong)) as V3,
    // Light vinyl and leather throw a warm glow up into her coat.
    skyColor: [.35 * keep, .40 * keep, .50 * keep], groundColor: [.30 * keep, .245 * keep, .215 * keep],
    backDir: seen ? l.solar! : [.35, .25, -.9], backColor: [0, 1, 2].map(i => cool[i] * keep * (1 - .6 * warm) + sun[i] * 1.4 * warm) as V3,
    screenL: (l.screenL ?? [0, 0, 0]).map(v => v * dim * .9) as V3, screenR: (l.screenR ?? [0, 0, 0]).map(v => v * dim * .9) as V3,
    screenDir: l.screenDir ?? [0, 0, -1], rightDir: l.rightDir ?? [1, 0, 0], upDir: [0, 1, 0],
  }
}

