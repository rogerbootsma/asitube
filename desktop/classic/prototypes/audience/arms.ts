import { Quaternion, Vector3 } from 'three'
import type { Emotion, Guest } from './acting'
import type { Member } from './cast'
import { WRIST } from './skin'

// ---------------------------------------------------------------------------
// What the arms do: rest on the armrests, take popcorn out of a tub, drink,
// wipe a tear, cover the eyes. No bones: every arm is one smooth curve from the
// shoulder to the wrist, long enough for the arm, bent round the body.
//
// Everything is thought out in the guest's own space: x to its left, y up,
// z towards the screen, 1 = its height. Poses are written for the left arm; the
// right one is its mirror image. The left hand is the busy one. The right hand
// holds the popcorn, if there is any.
// ---------------------------------------------------------------------------
const TAU = Math.PI * 2, G = 9.81
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (a: number, b: number, t: number) => { const f = clamp((t - a) / (b - a)); return f * f * (3 - 2 * f) }
type V3 = [number, number, number]
// Where a hand is held: by the pinch of finger and thumb, the palm, or the fingertip.
const grips = { pinch: [-0.012, -0.064, 0.135], palm: [0, -0.044, 0.085], tip: [0, -0.012, 0.2] } as const
type Grip = keyof typeof grips
export type Act = 'eat' | 'drink' | 'toss' | 'throw'
export const acts: Record<Act, string> = { eat: 'Eat popcorn', drink: 'Drink', toss: 'Toss and catch', throw: 'Throw popcorn' }

// Tub and cup, in metres. props.ts builds them from the same numbers.
export const tub = { high: 0.15, top: 0.06, foot: 0.043 }, cup = { high: 0.145, top: 0.04, foot: 0.03, straw: [0.012, 0.215, 0] as V3 }
export const holder = { x: 0.45, y: 0.6745 - 0.04, z: -0.54 } // from the seat; x to both sides

// One hand: position, turn (a quaternion), curl, thumb. Everything follows on springs.
class Hand {
  readonly now = new Float64Array([0.6, 0.4, 0.2, 0, 0, 0, 1, 0.3, 0]); readonly rate = new Float64Array(9); readonly aim = new Float64Array([0.6, 0.4, 0.2, 0, 0, 0, 1, 0.3, 0])
  speed = 2.4; damp = 0.86; grip: Grip = 'palm'; low = 0; drop = 0; off: V3 = [...grips.palm]
  // p: where, z: where the fingers point, y: where the back of the hand looks
  set(p: V3, z2: V3, y2: V3, curl: number, thumb: number, grip: Grip, speed = 2.4, damp = 0.86) {
    z.fromArray(z2).normalize(); y.fromArray(y2); y.addScaledVector(z, -y.dot(z)); if (y.lengthSq() < 1e-4) y.set(0, 1, 0).addScaledVector(z, -z.y); y.normalize(); x.crossVectors(y, z); basis(turn, x, y, z)
    this.aim.set(p); this.aim[3] = turn.x; this.aim[4] = turn.y; this.aim[5] = turn.z; this.aim[6] = turn.w; this.aim[7] = curl; this.aim[8] = thumb; this.grip = grip; this.speed = speed; this.damp = damp; this.low = 0
  }
  jump() { this.now.set(this.aim); this.rate.fill(0); this.off = [...grips[this.grip]] }
  step(dt: number) {
    const { now, rate, aim } = this, n = Math.max(1, Math.ceil(dt * this.speed * TAU * 1.6)), h = dt / n
    if (aim[3] * now[3] + aim[4] * now[4] + aim[5] * now[5] + aim[6] * now[6] < 0) for (let i = 3; i < 7; i++) aim[i] = -aim[i] // the short way round
    for (let i = 0; i < 9; i++) {
      const w = TAU * (i > 6 ? this.speed * 1.5 : this.speed), d = i > 2 ? 1 : this.damp, a = 1 / (1 + 2 * d * w * h + w * w * h * h), top = i < 3 ? 3.4 : 9
      let x = now[i], r = rate[i]; for (let k = 0; k < n; k++) { r = Math.max(-top, Math.min(top, (r + w * w * h * (aim[i] - x)) * a)); x += r * h } now[i] = x; rate[i] = r
    }
    const l = 1 / (Math.hypot(now[3], now[4], now[5], now[6]) || 1); for (let i = 3; i < 7; i++) now[i] *= l
    const g = grips[this.grip], s = 1 - Math.exp(-dt * 7); this.drop += (this.low - this.drop) * s; for (let k = 0; k < 3; k++) this.off[k] += (g[k] - this.off[k]) * s
  }
}

// A small wire from the arms to the flying popcorn.
export type Fling = (from: Vector3, speed: Vector3, life: number, size: number) => void
const a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3(), z = new Vector3(), y = new Vector3(), x = new Vector3(), t0 = new Vector3(), t1 = new Vector3(), q = new Quaternion(), qt = new Quaternion(), turn = new Quaternion(), e = new Vector3(), out = new Vector3(), lean = new Quaternion()
const Z = new Vector3(0, 0, 1)
const UP: V3 = [0, 1, 0]

