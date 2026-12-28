// The island: draws the land, its plants and rocks, and gives the water its shallow side.
// A file of its own (island.js) that is only fetched once somebody wants land in sight.
import {tree,shrub,tuft,broad,paint,LEAVES,type Model} from './grow'
import {boulder} from './stone'
import {ribs,RIDGES} from './ribs'
import {survey,SPAN,SIZE,NEAR,dice,smooth,clamp,type Plan} from './shape'
import {surfLoop,OUT,UP,PERIOD,COLS,ROWS} from './swash'
import {camp,hearth} from './camp'
import {dune,relief} from './dune'
import type {Graphics,Tex,Program} from './gl'
const DEEP=62 // how far below the sea it waits
const land=`
uniform sampler2D landMap;uniform vec4 place;uniform float rise,surge;
vec2 toLand(vec2 p){p-=place.xy;return vec2(p.x*place.z+p.y*place.w,p.y*place.z-p.x*place.w);}
vec2 toSea(vec2 q){return place.xy+vec2(q.x*place.z-q.y*place.w,q.x*place.w+q.y*place.z);}
`
// A repeating picture without the repetition: which piece of it is shown wanders with a slow, unrelated
// noise, and two neighbouring pieces melt into each other (after Inigo Quilez, "texture repetition").
const untiled=`
vec4 wild(sampler2D m,vec2 p,float k,float where,vec2 dx,vec2 dy){
 float i=where*13.,f=fract(i);i=floor(i);vec2 a=sin(vec2(3.1,7.7)*i)*.5,b=sin(vec2(3.1,7.7)*(i+1.))*.5;
 vec4 x=textureGrad(m,p*k+a,dx*k,dy*k),y=textureGrad(m,p*k+b,dx*k,dy*k);return mix(x,y,smoothstep(.25,.75,f-.12*dot(x-y,vec4(1.))));
}
`
// The waves on the shore come from swash.ts: one minute of one slice of beach, worked out once.
// Every place along the shore plays it a little earlier or later, and lets it reach a little
// further or less, so crests come in slanting and the edge of the water runs in tongues.
const shore=`
uniform sampler2DArray swash;
float lagAt(vec2 l){return 2.6*sin(l.x*.041+1.4*sin(l.y*.033))+1.2*sin(l.x*.093+2.1+.7*sin(l.y*.06))+.34*sin(l.x*.29+l.y*.17)+.13*sin(l.x*.83-l.y*.4);}
float tongue(vec2 l){return (1.+.17*sin(l.x*.19+1.1*sin(l.x*.07)+l.y*.05)+.09*sin(l.x*.47+l.y*.3+.8)+.035*sin(l.x*1.21+l.y))*(.55+.45*surge);}
float beach(float s){return s<0.?-3.*(1.-exp(s/39.)):.0769*s+.0016*s*s*exp(-s/9.);}
// a: depth, breaking, foam, how far the pattern has drifted. b: film, damp sand, speed up the beach, level.
void lap(vec2 l,float s,float lod,out vec4 a,out vec4 b){
 float k=s>0.?tongue(l):1.;vec2 u=vec2((s/k+${OUT}.)/${OUT+UP}.,(time-lagAt(l))/${PERIOD}.);
 a=textureLod(swash,vec3(u,0.),lod);b=textureLod(swash,vec3(u,1.),lod);
}
float levelOf(vec4 a,vec4 b,float s){return mix(b.a*surge*1.3,beach(s)+a.r,smoothstep(-5.,-1.3,s));}
float shoreAt(vec2 l){return textureLod(landMap,l/${SPAN}.+.5,0.).a+rise*8.;}
float calmAt(float s){return mix(.06,1.,smoothstep(1.,24.,-s));}
`
const waterParts:Record<string,string>={
v:land+'uniform sampler2D laceMap;uniform float time,strip;'+shore,
s:`
 if(strip>.5){rest=toSea(grid);step_=.5;r=length(rest-centre);}`,
a:` vec2 ll=toLand(rest);float s=-1e3,level=0.;
 if(max(abs(ll.x),abs(ll.y))<310.){s=shoreAt(ll);if(s>-58.&&s<17.){vec4 a_,b_;d*=calmAt(s);lap(ll,s,max(0.,log2(step_*8.)-.1),a_,b_);level=levelOf(a_,b_,s)*smoothstep(-58.,-47.,s)+a_.g*.30*(textureLod(laceMap,ll*.19+vec2(0.,time*.05),1.).w-.42);if(a_.r<.0025&&s>-1.2&&strip<.5)level-=.03;d.y+=level;}}`,
b:land+'uniform float strip,strips;uniform sampler2D ribMap;'+shore+`
uniform mat4 viewProjection;
float off=1e3,reefy=1.,hidden=0.,fine=0.;vec2 ll,inw=vec2(0.);vec4 A=vec4(0.),B=vec4(0.);
float floorAt(vec2 p){vec2 l=toLand(p);if(max(abs(l.x),abs(l.y))>310.)return depth;vec4 m=textureLod(landMap,l/${SPAN}.+.5,0.);float s=m.a+rise*8.;return mix(mix(-beach(s),-m.r-rise,smoothstep(-30.,-48.,s)),depth,smoothstep(58.,126.,-m.a));}
// The lace picture at a place on the water, with the footprint of the resting water. That keeps it
// sharp, and lets whole parts be skipped where there is no foam.
vec2 GX,GY;
`+untiled+`vec4 T_(vec2 p,float k){return textureGrad(laceMap,p*k,GX*k,GY*k);}
// Broken water: cushions of bubbles, small ones on top of large ones.
float churn(vec2 p){vec4 a=T_(p,.17),b=T_(p+a.zw*.26,.47);return .50*(1.-a.x)*(.55+.9*a.w)+.34*(1.-b.x)*(.5+b.y)+.16*T_(p+b.zw*.06,1.6).y;}
// Foam is a net that thins out: its holes grow as the bubbles burst.
float netOf(vec2 p,float C,out vec4 n2,out vec4 n3){
 vec4 n0=T_(p,.043),n1=wild(laceMap,p,.19,n0.z+.5*n0.w,GX,GY);n2=wild(laceMap,p+n1.zw*.127,.71,n1.w+n0.w,GX,GY);n3=T_(p+n2.zw*.026,2.3);
 float net=.52*n1.x+.50*n2.x+.30*n3.x+.24*(n2.y-.5)+.30*(n1.z-.5)+.16*(n3.y-.5),gone=1.-smoothstep(0.,1.12,C);
 return smoothstep(gone*.98-.03,gone*.98+.24,net+.10)*smoothstep(.06,.26,C);
}
`,
j:` ll=toLand(rest);GX=dFdx(ll);GY=dFdy(ll);
 if(max(abs(ll.x),abs(ll.y))<310.){
   off=-shoreAt(ll);reefy=smoothstep(26.,70.,off);
   if(strip>.5?off>29.5:strips>.5&&off<26.6&&ll.y>-44.)discard;
   if(off<58.){float w=length(fwidth(rest));lap(ll,-off,clamp(log2(w*8.),0.,4.),A,B);if(A.r<.0032&&off<1.2)discard;fine=1.-smoothstep(.015,.10,w);}
 }`,
c:` if(off<58.){
   // The slope of the shore wave, from its own height a step to each side.
   float s=-off,e=max(.14,px*.8),calm=calmAt(s),y0=levelOf(A,B,s);vec4 a_,b_;
   vec2 px_=ll+vec2(e,0.),pz_=ll+vec2(0.,e),sl,up_=vec2(shoreAt(ll+vec2(2.5,0.))-shoreAt(ll-vec2(2.5,0.)),shoreAt(ll+vec2(0.,2.5))-shoreAt(ll-vec2(0.,2.5)))*.2;
   inw=normalize(up_+1e-5);float sx=s+up_.x*e,sz=s+up_.y*e,L=clamp(log2(e*8.),0.,4.);
   lap(px_,sx,L,a_,b_);sl.x=levelOf(a_,b_,sx)-y0;lap(pz_,sz,L,a_,b_);sl.y=levelOf(a_,b_,sz)-y0;sl=clamp(sl/e,-1.1,1.1)*smoothstep(58.,47.,off);
   // Quick water is rough water.
   vec2 q=ll+inw*A.a;vec4 r1=texture(laceMap,q*.33+time*.01),r2=texture(laceMap,q*1.3-time*.013);
   sl+=((r1.zw-.5)*.11+(r2.wz-.5)*.12*fine)*(.25+min(1.2,abs(B.b)))*smoothstep(12.,3.,off)+((r2.zw-.5)*.9+(r1.wz-.5)*.6)*A.g;
   sl=vec2(sl.x*place.z-sl.y*place.w,sl.x*place.w+sl.y*place.z);
   S=S*mix(calm,1.,.45)+sl;D*=calm;broad=broad*calm+sl;
 }`,
// What stands on the shore, mirrored: look up the picture where the reflected ray meets the island.
d:` // Only a ray that heads for the island can show it.
 if(nv<.62&&dot(normalize(R.xz+1e-5),place.xy-world.xz)>-12.){
   float far_=max(8.,length(place.xy-world.xz)-76.);vec4 m=vec4(0.);
   for(int i=0;i<6;i++){
     vec3 r=normalize(R+vec3(0.,(float(i)-1.6)*(.6*sg+.004+.016*smoothstep(60.,20.,off)),0.));if(r.y<0.)continue;
     vec4 c=viewProjection*vec4(world+r*far_/max(.2,length(r.xz)),1.);vec2 u=c.xy/c.w*.5+.5;
     if(c.w>0.&&u.y<1.&&u.y>0.){vec4 k=textureLod(sceneMap,vec2(clamp(u.x,.002,.998),u.y),0.);
       // A float hides that part of the shore: take what stands beside it.
       for(int j=1;j<6&&k.a<900.;j++)k=textureLod(sceneMap,vec2(clamp(u.x+((j&1)==1?.05:-.05)*float(j),.002,.998),u.y),0.);
       if(k.a>900.)m+=vec4(k.rgb,(1000.-k.a)*.02);}
   }
   m*=(1.-.7*under)*smoothstep(.62,.48,nv)/6.;mirror=mirror*(1.-clamp(m.a,0.,1.))+m.rgb;hidden=m.a;
 }`,
i:'g*=1.-clamp(hidden*1.2,0.,1.);', // no sparkle from a sun behind the hill
e:`
   if(off<150.){
     vec2 l=toLand(bed);vec4 a=texture(laceMap,l*.021),b=texture(laceMap,bed*.6),c=texture(laceMap,l*2.1);
     float k=(1.-reefy)+.35*reefy*smoothstep(.62,.45,a.z);vec3 sand=mix(SAND(.25+.5*b.z+.3*(c.w-.5)),mix(vec3(.93,.785,.52),vec3(.83,.775,.64),smoothstep(3.,15.,off))*(.86+.22*b.z+.10*a.w),smoothstep(0.,8.,off));
     if(off<30.){
       sand*=mix(vec3(.62,.58,.52),vec3(1.),smoothstep(-1.,5.,off));
       // Ripples in the sand, foam that throws a shadow, and light gathered by the small waves.
       vec4 n2,n3;
       if(A.b>.05)sand*=1.-.32*netOf(ll+inw*A.a-vec2(lamp.x*place.z+lamp.z*place.w,lamp.z*place.z-lamp.x*place.w)*d/max(.35,lamp.y),A.b,n2,n3)*smoothstep(.03,.10,d);
       vec2 far_=abs(bed-WIN.xy)/WIN.z;if(max(far_.x,far_.y)>.36){vec4 g1_=texture(laceMap,l*.17+vec2(time*.017,time*.011)),g2_=texture(laceMap,l*.23-vec2(time*.013,-time*.015)+g1_.zw*.05);
       sand*=1.+(1.1*smoothstep(.35,1.25,g1_.x*g2_.x*2.4+.3*g2_.x)-.12)*sparkle*sunUp*smoothstep(.04,.35,d)*smoothstep(3.,1.2,d)*smoothstep(.36,.5,max(far_.x,far_.y));}
     }
     // Ripples the waves have combed into the sand. Their pattern lies along the shore; seen from the
     // steady sea above, not from the bent ray, it stays sharp. Two sizes take turns.
     if(off<46.){
     #define ALONG(q) atan(q.x,q.y+70.)*125.
     vec2 rest_=vec2(ALONG(ll),off),dx_=dFdx(rest_),dy_=dFdy(rest_),rc=vec2(ALONG(l),-shoreAt(l));
     vec4 h1=T_(l,.031),h2=T_(l+27.,.011);rc.y+=(h1.z-.5)*1.5+(h2.w-.5)*2.;rc.x+=(h1.w-.5)*1.2;
     vec4 rb=mix(textureGrad(ribMap,rc*vec2(.17,.21),dx_*.19,dy_*.19),textureGrad(ribMap,rc*vec2(.27,.34)+.37,dx_*.3,dy_*.3),smoothstep(.40,.60,h1.w*.6+h2.z*.4+.12*smoothstep(12.,2.,rc.y)));
     vec2 sunny_=normalize(vec2(lamp.x*place.z+lamp.z*place.w,lamp.z*place.z-lamp.x*place.w)+1e-4);
     float turn_=sunny_.y<0.?-1.:1.,relief_=dot(rb.gb*2.-1.,vec2(dot(sunny_,vec2(-inw.y,inw.x)),turn_*max(turn_*dot(sunny_,-inw),.72))),combed=smoothstep(.1,1.4,rc.y)*smoothstep(44.,27.,off)*mix(.48,.96,smoothstep(.34,.56,h2.w+.3*(h1.z-.5)));
     sand*=1.+combed*mix(.8,1.,smoothstep(4.,15.,dist))*(1.+.75*smoothstep(.9,2.6,d))*(clamp(-relief_*.80/max(.55,lamp.y*1.2),-.50,.55)+(rb.r-.33)*.46-(1.-rb.a)*.44+.05);
     }
     sand*=mix(vec3(1.),vec3(.56,1.06,1.03),smoothstep(.10,1.15,d));
     // Under a low sun the light still gets down there, from the whole sky and by bouncing between sand and surface.
     ground=mix(ground,sand,k)*mix(.45,1.,strip>.5?open:1.)*(1.+1.9*smoothstep(.45,.08,sunUp)*(1.-reefy));
   }`,
f:`if(off<58.)f*=calmAt(-off);`,
g:` if(off<30.){
   // Around stones the water never comes to rest.
   float stony=smoothstep(.30,.92,-texture(landMap,ll/${SPAN}.+.5).b),C=min(1.,A.b+stony*(.16+.42*min(1.,abs(B.b))+.35*A.g)*smoothstep(26.,16.,off)),Hs=A.r,v=B.b;vec4 n2,n3;vec2 q=ll+inw*A.a;
   float lace=netOf(q,C,n2,n3);lace*=mix(mix(.30,1.,smoothstep(.30,.72,.55*n3.x+.45*n2.x+.15*(n3.y-.5))),1.,smoothstep(.55,1.,C));float clump=.42*n2.y+.34*n3.y+.24*texture(laceMap,q*6.7).y;
   float big=texture(laceMap,q*.083+.3).z,mat=smoothstep(.66,1.10,C*1.02+1.2*(clump-.5)+1.2*(big-.5));
   // The wave that topples: lumps rolling over each other, running ahead with the front.
   // Two copies take turns, so that the lumps keep rolling forward without smearing.
   float lumps=.5,l0=.5,l1=.5;if(A.g>.012){
   float t0=fract(time*.55),t1=fract(time*.55+.5),turn_=abs(t0*2.-1.);vec2 sunward=vec2(lamp.x*place.z+lamp.z*place.w,lamp.z*place.z-lamp.x*place.w)*.10;
   l0=mix(churn(q-inw*t0*1.5),churn(q-inw*t1*1.5+3.7),turn_);l1=mix(churn(q-inw*t0*1.5+sunward),churn(q-inw*t1*1.5+3.7+sunward),turn_);lumps=l0;}
   float edge=smoothstep(.12,.46,A.g*1.30+(lumps-.5)*.75+(n3.y-.5)*.25)*smoothstep(.02,.16,A.g);
   // The very rim of a sheet that still climbs is a line of bubbles.
   float rim=smoothstep(.034,.008,Hs+.012*(n3.y-.5))*smoothstep(-.35,.25,v)*smoothstep(1.5,-.5,off)*smoothstep(.12,.42,C+.5*(n2.x-.2));
   float here=max(max(lace*(.55+.40*C),mat*.93),max(edge*.97,rim*.85));
   float blur=smoothstep(.05,.45,px);here=mix(here,clamp(C*.78+A.g*.6,0.,1.),blur*.85);
   foam=max(foam,here*(.93+.12*n3.y));
   // Bubbles hide the glint of the sun on the water below them.
   col=mix(col,min(col,vec3(1.2)),clamp(here*1.7,0.,1.));
   relief=mix(relief,mix((.66+.46*clamp((clump-.5)*2.7+.5,0.,1.))*(.80+.42*big),clamp((.46+.92*l0)*(1.+4.2*(l0-l1)*(1.-blur)),.30,1.25),edge)*(1.+.9*fine*(texture(laceMap,q*2.3+lamp.xz*.022).y-n3.y)+.6*(texture(laceMap,q*.71+n2.xy*.0+lamp.xz*.03).y-texture(laceMap,q*.71).y)),step(.01,here));
 }`}
