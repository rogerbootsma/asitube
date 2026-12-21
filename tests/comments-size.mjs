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
  await page.goto(origin+'/watch/yt/C9fOAFTXx6M/#drive-in')
  await button('Load YouTube').click()
  await page.waitForSelector('.watch[data-film-playing]')
  const film=page.locator('.embed iframe')
  const original=await film.elementHandle()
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
    await page.waitForTimeout(600)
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
    assert(Math.abs(await size(false)-originalWidth)<3)
    await expectFlow(saved==='on',saved)
    assert.equal(await host.evaluate(()=>window.provider.playRequests),initialPlays)
    assert.deepEqual(await video.evaluate(()=>window.interruptions),[])
    console.log('PASS one double-click, drawer closed, cards moving, draft restored, uninterrupted video, saved Side Flow',saved)
  }
  for(const state of [1,2]){
    await host.evaluate(s=>window.provider.state=s,state)
    await page.waitForFunction(s=>document.querySelector('.watch').hasAttribute('data-film-playing')===(s===1),state)
    const full=Math.round((await film.boundingBox()).width)
    const before=await host.evaluate(()=>window.provider.playRequests)
    const small=await size(true)
    assert(small<full*.8 && small>=420,[small,full])
    await page.locator('.filmPass').first().dispatchEvent('dblclick')
    await button('Comments').dispatchEvent('dblclick')
    assert.equal(await room.getAttribute('data-compact'),'true')
    const restored=await size(false)
    assert(Math.abs(restored-full)<3,[restored,full])
    assert.equal(await host.evaluate(()=>window.provider.getPlayerState()),state)
    assert.equal(await host.evaluate(()=>window.provider.playRequests),before)
    console.log('Same iframe, state',state,full,small,restored)
  }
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
