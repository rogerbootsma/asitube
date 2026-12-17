export type Mode = 'AUTO' | 'HIGH' | 'ECO'
export function autoEco() {
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  return (
    !!device.connection?.saveData ||
    (device.deviceMemory ?? 8) <= 4 ||
    navigator.hardwareConcurrency <= 4 ||
    matchMedia('(pointer:coarse)').matches
  )
}

export function pixelRatio(eco: boolean, area: number) {
  return Math.min(devicePixelRatio, eco ? 1 : 1.75, Math.sqrt((eco ? 780000 : 2400000) / area))
}

// Sample animation frames before the ECO render cap. One slow frame, a hidden tab
// or a long pause must not switch off the sky. Never persist an automatic change.
export function flybyBudget() {
  let elapsed = 0, frames = 0, slow = 0, steady = 0
  let suspended = false, recovery = 15000
  return (delta: number, active: boolean, enabled: boolean) => {
    if (!active || !enabled || delta <= 0 || delta > 1000) {
      elapsed = frames = slow = steady = 0
      if (!enabled) {
        suspended = false
        recovery = 15000
      }
      return suspended
    }
    elapsed += Math.min(delta, 250)
    frames++
    if (elapsed < 1000) return suspended
    const fps = frames * 1000 / elapsed
    if (!suspended) {
      slow = fps < 29.5 ? slow + elapsed : 0
      if (slow >= 2000) {
        suspended = true
        slow = 0
      }
    } else {
      steady = fps >= 48 ? steady + elapsed : 0
      if (steady >= recovery) {
        suspended = false
        steady = 0
        // Back off if restoring the effects repeatedly overloads the machine.
        recovery = Math.min(60000, recovery * 2)
      }
    }
    elapsed = frames = 0
    return suspended
  }
}
