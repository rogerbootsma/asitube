import { useEffect, useRef } from 'react'
import { resource } from './ride'
import { projectPlayer } from './playerView'
import { names } from './avatars/dialogue'

const version = document.currentScript instanceof HTMLScriptElement ? new URL(document.currentScript.src).search : ''
type Classic = typeof import('./renderer')
let classic: Promise<Classic> | undefined
export function loadClassic() {
  return classic ??= new Promise<Classic>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = '/scene.js' + version
    script.onload = () => window.ASIScene ? resolve(window.ASIScene) : reject(Error('Scene unavailable'))
    script.onerror = () => reject(Error('Scene unavailable'))
    document.head.append(script)
  }).catch(error => { classic = undefined; throw error })
}

const cast = { ...names, frog: 'Tree frog' }
export function seaGuests(actor: string, guests: string[], frog: boolean) {
  const group = new Set([actor, ...guests].filter(name => Object.hasOwn(names, name)))
  if (!group.size) group.add('tiger')
  if (group.size === 1 && !frog) group.add(group.has('dog') ? 'tiger' : 'dog')
  if (frog) group.add('frog')
  return Array.from(group)
}

export function SeaCast({ animals, change }: { animals: string[], change: (animals: string[]) => void }) {
  return <div className="asi-controls">
    <div className="floatFriends" role="group" aria-label="Float companions">
      {Object.entries(cast).map(([id, name]) => {
        const active = animals.includes(id)
        return <button key={id} type="button" aria-pressed={active}
          onClick={() => change(active ? animals.filter(a => a !== id) : [...animals, id])}>
          {name}
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d={active ? 'M5 12l5 5L20 6' : 'M5 12h14M12 5v14'} />
          </svg>
        </button>
      })}
    </div>
  </div>
}

export type FriendsState = 'loading' | 'ready' | 'missing'
export function rememberSea() {
  try { return sessionStorage.getItem('asi:seaPreset') || 'lagoon' } catch { return 'lagoon' }
}

type Options = { preset: string, retry: number, animals: string[], eco: boolean, reduced: boolean, watching: boolean, gathered: boolean, controls: boolean, calm: boolean, raised: boolean, center: number }
type Sea = { set: (options: Partial<Options>) => void, dispose: () => void, canvas: HTMLCanvasElement }
type Props = Omit<Options, 'controls'> & {
  onPanned: (moved: boolean) => void
  fallback: () => void
  onFriends: (state: FriendsState) => void
  onPresets: (list: [string, string][]) => void
  onPreset: (id: string) => void
}

export function Ocean(props: Props) {
  const host = useRef<HTMLDivElement>(null)
  const latest = useRef(props)
  const update = useRef<() => void>(() => {})
  useEffect(() => { latest.current = props; update.current() })
  useEffect(() => {
    const element = host.current!
    const screen = element.closest('.asi-stage')!.querySelector<HTMLElement>('.asi-screen')!
    let width = screen.offsetWidth, yaw = 0, pitch = 0, lens = 67, moved = false
    latest.current.onPanned(false)
    function project() {
      const height = element.clientHeight
      projectPlayer(screen, width, height, yaw, pitch, height / (2 * Math.tan(lens * Math.PI / 360)))
    }
    const size = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width
      project()
    })
    size.observe(screen)
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let sea: Sea | undefined, previous: Options, closed = false
    const fail = (error?: unknown) => {
      if (closed) return
      console.warn('Open Sea unavailable', error)
      latest.current.fallback()
    }
    const read = () => {
      const { animals, eco, reduced, watching, gathered, retry, preset, calm, raised, center } = latest.current
      return { animals, eco, retry, preset, reduced: reduced || media.matches, watching, gathered, controls: !watching, calm, raised, center }
    }
    function sync() {
      if (!sea || closed) return
      const next = read()
      const delta = Object.fromEntries(Object.entries(next).filter(([key, value]) => key === 'animals'
        ? previous.animals.join() !== next.animals.join() : previous[key as keyof Options] !== value))
      previous = next
      if (Object.keys(delta).length) {
        try { sea.set(delta) } catch { fail() }
      }
    }
    update.current = sync
    media.addEventListener('change', sync)
    const file = '/ocean.js' + version
    // Overlap the module download and shader setup with the approved cast.
    // Keep an early failure for the normal Retry friends path, without
    // issuing a second pack request or retaining decoded bytes after mount.
    const initial = new Map<string, Promise<Uint8Array>>()
    for (const id of latest.current.animals) {
      if (!Object.hasOwn(cast, id)) continue
      const pending = resource(id)
      void pending.catch(() => {})
      initial.set(id, pending)
    }
    function loadFriend(name: string) {
      if (!Object.hasOwn(cast, name)) return Promise.reject(Error('Unknown cast'))
      return initial.get(name) ?? resource(name)
    }
    import(file).then(({ mountOcean }) => {
      if (closed) return
      previous = read()
      sea = mountOcean(element, {
        ...previous, hostQuality: true, onError: fail,
        onLook: (turn: number, tilt: number, fov: number, zoomed: boolean) => {
          if (closed) return
          yaw = turn
          pitch = tilt
          lens = fov
          const offCenter = !!(turn || tilt || zoomed)
          if (offCenter !== moved) latest.current.onPanned(moved = offCenter)
          project()
        },
        onPresets: (list: [string, string][]) => {
          latest.current.onPresets(list)
          if (!list.some(([key]) => key === previous.preset)) latest.current.onPreset('lagoon')
        },
        onPreset: (id: string) => { if (!closed) latest.current.onPreset(id) },
        onFriends: (state: FriendsState) => { if (!closed) latest.current.onFriends(state) },
        resource: loadFriend,
      }) as Sea
      initial.clear()
      sea.canvas.addEventListener('webglcontextlost', fail)
    }).catch(fail)
    return () => {
      closed = true
      size.disconnect()
      screen.style.removeProperty('--player-view')
      media.removeEventListener('change', sync)
      sea?.canvas.removeEventListener('webglcontextlost', fail)
      sea?.dispose()
    }
  }, [])
  return <div className="oceanHost" ref={host} />
}
