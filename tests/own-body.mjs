// Your own body in the Cadillac. Without an argument: no browser. `node tests/own-body.mjs browser` also visits the site.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
const url=text=>'data:text/javascript;base64,'+Buffer.from(text).toString('base64')
const out=await build({stdin:{contents:`export {eyeAt,places} from './desktop/cinema/places';export {firstBody} from './desktop/cinema/crew';export * from './desktop/cinema/people/list'`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'esm',write:false})
const {eyeAt,places,firstBody,parsePerson,isPerson,sexOf,outfits}=await import(url(out.outputFiles[0].text))

// A first visitor is anybody, in clothes that lie well on a low seat.
const met={f:0,m:0},bodies=new Set()
for(let i=0;i<4000;i++){const id=firstBody(),p=parsePerson(id);assert(isPerson(id));met[sexOf(p)]++;bodies.add(p.body);assert(!['datemini','blazer','slip'].includes(p.outfit))}
assert(met.f>1700&&met.m>1700&&bodies.size===8)

const {makeRider}=await import(url(await readFile('dist/people.js','utf8')))
const live=new Set();let flip=true,drawn=0,sent=0
const gl=new Proxy({UNPACK_FLIP_Y_WEBGL:37440,drawingBufferWidth:1600,drawingBufferHeight:900,getExtension:()=>null,getProgramParameter:()=>true,getShaderParameter:()=>true,getParameter:k=>k===37440?flip:null,getUniformLocation:(_,k)=>({k}),
  pixelStorei(k,v){if(k===37440)flip=!!v},texImage2D(){assert(!flip)},uniform4fv(_,v){assert(v.every(Number.isFinite))},uniform3fv(_,v){assert([...v].every(Number.isFinite))},uniformMatrix4fv(_,__,v){assert([...v].every(Number.isFinite))},
  drawArrays(_,__,n){drawn+=n/3},bufferSubData(...a){sent++},drawElements(){}},
  {get:(o,k)=>o[k]??(String(k).startsWith('create')?()=>{const x={};if(k!=='createShader')live.add(x);return x}:String(k).startsWith('delete')?x=>live.delete(x):/^[A-Z_0-9]+$/.test(String(k))?1:()=>{})})
const rider=await makeRider(async code=>JSON.parse(await readFile('dist/people/'+code+'.json','utf8')),T),own={id:'',here:1},P=[.97,0,0,0,0,1.73,0,0,0,0,-1,-1,0,0,-.02,0],light={dim:.3,screenL:[.3,.3,.3],screenR:[.3,.3,.3],solar:[0,1,0],solarColor:[1,.8,.6],cabin:[0,0,1]}
const view=f=>{const c=new T.PerspectiveCamera(),e=eyeAt(f);c.position.set(e.x,e.y,e.z);c.rotation.set(f.pitch,f.yaw,0,'YXZ');c.updateMatrixWorld();return [c.matrixWorldInverse.elements,[e.x,e.y,e.z]]}
let t=0,tried=0
const look=(seat,pitch,yaw,n=1,turn=0,still=false)=>{let e;for(let i=0;i<n;i++){const f={ride:{seat},eye:.07,pitch,yaw,own},[m,eye]=view(f);e=eye;rider.update({t:t+=1/60,seat,turn,yaw,pitch,still,eye,own});rider.draw(gl,m,P,light)}return e}
const wheel={at:[-.4205,.865,-.339],r:.207}
for(const [body,sex] of [['01','m'],['02','m'],['03','m'],['04','f'],['05','f'],['06','f'],['07','f'],['08','f']]){
  const wear=Object.keys(outfits[sex])
  for(let seat=0;seat<5;seat++){
    own.id='person:'+body+':'+wear[(seat*3+ +body)%wear.length]+':'+(7+seat)+':bfn';await rider.wear(own.id);assert(rider.ready)
    look(seat,-.9,0,2,0,true);drawn=0;const eye=look(seat,-.9,0,2,0,true);tried++
    assert(drawn>8000,'legs and body when looking down '+own.id)
    const b=rider.body,bones=b.mesh.material.uniforms.bones.value,names='root hips spine chest neck head eye.L eye.R'.split(' ')
    assert.equal(b.mesh.material.uniforms.hide.value,1,'no head for your own eyes')
    // The eyes go along with the head, and never into the chest
    assert(eye[2]<places[seat].z&&eye[2]>places[seat].z-.55&&eye[1]>1.0&&eye[1]<1.3,'eyes '+eye)
    assert(b.size>=.9&&b.size<=1&&Math.abs(b.neck[1]+own.eyes[1]-1.195)<.09,'height '+(b.neck[1]+own.eyes[1]))
    const front=seat===1||seat===2,edge=front?-.425:.51,[lh,rh,lk,rk,hip,,lf,rf]=b.points
    assert(hip[2]>edge+.25&&hip[1]>.55&&hip[1]<.72,'on the cushion '+hip)
    for(const [k,f] of [[lk,lf],[rk,rf]]){
      assert(f[2]<edge-.03&&f[1]>.38&&f[1]<.48,'feet on the floor '+f);assert(k[2]<edge+.14&&k[1]>(front?.53:.64)&&k[1]<.86,'knees up '+k)
      for(let n=0;n<=10;n++){const p=k.map((v,c)=>v+(f[c]-v)*n/10);assert(!(p[2]>edge+.01&&p[1]<(front?.535:.56)),'shin in the seat')}
      assert(Math.abs(k[0])<.68&&Math.abs(f[0])<.68,'inside the door')
    }
    for(const h of [lh,rh])if(seat===1)assert(Math.abs(Math.hypot(h[0]-wheel.at[0],h[1]-wheel.at[1],h[2]-wheel.at[2])-wheel.r)<.10,'hands on the wheel '+h)
      else assert(h[1]>.62&&h[1]<.92&&h[2]<hip[2]-.05,'hands on the lap '+h)
    assert.equal(Math.sign(lh[0]-rh[0]),-1,'left is left')
  }
}
// Ahead, the view is exactly where it always was, and it moves without a jump.
for(let seat=0;seat<5;seat++){
  look(seat,0,0,1);const q=p=>{const e=eyeAt({ride:{seat},eye:.07,pitch:p,yaw:.3,own});return [e.x,e.y,e.z]}
  for(const p of [1,.3,0,-.1])assert.deepEqual(q(p),[places[seat].x,1.125+.07,places[seat].z])
  let was=q(0);for(let p=0;p>-1.57;p-=.01){const e=q(p);assert(Math.hypot(...e.map((v,i)=>v-was[i]))<.012,'a jump at '+p);was=e}
}
// Clothes settle over some pictures; nothing is worked out for a body that is out of sight.
own.id='person:04:gala:7:bfn';await rider.wear(own.id)
for(let i=0;i<400&&!rider.body.mesh.userData.cloth.ready;i++)look(3,.8,0)
assert(rider.body.mesh.userData.cloth.ready,'ready before you look');drawn=sent=0;look(3,.8,0,30);assert.equal(drawn+sent,0)
look(3,-.9,0,2);assert(drawn>8000);for(let i=0;i<200;i++)look(1,-.6,Math.sin(i/30),1,Math.sin(i/9)*.3)
rider.dispose();assert.equal(live.size,0)
console.log('PASS own body:',tried,'people in five seats, view ahead unchanged, resources')

if(process.argv[2]==='browser'){
  const {browser,setup,origin,errors}=await import('./fixtures.mjs')
  const {page}=await setup(1280,720),asked=[];page.on('request',r=>asked.push(new URL(r.url()).pathname))
  const saved=()=>page.evaluate(()=>localStorage.getItem('asi:seating.1.you'))
  await page.goto(origin+'/');await page.locator('canvas').first().waitFor()
  for(let i=0;i<240&&!asked.some(u=>/^\/people\/0\d\.json$/.test(u));i++)await page.waitForTimeout(500)
  const first=JSON.parse(await saved());assert(isPerson(first),'somebody at once')
  assert(asked.includes('/people.js')&&asked.includes('/people/'+parsePerson(first).body+'.json'))
  await page.reload();await page.locator('canvas').first().waitFor();assert.equal(JSON.parse(await saved()),first,'the same person next time')
  // In the Classic Cinema you are the same person.
  asked.length=0;await page.goto(origin+'/cinema/');for(let i=0;i<240&&!asked.some(u=>/^\/people\/0\d\.json$/.test(u));i++)await page.waitForTimeout(500)
  assert.deepEqual(asked.filter(u=>/^\/people\/0/.test(u)),['/people/'+parsePerson(first).body+'.json'])
  await page.goto(origin+'/');await page.locator('canvas').first().waitFor()
  await page.evaluate(()=>localStorage.setItem('asi:seating.1.you','""'));asked.length=0
  await page.reload();await page.locator('canvas').first().waitFor();await page.waitForTimeout(15000)
  assert.equal(await saved(),'""');assert(!asked.some(u=>/^\/people/.test(u)),'nobody wanted, nothing loaded')
  assert.deepEqual(errors,[]);await browser.close()
  console.log('PASS own body on the site: first visit, next visit, not shown')
}
