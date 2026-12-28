// The air of a tornado, really simulated: the Navier-Stokes equations on a
// grid of 96 x 96 x 144 cells, solved on the graphics card every frame.
//   du/dt + (u . grad) u = -grad p + forces,   div u = 0
// Units: core radius 1, wind at the core 1. The grid is 8 wide and 12 high.
// A slow pull towards the wind of a two-celled vortex stands for the storm that
// drives it (swirl, a ring of rising air, sinking air in the middle, friction at
// the sea). Everything else - ribs, billows, small vortices - arises by itself.
import type {Graphics,Tex} from './gl'
import {cover} from './gl'
export const N=96,M=144,TX=12
// Layers lie side by side in one picture. S reads between cells, F one cell.
export const grid=`
const int GN=${N},GM=${M},GT=${TX};const float GH=${(8/N).toFixed(6)};const vec2 GS=vec2(${N*TX}.);
vec4 F(sampler2D s,ivec3 c){c=clamp(c,ivec3(0),ivec3(GN-1,GN-1,GM-1));return texelFetch(s,c.xy+GN*ivec2(c.z%GT,c.z/GT),0);}
vec4 S(sampler2D s,vec3 p){
 p=clamp(p,vec3(0.),vec3(float(GN-1),float(GN-1),float(GM)-1.001));float k=floor(p.z);int i=int(k);
 vec2 a=(p.xy+.5+float(GN)*vec2(i%GT,i/GT))/GS;i++;vec2 b=(p.xy+.5+float(GN)*vec2(i%GT,i/GT))/GS;
 return mix(textureLod(s,a,0.),textureLod(s,b,0.),p.z-k);
}
`
const head=grid+`
uniform sampler2D u,v,w,p,d;uniform float dt,tt,gust;
#define CELL ivec3 c=ivec3(ivec2(gl_FragCoord.xy)%GN,0);{ivec2 t=ivec2(gl_FragCoord.xy)/GN;c.z=t.y*GT+t.x;}
vec3 place(ivec3 c){return (vec3(c)+.5)*GH-vec3(4.,4.,0.);}
float core(float k){return .80+.55*k;}
vec3 storm(vec3 q){
 float r=length(q.xy)+1e-4,k=q.z/12.,X=r/core(k),t=2.*X/(1.+X*X)*(1.-.55*exp(-q.z/.25));
 float up=1.05*(1.5*exp(-(X-1.05)*(X-1.05)/.30)-.45*exp(-X*X/.20))*(1.-exp(-q.z/.8)),in_=-.55*exp(-q.z/.45)*X/(1.+.35*X*X)*min(1.,X*2.);
 return vec3(in_*q.x-t*q.y,in_*q.y+t*q.x,0.)/r+vec3(0.,0.,up);
}
`
const startFS=head+`layout(location=0) out vec4 o;layout(location=1) out vec4 o1;
void main(){CELL vec3 q=place(c);float k=q.z/12.,C=core(k);
 vec3 n=fract(sin(vec3(dot(vec3(c),vec3(12.99,78.23,37.72)),dot(vec3(c),vec3(39.35,11.14,83.16)),dot(vec3(c),vec3(73.16,52.24,9.15))))*43758.5453)-.5;
 o=vec4(storm(q)+n*.12,0.);o1=vec4(-2./(1.+dot(q.xy,q.xy)/(C*C)));}`
const goFS=head+`out vec4 o;void main(){CELL vec4 a=F(u,c);o=S(u,vec3(c)-a.xyz*dt/GH);}`
// Second look back along the wind (MacCormack): keeps small eddies alive.
const backFS=head+`out vec4 o;void main(){CELL vec4 a=F(u,c);vec3 q=clamp(vec3(c)-a.xyz*dt/GH,vec3(0.),vec3(GN-1,GN-1,GM-1));vec4 lo=vec4(9.),hi=vec4(-9.);
 ivec3 b=ivec3(q);for(int i=0;i<8;i++){vec4 e=F(u,b+ivec3(i&1,(i>>1)&1,i>>2));lo=min(lo,e);hi=max(hi,e);}
 o=clamp(F(v,c)+.5*(a-S(v,vec3(c)+a.xyz*dt/GH)),lo,hi);}`
