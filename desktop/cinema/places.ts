// Metres in the Eldorado's local frame. Keep the original camera at index 0.
// The front eye sits ahead of the headrest. The rear eye clears the seat seam.
export const places = [
  { x: 0, z: 1.265 },
  { x: -.414, z: .055 }, { x: .414, z: .055 },
  { x: -.363, z: 1.02 }, { x: .363, z: 1.02 },
]
// Your own body in the car. `here` runs from 0 to 1 while it appears. The rider tells where its neck is
// and where the eyes sit in front of it: [forward, up], all in metres.
export type OwnBody = { id: string; here: number; seat?: number; neck?: number[]; eyes?: [number, number] }
type Looking = { ride?: { seat: number }; eye?: number; yaw?: number; pitch?: number; own?: OwnBody }
// Looking ahead, the camera stands where it always stood. Looking down, it goes along with the head of your body,
// so that your chest stays behind the eyes and your lap lies where you would see it.
export function eyeAt(f: Looking) {
  const seat = f.ride?.seat ?? 0, place = places[seat], eye = { x: place.x, y: 1.125 + (f.eye ?? .07), z: place.z }
  const own = f.own, down = -(f.pitch || 0)
  if (!own?.here || own.seat !== seat || !own.neck || !own.eyes || down <= .1) return eye
  const t = Math.min(1, (down - .1) / .5), k = t * t * (3 - 2 * t) * own.here
  const yaw = Math.max(-1.5, Math.min(1.5, f.yaw || 0)), c = Math.cos(down), s = Math.sin(down), [on, up] = own.eyes
  // Bowing the head also bends the lower neck.
  const bow = Math.min(1, down / 1.25), ahead = on * c + up * s + .15 * bow * bow, high = up * c - on * s - .01 * bow * bow
  eye.x += (own.neck[0] - Math.sin(yaw) * ahead - eye.x) * k
  eye.y += (own.neck[1] + high - eye.y) * k
  eye.z += (own.neck[2] - Math.cos(yaw) * ahead - eye.z) * k
  return eye
}
