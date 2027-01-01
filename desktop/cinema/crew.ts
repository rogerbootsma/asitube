// Who is in the Cadillac when somebody opens the site for the first time.
// Guests: front right, rear left, rear right.
export const opening = {
  driver: 'produce:004',                 // One Eyed Russet
  guests: ['produce:536', 'cat', ''],    // Peach Romcom, the four-tailed cat
}
// On a narrow screen the seat beside you is out of sight, so the cat is not loaded there by herself.
export const firstGuests = () => opening.guests.map(id => id === 'cat' && !matchMedia('(min-width: 900px)').matches ? '' : id)
// Nobody has chosen anybody yet.
export const untouched = (driver: string, guests: string[]) =>
  driver === opening.driver && guests.every((id, i) => id === opening.guests[i] || id === '' && opening.guests[i] === 'cat')
// Earlier versions of the site also saved empty seats when nobody had chosen them.
type Saved = { v?: number; seat: number; guests: string[] }
export const settle = ({ v, seat, guests }: Saved) => ({ seat, guests: v !== 2 && !guests.some(Boolean) ? firstGuests() : guests })
