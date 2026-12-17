import type { Film } from '../../contracts/types'
export const orbitSize = 12

export function catalog(films: readonly Film[], studio: boolean, query: string) {
  const field = studio ? 'studio_slug' : 'genre'
  const groups = new Map<string, Film[]>()
  const term = query.trim().toLowerCase()
  for (const film of films) {
    if (![film.title, film.genre, film.studio_slug].join(' ').toLowerCase().includes(term)) continue
    const name = film[field]
    if (!groups.has(name)) groups.set(name, [])
    groups.get(name)!.push(film)
  }
  return [...groups.values()].flatMap((group, ring) => group.map((film) => ({ film, ring })))
}
export type Orbit = ReturnType<typeof catalog>

// Project short elliptical orbits into two unobscured arcs. The lower right
// stays clear of the Co-Viewer on phones, even with a 200px-tall consent panel.
export function orbitPoint(i: number, count: number, ring: number, aspect: number, t: number) {
  const split = Math.ceil(count / 2),
    upper = i < split
  const p = upper ? (i + 0.5) / split : (i - split + 0.5) / (count - split)
  const angle = t * (0.22 + 0.025 * (ring % 5)) + i * 1.7 + ring
  const wave = Math.sin(angle)
  // Keep the entire holographic arc in front of the five-unit window arch.
  const depth = 3.5 + 0.325 * Math.cos(angle) + 0.175 * (ring % 3)
  const portrait = aspect < 1.6
  const x = portrait
    ? (upper ? 1.62 * p - 0.81 : 1.29 * p - 0.85) + 0.024 * wave
    : (upper ? 1 : -1) * (0.61 + 0.085 * Math.sin(Math.PI * p) + 0.028 * wave)
  const y = portrait
    ? (upper ? 0.843 : -0.482) + 0.035 * Math.cos(angle)
    : 0.925 - 1.42 * p + 0.035 * Math.cos(angle)
  return { x, y, depth }
}
