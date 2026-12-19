import {previewOrigin, selectDesert} from './venue.mjs'
import {chromium} from 'playwright-core'
import {readFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {checkThumbnail} from '../thumbnails.mjs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const live=process.argv.includes('--live')
const site=live?'https://asitube.com':previewOrigin
const films=JSON.parse(await readFile('src/catalog.json'))
const browser=await chromium.launch({channel:'chrome'})
const bad=[]
await mkdir('qa',{recursive:true})
try{
  const page=await browser.newPage({viewport:{width:1920,height:950}})
  const btn=name=>page.getByRole('button',{name,exact:true})
  const snap=async label=>sharp(await page.screenshot()).resize(1260).png().toFile('qa/'+(live?'live-':'')+label+'.png')
  page.setDefaultTimeout(15000)
  page.on('pageerror',e=>bad.push(e.message))
  page.on('response',r=>{if(r.status()>=400)bad.push(r.url())})
  await page.route('**/*',r=>{
    const url=new URL(r.request().url())
    if(url.origin===site||url.origin==='https://asitube-assets.pages.dev')return r.continue()
    bad.push(url.host)
    return r.abort()
  })
  const pending=[...films],distinct=new Set()
  async function checkFiles(){
    while(pending.length){
      const f=pending.shift()
      for(const size of ['','-large']){
        const path='/thumbnails/'+f.id+size+'.jpg'
        const res=await page.request.get(site+path)
        assert.equal(res.status(),200,path)
        const jpg=await res.body()
        const width=checkThumbnail(jpg)
        assert(width>=320)
        if(!size)distinct.add(createHash('sha256').update(jpg).digest('hex'))
        await res.dispose()
      }
    }
  }
  await Promise.all(Array.from({length:4},checkFiles))
  assert.equal(distinct.size,films.length)
  console.log(site,distinct.size,'unique card images, all full-size posters available')
  await page.goto(site+'/')
  await selectDesert(page)
  await btn('Sci-Fi').click()
  // REMNANT starts behind the car. Look back to inspect its real thumbnail.
  const cabin=page.locator('canvas[data-cabin=eldorado]')
  await cabin.press('End')
  await page.waitForSelector('[data-slot][data-key="yt:EglFyAtzmv4"]')
  await btn('Pause').click()
  const cards=page.locator('[data-slot]')
  const matching=await cards.evaluateAll(els=>els.map(card=>getComputedStyle(card.querySelector('button')).backgroundImage.includes('/thumbnails/'+card.dataset.key.slice(3)+'.jpg')))
  assert(matching.length>=8&&matching.every(Boolean))
  await page.waitForTimeout(600)
  await snap('sci-fi')
  await page.locator('[data-slot][data-key="yt:EglFyAtzmv4"] button').first().evaluate(b=>b.click())
  await cabin.press('Home')
  const selected=page.locator('[aria-label="Selected film"]')
  await selected.waitFor()
  await page.waitForTimeout(650)
  assert((await selected.evaluate(el=>getComputedStyle(el.querySelector('button[aria-describedby=playNotice]').parentElement,'::before').backgroundImage)).includes('/thumbnails/EglFyAtzmv4-large.jpg'))
  await snap('remnant')
  await page.locator('[aria-label^="Film river"]').press('Enter')
  await btn('Load YouTube').waitFor()
  assert((await page.locator('.asi-screen').evaluate(el=>getComputedStyle(el,'::before').backgroundImage)).includes('EglFyAtzmv4-large.jpg'))
  const passes=await page.locator('[data-pass]').evaluateAll(els=>els.map(el=>getComputedStyle(el.querySelector('.sidePick')).backgroundImage.includes('/thumbnails/'+el.dataset.video.slice(3)+'.jpg')))
  assert(passes.length>=4&&passes.every(Boolean))
  assert.equal(await page.locator('iframe').count(),0)
  await page.setViewportSize({width:390,height:844})
  await page.goto(site+'/')
  await page.waitForSelector('#list img')
  assert.deepEqual(await page.locator('#list img').evaluateAll(imgs=>imgs.map(img=>img.getAttribute('src'))),films.map(f=>'/thumbnails/'+f.id+'.jpg'))
  await page.locator('#list img').first().evaluate(i=>i.decode())
  await page.screenshot({path:'qa/'+(live?'live-':'')+'thumb-mobile.png'})
  assert.deepEqual(bad,[])
  console.log('Correct IDs on Sci-Fi cards, REMNANT selection, watch poster, side streams and mobile grid. No requests to YouTube.')
}finally{await browser.close()}
