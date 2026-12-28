// The island as a formula: how high the ground is at any place, above and below the sea,
// and where everything stands. x to the right, z towards the floats, in metres.
// Runs in small portions, so that the sea keeps moving while the island is worked out.
import {beach} from './swash'
export const SPAN=640,SIZE=640,NEAR=1024
const {sin,cos,sqrt,abs,min,max,exp,floor,hypot,PI}=Math
export const clamp=(x:number,a=0,b=1)=>x<a?a:x>b?b:x
export const smooth=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
function roll(x:number,y:number){let n=Math.imul(x|0,1597334677)^Math.imul(y|0,-479151671);n=Math.imul(n^(n>>>15),-2048144777);n^=n>>>13;n=Math.imul(n,-1028477379);return ((n^(n>>>16))>>>0)/4294967296}
export function noise(x:number,y:number){
 const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v)
 const a=roll(i,j),b=roll(i+1,j),c=roll(i,j+1),d=roll(i+1,j+1)
 return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v
}
const rough=(x:number,y:number,n:number)=>{let s=0,a=.5,t=0;for(let i=0;i<n;i++){s+=a*noise(x,y);t+=a;a*=.5;const q=x*1.62-y*1.18+3.1;y=x*1.18+y*1.62+7.7;x=q}return s/t}
export function dice(seed:number){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
// Round hills of granite that stand out of the forest: x, z, radius, height.
const DOMES=[[-38,-12,22,10],[-10,-26,20,9],[-70,3,18,8],[47,-8,21,10],[68,-20,15,8],[14,-4,11,4]]
// How much sand lies between the sea and the first palms.
const BEACH=15
// Metres inland; below zero at sea.
export function inland(x:number,z:number){
 const wx=x+9*(noise(x*.021+5,z*.021)-.5)*2,wz=z+9*(noise(x*.021,z*.021+9)-.5)*2
 const k0=hypot(wx/122,wz/64),k1=hypot(wx/(122*122),wz/(64*64))
 let d=k0<1e-4?-64:k0*(k0-1)/k1
 const join=(a:number,b:number,k:number)=>{const h=clamp(.5+.5*(b-a)/k);return b+(a-b)*h-k*h*(1-h)}
 d=join(d,hypot(wx+104,wz-26)-19,26)                       // headland on the left
 const t=clamp(((wx-70)*78+(wz-14)*38)/(78*78+38*38))
 d=join(d,hypot(wx-70-78*t,wz-14-38*t)-(-9*t),20)        // spit of sand on the right
 d=-join(-d,hypot(wx-10,wz-104)-60,18)                     // the bay in front
 d=join(d,hypot(x+176,z-66)+5,5)                         // a small rock with two palms
 return -d+BEACH+3*(noise(x*.09,z*.09)-.5)
}
export function ground(x:number,z:number,s=inland(x,z)):[number,number,number]{
 if(s<0){
   // Lagoon: shallow sand that steepens beyond the reef.
   const t=-s,bars=noise(x*.03+40,z*.03)-.5
   let h=beach(s)-bars*1.5*smooth(33,50,t)
   h+=1.7*smooth(70,92,t)*smooth(118,98,t)*(.55+.9*noise(x*.07,z*.07))
   const o=max(0,t-104);return [(t>30?min(h,-.7):h)-o*o/(o+34)*.72,0,0]
 }
 let h=beach(min(s,13))+.052*max(0,s-13)+.85*smooth(11,20,s)+(.30*smooth(10,16,s)+.35*smooth(24,34,s))*(noise(x*.16,z*.16)-.2)+.14*smooth(10,15,s)*(rough(x*.42,z*.42,2)-.5)
 s-=BEACH
 const up=smooth(13,58,s),g=(a:number,b:number,r:number,q:number)=>exp(-(((x-a)/r)**2)-(((z-b)/q)**2))
 const ridge=1-abs(2*rough(x*.021+11,z*.021+4,3)-1)
 let hill=38*g(-30,-22,42,30)+23*g(52,-22,36,25)+9*g(-84,-4,30,26)+5
 hill*=.70+.42*ridge;hill+=5*(rough(x*.06,z*.06,3)-.5)*up
 h+=hill*up
 let bare=0
 for(const [a,b,r,H] of DOMES){
   if(abs(x-a)>r*1.5||abs(z-b)>r*1.5)continue
   // Slabs that have split and slid: bent outline, steps along the slope, green in the hollows.
   const px=x-a+r*.75*(rough(x*.075+a,z*.075,3)-.5),pz=z-b+r*.75*(rough(x*.075,z*.075+b,3)-.5),q=(px*px*.8+pz*pz*1.15)/(r*r)
   if(q<1){const k=sqrt(1-q),slab=noise(px*.16+pz*.05+a,pz*.055);h+=H*k**.95*(.66+.42*slab)+1.5*(rough(x*.22,z*.22,2)-.5)*k;bare=max(bare,smooth(0,.25,k)*(1-smooth(.56,.68,rough(x*.13+50,z*.13,2)+.08*k)))}
 }
 const wild=smooth(13,24,s+7*(noise(x*.07+3,z*.07)-.5))*(1-bare)
 return [h,bare,wild]
}
export type Plan={map:Float32Array,palms:Float32Array,trees:Float32Array[],bushes:Float32Array[],grass:Float32Array,rocks:Float32Array[],near:Uint8Array,drift:Float32Array[],at:(x:number,z:number)=>number}
// Every yield is a moment for the sea to draw its next picture.
export function* survey():Generator<void,Plan>{
 const map=new Float32Array(SIZE*SIZE*4)
 for(let j=0;j<SIZE;j++){
   for(let i=0;i<SIZE;i++){const x=((i+.5)/SIZE-.5)*SPAN,z=((j+.5)/SIZE-.5)*SPAN,s=inland(x,z),[h,b,w]=ground(x,z,s),k=4*(j*SIZE+i);map[k]=h;map[k+1]=b;map[k+2]=w;map[k+3]=s}
   if(j%8===7)yield
 }
 const pick=(x:number,z:number,c:number)=>{
   const u=clamp((x/SPAN+.5)*SIZE-.5,0,SIZE-1.001),v=clamp((z/SPAN+.5)*SIZE-.5,0,SIZE-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=4*(j*SIZE+i)+c,l=k+4*SIZE
   return (map[k]*(1-a)+map[k+4]*a)*(1-b)+(map[l]*(1-a)+map[l+4]*a)*b
 }
 const at=(x:number,z:number)=>pick(x,z,0),slope=(x:number,z:number)=>[at(x+1,z)-at(x-1,z),at(x,z+1)-at(x,z-1)].map(v=>v/2)
 const r=dice(4711)
 // Palms: root, height; lean x, lean z, size, chance.
 const palms:number[]=[]
 const plant=(x:number,z:number,far=2.6,young=false)=>{
   for(let i=0;i<palms.length;i+=8)if(hypot(palms[i]-x,palms[i+2]-z)<far)return false
   const s=pick(x,z,3)-BEACH,h=at(x,z),gx=pick(x+3,z,3)-pick(x-3,z,3),gz=pick(x,z+3,3)-pick(x,z-3,3),l=hypot(gx,gz)+1e-3
   // Those at the edge of the beach lean out over it, towards the light.
   const lean=s<21?.16+.80*r()*r()+.22*r():.05+.16*r(),turn=(r()-.5)*1.3,c=cos(turn),q=sin(turn),dx=-gx/l,dz=-gz/l
   const H=young?.7+2.2*r():6+3.5*r()+5.5*r()*r(),k=young?.35:1;palms.push(x,h-.34,z,H,k*lean*(dx*c-dz*q),k*lean*(dx*q+dz*c),young?.42+.10*H:.86+.30*r(),r());return true
 }
 for(let i=0;i<5200&&palms.length<8*120;i++){
   const x=(r()-.5)*330,z=-30+r()*130,s=pick(x,z,3)-BEACH
   if(s<-2||s>50||pick(x,z,1)>.05)continue
   const crowd=(.012+smooth(7,13,s))*(s<27?1:.16)*(.03+2.1*noise(x*.055+8,z*.055)**3)
   if(r()<crowd*.42)plant(x,z,s<27?2.3:6)
 }
 // Young ones without much of a trunk along the edge of the wood.
 for(let i=0,n=0;i<3000&&n<34;i++){const x=(r()-.5)*320,z=-20+r()*125,s=pick(x,z,3)-BEACH;if(s>6&&s<20&&pick(x,z,1)<.05&&noise(x*.09+70,z*.09)>.45&&plant(x,z,2.2,true))n++}
 // A few stand alone further down the beach and lean out over it.
 for(const [x,q] of [[-69,-3],[-24,-1],[-21,1],[27,-3],[70,0],[73,1.5]]){let z=110;while(z>0&&pick(x,z,3)<BEACH+q)z--;plant(x,z,1)}
 for(const [x,z] of [[-176,66],[-173.5,64],[118,38],[124,42],[131,43],[104,32]])if(at(x,z)>.5)plant(x,z,1)
 yield
 // Forest: root, size; turn, tint, tilt x, tilt z. Three kinds of trees, two of bushes.
 const trees:number[][]=[[],[],[]],bushes:number[][]=[[],[],[],[]],grass:number[]=[]
 // The far side of the hill is never seen: the bay always faces the floats.
 for(let z=-52;z<72;z+=4.1){
   for(let x=-150;x<160;x+=4.1){
     const px=x+(r()-.5)*3.9,pz=z+(r()-.5)*3.9,s=pick(px,pz,3)-BEACH,[a,b]=slope(px,pz),kind=r()
     if(s<19||pick(px,pz,2)<.55||hypot(a,b)>2.6||r()>smooth(16,30,s)*.97)continue
     const big=(.62+.42*r())*(.72+.28*smooth(19,44,s));trees[kind<.42?0:kind<.80?1:2].push(px,at(px,pz)-.2,pz,big,r()*6.283,r(),a*.05,b*.05)
   }
   yield
 }
 for(let z=-46;z<92;z+=2.3){
   for(let x=-150;x<170;x+=2.3){
     const px=x+(r()-.5)*2.2,pz=z+(r()-.5)*2.2,s=pick(px,pz,3)-BEACH,w=pick(px,pz,2)
     if(s<12||pick(px,pz,1)>.6||r()>(s<31?.62*smooth(12,18,s+6*(noise(px*.13,pz*.13)-.5)):.16+.3*(1-w)+1.1*min(1,max(0,hypot(...slope(px,pz))-.5))))continue
     bushes[r()<.6?0:1].push(px,at(px,pz)-.08,pz,.55+.75*r()*r()+.25*smooth(13,22,s),r()*6.283,r(),0,0)
   }
   yield
 }
 for(let i=0;i<2600;i++){
   const x=(r()-.5)*330,z=-20+r()*130,s=pick(x,z,3)-BEACH
   if(s<4||s>21||pick(x,z,1)>.1||r()>.25+1.1*noise(x*.2,z*.2)-.35*smooth(12,8,s))continue
   grass.push(x,at(x,z)-.03,z,.5+.7*r(),r()*6.283,r(),0,0)
 }
 // Granite boulders: middle, size; turn, tilt, flatness, tint. Big ones first, small ones around them.
 const rocks:number[][]=[[],[],[],[],[],[]]
 const stone=(x:number,z:number,d:number,sink=.30,up=at(x,z),k=d>2.6?floor(r()*5):d>1.1?1+floor(r()*5):r()<.7?5:3,face=r()*6.283)=>{rocks[k].push(x,up+d*(.5-sink)*(k?.8:1),z,d,face,(r()-.5)*(d>2.6?.24:.6),.86+.24*r(),r())}
 const heap=(x:number,z:number,spread:number,n:number,top:number)=>{for(let i=0;i<n;i++){const q=(i/n)**1.5,a=r()*6.283,e=spread*sqrt(r())*(.35+.75*q);stone(x+cos(a)*e,z+sin(a)*e*.7,max(.35,top*(1-q)*(.75+.5*r())))}}
 heap(-124,52,18,32,8.5);heap(-108,68,11,14,5.5);heap(-144,30,13,14,6.5);heap(-176,71,8,12,4.6);heap(-62,46,8,10,4.2);heap(43,65,9,13,4.8);heap(57,57,7,8,3.2);heap(-27,52,3,4,1.8);heap(150,52,5,6,1.6);heap(96,36,5,6,2.4)
 // Two groups of their own on the open beach, from the trees down into the water: the biggest stands
 // on the sand, others lean against it, and one rests on top.
 const down=(x:number,s:number)=>{let z=112;while(z>0&&pick(x,z,3)<s)z-=.5;return z}
 const FACE=[2.2,.5,.4,2.3,2.35,1] // the side worth seeing looks out to sea
 const group=(x:number,s:number,size:number,l:[number,number,number,number,number][])=>{for(const [u,q,d,k,lift] of l){const px=x+u*size,z=down(px,s+q*size);stone(px,z,d*size,.30,at(px,z)+lift*size,k,FACE[k]+(r()-.5)*.5)}}
 group(-56,8,1,[[0,2.5,7.4,0,0],[-5.2,3.6,6.4,4,0],[4.6,4.4,5.2,3,0],[-1.6,-2.2,5.0,1,0],[3.4,-1.2,3.4,2,0],[-6.6,-2.0,3.6,1,0],[-5.9,3.5,2.9,5,3.7],[6.8,1.6,2.2,5,0],[1.4,-5.2,2.4,3,0],[-3.9,-5.4,1.9,5,0],[5.6,-3.2,1.5,5,0],[-9.4,1.0,2.6,2,0],[2.6,-7.6,1.3,5,0],[8.3,-.4,1.1,5,0]])
 group(24,3,1,[[0,0,3.6,1,0],[2.9,1.0,2.7,3,0],[-2.3,1.2,2.2,4,0],[.8,-2.4,1.7,5,0],[3.6,-1.6,1.2,5,0],[-2.9,-1.3,1.0,3,0]])
 heap(-34,8,15,9,5.2);heap(54,8,13,7,4.4);heap(-88,16,10,8,5)
 for(let i=0;i<110;i++){const x=(r()-.5)*330,z=20+r()*85,s=pick(x,z,3);if(s>-5&&s<30)stone(x,z,.18+.5*r()**3,.4)}
 // What lies about: fallen fronds, bleached wood, coconuts. They follow the slope of the sand.
 // Creepers run out from the edge of the wood over the sand; big-leaved plants stand in the light in front of it.
 for(let i=0,n=0,m=0;i<9000&&n+m<330;i++){
   const x=(r()-.5)*330,z=-20+r()*130,s=pick(x,z,3)-BEACH;if(pick(x,z,1)>.05)continue
   if(s>0&&s<13&&n<170&&noise(x*.075+31,z*.075)>.50+.02*Math.abs(s-7)){bushes[2].push(x,at(x,z)+.02,z,.8+.9*r(),r()*6.283,r(),slope(x,z)[0],slope(x,z)[1]);n++}
   else if(s>13&&s<30&&m<160&&noise(x*.11+3,z*.11+50)>.52){bushes[3].push(x,at(x,z)-.05,z,1.0+1.1*r(),r()*6.283,r(),0,0);m++}
 }
 const drift:number[][]=[[],[],[]]
 for(let i=0,n=0;i<4000&&n<58;i++){
   const x=(r()-.5)*330,z=-10+r()*125,s=pick(x,z,3),kind=n%8===0?1:n%3===0?2:0
   if(s<(kind===1?11.5:13)||s>(kind===1?16:34)||pick(x,z,1)>.05)continue
   const g=(a:number,b:number)=>(at(x+a,z+b)-at(x-a,z-b))/3
   drift[kind].push(x,at(x,z)+(n%8===0||n%3===0?-.045:.015),z,.01,-g(1.5,0)/.55,-g(0,1.5)/.55,.75+.5*r(),r());n++
 }
 // No palm grows through a big stone.
 const clear=(a:number[])=>{const o:number[]=[];for(let i=0;i<a.length;i+=8)if(!rocks.some(t=>{for(let k=0;k<t.length;k+=8)if(t[k+3]>1.4&&hypot(t[k]-a[i],t[k+2]-a[i+2])<t[k+3]*.46)return true;return false}))o.push(...a.slice(i,i+8));return o}
 const f=(a:number[])=>new Float32Array(a)
 yield
 // What stands close by, seen from above: stones, trunks, and how much leaf hangs overhead.
 const near=new Uint8Array(NEAR*NEAR*4),k=NEAR/SPAN
 const mark=(x:number,z:number,r:number,soft:number,c:number,top=255)=>{
   const R=r+soft;for(let j=max(0,floor((z-R)*k+NEAR/2));j<=min(NEAR-1,(z+R)*k+NEAR/2);j++)for(let i=max(0,floor((x-R)*k+NEAR/2));i<=min(NEAR-1,(x+R)*k+NEAR/2);i++){
     const d=hypot((i+.5-NEAR/2)/k-x,(j+.5-NEAR/2)/k-z),p=4*(j*NEAR+i)+c,v=top*clamp((R-d)/soft);if(v>near[p])near[p]=v
   }
 }
 for(const a of rocks){for(let i=0;i<a.length;i+=8)if(a[i+3]>.5)mark(a[i],a[i+2],a[i+3]*.43,1.8,0);yield}
 for(let i=0;i<palms.length;i+=8){mark(palms[i],palms[i+2],.1,1.1,1);mark(palms[i]+palms[i+4]*palms[i+3],palms[i+2]+palms[i+5]*palms[i+3],.6,3.4,2,130)}
 for(const a of trees){for(let i=0;i<a.length;i+=8)mark(a[i],a[i+2],2.6*a[i+3],3.4,2);yield}
 // On the shore and in the sea the third channel tells how close the next stone is (below zero).
 for(let j=0;j<SIZE;j++)for(let i=0;i<SIZE;i++){const p=4*(j*SIZE+i);if(map[p+3]<BEACH&&map[p+2]<=0)map[p+2]=-near[4*(((j+.5)*NEAR/SIZE|0)*NEAR+((i+.5)*NEAR/SIZE|0))]/255}
 return {map,near,drift:drift.map(f),palms:f(clear(palms)),trees:trees.map(f),bushes:bushes.map(f),grass:f(grass),rocks:rocks.map(f),at}
}
