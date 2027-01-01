// Link the shipped module graph without running scene code or requiring npm in Pages CI.
import {SourceTextModule} from 'node:vm'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const hash=text=>createHash('sha256').update(text).digest('hex')
const read=async file=>(await readFile(file,'utf8')).replaceAll('\r\n','\n')
const manifest=await read('desktop/station-manifest.json')
assert.equal(hash(manifest),'b418bc06ec68bb11f5eb660a87ac144ef487eba56b54113bbe00f54e462e15a8')
const names=['station-core.js','station.js','station-guests.js']
const sources=await Promise.all(names.map(n=>read('dist/'+n)))
const version=hash(sources.map(t=>t.replace(/("\.\/station-(?:core|guests)\.js)\?v=[a-f0-9]{16}"/g,'$1"')).join('\n')).slice(0,16)
const flow=await read('dist/flow.js')
assert(flow.includes('/station.js?v='+version),'Stale station program')
for(const f of Object.values(JSON.parse(manifest).files))assert(flow.includes(f.hash)&&flow.includes(f.path),'Stale '+f.path)
const modules=sources.map((source,i)=>{
  const statics=i===0?0:1
  // import.meta.url, once: the visit starts its second thread from its own module, see asinema/later.ts.
  assert.equal((source.match(/\bimport\.meta\b/g)||[]).length,i===1?1:0);assert.equal((source.match(/\bimport\.meta\.url\b/g)||[]).length,i===1?1:0)
  assert.equal((source.match(/\bimport\b(?!\.meta)/g)||[]).length,statics+(i===1?1:0))
  assert.equal((source.match(/\bimport\s*\{/g)||[]).length,statics)
  if(i===1)assert(source.includes('import("./station-guests.js?v='+version+'")'))
  return new SourceTextModule(source,{identifier:names[i]})
})
assert(sources[0].includes('three.js authors'))
await modules[0].link(()=>{throw Error('Station core must be self-contained')})
for(const i of [1,2]){
  const m=modules[i],allowed='./station-core.js?v='+version
  assert.deepEqual(m.moduleRequests?.map(r=>r.specifier)??m.dependencySpecifiers,[allowed])
  await m.link(name=>{assert.equal(name,allowed);return modules[0]})
  assert.deepEqual(Object.getOwnPropertyNames(m.namespace).sort(),i===1?['createStation','setSource']:['createGuests'])
}
console.log('Station module linkage and manifest verified',version)
