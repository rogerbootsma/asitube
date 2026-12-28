// The fire itself: a small block of air around the wood in which hot gas really flows. Gas is born at the logs, gets
// lighter, rises, drags cold air in from the sides, curls, tears off and burns out. What you see are the hot parts.
// The block is a stack of slices laid out side by side in one picture; every step is a handful of cheap passes.
import {cover,type Graphics} from './gl'
const grid=(eco:boolean)=>eco?{X:32,Y:64,Z:32,C:8,R:4,D:.042}:{X:48,Y:96,Z:48,C:8,R:6,D:.028}
const base=(q:ReturnType<typeof grid>)=>`
const ivec3 N=ivec3(${q.X},${q.Y},${q.Z});const int COLS=${q.C};const float D=${q.D};
ivec3 me(){ivec2 f=ivec2(gl_FragCoord.xy),s=f/N.xy;return ivec3(f-s*N.xy,s.y*COLS+s.x);}
bool inside(ivec3 p){return all(greaterThanEqual(p,ivec3(0)))&&all(lessThan(p,N));}
vec4 cell(sampler2D m,ivec3 p){p=clamp(p,ivec3(0),N-1);return texelFetch(m,ivec2(p.z%COLS,p.z/COLS)*N.xy+p.xy,0);}
// p counts in cells. Two flat look-ups, one in each slice around it.
vec4 flow(sampler2D m,vec3 p){p=clamp(p,vec3(.5),vec3(N)-.5);float z=p.z-.5,k=floor(z);int a=int(k),b=min(a+1,N.z-1);vec2 s=1./vec2(textureSize(m,0));
 return mix(texture(m,(vec2(a%COLS,a/COLS)*vec2(N.xy)+p.xy)*s),texture(m,(vec2(b%COLS,b/COLS)*vec2(N.xy)+p.xy)*s),z-k);}
`
// Carry everything along with the wind of the last step, then add what drives it.
const carryFS=`
out vec4 o;uniform sampler2D air,spin;uniform highp sampler3D grain;uniform float dt,now,power;uniform vec2 wind;
void main(){
 ivec3 c=me();vec3 q=vec3(c)+.5,v=cell(air,c).xyz,p=q-dt/D*flow(air,q-.5*dt/D*v).xyz;vec4 s=flow(air,p);
 vec3 w=(q-vec3(float(N.x)*.5,0.,float(N.z)*.5))*D;float r=length(w.xz);
 // Whirls that the grid would lose are fed again.
 vec3 g=vec3(cell(spin,c+ivec3(1,0,0)).w-cell(spin,c-ivec3(1,0,0)).w,cell(spin,c+ivec3(0,1,0)).w-cell(spin,c-ivec3(0,1,0)).w,cell(spin,c+ivec3(0,0,1)).w-cell(spin,c-ivec3(0,0,1)).w);
 s.xyz+=dt*FEED*cross(g/(length(g)+1e-3),cell(spin,c).xyz)*smoothstep(0.,.15,s.w);
 // Hot gas is light; it cools quicker the thinner it gets.
 s.y+=dt*LIFT*s.w;s.w=max(0.,s.w-dt*(BURN+THIN*(1.-s.w)));
 // The wood gives off gas here and there, now more, now less.
 vec4 n=texture(grain,w*vec3(.34,.20,.34)+vec3(0.,-now*.13,now*.02)),m=texture(grain,w*vec3(.38,.12,.38)+vec3(now*.014,-now*.035,.4));
 float cone=.45*(1.-w.y/.95)*(.55+.45*power),wood=smoothstep(.04,-.04,r-cone-.22*(n.x-.5))*smoothstep(.465,.55,.62*m.y+.38*n.z+.05*(power-1.)+.05*smoothstep(.25,.0,w.y))*step(w.y,.72)*smoothstep(-.02,.05,w.y);
 float give=wood*mix(1.,.72,smoothstep(.1,.65,w.y))*min(1.,power);
 s.w=max(s.w,give);s.y+=(.95-s.y)*give*.35;
 s.xyz+=dt*(n.xyz-.5)*vec3(13.,8.,13.)*smoothstep(.95,.1,w.y)*smoothstep(0.,.3,s.w);
 // The breeze leans on the cold air.
 s.xz+=(wind-s.xz)*dt*.8*(1.-min(1.,s.w*3.))*smoothstep(0.,.5,w.y);
 if(c.y==0)s.y=max(0.,s.y);
 o=vec4(clamp(s.xyz,-9.,9.),min(s.w,1.));
}`
const spinFS=`
out vec4 o;uniform sampler2D air;
void main(){ivec3 c=me();ivec2 e=ivec2(1,0);vec3 a=cell(air,c+e.xyy).xyz-cell(air,c-e.xyy).xyz,b=cell(air,c+e.yxy).xyz-cell(air,c-e.yxy).xyz,d=cell(air,c+e.yyx).xyz-cell(air,c-e.yyx).xyz;
 vec3 w=vec3(b.z-d.y,d.x-a.z,a.y-b.x)*.5;o=vec4(w,length(w));}`
