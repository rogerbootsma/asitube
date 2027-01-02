// Your own body in the Cadillac comes from the same module and the same files as the people of the Classic Cinema.
import { quiet } from './catAssets'
declare const __SEAT_PEOPLE__: string
const version = '?v=' + __SEAT_PEOPLE__
let retries = 0
async function shape(code: string) {
  const response = await fetch('/people/' + code + '.json' + version, { credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(45000) })
  if (!response.ok) throw Error('Body unavailable')
  return response.json()
}
export function loadBody(three: object) {
  return quiet().then(() => import('/people.js' + version + (retries ? '&retry=' + retries : '')) as Promise<typeof import('./seatPeople')>)
    .then(m => m.makeRider(shape, three)).catch(error => { retries++; throw error })
}
