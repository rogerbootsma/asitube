import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'

type Props = {
  runtime: boolean
  follow: (e: MouseEvent<HTMLAnchorElement>) => void
  labels: string[]
  group: number
  choose: (index: number) => void
}

function Grouping({runtime, follow}: Pick<Props, 'runtime' | 'follow'>) {
  const [open, show] = useState(false)
  const hovered = useRef(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const hover = useRef<number | undefined>(undefined)
  function close() {
    clearTimeout(hover.current)
    hovered.current = false
    show(false)
  }
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) close()
    }
    document.addEventListener('pointerdown', outside)
    return () => {
      clearTimeout(hover.current)
      document.removeEventListener('pointerdown', outside)
    }
  }, [])
  return (
    <div className="grouping" ref={menu}
      onPointerEnter={e => {
        if (e.pointerType === 'mouse' && !open) hover.current = window.setTimeout(() => {
          hovered.current = true
          show(true)
        }, 140)
      }}
      onPointerLeave={() => {
        clearTimeout(hover.current)
        if (hovered.current && !menu.current?.querySelector('a:focus')) close()
      }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) close() }}
      onKeyDown={e => {
        if (e.key === 'Escape') {
          close()
          trigger.current?.focus()
        }
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault()
          clearTimeout(hover.current)
          hovered.current = false
          show(true)
          const links = Array.from(e.currentTarget.querySelectorAll('a'))
          const step = e.key === 'ArrowDown' ? 1 : -1
          const index = links.indexOf(e.target as HTMLAnchorElement)
          const next = index < 0 ? (step > 0 ? 0 : links.length - 1) : (index + step + links.length) % links.length
          requestAnimationFrame(() => links[next]?.focus())
        }
      }}
    >
      <button type="button" ref={trigger} aria-expanded={open} aria-controls="grouping-options"
        onClick={() => {
          clearTimeout(hover.current)
          show(hovered.current || !open)
          hovered.current = false
        }}>
        {runtime ? 'Runtime' : 'Genre'}
        <svg aria-hidden="true" viewBox="0 0 16 16"><path d="m4 6 4 4 4-4"/></svg>
      </button>
      <div id="grouping-options" hidden={!open}>
        <div>
          {['Genre','Runtime'].map((name,i) => (
            <a key={name} href={i ? '/?by=runtime' : '/'} aria-current={runtime === !!i ? 'page' : undefined}
              onClick={e => { close(); trigger.current?.focus(); follow(e) }}>{name}</a>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function BrowseBar({runtime, follow, labels, group, choose}: Props) {
  const rail = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({left:false, right:false})
  useLayoutEffect(() => {
    const el = rail.current!
    function measure() {
      // Measure against the space available without arrows, including after a resize.
      const overflow = el.scrollWidth > el.parentElement!.clientWidth + 1
      const left = overflow && el.scrollLeft > 1
      const right = overflow && el.scrollLeft + el.clientWidth < el.scrollWidth - 1
      setEdges(old => old.left === left && old.right === right ? old : {left,right})
    }
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return
      if (el.scrollWidth <= el.clientWidth) return
      event.preventDefault()
      const unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? el.clientWidth : 1
      el.scrollLeft += event.deltaY * unit
    }
    const size = new ResizeObserver(measure)
    size.observe(el)
    size.observe(el.parentElement!)
    for (const button of el.children) size.observe(button)
    el.addEventListener('scroll', measure)
    el.addEventListener('wheel', wheel, {passive:false})
    measure()
    return () => {
      size.disconnect()
      el.removeEventListener('scroll', measure)
      el.removeEventListener('wheel', wheel)
    }
  }, [labels.length])
  function arrow(direction: number) {
    const back = direction < 0
    return <button type="button" className="scrollCategories" aria-label={back ? 'Scroll left' : 'Scroll right'}
      disabled={back ? !edges.left : !edges.right}
      onClick={() => {
        const el = rail.current!
        el.scrollBy({left: direction * el.clientWidth * .72, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'})
      }}>
      <svg aria-hidden="true" viewBox="0 0 16 16"><path d={back ? 'm10 3-5 5 5 5' : 'm6 3 5 5-5 5'}/></svg>
    </button>
  }
  return (
    <div className="browseBar" role="group" aria-label="Group films">
      <Grouping runtime={runtime} follow={follow}/>
      <div className="categoryWindow" data-overflow={edges.left || edges.right}>
        {arrow(-1)}
        <div className="categories" ref={rail} role="group" aria-label={runtime ? 'Runtime ranges' : 'Film genres'}
          onKeyDown={e => {
            const buttons = Array.from(e.currentTarget.querySelectorAll('button'))
            const index = buttons.indexOf(e.target as HTMLButtonElement)
            const next = {ArrowLeft:index-1, ArrowRight:index+1, Home:0, End:buttons.length-1}[e.key]
            if (next === undefined) return
            e.preventDefault()
            buttons[next]?.focus()
          }}>
          {['All', ...labels].map((name, i) => (
            <button type="button" key={name} aria-pressed={group === i - 1}
              onClick={e => {
                e.currentTarget.scrollIntoView({block:'nearest',inline:'nearest'})
                choose(i - 1)
              }}>{name}</button>
          ))}
        </div>
        {arrow(1)}
      </div>
    </div>
  )
}
