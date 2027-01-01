// The fox as chauffeur or passenger in the Cadillac. Car space: metres, +X right, -Z ahead.
import { createFox, readFox, readCoat, calm, darts, type Fox, type FoxData, type Light, type V3 } from './fox'
import { createMirror, glass } from './mirror'
import { createContact } from './contact'
import { animalLife } from '../cinema/avatars/life'
import { places } from '../cinema/places'
import type { Frame } from '../cinema/stage'

export type CabinLight = {
  solar?: V3; solarColor?: V3; cabin?: V3; dim?: number; screenL?: V3; screenR?: V3; screenDir?: V3; rightDir?: V3
  rim?: { intensity: number; saturation: number } | null
}
const SIZE = .0118, ease = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const box = (p: V3, c: V3, h: V3, r: number) => {
  const q = [0, 1, 2].map(i => Math.abs(p[i] - c[i]) - h[i] + r)
  return Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(q[0], q[1], q[2]), 0) - r
}
// Measured on the car: cushions, backrests with headrests, doors.
const solids = (p: V3) => Math.min(
  box(p, [0, .47, -.13], [.72, .10, .29], .05), box([p[0], p[1], p[2] - .16 * (p[1] - .8)], [0, .80, .29], [.71, .29, .085], .06),
  box(p, [0, .47, .79], [.70, .11, .28], .05), box([p[0], p[1], p[2] - .2 * (p[1] - .8)], [0, .78, 1.20], [.70, .26, .09], .06),
  box([Math.abs(p[0]), p[1], p[2]], [.95, .55, .2], [.13, .42, 1.3], .05))

type Seat = { at: V3; lean: number; spread: number; rise: number; length: number; tilt: number; back: number; out: number; pose: 'drive' | 'sit' }
const seats: Record<number, Seat> = {
  1: { at: [-.414, .565, .045], lean: .52, spread: 1.0, rise: .45, length: 92, tilt: .50, back: .10, out: .14, pose: 'drive' },
  // Far enough back to keep her ears clear of the sun visor.
  2: { at: [.414, .565, .085], lean: -.52, spread: 1.0, rise: .45, length: 92, tilt: .50, back: .10, out: -.14, pose: 'sit' },
  3: { at: [-.43, .565, .95], lean: 1.0, spread: .82, rise: .42, length: 84, tilt: .80, back: .22, out: .62, pose: 'sit' },
  4: { at: [.43, .565, .95], lean: -1.0, spread: .82, rise: .42, length: 84, tilt: .80, back: .22, out: -.62, pose: 'sit' },
}
// Where her tails rest during a film: up along the backrest, over its top, down behind it.
// place: -1 to 1 across the seat. Every second tail lies on top of the others.
const drape = (seat: Seat) => (place: number, layer: number): V3[] => {
  const x = seat.at[0], out = Math.sign(x), front = seat.at[2] < .5, up = front ? 0 : .87, low = front ? 0 : -.05, over = layer * .05, far = place * out
  // The two on the inside stay beside her and hang from the edge of the cushion. Over the seat they would hide the road and the mirror.
  if (far < -.6) {
    const k = x - out * (far < -.9 ? .25 : .17), z = front ? 0 : .88, rise = far < -.9 ? 0 : .06
    return [[k, .66 + rise, .02 + z], [k - out * .02, .635 + rise, -.16 + z], [k, .63 + rise, -.34 + z], [k + out * .03, .53 + rise, -.46 + z], [k + out * .06, .37 + rise, -.48 + z], [k + out * .16, .32 + rise, -.49 + z], [k + out * .40, .32 + rise, -.49 + z]]
  }
  // The outer ones slide over the shoulder of the seat and hang lower. Below it every tail goes its own way.
  const side = ease(.7, 1, far), own = Math.sin(place * 11 + 1), y = low - .09 * side, a = x + out * (.075 + .235 * far)
  return [
    [x + place * .17, .93 + y, .175 + up], [x + (a - x) * .8, 1.09 + y + over * .5, .255 + up], [a, 1.137 + y + over, .345 + up],
    [a, 1.08 + y + over * .5, .470 + up + over], [a + .015 * own, .88 + low, .470 + up + over], [a + .05 * own, .64 + low, .425 + up + over], [a + .09 * own, .50 + low, .47 + up + over],
  ]
}
// A line over cushion and backrest, for her shadow: [height, depth].
const frontSeat: [number, number][] = [[.50, -.43], [.57, -.40], [.57, .14], [.60, .17], [.80, .205], [1.05, .245], [1.09, .28], [1.09, .38]]
const rearSeat: [number, number][] = [[.50, .50], [.58, .53], [.58, 1.05], [.61, 1.075], [.78, 1.11], [.99, 1.155], [1.035, 1.19], [1.035, 1.29]]
// From the site's light values to a small studio light around the fox.
export function cabinLight(l: CabinLight, tint?: V3): Light {
  const dim = l.dim ?? 0, sun = l.solarColor ?? [0, 0, 0], power = Math.max(...sun), night = l.cabin && l.cabin[2] > 0 ? 1 : 0
  const keep = 1 - .55 * dim, base = .76 * keep, seen = !!l.solar && power > .02, strong = seen ? ease(.45, 1.15, power) : 0
  // A strong sun is the main light. A weak or distant one draws a warm edge
  // around her, while the soft light of the cabin models the fur.
  const soft: V3 = [-.45, .80, .40], dir = [0, 1, 2].map(i => soft[i] * (1 - strong) + (l.solar?.[i] ?? 0) * strong) as V3, n = Math.hypot(...dir) || 1
  const mild: V3 = night ? [.86, .91, .98] : [1, .97, .92], cool: V3 = [.20, .27, .38], warm = seen ? 1 - strong : 0
  return {
    keyDir: [dir[0] / n, dir[1] / n, dir[2] / n], keyColor: [0, 1, 2].map(i => mild[i] * base * (1 - .45 * strong - .16 * warm) + sun[i] * (.25 + .6 * strong)) as V3,
    // Light vinyl and leather throw a warm glow up into her coat.
    skyColor: [.35 * keep, .40 * keep, .50 * keep], groundColor: [.30 * keep, .245 * keep, .215 * keep],
    backDir: seen ? l.solar! : [.35, .25, -.9], backColor: [0, 1, 2].map(i => cool[i] * keep * (1 - .6 * warm) + sun[i] * 1.4 * warm) as V3,
    screenL: (l.screenL ?? [0, 0, 0]).map(v => v * dim * .9) as V3, screenR: (l.screenR ?? [0, 0, 0]).map(v => v * dim * .9) as V3,
    screenDir: l.screenDir ?? [0, 0, -1], rightDir: l.rightDir ?? [1, 0, 0], upDir: [0, 1, 0],
  }
}

