import * as THREE from 'three'
import { screen } from './plan'

type SeatPose = { at: THREE.Vector3; yaw: number; pitch: number }

// Keep the selected seat intact. Only the rendered eye travels toward the screen.
export function createFilmView() {
  const aim = new THREE.Vector3(), fit = new THREE.Matrix4(), corner = new THREE.Vector3()
  const middle = (screen.high + screen.low) / 2
  let progress = 0, exploring = false

  function advance(dt: number, playing: boolean, animated: boolean) {
    const target = playing && !exploring ? 1 : 0
    if (progress === target) return false
    progress = !animated ? target : target ? Math.min(1, progress + dt / .85) : Math.max(0, progress - dt / .58)
    return true
  }

  function place(camera: THREE.PerspectiveCamera, seat: SeatPose, shift: {x:number; y:number}) {
    // Use the same seat framing at rest and in motion, even on a narrow layout.
    const {at} = seat
    const aspect = camera.aspect
    aim.set(at.x * .25, 3.3, screen.z)
    fit.lookAt(at, aim, camera.up).setPosition(at).invert()
    const xRoom = Math.max(.12, .965 - Math.abs(shift.x)), yRoom = Math.max(.12, .965 - Math.abs(shift.y))
    let required = 0
    for (const x of [-screen.half, screen.half]) for (const y of [screen.low, screen.high]) {
      corner.set(x, y, screen.z).applyMatrix4(fit)
      required = Math.max(required, Math.abs(corner.x) / (-corner.z * aspect * xRoom), Math.abs(corner.y) / (-corner.z * yRoom))
    }
    camera.fov = Math.max(camera.fov, 360 / Math.PI * Math.atan(required))
    if (!progress) return

    // A front-on view fills 93% of the limiting dimension without cropping controls.
    const tangent = Math.tan(camera.fov * Math.PI / 360)
    const distance = Math.max(screen.half / (aspect * xRoom), (screen.high - middle) / yRoom) * .965 / (.93 * tangent)
    const t = progress * progress * (3 - 2 * progress)
    const eye = camera.position
    eye.x = at.x * (1 - t)
    eye.z = at.z + (screen.z + distance - at.z) * t
    // Rise above the heads in the rows ahead before passing over them.
    eye.y = middle + (at.y - middle) * (1 - t) ** 3
    const yaw = (x:number,z:number) => Math.atan2(.75 * x, z - screen.z)
    const pitch = (x:number,y:number,z:number,lookY:number) => Math.atan2(lookY - y, Math.hypot(.75 * x, z - screen.z))
    // Preserve a manual turn as the eye returns to the seat.
    camera.rotation.set(
      seat.pitch - pitch(at.x,at.y,at.z,3.3) + pitch(eye.x,eye.y,eye.z,3.3 + (middle - 3.3) * t),
      seat.yaw - yaw(at.x,at.z) + yaw(eye.x,eye.z), 0, 'YXZ')
  }

  return {
    advance, place,
    look() { exploring = true },
    center() { exploring = false },
    detach() { progress = 0; exploring = false },
    get moving() { return progress > 0 && progress < 1 },
  }
}
