import {useEffect, useLayoutEffect, useRef, useState} from 'react'
import {loadStation, leaveStation, watchStation, stationBytes} from './stationAssets'
import {fullscreenMenus} from './fullscreenMenus'
import {credits} from './StationCredits'
import {roomAmbience} from './thumbnailGlow'

declare const __STATION_VERSION__: string
type Module = typeof import('../station/prototypes/station/station')
type Scene = ReturnType<Module['createStation']>
const saving = () => !!(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData
let retry = 0
function program():Promise<Module> {
  const url = '/station.js?v=' + __STATION_VERSION__ + (retry ? '&retry=' + retry : '')
  return import(url).catch(error=>{retry++;throw error})
}
export function prepareStation(){
  if(!saving()) void program().catch(()=>{})
}
const times=['day','dawn','noon','evening','dusk','edge','night','storm']
export function useStationControls(watching:boolean){
  const scene=useRef<Scene|null>(null)
  const [present,setPresent]=useState(false)
  const [guests,setGuests]=useState(()=>{
    try{return localStorage.getItem('asi:stationGuests')!=='off'}catch{return true}
  })
  const [location,setLocation]=useState({kind:'back',seat:0})
  const [time,setTime]=useState('day')
  const [status,report]=useState('idle')
  const [attempt,again]=useState(0)
  function toggle(){
    setGuests(!guests)
    try{localStorage.setItem('asi:stationGuests',guests?'off':'on')}catch{}
  }
  const center=()=>scene.current?.center()
  const station=present ? scene.current : null
  const chairs=station?.seats.slice(0,41).filter(s=>!watching || (s.id!==17 && s.id!==18)) ?? []
  function step(delta:number){
    const from=chairs.findIndex(s=>s.id===location.seat)
    if(chairs.length)station?.sit(chairs[(Math.max(0,from)+chairs.length+delta)%chairs.length].id)
  }
  return {
    settings:{scene,setPresent,guests,toggle,setLocation,setTime,attempt,report},
    about:credits,center,
    crew:<div className="frameSettings"><button type="button" aria-pressed={guests} onClick={toggle}>Creatures {guests?'on':'off'}</button>
      {guests && status==='failed' && <button type="button" onClick={()=>again(attempt+1)}>Retry creatures</button>}
      <small role="status">{guests && (status==='failed'?'Creatures could not load.':status==='loading'?'Welcoming the creatures…':'')}</small></div>,
    view:!station ? <p>Station controls will be available when the room opens.</p> :
    <div className="frameSettings stationMenu">
      <strong>In the cinema</strong>
      <div role="group" aria-label="Cinema seats">
        <button type="button" aria-label="Previous seat" onClick={()=>step(-1)}>‹</button>
        <button type="button" aria-pressed={location.kind==='sit'} onClick={()=>step(0)}>Sit</button>
        <button type="button" aria-label="Next seat" onClick={()=>step(1)}>›</button>
        <button type="button" onClick={()=>station.go('back')}>Back</button>
      </div>
      {location.kind==='sit' && <small>{station.seats[location.seat]?.label}</small>}
      <div role="group" aria-label="Explore">
        <button type="button" onClick={()=>{station.go('walk');station.renderer.domElement.focus()}}>Walk</button>
        <button type="button" onClick={()=>station.go('outside')}>Outside</button>
        <button type="button" onClick={()=>{station.go('back');station.moment('day');setTime('day')}}>Reset view</button>
      </div>
      {watching && <div role="group" aria-label="Screen distance">
        <button type="button" onClick={()=>station.zoom(1.13)}>Zoom out</button>
        <button type="button" onClick={center}>Center</button>
        <button type="button" onClick={()=>station.zoom(.88)}>Zoom in</button>
      </div>}
      <small>Drag to look around. Walk with W A S D. Scroll or press + / − to zoom. Press H to center the view. Double-click the cabin to return to Flow.</small>
      <label>Places<select value="" onChange={e=>station.go('place',e.target.value)}>
        <option value="" disabled>Choose a place</option>
        {Object.entries(station.places).map(([id,p])=><option key={id} value={id}>{p.name}</option>)}
      </select></label>
      <label>Time of day<select value={time} onChange={e=>{station.moment(e.target.value);setTime(e.target.value)}}>
        {times.map(id=><option key={id} value={id}>{id==='edge'?'Twilight':id[0].toUpperCase()+id.slice(1)}</option>)}
      </select></label>
    </div>
  }
}
type Props=ReturnType<typeof useStationControls>['settings'] & {
  eco:boolean; state:number; consent:boolean; watching:boolean; wide:boolean; still:boolean; live:{current:HTMLVideoElement|null}
  palette?:Float32Array; onLeave:()=>void; onLoss:()=>void; onReturnToFlow:()=>void
}
export function Station(props:Props){
  const canvas=useRef<HTMLCanvasElement>(null)
  const latest=useRef(props)
  const [attempt,launch]=useState(()=>saving()?0:1)
  const [percent,progress]=useState(0)
  const [phase,set]=useState('loading')
  const sync=useRef(()=>{})
  useLayoutEffect(()=>{latest.current=props;sync.current()})
  useLayoutEffect(()=>{
    const watch=canvas.current?.closest<HTMLElement>('.watch')
    if(watch && phase==='ready' && props.watching && props.state===1 && !props.wide)return fullscreenMenus(watch)
  },[phase,props.watching,props.state,props.wide])
  useLayoutEffect(()=>{
    if(phase!=='ready'||!props.watching||props.wide||!props.consent)return
    const embed=canvas.current?.closest('.asi-stage')?.querySelector<HTMLElement>('.player .embed:not(.post,.previewPrint)')
    if(!embed)return
    // Keep the provider stationary. Unused wheel scroll chains to its parent,
    // leaving clicks, keyboard controls and scrollable player panels intact.
    const middle=4096
    embed.scrollTop=middle
    const scroll=()=>{
      const delta=embed.scrollTop-middle
      if(!delta)return
      embed.scrollTop=middle
      props.scene.current?.zoom(Math.exp(Math.max(-.15,Math.min(.15,delta*.0009))))
    }
    embed.addEventListener('scroll',scroll)
    return ()=>{embed.removeEventListener('scroll',scroll);embed.scrollTop=0}
  },[phase,props.watching,props.consent,props.wide,props.scene])
  useEffect(()=>{
    if(!attempt)return
    const node=canvas.current!, stage=node.closest('.asi-stage')!
    let scene:Scene|undefined,closed=false,first=0
    const motion=matchMedia("(prefers-reduced-motion: reduce)")
    const motionChanged=()=>{if(motion.matches&&!closed){close();latest.current.onLeave()}}
    const loss=()=>{if(!closed){close();latest.current.onLoss()}}
    function close(){
      if(closed)return
      closed=true
      cancelAnimationFrame(first)
      node.removeEventListener('webglcontextlost',loss)
      motion.removeEventListener('change',motionChanged)
      watchStation(()=>{})
      leaveStation()
      props.scene.current=null
      props.setPresent(false)
      sync.current=()=>{}
      scene?.dispose()
    }
    function failed(error:unknown){
      if(closed)return
      console.warn('Station unavailable',error)
      close()
      set('failed')
    }
    node.addEventListener('webglcontextlost',loss)
    motion.addEventListener('change',motionChanged)
    progress(0);set('loading')
    watchStation((done,total)=>{if(!closed)progress(Math.floor(100*done/total))})
    async function open(){
      const lib=await program()
      if(closed)return
      lib.setSource(name=>closed?Promise.reject(new Error('Station closed')):loadStation(name))
      const s=scene=lib.createStation(node,{
        lite:props.eco,onError:failed,onGuestError:()=>{if(!closed)props.report('failed')},onToggle:()=>latest.current.toggle(),
        onReturnToFlow:()=>{if(!latest.current.wide)latest.current.onReturnToFlow()},
        onView:(kind,seat)=>{if(!closed)props.setLocation({kind,seat})},
        onFirst:()=>{first=requestAnimationFrame(()=>{
          if(closed)return
          props.scene.current=s
          props.setTime('day');props.setPresent(true);set('ready')
        })}
      })
      await s.ready
      if(closed)return
      let previous:Float32Array|HTMLVideoElement|null=null
      let quiet:boolean|undefined
      let player:HTMLElement|null=null
      const dark=new Float32Array(30)
      sync.current=()=>{
        const p=latest.current
        const next=p.watching&&!p.wide ? stage.querySelector<HTMLElement>('.asi-screen .player') : null
        if(player!==next){s.player(player=next);previous=null}
        if(!player||p.state!==3)s.playing(p.state===1 && !!player)
        if(quiet!==p.still)s.calm(quiet=p.still)
        if(player){
          const video=!p.still && p.live.current
          const color=video && video.readyState>=2 && video.srcObject ? video : p.palette ?? dark
          if(color!==previous){
            if(color instanceof Float32Array)s.film.glow(roomAmbience(color))
            else s.film.mirror(color)
            previous=color
          }
        }
        if(p.wide)s.stop()
        else s.start()
      }
      sync.current()
    }
    open().catch(failed)
    return close
  },[attempt])
  useEffect(()=>{
    const s=props.scene.current
    if(!s||phase!=='ready')return
    let cancelled=false
    props.report(props.guests?'loading':'idle')
    s.creatures(props.guests)?.then(()=>{if(!cancelled)props.report('idle')},()=>{if(!cancelled)props.report('failed')})
    return ()=>{cancelled=true}
  },[phase,props.guests,props.attempt])
  return <div className="classicHost stationHost" data-room={phase}>
    <canvas key={attempt} ref={canvas} tabIndex={0} aria-label="Orbital Station. Drag to look, W A S D to walk. Double-click the cabin to return to Flow."/>
    {phase!=='ready' && <div role="status" className="stationNotice">
      {!attempt || phase==='failed' ? <>
        {!attempt?'The station needs 44 MB. Load it?':'Station unavailable.'}
        <button type="button" onClick={()=>launch(attempt+1)}>{attempt?'Try again':'Load station'}</button>
        <button type="button" onClick={props.onLeave}>Previous venue</button>
      </> : <>{percent===100 ? "Preparing the station…" : "Loading the station, "+Math.round(stationBytes/1e6)+" MB"}
        <progress aria-label="Station download" max={100} value={percent}/>{percent}%</>}
    </div>}
  </div>
}
