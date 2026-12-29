import {assert, browser, errors, origin, setup} from './fixtures.mjs'
try {
  const {page}=await setup(1600,900)
  page.setDefaultTimeout(15000)
  const button=name=>page.getByRole('button',{name,exact:true})
  // Keep a real moving video inside the simulated provider frame to detect playback interruptions.
  await page.route('https://www.youtube.com/embed/test-pattern',r=>r.fulfill({contentType:'text/html',body:`
    <video autoplay muted playsinline style="width:100%;height:100%"></video><script>
    const c=document.createElement('canvas'), ctx=c.getContext('2d'), v=document.querySelector('video')
    v.srcObject=c.captureStream(24)
    function draw(t) {
      ctx.fillStyle='#135866'; ctx.fillRect(0,0,c.width,c.height)
      ctx.fillStyle='#72f8be'; ctx.fillRect(t/10%c.width,0,20,c.height)
      requestAnimationFrame(draw)
    }
    requestAnimationFrame(draw)
    </script>`}))
  await page.addInitScript(()=>{ window.testInitialState=2 })
  await page.goto(origin+'/watch/yt/C9fOAFTXx6M/#drive-in')
  await button('Load YouTube').click()
  await page.waitForSelector('.embed iframe')
  const film=page.locator('.embed iframe')
  const original=await film.elementHandle()
  await film.contentFrame().locator('iframe').waitFor()
  const host=page.frames().find(f=>f.url()===origin+'/player.html')
  await host.waitForFunction(()=>window.provider)
  const room=page.locator('.asi-cinema')
  const drawer=page.locator('.ytComment')
  const flow=page.locator('.cinemaFlow')
  // The short-window layout hides the switch but still needs to reset its value.
  const side=page.locator('.watchStrip .flowSwitch')
  const video=await film.contentFrame().locator('iframe').contentFrame().locator('video').elementHandle()
  await video.evaluate(v=>{
    window.interruptions=[]
    for(const event of ['pause','seeking','emptied','ended'])v.addEventListener(event,()=>window.interruptions.push(event))
  })
  // Measure the film once it has stopped resizing. Slow machines finish late.
  const settled=async(least)=>{
    await page.waitForTimeout(least)
    let last,same=0
    for(let i=0;i<40&&same<3;i++){
      const now=JSON.stringify(await film.boundingBox())
      same=now===last?same+1:0
      last=now
      await page.waitForTimeout(120)
    }
    assert(same>=3,'Film kept resizing')
  }
  const size=async compact=>{
    const point=await page.evaluate(()=>{
      for(let y=innerHeight-130;y>90;y-=30) for(let x=innerWidth-45;x>30;x-=30)
        if(document.elementFromPoint(x,y)?.matches('.asi-view canvas[data-cabin]')){
          window.afterGesture=null
          window.addEventListener('dblclick',()=>requestAnimationFrame(()=>{
            window.afterGesture={
              compact:document.querySelector('.asi-cinema').dataset.compact,
              comments:!!document.querySelector('.ytComment'),
              hidden:document.querySelector('.cinemaFlow').inert
            }
          }),{once:true})
          return [x,y]
        }
    })
    assert(point,'no empty space')
    await page.mouse.dblclick(...point)
    await page.waitForSelector('.asi-cinema[data-compact='+compact+']')
    await page.waitForFunction(()=>window.afterGesture)
    if(compact)assert.deepEqual(await page.evaluate(()=>window.afterGesture),{compact:'true',comments:false,hidden:false})
    await settled(600)
    assert(await original.evaluate(e=>e.isConnected))
    return Math.round((await film.boundingBox()).width)
  }
  await page.waitForSelector('canvas[data-cabin=eldorado]')
  await page.waitForTimeout(1100)
  const openComments=async()=>{
    await page.mouse.move(20,895)
    await button('Comments').click()
    await drawer.waitFor()
  }
  async function expectFlow(visible, saved){
    await page.waitForFunction(visible=>{
      const el=document.querySelector('.cinemaFlow')
      return el.inert===!visible && +getComputedStyle(el).opacity===Number(visible)
    },visible)
    assert.equal(await side.getAttribute('aria-pressed'),String(visible))
    assert.equal(await page.evaluate(()=>localStorage.getItem('asi:sideFlow')),saved)
  }
  const toggleFlow=async()=>{
    await page.mouse.move(20,5)
    await side.click()
  }
  await openComments()
  await drawer.locator('textarea').fill('Before first Play')
  await size(true)
  await host.evaluate(()=>window.provider.state=1)
  await page.waitForSelector('.watch[data-film-playing] .asi-cinema[data-compact=false]')
  await drawer.waitFor()
  assert.equal(await drawer.locator('textarea').inputValue(),'Before first Play')
  await drawer.getByRole('button',{name:'Close',exact:true}).click()
  await settled(1000)
  console.log('PASS first Play from a compact, initially paused film')
  const originalWidth=Math.round((await film.boundingBox()).width)
  const initialPlays=await host.evaluate(()=>window.provider.playRequests)
  for(const saved of ['off','on']){
    await toggleFlow()
    await expectFlow(saved==='on',saved)
    await openComments()
    const draft='Unsent draft, Side Flow '+saved
    await drawer.locator('textarea').fill(draft)
    await page.waitForTimeout(400)
    const before=await video.evaluate(v=>v.currentTime)
    const small=await size(true)
    assert(small<originalWidth*.8 && small>=420)
    assert.equal(await button('Comments').getAttribute('aria-expanded'),'false')
    await expectFlow(true,saved)
    const moving=flow.locator('[data-pass="1"]').first()
    const bounds=await moving.boundingBox()
    await page.waitForTimeout(400)
    assert.notDeepEqual(await moving.boundingBox(),bounds)
    assert.equal(await host.evaluate(()=>window.provider.getPlayerState()),1)
    assert(await video.evaluate((v,t)=>!v.paused && v.currentTime>t,before))
    await toggleFlow()
    await expectFlow(false,saved)
    await toggleFlow()
    await expectFlow(true,saved)
    await openComments()
    assert.equal(await drawer.locator('textarea').inputValue(),draft)
    await page.keyboard.press('Escape')
    await drawer.waitFor({state:'detached'})
    assert(Math.abs(await size(false)-originalWidth)<3)
    assert.equal(await drawer.count(),0,'Manual dismissal must cancel restoration')
    await expectFlow(saved==='on',saved)
    assert.equal(await host.evaluate(()=>window.provider.playRequests),initialPlays)
    assert.deepEqual(await video.evaluate(()=>window.interruptions),[])
    console.log('PASS one double-click, drawer closed, cards moving, draft restored, uninterrupted video, saved Side Flow',saved)
  }
  for(const state of [1,2]){
    await host.evaluate(s=>window.provider.state=s,state)
    await page.waitForFunction(s=>document.querySelector('.watch').hasAttribute('data-film-playing')===(s===1),state)
    await settled(0)
    const full=Math.round((await film.boundingBox()).width)
    const before=await host.evaluate(()=>window.provider.playRequests)
    const small=await size(true)
    assert(small<full*.8 && small>=420,[small,full])
    await page.locator('.filmPass').first().dispatchEvent('dblclick')
    await button('Comments').dispatchEvent('dblclick')
    assert.equal(await room.getAttribute('data-compact'),'true')
    const restored=await size(false)
    assert.equal(await drawer.count(),0,'A closed drawer must stay closed')
    assert(Math.abs(restored-full)<3,[restored,full])
    assert.equal(await host.evaluate(()=>window.provider.getPlayerState()),state)
    assert.equal(await host.evaluate(()=>window.provider.playRequests),before)
    console.log('Same iframe, state',state,full,small,restored)
  }
  // Only resume expands automatically. Normal samples and recovery from a
  // network stall do not count as a Play action.
  const state=async n=>{
    await host.evaluate(s=>window.provider.state=s,n)
    await page.waitForFunction(s=>document.querySelector('.watch').hasAttribute('data-film-playing')===(s===1),n)
  }
  const compact=()=>room.getAttribute('data-compact')
  const restore=async (saved,draft,final,width)=>{
    await page.waitForSelector('.asi-cinema[data-compact=false]')
    await drawer.waitFor()
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('.watchBar')).opacity==='1')
    await expectFlow(saved==='on',saved)
    assert.equal(await drawer.locator('textarea').inputValue(),draft)
    assert.equal(await drawer.locator('output').textContent(),final)
    assert(await drawer.getByRole('checkbox').isChecked())
    assert(!await drawer.evaluate(el=>el.contains(document.activeElement)),'Restoring stole player focus')
    await settled(450)
    assert(Math.abs((await film.boundingBox()).width-width)<3)
    assert(await original.evaluate(e=>e.isConnected))
    assert.equal(await host.evaluate(()=>window.provider.playRequests),initialPlays)
  }
  await state(1)
  for(const saved of ['off','on']){
    await toggleFlow()
    await expectFlow(saved==='on',saved)
    await openComments()
    const draft='Restore this draft with Side Flow '+saved
    await drawer.locator('textarea').fill(draft)
    await drawer.getByRole('checkbox').check()
    const final=await drawer.locator('output').textContent()
    await settled(450)
    const width=(await film.boundingBox()).width
    await size(true)
    await state(3) // wait through the menu timeout, then recover without pausing
    await state(1)
    await page.waitForTimeout(500)
    assert.equal(await compact(),'true')
    assert.equal(await drawer.count(),0)
    await expectFlow(true,saved)
    await size(false)
    await restore(saved,draft,final,width)
    // Cover both shrinking a paused film and pausing after the shrink.
    if(saved==='on')await size(true)
    await video.evaluate(v=>v.pause())
    await state(2)
    if(saved==='off')await size(true)
    assert.equal(await compact(),'true')
    assert.equal(await drawer.count(),0)
    await state(3)
    await page.waitForTimeout(350)
    assert.equal(await compact(),'true')
    const time=await video.evaluate(v=>v.currentTime)
    await video.evaluate(v=>v.play())
    await state(1)
    await restore(saved,draft,final,width)
    assert(await video.evaluate((v,t)=>!v.paused && v.currentTime>t,time))
    await drawer.getByRole('button',{name:'Close',exact:true}).click()
    console.log('PASS double-click and Play restore drawer, sign-off, draft and previous Side Flow',saved)
  }
  await size(true)
  await state(2)
  await state(1)
  await page.waitForSelector('.asi-cinema[data-compact=false]')
  assert.equal(await drawer.count(),0,'Resume should not open a previously closed drawer')
  await openComments()
  await size(true)
  await openComments()
  await drawer.getByRole('button',{name:'Close',exact:true}).click()
  await state(2)
  await state(1)
  await page.waitForSelector('.asi-cinema[data-compact=false]')
  assert.equal(await drawer.count(),0,'Resume ignored a manual close')
  await openComments()
  await button('Connect YouTube').waitFor()
  await page.locator('.ytComment textarea').fill('Test draft')
  await page.keyboard.press('Escape')
  await button('Comments').click()
  assert.equal(await page.locator('.ytComment textarea').inputValue(),'Test draft')
  await drawer.locator('textarea').dblclick()
  assert.equal(await room.getAttribute('data-compact'),'false')
  await page.keyboard.press('Escape')
  await host.evaluate(()=>window.provider.state=1)
  await page.waitForSelector('.watch[data-film-playing]')
  await toggleFlow()
  await expectFlow(false,'off')
  await size(true)
  await page.setViewportSize({width:1100,height:620})
  await page.waitForSelector('.asi-cinema[data-compact=false]')
  assert(await side.isHidden())
  assert.equal(await flow.locator('.filmPass:visible').count(),0)
  await expectFlow(false,'off')
  await page.locator('canvas[data-cabin=eldorado]').dispatchEvent('dblclick')
  assert.equal(await room.getAttribute('data-compact'),'false')
  await page.setViewportSize({width:1600,height:900})
  await page.waitForTimeout(600)
  await openComments()
  await drawer.locator('textarea').fill('Only for this film')
  await size(true)
  await state(2)
  const previousURL=page.url()
  await page.locator('.skipFilm').click()
  await page.waitForURL(url=>url.href!==previousURL)
  await state(1)
  await page.waitForSelector('.asi-cinema[data-compact=false]')
  await expectFlow(false,'off')
  assert.equal(await drawer.count(),0,'Old drawer carried to another film')
  await openComments()
  assert.equal(await drawer.locator('textarea').inputValue(),'')
  assert(!await drawer.getByRole('checkbox').isChecked())
  console.log('PASS no cross-film draft, sign-off or drawer restoration')
  await size(true)
  assert(await original.evaluate(e=>e.isConnected))
  await page.mouse.move(20,5)
  await page.getByRole('link',{name:'Free 2D'}).click()
  await page.waitForSelector('.watch[data-room="2d"] .plainScreen')
  assert.equal(await room.count(),0)
  assert.equal(await page.locator('.cinemaFlow:not([inert]), .ytComment').count(),0)
  await page.getByRole('link',{name:'Cinema',exact:true}).click()
  await page.waitForSelector('.asi-cinema[data-compact=false]')
  await expectFlow(false,'off')
  console.log('PASS small viewport and Free 2D round trip clear compact override')
  assert.equal(page.context().pages().length,1)
  assert.deepEqual(errors,[])
  console.log('PASS comments, draft and playback')
}finally{await browser.close()}
