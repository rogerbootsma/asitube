// Everything you see of the water: surface, seabed, light patterns, foam, rain.
import {TILES,N} from './waves'
import {WINDOW,hulls} from './local'
import {lookup} from './sky'
const f=(x:number)=>x.toFixed(4)
export const common=`
const vec3 TILE=vec3(${TILES.map(f).join()});
const vec3 WIN=vec3(${WINDOW.map(f).join()});
#define AT(p,i) vec3((p)/TILE[i]+${f(.5/N)},float(i))
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec2 hash2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
`
// Soft contact shadows from a single map that covers the group.
export const shade=`
uniform sampler2DShadow shadowMap;uniform mat4 shadowMatrix;uniform float shadowOn;
float shadowAt(vec3 p,float soft){
 vec4 q=shadowMatrix*vec4(p,1.);vec3 s=q.xyz*.5+.5;
 vec2 e=abs(s.xy-.5);if(max(e.x,e.y)>.495||s.z>1.)return 1.;
 float t=0.,a=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 for(int i=0;i<9;i++){float r=sqrt((float(i)+.5)/9.),b=a+float(i)*2.39996;t+=texture(shadowMap,vec3(s.xy+vec2(cos(b),sin(b))*r*soft,s.z-.0011));}
 return mix(1.,t/9.,shadowOn);
}`
// Foam lace, froth and soft noise in one repeating picture.
export const lace=`
out vec4 o;
float h1(ivec2 c,int m){c=(c%m+m)%m;uint n=uint(c.x)*1597334677u^uint(c.y)*3812015801u^uint(m)*977u;n=(n^(n>>15u))*2246822519u;n^=n>>13u;n*=3266489917u;return float((n^(n>>16u))&65535u)/65535.;}
float value(vec2 p,int m){p*=float(m);ivec2 c=ivec2(floor(p));vec2 u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h1(c,m),h1(c+ivec2(1,0),m),u.x),mix(h1(c+ivec2(0,1),m),h1(c+ivec2(1,1),m),u.x),u.y);}
vec2 cells(vec2 p,int m){p*=float(m);ivec2 c=ivec2(floor(p));vec2 q=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 t=ivec2(x,y);vec2 r=vec2(t)+vec2(h1(c+t,m),h1(c+t+ivec2(71,13),m))-q;float d=dot(r,r);if(d<a){b=a;a=d;}else b=min(b,d);}return sqrt(vec2(a,b));}
void main(){
 vec2 p=gl_FragCoord.xy/512.;
 vec2 w=vec2(value(p,7)+.5*value(p,15),value(p+.37,7)+.5*value(p+.37,15))*.055;
 vec2 a=cells(p+w,9),b=cells(p+w*1.6,21),c=cells(p+w,47);
 float net=(1.-smoothstep(.0,.30,a.y-a.x))*.62+(1.-smoothstep(.0,.36,b.y-b.x))*.42+(1.-smoothstep(.0,.42,c.y-c.x))*.22;
 float froth=.45*value(p,24)+.3*value(p,58)+.25*value(p,120);
 float soft=.5*value(p,3)+.27*value(p,7)+.14*value(p,15)+.09*value(p,31);
 float grain=.4*value(p+.21,5)+.3*value(p+.21,11)+.2*value(p+.21,23)+.1*value(p+.21,47);
 o=vec4(clamp(net,0.,1.),froth,soft,grain);
}`
// The mesh is one slice of a disc, repeated only where the camera looks.
// Rings sit close together near the floats and stretch out to the horizon.
export const SECTORS=16,RINGS=320,SPOKES=26
// The marks @a to @g are where the island (isle.ts) puts in its shallow water. Without it they are empty.
export const waterVS=common+hulls+`@v
layout(location=0) in vec2 grid; // ring, spoke
uniform sampler2DArray shape;uniform sampler2D localMap,foamNear;uniform float hs;uniform mat4 viewProjection;uniform vec2 centre;uniform float turns[${SECTORS}];uniform float reach;
out vec3 world;out vec2 rest;
void main(){
 float t=grid.x,curve=1.-exp(-t*18.),stretch=pow(t,16.);
 float r=t<=0.?0.:.25*exp(3.8*t+1.98*curve+5.692103*t*stretch);
 float step_=r*max((3.8+35.64*(1.-curve)+96.77*stretch)/${RINGS}.,6.2832/${SECTORS*SPOKES}.);
 float a=(turns[gl_InstanceID]+grid.y)*6.28318530718/${SECTORS}.;
 rest=centre+r*vec2(sin(a),-cos(a));@s
 vec3 d=vec3(0.);
 for(int i=0;i<3;i++){
   float lod=max(0.,log2(step_*${N}./TILE[i])+.35);
   if(lod<7.5&&!(i==2&&lod>3.5))d+=textureLod(shape,AT(rest,i),lod).xyz*(1.-smoothstep(5.5,7.5,lod));
 }
@a
 world=vec3(rest.x,0.,rest.y)+d;
 // A breaker is a cushion of water and air on the front of the wave.
 if(r<26.)world.y+=(.03+.036*hs)*smoothstep(.0,.9,textureLod(foamNear,(rest-vec2(0.,-4.97))/56.+.5,max(2.6,log2(step_*18.)+.5)).x)*smoothstep(26.,20.,r);
 vec2 u=(world.xz-WIN.xy)/WIN.z+.5,e=abs(u-.5);
 if(max(e.x,e.y)<.5){
   world.y+=textureLod(localMap,u,max(0.,log2(step_*float(textureSize(localMap,0).x)/WIN.z))).x*smoothstep(.5,.42,max(e.x,e.y));
   // Even a steep crest stays below the rim of the tube.
   for(int j=0;j<5;j++)if(raft[j].w>.5){
     vec2 q=world.xz-raft[j].xz;float R=length(q);
     if(R<.93){float top=raft[j].y-dot(lean[j].xz,q)/lean[j].y+.10;world.y-=max(0.,world.y-top)*(1.-smoothstep(.60,.93,R));}
   }
 }
@t
 gl_Position=viewProjection*vec4(world,1.);@u
}`
export const optics=`
uniform vec3 eye,lamp,lampColor,zenith,tint,absorb;uniform float depth;
`
// Sunlight bends at the surface and is laid out on the seabed, triangle by
// triangle: the same light spread over less sand is brighter. Floats block it.
// How a rain drop bends the sea. The surface (here) and the splash that rises from it
// (splash.ts) both follow these, so that one runs into the other.
export const drip=`
// Most drops are small. Heavy rain brings the big ones.
float dropSize(float a,float rain,float scale){return mix(.013,.058,pow(a,mix(3.,.9,smoothstep(.05,.8,rain))))*(.72+.4*rain)*scale;}
// No two drops land alike. c picks the kind: how high and how wide the crown is, how much it
// leans to one side, and how high the jet goes (0: none).
//   a plain crown, a small pock with a tall thin jet, a wide flat splat, a slanted throw,
//   and a crown that closes into a bubble, which floats for a moment and pops.
const float BUBBLE=.87;
vec4 dropWay(float c){
 vec4 w=c<.30?vec4(1.,1.,.8,1.):c<.50?vec4(.38,.66,.5,1.45):c<.66?vec4(.50,1.42,.7,.55):c<BUBBLE?vec4(1.15,.88,3.0,.75):vec4(.42,.95,.5,0.);
 float f=fract(c*37.7),g=fract(c*91.3);return w*vec4(.72+.56*f,.82+.36*g,.6+.8*f,.7+.6*g);
}
float crownLife(float S){return .12+1.5*S;}
float crownRing(float S,float x,vec4 way){return S*(.30+.85*sqrt(x))*way.y;}
// How far the jet is, 0 to 1, and whether there is one. The hole needs time to close first.
vec2 jetTime(float S,float T,float b,vec4 way){return vec2((T-.085-1.1*S)/(3.*sqrt(S*(2.+2.6*b)*max(.2,way.w)/4.905)),step(.30,b)*step(.018,S)*step(.05,way.w));}
// Slope of the surface at distance r: a collar around the crown, a hollow inside, a mound under the jet.
float swell(float r,float S,float T,float b,vec4 way){
 float x=T/crownLife(S),d=0.;
 if(x<1.){float e=sin(3.1416*pow(x,.55))*min(1.,.45+.6*way.x),R=crownRing(S,x,way),w=.55*S,s=(r-R)/w,c=.6*R;d+=(-.62*s*exp(-s*s)+.80*S*r/(c*c)*exp(-r*r/(c*c)))*e*(r<R?.8:1.);}
 vec2 j=jetTime(S,T,b,way);
 if(j.y>.5&&j.x>0.&&j.x<1.){float w=.62*S;d-=1.5*r/w*exp(-r*r/(w*w))*4.*j.x*(1.-j.x);}
 return d;
}
`
export const causticVS=common+hulls+`
uniform sampler2DArray slope;uniform sampler2D localMap;uniform vec3 lamp;uniform float depth,sizeG;
out vec2 from,to;out float block;
void main(){
 int q=gl_VertexID/6,k=gl_VertexID%6,G=int(sizeG);
 vec2 c=vec2(q%G,q/G)+vec2(k==1||k==2||k==4?1.:0.,k>=2&&k!=3?1.:0.);
 vec2 u=c/sizeG,p=(u-.5)*WIN.z+WIN.xy;
 float lod=log2(WIN.z/sizeG*${N}./TILE.z);
 vec2 s=textureLod(slope,AT(p,0),0.).xy+textureLod(slope,AT(p,1),0.).xy+textureLod(slope,AT(p,2),max(0.,lod)).xy*.8+textureLod(localMap,u,0.).yz*1.15;
 vec3 n=normalize(vec3(-s.x,1.,-s.y)),r=refract(-lamp,n,.75),flat_=refract(-lamp,vec3(0.,1.,0.),.75);
 from=p;to=p+(r.xz/max(.2,-r.y)-flat_.xz/max(.2,-flat_.y))*depth;
 block=1.;
 gl_Position=vec4((to-WIN.xy)/WIN.z*2.,0.,1.);
}`
export const causticFS=common+hulls+`
in vec2 from,to;in float block;out vec4 o;
void main(){
 vec2 a=dFdx(from),b=dFdy(from),c=dFdx(to),d=dFdy(to);
 float gain=min(14.,abs(a.x*b.y-a.y*b.x)/max(1e-9,abs(c.x*d.y-c.y*d.x))),shade=1.;
 for(int j=0;j<5;j++)if(raft[j].w>.5){float r;hull(j,from,r);shade*=smoothstep(.86,.95,r);}
 o=vec4(gain*shade,0.,0.,1.);
}`
export const waterFS=common+hulls+lookup+shade+optics+drip+`
in vec3 world;in vec2 rest;out vec4 o;
uniform sampler2DArray slope;uniform sampler2D foamNear,foamWide;uniform float surf;uniform sampler2D localMap,busy,laceMap,sceneMap,mirrorMap,causticMap;
uniform vec4 blow;uniform vec2 screen;uniform float lost[16];
uniform float time,hs,sparkle,mist,rain,glow,whitecaps,windSpeed,night,seabed,flash,ripples,far;uniform vec3 fogColor,flashDir,lampRaw;uniform sampler2D shadeMap;uniform vec4 spout[3];uniform float shaded;uniform mat4 view;
vec3 bedColor(vec2 p,out float rough){
 vec4 a=texture(laceMap,p*.031),b=texture(laceMap,p*.17+a.zw*.3);
 float marks=sin((p.x*.8+p.y*.6)*13.+a.z*21.+b.z*5.)*.5+.5;
 vec3 sand=mix(vec3(.60,.50,.34),vec3(.86,.78,.60),.25+.55*b.z+.2*marks*(.4+a.w));
 float weed=smoothstep(.56,.70,a.w+.16*(b.w-.5));
 float reef=smoothstep(.60,.71,texture(laceMap,p*.047+.31).z+.2*(b.z-.5));
 vec3 rock=mix(vec3(.16,.15,.10),vec3(.38,.29,.19),b.w)*(.55+.8*texture(laceMap,p*.61).w);
 rough=reef;
 return mix(mix(sand,vec3(.10,.17,.08)*(.6+.9*b.w),weed*.75),rock,reef);
}
// Rings from rain drops, two sizes of cells, each cell on its own clock.
vec2 drops(vec2 p,float w,out float crown){
 vec2 s=vec2(0.);crown=0.;
 for(int i=0;i<3;i++){
   float size=i==0?.34:i==1?.21:.13;vec2 q=p/size+float(i)*17.3,c=floor(q);
   for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
     vec2 t=c+vec2(x,y);float ph=hash(t+3.7),k=time*(1.15+.5*ph)+ph*9.,n=floor(k),a=fract(k);
     vec2 h=hash2(t+n*7.13);if(hash(t+n*3.1)>rain*1.1)continue;
     vec2 d=q-t-.2-.6*h;float r=length(d),R=a*1.25,z=(r-R)*16.;
     float amp=(1.-a)*(1.-a)*exp(-z*z*.09)*smoothstep(1.4,.9,r);
     s+=d/max(r,.02)*sin(z)*amp;
     if(i<2){
       float m=r*size,T=a/(1.15+.5*ph);
       if(m<.16&&T<.52){float S=dropSize(hash(t+n*5.71),rain,i==0?1.:.66);if(S>.009)s+=d/max(r,.001)*swell(m,S,T,hash(t+n*2.37),dropWay(hash(t+n*8.3)))*2.17;}
     }else crown+=smoothstep(.13,.02,r)*smoothstep(.12,.0,a);
   }
 }
 return s*.46*w;
}
// Breaker, thick foam and lace at a place on the resting water. The fine map lies in the
// middle, the wide one around it. Beyond that the sea repeats, and its foam with it.
vec3 spumeAt(vec2 x){
 vec2 c=x-vec2(0.,-4.97),e=abs(c);float r=max(e.x,e.y),near=smoothstep(27.4,22.,r);
 vec3 a=vec3(0.);
 if(near>0.)a=texture(foamNear,c/56.+.5).xyz;
 if(near<1.){
   vec2 dx=dFdx(x)/360.,dy=dFdy(x)/360.;vec3 b;
   if(r<150.)b=textureGrad(foamWide,c/360.+.5,dx,dy).xyz;
   else{
     vec2 q=c-250.*floor(c/250.+.5),k=smoothstep(95.,155.,abs(q))*.5,o=q-250.*sign(q);k*=step(abs(o),vec2(176.));
     vec3 m0=mix(textureGrad(foamWide,q/360.+.5,dx,dy).xyz,textureGrad(foamWide,vec2(o.x,q.y)/360.+.5,dx,dy).xyz,k.x);
     vec3 m1=k.y>0.?mix(textureGrad(foamWide,vec2(q.x,o.y)/360.+.5,dx,dy).xyz,textureGrad(foamWide,o/360.+.5,dx,dy).xyz,k.x):m0;
     // Some stretches of sea break more than others.
     b=mix(m0,m1,k.y)*smoothstep(.12,.62,texture(laceMap,x*.0013).z+.25*texture(laceMap,x*.0047).w)*1.25;
   }
   a=mix(b,a,near);
 }
 return clamp(a,0.,1.);
}
@b
void main(){@j
 // No water inside the hull. The tube itself hides the cut.
 // No water inside a float, unless the wind has lifted it out.
 for(int j=0;j<5;j++)if(raft[j].w>.5){vec2 q=world.xz-raft[j].xz;if(length(q)<.76&&raft[j].y-dot(lean[j].xz,q)/lean[j].y-world.y<.13)discard;}
 vec3 toEye=eye-world;float dist=length(toEye);vec3 V=toEye/dist;
 vec2 x=rest,dx=dFdx(x),dy=dFdy(x);float wide=max(length(dx),length(dy)),slim=min(length(dx),length(dy)),px=max(wide/8.,slim);
 vec2 along=blow.xy,across=vec2(-along.y,along.x),w=vec2(dot(x,along),dot(x,across));
 // Gusts roughen the water in moving patches and leave slicks between them.
 vec4 g1=texture(laceMap,(w-vec2(time*windSpeed*.55,0.))*vec2(.0042,.0075)),g2=texture(laceMap,(w-vec2(time*windSpeed*.35,0.))*vec2(.017,.034)+.4);
 float gust=smoothstep(.27,.70,g1.z*.62+g2.z*.38),rough=mix(.48,1.34,gust);
 vec4 s0=texture(slope,AT(x,0)),s1=texture(slope,AT(x,1)),s2=texture(slope,AT(x,2));
 // Turn and stretch a second copy of the smallest tile so that it never lines up.
 vec4 s3=texture(slope,AT(mat2(.80,.60,-.60,.80)*x*.43+1.7,2));
 vec2 small=s2.xy*.78+(s3.xy*mat2(.80,.60,-.60,.80))*.44;
 vec2 S=s0.xy+s1.xy*mix(.85,1.1,gust)+small*rough,D=s0.zw+s1.zw+s2.zw*.6;
 vec2 broad=s0.xy+s1.xy*.8;
@c
 S/=max(vec2(.42),1.+D);
 vec2 u=(world.xz-WIN.xy)/WIN.z+.5,e=abs(u-.5);float inside=smoothstep(.5,.44,max(e.x,e.y));
 vec4 loc=vec4(0.),work=vec4(0.);
 if(inside>0.){loc=texture(localMap,u)*inside;work=texture(busy,u)*inside;S+=loc.yz*1.15;broad+=loc.yz;}
 float crown=0.;
 if(rain>.01){float fade=1.-smoothstep(.02,.075,px);if(fade>0.)S+=drops(world.xz,fade,crown);}
 float band=clamp(log2(max(.25,3.1416/px))+2.,0.,15.);int b0=int(band);
 float var=mix(lost[b0],lost[min(15,b0+1)],fract(band))*rough*rough*.75+.00008+rain*.004*smoothstep(.01,.1,px);
 float sg=sqrt(var);
 vec3 N=normalize(vec3(-S.x,1.,-S.y));
 float nv=dot(N,V);
 if(nv<.03){N=normalize(N+V*(.035-nv));nv=dot(N,V);}
 vec3 R=reflect(-V,N);
 // At a distance only the wave sides that face you are visible: they mirror higher sky.
 float lift=sg*1.35*(1.-nv)*(1.-nv);
 float under=smoothstep(.0,-.32,R.y);
 R.y=abs(R.y)+lift;R=normalize(R);
 float F=.02+.98*pow(max(0.,1.-nv),5.*exp(-2.4*sg))/(1.+20.*pow(sg,1.5));
 vec3 sky=domeSoft(R,sg*1.7+.004).rgb;
 sky+=flash*vec3(.55,.62,.85)*(.10+1.6*pow(max(0.,dot(R,flashDir)),9.));
 vec3 mirror=sky*mix(1.,.38,under);
 // Mirror image of floats and friends, bent by the same ripples.
 vec2 uv=gl_FragCoord.xy/screen,face=V.xz/max(1e-4,length(V.xz)),side=vec2(-face.y,face.x);
 vec2 N2=N.xz;float k=.62/(1.+dist*.13);
 vec2 mu=uv+vec2(-dot(N2,side),-abs(dot(N2,face))*.55-dot(N2,face)*.6)*k*vec2(screen.y/screen.x,1.);
 vec4 twin=textureLod(mirrorMap,mu,clamp(log2(1.+sg*90.),0.,4.));
@d
 mirror=mirror*(1.-twin.a)+twin.rgb;
 float open=shadowAt(world+vec3(0.,.02,0.),.0035);
 float sunUp=max(0.,lamp.y);
 vec3 day=lampColor*sunUp*.318*mix(.55,1.,open)+zenith*3.+flash*.12;
 // Light that comes back up out of the deep, richer through thin crests.
 // Shadows of the clouds travel over the open sea.
 float cloudy=shaded*smoothstep(35.,170.,dist);vec3 sunny=lampColor;
 if(cloudy>0.){sunny=mix(lampColor,lampRaw*texture(shadeMap,world.xz/32000.+.5).r,cloudy);day+=(sunny-lampColor)*sunUp*.318*mix(.55,1.,open);}
 vec3 body=tint*day*3.;
 float high=clamp((world.y+loc.x)/max(.16,hs*.55),-.6,1.5),facing=pow(max(0.,dot(normalize(vec3(-lamp.x,.0,-lamp.z)+1e-5),V)),3.);
 float thin=max(0.,high)*(.32+.9*facing)*(.35+1.3*length(broad));
 vec3 bright=pow(tint,vec3(.62))*vec3(.55,1.15,.95);
 body+=bright*(lampColor*.105*open*smoothstep(-.02,.25,lamp.y)+zenith*.36)*thin;
 body*=.80+.26*dot(N,normalize(vec3(-V.x*.3,1.,-V.z*.3)));
 // Look down through the surface.
 vec3 soft=normalize(vec3(-S.x*.75,1.,-S.y*.75)),T=refract(-V,soft,.75);
 float slant=1./max(.16,-T.y);vec3 below=body;
 // At a flat angle the surface is all mirror, and nobody sees the bottom.
 float seen_=smoothstep(.975,.90,F);
 if(seabed>.5&&seen_>0.){
   float d=max(SHALLOW,BED(world.xz)+world.y);
   for(int i=0;i<2;i++){vec2 q=world.xz+T.xz*slant*d;d=max(SHALLOW,BED(q)+world.y-REEF*(1.1*smoothstep(.52,.85,texture(laceMap,q*.047+.31).z)+.6*(texture(laceMap,q*.013).z-.5)));}
   vec2 bed=world.xz+T.xz*slant*d;float path=slant*d,rocky;vec3 ground=bedColor(bed,rocky);@e
   vec2 cu=(bed-WIN.xy)/WIN.z+.5,ce=abs(cu-.5);float cin=smoothstep(.5,.40,max(ce.x,ce.y));
   vec2 split=lamp.xz*.0016;float cl=clamp(log2(1.+px*slant*28.),0.,5.);
   vec3 net=vec3(1.);
   if(cin>0.&&sunUp>.04){net=vec3(textureLod(causticMap,cu+split,cl).r,textureLod(causticMap,cu,cl).r,textureLod(causticMap,cu-split,cl).r);net=mix(vec3(1.),net,cin);}
   vec3 lightDown=lampColor*sunUp*.318*mix(vec3(1.),net,sparkle*smoothstep(.05,.45,sunUp))*exp(-absorb*d/max(.35,lamp.y+.3))+zenith*1.9;
   vec3 through=exp(-absorb*path);
   below=ground*lightDown*through*.92+(body*1.15+tint*lampColor*sunUp*.06)*(1.-exp(-absorb.ggg*path*1.7-.09*path));below=mix(body,below,seen_);
 }
 // Hulls and paws under the surface, seen through the moving water.
 vec2 bent=uv+vec2(dot(N2-broad*-.3,-side),dot(N2,face)*.5)*(.10/(1.+dist*.35));
 vec4 deep=textureLod(sceneMap,bent,0.);
 if(deep.a<dist+.004)deep=textureLod(sceneMap,uv,0.);
 if(deep.a>dist&&deep.a<900.){
   float path=deep.a-dist;vec3 a=exp(-(absorb*1.6+.35)*path);
   below=mix(below,deep.rgb*a*.94+body*(1.-a),smoothstep(3.5,1.5,path));
 }
 vec3 col=mix(below,mirror,F);
 // Sun or moon on the waves: a wide path made of countless small mirrors.
 vec3 Hh=normalize(V+lamp);
 float nl=dot(N,lamp);
 if(nl>0.&&Hh.y>0.){
   float v2=var+.0000216+.00002*mist;vec2 h=Hh.xz/Hh.y,m=-N.xz/N.y;
   // Tilt relative to the resolved slope.
   vec2 q=h+m*-1.;q=h-(N.xz/N.y);
   float P=exp(-dot(q,q)/(2.*v2))/(6.2831853*v2),h4=Hh.y*Hh.y*Hh.y*Hh.y;
   float FH=.02+.98*pow(max(0.,1.-max(0.,dot(V,Hh))),5.);
   float spec=P*FH/(4.*h4*max(.12,nv+sg*.6));
   // Single facets flash on and off where a pixel holds only a few of them.
   vec2 cell=x*(px<.03?26.:9.)+vec2(0.,time*.7);vec2 id=floor(cell);
   float tw=hash(id+floor(time*5.+hash(id)*7.)*1.7),fl=smoothstep(.45,1.,tw)*2.4;
   spec*=mix(1.,.35+fl,sparkle*smoothstep(3.,14.,dist)*(1.-smoothstep(.5,3.,px)));
   vec3 g=sunny*spec*smoothstep(0.,.05,nl)*mix(.12,1.,open);@i
   float top=max(g.r,max(g.g,g.b));col+=g*(26./(26.+top));
 }
 // Foam. The maps know where crests broke and what they left behind.
 vec3 f=spumeAt(x);@ffloat fresh=f.x,thick=f.y,old=f.z,foam=0.,relief=1.;
 vec4 n1=texture(laceMap,x*.113+broad*.02),n2=texture(laceMap,x*.37+n1.zw*.16);
 if(max(old,fresh)>.004){
   float blur=smoothstep(.05,.7,px);
   // What is left of a breaker: a net whose holes grow until it falls apart.
   vec2 lw=vec2(w.x*.86,w.y)+broad*.12;
   vec4 n3=texture(laceMap,lw*.62+n1.zw*.13),n4=texture(laceMap,lw*1.73+n2.zw*.05),n5=texture(laceMap,x*4.3);
   float mesh=.52*n3.x+.40*n4.x+.26*(n1.z-.5)+.24*(n2.y-.5)+.12*n5.x;
   float gone=1.-smoothstep(.0,.92,old),lace=smoothstep(gone*.86-.02,gone*.86+.30,mesh+.06)*smoothstep(.0,.16,old);
   // Thick foam closes the holes and lies on the water as a bright cushion.
   float clump=.5*n2.y+.3*n4.y+.2*n5.y;
   // Pulled out along the wind, so it tears into strips instead of wearing thin everywhere.
   vec4 pull=texture(laceMap,vec2(w.x*.047,w.y*.21)+n1.zw*.07);
   float torn=1.5*(pull.w-.5)+.8*(n2.w-.5)+.9*(clump-.5),mat=smoothstep(.44,.92,thick*1.22+torn);
   lace*=clamp(.72+1.5*(pull.w-.5)+.6*(n1.w-.5),.12,1.);
   // The breaker itself tumbles: its lumps run along with the crest and roll over each other.
   vec2 run=vec2(w.x-mod(time*surf,1000.)-world.y*1.3,w.y);float back=mod(time*surf*.22,1000.);
   vec4 t1=texture(laceMap,(run+vec2(back,0.))*vec2(.093,.061)),t2=texture(laceMap,(run+vec2(back*1.5,0.))*.21+t1.zw*.09),t3=texture(laceMap,(run+vec2(back*2.,0.))*.67+t2.zw*.08);
   // Cushions with dark seams, small ones on top of large ones.
   float roll=.46*(1.-t1.x)*(.5+t1.y)+.34*(1.-t2.x)*(.5+t2.y)+.20*(1.-.8*t3.x),edge=smoothstep(.10,.46,fresh*1.15+(roll-.55)*.42+(t2.y-.5)*.16+(t3.y-.5)*.30+(n5.y-.5)*.16)*smoothstep(.02,.16,fresh);
   foam=max(max(lace*(.40+.45*old),mat*.94),edge);
   relief=mix(1.,.30+1.18*roll,edge*(1.-blur*.7))*mix(1.,.76+.52*clump+.16*pull.w,mat*(1.-edge)*(1.-blur*.6));
   // Faces turned away from the bright part of the sky are duller, also under grey clouds.
   relief*=clamp(1.02+.55*dot(broad,normalize(lamp.xz+1e-4)*-1.)-.10*length(broad),.70,1.18);
   // Far away one pixel holds foam and gaps together.
   float mean=clamp(max(fresh*1.1,max(thick*.85,old*old*.46)),0.,1.);
   foam=mix(foam,mean,blur*.85);
   // Air pushed under water shines blue-green around and below the white.
   float air=clamp(thick*.9+old*.32+fresh*.5,0.,1.)*(1.-foam);
   col=mix(col,mix(bright,vec3(dot(bright,vec3(.33))),.25)*day*1.02,air*.42);
   // Lumps throw small highlights and shadows.
   if(edge>0.&&dist<26.){
     // It stands above the water: bright on top, in its own shadow at the foot.
     vec2 p=x-vec2(0.,-4.97),d=along*.30,s=across*.30;
     float ahead=texture(foamNear,(p+d)/56.+.5).x-texture(foamNear,(p-d)/56.+.5).x,aside=texture(foamNear,(p+s)/56.+.5).x-texture(foamNear,(p-s)/56.+.5).x;
     vec2 tip=-(along*ahead+across*aside)*.75;
     N=normalize(N+vec3(tip.x,0.,tip.y)*edge);relief*=1.-.42*edge*smoothstep(0.,-.8,ahead)*(1.-roll*.6);
   }
 }
 if(inside>0.){
   vec4 m1=texture(laceMap,world.xz*.47+loc.yz*.03),m2=texture(laceMap,world.xz*1.63+m1.zw*.05),m3=texture(laceMap,world.xz*4.7);
   float c=loc.w,ln=.46*m1.x+.46*m2.x+.30*m3.x+.25*(m2.y-.3);
   foam=max(foam,smoothstep(1.02-c*.95,1.50-c*.6,ln+.20)*smoothstep(.02,.35,c)*(.62+.38*m3.y));
 }
 // Under a tornado: a dark, wind-beaten disc, a ring of foam, and streaks that spiral in.
 for(int i=0;i<3;i++)if(spout[i].z>.6){
   vec2 e=world.xz-spout[i].xy*1000.;float r=length(e)/(30.*spout[i].w);
   if(r<16.){
     float a=atan(e.x,e.y),w=log(r+.3),arms=.5+.5*sin(a*3.+w*6.+time*1.9),fine_=.5+.5*sin(a*11.+w*17.+time*3.1+n1.x*4.);
     float k=smoothstep(.6,1.,spout[i].z);
     foam=max(foam,k*(.50*exp(-(r-1.8)*(r-1.8)*.694)+.55*exp(-r*.24))*arms*fine_*(.25+1.1*n1.x));
   }
 }
@g
 foam=clamp(foam+crown*.22*(1.-old),0.,1.);
 vec3 white=(sunny*max(0.,.25+.75*dot(N,lamp))*.27*mix(.4,1.,open)*smoothstep(-.03,.1,lamp.y)+mix(domeAt(vec3(0.,1.,0.),6.).rgb*.45+domeAt(vec3(0.,.4,.917),6.).rgb*.30+domeAt(vec3(0.,.4,-.917),6.).rgb*.30,vec3(dot(zenith,vec3(.3,.5,.2))),.88)*2.35+flash*.2)*.86;
 white=mix(vec3(dot(white,vec3(.3,.5,.2))),white,.55)*1.72;
 col=mix(col,white*relief,foam*.95);
 // On warm nights disturbed plankton lights up.
 if(glow>.001){
   float stir=clamp(work.z*1.6+loc.w*1.4,0.,1.8)+foam*.45+smoothstep(.05,.30,length(loc.yz))*.9+smoothstep(.10,.34,length(S))*.16;
   float dots=smoothstep(.55,.9,texture(laceMap,world.xz*2.3+time*.01).y)*1.7+.35+.8*n2.x;
   col+=vec3(.010,.26,.42)*glow*stir*dots*(.65+.35*sin(time*2.+n1.w*20.));
 }
 float fog=1.-exp(-dist*(.000035+.0024*mist*mist+.0011*rain*rain));
 vec3 away=vec3(-V.x,.012,-V.z);vec3 air=domeSoft(normalize(away),.035).rgb;
 fog=max(fog,smoothstep(far*.45,far*.98,dist));
 col=mix(col,air+flash*vec3(.05,.06,.085),fog);
 o=vec4(min(col,vec3(60.)),0.);
}`
export const skyVS=`uniform mat4 inverseView;uniform vec2 lens;out vec3 dir;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);dir=mat3(inverseView)*vec3(p*lens,-1.);gl_Position=vec4(p,1.,1.);}`
export const skyFS=common+lookup+`
in vec3 dir;out vec4 o;uniform vec3 sun,lamp,lampColor;uniform float night,flash,time,bolt,crisp;uniform vec3 flashDir;uniform float seedB;uniform sampler2D skyMap,stormMap;uniform float twist;uniform vec2 screen;
float noise1(float x){float i=floor(x),u=fract(x);return mix(hash(vec2(i,seedB)),hash(vec2(i+1.,seedB)),u*u*(3.-2.*u))-.5;}
void main(){
 vec3 d=normalize(dir);vec3 q=vec3(d.x,max(d.y,.0005),d.z);
 vec4 s=crisp>.5?textureLod(skyMap,gl_FragCoord.xy/screen,0.):domeAt(q,.45);float solid=0.;if(twist>.5){vec4 t=textureLod(stormMap,gl_FragCoord.xy/screen,0.);s=vec4(s.rgb*t.a+t.rgb,s.a*t.a);solid=1.-t.a;}vec3 c=s.rgb;float clear=s.a*s.a;
 if(night<.99&&sun.y>-.02){
   float g=length(d-sun);
   c+=lampColor*(420.*(1.-smoothstep(.0052,.0064,g))+.9*exp(-g*52.)+.10*exp(-g*11.))*clear*step(0.,d.y+.004);
 }
 if(night>.01){
@n
   vec3 m=lamp;float g=length(d-m);
   vec3 a=normalize(cross(m,vec3(0.,1.,0.))),b=cross(a,m);vec2 p=vec2(dot(d,a),dot(d,b))/.021;float r=dot(p,p);
   if(r<1.3&&dot(d,m)>0.){
     float z=sqrt(max(0.,1.-r)),maria=.0,am=1.,fr=1.4;
     for(int i=0;i<4;i++){vec2 k=p*fr+3.7,i0=floor(k),u=fract(k);u=u*u*(3.-2.*u);maria+=am*mix(mix(hash(i0),hash(i0+vec2(1,0)),u.x),mix(hash(i0+vec2(0,1)),hash(i0+1.),u.x),u.y);am*=.5;fr*=2.1;}
     float face=.58+.55*smoothstep(1.15,.62,maria)*.9;
     c=mix(c,vec3(1.,.96,.88)*face*3.4*(.55+.45*z)*night,(1.-smoothstep(.93,1.02,r))*clear);
   }
   c+=vec3(.55,.68,.9)*night*clear*(.10*exp(-g*26.)+.018*exp(-g*7.));
@m
 }
 if(flash>.001){
   vec3 c0=c;float near=dot(q,normalize(vec3(flashDir.x,max(.12,flashDir.y),flashDir.z)));
   c+=flash*vec3(.55,.62,.85)*(.05+(1.-s.a*.7)*(1.5*pow(max(0.,near),14.)+.35*pow(max(0.,near),3.)));
   if(bolt>.01&&d.y<.30&&dot(d.xz,flashDir.xz)>0.){
     vec2 a=normalize(vec2(-flashDir.z,flashDir.x));float xx=dot(d.xz,a)/max(.2,dot(d.xz,normalize(flashDir.xz)));
     float yy=d.y*40.,path=noise1(yy)*.055+noise1(yy*2.7+9.)*.026+noise1(yy*7.+3.)*.010;
     float g=abs(xx-path*(1.-.3*smoothstep(.2,.3,d.y)));
     float fork=abs(xx-path-.10*smoothstep(.17,.02,d.y)*(.5+noise1(yy*3.+20.)));
     float wB=.0011;
     c+=bolt*vec3(.8,.88,1.)*(24.*exp(-g*g/(wB*wB))+2.2*exp(-g/.010)+(10.*exp(-fork*fork/(wB*wB*.4))+.7*exp(-fork/.007))*step(d.y,.17))*smoothstep(.30,.26,d.y);
   }
   c=mix(c,c0+flash*vec3(.03,.035,.05),solid*.9); // funnels stand dark against the flash
 }
 o=vec4(min(c,vec3(60.)),0.);
}`
// Rain streaks and snow flakes fill a box that moves with the viewer.
// Snowflakes, and the rain drops close enough to see one by one. A drop is a lens that falls
// past an open shutter: a clear line, darker at the sides, that beats because the drop wobbles.
export const fallVS=common+lookup+`
uniform mat4 viewProjection;uniform vec3 eye,push,moved,color,lampColor,lamp;uniform float time,snow,heavy,flash;
out vec2 st;out float fade;flat out vec3 tone;flat out vec2 trait;
void main(){
 float id=float(gl_InstanceID);vec2 c=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:-1.);
 vec3 h=vec3(hash2(vec2(id,1.7)),hash(vec2(id,9.1))),box=snow>.5?vec3(14.,8.,14.):vec3(15.,9.,15.);
 // Many small drops, few big ones. Big ones fall faster and are pushed aside less.
 float big=pow(hash(vec2(id,4.3)),3.4-1.6*heavy),v0=mix(5.4,9.3,big);
 vec3 v=vec3(push.x,snow>.5?-(.75+.6*h.z):-v0,push.z);
 vec3 p=h*box+vec3(moved.x,v.y*time,moved.z);
 if(snow>.5)p.xz+=vec2(sin(time*1.3+id),cos(time*1.1+id*1.7))*.22;else v.xz*=1.25-.5*big;
 p=mod(p-eye+box*.5,box)-box*.5+eye;p.y+=1.6;
 vec3 view=p-eye;float dist=length(view);
 vec3 up=snow>.5?vec3(0.,1.,0.):normalize(v),side=normalize(cross(up,view));
 if(snow>.5)up=normalize(cross(view,side));
 // Closer than about a metre a drop is out of focus: wide and faint.
 float real=mix(.0007,.0026,big),soft=real+.0052*smoothstep(1.5,.45,dist),w=max(soft,.00062*dist),l=length(v)*.0145+real;
 if(snow>.5){w=.010+.013*h.x;l=w;}
 st=c;trait=vec2(id,smoothstep(1.6,.7,dist));
 fade=smoothstep(.30,.75,dist)*smoothstep(box.x*.5,box.x*.34,dist)*(snow>.5?1.:min(1.,real/w*1.25));
 tone=snow>.5?color*(1.+flash*2.):domeSoft(normalize(vec3(-view.x,dist*.75,-view.z)),.8).rgb*1.12+domeSoft(normalize(vec3(view.x,.05*dist,view.z)),.2).rgb*.22+lampColor*step(0.,lamp.y)*.05*h.y*h.y+flash*.45;
 gl_Position=viewProjection*vec4(p+side*c.x*w+up*c.y*l,1.);
}`
export const fallFS=`in vec2 st;in float fade;flat in vec3 tone;flat in vec2 trait;out vec4 o;uniform float snow;
void main(){
 if(snow>.5){o=vec4(tone,smoothstep(1.,.25,length(st))*fade);return;}
 float x=abs(st.x),body=1.-smoothstep(.55,1.,x),beat=.86+.14*sin(st.y*9.+trait.x),core=smoothstep(.55,.0,abs(st.x+.18));
 float ends=1.-smoothstep(.55,1.,abs(st.y));
 o=vec4(tone*mix(mix(.55,1.35,core)*beat,1.,trait.y),(mix((.42+.40*core)*body,.34*exp(-3.*x*x)*(1.-x*x),trait.y))*ends*fade);
}`
// Bloom, filmic colour and a trace of dither.
export const downFS=`uniform sampler2D a;uniform vec2 texel;uniform float first;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy*texel;vec2 t=texel*.5;vec3 s=vec3(0.);float w=0.;
 for(int i=0;i<4;i++){vec3 c=textureLod(a,u+t*vec2(i&1?1.:-1.,i>1?1.:-1.),0.).rgb;float k=first>.5?1./(1.+max(c.r,max(c.g,c.b))*.12):1.;s+=c*k;w+=k;}
 o=vec4(s/w,1.);}`.replaceAll('i&1?','(i&1)==1?')