// Warm nights: plankton lights up where the water is stirred.
const glowing=`if(glow>.001){
 float quick=off<58.?smoothstep(.03,.55,A.g)*1.7+min(1.,A.b)*.35+smoothstep(.35,1.6,abs(B.b))*.25*smoothstep(9.,2.,off):0.;
 float stir=clamp(work.z*1.6+loc.w*1.4,0.,1.8)+foam*.30+smoothstep(.05,.30,length(loc.yz))*.9+smoothstep(.12,.40,length(S))*.07+quick;
 // Single specks that flare up and die away.
 vec2 at_=ll+inw*A.a,g=at_*11.,i=floor(g);float k=hash(i),flare=pow(max(0.,sin(time*(1.1+1.9*hash(i+3.))+k*40.)),6.),w=max(.10+.08*k,px*11.);vec2 o_=g-i-.5-.6*(vec2(hash(i+7.),hash(i+13.))-.5);float speck=exp(-dot(o_,o_)/(w*w))*min(1.,.05/(w*w));
 vec4 b1=texture(laceMap,at_*vec2(.31,.55)),b2=texture(laceMap,at_*1.7+b1.zw*.2);float patchy=.12+2.3*b1.y*b1.w+.75*b2.x*b2.y;col+=mix(vec3(.004,.10,.34),vec3(.015,.36,.62),clamp(stir*patchy,0.,1.))*glow*stir*patchy*.34+vec3(.05,.55,.80)*glow*speck*flare*(.10+1.6*min(1.2,stir))*step(.45,k)*1.5;
}`
const sandy=`
#define SAND(t) mix(vec3(.63,.47,.245),vec3(.935,.775,.485),clamp(t,0.,1.))
`
const model=`
layout(location=0) in vec4 a0;layout(location=1) in vec4 a1;layout(location=2) in vec4 a2;layout(location=3) in vec4 i0;layout(location=4) in vec4 i1;
uniform mat4 viewProjection;uniform vec3 eye,lamp,lampColor,lampRaw,zenith;uniform float time,haze,gust,shaded,flash;uniform sampler2D shadeMap,probe;uniform vec2 breeze;
out vec3 wp,nn,air,sun,up,low;out vec4 tv;out vec2 st;out float fog;flat out float seed;
void lightUp(){
 vec3 v=wp-eye;float d=length(v),az=atan(v.x,-v.z)*.15915494+.5;fog=1.-exp(-d*(.00006+haze));air=textureLod(probe,vec2(az,.16667),0.).rgb+flash*vec3(.05,.06,.085);
 sun=mix(lampColor,lampRaw*(.45*smoothstep(.0,.3,length(lampColor)/max(.001,length(lampRaw)))+.55*textureLod(shadeMap,wp.xz/32000.+.5,0.).r),shaded*smoothstep(35.,170.,d))*.318*smoothstep(-.02,.03,lamp.y);
 up=textureLod(probe,vec2(.5,.83333),0.).rgb+lampColor*max(0.,lamp.y)*.012+flash*vec3(.10,.12,.16);low=textureLod(probe,vec2(az+.5,.5),0.).rgb;
}
void finish(vec3 l,vec3 n){ // from the island's own axes to the sea's
 wp=vec3(toSea(l.xz),l.y+rise).xzy;nn=vec3(n.x*place.z-n.z*place.w,n.y,n.x*place.w+n.z*place.z);
 gl_Position=viewProjection*vec4(wp,1.);lightUp();
}
vec2 spin(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
`
// The light of the sky, read once for each picture: haze at the horizon, sky behind you, sky overhead.
const probeFS=`
out vec4 o;void main(){
 float a=(gl_FragCoord.x/16.-.5)*6.2831853;vec3 d=vec3(sin(a),0.,-cos(a)),c;
 if(gl_FragCoord.y<1.)c=domeSoft(normalize(d+vec3(0.,.012,0.)),.035).rgb;
 else if(gl_FragCoord.y<2.){c=domeAt(normalize(d+vec3(0.,.35,0.)),7.).rgb;c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),.25);}
 else{c=domeAt(vec3(0.,1.,0.),7.5).rgb*1.75;c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),.30);}
 o=vec4(c,1.);
}`
const grains=`
float h1(ivec2 c,int m){c=(c%m+m)%m;uint n=uint(c.x)*1597334677u^uint(c.y)*3812015801u^uint(m)*977u;n=(n^(n>>15u))*2246822519u;n^=n>>13u;n*=3266489917u;return float((n^(n>>16u))&65535u)/65535.;}
float value(vec2 p,int m){p*=float(m);ivec2 c=ivec2(floor(p));vec2 u=fract(p);u=u*u*u*(u*(u*6.-15.)+10.);return mix(mix(h1(c,m),h1(c+ivec2(1,0),m),u.x),mix(h1(c+ivec2(0,1),m),h1(c+ivec2(1,1),m),u.x),u.y);}
float pits(vec2 p,int m){p*=float(m);ivec2 c=ivec2(floor(p));vec2 q=fract(p);float d=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 t=ivec2(x,y);vec2 r=vec2(t)+vec2(h1(c+t,m),h1(c+t+ivec2(71,13),m))-q;d=min(d,length(r)/(.35+.65*h1(c+t+ivec2(5,37),m)));}return smoothstep(.0,.75,d);}
`
// The skin of granite in one repeating picture: slope in red and green, height in blue, grain in alpha.
const skinFS=`
out vec4 o;
`+grains+`float skin(vec2 p){
 vec2 w=p+vec2(value(p,5),value(p+.4,5))*.06;
 return .40*value(w,4)+.24*value(w,9)+.15*value(w,19)+.10*value(p,41)+.06*value(p,87)+.035*value(p,173)-.16*(1.-pits(w,13))*value(p+.2,3)-.07*(1.-pits(p,37));
}
void main(){
 vec2 p=gl_FragCoord.xy/512.;float e=1./512.,h=skin(p);vec2 g=vec2(skin(p+vec2(e,0.))-skin(p-vec2(e,0.)),skin(p+vec2(0.,e))-skin(p-vec2(0.,e)))*.5/e;
 o=vec4(.5+g*.045,clamp(h*1.25+.10,0.,1.),.45*value(p,211)+.35*value(p,120)+.2*h1(ivec2(gl_FragCoord.xy),512));
}`
// Bark in one repeating picture: slope across and along, height, tone. First the palm, eight rings to a picture:
// each ring a worn step with the scar of a fallen frond, split lengthwise. Then the furrowed bark of the other trees.
const barkFS=`
out vec4 o;uniform float kind;
`+grains+`
float grain(vec2 p,int a,int b){vec2 q=p*vec2(a,b);ivec2 c=ivec2(floor(q)),m=ivec2(a,b);vec2 u=fract(q);u=u*u*(3.-2.*u);
 #define G(i,j) h1(ivec2((c.x+i)%m.x,(c.y+j)%m.y),4096)
 return mix(mix(G(0,0),G(1,0),u.x),mix(G(0,1),G(1,1),u.x),u.y);}
vec2 bark(vec2 p){
 if(kind<.5){
  float y=p.y*8.+.42*(grain(p,3,8)-.5)+.22*(grain(p,9,16)-.5)+.10*sin(p.x*6.2832),k=fract(y),n=floor(y);
  float wear=smoothstep(.25,.65,grain(p+.37,4,8)),lip=smoothstep(.0,.13,k)*(1.-.62*smoothstep(.12,1.,k)),scar=smoothstep(.11,.03,abs(k-.05))*(.4+.6*wear);
  float split=abs(grain(p+vec2(.05*(grain(p,6,24)-.5),0.),17,5)-.5)*2.,gash=smoothstep(.16,.02,split)*smoothstep(.40,.62,grain(p+.71,7,13));
  float fibre=.6*grain(p,64,9)+.4*grain(p,128,21);
  return vec2(.16+.56*lip*(.55+.45*wear)+.20*(fibre-.5)+.12*grain(p,13,24)-.22*scar-.42*gash,.50+.45*(grain(p+.2,5,9)-.5)+.30*(fibre-.5)+.22*lip-.35*scar-.40*gash);
 }
 vec2 q=p+vec2(.085*(grain(p,5,4)-.5)+.035*(grain(p,11,9)-.5),0.);
 float a=abs(grain(q,11,3)-.5)*2.,b=abs(grain(q+.31,17,5)-.5)*2.,ridge=smoothstep(.03,.42,min(a,b*1.25)),across=smoothstep(.10,.02,abs(grain(p+vec2(0.,.03*grain(p,20,8)),6,22)-.5))*ridge;
 float fibre=.6*grain(p,70,11)+.4*grain(p,140,30);
 return vec2(.12+.68*ridge*(.72+.28*grain(p,9,12))-.20*across+.14*(fibre-.5),.30+.40*ridge+.30*(fibre-.5)-.22*across+.25*(grain(p+.6,4,5)-.5));
}
void main(){
 vec2 p=gl_FragCoord.xy/512.,e=vec2(1./512.,0.),h=bark(p);
 o=vec4(.5+vec2(bark(p+e).x-bark(p-e).x,bark(p+e.yx).x-bark(p-e.yx).x)*256.*.020,h);
}`
const groundVS=model+relief+`uniform sampler2D laceMap;
void main(){
 vec2 l=a0.xy;if(patchy>.5)l=toLand(plot.xy+a0.xy);
 vec4 m=textureLod(landMap,l/${SPAN}.+.5,0.);st=l;tv=vec4(0.);seed=0.;float y=m.r;
 // Near the chairs heaps and hollows are real. They fade out towards the edge of this piece and on wet sand.
 if(patchy>.5){plotAt(l);duneFrom(whereAt(l,laceMap));y+=highAt(l,3.5)*plotShare()*smoothstep(6.,9.5,m.a+rise*8.)*(1.-m.b);}
 finish(vec3(l.x,y,l.y),vec3(0.,1.,0.));
}`
// Wood is a flat strip turned towards the eye and shaded as round. Leaves hang on cards that
// turn around their own stem (the way mote draws its trees).
const leafVS=model+`
uniform float lay;uniform vec2 core; // middle of the crown, and its size
void main(){
 int k=gl_VertexID&3;float v=float(k>>1),u=float(k&1),leafy=step(a1.w,-.5);
 vec3 a=a0.xyz,b=a1.xyz;float s=i0.w;
 a.xz=spin(a.xz,i1.x);b.xz=spin(b.xz,i1.x);
 vec2 wind=vec2(breeze.x*place.z+breeze.y*place.w,breeze.y*place.z-breeze.x*place.w);
 // Every point sways by its own height above the root, so the root itself never moves.
 float ph=time*(.9+.5*i1.y)+i0.x*.11+i0.z*.07,full=core.x+core.y*.8;
 #define SWAY(c) wind*gust*max(0.,c.y)*max(0.,c.y)/(full*full)*core.y*.11*(1.+.8*sin(ph)+.35*sin(ph*2.7+c.x))*(1.-lay)
 a.xz+=SWAY(a);b.xz+=SWAY(b);
 b.y+=leafy*a0.w*gust*sin(time*(2.7+2.*a2.y)+a2.z*31.)*mix(.11,.05,lay);
 vec3 lift=vec3(i1.z,0.,i1.w)*(1.-lay);float ya=a.y,yb=b.y;
 a=i0.xyz+s*(a+lift*a.y);b=i0.xyz+s*(b+lift*b.y);
 // Creepers follow the ground under each leaf instead of standing out of it like a board.
 if(lay>.5){a.y=textureLod(landMap,a.xz/${SPAN}.+.5,0.).r+.03+ya*s;b.y=textureLod(landMap,b.xz/${SPAN}.+.5,0.).r+.03+yb*s;}
 vec3 p=mix(a,b,v),e=vec3(toLand(eye.xz),eye.y-rise).xzy,t=b-a,w=cross(p-e,t);w/=max(1e-4,length(w));
 // Their leaves lie down, half turned towards you.
 if(lay>.5){vec3 g=normalize(vec3(t.z,0.,-t.x)+1e-5);w=normalize(w*.55+g*(dot(g,w)<0.?-1.:1.));}
 float wide=leafy>.5?a0.w:mix(a0.w,a1.w,v)*2.;
 p+=w*(u-.5)*wide*s;
 vec3 mid=vec3(i0.x,i0.y+core.x*s,i0.z),o=(p-mid)/(core.y*s);
 vec3 face=normalize(cross(t,w));if(dot(face,e-p)<0.)face=-face;
 vec3 n=leafy>.5?normalize(normalize(o*vec3(1.,1.25,1.)+vec3(0.,.25,0.))+face*.28+vec3(a2.y-.5,a2.z-.5,a2.y-a2.z)*.55):normalize(face+w*(u-.5)*1.7);
 st=vec2(u,1.-v);tv=vec4(leafy>.5?a2.w:-1.,a2.x,smoothstep(.15,1.05,length(o))*.75+.25*smoothstep(-.9,.6,o.y),i1.y);seed=a2.y;
 finish(p,n);
}`
const palmVS=model+`
void main(){
 // a0: place, part (0 trunk, 1 frond, 2 nut). a1: normal, age. a2: picture place, swing.
 float H=i0.w,s=i1.z,L=length(i1.xy);vec3 p,n=a1.xyz;
 vec2 wind=vec2(breeze.x*place.z+breeze.y*place.w,breeze.y*place.z-breeze.x*place.w)*gust;
 float ph=time*1.05+i1.w*40.+i0.x*.1,bend=.5+.5*sin(ph)+.25*sin(ph*2.3);
 vec2 lean=i1.xy+wind*.030*bend*step(1.,H);
 #define STEM(t) vec3(lean.x*H*pow(t,1.75),H*(t-.16*L*L*t*t),lean.y*H*pow(t,1.75))
 if(a0.w<-.5){vec3 c=a0.xyz;c.xz=spin(c.xz,i1.w*61.);n.xz=spin(n.xz,i1.w*61.);c.y-=dot(c.xz,lean)*.55;p=c*s;}
 else if(a0.w<.5){
   float t=a0.y;p=STEM(t);float around_=atan(a0.z,a0.x),r=(mix(.160,.092,smoothstep(0.,.85,t))+.16*exp(-t*H*2.9)*(1.+.22*sin(around_*5.+i1.w*30.))+.035*smoothstep(.95,1.,t))*(.85+.3*fract(i1.w*13.7))*mix(.42,1.,smoothstep(1.,6.,H));
   p.xz+=a0.xz*r*(1.+.030*sin(t*H*25.76));p.xz+=vec2(sin(t*4.4+i1.w*9.),cos(t*3.7+i1.w*5.))*.10*t*(1.-t)*4.;n=normalize(vec3(a0.x,-.2*dot(lean,a0.xz),a0.z));
 }else{
   vec3 c=a0.xyz;c.xz=spin(c.xz,i1.w*61.);n.xz=spin(n.xz,i1.w*61.);
   float o=length(c.xz);vec2 out_=c.xz/max(.01,o);
   if(a0.w<1.5){
     float f=a2.z,g=dot(out_,wind);
     c.y+=o*o*.016*gust*sin(time*(1.7+f)+f*40.)+o*.05*gust*sin(time*3.1+f*17.+o*2.)*(a2.x-.5);
     c.xz+=wind*o*.075*(.75+.4*sin(ph+f*9.));c.y-=o*.035*max(0.,-g);
   }
   // The crown tips over with the end of the stem.
   c.y-=dot(c.xz,lean)*.55;p=STEM(1.)+c*s;
 }
 st=a2.xy;tv=vec4(a0.w,a1.w,a2.w,i1.w);seed=a2.z;
 finish(i0.xyz+p,n);
}`
const rockVS=model+`
void main(){
 vec3 p=a0.xyz,n=a1.xyz;p.y*=i1.z;n.y/=i1.z;
 float t=i1.y,c=cos(t),s=sin(t);p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);
 p.xz=spin(p.xz,i1.x);n.xz=spin(n.xz,i1.x);
 st=vec2(0.);tv=vec4(i0.w,i1.w,a0.w,a1.w);seed=i1.w;finish(i0.xyz+p*i0.w*.5,normalize(n));
}`
const seen=`
in vec3 wp,nn,air,sun,up,low;in vec4 tv;in vec2 st;in float fog;flat in float seed;out vec4 o;
uniform vec3 eye,lamp;uniform float time,wet,snowed;uniform sampler2D laceMap;
uniform sampler2DShadow landShadow;uniform mat4 landLight;uniform float landLit;
`+hearth+`float openAt(vec3 p,float soft){
 vec2 l=toLand(p.xz);vec3 s=(landLight*vec4(l.x,p.y-rise,l.y,1.)).xyz*.5+.5;
 if(max(abs(s.x-.5),abs(s.y-.5))>.499||s.z>1.)return 1.;
 float t=0.;// a fixed star of taps: turning it from pixel to pixel shows as a weave
 for(int i=0;i<TAPS;i++){float r=sqrt((float(i)+.5)/float(TAPS)),b=float(i)*2.39996;t+=texture(landShadow,vec3(s.xy+vec2(cos(b),sin(b))*r*soft,s.z-.0012));}
 return mix(1.,t/float(TAPS),landLit)*groupOpen(p);
}
vec3 around(vec3 N,vec3 ground){return mix(ground,mix(low,up,smoothstep(-.1,.9,N.y)),smoothstep(-.8,.35,N.y));}
void done(vec3 c,float a){o=vec4(min(mix(c,air,fog),vec3(60.)),a);}
`
const bump=`
// Tilts the surface along the slope of a height that is only known point by point.
vec3 dent(vec3 N,float H){
 vec3 x=dFdx(wp),y=dFdy(wp),a=cross(y,N),b=cross(N,x);float d=dot(x,a);
 vec3 g=sign(d)*(dFdx(H)*a+dFdy(H)*b),M=normalize(abs(d)*N-g);return all(lessThan(abs(M),vec3(2.)))?M:N;
}
`
const granite=bump+`
// Granite: grey and rose, combed by rain, dark where water runs, darker where the sea reaches.
uniform sampler2D skinMap;
vec4 skinAt(vec3 p,vec3 w,float k,out vec3 g){
 vec4 x=texture(skinMap,p.zy*k+.13),y=texture(skinMap,p.xz*k+.41),z=texture(skinMap,p.xy*k+.77);
 g=w.x*vec3(0.,x.g-.5,x.r-.5)+w.y*vec3(y.r-.5,0.,y.g-.5)+w.z*vec3(z.r-.5,z.g-.5,0.);return x*w.x+y*w.y+z*w.z;
}
float cave=1.,rib=0.; // how open the place lies, and how much it is an edge: known for boulders only
vec3 stoneAt(vec3 p,inout vec3 N,float h,out float gloss){
 vec3 w=abs(N);w=w*w*w;w/=w.x+w.y+w.z;
 vec3 gA,gB;vec4 sA=skinAt(p,w,.115,gA),sB=skinAt(p.zxy+7.3,w.zxy,.47,gB);gB=gB.yzx;
 vec4 a=texture(laceMap,p.zy*.047)*w.x+texture(laceMap,p.xz*.047)*w.y+texture(laceMap,p.xy*.047)*w.z,e=texture(laceMap,p.zy*.21+a.zw*.3)*w.x+texture(laceMap,p.xz*.21+a.zw*.3)*w.y+texture(laceMap,p.xy*.21+a.zw*.3)*w.z;
 float side=1.-w.y,b=sA.b,f=sB.b,hollow=1.-cave;
 // Broad washes of colour: rose and ochre granite, bleached where sun and rain reach it.
 vec3 c=mix(vec3(.60,.475,.39),vec3(.74,.645,.555),smoothstep(.30,.62,a.z+.25*(e.z-.5)));
 c=mix(c,vec3(.74,.52,.37),smoothstep(.46,.70,a.w+.3*(e.w-.5))*.65);
 c=mix(c,vec3(.87,.81,.735),(.55*smoothstep(.45,.95,w.y)+.75*rib*rib)*(.55+.6*e.z));
 // Crystals: small light and dark grains, only to be seen close by.
 c*=.82+.22*b+.14*f+(sB.a-.5)*.40;
 float close=smoothstep(14.,5.,distance(eye,wp));if(close>0.){vec3 gC;vec4 sC=skinAt(p.yzx+3.1,w.yzx,2.3,gC);c*=1.+close*((sC.b-.5)*.24+(sC.a-.5)*.62);gB+=gC.zxy*.8*close;}
 // Water runs down the valleys and leaves them dark; it also draws long tongues from the top.
 float hang=dot(p.xz,vec2(.23,.19))+a.z*.30,streak=smoothstep(.50,.68,.60*texture(laceMap,vec2(hang,p.y*.010)).z+.40*texture(laceMap,vec2(hang*3.1,p.y*.022)).w+.12*(e.z-.5))*side;
 c=mix(c,vec3(.135,.112,.095),clamp(streak*.55+smoothstep(.22,.85,hollow)*(.40+.35*e.w),0.,.68));
 c*=mix(vec3(1.),vec3(.84,.70,.59),smoothstep(.05,.5,hollow)*.7);
 // Lichen: grey-green and orange crusts on top, where it stays dry.
 float dry=smoothstep(1.2,2.4,h)*smoothstep(.75,.25,side);
 c=mix(c,vec3(.60,.60,.47),smoothstep(.60,.68,a.w*.5+e.x*.35+f*.15)*dry*.55);c=mix(c,vec3(.74,.40,.10),smoothstep(.66,.72,e.w*.6+e.x*.3+f*.12)*dry*.55);
 // Above the water a pale line of salt; below it weed and algae, never dry.
 c=mix(c,vec3(.80,.75,.68),smoothstep(.34,.0,abs(h-1.02-.35*(e.z-.5)))*.38);
 float tide=smoothstep(.66,.34,h+.45*(e.z-.5)+.16*(f-.5));
 c=mix(c,mix(vec3(.050,.046,.030),vec3(.100,.108,.042),smoothstep(.4,.7,f))*(.6+.8*f),tide*.84);gloss=max(tide*.8,wet*.7);
 vec3 g=gA*.40+gB*.30*(1.-.6*w.y);N=normalize(N-(g-N*dot(g,N)));
 return c;
}`
const groundFS=seen+untiled+granite+shore+sandy+`
uniform sampler2D nearMap;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
// Loose things on the sand: x where, y what tone, z how it is rounded.
vec3 bits(vec2 l,float size,float share,float r){
 vec2 c=floor(l/size);float h=h1(c);if(h>share)return vec3(0.);
 vec2 o=vec2(h1(c+7.1),h1(c+3.7)),q=(l/size-c-.25-.5*o);float t=h1(c+1.3)*6.283;q=vec2(q.x*cos(t)-q.y*sin(t),(q.x*sin(t)+q.y*cos(t))*(1.1+1.3*o.x));
 float d=length(q)/(r*(.6+.8*o.y));return vec3(smoothstep(1.,.8,d),h1(c+9.),1.08-.28*d*d);
}
`+relief+`uniform float strips,glow;vec3 sunk=vec3(0.,1.,0.);
// Does a heap stand between this place and the light? A few steps along the ground tell.
float clear_(vec2 st,vec3 l,float lod){vec2 d=vec2(l.x*place.z+l.z*place.w,l.z*place.z-l.x*place.w);float r=length(d);d/=r;float t=max(.05,l.y/r),h=highAt(st,lod),o=0.;for(int i=0;i<5;i++){float s=.022*exp2(float(i)*.95);o=max(o,(highAt(st+d*s,lod+.4*float(i))-h-t*s)/(.004+.05*s));}return 1.-clamp(o,0.,1.);}
vec4 T0(vec2 p,float k){return texture(laceMap,p*k);}
void main(){
 plotAt(st);if(patchy<.5&&onPlot(.25))discard;
 vec2 u=st/${SPAN}.+.5,k=vec2(1./${SPAN}.,0.);if(strips>.5&&texture(landMap,u).a<-3.)discard;vec4 m=max(texture(landMap,u),vec4(-1e4,0.,0.,-1e4)),by=texture(nearMap,u);
 vec2 fall=vec2(texture(landMap,u-k).r-texture(landMap,u+k).r,texture(landMap,u-k.yx).r-texture(landMap,u+k.yx).r)*.5;
 vec2 X_=dFdx(st),Y_=dFdy(st),st2=vec2(st.x*.788-st.y*.616,st.x*.616+st.y*.788);
 vec4 a=.5*(texture(laceMap,st*.037)+texture(laceMap,st2*.0231+.3));a.zw=(a.zw-.5)*1.4+.5;
 vec4 b=wild(laceMap,st+a.zw*.95,.21,a.w,X_,Y_),f=wild(laceMap,st2,1.7,b.z*.7+a.z,X_,Y_),t=wild(laceMap,st,7.3,b.w+a.w*.6,X_,Y_);
 float h=m.r+rise,s=m.a+rise*8.,px=length(fwidth(st)),fine=1.-smoothstep(.012,.07,px),mid_=1.-smoothstep(.06,.35,px),reach=max(.3,tongue(st)),up_=s/reach;
 vec4 A=vec4(0.),B=vec4(0.);if(s>-6.&&s<18.)lap(st,s,clamp(log2(px*8.),0.,4.),A,B);
 float film=B.r*smoothstep(14.,12.,up_),damp=max(B.g*.92,smoothstep(8.6,6.2,up_+1.1*(b.z-.5)+.5*(f.w-.5))*.82);
 // Warm sand: paler where it is dry and blown, golden and firm further down.
 float tone=.42+.26*b.z+.18*(f.w-.5)+.22*(a.z-.4)+.18*(t.w-.5)*fine;
 vec3 sand=SAND(tone)*(.93+.14*t.y*fine+.07*(1.-fine)),bump=vec3(0.);
 float dry=smoothstep(7.,10.5,up_);
 // Wind ripples on the dry part, dents and heaps between them.
 float wind=dot(st,vec2(.86,.51))*34.+a.z*26.+b.z*9.,crest=sin(wind)+.35*sin(wind*2.+1.);
 bump.xz+=vec2(.86,.51)*cos(wind)*.09*fine*dry*smoothstep(.40,.6,b.w+.3*a.z);sand*=1.+.03*crest*fine*dry;
 bump.xz+=((b.zw-.5)*mix(.55,.35,dry)+(f.zw-.5)*mix(.42,.34,dry)*mid_+(t.zw-.5)*.30*fine)*mix(.18,1.,dry)*(1.-film*.9);
 // Firm sand further down: thin lines where earlier waves came to a halt, and paler streaks that
 // the water combed downhill as it ran back.
 float firm=smoothstep(8.6,7.,up_)*smoothstep(.8,2.4,up_),halt_=up_*.62+1.1*(b.z-.5)+1.3*(a.w-.5)+.10*(f.w-.5),mark_=smoothstep(.16,.0,abs(fract(halt_)-.5))*smoothstep(.40,.58,b.w+.25*(f.w-.5));
 float comb_=texture(laceMap,vec2(st.x*.55+b.z*.3,s*.045)).z-.5;
 sand*=1.+firm*(.34*comb_+.22*(b.w-.5)+.20*(f.w-.5)*mid_-.10*mark_);bump.xz+=firm*(vec2(comb_,0.)*.25-fall*mark_*2.*mid_);
 // What the highest waves of the day left behind: weed, bits of shell and coral.
 float line=up_-7.35-.55*(b.z-.5)-.5*(a.w-.5),old=up_-10.2-2.2*(a.z-.5);
 vec4 w=wild(laceMap,st2+b.zw*.32,.62,a.z+.4*b.w,X_,Y_);
 float weed=max(smoothstep(.42,.05,abs(line))*smoothstep(.45,.58,.42*f.w+.30*t.w+.28*b.w+.10*w.x),.7*smoothstep(.55,.1,abs(old))*smoothstep(.52,.64,.42*f.w+.30*t.w+.28*a.w+.08*w.x));
 sand=mix(sand,mix(vec3(.055,.034,.014),vec3(.17,.10,.035),f.y),weed*(.88));bump.xz+=(f.zw-.5)*weed*.9;
 float rich=.018+.10*smoothstep(1.3,.1,abs(line))+.04*smoothstep(1.6,.2,abs(old));
 vec3 shell=vec3(0.);if(px<.045&&s<34.){vec3 p1=bits(st,.085,rich*2.2,.20),p2=bits(st+31.7,.31,rich*1.2,.15);shell=p2.x>p1.x?p2:p1;}float bit=shell.x*(1.-smoothstep(.012,.045,px))*step(-1.,s)*(1.-m.b);
 sand=mix(sand,mix(vec3(.90,.84,.74),shell.y<.35?vec3(.80,.46,.34):shell.y<.55?vec3(.42,.32,.24):vec3(.93,.90,.84),.8)*shell.z,bit);
 // Dry leaves and roots where the palms begin.
 float litter=smoothstep(26.,36.,s+7.*(b.z-.5)+5.*(a.w-.5));
 sand=mix(sand,mix(vec3(.20,.125,.055),vec3(.38,.27,.13),f.y)*(.6+.8*b.w),litter*.78);
 vec3 green=mix(vec3(.030,.065,.014),vec3(.10,.17,.035),b.w*.7+f.y*.5);
 // The relief: which way each place leans, how high it lies, and what lies between it and the light.
 float soft_=smoothstep(6.2,9.2,up_)*(1.-m.b)*(1.-.6*litter)*(1.-m.g),pit=.5,high=0.,trace=0.;duneFrom(whereAt(st,laceMap));
 {vec2 p=st/6.4,X=X_/6.4,Y=Y_/6.4,p2=DT*st/10.9+.37;vec4 d1=mix(textureGrad(duneMap,p+DA,X,Y),textureGrad(duneMap,p+DB,X,Y),DF),d2=textureGrad(duneMap,p2,DT*X_/10.9,DT*Y_/10.9);
 vec2 lean=(d1.rg-.5)*2.*.85+((d2.rg-.5)*2.*.50)*DT;pit=mix(.5,.65*d1.a+.35*d2.a,soft_);float share=0.,quiet=0.;
 if(onPlot(0.)){share=plotShare();vec2 w=PL,Q=vec2(place.z,place.w);vec2 X2=vec2(X_.x*Q.x-X_.y*Q.y,X_.x*Q.y+X_.y*Q.x)/26.,Y2=vec2(Y_.x*Q.x-Y_.y*Q.y,Y_.x*Q.y+Y_.y*Q.x)/26.;vec4 q=textureGrad(plotMap,w,X2,Y2);quiet=calmOf(q.a)*share;trace=clamp(1.-q.a*2.,0.,1.)*share;
  vec2 g=(q.rg-.5)/.42*share;g=vec2(g.x*Q.x+g.y*Q.y,g.y*Q.x-g.x*Q.y);float firm_=smoothstep(4.0,6.2,up_);lean=lean*(1.-quiet*.9)*soft_+g*firm_;pit=clamp(pit+(q.b-.5)*2.2*share*firm_,0.,1.);}
 else lean*=soft_;
 bump.xz-=lean*1.15;high=1.;}
 sand*=vec3(1.05,.975,.80)*mix(1.,.76+.50*pit,.85);sand=mix(sand,sand*vec3(.86,.80,.70),trace*.30);
 // Grains: pale, amber, a few black ones and bits of shell. Now and then one flashes.
 float spark=0.;if(px<.02&&up_>3.){vec2 g=st*310.;vec2 i0=floor(g);float g1=h1(i0),g2=h1(floor(g*.43+9.)),near_=1.-smoothstep(.002,.015,px);sand*=1.+(.42*(g1-.5)+.34*(g2-.5))*near_;
  sand=mix(sand,vec3(.10,.075,.06),step(.972,g1)*.75*near_);sand=mix(sand,vec3(.95,.90,.82),step(g2,.030)*.6*near_);vec4 e=T0(st,2.9);bump.xz+=(e.zw-.5)*.55*soft_;
  vec3 gn=normalize(vec3(h1(i0+3.)-.5,.55,h1(i0+11.)-.5));{vec2 q0=st*105.,i1=floor(q0),q1=q0-i1-.5-.5*(vec2(h1(i1+5.),h1(i1+9.))-.5);gn=normalize(vec3(h1(i1+3.)-.5,.62,h1(i1+11.)-.5));float w=max(.16,px*105.*.7);spark=step(.72,h1(i1+23.))*exp(-dot(q1,q1)/(w*w))*min(1.,.04/(w*w))*(1.-smoothstep(.004,.02,px))*(1.-damp);}bump+=vec3(0.);sunk=gn;}
 vec3 c=mix(sand,green*(.25+1.2*f.w*b.z+.5*smoothstep(.4,.7,a.z)),m.b);
 bump.xz+=(vec2(b.w,b.z)-.5+.6*(vec2(f.w,f.y)-.5))*1.5*max(m.b,litter*.4);
 // Wet sand: darker and deeper in colour, smooth, and a mirror while the film still drains.
 damp*=1.-m.b;c*=mix(vec3(1.),vec3(.475,.43,.365),damp*(1.-.7*bit));
 float left_=A.b*(1.-smoothstep(.0,.004,A.r))*step(-2.,s);
 vec3 n=vec3(fall.x,1.,fall.y)+bump*mix(1.,.10,film*damp);
 vec3 N=normalize(vec3(n.x*place.z-n.z*place.w,n.y,n.x*place.w+n.z*place.z));
 if(m.g>.01){vec3 G=N;float shine;vec3 r=stoneAt(vec3(st.x,m.r,st.y),G,h,shine);float q=smoothstep(.10,.45,m.g+.25*(b.w-.5));c=mix(c,r,q);N=normalize(mix(N,G,q));}
 float selfs=1.,selff=1.,fade_=soft_*(1.-smoothstep(.02,.06,px));
 if(fade_>.02){float lod=max(0.,log2(px*160.));if(landLit>.5)selfs=mix(1.,mix(.22,1.,clear_(st,lamp,lod)),fade_);vec3 hd=hearth.xyz-wp;if(hearth.w>.005&&dot(hd,hd)<200.)selff=mix(1.,mix(.25,1.,clear_(st,normalize(hd+vec3(0.,.25,0.)),lod)),fade_);}
 float open=openAt(wp+N*.25,.0009)*selfs,tuck=1.-.62*by.r*by.r,shade=mix(1.,.62,m.b)*mix(1.,.70+.6*pit,.8)*under(wp)*tuck*(1.-.55*by.g*by.g)*(1.-.40*by.b);
 vec3 V=normalize(eye-wp),l=sun*max(0.,dot(N,lamp))*open*mix(1.,tuck,.5)+around(N,sun*vec3(.13,.10,.06))*shade+fireOn(wp,normalize(vec3(N.x*.62,N.y,N.z*.62)))*selff*mix(.55,1.,under(wp));
 c=mix(c*(1.-.3*wet),vec3(.86),snowed*smoothstep(.5,.8,N.y+.3*(b.w-.5))*.9);
 // Bubbles that stay behind for a moment.
 if(left_>.02){vec4 e=texture(laceMap,st*2.3);c=mix(c,vec3(.86),smoothstep(1.05-left_,1.45-left_,e.x+.5*b.x+.4*e.y)*.8);}
 vec3 r=c*l;
 if(spark>0.){vec3 s_=normalize(vec3(sunk.x*place.z-sunk.z*place.w,sunk.y,sunk.x*place.w+sunk.z*place.z));r+=(sun*open*pow(max(0.,dot(s_,normalize(V+lamp))),160.)*14.+fireOn(wp,vec3(0.,1.,0.))*pow(max(0.,dot(s_,normalize(V+normalize(hearth.xyz-wp)))),160.)*16.)*spark;}
 float gloss=max(damp*(.25+.75*film),wet*.35);
 if(gloss>.02){
   vec3 R=reflect(-V,N);R.y=abs(R.y);float F=.02+.98*pow(max(0.,1.-max(0.,dot(N,V))),5.);
   // Trees and hill stand in the way of part of the sky.
   vec2 go=vec2(R.x*place.z+R.z*place.w,R.z*place.z-R.x*place.w);float hide=0.;
   for(int i=0;i<4;i++){float d=3.5*exp2(float(i));vec2 q=(st+go*d)/${SPAN}.+.5;float top=texture(landMap,q).r+texture(nearMap,q).b*9.;hide=max(hide,smoothstep(-1.2,1.2,top-(m.r+R.y*d)));}
   vec3 sky=domeSoft(normalize(R+vec3(0.,.03,0.)),.03+.25*(1.-film)).rgb;
   vec3 back=mix(sky,up*vec3(.055,.075,.030)+sun*vec3(.020,.030,.010),hide);
   r=mix(r,back,F*gloss*mix(.55,.95,film));
   vec3 H=normalize(V+lamp);float nh=max(0.,dot(N,H));r+=sun*(pow(nh,mix(40.,700.,film))*mix(.10,3.,film))*gloss*open*F*8.*(1.-hide);
 }
 // Where a wave runs over the sand at night, specks of plankton light up and stay for a moment.
 if(glow>.001&&s<9.&&damp>.1){vec2 g=st*13.,i=floor(g);float k=h1(i),w=max(.045+.08*h1(i+4.),px*13.);vec2 q=g-i-.5-.7*(vec2(h1(i+7.),h1(i+13.))-.5);r+=vec3(.03,.42,.66)*glow*exp(-dot(q,q)/(w*w))*min(1.,.03/(w*w))*step(.62,k)*smoothstep(.0,.03,film+.4*A.b)*pow(max(0.,sin(time*(1.+k*2.)+k*50.)),3.)*1.6;}
 done(r,1.);
}`
const leafFS=seen+bump+`
uniform sampler2D woodMap;
uniform highp sampler2DArray leaves;uniform vec3 young,old;uniform float bloomy;
void main(){
 vec3 V=normalize(eye-wp),N=normalize(nn);
 if(tv.x<-.5){
   // Round again: from the flat strip to the place on the stem.
   float up_=dot(wp,vec3(.25,.95,.2));vec4 b=texture(laceMap,vec2(st.x*.2,up_*.11)),m=texture(woodMap,vec2(acos(clamp(1.-2.*st.x,-1.,1.))*.45+up_*.03,up_*.42));
   vec3 c=mix(vec3(.105,.080,.058),vec3(.42,.36,.29),clamp(m.a+.5*(b.w-.5),0.,1.))*mix(.40,1.1,smoothstep(.1,.7,m.b));c=mix(c,vec3(.10,.13,.045),smoothstep(.5,.7,b.z)*.4);
   N=dent(N,m.b*.045);
   float open=openAt(wp+N*.3,.0009);done(c*(sun*max(0.,dot(N,lamp))*open+around(N,sun*.05)*mix(.35,1.,tv.z)+fireOn(wp,N)),1.);return;
 }
 vec4 t=texture(leaves,vec3(st,tv.x));
 vec2 d=fwidth(st)*float(textureSize(leaves,0).x);float lod=max(0.,log2(max(d.x,d.y))),a=clamp((t.a-.42)/max(fwidth(t.a),.12)+.5,0.,1.);a=mix(a,min(1.,t.a*1.35),smoothstep(.8,2.6,lod));if(a<.08)discard;
 float vary=clamp(tv.w*.75+seed*.35-.05,0.,1.);
 vec3 c=mix(old,young,vary)*(.50+1.32*t.r)*tv.y;c*=mix(vec3(1.18,1.,.7),vec3(.82,1.,1.25),fract(tv.w*7.3));
 // Now and then a flame tree in bloom.
 if(bloomy>.5&&tv.w>.87)c=mix(c,mix(vec3(.60,.045,.010),vec3(.86,.17,.02),seed)*(.45+1.*t.r)*tv.y,smoothstep(.46,.70,t.r+.16*(seed-.5)));
 c=mix(c,vec3(.23,.13,.035),smoothstep(.965,.99,fract(seed*13.7))*.55);
 if(t.g>.3){vec3 bloom=tv.w<.42?vec3(.80,.10,.24):tv.w<.72?vec3(.92,.84,.70):vec3(.88,.32,.06);c=mix(c,bloom*(.5+.6*t.r),smoothstep(.3,.7,t.g));}
 float open=openAt(wp+N*.55+lamp*.35,.0011),nl=dot(N,lamp),depth=tv.z;
 c=mix(c*(1.-.2*wet),vec3(.82),snowed*smoothstep(.2,.7,N.y)*.85);
 vec3 l=sun*(max(0.,nl*.82+.18)*mix(.10,1.,open))+around(N,sun*vec3(.06,.08,.035))*(.42+.58*depth)+fireOn(wp,N)*depth;
 vec3 r=c*l*mix(.70,1.,depth)+c*up*vec3(.10,.17,.05)*(1.-depth);
 // Sunlight that comes through the leaves is yellow-green.
 float glow_=pow(max(0.,dot(-V,lamp)*.5+.5),2.5);r+=c*vec3(1.25,1.15,.35)*sun*glow_*.55*mix(.15,1.,open)*depth;
 vec3 H=normalize(V+lamp);r+=sun*pow(max(0.,dot(N,H)),18.)*.05*open*(1.+3.*wet);
 done(r,a);
}`
const palmFS=seen+bump+`
uniform highp sampler2DArray leaves;uniform sampler2D barkMap,woodMap;
void main(){
 vec3 V=normalize(eye-wp),N=normalize(nn);float a=1.,open=openAt(wp+N*.3+lamp*.2,.0009);vec3 c;
 if(tv.x>.5&&tv.x<1.5||tv.x>2.5){
   vec4 t=texture(leaves,vec3(st,6.));vec2 d=fwidth(st)*float(textureSize(leaves,0).x);float lod=max(0.,log2(max(d.x,d.y)));
   a=clamp((t.a-.42)/max(fwidth(t.a),.12)+.5,0.,1.);a=mix(a,min(1.,t.a*1.75),smoothstep(.6,2.2,lod));if(a<.08)discard;
   if(dot(N,V)<0.)N=-N;
   // Young fronds are bright, the lowest ones hang brown.
   float age=tv.y;c=mix(vec3(.17,.27,.045),vec3(.065,.135,.025),smoothstep(0.,.6,age));c=mix(c,vec3(.33,.235,.125),smoothstep(.86,.97,age));
   c=mix(c,vec3(.34,.33,.10),smoothstep(.05,.0,abs(st.x-.5))*.6)*(.45+.75*t.r);
   c=mix(c*(1.-.2*wet),vec3(.82),snowed*smoothstep(.3,.8,abs(N.y))*.8);
   float nl=dot(N,lamp),through=max(0.,-nl)*.75+.22*pow(max(0.,dot(-V,lamp)),3.),in_=.40+.60*smoothstep(.1,.45,1.-st.y);
   vec3 r=c*(sun*max(0.,nl)*mix(.15,1.,open)+around(vec3(N.x,abs(N.y),N.z),sun*.06)*in_+fireOn(wp,N))+c*vec3(1.35,1.2,.35)*sun*through*mix(.2,1.,open);
   vec3 H=normalize(V+lamp);r+=sun*pow(max(0.,dot(N,H)),28.)*.10*open+low*.05*pow(1.-max(0.,dot(N,V)),4.);
   done(r,a);return;
 }
 if(tv.x>1.5){float kind=fract(tv.w*7.+seed*.35);c=kind<.45?vec3(.15,.23,.035):kind<.75?vec3(.42,.30,.05):vec3(.20,.115,.05);c*=.8+.4*texture(laceMap,st*.8+seed).w;}
 else{
   // The bark is a relief: the eye looks into it, one ring hides the foot of the next, and the
   // light finds the ledges first. The stem is .75 m around, and a picture is as long as eight rings.
   float y=tv.z*st.y,wood=step(tv.x,-.5),dist=length(eye-wp);vec4 k=texture(laceMap,vec2(st.x*.5+tv.w,y*.31)),z=texture(laceMap,vec2(st.x*1.4,y*2.1)+tv.w);
   vec2 q=vec2(st.x+tv.w*7.,(y*4.1+.7*(k.z-.5))/8.+tv.w*3.),qx=dFdx(vec2(st.x,y*.5125)),qy=dFdy(vec2(st.x,y*.5125));if(abs(qx.x)>.5||abs(qy.x)>.5){qx.x=0.;qy.x=0.;}
   vec3 X=dFdx(wp),Y=dFdy(wp),T=normalize(cross(vec3(.02,1.,.01),N)),U=cross(N,T);if(dot(X,T)*qx.x+dot(Y,T)*qy.x<0.)T=-T;if(dot(X,U)*qx.y+dot(Y,U)*qy.y<0.)U=-U;
   #define BARK(p) (wood>.5?textureGrad(woodMap,p,qx,qy):textureGrad(barkMap,p,qx,qy))
   vec3 into=vec3(dot(V,T),dot(V,U),max(.22,dot(V,N)));vec2 dig=-into.xy/into.z*vec2(.075,.029)*(1.-smoothstep(16.,40.,dist));vec4 m=BARK(q);
   if(dist<40.){float was=1.,now=1.;for(int i=0;i<7&&m.b<now;i++){was=now-m.b;now-=.143;m=BARK(q+dig*(1.-now));}float gap=max(0.,m.b-now);q+=dig*(1.-now-.143*gap/(gap+was+1e-4));m=BARK(q);}
   vec3 at_=vec3(dot(lamp,T),dot(lamp,U),max(.15,dot(lamp,N)));float roof=max(BARK(q+at_.xy/at_.z*vec2(.013,.005)).b-m.b-.05,BARK(q+at_.xy/at_.z*vec2(.030,.011)).b-m.b-.12);
   open*=1.-.85*smoothstep(0.,.20,roof);
   c=mix(vec3(.215,.165,.115),vec3(.72,.64,.51),clamp(m.a*1.10+.45*(k.w-.5),0.,1.))*mix(.42,1.,smoothstep(.06,.50,m.b));
   c=mix(c,vec3(.61,.61,.52),smoothstep(.56,.68,z.z+.4*(k.z-.5))*smoothstep(.25,.5,m.b)*.35);c=mix(c,vec3(.15,.175,.07),smoothstep(.52,.70,k.z+.2*(z.w-.5))*.38);
   if(wood>.5)c=mix(c,vec3(.70,.65,.56)*(.45+.75*m.b),.7);
   else c*=mix(.62,1.,smoothstep(.0,.5,y))*mix(1.,.62,smoothstep(.93,1.,st.y));
   vec2 tilt=(m.rg-.5)*vec2(1.,.40)*mix(2.3,1.2,wood);N=normalize(N-T*tilt.x-U*tilt.y);
 }
 done(c*(sun*max(0.,dot(N,lamp))*open+around(N,sun*.10)+fireOn(wp,N)),1.);
}`
const rockFS=seen+granite+shore+sandy+`
void main(){
 vec3 N=normalize(nn),V=normalize(eye-wp);float gloss,h=wp.y;vec2 l=toLand(wp.xz);
 vec4 m=texture(landMap,l/${SPAN}.+.5),A=vec4(0.),B=vec4(0.);float s=m.a+rise*8.,above=wp.y-rise-m.r,level=-9.;
 if(s>-57.&&s<17.){lap(l,s,0.,A,B);level=levelOf(A,B,s);}
 cave=tv.z;rib=tv.w;vec3 c=stoneAt(vec3(l.x,wp.y-rise,l.y)+seed*31.,N,h,gloss)*(.90+.20*seed)*mix(vec3(.95,.99,1.03),vec3(1.08,.98,.90),fract(seed*7.7));
 vec4 t=texture(laceMap,l*.9+wp.y*.7);
 // The last wave left it wet a little higher than the water stands now.
 float splashed=smoothstep(.34,.06,wp.y-max(level,.02)-.22*t.z)*step(-8.,level);c*=1.-.42*splashed*(1.-gloss);gloss=max(gloss,splashed*.9);
 // Sand sticks to the foot of it.
 c=mix(c,SAND(.35+.4*t.z),smoothstep(.16,.02,above-.12*(t.w-.4))*.8*step(-1.,s));
 float open=openAt(wp+nn*.30,.0008),foot=mix(.40,1.,smoothstep(-.05,.9,above))*mix(.62,1.,smoothstep(-.9,.35,nn.y))*mix(.42,1.,cave);open*=mix(.7,1.,smoothstep(.1,.6,cave));
 c=mix(c,vec3(.86),snowed*smoothstep(.45,.75,N.y)*.9);
 vec3 r=c*(sun*max(0.,dot(N,lamp))*open+around(N,sun*vec3(.17,.13,.08))*foot+fireOn(wp,N));
 // Bubbles gather where the water touches the stone.
 float ring=smoothstep(.085,.0,abs(wp.y-level-.015)-.03*(t.y-.4))*smoothstep(.25,.6,t.x+t.y*.6+A.b)*step(.004,A.r);
 r=mix(r,vec3(.80)*(sun*max(.15,lamp.y)*open+around(vec3(0.,1.,0.),vec3(0.))),ring*.85);
 vec3 H=normalize(V+lamp);r+=(sun*pow(max(0.,dot(N,H)),90.)*1.4*open+low*.45*pow(max(0.,1.-max(0.,dot(N,V))),5.))*gloss*(1.-ring);
 done(r,1.);
}`
type Kit={lookup:string,waterVS:string,waterFS:string,lace:()=>Tex}
type Part={from:number,count:number,x:number,z:number,r:number}
type Batch={parts?:Part[],vao:WebGLVertexArrayObject,count:number,type:number,fill:(v:Float32Array)=>void,n:number}
export function island(g:Graphics,kit:Kit,eco:boolean){
 // Close to the beach the floor is plain sand, so the coral of the open sea need not be looked up there.
 const spare=(s:string)=>{const a=s.replace('vec3 ground=bedColor(bed,rocky);','vec3 ground=vec3(.8);rocky=0.;if(reefy>0.)ground=bedColor(bed,rocky);').replace(/for\(int i=0;i<2;i\+\+\)\{(vec2 q=world\.xz\+T\.xz\*slant\*d;)(d=max\(SHALLOW,BED\(q\)\+world\.y)([^;]*;)\}/,(_,q,d,r)=>'for(int i=0;i<2;i++){'+q+'if(reefy>0.){'+d+r+'}else '+d+');}').replace(/if\(glow>\.001\)\{[^]*?\n ?\}/,()=>glowing);return a}
 const {gl}=g,taps=(n:number)=>'#define TAPS '+n+'\n',pre=kit.lookup+land,put=(s:string)=>s.replace(/@(\w)/g,(_,k)=>waterParts[k]??'')
 const P={
   water:g.program(put(kit.waterVS),spare(put(kit.waterFS)),'#define SHALLOW .004\n#define REEF reefy\n#define BED(q) floorAt(q)\n'+sandy.trim()+'\n'),
   ground:g.program(pre+groundVS,pre+groundFS,taps(8)),leaf:g.program(pre+leafVS,pre+leafFS,taps(3)),palm:g.program(pre+palmVS,pre+palmFS,taps(4)),rock:g.program(pre+rockVS,pre+rockFS,taps(6)),
   bark:g.program('void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}',barkFS),skin:g.program('void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}',skinFS),probe:g.program('void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}',kit.lookup+probeFS),
   mark:g.program('void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,.99999,1.);}','out vec4 o;void main(){o=vec4(0.,0.,0.,950.);}')}
 const SH=eco?1536:3072,shadow=g.texture(gl.TEXTURE_2D,gl.DEPTH_COMPONENT24,SH,SH)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
 const probe=g.texture(gl.TEXTURE_2D,gl.RGBA16F,16,3),probeF=g.frame([[probe]]);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,probe.id);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT)
 const shadowF=g.frame([],shadow),map=g.texture(gl.TEXTURE_2D,gl.RGBA16F,SIZE,SIZE),nearMap=g.texture(gl.TEXTURE_2D,gl.RGBA8,NEAR,NEAR),RIB=eco?128:256,skinMap=g.texture(gl.TEXTURE_2D,gl.RGBA8,512,512,0,{wrap:gl.REPEAT,mips:true,aniso:8}),barks=[0,1].map(()=>g.texture(gl.TEXTURE_2D,gl.RGBA8,512,512,0,{wrap:gl.REPEAT,mips:true,aniso:8})),ribMap=g.texture(gl.TEXTURE_2D,gl.RGBA8,RIB,RIB,0,{wrap:gl.REPEAT,mips:true,aniso:8}),swash=g.texture(gl.TEXTURE_2D_ARRAY,gl.RGBA16F,COLS,ROWS,2,{mips:true})
 gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.REPEAT)
 const vaos:WebGLVertexArrayObject[]=[]
 function batch(data:Float32Array,sizes:number[],index:Uint16Array|Uint32Array|null,inst:number):Batch{
   const vao=gl.createVertexArray()!;vaos.push(vao);gl.bindVertexArray(vao);g.buffer(gl.ARRAY_BUFFER,data as any)
   const all=sizes.reduce((a,b)=>a+b)*4;let at=0
   sizes.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,all,at);at+=4*n})
   const b=g.buffer(gl.ARRAY_BUFFER,new Float32Array(8*Math.max(1,inst)))
   for(const i of [0,1]){gl.enableVertexAttribArray(3+i);gl.vertexAttribPointer(3+i,4,gl.FLOAT,false,32,16*i);gl.vertexAttribDivisor(3+i,1)}
   if(index)g.buffer(gl.ELEMENT_ARRAY_BUFFER,index as any)
   gl.bindVertexArray(null)
   const s:Batch={vao,count:index!.length,type:index instanceof Uint16Array?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,n:0,fill(v){s.n=v.length/8;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferSubData(gl.ARRAY_BUFFER,0,v)}}
   return s
 }
 // Ground and shore water are cut into squares, so that only what is in view is drawn.
 const TILE=44
 function tiles(){
   const m=new Map<number,number[]>()
   return {add(x:number,z:number,...i:number[]){const k=Math.floor(x/TILE)*1000+Math.floor(z/TILE);let a=m.get(k);if(!a)m.set(k,a=[]);a.push(...i)},
     done(){let n=0;const parts:Part[]=[];for(const [k,a] of m){const z=((k%1000)+1500)%1000-500,x=(k-z)/1000;parts.push({from:n,count:a.length,x:(x+.5)*TILE,z:(z+.5)*TILE,r:TILE*.72});n+=a.length}
       const index=new Uint32Array(n);n=0;for(const a of m.values()){index.set(a,n);n+=a.length}return {index,parts}}}
 }
 // Every part becomes four corners. The vertex program spreads them out.
 function cards(m:Model,inst:number){
   const v=new Float32Array(m.count*48),ix=new Uint32Array(m.count*6)
   for(let i=0;i<m.count;i++){const p=m.parts.subarray(12*i,12*i+12);for(let k=0;k<4;k++)v.set(p,48*i+12*k);const a=4*i;ix.set([a,a+1,a+2,a+2,a+1,a+3],6*i)}
   return batch(v,[4,4,4],ix,inst)
 }
 function palm(seed:number,inst:number,dry:number){
   const r=dice(seed),v:number[]=[],ix:number[]=[],{cos,sin}=Math
   const put=(p:number[],part:number,n:number[],age:number,u:number,w:number,swing:number,len:number)=>v.push(...p,part,...n,age,u,w,swing,len)
   for(let j=0;j<=20;j++)for(let i=0;i<=9;i++){const a=i/9*6.28319,t=j<4?j*.018:.054+(j-3)/17*.946;put([cos(a),t,sin(a)],0,[cos(a),0,sin(a)],0,i/9,t,0,9);if(j<20&&i<9){const k=j*10+i;ix.push(k,k+10,k+1,k+1,k+10,k+11)}}
   const F=30,D=1-.045*dry
   for(let f=0;f<F;f++){
     const t=(f+.5)/F,a=f*2.39996+r()*.35,len=(3.2+1.6*Math.sin(3.1*Math.min(1,.25+t*.8)))*(.90+.20*r()),e0=t>D?-.75-.35*r():1.42-1.62*t+.22*(r()-.5),droop=t>D?.55:.70+1.15*t+.35*r(),swing=r(),twist=(r()-.5)*.7,age=t>D?.9+r()*.1:t*.70
     let x=.10*cos(a),y=.05,z=.10*sin(a);const base=v.length/12,S=10
     for(let j=0;j<=S;j++){
       const q=j/S,e=e0-droop*q**1.35,dx=cos(e)*cos(a),dy=sin(e),dz=cos(e)*sin(a)
       if(j){x+=dx*len/S;y+=dy*len/S;z+=dz*len/S}
       // Leaflets hang to both sides like a roof.
       const w=.72*len/4*(.50+.50*Math.min(1,q*4)),tw=twist*q,sx=-sin(a),sz=cos(a),ux=-sin(e)*cos(a),uy=cos(e),uz=-sin(e)*sin(a)
       for(const k of [-1,0,1]){
         const h=k*w*cos(.42+.50*q),d=-Math.abs(k)*w*sin(.42+.50*q)+k*w*tw,n=[ux*.85+k*sx*.5,uy*.85,uz*.85+k*sz*.5]
         put([x+sx*h+ux*d,y+uy*d,z+sz*h+uz*d],1,n,age,.5+.5*k,1-q,swing,len)
       }
       if(j<S){const b=base+3*j;ix.push(b,b+3,b+1,b+1,b+3,b+4,b+1,b+4,b+2,b+2,b+4,b+5)}
     }
   }
   for(let n=0;n<11;n++){
     const a=n*2.4+r(),e=.20+.10*r(),c=[e*cos(a),-.12-.30*r(),e*sin(a)],b=v.length/12,s=r()
     for(let j=0;j<=4;j++)for(let i=0;i<=6;i++){const p=j/4*3.1416,q=i/6*6.2832,m=[sin(p)*cos(q),cos(p),sin(p)*sin(q)];put([c[0]+m[0]*.125,c[1]+m[1]*.155,c[2]+m[2]*.125],2,m,0,0,0,s,0);if(j<4&&i<6){const k=b+j*7+i;ix.push(k,k+7,k+1,k+1,k+7,k+8)}}
   }
   return batch(new Float32Array(v),[4,4,4],new Uint32Array(ix),inst)
 }
 // Things on the sand, in the form of palm parts: 3 a frond that has fallen, -1 bleached wood, 2 coconuts.
 function flotsam(kind:number,inst:number){
   const r=dice(9+kind),v:number[]=[],ix:number[]=[],{cos,sin}=Math,put=(p:number[],part:number,n:number[],age:number,u:number,w:number,swing:number,len:number)=>v.push(...p,part,...n,age,u,w,swing,len)
   if(kind===0)for(let j=0;j<=12;j++){
     const q=j/12,x=3.6*q,y=.05+.16*sin(q*3.1)*(1-q)+.03*sin(q*9),z=.5*q*q,w=.60*(.5+.5*Math.min(1,q*4))
     for(const k of [-1,0,1])put([x-.25*k*w*q,y-Math.abs(k)*(y*.8+.03*sin(q*17+k)),z+k*w],3,[0,.95,-.3*k],.97,.5+.5*k,1-q,r(),1)
     if(j<12){const b=3*j;ix.push(b,b+3,b+1,b+1,b+3,b+4,b+1,b+4,b+2,b+2,b+4,b+5)}
   }else if(kind===1)for(const [ax,az,dx,dz,len,rad] of [[-1.6,0,1,.12,3.4,.13],[.3,.05,.6,.8,.9,.06],[-.7,0,.75,-.65,.6,.05]]){
     const o=v.length/12,l=Math.hypot(dx,dz);for(let j=0;j<=10;j++)for(let i=0;i<=8;i++){
       const t=j/10,a=i/8*6.2832,R=rad*(1.15-.55*t)*(1+.12*sin(t*23+rad*90))*(j===0||j===10?.35:1),nx=-dz/l*cos(a),nz=dx/l*cos(a)
       put([ax+dx/l*len*t+nx*R+.10*sin(t*5)*-dz,rad*.75+sin(a)*R+.07*sin(t*4+rad*40)*(rad<.1?2.2*t+1:1),az+dz/l*len*t+nz*R+.14*sin(t*5+1)*dx],-1,[nx,sin(a),nz],0,i/8,t,0,len);if(j<10&&i<8){const k=o+j*9+i;ix.push(k,k+9,k+1,k+1,k+9,k+10)}}
   }else for(const [x,z] of [[0,0],[.42,.25],[-.9,.6]]){
     const o=v.length/12,s=r();for(let j=0;j<=6;j++)for(let i=0;i<=9;i++){const p=j/6*3.1416,q=i/9*6.2832,m=[sin(p)*cos(q),cos(p),sin(p)*sin(q)];put([x+m[0]*.15,.09+m[1]*.12,z+m[2]*.125],2,m,0,i/9,j/6,s*2.8,0);if(j<6&&i<9){const k=o+j*10+i;ix.push(k,k+10,k+1,k+1,k+10,k+11)}}
   }
   return batch(new Float32Array(v),[4,4,4],new Uint32Array(ix),inst)
 }
 function* rock(kind:number,detail:number,inst:number){
   const {data,index}=yield* boulder(kind,detail);return batch(data,[4,4],index,inst)
 }

 const site=camp(g,(d,s,i,n)=>batch(d,s,i,n),pre+model,taps(4)+pre+seen,eco),dunes=dune(g,(d,s,i,n)=>batch(d,s,i,n),grains,eco),list:Program[]=[...Object.values(P),...site.programs,...dunes.programs]
 let plot:Batch|undefined,palmsAll:Float32Array[]=[],plan:Plan|undefined,leaves:Tex|undefined,ground:Batch,strip:Batch,palms:Batch[]=[],loose:Batch[]=[],trees:[Batch,Batch][]=[],bushes:Batch[]=[],grass:Batch,rocks:Batch[][]=[]
 // Everything is prepared in small steps between two pictures of the sea.
 function* prepare():Generator<void>{
   const p=yield* survey();plan=p
   // How far out the land reaches at every metre along the island. Stones that stand in the sea count too.
   {const c:number[]=[],cell=(v:number,n:number)=>Math.round((v/SPAN+.5)*n)
   for(let x=-160;x<=160;x++){
     let z=130;while(z>-60&&p.map[4*(cell(z,SIZE)*SIZE+cell(x,SIZE))+3]<0)z--
     let far=z;for(let j=0;j<60;j++)if(p.near[4*(cell(z+j,NEAR)*NEAR+cell(x,NEAR))]>9)far=z+j
     c.push(far)
   }
   coasts=c.map((_,i)=>{let s=0,w=0;for(let k=-14;k<=14;k++){const v=c[Math.min(320,Math.max(0,i+k))],q=Math.exp(-k*k/60);s+=q*v;w+=q}return Math.max(s/w,Math.max(...c.slice(Math.max(0,i-5),i+6))*.5+s/w*.5)})}
   yield* site.build();yield* dunes.build();plot=dunes.ground();yield
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,map.id);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,SIZE,SIZE,gl.RGBA,gl.FLOAT,p.map)
   gl.bindTexture(gl.TEXTURE_2D,nearMap.id);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,NEAR,NEAR,gl.RGBA,gl.UNSIGNED_BYTE,p.near);yield
   while(!P.skin.done())yield
   g.pass(P.skin,g.frame([[skinMap]]),512,512);g.mips(skinMap);yield
   while(!P.bark.done())yield
   for(const kind of [0,1]){g.pass(P.bark,g.frame([[barks[kind]]]),512,512,{kind});g.mips(barks[kind]);yield}
   {const d=yield* ribs(RIB);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,ribMap.id);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,RIB,RIB,gl.RGBA,gl.UNSIGNED_BYTE,d);g.mips(ribMap)}yield
   const loop=yield* surfLoop();tide=loop.b
   // What this minute of waves sounds like: water tumbling over itself, and water running over sand.
   {const s=new Float32Array(ROWS*2),{a,b}=loop;for(let r=0;r<ROWS;r++){let c=0,w=0;for(let i=0;i<COLS;i++){const k=4*(r*COLS+i);c+=a[k+1]*Math.min(1,a[k])*(i/COLS)**1.5;if(i>COLS*.78)w+=Math.abs(b[k+2])*Math.min(.05,a[k])*(.3+a[k+2])}s[2*r]=c;s[2*r+1]=w}for(const k of [0,1]){const v=[...s].filter((_,i)=>(i&1)===k).sort((a,b)=>a-b),lo=v[ROWS*.12|0],hi=v[ROWS*.97|0];for(let i=k;i<2*ROWS;i+=2)s[i]=clamp((s[i]-lo)/(hi-lo),0,1.15)};surf=s}
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,swash.id);[loop.a,loop.b].forEach((d,i)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,COLS,ROWS,1,gl.RGBA,gl.FLOAT,d));g.mips(swash);yield
   // The strip of water along the shore that faces the floats, fine enough for a small wave.
   {const S=eco?.8:.4,w=Math.round(358/S),h=Math.round(166/S),id=new Int32Array((w+1)*(h+1)).fill(-1),v:number[]=[],ix=tiles()
   const s=(i:number,j:number)=>{const x=-196+i*S,z=122-j*S;return p.map[4*(clamp(Math.round((z/SPAN+.5)*SIZE-.5),0,SIZE-1)*SIZE+clamp(Math.round((x/SPAN+.5)*SIZE-.5),0,SIZE-1))+3]}
   const at=(i:number,j:number)=>{const k=j*(w+1)+i;if(id[k]<0){id[k]=v.length/2;v.push(-196+i*S,122-j*S)}return id[k]}
   for(let j=0;j<h;j++){for(let i=0;i<w;i++){const q=s(i,j);if(q>-31&&q<17&&122-j*S>-45){const a=at(i,j),b=at(i,j+1),c=at(i+1,j),d=at(i+1,j+1);ix.add(-196+i*S,122-j*S,a,b,c,c,b,d)}}if(j%24===23)yield}
   const {index,parts}=ix.done();strip=batch(new Float32Array(v),[2],index,1);strip.parts=parts;strip.n=1}yield
   const size=eco?256:512;leaves=g.texture(gl.TEXTURE_2D_ARRAY,gl.RGBA8,size,size,LEAVES,{mips:true,aniso:4});yield
   const pictures:ImageData[]=[];for(const d of paint(size)){pictures.push(d);yield}gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,leaves.id)
   pictures.forEach((d,i)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,size,size,1,gl.RGBA,gl.UNSIGNED_BYTE,d));g.mips(leaves);yield
   // The ground, only where it comes out of the water.
   const S=eco?2:1.25,w=Math.round(358/S),h=Math.round(214/S),v=new Float32Array((w+1)*(h+1)*2),ix=tiles(),deep=(k:number)=>p.at(v[2*k],v[2*k+1])<-1.1
   for(let j=0,k=0;j<=h;j++)for(let i=0;i<=w;i++){v[k++]=-196+i*S;v[k++]=118-j*S}
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=j*(w+1)+i,b=a+w+1;if(v[2*a+1]>-64&&!(deep(a)&&deep(b)&&deep(a+1)&&deep(b+1)))ix.add(v[2*a],v[2*a+1],a,b,a+1,a+1,b,b+1)}
   {const {index,parts}=ix.done();ground=batch(v,[2],index,1);ground.parts=parts;ground.n=1}yield
   for(let i=0;i<3;i++){const [a,b]=tree(i===2,[5,21,9][i]),n=p.trees[i].length/8;trees.push([cards(a,n),cards(b,n)]);yield}
   bushes=[cards(shrub(false,3,26),p.bushes[0].length/8),cards(shrub(true,8,15),p.bushes[1].length/8),cards(broad(5,true),p.bushes[2].length/8),cards(broad(2,false),p.bushes[3].length/8)];grass=cards(tuft(4),p.grass.length/8);bushes.forEach((b,i)=>b.fill(p.bushes[i]));grass.fill(p.grass);yield
   const half=p.palms.length/8;palms=[palm(3,half,2),palm(17,half,1),palm(41,half,0)];yield
   loose=p.drift.map((a,i)=>{const b=flotsam(i,a.length/8);b.fill(a);return b});yield
   for(let i=0;i<p.rocks.length;i++){rocks.push([]);for(const d of eco?[4,3,2]:[5,4,2]){rocks[i].push(yield* rock(i,d,p.rocks[i].length/8));yield}}
   const one:number[][]=[[],[],[]];for(let i=0;i<p.palms.length;i+=8)one[p.palms[i+3]<5?2:Math.floor(p.palms[i+7]*2.999)].push(...p.palms.subarray(i,i+8));palmsAll=one.map(a=>new Float32Array(a));palms.forEach((b,i)=>b.fill(palmsAll[i]))
 }
 const work=prepare();let high=0,rush=1,coast=47,coasts:number[]|undefined,grown=false,tide:Float32Array|undefined,surf:Float32Array|undefined,lit='',sorted=''
 const place=[0,0,1,0],lightM=new Float32Array(16)
 const look={x:0,z:0,fx:0,fz:-1,half:9}
 // Is a round thing at x, z in the picture? Seen from above; looking steeply down or up counts as yes.
 function seen_(x:number,z:number,r:number,more=0){
   if(look.half>2)return true
   const dx=x-look.x,dz=z-look.z,d=Math.hypot(dx,dz);if(d<r+4)return true
   return Math.abs(Math.atan2(dx*look.fz-dz*look.fx,dx*look.fx+dz*look.fz))<look.half+more+Math.asin(Math.min(1,r/d))
 }
 // Nearest first, only what is in view, and leaf by leaf only as close as one can tell.
 function arrange(sharp:number){
   const key=[look.x/4,look.z/4,sharp/6,Math.atan2(look.fx,look.fz)*9,look.half*12].map(Math.round).join();if(key===sorted||!plan)return
   sorted=key
   const pick=(a:Float32Array,r:number)=>{const d:[number,number][]=[];for(let i=0;i<a.length;i+=8)if(seen_(a[i],a[i+2],r*a[i+3],.13))d.push([Math.hypot(a[i]-look.x,a[i+2]-look.z),i]);return d.sort((p,q)=>p[0]-q[0])}
   const pack=(a:Float32Array,d:[number,number][])=>{const o=new Float32Array(d.length*8);d.forEach(([,i],k)=>o.set(a.subarray(i,i+8),8*k));return o}
   plan.trees.forEach((t,i)=>{const d=pick(t,7),n=d.findIndex(([r])=>r>=sharp),k=n<0?d.length:n;trees[i][0].fill(pack(t,d.slice(0,k)));trees[i][1].fill(pack(t,d.slice(k)))})
   plan.bushes.forEach((t,i)=>bushes[i].fill(pack(t,pick(t,2))));grass.fill(pack(plan.grass,pick(plan.grass,1)))
   palmsAll.forEach((t,i)=>palms[i].fill(pack(t,pick(t,1.3))))
   plan.rocks.forEach((t,i)=>{const d=pick(t,.8),size=([r,k]:[number,number])=>t[k+3]/Math.max(1,r)*sharp;rocks[i].forEach((b,l)=>b.fill(pack(t,d.filter(e=>{const s=size(e);return l===(s>52?0:s>13?1:2)}))))})
 }
 function put_(b:Batch,whole=false){
   if(!b.n)return
   gl.bindVertexArray(b.vao)
   const go=(from:number,n:number)=>{gl.drawElementsInstanced(gl.TRIANGLES,n,b.type,from*4,b.n);count.calls++;count.triangles+=n/3*b.n}
   if(!b.parts||whole){go(0,b.count);return}
   // Neighbours in the list go in one call.
   let from=-1,to=0;for(const p of b.parts)if(seen_(p.x,p.z,p.r)){if(from>=0&&p.from!==to){go(from,to-from);from=-1}if(from<0)from=p.from;to=p.from+p.count}
   if(from>=0)go(from,to-from)
 }
 const count={calls:0,triangles:0}
 function all(v:Record<string,any>,shadows:boolean){
   const lamps={...v,...dunes.values,plot:[0,-4.97-2,+!!(v.seated&&!shadows),0],patchy:0,landMap:map,nearMap,swash,probe,skinMap,laceMap:kit.lace(),place:shadows?[0,0,1,0]:place,rise:shadows?0:v.rise}
   P.rock.use(lamps);for(const r of rocks)for(const b of r)put_(b)
   P.palm.use({...lamps,leaves,barkMap:barks[0],woodMap:barks[1]});for(const b of palms)put_(b);for(const b of loose)put_(b)
   P.leaf.use({...lamps,leaves,woodMap:barks[1],lay:0,core:[.25,1.0],bloomy:0,young:[.125,.225,.040],old:[.035,.085,.018]});put_(bushes[0])
   P.leaf.use({core:[.15,.75],young:[.26,.36,.09],old:[.12,.19,.045]});put_(grass)
   P.leaf.use({core:[.2,1.25],young:[.15,.24,.055],old:[.045,.10,.026]});put_(bushes[1])
   P.leaf.use({core:[.5,1.35],young:[.105,.225,.030],old:[.045,.125,.020]});put_(bushes[3])
   P.leaf.use({lay:1,core:[.05,1.7],young:[.17,.29,.055],old:[.075,.155,.030]});put_(bushes[2]);P.leaf.use({lay:0})
   trees.forEach(([a,b],i)=>{
     P.leaf.use({core:[[6.6,5.4],[6.3,5.4],[6.6,5.8]][i],young:[[.105,.205,.034],[.155,.235,.045],[.085,.165,.045]][i],old:[[.036,.092,.016],[.060,.120,.020],[.030,.078,.020]][i],bloomy:+(i===2)})
     if(!shadows)put_(a);put_(b)
   })
   // The ground comes last: most of it hides behind something.
   P.ground.use(lamps);put_(ground,shadows)
   if(v.seated&&!shadows&&plot){P.ground.use({patchy:1});put_(plot,true)}
 }
 function shine(L:number[],v:Record<string,any>){
   // Light as seen from the island itself, so its shadows outlast a move or a turn.
   const c=place[2],s=place[3],l=[L[0]*c+L[2]*s,Math.max(.05,L[1]),L[2]*c-L[0]*s],n=Math.hypot(...l),d=l.map(x=>x/n),key=d.map(x=>x.toFixed(2)).join()
   if(key===lit)return
   lit=key
   const hx=Math.hypot(d[0],d[2])||1e-3,r=d[1]>.999?[1,0,0]:[d[2]/hx,0,-d[0]/hx],u=[d[1]*r[2]-d[2]*r[1],d[2]*r[0]-d[0]*r[2],d[0]*r[1]-d[1]*r[0]]
   const X=158*Math.abs(r[0])+100*Math.abs(r[2])+12,Y=Math.abs(u[0])*158+Math.abs(u[2])*100+Math.abs(u[1])*30+14,Z=230,o=[-6,20,10]
   const row=(a:number[],k:number)=>[a[0]/k,a[1]/k,a[2]/k,-(a[0]*o[0]+a[1]*o[1]+a[2]*o[2])/k],A=row(r,X),B=row(u,Y),C=row(d.map(x=>-x),Z)
   for(let i=0;i<4;i++){lightM[4*i]=A[i];lightM[4*i+1]=B[i];lightM[4*i+2]=C[i];lightM[4*i+3]=i===3?1:0}
   gl.bindFramebuffer(gl.FRAMEBUFFER,shadowF);gl.viewport(0,0,SH,SH);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT)
   gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3)
   // Each tree casts its shadow with the simple crown.
   const p=plan!;trees.forEach(([a,b],i)=>{a.n=0;b.fill(p.trees[i])});bushes.forEach((b,i)=>b.fill(p.bushes[i]));grass.fill(p.grass);palmsAll.forEach((a,i)=>palms[i].fill(a))
   rocks.forEach((r,i)=>{r[0].n=r[2].n=0;r[1].fill(p.rocks[i])})
   all({...v,...site.values,seated:0,hearth:[0,0,0,0],viewProjection:lightM,eye:d.map(x=>x*4000),gust:0,time:0,haze:0,landShadow:shadow2,landLit:0},true)
   gl.disable(gl.POLYGON_OFFSET_FILL);sorted=''
 }
 // While the shadow map is being drawn, another one has to stand in for it.
 const shadow2=g.texture(gl.TEXTURE_2D,gl.DEPTH_COMPONENT24,1,1)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
 const place_=()=>({landMap:map,place,rise:high,probe,laceMap:kit.lace()})
 return {water:P.water,count,site,
   // Height of the sand at a place of the sea, and everything that stands on it.
   floor(x:number,z:number){const X=x-place[0],Z=z-place[1];return plan!.at(X*place[2]+Z*place[3],Z*place[2]-X*place[3])+high},
   // One step of the preparations; true once it can be drawn.
   ready(patient=true){
     if(!grown){const until=performance.now()+(patient?4:1e9);while(!grown&&performance.now()<until)grown=!!work.next().done}
     return grown&&(!patient||list.every(p=>p.done()))
   },
   // shore: metres of water in front of the beach. side: degrees to the right. up: 0 below the sea, 1 out of it.
   // Returns what the water needs to know.
   aim(shore:number,side:number,up:number,hs:number,along=0){
     // How far out the beach reaches at this place along the island.
     {const u=clamp(along+160,0,319.99),i=u|0;coast=coasts?coasts[i]+(coasts[i+1]-coasts[i])*(u-i):47}
     const a=side*Math.PI/180,d=shore+coast,c=Math.cos(a),s=Math.sin(a);place[0]=d*s-along*c;place[1]=-4.97-along*s-d*c;place[2]=c;place[3]=s
     high=-DEEP*(1-up);rush=clamp(.95+.35*hs,1.,1.75)
     return {landMap:map,ribMap,swash,place,rise:high,surge:rush,strip:0,strips:+(up>.9999)}
   },
   // The shore's own strip of water, drawn with the water program as it was just set up.
   edge(lampOn:boolean){
     const c=place[2],s=place[3],m=lightM,o=new Float32Array(16)
     // From the sea's axes into the light's view of the island.
     const T=[c,0,-s,0, 0,1,0,0, s,0,c,0, -(place[0]*c+place[1]*s),0,place[0]*s-place[1]*c,1]
     for(let i=0;i<4;i++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[4*i+r]+=m[4*k+r]*T[4*i+k]
     P.water.use({strip:1,shadowMap:shadow,shadowMatrix:o,shadowOn:+lampOn});gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-6)
     count.calls=count.triangles=0;put_(strip);gl.disable(gl.POLYGON_OFFSET_FILL)
   },
   // The height of the sea at p, with the shore in it: open waves calm down, shore waves come up.
   lap(p:{x:number,y:number,z:number},time:number){
     if(!tide||!plan)return
     const dx=p.x-place[0],dz=p.z-place[1],x=dx*place[2]+dz*place[3],z=dz*place[2]-dx*place[3];if(Math.max(Math.abs(x),Math.abs(z))>300)return
     const u=(x/SPAN+.5)*SIZE-.5,w=(z/SPAN+.5)*SIZE-.5,i=u|0,j=w|0,a=u-i,b=w-j,at=(i:number,j:number)=>plan!.map[4*(j*SIZE+i)+3]
     const s=Math.min(-1.5,(at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b+high*8);if(s<-58)return
     const {sin}=Math,lag=2.6*sin(x*.041+1.4*sin(z*.033))+1.2*sin(x*.093+2.1+.7*sin(z*.06))+.34*sin(x*.29+z*.17)+.13*sin(x*.83-z*.4)
     const row=((((time-lag)/PERIOD)%1+1)%1)*ROWS,col=(s+OUT)/(OUT+UP)*COLS-.5,r=Math.floor(row),c=Math.floor(col),g=row-r,h=col-c,e=(r:number,c:number)=>tide![4*((r%ROWS)*COLS+c)+3]
     p.y=p.y*(.06+.94*smooth(1,24,-s))+((e(r,c)*(1-h)+e(r,c+1)*h)*(1-g)+(e(r+1,c)*(1-h)+e(r+1,c+1)*h)*g)*rush*1.3*smooth(-58,-47,s)
   },
   // How loud the shore is at x,z: a wave breaking, water on the sand, and how near all that is.
   hear(X:number,Z:number,time:number):number[]{
     if(!surf||!plan)return [0,0,0]
     const dx=X-place[0],dz=Z-place[1],x=dx*place[2]+dz*place[3],z=dz*place[2]-dx*place[3];if(Math.max(Math.abs(x),Math.abs(z))>300)return [0,0,0]
     const s=plan.map[4*(clamp(Math.round((z/SPAN+.5)*SIZE),0,SIZE-1)*SIZE+clamp(Math.round((x/SPAN+.5)*SIZE),0,SIZE-1))+3],{sin}=Math,lag=2.6*sin(x*.041+1.4*sin(z*.033))+1.2*sin(x*.093+2.1+.7*sin(z*.06))
     const r=((((time-lag)/PERIOD)%1+1)%1)*ROWS,i=2*(Math.floor(r)%ROWS);return [surf[i],surf[i+1],1/(1+Math.pow(Math.max(0,Math.abs(s+4)-8)/24,1.5))]
   },
   // Depth of the water under the floats.
   depth(open:number,rise:number){
     const x=-place[0],z=-4.97-place[1],l=[x*place[2]+z*place[3],z*place[2]-x*place[3]];if(!plan||Math.max(...l.map(Math.abs))>300)return open
     const off=-plan.map[4*(Math.round((l[1]/SPAN+.5)*SIZE)*SIZE+Math.round((l[0]/SPAN+.5)*SIZE))+3],h=-plan.at(l[0],l[1])-rise,k=smooth(58,126,off);return Math.max(.3,h+(open-h)*k)
   },
   paint(v:Record<string,any>,lampOn:boolean,sharp:number,target:()=>void){
     count.calls=count.triangles=0
     const e=v.eye,x=e.x-place[0],z=e.z-place[1]
     gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE)
     g.pass(P.probe,probeF,16,3,v);gl.enable(gl.DEPTH_TEST)
     if(lampOn)shine(v.lamp,v)
     // Where the eye is and looks, on the island's own map.
     const m=v.viewProjection.elements,fx=m[3],fy=m[7],fz=m[11],l=Math.hypot(fx,fz)||1
     look.x=x*place[2]+z*place[3];look.z=z*place[2]-x*place[3];look.fx=(fx*place[2]+fz*place[3])/l;look.fz=(fz*place[2]-fx*place[3])/l
     look.half=Math.abs(fy)>.55?9:Math.atan(1/Math.hypot(m[0],m[4],m[8]))+.06
     arrange(sharp)
     target();gl.colorMask(true,true,true,false);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE)
     const u={...v,...site.values,landShadow:shadow,landLight:lightM,landLit:+lampOn};all(u,false);if(v.seated)site.draw({...u,...place_()})
     gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE)
     // Mark what is land, so that water, rain and light shafts know.
     gl.colorMask(false,false,false,true);gl.depthFunc(gl.GREATER);gl.depthMask(false);gl.bindVertexArray(g.empty);P.mark.use();gl.drawArrays(gl.TRIANGLES,0,3)
     gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);gl.depthMask(true)
   }}
}
export type Island=ReturnType<typeof island>
