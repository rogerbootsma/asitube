/** The release this page belongs to, as ?v=... */
export function siteVersion(): string {
  // Asked for when needed. The bundler starts modules late, when currentScript is
  // already null, and an unversioned file can come from an older release.
  const entry = document.querySelector<HTMLScriptElement>('script[src^="/flow.js?"]')
  return entry ? new URL(entry.src).search : ''
}
/** Use root-relative public paths. Next replaces the prefix at build time. */
export function asset(path: string): string {
  return (process.env.NEXT_PUBLIC_RC2_ASSETS || '') + path
}
