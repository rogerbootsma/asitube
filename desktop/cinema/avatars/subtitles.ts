import type { CueSheet, Cue } from '../../../contracts/types'
import { infer, row, type Speaker } from './dialogue'
export function readSrt(text: string) {
  const stamp = (t: string) => {
    const m = /^(\d{2,3}):([0-5]\d):([0-5]\d)[,.](\d{3})$/.exec(t)
    if (!m) throw Error('Invalid timestamp')
    return ((+m[1] * 60 + +m[2]) * 60 + +m[3]) * 1000 + +m[4]
  }
  let previous = -1
  return text
    .trim()
    .replace(/\r/g, '')
    .split(/\n[ \t]*\n+/)
    .map((block) => {
      const rows = block.split('\n')
      if (/^\d+$/.test(rows[0].trim())) rows.shift()
      const [a, b] = rows
        .shift()!
        .trim()
        .split(/\s+-->\s+/)
      const start = stamp(a),
        end = stamp(b)
      const line = rows
        .join(' ')
        .replace(/<[^>]*>/g, '')
        .trim()
      if (!line || start < previous || end <= start || end > 1e9)
        throw Error('Invalid subtitle or order')
      previous = start
      return { start, end, line }
    })
}

// Keys are approved responses, never the source captions. Learn an intent per line in memory.
export const reactions = {
  danger: [
    'gasp',
    'Run! I will grab the bananas.',
    'Stay behind me.',
    'Stay low. I hear trouble.',
    'That was my cue to pounce.',
    'Hush. Let the tails listen.',
    'I have a bad feeling in my roots.',
  ],
  affection: [
    'smile',
    'Aww! Share the popcorn.',
    'That took courage to say.',
    'That deserves a tail wag.',
    'I might be purring.',
    'Even my tails are blushing.',
    'My heart is pure mush.',
  ],
  mystery: [
    'think',
    'Is that a clue?',
    'Something does not add up.',
    'I am picking up a trail.',
    'There is a twist coming.',
    'I know a trick when I smell one.',
    'I am keeping an eye on that one.',
  ],
  success: [
    'nod',
    'Victory dance, anyone?',
    'They earned that.',
    'Mission accomplished!',
    'Nicely played.',
    'Clever. Almost fox clever.',
    'The pick of the crop!',
  ],
  funny: [
    'laugh',
    'I nearly dropped my popcorn!',
    'That got me.',
    'Now that is a good trick.',
    'I was not expecting that.',
    'All nine tails are laughing.',
    'I nearly split my skin.',
  ],
  sadness: [
    'think',
    'I wish I could help.',
    'Some goodbyes are hard.',
    'I would sit beside them.',
    'That one hurt.',
    'Come closer. I have tails to spare.',
    'And nobody is even cutting onions.',
  ],
} as const
const events = new Map<string, (typeof reactions)[keyof typeof reactions]>(
  Object.values(reactions).map((row) => [row[1], row]),
)
export function react(text: string, who: Speaker) {
  const event = events.get(text)
  return event ? event[1 + row(who)] : text
}
export const memoryMs = 45000
export function pastOnly(sheet: CueSheet | null, key: string | null, ms: number | null): Cue[] {
  if (!sheet || !key || sheet.video_key !== key || ms == null || !Number.isFinite(ms) || ms < 0)
    return []
  const list = sheet.cues
  const upper = (t: number) => {
    let lo = 0, hi = list.length
    while (lo < hi) {
      const mid = (lo + hi) >>> 1
      if (list[mid].at_ms <= t) lo = mid + 1
      else hi = mid
    }
    return lo
  }
  return list.slice(upper(Math.ceil(ms - memoryMs) - 1), upper(ms))
}

