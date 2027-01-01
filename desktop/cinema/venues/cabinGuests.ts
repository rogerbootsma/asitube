import * as T from 'three'
import { isProduce } from '../produce'
import { finish, mesh, paint, type Frame } from '../stage'
import type { CabinLight } from '../../fox/cadillac'
import { places } from '../places'

type Cast = Awaited<ReturnType<NonNullable<Frame['loadCabinCast']>>>

// Velvet cushions under whoever is too small to look over the dashboard. Heights as in cabinCast.ts.
function cushions(height: number, colors: number[]) {
  const pile = new T.Group(), g = new T.SphereGeometry(1, 40, 24), p = g.attributes.position, h = height / colors.length
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], f = (v: number, k: number) => Math.sign(v) * Math.abs(v) ** k
    // A square pillow: full in the middle, thin at the seam.
    const X = f(x, .38), Z = f(z, .38), edge = Math.max(Math.abs(X), Math.abs(Z))
    p.setXYZ(i, X, f(y, .62) * (1 - .42 * edge ** 3), Z)
  }
  g.computeVertexNormals()
  colors.forEach((c, i) => {
    const m = mesh(pile, g, finish(paint(c, 14), 'leather'), (i % 2 ? 1 : -1) * .012, h * (i + .5), (i % 2 ? -.012 : .008), .245 - .012 * i, h * .60, .205 - .008 * i)
    m.rotation.y = [.05, -.11, .08][i]
  })
  return pile
}
export function cabinGuests(body: T.Scene) {
  const piles = new Map<number, T.Group>()
  const ready = new Set<string>()
  function support() {
    for (const i of [0, 3]) {
      const show = !!ids[i] && ready.has(ids[i])
      if (show && !piles.has(i)) {
        const pile = i ? cushions(.18, [0xc9953c, 0x6a2c4c]) : cushions(.165, [0x3c5a86, 0xd3a65a])
        pile.position.set(i ? -.414 : .414, .535, -.01)
        piles.set(i, pile); body.add(pile)
      }
      const pile = piles.get(i)
      if (pile) pile.visible = show
    }
  }
  let cast: Cast | undefined, previous: Frame | undefined
  let pending = false, failed = false, generation = 0
  let context: WebGL2RenderingContext | undefined
  let marker: T.Mesh | undefined
  // Her face, for whoever turns round.
  const cat = (f: Frame) => { const i = f.ride!.guests.indexOf('cat'); return i < 1 || f.ride!.seat === i + 2 ? undefined : { x: i === 1 ? -.43 : .43, y: 1.14, z: .76 } }
  const ids = ['', '', '', ''] // front right, rear left, rear right, driver
  function clear() {
    generation++
    pending = false
    cast?.dispose()
    cast = context = undefined
    previous = undefined
    ready.clear()
    for (const pile of piles.values()) pile.visible = false
    body.userData.peek = 0
    if (marker) marker.visible = false
  }
  function status(id: string, ok: boolean) { if (ok) ready.add(id); support(); previous?.actorReady?.(id,ok) }
  function error(e: unknown) {
    console.warn('Cadillac companion unavailable', e)
    ids.forEach(id=>{ if (id) status(id,false) })
    failed = true
    clear()
  }
  function draw(gl: WebGL2RenderingContext, view: number[], projection: number[], light: CabinLight = {}) {
    const f = previous
    if (!cast || !f || gl.isContextLost()) return
    if (context && context !== gl) { clear(); update(f); return }
    context = gl
    const eye = places[f.ride!.seat]
    try {
      body.userData.peek = cast.draw(gl,view,projection,{...eye,y:1.125+(f.eye ?? .07)},f.t,!!f.reduced,f.screenTint ?? 0,
        { bend: f.bend, asked: f.glance, watching: f.watching, cat: cat(f), mirror: { dim: light.dim ?? 0, glow: (light.screenL ?? [0,0,0]).map(v=>v*(light.dim ?? 0)) as [number,number,number] } })
    } catch (e) { error(e) }
  }
  function update(f: Frame) {
    let changed = false, any = false
    for (let i=0;i<4;i++) {
      const id = !f.viewer || !f.ride ? '' : i===3 ? f.ride.seat!==1 && f.actor || ''
        : f.ride.seat!==i+2 && (i !== 0 || !f.passenger) ? f.ride.guests[i] : ''
      const name = isProduce(id) ? id : ''
      if (ids[i]!==name) { changed=true; ids[i]=name }
      if (name) any=true
    }
    if (!any) { if (pending || cast) clear(); return }
    if (changed) failed=false
    previous = f
    if (cast) { if (changed) { cast.update(ids,status); for (const id of ready) if (!ids.includes(id)) ready.delete(id); support() } return }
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
