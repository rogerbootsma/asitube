import type { Frame } from '../stage'

// All timings use scene seconds. No timers run in a hidden or unloaded venue.
const ease = (n: number) => {
  const u = Math.max(0, Math.min(1, n))
  return u * u * (3 - 2 * u)
}
const pulse = (t: number, attack: number, hold: number, release: number) =>
  ease(t / attack) * (1 - ease((t - attack - hold) / release))

export function animalLife(random = Math.random) {
  const range = (low: number, high: number) => low + (high - low) * random()
  let previous = -1, joined = false, hello = 0, focus = ''
  let welcome = -10, perk = -10, lookX = 0, lookY = 0
  const offset = range(0, 6.28)
  function trigger(min: number, max: number) {
    let next = 0, last = -60
    return (t: number, reset: boolean, enabled = true) => {
      if (reset) {
        next = t + range(min, max)
        last = -60
      } else if (t >= next && enabled) {
        last = t
        next = t + range(min, max)
      }
      return t - last
    }
  }
  const flick = trigger(2.1, 6.6), sniff = trigger(3.2, 8.5), blink = trigger(3.5, 7.8)
  const mirror = trigger(15, 20), relax = trigger(10, 23)
  const notice = trigger(7, 14)
  const roadside = trigger(4.2, 8.6), shuffle = trigger(6.5, 14)
  let side = 0, reach = 0, linger = 0, elevation = 0
  let scan = 0, shoulder = 0, hip = 0, weight = 0, tempo = 1
  let headYaw = 0, headPitch = 0, headRoll = 0, roadTurn = 0
  let seatTime = 0
  let tracking = '', until = 0, interest = 0, depth = 1
  let ear = 1, duration = 4, rest = 0, glance = 0
  return (f: Frame, turning = 0) => {
    const t = f.t ?? 0
    const reset = previous < 0 || t < previous || t - previous > 1 || f.reduced
    const dt = reset ? 0 : t - previous
    previous = t
    const motion = f.reduced ? 0 : 1
    // Let the screen lead, then ease the driver's weight into the cushion.
    // Reverse from the current pose when someone returns to Flow early.
    seatTime = f.reduced ? Number(!!f.watching) :
      Math.min(1, Math.max(0, seatTime + dt * (f.watching ? .59 : -1.02)))
    const cinema = ease((seatTime - .075) / .925)
    if (reset) {
      lookX = lookY = rest = glance = 0
      welcome = perk = -10
      focus = ''
      tracking = ''
      interest = 0
      side = scan = shoulder = hip = 0
      headYaw = headPitch = headRoll = roadTurn = 0
    }
    if (f.passenger && (!joined || hello !== f.hello)) welcome = t
    joined = !!f.passenger
    hello = f.hello
    const age = t - welcome
    const greeting = pulse(age, .56, 1.28, .76) * motion
    const nod = pulse(age - .67, .33, .05, .49) * motion
    // Choose once, then follow that film's live coordinates until it passes.
    // A hover or a social gesture always wins over idle curiosity.
    const cards = f.passingCards
    const available = !f.watching && !f.focusCard && !greeting && !turning &&
      !f.reduced && glance < .05 && cards && cards.length > 0
    const sinceNotice = notice(t, reset, !!available)
    if (available && !sinceNotice) {
      const duration = range(1.65, 3.25)
      const options = cards.filter(c => Math.abs(c.x) < .82 && (c.secondsLeft ?? Infinity) >= duration)
      if (options.length) {
        tracking = options[Math.floor(random() * options.length)].key
        until = t + duration
      }
    }
    if (!available || t >= until) tracking = ''
    const chosen = tracking ? cards?.find(card => card.key === tracking) : undefined
    if (!chosen) tracking = ''
    const target = f.focusCard ?? chosen
    if (target && target.key !== focus) perk = t
    focus = target?.key ?? ''
    const follow = 1 - Math.exp(-dt * (f.focusCard ? 7 : 5.4))
    interest += (Number(!!target) - interest) * follow
    lookX += ((target?.x ?? 0) - lookX) * follow
    lookY += ((target?.y ?? 0) - lookY) * follow
    const flickAge = flick(t, reset)
    if (!flickAge) ear = f.passingSide || (random() < .5 ? 1 : -1)
    const twitch = pulse(flickAge, .105, .055, .29) * motion
    const sniffAge = sniff(t, reset)
    const quiver = pulse(sniffAge, .12, .29, .27) * Math.sin(sniffAge * 29) * motion
    const eyes = blink(t, reset)
    const safe = !turning && !greeting && !f.focusCard
    const check = mirror(t, reset, safe && !f.watching)
    glance += ((safe && !f.watching ? pulse(check, .47, .82, .56) : 0) - glance) * (1 - Math.exp(-dt * 15))
    const shift = relax(t, reset, safe && !f.watching)
    if (!shift) {
      duration = range(4.5, 8)
      depth = range(.8, 1)
    }
    const wantRest = pulse(shift, 1.48, duration, 1.4) * (1 - ease(Math.abs(f.bend) / .48)) * (1-cinema)
    rest += (wantRest - rest) * (1 - Math.exp(-dt * 6))
    const attention = motion * (1 - Math.max(greeting, glance, turning))
    const alert = attention * ((target ? .34 : 0) + .66 * pulse(t - perk, .2, .28, .63))
    const breath = Math.sin(t * (2 * Math.PI / 4.5) + offset) * motion
    // The paw comes to rest before the weight sinks back. A small second
    // adjustment and a slower exhale keep the resting pose from going rigid.
    const sink = rest * ease((shift - .64) / 1.65) * depth *
      (1 - .34 * Math.max(greeting, glance, turning, interest * .5))
    // Let the driver check the scenery even on an empty road. A glance
    // starts in the neck, drifts a little, then the shoulders catch up.
    const free = safe && !f.watching && !target && glance < .05
    const roadAge = roadside(t, reset, free && interest < .08)
    if (!roadAge) {
      side = side && random() < .78 ? -side : random() < .5 ? -1 : 1
      reach = side < 0 ? range(.68, 1.01) : range(.49, .78)
      linger = range(.48, 1.55)
      elevation = range(-.06, .105)
    }
    const arc = pulse(roadAge, .74, linger, 1.04)
    const drift = .045 * Math.sin(t * 1.14 + offset) + .028 * Math.sin(t * .56)
    const roadYaw = side * reach * arc * (1 - .11 * ease(roadAge - .76))
    const road = free ? roadYaw + drift + .21 * f.bend : 0
    scan += (road - scan) * (1 - Math.exp(-dt * (free ? 6 : 9)))
    shoulder += (scan - shoulder) * (1 - Math.exp(-dt * 3.3))
    // A second, faster response lets a turn gather speed instead of
    // snapping when a hovered tile interrupts a look the other way.
    const catchUp = 1 - Math.exp(-dt * 11)
    headYaw += (lookX * .68 - interest * .16 - headYaw) * catchUp
    headPitch += (lookY * .21 - headPitch) * catchUp
    headRoll += (lookX * .123 - headRoll) * catchUp
    roadTurn += (scan - roadTurn) * catchUp
    const looking = roadTurn * attention
    // One hip lifts, rocks across the cushion, then settles with a smaller
    // correction. The seat takes the weight before the chest and head move.
    const adjust = shuffle(t, reset, safe && !f.watching && glance < .1)
    if (!adjust) {
      weight = range(.76, 1.14) * (random() < .5 ? -1 : 1)
      tempo = range(.76, 1.18)
    }
    const a = adjust * tempo
    const rock = pulse(a,.44,.03,.62) - .68 * pulse(a-.62,.53,.06,.7)
      + .26 * pulse(a-1.42,.39,.02,.65)
    hip += (weight * rock - hip) * (1 - Math.exp(-dt * 5.2))
    const wiggle = hip * attention
    const lift = motion * Math.abs(weight) * (pulse(a,.39,.01,.55) + .46 * pulse(a-.75,.41,.02,.6))
    const sway = motion * (.036 + .084 * sink) *
      (Math.sin(t * .81 + offset) + .43 * Math.sin(t * 1.31)) +
      attention * (.155 * shoulder + .19 * hip)
    return {
      breath, rest, greeting, nod, glance, quiver, sink, sway, tracking, wiggle, lift, cinema,
      scan: looking,
      gaze: -.31 * ease(turning) * (1 - greeting) * motion,
      tail: motion * (.72 * Math.sin(t * 1.09 + offset) + .28 * Math.sin(t * 1.79)),
      wheel: motion * (.021 * Math.sin(t * 1.26 + offset) + .009 * Math.sin(t * 2.22)),
      left: .3 * alert + (ear < 0 ? .43 * twitch : 0) + .16 * greeting,
      right: .3 * alert + (ear > 0 ? .43 * twitch : 0) + .16 * greeting,
      blink: motion * Math.max(pulse(eyes, .105, .04, .16), pulse(age - .65, .31, .12, .39)),
      yaw: headYaw * attention,
      pitch: headPitch * attention + elevation * Math.abs(looking) + .026 * wiggle,
      roll: headRoll * attention - .105 * looking - .108 * wiggle,
    }
  }
}

export type Life = ReturnType<ReturnType<typeof animalLife>>
