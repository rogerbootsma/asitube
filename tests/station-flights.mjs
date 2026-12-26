import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {Matrix4,Mesh,PerspectiveCamera,Vector3} from 'three'
const {outputFiles}=await build({
  entryPoints:['desktop/station/prototypes/station/windowFlow.ts'],
  bundle:true,format:'esm',write:false
})
const {flight,hitMatrix}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const card=new Mesh()
card.scale.set(3.48,3.48*413/640,1)
const camera=new PerspectiveCamera(57,16/9,.05,400)
camera.position.set(0,3.24,7.95)
let corners=0,minClearance=Infinity
for(let slot=0;slot<4;slot++){
  for(let i=0;i<=200;i++){
    const pose=flight(slot,i/100)
    const {x,y,z,yaw,fade}=pose
    assert(fade>=0&&fade<=1)
    if(i===0||i===200)assert.equal(fade,0)
    card.position.set(x,y,z);card.rotation.y=yaw;card.updateMatrixWorld()
    // The full plane stays beyond at least one exterior wall.
    const clearance=Math.max(Math.abs(x)-1.74*Math.abs(Math.cos(yaw))-5.57,-z-1.74*Math.abs(Math.sin(yaw))-5.57)
    minClearance=Math.min(minClearance,clearance)
    assert(clearance>0)
    for(const angle of [0,.5,-1,1.35,Math.PI]){
      camera.rotation.set(-.1,angle,0,'YXZ');camera.updateMatrixWorld()
      const m=new Matrix4().fromArray(hitMatrix(card,camera,1280,720).slice(9,-1).split(',').map(Number))
      for(const u of [0,1])for(const v of [0,1]){
        const world=new Vector3(u-.5,.5-v,0).applyMatrix4(card.matrixWorld)
        if(world.clone().applyMatrix4(camera.matrixWorldInverse).z>-.3)continue
        const ndc=world.project(camera)
        const button=new Vector3(u*640,v*413,0).applyMatrix4(m)
        assert(Math.hypot((ndc.x+1)*640-button.x,(1-ndc.y)*360-button.y)<1e-6)
        corners++
      }
    }
  }
}
console.log('PASS',corners,'projected card corners, minimum exterior clearance',minClearance.toFixed(2),'metres')