export type Table = { popcorn: boolean; drink: boolean; lap?: boolean } // lap: no armrests, so the hands rest on the belly
export class Limbs {
  readonly hands = [new Hand(), new Hand()] // left, right
  act: { id: Act; at: number; bites: number; bite: number; seed: number; to: Limbs | null } | null = null
  fill = 0.75 + 0.25 * Math.random()
  hold = 0 // popcorn between the fingers of the left hand
  kernels = 0
  cupAt = 0 // 0 in its holder, 1 at the mouth
  cupHeld = false
  want: Act | null = null
  private now = 0; private next: number; private spin: [number, number] = [0, 0]; private spilled = 0; private readonly middle = [new Quaternion(), new Quaternion(), new Quaternion(), new Quaternion()]; private fresh = true
  private readonly tubNow = new Float64Array([0, 0, 0, 0, 0]); private readonly tubRate = new Float64Array(5); private readonly tubAim = new Float64Array(5)
  private readonly rnd: () => number
  // The guest's place in the room, taken from the table of poses.
  readonly seat = new Vector3(); scale = 1; private readonly head = new Quaternion(); private readonly way = new Quaternion(); private readonly body = [0, 1, 0, 0]; private readonly H: Vector3
  // Something both hands hold on to, like a steering wheel: palm, fingers and back of the hand in the room, per side.
  grasp: ((side: number) => { at: V3; fingers: V3; back: V3 }) | null = null
  readonly fling: { from: Vector3; speed: Vector3; life: number; size: number }[] = []
  private readonly front: number; private readonly look: number
  constructor(readonly guest: Guest, readonly member: Member, readonly place: V3, readonly table: Table, seed: number) {
    let s = (seed * 2654435761) | 0; this.rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return (s >>> 0) / 4294967296 }; for (let i = 0; i < 4; i++) this.rnd()
    this.next = 1 + this.rnd() * 9; this.fill = 0.72 + 0.28 * this.rnd(); this.H = new Vector3(...(member.head as V3)); this.look = this.table.lap ? 0 : this.rnd()
    this.front = this.hull(0, member.arms.mouth[1] - 0.12)
  }
  // How far the body reaches at an angle (0 = front, positive = the hand's own side) and height.
  hull(az: number, at: number, side = 1) {
    const h = this.member.arms.hull, u = ((((side * az) / TAU) * 24) % 24 + 24) % 24, v = clamp((at - 0.05) / 0.1, 0, 8.999), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, k = (i + 1) % 24
    return (h[j][i] * (1 - f) + h[j][k] * f) * (1 - g) + (h[j + 1][i] * (1 - f) + h[j + 1][k] * f) * g
  }
  // A point just over the skin, and the way the skin faces there.
  private touch(az: number, at: number, lift: number, side: number): [V3, V3] {
    const r = this.hull(az, at, side), up = (this.hull(az, at + 0.06, side) - this.hull(az, at - 0.06, side)) / 0.12, k = 1 / Math.hypot(1, up), n: V3 = [Math.sin(az) * k, -up * k, Math.cos(az) * k]
    return [[Math.sin(az) * r + n[0] * lift, at + n[1] * lift, Math.cos(az) * r + n[2] * lift], n]
  }
  // From the room into the guest's space, for things that stand still.
  private inward(v: Vector3) { return v.sub(this.seat).applyQuaternion(qt.copy(this.way).conjugate()).divideScalar(this.scale).sub(this.H).applyQuaternion(qt.copy(this.head).conjugate()).add(this.H) }
  private outward(v: Vector3) {
    v.sub(this.H).applyQuaternion(this.head).add(this.H)
    const s = this.body[1], h = Math.max(v.y, 0), k = 1 / Math.sqrt(Math.max(s, 0.3)); v.y *= s; v.x = v.x * k + this.body[2] * h * h; v.z = v.z * k + this.body[3] * h * h
    v.multiplyScalar(this.scale); v.y += this.body[0]; return v.applyQuaternion(this.way).add(this.seat)
  }
  start(id: Act, to: Limbs | null = null) {
    if (id === 'drink' ? !this.table.drink : !this.table.popcorn) return false
    if (this.act?.id === 'drink' && this.cupHeld) return false
    this.act = { id, at: this.now, bites: id === 'eat' ? 1 + Math.floor(this.rnd() * 4) : 1, bite: 0, seed: this.rnd(), to }; if (id === 'drink') this.hold = 0; return true
  }
  // Before the face moves: what eating does to it. Called by the guest itself.
  think = (want: Record<string, number>, dt: number, strong: number, lively: boolean) => {
    this.now += dt
    const now = this.now, g = this.guest
    if (g.asleep > 0.2 && !this.cupHeld) this.act = null
    if (this.want) { if (this.start(this.want)) this.want = null; else this.want = null }
    if (lively && !this.act && !strong && !g.asleep && now > this.next) {
      const r = this.rnd(), { popcorn, drink } = this.table
      if (popcorn && (!drink || r < 0.74)) this.start(this.rnd() < 0.05 + 0.16 * g.temper.giggle * (1 - g.temper.grump) ? 'toss' : 'eat')
      else if (drink) this.start('drink')
      this.next = now + 5 + this.rnd() * 14
    }
    const k = this.act; if (!k) return
    let f = now - k.at
    // A strong feeling interrupts a meal, but nobody lets go of a full cup.
    if (strong > 0.35 && k.id !== 'drink') { if (this.hold) { this.drop(2); this.hold = 0 } this.act = null; this.next = now + 2 + this.rnd() * 5; return }
    if (k.id === 'eat') {
      f -= k.bite * 3.1; if (k.seed > 0.55 && f > 0.1 && f < 0.75) g.stare = 'down'
      want['Jaw open'] += 0.62 * ease(0.85, 1.2, f) * (1 - ease(1.32, 1.5, f)); want['Wide eyes'] += 0.15 * ease(0.8, 1.1, f) * (1 - ease(1.3, 1.6, f)); want['Lower lip'] += 0.3 * ease(0.9, 1.2, f) * (1 - ease(1.3, 1.5, f)); want.Nod += 0.12 * ease(0.8, 1.2, f) * (1 - ease(1.3, 1.6, f))
      const chew = ease(1.5, 1.7, f) * (1 - ease(2.9, 3.1, f)) || (k.bite && f < 0.8 ? 1 - ease(0.5, 0.8, f) : 0), m = Math.sin(f * TAU * 2.2)
      want['Jaw open'] += chew * (0.10 + 0.13 * m); want['Cheek puff'] += chew * 0.42; want['Lip shift'] += chew * 0.35 * Math.sin(f * TAU * 1.1 + 1); want['Lip seal'] += chew * 0.5; want.Smile += chew * 0.25 * (1 - g.temper.grump); want['Cheek raise'] += chew * 0.25 * (0.5 + 0.5 * m)
    } else if (k.id === 'toss') {
      const wait = 1.35 + 0.8 // the kernel is in the air from 1.35 on
      if (f > 0.15 && f < 0.7) g.stare = 'down'; else if (f > 1.2 && f < wait - 0.15) g.stare = 'up'
      want.Nod += 0.95 * ease(1.1, 1.5, f) * (1 - ease(wait + 0.05, wait + 0.5, f)); want['Jaw open'] += 0.95 * ease(1.35, 1.7, f) * (1 - ease(wait, wait + 0.12, f)); want['Wide eyes'] += 0.5 * ease(1.2, 1.5, f) * (1 - ease(wait, wait + 0.4, f)); want['Brow arch'] += 0.5 * ease(1.2, 1.5, f) * (1 - ease(wait, wait + 0.4, f))
      const joy = ease(wait + 0.15, wait + 0.4, f) * (1 - ease(wait + 1.6, wait + 2, f)), got = k.seed < 0.78
      if (got) { want.Smile += 0.85 * joy; want['Cheek raise'] += 0.5 * joy; want.Hop += 0.05 * Math.abs(Math.sin(f * 9)) * joy; want['Jaw open'] += joy * (0.10 + 0.12 * Math.sin(f * TAU * 2.2)) } else { want.Frown += 0.7 * joy; want['Heavy lid'] += 0.35 * joy; want['Lip curl'] += 0.4 * joy }
    } else if (k.id === 'drink') {
      if (f > 0.05 && f < 0.6 && k.seed > 0.4) g.stare = 'down'
      const sip = ease(1.45, 1.65, f) * (1 - ease(3.0, 3.2, f)); want.Pout += 0.95 * sip; want['Lip seal'] += 0.4 * sip; want['Jaw open'] = Math.max(0, want['Jaw open'] * (1 - sip)) + 0.12 * ease(1.2, 1.45, f) * (1 - sip) * (1 - ease(3, 3.1, f)); want['Cheek puff'] -= 0.35 * sip * (0.6 + 0.4 * Math.sin(f * 11)); want['Heavy lid'] += 0.3 * sip; want['Brow arch'] += 0.3 * sip
      const ah = ease(3.2, 3.4, f) * (1 - ease(4.2, 4.6, f)); want.Smile += 0.5 * ah; want['Jaw open'] += 0.22 * ah; want['Cheek raise'] += 0.3 * ah
    } else if (k.id === 'throw') {
      want.Smile += 0.7 * ease(0.8, 1.2, f) * (1 - ease(2.4, 3, f)); want.Smirk += 0.5 * ease(0.4, 1, f) * (1 - ease(2.4, 3, f)); want['Brow slope'] -= 0.4 * ease(0.8, 1.1, f) * (1 - ease(1.6, 2, f))
    }
  }
  private pinchAt(out: Vector3) { const h = this.hands[0].now; return this.outward(out.set(h[0], h[1], h[2])) }
  private mouthAt(out: Vector3, inside = 0) { const m = this.member.arms.mouth; return this.outward(out.set(m[0], m[1] - 0.01, m[2] - inside)) }
  // Popcorn slips out of the fingers.
  private drop(n: number) { for (let i = 0; i < n; i++) this.fling.push({ from: this.pinchAt(new Vector3()), speed: new Vector3((this.rnd() - 0.5) * 0.9, 0.5 * this.rnd(), -0.3 - 0.5 * this.rnd()), life: 3.5, size: 0.9 }) }
  // A shock goes through the tub.
  spill(n: number, wild = 1) {
    if (!this.table.popcorn) return
    const top = this.outward(new Vector3(this.tubNow[0], this.tubNow[1] + tub.high / this.scale, this.tubNow[2]))
    for (let i = 0; i < n; i++) this.fling.push({ from: top.clone().add(e.set((this.rnd() - 0.5) * 0.08, 0.01, (this.rnd() - 0.5) * 0.08)), speed: new Vector3((this.rnd() - 0.5) * 1.5 * wild, (1.5 + 1.7 * this.rnd()) * wild, (-0.35 - 0.8 * this.rnd()) * wild), life: 4 + this.rnd() * 3, size: 0.85 + 0.35 * this.rnd() })
    this.fill = Math.max(0.3, this.fill - n * 0.006)
  }

  // After the face has moved ----------------------------------------------------
  move(dt: number, poses: Float32Array, o: number) {
    const m = this.member, arms = m.arms, g = this.guest, now = this.now, mouth = arms.mouth as [number, number, number, number]
    this.seat.set(poses[o], poses[o + 1], poses[o + 2]); this.scale = poses[o + 3]; this.head.set(poses[o + 4], poses[o + 5], poses[o + 6], poses[o + 7]); this.way.set(poses[o + 44], poses[o + 45], poses[o + 46], poses[o + 47]); for (let i = 0; i < 4; i++) this.body[i] = poses[o + 40 + i]
    const [L, R] = this.hands, eye = Math.max(...m.eyeAt.slice(0, m.eyes.length).map((p) => p[1])), k = this.act, has = this.table
    // Where things stand
    const rest = (h: Hand, side: number) => {
      // On the armrest. In the room, so it stays there when the body sways.
      const back = side > 0 && has.drink ? 0.175 : 0.02; this.inward(a.set(this.place[0] - side * holder.x * 0.985, this.place[1] + 0.71, this.place[2] + holder.z + back + 0.03 * this.look))
      if (this.look < 0.3) { const [p, n] = this.touch(0.62, mouth[1] - 0.15, 0.012, side); h.set(p, [-0.75, 0.05 + 0.1 * Math.sin(now * 0.7), 0.5], n, 0.35, 0.1, 'palm', 1.7) } // hands on the belly
      else h.set([a.x * side, a.y + 0.004 * Math.sin(now * 1.1 + side), a.z], [-0.12, -0.06, 1], UP, 0.42 + 0.08 * Math.sin(now * 0.9 + side * 2), 0.15, 'palm', 1.7)
    }
    rest(L, 1)
    // The tub stands in front, a little to the right, held from the side.
    const top = tub.high / this.scale, ty = Math.max(0.02, mouth[1] - 0.055 - top), tx = -0.135 - 0.03 * this.look, tz = this.hull(-0.3, ty + top * 0.6) * 0.98 + tub.top / this.scale + 0.012, T = this.tubAim
    if (has.popcorn) { T[0] = tx; T[1] = ty + 0.004 * Math.sin(now * 1.7); T[2] = tz; T[3] = 0; T[4] = 0 } else rest(R, -1)
    this.gestures(dt, now, mouth, eye)
    // A driver keeps both hands on the wheel, whatever he feels.
    if (this.grasp) for (const [h, side] of [[L, 1], [R, -1]] as const) {
      const hold = this.grasp(side), far = (v: V3) => { a.fromArray(v).applyQuaternion(qt.copy(this.way).conjugate()).applyQuaternion(qt.copy(this.head).conjugate()); return [a.x * side, a.y, a.z] as V3 }
      this.inward(b.fromArray(hold.at))
      h.set([b.x * side, b.y, b.z], far(hold.fingers), far(hold.back), 1.25, 0.5, 'palm', 5, 1)
    }
    // Meals
    if (k) {
      let f = now - k.at; const Tn = this.tubNow, over: V3 = [Tn[0] + 0.012, Tn[1] + top, Tn[2]], down: V3 = [-0.80, -0.55, -0.16], out: V3 = [-0.35, 0.75, 0.55]
      const take = (f0: number, f1: number) => { L.set([over[0], over[1] + (f < f0 ? 0.075 : 0.004), over[2]], down, out, f < f0 + 0.12 ? 0.25 : 1.0, f < f0 + 0.12 ? -0.35 : 0.42, 'pinch', f < f0 ? 2.3 : 3.2); L.low = 0.05; if (f > f1 - 0.05 && !this.hold) { this.hold = 1; this.kernels = 1 + Math.floor(this.rnd() * 3); this.fill = Math.max(0.3, this.fill - 0.02) } }
      if (k.id === 'eat') {
        const n = Math.min(k.bites - 1, Math.floor(f / 3.1)); if (n > k.bite) { k.bite = n; k.seed = this.rnd() } f -= k.bite * 3.1
        if (f < 0.72) take(0.45, 0.72)
        else if (f < 1.55) {
          const near = ease(1.15, 1.32, f)
          L.set([mouth[0] + 0.015, mouth[1] + 0.012, mouth[2] + 0.055 - 0.05 * near], [-0.30, 0.80, -0.52], [0.35, 0.45, 0.8], 1.0 - 0.45 * ease(1.3, 1.42, f), 0.42 - 0.6 * ease(1.3, 1.42, f), 'pinch', 2.5)
          L.low = 0.10
          if (f > 1.34 && this.hold) { this.hold = 0; this.toMouth(); if (this.rnd() < 0.5) this.drop(1 + Math.floor(this.rnd() * 2)) }
        } else if (k.bite < k.bites - 1) L.set([over[0] + 0.11, over[1] + 0.07, over[2] + 0.05], [-0.6, -0.45, 0.35], [0.4, 0.7, 0.6], 0.5, 0, 'pinch', 1.9)
        if (f > 3.1) this.act = null
      } else if (k.id === 'toss' || k.id === 'throw') {
        if (f < 0.72) take(0.45, 0.72)
        else if (f < 1.62) {
          const w = ease(0.75, 1.15, f), up = f > 1.22, far = k.id === 'throw'
          // Swing down, then up and open.
          const p: V3 = far ? [0.42, up ? mouth[1] + 0.42 : mouth[1] + 0.3, up ? this.front + 0.32 : 0.05] : [0.12, mouth[1] - 0.1 * w + (up ? 0.17 : 0), this.front + 0.24]
          L.set(p, far ? (up ? [-0.1, 0.2, 1] : [0.1, 1, -0.4]) : [-0.35, 0.35, 0.6], far ? (up ? [0.1, 1, -0.2] : [0.1, -0.3, -1]) : [0.1, -0.9, 0.5], up ? 0.15 : 0.95, up ? -0.5 : 0.42, 'pinch', up ? 5.5 : 2.7)
          if (f > 1.35 && this.hold) { this.hold = 0; if (far) this.launch(k.to); else this.lob(k.seed < 0.78) }
        }
        if (f > (k.id === 'toss' ? 4.2 : 3)) this.act = null
      } else {
        // Drinking. The hand goes round the cup from behind to the side on the way up.
        const go = ease(0.72, 1.42, f) * (1 - ease(3.15, 3.8, f)); this.cupAt = go; if (f > 0.66 && f < 3.86) this.cupHeld = true; else this.cupHeld = false
        this.cupPose(go, b, q); const psi = -Math.PI / 2 * (1 - ease(0, 0.6, go)), r = cup.top / this.scale - 0.004, n = e.set(Math.cos(psi), 0, Math.sin(psi)).applyQuaternion(q), h = x.set(0, 0.075 / this.scale, 0).applyQuaternion(q), grab = f > 0.55 && f < 3.86, w = grab ? 0 : 0.05
        const p: V3 = [b.x + h.x + n.x * (r + w), b.y + h.y + n.y * (r + w), b.z + h.z + n.z * (r + w)], v = c.set(-Math.sin(psi), 0, Math.cos(psi)).applyQuaternion(q)
        if (f < 3.95) L.set(p, [v.x, v.y, v.z], [n.x, n.y, n.z], grab ? 1.55 : 0.3, grab ? 0.25 : -0.3, 'palm', f < 0.7 ? 2.6 : 9, 1)
        if (f > 4.7) { this.act = null; this.cupHeld = false; this.cupAt = 0 }
      }
    }
    // The tub follows, and the right hand follows the tub.
    if (has.popcorn) {
      const N = this.tubNow, V = this.tubRate; if (this.fresh) { N.set(T); V.fill(0) }
      for (let i = 0; i < 5; i++) { const w = TAU * 2.6, u = 0.5, n = Math.max(1, Math.ceil(dt * 30)), h = dt / n, s = 1 / (1 + 2 * u * w * h + w * w * h * h); let p = N[i], r = V[i]; for (let j = 0; j < n; j++) { r = (r + w * w * h * (T[i] - p)) * s; p += r * h } N[i] = p; V[i] = r }
      const hy = top * 0.5, rr = (tub.foot + (tub.top - tub.foot) * 0.5) / this.scale + 0.002, s3 = Math.sin(N[3]), c3 = Math.cos(N[3]), px = -rr * c3 - hy * s3, py = -rr * s3 + hy * c3
      R.set([-(N[0] + px * 0.94), N[1] + py, N[2] - 0.004 + rr * 0.32], [-0.30, 0.02, 0.95], [0.95, 0.03, 0.30], 1.35, 0.15, 'palm', 12, 1)
    }
    for (let i = 0; i < 2; i++) { if (this.fresh) this.hands[i].jump(); else this.hands[i].step(dt); this.solve(i, poses, o + 96 + i * 32, dt) }
    // Tub, cup and popcorn between the fingers go into the table too.
    const put = (at: number, p: Vector3, w: number, r: Quaternion) => { poses[at] = p.x; poses[at + 1] = p.y; poses[at + 2] = p.z; poses[at + 3] = w; poses[at + 4] = r.x; poses[at + 5] = r.y; poses[at + 6] = r.z; poses[at + 7] = r.w }
    if (this.cupHeld) { this.cupPose(this.cupAt, b, q); put(o + 160, this.outward(b), has.drink ? 1 : 0, q.premultiply(this.head).premultiply(this.way)) } else put(o + 160, b.set(this.place[0] - holder.x, this.place[1] + holder.y, this.place[2] + holder.z), has.drink ? 1 : 0, q.identity())
    const N = this.tubNow; q.set(Math.sin(N[4] / 2), 0, Math.sin(N[3] / 2), 1).normalize(); put(o + 168, this.outward(b.set(N[0], N[1], N[2])), has.popcorn ? this.fill : 0, q.premultiply(this.head).premultiply(this.way))
    poses[o + 176] = this.hold ? this.kernels : 0
    this.fresh = false
  }
  // The cup between its holder and the lips, in the guest's space.
  private cupPose(go: number, p: Vector3, r: Quaternion) {
    const m = this.member.arms.mouth; this.inward(p.set(this.place[0] - holder.x, this.place[1] + holder.y, this.place[2] + holder.z)); r.copy(this.way).multiply(this.head).conjugate()
    if (go <= 0) return
    const s = 1 / this.scale, tilt = qt.set(-Math.sin(0.10), 0, Math.sin(0.12), 1).normalize(); r.slerp(tilt, ease(0.2, 1, go)); d.set(...cup.straw).multiplyScalar(s).applyQuaternion(tilt)
    const f = ease(0, 1, go); t1.set(m[0] - d.x, m[1] + 0.004 - d.y, m[2] + 0.012 - d.z); p.lerp(t1, f); p.y += Math.sin(Math.min(1, go) * Math.PI) * 0.10; p.z += Math.sin(Math.min(1, go) * Math.PI) * 0.16
  }
  private toMouth() { const n = this.kernels; for (let i = 0; i < n; i++) { const from = this.pinchAt(new Vector3()).add(e.set((this.rnd() - 0.5) * 0.015, (this.rnd() - 0.5) * 0.01, 0)), to = this.mouthAt(new Vector3(), 0.09), t = 0.13 + 0.04 * i; this.fling.push({ from, speed: to.sub(from).divideScalar(t).add(e.set(0, 0.5 * G * t, 0)), life: t, size: 1 }) } }
  private lob(good: boolean) {
    const from = this.pinchAt(new Vector3()), to = this.mouthAt(new Vector3(), good ? 0.05 : -0.03), t = 0.8; if (!good) to.y += 0.1 * this.scale
    this.fling.push({ from, speed: to.sub(from).divideScalar(t).add(e.set(0, 0.5 * G * t, 0)), life: good ? t : 5, size: 1.1 })
  }
  private launch(to: Limbs | null) {
    for (let i = 0; i < 5; i++) {
      const from = this.pinchAt(new Vector3()).add(e.set((this.rnd() - 0.5) * 0.03, (this.rnd() - 0.5) * 0.03, 0)), t = 0.55 + 0.1 * this.rnd()
      const aim = to ? to.seat.clone().add(e.set((this.rnd() - 0.5) * 0.25, to.scale * (0.55 + 0.4 * this.rnd()), (this.rnd() - 0.5) * 0.2)) : from.clone().add(e.set((this.rnd() - 0.5) * 1.6, -0.2, -2.4 - this.rnd()))
      this.fling.push({ from, speed: aim.sub(from).divideScalar(t).add(e.set(0, 0.5 * G * t, 0)), life: 5, size: 1 })
    }
    if (to) setTimeout(() => to.guest.feel(to.guest.temper.grump > 0.6 ? 'angry' : 'poke', 1), 620)
  }

  // Feelings -------------------------------------------------------------------
  private gestures(dt: number, now: number, mouth: number[], eye: number) {
    const [L, R] = this.hands, g = this.guest, has = this.table, busy = this.act?.id === 'drink' && this.cupHeld, T = this.tubAim
    let id: Emotion | null = null, f = 0, at = 0
    for (const p of g.playing) { const e2 = (g.clock - p.at) * p.rate; if (e2 > 0.02 && e2 < long[p.id]) { id = p.id; f = e2; at = p.at } }
    if (!id || g.asleep) return
    if (this.act && this.act.id !== 'drink') { if (id !== 'chew' && id !== 'poke') return; if (id === 'chew') return }
    const s = Math.sin, both = (fn: (h: Hand, side: number) => void) => { if (!busy) fn(L, 1); if (!has.popcorn) fn(R, -1) }
    const skin = (h: Hand, side: number, az: number, y2: number, zdir: V3, curl: number, thumb: number, speed = 3, lift = 0.008, shake: V3 = [0, 0, 0]) => { const [p, n] = this.touch(az, y2, lift, side); h.set([p[0] + shake[0], p[1] + shake[1], p[2] + shake[2]], zdir, n, curl, thumb, 'palm', speed) }
    const once = (n: number, wild = 1) => { if (has.popcorn && this.spilled !== at) { this.spilled = at; this.spill(n, wild) } }
    // What the tub does meanwhile
    if (has.popcorn) {
      if (id === 'laugh') { const k = ease(0.2, 0.6, f) * (1 - ease(2.2, 3, f)); T[1] += 0.035 * Math.abs(s(f * 13)) * k; T[3] = 0.16 * s(f * 13) * k; if (f > 0.7) once(3 + Math.floor(this.rnd() * 4), 0.75) }
      else if (id === 'gasp' || id === 'scared' || id === 'poke') { const k = ease(0, 0.12, f) * (1 - ease(0.35, 1, f)); T[1] += 0.12 * k; T[2] += 0.03 * k; T[4] = 0.25 * k; if (f > 0.1) once(id === 'scared' ? 16 : id === 'gasp' ? 10 : 5, id === 'poke' ? 0.8 : 1.05); if (id === 'scared') { T[0] += 0.05; T[2] -= 0.01; T[1] += 0.03 + 0.006 * s(f * 60) } }
      else if (id === 'cheer') { const k = ease(0.1, 0.5, f) * (1 - ease(2.2, 2.9, f)); T[0] -= 0.30 * k; T[1] += (0.42 + 0.07 * s(f * 12)) * k; T[2] -= 0.10 * k; T[3] = 0.15 * s(f * 12) * k; if (f > 0.55) once(9, 0.9) }
      else if (id === 'sneeze') { if (f > 0.9) once(8, 1) ; T[1] += 0.07 * ease(0.8, 0.9, f) * (1 - ease(0.95, 1.3, f)) }
      else if (id === 'cry' || id === 'smitten') { T[0] += 0.03; T[1] += 0.03 }
    }
    if (id === 'laugh') both((h, side) => skin(h, side, side > 0 ? 0.75 : 0.95, mouth[1] - 0.16, [-0.8, -0.1, 0.4], 0.4, -0.2, 4, 0.012, [0, 0.018 * s(f * 14 + side), 0]))
    else if (id === 'gasp') both((h, side) => skin(h, side, 0.78, mouth[1] + 0.03, [-0.25, 1, -0.15], 0.25, -0.35, 5))
    else if (id === 'scared') both((h, side) => skin(h, side, 0.42, Math.min(eye - 0.02, 0.72), [-0.5, 0.85, -0.05], 0.35, -0.2, 5, 0.03, [0.008 * s(f * 50 + side), 0.008 * s(f * 43), 0]))
    else if (id === 'cry') both((h, side) => { const w = s(f * 5 + (side > 0 ? 0 : 1.6)); skin(h, side, 0.55 + 0.10 * w, eye - 0.17 + 0.03 * w, [-0.75, 0.65, 0], 0.9, 0.1, 3.4, 0.012) })
    else if (id === 'smitten') both((h, side) => h.set([has.popcorn ? 0.16 : 0.055, mouth[1] - 0.12 + 0.01 * s(f * 2.4), this.front + 0.075], [-0.45, 0.8, -0.15], [1, 0.2, side > 0 ? 0.35 : 0.2], 0.5, 0.2, 'palm', 2.4))
    else if (id === 'wow') both((h, side) => h.set([0.56, 0.66 + 0.03 * s(f * 3 + side), 0.36], [0.25, 1, 0.15], [0.1, 0.1, -1], 0.12, -0.5, 'palm', 2.8))
    else if (id === 'cheer') both((h, side) => h.set([0.47 + 0.07 * s(f * 12 + side), 1.06 + 0.06 * Math.abs(s(f * 12)), 0.10], [0.25 * s(f * 12 + side), 1, 0.1], [0, 0.1, -1], 0.1 + 1.2 * ease(-0.4, 0.4, s(f * 6)), -0.4, 'palm', 4.5))
    else if (id === 'gross') both((h, side) => h.set([0.26, mouth[1] + 0.05 + 0.02 * s(f * 6), this.front + 0.30], [0.1, 0.95, 0.35], [0, 0.35, -0.95], 0.05, -0.5, 'palm', 3.2))
    else if (id === 'angry') both((h, side) => h.set([0.42, mouth[1] + 0.12 + 0.07 * Math.max(0, s(f * 11 + (side > 0 ? 0 : 2))), this.front + 0.12], [-0.25, 0.75, 0.6], [0.6, -0.4, 0.7], 2.1, 0.5, 'palm', 6))
    else if (id === 'skeptical') { if (!busy) skin(L, 1, 0.22, mouth[1] - 0.12, [-0.5, 0.75, -0.2], 0.95, 0.1 + 0.25 * s(f * 4), 2.6, 0.02) }
    else if (id === 'bored') { if (!busy) skin(L, 1, 0.80, mouth[1] - 0.02, [-0.2, 0.95, 0.1], 0.7, -0.2, 2, 0.004) }
    else if (id === 'giggle') { if (!busy) L.set([mouth[0] + 0.02, mouth[1] + 0.0 + 0.01 * s(f * 16), mouth[2] + 0.075], [-0.95, 0.3, -0.05], [0.1, 0.25, 1], 0.35, -0.1, 'palm', 3.4) }
    else if (id === 'yawn') { if (!busy && f > 0.5) L.set([mouth[0] + 0.03, mouth[1] + 0.01, mouth[2] + 0.07 + 0.045 * Math.max(0, s(f * 11))], [-0.85, 0.5, -0.1], [0.1, 0.2, 1], 0.2, -0.2, 'palm', 3.6); if (!has.popcorn) R.set([0.5, 0.98, 0.0], [0.35, 1, -0.2], [0, 0.2, -1], 1.6, 0.3, 'palm', 1.8) }
    else if (id === 'wink') { if (!busy) L.set([0.36, mouth[1] + 0.10, this.front + 0.14], [-0.35, 0.05, 1], [1, 0.1, 0.3], 2.0, -1.15, 'palm', 3.6) } // thumb up
    else if (id === 'sneeze') { if (!busy) { const k = ease(0.75, 0.9, f); L.set([mouth[0] + 0.03 + 0.1 * k, mouth[1] + 0.05, mouth[2] + 0.07 + 0.07 * k], [-0.9, 0.35, -0.1], [0.1, 0.3, 1], 0.4 - 0.3 * k, -0.2, 'palm', 5) } }
    else if (id === 'whisper') { const m = g.chatting ?? g.mates[0]?.guest, left = !m || m.at.x < g.at.x, h = left && !busy ? L : R; if (h === L || !has.popcorn) h.set([0.20, mouth[1] + 0.02, mouth[2] + 0.03], [-0.15, 0.97, 0.15], [0.55, 0, 0.85], 0.25, -0.1, 'palm', 2.8) }
    else if (id === 'shush') { if (!busy) L.set([mouth[0] + 0.004, mouth[1] + 0.035, mouth[2] + 0.02], [-0.18, 0.98, -0.02], [0.75, 0.15, 0.65], 0.12, 0.45, 'tip', 3.2) }
    else if (id === 'poke') both((h, side) => { const k = Math.exp(-f * 2.4); h.set([0.52 + 0.08 * s(f * 22 + side) * k, 0.62 + 0.18 * k, 0.24], [0.5, 0.8, 0.4 + 0.3 * s(f * 25)], [0, 0.6, -0.8], 0.1, -0.5, 'palm', 5) })
  }

  // From a hand to a curve -------------------------------------------------------
  private solve(i: number, poses: Float32Array, o: number, dt: number) {
    const side = i ? -1 : 1, h = this.hands[i].now, off = this.hands[i].off, m = this.member.arms
    // The hand's own axes, mirrored for the right arm
    turn.set(h[3], side * h[4], side * h[5], h[6]); x.set(1, 0, 0).applyQuaternion(turn); y.set(0, 1, 0).applyQuaternion(turn); z.set(0, 0, 1).applyQuaternion(turn)
    d.set(side * h[0], h[1], h[2]).addScaledVector(x, -side * off[0]).addScaledVector(y, -off[1]).addScaledVector(z, -off[2]) // the wrist
    a.fromArray(m.at[i]); out.fromArray(m.to[i])
    // The shoulder leans to where the arm goes, up to 55 degrees.
    e.copy(d).sub(a).normalize().addScaledVector(z, -0.25).normalize(); { const far = Math.acos(clamp(out.dot(e), -1, 1)); lean.setFromUnitVectors(out, e); t0.copy(out).applyQuaternion(qt.identity().slerp(lean, (Math.min(0.96, 0.66 * far) * ease(0.08, 0.34, a.distanceTo(d))) / Math.max(far, 1e-3))) }
    // Handles as long as it takes to use up the arm, within reason.
    const chord = a.distanceTo(d), long2 = clamp(chord * 1.03, WRIST * 0.72, WRIST * 1.3)
    let lo = 0.06, hi = WRIST * 0.62
    for (let n = 0; n < 7; n++) { const k = (lo + hi) / 2; b.copy(a).addScaledVector(t0, k); c.copy(d).addScaledVector(z, -k); if ((chord + 2 * k + b.distanceTo(c)) / 2 < Math.max(long2, WRIST * (0.80 + 0.14 * ease(0.15, 0.35, chord)))) lo = k; else hi = k }
    b.copy(a).addScaledVector(t0, Math.max(lo, 0.13)); c.copy(d).addScaledVector(z, -lo)
    c.y -= this.hands[i].drop // a hanging elbow
    // Round the body, not through it.
    for (let pass = 0; pass < 2; pass++) for (let n = 1; n < 4; n++) {
      const t = 0.2 + 0.2 * n, u = 1 - t; e.copy(a).multiplyScalar(u * u * u).addScaledVector(b, 3 * u * u * t).addScaledVector(c, 3 * u * t * t).addScaledVector(d, t * t * t)
      if (e.y < 0 || e.y > 1.02) continue
      const r = Math.hypot(e.x, e.z), need = this.hull(Math.atan2(e.x, e.z), e.y) + 0.045 * m.girth; if (r >= need || r < 1e-3) continue
      const push = ((need - r) * 1.15) / r; b.x += e.x * push * u; b.z += e.z * push * u; c.x += e.x * push * t * 1.6; c.z += e.z * push * t * 1.6
    }
    // Turns along the curve: as little twist as possible, the rest shared out evenly.
    y.set(0, 1, 0).addScaledVector(out, -out.y).normalize(); x.crossVectors(y, out); basis(q, x, y, out)
    const chain = turns, rot = qt; chain[0].copy(q); t1.copy(b).sub(a).normalize(); q.premultiply(rot.setFromUnitVectors(out, t1))
    for (let n = 1; n < 4; n++) { const t = n / 3, u = 1 - t; e.copy(b).sub(a).multiplyScalar(u * u).addScaledVector(x.copy(c).sub(b), 2 * u * t).addScaledVector(x.copy(d).sub(c), t * t).normalize(); rot.setFromUnitVectors(t1, e); chain[n].copy(rot).multiply(n === 1 ? q : chain[n - 1]); t1.copy(e) }
    rot.copy(chain[3]).conjugate().multiply(turn); let tw = 2 * Math.atan2(rot.z, rot.w); const was = this.spin[i]; while (tw - was > Math.PI) tw -= TAU; while (tw - was < -Math.PI) tw += TAU; if (Math.abs(tw) > 4.2) tw -= Math.sign(tw) * TAU
    tw = this.spin[i] = this.fresh ? tw : was + (tw - was) * (1 - Math.exp(-dt * 14)) // never a sudden half turn of the skin
    chain[1].multiply(rot.setFromAxisAngle(Z, tw / 3)); chain[2].multiply(rot.setFromAxisAngle(Z, (2 * tw) / 3)); chain[3].copy(turn)
    // The two turns in between glide, so an arm that folds back on itself doesn't snap.
    for (let n = 1; n < 3; n++) { const m2 = this.middle[i * 2 + n - 1]; if (this.fresh) m2.copy(chain[n]); else m2.slerp(chain[n], 1 - Math.exp(-dt * 16)); chain[n].copy(m2) }
    const pts = [a, b, c, d]; for (let n = 0; n < 4; n++) { const p = this.outward(pts[n]); poses[o + 4 * n] = p.x; poses[o + 4 * n + 1] = p.y; poses[o + 4 * n + 2] = p.z; const r = chain[n].premultiply(this.head).premultiply(this.way), k = o + 16 + 4 * n; poses[k] = r.x; poses[k + 1] = r.y; poses[k + 2] = r.z; poses[k + 3] = r.w }
    poses[o + 3] = h[7]; poses[o + 7] = h[8]
  }
}
const turns = [new Quaternion(), new Quaternion(), new Quaternion(), new Quaternion()]
// How long the hands take part in a feeling, in seconds.
const long: Record<Emotion, number> = { laugh: 2.9, gasp: 1.7, scared: 3, cry: 5, smitten: 3.4, wow: 2.6, cheer: 2.6, gross: 2.2, angry: 2.8, skeptical: 2.6, bored: 4, giggle: 2.2, yawn: 2.6, wink: 1.3, chew: 0, sneeze: 1.6, whisper: 2.6, shush: 1.7, poke: 0.9 }
function basis(r: Quaternion, x2: Vector3, y2: Vector3, z2: Vector3) {
  const m00 = x2.x, m10 = x2.y, m20 = x2.z, m01 = y2.x, m11 = y2.y, m21 = y2.z, m02 = z2.x, m12 = z2.y, m22 = z2.z, tr = m00 + m11 + m22
  if (tr > 0) { const s = 0.5 / Math.sqrt(tr + 1); r.set((m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s) } else if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); r.set(0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s) } else if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); r.set((m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s) } else { const s = 2 * Math.sqrt(1 + m22 - m00 - m11); r.set((m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s) }
  return r.normalize()
}
