import * as T from './mini'

const {lerp,clamp,smootherstep}=T.MathUtils
const up = new T.Vector3(0,1,0)
const aim = new T.Vector3(),local = new T.Vector3(),origin = new T.Vector3()
const inverse = new T.Quaternion(),back = new T.Quaternion()
const look = new T.Vector3()
// Each animal samples the surroundings at its own pace. Vary dwell time
// with a slow phase wobble so two neighbours rarely turn in unison.
const visits=['friend','water','sky','viewer','horizon','friend','water','viewer','sky','horizon','water']
const LEAN=.36
let shown=2.72
type Actor={root:T.Group,head:T.Group}

function bearing(x:number,z:number,side:number){
  const angle=Math.atan2(x,z)
  return Math.abs(angle)>2.24 && angle*side<0 ? angle+side*2*Math.PI : angle
}

export function attention(actor:Actor,index:number,viewer:T.Vector3,partner:T.Group|undefined,t:number,approach:number,alarm?:{f:number,at:T.Vector3},seat=false,screen=2.72) {
  const {root,head}=actor, raft=root.parent!
  const frog=root.name==='frog', side=frog?-1:raft.position.x<viewer.x?1:-1
  const tempo=t*(.248+.027*index)+index*2.37+.123*Math.sin(.82*t+index)
  const k=Math.floor(tempo),beat=tempo-k
  const motion=smootherstep(beat,.012,.35)
  const phase=t*(.87+.09*index)+index*4.35
  const engage=smootherstep(approach,.015+.018*index,.34+.021*index)
  const turn=smootherstep(approach,.042+.017*index,.44+.022*index)
  inverse.copy(raft.quaternion).invert()
  origin.copy(root.position).applyQuaternion(raft.quaternion).add(raft.position)
  function glance(slot:number) {
    const visit=visits[(slot+visits.length)%visits.length]
    if(visit==='viewer') look.copy(viewer).y+=.916
    else if(visit==='friend' && partner)look.copy(partner.position).y+=.84
    else {
      const yaw=(seat?Math.PI:0)+(visit==='horizon' ? -side*1.11 : visit==='sky'?side*.87:side*.31)
      look.set(Math.sin(yaw)*2,visit==='water'?-.9:visit==='sky'?.78:.07,Math.cos(yaw)*2)
        .applyQuaternion(raft.quaternion).add(origin)
    }
    look.sub(origin).applyQuaternion(inverse)
    // In a chair the body faces the sea.
    const to=bearing(look.x,look.z,side)
    return [seat?Math.PI+clamp(Math.atan2(-Math.sin(to),-Math.cos(to)),-1,1):clamp(to,-1.42,1.42),
      clamp(-Math.atan2(look.y,Math.hypot(look.x,look.z)),frog?-.78:-.37,.47)]
  }
  const [y0,p0]=glance(k-1),[y1,p1]=glance(k)
  let idle=lerp(y0,y1,motion),pitch=lerp(p0,p1,motion)
  // A tornado close by: nobody can keep their eyes off it for long.
  const fear=alarm?Math.min(1,alarm.f*2.2)*smootherstep(Math.sin(t*.37+index*2.1),-.95,-.4):0
  if(fear>0){
    look.copy(alarm!.at).sub(origin).applyQuaternion(inverse)
    idle=lerp(idle,clamp(bearing(look.x,look.z,side),-1.9,1.9),fear)
    pitch=lerp(pitch,clamp(-Math.atan2(look.y,Math.hypot(look.x,look.z)),frog?-.78:-.5,.47),fear)
  }
  // The screen is ahead of the back pair. Aim in each raft's moving
  // coordinate system so head pitch compensates for swell and heel.
  aim.copy(viewer)
  aim.y+=screen
  shown=screen
  aim.z-=8.7
  local.copy(aim).sub(origin).applyQuaternion(inverse)
  let heading=bearing(local.x,local.z,side)
  if(seat&&heading<0)heading+=2*Math.PI
  const torso=seat?lerp(Math.PI,heading,.6):lerp(idle*.32,heading-side*.29,turn)
  root.quaternion.setFromAxisAngle(up,torso)
  if(!frog&&seat)root.quaternion.multiply(back.setFromAxisAngle(look.set(1,0,0),-LEAN))
  if(!frog&&!seat) {
    root.position.x=-.18*Math.sin(torso)
    root.position.z=-.18*Math.cos(torso)
  }
  local.copy(aim).sub(raft.position).applyQuaternion(inverse).sub(root.position)
  let targetYaw=bearing(local.x,local.z,side)
  if(seat&&targetYaw<0)targetYaw+=2*Math.PI
  const targetPitch=-Math.atan2(local.y,Math.hypot(local.x,local.z))
  const yaw=lerp(idle,targetYaw,engage)+(.084-.054*engage)*Math.sin(phase)
  const nod=lerp(pitch,targetPitch,engage)+.019*Math.cos(phase*1.34)
  head.rotation.set(clamp(nod+(seat&&!frog?LEAN:0),-.85,.56),clamp(yaw-torso,-1.13,1.13),
    .039*Math.cos(.74*phase)-.026*side*engage,'YXZ')
}

export function sightline(actor:Actor,viewer:T.Vector3){
  actor.head.getWorldPosition(origin)
  actor.head.getWorldDirection(look)
  aim.copy(viewer)
  aim.y+=shown;aim.z-=8.7
  return look.dot(aim.sub(origin).normalize())
}
