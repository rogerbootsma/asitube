import {selectDesert} from './venue.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'
import sharp from 'sharp'

const home='http://127.0.0.1:'+Number(process.argv[2]||process.env.ASITUBE_PREVIEW_PORT||4179)+'/'
const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage({viewport:{width:1440,height:850}})
const btn=name=>page.getByRole('button',{name,exact:true})
const link=name=>page.getByRole('link',{name,exact:true})
const rail=page.locator('.categories')
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.on('request',req=>{if(/youtube\.com|ytimg\.com/.test(req.url()))errors.push(req.url())})
page.setDefaultTimeout(7500)
const snap=async name=>sharp(await page.screenshot()).resize({width:1440,withoutEnlargement:true}).png().toFile('qa/nav-'+name+'.png')
try {
  await mkdir('qa',{recursive:true})
  await page.goto(home)
  await selectDesert(page)
  await btn('Pause').click()
  await page.waitForTimeout(500)
  await snap('desktop')
  for(const width of [3840,1920,1440,1280,1180,1120,1024,1070,900]){
    await page.setViewportSize({width,height:width===900?650:850})
    await page.waitForTimeout(120)
    const result=await page.evaluate(()=>{
      const rect=sel=>document.querySelector(sel).getBoundingClientRect()
      const [brand,bar,tools,nav,settings]=['header .brand','.browseBar','.streamTools','#siteNav','.asi-tools'].map(rect)
      const row=[brand,bar,tools]
      const rail=document.querySelector('.categories')
      return {
        aligned:row.every(r=>Math.abs((r.top+r.bottom)/2-32)<1),
        clear:brand.right<bar.left&&bar.right<tools.left&&tools.right<=innerWidth&&nav.right<settings.left,
        footer:nav.top>innerHeight-90&&nav.bottom<=innerHeight&&nav.bottom>=innerHeight-8&&[...document.querySelectorAll('#siteNav a')].filter(a=>a.offsetWidth).length===5,
        extra:rail.scrollWidth-rail.clientWidth,
        arrows:document.querySelector('.scrollCategories').offsetWidth>0
      }
    })
    console.log(width,result)
    assert(result.aligned&&result.clear&&result.footer)
    assert(result.arrows)
  }
  await snap('narrow')
  await rail.hover()
  await page.mouse.wheel(0,600)
  await page.waitForFunction(()=>document.querySelector('.categories').scrollLeft>0)
  assert.equal(await btn('All').getAttribute('aria-pressed'),'true')
  await page.mouse.wheel(0,-600)
  await page.waitForFunction(()=>document.querySelector('.categories').scrollLeft===0)
  await btn('Scroll right').click()
  await page.waitForFunction(()=>document.querySelector('.categories').scrollLeft>0)
  await btn('All').focus()
  await page.keyboard.press('End')
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'AI & Futurism')
  await page.keyboard.press('Enter')
  await page.waitForFunction(()=>document.querySelectorAll('[data-slot]').length===4)
  await btn('Genre').hover()
  await link('Runtime').waitFor()
  await snap('menu')
  await link('Runtime').click()
  assert.equal(page.url(),home+'?by=runtime')
  await btn('Under 10 min').click()
  await btn('List').click()
  await page.getByRole('region',{name:'Film list'}).waitFor()
  const durations=await page.locator('article small').allTextContents()
  assert(durations.length>0&&durations.every(time=>Number(time.match(/(\d+):\d+$/)?.[1])<10))
  await snap('runtime')
  await btn('Back to stream').click()
  await btn('Runtime').focus()
  await page.keyboard.press('ArrowDown')
  await link('Genre').waitFor()
  await page.keyboard.press('Escape')
  await link('Genre').waitFor({state:'hidden'})
  await btn('Runtime').click()
  await link('Genre').click()
  assert.equal(page.url(),home)
  await btn('Genre').hover()
  await link('Runtime').waitFor()
  await rail.hover()
  await link('Runtime').waitFor({state:'hidden'})
  // Switching the menu must preserve the viewer's pause and the same stream.
  await btn('Resume').waitFor()
  await page.locator('[data-slot="0"] button').first().click()
  await btn('Play with YouTube').waitFor()
  await page.waitForTimeout(500)
  await snap('pinned')
  assert.deepEqual(errors,[])
  console.log('One-row header, bottom links, category wheel, scroll buttons, keyboard, grouping and duration filtering passed.')
} finally { await browser.close() }
