// The iframe owns its own events. Reveal only the edge the viewer actually visits.
export function fullscreenMenus(watch: HTMLElement) {
  type Edge = 'top' | 'bottom'
  let waiting: Edge | undefined
  let timer = 0
  const clear = () => {
    clearTimeout(timer)
    waiting = undefined
    delete watch.dataset.cinemaEdge
  }
  // A fast jump into an out-of-process player can skip pointerout entirely.
  // Limit how long a stale hover can leave either edge on the screen.
  function expire() {
    clearTimeout(timer)
    timer = window.setTimeout(clear, 2700)
  }
  function move(e: PointerEvent) {
    if (e.pointerType === 'touch' && e.type === 'pointermove') return
    if (e.target instanceof HTMLIFrameElement) return clear()
    const y = e.clientY
    const edge = y <= 64 ? 'top' : innerHeight - y <= Math.max(90, innerHeight * .11) ? 'bottom' : undefined
    if (edge === waiting) {
      if (edge && watch.dataset.cinemaEdge) expire()
      return
    }
    clear()
    if (!edge || e.buttons && e.pointerType !== 'touch') return
    waiting = edge
    timer = window.setTimeout(() => { watch.dataset.cinemaEdge = edge; expire() }, e.pointerType === 'touch' ? 0 : 1000)
  }
  function out(e: PointerEvent) {
    if (!e.relatedTarget || e.relatedTarget instanceof HTMLIFrameElement) clear()
  }
  watch.dataset.cinemaFull = ''
  window.addEventListener('pointermove', move, true)
  window.addEventListener('pointerdown', move, true)
  window.addEventListener('pointerout', out, true)
  window.addEventListener('blur', clear)
  return () => {
    clear()
    delete watch.dataset.cinemaFull
    window.removeEventListener('pointermove', move, true)
    window.removeEventListener('pointerdown', move, true)
    window.removeEventListener('pointerout', out, true)
    window.removeEventListener('blur', clear)
  }
}
