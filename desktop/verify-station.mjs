import assert from 'node:assert/strict'
import {readFile,readdir,cp,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import station from './station-manifest.json' with {type:'json'}
import classic from './classic-manifest.json' with {type:'json'}
import ride from './asset-manifest.json' with {type:'json'}

const old=[ride,...Object.values(classic.files)]
const inventory=new Map(old.map(f=>[f.filename,f]))
const digest=b=>createHash('sha256').update(b).digest('hex')
assert.equal(station.host,'https://asitube-assets.pages.dev')
assert.equal(station.local,'')
let extra=0,reused=0
for(const [name,f] of Object.entries(station.files)){
  if(name.startsWith('cast-')){
    const prior=inventory.get(f.path)
    assert.equal(prior?.hash,f.hash)
    assert.equal(prior.bytes,f.bytes)
    reused++
  }else{
    assert.equal(f.path,'station/'+f.hash.slice(0,24)+'.bin')
    inventory.set(f.path,f)
    extra++
  }
}
assert.deepEqual([old.length,extra,reused,inventory.size],[31,17,29,48])
const root='qa/station-assets/', previous='qa/classic-assets/df412fa495cf88c406931211/'
const mode=process.argv[2]||'--local'
assert(['--assemble','--local','--public'].includes(mode))
const published=mode==='--public'
const rule='/station/*\n  Content-Type: application/octet-stream\n  Cache-Control: public, max-age=31536000, immutable\n'
if(!published){
  const headers=(await readFile(previous+'_headers','utf8')).trimEnd()+'\n'+rule
  if(mode==='--assemble'){
    await cp(previous,root,{recursive:true})
    await writeFile(root+'_headers',headers)
  }
  assert.equal(await readFile(root+'_headers','utf8'),headers)
  assert.deepEqual(await readFile(root+'404.html'),await readFile(previous+'404.html'))
  assert.deepEqual((await readdir(root,{recursive:true})).map(x=>x.replaceAll('\\','/')).sort(),[...inventory.keys(),'404.html','_headers','station'].sort())
}
let total=0
for(const [path,f] of inventory){
  let bytes
  if(published){
    const r=await fetch(station.host+'/'+path,{headers:{Origin:'https://asitube.com'},redirect:'error',signal:AbortSignal.timeout(60000)})
    assert.equal(r.status,200,path)
    assert.equal(r.headers.get('access-control-allow-origin'),'https://asitube.com')
    assert.equal(r.headers.get('content-type'),'application/octet-stream')
    assert.match(r.headers.get('cache-control'),/max-age=31536000, immutable/)
    assert.equal(r.headers.get('x-content-type-options'),'nosniff')
    bytes=Buffer.from(await r.arrayBuffer())
  }else bytes=await readFile(root+path)
  assert.equal(bytes.length,f.bytes,path)
  assert(bytes.length<25*1024*1024)
  assert.equal(digest(bytes),f.hash,path)
  total+=bytes.length
}
console.log('PASS',mode,inventory.size,'assets,',total,'bytes,',reused,'shared')
