import * as T from 'three'
import {createDraw} from './draw'
import {HybridOcean,waterDefaults} from '../study'
import {installWater} from '../seas'
import {cases} from '../seas-ui.mjs'
import preset from '../sunset.json'
import {Raft} from './buoy'
import {ripples} from './ripples'
import {attention,sightline} from './attention'
import {names,seated,clean,toy,type Loader} from './objects'
import {dome} from './dome'
import {controls} from './menu'

export type Options={onPresets?:(list:[string,string][])=>void,onPreset?:(id:string)=>void,hostQuality?:boolean,eco?:boolean,reduced?:boolean,watching?:boolean,gathered?:boolean,controls?:boolean,preset?:string,animals?:string[],resource?:Loader,retry?:number,onFriends?:(s:'loading'|'ready'|'missing')=>void,onError?:(e:unknown)=>void,
 calm?:boolean,raised?:boolean,center?:number,onLook?:(yaw:number,pitch:number,fov:number,zoomed:boolean)=>void}
export function mountOcean(host:HTMLElement,initial:Options={}){
 const options:Options={controls:true,preset:'lagoon',reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,...initial}
 const renderer=createDraw()
 const canvas=renderer.domElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.045,40000)
 const root=document.createElement('div')
 Object.assign(root.style,{position:'absolute',inset:'0',overflow:'hidden',pointerEvents:'none'})
 host.append(root);root.append(canvas)
 canvas.tabIndex=0;canvas.setAttribute('aria-label','Open ocean. Drag or use arrow keys to look around. Home resets the view.')
 Object.assign(canvas.style,{width:'100%',height:'100%',touchAction:'none',cursor:'grab',pointerEvents:'auto',display:'block'})
 const settingSun=new T.Vector4(0,0,0,0)
 const ocean=new HybridOcean({rollingSea:true}),sea=installWater(ocean,settingSun)
 const mesh=ocean.object.children[0] as T.Mesh<T.BufferGeometry,T.ShaderMaterial>
 const mat=mesh.material,u=mat.uniforms
 const sky=(ocean.object.children[1] as T.Mesh<T.BufferGeometry,T.ShaderMaterial>).material
 const movement=new T.Vector2()
 mat.uniforms.cloudMotion={value:movement}
 sky.fragmentShader=dome+sky.fragmentShader.replace('finishColor(mix(ordinary,cloudSky(d,clouds),weight()));',`
 vec3 skyBase=mix(ordinary,cloudSky(d,clouds),weight());
 if(cloudMotion.x>.001){
   vec4 cc=weatherMap(d);
   float dark=night();
   vec3 tint=mix(vec3(1.),vec3(.09,.136,.19),sea.y*sea.y);
   tint=mix(tint,vec3(.013,.023,.049),dark);
   vec3 bank=4.*cc.rgb*tint;
   float scatter=pow(1.-sea.y,3.)*cc.a;
   bank+=beam*scatter*(exp(-44.*gap)+5.*(1.-smoothstep(.006,.0075,gap)));
   skyBase=mix(skyBase,bank,cloudMotion.x*smoothstep(.002,.17,d.y));
 }
 finishColor(skyBase);`)
 mat.fragmentShader=dome+mat.fragmentShader.replace('col=mix(col,water,wSea);',`
 if(cloudMotion.x>.001&&R.y>.015){
   vec3 cloudLight=4.*weatherMap(R).rgb;
   water+=cloudLight*cloudMotion.x*(1.-sea.y)*(1.-night())*(.015+.072*roughF)*smoothstep(.015,.42,R.y);
 }
 col=mix(col,water,wSea);`)
 let weatherKey='',weatherTimer=0,amplitudes=new Float32Array()
 function bake(){
   if(!alive||options.eco||state.volume===0){movement.x=0;return}
   const k=[state.sun,state.azimuth,state.cover,state.cirrus,state.mist].join()
   if(k!==weatherKey){
     renderer.weather(u.sun.value,.42+.4*state.cover,state.cirrus,state.mist)
     weatherKey=k
   }
   movement.x=state.volume
 }
 const wakes=ripples(mat)
 const hemi=new T.HemisphereLight(0xfffaff,0x86bace,1.85),key=new T.DirectionalLight(0xfff1de,2)
 scene.add(ocean.object,hemi,key)
 const pools=new Map<string,Awaited<ReturnType<typeof seated>>>()
 const pending=new Set<string>(),missing=new Set<string>()
 const boats=[0,1,2,3,4].map(kind=>{
   const g=new T.Group(),body=toy(kind)
   body.position.y=.055;g.add(body);scene.add(g)
   return {g,body,sim:new Raft()}
 })
 let frameCount=0,alive=true,elapsed=0,stamp=0,req=0,yaw=0,tilt=0,zoom=0,paused=false,first=true
 const sunsetDuration=90
 let sunsetAge=0
 let approach=0,framing=options.watching?1:0
 let calmMix=0,lift=options.raised?1:0
 let lastYaw=NaN,lastTilt=NaN,lastFov=NaN,lastHeight=0
 let riders:string[]=[],state:Record<string,number>={},time=0
 function reportFriends(){
   const status=riders.some(id=>missing.has(id))?'missing':
     riders.some(id=>pending.has(id))?'loading':'ready'
   options.onFriends?.(status)
 }
 function allocate(){
   riders=(options.animals||[]).filter(n=>names.includes(n)).filter((v,i,a)=>a.indexOf(v)===i)
   for(const a of pools.values())a.root.removeFromParent()
   for(const boat of boats)boat.body.userData.rider=null
   let seat=0
   for(const id of riders){
     const n=id==='frog'?0:++seat
     const actor=pools.get(id)
     if(actor){
       boats[n].g.add(actor.root)
       boats[n].body.userData.rider=actor.root
       actor.root.position.set(n?0:Math.min(.301,camera.aspect*.287),n?.83:.292,n?-.18:-.695)
       actor.root.rotation.y=n?0:-.51
     }else if(!pending.has(id)&&!missing.has(id)&&options.resource){
       pending.add(id)
       seated(id,options.resource).then(a=>{
         if(!alive){clean(a.root);return}
         pending.delete(id);pools.set(id,a);allocate();paint(0)
       },()=>{
         if(!alive)return
         pending.delete(id);missing.add(id);reportFriends()
       }).catch(e=>{if(alive)options.onError?.(e)})
     }
   }
   boats.forEach(({g},i)=>g.visible=i<=seat)
   canvas.dataset.riders=riders.filter(id=>pools.has(id)).join(',')
   reportFriends()
 }
 const all:Record<string,[string,Record<string,number>]>={...cases as unknown as Record<string,[string,Record<string,number>]>,sunset:['Last light',preset]}
 if(!options.preset||!Object.hasOwn(all,options.preset))options.preset='lagoon'
 options.onPresets?.(Object.entries(all).map(([id,[label]])=>[id,label]))
 function change(reset=false){
   if(reset){
     sunsetAge=0
     const look=all[options.preset!]||all.lagoon
     const {eco,rollingSea,...defaults}=waterDefaults
     state={...defaults,volume:options.preset==='sunset'?0:1,cirrus:1,drift:1,depth:1,cover:0,sparkle:1,light:1,ev:preset.ev,frame:0,...look[1]}
     ocean.tune(state)
     const t=state.frame/60
     ocean.update(t-time,camera);time=t
   }
   ocean.setSettings({...state,rollingSea:true,eco:!!options.eco})
   amplitudes=u.wave.value.slice()
   const enabled=options.preset!=='sunset'||state.sun>3.4||state.sun<-.8||state.cover>0||state.depth<1||state.sparkle!==1
   sea.set(state.depth,state.cover,state.light,enabled?state.sparkle:-1)
   first=true
   clearTimeout(weatherTimer)
   if(reset||options.eco||!weatherKey||state.volume===0)bake()
   else weatherTimer=window.setTimeout(()=>{if(alive){bake();paint(0)}},170)
 }
 function paint(dt:number){
   if(!alive)return
   elapsed+=dt;time+=dt;movement.y=90*Math.sin(elapsed*.009*state.drift)
   ocean.update(dt,camera)
   const w=Math.min(1,camera.aspect/1.35)
   const targetGroup=options.gathered ? 1 : 0
   if(options.reduced)approach=targetGroup
   else approach+=T.MathUtils.clamp(targetGroup-approach,-dt/4.7,dt/4.2)
   framing=options.reduced?Number(!!options.watching):T.MathUtils.damp(framing,Number(!!options.watching),2.6,dt)
   // As the group comes together, ease the largest breakers down. Keep
   // short ripples, wind direction and phase intact. The shader and every
   // buoy sample must see the same amplitudes, including after a preset change.
   const calmTarget=options.gathered && options.calm!==false ? 1 : 0
   calmMix=options.reduced?calmTarget:T.MathUtils.damp(calmMix,calmTarget,1.35,dt)
   const shelter=1-(.65+.19*u.rolling.value)*T.MathUtils.smootherstep(calmMix,0,1)
   for(let j=3;j<amplitudes.length;j+=4){
     u.wave.value[j]=amplitudes[j]*(amplitudes[j-1]<2.52?shelter:1)
   }
   const lens=67+(1-w)*15
   lift=options.reduced?Number(!!options.raised):T.MathUtils.damp(lift,Number(!!options.raised),4,dt)
   // Keep the horizon just below the movie and clear its corners on narrow screens.
   const watchPitch=.36+.105*lift+.075*T.MathUtils.smoothstep(1.75-camera.aspect,0,.55)
     +(sea.w<0?.024:0) // leave room for the evening sun beneath the film
   const screenHeight=.916+8.7*Math.tan(watchPitch+.11)
   const cone=Math.min(1,camera.aspect*Math.tan(lens*Math.PI/360)/.92)
   wakes.begin(elapsed)
   for(let i=0;i<boats.length;i++){
     const {sim,g}=boats[i]
     if(!g.visible)continue
     const side=i%2?-1:1,far=i>2
     // Stagger the arrivals, then drift gently in a shallow arc around the viewer.
     const close=T.MathUtils.smootherstep(approach,(i-1)*.045,.86+i*.035)
     const spread=Math.min(1,camera.aspect/1.49)
     const idle=far ? 1.24+framing*1.65 : 1.50+framing*.47
     const snug=far ? 2.85 : 1.105
     const x=i?side*T.MathUtils.lerp(idle,snug,close)+(.145-.102*close)*Math.cos(elapsed*.42+i):0
     const reach=far ? 3.42+(1-spread)*.5 : 1.87
     const z=-4.97+(i?-T.MathUtils.lerp(far?5.65:3.23,reach,close)/Math.max(.43,w)
       +(.17-.114*close)*Math.sin(elapsed*.52+2*i):0)
     sim.step(u,g,x,z,i?-side*((far?.19:.36)+close*.24):0,elapsed,first?0:dt)
     // A loose mooring when gathered. Account for the rider leaning with
     // the swell, so a crest cannot carry their head across the movie.
     // Use the resting camera bearing, never chase the viewer's drag.
     if(i && close>0){
       const viewer=boats[0].sim.pos
       const distance=viewer.z-sim.pos.z-.89*sim.normal.z-.096
       const lateral=side*(sim.pos.x-viewer.x+.89*sim.normal.x)+(far?.09:.062)
       const narrow=T.MathUtils.smoothstep(1.7-camera.aspect,0,.32)
       const bearing=cone*(far?.91-.047*narrow:.77-.009*narrow)
       const freedom=cone*((far?.087:.103)-narrow*.065)
       const center=bearing*distance
       const slack=Math.max(.06,freedom*distance)
       const delta=lateral-center
       sim.pos.x+=side*close*(slack*Math.tanh(delta/slack)-delta)
       // Split the space between the two front tubes evenly. If they
       // converge on a crest, let each one drift back along its bearing
       // rather than shoving the second rider off the side of the screen.
       if(!far && boats[2].g.visible){
         const squeeze=Math.max(0,.97-side*(sim.pos.x-viewer.x))*close
         sim.pos.x+=side*squeeze
         sim.pos.z-=squeeze/bearing
       }
     }
     // Keep the 0.93 m tubes apart even when the underlying swell compresses.
     for(let pass=0;pass<3;pass++)for(let b=0;b<i;b++){
       const other=boats[b].sim.pos
       const dx=sim.pos.x-other.x,dz=sim.pos.z-other.z
       const distance=Math.hypot(dx,dz)
       if(distance<1.94 && distance>0){
         sim.pos.x+=dx*(1.94/distance-1)
         sim.pos.z+=dz*(1.94/distance-1)
       }
     }
     g.position.copy(sim.pos)
     wakes.emit(i,sim.pos,first?0:dt)
   }
   for(const id of riders){
     const actor=pools.get(id)
     if(!actor)continue
     const friend=boats.find((boat,n)=>n>0 && boat.g.visible && boat.g!==actor.root.parent)
     attention(actor,names.indexOf(id),boats[0].sim.pos,friend?.g,elapsed,approach,screenHeight)
   }
   const viewer=boats[0].sim,level=T.MathUtils.lerp(.19,.055,framing)*(1-.75*calmMix)
   camera.position.copy(viewer.pos)
   camera.position.y+=.916
   const target=T.MathUtils.lerp(-.302,watchPitch,framing)
   camera.rotation.set(T.MathUtils.clamp(target+tilt-level*viewer.normal.z,-1.47,1.46),yaw,-level*viewer.normal.x,'YXZ')
   camera.fov=T.MathUtils.clamp(lens+zoom,36,95)
   if(yaw!==lastYaw||tilt!==lastTilt||camera.fov!==lastFov||canvas.height!==lastHeight){
     lastYaw=yaw;lastTilt=tilt;lastFov=camera.fov;lastHeight=canvas.height
     options.onLook?.(Math.atan2(Math.sin(yaw),Math.cos(yaw)),tilt,camera.fov,!!zoom)
   }
   camera.updateProjectionMatrix()
   const sun=u.sun.value as T.Vector3,day=T.MathUtils.smoothstep(sun.y,-.3,.15)
   // Keep the atmospheric lighting at golden hour. Only the visible disc and
   // its reflection sink, easing to a half sunset without looping at the end.
   if(sea.w<0){
     sunsetAge=options.reduced?sunsetDuration:Math.min(sunsetDuration,sunsetAge+dt)
     const az=T.MathUtils.degToRad(state.azimuth)
     const el=T.MathUtils.degToRad(state.sun)*.5*(1-sunsetAge/sunsetDuration)**2
     settingSun.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el),.088)
   }else settingSun.w=0
   const weight=sea.w<0?0:Math.max(state.cover,T.MathUtils.smoothstep(sun.y,.06,.3),1-T.MathUtils.smoothstep(sun.y,-.3,-.016))
   const exp=T.MathUtils.lerp(ocean.exposureFor(camera)*2**(state.ev+1.65*T.MathUtils.smoothstep(state.sun,5,32)),2**state.ev,weight)
   renderer.toneMappingExposure=exp;ocean.setExposureHint(exp)
   key.position.set(sun.x,Math.abs(sun.y)+.38,sun.z)
   const power=(.23+.77*day)*2**state.ev/exp
   key.intensity=power*(3.25-2.45*state.cover);hemi.intensity=power*(1.73+.24*state.cover)
   key.color.set(day<.5?0x7abcdc:sun.y<.2?0xffac62:0xfff4e3)
   hemi.color.set(day<.5?0x779be5:sun.y<.2?0xffcbba:0xe6f4ff)
   renderer.render(scene,camera);frameCount++
   first=false
 }
 function resize(){
   const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight)
   const r=Math.min(devicePixelRatio,Math.sqrt((options.eco?921600:2073600)/(w*h)),2)
   camera.aspect=w/h;renderer.setSize(Math.round(w*r),Math.round(h*r));paint(0)
 }
 function tick(ts:number){
   req=0
   if(!alive||paused||options.reduced||document.hidden)return
   if(!stamp||ts-stamp>=(options.eco?31:14)){
     paint(stamp?Math.min(.075,(ts-stamp)/1000):0);stamp=ts
   }
   req=requestAnimationFrame(tick)
 }
 function play(){
   cancelAnimationFrame(req);stamp=0
   if(!paused&&!options.reduced&&alive&&!document.hidden)req=requestAnimationFrame(tick)
 }
 function set(p:Options){
   if(!alive)return
   if(p.preset!==undefined&&!Object.hasOwn(all,p.preset))return
   const mode=options.eco!==p.eco&&p.eco!==undefined,look=p.preset!==undefined&&p.preset!==options.preset
   if(p.center!==undefined||p.watching!==undefined && p.watching!==options.watching)yaw=tilt=zoom=0
   Object.assign(options,p)
   if(look||mode)change(look)
   if(look)options.onPreset?.(options.preset!)
   if(p.retry!==undefined)missing.clear()
   if(p.animals||p.resource||p.retry!==undefined)allocate()
   menu.sync(options,state,paused);resize();play()
 }
 function home(){yaw=tilt=zoom=0;paint(0)}
 const menu=controls(root,all,set,(k,v)=>{
   if(k==='home')home()
   else if(k==='reset'){change(true);home()}
   else if(k==='pause'){paused=!paused;options.reduced=false;play()}
   else{state[k]=v;change();paint(0)}
   menu.sync(options,state,paused)
 })
 let pointer=-1,lx=0,ly=0
 canvas.onpointerdown=e=>{pointer=e.pointerId;canvas.setPointerCapture(pointer);lx=e.clientX;ly=e.clientY}
 canvas.onpointermove=e=>{
   if(pointer!==e.pointerId)return
   yaw+=(e.clientX-lx)*.004;tilt=T.MathUtils.clamp(tilt+(e.clientY-ly)*.004,-1.26,1.57)
   lx=e.clientX;ly=e.clientY;paint(0)
 }
 canvas.onlostpointercapture=()=>pointer=-1
 canvas.ondblclick=home
 canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom+e.deltaY*.034,-28,20);paint(0)}
 canvas.onkeydown=e=>{
   if(e.key==='Home')home()
   else if(e.key.startsWith('Arrow')){
     yaw+=e.key==='ArrowRight'?-.13:e.key==='ArrowLeft'?.13:0
     tilt=T.MathUtils.clamp(tilt+(e.key==='ArrowUp'?.09:e.key==='ArrowDown'?-.09:0),-1.26,1.57)
     paint(0)
   }else return
   e.preventDefault();e.stopPropagation()
 }
 const observer=new ResizeObserver(resize)
 function dispose(){
   if(!alive)return
   alive=false;clearTimeout(weatherTimer);observer.disconnect();cancelAnimationFrame(req);document.removeEventListener('visibilitychange',play)
   for(const a of pools.values())clean(a.root)
   menu.dispose();pools.clear();ocean.dispose();clean(scene);renderer.dispose();root.remove()
 }
 try{
   allocate();change(true);menu.sync(options,state,paused);resize();observer.observe(host);play()
   document.addEventListener('visibilitychange',play)
 }catch(e){dispose();throw e}
 return {canvas,set,dispose,inspect:()=>({frameCount,time,approach,calmMix,sight:riders.map(id=>pools.has(id)?sightline(pools.get(id)!,boats[0].sim.pos):null),draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,resources:{...renderer.info.memory},boats:boats.filter(v=>v.g.visible).map(({sim})=>[...sim.pos.toArray(),...sim.normal.toArray(),sim.error]),view:camera.rotation.toArray(),state:{...state}})}
}
