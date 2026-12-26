// Offline only. Start from an exact, previously reviewed Cloudflare asset snapshot.
// No provider credentials or publishing operations belong in this tool.
import {readFile, readdir, mkdir, writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {names,host,sha,checkManifest,stagePath} from './classic-delivery.mjs'
import ride from './asset-manifest.json' with {type:'json'}
const source=process.argv[2]
if(!source)throw Error('Pass the studio root containing src/cinema/prototypes/audience/cast')
const previous='qa/previous-assets'
const previousNames=(await readdir(previous)).sort()
if(previousNames.join()!==[ride.filename,'404.html','_headers'].sort().join())
  throw Error('Review the entire previous inventory before changing the retained set')
const old=await readFile(join(previous,ride.filename))
if(old.length!==ride.bytes||sha(old)!==ride.hash||ride.host!==host)throw Error('Incorrect retained ride')
const headers=await readFile(join(previous,'_headers'),'utf8')
for(const line of ['Access-Control-Allow-Origin: https://asitube.com','X-Content-Type-Options: nosniff',
  'X-Robots-Tag: noindex','/'+ride.filename,'Content-Type: application/octet-stream',
  'Cache-Control: public, max-age=31536000, immutable'])
  if(!headers.includes(line))throw Error('Missing retained header '+line)

const data={host,files:{}}
const binaries=new Map()
for(const name of names){
  const path=name==='light.bin'?'qa/classic-input/light.bin':join(source,'src/cinema/prototypes/audience/cast',name)
  const bytes=await readFile(path), hash=sha(bytes), filename=hash.slice(0,24)+'.bin'
  data.files[name]={filename,hash,bytes:bytes.length}
  binaries.set(filename,bytes)
}
checkManifest(data)
const dir=stagePath(data)
await mkdir(dir,{recursive:true})
const additions=[...binaries.keys()].map(filename=>'/'+filename+'\n  Content-Type: application/octet-stream\n  Cache-Control: public, max-age=31536000, immutable\n').join('')
binaries.set(ride.filename,old)
binaries.set('404.html',await readFile(join(previous,'404.html')))
binaries.set('_headers',Buffer.from(headers.trimEnd()+'\n'+additions))
for(const [file,bytes] of binaries){
  await writeFile(join(dir,file),bytes)
  if(!(await readFile(join(dir,file))).equals(bytes))throw Error('Incorrect staged bytes '+file)
}
if((await readdir(dir)).length!==binaries.size)throw Error('Unexpected staged files')
await writeFile('desktop/classic-manifest.json',JSON.stringify(data,null,2)+'\n')
console.log('Local only',dir,binaries.size,'files',Object.values(data.files).reduce((sum,f)=>sum+f.bytes,0),'new bytes')
console.log('Confirm the live asset inventory independently before any replacement.')
