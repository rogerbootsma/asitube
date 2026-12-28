// The cloud engine. Plain WebGL 2, so any scene can use it: the Cloud House
// and the coming jet through three.ts, the Open Sea directly.
//
//   const sky=createClouds(gl,'high')
//   sky.compiled()                     0 to 1, wait for 1 to keep the page smooth
//   sky.grow('valley')                 a new sky, about a fifth of a second
//   sky.set({sun:23,azimuth:-76})      weather and light, any time
//   sky.draw(view,seconds)             once per frame
//
// Distances are km. The eye is given relative to the middle of the flight
// lane at `level` km, and the sky travels past it at `speed` km per second.
import {graphics,cover} from './gl'
import {material} from './noise'
import {grow,wide,high,kinds,type Kind,type Spot} from './grow'
import {volume,sizes} from './volume'
import {airF,scatter,transmission,SKYW,SKYH} from './air'
import {herd as windows} from './window'
import {banks as wayside,bankF} from './banks'
import {ocean} from './nosea'
import {beams} from './beams'
import {wings} from './wings'
import {look,marchF,steadyF,probeF,wholeF} from './march'
export {kinds,type Kind,type Spot} from './grow'
export {look} from './march'
export type Tier=keyof typeof sizes
export type Weather={sun:number,azimuth:number,cover:number,cirrus:number,mist:number,rays:number,crisp:number,speed:number,level:number,sheet:number,flash:number,stir:number,banks:number,wind:number,swell:number,wings:number,halo:number}
export const fair:Weather={sun:23,azimuth:-76,cover:.5,cirrus:.6,mist:.2,rays:.6,crisp:1,speed:.012,level:3.83,sheet:1,flash:1,stir:1,banks:.7,wind:8.5,swell:1.8,wings:1,halo:1}
export type View={width:number,height:number,aim:ArrayLike<number>,lens:ArrayLike<number>,eye:ArrayLike<number>}
// reach: from where to where single clouds on cards take over from the volume, km.
const tiers={
 ultra:{wisps:2048,map:2048,haze:{grid:[192,108,40],looks:4},bank:26,reach:[24,30],windows:{sizes:[1024,512,256,128,64],counts:[8,32,96,192,1024],rays:300000,steps:170},refine:2,stride:.72,beams:14,grid:1,steps:280,probe:[2048,1024],probeSteps:96,layers:80,most:9e6},
 high:{wisps:2048,map:2048,haze:{grid:[160,90,32],looks:4},bank:18,reach:[24,30],windows:{sizes:[1024,512,256,128,64],counts:[8,32,96,192,1024],rays:120000,steps:130},refine:2,stride:1,beams:9,grid:2,steps:210,probe:[1536,768],probeSteps:72,layers:64,most:4.2e6},
 eco:{wisps:1024,map:1024,haze:{grid:[112,63,24],looks:3},bank:13,reach:[9,12],windows:{sizes:[256,128,64],counts:[48,128,1024],rays:44000,steps:100},refine:3,stride:1.7,beams:7,grid:2,steps:150,probe:[1024,512],probeSteps:48,layers:8,most:1.6e6},
 lite:{wisps:1024,map:1024,haze:{grid:[80,45,24],looks:2},bank:9,reach:[9,12],windows:{sizes:[256,128,64],counts:[32,96,768],rays:24000,steps:80},refine:3,stride:2.4,beams:5,grid:3,steps:130,probe:[768,384],probeSteps:36,layers:4,most:1.1e6},
}
const lum=(c:ArrayLike<number>)=>.2126*c[0]+.7152*c[1]+.0722*c[2]
const ease=(a:number,b:number,x:number)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
export function createClouds(gl:WebGL2RenderingContext,tier:Tier='high'){
 for(const e of ['EXT_color_buffer_float','OES_texture_float_linear'])gl.getExtension(e)
 const g=graphics(gl),plan=tiers[tier]
 const flat=()=>{gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.STENCIL_TEST);gl.depthMask(false);gl.colorMask(true,true,true,true)
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);for(let i=0;i<12;i++)gl.bindSampler(i,null)}
 flat()
 // Start all programs first: drivers build them side by side.
 const airP=g.program(cover,airF,'air'),marchP=g.program(cover,marchF,'march'),steadyP=g.program(cover,steadyF,'steady'),probeP=g.program(cover,probeF,'probe'),wholeP=g.program(cover,wholeF,'whole'),bankP=g.program(cover,bankF,'soft clouds')
 const meanP=g.program(cover,scatter+`uniform sampler2D air;out vec4 o;void main(){vec3 s=vec3(0.);float w=0.;float up=gl_FragCoord.x<1.?1.:-1.;
   for(int i=0;i<8;i++)for(int j=0;j<16;j++){float y=(float(i)+.5)/8.;s+=y*textureLod(air,vec2((float(j)+.5)/16.,.5+.5*up*sqrt(y)),0.).rgb;w+=y;}o=vec4(s/w,1.);}`)
 const {raw,ice,bake}=material(g),vol=volume(g,raw,ice,sizes[tier])
 const air=g.texture(gl.TEXTURE_2D,gl.RGBA16F,SKYW,SKYH,0),airT=g.frame([[air]])
 gl.bindTexture(gl.TEXTURE_2D,air.id);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT)
 const mean=g.texture(gl.TEXTURE_2D,gl.RGBA32F,2,1,0,{filter:gl.NEAREST}),meanT=g.frame([[mean]]),reading=new Float32Array(8)
 let now={...fair},kind:Kind='valley',layerY=[.5,7.5]
 const travelled=[0,0,0]
 let time=0,turnT=0,churn=0
 const light={sun:[0,1,0],lamp:[0,1,0],low:[1,1,1],high:[1,1,1],up:[0,0,0],down:[0,0,0],night:0,gain:.5}
 function aim(){
   const s=now,rad=Math.PI/180,el=s.sun*rad,az=s.azimuth*rad
   const sun=[Math.cos(el)*Math.sin(az),Math.sin(el),-Math.cos(el)*Math.cos(az)]
   const me=Math.max(.17,Math.min(.62,-el*.85)),moon=[Math.cos(me)*Math.sin(az),Math.sin(me),-Math.cos(me)*Math.cos(az)]
   // High up, the sun is still seen a little after it sets below.
   const day=s.sun>-4.5,powerB=.30*ease(-4,-11,s.sun),P=day?20*ease(-4.4,-1.2,s.sun):powerB
   light.sun=sun;light.lamp=day?sun:moon;light.night=ease(-3,-11,s.sun)
   const gold=ease(17,6,s.sun),tint=day?[1+.08*gold,1-.02*gold,1-.26*gold]:[.62,.84,1.24]
   const at=(h:number)=>transmission(light.lamp[1],h,s.mist).map((v,i)=>v*P*tint[i])
   light.low=at(1.6);light.high=at(6.5)
   flat()
   g.pass(airP,airT,SKYW,SKYH,{lampA:sun,lampB:moon,powerA:s.sun>-19?20:0,powerB,mist:s.mist,altitude:Math.max(.02,s.level)})
   g.pass(meanP,meanT,2,1,{air});gl.readPixels(0,0,2,1,gl.RGBA,gl.FLOAT,reading)
   const up=light.lamp[1],deck=kinds[kind].deck.open>1?.25:.7
   const grey=lum(reading),low=ease(9,1,s.sun)*ease(-9,-2,s.sun),dusk=[1+.13*low,1-.10*low,1+.07*low];light.up=[0,1,2].map(i=>(reading[i]*.62+grey*.38)*dusk[i]+.0006*light.night)
   light.down=[0,1,2].map(i=>reading[4+i]*(1-deck*.6)+deck*(light.low[i]*.0796*1.5*Math.max(.01,up)+light.up[i]*.42))
   // Exposure follows the light, but not all the way: evening stays darker.
   const white=lum(light.high)*.0796*1.2+lum(light.up)*.5
   light.gain=.70/Math.pow(Math.max(white,lum(light.up)*6,1e-4),.80)*(1-.62*light.night)*(1+.75*(kinds[kind].roof??0))
 }
 let zone=[0,90]
 // The sea, the map of light, and the beams that both make in the haze.
 const sea=ocean(g),haze=beams(g,look,plan.haze),wing=wings(g,plan.wisps),MAP=plan.map,TOP=512,AREA=24
 const maps=[0,1].map(()=>{const t=g.texture(gl.TEXTURE_2D,gl.RGBA16F,MAP,MAP,0,{mips:true});return {t,f:g.frame([[t]])}}),topT=g.texture(gl.TEXTURE_2D,gl.RGBA16F,TOP,TOP,0,{mips:true}),topF=g.frame([[topT]])
 type Axes={at:number[],right:number[],up:number[],lamp:number[],half:number[],eye:number[]}
 let mapFront=0,mapNow:Axes|undefined,mapNext:Axes|undefined,mapBand=0,mapOn=0,topAt=[0,0],topOf=''
 const axes=(eye:number[]):Axes=>{
   const l=light.lamp,y=Math.max(.06,l[1]),n=Math.hypot(l[0],y,l[2]),L=[l[0]/n,y/n,l[2]/n],f=Math.hypot(L[0],L[2])||1e-4,right=[-L[2]/f,0,L[0]/f],up=[-L[1]*right[2],f,L[1]*right[0]]
   const half=[AREA,AREA*L[1]+2.6*f+.4],e=[eye[0],2.2,eye[2]],snap=(a:number[],h:number)=>{const c=2*h/MAP;return Math.round((a[0]*e[0]+a[1]*e[1]+a[2]*e[2])/c)*c},a=snap(right,half[0]),b=snap(up,half[1])
   // The third axis passes the ground below the eye.
   const c=L[0]*e[0]+L[1]*e[1]+L[2]*e[2];return {at:[0,1,2].map(i=>right[i]*a+up[i]*b+L[i]*c),right,up,lamp:L,half,eye}}
 // Redrawn a band at a time when the sun moved, or the eye by two kilometres.
 function chart(eye:number[],dt:number){
   if(!alone()||!sown)return
   if(!herd.prepare(rush>99?999:rushing?16:6))return
   const from=mapNow,moved=!from||from.lamp.some((v,i)=>Math.abs(v-axesLamp(i))>1e-5)||Math.hypot(eye[0]-from.eye[0],eye[2]-from.eye[2])>2
   if(moved&&!mapNext){mapNext=axes(eye);mapBand=0}
   if(mapNext){
     const n=from&&!rushing?MAP/8:MAP;herd.cast(maps[1-mapFront].f,MAP,[mapBand,n],mapNext);mapBand+=n
     if(mapBand>=MAP){mapFront=1-mapFront;mapNow=mapNext;mapNext=undefined;g.mips(maps[mapFront].t)}
   }
   const c=80/TOP,x=Math.round(eye[0]/c)*c,z=Math.round(eye[2]/c)*c
   if(!topOf||Math.hypot(x-topAt[0],z-topAt[1])>3){topOf='x';topAt=[x,z];herd.cast(topF,TOP,[0,TOP],{at:[x,0,z],right:[1,0,0],up:[0,0,1],lamp:[0,1,0],half:[40,40]});g.mips(topT)}
   if(mapNow)mapOn=Math.min(1,mapOn+(dt>0?dt*1.5:1))
 }
 const axesLamp=(i:number)=>{const l=light.lamp,y=Math.max(.06,l[1]);return [l[0],y,l[2]][i]/Math.hypot(l[0],y,l[2])}
 // Closed decks hide most of the moist air, and their gaps should stay deep.
 const dense=()=>now.rays*(.022+.16*now.mist)*(alone()?kind==='angels'?.55:1:.4)*(.3+.7*ease(1,3,now.level))
 let hazeAim=[1,0,0,0,1,0,0,0,1],hazeLens=[1,1,0,0]
 // The soft clouds in the way of the house, with the light they get. What the
 // sky draws and what the house draws come from these same numbers.
 const wayTo=wayside(3);let calmHere=1,wayShade=1,dice_=0
 const way:Record<string,any>={bankNoise:raw,banks:new Float32Array(16),bankWay:new Float32Array(16),bankLamp:[0,1,0],bankSun:[0,0,0],bankSky:[0,0,0],bankMore:[plan.bank,0,15,0]}
 function ahead(eye:ArrayLike<number>){
   const n=wayTo.near(travelled[0],Array.from(eye),now.banks),g=light.gain,sun=light.high.map((v,i)=>(v+light.low[i])*.5*.0796*2.0*g*(.25+.75*shade))
   for(let i=0;i<4;i++)n.way[i*4+3]*=calmHere
   way.banks=n.banks;way.bankWay=n.way;way.bankLamp=light.lamp;way.bankSun=sun;way.bankSky=light.up.map((v,i)=>(v*.75+light.down[i]*.25)*g);way.bankMore=[plan.bank,time%4000,15,dice_=(dice_+.618034)%1]
   wayShade=now.banks>0?1-(1-n.shade)*calmHere:1
 }
 // Clouds from seeds, each behind a window of its own, from HERD km to the
 // horizon, in skies that have no closed deck.
 let seaEye:ArrayLike<number>=[0,0,0];let HERD=plan.reach;const herd=windows(g,raw,plan.windows);let herds=true,sown=false,seedNow=7,rush=10,rushing=0
 const herding=()=>herds&&!!kinds[kind].scatter
 const alone=()=>herding()&&!!kinds[kind].scatter!.alone
 let herdT:ReturnType<typeof g.texture>|undefined,herdF:WebGLFramebuffer|undefined
 const swell=()=>(now.cover-.5)*.55
 // Solid shapes that hide the sky, from whoever draws the scene in front of it.
 const open={wallAt:new Float32Array(12),wallU:new Float32Array(12),wallV:new Float32Array(12),wallEye:[0,0,0]};let walls:typeof open|undefined
 function common(){
   return {shape:vol.shape,light:vol.light,cap:vol.cap,raw,ice,air,swell:swell(),lamp:light.lamp[1]<.012?[light.lamp[0],.012,light.lamp[2]]:light.lamp,
     sunLow:light.low,sunHigh:light.high,skyUp:kinds[kind].roof?light.up.map(v=>v*.42+lum(light.up)*.58):light.up,skyDown:light.down.map(v=>v*1.7),mist:now.mist,time,crisp:now.crisp,rays:now.rays,cirrus:now.cirrus*(1-.95*Math.min(1,kinds[kind].wings??0)),night:light.night,
     roof:kinds[kind].roof??0,halo:(kinds[kind].halo??0)*Math.min(1,now.cirrus*1.6),ceiling:kinds[kind].upper?.level??99,vary:.11,fall:kinds[kind].fall??0,zone,ends:herding()?HERD:[62,90],
     stride:plan.stride,beams:plan.beams,refine:plan.refine,mood:vol.mood,sheet:Math.min(1,kinds[kind].sheet*now.sheet),bolt,iceDrift:[-turnT*.010,turnT*.003],layerY,
     waves:sea.slope,lost:sea.lost,blow:sea.blow,seaWind:now.wind,seaAt:sea.at(wide/2+travelled[0]+seaEye[0],wide/2+travelled[2]+seaEye[2]),
     sunMap:maps[mapFront].t,topMap:topT,mapAt:mapNow?.at??[0,0,0],mapRight:mapNow?.right??[1,0,0],mapUp:mapNow?.up??[0,0,1],mapLamp:mapNow?.lamp??[0,1,0],mapHalf:mapNow?.half??[1,1],mapOn,mapKind:alone()?1:0,topAt,topHalf:40,
     ...open,wingArt:wing.picture,wingTime:turnT,ringed:kinds[kind].halo?0:Math.min(1,.15+(kinds[kind].wings??0))*now.halo*(1-light.night)*Math.min(1,now.cirrus*1.7),...wing.near(place(seaEye),(kinds[kind].wings??0)*now.wings),
     ...haze.values(hazeAim,hazeLens,0)}
 }
  // Lightning lives inside the big storm clouds: one soft flash, sometimes an
 // echo, never quicker than twice a second, with long dark pauses between.
 let hearts:number[][]=[],bolt=[0,0,0,0],wait_=5,since=99,echo=false
 function thunder(dt:number){
   if(!hearts.length||now.flash<=0||dt<=0){if(!hearts.length||now.flash<=0)bolt=[0,0,0,0];return}
   since+=dt;wait_-=dt
   if(wait_<0){
     const h=hearts[Math.floor(Math.random()*hearts.length)],s=()=>Math.random()*2-1
     bolt=[h[0]+s()*1.6,h[1]+s()*1.4,h[2]+s()*1.6,0];since=0;echo=Math.random()<.5;wait_=4+Math.random()*9
   }
   const pulse=(t:number)=>t<0?0:Math.min(1,t/.05)*Math.exp(-t*5.5)
   const v=pulse(since)+(echo?.6*pulse(since-.55):0)
   bolt=[bolt[0],bolt[1],bolt[2],v<.004?0:v*now.flash*1.5/light.gain]
 }
 const place=(eye:ArrayLike<number>)=>[wide/2+travelled[0]+eye[0],now.level+travelled[1]+eye[1],wide/2+travelled[2]+eye[2]]
 // Screen-sized pictures, two of each: this frame and the last.
 type Pair={color:ReturnType<typeof g.texture>,range:ReturnType<typeof g.texture>,frame:WebGLFramebuffer}
 let picture:ReturnType<typeof g.texture>|undefined,pictureT:WebGLFramebuffer|undefined
 // Near clouds are drawn fresh. What lies further than `split` km goes on a
 // card of its own: a flat picture that holds the full 3D cloud, seen from
 // here, with its colour, what shines through and its depth. It hardly
 // changes between frames, so only one pixel in sixteen is walked again each
 // time, and its depth keeps every piece in its place while you move or turn.
 const split=12
 type Sheet={grid:number,order:number[][],small:Pair,full:Pair[],flip:number,count:number}
 const orders:Record<number,number[][]>={1:[[0,0]],2:[[0,0],[1,1],[1,0],[0,1]],3:[[1,1],[2,0],[0,2],[2,2],[0,0],[1,2],[2,1],[0,1],[1,0]],
   4:[0,10,2,8,5,15,7,13,1,11,3,9,4,14,6,12].map(i=>[i%4,i>>2]),5:Array.from({length:25},(_,i)=>{const k=i*16%25;return [k%5,Math.floor(k/5)]})}
 let W=0,H=0,near:Sheet|undefined,card:Sheet|undefined,trust=0,cards=true
 let was:{aim:number[],lens:number[],eye:number[]}|undefined
 const make=(a:number,b:number,f:number):Pair=>{const color=g.texture(gl.TEXTURE_2D,gl.RGBA16F,a,b),range=g.texture(gl.TEXTURE_2D,gl.RG16F,a,b,0,{filter:f});return {color,range,frame:g.frame([[color],[range]])}}
 const paper=(grid:number):Sheet=>({grid,order:orders[grid],small:make(Math.ceil(W/grid),Math.ceil(H/grid),gl.NEAREST),full:[make(W,H,gl.NEAREST),make(W,H,gl.NEAREST)],flip:0,count:0})
 const tear=(s?:Sheet)=>{if(s)for(const p of [s.small,...s.full]){g.free(p.color,p.range);g.drop(p.frame)}}
 function room(w:number,h:number){
   if(w===W&&h===H)return
   tear(near);tear(card);for(const p of mild){g.free(p.color,p.range);g.drop(p.frame)}mild=[];card=undefined;W=w;H=h;trust=0;near=paper(plan.grid)
   g.free(herdT);g.drop(herdF);herdT=herdF=undefined
   g.free(picture);g.drop(pictureT);picture=g.texture(gl.TEXTURE_2D,gl.RGBA16F,w,h);pictureT=g.frame([[picture]])
 }
 // The soft clouds near the house: one fresh picture, and two that remember.
 let mild:Pair[]=[],mildFlip=0,mildOn=false
 let stillFor=0,calm=99,carded=false
 function view(v:View){
   room(v.width,v.height)
   // Lightning changes the far clouds at once, so a storm goes without.
   const use=cards&&!hearts.length&&!(herding()&&(kinds[kind].scatter!.alone||HERD[1]<=split))
   if(use!==carded){carded=use;trust=0}
   if(use&&!card)card=paper(plan.grid===3?5:plan.grid*2)
   const eye=place(v.eye),lens=Array.from(v.lens),rot=Array.from(v.aim);seaEye=v.eye;hazeAim=rot;hazeLens=lens
   const values:Record<string,any>={...common(),...walls,wallEye:Array.from(v.eye)},D=dense();seaEye=[0,0,0]
   const step=was?[0,1,2].map(i=>{return eye[i]-was!.eye[i]}):[0,0,0]
   if(was&&Math.hypot(...step)>1.5)trust=0
   const moved=was?rot.reduce((a,x,i)=>a+Math.abs(x-was!.aim[i]),0)+lens.reduce((a,x,i)=>a+Math.abs(x-was!.lens[i]),0):9
   stillFor=moved<1e-6?stillFor+1:0
   // `again` is a second round in the same frame, when nothing has moved.
   function walk(s:Sheet,part:number[],hold:number,again=false,front?:Pair['color']){
     const n=s.order.length,off=s.order[s.count%n],sw=Math.ceil(W/s.grid),sh=Math.ceil(H/s.grid),a=s.full[s.flip],b=s.full[1-s.flip]
     g.pass(marchP,s.small.frame,sw,sh,{...values,zone:part,eye,aim:rot,lens,lensSize:[W,H],grid:[s.grid,s.grid],offset:off,spin:(Math.floor(s.count/n)*.61803399+(s.count%n)*.7548777)%1,steps:plan.steps,pixel:2*lens[1]/H,hide:front&&hold?1:0,front:front??a.color,before:a.color,beforeRange:a.range})
     g.pass(steadyP,b.frame,W,H,{fresh:s.small.color,range:s.small.range,old:a.color,oldRange:a.range,lensSize:[W,H],small:[sw,sh],grid:s.grid,offset:off,aim:rot,lens,
       wasAim:again?rot:was?.aim??rot,wasLens:again?lens:was?.lens??lens,step_:again?[0,0,0]:step,trust:hold,still:Math.min(1,stillFor/6),leak:.024/(s.grid*s.grid)})
     s.flip=1-s.flip;s.count++;return b.color
   }
   if(D>0){if(!was||!trust)haze.reset();haze.draw({...values,...haze.values(rot,lens,D),beam:undefined},eye,rot,lens);Object.assign(values,haze.values(rot,lens,D))}
   // A sky made of seeds alone has nothing left for the volume to show.
   const bare=alone()
   const front=bare?near!.full[near!.flip].color:walk(near!,use?[0,split]:zone,trust)
   let back=front
   if(use){
     back=walk(card!,[split,90],trust,false,front)
     // A new card starts with a quarter of its pixels. While you turn, old
     // pixels wear out from being moved, so the card is refreshed as fast as
     // the near clouds are, and when you hold still it is hardly work at all.
     const turned=was&&trust?Math.max(...[6,7,8].map(i=>Math.abs(rot[i]-was!.aim[i])))/(2*lens[1]/H):0
     calm=turned>.35||!trust?0:calm+1
     const rounds=!trust||calm<20?Math.max(1,Math.round(card!.grid*card!.grid/(plan.grid*plan.grid))):1
     for(let i=1;i<rounds;i++)back=walk(card!,[split,90],1,true,front)
   }
   const single=herding()
   if(single){
     if(!herdT){herdT=g.texture(gl.TEXTURE_2D,gl.RGBA16F,W,H,0,{filter:gl.NEAREST});herdF=g.frame([[herdT]])}
     if(!sown){sown=true;herd.stale(values.lamp,light.gain,light.high.map((v,i)=>v*.072+light.up[i]*.45));rushing=6}
     herd.churn=churn;herd.draw(herdF!,W,H,values,eye,rot,lens,bare?.6:HERD[0],92,kinds[kind].scatter!,seedNow,trust&&!rushing?1:rush);if(rushing)rushing--
   }
   ahead(v.eye);const soft=way.banks[3]>0
   if(soft){
     const a=Math.ceil(W/2),b=Math.ceil(H/2);if(!mild.length){mild=[0,1,2].map(()=>make(a,b,gl.NEAREST));mildOn=false}
     g.pass(bankP,mild[2].frame,a,b,{...way,bankMore:[plan.bank*2.2,way.bankMore[1],way.bankMore[2],way.bankMore[3]],bankEye:v.eye,aim:rot,lens,lensSize:[a,b]})
     const old=mild[mildFlip],next=mild[1-mildFlip]
     g.pass(steadyP,next.frame,a,b,{fresh:mild[2].color,range:mild[2].range,old:old.color,oldRange:old.range,lensSize:[a,b],small:[a,b],grid:1,offset:[0,0],aim:rot,lens,wasAim:was?.aim??rot,wasLens:was?.lens??lens,step_:step,trust:mildOn?trust:0,still:Math.min(1,stillFor/6),leak:0})
     mildFlip=1-mildFlip
   }
   mildOn=soft
   g.pass(wholeP,pictureT!,W,H,{...values,soft:soft?mild[mildFlip].color:front,softs:soft?1:0,views:bare?0:1,herd:herdT??front,herds:single?1:0,view:front,card:back,cards:use?1:0,eye,aim:rot,lens,lensSize:[W,H],pixel:2*lens[1]/H,gain:1})
   trust=1;was={aim:rot,lens,eye}
   return eye
 }
 // The sphere for reflections. A strip per frame, then a slow blend.
 const [PW,PH]=plan.probe,balls=[0,1,2].map(()=>{const t=g.texture(gl.TEXTURE_2D,gl.RGBA16F,PW,PH,0,{mips:true,aniso:4});gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);return {t,f:g.frame([[t]])}})
 let trio=[0,1,2],strip=-1,fade=1,ready=false,held:Record<string,any>={},urgent=true
 const STRIPS=64
 // The seeds for the sphere: four pictures side by side, from the windows there are.
 const PS=Math.round(PH*.75);let around:ReturnType<typeof g.texture>|undefined,aroundF:WebGLFramebuffer|undefined
 function sphere(){
   if(!around){around=g.texture(gl.TEXTURE_2D,gl.RGBA16F,PS*4,PS);aroundF=g.frame([[around]])}
   if(alone()&&sown){const eye=place([0,0,0]),values=common()
     for(let k=0;k<4;k++){const a=k*Math.PI/2,c=Math.cos(a),s=Math.sin(a);herd.paint(aroundF!,k*PS,0,PS,PS,values,eye,[c,0,s,0,1,0,-s,0,c],[1,1.4,0,0],()=>true)}
   }else{gl.bindFramebuffer(gl.FRAMEBUFFER,aroundF!);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)}
   return {herd:around,herds:alone()?1:0}
 }
 function ball(dt:number){
   const T=urgent?.25:3
   fade+=dt/T
   if(fade>=1&&ready){trio=[trio[1],trio[2],trio[0]];ready=false;fade=0;urgent=false}
   if(strip<0&&!ready){held={...common(),...sphere(),ends:[62,90],eye:place([0,0,0]),size:[PW,PH],gain:1,steps:plan.probeSteps,stride:plan.stride*1.8,pixel:Math.PI/PH*1.2};strip=0}
   if(strip>=0){
     const n=Math.min(STRIPS-strip,Math.max(1,Math.ceil(STRIPS*dt/(T*.8))))
     gl.enable(gl.SCISSOR_TEST);gl.scissor(strip*PW/STRIPS,0,n*PW/STRIPS,PH)
     g.pass(probeP,balls[trio[2]].f,PW,PH,held);gl.disable(gl.SCISSOR_TEST)
     strip+=n;if(strip>=STRIPS){strip=-1;ready=true;g.mips(balls[trio[2]].t)}
   }
 }
 function ballNow(){for(let i=0;i<2;i++){strip=0;held={...common(),...sphere(),ends:[62,90],eye:place([0,0,0]),size:[PW,PH],gain:1,steps:plan.probeSteps,stride:plan.stride*1.8,pixel:Math.PI/PH*1.2};g.pass(probeP,balls[trio[2]].f,PW,PH,held);g.mips(balls[trio[2]].t);trio=[trio[1],trio[2],trio[0]]};strip=-1;ready=false;fade=1;urgent=false}
 // Is the eye itself in the shade of a cloud? Read back without waiting.
 const spot=g.texture(gl.TEXTURE_2D,gl.RGBA32F,1,1,0,{filter:gl.NEAREST}),spotT=g.frame([[spot]])
 const spotP=g.program(cover,'uniform sampler3D light;uniform vec3 at;out vec4 o;void main(){o=textureLod(light,at,0.);}')
 const mail=gl.createBuffer()!;gl.bindBuffer(gl.PIXEL_PACK_BUFFER,mail);gl.bufferData(gl.PIXEL_PACK_BUFFER,16,gl.STREAM_READ);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)
 let sync:WebGLSync|null=null,shade=1,shadeAim=1,rest=11;const got=new Float32Array(4)
 function feel(dt:number){
   if(alone()){shadeAim=herd.shade(light.lamp)}
   else if(!sync){if(++rest>=12){rest=0
     const e=place([0,0,0]);g.pass(spotP,spotT,1,1,{light:vol.light,at:[e[0]/wide,e[1]/high,e[2]/wide]})
     gl.bindBuffer(gl.PIXEL_PACK_BUFFER,mail);gl.readPixels(0,0,1,1,gl.RGBA,gl.FLOAT,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)
     sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)}
   }else if(gl.clientWaitSync(sync,0,0)!==gl.TIMEOUT_EXPIRED){
     gl.bindBuffer(gl.PIXEL_PACK_BUFFER,mail);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,got);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);gl.deleteSync(sync);sync=null
     shadeAim=Math.exp(-(1/Math.max(.02,got[0])-1)/6*9)
   }
   shade+=(shadeAim-shade)*(1-Math.exp(-1.6*dt))
 }
 const thick=48
 const lamps=()=>({lamp:light.lamp,thick,swell:swell(),raw})
 let dirty=false,begun=false
 return {gl,g,light,
   // Wait until this returns 1 before begin(), and the page never freezes.
   compiled:g.compiled,
   begin(){if(begun)return;begun=true;flat();bake(6);wing.bake();aim()},tier,plan,
   // The light alone, without a sky: for the seed studio.
   light0(){this.begin();flat();aim()},
   get kind(){return kind},get here(){return place([0,0,0])},get weather(){return now},get shade(){return shade*wayShade},get way(){return way},
   // 1 lets the cloud banks through in full, 0 keeps the view clear, for a film.
   // Flat, solid shapes in front of the sky, km: at, u and v from the middle to
   // the edges. Take them a little smaller than the real thing.
   set walls(list:{at:number[],u:number[],v:number[],round?:boolean}[]){
     walls=undefined;if(!list.length)return;walls={wallAt:new Float32Array(12),wallU:new Float32Array(12),wallV:new Float32Array(12),wallEye:[0,0,0]}
     list.slice(0,3).forEach((w,i)=>{const over=(a:number[])=>{const l=a[0]*a[0]+a[1]*a[1]+a[2]*a[2];return a.map(x=>x/l)};walls!.wallAt.set([...w.at,w.round?2:1],i*4);walls!.wallU.set(over(w.u),i*4);walls!.wallV.set(over(w.v),i*4)})},
   set calm(v:number){calmHere=v},get flash(){return bolt[3]*light.gain},test(b:number[]){bolt=b},get uniforms(){return common()},
   // The finished sky as one picture, in linear light, ready for tone mapping.
   get picture(){return picture},get range(){return near?.full[near.flip].range},get size(){return [W,H]},
   get probe(){return {a:balls[trio[0]].t,b:balls[trio[1]].t,mix:Math.min(1,fade)}},
   grow(k:Kind,seed=7,spots?:Spot[]){
     this.begin()
     flat();travelled[0]=seed%50*41;kind=k;mapOn=0;mapNow=mapNext=undefined;topOf='';seedNow=seed;sown=false;rushing=6
     const sky=grow(k,seed,spots);vol.build(sky);hearts=sky.hearts;bolt=[0,0,0,0];wait_=4
     layerY=[Math.max(.02,Math.min(sky.low,sky.deck.open<1.5?sky.deck.level-sky.deck.thick:9)-.35),Math.min(high-.03,sky.top+.35)]
     aim();vol.relight();vol.shine(lamps(),999);trust=0;urgent=true;strip=-1;ready=false;fade=1;ballNow();urgent=alone()
     return sky
   },
   set(w:Partial<Weather>){
     const old=now;now={...now,...w}
     if(['sun','azimuth','cover','mist','level'].some(k=>(old as any)[k]!==(now as any)[k])){dirty=true}
     if(['sun','azimuth','cover','mist','level','cirrus','rays','crisp','sheet','wings','halo'].some(k=>(old as any)[k]!==(now as any)[k])){urgent=true;strip=-1}
   },
   // One frame. dt is seconds since the last, 0 when paused.
   draw(v:View|null,dt:number,wait=.016){
     flat()
     if(dirty&&vol.done){aim();vol.relight();sown=false;dirty=false}
     vol.shine(lamps(),plan.layers)
     thunder(dt);time+=dt;turnT+=dt*Math.min(2,now.speed/.012);churn+=dt*now.stir*.006;travelled[0]=(travelled[0]+dt*now.speed)%(wide*64)
     // It rides the air: a little up and down, slowly to and fro.
     travelled[1]=travelled[2]=0
     let eye
     sea.tune(now.wind,28,now.swell);sea.run(time,dt)
     chart(place([0,0,0]),dt)
     if(v)eye=view(v)
     ball(wait);feel(wait)
     return eye
   },
   ballNow(){flat();ballNow()},
   // How much more than usual the first frames of a new sky may do.
   set rush(n:number){rush=n},
   set reach(r:number[]){HERD=r;trust=0},get herds(){return herds},set herds(on:boolean){herds=on;trust=0},get windows(){return herd.stats},
   recipe(n:number){flat();bake(n)},
   set zone(z:number[]){zone=z;trust=0},
   // Far clouds on a slow card, or everything fresh every time.
   get cards(){return cards},set cards(on:boolean){cards=on;trust=0},
   reset(){trust=0},
   dispose(){g.dispose()}}
}
export type Clouds=ReturnType<typeof createClouds>
