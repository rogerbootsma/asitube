// Repeating blocks of raw material, made once on the graphics card.
import type {Graphics} from './gl'
import {cover} from './gl'
export const BLOCK=128
const hash=`
uint mixer(uvec3 q){uint n=q.x*1597334677u^q.y*3812015801u^q.z*2798796415u;n=(n^(n>>16u))*2246822519u;n=(n^(n>>13u))*3266489917u;return n^(n>>16u);}
vec3 h3(ivec3 c,int m,int s){uint n=mixer(uvec3((c%m+m)%m)+uvec3(m*17+s));return vec3(uvec3(n,n>>10u,n>>20u)&1023u)/1023.;}
// Rounded bumps that meet in sharp creases, like the skin of a cauliflower.
float bumps(vec3 p,int m){
 p*=float(m);ivec3 c=ivec3(floor(p));vec3 f=fract(p);float d=9.;
 for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 r=vec3(x,y,z)+h3(c+ivec3(x,y,z),m,0)-f;d=min(d,dot(r,r));}
 return 1.-min(1.,d*1.15);
}
// Round caps: flatter domes, steeper creases.
float caps(vec3 p,int m){float x=max(0.,(bumps(p,m)-.04)/.96);return x*inversesqrt(x+.10)*1.0488;}
// Alligator: every point swells as far as it can, and what counts is how much
// the strongest one wins. Web-like creases, heads of very unequal height.
float gator(vec3 p,int m,int s){
 p*=float(m);ivec3 c=ivec3(floor(p));vec3 f=fract(p);float a=0.,b=0.;
 for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
   ivec3 k=ivec3(x,y,z);float d=length(vec3(k)+h3(c+k,m,s)-f);if(d>=1.)continue;
   d=1.-d;d=d*d*(3.-2.*d)*(.35+.65*h3(c+k,m,s+41).x);if(d>a){b=a;a=d;}else b=max(b,d);
 }
 return a-b;
}
float waves(vec3 p,int m,int s){
 p*=float(m);ivec3 c=ivec3(floor(p));vec3 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);float v=0.;
 for(int i=0;i<8;i++){ivec3 q=ivec3(i&1,(i>>1)&1,i>>2);vec3 g=h3(c+q,m,s)*2.-1.,w=mix(1.-u,u,vec3(q));v+=dot(g,f-vec3(q))*w.x*w.y*w.z;}
 return v;
}
`
// R large bumps · G small bumps · B soft waves · A thin curled threads
const block=hash+`
uniform float slice;uniform int recipe;uniform vec4 fit;out vec4 o;
void main(){
 vec3 p=vec3(gl_FragCoord.xy,slice+.5)/128.;
 vec3 bend=vec3(waves(p,4,3),waves(p,4,5),waves(p,4,9));
 float a=bumps(p+bend*.05,4)*.56+bumps(p,8)*.28+bumps(p,16)*.16;
 float b=bumps(p+bend*.03,8)*.52+bumps(p,16)*.30+bumps(p,32)*.18;
 vec3 curl=vec3(waves(p,6,51),waves(p,6,53),waves(p,6,57))*.11+vec3(waves(p,12,61),waves(p,12,63),waves(p,12,67))*.045;
 if(recipe==1){a=caps(p+bend*.05,4)*.58+caps(p,8)*.27+caps(p,16)*.15;b=caps(p+bend*.03,8)*.54+caps(p,16)*.29+caps(p,32)*.17;}
 if(recipe==2){
   // Nested: small heads grow on big heads, never in the creases between them.
   float c1=caps(p+bend*.05,4),c2=caps(p+bend*.02,8),c3=caps(p,16),c4=caps(p,32);
   a=c1*(.62+.38*c2*(.60+.40*c3));b=c2*(.60+.40*c3*(.60+.40*c4));
 }
 if(recipe==3){a=gator(p+bend*.05,4,7)*.58+gator(p,8,9)*.27+gator(p,16,11)*.15;b=gator(p+bend*.03,8,9)*.54+gator(p,16,11)*.29+gator(p,32,13)*.17;}
 if(recipe==4){vec3 q=p+curl;a=gator(q,4,7)*.58+gator(q,8,9)*.27+gator(q,16,11)*.15;b=gator(q,8,9)*.54+gator(q,16,11)*.29+gator(q,32,13)*.17;}
 if(recipe==5){a=sqrt(abs(waves(p,4,71)))*.5+sqrt(abs(waves(p,8,73)))*.3+sqrt(abs(waves(p,16,75)))*.2;b=sqrt(abs(waves(p,8,73)))*.5+sqrt(abs(waves(p,16,75)))*.3+sqrt(abs(waves(p,32,77)))*.2;}
 if(recipe==6){
   // Unequal: nested heads, and stretches where alligator webs take over.
   float c1=caps(p+bend*.05,4),c2=caps(p+bend*.02,8),c3=caps(p,16),c4=caps(p,32),g=smoothstep(-.12,.18,waves(p,3,91));
   a=c1*(.62+.38*c2*(.60+.40*c3));b=c2*(.60+.40*c3*(.60+.40*c4));
   vec3 q=p+curl*.5;a=mix(a,.44+1.05*(gator(q,4,7)*.6+gator(q,8,9)*.4),g*.7);b=mix(b,.42+1.05*(gator(q,8,9)*.6+gator(q,16,11)*.4),g*.7);
 }
 a=a*fit.x+fit.y;b=b*fit.z+fit.w;
 float w=waves(p,4,0)+.5*waves(p,8,0)+.25*waves(p,16,0)+.125*waves(p,32,0);
 vec3 q=p+bend*.16+vec3(waves(p,8,21),waves(p,8,23),waves(p,8,25))*.055;
 float t=(1.-abs(waves(q,5,31))*2.6)*.6+(1.-abs(waves(q,11,33))*2.6)*.4;
 o=vec4(a,b,.5+.85*w,clamp(t,0.,1.));
}`
// Ice clouds seen from below: fibres, drawn by smearing grain along the wind.
const fibres=hash+`
uniform sampler3D raw;out vec4 o;
// The wind up there: one main direction with slow bends and hooks.
vec2 blow(vec2 p){
 float a=textureLod(raw,vec3(p,.13),3.).b,b=textureLod(raw,vec3(p*2.,.57),3.).b;
 float turn=.25+(a-.5)*1.9+(b-.5)*.9;
 return vec2(cos(turn),sin(turn));
}
float grain(vec2 p,float k,float z){return textureLod(raw,vec3(p*k,z),0.).b;}
void main(){
 vec2 p=gl_FragCoord.xy/1024.,q=p;float s=0.,f=0.,h=0.,w=0.;
 for(int i=0;i<110;i++){
   float k=float(i)/110.;k=(1.-k)*(1.-k);
   s+=k*grain(q,5.,.31);f+=k*grain(q,13.,.71);h+=k*grain(q,29.,.21);w+=k;
   q+=blow(q)*.0019;
 }
 s=.5+(s/w-.5)*2.2;f=.5+(f/w-.5)*3.;h=.5+(h/w-.5)*4.;
 // Heads where the ice forms, tails that thin out downwind.
 float here=grain(p,1.,.77)*.6+grain(p,2.,.43)*.4,tail=grain(q,1.,.77)*.6+grain(q,2.,.43)*.4;
 float veil=smoothstep(.47,.76,max(here,tail*.96));
 float strand=smoothstep(.38,.80,s*.34+f*.36+h*.30);
 // B rounded cells for the dappled layer. A slow swells that gather them.
 vec2 u=p+vec2(textureLod(raw,vec3(p*3.,.17),3.).b,textureLod(raw,vec3(p*3.,.63),3.).b)*.07;
 float cell=textureLod(raw,vec3(u*vec2(4.,6.),.29),2.3).r*.62+textureLod(raw,vec3(u*vec2(9.,13.),.83),2.).r*.38;
 o=vec4(veil*strand,smoothstep(.40,.70,max(here,tail)*.7+s*.3),smoothstep(.50,.80,cell),smoothstep(.25,.75,grain(p,2.,.93)));
}`
export function material(g:Graphics){
 const {gl}=g
 const raw=g.texture(gl.TEXTURE_3D,gl.RGBA16F,BLOCK,BLOCK,BLOCK,{wrap:gl.REPEAT,mips:true})
 const cook=g.program(cover,block,'block')
 const ice=g.texture(gl.TEXTURE_2D,gl.RGBA8,1024,1024,0,{wrap:gl.REPEAT,mips:true,aniso:8})
 const comb=g.program(cover,fibres,'fibres')
 // Scale and shift, so every recipe has the same average and the same spread.
 const fits=[[1,0,1,0],[1.126,-.203,1.176,-.2425],[.795,.121,.817,.107],[1.37,.405,1.2105,.430],[1.336,.411,1.204,.4315],[1.512,.095,1.340,.165],[.943,.034,.972,.021]]
 function bake(recipe=0){
  for(let i=0;i<BLOCK;i++){const f=g.frame([[raw,i]]);g.pass(cook,f,BLOCK,BLOCK,{slice:i,recipe,fit:fits[recipe]});g.drop(f)}
  g.mips(raw)
  const f=g.frame([[ice]]);g.pass(comb,f,1024,1024,{raw});g.drop(f);g.mips(ice)
 }
 return {raw,ice,bake}
}
