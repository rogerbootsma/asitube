import { useEffect, useRef } from 'react'
import { resource } from './ride'
import { projectPlayer } from './playerView'
import { names } from './avatars/dialogue'
import {SeatsPanel,places,seatNames} from './Seats'
import { isProduce, produce } from './produce'
import { loadClassicAsset, loadClassicGuests } from './classicAssets'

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
export function validCrew(ids: unknown): ids is string[] {
  return Array.isArray(ids) && ids.every(id => typeof id === 'string' && (!id || Object.hasOwn(cast,id) || isProduce(id)))
    && ids.filter(id=>id!=='frog').length<=4 && new Set(ids.filter(Boolean)).size===ids.filter(Boolean).length
}
export function seaGuests(actor: string, guests: string[], frog: boolean) {
  const group = new Set([actor, ...guests].filter(name => Object.hasOwn(names, name) || isProduce(name)))
  if (!group.size) group.add('tiger')
  if (group.size === 1 && !frog) group.add(group.has('dog') ? 'tiger' : 'dog')
  if (frog) group.add('frog')
  return Array.from(group)
}

export type Catalogue = { id: string, name: string, colors: { name: string, color: string }[] }[]
const firstFloats: Record<string, string> = { you: 'ring', tiger: 'flamingo', dog: 'duck', monkey: 'clownfish', gorilla: 'turtle' }
export function rememberFloats(): Record<string, string> {
  try {
    const saved = JSON.parse(sessionStorage.getItem('asi:seaFloats') ?? '{}')
    return Object.fromEntries(Object.entries({ ...firstFloats, ...saved })
      .filter(([who, id]) => (Object.hasOwn(firstFloats, who) || isProduce(who)) && typeof id === 'string')) as Record<string, string>
  } catch { return firstFloats }
}

// One list per rider, so floats can also be changed while a film is playing.
function FloatChoice({ who, name, floats, list, pick }: { who: string, name: string, floats: Record<string, string>, list: Catalogue, pick: (floats: Record<string, string>) => void }) {
  if (!list.length) return null
  const choice = floats[who] ?? firstFloats[who] ?? 'ring'
  return <label className="floatChoice">{who === 'you' ? 'Your float' : 'Float'}
    <select aria-label={who === 'you' ? 'Your float' : 'Float for ' + name}
      value={choice.includes(':') ? choice : choice + ':0'} onChange={e => pick({ [who]: e.target.value })}>
      {list.map(({ id, name, colors }) => <optgroup key={id} label={name}>
        {colors.map((color, i) => <option key={i} value={id + ':' + i}>{name}, {color.name}</option>)}
      </optgroup>)}
    </select>
  </label>
}

// Where the gang is, with or without island, and the time of day. The weather is the preset.
export type Place = 'beach' | 'shallow' | 'deep'
export type SeaScene = { place?: Place, island?: boolean, time?: string }
export type SeaNow = { place: Place, island: boolean, shown: boolean, time: string, preset: string, landMissing: boolean }
export type SeaChoices = { places: [string, string][], times: [string, string][], weathers: [string, string][] }
export function rememberScene(): SeaScene {
  try {
    const { place, island, time } = JSON.parse(sessionStorage.getItem('asi:seaScene') ?? '{}')
    return {
      ...(['beach', 'shallow', 'deep'].includes(place) ? { place } : {}),
      ...(typeof island === 'boolean' ? { island } : {}), ...(typeof time === 'string' ? { time } : {}),
    }
  } catch { return {} }
}

