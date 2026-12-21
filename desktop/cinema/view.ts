import { useEffect, useRef, useState } from 'react'

const clamp = (v: number, max: number) => Math.min(max, Math.max(-max, v))
// Fixed virtual film gate. The original 60° vertical view is our 26 mm lens.
export const defaultLens = 26
const compactViewport = '(min-width: 760px) and (min-height: 650px)'
export function useView(panorama = false, resizeFilm = false) {
  const [compact, setCompact] = useState(false)
  // Leave the temporary browsing mode if the compact projection no longer fits.
  useEffect(() => {
    if (!compact) return
    const viewport = matchMedia(compactViewport)
    const restore = () => { if (!viewport.matches) setCompact(false) }
    restore()
    viewport.addEventListener('change', restore)
    return () => viewport.removeEventListener('change', restore)
  }, [compact])
  const dragged = useRef(false)
  const firstDrag = useRef(false)
  const [raised, setRaised] = useState(() => {
    try { return panorama && localStorage.getItem('asi:frontScreen') !== 'standard' }
    catch { return panorama }
  })
  function frontScreen(above: boolean) {
    setRaised(above)
    try { localStorage.setItem('asi:frontScreen',above ? 'raised' : 'standard') } catch {}
    center()
  }
  const [lens, setLens] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('asi:lens'))
      if (panorama && saved >= 18 && saved <= 40) return saved
    } catch {}
    return defaultLens
  })
  function focus(mm: number) {
    setLens(mm)
    try { localStorage.setItem('asi:lens', String(mm)) } catch {}
  }
  const [height, setHeight] = useState(() => {
    try {
      const value = sessionStorage.getItem('asi.eye')
      if (value !== null && Number.isFinite(+value)) return Math.min(20, Math.max(0, +value))
    } catch {}
    return 7
  })
  const [{ yaw, pitch }, look] = useState({ yaw: 0, pitch: 0 })
  const drag = useRef<{ id: number; x: number; y: number; a: number; b: number } | null>(null)
  function turn(a: number, b: number) {
    look({ yaw: panorama ? Math.atan2(Math.sin(a), Math.cos(a)) : clamp(a, 1.14),
      pitch: clamp(b, panorama ? Math.PI / 2 : 0.48) })
  }
  function center() {
    drag.current = null
    turn(0, 0)
  }
  function reverse() {
    drag.current = null
    turn(Math.PI, 0)
  }
  function lift(cm: number) {
    setHeight(cm)
    try {
      sessionStorage.setItem('asi.eye', String(cm))
    } catch {}
  }
  function release(e: React.PointerEvent<HTMLCanvasElement>) {
    if (drag.current?.id === e.pointerId) drag.current = null
  }
  return {
    compact: resizeFilm && compact, setCompact,
    lens, focus, zoom:lens/defaultLens, raised, frontScreen,
    yaw,
    pitch,
    height,
    lift,
    center,
    reverse,
    events: {
      tabIndex: 0,
      'aria-label':
        'Look around the car. Drag or use arrow keys. Press Home to center.' +
        (resizeFilm ? ' Double-click the background to change film size.' : ' Double-click to center.') +
        (panorama ? ' Press End to look back.' : ''),
      onClick(e: React.MouseEvent<HTMLCanvasElement>) {
        if (e.detail === 1) firstDrag.current = dragged.current
      },
      onDoubleClick() {
        if (firstDrag.current || dragged.current) return
        if (resizeFilm && matchMedia(compactViewport).matches) {
          setCompact(value => !value)
        } else center()
      },
      onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
        if (!e.isPrimary || e.button !== 0) return
        dragged.current = false
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, a: yaw, b: pitch }
      },
      onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
        const d = drag.current
        if (!d || d.id !== e.pointerId) return
        if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 5) dragged.current = true
        const scale = (panorama ? Math.PI*defaultLens/lens : 1.48) / Math.min(e.currentTarget.clientHeight, e.currentTarget.clientWidth)
        turn(d.a + (e.clientX - d.x) * scale, d.b + (e.clientY - d.y) * scale)
      },
      onPointerUp: release,
      onLostPointerCapture: release,
      onPointerCancel: release,
      onKeyDown(e: React.KeyboardEvent<HTMLCanvasElement>) {
        if (e.altKey || e.ctrlKey || e.metaKey) return
        switch (e.key) {
          case 'ArrowLeft':
            turn(yaw + 0.105, pitch)
            break
          case 'ArrowRight':
            turn(yaw - 0.105, pitch)
            break
          case 'ArrowUp':
            turn(yaw, pitch + 0.075)
            break
          case 'ArrowDown':
            turn(yaw, pitch - 0.075)
            break
          case 'End':
            if (!panorama) return
            reverse()
            break
          case 'Home':
            center()
            break
          default:
            return
        }
        e.preventDefault()
      },
    },
  }
}
