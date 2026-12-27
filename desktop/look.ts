// Camera convention used by Classic. Right decreases yaw, up increases pitch.
// Zoom factors above one widen the field of view.
export const dragRate = .0025
export const lookHelp = 'Drag or use arrow keys to look around. Scroll or press + / − to zoom. Press Home to center.'
export const wheelStep = (delta: number) => Math.exp(Math.sign(delta) * .08)
export function lookKey(
  e: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey'>,
  turn: (yaw: number, pitch: number) => void,
  zoom: (k: number) => void,
  center: () => void,
) {
  if (e.ctrlKey || e.metaKey || e.altKey) return false
  switch (e.key) {
    case 'Home': center(); break
    case 'ArrowLeft': turn(.08, 0); break
    case 'ArrowRight': turn(-.08, 0); break
    case 'ArrowUp': turn(0, .06); break
    case 'ArrowDown': turn(0, -.06); break
    case '+': case '=': zoom(.93); break
    case '-': zoom(1.07); break
    default: return false
  }
  return true
}
