'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { lookHelp, wheelStep } from '../look'
import type { CinemaProps, Cue } from '../../contracts/types'
import { venues, type Venue } from '../core/venue'
import { FlowSwitch } from '../FlowSwitch'
import { Station, useStationControls, prepareStation } from './Station'
import { House, useHouseControls, prepareHouse } from './House'
import { Classic, prepareClassic, useClassicControls } from './Classic'
import { useCompanions } from './avatars/Companions'
import { cueAt, pose } from './cues'
import { autoEco, flybyBudget, type Mode } from './quality'
import { Targets, advance } from './Targets'
import { RoomSettings, moods } from './RoomSettings'
import { Dock } from './Dock'
import { loadCabinCast } from './classicAssets'
import { loadFox } from './foxAssets'
import { loadCat } from './catAssets'
import { settle, untouched } from './crew'
import { loadBody } from './bodyAssets'
import type { OwnBody } from './places'
import { initialRide, privateRide, CabinLights, RimSwitch, SeatMenu } from './CabinMenu'
import { interiorColors, useCadillacAppearance } from './CadillacAppearance'
import { defaultLens, useView } from './view'
import { projectPlayer } from './playerView'
import { cardAttention } from './avatars/cardAttention'
import { WatchBar } from './WatchBar'
import { startGlow } from './liveGlow'
import { edgeGradient, sampleThumbnail } from './thumbnailGlow'
import { lightBeat } from './avatars/subtitles'
import { defaultHalo, haloRanges, readHalo, type HaloSettings } from './frameGlow'
import {read,save,seatNames} from './Seats'
import { isAnimal } from './avatars/dialogue'
import { loadClassic, Ocean, SeaCast, seaGuests, validCrew, rememberSea, rememberFloats, rememberScene, SeaPlace, type Catalogue, type FriendsState, type SeaChoices, type SeaNow, type SeaScene } from './Ocean'
import './cinema.css'

type Renderer = ReturnType<typeof import('./renderer').start>

