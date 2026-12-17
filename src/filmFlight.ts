// One continuous path per film. A phase of 1 is just beyond the windshield,
// not the end of the animation. Recycle only at 2, after the rear fade.
const clamp = (x: number) => Math.min(1, Math.max(0, x))
function smooth(x: number) {
  const t = clamp(x)
  return t*t*(3-2*t)
}

export function projectFlight(slot: number, phase: number, hold: number,
  w: number, h: number, wing: number, top: number, yaw: number, pitch: number, zoom=1, rows=.71*h-top) {
  const lane = slot % 4
  const side = lane % 2 ? 1 : -1
  const focal = h * zoom * Math.sqrt(3) / 2
  const frame = w/2 - wing
  const t = Math.min(phase, 1)
  const rear = phase - t
  // Start under the movie. Continue in angle space once alongside the car
  // so a nearby card never races through a sideways field of view.
  const lateral = frame + wing*(-.15 + 1.25*t - .4*t*t + .7*t**6)
  const start = Math.atan2(lateral,focal)
  // Cubic Hermite arc with matching angular velocity at the join.
  const rate = 4.65*wing*focal/(lateral*lateral+focal*focal)
  const angle = start + (Math.PI-.28-start)*smooth(rear) +
    rear*(1-rear)*(rate*(1-rear)-.36*rear)
  const bearing = yaw + side*angle
  const forward = Math.cos(bearing)
  const row = [.24,.27,.72,.76][lane]
  const elevation = (h/2-top-rows*row)/focal
  const up = elevation*Math.cos(Math.atan2(frame+wing*.5,focal)) +
    .018*Math.sin(phase*Math.PI*2 + lane)
  const sin = Math.sin(pitch), cos = Math.cos(pitch)
  const z = forward*cos + up*sin
  const fade = smooth(phase/.075)*smooth((2-phase)/.16)
  if (z <= .1 || !fade) return null
  const x = w/2 + focal*Math.sin(bearing)/z
  const y = h/2 + focal*(forward*sin - up*cos)/z
  const base = Math.min(.92*wing, .41*h)
  const speedScale = .36 + .87*smooth(phase/1.35) - .74*smooth((phase-1.35)/.65)
  const scale = speedScale / Math.max(.85,z)
  const size = base * (scale + hold*(Math.max(1.05,scale*1.08)-scale))
  if (x < -size*.65 || x > w+size*.65 || y < -size*.4 || y > h+size*.4) return null
  // Keep the actions accessible at the viewport edge. Only draw inward
  // into a wing when looking straight ahead, never pin a card to the camera.
  const centered = 1-smooth(Math.abs(yaw)/.42)
  const target = w/2 + side*(frame + wing/2)
  const inside = Math.min(w-size/2-3, Math.max(size/2+3,x))
  const cx = x + hold*(inside + centered*(target-inside) - x)
  const turn = -.48*Math.atan2(x-w/2,focal)*(1-hold)
  const tilt = .38*Math.atan2(y-h/2,focal)*(1-hold)
  return {x:cx,y,scale:size/base,turn,tilt,fade,focal}
}
