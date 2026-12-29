// node tests/people.mjs - no browser. The people of the seat menu against the people that can be made.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'
const bundle=async code=>{
  const out=await build({stdin:{contents:code,resolveDir:'desktop/cinema/people',loader:'ts'},bundle:true,format:'esm',write:false,target:'es2022'})
  return import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].text).toString('base64'))
}
const {list,OUTFITS,buildPerson,toBuffers,bases,createCloth}=await bundle(`
  export * as list from './list';export {OUTFITS,buildPerson,toBuffers} from './builder.js'
  export {default as bases} from './bases.js';export {createCloth} from './cloth.js'`)
for(const sex of ['f','m'])
  assert.deepEqual(list.outfits[sex],Object.fromEntries(Object.entries(OUTFITS[sex]).map(([k,v])=>[k,v.name])),'Menu and wardrobe differ')
let made=0,most=0
for(const base of bases.people){
  Object.assign(base,JSON.parse(await readFile('desktop/cinema/people/bodies/'+base.code+'.json','utf8')))
  for(const outfit of Object.keys(OUTFITS[base.sex])){
    const id='person:'+base.code+':'+outfit+':7:bfn'
    assert(list.isPerson(id),id)
    const person=buildPerson(base,outfit,bases.hand),cloth=createCloth(person),b=toBuffers(person,cloth?.own)
    for(const key of ['position','nrm','aux','skin','info'])assert(b[key].every(Number.isFinite),id+' '+key)
    most=Math.max(most,b.count/3);made++
  }
}
for(let i=0;i<4000;i++){
  const id=list.randomPerson(i%2?'f':'m'),p=list.parsePerson(id)
  assert(p&&list.sexOf(p)===(i%2?'f':'m')&&list.personId(p)===id&&list.personName(id).includes(' · '))
  const other=list.recolor(p)
  assert(list.isPerson(other)&&list.personName(other)===list.personName(id))
  assert.notEqual(list.parsePerson(list.randomPerson(list.sexOf(p),p)).body,p.body)
}
for(const bad of [null,5,'','frog','person:09:tea:7:bfn','person:01:tea:7:bfn','person:04:tux:7:bfn','person:04:tea:0:bfn','person:04:tea:100000:bfn',
  'person:04:tea:7:xfn','person:04:tea:7:bfn ','person:04:constructor:7:bfn','person:04:tea:7:bfn\n'])assert(!list.isPerson(bad),String(bad))
console.log('People passed:',made,'combinations, at most',most,'triangles')

// The built module in a room without a picture: who is shown, who sits where, and that all is put away.
const T=await import('three')
const {makePerson}=await import('data:text/javascript;base64,'+Buffer.from(await readFile('dist/people.js','utf8')).toString('base64'))
const root=new T.Group(),room={T,root,lighting:'',uniforms:{}}
const body=async code=>JSON.parse(await readFile('dist/people/'+code+'.json','utf8'))
const make=(id,own)=>makePerson('person:'+id+':7:bfn',body,{...room,own})
const seat=id=>({id,x:0,y:0,z:0,turn:0,chair:{x:id*.9,y:0,z:0}})
const shown=()=>root.children.map(m=>+(m.visible&&m.layers.mask===1)).join('')
const hips=()=>root.children.map(m=>m.material.uniforms.bones.value[3].toFixed(1)).join(' ')
let t=0
const run=(people,n,sitting,step=1/60)=>{for(let i=0;i<n;i++){t+=step;for(const p of people)p.update(t,sitting)}}
const a=await make('04:gala'),b=await make('05:tea')
a.move(seat(1));b.move(seat(2))
run([a,b],3,-1,0);assert.equal(shown(),'11','A still room shows everybody at once')
run([a,b],3,1,0);assert.equal(shown(),'01','A companion whose seat you take is hidden')
run([a,b],300,-1);assert.equal(shown(),'11')
a.move(seat(3));b.move(seat(1));run([a,b],300,-1)
assert.equal(shown(),'11');assert.equal(hips(),'2.7 0.9','They changed places')
const own=await make('01:tux',true);own.move(seat(3))
run([own,a,b],200,3);assert.equal(shown(),'011','Your own body takes the place of the companion')
own.move(seat(4));run([own,a,b],100,4);assert.equal(shown(),'111')
assert(root.children.every(m=>m.material.uniforms.bones.value.every(Number.isFinite)))
assert.throws(()=>a.move({id:9,x:0,y:0,z:0,turn:0}),/Measure/)
await assert.rejects(makePerson('person:04:gala:7:bfn',body,{...room,shade:{}}))
for(const p of [a,b,own]){p.dispose();p.dispose()}
assert.equal(root.children.length,0)
console.log('Seats passed')
