// The white fox without a browser: files, seat limits and ten simulated minutes of nine tails.
import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
await mkdir('qa',{recursive:true})
await build({stdin:{contents:`export * from './desktop/fox/tails';export {createRig,calm,darts} from './desktop/fox/rig';export {readFox,readCoat} from './desktop/fox/fox'
export {names,roomNames,answer,phrases} from './desktop/cinema/avatars/dialogue';export {react,reactions} from './desktop/cinema/avatars/subtitles';export {cadillacFox,cabinLight} from './desktop/fox/cadillac'`,resolveDir:process.cwd()},bundle:true,format:'esm',outfile:'qa/check-fox.mjs',logLevel:'error'})
const {createTails,roots,NODES,TAILS,createRig,calm,darts,readFox,readCoat,names,roomNames,answer,react,reactions,cadillacFox,cabinLight}=await import('../qa/check-fox.mjs')
const file=async n=>{const b=await readFile('dist/fox/'+n);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}
// Files
const data=await readFox(await file('fox.bin')),extra=await readCoat(await file('fox-coat.bin'),data.head.coat)
assert.equal(data.index.length,data.head.triangles*3)
assert(data.index.every(i=>i<data.head.vertices))
assert.equal([...data.coat,...extra].reduce((n,b)=>n+b.length/28,0),data.head.coat.reduce((a,b)=>a+b,0))
for(const b of [data.skin.data,...data.coat,...extra]){const at=b===data.skin.data?13:19,size=b===data.skin.data?data.skin.stride:28;for(let i=at;i<b.length;i+=size)assert(b[i]<data.head.joints&&b[i+1]<data.head.joints)}
// Poses stay finite and her paws reach the wheel
const rig=createRig(data.bones)
for(const posture of ['sit','stand','drive'])for(const yaw of [-1.7,0,1.7]){rig.pose({...calm(posture),yaw,pitch:.3,blink:1,jaw:1});assert(rig.matrices.every(Number.isFinite))}
// Words: one line of her own everywhere, and only the Cadillac offers her
assert.equal(Object.keys(names).at(-1),'fox');assert(!('fox' in roomNames))
for(const row of Object.values(reactions)){assert.equal(row.length,7);assert.equal(react(row[1],'fox'),row[5]);assert.equal(react(row[1],'tiger'),row[4])}
for(const q of ['hello','tell me a joke','how are you feeling','thanks','your name','zzz'])assert(answer('fox',q).length>5)
assert.match(answer('tiger','hello'),/Evening/)
// Tails
let seed=7
const random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296,t=createTails(random)
let contact=0,over=0,count=0,a=null,b=null
const jolts=[]
for(let f=0;f<36000;f++){
  t.update(1/60,roots,[0,.1,-1])
  // Tips glide. A tremble shows as a large change of speed from one picture to the next.
  const tip=Array.from({length:TAILS},(_,i)=>t.node(i,NODES-1))
  if(f>200)tip.forEach((p,i)=>jolts.push(Math.hypot(...p.map((v,n)=>v-2*b[i][n]+a[i][n]))*3600))
  a=b;b=tip
  if(f<120||f%20)continue
  count++;contact+=t.contacts(0).length>0;over+=t.clash()>2
  for(let i=0;i<TAILS;i++){let l=0;for(let k=1;k<NODES;k++){const a=t.node(i,k),b=t.node(i,k-1);l+=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])}assert(Math.abs(l-t.setup.length)<t.setup.length*.02,'length '+l)}
}
assert(contact/count>.9,'tails should touch');assert(over/count<.05,'tails should not run through each other')
jolts.sort((a,b)=>a-b);assert(jolts[Math.floor(jolts.length*.99)]<2500,'tails tremble')
// In the car with a stand-in graphics context: every seat, a film, a curve, a hidden and a lost context
const made=new Set(),gl=new Proxy({getProgramParameter:()=>true,getParameter:()=>[0,0,1600,900],getActiveUniform:()=>({name:'model'}),getAttachedShaders:()=>[],getExtension:()=>null,drawingBufferWidth:1600,drawingBufferHeight:900,
  uniformMatrix4fv(_,__,m){assert([...m].every(Number.isFinite))}},{get:(o,k)=>o[k]??(String(k).startsWith('create')?()=>{const x={};if(k!=='createShader')made.add(x);return x}:String(k).startsWith('delete')?x=>made.delete(x):/^[A-Z_0-9]+$/.test(String(k))?1:()=>{})})
