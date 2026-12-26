// The static desktop export has no shared contracts package at runtime.
export const venues = { desert: 'Cadillac in Space', ocean: 'Open Sea', classic: 'Classic Cinema' } as const
export type Venue = keyof typeof venues
const routes = { classic: 'cinema', ocean: 'sea', desert: 'desert' }
export function requestedVenue(params: URLSearchParams) {
  return (Object.keys(routes) as Venue[]).find(id => params.has(routes[id]))
}
export function recalledRoom(): Venue {
  const route = requestedVenue(new URLSearchParams(location.search))
  if (route) return route
  try {
    const saved = sessionStorage.getItem('asi:venue')
    if (saved && Object.hasOwn(venues, saved)) return saved as Venue
  } catch {}
  return 'desert'
}
export function rememberVenue(venue: Venue) {
  try { sessionStorage.setItem('asi:venue', venue) } catch {}
  // An explicit deep link must follow a subsequent manual choice, even on refresh.
  const url = new URL(location.href)
  const prior = requestedVenue(url.searchParams)
  if (prior && prior !== venue) {
    for (const key of Object.values(routes)) url.searchParams.delete(key)
    url.searchParams.set(routes[venue], '')
    history.replaceState(history.state, '', url)
  }
}
