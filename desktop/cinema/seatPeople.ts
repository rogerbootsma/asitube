// Loaded for the first person in a room. Like seatAnimals.ts it uses the room's own
// Three classes, light and guests group. Only seats whose measures are known: the armchairs
// of the Classic Cinema (people/move.js, CHAIR). Another chair needs its own measures first.
import {use} from './people/engine.js'
import data from './people/bases.js'
import {createCrowd} from './people/crowd.js'
import {forget} from './people/look.js'
import {parsePerson} from './people/list'
export {makeRider} from './people/rider'
import type {RoomContext, Position} from '../classic/prototypes/audience/sharedSeats'

// Skin and cloth in the light of the Classic Cinema. The fourth number is the
// distance to the eye; the projector's beam is drawn from it.
const shading=`
float brightness=1.;float exposureHint(){return brightness;}
vec4 finish(vec3 c){return vec4(clamp(c,0.,24.),distance(cameraPosition,world));}
vec3 light(vec3 a,vec3 N,vec3 V,float rough,float gloss){
  Light l=lightAt(world+N*.10,true);vec3 all=mean(l),e=matte(l,N),R=reflect(-V,N);
  e=mix(e,vec3(dot(e,vec3(.33,.45,.22))),.34)+vec3(.016,.017,.022)*(.6+.4*N.y);
  brightness=dot(all,vec3(.33))*.8+.025;
  float nv=clamp(dot(N,V),.02,1.),f=pow(1.-nv,5.);
  vec3 r=min(roomSpace(world,R,rough,matte(l,R)*.45),vec3(9.));
  return a*e*1.75+(.025+(max(1.-rough,.04)-.04)*f)*r*(.5+gloss*2.)+a*all*pow(1.-nv,3.)*.3;
}`

type Room={crowd:any,places:any[],clock:number,moved:number,stale:boolean,count:number}
const rooms=new WeakMap<object,Room>()
const nothing={set(){},count(){}}
const bodies=new Map<string,Promise<void>>()
let everybody=0

export async function makePerson(id:string,load:(body:string)=>Promise<any>,ctx:RoomContext){
  const who=parsePerson(id)
  if(!who||ctx.shade)throw Error('No place for this person')
  const index=data.people.findIndex((b:any)=>b.code===who.body), body:any=data.people[index]
  if(!body.head){
    // Two people with the same body share one download. A failed one may be tried again.
    let task=bodies.get(who.body)
    if(!task){
      task=load(who.body).then(shape=>{
        if(shape?.code!==who.body||!shape.head?.v?.length)throw Error('Unusable body')
        Object.assign(body,shape)
      }).finally(()=>bodies.delete(who.body))
      bodies.set(who.body,task)
    }
    await task
  }
  use(ctx.T)
  let room=rooms.get(ctx.root)
  if(!room){
    const places:any[]=[]
    room={places,clock:-1,moved:-1e9,stale:true,count:0,
      crowd:createCrowd({places,lightGLSL:ctx.lighting+shading,lightUniforms:ctx.uniforms,group:ctx.root,shadows:nothing,stay:true})}
    rooms.set(ctx.root,room)
  }
  const here=room, {crowd,places}=here
  const p=crowd.add({you:!!ctx.own,sex:body.sex,who:{i:index,outfit:who.outfit,seed:who.seed,
    look:{tone:who.tone==='b'?'bright':'mellow',patches:who.skin==='p',style:'fcp'.indexOf(who.finish)}}})
  here.count++;everybody++
  const mesh=p.mesh
  mesh.renderOrder=-1;mesh.visible=false
  if(ctx.own)mesh.onBeforeRender=(_r:any,_s:any,camera:any)=>{
    // Your own body: the head is left out for your own eyes, and it turns with your view.
    mesh.material.uniforms.hide.value=1;mesh.material.uniformsNeedUpdate=true
    p.aim={yaw:camera.rotation.y+Math.PI,pitch:camera.rotation.x}
  }
  // Your own body has its own list of seats: a companion whose seat you take is only hidden.
  const key=(id:number)=>ctx.own?1000+id:id
  let seat=-1,gone=false
  function move(at:Position){
    if(!at.chair)throw Error('Measure this chair first')
    if(at.id===seat)return
    seat=at.id
    const k=key(seat), before=crowd.taken.get(k)
    places[k]={id:k,row:Math.round(at.chair.z*100),label:'',...at.chair}
    if(before&&before!==p)crowd.leaveSeat(before,true) // two companions change places
    crowd.leaveSeat(p,true)
    crowd.sitAt(p,k,true)
    crowd.settle(p);p.legsK=p.armsK=1;p.blink=1
    here.stale=true
    if(here.clock>1)crowd.arrived(p)
  }
  // Called once per picture for each person; the first call moves everybody.
  function update(clock:number,sitting:number){
    const seen=ctx.own?sitting>=0:seat!==sitting
    if(seen!==mesh.visible){mesh.visible=seen;here.stale=true}
    const now=performance.now()
    let dt=0
    if(clock!==here.clock&&clock>0){dt=here.clock<0?1/60:Math.min(.1,Math.max(0,clock-here.clock));here.moved=now}
    // A still room is worked out once and at once. In a moving one the next picture does it.
    else if(!here.stale||now-here.moved<250)return
    here.clock=clock;here.stale=false
    crowd.update(dt)
    // Nobody is shown before the clothes lie where they belong. (visible also means: takes part.)
    for(const q of crowd.people)q.mesh.layers.mask=q.mesh.userData.cloth?.ready===false?0:1
  }
  function dispose(){
    if(gone)return
    gone=true
    crowd.remove(p)
    if(!--here.count)rooms.delete(ctx.root)
    if(!--everybody)forget()
  }
  return {dispose,move,update}
}
