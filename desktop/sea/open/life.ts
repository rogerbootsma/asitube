// What glows in the sea at night: schools of small fish, lantern fish, jellyfish, a ray, and fish that leap.
// All of them are drawn from formulas on small pieces of the water surface, after the water itself, so they cost
// only the pixels they cover. Part of night.js.
import type {Graphics} from './gl'
export const SWARM=96,LEAPS=3,EACH=20
const shared=(common:string)=>common+`
uniform mat4 viewProjection;uniform vec3 eye;uniform vec4 raft[5];uniform float time,glow,ashore;uniform sampler2DArray shape;uniform sampler2D localMap;
float h(float n){return fract(sin(n*91.345)*47453.5453);}
// Height of the sea. In front of the beach it is nearly level.
float levelAt(vec2 p){if(ashore>.5)return .06;vec3 s=vec3(0.);vec2 q=p;for(int i=0;i<3;i++){s=textureLod(shape,AT(q,0),0.).xyz+textureLod(shape,AT(q,1),0.).xyz;q=p-s.xz;}
 vec2 u=(p-WIN.xy)/WIN.z+.5,e=abs(u-.5);return s.y+textureLod(shape,AT(q,2),0.).y+(max(e.x,e.y)<.42?textureLod(localMap,u,0.).x:0.);}
const vec2 Q[6]=vec2[6](vec2(-1.,-1.),vec2(1.,-1.),vec2(1.,1.),vec2(-1.,-1.),vec2(1.,1.),vec2(-1.,1.));
`
const swimVS=(common:string)=>shared(common)+`
out vec2 st;flat out vec4 who;out float dim; // who: kind, a number of its own, how deep, pace
// The way a school takes: it wanders in front of the beach, or around the floats.
vec2 way(float k,float t){
 float a=t*(ashore>.5?.062:.105)*(1.+.13*k)+k*2.1;vec4 r=ashore>.5?vec4(1.,-29.5,16.,5.6):vec4(0.,-8.6,7.,4.4);
 return r.xy+r.zw*vec2(.74*sin(a)+.26*sin(a*2.3+k),.70*cos(a*1.31+k*1.7)+.30*sin(a*2.9+k*2.));}
vec2 spot(float i,float k,float t){
 // Everyone keeps a place in the school, a little ahead or behind on the same way, and drifts around it.
 vec2 o=vec2(h(i+.3)-.5,h(i+.7)-.5);float lag=o.x*(ashore>.5?3.4:2.3),T=t-lag;vec2 c=way(k,T),d=normalize(way(k,T+.1)-c+1e-5);
 float wide=(1.7+.7*sin(t*.23+k*2.))*(ashore>.5?1.25:.9);return c+vec2(-d.y,d.x)*(o.y*wide+.10*sin(t*1.3+i*4.))+d*.10*sin(t*.9+i*7.);}
void main(){
 float i=float(gl_InstanceID),kind=i<72.?0.:i<82.?1.:i<94.?2.:3.,seed=h(i+5.1),deep=.10+.45*h(i+9.3),L,k;vec2 p,d;vec2 box=vec2(3.4,1.6);float ahead=-1.2;
 if(kind<.5){k=floor(i/24.);p=spot(i,k,time);d=spot(i,k,time+.09)-spot(i,k,time-.09);L=mix(.105,.165,seed)*(ashore>.5?1.55:1.);}
 else if(kind<1.5){k=3.+mod(i,5.)*.77;p=way(k,time*.62+i*3.);d=way(k,time*.62+i*3.+.1)-p;p+=vec2(h(i)-.5,h(i+1.)-.5)*3.;L=mix(.24,.34,seed)*(ashore>.5?1.4:1.);}
 else if(kind<2.5){ // jellyfish drift, each beat of the bell a small push
  vec2 b=vec2(h(i+2.)-.5,h(i+3.)-.5)*(ashore>.5?vec2(36.,11.):vec2(17.,11.));float beat=time*(1.25+.5*seed)+i;p=(ashore>.5?vec2(0.,-30.5):vec2(0.,-9.5))+b+vec2(1.6*sin(time*.05+i),1.1*cos(time*.043+i*2.));
  d=vec2(sin(i*2.4+time*.06),cos(i*2.4+time*.06));p+=d*.10*sin(beat);L=mix(.20,.42,seed*seed)*(ashore>.5?1.35:1.);box=vec2(2.5,1.5);ahead=-1.;deep*=1.4;}
 else{k=5.+mod(i,2.)*3.3;p=way(k,time*.8);d=way(k,time*.8+.1)-p;L=ashore>.5?1.25:.72;box=vec2(1.9,1.35);ahead=-.55;deep=.35;}
 d=normalize(d+1e-6);vec2 q=Q[gl_VertexID];st=vec2(q.x*box.x+ahead,q.y*box.y);if(kind>1.5)st.x=q.x*box.x+ahead;
 vec2 w=p+(d*st.x+vec2(-d.y,d.x)*st.y)*L;float y=levelAt(p);vec3 g=vec3(w.x,ashore>.5?y:mix(y,levelAt(w),.9),w.y);
 // From a chair one looks along the water, and everything would be a thin line. Tilt it a little towards you.
 if(ashore>.5)g.y+=.30*dot(w-p,normalize(p-eye.xz));
 // Nobody swims through a float.
 dim=1.;for(int j=0;j<5;j++)if(raft[j].w>.5)dim*=smoothstep(1.0,1.55,length(raft[j].xz-p));
 float far=length(g-eye);dim*=smoothstep(60.,34.,far)*(ashore>.5?1.:smoothstep(.9,1.8,length(p-eye.xz)));dim*=exp(-deep*.9)*(ashore>.5?kind>2.5?.55:kind>1.5?step(mod(i,2.),.5)*.8:1.:1.);
 who=vec4(kind,seed,deep,i);gl_Position=viewProjection*vec4(g,1.);vec4 c=viewProjection*vec4(g+normalize(eye-g)*(ashore>.5?1.1:kind>2.5?.62:.24),1.);gl_Position.z=c.z/c.w*gl_Position.w;
}`
const swimFS=`
in vec2 st;flat in vec4 who;in float dim;out vec4 o;uniform float time,glow;
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 #define R(a) fract(sin(dot(i+a,vec2(12.9898,78.233)))*43758.5453)
 return mix(mix(R(vec2(0.)),R(vec2(1.,0.)),f.x),mix(R(vec2(0.,1.)),R(vec2(1.)),f.x),f.y);}
float dot_(vec2 p,float r,vec2 f){vec2 e=p/(vec2(r)+f*.7);return exp(-dot(e,e))*min(1.,r/(r+.5*f.x))*min(1.,r/(r+.5*f.y));}
void main(){
 vec2 f=min(fwidth(st),vec2(.8)),p=st;float kind=who.x,s=who.y,t=time+who.w*3.7,soft=.02+.05*who.z;f+=soft;
 // Seen through moving water.
 p+=(.05+.07*who.z)*vec2(sin(p.y*4.1+time*2.1+s*9.),sin(p.x*3.3-time*1.8+s*20.));
 vec3 c=vec3(0.);
 vec3 A=kind<.5?mix(vec3(.05,.62,.95),vec3(.10,.95,.80),s):vec3(.06,.78,.72),B=kind<.5?vec3(.35,1.,1.):vec3(.55,1.,.80);
 if(kind<1.5){
  // A fish from above: spindle, side fins, forked tail. It bends more towards the tail.
  float beat=t*(kind<.5?11.:6.5),x=p.x,bend=(.05+.17*smoothstep(.7,-1.5,x))*sin(x*2.5+beat),y=p.y-bend+.05*sin(beat);
  float u=clamp((x+1.)/2.,0.,1.),hw=.30*pow(u,.62)*pow(1.-u,.36)*1.75,in_=smoothstep(f.y,-f.y,abs(y)-hw)*step(-1.02,x)*step(x,1.02);
  float v=(-.88-x)/.72,tail=smoothstep(0.,.08,v)*smoothstep(1.,.92,v)*smoothstep(f.y,-f.y,abs(y)-(.04+.34*v))*smoothstep(-f.y,f.y,abs(y)-(v-.45)*.50);
  vec2 z=vec2(x-.18,abs(y)-.30);z=vec2(z.x*.83+z.y*.55,-z.x*.55+z.y*.83);float fin=smoothstep(1.+f.y*4.,.6,length(z/vec2(.13,.30)+vec2(0.,-.2)));
  float rays=.6+.4*sin(atan(y,-.7-x)*34.);
  // Rows of light organs along both sides. A pulse runs through them from head to tail.
  float pulse=.35+.65*pow(.5+.5*sin(t*2.6+x*3.2+s*30.),2.),cell=.20,m=floor(x/cell)+.5,row=0.;for(int j=-1;j<2;j++){float q=(m+float(j))*cell;if(abs(q)<.86)row+=dot_(vec2(x-q,abs(y)-.62*.30*pow((q+1.)*.5,.62)*pow(1.-(q+1.)*.5,.36)*1.75),.045,f);}
  c+=A*(in_*(.055+.30*pow(clamp(abs(y)/max(hw,.01),0.,1.),3.)+.10*exp(-y*y*900.))*(.75+.5*sin(x*46.)*sin(abs(y)*70.+x*20.)*smoothstep(.06,.02,f.x))+tail*.34*rays+fin*.17*(1.-in_));
  c+=B*row*pulse*1.35+B*dot_(vec2(x+.02,y),.42,f*.5)*.10;
  c+=B*(dot_(vec2(x-.74,abs(y)-.155),.050,f)*1.5);c*=1.-.8*dot_(vec2(x-.75,abs(y)-.160),.022,f);c+=A*exp(-pow((x-.50+abs(y)*.5)/(.018+f.x),2.))*in_*.22;
  if(kind>.5){float l=.75+.25*sin(t*3.1);c+=vec3(1.,.62,.22)*(dot_(vec2(x-1.22,y-.05*sin(t*2.)),.10,f)*2.6+.24*exp(-length(vec2(x-1.22,y))*3.2))*l;}
  // The water it has stirred goes on shining behind it.
  float back=max(0.,-1.05-x),wake=exp(-back*.85)*smoothstep(0.,.25,back),wy=p.y-.13*sin(-1.05*2.5+beat+back*3.6)*exp(-back*.3);
  wake*=exp(-wy*wy/pow(.07+.10*back+f.y,2.))*(.35+1.1*n2(vec2(x*3.+t*1.2*2.,p.y*7.)+who.w));c+=vec3(.015,.26,.55)*wake*.85;
  c+=vec3(.012,.17,.34)*exp(-length(vec2(max(0.,abs(x)-.6),y))*3.1)*.55;
 }else if(kind<2.5){
  // A jellyfish: a beating bell with fine ribs, four rings of light inside, and threads that trail behind.
  float beat=.5+.5*sin(t*(1.25+.5*s)*1.),R=mix(.70,.98,beat),r=length(p),a=atan(p.y,p.x),ff=max(f.x,f.y);
  vec3 J=s<.45?vec3(.30,.38,1.):s<.75?vec3(.10,.70,.95):vec3(.95,.30,.72);
  float bell=smoothstep(R+ff,R-ff,r+.02*sin(a*16.)),rim=exp(-pow((r-R)/(.055+ff),2.)),ribs=.5+.5*cos(a*16.);
  float leaf=exp(-pow((length(vec2(abs(abs(p.x*.707+p.y*.707)-.0),abs(p.x*.707-p.y*.707)))-.36)/(.075+ff*.6),2.))*smoothstep(-.35,.55,cos(a*4.));
  c+=J*(bell*(.10+.26*r*r+.10*ribs*smoothstep(.35,.9,r/R))+rim*(.55+.45*ribs)*.62)+mix(J,vec3(1.),.45)*leaf*.75+J*exp(-r*r*9.)*.35;
  float w=0.;for(int j=0;j<7;j++){float g=(float(j)-3.)/3.,x=-p.x-R*.55,q=g*.62*(1.-.10*max(0.,x))+.10*sin(x*3.2-t*1.6+float(j)*1.9)*smoothstep(0.,1.,x);w+=exp(-pow((p.y-q)/(.022+f.y),2.))*(.022/(.022+f.y)*.6+.4)*smoothstep(0.,.3,x)*smoothstep(2.5+.4*sin(float(j)*3.),.6,x)*(.5+.5*sin(x*21.+float(j)*2.-t*2.4));}
  c+=J*w*.40*(1.-bell*.8)+J*exp(-r*1.9)*.13;c*=.55+.65*beat;
 }else{
  // A ray: broad wings whose edges shine, spots on its back that light up from the middle outwards.
  float flap=sin(t*1.5),y=abs(p.y)*(1.+.10*flap),x=p.x-.10*y*y*flap,front=.62-.42*y-.55*y*y*y,back=-.42+.30*y+.10*sin(y*5.),q=min(front-x,x-back);
  float horn=smoothstep(.05+f.x,.0,abs(y-.16-.05*(x-.6)))*step(.5,x)*smoothstep(.86,.70,x),in_=max(smoothstep(-f.x,f.x,q)*smoothstep(1.02,.96,y),horn);
  float edge=exp(-pow(q/(.045+f.x),2.))*smoothstep(1.05,.9,y),wave=pow(.5+.5*sin(t*2.2-length(vec2(x*1.2,y))*7.),3.);
  vec2 g=vec2(x*7.,y*7.),i=floor(g);float n=R(vec2(0.));vec2 k=fract(g)-.5-.45*vec2(n-.5,R(vec2(3.,1.))-.5);float spots=dot_(k/7.,.018+.022*n,f)*step(.35,n)*in_;
  float tail=exp(-pow((p.y-.10*sin(p.x*3.+t*1.5)*smoothstep(-.4,-1.6,p.x))/(.018+f.y),2.))*smoothstep(-.35,-.5,p.x)*smoothstep(-2.4,-.9,p.x);
  c+=vec3(.03,.42,.62)*(in_*.16+edge*.55+tail*.5)+vec3(.30,1.,.90)*spots*(.35+1.5*wave)+vec3(.02,.30,.45)*in_*wave*.16+vec3(.01,.12,.22)*exp(-max(0.,-q)*4.)*smoothstep(1.6,.8,y)*.5;
 }
 // Nothing may be cut off at the border of its piece of water.
 c*=smoothstep(1.,.80,abs(st.y)/(kind<1.5?1.6:kind<2.5?1.5:1.35))*smoothstep(-4.6,-3.7,st.x+(kind>2.5?-2.2:0.));
 o=vec4(c*dim*glow*.62,0.);
}`
const leapVS=(common:string)=>shared(common)+`
uniform float thick;out vec2 st;flat out vec4 who;out float dim;
void main(){
 float i=float(gl_InstanceID),k=floor(i/${EACH}.),j=mod(i,${EACH}.),every=5.5+2.7*k,u=time/every+k*.37,n=floor(u),t=fract(u)*every-.6-(every-3.8)*h(n+k*17.),id=n*3.+k*71.;
 // Two leaps in a row, the second one lower.
 float hop=clamp(floor(t/1.05),0.,1.),T=t-hop*1.05,v0=(ashore>.5?3.3:2.75)*(1.+.28*h(id+1.))*(1.-.2*hop),air=v0/4.9,a=(h(id+2.)-.5)*2.2;vec2 go=vec2(cos(a)*(h(id+6.)<.5?-1.:1.),sin(a)*.5)*(1.35+.8*h(id+3.));
 vec2 b=(ashore>.5?vec2((h(id+4.)-.5)*18.,-22.5-6.*h(id+5.)):vec2((h(id+4.)-.5)*9.,-8.-5.*h(id+5.)))+go*(hop*1.05);float base=levelAt(b);
 st=Q[gl_VertexID];dim=1.;who=vec4(0.,h(id+9.),0.,0.);gl_Position=vec4(2.,2.,2.,1.);if(t<-.05||t>3.6)return;
 float L=ashore>.5?.46:.22;
 if(j<.5){
  float s=T;if(s<-.03||s>air+.03)return;vec3 p=vec3(b.x+go.x*s,base+v0*s-4.9*s*s,b.y+go.y*s),v=normalize(vec3(go.x,v0-9.8*s,go.y)),e=normalize(eye-p),w=normalize(cross(e,v));if(w.y<0.)w=-w;
  st*=vec2(1.75,.85);vec3 q=p+(v*st.x+w*st.y)*L;who=vec4(0.,who.y,s,base);who.z=s;gl_Position=viewProjection*vec4(q,1.);dim=smoothstep(base-.10,base+.06,q.y);
 }else if(j<17.5){
  // Shining drops: thrown up where it leaves and enters the water, and shed from its tail on the way.
  float r1=h(j+n+3.),r2=h(j*1.7+n),r3=h(j*2.3+n+5.);vec3 p,v;float s;
  if(j<10.5){float late=j<5.5?0.:air;s=T-late;float up=1.+1.5*r1,w=6.283*r2;v=vec3(cos(w)*.75*r3+go.x*.35,up,sin(w)*.75*r3+go.y*.35);p=vec3(b.x+go.x*late,base,b.y+go.y*late)+v*max(0.,s)-vec3(0.,4.9*s*s,0.);v.y-=9.8*s;if(s<0.)return;}
  else{float off=(j-10.)/8.*air;s=T-off;if(s<0.)return;v=vec3(go.x*.7+(r1-.5)*.5,(v0-9.8*off)*.45,go.y*.7+(r2-.5)*.5);p=vec3(b.x+go.x*off,base+v0*off-4.9*off*off,b.y+go.y*off)+v*s-vec3(0.,4.9*s*s,0.);v.y-=9.8*s;}
  if(p.y<base-.02)return;
  vec4 P=viewProjection*vec4(p,1.),O=viewProjection*vec4(p-v*.018,1.);vec2 d=P.xy/P.w-O.xy/O.w;float l=length(d);d=l>1e-5?d/l:vec2(0.,1.);float r=(.012+.014*r3)*L*3.2/P.w,size=max(thick,r);
  vec4 at=st.y>0.?P:O;at.xy+=(vec2(-d.y,d.x)*st.x+d*st.y)*size*at.w;who.x=1.;dim=min(1.,r/size)*exp(-max(0.,s)*1.1);gl_Position=at;
 }else{
  // Rings that light up on the water.
  float late=j<18.5?0.:air,s=T-late;if(s<0.||s>1.9)return;vec2 c=b+go*late;st*=1.;vec2 q=c+st*(.25+1.05*s)*L*3.4;vec3 g=vec3(q.x,levelAt(q)+.01+(ashore>.5?.16*dot(q-c,normalize(c-eye.xz)):0.),q.y);gl_Position=viewProjection*vec4(g,1.);
  vec4 z=viewProjection*vec4(g+normalize(eye-g)*(ashore>.5?1.1:.2),1.);gl_Position.z=z.z/z.w*gl_Position.w;who.x=2.;who.z=s;dim=exp(-s*2.1)*(ashore>.5?.55:1.);
 }
}`
const leapFS=`
in vec2 st;flat in vec4 who;in float dim;out vec4 o;uniform float time,glow;
void main(){
 vec3 A=mix(vec3(.05,.60,1.),vec3(.10,.95,.78),who.y),B=mix(A,vec3(.75,1.,1.),.6);
 if(who.x>1.5){float r=length(st),a=atan(st.y,st.x),n=.55+.30*sin(a*5.+who.y*30.)*sin(a*11.-who.z*3.)+.28*sin(a*23.+r*9.)*sin(a*17.-r*14.+who.y*50.);n=max(.05,n);r+=.05*sin(a*4.+who.y*20.)+.02*sin(a*13.);o=vec4(vec3(.015,.36,.62)*(exp(-pow((r-.78)/.10,2.))*n+.55*exp(-pow((r-.42)/.13,2.))*(1.6-n)+.5*exp(-r*r*7.)*exp(-who.z*3.))*smoothstep(1.,.9,r)*dim*glow,0.);return;}
 if(who.x>.5){float d=length(st);o=vec4(B*exp(-d*d*2.8)*smoothstep(1.,.7,d)*dim*glow*.75,0.);return;}
 // The fish from the side. It is bent like a bow and its tail still beats.
 vec2 f=fwidth(st)+.012;float x=st.x,y=st.y+.16*(x*x-.35)*cos(who.z*9.)-.10*sin(who.z*34.+x*2.)*smoothstep(.3,-1.5,x);
 float u=clamp((x+1.)/2.,0.,1.),top=.43*pow(u,.72)*pow(1.-u,.42),low=.37*pow(u,.80)*pow(1.-u,.40),q=y>0.?y/max(top,.01):-y/max(low,.01),in_=smoothstep(f.y,-f.y,y>0.?y-top:-y-low)*step(-1.,x)*step(x,1.);
 float v=(-.86-x)/.62,tail=smoothstep(0.,.1,v)*smoothstep(1.,.93,v)*smoothstep(f.y,-f.y,abs(y)-(.05+.42*v))*smoothstep(-f.y,f.y,abs(y)-(v-.38)*.62),rays=.55+.45*sin(atan(y,-.6-x)*40.);
 float w=(x+.30)/.62,back=smoothstep(0.,.05,w)*smoothstep(1.,.7,w)*smoothstep(f.y,-f.y,y-top-.24*(1.-w)*smoothstep(0.,.25,w))*step(0.,y)*(1.-in_);
 vec2 z=vec2(x-.22,y+.10);z=vec2(z.x*.80-z.y*.60,z.x*.60+z.y*.80);float side=smoothstep(1.,.75,length((z+vec2(.22,.0))/vec2(.26,.075)));
 // Scales catch the light one after the other; organs glow in a line along the side and the belly.
 vec2 g=vec2(x*13.+mod(floor(y*17.),2.)*.5,y*17.),e=fract(g)-.5;float scale=smoothstep(.55,.25,length(e))*(.4+.6*sin(floor(g.x)*2.1+floor(g.y)*4.7+time*7.))*smoothstep(.12,.03,f.x);
 float m=(floor(x/.15)+.5)*.15,line=exp(-(pow((x-m)/(.030+f.x),2.)+pow((y+.02-.05*x)/(.030+f.y),2.)))+exp(-(pow((x-m)/(.026+f.x),2.)+pow((y+low*.80)/(.026+f.y),2.)));line*=smoothstep(.88,.75,abs(x))*(.45+.55*sin(time*9.+x*7.));
 float eye_=length(vec2(x-.72,y-.060)),ring=exp(-pow((eye_-.044)/(.012+f.x),2.)),iris=smoothstep(.038,.028,eye_);
 vec3 c=A*(in_*(.10+.30*smoothstep(.35,1.,q)+.20*smoothstep(.1,-.9,y/max(low,.01))+.22*max(0.,scale))+tail*rays*.55+back*.42+side*.30)+B*max(0.,line)*in_*1.15+B*ring*in_*.9;c*=1.-iris*in_*.85;
 float body=max(max(in_,tail*.75),back*.6);c+=A*exp(-length(vec2(max(0.,abs(x)-.8),y*1.5))*4.)*.12*smoothstep(1.7,1.2,abs(x))*smoothstep(.84,.6,abs(st.y));
 o=vec4(c*glow*.85*dim,body*.72*dim*min(1.,glow*2.));
}`
export function life(g:Graphics,common:string){
 const {gl}=g,swim=g.program(swimVS(common),swimFS),leap=g.program(leapVS(common),leapFS)
 return {programs:[swim,leap],draw(v:Record<string,any>,height:number){
  if(!(v.glow>.01))return
  gl.bindVertexArray(g.empty);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false)
  swim.use(v);gl.drawArraysInstanced(gl.TRIANGLES,0,6,SWARM);leap.use({...v,thick:1.1/height});gl.drawArraysInstanced(gl.TRIANGLES,0,6,LEAPS*EACH)
  gl.depthMask(true);gl.disable(gl.BLEND)
 }}
}