const lackFS=`
out vec4 o;uniform sampler2D air;
void main(){ivec3 c=me();ivec2 e=ivec2(1,0);float down=c.y==0?0.:cell(air,c-e.yxy).y;
 o=vec4(.5*(cell(air,c+e.xyy).x-cell(air,c-e.xyy).x+cell(air,c+e.yxy).y-down+cell(air,c+e.yyx).z-cell(air,c-e.yyx).z)-.10*smoothstep(.75,1.,cell(air,c).w),0.,0.,1.);}`
// Pressure: open to all sides and above, closed by the ground.
const pressFS=`
out vec4 o;uniform sampler2D lack,press;
float P(ivec3 p,float own){return p.y<0?own:inside(p)?texelFetch(press,ivec2(p.z%COLS,p.z/COLS)*N.xy+p.xy,0).x:0.;}
void main(){ivec3 c=me();ivec2 e=ivec2(1,0);float m=cell(press,c).x;
 o=vec4((P(c+e.xyy,m)+P(c-e.xyy,m)+P(c+e.yxy,m)+P(c-e.yxy,m)+P(c+e.yyx,m)+P(c-e.yyx,m)-cell(lack,c).x)/6.,0.,0.,1.);}`
const evenFS=`
out vec4 o;uniform sampler2D air,press;
float P(ivec3 p,float own){return p.y<0?own:inside(p)?cell(press,p).x:0.;}
void main(){ivec3 c=me();ivec2 e=ivec2(1,0);vec4 a=cell(air,c);float m=cell(press,c).x;
 a.xyz-=.5*vec3(P(c+e.xyy,m)-P(c-e.xyy,m),P(c+e.yxy,m)-P(c-e.yxy,m),P(c+e.yyx,m)-P(c-e.yyx,m));if(c.y==0)a.y=max(0.,a.y);o=a;}`
// Seen in two halves, behind and in front of the wood, so that logs stand in the flames.
const flameVS=`
uniform mat4 viewProjection;uniform vec3 eye;uniform vec4 hearth;uniform float half_;out vec3 ray;
void main(){vec2 q=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:0.);
 vec3 b=vec3(hearth.x,hearth.y-.62,hearth.z),v=eye-b;v.y=0.;v=normalize(v);vec3 s=vec3(v.z,0.,-v.x),p=b+s*q.x*.95+vec3(0.,q.y*2.75+.02,0.)+v*(half_>.5?.66:.0);ray=p-eye;gl_Position=viewProjection*vec4(p,1.);}`
