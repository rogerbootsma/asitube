// Only manual look-around moves the screen. Wave motion belongs to the scene.
export function projectPlayer(screen: HTMLElement, filmWidth: number, height: number,
  yaw: number, pitch: number, d: number) {
  if (!yaw && !pitch) {
    screen.style.removeProperty('--player-view')
    return
  }
  // The far corner of an eye-centred plane can pass behind the eye.
  // Chrome then drops the entire iframe, especially with a filtered
  // halo. Project the visible edge through the lens, but keep the
  // local tilt shallow enough for the whole layer to stay in front.
  const pivot = -filmWidth / 2 * Math.sin(Math.max(-Math.PI/2, Math.min(Math.PI/2, yaw*4)))
  const x = d * projectAngle(yaw + Math.atan2(pivot, d))
  const y = d * projectAngle(pitch)
  const depth = Math.max(filmWidth * 2.4, height * 2)
  const tilt = .55 * Math.sin(pitch), turn = -.65 * Math.sin(yaw)
  screen.style.setProperty('--player-view',
    `translate3d(${x}px,${y}px,0) perspective(${depth}px) rotateX(${tilt}rad) rotateY(${turn}rad) translateX(${-pivot}px)`)
}
// Continue tangentially past the field of view, never wrap at ±90°.
function projectAngle(angle: number) {
  const a = Math.max(-1.2, Math.min(1.2, angle))
  const t = Math.tan(a)
  return t + (angle - a) * (1 + t*t)
}
