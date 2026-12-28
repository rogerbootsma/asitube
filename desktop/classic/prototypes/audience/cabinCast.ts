import { Guest } from './acting'
import { Limbs } from './arms'
import { openPack, openShape, picture, type Member, type Script } from './cast'
import { poseWriter, writeRig } from './pose'
import { POSE, RIG } from './skin'
import { cabinDraw, type SeaLight } from './cabinDraw'

type Load = (path: string) => Promise<ArrayBuffer>
type Point = { x: number; y: number; z: number }
type Pack = ReturnType<typeof openPack>
type Painter = ReturnType<typeof cabinDraw>
const film = { x: 0, y: 1.65, z: -4 }

function actor(script: Script, member: Member, seat: number, floating = false) {
  // Start at the leather cushion, clear the seat back and face the windshield.
  const back = seat !== 0, seed = Number(member.code) * 31 + seat
  const scale = floating ? Math.min(.82, .72/member.size[0], .68/member.size[2]) : Math.min(back ? .625 : .67, .542 / member.size[0], .485 / member.size[2])
  const x = floating ? 0 : back ? seat === 1 ? -.357 : .357 : .414
  const y = floating ? 0 : back ? .55 : .52, z = floating ? 0 : (back ? 1.05 : .112) - member.size[2] * scale * .49
  const guest = new Guest(member.code, { x, y: y - member.low * scale, z }, scale, seed)
  const limbs = new Limbs(guest, member, [x, y - .432, z + .175 + member.size[2] * scale * .47],
    { popcorn: false, drink: false }, seed + 1)
  guest.extra = limbs.think
  const s = { guest, member, seed: seed % 101 / 101, hue: [1] }
  const poses = new Float32Array(POSE * 4), write = poseWriter(script, poses)
  let last: number | undefined
  return (time: number, reduced: boolean, eye: Point, target = film) => {
    if (last == null || (!reduced && time !== last)) {
      const dt = last == null ? 1/30 : Math.max(0, Math.min(.09, time - last))
      guest.step(dt, target, eye, .45, !reduced)
      write(0,s)
      limbs.move(dt,poses,0)
    }
    last = time
    return poses
  }
}

async function decode(pack: Pack, member: Member, detail?: Pack) {
  const script = pack.head.script!, id = member.code, level = detail ? 0 : 2
  const steps = script.steps[level]
  const shape = await openShape(detail ? detail.read('near') : pack.read(id+'-far'),
    member.levels[level], steps, script.morphs.length)
  const images: ImageBitmap[] = []
  function dispose() {
    images.splice(0).forEach(b=>b.close())
    shape.geometry.dispose()
    shape.moves.dispose()
  }
  try {
    for (const data of [detail ? detail.read('skin') : pack.read(id+'-skin'), pack.read(id+'-arms'),
      pack.read('lids'), detail ? detail.read('form') : pack.read(id+'-form')]) images.push(await picture(data))
    const rigs = new Float32Array(RIG*4)
    writeRig(rigs,member,0)
    return {dispose, upload: (p: Painter)=>p.upload(shape,images,rigs,member.cell,1/steps[0])}
  } catch(e) { dispose(); throw e }
}

