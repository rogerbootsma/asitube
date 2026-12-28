import * as T from 'three'
import {screen} from './plan'

// The seat stays put. Translate the eye, keeping the projection and lens fixed.
// Use the Classic Cinema timing, framing and manual-look latch.
export class FilmView {
  private progress=0
  private manual:number|null=null
  private exploring=false
  private home=new T.Quaternion()
  private offset=new T.Quaternion()
  private point=new T.Vector3()
  private inverse=new T.Quaternion()
  private facing=new T.Quaternion()
  private aim=new T.Matrix4()
  private middle=new T.Vector3(screen.x,screen.y,screen.z)
  private up=new T.Vector3(0,1,0)

  reset(turn:T.Quaternion){
    this.home.copy(turn).invert()
    this.progress=0
    this.manual=null
    this.exploring=false
  }
  look(){this.exploring=true;this.manual=null}
  zoom(k:number){
    if(this.exploring)return false
    this.manual=T.MathUtils.clamp((this.manual??this.progress)-Math.log(k)*1.65,0,1.05)
    return true
  }
  get centered(){return !this.exploring}
  focus(){this.manual=1}
  playback(){this.manual=null}

  apply(camera:T.PerspectiveCamera,playing:boolean,elapsed:number,reduce:boolean,backHeight=0){
    const slope=Math.tan(camera.fov*Math.PI/360)
    const distance=Math.max(screen.half/camera.aspect,screen.high)/(.93*slope)
    let goal=this.manual??(playing&&!this.exploring?1:0)
    if(backHeight && !playing && !this.exploring && this.manual===null){
      // Only move the centered back view when the paused wall would be tiny.
      // Solve for a 224 CSS px high screen, capped at the full-film position.
      const depth=camera.position.z-screen.z
      const desired=screen.high*backHeight/(224*slope)
      if(depth>desired && depth>distance){
        const fraction=Math.min(1,(depth-desired)/(depth-distance))
        // Invert the smoothstep used for the camera's Z translation below.
        goal=.5-Math.sin(Math.asin(1-2*fraction)/3)
      }
    }
    const speed=this.manual!==null?.36:playing&&!this.exploring?.85:.58
    const step=elapsed/speed
    const p=this.progress=reduce?goal:T.MathUtils.clamp(goal,this.progress-step,this.progress+step)
    if(!p)return goal!==p
    const u=Math.min(1,p),t=u*u*(3-2*u)
    const pos=camera.position
    pos.x*=1-t
    pos.y=screen.y+(pos.y-screen.y)*(1-t)**3
    pos.z+=(screen.z+distance/Math.max(1,p)-pos.z)*t
    // Preserve the person's look offset while the camera retreats to their seat.
    this.offset.multiplyQuaternions(this.home,camera.quaternion)
    this.aim.lookAt(pos,this.middle,this.up)
    this.facing.setFromRotationMatrix(this.aim).multiply(this.offset)
    camera.quaternion.slerp(this.facing,1-(1-t)**5)
    // Front-row and off-axis seats can clip a corner partway through the
    // move. Back up along the optical axis by just the missing clearance.
    if(!this.exploring && t<1){
      this.inverse.copy(camera.quaternion).invert()
      const slope=Math.tan(camera.fov*Math.PI/360)*.985
      let extra=0
      for(const x of [-screen.half,screen.half])for(const y of [-screen.high,screen.high]){
        const v=this.point.set(x,y,0).add(this.middle).sub(pos).applyQuaternion(this.inverse)
        extra=Math.max(extra,v.z+Math.max(Math.abs(v.x)/camera.aspect,Math.abs(v.y))/slope)
      }
      camera.translateZ(extra)
    }
    return p!==goal
  }
}