export type Loader = (name: 'fox.bin' | 'fox-coat.bin') => Promise<ArrayBuffer>
export async function cadillacFox(load: Loader, random: () => number = Math.random) {
  const data: FoxData = await readFox(await load('fox.bin'))
  let mirror: ReturnType<typeof createMirror> | undefined, contact: ReturnType<typeof createContact> | undefined
  let fox: Fox | undefined, gl: WebGL2RenderingContext | undefined, gone = false, detail: Uint8Array[] | undefined, asked = false
  let place = 1, settled = 0, last = -1, film = 0, rest = 0, quiet = 0, near = 0, look = 0, glance = 0, start = -10, bend = 0, gust = 0, hello = 0, flare = 0
  const life = animalLife(random), matrix = new Float32Array(16)
  let again: (() => void) | undefined
  // Pictures that come too slowly cost her some hair, never the film its flow.
  let share = 1, slow = 0, stamp = 0
  const pace = () => {
    const now = performance.now(), gap = now - stamp; stamp = now
    if (gap > 150 || gap < 1) return
    slow = gap > 23 ? slow + 1 : Math.max(0, slow - .5)
    if (slow > 45 && share > .3) { share = Math.max(.3, share * .8); slow = 0 }
  }
  const state = { eco: false, still: false, t: 0, eye: [0, 1.195, 1.265] as V3, face: [-.41, 1.2, -.2] as V3, film: 0, near: 0, next: false, beside: 0 }
  const toCar = (p: V3, at: V3): V3 => [at[0] - p[0] * SIZE, at[1] + p[1] * SIZE, at[2] - p[2] * SIZE]
  const toFox = (p: V3, at: V3): V3 => [(at[0] - p[0]) / SIZE, (p[1] - at[1]) / SIZE, (at[2] - p[2]) / SIZE]
  function set(seat: Seat) {
    matrix.set([-SIZE, 0, 0, 0, 0, SIZE, 0, 0, 0, 0, -SIZE, 0, seat.at[0], seat.at[1], seat.at[2], 1])
    contact!.lay(seat.at[2] < .5 ? frontSeat : rearSeat, seat.at[0], .30)
    fox!.setTailLength(seat.length)
    fox!.tails.configure({
      rise: seat.rise, lead: [seat.out, 1, -seat.back], tilt: seat.tilt, sag: .12, hook: 1.9,
      drape: (place, layer) => drape(seat)(place, layer).map(p => toFox(p, seat.at)),
      fields: [
        p => solids(toCar(p, seat.at)) / SIZE,
        // Leave room for the visitor's own head and shoulders.
        p => { const c = toCar(p, seat.at), e = state.eye; return (Math.hypot(c[0] - e[0], (c[1] - e[1] + .12) * .8, c[2] - e[2]) - .34 - .12 * state.beside) / SIZE },
        // And for the film: a flat pyramid from the eye to the screen.
        p => {
          if (state.film < .05) return 99
          const c = toCar(p, seat.at), e = state.eye, d = e[2] - c[2]
          if (d < .12) return 99
          // At rest: what lies on the front seats hides no more than the seats themselves.
          const low = c[2] > .2 && rest > .25 ? e[1] + .03 * d - c[1] - .5 * (1 - rest) : -9
          return Math.max(Math.abs(c[0] - e[0]) - .50 * d * state.film, Math.abs(c[1] - e[1] - .13 * d) - .33 * d, low) * .88 / SIZE
        },
        // Seen from behind, an invisible pane keeps them from coming to the back seat.
        p => state.near < .05 ? 99 : (.60 + .5 * (1 - state.near) - toCar(p, seat.at)[2]) / SIZE,
        // The tails part for the line between the visitor and her face.
        p => {
          const c = toCar(p, seat.at), e = state.eye, h = state.face
          const d = [h[0] - e[0], h[1] - e[1], h[2] - e[2]], t = Math.max(.12, Math.min(.86, ((c[0] - e[0]) * d[0] + (c[1] - e[1]) * d[1] + (c[2] - e[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)))
          return (Math.hypot(c[0] - e[0] - d[0] * t, (c[1] - e[1] - d[1] * t) * .9, c[2] - e[2] - d[2] * t) - .05 - (place > 2 ? .15 : .10) * t) / SIZE
        },
        // The mirror with her face in it stays in sight as well.
        p => {
          if (place !== 1 || state.near < .05) return 99
          const c = toCar(p, seat.at), e = state.eye, h = glass.at
          const d = [h[0] - e[0], h[1] - e[1], h[2] - e[2]], t = Math.max(.1, Math.min(1, ((c[0] - e[0]) * d[0] + (c[1] - e[1]) * d[1] + (c[2] - e[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)))
          return (Math.hypot(c[0] - e[0] - d[0] * t, c[1] - e[1] - d[1] * t, c[2] - e[2] - d[2] * t) - .03 - .11 * t) / SIZE
        },
        // And for whoever sits beside her.
        p => { const c = toCar(p, seat.at), inner = -Math.sign(seat.at[0]); return state.next ? (-inner * c[0] - (place > 2 ? .24 : -.06)) / SIZE : 99 },
      ],
    })
  }
  const api = {
    get ready() { return !!fox }, get fox() { return fox }, get share() { return share }, matrix, state,
    update(f: Frame, where: number, steer: (wheel: number) => void = () => {}) {
      const seat = seats[where], t = f.t
      again = () => api.update(f, where, steer); state.still = f.reduced
      const dt = last < 0 || t < last || t - last > 1 ? 1 / 60 : t - last
      last = t
      const moved = where !== place || !settled
      place = where; state.eco = f.eco; state.t = t
      const ride = f.ride, view = places[ride?.seat ?? 0]
      state.eye = [view.x, 1.125 + (f.eye ?? .07), view.z]
      // Seen from the back seat the tails stay slim and close to her, so they hide little.
      const behind = view.z > .5 && where <= 2 ? 1 : 0
      state.beside = view.z > .5 && where > 2 ? 1 : 0
      near = settled ? near + (behind - near) * (1 - Math.exp(-dt * 2)) : behind; state.near = near
      film += ((f.watching ? 1 : 0) - film) * (1 - Math.exp(-dt * 2.2)); state.film = film
      // The film starts: her tails sink down one after the other. A short pause does not disturb them. After a longer one,
      // or when the film is over, they rise again.
      quiet = f.watching && f.playing ? 9 : f.watching ? Math.max(0, quiet - dt) : 0
      const calmed = quiet > 0 ? 1 : 0
      rest = f.reduced || !settled ? calmed : calmed > rest ? Math.min(1, rest + dt / 8) : Math.max(0, rest - dt / 5)
      state.next = where === 1 ? f.passenger || !!ride?.guests[0] || ride?.seat === 2 : where === 2 ? ride?.seat !== 1 : where === 3 ? !!ride?.guests[2] || ride?.seat === 4 || ride?.seat === 0 : !!ride?.guests[1] || ride?.seat === 3 || ride?.seat === 0
      if (!fox) return
      if (moved) { set(seat); settled = 1 }
      const l = life(f, look), m = (fox.mood = { ...calm(seat.pose) }), driving = where === 1
      // A glance over the shoulder, as the other chauffeurs do.
      if (glance !== f.glance) { glance = f.glance; start = t; flare = 1 }
      if (hello !== f.hello) { hello = f.hello; flare = 1 }
      const age = t - start
      look = f.reduced ? 0 : driving ? ease(0, .68, age) * (1 - ease(1.94, 2.77, age)) : 0
      const inner = where === 1 || where === 3 ? -1 : 1     // her side towards the middle of the car
      const shift = [view.x - seat.at[0], view.z - seat.at[2]]
      const back = Math.atan2(-shift[0], -shift[1])          // direction of the visitor in fox space
      const towards = Math.max(-1.75, Math.min(1.75, back))
      const casual = -(l.scan + l.yaw) * .8 + .35 * l.glance * inner
      m.yaw = casual * (1 - look) + towards * look + 1.15 * inner * l.greeting
      m.pitch = -l.pitch * .8 + .20 * l.nod + .05 * l.glance + (.12 + Math.atan2(state.face[1] + .04 - state.eye[1], Math.hypot(shift[0], shift[1]))) * look + (driving ? .02 : .04) - .03 * film
      m.roll = -l.roll * .8 - .10 * look * inner + .06 * l.greeting
      m.eyes = [Math.max(-.5, Math.min(.5, -(l.scan + l.yaw) * .35 + (back - towards) * look * .6)), -l.pitch * .3]
      if (!f.reduced) { const d = darts(t); m.eyes = [m.eyes[0] + d[0], m.eyes[1] + d[1]] }
      // Calm, slightly lowered lids, and a slow friendly blink for whoever she turns to.
      const kind = look * ease(.95, 1.25, age) * (1 - ease(1.35, 1.75, age))
      m.blink = Math.max(l.blink, .92 * kind); m.squint = .10 + .25 * l.greeting + .12 * l.sink
      const perk = (v: number) => .15 + v * 1.6 - (v > .36 ? 2.2 * (v - .36) : 0)
      m.ears = [perk(l.left), perk(l.right)]
      m.jaw = driving ? .62 * (f.mouth ?? 0) : 0
      m.breath = l.breath; m.sway = -.22 * l.sway; m.lean = -.10 * l.sink - .12 * l.cinema
      if (driving) {
        const turn = -.31 * (f.bend + l.wheel / .31)
        steer(turn); m.steer = turn
        const grip = (side: number): V3 => {
          const a = side * 1.10 + turn, r = .207, x = Math.sin(a) * r, y = Math.cos(a) * r
          return toFox([-.4205 + x, .865 + y * .936 + .026, -.339 - y * .352 + .047], seat.at)
        }
        m.hands = [grip(-1), grip(1)]; m.paws = 30
        m.feet = [[8.6, 4.6 + .4 * l.lift, 22.5], [-8.6, 4.6, 22.5]]; m.toes = [.16, .62, .78]
      }
      // The air over the car pulls at the tails. Curves throw them outward.
      const energy = f.reduced ? 0 : driving ? 1 - .45 * film : 1 - .3 * film
      gust += (Math.sin(t * .9) * .5 + Math.sin(t * 2.3 + 1) * .3 - gust) * Math.min(1, dt * 2)
      const turnRate = (f.bend - bend) / Math.max(dt, .004); bend = f.bend
      flare *= Math.exp(-dt * .9)
      const side = Math.sign(seat.lean) || 1
      // Loose tails stretch: that lets them hang down behind the seat.
      fox.setTailLength(seat.length * (1 - .13 * near * (1 - rest)) * (1 + .30 * rest))
      fox.tails.configure({ lean: seat.lean + side * (.12 * near + film * (where <= 2 ? .34 : .2)), spread: seat.spread * (1 - .10 * near - .28 * film + .16 * flare),
        tilt: seat.tilt - .2 * flare - .34 * near, full: 1 - .24 * near * (1 - .3 * rest) - .06 * film - .16 * state.beside * (1 - rest) - .15 * rest })
      fox.tails.configure({ rest })
      if (flare > .99 && rest < .1) fox.tails.startRipple()
      const calmAir = f.reduced ? 0 : 1
      const air = calmAir * (1 - .75 * rest)
      fox.wind[0] = .10 * gust * air; fox.wind[1] = .02; fox.wind[2] = -.22 * air * (1 + .5 * gust)
      state.face = toCar(fox.rig.point('Skull', [0, 37, 38]), seat.at)
      fox.update(f.reduced ? 1 / 60 : Math.min(dt, .05), {
        energy, lively: f.reduced ? 0 : 1, heading: seat.pose === 'drive' ? [0, .6, -1] : [0, .5, -1],
        force: [(f.bend * 900 + Math.max(-4, Math.min(4, turnRate)) * 500) * air, 260 * gust * air - 500 * rest, (-900 - 500 * gust) * air * (1 - .5 * near)],
      })
      const r = fox.rig, W = r.where
      contact!.feel([
        [W('Hips'), W('Rib'), 7.6], [W('Rib'), W('Chest'), 7.2], [W('HLThigh'), W('HLKnee'), 4.2], [W('HRThigh'), W('HRKnee'), 4.2],
        [W('HLKnee'), W('HLFoot'), 1.9], [W('HRKnee'), W('HRFoot'), 1.9], [W('FLElbow'), W('FLFoot'), 1.8], [W('FRElbow'), W('FRFoot'), 1.8],
      ], fox.tails.distance, p => toFox(p, seat.at))
    },
    draw(context: WebGL2RenderingContext, view: ArrayLike<number>, projection: ArrayLike<number>, light: CabinLight, glow?: V3) {
      if (gone) return
      if (gl !== context) { fox?.dispose(); mirror?.dispose(); contact?.dispose(); gl = context; mirror = createMirror(gl); contact = createContact(gl, solids, SIZE); fox = createFox(gl, data, { random, plume: 15000 }); settled = 0; if (detail) fox.addCoat(detail); last = -1; again?.() }
      if (!fox || !settled) return
      // Finer hair follows after she is already in her seat.
      if (!asked && !state.eco) { asked = true; load('fox-coat.bin').then(b => readCoat(b, data.head.coat)).then(d => { detail = d; if (!gone) fox?.addCoat(d) }).catch(() => { asked = false }) }
      if (!state.still) pace()
      const lit = cabinLight(light), k = lit.keyDir
      const lamp = [0, 1, 2].map(i => view[i * 4] * k[0] + view[i * 4 + 1] * k[1] + view[i * 4 + 2] * k[2]) as V3
      if (glow) fox.look.glowColor = glow
      const at = seats[place].at, far = Math.hypot(state.eye[0] - at[0], state.eye[2] - at[2]), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight
      // Hairs that would be thinner than a pixel are not sent at all.
      const fine = Math.max(.42, Math.min(1, .00075 * projection[5] * h * .5 / Math.max(.35, far)))
      if (fox.settled) contact!.draw(view, projection)
      fox.draw(view, projection, matrix, lamp, lit, [w, h], state.eco ? { coat: Math.min(1, 120000 / fox.strands.coat), tails: .5, full: false, wait: state.still } : { coat: fine * share, tails: fine * share, wait: state.still }, state.t)
      // The mirror shows the driver to whoever sits elsewhere.
      if (place === 1 && fox.settled) {
        const turn = (v: number[], d: V3) => [0, 1, 2].map(i => v[i] * d[0] + v[4 + i] * d[1] + v[8 + i] * d[2]) as V3, sway = (state.eye[1] - 1.195) * .4
        mirror!.draw([state.face[0], state.face[1] + .012 + sway, state.face[2]], (v, p, size) => fox!.draw(v, p, matrix, lamp, { ...lit, keyDir: turn(v, lamp), screenDir: turn(v, [0, .3, -1]), upDir: turn(v, [0, 1, 0]), rightDir: turn(v, [1, 0, 0]), backDir: turn(v, [.5, .4, .8]) }, size,
          { coat: state.eco ? .12 : .3, tails: state.eco ? .06 : .12, full: !state.eco, shaded: true }, state.t), view, projection, light.dim ?? 0, lit.screenL ?? [0, 0, 0])
      }
    },
    dispose() { gone = true; fox?.dispose(); mirror?.dispose(); contact?.dispose(); fox = mirror = contact = undefined },
  }
  return api
}
export type CadillacFox = Awaited<ReturnType<typeof cadillacFox>>
