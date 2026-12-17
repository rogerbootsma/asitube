// SAPI US-English jaw openness. 0 is silence and 21 is the B/P/M closure.
// This channel drives the existing muzzle and coat together, without human lip shapes.
const jaw = [0,.9,1,.84,.64,.56,.42,.46,.58,.78,.62,.94,.33,.32,.38,.16,.2,.26,.12,.27,.39,0]
export type Clip = { duration: number; track: Uint8Array; data: string }
export function speechPose(clip: Clip, seconds: number) {
  const ms = seconds * 1000, {track,duration} = clip
  if (!Number.isFinite(ms) || ms < 0 || ms >= duration) return 0
  const start = (i: number) => track[i] + 256 * track[i+1]
  let i = track.length - 3
  while (i >= 0 && start(i) > ms) i -= 3
  if (i < 0 || !jaw[track[i+2]]) return 0
  const target = jaw[track[i+2]]
  const end = i+3 < track.length ? start(i+3) : duration
  const ramp = Math.min(20, (end-start(i))/2)
  const blend = (v: number, dist: number) =>
    target + ((v ? (v+target)/2 : 0)-target)*Math.max(0,1-dist/ramp)
  return ms-start(i) < ramp
    ? blend(jaw[track[i-1]],ms-start(i))
    : blend(jaw[track[i+5]],end-ms)
}

export async function readClips(records: Record<string,string>) {
  const pack = new Map<string,Clip>()
  await Promise.all(Object.entries(records).map(async ([line,record]) => {
    const [checksum,ms,shapes,data] = record.split(':')
    const body = record.slice(checksum.length+1)
    const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(line+'\n'+body))
    if (btoa(String.fromCharCode(...new Uint8Array(digest))) !== checksum || !data)
      throw Error('Recording mismatch')
    const track = Uint8Array.from(atob(shapes),c=>c.charCodeAt(0))
    const duration = Number(ms)
    if (!Number.isInteger(duration) || duration<=0 || duration>65535 ||
        !track.length || track.length%3 || track.at(-1)!==0) throw Error('Invalid track')
    let last = -1
    for (let i=0;i<track.length;i+=3) {
      const t = track[i] + 256*track[i+1]
      if (t<=last || t>=duration || track[i+2]>=jaw.length) throw Error('Invalid shape')
      last=t
    }
    pack.set(line,{duration,track,data})
  }))
  return pack
}
