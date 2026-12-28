import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const root='http://127.0.0.1:'+(process.env.ASITUBE_PREVIEW_PORT||4220)
const film='o8ntbC9vnKM'
const station='/station/?film='+film
const mock=`
export function setSource(f){window.loadFile=f}
export function createStation(canvas,o){
  const me=window.room={ready:Promise.resolve(),places:{door:{name:'Restaurant'},observatory:{name:'Observatory'}},
    seats:Array.from({length:41},(_,id)=>({id,label:'Seat '+id,kind:id>=12&&id<35?'sack':'chair'})),renderer:{domElement:canvas},
    film:{glow(){},mirror(){}},playing(value){window.playState=value},calm(){},moment(m){window.time=m},
    start(){if(!me.first){me.first=true;o.onFirst()}},stop(){},
    async creatures(v,plan){window.seating=plan;window.withGuests=v;if(v&&window.blockCast)throw Error('test')},
    zoom(factor){(window.zoomSteps??=[]).push(factor)},
    center(){window.centered=true},
    go(kind,id){window.place=kind;me.el?.toggleAttribute('data-corner',kind==='outside');o.onView(kind,0)},
    sit(n){o.onView('sit',n);window.chair=n},
    dispose(){me.player(null);window.closedRooms=(window.closedRooms||0)+1},
    player(el){
      if(el===me.el)return
      if(me.el){me.el.style.cssText='';me.el.removeAttribute('data-corner')}
      me.el=el
      if(el)Object.assign(el.style,{position:'absolute',top:'0',left:'0',width:'1920px',height:'1080px',transformOrigin:'0 0',transform:'matrix3d(0.31,0,0,0,0,0.31,0,0,0,0,1,0,205,80,0,1)'})
    }}
  return me
}`
export async function testHost(page,target,requests,check){
  const button=name=>page.getByRole('button',{name,exact:true})
  const press=name=>button(name).click({timeout:3000})
  const ready=()=>page.locator('.stationHost[data-room=ready]').waitFor({timeout:4500})
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'hardwareConcurrency',{value:16})
    Object.defineProperty(navigator,'deviceMemory',{value:8})
    if(location.search.includes('saveTest'))Object.defineProperty(navigator.connection,'saveData',{value:true})
  })
  await page.route('**/*',r=>r.request().url().startsWith(root+'/')?r.continue():r.abort())
  if(target==='lite'){
    await page.route('**/cinema.js*',r=>r.fulfill({contentType:'text/javascript',body:'window.liteLoaded=true'}))
    for(const mode of ['phone','reduced','forced','touch']){
      await page.setViewportSize(mode==='phone'?{width:390,height:780}:{width:1000,height:700})
      await page.emulateMedia({reducedMotion:mode==='reduced'?'reduce':'no-preference'})
      if(mode==='touch')await page.addInitScript(()=>{const q=window.matchMedia;window.matchMedia=s=>q.call(window,s.replace('pointer:coarse','min-width:1px'))})
      await page.goto(root+'/station/'+(mode==='forced'?'?lite=1':''))
      await page.waitForFunction(()=>window.liteLoaded,null,{timeout:3500})
    }
    assert(!requests.some(r=>/station.*\.js|\.bin$/.test(r)))
    console.log('PASS narrow, reduced motion, forced Lite, emulated coarse pointer')
    return
  }
  await page.setViewportSize({width:1366,height:768})
  let fail=false
  await page.route('**/station.js*',r=>fail?r.abort():r.fulfill({contentType:'text/javascript',body:mock}))
  await page.route('**/player.html',r=>r.fulfill({contentType:'text/html',body:`<style>body{display:grid;place-items:center;background:#101b28;color:white;font:18px system-ui}</style>Local test player<script>
    window.change=state=>parent.postMessage({id:window.current,ms:1200,state,ready:true},location.origin)
    onmessage=e=>{if(e.data.film){window.current=e.data.film;change(e.data.play?1:2)}}
    parent.postMessage({init:true},location.origin)
  </script>`}))
  if(target==='edges'){
    // A second frame on another origin, with its own native click target.
    const filmURL='http://localhost:4196/mock-film'
    await page.route(filmURL,r=>r.fulfill({contentType:'text/html',body:'<button style="position:fixed;inset:0" onclick="window.clicked=true">Mock film</button>'}))
    await page.route('**/player.html',r=>r.fulfill({contentType:'text/html',body:`<style>body{margin:0;overflow:hidden}iframe{display:block;width:100vw;height:100vh;border:0}</style><iframe src="${filmURL}"></iframe><script>
      window.change=state=>parent.postMessage({id:window.current,ms:1200,state,ready:true},location.origin)
      onmessage=e=>{if(e.data.film){window.current=e.data.film;change(2)}}
      parent.postMessage({init:true},location.origin)
    </script>`}))
    const floating=async selectors=>{
      const unexpected=await page.evaluate(list=>list.filter(s=>{
        const el=document.querySelector(s)
        if(!el || !el.getClientRects().length)return true
        const style=getComputedStyle(el)
        const surface=el.closest('.asi-tools')||el
        const bg=getComputedStyle(surface).backgroundColor
        const alpha=Number(bg.match(/, ([.\d]+)\)$/)?.[1]??1)
        return style.opacity!=='1'||(el.matches('header,.brand')
          ? alpha!==0||style.backgroundImage!=='none' : !(alpha>0&&alpha<1))
      }),selectors)
      assert.deepEqual(unexpected,[])
    }
    await page.addInitScript(()=>localStorage.setItem('asi:sideFlow','off'))
    await page.goto(root+'/station/')
    await ready()
    await page.locator('.cinemaFlow[data-browse=true][data-off=false] .filmPass').first().waitFor({state:'attached',timeout:2500})
    await floating(['header.top','.brand','.browseBar','.streamTools','.seaFocus','.asi-tools','.asi-launch'])
    if(process.env.ASITUBE_MENU_SHOTS){
      await page.locator('.stationHost').evaluate(el=>el.style.background='#e8ddcb')
      await page.screenshot({path:'qa/menu-browse.png'})
    }
    const flow=button('Video Flow')
    assert.equal(await flow.getAttribute('aria-pressed'),'true')
    await flow.click()
    assert.equal(await flow.getAttribute('aria-pressed'),'false')
    await flow.click()
    const center=button('Center view')
    assert(await center.locator('svg').isVisible())
    assert(await center.evaluate(el=>el.nextElementSibling.querySelector('button').ariaLabel==='Venue'))
    await center.click()
    assert(await page.evaluate(()=>window.centered))
    console.log('PASS station entry, floating controls and film flow')
    await page.goto(root+station)
    await ready()
    const watchControls=['.watchStrip','.watchStrip > .windowKey','.modeKey','.asi-tools','.asi-launch','.asi-center']
    const expectFlow=async on=>{
      await page.locator('.cinemaFlow[data-browse=false][data-off='+!on+'] .sidePick').first().waitFor({state:'attached',timeout:1500})
      assert.equal(await page.evaluate(()=>localStorage.getItem('asi:sideFlow')),'off')
    }
    await expectFlow(true)
    await floating(watchControls)
    // The expand shortcut becomes available once the embed mounts.
    watchControls.push('.asi-expand')
    await press('Load YouTube')
    const embed=page.locator('.embed > iframe')
    const frame=await embed.elementHandle()
    const host=await frame.contentFrame()
    await host.waitForFunction(()=>window.current)
    const filmFrame=page.frameLocator('.embed > iframe').frameLocator('iframe').getByRole('button')
    await filmFrame.waitFor()
    const rect=await embed.boundingBox()
    const x=rect.x+rect.width/2,y=rect.y+rect.height/2
    const bars=async(top,bottom)=>{
      const result=await page.evaluate(()=>['.watchStrip','.watchBar','.asi-tools','.asi-expand'].map(s=>+getComputedStyle(document.querySelector(s)).opacity))
      console.log('menus',result)
      assert.deepEqual(result,[top,bottom,bottom,bottom])
    }
    const bounds=()=>page.evaluate(()=>['.stationHost canvas','.asi-screen'].map(s=>{
      const r=document.querySelector(s).getBoundingClientRect()
      return [r.left,r.top,r.right-innerWidth,r.bottom-innerHeight]
    }))
    console.log('edge offsets',await bounds())
    assert.deepEqual(await bounds(),[[0,0,0,0],[0,0,0,0]])
    await page.mouse.click(x,y)
    assert(await filmFrame.evaluate(()=>window.clicked))
    await page.waitForTimeout(500)
    await bars(1,1)
    await floating(watchControls)
    if(process.env.ASITUBE_MENU_SHOTS){
      await page.locator('.stationHost').evaluate(el=>el.style.background='#e8ddcb')
      await page.screenshot({path:'qa/menu-watch.png'})
    }
    await page.mouse.wheel(0,220)
    await page.waitForFunction(()=>window.zoomSteps?.some(k=>k>1),null,{timeout:1800})
    await page.mouse.wheel(0,-220)
    await page.waitForFunction(()=>window.zoomSteps.some(k=>k<1),null,{timeout:1800})
    console.log('nested frame zoom',await page.evaluate(()=>window.zoomSteps))
    const after=await embed.boundingBox()
    assert(Math.abs(rect.y-after.y)<1)
    const playback=async state=>{
      await host.evaluate(s=>window.change(s),state)
      await page.waitForFunction(on=>document.querySelector('.watch').hasAttribute('data-film-playing')===on,state===1,{timeout:1300})
      await page.waitForFunction(()=>['.watchStrip','.watchBar','.asi-tools','.cinemaFlow'].every(selector=>{
        const alpha=+getComputedStyle(document.querySelector(selector)).opacity
        return alpha>.005&&alpha<.995
      }),null,{timeout:1400})
      await page.waitForFunction(value=>['.watchStrip','.cinemaFlow'].every(s=>+getComputedStyle(document.querySelector(s)).opacity===value),state===1?0:1,{timeout:1450})
      await bars(state===1?0:1,state===1?0:1)
      await expectFlow(state!==1)
    }
    await playback(1)
    await page.mouse.move(900,12)
    await page.waitForTimeout(400)
    await bars(0,0)
    await page.waitForTimeout(1250)
    await bars(1,0)
    await press('Enter fullscreen')
    await page.waitForFunction(()=>!!document.fullscreenElement)
    const size=await page.evaluate(()=>[innerWidth,innerHeight])
    await page.mouse.move(1100,size[1]-8)
    await page.waitForTimeout(1690)
    await bars(0,1)
    assert.deepEqual(await bounds(),[[0,0,0,0],[0,0,0,0]])
    await press('Center on video')
    assert(await page.evaluate(()=>window.centered))
    await press('View')
    await page.mouse.move(740,370)
    await page.waitForTimeout(430)
    await bars(0,1)
    await press('View')
    await page.mouse.move(40,400)
    await page.waitForTimeout(1100)
    await bars(0,0)
    await playback(2)
    await floating(watchControls)
    await playback(1)
    await playback(0)
    await floating(watchControls)
    const sideIcon=()=>page.locator('.watchStrip .flowSwitch svg path').evaluate(e=>getComputedStyle(e).display)
    assert.equal(await sideIcon(),'none')
    await press('Side Flow')
    assert.notEqual(await sideIcon(),'none')
    await host.evaluate(()=>window.change(1))
    await page.waitForFunction(()=>window.playState===true)
    assert.equal(await page.evaluate(()=>localStorage.getItem('asi:sideFlow')),'on')
    assert.equal(await page.locator('.cinemaFlow').getAttribute('data-off'),'false')
    assert(await frame.evaluate(e=>e.isConnected&&e===document.querySelector('.embed > iframe')))
    console.log('PASS station edges, paused and playing, panel, nested frame clicks and scroll, stable player')
    return
  }
  if(target==='matrix'||target==='comments'||target==='menus'||target==='controls'){
    const stub=(name,body)=>page.route('**/'+name+'.js*',r=>r.fulfill({contentType:'text/javascript',body}))
    if(target==='menus'||target==='controls'){
      return check(page,root,film,target,requests,stub)
    }
    await stub('scene','window.ASIScene={start:()=>({draw(){},dispose(){}})}')
    await stub('ocean','export const mountOcean=()=>({canvas:document.createElement("canvas"),set(){},dispose(){}})')
    await stub('classic','export const createClassicCinema=()=>({themes:new Proxy({},{get:()=>({name:"Test"})}),ready:Promise.resolve(),frames:1,lamps(){},player(){},calm(){},theme(){},film:{show(){},glow(){}},playing(){},sit(){},stop(){},start(){},dispose(){}})')
    await stub('guests','export const createAudience=()=>({settings:{},show(){},seating(plan){window.seating=plan},fill(){},dispose(){},cue(){},serve(){}})')
    if(target==='comments')return (await import('./venue-comments.mjs')).testComments(page,root,film)
    await page.goto(root+'/watch/yt/'+film+'/')
    await page.locator('[data-venue=desert]').waitFor({timeout:3000})
    assert(!requests.some(r=>r.includes('/station')))
    await press('Venue')
    await button('Orbital Station').hover()
    await page.waitForTimeout(150)
    assert(requests.some(r=>r.includes('station.js')))
    assert(!requests.some(r=>r.startsWith('/station/')))
    await press('Venue')
    await press('Load YouTube')
    const handle=await page.locator('.embed iframe').elementHandle({timeout:3000})
    const inner=await handle.contentFrame()
    await inner.waitForFunction(()=>window.current,null,{timeout:3500})
    await inner.evaluate(()=>window.change(1))
    for(let i=0;i<5;i++){
      for(const [id,name] of [['classic','Classic Cinema'],['station','Orbital Station'],['ocean','Open Sea'],['desert','Cadillac in Space']]){
        if(!await button(name).isVisible())await press('Venue')
        await press(name)
        await page.locator('.asi-cinema[data-venue='+id+']').waitFor({timeout:2200})
        if(id==='station')await ready()
        assert(await handle.evaluate(e=>e.isConnected&&e===document.querySelector('.embed iframe')))
        assert.equal(await inner.evaluate(()=>window.current),film)
      }
    }
    assert.equal(await page.evaluate(()=>window.closedRooms),5)
    assert.equal(requests.filter(r=>r==='/player.html').length,1)
    console.log('PASS default, hover, 20 mocked venue changes, 1 connected player, 5 station disposals')
    return
  }


  if(target==='fixtures'){
    await page.goto(root+'/station/?saveTest')
    await button('Load station').waitFor({timeout:4000})
    assert(!requests.some(r=>r.includes('station.js')))
    fail=true
    await press('Load station')
    await button('Try again').waitFor({timeout:3000})
    await page.screenshot({path:'qa/recovery.png'})
    fail=false
    await press('Try again')
    await ready()
    await page.evaluate(()=>document.querySelector('.stationHost canvas').dispatchEvent(new Event('webglcontextlost')))
    await page.locator('[data-venue=desert]').waitFor({timeout:3000})
    console.log('PASS data saver, failed module, Retry, context loss')
    return
  }
  await page.goto(root+'/?station')
  await ready()
  assert.equal(new URL(page.url()).pathname,'/station/')
  await press('View')
  await page.screenshot({path:'qa/view-controls.png'})
  await press('Walk')
  assert(await page.evaluate(()=>document.activeElement===document.querySelector('.stationHost canvas')))
  await press('View')
  await page.locator('.stationMenu select').first().selectOption('door')
  await page.locator('.stationMenu select').last().selectOption('night')
  assert.deepEqual(await page.evaluate(()=>[window.place,window.time]),['place','night'])
  await press('Back row by day')
  await press('Seats')
  await page.screenshot({path:'qa/creature-switch.png'})
  await press('Automatic audience')
  await page.reload()
  await ready()
  await press('Seats')
  await page.evaluate(()=>window.blockCast=true)
  await press('Automatic audience')
  await button('Retry creatures').waitFor({timeout:2500})
  await page.evaluate(()=>window.blockCast=false)
  await press('Retry creatures')
  await button('Retry creatures').waitFor({state:'hidden',timeout:2500})
  console.log('PASS station route, Walk, places, night, reset, guest preference/retry')
  await page.goto(root+station)
  await ready()
  assert(!requests.some(r=>r.includes('youtube.com')))
  await page.screenshot({path:'qa/consent.png'})
  await press('Load YouTube')
  const frame=page.locator('.embed iframe')
  await frame.waitFor({timeout:3000})
  const handle=await frame.elementHandle()
  const inner=await handle.contentFrame()
  await inner.waitForFunction(()=>!!window.current,null,{timeout:4000})
  for(const state of [1,2,1,0]){
    await inner.evaluate(n=>window.change(n),state)
    await page.waitForFunction(expected=>window.playState===expected,state===1,{timeout:3000})
  }
  await press('View')
  for(let n=0;n<17;n++)await press('Next seat')
  assert.equal(await page.evaluate(()=>window.chair),19)
  await press('Outside')
  await page.locator('[data-corner]').waitFor({timeout:3000})
  await page.screenshot({path:'qa/corner.png'})
  await press('Back')
  await press('View')
  const dims=await page.evaluate(()=>['.stationHost canvas','.asi-screen'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x,r.y,r.width,r.height]}))
  console.log('Canvas and screen',dims)
  assert.deepEqual(dims[0],dims[1])
  await press('Next')
  await inner.waitForFunction(id=>window.current!==id,film,{timeout:3500})
  assert(await handle.evaluate(e=>e.isConnected&&e===document.querySelector('.embed iframe')))
  console.log('PASS consent, Play, Pause, end, restricted seats, Outside, Next, same iframe')
  await page.reload()
  await ready()
  assert.equal(new URL(page.url()).pathname,'/station/')
  writeFileSync('qa/host-requests.json',JSON.stringify(requests,null,2))
}
