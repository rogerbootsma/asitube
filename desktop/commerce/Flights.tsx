import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { animateFlights } from './filmFlight'
import { cover } from '../covers'
import { marquee } from './flowPoster'
import { duration } from '../core/links'
import type { usePlaylists } from './LocalPlaylists'
import type { Entry } from './SideStream'

// Keep the flight nodes and clocks mounted while the windshield opens and closes.
export function Flights({films, current, switchFilm, upcoming, toggleNext, library, renderCard, hidden, paused, start}: {
  films: Entry[]
  current?: string
  switchFilm: (key: string) => void
  upcoming: string[]
  toggleNext: (key: string) => void
  library: ReturnType<typeof usePlaylists>
  renderCard: (film: Entry, slot: number) => ReactNode
  hidden: boolean
  paused: boolean
  start?: string
}) {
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
  const count = Math.min(films.length >= 14 ? 12 : 8, films.length)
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
  // Replace only the picked card or the slot that has faded behind the car.
  const [queue, setQueue] = useState(films)
  // Keep the clocks running when the chosen mix changes. Only the titles change.
  const [source, setSource] = useState(films)
  if (source !== films) {
    setSource(films)
    setQueue(films)
  }
  useLayoutEffect(() => {
    if (!current && !start) return
    // After a long film the original lead may be behind the car. Hand its
    // title to a front-facing slot without rewinding any of the paths.
    let lead = 0
    if (!current && flow.current) {
      const tiles = Array.from(flow.current.querySelectorAll<HTMLElement>('.filmPass'))
      const visible = tiles.findIndex(tile => {
        if (tile.style.visibility !== 'visible' || Number(tile.style.opacity) < .75) return false
        const rect = tile.getBoundingClientRect()
        return rect.left >= 0 && rect.right <= innerWidth && rect.top >= 50 && rect.bottom < innerHeight
      })
      if (visible >= 0) lead = visible
    }
    setQueue(previous => {
      const index = previous.findIndex(f => f.video_key === (current || start))
      if (index < 0) return previous
      const next = previous.slice()
      if (current) {
        if (index >= count || count === next.length) return previous
        const [incoming] = next.splice(count, 1)
        next.push(next[index])
        next[index] = incoming
      } else {
        if (index === lead) return previous
        const displaced = next[lead]
        next[lead] = next[index]
        next[index] = displaced
      }
      return next
    })
  }, [current, start, count])
  function advance(slot: number) {
    setQueue(previous => {
      const next = previous.slice()
      const i = next.findIndex((f, j) => j >= count && f.video_key !== current)
      if (i !== -1) {
        const [incoming] = next.splice(i, 1)
        next.push(next[slot])
        next[slot] = incoming
      }
      return next
    })
  }
  return (
    <>
    {stage && createPortal(<nav ref={flow} className="cinemaFlow" aria-label="Film flow" data-count={count} data-browse={!current} data-paused={paused} data-off={hidden} inert={hidden}>
      {library.warning && <span className="saveWarning" role="status">{library.warning}</span>}
          {queue.slice(0, count).map((film, slot) => {
            const key = film.video_key
            const later = library.lists[0].keys.includes(key)
            const position = upcoming.indexOf(key)
            return (
              <div
                key={slot}
                data-pass={slot}
                data-video={film.video_key}
                data-slot={!current ? slot : undefined}
                data-key={key}
                data-playing={key === current}
                className="filmPass"
                onAnimationIteration={e => {
                  if (e.target !== e.currentTarget) return
                  advance(slot)
                }}
              >
                {!current ? renderCard(film, slot) : <>
                <button type="button" className="sidePick"
                  onClick={() => switchFilm(key)}
                  aria-label={'Switch to ' + film.title + ' by ' + film.channel_title}
                  title={film.title + ' · ' + film.channel_title}
                  style={cover(key)}>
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
                </>}
              </div>
            )
          })}
    </nav>,stage)}
    </>
  )
}
