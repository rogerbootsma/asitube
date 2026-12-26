import assert from 'node:assert/strict'
import {build} from 'esbuild'

// Sample the actual material under a transparent synthetic window. No scene assets.
export async function testFade(page){
  page.setDefaultTimeout(2500)
  await page.route('**/*',r=>r.abort())
  await page.setContent(`<div id="root"><div class="watch" data-room="drive-in">
    <section class="asi-cinema" data-venue="station" data-wide="false">
    <div class="asi-stage"><canvas></canvas>
    <nav class="cinemaFlow" data-browse="false" data-off="false">
      <div class="filmPass" data-pass="0" data-video="sample" style="animation:none;--flight:.6">
        <button class="sidePick"><small>2:00</small><strong>Film</strong><bdi>Title</bdi></button>
      </div>
    </nav></div></section></div></div>`)
  await page.addStyleTag({path:'dist/flow.css'})
  console.log('Isolated window ready')
  const result=await build({stdin:{resolveDir:process.cwd(),contents:`
    import * as T from 'three'
    import {flight,windowFlow} from './desktop/station/prototypes/station/windowFlow'
    window.sample=()=>{
      const canvas=document.querySelector('canvas'),nav=document.querySelector('nav')
      const w=128,h=80,tex=new T.Texture()
      let alpha=0
      const renderer={autoClear:true,render(scene){
        const material=scene.children.find(mesh=>mesh.visible).material
        if(!material.transparent || !material.fragmentShader.includes('fade*card.a'))throw Error('Missing transparent material')
        alpha=material.uniforms.fade.value
      }}
      const ctrl=new AbortController()
      const flow=windowFlow(canvas,{uniforms:{moon:{value:tex}}},ctrl.signal)
      const camera=new T.PerspectiveCamera(45,w/h,.05,100)
      camera.position.set(0,3.24,7.95)
      const p=flight(0,.6)
      camera.lookAt(p.x,p.y,p.z)
      camera.updateMatrixWorld()
      function sample(){
        alpha=0
        flow.draw(renderer,camera,true)
        return [+getComputedStyle(nav).opacity,alpha]
      }
      function change(off){
        nav.inert=off
        nav.dataset.off=String(off)
        const transition=nav.getAnimations().find(a=>a.transitionProperty==='opacity')
        transition.pause()
        return transition
      }
      function ramp(off){
        const transition=change(off)
        const values=[0,125,250,375,500].map(ms=>{transition.currentTime=ms;return sample()})
        transition.finish()
        return values
      }
      const start=sample(),out=ramp(true),back=ramp(false)
      const partial=change(true)
      partial.currentTime=210
      const before=sample()
      const reverse=change(false)
      reverse.currentTime=0
      const after=sample()
      ctrl.abort();flow.dispose();tex.dispose()
      return {start,out,back,before,after}
    }`},bundle:true,format:'iife',minify:true,write:false})
  console.log('Shader bundle ready')
  await page.addScriptTag({content:result.outputFiles[0].text})
  console.log('Sampling card shader input')
  const samples=await page.evaluate(()=>window.sample())
  console.log('CSS opacity and Three.js material opacity',JSON.stringify(samples))
  const {start,out,back,before,after}=samples
  assert.equal(start[1],1)
  for(const [i,[alpha,uniform]] of out.entries()){
    if(i)assert(alpha<out[i-1][0])
    assert.equal(uniform,alpha)
    assert(Math.abs(uniform-back[4-i][1])<.001)
  }
  assert.equal(out[4][1],0)
  assert(before[0]>.1&&before[0]<.95&&Math.abs(before[1]-after[1])<.01)
}
