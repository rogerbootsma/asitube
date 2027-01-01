// The people in the room: who they are, how they get about, where they sit and
// how they behave towards each other.
import * as THREE from './engine.js'
import { buildPerson, OUTFITS, B } from './builder.js'
import { makeMesh, makeColours, random, FACE } from './look.js'
import { pose, mix, stand, walk, sit, between, stride, solve, gestures, ease, CHAIR, LEGS, ARMS, restsOn } from './move.js'
import { pace as clothPace } from './cloth.js'
import data from './bases.js'
const bases = data.people

const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const turnTo = (a, b) => ((((b - a) % TAU) + TAU + Math.PI) % TAU) - Math.PI
export const names = { f: ['Mira', 'Ava', 'Lena', 'Noor', 'Ines', 'Zuri', 'Pia', 'Yuki', 'Rosa', 'Elif', 'Sana', 'Cleo'], m: ['Felix', 'Omar', 'Jonas', 'Kenji', 'Mateo', 'Tariq', 'Luca', 'Anton', 'Kofi', 'Emil'] }

// `stay`: everybody keeps the seat that was chosen for them and nobody walks about.
export function createCrowd({ places, lightGLSL, lightUniforms, group, shadows, stay = false }) {
  const people = [], taken = new Map()
  const look = { tone: 'bright', patches: false, style: 0 }
  const rnd = random((Date.now() & 0xffffff) || 7)
  const pick = (a) => a[Math.floor(rnd() * a.length)]

  // ---- the floor and the ways across it ---------------------------------
  const zoneOf = (z) => (z < -3.6 ? -1 : clamp(Math.floor((z + 3.6) / 1.8), 0, 5))
  const laneZ = (row) => -3.6 + 1.8 * row + 0.45
  const inAisle = (x) => Math.abs(x) > 3.72 && Math.abs(x) < 5.04
  const groundAt = (x, z) => (inAisle(x) ? 0.12 * clamp(Math.floor((z + 3.0) / 0.6) + 1, 0, 15) : 0.36 * clamp(Math.floor((z + 3.6) / 1.8), 0, 5))
  // Seats fill the back part of every step; you cannot stand in them.
  const blocked = (x, z) => {
    if (Math.abs(x) > 5.85 || z < -8.6 || z > 7.7) return true
    const r = Math.floor((z + 3.6) / 1.8)
    if (r < 0 || r > 5 || inAisle(x)) return false
    const d = z - (-3.6 + 1.8 * r)
    return d > 0.82 && (Math.abs(x) < 3.62 || Math.abs(Math.abs(x) - 5.55) < 0.48)
  }
  function route(a, to) {
    const za = zoneOf(a.z), zb = zoneOf(to.z)
    if (za === zb) return [to]
    const ax = (a.x + to.x >= 0 ? 1 : -1) * (4.38 + (rnd() - 0.5) * 0.4), out = []
    const z0 = za < 0 ? Math.max(a.z, -4.6) : laneZ(za), z1 = zb < 0 ? Math.min(to.z, -4.2) : laneZ(zb)
    if (za >= 0 && !inAisle(a.x)) out.push({ x: a.x, z: z0 })
    out.push({ x: ax, z: z0 }, { x: ax, z: z1 })
    if (zb >= 0) out.push({ x: to.x, z: z1 })
    out.push(to)
    return out
  }
  const spot = () => { const r = Math.floor(rnd() * 8) - 2; return r < 0 ? { x: (rnd() - 0.5) * 9.6, z: -7.9 + rnd() * 3.6 } : { x: (rnd() - 0.5) * 6.8, z: laneZ(Math.min(5, r)) + (rnd() - 0.5) * 0.3 } }

  // ---- people ------------------------------------------------------------
  function dress(p, o = {}) {
    p.i = o.i ?? p.i; p.seed = o.seed ?? p.seed; p.outfit = o.outfit ?? p.outfit
    const base = bases[p.i], built = buildPerson(base, p.outfit, data.hand)
    const l = p.look ?? look
    const mesh = makeMesh(built, makeColours(p.seed, { male: base.sex === 'm', tone: l.tone, patches: l.patches }), l.style, lightGLSL, lightUniforms, p.you)
    if (p.mesh) { group.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.dispose() }
    p.mesh = mesh; p.P = built.P; p.female = base.sex === 'f'; p.who.female = p.female; p.who.body = built.body
    // where the eyes are, measured from the joint they turn about
    p.eyes = built.eyes.reduce((s, [v]) => s.map((x, k) => x + built.V[v][k] / built.eyes.length), [0, 0, 0]).map((x, k) => x - built.P[B.head][k])
    group.add(mesh)
  }
  function randomLook(sex, avoid = []) {
    const list = bases.map((b, i) => [b, i]).filter(([b]) => b.sex === sex)
    const i = pick(list)[1], all = Object.keys(OUTFITS[sex])
    let outfit = pick(all); for (let k = 0; k < 6 && avoid.includes(outfit); k++) outfit = pick(all)
    return { i, outfit, seed: 1 + Math.floor(rnd() * 100000) }
  }
  function add(o = {}) {
    const sex = o.sex ?? (rnd() < 0.5 ? 'f' : 'm')
    const p = {
      ...randomLook(sex, people.map((q) => q.outfit)), name: pick(names[sex].filter((n) => !people.some((q) => q.name === n))) ?? 'Guest',
      at: new THREE.Vector3(), yaw: Math.PI, path: [], seat: -1, want: -1, sat: 0, phase: rnd(), speed: 0,
      who: { a: rnd(), b: rnd(), style: Math.floor(rnd() * 3), hands: rnd() < 0.5 ? 0 : 1, side: 1, female: sex === 'f' },
      pose: pose(), goal: pose(), t: rnd() * 40, blink: 1 + rnd() * 4, lids: 0, smile: 0, jaw: 0, brow: 0, mood: 0, gesture: null,
      head: [0, 0], gaze: [0, 0], glance: [0, 0], nextGlance: 0, move: 0, legs: 0, legsWas: 0, legsK: 1, arms: 0, armsWas: 0, armsK: 1, shift: 6 + rnd() * 25, hold: 0, holdWas: 0, holdK: 1, face: new Float32Array(FACE.length), skew: 0, whim: null, nextWhim: 2 + rnd() * 6, voice: { t: 0, d: 0, left: 0, beat: 0, shape: {} }, target: null, lookFor: 0, plan: 3 + rnd() * 20, npc: !o.you, you: !!o.you, greeted: new Map(), with: null,
    }
    if (o.who) Object.assign(p, o.who)
    p.turn = people.length; people.push(p); dress(p); settle(p); p.legsK = p.armsK = 1
    return p
  }
  // A way of sitting that suits the person; later they change it, one thing at a time.
  // An armrest belongs to one person at a time: whoever has it keeps it, the neighbour finds another way to sit.
  const free = (p, arms) => {
    if (p.you && arms === 5) return false // one's own eyes stay above one's own chair
    const sides = restsOn(p.who, arms); if (!sides.length || p.seat < 0) return true
    for (const q of neighbours(p)) { const side = places[q.seat].x < places[p.seat].x ? 1 : -1; if (arms === 5 && sides.includes(side)) return false; if (sides.includes(side) && [q.arms, ...(q.armsK < 1 ? [q.armsWas] : [])].some((a) => restsOn(q.who, a).includes(-side))) return false }
    return true
  }
  // Another way to hold the arms. In the middle of a change they turn back the way they came, so nothing ever jumps.
  const armsTo = (p, to) => { if (p.armsK < 1) { [p.arms, p.armsWas] = [p.armsWas, p.arms]; p.armsK = 1 - p.armsK } else { p.armsWas = p.arms; p.arms = to; p.armsK = 0 } }
  function settle(p, all = false) {
    const f = p.female, r = all ? 0.5 : rnd()
    if (r < 0.62 && p.legsK >= 1) { const to = f ? pick([0, 1, 2, 3, 3, 4]) : pick([0, 0, 1, 1, 2, 3]); if (to !== p.legs) { p.legsWas = p.legs; p.legs = to; p.legsK = 0 } }
    if (r > 0.45 && p.armsK >= 1) {
      const ways = (f ? [0, 1, 1, 2, 3, 3, 4, 4, 5, 6] : [0, 0, 1, 2, 3, 3, 4, 4, 5, 6, 6]).filter((a) => a !== p.arms && free(p, a)), to = pick(ways)
      armsTo(p, to)
    }
  }
  function remove(p) { leaveSeat(p, true); group.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.dispose(); people.splice(people.indexOf(p), 1) }
  function place(p, x, z, yaw = Math.PI) { p.mesh?.userData.cloth?.reset(); leaveSeat(p, true); p.at.set(x, groundAt(x, z), z); p.yaw = yaw; p.path = []; p.want = -1 }
  const front = (seat) => ({ x: places[seat].x, z: places[seat].z - CHAIR.stand })
  function sitAt(p, seat, at_once = false) {
    if (taken.has(seat) && taken.get(seat) !== p) return false
    if (p.seat === seat) return true
    leaveSeat(p); taken.set(seat, p); p.want = seat
    if (at_once) { p.want = -1; p.seat = seat; p.sat = 1; p.path = []; p.yaw = Math.PI; const f = front(seat); p.at.set(f.x, places[seat].y, f.z); p.pose = sit(p.t, p.who, p.legs, p.arms); p.mesh.userData.cloth?.reset() }
    else { p.path = route(p.at, front(seat)) }
    return true
  }
  function leaveSeat(p, at_once = false) {
    const s = p.seat >= 0 ? p.seat : p.want
    if (s >= 0 && taken.get(s) === p) taken.delete(s)
    if (p.seat >= 0) { const f = front(p.seat); p.at.set(f.x, places[p.seat].y, f.z); if (!at_once) p.rising = p.seat }
    p.seat = -1; p.want = -1; if (at_once) { p.sat = 0; p.rising = undefined }
  }
  const go = (p, to) => { leaveSeat(p); if (blocked(to.x, to.z)) return false; p.path = route(p.at, to); return true }
  const freeSeats = () => places.map((s) => s.id).filter((id) => !taken.has(id))
  const neighbours = (p) => (p.seat < 0 ? [] : people.filter((q) => q !== p && q.seat >= 0 && q.mesh.visible && places[q.seat].row === places[p.seat].row && Math.abs(places[q.seat].x - places[p.seat].x) < 1.0))

  // ---- manners -----------------------------------------------------------
  function act(p, name, delay = 0) { 
    if (!gestures[name]) return
    if (p.seat >= 0 && p.arms > 4 && ['talk', 'wave', 'clap', 'stretch', 'hair', 'wow', 'lean'].includes(name)) { armsTo(p, pick([0, 4])); p.shift = Math.max(p.shift, 8) } // first the hands come free
    const g = p.gesture; if (g && g.t > 0 && g.k > 0.02) p.leaving = g; p.gesture = { name, t: -delay, k: 0 } } // a gesture that is cut short fades away
  function notice(p, q, seconds, smile = 0.8) { p.target = q; p.lookFor = seconds; p.mood = Math.max(p.mood, smile) }
  // Somebody has just sat down: those next to them make room, look and say hello.
  function arrived(p) {
    const next = neighbours(p)
    if (!free(p, p.arms)) { p.arms = pick([0, 1, 4]); p.armsWas = p.arms }
    for (const q of next) {
      if (q.arms === 5 && !free(q, 5)) armsTo(q, pick([0, 1, 4])) // sits up to make room
      const side = Math.sign(places[p.seat].x - places[q.seat].x)
      notice(q, p, 3 + rnd() * 2, 1)
      const way = pick(['nod', 'nod', 'wave', 'talk', 'lean'])
      q.who.side = way === 'lean' ? -side : side; act(q, way, 0.5 + rnd() * 0.7)
      if (p.npc) { notice(p, q, 3, 0.8); act(p, 'nod', 1.6 + rnd()) }
      if (rnd() < 0.6) q.with = p
    }
    if (next.length && p.npc) p.with = next[0]
  }
  let hall = 6
  function behave(p, dt) {
    p.plan -= dt
    if (p.seat >= 0) {
      const next = neighbours(p)
      if (p.plan < 0) {
        p.plan = 3 + rnd() * 9
        if (next.length && rnd() < 0.6) {
          const q = pick(next)
          if (rnd() < 0.65) { p.with = q; q.with = p; notice(p, q, 4); notice(q, p, 4, 0.5); act(p, 'talk'); act(q, rnd() < 0.4 ? 'laugh' : 'nod', 2.4) }
          else { notice(p, q, 1.8, 0.4) }
        } else if (rnd() < 0.3) { p.target = pick(people.filter((q) => q !== p && q.mesh.visible)) ?? null; p.lookFor = 1.5 + rnd() * 2 }
        else if (rnd() < 0.12) act(p, pick(p.female ? ['stretch', 'laugh', 'hair', 'hair'] : ['stretch', 'laugh', 'nod']))
        // some stretch their legs again, so the room keeps moving
        const crowded = people.filter((q) => q.seat >= 0).length > people.length * 0.65
        if (!stay && crowded && rnd() < (next.length ? 0.05 : 0.14)) { leaveSeat(p); p.plan = 2 + rnd() * 3; p.path = route(p.at, spot()) }
      }
    } else if (p.want < 0 && !p.path.length && p.plan < 0) {
      p.plan = 4 + rnd() * 10
      const r = rnd()
      if (r < 0.34) p.path = route(p.at, spot())
      else if (r < 0.5 && freeSeats().length && people.filter((q) => q.seat >= 0 || q.want >= 0).length < people.length * 0.65) {
        // happiest next to somebody, or with a good view
        const free = freeSeats(), cosy = free.filter((id) => [...taken.keys()].some((t) => places[t].row === places[id].row && Math.abs(places[t].x - places[id].x) < 1))
        sitAt(p, rnd() < 0.5 && cosy.length ? pick(cosy) : pick(free))
      } else {
        const q = pick(people.filter((q) => q !== p && q.seat < 0 && !q.path.length && q.at.distanceTo(p.at) < 2.2))
        if (q) { p.with = q; q.with = p; q.plan = p.plan; notice(p, q, p.plan); notice(q, p, p.plan, 0.6); act(p, 'talk'); act(q, pick(['nod', 'laugh', 'nod', 'talk']), 2.2) }
        else if (r > 0.9) act(p, pick(p.female ? ['stretch', 'hair', 'hair'] : ['stretch', 'tilt']))
      }
    }
  }

  // ---- the voice ----------------------------------------------------------
  // Speech without words: syllables of a consonant and a vowel, in phrases with a breath between.
  const VOWELS = [{ jaw: 0.72, wide: 0.10 }, { jaw: 0.36, wide: 0.62 }, { jaw: 0.16, wide: 0.85 }, { jaw: 0.50, pucker: 0.62 }, { jaw: 0.18, pucker: 0.95 }, { jaw: 0.42 }], CLOSED = [{ press: 1 }, { jaw: 0.10, wide: 0.25 }, { jaw: 0.08, pucker: 0.35 }, { jaw: 0.14 }]
  function speak(p, dt) {
    const v = p.voice; v.t += dt; v.beat *= Math.exp(-dt * 7)
    if (v.t > v.d) {
      v.t = 0
      if (v.left-- <= 0) { v.left = 3 + Math.floor(rnd() * 7); v.d = 0.28 + rnd() * 0.45; v.a = v.b = { press: 0.15 }; v.soft = 0; return }
      v.d = 0.13 + rnd() * 0.11; v.a = rnd() < 0.4 ? CLOSED[0] : pick(CLOSED); v.b = pick(VOWELS); v.soft = 0.65 + rnd() * 0.45
      if (rnd() < 0.30) { v.beat = 1; v.d += 0.07; v.soft = 1.1 }
    }
  }
  const slow = noise1()
  function noise1() { const o = Array.from({ length: 64 }, rnd); return (t) => { const i = Math.floor(t), f = t - i, a = o[((i % 64) + 64) % 64], b = o[(((i + 1) % 64) + 64) % 64]; return (a + (b - a) * f * f * (3 - 2 * f)) * 2 - 1 } }

  function step(p, dt) {
    p.t += dt
    // ---- getting about
    let moving = false; const pace = p.you ? 1.30 : p.female ? 1.02 : 1.10
    if (p.steer && p.sat < 0.02) { // walking with the keys while looking out of one's own eyes: the body faces where one looks
      const l = Math.hypot(p.steer.x, p.steer.z), ahead = p.aim ? p.aim.yaw : Math.atan2(p.steer.x, p.steer.z), rel = turnTo(ahead, Math.atan2(p.steer.x, p.steer.z)), back = Math.abs(rel) > 1.75, legs = clamp(back ? turnTo(Math.PI, rel) : rel, -1.0, 1.0)
      p.path = []; p.yaw += clamp(turnTo(p.yaw, ahead + legs) * 9, -5, 5) * dt
      p.speed += (pace * (back ? 0.62 : 1 - 0.18 * Math.abs(Math.sin(rel))) - p.speed) * Math.min(1, dt * 6)
      const s = p.speed * dt, dx = (p.steer.x / l) * s, dz = (p.steer.z / l) * s, free = (mx, mz) => !blocked(p.at.x + mx * 12, p.at.z + mz * 12) && !blocked(p.at.x + mx, p.at.z + mz)
      const [mx, mz] = [[dx, dz], [dx, 0], [0, dz]].find(([a, b]) => (a || b) && free(a, b)) ?? [0, 0], gone = Math.hypot(mx, mz)
      p.at.x += mx; p.at.z += mz; if (gone > s * 0.15) { p.phase = (p.phase + ((back ? -gone : gone) / stride(p.who, p.speed / pace)) + 1) % 1; moving = true } else p.speed *= 0.5
    } else if (p.aim && p.seat < 0 && p.sat < 0.02 && !p.path.length && !p.arriving) { // standing: the head turns alone, until the feet have to follow
      const off = turnTo(p.yaw, p.aim.yaw); if (Math.abs(off) > 0.95) p.turning = true; if (Math.abs(off) < 0.12) p.turning = false
      if (p.turning) { p.yaw += clamp(off * 4, -3.6, 3.6) * dt; p.phase += dt * 0.85; p.speed += (0.3 - p.speed) * Math.min(1, dt * 7); moving = true }
    }
    if (p.path.length && p.sat < 0.02) {
      const to = p.path[0], dx = to.x - p.at.x, dz = to.z - p.at.z, d = Math.hypot(dx, dz), end = p.path.length === 1
      if (d < (end ? 0.05 : 0.16)) { p.path.shift(); if (!p.path.length && p.want >= 0) p.arriving = true } else {
        const want = Math.atan2(dx, dz), off = turnTo(p.yaw, want), turn = clamp(off * 6, -4.2, 4.2); p.yaw += turn * dt; p.lean = (p.lean ?? 0) + (clamp(-turn * p.speed * 0.030, -0.09, 0.09) - (p.lean ?? 0)) * Math.min(1, dt * 6)
        const pull = pace * clamp((end ? d * 2.4 : 3) + 0.22, 0, 1) * clamp(Math.cos(off) * 1.3, 0.05, 1); p.speed += (pull - p.speed) * Math.min(1, dt * 5)
        const s = Math.min(d, p.speed * dt); p.at.x += (dx / d) * s; p.at.z += (dz / d) * s; p.phase += s / stride(p.who, p.speed / pace); moving = true
      }
    }
    if (!moving) { p.speed *= Math.exp(-dt * 9); p.lean = (p.lean ?? 0) * Math.exp(-dt * 6) }
    if (p.arriving) { // turn round in front of the chair, then sit down
      const off = turnTo(p.yaw, Math.PI); p.yaw += clamp(off * 5, -3.4, 3.4) * dt; if (Math.abs(off) > 0.3) { p.phase += dt * 0.85; moving = true; p.speed += (0.3 - p.speed) * Math.min(1, dt * 7) }
      if (Math.abs(off) < 0.06) { p.arriving = false; p.seat = p.want; p.want = -1; p.yaw = Math.PI; p.plan = 2 + rnd() * 6; settle(p); p.legsK = p.armsK = 1; arrived(p) }
    }
    const down = p.seat >= 0 ? 1 : 0
    p.sat = clamp(p.sat + (down ? dt / 1.35 : -dt / 1.15), 0, 1)
    if (p.sat === 0) p.rising = undefined
    const seatNo = p.seat >= 0 ? p.seat : p.rising, seatK = ease(p.sat), at = p.at
    if (seatNo !== undefined && p.sat > 0) { const f = front(seatNo), k = Math.min(1, dt * 8); at.x += (f.x - at.x) * k; at.z += (f.z - at.z) * k; at.y += (places[seatNo].y - at.y) * k; p.yaw += turnTo(p.yaw, Math.PI) * k } else {
      const sx = Math.sin(p.yaw) * 0.28, sz = Math.cos(p.yaw) * 0.28, g = moving ? (groundAt(at.x + sx, at.z + sz) + groundAt(at.x - sx, at.z - sz) + groundAt(at.x, at.z)) / 3 : groundAt(at.x, at.z); at.y += clamp((g - at.y) * Math.min(1, dt * 7), -dt * 0.95, dt * 0.95)
    }
    // ---- the body
    p.move = clamp(p.move + (moving ? dt / 0.30 : -dt / 0.34), 0, 1)
    p.holdK = Math.min(1, p.holdK + dt / 0.9); p.legsK = Math.min(1, p.legsK + dt / 1.5); p.armsK = Math.min(1, p.armsK + dt / (p.arms === 5 || p.armsWas === 5 ? 1.7 : 1.2))
    p.shift -= dt; if (p.shift < 0) { if (p.seat >= 0 && p.gesture) p.shift = 2; else if (p.seat >= 0) { p.shift = 9 + rnd() * 26; settle(p) } else { p.shift = 6 + rnd() * 14; p.holdWas = p.hold; p.hold = moving ? 0 : pick(p.female ? [0, 0, 1, 2] : [0, 0, 0, 2]); p.holdK = 0 } }
    p.who.seated = p.sat > 0.5
    let g = pose()
    if (p.sat < 1) {
      if (p.move < 1) { stand(p.t, p.who, g, p.holdK < 1 && p.holdWas ? p.holdWas : p.hold); if (p.holdK < 1) { const a = stand(p.t, p.who, pose(), p.holdWas), b = stand(p.t, p.who, pose(), p.hold); g = mix(a, b, ease(p.holdK)) } }
      if (p.move <= 0) p.steps = null
      if (p.move > 0) {
        const cy = Math.cos(p.yaw), sy = Math.sin(p.yaw), w = walk(p.phase, p.who, clamp(p.speed / pace, 0.15, 1.1), pose(), (s, x, z, air, ahead) => {
          // A foot on the floor stays on the very same spot, also while the body turns over it; it is set straight again
          // in the air. The height of the floor is looked up when it lands, so it never flickers on the edge of a stair.
          const all = (p.steps ??= {}), wx = at.x + sy * z + cy * x, wz = at.z + cy * z - sy * x, high = (u, v) => Math.max(groundAt(u, v), groundAt(u + sy * 0.10, v + cy * 0.10))
          const f = (all[s] ??= { x: wx, z: wz, yaw: p.yaw, h: high(wx, wz), to: null, off: [0, 0, 0, 0, 0] }), o = f.off
          if (air < 0) {
            if (f.to !== null) { f.x = wx + cy * o[0] + sy * o[1]; f.z = wz - sy * o[0] + cy * o[1]; f.yaw = p.yaw + o[2]; f.h = f.to; f.to = null }
            const dx = f.x - wx, dz = f.z - wz; o[0] = cy * dx - sy * dz; o[1] = sy * dx + cy * dz; o[2] = turnTo(p.yaw, f.yaw)
            const far = Math.hypot(o[0], o[1]); if (far > 0.24) { const k = 0.24 / far; o[0] *= k; o[1] *= k; f.x = wx + cy * o[0] + sy * o[1]; f.z = wz - sy * o[0] + cy * o[1] }
            if (Math.abs(o[2]) > 0.75) { o[2] = Math.sign(o[2]) * 0.75; f.yaw = p.yaw + o[2] }
            o[3] = f.h - at.y; o[4] = 0
          } else {
            const fade = Math.exp(-dt * 15 * Math.min(1, Math.min(air, 1 - air) * 4 + 0.05)); for (let c = 0; c < 3; c++) o[c] *= fade
            const to = high(at.x + sy * ahead + cy * x, at.z + cy * ahead - sy * x); f.to = f.to === null ? to : f.to + clamp(to - f.to, -dt * 1.5, dt * 1.5)
            o[3] = f.h + (f.to - f.h) * ease(clamp((air - 0.05) / 0.7, 0, 1)) - at.y; o[4] = Math.max(0, f.to - f.h) * Math.sin(Math.PI * air) * 0.45
          }
          return o
        })
        // the hips sink gently for a step down
        p.dip = p.move < 0.05 || p.dip === undefined ? w.off[1] : p.dip + (w.off[1] - p.dip) * Math.min(1, dt * 11); w.off[1] = p.dip
        w.r[B.hips][2] += p.lean ?? 0; g = mix(g, w, ease(p.move), g)
      }
    }
    if (seatK > 0) {
      let s = sit(p.t, p.who, p.legs, p.arms)
      if (p.legsK < 1 || p.armsK < 1) {
        // legs and arms each go their own pace, the trunk goes along with both, and a foot is lifted when it moves
        const e = ease(p.legsK), ea = ease(p.armsK), legsTo = (arms) => (p.legsK < 1 ? mix(sit(p.t, p.who, p.legsWas, arms), arms === p.arms ? s : sit(p.t, p.who, p.legs, arms), e) : arms === p.arms ? s : sit(p.t, p.who, p.legs, arms))
        const a = p.legsK < 1 ? sit(p.t, p.who, p.legsWas, p.arms) : s, q = p.armsK < 1 ? mix(legsTo(p.armsWas), legsTo(p.arms), ea) : legsTo(p.arms)
        if (p.legsK < 1) for (const side of 'LR') { const far = Math.hypot(a.foot[side][1] - s.foot[side][1], a.foot[side][3] - s.foot[side][3]); q.foot[side][2] += Math.sin(e * Math.PI) * Math.min(0.10, far * 0.5) }
        q.lift = s.lift ?? a.lift; s = q
      }
      // Nobody moves only a leg: the whole body eases forward, comes up a little and sinks back.
      const legs_ = Math.sin(Math.PI * ease(p.legsK)), arms_ = Math.sin(Math.PI * ease(p.armsK))
      if (legs_ > 0.001 || arms_ > 0.001) { const w = p.who.a > 0.5 ? 1 : -1, r = s.r; r[B.hips][0] += legs_ * 0.05; r[B.hips][2] += w * legs_ * 0.035; r[B.spine][0] += legs_ * 0.07 + arms_ * 0.03; r[B.spine][2] -= w * legs_ * 0.03; r[B.chest][1] += w * arms_ * 0.04; r[B.neck][0] -= legs_ * 0.05; r[B.head][0] -= legs_ * 0.05 + arms_ * 0.02; s.off[1] += legs_ * 0.008 }
      const lift = s.lift; g = seatK < 1 ? mix(g, s, seatK, g) : s; g.lift = seatK > 0.6 ? lift : undefined
      if (seatK < 1) between(g, seatK, p.who)
    }
    // ---- gestures
    let doing = '', dt_ = 0, strong = 0
    if (p.leaving) { const o = p.leaving, d = gestures[o.name]; o.t += dt; o.k -= dt / 0.45; if (o.k <= 0) p.leaving = null; else d.do(g, Math.min(o.t, d.long), ease(o.k) * (1 - ease(p.move)), p.who, 0) }
    if (p.gesture) {
      const d = gestures[p.gesture.name]; p.gesture.t += dt
      const t = p.gesture.t
      if (t > d.long) p.gesture = null
      else if (t > 0 && p.move < 0.97) { doing = p.gesture.name; dt_ = t; p.gesture.k = Math.min(1, t / (d.rise ?? 0.5), (d.long - t) / ((d.rise ?? 0.5) * 1.15)); strong = ease(p.gesture.k) * (1 - ease(p.move)); if (doing === 'talk') speak(p, dt); d.do(g, t, strong, p.who, p.voice.beat) }
    }
    // ---- where to look: the eyes jump first, the head follows, the shoulders a little
    p.lookFor -= dt
    if (p.lookFor < 0) p.target = null
    let yawTo = 0, pitchTo = p.seat >= 0 ? -0.10 : 0, wander = 1
    const q = p.target
    if (p.aim) { yawTo = clamp(turnTo(p.yaw, p.aim.yaw), -1.6, 1.6); pitchTo = clamp(-p.aim.pitch, -0.8, 0.95); wander = 0.12 } else if (q && q.mesh && q.headAt && p.headAt) {
      const dx = q.headAt.x - p.headAt.x, dz = q.headAt.z - p.headAt.z, rel = turnTo(p.yaw, Math.atan2(dx, dz))
      if (Math.abs(rel) < 2.3) { yawTo = clamp(rel, -1.45, 1.45); pitchTo = clamp(-Math.atan2(q.headAt.y - p.headAt.y, Math.hypot(dx, dz)), -0.5, 0.5); wander = 0.25; if (doing === 'talk' && Math.sin(p.t * 1.1 + p.who.a * 9) > 0.55) { yawTo *= 0.72; pitchTo -= 0.12; wander = 1 } } // one looks away now and then while speaking
    } else if (p.move > 0.5) { yawTo = slow(p.t * 0.35 + p.who.a * 40) * 0.22; pitchTo = 0.06 } else if (p.seat < 0) { yawTo = slow(p.t * 0.22 + p.who.a * 40) * 0.75; pitchTo = slow(p.t * 0.3 + p.who.b * 40) * 0.10 } else { yawTo = slow(p.t * 0.16 + p.who.a * 40) ** 3 * 0.7 }
    if (p.seat >= 0 && p.arms === 5 && !p.aim) yawTo *= 0.4 // the cheek rests on the hand: the eyes do most of it
    const k = 1 - Math.exp(-dt * (p.aim ? 13 : q ? 5.5 : 3))
    p.head[0] += (yawTo * 0.82 - p.head[0]) * k; p.head[1] += (pitchTo * 0.8 - p.head[1]) * k
    p.nextGlance -= dt
    if (p.nextGlance < 0) { p.nextGlance = 0.35 + rnd() * rnd() * 3.4; const was = p.glance; p.glance = [(rnd() - 0.5) * (p.seat >= 0 ? 0.42 : 0.55) * wander, (rnd() - 0.5) * 0.18 * wander]; if (Math.abs(was[0] - p.glance[0]) > 0.24 && p.blink > 0.3 && rnd() < 0.6) p.blink = 0 }
    const gx = clamp(yawTo - p.head[0], -0.55, 0.55) + p.glance[0], gy = clamp(-(pitchTo - p.head[1]), -0.3, 0.3) + p.glance[1], fast = 1 - Math.exp(-dt * 38)
    p.gaze[0] += (gx - p.gaze[0]) * fast; p.gaze[1] += (gy - p.gaze[1]) * fast
    // ---- upper body with a little inertia; feet and hips exactly where they belong
    mix(p.pose, g, 1 - Math.exp(-dt * (p.move > 0.5 ? 26 : seatK > 0 && seatK < 1 ? 16 : 11)), p.pose, 1); mix(p.pose, g, 1, p.pose, 2); p.pose.lift = g.lift
    const h0 = p.head[0], h1 = p.head[1], N = B.neck, H = B.head, keep = [...p.pose.r[N], ...p.pose.r[H], p.pose.r[B.chest][1], p.pose.r[B.spine][1]]
    p.pose.r[N][1] += h0 * 0.34; p.pose.r[H][1] += h0 * 0.48; p.pose.r[H][0] += h1 * 0.62; p.pose.r[N][0] += h1 * 0.30; p.pose.r[B.chest][1] += h0 * 0.12; p.pose.r[B.spine][1] += h0 * 0.06; p.pose.r[H][2] += -h0 * 0.05
    // ---- the face
    p.blink -= dt; if (p.blink < -0.19) p.blink = rnd() < 0.12 ? 0.12 : 1.2 + rnd() * 4.6
    const shut = p.blink < 0 ? (-p.blink < 0.07 ? -p.blink / 0.07 : 1 - (-p.blink - 0.07) / 0.12) : 0
    p.mood = Math.max(0, p.mood - dt * 0.12)
    p.nextWhim -= dt; if (p.nextWhim < 0) { p.nextWhim = 3 + rnd() * 8; p.whim = { t: 0, long: 1.2 + rnd() * 2, ...pick([{ smile: 0.35 }, { smile: 0.3, skew: rnd() < 0.5 ? 0.9 : -0.9 }, { brow: 0.45 }, { press: 0.55 }, { squint: 0.4, furrow: 0.3 }, { worry: 0.35, press: 0.2 }, { pucker: 0.3 }, { brow: 0.3, smile: 0.2 }]) } }
    const f = { smile: 0.15 + p.mood * 0.70, squint: p.mood * 0.30, worry: 0.06, brow: 0.12 + p.who.a * 0.12 }, put = (o, w = 1) => { for (const n in o) if (n !== 't' && n !== 'long' && n !== 'skew') f[n] = (f[n] ?? 0) + o[n] * w }
    let skew = 0
    if (p.whim) { const w = p.whim; w.t += dt; if (w.t > w.long) p.whim = null; else { const e = ease(Math.min(w.t / 0.4, (w.long - w.t) / 0.5)); put(w, e * (doing ? 0.3 : 1)); skew = (w.skew ?? 0) * e } }
    if (doing === 'talk') { const v = p.voice, e = ease(clamp(v.t / Math.max(0.05, v.d * 0.55), 0, 1)); f.smile *= 0.55; put(v.a ?? {}, (1 - e) * strong * 1.15); put(v.b ?? {}, e * (v.soft || (v.left > 0 ? 1 : 0.6)) * strong * 1.18); put({ brow: 0.42, squint: 0.1 }, v.beat * strong) }
    if (doing === 'laugh') { const j = Math.abs(Math.sin(dt_ * 12)); f.smile = 0.2 + 0.8 * strong; put({ jaw: 0.30 + 0.32 * j, squint: 0.85, brow: 0.2 }, strong) }
    if (doing === 'wave' || doing === 'clap') { f.smile = Math.max(f.smile, 0.78 * strong); put({ squint: 0.3, brow: 0.25, jaw: 0.08 }, strong) }
    if (doing === 'wow') { f.smile *= 0.3; put({ jaw: 0.55, brow: 1, pucker: 0.32 }, strong) }
    if (doing === 'stretch') { const y = Math.sin(clamp((dt_ - 0.7) / 2.6, 0, 1) * Math.PI); f.smile *= 0.2; put({ jaw: 1.05, squint: 1, brow: 0.35, pucker: 0.2 }, y) } // a yawn
    if (doing === 'nod' || doing === 'tilt') f.smile = Math.max(f.smile, 0.35 * strong)
    const quick = 1 - Math.exp(-dt * (doing === 'talk' ? 24 : 9))
    FACE.forEach((n, i) => { if (i) p.face[i] += (clamp(f[n] ?? 0, 0, 1.15) - p.face[i]) * quick })
    p.skew += (skew - p.skew) * quick
    // the lids go with the eyes: lower when one looks down, wide open in surprise
    const yawn = doing === 'stretch' ? Math.sin(clamp((dt_ - 0.7) / 2.6, 0, 1) * Math.PI) * 0.75 : 0
    p.face[0] = clamp(Math.max(shut, yawn) + Math.max(0, -p.gaze[1]) * 0.9 - Math.max(0, p.gaze[1]) * 0.35 + (doing === 'laugh' ? 0.30 * strong : 0) - (doing === 'wow' ? 0.16 * strong : 0), -0.2, 1)
    // ---- hand it to the graphics card
    const u = p.mesh.material.uniforms
    if (p.P.guard) p.P.guard.ease = dt
    const calm = (p.pose.calm ??= { dt: 0, k: 1 }); calm.dt = dt; calm.k = 1 - Math.exp(-dt * 16)
    const world = solve(p.P, p.pose, [at.x, at.y, at.z], p.yaw, u.bones.value)
    p.pose.r[N] = keep.slice(0, 3); p.pose.r[H] = keep.slice(3, 6); p.pose.r[B.chest][1] = keep[6]; p.pose.r[B.spine][1] = keep[7]
    u.face.value.set(p.face); u.skew.value = p.skew; u.gaze.value.set(p.gaze[0], p.gaze[1])
    const h = world[B.head], o = p.P[B.head], hy = o[1] + 0.09
    p.headAt = p.headAt ?? new THREE.Vector3()
    p.headAt.set(h[0] * o[0] + h[1] * hy + h[2] * o[2] + h[3], h[4] * o[0] + h[5] * hy + h[6] * o[2] + h[7], h[8] * o[0] + h[9] * hy + h[10] * o[2] + h[11])
    if (p.you) { // the joint the eyes turn about, without most of the bobbing of a walk
      const j = [0, 1, 2].map((c) => h[c * 4] * o[0] + h[c * 4 + 1] * o[1] + h[c * 4 + 2] * o[2] + h[c * 4 + 3] - [at.x, at.y, at.z][c]), k = p.joint ? 1 - Math.exp(-dt * (moving ? 5 : 12)) : 1
      const y = p.level ??= { y: at.y, v: 0 }; if (Math.abs(y.y - at.y) > 0.6) { y.y = at.y; y.v = 0 }; y.v += ((at.y - y.y) * 90 - y.v * 19) * dt; y.y += y.v * dt // stairs feel like a slope to the eyes
      p.joint = (p.joint ?? j).map((x, c) => x + (j[c] - x) * k)
    }
    // ---- the cloth: every picture for those nearby, every second one for the rest
    const move = p.mesh.userData.moveCloth
    if (move && p.mesh.visible) {
      p.clothDt = (p.clothDt ?? 0) + dt; const near = stay ? p.sat < 1 || !p.mesh.userData.cloth.ready : !eye || eye.distanceToSquared(p.headAt) < 49
      if (near || (turnNo + p.turn) % 2 === 0) { const c = seatNo !== undefined ? places[seatNo] : null, low = c ? c.y : Math.min(groundAt(at.x, at.z), at.y); move(world, Math.min(0.05, p.clothDt), seatK, low, c); p.clothDt = 0 }
    }
    p.root = at
  }
  let eye = null, turnNo = 0

  function update(dt, from) {
    eye = from ?? null; turnNo++
    clothPace.easy = stay; clothPace.until = dt > 0 ? performance.now() + Math.max(4, dt * 250) : Infinity // a still picture gets everything at once
    for (const p of people) { if (p.npc) behave(p, dt); step(p, dt) }
    // Those who are spoken to listen: they look, nod at the end of a phrase, smile, tilt their head.
    for (const p of people) {
      if (p.gesture?.name !== 'talk' || !p.with || !p.with.mesh) continue
      const q = p.with; if (!q.npc || q.gesture) continue
      if (!q.target) notice(q, p, 2.5, 0.3)
      if (rnd() < dt * 0.55) act(q, pick(['nod', 'nod', 'tilt', 'nod', 'laugh'])); if (rnd() < dt * 0.4) q.mood = Math.min(1, q.mood + 0.3)
    }
    // Whoever comes close gets a look, and now and then a greeting.
    for (const p of people) for (const q of people) {
      if (p === q || !p.npc) continue
      const d = p.at.distanceTo(q.at)
      if (d < 1.5 && q.speed > 0.2 && !p.target && p.seat < 0 && !p.path.length) { notice(p, q, 2.5, 0.6); if ((p.greeted.get(q) ?? -99) < p.t - 30) { p.greeted.set(q, p.t); act(p, rnd() < 0.5 ? 'wave' : 'nod', 0.3) } }
    }
    // a little distance between those who stand
    for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) {
      const a = people[i], b = people[j]
      if (a.seat >= 0 || b.seat >= 0) continue
      const dx = b.at.x - a.at.x, dz = b.at.z - a.at.z, d = Math.hypot(dx, dz)
      if (d > 0.001 && d < 0.5) { const k = ((0.5 - d) / d) * Math.min(0.5, dt * 3); for (const [q, s] of [[a, -1], [b, 1]]) { const x = q.at.x + dx * k * s, z = q.at.z + dz * k * s; if (!blocked(x, z)) { q.at.x = x; q.at.z = z } } }
    }
    let n = 0
    for (const p of people) { shadows.set(n++, p.root ?? p.at, groundAt(p.at.x, p.at.z), p.sat, p.mesh.visible) }
    shadows.count(n)
  }
  // Where somebody sees from who looks in this direction. The eyes sit in front of the neck, so looking down also
  // brings them forward, past the chest, as with a real head.
  function eyesOf(p, yaw, pitch) {
    const [x, y0, z0] = p.eyes, y = y0 + 0.012, z = z0 + 0.018, c = Math.cos(pitch), s = Math.sin(pitch), j = p.joint ?? [0, 1.55, 0]
    let up = y * c + z * s, on = z * c - y * s
    // bowing the head also bends the lower neck
    const bow = ease(clamp(-pitch / 1.25, 0, 1)); on += bow * 0.062; up -= bow * 0.025
    return new THREE.Vector3(p.at.x + j[0] + Math.sin(yaw) * on + Math.cos(yaw) * x, (p.level?.y ?? p.at.y) + j[1] + up, p.at.z + j[2] + Math.cos(yaw) * on - Math.sin(yaw) * x)
  }
  // The whole room reacts together.
  function all(name) { for (const p of people) if (p.npc) { act(p, name, rnd() * 0.8); if (name === 'laugh' || name === 'clap') p.mood = 1 } }
  // Another look for the same clothes: only the colours change, nobody is dressed again.
  function restyle() { for (const p of people) { const c = makeColours(p.seed, { male: !p.female, tone: look.tone, patches: look.patches }), u = p.mesh.material.uniforms; u.pal.value = c.pal; u.seed.value = c.seed; u.patches.value = c.patches ? 1 : 0; u.style.value = look.style } }
  return { arrived, eyesOf, settle, LEGS, ARMS, people, taken, look, add, remove, dress, place, sitAt, leaveSeat, go, act, notice, neighbours, update, all, restyle, randomLook, blocked, groundAt, freeSeats, spot, rnd }
}
