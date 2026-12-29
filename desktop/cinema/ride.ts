import manifest from '../asset-manifest.json'

const names=['cabin','tiger','dog','monkey','gorilla','frog']
// Share the verified streams across independent venue bundles.
const slot = Symbol.for('asi:ride:' + manifest.hash)
const cache = globalThis as typeof globalThis & { [slot]?: Promise<Uint8Array[]> }
async function load() {
  const base=location.protocol==='https:' ? manifest.host : ''
  const response=await fetch(base+'/'+manifest.filename,{
    credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(45000),
  })
  if(!response.ok)throw Error('Cinema assets unavailable')
  const buffer=await response.arrayBuffer()
  if(buffer.byteLength!==manifest.bytes)throw Error('Incomplete cinema assets')
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',buffer))
  const hex=Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('')
  if(hex!==manifest.hash)throw Error('Cinema integrity check failed')
  const bytes=new Uint8Array(buffer), header=new DataView(buffer)
  if(new TextDecoder().decode(bytes.subarray(0,8))!=='ASIRIDE1')throw Error('Unknown scene format')
  const streams=names.map((_,i)=>new Uint8Array(header.getUint32(8+4*i,true)))
  let pos=32
  for(let offset=0;pos<bytes.length;offset+=16384){
    const previous=pos
    for(const s of streams){
      const size=Math.min(16384,s.length-offset)
      if(size<=0)continue
      s.set(bytes.subarray(pos,pos+size),offset)
      pos+=size
    }
    if(previous===pos)throw Error('Invalid scene layout')
  }
  return streams
}
/** Starts the download without waiting for the renderer. A failure is retried on use. */
export function warmRide() {
  cache[slot]??=load().catch(error=>{delete cache[slot];throw error})
  cache[slot].catch(()=>{})
}
export async function resource(name:string) {
  const index=names.indexOf(name)
  if(index<0)throw Error('Unknown scene component')
  const pending=cache[slot]??=load().catch(error=>{delete cache[slot];throw error})
  const stream=new Blob([(await pending)[index]]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}
