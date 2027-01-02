// The Cloud House without a browser: its packed model, its seats, and whether one can walk everywhere.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {inflateRawSync} from 'node:zlib'
import {build} from 'esbuild'
import {housePlugin} from '../desktop/build-house.mjs'
const text=(await build({stdin:{contents:"export {ground,moments,skies} from './desktop/house/house.ts';export * from './desktop/house/plan.ts';export {names} from './desktop/house/skins.ts'",resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'esm',platform:'neutral',mainFields:['module','main'],write:false,plugins:[housePlugin]})).outputFiles[0].text
const {ground,seats,choices,cinemaSeats,floors,screen,pool,names,moments,skies,free,railStools}=await import('data:text/javascript;base64,'+Buffer.from(text).toString('base64'))
const raw=inflateRawSync(await readFile('desktop/house/model/house.bin')),size=raw.readUInt32LE(0),head=JSON.parse(raw.subarray(4,4+size))
// ---- the model
assert.equal(head.seats,seats.length,'The model was packed for another plan: run desktop/house/make/pack.ts again')
let patches=0,triangles=0
for(const p of head.parts){
  for(const m of p.mats)assert(names.includes(m),'No surface '+m)
  if(!p.glass){assert.equal(p.base,patches);patches+=p.nc*p.count}
  assert(p.n>0&&p.count>0&&p.levels.length&&p.levels.every(l=>l[2]%3===0&&l[1]===l[2]*3));assert(p.levels.every((l,i)=>!i||l[2]<=p.levels[i-1][2]))
  triangles+=p.levels[Math.min(1,p.levels.length-1)][2]/3*p.count
}
assert.equal(patches,head.patches);assert(triangles<2.5e6);assert(head.parts.some(p=>p.name.startsWith('Bar stool'))&&head.parts.filter(p=>p.name.startsWith('Bottle')).length>=10)
console.log('PASS model:',head.parts.length,'shapes,',patches,'patches of light,',Math.round(triangles/1e3)+'k triangles at a middle distance')
// ---- the seats: those of the station under the same numbers, stools at the bar, and room for everybody in the shader
const station=JSON.parse(await readFile('desktop/station/prototypes/station/seats.json'))
station.forEach((s,i)=>{assert.equal(seats[i].label,s.name);assert(Math.abs(seats[i].at.x-s.at[0])<1e-9)})
assert.equal(choices.length,station.length+railStools.length);assert.equal(cinemaSeats,seats.length)
const low=seats.filter(s=>s.kind==='sack');assert(new RegExp('guestAt\\['+low.length+'\\]').test(await readFile('desktop/build-house.mjs','utf8')),'The shader must have room for all low seats')
for(const name of free)assert(low.some(s=>s.label===name),'No seat '+name)
// From every seat the lower edge of the film is higher than the water and the rail, and nobody sits behind the screen.
for(const s of choices){const e=s.eye.clone().applyQuaternion(s.turn).add(s.at);assert(e.z>screen.z+3&&screen.y-screen.high>.8)}
console.log('PASS',choices.length,'seats for visitors,',low.length,'places for creatures')
// ---- walking: from the last floor of the cinema to everywhere
const step=.1,key=(x,z)=>Math.round(x/step)+'/'+Math.round(z/step),seen=new Map(),todo=[[0,7.5,1.5]];seen.set(key(0,7.5),1.5)
while(todo.length){const [x,z,y]=todo.pop();for(const [a,b] of [[step,0],[-step,0],[0,step],[0,-step]]){const X=+(x+a).toFixed(3),Z=+(z+b).toFixed(3),k=key(X,Z);if(seen.has(k))continue;const h=ground(X,Z,y);if(h===null)continue;seen.set(k,h);todo.push([X,Z,h])}}
for(const [x,z,y,name] of [[0,9.9,2.25,'the bar'],[4,11.4,2.25,'the side of the bar'],[0,2.9,.75,'the middle floor'],[0,-2.75,0,'the edge of the pool'],[0,-8.3,0,'the bow'],[2.6,-7.3,0,'where the film appears'],[5.5,-5,0,'the terrace']])assert.equal(seen.get(key(x,z)),y,'Cannot walk to '+name)
for(const k of seen.keys()){const [i,j]=k.split('/').map(Number),x=i*step,z=j*step;assert(!(Math.abs(x)<pool.half[0]&&Math.abs(z-pool.z)<pool.half[1]),'Walking on water');assert(Math.abs(x)<7.3&&z>-9.2&&z<12.6,'Walking on air')}
assert.deepEqual([...new Set([...seen.values()])].filter(h=>floors.some(f=>f.y===h)).sort(),[0,.75,1.5,2.25])
assert(moments.golden&&skies.some(s=>s[0]==='fair'))
console.log('PASS one can walk to the bar, all floors, round the pool, and nowhere else')
