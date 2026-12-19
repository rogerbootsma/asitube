import {selectDesert} from './venue.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'
import sharp from 'sharp'

const {outputFiles} = await build({entryPoints:['desktop/cinema/quality.ts'],format:'esm',write:false})
const {flybyBudget} = await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const sample = flybyBudget()
function run(n,ms,active=true,enabled=true){
  let paused
  for(let i=0;i<n;i++) paused=sample(ms,active,enabled)
  return paused
}
assert.equal(run(300,1000/30),false)
assert.equal(run(1,350),false)
assert.equal(run(120,16),false)
assert.equal(run(400,60,false),false)
assert.equal(run(500,60,true,false),false)
assert.equal(run(39,50),false)
assert.equal(run(1,50),true)
assert.equal(run(790,20,false),true)
assert.equal(run(400,25),true)
assert.equal(run(749,20),true)
assert.equal(run(1,20),false)
assert.equal(run(40,50),true)
assert.equal(run(750,20),true)
assert.equal(run(750,20),false)
assert.equal(run(40,50),true)
assert.equal(run(1,50,true,false),false)
console.log('Frame windows, isolated stalls, 30 fps displays, hidden tabs, manual overrides and 15/30s recovery passed.')

// Change the timestamps in one isolated test page only. No timing controls in production.
const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage({viewport:{width:1440,height:840}})
page.setDefaultTimeout(45000)
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
await page.addInitScript(()=>{
  const request=window.requestAnimationFrame.bind(window)
  let last=-1,clock=0
  window.testInterval=16
  window.requestAnimationFrame=callback=>request(now=>{
    if(now!==last){
      clock+=window.testInterval
      last=now
    }
    callback(clock)
  })
})
const settings=page.getByRole('button',{name:'Settings',exact:true})
const sky=page.getByRole('switch',{name:'Planets and suns'})
const paused=page.locator('.skyStatus')
const speed=ms=>page.evaluate(ms=>window.testInterval=ms,ms)
try{
  await mkdir('qa',{recursive:true})
  await page.goto('http://127.0.0.1:'+Number(process.argv[2]||process.env.ASITUBE_PREVIEW_PORT||4179)+'/')
  await selectDesert(page)
  const car=page.locator('canvas[data-cabin=eldorado]')
  await car.waitFor()
  const original=await car.elementHandle()
  await settings.click()
  assert.equal(await sky.getAttribute('aria-checked'),'true')
  assert.equal(await paused.count(),0)
  await speed(50)
  await paused.waitFor()
  assert.match(await sky.innerText(),/Paused/)
  assert.equal(await page.evaluate(()=>localStorage.getItem('asi:flybys')),null)
  await sharp(await page.screenshot()).resize(1100).png().toFile('qa/sky-auto-paused.png')
  await speed(20)
  await paused.waitFor({state:'detached'})
  assert.equal(await sky.getAttribute('aria-checked'),'true')
  await speed(50)
  await paused.waitFor()
  await sky.click()
  await paused.waitFor({state:'detached'})
  assert.equal(await sky.getAttribute('aria-checked'),'false')
  assert.equal(await page.evaluate(()=>localStorage.getItem('asi:flybys')),'off')
  await page.getByLabel('Graphics quality').selectOption('HIGH')
  await sky.click()
  await page.evaluate(()=>new Promise(resolve=>{
    let n=80
    const step=()=>--n?requestAnimationFrame(step):resolve()
    requestAnimationFrame(step)
  }))
  assert.equal(await paused.count(),0)
  assert.equal(await sky.getAttribute('aria-checked'),'true')
  assert(await original.evaluate(el=>el.isConnected))
  assert.deepEqual(errors,[])
  console.log('Chrome passed simulated 20 fps, recovery at 50 fps, persistent manual switch, HIGH override, same canvas.')
}finally{await browser.close()}
