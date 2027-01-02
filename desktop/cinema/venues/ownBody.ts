import * as T from 'three'
import type { Frame } from '../stage'
import type { CabinLight } from '../../fox/cabin'
import { eyeAt } from '../places'

type Rider = Awaited<ReturnType<typeof import('../people/rider').makeRider>>
// Your own body on the seat you look from. Its module and its shape come once the page is quiet,
// and like the other guests it draws itself between the seats and the glass.
export function ownBody(body: T.Scene) {
  let rider: Rider | undefined, pending = false, failed = '', gone = false, last: Frame | undefined, clock = 0, worn = ''
  const marker = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial())
  marker.frustumCulled = false
  marker.visible = false
  marker.renderOrder = 2
  marker.userData.drawPassengers = (gl: WebGL2RenderingContext, view: number[], projection: number[], light: CabinLight) => {
    if (!rider || gl.isContextLost()) return
    // Never let it stop the film.
    try { rider.draw(gl, view, projection, light) } catch (error) { lose(error) }
  }
  body.add(marker)
  body.userData.releaseBody = () => { gone = true; rider?.dispose(); rider = undefined }
  function lose(error: unknown) {
    console.warn('Own body unavailable', error)
    failed = last?.own?.id ?? ''
    rider?.dispose(); rider = undefined; worn = ''
    if (last?.own) last.own.here = 0
    marker.visible = false
  }
  async function dress(id: string, load: NonNullable<Frame['loadBody']>) {
    pending = true
    try {
      rider ??= await load({ BufferAttribute: T.BufferAttribute, BufferGeometry: T.BufferGeometry, Color: T.Color, Mesh: T.Mesh, Vector2: T.Vector2, Vector3: T.Vector3 })
      if (!gone) await rider.wear(id)
      if (gone) { rider?.dispose(); rider = undefined; return }
      worn = id
      last?.actorReady?.('you', true)
    } catch (error) { if (!gone) lose(error) } finally { pending = false }
  }
  return (f: Frame, turn: number) => {
    last = f
    const own = f.own, id = own?.id ?? '', dt = Math.min(.1, Math.max(0, f.t - clock))
    clock = f.t
    if (!own || !f.ride) return
    if (id && id !== worn && id !== failed && !pending && f.loadBody) void dress(id, f.loadBody)
    if (!id) failed = ''
    const shown = !!id && !!rider?.body
    own.here = f.reduced ? Number(shown) : Math.max(0, Math.min(1, own.here + (shown ? dt : -dt) * 2.5))
    marker.visible = !!rider && own.here > 0
    if (!rider || !marker.visible) return
    const eye = eyeAt(f)
    rider.update({ t: f.t, seat: f.ride.seat, turn, yaw: f.yaw || 0, pitch: f.pitch || 0, still: f.reduced, eye: [eye.x, eye.y, eye.z], own })
  }
}
