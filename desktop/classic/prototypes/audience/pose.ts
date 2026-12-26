import * as THREE from 'three'
import { POSE, RIG } from './skin'
import type { Member, Script } from './cast'
import type { Guest } from './acting'

export function writeRig(rigs: Float32Array, c: Member, i: number) {
  const put = (k: number, ...v: number[]) => rigs.set(v, (i * RIG + k) * 4)
  put(0, ...c.head); put(1, ...c.jawAt); put(2, ...c.tuftAt); c.eyeAt.forEach((e, k) => put(3 + k, ...e, c.radius[k])); put(6, c.rough[0], c.rough[1], c.iris, c.kind); put(220, ...c.alpha); c.rims.forEach((r, e) => r.forEach((v, k) => put(160 + e * 17 + k, ...v))); put(7, ...c.eyes.map((n) => (n === 'L' ? 1 : n === 'R' ? -1 : 0)))
  c.lids.forEach((l, k) => put(8 + k, ...l)); put(224, ...c.arms.thumb)
}

type Seated = { guest: Guest; member: Member; hue: number[]; seed: number }
export function poseWriter(script: Script, poses: Float32Array) {
  const q = new THREE.Quaternion(), e = new THREE.Euler()
  // Mouths may go a little further than they were built for; that is where the fun is.
  const more: Record<string, number> = { Smile: 1.3, Frown: 1.35, Pout: 1.25, Sneer: 1.25, Smirk: 1.2, 'Cheek puff': 1.2, 'Lower lip': 1.2 }, strong = script.morphs.map((m) => more[m] ?? 1), edge = script.morphs.map((m) => /Brow|Cheek raise/.test(m)) // the lids are sewn to these, so they stay in range
  const mv = script.morphs
  const put = (o: number, a: number, b: number, c: number, d: number) => { poses[o] = a; poses[o + 1] = b; poses[o + 2] = c; poses[o + 3] = d }
  const quat = (o: number, x: number, y: number, z: number) => { q.setFromEuler(e.set(x, y, z, 'ZYX')); put(o, q.x, q.y, q.z, q.w) }
  function write(i: number, s: Seated) {
    const g = s.guest, v = g.v, l = g.look, m = s.member, o = i * POSE * 4
    put(o, g.at.x, g.at.y, g.at.z - v.Slide, g.scale)
    quat(o + 4, -0.24 * v.Nod - l.tip, 0.48 * v.Turn + l.turn, -0.19 * v.Lean)
    put(o + 8, m.jaw * Math.max(-0.06, v['Jaw open']), 0.007 * v.Smile, v['Brow slope'], v['Lid tilt'])
    quat(o + 12, 0.37 * v['Tuft lift'], 0, -0.31 * v['Tuft sway'])
    const up = l.eyeY / 0.32, upper = 0.75 * v['Heavy lid'] + 0.41 * v.Squint + 0.095 * v['Brow knit'] - 0.105 * up - 0.157 * v['Wide eyes'], lower = 0.59 * v.Squint + 0.091 * v['Cheek raise'] + 0.055 * up - 0.157 * v['Wide eyes'], blink = Math.min(1, Math.max(0, v.Blink))
    for (let k = 0; k < m.eyes.length; k++) {
      const n = m.eyes[k], wink = Math.min(1, Math.max(0, n === 'L' ? v['Wink L'] : n === 'R' ? v['Wink R'] : Math.max(v['Wink L'], v['Wink R']))), side = n === 'L' ? 1 : n === 'R' ? -1 : 0
      quat(o + 16 + 4 * k, -l.eyeY, l.eyeX - side * (0.044 + 0.2 * v.Cross), 0)
      put(o + 28 + 4 * k, upper, lower, blink + (1 - blink) * wink, 0.092 * Math.max(blink, wink) ** 2)
    }
    put(o + 40, Math.max(0, v.Hop), 1 + v.Squash, -0.045 * v.Lean, 0.02 * v.Nod)
    quat(o + 44, 0, Math.PI + l.body, 0)
    for (let k = 0; k < mv.length; k++) { const w = (v as Record<string, number>)[mv[k]] * strong[k]; poses[o + 48 + k] = edge[k] ? Math.min(1, Math.max(0, w)) : w }
    poses[o + 50] *= m.seal * (1 - Math.min(1, v['Jaw open']))
    put(o + 72, v.Sick, v.Flush * 0.5, s.hue[0], 0)
    put(o + 80, Math.min(1, Math.max(0, v.Sore)), Math.min(1, Math.max(0, v.Tear)), Math.min(0.62, Math.max(0.15, 0.40 + 0.22 * v.Dilate - 0.25 * v.Contract)), s.seed)
    put(o + 76, (m.size[0] / 2) * g.scale, m.size[1] * g.scale, 1, (m.size[2] / 2) * g.scale)
  }
  return write
}
