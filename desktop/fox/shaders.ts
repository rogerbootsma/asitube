import { NODES, plumeText } from './tails'

// Everything is lit in view space, so the same fox works in any scene.
const common = `
precision highp float;precision highp int;precision highp sampler2D;
uniform mat4 model,view,projection,lamp;
uniform vec3 keyDir,keyColor,skyColor,groundColor,backDir,backColor,screenL,screenR,screenDir,rightDir,upDir,glowColor;
uniform float unitSize,time,glow;
uniform sampler2D depthMap;
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=dot(i,vec3(1.,57.,113.));
  return mix(mix(mix(hash(n),hash(n+1.),f.x),mix(hash(n+57.),hash(n+58.),f.x),f.y),mix(mix(hash(n+113.),hash(n+114.),f.x),mix(hash(n+170.),hash(n+171.),f.x),f.y),f.z);}
// Centimetres of fox between the key light and this point.
float buried(vec3 p){
  vec4 c=lamp*vec4(p,1.);vec3 q=c.xyz*.5+.5;
  float s=0.;
  for(int i=0;i<4;i++){
    vec2 o=vec2(i==0||i==3?-1.:1.,i<2?-1.:1.)*(i%2==0?.0062:.0098);
    s+=max(0.,q.z-textureLod(depthMap,q.xy+o,0.).r);
  }
  return s*.25*LAMP_RANGE;
}
vec3 display(vec3 c){
  c=max(c,0.);c=mix(c,1.-exp(-1.18*c),smoothstep(.45,1.2,c));
  return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.4166667))-.055,step(.0031308,c));
}
vec3 furLight(vec3 p,vec3 N,vec3 T,vec3 albedo,float open,float deep){
  vec3 V=normalize(-p),H=normalize(V+keyDir);
  float nl=dot(N,keyDir),through=exp(-.22*max(0.,deep-.5)),wrap=pow(smoothstep(-.52,1.,nl),1.35);
  // White fur passes light from hair to hair: shadows stay soft and cool.
  float lit=wrap*mix(.40,1.,through);
  vec3 c=albedo*keyColor*lit*.60*mix(vec3(.40,.385,.48),vec3(1.),open)*mix(vec3(.94,.92,1.10),vec3(1.),lit);
  vec3 dome=mix(groundColor,skyColor,.5+.5*dot(N,upDir));
  // Deep in the coat the light turns to lavender.
  c+=albedo*dome*mix(vec3(.285,.27,.365),vec3(1.),open*open);
  // What bounces inside the coat comes out warmer.
  c+=albedo*albedo*vec3(1.0,.975,.985)*(keyColor*.085*(.4+.6*through)+.10*dome)*open;
  float th=dot(normalize(T-N*.09),H),t2=dot(normalize(T+N*.16),H);
  c+=keyColor*through*(.085*pow(max(0.,1.-th*th),52.)+.10*albedo*pow(max(0.,1.-t2*t2),9.))*smoothstep(-.25,.5,nl)*open*open;
  float edge=pow(1.-clamp(abs(dot(N,V)),0.,1.),2.2),behind=smoothstep(.1,-.9,dot(V,keyDir));
  c+=keyColor*albedo*edge*behind*through*.75*open;
  c+=backColor*albedo*(.16+.84*edge)*smoothstep(-.3,.9,dot(N,backDir))*open;
  float side=smoothstep(-1.,1.,1.5*dot(N,rightDir));
  c+=albedo*mix(screenL,screenR,side)*smoothstep(-.35,.9,dot(N,screenDir))*(.35+.65*open);
  return c;
}`
const skinning = `
uniform sampler2D bones;
mat4x3 joint(float j){int x=int(j+.5)*3;vec4 a=texelFetch(bones,ivec2(x%240,x/240),0),b=texelFetch(bones,ivec2((x+1)%240,x/240),0),c=texelFetch(bones,ivec2((x+2)%240,x/240),0);
  return transpose(mat3x4(a,b,c));}
mat4x3 pose(vec4 j,vec4 w){mat4x3 m=joint(j.x)*w.x;if(w.y>0.)m+=joint(j.y)*w.y;if(w.z>0.)m+=joint(j.z)*w.z;if(w.w>0.)m+=joint(j.w)*w.w;return m;}
vec3 unpack(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-v.z,0.);v.x+=v.x>=0.?-t:t;v.y+=v.y>=0.?-t:t;return normalize(v);}`
const ribbon = `
uniform vec2 screen;uniform float thicken;
out vec3 shade;
// A hair never gets thinner than a pixel. Where it would, fewer hairs are
// drawn at full strength, which keeps the density and stays crisp. The choice
// hangs on the root alone, so a hair is there or not, never torn.
void strand(vec3 p,float far,vec3 along,float width,float taper,float side,float chance,vec3 color){
  vec4 c=projection*vec4(p,1.);
  vec4 e=projection*vec4(p+along*.01*max(.0001,-p.z),1.);
  vec2 d=(e.xy/e.w-c.xy/c.w)*screen;
  vec2 n=normalize(vec2(-d.y,d.x)+1e-6);
  float px=width*unitSize*projection[1][1]*screen.y*.5/max(-far,1e-3);
  float draw=max(px,1.05);
  c.xy+=n*side*draw*taper/screen*c.w;
  gl_Position=chance*draw>px?vec4(3.,3.,3.,1.):c;
  shade=color;
}`

