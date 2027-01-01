import { Guest } from './acting'
import { Limbs } from './arms'
import { openPack, openShape, picture, type Member, type Script } from './cast'
import { poseWriter, writeRig } from './pose'
import { POSE, RIG } from './skin'
import { cabinDraw, type SeaLight } from './cabinDraw'
import { createMirror } from '../../../fox/mirror'

type Load = (path: string) => Promise<ArrayBuffer>
type Point = { x: number; y: number; z: number }
type Pack = ReturnType<typeof openPack>
type Painter = ReturnType<typeof cabinDraw>
const film = { x: 0, y: 1.65, z: -4 }

// Seats: 0 front passenger, 1 rear left, 2 rear right, 3 driver.
// `turned` 0 to 1 while somebody in front turns round to `at`, and `cheer` once when he sees it.
export type Drive = { bend: number; glance: number; at?: Point; cheer?: boolean; mirror?: { dim: number; glow: [number, number, number] } }
const glide = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
// In front they sit on cushions. Otherwise the headrests hide them, and a driver this size sees nothing but the dashboard.
export const booster = (seat: number) => seat === 3 ? .18 : seat === 0 ? .165 : 0
function actor(script: Script, member: Member, seat: number, floating = false) {
  // Start at the leather cushion, clear the seat back and face the windshield.
  const back = seat === 1 || seat === 2, seed = Number(member.code) * 31 + seat, driver = seat === 3 && !floating
  const scale = floating ? Math.min(.82, .72/member.size[0], .68/member.size[2])
    : back ? Math.min(.625, .542 / member.size[0], .485 / member.size[2]) : Math.min(.63, .60 / member.size[0], (driver ? .41 : .50) / member.size[2])
  const x = floating ? 0 : back ? seat === 1 ? -.357 : .357 : driver ? -.414 : .414
  const y = floating ? 0 : back ? .55 : .53 + booster(seat), z = floating ? 0 : (back ? 1.05 : .185) - member.size[2] * scale * .49
  const guest = new Guest(member.code, { x, y: y - member.low * scale, z }, scale, seed)
  const limbs = new Limbs(guest, member, [x, y - .432, z + .175 + member.size[2] * scale * .47],
    { popcorn: false, drink: false, lap: !floating && !back }, seed + 1)
  guest.extra = limbs.think
  const s = { guest, member, seed: seed % 101 / 101, hue: [1] }
  const poses = new Float32Array(POSE * 4), write = poseWriter(script, poses)
  let last: number | undefined, wheel = 0
  // Hands at ten and two, and along with the wheel.
  if (driver) limbs.grasp = side => {
    const a = -side * .96 + wheel, r = .200, up = Math.cos(a) * r
    return { at: [-.4205 + Math.sin(a) * r, .891 + up * .936, -.292 - up * .352], fingers: [-side * .34, .46, -.80], back: [-side * .42, .72, .50] }
  }
  const head = member.eyeAt.slice(0, member.eyes.length).reduce((t, p) => [t[0] + p[0], t[1] + p[1], t[2] + p[2]], [0, 0, 0]).map(v => v / member.eyes.length)
  const move = (time: number, reduced: boolean, eye: Point, target = film, drive?: Drive) => {
    if (last == null || (!reduced && time !== last) || drive?.glance) {
      const dt = last == null ? 1/30 : Math.max(0, Math.min(.09, time - last)), look = guest.look, turned = drive?.glance ?? 0
      wheel = -.31 * (drive?.bend ?? 0)
      // A driver watches the road and finds you in the mirror. Asked for a glance he turns round on his cushions, towards the middle.
      const you = driver && turned < .05 ? { x: 0, y: 1.19, z: -.416 } : eye
      // Turning round: the body does most of it, and head and eyes find the rest by themselves. He leans to the gap between the seats.
      const side = Math.sign(x), at = drive?.at ?? eye, px = x - side * (drive?.at ? .21 : .10) * turned, all = Math.atan2(-(at.x - px), -(at.z - z)), round = (all * side < 0 ? all + side * 2 * Math.PI : all) - side * .5, twist = turned * round
      let goal = target
      if (turned > .05) { const dx = at.x - px, dz = at.z - z, c = Math.cos(twist), n = Math.sin(twist); goal = { x: x + dx * c - dz * n, y: at.y, z: z + dx * n + dz * c } }
      if (drive?.cheer) guest.feel(at === eye ? 'giggle' : 'wink', .9)
      guest.step(dt, goal, turned > .05 ? goal : you, .45, !reduced)
      look.body += twist; guest.at.x = px
      write(0,s)
      const hold = limbs.grasp
      // One hand holds the edge of the seat, the other stays behind it.
      if (turned > .35) limbs.grasp = hand => hand === -side ? { at: [side * .17, .90, .25], fingers: [side * .55, .1, .82], back: [-side * .82, .1, .55] } : { at: [px + side * .27, .76, .12], fingers: [0, -.5, .86], back: [0, .86, .5] }
      limbs.move(dt,poses,0)
      limbs.grasp = hold; look.body -= twist; guest.at.x = x
    }
    last = time
    return poses
  }
  // Where the eyes are in the car, for the mirror.
  return Object.assign(move, { face: (): [number, number, number] => [x + head[0] * scale, y + head[1] * scale + Math.max(0, guest.v.Hop), z - head[2] * scale - .02] })
}

