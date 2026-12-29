'use client'

import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react'
import type { Film } from '../../contracts/types'
import { duration, source } from '../core/links'
import { cover, thumbnail } from '../covers'
import { kalthraxEpisode, marquee } from './flowPoster'
import { ScreenCorner } from '../core/ScreenCorner'
import { Flights } from './Flights'
import { PlaylistDialog, usePlaylists } from './LocalPlaylists'
import css from './sideStream.module.css'

const Preview = lazy(() => import('./FlowPreview'))
export type Entry = Film & {
  channel_id: string
  channel_title: string
  duration_seconds: number
  details?: { summary: string; tools: string[]; socials: { label: string; url: string }[] }
}
type Panel = 'about' | 'creator' | 'tools'
const icons = {
  about: 'M12 22a10 10 0 1 1 0-20 10 10 0 1 1 0 20ZM12 11v6M12 7v.5',
  creator: 'M12 12a4.5 4.5 0 1 1 0-9 4.5 4.5 0 1 1 0 9ZM3.5 21c0-9 17-9 17 0',
  tools:
    'm10 3 2.4 6.6L19 12l-6.6 2.4L10 21l-2.4-6.6L1 12l6.6-2.4L10 3Zm9-2v6m-3-3h6m-2 12v5m-2.5-2.5h5',
  save: 'M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-4-7 4Z',
  play: 'M6 4v16l13-8Z',
  close: 'm6 6 12 12M6 18 18 6',
  pause: 'M8 5v14M16 5v14',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1',
  back: 'm15 5-7 7 7 7',
  next: 'm9 5 7 7-7 7',
}
function Icon({ name, fill = false }: { name: keyof typeof icons; fill?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill={fill ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  )
}
export function shelf<T extends { title: string }>(lanes: { films: T[] }[]) {
  const all: T[] = []
  // Take one film from each selected lane per round until every film is used.
  const rounds = Math.max(...lanes.map((lane) => lane.films.length))
  for (let i = 0; i < rounds; i++) {
    for (const { films } of lanes) {
      if (i >= films.length) continue
      all.push(films[i % 2 ? films.length - (i + 1) / 2 : i / 2])
    }
  }
  // The mix takes films from both ends of each lane. Keep the same slots
  // for this series but fill them in episode order, even across runtime lanes.
  const episodes = all.filter(f => kalthraxEpisode(f.title))
    .sort((a, b) => kalthraxEpisode(a.title) - kalthraxEpisode(b.title))
  let next = 0
  return all.map(f => kalthraxEpisode(f.title) ? episodes[next++] : f)
}
type Selection = { film: Entry; panel: Panel }
type Grab = {
  index: number
  pointer: number
  x: number
  y: number
  film: Entry
  dragging: boolean
}
type Props = {
  renderHeader: (choose: (index: number) => void, actions: ReactNode) => ReactNode
  films: Entry[]
  all: Entry[]
  toggleGroup: (index:number) => void
  start?: string
  listReturn?: {key: string; top: number}
  onDismissList: () => void
  onCinema: (key: string, listTop?: number) => void
  play: (key:string) => void
  current?: string
  sideFlow: boolean
  upcoming: string[]
  toggleNext: (key:string) => void
  switchFilm: (key:string) => void
  onSelect: (key: string) => void
}

export default function SideStream({ renderHeader, films, all, toggleGroup, start, listReturn, onDismissList, onCinema, onSelect, current, play, sideFlow, upcoming, toggleNext, switchFilm }: Props) {
  const library = usePlaylists()
  const [selection, show] = useState<Selection>(() => ({
    film: all[0],
    panel: 'about',
  }))
  const [visible, reveal] = useState(false)
  const [pinned, pin] = useState(false)
  const [paused, pause] = useState(false)
  const [list, setList] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce), (max-height: 460px)').matches,
  )
  const [preview, setPreview] = useState<Entry | null>(null)
  const [grabbing, dragging] = useState<number | null>(null)
  const grab = useRef<Grab | null>(null)
  const hold = useRef(-1)
  const timer = useRef<number | undefined>(undefined)
  const stage = useRef<HTMLDivElement>(null)
  const listNode = useRef<HTMLElement>(null)
  const restored = useRef<Props['listReturn']>(undefined)
  useLayoutEffect(() => {
    if (current) {
      restored.current = undefined
      setList(false)
    } else if (listReturn && restored.current !== listReturn) {
      if (!list) return setList(true)
      const node = listNode.current!
      const row = node.querySelector<HTMLButtonElement>('button[data-film="' + CSS.escape(listReturn.key) + '"]')
      node.scrollTop = listReturn.top
      row?.focus({preventScroll:true})
      row?.scrollIntoView({block:'nearest'})
      restored.current = listReturn
    }
  }, [current, list, listReturn])
  const active = selection.film
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      if (reduce.matches) {
        pause(true)
        setList(true)
      }
    }
    update()
    reduce.addEventListener('change', update)
    return () => {
      reduce.removeEventListener('change', update)
      clearTimeout(timer.current)
    }
  }, [])
  useEffect(() => {
    clear()
    setPreview(null)
    grab.current = null
    dragging(null)
  }, [current, all])
  function clear() {
    clearTimeout(timer.current)
    hold.current = -1
    reveal(false)
    pin(false)
  }
  useEffect(() => {
    if (!visible || preview || library.isOpen) return
    const outside = (e: globalThis.PointerEvent) => {
      if (e.target instanceof Element && !stage.current?.contains(e.target) && !e.target.closest('[data-slot]')) clear()
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      // Escape can make a mouse-clicked card :focus-visible, keeping its
      // animation paused even after the pointer has left the card.
      if (document.activeElement?.closest('.filmPass[data-slot]')) {
        stage.current?.focus({preventScroll:true})
      }
      clear()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [visible, preview, library.isOpen])
  function move(delta: number) {
    const i = visible ? films.indexOf(active) : delta > 0 ? -1 : 0
    inspect(films[(i + delta + films.length) % films.length], 'about', true)
  }
  function inspect(film: Entry, panel: Panel, lock = false) {
    clearTimeout(timer.current)
    if (!pinned || lock || film === active) {
      show({ film, panel })
      reveal(true)
      pin(lock || pinned)
    }
  }
  function leave() {
    hold.current = -1
    if (!pinned) {
      clearTimeout(timer.current)
      timer.current = window.setTimeout(() => reveal(false), 480)
    }
  }
  function release(e: PointerEvent) {
    if (grab.current?.pointer !== e.pointerId) return
    const click = !grab.current.dragging && e.type === 'pointerup'
    const item = grab.current.film
    e.currentTarget.parentElement?.style.removeProperty('translate')
    grab.current = null
    dragging(null)
    hold.current = -1
    if (click) inspect(item, 'about', true)
    else clear()
  }
  function strip(f: Entry, slot?: number) {
    const saved = library.saved(f.video_key)
    return (
      <div className={css.strip}>
        {(['about', 'creator', 'tools'] as const).map((p) => {
          const label = {
            about: f.details?.summary?.trim() ? 'Film summary' : 'Film details',
            creator: 'Creator and socials',
            tools: 'Tools used',
          }[p]
          return (
            <button
              type="button"
              key={p}
              title={label}
              aria-label={label}
              data-panel={p}
              aria-pressed={visible && selection.film === f && selection.panel === p}
              onPointerMove={(e) => {
                if (
                  e.pointerType === 'mouse' && (e.movementX || e.movementY) &&
                  !grab.current && (slot === undefined || hold.current === slot) &&
                  (selection.panel !== p || f !== active)
                ) inspect(f, p)
              }}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible')) inspect(f, p)
              }}
              onClick={() => inspect(f, p, true)}
            >
              <Icon name={p} />
            </button>
          )
        })}
        <button
          type="button"
          title={saved ? 'Edit playlists' : 'Add to playlist'}
          aria-label={saved ? 'Edit playlists' : 'Add to playlist'}
          aria-pressed={saved}
          onClick={() => library.manage(f.video_key)}
        >
          <Icon name="save" fill={saved} />
        </button>
      </div>
    )
  }
  function face(f: Entry) {
    return (
      <>
        <span className={css.genre}>{f.genre}</span>
        <span className={css.time}>{duration(f.duration_seconds)}</span>
        <span className={css.title} dir="auto">
          {marquee(f.title)}
        </span>
        <span className={css.credit}>{f.channel_title}</span>
      </>
    )
  }
  function dismissPreview() {
    setPreview(null)
    clear()
    requestAnimationFrame(() => stage.current?.focus())
  }
  const f = active
  return (
    <>
    <Flights films={films} current={current} start={start} library={library}
      switchFilm={switchFilm} upcoming={upcoming} toggleNext={toggleNext}
      hidden={current ? !sideFlow : list || !!preview || library.isOpen}
      paused={!current && paused}
      renderCard={(item, i) => (
        <div className={css.shell}>
              <article
                key={i}
                className={css.fly}
                data-lane={i % 4 < 2 ? 'upper' : 'lower'}
                data-key={item.video_key}
                data-dragging={grabbing === i}
                style={cover(item.video_key)}
                onPointerMoveCapture={(e) => {
                  if (grab.current) {
                    if (grab.current.index === i) {
                      if (!grab.current.dragging) {
                        if (Math.hypot(e.clientX - grab.current.x, e.clientY - grab.current.y) < 6) return
                        grab.current.dragging = true
                        dragging(i)
                        clear()
                      }
                      e.currentTarget.style.translate = (e.clientX - grab.current.x) + "px " + (e.clientY - grab.current.y) + "px"
                    }
                    return
                  }
                  if (
                    e.pointerType === 'mouse' &&
                    (e.movementX || e.movementY) &&
                    hold.current !== i
                  ) {
                    hold.current = i
                    const control = (e.target as HTMLElement).closest('[data-panel]')
                    inspect(item, (control?.getAttribute('data-panel') as Panel) || 'about')
                  }
                }}
                onPointerLeave={() => {
                  if (!grab.current && hold.current === i) leave()
                }}
                onFocusCapture={(e) => {
                  if (e.target.matches(':focus-visible')) {
                    hold.current = i
                    inspect(item, 'about')
                  }
                }}
                onBlurCapture={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) leave()
                }}
              >
                <button
                  type="button"
                  className={css.cover}
                  aria-label={'Inspect ' + item.title}
                  onPointerDown={(e) => {
                    if (!e.isPrimary || e.button !== 0 || grab.current) return
                    e.currentTarget.setPointerCapture(e.pointerId)
                    clearTimeout(timer.current)
                    grab.current = {
                      index: i,
                      x: e.clientX,
                      y: e.clientY,
                      pointer: e.pointerId,
                      film: item,
                      dragging: false,
                    }
                    hold.current = i
                  }}
                  onLostPointerCapture={release}
                  onPointerCancel={release}
                  onPointerUp={release}
                  onClick={(e) => {
                    if (e.detail === 0) inspect(item, 'about', true)
                  }}
                >
                  {face(item)}
                </button>
                {strip(item, i)}
              </article>
        </div>
      )} />
    {renderHeader((index) => {
      if (listNode.current) listNode.current.scrollTop = 0
      toggleGroup(index)
      clear()
      if (!document.activeElement?.matches('#film-filters button:focus-visible, #film-filters[data-open=true] button')) stage.current?.focus({preventScroll:true})
    }, (
      <>
        <button
          type="button"
          title="Playlists"
          aria-label="Playlists"
          onClick={() => library.browse()}
        >
          <Icon name="save" fill={library.count > 0} />
          {library.count || ''}
        </button>
        {!list && (
          <button
            type="button"
            title={paused ? 'Resume' : 'Pause'}
            aria-label={paused ? 'Resume' : 'Pause'}
            onClick={() => pause(!paused)}
          >
            <Icon name={paused ? 'play' : 'pause'} />
          </button>
        )}
        <button
          type="button"
          title={list ? 'Back to stream' : 'List'}
          aria-label={list ? 'Back to stream' : 'List'}
          onClick={() => {
            clear()
            if (list) onDismissList()
            setList(!list)
          }}
        >
          <Icon name={list ? 'close' : 'list'} />
        </button>
      </>
    ))}
    <section
      className={css.shell}
      data-spatial={!list}
      data-in-car="true"
      aria-label="In-car film discovery"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          if (preview) dismissPreview()
          else if (grab.current) {
            grab.current = null
            dragging(null)
            clear()
          } else if (list) {
            onDismissList()
            setList(false)
          } else clear()
          return
        }
        if (e.target !== stage.current) return
        if (e.key === 'Enter' && visible) onCinema(f.video_key)
        else if (e.key === 'Enter') move(1)
        else if (e.key === ' ') pause(!paused)
        else if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) move(1)
        else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) move(-1)
        else return
        e.preventDefault()
      }}
    >
      {list ? (
        <section className={css.list} aria-label="Film list" ref={listNode}>
          {films.map((item) => (
            <article key={item.video_key}>
              <button data-film={item.video_key} onClick={() => onCinema(item.video_key, listNode.current!.scrollTop)}>
                <img alt="" loading="lazy" src={thumbnail(item.video_key)} />
                <strong>{item.title}</strong>
                <small>
                  {item.channel_title} · {duration(item.duration_seconds)}
                </small>
              </button>
              <button aria-label="Manage playlists" onClick={() => library.manage(item.video_key)}>
                <Icon name="save" fill={library.saved(item.video_key)} />
              </button>
            </article>
          ))}
        </section>
      ) : (
        <div
          ref={stage}
          role="group"
          aria-label="Film river. Click to keep details open, drag to inspect, or use arrow keys to browse. Enter watches the selected film."
          tabIndex={0}
          className={css.sky}
        >
          <div className={css.world}>
            <section
              className={css.center}
              data-hidden={!visible}
              data-pinned={pinned}
              inert={!visible}
              style={visible ? cover(f.video_key,true) : undefined}
              aria-label="Selected film"
              data-key={f.video_key}
              onPointerEnter={() => clearTimeout(timer.current)}
              onPointerLeave={() => {
                if (!pinned) leave()
              }}
              onFocusCapture={() => clearTimeout(timer.current)}
            >
              <div className={css.info} data-info={selection.panel}>
                <div className={css.heading}>
                  <button type="button" className={css.play} aria-describedby="playNotice"
                    onClick={() => play(f.video_key)}>
                    <Icon name="play" fill />Play with YouTube
                  </button>
                </div>
                <div className={css.copy} key={selection.panel}>
                  <strong dir="auto">{marquee(f.title)}</strong>
                  <a
                    href={f.channel_id.startsWith('@')?'https://www.youtube.com/'+f.channel_id:'https://www.youtube.com/channel/'+f.channel_id}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {f.channel_title} ↗
                  </a>
                  <small>
                    {' '}
                    · {f.genre} · {duration(f.duration_seconds)}
                  </small>
                  {selection.panel === 'about' && f.details?.summary?.trim() && <p>{f.details.summary}</p>}
                  {selection.panel === 'tools' && (
                    <p>
                      <b>Tools used</b>
                      <br />
                      {f.details?.tools.length
                        ? f.details.tools.join(' · ')
                        : 'No tools credited for this film.'}
                    </p>
                  )}
                  {selection.panel === 'creator' && (
                    <p>
                      <b>Creator links</b>
                      <br />
                      <a
                        href={'https://www.youtube.com/watch?v=' + f.video_key.slice(3)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Original film ↗
                      </a>
                    </p>
                  )}
                </div>
                <div className={css.notice} id="playNotice">
                  Play lets YouTube receive device and viewing data and use cookies this session.{' '}
                  <a href="/privacy.html" target="_blank" rel="noopener">Privacy</a>
                </div>
              </div>
              {strip(f)}
              <ScreenCorner label="Close details" onClose={clear} />
            </section>
          </div>
          <div className={css.dock} data-hidden={!pinned} inert={!pinned}>
            <button aria-label="Previous film" onClick={() => move(-1)}>
              <Icon name="back" />
            </button>
            <button
              onClick={() => {
                pin(true)
                setPreview(f)
              }}
            >
              Preview
            </button>
            <button aria-label="Next film" onClick={() => move(1)}>
              <Icon name="next" />
            </button>
            <button onClick={() => onSelect(f.video_key)}>2D</button>
            <a href={source(f.video_key)} target="_blank" rel="noopener noreferrer">YouTube ↗</a>
          </div>
        </div>
      )}
      {preview && (
        <div className={css.preview} role="region" aria-label="Film preview">
          <Suspense fallback={<button onClick={dismissPreview}>Close preview</button>}>
            <Preview
              film={preview}
              fixture={false}
              onClose={dismissPreview}
              onSelect={onSelect}
              onCinema={onCinema}
            />
          </Suspense>
        </div>
      )}
      <PlaylistDialog library={library} films={all} onWatch={onCinema} />
    </section>
    </>
  )
}
