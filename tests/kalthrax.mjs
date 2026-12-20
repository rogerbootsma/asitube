import {browser,films,origin,errors,setup,assert} from './fixtures.mjs'

const series=films.filter(f=>f.channel==='UCS0BttTDQLaBeF9fa8y3gQA')
const ids=['yKeJfKn0AWs','C9fOAFTXx6M','EVHVbVcZeqc','CZPBsx5LeEY','0eQBBdO_jZg','KsH3RwqOQxk','vDjgvhDNpys','Gs9PKh-s-WU','rDcOHnGp5X8']
try {
  assert.deepEqual(series.map(f=>f.id),ids)
  const {page,requests}=await setup(1600,900)
  page.setDefaultTimeout(15000)
  await page.goto(origin+'/')
  const btn=name=>page.getByRole('button',{name,exact:true})
  const list=page.locator('[aria-label="Film list"] article')
  for(const genre of ['All','Fantasy']){
    if(genre==='Fantasy')await btn(genre).click()
    await btn('List').click()
    const episodes=list.filter({hasText:'legend of kalthrax live action'})
    assert.deepEqual(await episodes.locator('strong').allTextContents(),series.map(f=>f.title))
    assert.deepEqual(await episodes.locator('img').evaluateAll(imgs=>imgs.map(img=>img.getAttribute('src'))),ids.map(id=>'/thumbnails/'+id+'.jpg'))
    if(genre==='All')await btn('Back to stream').click()
    else await episodes.first().locator('button').first().click()
  }
  await btn('Load YouTube').waitFor()
  assert.deepEqual(requests,[])
  await btn('Load YouTube').click()
  await page.frameLocator('.embed iframe').locator('iframe').waitFor()
  const host=page.frames().find(frame=>frame.url()===origin+'/player.html')
  for(const [i,f] of series.entries()){
    if(i){
      await page.mouse.move(10,10)
      await page.locator('.skipFilm').click()
    }
    await host.waitForFunction(id=>window.provider.id===id,f.id)
    await page.waitForSelector('.watch[data-film-playing]')
    assert.equal(new URL(page.url()).pathname,'/watch/yt/'+f.id+'/')
    assert.equal(await page.locator('.watchStrip h1').textContent(),f.title)
    assert.equal(await page.locator('.watchStrip .original').getAttribute('href'),'https://www.youtube.com/watch?v='+f.id)
  }
  assert.deepEqual(errors,[])
  console.log('PASS Kalthrax 1–9, credits, artwork, consent, original links and same-player Next')
} finally { await browser.close() }