const curlFS=head+`out vec4 o;void main(){CELL
 vec3 a=F(v,c+ivec3(1,0,0)).xyz-F(v,c-ivec3(1,0,0)).xyz,b=F(v,c+ivec3(0,1,0)).xyz-F(v,c-ivec3(0,1,0)).xyz,e=F(v,c+ivec3(0,0,1)).xyz-F(v,c-ivec3(0,0,1)).xyz;
 vec3 r=vec3(b.z-e.y,e.x-a.z,a.y-b.x)/(2.*GH);o=vec4(r,length(r));}`
const forceFS=head+`out vec4 o;void main(){CELL vec4 a=F(v,c),r=F(w,c);vec3 q=place(c);
 vec3 g=vec3(F(w,c+ivec3(1,0,0)).w-F(w,c-ivec3(1,0,0)).w,F(w,c+ivec3(0,1,0)).w-F(w,c-ivec3(0,1,0)).w,F(w,c+ivec3(0,0,1)).w-F(w,c-ivec3(0,0,1)).w);g/=length(g)+1e-3;
 float R=length(q.xy),k=q.z/12.,edge=clamp((R-2.88)/.8,0.,1.),top=clamp((k-.9)/.1,0.,1.),A=atan(q.y,q.x);
 a.xyz+=dt*.5*GH*(1.-edge)*cross(g,r.xyz);
 // Gusts: the air that is drawn in over the waves is rough, and damp in patches.
 float G=gust*(exp(-q.z/1.2)*.9+.35)*exp(-(R-1.5)*(R-1.5)/1.2);
 float n1=sin(3.*A-2.1*tt+1.7*q.z+sin(.7*tt))*sin(2.3*R+1.1*tt),n2=sin(2.*A+1.3*tt-2.3*q.z)*cos(3.1*R-.9*tt+q.z),n3=sin(5.*A-3.1*tt+3.3*q.z+2.*sin(.31*tt));
 vec2 e=q.xy/(R+.2);a.xyz+=dt*G*vec3(n1*e+n3*.6*vec2(-e.y,e.x),n2);
 a.w+=dt*1.8*clamp((n1+n2*.7+n3*.6)*1.2-.25,0.,1.)*(exp(-q.z/1.4)+.22)*exp(-(R-1.5)*(R-1.5)/.8);
 a.xyz=mix(a.xyz,storm(q),1.-exp(-dt*(.06+4.*edge+1.5*top)));
 if(c.z<2)a.w+=dt*4.*clamp(length(a.xy)-.75,0.,1.);
 if(c.z==0)a.z=0.;
 a.w=clamp(a.w*(1.-dt*.22),0.,2.);o=clamp(a,vec4(-5.),vec4(5.));}`
const divFS=head+`out vec4 o;void main(){CELL float under=c.z>0?F(v,c-ivec3(0,0,1)).z:-F(v,c).z;
 o=vec4((F(v,c+ivec3(1,0,0)).x-F(v,c-ivec3(1,0,0)).x+F(v,c+ivec3(0,1,0)).y-F(v,c-ivec3(0,1,0)).y+F(v,c+ivec3(0,0,1)).z-under)*.5*GH/dt);}`
const pressFS=head+`out vec4 o;void main(){CELL if(c.x==0||c.y==0||c.x==GN-1||c.y==GN-1){o=F(p,c);return;}
 o=vec4((F(p,c+ivec3(1,0,0)).x+F(p,c-ivec3(1,0,0)).x+F(p,c+ivec3(0,1,0)).x+F(p,c-ivec3(0,1,0)).x+F(p,c+ivec3(0,0,1)).x+F(p,c-ivec3(0,0,1)).x-F(d,c).x)/6.);}`
