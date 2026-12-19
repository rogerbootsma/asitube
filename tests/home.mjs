import {previewOrigin, selectDesert} from './venue.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'
import sharp from 'sharp'

const live=process.argv.includes('--live')
const home=live?'https://asitube.com/':previewOrigin+'/'
const browser=await chromium.launch({channel:'chrome'})
const category='AI & Futurism'
const page=await browser.newPage({viewport:{width:1600,height:900}})
page.setDefaultTimeout(13000)
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.on('request',req=>{if(/youtube\.com|ytimg\.com/.test(req.url()))errors.push(req.url())})
const btn=name=>page.getByRole('button',{name,exact:true})
const link=name=>page.getByRole('link',{name,exact:true})
const lead=key=>page.locator('[data-slot][data-key="yt:'+key+'"]').waitFor()
const select=async key=>{
  await lead(key)
  await btn('Pause').click()
  await page.locator('[data-slot][data-key="yt:'+key+'"] button').first().click()
  await page.locator('[aria-label^="Film river"]').press('Enter')
  await btn('Load YouTube').waitFor()
  assert.equal(page.url(),home+'watch/yt/'+key+'/#drive-in')
}
try{
  await mkdir('qa',{recursive:true})
  await page.goto(home+'@ASITube/flow/')
  await btn(category).waitFor()
  assert.equal(page.url(),home)
  assert.equal(await btn('ASI Tube').count(),0)
  assert.equal(await link('ASITube home').getAttribute('href'),'/')
  await btn('Genre').click()
  assert.equal(await link('Genre').getAttribute('href'),'/')
  await page.keyboard.press('Escape')
  await selectDesert(page)
  for(const width of [900,1024,1181,1280,1366,1600]){
    await page.setViewportSize({width,height:900})
    await btn(category).scrollIntoViewIfNeeded()
    const clip=await btn(category).evaluate(el=>{
      const r=el.getBoundingClientRect(),rail=el.parentElement.getBoundingClientRect()
      return Math.max(0,Math.ceil(r.right-rail.right))
    })
    console.log('width',width,'clipped',clip)
    assert.equal(clip,0)
  }
  await btn(category).click()
  await lead('zvCGd6u0JoM')
  await page.waitForFunction(()=>document.querySelectorAll('[data-slot]').length===4)
  // The same set now wraps around the car, including cards behind the camera.
  const cards=await page.locator('[data-slot]').allTextContents()
  assert(await page.locator('[data-slot]:visible').count()>=1)
  assert(cards.every(s=>s.toLowerCase().includes('ai & futurism')&&s.toLowerCase().includes('asi tube')))
  await page.waitForTimeout(650)
  await sharp(await page.screenshot()).resize(1150).png().toFile('qa/'+(live?'live-':'')+'home.png')
  await select('zvCGd6u0JoM')
  assert.equal(await link('ASITube home').getAttribute('href'),'/')
  await link('ASITube home').click()
  await lead('zvCGd6u0JoM')
  assert.equal(page.url(),home)
  await page.goBack()
  await btn('Load YouTube').waitFor()
  await page.goBack()
  await lead('zvCGd6u0JoM')
  assert.equal(page.url(),home)
  await btn('Genre').click()
  await link('Runtime').click()
  assert.equal(page.url(),home+'?by=runtime')
  await link('ASITube home').click()
  await btn(category).waitFor()
  assert.equal(page.url(),home)
  await page.goto(home+'@ASITube/flow/#film-yt:v3jtZYGOrWw')
  await lead('v3jtZYGOrWw')
  assert.equal(page.url(),home)
  await page.setViewportSize({width:390,height:844})
  await page.goto(home+'watch/yt/0NdOPTZ0Yy4/#drive-in')
  await btn('Load YouTube').waitFor()
  await page.click('#back')
  assert.equal(page.url(),home)
  assert.match(await page.innerText('#meta'),/AI & FUTURISM/i)
  assert.equal(await page.locator('.brand').getAttribute('href'),'/')
  assert.deepEqual(errors,[])
  console.log('Home, old bookmarks, film restoration, category, credits and mobile passed at',home)
} finally {await browser.close()}
