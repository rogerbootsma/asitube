// A place on the beach to sit: chairs that look out to sea, a bonfire, a lantern and something to drink.
// Everything is built from a few lines of arithmetic; nothing is downloaded. Part of island.js.
import {blaze} from './blaze'
import type {Graphics} from './gl'
import {dice} from './shape'
// Where everyone sits, in metres from your own chair. x to the right, z towards the sea is negative.
export const SEATS=[[0,0],[-1.16,-2.46],[1.16,-2.46],[-2.98,-3.68],[2.98,-3.68]],STUMPS=[[-1.02,-.92,.40],[1.02,-1.12,.40]],FIRE=[-.62,-4.1]
const {sin,cos,PI,hypot,max}=Math
// Light and shadow of the fire, for everything on land.
export const hearth=`
uniform vec4 hearth;uniform mat4 hearthView,shadowMatrix;uniform sampler2DShadow hearthMap,shadowMap;uniform vec4 seats[7];uniform float seated;
float fireOpen(vec3 p){
 vec4 s=hearthView*vec4(p,1.);if(s.w<.12)return 1.;vec3 q=s.xyz/s.w*.5+.5;if(max(abs(q.x-.5),abs(q.y-.5))>.495)return 1.;
 float t=0.;for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.),b=float(i)*2.39996;t+=texture(hearthMap,vec3(q.xy+vec2(cos(b),sin(b))*r*.0075,q.z-.00035/max(.3,s.w)));}return t/6.;}
const vec3 EMBER=vec3(1.,.40,.105);
vec3 fireOn(vec3 p,vec3 N){
 if(hearth.w<.005)return vec3(0.);vec3 d=hearth.xyz-p;float r=dot(d,d),n=(dot(N,d)/sqrt(r)+.22)/1.22;if(n<0.||r>5e3)return vec3(0.);
 return EMBER*hearth.w*n/(r+1.5)*fireOpen(p+N*.03);}
// The sharp shadow of chairs and friends in the light of sun or moon.
float groupOpen(vec3 p){
 vec3 s=(shadowMatrix*vec4(p,1.)).xyz*.5+.5;if(seated<.5||max(abs(s.x-.5),abs(s.y-.5))>.495)return 1.;
 float t=0.;for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.),b=float(i)*2.39996;t+=texture(shadowMap,vec3(s.xy+vec2(cos(b),sin(b))*r*.0016,s.z-.0012));}return t/6.;}
// Little sky reaches the sand under a chair.
float under(vec3 p){float k=1.;if(seated>.5)for(int i=0;i<7;i++){vec2 d=p.xz-seats[i].xy;k*=1.-seats[i].w*exp(-dot(d,d)*seats[i].z);}return k;}
`
type Out={v:number[],ix:number[]}
// a0: place, stuff. a1: normal, tone. a2: picture place in metres, two free numbers.
const push=(o:Out,p:number[],m:number,n:number[],tone:number,u:number,w:number,a=0,b=0)=>{const l=hypot(n[0],n[1],n[2])||1;return o.v.push(p[0],p[1],p[2],m,n[0]/l,n[1]/l,n[2]/l,tone,u,w,a,b)/12-1}
const cross=(a:number[],b:number[])=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=(a:number[])=>{const l=hypot(...a)||1;return a.map(x=>x/l)}
// A beam with rounded edges along a line of points. w: across, h: up.
function beam(o:Out,line:number[][],w:number,h:number,m:number,tone:number,side=[1,0,0],taper=(t:number)=>1){
 const N=16,S=line.length-1;let run=0;const start=o.v.length/12
 for(let j=0;j<=S;j++){
  const a=line[max(0,j-1)],b=line[Math.min(S,j+1)],d=unit(b.map((x,i)=>x-a[i])),u=unit(cross(cross(d,side),d)),v=unit(cross(u,d)),q=line[j],k=taper(j/S);if(j)run+=hypot(...q.map((x,i)=>x-line[j-1][i]))
  for(let i=0;i<=N;i++){const t=i/N*2*PI,c=cos(t),s=sin(t),e=(x:number)=>Math.sign(x)*Math.abs(x)**.42,x=e(c)*w/2*k,y=e(s)*h/2*k,nx=Math.sign(c)*Math.abs(c)**1.6,ny=Math.sign(s)*Math.abs(s)**1.6
   push(o,q.map((p,n)=>p+u[n]*x+v[n]*y),m,u.map((p,n)=>p*nx+v[n]*ny),tone,i/N*(w+h)*1.7,run+tone*7)
   if(j<S&&i<N){const f=start+j*(N+1)+i;o.ix.push(f,f+N+1,f+1,f+1,f+N+1,f+N+2)}}
 }
 for(const [j,g] of [[0,-1],[S,1]]){const q=line[j],r=line[j?S-1:1],d=unit(q.map((x,i)=>x-r[i])),c=push(o,q.map((x,i)=>x+d[i]*.004),m,d,tone,0,run),f=start+j*(N+1);let first=0
  for(let i=0;i<=N;i++){const k=12*(f+i),p=push(o,[o.v[k],o.v[k+1],o.v[k+2]],m,d,tone,o.v[k]*.6,o.v[k+1]);if(!i)first=p;else o.ix.push(c,g>0?p-1:p,g>0?p:p-1)}void first}
}
const lerp=(a:number[],b:number[],n:number)=>Array.from({length:n+1},(_,i)=>a.map((x,k)=>x+(b[k]-x)*i/n))
// Something turned on a lathe: pairs of radius and height.
function lathe(o:Out,at:number[],profile:number[][],m:number,tone:number,n=20,wild=(a:number,h:number)=>1){
 const start=o.v.length/12;let run=0
 profile.forEach(([r,h],j)=>{const a=profile[max(0,j-1)],b=profile[Math.min(profile.length-1,j+1)],d=[b[0]-a[0],b[1]-a[1]];if(j)run+=hypot(r-profile[j-1][0],h-profile[j-1][1])
  for(let i=0;i<=n;i++){const t=i/n*2*PI,k=r*wild(t,h);push(o,[at[0]+k*cos(t),at[1]+h,at[2]+k*sin(t)],m,[d[1]*cos(t),-d[0],d[1]*sin(t)],tone,i/n*r*6.28,run,h,r)
   if(j<profile.length-1&&i<n){const f=start+j*(n+1)+i;o.ix.push(f,f+n+1,f+1,f+1,f+n+1,f+n+2)}}})
}
// Stuffs: 0 teak, 1 canvas, 2 stone, 3 fire wood, 4 embers, 5 lantern glass, 6 coconut, 7 brass, 8 white flesh and milk, 9 straw.
function chair():Out{
 const o:Out={v:[],ix:[]}
 for(const s of [-1,1]){
  const x=s*.565
  beam(o,lerp([x,.02,.62],[x,.47,-.47],8),.036,.062,0,.1+.1*s)                       // foot at the back, seat in front
  beam(o,lerp([x-s*.05,.015,-.30],[x-s*.05,1.15,.50],10),.036,.062,0,.4+.1*s)         // foot in front, back rest
  beam(o,lerp([x+s*.012,.66,-.50],[x+s*.012,.62,.36],10),.095,.026,0,.7+.1*s,[1,0,0],t=>.86+.14*sin(PI*Math.min(1,t*1.6))) // arm
  beam(o,lerp([x+s*.012,.43,-.38],[x+s*.012,.655,-.36],4),.034,.05,0,.2+.1*s)
  beam(o,lerp([x+s*.0,.50,.18],[x+s*.012,.62,.20],3),.034,.05,0,.8+.1*s)
 }
 for(const [y,z,r] of [[.47,-.47,.042],[1.15,.50,.042],[.06,.55,.034],[.09,-.25,.034]])beam(o,lerp([-.60,y,z],[.60,y,z],6),r,r,0,y,[0,1,0])
 // The canvas hangs between the bars and gives way under whoever sits in it.
 const A=[.485,-.485],B=[.33,-.03],C=[.50,.17],D=[1.175,.515],S=26,W=12,start=o.v.length/12,at=(t:number)=>{const u=1-t;return [0,1].map(i=>u*u*u*A[i]+3*u*u*t*(B[i]*1.0-.10*(1-i))+3*u*t*t*(C[i]-.12*(1-i)+.12*i)+t*t*t*D[i])}
 let run=0,old=at(0);for(let j=0;j<=S;j++){const t=j/S,p=at(t),q=at(t+.01),r=at(t-.01),d=[q[0]-r[0],q[1]-r[1]];run+=hypot(p[0]-old[0],p[1]-old[1]);old=p
  for(let i=0;i<=W;i++){const u=i/W*2-1,sag=.045*(1-u*u)*sin(PI*t);push(o,[u*.50,p[0]-sag,p[1]+sag*.35],1,[-.18*u*sin(PI*t),d[1],-d[0]],0,u*.5,run,t,1-Math.abs(u));if(j<S&&i<W){const f=start+j*(W+1)+i;o.ix.push(f,f+W+1,f+1,f+1,f+W+1,f+W+2)}}}
 // A roll to rest the head on, tied to the bar.
 {const f=o.v.length/12,n=14,L=16;for(let j=0;j<=L;j++){const u=j/L*2-1,e=Math.sqrt(max(0,1-Math.abs(u)**6)),r=.078*e*(1+.03*sin(j*2.4))*(.2+.8*Math.min(1,(1-Math.abs(u))*9+.0));for(let i=0;i<=n;i++){const a=i/n*2*PI;push(o,[u*.36,1.075+r*sin(a)*.92,.385+r*cos(a)],1,[u**9*2,sin(a),cos(a)],1,u*.36,a*.078,.5,.2);if(j<L&&i<n){const k=f+j*(n+1)+i;o.ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}}}}
 return o
}
function stump(kind:number):Out{
 const o:Out={v:[],ix:[]},r=dice(5+kind),k=[1,2,3,4].map(()=>r()*6),wild=(a:number)=>1+.05*sin(a*2+k[0])+.035*sin(a*5+k[1])+.02*sin(a*9+k[2])
 lathe(o,[0,0,0],[[.25,-.08],[.235,.0],[.215,.10],[.205,.25],[.207,.375],[.200,.395]],3,.02,26,wild);lathe(o,[0,0,0],[[.200,.395],[.14,.401],[.07,.402],[.001,.402]],0,2.2,26,wild)
 if(!kind){
  // A brass lantern with a candle in it.
  const L=[-.075,.40,.03];lathe(o,L,[[.001,0],[.066,0],[.068,.012],[.058,.02],[.056,.032]],7,.3);lathe(o,L,[[.052,.032],[.056,.07],[.056,.12],[.050,.155]],5,0,18);lathe(o,L,[[.056,.152],[.060,.160],[.042,.185],[.022,.196],[.018,.214],[.001,.218]],7,.5);lathe(o,L,[[.018,.032],[.018,.085],[.001,.088]],8,1,10)
  for(let i=0;i<4;i++){const a=i*PI/2+.4;beam(o,lerp([L[0]+.061*cos(a),.43,L[2]+.061*sin(a)],[L[0]+.061*cos(a),.556,L[2]+.061*sin(a)],2),.006,.006,7,.2,[0,0,1])}
  beam(o,Array.from({length:13},(_,i)=>{const a=i/12*PI;return [L[0]+.062*cos(a),.60+.075*sin(a),L[2]]}),.006,.006,7,.4,[0,0,1])
  // A coconut with a straw.
  const C=[.085,.395,-.03];lathe(o,C,[[.001,0],[.040,.006],[.066,.030],[.076,.062],[.070,.096],[.050,.118]],6,.3,20,(a)=>1+.02*sin(a*3));lathe(o,C,[[.050,.118],[.042,.119],[.038,.108],[.001,.106]],8,0,20);beam(o,[[.095,.47,-.03],[.115,.565,-.035],[.128,.600,-.038],[.165,.625,-.045]],.008,.008,9,0,[0,0,1])
 }
 return o
}
function pyre():Out{
 const o:Out={v:[],ix:[]},r=dice(31)
 // Bed of ash and glowing coal.
 {const f=o.v.length/12;for(let j=0;j<=10;j++)for(let i=0;i<=30;i++){const q=j/10,a=i/30*2*PI,R=q*.56*(1+.06*sin(a*3+1)+.04*sin(a*7));push(o,[R*cos(a),.12*(1-q*q)*(1+.25*sin(a*4+q*9))-.03*q,R*sin(a)],4,[cos(a)*q*.4,1,sin(a)*q*.4],q,R*cos(a),R*sin(a),q,0);if(j<10&&i<30){const k=f+j*31+i;o.ix.push(k,k+1,k+31,k+1,k+32,k+31)}}}
 // Logs lean on each other; a few lie across.
 const log=(a:number[],b:number[],w:number)=>{const n=9,bend=[(r()-.5)*.09,(r()-.5)*.05,(r()-.5)*.09],t0=r();beam(o,Array.from({length:n+1},(_,i)=>{const t=i/n,k=sin(t*PI);return a.map((x,c)=>x+(b[c]-x)*t+bend[c]*k)}),w,w*(.85+.2*r()),3,t0,[.3,.2,1],t=>1-.22*t+.05*sin(t*9+t0*9))}
 for(let i=0;i<8;i++){const a=i/8*2*PI+(r()-.5)*.4,R=.40+.09*r(),b=a+PI+(r()-.5)*.9,e=.07+.05*r();log([R*cos(a),.0,R*sin(a)],[e*cos(b),.66+.20*r(),e*sin(b)],.075+.045*r())}
 for(const [a,d,y] of [[.35,.18,.10],[1.6,-.16,.13],[2.5,.02,.19]])log([-.46*cos(a)-d*sin(a),y,-.46*sin(a)+d*cos(a)],[.46*cos(a)-d*sin(a),y+.03,.46*sin(a)+d*cos(a)],.11)
 // A ring of stones.
 const N=13;for(let s=0;s<N;s++){const a=s/N*2*PI+(r()-.5)*.12,R=.70+.05*r(),c=[R*cos(a),.055,R*sin(a)],w=[.135+.045*r(),.095+.05*r(),.105+.035*r()],q=[r()*9,r()*9,r()*9],f=o.v.length/12,tone=r()
  const at=(p:number,t:number)=>{const d=[sin(p)*cos(t),cos(p),sin(p)*sin(t)],k=1+.10*sin(d[0]*3+q[0])+.08*sin(d[1]*4+q[1]+d[2]*2)+.05*sin(d[2]*7+d[0]*5+q[2]),x=d[0]*w[2]*k,z=d[2]*w[0]*k;return [c[0]+x*cos(a)-z*sin(a),c[1]+d[1]*w[1]*k,c[2]+x*sin(a)+z*cos(a)]}
  for(let j=0;j<=10;j++)for(let i=0;i<=14;i++){const p=j/10*PI,t=i/14*2*PI,P=at(p,t),n=cross(at(p,t+.05).map((x,k)=>x-at(p,t-.05)[k]),at(p+.05,t).map((x,k)=>x-at(p-.05,t)[k]));push(o,P,2,j<1?[0,1,0]:j>9?[0,-1,0]:n,tone,P[0],P[2],P[1],tone);if(j<10&&i<14){const k=f+j*15+i;o.ix.push(k,k+15,k+1,k+1,k+15,k+16)}}}
 return o
}
const campVS=(model:string)=>model+`
void main(){
 vec3 p=a0.xyz,n=a1.xyz;p.xz=spin(p.xz,i1.x);n.xz=spin(n.xz,i1.x);wp=i0.xyz+p*i0.w;nn=n;st=a2.xy;tv=vec4(a0.w,a1.w,a2.z,a2.w);seed=i1.y;gl_Position=viewProjection*vec4(wp,1.);lightUp();
}`
const campFS=(seen:string)=>seen+`
uniform float blaze;
float bits(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){
 vec3 V=normalize(eye-wp),N=normalize(nn),c=vec3(.5),lit=vec3(0.);float shine=.1,power=24.,dist=distance(eye,wp),fine=smoothstep(7.,1.5,dist),kind=tv.x,thin=0.,occ=1.,ink=seed*7.31;
 if(dot(N,V)<0.)N=-N;
 vec4 k=texture(laceMap,st*vec2(.9,.35)+ink),z=texture(laceMap,st*vec2(5.2,1.1)+tv.y+ink);
 if(kind<.5){
   // Oiled teak: long grain, a few darker veins, rounded edges worn pale.
   vec2 q=tv.y>2.?vec2(length(st)*1.0,0.):st;float ring=tv.y>2.?tv.w*75.+k.x*2.:q.x*38.+z.z*5.+k.z*7.;float g=.5+.5*sin(ring),f=texture(laceMap,vec2(q.x*11.,q.y*.8)+ink+tv.y).w;
   c=mix(vec3(.30,.135,.052),vec3(.55,.30,.135),.55*g+.45*f)*(.82+.36*k.w);c*=1.-.30*smoothstep(.5,.8,texture(laceMap,vec2(q.x*17.,q.y*.55)+ink*3.).w)*fine;if(tv.y>2.)c=mix(c*1.25,vec3(.10,.055,.03),smoothstep(.17,.205,tv.w));shine=.35;power=46.;
 }else if(kind<1.5){
   // Striped canvas with a woven face, seams at the edges, light that shines through.
   float w=seed*4.999,v=floor(w);vec3 a=v<1.?vec3(.62,.085,.055):v<2.?vec3(.030,.17,.33):v<3.?vec3(.74,.36,.050):v<4.?vec3(.035,.26,.21):vec3(.42,.12,.23),b=vec3(.80,.745,.62);
   float s=abs(st.x)*10.2,e=fwidth(s)+.02,band=smoothstep(.5-e,.5+e,abs(fract(s*.5+.25)-.5)*2.),thread=smoothstep(.34-e,.34,abs(fract(s*.5+.25)-.5)*2.)*smoothstep(.42+e,.42,abs(fract(s*.5+.25)-.5)*2.);
   c=tv.y>.5?mix(b,a,.12):mix(a,b,band);c=mix(c,tv.y>.5?c:b,thread*.9);
   vec2 t=st*620.;float weave=(sin(t.x)*sin(t.y))*smoothstep(1.6,.35,fwidth(t.x)+fwidth(t.y));c*=1.+.16*weave;c*=.86+.22*k.w+.10*(z.w-.5);
   float hem=smoothstep(.055,.045,tv.w)*step(tv.y,.5);c*=1.-.16*hem;c*=1.-.35*smoothstep(.006,.0,abs(tv.w-.052))*step(tv.y,.5);
   N=normalize(N+vec3(z.z-.5,0.,k.z-.5)*.16);thin=tv.y>.5?0.:.42;shine=.03;power=9.;occ=mix(1.,.72,sin(3.14*clamp(tv.z,0.,1.))*step(tv.y,.5));
 }else if(kind<2.5){
   vec4 a=texture(laceMap,st*1.9+tv.y),b=texture(laceMap,(st+tv.z)*5.7);c=mix(vec3(.20,.185,.17),vec3(.47,.42,.36),.6*a.z+.5*(b.w-.2))*(.75+.5*tv.w);
   // Soot on the side of the fire.
   vec2 d=wp.xz-hearth.xz;float near_=smoothstep(.74,.60,length(d));c*=1.-.72*near_*smoothstep(-.2,.6,b.z+a.w-.4);N=normalize(N+(b.zwx-.5)*.35);occ=smoothstep(-.03,.10,tv.z)*.7+.3;
 }else if(kind<3.5){
   // Rough bark, burnt to charcoal where the fire has been, with a net of glowing cracks.
   vec4 a=texture(laceMap,st*vec2(3.1,.9)+tv.y*3.),b=texture(laceMap,st*vec2(9.,3.1)+tv.y);float h=.6*a.w+.4*b.w;c=mix(vec3(.060,.040,.028),vec3(.30,.205,.135),h)*(.7+.6*a.z);
   vec3 d=wp-vec3(hearth.x,hearth.y-.55,hearth.z);float heat=seed>.9?exp(-dot(d.xz,d.xz)*9.)*smoothstep(-.1,.35,d.y):0.,burnt=smoothstep(.05,.34,heat+.25*(h-.5));
   // Charcoal splits along the grain into small blocks; heat sits in the cracks and wanders under a film of ash.
   vec2 q=st*vec2(30.,11.)+b.zw*.35,i=floor(q),f=q-i,own=i;float m=9.,m2=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o_=vec2(x,y),r=o_+vec2(bits(i+o_),bits(i+o_+7.))-f;float l=dot(r,r);if(l<m){m2=m;m=l;own=i+o_;}else m2=min(m2,l);}
   float split=sqrt(m2)-sqrt(m),crack=smoothstep(.16,.02,split),wave=.5+.5*sin(time*.9+a.x*11.+tv.y*30.)*sin(time*.53+a.w*9.),spot_=smoothstep(.34,.80,a.z*.62+b.w*.30+.26*wave+.22*(bits(own+3.)-.5)),t_=spot_*(.42+.62*crack);
   float film=smoothstep(.55,.85,a.x+.35*b.y)*(1.-crack);c=mix(c,vec3(.013,.012,.011)*(1.+1.2*b.z)+vec3(.13,.125,.12)*film,burnt);N=normalize(N+(b.zwx-.5)*.5+vec3(crack*.4,-crack*.2,0.));
   lit=mix(vec3(1.,.045,.002),vec3(1.,.30,.028),smoothstep(.35,1.,t_))*t_*t_*(1.-.75*film)*burnt*smoothstep(.10,.70,heat)*blaze*1.15;shine=.02;
 }else if(kind<4.5){
   vec4 a=texture(laceMap,st*1.7),b=texture(laceMap,st*5.3+a.zw*.2);float q=tv.z;c=mix(vec3(.035,.032,.031),vec3(.34,.32,.30),smoothstep(.35,.75,a.z+.3*(b.w-.5)+.2*q));
   vec2 g=st*17.+b.xy*.4,i=floor(g),f=g-i,own=i;float m=9.,m2=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o_=vec2(x,y),r=o_+vec2(bits(i+o_),bits(i+o_+7.))-f;float l=dot(r,r);if(l<m){m2=m;m=l;own=i+o_;}else m2=min(m2,l);}
   // Lumps of coal: some glow through, some wear ash, the heat shows between them.
   float gap=1.-smoothstep(.0,.30,sqrt(m2)-sqrt(m)),live=smoothstep(1.,.30,q+.5*(a.w-.5)),own_=bits(own+5.),t_=live*(.25+.55*own_+.55*gap*b.z+.18*sin(time*(.7+own_)+own_*40.)-.25*smoothstep(.5,.8,b.w));t_=max(0.,t_);
   lit=mix(vec3(1.,.05,.002),vec3(1.,.36,.045),smoothstep(.25,1.,t_))*t_*t_*2.6*blaze;c*=.6+.5*own_;occ=.5;N=normalize(N+vec3(f.x-.5,0.,f.y-.5)*.8);
 }else if(kind<5.5){float up_=clamp((tv.z-.03)/.13,0.,1.);lit=vec3(1.,.50,.16)*(.35+2.4*exp(-pow((up_-.55)/.30,2.))*pow(max(0.,dot(N,V)),1.5))*(.92+.08*sin(time*9.+3.*sin(time*2.3)))*.8;c=vec3(.04);shine=1.;power=180.;}
 else if(kind<6.5){float f=texture(laceMap,st*vec2(12.,1.5)).w;c=mix(vec3(.085,.045,.022),vec3(.26,.155,.08),f*k.w*1.7);N=normalize(N+vec3(f-.5)*.4);}
 else if(kind<7.5){c=vec3(.50,.30,.10);shine=2.2;power=60.;}
 else if(kind<8.5)c=vec3(.82,.79,.72);else c=vec3(.80,.10,.12);
 float open=openAt(wp+N*.02,.0009);vec3 sky_=around(N,sun*vec3(.17,.13,.08)+fireOn(wp,vec3(0.,1.,0.))*vec3(.16,.12,.07));
 vec3 F=kind>2.5&&kind<4.5&&seed>.9?vec3(0.):fireOn(wp,N);
 vec3 r=c*(sun*max(0.,dot(N,lamp))*open+sky_*occ+F);
 // Cloth lets a part of the light through.
 r+=c*c*thin*(sun*max(0.,-dot(N,lamp))*openAt(wp-N*.05,.0009)+fireOn(wp-N*.06,-N)*1.2);
 vec3 H=normalize(V+lamp),f=normalize(hearth.xyz-wp),G=normalize(V+f);
 r+=(sun*pow(max(0.,dot(N,H)),power)*open+F*pow(max(0.,dot(N,G)),power)*2.+low*.25*pow(1.-max(0.,dot(N,V)),4.))*shine*(kind>6.5&&kind<7.5?c*2.:vec3(1.));
 done(r+lit,1.);
}`
// A little smoke above it, lit from below.
const smokeVS=`
uniform mat4 viewProjection;uniform vec3 eye;uniform vec4 hearth;uniform vec2 breeze;out vec3 at;
void main(){vec2 q=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:0.);
 vec3 b=vec3(hearth.x,hearth.y-.2,hearth.z),v=eye-b;v.y=0.;v=normalize(v);vec3 s=vec3(v.z,0.,-v.x);float y=q.y*5.;vec3 p=b+s*q.x*(.55+.42*y)+vec3(breeze.x*.10*y*y,y,breeze.y*.10*y*y);at=vec3(q.x,y,dot(s.xz,breeze));gl_Position=viewProjection*vec4(p,1.);}`
