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