// The result, and a second picture for drawing: pressure, damp air, turning, rising.
const endFS=head+`layout(location=0) out vec4 o;layout(location=1) out vec4 o1;void main(){CELL vec4 a=F(v,c);
 a.xyz-=.5*dt/GH*vec3(F(p,c+ivec3(1,0,0)).x-F(p,c-ivec3(1,0,0)).x,F(p,c+ivec3(0,1,0)).x-F(p,c-ivec3(0,1,0)).x,F(p,c+ivec3(0,0,1)).x-F(p,c-ivec3(0,0,1)).x);
 o=a;vec3 q=place(c);// Neighbouring cells can disagree in turns without the solver noticing. Average that away.
 float P0=0.;for(int i=0;i<8;i++)P0+=S(p,vec3(c)+vec3(i&1,(i>>1)&1,i>>2)-.5).x;
 o1=vec4(P0*.125,a.w,(q.x*a.y-q.y*a.x)/max(.06,dot(q.xy,q.xy)),a.z);}`
export function fluid(g:Graphics){
 const {gl}=g,W=N*TX,H=N*Math.ceil(M/TX)
 const P=[startFS,goFS,backFS,curlFS,forceFS,divFS,pressFS,endFS].map(f=>g.program(cover,f)),[start,go,back,curl,force,div,press,end]=P
 let on=false,flip=0,at=0,time=0,debt=6,V:Tex[]=[],Q:Tex[]=[],D:Tex,O:Tex,f:Record<string,WebGLFramebuffer>={}
 function make(){
   const t=(k:number)=>g.texture(gl.TEXTURE_2D,k,W,H)
   // Full precision: half floats are cut off towards zero, which brakes the wind like friction.
   const fine=gl.getExtension('OES_texture_float_linear')
   V=[0,1,2].map(()=>t(fine?gl.RGBA32F:gl.RGBA16F));Q=[t(gl.R32F),t(gl.R32F)];D=t(gl.R32F);O=t(gl.RGBA16F)
   V.forEach((x,i)=>f['v'+i]=g.frame([[x]]));Q.forEach((x,i)=>f['q'+i]=g.frame([[x]]));f.d=g.frame([[D]])
   on=true
 }
 function begin(){if(!on)make();const b=g.frame([[V[0]],[Q[0]]]);g.pass(start,b,W,H,{dt:.04});g.drop(b);flip=0;time=0}
 function step(dt:number,gust:number){
   const c={dt,tt:time,gust}
   time+=dt
   g.pass(go,f.v1,W,H,{...c,u:V[0]})
   g.pass(back,f.v2,W,H,{...c,u:V[0],v:V[1]})
   g.pass(curl,f.v1,W,H,{...c,v:V[2]})
   g.pass(force,f.v0,W,H,{...c,v:V[2],w:V[1]})
   g.pass(div,f.d,W,H,{...c,v:V[0]})
   for(let i=0;i<14;i++){g.pass(press,f['q'+(1-flip)],W,H,{p:Q[flip],d:D});flip=1-flip}
   g.pass(end,f.v1b??=g.frame([[V[1]],[O]]),W,H,{...c,v:V[0],p:Q[flip]})
   const a=V[0];V[0]=V[1];V[1]=a;const b=f.v0;f.v0=f.v1;f.v1=b;const e=f.v1b;f.v1b=f.v0b;f.v0b=e
   at++
 }
 return {ready:()=>P.every(p=>p.done()),get field(){return O},get time(){return time},get steps(){return at},
   // pace: time that passes in the tornado. hurry: it must be fully grown at once.
   run(seconds:number,gust:number,hurry:boolean,still:boolean){
     if(!on)begin()
     // Opened in this weather: catch up quickly during the first frames, without halting the page.
     if(hurry)debt=240
     for(let i=0;(i<14||still)&&debt>0;i++,debt--)step(.040,gust)
     // Equal steps only: pressure is divided by the step, so a tiny left-over step would make it explode.
     if(seconds>.002){const all=Math.min(.12,Math.max(.012,seconds)),n=Math.ceil(all/.042);for(let i=0;i<n;i++)step(all/n,gust)}
   }}
}
