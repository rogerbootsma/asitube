import {assert,browser,errors,origin,setup,sharp} from './fixtures.mjs'
import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'

// Inspect the released models in the actual sea renderer without waves or
// other riders obscuring the neck. Keep these inspection poses out of dist.
assert.equal(new URL(origin).hostname,'127.0.0.1')
try{
  const {page}=await setup(600,600)
  const source=await build({bundle:true,write:false,stdin:{resolveDir:process.cwd(),contents:`
    import * as T from 'three'
    import {seated,clean,names} from './desktop/sea/float/objects'
    import {resource} from './desktop/cinema/ride'
    import {createDraw} from './desktop/sea/float/draw'
    const draw=createDraw(),scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.005,50)
    const key=new T.DirectionalLight(0xfff4e3,2.9)
    key.position.set(.5,.8,.2)
    scene.add(new T.HemisphereLight(0xe6f4ff,0x86bace,1.8),key)
    draw.setSize(600,600)
    const gl=draw.domElement.getContext('webgl2')
    gl.clearColor(.67,.84,1,1)
    window.check=async id=>{
      const {root,head}=await seated(id,resource)
      scene.add(root)
      const faces=head.children.filter(c=>c.isMesh).map(c=>c.geometry.attributes.position.array)
      let ring=0,fur=0,worst=0
      for(const m of root.children){
        if(m===head)continue
        const {neck,position}=m.geometry.attributes
        if(!neck)continue
        if(m.userData.neckJoint!==head)throw Error('Missing head transform')
        if(m.isLineSegments){
          fur+=position.count/2
          if(!neck.array.some(x=>x>0))throw Error('Rigid neck fur')
          continue
        }
        for(let i=0;i<neck.count;i++){
          if(neck.getX(i)!==1)continue
          ring++
          let best=Infinity
          const x=position.getX(i),y=position.getY(i),z=position.getZ(i),s=head.scale.x
          for(const a of faces)for(let k=0;k<a.length;k+=3)
            best=Math.min(best,Math.hypot(x-a[k]*s,y-a[k+1]*s,z-a[k+2]*s))
          worst=Math.max(worst,best)
        }
      }
      const frames=[]
      for(const [pitch,yaw,angle] of [[-.47,-.36,-2.49],[.37,1.13,1.4],[-.7,-1.13,-1.65],[0,0,3.14]]){
        camera.position.set(.88*Math.sin(angle),-.062,.88*Math.cos(angle))
        camera.lookAt(0,-.085,0)
        head.rotation.set(pitch,yaw,.03,'YXZ')
        draw.render(scene,camera)
        frames.push(draw.domElement.toDataURL('image/jpeg',.95).split(',')[1])
        if(gl.getError()!==0)throw Error('WebGL draw failed')
      }
      clean(root)
      return {ring,worst,fur,frames}
    }
    window.names=names
  `}})
  await page.route(origin+'/coat-check',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  await page.goto(origin+'/coat-check')
  await page.addScriptTag({content:source.outputFiles[0].text})
  const tiles=[]
  await mkdir('qa/sea-screen',{recursive:true})
  for(const id of await page.evaluate(()=>window.names)){
    const {ring,worst,fur,frames}=await page.evaluate(id=>window.check(id),id)
    console.log({id,ring,worst,fur})
    if(id!=='frog')assert(ring>40 && worst<1e-6 && fur>=6000)
    else assert.equal(fur,0)
    for(const frame of frames){
      const jpeg=Buffer.from(frame,'base64')
      const {channels}=await sharp(jpeg).stats()
      assert(channels[1].stdev>10)
      if(!tiles.length)await sharp(jpeg).toFile('qa/sea-screen/tiger.jpg')
      tiles.push({input:await sharp(jpeg).resize(270).png().toBuffer(),left:tiles.length%4*270,top:Math.floor(tiles.length/4)*270})
    }
  }
  await sharp({create:{width:1080,height:1350,channels:3,background:'#abc'}}).composite(tiles).jpeg({quality:92}).toFile('qa/sea-screen/coat.jpg')
  assert.deepEqual(errors,[])
}finally{await browser.close()}