const curve = `
uniform sampler2D tails;uniform int tail;uniform ivec3 friends;uniform vec3 friendly;
const int LAST=${NODES - 1};const float SEG=float(LAST);
vec4 cell(int i,int row,int k){return texelFetch(tails,ivec2(clamp(k,0,LAST),i*4+row),0);}
uniform float fullness;
${plumeText}
struct Place{vec3 p,t,side,v;float r,flare;vec3 u;};
Place along(int i,float s){
  float f=clamp(s,0.,1.)*SEG;int k=min(int(f),LAST-1);float t=f-float(k);
  vec3 b=cell(i,0,k).xyz,c=cell(i,0,k+1).xyz,a=k>0?cell(i,0,k-1).xyz:2.*b-c,d=k<LAST-1?cell(i,0,k+2).xyz:2.*c-b;
  Place o;
  o.p=.5*(2.*b+t*(c-a+t*(2.*a-5.*b+4.*c-d+t*(3.*(b-c)+d-a))));
  o.t=normalize(.5*(c-a+t*(2.*(2.*a-5.*b+4.*c-d)+3.*t*(3.*(b-c)+d-a))));
  o.p+=o.t*max(0.,s-1.)*${'LENGTH'};
  vec4 e=mix(cell(i,1,k),cell(i,1,k+1),t);
  o.side=normalize(e.xyz-o.t*dot(e.xyz,o.t));o.flare=e.w;
  o.v=mix(cell(i,2,k).xyz,cell(i,2,k+1).xyz,t);
  o.u=mix(cell(i,3,k).xyz,cell(i,3,k+1).xyz,t);
  o.r=plume(s)*fullness;return o;
}
// The round core of a neighbour at the place nearest to us.
vec4 core(int i,float u,out vec3 dir){
  int k=min(int(u),LAST-1);float t=u-float(k);vec4 a=cell(i,0,k),b=cell(i,0,k+1);
  dir=normalize(b.xyz-a.xyz);return mix(a,b,t);
}
// Fur meets fur where both tails are equally deep. Hair beyond that line is
// pressed back to it, and the seam gets darker.
vec3 meet(vec3 p,Place o,float mine,out float shut){
  shut=0.;
  for(int n=0;n<3;n++){
    if(friendly[n]<=0.)continue;
    vec3 dir;vec4 c=core(friends[n],o.u[n],dir);
    vec3 q=p-c.xyz;q-=dir*clamp(dot(q,dir),-9.,9.);
    float l=length(q),wide=max(c.w,1.5),theirs=l/wide;
    float over=clamp((min(mine,1.1)-theirs)*friendly[n],-2.,1.);
    float press=.5*(over+sqrt(over*over+.006));
    p+=q/max(l,.01)*press*.52*wide;
    shut=max(shut,(1.-smoothstep(.55,1.55,theirs))*friendly[n]);
  }
  return p;
}`

