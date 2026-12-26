// ---------------------------------------------------------------------------
// How the guests feel and behave. Pure numbers, no graphics: every guest has a
// temperament, small habits, and emotions that build up, peak and fade. Faces
// follow quickly, heads slower, bodies slowest and with a little overshoot, so
// a laugh travels through the whole fruit.
// ---------------------------------------------------------------------------
export const controls = [
  'Smile', 'Frown', 'Lip seal', 'Smirk', 'Lip shift', 'Pout', 'Gasp', 'Sneer', 'Cheek puff', 'Clench', 'Cringe', 'Brow knit', 'Brow arch', 'Cheek raise', 'Dimple', 'Lower lip', 'Lip curl', 'Breath', 'Skin pulse', 'Dilate', 'Contract',
  'Jaw open', 'Squint', 'Heavy lid', 'Wide eyes', 'Brow slope', 'Blink', 'Wink L', 'Wink R', 'Cross', 'Tuft sway', 'Tuft lift',
  'Lean', 'Turn', 'Nod', 'Hop', 'Squash', 'Slide', 'Sick', 'Flush', 'Lid tilt', 'Sore', 'Tear',
] as const
export type Control = (typeof controls)[number]
type Face = Record<Control, number>
const zero = Object.fromEntries(controls.map((c) => [c, 0])) as Face
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (a: number, b: number, t: number) => { const f = clamp((t - a) / (b - a)); return f * f * (3 - 2 * f) }
const TAU = Math.PI * 2

export type Temper = { giggle: number; brave: number; love: number; sleep: number; chat: number; grump: number; line: string }
const t = (giggle: number, brave: number, love: number, sleep: number, chat: number, grump: number, line: string): Temper => ({ giggle, brave, love, sleep, chat, grump, line })
// giggle, brave, love, sleep, chat, grump
export const tempers: Record<string, Temper> = {
  '002': t(0.5, 0.3, 0.7, 0.2, 0.3, 0.1, 'Sees everything, blinks at nothing'), '004': t(0.7, 0.5, 0.5, 0.3, 0.6, 0.1, 'Laughs with its whole head'),
  '005': t(0.05, 0.8, 0.1, 0.5, 0.2, 1, 'Has seen better films'), '007': t(0.4, 0.4, 0.3, 0.2, 0.7, 0.4, 'One eye on the film, one on you'),
  '041': t(0.3, 0.7, 0.2, 0.3, 1, 0.5, 'Tells everyone the ending'), '043': t(0.4, 0.4, 1, 0.3, 0.5, 0.1, 'In love with three people at once'),
  '046': t(0.5, 0.5, 0.4, 0.4, 0.4, 0.2, 'Here for the popcorn'), '063': t(0.2, 0.6, 0.2, 0.4, 0.3, 0.7, 'Shares nothing'),
  '070': t(0.4, 0.02, 0.4, 0.1, 0.5, 0.1, 'Not scared. Not at all.'), '088': t(1, 0.4, 0.5, 0.1, 0.6, 0, 'Giggles before the joke'),
  '131': t(0.3, 0.8, 0.3, 0.05, 0.2, 0.3, 'Watches through a lens'), '412': t(0.8, 0.1, 0.6, 0.6, 0.4, 0, 'First movie ever'),
  '413': t(0.7, 0.7, 0.3, 0.3, 0.6, 0.1, 'Proud of the fries'), '415': t(0.6, 0.6, 0.3, 0.4, 0.5, 0.2, 'Fresh haircut'),
  '416': t(0.3, 0.5, 0.6, 1, 0.8, 0.4, 'Asleep by the second act'), '417': t(0.7, 0.2, 0.6, 0.5, 0.4, 0.1, 'Wants to see it again'),
  '419': t(1, 0.8, 0.2, 0.1, 1, 0, 'The class clown'), '424': t(0.2, 0.9, 0.2, 0.4, 0.3, 0.9, 'Too cool for this row'),
  '428': t(0.5, 0.4, 0.5, 0.3, 0.9, 0.1, 'Hears every whisper'), '429': t(0.3, 0.5, 0.2, 0.3, 0.6, 1, 'About to make a scene'),
  '431': t(0.6, 0.8, 0.7, 0.3, 0.5, 0.2, 'Thank you very much'), '438': t(0.8, 0.9, 0.2, 0.2, 0.6, 0.2, 'All teeth, no bite'),
  '536': t(0.5, 0.3, 1, 0.2, 0.5, 0.2, 'Cries at trailers'), '543': t(0.4, 0.6, 0.9, 0.2, 0.4, 0.3, 'Thinks the film is about her'),
  '544': t(0.4, 0.1, 0.8, 0.2, 0.7, 0.5, 'Gasps for attention'), '547': t(1, 0.4, 0.7, 0.1, 0.8, 0, 'Cannot hold it in'),
  '550': t(0.5, 0.4, 1, 0.3, 0.4, 0.1, 'Waiting for the kiss'),
}

