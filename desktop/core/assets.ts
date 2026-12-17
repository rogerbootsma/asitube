/** Use root-relative public paths. Next replaces the prefix at build time. */
export function asset(path: string): string {
  return (process.env.NEXT_PUBLIC_RC2_ASSETS || '') + path
}
