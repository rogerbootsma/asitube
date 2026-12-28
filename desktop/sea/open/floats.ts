// The inflatables. Every float is built from welded, puffed-up vinyl panels when
// it is first chosen, so none of them needs a download. The vertex data carries
// the distance to the nearest weld (the shader puckers the skin there), a soft
// occlusion term and the finish of the material.
import * as T from './mini'
type V=[number,number,number]
type Fn=(u:number,v:number)=>V
type Weld=(u:number,v:number)=>[number,number] // distance to the weld, place along it
type Paint={color:number,finish?:number}
export const VINYL=0,MATTE=1,PEARL=2,GLITTER=3,GOLD=4,RUBBER=5,ROPE=6
const TAU=2*Math.PI,{sin,cos,sqrt,abs,min,max,exp,PI,hypot,atan2,sign}=Math
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const smooth=(a:number,b:number,x:number)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
const NEVER:Weld=()=>[1,0]
class Build{
 p:number[]=[];n:number[]=[];c:number[]=[];a:number[]=[];i:number[]=[]
 solid:((x:number,y:number,z:number)=>number)[]=[] // rough shapes for occlusion
 patch(f:Fn,nu:number,nv:number,paint:Paint,weld:Weld=NEVER,box:[number,number,number,number]=[0,1,0,1],flip=1){
   const start=this.p.length/3,[u0,u1,v0,v1]=box,col=new T.Color(paint.color),h=.0015
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
     const u=mix(u0,u1,i/nu),v=mix(v0,v1,j/nv),q=f(u,v)
     const uu=max(.002,min(.998,u)),vv=max(.004,min(.996,v)),poles=u<.002||u>.998||v<.004||v>.996
     const o=poles?f(uu,vv):q,a=f(uu+h,vv),b=f(uu,vv+h)
     const ax=a[0]-o[0],ay=a[1]-o[1],az=a[2]-o[2],bx=b[0]-o[0],by=b[1]-o[1],bz=b[2]-o[2]
     let x=(ay*bz-az*by)*flip,y=(az*bx-ax*bz)*flip,z=(ax*by-ay*bx)*flip
     const l=hypot(x,y,z)||1
     this.p.push(...q);this.n.push(x/l,y/l,z/l);this.c.push(col.r,col.g,col.b)
     const [e,w]=weld(u,v);this.a.push(e,w,1,paint.finish??VINYL)
   }
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
     const a=start+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1
     this.i.push(a,b,c,b,d,c)
   }
 }
 // The seat tube: panels that swell between radial welds.
 ring(count:number,paint:(k:number)=>Paint,o:{lines?:[number,number,Paint][],R?:number,r?:number,bulge?:number,turn?:number,puff?:(a:number)=>number}={}){
   const R=o.R??.68,r=o.r??.25,bulge=o.bulge??.010,turn=o.turn??0,seg=TAU/count
   const skin=(ang:number,v:number):V=>{
     const x=(((ang-turn)/seg)%1+1)%1,e=min(x,1-x)*seg*R
     const puff=1-bulge*exp(-e/.022)/r-(bulge*.55)*exp(-e/.09)/r+(o.puff?.(ang)??0)
     const t=v*TAU,q=R+r*puff*cos(t)
     return [q*sin(ang),r*puff*sin(t),q*cos(ang)]
   }
   const bands=[...(o.lines??[])].sort((a,b)=>a[0]-b[0]),cuts:[number,number,Paint|null][]=[]
   let v=0;for(const [a,b,c] of bands){if(a>v)cuts.push([v,a,null]);cuts.push([a,b,c]);v=b}
   if(v<1)cuts.push([v,1,null])
   for(let k=0;k<count;k++)for(const [a,b,c] of cuts){
     const n=18,f:Fn=(u,w)=>{const s=u-.13*sin(TAU*u);return skin(turn+(k+s)*seg,w)}
     this.patch(f,n,max(2,Math.round((b-a)*52)),c??paint(k),(u,w)=>{const s=u-.13*sin(TAU*u);return [min(s,1-s)*seg*R,(w+k*.37)*TAU*r]},[0,1,a,b])
   }
   this.solid.push((x,y,z)=>hypot(hypot(x,z)-R,y)-r)
 }
 // A tube along a curve with rounded, welded ends.
 tube(pts:V[],radius:(t:number)=>number,paint:Paint,o:{n?:number,sides?:number,flat?:number,welds?:number,solid?:boolean,seam?:boolean,lines?:[number,number,Paint][]}={}){
   const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'centripetal'),K=64
   const fr=curve.computeFrenetFrames(K,false),len=curve.getLength(),flat=o.flat??1,welds=o.welds??0
   const at=curve.getSpacedPoints(K)
   const f:Fn=(u,v)=>{
     const s=u*K,i=min(K-1,Math.floor(s)),q=s-i,P=at[i],Q=at[i+1],A=fr.normals[i],B=fr.normals[i+1],C=fr.binormals[i],D=fr.binormals[i+1]
     const m=radius(u),d=min(u,1-u)*len,cap=d<m?sqrt(max(0,1-(1-d/m)**2)):1
     let r=m*cap
     if(welds){const x=(u*welds)%1,e=min(x,1-x)*len/welds;r*=1-.10*exp(-e/.012)-.05*exp(-e/.05)}
     const a=v*TAU,c=cos(a)*r,e=sin(a)*r*flat
     return [mix(P.x,Q.x,q)+mix(A.x,B.x,q)*c+mix(C.x,D.x,q)*e,mix(P.y,Q.y,q)+mix(A.y,B.y,q)*c+mix(C.y,D.y,q)*e,mix(P.z,Q.z,q)+mix(A.z,B.z,q)*c+mix(C.z,D.z,q)*e]
   }
   const weld:Weld=(u,v)=>{
     const along=min(v,1-v,abs(v-.5))*TAU*radius(u)
     if(!welds)return [o.seam===false?1:along,u*len]
     const x=(u*welds)%1,e=min(x,1-x)*len/welds
     return e<along||o.seam===false?[e,v*TAU*radius(u)]:[along,u*len]
   }
   const n=o.n??Math.max(10,Math.round(len*46)),s=o.sides??26
   let last=0
   for(const [a,b,c] of [...(o.lines??[]),[1,1,paint]] as [number,number,Paint][]){
     if(a>last)this.patch(f,Math.max(2,Math.round(n*(a-last))),s,paint,weld,[last,a,0,1],-1)
     if(b>a)this.patch(f,Math.max(2,Math.round(n*(b-a))),s,c,weld,[a,b,0,1],-1)
     last=b
   }
   if(o.solid!==false)for(let i=0;i<=8;i++){const P=at[Math.round(i/8*K)],r=radius(i/8);this.solid.push((x,y,z)=>hypot(x-P.x,y-P.y,z-P.z)-r)}
 }
 // An air-filled ball or cushion, two halves welded along one line.
 blob(at:V,size:V,paint:Paint,o:{turn?:V,n?:number,seam?:number,solid?:boolean,shape?:(d:V)=>number}={}){
   const e=new T.Euler(...(o.turn??[0,0,0]) as V,'YXZ'),m=new T.Matrix4().makeRotationFromEuler(e),n=o.n??22,t=new T.Vector3()
   const f:Fn=(u,v)=>{
     const a=u*TAU,b=v*PI,d:V=[sin(b)*sin(a),-cos(b),sin(b)*cos(a)],k=o.shape?.(d)??1
     t.set(d[0]*size[0]*k,d[1]*size[1]*k,d[2]*size[2]*k).applyMatrix4(m)
     return [t.x+at[0],t.y+at[1],t.z+at[2]]
   }
   const r=max(...size)
   this.patch(f,n*2,n,paint,o.seam===0?NEVER:(u,v)=>{const a=u*TAU,b=v*PI,x=abs(sin(b)*sin(a));return [x*size[0],atan2(cos(b)*size[1],sin(b)*cos(a)*size[2])*r]})
   if(o.solid!==false&&r>.03){
     const inv=m.clone().invert(),q=new T.Vector3(),s=min(...size)
     this.solid.push((x,y,z)=>{q.set(x-at[0],y-at[1],z-at[2]).applyMatrix4(inv);const k=hypot(q.x/size[0],q.y/size[1],q.z/size[2]);return (k-1)*s})
   }
 }
 // A flat cut-out filled with air: fins, wings, leaves, crowns.
 pillow(outline:[number,number][],thick:number,paint:Paint,place:(x:number,y:number,z:number)=>V,o:{n?:number,ribs?:number,centre?:[number,number],hem?:number}={}){
   const c=o.centre??[outline.reduce((s,p)=>s+p[0],0)/outline.length,outline.reduce((s,p)=>s+p[1],0)/outline.length]
   const loop=new T.CatmullRomCurve3(outline.map(p=>new T.Vector3(p[0],p[1],0)),true,'catmullrom',.55),len=loop.getLength(),K=160,at=loop.getSpacedPoints(K),v=new T.Vector3()
   const edge=(u:number)=>{const s=((u%1)+1)%1*K,i=Math.floor(s);return v.copy(at[i]).lerp(at[i+1]??at[0],s-i)}
   const n=o.n??Math.max(36,Math.round(len*70)),hem=o.hem??.012
   // Which way round the outline runs, also after a mirrored placement.
   const e0=place(c[0],c[1],0),q0=edge(.1).clone(),q1=edge(.12).clone(),e1=place(q0.x,q0.y,0),e2=place(q1.x,q1.y,0),e3=place(c[0],c[1],.01)
   const A=e2.map((k,i)=>k-e1[i]),D=e1.map((k,i)=>k-e0[i]),U=e3.map((k,i)=>k-e0[i])
   const way=sign((A[1]*D[2]-A[2]*D[1])*U[0]+(A[2]*D[0]-A[0]*D[2])*U[1]+(A[0]*D[1]-A[1]*D[0])*U[2])||1
   for(const side of [1,-1]){
     const f:Fn=(u,w)=>{
       const q=edge(u),x=mix(c[0],q.x,w),y=mix(c[1],q.y,w),d=hypot(q.x-c[0],q.y-c[1])
       let h=thick*sqrt(max(0,1-w**2.3))*min(1,d/(thick*1.2))
       if(o.ribs)h*=1-.38*exp(-60*(((x-c[0])*o.ribs%1+1.5)%1-.5)**2)
       return place(x,y,h*side)
     }
     this.patch(f,n,12,paint,(u,w)=>{const q=edge(u);return [(1-w)*hypot(q.x-c[0],q.y-c[1]),u*len]},[0,1,0,1],side*way)
     // The flat weld that sticks out all the way round.
     const g:Fn=(u,w)=>{const q=edge(u),x=q.x-c[0],y=q.y-c[1],l=hypot(x,y)||1;return place(q.x+x/l*hem*w,q.y+y/l*hem*w,side*.0012)}
     this.patch(g,n,1,paint,(u,w)=>[.02+w*.01,u*len],[0,1,0,1],side*way)
   }
   const m=place(c[0],c[1],0),r=min(...outline.map(p=>hypot(p[0]-c[0],p[1]-c[1])))*.6;this.solid.push((x,y,z)=>hypot(x-m[0],y-m[1],z-m[2])-r)
 }
 torus(R:number,r:number,y:number,paint:Paint,o:{n?:number,sides?:number,a0?:number,a1?:number}={}){
   const a0=o.a0??0,a1=o.a1??TAU
   this.patch((u,v)=>{const a=mix(a0,a1,u),t=v*TAU,q=R+r*cos(t);return [q*sin(a),y+r*sin(t),q*cos(a)]},o.n??96,o.sides??8,paint,(u,v)=>[1,u*R*TAU])
 }
 // A shallow welded seat inside the tube.
 seat(paint:Paint,welt:Paint,o:{spokes?:number,y?:number}={}){
   const k=o.spokes??12,y0=o.y??-.02
   const f:Fn=(u,v)=>{const a=u*TAU,r=v*.505,x=((u*k)%1+1)%1,e=min(x,1-x)*TAU*r/k,c=abs(r-.19);return [r*sin(a),y0+.10*(r/.5)**3+.030*(1-exp(-e/.03))*smooth(.02,.12,r)*(1-exp(-c/.03))*(1-smooth(.42,.5,r)),r*cos(a)]}
   this.patch(f,k*12,20,paint,(u,v)=>{const r=v*.505,x=((u*k)%1+1)%1,e=min(x,1-x)*TAU*r/k;return [min(e,abs(r-.19)),r+u*3]},[0,1,.01,1],-1)
   this.torus(.19,.004,y0+.006,welt,{sides:6})
 }
 handle(angle:number,strap:Paint,pad:Paint){
   const at=(u:number,y:number,R=.68):V=>[R*sin(angle+u),y,R*cos(angle+u)]
   for(const u of [-.19,.19]){const [x,y,z]=at(u,.236);this.blob([x,y,z],[.074,.017,.074],pad,{n:12,seam:0,solid:false});this.blob([x,y+.012,z],[.05,.014,.05],{color:strap.color,finish:RUBBER},{n:10,seam:0,solid:false})}
   this.tube([at(-.19,.245),at(-.155,.300),at(-.06,.322),at(.06,.322),at(.155,.300),at(.19,.245)],()=>.0195,strap,{sides:12,n:30,seam:false,solid:false})
   for(let i=-4;i<=4;i++){const u=i*.027,[x,y,z]=at(u,.3225);this.blob([x,y,z],[.0245,.0245,.0062],{color:strap.color,finish:RUBBER},{turn:[0,angle+u+PI/2,0],n:7,seam:0,solid:false})}
 }
 valve(angle:number,cap:number){
   const x=.68*sin(angle),z=.68*cos(angle)
   for(const [r,h,y,c] of [[.052,.010,.247,0xf4f4ee],[.037,.016,.257,cap],[.026,.012,.270,0xf4f4ee]] as const)
     this.patch((u,v)=>{const a=u*TAU,s=v<.3?v/.3:1,q=v<.3?0:v<.7?(v-.3)/.4:1;return v<.7?[x+r*sin(a),y+h*(v/.7),z+r*cos(a)]:[x+r*(1-(v-.7)/.3)*sin(a),y+h,z+r*(1-(v-.7)/.3)*cos(a)]},24,10,{color:c,finish:RUBBER})
 }
 rope(R:number,y:number,paint:Paint,clips:number,clip:Paint){
   for(let k=0;k<clips;k++){
     const a=k*TAU/clips,b=a+TAU/clips,at=(t:number):V=>{const g=mix(a,b,t),s=.030*sin(PI*t);return [(R+s)*sin(g),y-.055*sin(PI*t),(R+s)*cos(g)]}
     this.tube([at(0),at(.25),at(.5),at(.75),at(1)],()=>.0125,paint,{sides:10,n:34,seam:true,solid:false})
     this.blob([R*.995*sin(a),y,R*.995*cos(a)],[.034,.05,.022],clip,{turn:[0,a,0],n:9,seam:0,solid:false})
   }
 }
 eye(at:V,dir:number,size:number,o:{white?:number,iris?:number,lash?:boolean,lid?:number,tilt?:number}={}){
   const s=size,d=(x:number,y:number,z:number):V=>[at[0]+x*cos(dir)+z*sin(dir),at[1]+y,at[2]-x*sin(dir)+z*cos(dir)]
   const turn:V=[o.tilt??0,dir,0]
   if(o.white!==-1)this.blob(at,[s,s*1.12,s*.42],{color:o.white??0xffffff,finish:MATTE},{turn,n:16,seam:0,solid:false})
   if(o.iris!==undefined)this.blob(d(0,0,s*.16),[s*.78,s*.90,s*.36],{color:o.iris},{turn,n:14,seam:0,solid:false})
   this.blob(d(0,0,s*(o.iris!==undefined?.25:.18)),[s*.60,s*.74,s*.34],{color:0x0b0d16},{turn,n:14,seam:0,solid:false})
   this.blob(d(s*.2,s*.28,s*.53),[s*.19,s*.21,s*.05],{color:0xffffff,finish:MATTE},{turn,n:8,seam:0,solid:false})
   this.blob(d(-s*.17,-s*.27,s*.52),[s*.09,s*.1,s*.04],{color:0xffffff,finish:MATTE},{turn,n:7,seam:0,solid:false})
   if(o.lid!==undefined)this.blob(d(0,s*.62,-s*.04),[s*1.08,s*.62,s*.50],{color:o.lid},{turn,n:14,solid:false})
   if(o.lash)for(const k of [-1,0,1])this.tube([d(k*s*.42,s*.86,s*.14),d(k*s*.62,s*1.12,s*.26),d(k*s*.92,s*1.30,s*.24)],t=>s*.075*(1-.6*t),{color:0x14121c},{sides:7,n:8,seam:false,solid:false})
 }
 finish(){
   // Sky that each point can see: short feelers along the normal.
   const {p,n,a,solid}=this
   for(let i=0;i<p.length/3;i++){
     let o=0
     const x=p[3*i],y=p[3*i+1],z=p[3*i+2],X=n[3*i],Y=n[3*i+1],Z=n[3*i+2]
     for(const [d,w] of [[.045,1.0],[.17,.8]]){
       let s=d;const qx=x+X*d,qy=y+Y*d,qz=z+Z*d
       for(const f of solid)s=min(s,f(qx,qy,qz))
       o+=w*(1-max(0,s)/d)
     }
     a[4*i+2]=max(.16,1-.72*min(1,o))
   }
   const g=new T.BufferGeometry()
   for(const [k,v,s] of [['position',p,3],['normal',n,3],['color',this.c,3],['aux',a,4]] as const)g.setAttribute(k,new T.BufferAttribute(new Float32Array(v),s))
   g.setIndex(this.i.length>0?new T.BufferAttribute(p.length/3>65535?new Uint32Array(this.i):new Uint16Array(this.i),1):null)
   g.userData.cell=.028
   return g
 }
}
type Palette=number[]
type Design={name:string,colors:[string,Palette][],make:(b:Build,c:Palette)=>void}
const white=0xfdfaf2,dark=0x10131f
const arc=(R:number,a:number,y:number):V=>[R*sin(a),y,R*cos(a)]
// Heads sit on the outer side of the tube, so they never hide the passenger.
const HEAD=.79 // angle of the figurehead, from straight ahead
const around=(a:number)=>{const s=sin(a),c=cos(a);return (x:number,y:number,z:number):V=>[.68*s+x*c+z*s,y,.68*c-x*s+z*c]}
// Folded wings hug the outside of the tube and lift at the tips.
const wing=(b:Build,side:number,paint:Paint,tip:Paint,o:{size?:number,lift?:number}={})=>{
 const s=o.size??1,up=o.lift??.12
 for(let k=2;k>=0;k--){
   const L=(.62-.13*k)*s,W=(.150-.018*k)*s,out:[number,number][]=[[-.10*s,-W*.10],[-.04*s,W*.85],[L*.30,W*1.05],[L*.72,W*.80],[L,W*.42],[L*.80,-W*.15],[L*.62,-W*.48],[L*.30,-W*.80],[0,-W*.72]]
   b.pillow(out,.040*s,k===1?tip:paint,(x,y,z)=>{
     const t=max(0,(x+.1)/(L+.1)),g=side*(PI/2-.62+(x+.05)*1.18),f=.62-.17*k+y*3.1+t*t*.25,r=.262+.022*(2-k)+z+up*t*t
     return [(.68+r*cos(f))*sin(g),r*sin(f)+up*.75*t*t,(.68+r*cos(f))*cos(g)]
   },{n:60,centre:[L*.30,0]})
 }
}
const tail=(b:Build,paint:Paint,o:{size?:number,up?:number}={})=>{
 const s=o.size??1
 for(const k of [-1,1,0])b.pillow([[0,-.055],[.10,.075],[.24,.085],[.36,.035],[.40,-.01],[.33,-.055],[.18,-.09]],.045*s,paint,(x,y,z)=>{
   const g=PI+k*(.13+x*.35),R=.80+x*.62*s,h=.08+x*.72*s-(x*x)*.35+(k?0:.045)+z*.8
   return [R*sin(g)+y*cos(g)*s,h-abs(y)*.25,R*cos(g)-y*sin(g)*s-z*.5]},{ribs:0,centre:[.17,0]})
}
const base=(b:Build,body:Paint,trim:number,o:{seat?:number,panels?:number,paint?:(k:number)=>Paint,handles?:number[],pad?:number,seatFinish?:number}={})=>{
 b.ring(o.panels??16,o.paint??(()=>body),{lines:[[.956,.972,{color:trim,finish:MATTE}]]})
 b.seat({color:o.seat??body.color,finish:o.seatFinish},{color:trim,finish:MATTE})
 b.torus(.930,.0065,-.004,{color:trim},{n:140})
 for(const a of o.handles??[-1.75,2.35])b.handle(a,{color:0x1b2031,finish:RUBBER},{color:o.pad??trim})
 b.valve(PI-.45,trim)
}
const DESIGNS:Record<string,Design>={
 ring:{name:'Classic ring',colors:[['Lagoon',[0x07b8bb,white,0x0a4a72,0xffc93d]],['Cherry',[0xe8283c,white,0x8f1024,0xffd9a0]],['Lemon',[0xffc21a,white,0x1c4f9c,0xff7a45]]],make(b,c){
   base(b,{color:c[0]},c[2],{panels:16,paint:k=>({color:k%4===0?c[1]:c[0]}),handles:[-.95,.95,PI-.55,PI+.55]})
   for(let k=0;k<4;k++)for(const s of [-1,1])for(const [d,w,col] of [[0,.016,c[2]],[.030,.016,c[3]]] as const){
     const a=(k*4+.5)*TAU/16+s*(TAU/32+d+.004)
     b.patch((u,v)=>{const g=a+(u-.5)*w,t=v*TAU,r=.2465;return [(.68+r*cos(t))*sin(g),r*sin(t),(.68+r*cos(t))*cos(g)]},2,44,{color:col,finish:MATTE})
   }
 }},
 rescue:{name:'Rescue ring',colors:[['Harbour',[0xff4a14,white,0xf3ead2]],['Navy',[0x123a7a,white,0xf3ead2]],['Beach',[0xff5f8d,white,0xfff0b8]]],make(b,c){
   b.ring(16,k=>({color:k%4<1?c[1]:c[0]}),{bulge:.007,turn:TAU/32})
   b.seat({color:c[1]},{color:c[0]});b.rope(.93,.045,{color:c[2],finish:ROPE},8,{color:0x23283a,finish:RUBBER});b.valve(PI-.45,c[0])
   b.handle(-.62,{color:0x1b2031,finish:RUBBER},{color:c[1]});b.handle(.62,{color:0x1b2031,finish:RUBBER},{color:c[1]})
 }},
 flamingo:{name:'Flamingo',colors:[['Rose',[0xff6f9c,0xffb9cd,0xe0326f,white]],['Coral',[0xff6a4d,0xffb59a,0xd63a2a,white]],['Pearl',[0xffb9cf,0xffe1ea,0xf27aa4,white]]],make(b,c){
   const F=c[0]===0xffb9cf?PEARL:VINYL,M:Paint={color:c[0],finish:F},P=around(HEAD)
   base(b,M,c[2],{seat:c[1],seatFinish:F});wing(b,1,M,{color:c[1],finish:F});wing(b,-1,M,{color:c[1],finish:F});tail(b,M)
   b.tube([P(0,.06,-.02),P(0,.30,.15),P(0,.53,.13),P(0,.75,-.02),P(0,.96,-.02),P(0,1.10,.10),P(0,1.09,.22)],t=>mix(.135,.098,smooth(0,.5,t)),M,{welds:9,sides:30,n:90})
   b.blob(P(0,1.10,.20),[.142,.140,.172],M,{turn:[.12,HEAD,0],n:28})
   b.tube([P(0,1.085,.30),P(0,1.075,.42),P(0,1.00,.525),P(0,.905,.545)],t=>mix(.098,.040,t**1.4),{color:c[3]},{sides:24,n:34,lines:[[.56,1,{color:dark}]]})
   for(const s of [-1,1]){b.eye(P(s*.118,1.135,.255),HEAD+s*1.12,.050,{lash:true});b.blob(P(s*.119,1.045,.285),[.034,.022,.012],{color:c[2]},{turn:[0,HEAD+s*1.1,0],n:9,seam:0,solid:false})}
   for(const k of [-1,0,1])b.tube([P(k*.02,1.21,.17),P(k*.05,1.31,.13),P(k*.075,1.36,.05-abs(k)*.01)],t=>.036*(1-.35*t),{color:k?c[0]:c[1],finish:F},{sides:12,n:12})
 }},
 duck:{name:'Sailor duck',colors:[['Classic',[0xffc414,0xffe06a,0xf08a00,0xff6a13,0x173f86]],['Bluebird',[0x38a9f0,0x9fdcff,0x1569b8,0xffa61c,0xc0202f]],['Mint',[0x6fe0b8,0xc8fbe6,0x1f9c78,0xff8a3c,0x3b2c74]]],make(b,c){
   const M:Paint={color:c[0]},P=around(HEAD)
   base(b,M,c[2],{seat:c[1]});wing(b,1,M,{color:c[1]});wing(b,-1,M,{color:c[1]});tail(b,M,{size:.9})
   b.tube([P(0,.04,-.02),P(0,.28,.05),P(0,.48,.05)],t=>mix(.19,.15,t),M,{sides:30,n:26})
   b.blob(P(0,.62,.07),[.228,.215,.222],M,{turn:[0,HEAD,0],n:32})
   for(const [y,h,z,col] of [[.578,.040,.285,c[3]],[.548,.028,.268,c[3]]] as const)
     b.blob(P(0,y,z),[.135,h,.128],{color:col},{turn:[y>.56?-.16:.10,HEAD,0],n:18,shape:d=>1+.22*max(0,d[2])*abs(d[0])})
   for(const s of [-1,1]){b.eye(P(s*.142,.672,.225),HEAD+s*.72,.052);b.blob(P(s*.175,.590,.205),[.036,.024,.012],{color:0xff8d70},{turn:[0,HEAD+s*.95,0],n:9,seam:0,solid:false});b.blob(P(s*.032,.604,.385),[.010,.006,.012],{color:0x9b3b08,finish:MATTE},{n:6,seam:0,solid:false})}
   b.patch((u,v)=>{const a=u*TAU,r=.166,y=.785+v*.055;return P(r*sin(a),y,.045+r*cos(a))},40,3,{color:c[4]})
   b.blob(P(0,.875,.040),[.208,.062,.202],{color:white},{turn:[.05,HEAD,0],n:24})
   b.blob(P(0,.815,.214),[.030,.030,.010],{color:0xffd24a,finish:GOLD},{turn:[0,HEAD,0],n:12,seam:0,solid:false})
   for(const s of [-1,1])b.tube([P(s*.02,.80,-.125),P(s*.05,.74,-.165),P(s*.065,.66,-.175)],t=>.015,{color:c[4]},{flat:.35,sides:8,n:10,seam:false,solid:false})
 }},
 clownfish:{name:'Clownfish',colors:[['Reef',[0xff6212,white,0x17131f,0xffb12b]],['Midnight',[0x1d2a6b,white,0x0b0d1c,0xffc62e]],['Maroon',[0xa3172c,0xffe9d2,0x1b0b12,0xff8a3a]]],make(b,c){
   const M:Paint={color:c[0]},P=around(HEAD),B=c[1],K=c[2]
   base(b,M,K,{seat:c[3],panels:16,paint:k=>({color:k%4===2?B:c[0]}),handles:[-2.05,2.6],pad:c[3]})
   for(let k=0;k<4;k++)for(const s of [-1,1]){const a=(k*4+2.5)*TAU/16+s*(TAU/32+.012);b.patch((u,v)=>{const g=a+(u-.5)*.03,t=v*TAU,r=.2465;return [(.68+r*cos(t))*sin(g),r*sin(t),(.68+r*cos(t))*cos(g)]},2,44,{color:K,finish:MATTE})}
   const body=[P(0,.10,-.14),P(0,.34,-.04),P(0,.43,.12),P(0,.42,.30),P(0,.405,.44)] as V[]
   b.tube(body,t=>mix(.155,.195,smooth(0,.7,t)),M,{sides:32,n:46,lines:[[.36,.385,{color:K}],[.385,.56,{color:B}],[.56,.585,{color:K}]]})
   b.blob(P(0,.375,.405),[.105,.052,.055],{color:c[3]},{turn:[0,HEAD,0],n:16});b.tube([P(-.085,.385,.440),P(0,.370,.462),P(.085,.385,.440)],()=>.007,{color:K,finish:MATTE},{sides:7,n:14,seam:false,solid:false})
   for(const s of [-1,1]){
     b.eye(P(s*.150,.500,.290),HEAD+s*.85,.060,{iris:0xff9d1e})
     b.pillow([[0,-.05],[.05,.09],[.17,.13],[.25,.05],[.23,-.07],[.11,-.12]],.040,{color:c[3]},(x,y,z)=>P(s*(.165+x*.82+z*.3),.34+y*.75-x*.25,.04-x*.55+z),{ribs:16})
     b.pillow([[0,-.07],[.06,.10],[.20,.15],[.31,.06],[.28,-.09],[.13,-.14]],.045,M,(x,y,z)=>[s*(.86+x*.75+z*.4),.02+y*.35+z*.8-x*.2,-.12-x*.35+y*.8],{ribs:14})
   }
   b.pillow([[-.16,0],[-.13,.12],[-.03,.19],[.09,.17],[.17,.07],[.15,-.01]],.038,M,(x,y,z)=>P(z,.575+y*.95,.06-x),{ribs:15})
   for(const s of [-1,1])b.pillow([[0,-.05],[.10,.05],[.26,.17],[.34,.13],[.30,.0],[.16,-.09]],.045,{color:s>0?c[0]:c[3]},(x,y,z)=>[s*(y*.9+x*.35)+z*.2,.10+x*.95,-.82-x*.42+z],{ribs:13})
 }},
 turtle:{name:'Sea turtle',colors:[['Jade',[0x2bbd86,0xc9e85a,0x0f6b55,0xf1f6a8]],['Ocean',[0x2a8fd0,0x8ff0e0,0x124a84,0xd8fff6]],['Sunset',[0xff8a4a,0xffd866,0xb2334a,0xfff0b8]]],make(b,c){
   const M:Paint={color:c[0]},P=around(HEAD)
   b.ring(14,k=>({color:k%2?c[2]:c[0]}),{lines:[[.955,.973,{color:c[1],finish:MATTE}]]});b.seat({color:c[3]},{color:c[2],finish:MATTE},{spokes:10});b.torus(.93,.0065,-.004,{color:c[1]},{n:140})
   for(let k=0;k<14;k++){const a=(k+.5)*TAU/14;b.blob([.735*sin(a),.205,.735*cos(a)],[.095,.030,.085],{color:c[1]},{turn:[.32,a,0],n:14,seam:0,solid:false})}
   b.tube([P(0,.06,-.03),P(0,.26,.13),P(0,.40,.22)],t=>mix(.125,.115,t),M,{sides:26,n:26});b.blob(P(0,.475,.285),[.175,.152,.195],M,{turn:[.05,HEAD,0],n:28})
   b.tube([P(-.095,.432,.440),P(0,.408,.484),P(.095,.432,.440)],()=>.0065,{color:c[2],finish:MATTE},{sides:7,n:14,seam:false,solid:false})
   for(const s of [-1,1]){b.eye(P(s*.118,.540,.400),HEAD+s*.62,.050,{lid:c[0]});b.blob(P(s*.145,.445,.405),[.030,.020,.010],{color:0xff9f86},{turn:[0,HEAD+s*.8,0],n:9,seam:0,solid:false})}
   for(const [x,z] of [[0,.24],[-.06,.18],[.06,.18],[0,.13]])b.blob(P(x,.612+(.24-z)*-.12,z),[.026,.010,.026],{color:c[1]},{turn:[0,HEAD,0],n:9,seam:0,solid:false})
   for(const s of [-1,1])for(const q of [1,-1]){
     const L=q>0?.44:.30
     b.pillow([[0,-.085],[.05,.10],[L*.5,.15],[L*.9,.10],[L,-.02],[L*.7,-.10],[L*.35,-.13]],.050,M,(x,y,z)=>{const g=s*(PI/2-q*.72),r=.82+x*.92;return [r*sin(g)+(y+x*x*.7)*-q*cos(g)*s,-.035+z+.10*sin(x*6),r*cos(g)+(y+x*x*.7)*q*abs(sin(g))*-1]},{centre:[L*.45,0]})
     b.blob([(.82+L*.4)*sin(s*(PI/2-q*.72)),.03,(.82+L*.4)*cos(s*(PI/2-q*.72))],[.05,.02,.05],{color:c[1]},{n:10,seam:0,solid:false})
   }
   b.tube([arc(.88,PI,.02),arc(1.0,PI,.03),arc(1.10,PI,.02)],t=>.055*(1-.65*t),M,{sides:14,n:12});b.valve(PI-.6,c[2])
   for(const a of [-1.57,2.45])b.handle(a,{color:0x1b2031,finish:RUBBER},{color:c[1]})
 }},
 unicorn:{name:'Unicorn',colors:[['Rainbow',[white,0xff6fa8,0xffc84a,0x5cd6c0,0x8f7bff]],['Lilac',[0xe9dcff,0xb48cff,0xff9ed2,0x8fd8ff,0xffe28a]],['Night',[0x3a2f86,0xff7ad0,0x59e0ff,0xffd75c,0xffffff]]],make(b,c){
   const M:Paint={color:c[0],finish:PEARL},P=around(HEAD),hues=[c[1],c[2],c[3],c[4]]
   base(b,M,c[1],{seat:c[0],pad:c[1],seatFinish:PEARL});wing(b,1,M,{color:c[4],finish:PEARL},{lift:.20});wing(b,-1,M,{color:c[4],finish:PEARL},{lift:.20})
   b.tube([P(0,.04,-.05),P(0,.30,.03),P(0,.55,.06),P(0,.76,.09)],t=>mix(.165,.125,t),M,{sides:30,n:40})
   b.blob(P(0,.83,.13),[.145,.150,.165],M,{turn:[.2,HEAD,0],n:28});b.tube([P(0,.83,.18),P(0,.765,.30),P(0,.715,.395)],t=>mix(.135,.105,t),M,{sides:26,n:24})
   b.blob(P(0,.700,.372),[.100,.084,.060],{color:c[1]===0xff6fa8?0xffc3d8:c[1],finish:PEARL},{turn:[.35,HEAD,0],n:16})
   for(const s of [-1,1]){
     b.blob(P(s*.038,.722,.424),[.011,.016,.007],{color:0x8a3560,finish:MATTE},{turn:[0,HEAD+s*.3,0],n:7,seam:0,solid:false})
     b.eye(P(s*.128,.855,.205),HEAD+s*1.05,.046,{lash:true,iris:c[4]===0xffffff?0x59e0ff:c[4]})
     b.pillow([[-.045,0],[-.055,.08],[0,.19],[.05,.08],[.04,0]],.026,M,(x,y,z)=>P(s*(.078+x*.7+y*.22),.945+y,.085+z-y*.1),{n:30})
   }
   // A twisted golden horn.
   b.patch((u,v)=>{const h=u*.30,r=.040*(1-u)+.004,t=v*TAU,k=1+.14*cos(t-u*34);return P(r*k*cos(t),.965+h*.93,.185+h*.36+r*k*sin(t))},70,20,{color:0xffcf57,finish:GOLD})
   for(let k=0;k<7;k++){const q=k/6,y=mix(1.00,.22,q),z=mix(.05,-.13,sin(q*1.7)),s=k%2?1:-1;b.tube([P(0,y,z+.02),P(s*.05,y+.03,z-.09),P(s*.085,y-.07,z-.15),P(s*.05,y-.17,z-.13)],t=>.050*(1-.55*t),{color:hues[k%4],finish:PEARL},{sides:16,n:20})}
   b.tube([P(0,1.0,.09),P(.05,1.03,.17),P(.085,.96,.24)],t=>.042*(1-.5*t),{color:hues[0],finish:PEARL},{sides:14,n:14})
   for(let k=-1;k<=2;k++)b.tube([arc(.84,PI,.10),arc(.98,PI+k*.07,.26),arc(1.10,PI+k*.15,.16),arc(1.16,PI+k*.2,-.02)],t=>.052*(1-.5*t)*(1-.4*(t<.1?1-t*10:0)),{color:hues[(k+4)%4],finish:PEARL},{sides:14,n:22})
 }},
 swan:{name:'Swan',colors:[['Snow',[0xffffff,0xf4f0ff,0xffc64a,0xff8420]],['Black swan',[0x1b1c2b,0x31324a,0xffc64a,0xe52a3a]],['Champagne',[0xf6dcae,0xfff2d8,0xffc64a,0xd9743a]]],make(b,c){
   const M:Paint={color:c[0],finish:PEARL},P=around(HEAD)
   base(b,M,c[2],{seat:c[1],pad:c[2],seatFinish:PEARL});wing(b,1,M,{color:c[1],finish:PEARL},{size:1.16,lift:.24});wing(b,-1,M,{color:c[1],finish:PEARL},{size:1.16,lift:.24});tail(b,M,{size:1.1})
   b.tube([P(0,.04,-.04),P(0,.24,.15),P(0,.48,.17),P(0,.72,.02),P(0,.93,-.07),P(0,1.12,.02),P(0,1.13,.17)],t=>mix(.145,.088,smooth(0,.6,t)),M,{welds:8,sides:30,n:90})
   b.blob(P(0,1.115,.195),[.112,.108,.150],M,{turn:[.18,HEAD,0],n:26})
   b.tube([P(0,1.10,.29),P(0,1.065,.39),P(0,1.03,.475)],t=>mix(.066,.030,t),{color:c[3]},{sides:20,n:22,flat:.75});b.blob(P(0,1.150,.318),[.034,.034,.030],{color:dark},{n:12,seam:0})
   for(const s of [-1,1])b.eye(P(s*.094,1.140,.265),HEAD+s*1.05,.036,{white:c[0]===0x1b1c2b?0xffffff:-1,lash:true})
   const y=1.215;b.patch((u,v)=>{const a=u*TAU,k=abs(((u*5)%1)-.5)*2,r=.078+.022*v;return P(r*sin(a),y+v*(.045+.075*k**1.4),.155+r*cos(a)-v*.012)},120,6,{color:c[2],finish:GOLD})
   for(let k=0;k<5;k++){const a=k*TAU/5;b.blob(P(.103*sin(a),y+.128,.143+.103*cos(a)),[.013,.013,.013],{color:0xfff3d8,finish:PEARL},{n:8,seam:0,solid:false})}
 }},
 crocodile:{name:'Crocodile',colors:[['Swamp',[0x4fae3a,0xd6ec7a,0x2b6e2a,0xffd23c]],['Pink croc',[0xff7fb0,0xffd8e8,0xc93b78,0xffe26a]],['Blue croc',[0x2f8fe0,0xc4ecff,0x15539c,0xffd23c]]],make(b,c){
   const M:Paint={color:c[0]},P=around(HEAD+.05)
   b.ring(16,()=>M,{lines:[[.60,.90,{color:c[1]}]]});b.seat({color:c[1]},{color:c[2],finish:MATTE});b.torus(.93,.0065,-.004,{color:c[2]},{n:140})
   b.tube([P(0,.05,-.05),P(0,.19,.10),P(0,.24,.26)],t=>.150,M,{sides:28,n:26,flat:1.1})
   const jaw=(y:number,h:number,col:number,lift:number,L:number)=>b.patch((u,v)=>{const s=u,w=mix(.150,.098,smooth(0,.75,s))*(1+.18*exp(-1*((s-.93)/.10)**2)),end=sqrt(max(0,1-max(0,(s-.84)/.16)**2))*sqrt(max(0,1-max(0,(.10-s)/.10)**2)),t=v*TAU;return P(w*end*cos(t),y+lift*s+h*end*sin(t),.20+s*L)},44,26,{color:col},(u,v)=>[min(v,1-v,abs(v-.5))*.5,u*L],[0,1,0,1],-1)
   jaw(.315,.072,c[0],.115,.56);jaw(.195,.052,c[1],-.005,.52)
   b.solid.push((x,y,z)=>{const p=P(0,.27,.44);return hypot(x-p[0],y-p[1],z-p[2])-.13})
   for(const s of [-1,1]){
     b.blob(P(s*.082,.405,.265),[.066,.070,.068],M,{turn:[0,HEAD,0],n:18});b.eye(P(s*.092,.428,.318),HEAD+s*.28,.040,{white:c[3],lid:c[2]})
     b.blob(P(s*.050,.490,.700),[.030,.022,.030],M,{n:10,seam:0});b.blob(P(s*.050,.505,.716),[.011,.008,.012],{color:dark,finish:MATTE},{n:6,seam:0,solid:false})
     for(let k=0;k<6;k++){const q=.34+k*.105,w=mix(.128,.105,k/5);b.patch((u,v)=>{const t=u*TAU,r=.016*(1-v);return P(s*w+r*cos(t),.315+.115*q-.030-v*.045,.20+q*.56+r*sin(t))},9,2,{color:white},NEVER,[0,1,0,1],1)}
     for(const q of [1,-1])b.pillow([[0,-.055],[.03,.06],[.12,.075],[.21,.10],[.20,.045],[.26,.03],[.20,-.01],[.23,-.07],[.12,-.075]],.036,M,(x,y,z)=>{const g=s*(PI/2-q*.70),r=.86+x;return [r*sin(g)-y*cos(g),-.045+z,r*cos(g)+y*sin(g)]},{n:52})
   }
   for(let k=0;k<13;k++){const a=HEAD+.62+k*(TAU-1.24)/12,big=.055+.014*sin(k*1.9);b.patch((u,v)=>{const t=u*TAU,r=big*(1-v)**.8,A=a+r*1.1*cos(t)/.70,q=.70+r*.55*sin(t);return [q*sin(A),.226+v*big*1.5,q*cos(A)]},14,5,{color:c[2]},(u,v)=>[v*.1,u*.3],[0,1,0,1],-1)}
   b.tube([arc(.80,PI+.1,.04),arc(1.02,PI+.18,.05),arc(1.22,PI+.02,.07),arc(1.34,PI-.16,.12)],t=>.130*(1-.78*t),M,{sides:22,n:34,welds:4});b.valve(PI-.7,c[2])
   for(const a of [-1.57,2.25])b.handle(a,{color:0x1b2031,finish:RUBBER},{color:c[1]})
 }},
 orca:{name:'Orca',colors:[['Orca',[0x151a2a,white,0x5b6a86]],['Blue whale',[0x2f6fd0,0xdff0ff,0x15438c]],['Narwhal',[0x8fb4c9,0xf3fbff,0x4c7288]]],make(b,c){
   const M:Paint={color:c[0]},P=around(HEAD)
   base(b,M,c[2],{seat:c[1],pad:c[1],paint:()=>M});b.patch((u,v)=>{const a=u*TAU,t=(.60+v*.30+.022*sin(a*9))*TAU,r=.2512;return [(.68+r*cos(t))*sin(a),r*sin(t),(.68+r*cos(t))*cos(a)]},150,10,{color:c[1]})
   b.blob(P(0,.255,.12),[.235,.235,.330],M,{turn:[-.10,HEAD,0],n:34,shape:d=>1+.05*d[2]});b.blob(P(0,.170,.165),[.205,.172,.305],{color:c[1]},{turn:[-.14,HEAD,0],n:28})
   b.tube([P(-.150,.205,.375),P(-.08,.188,.445),P(0,.182,.470),P(.08,.188,.445),P(.150,.205,.375)],()=>.007,{color:c[2],finish:MATTE},{sides:7,n:20,seam:false,solid:false})
   for(const s of [-1,1]){
     b.blob(P(s*.190,.355,.215),[.030,.044,.078],{color:c[1]},{turn:[-.35,HEAD+s*.30,s*-.42],n:16,seam:0,solid:false});b.eye(P(s*.206,.285,.285),HEAD+s*1.0,.036)
     b.pillow([[0,-.07],[.05,.08],[.19,.11],[.31,.04],[.29,-.05],[.13,-.11]],.046,M,(x,y,z)=>[s*(.87+x*.82),-.02+z+x*.12,.02-x*.42+y],{centre:[.15,0]})
   }
   if(c[0]===0x8fb4c9)b.patch((u,v)=>{const r=.026*(1-u)+.003,t=v*TAU,k=1+.16*cos(t-u*46);return P(r*k*cos(t),.30+u*.16+r*k*sin(t),.42+u*.46)},80,16,{color:0xfff0cf,finish:PEARL},NEVER,[0,1,0,1],-1)
   else b.pillow([[-.10,-.02],[-.07,.13],[-.10,.27],[-.03,.28],[.07,.14],[.13,-.02]],.036,M,(x,y,z)=>P(z,.455+y,.09-x*-1),{n:52})
   b.tube([arc(.80,PI,.05),arc(.98,PI,.13),arc(1.10,PI,.28)],t=>.115*(1-.45*t),M,{sides:20,n:22})
   for(const s of [-1,1])b.pillow([[0,-.05],[.08,.07],[.22,.13],[.32,.08],[.24,.0],[.12,-.07]],.036,M,(x,y,z)=>[s*x,.33+z+y*.55+x*.10,-1.12-y*.8+x*.12])
 }},
 doughnut:{name:'Doughnut',colors:[['Strawberry',[0xe0a45a,0xff7fb2]],['Chocolate',[0xd99a52,0x4c2415]],['Mint',[0xe6b26a,0x7fe6c8]]],make(b,c){
   b.ring(24,()=>({color:c[0],finish:MATTE}),{bulge:.004});b.seat({color:c[0],finish:MATTE},{color:c[1]});b.torus(.931,.013,-.01,{color:0xf6d79c,finish:MATTE},{n:140})
   const drip=(a:number)=>.030*sin(a*5+.6)+.026*sin(a*9+2.1)+.015*sin(a*17),icing=(a:number,v:number,k:number):V=>{
     const lo=-.055+drip(a),hi=.545-drip(a+1.3)*.8,t=mix(lo,hi,v)*TAU,e=min(v,1-v),r=.252+k*.024*(1-exp(-e*24))+.004*sin(a*13)*sin(v*PI);return [(.68+r*cos(t))*sin(a),r*sin(t),(.68+r*cos(t))*cos(a)]}
   b.patch((u,v)=>icing(u*TAU,v,1),240,36,{color:c[1]},(u,v)=>[.5,0])
   const hues=c[1]===0x4c2415?[0xffffff,0xffd34d,0xff6b8f,0x7fd6ff]:[0xffffff,0xffe14d,0x54c8ff,0x7a5cff,0xff4b4b]
   let s=7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647}
   for(let k=0;k<120;k++){
     const a=rnd()*TAU,v=.14+.72*rnd(),p=icing(a,v,1),q=icing(a+.01,v,1),r=icing(a,v+.01,1),g=rnd()*TAU
     const e1=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize(),e2=new T.Vector3(r[0]-p[0],r[1]-p[1],r[2]-p[2]).normalize(),d=e1.multiplyScalar(cos(g)).addScaledVector(e2,sin(g)).multiplyScalar(.026)
     b.tube([[p[0]-d.x,p[1]-d.y,p[2]-d.z],p,[p[0]+d.x,p[1]+d.y,p[2]+d.z]],()=>.0105,{color:hues[k%hues.length]},{sides:8,n:7,seam:false,solid:false})
   }
   for(const a of [-1.57,1.57])b.handle(a,{color:0x1b2031,finish:RUBBER},{color:c[0]});b.valve(PI-.45,c[1])
 }},
 melon:{name:'Watermelon',colors:[['Watermelon',[0xff4256,0xf6ffe0,0x2f9a3f,0x14602c,0x1a1216]],['Kiwi',[0x9ddb3c,0xf2ffd0,0x8a6a3c,0x5f4526,0x17140f]],['Orange',[0xff9a1f,0xfff0cf,0xff7a0d,0xe35d00,0xfff4dc]]],make(b,c){
   b.ring(16,()=>({color:c[0]}),{lines:[[0,.055,{color:c[1]}],[.60,.93,{color:c[2]}],[.93,1,{color:c[1]}]]})
   b.seat({color:c[0]},{color:c[1],finish:MATTE},{spokes:16})
   for(let k=0;k<32;k++){const a=(k+.5)*TAU/32;b.patch((u,v)=>{const t=(.612+v*.306)*TAU,r=.2512,A=a+(u-.5)*(.075+.03*sin(v*19+k*2.1)+.02*sin(v*41+k));return [(.68+r*cos(t))*sin(A),r*sin(t),(.68+r*cos(t))*cos(A)]},3,18,{color:c[3]})}
   let s=11;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647}
   for(let k=0;k<34;k++){const a=(k+.5)*TAU/34+rnd()*.05,t=(.13+.20*(k%2)+.03*rnd())*TAU,r=.247,q=.68+r*cos(t);b.blob([q*sin(a),r*sin(t),q*cos(a)],[.020,.010,.034],{color:c[4]},{turn:[-(PI/2-t),a,0],n:9,seam:0,solid:false})}
   for(const a of [-1.57,1.57])b.handle(a,{color:0x1b2031,finish:RUBBER},{color:c[2]});b.valve(PI-.45,c[2])
 }},
 palm:{name:'Palm island',colors:[['Island',[0xf3d28a,0xfff0c4,0xb9793f,0x35b04a,0x2a9fd8]],['Sunset',[0xffb37a,0xffe2b8,0x9a5a3c,0x1f9f7a,0xff5f7e]],['Party',[0xffe04d,0xfff6b0,0xff7ab8,0x46e0c0,0x7a5cff]]],make(b,c){
   const M:Paint={color:c[0]},P=around(HEAD)
   b.ring(16,()=>M,{lines:[[.56,.93,{color:c[4]}],[.93,.965,{color:white}]]});b.seat({color:c[1]},{color:c[4],finish:MATTE});b.torus(.93,.0065,-.004,{color:white},{n:140})
   b.tube([P(0,.10,0),P(.01,.36,.10),P(0,.66,.14),P(-.03,.95,.06),P(-.05,1.14,-.04)],t=>mix(.115,.072,t),{color:c[2]},{welds:8,sides:26,n:90})
   for(let k=0;k<7;k++){
     const a=k*TAU/7+.2,L=.50+.05*sin(k*2.3)
     b.pillow([[0,-.03],[L*.25,.085],[L*.55,.095],[L*.85,.05],[L,0],[L*.85,-.05],[L*.55,-.095],[L*.25,-.085]],.032,{color:k%2?c[3]:new T.Color(c[3]).multiplyScalar(.78).getHex()},(x,y,z)=>{const h=1.19+.32*x-1.35*x*x+z-abs(y)*.25;return P(-.05+x*sin(a)+y*cos(a),h,-.04+x*cos(a)-y*sin(a))},{ribs:11,centre:[L*.5,0],n:54})
   }
   for(let k=0;k<3;k++){const a=k*TAU/3+.8;b.blob(P(-.05+.085*sin(a),1.115,-.04+.085*cos(a)),[.060,.062,.060],{color:0x7a4a26},{n:14})}
   for(let k=0;k<3;k++)b.blob(P(.20+.10*k,.245-.012*k*k,-.10-.07*k),[.045,.028,.045],{color:[0xff7f6a,0xffffff,0xffc4d6][k]},{n:12,shape:d=>1+.12*cos(atan2(d[0],d[2])*5)})
   for(const a of [-1.57,2.45])b.handle(a,{color:0x1b2031,finish:RUBBER},{color:c[4]});b.valve(PI-.45,c[4])
 }},
 shell:{name:'Pearl shell',colors:[['Mermaid',[0xbfa8ff,0xffd9f0,0x7fe3e6]],['Rose gold',[0xffb8a0,0xffe9dc,0xf59ab5]],['Abyss',[0x2d4fb0,0x8fe8ff,0x57c8d8]]],make(b,c){
   const M:Paint={color:c[0],finish:PEARL}
   b.ring(18,k=>({color:k%2?c[1]:c[0],finish:PEARL}),{});b.seat({color:c[1],finish:PEARL},{color:c[2],finish:GLITTER});b.torus(.93,.0065,-.004,{color:0xffcf6b,finish:GOLD},{n:140})
   // The fan rises behind the passenger as a back rest.
   const ribs=11
   for(const side of [1,-1])b.patch((u,v)=>{const a=(u-.5)*2.35,k=abs(cos(u*ribs*PI)),L=(.86+.05*k)*v,h=(.075*k+.012)*sqrt(max(0,1-v**6))*smooth(0,.16,v)*side,q=L*cos(a),x=L*sin(a),lean=.34;return [x,.07+q*cos(lean)-h*sin(lean)*-1,-.62-q*sin(lean)+h*cos(lean)+.10*(x*x)*1.2]},ribs*12,26,{color:side>0?c[1]:c[0],finish:PEARL},(u,v)=>{const x=(u*ribs+.5)%1;return [min(x,1-x)*.2*v+.004,v*.9]},[0,1,.02,1],side)
   b.solid.push((x,y,z)=>max(abs(z+.72+y*.3)-.07,hypot(x,y-.1)-.75))
   b.tube([-1,-.66,-.33,0,.33,.66,1].map(k=>{const a=k*1.16,L=.90,x=L*sin(a),q=L*cos(a);return [x,.07+q*cos(.34),-.62-q*sin(.34)+.12*x*x] as V}),()=>.019,{color:0xffcf6b,finish:GOLD},{sides:10,n:70,seam:false})
   for(let k=0;k<9;k++){const a=HEAD-.42+k*.105;b.blob([.70*sin(a),.262,.70*cos(a)],[.030,.030,.030],{color:0xfff6ec,finish:PEARL},{n:12,seam:0})}
   for(const a of [-1.57,1.57])b.handle(a,{color:0xf2e8ff,finish:RUBBER},{color:c[2]});b.valve(PI-.95,c[2])
 }},
}
export const floatNames:[string,string][]=Object.entries(DESIGNS).map(([id,d])=>[id,d.name])
export const floatColors=(id:string)=>DESIGNS[id]?.colors.map(([name,p])=>({name,color:'#'+p[0].toString(16).padStart(6,'0'),accent:'#'+p[1].toString(16).padStart(6,'0')}))??[]
export const known=(id:string)=>Object.hasOwn(DESIGNS,id)
// A choice is written as "flamingo" or "flamingo:1" for its second colour.
export function parse(choice:string|undefined,fallback:string):[string,number]{
 const [id,k]=(choice??fallback).split(':')
 if(!known(id))return parse(fallback,'ring')
 const n=DESIGNS[id].colors.length
 return [id,Math.min(n-1,Math.max(0,Math.trunc(Number(k)||0)))]
}
export function inflate(id:string,color:number){
 const b=new Build(),d=DESIGNS[id];d.make(b,d.colors[color][1])
 const mesh=new T.Mesh(b.finish(),new T.MeshPhongMaterial({color:0xffffff}))
 mesh.name=id
 return mesh
}
