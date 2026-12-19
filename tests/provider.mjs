import {previewOrigin} from './venue.mjs'
// Explicit, opt-in integration smoke test. Uses a fresh, unsigned Chrome context.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const films=JSON.parse(await readFile('src/catalog.json'))
const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
try{
  const mobile=process.argv.includes('--mobile')
  const direct=process.argv.includes('--thumbnail')&&!mobile
  const page=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile,isMobile:mobile})
  page.setDefaultTimeout(15000)
  const origin=process.argv.includes('--live')?'https://asitube.com':previewOrigin,requests=[]
  const completed=[],assets=[]
  page.on('response',r=>{if(r.url().endsWith('.asi'))assets.push(r.status())})
  page.on('requestfinished',req=>{if(!req.url().startsWith(origin+'/')&&!req.url().startsWith('https://asitube-assets.pages.dev/'))completed.push(req.sizes().then(s=>Math.max(0,s.responseBodySize),()=>0))})
  page.on('request',req=>{if(!req.url().startsWith(origin+'/')&&!req.url().startsWith('https://asitube-assets.pages.dev/'))requests.push(req.url())})
  page.on('console',m=>{if(m.text().includes('Content Security Policy'))console.log(m.text().slice(0,200))})
  page.on('pageerror',console.error)
  await page.goto(origin)
  const btn=name=>page.getByRole('button',{name,exact:true})
  const lite=mobile||await page.locator('#watch').isVisible()
  if(!lite){
    await page.waitForSelector('.oceanHost canvas[data-riders*="tiger"]')
    await btn('Pause').click()
    await page.locator('[data-slot="0"] button').first().click()
    if(!direct)await page.locator('[aria-label^="Film river"]').press('Enter')
  } else await page.click('#watch')
  assert.deepEqual(requests,[])
  assert.deepEqual(assets,mobile?[]:[200])
  console.log('Initial page transfer bytes, excluding Cloudflare',await page.evaluate(()=>[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].filter(e=>!e.name.endsWith('.asi')).reduce((n,e)=>n+e.transferSize,0)))
  await btn(direct?'Play with YouTube':'Load YouTube').click()
  const host=page.frameLocator(lite?'#embed iframe':'.embed iframe')
  const player=host.locator('iframe')
  await player.waitFor()
  const original=await player.elementHandle()
  for (const [i,f] of films.slice(0,5).entries()){
    if(i){
      await page.mouse.move(10,10)
      await page.click(lite?'#next':'.skipFilm')
    }
    if(lite&&i===4)await page.locator('#notice').waitFor({state:'hidden'})
    const wrapper=page.frames().find(frame=>frame.url()===origin+'/player.html')
    const info=()=>wrapper.evaluate(()=>{const p=window.YT.get('target');return [p.getVideoData()?.video_id,p.getPlayerState(),p.getCurrentTime()]})
    await wrapper.waitForFunction(id=>window.YT.get('target')?.getVideoData?.()?.video_id===id,f.id)
    if(i===0&&!direct)await player.click()
    const result=await Promise.race([
      wrapper.waitForFunction(id=>window.YT.get('target').getVideoData()?.video_id===id&&window.YT.get('target').getCurrentTime()>0.35,f.id).then(()=>'played'),
      page.locator(lite?'#notice':'.filmLabel [role=alert]').filter({hasText:'Playback unavailable'}).waitFor().then(()=>'unavailable')
    ])
    if(result==='unavailable'){
      console.log(f.id,'provider unavailable')
      assert.equal(f.id,'3lngdvppVDY')
      assert(await original.evaluate(el=>el.isConnected))
      continue
    }
    if(!mobile)await page.waitForSelector('.filmHalo[data-picture]')
    console.log(await info())
    assert(await original.evaluate(el=>el.isConnected))
  }
  console.log('External requests after consent',requests.length,'completed body bytes',(await Promise.all(completed)).reduce((a,b)=>a+b,0))
  await page.mouse.move(10,10)
  await page.click(lite?'#back':'.watchStrip .brand')
  assert.equal(await page.locator('iframe').count(),0)
} catch(e){
  const page=b.contexts()[0].pages()[0]
  for(const frame of page.frames()) console.log(frame.url().split('?')[0],(await frame.locator('body').innerText({timeout:1500}).catch(()=>'' )).slice(0,240))
  throw e
} finally {await b.close()}