const flameFS=`
in vec3 ray;out vec4 o;uniform vec3 eye;uniform vec4 hearth;uniform float time,blaze,half_;uniform vec2 breeze;uniform sampler2D air;uniform highp sampler3D grain;
// Random numbers without the creases of plain filtering.
vec3 fine(vec3 p){p=p*32.+.5;vec3 i=floor(p),f=p-i;return texture(grain,(i+f*f*(3.-2.*f)-.5)/32.).xyz;}
void main(){
 vec3 d=normalize(ray),b=vec3(hearth.x,hearth.y-.62,hearth.z),e=eye-b;
 float A=dot(d.xz,d.xz),B=dot(e.xz,d.xz),R=float(N.x)*D*.5,C=dot(e.xz,e.xz)-R*R,Q=B*B-A*C;if(Q<0.)discard;Q=sqrt(Q);
 float mid=-B/A,t0=max(0.,mid-Q/A),t1=mid+Q/A,high=float(N.y)*D;if(half_>.5)t1=mid;else t0=max(t0,mid);
 // Only the part between the ground and the top of the block.
 if(abs(d.y)>1e-4){float u=-e.y/d.y,w=(high-e.y)/d.y;t0=max(t0,min(u,w));t1=min(t1,max(u,w));}if(t1<=t0)discard;
 float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),h=(t1-t0)/float(STEPS),t=t0+h*n,sum=0.,warm=0.;
 vec3 scale=vec3(1./D),mid_=vec3(float(N.x)*.5,0.,float(N.z)*.5);
 for(int i=0;i<STEPS;i++,t+=h){
  vec3 p=e+d*t;vec3 q=p*scale+mid_;
  if(flow(air,q).w<.015)continue;
  // Finer curls than the block can hold, rising with the gas.
  vec3 k=p*vec3(1.05,.26,1.05)-vec3(0.,time*.52,0.);vec3 f=fine(k)-.5,f2=fine(k*2.3+.31)-.5;
  float rim=smoothstep(R,R*.80,length(p.xz)),a=rim*flow(air,q+(f*3.6+f2*1.5)*vec3(1.,.8,1.)*(.35+.65*p.y)).w+(.14*f2.x+.20*f.y)*smoothstep(.02,.35,p.y);
  float body=smoothstep(.07,.26,a),g=body*(.05+a*a*.85+.34*exp(-(a-.30)*(a-.30)*60.));sum+=g*h;warm+=g*h*a;
 }
 if(sum<1e-4)discard;warm/=sum;
 float thick=1.-exp(-sum*DENSE);
 float hot=clamp(warm*.95+thick*.32-.16,0.,1.);
 vec3 c=mix(vec3(1.,.055,.001),vec3(1.,.165,.004),smoothstep(.0,.38,hot));c=mix(c,vec3(1.,.32,.018),smoothstep(.32,.70,hot));c=mix(c,vec3(1.,.45,.062),smoothstep(.72,1.,hot));
 o=vec4(c*thick*(.34+2.1*hot+1.9*hot*hot*hot)*blaze*POWER,min(.96,thick*1.3));
}`
export function blaze(g:Graphics,eco:boolean){
 const {gl}=g,q=grid(eco),W=q.X*q.C,H=q.Y*q.R,G=base(q),K=eco?.67:1
 const P={carry:g.program(cover,G+carryFS,`#define LIFT 19.\n#define BURN ${eco?.34:.46}\n#define THIN ${eco?.75:1.05}\n#define FEED ${(22*K).toFixed(1)}\n`),spin:g.program(cover,G+spinFS),lack:g.program(cover,G+lackFS),press:g.program(cover,G+pressFS),even:g.program(cover,G+evenFS),
  flame:g.program(flameVS,G+flameFS,`#define STEPS ${eco?16:26}\n#define DENSE 3.4\n#define POWER .46\n`)}
 const make=(f:number)=>{const t=g.texture(gl.TEXTURE_2D,f,W,H);return {t,f:g.frame([[t]])}}
 let air=make(gl.RGBA16F),next=make(gl.RGBA16F),press=make(gl.R16F),press2=make(gl.R16F),age=0,rest=0,cold=true
 const spin=make(gl.RGBA16F),lack=make(gl.R16F)
 // A box of random numbers, soft in between.
 const S=32,grain=g.texture(gl.TEXTURE_3D,gl.RGBA8,S,S,S,{wrap:gl.REPEAT}),dots=new Uint8Array(S*S*S*4);{let s=7;for(let i=0;i<dots.length;i++){s=Math.imul(s,48271)%2147483647;dots[i]=(s>>>8)&255}}
 gl.bindTexture(gl.TEXTURE_3D,grain.id);gl.texSubImage3D(gl.TEXTURE_3D,0,0,0,0,S,S,S,gl.RGBA,gl.UNSIGNED_BYTE,dots)
 function step(dt:number,power:number,wind:number[]){
  age+=dt;gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST)
  g.pass(P.spin,spin.f,W,H,{air:air.t})
  g.pass(P.carry,next.f,W,H,{air:air.t,spin:spin.t,grain,dt,now:age%1e3,power,wind});[air,next]=[next,air]
  g.pass(P.lack,lack.f,W,H,{air:air.t})
  for(let i=0;i<8;i++){g.pass(P.press,press2.f,W,H,{lack:lack.t,press:press.t});[press,press2]=[press2,press]}
  g.pass(P.even,next.f,W,H,{air:air.t,press:press.t});[air,next]=[next,air]
 }
 return {programs:Object.values(P),peek:()=>({air:air.f,press:press.f,W,H}),
  // Move on by dt seconds. Lit just now, it catches quickly.
  run(dt:number,power:number,wind:number[]){
   if(cold){for(const x of [air,next,press,press2]){gl.bindFramebuffer(gl.FRAMEBUFFER,x.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}cold=false;age=0;rest=0}
   rest=Math.min(rest+dt,.05);let n=age<1.2?3:0;while(rest>=.0125||n>0){const h=n>0?1/60:Math.min(rest,1/45);if(n>0)n--;else rest-=h;step(h,power,wind)}
  },
  out(){cold=true},
  draw(v:Record<string,any>){const u={...v,air:air.t,grain};P.flame.use({...u,half_:0});gl.drawArrays(gl.TRIANGLES,0,6);P.flame.use({...u,half_:1});gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLES,0,6);gl.enable(gl.DEPTH_TEST)}}
}
