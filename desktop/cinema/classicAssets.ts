import manifest from '../classic-manifest.json'

type Room = typeof import('../classic/prototypes/classic/cinema')
type Guests = typeof import('../classic/prototypes/audience/audience')
// Injected by the split build. No static scene import in the desktop application.
declare const __CLASSIC_VERSION__: string
const version = '?v=' + __CLASSIC_VERSION__
function lazyModule<T>(path: string) {
  let pending: Promise<T> | undefined
  let retries = 0
  return () => {
    // Browsers can remember a failed module URL. Only retries get a fresh URL.
    const url = path + version + (retries ? '&retry=' + retries : '')
    return pending ??= import(url).catch(error => {
      pending = undefined
      retries++
      throw error
    })
  }
}
export const loadClassicRoom = lazyModule<Room>('/classic.js')
export const loadClassicGuests = lazyModule<Guests>('/guests.js')

export async function loadCabinCast() {
  const { cabinCast } = await loadClassicGuests()
  return cabinCast(loadClassicAsset)
}

const pending = new Map<string, Promise<ArrayBuffer>>()
const files: Record<string, {filename: string, hash: string, bytes: number}> = manifest.files
async function download(name: string) {
  const file = files[name]
  const origin = location.protocol === 'https:' ? manifest.host : ''
  const response = await fetch(origin + '/' + file.filename, {
    credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(45000),
  })
  if (!response.ok) throw Error('Classic asset unavailable')
  const buffer = await response.arrayBuffer()
  if (buffer.byteLength !== file.bytes) throw Error('Incomplete Classic asset')
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', buffer))
  if (Array.from(digest, b => b.toString(16).padStart(2, '0')).join('') !== file.hash)
    throw Error('Classic asset integrity check failed')
  return buffer
}
export function loadClassicAsset(name: string): Promise<ArrayBuffer> {
  if (!Object.hasOwn(files, name)) return Promise.reject(Error('Unknown Classic asset'))
  const hit = pending.get(name)
  if (hit) return hit
  const task = download(name)
  pending.set(name, task)
  // Keep the prefetched light. Release large cast buffers after the renderer takes them.
  task.then(() => { if (name !== 'light.bin') pending.delete(name) }, () => pending.delete(name))
  return task
}
