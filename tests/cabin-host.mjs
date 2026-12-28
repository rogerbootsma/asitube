import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {testHost} from './station-host.mjs'
import {mkdirSync} from 'node:fs'

assert.equal(process.env.ASITUBE_CLASSIC_CAPPED,'1')
const target=process.argv[2]
assert(['menus','controls'].includes(target))
mkdirSync('qa',{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
  const page=await browser.newPage()
  const errors=[], requests=[]
  page.setDefaultTimeout(3300)
  page.on('pageerror',err=>{errors.push(err.message);console.log(String(err).slice(0,160))})
  page.on('request',req=>requests.push(req.url()))
  try{await testHost(page,target,requests,check)}catch(e){
    console.log(page.url(),(await page.locator('body').innerText()).slice(0,300))
    throw e
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}

async function check(page,root,film,target,requests,stub){
  await stub('scene','window.ASIScene={start:canvas=>({draw(v,w,h,f){canvas.dataset.cabin="eldorado";window.styleName=f.appearance?.selection.shade||""},dispose(){}})}')
  const seaInput=await build({entryPoints:['desktop/sea/float/look.ts'],format:'esm',bundle:true,write:false})
  await stub('ocean',seaInput.outputFiles[0].text+`
    export function mountOcean(host){
      const canvas=document.createElement('canvas')
      host.append(canvas)
      canvas.tabIndex=0
      canvas.style.cssText='touch-action:none;width:100%;height:100%;pointer-events:auto'
      const zoomBy=k=>window.step=k
      bindSeaLook(canvas,(a,b)=>window.direction=[a,b],zoomBy,()=>window.direction=[0,0])
      return {canvas,zoomBy,set(){},dispose(){canvas.remove()}}
    }`)
  await stub('classic','export const createClassicCinema=()=>({themes:new Proxy({},{get:()=>({name:"Test"})}),ready:Promise.resolve(),frames:1,lamps(){},player(){},calm(){},theme(){},film:{show(){},glow(){}},playing(){},sit(){},stop(){},start(){},look(a,b){window.direction=[a,b]},zoom(k){window.step=k},dispose(){}})')
  await stub('guests','export const createAudience=()=>({settings:{},show(){},seating(){},fill(){},dispose(){},cue(){},serve(){}})')
  const press=name=>page.getByRole('button',{name,exact:true}).click()
  const visit=async path=>{await page.goto(root+'/'+path,{waitUntil:'domcontentloaded'});await page.locator('.asi-cinema').waitFor()}
  const open=async()=>{await press('View');await page.locator('.cabinMaterials summary').click();await page.locator('.fabricList').waitFor()}
  const canvas=page.locator('canvas[data-cabin=eldorado]')
  if(target==='menus'){
    await visit('cadillac/')
    await canvas.waitFor()
    assert(!requests.some(r=>/cadillac-upholstery|cabin-samples/.test(r)))
    await open()
    assert.equal(await page.locator('.fabricList button').count(),50)
    assert.equal(await page.locator('.stock button').count(),6)
    const group=page.locator('.cabinMaterials select')
    assert.equal(await group.locator('option').count(),8)
    await group.selectOption({index:1})
    const count=await page.locator('.fabricList button').count()
    assert(count>1&&count<50)
    await group.selectOption('')
    await page.locator('.fabricList button').filter({hasText:'12 Seventies'}).click()
    await page.locator('button').filter({hasText:'12.4 Plum'}).click()
    await page.waitForFunction(()=>window.styleName==='Plum')
    await page.locator('.cabinMaterials summary').evaluate(e=>e.scrollIntoView({block:'start'}))
    assert(requests.some(r=>r.includes('cabin-samples.webp')))
    for(const width of [1366,960]){
      await page.setViewportSize({width,height:768})
      const panel=page.locator('.asi-panel:visible').first()
      const box=await panel.boundingBox()
      assert(box&&box.y>=56&&box.x>=0&&box.x+box.width<=width+1)
      assert(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1))
      await panel.screenshot({path:'qa/menu-'+width+'.png'})
    }
    await page.reload()
    await page.waitForFunction(()=>window.styleName==='Plum')
    await open()
    await press('00 Original')
    await page.waitForFunction(()=>window.styleName==='')
    await page.reload()
    await canvas.waitFor()
    assert.equal(await page.evaluate(()=>window.styleName),'')
    await visit('cadillac/?interior=12.4')
    await page.waitForFunction(()=>window.styleName==='Plum')
    await open()
    await press('00 Original')
    assert(!page.url().includes('interior='))
    await page.reload()
    await canvas.waitFor()
    assert.equal(await page.evaluate(()=>window.styleName),'')
    console.log('PASS lazy, stock, categories, 50 materials including Original, Plum, two panel widths, persistence, reset, deep link')
    return
  }
  await visit('cadillac/')
  await canvas.waitFor()
  await canvas.focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('=')
  await page.waitForFunction(()=>{const d=document.querySelector('#root').dataset;return +d.filmPitch>0&&+d.filmYaw<0&&+d.filmZoom>1})
  await page.keyboard.press('Home')
  await page.waitForFunction(()=>{const d=document.querySelector('#root').dataset;return +d.filmPitch===0&&+d.filmYaw===0&&+d.filmZoom===1})
  console.log('PASS keyboard direction, zoom and Home')
  async function drag(canvas,verify){
    const spot=await canvas.evaluate(e=>{
      for(let x=45;x<innerWidth-120;x+=40)for(let y=180;y<innerHeight-100;y+=40)if(document.elementFromPoint(x,y)===e)return {x,y}
    })
    assert(spot)
    const {x,y}=spot
    await page.mouse.move(x,y)
    await page.mouse.down()
    await page.mouse.move(x+80,y-60)
    await page.mouse.up()
    await verify()
    const touch=await page.context().newCDPSession(page)
    for(const [type,touchPoints] of [['touchStart',[{x,y}]],['touchMove',[{x:x+80,y:y-60}]],['touchEnd',[]]]){
      await touch.send('Input.dispatchTouchEvent',{type,touchPoints})
    }
    await touch.detach()
    await verify()
  }
  await drag(canvas,async()=>{
    await page.waitForFunction(()=>{const d=document.querySelector('#root').dataset;return +d.filmPitch>0&&+d.filmYaw<0})
    await canvas.press('Home')
    await page.waitForFunction(()=>{const d=document.querySelector('#root').dataset;return +d.filmPitch===0&&+d.filmYaw===0})
  })
  for(const path of ['cinema','sea']){
    await visit(path+'/')
    const scene=page.locator('.asi-view canvas').first()
    await scene.waitFor()
    const verify=async()=>{
      await page.waitForFunction(()=>window.direction?.[0]<0&&window.direction?.[1]>0)
      await page.evaluate(()=>window.direction=null)
    }
    await drag(scene,verify)
    await scene.press('ArrowUp')
    await page.waitForFunction(()=>window.direction?.[1]>0)
    await scene.press('+')
    await page.waitForFunction(()=>window.step<1)
    console.log('PASS '+path+' canvas mouse, touch and keyboard')
  }
  console.log('PASS right/up mouse and emulated touch')
  for(const path of ['cadillac','cinema','station','sea']){
    console.log('Checking '+path)
    await visit(path+'/?film='+film)
    await press('Load YouTube')
    const frame=await page.locator('.embed iframe').elementHandle()
    const inner=await frame.contentFrame()
    await inner.waitForFunction(()=>window.current)
    await inner.evaluate(()=>window.change(2))
    const embed=page.locator('.embed[data-camera-wheel]')
    await embed.waitFor()
    await page.waitForFunction(()=>document.querySelector('.embed')?.scrollTop===4096)
    if(path==='station'){
      await press('Enter fullscreen')
      await page.waitForFunction(()=>!!document.fullscreenElement)
    }
    if(path==='cadillac'||path==='station'){
      const box=await embed.boundingBox()
      await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
      await page.mouse.wheel(0,-120)
    }else await embed.evaluate(e=>e.scrollTop-=120)
    await page.waitForFunction(()=>{const d=document.querySelector('#root').dataset;return +d.filmZoom>1||window.step<1||window.zoomSteps?.at(-1)<1})
    await press('View')
    await press('Zoom out')
    await press('Center')
    await press('Zoom in')
    if(path==='station')await page.evaluate(()=>document.exitFullscreen())
    assert(await frame.evaluate(e=>e.isConnected))
    assert.equal(await inner.evaluate(()=>window.current),film)
    console.log('PASS camera menu, player scroll and same iframe',path)
  }
}
