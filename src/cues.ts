export type Cue = {at_ms:number,duration_ms:number,reaction:string,text:string}
export type CueSheet = {schema_version:string,video_key:string,cues:Cue[]}

export function cueAt(sheet: CueSheet | null, key: string | null, ms: number | null): Cue | null {
  if (!sheet || sheet.video_key !== key || ms == null || !Number.isFinite(ms) || ms < 0) return null
  let lo = 0,
    hi = sheet.cues.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (sheet.cues[mid].at_ms <= ms) lo = mid + 1
    else hi = mid
  }
  // Latest cue takes over, including when seeking backwards.
  const cue = sheet.cues[lo - 1]
  return cue && ms < cue.at_ms + cue.duration_ms ? cue : null
}

// Derive pose entirely from media time so pause, seek and replay are deterministic.
export function pose(cue: Cue | null, ms: number | null, reduced: boolean) {
  const phase = cue && ms != null ? (ms - cue.at_ms) / cue.duration_ms : 0
  const lift = reduced ? 0 : Math.sin(phase * Math.PI)
  const bounce = Math.sin(phase * Math.PI * 6) * lift
  const kind = cue?.reaction
  return {
    pitch: kind === 'nod' ? bounce * 0.35 : kind === 'gasp' ? 0.29 * lift : 0,
    roll: kind === 'think' ? 0.32 * lift : kind === 'smile' ? -0.17 * lift : 0,
    rise: kind === 'laugh' ? Math.abs(bounce) * 0.14 : kind === 'gasp' ? 0.09 * lift : 0,
    eyes: kind === 'gasp' ? 1.5 : kind === 'smile' || kind === 'laugh' ? 0.4 : 1,
  }
}
