import * as T from 'three'
import type { Frame } from '../stage'
import type { CabinLight } from '../../fox/cadillac'

type Rider = {
  update(f: Frame, seat: number, steer: (turn: number) => void): void
  draw(gl: WebGL2RenderingContext, view: number[], projection: number[], light: CabinLight, glow?: [number, number, number]): void
  dispose(): void
}
// The white fox and the four-tailed cat: one of each for the whole car. Their own module, model and hair
// load when they are first chosen, and they draw themselves between the seats and the glass.
export const foxRider = (body: T.Scene, wheel?: T.Group) => ownRider(body, 'fox', f => f.loadFox, 'releaseFox', wheel)
export const catRider = (body: T.Scene) => ownRider(body, 'cat', f => f.loadCat, 'releaseCat')
function ownRider(body: T.Scene, who: 'fox' | 'cat', source: (f: Frame) => (() => Promise<Rider>) | undefined, release: string, wheel?: T.Group) {
  let rider: Rider | undefined, pending = false, failed = false, gone = false, seat = 0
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
    seat = !f.viewer ? 0 : f.actor === who && r?.seat !== 1 ? 1 : r ? r.guests.findIndex((id, i) => id === who && r.seat !== i + 2) + 2 : 0
    if (seat === 1 && f.actor !== who) seat = 0
    if (marker) marker.visible = !!seat
    if (!seat) { failed = false; return }
    if (!rider) {
      const load = source(f)
      if (pending || failed || !load) return
      pending = true
      load().then(next => {
        pending = false
        if (gone) return next.dispose()
        rider = next
        marker = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial())
        marker.frustumCulled = false
        marker.userData.drawPassengers = draw
        marker.renderOrder = 2
        body.add(marker)
        body.userData[release] = () => { gone = true; rider?.dispose(); rider = undefined }
        f.actorReady?.(who, true)
      }).catch(error => {
        pending = false
        failed = ++tries > 1
        console.warn(who + ' unavailable', error)
        f.actorReady?.(who, false)
      })
      return
    }
    f.peek = body.userData.peek
    rider.update(f, seat, turn => { if (wheel && seat === 1) wheel.rotation.z = turn })
  }
}
