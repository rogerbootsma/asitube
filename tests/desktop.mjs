import {selectDesert} from './venue.mjs'
import {browser,origin,errors,setup,sharp,assert} from './fixtures.mjs'
import {mkdir} from 'node:fs/promises'
await mkdir('qa',{recursive:true})
const {page,requests}=await setup(1600,900)
const btn=name=>page.getByRole('button',{name,exact:true})
const label=name=>page.getByLabel(name,{exact:true})
const snap=async name=>sharp(await page.screenshot()).resize(1150).png().toFile('qa/'+name+'.png')
const ready=()=>page.waitForFunction(()=>!document.body.innerText.includes('Preparing character')&&!document.body.innerText.includes('Preparing passengers'))
const packs=[]
page.on('response',r=>{if(r.url().endsWith('.asi'))packs.push(r.status())})
page.setDefaultTimeout(15000)
try{
  // The reactions below are the tiger's.
  await page.addInitScript(()=>sessionStorage.setItem('asi.actor','tiger'))
  await page.goto(origin+'/')
  await selectDesert(page)
  await ready()
  await btn('Pause').click()
  await snap('browse')
  await page.locator('[data-slot="0"] button').first().click()
  await page.locator('[aria-label^="Film river"]').press('Enter')
  await btn('Load YouTube').waitFor()
  await btn('Seats').click()
  const frog=btn('Tree frog')
  if(await frog.getAttribute('aria-pressed')!=='true')await frog.click()
  await btn('Hop').waitFor()
  await ready()
  assert(!/Character unavailable/.test(await page.innerText('body')))
  const seat=label('Your seat')
  for(const [place,id] of [['Front right','dog'],['Rear left','monkey'],['Rear right','gorilla']]){
    await label('Companion seat').selectOption(String(['Front right','Rear left','Rear right'].indexOf(place)+2))
    await label('Companion').selectOption(id)
    await ready()
    assert(!/Passenger unavailable/.test(await page.innerText('body')))
  }
  for(const [position,lens] of [['1','18'],['2','40'],['0','26']]){
    if(!await seat.isVisible())await btn('Seats').click()
    await seat.selectOption(position)
    await btn('View').click()
    await label('Focal length').fill(lens)
    assert.equal(await label('Focal length').inputValue(),lens)
  }
  await btn('View').click()
  await page.waitForTimeout(700)
  await snap('cast')
  assert.deepEqual(packs,[200])
  assert.deepEqual(requests,[])
  assert.equal(await page.locator('iframe').count(),0)
  await btn('Load YouTube').click()
  const film=page.frameLocator('.embed iframe').locator('iframe')
  await film.waitFor()
  const original=await film.elementHandle()
  await page.waitForSelector('.filmHalo[data-picture]')
  await page.mouse.move(10,10)
  await btn('Side Flow').click()
  await page.waitForTimeout(500)
  const box=await film.boundingBox()
  async function sample(bg){
    await film.evaluate((el,color)=>el.contentWindow.postMessage(color,'https://www.youtube.com'),bg)
    await page.waitForTimeout(400)
    const {info,data}=await sharp(await page.screenshot()).raw().toBuffer({resolveWithObject:true})
    return (dist=10,row=.5)=>{
      const i=(Math.round(box.y+box.height*row)*info.width+Math.round(box.x-dist))*info.channels
      return [...data.subarray(i,i+3)]
    }
  }
  const red=(await sample('#ff2200'))(),blue=(await sample('#0044ff'))(),black=(await sample('black'))(5)
  async function band(pos){
    const read=await sample('linear-gradient(black '+pos+'%, #00e4ff '+pos+'% '+(pos+18)+'%, black '+(pos+18)+'%)')
    return [5,42].map(d=>[.24,.76].map(row=>read(d,row)[2]-read(d,row)[0]))
  }
  const upper=await band(15),lower=await band(67)
  console.log({packs,red,blue,black,upper,lower})
  assert(black.every(c=>c<27))
  assert(red[0]>red[2]+40&&blue[2]>blue[0]+40)
  for(const [i,min] of [95,25].entries())assert(upper[i][0]-upper[i][1]>min&&lower[i][1]-lower[i][0]>min)
  await page.mouse.move(10,890)
  await btn('Settings').click()
  for(const [level,name] of [['0','Off'],['1','Subtle'],['2','Vivid']]){
    await label('Cinema Glow').fill(level)
    assert.equal(await label('Cinema Glow').getAttribute('aria-valuetext'),name)
  }
  await btn('Settings').click()
  await btn('Ask Tiger').click()
  await label('Authorized subtitles').setInputFiles({name:'reaction.srt',mimeType:'text/plain',buffer:Buffer.from('1\n00:00:00,000 --> 00:00:01,000\nWhere is the moon?')})
  await page.getByText(/There is a twist coming/).waitFor()
  await btn('Ask Tiger').click()
  await btn('Remove SRT').waitFor()
  await page.mouse.move(10,10)
  await btn('Side Flow').click()
  const pass=page.locator('.filmPass').first()
  await pass.waitFor({state:'attached'})
  const target=await pass.getAttribute('data-video')
  for(const action of ['Save for later','Play next']){
    const button=pass.locator('button[aria-label^="'+action+'"]')
    await button.evaluate(b=>b.click())
    assert.equal(await button.getAttribute('aria-pressed'),'true')
  }
  await page.mouse.move(10,10)
  await page.click('.skipFilm')
  await page.waitForURL('**/watch/yt/'+target.slice(3)+'/#drive-in')
  assert(await original.evaluate(el=>el.isConnected))
  assert.equal(await page.evaluate(()=>window.permissionRequests),0)
  await page.waitForSelector('.watch[data-film-playing]')
  await page.mouse.move(10,10)
  await page.click('.watchStrip .brand')
  assert.equal(await page.locator('iframe').count(),0)
  assert.deepEqual(errors,[])
  console.log('Desktop cast, camera, privacy, two-layer rim, SRT, queue, saves and player reuse passed')
}catch(e){
  console.log(errors,(await page.innerText('body')).slice(-850))
  await snap('failure')
  throw e
}finally{await browser.close()}
