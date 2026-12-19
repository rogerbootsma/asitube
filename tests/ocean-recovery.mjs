import {browser,origin,errors,setup,assert} from './fixtures.mjs'
import {mkdir} from 'node:fs/promises'
assert.equal(new URL(origin).hostname,'127.0.0.1')
const dir='qa/ocean-recovery'
await mkdir(dir,{recursive:true})
const {page,requests}=await setup(1280,720)
page.setDefaultTimeout(40000)
const btn=name=>page.getByRole('button',{name,exact:true})
const attempts=[]
await page.route('**/*.asi',r=>{
  attempts.push(Date.now())
  if(attempts.length===1)return r.fulfill({status:200,body:'invalid bytes'})
  return r.continue()
})
try{
  await page.goto(origin+'/?sea')
  await page.waitForFunction(()=>window.performance.getEntriesByType('resource').some(e=>e.name.endsWith('.asi')))
  await btn('Retry friends').waitFor()
  const old=await page.locator('.oceanHost canvas').elementHandle()
  assert.equal(attempts.length,1)
  await page.screenshot({path:dir+'/after.jpg'})
  await btn('Retry friends').click()
  await page.locator('canvas[data-riders="tiger,dog"]').waitFor()
  assert.equal(attempts.length,2)
  assert(await old.evaluate(el=>el.isConnected))
  assert.equal(await btn('Retry friends').count(),0)
  await btn('Friends').click()
  await btn('Tree frog').click()
  await page.locator('canvas[data-riders="tiger,dog,frog"]').waitFor()
  assert.equal(attempts.length,2)
  await page.screenshot({path:dir+'/recovered.jpg'})
  assert.deepEqual(errors,[])
  console.log('PASS invalid package rejected, sea retained, explicit retry, restored cast on original canvas')
  assert.deepEqual(requests,[])
} finally { await browser.close() }
