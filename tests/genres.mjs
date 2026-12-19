import {browser,origin,errors,setup,sharp,assert,films} from './fixtures.mjs'
import {mkdir} from 'node:fs/promises'
try {
  const {page,requests}=await setup(1600,900)
  const btn=name=>page.getByRole('button',{name,exact:true})
  const active=async(...names)=>{
    assert.deepEqual((await page.locator('.categories [aria-pressed=true]').allTextContents()).sort(),names.sort())
    assert.equal(await btn('All').getAttribute('aria-pressed'),String(names.length===0))
  }
  async function checkList(expected){
    await btn('List').click()
    const ids=await page.locator('[aria-label="Film list"] article img').evaluateAll(imgs=>imgs.map(img=>img.src.split('/').pop().slice(0,-4)))
    assert.equal(ids.length,expected.length)
    assert.deepEqual(new Set(ids),new Set(expected.map(f=>f.id)))
    await btn('Back to stream').click()
    return ids
  }
  const group=async(from,to)=>{
    await btn(from).hover()
    await page.getByRole('link',{name:to,exact:true}).click()
  }
  const genres=(...names)=>films.filter(f=>names.includes(f.theme))
  await page.goto(origin+'/')
  await page.waitForSelector('.oceanHost canvas[data-riders*="tiger"]')
  await btn('Pause').click()
  await active()
  await btn('Drama').click()
  await btn('Thriller').click()
  await active('Drama','Thriller')
  const color=name=>btn(name).evaluate(el=>getComputedStyle(el).backgroundColor)
  await page.mouse.move(800,820)
  await page.waitForTimeout(380)
  assert.equal(await color('Drama'),await color('Thriller'))
  assert.notEqual(await color('Drama'),await color('Fantasy'))
  await mkdir('qa',{recursive:true})
  await sharp(await page.screenshot()).resize(1260).png().toFile('qa/genres.png')
  const ids=await checkList(genres('Drama','Thriller'))
  const genre=id=>films.find(f=>f.id===id).theme
  assert(ids.every((id,i)=>genre(id)===(i%2?'Thriller':'Drama')))
  const stream=await page.locator('[data-slot]').evaluateAll(nodes=>nodes.map(el=>el.dataset.key.slice(3)))
  assert.deepEqual(stream,ids.slice(0,12))
  assert.deepEqual(requests,[])
  await page.locator('[data-slot="0"] button').first().evaluate(b=>b.click())
  await btn('Play with YouTube').click()
  await page.frameLocator('.embed iframe').locator('iframe').waitFor()
  const provider=page.frames().find(frame=>frame.url()===origin+'/player.html')
  await provider.waitForFunction(()=>window.provider?.playRequests===1)
  for(const [i,id] of ids.slice(0,4).entries()){
    if(i) {
      await page.mouse.move(10,10)
      await page.locator('.skipFilm').click()
    }
    await provider.waitForFunction(id=>window.provider.id===id,id)
    await page.waitForSelector('.watch[data-film-playing]')
    assert(page.url().includes(id))
  }
  await page.mouse.move(10,10)
  await page.locator('.watchStrip .brand').click()
  await active('Drama','Thriller')
  await btn('Drama').click()
  await active('Thriller')
  await checkList(genres('Thriller'))
  await btn('Thriller').press('Space')
  await active()
  await checkList(films)
  await btn('Sci-Fi').click()
  await btn('AI & Futurism').click()
  await btn('Scroll right').click()
  await active('Sci-Fi','AI & Futurism')
  await checkList(genres('Sci-Fi','AI & Futurism'))
  await group('Genre','Runtime')
  await active()
  await btn('Under 10 min').click()
  await btn('20+ min').click()
  await active('Under 10 min','20+ min')
  await checkList(films.filter(f=>parseInt(f.time)<10||parseInt(f.time)>=20))
  await group('Runtime','Genre')
  await active('Sci-Fi','AI & Futurism')
  await btn('All').click()
  await active()
  await checkList(films)
  assert.deepEqual(errors,[])
  console.log('Passed mixed flow and list,',ids.length,'alternating Drama/Thriller films, Next, Home, toggle, keyboard, unequal groups, runtime, All.')
} finally {await browser.close()}
