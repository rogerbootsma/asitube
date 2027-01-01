import * as T from 'three'
import type { Frame } from '../stage'
import type { CadillacFox, CabinLight } from '../../fox/cadillac'

// One white fox for the whole car. Her own module, model and hair load when she
// is first chosen, and she draws herself between the seats and the glass.
export function foxRider(body: T.Scene, wheel?: T.Group) {
  let rider: CadillacFox | undefined, pending = false, failed = false, gone = false, seat = 0
  let marker: T.Mesh | undefined, tries = 0
  function draw(gl: WebGL2RenderingContext, view: number[], projection: number[], light: CabinLight) {
    if (!rider || !seat) return
    const rim = light.rim
    const glow: [number, number, number] | undefined = rim && light.screenL ? blend(light.screenL, rim.saturation * .01) : undefined
    rider.draw(gl, view, projection, light, glow)
  }
  // With the cabin lights on, her tail tips take their color.
  function blend(c: number[], amount: number): [number, number, number] {
    const own = [.34, .78, 1.25], peak = Math.max(.001, ...c)
    return own.map((v, i) => v + (c[i] / peak * 1.2 - v) * Math.min(1, amount)) as [number, number, number]
  }
  return (f: Frame) => {
    const r = f.ride
    seat = !f.viewer ? 0 : f.actor === 'fox' && r?.seat !== 1 ? 1 : r ? r.guests.findIndex((id, i) => id === 'fox' && r.seat !== i + 2) + 2 : 0
    if (seat === 1 && f.actor !== 'fox') seat = 0
    if (marker) marker.visible = !!seat
    if (!seat) { failed = false; return }
    if (!rider) {
      if (pending || failed || !f.loadFox) return
      pending = true
      f.loadFox().then(next => {
        pending = false
        if (gone) return next.dispose()
        rider = next
        marker = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial())
        marker.frustumCulled = false
        marker.userData.drawPassengers = draw
        marker.renderOrder = 2
        body.add(marker)
        body.userData.releaseFox = () => { gone = true; rider?.dispose(); rider = undefined }
        f.actorReady?.('fox', true)
      }).catch(error => {
        pending = false
        failed = ++tries > 1
        console.warn('White fox unavailable', error)
        f.actorReady?.('fox', false)
      })
      return
    }
    rider.update(f, seat, turn => { if (wheel && seat === 1) wheel.rotation.z = turn })
  }
}
