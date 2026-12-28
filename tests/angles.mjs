import {selectDesert} from './venue.mjs'
// Check what Chrome actually paints. A connected iframe can still be blank
// when an off-screen corner crosses the camera's projection plane.
import {browser,setup,origin,errors as failures,sharp,assert} from './fixtures.mjs'
try {
  for (const [width,height,lens] of [[2560,1249,26],[1600,900,18],[1366,768,40]]) {
    const {page}=await setup(width,height)
    await page.route('https://www.youtube.com/embed/test-pattern',r=>r.fulfill({contentType:'text/html',body:`<body style="margin:0;background:black"><video autoplay muted playsinline
          style="width:100%;height:100%;object-fit:fill"></video>
        <script>
        const c = document.createElement('canvas'), ctx = c.getContext('2d')
        c.width=640; c.height=360
        document.querySelector('video').srcObject=c.captureStream(24)
        function draw(t) {
          ctx.fillStyle='#22edcf'; ctx.fillRect(0,0,640,360)
          ctx.fillStyle='#ffea70'; ctx.fillRect(t/4%640,0,90,360)
          requestAnimationFrame(draw)
        }
        draw(0)
        </script>`}))
    await page.addInitScript(mm => localStorage.setItem('asi:lens', String(mm)), lens)
    await page.goto(origin+'/watch/yt/v3jtZYGOrWw/#drive-in',{waitUntil:'networkidle'})
    await selectDesert(page)
    const car = page.locator('canvas[data-cabin="eldorado"]')
    await car.waitFor()
    const button = name => page.getByRole('button',{name,exact:true})
    await button('Load YouTube').click()
    const film = page.locator('.embed iframe')
    await film.waitFor()
    await page.locator('.biasLight').waitFor({state:'attached'})
    const original = await film.elementHandle()
    const video = page.frameLocator('.embed iframe').frameLocator('iframe').locator('video')
    await video.evaluate(v=>v.play())
    await page.waitForTimeout(1000)
    let frames=0, samples=0, maxWidth=0, blanks=0
    async function check(expectedYaw, expectVisible) {
      await page.waitForFunction(a=>Math.abs(Number(document.querySelector('#root').dataset.filmYaw)-a)<.001,expectedYaw)
      const {points,w} = await film.evaluate(el=>{
        const points=[]
        for(let y=.22*innerHeight;y<.76*innerHeight;y+=innerHeight/9)
          for(let x=innerWidth/32;x<innerWidth;x+=innerWidth/16)
            if(document.elementFromPoint(x,y)===el) points.push([Math.round(x),Math.round(y)])
        return {points,w:el.getBoundingClientRect().width}
      })
      maxWidth=Math.max(maxWidth,Math.round(w))
      if (expectedYaw===Math.PI) assert.equal(points.length,0,'Film leaked into rear view')
      if (!points.length && !expectVisible) return
      const {data,info} = await sharp(await page.screenshot()).raw().toBuffer({resolveWithObject:true})
      if (!points.length) {
        let teal = 0
        for(let i=0;i<data.length;i+=info.channels*4)
          if (data[i]<60 && data[i+1]>215 && data[i+2]>180) teal++
        failures.push({lens,expectedYaw,missing:true,teal})
        if (!teal) blanks++
      }
      const dark = points.filter(([x,y])=>data[(y*info.width+x)*info.channels+1]<100).length
      frames++
      samples+=points.length
      if (dark>points.length*.1) {
        blanks++
        failures.push({lens,expectedYaw,dark,total:points.length,rim:await button('Rim Lights').getAttribute('aria-pressed')})
      }
    }
    await check(0,true)
    for (const sign of [-1,1]) {
      const outward = sign===-1?'ArrowRight':'ArrowLeft'
      const inward = sign===-1?'ArrowLeft':'ArrowRight'
      await car.press(sign===-1?'ArrowUp':'ArrowDown')
      for (let i=1;i<=21;i++) {
        await car.press(outward)
        if (i>=6) await check(sign*i*.08,i<=11)
      }
      await car.press('End')
      await check(Math.PI,false)
      await car.press('Home')
      await check(0,true)
      await page.mouse.move(10,height-10)
      await button('Seats').click()
      await page.getByLabel('Your seat',{exact:true}).selectOption(sign===-1?'2':'1')
      await button('View').click()
      await page.getByLabel('Film view',{exact:true}).selectOption('raised')
      await button('View').click()
      await button('Close menu').waitFor({state:'hidden'})
      await button('Rim Lights').click()
      for (let i=0;i<4;i++) await car.press(sign===-1?'ArrowDown':'ArrowUp')
      for (let i=0;i<21;i++) await car.press(outward)
      await check(sign*21*.08,false)
      for (let i=20;i>=0;i--) {
        await car.press(inward)
        if (i>=6 || i===0) await check(sign*i*.08,i<=11)
      }
      await car.press('Home')
      await page.mouse.move(10,height-10)
      await button('View').click()
      await button('View').click()
      await page.getByLabel('Film view',{exact:true}).selectOption('standard')
      await button('View').click()
      await button('Close menu').waitFor({state:'hidden'})
      await check(0,true)
    }
    assert(await original.evaluate(el=>el.isConnected))
    assert(await video.evaluate(v=>v.currentTime>1))
    console.log({width,height,lens,frames,samples,maxWidth,blanks})
    if(maxWidth>width*3) failures.push({lens,maxWidth})
    await page.close()
  }
  assert.deepEqual(failures,[])
} finally { await browser.close() }
