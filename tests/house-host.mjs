// The Cloud House in the page, with a stand-in for its 3D scene: opening, menus, film, switching, failing.
// node preview.mjs 4231, then: ASITUBE_PREVIEW_PORT=4231 node tests/house-host.mjs
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const root='http://127.0.0.1:'+(process.env.ASITUBE_PREVIEW_PORT||4179),film='o8ntbC9vnKM'
const mock=`
export function setSource(f){window.loadFile=f}
export function createHouse(canvas,o){
  const seats=Array.from({length:48},(_,id)=>({id,label:id>44?'stool rail '+id:'Seat '+id,kind:id>=12&&id<35||id>44?'sack':'chair'}))
  const me=window.room={ready:Promise.resolve(),places:{bar:{name:'The bar'},pool:{name:'By the pool'}},seats,choices:seats.slice(0,45),moments:{golden:{name:'Golden hour'},moon:{name:'Moonlight'}},skies:[['fair','Fair weather'],['storm','Thunderstorm']],
    renderer:{domElement:canvas},film:{glow(){window.lit=true},mirror(){}},playing(v){window.playState=v},calm(){},moment(m){window.time=m},weather(w){window.sky=w},
    start(){if(!me.first){me.first=true;o.onProgress(.5);o.onFirst()}},stop(){},
    async creatures(v,plan){window.seating=plan;window.withGuests=v},
    zoom(f){(window.zoomSteps??=[]).push(f)},center(){window.centered=true},
    go(kind,id){window.place=kind+(id??'');o.onView(kind,0)},sit(n){o.onView('sit',n);window.chair=n},
    dispose(){me.player(null);window.closedRooms=(window.closedRooms||0)+1},
    player(el){if(el===me.el)return;if(me.el)me.el.style.cssText='';me.el=el;if(el)Object.assign(el.style,{position:'absolute',top:'0',left:'0',width:'1920px',height:'1080px',transformOrigin:'0 0',transform:'matrix3d(0.31,0,0,0,0,0.31,0,0,0,0,1,0,205,80,0,1)'})}}
  return me
}`
const browser=await chromium.launch({channel:'chrome'})
try{
  const page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[],asked=[];page.setDefaultTimeout(12000)
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>asked.push(new URL(r.url()).pathname))
  await page.addInitScript(()=>{Object.defineProperty(navigator,'hardwareConcurrency',{value:16});Object.defineProperty(navigator,'deviceMemory',{value:8})})
  await page.route('**/*',r=>r.request().url().startsWith(root+'/')?r.continue():r.abort())
  let fail=false
  await page.route('**/house.js*',r=>fail?r.abort():r.fulfill({contentType:'text/javascript',body:mock}))
  await page.route('**/player.html',r=>r.fulfill({contentType:'text/html',body:`<script>onmessage=e=>{if(e.data.film)parent.postMessage({id:e.data.film,ms:1200,state:e.data.play?1:2,ready:true},location.origin)};parent.postMessage({init:true},location.origin)</script>`}))
  const button=name=>page.getByRole('button',{name,exact:true}),ready=()=>page.locator('.houseHost[data-room=ready]').waitFor()
  const open=async name=>{await page.locator('.asi-tools').getByRole('button',{name,exact:true}).click()}
  await page.goto(root+'/clouds/');await ready()
  assert.equal(await page.locator('.asi-cinema').getAttribute('data-venue'),'house')
  assert.equal(await page.title(),'ASITube — Video Flow')
  assert(!asked.some(u=>/station\.js|classic\.js|ocean\.js/.test(u)),'No other venue is loaded')
  assert.deepEqual(await page.evaluate(()=>[time,sky,withGuests]),['golden','fair',true])
  await open('View')
  await page.getByLabel('Time of day').selectOption('moon');await page.locator('.stationMenu select').last().selectOption('storm');await page.getByLabel('Places').selectOption('bar')
  assert.deepEqual(await page.evaluate(()=>[time,sky,place]),['moon','storm','placebar'])
  await button('Next seat').click();assert.equal(await page.evaluate(()=>chair),1)
  await button('Outside').click();assert.equal(await page.evaluate(()=>place),'outside')
  console.log('PASS Cloud House opens, hours, skies, places and seats')
  await page.reload();await ready();assert.deepEqual(await page.evaluate(()=>[time,sky]),['moon','storm'])
  console.log('PASS the chosen hour and sky are remembered')
  await page.goto(root+'/clouds/?film='+film);await ready()
  await button('Load YouTube').click();await page.locator('.asi-screen .player .embed iframe').waitFor()
  await page.waitForFunction(()=>window.playState!==undefined&&document.querySelector('.asi-screen .player').style.transform.startsWith('matrix3d'))
  console.log('PASS the film lies on the screen of the house')
  await open('Venue')
  for(const [id,name] of [['classic','Classic Cinema'],['house','Cloud House'],['station','Orbital Station'],['house','Cloud House']]){
    if(!await button(name).isVisible())await open('Venue')
    await button(name).click();await page.locator('.asi-cinema[data-venue='+id+']').waitFor();if(id==='house')await ready()
  }
  assert((await page.evaluate(()=>window.closedRooms))>=2);assert.equal(new URL(page.url()).pathname,'/clouds/');assert.equal(new URL(page.url()).searchParams.get('film'),film)
  console.log('PASS in and out of the other venues with the film kept')
  fail=true;await page.goto(root+'/clouds/');await button('Previous venue').waitFor();await button('Previous venue').click();await page.locator('.asi-cinema[data-venue=desert]').waitFor()
  assert.deepEqual(errors.filter(e=>!/WebGL|createStation|Importing|Failed to fetch/.test(e)),[])
  console.log('PASS a house that cannot load offers the way back')
}finally{await browser.close()}
