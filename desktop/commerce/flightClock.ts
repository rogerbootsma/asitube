// The clock of a passing card. passFilm animates nothing, it only keeps time, so
// CSS can still pause it and announce each round. Reading its progress leaves the
// page alone, where an animated property made the browser restyle it every frame.
const clocks = new WeakMap<HTMLElement, Animation>()
/** 0 far ahead, 1 beside the windshield, 2 gone behind. */
export function flightPhase(tile: HTMLElement, css: CSSStyleDeclaration) {
  let clock = clocks.get(tile)
  if (!clock || clock.currentTime === null) {
    clock = tile.getAnimations().find(a => a instanceof CSSAnimation && a.animationName === 'passFilm')
    if (clock) clocks.set(tile, clock)
    else clocks.delete(tile)
  }
  const progress = clock?.effect?.getComputedTiming().progress
  // Reduced motion has no animation and places the cards with --flight.
  return progress == null ? Number(css.getPropertyValue('--flight')) : progress * 2
}