// The same choices as in the Sea menu, for use while a film is playing.
export function SeaPlace({ now, choices, change }: { now: SeaNow, choices: SeaChoices, change: (scene: SeaScene) => void }) {
  return <>
    <label>Where you float or sit
      <select value={now.place} onChange={e => change({ place: e.target.value as Place })}>
        {choices.places.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
      </select>
    </label>
    {choices.places.some(([id]) => id === 'beach') && <button className="skySwitch" type="button" role="switch" aria-checked={now.shown}
      onClick={() => change(now.shown ? { island: false, ...(now.place === 'beach' ? { place: 'shallow' } : {}) } : { island: true })}>
      Island
      <span aria-hidden="true">{now.shown ? 'On' : 'Off'}</span>
    </button>}
    {now.landMissing && <small role="status">The island couldn’t load. Switch it on to try again.</small>}
    <label>Time of day
      <select value={now.time} onChange={e => change({ time: e.target.value })}>
        {choices.times.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
      </select>
    </label>
  </>
}

export function SeaCast({ animals, change, floats, list, pick, beach }: { animals: string[], change: (animals: string[]) => void, floats: Record<string, string>, list: Catalogue, pick: (floats: Record<string, string>) => void, beach:boolean }) {
  const riders=animals.filter(id=>id!=='frog')
  const frog=animals.includes('frog')
  const seats=places(['Front left','Front right','Far left','Far right'],1)
  return <SeatsPanel venue="Open Sea" yours={0} views={places([beach?'Center chair':'Center float'])} guests={seats}
    seats={Object.fromEntries(seats.map(({id})=>[id,riders[id-1]||'']))}
    change={next=>{
      const crew=seats.map(({id})=>next[id])
      change(frog?[...crew,'frog']:crew)
    }}
    extras={(_,id)=>!beach&&id&&<FloatChoice who={id} name={seatNames[id]} floats={floats} list={list} pick={pick}/>}>
    {!beach&&<FloatChoice who="you" name="you" floats={floats} list={list} pick={pick}/>}
    <button type="button" aria-pressed={frog} onClick={()=>change(frog?riders:[...riders,'frog'])}>Tree frog</button>
  </SeatsPanel>
}

export type FriendsState = 'loading' | 'ready' | 'missing'
export function rememberSea() {
  try { return sessionStorage.getItem('asi:seaPreset') || 'lagoon' } catch { return 'lagoon' }
}

type Options = { preset: string, retry: number, animals: string[], eco: boolean, reduced: boolean, watching: boolean, gathered: boolean, controls: boolean, calm: boolean, raised: boolean, center: number, filmPaused: boolean, floats: Record<string, string>, place?: Place, island?: boolean, time?: string }
type Sea = { zoomBy:(k:number)=>void, set: (options: Partial<Options>) => void, dispose: () => void, canvas: HTMLCanvasElement }
type Props = Omit<Options, 'controls'> & {
  zoomRef: { current: (k:number)=>void }
  onFloats: (floats: Record<string, string>) => void
  onCatalogue: (list: Catalogue) => void
  onChoices: (all: SeaChoices) => void
  onScene: (now: SeaNow) => void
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
    let width = screen.offsetWidth, yaw = 0, pitch = 0, lens = 67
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
      const { animals, eco, reduced, watching, gathered, retry, preset, calm, raised, center, filmPaused, floats, place, island, time } = latest.current
      return { animals, eco, retry, preset, reduced: reduced || media.matches, watching, gathered, controls: !watching, calm, raised, center, filmPaused, floats, place, island, time }
    }
    function sync() {
      if (!sea || closed) return
      const next = read()
      const delta = Object.fromEntries(Object.entries(next).filter(([key, value]) => key === 'animals' || key === 'floats'
        ? JSON.stringify(previous[key]) !== JSON.stringify(value) : previous[key as keyof Options] !== value))
      previous = next
      if (Object.keys(delta).length) {
        try { sea.set(delta) } catch { fail() }
      }
    }
    update.current = sync
    media.addEventListener('change', sync)
    // Lazy initialization can run after flow.js has finished, when currentScript is null.
    const entry = document.querySelector<HTMLScriptElement>('script[src^="/flow.js?"]')
    const seaVersion = entry ? new URL(entry.src).search : version
    const file = '/ocean.js' + seaVersion
    // Kept in variables, so that the bundler leaves these imports to the browser.
    const [land, skies, nights, sounds] = ['island', 'skies', 'night', 'sound'].map(name => '/' + name + '.js' + seaVersion)
    let islandAttempt = 0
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
    // Start the shared character module only when a fruit or vegetable is selected.
    const extra = async () => (await loadClassicGuests()).seaCast(loadClassicAsset)
    let troupe: ReturnType<typeof extra> | undefined
    import(file).then(({ mountOcean }) => {
      if (closed) return
      previous = read()
      sea = mountOcean(element, {
        ...previous, hostQuality: true, onError: fail,
        onLook: (turn: number, tilt: number, fov: number) => {
          if (closed) return
          yaw = turn
          pitch = tilt
          lens = fov
          project()
        },
        onPresets: (list: [string, string][]) => {
          latest.current.onPresets(list)
          if (!list.some(([key]) => key === previous.preset)) latest.current.onPreset('lagoon')
        },
        onCatalogue: (list: Catalogue) => latest.current.onCatalogue(list),
        onFloats: (floats: Record<string, string>) => { if (!closed) latest.current.onFloats(floats) },
        onChoices: (all: SeaChoices) => latest.current.onChoices(all),
        onScene: (now: SeaNow) => { if (!closed) latest.current.onScene(now) },
        // Each part is only fetched when the chosen scene needs it.
        // A failed module request is cached by URL for the lifetime of the page.
        land: () => import(land + (islandAttempt ? (seaVersion ? '&' : '?') + 'retry=' + islandAttempt : '')).catch(error => {
          islandAttempt++
          throw error
        }),
        skies: () => import(skies),
        nights: () => import(nights),
        // Off until somebody switches it on in the Sea menu, because the film comes first.
        sounds: () => import(sounds),
        sound: false,
        onPreset: (id: string) => { if (!closed) latest.current.onPreset(id) },
        onFriends: (state: FriendsState) => { if (!closed) latest.current.onFriends(state) },
        resource: loadFriend,
        produce,
        async character(id: string) {
          if (!isProduce(id)) throw Error('Unknown companion')
          const cast = await (troupe ??= extra().catch(e => { troupe = undefined; throw e }))
          if (closed) throw Error('Sea closed')
          return cast.pick(id)
        },
      }) as Sea
      initial.clear()
      props.zoomRef.current = k => sea?.zoomBy(k)
      sea.canvas.addEventListener('webglcontextlost', fail)
    }).catch(fail)
    return () => {
      closed = true
      size.disconnect()
      screen.style.removeProperty('--player-view')
      media.removeEventListener('change', sync)
      sea?.canvas.removeEventListener('webglcontextlost', fail)
      props.zoomRef.current = () => {}
      sea?.dispose()
      void troupe?.then(t => t.dispose(), () => {})
    }
  }, [])
  return <div className="oceanHost" ref={host} />
}