// Timing only. A prefix maximum accounts for overlapping subtitles, even if a
// shorter one inside a long line has already ended. Only consult started rows.
const local = new WeakMap<CueSheet, { start: number; busyUntil: number }[]>()
// Lighting follows the start of the displayed subtitle. Companion dialogue
// still waits for the entire row to finish before responding.
const lightRows = new WeakMap<CueSheet, ReturnType<typeof readSrt>>()
export function lightBeat(sheet: CueSheet | null, ms: number) {
  const rows = sheet && lightRows.get(sheet)
  if (!rows) return 0
  let lo=0, hi=rows.length
  while (lo<hi) {
    const mid=(lo+hi)>>>1
    if (rows[mid].start<=ms) lo=mid+1
    else hi=mid
  }
  let strength=0
  for (let i=lo-1; i>=0 && i>=lo-8; i--) {
    const {start,end,line}=rows[i]
    if (ms-start>2400) break
    const duration=Math.min(2400,Math.max(800,end-start))
    if (ms>=start+duration) continue
    const action=/\b(action|explosions?|crash(?:es)?|thunder|roars?|impact|screams?|boom|gasps?|rumbling)\b/i.test(line)
    if (!action && !/[♪♫]|\b(music|crescendo|drums?|orchestra|soundtrack)\b/i.test(line)) continue
    if (!/[♪♫[(]/.test(line) && !/^(?:music|action|boom|thunder|explosion)[!.]*$/i.test(line)) continue
    strength=Math.max(strength,(action?.22:.14)*Math.sin(Math.PI*(ms-start)/duration)**2)
  }
  return strength
}
export function imported(sheet: CueSheet | null) {
  return !!sheet && local.has(sheet)
}
export function quietSince(sheet: CueSheet, ms: number, since: number) {
  const starts = local.get(sheet)
  if (!starts || !Number.isFinite(ms) || ms < since) return false
  let lo = 0, hi = starts.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (starts[mid].start <= ms) lo = mid + 1
    else hi = mid
  }
  return lo > 0 && starts[lo - 1].busyUntil <= since
}

export const music = 'I like this soundtrack.'
export function localTrack(text: string, video_key: string, authorized: boolean) {
  if (authorized !== true || text.length > 2e6 || !/^(yt:[a-zA-Z0-9_-]{11}|x:[1-9][0-9]{0,19})$/.test(video_key))
    throw Error('Use an authorized local SRT under 2 MB with a valid video key.')
  const rows = readSrt(text)
  // Group by completion time only. The co-viewer resolves a row's text lazily
  // when cueAt or pastOnly releases it. The subtitle player owns the source rows.
  const groups = new Map<number, number[]>()
  rows.forEach(({ end }, i) => {
    const group = groups.get(end)
    if (group) group.push(i)
    else groups.set(end, [i])
  })
  const cues: Cue[] = [...groups.keys()].sort((a, b) => a - b).map((end) => {
    let resolved: Cue | undefined
    function release() {
      if (resolved) return resolved
      let text = 'Mm-hm.'
      for (const i of groups.get(end)!) {
        const { line } = rows[i]
        if (/\[music\]/i.test(line)) text = music
        const label = /\[laughter\]/i.test(line) ? 'funny' : infer(line)
        const row = Object.hasOwn(reactions, label)
          ? reactions[label as keyof typeof reactions]
          : line.endsWith('?') ? reactions.mystery : null
        if (row)
          return resolved = { at_ms: end, duration_ms: 2900, reaction: row[0], text: row[1] }
      }
      return resolved = { at_ms: end, duration_ms: 1100, reaction: 'nod', text }
    }
    return {
      at_ms: end,
      get duration_ms() { return release().duration_ms },
      get reaction() { return release().reaction },
      get text() { return release().text },
    }
  })
  const sheet: CueSheet = { schema_version: '1.0.0', video_key, cues }
  lightRows.set(sheet, rows)
  let busy = 0
  local.set(sheet, rows.map(({ start, end }) => ({ start, busyUntil: (busy = Math.max(busy, end)) })))
  return { rows, sheet }
}