// k: how strong, f: seconds since it began, w: which way this guest leans (-1 or 1), q: a number of its own
type Play = { name: string; long: number; act: (v: Face, f: number, k: number, w: number, q: number) => void; look?: 'mate' | 'away' | 'down' | 'you' | 'up'; hide?: boolean; loud?: boolean }
const hold = (f: number, up: number, down: number, end: number) => ease(0, up, f) * (1 - ease(down, end, f))
const beat = (f: number, hz: number, q = 0) => Math.max(0, Math.sin(f * hz * TAU + q)) ** 1.5
export const moods = ['laugh', 'gasp', 'scared', 'cry', 'smitten', 'wow', 'cheer', 'gross', 'angry', 'skeptical', 'bored', 'giggle', 'yawn', 'wink', 'chew', 'sneeze', 'whisper', 'shush'] as const
export type Emotion = (typeof moods)[number] | 'poke'
export const emotions: Record<Emotion, Play> = {
  laugh: { name: 'Laugh', long: 4.2, loud: true, act(v, f, k, w, q) {
    // First it is held in, then it bursts out, then it shakes down.
    const press = hold(f, 0.12, 0.34, 0.5), e = hold(f - 0.36, 0.16, 2.2, 3.7), ha = beat(f, 4.6 - 0.35 * f, q) * e
    v['Lip seal'] += press; v['Cheek puff'] += press * 0.9; v.Squash -= 0.05 * press
    v.Smile += 1.05 * e; v['Jaw open'] += e * (0.38 + 0.55 * ha); v['Cheek raise'] += 0.95 * e; v.Squint += 0.62 * e + 0.25 * ha; v['Brow arch'] += 0.35 * e
    v.Nod += 0.42 * e - 0.55 * ha; v.Lean += w * 0.42 * e * Math.sin(1.9 * f); v.Hop += 0.030 * ha; v.Squash += 0.085 * ha - 0.03 * e
    v['Tuft sway'] += w * 0.5 * e * Math.sin(9 * f); v.Blink += 0.75 * ease(0.5, 0.9, ha) * e; v.Flush += 0.35 * e
    v['Lid tilt'] -= 0.35 * e
    v.Tear += 0.42 * hold(f - 1.6, 0.8, 1.4, 2.2); v.Sore += 0.25 * e
  } },
  giggle: { name: 'Giggle', long: 3.2, act(v, f, k, w, q) {
    const e = hold(f, 0.25, 2, 3), hi = beat(f, 5.6, q) * e
    v['Lip seal'] += 0.75 * e * (1 - hi); v['Cheek puff'] += 0.5 * e * (1 - hi); v.Smile += 0.75 * e; v['Jaw open'] += 0.22 * hi; v['Cheek raise'] += 0.8 * e; v.Squint += 0.42 * e
    v.Nod -= 0.34 * e - 0.12 * hi; v.Lean += w * 0.24 * e; v.Hop += 0.010 * hi; v.Squash += 0.035 * hi; v.Flush += 0.5 * e
  }, look: 'mate' },
  gasp: { name: 'Gasp', long: 2.7, loud: true, act(v, f) {
    const e = hold(f, 0.09, 1.3, 2.5), jump = hold(f, 0.07, 0.12, 0.42)
    v['Wide eyes'] += 1.25 * e; v['Brow arch'] += e; v.Gasp += 0.95 * e; v['Jaw open'] += 0.92 * e; v['Lower lip'] += 0.4 * e; v['Skin pulse'] += 0.7 * jump
    v.Nod += 0.55 * e + 0.3 * jump; v.Hop += 0.055 * jump; v.Squash += 0.13 * jump - 0.06 * hold(f - 0.32, 0.08, 0.14, 0.4); v['Tuft lift'] += 1.1 * jump + 0.4 * e; v.Contract += 0.75 * jump; v.Slide -= 0.02 * e
    v['Lid tilt'] -= 0.5 * e
  } },
  scared: { name: 'Scared', long: 5.2, hide: true, act(v, f, k, w) {
    // Sinks into the seat, trembles, shuts the eyes, then one eye checks.
    const e = hold(f, 0.35, 4, 5.1), shiver = Math.sin(f * 61) * e, peek = hold(f - 2.1, 0.12, 0.9, 1.15)
    v['Wide eyes'] += 1.1 * hold(f, 0.12, 0.7, 1.1) + 0.9 * peek; v.Cringe += 0.85 * e; v.Clench += 0.9 * e; v['Brow knit'] += 0.5 * e; v['Brow slope'] += 0; v['Brow arch'] += 0.6 * e; v.Frown += 0.45 * e; v['Jaw open'] += 0.12 * e + 0.05 * shiver
    v.Blink += hold(f - 0.95, 0.15, 3.0, 3.2) * (1 - peek * (w > 0 ? 1 : 0.94)); v[w > 0 ? 'Wink L' : 'Wink R'] += 0.9 * peek
    v.Squash -= 0.12 * e - 0.006 * shiver; v.Lean += 0.035 * shiver; v.Nod -= 0.35 * e; v.Contract += 0.8 * e; v['Tuft lift'] += 0.8 * e + 0.12 * shiver; v.Slide -= 0.045 * e
    v['Lid tilt'] -= 1.25 * e; v['Heavy lid'] += 0.18 * e
    v.Sore += 0.3 * e
  } },
  cry: { name: 'Moved to tears', long: 6, act(v, f, k, w, q) {
    const e = hold(f, 1.1, 4.6, 5.9), sob = beat(f, 1.15, q) * hold(f - 1.4, 0.4, 2.8, 3.5)
    v.Frown += 0.95 * e; v['Brow arch'] += 0.75 * e; v['Brow knit'] += 0.55 * e; v['Lower lip'] += 0.8 * e + 0.2 * Math.sin(f * 23) * e; v.Pout += 0.45 * e; v['Heavy lid'] += 0.32 * e; v.Squint += 0.35 * sob; v.Dilate += 0.85 * e
    v['Jaw open'] += 0.22 * sob; v.Nod += -0.3 * e + 0.45 * sob; v.Hop += 0.012 * sob; v.Squash += 0.045 * sob; v.Lean += w * 0.35 * e; v.Flush += 0.6 * e; v['Tuft lift'] -= 0.5 * e
    v['Lid tilt'] -= 1.3 * e
    v.Tear += 1.05 * hold(f, 1.3, 4.9, 6); v.Sore += 0.95 * e; v.Squint += 0.10 * Math.max(0, Math.sin(f * 27)) * e
  } },
  smitten: { name: 'In love', long: 5, act(v, f, k, w) {
    const e = hold(f, 0.6, 3.7, 4.9), sigh = hold(f - 1.5, 0.7, 0.9, 1.9)
    v.Smile += 0.85 * e; v.Dimple += w * 0.5 * e; v['Cheek raise'] += 0.6 * e; v['Brow arch'] += 0.7 * e; v['Heavy lid'] += 0.36 * e; v.Dilate += 1.0 * e; v.Flush += 0.95 * e
    v.Lean += w * (0.75 * e + 0.12 * Math.sin(f * 1.8) * e); v.Nod += 0.1 * e; v.Squash += 0.07 * sigh - 0.03 * hold(f - 2.8, 0.4, 0.5, 1.1); v['Tuft sway'] += w * 0.4 * Math.sin(f * 2.2) * e
    v['Lid tilt'] -= 0.55 * e
  } },
  skeptical: { name: 'Really?', long: 3.4, act(v, f, k, w) {
    const e = hold(f, 0.25, 2.5, 3.3)
    v.Smirk += w * 0.6 * e; v['Lip shift'] += w * 0.6 * e; v['Brow slope'] += w * 1.0 * e; v['Brow knit'] += 0.35 * e; v['Heavy lid'] += 0.42 * e; v.Squint += 0.2 * e; v.Lean += w * 0.5 * e; v.Nod -= 0.12 * e; v.Turn -= w * 0.35 * e
  } },
  gross: { name: 'Gross', long: 3.2, hide: true, act(v, f, k, w) {
    const e = hold(f, 0.18, 1.9, 3), gag = hold(f - 0.9, 0.1, 0.2, 0.45)
    v.Cringe += 0.85 * e; v.Sneer += e; v.Frown += 0.6 * e; v['Lip curl'] += 0.6 * e; v.Squint += 0.5 * e; v['Brow knit'] += 0.85 * e; v.Sick += 0.42 * e; v['Cheek puff'] += 0.9 * gag; v['Jaw open'] += 0.3 * e * (1 - gag)
    v.Lean += w * 0.65 * e; v.Turn -= w * 0.75 * e; v.Nod += 0.2 * e - 0.4 * gag; v.Squash += 0.05 * gag
    v['Lid tilt'] += 0.7 * e
    v.Tear += 0.25 * gag; v.Sore += 0.3 * e
  } },
  angry: { name: 'Outraged', long: 3.8, loud: true, act(v, f, k, w, q) {
    const e = hold(f, 0.2, 2.7, 3.6), rant = beat(f, 3.1, q) * hold(f - 0.5, 0.1, 1.9, 2.3)
    v['Brow knit'] += 1.1 * e; v.Clench += 0.7 * e * (1 - rant); v.Frown += 0.75 * e; v.Sneer += 0.4 * e; v.Squint += 0.22 * e; v['Jaw open'] += 0.75 * rant; v.Contract += 0.6 * e; v.Flush += 1.1 * e
    v.Nod += -0.28 * e + 0.5 * rant; v.Hop += 0.018 * rant; v.Squash += 0.06 * rant - 0.03 * e; v.Lean += w * 0.18 * Math.sin(f * 9) * e; v['Tuft lift'] += 0.7 * e; v['Skin pulse'] += 0.8 * e * beat(f, 2)
    v['Lid tilt'] += 1.7 * e; v['Heavy lid'] += 0.22 * e
    v.Sore += 0.7 * e
  } },
  bored: { name: 'Bored', long: 6, act(v, f, k, w) {
    const e = hold(f, 0.8, 4.8, 5.9), puff = hold(f - 1.6, 0.4, 0.7, 1.3)
    v['Heavy lid'] += 0.62 * e; v.Frown += 0.35 * e; v['Lip shift'] += w * 0.4 * e; v['Cheek puff'] += 0.95 * puff; v.Pout += 0.4 * hold(f - 2.4, 0.15, 0.6, 1); v.Lean += w * 0.85 * e; v.Nod -= 0.25 * e; v.Squash -= 0.06 * e - 0.05 * puff
    v['Lid tilt'] -= 0.3 * e
  }, look: 'up' },
  yawn: { name: 'Yawn', long: 4, act(v, f, k, w) {
    const e = hold(f, 1.2, 2.2, 3.4)
    v['Jaw open'] += 1.05 * e; v.Gasp += 0.55 * e; v.Blink += ease(0.55, 1.1, f) * (1 - ease(2.5, 3.1, f)); v['Brow arch'] += 0.8 * e; v.Nod += 0.6 * e; v.Squash += 0.09 * e - 0.05 * hold(f - 2.7, 0.3, 0.5, 1.2); v.Lean += w * 0.12 * e; v['Heavy lid'] += 0.5 * hold(f, 0.5, 3.4, 4)
    v.Tear += 0.3 * hold(f - 1.6, 0.5, 1.2, 2.2); v.Sore += 0.35 * e
  } },
  wink: { name: 'Wink', long: 1.9, look: 'you', act(v, f, k, w) {
    const e = hold(f, 0.25, 1.1, 1.8)
    v[w > 0 ? 'Wink L' : 'Wink R'] += hold(f - 0.42, 0.09, 0.24, 0.42); v.Smirk += w * 0.9 * e; v.Smile += 0.55 * e; v['Cheek raise'] += 0.5 * e; v.Lean += w * 0.55 * e; v['Brow arch'] += 0.4 * e; v.Squash += 0.03 * hold(f - 0.4, 0.1, 0.2, 0.5)
  } },
  chew: { name: 'Munch', long: 4.4, act(v, f, k, w, q) {
    const e = hold(f, 0.2, 3.6, 4.3), b = 0.5 + 0.5 * Math.sin(f * 11 + q)
    v['Jaw open'] += 0.42 * b * e; v['Lip seal'] += (1 - b) * 0.9 * e; v['Cheek puff'] += (0.75 - 0.35 * b) * e; v['Lip shift'] += 0.65 * Math.sin(f * 5.5) * e; v['Cheek raise'] += 0.3 * b * e; v.Nod += 0.08 * Math.sin(f * 11) * e; v.Squash += 0.012 * b * e
  } },
  cheer: { name: 'Cheer', long: 3.6, loud: true, act(v, f, k, w, q) {
    // Crouch, jump, land, and again.
    const e = hold(f, 0.15, 2.8, 3.5), p = ((f * 1.7 + 0.12 * Math.sin(q)) % 1), up = Math.max(0, Math.sin((p - 0.22) / 0.56 * Math.PI)) * (p > 0.22 && p < 0.78 ? 1 : 0), down = p < 0.22 ? Math.sin((p / 0.22) * Math.PI) : p > 0.78 ? Math.sin(((p - 0.78) / 0.22) * Math.PI) : 0
    v.Hop += 0.15 * up * e; v.Squash += (0.10 * up - 0.17 * down) * e; v.Smile += e; v['Jaw open'] += (0.55 + 0.35 * up) * e; v['Wide eyes'] += 0.6 * e; v['Brow arch'] += 0.9 * e; v['Cheek raise'] += 0.6 * e; v.Lean += w * 0.28 * Math.sin(f * 5.3) * e; v.Nod += 0.3 * e; v['Tuft lift'] += 0.9 * (up - 0.5 * down) * e
    v['Lid tilt'] -= 0.25 * e
  } },
  wow: { name: 'Wow', long: 4.6, act(v, f) {
    const e = hold(f, 0.7, 3.4, 4.5)
    v['Wide eyes'] += 0.95 * e; v['Brow arch'] += e; v['Jaw open'] += 0.55 * e; v.Gasp += 0.35 * e; v.Smile += 0.3 * e; v.Dilate += e; v.Nod += 0.32 * e; v.Squash += 0.05 * e; v.Slide += 0.035 * e
  } },
  shush: { name: 'Shush', long: 2.4, look: 'mate', act(v, f, k, w) {
    const e = hold(f, 0.2, 1.6, 2.3)
    v.Pout += 1.1 * e; v['Lip seal'] += 0.4 * e; v['Brow knit'] += 0.9 * e; v.Squint += 0.3 * e; v.Nod -= 0.25 * e; v['Jaw open'] += 0.08 * e; v.Contract += 0.4 * e; v.Flush += 0.2 * e; v.Lean += 0.05 * Math.sin(f * 40) * e
    v['Lid tilt'] += 1.2 * e; v['Heavy lid'] += 0.12 * e
  } },
  whisper: { name: 'Whisper', long: 3.4, look: 'mate', act(v, f, k, w, q) {
    const e = hold(f, 0.35, 2.8, 3.3), talk = (0.5 + 0.5 * Math.sin(f * 17 + q)) * (0.5 + 0.5 * Math.sin(f * 7.3 + 2 * q))
    v['Jaw open'] += 0.34 * talk * e; v['Lip shift'] += 0.25 * Math.sin(f * 6) * e; v.Pout += 0.35 * (1 - talk) * e; v['Brow arch'] += 0.45 * e * (0.5 + 0.5 * Math.sin(f * 3)); v.Nod += 0.1 * Math.sin(f * 6.1) * e; v['Heavy lid'] += 0.15 * e
  } },
  sneeze: { name: 'Sneeze', long: 2.6, loud: true, act(v, f, k, w) {
    const a = hold(f, 0.7, 1.02, 1.08), boom = hold(f - 1.05, 0.05, 0.12, 0.5), after = hold(f - 1.5, 0.2, 0.7, 1.05)
    v.Nod += 0.95 * a - 1.35 * boom; v['Jaw open'] += 0.7 * a + 0.5 * boom; v.Squint += 0.8 * a; v.Blink += Math.max(ease(0.75, 1.0, f) * (1 - ease(1.35, 1.5, f)), 0); v['Brow arch'] += a; v.Sneer += 0.6 * a; v.Cringe += boom
    v.Squash += 0.11 * a - 0.17 * boom; v.Hop += 0.03 * boom; v['Tuft lift'] += 1.2 * boom; v['Wide eyes'] += 0.7 * after; v.Flush += 0.5 * after; v.Lean += w * 0.2 * after
    v['Lid tilt'] -= 0.6 * a
    v.Tear += 0.35 * after; v.Sore += 0.75 * Math.max(boom, after)
  } },
  poke: { name: 'Poked', long: 1.8, look: 'you', act(v, f) {
    const b = Math.exp(-f * 3.2) * Math.sin(f * 21), e = hold(f, 0.06, 0.9, 1.7)
    v.Squash += 0.24 * b; v.Hop += 0.03 * Math.max(0, b); v['Wide eyes'] += 0.9 * e; v['Brow arch'] += 0.6 * e; v.Gasp += 0.35 * hold(f, 0.05, 0.3, 0.6); v['Jaw open'] += 0.25 * hold(f, 0.05, 0.3, 0.6); v.Smile += 0.55 * ease(0.5, 0.9, f) * e; v['Tuft sway'] += 1.4 * b
  } },
}

