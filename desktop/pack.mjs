// Run separately from the public build. Accept only the six licensed runtime
// conversions. Never evaluate studio code or copy input modules into dist.
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
const source=process.argv[2]
if(!source)throw Error('Provide the studio project root')
const keys=['cabin','tiger','dog','monkey','gorilla','frog']
const resources=await Promise.all(keys.map(async name=>{
  const file=name==='cabin'?'venues/localCabin.ts':'avatars/localCast/'+name+'.private.ts'
  const text=await readFile(join(source,'src/cinema',file),'utf8')
  const enc=text.split(/['"]/).filter(s=>s.length>1000&&s.startsWith("H4sI"))
  if(enc?.length!==1)throw Error('Unexpected input '+name)
  const data=Buffer.from(enc[0],'base64')
  const raw=gunzipSync(data,{maxOutputLength:128*1024*1024})
  const cabin=name==='cabin'
  const header=JSON.parse(cabin?raw.subarray(4,4+raw.readUInt32LE(0)):raw.subarray(0,raw.indexOf(10)))
  if(!Array.isArray(cabin?header.meshes:header.parts))throw Error(name)
  return data
}))
// The ASI scene format multiplexes the compressed streams in 16 KiB blocks.
const header=Buffer.alloc(32)
header.write('ASIRIDE1')
resources.forEach((s,i)=>header.writeUInt32LE(s.length,8+i*4))
const blocks=[header]
for(let i=0;i<Math.max(...resources.map(s=>s.length));i+=16384)
  for(const s of resources)if(i<s.length)blocks.push(s.subarray(i,i+16384))
const ride=Buffer.concat(blocks)
if(ride.length>25*1024*1024)throw Error('Cloudflare Pages file limit')
const hash=createHash('sha256').update(ride).digest('hex')
const filename=hash.slice(0,24)+'.asi'
const dir='qa/cloudflare/'+hash.slice(0,24)
await mkdir(dir,{recursive:true})
await writeFile(dir+'/'+filename,ride)
await writeFile(dir+'/_headers','/*\n  Access-Control-Allow-Origin: https://asitube.com\n  X-Content-Type-Options: nosniff\n  X-Robots-Tag: noindex, nofollow, nosnippet\n  Content-Security-Policy: default-src \'none\'; frame-ancestors \'none\'\n/'+filename+'\n  Content-Type: application/octet-stream\n  Cache-Control: public, max-age=31536000, immutable\n')
await writeFile(dir+'/404.html','<!doctype html><meta charset="utf-8"><title>ASITube</title><a href="https://asitube.com/">ASITube cinema</a>')
const manifest={host:'https://asitube-assets.pages.dev',filename,hash,bytes:ride.length}
await writeFile('desktop/asset-manifest.json',JSON.stringify(manifest,null,2)+'\n')
console.log(dir,manifest)
