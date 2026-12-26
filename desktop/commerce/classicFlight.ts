// Use the very same view-projection matrix as the room, including lens shift.
// The stage owns the binding, so a late load cannot move another venue's cards.
export const classicViews = new WeakMap<Element, ArrayLike<number>>()

const ease = (t: number) => t * t * (3 - 2 * t)
export function aislePoint(slot: number, phase: number) {
  const t = phase * .5
  const side = slot % 2 ? 1 : -1
  const spread = ease(Math.min(1, t * 2))
  // From just in front of the curtain to the two 4.38 m aisles.
  const x = side * (1.7 + 2.68 * spread)
  const z = -10.6 + 17.45 * t * (.66 + .34*t)
  const y = (slot % 4 < 2 ? 5.2 - .81*t : 2.86 + .58*t)
    + .06 * Math.sin(phase*Math.PI*2 + slot)
  return {x,y,z}
}

export function projectAisle(m: ArrayLike<number>, slot: number, phase: number, w: number, h: number, base: number) {
  const {x,y,z} = aislePoint(slot, phase)
  const depth = m[3]*x + m[7]*y + m[11]*z + m[15]
  if (depth <= .3 || phase <= 0 || phase >= 2) return null
  const cx = w/2 * (1 + (m[0]*x + m[4]*y + m[8]*z + m[12])/depth)
  const cy = h/2 * (1 - (m[1]*x + m[5]*y + m[9]*z + m[13])/depth)
  const focal = w/2 * Math.hypot(m[0],m[4],m[8])
  const width = Math.min(1.16*base, 2.42*focal/depth)
  if (cx < -width*.6 || cx > w+width*.6 || cy < -width*.4 || cy > h+width*.4) return null
  const fade = ease(Math.min(1, phase/.09, (2-phase)/.13))
  return {x:cx,y:cy,scale:width/base,turn:0,tilt:0,fade,focal}
}
