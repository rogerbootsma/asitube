// A window onto one cloud. The cloud stands still in its own space; the window
// only looks at it, from exactly where you are. Colour, what shines through,
// and depth are kept, so the view can be used again while you hardly move.
import {seedHead,remembered,relief} from './seeds'
export const lit=`
uniform sampler3D raw;
uniform vec3 lamp,sunLow,sunHigh,skyUp,skyDown;uniform vec4 others[4];
`+seedHead+remembered+relief+`
// Clouds that stand between this one and the sun, up to four: place, seed + 1.
float sunLeft(vec3 p){float od=0.;for(int k=0;k<4;k++){if(others[k].w<.5)break;// Light finds its way around a cloud that is far away.
 od+=inTheWay(p-others[k].xyz,lamp,int(others[k].w)-1)*exp(-length(others[k].xyz)/7.);}return mix(.16,1.,exp(-od*4.5));}
float lobe(float c,float g){return (1.-g*g)*pow(1.+g*g-2.*g*c,-1.5);}
const float THICK=52.; // extinction per km in the thick of it
// ro: where the ray starts, km in the cloud's own frame. Returns light and what
// still shines through; far is the distance of what is seen.
vec4 lookAt(vec3 ro,vec3 d,int row,Seed s,float from,float to,float foot0,float dice,int steps,out float far){
 float mu=dot(d,lamp),T=1.,t=from,sumW=0.,where_=0.;vec3 sum=vec3(0.);
 float p0=.76*lobe(mu,.74)+.30*lobe(mu,-.30)+.16*lobe(mu,.93),p1=.62*lobe(mu,.42)+.38*lobe(mu,-.12);
 float scale=clamp(s.R,.45,1.3),last=from,nook=1.,sunned=1.;int seen=0;bool inside=false;vec3 outward=normalize(lamp-d+vec3(0.,.6,0.));t+=dice*.03;
 for(int i=0;i<steps;i++){
   if(t>=to||T<.02)break;
   vec3 p=ro+d*t;float foot=foot0*t;Bit b=bitAt(p,row,s,foot,2);
   if(b.rho<.002){last=t;inside=false;t+=max(.012+foot,-b.d*.62);continue;}
   float jit=fract(dice+float(i)*.7548777),scrap=1.;
   // The first touch is found exactly, and the first look falls anywhere in the
   // first stretch: a fixed step would draw rings on a smooth face.
   if(!inside){inside=true;float lo=last,hi=t;for(int j=0;j<4;j++){float m=.5*(lo+hi);if(bitAt(ro+d*m,row,s,foot,2).rho>.002)hi=m;else lo=m;}
     float leap=jit*mix(.018,.045,b.soft);t=hi+leap;p=ro+d*t;b=bitAt(p,row,s,foot,2);
     // A scrap thinner than that leap: every ray takes a small, even share of
     // it. Hit or miss by chance would leave white grains.
     if(b.rho<.002){t=hi+.0015;p=ro+d*t;b=bitAt(p,row,s,foot,2);if(b.rho<.002){last=t;continue;}scrap=min(1.,leap/.018*.5);}}
   float jit2=fract(jit+.381966),ds=mix(.018,.045,b.soft)*(.6+.8*jit2)*(T<.25?2.:1.)*scrap;
   // Towards the sun: the first stretch is felt out live, for crisp heads.
   // What lies further is remembered.
   float od=0.,at=0.;
   for(int k=0;k<3;k++){
     float l=.026*pow(1.95,float(k))*scale,m=at+l*(.35+.3*jit);at+=l;
     vec3 q=p+lamp*m;if(q.y>s.tall+.6)break;
     od+=(k<2?bitAt(q,row,s,max(foot,.006*float(k+1)),k==0?1:0).rho:smoothstep(-.10,.16,bodyAt(q,row,s).x-.05))*l;
   }
   float o1,o2;vec4 beyond_=blockAt(p+lamp*at,row,s,o1),here_=blockAt(p,row,s,o2);
   od+=o1>.02?0.:(1./max(beyond_.b,.02)-1.)/6.;
   float tau=od*THICK;
   // Light bounces on and on in a cloud: past the first sharp shadow it glows.
   float direct=p0*exp(-tau)+.62*p1*exp(-tau*.34),glow=.40*exp(-tau*.10)+.30*exp(-tau*.022);
   // How open the sky is above and around.
   float open=here_.a;
   float crease=mix(mix(.70,1.06,smoothstep(.40,.80,b.fold)),1.,b.soft*.75);
   // Folds that lie deep in the body get less of everything.
   float deep_=mix(smoothstep(-.12,.26,here_.r/scale),.35,b.soft*.6);
   // Light needs some depth before it has bounced often enough to come back. So a
   // billow is dim where you only graze its edge, and glows where you look in.
   float depth_=1.-exp(-max(0.,b.d)*18.);
   float build=mix(1.,mix(.35,1.34,depth_),(1.-b.soft*.7)*mix(1.,.35,smoothstep(.1,.9,mu)));
   // How free this spot stands: billows close by take light from the folds.
   if(T>.35){float far_=.15*scale;nook=clamp(-bitAt(p+outward*far_,row,s,.012,1).d/far_,0.,1.);}
   float free_=mix(1.,mix(.60,1.10,nook),1.-b.soft*.6);
   if(seen++%4==0)sunned=sunLeft(p);
   vec3 sun=mix(sunLow,sunHigh,clamp((p.y+.95)/7.,0.,1.))*sunned;
   vec3 c=sun*.0796*(direct*mix(1.,build,.75)*mix(1.,free_,.5)*mix(.80,1.05,crease)*mix(1.06,.86,deep_)+build*free_*glow*mix(1.18,.55,deep_)*mix(.7,1.04,crease))+skyUp*(.58*mix(1.,free_,.6)*open*crease*mix(1.12,.62,deep_)+.10)*mix(.62,1.,smoothstep(.0,.55*scale,p.y))+skyDown*(.08+.16*(1.-smoothstep(0.,.8,p.y)));
   float a=1.-exp(-b.rho*THICK*ds),w=T*a;
   sum+=w*c;where_+=w*t;sumW+=w;T*=1.-a;t+=ds;
 }
 T=max(0.,(T-.02)/.98);far=sumW>1e-3?where_/sumW:0.;
 return vec4(sum,T);
}`
// The window stands at mid (km, cloud's frame), faces away and is half_
// wide to each side. The rays start at the eye, so what it shows is exact.
export const windowF=lit+`
layout(location=0) out vec4 o;layout(location=1) out vec4 f;
uniform vec3 eye,mid,side,upward,away;uniform vec2 corner,card,pick;uniform float half_,spin,stride_;uniform int row,steps;
void main(){
 // With stride 2 only one pixel of every four is looked at: pick says which.
 vec2 q=(floor(gl_FragCoord.xy-corner)*stride_+pick+.5)/card*2.-1.;Seed s=seedOf(row);
 vec3 to=mid+(side*q.x+upward*q.y)*half_-eye;float L=length(to);vec3 d=to/L;
 // Only where this cloud can be.
 float b=dot(mid-eye,d),r=half_*1.45,c=b*b-dot(mid-eye,mid-eye)+r*r;
 if(c<=0.){o=vec4(0.,0.,0.,1.);f=vec4(0.);return;}
 c=sqrt(c);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+spin),far;
 o=lookAt(eye,d,row,s,max(0.,b-c),b+c,2.*half_/card.x/L,j,steps,far);
 float rim=(1.-smoothstep(.93,1.,abs(q.x)))*(1.-smoothstep(.95,1.,abs(q.y)));o=mix(vec4(0.,0.,0.,1.),o,rim);
 f=vec4(o.a>.985?0.:dot(eye+d*far-mid,away),0.,0.,1.);
}`
import {cover,type Graphics} from './gl'
import {look} from './march'
import {sow,WIDTH,blockF,BLOCK_,TILES,type Seedling} from './seeds'
// Shows a window from where you are now, while it was filled from where you
// were. Each pixel knows its depth, so it is put back in space and seen anew.
// Exact when you have not moved, and right for the first degrees after that.
const spriteV=`
layout(location=0) in vec4 mid;   // the window's middle, from the eye, km · half its size
layout(location=1) in vec4 was;   // where the eye was when it was filled, from the middle · fade
layout(location=2) in vec4 slot;  // its place in the atlas: x, y, size · unused
layout(location=3) in vec4 tone;  // from the light it was filled in to the light of now
uniform mat3 aim;uniform vec4 lens;
out vec3 ray;flat out vec3 tint;flat out float lift;flat out vec4 m;flat out vec4 w;flat out vec4 s;
void main(){
 vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;m=mid;w=was;s=slot;tint=tone.rgb;lift=tone.w;
 vec3 d=normalize(mid.xyz),right=normalize(vec3(-d.z,0.,d.x)),up=cross(right,d);
 ray=mid.xyz+(right*q.x+up*q.y)*mid.w*1.02;vec3 v=ray*aim;
 // Corners behind you are left to the card to cut off.
 gl_Position=vec4((v.xy+lens.zw*v.z)/lens.xy,0.,-v.z);
}`
const spriteF=look+seedHead+remembered+`
in vec3 ray;flat in vec3 tint;flat in float lift;flat in vec4 m;flat in vec4 w;flat in vec4 s;out vec4 o;
uniform sampler2D card,deep;uniform vec2 atlas;uniform float gain;
void main(){
 vec3 d=normalize(ray),e1=-m.xyz,e0=w.xyz;if(behindWall(d))discard;
 vec3 away=normalize(-e0),side=normalize(vec3(-away.z,0.,away.x)),up=cross(side,away),rise=vec3(0.,lift,0.);
 // Where this ray meets what the window saw.
 float da=dot(d,away),D=length(e0),z=0.;vec2 q=vec2(0.);vec3 p;
 // Most of a window is empty air: one look at a small copy tells.
 {vec3 r=e1+d*(-dot(e1,away))/max(da,.15)-rise-e0;q=vec2(dot(r,side),dot(r,up))*D/max(dot(r,away),.1)/-s.w;
  if(textureLod(card,(s.xy+(clamp(q,-.93,.93)*.5+.5)*s.z)/atlas,3.).a>.9985)discard;}
 for(int i=0;i<6;i++){
   p=e1+d*(z-dot(e1,away))/max(da,.15);
   vec3 r=p-rise-e0;q=vec2(dot(r,side),dot(r,up))*D/max(dot(r,away),.1)/-s.w;
   float g=textureLod(deep,(s.xy+(clamp(q,-.985,.985)*.5+.5)*s.z)/atlas,0.).r;z=mix(z,g,i<4?1.:.5);
 }
 if(max(abs(q.x),abs(q.y))>.99)discard;
 vec2 uv=(s.xy+(q*.5+.5)*s.z)/atlas;vec4 v;
 // Smaller on screen than it was made: read a smaller copy.
 v=textureLod(card,uv,clamp(log2(pixel*length(m.xyz)/(2.*-s.w/s.z)),0.,2.5));
 if(v.a>.996)discard;v=vec4(v.rgb*v.rgb*4./gain*tint,v.a);
 float path=length(ray);vec3 r=ray/path;float h1=eye.y+ray.y+path*path/12742.;
 vec2 f0=exp(-max(0.,eye.y)*vec2(.125,.8333)),f1=exp(-max(0.,h1)*vec2(.125,.8333));
 vec2 mean=abs(h1-eye.y)<.05?f0:(f0-f1)/(vec2(.125,.8333)*(h1-eye.y));
 vec3 keep=exp(-(vec3(.0058,.0135,.0331)*mean.x+.0048*(.6+1.6*mist)*mean.y+.0016*mist)*path);
 vec3 haze=mix(airAt(normalize(vec3(r.x,max(r.y,.012),r.z))),airAt(vec3(r.x,.06,r.z)),.35);
 vec3 c=v.rgb*keep+(1.-v.a)*haze*(1.-keep);vec4 b=beamTo(r,path);
 o=vec4((c*b.a+(1.-v.a)*b.rgb)*w.w,mix(1.,v.a,w.w));
}`
// The map of light: how much cloud lies in the way of the sun, seen from the
// sun, and from where to where. The same, seen from right above, tells what
// stands over a place. right, upward and lamp are its axes.
const mapV=`layout(location=0) in vec4 spot;layout(location=1) in vec4 one;uniform vec2 half_;out vec2 q;flat out vec4 c;
void main(){q=spot.xy+(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*spot.w;c=one;gl_Position=vec4(q/half_,0.,1.);}`
const mapF=seedHead+remembered+`in vec2 q;flat in vec4 c;out vec4 o;uniform sampler3D raw;uniform vec3 right,upward,lamp;
void main(){
 int row=int(c.w);Seed s=seedOf(row);vec3 p=right*q.x+upward*q.y-c.xyz,b=boxOf(s),v=1./(lamp+vec3(1e-5)),t0=(vec3(-b.x,b.y,-b.x)-p)*v,t1=(vec3(b.x,b.z,b.x)-p)*v,l=min(t0,t1),h=max(t0,t1);
 float near=max(l.x,max(l.y,l.z)),far=min(h.x,min(h.y,h.z)),ds=(far-near)/16.,od=0.,from=1e3,to=0.;if(far<=near)discard;
 for(int i=0;i<16;i++){float t=near+(float(i)+.5)*ds,k;vec3 x=p+lamp*t;vec4 m=blockAt(x,row,s,k);// The same kind of relief as the cloud itself, so its shadow is as ragged.
   vec4 n=textureLod(raw,(x+s.shift)/(1.25*clamp(s.R,.45,1.3)),1.),n2=textureLod(raw,(x+s.shift)/.41,1.);
   float e=(n.b-.52)*.46+(n2.b-.52)*.22;float a=smoothstep(-.02,.10,m.r-k-.045+e*mix(1.15,.62,smoothstep(.15,.6,m.g)))*smoothstep(-.02,.10,x.y)*mix(.25,1.,smoothstep(.15,.6,m.g));od+=a*ds;if(a>.15){from=min(from,t);to=t;}}
 if(od<.003||from>999.)discard;o=vec4(od,od*(from-ds),od*(to+ds),1.);
}`
const copyF=`uniform sampler2D card,deep;uniform vec2 from;layout(location=0) out vec4 o;layout(location=1) out vec4 f;
void main(){ivec2 p=ivec2(gl_FragCoord.xy+from);o=texelFetch(card,p,0);f=vec4(texelFetch(deep,p,0).r,0.,0.,1.);}`
// Puts a new look in the atlas. What the last look saw is moved to the new place
// of the eye and kept for a part, so a window never jumps when it is refreshed.
const lessF=`uniform sampler2D card;out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy)*2;o=.25*(texelFetch(card,p,0)+texelFetch(card,p+ivec2(1,0),0)+texelFetch(card,p+ivec2(0,1),0)+texelFetch(card,p+ivec2(1,1),0));}`
const packF=`uniform sampler2D a,b,oldC,oldD;uniform vec2 corner,was_,pick;uniform float gain,mine,rest_,size,room,made,stride_,lift;uniform vec3 e0,e1,side1,up1;uniform float half1;
layout(location=0) out vec4 o;layout(location=1) out vec4 f;
vec4 code(vec4 v){return vec4(sqrt(clamp(v.rgb*gain*.25,0.,1.)),v.a);}
void main(){
 vec2 at=gl_FragCoord.xy-corner;ivec2 p=ivec2(at*made);bool own=true;vec4 lo,hi;
 if(stride_<1.5){o=code(texelFetch(a,p,0));f=vec4(texelFetch(b,p,0).r,0.,0.,1.);if(rest_<=0.)return;lo=vec4(0.);hi=vec4(1.);}
 else{
   // One pixel in four is new. The others come from before, held within what
   // the new ones around them saw, so nothing old can linger.
   vec2 u=(floor(at)-pick)*.5;ivec2 i=ivec2(floor(u)),top=ivec2(size*.5)-1;vec2 w=u-vec2(i);own=w.x<.25&&w.y<.25;
   o=vec4(0.);lo=vec4(1e3);hi=vec4(-1e3);float z=0.,n=0.;
   for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){
     ivec2 k=clamp(i+ivec2(x,y),ivec2(0),top);vec4 v=code(texelFetch(a,k,0));float l=max(0.,1.-abs(float(x)-w.x))*max(0.,1.-abs(float(y)-w.y)),d=texelFetch(b,k,0).r;
     lo=min(lo,v);hi=max(hi,v);o+=v*l;if(v.a<=.985){z+=d*l;n+=l;}
   }
   f=vec4(n>0.?z/n:0.,0.,0.,1.);
 }
 vec2 n=at/size*2.-1.;vec3 d=normalize((side1*n.x+up1*n.y)*half1-e1),away=normalize(-e0),side=normalize(vec3(-away.z,0.,away.x)),up=cross(side,away),rise=vec3(0.,lift,0.);
 float da=max(dot(d,away),.15),D=length(e0),z=f.r;vec2 q=vec2(0.);
 for(int i=0;i<4;i++){
   vec3 r=e1+d*(z-dot(e1,away))/da-rise-e0;q=vec2(dot(r,side),dot(r,up))*D/max(dot(r,away),.1)/was_.y;
   z=mix(z,textureLod(oldD,(clamp(q,-.985,.985)*.5+.5)*was_.x/room,0.).r,i<2?1.:.5);
 }
 float k=(own?mine:rest_)*(1.-smoothstep(.90,.97,max(abs(q.x),abs(q.y))));if(k<=0.)return;
 vec4 v=textureLod(oldC,(q*.5+.5)*was_.x/room,0.),slack=(hi-lo)*.12+.012;
 o=mix(o,clamp(v,lo-slack,hi+slack),k);
}`
export type Pattern={chance:number,apart:number,rows?:number,along?:number,small?:number,big?:number}
const SEEDS=TILES[0]*TILES[1]*TILES[2]
export function herd(g:Graphics,raw:any,plan:{sizes:number[],counts:number[],rays:number,steps:number}){
 const {gl}=g,[B,H]=BLOCK_
 const winP=g.program(cover,windowF,'window'),blockP=g.program(cover,blockF,'block'),sprite=g.program(spriteV,spriteF,'sprite'),pack=g.program(cover,packF,'pack'),copy=g.program(cover,copyF,'copy'),mapP=g.program(mapV,mapF,'light map'),less=g.program(cover,lessF,'less')
 // The atlas: shelves of windows, big ones for near clouds, small ones for far.
 const wideA=4096,shelves=plan.sizes.map((s,i)=>Math.ceil(plan.counts[i]*s/wideA)*s),highA=shelves.reduce((a,b)=>a+b,0)
 const card=g.texture(gl.TEXTURE_2D,gl.RGBA8,wideA,highA,0,{mips:true}),deep=g.texture(gl.TEXTURE_2D,gl.R16F,wideA,highA),atlas=g.frame([[card],[deep]]),small=[1,2,3].map(k=>g.frame([[card,0,k]]))
 const levels=(a:number,b:number)=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,card.id);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_BASE_LEVEL,a);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,b)}
 levels(0,3)
 const big=plan.sizes[0],a=g.texture(gl.TEXTURE_2D,gl.RGBA16F,big,big,0,{filter:gl.NEAREST}),b=g.texture(gl.TEXTURE_2D,gl.R16F,big,big,0,{filter:gl.NEAREST}),bench=g.frame([[a],[b]])
 const la=g.texture(gl.TEXTURE_2D,gl.RGBA16F,big,big,0,{filter:gl.NEAREST}),lb=g.texture(gl.TEXTURE_2D,gl.R16F,big,big,0,{filter:gl.NEAREST}),large=g.frame([[la],[lb]])
 const oldC=g.texture(gl.TEXTURE_2D,gl.RGBA8,big,big),oldD=g.texture(gl.TEXTURE_2D,gl.R16F,big,big),spare=g.frame([[oldC],[oldD]])
 const seedsT=g.texture(gl.TEXTURE_2D,gl.RGBA32F,WIDTH,SEEDS,0,{filter:gl.NEAREST}),blocks=g.texture(gl.TEXTURE_3D,gl.RGBA16F,B*TILES[0],B*TILES[1],H*TILES[2])
 const plants:Seedling[]=[],fresh:number[]=[],known:boolean[]=[];let planted='',stamp=0,frame=0,gain=1,lamp=[0,1,0],tone=[1,1,1]
 type Pane={key:string,x:number,y:number,size:number,level:number,was:number[],seed:number,stamp:number,used:number,spin:number,looks:number,half:number,tone:number[],churn:number,turn:number,fresh:number}
 const panes:Pane[][]=[];{let y=0;plan.sizes.forEach((s,i)=>{const list:Pane[]=[],per=Math.floor(wideA/s);for(let k=0;k<plan.counts[i];k++)list.push({key:'',x:(k%per)*s,y:y+Math.floor(k/per)*s,size:s,level:i,was:[0,0,0],seed:-1,stamp:-1,used:0,spin:0,looks:0,half:1,tone:[1,1,1],churn:0,turn:0,fresh:0});panes.push(list);y+=shelves[i]})}
 const home=new Map<string,Pane>()
 const vao=gl.createVertexArray()!,buf=gl.createBuffer()!,MOST=1600,store=new Float32Array(16*MOST)
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,store.byteLength,gl.DYNAMIC_DRAW)
 for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(i,1)}
 gl.bindVertexArray(null)
 const random=(x:number,z:number,k:number)=>{let n=Math.imul(x,1597334677)^Math.imul(z,1812015801)^Math.imul(k+7,1798796415);n=Math.imul(n^n>>>16,1246822519);n=Math.imul(n^n>>>13,1266489917);return ((n^n>>>16)>>>0)/4294967296}
 function remember(row:number){
   const x=row%TILES[0]*B,y=Math.floor(row/TILES[0])%TILES[1]*B,z=Math.floor(row/TILES[0]/TILES[1])*H
   gl.enable(gl.SCISSOR_TEST);gl.scissor(x,y,B,B)
   for(let i=0;i<H;i++){const f=g.frame([[blocks,z+i]]);g.pass(blockP,f,B*TILES[0],B*TILES[1],{seeds:seedsT,lamp,row,layer:i,corner:[x,y]});g.drop(f)}
   gl.disable(gl.SCISSOR_TEST);fresh[row]=stamp;known[row]=true
 }
 // Looks count quarters: 24 of them see every pixel six times.
 const LOOKS=24,MOVING=12,AROUND=40,LIFT=.55,PICK=[[0,0],[1,1],[1,0],[0,1]]
 let churn=0

 type One={key:string,mid:number[],r:number,seed:number,half:number,fade:number,px:number,pane?:Pane,shown:boolean}
 let latest:One[]=[],debt=0,slow:Work|undefined,stood='',standing:{x:number,z:number,k:number,u:number,v:number,key:string}[]=[]
 type Work={key:string,seed:number,again:boolean,s:number,want:number,seat:number[],away:number[],side:number[],up:number[],half:number,spin:number,stamp:number,at:number,shown:boolean,others:Float32Array,across:number,churn:number,pick:number[],far:boolean}
 const between=new Map<string,{rows:number[],list:Float32Array}>()
 const stats={total:0,windows:0,filled:0,rays:0,blocks:0}
 return {stats,card,
   // How far the air inside the clouds has risen by now, km.
   set churn(v:number){churn=v},
   // New light: every window and block is out of date, and is redone bit by bit.
   stale(to:number[],brightness:number,color:number[]){lamp=to;gain=brightness;tone=color.map(v=>Math.max(1e-6,v*brightness));stamp++;between.clear();for(const s of panes)for(const p of s)p.stamp=-1;fresh.fill(-1)},
   draw(target:WebGLFramebuffer,w:number,h:number,values:Record<string,any>,eye:number[],aim:number[],lens:number[],from:number,to:number,p:Pattern,seed:number,hurry=1){
     frame++;stats.filled=stats.rays=stats.blocks=0
     const name=seed+'/'+(p.small??0)+'/'+(p.big??1)
     if(planted!==name){planted=name;home.clear();between.clear();slow=undefined;for(const s of panes)for(const q of s)q.key='',q.stamp=-1
       for(let i=0;i<SEEDS;i++){const t=(i+.5)/SEEDS;plants[i]=sow(seed*1000+i,(p.small??0)+((p.big??1)-(p.small??0))*Math.pow(t,2.5));fresh[i]=-1;known[i]=false;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,seedsT.id);gl.texSubImage2D(gl.TEXTURE_2D,0,0,i,WIDTH,1,gl.RGBA,gl.FLOAT,plants[i].data)}}
     const yaw=Math.atan2(-aim[6],aim[8]),wideHalf=Math.atan(lens[0]+Math.abs(lens[2]))+.05,pixel=2*lens[1]/h,WRAP=512,mod=(v:number)=>((v%WRAP)+WRAP)%WRAP
     const list:One[]=[],n=Math.ceil(to/p.apart),wide=p.along??p.apart,nx=Math.ceil(to/wide),cx=Math.floor(eye[0]/wide),cz=Math.floor(eye[2]/p.apart);latest=list
     // Where clouds stand is worked out again only after a kilometre or so.
     const spot=name+'/'+Math.floor(cx/2)+'/'+Math.floor(cz/2)
     if(spot!==stood){stood=spot;standing=[];for(let i=-nx-2;i<=nx+2;i++)for(let j=-n-2;j<=n+2;j++){const it=cell(cx+i,cz+j,p,mod);if(it)standing.push({...it,key:it.u+','+it.v})}}
     for(const it of standing){
       const {k}=it,px=it.x-eye[0],pz=it.z-eye[2],r=Math.hypot(px,pz)
       if(r<from||r>to)continue
       const plant=plants[k],y=.95+plant.tall*.5-eye[1]-r*r/12742,az=Math.atan2(px,-pz),off=Math.abs(Math.atan2(Math.sin(az-yaw),Math.cos(az-yaw)))
       // A little beyond the edges too, so turning finds its clouds ready. The
       // near ones are kept all around, small, for reflections and quick turns.
       const shown=off<wideHalf+plant.half/r;const ready=off<wideHalf+.45+plant.half/r;if(!ready&&r>AROUND)continue
       const far=Math.hypot(r,y),size=2*plant.half/far/pixel;if(size<4||far<plant.half*1.05)continue
       // From close by the near side of a cloud reaches further out.
       // Looking down on it, its corners show, so the window grows to the whole ball.
       const steep=Math.min(1,Math.abs(y)/far*2.2),near=plant.half+(plant.ball-plant.half)*steep,half=Math.max(near,near*far/Math.sqrt(Math.max(far*far*.09,far*far-near*near)))
       list.push({key:it.key,mid:[px,y,pz],r,seed:k,half,fade:Math.min(1,from>.7?(r-from)/(from*.22):(far/plant.half-1.05)/.10)*Math.min(1,(to-r)/8),px:ready?size:Math.min(size*.3,150),shown})
     }
     // Which clouds need a new look: moved past the limit, too small a window, or
     // out of date. The worst come first, within what one frame may cost.
     const jobs:{o:One,need:number,again?:boolean}[]=[]
     // The size a cloud should get: what it needs, or else the largest there is
     // room for. One that has a window only moves up when a bigger one is free.
     const idle=panes.map(list=>list.reduce((m,c)=>Math.min(m,c.used),1e9))
     const size_=(o:One,q?:Pane)=>{const ideal=plan.sizes.findIndex((s,i)=>i===plan.sizes.length-1||o.px>plan.sizes[i+1]*1.15);if(!q||q.level<=ideal)return q&&q.level<ideal&&o.px>plan.sizes[ideal]*.8?q.level:ideal
       for(let l=ideal;l<q.level;l++)if(idle[l]<(o.shown?frame-1:frame-1.5))return l
       return q.level}
     for(const o of list){
       const q=home.get(o.key),want=size_(o,q)
       if(q){q.used=o.shown?frame:frame-.5;o.pane=q}
       const D=Math.hypot(...o.mid)
       if(!q||q.stamp!==stamp){jobs.push({o,need:(q?6+o.px*.5:12+o.px)*(o.shown?1:.03)});continue}
       const c=-(o.mid[0]*q.was[0]+o.mid[1]*q.was[1]+o.mid[2]*q.was[2])/D/Math.hypot(...q.was),turned=Math.acos(Math.min(1,c))
       // What depth cannot put right grows with the angle and the size on screen.
       const wrong=turned*o.px*.12+(q.level>want?4*(o.px/q.size-1):0)+Math.abs(Math.log(D/Math.hypot(...q.was)))*o.px*.05+Math.abs(churn-q.churn)/(D*pixel)*.30
       if(wrong>.5)jobs.push({o,need:wrong*2.5*(o.shown?1:.03)})
       // All is well: look again with other dice and average, so the grain goes.
       else if(o.shown&&q.looks<(frame-q.fresh<90?MOVING:LOOKS))jobs.push({o,need:(o.px/300+.5)/(4+q.looks)*2,again:true})
     }
     jobs.sort((x,y)=>y.need-x.need)
     // What went over the budget is saved in the next frames.
     debt=hurry>1?0:Math.max(0,debt-plan.rays);let rays=hurry>1?plan.rays*hurry:plan.rays-debt
     const spend=(n:number)=>{rays-=n;stats.rays+=n;stats.total+=n}
     // A big window takes several frames, a band at a time, out of sight.
     if(slow&&(slow.stamp!==stamp||!home.has(slow.key)||hurry>1))slow=undefined
     if(slow&&rays>0){const n=Math.min(slow.across-slow.at,Math.max(8,Math.ceil(rays/slow.across)));look(slow,large,slow.at,n,values);slow.at+=n;spend(n*slow.across);if(slow.at>=slow.across){keep(slow,la,lb);slow=undefined}}
     for(const {o,again,need} of jobs){
       if(rays<=0)break
       if(slow?.key===o.key)continue
       // The rush is for clouds that have nothing to show, not for polishing.
       if(again&&hurry>1&&stats.rays>plan.rays)break
       const want=size_(o,o.pane),ready=o.pane?.stamp===stamp,quarter=!!again||!!ready&&o.pane!.level===want&&need<14,s=again?o.pane!.size:plan.sizes[want],across=quarter?s/2:s
       if(slow&&ready&&across*across>plan.rays)continue
       // No place for it: every window is busy with something you can see.
       if(!again&&!o.pane&&!place_(want,o.shown))continue
       let shaded=between.get(o.key);if(!shaded){shaded=before(o,eye,lamp,p,mod);between.set(o.key,shaded)}
       for(const k of [o.seed,...shaded.rows])if(fresh[k]!==stamp&&rays>0){remember(k);stats.blocks++;rays-=30000}
       if([o.seed,...shaded.rows].some(k=>fresh[k]!==stamp))break
       const seat=again?o.pane!.was.map(v=>-v):o.mid,away=seat.map(v=>v/Math.hypot(...seat)),l=Math.hypot(away[0],away[2]),side=[-away[2]/l,0,away[0]/l],up=[side[1]*away[2]-side[2]*away[1],side[2]*away[0]-side[0]*away[2],side[0]*away[1]-side[1]*away[0]]
       const job:Work={key:o.key,seed:o.seed,again:!!again,s,want,seat,away,side,up,half:again?o.pane!.half:o.half,spin:((o.pane?.spin??0)+.618)%1,stamp,at:0,shown:o.shown,others:shaded.list,across,churn,pick:PICK[(o.pane?.turn??0)%4],far:need>=14}
       if(hurry===1&&ready&&across*across>plan.rays){slow=job;const n=Math.min(across,Math.max(8,Math.ceil(rays/across)));look(job,large,0,n,values);job.at=n;spend(n*across);if(n>=across){keep(job,la,lb);slow=undefined};continue}
       look(job,bench,0,across,values);keep(job,a,b);spend(across*across)
     }
     if(hurry===1&&rays<0)debt=-rays+0
     for(const o of list)o.pane=home.get(o.key)
     paint(target,0,0,w,h,values,eye,aim,lens,o=>o.shown)
   },
   // Makes sure that every seed is remembered, a few at a time. True when done.
   prepare(some:number){for(let i=0;i<SEEDS;i++)if(!known[i]){if(some--<=0)return false;remember(i)}return plants.length>0},
   // Draws the map of light, or a band of it. m: its middle and axes, km.
   cast(to:WebGLFramebuffer,size:number,band:[number,number],m:{at:number[],right:number[],up:number[],lamp:number[],half:number[]}){
     let n=0;for(const it of standing){const plant=plants[it.k],c=[it.x-m.at[0],.95-m.at[1],it.z-m.at[2]],t=plant.tall*.5,dot=(a:number[])=>a[0]*c[0]+a[1]*(c[1]+t)+a[2]*c[2],u=dot(m.right),v=dot(m.up),r=plant.half*1.08
       if(n>=MOST||Math.abs(u)>m.half[0]+r||Math.abs(v)>m.half[1]+r)continue
       store.set([u,v,0,r,...c,it.k+.1],n++*16)}
     gl.bindFramebuffer(gl.FRAMEBUFFER,to);gl.viewport(0,0,size,size);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,band[0],size,band[1]);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
     if(n){gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,store,0,n*16);gl.bindVertexArray(vao);mapP.use({raw,seeds:seedsT,blocks,right:m.right,upward:m.up,lamp:m.lamp,half_:m.half});gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
     gl.disable(gl.SCISSOR_TEST)},
   // The same windows for another eye in the same place: a mirror, a sphere.
   paint,
   // How much of the sun reaches the eye past all these clouds.
   shade(lamp:number[]){let left=1;for(const o of latest){const plant=plants[o.seed],t=o.mid[0]*lamp[0]+o.mid[1]*lamp[1]+o.mid[2]*lamp[2];if(t<0)continue
     const d=Math.hypot((o.mid[0]-lamp[0]*t)/plant.R,(o.mid[1]-lamp[1]*t)/plant.tall*2,(o.mid[2]-lamp[2]*t)/plant.R),k=Math.max(0,Math.min(1,(1-d)/.45));left*=1-.88*k*k*(3-2*k)};return left}
 }
 // What grows in this square of the sky, if anything.
 function cell(x:number,z:number,p:Pattern,mod:(v:number)=>number){
   const u=mod(x),v=mod(z),patch=.5+.28*Math.sin(u*.0859+Math.sin(v*.0491)*2)+.22*Math.sin(v*.1350+u*.0245)
   if(random(u,v,1)>p.chance*patch*2)return
   // Small clouds stand close to each other, big ones are rare.
   const wide=p.along??p.apart,k=Math.floor(random(u,v,4)*SEEDS),plant=plants[k],Z=(z+(p.rows?.5+.2*(random(u,v,3)-.5):.1+.8*random(u,v,3)))*p.apart
   // Nothing tall in the lane of the house.
   if(.95+plant.tall>2.6&&Math.abs(Z-16)<plant.half*.8+1.1)return
   // And nothing so close that you would have to look around its corner.
   if(Math.hypot(Z-16,2.88-plant.tall*.5)<plant.half*1.3)return
   return {u,v,k,x:(x+.1+.8*random(u,v,2))*wide,z:Z}
 }
 // Which clouds stand between this one and the sun. They all drift together, so
 // the answer holds until the sun moves.
 function before(o:One,eye:number[],l:number[],p:Pattern,mod:(v:number)=>number){
   const me=plants[o.seed],X=o.mid[0]+eye[0],Z=o.mid[2]+eye[2],Y=me.tall*.5,flat=Math.hypot(l[0],l[2]),up=Math.max(.03,l[1]),reach=Math.min(26,(4.9-Math.min(Y,1))*flat/up)+1,wide=p.along??p.apart,rim=4.2
   const ex=X+l[0]/Math.max(flat,1e-3)*reach,ez=Z+l[2]/Math.max(flat,1e-3)*reach,found:{hit:number,k:number,at:number[]}[]=[]
   for(let x=Math.floor((Math.min(X,ex)-rim)/wide);x<=(Math.max(X,ex)+rim)/wide;x++)for(let z=Math.floor((Math.min(Z,ez)-rim)/p.apart);z<=(Math.max(Z,ez)+rim)/p.apart;z++){
     const it=cell(x,z,p,mod);if(!it)continue
     const q=plants[it.k],d=[it.x-X,q.tall*.5-Y,it.z-Z],t=d[0]*l[0]+d[1]*l[1]+d[2]*l[2];if(t<.15||Math.hypot(d[0],d[2])<.02)continue
     const side=Math.hypot(d[0]-l[0]*t,d[1]-l[1]*t,d[2]-l[2]*t),hit=me.half+q.half-side;if(hit<.25)continue
     found.push({hit:Math.min(hit,2*Math.min(me.half,q.half))*Math.min(1,q.half/me.half),k:it.k,at:[d[0],0,d[2]]})
   }
   found.sort((a,b)=>b.hit-a.hit);const best=found.slice(0,4),list=new Float32Array(16);best.forEach((f,i)=>list.set([...f.at,f.k+1],i*4))
   return {rows:best.map(f=>f.k),list}
 }
 // The window that was longest out of sight is free. Seen clouds go first.
 function place_(want:number,shown:boolean){for(;want<plan.sizes.length;want++){const free=panes[want].reduce((m,c)=>c.used<m.used?c:m);if(free.used<(shown?frame:frame-.5))return free}}
 function look(j:Work,to:WebGLFramebuffer,y:number,n:number,values:Record<string,any>){
   gl.enable(gl.SCISSOR_TEST);gl.scissor(0,y,j.across,n);const m=[0,plants[j.seed].tall*.5,0]
   g.pass(winP,to,j.across,j.across,{...values,raw,seeds:seedsT,blocks,eye:m.map((v,k)=>v-j.seat[k]),mid:m,side:j.side,upward:j.up,away:j.away,others:j.others,corner:[0,0],card:[j.s,j.s],pick:j.across<j.s?j.pick:[0,0],stride_:j.s/j.across,churn:j.churn,half_:j.half,spin:j.spin,row:j.seed,steps:plan.steps})
   gl.disable(gl.SCISSOR_TEST)
 }
 // The new look goes into the atlas, in a place of the right size.
 function keep(j:Work,ta:any,tb:any){
   let q=home.get(j.key);const want=j.want,quarter=j.across<j.s
   // After a leap the old look no longer fits.
   const old=q&&q.stamp===stamp&&!j.far?{x:q.x,y:q.y,size:q.size,was:q.was,half:q.half,churn:q.churn}:undefined
   // The window was given away or grew while a slow look was under way.
   if(quarter&&(!old||q!.size!==j.s))return
   if(!quarter&&(!q||q.level!==want)){
     const free=place_(want,j.shown)
     if(!free){if(!q)return}else{if(q){q.key='';q.used=0;q.stamp=-1}if(free.key)home.delete(free.key);free.key=j.key;home.set(j.key,free);q=free}
   }
   q=q!
   gl.enable(gl.SCISSOR_TEST)
   if(old){gl.scissor(0,0,old.size,old.size);g.pass(copy,spare,old.size,old.size,{card,deep,from:[old.x,old.y]})}
   const s=q.size,seen=old?q.looks:0
   // How much of the last look stays: more, the more often it has been seen.
   const mine=!old?0:quarter?(j.again?Math.floor(seen/4)/(Math.floor(seen/4)+1):.55):.6,rest_=!old?0:quarter?(j.again?1:.94):.6
   q.looks=quarter?Math.min(LOOKS,seen+1):4;q.turn++;if(!j.again)q.fresh=old?frame:0
   q.half=j.half;q.was=j.seat.map(v=>-v);q.seed=j.seed;q.stamp=stamp;q.tone=tone;q.churn=j.churn;q.used=j.shown?frame:frame-.5;q.spin=j.spin
   gl.scissor(q.x,q.y,s,s)
   g.pass(pack,atlas,wideA,highA,{a:ta,b:tb,oldC,oldD,corner:[q.x,q.y],gain,size:s,made:quarter?1:j.s/s,stride_:quarter?2:1,pick:j.pick,lift:old?(j.churn-old.churn)*LIFT:0,room:big,mine,rest_,was_:old?[old.size,old.half]:[1,1],e0:old?old.was:[0,0,1],e1:q.was,side1:j.side,up1:j.up,half1:j.half})
   // Smaller copies, of this window alone, for when it is seen smaller than made.
   for(let k=1;k<4;k++){levels(k-1,k-1);gl.scissor(q.x>>k,q.y>>k,s>>k,s>>k);g.pass(less,small[k-1],wideA>>k,highA>>k,{card})}
   levels(0,3);gl.disable(gl.SCISSOR_TEST);stats.filled++
 }
 function paint(target:WebGLFramebuffer,x0:number,y0:number,w:number,h:number,values:Record<string,any>,eye:number[],aim:number[],lens:number[],which:(o:One)=>boolean){
     const pixel=2*lens[1]/h,seen=latest.filter(o=>which(o)&&o.pane&&o.pane.key===o.key&&o.pane.seed>=0).sort((x,y)=>y.r-x.r).slice(-MOST)
     let count=0
     for(const o of seen){const q=o.pane!;store.set([...o.mid,Math.max(o.half,q.half),...q.was,o.fade,q.x,q.y,q.size,-q.half,...(q.stamp===stamp?[1,1,1]:tone.map((v,i)=>v/q.tone[i])),q.stamp===stamp?(churn-q.churn)*LIFT:0],count++*16)}
     if(!x0)stats.windows=seen.length
     gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(x0,y0,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(x0,y0,w,h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.SCISSOR_TEST);if(!seen.length)return
     gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,store,0,count*16)
     gl.bindVertexArray(vao);sprite.use({...values,seeds:seedsT,blocks,eye,aim,lens,card,deep,atlas:[wideA,highA],gain,pixel})
     gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.SRC_ALPHA,gl.ZERO,gl.SRC_ALPHA);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count);gl.disable(gl.BLEND);gl.bindVertexArray(null)
 }
}
