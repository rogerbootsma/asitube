import { useEffect, useRef } from 'react'
import { resource } from './ride'
import { names } from './avatars/dialogue'

type Classic = typeof import('./renderer')
let classic: Promise<Classic> | undefined
export function loadClassic() {
  return classic ??= new Promise<Classic>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = '/scene.js'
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
    <div role="group" aria-label="Float companions">
      {Object.entries(cast).map(([id, name]) => {
        const active = animals.includes(id)
        return <button key={id} type="button" aria-pressed={active}
          onClick={() => change(active ? animals.filter(a => a !== id) : [...animals, id])}>{name}</button>
      })}
    </div>
  </div>
}

type Options = { animals: string[], eco: boolean, reduced: boolean, watching: boolean, gathered: boolean, controls: boolean }
type Sea = { set: (options: Partial<Options>) => void, dispose: () => void, canvas: HTMLCanvasElement }
type Props = Omit<Options, 'controls'> & { fallback: () => void }

export function Ocean(props: Props) {
  const host = useRef<HTMLDivElement>(null)
  const latest = useRef(props)
  const update = useRef<() => void>(() => {})
  useEffect(() => { latest.current = props; update.current() })
  useEffect(() => {
    const element = host.current!
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let sea: Sea | undefined, previous: Options, closed = false
    const fail = (error?: unknown) => {
      if (closed) return
      console.warn('Open Sea unavailable', error)
      latest.current.fallback()
    }
    const read = () => {
      const { animals, eco, reduced, watching, gathered } = latest.current
      return { animals, eco, reduced: reduced || media.matches, watching, gathered, controls: !watching }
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
    const file = '/ocean.js'
    import(file).then(({ mountOcean }) => {
      if (closed) return
      previous = read()
      sea = mountOcean(element, {
        ...previous, hostQuality: true, preset: 'lagoon', onError: fail,
        resource: (name: string) => Object.hasOwn(cast, name) ? resource(name) : Promise.reject(Error('Unknown cast')),
      }) as Sea
      sea.canvas.addEventListener('webglcontextlost', fail)
    }).catch(fail)
    return () => {
      closed = true
      media.removeEventListener('change', sync)
      sea?.canvas.removeEventListener('webglcontextlost', fail)
      sea?.dispose()
    }
  }, [])
  return <div className="oceanHost" ref={host} />
}