const smokeFS=`
in vec3 at;out vec4 o;uniform float time,blaze;uniform highp sampler3D matter;
void main(){float y=at.y,x=at.x*(.55+.42*y);vec3 p=vec3(x*.26,y*.17-time*.15,time*.017);float a=texture(matter,p).r;p.xy+=(a-.5)*.30;float b=texture(matter,p*2.3+.37).r,c=texture(matter,p*3.7+.11).r;
 float s=smoothstep(.36,.95,.62*a+.30*b+.08*c+.10*(1.-abs(at.x)))*smoothstep(1.,.35,abs(at.x))*smoothstep(.35,1.5,y)*smoothstep(5.,2.4,y);
 o=vec4(vec3(1.,.42,.13)*.17*blaze*exp(-y*.85)*s+vec3(.010,.012,.016)*s,s*.16);}`
// Sparks: born in the embers, carried up and around by the hot air, each a short streak that cools.
const sparkVS=`
uniform mat4 viewProjection;uniform vec3 eye;uniform vec4 hearth;uniform float time,blaze,thick;uniform vec2 breeze;out vec2 st;out vec3 tone;
float h(float n){return fract(sin(n*91.345)*47453.5453);}
vec3 way(float a,float id){float r=h(id+3.)*.26*(1.-.5*min(1.,a)),v=.75+1.5*h(id+5.),k=h(id+7.)*6.28;float y=.15+v*a+.10*sin(a*3.+k);
 return vec3(r*cos(k)+breeze.x*.10*y*y+(.05+.16*y)*sin(a*(1.7+2.*h(id+11.))+k)*(.4+h(id+13.)),y,r*sin(k)+breeze.y*.10*y*y+(.05+.16*y)*cos(a*(1.4+2.*h(id+17.))+k*2.)*(.4+h(id+19.)));}
void main(){
 float i=float(gl_InstanceID),span=1.3+2.9*h(i+1.),u=time/span+h(i+2.),n=floor(u),a=fract(u),id=i+mod(n,97.)*131.;
 // They come in bursts, when a log shifts.
 float burst=smoothstep(.35,.9,.5+.5*sin((time-a*span)*.83+1.3*sin((time-a*span)*.31))),on=step(h(id+23.),.35+.65*burst)*blaze;
 vec3 b=vec3(hearth.x,hearth.y-.55,hearth.z),p=b+way(a*span,id),q=b+way(max(0.,a*span-.030),id);vec4 P=viewProjection*vec4(p,1.),Q=viewProjection*vec4(q,1.);
 vec2 s=P.xy/P.w-Q.xy/Q.w;float l=length(s);s=l>1e-5?s/l:vec2(0.,1.);vec2 c=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:-1.);
 float size=max(thick,(.0035+.004*h(id+29.))/P.w);vec4 at=c.y>0.?P:Q;at.xy+=(vec2(-s.y,s.x)*c.x+s*c.y)*size*at.w;gl_Position=on>.01?at:vec4(2.,2.,2.,1.);st=c;
 float cool=a;tone=mix(vec3(1.,.55,.16),vec3(1.,.13,.015),cool)*pow(1.-cool,1.3)*smoothstep(0.,.05,a)*(.6+.4*sin(time*23.+id))*min(1.,(.006/P.w)/size)*3.;
}`
const sparkFS=`in vec2 st;in vec3 tone;out vec4 o;void main(){float d=length(st);o=vec4(tone*exp(-d*d*2.6)*smoothstep(1.,.7,d),0.);}`
const castVS=`layout(location=0) in vec4 a0;layout(location=3) in vec4 i0;layout(location=4) in vec4 i1;uniform mat4 viewProjection;
void main(){float c=cos(i1.x),s=sin(i1.x);vec3 p=a0.xyz;p.xz=vec2(p.x*c-p.z*s,p.x*s+p.z*c);gl_Position=viewProjection*vec4(i0.xyz+p*i0.w,1.);}`
type Batch={vao:WebGLVertexArrayObject,count:number,type:number,fill:(v:Float32Array)=>void,n:number}
export function camp(g:Graphics,batch:(d:Float32Array,s:number[],i:Uint32Array,n:number)=>Batch,model:string,seen:string,eco:boolean){
 const {gl}=g,P={stuff:g.program(campVS(model),campFS(seen)),cast:g.program(castVS,'void main(){}'),smoke:g.program(smokeVS,smokeFS),spark:g.program(sparkVS,sparkFS)},fire=blaze(g,eco)
 const S=eco?512:1024,map=g.texture(gl.TEXTURE_2D,gl.DEPTH_COMPONENT24,S,S);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
 const frame=g.frame([],map),view=new Float32Array(16),seats=new Float32Array(28),at=[0,-99,0,0],spots:number[][]=[]
 let parts:Batch[]=[],key=''
 return {programs:[...Object.values(P),...fire.programs],spots,values:{hearth:at,hearthMap:map,hearthView:view,seats} as Record<string,any>,
  *build(){for(const [o,n] of [[chair,5],[()=>stump(0),1],[()=>stump(1),1],[pyre,1]] as [()=>Out,number][]){const {v,ix}=o();parts.push(batch(new Float32Array(v),[4,4,4],new Uint32Array(ix),n));yield}},
  // Put everything on the sand. floor gives its height. strength: how large the fire is.
  set(floor:(x:number,z:number)=>number,strength:number,time:number){
   const X=0,Z=-4.97,k=[floor(0,0),strength>0].join();if(k!==key){key=k
    spots.length=0;const rows:number[][]=[[],[],[],[]]
    SEATS.forEach(([x,z],i)=>{const y=floor(X+x,Z+z),yaw=Math.atan2(x,9.2+z);spots.push([X+x,y,Z+z,yaw]);rows[0].push(X+x,y-.02,Z+z,1,-yaw,[.45,.02,.25,.66,.85][i],0,0);seats.set([X+x,Z+z+.08,2.6,.62],4*i)})
    STUMPS.forEach(([x,z],i)=>{const y=floor(X+x,Z+z);rows[1+i].push(X+x,y,Z+z,1,i*2,.31+.4*i,0,0);seats.set([X+x,Z+z,14,.6],4*(5+i))})
    const y=floor(X+FIRE[0],Z+FIRE[1]);rows[3].push(X+FIRE[0],y,Z+FIRE[1],1,0,.95,0,0);at[0]=X+FIRE[0];at[1]=y+.62;at[2]=Z+FIRE[1]
    parts.forEach((b,i)=>b.fill(new Float32Array(rows[i])))}
   // A fire never burns evenly.
   const f=.84+.09*sin(time*7.3+2*sin(time*2.9))+.06*sin(time*13.1+1.7*sin(time*5.3))+.05*sin(time*3.1);at[3]=strength*f*2.8
   const a=time*6.1,lx=at[0]+.045*sin(a)+.03*sin(a*2.3),ly=at[1]+.05*sin(a*1.4+1),lz=at[2]+.04*cos(a*1.2)
   // Seen from the fire, looking up the beach.
   const F=1/Math.tan(1.27),n=.25,m=14,M=[-F,0,0,0, 0,F,0,0, 0,0,(m+n)/(m-n),1, F*lx,-F*ly,0,0];M[14]=-lz*(m+n)/(m-n)-2*m*n/(m-n);M[15]=-lz;view.set(M)
  },
  cast(m:ArrayLike<number>,only=9){P.cast.use({viewProjection:m});parts.slice(0,only).forEach(b=>{gl.bindVertexArray(b.vao);gl.drawElementsInstanced(gl.TRIANGLES,b.count,b.type,0,b.n)})},
  // The shadows that the fire throws. others draws whoever sits there.
  shade(others:(m:Float32Array)=>void){
   gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.viewport(0,0,S,S);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);if(at[3]<.01)return
   gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);others(view);this.cast(view,3);gl.disable(gl.POLYGON_OFFSET_FILL)
  },
  draw(v:Record<string,any>){P.stuff.use({...v,...this.values,blaze:at[3]/2.6});for(const b of parts){gl.bindVertexArray(b.vao);gl.drawElementsInstanced(gl.TRIANGLES,b.count,b.type,0,b.n)}},
  // Let the gas flow on; nobody needs that while the fire is out of sight.
  burn(dt:number,wind:number[],seen:boolean){if(at[3]<.01)fire.out();else if(seen)fire.run(dt,at[3]/2.6,wind)},
  flames(v:Record<string,any>,height:number){
   if(at[3]<.01)return
   gl.bindVertexArray(g.empty);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false)
   const u={...v,...this.values,blaze:at[3]/2.6};P.smoke.use(u);gl.drawArrays(gl.TRIANGLES,0,6);fire.draw(u);P.spark.use({...u,thick:1.1/height});gl.drawArraysInstanced(gl.TRIANGLES,0,6,eco?70:150)
   gl.depthMask(true);gl.disable(gl.BLEND)
  }}
}
export type Camp=ReturnType<typeof camp>
