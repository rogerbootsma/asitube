import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { produce, assignPassenger, isProduce } from './produce'
import { names } from './avatars/dialogue'

export const privateRide = true

const places = ['Back center · original', 'Front left · driver', 'Front right', 'Rear left', 'Rear right']
export const initialRide = {
  seat: 0, guests: ['', '', ''], enabled: false, intensity: 55, saturation: 80,
}
type Ride = typeof initialRide
type Controls = { ride: Ride; change: (patch: Partial<Ride>) => void }

export function SeatMenu({ ride, change, center, reverse, viewer, actor, robot, clearRobot, loaded,
  raised, frontScreen }: Controls & {
  raised: boolean
  frontScreen: (above:boolean) => void
  center: () => void
  reverse: () => void
  viewer: boolean
  actor: string
  robot: boolean
  clearRobot: () => void
  loaded: Record<string, boolean>
}) {
  const { seat, guests } = ride
  const visible = guests.filter((name, i) => name && seat !== i + 2)
  return (
    <div className="asi-seats">
      <label>Your seat
        <select aria-label="Your seat" value={seat} onChange={e => {
          const seat = +e.target.value
          change({ seat, guests: guests.map(id => seat !== 1 && id === actor ? '' : id) })
          center()
        }}>
          {places.map((label, i) => <option value={i} key={label}>{label}</option>)}
        </select>
      </label>
      <label>Film view
        <select aria-label="Film view" value={raised ? 'raised' : 'standard'}
          onChange={e=>frontScreen(e.target.value==='raised')}>
          <option value="standard">Standard</option>
          <option value="raised">Large · look higher</option>
        </select>
      </label>
      <button type="button" data-dismiss onClick={reverse}>Look back</button>
      <button type="button" data-dismiss onClick={center}>Face forward</button>
      {viewer ? <>
        <small>{seat === 1 ? 'You’re driving. The chauffeur will return when you move.' :
          'Choose the chauffeur under Driver. Pick a seated companion to swap seats.'}</small>
        {guests.map((value, i) => (
          <label key={i}>{places[i + 2]}
            {seat === i + 2 ? <span>You</span> :
              <select aria-label={places[i + 2]} value={!i && robot ? 'robot' : value} onChange={e => {
                if (!i && robot) clearRobot()
                change({ guests: assignPassenger(guests, i, e.target.value) })
              }}>
                <option value="">Empty</option>
                {!i && robot && <option value="robot">Robot</option>}
                {Object.entries(names).map(([id, name]) =>
                  <option value={id} key={id} disabled={seat !== 1 && actor === id}>
                    {name}{value !== id && visible.includes(id) ? ' · '+places[guests.indexOf(id)+2] : ''}
                  </option>)}
                <optgroup label="Fruit and vegetables">
                  <option value="random-produce">Random fruit or vegetable</option>
                  {Object.entries(produce).map(([id, name]) =>
                    <option value={id} key={id}>
                      {name}{value !== id && visible.includes(id) ? ' · '+places[guests.indexOf(id)+2] : ''}
                    </option>)}
                </optgroup>
              </select>}
          </label>
        ))}
        {visible.some(isProduce) && <small>Choose Random again to reroll.</small>}
        <small role="status">{visible.some(id => loaded[id] === false) ? 'Passenger unavailable.' :
          visible.some(id => !loaded[id]) ? 'Preparing passengers…' : ''}</small>
      </> : <small>Turn on Co-Viewer in Driver to add passengers.</small>}
    </div>
  )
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
