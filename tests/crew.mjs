// Who is in the car when the site opens: the potato, the peach and the four-tailed cat. Without a browser.
import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {readManifest,stagePath} from '../desktop/classic-delivery.mjs'
await mkdir('qa',{recursive:true})
await build({stdin:{contents:`export {cadillacCat} from './desktop/cat/cadillac';export {readCat} from './desktop/cat/cat';export * from './desktop/cinema/crew'
export {cabinCast} from './desktop/classic/prototypes/audience/cabinCast';export {isProduce} from './desktop/cinema/produce';export {seaGuests,validCrew} from './desktop/cinema/Ocean'`,resolveDir:process.cwd()},bundle:true,format:'esm',jsx:'automatic',outfile:'qa/check-crew.mjs',logLevel:'error',
  banner:{js:'import {createRequire} from "node:module";const require=createRequire(import.meta.url);'},platform:'node',define:{__SEAT_ANIMALS__:'""',__SEAT_PEOPLE__:'""',__CLASSIC_VERSION__:'""',__STATION_VERSION__:'""'}})
let wide=true;globalThis.matchMedia=()=>({matches:wide,addEventListener(){}})
const {cadillacCat,readCat,opening,firstGuests,untouched,settle,cabinCast,isProduce,seaGuests,validCrew}=await import('../qa/check-crew.mjs')

// The choice: new visitors and those who never chose get the crew, everybody else keeps what they chose
assert(isProduce(opening.driver)&&isProduce(opening.guests[0])&&opening.guests[1]==='cat')
assert.deepEqual(firstGuests(),opening.guests)
assert.deepEqual(settle({seat:0,guests:['','','']}).guests,opening.guests)
assert.deepEqual(settle({v:2,seat:0,guests:['','','']}).guests,['','',''])
assert.deepEqual(settle({seat:4,guests:['dog','','']}),{seat:4,guests:['dog','','']})
assert(untouched(opening.driver,firstGuests())&&!untouched('tiger',opening.guests)&&!untouched(opening.driver,['dog','cat','']))
wide=false;assert.deepEqual(firstGuests(),[opening.guests[0],'','']);assert(untouched(opening.driver,firstGuests()));wide=true
// At Open Sea the cat does not swim
assert(!seaGuests('tiger',['cat','dog',''],false).includes('cat')&&validCrew(seaGuests('',[],false)))

// The cat
const file=async()=>{const b=await readFile('dist/cat/cat.bin');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}
const data=await readCat(await file())
assert(data.index.every(i=>i<data.head.n)&&data.head.tris<180000)
let hairs=0;for(let i=0;i<data.index.length;i+=3)if(data.f.mat[data.index[i]]===9)hairs++
assert(hairs>50000,'lashes, whiskers and brows')
let seed=5;const random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
const live=new Set();let flip=true,drawn=0
const gl=new Proxy({UNPACK_FLIP_Y_WEBGL:37440,getProgramParameter:()=>true,getShaderParameter:()=>true,getParameter:k=>k===37440?flip:[0,0,1600,900],pixelStorei(k,v){if(k===37440)flip=!!v},getActiveUniform:()=>({name:'model'}),getAttachedShaders:()=>[],getExtension:n=>n==='EXT_color_buffer_float'?{}:null,
  drawingBufferWidth:1600,drawingBufferHeight:900,uniformMatrix4fv(_,__,m){assert([...m].every(Number.isFinite))},texSubImage2D(...a){assert(!flip,'colors upside down');assert(a.at(-1).every(Number.isFinite))},
  drawElementsInstanced(_,n,__,___,k){drawn+=n/3*k},drawArraysInstanced(_,__,n,k){drawn+=(n-2)*k},drawElements(_,n){drawn+=n/3}},
  {get:(o,k)=>o[k]??(String(k).startsWith('create')?()=>{const x={};if(k!=='createShader')live.add(x);return x}:String(k).startsWith('delete')?x=>live.delete(x):/^[A-Z_0-9]+$/.test(String(k))?1:()=>{})})
