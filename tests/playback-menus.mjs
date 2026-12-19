import {selectDesert} from './venue.mjs'
import {assert, browser, errors, origin, setup} from './fixtures.mjs'

// Use --youtube only for a local, opt-in check against the actual embed.
const real = process.argv.includes('--youtube')
try {
  for (const lite of real ? [false] : [false, true]) {
    const page = real ? await browser.newPage({viewport:{width:1600,height:900}}) : (await setup(1600,900)).page
    page.setDefaultTimeout(15000)
    const menus = lite ? ['header','footer','#transport'] : ['.watchStrip','.watchBar','.asi-tools','.asi-expand']
    const shown = opacity => page.waitForFunction(({menus,opacity}) =>
      menus.every(s => getComputedStyle(document.querySelector(s)).opacity === String(opacity)), {menus,opacity})
    const side = page.locator(lite ? '#side' : '.flowSwitch')
    const frame = page.locator(lite ? '#embed iframe' : '.embed iframe')
    const flow = page.locator(lite ? '#stream' : '.cinemaFlow')
    const cards = async visible => {
      await page.waitForFunction(({lite,visible})=>{
        const el=document.querySelector(lite?'#stream':'.cinemaFlow')
        return !el.hidden && el.inert===!visible && getComputedStyle(el).opacity===(visible?'1':'0')
      },{lite,visible})
      assert.equal(await flow.evaluate(el=>getComputedStyle(el).transitionDuration),'0.5s')
      assert.equal(await side.getAttribute('aria-pressed'),'false')
      if(!lite) assert.equal(await page.evaluate(()=>localStorage.getItem('asi:sideFlow')),'off')
    }
    await page.goto(origin+'/watch/yt/o8ntbC9vnKM/'+(lite?'?lite=1':'')+'#drive-in')
    if(!lite)await selectDesert(page)
    const load = page.getByRole('button',{name:'Load YouTube'})
    await load.waitFor()
    await shown(1)
    assert.equal(await frame.count(),0)
    await load.click()
    await frame.contentFrame().locator('iframe').waitFor()
    const host = page.frames().find(f=>f.url()===origin+'/player.html')
    await host.waitForFunction(()=>window.provider || window.YT?.get?.('target')?.getVideoData?.()?.video_id)
    const change = state=>host.evaluate(state=>{
      if(window.provider) window.provider.state=state
      else {
        const player=window.YT.get('target')
        player.mute()
        if(state===1) player.playVideo()
        else player.pauseVideo()
      }
    }, state)
    await change(1)
    await shown(0)
    for (const selector of menus) {
      assert.equal(await page.locator(selector).evaluate(el=>getComputedStyle(el).transitionDuration),'1s')
    }
    const box = await frame.boundingBox()
    assert.equal(await side.evaluate(el=>getComputedStyle(el).pointerEvents),'none')
    assert.equal(await side.getAttribute('aria-pressed'),'true')
    const moving = flow.locator(lite?'.pass':'[data-pass="1"]').first()
    const before = await moving.boundingBox()
    await page.waitForTimeout(500)
    assert.notDeepEqual(await moving.boundingBox(),before)
    if(real) {
      await host.waitForFunction(()=>window.YT.get('target').getCurrentTime()>5)
      await shown(0)
      await page.screenshot({path:'qa/fidelity-playing.png'})
    } else {
      await change(3)
      await page.waitForTimeout(750)
      await shown(0)
      await shown(1)
      await change(1)
      await shown(0)
      await change(0)
      await shown(1)
      await change(1)
      await shown(0)
    }
    await change(2)
    await shown(1)
    assert.equal(await side.evaluate(el=>getComputedStyle(el).pointerEvents),'auto')
    assert.equal(await page.locator(menus[0]).evaluate(el=>getComputedStyle(el).transitionDuration),'0.5s')
    assert.deepEqual(await frame.boundingBox(),box)
    if(real) await page.screenshot({path:'qa/fidelity-paused.png'})
    await side.click()
    await cards(true)
    await change(1)
    await shown(0)
    await cards(false)
    if(real) await page.screenshot({path:'qa/fidelity-quiet.png'})
    if(!real) {
      await change(3)
      await shown(1)
      await cards(false)
      await change(1)
      await shown(0)
    }
    await change(2)
    await shown(1)
    await cards(true)
    const returned=await moving.boundingBox()
    await page.waitForTimeout(500)
    assert.notDeepEqual(await moving.boundingBox(),returned)
    await change(1)
    await shown(0)
    await cards(false)
    await page.mouse.move(20,6)
    await shown(1)
    // Keep the pointer still longer than the old 2.5 second timeout.
    await page.waitForTimeout(3200)
    assert.equal(await page.locator(menus[0]).evaluate(el=>getComputedStyle(el).opacity),'1')
    await cards(false)
    await page.mouse.move(800,450)
    await shown(0)
    await page.mouse.move(20,895)
    await shown(1)
    await page.waitForTimeout(3200)
    assert.equal(await page.locator(menus[1]).evaluate(el=>getComputedStyle(el).opacity),'1')
    await cards(false)
    await page.mouse.move(20,lite?895:6)
    await side.click()
    await page.mouse.move(20,250)
    await page.mouse.move(800,450)
    await shown(0)
    if(!lite) {
      await page.mouse.move(20,895)
      await shown(1)
      await page.getByRole('button',{name:'Settings',exact:true}).click()
      await page.waitForTimeout(3150)
      await shown(1)
      await page.getByRole('button',{name:'Close menu'}).click()
      await page.mouse.move(20,250)
      await page.mouse.move(800,450)
      await shown(0)
    }
    await page.keyboard.press('Tab')
    await side.focus()
    await shown(1)
    if(!real) {
      await page.emulateMedia({reducedMotion:'reduce'})
      assert.equal(await page.locator(menus[0]).evaluate(el=>getComputedStyle(el).transitionDuration),'0s')
    }
    await page.mouse.move(20,5)
    await page.locator(lite?'#back':'.watchStrip .brand').click()
    assert.equal(await page.locator('[data-film-playing],iframe').count(),0)
    console.log(real?'Real YouTube':lite?'Lite 3D':'Desktop 3D', 'play, pause, Side Flow, menu reveal, screen position and exit passed')
    await page.close()
  }
  assert.deepEqual(errors,[])
} finally { await browser.close() }