// Springs: how fast each control follows and how much it swings past.
const speed: Partial<Record<Control, [number, number]>> = {
  Lean: [2.3, 0.5], Turn: [2.6, 0.72], Nod: [3.4, 0.52], Slide: [2, 0.8], Squash: [5.2, 0.42], Hop: [9, 0.9], 'Tuft sway': [3.6, 0.2], 'Tuft lift': [4.4, 0.24], 'Jaw open': [9, 0.75], Sick: [0.8, 1], Flush: [0.6, 1], Dilate: [1.1, 1], Contract: [2.6, 1], 'Wink L': [16, 1], 'Wink R': [16, 1], Blink: [18, 1], 'Wide eyes': [8, 0.55], Sore: [0.3, 1], Tear: [0.5, 1],
}

const part: Face = { ...zero } // one emotion's share, reused
const pace = new Float64Array([...controls.map((c) => (speed[c]?.[0] ?? 6.5) * TAU), ...controls.map((c) => speed[c]?.[1] ?? 0.8)])

const flickers: [Control, number][][] = [
  [['Smile', 0.28], ['Cheek raise', 0.3], ['Squint', 0.12]], [['Brow arch', 0.45], ['Wide eyes', 0.2]], [['Lip seal', 0.5], ['Dimple', 0.4]], [['Smirk', 0.4], ['Dimple', 0.3]],
  [['Brow knit', 0.35], ['Squint', 0.2]], [['Pout', 0.3]], [['Sneer', 0.25], ['Cheek raise', 0.2]], [['Lip curl', 0.35], ['Lower lip', 0.2]], [['Brow slope', 0.35], ['Brow arch', 0.2]], [['Jaw open', 0.10], ['Brow arch', 0.2]],
]
export type Point = { x: number; y: number; z: number }
export type Mate = { guest: Guest; near: number }
let seedNow = 7
const dice = (seed: number) => { let x = (seed * 2654435761) | 0; return () => { x = (Math.imul(x, 1664525) + 1013904223) | 0; return (x >>> 0) / 4294967296 } }

