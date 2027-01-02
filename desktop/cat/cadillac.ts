// The four-tailed cat as a passenger in the Cadillac. Car space: metres, +X right, -Z ahead.
import { createCat, readCat, type Cat, type CatData, type V3 } from './cat'
import { createLife } from './life'
import type { Seated } from './rig'
import { TAILS } from './tails'
import { createContact } from '../fox/contact'
import { cabinLight, ease, frontSeat, rearSeat, solids, type CabinLight } from '../fox/cabin'
import { places } from '../cinema/places'
import type { Frame } from '../cinema/stage'

const SIZE = .0085, LOW = 0             // metres per centimetre of cat; her zero is the floor of the car
type Pose = Omit<Seated, 'hands'> & { hands: Seated['hands'] }
type Seat = { at: V3; turn: number; lean: number; spread: number; rise: number; length: number; tilt: number; lead: V3; talk: Pose; film: Pose }
// Measured on the car: the rear cushion ends at z .51 and lies .26 above the floor, the front seat's back is at z .30.
// She sits on the front half with her knees over the edge, a little turned to whoever rides beside her.
const talk: Pose = { hip: [0, 36, -25], recline: 16, bend: 26, feet: [[8, 7, 24], [-10, 7, 26]], toes: 12, knees: .16, hands: [[1, 14.5, 0], [0, 13.5, -1]] }
const film: Pose = { ...talk, hip: [1, 35.5, -29.5], recline: 21, bend: 20 }
// In front there is room for the legs, so she sits against the backrest.
const front: Pose = { ...talk, hip: [0, 34, -40], recline: 23, bend: 25, feet: [[9, 7, 24], [-8, 7, 27]] }
const back: Pose = { ...front, hip: [0, 33.5, -42], recline: 25, bend: 20 }
const seats: Record<number, Seat> = {
  2: { at: [.37, .32, -.42], turn: -.30, lean: -.42, spread: .80, rise: .40, length: 96, tilt: .45, lead: [-.25, 1, -.15], talk: front, film: back },
  3: { at: [-.455, .32, .555], turn: .62, lean: .60, spread: .80, rise: .34, length: 104, tilt: .34, lead: [.50, 1, -.25], talk, film },
  4: { at: [.455, .32, .555], turn: -.62, lean: -.60, spread: .80, rise: .34, length: 104, tilt: .34, lead: [-.50, 1, -.25], talk, film },
}
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
function posed(a: Pose, b: Pose, t: number): Seated {
  const n = (x: number, y: number) => x + (y - x) * t
  return { hip: mix(a.hip, b.hip, t), recline: n(a.recline, b.recline), bend: n(a.bend, b.bend), toes: n(a.toes, b.toes), knees: n(a.knees, b.knees),
    feet: [mix(a.feet[0], b.feet[0], t), mix(a.feet[1], b.feet[1], t)], hands: [mix(a.hands[0], b.hands[0], t), mix(a.hands[1], b.hands[1], t)] }
}
export type Loader = (name: 'cat.bin') => Promise<ArrayBuffer>
export async function cadillacCat(load: Loader, random: () => number = Math.random) {
  const data: CatData = await readCat(await load('cat.bin'))
  let cat: Cat | undefined, contact: ReturnType<typeof createContact> | undefined, gl: WebGL2RenderingContext | undefined, gone = false, settled = 0
  let place = 3, last = -1, film = 0, gust = 0, bend = 0, glance = 0, hello = 0, seen = 0, until = 0, peek = 0, goal: V3 = [0, 1.2, 1.2], joy = 0
  let again: (() => void) | undefined
  const life = createLife(random), matrix = new Float32Array(16)
  // Pictures that come too slowly cost her some hair, never the film its flow.
  let share = 1, slow = 0, stamp = 0
  const pace = () => {
    const now = performance.now(), gap = now - stamp; stamp = now
    if (gap > 150 || gap < 1) return
    slow = gap > 23 ? slow + 1 : Math.max(0, slow - .5)
    if (slow > 30 && share > .2) { share = Math.max(.2, share * .75); slow = 0 }
  }
  const state = { eco: false, still: false, t: 0, eye: [0, 1.195, 1.265] as V3, face: [-.4, 1.2, .7] as V3, film: 0, next: false }
  const angle = (s: Seat) => Math.PI - s.turn
  const toCar = (p: V3, s: Seat): V3 => { const a = angle(s), c = Math.cos(a), n = Math.sin(a); return [s.at[0] + SIZE * (p[0] * c + p[2] * n), s.at[1] + SIZE * (p[1] - LOW), s.at[2] + SIZE * (p[2] * c - p[0] * n)] }
  const toCat = (p: V3, s: Seat): V3 => { const a = angle(s), c = Math.cos(a), n = Math.sin(a), x = (p[0] - s.at[0]) / SIZE, z = (p[2] - s.at[2]) / SIZE; return [x * c - z * n, (p[1] - s.at[1]) / SIZE + LOW, x * n + z * c] }
  function set(s: Seat) {
    const a = angle(s), c = Math.cos(a) * SIZE, n = Math.sin(a) * SIZE
    matrix.set([c, 0, -n, 0, 0, SIZE, 0, 0, n, 0, c, 0, s.at[0], s.at[1] - LOW * SIZE, s.at[2], 1])
    contact!.lay(s.at[2] < .5 ? frontSeat : rearSeat, s.at[0], .30)
    cat!.tails.configure({
      length: s.length, rise: s.rise, lead: s.lead, tilt: s.tilt, sag: .10, lean: s.lean, spread: s.spread,
      fields: [
        p => solids(toCar(p, s)) / SIZE,
        // Her own back and head.
        p => { const b = cat!.rig.at[cat!.rig.id.spine02], k = cat!.rig.at[cat!.rig.id.head]; return Math.min(Math.hypot(p[0] - b[0], (p[1] - b[1]) * .45, p[2] - b[2] - 4) - 13, Math.hypot(p[0] - k[0], p[1] - k[1] - 8, p[2] - k[2]) - 14) },
        // Room for the visitor's head and shoulders.
        p => { const q = toCar(p, s), e = state.eye; return (Math.hypot(q[0] - e[0], (q[1] - e[1] + .12) * .8, q[2] - e[2]) - .42) / SIZE },
        // And for the film: a flat pyramid from the eye to the screen.
        p => {
          if (state.film < .05) return 99
          const q = toCar(p, s), e = state.eye, d = e[2] - q[2]
          return d < .12 ? 99 : Math.max(Math.abs(q[0] - e[0]) - .56 * d * state.film, Math.abs(q[1] - e[1] - .13 * d) - .36 * d) * .87 / SIZE
        },
        // The tails part for the line between the visitor and her face.
        p => {
          const q = toCar(p, s), e = state.eye, h = state.face, d = [h[0] - e[0], h[1] - e[1], h[2] - e[2]]
          const t = Math.max(.12, Math.min(.9, ((q[0] - e[0]) * d[0] + (q[1] - e[1]) * d[1] + (q[2] - e[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)))
          return (Math.hypot(q[0] - e[0] - d[0] * t, q[1] - e[1] - d[1] * t, q[2] - e[2] - d[2] * t) - .05 - .13 * t) / SIZE
        },
        // And for whoever sits beside her.
        p => state.next ? (Math.sign(s.at[0]) * toCar(p, s)[0] - (s.at[2] > .5 ? .24 : -.06)) / SIZE : 99,
      ],
    })
  }
  const api = {
    get ready() { return !!cat }, get cat() { return cat }, get share() { return share }, matrix, state,
    update(f: Frame, where: number) {
      const s = seats[where], t = f.t
      if (!s) return
      again = () => api.update(f, where)
      const dt = last < 0 || t < last || t - last > 1 ? 1 / 60 : t - last
      last = t
      const moved = where !== place || !settled, ride = f.ride, view = places[ride?.seat ?? 0]
      place = where; state.eco = f.eco; state.t = t; state.still = f.reduced
      state.eye = [view.x, 1.125 + (f.eye ?? .07), view.z]
      film += ((f.watching ? 1 : 0) - film) * (1 - Math.exp(-dt * 2.2)); state.film = film
      state.next = where === 2 ? ride?.seat !== 1 : true
      if (!cat) return
      if (moved) { set(s); settled = 1; seen = t; until = 0 }
      // Whom she watches: you at first, later the road, the two in front, and with a film on mostly the film.
      if (glance !== f.glance || hello !== f.hello) { if (hello !== f.hello) { life.wink(); joy = 1 } else life.slowBlink(); glance = f.glance; hello = f.hello; goal = state.eye; until = t + 3.2 }
      if (t - seen < 12 && !f.watching) { goal = state.eye; until = seen + 12 }
      else if (t >= until || until > t + 20) {
        const r = random(), ahead: V3 = [0, 1.45, -5], left: V3 = [-.41, 1.02, -.15], right: V3 = [.41, 1.02, -.15]
        goal = f.watching ? r < .84 ? ahead : state.eye : r < .46 ? state.eye : r < .66 ? ahead : r < .83 ? left : right
        until = t + 2.6 + 4.5 * random()
      }
      // Somebody in front peeks round the seat: she looks back, and likes it.
      if (f.peek && f.peek !== peek) { goal = [f.peek * .27, 1.0, .1]; until = t + 4; joy = Math.max(joy, .45) }
      peek = f.peek ?? 0
      joy *= Math.exp(-dt * .5)
      const m = life.update(f.reduced ? 1 / 60 : dt, cat, toCat(goal, s), .8 * joy, false, f.reduced, 1.32, true)
      m.seat = posed(s.talk, s.film, ease(0, 1, film))
      // She leans towards the company. A film lets her sink back.
      m.lean += 4 * (1 - .8 * film)
      cat.mood = m
      gust += (Math.sin(t * .9) * .5 + Math.sin(t * 2.3 + 1) * .3 - gust) * Math.min(1, dt * 2)
      const turnRate = (f.bend - bend) / Math.max(dt, .004), air = f.reduced ? 0 : 1; bend = f.bend
      const a = angle(s), cs = Math.cos(a), sn = Math.sin(a), push = (x: number, y: number, z: number): V3 => [x * cs - z * sn, y, x * sn + z * cs]
      const wind = push(.05 * gust, .01, .16 * (1 + .6 * gust)); for (let i = 0; i < 3; i++) cat.wind[i] = wind[i] * air
      cat.tails.configure({ spread: s.spread * (1 - .22 * film) + .10 * life.joy, lean: s.lean * (1 + .15 * film) })
      cat.update(f.reduced ? 1 / 60 : Math.min(dt, .05), {
        energy: f.reduced ? 0 : .8 - .35 * film, lively: f.reduced ? 0 : 1 - .3 * film,
        force: push((f.bend * -700 + Math.max(-4, Math.min(4, turnRate)) * -350) * air, 160 * gust * air, (420 + 300 * gust) * air),
      })
      state.face = toCar(cat.rig.point('head', [0, 148, 8]), s)
      const R = cat.rig, W = (k: string) => R.at[R.id[k]]
      contact!.feel([
        [W('root'), W('spine01'), 11], [W('upperleg01.L'), W('lowerleg01.L'), 6.5], [W('upperleg01.R'), W('lowerleg01.R'), 6.5],
      ], cat.tails.distance, p => toCat(p, s))
    },
    draw(context: WebGL2RenderingContext, view: ArrayLike<number>, projection: ArrayLike<number>, light: CabinLight, glow?: V3) {
      if (gone) return
      if (gl !== context) {
        cat?.dispose(); contact?.dispose(); gl = context
        contact = createContact(gl, solids, SIZE); cat = createCat(gl, data, { random, plain: true, coat: .38, plume: 8000, mane: 68 }); settled = 0
        again?.()
      }
      // The film and the car go on while the graphics card prepares her.
      if (!cat || !settled || !cat.compiled) return
      // Out of sight, body and tails: nothing to draw.
      const side = 1 / projection[0], tall = 1 / projection[5], seen = (p: V3, r: number) => {
        const q = [0, 1, 2].map(i => view[i] * p[0] + view[4 + i] * p[1] + view[8 + i] * p[2] + view[12 + i])
        return Math.abs(q[0]) + q[2] * side < r * Math.hypot(1, side) && Math.abs(q[1]) + q[2] * tall < r * Math.hypot(1, tall)
      }
      const s = seats[place], R = cat.rig, visible = ['head', 'spine01', 'root', 'lowerleg01.L', 'lowerleg01.R'].some(k => seen(toCar(R.at[R.id[k]], s), .27))
        || Array.from({ length: TAILS * 4 }, (_, i) => cat!.tails.node(i >> 2, 5 + 4 * (i & 3))).some(p => seen(toCar(p, s), .16))
      if (!visible) return
      if (!state.still) pace()
      const lit = cabinLight(light), k = lit.keyDir
      const lamp = [0, 1, 2].map(i => view[i * 4] * k[0] + view[i * 4 + 1] * k[1] + view[i * 4 + 2] * k[2]) as V3
      if (glow) cat.look.glowColor = glow
      const at = seats[place].at, far = Math.hypot(state.eye[0] - at[0], state.eye[2] - at[2]), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight
      // Hairs that would be thinner than a pixel are not sent at all.
      const fine = Math.max(.35, Math.min(1, .00075 * projection[5] * h * .5 / Math.max(.35, far))) * (state.eco ? .4 : share)
      contact!.draw(view, projection)
      cat.draw(view, projection, matrix, lamp, lit, [w, h], { coat: fine, tails: fine, mane: fine }, state.t)
    },
    dispose() { gone = true; cat?.dispose(); contact?.dispose(); cat = contact = undefined },
  }
  return api
}
export type CadillacCat = Awaited<ReturnType<typeof cadillacCat>>
