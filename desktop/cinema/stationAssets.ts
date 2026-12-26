import manifest from '../station-manifest.json'

// Files of the Orbital Station: from Cloudflare, checked, counted, and stopped when the visitor leaves.
type Entry = { path: string; hash: string; bytes: number }
const files: Record<string, Entry> = manifest.files
const pending = new Map<string, Promise<ArrayBuffer>>()
let visit = new AbortController()
let watch: (done: number, total: number) => void = () => {}
const got = new Map<string, number>()
// The files that must be there before the first picture. Creatures and close-ups are not counted.
const first = Object.keys(files).filter(name => !name.startsWith('cast-'))
const total = first.reduce((sum, name) => sum + files[name].bytes, 0)

export const stationBytes = total
export const watchStation = (f: typeof watch) => { watch = f }
// Call this when the venue closes: whatever is still coming in is cancelled, so nobody pays for a scene they left.
export function leaveStation() {
  visit.abort()
  visit = new AbortController()
  pending.clear()
  got.clear()
}
async function download(name: string) {
  const { path, hash, bytes } = files[name], stop = new AbortController(), { signal } = visit
  const leave = () => stop.abort(signal.reason)
  if (signal.aborted) leave()
  signal.addEventListener('abort', leave)
  // No limit on the whole download: 14 MB takes long on a slow line. Only silence of 20 seconds counts as a failure.
  let quiet = setTimeout(() => stop.abort(Error('Station file stalled')), 20000)
  try {
    const response = await fetch((location.protocol === 'https:' ? manifest.host : manifest.local) + '/' + path, {
      credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer', signal: stop.signal,
    })
    if (!response.ok || !response.body) throw Error('Station file unavailable')
    const out = new Uint8Array(bytes), reader = response.body.getReader()
    let at = 0
    for (;;) {
      const { done, value } = await reader.read()
      stop.signal.throwIfAborted()
      if (done) break
      if (at + value.length > bytes) throw Error('Station file has the wrong size')
      out.set(value, at)
      at += value.length
      clearTimeout(quiet)
      quiet = setTimeout(() => stop.abort(Error('Station file stalled')), 20000)
      if (!name.startsWith('cast-')) {
        got.set(name, at)
        watch([...got.values()].reduce((a, b) => a + b, 0), total)
      }
    }
    if (at !== bytes) throw Error('Station file is incomplete')
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', out))
    if (Array.from(digest, b => b.toString(16).padStart(2, '0')).join('') !== hash) throw Error('Station file failed its check')
    stop.signal.throwIfAborted()
    return out.buffer
  } catch (error) {
    stop.abort()
    throw error
  } finally {
    clearTimeout(quiet)
    signal.removeEventListener('abort', leave)
  }
}
export function loadStation(name: string): Promise<ArrayBuffer> {
  if (!Object.hasOwn(files, name)) return Promise.reject(Error('Unknown station file ' + name))
  const hit = pending.get(name)
  if (hit) return hit
  const task = download(name)
  pending.set(name, task)
  // The browser's own cache keeps the bytes. Here only double requests are joined, so memory is free again afterwards.
  const forget = () => { if (pending.get(name) === task) pending.delete(name) }
  task.then(forget, forget)
  return task
}
