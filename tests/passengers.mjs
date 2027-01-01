import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {build} from 'esbuild'
import {readManifest,stagePath} from '../desktop/classic-delivery.mjs'
const manifest = await readManifest()
const asset = key => Uint8Array.from(read(stagePath(manifest)+'/'+manifest.files[key].filename)).buffer
const base = asset('base.bin')
const cast = JSON.parse(Buffer.from(base,4,new DataView(base).getUint32(0,true)).toString()).script.cast

if (process.argv[2]==='passengers') {
  if(process.env.ASITUBE_CLASSIC_CAPPED!=='1')throw Error('Use qa/capped.py')
  await browserCheck()
} else {
  await build({stdin:{contents:`
    export * from './desktop/cinema/produce'
    export * from './desktop/cinema/venues/cabinGuests'
    export * from './desktop/classic/prototypes/audience/cabinCast'
    export {Scene} from 'three'
  `,resolveDir:process.cwd()},bundle:true,format:'esm',outfile:'qa/check-passengers.mjs'})
  const {produce,assignPassenger,cabinCast,cabinGuests,Scene}=await import('../qa/check-passengers.mjs')
  assert.deepEqual(produce,Object.fromEntries(cast.map(c=>['produce:'+c.code,c.name])))
  assert.equal(cast.length,27)
  let ids=['dog','produce:002','']
  assert.deepEqual(assignPassenger(ids,0,ids[1]),['produce:002','dog',''])
  assert.deepEqual(assignPassenger(ids,1,''),['dog','',''])
  let count=0
  for(let i=0;i<100;i++){
    const next=assignPassenger(ids,i%3,'random-produce',()=>{count++;return i/100})
    assert(!ids.includes(next[i%3]))
    assert.equal(new Set(next).size,3)
    ids=next
  }
  assert.equal(count,100)
  const live=new Set(),poses=[],counts=[],calls=[],ready=[]
  const create=()=>{const token={};live.add(token);return token}
  const del=t=>assert(live.delete(t))
  const gl=new Proxy({
    getProgramParameter:()=>true,getShaderParameter:()=>true,
    texSubImage2D(...args){const p=args.at(-1);assert(p.every(Number.isFinite));poses.push([...p])},
    drawElements(_,n){counts.push(n)}
  },{get:(obj,key)=>obj[key]??(key.startsWith('create')?create:key.startsWith('delete')?del:()=>{})})
  globalThis.createImageBitmap=async blob=>{assert(!(blob instanceof Blob)||blob.size>20);const b=create();return {close:()=>del(b)}}
  const load=async path=>{calls.push(path); if(path==='detail/004.bin')throw Error('simulate missing detail');return path==='base.bin'?base:asset(path)}
  const body=new Scene(), update=cabinGuests(body)
  let modules=0
  const f={viewer:true,ride:{seat:0,guests:['','dog','']},loadCabinCast:async()=>{modules++;return cabinCast(load)},actorReady:(id,ok)=>ready.push([id,ok]),t:0}
  const wait=async n=>{for(let i=0;i<200&&ready.length<n;i++)await new Promise(r=>setTimeout(r,5));assert.equal(ready.length,n)}
  update(f);assert.equal(modules,0)
  const names=['produce:002','produce:004','produce:005']
  f.ride.guests=names;update(f);await wait(3)
  assert(ready.every(([id,ok])=>ok))
  assert.equal(calls.filter(s=>s==='base.bin').length,1)
  const draw=()=>body.children[0].userData.drawPassengers(gl,[],[])
  draw()
  assert.equal(counts.length,3)
  assert.deepEqual(counts,cast.slice(0,3).map((m,i)=>m.levels[i===1?2:0][1]))
  assert(poses[0][0]>0 && poses[1][0]<0 && poses[2][0]>0)
  assert(poses[0][2]<.08 && poses[1][2]>.7 && poses[2][2]>.7)
  const coords=poses.map(p=>p.slice(0,4))
  // Check visibility in cabin coordinates using the Eldorado's two zoom caps,
  // front and rear eye points and a level 60-degree perspective view.
  function onScreen(p,back){
    const [x,y,z,scale]=p
    const depth=back ? z-.055 : 1.265-z
    const zoom=back ? .84 : 1.05
    const half=depth*Math.tan(Math.PI/6)
    return depth>0 && Math.abs(zoom*(back?x+.414:x))<half*16/9 &&
      Math.abs(zoom*(y+.72*scale-1.195)+depth*.025)<half
  }
  assert(onScreen(coords[0],false))
  assert(onScreen(coords[1],true)&&onScreen(coords[2],true))
  assert(!onScreen(coords[0],true))
  for (const p of poses) assert(Math.abs(p[45])>.98) // body faces -Z
  const hidden = new Scene()
  const shadowUpdate=cabinGuests(hidden)
  shadowUpdate({...f,passenger:true,ride:{seat:3,guests:[names[0],names[1],'dog']}})
  assert.equal(modules,1) // front robot, viewer, animal: no extra cast
  hidden.userData.releasePassengers()
  f.t=.08;f.yaw=Math.PI;update(f);draw()
  for(let i=0;i<3;i++)assert.notDeepEqual(poses[i],poses[3+i])
  f.reduced=true;f.t=.16;update(f);draw()
  assert.deepEqual(poses.slice(3,6),poses.slice(6))
  f.ride.seat=3;update(f);draw();assert.equal(counts.length,11)
  f.ride.seat=1;update(f);await wait(4);draw();assert.equal(counts.length,14)
  const beforeSwap = calls.length
  f.ride.guests = assignPassenger(names, 0, names[2]); update(f); draw()
  assert.equal(calls.length,beforeSwap)
  // Returning from seat 3 reinserted the left rider at the end of draw order.
  const swapped=poses.slice(-3)
  assert(swapped[counts.slice(-3).indexOf(cast[0].levels[0][1])][2]>.7)
  assert(swapped[counts.slice(-3).indexOf(cast[2].levels[0][1])][2]<0)
  f.viewer=false;update(f);assert.equal(live.size,0)
  f.viewer=true;update(f);await wait(7);draw()
  body.userData.releasePassengers();assert.equal(live.size,0)
  const failure=cabinCast(async()=>{throw Error('offline')})
  failure.update(names,f.actorReady);await wait(10);assert(ready.slice(7).every(([,ok])=>!ok));failure.dispose()
  const late=cabinCast(load);late.update(names,f.actorReady);late.dispose()
  await new Promise(r=>setTimeout(r,20))
  assert.equal(ready.length,10);assert.equal(live.size,0)
  // Decode the full detail versions one batch at a time (images and GL mocked).
  const all=cabinCast(async key=>asset(key))
  const settled=[]
  for(let i=0;i<cast.length;i+=3){
    all.update(cast.slice(i,i+3).map(c=>'produce:'+c.code),(id,ok)=>settled.push([id,ok]))
    for(let n=0;n<200 && settled.length<i+3;n++)await new Promise(r=>setTimeout(r,5))
    assert.equal(settled.length,i+3)
    all.draw(gl,[],[],{x:0,y:1.2,z:1.265},0,false,0)
    assert.deepEqual(counts.slice(-3),cast.slice(i,i+3).map(m=>m.levels[0][1]))
    all.draw(gl,[],[],{x:0,y:1.2,z:1.265},.08,false,0)
  }
  all.dispose()
  assert(settled.every(([,ok])=>ok))
  assert.equal(live.size,0)
  console.log('PASS all 27 detail meshes, pose data, no additional requests on swap')
  console.log('PASS cast labels, swaps, empty, 100 rerolls, lazy load, 3 real meshes, movement, reduced motion, viewer seat and toggle, detail fallback, failure, stale loads and resource balance',coords)
}

