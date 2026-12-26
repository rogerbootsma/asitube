import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ClassicCinema } from '../classic/prototypes/classic/cinema'
import type { Audience } from '../classic/prototypes/audience/audience'
import { loadClassicAsset, loadClassicGuests, loadClassicRoom } from './classicAssets'
import { classicViews } from '../commerce/classicFlight'
import { roomAmbience, sampleThumbnail } from './thumbnailGlow'

function roomFiles() {
  return Promise.all([loadClassicRoom(), loadClassicAsset('light.bin')])
}
export function prepareClassic() {
  if (!(navigator as Navigator & {connection?: {saveData?: boolean}}).connection?.saveData)
    void roomFiles().catch(() => {}) // A selection retries a failed prefetch.
}

const rows = ['A','B','C','D','E','F']
const styles = ['classic','midnight','emerald','plum']
export function useClassicControls() {
  const [seat, sit] = useState(24)
  const [theme, dress] = useState('classic')
  const [guests, show] = useState(true)
  const [snacks, serve] = useState(true)
  const [reset, center] = useState(0)
  const [names, setNames] = useState<string[]>([])
  return {
    settings: { seat, theme, guests, snacks, reset, setNames },
    center: () => center(n => n+1),
    view: <div className="asi-controls classicSeats">
      <div role="group" aria-label="Seat row">
        {rows.map((row, i) => <button key={row} type="button" aria-label={'Seat '+row}
          title={'Row '+row+', seat 5'} aria-pressed={seat===i*10+4}
          onClick={() => { sit(i*10+4); center(n=>n+1) }}>{row}</button>)}
      </div>
      <label>House style
        <select value={theme} disabled={!names.length} onChange={e=>dress(e.target.value)}>
          {names.map((name,i)=><option value={styles[i]} key={styles[i]}>{name}</option>)}
        </select>
      </label>
      <button type="button" onClick={()=>center(n=>n+1)}>Reset view</button>
      <small>Drag or use arrow keys to look around. Scroll or press + and − to zoom. Home faces the screen. Double-click the room to return to Flow.</small>
    </div>,
    audience: <div className="asi-controls">
      <button type="button" aria-pressed={guests} onClick={()=>show(!guests)}>Creatures</button>
      <button type="button" aria-pressed={snacks} disabled={!guests}
        onClick={()=>serve(!snacks)}>Popcorn and drinks</button>
    </div>,
  }
}

type Props = ReturnType<typeof useClassicControls>['settings'] & {
  eco: boolean
  auto: boolean
  still: boolean
  wide: boolean
  film: string | null
  state: number
  onReturnToFlow: () => void
  pause: () => void
  live: {current: HTMLVideoElement | null}
  fallback: () => void
}

