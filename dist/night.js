var g=e=>e+`
uniform mat4 viewProjection;uniform vec3 eye;uniform vec4 raft[5];uniform float time,glow,ashore;uniform sampler2DArray shape;uniform sampler2D localMap;
float h(float n){return fract(sin(n*91.345)*47453.5453);}
float levelAt(vec2 p){if(ashore>.5)return .06;vec3 s=vec3(0.);vec2 q=p;for(int i=0;i<3;i++){s=textureLod(shape,AT(q,0),0.).xyz+textureLod(shape,AT(q,1),0.).xyz;q=p-s.xz;}
vec2 u=(p-WIN.xy)/WIN.z+.5,e=abs(u-.5);return s.y+textureLod(shape,AT(q,2),0.).y+(max(e.x,e.y)<.42?textureLod(localMap,u,0.).x:0.);}
const vec2 Q[6]=vec2[6](vec2(-1.,-1.),vec2(1.,-1.),vec2(1.,1.),vec2(-1.,-1.),vec2(1.,1.),vec2(-1.,1.));
`,U=e=>g(e)+`
out vec2 st;flat out vec4 who;out float dim;
vec2 way(float k,float t){
float a=t*(ashore>.5?.062:.105)*(1.+.13*k)+k*2.1;vec4 r=ashore>.5?vec4(1.,-29.5,16.,5.6):vec4(0.,-8.6,7.,4.4);
return r.xy+r.zw*vec2(.74*sin(a)+.26*sin(a*2.3+k),.70*cos(a*1.31+k*1.7)+.30*sin(a*2.9+k*2.));}
vec2 spot(float i,float k,float t){
vec2 o=vec2(h(i+.3)-.5,h(i+.7)-.5);float lag=o.x*(ashore>.5?3.4:2.3),T=t-lag;vec2 c=way(k,T),d=normalize(way(k,T+.1)-c+1e-5);
float wide=(1.7+.7*sin(t*.23+k*2.))*(ashore>.5?1.25:.9);return c+vec2(-d.y,d.x)*(o.y*wide+.10*sin(t*1.3+i*4.))+d*.10*sin(t*.9+i*7.);}
void main(){
float i=float(gl_InstanceID),kind=i<72.?0.:i<82.?1.:i<94.?2.:3.,seed=h(i+5.1),deep=.10+.45*h(i+9.3),L,k;vec2 p,d;vec2 box=vec2(3.4,1.6);float ahead=-1.2;
if(kind<.5){k=floor(i/24.);p=spot(i,k,time);d=spot(i,k,time+.09)-spot(i,k,time-.09);L=mix(.105,.165,seed)*(ashore>.5?1.55:1.);}
else if(kind<1.5){k=3.+mod(i,5.)*.77;p=way(k,time*.62+i*3.);d=way(k,time*.62+i*3.+.1)-p;p+=vec2(h(i)-.5,h(i+1.)-.5)*3.;L=mix(.24,.34,seed)*(ashore>.5?1.4:1.);}
else if(kind<2.5){
vec2 b=vec2(h(i+2.)-.5,h(i+3.)-.5)*(ashore>.5?vec2(36.,11.):vec2(17.,11.));float beat=time*(1.25+.5*seed)+i;p=(ashore>.5?vec2(0.,-30.5):vec2(0.,-9.5))+b+vec2(1.6*sin(time*.05+i),1.1*cos(time*.043+i*2.));
d=vec2(sin(i*2.4+time*.06),cos(i*2.4+time*.06));p+=d*.10*sin(beat);L=mix(.20,.42,seed*seed)*(ashore>.5?1.35:1.);box=vec2(2.5,1.5);ahead=-1.;deep*=1.4;}
else{k=5.+mod(i,2.)*3.3;p=way(k,time*.8);d=way(k,time*.8+.1)-p;L=ashore>.5?1.25:.72;box=vec2(1.9,1.35);ahead=-.55;deep=.35;}
d=normalize(d+1e-6);vec2 q=Q[gl_VertexID];st=vec2(q.x*box.x+ahead,q.y*box.y);if(kind>1.5)st.x=q.x*box.x+ahead;
vec2 w=p+(d*st.x+vec2(-d.y,d.x)*st.y)*L;float y=levelAt(p);vec3 g=vec3(w.x,ashore>.5?y:mix(y,levelAt(w),.9),w.y);
if(ashore>.5)g.y+=.30*dot(w-p,normalize(p-eye.xz));
dim=1.;for(int j=0;j<5;j++)if(raft[j].w>.5)dim*=smoothstep(1.0,1.55,length(raft[j].xz-p));
float far=length(g-eye);dim*=smoothstep(60.,34.,far)*(ashore>.5?1.:smoothstep(.9,1.8,length(p-eye.xz)));dim*=exp(-deep*.9)*(ashore>.5?kind>2.5?.55:kind>1.5?step(mod(i,2.),.5)*.8:1.:1.);
who=vec4(kind,seed,deep,i);gl_Position=viewProjection*vec4(g,1.);vec4 c=viewProjection*vec4(g+normalize(eye-g)*(ashore>.5?1.1:kind>2.5?.62:.24),1.);gl_Position.z=c.z/c.w*gl_Position.w;
}`,O=`
in vec2 st;flat in vec4 who;in float dim;out vec4 o;uniform float time,glow;
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define R(a) fract(sin(dot(i+a,vec2(12.9898,78.233)))*43758.5453)
return mix(mix(R(vec2(0.)),R(vec2(1.,0.)),f.x),mix(R(vec2(0.,1.)),R(vec2(1.)),f.x),f.y);}
float dot_(vec2 p,float r,vec2 f){vec2 e=p/(vec2(r)+f*.7);return exp(-dot(e,e))*min(1.,r/(r+.5*f.x))*min(1.,r/(r+.5*f.y));}
void main(){
vec2 f=min(fwidth(st),vec2(.8)),p=st;float kind=who.x,s=who.y,t=time+who.w*3.7,soft=.02+.05*who.z;f+=soft;
p+=(.05+.07*who.z)*vec2(sin(p.y*4.1+time*2.1+s*9.),sin(p.x*3.3-time*1.8+s*20.));
vec3 c=vec3(0.);
vec3 A=kind<.5?mix(vec3(.05,.62,.95),vec3(.10,.95,.80),s):vec3(.06,.78,.72),B=kind<.5?vec3(.35,1.,1.):vec3(.55,1.,.80);
if(kind<1.5){
float beat=t*(kind<.5?11.:6.5),x=p.x,bend=(.05+.17*smoothstep(.7,-1.5,x))*sin(x*2.5+beat),y=p.y-bend+.05*sin(beat);
float u=clamp((x+1.)/2.,0.,1.),hw=.30*pow(u,.62)*pow(1.-u,.36)*1.75,in_=smoothstep(f.y,-f.y,abs(y)-hw)*step(-1.02,x)*step(x,1.02);
float v=(-.88-x)/.72,tail=smoothstep(0.,.08,v)*smoothstep(1.,.92,v)*smoothstep(f.y,-f.y,abs(y)-(.04+.34*v))*smoothstep(-f.y,f.y,abs(y)-(v-.45)*.50);
vec2 z=vec2(x-.18,abs(y)-.30);z=vec2(z.x*.83+z.y*.55,-z.x*.55+z.y*.83);float fin=smoothstep(1.+f.y*4.,.6,length(z/vec2(.13,.30)+vec2(0.,-.2)));
float rays=.6+.4*sin(atan(y,-.7-x)*34.);
float pulse=.35+.65*pow(.5+.5*sin(t*2.6+x*3.2+s*30.),2.),cell=.20,m=floor(x/cell)+.5,row=0.;for(int j=-1;j<2;j++){float q=(m+float(j))*cell;if(abs(q)<.86)row+=dot_(vec2(x-q,abs(y)-.62*.30*pow((q+1.)*.5,.62)*pow(1.-(q+1.)*.5,.36)*1.75),.045,f);}
c+=A*(in_*(.055+.30*pow(clamp(abs(y)/max(hw,.01),0.,1.),3.)+.10*exp(-y*y*900.))*(.75+.5*sin(x*46.)*sin(abs(y)*70.+x*20.)*smoothstep(.06,.02,f.x))+tail*.34*rays+fin*.17*(1.-in_));
c+=B*row*pulse*1.35+B*dot_(vec2(x+.02,y),.42,f*.5)*.10;
c+=B*(dot_(vec2(x-.74,abs(y)-.155),.050,f)*1.5);c*=1.-.8*dot_(vec2(x-.75,abs(y)-.160),.022,f);c+=A*exp(-pow((x-.50+abs(y)*.5)/(.018+f.x),2.))*in_*.22;
if(kind>.5){float l=.75+.25*sin(t*3.1);c+=vec3(1.,.62,.22)*(dot_(vec2(x-1.22,y-.05*sin(t*2.)),.10,f)*2.6+.24*exp(-length(vec2(x-1.22,y))*3.2))*l;}
float back=max(0.,-1.05-x),wake=exp(-back*.85)*smoothstep(0.,.25,back),wy=p.y-.13*sin(-1.05*2.5+beat+back*3.6)*exp(-back*.3);
wake*=exp(-wy*wy/pow(.07+.10*back+f.y,2.))*(.35+1.1*n2(vec2(x*3.+t*1.2*2.,p.y*7.)+who.w));c+=vec3(.015,.26,.55)*wake*.85;
c+=vec3(.012,.17,.34)*exp(-length(vec2(max(0.,abs(x)-.6),y))*3.1)*.55;
}else if(kind<2.5){
float beat=.5+.5*sin(t*(1.25+.5*s)*1.),R=mix(.70,.98,beat),r=length(p),a=atan(p.y,p.x),ff=max(f.x,f.y);
vec3 J=s<.45?vec3(.30,.38,1.):s<.75?vec3(.10,.70,.95):vec3(.95,.30,.72);
float bell=smoothstep(R+ff,R-ff,r+.02*sin(a*16.)),rim=exp(-pow((r-R)/(.055+ff),2.)),ribs=.5+.5*cos(a*16.);
float leaf=exp(-pow((length(vec2(abs(abs(p.x*.707+p.y*.707)-.0),abs(p.x*.707-p.y*.707)))-.36)/(.075+ff*.6),2.))*smoothstep(-.35,.55,cos(a*4.));
c+=J*(bell*(.10+.26*r*r+.10*ribs*smoothstep(.35,.9,r/R))+rim*(.55+.45*ribs)*.62)+mix(J,vec3(1.),.45)*leaf*.75+J*exp(-r*r*9.)*.35;
float w=0.;for(int j=0;j<7;j++){float g=(float(j)-3.)/3.,x=-p.x-R*.55,q=g*.62*(1.-.10*max(0.,x))+.10*sin(x*3.2-t*1.6+float(j)*1.9)*smoothstep(0.,1.,x);w+=exp(-pow((p.y-q)/(.022+f.y),2.))*(.022/(.022+f.y)*.6+.4)*smoothstep(0.,.3,x)*smoothstep(2.5+.4*sin(float(j)*3.),.6,x)*(.5+.5*sin(x*21.+float(j)*2.-t*2.4));}
c+=J*w*.40*(1.-bell*.8)+J*exp(-r*1.9)*.13;c*=.55+.65*beat;
}else{
float flap=sin(t*1.5),y=abs(p.y)*(1.+.10*flap),x=p.x-.10*y*y*flap,front=.62-.42*y-.55*y*y*y,back=-.42+.30*y+.10*sin(y*5.),q=min(front-x,x-back);
float horn=smoothstep(.05+f.x,.0,abs(y-.16-.05*(x-.6)))*step(.5,x)*smoothstep(.86,.70,x),in_=max(smoothstep(-f.x,f.x,q)*smoothstep(1.02,.96,y),horn);
float edge=exp(-pow(q/(.045+f.x),2.))*smoothstep(1.05,.9,y),wave=pow(.5+.5*sin(t*2.2-length(vec2(x*1.2,y))*7.),3.);
vec2 g=vec2(x*7.,y*7.),i=floor(g);float n=R(vec2(0.));vec2 k=fract(g)-.5-.45*vec2(n-.5,R(vec2(3.,1.))-.5);float spots=dot_(k/7.,.018+.022*n,f)*step(.35,n)*in_;
float tail=exp(-pow((p.y-.10*sin(p.x*3.+t*1.5)*smoothstep(-.4,-1.6,p.x))/(.018+f.y),2.))*smoothstep(-.35,-.5,p.x)*smoothstep(-2.4,-.9,p.x);
c+=vec3(.03,.42,.62)*(in_*.16+edge*.55+tail*.5)+vec3(.30,1.,.90)*spots*(.35+1.5*wave)+vec3(.02,.30,.45)*in_*wave*.16+vec3(.01,.12,.22)*exp(-max(0.,-q)*4.)*smoothstep(1.6,.8,y)*.5;
}
c*=smoothstep(1.,.80,abs(st.y)/(kind<1.5?1.6:kind<2.5?1.5:1.35))*smoothstep(-4.6,-3.7,st.x+(kind>2.5?-2.2:0.));
o=vec4(c*dim*glow*.62,0.);
}`,I=e=>g(e)+`
uniform float thick;out vec2 st;flat out vec4 who;out float dim;
void main(){
float i=float(gl_InstanceID),k=floor(i/20.),j=mod(i,20.),every=5.5+2.7*k,u=time/every+k*.37,n=floor(u),t=fract(u)*every-.6-(every-3.8)*h(n+k*17.),id=n*3.+k*71.;
float hop=clamp(floor(t/1.05),0.,1.),T=t-hop*1.05,v0=(ashore>.5?3.3:2.75)*(1.+.28*h(id+1.))*(1.-.2*hop),air=v0/4.9,a=(h(id+2.)-.5)*2.2;vec2 go=vec2(cos(a)*(h(id+6.)<.5?-1.:1.),sin(a)*.5)*(1.35+.8*h(id+3.));
vec2 b=(ashore>.5?vec2((h(id+4.)-.5)*18.,-22.5-6.*h(id+5.)):vec2((h(id+4.)-.5)*9.,-8.-5.*h(id+5.)))+go*(hop*1.05);float base=levelAt(b);
st=Q[gl_VertexID];dim=1.;who=vec4(0.,h(id+9.),0.,0.);gl_Position=vec4(2.,2.,2.,1.);if(t<-.05||t>3.6)return;
float L=ashore>.5?.46:.22;
if(j<.5){
float s=T;if(s<-.03||s>air+.03)return;vec3 p=vec3(b.x+go.x*s,base+v0*s-4.9*s*s,b.y+go.y*s),v=normalize(vec3(go.x,v0-9.8*s,go.y)),e=normalize(eye-p),w=normalize(cross(e,v));if(w.y<0.)w=-w;
st*=vec2(1.75,.85);vec3 q=p+(v*st.x+w*st.y)*L;who=vec4(0.,who.y,s,base);who.z=s;gl_Position=viewProjection*vec4(q,1.);dim=smoothstep(base-.10,base+.06,q.y);
}else if(j<17.5){
float r1=h(j+n+3.),r2=h(j*1.7+n),r3=h(j*2.3+n+5.);vec3 p,v;float s;
if(j<10.5){float late=j<5.5?0.:air;s=T-late;float up=1.+1.5*r1,w=6.283*r2;v=vec3(cos(w)*.75*r3+go.x*.35,up,sin(w)*.75*r3+go.y*.35);p=vec3(b.x+go.x*late,base,b.y+go.y*late)+v*max(0.,s)-vec3(0.,4.9*s*s,0.);v.y-=9.8*s;if(s<0.)return;}
else{float off=(j-10.)/8.*air;s=T-off;if(s<0.)return;v=vec3(go.x*.7+(r1-.5)*.5,(v0-9.8*off)*.45,go.y*.7+(r2-.5)*.5);p=vec3(b.x+go.x*off,base+v0*off-4.9*off*off,b.y+go.y*off)+v*s-vec3(0.,4.9*s*s,0.);v.y-=9.8*s;}
if(p.y<base-.02)return;
vec4 P=viewProjection*vec4(p,1.),O=viewProjection*vec4(p-v*.018,1.);vec2 d=P.xy/P.w-O.xy/O.w;float l=length(d);d=l>1e-5?d/l:vec2(0.,1.);float r=(.012+.014*r3)*L*3.2/P.w,size=max(thick,r);
vec4 at=st.y>0.?P:O;at.xy+=(vec2(-d.y,d.x)*st.x+d*st.y)*size*at.w;who.x=1.;dim=min(1.,r/size)*exp(-max(0.,s)*1.1);gl_Position=at;
}else{
float late=j<18.5?0.:air,s=T-late;if(s<0.||s>1.9)return;vec2 c=b+go*late;st*=1.;vec2 q=c+st*(.25+1.05*s)*L*3.4;vec3 g=vec3(q.x,levelAt(q)+.01+(ashore>.5?.16*dot(q-c,normalize(c-eye.xz)):0.),q.y);gl_Position=viewProjection*vec4(g,1.);
vec4 z=viewProjection*vec4(g+normalize(eye-g)*(ashore>.5?1.1:.2),1.);gl_Position.z=z.z/z.w*gl_Position.w;who.x=2.;who.z=s;dim=exp(-s*2.1)*(ashore>.5?.55:1.);
}
}`,j=`
in vec2 st;flat in vec4 who;in float dim;out vec4 o;uniform float time,glow;
void main(){
vec3 A=mix(vec3(.05,.60,1.),vec3(.10,.95,.78),who.y),B=mix(A,vec3(.75,1.,1.),.6);
if(who.x>1.5){float r=length(st),a=atan(st.y,st.x),n=.55+.30*sin(a*5.+who.y*30.)*sin(a*11.-who.z*3.)+.28*sin(a*23.+r*9.)*sin(a*17.-r*14.+who.y*50.);n=max(.05,n);r+=.05*sin(a*4.+who.y*20.)+.02*sin(a*13.);o=vec4(vec3(.015,.36,.62)*(exp(-pow((r-.78)/.10,2.))*n+.55*exp(-pow((r-.42)/.13,2.))*(1.6-n)+.5*exp(-r*r*7.)*exp(-who.z*3.))*smoothstep(1.,.9,r)*dim*glow,0.);return;}
if(who.x>.5){float d=length(st);o=vec4(B*exp(-d*d*2.8)*smoothstep(1.,.7,d)*dim*glow*.75,0.);return;}
vec2 f=fwidth(st)+.012;float x=st.x,y=st.y+.16*(x*x-.35)*cos(who.z*9.)-.10*sin(who.z*34.+x*2.)*smoothstep(.3,-1.5,x);
float u=clamp((x+1.)/2.,0.,1.),top=.43*pow(u,.72)*pow(1.-u,.42),low=.37*pow(u,.80)*pow(1.-u,.40),q=y>0.?y/max(top,.01):-y/max(low,.01),in_=smoothstep(f.y,-f.y,y>0.?y-top:-y-low)*step(-1.,x)*step(x,1.);
float v=(-.86-x)/.62,tail=smoothstep(0.,.1,v)*smoothstep(1.,.93,v)*smoothstep(f.y,-f.y,abs(y)-(.05+.42*v))*smoothstep(-f.y,f.y,abs(y)-(v-.38)*.62),rays=.55+.45*sin(atan(y,-.6-x)*40.);
float w=(x+.30)/.62,back=smoothstep(0.,.05,w)*smoothstep(1.,.7,w)*smoothstep(f.y,-f.y,y-top-.24*(1.-w)*smoothstep(0.,.25,w))*step(0.,y)*(1.-in_);
vec2 z=vec2(x-.22,y+.10);z=vec2(z.x*.80-z.y*.60,z.x*.60+z.y*.80);float side=smoothstep(1.,.75,length((z+vec2(.22,.0))/vec2(.26,.075)));
vec2 g=vec2(x*13.+mod(floor(y*17.),2.)*.5,y*17.),e=fract(g)-.5;float scale=smoothstep(.55,.25,length(e))*(.4+.6*sin(floor(g.x)*2.1+floor(g.y)*4.7+time*7.))*smoothstep(.12,.03,f.x);
float m=(floor(x/.15)+.5)*.15,line=exp(-(pow((x-m)/(.030+f.x),2.)+pow((y+.02-.05*x)/(.030+f.y),2.)))+exp(-(pow((x-m)/(.026+f.x),2.)+pow((y+low*.80)/(.026+f.y),2.)));line*=smoothstep(.88,.75,abs(x))*(.45+.55*sin(time*9.+x*7.));
float eye_=length(vec2(x-.72,y-.060)),ring=exp(-pow((eye_-.044)/(.012+f.x),2.)),iris=smoothstep(.038,.028,eye_);
vec3 c=A*(in_*(.10+.30*smoothstep(.35,1.,q)+.20*smoothstep(.1,-.9,y/max(low,.01))+.22*max(0.,scale))+tail*rays*.55+back*.42+side*.30)+B*max(0.,line)*in_*1.15+B*ring*in_*.9;c*=1.-iris*in_*.85;
float body=max(max(in_,tail*.75),back*.6);c+=A*exp(-length(vec2(max(0.,abs(x)-.8),y*1.5))*4.)*.12*smoothstep(1.7,1.2,abs(x))*smoothstep(.84,.6,abs(st.y));
o=vec4(c*glow*.85*dim,body*.72*dim*min(1.,glow*2.));
}`;function k(e,f){let{gl:t}=e,o=e.program(U(f),O),a=e.program(I(f),j);return{programs:[o,a],draw(r,i){r.glow>.01&&(t.bindVertexArray(e.empty),t.enable(t.BLEND),t.blendFuncSeparate(t.ONE,t.ONE_MINUS_SRC_ALPHA,t.ZERO,t.ONE),t.depthMask(!1),o.use(r),t.drawArraysInstanced(t.TRIANGLES,0,6,96),a.use({...r,thick:1.1/i}),t.drawArraysInstanced(t.TRIANGLES,0,6,60),t.depthMask(!0),t.disable(t.BLEND))}}}var l="void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}";var L=`
uint mixed(uvec3 q){uint n=q.x*1597334677u^q.y*3812015801u^q.z*2798796415u;n=(n^(n>>16u))*2246822519u;n=(n^(n>>13u))*3266489917u;return n^(n>>16u);}
vec3 dice(ivec3 c){uint n=mixed(uvec3(c+4096));return vec3(uvec3(n,n>>10u,n>>20u)&1023u)/1023.;}
float soft(vec3 p){ivec3 c=ivec3(floor(p));vec3 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);float s=0.;
for(int i=0;i<8;i++){ivec3 q=ivec3(i&1,(i>>1)&1,i>>2);vec3 g=dice(c+q)*2.-1.,w=mix(1.-u,u,vec3(q));s+=dot(g,f-vec3(q))*w.x*w.y*w.z;}return s;}
float heap(vec3 p,int n){float s=0.,a=.5;for(int i=0;i<n;i++){s+=a*soft(p);p=p.yzx*2.03+vec3(3.1,1.7,5.3);a*=.53;}return s;}
float torn(vec3 p,int n){float s=0.,a=.5;for(int i=0;i<n;i++){s+=a*(1.-2.*abs(soft(p)));p=p.zxy*2.07+vec3(1.3,4.1,2.2);a*=.55;}return s;}
`,P=`
const vec3 HEART=vec3(-0.41554,0.29552,-0.86023),POLE=vec3(-0.66297,0.54910,0.50889);
vec2 galactic(vec3 d){vec3 side=cross(POLE,HEART);return vec2(atan(dot(d,side),dot(d,HEART)),asin(clamp(dot(d,POLE),-1.,1.)));}
`,G=L+P+`
uniform vec2 size;out vec4 o;
vec3 nebula(vec3 d,vec3 at,float R,float seed,float veil,vec3 inner,vec3 outer,vec3 rim,float strength){
at=normalize(at);vec3 q=(d-at)/R,u=normalize(cross(at,sin(seed*vec3(3.1,5.7,2.3)))),v=cross(at,u);if(dot(q,q)>9.)return vec3(0.);
q-=u*dot(q,u)*.52;float r=length(q);
vec3 p=q*.95+seed*7.31,w=vec3(heap(p,5),heap(p+11.3,5),heap(p+23.7,5));
float n=heap(p*1.35+w*2.1,8),fine=torn(p*1.5+w*2.3+3.,8),dust=torn(p*.95+w*1.7+17.,8),e=r+1.75*w.x+1.15*n,side=smoothstep(-.75,.65,dot(q,v)+2.6*w.z);
float body=smoothstep(1.35,-.1,e),hot=smoothstep(.75,-.25,e+.5*w.y),front=exp(-(e-.55)*(e-.55)*9.)*side,thread=pow(clamp((fine-.72)*4.4,0.,1.),1.8);
vec3 c=inner*hot*(.42+1.1*max(0.,n+.12))+outer*(front*.55+body*.30)*max(.12,.7+1.9*n)+rim*exp(-(e-.92)*(e-.92)*22.)*side*.32;
c*=mix(.62+1.5*thread*side,2.6*thread,veil);
return c*exp(-max(0.,dust-.79)*vec3(10.,13.,16.)*smoothstep(1.5,.2,e))*strength*smoothstep(2.4,1.2,r);
}
void main(){
vec2 uv=gl_FragCoord.xy/size;float a=(uv.x-.5)*6.2831853,e=uv.y*1.57079633;vec3 d=vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e));
vec3 w=vec3(heap(d*2.1+7.,4),heap(d*2.1+19.,4),heap(d*2.1+31.,4));vec2 g=galactic(d);float l=g.x,b=g.y+.10*w.x+.035*sin(l*2.3+1.);
float far=exp(-l*l*.62),core=exp(-l*l/.13-b*b/.030),thick=.085+.085*exp(-l*l*3.);
float disc=exp(-abs(b)/thick)*(.30+.95*far),veil=exp(-abs(b)/.42)*.075*(.5+far);
float clouds=heap(d*5.3+w*1.4,7),knots=heap(d*13.+w*2.,6);
disc*=clamp(.62+1.9*clouds+.9*knots,.05,2.6);
vec3 c=mix(vec3(.56,.68,1.),vec3(1.,.80,.56),clamp(far*.85+core*.5-abs(b)*1.2,0.,1.))*disc+vec3(1.,.74,.46)*core*(1.25+1.2*clouds)+vec3(.50,.60,.95)*veil;
float bend=.075*soft(d*3.1+4.)+.050*soft(d*8.3+2.)+.030*soft(d*19.+6.)+.018*soft(d*43.),river=exp(-pow((b+.012+bend)/(.026+.026*far+.020*soft(d*5.+1.)),2.)),fork=exp(-pow((b-.075*smoothstep(.0,.9,l)+.06*soft(d*4.+9.)+.04*soft(d*11.+3.)+.02*soft(d*31.))/.022,2.))*smoothstep(-.1,.25,l)*smoothstep(1.9,.9,l);
float arms=torn(d*4.1+w*1.3+11.,7),fine=torn(d*11.+w*2.2+3.,6);
float dust=max(0.,(river+.7*fork)*(.80+5.5*(arms-.80)+3.5*(fine-.80)))*1.05+exp(-abs(b)/.12)*smoothstep(.86,1.02,arms*.72+fine*.42)*1.3;
c*=exp(-dust*vec3(1.55,2.15,3.0));
float h=smoothstep(.20,.46,heap(d*7.7+w*2.6+40.,6))*exp(-b*b/.012)*(.35+.8*far),k=smoothstep(.27,.50,heap(d*9.3+w+60.,6))*exp(-b*b/.022);
c+=vec3(1.,.17,.28)*h*.62*(.5+1.2*max(0.,knots+.3))+vec3(.22,.48,1.)*k*.34;
for(int i=0;i<2;i++){vec3 at=i==0?normalize(vec3(.72,.52,-.52)):normalize(vec3(-.10,.80,-.62)),q=d-at;float r=dot(q,q)*(i==0?210.:420.)+1.5*soft(d*17.+float(i)*8.);c+=vec3(.66,.74,1.)*exp(-max(0.,r))*(.24+.5*max(0.,heap(d*31.,5)+.12));}
const vec3 ROSE=vec3(1.,.20,.27),TEAL=vec3(.16,.60,.66),GOLD=vec3(1.,.55,.24),BLUE=vec3(.24,.44,1.),PLUM=vec3(.55,.24,.82);
c+=nebula(d,vec3(.80,.62,.50),.33,1.,0.,TEAL,ROSE,GOLD,.46)
+nebula(d,vec3(-.90,.55,.12),.25,2.3,0.,BLUE,PLUM,ROSE,.40)
+nebula(d,vec3(.05,.55,.95),.36,3.7,0.,PLUM,ROSE,GOLD,.34)
+nebula(d,vec3(-.52,.86,.62),.30,4.4,1.,TEAL,ROSE,BLUE,.60)
+nebula(d,vec3(.82,.42,-.44),.15,5.2,0.,TEAL,BLUE,PLUM,.34)
+nebula(d,vec3(-.62,.36,.80),.13,6.6,0.,GOLD,ROSE,ROSE,.34)
+nebula(d,vec3(.40,.95,.05),.26,7.9,1.,BLUE,TEAL,PLUM,.46);
float mist=heap(d*1.9+w*1.1+70.,7),wisp=torn(d*2.7+w*1.6+90.,7);c+=(mix(vec3(.30,.42,1.),vec3(.95,.34,.44),smoothstep(-.12,.16,w.y))*max(0.,mist+.05)*.42+vec3(.42,.50,.85)*pow(max(0.,wisp-.74)*3.6,2.)*.10)*(.35+.65*smoothstep(.9,.1,abs(b)));
o=vec4(sqrt(max(vec3(0.),c)*.4),clamp(disc*exp(-dust*2.)+core*.8+veil,0.,1.))+(dice(ivec3(gl_FragCoord.xy,3)).xyzx-.5)/255.;
}`,B=L+`
uniform float size;out vec4 o;
float bowl(vec3 s,float n,float share,out float fresh){
vec3 p=s*n;ivec3 c=ivec3(floor(p));float h=0.;fresh=0.;
for(int i=0;i<27;i++){ivec3 q=c+ivec3(i%3,(i/3)%3,i/9)-1;vec3 r=dice(q),v=dice(q+71);if(v.x>share)continue;
float R=(.16+.30*v.y*v.y),t=length(p-(vec3(q)+.2+.6*r))/R;if(t>2.2)continue;
float in_=-(1.-smoothstep(.0,.98,t)*1.)*.75,rim=exp(-pow((t-1.)/.17,2.))*.55,out_=t>1.?exp(-(t-1.)*3.2)*.22:.0,peak=v.z>.6?exp(-t*t*36.)*.3:0.;
h+=(in_*step(t,1.)+rim+out_+peak)*R*(.45+.55*v.z);fresh+=v.z*v.z*exp(-t*t*1.2);}
return h/n;}
vec2 face(vec3 s){
vec3 w=vec3(soft(s*3.),soft(s*3.+9.),soft(s*3.+17.))*.35;float sea=smoothstep(.00,.12,heap(s*1.75+w*1.3+vec3(2.3,.4,1.1),6)*1.25+.13*s.y-.09*s.x-.02);
float h=0.,f,young=0.;h+=bowl(s+w*.05,4.3,.14*(1.-.7*sea),f)*.55;young+=f*.3;h+=bowl(s+w*.02,8.7,.34*(1.-.7*sea),f)*.75;young+=f*.35;h+=bowl(s,17.,.50*(1.-.7*sea),f)*.9;young+=f*.4;h+=bowl(s,37.,.55*(1.-.6*sea),f);young+=f*.35;h+=bowl(s,71.,.5*(1.-.5*sea),f);young+=f*.3;
h+=(heap(s*9.,6)*.012+heap(s*3.,4)*.016)*(1.-.75*sea);
float c=mix(.86+.42*heap(s*5.+3.,6),.36+.34*heap(s*6.,6),sea)+.14*young;
for(int i=0;i<3;i++){vec3 at=normalize(i==0?vec3(-.12,-.70,.70):i==1?vec3(-.34,.16,.90):vec3(-.62,.40,.66)),q=s-at;float r=length(q),a=atan(dot(q,normalize(cross(at,vec3(.2,1.,.1)))),dot(q,normalize(cross(at,cross(at,vec3(.2,1.,.1))))));
float ray=pow(max(0.,.55+.9*soft(vec3(cos(a)*3.2,sin(a)*3.2,float(i)*7.+r*.8))),3.),R=i==0?.055:.040;c+=(i==0?.55:.34)*ray*exp(-r*(i==0?2.6:5.5))*smoothstep(R*.8,R*1.6,r)+.30*exp(-pow(r/R,4.));h+=(exp(-pow((r-R)/(.22*R),2.))*.5-(1.-smoothstep(0.,R,r)))*R*.35;}
return vec2(h,c);}
void main(){
vec2 p=(gl_FragCoord.xy/size*2.-1.)*1.03;float r=dot(p,p);if(r>.9995)p*=.9997/sqrt(r);vec3 s=vec3(p,sqrt(max(0.,1.-dot(p,p))));float e=2.4/size;
vec3 u=normalize(vec3(s.z,0.,-s.x)),v=cross(s,u);vec2 m=face(s);float a=face(normalize(s+u*e)).x-m.x,b=face(normalize(s+v*e)).x-m.x;
vec3 g=(u*a+v*b)/e;o=vec4(.5+g.xy*.32,m.y*.62,.5+g.z*.32);
}`,S=P+`
uniform sampler2D galaxyMap,moonMap;uniform float milky,pixel,moonSize;
vec4 galaxyAt(vec3 d,float lod){vec4 g=textureLod(galaxyMap,vec2(atan(d.x,-d.z)*.15915494+.5,asin(clamp(d.y,0.,1.))*.63661977),lod);g.rgb*=g.rgb*2.5;return g;}
vec3 thinned(float y){return exp(-vec3(.055,.095,.165)/max(.05,y+.02));}
uint mix3(uvec3 q){uint n=q.x*1597334677u^q.y*3812015801u^q.z*2798796415u;n=(n^(n>>16u))*2246822519u;n=(n^(n>>13u))*3266489917u;return n^(n>>16u);}
float soft3(vec3 p){ivec3 c=ivec3(floor(p));vec3 f=fract(p),u=f*f*(3.-2.*f);float s=0.;
for(int i=0;i<8;i++){ivec3 q=ivec3(i&1,(i>>1)&1,i>>2);uint n=mix3(uvec3(c+q+4096));vec3 g=vec3(uvec3(n,n>>10u,n>>20u)&1023u)/511.5-1.,w=mix(1.-u,u,vec3(q));s+=dot(g,f-vec3(q))*w.x*w.y*w.z;}return s;}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 stars(vec3 d,float n,float share,float least,float bright,float most){
vec3 a=abs(d);float f=a.x>a.y&&a.x>a.z?0.:a.y>a.z?1.:2.;vec3 q=f<.5?d.yzx:f<1.5?d.zxy:d;float s=sign(q.z);vec2 c=floor(q.xy/abs(q.z)*n);vec3 id=vec3(c+n*2.,f*2.+s+n*7.);
if(h3(id)>share)return vec3(0.);
float r1=h3(id+17.3),r2=h3(id+41.9),r3=h3(id+73.1),r4=h3(id+99.7);vec3 w=normalize(vec3((c+.12+.76*vec2(r1,r2))/n,s));w=f<.5?w.zxy:f<1.5?w.yzx:w;
vec3 e=d-w;float g=length(e),m=min(least*pow(r3+1e-4,-.72),most),low=smoothstep(.55,.08,d.y);
float beat=1.-(.10+.34*low)*(.5+.5*sin(time*(3.+7.*r4)+r1*40.)*sin(time*(1.7+3.*r2)+r2*30.));
vec3 tone=r4<.13?vec3(1.,.58,.32):r4<.33?vec3(1.,.82,.60):r4<.62?vec3(1.,.97,.92):r4<.85?vec3(.78,.87,1.):vec3(.58,.72,1.);
float R=max(pixel*.62,.00034),core=exp(-g*g/(R*R))*min(m,3.2)*(1.2e-7*7./(R*R)+.12),over=max(0.,m-1.6),edge=max(0.,1.-g*n*8.6);
float halo=over*(.030*exp(-g/.0011)+.0040*exp(-g/.0045))*edge;
if(over>2.){vec3 u=normalize(cross(w,vec3(.31,.92,.24))),v=cross(u,w);vec2 k=abs(vec2(dot(e,u),dot(e,v)));float t=max(pixel*.55,.00026);halo+=min(over,9.)*.018*(exp(-k.x*k.x/(t*t)-k.y/.0032)+exp(-k.y*k.y/(t*t)-k.x/.0032))*edge;}
return (mix(vec3(1.),tone,.85)*core+tone*halo)*beat*bright;
}
`,N=`
vec3 m=lamp;float g=length(d-m);
if(clear>.002){
vec4 G=galaxyAt(d,0.);float glare=1.-.70*exp(-g*3.),crowd=.10+.90*G.a;
vec3 up=pow(G.rgb,vec3(1.2))*.031*milky*(1.+2.1*smoothstep(.75,1.45,length(d-HEART)));
up/=1.+4.5*max(up.r,max(up.g,up.b));c*=1.-.42*clear*night*smoothstep(.02,.42,d.y);
float glow_=max(up.r,max(up.g,up.b));if(glow_>.004)up*=1.+smoothstep(.004,.03,glow_)*(.55*soft3(d*61.)+.42*soft3(d*137.+3.)+.34*soft3(d*311.+7.)*smoothstep(.0022,.0008,pixel));
float herd=.5+1.15*smoothstep(-.10,.35,soft3(d*4.3+1.)+.6*soft3(d*11.+5.));
up+=(stars(d,19.,.42,.42,.80,16.)+stars(d,57.,.50,.17,.62,3.4)*(.45+.55*crowd)*herd+stars(d,149.,.50,.085,.55,1.4)*(.20+.55*crowd)*herd+stars(d,390.,.42,.05,.42,.7)*(.08+.50*crowd)*herd)*.34;
float n=floor(time/11.),k=time-n*11.-2.-4.*h3(vec3(n,3.,1.));
if(k>0.&&k<.9){vec3 a=normalize(vec3(h3(vec3(n,1.,2.))*1.6-.8,.45+.4*h3(vec3(n,2.,5.)),-.8)),v=normalize(vec3(h3(vec3(n,8.,2.))-.5,-.35,.1)),h=normalize(a+v*k*.42);float along=dot(d-h,v),off=abs(dot(d,normalize(cross(a,v))));if(along<0.&&along>-.16)up+=vec3(.8,.92,1.)*exp(-off*off/(pixel*pixel*2.2))*pow(1.+along/.16,2.)*sin(k/.9*3.14159);}
c+=up*glare*thinned(d.y)*clear*night*smoothstep(-.004,.05,d.y)*(1.-smoothstep(moonSize*1.02,moonSize*.98,g));
}
if(g<moonSize*1.3){
vec3 a=normalize(cross(m,vec3(0.,1.,0.))),b=cross(a,m);vec2 q=vec2(dot(d,a),dot(d,b))/moonSize,p=mat2(.913,.407,-.407,.913)*q;float r=dot(p,p),w=pixel/moonSize*1.3;
vec3 N=vec3(p,sqrt(max(0.,1.-r)));vec4 t=textureLod(moonMap,p/1.03*.5+.5,max(0.,log2(w*float(textureSize(moonMap,0).x)*.5)));
vec3 B=normalize(N-vec3(t.rg-.5,t.a-.5)*2.1),L=normalize(vec3(.60,.24,.76));float i=max(0.,dot(B,L)),lit=i*1.9/(i+max(.18,N.z)+.12)*smoothstep(-.06,.06,dot(N,L));
vec3 f=mix(vec3(1.,.955,.88),vec3(.90,.95,1.02),smoothstep(.55,.25,t.b))*t.b*mix(vec3(1.,.72,.45),vec3(1.),smoothstep(.02,.22,m.y));
c+=f*(lit*.31+.004)*(1.-smoothstep(1.-w*2.,1.+w,sqrt(r)))*clear*night;
}
c+=vec3(.55,.68,.9)*night*clear*(.10*exp(-max(0.,g-moonSize)*26.)+.018*exp(-g*7.))*smoothstep(moonSize*.9,moonSize*1.1,g);
`,X=S+`
uniform sampler2D from;uniform vec2 size;uniform float night;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/size;float y=u.y*u.y,a=(u.x-.5)*6.2831853;vec3 d=vec3(sin(a)*sqrt(1.-y*y),y,-cos(a)*sqrt(1.-y*y));
vec4 s=textureLod(from,u,0.),G=galaxyAt(d,1.);o=vec4(s.rgb+(mix(G.rgb,vec3(dot(G.rgb,vec3(.33))),.35)*.022*milky+vec3(.0022,.0025,.0032)*(.4+G.a))*thinned(y)*s.a*s.a*night,s.a);}`;function J(e,f,t){let{gl:o}=e,a=t?2048:devicePixelRatio*screen.width>3e3&&o.getParameter(o.MAX_TEXTURE_SIZE)>=8192?8192:4096,r=a/4,i=t?256:768,n=t?1024:2048,b=e.program(l,G),R=e.program(l,B),E=e.program(l,"uniform float time;"+X),T=e.program(f.skyVS,f.skyFS.replace("void main(){",S+"void main(){").replace(/@n[^]*@m/,N)),z=k(e,f.common),q=[b,R,E,T,...z.programs],u=e.texture(o.TEXTURE_2D,o.RGBA8,a,r,0,{mips:!0}),A=()=>o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.REPEAT);A();let h=e.texture(o.TEXTURE_2D,o.RGBA8,i,i,0,{mips:!0,aniso:4}),p=[0,1].map(()=>{let s=e.texture(o.TEXTURE_2D,o.RGBA16F,n,n/4,0,{mips:!0});return A(),{t:s,f:e.frame([[s]]),of:null}}),F=e.frame([[u]]),D=e.frame([[h]]),c=t?16:a/32,m=0,y=0,_={galaxyMap:u,moonMap:h};return{sky:T,values:_,life:z.draw,get ready(){return m>c},prepare(s){if(!(m>c||!q.every(w=>w.done()))){o.disable(o.BLEND),o.disable(o.DEPTH_TEST);do m<c?(o.enable(o.SCISSOR_TEST),o.scissor(0,m*r/c,a,r/c),e.pass(b,F,a,r,{size:[a,r]}),o.disable(o.SCISSOR_TEST),m===c-1&&e.mips(u)):(e.pass(R,D,i,i,{size:i}),e.mips(h));while(++m<=c&&s)}},domes(s,w,M){let v=[s.domeA,s.domeB];return y++,p[0].of!==v[0]&&p[1].of===v[0]&&!(y%2)&&p.reverse(),p.forEach((d,x)=>{(d.of!==v[x]||y%6===3*x)&&(e.pass(E,d.f,n,n/4,{..._,from:v[x],size:[n,n/4],night:w,milky:M}),e.mips(d.t),d.of=v[x])}),{domeA:p[0].t,domeB:p[1].t,domeMix:s.domeMix,domeWide:n}}}}export{J as night};