export const upFS=`uniform sampler2D a;uniform vec2 texel;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy*texel;vec3 s=vec3(0.);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=textureLod(a,u+vec2(x,y)*texel*1.1,0.).rgb*float((2-abs(x))*(2-abs(y)));
 o=vec4(s/16.,1.);}`
export const finishFS=`uniform sampler2D a,b,rays;uniform vec3 rayColor;uniform float exposure;uniform vec2 size;uniform vec4 warm;out vec4 o;
vec3 film(vec3 v){ // ACES fit by Stephen Hill, as used by three.js
 v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v;
 v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);
 return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
void main(){vec2 u=gl_FragCoord.xy/size;
 if(warm.z>0.){vec2 k=(u-warm.xy)/warm.z;k.x*=size.x/size.y;float t=warm.w,m=smoothstep(.62+.12*k.y,.0,abs(k.x))*smoothstep(-.35,.35,k.y)*smoothstep(2.1,.5,k.y);
  if(m>0.)u+=m*warm.z*.0065*vec2(sin(k.y*17.-t*9.+3.*sin(k.x*9.+t*1.7))+.6*sin(k.y*37.-t*15.+k.x*23.),.6*sin(k.x*25.+k.y*13.-t*11.));}
 vec4 all4=textureLod(a,u,0.);vec3 c=min(max(all4.rgb,0.),60.);
 // Shafts of light hang in the distance, never in front of the floats.
 if(rayColor.x+rayColor.y>0.)c+=rayColor*textureLod(rays,u,0.).r*(1.-clamp(all4.a*4.,0.,1.));c=mix(c,textureLod(b,u,0.).rgb*.2,.09);
 vec2 q=u-.5;c*=1.-.22*dot(q,q);
 c=film(c*exposure);c=mix(1.055*pow(c,vec3(.41666))-.055,c*12.92,lessThanEqual(c,vec3(.0031308)));
 float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 o=vec4(c+(d-.5)/255.,1.);}`
