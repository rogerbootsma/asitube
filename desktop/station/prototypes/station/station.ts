import { dragRate, lookKey, wheelStep } from '../../../look'
import * as T from 'three'
import {createFilm} from '../classic/film'
import {createEarth} from '../planetoid/earth'
import {boxNumbers} from './light'
import {along,tourTime,walkTime} from './tour'
import {windowFlow} from './windowFlow'
import {FilmView} from './filmView'
import {Painter} from './painter'
import type {Plan} from '../../../classic/prototypes/audience/sharedSeats'
import type {Guests} from './guests'
import {modelKit,fetchModel} from './model'
import {cinemaSeats,front,places,screen,seats as initialSeats,zoneAt} from './plan'

export {setSource} from '../files'
import {release} from './release'
import {livesIn} from '../asinema/later'
livesIn(import.meta.url)
type View='sit'|'walk'|'place'|'outside'|'back'|'tour'
type Options={lite?:boolean; onError?:(error:unknown)=>void; onGuestError?:()=>void; onToggle?:()=>void; onReturnToFlow?:()=>void; onFirst?:()=>void; onView?:(kind:View,seat:number)=>void}
const clamp=T.MathUtils.clamp
export function createStation(canvas:HTMLCanvasElement,options:Options={}) {
  const context=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
  if(!context)throw Error('WebGL 2 unavailable')
  const gl=context
  const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:false})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.05,400)
  const events=new AbortController(), {signal}=events
  const seats=initialSeats.slice(),allSeats=seats
  const {createModel,shells,patterns,patterned}=modelKit()
  let disposed=false,running=false,reduce=false,playing=false,raf=0,cleanup=()=>{}
  const saved:unknown[]=[scene]
  const check=()=>signal.throwIfAborted()
  const keep=<U,>(resource:U)=>{if(disposed){release(resource);check()}saved.push(resource);return resource}
  const mark=()=>{}
  let api:Awaited<ReturnType<typeof initialise>>|undefined
  const ready=initialise().then(result=>{check();api=result})
  function dispose(){
    if(disposed)return
    disposed=true;running=false
    events.abort()
    cancelAnimationFrame(raf)
    try {
      cleanup()
      if(document.pointerLockElement===canvas)document.exitPointerLock()
      release(saved)
    } finally {
      saved.length=0
      scene.clear()
      try{renderer.dispose()}finally{renderer.forceContextLoss()}
    }
  }
  return {
    ready,dispose,places,seats,camera,renderer,
    get film(){return api!.film},get view(){return api!.view},get frames(){return api?.frames??0},
    start(){if(!disposed&&api&&!running){running=true;api.start()}},
    stop(){running=false;cancelAnimationFrame(raf);raf=0;api?.stop()},
    player(el:HTMLElement|null){api?.player(el)},
    playing(on:boolean){if(playing!==on){playing=on;api?.playback()}},
    calm(on:boolean){reduce=on;api?.calm(on)},
    creatures(on:boolean,plan?:Plan){return api?.invite(on,plan)},
    moment(id:string){api?.goTo(id)},
    sit(id:number){api?.go('sit',id)},
    go(kind:View,id?:number|string,quick=false){api?.go(kind,id,quick)},
    press(key:string,down:boolean){api?.press(key,down)},
    center(){api?.center()},
    zoom(k:number){api?.zoom(k)},
    look(x:number,y:number){api?.turnBy(x,y)},
    redraw(){api?.redraw()},
  }
  async function initialise(){
  const still=false
  const redraw=()=>{if(!raf&&running&&!document.hidden&&!disposed)raf=requestAnimationFrame(t=>{
    try{frame(t)}catch(e){running=false;options.onError?.(e)}
  })}
  const earth=keep(createEarth(renderer,scene,camera,redraw,mark,true)),film=createFilm(renderer,!!options.lite)
  cleanup=()=>film.dispose()
  // ---- the cinema ------------------------------------------------------
  const light:Record<string,T.IUniform>={...earth.light,lampTone:{value:new T.Color(1,.60,.27)},globes:{value:0},filmGain:{value:1},filmOn:{value:0},beat:{value:0},film:{value:film.texture},tiltSin:{value:0},tiltCos:{value:1}}
  const painter=new Painter(light.film,screen,light.beat as T.IUniform<number>);painter.longest=22;painter.steady=true;painter.cover=earth.space.cover

  const shaderScene=keep(shells())
  keep(patterns)
  const early=painter.prepare(renderer,shaderScene,camera)
  keep(painter)
  const [model]=await Promise.all([
    fetchModel().then(raw=>{check();return createModel(light,raw,4096)}).then(keep),
    earth.jobs,early,patterned,painter.ready(renderer)
  ])
  check()
  if(!earth.ready)throw Error('Earth preparation failed')
  // The other chairs of the station: tables, bar, observatory and hotel rooms.
  for(const [name,label,high] of [['Dining chair | denim blue','Restaurant chair',1.17],['Bar stool | denim blue','Bar stool',1.42],['Club chair','Armchair',1.12]] as const)for(const c of model.chairs(name)){
    if(seats.some(s=>s.at.distanceTo(c.at)<.5))continue
    seats.push({id:seats.length,label,kind:'chair',at:c.at,turn:new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.atan2(-c.ahead.x,-c.ahead.z)),eye:new T.Vector3(0,high,.04)})
  }
  scene.add(model.solid,model.glass,model.proxy)
  const blank=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);blank.needsUpdate=true
  keep(blank)
  scene.traverse(o=>{o.matrixAutoUpdate=o===earth.space})


  let guests:Guests|null=null,wanted=false,coming=false
  let seating:Plan|undefined
  async function invite(on:boolean,plan?:Plan){
    seating=plan
    wanted=on
    if(guests){if(on)guests.retry();if(plan)guests.seating(plan);guests.show(on);jumped=true;looked='';model.refresh();redraw();return}
    if(!on||coming||disposed)return
    coming=true
    let g:Guests|undefined
    try{
      const {createGuests}=await import('./guests')
      check()
      if(!wanted)return
      g=await createGuests(renderer,model.uniforms,film,redraw,{lite:!!options.lite})
      check()
      g.onFailure(()=>{if(!disposed)options.onGuestError?.()})
      g.settings.lively=!reduce
      g.show(false)
      await painter.prepare(renderer,g.sample(),camera)
      check()
      scene.add(g.root);guests=g;if(seating)g.seating(seating);g.show(wanted);jumped=true;looked='';redraw()
    }catch(error){g?.dispose();if(g)release(g.root);throw error}
    finally{coming=false}
  }
  // ---- where you are ---------------------------------------------------
  const framing=new FilmView()
  const view={kind:'back' as View,seat:front,place:'door',yaw:0,tilt:0,far:19,fov:58}
  const feet=new T.Vector3(.0,1.5,7.4),eye=new T.Vector3(),turn=new T.Quaternion(),q=new T.Quaternion(),v=new T.Vector3(),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0)
  let floor=1.5,trip=1,fromEye=new T.Vector3(),fromTurn=new T.Quaternion(),fromFov=58,fov=58
  const keys=new Set<string>()
  // Looking round has some weight: `pull` is how far the view still has to turn, `spin` how fast it turns now.
  const pull={x:0,y:0},spin={x:0,y:0},gait=new T.Vector3()
  const turnBy=(x:number,y:number)=>{if(player&&(x||y))framing.look();pull.x+=x;pull.y=clamp(view.tilt+pull.y+y,-1.5,1.5)-view.tilt;if(reduce)settleLook();redraw()}
  const settleLook=()=>{view.yaw+=pull.x;view.tilt+=pull.y;pull.x=pull.y=spin.x=spin.y=0}
  const gliding=()=>Math.abs(pull.x)+Math.abs(pull.y)>1e-5||Math.abs(spin.x)+Math.abs(spin.y)>2e-4
  function glide(dt:number){
    if(!gliding()){pull.x=pull.y=spin.x=spin.y=0;return}
    const w=10.5,n=Math.max(1,Math.ceil(dt/.006)),h=dt/n
    for(let i=0;i<n;i++)for(const a of ['x','y'] as const){spin[a]+=(pull[a]*w*w-2*w*spin[a])*h;const d=spin[a]*h;pull[a]-=d;if(a==='x')view.yaw+=d;else view.tilt=clamp(view.tilt+d,-1.5,1.5)}
  }
  let touring=0;const look=new T.Vector3()
  const middle=new T.Vector3(screen.x,screen.y,screen.z)
  const aim=(from:T.Vector3,to:T.Vector3)=>{v.copy(to).sub(from);view.yaw=Math.atan2(v.x,-v.z);view.tilt=Math.atan2(v.y,Math.hypot(v.x,v.z))}
  function stood(){
    if(view.kind==='sit'){const s=seats[view.seat];eye.copy(s.eye).applyQuaternion(s.turn).add(s.at)}
    else if(view.kind==='place')eye.set(...places[view.place].eye)
    else if(view.kind==='back')eye.set(0,3.24,7.95)
    else if(view.kind==='walk')eye.set(feet.x,floor+1.66,feet.z)
    else if(view.kind==='tour'){if(along(touring,eye,look))aim(eye,look);else{const k=(touring-walkTime)/(tourTime-walkTime);view.yaw=-.5-k*3.7;view.tilt=-.34+.30*k;v.set(0,0,1).applyAxisAngle(X,view.tilt).applyAxisAngle(Y,-view.yaw);eye.set(0,.2,11.5).addScaledVector(v,40-6*k)}}
    turn.setFromAxisAngle(Y,-view.yaw).multiply(q.setFromAxisAngle(X,view.tilt))
    if(view.kind==='outside'){v.set(0,0,1).applyQuaternion(turn);eye.set(0,.4,11.5).addScaledVector(v,view.far)}
  }
  const ground=model.floor
  // Where someone would stand after leaving the present spot.
  function getUp(){
    const under=view.kind==='outside'||view.kind==='back'||view.kind==='tour'&&touring>=walkTime?new T.Vector3(0,1.5,7.3):eye.clone()
    if(view.kind==='sit'){const st=seats[view.seat];under.copy(st.at).addScaledVector(v.set(0,0,-1).applyQuaternion(st.turn),1.0)}
    const y=under.y===1.5?1.5:view.kind==='tour'?eye.y-1.62:view.kind==='sit'?seats[view.seat].kind==='hanging'?seats[view.seat].at.y-.92:seats[view.seat].at.y:under.y>-.3?Math.max(0,under.y-1.6):-3.8
    const p=ground.near(under.x,under.z,y)??new T.Vector3(0,1.5,7.3);feet.copy(p);floor=p.y
  }
  function go(kind:View,where:number|string=kind==='place'?view.place:view.seat,quick=false){
    if(disposed)return
    if(kind==='place' && (typeof where!=='string'||!Object.hasOwn(places,where)))return
    if(kind==='sit' && (typeof where!=='number'|| !seats[where] || (player && (where===17||where===18))))return
    const old=zoneAt(eye);pull.x=pull.y=spin.x=spin.y=0;gait.set(0,0,0);if(kind==='outside'||kind==='tour')letGo()
    if(kind==='walk'&&view.kind!=='walk'){getUp();view.tilt=clamp(view.tilt,-.35,.3)}
    if(eye.lengthSq()){fromEye.copy(camera.position);fromTurn.copy(camera.quaternion);fromFov=camera.fov;trip=quick||reduce||still?1:0}
    const before=view.kind
    view.kind=kind;if(typeof where==='string')view.place=where;else view.seat=where;view.fov=58
    if(kind==='sit'&&view.seat>=cinemaSeats){const a=new T.Vector3(0,0,-1).applyQuaternion(seats[view.seat].turn);stood();view.yaw=Math.atan2(a.x,-a.z);view.tilt=-.12;view.fov=66}
    else if(kind==='sit'){stood();aim(eye,middle);view.tilt=film.film==='none'&&!player?-.05:view.tilt*.8;if(film.film==='none'&&!player)view.yaw*=.4;view.fov=62}
    else if(kind==='place'){stood();aim(eye,new T.Vector3(...places[view.place].look));view.fov=places[view.place].fov}
    else if(kind==='tour'){touring=0;stood();view.fov=64}
    else if(kind==='back'){view.yaw=0;view.tilt=-.10;view.fov=57}
    else if(kind==='outside'){{const s=earth.light.sunWay.value;view.yaw=[-1.2,1.95,-1.95,1.2].map(a=>[a,-Math.sin(a)*s.x+Math.cos(a)*s.z] as const).sort((a,b)=>b[1]-a[1])[0][0]};view.tilt=-.19;view.far=45;view.fov=42}
    else{view.fov=66;if(before==='outside'||before==='back')view.yaw=0}
    stood()
    framing.reset(turn)
    // Only widen a seat's initial field of view if a wall corner would be clipped.
    // The camera already compensates for aspect ratios narrower than 1.45.
    if(kind==='sit' && view.seat<cinemaSeats && player){
      const inverse=turn.clone().invert()
      for(const dx of [-screen.half,screen.half])for(const dy of [-screen.high,screen.high]){
        const p=v.set(screen.x+dx,screen.y+dy,screen.z).sub(eye).applyQuaternion(inverse)
        if(p.z>=-.3)continue
        const tangent=Math.max(Math.abs(p.x)/1.45,Math.abs(p.y))/(-p.z*.96)
        view.fov=Math.max(view.fov,Math.min(108,T.MathUtils.radToDeg(2*Math.atan(tangent))))
      }
    }
    // Never fly through walls: between rooms the picture fades instead.
    const now=zoneAt(eye);if(trip<1&&now!==old&&!(now<3&&old<3&&Math.abs(fromEye.x)<1&&Math.abs(eye.x)<1)){trip=1;veil=1}
    if(trip>=1)jumped=true

    options.onView?.(kind,view.seat)
    redraw()
  }
  function center(){
    letGo()
    if(player && framing.centered && (view.kind==='back'||view.kind==='sit'&&view.seat<cinemaSeats)){
      framing.focus();redraw();return
    }
    go(view.kind==='sit'&&(!player||view.seat<cinemaSeats)?'sit':'back')
    if(player)framing.focus()
  }
  let veil=0
  // Free looking: after a click the view follows the mouse, until the next click.
  let drag=-1,ox=0,oy=0,gone=0,free=false,locked=false,lx:number|null=null,ly=0
  const steer=new T.Vector2()
  function letGo(){if(!free)return;free=false;steer.set(0,0);delete canvas.dataset.free;if(document.pointerLockElement===canvas)document.exitPointerLock()}
  // Taking over from the tour: stay where you are and walk on.
  function leave(){canvas.style.opacity='1';go(touring>=walkTime?'outside':'walk')}
  function stroll(dt:number){
    const axis=(a:string,b:string)=>Number(keys.has(a))-Number(keys.has(b)),side=axis('d','a'),ahead=axis('w','s')
    // A step begins and ends softly.
    v.set(side,0,-ahead);if(side||ahead)v.multiplyScalar((keys.has('shift')?3.6:1.7)/Math.hypot(side,ahead));gait.lerp(v,1-Math.exp(-dt*(side||ahead?9:12)));if(!side&&!ahead&&gait.length()<.02)gait.set(0,0,0)
    if(gait.lengthSq()>0){
      const step=dt*gait.length()
      v.copy(gait).applyAxisAngle(Y,-view.yaw).multiplyScalar(dt)
      // Small steps, so that nobody jumps through a wall; along a wall you slide.
      const n=Math.max(1,Math.ceil(step/.03)),hop=(x:number,z:number)=>{const y=ground.at(feet.x+x,feet.z+z,feet.y);if(y===null)return false;feet.set(feet.x+x,y,feet.z+z);return true}
      for(let i=0;i<n;i++)if(!hop(v.x/n,v.z/n)&&!hop(v.x/n,0)&&!hop(0,v.z/n)){const l=Math.hypot(v.x,v.z)/n,a=Math.atan2(v.z,v.x);if(!hop(l*.7*Math.cos(a+.8),l*.7*Math.sin(a+.8)))hop(l*.7*Math.cos(a-.8),l*.7*Math.sin(a-.8))}
    }
    floor+=(feet.y-floor)*(1-Math.exp(-dt*11));if(Math.abs(feet.y-floor)<.0005)floor=feet.y
  }

  // ---- the player on the screen ----------------------------------------
  let player:HTMLElement|null=null,placed='',covered=false
  const whole=new T.Matrix4(),one=new T.Matrix4(),corner=new T.Vector4(),ray=new T.Vector3()
  // Is something in front of the screen? A web page always lies on top of a
  // drawing, so then the player has to step aside.
  function blocked(){
    const seats=allSeats.slice(0,cinemaSeats),flip=seats.map(s=>s.turn.clone().invert());let n=0
    for(let i=0;i<9;i++)for(let j=0;j<6;j++){
      ray.set(screen.x+screen.half*(i/4-1),screen.y+screen.high*(j/2.5-1),screen.z).sub(camera.position);const far=ray.length();ray.divideScalar(far)
      if(seats.some((s,k)=>{
        if(view.kind==='sit'&&k===view.seat)return false
        const o=camera.position.clone().sub(s.at).applyQuaternion(flip[k]),d=ray.clone().applyQuaternion(flip[k])
        for(const [y0,y1,w,z] of s.kind==='hanging'?[[-.5,.10,.66,0]]:s.kind==='daybed'?[[.1,.72,.6,.6]]:s.kind==='sack'?guests?.on&&guests.taken(k)?[[-.19,.36,.40,.25],[.1,.62,.27,0]]:[[-.19,.36,.40,.25]]:[[.1,.72,.48,.2]]){const h=(z-o.z)/d.z;if(h<=0||h>far)continue;const x=o.x+d.x*h,y=o.y+d.y*h;if(Math.abs(x)<w&&y>y0&&y<y1)return true}
        return false
      }))n++
    }
    return n>2
  }
  let looked=''
  // The four corners of the player in the picture, from the lower left round to the right, and whether it is really there.
  let wall:number[][]|null=null,solid=false,askedAt=-1
  function lies(){
    // Asks the page itself: a frame that is not where it should be, half see-through or cut off hides nothing.
    const page=player!.querySelector('iframe,.embed'),holder=player!.closest('.asi-screen')
    if(!page||!wall)return false
    const look=getComputedStyle(player!);if(look.visibility!=='visible'||look.opacity!=='1')return false
    const a=page.getBoundingClientRect(),c=canvas.getBoundingClientRect(),x=wall.map(p=>c.left+(p[0]+1)/2*c.width),y=wall.map(p=>c.top+(1-p[1])/2*c.height)
    const l=Math.min(...x),r=Math.max(...x),t=Math.min(...y),b=Math.max(...y),off=(k:number)=>Math.abs(k)>3
    if(off(a.left-l)||off(a.right-r)||off(a.top-t)||off(a.bottom-b))return false
    if(!holder)return true
    const h=holder.getBoundingClientRect();return h.left<l+3&&h.right>r-3&&h.top<t+3&&h.bottom>b-3
  }
  function hide(){
    // Only once the view stands still. As soon as anything moves the whole picture is drawn again.
    const yes=!!player&&playing&&!covered&&!!wall&&held>20
    if(!yes){solid=false;askedAt=-1}
    else if(askedAt<0||frames-askedAt>=30){askedAt=frames;solid=lies()}
    const n=painter.scale*painter.scale*canvas.width*canvas.height/(earth.space.sky.most*steps[level][0])
    // A rim stays: the clouds are put together from rays that lie some points apart.
    earth.space.cover.set(solid?wall:null,canvas.width,canvas.height,Math.ceil(Math.max(12*renderer.getPixelRatio(),(2.5*Math.max(1,Math.sqrt(n))+6)/painter.scale)))
  }
  function placePlayer(){
    if(!player){looked='';wall=null;return}
    const pose=[...camera.matrixWorld.elements,camera.fov,canvas.clientWidth,canvas.clientHeight].join(),moved=pose!==looked;looked=pose
    const w=canvas.clientWidth,h=canvas.clientHeight,{half,high:H2,x,y,z}=screen
    whole.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    const at=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>{corner.set(x+a*half,y+b*H2,z,1).applyMatrix4(whole);return [corner.x,corner.y,corner.w]})
    if(moved)covered=camera.position.z<=z+.05||at.some(([a,b,d])=>d<.3||Math.abs(a)>d||Math.abs(b)>d)||view.kind==='place'||view.kind==='outside'||zone>2||blocked()

    if(player.hasAttribute('data-corner')!==covered)player.toggleAttribute('data-corner',covered)
    wall=covered?null:[at[3],at[2],at[1],at[0]].map(([a,b,d])=>[a/d,b/d])
    if(covered)return
    const W=1920,H=1080
    one.set(2*half/W,0,0,x-half,0,-2*H2/H,0,y+H2,0,0,0,z,0,0,0,1);whole.multiply(one)
    one.set(w/2,0,0,w/2,0,-h/2,0,h/2,0,0,0,0,0,0,0,1)
    const m=one.multiply(whole).elements;m[8]=m[9]=m[11]=m[14]=m[2]=m[6]=0;m[10]=1
    const matrix=`matrix3d(${m.map(k=>+k.toPrecision(9)).join(',')})`
    if(matrix!==placed||!player.style.transform){placed=matrix;Object.assign(player.style,{position:'absolute',left:'0',top:'0',width:W+'px',height:H+'px',transformOrigin:'0 0',transform:matrix})}
  }

  // ---- drawing ----------------------------------------------------------
  // On a slower card the clouds first get fewer rays. Then fewer points are drawn each frame, and the painter joins
  // those of many frames into a picture as fine as the screen. Only at the very end the picture itself gets smaller.
  // The first three are parts of the screen: cloud rays and ground, points of the station, points of the picture. The last two are
  // the most points for the ground and for the whole station with its glass, whatever the screen: a part of 4K is still a lot.
  // So step 2 draws the Earth in Full HD and step 4 everything, reflections too. A film is a page of its own and always stays sharp.
  const HD=1920*1080
  const steps=[[1,1,1,4.6e6,1/0],[.72,1,1,3.1e6,1/0],[.5,1,1,HD,1/0],[.5,.82,1,1.5e6,4e6],[.42,.67,1,1.2e6,HD],[.36,.5,1,1e6,1.4e6],[.33,.5,.75,1e6,1.4e6],[.3,.5,.5,1e6,1.4e6]] as const
  const finer=()=>Math.min(steps[level][1],Math.sqrt(steps[level][4]/(canvas.width*canvas.height)))

  let level=0,last=0,frames=0,rest=0,resting=false,w=0,h=0,facing='',slack=0,load=0,lampsNow=-1,hush=0,jumped=true
  // held: for how many pictures the view has stood still. busyNow: something besides the Earth moved in the last one.
  let calmAt=-1,spotted=0
  // beat_: how long the screen shows a picture, in ms. swift: how quickly the view turns, from 0 to 1.
  let tickAt=0,beat_=16.7,swift=0;const turned=new T.Quaternion()
  let held=0,heldPose='',busyNow=true,cards=false,idle_=0
  const shone=new Float32Array(6)
  // Has the light changed enough to show since the station was last drawn?
  function relit(sun:T.Color,glow:T.Color){
    const now=[sun.r,sun.g,sun.b,glow.r,glow.g,glow.b]
    if(++idle_<10&&now.every((v,i)=>Math.abs(v-shone[i])<=.004*Math.max(v,.05)))return false
    return true
  }
  // load: how long the card works on a picture, in ms. heavy: the same, only for pictures with the whole station in them.
  const paces:number[]=[],timer=gl.getExtension('EXT_disjoint_timer_query_webgl2'),query=timer&&gl.createQuery()
  let asked=false,heavy=0,whole_=false,wholeBefore=false,askedWhole=false,full=0,failed=-1
  // Is it faster to lay down the depth of the station first (model.ts)? The picture is the same either way, so the card itself
  // may tell: some pictures with, some without, once for every room and quality. Cards that sort this out by themselves go without.
  const about=gl.getExtension('WEBGL_debug_renderer_info'),sorts=/apple|mali|adreno|powervr|videocore/i.test(String(gl.getParameter(about?about.UNMASKED_RENDERER_WEBGL:gl.RENDERER)))
  // Graphics built into the processor start with the Earth in Full HD, and may climb from there.
  const small=/intel(?!.*\barc\b)|radeon(\(tm\))? (vega \S+ )?graphics|mali|adreno|powervr|videocore|llvmpipe|basic render/i.test(String(gl.getParameter(about?about.UNMASKED_RENDERER_WEBGL:gl.RENDERER)))
  if(small)level=2
  // hotAt: the finest step that kept the card too busy.
  let hotAt=-1
  const trials=new Map<number,{with_:number[];without:number[];best?:boolean}>()
  let askedFirst=true,askedTrial=-1
  const trialOf=()=>level*16+zone
  function depthFirst(){
    const t=trials.get(trialOf());if(t?.best!==undefined)return t.best
    if(!timer)return !sorts
    return !t||t.with_.length<=t.without.length
  }
  function tried(ms:number){
    let t=trials.get(askedTrial);if(!t)trials.set(askedTrial,t={with_:[],without:[]});if(t.best!==undefined)return
    const l=askedFirst?t.with_:t.without;l.push(ms);if(Math.min(t.with_.length,t.without.length)<9)return
    const mid=(l:number[])=>l.sort((a,b)=>a-b)[l.length>>1];t.best=mid(t.with_)<=mid(t.without)
  }
  const settings=()=>({lamps:.8,hush:.45})
  function pace(elapsed:number){
    if(!elapsed||frames<24||trip<1)return
    // A card that is far too slow should not have to prove it for long.
    paces.push(elapsed);if(wholeBefore)full++;if(paces.length<14)return
    const m=[...paces].sort((a,b)=>a-b)[paces.length>>1],idle=load>0&&load<m*550;if(paces.length<60&&(m<.036||idle))return
    // A view that stands still costs little. That says nothing about looking around, so the quality only goes up on what whole
    // pictures cost. Where nobody can tell, it goes up slowly, and never to where looking around has failed before.
    const real=full*2>paces.length,sure=real||heavy>0,light_=heavy?heavy<9&&(level-1>hotAt||heavy<5.5):real||level-1>failed;paces.length=full=0
    // Nothing stutters yet, but whole pictures keep the card busy for more than 70% of the time: it gets less to do before it does.
    const hot=real&&heavy>9&&heavy>m*700
    slack=hot&&m<=.025?Math.min(-1,slack-1):m<.0185||(idle&&load<m*330)?light_?Math.max(sure?1:0,slack+(sure?1:.34)):Math.max(0,slack):m>.025&&!idle?Math.min(-1,slack-1):0
    const last=steps.length-1,want=m>.036&&!idle?Math.min(last,level+(m>.09?4:m>.055?3:2)):slack<=-2?Math.min(last,level+1):slack>=6?Math.max(0,level-1):level
    if(want>level&&real)failed=Math.max(failed,level)
    if(want>level&&hot)hotAt=Math.max(hotAt,level)
    if(want!==level){if(steps[want][2]!==steps[level][2])w=0;level=want;slack=heavy=0}
  }

  let zone=0,wings=1,alive=false
  let insetTop=0,insetBottom=0,framed:HTMLElement|null=null
  function frame(t:number){
    raf=0
    if(tickAt){const d=t-tickAt;if(d>2&&d<40)beat_=d<beat_?beat_*.7+d*.3:beat_*.98+d*.02}tickAt=t
    // Never draw with a shader that the driver is still preparing: that blocks the
    // whole browser.
    if(!running||disposed||document.hidden||!canvas.clientWidth||!canvas.clientHeight)return
    // A fast screen, and nothing but the Earth moves: it glides by less than half a point, so working it out about 60 to 90
    // times a second is plenty. The film cards outside do get every picture the screen can show.
    // While you move the whole station and Earth are drawn. Where that would keep the card busy for more than a third of the
    // time, a fast screen gets every second picture: 60 to 90 a second.
    const calm_=!busyNow&&held>20&&earth.state.speed>0&&!keys.size&&!gliding()&&!(free&&steer.lengthSq()>0)
    if(last&&t-last<9.2&&!jumped&&trip>=1&&player===framed&&w===canvas.clientWidth&&h===canvas.clientHeight&&(calm_||heavy>beat_*.33)){
      if(cards){renderer.setRenderTarget(null);painter.again(renderer);cards=flights.draw(renderer,camera,zone===0);earth.after(true,still)}
      redraw();return
    }
    const again=resting;resting=false
    const elapsed=last?Math.min(.2,Math.max(0,(t-last)/1000)):0,dt=Math.min(.05,elapsed);last=t
    const axis=(a:string,b:string)=>Number(keys.has(a))-Number(keys.has(b))
    {const x=axis('arrowright','arrowleft'),y=axis('arrowup','arrowdown');if(x||y)turnBy(x*dt*1.5,y*dt*1.2)}
    if(free&&!document.pointerLockElement&&steer.lengthSq()>0)turnBy(steer.x*dt*1.9,-steer.y*dt*1.3)
    glide(still?9:dt)
    if(view.kind==='walk')stroll(dt)
    if(view.kind==='tour'&&trip>=1&&!still){const was=touring;touring+=Math.min(.1,elapsed);if(was<walkTime&&touring>=walkTime||touring>tourTime){if(touring>tourTime)touring=0;veil=1;jumped=true}else if(touring<walkTime&&touring>walkTime-.45||touring>tourTime-.45)canvas.style.opacity=String(Math.max(0,((touring<walkTime?walkTime:tourTime)-touring)/.45))}
    stood()
    const doors=model.openDoors(eye,still?9:dt);if(veil>0){veil=Math.max(0,veil-elapsed/.45);canvas.style.opacity=String(1-veil)}
    if(wings!==model.wings){const d=dt/9;model.foldWings(still||Math.abs(wings-model.wings)<d?wings:model.wings+Math.sign(wings-model.wings)*d)}
    if(trip<1){
      trip=Math.min(1,trip+elapsed/1.5);const e=trip*trip*trip*(trip*(trip*6-15)+10);camera.position.copy(fromEye).lerp(eye,e);camera.quaternion.copy(fromTurn).slerp(turn,e);fov=fromFov+(view.fov-fromFov)*e
    }else{camera.position.copy(eye);camera.quaternion.copy(turn);fov=view.fov}
    if(player!==framed||w!==canvas.clientWidth||h!==canvas.clientHeight){
      framed=player
      const watch=player?.closest?.('.watch')
      insetTop=watch?.querySelector<HTMLElement>('.watchStrip')?.offsetHeight??0
      insetBottom=watch?.querySelector<HTMLElement>('.asi-dock')?.offsetHeight??0
    }
    if(w!==canvas.clientWidth||h!==canvas.clientHeight){
      const fresh=w>0;w=canvas.clientWidth;h=canvas.clientHeight
      if(fresh)failed=hotAt=-1
      renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(8400000/(w*h)))*steps[level][2]);renderer.setSize(w,h,false);jumped=true
    }
    // Extend the frustum through the menu margins. Both the wall and the
    // iframe use this projection, which stays fixed when either menu fades.
    const safeHeight=Math.max(h*.5,h-insetTop-insetBottom)
    camera.aspect=w/safeHeight
    camera.fov=Math.min(108,T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(fov/2))*Math.max(1,1.45/camera.aspect))))
    camera.setViewOffset(w,safeHeight,0,-insetTop,w,h)
    const dolly=trip>=1 && (view.kind==='back'||view.kind==='sit'&&view.seat<cinemaSeats) &&
      framing.apply(camera,!!player&&playing,elapsed,reduce,player && view.kind==='back'?safeHeight:0)
    camera.updateMatrixWorld()
    // ---- light
    const pose=[...camera.matrixWorld.elements,...camera.projectionMatrix.elements,w,h].join();held=pose===heldPose&&!jumped?held+1:0;heldPose=pose
    // The restaurant looks the other way, so there the Earth is tipped the other way too. It turns over while you
    // are in the passage or the docking hall, which have no windows. From outside the station flies level.
    const p=-12,far_=view.kind==='outside'||view.kind==='tour'&&touring>=walkTime,over=far_?0:T.MathUtils.smoothstep(eye.z,8.9,14.3),tip_=far_?p-28:p+(-76-2*p)*over,turning=Math.abs(tip_-earth.state.pitch)>.01;earth.state.pitch=tip_
    const want=settings();earth.state.speed=reduce?0:7.8
    earth.advance(still?0:elapsed)
    if(!earth.ready){return}
    const goal=player&&playing?want.hush:0;hush+=(goal-hush)*(still||!frames?1:1-Math.exp(-dt*1.6))
    const sun=earth.light.sunTone.value,glow=earth.light.earthTone.value
    // Lamps light up by themselves when the sun has gone.
    const dark=1-T.MathUtils.smoothstep(sun.g,.05,1.4),lit=want.lamps*(.55+.45*dark)
    lampsNow=lampsNow<0||still?lit:lampsNow+(lit-lampsNow)*(1-Math.exp(-dt*1.4));light.globes.value=lampsNow
    // Where no daylight comes in, the lamps are as bright by day as by night.
    const gain=model.uniforms.lampGain.value as number[];boxNumbers.lamps.forEach((g,i)=>{const alone=[0,.8,0,1,1,.5,.5,0][i];gain[i]=g*(1+alone*(want.lamps*.72/Math.max(.02,lampsNow)-1))})
    sun.multiplyScalar(1-.80*hush);glow.multiplyScalar(1-.60*hush);earth.dimmer.value=1-.58*hush
    painter.uniforms.dimmer.value=earth.dimmer.value
    light.filmGain.value=1.5+1.2*hush+3.*dark;light.filmOn.value=film.film==='none'&&!player?0:1
    const tip=earth.state.pitch*Math.PI/180;light.tiltSin.value=Math.sin(tip);light.tiltCos.value=Math.cos(tip)
    const lively=film.update(still?0:elapsed)
    const flying=earth.state.speed>0
    const moving=!still&&(dolly||trip<1||keys.size>0||gliding()||gait.lengthSq()>0||(free&&steer.lengthSq()>0)||view.kind==='tour'||turning||doors||wings!==model.wings||veil>0||(view.kind==='walk'&&Math.abs(floor-feet.y)>.001)||Math.abs(goal-hush)>.004||Math.abs(lit-lampsNow)>.004),live=moving||!still&&flying
    busyNow=moving
    if(model.shown.fine!==level<2){model.shown.fine=level<2;model.refresh()}const lines_=canvas.height*Math.sqrt(finer());model.uniforms.pixelSize.value=2*Math.tan(camera.fov*Math.PI/360)/canvas.height;zone=zoneAt(camera.position);model.uniforms.expose.value=zone===7?.66+1.05*dark:1
    gain[7]=.2+.75*dark;model.uniforms.night.value=Math.sqrt(dark)*(zone===7||zone===1?1:.6)
    // ---- the picture
    if(timer&&asked&&gl.getQueryParameter(query!,gl.QUERY_RESULT_AVAILABLE)){if(!gl.getParameter(timer.GPU_DISJOINT_EXT)){const ms=gl.getQueryParameter(query!,gl.QUERY_RESULT)/1e6;load=load?load*.95+ms*.05:ms;if(askedWhole){heavy=heavy?heavy*.9+ms*.1:ms;tried(ms)}}asked=false}
    const time=timer&&!asked;if(time)gl.beginQuery(timer.TIME_ELAPSED_EXT,query!)
    const to=view.yaw.toFixed(5)+view.tilt.toFixed(5)+view.kind;if(to!==facing||trip<1)rest=0;facing=to
    // In a quick turn nobody sees the last detail of the ground, and the pictures before still hold it. Before the turn has come
    // to rest every point is there again. Walking does not count: the Earth is too far away to move by that. Nor do the clouds: they would show it.
    const brisk=!elapsed||trip<1?0:T.MathUtils.smoothstep(2*Math.acos(Math.min(1,Math.abs(turned.dot(camera.quaternion))))/elapsed,.2,.7)
    turned.copy(camera.quaternion);swift+=(brisk-swift)*(1-Math.exp(-dt*(brisk>swift?8:25)))
    earth.space.sky.share=earth.space.steady.share=steps[level][0];earth.space.steady.most=steps[level][3];earth.space.steady.ease=1-.45*swift
    model.solid.visible=model.glass.visible=false;model.proxy.visible=true;if(guests)guests.root.visible=false
    // The Earth asks how large the picture is: tell it how many points there are to draw.
    painter.scale=finer();(model.uniforms.finer.value as T.Vector2).set(painter.scale,Math.log2(painter.scale));const real=renderer.getDrawingBufferSize;if(painter.scale<1)renderer.getDrawingBufferSize=to=>real.call(renderer,to).multiplyScalar(painter.scale).ceil()
    hide()
    const calm=!live&&again,picture=earth.draw([model.solid,model.glass],live||calm,elapsed,calm?1/(rest+1):0,!live&&!calm)
    renderer.getDrawingBufferSize=real
    model.solid.visible=model.glass.visible=true;model.proxy.visible=false;earth.space.visible=false
    {
      const shifted=model.shadows(renderer,earth.light.sunWay.value,zone),glanced=model.look(renderer,zone,camera.position,!frames)
      // The guests live on, also when you sit still; from rooms without a view of the cinema they are not drawn.
      const here=!!guests?.on&&model.sees(zone);
      const due=!held||lively||shifted||glanced||moving||still||jumped||painter.waiting||(flying?relit(sun,glow):false)
      if(guests&&here){guests.root.visible=true;guests.update(again&&!live||still?0:Math.min(.1,elapsed),camera,lines_,view.kind==='sit'&&trip>=1?view.seat:-1,due)}
      alive=here&&guests!.busy;painter.crowd.value=here?1:0
      renderer.setRenderTarget(null)
      // The station itself stands still. Its mean is complete after some pictures; from then on it is only drawn again when its light has changed.
      if(due){idle_=0;shone.set([sun.r,sun.g,sun.b,glow.r,glow.g,glow.b])}
      // With guests in the picture and nothing else going on, only the part they sit in is drawn.
      const part=alive&&!due?guests!.part:null
      if(due||part){model.first(askedFirst=depthFirst());model.pick(camera,lines_,zone,part)}
      wholeBefore=whole_;whole_=due
      // Nobody moves but the guests: the station behind them is renewed some twenty times a second, for their shadows.
      const anew=due||t-calmAt>46,layers=alive&&!moving&&held>20&&!jumped&&!painter.waiting?{fresh:anew,only(what:'station'|'guests'|'all'){guests!.root.visible=what!=='station';const n=guests!.spots.length;model.bare(what==='guests',camera,guests!.spots,anew||n!==spotted);if(what==='guests')spotted=n}}:null
      if(layers?.fresh)calmAt=t
      painter.draw(renderer,scene,camera,picture??blank,due,jumped,doors||wings!==model.wings,part,layers)
      cards=flights.draw(renderer,camera,zone===0)
      if(guests)guests.root.visible=false
    }
    earth.space.visible=true;model.solid.visible=model.glass.visible=false;model.proxy.visible=true
    earth.after(live,still)
    if(time){gl.endQuery(timer.TIME_ELAPSED_EXT);asked=true;askedWhole=whole_;askedTrial=trialOf()}
    jumped=false
    placePlayer()

    if(++frames===1)options.onFirst?.()
    if(frames===2)earth.prepareLater()
    pace(elapsed)
    if(live||film.moving&&!still||alive){rest=0;redraw()}
    else{rest=again?rest+1:1;if(rest<painter.span+2){resting=true;redraw()}}
  }

  const moments:Record<string,[number,number]>={day:[262,9.6],dawn:[96,5.2],evening:[262,17.6],noon:[53,11.5],dusk:[312,19.2],edge:[8,22.5],night:[83,.2],storm:[257,16.6]}
  const settle=()=>{jumped=true;lampsNow=-1;model.again();earth.state.begun=false;redraw()}
  function goTo(name:string){const m=moments[name];if(!m)return;earth.jump(m[0],m[1]);settle()}

  let restore:(()=>void)|undefined
  function setPlayer(el:HTMLElement|null){
    if(el===player)return
    restore?.();restore=undefined
    player=el;placed=looked='';covered=false
    if(el){
      const attrs=['position','left','top','width','height','transform-origin','transform']
      const prev=attrs.map(k=>[k,el.style.getPropertyValue(k),el.style.getPropertyPriority(k)])
      restore=()=>{for(const [k,v,p] of prev)el.style.setProperty(k,v,p);el.removeAttribute('data-corner')}
      go(view.kind==='sit'&&view.seat<cinemaSeats&&![17,18].includes(view.seat)?'sit':'back',view.seat,true)
    }
    else framing.playback()
    film.show(el?'player':'none')
    jumped=true;redraw()
  }
  // Looking round with the mouse. Hold and drag, or click once and just move: the view goes where the mouse goes.
  // Drag direction is shared by touch and mouse. Free look keeps its edge steering.
  const scale=()=>2.25/Math.max(420,canvas.clientHeight)
  let clickTimer=0,firstDrag=false
  const cancelClick=()=>{clearTimeout(clickTimer);clickTimer=0}
  canvas.onpointerdown=e=>{if(drag!==-1||!e.isPrimary||e.button!==0)return;cancelClick();canvas.focus({preventScroll:true});if(!document.pointerLockElement){drag=e.pointerId;canvas.setPointerCapture(drag)}else letGo();ox=e.clientX;oy=e.clientY;gone=0}
  canvas.onpointermove=e=>{
    if(free&&drag===-1){
      if(document.pointerLockElement){const m=(k:number)=>clamp(k,-160,160);turnBy(m(e.movementX)*scale(),-m(e.movementY)*scale())}
      else{const m=(k:number)=>clamp(k,-90,90);if(lx!==null)turnBy(m(e.clientX-lx)*scale(),-m(e.clientY-ly)*scale());lx=e.clientX;ly=e.clientY;const near=(k:number)=>Math.sign(k)*Math.max(0,Math.abs(k)-.72)/.28;steer.set(near((e.clientX-canvas.getBoundingClientRect().left)/canvas.clientWidth*2-1),near((e.clientY-canvas.getBoundingClientRect().top)/canvas.clientHeight*2-1));redraw()}
      return
    }
    if(drag!==e.pointerId)return
    const dx=e.clientX-ox,dy=e.clientY-oy;gone+=Math.abs(dx)+Math.abs(dy);if(gone<3)return
    if(view.kind==='tour'){leave();return}
    ox=e.clientX;oy=e.clientY
    // Station stores clockwise yaw, opposite Classic's camera Euler.
    turnBy(dx*dragRate,-dy*dragRate)
  }
  canvas.onpointerleave=()=>steer.set(0,0)
  document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&free&&locked)letGo();locked=document.pointerLockElement===canvas},{signal})
  function takeHold(){
    free=true;lx=null;steer.set(0,0);canvas.dataset.free=''
    try{const p=canvas.requestPointerLock() as unknown as Promise<void>|undefined;p?.catch?.(()=>{})}catch{/* the page around this one may not allow it: then the cursor stays */}
  }
  canvas.onlostpointercapture=e=>{
    drag=-1;if(gone>5)return
    if(free){letGo();return}
    // Wait for a second click before taking pointer lock or choosing a seat.
    if(e.pointerType==='touch'||view.kind==='outside')pick(e)
    else clickTimer=window.setTimeout(()=>pick(e),320)
  }
  function pick(e:PointerEvent){
    // A click on a seat sits you down in it.
    v.set((e.clientX-canvas.getBoundingClientRect().left)/canvas.clientWidth*2-1,1-(e.clientY-canvas.getBoundingClientRect().top)/canvas.clientHeight*2,.5).unproject(camera).sub(camera.position).normalize();const d=v.clone();let best=90,id=-1
    const r=new T.Ray(),hit=new T.Vector3(),boxes={chair:new T.Box3(new T.Vector3(-.56,0,-.6),new T.Vector3(.56,.8,.6)),hanging:new T.Box3(new T.Vector3(-.72,-.58,-.52),new T.Vector3(.72,.15,.52)),daybed:new T.Box3(new T.Vector3(-.7,0,-.9),new T.Vector3(.7,.8,.9)),sack:new T.Box3(new T.Vector3(-.36,-.19,-.46),new T.Vector3(.36,.34,.46))}
    const somebody=new T.Box3(new T.Vector3(-.31,-.12,-.36),new T.Vector3(.31,.66,.36))
    seats.forEach((s,i)=>{const f=s.turn.clone().invert();r.origin.copy(camera.position).sub(s.at).applyQuaternion(f);r.direction.copy(d).applyQuaternion(f);if(view.kind==='sit'&&i===view.seat||s.at.distanceTo(camera.position)>12||(zoneAt(s.eye.clone().add(s.at))!==zone&&!(zone<3&&s.at.y>-1&&s.at.distanceTo(camera.position)<7)))return;const full=!!guests?.on&&guests.taken(i);if(r.intersectBox(full?somebody:boxes[s.kind],hit)){const l=hit.distanceTo(r.origin);if(l<best){best=l;id=i}}})
    if(id>=0&&guests?.on&&guests.taken(id)){guests.poke(id);redraw()}
    else if(id>=0)go('sit',id);else if(e.pointerType!=='touch'&&view.kind!=='outside'&&view.kind!=='tour')takeHold()
  }

  function zoom(k:number){
    if(!(k>0))return
    if(view.kind==='outside')view.far=clamp(view.far*k,16,150)
    else if(!(player && (view.kind==='back'||view.kind==='sit'&&view.seat<cinemaSeats) && framing.zoom(k)))view.fov=clamp(view.fov*k,14,108)
    redraw()
  }
  canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey)return
    e.preventDefault();zoom(wheelStep(e.deltaY))
  },{passive:false,signal})
  canvas.addEventListener('click',e=>{if(e.detail===1)firstDrag=gone>5},{signal})
  canvas.ondblclick=e=>{
    cancelClick()
    if(firstDrag||gone>5||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||
       canvas.closest?.('.asi-stage')?.querySelector('.asi-panel:not([hidden])'))return
    if(view.kind==='outside'&&!player){go(view.kind);return}
    reset()
    options.onReturnToFlow?.()
  }
  const press=(k:string,on:boolean)=>{if(on){keys.add(k);redraw()}else keys.delete(k)}
  function reset(){cancelClick();keys.clear();steer.set(0,0);letGo();drag=-1;last=0}
  canvas.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||!running||e.target!==canvas)return
    const k=e.key.toLowerCase()
    if(k==='escape')letGo()
    else if(k==='g'){if(!e.repeat)options.onToggle?.()}
    else if(k==='h')center()
    else if(['w','a','s','d','shift'].includes(k)){
      if(k.length===1&&view.kind!=='walk')go('walk')
      press(k,true)
    }else if(!lookKey(e,(yaw,pitch)=>turnBy(-yaw,pitch),zoom,center))return
    e.preventDefault();e.stopPropagation()
  },{signal})
  canvas.addEventListener('keyup',e=>press(e.key.toLowerCase(),false),{signal})
  canvas.addEventListener('blur',reset,{signal})
  window.addEventListener('blur',reset,{signal})
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(raf);raf=0;reset()}else redraw()
  },{signal})
  const flights=windowFlow(canvas,painter,signal)
  const observer=new ResizeObserver(redraw);observer.observe(canvas)
  cleanup=()=>{
    observer.disconnect();flights.dispose()
    canvas.onpointermove=canvas.onpointerdown=canvas.onlostpointercapture=canvas.onpointerleave=canvas.ondblclick=null
    reset();restore?.();player=null
    if(query)gl.deleteQuery(query)
    guests?.dispose();film.dispose()
  }
  earth.state.season='june';earth.state.km=400;earth.state.clouds=50
  earth.place();goTo('day');earth.setFlare('photo',.8)
  // The projected HTML player is the only picture. Keep the rig, cutout
  // and shader picture out of the window, including consent and corner mode.
  model.shown.screen=false;model.refresh()
  painter.uniforms.screenAt.value.z=1e6
  go('back',undefined,true)
  // Only what the station itself is drawn with. The Earth has made its own shaders ready (earth.jobs): here it would be built
  // once more, as a map that this flight never shows, and that is the largest shader of all. Nothing is ever drawn with the
  // colours of the stand-ins either.
  scene.remove(earth.space,model.proxy)
  const last_=painter.prepare(renderer,scene,camera)
  scene.add(earth.space,model.proxy)
  await last_
  check()
  return {film,view,go,center,playback(){framing.playback();redraw()},turnBy,press,zoom,goTo,invite,redraw,player:setPlayer,
    start(){last=0;redraw()},stop:reset,
    calm(value:boolean){if(guests)guests.settings.lively=!value;redraw()},
    get frames(){return frames}}
  }
}
export type StationScene=ReturnType<typeof createStation>
