// The four-tailed cat is a separate module with one model file. She belongs to the opening crew,
// so she waits until the page itself is complete and the browser has a quiet moment.
declare const __CAT_VERSION__: string
const version = '?v=' + __CAT_VERSION__
let pending: Promise<import('../cat/cadillac').CadillacCat> | undefined, retries = 0
async function file(name: string) {
  const response = await fetch('/cat/' + name + version, { credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(45000) })
  if (!response.ok) throw Error('Cat file unavailable')
  return response.arrayBuffer()
}
export async function quiet() {
  if (document.readyState !== 'complete') await new Promise(go => addEventListener('load', go, { once: true }))
  await new Promise<unknown>(go => 'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 300))
}
export function loadCat() {
  return pending ??= quiet().then(() => import('/cat.js' + version + (retries ? '&retry=' + retries : '')) as Promise<typeof import('../cat/cadillac')>)
    .then(m => m.cadillacCat(file)).catch(error => { retries++; throw error }).finally(() => { pending = undefined })
}
