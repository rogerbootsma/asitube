import { NODES, TAILS } from './tails'
// All light is worked out in view space, so the same cat fits into any scene.
const common = `
precision highp float;precision highp int;precision highp sampler2D;
uniform mat4 model,view,projection,lamp;
uniform vec3 keyDir,keyColor,skyColor,groundColor,backDir,backColor,screenL,screenR,screenDir,rightDir,upDir,glowColor;
uniform float unitSize,time,glow;
uniform sampler2D depthMap;
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=dot(i,vec3(1.,57.,113.));
  return mix(mix(mix(hash(n),hash(n+1.),f.x),mix(hash(n+57.),hash(n+58.),f.x),f.y),mix(mix(hash(n+113.),hash(n+114.),f.x),mix(hash(n+170.),hash(n+171.),f.x),f.y),f.z);}
// Centimetres of cat between the key light and this point.
float buried(vec3 p){
  vec4 c=lamp*vec4(p,1.);vec3 q=c.xyz*.5+.5;float s=0.;
  for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==3?-1.:1.,i<2?-1.:1.)*(i%2==0?.0040:.0066);s+=max(0.,q.z-textureLod(depthMap,q.xy+o,0.).r);}
  return s*.25*LAMP_RANGE;
}
float sunny(vec3 p,float bias){
  vec4 c=lamp*vec4(p,1.);vec3 q=c.xyz*.5+.5;float s=0.,b=bias/LAMP_RANGE;
  for(int i=0;i<12;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/12.)*.0052;s+=step(q.z-b,textureLod(depthMap,q.xy+vec2(cos(a),sin(a))*r,0.).r);}
  return s/12.;
}
vec3 display(vec3 c){
  c=max(c,0.);c=mix(c,1.-.45*exp(min(vec3(0.),(.55-c)*1.9)),step(.55,c));
  return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.4166667))-.055,step(.0031308,c));
}
// soft light inside thin ears and hollows; coloured lamps take over when they shine
vec3 fill(vec3 N,float a,float b){vec3 l=mix(screenL,screenR,smoothstep(-1.,1.,1.5*dot(N,rightDir)));float k=min(1.,dot(l,vec3(.8)));return (keyColor*a+skyColor*b)*(1.-.80*k)+l*.50*smoothstep(-.9,.9,dot(N,screenDir));}
vec3 furLight(vec3 p,vec3 N,vec3 T,vec3 albedo,float open,float deep){
  vec3 V=normalize(-p),H=normalize(V+keyDir);
  float nl=dot(N,keyDir),through=mix(.20,1.,exp(-.26*max(0.,deep-.5))),wrap=smoothstep(-.45,.95,nl);
  float lit=wrap*mix(.22,1.,through);
  vec3 c=albedo*keyColor*lit*.70*mix(.42,1.,open);
  vec3 dome=mix(groundColor,skyColor,.5+.5*dot(N,upDir));
  c+=albedo*dome*mix(.20,1.,open*open);
  c+=albedo*albedo*vec3(1.07,.985,.94)*(keyColor*.10*(.4+.6*through)+.10*dome)*open;
  float th=dot(normalize(T-N*.09),H),t2=dot(normalize(T+N*.16),H);
  c+=keyColor*through*(.10*pow(max(0.,1.-th*th),52.)+.10*albedo*pow(max(0.,1.-t2*t2),9.))*smoothstep(-.25,.5,nl)*open*open;
  float edge=pow(1.-clamp(abs(dot(N,V)),0.,1.),2.2),behind=smoothstep(.1,-.9,dot(V,keyDir));
  c+=keyColor*albedo*edge*behind*through*.75*open;
  c+=backColor*albedo*(.16+.84*edge)*smoothstep(-.3,.9,dot(N,backDir))*open;
  float side=smoothstep(-1.,1.,1.5*dot(N,rightDir));
  c+=albedo*mix(screenL,screenR,side)*smoothstep(-.35,.9,dot(N,screenDir))*(.35+.65*open);
  return c;
}`
const skinned = `
uniform sampler2D skinP,skinN,skinC,skinK;const int TW=TEXWIDTH;
ivec2 cellOf(int i){return ivec2(i%TW,i/TW);}`
const ribbon = `
// thinnest a hair is drawn, in pixels; the picture is smoothed afterwards, so this may be below one
const float FINE=.80;
uniform vec2 screen;uniform float thicken;
out vec3 shade;
// A hair never gets thinner than a pixel. Where it would, fewer hairs are drawn
// at full strength, which keeps the density and stays crisp.
// "whole" is one depth for the entire hair, so a hair is kept or dropped as a whole.
void strand(vec3 p,vec3 along,float width,float taper,float side,float chance,float whole,vec3 color){
  vec4 c=projection*vec4(p,1.),e=projection*vec4(p+along*.01*max(.0001,-p.z),1.);
  vec2 d=(e.xy/e.w-c.xy/c.w)*screen,n=normalize(vec2(-d.y,d.x)+1e-6);
  float k=width*unitSize*projection[1][1]*screen.y*.5,px=k/max(c.w,1e-4),draw=max(px,FINE),all=k/max(whole,1e-4);
  c.xy+=n*side*draw*taper/screen*c.w;
  gl_Position=chance*max(all,FINE)>all?vec4(3.,3.,3.,1.):c;
  shade=color;
}`
const curve = `
uniform sampler2D tails;uniform int tail;uniform ivec3 friends;uniform vec3 friendly;
const int LAST=${NODES - 1};const float SEG=float(LAST);
vec4 cell(int i,int row,int k){return texelFetch(tails,ivec2(clamp(k,0,LAST),i*4+row),0);}
float plume(float s){return (3.2+6.3*smoothstep(.02,.46,s))*(1.-.60*smoothstep(.72,1.,s));}
struct Place{vec3 p,t,side,v;float r,flare;vec3 u;};
Place along(int i,float s){
  float f=clamp(s,0.,1.)*SEG;int k=min(int(f),LAST-1);float t=f-float(k);
  vec3 b=cell(i,0,k).xyz,c=cell(i,0,k+1).xyz,a=k>0?cell(i,0,k-1).xyz:2.*b-c,d=k<LAST-1?cell(i,0,k+2).xyz:2.*c-b;
  Place o;o.p=.5*(2.*b+t*(c-a+t*(2.*a-5.*b+4.*c-d+t*(3.*(b-c)+d-a))));
  o.t=normalize(.5*(c-a+t*(2.*(2.*a-5.*b+4.*c-d)+3.*t*(3.*(b-c)+d-a))));
  o.p+=o.t*max(0.,s-1.)*tailLength;
  vec4 e=mix(cell(i,1,k),cell(i,1,k+1),t);o.side=normalize(e.xyz-o.t*dot(e.xyz,o.t));o.flare=e.w;
  o.v=mix(cell(i,2,k).xyz,cell(i,2,k+1).xyz,t);o.u=mix(cell(i,3,k).xyz,cell(i,3,k+1).xyz,t);o.r=plume(s);return o;
}
vec4 core(int i,float u,out vec3 dir){int k=min(int(u),LAST-1);float t=u-float(k);vec4 a=cell(i,0,k),b=cell(i,0,k+1);dir=normalize(b.xyz-a.xyz);return mix(a,b,t);}
// Fur meets fur where both tails are equally deep; the seam gets darker.
vec3 meet(vec3 p,Place o,float mine,out float shut){
  shut=0.;
  for(int n=0;n<3;n++){
    if(friendly[n]<=0.)continue;
    vec3 dir;vec4 c=core(friends[n],o.u[n],dir);vec3 q=p-c.xyz;q-=dir*clamp(dot(q,dir),-9.,9.);
    float l=length(q),theirs=l/c.w,over=(mine-theirs)*friendly[n],press=.5*(over+sqrt(over*over+.006));
    p+=q/max(l,.01)*press*.52*c.w;shut=max(shut,(1.-smoothstep(.55,1.55,theirs))*friendly[n]);
  }
  return p;
}`
export function sources(range: number, texWidth: number, lid: { at: number[]; out: number; origin: number[]; scale: number; fold: number[] }) {
  const f = (v: number) => v.toFixed(6), v3 = (v: number[]) => `vec3(${v.map(f).join(',')})`, rise = lid.fold.slice(1).reduce((s, c) => `(${s}*az+(${f(c)}))`, `(${f(lid.fold[0])})`)
  const head = (kind: string, text: string) => '#version 300 es\n' + text.replaceAll('LAMP_RANGE', range.toFixed(2)).replaceAll('TEXWIDTH', String(texWidth)).replace('precision highp float;', `precision highp float;\n#define ${kind}\nuniform float tailLength;\n`)
  // 1. every point of skin, cloth and metal is posed once, into three textures
  const poseVertex = head('POSE', `precision highp float;precision highp int;precision highp sampler2D;
layout(location=0) in vec3 root;layout(location=1) in vec2 normal;layout(location=2) in vec2 comb;layout(location=3) in float fur;
layout(location=4) in vec4 joints;layout(location=5) in vec4 weights;layout(location=6) in vec3 fixSit;layout(location=7) in vec3 fixStand;layout(location=8) in vec2 ao;layout(location=9) in float press;
uniform sampler2D bones;uniform float grid,standing,breath;uniform vec2 size;uniform vec3 eyeRest[2],eyeNow[2];uniform ivec2 lids[2];uniform float eyeR;
out vec4 P,N,C;
mat4x3 joint(float j){int x=int(j+.5)*3;return transpose(mat3x4(texelFetch(bones,ivec2(x,0),0),texelFetch(bones,ivec2(x+1,0),0),texelFetch(bones,ivec2(x+2,0),0)));}
vec3 unpack(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-v.z,0.);v.x+=v.x>=0.?-t:t;v.y+=v.y>=0.?-t:t;return normalize(v);}
void main(){
  mat4x3 m=joint(joints.x)*weights.x;if(weights.y>0.)m+=joint(joints.y)*weights.y;if(weights.z>0.)m+=joint(joints.z)*weights.z;if(weights.w>0.)m+=joint(joints.w)*weights.w;
  vec3 r=root*grid,n=unpack(normal),q=r+mix(fixSit,fixStand,standing)*.001;
  // ribs widen a little with each breath
  float chest=smoothstep(98.,108.,r.y)*smoothstep(128.,116.,r.y)*smoothstep(19.,14.,abs(r.x));q+=vec3(r.x*.35,0.,r.z)*.0125*breath*chest;
  vec3 p=m*vec4(q,1.);
  // lids slide over the eyeball and keep their distance to its centre
  for(int e=0;e<2;e++){float w=0.;for(int k=0;k<4;k++)if(int(joints[k]+.5)==lids[e].x||int(joints[k]+.5)==lids[e].y)w+=weights[k];
    if(w>.004){vec3 d=p-eyeNow[e];p=eyeNow[e]+normalize(d)*length(q-eyeRest[e]);}}
  mat3 g=mat3(m);n=normalize(g*n);vec3 c=g*unpack(comb);c=normalize(c-n*dot(c,n)+1e-5);
  P=vec4(p,mix(ao.x,ao.y,standing));N=vec4(n,press*(1.-standing));C=vec4(c,fur);
  ivec2 at=ivec2(gl_VertexID%TEXWIDTH,gl_VertexID/TEXWIDTH);gl_Position=vec4((vec2(at)+.5)/size*2.-1.,0.,1.);gl_PointSize=1.;
}`)
  const posePaint = `#version 300 es
precision highp float;in vec4 P,N,C;layout(location=0) out vec4 a;layout(location=1) out vec4 b;layout(location=2) out vec4 c;void main(){a=P;b=N;c=C;}`
  // 2. surfaces
  const skinVertex = head('SKIN', common + skinned + `
layout(location=0) in vec3 root;layout(location=1) in float kind;layout(location=2) in vec3 color;layout(location=3) in float fur;
uniform float grid;uniform vec2 screen;
out vec3 eye,N,T,tint,rest,at;out float ao,bare;flat out int part;
void main(){
  ivec2 c=cellOf(gl_VertexID);vec4 P=texelFetch(skinP,c,0),n=texelFetch(skinN,c,0);vec3 p=P.xyz;part=int(kind+.5);mat4 mv=view*model;
  if(part==9){vec4 q=projection*(mv*vec4(p,1.));float px=q.w/(projection[1][1]*screen.y*.5*unitSize);p+=n.xyz*max(fur,px*.42);}
  rest=root*grid;at=(model*vec4(p,1.)).xyz;eye=(mv*vec4(p,1.)).xyz;N=mat3(mv)*n.xyz;T=mat3(mv)*texelFetch(skinC,c,0).xyz;tint=color*color;ao=P.w;bare=1.-smoothstep(.5,2.3,fur);
  gl_Position=projection*vec4(eye,1.);
}`)
  const coreVertex = head('CORE', common + curve + `
layout(location=0) in vec2 pt;
out vec3 eye,N,T,tint,rest,at;out float ao,bare;flat out int part;
void main(){
  Place o=along(tail,pt.x);vec3 up=cross(o.t,o.side),n=o.side*cos(pt.y)+up*sin(pt.y);float end=1.-smoothstep(.93,1.,pt.x),shut;
  vec3 p=o.p+n*o.r*.45*sqrt(max(end,0.));p=meet(p,o,.47,shut);mat4 mv=view*model;at=(model*vec4(p,1.)).xyz;eye=(mv*vec4(p,1.)).xyz;N=mat3(mv)*n;T=mat3(mv)*o.t;
  float tip=smoothstep(.76,1.02,pt.x);tint=mix(vec3(.66,.64,.645),glowColor,tip*.5*min(1.,glow));ao=.34*(1.-.5*shut);rest=vec3(pt.x*90.,pt.y*9.,float(tail));bare=0.;part=0;
  gl_Position=projection*vec4(eye,1.);
}`)
  const surface = head('SURFACE', common + `
in vec3 eye,N,T,tint,rest,at;in float ao,bare;flat in int part;out vec4 pixel;
vec3 world(vec3 r){
  float u=dot(r,upDir),s=dot(r,rightDir);vec3 c=mix(groundColor*.55,skyColor*1.2,smoothstep(-.3,.5,u));
  c+=keyColor*1.5*smoothstep(.80,.93,dot(r,normalize(keyDir+rightDir*.25)));c+=skyColor*1.3*smoothstep(.72,.9,u)*smoothstep(.5,-.1,abs(s));
  c+=mix(screenL,screenR,.5+.5*s)*1.5*smoothstep(.72,.95,dot(r,screenDir));return c+backColor*.9*pow(max(0.,dot(r,backDir)),14.);
}
// the eyelid fold: a dark heart and a wide, faint shade, both without an edge. Measured as angles seen from the middle of the eye
vec2 eyelidFold(vec3 rest){
  vec3 q=(rest-${v3(lid.origin)})/${f(lid.scale)};q.x=abs(q.x);q-=${v3(lid.at)};if(q.z<-.5||dot(q,q)>22.)return vec2(0.);
  float c=${f(Math.cos(lid.out))},s=${f(Math.sin(lid.out))},az=atan(q.x*c-q.z*s,q.x*s+q.z*c),d=asin(clamp(q.y/length(q),-1.,1.))-${rise};
  float wide=max(.0195,fwidth(d)*.95),heart=exp(-d*d/(wide*wide))*pow(.0195/wide,.55),shade=exp(-pow(d/(d>0.?.075:.042),2.));
  return vec2(heart,shade)*smoothstep(-.80,-.38,az)*smoothstep(1.17,.80,az);
}
vec3 tilt(vec3 n,float h){vec3 a=dFdx(eye),b=dFdy(eye);float x=dFdx(h),y=dFdy(h);vec3 r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);return normalize(abs(d)*n-sign(d)*(x*r1+y*r2));}
void main(){
  vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),V=normalize(-eye);float size=length(fwidth(rest));
  if(part==0){
    float g=noise(rest*3.1)*.5+noise(rest*8.3)*.5,far=1.-smoothstep(.18,.85,.05*unitSize*projection[1][1]*400./max(.01,-eye.z)),s=max(bare,far*.80);if(part==0&&tint.r<.7&&bare<.01)s=bare;
    vec3 c=furLight(eye,n,normalize(T),tint*mix(.74+.26*g,.95+.07*g,s),mix(.55,1.,ao)*mix(.62,.98,s),(mix(1.2,.3,s)+min(3.6,buried(at)*.8))*(1.-.85*step(.99,ao)));if(ao>.99)c=max(c,tint*fill(n,.55,.66)*mix(.74,1.,step(.996,ao)));
    // thin ears and lips let light through
    // soft light fills the hollow between brow and lid
    {float w=max(step(4.,rest.z)*smoothstep(4.4,1.4,length(vec2(abs(rest.x)-3.1,rest.y-146.6))),.62*smoothstep(1.,5.,rest.z)*smoothstep(133.,136.,rest.y));c=mix(c,max(c,tint*fill(n,.52,.74)),.85*w);}
    vec2 fold=eyelidFold(rest);c*=mix(vec3(1.),vec3(.46,.385,.430),fold.x*.86)*mix(vec3(1.),vec3(.80,.725,.755),fold.y*.50);
    pixel=vec4(display(c),1.);return;
  }
  vec3 base=tint;float gloss=30.,wet=.1,f0=.04,occ=ao,nk=dot(n,keyDir),sun=sunny(at,.5+min(6.,1.5*sqrt(max(0.,1.-nk*nk))/max(.1,nk))),soft=.25;
  if(part==1){n=normalize(n+.16*(vec3(noise(rest*15.),noise(rest*15.+7.),noise(rest*15.+13.))-.5));gloss=46.;wet=.34;soft=.45;base*=.94+.12*noise(rest*9.);}
  else if(part==2){ // warm skin inside the ears
    float thin=step(.99,ao),back_=pow(max(0.,dot(-n,keyDir)),1.)*.9+.25*smoothstep(-.2,-.9,dot(V,keyDir));
    vec3 c=furLight(eye,n,normalize(T),tint*(.92+.14*noise(rest*2.4)),.55+.45*ao,.5+min(3.,buried(at)*.5)*(1.-.9*thin));c+=keyColor*vec3(.62,.17,.15)*back_*.55;pixel=vec4(display(c),1.);return;}
  else if(part==3){gloss=90.;wet=.5;soft=.5;occ=mix(ao,1.,.5);}
  else if(part==4){gloss=70.;wet=.5;soft=.6;}
  else if(part==5){ // fine rib knit
    bool neck=bare<.5;float y=rest.y,a=atan(rest.x,rest.z-.9)*(neck?22.:48.);
    // ribs run straight up over chest and shoulder blades to a shoulder seam
    if(!neck)a=mix(a,rest.z>.6?rest.x*2.9:sign(rest.x)*150.8-rest.x*2.9,smoothstep(108.,121.,y));
    float fade=1.-smoothstep(.12,.30,max(fwidth(a)*.8,size*1.9)),rib=cos(a*6.28318);if(fwidth(a)>.5)fade=0.;
    bool band=rest.y<103.2;
    // slope of the rib worked out exactly, so it stays calm at any distance
    float sl=-.105*pow(max(.5-.5*rib,1e-4),.6)*sin(a*6.28318)*fade;vec2 da=clamp(vec2(dFdx(a),dFdy(a)),-.5,.5);
    vec3 ex=dFdx(eye),ey=dFdy(eye),r1=cross(ey,n),r2=cross(n,ex);float det=dot(ex,r1);n=normalize(abs(det)*n-sign(det)*sl*unitSize*(da.x*r1+da.y*r2));
    n=tilt(n,.00006*sin(y*34.+a*3.)*(1.-smoothstep(.03,.07,size)));occ*=mix(.90,.86+.14*smoothstep(-.95,.2,rib),fade);if(band)base*=.93;occ*=smoothstep(.0,.10+size*.7,abs(rest.y-103.15))*.38+.62;
    gloss=12.;wet=.035;soft=.5;base*=.985+.03*noise(rest*20.);}
  else if(part==6){ // white twill with seams
    float u=(rest.x+rest.z*.9)*1.0,v=rest.y,fade=(1.-smoothstep(.07,.16,fwidth((u+v)*4.14)))*smoothstep(.55,1.05,fwidth(u+v)/max(size,1e-5)),tw=sin((u+v)*26.)*(rest.y<73.?.25:1.);n=tilt(n,.0045*tw*fade+0.);base*=1.-.05*fade*(.5-.5*tw);
    float fly=rest.z>0.?abs(rest.x-.1):9.,stitch=9.;
    vec2 pk=vec2(abs(rest.x)-11.,rest.y-91.);float pocket=rest.z>-2.&&rest.y<91.5&&rest.y>82.?abs(length(pk*vec2(1.,.8))-4.6):9.;
    float seam=min(fly,min(pocket,rest.z<0.?abs(rest.y-88.5+abs(rest.x)*.28):9.)),fx=max(.03,size);
    occ*=mix(1.,.62,(1.-smoothstep(.02,.02+fx*1.5,seam))*(rest.y<91.9?1.:0.));
    float line=abs(seam-.28);occ*=mix(1.,.80,(1.-smoothstep(.02,.02+fx,line))*step(.35,fract(rest.y*2.6+rest.x*.7))*fade);
    gloss=10.;wet=.03;soft=.45;}
  else if(part==7){ // woven strap
    float fade=1.-smoothstep(.016,.04,size);float w=sin(rest.y*21.)*sin((rest.x+rest.z)*17.);n=tilt(n,.007*w*fade);base*=.95+.06*w*fade;gloss=22.;wet=.07;soft=.35;}
  else if(part==8){f0=.72;gloss=160.;wet=1.;soft=.0;n=normalize(n+.03*(vec3(noise(rest*30.),noise(rest*30.+5.),noise(rest*30.+9.))-.5));}
  else if(part==9){vec3 c=furLight(eye,n,normalize(cross(n,upDir)+1e-4),tint,1.,min(3.,buried(at))*(1.-.9*step(.99,ao)));if(ao>.99){bool tuft=ao<.996;c=max(c,tint*fill(tuft?normalize(n*.5+screenDir):n,.66,.80)*(tuft?1.40+.20*dot(n,upDir):1.));};pixel=vec4(display(c),1.);return;}
  else if(part==10){f0=.12;gloss=300.;wet=1.;soft=.2;}
  float nl=dot(n,keyDir),d=mix(max(0.,nl),clamp((nl+soft)/(1.+soft)/(1.+soft)*1.0,0.,1.),step(.01,soft))*mix(.06,1.,sun);
  vec3 R=reflect(-V,n),H=normalize(V+keyDir);float fr=f0+(1.-f0)*pow(1.-max(0.,dot(n,V)),5.);
  vec3 dome=mix(groundColor,skyColor,.5+.5*dot(n,upDir));
  vec3 c=base*(part==8?.62:1.)*(keyColor*d*.92+dome*(occ*.55+.45*occ*occ)*1.08+backColor*.6*smoothstep(0.,1.,dot(n,backDir))*occ+.5*(screenL+screenR)*max(0.,dot(n,screenDir)));
  c+=base*base*.10*(keyColor*.5+dome)*occ;
  c+=(part==8?base:vec3(1.))*(world(R)*fr*wet*mix(.35,1.,occ)+keyColor*sun*wet*(f0*2.+.14)*pow(max(0.,dot(n,H)),gloss)*(gloss*.03+.4));
  if(part==10)c+=base*(.25+.5*pow(max(0.,dot(n,V)),3.));
  pixel=vec4(display(c),1.);
}`)
  // 3. short coat: clumps of three hairs rooted on posed skin
  const coatVertex = head('COAT', common + skinned + ribbon + `
layout(location=0) in uint home;layout(location=1) in vec2 off;layout(location=2) in vec4 dice;layout(location=3) in vec3 tone;
uniform float grid;uniform vec3 wind;
void main(){
  int v=gl_VertexID,child=v/10,j=v%10;float t=float(j>>1)*.25,side=float(j&1)*2.-1.;
  ivec2 c=cellOf(int(home));vec4 P=texelFetch(skinP,c,0),Nn=texelFetch(skinN,c,0),C=texelFetch(skinC,c,0);
  float seed=hash(dice.x*91.7+float(child)*17.3),len=C.w*(.66+.50*dice.y)*(child>0?.80+.28*seed:1.);
  if(len<.035||Nn.w>.5){gl_Position=vec4(3.);return;}
  vec3 n=Nn.xyz,a=C.xyz,b=cross(n,a),r=P.xyz+a*off.x+b*off.y;
  float furry=smoothstep(1.0,2.6,len);
  float lift=mix(.32,.46,furry)+.20*(dice.z-.5),turn_=(dice.w-.5)*mix(.5,.55,furry);
  vec3 q=vec3(P.xyz*.34);
  // Tufts: neighbours lean the same way and share light and shade.
  vec3 tuft=vec3(noise(tone*.55),noise(tone*.55+31.),0.)-.5;float lock=noise(tone*1.25+11.);
  turn_+=tuft.x*.85*furry;lift+=tuft.y*.20*furry;
  vec3 d=(a*cos(turn_)+b*sin(turn_))*cos(lift)+n*sin(lift),bw=(n*.16-a*.04)*(.7+.6*dice.z);
  if(child>0){float s=child==1?1.:-1.;vec3 x=normalize(cross(d,n));r+=x*s*(.010+.035*len)*(.6+.8*seed);d+=x*s*(.05+.16*hash(seed*91.))+n*.09*(seed-.4);}
  d*=len;bw*=len;
  vec3 air=wind*(.55+.45*sin(time*2.1+r.x*.14+r.y*.09+seed*1.7))*min(1.,len*.3)*len*.16;
  // a slight droop: long hair hangs
  vec3 droop=vec3(0.,-.10*len*min(1.,len*.4),0.);
  vec3 at=r+d*t+bw*2.*t*(1.-t)+(air+droop)*t*t,to=d+bw*(2.-4.*t)+(air+droop)*2.*t;mat4 mv=view*model;
  vec3 eye=(mv*vec4(at,1.)).xyz,T=normalize(mat3(mv)*to),N0=normalize(mat3(mv)*n),N=normalize(N0+T*mix(.08,.32,furry));
  float open=mix(.48,1.,P.w)*mix(mix(.90,.60,furry),1.,smoothstep(0.,.8,t+.25*(1.-furry)))*mix(1.,.88+.20*lock,furry*.8);
  // from afar single hairs blur into an even coat
  float seen=smoothstep(.18,.85,.05*unitSize*projection[1][1]*screen.y*.5/max(.01,-eye.z));
  open=mix(mix(.5,1.,P.w)*(.80+.14*t),open,mix(.30,1.,seen));
  vec3 white=mix(vec3(.87,.845,.855),vec3(.92,.92,.94),.35+.65*t)*mix(.985,.91+.12*seed,mix(.85,1.,furry));
  white*=mix(.955+.09*noise(tone*2.6+5.),1.,smoothstep(.5,1.4,len));
  vec4 hk=texelFetch(skinK,c,0);vec3 hue=hk.rgb;hue*=hue;vec3 skin=white*mix(vec3(1.),hue/vec3(.93,.915,.91),mix(.97-.80*t,.85-.25*t,smoothstep(.5,1.4,len)));
  float thin=step(.99,P.w);vec3 col=furLight(eye,N,T,skin,mix(open,max(open,.9),thin),buried((model*vec4(at,1.)).xyz)*(1.-.25*t)*(1.-.88*thin));col=mix(col,max(col,skin*fill(N,.66,.80)*mix(.74,1.,step(.996,P.w))),thin);col=mix(col,max(col,skin*fill(N,.52,.74)),.85*hk.a);
  strand(eye,T,mix(.016,.050,smoothstep(.2,1.6,len))*thicken,1.-.9*t*t,side,fract(seed*7.31+.13*float(child)),-(mv*vec4(P.xyz,1.)).z,col);
}`)
  // 4. tails
  const plumeVertex = head('PLUME', common + curve + ribbon + `
layout(location=0) in vec4 seat;layout(location=1) in vec4 dir;layout(location=2) in vec4 bow;
void main(){
  int v=gl_VertexID,child=v/10,j=v%10;float t=float(j>>1)*.25,edge=float(j&1)*2.-1.;
  float seed=fract(seat.w+float(child)*.377+float(tail)*.1731),s0=seat.x,phi=seat.y+float(tail)*2.399,len=dir.w;
  vec3 d=dir.xyz,b=bow.xyz;
  if(child>0){float k=child==1?1.:-1.;phi+=k*(.05+.09*seed);s0+=(seed-.5)*.006;d*=.76+.3*seed;d.z+=k*(.10+.14*hash(seed*71.));d.y*=.86+.3*hash(seed*13.);}
  vec3 o=(d*t+b*2.*t*(1.-t))*len;
  Place a=along(tail,s0),h=along(tail,s0+o.x*.86/tailLength);
  vec3 up=cross(h.t,h.side),N=h.side*cos(phi)+up*sin(phi),W=cross(h.t,N);float out_=seat.z+o.y;
  vec3 p=h.p+N*out_+W*o.z+h.t*o.x*.14,drag=-h.v*.0105*len*t*t*(.16+.05*seed);float dl=length(drag);p+=drag*(1./(1.+dl*.42));
  float shut;vec3 before=p;p=meet(p,h,length(vec2(out_,o.z))/h.r,shut);
  // heavy fur hangs a little
  p.y-=.05*len*t*t*(1.-abs(h.t.y));
  vec3 dd=(d+b*(2.-4.*t))*len,to=h.t*dd.x+N*dd.y+W*dd.z+drag*2.*t;mat4 mv=view*model;
  vec3 eye=(mv*vec4(p,1.)).xyz,T=normalize(mat3(mv)*to),Nn=normalize(mat3(mv)*(N+h.t*.18+(p-before)*.10));
  float depth=clamp(out_/h.r,0.,1.),lock=floor(seat.w)/7.,open=mix(.14,1.,smoothstep(.34,1.02,depth))*(1.-.66*shut*(1.-.35*t))*(.66+.44*lock),sEnd=s0+o.x/tailLength;
  float seen=smoothstep(.18,.85,.045*unitSize*projection[1][1]*screen.y*.5/max(.01,-eye.z));open=mix(.70*(.80+.25*lock)*(1.-.5*shut),open,mix(.30,1.,seen));
  vec3 white=mix(vec3(.775,.735,.735),vec3(.915,.915,.935),.25+.75*t)*(.84+.22*seed);
  float tip=smoothstep(.72,1.04,sEnd+.06*(seed-.5));vec3 hue=glowColor/max(.001,max(glowColor.r,max(glowColor.g,glowColor.b)));
  vec3 albedo=mix(white,white*mix(vec3(1.),hue,.80),tip*min(1.,glow));
  vec3 c=furLight(eye,normalize(Nn+T*.25),T,albedo,open,buried((model*vec4(p,1.)).xyz)*(1.-.3*t));
  float pulse=.82+.18*sin(time*1.4+float(tail)*1.9);
  c+=glowColor*glow*tip*tip*(.22+.78*t)*(pulse*.55+1.3*h.flare)*(.55+.45*open);
  strand(eye,T,bow.w*thicken,1.-.88*t*t,edge,fract(seed*5.77),-(mv*vec4(a.p,1.)).z,c);
}`)
  // 5. long hair: many strands follow each guide
  const maneVertex = head('MANE', common + ribbon + `
layout(location=0) in vec4 seat;layout(location=1) in vec4 dice;layout(location=2) in vec4 trait;
uniform sampler2D mane;uniform vec3 skull,spine,chest;uniform float segments;const int KN=GUIDENODES;
vec3 node(int g,int k){return texelFetch(mane,ivec2(clamp(k,0,KN-1),g*2),0).xyz;}
vec3 frame_(int g,int k){return texelFetch(mane,ivec2(clamp(k,0,KN-1),g*2+1),0).xyz;}
vec3 path(int g,float f,out vec3 T,out vec3 S){
  int k=min(int(f),KN-2);float t=f-float(k);vec3 b=node(g,k),c=node(g,k+1),a=k>0?node(g,k-1):2.*b-c,d=k<KN-2?node(g,k+2):2.*c-b;
  T=normalize(c-a+t*(2.*(2.*a-5.*b+4.*c-d)+3.*t*(3.*(b-c)+d-a)));S=mix(frame_(g,k),frame_(g,k+1),t);S=normalize(S-T*dot(S,T));
  return .5*(2.*b+t*(c-a+t*(2.*a-5.*b+4.*c-d+t*(3.*(b-c)+d-a))));
}
vec3 bulge;
vec3 place(float t,out vec3 T,out float ring){
  int g=int(seat.x);float len=trait.y,f=mix(1.3*fract(dice.w*9.7+dice.z*3.),dice.y*float(KN-1),t);vec3 S;vec3 p=path(g,f,T,S),U=cross(T,S);if(dot(U,p-mix(skull,chest,clamp((skull.y-p.y)/max(1.,skull.y-chest.y),0.,1.)))<0.)U=-U;
  float fringe=trait.x<.5?1.:0.,fine_=trait.x>.1&&trait.x<.5?.36:1.,u=f/float(KN-1),cm=u*len;
  // five strands in every lock: spread at the scalp, each gathers into its own fine point
  float s_=floor(dice.w*4.999),h0=hash(seat.x*3.7+s_*11.3),h1=hash(seat.x*1.9+s_*5.1+7.),h2=hash(seat.x*7.3+s_*2.7+3.);
  float gather=smoothstep(.06,.55,u),tip=smoothstep(.35,1.,u),own=mix(.58,.09+.17*dice.x,tip);
  float turn_=s_*1.2566+seat.x*2.1;vec2 mid=vec2(cos(turn_),sin(turn_))*(.50+.35*h0)*mix(1.,.62,fringe)*(1.+.55*u*u);
  // at the scalp a lock is flat and ragged, a little further on it is round
  vec2 flat_=vec2(seat.y*1.35,-.12+.16*seat.z)*mix(1.,.7,fringe),o=mix(mix(flat_,seat.yz*mix(1.12,.72,fringe),smoothstep(.02,.26,u)),mid+seat.yz*own,gather)*fine_;
  // soft waves: a whole lock swings together, its strands a little apart; they begin below the cheek and grow
  float ph=trait.z+cm*6.2832/(trait.w*(.90+.22*h1))+(h0-.5)*.75+(dice.z-.5)*.22,amp=smoothstep(6.,24.,cm)*(.70+.60*h2)*mix(1.,.40,fringe);
  o+=vec2(cos(ph)*1.85,.45+.85*sin(ph))*amp;
  // ends flick out
  o+=vec2((h1-.5)*3.4,.60+2.3*h2)*u*u*u*smoothstep(8.,24.,len)*mix(1.,.5,fringe);
  // single hairs that go their own way
  float fly=step(.90,fract(dice.w*17.31+dice.x*3.1)),few=floor(dice.x*9.)+s_*9.+seat.x*45.;vec2 off=mix(vec2(hash(dice.x*33.+1.),hash(dice.x*57.+2.)),vec2(hash(few*.731+1.),hash(few*.397+2.)),fly)-.5;
  o+=off*(.13+fly*vec2(6.0,5.2)*mix(1.,.45,fringe))*smoothstep(.05,1.,u)+fly*vec2(sin(cm*.42+dice.z*20.),cos(cm*.36+dice.x*30.))*.7*smoothstep(3.,14.,cm);
  o+=.035*vec2(sin(cm*1.1+dice.x*40.),cos(cm*.8+dice.z*40.));
  ring=clamp(length(seat.yz)*.75+length(mid)*.35,0.,1.)*sign(dot(S*(mid.x+seat.y)+U*(mid.y+seat.z),U));
  bulge=(S*(seat.y+.55*mid.x)+U*(seat.z+.55*mid.y))*smoothstep(.0,.25,u);
  return p+S*o.x+U*o.y;
}
void main(){
  int j=gl_VertexID;float t=float(j>>1)/segments,edge=float(j&1)*2.-1.;vec3 T,T2;float ring,r2;
  vec3 p=place(t,T,ring),round_=bulge,q=place(min(1.,t+.02),T2,r2);vec3 to=t>=.98?T:normalize(q-p+T*1e-4);
  // outward direction of the whole head of hair
  float h=clamp((skull.y-p.y)/max(1.,skull.y-chest.y),0.,1.);vec3 axis=mix(skull,chest,h);vec3 out_=p-axis;out_.y*=p.y>skull.y?1.:.25;out_=normalize(out_);
  mat4 mv=view*model;vec3 eye=(mv*vec4(p,1.)).xyz,V=normalize(-eye),Tv=normalize(mat3(mv)*to),No=normalize(mat3(mv)*(out_+.68*round_));
  vec3 N=normalize(No-Tv*dot(No,Tv)+.001);
  // light rolls over every lock: inner hair is darker
  float strandTone=hash(seat.x*3.1+floor(dice.w*4.999)*7.7),depthIn=.5+.5*ring,open=mix(.64,1.,smoothstep(0.,.9,depthIn))*mix(.78,1.,smoothstep(0.,.12,t))*(.74+.30*strandTone);
  vec3 white=vec3(.935,.922,.928)*(.88+.15*dice.x)*mix(vec3(1.),vec3(.98,.965,.99),.5*hash(seat.x*5.3))*mix(vec3(1.),vec3(1.,.975,.965),1.-open);
  float deep=buried((model*vec4(p,1.)).xyz);
  vec3 c=furLight(eye,N,Tv,white,open,max(0.,deep-1.6)*.36);
  // white hair glows from inside: even the far side of a strand stays light
  c=max(c,white*(keyColor*.35+mix(groundColor,skyColor,.66)*.86)*mix(.70,1.,open)*mix(1.,.74,smoothstep(1.,9.,deep)));
  // silky highlight band
  vec3 H=normalize(V+keyDir);float shift=.10*(dice.z-.5),s1=dot(normalize(Tv+N*(-.08+shift)),H),s2=dot(normalize(Tv+N*(.14+shift)),H);
  c+=keyColor*exp(-.3*max(0.,deep-1.))*smoothstep(-.15,.6,dot(N,keyDir))*(.30*pow(max(0.,1.-s1*s1),120.)+.19*white*pow(max(0.,1.-s2*s2),26.))*open;
  strand(eye,Tv,seat.w*thicken,(1.-.85*smoothstep(.72,1.,t))*mix(.7,1.,smoothstep(0.,.06,t)),edge,fract(dice.x*7.77+dice.w*3.3),-(mv*vec4(mix(skull,chest,.35),1.)).z,c);
}`)
  const hair = head('HAIR', `precision highp float;
in vec3 shade;out vec4 pixel;
vec3 display(vec3 c){c=max(c,0.);c=mix(c,1.-.45*exp(min(vec3(0.),(.55-c)*1.9)),step(.55,c));return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.4166667))-.055,step(.0031308,c));}
void main(){pixel=vec4(display(shade),1.);}`)
  // 6. eyes
  const eyeVertex = head('EYE', common + `
layout(location=0) in vec3 ball;uniform mat4 globe;uniform vec3 lookFrom;
out vec3 eye,N,q,ray,at;
void main(){
  // the clear cornea bulges out in front of the iris
  float c=ball.z,bulge=.045*smoothstep(.85,.99,c);q=ball*(1.+bulge);vec3 p=(globe*vec4(q,1.)).xyz;mat4 mv=view*model;at=(model*vec4(p,1.)).xyz;eye=(mv*vec4(p,1.)).xyz;
  vec3 n=normalize(ball-vec3(0.,0.,1.)*bulge*.0+vec3(ball.xy,0.)*bulge*2.2);N=mat3(mv)*(mat3(globe)*n);ray=transpose(mat3(globe))*(transpose(mat3(mv))*eye);gl_Position=projection*vec4(eye,1.);
}`)
  const eyePaint = head('EYEF', common + `
in vec3 eye,N,q,ray,at;out vec4 pixel;uniform vec3 irisDeep,irisMid,irisPale;uniform float pupil,lidUp,lidLow,side;
// round, without the squares that plain noise shows up close
float soft(vec3 p){return (noise(p)+noise(mat3(.36,.48,-.80,-.80,.60,0.,.48,.64,.60)*p*1.13+17.)+noise(mat3(.60,0.,.80,.48,.80,-.36,-.64,.60,.48)*p*.91+31.))/3.;}
float dots(vec2 p){vec2 i=floor(p),f=fract(p)-.5;float h=hash(dot(i,vec2(1.,57.))+3.);vec2 o=(vec2(hash(h*91.),hash(h*47.))-.5)*.56;return smoothstep(.19,.03,length(f-o))*smoothstep(.60,.95,h);}
vec3 room(vec3 r,vec3 hn){
  float u=dot(r,upDir),s=dot(r,rightDir),f=dot(r,screenDir);vec3 c=mix(groundColor*.5,skyColor*.9,smoothstep(-.3,.6,u));
  // a soft window and a small lamp
  vec2 w=vec2(dot(hn,rightDir)+.185,dot(hn,upDir)-.175)*2.;float l1=length(w*vec2(1.,.80)),l2=length(w+vec2(.130,-.010)),win=3.*smoothstep(.082,.040,l1)+2.2*smoothstep(.050,.020,l2)+.34*exp(-l1*l1*52.)+.7*smoothstep(.030,.012,length(w+vec2(.20,.27)));c+=keyColor*11.*win;
  c+=skyColor*.9*smoothstep(.15,.05,length(vec2(s-.42,u+.40)));return c+backColor*pow(max(0.,dot(r,backDir)),10.);
}
void main(){
  vec3 n=normalize(N),V=normalize(-eye),d=normalize(ray);const float A=.49;                         // sin of the iris angle
  float r0=length(q.xy);
  // look through the dome onto the iris disc
  vec3 inn=refract(d,normalize(q),1./1.30);float z0=.858;float go=(z0-.045*(1.-min(1.,r0/A))-q.z)/min(-.12,inn.z);vec3 hit=q+inn*max(0.,go);
  vec2 uv=(q.z>.825?hit.xy:q.xy)/A;float r=length(uv),a=atan(uv.y,uv.x);
  vec3 white=vec3(.74,.765,.83);white=mix(white,vec3(.92,.70,.74),.34*smoothstep(1.15,1.6,r)*(.5+.5*soft(vec3(a*7.,r*5.,2.))));white*=.95+.05*soft(q*4.);
  // iris: threads at three depths that run from the pupil to the rim, a frill round the pupil, small pits and clouds
  vec2 ring=vec2(cos(a),sin(a));float warp=noise(vec3(ring*2.6,r*3.1))-.5,deep_=clamp(-inn.z,.3,1.);
  vec2 r1=vec2(cos(a+warp*.34),sin(a+warp*.34)),uv2=uv+inn.xy/deep_*.10*(1.-r);float a2=atan(uv2.y,uv2.x),rr=length(uv2);vec2 r2=vec2(cos(a2-warp*.22),sin(a2-warp*.22));
  float t1=1.-abs(2.*noise(vec3(r1*7.5,r*1.5+2.))-1.),t2=1.-abs(2.*noise(vec3(r2*15.,rr*1.9+7.))-1.),t3=noise(vec3(r1*31.,r*2.6+13.)),cloud=clamp((soft(vec3(uv*2.3+4.,1.))*.6+soft(vec3(uv*5.1,6.))*.4-.5)*1.5+.5,0.,1.);
  float thread=pow(t1,2.2)*.50+pow(t2,2.6)*.38+t3*.24;
  float frill=.40+.075*(noise(vec3(r1*5.,3.))-.5)+.05*(t2-.5),inner=smoothstep(frill+.035,frill-.045,r),edge_=exp(-pow((r-frill)/.040,2.));
  float pit=smoothstep(.56,.72,soft(vec3(r1*4.4,r*3.4+21.)))*smoothstep(frill,frill+.10,r)*smoothstep(.84,.62,r);
  float down=.5-.5*(uv.y+.30*uv.x*side),low_=smoothstep(.22,.98,down+.26*(cloud-.5));
  vec3 col=mix(irisDeep,irisMid,smoothstep(-.02,.46,down+.22*(cloud-.5)));
  col=mix(col,irisPale,low_*(.34+.66*thread)*(1.-.45*smoothstep(.74,1.,r)));
  col=mix(col,col*vec3(.80,1.10,1.06)+vec3(.0,.012,.012),inner*.8);
  col*=.60+.72*thread;col*=1.-.52*pit;
  col+=irisPale*(.34*edge_*(.25+.75*low_)*(.4+.9*t2)+.50*pow(thread,3.)*low_*smoothstep(.96,.70,r));
  // fine sparks in the depth
  float spark=(dots(uv2*mat2(.8,-.6,.6,.8)*9.)+.7*dots(uv2*mat2(.5,.866,-.866,.5)*15.+4.))*smoothstep(.98,.75,r)*smoothstep(.25,.5,r);col+=vec3(.34,.50,.62)*spark*(.14+.42*low_);
  vec2 slit=vec2(1.,.86);float pr=length(uv*slit)/(pupil*(1.+.10*(t2-.5)+.06*(t3-.5)));
  // smoky shade over the upper half and round the pupil
  col*=mix(.30,1.,smoothstep(-.02,.55,down+.16*(cloud-.5)));col=mix(irisDeep*.06,col,smoothstep(.72,1.30,pr)*(.62+.38*smoothstep(1.1,2.1,pr)));
  float rim=smoothstep(.84,.99,r+.03*(t1-.5));col=mix(col,irisDeep*.42,rim*.86);
  float in_=1.-smoothstep(.965,1.05,r);
  // light gathers on the side away from the lamp
  float gather=pow(max(0.,dot(normalize(vec3(uv,.55)),normalize(vec3(.25*side,-.85,.35)))),2.)*(1.-smoothstep(.7,1.,r))*smoothstep(1.,2.1,pr)*(.45+.9*thread);
  float nl=dot(n,keyDir),sun=mix(.35,1.,sunny(at,.35));
  // shade of lid and lashes falls on the upper eye
  float el=asin(clamp(q.y/length(q),-1.,1.)),ao_=atan(q.x*sign(side),q.z),up=dot(n,upDir),hi_=lidUp-.66*smoothstep(-.28,-.92,ao_)-.26*smoothstep(.25,1.05,ao_),lo_=lidLow-.44*smoothstep(.45,1.05,ao_),lid=mix(smoothstep(.0,.26,hi_-el)*.45+.55,smoothstep(.0,.42,hi_-el)*.66+.34,in_),low=smoothstep(-.02,.20,el+lo_)*.25+.75;
  vec3 lit=keyColor*(.30+.55*smoothstep(-.4,.9,nl))*sun+skyColor*.80+groundColor*.35+(screenL+screenR)*.4;
  vec3 c=mix(white*lit*.86,col*(lit*1.35+.13)+irisPale*gather*.85*keyColor,in_)*lid*low;
  vec3 R=reflect(-V,n);float f=.025+.975*pow(1.-max(0.,dot(n,V)),5.);
  c+=room(R,n)*(f*1.1+.055*in_)*mix(.6,1.,lid);
  // tear line along the lower lid
  c+=keyColor*.10*smoothstep(.04,.01,abs(el+lo_-.05))*(.3+.7*sun)*step(0.,q.z);
  pixel=vec4(display(c),1.);
}`)
  const nothing = '#version 300 es\nprecision highp float;out vec4 pixel;void main(){pixel=vec4(1.);}'
  const depthSkin = head('DSKIN', common + skinned + `
layout(location=1) in float kind;
void main(){ivec2 c=cellOf(gl_VertexID);gl_Position=lamp*(model*vec4(texelFetch(skinP,c,0).xyz+texelFetch(skinN,c,0).xyz*.25*min(2.,texelFetch(skinC,c,0).w)*(kind>.5?0.:1.),1.));if(kind>8.5)gl_Position=vec4(3.);}`)
  const depthCore = head('DCORE', common + curve + `
layout(location=0) in vec2 pt;
void main(){Place o=along(tail,pt.x);vec3 up=cross(o.t,o.side);gl_Position=lamp*(model*vec4(o.p+(o.side*cos(pt.y)+up*sin(pt.y))*o.r*.62,1.));}`)
  const depthMane = head('DMANE', common + `
uniform sampler2D mane;const int KN=GUIDENODES;
void main(){int g=gl_InstanceID,k=max(gl_VertexID>>1,BAREFACE);vec3 p=texelFetch(mane,ivec2(k,g*2),0).xyz,q=texelFetch(mane,ivec2(min(k+1,KN-1),g*2),0).xyz,o=texelFetch(mane,ivec2(max(k-1,0),g*2),0).xyz;
  vec4 a=lamp*(model*vec4(p,1.)),b=lamp*(model*vec4(q,1.))-lamp*(model*vec4(o,1.));vec2 n=normalize(vec2(-b.y,b.x)+1e-6);a.xy+=n*(float(gl_VertexID&1)*2.-1.)*.85*(1.-.6*float(k)/float(KN-1))*unitSize*length(vec3(lamp[0].x,lamp[1].x,lamp[2].x));gl_Position=texelFetch(mane,ivec2(0,g*2),0).w<1.5?vec4(3.):a;}`)
  const halo = head('HALO', common + curve + `
out vec2 uv;out float power;
void main(){int i=gl_InstanceID;vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;uv=q;vec3 a=cell(i,0,LAST).xyz,b=cell(i,0,LAST-2).xyz;float f=cell(i,1,LAST).w;power=.5+1.5*f;
  vec4 e=view*model*vec4(a+normalize(a-b)*1.5,1.);e.xy+=q*(15.+6.*f)*unitSize;e.z+=4.*unitSize;gl_Position=projection*e;}`)
  const haloPaint = head('HALOF', `precision highp float;
in vec2 uv;in float power;uniform vec3 glowColor;uniform float glow;out vec4 pixel;
void main(){float r=length(uv),a=exp(-r*r*4.2)-.015;if(a<=0.)discard;pixel=vec4(glowColor*a*power*glow*.13,0.);}`)
  return { poseVertex, posePaint, skinVertex, coreVertex, surface, coatVertex, plumeVertex, maneVertex, hair, eyeVertex, eyePaint, nothing, depthSkin, depthCore, depthMane, halo, haloPaint }
}
