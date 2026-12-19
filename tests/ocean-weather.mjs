import {browser,origin,errors,setup,assert,readFile,sharp} from './fixtures.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
assert.equal(new URL(origin).hostname,'127.0.0.1')
const presets=['lagoon','glass','noon','wind','storm','gale','mist','sunset','night']
const {page,requests}=await setup(1366,768,{deviceScaleFactor:0.75})
const directory='qa/weather'
await mkdir(directory,{recursive:true})
const moduleText=await readFile('dist/ocean.js','utf8')
// Only the instrumented copy in this browser test exposes a readout.
const instrumented=moduleText.replace(/export\{(\w+) as mountOcean\}/,'export function mountOcean(...args){return window.__water=$1(...args)}')
assert.notEqual(instrumented,moduleText)
await page.route('**/ocean.js*',r=>r.fulfill({contentType:'text/javascript',body:instrumented}))
await page.addInitScript(()=>{window.testInitialState=2})
page.on('console',m=>{if(/Open Sea unavailable|shader error/i.test(m.text()))console.log(m.text().slice(0,440))})
page.setDefaultTimeout(50000)
const btn=name=>page.getByRole('button',{name,exact:true})
const get=()=>page.evaluate(()=>window.__water.inspect())
const set=p=>page.evaluate(p=>window.__water.set(p),p)
const shot=name=>page.screenshot({path:directory+'/'+name+'.jpg',type:'jpeg',quality:92})
const wait=async approach=>page.waitForFunction(a=>window.__water.inspect().approach===a,approach)
const distances=({boats})=>boats.slice(1).map(b=>Math.hypot(b[0]-boats[0][0],b[2]-boats[0][2]))
const results=[]
try{
  await page.goto(origin+'/watch/yt/o8ntbC9vnKM/?sea#drive-in')
  await page.locator('canvas[data-riders="tiger,dog"]').waitFor()
  assert.deepEqual(requests,[])
  assert.equal((await get()).approach,0)
  await btn('Load YouTube').click()
  await page.frameLocator('.embed iframe').locator('iframe').waitFor()
  const provider=page.frames().find(frame=>frame.url()===origin+'/player.html')
  await provider.waitForFunction(()=>window.provider?.id==='o8ntbC9vnKM')
  const state=s=>provider.evaluate(s=>window.provider.state=s,s)
  await page.waitForTimeout(500)
  assert.equal((await get()).approach,0)
  await shot('before')
  await state(1)
  await page.waitForFunction(()=>window.__water.inspect().approach>.15 && window.__water.inspect().approach<.93)
  await shot('gathering')
  await wait(1)
  await state(2)
  await page.waitForTimeout(450)
  assert.equal((await get()).approach,1)
  await shot('together')
  console.log('PASS consent, playing, staggered approach, pause hold')
  await state(0)
  await wait(0)
  await page.mouse.move(20,20)
  await btn('Return to stream').click()
  await btn('Hide films').click()
  await set({animals:['tiger','dog','monkey','gorilla','frog']})
  await page.locator('canvas[data-riders="tiger,dog,monkey,gorilla,frog"]').waitFor()
  for(const preset of presets){
    await set({preset,watching:false,reduced:true,gathered:false,controls:false})
    await shot(preset+'-before')
    const before=distances(await get())
    await set({watching:true,reduced:false,gathered:true})
    const data=await page.evaluate(async()=>{
      const read=()=>window.__water.inspect()
      let min=100,n=0,worst=0
      while(true){
        const {boats,approach}=read()
        if(boats.length!==5||!boats.flat().every(Number.isFinite))throw Error('Missing float')
        for(let i=0;i<5;i++){
          worst=Math.max(worst,Math.abs(boats[i][6]))
          for(let j=0;j<i;j++){
            min=Math.min(min,Math.hypot(boats[i][0]-boats[j][0],boats[i][2]-boats[j][2]))
          }
        }
        n++
        if(approach===1)break
        await new Promise(resolve=>requestAnimationFrame(resolve))
      }
      return {min,n,worst}
    })
    await shot(preset)
    const snapshot=await get()
    const after=distances(snapshot)
    data.sight=snapshot.sight
    assert(data.sight.every(n=>n>.975), JSON.stringify(data.sight))
    console.log(preset,data.n,data.min.toFixed(3),before.map(d=>d.toFixed(2)),after.map(d=>d.toFixed(2)))
    results.push({preset,...data,before,after})
    await writeFile(directory+'/motion.json',JSON.stringify(results,null,2))
    assert(data.min>=1.92 && data.n>2)
    assert(after.every((d,i)=>d<before[i]))
  }
  await set({reduced:true,gathered:false})
  const stopped=await get()
  await page.waitForTimeout(300)
  assert.equal((await get()).time,stopped.time)
  await set({eco:true,gathered:true})
  assert.equal((await get()).approach,1)
  await shot('eco')
  assert.deepEqual(errors,[])
  console.log('PASS all nine, ECO and still mode')
}finally{
  await browser.close()
  if(results.length===9){
    const panels=await Promise.all(presets.map(async(p,i)=>({input:await sharp(directory+'/'+p+'.jpg').resize(432).toBuffer(),top:Math.floor(i/3)*244,left:(i%3)*433})))
    await sharp({create:{width:1298,height:731,channels:3,background:'#040810'}}).composite(panels).jpeg({quality:92}).toFile(directory+'/all.jpg')
  }
}
