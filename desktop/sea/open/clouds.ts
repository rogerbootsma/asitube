// Clouds, rain curtains and tornadoes, marched through real volume.
// Two uses of the same code: a soft dome for light and reflections, and a sharp
// picture for exactly what the camera sees. The sharp one computes one pixel in
// four per frame and gathers the rest over the next frames, following the camera.
import type {Graphics,Tex} from './gl'
import {cover} from './gl'
import {SPOUTS,ground,vortex} from './ground'
import {twister} from './twister'
export const heaven=ground+vortex+`
float thick;
// Where clouds stand: 0 clear, 1 the middle of a cloud.
float field(vec2 p){
 vec2 q=p-wind*time;
 float a=M(vec3(q*.0165,.37),0.).b*.60+M(vec3(q.yx*.047+.3,.81),0.).b*.40;
 float c=smoothstep(.84-.72*cover,1.10-.74*cover,a+.12);
 for(int i=0;i<count;i++){vec2 e=p-spout[i].xy-mood[i].zw;c=max(c,min(1.,spout[i].z*1.4)*exp(-dot(e,e)/(1.1+1.6*spout[i].w)));}
 return c;
}
// Around a funnel the base of the cloud sinks and turns with it.
float sink(vec3 p){
 float s=0.;
 for(int i=0;i<count;i++){
   vec2 e=p.xz-spout[i].xy-mood[i].zw;float l=length(e)/(.17+.15*spout[i].w);if(l>2.2)continue;
   // Bands that spiral inward, as in the turning base of a real storm.
   float a=atan(e.x,e.y)*.15915494-clock*.016,w=log(l+.12),n=M(vec3(a*2.+w*.85,w*.30+l*.2,float(i)*.3+p.y*.9),0.).r+.6*M(vec3(a*3.+w*1.9+p.y*1.1,w*.9,.5+p.y*2.3),0.).g+.35*M(vec3(e*1.9,.2+p.y*1.9-clock*.004),0.).r+.25*M(vec3(e*5.3+.3,.6+p.y*5.3),0.).g-.12;
   s=max(s,spout[i].z*(.17+.12*min(2.,spout[i].w))*(.80*smoothstep(1.75,.40,l+(.7-n)*.48)+.45*exp(-l*l*.9))*(.70+.26*n));
 }
 return s*base;
}
// Density at a point of the layer. More detail is only ever carved away, so the
// plain version is a safe test for empty air.
float body(vec3 p,float h,float lod,int fine){
 float c=field(p.xz);
 if(c<=0.)return 0.;
 vec3 q=p;q.xz-=wind*time;q.xz+=h*.25*wind*40.;
 float heavy=smoothstep(.55,.95,cover);
 // Folds and pouches under a closed deck, in three sizes.
 if(heavy>0.&&h<.5){
   float k=(M(vec3(q.xz*.12,.13),0.).b-.5)*.62+(M(vec3(q.xz*.40+.2,.47+q.y*.42),0.).r-.45)*.40;
   if(fine>0)k+=(M(vec3(q.zx*1.25,.7+q.y*1.3+clock*.0015),0.).r-.45)*.20;
   else k+=.10; // the quick test must never miss a fold
   if(fine>2)k+=(M(vec3(q.xz*3.7+.1,.2+q.y*3.9+clock*.003),0.).g-.5)*.085;
   h+=heavy*k*smoothstep(.5,.05,h)/thick;
 }
 if(count>0&&h<.4)h+=sink(p)/thick;
 if(h<0.)return 0.;
 float grow=smoothstep(.15,.95,c);
 float top=mix(.30,1.,grow*(.38+.62*towers)+.25*cover);
 // Tall towers spread into an anvil where they meet the ceiling.
 float anvil=towers*smoothstep(.66,.9,h)*grow;
 float g=smoothstep(0.,.045,h)*smoothstep(top,top*mix(.42,.86,anvil),h);
 float s=M(q*vec3(.205,.25,.205),lod).r*.74+M(q*vec3(.53,.60,.53)+.4,lod).r*.26;
 float d=s*mix(.56,1.02,c)*g-(1.-c*.93)*mix(.60,.46,anvil);
 d+=heavy*.34*smoothstep(0.,.05,h)*smoothstep(.62,.25,h);
 for(int i=0;i<count;i++){vec2 e=p.xz-spout[i].xy-mood[i].zw;d+=spout[i].z*.24*exp(-dot(e,e)/(.09+.045*spout[i].w*spout[i].w))*smoothstep(0.,.05,h)*smoothstep(.55,.2,h);}
 if(d<=0.)return 0.;
 if(fine>0){
   vec3 w=(M(q*.31,0.).bra-.5)*vec3(.13,.07,.13);
   float turn=smoothstep(.05,.30,h);
   float e=M(q*.83+w,lod).g,a=mix(e,1.-e,turn);
   d-=(1.-smoothstep(.0,.66,d))*a*.40;
   if(d<=0.)return 0.;
   if(fine>1){
     float e2=M(q*vec3(2.7,3.1,2.7)+w*2.+vec3(0.,-clock*.0022,0.),lod).g;
     d-=(1.-smoothstep(.0,.60,d))*mix(e2,1.-e2,turn)*.26;
     if(fine>2&&d>0.){float e3=M(q*8.9+w*5.,lod).g;d-=(1.-smoothstep(.0,.30,d))*mix(e3,1.-e3,turn*.7)*.125;}
   }
 }
 return max(0.,d)*mix(3.0,1.7,cover);
}
float phase(float c,float g){return .0796*(1.-g*g)*pow(1.+g*g-2.*g*c,-1.5);}
void over(inout vec3 sum,inout float T,vec3 c,float a){sum+=T*a*c;T*=1.-a;}
// A plain version of the tornado, for the reflections. twister.ts draws the real one.
void funnels(vec3 d,float jitter,inout vec3 sum,inout float T){
 vec3 haze=clear(normalize(vec3(d.x,.06,d.z)));float storm=smoothstep(.55,.88,cover);haze=mix(haze,vec3(grey(haze)),.5)*mix(1.,.55,storm);
 float flat_=length(d.xz),slope=d.y/flat_;vec2 f=d.xz/flat_;
 for(int i=0;i<count;i++){
   float B=wall(i),k=slope*dot(spout[i].xy,f)/B;if(spout[i].z<.02||k<0.||k>1.02)continue;
   vec2 q=spine(i,k);float m=dot(q,f),miss=abs(q.x*f.y-q.y*f.x),r=min(flare(i,k),.4*spout[i].w)+.001;if(m<0.)continue;
   float grain=M(vec3((q.x*f.y-q.y*f.x)/r*.16,k*1.3+(q.x*f.y-q.y*f.x)/r*.2,float(i)*.3),0.).g,fine_=M(vec3((q.x*f.y-q.y*f.x)/r*.5,k*4.1,.4),0.).g;r*=.72+.36*grain+.22*fine_;
   float a=smoothstep(1.08,.80,miss/r)*(1.-smoothstep(.75,1.,k)*.8)*min(1.,spout[i].z*2.),c0=core(i,0.);
   a=max(a,.8*exp(-pow(miss/(c0*1.9),2.)-k*B/(c0*1.8))*smoothstep(.92,1.3,mood[i].x));
   vec3 L=lampColor*(.12+.88*direct)*.055+(haze*.4+zenith*.4)*mix(1.,.5,storm);L*=.35+.85*grain+.45*fine_;
   over(sum,T,mix(L,haze,1.-exp(-m*(.030+.055*mist+.05*curtain))),a);
 }
}
vec4 heaven(vec3 d,float jitter,out float solid){
 float y=sqrt(max(d.y,0.));vec3 sky=clear(d);float mu=dot(d,lamp);
 sky+=vec3(.0011,.0016,.0032)*dim;solid=0.;
 if(aurora>.001){
   vec3 glow=vec3(0.);
   for(int i=0;i<3;i++){
     float fi=float(i),H=100.+fi*4.;vec3 A=vec3(0.);
     for(int k=0;k<34;k++){
       float hh=H+(float(k)+jitter)*5.3;vec2 p=d.xz/max(.05,d.y+.04)*hh*.0042;
       float t=clock*.012;vec2 w=M(vec3(p*.23+vec2(t,fi*.31),t*.35),0.).bg-.5;
       float line=p.y*.55+1.4+fi*.95+1.5*sin(p.x*.55+fi*1.9+t*3.)+w.x*3.6;
       float ray=.35+.65*M(vec3(p.x*.5+w.x*.8,fi*.27,t*2.),0.).r;
       A+=exp(-line*line*26.)*ray*exp(-float(k)*.086)*.41*mix(vec3(.10,.95,.42),vec3(.42,.16,.75),smoothstep(7.,27.,float(k)));
     }
     glow+=A;
   }
   sky+=glow*aurora*.075*smoothstep(.015,.10,d.y);
 }
 // Ice clouds, high and thin, combed by the wind into hooks and ribs.
 float ice=0.;
 if(cirrus>.01){
   float th=8.6/max(.04,d.y+.02);vec2 ci=d.xz*th-wind*time*1.6,wn=normalize(wind+1e-5);
   vec2 cw=vec2(dot(ci,wn),dot(ci,vec2(-wn.y,wn.x)));
   float bend=M(vec3(cw*.011,.2),0.).b,sm=M(vec3(cw*.05+.3,.6),0.).b-.5,wisp=M(vec3(cw*vec2(.10,.17)+bend*.8,.45),0.).b;
   float comb=M(vec3(cw.x*.018+bend*.35,cw.y*.10+bend*1.2+sm*.30,.55),0.).b*.44+M(vec3(cw.x*.045,cw.y*.30+bend*2.+sm*.8,.15),0.).b*.25+M(vec3(cw.x*.16+sm*.5,cw.y*.80+bend*4.+sm*1.6,.35),0.).b*.11+wisp*.20;
   float ribs=M(vec3(cw.x*.55,cw.y*.09,.8),0.).g;
   float patches=smoothstep(.40,.74,M(vec3(cw*.010+.4,.7),0.).b*.7+wisp*.3);
   ice=smoothstep(.40,.80,comb+(ribs-.5)*.10*smoothstep(.45,.6,bend))*patches*min(1.4,cirrus)*smoothstep(.02,.20,y);
   sky=mix(sky,lampColor*(.05+.5*phase(mu,.72))+zenith*1.6,min(.8,ice*.62));
 }
 vec3 sum=vec3(0.);float T=1.;

#ifdef FUNNEL
 funnels(d,jitter,sum,T);solid=1.-T;
#endif
 vec3 under=vec3(grey(zenith))*mix(1.2,.55,towers)+zenith*.25;
 thick=mix(.80,4.2,towers)*mix(1.,.85,cover);
 float dip=0.;for(int i=0;i<count;i++)dip=max(dip,spout[i].z*(.13+.10*min(2.,spout[i].w))*2.1);
 float b0=base*(1.-dip)-.22*smoothstep(.55,.95,cover),b=R*d.y,t0=-b+sqrt(b*b+2.*R*b0+b0*b0),e=base+thick,t1=-b+sqrt(b*b+2.*R*e+e*e);
 // Curtains of rain hang from the heaviest cells.
 if(curtain>.01&&T>.02){
   float far_=min(t0,16.);const int S=CURTAIN;float ds=(far_-1.2)/float(S);
   if(ds>0.)for(int i=0;i<S;i++){
     float t=1.2+(float(i)+jitter)*ds;vec3 p=vec3(d.x,0.,d.z)*t;p.y=d.y*t;if(p.y>base)break;
     vec2 q=p.xz-wind*time;float slant=(base-p.y)*.25;q+=wind*30.*slant;
     float cell=smoothstep(.50,.72,M(vec3(q*.050+.13,.62),0.).b);if(cell<=0.)continue;
     float line=M(vec3(q.x*1.3,p.y*.10+clock*.05,q.y*1.3),0.).g*.6+M(vec3(q*.33,.4),0.).r*.6;
     float rho=curtain*cell*smoothstep(.25,1.,line)*mix(1.,.55,p.y/base);
     over(sum,T,mix(under*.62,clear(normalize(vec3(d.x,.06,d.z)))*.55,1.-exp(-t*.06)),1.-exp(-rho*ds*.55));
   }
 }
 if(T>.01){
   t1=min(t1,t0+mix(34.,10.,smoothstep(.0,.35,d.y)));
   float seen=0.,wsum=0.,gloom=mix(1.,mix(.50,.17,towers),smoothstep(.52,.94,cover));
   float glare=mix(phase(mu,.62),phase(mu,-.18),.36)+.45*pow(max(0.,mu),90.);
   float t=t0,dsw=max(FINE,t0*.0105*FINE/.045);t+=jitter*dsw*3.;float leap=cover>.8&&count==0?3.:2.2;bool inside=false;int idle=0;vec3 cloud=vec3(0.);
   for(int i=0;i<STEPS;i++){
     if(t>t1||T<.012)break;
     float ds=max(FINE,t*.0105*FINE/.045);vec3 p=vec3(0.,R,0.)+d*t;float r=length(p),h=(r-R-base)/thick;vec3 q=vec3(p.x,r-R,p.z);
     float lod=clamp(log2(t*LODK),0.,3.5);
     // One call each here and below: drivers paste the function in wherever it is called.
     float rho=body(q,h,lod,!inside?0:t<9.?DETAIL:min(DETAIL,2));
     if(!inside){if(rho>0.){inside=true;idle=0;t=max(t0,t-ds*leap);}else t+=ds*leap;continue;}
     if(rho<=.002){if(++idle>5)inside=false;t+=ds;continue;}
     idle=0;
     float od=0.,s=.045,at=0.;
     float open=0.,low=0.;
     for(int j=0;j<LIGHT+2;j++){
       bool ray=j<LIGHT;vec3 l;float hh,lo=lod+1.;int f=0;
       if(ray){at+=s;l=q+lamp*at;hh=h+lamp.y*at/thick;lo=lod+.4;f=j<2?2:j<3?1:0;if(hh>=1.||hh<=-.9){s*=1.85;continue;}}
       else{float k=j==LIGHT?.17:-.10;l=q+vec3(0.,k*thick,0.);hh=min(h+k,1.);}
       float v=body(l,hh,lo,f);
       if(ray){od+=v*s;s*=1.85;}else if(j==LIGHT)open=v;else low=v;
     }
     od*=9.5;
     vec3 lit=vec3(0.);float A=1.,B=1.,C=1.;
     for(int k=0;k<4;k++){lit+=A*exp(-od*B)*mix(.0796,glare,C);A*=.56;B*=.30;C*=.5;}
     // Creases between the lobes scatter less light forward than the lobes do.
     lit*=lampColor*2.9*mix(1.,.45+.65*(1.-exp(-rho*6.)),.85);
     vec3 soft=mix(zenith,vec3(grey(zenith)),.42);
     float hh0=clamp(h,0.,1.);vec3 amb=soft*((.72+1.6*hh0)*exp(-open*1.05)+.34)+lampColor*max(0.,lamp.y)*.026*exp(-low*.9)*(1.-hh0*.6);
     vec3 L=(lit+amb*1.42)*gloom;
     // The cloud that feeds a tornado is deep, so its base is dark.
     for(int s=0;s<count;s++){vec2 e=q.xz-spout[s].xy-mood[s].zw;float w=spout[s].w;L*=1.-spout[s].z*mix(.80,.58,smoothstep(.55,.9,cover))*exp(-dot(e,e)/(.10+.16*w*w))*smoothstep(.75,.05,h);}
     float al=1.-exp(-rho*ds*14.);
     cloud+=T*al*L;seen+=T*al*t;wsum+=T*al;T*=1.-al;t+=ds;
   }
   // A closed storm deck lets no blue sky through overhead.
   if(wsum>.05){float fill=T*smoothstep(.80,.93,cover)*smoothstep(.09,.26,d.y),m=1.+fill/wsum;cloud*=m;seen*=m;wsum*=m;T-=fill;}
   if(wsum>1e-4){float far_=1.-exp(-(seen/wsum)*(.011+.032*mist));cloud=mix(cloud,sky*wsum,far_);}
   sum+=cloud;
#ifndef FUNNEL
   solid=wsum>.02?min(1.,seen/wsum/6.):1.; // how far away the cloud is
#endif
 }
 vec4 o=vec4(sky*T+sum,T);
 // Sea mist lies low and takes the light with it.
 float gl=mix(1.,mix(.50,.17,towers),smoothstep(.52,.94,cover));
 float low=exp(-y*(30.-min(27.6,mist*10.)))*(1.-exp(-mist*.8));
#ifdef FUNNEL
 low*=1.-solid*.8;
#endif
 vec3 veil=mix(clear(normalize(vec3(d.x,.10,d.z)))*(.9-.5*cover),(lampColor*.045*(1.+5.*pow(max(0.,mu),6.))+zenith*1.1)*mix(1.,.55,cover)*mix(1.,gl*1.6,smoothstep(.6,.95,cover)),.65);
 o.rgb=mix(o.rgb,veil,low);o.a*=(1.-low*.85)*(1.-ice*.4);
 return vec4(max(vec3(0.),o.rgb),o.a);
}`
const quality=(steps:number,light:number,detail:number,fine:number,lod:number,funnel:boolean,curtain:number)=>
 `#define STEPS ${steps}\n#define LIGHT ${light}\n#define DETAIL ${detail}\n#define FINE ${fine.toFixed(4)}\n#define LODK ${lod.toFixed(4)}\n${funnel?'#define FUNNEL\n':''}#define CURTAIN ${curtain}\n`
