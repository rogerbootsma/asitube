export type List = { name: string; keys: string[] }
const storageKey = 'asi:local-playlists:v1'
export const initial = (): List[] => [{ name: 'Watch later', keys: [] }]
export const validKey = (key: unknown): key is string =>
  typeof key === 'string' && /^(yt:[a-zA-Z0-9_-]{11}|x:[1-9][0-9]{0,19})$/.test(key)
export const tidy = (s: string) => s.trim().replace(/\s+/gu, ' ').normalize('NFC')
export const validName = (s: unknown): s is string =>
  typeof s === 'string' &&
  !!s &&
  s.length <= 64 &&
  s === tidy(s) &&
  !/[\u0000-\u001f\u007f]/.test(s)
function decode(raw: string): List[] {
  const lists: unknown = JSON.parse(raw)
  if (!Array.isArray(lists) || lists[0]?.name !== 'Watch later') throw Error()
  const names = new Set<string>()
  return lists.map((list) => {
    if (
      !validName(list?.name) ||
      names.has(list.name.toLowerCase()) ||
      !Array.isArray(list.keys) ||
      !list.keys.every(validKey) ||
      new Set(list.keys).size !== list.keys.length
    )
      throw Error()
    names.add(list.name.toLowerCase())
    return { name: list.name, keys: list.keys }
  })
}

const legacyKey = 'asitube:saved:1'
const unreadable = 'Could not read all local playlists. Changes last only on this page.'

// Both clients share the desktop format. Reading alone never modifies storage.
export function loadPlaylists() {
  let lists = initial()
  let raw: string | null, legacy: string | null
  let warning = ''
  try {
    raw = localStorage.getItem(storageKey)
    if (raw !== null) lists = decode(raw)
  } catch {
    warning = unreadable
  }
  try {
    legacy = localStorage.getItem(legacyKey)
    if (legacy !== null) {
      const ids: unknown = JSON.parse(legacy)
      if (!Array.isArray(ids) || !ids.every(id => typeof id === 'string' && validKey('yt:' + id))) {
        throw Error('Invalid saved film IDs')
      }
      lists[0].keys = [...new Set([...lists[0].keys, ...ids.map(id => 'yt:' + id)])]
    }
  } catch {
    warning = unreadable
  }
  function save(next: List[]) {
    if (warning) return warning
    try {
      if (localStorage.getItem(storageKey) !== raw || localStorage.getItem(legacyKey) !== legacy) {
        return 'Playlists changed in another window. Reload to see the stored lists.'
      }
      const data = JSON.stringify(next)
      localStorage.setItem(storageKey, data)
      raw = data
      // Retire the merged IDs only after a successful write so they cannot
      // reappear when a viewer removes a film and refreshes the page.
      if (legacy !== null && localStorage.getItem(legacyKey) === legacy) {
        localStorage.removeItem(legacyKey)
        legacy = null
      }
      return ''
    } catch {
      return 'Storage unavailable. Changes last only on this page.'
    }
  }
  return {lists, warning, save}
}

export function observePlaylists(reload: () => void) {
  const changed = (event: StorageEvent) => {
    if (event.key === null || event.key === storageKey || event.key === legacyKey) reload()
  }
  const restored = (event: PageTransitionEvent) => {
    if (event.persisted) reload()
  }
  window.addEventListener('storage', changed)
  window.addEventListener('pageshow', restored)
  return () => {
    window.removeEventListener('storage', changed)
    window.removeEventListener('pageshow', restored)
  }
}
