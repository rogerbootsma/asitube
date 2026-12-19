import {selectDesert} from './venue.mjs'
import {browser,setup,origin,errors,assert,sharp} from './fixtures.mjs'
import {mkdir} from 'node:fs/promises'

try {
  await mkdir('qa',{recursive:true})
  const {page}=await setup(1600,900)
  await page.goto(origin+'/')
  await selectDesert(page)
  const car=page.locator('canvas[data-cabin=eldorado]')
  await car.waitFor()
  await page.locator('.cabinLayer').waitFor()
  await page.getByRole('button',{name:'Pause',exact:true}).click()
  await page.locator('[data-slot="0"] button').first().evaluate(b=>b.click())
  const selected=page.locator('[aria-label="Selected film"]')
  await page.getByRole('button',{name:'Play with YouTube'}).waitFor()
  const snap=async label=>sharp(await page.screenshot()).resize(1050).png().toFile('qa/depth-'+label+'.png')
  for(const [width,height] of [[1366,768],[2560,1200],[1600,900]]){
    await page.setViewportSize({width,height})
    await page.waitForTimeout(600)
    await snap(width)
    const b=await selected.boundingBox()
    assert(b.y+b.height<=height*.5,'Detail controls clear the windshield')
    assert(await selected.evaluate(el=>[...el.querySelectorAll('button')].every(b=>b.clientHeight>0)))
  }
  // Temporarily extend the actual selected film / flow across the whole
  // windshield. Verify Chrome paints the cabin silhouette, including open
  // sky between driver and mirror, rather than a rectangular exclusion zone.
  async function check(layer,label) {
    const saved=await layer.evaluate(el=>{
      const saved=el.style.cssText
      el.style.cssText='position:absolute;inset:0;width:100%;height:100%;max-height:none;transform:none;background:#00ff00;opacity:1;visibility:visible'
      for(const child of el.children)child.style.setProperty('display','none','important')
      return saved
    })
    await page.waitForTimeout(600)
    const data=await page.screenshot()
    await sharp(data).resize(960).png().toFile('qa/depth-'+label+'.png')
    const pixels=await sharp(data).removeAlpha().raw().toBuffer()
    function green(x,y) {
      const i=(y*1600+x)*3
      // The glass material tints the film slightly blue.
      return pixels[i]<45 && pixels[i+1]>230 && pixels[i+2]<45
    }
    assert(green(800,280),'Film visible above cabin')
    assert(green(730,610),'Film visible through open windshield')
    assert(!green(507,550),'Tiger in front of '+label)
    assert(!green(800,529),'Windshield frame in front of '+label)
    assert(!green(420,755),'Seat in front of '+label)
    await layer.evaluate((el,saved)=>{
      el.style.cssText=saved
      for(const child of el.children)child.style.removeProperty('display')
    },saved)
  }
  await check(selected,'details')
  await page.getByRole('button',{name:'Close details'}).evaluate(b=>b.click())
  await check(page.locator('.cinemaFlow'),'flow')
  // Stop the normal flight clock at a crossing, without moving the card
  // or changing its size. Keep a visual example with the real thumbnail.
  await page.locator('[data-pass="2"]').evaluate(el=>{
    const clock=el.getAnimations().find(a=>a.animationName==='passFilm')
    const {duration,delay}=clock.effect.getTiming()
    clock.currentTime=duration*.13+delay
  })
  await page.waitForTimeout(500)
  await snap('crossing')
  for(let i=0;i<12;i++)await car.press('ArrowLeft')
  await page.waitForTimeout(600)
  await snap('side')
  await car.press('Home')
  await page.locator('.cabinLayer').evaluate(el=>el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await page.waitForFunction(()=>!!document.querySelector('.cabinLayer')?.getContext('2d'))
  await page.waitForTimeout(800)
  await snap('fallback')
  await check(page.locator('.cinemaFlow'),'single-context')
  await car.waitFor()
  await page.getByRole('button',{name:'Resume',exact:true}).click()
  await page.goto(origin+'/?lite=1')
  await page.waitForSelector('canvas[data-cabin=starlight]')
  await page.locator('.cabinLayer').waitFor()
  await page.click('#flat')
  assert(await page.locator('.cabinLayer').isHidden())
  await page.click('#flow')
  await page.locator('.cabinLayer').waitFor()
  await snap('lite')
  assert.deepEqual(errors,[])
  console.log('Cabin depth passed for passing films and selected details.')
} finally { await browser.close() }
