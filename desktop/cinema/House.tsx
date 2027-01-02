import { lookHelp } from '../look'
import {useEffect, useLayoutEffect, useRef, useState} from 'react'
import {SeatsPanel,useRoomSeats} from './Seats'
import {houseBytes, leaveHouse, loadHouse, watchHouse} from './houseAssets'
import {fullscreenMenus} from './fullscreenMenus'
import {roomAmbience} from './thumbnailGlow'

declare const __HOUSE_VERSION__: string
type Module = typeof import('../house/house')
type Scene = ReturnType<Module['createHouse']>
const saving = () => !!(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData
let retry = 0
function program():Promise<Module> {
  return import('/house.js?v=' + __HOUSE_VERSION__ + (retry ? '&retry=' + retry : '')).catch(error=>{retry++;throw error})
}
export function prepareHouse(){
  if(!saving()) void program().catch(()=>{})
}
const remembered=(key:string,otherwise:string)=>{try{return localStorage.getItem(key)??otherwise}catch{return otherwise}}
const remember=(key:string,value:string)=>{try{localStorage.setItem(key,value)}catch{}}
export function useHouseControls(watching:boolean){
  const scene=useRef<Scene|null>(null)
  const [present,setPresent]=useState(false)
  const [guests,setGuests]=useState(()=>remembered('asi:houseGuests','on')!=='off')
  const reservations=useRoomSeats('house',guests)
  const [location,setLocation]=useState({kind:'back',seat:0})
  const [time,setTime]=useState(()=>remembered('asi:houseTime','golden'))
  const [sky,setSky]=useState(()=>remembered('asi:houseSky','fair'))
  const [status,report]=useState('idle')
  const [attempt,again]=useState(0)
  function toggle(){setGuests(!guests);remember('asi:houseGuests',guests?'off':'on')}
  const center=()=>scene.current?.center()
  const house=present ? scene.current : null
  function step(delta:number){
    if(!house)return
    const from=house.choices.findIndex(s=>s.id===location.seat),n=house.choices.length
    house.sit(house.choices[(Math.max(0,from)+n+delta)%n].id)
  }
  return {
    settings:{scene,setPresent,guests:reservations.show,plan:reservations.plan,toggle,setLocation,time,sky,attempt,report},
    about:<details className="stationCredits"><summary>About this scene</summary>
      <p>A house that flies above the clouds: three floors of seats, a pool under the screen and a bar at the back. Clouds, sea and light are worked out live in your browser. The cloud engine learned ideas from Cloud Lab by Lovis Odin and Vitrine by Felix Yang, both MIT licence.</p></details>,
    center,
    crew:!house?<p>Seats will be available when the house opens.</p>:
    <SeatsPanel venue="Cloud House" room yours={location.kind==='sit'?location.seat:-1}
      views={[{id:-1,label:location.kind==='back'||location.kind==='sit'?'From the bar':'Current view'},...house.choices.map(({id,label})=>({id,label}))]}
      sit={id=>id<0?house.go('back'):house.sit(id)}
      guests={house.seats.filter(p=>p.kind==='sack').map(({id,label},i)=>({id,label:(i+1)+' · '+(label.startsWith('stool')?label.replace('stool ','').replace('rail','bar'):label)}))}
      seats={reservations.plan.seats} selected={16} change={reservations.change} automatic={guests}>
      <button type="button" aria-pressed={guests} onClick={toggle}>Automatic audience</button>
      <small>Friends sit in the low seats, in the nests and at the bar. Your invited friends stay when the automatic audience is off.</small>
      {reservations.show&&status==='failed'&&<button type="button" onClick={()=>again(attempt+1)}>Retry creatures</button>}
      <small role="status">{reservations.show && (status==='failed'?'Some companions could not load.':status==='loading'?'Welcoming the creatures…':'')}</small>
    </SeatsPanel>,
    view:!house ? <p>House controls will be available when the house opens.</p> :
    <div className="frameSettings stationMenu">
      <strong>In the house</strong>
      <div role="group" aria-label="House seats">
        <button type="button" aria-label="Previous seat" onClick={()=>step(-1)}>‹</button>
        <button type="button" aria-pressed={location.kind==='sit'} onClick={()=>step(0)}>Sit</button>
        <button type="button" aria-label="Next seat" onClick={()=>step(1)}>›</button>
        <button type="button" onClick={()=>house.go('back')}>From the bar</button>
      </div>
      {location.kind==='sit' && <small>{house.seats[location.seat]?.label}</small>}
      <div role="group" aria-label="Explore">
        <button type="button" onClick={()=>{house.go('walk');house.renderer.domElement.focus()}}>Walk</button>
        <button type="button" onClick={()=>house.go('outside')}>Outside</button>
      </div>
      <small>Walk with W A S D. Press H to center. Double-click the house to return to Flow.</small>
      <label>Places<select value="" onChange={e=>house.go('place',e.target.value)}>
        <option value="" disabled>Choose a place</option>
        {Object.entries(house.places).map(([id,p])=><option key={id} value={id}>{p.name}</option>)}
      </select></label>
      <label>Time of day<select value={time} onChange={e=>{house.moment(e.target.value);setTime(e.target.value);remember('asi:houseTime',e.target.value)}}>
        {Object.entries(house.moments).map(([id,m])=><option key={id} value={id}>{m.name}</option>)}
      </select></label>
      <label>Clouds<select value={sky} onChange={e=>{house.weather(e.target.value);setSky(e.target.value);remember('asi:houseSky',e.target.value)}}>
        {house.skies.map(([id,name])=><option key={id} value={id}>{name}</option>)}
      </select></label>
    </div>
  }
}
type Props=ReturnType<typeof useHouseControls>['settings'] & {
  eco:boolean; state:number; watching:boolean; wide:boolean; still:boolean; live:{current:HTMLVideoElement|null}
  palette?:Float32Array; onLeave:()=>void; onLoss:()=>void; onReturnToFlow:()=>void
}
// The same way of opening, showing and closing as the Orbital Station (Station.tsx).
export function House(props:Props){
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
  useEffect(()=>{
    if(!attempt)return
    const node=canvas.current!, stage=node.closest('.asi-stage')!
    let scene:Scene|undefined,closed=false,first=0
    const loss=()=>{if(!closed){close();latest.current.onLoss()}}
    function close(){
      if(closed)return
      closed=true
      cancelAnimationFrame(first)
      node.removeEventListener('webglcontextlost',loss)
      watchHouse(()=>{})
      leaveHouse()
      props.scene.current=null
      props.setPresent(false)
      sync.current=()=>{}
      scene?.dispose()
    }
    function failed(error:unknown){
      if(closed)return
      console.warn('Cloud House unavailable',error)
      close()
      set('failed')
    }
    node.addEventListener('webglcontextlost',loss)
    progress(0);set('loading')
    let model=0,clouds=0
    const show=()=>{if(!closed)progress(Math.floor(100*Math.min(1,.35*model+.65*clouds)))}
    watchHouse(share=>{model=share;show()})
    async function open(){
      const lib=await program()
      if(closed)return
      lib.setSource(name=>closed?Promise.reject(new Error('House closed')):loadHouse(name))
      const s=scene=lib.createHouse(node,{
        lite:props.eco,onError:failed,onGuestError:()=>{if(!closed)props.report('failed')},onToggle:()=>latest.current.toggle(),
        onProgress:share=>{clouds=share;show()},
        onReturnToFlow:()=>{if(!latest.current.wide)latest.current.onReturnToFlow()},
        onView:(kind,seat)=>{if(!closed)props.setLocation({kind,seat})},
        onFirst:()=>{first=requestAnimationFrame(()=>{
          if(closed)return
          props.scene.current=s
          props.setPresent(true);set('ready')
        })}
      })
      await s.ready
      if(closed)return
      s.moment(latest.current.time);s.weather(latest.current.sky)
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
    s.creatures(props.guests,props.plan)?.then(()=>{if(!cancelled)props.report('idle')},()=>{if(!cancelled)props.report('failed')})
    return ()=>{cancelled=true}
  },[phase,props.guests,props.plan,props.attempt])
  return <div className="classicHost stationHost houseHost" data-room={phase}>
    <canvas key={attempt} ref={canvas} tabIndex={0} aria-label={'Cloud House. '+lookHelp+' W A S D to walk. Double-click the house to return to Flow.'}/>
    {phase!=='ready' && <div role="status" className="stationNotice">
      {!attempt || phase==='failed' ? <>
        {!attempt?'The Cloud House needs 9 MB. Load it?':'Cloud House unavailable.'}
        <button type="button" onClick={()=>launch(attempt+1)}>{attempt?'Try again':'Load house'}</button>
        <button type="button" onClick={props.onLeave}>Previous venue</button>
      </> : <>{percent<35 ? 'Loading the house, '+Math.round(houseBytes/1e6)+' MB' : 'Growing the clouds…'}
        <progress aria-label="House download" max={100} value={percent}/>{percent}%</>}
    </div>}
  </div>
}
