export const venues = { desert: 'Cadillac in Space', ocean: 'Open Sea', classic: 'Classic Cinema', station: 'Orbital Station', house: 'Cloud House' } as const
export type Venue = keyof typeof venues
const routes = { house: 'clouds', station: 'station', classic: 'cinema', ocean: 'sea', desert: 'cadillac' }
const legacy = { house: 'clouds', station: 'station', classic: 'cinema', ocean: 'sea', desert: 'desert' }
const choices = Object.keys(routes) as Venue[]
export const venuePath = (venue: Venue) => '/' + routes[venue] + '/'
export function requestedVenue(url: URL) {
  return choices.find(id => url.pathname.replace(/\/?(?:index\.html)?$/, '/') === venuePath(id))
    ?? choices.find(id => url.searchParams.has(legacy[id]))
}
export function venueUrl(url: URL, venue: Venue) {
  const next = new URL(url)
  const watch = url.pathname.match(/^\/watch\/yt\/([\w-]{11})\/$/)
  next.pathname = venuePath(venue)
  for (const key of Object.values(legacy)) next.searchParams.delete(key)
  if (watch) next.searchParams.set('film',watch[1])
  return next
}
export function recalledRoom(): Venue {
  const route = requestedVenue(new URL(location.href))
  if (route) return route
  try {
    const saved = sessionStorage.getItem('asi:venue')
    if (saved && Object.hasOwn(venues, saved)) return saved as Venue
  } catch {}
  return 'desert'
}
export function rememberVenue(venue: Venue) {
  try { sessionStorage.setItem('asi:venue', venue) } catch {}
}
