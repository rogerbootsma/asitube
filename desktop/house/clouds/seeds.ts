// A cloud from a seed. The seed gives a handful of bubbles; a formula turns
// them into a cloud that exists nowhere but in the ray that looks for it. No
// grid, no picture: every side, any distance, as sharp as the pixel allows.
//
// Own frame of the cloud, km: x and z from its middle, y up from its flat base.
export const MANY=48,WIDTH=2+MANY*2 // texels per seed: two of header, two per bubble
export type Seedling={data:Float32Array,half:number,ball:number,tall:number,R:number}
// size: 0 a small puff, 1 a towering one. age: 0 young and crisp, 1 coming apart.
export function sow(seed:number,size=-1,age=-1):Seedling{
 let state=(seed*2654435761+97)>>>0
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);for(let i=0;i<4;i++)rand()
 const pick=(a:number,b:number)=>a+(b-a)*rand(),swing=(a:number)=>(rand()*2-1)*a,mix=(a:number,b:number,t:number)=>a+(b-a)*t
 if(size<0)size=Math.pow(rand(),1.6)
 if(age<0)age=rand()<.62?rand()*.45:pick(.45,1)
 const R=mix(.38,1.95,size)*pick(.85,1.15),slim=pick(.72,1.35),tall=Math.min(4.8,R*mix(.95,2.0,size)*slim*mix(1.08,.72,age))
 const data=new Float32Array(WIDTH*4);let n=0
 // Wind bends the top away; the old side lies downwind.
 const blow=rand()*6.2832,lean=pick(.05,.32)*mix(1,1.5,age),wx=Math.cos(blow),wz=Math.sin(blow),oval=pick(.55,1),turn=rand()*6.2832,cs=Math.cos(turn),sn=Math.sin(turn)
 function bubble(x:number,y:number,z:number,r:number,flat:number,firm:number){if(n<MANY)data.set([x,y,z,r,r*flat,Math.max(0,Math.min(1,firm)),0,0],(2+n++*2)*4)}
 const spot=(q:number,a:number)=>{const u=Math.cos(a)*q*R,v=Math.sin(a)*q*R*oval;return [cs*u-sn*v,sn*u+cs*v]}
 const peak=rand()*6.2832,[px,pz]=spot(pick(.05,.4),peak),steep=pick(.3,.95),twin=rand()<.55,[tx,tz]=spot(pick(.45,.75),peak+3.14+swing(.9)),second=pick(.55,.9)
 // The broad low body.
 for(let i=0,m=5+Math.round(R*1.5);i<m;i++){const [a,b]=spot(i?Math.sqrt((i+.5)/m)*.72:0,i*2.4+turn);bubble(a,R*.16,b,R*pick(.36,.52),pick(.42,.62),.35-age*.3)}
 // Turrets, highest at the summit.
 const turrets=5+Math.round(R*2.2)
 for(let i=0;i<turrets&&n<MANY-9;i++){
   const [a,b]=i?spot(Math.pow(i/turrets,.6)*.86,peak+i*2.39996+swing(.5)):[px,pz]
   const far=Math.min(1,Math.hypot(a-px,b-pz)/(R*1.25)),off=twin?Math.min(1,Math.hypot(a-tx,b-tz)/(R*.75)):1
   const roof=Math.max(Math.pow(1-far*far,steep),second*Math.pow(1-off*off,steep)),high=i?Math.max(R*.3,tall*roof*pick(.62,1)):tall
   const r0=Math.min(high*.5,R*mix(.46,.24,far)*pick(.85,1.2)),old=age+((a*wx+b*wz)/R)*.35
   const steps=Math.max(1,Math.min(4,Math.round(high/(r0*1.35))))
   for(let k=0;k<steps;k++){
     const f=steps>1?k/(steps-1):1,r=r0*mix(1.12,.86,f)*pick(.9,1.12),y=mix(r*.6,high-r*.9,f)
     bubble(a+lean*wx*y+swing(r*.28),y,b+lean*wz*y+swing(r*.28),r,pick(.86,1.05),mix(.55,1.15,f)*(1-old*.95))
   }
   // The crown is never one ball.
   if(high>tall*.55)for(let k=0;k<2;k++){const t=rand()*6.2832,s=r0*pick(.42,.62);bubble(a+lean*wx*high+Math.cos(t)*r0*.62,high-r0*pick(.35,.75),b+lean*wz*high+Math.sin(t)*r0*.62,s,1,1.1-old*.95)}
 }
 // Downwind it has let go: loose, soft pieces.
 while(n<MANY-1&&rand()<.93){const a=blow+swing(1.1),q=R*pick(.75,1.35),y=tall*pick(.05,.55),s=R*pick(.10,.24);bubble(Math.cos(a)*q+lean*wx*y,y,Math.sin(a)*q+lean*wz*y,s*pick(1,1.5),pick(.5,.8),.02)}
 // As wide as the furthest bubble needs, from any side.
 let half=tall*.5+.42;for(let i=0;i<n;i++){const o=(2+i*2)*4;half=Math.max(half,Math.hypot(data[o],data[o+2])+data[o+3]*.95+.16,Math.abs(data[o+1]-tall*.5)+data[o+4]*.95+.2)}
 // And as far from its middle as any bubble gets, for a look from above.
 let ball=half;for(let i=0;i<n;i++){const o=(2+i*2)*4;ball=Math.max(ball,Math.hypot(data[o],data[o+1]-tall*.5,data[o+2])+data[o+3]*.95+.16)}
 data.set([n,R,tall,age,rand()*7,rand()*7,rand()*7,half+.12],0)
 return {data,half,ball,tall,R}
}
// What each seed remembers: the smooth body only, in a tiny block. Everything
// you recognise as cloud, from heads to threads, is worked out live on top.
export const BLOCK_=[64,40],TILES=[8,6,2] // across and up · blocks per layer, and layers
export const seedHead=`
uniform sampler2D seeds;
struct Seed{int n;float R,tall,age;vec3 shift;float wide;};
Seed seedOf(int row){vec4 a=texelFetch(seeds,ivec2(0,row),0),b=texelFetch(seeds,ivec2(1,row),0);return Seed(int(a.x),a.y,a.z,a.w,b.xyz,b.w);}
// The box a block covers: half its width, and from where to where in height.
vec3 boxOf(Seed s){return vec3(s.wide,-.35,s.tall+.55);}
`
// Inside the bubbles, km, positive inside. y: how firm the cloud is here.
export const bubbles=`
vec2 bubblesAt(vec3 p,int row,Seed s){
 float d=-9.,f=0.,melt=.10*s.R;
 for(int i=0;i<s.n;i++){
   vec4 a=texelFetch(seeds,ivec2(2+i*2,row),0),b=texelFetch(seeds,ivec2(3+i*2,row),0);
   vec3 q=p-a.xyz;float l=length(q/vec3(a.w,b.x,a.w)),e=(1.-l)*min(a.w,b.x);
   // Far outside a flat bubble the plain estimate is too careful.
   if(e<d-melt)continue;
   float h=clamp(.5+.5*(e-d)/melt,0.,1.);
   d=mix(d,e,h)+melt*h*(1.-h);f=mix(f,b.y,h);
 }
 return vec2(d,f);
}
`
export const remembered=`
uniform sampler3D blocks;
vec4 blockAt(vec3 p,int row,Seed s,out float out_){
 vec3 b=boxOf(s),u=vec3(p.x/b.x*.5+.5,p.z/b.x*.5+.5,(p.y-b.y)/(b.z-b.y)),h=.5/vec3(${64}.,${64}.,${40}.),c=clamp(u,h,1.-h);
 out_=length((u-c)*vec3(2.*b.x,2.*b.x,b.z-b.y));
 vec3 tile=vec3(row%${8},(row/${8})%${6},row/${48});
 return textureLod(blocks,(tile+c)/vec3(${8}.,${6}.,${2}.),0.);
}
vec2 bodyAt(vec3 p,int row,Seed s){float o;vec4 b=blockAt(p,row,s,o);return vec2(b.r-o,b.g);}
// How much cloud the sun meets in another cloud before it gets to p. Every
// cloud remembers that for its own inside, so one look where the ray enters it
// is enough. p is in that cloud's own frame, km of cloud come back.
float inTheWay(vec3 p,vec3 l,int row){
 Seed s=seedOf(row);vec3 b=boxOf(s),lo=vec3(-b.x,b.y,-b.x),hi=vec3(b.x,b.z,b.x),v=1./(l+vec3(1e-5)),t0=(lo-p)*v,t1=(hi-p)*v,a=min(t0,t1),c=max(t0,t1);
 float near=max(max(a.x,a.y),max(a.z,0.)),far=min(c.x,min(c.y,c.z));if(far<=near)return 0.;
 float o;return (1./max(blockAt(p+l*(near+.02),row,s,o).b,.02)-1.)/6.;
}
`
export const relief=`
const mat3 TURN=mat3(.00,.80,.60,-.80,.36,-.48,-.60,-.48,.64);
struct Bit{float rho,d,fold,soft;};
// Clouds live: warm air rises through them, small billows faster than big ones.
// churn: how far it has risen, km.
uniform float churn;
// fine: 0 heads only, 1 knobs, 2 curls and threads.
Bit bitAt(vec3 p,int row,Seed s,float foot,int fine){
 vec3 w=p+s.shift;float scale=clamp(s.R,.45,1.3);
 // The air is uneven, so no bubble stays a ball.
 w.y-=churn*.22;vec4 slow=textureLod(raw,w/(5.2*scale),1.);
 vec3 bent=p+(vec3(slow.b,textureLod(raw,w.zxy/(5.2*scale)+.4,1.).b,textureLod(raw,w.yzx/(5.2*scale)+.7,1.).b)-.5)*vec3(.62,.26*smoothstep(.0,.5,p.y),.62)*scale;
 vec2 b=bodyAt(bent,row,s);float d=b.x;
 // Flat below, with a ragged hem.
 float hem=.04+.10*scale*(slow.b-.42);d=min(d,(p.y-hem)*.85);
 float reach=.36*scale;
 if(d<-reach-.05)return Bit(0.,d+reach,.6,0.);
 w.y-=churn*.55;vec3 q=TURN*w;float lod=log2(max(1.,foot*53./scale));
 vec4 a=textureLod(raw,q/(2.05*scale),lod);
 // Crisp where it grows, soft where it is old, low, or in the lee. Never the
 // same all around: the change runs in patches.
 float low=1.-smoothstep(.04,.42,p.y/s.tall),patch_=(slow.g-.6)*1.1+(a.b-.5)*1.0;
 float firm=clamp(b.y-low*.45+patch_,0.,1.),soft=1.-smoothstep(.12,.66,firm);
 float e=d+scale*mix(.42*(a.r-.66)+.10*(a.g-.65),.50*(a.b-.56)+.16*(a.r-.66)-.03,soft);
 float fold=mix(a.r,.66,soft*.8);
 if(fine>0&&e>-.16*scale){
   float l2=log2(max(1.,foot*205./scale)),keep=1.-smoothstep(1.8,4.2,l2);
   vec4 c=textureLod(raw,(q-TURN*vec3(0.,churn*.45,0.))/(.56*scale)+vec3(a.b,a.a,a.g)*.05,l2);
   e+=scale*mix(.125*(c.g-.65)*mix(.62,1.25,smoothstep(.35,.75,slow.a*.6+a.b*.4)),.30*(c.b-.53)+.17*(c.a-.60),soft)*keep;
   fold=mix(fold,mix(c.g,.66,soft),.34*keep);
   if(fine>1&&e>-.05*scale){
     float l3=log2(max(1.,foot*730./scale)),k3=1.-smoothstep(1.2,3.8,l3);
     vec4 g=textureLod(raw,q/(.155*scale)+vec3(c.b,c.a,c.g)*.07,l3);
     e+=scale*mix(.026*(g.g-.65),.085*(g.b-.52)+.060*(g.a-.60),soft)*k3;
   }
 }
 // The base is where the air turns to cloud: one level, with a frayed hem.
 e=min(e,(p.y-hem+.035)*1.1+.05*(a.b-.5));
 // The border itself: a few metres at the crown, a few hundred where it frays.
 float width=mix(.012,.24*scale,soft*soft)+foot;
 float rho=smoothstep(0.,1.,(e+width*.18)/width);
 rho*=mix(1.,.05+.30*rho,soft);
 return Bit(rho,e,fold,soft);
}
`
// Fills one layer of one block: body, firmness, how much cloud lies towards the
// sun, and how open the sky is.
export const blockF=seedHead+bubbles+`
uniform vec3 lamp;uniform int row;uniform float layer;uniform vec2 corner;out vec4 o;
void main(){
 Seed s=seedOf(row);vec3 b=boxOf(s),u=vec3((gl_FragCoord.xy-corner)/${64}.,(layer+.5)/${40}.);
 vec3 p=vec3((u.x*2.-1.)*b.x,mix(b.y,b.z,u.z),(u.y*2.-1.)*b.x);vec2 d=bubblesAt(p,row,s);
 float od=0.,at=0.,k_=clamp(s.R,.45,1.3);
 for(int k=0;k<9;k++){float l=.045*pow(1.5,float(k))*k_,m=at+l*.5;at+=l;vec3 q=p+lamp*m;if(q.y>s.tall+.5)break;od+=smoothstep(-.10,.16,bubblesAt(q,row,s).x-.04)*smoothstep(-.02,.12,q.y)*l;}
 float over=bubblesAt(p+vec3(0.,.30*k_,0.),row,s).x,over2=bubblesAt(p+vec3(0.,.95*k_,0.),row,s).x;
 o=vec4(d,1./(1.+6.*od),1.-.52*smoothstep(-.22,.20,over)-.26*smoothstep(-.35,.35,over2));
}`
