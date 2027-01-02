// The flying house itself, built once on the processor and packed (make/pack.ts). Nothing here runs in the browser.
import {Solid,type V} from './solid'
import {barStools,floats,floorAt,floors,hull,pool,railStools,ring,roof,seats,sheer,soffit,wall} from '../plan'
const W=wall.x,tau=Math.PI*2
const ease=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
export type Put={part:string;at:V;turn?:number;scale?:number|V;tilt?:number;roll?:number}
export function house(){
  const s=new Solid(0),puts:Put[]=[]
  let seed=4211;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  // ---- the hull: a shell that climbs with the floors, a dark line of water-blue and bands of light
  s.zone=7
  const rim=(w:number,l:number,dy:number)=>(t:number):V=>{const [x,z]=ring(w,l,hull.z,hull.round,t);return [x,sheer(z)+dy,z]}
  const keel=(w:number,l:number,y:number,lift=0)=>(t:number):V=>{const [x,z]=ring(w,l,hull.z+.35,2.9,t);return [x,y+lift*sheer(z),z]}
  const HW=hull.width,HL=hull.length
  s.loft('Hull pearl',[rim(HW-.16,HL-.16,.10),rim(HW-.05,HL-.05,.10),rim(HW,HL,.045),rim(HW,HL,-.20),rim(HW-.03,HL-.03,-.34)],{cut:1,seg:160})
  s.loft('Light warm',[rim(HW-.05,HL-.05,-.345),rim(HW-.05,HL-.05,-.385)],{seg:160})
  s.loft('Hull pearl',[rim(HW-.02,HL-.02,-.39),rim(HW-.12,HL-.12,-.62),rim(HW-.42,HL-.42,-.86)],{cut:2,seg:160})
  s.loft('Hull deep',[rim(HW-.46,HL-.46,-.86),keel(HW-1.1,HL-1.3,-1.30,.72)],{cut:2,seg:160})
  s.loft('Bronze',[keel(HW-1.06,HL-1.26,-1.29,.72),keel(HW-1.05,HL-1.25,-1.35,.70),keel(HW-1.14,HL-1.34,-1.37,.69)],{seg:160})
  s.loft('Hull pearl',[keel(HW-1.14,HL-1.34,-1.37,.69),keel(HW-2.1,HL-2.9,-2.02,.42),keel(HW-3.6,HL-5.4,-2.42,.25),keel(HW-5.4,HL-8.6,-2.58,.16),keel(.02,.02,-2.62,.1)],{cut:4,seg:160})
  // What carries it: four rings of cool light under the keel
  for(const [x,z] of [[-2.5,-3.1],[2.5,-3.1],[-2.5,7.6],[2.5,7.6]]){
    const y=-2.12+.28*sheer(z)
    s.turn('Hull pearl',x,y,z,[[.60,-.42],[.66,-.50],[1.12,-.50],[1.24,-.40],[1.26,-.18],[1.12,.06],[.9,.3]].reverse() as [number,number][],44)
    s.turn('Bronze',x,y,z,[[.60,-.42],[.58,-.30],[.02,-.26]],44)
    s.tube('Light lift',Array.from({length:28},(_,i)=>[x+.86*Math.cos(i/28*tau),y-.505,z+.86*Math.sin(i/28*tau)] as V),.05,{closed:true,seg:8,steps:56})
    s.tube('Light lift',Array.from({length:20},(_,i)=>[x+.34*Math.cos(i/20*tau),y-.30,z+.34*Math.sin(i/20*tau)] as V),.035,{closed:true,seg:8,steps:36})
  }
  // ---- the terrace: teak round the pool, one plank lower than the rim of the hull
  s.zone=1
  const deckX=(z:number)=>{const t=Math.min(1,Math.abs(z-hull.z)/(HL-.16));return (HW-.16)*(1-t**hull.round)**(1/hull.round)}
  const [ph,pd]=pool.half,pr=pool.round,z0=pool.z-pd-pr,z1=pool.z+pd+pr,px=ph+pr
  const deck=(x0:(z:number)=>number,x1:(z:number)=>number,a:number,b:number,nu:number,nv:number)=>s.grid('Teak deck',nu,nv,(u,v)=>{const z=a+(b-a)*v;return [x0(z)+(x1(z)-x0(z))*u,0,z]},()=>[0,1,0])
  const back=-HL+hull.z+.165
  deck(z=>-deckX(z),z=>deckX(z),back,z0,34,4);deck(z=>-deckX(z),()=>-px,z0,z1,8,11);deck(()=>px,z=>deckX(z),z0,z1,8,11)
  deck(z=>-deckX(z),z=>deckX(z),z1,floors[0].z,36,2)
  // The corners between the square hole and the round pool
  for(const sx of [-1,1])for(const sz of [-1,1])s.grid('Teak deck',8,1,(u,v)=>{const a=u*Math.PI/2,c=[sx*(ph+pr*Math.cos(a)),pool.z+sz*(pd+pr*Math.sin(a))],q=u<.5?[sx*px,pool.z+sz*(pd+pr*Math.tan(a))]:[sx*(ph+pr/Math.tan(a)),pool.z+sz*(pd+pr)];return v?[q[0],0,q[1]]:[c[0],0,c[1]]},()=>[0,1,0])
  const edge=(g:number,y:number)=>(t:number):V=>{const a=t,c=Math.cos(a),q=Math.sin(a);return [Math.sign(c)*ph*Math.min(1,Math.abs(c)*50)+(pr+g)*c,y,pool.z+Math.sign(q)*pd*Math.min(1,Math.abs(q)*50)+(pr+g)*q]}
  // Points along a round-cornered rectangle, evenly enough for the coping
  const bath=(g:number,y:number)=>(t:number):V=>{
    const R=pr+g,L=[2*pd,Math.PI/2*R,2*ph,Math.PI/2*R,2*pd,Math.PI/2*R,2*ph,Math.PI/2*R],all=L.reduce((a,b)=>a+b);let d=(t/tau)%1*all,k=0;while(d>L[k]&&k<7){d-=L[k];k++}
    const cx=[ph,ph,0,-ph,-ph,-ph,0,ph][k],cz=[0,pd,pd,pd,0,-pd,-pd,-pd][k]
    if(k===0)return [ph+R,y,pool.z-pd+d];if(k===4)return [-ph-R,y,pool.z+pd-d];if(k===2)return [ph-d,y,pool.z+pd+R];if(k===6)return [-ph+d,y,pool.z-pd-R]
    const a=(k-1)/2*Math.PI/2+d/R;return [cx+R*Math.cos(a),y,pool.z+cz+R*Math.sin(a)]
  };void edge
  s.loft('Stone white',[bath(.30,0),bath(.29,.085)],{seg:150});s.grid('Stone white',150,3,(u,v)=>{const a=bath(.27,.10)(u*tau),b=bath(.05,.10)(u*tau);return [0,1,2].map(i=>a[i]+(b[i]-a[i])*v) as V},()=>[0,1,0]);s.loft('Stone white',[bath(.29,.085),bath(.27,.10)],{seg:150});s.loft('Stone white',[bath(.05,.10),bath(.015,.085),bath(.0,.05)],{seg:150,in_:true})
  s.loft('Light cool',[bath(-.012,-.10),bath(-.014,-.145)],{seg:150,in_:true})
  s.loft('Jade tile',[bath(0,.05),bath(-.0,-.9)],{seg:150,cut:4,in_:true})
  s.grid('Jade tile',20,7,(u,v)=>[(u*2-1)*px,-.9,pool.z+(v*2-1)*(pd+pr)],()=>[0,1,0])
  // Swimming rings for two of the creatures: twelve fields, each in its own colour.
  floats.forEach((f,n)=>{for(let k=0;k<12;k++){const a0=k/12*tau,a1=(k+1)/12*tau;s.grid(k&1?'Float white':n?'Float mint':'Float red',5,16,(u,v)=>{const a=a0+(a1-a0)*u,b=v*tau,r=.395+.125*Math.cos(b);return [f.x+r*Math.cos(a),.115+.118*Math.sin(b),f.z+r*Math.sin(a)]},(u,v)=>{const a=a0+(a1-a0)*u,b=v*tau;return [Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a)]},true)}})
  // Glass rail round the terrace, under a bronze hand rail
  const railAt=(g:number,y:number,t:number):V=>{const [x,z]=ring(HW-.30-g,HL-.30-g,hull.z,hull.round,t);return [x,sheer(z)+y,z]}
  const span:[number,number]=[Math.PI-1.25,Math.PI+1.25],railN=32
  for(let i=0;i<railN;i++){
    const a=span[0]+(span[1]-span[0])*i/railN,b=span[0]+(span[1]-span[0])*(i+1)/railN,g=.012
    s.grid('Glass',2,1,(u,v)=>{const p=railAt(0,0,a+(b-a)*(g+u*(1-2*g)));return [p[0],p[1]+.16+v*.74,p[2]]})
    const p=railAt(0,0,a);s.rod('Bronze',[p[0],p[1]+.02,p[2]],[p[0],p[1]+.985,p[2]],.014,8)
  }
  s.tube('Bronze',Array.from({length:72},(_,i)=>railAt(0,.99,span[0]+(span[1]-span[0])*i/71)),.027,{seg:12,cell:.25})
  // ---- inside: the floors, one step above the other like in the station
  s.zone=0
  const mid=3.95,ends=[...floors.slice(1).map(f=>f.z),wall.back]
  floors.forEach((f,i)=>{
    const a=f.z,b=ends[i]
    if(i<3){
      for(const k of [-1,1])s.grid('Walnut floor',5,Math.ceil((b-a)/.3),(u,v)=>{const x=mid+(W-.02-mid)*u;return [k*x,f.y,a+(b-a)*v]},()=>[0,1,0])
      s.grid('Carpet blue',26,Math.ceil((b-a)/.3),(u,v)=>[(u*2-1)*mid,f.y+.012,a+.02+(b-a-.02)*v],()=>[0,1,0])
      for(const k of [-1,1])s.box('Bronze',k*mid,f.y+.006,(a+b)/2,.022,.016,b-a,{r:.003,cell:.5})
    }else s.grid('Deck floor',36,Math.ceil((b-a)/.3),(u,v)=>[(u*2-1)*(W-.02),f.y,a+(b-a)*v],()=>[0,1,0])
    if(!i){s.box('Walnut',0,f.y-.06,a+.05,2*W,.13,.11,{r:.02});return}
    // The front of each step: walnut, a nosing of bronze, a thread of light under it
    const h=f.y-floors[i-1].y
    s.grid('Walnut lying',44,3,(u,v)=>[(u*2-1)*(W-.02),f.y-h+h*v,a],()=>[0,0,-1])
    for(let x=-5.5;x<=5.5;x+=.11)if(Math.abs(x)<4.12)s.box('Walnut',x,f.y-h/2-.03,a-.012,.045,h-.14,.026,{r:.008,cell:.4})
    s.box('Bronze',0,f.y-.005,a+.004,2*W-.04,.034,.060,{r:.008});s.box('Light warm',0,f.y-.034,a-.012,8.1,.014,.016,{r:.003,cell:.3})
  })
  // Stairs on both sides: three treads between two floors
  for(const k of [-1,1])for(let i=1;i<4;i++){
    const top=floors[i],h=(top.y-floors[i-1].y)/4,d=.285
    for(let j=1;j<4;j++){
      const y=top.y-h*j,z=top.z-d*(j-.5)
      s.box('Walnut lying',k*4.86,y-h*(4-j)/2+.0,z+.01,1.34,h*(4-j),d+.02,{r:.01,cell:.3})
      s.box('Bronze',k*4.86,y+.002,z-d/2+.012,1.35,.014,.034,{r:.004});s.box('Light warm',k*4.86,y-.032,z-d/2-.004,1.2,.010,.012,{r:.003})
    }
    s.tube('Bronze',[[k*4.13,floors[i-1].y+.02,top.z-1.02],[k*4.13,floors[i-1].y+.84,top.z-1.02],[k*4.13,top.y+.90,top.z-.06],[k*4.13,top.y+.02,top.z+.05]],.017,{seg:10,cell:.12})
  }
  // ---- the sides: glass from floor to roof between slim posts, and a garden that climbs along with it outside
  const posts=9,step=(wall.back-wall.front)/posts
  for(const k of [-1,1]){
    for(let i=0;i<=posts;i++){const z=wall.front+step*i,y0=Math.min(floorAt(z-.01),floorAt(z+.01)),y1=soffit(W,z)+.05;s.box('Bronze',k*W,(y0+y1)/2,z,.085,y1-y0,.05,{r:.01,cell:.5})}
    for(let i=0;i<posts;i++){
      const a=wall.front+step*i+.025,b=wall.front+step*(i+1)-.025,cuts=[a,...floors.map(f=>f.z).filter(z=>z>a&&z<b),b]
      for(let j=0;j<cuts.length-1;j++){const y0=Math.max(floorAt((cuts[j]+cuts[j+1])/2),sheer((cuts[j]+cuts[j+1])/2))+.13;s.grid('Glass',2,3,(u,v)=>{const z=cuts[j]+(cuts[j+1]-cuts[j])*u;return [k*W,y0+(soffit(W,z)+.02-y0)*v,z]},()=>[k,0,0])}
    }
    for(const [i,f] of floors.entries()){
      const a=i?f.z:wall.garden,b=ends[i],n=Math.ceil((b-a)/.5)
      for(let j=0;j<n;j++){const u=a+(b-a)*(j+.5)/n,y=Math.max(f.y,sheer(u))+.13;s.box('Roof cream',k*W,(y+f.y-.05)/2,u,.13,y-f.y+.05,(b-a)/n+.001,{r:.002,cell:.5,open:'+z-z'})}
      s.box('Light warm',k*(W-.075),f.y+.035,(a+b)/2,.012,.012,b-a-.1,{r:.002,cell:.4})
    }
    // The bed of the garden
    s.zone=7
    const inner=W+.065,outer=(z:number)=>Math.max(inner+.05,deckX(z)-.02)
    s.grid('Soil',4,60,(u,v)=>{const z=wall.garden+.1+(13.35-wall.garden)*v;return [k*(inner+(outer(z)-inner)*u),sheer(z)+.07+.05*Math.sin(u*Math.PI)+.03*Math.sin(z*7+u*9),z]},undefined,k<0)
    s.box('Roof cream',k*(W+.83),sheer(wall.garden+.05)+.06,wall.garden+.05,1.60,.34,.10,{r:.02})
    s.zone=0
  }
  // Back of the house: glass on both sides of the bar
  for(const k of [-1,1]){
    for(let i=0;i<2;i++){const a=3.62+i*1.0,b=a+.98;s.grid('Glass',2,3,(u,v)=>{const x=k*(a+(b-a)*u);return [x,2.37+(soffit(x,wall.back)-2.35)*v,wall.back]},()=>[0,0,1]);s.box('Bronze',k*a,(2.25+soffit(a,wall.back))/2,wall.back,.05,soffit(a,wall.back)-2.2,.085,{cell:.5})}
    s.box('Roof cream',k*4.62,2.31,wall.back,2.0,.14,.12,{r:.01})
  }
  s.zone=7;s.grid('Soil',20,3,(u,v)=>{const x=(u*2-1)*5.6,zb=hull.z+(HL-.2)*(1-Math.min(1,Math.abs(x)/(HW-.16))**hull.round)**(1/hull.round);return [x,sheer(13)+.07+.03*Math.sin(x*5),wall.back+.12+(Math.max(wall.back+.16,zb)-wall.back-.12)*v]},()=>[0,1,0])
  s.grid('Hull pearl',20,6,(u,v)=>[(u*2-1)*3.62,2.2+2.95*v,wall.back+.10],()=>[0,0,1]);s.zone=0
  // ---- the bar ------------------------------------------------------------
  const bz=(x:number)=>10.72+.052*x*x-.0009*x**4,by=2.25,half=3.05
  // The counter: fluted walnut under green marble, a foot rail of brass
  const along=(x:number)=>{const e=.01,d=(bz(x+e)-bz(x-e))/(2*e),l=Math.hypot(1,d);return {t:[1/l,d/l],n:[d/l,-1/l]}}
  const off=(x:number,o:number,y:number):V=>{const {n}=along(x);return [x+n[0]*o,y,bz(x)+n[1]*o]}
  s.grid('Walnut lying',40,4,(u,v)=>off((u*2-1)*half,.20,by+.10+.90*v),u=>{const {n}=along((u*2-1)*half);return [n[0],0,n[1]]})
  for(let i=0;i<=64;i++){const x=(i/64*2-1)*half,p=off(x,.215,0);s.tube('Walnut along',[[p[0],by+.11,p[2]],[p[0],by+.97,p[2]]],.036,{seg:7,steps:3})}
  s.grid('Hole',30,1,(u,v)=>off((u*2-1)*half,.14,by+.10*v),u=>{const {n}=along((u*2-1)*half);return [n[0],0,n[1]]})
  s.tube('Light warm',Array.from({length:30},(_,i)=>off((i/29*2-1)*(half-.03),.27,by+1.005)),.010,{seg:6,cell:.2})
  const slab=(skin:string,a:number,b:number,y0:number,y1:number,w:number)=>{
    const P=(u:number,o:number,y:number)=>off((u*2-1)*w,o,y),n=(u:number)=>along((u*2-1)*w).n
    s.grid(skin,44,3,(u,v)=>P(u,a+(b-a)*v,y1),()=>[0,1,0]);s.grid(skin,44,2,(u,v)=>P(u,a+(b-a)*v,y0),()=>[0,-1,0])
    s.grid(skin,44,1,(u,v)=>P(u,b,y0+(y1-y0)*v),u=>[n(u)[0],0,n(u)[1]]);s.grid(skin,44,1,(u,v)=>P(u,a,y0+(y1-y0)*v),u=>[-n(u)[0],0,-n(u)[1]])
    for(const e of [0,1]){const t=along((e*2-1)*w).t;s.grid(skin,3,1,(u,v)=>P(e,a+(b-a)*u,y0+(y1-y0)*v),()=>[(e*2-1)*t[0],0,(e*2-1)*t[1]])}
  }
  slab('Stone green',-.36,.36,by+1.03,by+1.085,half+.07);slab('Brass brushed',-.35,.368,by+1.012,by+1.032,half+.078)
  s.grid('Walnut lying',34,3,(u,v)=>off((u*2-1)*half,-.30,by+1.0*v),u=>{const {n}=along((u*2-1)*half);return [-n[0],0,-n[1]]})
  for(const e of [-1,1]){const t=along(e*half).t;s.grid('Walnut along',3,4,(u,v)=>off(e*half,-.30+.50*u,by+1.02*v),()=>[e*t[0],0,e*t[1]])}
  s.tube('Brass',Array.from({length:30},(_,i)=>off((i/29*2-1)*(half-.1),.40,by+.21)),.021,{seg:12,cell:.15})
  for(let i=0;i<7;i++){const x=(i/6*2-1)*(half-.35);s.rod('Brass',off(x,.18,by+.21),off(x,.40,by+.21),.012,8)}
  // On the counter: glasses, a few bottles, a bowl of oranges, two little lamps
  const top=by+1.087,stand=(part:string,x:number,o:number,turn=rnd()*6.28,scale=1)=>{const p=off(x,o,top);puts.push({part,at:p,turn,scale})}
  stand('Wine glass',-1.72,.10);stand('Wine glass',-1.60,.17);stand('Tumbler',-.52,.16);stand('Tumbler',1.28,.12);stand('Wine glass',2.35,.13);stand('Tumbler',.92,-.10);stand('Tumbler',1.0,-.17);stand('Tumbler',1.09,-.11)
  stand('Bottle 11',-2.55,-.12);stand('Bottle 21',-2.43,-.05);stand('Bottle 01',-2.66,-.02)
  {const [x,,z]=off(1.75,-.06,top);s.turn('China',x,top,z,[[.045,0],[.05,.012],[.10,.045],[.135,.085],[.138,.09],[.128,.088],[.09,.05],[.02,.03]],26);for(const [a,b,c] of [[.05,0,.075],[-.045,.03,.075],[0,-.052,.078],[.005,.02,.135]])s.turn('Orange',x+a,top+c,z+b,Array.from({length:9},(_,i)=>[.043*Math.sin(i/8*Math.PI)+.0004,-.043*Math.cos(i/8*Math.PI)] as [number,number]),14)}
  for(const q of [-2.9,2.78]){const [x,,z]=off(q,-.02,top);s.turn('Brass brushed',x,top,z,[[.001,.012],[.055,.012],[.06,.004],[.06,0]].reverse() as [number,number][],22);s.rod('Brass brushed',[x,top,z],[x,top+.20,z],.006,8);s.turn('Lamp opal',x,top+.245,z,Array.from({length:11},(_,i)=>[.062*Math.sin(i/10*Math.PI)+.0004,-.062*Math.cos(i/10*Math.PI)] as [number,number]),20)}
  // The wall behind it: glowing onyx between walnut, three shelves full of bottles
  const wz=12.58,wx=3.5
  s.box('Walnut along',0,by+1.52,wz+.10,2*wx,3.05,.06,{r:.004,cell:.3})
  for(const k of [-1,1])s.box('Walnut along',k*(wx-.03),by+1.52,wz-.08,.10,3.05,.42,{r:.01,cell:.3})
  for(const [x0,x1] of [[-3.34,-1.30],[-1.18,1.18],[1.30,3.34]]){s.box('Backlight',(x0+x1)/2,by+1.86,wz+.055,x1-x0,1.72,.03,{r:.004,cell:.25});for(const x of [x0-.02,x1+.02])s.box('Brass brushed',x,by+1.86,wz+.045,.022,1.76,.06,{r:.004})}
  s.box('Walnut lying',0,by+.47,wz-.16,2*wx-.08,.90,.48,{r:.012,cell:.3});s.box('Stone green',0,by+.945,wz-.17,2*wx-.04,.045,.54,{r:.008,cell:.3})
  for(let i=0;i<10;i++){const x=-3.06+i*.68;s.box('Walnut along',x,by+.47,wz-.405,.655,.80,.02,{r:.006,cell:.4});s.rod('Brass',[x-.1,by+.78,wz-.43],[x+.1,by+.78,wz-.43],.008,8)}
  const kinds=['30','01','22','10','21','02','12','11','20','32','31']
  for(const [j,y] of [by+1.34,by+1.79,by+2.24].entries()){
    for(const [x0,x1] of [[-3.34,-1.30],[-1.18,1.18],[1.30,3.34]]){
      s.box('Brass brushed',(x0+x1)/2,y,wz-.05,x1-x0,.018,.24,{r:.003,cell:.4});s.box('Light warm',(x0+x1)/2,y-.014,wz-.15,x1-x0-.06,.006,.012,{r:.002,cell:.3})
      for(let x=x0+.10;x<x1-.07;x+=.105+.05*rnd()){if(rnd()<.10)continue
        if(j===2&&rnd()<.22)puts.push({part:rnd()<.5?'Tumbler':'Wine glass',at:[x,y+.010,wz-.06],turn:rnd()*6});else puts.push({part:'Bottle '+kinds[Math.floor(rnd()*kinds.length)],at:[x,y+.010,wz-.05+.05*(rnd()-.5)],turn:rnd()*6.28,scale:.94+.12*rnd()})}
    }
  }
  for(let i=0;i<9;i++)puts.push({part:i%3?'Tumbler':'Wine glass',at:[-2.9+i*.13,by+.970,wz-.20-.06*(i%2)],turn:i})
  for(let i=0;i<4;i++)puts.push({part:'Bottle '+kinds[i*2],at:[2.2+i*.15,by+.970,wz-.14],turn:i})
  s.box('Roof cream',0,by+2.98,wz-.12,2*wx+.02,.16,.56,{r:.02,cell:.3});s.box('Light warm',0,by+2.895,wz-.34,2*wx-.3,.012,.02,{r:.003,cell:.3})
  // Over the counter: a canopy with hanging glasses, and lamps. Each has a small rose where it meets the ceiling.
  const rose=(skin:string,x:number,z:number)=>s.turn(skin,x,soffit(x,z),z,[[.001,-.118],[.012,-.118],[.016,-.108],[.046,-.102],[.050,-.097],[.050,.02]],24)
  for(const x of [-1.25,0,1.25]){puts.push({part:'Hanging glasses',at:[x,by+2.36,bz(x)-.02],turn:0});
    // The six rails of a rack rest in two cross bars, and each of those hangs from the ceiling.
    for(const e of [-1,1]){const z=bz(x)-.02+e*.192,y=by+2.36-.034;s.rod('Brass',[x-.192,y,z],[x+.192,y,z],.0055,10);s.rod('Brass',[x,y,z],[x,soffit(x,z),z],.0055,8);rose('Brass',x,z)}}
  for(const x of [-2.55,-.62,.62,2.55]){const z=bz(x)-.06;puts.push({part:'Pendant lamp',at:[x,by+2.06,z]});s.rod('Steel rope',[x,by+2.06,z],[x,soffit(x,z),z],.003,5);rose('Bronze',x,z)}
  barStools.forEach(([x,z])=>puts.push({part:'Bar stool',at:[x,by,z],turn:Math.PI+Math.atan2(x,16)}))
  // ---- the rail of the bar: a narrow table along the edge, with its own stools, looking over everybody at the film
  const rz=8.36
  s.box('Stone green',0,by+1.055,rz,8.2,.045,.40,{r:.012,cell:.3});s.box('Brass brushed',0,by+1.025,rz,8.16,.018,.37,{r:.004,cell:.5})
  for(const x of [-4.0,-2.66,-1.33,0,1.33,2.66,4.0]){s.box('Bronze',x,by+.51,rz-.02,.05,1.02,.05,{r:.008,cell:.4});s.box('Bronze',x,by+.012,rz-.02,.20,.024,.20,{r:.006})}
  for(let i=0;i<6;i++){const a=-4.0+i*1.3333+.05;s.grid('Glass',2,2,(u,v)=>[a+1.233*u,by+.08+.90*v,rz-.02],()=>[0,0,-1])}
  s.tube('Brass',[[-3.9,by+.24,rz+.22],[3.9,by+.24,rz+.22]],.017,{seg:10,cell:.2});for(const x of [-3.9,-1.33,1.33,3.9])s.rod('Brass',[x,by+.24,rz],[x,by+.24,rz+.22],.010,8)
  s.box('Light warm',0,by+1.008,rz-.14,7.9,.010,.012,{r:.003,cell:.3})
  railStools.forEach(({x,z})=>puts.push({part:'Bar stool',at:[x,by,z],turn:x*.03}));for(const x of [-.62,.62])puts.push({part:'Bar stool',at:[x,by,9.02],turn:-x*.05})
  puts.push({part:'Wine glass',at:[-3.0,by+1.078,rz+.04]},{part:'Tumbler',at:[1.62,by+1.078,rz+.05]},{part:'Wine glass',at:[3.62,by+1.078,rz-.02]},{part:'Tumbler',at:[-.30,by+1.078,rz+.03]})
  // ---- the roof: a thin white wing with an opening over the seats
  const H=roof.hole,outer=(t:number)=>ring(roof.width,roof.length,roof.z,roof.round,t),hole=(t:number):[number,number]=>[H.a*Math.sin(t),H.z+H.b*Math.cos(t)]
  const at=(t:number,k:number)=>{const a=hole(t),b=outer(t);return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k] as [number,number]}
  const thick=(k:number)=>.07+.66*(1-k**2.6)
  s.grid('Roof cream',130,16,(u,v)=>{const [x,z]=at(u*tau,v);return [x,soffit(x,z),z]},undefined,false)
  s.zone=7
  s.grid('Hull pearl',130,14,(u,v)=>{const [x,z]=at(u*tau,v);return [x,soffit(x,z)+thick(v),z]},undefined,true)
  s.grid('Bronze',160,1,(u,v)=>{const [x,z]=outer(u*tau),y=soffit(x,z);return [x*(1+.0015*(v?1:0)),y-.012+(thick(1)+.022)*v,z]},u=>{const a=outer(u*tau+.01),b=outer(u*tau-.01),l=Math.hypot(a[0]-b[0],a[1]-b[1]);return [-(a[1]-b[1])/l,0,(a[0]-b[0])/l]})
  s.zone=0
  s.grid('Roof cream',110,3,(u,v)=>{const [x,z]=hole(u*tau),y=soffit(x,z);return [x,y+thick(0)*v,z]},u=>[-Math.sin(u*tau),0,-Math.cos(u*tau)])
  s.tube('Light warm',Array.from({length:60},(_,i)=>{const t=i/60*tau,y=soffit(...hole(t));return [(H.a-.03)*Math.sin(t),y+.05,H.z+(H.b-.03)*Math.cos(t)] as V}),.014,{closed:true,seg:6,steps:110})
  s.tube('Bronze',Array.from({length:60},(_,i)=>{const t=i/60*tau,y=soffit(...hole(t));return [(H.a+.02)*Math.sin(t),y-.006,H.z+(H.b+.02)*Math.cos(t)] as V}),.026,{closed:true,seg:8,steps:110})
  // Ribs across the opening, and its glass
  const lid=(x:number,z:number)=>{const r=(x/H.a)**2+((z-H.z)/H.b)**2;return soffit(x,H.z)+.66+.20*Math.max(0,1-r)}
  for(let i=-2;i<=2;i++){const x=i*H.a/3,b=H.b*Math.sqrt(1-(i/3)**2);s.tube('Roof cream',Array.from({length:13},(_,j)=>{const z=H.z+(j/6-1)*b;return [x,lid(x,z)-.05,z] as V}),.028,{seg:8,cell:.3})}
  for(let j=-3;j<=3;j++){const z=H.z+j*H.b/4,a=H.a*Math.sqrt(1-(j/4)**2);s.tube('Roof cream',Array.from({length:11},(_,i)=>{const x=(i/5-1)*a;return [x,lid(x,z)-.05,z] as V}),.022,{seg:8,cell:.3})}
  s.grid('Glass',40,8,(u,v)=>{const x=H.a*v*Math.sin(u*tau),z=H.z+H.b*v*Math.cos(u*tau);return [x,lid(x,z),z]},undefined,true)
  // Battens of walnut run under the roof, from the bar out over the terrace
  for(let i=-32;i<=32;i++){
    const x=i*.187;let a=NaN
    const inside=(z:number)=>{const t=Math.abs((z-roof.z)/(roof.length-.34));return t<1&&Math.abs(x)<(roof.width-.34)*(1-t**roof.round)**(1/roof.round)&&(x/(H.a+.13))**2+((z-H.z)/(H.b+.13))**2>1&&z<12.3}
    for(let z=-2.6;z<=15.6;z+=.05){const ok=inside(z);if(ok&&isNaN(a))a=z;if(!ok&&!isNaN(a)){
      if(z-a>.3){const n=Math.max(1,Math.ceil((z-a)/.5)),h=.085,w=.052,A=a,B=z-.05,Y=(v:number)=>soffit(x,A+(B-A)*v)
        s.grid('Walnut',1,n,(u,v)=>[x+(u-.5)*w,Y(v)-h,A+(B-A)*v],()=>[0,-1,0]);for(const k of [-1,1])s.grid('Walnut',1,n,(u,v)=>[x+k*w/2,Y(v)-h*u,A+(B-A)*v],()=>[k,0,0])
        for(const [Z,k] of [[A,-1],[B,1]])s.grid('Walnut',1,1,(u,v)=>[x+(u-.5)*w,soffit(x,Z)-h*v,Z],()=>[0,0,k])}
      a=NaN}}
  }
  // A soft line of light where the roof meets the glass
  for(const k of [-1,1])s.tube('Light warm',Array.from({length:24},(_,i)=>{const z=wall.front+.1+i/23*(wall.back-wall.front-.3);return [k*(W-.16),soffit(W-.16,z)-.012,z] as V}),.012,{seg:6,cell:.35})
  // Every hanging seat has its own mount in the ceiling, let in between the battens, and a stem straight down to its chain.
  // `link`: middle of the bolt that holds the topmost link of the chain (see pack.ts).
  const link={x:3.1285,y:4.2685}
  for(const q of seats)if(q.kind==='hanging'){
    const k=Math.sign(q.at.x),x=k*link.x,z=q.at.z,c=soffit(x,z),low=link.y+.072
    s.turn('Bronze',x,c,z,[[.001,-.190],[.013,-.190],[.021,-.184],[.021,-.150],[.030,-.136],[.112,-.126],[.120,-.120],[.120,-.104],[.112,-.098],[.104,-.096],[.104,.03]],40)
    s.rod('Bronze',[x,c-.185,z],[x,low-.004,z],.0105,14)
    s.turn('Bronze',x,low,z,[[.001,-.030],[.027,-.030],[.030,-.027],[.030,-.008],[.024,0],[.0105,.012]],24)
    for(const e of [-1,1])s.box('Steel brushed',x,link.y+.014,z+e*.0215,.036,.070,.011,{r:.003,cell:.1})
  }
  // ---- big pots with trees: two by the pool, two at the bar
  const pots:{at:V;r:number;zone:number}[]=[{at:[-6.15,0,-3.55],r:1.05,zone:1},{at:[6.15,0,-3.55],r:1.05,zone:1},{at:[-4.95,2.25,9.6],r:.80,zone:0},{at:[4.95,2.25,9.6],r:.80,zone:0}]
  for(const q of pots){s.zone=q.zone;const [x,y,z]=q.at;s.turn('Stone pot',x,y,z,[[.30*q.r,0],[.33*q.r,.01],[.40*q.r,.20],[.44*q.r,.44],[.445*q.r,.47],[.43*q.r,.485],[.40*q.r,.47],[.39*q.r,.42]],34);s.turn('Soil',x,y,z,[[.395*q.r,.425],[.2*q.r,.44],[.001,.45]],24)}
  return {solid:s,puts,pots}
}
void ease
