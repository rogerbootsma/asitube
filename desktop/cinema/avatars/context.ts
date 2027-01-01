import type { Cue, CueSheet } from '../../../contracts/types'
import { answer, facts, infer, type Speaker, type Line } from './dialogue'
import { memoryMs, music, pastOnly, react, reactions } from './subtitles'

// Only the private harness registers its synthetic fixture. A matching title, key or
// serialized sheet on its own must never authorize the story's answers.
const demos = new WeakMap<CueSheet, Map<Cue, { line: Line; index: number }>>()
export function registerDemo(sheet: CueSheet, story: Line[], rows: {start:number;end:number}[]) {
  if (sheet.video_key !== 'yt:DEMO0000001' || sheet.cues.length !== facts.length ||
      story.length !== facts.length || rows.length !== facts.length ||
      story.some((x,i) => x.at_ms !== rows[i].end || x.at_ms !== sheet.cues[i].at_ms ||
        x.text !== sheet.cues[i].text || x.reaction !== sheet.cues[i].reaction ||
        x.duration_ms !== sheet.cues[i].duration_ms)) throw Error('Wrong demo fixture')
  demos.set(sheet, new Map(sheet.cues.map((cue,i) => [cue, {line: story[i], index: i}])))
}

export function gapEnd(sheet: CueSheet, cue: Cue) {
  // Authored voice slots for the four synthetic asides. No lookahead or implicit
  // approval to talk over imported subtitles or provider playback.
  const item = demos.get(sheet)?.get(cue)
  return item ? [5000, 10000, 15000, 20000][item.index] : undefined
}

export function spokenLine(sheet: CueSheet | null, cue: Cue, actor: Speaker) {
  const item = sheet && demos.get(sheet)?.get(cue)
  return (actor === 'produce' ? undefined : item?.line[actor]) ?? react(cue.text, actor)
}

export function replyTo(sheet: CueSheet | null, key: string | null, ms: number | null,
  question: string, who: Speaker) {
  const events = pastOnly(sheet, key, ms)
  const latest = events.at(-1)
  const demo = sheet && key === 'yt:DEMO0000001' && demos.get(sheet)
  const label = infer(question)
  const topic = ['bell','destination','sun','keys'].indexOf(label)
  const from = (cue: Cue | undefined, text?: string) => ({
    text: text ?? (cue ? spokenLine(sheet, cue, who) : 'We have not seen that yet.'),
    expires: cue ? cue.at_ms + memoryMs : Infinity,
  })
  if (topic >= 0) {
    const cue = demo && events.find(c => demo.get(c)?.index === topic)
    return cue ? from(cue, facts[topic]) : from(undefined)
  }
  if (latest && label === 'recap' && demo && demo.has(latest))
    return from(latest, facts[demo.get(latest)!.index])
  if (latest && (label === 'recap' || label === 'opinion')) return from(latest)
  if (/\b(music|soundtrack|song)\b/i.test(question))
    return from(events.findLast(c => c.text === music))
  if (Object.hasOwn(reactions, label) && !(label === 'funny' && /joke|make me laugh/i.test(question))) {
    const row = reactions[label as keyof typeof reactions]
    return from(events.findLast(c => c.text === row[1]))
  }
  return from(undefined, answer(who, question))
}
