// Parse and link without evaluating any deployed JavaScript. No npm dependencies in CI.
import {SourceTextModule} from 'node:vm'
import {readFile} from 'node:fs/promises'
import {classicFiles, classicVersion} from './classic-delivery.mjs'
const modules={},sources={}
for(const file of classicFiles){
  const text=sources[file]=await readFile('dist/'+file,'utf8')
  modules[file]=new SourceTextModule(text,{identifier:file})
  // Generated entries contain exactly one static import. No dynamic imports or re-exports from other files.
  const count=file==='classic-core.js'?0:1
  if((text.match(/\bimport\b/g)||[]).length!==count || (text.match(/\bimport\s*\{/g)||[]).length!==count)
    throw Error('Unexpected import in '+file)
}
const core=modules['classic-core.js']
const version=classicVersion(sources)
const allowed='./classic-core.js?v='+version
await core.link(()=>{ throw Error('Classic core must be self-contained') })
for(const [file,fn] of [['classic.js','createClassicCinema'],['guests.js','createAudience']]){
  const mod=modules[file]
  const requests=mod.moduleRequests?.map(m=>m.specifier)??mod.dependencySpecifiers
  if(requests.length!==1||requests[0]!==allowed)throw Error('Stale or unexpected module reference in '+file)
  await mod.link(name=>{
    if(name!==allowed)throw Error('Unexpected Classic dependency '+name)
    return core
  })
  if(!Object.getOwnPropertyNames(mod.namespace).includes(fn))throw Error('Missing export '+fn)
}
if(!sources['classic-core.js'].includes('three.js authors'))throw Error('Missing Three license')
console.log('Classic module linkage verified',version)
