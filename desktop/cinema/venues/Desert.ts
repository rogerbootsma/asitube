import { passenger } from '../avatars/Passenger'
import * as T from 'three'
import { room, type Stage } from '../stage'
import { highway } from '../shaders/highway'
import { cockpit } from './Cockpit'
import { loadEldorado } from './Eldorado'

export function Desert(ready = () => {}): Stage {
  const { scene, trim } = room(0x9baccf, 0xffd5a5, false)
  const route = highway(scene)
  const spill = new T.PointLight(0xffbf89, 2, 3.8)
  spill.position.set(0, -0.22, -3.35)
  scene.add(spill)
  scene.name = 'loading'
  const preparation = new AbortController()
  let realCar: NonNullable<Awaited<ReturnType<typeof loadEldorado>>> | undefined
  let prepared = false, preparing = false, unavailable = false
  let active = true,
    interior: ReturnType<typeof cockpit> | undefined
  loadEldorado(trim, route?.road)
    .then((car) => {
      if (!active) {
        car?.dispose()
        return
      }
      if (car) {
        realCar = car
        car.root.userData.cabinLayer = true
        if (route?.road) route.road.userData.cabinLayer = false
        scene.userData.hasCabin = true
        scene.add(car.root)
        scene.name = 'eldorado'
        interior = car.update
      } else installClassic()
      ready()
    })
    .catch((e) => {
      if (!active) return
      console.warn('Using classic cabin', e)
      installClassic()
      ready()
    })
  function installClassic() {
    const cabin = new T.Scene()
    cabin.userData.cabinLayer = true
    scene.userData.hasCabin = true
    scene.add(cabin)
    const guest = passenger(cabin, trim),
      classic = cockpit(cabin, trim)
    scene.name = 'starlight'
    interior = (f) => {
      classic(f)
      guest(f)
    }
  }
  return {
    scene,
    cancel() {
      active = false
      preparation.abort()
    },
    update(f) {
      // Inverse view rotation at the rear seat. The sky samples world directions.
      scene.rotation.set(-(f.pitch || 0), -(f.yaw || 0), 0, 'XYZ')
      scene.position.y = scene.name === 'starlight' ? -(f.eye || 0) * 0.62 : 0
      scene.userData.rim = f.ride?.enabled ? f.ride : null
      if (realCar && f.appearance && !prepared && !preparing && !unavailable) {
        const { materials } = f.appearance
        preparing = true
        realCar.prepare(materials, preparation.signal).then(() => {
          prepared = true
          if (active) ready()
        }).catch(error => {
          if (!active) return
          unavailable = true
          console.warn('Using original Cadillac upholstery', error)
          ready()
        })
      }
      if (unavailable && f.appearance) f.appearance.fail(f.appearance.selection.id)
      scene.userData.cabinAppearance = prepared && f.appearance ? f : undefined
      interior?.(f)
      route?.update(f)
      spill.intensity = 2 + 0.28 * Math.sin(f.t * 1.5)
    },
  }
}
