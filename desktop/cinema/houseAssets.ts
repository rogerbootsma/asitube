import {loadStation, leaveStation} from './stationAssets'

// The house comes with the site itself, in one file. The creatures are those of the station, from Cloudflare.
declare const __HOUSE_BYTES__: number, __HOUSE_MODEL__: string
export const houseBytes = __HOUSE_BYTES__
let visit = new AbortController()
let watch: (share: number) => void = () => {}
export const watchHouse = (f: typeof watch) => { watch = f }
export function leaveHouse() {
  visit.abort()
  visit = new AbortController()
  leaveStation()
}
export async function loadHouse(name: string): Promise<ArrayBuffer> {
  if (name !== 'house.bin') return loadStation(name)
  const stop = new AbortController(), {signal} = visit, leave = () => stop.abort(signal.reason)
  signal.addEventListener('abort', leave)
  let quiet = setTimeout(() => stop.abort(Error('House file stalled')), 20000)
  try {
    const response = await fetch('/house/house.bin?v=' + __HOUSE_MODEL__, {credentials: 'omit', redirect: 'error', signal: stop.signal})
    if (!response.ok || !response.body) throw Error('House file unavailable')
    const out = new Uint8Array(houseBytes), reader = response.body.getReader()
    let at = 0
    for (;;) {
      const {done, value} = await reader.read()
      if (done) break
      if (at + value.length > houseBytes) throw Error('House file has the wrong size')
      out.set(value, at)
      at += value.length
      watch(at / houseBytes)
      clearTimeout(quiet)
      quiet = setTimeout(() => stop.abort(Error('House file stalled')), 20000)
    }
    if (at !== houseBytes) throw Error('House file is incomplete')
    return out.buffer
  } finally {
    clearTimeout(quiet)
    signal.removeEventListener('abort', leave)
  }
}
