// Offline comparison against Three's independent perspective projection.
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { Matrix4, PerspectiveCamera, Vector3 } from 'three'

async function load(path) {
  const {outputFiles} = await build({entryPoints:[path],bundle:true,format:'esm',write:false})
  return import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
}
const {aislePoint, projectAisle} = await load('desktop/commerce/classicFlight.ts')
const {requestedVenue,venueUrl} = await load('desktop/core/venue.ts')
for (const [id,path,legacy] of [['house','clouds','clouds'],['station','station','station'],['classic','cinema','cinema'],['ocean','sea','sea'],['desert','cadillac','desert']]) {
  const origin='https://asitube.com'
  for (const suffix of ['', '/', '/index.html', '/?by=runtime']) {
    assert.equal(requestedVenue(new URL(origin+'/'+path+suffix)),id)
  }
  const bookmark=new URL(origin+'/watch/yt/o8ntbC9vnKM/?by=runtime&'+legacy+'#drive-in')
  assert.equal(requestedVenue(bookmark),id)
  const canonical=venueUrl(bookmark,id)
  assert.equal(canonical.href,origin+'/'+path+'/?by=runtime&film=o8ntbC9vnKM#drive-in')
  assert.equal(venueUrl(canonical,id).href,canonical.href)
  assert.equal(requestedVenue(new URL(origin+'/'+path+'-unknown/')),undefined)
}
const m = new Matrix4()
let seen=0,behind=0
for(const [width,height] of [[1366,768],[1920,1080],[2560,1249]]) {
  for (const row of [0,2,5]) for(const yaw of [-Math.PI,-1.4,-.23,0,.4,1.4,Math.PI])
  for (const pitch of [-.25,.12,.43]) for(const fov of [42,62,78]) {
    const cam = new PerspectiveCamera(fov,width/height,.05,40)
    cam.position.set(-.45,1.18+row*.36,-2.3+row*1.8)
    cam.rotation.set(pitch,yaw,0,'YXZ')
    cam.updateMatrixWorld()
    m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    for (let i=0;i<4;i++) for(const phase of [.2,.56,.95,1.3,1.84]) {
      const {x,y,z}=aislePoint(i,phase)
      const point=new Vector3(x,y,z), ndc=point.clone().project(cam)
      const pose=projectAisle(m.elements,i,phase,width,height,.38*height)
      const depth=-point.clone().applyMatrix4(cam.matrixWorldInverse).z
      if(depth<=0){assert.equal(pose,null);behind++;continue}
      if(depth>.3 && Math.abs(ndc.x)<1 && Math.abs(ndc.y)<1)assert(pose)
      if(!pose)continue
      assert(Math.abs(pose.x-(1+ndc.x)*width/2)<1e-6)
      assert(Math.abs(pose.y-(1-ndc.y)*height/2)<1e-6)
      seen++
    }
  }
}
assert(seen>1000&&behind>1000)
console.log('PASS four venue routes, legacy and watch links,',seen,'projected cards and',behind,'behind camera')
