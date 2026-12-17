// Sample once per passage, never once per frame. Driving the waves from
// progress means hover and pause freeze the drift as well as the approach.
export function flight(random = Math.random) {
  return {
    bias: random() * 2 - 1,
    arc: random() * Math.PI * 2,
    sway: random() * Math.PI * 2,
    frequency: 7 + random() * 5,
  }
}

export function streamTiming(slot: number, count: number) {
  const lane = slot % 4
  const size = Math.ceil((count - lane) / 4)
  return {
    phase: ([0.565, 0.408, 0.335, 0.608][lane] + Math.floor(slot / 4) / size) % 1,
    period: [24.3, 21.7, 20.4, 25.9][lane],
  }
}

// Project a billboard using a virtual 26 mm lens on a 36 mm gate. This lens
// is independent of the cabin camera. The last part of the pass fans outward.
export function sidePose(
  side: -1 | 1, t: number, width: number, height: number,
  lower: boolean, path: ReturnType<typeof flight>,
) {
  const top = width <= 760 ? 172 : height > 1500 ? 150 : 120
  const sky = height * 0.62 - top
  if (sky <= 0 || width <= 0 || !Number.isFinite(width + height + t)) {
    return { x: 0, y: 0, width: 0, opacity: 0, tilt: 0, roll: 0 }
  }
  const phase = Math.max(0, Math.min(1, t))
  const sway = Math.sin(path.sway + phase * 8)
  const arc = Math.sin(path.arc + phase * path.frequency)
  // Vary spacing and velocity, preserving the entry and exit points.
  const u = phase + 0.012 * sway * Math.sin(phase * Math.PI)
  const smooth = (v: number) => {
    const n = Math.max(0, Math.min(1, v))
    return n * n * (3 - 2 * n)
  }
  const focal = width * 26 / 36
  const depth = 2.56 * Math.exp(2.01 * (1 - u))
  const verticalLimit = sky * (width > height * 3 || sky < 180 ? 1.99 : 2.45)
  const gate = Math.min(focal * (width <= 760 ? 1.35 : 1), verticalLimit)
  const size = gate / depth * (1.36 - .33*smooth(u))
  const travel = Math.expm1(2.01 * u) / Math.expm1(2.01)
  const lateral = width * (0.117 + 0.383 * (0.58 * travel + 0.42 * u))
  const distance = lateral + 0.56 * size * smooth((u - 0.76) / 0.24)
  const pad = size * 0.357 / sky
  const divide = side < 0 ? 0.43 : 0.475
  const min = lower ? Math.min(divide + pad, 1 - pad) : pad
  // The driver occupies the lower left. Let films descend further once their
  // trailing edge passes the driver's ears. The passenger side has more room.
  const clearance = smooth((distance - size * 0.5 - width * 0.19) / (width * 0.068))
  const ceiling = side < 0 ? Math.min(1, (height * 0.45 - top) / sky) : 0.88
  const bottom = ceiling + (1 - ceiling) * clearance
  const max = Math.max(min, (lower ? bottom : divide) - pad)
  const drift = Math.sin(path.bias * 1.15 + arc * 0.64 + sway * 0.18)
  const level = lower ? 0.46 + travel * 0.09 + drift * 0.44 : 0.51 + drift * 0.46
  return {
    x: width / 2 + side * distance,
    y: top + sky * (min + (max - min) * level),
    width: size,
    opacity: smooth(u / 0.085) * (1 - smooth((u - 0.9) / 0.1)),
    tilt: -side * (22 - 14 * travel + 3 * arc),
    roll: 1.9 * sway + 0.6 * path.bias,
  }
}