export class Guest {
  readonly temper: Temper
  readonly v: Face = { ...zero }
  private readonly rate: Face = { ...zero }
  private readonly want: Face = { ...zero }
  readonly look = { yaw: 0, pitch: 0, body: 0, turn: 0, tip: 0, eyeX: 0, eyeY: 0 } // how body, head and eyes share a glance
  mates: Mate[] = []
  playing: { id: Emotion; at: number; k: number; rate: number }[] = []
  asleep = 0
  watched = 0
  focus: 'film' | 'mate' | 'you' | 'away' | 'up' | 'down' = 'film'
  chatting: Guest | null = null
  pupil = 0
  private near = 0
  sore = 0 // what stays behind in the eyes after crying, sneezing or a long film
  private now: number
  private readonly rnd: () => number
  private readonly way: number
  private readonly own: number
  private readonly mark: number; private flickAt: number; private flickEnd = 0; private flickSize = 1; private flick: [Control, number][] = []
  private blinkAt: number; private blinkLong = 0.16; private glanceAt: number; private glanceEnd = 0; private dart = { x: 0, y: 0, at: 0 }; private tired: number; private habitAt: number
  constructor(readonly code: string, readonly at: Point, readonly scale: number, seed = seedNow++) {
    this.rnd = dice(seed * 7919 + Number(code)); for (let i = 0; i < 3; i++) this.rnd()
    this.temper = tempers[code] ?? tempers['004']; this.way = this.rnd() > 0.5 ? 1 : -1; this.own = this.rnd() * TAU; this.mark = this.rnd() > 0.5 ? 1 : -1; this.flickAt = this.rnd() * 5
    this.now = this.rnd() * 40; this.blinkAt = this.now + this.rnd() * 4; this.glanceAt = this.now + 2 + this.rnd() * 14; this.tired = this.rnd() * 0.5; this.habitAt = this.now + 3 + this.rnd() * 22
  }
  stare: Guest['focus'] | null = null // where the hands need the eyes
  get clock() { return this.now }
  // Arms, if this guest has any, add what a meal does to the face.
  extra: ((want: Record<string, number>, dt: number, strong: number, lively: boolean) => void) | null = null
  get busy() { return this.playing.length > 0 }
  feel(id: Emotion, k = 1, wait = 0) {
    if (this.playing.some((p) => p.id === id && this.now - p.at < emotions[id].long * 0.6)) return
    if (this.asleep > 0.5) { if (!emotions[id].loud && id !== 'poke' && id !== 'gasp') return; this.wake() }
    if (wait < 0.05) this.playing = this.playing.filter((p) => p.at <= this.now).slice(-1)
    this.playing.push({ id, at: this.now + wait, k: k * (0.82 + 0.3 * this.rnd()), rate: 0.9 + 0.22 * this.rnd() })
  }
  wake() { if (this.asleep > 0) { this.asleep = 0; this.tired = 0; this.playing.push({ id: 'gasp', at: this.now, k: 0.55, rate: 1.4 }) } }
  sleep() { this.asleep = 0.01; this.playing = [] }
  calm() { this.playing = []; this.asleep = 0; this.chatting = null; this.glanceEnd = 0 }

