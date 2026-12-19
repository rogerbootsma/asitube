import {selectDesert} from './venue.mjs'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import sharp from 'sharp'

// Exercise real scene objects, including the ring rendered by the sky shader.
const {outputFiles}=await build({
  stdin:{contents:"import {Scene,Vector3} from 'three';import {flybys} from './desktop/cinema/shaders/flybys';export const scene=new Scene(),ring=new Vector3(),update=flybys(scene,ring)", resolveDir:process.cwd()},
  bundle:true,format:'esm',write:false,minify:true
})
const {scene,ring,update}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const bodies=scene.children.filter(o=>o.name.startsWith('Passing '))
assert.equal(bodies.length,3)
let ringSeen=false
for(let t=0;t<270;t+=3){
  const frame={t,bend:0,watching:false,reduced:false,twilight:false}
  update({...frame,flybys:true})
  const expected=bodies.map(o=>o.visible)
  if(ring.length()>0)ringSeen=true
  update({...frame,flybys:false})
  assert(bodies.every(o=>!o.visible))
  assert.equal(ring.length(),0)
  assert.equal(scene.userData.flyby.color.getHex(),0)
  for(const name of ['Distant stars','Road sparkles']){
    const layer=scene.getObjectByName(name)
    assert(layer.visible)
    assert.equal(layer.material.uniforms.time.value,t)
  }
  update({...frame,flybys:true})
  assert.deepEqual(bodies.map(o=>o.visible),expected)
  assert(bodies[2].visible)
}
assert(ringSeen)
console.log('90 scene samples passed for planets, rings, suns, reflected light and moving stars.')

const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage({viewport:{width:1600,height:900}})
const url='http://127.0.0.1:'+Number(process.argv[2]||process.env.ASITUBE_PREVIEW_PORT||4179)+'/'
const button=name=>page.getByRole('button',{name,exact:true})
const sky=page.getByRole('switch',{name:'Planets and suns'})
const car=page.locator('canvas[data-cabin=eldorado]')
const errors=[]
page.setDefaultTimeout(12000)
page.on('pageerror',err=>errors.push(err.message))
page.on('request',req=>{if(/youtube\.com|ytimg\.com/.test(req.url()))errors.push(req.url())})
const snap=async label=>sharp(await page.screenshot()).resize(1200).png().toFile('qa/side-'+label+'.png')
async function settings(){
  await car.waitFor()
  await button('Settings').click()
  await sky.waitFor()
}
async function cross(side,playing){
  await car.press('Home')
  for(let i=0;i<13;i++)await car.press(side===1?'ArrowRight':'ArrowLeft')
  await page.waitForFunction(side=>Math.abs(Number(document.querySelector('#root').dataset.filmYaw)+side*13*.105)<.001,side)
  await page.mouse.move(800,865)
  const tile=page.locator('[data-pass="'+(side===1?1:0)+'"]')
  const result=await tile.evaluate(async (el,side)=>{
    const animation=el.getAnimations().find(a=>a.animationName==='passFilm')
    const {duration,delay}=animation.effect.getTiming()
    animation.pause()
    const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
    const key=el.dataset.video,points=[]
    for(let i=0;i<=60;i++){
      const phase=.88+i*.009
      animation.currentTime=duration*phase/2+delay
      await frame()
      await frame()
      const box=el.getBoundingClientRect(),css=getComputedStyle(el)
      const x=box.x+box.width/2,y=box.y+box.height/2
      if(el.dataset.video!==key||!el.isConnected||css.visibility!=='visible'||Number(css.opacity)<.999||
        box.width<80||x<0||x>innerWidth||y<0||y>innerHeight)throw Error('Missing or changed card at '+phase+' '+JSON.stringify([x,y,box.width,css.visibility,css.opacity]))
      const transform=new DOMMatrix(css.transform)
      points.push({x,y,turn:Math.atan2(transform.m13,transform.m11),w:box.width})
    }
    const deltas=points.slice(1).map((p,i)=>({x:(p.x-points[i].x)*side,y:Math.abs(p.y-points[i].y),turn:Math.abs(p.turn-points[i].turn)*180/Math.PI,scale:p.w/points[i].w}))
    return {key,frames:points.length,minAdvance:Math.min(...deltas.map(p=>p.x)),maxMove:Math.max(...deltas.map(p=>Math.hypot(p.x,p.y))),maxTurn:Math.max(...deltas.map(p=>p.turn)),maxScale:Math.max(...deltas.map(p=>Math.abs(p.scale-1)))}
  },side)
  console.log(playing?'watch':'browse',side,result)
  assert(result.minAdvance>=-0.1&&result.maxMove<48&&result.maxTurn<1&&result.maxScale<.05)
  await snap((playing?'watch':'home')+(side===1?'-right':'-left'))
}
try{
  await mkdir('qa',{recursive:true})
  await page.goto(url)
  await selectDesert(page)
  await settings()
  assert.equal(await sky.getAttribute('aria-checked'),'true')
  await sky.click()
  assert.equal(await sky.getAttribute('aria-checked'),'false')
  await page.waitForTimeout(300)
  await snap('settings')
  await page.reload()
  await selectDesert(page)
  await settings()
  assert.equal(await sky.getAttribute('aria-checked'),'false')
  await sky.click()
  assert.equal(await sky.getAttribute('aria-checked'),'true')
  await button('Settings').click()
  await page.waitForTimeout(500)
  await cross(1,false)
  await cross(-1,false)
  await page.goto(url+'watch/yt/v3jtZYGOrWw/#drive-in')
  await button('Load YouTube').waitFor()
  await selectDesert(page)
  await car.waitFor()
  await page.waitForTimeout(1200)
  await cross(1,true)
  await cross(-1,true)
  assert.deepEqual(errors,[])
  console.log('Both sides on the homepage and in the cinema, toggle persistence and pre-consent privacy passed.')
}finally{await browser.close()}
