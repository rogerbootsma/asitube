import * as T from 'three'
import { isProduce } from '../produce'
import type { Frame } from '../stage'
import { places } from '../places'

type Cast = Awaited<ReturnType<NonNullable<Frame['loadCabinCast']>>>

export function cabinGuests(body: T.Scene) {
  let cast: Cast | undefined, previous: Frame | undefined
  let pending = false, failed = false, generation = 0
  let context: WebGL2RenderingContext | undefined
  let marker: T.Mesh | undefined
  const ids = ['', '', '']
  function clear() {
    generation++
    pending = false
    cast?.dispose()
    cast = context = undefined
    previous = undefined
    if (marker) marker.visible = false
  }
  function status(id: string, ok: boolean) { previous?.actorReady?.(id,ok) }
  function error(e: unknown) {
    console.warn('Cadillac companion unavailable', e)
    ids.forEach(id=>{ if (id) status(id,false) })
    failed = true
    clear()
  }
  function draw(gl: WebGL2RenderingContext, view: number[], projection: number[]) {
    const f = previous
    if (!cast || !f) return
    if (context && context !== gl) { clear(); update(f); return }
    context = gl
    const eye = places[f.ride!.seat]
    try {
      cast.draw(gl,view,projection,{...eye,y:1.125+(f.eye ?? .07)},f.t,!!f.reduced,f.screenTint ?? 0)
    } catch (e) { error(e) }
  }
  function update(f: Frame) {
    let changed = false, any = false
    for (let i=0;i<3;i++) {
      const id = f.viewer && f.ride && f.ride.seat!==i+2 && (i !== 0 || !f.passenger) ? f.ride.guests[i] : ''
      const name = isProduce(id) ? id : ''
      if (ids[i]!==name) { changed=true; ids[i]=name }
      if (name) any=true
    }
    if (!any) { if (pending || cast) clear(); return }
    if (changed) failed=false
    previous = f
    if (cast) { if (changed) cast.update(ids,status); return }
    if (pending || failed || !f.loadCabinCast) return
    pending = true
    const token = ++generation
    f.loadCabinCast().then(next=>{
      if (token!==generation) return next.dispose()
      cast = next
      pending = false
      if (!marker) {
        marker = new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial())
        marker.frustumCulled = false
        marker.userData.drawPassengers = draw
        marker.renderOrder = 1
        body.add(marker)
      }
      marker.visible = true
      cast.update(ids,status)
    }).catch(e=>{ if (token===generation) error(e) })
  }
  body.userData.releasePassengers = clear
  return update
}