export function cabinCast(load: Load) {
  type Rider = {
    seat: number
    reseat?: (seat: number) => ReturnType<typeof actor>
    animate?: ReturnType<typeof actor>
    model?: Awaited<ReturnType<typeof decode>>
    gpu?: ReturnType<Painter['upload']>
  }
  const riders = new Map<string,Rider>()
  let base: Promise<Pack> | undefined, painter: Painter | undefined
  function remove(id: string, r: Rider) {
    riders.delete(id)
    r.model?.dispose()
    r.gpu?.dispose()
  }
  async function prepare(id: string, r: Rider) {
    const code = id.slice('produce:'.length)
    const pack = await (base ??= load('base.bin').then(openPack).catch(e=>{base=undefined;throw e}))
    const script = pack.head.script!, member = script.cast.find(m=>m.code===code)
    if (!member) throw Error('Unknown companion')
    if (riders.get(id)!==r) return
    let model
    try {
      const detail = openPack(await load('detail/'+code+'.bin'))
      if (riders.get(id)!==r) return
      model = await decode(pack, member, detail)
    } catch {
      if (riders.get(id)===r) model = await decode(pack, member)
    }
    if (!model) return
    if (riders.get(id)!==r) return model.dispose()
    r.model = model
    r.reseat = seat => actor(script,member,seat)
    r.animate = r.reseat(r.seat)
  }
  function update(ids: string[], ready: (id:string, ok:boolean)=>void) {
    // A seat swap only changes the pose. Keep its loaded geometry and textures.
    for (const [id,r] of riders) {
      const seat = ids.indexOf(id)
      if (seat < 0) remove(id,r)
      else if (seat !== r.seat) {
        r.seat = seat
        r.animate = r.reseat?.(seat)
      }
    }
    ids.forEach((id,seat)=>{
      if (!id || riders.has(id)) return
      const r: Rider = {seat}
      riders.set(id,r)
      prepare(id,r).then(()=>{ if(riders.get(id)===r) ready(id,true) },
        ()=>{ if(riders.get(id)===r) ready(id,false) })
    })
  }
  function draw(gl: WebGL2RenderingContext, view: number[], projection: number[], eye: Point,
    time: number, reduced: boolean, tint: number) {
    let started = false
    try {
      for (const r of riders.values()) {
        if (!r.animate) continue
        painter ??= cabinDraw(gl)
        if (!started) {
          painter.begin(view,projection,[eye.x,eye.y,eye.z],tint)
          started = true
        }
        if (r.model) {
          r.gpu = r.model.upload(painter)
          r.model.dispose()
          r.model = undefined
        }
        r.gpu!.draw(r.animate(time,reduced,eye))
      }
    } finally {
      gl.bindVertexArray(null)
      gl.activeTexture(gl.TEXTURE0)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,1)
    }
  }
  function dispose() {
    for (const [id,r] of riders) remove(id,r)
    painter?.dispose()
    painter = undefined
    base = undefined
  }
  return {update,draw,dispose}
}

// One shared base pack and one shader for all of a Sea visit's selected riders.
// Only the chosen characters acquire detailed geometry, a skin and GPU buffers.
export function seaCast(load: Load) {
  let base: Promise<Pack> | undefined, painter: Painter | undefined, closed = false
  async function pick(id: string) {
    const code = id.slice('produce:'.length)
    const pack = await (base ??= load('base.bin').then(openPack).catch(e=>{base=undefined;throw e}))
    const script = pack.head.script!, member = script.cast.find(m=>m.code === code)
    if (!member || closed) throw Error('Unavailable companion')
    let model: Awaited<ReturnType<typeof decode>> | undefined
    try {
      const detail = openPack(await load('detail/'+code+'.bin'))
      if (!closed) model = await decode(pack, member, detail)
    } catch (e) {
      if (closed) throw e
      model = await decode(pack, member)
    }
    if (!model || closed) { model?.dispose(); throw Error('Sea closed') }
    const animate = actor(script, member, 0, true)
    let gpu: ReturnType<Painter['upload']> | undefined
    return {
      draw(gl: WebGL2RenderingContext, world: number[], vp: number[] | Float32Array, eye: number[], light: SeaLight,
        time: number, yaw: number, pitch: number) {
        painter ??= cabinDraw(gl, true)
        painter.begin(world, vp, eye, 0, light)
        if (model) {
          gpu = model.upload(painter)
          model.dispose()
          model = undefined
        }
        // The rig looks down local -Z. Follow the same moving target as the animals.
        const target = { x: -4*Math.sin(yaw), y: .5-4*Math.tan(pitch), z: -4*Math.cos(yaw) }
        gpu!.draw(animate(time, false, target, target))
      },
      dispose() { model?.dispose(); gpu?.dispose() }
    }
  }
  return {pick, dispose() {closed = true; painter?.dispose(); base = undefined}}
}
