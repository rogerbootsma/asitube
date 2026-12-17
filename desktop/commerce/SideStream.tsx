'use client'

import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react'
import type { Film } from '../../contracts/types'
import { duration } from '../core/links'
import { cardAttention } from '../cinema/avatars/cardAttention'
import { marquee } from './flowPoster'
import { flight, sidePose, streamTiming } from './sidePaths'
import { PassingFilms, type PassFilm } from './PassingFilms'
import { PlaylistDialog, usePlaylists } from './LocalPlaylists'
import css from './sideStream.module.css'

const Preview = lazy(() => import('./FlowPreview'))
type Entry = Film & {
  channel_id: string
  channel_title: string
  duration_seconds: number
  illustration?: { row: number; col: number }
  details?: { summary: string; tools: string[]; socials: { label: string; url: string }[] }
}
type Lane = { id: string; label: string; films: Entry[] }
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
function art(f: Entry) {
  const a = f.illustration
  return a ? ({ '--fx': a.col * 50 + '%', '--fy': a.row * 20 + '%' } as CSSProperties) : {}
}
export function shelf<T>(lanes: { films: T[] }[]) {
  const all: T[] = []
  // Alternate established picks and recent additions in All. A filtered
  // genre still uses the original curator order.
  const rounds = Math.max(...lanes.map((lane) => lane.films.length))
  for (let i = 0; i < rounds; i++) {
    for (const { films } of lanes) {
      if (i >= films.length) continue
      all.push(films[i % 2 ? films.length - (i + 1) / 2 : i / 2])
    }
  }
  return all
}
type Selection = { film: Entry; panel: Panel }
type Grab = {
  index: number
  pointer: number
  x: number
  y: number
  moved: number
  dragging: boolean
}
const laneCapacity = () => (innerWidth <= 760 ? 2 : 3)
type Props = {
  lanes: Lane[]
  start?: string
  onCinema: (key: string, lane?: string) => void
  onSelect: (key: string) => void
}

