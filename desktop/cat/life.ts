// What she does by herself: watches you, blinks, listens, breathes, enjoys being petted.
import { calm, type Mood } from './rig'
import { inv, sub, turn, unit, len, type V3 } from './math'
import type { Cat } from './cat'
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), ease = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
export function createLife(random: () => number = Math.random) {
  const range = (a: number, b: number) => a + (b - a) * random()
  let t = 0, yaw = 0, pitch = 0, roll = 0, ex = 0, ey = 0, nextBlink = 1.6, blinkAt = -9, blinkTime = .22, kind = 0, nextLook = 4, away: [number, number] = [0, 0], awayUntil = 0, nextTilt = 5, tilt = .10, tiltNow = .10, pet = 0, joy = 0, wink = -9
  const ears = [0, 1].map(() => ({ v: 0, goal: 0, next: 2, flick: -9 })); let stand = 0, sway = 0
  // you: where the visitor is, in the cat's centimetres. touch: 0..1 how much she is being stroked.
  return { get joy() { return joy }, get standing() { return stand }, update(dt: number, cat: Cat, you: V3, touch: number, wantStand: boolean, still = false, far = 1.05, seated = false): Mood {
    dt = Math.min(dt, .05); t += dt
    const m = calm(), rig = cat.rig
    stand = clamp(stand + (wantStand ? 1 : -1) * dt / 1.25, 0, 1); m.stand = stand * stand * (3 - 2 * stand)
    pet += (touch - pet) * (1 - Math.exp(-dt * (touch > pet ? 3.5 : 1.1))); joy += (Math.min(1, pet * 1.2) - joy) * (1 - Math.exp(-dt * .9))
    m.breath = Math.sin(t * (1.45 - .25 * joy)) * (still ? 0 : 1); sway = Math.sin(t * .43) * .6 + Math.sin(t * .71 + 2) * .4; m.sway = still ? 0 : sway * (.55 + .35 * m.stand)
    m.lean = .5 * Math.sin(t * .31 + 1) + 2.2 * joy
    // direction to the visitor as her chest sees it
    const eye = rig.at[rig.id.head], d = unit(sub(you, [eye[0], eye[1] + 4, eye[2] + 7])), c = seated ? d : turn(inv(rig.held[m.stand > .5 ? 1 : 0].spine01.q), d)
    let wy = Math.atan2(c[0], c[2]), wp = -Math.asin(clamp(d[1], -1, 1))
    if (Math.abs(wy) > 2.3) wy = 0                                         // behind her: she looks ahead again
    if (t > nextLook) { nextLook = t + range(5, 11); if (pet < .1) { away = [range(-.75, .75), range(-.22, .26)]; awayUntil = t + range(.7, 1.8) } }
    const off = t < awayUntil && !still ? 1 : 0, ty = off ? away[0] : wy, tp = off ? away[1] : wp
    // eyes jump first, the head follows at leisure
    const hy = clamp(ty * .82, -far, far), hp = clamp(tp * .72, -.55, .50), quick = 1 - Math.exp(-dt * (off ? 2.6 : 3.4))
    yaw += (hy - yaw) * quick; pitch += (hp - pitch) * quick
    const gx = clamp(ty - yaw, -.48, .48), gy = clamp(tp - pitch, -.34, .36), jump = 1 - Math.exp(-dt * 22)
    ex += (gx + .012 * Math.sin(t * 2.3) * Math.sin(t * 5.1) - ex) * jump; ey += (gy + .008 * Math.sin(t * 3.1) - ey) * jump
    if (t > nextTilt) { nextTilt = t + range(4, 9); tilt = (random() < .5 ? -1 : 1) * range(.03, .24) }
    tiltNow += (tilt - tiltNow) * (1 - Math.exp(-dt * 1.7)); roll = tiltNow * (1 - .5 * joy) + .12 * joy * Math.sin(t * 1.1)
    m.yaw = yaw + .05 * joy * Math.sin(t * 1.3); m.pitch = pitch + .05 * joy; m.roll = roll; m.eyes = [ex * (1 - .7 * joy), ey]
    // blinking: quick ones, doubles, and the slow blink that says "I like you"
    if (t > nextBlink) { kind = random() < .26 + .5 * joy ? 1 : random() < .15 ? 2 : 0; blinkAt = t; blinkTime = kind === 1 ? range(1.1, 1.7) : .24; nextBlink = t + blinkTime + (kind === 2 ? .12 : range(2.2, 5.6)) }
    const b = (t - blinkAt) / blinkTime, shut = b < 0 || b > 1 ? 0 : kind === 1 ? ease(0, .36, b) * (1 - ease(.58, 1, b)) * .97 : ease(0, .32, b) * (1 - ease(.45, 1, b))
    const bliss = ease(.25, .8, joy) * .93, w = (t - wink) / .42, win = w > 0 && w < 1 ? Math.sin(w * Math.PI) : 0
    m.blink = [Math.max(shut, bliss, win), Math.max(shut, bliss)]; m.squint = .10 + .05 * Math.sin(t * .37) + .30 * ease(0, .4, joy)
    ears.forEach((e, i) => {
      if (t > e.next) { e.next = t + range(1.6, 6); if (random() < .45) e.flick = t; else e.goal = range(-.28, .55) }
      const f = (t - e.flick) / .20, flick = f > 0 && f < 1 ? -.75 * Math.sin(f * Math.PI) * (1 + .3 * Math.sin(f * 19)) : 0
      e.v += ((e.goal * (1 - joy) - .55 * joy) - e.v) * (1 - Math.exp(-dt * 7)); m.ears[i] = e.v + flick
    })
    m.shrug = .5 * joy
    return m
  }, wink() { wink = t }, slowBlink() { kind = 1; blinkAt = t; blinkTime = 1.5; nextBlink = t + 4 }, settle(s: boolean) { stand = s ? 1 : 0 } }
}
