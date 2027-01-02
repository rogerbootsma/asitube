import { FlowSwitch } from './FlowSwitch'
import { createPortal } from 'react-dom'
import { useCallback, useEffect, useMemo, useRef, useState, lazy, Suspense, type MouseEvent } from 'react'
import SideStream, { shelf } from './commerce/SideStream'
import { marquee } from './commerce/flowPoster'
import { cover } from './covers'
import { watch, source, duration } from './core/links'
import BrowseBar from './BrowseBar'
import { recalledRoom, rememberVenue, requestedVenue, venuePath, venueUrl, type Venue } from './core/venue'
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
}
type Lane = { label: string; id: string; films: Item[] }
type Data = { scope: string; title: string; lanes: Lane[] }
type ListReturn = { key: string; top: number; groups: string[] }
const channel=(id:string)=>id.startsWith('@')?'https://www.youtube.com/'+id:'https://www.youtube.com/channel/'+id
function readPage() {
  const {resume, filmList} = history.state ?? {}
  return {url: new URL(location.href), resume: resume as string | undefined,
    filmList: filmList as ListReturn | undefined}
}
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
function listFilters(lanes: Lane[], saved?: ListReturn) {
  // Lane IDs survive catalog reordering. Preserve selection order for mixed lists.
  return (saved?.groups ?? []).map(id => lanes.findIndex(lane => lane.id === id)).filter(i => i >= 0)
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
export function CinemaApp({ data }: { data: Data }) {
  // Keep the fullscreen document alive when switching lanes or opening a screen.
  const [{url, resume, filmList}, setPage] = useState(readPage)
  const [venue, setVenue] = useState(recalledRoom)
  useEffect(() => { rememberVenue(venue) }, [venue])
  const hash = url.hash
  const runtime = url.searchParams.get('by') === 'runtime'
  const query = runtime ? '?by=runtime' : ''
  const route = requestedVenue(url) || venue !== 'desert' ? venuePath(venue) : '/'
  const collection = route + query
  const link = (f: Item) => route === '/' ? watch(f.video_key) + query
    : collection + (query ? '&' : '?') + 'film=' + f.video_key.slice(3)
  function changeVenue(next: Venue) {
    const dest = venueUrl(new URL(location.href), next)
    history.replaceState(history.state, '', dest)
    setVenue(next)
    setPage(readPage())
  }
  useEffect(() => {
    // A session can reopen the cinema at /, including after Back. A copied
    // address must also select the same venue in a fresh browser.
    if (location.href !== url.href || (venue === 'desert' && !requestedVenue(url))) return
    const canonical = venueUrl(url, venue)
    if (url.href !== canonical.href) {
      history.replaceState(history.state, '', canonical)
      setPage(readPage())
    }
  }, [url, venue])
  function navigate(path: string, focusFilm?: string) {
    if (!desktop) return location.assign(path)
    history.pushState(focusFilm ? {resume: focusFilm} : null, '', path)
    setPage(readPage())
  }
  function follow(e: MouseEvent<HTMLAnchorElement>, focusFilm?: string) {
    if (!desktop || e.button !== 0 || e.ctrlKey || e.shiftKey || e.altKey || e.metaKey) return
    e.preventDefault()
    navigate(e.currentTarget.href, focusFilm)
  }
  // Keep the header and its logo mounted. The stream contributes controls from its own state.
  const [browseSlot, setBrowseSlot] = useState<HTMLDivElement | null>(null)
  const [filmPaused, setFilmPaused] = useState(false)
  const [filmPlaying, setFilmPlaying] = useState(false)
  const holder = useRef<HTMLDivElement>(null)
  const [sideFlow, setSideFlow] = useState(() => {
    try { return localStorage.getItem('asi:sideFlow') !== 'off' } catch { return true }
  })
  // Shrinking the film starts a temporary browsing session. Its toggle is local to that view.
  const [compactFlow, setCompactFlow] = useState<boolean | null>(null)
  const onCompactChange = useCallback((compact: boolean) => setCompactFlow(compact ? true : null), [])
  const showFlow = compactFlow ?? sideFlow
  const playback = useRef<import("./core/Screen").Playback>(null)
  const categories = useMemo(() => runtime ? byRuntime(data.lanes.flatMap((l) => l.films)) : data.lanes, [runtime, data])
  // Keep the two sets of toggles independent when switching the grouping menu.
  const axis = runtime ? 'runtime' : 'genre'
  const [filters, setFilters] = useState(() => ({
    genre: runtime ? [] : listFilters(categories, filmList),
    runtime: runtime ? listFilters(categories, filmList) : [],
  }))
  const selected = filters[axis]
  function forgetList() {
    if (!history.state?.filmList) return
    history.replaceState({...history.state, filmList: undefined}, '')
    setPage(readPage())
  }
  function toggleGroup(index:number) {
    forgetList()
    setFilters(previous => {
      const active = previous[axis]
      const picked = index < 0 ? [] : active.includes(index)
        ? active.filter(i => i !== index) : [...active, index]
      return {...previous, [axis]: picked}
    })
  }
  const all = useMemo(() => shelf(categories), [categories])
  const mix = useMemo(() => {
    if (!selected.length) return all
    const lanes = selected.map(index => categories[index])
    return lanes.length === 1 ? lanes[0].films : shelf(lanes)
  }, [selected, categories, all])
  const films = categories.flatMap((l) => l.films)
  const filmId = requestedVenue(url) && url.searchParams.get('film')
  const current = films.find(f => watch(f.video_key) === url.pathname || (filmId && f.video_key === 'yt:' + filmId))
  useEffect(() => {
    document.title = current ? current.title + ' — ASITube' : 'ASITube — Video Flow'
  }, [current?.title])
  const closeFilm = current ? () => navigate(venue === 'classic' || venue === 'station' || venue === 'house' ? route : collection, current.video_key) : undefined
  const sequence = selected.length ? mix : films
  const following = current ? sequence[(sequence.indexOf(current) + 1) % sequence.length] : undefined
  const [upcoming, setUpcoming] = useState<string[]>([])
  const next = films.find(f => f.video_key === upcoming[0])
  function toggleNext(key: string) {
    setUpcoming(list => list.includes(key) ? list.filter(k => k !== key) : [key,...list])
  }
  useEffect(() => {
    setUpcoming(list => !current ? [] : list.includes(current.video_key)
      ? list.filter(k => k !== current.video_key) : list)
  }, [current?.video_key])
  const first = films.find((f) => f.video_key === resume || hash === '#film-' + f.video_key)
  const stageFilm = current || (desktop ? first || films[0] : undefined)
  const roomMode = !current ? 'browse' : hash === '#2d' ? '2d' : 'drive-in'
  function choose(key: string, mode: string, listTop?: number) {
    const film = films.find((f) => f.video_key === key)
    if (!film) return
    if (!current) {
      const state = {resume: key, filmList: listTop === undefined ? undefined :
        {key, top: listTop, groups: selected.map(i => categories[i].id)}}
      history.replaceState(state, '', collection)
    }
    navigate(link(film) + mode)
  }
  useEffect(() => {
    function change() {
      const page = readPage()
      const explicit = requestedVenue(page.url)
      if (explicit) setVenue(explicit)
      if (page.filmList) {
        const byTime = page.url.searchParams.get('by') === 'runtime'
        const lanes = byTime ? byRuntime(data.lanes.flatMap(l => l.films)) : data.lanes
        const restored = listFilters(lanes, page.filmList)
        setFilters(previous => ({...previous, [byTime ? 'runtime' : 'genre']: restored}))
      }
      setPage(page)
    }
    window.addEventListener('hashchange', change)
    if (desktop) window.addEventListener('popstate', change)
    return () => {
      window.removeEventListener('hashchange', change)
      window.removeEventListener('popstate', change)
    }
  }, [data])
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
        if (!document.activeElement?.closest('#film-filters[data-open=true]')) stage.focus({ preventScroll: true })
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
      {stageFilm && (
        <section
          className="watch"
          data-room={desktop ? roomMode : undefined}
          style={current ? cover(current.video_key,true) : undefined}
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
              playback={playback}
              playNext={next?.video_key}
              onCloseScreen={closeFilm}
              onPauseChange={setFilmPaused}
              onPlayingChange={setFilmPlaying}
              onCompactChange={onCompactChange}
              roomMode={desktop ? roomMode : undefined}
              initialVenue={venue}
              onVenue={changeVenue}
              cues={false}
              roomNavigation={desktop ? (key) => choose(key, '#drive-in') : undefined}
              renderControls={
                desktop
                  ? ({ open, consent, failed, switchFilm }) => (
                    <header className={current ? 'watchStrip' : 'top'}>
                      <a className="brand" href={current ? collection : route}
                        onClick={e => follow(e, current?.video_key)} aria-label="ASITube home"
                        title={current ? 'Return to stream' : 'ASITube'}>
                        <picture>
                          <source media="(min-width: 900px)" srcSet="/art/asitube/asitube-header.webp" width="828" height="204" />
                          <img src="/art/asitube/asit-header.webp" width="960" height="432" alt="" />
                        </picture>
                      </a>
                      <div className="browseControls" ref={setBrowseSlot} hidden={!!current} />
                      {current && (
                        <>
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
                            <FlowSwitch playback enabled={showFlow} toggle={() => {
                              if (compactFlow !== null) return setCompactFlow(!compactFlow)
                              setSideFlow(!sideFlow)
                              try { localStorage.setItem('asi:sideFlow', sideFlow ? 'off' : 'on') } catch {}
                            }} />
                          )}
                          {open && following && sequence.length>1 && <button className="skipFilm" onClick={()=>switchFilm(next?.video_key || following.video_key)}>Next</button>}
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
                          <button type="button" className="windowKey" onClick={closeFilm}
                            aria-label="Return to stream" title="Return to stream">×</button>
                          <Fullscreen />
                        </>
                      )}
                    </header>
                  )
                  : undefined
              }
            />
          </Suspense>
          <div ref={holder} className="river" hidden={!!current}>
            <SideStream
              current={current?.video_key}
              sideFlow={roomMode !== '2d' && (showFlow || (venue === 'station' ? !filmPlaying : filmPaused))}
              upcoming={upcoming} toggleNext={toggleNext}
              switchFilm={key => playback.current?.switchFilm(key)}
              play={key => playback.current?.play(key)}
              films={mix} all={all} toggleGroup={toggleGroup}
              renderHeader={(chooseGroup, actions) => browseSlot && createPortal(
                <>
                  <BrowseBar route={route} runtime={runtime} follow={follow} labels={categories.map(l => l.label)}
                    selected={selected} choose={chooseGroup} />
                  <div className="streamTools">{actions}<Fullscreen /></div>
                </>, browseSlot
              )}
              start={first?.video_key}
              listReturn={filmList}
              onDismissList={forgetList}
              onSelect={(key) => choose(key, '#2d')}
              onCinema={(key, top) => choose(key, '#drive-in', top)}
            />
          </div>
        </section>
      )}
    </>
  )
}