export default function SideStream({ lanes, start, onCinema: watch, onSelect }: Props) {
  const library = usePlaylists()
  const [all] = useState(() => {
    const items = shelf(lanes)
    const index = items.findIndex((f) => f.video_key === start)
    // On return the last film leads the stream without covering the road.
    return index > 0 ? items.slice(index).concat(items.slice(0, index)) : items
  })
  const [group, changeGroup] = useState(-1)
  const films = group < 0 ? all : lanes[group].films
  const onCinema = (key: string) => watch(key, lanes[group]?.id)
  const [capacity, resize] = useState(laneCapacity)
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
  const active = selection.film
  const [slots, assign] = useState<Entry[]>([])
  const nodes = useRef<(HTMLElement | null)[]>([])
  const passFilm = useRef<PassFilm>(null)
  const stop = paused || list || !!preview || library.isOpen
  const stopped = useRef(stop)
  stopped.current = stop
  const inspecting = useRef(visible)
  inspecting.current = visible
  function createRing() {
    const count = Math.min(capacity * 4, films.length)
    const cards = films.slice(0, count).map((film, i) => {
      const lane = i % 4
      return {
        film,
        side: (i % 2 === 0 ? -1 : 1) as -1 | 1,
        lower: lane >= 2,
        ...streamTiming(i, count),
        path: flight(),
        target: { key: film.video_key, x: 0, y: 0, secondsLeft: 0 },
        delay: 0,
        speed: 1,
        x: 0,
        y: 0,
        w: 0,
        tilt: 0,
        roll: 0,
      }
    })
    return { cards, cursor: cards.length }
  }
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      if (reduce.matches) {
        pause(true)
        setList(true)
      }
    }
    update()
    const onResize = () => resize(laneCapacity())
    window.addEventListener('resize', onResize)
    reduce.addEventListener('change', update)
    return () => {
      reduce.removeEventListener('change', update)
      window.removeEventListener('resize', onResize)
      clearTimeout(timer.current)
    }
  }, [])
  useEffect(() => {
    hold.current = -1
    grab.current = null
    dragging(null)
    const stream = createRing()
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    assign(stream.cards.map((c) => c.film))
    let last = 0
    let id = 0
    function frame(now: number) {
      const dt = last ? Math.min(0.08, (now - last) / 1000) : 0
      last = now
      const w = innerWidth,
        h = innerHeight
      const { cards } = stream
      cardAttention.passing.length = 0
      cardAttention.target = undefined
      let changed = false
      for (const [i, c] of cards.entries()) {
        const node = nodes.current[i]
        if (!node) continue
        const pointer = grab.current?.index === i && grab.current.dragging ? grab.current : null
        const fixed = !!pointer || hold.current === i
        const freeze = stopped.current || document.hidden
        c.speed = fixed ? 0 : c.speed + (1 - c.speed) * (1 - Math.exp(-dt * 5))
        const period = c.period
        // Keep the original spacing after inspection. Catch up gradually even
        // when held for several loops, without replacing an in-flight film.
        if (!freeze && fixed) c.delay = (c.delay + dt) % period
        if (!freeze && !fixed) {
          const extra = Math.min(c.delay, dt * Math.min(2, c.delay * 0.65)) * c.speed
          c.delay = Math.max(0, c.delay + dt * (1 - c.speed) - extra)
          const before = c.phase
          c.phase += (dt * c.speed + extra) / period
          if (before < .72 && c.phase >= .72) cardAttention.passingSide = c.side
          if (c.phase >= 1) {
            c.phase -= 1
            c.path = flight()
            passFilm.current?.(c.film, i)
            for (let k = 0; k < films.length; k++) {
              const next = films[stream.cursor++ % films.length]
              if (!cards.some((other) => other.film === next)) {
                c.film = next
                changed = true
                break
              }
            }
          }
        }
        const pose = sidePose(c.side, c.phase, w, h, c.lower, c.path)
        const centerWidth = Math.min(w * 0.262, (h * 0.5 - 136) * 1.48)
        const goalWidth = w < 680 ? w * 0.64 : Math.max(168, centerWidth, Math.min(w * 0.31, h * 0.46))
        const ease = pointer ? Math.exp(-Math.max(0, now - pointer.moved - 80) / 160) : 0
        const driftX = pointer ? (pointer.x - w / 2) * 0.33 * ease : 0
        const driftY = pointer ? (pointer.y - (h * 0.25 + 60)) * 0.23 * ease : 0
        const width = pointer
          ? goalWidth
          : fixed
            ? Math.max(pose.width, Math.min(w * 0.32, Math.max(254, w * 0.18)))
            : pose.width
        const px = pointer
          ? w / 2 + driftX
          : fixed
            ? Math.max(width * 0.52, Math.min(w - width * 0.52, pose.x))
            : pose.x
        const py = pointer
          ? Math.max(126 + width / 3, Math.min(h * 0.52 - width / 3, h * 0.25 + 60 + driftY))
          : fixed
            ? Math.max((w <= 760 ? 172 : 120) + width / 3, pose.y)
            : pose.y
        const blend =
          c.w === 0 || (c.phase < 0.009 && !fixed) || reduce.matches
            ? 1
            : 1 - Math.exp(-dt * (pointer ? 14 : 11))
        c.x += (px - c.x) * blend
        c.y += (py - c.y) * blend
        c.w += (width - c.w) * blend
        c.tilt += ((fixed ? 0 : pose.tilt) - c.tilt) * blend
        c.roll += ((fixed ? 0 : pose.roll) - c.roll) * blend
        // Follow the projected center during drags. A recycled slot has a new film key.
        c.target.key = c.film.video_key
        c.target.secondsLeft = (.82 - c.phase) * period / (1 + Math.min(2, c.delay * .65))
        c.target.x = Math.max(-1, Math.min(1, (c.x / w - .45) * 2.25))
        c.target.y = Math.max(-1, Math.min(1, (.46 - c.y / h) * 3.2))
        if (fixed && !document.hidden) cardAttention.target = c.target
        else if (!freeze && !inspecting.current && c.phase > .22 && c.phase < .82)
          cardAttention.passing.push(c.target)
        const scale = c.w / Math.max(1, goalWidth)
        node.style.width = goalWidth + 'px'
        node.style.transform =
          'translate3d(' +
          c.x +
          'px,' +
          c.y +
          'px,0) translate(-50%,-50%) perspective(' +
          Math.max(1100, w) +
          'px) rotateY(' +
          c.tilt +
          'deg) rotateZ(' +
          c.roll +
          'deg) scale(' +
          scale +
          ')'
        node.style.opacity = String(fixed ? 1 : pose.opacity)
        node.style.zIndex = String(pointer ? 60 : fixed ? 35 : Math.round(20 * c.phase))
        const inert = !fixed && (pose.opacity < 0.35 || pose.x < -pose.width * 0.18 || pose.x > w + pose.width * 0.18)
        if (node.inert !== inert) node.inert = inert
      }
      if (changed) assign(cards.map((c) => c.film))
      id = requestAnimationFrame(frame)
    }
    id = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(id)
      cardAttention.target = undefined
      cardAttention.passing.length = 0
      cardAttention.passingSide = undefined
    }
  }, [films, capacity])
  function clear() {
    clearTimeout(timer.current)
    hold.current = -1
    reveal(false)
    pin(false)
  }
  useEffect(() => {
    if (!visible || preview || library.isOpen) return
    const outside = (e: globalThis.PointerEvent) => {
      if (e.target instanceof Node && !stage.current?.contains(e.target)) clear()
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') clear()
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
    const item = slots[grab.current.index]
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
            about: 'Film summary',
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
        <button
          type="button"
          aria-label="Watch film"
          title="Watch film"
          className={css.play}
          onClick={() => onCinema(f.video_key)}
        >
          <Icon name="play" fill />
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
          } else if (list) setList(false)
          else clear()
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
      <div className={css.rail} role="group" aria-label="Choose a lane">
        {['All', ...lanes.map((l) => l.label)].map((name, i) => (
          <button
            type="button"
            key={name}
            aria-pressed={group === i - 1}
            onClick={() => {
              changeGroup(i - 1)
              clear()
              stage.current?.focus()
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className={css.actions}>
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
            setList(!list)
          }}
        >
          <Icon name={list ? 'close' : 'list'} />
        </button>
      </div>
      {list ? (
        <section className={css.list} aria-label="Film list">
          {films.map((item) => (
            <article key={item.video_key}>
              <button onClick={() => onCinema(item.video_key)}>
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
            {slots.map((item, i) => (
              <article
                key={i}
                className={css.fly}
                data-slot={i}
                data-lane={i % 4 < 2 ? 'upper' : 'lower'}
                data-key={item.video_key}
                data-dragging={grabbing === i}
                ref={(node) => {
                  nodes.current[i] = node
                }}
                style={art(item)}
                onPointerMoveCapture={(e) => {
                  if (grab.current) {
                    if (grab.current.index === i) {
                      if (!grab.current.dragging) {
                        if (Math.hypot(e.clientX - grab.current.x, e.clientY - grab.current.y) < 6) return
                        grab.current.dragging = true
                        dragging(i)
                        clear()
                      }
                      grab.current.x = e.clientX
                      grab.current.y = e.clientY
                      grab.current.moved = performance.now()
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
                      moved: performance.now(),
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
            ))}
            <section
              className={css.center}
              data-hidden={!visible}
              data-pinned={pinned}
              inert={!visible}
              style={art(f)}
              aria-label="Selected film"
              data-key={f.video_key}
              onPointerEnter={() => clearTimeout(timer.current)}
              onPointerLeave={() => {
                if (!pinned) leave()
              }}
              onFocusCapture={() => clearTimeout(timer.current)}
            >
              <div className={css.info}>
                <div className={css.heading}>
                  <strong dir="auto">{marquee(f.title)}</strong>
                  <button aria-label="Close details" onClick={clear}>
                    <Icon name="close" />
                  </button>
                </div>
                <div className={css.copy} key={selection.panel}>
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
                  {selection.panel === 'about' && <p>{f.details?.summary || f.title}</p>}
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
                  <div className={css.socials}>
                    {f.details?.socials.map((s) => (
                      <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">
                        {s.label} ↗
                      </a>
                    ))}
                  </div>
                  {selection.panel !== 'about' && <p>{f.details?.summary || f.title}</p>}
                </div>
              </div>
              {strip(f)}
            </section>
          </div>
          <PassingFilms key={group} register={passFilm} previous={films.slice(capacity*4)}
            paused={stop} choose={onCinema} />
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
            <button className={css.watch} onClick={() => onCinema(f.video_key)}>
              Watch
            </button>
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
  )
}
