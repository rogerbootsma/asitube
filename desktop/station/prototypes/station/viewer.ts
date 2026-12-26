import * as T from 'three'
import {createFilm,films,type Film} from '../classic/film'
import {createEarth,lapKm,nameOf,type Season} from '../planetoid/earth'
import {boxNumbers} from './light'
import {along,tourTime,walkTime} from './tour'
import {Painter} from './painter'
import {createGuests,type Guests} from './guests'
import {createModel,fetchModel,preparePatterns,shells} from './model'
import {cinemaSeats,front,places,screen,seats,zoneAt} from './plan'
const allSeats=seats

const get=<E extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as E
const params=new URLSearchParams(location.search),num=(k:string,d:number)=>params.has(k)?Number(params.get(k)):d
const canvas=document.querySelector('canvas')!,error=get('error'),clamp=T.MathUtils.clamp
const input=(id:string)=>get<HTMLInputElement>(id)
const marks:string[]=[],mark=(name:string)=>marks.push(name+' '+(performance.now()/1000).toFixed(1))
type View='sit'|'walk'|'place'|'outside'|'back'|'tour'

async function boot(){
  mark('page')
  const patience=setTimeout(()=>{if(!error.hidden&&marks.length>2)error.textContent='Preparing the Earth for your graphics card. Only the first visit takes this long, up to half a minute.'},5000)
  const context=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
  if(!context){error.textContent='This station needs WebGL 2. Turn on hardware acceleration and open the page again.';return}
  const gl=context
  const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:false})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.05,400)
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,still=params.has('still'),clean=params.has('clean'),only=params.get('only')
  let raf=0,open_=false
  const redraw=()=>{if(!raf&&!document.hidden)raf=requestAnimationFrame(frame)}
  const earth=createEarth(renderer,scene,camera,redraw,mark,true),film=createFilm(renderer,false)

  // ---- the cinema ------------------------------------------------------
  const light:Record<string,T.IUniform>={...earth.light,lampTone:{value:new T.Color(1,.60,.27)},globes:{value:0},filmGain:{value:1},filmOn:{value:0},beat:{value:0},film:{value:film.texture},tiltSin:{value:0},tiltCos:{value:1}}
  const painter=new Painter(light.film,screen,light.beat as T.IUniform<number>);painter.longest=22;painter.steady=!params.has('raw')
  const early=painter.prepare(renderer,shells(),camera).then(()=>mark('large shaders')).catch(()=>{})
  setTimeout(preparePatterns,30)
  const files=await fetchModel(p=>{if(!error.hidden)error.textContent=`Loading the station… ${Math.min(99,Math.round(p*100))}%`});mark('files')
  const model=await createModel(light,files,num('shadow',4096));mark('model')
  // The other chairs of the station: tables, bar, observatory and hotel rooms.
  for(const [name,label,high] of [['Dining chair | denim blue','Restaurant chair',1.17],['Bar stool | denim blue','Bar stool',1.42],['Club chair','Armchair',1.12]] as const)for(const c of model.chairs(name)){
    if(seats.some(s=>s.at.distanceTo(c.at)<.5))continue
    seats.push({id:seats.length,label,kind:'chair',at:c.at,turn:new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.atan2(-c.ahead.x,-c.ahead.z)),eye:new T.Vector3(0,high,.04)})
  }
  scene.add(model.solid,model.glass,model.proxy)
  const blank=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);blank.needsUpdate=true
  if(params.has('noglass'))model.glass.visible=false
  scene.traverse(o=>{o.matrixAutoUpdate=o===earth.space})

  // ---- the small guests on the low sacks: fetched when they are wanted -------
  let guests:Guests|null=null,wanted=false,coming=false
  async function invite(on:boolean){
    wanted=on;get('guests').setAttribute('aria-pressed',String(on));if(!clean)try{localStorage.setItem('station-creatures',on?'1':'0')}catch{/* a page may not be allowed to remember things */}
    if(guests){guests.show(on);jumped=true;model.refresh();redraw();return}
    if(!on||coming)return
    coming=true;get('guests').setAttribute('aria-busy','true')
    try{
      const g=await createGuests(renderer,model.uniforms,film,redraw,{lite:matchMedia('(pointer:coarse)').matches,...(still||params.has('cast')?{seed:num('cast',7)}:{})});g.settings.lively=!reduce||params.has('lively')
      scene.add(g.root);g.show(false);await painter.prepare(renderer,g.sample(),camera).catch(()=>{});guests=g;g.show(wanted);jumped=true
    }catch(e){console.warn('The creatures could not come: '+(e as Error).message);get('guests').setAttribute('aria-pressed','false');wanted=false;tell('The creatures could not come. Please try again.')}
    coming=false;get('guests').removeAttribute('aria-busy');redraw()
  }

  // ---- where you are ---------------------------------------------------
  const view={kind:'back' as View,seat:front,place:'door',yaw:0,tilt:0,far:19,fov:58}
  const feet=new T.Vector3(.0,1.5,7.4),eye=new T.Vector3(),turn=new T.Quaternion(),q=new T.Quaternion(),v=new T.Vector3(),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0)
  let floor=1.5,trip=1,fromEye=new T.Vector3(),fromTurn=new T.Quaternion(),fromFov=58,fov=58
  const keys=new Set<string>()
  // Looking round has some weight: `pull` is how far the view still has to turn, `spin` how fast it turns now.
  const pull={x:0,y:0},spin={x:0,y:0},gait=new T.Vector3()
  const turnBy=(x:number,y:number)=>{pull.x+=x;pull.y=clamp(view.tilt+pull.y+y,-1.5,1.5)-view.tilt;if(reduce)settleLook();redraw()}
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
    // Never fly through walls: between rooms the picture fades instead.
    const now=zoneAt(eye);if(trip<1&&now!==old&&!(now<3&&old<3&&Math.abs(fromEye.x)<1&&Math.abs(eye.x)<1)){trip=1;veil=1}
    if(trip>=1)jumped=true
    get('move').hidden=kind!=='walk'||clean
    if(kind==='walk'&&!hinted){hinted=true;tell(matchMedia('(pointer:coarse)').matches?'Drag to look round. The arrows walk.':'W A S D walks. Drag to look round, or click once and just move the mouse.')}
    for(const id of ['back','sit','walk','outside','tour'])get(id).setAttribute('aria-pressed',String(id===kind));get('places').setAttribute('aria-pressed',String(kind==='place'))
    for(const b of get('placeList').children)b.setAttribute('aria-pressed',String(kind==='place'&&(b as HTMLElement).dataset.place===view.place))
    redraw()
  }
  let veil=0
  // Free looking: after a click the view follows the mouse, until the next click.
  let drag=-1,ox=0,oy=0,gone=0,free=false,locked=false,lx:number|null=null,ly=0,hinted=false,hush_=0
  const steer=new T.Vector2()
  function letGo(){if(!free)return;free=false;steer.set(0,0);delete canvas.dataset.free;if(document.pointerLockElement)document.exitPointerLock()}
  function tell(text:string){if(clean||still)return;const h=get('hint');h.textContent=text;h.hidden=false;clearTimeout(hush_);hush_=window.setTimeout(()=>h.hidden=true,5200)}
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
      ray.set(screen.x+screen.half*(i/4-1),screen.y+screen.high*(j/2.5-1),screen.z).sub(eye);const far=ray.length();ray.divideScalar(far)
      if(seats.some((s,k)=>{
        if(view.kind==='sit'&&k===view.seat)return false
        const o=eye.clone().sub(s.at).applyQuaternion(flip[k]),d=ray.clone().applyQuaternion(flip[k])
        for(const [y0,y1,w,z] of s.kind==='hanging'?[[-.5,.10,.66,0]]:s.kind==='daybed'?[[.1,.72,.6,.6]]:s.kind==='sack'?guests?.on&&guests.taken(k)?[[-.19,.36,.40,.25],[.1,.62,.27,0]]:[[-.19,.36,.40,.25]]:[[.1,.72,.48,.2]]){const h=(z-o.z)/d.z;if(h<=0||h>far)continue;const x=o.x+d.x*h,y=o.y+d.y*h;if(Math.abs(x)<w&&y>y0&&y<y1)return true}
        return false
      }))n++
    }
    return n>2
  }
  let looked=''
  function placePlayer(){
    if(!player){looked='';return}
    const pose=[...camera.matrixWorld.elements,camera.fov,innerWidth,innerHeight].join(),moved=pose!==looked;looked=pose
    const w=innerWidth,h=innerHeight,{half,high:H2,x,y,z}=screen
    whole.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    const at=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>{corner.set(x+a*half,y+b*H2,z,1).applyMatrix4(whole);return [corner.x,corner.y,corner.w]})
    if(moved)covered=camera.position.z<=z+.05||at.some(c=>c[2]<.3)||blocked()
    if(player.hasAttribute('data-hidden')!==covered)player.toggleAttribute('data-hidden',covered)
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
  const steps=[[1,1,1],[.72,1,1],[.5,1,1],[.5,.82,1],[.42,.67,1],[.36,.5,1],[.33,.5,.75],[.3,.5,.5]] as const
  let fixed=num('scale',0),opened=0,level=Math.min(steps.length-1,num('level',0)),last=0,frames=0,rest=0,resting=false,w=0,h=0,facing='',slack=0,load=0,was=0,lampsNow=-1,hush=0,jumped=true
  const paces:number[]=[],timer=gl.getExtension('EXT_disjoint_timer_query_webgl2'),query=timer&&gl.createQuery();let asked=false,since=0,seen=0,raw=0,raws=0
  const speeds:Record<string,number>={still:0,real:7.8,lap:lapKm/600}
  const settings=()=>({lamps:input('lamps').valueAsNumber*.01,hush:input('hush').valueAsNumber*.01})
  function pace(elapsed:number){
    if(still||params.get('quality')==='full'||params.has('level')||!elapsed||frames<24||trip<1)return
    // A card that is far too slow should not have to prove it for long.
    paces.push(elapsed);if(paces.length<14)return
    const m=[...paces].sort((a,b)=>a-b)[paces.length>>1],idle=load>0&&load<m*550;if(paces.length<60&&(m<.036||idle))return
    paces.length=0
    slack=m<.0185||(idle&&load<m*330)?Math.max(1,slack+1):m>.025&&!idle?Math.min(-1,slack-1):0
    const last=steps.length-1,want=m>.036&&!idle?Math.min(last,level+(m>.09?4:m>.055?3:2)):slack<=-2?Math.min(last,level+1):slack>=6?Math.max(0,level-1):level
    if(want!==level){if(steps[want][2]!==steps[level][2])w=0;level=want;slack=0}
  }
  let skip='',each=false,zone=0,wings=1,alive=false
  function frame(t:number){
    raf=0
    // Never draw with a shader that the driver is still preparing: that blocks the
    // whole browser.
    if(!open_)return
    const again=resting;resting=false
    const elapsed=last?Math.min(.2,Math.max(0,(t-last)/1000)):0,dt=Math.min(.05,elapsed);last=t
    const axis=(a:string,b:string)=>Number(keys.has(a))-Number(keys.has(b))
    {const x=axis('arrowright','arrowleft'),y=axis('arrowup','arrowdown');if(x||y)turnBy(x*dt*1.5,y*dt*1.2)}
    if(free&&!document.pointerLockElement&&steer.lengthSq()>0)turnBy(steer.x*dt*1.9,-steer.y*dt*1.3)
    glide(still?9:dt)
    if(view.kind==='walk')stroll(dt)
    if(view.kind==='tour'&&trip>=1&&!still){const was=touring;touring+=Math.min(.1,elapsed);if(was<walkTime&&touring>=walkTime||touring>tourTime){if(touring>tourTime)touring=0;veil=1;jumped=true}else if(touring<walkTime&&touring>walkTime-.45||touring>tourTime-.45)canvas.style.opacity=String(Math.max(0,((touring<walkTime?walkTime:tourTime)-touring)/.45))}
    stood()
    const doors=model.openDoors(eye,still?9:dt);if(veil>0&&!clean){veil=Math.max(0,veil-elapsed/.45);canvas.style.opacity=String(1-veil)}
    if(wings!==model.wings){const d=dt/9;model.foldWings(still||Math.abs(wings-model.wings)<d?wings:model.wings+Math.sign(wings-model.wings)*d)}
    if(trip<1){
      trip=Math.min(1,trip+elapsed/1.5);const e=trip*trip*trip*(trip*(trip*6-15)+10);camera.position.copy(fromEye).lerp(eye,e);camera.quaternion.copy(fromTurn).slerp(turn,e);fov=fromFov+(view.fov-fromFov)*e
    }else{camera.position.copy(eye);camera.quaternion.copy(turn);fov=view.fov}
    if(w!==innerWidth||h!==innerHeight){
      w=innerWidth;h=innerHeight
      renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(8400000/(w*h)))*steps[level][2]);renderer.setSize(w,h,false);jumped=true
    }
    camera.aspect=w/h;camera.fov=Math.min(108,T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(fov/2))*Math.max(1,1.45/camera.aspect))));camera.updateProjectionMatrix();camera.updateMatrixWorld()
    // ---- light
    // The restaurant looks the other way, so there the Earth is tipped the other way too. It turns over while you
    // are in the passage or the docking hall, which have no windows. From outside the station flies level.
    const p=input('pitch').valueAsNumber,far_=view.kind==='outside'||view.kind==='tour'&&touring>=walkTime,over=far_?0:T.MathUtils.smoothstep(eye.z,8.9,14.3),tip_=far_?p-28:p+(-76-2*p)*over,turning=Math.abs(tip_-earth.state.pitch)>.01;earth.state.pitch=tip_
    const want=settings();earth.state.speed=still?0:speeds[get<HTMLSelectElement>('speed').value]??0
    earth.advance(still?0:elapsed)
    if(!earth.ready){return}
    const goal=film.film==='none'&&!player?0:want.hush;hush+=(goal-hush)*(still||!frames?1:1-Math.exp(-dt*1.6))
    const sun=earth.light.sunTone.value,glow=earth.light.earthTone.value
    // Lamps light up by themselves when the sun has gone.
    const dark=1-T.MathUtils.smoothstep(sun.g,.05,1.4),lit=want.lamps*(.55+.45*dark)
    lampsNow=lampsNow<0||still?lit:lampsNow+(lit-lampsNow)*(1-Math.exp(-dt*1.4));light.globes.value=lampsNow
    // Where no daylight comes in, the lamps are as bright by day as by night.
    const gain=model.uniforms.lampGain.value as number[];boxNumbers.lamps.forEach((g,i)=>{const alone=[0,.8,0,1,1,.5,.5,0][i];gain[i]=g*(1+alone*(want.lamps*.72/Math.max(.02,lampsNow)-1))})
    sun.multiplyScalar(1-.80*hush);glow.multiplyScalar(1-.60*hush);earth.dimmer.value=1-.58*hush
    painter.uniforms.dimmer.value=earth.dimmer.value
    light.filmGain.value=1.5+1.2*hush+3.*dark;light.filmOn.value=film.film==='none'&&!player?0:1;painter.uniforms.screenAt.value.z=light.filmOn.value?screen.z:1e6
    const tip=earth.state.pitch*Math.PI/180;light.tiltSin.value=Math.sin(tip);light.tiltCos.value=Math.cos(tip)
    const lively=film.update(still?0:elapsed)
    const flying=earth.state.speed>0
    const live=!still&&(flying||trip<1||keys.size>0||gliding()||gait.lengthSq()>0||(free&&steer.lengthSq()>0)||view.kind==='tour'||turning||doors||wings!==model.wings||veil>0||(view.kind==='walk'&&Math.abs(floor-feet.y)>.001)||Math.abs(goal-hush)>.004||Math.abs(lit-lampsNow)>.004)
    if(model.shown.fine!==level<2){model.shown.fine=level<2;model.refresh()}const lines_=canvas.height*Math.sqrt(fixed||steps[level][1]);model.uniforms.pixelSize.value=2*Math.tan(camera.fov*Math.PI/360)/canvas.height;zone=zoneAt(camera.position);model.pick(camera,lines_,zone);model.uniforms.expose.value=zone===7?.66+1.05*dark:1
    gain[7]=.2+.75*dark;model.uniforms.night.value=Math.sqrt(dark)*(zone===7||zone===1?1:.6)
    // ---- the picture
    if(timer&&asked&&gl.getQueryParameter(query!,gl.QUERY_RESULT_AVAILABLE)){if(!gl.getParameter(timer.GPU_DISJOINT_EXT)){const ms=gl.getQueryParameter(query!,gl.QUERY_RESULT)/1e6;raw=ms;raws++;load=load?load*.95+ms*.05:ms}asked=false}
    const time=timer&&!asked;if(time)gl.beginQuery(timer.TIME_ELAPSED_EXT,query!)
    const to=view.yaw.toFixed(5)+view.tilt.toFixed(5)+view.kind;if(to!==facing||trip<1)rest=0;facing=to
    earth.space.sky.share=earth.space.steady.share=steps[level][0]
    model.solid.visible=model.glass.visible=false;model.proxy.visible=true;if(guests)guests.root.visible=false
    // The Earth asks how large the picture is: tell it how many points there are to draw.
    painter.scale=fixed||steps[level][1];(model.uniforms.finer.value as T.Vector2).set(painter.scale,Math.log2(painter.scale));const real=renderer.getDrawingBufferSize;if(painter.scale<1)renderer.getDrawingBufferSize=to=>real.call(renderer,to).multiplyScalar(painter.scale).ceil()
    const calm=!live&&again,picture=only==='cinema'||skip==='earth'?null:earth.draw([model.solid,model.glass],live||calm,elapsed,calm?1/(rest+1):0,!live&&!calm)
    renderer.getDrawingBufferSize=real
    model.solid.visible=skip!=='model';model.glass.visible=!params.has('noglass')&&skip!=='glass'&&skip!=='model';if(model.shown.small!==(skip!=='small')){model.shown.small=skip!=='small';model.refresh()}model.proxy.visible=false;earth.space.visible=false
    if(only!=='earth'){
      if(each)model.again()
      const shifted=model.shadows(renderer,earth.light.sunWay.value,zone),glanced=model.look(renderer,zone,camera.position,!frames);model.pick(camera,lines_,zone)
      // The guests live on, also when you sit still; from rooms without a view of the cinema they are not drawn.
      const here=!!guests?.on&&model.sees(zone);if(guests&&here){guests.root.visible=true;guests.update(again&&!live||still?0:Math.min(.1,elapsed),camera,lines_,view.kind==='sit'&&trip>=1?view.seat:-1)}
      alive=here&&guests!.busy;painter.crowd.value=here?1:0
      renderer.setRenderTarget(null)
      painter.draw(renderer,scene,camera,picture??blank,lively||flying||shifted||glanced||live||still||alive,jumped,doors||wings!==model.wings)
      if(guests)guests.root.visible=false
    }
    earth.space.visible=true;model.solid.visible=model.glass.visible=false;model.proxy.visible=true
    if(only!=='cinema')earth.after(live,still)
    if(time){gl.endQuery(timer.TIME_ELAPSED_EXT);asked=true}
    jumped=false
    placePlayer()
    if(!frames){error.hidden=true;clearTimeout(patience);opened=performance.now()/1000;get('meter').title=marks.join(' · ')}
    if(++frames===2)earth.prepareLater()
    pace(elapsed)
    if(input('counter').checked){seen++;if(t-since>700){get('meter').textContent=`${Math.round(seen*1000/(t-since))} fps${load?` · card ${load.toFixed(1)} ms`:''} · ${canvas.width} × ${canvas.height} · opened in ${opened.toFixed(1)} s`;since=t;seen=0}}
    if(!benching&&input('counter').checked)get('meter').hidden=false
    if(t-was>400){was=t;const deg=earth.state.flown/lapKm*360%360;get('whereLabel').textContent=nameOf(deg);if(document.activeElement!==get('where'))input('where').value=String(Math.floor(deg));const m=earth.state.minutes,two=(k:number)=>String(Math.floor(k)).padStart(2,'0');get('sunLabel').textContent=two(m/60)+':'+two(m%60);if(document.activeElement!==get('sun'))input('sun').value=String(Math.floor(m))}
    if(live||film.moving&&!still||alive){rest=0;redraw()}
    else{rest=again?rest+1:1;if(rest<painter.span+2){resting=true;redraw()}}
  }

  // Shift + B: what each part costs on this card. Short bursts with rests.
  async function bench(){
    const px=new Uint8Array(4),wait=(ms:number)=>new Promise(r=>setTimeout(r,ms)),out:string[]=[]
    const timed=async(name:string,without:string,shadowToo=false)=>{
      const times:number[]=[];skip=without
      while(times.length<42){const start=performance.now();for(let i=0;performance.now()-start<160||i<4;i++){const t=performance.now();if(shadowToo)model.again();jumped=true;frame(last+16);cancelAnimationFrame(raf);raf=0;gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>2)times.push(performance.now()-t)}await wait(330)}
      out.push(name+' '+times.sort((a,b)=>a-b)[times.length>>1].toFixed(1));get('meter').textContent=out.join(' · ')+' ms'
    }
    input('counter').checked=false;get('meter').hidden=false;const meter=get('meter');benching=true
    await timed('all','');await timed('no Earth','earth');await timed('no glass','glass');await timed('no model','model');await timed('no hair and leaves','small');await timed('with new shadows','',true)
    skip='';benching=false;meter.hidden=false;jumped=true
  }
  let benching=false
  // For tests: the middle time of a few full pictures, with the card finished each time.
  async function time(n:number){
    const px=new Uint8Array(4),one=async(without:string)=>{const l:number[]=[];skip=without;for(let i=0;i<n+3;i++){const t=performance.now();view.yaw+=i&1?.0004:-.0004;frame(last+16);cancelAnimationFrame(raf);raf=0;gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>2)l.push(performance.now()-t)}skip='';await new Promise(r=>setTimeout(r,250));return l.sort((a,b)=>a-b)[l.length>>1].toFixed(2)}
    benching=true;const r=`all ${await one('')} no-Earth ${await one('earth')} no-model ${await one('model')} no-glass ${await one('glass')} ms`;benching=false;jumped=true;redraw();return r
  }
  // One raw picture as you see it while moving, turned a little: for judging flicker.
  const moving=(by:number)=>new Promise<Blob|null>(r=>{view.yaw+=by;keys.add('test');jumped=false;frame(last+16);keys.delete('test');cancelAnimationFrame(raf);raf=0;canvas.toBlob(r,'image/png')})
  // A picture of what is on the canvas right now.
  const photo=()=>new Promise<Blob|null>(r=>{frame(last+16);cancelAnimationFrame(raf);raf=0;canvas.toBlob(r,'image/jpeg',.92);redraw()})

  // ---- controls ----------------------------------------------------------
  // Degrees along the flight, hour there.
  const moments:Record<string,[number,number]>={day:[262,9.6],dawn:[96,5.2],evening:[262,17.6],noon:[53,11.5],dusk:[312,19.2],edge:[8,22.5],night:[83,.2],storm:[257,16.6]}
  const moment=get<HTMLSelectElement>('moment'),settle=()=>{jumped=true;lampsNow=-1;model.again();earth.state.begun=false;redraw()}
  function goTo(name:string){const m=moments[name];if(!m)return;earth.jump(m[0],m[1]);settle()}
  moment.onchange=()=>goTo(moment.value)
  input('sun').oninput=()=>{moment.value='';earth.state.minutes=input('sun').valueAsNumber;settle()}
  input('where').oninput=()=>{moment.value='';earth.jump(input('where').valueAsNumber);settle()}
  const knobs=()=>{
    earth.state.km=input('height').valueAsNumber;earth.state.clouds=input('clouds').valueAsNumber
    get('heightLabel').textContent=input('height').value+' km';get('pitchLabel').textContent=input('pitch').value+'°';get('cloudsLabel').textContent=input('clouds').value+'%'
    get('lampsLabel').textContent=input('lamps').value+'%';get('hushLabel').textContent=input('hush').value+'%'
    earth.place();jumped=true;redraw()
  }
  for(const id of ['height','pitch','clouds','lamps','hush','counter'])input(id).oninput=knobs
  input('counter').addEventListener('input',()=>{get('meter').hidden=!input('counter').checked})
  get<HTMLSelectElement>('speed').onchange=get<HTMLSelectElement>('season').onchange=()=>{earth.state.season=get<HTMLSelectElement>('season').value as Season;settle()}
  const strip=get('films'),own=input('own'),video=document.createElement('video');video.loop=true;video.muted=true;video.playsInline=true
  let standIn:HTMLElement|undefined,tick=0
  const setPlayer=(el:HTMLElement|null)=>{player=el;placed='';if(!el)film.show('none');model.shown.screen=!!el||film.film!=='none';model.refresh();jumped=true;redraw()}
  function choose(name:string){
    if(standIn&&name!=='player'){clearInterval(tick);standIn.remove();standIn=undefined;setPlayer(null)}
    if(name==='own'){own.click();return}
    if(name==='player'){
      if(standIn)return
      standIn=Object.assign(document.createElement('div'),{className:'player',innerHTML:'<p><b>Your YouTube player</b>16:9, always this place</p>'});canvas.after(standIn);setPlayer(standIn)
      let a=0;const colors=()=>{a+=.12;const z=Array.from({length:30},(_,i)=>{const k=(i-6)/3|0,c=(i%3);return .28+.27*Math.sin(a+k*.7+c*2.1)});film.glow(z);const s=(k:number)=>`rgb(${[0,1,2].map(c=>Math.round(255*Math.pow(z[6+k*3+c],1/2.2))).join()})`;standIn!.style.background=`linear-gradient(120deg,${s(0)},${s(3)},${s(7)})`;redraw()}
      colors();tick=window.setInterval(colors,120)
    }else film.show(name as Film)
    model.shown.screen=name!=='none';model.refresh();jumped=true
    for(const b of strip.children)b.setAttribute('aria-pressed',String((b as HTMLElement).dataset.film===name))
    redraw()
  }
  own.onchange=()=>{const f=own.files?.[0];if(!f)return;video.src=URL.createObjectURL(f);void video.play();film.video(video);model.shown.screen=true;model.refresh();jumped=true;for(const b of strip.children)b.setAttribute('aria-pressed',String((b as HTMLElement).dataset.film==='own'));redraw()}
  for(const [id,name] of [...Object.entries(films),['own','Your own video'],['player','Where YouTube goes']]){const b=document.createElement('button');b.textContent=name;b.dataset.film=id;b.onclick=()=>choose(id);strip.append(b)}
  const panels=['places','film','space'],open=(id:string|null)=>{for(const p of panels){const on=p===id&&get(p+'Panel').hidden;get(p+'Panel').hidden=!on;get(p).setAttribute('aria-expanded',String(on))}}
  for(const p of panels)get(p).onclick=()=>open(p)
  for(const [id,p] of Object.entries(places)){const b=document.createElement('button');b.textContent=p.name;b.dataset.place=id;b.onclick=()=>{open(null);go('place',id)};get('placeList').append(b)}
  get('guests').onclick=()=>void invite(!wanted)
  input('wings').oninput=()=>{wings=input('wings').checked?1:0;redraw()}
  input('ship').oninput=()=>{model.shown.ship=input('ship').checked;model.refresh();jumped=true;redraw()}
  for(const id of ['back','sit','walk','outside','tour'] as View[])get(id).onclick=()=>{open(null);go(id)}
  const chrome=(on:boolean)=>{document.querySelector('nav')!.hidden=!on;get('show').hidden=on||clean;open(null);get('move').hidden=view.kind!=='walk'||!on}
  get('hide').onclick=()=>chrome(false);get('show').onclick=()=>chrome(true)
  // Looking round with the mouse. Hold and drag, or click once and just move: the view goes where the mouse goes.
  // From outside you still take hold of the station itself, and a finger still pushes the picture.
  const scale=()=>2.25/Math.max(420,innerHeight)
  canvas.onpointerdown=e=>{if(drag!==-1)return;open(null);if(!document.pointerLockElement){drag=e.pointerId;canvas.setPointerCapture(drag)}else letGo();ox=e.clientX;oy=e.clientY;gone=0}
  canvas.onpointermove=e=>{
    if(free&&drag===-1){
      if(document.pointerLockElement){const m=(k:number)=>clamp(k,-160,160);turnBy(m(e.movementX)*scale(),-m(e.movementY)*scale())}
      else{const m=(k:number)=>clamp(k,-90,90);if(lx!==null)turnBy(m(e.clientX-lx)*scale(),-m(e.clientY-ly)*scale());lx=e.clientX;ly=e.clientY;const near=(k:number)=>Math.sign(k)*Math.max(0,Math.abs(k)-.72)/.28;steer.set(near(e.clientX/innerWidth*2-1),near(e.clientY/innerHeight*2-1));redraw()}
      return
    }
    if(drag!==e.pointerId)return
    const dx=e.clientX-ox,dy=e.clientY-oy;gone+=Math.abs(dx)+Math.abs(dy);if(gone<3)return
    if(view.kind==='tour'){leave();return}
    ox=e.clientX;oy=e.clientY
    if(view.kind==='outside'){const k=3.4/Math.max(360,innerHeight);turnBy(dx*k,-dy*k)}
    else{const k=e.pointerType==='touch'?-1.7/Math.max(360,innerHeight):scale();turnBy(dx*k,-dy*k)}
  }
  canvas.onpointerleave=()=>steer.set(0,0)
  document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&free&&locked)letGo();locked=!!document.pointerLockElement})
  function takeHold(){
    free=true;lx=null;steer.set(0,0);canvas.dataset.free='';tell('Move the mouse to look round. Click or Esc to let go.')
    try{const p=canvas.requestPointerLock() as unknown as Promise<void>|undefined;p?.catch?.(()=>{})}catch{/* the page around this one may not allow it: then the cursor stays */}
  }
  canvas.onlostpointercapture=e=>{
    drag=-1;if(gone>5)return
    if(free){letGo();return}
    // A click on a seat sits you down in it.
    v.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,.5).unproject(camera).sub(camera.position).normalize();const d=v.clone();let best=90,id=-1
    const r=new T.Ray(),hit=new T.Vector3(),boxes={chair:new T.Box3(new T.Vector3(-.56,0,-.6),new T.Vector3(.56,.8,.6)),hanging:new T.Box3(new T.Vector3(-.72,-.58,-.52),new T.Vector3(.72,.15,.52)),daybed:new T.Box3(new T.Vector3(-.7,0,-.9),new T.Vector3(.7,.8,.9)),sack:new T.Box3(new T.Vector3(-.36,-.19,-.46),new T.Vector3(.36,.34,.46))}
    const somebody=new T.Box3(new T.Vector3(-.31,-.12,-.36),new T.Vector3(.31,.66,.36))
    seats.forEach((s,i)=>{const f=s.turn.clone().invert();r.origin.copy(camera.position).sub(s.at).applyQuaternion(f);r.direction.copy(d).applyQuaternion(f);if(view.kind==='sit'&&i===view.seat||s.at.distanceTo(camera.position)>12||(zoneAt(s.eye.clone().add(s.at))!==zone&&!(zone<3&&s.at.y>-1&&s.at.distanceTo(camera.position)<7)))return;const full=!!guests?.on&&guests.taken(i);if(r.intersectBox(full?somebody:boxes[s.kind],hit)){const l=hit.distanceTo(r.origin);if(l<best){best=l;id=i}}})
    if(id>=0&&guests?.on&&guests.taken(id)){guests.poke(id);redraw()}
    else if(id>=0)go('sit',id);else if(e.pointerType!=='touch'&&view.kind!=='outside'&&view.kind!=='tour')takeHold()
  }
  canvas.addEventListener('wheel',e=>{e.preventDefault();if(view.kind==='outside')view.far=clamp(view.far*Math.exp(e.deltaY*.0011),16,150);else view.fov=clamp(view.fov*Math.exp(e.deltaY*.0009),14,95);redraw()},{passive:false})
  canvas.ondblclick=()=>{if(view.kind==='outside')go(view.kind)}
  const press=(k:string,on:boolean)=>{if(on){keys.add(k);redraw()}else keys.delete(k)}
  for(const b of document.querySelectorAll<HTMLButtonElement>('[data-key]')){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(b.dataset.key!,true)};b.onlostpointercapture=()=>press(b.dataset.key!,false)}
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||(e.target as HTMLElement).matches('input,select'))return
    const k=e.key.toLowerCase()
    if(k==='b'&&e.shiftKey){if(!benching)void bench();return}
    if(k==='h'&&!e.repeat)chrome(document.querySelector('nav')!.hidden)
    else if(k==='escape'){if(free)letGo();else if(document.querySelector('nav')!.hidden)chrome(true);else open(null)}
    else if(k==='g'&&!e.repeat)void invite(!wanted)
    else if(k==='home')go('sit')
    else if(['w','a','s','d'].includes(k)&&view.kind!=='walk'&&!e.repeat){go('walk');press(k,true)}
    else if(k.startsWith('arrow')||'wasd'.includes(k)||k==='shift'){e.preventDefault();press(k,true)}
  })
  addEventListener('keyup',e=>press(e.key.toLowerCase(),false));addEventListener('blur',()=>{keys.clear();steer.set(0,0)});addEventListener('resize',redraw)
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0}else redraw()})
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();error.hidden=false;error.textContent='Restoring the station…'})

  // ---- start -------------------------------------------------------------
  if(reduce)get<HTMLSelectElement>('speed').value='still'
  for(const id of ['height','pitch','clouds','lamps','hush','speed','season'])if(params.has(id))input(id).value=params.get(id)!
  input('counter').checked=params.has('fps')
  earth.state.season=get<HTMLSelectElement>('season').value as Season
  knobs();goTo(params.get('moment')??'day')
  if(params.has('lap')||params.has('time'))earth.jump(num('lap',262),num('time',9.6))
  earth.setFlare((params.get('flare')??'photo') as 'photo',.8)
  choose(params.get('show')??'none')
  if(params.has('at'))film.seek(num('at',0))
  if(params.has('wings')){wings=num('wings',1);input('wings').checked=wings>.5;model.foldWings(wings)}
  if(params.has('ship')){model.shown.ship=params.get('ship')!=='0';input('ship').checked=model.shown.ship}
  const start=params.get('view')??'back';if(places[start])go('place',start,true);else go(start as View,num('seat',view.seat),true)
  if(params.has('yaw'))view.yaw=num('yaw',0);if(params.has('tilt'))view.tilt=num('tilt',0);if(params.has('far'))view.far=num('far',69);if(params.has('fov'))view.fov=num('fov',60)
  if(params.has('foot')){const [x,z,y]=params.get('foot')!.split(',').map(Number);const p=ground.near(x,z,y??0);if(p){feet.copy(p);floor=p.y}}
  if(params.has('eye')){const l=params.get('eye')!.split(',').map(Number);places.free={name:'',eye:[l[0],l[1],l[2]],look:[l[3],l[4],l[5]],fov:l[6]??60};go('place','free',true)}
  if(clean)chrome(false)
  await early;await painter.prepare(renderer,scene,camera).catch(()=>{});mark('station shaders');open_=true
  Object.assign(window,{moon:{time,photo,moving,skip:(s:string)=>{skip=s},fresh:(on:boolean)=>{each=on},fix:(s:number,l=level)=>{fixed=s;level=l;w=0;redraw()},step:(by:number)=>{view.yaw+=by;frame(last+16);cancelAnimationFrame(raf);raf=0},touring:(t:number)=>{touring=t;redraw()},camera,model,feet,keys,places,renderer,gl,earth,painter,film,view,seats,go,player:setPlayer,invite,get guests(){return guests},glowing:(z:ArrayLike<number>)=>{film.glow(z);redraw()},redraw,get status(){return {raw,raws,frames,rest,level,load,ready:earth.ready,width:canvas.width,height:canvas.height,minutes:earth.state.minutes,sun:earth.light.sunTone.value.toArray(),way:earth.light.sunWay.value.toArray(),triangles:model.triangles,drawn:Math.round(model.count),zone}}}})
  redraw();void earth.jobs.then(redraw)
  // Once the station stands, the guests come in, unless you sent them away last time.
  let stay=!still;try{stay=stay&&localStorage.getItem('station-creatures')!=='0'}catch{/* no memory: they come */}
  if(params.has('creatures'))stay=params.get('creatures')!=='0'
  if(stay)await invite(true)
}
boot().catch(e=>{error.hidden=false;error.textContent='The station could not open: '+(e as Error).message;throw e})