export const domeFS=(eco:boolean)=>quality(eco?56:80,eco?4:5,1,eco?.105:.080,.11,true,6)+heaven+`
uniform vec2 size;out vec4 o;
void main(){vec2 uv=gl_FragCoord.xy/size;float a=(uv.x-.5)*6.2831853,y=uv.y*uv.y,xz=sqrt(1.-y*y),s;
 float j=.38+.24*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 o=heaven(vec3(sin(a)*xz,y,-cos(a)*xz),j,s);}`
const viewFS=quality(128,6,3,.040,.055,false,12)+heaven+`
uniform mat4 inverseView;uniform vec2 lens,full,nudge;uniform float every,turn;
layout(location=0) out vec4 o;layout(location=1) out vec4 o1;
void main(){
 vec2 c=(floor(gl_FragCoord.xy)*every+nudge+.5)/full*2.-1.;vec3 d=normalize(mat3(inverseView)*vec3(c*lens,-1.));
 if(d.y<-.006){o=vec4(clear(normalize(vec3(d.x,.0006,d.z))),1.);o1=vec4(0.);return;}
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+turn*.61803399),s;
 o=heaven(normalize(vec3(d.x,max(d.y,.0004),d.z)),j,s);o1=vec4(s);
}`
// Put this frame's pixels between the older ones. What is remembered is moved
// along with the camera and kept within the range of its new neighbours.
const gatherFS=`
uniform sampler2D now,nowS,past,pastS;uniform mat4 inverseView,before;uniform vec2 lens,full,part,nudge;uniform float every,fresh;
layout(location=0) out vec4 o;layout(location=1) out vec4 o1;
vec4 cubic(sampler2D m,vec2 uv){
 vec2 s=uv*full,c=floor(s-.5)+.5,f=s-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2;
 vec2 a=(c-1.)/full,b=(c+w2/w)/full,e=(c+2.)/full;
 vec4 r=textureLod(m,vec2(b.x,a.y),0.)*w.x*w0.y+textureLod(m,vec2(a.x,b.y),0.)*w0.x*w.y+textureLod(m,b,0.)*w.x*w.y+textureLod(m,vec2(e.x,b.y),0.)*w3.x*w.y+textureLod(m,vec2(b.x,e.y),0.)*w.x*w3.y;
 return r/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y);
}
void main(){
 vec2 at=gl_FragCoord.xy-.5,l=(at-nudge)/every;ivec2 q=ivec2(clamp(floor(l+.5),vec2(0.),part-1.));
 vec4 mean=vec4(0.),sq=vec4(0.);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec4 v=texelFetch(now,clamp(q+ivec2(x,y),ivec2(0),ivec2(part)-1),0);mean+=v;sq+=v*v;}
 mean/=9.;vec4 dev=sqrt(max(vec4(0.),sq/9.-mean*mean));
 vec2 lu=(l+.5)/part;vec4 smooth_=textureLod(now,lu,0.);float ss=textureLod(nowS,lu,0.).r;
 vec3 d=mat3(inverseView)*vec3((gl_FragCoord.xy/full*2.-1.)*lens,-1.);vec4 p=before*vec4(d,0.);vec2 u=p.xy/p.w*.5+.5;
 bool lost=p.w<=0.||any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))||fresh>.5;
 if(lost){o=smooth_;o1=vec4(ss);return;}
 bool mine=all(equal(vec2(q)*every+nudge,at));
 vec4 mem=clamp(cubic(past,u),mean-dev*1.6-.0005,mean+dev*1.6+.0005);
 float a=mine?.26:.030;vec4 v=mine?texelFetch(now,q,0):smooth_;
 o=max(vec4(0.),mix(mem,v,a));o1=vec4(mix(textureLod(pastS,u,0.).r,ss,.12));
}`
// How much sun reaches the sea below the clouds, seen from above. 32 km wide.
const shadeFS=quality(1,1,1,.05,.1,false,1)+heaven+`
out vec4 o;
void main(){
 vec2 p=(gl_FragCoord.xy/256.-.5)*32.;thick=mix(.80,4.2,towers)*mix(1.,.85,cover);
 float od=0.,rise=max(.12,lamp.y);const int S=7;
 for(int i=0;i<S;i++){float h=(float(i)+.5)/float(S)*.8,y=base+h*thick;od+=body(vec3(p.x+lamp.x/rise*y,y,p.y+lamp.z/rise*y),h,1.,0);}
 o=vec4(exp(-od*thick*.8/float(S)/rise*4.2));
}`
// Shafts: light from the sun, broken up by the clouds in front of it.
const shaftFS=`
uniform sampler2D a;uniform vec2 sun,size;uniform float ratio;out vec4 o;
void main(){
 vec2 u=gl_FragCoord.xy/size,d=(sun-u)/28.;float s=0.,w=0.,k=1.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 for(int i=0;i<28;i++){vec2 q=u+d*(float(i)+j);float v=textureLod(a,clamp(q,vec2(.002),vec2(.998)),0.).a;s+=v*v*k;w+=k;k*=.965;}
 vec2 e=(sun-u)*vec2(ratio,1.);s/=w;
 o=vec4(s*exp(-dot(e,e)*1.5));
}`
export function viewer(g:Graphics){
 const {gl}=g
 const march=g.program(cover,viewFS),gather=g.program(cover,gatherFS),shadeP=g.program(cover,shadeFS),shaftP=g.program(cover,shaftFS),storm=twister(g)
 const shade=g.texture(gl.TEXTURE_2D,gl.RGBA8,256,256,0,{mips:true}),shadeF=g.frame([[shade]])
 const make=(w:number,h:number)=>{const t=[g.texture(gl.TEXTURE_2D,gl.RGBA16F,w,h),g.texture(gl.TEXTURE_2D,gl.R8,w,h)];return {t,f:g.frame(t.map(x=>[x]))}}
 type Pair=ReturnType<typeof make>
 let w=0,h=0,every=0,pw=0,ph=0,part:Pair|undefined,keep:Pair[]=[],at=0,count=0,blank=true,shaft:Tex|undefined,shaftF:WebGLFramebuffer|undefined
 const before=new Float32Array(16)
 function shed(p?:Pair){if(p){g.free(...p.t);g.drop(p.f)}}
 function size(W:number,H:number,step:number){
   if(W!==w||H!==h){
     keep.forEach(shed);if(shaft){g.free(shaft);g.drop(shaftF)}
     keep=[make(W,H),make(W,H)];blank=true;shaft=g.texture(gl.TEXTURE_2D,gl.RGBA16F,Math.ceil(W/4),Math.ceil(H/4));shaftF=g.frame([[shaft]])
   }
   if(W!==w||H!==h||step!==every){shed(part);every=step;pw=Math.ceil(W/step);ph=Math.ceil(H/step);part=make(pw,ph)}
   w=W;h=H
 }
 return {shade,ready:()=>march.done()&&gather.done()&&shadeP.done()&&shaftP.done()&&storm.ready(),storm,get sky(){return keep[at].t[0]},get solid(){return keep[at].t[1]},get shaft(){return shaft!},
   reset(){blank=true},
   shadow(sky:Record<string,any>){g.pass(shadeP,shadeF,256,256,sky);g.mips(shade)},
   rays(sun:number[],W:number,H:number,a:Tex){size(W,H,every||2);g.pass(shaftP,shaftF!,Math.ceil(w/4),Math.ceil(h/4),{a,sun,size:[Math.ceil(w/4),Math.ceil(h/4)],ratio:w/h})},
   run(W:number,H:number,step:number,sky:Record<string,any>,inverseView:any,lens:number[],turnTo:Float32Array,passes:number){
     size(W,H,step)
     for(let i=0;i<passes;i++){
       const n=step*step,k=(count*(step===3?4:step===4?7:step===2?3:1)+(step===2?(count&2)>>1:0))%n
       const nudge=step===2?[[0,0],[1,1],[1,0],[0,1]][count%4]:[k%step,Math.floor(k/step)]
       const v={inverseView,lens,full:[W,H],part:[pw,ph],nudge,every:step}
       g.pass(march,part!.f,pw,ph,{...sky,...v,turn:count%64})
       const to=1-at
       g.pass(gather,keep[to].f,W,H,{...v,now:part!.t[0],nowS:part!.t[1],past:keep[at].t[0],pastS:keep[at].t[1],before,fresh:+blank})
       at=to;count++;blank=false;before.set(turnTo)
     }
   }}
}
export type Viewer=ReturnType<typeof viewer>
