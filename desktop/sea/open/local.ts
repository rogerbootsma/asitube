// The water around the floats. A 20 m square that carries its own waves on top of
// the open sea. Each hull pushes real water aside: bobbing sends out rings,
// drifting leaves a wake, and a passing wave is broken up by the float.
// Waves spread with the correct speed for their length (long ones run ahead).
import type {Graphics,Fourier} from './gl'
import {cover} from './gl'
import {TILES,type Waves} from './waves'
export const WINDOW=[0,-7.6,20] as const // centre x, centre z, size
export const hulls=`
uniform vec4 raft[5];   // x, y, z, 1 when in use
uniform vec4 lean[5];   // normal, speed of the hull
// Height of the underside above the calm water line, and distance to the rim.
float hull(int j,vec2 p,out float r){
 vec2 d=p-raft[j].xz;r=length(d);
 float y=raft[j].y-dot(lean[j].xz,d)/lean[j].y,q=r-.68;
 return y+.050-(r<.66?.155:sqrt(max(0.,.0625-q*q)));
}`
const push=hulls+`
uniform sampler2D field,aux;uniform sampler2DArray shape;uniform vec3 tiles,window;uniform vec4 tap;uniform float dt,first,breeze,drive,slap[5];uniform vec2 wind;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
float sea(vec2 p){
 vec3 s=vec3(0.);vec2 q=p;
 for(int i=0;i<2;i++){s=textureLod(shape,vec3(q/tiles.x+.5/256.,0.),0.).xyz+textureLod(shape,vec3(q/tiles.y+.5/256.,1.),1.).xyz;q=p-s.xz;}
 return s.y;
}
void main(){
 ivec2 c=ivec2(gl_FragCoord.xy);vec2 size=vec2(textureSize(field,0)),uv=gl_FragCoord.xy/size,p=(uv-.5)*window.z+window.xy;
 vec4 f=texelFetch(field,c,0);vec2 s=f.xy;
 vec4 before=texelFetch(aux,c,0);
 float pen=0.,rim=0.,grip=0.,stir=0.,h=-1e3,wash=0.;
 for(int j=0;j<5;j++){
   if(raft[j].w<.5||abs(p.x-raft[j].x)>1.3||abs(p.y-raft[j].z)>1.3)continue;
   if(h<-900.)h=sea(p)+s.x*.7;
   float r,b=hull(j,p,r);
   float inside=1.-smoothstep(.86,.95,r);
   pen=max(pen,clamp(h-b,0.,.34)*inside);
   grip=max(grip,inside);
   rim=max(rim,smoothstep(.12,.0,abs(r-.945)));
   float side=.55+.45*sin(atan(p.x-raft[j].x,p.y-raft[j].z)*2.+float(j)*1.7);
   wash+=slap[j]*side*smoothstep(.13,.0,abs(r-1.0));
   stir=max(stir,lean[j].w*smoothstep(.16,.0,abs(r-.945)));
 }
 float change=first>.5?0.:clamp(pen-before.x,-.9*dt,.9*dt);
 s.x-=change*drive;s.x+=wash;
 // Water that gets too steep breaks: it loses height and turns into foam.
 float tall=max(0.,length(f.zw)-.55)+max(0.,abs(s.x)-.10)*4.;s*=exp(-dt*9.*tall);s.x=clamp(s.x,-.3,.3);
 s*=mix(1.,exp(-3.*dt),grip);
 if(tap.w!=0.){
   float r=length(p-tap.xy)/tap.z;
   s.x+=tap.w*(1.-r*r)*exp(-r*r)*1.2;
 }
 // Nothing comes back from the edge of the square.
 vec2 e=abs(uv-.5)*2.;float edge=smoothstep(.72,1.,max(e.x,e.y));
 s*=exp(-dt*9.*edge*edge);
 if(first>.5)s=vec2(0.);
 // Foam drifts with the water and the wind, and dissolves within seconds.
 vec2 flow=-vec2(0.);
 float px=size.x/window.z;
 flow=vec2(f.z,f.w)*-.6+wind*.05*breeze;
 float old=texture(aux,uv-flow*dt/window.z).y;
 float work=abs(change)/max(dt,.004);
 float fresh=rim*smoothstep(.14,.95,work+stir*.45)*.62+smoothstep(.9,2.4,length(f.zw)*3.1)*.22;fresh*=min(1.,drive*.9);
 if(tap.w!=0.)fresh+=exp(-pow(length(p-tap.xy)/tap.z,2.)*1.5)*.8;
 float foam=clamp(old*exp(-dt*(.62+.6*old))+fresh*dt*3.6,0.,1.);
 if(first>.5)foam=0.;
 float busy=mix(before.z,min(1.,work*.9+stir*.5)*max(rim,grip*.4)+length(f.zw)*.8,1.-exp(-dt*5.));
 o0=vec4(s,0.,0.);o1=vec4(pen,foam,first>.5?0.:busy,0.);
}`
const travel=`
uniform sampler2D a;uniform float dt,size;out vec4 o;
void main(){
 int M=textureSize(a,0).x;ivec2 q=ivec2(gl_FragCoord.xy),n=ivec2(q.x<M/2?q.x:q.x-M,q.y<M/2?q.y:q.y-M);
 vec2 k=vec2(n)*6.283185307/size;float l=length(k);
 vec2 z=texelFetch(a,q,0).xy,m=texelFetch(a,(M-q)%M,0).xy;m.y=-m.y;
 vec2 h=.5*(z+m),d=.5*(z-m),f=vec2(d.y,-d.x);
 if(l<1e-4){o=vec4(0.);return;}
 float w=sqrt(9.81*l*(1.+l*l*7.4e-6)),c=cos(w*dt),s=sin(w*dt),fade=exp(-dt*(.10+.0011*l*l));
 vec2 H=(h*c+f*(l/w)*s)*fade,F=(f*c-h*(w/l)*s)*fade;
 H/=float(M*M);F/=float(M*M);
 vec2 gx=vec2(-H.y,H.x)*k.x,gz=vec2(-H.y,H.x)*k.y;
 o=vec4(H+vec2(-F.y,F.x),gx+vec2(-gz.y,gz.x));
}`
const publish=`uniform sampler2D a,b;out vec4 o;void main(){ivec2 c=ivec2(gl_FragCoord.xy);vec4 f=texelFetch(a,c,0),x=texelFetch(b,c,0);o=vec4(f.x,f.zw,x.y);}`
export function local(g:Graphics,fft:Fourier,M:number){
 const {gl}=g,flat={filter:gl.NEAREST}
 const pair=[0,1].map(()=>{const t=[g.texture(gl.TEXTURE_2D,gl.RGBA32F,M,M,0,flat)];return {t,frame:g.frame([[t[0]]])}})
 const aux=[0,1].map(()=>g.texture(gl.TEXTURE_2D,gl.RGBA16F,M,M))
 const input=[0,1].map(i=>[0,1].map(j=>g.frame([[pair[i].t[0]],[aux[j]]])))
 const map=g.texture(gl.TEXTURE_2D,gl.RGBA16F,M,M,0,{mips:true,aniso:8}),out=g.frame([[map]])
 const drive=g.program(cover,push),move=g.program(cover,travel),copy=g.program(cover,publish)
 let field=0,other=0,first=true
 const tap=new Float32Array(4)
 return {map,get busy(){return aux[other]},
   reset(){first=true},
   splash(x:number,z:number,size:number,depth:number){tap.set([x,z,size,depth])},
   run(sea:Waves,raft:Float32Array,lean:Float32Array,slap:Float32Array,dt:number,wind:number){
     if(dt<=0&&!first)return
     const from=field,to=1-field,next=1-other,[wx,wz]=sea.windTo
     g.pass(drive,input[to][next],M,M,{field:pair[from].t[0],aux:aux[other],shape:sea.shape,tiles:TILES,window:WINDOW,raft,lean,slap,tap,dt,first:+first,breeze:wind,drive:1.6/(1+1.1*sea.height),wind:[wx,wz]})
     tap.fill(0);other=next
     let at=fft(pair,to,M,1,-1)
     g.pass(move,pair[1-at].frame,M,M,{a:pair[at].t[0],dt,size:WINDOW[2]})
     field=fft(pair,1-at,M,1,1)
     g.pass(copy,out,M,M,{a:pair[field].t[0],b:aux[other]})
     g.mips(map);first=false
   }}
}
export type Local=ReturnType<typeof local>
