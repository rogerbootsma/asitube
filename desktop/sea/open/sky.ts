// The sky. Air scattering and volumetric clouds are painted onto a half dome, one
// narrow strip per frame. Two finished domes fade into each other, so clouds
// drift, grow and dissolve for a small fixed price. Water, floats and fur all
// take their light and reflections from the same dome.
import type {Graphics,Tex} from './gl'
import {cover} from './gl'
import {domeFS} from './clouds'
import {SPOUTS} from './ground'
export type Air={sun:number,azimuth:number,cover:number,towers:number,cirrus:number,mist:number,drift:number,aurora:number,rain:number}
export const lookup=`
uniform sampler2D domeA,domeB;uniform float domeMix,domeWide;
vec4 domeAt(vec3 d,float lod){
 vec2 uv=vec2(atan(d.x,-d.z)*.15915494+.5,sqrt(max(d.y,0.)/length(d)));
 return mix(textureLod(domeA,uv,lod),textureLod(domeB,uv,lod),domeMix);
}
// spread is the half angle of a blurred reflection, in radians.
vec4 domeSoft(vec3 d,float spread){return domeAt(d,max(0.,log2(max(1e-5,spread*domeWide*.25))));}
`
const scatter=`
uniform vec3 lampA,lampB;uniform float powerA,powerB,mist;
const vec3 RAY=vec3(.0058,.0135,.0331),OZ=vec3(.00065,.00188,.000085);
vec3 depths(float h,float mu){ // optical depth from height h (km) to space
 vec3 p=vec3(0.,6360.+h,0.),d=vec3(sqrt(max(0.,1.-mu*mu)),mu,0.);
 float b=dot(p,d),c=dot(p,p)-6460.*6460.,t=-b+sqrt(max(0.,b*b-c)),x=0.;vec2 s=vec2(0.);float o=0.;
 for(int i=0;i<8;i++){
   float a=(float(i)+.5)/8.,w=t*2.*a/8.;x=t*a*a;
   float y=max(0.,length(p+d*x)-6360.);
   s+=vec2(exp(-y/8.),exp(-y/1.2))*w;o+=max(0.,1.-abs(y-25.)/15.)*w;
 }
 float close=smoothstep(-.012,.012,mu+sqrt(max(0.,2.*h/6360.)));
 return RAY*s.x+.0044*(.95+1.6*mist)*s.y+OZ*o+(1.-close)*50.;
}
`
const airFS=scatter+`
out vec4 o;
void main(){
 vec2 uv=gl_FragCoord.xy/vec2(256.,128.);
 float a=(uv.x-.5)*6.2831853,y=uv.y*uv.y;vec3 d=vec3(sin(a)*sqrt(1.-y*y),y,-cos(a)*sqrt(1.-y*y));
 float b=6360.2*d.y,t=-b+sqrt(b*b-(6360.2*6360.2-6460.*6460.));
 vec3 sum=vec3(0.),od=vec3(0.);float mist_=.0044*(.95+1.6*mist);
 for(int i=0;i<18;i++){
   float u=(float(i)+.5)/18.,w=t*2.*u/18.,x=t*u*u;
   vec3 p=vec3(0.,6360.2,0.)+d*x;float r=length(p),h=max(0.,r-6360.);
   float rr=exp(-h/8.),mm=exp(-h/1.2);
   vec3 ext=(RAY*rr+mist_*mm*1.1+OZ*max(0.,1.-abs(h-25.)/15.))*w;
   vec3 mid=od+ext*.5;od+=ext;
   for(int j=0;j<2;j++){
     vec3 L=j==0?lampA:lampB;float P=j==0?powerA:powerB;
     if(P<1e-5)continue;
     float c=dot(d,L),g=.78;
     float pr=.0597*(1.+c*c),pm=.0796*(1.-g*g)*pow(1.+g*g-2.*g*c,-1.5)*.85+.012;
     vec3 T=exp(-mid-depths(h,dot(p,L)/r));
     // Light that has bounced more than once: softer, from every side.
     vec3 more=exp(-(mid+depths(h,max(.02,dot(p,L)/r+.12))*.45))*.055*smoothstep(-.14,.12,L.y);
     sum+=P*w*(RAY*rr*(pr*T+more)+mist_*mm*(pm*T+more));
   }
 }
 o=vec4(sum,1.);
}`
// A repeating block of cloud matter, drawn slice by slice on the graphics card.
const matter=`
uniform float slice;out vec4 o;
uint mixer(uvec3 q){uint n=q.x*1597334677u^q.y*3812015801u^q.z*2798796415u;n=(n^(n>>16u))*2246822519u;n=(n^(n>>13u))*3266489917u;return n^(n>>16u);}
vec3 h3(ivec3 c,int m){uint n=mixer(uvec3((c%m+m)%m)+uvec3(m*17));return vec3(uvec3(n,n>>10u,n>>20u)&1023u)/1023.;}
float worley(vec3 p,int m){
 p*=float(m);ivec3 c=ivec3(floor(p));vec3 f=fract(p);float d=9.;
 for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 r=vec3(x,y,z)+h3(c+ivec3(x,y,z),m)-f;d=min(d,dot(r,r));}
 return 1.-sqrt(d);
}
float value(vec3 p,int m){
 p*=float(m);ivec3 c=ivec3(floor(p));vec3 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);float s=0.;
 for(int i=0;i<8;i++){ivec3 q=ivec3(i&1,(i>>1)&1,i>>2);vec3 g=h3(c+q,m)*2.-1.,w=mix(1.-u,u,vec3(q));s+=dot(g,f-vec3(q))*w.x*w.y*w.z;}
 return s;
}
void main(){
 vec3 p=vec3(gl_FragCoord.xy,slice+.5)/128.;
 float perlin=.5+.9*(value(p,4)+.5*value(p,8)+.25*value(p,16)+.12*value(p,32));
 float w1=worley(p,4)*.6+worley(p,8)*.28+worley(p,16)*.12;
 float w2=worley(p,10)*.58+worley(p,20)*.29+worley(p,38)*.13;
 float billow=clamp((perlin-(1.-w1)*.62)/.72,0.,1.);
 o=vec4(billow,w2,clamp(perlin,0.,1.),worley(p,5)*.65+worley(p,11)*.35);
}`
export function heavens(g:Graphics,eco:boolean){
 const {gl}=g,W=eco?1024:2048,H=W/4,STRIPS=128
 const air=g.texture(gl.TEXTURE_2D,gl.RGBA16F,256,128,0),airF=g.frame([[air]])
 gl.bindTexture(gl.TEXTURE_2D,air.id);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT)
 const block=g.texture(gl.TEXTURE_3D,gl.RGBA8,128,128,128,{wrap:gl.REPEAT,mips:true})
 const cook=g.program(cover,matter),scatterP=g.program(cover,airFS),paint=g.program(cover,domeFS(eco))
 const domes=[0,1,2].map(()=>{
   const t=g.texture(gl.TEXTURE_2D,gl.RGBA16F,W,H,0,{mips:true})
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT)
   return {t,f:g.frame([[t]])}
 })
 let order=[0,1,2],strip=-1,fade=1,cooked=false,current:Record<string,any>={}
 function transmission(y:number,mist:number){
   const mu=Math.max(-.05,y),R=6360,b=R*mu,t=-b+Math.sqrt(b*b-(R*R-6460*6460))
   let a=0,m=0,o=0
   for(let i=0;i<24;i++){
     const u=(i+.5)/24,w=t*2*u/24,x=t*u*u,h=Math.sqrt(R*R+x*x+2*R*x*mu)-R
     if(h<-.5)return [0,0,0]
     a+=Math.exp(-Math.max(0,h)/8)*w;m+=Math.exp(-Math.max(0,h)/1.2)*w;o+=Math.max(0,1-Math.abs(h-25)/15)*w
   }
   const k=.0044*(.95+1.6*mist)
   return [[.0058,.00065],[.0135,.00188],[.0331,.000085]].map(([r,z])=>Math.exp(-(r*a+k*m+z*o)))
 }
 const spouts=new Float32Array(4*SPOUTS),moods=new Float32Array(4*SPOUTS)
 const light={sun:[0,1,0],lamp:[0,1,0],color:[1,1,1],zenith:[.1,.2,.4],night:0,direct:1}
 function aim(s:Air){
   const rad=Math.PI/180,el=s.sun*rad,az=s.azimuth*rad
   const sun=[Math.cos(el)*Math.sin(az),Math.sin(el),-Math.cos(el)*Math.cos(az)]
   // After dusk the moon takes over, high enough to leave a path on the water.
   const me=Math.max(.17,Math.min(.62,-el*.85)),moon=[Math.cos(me)*Math.sin(az),Math.sin(me),-Math.cos(me)*Math.cos(az)]
   const sm=(a:number,b:number,x:number)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
   const night=sm(-4,-12,s.sun),day=s.sun>-5,powerA=20,powerB=.34*night
   const T=transmission(day?sun[1]:moon[1],s.mist),P=day?powerA*sm(-2.2,.6,s.sun):powerB
   light.sun=sun;light.lamp=day?sun:moon;light.night=night;light.color=T.map((v,i)=>v*P*(day?1:[.66,.85,1.2][i]))
   // Clouds sit above the horizon, so they still catch the sun shortly after sunset.
   const up=transmission(day?sun[1]+.02:moon[1],s.mist*.5).map((v,i)=>v*(day?powerA*sm(-5,-.5,s.sun):powerB)*(day?1:[.66,.85,1.2][i]))
   const b=Math.max(0,sun[1]),blue=day||night<1?20*(.0105*Math.sqrt(b+.004)+.0016*sm(-9,3,s.sun)):0
   light.zenith=[.5*blue+.0016*powerB+.0008*night,.95*blue+.0034*powerB+.0011*night,1.75*blue+.0068*powerB+.0021*night]
   light.direct=Math.exp(-5.2*Math.max(0,s.cover-.25)**1.25)
   current={lampA:sun,lampB:moon,powerA:s.sun>-19?powerA:0,powerB,mist:s.mist,lamp:light.lamp[1]<.02?[light.lamp[0],.02,light.lamp[2]]:light.lamp,lampColor:up,
     zenith:light.zenith,cover:s.cover,towers:s.towers,cirrus:s.cirrus,aurora:s.aurora,dim:night,size:[W,H],air,matter:block,
     base:1.08-.46*sm(.6,.95,s.cover)*(.35+.65*s.towers)*(1-.62*Math.min(1,(s as any).spouts||0)),curtain:s.rain*sm(.3,.7,s.towers)*1.2,direct:light.direct,spout:spouts,mood:moods,pace:0,gust:0,hurry:false,still:false,count:spouts[10]>.01?3:spouts[6]>.01?2:spouts[2]>.01?1:0}
   return light
 }
 function start(){
   if(!cooked){for(let i=0;i<128;i++)g.pass(cook,g.frame([[block,i]]),128,128,{slice:i});g.mips(block);cooked=true}
   g.pass(scatterP,airF,256,128,current)
 }
 // Average brightness of the finished dome, read back without waiting for the card.
 const tiny=g.texture(gl.TEXTURE_2D,gl.RGBA32F,1,1,0,{filter:gl.NEAREST}),tinyF=g.frame([[tiny]])
 const meter=g.program(cover,'uniform sampler2D a;out vec4 o;void main(){vec3 s=vec3(0.);float w=0.;for(int i=0;i<8;i++){float v=(float(i)+.5)/8.;vec3 c=vec3(0.);for(int j=0;j<8;j++)c+=textureLod(a,vec2((float(j)+.5)/8.,v),7.).rgb;s+=c/8.*v;w+=v;}o=vec4(s/w,1.);}')
 const mail=gl.createBuffer()!;gl.bindBuffer(gl.PIXEL_PACK_BUFFER,mail);gl.bufferData(gl.PIXEL_PACK_BUFFER,16,gl.STREAM_READ);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)
 let sync:WebGLSync|null=null,level=-1,aimed=-1
 const reading=new Float32Array(4),lum=()=>.2126*reading[0]+.7152*reading[1]+.0722*reading[2]
 function measure(dome:Tex,wait:boolean){
   if(sync&&!wait)return
   g.pass(meter,tinyF,1,1,{a:dome})
   if(wait){gl.readPixels(0,0,1,1,gl.RGBA,gl.FLOAT,reading);aimed=level=lum();return}
   gl.bindBuffer(gl.PIXEL_PACK_BUFFER,mail);gl.readPixels(0,0,1,1,gl.RGBA,gl.FLOAT,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)
   sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
 }
 function collect(dt:number,pace:number){
   if(sync&&gl.clientWaitSync(sync,0,0)!==gl.TIMEOUT_EXPIRED){
     gl.bindBuffer(gl.PIXEL_PACK_BUFFER,mail);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,reading);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)
     gl.deleteSync(sync);sync=null;aimed=lum()
   }
   level+=(aimed-level)*(1-Math.exp(-pace*dt))
 }
 let held:Record<string,any>={},ready=false
 function strips(n:number){
   n=Math.min(n,STRIPS-strip)
   gl.enable(gl.SCISSOR_TEST)
   gl.scissor(strip*W/STRIPS,0,n*W/STRIPS,H)
   g.pass(paint,domes[order[2]].f,W,H,held)
   gl.disable(gl.SCISSOR_TEST)
   strip+=n
   if(strip>=STRIPS){g.mips(domes[order[2]].t);measure(domes[order[2]].t,false);ready=true;strip=-1}
 }
 function turn(){order=[order[1],order[2],order[0]];ready=false;fade=0}
 return {light,aim,measure,rest:false,spouts,moods,get current(){return current},get level(){return level},
   get uniforms(){return {domeA:domes[order[0]].t,domeB:domes[order[1]].t,domeMix:Math.min(1,fade),domeWide:W}},
   matter:block,
   // A first small stroke, so that the driver finishes its own work before the show.
   warm(){start();held={...current,time:0,clock:0,wind:[.01,.006]};strip=0;strips(1);strip=-1},
   // Paint the whole dome at once: first frame, a new preset without motion, or a test.
   now(time:number,clock:number,wind:number[]){
     start();held={...current,time,clock,wind}
     for(let i=0;i<2;i++){strip=0;strips(STRIPS);turn()}
     fade=1;if(sync){gl.deleteSync(sync);sync=null}
     measure(domes[order[1]].t,true)
   },
   run(time:number,clock:number,dt:number,wind:number[],rush:boolean){
     // One dome per period. The next is painted while the last two still blend.
     const T=rush?.7:3.6
     if(this.rest){collect(dt,rush?3.6:1.1);return}
     // The eye adapts quickly while the weather is changing.
     fade+=dt/T;collect(dt,rush?3.6:1.1)
     if(fade>=1&&ready){const over=Math.min(.2,fade-1);turn();fade=over}
     if(strip<0&&!ready){start();held={...current,spout:spouts.slice(),mood:moods.slice(),time:time+T*(2-Math.min(1,fade)),clock:clock+T*(2-Math.min(1,fade)),wind};strip=0}
     if(strip>=0)strips(Math.max(1,Math.ceil(STRIPS*dt/(T*.85))))
   }}
}
export type Heavens=ReturnType<typeof heavens>
