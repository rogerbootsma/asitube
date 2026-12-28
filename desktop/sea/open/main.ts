import * as T from './mini'
import {dragRate,lookHelp,lookKey,wheelStep} from '../../look'
import {createDraw,type Boat,type Guest} from './draw'
import {attention,sightline} from './attention'
import {names,seated,clean,type Loader} from './friends'
import {presets,compose,places,times,weathers,old,type State,type Choice} from './presets'
import {floatNames,floatColors,inflate,parse} from './floats'
import {controls} from './menu'
export type Options={onPresets?:(list:[string,string][])=>void,onPreset?:(id:string)=>void,hostQuality?:boolean,eco?:boolean,reduced?:boolean,watching?:boolean,gathered?:boolean,controls?:boolean,preset?:string,animals?:string[],resource?:Loader,produce?:Record<string,string>,character?:(id:string)=>Promise<Guest>,retry?:number,onFriends?:(s:'loading'|'ready'|'missing')=>void,onError?:(e:unknown)=>void,
 // Which float each friend and the viewer ("you") rides, for example {tiger:'swan:1'}.
 // Fetches the island (island.js) the first time it is wanted.
 land?:()=>Promise<{island:(...a:any[])=>any}>,
 // Fetches the clouds of the Cloud House (skies.js) the first time a weather asks for them.
 skies?:()=>Promise<{skies:(...a:any[])=>any}>,
 // Fetches galaxy, stars and moon (night.js) at the first dusk.
 nights?:()=>Promise<{night:(...a:any[])=>any}>,
 // Fetches the sounds (sound.js) once somebody wants to hear them. sound: wanted or not; it starts with the first touch of the page.
 sounds?:()=>Promise<{sound:(ctx:any)=>any}>,sound?:boolean,volume?:number,filmPaused?:boolean,onSound?:(on:boolean,volume:number)=>void,
 // Where the gang is, with or without island, and when. preset is the weather. Beach brings the island along.
 place?:string,island?:boolean,time?:string,onScene?:(now:Choice&{shown:boolean,landMissing:boolean})=>void,onChoices?:(all:{places:[string,string][],times:[string,string][],weathers:[string,string][]})=>void,
 // From the live site: smaller waves while a film plays, the film higher up, back to the middle, and where the viewer looks.
 calm?:boolean,raised?:boolean,center?:number,onLook?:(yaw:number,pitch:number,fov:number,zoomed:boolean)=>void,
 floats?:Record<string,string>,onFloats?:(floats:Record<string,string>)=>void,onCatalogue?:(list:{id:string,name:string,colors:{name:string,color:string}[]}[])=>void}
