import { parsePerson, randomPerson } from './people/list'

// Who is in the Cadillac when somebody opens the site for the first time.
// Guests: front right, rear left, rear right.
export const opening = {
  driver: 'produce:004',                 // One Eyed Russet
  guests: ['produce:536', 'cat', ''],    // Peach Romcom, the four-tailed cat
}
// On a narrow screen the seat beside you is out of sight, so the cat is not loaded there by herself.
export const firstGuests = () => opening.guests.map(id => id === 'cat' && !matchMedia('(min-width: 900px)').matches ? '' : id)
// And who are you? Anybody at all. Look down and see; the Seats menu knows many others.
// A first visitor wears something that lies well on a low car seat; short and tight clothes are for choosing.
const snug = new Set(['cocktail', 'datemini', 'slip', 'funnel', 'slit', 'blazer', 'crop', 'coatdress'])
export function firstBody(random = Math.random) {
  const sex = random() < .5 ? 'f' : 'm'
  let id = randomPerson(sex, null, random)
  for (let i = 0; i < 40 && snug.has(parsePerson(id)!.outfit); i++) id = randomPerson(sex, null, random)
  return id
}
// Nobody has chosen anybody yet.
export const untouched = (driver: string, guests: string[]) =>
  driver === opening.driver && guests.every((id, i) => id === opening.guests[i] || id === '' && opening.guests[i] === 'cat')
// Earlier versions of the site also saved empty seats when nobody had chosen them.
type Saved = { v?: number; seat: number; guests: string[] }
export const settle = ({ v, seat, guests }: Saved) => ({ seat, guests: v !== 2 && !guests.some(Boolean) ? firstGuests() : guests })
