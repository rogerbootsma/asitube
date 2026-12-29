import {assert, browser, errors, origin, setup} from './fixtures.mjs'

// Exercise the real CSS animation and pointer hit testing, without loading YouTube.
try {
  for (const [width,height] of [[2560,1305],[1440,900],[1024,768]]) {
    const {page}=await setup(width,height)
    await page.goto(origin+'/')
    const panel=page.locator('[aria-label="Selected film"]')
    const pass=i=>page.locator('.cinemaFlow[data-browse=true] [data-pass="'+i+'"]')
    const face=i=>pass(i).getByRole('button',{name:/^Inspect /})
    await face(1).waitFor({timeout:20000})
    await page.locator('canvas[data-cabin="eldorado"]').waitFor({timeout:20000})
    await page.waitForTimeout(1000)
    const phase=i=>pass(i).evaluate(el=>2*el.getAnimations().find(a=>a.animationName==='passFilm').effect.getComputedTiming().progress)
    for (const [i,depth] of [[1,.14],[2,.16],[0,.54],[3,.56]]) {
      await page.mouse.move(width/2,height-95)
      await panel.waitFor({state:'hidden'})
      // Start every case at a repeatable point on the moving path.
      await pass(i).evaluate((el,p)=>{
        const a=el.getAnimations().find(a=>a.animationName==='passFilm')
        const {duration,delay}=a.effect.getTiming()
        a.currentTime=(p*duration/2+delay+duration)%duration
      },depth)
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
      const before=await face(i).boundingBox()
      assert(Math.abs(await phase(i)-depth)<.06,'Unexpected start depth')
      const x=before.x+before.width*(i%2?.72:.28), y=before.y+before.height*.5
      const id=await pass(i).getAttribute('data-video')
      const other=(i+1)%4
      const time=await phase(other)
      await page.mouse.move(x,y)
      await panel.waitFor({state:'visible', timeout:2000})
      const {shift,zoom}=await face(i).evaluate(async(el,b)=>{
        let shift=0,zoom=0
        const start=performance.now()
        do {
          await new Promise(requestAnimationFrame)
          const a=el.getBoundingClientRect()
          shift=Math.max(shift,Math.abs(a.x+a.width/2-b.x-b.width/2))
          zoom=Math.max(zoom,Math.abs(a.width/b.width-1))
        } while (performance.now()-start<650)
        return {shift,zoom}
      },before)
      console.log(width,i,depth,'max shift',shift.toFixed(1),'width change %',(100*zoom).toFixed(2),await phase(i))
      assert(zoom<.035 && shift<width*.01,'Source card moved or magnified during browse hover')
      assert.equal(await panel.getAttribute('data-key'),id)
      assert.equal(await panel.getAttribute('data-hidden'),'false')
      assert.equal(await pass(i).evaluate(el=>getComputedStyle(el).animationPlayState),'paused')
      assert.notEqual(await phase(other),time)
      const held=await phase(i)
      if(i===2){
        await page.mouse.click(x,y)
        assert.equal(await panel.getAttribute('data-pinned'),'true')
        await page.keyboard.press('Escape')
      }
      await page.mouse.move(width/2,height-95)
      await panel.waitFor({state:'hidden',timeout:2000})
      await page.waitForFunction(([i,held])=>{
        const el=document.querySelector('[data-pass="'+i+'"]')
        return 2*el.getAnimations().find(a=>a.animationName==='passFilm').effect.getComputedTiming().progress>held+.002
      },[i,held],{timeout:2500}).catch(async e=>{
        console.log(await pass(i).evaluate(el=>[el.matches(':hover'),el.matches(':has(:focus-visible)'),el.matches(':has([data-dragging=true])'),getComputedStyle(el).animationPlayState,document.activeElement?.getAttribute('aria-label')]))
        throw e
      })
    }
    await page.close()
  }
  assert.deepEqual(errors,[])
} finally { await browser.close() }
