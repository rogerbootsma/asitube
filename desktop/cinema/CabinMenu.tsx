import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import {SeatsPanel} from './Seats'

export const privateRide = true

const places = ['Back center · original', 'Front left · driver', 'Front right', 'Rear left', 'Rear right']
export const initialRide = {
  seat: 0, guests: ['', '', ''], enabled: false, intensity: 55, saturation: 80,
}
type Ride = typeof initialRide
type Controls = { ride: Ride; change: (patch: Partial<Ride>) => void }

export function SeatMenu({ ride, change, center, viewer, actor, robot, setRobot, loaded, enable, you, become }: Controls & {
  you: string
  become: (id:string) => void
  center: () => void
  viewer: boolean
  actor: string
  robot: boolean
  setRobot: (on:boolean) => void
  loaded: Record<string,boolean>
  enable: () => void
}) {
  const {seat,guests}=ride
  const visible=guests.filter((name,i)=>name&&seat!==i+2)
  const views=places.map((label,id)=>({label,id}))
  return <SeatsPanel venue="Cadillac" yours={seat} views={views} you={you} become={become} sit={seat=>{
    change({seat,guests:guests.map(id=>seat!==1&&id===actor?'':id)})
    center()
  }} guests={views.slice(2)} seats={{2:robot?'robot':guests[0],3:guests[1],4:guests[2]}}
    reserve={seat!==1?actor:undefined}
    change={next=>{
      if(!viewer)enable()
      if(robot!==(next[2]==='robot'))setRobot(next[2]==='robot')
      change({guests:[next[2]==='robot'?'':next[2],next[3],next[4]]})
    }}>
    <small>{seat===1?'You are driving. Moving seats brings the chauffeur back.':
      'Choose your chauffeur below. Sitting in a passenger seat temporarily hides its guest.'}</small>
    {viewer&&<small role="status">{visible.some(id=>loaded[id]===false)?'Passenger unavailable.':
      visible.some(id=>!loaded[id])?'Preparing passengers…':''}</small>}
  </SeatsPanel>
}

export function RimSwitch({anchor,active,controls,toggle,roomSync}:{
  anchor:RefObject<HTMLElement | null>
  active:boolean
  controls:ReactNode
  roomSync?: ReactNode
  toggle:()=>void
}) {
  const [host, setHost] = useState<HTMLElement | null>(null)
  const id=useId()
  useEffect(() => {
    const strip = anchor.current?.closest('.watch')?.querySelector<HTMLElement>('.watchStrip')
    setHost(strip ?? null)
  }, [anchor])
  return host ? createPortal(
    <>{roomSync}<div className="rimSwitch" data-lit={active}>
    <button type="button" aria-label="Rim Lights" aria-pressed={active} title={active ? 'Turn off rim lights' : 'Light the edges of the screen'} onClick={toggle}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <circle cx="12" cy="12" r="6" /><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" />
      </svg>Rim Lights
    </button>
    <button type="button" popoverTarget={id} aria-label="Rim light settings" title="Rim light settings">
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2"/>
      </svg>
    </button>
    <div id={id} popover="auto" className="frameSettings rimPanel">
      <strong>Rim Lights</strong>{controls}
    </div>
    </div></>,host) : null
}

export function CabinLights({ ride, change }: Controls) {
  const menu = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const close = (e: Event) => {
      if (menu.current?.open && !menu.current.contains(e.target as Node)) menu.current.open = false
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menu.current?.open) {
        menu.current.open = false
        menu.current.querySelector('summary')?.focus()
        e.stopPropagation()
      }
    }
    document.addEventListener('keydown', escape, true)
    document.addEventListener('pointerdown', close)
    document.addEventListener('focusin', close)
    return () => {
      document.removeEventListener('keydown', escape, true)
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('focusin', close)
    }
  }, [])
  return (
    <details className="asi-rim" ref={menu} data-lit={ride.enabled}>
      <summary className="modeKey">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <circle cx="12" cy="12" r="6" /><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" />
        </svg>Cabin lights
      </summary>
      <div>
        <label><input type="checkbox" checked={ride.enabled}
          onChange={e => change({ enabled: e.target.checked })} /> Enable lights</label>
        {(['intensity', 'saturation'] as const).map(key => (
          <label key={key}>{key === 'intensity' ? 'Intensity' : 'Saturation'}
            <output>{ride[key]}%</output>
            <input aria-label={key === 'intensity' ? 'Intensity' : 'Saturation'} type="range" min="0" max="100" value={ride[key]} aria-valuetext={ride[key] + '%'}
              onChange={e => change({ [key]: +e.target.value, enabled: true })} />
          </label>
        ))}
      </div>
    </details>
  )
}