const car=await cadillacCat(file,random),P=[.97,0,0,0,0,1.73,0,0,0,0,-1,-1,0,0,-.02,0],from=([x,y,z])=>[1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1],eye=from([0,1.195,1.265])
const light={dim:.5,screenL:[.4,.3,.2],screenR:[.2,.3,.4],solar:[0,1,0],solarColor:[1,.8,.6],cabin:[0,0,1]}
const frame=(o={})=>({t:0,aspect:16/9,eco:false,viewer:true,glance:0,hello:0,bend:0,reduced:false,passenger:false,ride:{seat:0,guests:['','cat','']},...o})
let time=0
for(const seat of [2,3,4])for(let i=0;i<300;i++){
  car.update(frame({t:time+=1/60,watching:i>150,bend:Math.sin(i/20),glance:seat,hello:i>200?seat:0,peek:i>80&&i<120?-1:0}),seat)
  flip=true;drawn=0;car.draw(gl,eye,P,light);assert(flip,'leave the picture setting as it was')
  for(let n=0;n<4;n++)assert(car.cat.tails.node(n,17).every(Number.isFinite))
  if(seat===3)assert(drawn>1e5&&drawn<3.2e6,'triangles '+drawn)
}
assert(car.cat.compiled)
// Looking away from her costs nothing
car.update(frame({t:time+=1/60}),3);drawn=0;car.draw(gl,[0,0,-1,0,0,1,0,0,1,0,0,0,-1.265,-1.195,0,1],P,light);assert.equal(drawn,0)
// She sits: head below the top of the windshield, and looks at the visitor first
assert(car.state.face[1]<1.3&&car.state.face[0]<-.25&&car.state.face[2]>.5)
// In every seat she sits like a person: on the cushion, knees beyond or above its edge, no shin inside it, feet on the floor.
{
  const floor=.32,cushion={2:[-.425,.14,.555],3:[.51,1.05,.58],4:[.51,1.05,.58]}
  for(const seat of [2,3,4])for(const watching of [false,true]){
    for(let i=0;i<240;i++)car.update(frame({t:time+=1/60,watching}),seat)
    const M=car.matrix,R=car.cat.rig,at=k=>{const p=R.at[R.id[k]];return [0,1,2].map(c=>M[c]*p[0]+M[4+c]*p[1]+M[8+c]*p[2]+M[12+c])},[edge,,top]=cushion[seat],name=seat+(watching?' film':'')
    assert(Math.abs(at('root')[1]-top-.06)<.03&&at('root')[2]>edge+.1,'hips on the seat '+name)
    for(const k of ['L','R']){
      const knee=at('lowerleg01.'+k),foot=at('foot.'+k)
      assert(Math.abs(foot[1]-floor-.06)<.01,'feet on the floor '+name)
      for(let n=0;n<=10;n++){const p=knee.map((v,c)=>v+(foot[c]-v)*n/10);assert(!(p[2]>edge-.01&&p[1]<top+.02&&p[1]>.40),'shin in the seat '+name+' '+k+' '+p.map(v=>v.toFixed(2)))}
      assert(Math.abs(knee[0])<.64&&Math.abs(at('wrist.'+k)[1]-knee[1])<.13,'hands on the lap '+name)
    }
  }
  for(let i=0;i<240;i++)car.update(frame({t:time+=1/60}),3)
}
// With a film on no tail hangs in front of the screen, and her head is beside it
let blocked=0
for(let i=0;i<600;i++){car.update(frame({t:time+=1/60,watching:true,playing:true}),3);if(i<300)continue
  const a=[0,1.195,1.265],look=p=>{const d=a[2]-p[2];return d>.15&&Math.abs(p[0])<.40*d&&Math.abs(p[1]-a[1]-.15*d)<.24*d}
  const M=car.matrix,put=p=>[0,1,2].map(c=>M[c]*p[0]+M[4+c]*p[1]+M[8+c]*p[2]+M[12+c])
  if(look(car.state.face))blocked++;for(let n=0;n<4;n++)for(let k=6;k<18;k++)if(look(put(car.cat.tails.node(n,k))))blocked++}
assert(blocked<30,'in front of the film '+blocked)
car.dispose();assert.equal(live.size,0)

// The peek: both in front take turns, look at you and then at the cat, and only when somebody sits behind them
const manifest=await readManifest(),asset=async key=>Uint8Array.from(await readFile(stagePath(manifest)+'/'+manifest.files[key].filename)).buffer
globalThis.createImageBitmap=async()=>({close(){}})
let over=true,sent=0
const poses=[],g2=new Proxy({UNPACK_FLIP_Y_WEBGL:37440,pixelStorei(k,v){if(k===37440)over=!!v},texImage2D(...a){if(a.length>6&&a.at(-1)?.length>1e4){sent++;assert(!over,'faces upside down')}},getProgramParameter:()=>true,getShaderParameter:()=>true,texSubImage2D(...a){poses.push([...a.at(-1)])}},{get:(o,k)=>o[k]??(String(k).startsWith('create')?()=>({}):/^[A-Z_0-9]+$/.test(String(k))?1:()=>{})})
const cast=cabinCast(asset);let ready=0
cast.update(['','','',opening.driver],(_,ok)=>{assert(ok);ready++})
for(let i=0;i<400&&ready<1;i++)await new Promise(r=>setTimeout(r,5))
cast.draw(g2,[],[],{x:0,y:1.195,z:1.265},0,false,0,{bend:0,asked:0})
// The peach comes a little later, when the page has already drawn other things.
cast.update([opening.guests[0],'','',opening.driver],(_,ok)=>{assert(ok);ready++})
for(let i=0;i<400&&ready<2;i++)await new Promise(r=>setTimeout(r,5));assert.equal(ready,2)
const ride=(seconds,z,reduced=false,watching=false)=>{let sides='',far=0;const t0=time;for(;time<t0+seconds;time+=1/30){poses.length=0;const p=cast.draw(g2,[],[],{x:0,y:1.195,z},time,reduced,0,{bend:0,asked:0,watching,cat:{x:-.43,y:1.14,z:.76}});if(p){if(sides.at(-1)!==(p<0?'d':'p'))sides+=p<0?'d':'p';far=Math.max(far,...poses.slice(0,2).map(q=>.5-Math.abs(q[0])))}
  assert(poses.every(q=>q.every(Number.isFinite)))}return [sides,far]}
const [seen,lean]=ride(120,1.265);assert.equal(sent,2);assert(/dp|pd/.test(seen)&&seen.length>=3,'turns '+seen);assert(lean>.27,'into the gap '+lean)
const [film]=ride(240,1.265,false,true);assert(film.length<=6,'seldom during a film '+film)
assert.equal(ride(60,1.265,true)[0],'');assert.equal(ride(8,.055)[0].length<=1,true);assert.equal(ride(90,.055)[0],'')
cast.dispose()
console.log('PASS opening crew, kept choices, the cat in three seats, film view, resources, and peeks',seen,film)