const asked=[],car=await cadillacFox(async n=>{asked.push(n);return file(n)},random),I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]
const frame=(o={})=>({t:0,aspect:16/9,eco:false,viewer:true,glance:0,hello:0,bend:0,reduced:false,passenger:false,ride:{seat:0,guests:['','','']},...o})
let time=0
for(const seat of [1,2,3,4])for(let i=0;i<240;i++){
  car.update(frame({t:time+=1/30,watching:i>120,bend:Math.sin(i/20),glance:seat,ride:{seat:i>180&&seat!==2?2:0,guests:['','','']}}),seat)
  car.draw(gl,I,I,{dim:.5,screenL:[.4,.3,.2],screenR:[.2,.3,.4],solar:[0,1,0],solarColor:[1,.8,.6],cabin:[0,0,1]})
  for(let n=0;n<TAILS;n++)assert(car.fox.tails.node(n,NODES-1).every(Number.isFinite))
}
// Her eyes: small jumps with rest in between, and a slow blink for whoever she turns to
let moving=0,last=darts(0);for(let t=0;t<120;t+=.01){const d=darts(t);assert(Math.abs(d[0])<=.05&&Math.abs(d[1])<=.025);if(Math.hypot(d[0]-last[0],d[1]-last[1])>1e-6)moving++;last=d}
assert(moving>200&&moving<12000*.12,'eyes should rest between jumps '+moving)
let lids=[];for(let i=0;i<90;i++){car.update(frame({t:time+=1/30,glance:9}),1);lids.push(car.fox.mood.blink)}
assert(lids.filter(v=>v>.85).length>=3,'a friendly blink with every glance');assert(lids.slice(70).some(v=>v<.05),'and open eyes after it')
// With a film on, no tail tip hangs in front of the screen
for(let i=0;i<400;i++)car.update(frame({t:time+=1/30,watching:true}),1)
let blocked=0
for(let i=0;i<300;i++){car.update(frame({t:time+=1/30,watching:true}),1);for(let n=0;n<TAILS;n++)for(let k=6;k<NODES;k++){const p=car.fox.tails.node(n,k),x=-.414-p[0]*.0118,y=.565+p[1]*.0118,z=.045-p[2]*.0118,d=1.265-z;if(d>.15&&Math.abs(x)<.42*d&&Math.abs(y-1.195-.15*d)<.25*d)blocked++}}
assert(blocked<300*TAILS*14*.002,'tails in front of the film '+blocked)
// A film that runs: her tails sink calmly, hang behind the seat and stay out of the way. A short pause changes nothing, a long one wakes them.
const at={1:[-.414,.565,.045],2:[.414,.565,.085],3:[-.43,.565,.95],4:[.43,.565,.95]}
for(const seat of [1,2,3,4]){
  const spot=(n,k)=>{const p=car.fox.tails.node(n,k),a=at[seat];return [a[0]-p[0]*.0118,a[1]+p[1]*.0118,a[2]-p[2]*.0118]},back=seat<3?0:.87
  const run=(seconds,o,each=()=>{})=>{for(let i=0;i<seconds*60;i++){car.update(frame({t:time+=1/60,...o}),seat);each()}}
  const hanging=()=>Array.from({length:TAILS},(_,n)=>spot(n,NODES-1)).filter(p=>p[1]<.9&&p[2]>.32+back).length
  run(8,{watching:true});assert(hanging()<3,'up until the film starts')
  let a,b;const jerks=[]
  run(11,{watching:true,playing:true},()=>{const tip=Array.from({length:TAILS},(_,n)=>car.fox.tails.node(n,NODES-1));if(a)tip.forEach((p,i)=>jerks.push(Math.hypot(...p.map((v,c)=>v-2*b[i][c]+a[i][c]))*3600));a=b;b=tip})
  jerks.sort((x,y)=>x-y);assert(jerks[Math.floor(jerks.length*.99)]<4000,'they sink calmly '+jerks[Math.floor(jerks.length*.99)])
  assert.equal(hanging(),7,'seven tails hang behind seat '+seat)
  run(6,{watching:true,playing:true},()=>{for(let n=0;n<TAILS;n++)for(let k=3;k<NODES;k++){const p=spot(n,k);assert(p.every(Number.isFinite)&&p[1]>.2&&p[1]<1.3&&Math.abs(p[0])<.86,'a tail left the car '+p)}})
  run(6,{watching:true});assert.equal(hanging(),7,'a short pause changes nothing')
  run(14,{watching:true});assert(hanging()<3,'after a long pause they are up again')
}
car.update(frame({reduced:true,t:0}),1);car.draw(gl,I,I,{})
await new Promise(r=>setTimeout(r,300));assert.deepEqual(asked,['fox.bin','fox-coat.bin'])
car.dispose();assert.equal(made.size,0,'graphics memory is released')
for(const l of [{},{dim:1,screenL:[1,1,1],screenR:[1,1,1]},{solar:[0,0,1],solarColor:[2,2,2]}])assert(Object.values(cabinLight(l)).flat().every(Number.isFinite))
console.log('Fox: files, poses, words, ten minutes of tails, four seats, film view, tails at rest and clean-up passed')