export default function Cinema(input: Omit<CinemaProps, 'initialVenue'> & {
  initialVenue: Venue
  filmState: number
  playbackFailed?: boolean
  pauseFilm: () => void
  onReturnToFlow?: () => void
  consent: boolean
  screenPalette?: Float32Array
  gathered?: boolean
  playStart: number
  onVenue: (venue: Venue) => void
  onCompactChange: (compact: boolean) => void
}) {
  const [track, setTrack] = useState<CinemaProps['cueSheet']>(null)
  const [hiddenBar, hideBar] = useState(false)
  const [glow, setGlow] = useState('Artwork')
  const [halo,setHalo] = useState(() => {
    if (true) {
      try {
        const preset=localStorage.getItem('asi:frameGlow')
        if (preset === 'Soft' || preset === 'Off') return preset
      } catch {}
    }
    return 'Vivid'
  })
  const [haloSettings,setHaloSettings]=useState(() =>
    true ? readHalo() : defaultHalo)
  function tuneHalo(next:HaloSettings) {
    setHaloSettings(next)
    try { localStorage.setItem('asi:haloSettings',JSON.stringify(next)) } catch {}
  }
  const [lightStatus, lightMessage] = useState('')
  const [connected, setConnected] = useState(false)
  const rimEnabled = halo!=='Off' && haloSettings.intensity>0
  const haloNode = useRef<HTMLDivElement>(null)
  const [thumbnail,setThumbnail] = useState<{key:string;zones:Float32Array;gradient:string} | null>(null)
  const croppedVideo = useRef<HTMLVideoElement | null>(null)
  const liveZones = useRef<Float32Array | null>(null)
  const stopLight = useRef<(() => void) | null>(null)
  const matching = ['Live','Choosing tab','Panned','Waiting','Black'].includes(lightStatus)
  const props = track && track.video_key === input.initialVideoKey && input.children
    ? { ...input, cueSheet: track } : input
  useEffect(() => { setTrack(null) }, [input.initialVideoKey, !!input.children])
  // The host navigates to a different static page for each film.
  const [saved] = useState(() => {
    try {
      return sessionStorage.getItem('asi.cabin')?.split(',') ?? []
    } catch {
      return []
    }
  })
  // The internal desert ID is retained for the cabin renderer and existing CSS.
  const venue = props.initialVenue
  const desert = venue === 'desert'
  const station = venue === 'station'
  const house = venue === 'house'
  const previousHouse = useRef<Venue>('desert')
  const [houseError, houseFailed] = useState(false)
  const cloud = useHouseControls(!!props.children)
  const previousStation = useRef<Venue>('desert')
  const [stationError, stationFailed] = useState(false)
  const orbit = useStationControls(!!props.children)
  useEffect(() => {
    if (!stationError && !houseError) return
    const id = setTimeout(() => { stationFailed(false); houseFailed(false) },6000)
    return () => clearTimeout(id)
  },[stationError,houseError])
  const classic = venue === 'classic'
  const controls = useClassicControls()
  const previousRoom = useRef<Venue>('desert')
  const [classicError, setClassicError] = useState(false)
  const [clearView, clear] = useState(false)
  useLayoutEffect(() => {
    if (!station) previousStation.current = venue
    if (!house) previousHouse.current = venue
    if (!classic) previousRoom.current = venue
  }, [venue])
  useEffect(() => {
    if (!classicError) return
    const id = setTimeout(() => setClassicError(false), 6000)
    return () => clearTimeout(id)
  }, [classicError])
  const setVenue = props.onVenue
  const ocean = venue === 'ocean'
  const room = useRef<HTMLElement>(null)
  const [weather, setWeather] = useState(rememberSea)
  const [calm, setCalm] = useState(() => {
    try { return sessionStorage.getItem('asi:calmSea') !== 'off' } catch { return true }
  })
  const [seaRaised, setSeaRaised] = useState(false)
  const [centerSea, resetSea] = useState(0)
  const [presets, setPresets] = useState<[string, string][]>([])
  function updateWeather(id: string) {
    setWeather(id)
    try { sessionStorage.setItem('asi:seaPreset', id) } catch {}
  }
  const [floats, setFloats] = useState(rememberFloats)
  const [catalogue, setCatalogue] = useState<Catalogue>([])
  function updateFloats(patch: Record<string, string>) {
    const next = { ...floats, ...patch }
    setFloats(next)
    try { sessionStorage.setItem('asi:seaFloats', JSON.stringify(next)) } catch {}
  }
  const [seaScene, setSeaScene] = useState<SeaScene>(rememberScene)
  const [seaNow, setSeaNow] = useState<SeaNow>()
  const [seaChoices, setSeaChoices] = useState<SeaChoices>()
  // The sea has the last word: the beach needs the island, and the northern lights need a night.
  function reportScene(now: SeaNow) {
    setSeaNow(now)
    const { place, island, time } = now
    setSeaScene({ place, island, time })
    try { sessionStorage.setItem('asi:seaScene', JSON.stringify({ place, island, time })) } catch {}
  }
  const [seaError, setSeaError] = useState(false)
  const [friendState, reportFriends] = useState<FriendsState>('ready')
  const [attempt, retry] = useState(0)
  const [waiting, setWaiting] = useState(false)
  useEffect(() => {
    if (!ocean || friendState !== 'loading') { setWaiting(false); return }
    const timer = setTimeout(() => setWaiting(true), 1700)
    return () => clearTimeout(timer)
  }, [ocean, friendState])
  const retryFriends = <button type="button" onClick={() => retry(n => n + 1)}>Retry friends</button>
  const [crew, setCrew] = useState<string[] | null>(() => {
    try {
      const ids = JSON.parse(sessionStorage.getItem('asi:floatFriends') ?? 'null')
      if (validCrew(ids))
        return ids
    } catch { /* Start with the current cabin companions. */ }
    return null
  })
  function updateCrew(ids: string[]) {
    setCrew(ids)
    try { sessionStorage.setItem('asi:floatFriends', JSON.stringify(ids)) } catch {}
  }
  const view = useView(privateRide, privateRide && connected && venue === 'desert')
  const [ride,setRide]=useState(()=>{
    const {seat,guests}=settle(read('cadillac',initialRide,v=>Number.isInteger(v.seat)&&v.seat>=0&&v.seat<=4
      &&Array.isArray(v.guests)&&v.guests.length===3&&v.guests.every(id=>id===''||typeof id==='string'&&id!=='frog'&&id!=='robot'&&Object.hasOwn(seatNames,id))
      &&new Set(v.guests.filter(Boolean)).size===v.guests.filter(Boolean).length))
    return {...initialRide,seat,guests}
  })
  useEffect(()=>save('cadillac',{v:2,seat:ride.seat,guests:ride.guests}),[ride.seat,ride.guests])
  // Your own body is the same person here and in the Classic Cinema.
  const {you,become}=controls
  const body=useRef<OwnBody>({id:'',here:0})
  body.current.id=you
  const change = (patch: Partial<typeof ride>) => setRide(prev => ({ ...prev, ...patch }))
  const driving = privateRide && ride.seat === 1
  const raised = ocean ? seaRaised : desert && view.raised && !!props.gathered && !view.compact
  const [wide, setWide] = useState(false)
  const filmSelected = !!props.children
  const compact = view.compact && !wide
  useLayoutEffect(() => { view.setCompact(false) }, [filmSelected, props.initialVideoKey, venue, input.playStart])
  useLayoutEffect(() => {
    if (!compact) return
    input.onCompactChange(true)
    return () => input.onCompactChange(false)
  }, [compact, input.onCompactChange])
  useEffect(() => {
    if (true) {
      if (filmSelected) view.center()
      else setWide(false)
    }
  }, [filmSelected, props.initialVideoKey])
  const [full, setFull] = useState(false)
  useEffect(() => {
    const update = () => setFull(document.fullscreenElement === room.current)
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  const [mode, setMode] = useState<Mode>('AUTO')
  const [eco, setEco] = useState(false)
  const [skyPaused, setSkyPaused] = useState(false)
  const [flybys, setFlybys] = useState(() => {
    try { return localStorage.getItem('asi:flybys') !== 'off' } catch { return true }
  })
  const autoPaused = skyPaused && flybys && mode === 'AUTO'
  function toggleFlybys() {
    setFlybys(!flybys)
    try { localStorage.setItem('asi:flybys', flybys ? 'off' : 'on') } catch {}
  }
  const [still, setStill] = useState(false)
  const [viewer, setViewer] = useState(saved[3] !== '0')
  const [failed, setFailed] = useState(false)
  const [eldorado, setEldorado] = useState(false)
  const [caption, setCaption] = useState<{ key: string | null; sheet: CinemaProps['cueSheet']; cue: Cue } | null>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const renderer = useRef<Renderer | null>(null)
  const [drive, setDrive] = useState(moods.desert.includes(saved[4]) ? saved[4] : moods.desert[0])
  const movieKey = (desert || station || house) &&
    filmSelected ? props.initialVideoKey : null
  const edges = thumbnail && thumbnail.key===movieKey ? thumbnail : null
  useEffect(()=>{
    if (!movieKey || !rimEnabled || edges) return
    return sampleThumbnail(movieKey,zones=>setThumbnail({key:movieKey,zones,gradient:edgeGradient(zones)}))
  },[movieKey,rimEnabled,edges])
  const [passenger, seat] = useState(saved[2] === '1')
  const [hello, wave] = useState(0)
  const [reply, say] = useState('')
  useEffect(() => {
    if (!hello) return
    say(['I saved you a seat.', 'Ready for the next turn?', 'Pass the popcorn!'][(hello - 1) % 3])
    const timer = setTimeout(() => say(''), 3200)
    return () => {
      clearTimeout(timer)
      say('')
    }
  }, [hello])
  useEffect(() => {
    if (!viewer || venue !== 'desert') say('')
  }, [venue, viewer])
  const [interior, setInterior] = useState(Number(saved[0]) || 0xedd3a9)
  const appearance = useCadillacAppearance(desert, eldorado && !failed, interior, setInterior)
  const [trippy, setTrippy] = useState(saved[1] === '1')
  useEffect(() => {
    try {
      sessionStorage.setItem(
        'asi.cabin',
        [interior, +trippy, +passenger, +viewer, drive].join(','),
      )
    } catch {
      /* storage can be disabled */
    }
  }, [interior, trippy, passenger, viewer, drive])
  const [glance, requestGlance] = useState(0)
  const greet = () => requestGlance((x) => x + 1)
  const companions = useCompanions(
    props.cueSheet,
    props.initialVideoKey,
    venue === 'desert' && viewer && !failed,
    greet,
    () => props.currentTimeMs(),
    driving, privateRide ? ride.guests : undefined,
  )
  const animals = crew ?? (untouched(companions.actor, ride.guests) ? seaGuests('', [], companions.frog) : seaGuests(companions.actor, ride.guests, companions.frog))
  const [aim, setAim] = useState(0)
  const [genre, setGenre] = useState('')
  const films = props.featured.films
  const state = {
    raised,
    companions,
    ride,
    appearance: appearance.active,
    view,
    props,
    wide,
    tint: glow === 'Artwork' ? 0x9dcfff : glow === 'Warm' ? 0xffaa61 : glow === 'Cool' ? 0x77bdff : 0,
    palette: glow === 'Artwork' ? (rimEnabled && edges ? edges.zones : input.screenPalette) : null,
    halo: rimEnabled ? (halo==='Soft' ? .48 : 1)*haloSettings.intensity/100 : 0,
    venue,
    mode,
    still,
    flybys,
    viewer,
    atmosphere: moods.desert.indexOf(drive),
    aim,
    glance,
    interior,
    trippy,
    passenger,
    hello,
  }
  const latest = useRef(state)
  useEffect(() => {
    latest.current = state
  })
  useEffect(() => {
    if (!desert) {
      setFailed(false)
      setEldorado(false)
      setEco(autoEco())
      return
    }
    const target = canvas.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let stopped = false,
      lost = false,
      request = 0,
      time = 0,
      last = 0,
      previousDraw = 0,
      slow = 0
    const steering = { angle: 0, speed: 0 }
    let pollAt = 0,
      sampled: number | null = null
    const measureFlybys = flybyBudget()
    let suppressed = false
    let automatic = autoEco(),
      effective = false,
      active: Cue | null = null
    let previousState: typeof state | undefined,
      wasReduced = false
    let width = target.clientWidth,
      height = target.clientHeight
    const resize = new ResizeObserver(() => {
      width = target.clientWidth
      height = target.clientHeight
      previousDraw = 0
    })
    resize.observe(target)
    const screen = target.closest('.asi-stage')!.querySelector<HTMLElement>('.asi-screen')!
    // Both desktop layers are siblings of the WebGL canvas. Match its 60°
    // vertical lens and the inverse XYZ view rotation in CSS (Y points down).
    // Publish only on a view change and on the same frame as the scene draw.
    const root = true
      ? target.closest<HTMLElement>('[data-rc2-desktop] #root') : null
    let lastYaw = 0, lastPitch = 0, lastHeight = 0, lastZoom = 1
    let filmWidth = screen.offsetWidth, lastFilmWidth = 0
    const filmSize = root && new ResizeObserver(([entry]) => {
      filmWidth = entry.contentRect.width
      previousDraw = 0
    })
    filmSize?.observe(screen)
    let approach = 0, lift = 0
    let pulse = 1
    let pictureKey: string | null = null
    function projectFilms(car: boolean, yaw: number, pitch: number, zoom = 1) {
      if (!root) return
      if (!car) yaw = pitch = 0
      if (yaw === lastYaw && pitch === lastPitch && height === lastHeight &&
        zoom === lastZoom && filmWidth === lastFilmWidth) return
      lastFilmWidth = filmWidth
      lastZoom = zoom
      root.dataset.filmZoom = String(zoom)
      lastYaw = yaw
      lastPitch = pitch
      lastHeight = height
      root.dataset.filmYaw = String(yaw)
      root.dataset.filmPitch = String(pitch)
      if (!yaw && !pitch) {
        root.style.removeProperty('--film-view')
        screen.style.removeProperty('--player-view')
        return
      }
      const d = height * zoom / (2 * Math.tan(Math.PI / 6))
      root.style.setProperty('--film-view',
        `perspective(${d}px) translateZ(${d}px) rotateX(${pitch}rad) rotateY(${-yaw}rad) translateZ(${-d}px)`)
      projectPlayer(screen, filmWidth, height, yaw, pitch, d)
    }
    let watching = !!screen.querySelector('iframe,.embed')
    if (root) setConnected(watching)
    const watch = new MutationObserver(() => {
      const next = !!screen.querySelector('iframe,.embed')
      if (next !== watching) {
        watching = next
        if (root) setConnected(next)
        previousDraw = 0
      }
    })
    watch.observe(screen, { childList: true, subtree: true })
    let carReady = false
    function fallback() {
      projectFilms(false, 0, 0)
      lost = true
      renderer.current?.dispose()
      renderer.current = null
      setFailed(true)
      carReady = false
      setEldorado(false)
    }
    function init() {
      loadClassic()
        .then(({ start }) => {
          if (stopped || lost || renderer.current) return
          renderer.current = start(target, () => {
            previousDraw = 0
          })
          previousDraw = 0
          setFailed(false)
        })
        .catch(() => {
          if (!stopped) fallback()
        })
    }
    function restore() {
      lost = false
      init()
    }
    function contextLost(e: Event) {
      e.preventDefault()
      fallback()
    }
    target.addEventListener('webglcontextlost', contextLost)
    target.addEventListener('webglcontextrestored', restore)
    init()
    function tick(now: number) {
      request = requestAnimationFrame(tick)
      const current = latest.current
      const { props: p, venue: v, mode: m, still: freeze, viewer: show } = current
      const reduced = motion.matches || freeze
      const delta = last ? now - last : 0
      last = now
      if (!reduced) time += Math.min(100, delta) * 0.001
      advance(steering, current.aim, delta, reduced)
      const suppress = measureFlybys(delta,
        !document.hidden && !reduced && !lost && !!renderer.current && v === 'desert' &&
          !p.children && width > 0 && height > 0,
        m === 'AUTO' && current.flybys)
      if (suppress !== suppressed) {
        suppressed = suppress
        setSkyPaused(suppress)
      }
      const low = m === 'ECO' || (m === 'AUTO' && automatic)
      if (effective !== low) {
        effective = low
        setEco(low)
      }
      let ms: number | null = null,
        playing = false
      const lit = !!root && watching && v==='desert' && current.halo>0
      const animateGlow = lit && !reduced
      const hasSheet = p.cueSheet?.video_key === p.initialVideoKey
      if (lit || (show && hasSheet)) {
        try {
          playing = p.playing()
          // Poll paused clocks too. A seek can occur without a play event.
          if (previousState !== current || now >= pollAt || playing) {
            sampled = p.currentTimeMs()
            pollAt = now + 50
          }
          ms = sampled
        } catch {
          sampled = null
          playing = false
        }
      }
      // Keep using the actual picture through pauses, seeks and buffering.
      // Re-arm the poster on unload or when the resident player changes film.
      if (!watching || pictureKey !== p.initialVideoKey) pictureKey = null
      if (lit && (playing || (ms != null && ms > 0))) pictureKey = p.initialVideoKey
      if (haloNode.current) haloNode.current.toggleAttribute('data-picture', !!pictureKey)
      const cue = show ? cueAt(p.cueSheet, p.initialVideoKey, ms) : null
      const changed = active !== cue
      if (changed) {
        active = cue
        setCaption(cue ? { key: p.initialVideoKey, sheet: p.cueSheet, cue } : null)
      }
      const mouth = current.companions.frame(now, show && hasSheet ? ms : null, cue, show && hasSheet && playing, reduced)
      const engine = renderer.current
      if (!engine || !width || !height) return
      if (previousState === current && !changed && previousDraw) {
        if (reduced && wasReduced) return
        if (low && !reduced && !wasReduced && now - previousDraw < 32) return
      }
      previousState = current
      wasReduced = reduced
      if (!low && !reduced && m === 'AUTO' && delta > 27 && delta < 250) {
        if (++slow >= 45) automatic = true
      } else slow = Math.max(0, slow - 1)
      // The private desk keeps the same room and player from selection
      // through consent. Move the lens once and preserve manual look-around.
      const carFilm = !!root && v === 'desert' && !!p.children
      const close = carFilm && width >= 760 && height >= 650
      const step = reduced ? 1 : Math.min(100, previousDraw ? now-previousDraw : delta) / 850
      const before = approach
      approach = Math.min(1, Math.max(0, approach + (close ? step : -step)))
      const travel = approach * approach * (3 - 2 * approach)
      // Reframe the windshield at the lens extremes while keeping the movie
      // fitted to its reserved area. Manual pitch is always additive.
      const lensLift = .8*(Math.atan(Math.tan(.28)/current.view.zoom)-.28)
      // Raise the gaze on the first playing event, not at the consent prompt.
      lift = Math.min(1, Math.max(0, lift + (current.raised ? step : -step)))
      const standard = .147 + lensLift
      // Rear seats need less lift to keep the driver and windshield in view.
      const front = current.ride.seat === 1 || current.ride.seat === 2
      const high = front ? Math.atan(.57/current.view.zoom) : standard + .078/current.view.zoom
      const viewingPitch = standard + (high-standard)*lift*lift*(3-2*lift)
      if (before !== approach && root) {
        if (close && travel < 1) {
          const out = 1 - travel
          root.style.setProperty('--film-entry',
            `translateY(${-.17*height*out}px) perspective(${1.3*height}px) rotateX(${5*out}deg) scale(${1-.38*out})`)
        } else root.style.removeProperty('--film-entry')
      }
      // Use the media clock, including after a seek. Ease both the CSS
      // backlight and the reflected lower-edge light with one envelope.
      const beat = animateGlow && playing && ms!=null
        ? .055*Math.sin(ms*Math.PI/3400) + (hasSheet ? lightBeat(p.cueSheet,ms) : 0) : 0
      const dt = Math.min(100,previousDraw ? now-previousDraw : delta)
      pulse = animateGlow ? pulse+(1+beat-pulse)*(1-Math.exp(-dt/180)) : 1
      const level=pulse.toFixed(3)
      const style=haloNode.current?.style
      if (style && style.getPropertyValue('--pulse')!==level) style.setProperty('--pulse',level)
      previousDraw = now
      try {
        const zones = carFilm && watching && !reduced ? liveZones.current ?? current.palette : current.palette
        engine.draw(v, width, height, {
          ride: privateRide ? current.ride : undefined,
          appearance: current.appearance,
          actor: current.companions.actor,
          actorReady: current.companions.actorReady, loadCabinCast, loadFox, loadCat,
          own: v === 'desert' ? body.current : undefined, loadBody,
          frog: current.companions.frog,
          hop: current.companions.hop,
          mouth,
          watching: watching || carFilm,
          playing: carFilm && playing,
          flybys: current.flybys && !suppressed,
          screenTint: carFilm ? current.tint : undefined,
          screenZones: carFilm ? zones : null,
          frameGlow: current.halo*pulse,
          expanded: current.wide,
          zoom: current.view.zoom,
          yaw: current.view.yaw,
          pitch: current.view.pitch + travel * (viewingPitch + (7-current.view.height)*.008) *
            Math.max(0, Math.cos(current.view.yaw)) ** 2 * Math.cos(current.view.pitch),
          eye: current.view.height / 100,
          atmosphere: current.atmosphere,
          t: reduced ? 0 : time,
          aspect: width / height,
          eco: low,
          selected: p.initialVideoKey,
          reduced,
          glance: current.glance,
          interior: current.interior,
          trippy: current.trippy,
          passenger: current.passenger && current.ride.seat !== 2 && !current.ride.guests[0],
          focusCard: cardAttention.target,
          passingCards: cardAttention.passing,
          passingSide: cardAttention.passingSide,
          hello: current.hello,
          bend: steering.angle,
          twilight: false,
          orbit: [],
          viewer: show,
          reaction: pose(cue, ms, reduced),
        })
        const realCar = target.dataset.cabin === 'eldorado'
        if (realCar !== carReady) {
          carReady = realCar
          setEldorado(realCar)
        }
        projectFilms(v === 'desert', current.view.yaw, current.view.pitch, current.view.zoom)
      } catch (error) {
        console.warn('Cinema draw failed', error)
        fallback()
      }
    }
    request = requestAnimationFrame(tick)
    return () => {
      stopped = true
      cancelAnimationFrame(request)
      resize.disconnect()
      filmSize?.disconnect()
      watch.disconnect()
      root?.style.removeProperty('--film-view')
      screen.style.removeProperty('--player-view')
      if (root) {
        delete root.dataset.filmYaw
        delete root.dataset.filmZoom
        delete root.dataset.filmPitch
      }
      root?.style.removeProperty('--film-entry')
      target.removeEventListener('webglcontextlost', contextLost)
      target.removeEventListener('webglcontextrestored', restore)
      renderer.current?.dispose(true)
      renderer.current = null
    }
  }, [desert])
  const youtubeFilm = filmSelected && props.initialVideoKey?.startsWith('yt:')
  const dashboard = desert && youtubeFilm && !failed
  const showBar = youtubeFilm && !wide && (!desert || (dashboard && !hiddenBar))
  const signoffVenue = {desert:'cosmic_convertible', station:'iss_cupola', classic:'classic_cinema', ocean:undefined, house:undefined}[venue]
  const canMatch = (dashboard || classic || station || house) && props.consent && !still
  useEffect(() => {
    if (!showBar) return
    // The composer handles its own Escape. After a pan or a keyboard
    // visit to Side Flow, close it only if no other menu owns the key.
    const stage = room.current?.querySelector('.asi-stage')
    if (!stage) return
    function dismiss(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing ||
          !(event.target instanceof Element) || !stage?.contains(event.target) ||
          event.target.closest('.watchBar, input, textarea, select, [contenteditable]') ||
          stage.querySelector('.asi-panel:not([hidden])') ||
          (CSS.supports('selector(:popover-open)') && document.querySelector(':popover-open'))) return
      const trigger = stage.querySelector<HTMLButtonElement>('.commentTrigger[aria-expanded="true"]')
      if (!trigger?.getClientRects().length) return
      event.preventDefault()
      trigger.click()
      trigger.focus({ preventScroll: true })
    }
    document.addEventListener('keydown', dismiss)
    return () => document.removeEventListener('keydown', dismiss)
  }, [showBar])
  const lastHalo = useRef(halo==='Off' ? 'Vivid' : halo)
  function setFrameMode(mode:string) {
    if (mode!=='Off') lastHalo.current=mode
    if (mode!=='Off' && !haloSettings.intensity) tuneHalo({...haloSettings,intensity:100})
    setHalo(mode)
    try { localStorage.setItem('asi:frameGlow',mode) } catch {}
  }
  function enableRim() {
    if (halo==='Off') setFrameMode(lastHalo.current)
    if (!haloSettings.intensity) tuneHalo({...haloSettings,intensity:100})
  }
  function toggleRim() {
    if (rimEnabled) setFrameMode('Off')
    else enableRim()
  }
  const frameControls = <>
    <label>Frame glow{' '}
      <select aria-label="Frame glow" value={halo} onChange={e=>setFrameMode(e.target.value)}>
        <option>Off</option><option value="Soft">Subtle</option><option>Vivid</option>
      </select>
    </label>
    {haloRanges.map(([key,label,min,max])=>(
      <label key={key}>{label}<output>{haloSettings[key]}%</output>
        <input type="range" min={min} max={max} step="5" aria-label={'Frame '+label.toLowerCase()}
          value={haloSettings[key]} aria-valuetext={haloSettings[key]+'%'}
          onChange={e=>{
            if (halo==='Off') setFrameMode(lastHalo.current)
            tuneHalo({...haloSettings,[key]:+e.target.value})
          }} />
      </label>
    ))}
    <button type="button" onClick={()=>tuneHalo(defaultHalo)}>Reset frame sliders</button>
  </>
  const lightHint = lightStatus === 'Live' ? 'Light follows the player. Stop matching to end tab capture.'
    : lightStatus === 'Choosing tab' ? 'Choose this ASITube tab in the browser picker.'
    : lightStatus === 'Panned' ? 'Cabin reflections paused while looking around. Press Home to recenter.'
    : lightStatus === 'Waiting' ? 'Waiting for a picture from the shared player.'
    : lightStatus === 'Black' ? 'The shared picture is black. Some videos block capture.'
    : lightStatus || (!canMatch ? 'Load YouTube and enable motion to match the video.'
      : 'Optional for the 3D cabin only. Share this ASITube tab to match the seats and driver to the film. No audio or recording.')
  const lightAction = lightStatus === 'Live' ? 'Stop cabin sync ×' : lightStatus === 'Panned' ? 'Recenter cabin'
    : lightStatus === 'Waiting' ? 'Waiting ×' : lightStatus === 'Black' ? 'Black picture ×'
    : matching ? 'Cancel ×' : lightStatus ? 'Retry sync' : 'Sync glow'
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const stop = () => { stopLight.current?.(); stopLight.current = null }
    motion.addEventListener('change',stop)
    if (!canMatch) lightMessage('')
    return () => {
      motion.removeEventListener('change',stop)
      stop()
    }
  }, [canMatch])
  function matchPicture() {
    if (matching) return stopLight.current?.()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches)
      return lightMessage('Reduced motion keeps the light steady.')
    const embed = room.current?.querySelector<HTMLElement>('.asi-screen .embed')
    if (!canMatch || !embed) return
    if (glow==='Off') setGlow('Artwork')
    if (station) orbit.center()
    else if (house) cloud.center()
    else if (classic) controls.center()
    else view.center()
    stopLight.current = startGlow(embed,liveZones,lightMessage,croppedVideo)
  }
  const centerView = station ? orbit.center : house ? cloud.center : classic ? controls.center : ocean ? () => resetSea(n => n+1) : view.center
  const seaZoom = useRef<(factor:number)=>void>(()=>{})
  function zoomBy(k:number) {
    if (station) orbit.settings.scene.current?.zoom(k)
    else if (house) cloud.settings.scene.current?.zoom(k)
    else if (classic) controls.settings.zoomRef.current(k)
    else if (ocean) seaZoom.current(k)
    else view.zoomBy(k)
  }
  const wheelZoom = useRef(zoomBy)
  useLayoutEffect(() => { wheelZoom.current = zoomBy })
  useLayoutEffect(() => {
    if (!filmSelected || wide || !props.consent) return
    const embed = room.current?.querySelector<HTMLElement>('.asi-screen .player .embed:not(.post,.previewPrint)')
    if (!embed) return
    // Unused wheel scroll chains to the sticky player's parent. The iframe
    // keeps its own clicks, keyboard controls and scrollable menus.
    const middle = 4096
    embed.dataset.cameraWheel = ''
    embed.scrollTop = middle
    const scroll = () => {
      const delta = embed.scrollTop - middle
      if (!delta) return
      embed.scrollTop = middle
      wheelZoom.current(wheelStep(delta))
    }
    embed.addEventListener('scroll', scroll)
    return () => {
      embed.removeEventListener('scroll', scroll)
      delete embed.dataset.cameraWheel
      embed.scrollTop = 0
    }
  }, [filmSelected, props.initialVideoKey, props.consent, wide, venue, connected])
  return (
    <section ref={room} className="asi-cinema" data-venue={venue} data-sea-focus={clearView && !filmSelected} aria-label="Screening room" data-wide={wide} data-compact={compact}
      data-front-screen={raised ? 'raised' : undefined}
      data-classic-rim={(classic || station || house) && rimEnabled && !wide && !still ? 'on' : undefined}
      style={classic || station || house ? {
        '--rim-opacity':(halo==='Soft' ? .48 : 1)*Math.min(1,haloSettings.intensity/100),
        '--spread':haloSettings.distance/100, '--color':haloSettings.saturation/100,
        '--gain':Math.max(1,haloSettings.intensity/100),
      } as React.CSSProperties : undefined}>
      <div className="asi-stage">
        <div className="asi-view">
          {station ? <Station key={mode} consent={props.consent} eco={mode==='ECO'||mode==='AUTO'&&autoEco()} {...orbit.settings} watching={filmSelected} wide={wide} still={still} state={props.filmState}
            live={croppedVideo} palette={edges?.zones ?? input.screenPalette} onLeave={() => setVenue(previousStation.current)}
            onReturnToFlow={() => {
              clear(false)
              orbit.settings.scene.current?.go('back', undefined, true)
              if (filmSelected) input.onReturnToFlow?.()
            }}
            onLoss={() => { stationFailed(true); setVenue(previousStation.current) }} />
            : house ? <House key={mode} eco={mode==='ECO'||mode==='AUTO'&&autoEco()} {...cloud.settings} watching={filmSelected} wide={wide} still={still} state={props.filmState}
            live={croppedVideo} palette={edges?.zones ?? input.screenPalette} onLeave={() => setVenue(previousHouse.current)}
            onReturnToFlow={() => {
              clear(false)
              cloud.settings.scene.current?.go('back', undefined, true)
              if (filmSelected) input.onReturnToFlow?.()
            }}
            onLoss={() => { houseFailed(true); setVenue(previousHouse.current) }} />
            : classic ? <Classic key={mode} {...controls.settings}
            film={filmSelected ? props.initialVideoKey ?? null : null}
            onReturnToFlow={() => {
              clear(false)
              controls.center()
              if (filmSelected) input.onReturnToFlow?.()
            }}
            state={props.filmState} pause={props.pauseFilm} live={croppedVideo}
            still={still} wide={wide} auto={mode==='AUTO'} eco={mode==='AUTO' ? autoEco() : mode==='ECO'}
            fallback={() => { setClassicError(true); setVenue(previousRoom.current) }} />
            : ocean ? <Ocean zoomRef={seaZoom} animals={viewer ? animals : []} watching={filmSelected} gathered={filmSelected && !!props.gathered}
            calm={calm} raised={seaRaised} center={centerSea} filmPaused={filmSelected && (props.filmState === 2 || !!props.playbackFailed)}
            floats={floats} onFloats={updateFloats} onCatalogue={setCatalogue}
            {...seaScene} onScene={reportScene} onChoices={setSeaChoices}
            onFriends={reportFriends} retry={attempt}
            preset={weather} onPreset={updateWeather} onPresets={setPresets}
            reduced={still} eco={mode === 'AUTO' ? autoEco() : mode === 'ECO'}
            fallback={() => { setSeaError(true); setVenue('desert') }} /> : <canvas
            ref={canvas}
            {...(!failed ? view.events : { 'aria-hidden': true })}
          />}
          {!filmSelected && <FlowSwitch enabled={!clearView} toggle={() => clear(!clearView)} />}
          {ocean && viewer && !filmSelected && (waiting || friendState === 'missing') &&
            <div className="seaNotice" role="status">{friendState === 'missing'
              ? <>Some friends couldn’t load. {retryFriends}</> : 'Loading friends…'}</div>}
          <div className="asi-status" data-muted={dashboard && hiddenBar}>
            <span aria-live="polite">
              {failed
                ? '3D unavailable'
                : reply && viewer && passenger && desert && ride.seat !== 2
                  ? 'Passenger · ' + reply
                  : companions.pending || companions.response}
            </span>
            <span role="status" aria-atomic="true">
              {viewer && !driving &&
                caption &&
                caption.key === props.initialVideoKey &&
                caption.sheet === props.cueSheet &&
                props.cueSheet?.video_key === props.initialVideoKey && (
                  <>
                    {dashboard && companions.actor !== 'robot'
                      ? <strong>{isAnimal(companions.actor) ? companions.actor[0].toUpperCase() + companions.actor.slice(1) : seatNames[companions.actor]} · </strong>
                      : 'Co-Viewer · ' + caption.cue.reaction + ' — '}
                    {companions.line(caption.cue)}
                  </>
                )}
            </span>
          </div>
        </div>
        <Dock
          center={wide ? undefined : {
            label: filmSelected && (classic || station || house) ? 'Center on video' : 'Center view',
            run: centerView,
          }}
          onVenueOpen={classic || station || house ? undefined : prepareClassic}
          driverLabel="Seats"
          extra={
            <>
              <button
                className="asi-expand"
                type="button"
                title={wide ? 'Restore video' : 'Enlarge video'}
                aria-label={wide ? 'Restore video' : 'Enlarge video'}
                aria-pressed={wide}
                onClick={() => setWide(!wide)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path
                    d={
                      wide
                        ? 'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6'
                        : 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5'
                    }
                  />
                </svg>
              </button>
              {stationError && <span className="classicFallback" role="status">Station graphics interrupted. Try again in Venue.</span>}
              {houseError && <span className="classicFallback" role="status">Cloud House graphics interrupted. Try again in Venue.</span>}
              {classicError && <span className="classicFallback" role="status">Classic Cinema couldn’t load. Try again in Venue.</span>}
              <span className="asi-room-name">{venues[venue]}</span>
              {((privateRide && dashboard) || (classic && filmSelected)) &&
                <RimSwitch anchor={room} active={rimEnabled} toggle={toggleRim}
                  controls={frameControls}
                  roomSync={classic && props.consent && <button type="button" className="roomSync"
                    aria-label="Room sync" aria-pressed={matching} disabled={!canMatch}
                    title={matching ? 'Stop sharing for room lighting' : 'Share this tab to light the ceiling, curtains and seats from the film'}
                    onClick={matchPicture}>
                    {lightStatus==='Live' ? 'Room live ×' : matching ? lightStatus+' ×' : lightStatus ? 'Retry sync' : 'Room sync'}
                  </button>} />}
              {desert && canMatch && matching && (
                <button type="button" className="stopLight" data-live={lightStatus==='Live'}
                  onClick={lightStatus==='Panned' ? view.center : matchPicture}
                  aria-label={matching && lightStatus!=='Panned' ? 'Stop live light' : lightAction}
                  title={lightHint}>{lightAction}</button>
              )}
              {showBar && (
                <WatchBar key={props.initialVideoKey}
                  compact={compact}
                  signoffVenue={signoffVenue}
                  title={films.find(f=>f.video_key===props.initialVideoKey)?.title}
                  film={props.initialVideoKey!}
                  animal={dashboard && viewer && !driving && companions.actor !== 'robot' ? companions.actor : null}
                  ask={companions.ask} close={dashboard ? () => hideBar(true) : undefined}
                  hasTrack={!!track} setTrack={setTrack} />
              )}
            </>
          }
          sections={{
            Venue: (
              <>
                <div className="asi-controls">
                  <div role="group" aria-label="Venue">
                    {(Object.keys(venues) as (keyof typeof venues)[]).map((v) => (
                      <button
                        type="button"
                        key={v}
                        title={venues[v]}
                        aria-pressed={venue === v}
                        onPointerEnter={v==='station' ? prepareStation : v==='house' ? prepareHouse : v==='classic' && !classic ? prepareClassic : undefined}
                        onClick={() => { clear(false); stationFailed(false); houseFailed(false); setClassicError(false); setSeaError(false); setVenue(v) }}
                      >
                        {venues[v]}
                      </button>
                    ))}
                  </div>
                </div>
                {station && orbit.about}
                {house && cloud.about}
                {seaError && <p role="status">Open Sea is unavailable. Try again or choose another venue.</p>}
                {ocean && (
                  <div className="asi-settings">
                    {filmSelected && seaNow && seaChoices && <SeaPlace now={seaNow} choices={seaChoices}
                      change={patch => setSeaScene(scene => ({ ...scene, ...patch }))} />}
                    {filmSelected && presets.length > 0 && <label>Sea conditions
                      <select value={weather} onChange={(e) => updateWeather(e.target.value)}>
                        {presets.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
                      </select>
                    </label>}
                    <label>Film view
                      <select value={seaRaised ? 'raised' : 'standard'} onChange={e => setSeaRaised(e.target.value==='raised')}>
                        <option value="standard">Standard</option>
                        <option value="raised">Large · look higher</option>
                      </select>
                    </label>
                    <button className="skySwitch" type="button" role="switch" aria-checked={calm}
                      onClick={() => {
                        setCalm(!calm)
                        try { sessionStorage.setItem('asi:calmSea', calm ? 'off' : 'on') } catch {}
                      }}>
                      Calm sea during playback
                      <span aria-hidden="true">{calm ? 'On' : 'Off'}</span>
                    </button>
                  </div>
                )}
                {desert && <RoomSettings
                  venue={venue}
                  unavailable={failed}
                  mood={drive}
                  change={setDrive}
                />}
              </>
            ),
            Driver: station ? orbit.crew : house ? cloud.crew : classic ? controls.audience : (
              <>
                {ocean ? <SeaCast animals={animals} change={ids=>{setViewer(true);updateCrew(ids)}} floats={floats} list={catalogue} pick={updateFloats} beach={seaNow?.place==='beach'}/> :
                  desert && !failed && <SeatMenu ride={ride} change={change} center={view.center}
                    you={you} become={become}
                    actor={companions.actor} viewer={viewer} robot={passenger} loaded={companions.loaded}
                    enable={()=>setViewer(true)} setRobot={on=>{seat(on);say('')}} />}
                <div className="asi-controls">
                  {dashboard && hiddenBar && (
                    <button type="button" data-dismiss onClick={() => hideBar(false)}>Show reaction bar</button>
                  )}
                  <button type="button" onClick={() => setViewer(!viewer)} aria-pressed={viewer}>
                    {ocean ? 'Show friends' : 'Co-Viewer'}
                  </button>
                  {ocean && viewer && filmSelected && friendState === 'missing' && retryFriends}
                  {desert && viewer && !failed && (
                    <>
                      <button
                        type="button"
                        data-dismiss
                        disabled={driving}
                        onClick={greet}
                        title="Ask the driver to look back"
                      >
                        Glance
                      </button>
                      <button
                        type="button"
                        data-dismiss={companions.actor !== 'robot' && !passenger ? '' : undefined}
                        disabled={ride.seat === 2 || !!ride.guests[0]}
                        aria-pressed={passenger && ride.seat !== 2 && !ride.guests[0]}
                        onClick={() => {
                          seat(!passenger)
                          say('')
                        }}
                      >
                        {privateRide ? 'Robot passenger' : 'Passenger'}
                      </button>
                      {passenger && ride.seat !== 2 && !ride.guests[0] && (
                        <button type="button" data-dismiss={companions.actor !== 'robot' ? '' : undefined}
                          onClick={() => wave((x) => x + 1)}>
                          Say hi
                        </button>
                      )}
                    </>
                  )}
                </div>
                {!ocean && companions.controls}
              </>
            ),
            View: <>
              <div className="asi-controls">
                <div role="group" aria-label="Camera zoom">
                  <button type="button" onClick={()=>zoomBy(1.07)}>Zoom out</button>
                  <button type="button" onClick={centerView}>Center</button>
                  <button type="button" onClick={()=>zoomBy(.93)}>Zoom in</button>
                </div>
                <small>{lookHelp}</small>
              </div>
              {(classic || station || house) ? <>
              {station ? orbit.view : house ? cloud.view : controls.view}
              {filmSelected && <div className="frameSettings">
                <div><strong>Rim Lights</strong><span>{rimEnabled ? 'On' : 'Off'}</span></div>
                {frameControls}
                <strong>Room reflections</strong>
                <button type="button" disabled={!canMatch} aria-pressed={matching} onClick={matchPicture}>
                  {matching ? 'Stop matching' : 'Share tab for cinema lighting'}
                </button>
                <small role="status">{lightStatus || (canMatch
                  ? 'Room sync lights this venue from the film. Choose this tab only. No audio, recording or upload.'
                  : 'Load YouTube and enable motion to match the video.')}</small>
              </div>}
            </> : desert && (
              <>
                {appearance.menu}
                {privateRide && !failed && <>
                  <div className="frameSettings">
                    <div><strong>Camera &amp; seats</strong>
                      <button type="button" onClick={()=>view.focus(defaultLens)}>Reset lens</button>
                    </div>
                    <label className="asi-lift">
                      Focal length <output>{Math.round(view.lens)} mm</output>
                      <input type="range" min="18" max="40" step="1" value={Math.round(view.lens)}
                        aria-label="Focal length" aria-valuetext={Math.round(view.lens)+' millimetres'}
                        onChange={e=>view.focus(+e.target.value)} />
                    </label>
                  </div>
                  <div className="asi-seats">
                    <label>Film view
                      <select aria-label="Film view" value={view.raised?'raised':'standard'} onChange={e=>view.frontScreen(e.target.value==='raised')}>
                        <option value="standard">Standard</option><option value="raised">Large · look higher</option>
                      </select>
                    </label>
                    <button type="button" data-dismiss onClick={view.reverse}>Look back</button>
                    <button type="button" data-dismiss onClick={view.center}>Face forward</button>
                  </div>
                </>}
                {dashboard && (
                  <div className="frameSettings">
                    <div><strong>Rim Lights</strong>
                      <span data-live={rimEnabled}>{!rimEnabled ? 'Off' : connected ? 'Video' : 'Poster'}</span>
                    </div>
                    {frameControls}
                    <div><strong>Cabin reflections</strong><span>{matching ? lightStatus : glow}</span></div>
                    <label>{connected ? 'Cabin fallback' : 'Screen glow'}{' '}
                      <select aria-label="Screen glow" value={glow} onChange={(e) => {
                        if (!matching || e.target.value==='Off') {
                          stopLight.current?.()
                          lightMessage('')
                        }
                        setGlow(e.target.value)
                      }}>
                        {['Artwork','Warm','Cool','Off'].map(option => <option key={option}>{option}</option>)}
                      </select>
                    </label>
                  {true && dashboard && (
                    <>
                      <button type="button" disabled={!canMatch} aria-pressed={matching}
                        onClick={matchPicture}>{matching ? 'Stop matching' : 'Share tab for cabin reflections'}</button>
                      <small role="status">{lightHint}</small>
                    </>
                  )}
                  </div>
                )}
                {privateRide && !failed && <>
                  <CabinLights ride={ride} change={change} />
                </>}
                <div className="asi-controls">
                  <label className="asi-lift">
                    Seat height <output>+{view.height} cm</output>
                    <input
                      aria-label="Seat height"
                      aria-valuetext={view.height + ' centimetres higher'}
                      type="range"
                      min="0"
                      max="20"
                      value={view.height}
                      onChange={(e) => view.lift(+e.target.value)}
                    />
                  </label>
                  <small>
                    Double-click empty space during a film to change screen size. {privateRide && 'Press End to look back.'}
                  </small>
                  <button
                    type="button"
                    onClick={() => {
                      view.center()
                      view.lift(7)
                      if (privateRide) { view.focus(defaultLens); view.frontScreen(true) }
                      if (privateRide) change({ seat: 0, guests: ride.guests.map(id => id === companions.actor ? '' : id) })
                    }}
                  >
                    Reset view
                  </button>
                  <label>
                    Interior
                    <select
                      aria-label="Interior color"
                      value={interior}
                      onChange={(e) => setInterior(+e.target.value)}
                    >
                      {Object.entries(interiorColors).map(([label, n]) => (
                        <option key={label} value={n}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button type="button" aria-pressed={trippy} onClick={() => setTrippy(!trippy)}>
                    Trippy
                  </button>
                </div>
              </>
            )}</>,
            Films:
              desert && films.length ? (
                <Targets
                  films={films}
                  aim={setAim}
                  genre={genre}
                  greet={viewer && !failed ? greet : undefined}
                  select={setGenre}
                  onSelect={props.onSelect}
                />
              ) : null,
            Settings: (
              <div className="asi-controls">
                {desert && (
                  <button type="button" className="skySwitch" role="switch" aria-checked={flybys} data-paused={autoPaused}
                    aria-label="Planets and suns" onClick={toggleFlybys}
                    title="Passing planets and suns while browsing in space">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <circle cx="12" cy="12" r="7.5" />
                      <ellipse cx="12" cy="12" rx="12" ry="3" transform="rotate(-32 12 12)" />
                    </svg>
                    Planets &amp; suns
                    <span aria-hidden="true">{autoPaused ? 'Paused' : flybys ? 'On' : 'Off'}</span>
                  </button>
                )}
                {desert && autoPaused && (
                  <small role="status" className="skyStatus">
                    Auto paused these effects for smoother motion. They’ll return when the frame rate stabilizes.
                  </small>
                )}
                {(desert || classic || station || house) && (
                  <label className="asi-lift cinemaGlow">
                    Cinema Glow <output>{!rimEnabled ? 'Off' : halo==='Soft' ? 'Subtle' : 'Vivid'}</output>
                    <input type="range" min="0" max="2" step="1" aria-label="Cinema Glow"
                      value={!rimEnabled ? 0 : halo==='Soft' ? 1 : 2}
                      aria-valuetext={!rimEnabled ? 'Off' : halo==='Soft' ? 'Subtle' : 'Vivid'}
                      onChange={e=>setFrameMode(['Off','Soft','Vivid'][+e.target.value])} />
                    <span aria-hidden="true"><span>Off</span><span>Subtle</span><span>Vivid</span></span>
                  </label>
                )}
                <select
                  aria-label="Graphics quality"
                  value={mode}
                  onChange={(e) => setMode(e.target.value as Mode)}
                >
                  <option value="AUTO">Auto · {eco ? 'ECO' : 'HIGH'}</option>
                  <option>HIGH</option>
                  <option>ECO</option>
                </select>
                <button type="button" onClick={() => setStill(!still)} aria-pressed={still}>
                  Still
                </button>
                {typeof document !== 'undefined' && document.fullscreenEnabled && (
                  <button
                    type="button"
                    data-dismiss
                    aria-pressed={full}
                    onClick={async (e) => {
                      const room = e.currentTarget.closest('.asi-cinema')
                      if (full) await document.exitFullscreen()
                      else await room?.requestFullscreen().catch(() => {})
                    }}
                  >
                    {full ? 'Exit full screen' : 'Full screen'}
                  </button>
                )}
                <div className="asi-extras" />
              </div>
            ),
          }}
        >
          {props.children}
          {true && dashboard && rimEnabled && <>
            <div ref={haloNode} className="filmHalo" aria-hidden="true" style={{
              opacity:(halo==='Soft' ? .48 : 1)*Math.min(1,haloSettings.intensity/100),
              '--spread':haloSettings.distance/100, '--color':haloSettings.saturation/100,
              '--gain':Math.max(1,haloSettings.intensity/100),
            } as React.CSSProperties}>
              {edges && <div className="biasLight" style={{'--edges':edges.gradient} as React.CSSProperties} />}
            </div>
            <div className="filmSpill" aria-hidden="true" style={{
              opacity:(halo==='Soft' ? .48 : 1)*Math.min(1,haloSettings.intensity/100)*.7,
              backdropFilter:`blur(${haloSettings.distance*.052}cqw) saturate(${haloSettings.saturation}%) brightness(${2.1*Math.max(1,haloSettings.intensity/100)})`,
            }} />
          </>}
        </Dock>
      </div>
    </section>
  )
}
