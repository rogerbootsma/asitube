// Angel wings: wisps of ice cloud, high above everything. What they look like
// comes from wisps.ts, which follows the falling ice. Twelve pictures of it are made
// once, at the start; the sky then hangs them far away and lights them.
import {cover,type Graphics} from './gl'
import {wispF,wingF} from './wisps'
export const WINGS=40,OVER=13,PARTS=32
// Which wisps: the kind of flight, and the dice it is thrown with.
// Then half its width in km, how high it hangs, and how much ice it has.
const CAST=[[6,0,32,11.6,.95],[6,4,29,11.8,.95],[7,0,33,11.8,.95],[7,5,30,12.,.95],[8,0,32,11.6,.85],[9,3,18,12.2,.75],[10,0,24,12.4,.85],[10,4,22,12.6,.85],[0,0,30,11.2,.72],[1,1,24,11.6,.85],[2,2,33,11.9,1.05],[3,3,28,11.4,.9]],KINDS=CAST.length,WIND=[.94,.34]
export function wings(g:Graphics,width:number){
 const {gl}=g,high=width/2
 const picture=g.texture(gl.TEXTURE_2D_ARRAY,gl.R16F,width,high,KINDS,{mips:true,aniso:4}),fall=g.program(cover,wispF,'wisps'),wing=g.program(cover,wingF,'wings')
 const at=new Float32Array(WINGS*4),right=new Float32Array(WINGS*4),up=new Float32Array(WINGS*4),inside=new Uint32Array(PARTS*2)
 const random=(x:number,z:number,k:number)=>{let n=Math.imul(x,1597334677)^Math.imul(z,1812015801)^Math.imul(k+7,1798796415);n=Math.imul(n^n>>>16,1246822519);n=Math.imul(n^n>>>13,1266489917);return ((n^n>>>16)>>>0)/4294967296}
 return {picture,
   // In bands, so that no single job keeps a small card busy for long.
   bake(){
     gl.enable(gl.SCISSOR_TEST)
     for(let k=0;k<KINDS;k++){const f=g.frame([[picture,k]]),b=high/8;for(let y=0;y<high;y+=b){gl.scissor(0,y,width,b);g.pass(CAST[k][0]>5?wing:fall,f,width,high,{kind:CAST[k][0],seed:CAST[k][1],size:[width,high]});gl.flush()}g.drop(f)}
     gl.disable(gl.SCISSOR_TEST);g.mips(picture)
   },
   // The wisps in sight: each stands somewhere above the sea and faces you.
   // at: from the eye to its middle, km, and which picture, negative is mirrored.
   // right and up: its axes over half its width, half its width, how clear it is.
   near(eye:number[],share:number){
     const CELL=30,list:{d:number,at:number[],right:number[],up:number[]}[]=[],cx=Math.floor(eye[0]/CELL),cz=Math.floor(eye[2]/CELL)
     if(share>0)for(let x=cx-4;x<=cx+4;x++)for(let z=cz-4;z<=cz+4;z++){
       if(random(x,z,1)>.27+.60*Math.min(1,share))continue
       const X=(x+.1+.8*random(x,z,2))*CELL-eye[0],Z=(z+.1+.8*random(x,z,3))*CELL-eye[2],d=Math.hypot(X,Z);if(d>98||d<11)continue
       const pick=random(x,z,4),kind=Math.floor(pick*KINDS),near=Math.min(1,.45+d/60),big=random(x,z,5),ghost=random(x,z,11)<.32,half=CAST[kind][2]*(.55+.72*big*big)*near*(ghost?1.3:1),high=CAST[kind][3]+2.2*random(x,z,6)+half*.10
       const turn=(random(x,z,7)-.5)*.5,c=Math.cos(turn),s=Math.sin(turn),rx=-Z/d,rz=X/d,R=[rx*c-rz*s,0,rx*s+rz*c]
       // It leans back a little, as falling ice does when the wind is faster above.
       const f=[X*R[2]-Z*R[0]>0?R[2]:-R[2],0,X*R[2]-Z*R[0]>0?-R[0]:R[0]],lean=Math.max(.34,(high-eye[1])/d),l=Math.hypot(1,lean),U=[f[0]*lean/l,1/l,f[2]*lean/l]
       // All trails point down the same wind. Seen right along it, a wisp fades
       // for a moment, because on the other side of that line it is mirrored.
       const along=R[0]*WIND[0]+R[2]*WIND[1],flip=along<0?-1:1,thin=Math.max(CAST[kind][0]>5?.88:.62,Math.abs(along)),roll=(random(x,z,10)-.5)*.34,a=Math.cos(roll)/half,b=Math.sin(roll)/half
       const seen=Math.min(1,(98-d)/18)*Math.min(1,(d-11)/8)*(.70+.45*random(x,z,8))*Math.min(1.2,share)*CAST[kind][4]*(ghost?.36:1.08)*Math.min(1,Math.abs(along)/.12)
       list.push({d,at:[X,high-eye[1]-d*d/12742,Z,flip*(kind+1)],right:[...R.map((v,k)=>(v*a+U[k]*b)/thin),half],up:[...U.map((v,k)=>v*a-R[k]*b),seen]})}
     // Straight above, they lie flat along the wind: nothing there has to turn.
     const ox=Math.floor(eye[0]/OVER),oz=Math.floor(eye[2]/OVER)
     if(share>0)for(let x=ox-2;x<=ox+2;x++)for(let z=oz-2;z<=oz+2;z++){
       if(random(x,z,21)>.30+.45*Math.min(1,share))continue
       const X=(x+.15+.7*random(x,z,22))*OVER-eye[0],Z=(z+.15+.7*random(x,z,23))*OVER-eye[2],d=Math.hypot(X,Z);if(d>15)continue
       const kind=Math.floor(random(x,z,24)*KINDS),half=5.2+4.*random(x,z,25),turn=(random(x,z,26)-.5)*.9,c=Math.cos(turn),s=Math.sin(turn),R=[WIND[0]*c-WIND[1]*s,0,WIND[0]*s+WIND[1]*c],side=random(x,z,27)<.5?-1:1
       list.push({d:d*.5,at:[X,12.6+1.6*random(x,z,28)-eye[1],Z,kind+1],right:[...R.map(v=>v/half),half],up:[-R[2]*side/half,0,R[0]*side/half,Math.min(1,(15-d)/5)*(.45+.5*random(x,z,29))*Math.min(1.2,share)*CAST[kind][4]]})}
     list.sort((a,b)=>b.d-a.d);const last=list.slice(-WINGS)
     // When there are more than can be drawn, the farthest fade out before they go.
     if(list.length>WINGS){const end=list[list.length-WINGS-1].d;for(const w of last)w.up[3]*=Math.min(1,(end-w.d)/9)}
     at.fill(0);right.fill(0);up.fill(0);last.forEach((w,i)=>{at.set(w.at,i*4);right.set(w.right,i*4);up.set(w.up,i*4)})
     // The sky is cut into parts like a cake, and each part knows which wisps
     // reach into it. A pixel then looks at three or four instead of forty.
     // Seen from the eye, the ends of a flat card are always at its corners.
     inside.fill(0);last.forEach((w,i)=>{
       const h=w.right[3]*w.right[3],p=[[-1,-.5],[1,-.5],[1,.5],[-1,.5]].map(([a,b])=>[w.at[0]+(w.right[0]*a+w.up[0]*b)*h,w.at[2]+(w.right[2]*a+w.up[2]*b)*h])
       const first=Math.atan2(p[0][1],p[0][0]);let now=first,lo=first,hi=first,all=0
       for(let k=1;k<=4;k++){const q=p[k%4],a=Math.atan2(q[1],q[0]),step=a-now-2*Math.PI*Math.round((a-now)/(2*Math.PI));now+=step;all+=step;lo=Math.min(lo,now);hi=Math.max(hi,now)}
       const cell=2*Math.PI/PARTS,a=Math.floor((lo+Math.PI)/cell-.02),b=Math.floor((hi+Math.PI)/cell+.02),many=Math.abs(all)>1?PARTS:Math.min(PARTS,b-a+1)
       for(let k=0;k<many;k++)inside[((a+k)%PARTS+PARTS)%PARTS*2+(i>>5)]|=1<<(i&31)})
     return {wingAt:at,wingRight:right,wingUp:up,wingIn:inside,wingCount:last.length}
   }}
}
export const wingLook=`
uniform highp sampler2DArray wingArt;uniform vec4 wingAt[${WINGS}],wingRight[${WINGS}],wingUp[${WINGS}];uniform highp uvec4 wingIn[${PARTS/2}];uniform int wingCount;uniform float ringed,wingTime;
// Rings in the thin ice between the wisps: a small bright one close to the sun,
// and the wide halo at 22 degrees, red inside and pale blue outside. They need
// ice to shine in, so they come and go with the high haze.
vec3 sunRings(vec3 c,vec3 d){
 float apart=acos(clamp(dot(d,lamp),-1.,1.))*57.3,show=ringed*smoothstep(.0,.10,d.y);if(show<=0.||apart>34.)return c;
 vec2 q=eye.xz+d.xz*(7.4/max(.05,d.y))-iceDrift;vec4 a=textureLod(ice,q/61.+.2,3.5),b=textureLod(ice,q/19.+.6,3.);
 float ice_=smoothstep(.22,.78,a.a*.62+b.a*.38),veil=.34+1.0*ice_*ice_+.45*b.r;
 vec3 r=(vec3(apart)-vec3(21.9,22.5,23.1))/vec3(.75,.80,.95);
 vec3 wide_=exp(-r*r)*vec3(1.05,.92,.90)+.30*smoothstep(vec3(21.8),vec3(23.4),vec3(apart))*exp(-max(0.,apart-22.)*.30);
 return c+sunHigh*.0796*show*veil*(wide_*.29+vec3(1.,.97,.90)*exp(-apart*apart/9.)*.45);
}
vec3 wingSky(vec3 c,vec3 d,float blur){
 float mu=dot(d,lamp);
 // Ice shines forward, so near the sun the wisps glow.
 vec3 sun=sunHigh*.0796*(min(3.2,.30*phase(mu,.80)+.45*phase(mu,.25))+.92)*1.30,sky=skyUp*.85;
 int part=int(min(${PARTS-1}.,(atan(d.z,d.x)/6.2831853+.5)*${PARTS}.));uvec4 two=wingIn[part>>1];
 for(int w=0;w<2;w++){uint left=(part&1)==0?two[w]:two[w+2];
 while(left!=0u){
   uint one=left&(~left+1u);left^=one;int i=int(log2(float(one))+.5)+w*32;
   vec4 a=wingAt[i],R=wingRight[i],U=wingUp[i];float half_=R.w,k=dot(d,cross(R.xyz,U.xyz));if(abs(k)*half_*half_<.03)continue;
   float t=dot(a.xyz,cross(R.xyz,U.xyz))/k;if(t<4.)continue;vec3 q=d*t-a.xyz;vec2 u=vec2(dot(q,R.xyz),dot(q,U.xyz));
   if(abs(u.x)>1.||abs(u.y)>.5)continue;
   float lod=log2(max(1.,max(pixel,blur)*t/half_*.5*float(textureSize(wingArt,0).x)));
   vec2 e=vec2(u.x*sign(a.w)*.5+.5,u.y+.5);
   // They change shape as slowly as real ones do.
   e+=vec2(sin(u.y*8.+wingTime*.021+float(i)),sin(u.x*6.-wingTime*.017+float(i)*2.))*.0045*(1.-u.x*u.x);float layer=abs(a.w)-1.,m=textureLod(wingArt,vec3(e,layer),max(0.,lod-.45)).r;
   // Threads stand out from the haze between them, also inside a thick wing.
   if(blur<=0.){float around=textureLod(wingArt,vec3(e,layer),lod+2.6).r;m=max(m*.45,m+(m-around)*1.05);}
   // How much ice lies towards the sun: the far side of a dense head is a little grey.
   vec2 l=vec2(dot(lamp,R.xyz)*sign(a.w),dot(lamp,U.xyz))*half_;l/=max(.35,length(l));
   float before_=blur>0.?m:textureLod(wingArt,vec3(e+l*vec2(.011,.022),layer),max(lod,2.)).r;
   // Around it hangs a breath of ice, far wider than the wisp itself. And no air
   // is equally moist everywhere: large parts of it are only just there.
   float breath=textureLod(wingArt,vec3(e,layer),max(lod,5.6)).r;vec2 far_=vec2(u.x*sign(a.w)+u.y*.6,u.y*1.7)*half_+vec2(layer*37.+half_*3.,layer*19.);
   float moist_=blur>0.?.55:smoothstep(.18,.72,textureLod(ice,far_/71.+.13,5.).a*.7+textureLod(ice,far_/29.+.4,5.).a*.3);
   // Dry air eats the thin veil first and leaves the threads.
   float tau=(m*mix(.62,1.,moist_)*mix(m/(m+.16),1.,moist_)+.26*breath*moist_*moist_)*1.02*U.w*smoothstep(.012,.075,d.y),cover_=1.-exp(-tau);
   vec3 lit=sun*mix(1.,.76+.24*exp(-before_*1.0),smoothstep(.1,1.4,m))+sky*(.8+.2*exp(-m));
   float away=1.-exp(-t*.0042*(1.+mist));lit=mix(lit,c,away);
   c=mix(c,lit,cover_*.97);
 }}
 return c;
}
`
