import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'

type Props = {
  route: string
  runtime: boolean
  follow: (e: MouseEvent<HTMLAnchorElement>) => void
  labels: string[]
  selected: number[]
  choose: (index: number) => void
}

function Grouping({route, runtime, follow}: Pick<Props, 'route' | 'runtime' | 'follow'>) {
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
    <div className="grouping" ref={menu} onWheel={close}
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
            <a key={name} href={route + (i ? '?by=runtime' : '')} aria-current={runtime === !!i ? 'page' : undefined}
              onClick={e => { close(); trigger.current?.focus(); follow(e) }}>{name}</a>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function BrowseBar({route, runtime, follow, labels, selected, choose}: Props) {
  const bar = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [expanded, setExpanded] = useState(false)
  useEffect(() => {
    if (!expanded) return
    const close = (e: Event) => {
      if (!bar.current?.contains(e.target as Node)) setExpanded(false)
    }
    const wide = matchMedia('(min-width: 641px)')
    const reset = () => setExpanded(false)
    document.addEventListener('pointerdown', close)
    document.addEventListener('focusin', close)
    wide.addEventListener('change', reset)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('focusin', close)
      wide.removeEventListener('change', reset)
    }
  }, [expanded])
  const [offset, setOffset] = useState(0)
  const order = labels.map((_, i) => (i + offset) % labels.length)
  const motion = useRef(0)
  useLayoutEffect(() => {
    setOffset(0)
    rail.current!.scrollLeft = 0
  }, [runtime])
  function rotate(step: number) {
    const row = rail.current!
    const edge = step > 0 ? row.firstElementChild : row.lastElementChild
    if (!edge || labels.length < 2) return
    motion.current = step * (edge.getBoundingClientRect().width + 2)
    setOffset(old => (old + step + labels.length) % labels.length)
  }
  useLayoutEffect(() => {
    const dx = motion.current
    motion.current = 0
    if (!dx || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const row = rail.current!
    const incoming = dx > 0 ? row.lastElementChild : row.firstElementChild
    for (const button of row.children) {
      button.animate([
        {transform:'translateX('+dx+'px)', opacity:button === incoming ? 0 : 1},
        {transform:'translateX(0)', opacity:1},
      ], {duration:175, easing:'ease-out'})
    }
  }, [offset])
  useLayoutEffect(() => {
    const el = rail.current!
    const host = bar.current!
    let delta = 0, last = 0, lastStep = -Infinity
    function measure() {
      el.dataset.left = String(el.scrollLeft > 1)
      el.dataset.right = String(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
    }
    function wheel(event: WheelEvent) {
      if (trigger.current?.offsetWidth) return
      if (event.ctrlKey || event.metaKey || (event.target as Element).closest('#grouping-options')) return
      const value = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      if (!value) return
      event.preventDefault()
      const unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? el.clientWidth : 1
      if (el.scrollWidth > el.clientWidth + 1) {
        el.scrollLeft += value * unit
        return
      }
      // When all labels fit, rotate them without changing the selected filter.
      // Accumulate small trackpad events but ignore the momentum after a notch.
      const now = performance.now()
      if (now - last > 180 || Math.sign(value) !== Math.sign(delta)) delta = 0
      last = now
      delta += value * unit
      if (Math.abs(delta) >= 36 && now - lastStep >= 165) {
        rotate(Math.sign(delta))
        lastStep = now
        delta = 0
      }
    }
    const size = new ResizeObserver(measure)
    size.observe(el)
    for (const button of el.children) size.observe(button)
    el.addEventListener('scroll', measure)
    host.addEventListener('wheel', wheel, {passive:false})
    measure()
    return () => {
      size.disconnect()
      el.removeEventListener('scroll', measure)
      host.removeEventListener('wheel', wheel)
    }
  }, [labels.length])
  function arrow(direction: number) {
    const back = direction < 0
    return <button type="button" className="scrollCategories" aria-label={back ? 'Scroll left' : 'Scroll right'}
      onClick={() => {
        const el = rail.current!
        const end = el.scrollWidth - el.clientWidth
        if (end <= 1) return rotate(direction)
        const left = back && el.scrollLeft <= 1 ? end : !back && el.scrollLeft >= end - 1 ? 0 :
          el.scrollLeft + direction * el.clientWidth * .72
        el.scrollTo({left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'})
      }}>
      <svg aria-hidden="true" viewBox="0 0 16 16"><path d={back ? 'm10 3-5 5 5 5' : 'm6 3 5 5-5 5'}/></svg>
    </button>
  }
  return (
    <div className="browseBar" ref={bar} role="group" aria-label="Group films"
      onKeyDown={e => {
        if (e.key === 'Escape' && expanded) {
          setExpanded(false)
          trigger.current?.focus()
          return
        }
        const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button[aria-pressed]'))
        const index = buttons.indexOf(e.target as HTMLButtonElement)
        if (index < 0) return
        const next = {ArrowLeft:index-1, ArrowRight:index+1, Home:0, End:buttons.length-1}[e.key]
        if (next === undefined) return
        e.preventDefault()
        buttons[next]?.focus()
      }}>
      <button ref={trigger} className="filterTrigger" type="button" aria-expanded={expanded}
        aria-controls="film-filters" onClick={() => setExpanded(!expanded)}>
        Filters{selected.length ? ' · ' + selected.length : ''}
      </button>
      <div id="film-filters" data-open={expanded}>
        <Grouping key={String(runtime)} route={route} runtime={runtime} follow={follow}/>
        <div className="compactGroups">
          <a href={route} aria-current={!runtime ? 'page' : undefined} onClick={follow}>Genre</a>
          <a href={route + '?by=runtime'} aria-current={runtime ? 'page' : undefined} onClick={follow}>Runtime</a>
        </div>
        <button type="button" className="allFilms" aria-pressed={!selected.length}
          onClick={() => {setOffset(0); rail.current!.scrollLeft = 0; choose(-1)}}>All</button>
        <div className="categoryWindow">
          {arrow(-1)}
          <div className="categories" ref={rail} role="group" aria-label={runtime ? 'Runtime ranges' : 'Film genres'} aria-description="Select one or more. Choose All to reset.">
            {order.map(i => (
              <button type="button" key={labels[i]} aria-pressed={selected.includes(i)}
                onClick={e => {
                  e.currentTarget.scrollIntoView({block:'nearest',inline:'nearest'})
                  choose(i)
                }}>{labels[i]}</button>
            ))}
          </div>
          {arrow(1)}
        </div>
      </div>
    </div>
  )
}