  // dt in seconds. `film` is where the picture is, `you` the visitor, light 0..1.
  step(dt: number, film: Point, you: Point, light: number, lively: boolean) {
    const now = (this.now += dt), { v, want, rate, temper, rnd, way, own } = this
    Object.assign(want, zero)
    const breath = Math.sin(now * (this.asleep ? 1.25 : 1.7) + own), deep = this.asleep ? 1.9 : 1
    want.Breath = 0.5 * breath * deep; want.Squash = 0.007 * breath * deep; want['Tuft sway'] = 0.1 * Math.sin(now * 1.1 + own); want['Tuft lift'] = 0.05 * breath
    want.Lean = 0.05 * Math.sin(now * 0.43 + own); want.Nod = 0.03 * Math.sin(now * 0.61 + own * 2)
    want['Heavy lid'] = 0.06 + 0.16 * temper.grump + 0.12 * this.tired; want['Brow knit'] = 0.28 * temper.grump; want['Lid tilt'] = 0.75 * Math.max(0, temper.grump - 0.35) - 0.25 * temper.love; want.Frown = 0.22 * temper.grump; want.Smile = 0.22 * temper.giggle * (1 - temper.grump); want['Lip seal'] = 0.12
    // A resting face of its own: shy ones look worried, bold ones carry the chin and one corner of the mouth higher.
    const shy = Math.max(0, 0.45 - temper.brave); want['Brow slope'] = 0.55 * shy + 0.18 * temper.love * (1 - temper.grump); want['Wide eyes'] = 0.35 * shy; want.Smirk = this.mark * (0.16 + 0.22 * temper.brave) * (1 - 0.5 * temper.grump); want['Lip shift'] = 0.10 * this.mark; want.Nod += 0.08 * (temper.brave - 0.5)
    // Flickers: a corner of the mouth, a brow, a pressed lip, gone within a second.
    if (lively && now > this.flickAt) { this.flick = flickers[Math.floor(rnd() * flickers.length)]; this.flickEnd = now + 0.35 + rnd() * 0.9; this.flickAt = this.flickEnd + 0.8 + rnd() * 4.5; this.flickSize = 0.5 + 0.6 * rnd() }
    if (now < this.flickEnd && !this.asleep) for (const [c, a] of this.flick) want[c] += a * this.flickSize * (c === 'Smirk' ? this.mark : 1)
    // Emotions
    let focus = this.focus, strong = 0
    if (this.playing.length) this.playing = this.playing.filter((p) => now - p.at < emotions[p.id].long / p.rate)
    for (const p of this.playing) {
      if (now < p.at) continue
      const e: Play = emotions[p.id], f = (now - p.at) * p.rate
      Object.assign(part, zero); e.act(part, f, 1, way, own)
      for (let i = 0; i < controls.length; i++) { const c = controls[i]; if (part[c] !== 0) want[c] += part[c] * p.k }
      strong = Math.max(strong, hold(f, 0.2, e.long * 0.75, e.long))
      if (e.look && f < e.long * 0.8) focus = e.look === 'mate' && !this.mates.length ? 'film' : e.look
      // What others notice
      if (p.k > 0.45 && f > 0.4 && f - dt * p.rate <= 0.4) this.spread(p.id, p.k)
    }
    this.stare = null; this.extra?.(want, dt, strong, lively); if (this.stare) focus = this.stare
    // Small habits, only when nothing else is going on
    if (lively && !strong && !this.asleep) {
      if (now > this.glanceAt) {
        const r = rnd(); this.focus = r < 0.62 && this.mates.length ? 'mate' : r < 0.8 ? 'up' : r < 0.9 ? 'down' : 'away'
        this.glanceEnd = now + 0.5 + rnd() * 1.3; this.glanceAt = now + 5 + rnd() * 16
      }
      if (now > this.habitAt) {
        this.habitAt = now + 9 + rnd() * 24
        const r = rnd() * (1.2 + temper.sleep + temper.chat + temper.love * 0.5 + temper.grump * 0.6)
        if (r < 0.8) this.feel('chew', 0.9)
        else if (r < 1.0) this.feel('sneeze')
        else if (r < 1.2) this.feel('skeptical', 0.7)
        else if (r < 1.2 + temper.sleep) { this.tired += 0.35; if (this.tired > 0.95) this.sleep(); else this.feel('yawn') }
        else if (r < 1.2 + temper.sleep + temper.chat) this.chat()
        else if (r < 1.2 + temper.sleep + temper.chat + temper.love * 0.5) this.feel('smitten', 0.8)
        else this.feel('bored')
      }
    }
    if (now > this.glanceEnd && !this.watched) this.focus = 'film'
    // A visitor who comes close is noticed, and stared at.
    const dx = you.x - this.at.x, dy = you.y - this.at.y - 0.5, dz = you.z - this.at.z, far = Math.hypot(dx, dy, dz)
    if (lively && far < 2.4 && dz < 0.1 && !this.asleep) {
      this.watched += dt
      if (this.watched > 0.5 && !strong && (this.watched % 9 < 6 || far < 1.1)) focus = 'you'
      if (this.watched - dt < 4 && this.watched >= 4 && !this.busy) this.feel(temper.brave < 0.25 ? 'scared' : temper.grump > 0.65 ? 'skeptical' : temper.love > 0.65 ? 'smitten' : temper.giggle > 0.65 ? 'giggle' : 'wink', 0.9)
    } else this.watched = Math.max(0, this.watched - dt * 2)
    // Asleep: sinks away sideways, breathes deep, mumbles.
    if (this.asleep) {
      this.asleep = Math.min(1, this.asleep + dt * 0.35); const a = ease(0, 1, this.asleep), snore = Math.max(0, breath)
      want.Blink = a; want['Heavy lid'] = a; want.Lean += way * 0.95 * a; want.Nod = -0.6 * a + 0.09 * breath; want['Jaw open'] = 0.10 + 0.16 * snore; want.Pout = 0.45 * Math.max(0, -breath); want['Cheek puff'] = 0.4 * Math.max(0, -breath); want.Squash = -0.05 * a + 0.03 * breath; want.Smile = 0; want.Frown = 0.1; want['Lid tilt'] = 0; focus = 'down'
      if (lively && rnd() < dt / 45) this.wake()
    }
    // Eyelids of their own
    if (now > this.blinkAt + this.blinkLong) { this.blinkAt = now + (rnd() < 0.12 ? 0.14 : (1.8 + 4 * rnd()) * (1 - 0.55 * clamp(v.Tear)) * (strong > 0.5 ? 0.8 : 1)); this.blinkLong = 0.17 + 0.1 * rnd() }
    const b = (now - this.blinkAt) / this.blinkLong; if (b > 0) want.Squint += 0.10 * ease(0, 0.4, b) * (1 - ease(0.5, 1, b)); if (b > 0) want.Blink = Math.max(want.Blink, ease(0, 0.4, b) * (1 - ease(0.5, 1, b)))
    // Pupils: wide in the dark, small in bright light, and moved by feelings.
    const glare = 0.55 - 1.15 * Math.sqrt(clamp(light)); this.pupil += (glare - this.pupil) * (1 - Math.exp(-dt * (glare < this.pupil ? 5 : 1.2)))
    const open = this.pupil + 0.05 * Math.sin(now * 2.3 + own) + want.Dilate - want.Contract; want.Dilate = clamp(open); want.Contract = clamp(-open)
    want.Squint += 0.16 * clamp(light * 1.4 - 0.75)
    // The lids ride on the eye: they sink when it looks down and lift when it looks up.
    want['Heavy lid'] += 0.95 * clamp(-this.look.eyeY, 0, 0.34); want['Wide eyes'] += 0.7 * clamp(this.look.eyeY - 0.04, 0, 0.3)
    // Two eyes turn in toward something near.
    want.Cross += this.near

    // Red eyes come quickly and leave slowly.
    this.sore = Math.max(this.sore - dt * 0.028, Math.min(1, want.Sore) * 0.8)
    want.Sore = Math.max(want.Sore, this.sore, 0.10 + 0.34 * temper.sleep + 0.16 * temper.grump + 0.35 * Math.min(1, this.tired))
    want.Tear = Math.max(want.Tear, 0.03 + 0.05 * temper.love)
    for (let i = 0; i < controls.length; i++) {
      const c = controls[i], w = pace[i], damp = pace[i + controls.length], aim = want[c]
      let x = v[c], r = rate[c]
      if (aim - x < 1e-5 && x - aim < 1e-5 && r < 1e-4 && r > -1e-4) continue
      const n = damp < 0.7 ? Math.ceil((dt * w) / 0.35) : 1, h = dt / n, a = 1 / (1 + 2 * damp * w * h + w * w * h * h)
      // Solved backwards in time, so no spring can ever run away.
      for (let k = 0; k < n; k++) { r = (r + w * w * h * (aim - x)) * a; x += r * h }
      v[c] = x; rate[c] = r
    }
    // Gaze: eyes jump first, the head follows, the body last.
    const to = this.target(focus, film, you), l = this.look
    if (now > this.dart.at) { this.dart = { x: (rnd() - 0.5) * (focus === 'film' ? 0.24 : 0.07), y: (rnd() - 0.5) * (focus === 'film' ? 0.12 : 0.05), at: now + 0.25 + rnd() * 1.6 } }
    const lx = to.x - this.at.x, ly = to.y - this.at.y - 0.62 * this.scale, lz = -(to.z - this.at.z), yaw = clamp(Math.atan2(-lx, lz), -1.9, 1.9) + this.dart.x, pitch = Math.atan2(ly, Math.hypot(lx, lz)) + this.dart.y
    const away = Math.hypot(lx, ly, lz); this.near = focus === 'film' ? 0 : clamp(0.17 * this.scale / Math.max(away, 0.25), 0, 0.17) * 3
    if (Math.abs(yaw - l.yaw) + Math.abs(pitch - l.pitch) > 0.55 && now < this.blinkAt - 0.4 && !this.asleep) { this.blinkAt = now; this.blinkLong = 0.18 } // a big jump of the eyes comes with a blink
    const soft = (a: number, b2: number, s: number) => a + (b2 - a) * (1 - Math.exp(-dt * s))
    l.yaw = soft(l.yaw, yaw, 34); l.pitch = soft(l.pitch, pitch, 34)
    l.body = soft(l.body, clamp(yaw * (Math.abs(yaw) > 0.5 ? 0.42 : 0.16), -0.62, 0.62), 3.2); l.turn = soft(l.turn, clamp(yaw - l.body, -0.48, 0.48) * 0.86, 7.5); l.tip = soft(l.tip, clamp(pitch * 0.55, -0.26, 0.26), 6)
    l.eyeX = clamp(l.yaw - l.body - l.turn - 0.48 * v.Turn, -0.5, 0.5); l.eyeY = clamp(l.pitch - l.tip - 0.24 * v.Nod * 0.7, -0.34, 0.34)
  }
  private target(focus: Guest['focus'], film: Point, you: Point): Point {
    const a = this.at
    if (focus === 'you') return you
    if (focus === 'mate') { const m = this.chatting ?? this.mates[0]?.guest; if (m) return { x: m.at.x, y: m.at.y + 0.62 * m.scale, z: m.at.z - 0.12 } }
    if (focus === 'up') return { x: a.x + this.way * 1.2, y: a.y + 3.2, z: a.z - 2.6 }
    if (focus === 'down') return { x: a.x, y: a.y - 1.2, z: a.z - 1.4 }
    if (focus === 'away') return { x: a.x + this.way * 3, y: a.y + 0.6, z: a.z - 0.7 }
    return film
  }
  chat() {
    const m = this.mates.find((q) => q.near < 1.2 && !q.guest.busy && !q.guest.asleep)?.guest
    if (!m) return
    this.chatting = m; m.chatting = this
    this.feel('whisper'); m.playing.push({ id: 'whisper', at: m.now + 2.9, k: 1, rate: 1 }); m.focus = 'mate'; m.glanceEnd = m.now + 6.4; m.glanceAt = m.now + 12; this.focus = 'mate'; this.glanceEnd = this.now + 6.4; this.glanceAt = this.now + 12
    const end = this.rnd()
    if (end < 0.6) { this.feel('giggle', 0.9, 6.1); m.feel('giggle', 0.9, 6.3) }
    const near = this.mates.find((q) => q.guest !== m && q.guest.temper.grump > 0.6)?.guest
    if (near && !near.asleep) { near.chatting = this; near.feel('shush', 1, 3.4) }
  }
  private spread(id: Emotion, k: number) {
    for (const { guest: g, near } of this.mates) {
      if (g.asleep) { if (emotions[id].loud && near < 1.2 && this.rnd() < 0.4) g.wake(); continue }
      const luck = this.rnd(), wait = 0.25 + near * 0.35 + this.rnd() * 0.7
      if (g.playing.length) continue
      if (id === 'laugh' && luck < 0.5 * g.temper.giggle * k) g.feel(luck < 0.2 ? 'laugh' : 'giggle', 0.85, wait)
      else if (id === 'gasp' && luck < 0.3) g.feel('gasp', 0.7, wait * 0.5)
      else if (id === 'yawn' && luck < 0.35) g.feel('yawn', 0.9, 0.8 + wait)
      else if (id === 'sneeze' && near < 1.3) g.feel(luck < 0.5 ? 'gross' : luck < 0.75 ? 'giggle' : 'skeptical', 0.8, 0.5 + wait)
      else if (id === 'angry' && near < 1.3 && luck < 0.5) g.feel('skeptical', 0.8, 0.8 + wait)
      else if (id === 'cry' && near < 1.3 && luck < 0.4 * g.temper.love + 0.1) g.feel('cry', 0.7, wait)
      if (luck > 0.5 && near < 1.4 && ['sneeze', 'laugh', 'cry', 'angry', 'cheer'].includes(id)) { g.chatting = this; g.focus = 'mate'; g.glanceEnd = g.now + 0.9 + this.rnd(); g.glanceAt = g.now + 6 }
    }
  }
}
