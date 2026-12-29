import {selectDesert} from './venue.mjs'
import {assert, browser, errors, origin, setup} from './fixtures.mjs'

// At 1600 x 900 the upper right lane crosses this point after several seconds.
const x = 1490, y = 240
const real = process.argv.includes('--youtube')
try {
  for (const lite of real ? [false] : [false,true]) {
    const page = real ? await browser.newPage({viewport:{width:1600,height:900}}) : (await setup(1600,900)).page
    page.setDefaultTimeout(15000)
    const tile = page.locator(lite ? '.pass[data-slot="1"]' : '.filmPass[data-pass="1"]')
    const pick = tile.locator(lite ? '.pick' : '.sidePick')
    const actions = tile.locator(lite ? 'div' : '.passActions')
    const expanded = () => actions.evaluate(el => {
      const style = getComputedStyle(el)
      return style.visibility === 'visible' && Number(style.opacity) > .9
    })
    // The controls fade. Wait for the settled state, which slow machines paint late.
    const shows = async (value, message) => {
      const end = Date.now() + 5000
      while (await expanded() !== value) {
        assert(Date.now() < end, message ?? 'Controls did not settle')
        await page.waitForTimeout(60)
      }
    }
    const passes = async () => {
      const before = await pick.boundingBox()
      assert.equal(await expanded(), false)
      await page.waitForTimeout(500)
      const after = await pick.boundingBox()
      assert(after.x > before.x + .5, 'Card stopped under the parked mouse')
      assert.equal(await expanded(), false)
      if (!lite) assert.deepEqual(await tile.evaluate(el => [
        getComputedStyle(el).animationPlayState, Number(getComputedStyle(el).getPropertyValue('--hold'))
      ]), ['running',0])
    }
    await page.goto(origin+'/watch/yt/o8ntbC9vnKM/'+(lite?'?lite=1':'')+'#drive-in')
    if(!lite)await selectDesert(page)
    await page.getByRole('button',{name:'Load YouTube'}).click()
    await page.mouse.move(x,y)
    const wrapper = page.locator(lite ? '#embed iframe' : '.embed iframe')
    await wrapper.contentFrame().locator('iframe').waitFor()
    const host = page.frames().find(f=>f.url()===origin+'/player.html')
    await host.waitForFunction(()=>window.provider || window.YT?.get?.('target')?.getVideoData?.()?.video_id)
    const play = value => host.evaluate(value=>{
      if(window.provider) window.provider.state=value?1:2
      else {
        const player=window.YT.get('target')
        player.mute()
        if(value) player.playVideo()
        else player.pauseVideo()
      }
    },value)
    await play(true)
    await page.waitForSelector('[data-film-playing]',{state:'attached'})
    if(real) await host.waitForFunction(()=>window.YT.get('target').getCurrentTime()>.2)
    await page.waitForSelector('[data-card-idle]',{state:'attached'})
    await page.waitForFunction(({x,y})=>document.elementFromPoint(x,y)?.closest('[data-pass="1"], .pass[data-slot="1"]'),{x,y})
    await shows(false)
    await passes()

    // A real movement over the same film restores its hover. Holding still releases it.
    await page.mouse.move(1440,y)
    await shows(true,'Active hover did not return')
    assert.equal(await page.locator('[data-card-idle]').count(),0)
    await page.waitForSelector('[data-card-idle]',{state:'attached',timeout:6000})
    await shows(false)
    await passes()
    await play(false)
    await page.waitForSelector('[data-film-playing]',{state:'detached'})
    await page.waitForTimeout(3300)
    await shows(true,'Paused browsing lost hover')
    assert.equal(await page.locator('[data-card-idle]').count(),0)
    if(!lite) {
      await page.mouse.move(50,350)
      await play(true)
      await page.waitForSelector('[data-card-idle]',{state:'attached'})
      await page.keyboard.press('Tab')
      await pick.focus()
      await shows(true,'Keyboard focus must remain independent of mouse activity')
    }
    console.log(real?'Real YouTube':lite?'Lite 3D':'Desktop 3D','parked cursor, continued travel, deliberate hover, idle release and pause passed')
    await page.close()
  }
  assert.deepEqual(errors,[])
} finally { await browser.close() }
