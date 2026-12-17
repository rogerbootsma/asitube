import { createRoot } from 'react-dom/client'
import { createPortal } from 'react-dom'
import { useEffect, useMemo, useRef, useState, lazy, Suspense, type MouseEvent } from 'react'
import SideStream, { shelf } from './commerce/SideStream'
import { animateFlights } from './commerce/filmFlight'
import { marquee } from './commerce/flowPoster'
import { usePlaylists } from './commerce/LocalPlaylists'
import { measureGlow } from './cinema/liveGlow'
import { watch, source, duration } from './core/links'
import './app.css'

const Screen = lazy(async () => ({ default: (await import('./core/Screen')).Screen }))
type Item = {
  video_key: string
  title: string
  studio_slug: string
  channel_id: string
  channel_title: string
  duration_seconds: number
  genre: string
  illustration?: { sheet: HTMLImageElement; row: number; col: number }
}
type Lane = { label: string; id: string; films: Item[] }
// Sample only the local atlas, once per selection. Never sample the iframe.
function posterLight(art: Item['illustration']) {
  if (!art?.sheet.naturalWidth) return
  const { sheet, col, row } = art
  const tile = document.createElement('canvas')
  tile.width = 12
  tile.height = 6
  const ctx = tile.getContext('2d')
  if (!ctx) return
  const w = sheet.naturalWidth / 3, h = sheet.naturalHeight / 6
  ctx.drawImage(sheet, col*w, row*h, w, h, 0, 0, 12, 6)
  // Match the poster's dark footer so it does not light the glass like a
  // second bright sky. The live player has no such overlay.
  const fade = ctx.createLinearGradient(0,0,0,6)
  fade.addColorStop(.12,'#050b1910')
  fade.addColorStop(.98,'#05091bec')
  ctx.fillStyle=fade
  ctx.fillRect(0,0,12,6)
  const colors = measureGlow(ctx.getImageData(0,0,12,6).data,new Float32Array(30))
  const exposure = Math.min(4,1/Math.max(.001,...colors))
  return colors.map(value=>value*exposure)
}
type Data = { scope: string; title: string; lanes: Lane[] }
const channel=(id:string)=>id.startsWith('@')?'https://www.youtube.com/'+id:'https://www.youtube.com/channel/'+id
const route = '/@ASITube/flow/'
const desktop = true
function Fullscreen() {
  const [full, update] = useState(!!document.fullscreenElement)
  const [error, warn] = useState(false)
  useEffect(() => {
    const changed = () => {
      update(!!document.fullscreenElement)
      warn(false)
    }
    document.addEventListener('fullscreenchange', changed)
    return () => document.removeEventListener('fullscreenchange', changed)
  }, [])
  if (!document.fullscreenEnabled) return null
  const label = full ? 'Exit fullscreen' : 'Enter fullscreen'
  async function toggle() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      warn(true)
    }
  }
  return (
    <button
      type="button"
      className="windowKey"
      title={error ? 'Fullscreen unavailable' : label}
      aria-label={label}
      aria-pressed={full}
      onClick={toggle}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width="21"
        height="21"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d={full ? 'M9 4v5H4m11-5v5h5M9 20v-5H4m11 5v-5h5' : 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5'}
        />
      </svg>
    </button>
  )
}
function byRuntime(films: Item[]): Lane[] {
  return ['Under 10 min', '10–19 min', '20+ min']
    .map((label, i) => ({
      id: 'duration-' + i,
      label,
      films: films
        .filter((f) => (f.duration_seconds < 600 ? 0 : f.duration_seconds < 1200 ? 1 : 2) === i)
        .map((f) => ({ ...f, genre: label })),
    }))
    .filter((l) => l.films.length)
}
function rotate<T>(list: T[], index: number) {
  return index <= 0 ? list : [...list.slice(index), ...list.slice(0, index)]
}
function Credits({ film }: { film: Item }) {
  return (
    <div className="credits">
      <a
        className="by"
        href={channel(film.channel_id)}
        target="_blank"
        rel="noopener noreferrer"
      >
        <bdi>{film.channel_title}</bdi> ↗
      </a>
      <span>{duration(film.duration_seconds)}</span>
      <a
        className="original"
        target="_blank"
        rel="noopener noreferrer"
        href={source(film.video_key)}
      >
        Watch on YouTube ↗
      </a>
    </div>
  )
}
function CinemaFlow({ films, current, switchFilm, upcoming, toggleNext }: {
  films: Item[]
  current: Item
  switchFilm: (key: string) => void
  upcoming: string[]
  toggleNext: (key: string) => void
}) {
  const library = usePlaylists()
  function save(key: string) {
    const [later, ...others] = library.lists
    const keys = later.keys.includes(key) ? later.keys.filter(k => k !== key) : [...later.keys,key]
    library.update([{ ...later, keys }, ...others])
  }
  const flow = useRef<HTMLElement>(null)
  // Place the complete flight between the WebGL scene and the screen.
  const [stage,setStage]=useState<HTMLElement|null>(null)
  useEffect(() => {
    const watch=document.querySelector('.watch')
    if (!watch) return
    const attach=()=>setStage(watch.querySelector<HTMLElement>('.asi-stage'))
    attach()
    const observer=new MutationObserver(attach)
    observer.observe(watch,{childList:true})
    return ()=>observer.disconnect()
  },[])
  const count = Math.min(8, films.length - 1)
  useEffect(() => {
    if(!stage) return
    const nav = flow.current!
    const stopFlights=animateFlights(nav)
    // Changing CSS duration would jump the cards to a new phase. Ease
    // playback rates only during the short transition into or out of focus.
    let raf = 0
    function pace() {
      cancelAnimationFrame(raf)
      const speed = nav.closest('.watch')?.querySelector('.asi-screen:hover') ? .56 : 1
      const passes = nav.getAnimations({ subtree: true })
        .filter(a => a instanceof CSSAnimation && a.animationName === 'passFilm')
        .map(animation => ({ animation, rate: animation.playbackRate }))
      if (!passes.length) return
      const start = performance.now()
      function step(now: number) {
        const t = Math.min(1, Math.max(0, now - start) / 420)
        const ease = t*t*(3-2*t)
        for (const { animation, rate } of passes) animation.updatePlaybackRate(rate+(speed-rate)*ease)
        if (t < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }
    const change = (e: TransitionEvent) => {
      if (e.propertyName === 'filter' && e.target === nav.querySelector('.filmPass')) pace()
    }
    nav.addEventListener('transitionrun',change)
    nav.addEventListener('animationstart',pace)
    pace()
    return () => {
      stopFlights()
      cancelAnimationFrame(raf)
      nav.removeEventListener('transitionrun',change)
      nav.removeEventListener('animationstart',pace)
    }
  }, [stage,count])
  // Two staggered films per lane. Rotate only the slot that faded out or
  // was just picked, keeping the other cards in motion during the switch.
  const [queue, setQueue] = useState(() => {
    const index = films.findIndex(f => f.video_key === current.video_key)
    const order = [...rotate(films, index + 1)]
    // A single genre has only three illustrations. Prefer distinct covers
    // within each wing and keep the original illustration for each film.
    const art = (item: Item) => item.illustration?.row + '/' + item.illustration?.col
    const used = new Set([art(current)])
    for (let slot = 0; slot < count; slot++) {
      const other = slot >= 2 ? art(order[slot - 2]) : ''
      let best = slot, score = Infinity
      for (let i = slot; i < order.length; i++) {
        if (order[i].video_key === current.video_key) continue
        const cover = art(order[i])
        const cost = Number(used.has(cover)) + 2 * Number(cover === art(current)) + 3 * Number(cover === other)
        if (cost < score) { best = i; score = cost }
        if (!score) break
      }
      const [film] = order.splice(best, 1)
      order.splice(slot, 0, film)
      used.add(art(film))
    }
    return order
  })
  function advance(slot: number) {
    setQueue(previous => {
      const next = previous.slice()
      const i = next.findIndex((f, j) => j >= count && f.video_key !== current.video_key)
      if (i !== -1) {
        const [incoming] = next.splice(i, 1)
        next.push(next[slot])
        next[slot] = incoming
      }
      return next
    })
  }
  const playing = queue.findIndex(f => f.video_key === current.video_key)
  if (playing >= 0 && playing < count) advance(playing)
  return (
    <>
    {stage && createPortal(<nav ref={flow} className="cinemaFlow" aria-label="More films">
      {library.warning && <span className="saveWarning" role="status">{library.warning}</span>}
          {queue.slice(0, count).map((film, slot) => {
            const art = film.illustration
            const key = film.video_key
            const later = library.lists[0].keys.includes(key)
            const position = upcoming.indexOf(key)
            return (
              <div
                key={slot}
                data-pass={slot}
                data-video={film.video_key}
                className="filmPass"
                onAnimationIteration={e => {
                  if (e.target !== e.currentTarget) return
                  advance(slot)
                }}
              >
                <button type="button" className="sidePick"
                  onClick={() => switchFilm(key)}
                  aria-label={'Switch to ' + film.title + ' by ' + film.channel_title}
                  title={film.title + ' · ' + film.channel_title}
                  style={{ backgroundPosition: art && art.col * 50 + '% ' + art.row * 20 + '%' }}>
                  <small>{position < 0 ? '▶　' + duration(film.duration_seconds) : position === 0 ? 'Up next' : 'Queue · ' + (position + 1)}</small>
                  <strong dir="auto">{marquee(film.title)}</strong>
                  <bdi>{film.channel_title}</bdi>
                </button>
                <div className="passActions">
                  <button type="button" aria-pressed={later} aria-label={'Save for later · ' + film.title}
                    title={later ? 'Remove from Watch later' : 'Save for later'} onClick={() => save(key)}>
                    <svg viewBox="0 0 24 24" aria-hidden="true" fill={later ? 'currentColor' : 'none'}>
                      <path d="M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4Z"/>
                    </svg>
                  </button>
                  <button type="button" aria-pressed={position >= 0} aria-label={'Play next · ' + film.title}
                    title={position >= 0 ? 'Remove from queue' : 'Play next'} onClick={() => toggleNext(key)}>
                    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none">
                      <path d={position >= 0 ? 'M4 13l5 5L20 6' : 'M3 5h14M3 10h10M3 15h6m8-3v9m-4.5-4.5h9'}/>
                    </svg>
                  </button>
                </div>
              </div>
            )
          })}
    </nav>,stage)}
    </>
  )
}
export function CinemaApp({ data }: { data: Data }) {
  // Keep the fullscreen document alive when switching lanes or opening a screen.
  const [url, setUrl] = useState(() => new URL(location.href))
  const hash = url.hash
  const runtime = url.searchParams.get('by') === 'runtime'
  const query = runtime ? '?by=runtime' : ''
  const collection = route + query
  const link = (f: Item) => watch(f.video_key) + query
  const jump = (f: Item) => collection + '#film-' + f.video_key
  function navigate(path: string) {
    if (!desktop) return location.assign(path)
    history.pushState(null, '', path)
    setUrl(new URL(location.href))
  }
  function follow(e: MouseEvent<HTMLAnchorElement>) {
    if (!desktop || e.button !== 0 || e.ctrlKey || e.shiftKey || e.altKey || e.metaKey) return
    e.preventDefault()
    navigate(e.currentTarget.href)
  }
  const holder = useRef<HTMLDivElement>(null)
  const [sideFlow, setSideFlow] = useState(() => {
    try { return localStorage.getItem('asi:sideFlow') !== 'off' } catch { return true }
  })
  const [lane, setLane] = useState<string>()
  const categories = useMemo(() => runtime ? byRuntime(data.lanes.flatMap((l) => l.films)) : data.lanes, [runtime, data])
  const sideFilms = useMemo(() => {
    const group=categories.find(l=>l.id===lane)
    return group && group.films.length>3 ? group.films : shelf(categories)
  }, [categories,lane])
  const films = categories.flatMap((l) => l.films)
  const current = films.find((f) => watch(f.video_key) === url.pathname)
  const [upcoming, setUpcoming] = useState<string[]>([])
  const next = films.find(f => f.video_key === upcoming[0])
  function toggleNext(key: string) {
    setUpcoming(list => list.includes(key) ? list.filter(k => k !== key) : [key,...list])
  }
  useEffect(() => {
    setUpcoming(list => !current ? [] : list.includes(current.video_key)
      ? list.filter(k => k !== current.video_key) : list)
  }, [current?.video_key])
  const first = films.find((f) => hash === '#film-' + f.video_key)
  const stageFilm = current || (desktop ? first || films[0] : undefined)
  const art = current?.illustration
  const tint = useMemo(() => desktop && art ? posterLight(art) : undefined, [art])
  const roomMode = !current ? 'browse' : hash === '#2d' ? '2d' : 'drive-in'
  const lanes = rotate(
    categories,
    categories.findIndex((l) => l.films.includes(first!)),
  ).map((l) => ({
    ...l,
    axis: runtime ? 'custom' as const : 'genre' as const,
    films: rotate(l.films, l.films.indexOf(first!)),
  }))
  const flow = {
    scope: data.scope,
    title: data.title,
    source: 'curated' as const,
    sponsor: null,
    handle: '@ASITube',
    lanes,
  }
  function choose(key: string, mode: string) {
    const film = films.find((f) => f.video_key === key)
    if (!film) return
    if (!current) history.replaceState(null, '', jump(film))
    navigate(link(film) + mode)
  }
  useEffect(() => {
    function change() {
      setUrl(new URL(location.href))
    }
    window.addEventListener('hashchange', change)
    if (desktop) window.addEventListener('popstate', change)
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('popstate', change)
    }
  }, [])
  useEffect(() => {
    if (current || !holder.current) return
    if (!desktop && (hash === '#guide' || hash.startsWith('#lane-'))) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
      return
    }
    window.scrollTo(0, 0)
    const node = holder.current
    let active = false
    let focused = false
    const observer = new MutationObserver(focus)
    function focus() {
      const stage = node.querySelector<HTMLElement>('[aria-label^="Film river"]')
      if (stage && !focused) {
        focused = true
        stage.focus({ preventScroll: true })
      }
      const preview = stage?.querySelector('[aria-label="Film preview"]')
      if (!desktop && preview && !active) preview.scrollIntoView({ block: 'nearest' })
      active = !!preview
    }
    observer.observe(node, { subtree: true, childList: true })
    focus()
    return () => observer.disconnect()
  }, [hash, current, runtime])
  return (
    <>
      {(!desktop || !current) && (
        <header className="top">
          <a className="brand" href={route} onClick={follow} aria-label="ASITube">
            <svg width="26" height="24" viewBox="0 0 26 24" aria-hidden="true">
              <path fill="#ffb562" d="M0 22 13 1l13 21h-7L13 12 7 22z" />
              <path fill="#ffb562" d="M10 22l3-5 3 5z" />
            </svg>
            <span>ASITube</span>
          </a>
          {!desktop && <span className="local">Local review</span>}
          {current ? (
            <a className="back" href={jump(current)}>
              ← Back to Flow
            </a>
          ) : (
            <>
              {!desktop && <h1>{data.title}</h1>}
              <div className="sort" role="group" aria-label="Group films">
                <a
                  aria-current={!runtime ? 'page' : undefined}
                  onClick={follow}
                  href={route + (first ? hash : '')}
                >
                  Genre
                </a>
                <a
                  aria-current={runtime ? 'page' : undefined}
                  onClick={follow}
                  href={route + '?by=runtime' + (first ? hash : '')}
                >
                  Runtime
                </a>
              </div>
              {desktop ? (
                <Fullscreen />
              ) : (
                <a className="back" href="#guide">
                  All {films.length} films ↓
                </a>
              )}
            </>
          )}
        </header>
      )}
      {stageFilm && (
        <section
          className="watch"
          data-room={desktop ? roomMode : undefined}
          style={
            art
              ? ({
                  '--art-x': art.col * 50 + '%',
                  '--art-y': art.row * 20 + '%',
                } as React.CSSProperties)
              : undefined
          }
        >
          {!desktop && current && (
            <>
              <h1 dir="auto">{current.title}</h1>
              <Credits film={current} />
            </>
          )}
          <Suspense fallback={<p>Preparing screen…</p>}>
            <Screen
              key={desktop ? 'resident' : stageFilm.video_key}
              film={stageFilm}
              playNext={next?.video_key}
              screenPalette={tint}
              roomMode={desktop ? roomMode : undefined}
              initialVenue="desert"
              cues={false}
              roomNavigation={desktop ? (key) => choose(key, '#drive-in') : undefined}
              renderControls={
                desktop
                  ? ({ open, consent, failed, unload, switchFilm }) =>
                      current && (
                        <>
                          {open && sideFlow && sideFilms.length > 1 && (
                            <CinemaFlow key={query + lane} films={sideFilms} current={current} switchFilm={switchFilm}
                              upcoming={upcoming} toggleNext={toggleNext} />
                          )}
                          <header className="watchStrip">
                            <a
                              className="back"
                              aria-label="Back to Flow"
                              title="Back to Flow"
                              href={jump(current)}
                              onClick={follow}
                            >
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                width="22"
                                height="22"
                                fill="none"
                                stroke="currentColor"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                              >
                                <path d="M20 12H4m7-7-7 7 7 7" />
                              </svg>
                              <span>Flow</span>
                            </a>
                            <div className="filmLabel">
                              {failed ? (
                                <span role="alert">Playback unavailable · Open on YouTube</span>
                              ) : (
                                <h1 dir="auto" title={current.title}>
                                  {current.title}
                                </h1>
                              )}
                              <div>
                                <a
                                  className="by"
                                  href={channel(current.channel_id)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  {current.channel_title}
                                </a>
                                <a
                                  href="https://www.youtube.com/t/terms"
                                  rel="noreferrer"
                                  target="_blank"
                                >
                                  Terms
                                </a>
                                <a
                                  href="https://policies.google.com/privacy"
                                  rel="noreferrer"
                                  target="_blank"
                                >
                                  Privacy
                                </a>
                              </div>
                            </div>
                            {open && next && (
                              <div className="nextChip" aria-live="polite">
                                <button type="button" onClick={() => switchFilm(next.video_key)}
                                  title={'Play now · ' + next.title} aria-label={'Play queued film now · ' + next.title}>
                                  Up next{upcoming.length > 1 ? ' (' + upcoming.length + ')' : ''} · {marquee(next.title)}
                                </button>
                                <button type="button" title="Remove from queue" aria-label="Remove from queue"
                                  onClick={() => toggleNext(next.video_key)}>×</button>
                              </div>
                            )}
                            {open && (
                              <button
                                className="modeKey flowSwitch"
                                type="button"
                                aria-pressed={sideFlow}
                                title={sideFlow ? 'Hide passing films' : 'Show passing films'}
                                onClick={() => {
                                  setSideFlow(!sideFlow)
                                  try { localStorage.setItem('asi:sideFlow', sideFlow ? 'off' : 'on') } catch {}
                                }}
                              >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                                  <rect x="5.5" y="6" width="13" height="12" rx="2" />
                                  <path d="M2 8v8M22 8v8" />
                                </svg>
                                Side Flow
                              </button>
                            )}
                            {open && films.length>1 && <button className="skipFilm" onClick={()=>switchFilm(next?.video_key||films[(films.indexOf(current)+1)%films.length].video_key)}>Next</button>}
                            <a
                              className="original"
                              href={source(current.video_key)}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              YouTube ↗
                            </a>
                            <a
                              className="modeKey"
                              href={open ? '#2d' : '#drive-in'}
                              title={consent ? 'Switch view and unload player' : undefined}
                            >
                              {open ? 'Free 2D' : 'Cinema'}
                            </a>
                            {consent && (
                              <button
                                type="button"
                                className="windowKey"
                                onClick={unload}
                                aria-label="Unload player"
                                title="Unload player"
                              >
                                ×
                              </button>
                            )}
                            <Fullscreen />
                          </header>
                        </>
                      )
                  : undefined
              }
            />
          </Suspense>
        </section>
      )}
      {!current && (
        <>
          <div ref={holder} className="river">
            <SideStream
                key={query + (first?.video_key || 'default')}
                lanes={categories}
                start={first?.video_key}
                onSelect={(key) => choose(key, '#2d')}
                onCinema={(key, lane) => {
                  setLane(lane)
                  choose(key, '#drive-in')
                }}
              />
          </div>
        </>
      )}
    </>
  )
}