export function sources(length: number, range: number) {
  const head = (kind: string, text: string) => '#version 300 es\n' + text.replaceAll('LAMP_RANGE', range.toFixed(2)).replaceAll('LENGTH', 'tailLength').replace('precision highp float;', `precision highp float;\n#define ${kind}\nuniform float tailLength;\n`)
  const coatVertex = head('COAT', common + skinning + ribbon + `
layout(location=0) in vec3 root;layout(location=1) in vec2 info;layout(location=2) in vec3 dir;layout(location=3) in float size;
layout(location=4) in vec3 bow;layout(location=5) in float thick;layout(location=6) in vec2 normal;layout(location=7) in float tone;
layout(location=8) in vec4 joints;layout(location=9) in vec4 weights;
uniform float grid;uniform vec3 wind;uniform bool whisker;
void main(){
  int v=gl_VertexID,child=v/12,j=v%12;float t=float(j>>1)*.2,side=float(j&1)*2.-1.;
  float seed=hash(float(gl_InstanceID)*.731+float(child)*17.3),len=size*size*12.;
  vec3 n=unpack(normal),d=normalize(dir)*len,b=bow*len,r=root*grid;
  // Tufts: neighbours lean the same way and share light and shade.
  vec3 tuft=vec3(noise(r*.62),noise(r*.62+31.),noise(r*.62+67.))-.5;
  float furry=whisker?0.:smoothstep(1.7,4.2,len),lock=noise(r*1.15+11.);
  tuft-=n*dot(tuft,n);
  d+=tuft*len*.34*furry;b+=tuft*len*.16*furry;
  vec3 across=normalize(cross(d,n)+1e-5);
  if(child>0){
    float s=child==1?1.:-1.;
    // Short hair stands close, so its company has to spread wider to cover.
    float wide=.016+.03*len+.055*(1.-smoothstep(.5,1.6,len));
    r+=across*s*wide*(.5+.9*seed)+d*(seed-.5)*.5*(1.-smoothstep(.5,1.6,len));
    d=d*(.74+.28*seed)+across*s*len*(.05+.14*hash(seed*91.))*(1.-.62*furry)+n*len*.09*(seed-.4);
    b*=.7+.5*seed;
  }
  mat4x3 m=pose(joints,weights);
  vec3 p=m*vec4(r,1.);mat3 q=mat3(m);
  vec3 D=q*d,B=q*b,G=q*n;
  // Long hair hangs, whatever pose she is in, but never into her skin.
  float hang=whisker?0.:smoothstep(1.4,5.4,len)*.82;
  D.y-=len*hang;if(!whisker)D-=G*min(0.,dot(D,G)-.10*len*(1.-info.y));D*=len/max(length(D),.01);
  // Loose tips follow moving air a little.
  float loose=min(1.,len*.28);
  vec3 air=wind*(.55+.45*sin(time*2.3+r.x*.34+r.z*.22+seed*1.7))*loose*len*.16;
  vec3 at=p+D*t+B*2.*t*(1.-t)+air*t*t,to=D+B*(2.-4.*t)+air*2.*t;
  mat4 mv=view*model;
  vec3 eye=(mv*vec4(at,1.)).xyz,T=normalize(mat3(mv)*to),Nn=normalize(mat3(mv)*G);
  float streak=noise(r*vec3(2.1,2.1,1.3)+5.)*.6+noise(r*vec3(5.3,5.3,2.6)+9.)*.4;
  vec3 N=normalize(Nn+T*mix(.5,.34,furry));
  float open=info.x*mix(mix(.84,.50,furry),1.,smoothstep(0.,.9,t+.22*(1.-loose)))*mix(1.,.70+.45*lock,furry*.8);
  vec3 white=mix(vec3(.69,.67,.785),vec3(.91,.92,.955),mix(.72,.25,furry)+mix(.28,.75,furry)*t)*mix(.86,1.04,tone)*mix(.80+.10*seed+.20*streak,.92+.12*seed,furry);
  vec3 albedo=mix(white,vec3(.045,.04,.05),info.y);
  if(whisker){albedo=vec3(.74,.74,.79);open=1.;}
  vec3 c=furLight(eye,N,T,albedo,open,buried((model*vec4(mix(p+G*(.55+.35*min(len,2.)),at,.25+.5*furry),1.)).xyz)*(1.-.25*t));
  // Whiskers are clear and catch light all round, so they never turn dark on a white face.
  if(whisker)c=mix(c,(keyColor*.34+skyColor*.50+groundColor*.20+(screenL+screenR)*.25)*vec3(.92,.93,1.),.72);
  float taper=whisker?.62-.52*t:1.-.9*t*t;
  strand(eye,(mv*vec4(p,1.)).z,T,thick*.06*thicken*(whisker?1.:mix(.9,1.5,loose)),taper,side,whisker?0.:fract(seed*7.31+.13*float(child)),c);
}`)
  const plumeVertex = head('PLUME', common + curve + ribbon + `
layout(location=0) in vec4 seat;layout(location=1) in vec4 dir;layout(location=2) in vec4 bow;
void main(){
  int v=gl_VertexID,child=v/12,j=v%12;float t=float(j>>1)*.2,edge=float(j&1)*2.-1.;
  float seed=fract(seat.w+float(child)*.377+float(tail)*.1731),s0=seat.x,phi=seat.y+float(tail)*2.399,len=dir.w;
  vec3 d=dir.xyz,b=bow.xyz;
  if(child>0){float k=child==1?1.:-1.;phi+=k*(.05+.09*seed);s0+=(seed-.5)*.006;d*=.76+.3*seed;d.z+=k*(.10+.14*hash(seed*71.));d.y*=.86+.3*hash(seed*13.);}
  vec3 o=(d*t+b*2.*t*(1.-t))*len;
  // Most of a hair's length follows the bending tail, the rest stands off.
  Place a=along(tail,s0);
  Place h=along(tail,s0+o.x*.93/tailLength);
  vec3 up=cross(h.t,h.side),N=h.side*cos(phi)+up*sin(phi),W=cross(h.t,N);
  // Everything closes in on the tip, so each tail ends in a point.
  float reach=s0+o.x/tailLength,pinch=1.-.80*smoothstep(.80,1.14,reach);
  pinch*=fullness;float out_=(seat.z+o.y)*pinch;o.z*=pinch;
  vec3 p=h.p+N*out_+W*o.z+h.t*o.x*.07;
  vec3 drag=-h.v*.0105*len*t*t*(.16+.05*seed);float dl=length(drag);p+=drag*(1./(1.+dl*.42));
  float shut;
  vec3 before=p;p=meet(p,h,length(vec2(out_,o.z))/max(h.r,2.5),shut);
  vec3 dd=(d+b*(2.-4.*t))*len;
  vec3 to=h.t*dd.x+N*dd.y+W*dd.z+drag*2.*t;
  mat4 mv=view*model;
  vec3 eye=(mv*vec4(p,1.)).xyz,T=normalize(mat3(mv)*to),Nn=normalize(mat3(mv)*(N+h.t*.18+(p-before)*.10));
  float depth=clamp(out_/h.r,0.,1.);
  float lock=floor(seat.w)/7.;
  float open=mix(.34,1.,smoothstep(.22,.95,depth))*(1.-.60*shut*(1.-.35*t))*(.74+.34*lock);
  float sEnd=s0+o.x/tailLength;
  vec3 white=mix(vec3(.66,.64,.775),vec3(.915,.93,.965),.15+.85*t)*(.91+.13*seed);
  float tip=smoothstep(.50,1.06,sEnd+.07*(seed-.5));
  vec3 tint=glowColor/max(.001,max(glowColor.r,max(glowColor.g,glowColor.b)));
  vec3 albedo=mix(white,white*mix(vec3(1.),tint,.24),tip*min(1.,glow));
  vec3 c=furLight(eye,normalize(Nn+T*.25),T,albedo,open,buried((model*vec4(p,1.)).xyz)*(1.-.3*t));
  float pulse=.82+.18*sin(time*1.4+float(tail)*1.9);
  vec3 shine=mix(glowColor,vec3(dot(glowColor,vec3(.33))),.22);
  c+=shine*glow*tip*tip*(.25+.75*t)*(pulse*.20+.70*h.flare)*(.45+.55*open);
  strand(eye,(mv*vec4(a.p,1.)).z,T,bow.w*thicken,1.-.88*t*t,edge,fract(seed*5.77),c);
}`)
  const skinVertex = head('SKIN', common + skinning + `
layout(location=0) in vec3 root;layout(location=1) in vec2 normal;layout(location=2) in vec2 info;layout(location=3) in vec3 color;layout(location=4) in vec4 joints;layout(location=5) in vec4 weights;layout(location=6) in float bare;
uniform float grid;
out float shortCoat,hidden;
out vec3 eye,N,tint,rest,gaze,toLamp,toRight;out float ao;flat out int part;
void main(){
  mat4x3 m=pose(joints,weights);rest=root*grid;vec3 n=unpack(normal);
  vec3 p=m*vec4(rest,1.);mat4 mv=view*model;
  eye=(mv*vec4(p,1.)).xyz;N=mat3(mv)*(mat3(m)*n);tint=color*color;ao=info.y;shortCoat=bare;part=int(info.x*255.+.5);
  gaze=transpose(mat3(m))*(transpose(mat3(mv))*(-eye));
  mat3 back=transpose(mat3(m))*transpose(mat3(mv));
  toLamp=back*normalize(vec3(keyDir.xy*vec2(1.,.6)+vec2(0.,.45),.001));toRight=back*rightDir;
  hidden=buried((model*vec4(p+mat3(m)*n*.6,1.)).xyz);
  gl_Position=projection*vec4(eye,1.);
}`)
  const coreVertex = head('CORE', common + curve + `
layout(location=0) in vec2 at;
out float shortCoat,hidden;
out vec3 eye,N,tint,rest,gaze,toLamp,toRight;out float ao;flat out int part;
void main(){
  toLamp=toRight=vec3(0.);Place o=along(tail,at.x);vec3 up=cross(o.t,o.side),n=o.side*cos(at.y)+up*sin(at.y);
  float end=1.-smoothstep(.72,.97,at.x);
  vec3 p=o.p+n*o.r*.47*end;float shut;p=meet(p,o,.47,shut);
  mat4 mv=view*model;eye=(mv*vec4(p,1.)).xyz;N=mat3(mv)*n;
  float tip=smoothstep(.76,1.02,at.x);
  tint=mix(vec3(.70,.68,.80),glowColor,tip*.3*min(1.,glow));ao=.50*(1.-.5*shut);rest=vec3(at.x*90.,at.y*9.,float(tail));gaze=vec3(0.);shortCoat=0.;part=-1;hidden=buried((model*vec4(p+n*2.,1.)).xyz);
  gl_Position=projection*vec4(eye,1.);
}`)
  const surface = head('SURFACE', common + `
in vec3 eye,N,tint,rest,gaze,toLamp,toRight;in float ao,shortCoat,hidden;flat in int part;
uniform vec3 globeL,globeR,irisColor;uniform float pupil;
out vec4 pixel;
vec3 world(vec3 r){
  float u=dot(r,upDir),s=dot(r,rightDir);
  vec3 c=mix(groundColor*.5,skyColor*1.15,smoothstep(-.25,.55,u));
  c+=skyColor*1.6*smoothstep(.72,.9,u);
  c+=mix(screenL,screenR,.5+.5*s)*1.5*smoothstep(.72,.95,dot(r,screenDir));
  return c+backColor*.8*pow(max(0.,dot(r,backDir)),18.);
}
// Her eye: a clear dome, and behind it an iris of fine threads that gathers light at the bottom.
uniform vec4 gazing;
const float BALL=1.66;const vec3 GAZE=vec3(0.4759,0.1908,0.8586),LH=vec3(0.8090,0.0000,-0.5878),LU=vec3(-0.1322,0.9744,-0.1820);
vec3 iris(vec3 n,vec3 V,out float lid,out float clear){
  float side=rest.x>0.?1.:-1.;vec3 c=rest.x>0.?globeL:globeR,m=vec3(side,1.,1.);
  vec3 q=(rest-c)*m/BALL,g=normalize(gaze*m),h=normalize(cross(vec3(0.,1.,0.),GAZE)),v=cross(GAZE,h);
  float cs=dot(q,GAZE);
  vec3 ray=refract(-g,normalize(q),1./1.34);
  float go=max(0.,cs-.815)/max(.15,-dot(ray,GAZE));
  vec3 hit=q+ray*min(go,.5);
  vec2 uv=vec2(dot(hit,h),dot(hit,v))/.57;float r=length(uv),a=atan(uv.y,uv.x);
  clear=1.-smoothstep(.94,1.04,r);
  float w1=noise(vec3(a*3.+20.,r*3.,4.)),aa=a+.10*(w1-.5);
  float fine=noise(vec3(aa*52.+300.,r*2.6,9.)),mid=noise(vec3(aa*23.+150.,r*3.2,3.)),wide=noise(vec3(aa*8.+60.,r*2.,1.));
  float fibre=.50*fine+.34*mid+.16*wide;
  float hole=mix(.20,.44,pupil),d=length(uv*vec2(1.06,.94))/hole;
  vec3 deep=irisColor*irisColor*vec3(.10,.30,.50),pale=mix(irisColor,vec3(.62,1.,1.),.50);
  vec3 col=mix(irisColor*vec3(.50,.90,1.),deep,smoothstep(.46,.93,r));
  // A brighter, frayed ring around the pupil.
  float ring=exp(-pow((r-hole-.13-.10*mid)/.15,2.));
  col=mix(col,pale,ring*.62);
  col*=.50+1.02*fibre*fibre+.28*fibre;
  col+=pale*.34*pow(fine,5.)*(1.-smoothstep(.45,.92,r));
  // Light enters from above and lands on the lower half.
  float pool=smoothstep(.55,-.85,uv.y+.25*uv.x*side);
  col*=mix(.42,1.75,pool);
  col+=pale*.20*pool*smoothstep(.95,.45,abs(r-.62)*2.4);
  col*=smoothstep(.93,1.10,d);
  col=mix(col,vec3(.006,.012,.030),smoothstep(.80,.97,r));
  vec3 white=mix(vec3(.055,.045,.060),vec3(.20,.17,.20),smoothstep(1.05,1.9,r));
  col=mix(white,col,clear);
  // The upper lid throws its shadow on the ball and travels with every blink.
  vec2 s=vec2(dot(q,LH)+side*gazing.x,dot(q,LU)-gazing.y)*BALL-vec2(.02,.03);s=vec2(s.x*0.9455+s.y*0.3256,s.y*0.9455-s.x*0.3256);
  float x=clamp(s.x/1.40,-1.,1.),e=1.-x*x,hi=.63*pow(e,.84)*(1.-.18*x),lo=-.59*pow(e,.95)*(1.+.30*x);
  hi-=gazing.z*.68*BALL*(hi-lo)/1.40;
  lid=mix(.20,1.,smoothstep(-.02,.52,hi-s.y))*mix(.55,1.,smoothstep(-.02,.14,s.y-lo));
  return col;
}
void main(){
  vec3 n=normalize(N)*(gl_FrontFacing||part==3?1.:-1.),V=normalize(-eye),H=normalize(V+keyDir);
  float nl=dot(n,keyDir);
  if(part==3){
    float lid,clear;vec3 col=iris(n,V,lid,clear);
    vec3 R=reflect(-V,n);float f=.025+.97*pow(1.-max(0.,dot(n,V)),5.);
    // In the dark her eyes keep a little light of their own.
    vec3 c=col*(keyColor*(.42+.42*smoothstep(-.3,.9,nl))+skyColor*.75+groundColor*.35+(screenL+screenR)*.4)*lid+col*.20*(.35+.65*lid)*clear;
    c+=world(R)*(f*.8+.018)*lid;
    // Two glints, always on the lamp's side and always within the iris, so that neither eye looks empty.
    vec3 k=normalize(toLamp),W=normalize(gaze),B=normalize(rest-(rest.x>0.?globeL:globeR)),X=normalize(toRight),Y=normalize(k-X*dot(k,X)-W*.001);float turn=clamp(dot(k,X)*1.6,-1.,1.);vec3 M=normalize(W*.14+GAZE*vec3(rest.x>0.?1.:-1.,1.,1.)*.86),L1=normalize(M+.25*Y+.20*turn*X),L2=normalize(M-.23*Y-.20*turn*X);
    float g1=dot(B,L1),g2=dot(B,L2);
    c+=(keyColor*1.5+.25)*smoothstep(.9950,.9966,g1)*mix(.6,1.,lid)+keyColor*.16*smoothstep(.965,.998,g1)*lid;
    c+=(skyColor*.9+.10)*smoothstep(.9972,.9990,g2)*.50;
    pixel=vec4(display(c),1.);return;
  }
  vec3 under=tint;float inked=0.;
  if(part==12){
    // The line around the eye, drawn from its distance so that it stays fine at any size.
    float ink=(tint.r-.5)/2.2,soft=max(fwidth(ink),.006);inked=1.-smoothstep(-soft,soft*1.2,ink);under=mix(vec3(tint.g),vec3(.030,.022,.034),inked);
  }
  if(part<=1||part==12){
    // Undercoat: what shows between the hairs is fur too, only deeper.
    float g=noise(rest*3.1)*.5+noise(rest*8.3)*.5;
    float s=shortCoat;
    vec3 c=furLight(eye,n,normalize(cross(n,upDir+.01)),mix(under,vec3(.87,.86,.91),s*.75*(1.-smoothstep(.06,.18,under.r-under.b))*smoothstep(.10,.50,under.g))*mix(.66+.3*g,.95+.12*g,s),ao*mix(.72,.93,s),hidden+mix(.9,.3,s));
    pixel=vec4(display(c),1.);return;
  }
  // With the mouth closed its inside is as white as the fur around it.
  float shutMouth=(1.-smoothstep(.02,.22,gazing.w))*(part==4?1.-smoothstep(37.2,38.6,rest.z):part==5||part==6||part==8||part==10&&rest.z>33.?1.:0.);
  float gloss=part==2?38.:part==4?70.:part==5?90.:part==6?55.:part==10?60.:20.;
  float wet=part==2?(rest.z>40.?.24:.08):part==4?.42:part==5?.5:part==6?.45:part==10?.25:.12;
  vec3 base=mix(tint,vec3(.47,.45,.54),shutMouth);wet*=1.-shutMouth;
  if(part==2){float g=noise(rest*9.)*.6+noise(rest*21.)*.4;n=normalize(n+.13*(vec3(noise(rest*14.),noise(rest*14.+7.),noise(rest*14.+13.))-.5));base*=.7+.5*g;}
  vec3 R=reflect(-V,n);float f=.04+.5*pow(1.-max(0.,dot(n,V)),4.);
  float in_=part==5||part==6||part==8?.55:1.;
  vec3 c=base*(keyColor*max(0.,nl*.8+.2)*(.25+.75*exp(-.22*hidden))+mix(groundColor,skyColor,.5+.5*dot(n,upDir))+.5*(screenL+screenR)*max(0.,dot(n,screenDir)))*ao*in_;
  c+=(world(R)*f*wet*1.2+keyColor*wet*pow(max(0.,dot(n,H)),gloss)*1.2)*ao*in_;
  pixel=vec4(display(c),1.);
}`)
  const hair = head('HAIR', `precision highp float;
in vec3 shade;out vec4 pixel;
vec3 display(vec3 c){c=max(c,0.);c=mix(c,1.-exp(-1.18*c),smoothstep(.45,1.2,c));return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.4166667))-.055,step(.0031308,c));}
void main(){pixel=vec4(display(shade),1.);}`)
  const depthSkin = head('DSKIN', common + skinning + `
layout(location=0) in vec3 root;layout(location=1) in vec2 normal;layout(location=2) in vec2 info;layout(location=3) in vec3 color;layout(location=4) in vec4 joints;layout(location=5) in vec4 weights;
uniform float grid;
void main(){gl_Position=lamp*(model*vec4(pose(joints,weights)*vec4(root*grid,1.),1.));}`)
  const depthCore = head('DCORE', common + curve + `
layout(location=0) in vec2 at;
void main(){Place o=along(tail,at.x);vec3 up=cross(o.t,o.side);gl_Position=lamp*(model*vec4(o.p+(o.side*cos(at.y)+up*sin(at.y))*o.r*.62,1.));}`)
  const nothing = '#version 300 es\nprecision highp float;out vec4 pixel;void main(){pixel=vec4(1.);}'
  const halo = head('HALO', common + curve + `
out vec2 uv;out float power;
void main(){
  int i=gl_InstanceID;vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;uv=q;
  vec3 a=cell(i,0,LAST).xyz,b=cell(i,0,LAST-2).xyz;float f=cell(i,1,LAST).w;power=.5+1.7*f;
  vec4 e=view*model*vec4(a+normalize(a-b)*2.2,1.);e.xy+=q*(11.+6.*f)*unitSize;e.z+=4.*unitSize;gl_Position=projection*e;
}`)
  const haloPaint = head('HALOF', `precision highp float;
in vec2 uv;in float power;uniform vec3 glowColor;uniform float glow;out vec4 pixel;
void main(){float r=length(uv);float a=exp(-r*r*4.2)-.015;if(a<=0.)discard;pixel=vec4(glowColor*a*power*glow*.15,0.);}`)
  return { coatVertex, plumeVertex, skinVertex, coreVertex, surface, hair, depthSkin, depthCore, nothing, halo, haloPaint }
}