// A quality change gets a new canvas. Film, seat and transport changes never remount it.
export function Classic(props: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const latest = useRef(props)
  const actions = useRef<{
    sync(): void
    retry(): void
    home(): void
    look(x:number,y:number): void
    zoom(k:number): void
  } | null>(null)
  const [ready, setReady] = useState(false)
  const [status, report] = useState<'waiting'|'loading'|'ready'|'failed'>('waiting')
  useLayoutEffect(() => {
    latest.current = props
    actions.current?.sync()
  })
  useEffect(() => {
    const target = canvas.current!
    const stage = target.closest('.asi-stage')!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const { eco, auto } = latest.current
    let closed = false, compiled = false, first = false, running = false
    let room: ClassicCinema | undefined, guests: Audience | undefined
    let player: HTMLElement | null = null, frame = 0, timer = 0
    let seat = -1, reset = -1, theme = '', film: string | null = null
    let calm = false, played = false, previous = -1, audienceReady = false
    let shown: boolean | undefined, snacks: boolean | undefined
    let cancelPoster: (() => void) | void, poster: Float32Array | null = null
    // Do not carry the previous film's palette through a slow or missing poster.
    const dark = new Float32Array(30)
    let lastLight: Float32Array | null = null
    const safe = new MutationObserver(checkPicture)
    function checkPicture() {
      if (!player?.hasAttribute('data-hidden') || !room || closed) return
      if (latest.current.state === 1) latest.current.pause()
      room.sit(latest.current.seat, true)
    }
    function detach() {
      safe.disconnect()
      room?.player(null)
      player?.removeAttribute('data-hidden')
      player = null
    }
    function light() {
      if (!room || !film || !running || closed) return
      const live = !calm && latest.current.live.current
      if (live && live.readyState >= 2 && live.srcObject) {
        room.film.mirror(live)
        lastLight = null
        return
      }
      const zones = poster || dark
      if (zones !== lastLight) {
        room.film.glow(zones)
        lastLight = zones
      }
    }
    function direct() {
      if (!guests || !audienceReady) return
      const p = latest.current
      guests.settings.auto = guests.settings.lively = !calm
      if (snacks !== p.snacks) guests.serve(snacks = p.snacks)
      if (shown !== p.guests) guests.show(shown = p.guests)
      if (shown && !calm && running) {
        if (p.state === 1 && !played) guests.cue('wow', {share: .4})
        if (p.state === 0 && previous !== 0 && played) guests.cue('laugh', {share: .5})
      }
      if (p.state === 1) played = true
      if (p.state === 0) played = false
      previous = p.state
    }
    async function invite() {
      if (!room || closed) return
      report('loading')
      try {
        const { createAudience } = await loadClassicGuests()
        if (closed) return
        const group = await createAudience(room, { lite: eco, autoQuality: auto, load: loadClassicAsset })
        if (closed) { group.dispose(); return }
        guests = group
        group.settings.auto = group.settings.lively = !calm
        group.fill(eco ? 24 : 60)
        await group.ready
        if (closed) return
        audienceReady = true
        direct()
        report('ready')
      } catch {
        if (closed) return
        guests?.dispose()
        guests = undefined
        audienceReady = false
        report('failed')
      }
    }
    function afterDraw() {
      if (!room || closed || !running) return
      if (!room.frames) { frame = requestAnimationFrame(afterDraw); return }
      first = true
      classicViews.set(stage, room.viewProjection)
      setReady(true)
      // Let the browser paint the room before starting the cast download.
      frame = requestAnimationFrame(() => { if (!closed) void invite() })
    }
    function sync() {
      if (!room || !compiled || closed) return
      const p = latest.current
      const resting = document.hidden || p.wide
      calm = p.still || motion.matches
      room.calm(calm)
      if (theme !== p.theme) room.theme(theme = p.theme, calm)
      if (film !== p.film) {
        cancelPoster?.()
        film = p.film
        played = false
        previous = -1
        poster = lastLight = null
        if (film) {
          room.film.show('player')
          cancelPoster = sampleThumbnail(film, zones => { poster = roomAmbience(zones); light() })
        }
      }
      const next = film && !p.wide ? stage.querySelector<HTMLElement>('.asi-screen .player') : null
      if (player !== next) {
        detach()
        if (next) {
          player = next
          room.player(player)
          room.film.show('player')
          lastLight = null
          safe.observe(player, { attributes:true, attributeFilter:['data-hidden'] })
          seat = -1
        }
      }
      if (seat !== p.seat || reset !== p.reset) {
        reset = p.reset
        room.sit(seat = p.seat, true)
      }
      if (previous !== p.state || !audienceReady) room.playing(p.state === 1)
      if (resting && running) {
        running = false
        room.stop()
        clearInterval(timer)
        if (!first) cancelAnimationFrame(frame)
      } else if (!resting && !running) {
        running = true
        room.start()
        timer = window.setInterval(light, 125)
        if (!first) frame = requestAnimationFrame(afterDraw)
      }
      light()
      direct()
      checkPicture()
    }
    function fail() { if (!closed) latest.current.fallback() }
    target.addEventListener('webglcontextlost', fail)
    document.addEventListener('visibilitychange', sync)
    motion.addEventListener('change', sync)
    actions.current = {
      sync, retry: () => void invite(),
      home: () => { if (running) room?.sit(seat,true) },
      look: (x,y) => { if (running) room?.look(x,y) },
      zoom: k => { if (running) room?.zoom(k) },
    }
    roomFiles().then(async ([module]) => {
      if (closed) return
      room = module.createClassicCinema(target, { lite: eco, load: loadClassicAsset })
      await room.ready
      if (closed) return
      compiled = true
      room.lamps('auto')
      latest.current.setNames(styles.map(id => room!.themes[id].name))
      sync()
    }).catch(fail)
    return () => {
      closed = true
      classicViews.delete(stage)
      actions.current = null
      target.removeEventListener('webglcontextlost', fail)
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
      clearInterval(timer)
      cancelAnimationFrame(frame)
      cancelPoster?.()
      room?.stop()
      guests?.dispose()
      detach()
      room?.dispose()
    }
  }, [])

  const drag = useRef<{id:number;x:number;y:number;startX:number;startY:number} | null>(null)
  const dragged = useRef(false)
  const firstDrag = useRef(false)
  return <>
    <div className="classicHost" data-room={ready ? 'ready' : 'loading'} data-guests={status}
      data-quality={props.eco ? 'eco' : props.auto ? 'auto' : 'high'}>
      <canvas ref={canvas} tabIndex={0} aria-label="Classic Cinema. Drag or use arrow keys to look. Home resets the view. Double-click the room to return to Flow."
        onClick={e=>{ if (e.detail === 1) firstDrag.current = dragged.current }}
        onDoubleClick={e=>{
          if (props.wide || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
              firstDrag.current || dragged.current || e.currentTarget.closest('.asi-stage')?.querySelector('.asi-panel:not([hidden])')) return
          props.onReturnToFlow()
        }}
        onPointerDown={e=>{
          if (!e.isPrimary || e.button !== 0) return
          dragged.current = false
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = {id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY}
        }}
        onLostPointerCapture={()=>{drag.current=null}}
        onPointerMove={e=>{
          const last = drag.current
          if (!last || last.id !== e.pointerId || !e.currentTarget.hasPointerCapture(e.pointerId)) return
          if (Math.abs(e.clientX-last.startX)+Math.abs(e.clientY-last.startY)>5) dragged.current = true
          // A fast jump into an embedded frame can swallow pointerup.
          if (!(e.buttons & 1)) {
            drag.current = null
            e.currentTarget.releasePointerCapture(e.pointerId)
            return
          }
          actions.current?.look((last.x-e.clientX)*.0025,(last.y-e.clientY)*.0025)
          last.x = e.clientX
          last.y = e.clientY
        }}
        onWheel={e=>{ if (!e.ctrlKey) actions.current?.zoom(Math.exp(Math.sign(e.deltaY)*.08)) }}
        onKeyDown={e=>{
          if (e.ctrlKey || e.metaKey || e.altKey) return
          const a = actions.current
          switch(e.key) {
            case 'Home': a?.home(); break
            case 'ArrowLeft': a?.look(.08,0); break
            case 'ArrowRight': a?.look(-.08,0); break
            case 'ArrowUp': a?.look(0,.06); break
            case 'ArrowDown': a?.look(0,-.06); break
            case '+': case '=': a?.zoom(.93); break
            case '-': a?.zoom(1.07); break
            default: return
          }
          e.preventDefault()
        }} />
    </div>
    {!ready && <span className="classicNotice" role="status">Opening Classic Cinema…</span>}
    {status==='failed' && <button className="classicNotice" type="button"
      onClick={()=>actions.current?.retry()}>Retry creatures</button>}
  </>
}