async function browserCheck(){
  const {chromium}=await import('playwright-core')
  const {writeFileSync:save}=await import('node:fs')
  const origin='http://127.0.0.1:4222'
// Software QA runs the production stage and draws only one cabin frame.
  const fixture=await build({stdin:{resolveDir:process.cwd(),contents:`
    import {Desert} from './desktop/cinema/venues/Desert'
    import {createDraw} from './desktop/cinema/draw'
    import {disposeStage} from './desktop/cinema/stage'
    import {PerspectiveCamera} from 'three'
    export function start(){
      window.statuses={}
      const car=Desert(()=>window.carReady=true)
      window.prepare=()=>{
        const f=window.frame
        car.update({...f,actorReady:(id,ok)=>{window.statuses[id]=ok;f.actorReady(id,ok)}})
      }
      window.snap=()=>{
        const c=document.createElement('canvas')
        c.width=640;c.height=360
        const gl=c.getContext('webgl2',{alpha:true,antialias:false})
        const camera=new PerspectiveCamera(60,16/9,.05,280)
        camera.zoom=.72;camera.updateProjectionMatrix()
        const renderer=createDraw(gl)
        car.update({...window.frame,pitch:-.32,yaw:Math.PI+.38,aspect:16/9})
        renderer.render(car.scene,camera,1,obj=>{
          while (obj.parent && obj.userData.cabinLayer===undefined)obj=obj.parent
          return !!obj.userData.cabinLayer
        })
        const answer=[c.toDataURL(),gl.getError(),car.scene.name]
        disposeStage(car);renderer.dispose()
        return answer
      }
      return {draw(v,w,h,f){window.frame=f},dispose(){},pick(){return null}}
    }
  `},bundle:true,format:'iife',globalName:'ASIScene',alias:{three:'three/src/Three.Core.js'},write:false,minify:true})
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage({viewport:{width:1160,height:760},serviceWorkers:'block'})
    page.setDefaultTimeout(4500)
    const requests=[],errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
    page.on('console',m=>{if(/failed|unavailable|GL_INVALID|shader error/i.test(m.text()))console.log(m.text().slice(0,320))})
    await page.addInitScript(()=>{
      Object.defineProperty(navigator,'hardwareConcurrency',{value:16})
      Object.defineProperty(navigator,'deviceMemory',{value:8})
    })
    await page.route('**/*',async r=>{
      const {origin:host,pathname:path}=new URL(r.request().url())
      if(host!==origin)return r.abort()
      requests.push(path)
      if(path==='/player.html')return r.fulfill({contentType:'text/html',body:`Local simulated player<script>
        window.id=0;window.t=performance.now()
        onmessage=e=>{if(e.data.film){window.id++;parent.postMessage({id:e.data.film,ms:1200,state:1,ready:true},location.origin)}}
        parent.postMessage({init:true},location.origin)
      </script>`})
      if(path==='/scene.js')return r.fulfill({contentType:'text/javascript',body:fixture.outputFiles[0].text})
      return r.continue()
    })
    await page.goto(origin+'/cadillac/?film=o8ntbC9vnKM#drive-in',{waitUntil:'domcontentloaded'})
    const click=name=>page.getByRole('button',{name,exact:true,includeHidden:true}).evaluate(el=>el.click())
    const label=name=>page.getByLabel(name,{exact:true})
    await page.waitForFunction(()=>window.frame?.ride)
    assert(!requests.some(p=>/guests\.js|\.bin$/.test(p)))
    console.log('Default no cast downloads')
    await click('Load YouTube')
    await page.waitForFunction(()=>document.querySelector('iframe')?.contentWindow.id===1)
    await page.evaluate(()=>window.original=document.querySelector('iframe'))
    await click('Seats')
    const set=async(i,v)=>{
      await label('Companion seat').selectOption(String(i+2),{force:true})
      await label('Companion').selectOption(v,{force:true})
    }
    const current=i=>page.evaluate(i=>JSON.parse(localStorage.getItem('asi:seating.1.cadillac')).guests[i],i)
    assert.equal(await label('Companion').locator('option[value^="produce:"]').count(),27)
    await set(0,'random-produce')
    const first=await current(0)
    assert(first.startsWith('produce:'))
    await set(0,'random-produce')
    assert.notEqual(await current(0),first)
    await set(0,'produce:002');await set(1,'dog');await set(1,'produce:002')
    assert.equal(await current(0),'dog')
    await set(0,'');await set(1,'produce:088');await set(0,'produce:002');await set(2,'produce:005')
    await label('Your seat').selectOption('3',{force:true})
    assert(await label('Companion seat').locator('option[value="3"]').isDisabled())
    await label('Your seat').selectOption('1',{force:true})
    await page.waitForFunction(()=>window.frame.ride.seat===1)
    console.log('Seat changes passed',await page.evaluate(()=>window.frame.ride.guests))
    await click('View')
    await click('Look back')
    await page.waitForFunction(()=>Math.abs(window.frame.yaw)>2.9)
    console.log('Turned',await page.evaluate(()=>window.frame.yaw))
    await page.waitForFunction(()=>window.carReady,null,{timeout:8500})
    await page.evaluate(()=>window.prepare())
    await page.waitForFunction(()=>Object.keys(window.statuses).filter(k=>k.startsWith('produce:')).length===3,null,{timeout:8500})
    console.log('Model status',await page.evaluate(()=>window.statuses))
    assert(await page.evaluate(()=>window.original===document.querySelector('iframe')&&window.original.contentWindow.id===1))
    assert.equal(requests.filter(p=>p==='/player.html').length,1)
    assert.equal(requests.filter(p=>p==='/guests.js').length,1)
    console.log('PASS player identity and cast requests')
    assert(await page.evaluate(()=>Object.values(window.statuses).every(Boolean)))
    const [url,error,car]=await page.evaluate(()=>window.snap())
    save('qa/rear-companions.png',Buffer.from(url.split(',')[1],'base64'))
    assert.equal(car,'eldorado')
    assert.equal(error,0)
    assert.deepEqual(errors,[])
    console.log('PASS simulated player identity, no reload, cabin WebGL')
  }finally{await browser.close()}
}
