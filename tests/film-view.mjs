import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { PerspectiveCamera, Vector3 } from 'three'
const {outputFiles} = await build({stdin:{contents:`
  export {createFilmView} from './filmView'
  export {places,screen} from './plan'
`,resolveDir:'desktop/classic/prototypes/classic'},bundle:true,format:'esm',write:false})
const {createFilmView,places,screen} = await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b)
let frames=0
for(const [w,h] of [[1440,700],[1062,700],[900,524],[540,524],[1910,930],[2440,900]]) {
  for(const id of [4,14,24,34,44,54]) {
    const view=createFilmView(), p=places[id]
    const cam=new PerspectiveCamera(62,w/h,.05,40)
    const at=new Vector3(p.x,p.y+1.18,p.z-.3)
    const seat={at,yaw:Math.atan2(.75*at.x,at.z-screen.z),
      pitch:Math.atan2(3.3-at.y,Math.hypot(.75*at.x,at.z-screen.z))}
    const step=(playing,animated=true,dt=1/60)=>{
      view.advance(dt,playing,animated)
      cam.position.copy(at)
      cam.rotation.set(seat.pitch,seat.yaw,0,'YXZ')
      cam.fov=cam.aspect<1.5 ? Math.min(92,2*Math.atan(Math.tan(31*Math.PI/180)*Math.min(2.2,1.5/cam.aspect))*180/Math.PI) : 62
      view.place(cam,seat,{x:0,y:0})
      cam.updateMatrixWorld()
      cam.updateProjectionMatrix()
      let max=0
      for(const x of [-screen.half,screen.half])for(const y of [screen.low,screen.high]){
        const v=new Vector3(x,y,screen.z).project(cam)
        max=Math.max(max,Math.abs(v.x),Math.abs(v.y))
      }
      frames++
      return max
    }
    const original=step(false),fov=cam.fov
    let size
    for(let i=0;i<60;i++){
      const before=cam.position.z
      size=step(true)
      close(fov,cam.fov)
      assert(cam.position.z<=before+1e-6)
      assert(size<1,'clipping at '+[w,h,id,i,size])
    }
    close(size,.93)
    const front=cam.position.clone()
    assert(front.z<at.z)
    for(let i=0;i<40;i++){step(false);close(fov,cam.fov)}
    close(cam.position.distanceTo(at),0)
    close(step(false),original)
    for(let i=0;i<60;i++)step(true)
    view.look()
    seat.yaw+=Math.PI
    for(let i=0;i<60;i++)step(true)
    close(cam.position.distanceTo(at),0)
    close(cam.rotation.y,seat.yaw)
    seat.yaw-=Math.PI
    view.center()
    for(let i=0;i<60;i++)step(true)
    close(cam.position.distanceTo(front),0)
    step(false,false)
    close(cam.position.distanceTo(at),0)
    step(true,false)
    close(cam.position.distanceTo(front),0)
    // Reverse partway through and keep manual exploration latched across state changes.
    step(false,true,.28)
    const mid=cam.position.z
    assert(mid>front.z && mid<at.z)
    step(true,true,.08)
    assert(cam.position.z<mid && cam.position.z>front.z)
    view.look()
    step(false,false)
    step(true,false)
    close(cam.position.distanceTo(at),0)
    view.center()
    step(false,false)
    close(cam.position.distanceTo(at),0)
    step(true,false)
    close(cam.position.distanceTo(front),0)
    view.detach()
    step(false)
    close(cam.position.distanceTo(at),0)
  }
}
console.log('PASS 6 seats × 6 layouts, play, pause, turn, center, reduced motion and detach,',frames,'samples')
