import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {readManifest,stagePath,sha,checkManifest,checkClassicSizes,classicFiles} from './classic-delivery.mjs'
import ride from './asset-manifest.json' with {type:'json'}
const data=await readManifest(), dir=stagePath(data)
const files=Object.values(data.files)
assert.equal(files.length,30)
const headers=await readFile(dir+'/_headers','utf8')
assert.ok(headers.startsWith((await readFile('qa/previous-assets/_headers','utf8')).trimEnd()))
assert.deepEqual((await readdir(dir)).sort(),['_headers','404.html',ride.filename,...files.map(f=>f.filename)].sort())
for(const f of [...files,ride]){
  const buf=await readFile(dir+'/'+f.filename)
  assert.equal(sha(buf),f.hash)
  assert.equal(buf.length,f.bytes)
  assert.ok(headers.includes('/'+f.filename+'\n  Content-Type: application/octet-stream\n  Cache-Control: public, max-age=31536000, immutable'))
}
assert.throws(()=>checkManifest({...data,files:{...data.files,'bad.bin':ride}}))
for(const bytes of [[150000,80000,30000],[140000,90000,40000]])assert.throws(()=>checkClassicSizes(Object.fromEntries(classicFiles.map((name,i)=>[name,bytes[i]]))))
const result=await build({entryPoints:['desktop/cinema/classicAssets.ts'],bundle:true,format:'esm',write:false,define:{__CLASSIC_VERSION__:'"qa"'}})
const loader=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
globalThis.location={protocol:'https:'}
let count=0
globalThis.fetch=async (url,options)=>{
  count++
  assert.equal(options.credentials,'omit')
  assert.equal(options.redirect,'error')
  assert.equal(options.referrerPolicy,'no-referrer')
  const f=files.find(f=>url===data.host+'/'+f.filename)
  assert(f)
  const buf=await readFile(dir+'/'+f.filename)
  if(count===1)return new Response('fail',{status:503})
  if(count===2)return new Response(buf.subarray(1))
  if(count===3)buf[0]^=1
  return new Response(buf)
}
const load=loader.loadClassicAsset
await assert.rejects(load('../bad.bin'),/Unknown/)
await assert.rejects(load('__proto__'),/Unknown/)
await assert.rejects(load('light.bin'),/unavailable/)
await assert.rejects(load('light.bin'),/Incomplete/)
await assert.rejects(load('light.bin'),/integrity/)
const light=load('light.bin')
assert.equal(light,load('light.bin'))
await light
assert.equal(light,load('light.bin'))
assert.equal(count,4)
for(const name of Object.keys(data.files).slice(1)){
  const request=load(name)
  assert.equal(request,load(name))
  assert.equal((await request).byteLength,data.files[name].bytes)
}
assert.equal(count,33)
console.log('PASS staged inventory, retained headers, 30 loader digests, invalid names, HTTP, truncation, corruption, retries, deduplication, light reuse and budget boundaries')
