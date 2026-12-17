import type { CueSheet, Cue } from '../cues'
import { infer } from './dialogue'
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
    'Watch out!',
    'Stay behind me.',
    'Stay low. I hear trouble.',
    'That was my cue to pounce.',
  ],
  affection: [
    'smile',
    'Aww! Share the popcorn.',
    'That took courage to say.',
    'That deserves a tail wag.',
    'I might be purring.',
  ],
  mystery: [
    'think',
    'Is that a clue?',
    'Something does not add up.',
    'I am picking up a trail.',
    'There is a twist coming.',
  ],
  success: [
    'nod',
    'Victory dance, anyone?',
    'They earned that.',
    'Mission accomplished!',
    'Nicely played.',
  ],
  funny: [
    'laugh',
    'I nearly dropped my popcorn!',
    'That got me.',
    'Now that is a good trick.',
    'I was not expecting that.',
  ],
  sadness: [
    'think',
    'I wish I could help.',
    'Some goodbyes are hard.',
    'I would sit beside them.',
    'That one hurt.',
  ],
} as const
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
  return { rows, sheet }
}