const FAVOURITE:Record<string,string>={you:'ring',tiger:'flamingo',dog:'duck',monkey:'clownfish',gorilla:'turtle'}
const {lerp,clamp,damp,smootherstep,smoothstep}=T.MathUtils
export function mountOcean(host:HTMLElement,initial:Options={}){
 const options:Options={controls:true,preset:'lagoon',reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,...initial}
 options.floats={...FAVOURITE,...initial.floats}
 const root=document.createElement('div')
 Object.assign(root.style,{position:'absolute',inset:'0',overflow:'hidden',pointerEvents:'none'})
 let quality=!!options.eco,draw=createDraw(quality)
 const canvas=draw.domElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.045,40000)
 host.append(root);root.append(canvas)
 canvas.tabIndex=0;canvas.setAttribute('aria-label','Open Sea. '+lookHelp+' Click the water to make a splash.')
 Object.assign(canvas.style,{width:'100%',height:'100%',touchAction:'none',cursor:'grab',pointerEvents:'auto',display:'block'})
 type Rider=Awaited<ReturnType<typeof seated>>&{guest?:Guest,model?:T.Group}
 const pools=new Map<string,Rider>(),pending=new Set<string>(),missing=new Set<string>()
 const skins=new Map<string,T.Mesh>(),todo=new Set<string>()
 type Hull=Boat&{skin:string,at:T.Vector3,up:T.Vector3,fall:number,roll:T.Vector2,old:T.Vector3,speed:number,error:number,spin:number,turn:number,off:T.Vector2,drive:T.Vector2,gx:number,gz:number}
 const boats:Hull[]=[0,1,2,3,4].map(index=>{
   const g=new T.Group();scene.add(g)
   return {g,index,rider:null,skin:'',at:new T.Vector3(),up:new T.Vector3(0,1,0),fall:0,roll:new T.Vector2(),old:new T.Vector3(),speed:0,error:0,spin:0,turn:0,off:new T.Vector2(),drive:new T.Vector2(),gx:0,gz:0}
 })
 let frameCount=0,alive=true,elapsed=0,stamp=0,req=0,yaw=0,tilt=0,zoom=0,paused=false,first=true,settle=true,blank=true
 let risen=0,lost=false,own:State={},age=0,sent=false,asking=false,dusk=false
 let calmMix=0,lift=options.raised?1:0,seen=['']
 let approach=0,framing=options.watching?1:0,riders:string[]=[],time=40
 const spots=options.land?places:places.slice(1),known=(p:string|undefined)=>weathers.some(w=>w[0]===p)
 const now:Choice={place:'shallow',island:!!options.land,time:'day',preset:'lagoon'}
 // Take over what is known, bring it into a shape that exists, and remember it.
 function choose(p:Options){
   const past=p.preset!==undefined&&Object.hasOwn(old,p.preset)?old[p.preset]:{},n={...now}
   if(known(p.preset))n.preset=p.preset!
   Object.assign(n,past)
   if(spots.some(s=>s[0]===p.place))n.place=p.place!
   if(p.time!==undefined&&Object.hasOwn(times,p.time))n.time=p.time
   if(p.island!==undefined){n.island=!!p.island&&!!options.land;if(!n.island&&n.place==='beach'&&p.place===undefined)n.place='shallow'}
   if(!spots.some(s=>s[0]===n.place))n.place='shallow'
   // Northern lights need a dark sky.
   if(n.preset==='aurora'&&n.time!=='night'){if(p.time!==undefined&&!known(p.preset))n.preset='lagoon';else n.time='night'}
   const same=(['place','island','time','preset'] as const).every(k=>n[k]===now[k])
   Object.assign(now,n);Object.assign(options,now)
   return !same
 }
 choose(options)
 const scene_=()=>({...now,shown:now.island||now.place==='beach',landMissing:lost})
 let state:State=compose(now),goal:State={...state},from:State|null=null,blend=1,rush=0
 options.onPresets?.(weathers)
 options.onChoices?.({places:spots,times:Object.entries(times).map(([id,[label]])=>[id,label]),weathers})
 options.onCatalogue?.(floatNames.map(([id,name])=>({id,name,colors:floatColors(id)})))
 function reportFriends(){
   options.onFriends?.(riders.some(id=>missing.has(id))?'missing':riders.some(id=>pending.has(id))?'loading':'ready')
 }
 function dress(boat:Hull,who:string){
   const left=boat.index%2===1,[id,color]=parse(options.floats![who],FAVOURITE[who]??'ring'),key=id+':'+color+(boat.index?left?'L':'R':'')
   if(boat.skin===key)return
   boat.g.getObjectByName('float')?.removeFromParent()
   let mesh=skins.get(id+':'+color)
   if(!mesh){
     if(!built){todo.add(id+':'+color);return}
     mesh=inflate(id,color);skins.set(id+':'+color,mesh)
   }
   const body=new T.Group();body.name='float';body.position.y=.05
   const copy=new T.Mesh(mesh.geometry,mesh.material)
   // Figureheads face outward. Your own looks ahead, beside the picture.
   if(left)copy.scale.x=-1
   if(!boat.index){const plain=id==='ring'||id==='rescue';copy.scale.x=plain?1:-1;copy.rotation.y=plain?Math.PI:2.95}
   body.add(copy);boat.g.add(body);boat.skin=key
 }
 async function loadRider(id:string,load:Loader):Promise<Rider>{
   if(names.includes(id))return seated(id,load)
   const guest=await options.character!(id)
   const root=new T.Group(),head=new T.Group(),model=new T.Group()
   root.name=id;root.add(head,model)
   // The audience rig faces -Z, while the floating animals face +Z.
   model.rotation.y=Math.PI
   return {root,head,model,guest}
 }
 function allocate(){
   // Four places around the viewer. The tree frog shares the viewer's float.
   const selected=options.animals||[]
   const slots=selected.filter(id=>id!=='frog').slice(0,4)
   riders=slots.filter((id,i)=>!!id&&slots.indexOf(id)===i&&(names.includes(id)||Object.hasOwn(options.produce??{},id)))
   if(selected.includes('frog'))riders.push('frog')
   for(const id of missing)if(!riders.includes(id))missing.delete(id)
   for(const [id,a] of pools){
     a.root.removeFromParent()
     if(a.guest&&!riders.includes(id)){a.guest.dispose();pools.delete(id)}
   }
   for(const b of boats){b.rider=null;b.guest=undefined}
   dress(boats[0],'you')
   for(const id of riders){
     const n=id==='frog'?0:slots.indexOf(id)+1,actor=pools.get(id)
     if(n)dress(boats[n],id)
     if(actor){
       boats[n].g.add(actor.root);boats[n].rider=actor.root
       if(actor.guest&&actor.model){
         actor.model.position.y=ashore?-.89:-.67
         boats[n].guest={model:actor.model,face:actor.head,art:actor.guest}
       }
       if(ashore)actor.root.position.set(n?0:.98,n?1.19:.43,n?.20:-.98)
       else actor.root.position.set(n?0:Math.min(.301,camera.aspect*.287),n?.825:.287,n?-.18:-.695)
       actor.root.rotation.y=n||ashore?0:-.51
     }else if(!pending.has(id)&&!missing.has(id)&&options.resource){
       pending.add(id)
       loadRider(id,options.resource).then(a=>{
         pending.delete(id)
         if(!alive||!riders.includes(id)){a.guest?.dispose();clean(a.root);return}
         pools.set(id,a);grace=performance.now()+4000;allocate();if(built)paint(0)
       },()=>{if(alive){pending.delete(id);if(riders.includes(id))missing.add(id);reportFriends()}}).catch(e=>{if(alive)options.onError?.(e)})
     }
   }
   boats.forEach(({g},i)=>{g.visible=!i||riders.includes(slots[i-1])&&slots.indexOf(slots[i-1])===i-1;const f=g.getObjectByName('float');if(f)f.visible=!ashore})
   canvas.dataset.riders=riders.filter(id=>pools.has(id)).join(',')
   reportFriends()
 }
 // Whether everyone sits on the beach instead of floating.
 let ashore=false
 const P=Array.from({length:5},()=>({x:0,y:0,z:0}))
 const q0=new T.Quaternion(),q1=new T.Quaternion(),axis=new T.Vector3(0,1,0)
 // Every float has weight: it lags behind the wave, overshoots and settles.
 function ride(b:Hull,x:number,z:number,heading:number,dt:number){
   const sea=draw.sea,[c,l,r,n,s]=P,d=.62
   sea.probe(x,z,c);sea.probe(x-d,z,l);sea.probe(x+d,z,r);sea.probe(x,z-d,n);sea.probe(x,z+d,s)
   // Shore waves lift a float only as far as the island is there.
   const there=draw.land?Math.min(state.island,smootherstep(risen,0,1)):0;if(draw.land&&there>.01)for(const p of P){const y=p.y;draw.land.lap(p,time%3600);p.y=lerp(y,p.y,there)}
   const h=.36*c.y+.16*(l.y+r.y+n.y+s.y),sx=clamp((r.y-l.y)/(r.x-l.x),-.85,.85),sz=clamp((s.y-n.y)/(s.z-n.z),-.85,.85)
   const i=b.index,wob=.010*Math.sin(elapsed*(2.1+.3*i)+i*2)+.007*Math.sin(elapsed*3.7+i)
   const tx=-sx+wob+.30*b.gx,tz=-sz+wob*.7+.30*b.gz
   if(dt<=0){
     if(first){b.at.set(c.x,h,c.z);b.up.set(tx,1,tz);b.fall=0;b.roll.set(0,0)}
   }else{
     b.at.x=lerp(b.at.x,c.x,1-Math.exp(-14*dt));b.at.z=lerp(b.at.z,c.z,1-Math.exp(-14*dt))
     const N=Math.ceil(dt/.012),k=dt/N,h0=b.old.y||h
     for(let j=1;j<=N;j++){
       const hh=lerp(h0,h,j/N),v=(h-h0)/dt
       b.fall+=(-62*(b.at.y-hh)-4.6*(b.fall-v))*k;b.at.y+=b.fall*k
       b.roll.x+=(-48*(b.up.x-tx)-4*b.roll.x)*k;b.roll.y+=(-48*(b.up.z-tz)-4*b.roll.y)*k
       b.up.x+=b.roll.x*k;b.up.z+=b.roll.y*k
     }
     b.at.y=clamp(b.at.y,h-.11,h+.05+.30*Math.min(1,Math.hypot(b.gx,b.gz)));b.up.x=clamp(b.up.x,-.8,.8);b.up.z=clamp(b.up.z,-.8,.8)
     b.spin*=Math.exp(-1.3*dt);b.turn=(b.turn+b.spin*dt)*Math.exp(-.35*dt)
   }
   b.old.y=h;b.error=b.at.y-h
   const up=b.up;up.y=1
   q0.setFromUnitVectors(axis,look3.copy(up).normalize());b.g.quaternion.copy(q0).multiply(q1.setFromAxisAngle(axis,heading+b.turn+.06*Math.sin(elapsed*.71+x)))
 }
 // Paws, tails and a shifting seat: short slaps that send rings over calm water.
 function fidget(i:number,t:number,dt:number){
   const period=1.55+.27*i,x=t/period+i*.37,n=Math.floor(x),h=(s:number)=>{const v=Math.sin((n+s)*91.7+i*37.3)*43758.5453;return v-Math.floor(v)}
   const u=(x-n)*period-.2-.6*h(1),w=.085
   return -u/w*Math.exp(-u*u/(w*w))*(.35+.65*h(2))*1.25*dt
 }
 const look3=new T.Vector3(),keep=new T.Vector3()
 function fetchLand(){
   if(sent||!options.land||!(goal.island>0))return
   sent=true
   options.land().then(m=>{
     const land=alive&&m.island(draw.graphics,draw.kit,quality)
     ;(function go(){
       if(!alive)return
       if(!land.ready()){setTimeout(go,16);return}
       draw.land=land;grace=performance.now()+4000;if(options.reduced||paused){risen=1;paint(0)}
     })()
   }).catch(e=>{
     if(!alive)return
     console.warn('Island unavailable',e)
     lost=true;choose({island:false});clearTimeout(moving);moving=0;go(compose(now));told()
     menu.sync(options,goal,paused,lost)
   })
 }
 // In a still picture nothing else would notice that the clouds are ready.
 function settled(){if(!alive||!options.reduced&&!paused)return;if(draw.house?.ready){settle=true;paint(0)}else setTimeout(settled,60)}
 function weather(dt:number){
   fetchLand()
   if(!dusk&&options.nights&&goal.sun<-3){dusk=true;options.nights().then(m=>{if(alive){draw.night=m.night(draw.graphics,draw.kit,quality);
     const w=()=>{if(!alive)return;const r=draw.night.ready;if(options.reduced||paused)paint(0);if(!r)setTimeout(w,200)};w()}},()=>{dusk=false})}
   draw.deck=options.skies&&!options.eco?goal.deck:0
   // Only where the pictures come easily: a slow machine keeps the simpler sky.
   if(draw.deck&&!asking&&draw.fineness&&cloudFrames>=90){
     asking=true
     options.skies!().then(m=>{if(alive){draw.house=m.skies(draw.gl,draw.kit.lookup);settled()}}).catch(()=>{})
   }
   if(draw.house&&(!draw.house.ready||draw.house.share<1)||from||draw.land&&risen<1)grace=Math.max(grace,performance.now()+1500)
   draw.house?.aim(draw.deck,{...state,sown:goal.sown})
   if(draw.land)risen=Math.min(1,risen+dt/7)
   if(from){
     blend=Math.min(1,blend+dt/7)
     const t=smootherstep(blend,0,1)
     for(const k in goal)state[k]=lerp(from[k]??goal[k],goal[k],t)
     if(blend>=1)from=null
     rush=5
   }
   rush=Math.max(0,rush-dt)
   const still_=1-.70*smootherstep(Math.round(calmMix*40)/40,0,1)
   draw.sea.tune({wind:state.wind,direction:state.direction,fetch:state.fetch,height:state.height*still_,swell:state.swell*still_,swellFrom:state.swellFrom,swellLength:state.swellLength,chop:state.chop,ripples:state.ripples,whitecaps:state.whitecaps*still_})
   // At sunset the sun goes on sinking, for a minute and a half, until half of it is left.
   age=now.time==='sunset'&&!from?Math.min(90,age+(options.reduced?90:dt)):0;if(age&&own.sun===undefined)state.sun=goal.sun-1.32*(1-(1-age/90)**2)
   return draw.sky.aim(state as any)
 }
 // Tornadoes wander in front of you, come closer, and draw back again. Each one
 // grows from the cloud, stands on the sea, thins to a rope, lifts and starts over.
 let sail=0,sharp=false,wait=0,built=false,gust=0
 const lives=[0,1,2].map(()=>({age:0,x:0,z:0,vx:0,vz:0,seen:false}))
 const gale={x:0,z:0,f:0,at:new T.Vector3()},blow=[0,0],shake=(t:number,s:number)=>.5*Math.sin(t*2.3+s*1.9)+.32*Math.sin(t*4.1+s*4.7)+.24*Math.sin(t*7.3+s*2.3)
 let spat=0
 function storm(dt:number){
   const {spouts:s,moods:m,current}=draw.sky,base=(current.base as number)??1;gale.x=gale.z=gale.f=0
   const ease=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
   for(let i=0;i<3;i++){
     const power=clamp(state.spouts-i,0,1),t=elapsed+i*61,home=[-.30,.42,-.72][i],L=lives[i]
     const span=[120,85,100][i]
     // Opened in this weather: they are there already. Changed to it: they are born.
     if(power<.02){L.age=0;L.seen=false}else if(!frameCount)L.age=span*(.14+.13*i);else L.age+=dt
     const u=(options.reduced?.35:L.age/span)%1,late=L.age>span||u>.12
     // How far the wind pulls the cloud down, in units of the cloud height.
     const grown=late&&L.age<span?1:ease(0,.12,u),rope=ease(.66,.84,u),gone=ease(.90,.99,u)
     const full=1.62+.22*Math.sin(t*.21)+.12*Math.sin(t*.53+1),drop=lerp(lerp(.25,full,grown),1.16,rope)*(1-.8*gone)*ease(0,1,power)
     const size=state.spoutSize*[1,.72,.86][i]*lerp(.62,1,grown)*(1-.10*rope)
     const angle=home+.34*Math.sin(t*.023+i)+.10*Math.sin(t*.071),far=[1.02,1.75,2.3][i]+(.36+.16*i)*Math.sin(t*.031+1.1+i)
     // Now and then one charges: it races up to the floats, tears past them, and draws off again.
     const c=options.reduced?0:((Math.max(0,L.age-21-i*13))/(40+7*i))%1,rush_=(ease(0,.26,c)-ease(.52,.84,c))*state.dare*(1-rope)*(i&&state.spouts<1?0:1)
     const sway=.05*size*rush_,away=far*(.72+.24*state.spoutSize),d=lerp(away,.075+.090*size,rush_)
     const turn=angle+rush_*(i%2?-1:1)*(1.15*(c/.84-.42)*2.2),x=Math.sin(turn)*d+sway*(Math.sin(t*1.7+i)+.6*Math.sin(t*3.1)),z=-Math.cos(turn)*d+sway*(Math.cos(t*1.3)+.5*Math.sin(t*2.7+2))
     // The foot drags over the sea, so the column leans the way it travels.
     if(dt>0&&L.seen){const k=1-Math.exp(-dt*.6);L.vx+=((x-L.x)/dt-L.vx)*k;L.vz+=((z-L.z)/dt-L.vz)*k}
     L.x=x;L.z=z;L.seen=true
     const lean=lerp(9,15,rope)
     s.set([x,z,power,size],4*i);m.set([drop,rope,clamp(L.vx*lean+.10*size,-.6,.6),clamp(L.vz*lean+.05*size,-.6,.6)],4*i)
     if(power>.7&&drop>.95){
       // Its wind here at the floats, from the same formula as its shape: around the foot, and inward.
       const r=Math.hypot(x,z)+1e-4,X=r/(.026*size),v=2*X/(1+X*X)*(1-.5*rope),f=clamp((v-.12)/.36,0,1.25)*power
       gale.x+=f*(-z+.45*x)/r;gale.z+=f*(x+.45*z)/r
       if(f>=gale.f){gale.f=f;gale.at.set(x*1000,240,z*1000)}
     }
   }
   // The simulated air: one turn of the core takes about three seconds, small ones are quicker and calmer.
   const w0=s[3],rough=clamp((w0-.45)/1.45,0,1)
   current.pace=dt*6.2832/((1.9+.55*w0)*(1-.35*m[1]));current.gust=.10+.32*rough*(1-.6*m[1]);current.hurry=!frameCount;current.still=!!options.reduced
   current.count=s[10]>.01?3:s[6]>.01?2:s[2]>.01?1:0
   // Close by, the wind takes hold of the floats: it shoves, tips and spins them, in gusts.
   const calm=options.watching&&options.calm!==false?.4:1
   gust=dt>0?damp(gust,Math.min(1.1,gale.f),1.6,dt):0
   for(const b of boats){
     const i=b.index,mine=i?1:.42,n=shake(elapsed,i),k=calm*mine
     b.gx=gale.x*(1+1.1*n)*k;b.gz=gale.z*(1+1.1*shake(elapsed+7,i))*k
     if(dt<=0){b.off.set(0,0);b.drive.set(0,0);continue}
     const m=Math.ceil(dt/.02),h=dt/m
     for(let j=0;j<m;j++){b.drive.x+=(2.6*b.gx-2.4*b.off.x-1.5*b.drive.x)*h;b.drive.y+=(2.6*b.gz-2.4*b.off.y-1.5*b.drive.y)*h;b.off.addScaledVector(b.drive,h)}
     if(i)b.spin+=gale.f*calm*(1.0+2.6*n)*dt
     b.fall+=gale.f*calm*mine*3.4*Math.max(0,shake(elapsed*1.3+3,i*3)-.25)*dt*10
   }
   // Water is whipped up around them.
   spat-=dt
   if(gale.f>.35&&spat<0&&dt>0){
     const b=boats[Math.floor(Math.random()*boats.length)];spat=.16/gale.f
     if(b.g.visible)draw.near.splash(b.g.position.x+(Math.random()-.5)*2.6,b.g.position.z+(Math.random()-.5)*2.6,.35+.3*Math.random(),-.05*gale.f)
   }
 }
 // Near a tornado the rain flies around it instead of with the wind.
 function blowing(){const [x,z]=draw.sea.windTo,k=Math.min(1,gust*1.6),l=Math.hypot(gale.x,gale.z)+1e-4;blow[0]=lerp(x,gale.x/l*1.6,k);blow[1]=lerp(z,gale.z/l*1.6,k);return blow}
 function shot(){
   if(state.bolts<.02||options.reduced)return {flash:0,bolt:0,dir:[0,.2,-1],seed:0}
   // At most one strike every few seconds, with two soft after-flashes.
   const n=Math.floor(elapsed/7),h=(s:number)=>{const x=Math.sin(n*127.1+s*311.7)*43758.5453;return x-Math.floor(x)}
   const t=elapsed-n*7-.8-3.6*h(1),a=(h(2)-.5)*1.5,p=(s:number,w:number)=>t<s?0:Math.exp(-(t-s)/w)*Math.min(1,(t-s)*30)
   const f=(p(0,.10)+.55*p(.42,.16)+.35*p(.86,.3))*state.bolts*(.5+.5*h(3))
   return {flash:f*1.3,bolt:t>0&&t<.55?Math.min(1,f*1.3):0,dir:[Math.sin(a),.16,-Math.cos(a)],seed:n}
 }
 function exposure(L:typeof draw.sky.light){
   const lum=(v:number[])=>.2126*v[0]+.7152*v[1]+.0722*v[2],up=Math.max(0,L.lamp[1])
   // Mostly the measured sky, partly the sun on what floats in front of it.
   const S=.62*Math.max(.0005,draw.sky.level)+.30*lum(L.color)*L.direct*up*.318+.002
   return 2**state.ev*.35/S**.92*lerp(1,.42,L.night)
 }
 // The player on the page turns with the view, at once and not only with the next picture.
 function gaze(){
   camera.fov=clamp(82-15*Math.min(1,camera.aspect/1.35)+zoom,options.watching?36:25,95)
   const at=[yaw,tilt,camera.fov,canvas.height].join();if(at!==seen[0]){seen[0]=at;options.onLook?.(Math.atan2(Math.sin(yaw),Math.cos(yaw)),tilt,camera.fov,!!zoom)}
 }
 function paint(dt:number){
   if(!alive||!built)return
   elapsed+=dt;time+=dt
   const L=weather(dt),w=Math.min(1,camera.aspect/1.35)
   draw.sea.run(time,first?0:dt,draw.lace,options.eco||draw.fineness<1?512:1024)
   if(blank){draw.near.reset();blank=false}
   storm(dt)
   const air={time:sail,clock:elapsed,wind:[.010,.006]}
   sail+=dt*state.drift
   if(settle){draw.sky.now(air.time,air.clock,air.wind);settle=false;draw.clouds?.reset()}
   else if(dt>0)draw.sky.run(air.time,air.clock,dt,air.wind,rush>0)
   const targetGroup=options.gathered?1:0
   if(options.reduced)approach=targetGroup
   else approach+=clamp(targetGroup-approach,-dt/4.7,dt/4.2)
   framing=options.reduced?Number(!!options.watching):damp(framing,Number(!!options.watching),2.6,dt)
   const quiet=options.gathered&&options.calm!==false?1:0;calmMix=options.reduced?quiet:damp(calmMix,quiet,1.35,dt)
   lift=options.reduced?Number(!!options.raised):damp(lift,Number(!!options.raised),4,dt)
   const beach=!!draw.land&&state.seat>.5&&state.island>.5;if(beach!==ashore){ashore=beach;allocate()}
   // While watching, the horizon lies just below the film; narrow screens need a little more.
   const watchPitch=.36+.105*lift+.075*smoothstep(1.75-camera.aspect,0,.55)+(now.time==='sunset'?.024:0),high=(ashore?1.06:.916)+8.7*Math.tan(watchPitch+.11)
   const lens=67+(1-w)*15,cone=Math.min(1,camera.aspect*Math.tan(lens*Math.PI/360)/.92)
   for(let i=0;i<boats.length;i++){
     const b=boats[i],{g}=b
     draw.raft[4*i+3]=0
     if(!g.visible)continue
     if(ashore){const [x,y,z,turn]=draw.land!.site.spots[i]??[0,0,-4.97,0];g.position.set(x,y,z);b.up.set(0,1,0);b.error=b.speed=0;g.quaternion.setFromAxisAngle(axis,-turn);draw.lean.set([0,1,0,0],4*i);draw.slap[i]=0;continue}
     keep.copy(b.at)
     const side=i%2?-1:1,far=i>2
     // Stagger the arrivals, then drift gently in a shallow arc around the viewer.
     const close=smootherstep(approach,(i-1)*.045,.86+i*.035),spread=Math.min(1,camera.aspect/1.49)
     // The second pair watches through the gap between the two nearby floats.
     // Tall duck and flamingo heads are on the outside of that pair.
     const idle=far?1.24:1.50+framing*.12,snug=far?1.04:1.105
     const x=i?side*lerp(idle,snug,close)+(.145-.102*close)*Math.cos(elapsed*.42+i):0
     const reach=far?4.50+(1-spread)*.5:2.26
     const z=-4.97+(i?-lerp(far?5.65:3.23,reach,close)/Math.max(.43,w)+(.17-.114*close)*Math.sin(elapsed*.52+2*i):0)
     ride(b,x+b.off.x,z+b.off.y,i?-side*((far?.19:.36)+close*.24):0,first?0:dt)
     const pos=g.position.copy(b.at)
     // A loose mooring when gathered, so that no crest carries a head across the film.
     if(i&&close>0){
       const v=boats[0].g.position,distance=v.z-pos.z-.89*b.up.z-.096,lateral=side*(pos.x-v.x+.89*b.up.x)+(far?.09:.062)
       const narrow=smoothstep(1.7-camera.aspect,0,.32),bearing=cone*(far?.252:.50-.028*narrow),freedom=cone*(far?.025:.048)*(1-.5*narrow)
       const slack=Math.max(.06,freedom*distance),delta=lateral-bearing*distance
       pos.x+=side*close*(slack*Math.tanh(delta/slack)-delta)
       if(boats[far?4:2].g.visible){const squeeze=Math.max(0,.97-side*(pos.x-v.x))*close;pos.x+=side*squeeze;pos.z-=squeeze/bearing}
     }
     // Tubes bump into each other instead of overlapping.
     for(let pass=0;pass<3;pass++)for(let k=0;k<i;k++){
       if(!boats[k].g.visible)continue
       const o=boats[k].g.position,dx=pos.x-o.x,dz=pos.z-o.z,dist=Math.hypot(dx,dz)
       if(dist<1.94&&dist>0){pos.x+=dx*(1.94/dist-1);pos.z+=dz*(1.94/dist-1)}
     }
     const v=dt>0&&!first?Math.min(1,Math.hypot(pos.x-b.old.x,pos.z-b.old.z)/dt*.9):0
     b.speed=damp(b.speed,v,4,dt);b.old.x=pos.x;b.old.z=pos.z
     draw.raft.set([pos.x,pos.y,pos.z,1],4*i);draw.lean.set([b.up.x,1,b.up.z,b.speed],4*i);draw.slap[i]=dt>0?fidget(i,elapsed,Math.min(dt,.034))*(i?1:.6):0
   }
   draw.near.run(draw.sea,draw.raft,draw.lean,draw.slap,first?0:dt,state.wind/10)
   let crest=0
   for(const id of riders){
     const actor=pools.get(id)
     if(!actor)continue
     const friend=boats.find((b,n)=>n>0&&b.g.visible&&b.g!==actor.root.parent)
     const index=actor.guest?boats.findIndex(b=>b.rider===actor.root)-1:names.indexOf(id)
     attention(actor,index,boats[0].g.position,friend?.g,elapsed,ashore?Math.max(approach,.5+.5*Math.sin(elapsed*.13+index)):approach,gale,ashore,lerp(2.72,high,framing))
     // A swell can lift the front row above our own tube. Follow only the
     // excess height that would put the ears inside the film at normal zoom.
     const tube=actor.root.parent
     if(!ashore&&tube&&id!=='frog'&&framing>0){
       const eye=boats[0].g.position
       look3.copy(actor.root.position).applyQuaternion(tube.quaternion).add(tube.position)
       const gap=Math.max(0,eye.z-look3.z-.15)
       crest=Math.max(crest,look3.y+.22-(eye.y+.916)-.048*gap)
     }
     // Passengers brace themselves against the wind.
     if(gale.f>0){const b=boats.find(b=>b.rider===actor.root);if(b){look3.set(-b.gz,0,b.gx).applyQuaternion(q1.copy(b.g.quaternion).invert());const l=look3.length();if(l>1e-4)actor.root.quaternion.premultiply(q0.setFromAxisAngle(look3.divideScalar(l),-.20*Math.min(1.2,l)))}}
   }
   const me=boats[0],level=lerp(.16,.055,framing)*(1-.75*calmMix),normal=look3.copy(me.up).normalize()
   camera.position.copy(me.g.position);camera.position.y+=ashore?1.06+.25*framing:.916+Math.min(crest,.4)*framing
   camera.rotation.set(clamp(lerp(ashore?-.15:-.302,watchPitch,framing)+tilt-level*normal.z,-1.47,1.46),yaw,-level*normal.x,'YXZ')
   const j=gust*gust*(options.watching?.25:1)
   camera.rotation.x+=j*.010*shake(elapsed*1.6,11);camera.rotation.z+=j*.022*shake(elapsed*1.1,23)
   gaze();camera.updateProjectionMatrix();camera.updateMatrixWorld();camera.matrixWorldInverse.copy(camera.matrixWorld).invert()
   const s=state;let bang:ReturnType<typeof shot>
   draw.render(boats,camera,{sun:s.sun,mist:s.mist,rain:Math.min(1,s.rain+(s.snow>.02?0:.5*gust)),snow:s.snow,glow:s.glow,depth:s.depth,sparkle:Math.min(1.4,s.sparkle),light:s.light,ripples:s.ripples*(1+.5*gust),whitecaps:s.whitecaps,wind:s.wind*(1+1.1*gust),island:draw.land?Math.min(s.island,smootherstep(risen,0,1)):0,shore:s.shore,side:s.side,along:s.along,galaxy:s.galaxy,moon:s.moon,seat:+ashore,fire:s.fire,blow:blowing(),wr:s.wr,wg:s.wg,wb:s.wb,exposure:exposure(L)},time%3600,dt,bang=shot(),air,options.reduced||cut?14:1)
   if(dt>0)listen(bang.flash,L.night)
   frameCount++;first=cut=false
   // The sharp clouds join in as soon as the graphics driver has prepared them.
   if(options.reduced&&draw.clouds&&!sharp){clearTimeout(wait);wait=window.setTimeout(()=>{if(alive&&options.reduced){sharp=draw.clouds!.ready();paint(0)}},120)}
 }
 // Sound. Browsers allow it only after a touch or a key.
 let ear:AudioContext|null=null,voice:any=null
 const heard={fire:0,firePan:0,fireNear:0,crash:[0,0],wash:[0,0],shore:0,height:0,wind:0,gale:0,rain:0,snow:0,night:0,land:0,ashore:false,flash:0,quiet:1,volume:.7}
 function soundPaused(){return paused||options.filmPaused||options.reduced||document.hidden}
 function wake(){
   if(!options.sound||!options.sounds||!alive||soundPaused())return
   if(!ear){ear=new AudioContext({latencyHint:'playback'});options.sounds().then(m=>{if(alive)voice=m.sound(ear)},()=>{ear?.close();ear=null})}
   if(ear.state==='suspended')void ear.resume().catch(()=>{})
 }
 function hush(){if(ear?.state==='running')void ear.suspend().catch(()=>{})}
 function listen(flash:number,night:number){
   if(!voice||!options.sound||soundPaused())return
   const h=heard,s=state,c=camera.position,rx=Math.cos(yaw),rz=-Math.sin(yaw),isle=draw.land&&s.island>.5?draw.land:null
   h.fire=h.shore=h.land=0
   if(isle){const a=isle.hear(c.x-9*rx,c.z-9*rz,time%3600),b=isle.hear(c.x+9*rx,c.z+9*rz,time%3600);h.crash[0]=a[0];h.crash[1]=b[0];h.wash[0]=a[1];h.wash[1]=b[1];h.shore=Math.max(a[2],b[2])*risen;h.land=ashore?1:.75*h.shore
     if(ashore){const f=isle.site.values.hearth,x=f[0]-c.x,z=f[2]-c.z,d=Math.hypot(x,f[1]-c.y,z);h.fire=f[3]/2.4;h.firePan=.8*(x*rx+z*rz)/Math.max(.5,d);h.fireNear=1.35/(1+.38*d)}}
   h.height=draw.sea.height;h.wind=s.wind;h.gale=gust;h.rain=s.rain;h.snow=s.snow;h.night=night;h.ashore=ashore;h.flash=flash;h.quiet=options.watching?.4:1;h.volume=options.volume??.7;voice.tick(h)
 }
 // Lower the resolution before the picture starts to stutter, raise it when there is room.
 let detail=1,slow=0,quick=0,patience=3500,grace=0,busy=false,asked:WebGLSync|null=null,cloudFrames=0
 function ask(){
   const {gl}=draw
   if(asked)return
   asked=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()
   // On a slow machine this very timer comes late. In a covered window it is at most a second off.
   const from=performance.now()
   setTimeout(()=>{if(!alive||!asked)return;busy=!document.hidden&&(performance.now()-from>1700||gl.getSyncParameter(asked,gl.SYNC_STATUS)!==gl.SIGNALED);gl.deleteSync(asked);asked=null},300)
 }
 const steps=[2,3,4,0]
 // How long the graphics card itself works on a picture, ms, where the browser can tell. That is what
 // decides: a slow page or another program that uses the card is no reason for a blurred sea.
 let cost=0,timed=false,clock:WebGLQuery|null=null
 function meter(draws:()=>void){
   const {gl}=draw,T=gl.getExtension('EXT_disjoint_timer_query_webgl2')
   if(!T){draws();return}
   timed=true
   if(clock&&gl.getQueryParameter(clock,gl.QUERY_RESULT_AVAILABLE)){
     const v=gl.getQueryParameter(clock,gl.QUERY_RESULT)/1e6
     if(v>.05&&!gl.getParameter(T.GPU_DISJOINT_EXT))cost=cost?cost+(v-cost)*.2:v
     gl.deleteQuery(clock);clock=null
   }
   const go=!clock&&frameCount%5===0
   if(go)gl.beginQuery(T.TIME_ELAPSED_EXT,clock=gl.createQuery()!)
   try{draws()}finally{if(go)gl.endQuery(T.TIME_ELAPSED_EXT)}
 }
 // The size to start with, and how far above it the picture may grow on a card with room to spare: every pixel of the screen, up to 4K.
 const base=()=>{const a=Math.max(1,host.clientWidth*host.clientHeight),own=Math.min(devicePixelRatio,2.5),r=Math.min(own,Math.sqrt((options.eco?921600:3686400)/a),2);return [r,options.eco?1:Math.max(1,Math.min(own,Math.sqrt(8.4e6/a))/r)]}
 function size(){
   const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight),[start,top]=base()
   detail=Math.min(detail,top);const r=start*detail
   camera.aspect=w/h;draw.setSize(Math.max(2,Math.round(w*r)),Math.max(2,Math.round(h*r)))
 }
 function resize(){size();paint(0)}
 function pace(ms:number){
   // A long gap can also come from a hidden or covered window. Then the graphics card has nothing to do.
   // Loading friends, an island or clouds may halt the page for a moment. That says nothing about the card.
   if(ms>900&&!busy||performance.now()<grace){cloudFrames=0;return}
   ms=Math.min(ms,900)
   const limit=options.eco?46:24
   cloudFrames=!options.eco&&ms<=limit?cloudFrames+1:0
   slow=ms>limit?slow+ms:Math.max(0,slow-ms*.5);quick=ms<limit*.76?quick+ms:0
   // Clouds give way first, then the size of the picture. Each fall makes the next rise wait longer.
   const at=steps.indexOf(draw.fineness),sharpNow=draw.clouds?.ready()
   if(slow>1200&&timed&&cost<12)slow=0
   if(ms>=900&&slow>1200&&(at<3||detail>.5)){draw.fineness=0;detail=Math.max(.5,detail*.7);slow=quick=0;patience=Math.min(40000,patience*3);size()}
   else if(slow>1200&&sharpNow&&at<3){draw.fineness=steps[at+1];slow=quick=0;patience=Math.min(40000,patience*1.7)}
   else if(slow>1200&&detail>.5){detail=Math.max(.5,detail*.86);slow=quick=0;patience=Math.min(40000,patience*1.7);size()}
   else if(quick>patience&&detail<1){detail=Math.min(1,detail*(cost&&cost<6?2:1.2));quick=cost=0;size()}
   else if(quick>patience&&at>0){draw.fineness=steps[cost&&cost<6?0:at-1];quick=cost=0;draw.clouds?.reset()}
   // Room to spare: straight to the size that takes about ten milliseconds.
   else if(quick>patience&&cost&&cost<8){const next=Math.min(base()[1],detail*Math.sqrt(10/cost));quick=0;if(next>detail*1.05){detail=next;cost=0;patience*=1.5;grace=performance.now()+1500;size()}}
 }
 function tick(ts:number){
   req=0
   if(!alive||paused||options.reduced||document.hidden)return
   if(!stamp||ts-stamp>=(options.eco?31:5)){
     try{const gap=stamp?ts-stamp:0;if(gap)pace(gap);meter(()=>paint(Math.min(.075,gap/1000)));if(gap>600)ask()}catch(e){options.onError?.(e);dispose();return}
     stamp=ts
   }
   req=requestAnimationFrame(tick)
 }
 function play(){
   cancelAnimationFrame(req);stamp=cloudFrames=0;if(soundPaused()||!options.sound)hush();else if(ear)wake()
   if(built&&!paused&&!options.reduced&&alive&&!document.hidden)req=requestAnimationFrame(tick)
 }
 // A still picture has no history, so give the ripples a moment to spread first.
 function rest(steps=45){
   if(!built)return
   first=blank=settle=true;paint(0)
   // Foam tells what happened during the last seconds.
   for(let i=40;i>0;i--)draw.sea.run(time-i*.2,.2,draw.lace,options.eco||draw.fineness<1?512:1024)
   for(let i=0;i<steps;i++){elapsed+=.033;time+=.033;warm()}first=true}
 function warm(){
   draw.sea.run(time,.033,draw.lace,options.eco||draw.fineness<1?512:1024)
   for(const b of boats)if(b.g.visible){
     const p=b.g.position,y=p.y+.035*Math.sin(time*3.1+b.index*2)
     draw.raft.set([p.x,y,p.z,1],4*b.index);draw.slap[b.index]=fidget(b.index,elapsed,.033)
   }
   draw.near.run(draw.sea,draw.raft,draw.lean,draw.slap,.033,state.wind/10)
 }
 function still(){if(options.reduced)rest()}
 function set(p:Options){
   if(!alive)return
   if(p.island||p.place==='beach')again()
   if(p.center!==undefined||p.watching!==undefined&&p.watching!==options.watching)yaw=tilt=zoom=0
   const look=choose(p);p={...p,...now}
   const mode=p.eco!==undefined&&!!p.eco!==quality
   const calm=p.reduced!==undefined&&p.reduced!==options.reduced
   if(p.floats)p={...p,floats:{...options.floats,...p.floats}}
   Object.assign(options,p)
   if(mode)size()
   if(look){
     const {fire,galaxy,moon}=own;own=Object.fromEntries(Object.entries({fire,galaxy,moon}).filter(e=>e[1]!==undefined)) as State
     go({...compose(now),...own});told()
   }
   if(p.retry!==undefined)missing.clear()
   if(p.animals||p.resource||p.floats||p.retry!==undefined)allocate()
   if(p.floats)options.onFloats?.({...options.floats!})
   menu.sync(options,goal,paused,lost)
   if(options.reduced&&(look||calm||p.floats||p.animals))still()
   resize();play()
 }
 function told(){options.onPreset?.(now.preset);options.onScene?.(scene_())}
 // Somebody asks for the island again after it could not be fetched.
 function again(){if(lost){lost=false;sent=false}}
 // Weather, time and island change slowly. A change of place happens behind a dark moment.
 let cut=false,moving=0
 function go(next:State){
   const move=moving||next.seat!==goal.seat||next.shore!==goal.shore;goal=next;age=0
   if(options.reduced||paused){state={...goal};from=null;settle=true;paint(0)}
   else if(move){clearTimeout(moving);arrive()}
   else{from={...state};blend=0}
 }
 function arrive(){
   if(!alive)return
   // Nobody has to wait in the dark: the old place stays until the beach is there.
   if(goal.seat&&!draw.land){fetchLand();moving=window.setTimeout(arrive,90);return}
   canvas.style.opacity='0'
   moving=window.setTimeout(()=>{moving=0;state={...goal};from=null;risen=1;settle=cut=true;canvas.style.opacity='1'},520)
 }
 function home(){yaw=tilt=zoom=0;gaze();paint(0)}
 const menu=controls(root,{places:spots,times:Object.entries(times).map(([id,[label]])=>[id,label] as [string,string]),weathers},floatNames,{
   set,color:floatColors,
   picture:(id,color)=>picture(id,color,112),
   riders:()=>riders.filter(r=>r!=='frog'),name:id=>options.produce?.[id]??id,
   choice:who=>parse(options.floats![who],FAVOURITE[who]??'ring'),
   adjust(k,v){
     if(k==='home')home()
     else if(k==='reset'){own={};go(compose(now));home()}
     else if(k==='sound'){options.sound=!options.sound;options.sound?wake():hush();options.onSound?.(options.sound,options.volume??.7)}
     else if(k==='volume'){options.volume=v;options.onSound?.(!!options.sound,v)}
     else if(k==='pause'){paused=!paused;options.reduced=false;play()}
     else{own[k]=goal[k]=v;state[k]=v;if(from)from[k]=v;rush=2;if(options.reduced||paused){settle=['sun','azimuth','cover','towers','cirrus','mist','aurora','rain','spouts','spoutSize'].includes(k);paint(0)}}
     menu.sync(options,goal,paused,lost)
   }},!!options.skies)
 options.onScene?.(scene_())
 function picture(id:string,color=0,pixels=112){let m=skins.get(id+':'+color);if(!m){m=inflate(id,color);skins.set(id+':'+color,m)}return draw.portrait(m,pixels)}
 // Drag to look, tap to splash or to nudge a friend.
 let pointer=-1,lx=0,ly=0,moved=0
 const ray=new T.Raycaster(),spot=new T.Vector2()
 function touch(e:PointerEvent){
   const r=canvas.getBoundingClientRect();spot.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2)
   ray.setFromCamera(spot,camera)
   const {origin:o,direction:d}=ray.ray
   for(const b of boats)if(b.index&&b.g.visible){
     const c=look3.copy(b.g.position);c.y+=.35;const t=c.clone().sub(o).dot(d),miss=c.distanceTo(o.clone().addScaledVector(d,t))
     if(t>0&&miss<.72){b.fall-=1.0;b.roll.x+=d.x*1.8;b.roll.y+=d.z*1.8;b.spin+=(e.clientX-r.left<r.width/2?1:-1)*.9;draw.near.splash(b.g.position.x,b.g.position.z,.9,-.05);return}
   }
   if(d.y>-.02||ashore)return
   const t=(boats[0].g.position.y-o.y)/d.y,x=o.x+d.x*t,z=o.z+d.z*t
   if(t<16)draw.near.splash(x,z,.16+.012*t,-.16)
 }
 function turn(x:number,y:number){yaw+=x;tilt=clamp(tilt+y,-1.26,1.57);gaze();if(!req)paint(0)}
 function zoomBy(k:number){zoom=clamp(zoom+(k-1)*camera.fov,-42,20);gaze();if(!req)paint(0)}
 // Same directions, speed and keys as in the other venues (desktop/look.ts).
 canvas.onpointerdown=e=>{if(!e.isPrimary||e.button)return;canvas.focus({preventScroll:true});pointer=e.pointerId;moved=0;canvas.setPointerCapture(pointer);lx=e.clientX;ly=e.clientY}
 canvas.onpointermove=e=>{
   if(pointer!==e.pointerId)return
   if(!(e.buttons&1)){pointer=-1;return}
   moved+=Math.abs(e.clientX-lx)+Math.abs(e.clientY-ly)
   turn((lx-e.clientX)*dragRate,(ly-e.clientY)*dragRate);lx=e.clientX;ly=e.clientY
 }
 canvas.onpointerup=e=>{if(pointer===e.pointerId&&moved<6&&!paused&&!options.reduced)touch(e)}
 canvas.onlostpointercapture=()=>{pointer=-1}
 canvas.ondblclick=home
 canvas.onwheel=e=>{if(e.ctrlKey||e.metaKey||!e.deltaY)return;e.preventDefault();zoomBy(wheelStep(e.deltaY))}
 canvas.onkeydown=e=>{if(lookKey(e,turn,zoomBy,home)){e.preventDefault();e.stopPropagation()}}
 const observer=new ResizeObserver(resize)
 function dispose(){
   if(!alive)return
   alive=false;clearTimeout(wait);clearTimeout(moving);observer.disconnect();cancelAnimationFrame(req);document.removeEventListener('visibilitychange',play);document.removeEventListener('pointerup',wake,true);document.removeEventListener('keydown',wake,true);voice?.dispose();void ear?.close().catch(()=>{})
   for(const a of pools.values()){a.guest?.dispose();clean(a.root)}
   menu.dispose();pools.clear()
   for(const m of skins.values()){m.geometry.dispose();(m.material as T.Material).dispose()}
   skins.clear();draw.house?.dispose();draw.dispose();root.remove()
 }
 // The page stays free while the graphics driver prepares the programs.
 draw.sky.aim(state as any)
 const born=performance.now()
 function begin(){
   if(!alive)return
   try{
     // Wait for the sharp clouds too, but no longer than a moment.
     // One float at a time, between the frames of the page.
     const job=todo.values().next().value
     if(job){todo.delete(job);if(!skins.has(job)){const [id,color]=parse(job,'ring');skins.set(job,inflate(id,color))}}
     if(!draw.built(performance.now()-born<6000)||todo.size){wait=window.setTimeout(begin,16);return}
     built=true;grace=performance.now()+6000;allocate();if(options.reduced)rest(20);paint(0);canvas.style.opacity='1';if(goal.seat&&!options.reduced){state.seat=state.island=0;arrive()}play()
   }catch(e){options.onError?.(e);dispose()}
 }
 canvas.style.opacity='0';canvas.style.transition='opacity .5s'
 try{
   fetchLand();size();allocate();menu.sync(options,goal,paused,lost);observer.observe(host);begin()
   document.addEventListener('visibilitychange',play);if(options.sounds){document.addEventListener('pointerup',wake,true);document.addEventListener('keydown',wake,true)}
 }catch(e){dispose();throw e}
 return {canvas,set,zoomBy,dispose,picture,
   inspect:()=>({frameCount,calmMix,scene:scene_(),skies:draw.house?draw.house.ready?draw.house.share:0:null,land:risen,spouts:Array.from(draw.sky.spouts),built,fineness:draw.fineness,sharp:!draw.clouds||draw.clouds.ready(),time,level:draw.sky.level,exposure:exposure(draw.sky.light),approach,detail,cost,blend:from?blend:1,floats:{...options.floats},sight:riders.map(id=>pools.has(id)?sightline(pools.get(id)!,boats[0].g.position):null),draws:draw.info.render.calls,triangles:Math.round(draw.info.render.triangles),resources:{geometries:draw.info.memory.geometries,textures:draw.info.memory.textures},
     boats:boats.filter(b=>b.g.visible).map(b=>[...b.g.position.toArray(),...look3.copy(b.up).normalize().toArray(),b.error]),view:camera.rotation.toArray(),state:{...state}}),
   // Step the scene by hand, for tests and recordings.
   advance(seconds:number,steps:number,only=false){if(!built){built=true;allocate();canvas.style.opacity='1'}for(let i=0;i<steps;i++){if(only&&i<steps-1){step(seconds/steps)}else paint(seconds/steps)}},
   tune(k:string,v:number){own[k]=goal[k]=state[k]=v;settle=true},
 look(y:number,t:number,z=0){yaw=y;tilt=t;zoom=z;paint(0)}}
 function step(dt:number){const r=draw.render;draw.render=(()=>{}) as any;try{paint(dt)}finally{draw.render=r}}
}
