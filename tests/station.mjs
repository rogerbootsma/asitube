import {chromium} from 'playwright-core'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const target=process.argv[2]
const base='http://127.0.0.1:4220'
const manifest=JSON.parse(readFileSync('desktop/station-manifest.json'))
if(!target){await import('./station-projection.mjs');await import('./station-lifecycle.mjs')}
else{
  assert.equal(process.env.ASITUBE_CLASSIC_CAPPED,'1')
  console.log('Launching'); const browser=await chromium.launch({channel:'chrome'})
  try{
    console.log('Browser ready');const page=await browser.newPage({viewport:{width:960,height:660}})
    const errors=[],requests=[]
    page.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack).slice(0,480))})
    page.on('console',m=>{if(['log','error'].includes(m.type()))console.log(m.text().slice(0,400))})
    page.on('request',req=>requests.push(req.url().replace(base,'')))
    page.on('response',res=>{if(res.status()>=400)console.log(res.status(),res.url())})
    page.setDefaultTimeout(28000)
    if(target==='fade')await (await import('./station-fade.mjs')).testFade(page)
    if(['journey','lite','fixtures','matrix','edges','comments'].includes(target))await (await import('./station-host.mjs')).testHost(page,target,requests)
    if(target==='station'){
      await page.addInitScript(()=>{Object.defineProperty(navigator,'hardwareConcurrency',{value:16});Object.defineProperty(navigator,'deviceMemory',{value:8})})
      await page.goto(base+'/station/',{waitUntil:'domcontentloaded'})
      await page.locator('.stationHost').waitFor({timeout:5000})
      console.log(await page.locator('.stationHost').innerText())
      await page.screenshot({path:'qa/loading.png',timeout:4500}).catch(()=>{})
      await page.waitForSelector('.stationHost:is([data-room=ready],[data-room=failed])',{timeout:38500})
      console.log(await page.locator('.stationHost').innerText(),requests.length)
      await page.screenshot({path:'qa/real.png'})
    }
    if(['probe','tour','visit','seat','night','orbit','cast'].includes(target)){
      await page.exposeFunction('saveShot',url=>writeFileSync('qa/probe.png',Buffer.from(url.split(',')[1],'base64')))
      await page.route(base+'/fixture',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><style>*{margin:0}html,body{height:100%}canvas{width:100%;height:100%}body{overflow:hidden}</style><canvas></canvas>'}))
      await page.goto(base+'/fixture');console.log('Fixture')
      await page.evaluate(async ({files,target})=>{
        console.log('Loading module')
        const lib=await import('/station.js')
        console.log('Starting scene');lib.setSource(async name=>{console.log(name);const f=files[name];const response=await fetch('/'+f.path);if(!response.ok)throw Error(name);return response.arrayBuffer()})
        const s=window.room=lib.createStation(document.querySelector('canvas'),{onError:e=>{throw e},onFirst:()=>{console.log('First frame');s.stop();if(target==='probe')window.saved=window.saveShot(document.querySelector('canvas').toDataURL())}})
        console.log('Waiting');await s.ready
        console.log('Prepared')
        if(target==='tour')s.go('place','door',true)
        if(target==='visit')s.go('place','observatory',true)
        if(target==='night'){s.go('place','room1',true);s.moment('night')}
        if(target==='orbit')s.go('outside',undefined,true)
        if(target==='seat'){const panel=document.createElement('div');panel.style.cssText='display:grid;place-items:center;background:radial-gradient(at 75% 110%,#64bfff,#163968 20%,#040c20 50%);color:white;font:500 84px system-ui;letter-spacing:16px';panel.textContent='ORBIT   /   TEST FRAME'; document.body.append(panel);s.player(panel);s.go('sit',0,true);s.playing(true)}
        s.start()
      },{files:manifest.files,target})
      await page.waitForFunction(()=>window.room.frames>0,null,{timeout:80000})
      if(target==='probe')await page.evaluate(()=>window.saved)
      else await page.screenshot({path:'qa/'+target+'.png'})
      if(target==='cast'){
        await page.evaluate(async()=>{await room.creatures(true);room.start();requestAnimationFrame(()=>room.stop())})
        await page.screenshot({path:'qa/creatures.png'})
      }
      console.log('Requests',requests.length)
      await page.evaluate(()=>room.dispose())
    }
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
}
