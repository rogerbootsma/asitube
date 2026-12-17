// Only the surrounding scene receives these events. The embedded player owns its controls.
export function playbackMenus(room: HTMLElement, onPauseChange: (paused: boolean) => void) {
  let playing = false
  let paused = false
  let peek = 0
  let leaving = false
  let buffering = 0
  let cardTimer = 0
  let pointerX = NaN, pointerY = NaN
  // Moving cards can cause hover/enter events beneath a stationary pointer.
  // Only actual pointer movement or a press should restart the hover window.
  function armCards() {
    room.removeAttribute('data-card-idle')
    clearTimeout(cardTimer)
    cardTimer = window.setTimeout(() => room.setAttribute('data-card-idle', ''), 3000)
  }
  function hide() {
    clearTimeout(peek)
    leaving = false
    peek = 0
    room.removeAttribute('data-show-menus')
  }
  function leave() {
    // Let the pointer cross the gap between a menu and the edge.
    if (leaving || !room.hasAttribute('data-show-menus')) return
    clearTimeout(peek)
    leaving = true
    peek = window.setTimeout(hide, 250)
  }
  function exit(event: PointerEvent) {
    // No more scene pointer moves arrive once the cursor is inside the video.
    if (!event.relatedTarget || event.relatedTarget instanceof HTMLIFrameElement) leave()
  }
  function reveal(event: PointerEvent) {
    const {clientX:x, clientY:y} = event
    const touch = event.pointerType === 'touch'
    if (event.type === 'pointerdown' || x !== pointerX || y !== pointerY) {
      pointerX = x
      pointerY = y
      armCards()
    }
    if (touch && event.type === 'pointermove') return
    let overMenu = y <= (room === document.body ? 78 : 64) || innerHeight - y <= Math.max(100, innerHeight * .12)
    if (!overMenu && !touch) {
      // These controls can sit farther inside the scene and are inert while transparent.
      const box = room.querySelector('#transport, .asi-center')?.getBoundingClientRect()
      overMenu = !!box && x >= box.left && x <= box.right && y >= box.top && y <= box.bottom
    }
    if (!overMenu && event.type === 'pointermove') return leave()
    if (!room.hasAttribute('data-show-menus')) room.setAttribute('data-show-menus', '')
    clearTimeout(peek)
    leaving = false
    // A fast jump straight into a cross-origin frame can skip pointerout entirely.
    // Bound idle edge reveals, but hold a menu while the pointer rests on its controls.
    peek = window.setTimeout(() => {
      if (touch || !room.querySelector('button:hover, a:hover, input:hover, select:hover')) hide()
    }, touch || !overMenu ? 2500 : 6000)
  }
  function update(state: number) {
    // A real pause opens the gallery. Revealing menus or buffering never opts into Side Flow.
    if (state !== 3 && paused !== (state === 2)) {
      paused = state === 2
      onPauseChange(paused)
    }
    // Keep a brief network stall from flashing the menus. Allow recovery on a long stall.
    if (state === 3 && playing) {
      if (!buffering) buffering = window.setTimeout(() => update(-1), 1500)
      return
    }
    if (buffering) {
      clearTimeout(buffering)
      buffering = 0
    }
    if (playing === (state === 1)) return
    playing = state === 1
    room.toggleAttribute('data-film-playing', playing)
    if (playing) {
      armCards()
      window.addEventListener('pointermove', reveal, true)
      window.addEventListener('pointerdown', reveal, true)
      window.addEventListener('pointerout', exit, true)
      window.addEventListener('blur', hide)
    } else {
      clearTimeout(cardTimer)
      room.removeAttribute('data-card-idle')
      pointerX = pointerY = NaN
      window.removeEventListener('pointermove', reveal, true)
      window.removeEventListener('pointerdown', reveal, true)
      window.removeEventListener('pointerout', exit, true)
      window.removeEventListener('blur', hide)
      hide()
    }
  }
  return update
}
