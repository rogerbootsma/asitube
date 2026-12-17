// Explicit, opt-in integration smoke test. Uses a fresh, unsigned Chrome context.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const films=JSON.parse(await readFile('src/catalog.json'))
const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
try{
  const mobile=process.argv.includes('--mobile')
  const page=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile,isMobile:mobile})
  page.setDefaultTimeout(15000)
  const origin='http://127.0.0.1:4178',requests=[]
  const completed=[]
  page.on('requestfinished',req=>{if(!req.url().startsWith(origin))completed.push(req.sizes().then(s=>Math.max(0,s.responseBodySize),()=>0))})
  page.on('request',req=>{if(!req.url().startsWith(origin))requests.push(req.url())})
  page.on('console',m=>{if(m.text().includes('Content Security Policy'))console.log(m.text().slice(0,200))})
  page.on('pageerror',console.error)
  await page.goto(origin)
  if(!mobile)await page.click('#show')
  await page.click('#watch')
  assert.deepEqual(requests,[])
  await page.click('#allow')
  const host=page.frameLocator('#embed iframe')
  const player=host.locator('iframe')
  await player.waitFor()
  const original=await player.elementHandle()
  for (const [i,f] of films.entries()){
    if(i)await page.click('#next')
    const wrapper=page.frames().find(frame=>frame.url()===origin+'/player.html')
    const info=()=>wrapper.evaluate(()=>{const p=window.YT.get('target');return [p.getVideoData()?.video_id,p.getPlayerState(),p.getCurrentTime()]})
    await wrapper.waitForFunction(id=>window.YT.get('target')?.getVideoData?.()?.video_id===id,f.id)
    if(i===0)await player.click()
    await wrapper.waitForFunction(()=>window.YT.get('target').getCurrentTime()>0.35)
    if(!mobile)await page.waitForSelector('.filmHalo[data-picture]')
    console.log(await info())
    assert(await original.evaluate(el=>el.isConnected))
  }
  console.log('External requests after consent',requests.length,'completed body bytes',(await Promise.all(completed)).reduce((a,b)=>a+b,0))
  await page.click('#back')
  assert.equal(await page.locator('iframe').count(),0)
} catch(e){
  const page=b.contexts()[0].pages()[0]
  for(const frame of page.frames()) console.log(frame.url().split('?')[0],(await frame.locator('body').innerText({timeout:1500}).catch(()=>'' )).slice(0,240))
  throw e
} finally {await b.close()}
