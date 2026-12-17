import type { Video, Studio, Territory } from '@contracts'
export const hubPath = (t: Pick<Territory, 'kind' | 'territory_id'>) =>
  '/' + t.kind + '/' + t.territory_id + '/'
export const keyFor = (v: Video) => (v.yt_id ? 'yt:' + v.yt_id : 'x:' + v.x_post_id)
export const watch = (key: string) => '/watch/' + key.replace(':', '/') + '/'
export const source = (key: string) =>
  key.startsWith('yt:')
    ? 'https://www.youtube.com/watch?v=' + key.slice(3)
    : 'https://x.com/i/status/' + key.slice(2)
export const profile = (s: Pick<Studio, 'claim_status' | 'reserved_handle' | 'studio_slug'>) =>
  s.claim_status === 'claimed_verified'
    ? '/' + s.reserved_handle + '/'
    : '/directory/' + s.studio_slug + '/'
export const duration = (n: number) => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0')
export const priorityEnd = (start: string | null, now: number) => {
  if (!start) return null
  const t = Date.parse(start)
  return now >= t && now < t + 60 * 86400000 ? t + 60 * 86400000 : null
}
