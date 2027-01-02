import { dragRate, lookHelp, lookKey, wheelStep } from '../look'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ClassicCinema } from '../classic/prototypes/classic/cinema'
import type { Audience } from '../classic/prototypes/audience/audience'
import { loadClassicAsset, loadClassicGuests, loadClassicRoom } from './classicAssets'
import {SeatsPanel,classicSeats,useRoomSeats,read,save} from './Seats'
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
  const [seat, setSeat] = useState(()=>read('classicSeat',24,v=>Number.isInteger(v)&&v>=0&&v<60))
  function sit(id:number){setSeat(id);save('classicSeat',id)}
  const [theme, dress] = useState('classic')
  const [guests, show] = useState(()=>read('classicCrowd',true,v=>typeof v==='boolean'))
  const reservations=useRoomSeats('classic',guests)
  const [animalFailed,failedAnimal]=useState(false)
  const [attempt,again]=useState(0)
  const [snacks, serve] = useState(true)
  const zoomRef = useRef<(factor:number)=>void>(()=>{})
  const [reset, center] = useState(0)
  const [names, setNames] = useState<string[]>([])
  return {
    you: reservations.plan.you ?? '', become: reservations.become,
    settings: { zoomRef, seat, theme, guests:reservations.show, plan:reservations.plan, failedAnimal, attempt, snacks, reset, setNames },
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
      <small>Double-click the room to return to Flow.</small>
    </div>,
    audience: <SeatsPanel venue="Classic Cinema" room yours={seat} views={classicSeats} sit={sit}
      guests={classicSeats} seats={reservations.plan.seats} change={reservations.change} selected={25} automatic={guests}
      people you={reservations.plan.you} become={reservations.become}>
      <div className="asi-controls">
        <button type="button" aria-pressed={guests} onClick={()=>{show(!guests);save('classicCrowd',!guests)}}>Automatic audience</button>
        <button type="button" aria-pressed={snacks} disabled={!reservations.show}
          onClick={()=>serve(!snacks)}>Popcorn and drinks</button>
      </div>
      {animalFailed&&<button type="button" onClick={()=>again(n=>n+1)}>Retry companions</button>}
      <small>Your companions stay when the automatic audience is off. Sitting in their seat hides them until you move.</small>
    </SeatsPanel>,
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
  useLayoutEffect(() => {
    props.zoomRef.current = k => actions.current?.zoom(k)
    return () => { props.zoomRef.current = () => {} }
  }, [props.zoomRef])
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
    let plan:Props['plan']|undefined,attempt=-1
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
      if(plan!==p.plan||attempt!==p.attempt){
        plan=p.plan;attempt=p.attempt
        p.failedAnimal(false)
        guests.seating(plan)
      }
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
        const group = await createAudience(room, { lite: eco, autoQuality: auto, load: loadClassicAsset, onGuestError:()=>{if(!closed)latest.current.failedAnimal(true)} })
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
      <canvas ref={canvas} tabIndex={0} aria-label={'Classic Cinema. '+lookHelp+' Double-click the room to return to Flow.'}
        onClick={e=>{ if (e.detail === 1) firstDrag.current = dragged.current }}
        onDoubleClick={e=>{
          if (props.wide || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
              firstDrag.current || dragged.current || e.currentTarget.closest('.asi-stage')?.querySelector('.asi-panel:not([hidden])')) return
          props.onReturnToFlow()
        }}
        onPointerDown={e=>{
          if (!e.isPrimary || e.button !== 0) return
          e.currentTarget.focus({preventScroll:true})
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
          actions.current?.look((last.x-e.clientX)*dragRate,(last.y-e.clientY)*dragRate)
          last.x = e.clientX
          last.y = e.clientY
        }}
        onWheel={e=>{ if (!e.ctrlKey && !e.metaKey) actions.current?.zoom(wheelStep(e.deltaY)) }}
        onKeyDown={e=>{
          const a = actions.current
          if (a && lookKey(e, a.look, a.zoom, a.home)) e.preventDefault()
        }} />
    </div>
    {!ready && <span className="classicNotice" role="status">Opening Classic Cinema…</span>}
    {status==='failed' && <button className="classicNotice" type="button"
      onClick={()=>actions.current?.retry()}>Retry creatures</button>}
  </>
}
