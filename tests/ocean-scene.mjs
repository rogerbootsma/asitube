import {browser,origin,errors,setup,assert,readFile} from './fixtures.mjs'
import {mkdir} from 'node:fs/promises'

// Place, island, time and weather: in the Sea menu, during a film, after a reload, and when the island can't be fetched.
assert.equal(new URL(origin).hostname,'127.0.0.1')
const dir='qa/ocean-scene'
await mkdir(dir,{recursive:true})
const source=await readFile('dist/ocean.js','utf8')
const body=source.replace(/export\{(\w+) as mountOcean\}/,'export function mountOcean(...args){return window.__water=$1(...args)}')
assert.notEqual(body,source)
const {page}=await setup(1366,768)
page.setDefaultTimeout(60000)
await page.route('**/ocean.js*',r=>r.fulfill({contentType:'text/javascript',body}))
const loaded=[]
const versions=new Set()
page.on('request',r=>{
  const u=new URL(r.url())
  if(/^\/(flow|ocean|island|skies|night|sound)\.js$/.test(u.pathname))versions.add(u.searchParams.get('v'))
})
page.on('request',r=>{const m=new URL(r.url()).pathname.match(/^\/(ocean|island|skies|night|sound)\.js$/);if(m)loaded.push(m[1])})
const btn=name=>page.getByRole('button',{name,exact:true})
const group=(name,choice)=>page.getByRole('group',{name,exact:true}).getByRole('button',{name:choice,exact:true})
const now=()=>page.evaluate(()=>window.__water.inspect().scene)
const is=async want=>{
  await page.waitForFunction(w=>{const s=window.__water?.inspect().scene;return s&&Object.entries(w).every(([k,v])=>s[k]===v)},want)
  const state=await now()
  for(const [k,v] of Object.entries(want))assert.equal(state[k],v,k+' '+JSON.stringify(state))
}
const open=async url=>{await page.goto(origin+url);await page.locator('canvas[data-riders="tiger,dog"]').waitFor()}
const shot=name=>page.screenshot({path:dir+'/'+name+'.jpg',type:'jpeg',quality:92})
try{
  await page.goto(origin+'/')
  await page.locator('.asi-cinema').waitFor()
  await page.waitForTimeout(1500)
  assert.deepEqual(loaded,[],'the opening page fetches nothing of the sea')
  await open('/?sea')
  await is({place:'shallow',island:true,shown:true,time:'day',preset:'lagoon'})
  assert(!loaded.includes('night')&&!loaded.includes('sound'))
  await btn('Sea conditions').click()
  await group('Where','On the beach').click()
  await is({place:'beach',shown:true})
  assert.equal(await group('Island','On').getAttribute('aria-pressed'),'true')
  // No beach without an island: everybody goes into the shallow water.
  await group('Island','Off').click()
  await is({place:'shallow',island:false,shown:false})
  await group('Where','In deep water').click()
  await is({place:'deep',island:false})
  await group('Where','On the beach').click()
  await is({place:'beach',island:false,shown:true})
  await group('Where','In deep water').click()
  await is({place:'deep',island:false,shown:false})
  await group('Time','Night').click()
  await is({time:'night'})
  await page.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>/\/night\.js/.test(e.name)))
  const weather=page.getByLabel('Ocean setting',{exact:true})
  assert.equal(await weather.locator('option').count(),13)
  await weather.selectOption('snow')
  await is({preset:'snow',time:'night',place:'deep'})
  await group('Time','Midday').click()
  await weather.selectOption('aurora')
  await is({preset:'aurora',time:'night'})
  await page.reload()
  await page.locator('canvas[data-riders="tiger,dog"]').waitFor()
  await is({preset:'aurora',time:'night',place:'deep',island:false})
  assert(!loaded.includes('sound'),'sound is only fetched when somebody switches it on')
  await btn('Sound off').click()
  await btn('Sound on').waitFor()
  await page.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>/\/sound\.js/.test(e.name)))
  await btn('Sound on').click()
  await btn('Sound off').waitFor()
  console.log('PASS place, island, time, weather, combinations and reload')

  await page.evaluate(()=>{sessionStorage.setItem('asi:seaPreset','lagoon');sessionStorage.setItem('asi:seaScene','{"place":"nowhere","island":"x","time":"constructor"}')})
  await open('/watch/yt/o8ntbC9vnKM/?sea#drive-in')
  await is({place:'shallow',island:true,time:'day'})
  await btn('Load YouTube').click()
  await page.frameLocator('.embed iframe').locator('iframe').waitFor()
  const film=await page.locator('.embed iframe').elementHandle(),canvas=await page.locator('.oceanHost canvas').elementHandle()
  await page.mouse.move(20,18)
  await btn('Venue').click()
  const where=page.getByLabel('Where you float or sit'),time=page.getByLabel('Time of day'),island=page.getByRole('switch',{name:'Island'})
  for(const place of ['beach','shallow','deep']){
    await where.selectOption(place)
    await is({place})
    if(place!=='beach'){
      await island.click();await is({shown:false})
      await island.click();await is({shown:true})
    }
  }
  await where.selectOption('beach')
  await island.click()
  await is({place:'shallow',shown:false})
  await time.selectOption('sunset')
  await is({time:'sunset'})
  assert(await film.evaluate(e=>e.isConnected)&&await canvas.evaluate(e=>e.isConnected))
  await time.selectOption('day')
  await btn('Venue').click()
  await page.waitForFunction(()=>window.__water.inspect().approach===1&&window.__water.inspect().calmMix>.98)
  for(const [place,isle] of [['beach',true],['shallow',true],['shallow',false],['deep',true],['deep',false]]){
    await page.evaluate(s=>window.__water.set(s),{place,island:isle})
    await is({place,shown:isle})
    await page.waitForTimeout(process.env.ASITUBE_SLOW?14000:2500)
    await shot('film-'+place+(isle?'':'-open'))
  }
  console.log('PASS every place during a film, same player, same canvas')

  await page.route('**/island.js*',r=>r.abort())
  await page.evaluate(()=>sessionStorage.setItem('asi:seaScene','{"place":"beach","island":true,"time":"day"}'))
  await open('/?sea')
  await is({landMissing:true,place:'shallow',shown:false})
  const tries=loaded.filter(n=>n==='island').length
  await page.waitForTimeout(1500)
  assert.equal(loaded.filter(n=>n==='island').length,tries,'no endless attempts')
  await btn('Sea conditions').click()
  await page.getByText('The island couldn’t load. Switch it on to try again.',{exact:true}).waitFor()
  assert.equal(await group('Island','Off').getAttribute('aria-pressed'),'true')
  await page.unroute('**/island.js*')
  const retry=page.waitForRequest(r=>{
    const url=new URL(r.url())
    return url.pathname==='/island.js'&&url.searchParams.has('retry')
  })
  await group('Island','On').click()
  await retry
  await is({landMissing:false,place:'shallow',shown:true})
  await page.waitForFunction(()=>window.__water.inspect().land>0)
  assert.equal(versions.size,1,'Sea modules and retry use the same release as flow.js')
  assert.match([...versions][0],/^[a-f0-9]{16}$/)
  assert.deepEqual(errors,[])
  console.log('PASS missing island: the sea stays, everyone floats, and the next request can recover')
}catch(error){
  if(!page.isClosed())await shot('error')
  console.log(errors)
  throw error
}finally{await browser.close()}
