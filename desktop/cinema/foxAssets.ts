// The white fox is a separate module with two model files, fetched the first
// time someone invites her into the Cadillac.
declare const __FOX_VERSION__: string
const version = '?v=' + __FOX_VERSION__
let pending: Promise<import('../fox/cadillac').CadillacFox> | undefined, retries = 0
async function file(name: string) {
  const response = await fetch('/fox/' + name + version, { credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(45000) })
  if (!response.ok) throw Error('Fox file unavailable')
  return response.arrayBuffer()
}
export function loadFox() {
  const path = '/fox.js' + version + (retries ? '&retry=' + retries : '')
  return pending ??= (import(path) as Promise<typeof import('../fox/cadillac')>).then(m => m.cadillacFox(file))
    .catch(error => { retries++; throw error }).finally(() => { pending = undefined })
}
