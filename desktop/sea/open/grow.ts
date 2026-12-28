/*! Trees and leaf sprays follow the method of mote, https://github.com/3merillon/mote (branch "ava", src/world/trees.ts).
MIT License. Copyright (c) 2026 3merillon
Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. */
// A tree is a list of short limbs and sprays of leaves, grown once from a seed. Each part:
// ax ay az width | bx by bz end (below zero: a spray of leaves) | light, chance, chance, picture.
import {dice,noise} from './shape'
type P=[number,number,number]
const turn=2.39996323,{cos,sin,PI,hypot,atan2,floor}=Math
const move=(p:P,a:number,reach:number,lift:number):P=>[p[0]+cos(a)*reach,p[1]+lift,p[2]+sin(a)*reach]
const along=(a:P,b:P,t:number):P=>a.map((x,i)=>x+(b[i]-x)*t) as P
export type Model={parts:Float32Array,count:number}
const pack=(l:number[][]):Model=>({parts:new Float32Array(l.flat()),count:l.length})
// broad: round tropical crowns; flat: a wide umbrella above the forest.
export function tree(flat:boolean,seed:number):[Model,Model]{
 const random=dice(seed),levels:number[][][]=[[],[]]
 const limb=(a:P,b:P,r:number,end:number,last=1)=>{const l=.86+.28*random();for(let k=0;k<=last;k++)levels[k].push([...a,r,...b,end,l,0,0,0])}
 const spray=(k:number,a:P,b:P,w:number,light:number)=>{levels[k].push([...a,w,...b,-1,light,random(),random(),k])}
 function bough(a:P,b:P,r:number,end:number){
   let from=a;const reach=hypot(a[0]-b[0],a[2]-b[2]),angle=atan2(b[2]-a[2],b[0]-a[0]),curl=(random()-.5)*.39,sag=.12*random()+.01
   for(let i=1;i<=2;i++){const t=i/2,wave=reach*sin(t*PI),q=move(along(a,b,t),angle+PI/2,wave*curl,-wave*sag);limb(from,q,r+(end-r)*(i-1)/2,r+(end-r)*t,0);from=q}
   levels[1].push([...a,r,...b,end,1,0,0,0])
 }
 // Far away one spray per bough. Closer it opens into twigs with their own sprays.
 function foliage(a:P,b:P,angle:number,size:number){
   const light=.75+.41*random(),end=move(b,angle,size*.42,size*.35)
   spray(1,a,end,size*1.15,light)
   for(let j=0;j<8;j++){
     const t=(j+.6)/8,root=along(a,b,t),th=angle+(j%2?-1:1)*(.36+random()*1.26),span=size*(.53+.3*random()),tip=move(root,th,span,span*(flat?.12+random()*.48:.10+random()*.80))
     spray(0,root,move(tip,th,.26*size,.10*size),size*(.44+.14*random()),light*(.77+random()*.44))
   }
 }
 let stem:P=[0,-.8,0];const forks:P[]=[],lean=random()*6.28,spread=flat?1.25:.90+random()*.45,up=flat?1.12:.86+random()*.34
 for(let i=0;i<5;i++){const a=turn*i;limb([0,1.3,0],move([0,0,0],a,.9,-.3),.22,.10,0)}
 for(let i=0;i<9;i++){
   const next=move(stem,lean+1.48*sin(i*1.36)+.54*random(),i<2?.05:.14+.20*random(),.78*up)
   limb(stem,next,.36*(1.21-i*.11),.36*(1.1-i*.11));forks.push(next);stem=next
 }
 for(let i=0;i<9;i++){
   const a=turn*i+random()*.83,start=forks[3+floor(5*i/8)],reach=spread*(4.5-i*.36)*(.64+.63*random()),lift=flat?6.6-start[1]+random()*.9:(.9+1.6*random())*up
   const elbow=move(start,a,reach*.49,lift*(flat?.63:.43)),fork=move(elbow,a+random()-.5,reach*.35,lift*(flat?.37:.57)),r=.17-.012*i
   bough(start,elbow,r,r*.68);bough(elbow,fork,r*.68,r*.43)
   for(let j=0;j<3;j++){
     const head=a+(j-1)*1.24+random()*.73,base=j?fork:elbow,joint=move(base,head,.69+random()*.86,flat?.72:.41+random()*1.28)
     bough(base,joint,r*.45,.033)
     for(const side of [-1,1]){const d=head+side*(.25+random()*.8),tip=move(joint,d,.88+random()*.85,flat?.16+random()*.5:.24+random()*1.1);foliage(joint,tip,d,flat?1.20:1.25+random()*.5)}
   }
 }
 return [pack(levels[0]),pack(levels[1])]
}
// Low plants: leaves that rise from one foot. straps: long arching blades, as of pandanus and fern.
export function shrub(straps:boolean,seed:number,n:number):Model{
 const r=dice(seed),l:number[][]=[]
 for(let i=0;i<n;i++){
   const a=turn*i+r()*.7,t=(i+.5)/n,e=straps?.45+.85*t:.12+1.25*t,len=straps?1.15-.35*t:.62+.35*r(),lift=straps?0:.15+.75*sin(e)*r()
   const from:P=straps?[0,.05+.25*t,0]:[cos(a)*.55*(1-t)*r(),lift*.7,sin(a)*.55*(1-t)*r()]
   const mid=move(from,a,cos(e)*len,sin(e)*len)
   if(straps){l.push([...from,.17,...mid,-1,.72+.4*t,r(),r(),2]);l.push([...mid,.15,...move(mid,a,len*.55,-len*(.55-.35*t)),-1,.95+.2*t,r(),r(),3])}
   else l.push([...from,.42+.16*r(),...mid,-1,.70+.45*t*r()+.1,r(),r(),r()<.22?4:0])
 }
 return pack(l)
}
// A few very large leaves on stalks. creeper: runners that lie on the sand.
export function broad(seed:number,creeper:boolean):Model{
 const r=dice(seed),l:number[][]=[]
 if(creeper)for(let i=0;i<15;i++){let a=turn*i+r(),p:P=[cos(a)*.12,.03,sin(a)*.12];for(let j=0;j<3;j++){a+=(r()-.5)*1.1;const q=move(p,a,.62+.35*r(),(j?0:.05)-.01*r());l.push([...p,.36+.10*r(),...q,-1,.85+.3*r(),r(),r(),8]);p=q}}
 else for(let i=0;i<9;i++){
   const a=turn*i+r()*.5,t=i/9,e=1.42-1.05*t,foot:P=[cos(a)*.06,.1,sin(a)*.06],neck=move(foot,a,cos(e)*.75,sin(e)*.85+.25),tip=move(neck,a,1.15+.35*t,.72-1.30*t)
   l.push([...foot,.030,...neck,.018,.8,0,0,0]);l.push([...neck,.46+.12*r(),...tip,-1,.80+.30*r(),r(),r(),7])
 }
 return pack(l)
}
export function tuft(seed:number):Model{const r=dice(seed),l:number[][]=[];for(let i=0;i<6;i++){const a=i*1.3+r(),d=.15+.5*r();l.push([cos(a)*d*.6,-.05,sin(a)*d*.6,.62,cos(a)*(d+.25),.55+.35*r(),sin(a)*(d+.25),-1,.9+.2*r(),r(),r(),5])}return pack(l)}
// Pictures of leaves, painted once: red is the shade of each leaf, green marks blossom.
// 0 open spray, 1 dense spray for a distance, 2 and 3 blade and its tip, 4 spray with flowers, 5 grass, 6 palm frond,
// 7 one large torn leaf, as of banana, 8 creeper of the beach with its trumpets.
export const LEAVES=9
export function* paint(size:number):Generator<ImageData>{
 const c=document.createElement('canvas');c.width=c.height=size
 const x=c.getContext('2d',{willReadFrequently:true})!,random=dice(619),k=size/256
 const shade=(lo=82,hi=244)=>{x.fillStyle='rgb('+(lo+random()*(hi-lo)|0)+',0,92)'}
 const leaf=(l:number,w:number)=>{x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-w,-.2*l,-w,-.76*l,0,-l);x.bezierCurveTo(w,-.78*l,w,-.33*l,0,0);x.fill()}
 // One half turned to the light, a pale midrib, side veins, a darker rim.
 function veins(l:number,w:number){
   x.save();x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-w,-.2*l,-w,-.76*l,0,-l);x.bezierCurveTo(w,-.78*l,w,-.33*l,0,0);x.clip()
   const g=x.createLinearGradient(-w*.7,0,w*.7,0);g.addColorStop(0,'rgba(20,0,92,.34)');g.addColorStop(.49,'rgba(40,0,92,.05)');g.addColorStop(.51,'rgba(255,0,92,.42)');g.addColorStop(1,'rgba(255,0,92,.10)');x.fillStyle=g;x.fillRect(-w,-l,2*w,l)
   if(l*k>14){x.strokeStyle='rgba(20,0,92,.22)';x.lineWidth=.7;x.beginPath();for(let q=.14;q<.9;q+=.12)for(const s of [-1,1]){x.moveTo(0,-q*l);x.quadraticCurveTo(s*w*.5,-(q+.05)*l,s*w,-(q+.17)*l)}x.stroke()}
   x.strokeStyle='rgba(255,0,92,.75)';x.lineWidth=Math.max(.6,l*.022);x.beginPath();x.moveTo(0,0);x.lineTo(0,-l*.94);x.stroke();x.restore()
 }
 function shoot(px:number,py:number,angle:number,length:number,depth:number,n:number,bloom:number){
   x.save();x.translate(px,py);x.rotate(angle);x.strokeStyle='rgb(70,0,39)';x.lineWidth=length*.013+.5;x.beginPath();x.moveTo(0,0);x.lineTo(0,-length);x.stroke()
   for(let j=0;j<n;j++)for(const side of [-1,1]){
     const t=(j+random()*.6)/n,a=side*(.36+.75*random())*(1.15-.42*t),span=length*(.58-.31*t)*(.58+random()*.49)
     if(depth){shoot(0,-t*length,a,span,depth-1,7,bloom);continue}
     x.save();x.translate(0,-t*length);x.rotate(a);const l=span*.80,w=l*(.25+random()*.13);shade(70,215);leaf(l,w);veins(l,w)
     if(random()<bloom){x.translate(0,-l);x.fillStyle='rgb('+(150+random()*105|0)+',255,0)';for(let i=0;i<5;i++){x.rotate(1.2566);x.beginPath();x.ellipse(0,-l*.26,l*.17,l*.27,0,0,7);x.fill()}}
     x.restore()
   }
   x.restore()
 }
 for(let i=0;i<LEAVES;i++){
   x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,256,256)
   if(i===0||i===4)shoot(128,255,0,211,1,7,i?.30:0)
   else if(i===1)shoot(128,255,0,205,2,7,0)
   else if(i===2||i===3)for(let j=0;j<5;j++){x.save();x.translate(128+(j-2)*42,i===2?262:260);x.rotate((j-2)*(i===2?.02:.10));shade();if(i===2){const w=15;x.fillRect(-w,-262,2*w,264);x.fillStyle='rgba(255,0,92,.4)';x.fillRect(0,-262,w,264)}else{leaf(235-random()*40,20)}x.restore()}
   else if(i===5)for(let j=0;j<34;j++){x.save();x.translate(60+random()*136,256);x.rotate((random()-.5)*1.1);shade();leaf(120+random()*125,3.2+random()*2.6);x.restore()}
   else if(i===7){
     x.translate(128,254);x.strokeStyle='rgb(200,0,92)';x.lineWidth=5;x.beginPath();x.moveTo(0,0);x.lineTo(0,-40);x.stroke();x.translate(0,-22)
     // The wind has torn it along its side veins.
     for(let j=0;j<44;j++)for(const s of [-1,1]){
       const t=j/44,w=66*Math.sqrt(Math.sin(Math.min(1,t*1.05+.03)*3.05))*(random()<.16?.72+.2*random():1),y=-t*212,d=212/44+(random()<.13?-1.6:.9)
       x.fillStyle='rgb('+((s>0?172:112)+random()*46|0)+',0,92)';x.beginPath();x.moveTo(0,y);x.quadraticCurveTo(s*w*.6,y-7,s*w,y-19);x.lineTo(s*w,y-19-d);x.quadraticCurveTo(s*w*.6,y-7-d,0,y-d);x.fill()
     }
     x.strokeStyle='rgb(250,0,92)';x.lineWidth=3.4;x.beginPath();x.moveTo(0,0);x.lineTo(0,-226);x.stroke()
   }else if(i===8){
     x.strokeStyle='rgb(120,0,92)';x.lineWidth=2.5;x.beginPath();x.moveTo(128,256);x.quadraticCurveTo(140,130,124,8);x.stroke()
     for(let j=0;j<30;j++){
       const t=(j+random())/30,s=j%2?-1:1,l=26+random()*20;x.save();x.translate(130-6*t+s*(10+random()*44),252-t*238);x.rotate(s*(.2+random()*1.1));shade(100,235)
       if(j%6===3){x.fillStyle='rgb(215,255,0)';for(let q=0;q<5;q++){x.rotate(1.2566);x.beginPath();x.ellipse(0,-l*.30,l*.26,l*.34,0,0,7);x.fill()}x.fillStyle='rgb(255,190,0)';x.beginPath();x.arc(0,0,l*.13,0,7);x.fill()}
       // Leaves with a notch, like a goat's foot.
       else{x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-l*.9,-l*.1,-l*.8,-l*1.05,-l*.22,-l);x.quadraticCurveTo(0,-l*.8,l*.22,-l);x.bezierCurveTo(l*.8,-l*1.05,l*.9,-l*.1,0,0);x.fill();x.strokeStyle='rgba(255,0,92,.7)';x.lineWidth=1.2;x.beginPath();x.moveTo(0,0);x.lineTo(0,-l*.82);x.stroke()}
       x.restore()
     }
   }else{
     // Frond: the stalk runs from bottom to top, leaflets reach out to both sides.
     x.strokeStyle='rgb(235,0,60)';x.lineWidth=5;x.beginPath();x.moveTo(128,256);x.lineTo(128,6);x.stroke()
     for(let j=0;j<64;j++)for(const side of [-1,1]){
       const t=(j+.5+.6*random())/64,y=250-t*244,l=124*Math.min(1,.42+2.1*t)*Math.sqrt(Math.max(.04,1-t**3.2))*(.74+.30*random())
       x.save();x.translate(128,y);x.rotate(side*(1.26-.80*t+.26*(random()-.5)));shade(105,235);leaf(l,1.75);x.restore()
     }
   }
   // Colour runs on under the clear parts, so that small copies keep no dark rims.
   const d=x.getImageData(0,0,size,size);for(let p=0;p<d.data.length;p+=4)if(d.data[p+3]<12){d.data[p]=150;d.data[p+1]=0}
   yield d
 }
}