// Lids, iris, veins and skin grain: the same pictures for everybody, decoded once.
async function commons(pack: Pack) {
  const images: ImageBitmap[] = []
  try {
    for (const name of ['lids', 'iris', 'veins']) images.push(await picture(pack.read(name)))
    const grain = await picture(pack.read('grain'))
    try { for (let i = 0; i < 4; i++) images.push(await createImageBitmap(grain, i * 512, 0, 512, 512)) } finally { grain.close() }
    return images
  } catch (e) { images.forEach(b => b.close()); throw e }
}
// Kept until the first picture is drawn, then they live on the graphics card.
function pantry() {
  let waiting: Promise<void> | undefined, images: ImageBitmap[] = [], closed = false
  return {
    fill: (pack: Pack) => waiting ??= commons(pack).then(next => { if (closed) next.forEach(b => b.close()); else images = next }).catch(e => { waiting = undefined; throw e }),
    serve: (gl: WebGL2RenderingContext, sea: boolean, tones: number[][][]) => { const p = cabinDraw(gl, sea, tones, images); images.forEach(b => b.close()); images = []; return p },
    close() { closed = true; images.forEach(b => b.close()); images = [] },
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
      detail ? detail.read('form') : pack.read(id+'-form')]) images.push(await picture(data))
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
  let base: Promise<Pack> | undefined, painter: Painter | undefined, mirror: ReturnType<typeof createMirror> | undefined
  const shelf = pantry()
  let tones: number[][][] = [], asked = 0, start = -10, next = 0, turn = 3, peek = { seat: 3, start: -10, cheered: 0 }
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
    tones = script.palette
    await shelf.fill(pack)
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
    time: number, reduced: boolean, tint: number, drive?: Pick<Drive, 'bend' | 'mirror'> & { asked: number; watching?: boolean; cat?: Point }) {
    if (drive && drive.asked !== asked) { asked = drive.asked; start = time }
    const age = time - start, glance = reduced ? 0 : glide(0, .8, age) * (1 - glide(2.6, 3.5, age))
    // Every now and then one of the two in front turns round, to see how you are doing. And the cat.
    if (!next || next > time + 200) next = time + 9
    if (time > next && age > 6) {
      const front = [...riders.values()].filter(r => r.animate && (r.seat === 3 || r.seat === 0)).map(r => r.seat)
      turn = front.find(seat => seat !== turn) ?? front[0] ?? turn
      if (front.length && eye.z > .5 && !reduced) peek = { seat: turn, start: time, cheered: 0 }
      next = time + (drive?.watching ? 50 + 60 * Math.random() : 15 + 16 * Math.random())
    }
    const since = time - peek.start, cat = drive?.cat, long = cat ? 4.7 : 3, peeking = reduced ? 0 : glide(0, .9, since) * (1 - glide(long - .9, long, since)), at = cat && since > 2.3 ? cat : eye
    const cheer = peeking > .9 && (!peek.cheered || peek.cheered === 1 && at === cat) && !!++peek.cheered
    let started = false, driver: Rider | undefined
    try {
      for (const r of riders.values()) {
        if (!r.animate) continue
        painter ??= shelf.serve(gl, false, tones)
        if (!started) {
          painter.begin(view,projection,[eye.x,eye.y,eye.z],tint)
          started = true
        }
        if (r.model) {
          r.gpu = r.model.upload(painter)
          r.model.dispose()
          r.model = undefined
        }
        const mine = peeking > 0 && r.seat === peek.seat
        r.gpu!.draw(r.animate(time,reduced,eye,undefined,{bend: drive?.bend ?? 0, glance: Math.max(r.seat === 3 || r.seat === 0 ? glance : 0, mine ? peeking : 0), at: mine ? at : undefined, cheer: mine && cheer}))
        if (r.seat === 3) driver = r
      }
      // His eye in the rear-view mirror.
      if (driver?.gpu && drive?.mirror) {
        mirror ??= createMirror(gl)
        const me = driver, face = me.animate!.face()
        mirror.draw(face, (v, p) => { painter!.begin(v, p, [0, 1.2, -.7], tint); me.gpu!.draw(me.animate!(time, true, eye, undefined, {bend: drive.bend, glance: 0})) },
          view, projection, drive.mirror.dim, drive.mirror.glow)
      }
    } finally {
      gl.bindVertexArray(null)
      gl.activeTexture(gl.TEXTURE0)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,1)
    }
    // Which side somebody is looking round from: -1 driver, 1 passenger.
    return peeking > .2 ? peek.seat === 3 ? -1 : 1 : 0
  }
  function dispose() {
    for (const [id,r] of riders) remove(id,r)
    painter?.dispose()
    mirror?.dispose()
    painter = mirror = undefined
    base = undefined
    shelf.close()
  }
  return {update,draw,dispose}
}

// One shared base pack and one shader for all of a Sea visit's selected riders.
// Only the chosen characters acquire detailed geometry, a skin and GPU buffers.
export function seaCast(load: Load) {
  let base: Promise<Pack> | undefined, painter: Painter | undefined, closed = false, tones: number[][][] = []
  const shelf = pantry()
  async function pick(id: string) {
    const code = id.slice('produce:'.length)
    const pack = await (base ??= load('base.bin').then(openPack).catch(e=>{base=undefined;throw e}))
    const script = pack.head.script!, member = script.cast.find(m=>m.code === code)
    if (!member || closed) throw Error('Unavailable companion')
    tones = script.palette
    await shelf.fill(pack)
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
        painter ??= shelf.serve(gl, true, tones)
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
  return {pick, dispose() {closed = true; painter?.dispose(); shelf.close(); base = undefined}}
}
