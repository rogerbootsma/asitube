// What a rain drop does to the sea. Nothing is simulated or stored: every splash follows
// from the place, the time and a few random numbers, the same ones that make its ring.
//   1. The drop punches a hole. Water is thrown up around it as a thin, torn crown.
//   2. The rim of the crown breaks into droplets that fly in a curve and fall back.
//   3. The hole closes and shoots a jet up from the middle, with a bead that may let go.
// Splash and sea are one body: swell() in water.ts bends the sea around the foot, and the
// crown and jet leave the surface in that same curve, flat at first, with the same mirror
// image, the same colour from below and the same light. Further away one small picture per
// splash will do.
import {common,optics,drip} from './water'
import {hulls} from './local'
import {lookup} from './sky'
// The two larger cell sizes of drops() in water.ts get splashes: [cell in metres, offset, size of the splash].
export const LAYERS=[[.34,0,1],[.21,17.3,.66]],NEAR=24,FAR=64 // cells across
// Crown: points around, rows up the outside and down the inside. Jet: around, up. Then the beads.
const M=24,UP=5,ROWS=UP*2,JA=10,JU=10,DROPS=16
const J0=(M+1)*(ROWS+1),B0=J0+(JA+1)*(JU+1)
export function splashIndex(){
 const i:number[]=[],sheet=(o:number,a:number,u:number)=>{for(let r=0;r<u;r++)for(let s=0;s<a;s++){const p=o+r*(a+1)+s,q=p+a+1;i.push(p,p+1,q,q,p+1,q+1)}}
 sheet(0,M,ROWS);sheet(J0,JA,JU)
 for(let d=0;d<=DROPS;d++){const b=B0+d*4;i.push(b,b+1,b+2,b+2,b+1,b+3)}
 return new Uint16Array(i)
}
export const splashVS=common+hulls+optics+drip+`
uniform mat4 viewProjection;uniform sampler2DArray shape,slope;uniform sampler2D localMap;uniform vec4 blow;uniform float time,rain,windSpeed;uniform int far;uniform vec3 cell;
out vec3 pos,nor,aux;out vec2 turn;flat out vec3 kind;out float fade;
const vec2 Q[6]=vec2[6](vec2(-1.,-1.),vec2(1.,-1.),vec2(1.,1.),vec2(-1.,-1.),vec2(1.,1.),vec2(-1.,1.));
// Height of the sea at a place, and how it slopes there.
float level(vec2 p,out vec2 g){
 vec3 s=vec3(0.);vec2 q=p;
 for(int i=0;i<3;i++){s=textureLod(shape,AT(q,0),0.).xyz+textureLod(shape,AT(q,1),0.).xyz;q=p-s.xz;}
 vec2 u=(p-WIN.xy)/WIN.z+.5,e=abs(u-.5);vec4 l=max(e.x,e.y)<.42?textureLod(localMap,u,0.):vec4(0.);
 g=textureLod(slope,AT(q,0),0.).xy+textureLod(slope,AT(q,1),0.).xy*.9+l.yz;g/=1.+.35*length(g);
 return s.y+textureLod(shape,AT(q,2),0.).y+l.x;
}
void put(vec3 q,float foot){
 pos=q;gl_Position=viewProjection*vec4(q,1.);
 // The foot lies in the surface itself: draw it just in front of it.
 vec4 c=viewProjection*vec4(q+normalize(eye-q)*(.006+.05*foot),1.);gl_Position.z=c.z/c.w*gl_Position.w;
}
void main(){
 gl_Position=vec4(2.,2.,2.,1.);pos=nor=aux=vec3(0.);turn=vec2(0.);kind=vec3(0.);fade=0.;
 int W=far>0?${FAR}:${NEAR};
 vec2 t=floor(eye.xz/cell.x+cell.y)+vec2(gl_InstanceID%W-W/2,gl_InstanceID/W-W/2);
 // The same clock and place as in drops() for the water.
 float ph=hash(t+3.7),pace=1.15+.5*ph,k=time*pace+ph*9.,n=floor(k),T=fract(k)/pace;
 float c0=hash(t+n*8.3),end=fract(k);bool bubble=c0>BUBBLE;
 if((T>.52&&(!bubble||far>0||end>.93))||hash(t+n*3.1)>rain*1.1)return;
 vec4 way=dropWay(c0);
 vec2 h=hash2(t+n*7.13),p=(t+.2+.6*h-cell.y)*cell.x;
 float r=length(p-eye.xz),edge=float(${NEAR})*.5*cell.x-cell.x;
 if(far>0?(r<edge||r>float(${FAR/2})*cell.x):r>=edge)return;
 float a=hash(t+n*5.71),b=hash(t+n*2.37),S=dropSize(a,rain,cell.z),big=clamp((S-.01)/.05,0.,1.);
 if(S<.009)return;
 vec2 g;float y=level(p,g);bool skin=false;
 for(int j=0;j<5;j++)if(raft[j].w>.5){float R;float u=hull(j,p,R);if(R<.98){
   // On a float the drop bursts on the vinyl: droplets only.
   float q=(R-.68)/.25;if(abs(q)>.9)return;
   skin=true;y=raft[j].y-dot(lean[j].xz,p-raft[j].xz)/lean[j].y+.05+.25*sqrt(1.-q*q);S*=.62;}}
 vec3 at=vec3(p.x,y,p.y),toEye=normalize(eye-at);vec3 side=normalize(vec3(toEye.z,0.,-toEye.x)),up=normalize(cross(toEye,side));
 vec2 tilt=(hash2(vec2(b*31.,a*17.))-.5)*way.z;
 vec3 wind=vec3(blow.x,0.,blow.y)*min(1.,windSpeed*.045);
 fade=smoothstep(.45,.9,r);
 if(far>0){
   vec2 c=Q[gl_VertexID];aux=vec3(c.x,c.y*.5+.5,0.);S*=.8+.2*way.y;kind=vec3(3.,a*91.+b,T);fade*=1.-smoothstep(float(${FAR/2})*cell.x*.6,float(${FAR/2})*cell.x,r);
   float tall=max(T<.17?sin(3.1416*pow(T/.17,.62))*way.x:0.,b>.58&&way.w>.05&&T>.11?1.5*max(0.,1.-(T-.27)*(T-.27)*39.):0.);if(skin||tall<.05)return;
   pos=at+side*c.x*S*2.1+vec3(0.,1.,0.)*(aux.y*S*2.3*tall-.004)+wind*aux.y*S;gl_Position=viewProjection*vec4(pos,1.);return;
 }
 int v=gl_VertexID;
 if(v<${J0}){
   // Crown: a ring that widens like the root of time, rises fast, sinks slower, and leans with the wind.
   float x=T/crownLife(S);if(skin||x>1.)return;
   int s=v%${M+1},row=v/${M+1};bool inner=row>${UP};
   float u=float(inner?${ROWS}-row:row)/${UP}.,id=mod(float(s),${M}.);
   float ang=(id+.7*hash(vec2(id,a*57.)))*6.2831853/${M}.,rag=hash(vec2(id*3.1,b*83.));
   // Every other point is a finger that shoots ahead, the ones between lag behind and tear first.
   // Some crowns have half as many, broader ones.
   float broad=fract(c0*53.1)<.45?2.:1.,phase=1.-abs(1.-mod(id/broad,2.)),finger=mix(1.,.35,phase);
   vec3 out_=vec3(cos(ang),0.,sin(ang));
   float R=crownRing(S,x,way),H=way.x*S*2.1*sin(3.1416*pow(x,.55))*(.44+.52*rag*rag*finger+.20*finger)*max(.10,1.+1.3*dot(out_.xz,tilt)+.4*dot(out_,wind));
   // The profile leaves the sea flat, bends up into the wall, and turns over at the rim.
   float f=1.-u,flare=R*(.10+(.35+.7*rag*finger)*x),skirt=inner?-min(.55*R,.7*S):.95*S,thin=S*.035*(1.-u*.6);
   float away=R+skirt*f*f*f*f+flare*u*u+(inner?-thin:thin),dr=-4.*skirt*f*f*f+2.*flare*u,dz=1.6*H*pow(u,.6);
   vec3 o=out_*away;o.y=H*pow(u,1.6)+dot(g,o.xz)+wind.y;o+=wind*S*u*u*x;
   nor=(inner?-1.:1.)*(out_*dz-vec3(0.,dr,0.));nor=normalize(nor)-vec3(g.x,0.,g.y)*f;
   aux=vec3(float(s)/broad+2.*floor(a*31.),u,pow(u,1.6));turn=out_.xz*(inner?-1.:1.);kind=vec3(0.,x,b);put(at+o,f);return;
 }
 v-=${J0};
 vec2 jump=jetTime(S,T,b,way);float x=jump.x,jet=S*(2.+2.6*b)*way.w;
 vec3 bend=vec3(hash(vec2(a,1.))-.5,0.,hash(vec2(a,2.))-.5)*S*(1.2+2.*fract(c0*71.))+wind*S-vec3(tilt.x,0.,tilt.y)*S;
 if(v<${B0-J0}){
   int s=v%${JA+1},row=v/${JA+1};float ang=float(s)*6.2831853/${JA}.;vec3 out_=vec3(cos(ang),0.,sin(ang));
   if(bubble&&!skin&&T>.10){
     // A thin dome of water on a pocket of air. It drifts, trembles, and is gone at once.
     float R=S*(.55+.75*fract(c0*17.9))*smoothstep(.10,.16,T)*(1.+.02*sin(T*40.+a*9.)),q=float(row)/${JU}.*1.5708;
     vec3 o=out_*R*cos(q);o.y=R*.86*sin(q)-R*.06+dot(g,o.xz);o.xz+=blow.xy*(T-.1)*.03*windSpeed*.2;
     nor=vec3(out_.x*cos(q),sin(q)*1.1,out_.z*cos(q));aux=vec3(0.,1.,sin(q));turn=out_.xz;kind=vec3(4.,end,b);put(at+o,.3*cos(q));return;
   }
   if(skin||jump.y<.5||x<0.||x>1.)return;
   float u=min(1.,float(row)/${JU-3}.),top=max(0.,float(row-${JU-3}))*.5236,f=1.-u,H=jet*4.*x*(1.-x);
   // A wide foot that lies in the sea, a neck, a thicker head, and a round top.
   float neck=S*(.062+.10*smoothstep(.55,1.,u)+.034*sin(u*9.*max(1.,way.w)+a*20.+T*26.)*u)*(1.-.35*x)/sqrt(max(1.,way.w)),h_=min(H*.45,neck),w=1.1*S*min(1.,H/(S*1.2));
   float away=w*f*f*f*f+neck*cos(top),dr=-4.*w*f*f*f,dz=1.7*(H-h_)*pow(u,.7);
   vec3 o=out_*away;o.y=(H-h_)*pow(u,1.7)+h_*sin(top)+dot(g,o.xz)*f;o+=bend*u*u;o.xz+=vec2(sin(u*7.+a*31.+T*19.),cos(u*5.6+b*29.-T*23.))*S*.13*u*max(1.,way.w);
   nor=top>0.?out_*cos(top)+vec3(0.,sin(top),0.):normalize(out_*dz-vec3(0.,dr,0.)+vec3(0.,1e-5,0.))-vec3(g.x,0.,g.y)*f*f;aux=vec3(0.,u,pow(u,1.7));turn=out_.xz;kind=vec3(1.,x,b);put(at+o,f);return;
 }
 v-=${B0-J0};
 int i=v/4;vec2 c=vec2(v%2,(v%4)/2)*2.-1.;float f=float(i);vec3 q;float size;
 if(i==${DROPS}){
   // The bead on the jet. When it lets go it keeps rising a little longer.
   if(skin||jump.y<.5||x<.08||x>1.15)return;
   float H=jet*(1.12+.25*a)*4.*x*(1.15-x)/1.15;if(H<0.)return;
   q=at+vec3(0.,H,0.)+bend;size=S*(.15+.10*b);
 }else{
   vec3 z=vec3(hash2(vec2(f*7.3,a*61.)),hash(vec2(f*3.9,b*47.)));
   if(i<3&&way.w>1.05&&jump.y>.5&&!skin){
     // A tall jet comes apart into a string of beads.
     float e=x*(1.-.05*f),H=jet*(1.32+.26*f)*4.*e*(1.2-e)/1.2;if(x<.22+.08*f||H<0.||x>1.15)return;
     size=S*(.13-.028*f)*(.8+.5*z.y);q=at+vec3(0.,H,0.)+bend*(1.1+.2*f);
   }else{
   if(z.x>(.60+.40*big)*(way.x<.6&&way.y<1.?.45:1.))return;
   float ang=(f+z.y)*6.2831853/${DROPS}.,born=skin?0.:.018+.05*z.z,x=T-born;if(x<0.)return;
   vec3 out_=vec3(cos(ang),0.,sin(ang));float V=sqrt(S*20.);
   vec3 speed=(out_*(.30+.65*z.z)*way.y*(1.+way.z*.2)+vec3(tilt.x,0.,tilt.y)*.55)*V*(skin?1.5:1.)+vec3(0.,V*(.50+1.25*z.x*z.x+.35*z.y)*mix(.62,1.,min(1.,way.x)),0.)+wind*V*.8;
   q=at+out_*S*way.y*(skin?.1:.7)+vec3(0.,skin?0.:S*.9*way.x,0.)+speed*x-vec3(0.,4.905*x*x,0.);if(q.y<y-.004)return;
   size=S*(.050+.11*z.y*z.y);}
 }
 // Never thinner than a pixel or so: smaller ones get fainter instead.
 float least=.0011*r,thin=min(1.,size/least);size=max(size,least);fade*=thin;
 aux=vec3(c,0.);kind=vec3(2.,a+f,b);pos=q+side*c.x*size+up*c.y*size;gl_Position=viewProjection*vec4(pos,1.);
}`
export const splashFS=common+lookup+optics+`
in vec3 pos,nor,aux;in vec2 turn;flat in vec3 kind;in float fade;out vec4 o;uniform float flash;uniform sampler2D laceMap,mirrorMap;uniform sampler2DArray slope;uniform vec2 screen;
void main(){
 vec3 V=eye-pos;float dist=length(V);V/=dist;vec3 N=nor;float cover=1.,thick=1.,lens=0.,gleam=0.,level=0.,w=clamp(aux.z,0.,1.),u=clamp(aux.y,0.,1.);
 if(kind.x<1.5||kind.x>3.5){
   if(dot(N,V)<-.05&&u>.25)discard; // the far side of the same skin
   // The smallest ripples run on over the foot.
   vec2 s=texture(slope,AT(pos.xz,2)).xy*.8*(1.-u);N=normalize(N)-vec3(s.x,0.,s.y);
 }
 if(kind.x<.5){
   // Thin water: a sheet that you look through, thicker along the fingers and at the rim.
   // Between two fingers the edge hangs in a curve instead of a straight line.
   float m=mod(aux.x,2.),reach=1.-abs(1.-m),edge=(.52+.48*exp(-reach*3.4))/(1.-.47*reach),y=w/max(.2,edge),x=kind.y;
   float web=texture(laceMap,vec2(aux.x*.071,w*.11+x*.05)).y,hole=smoothstep(.30+.55*x,.12+.42*x,web*.9+.25*(y-.5)*x)*smoothstep(.2,.5,u);
   float rim=smoothstep(.66,.98,y),rib=exp(-reach*3.);
   vec3 along=vec3(-turn.y,0.,turn.x);
   N+=along*(m<1.?1.:-1.)*sin(3.1416*min(1.,reach*1.6))*.55*smoothstep(.15,.7,u);
   N=normalize(mix(normalize(N),normalize(vec3(turn.x*.4,1.,turn.y*.4)),rim*.55));
   thick=mix(1.,.20+.45*rib*sqrt(w)+.62*rim,smoothstep(.10,.60,u));lens=smoothstep(.15,.7,u)*.55;gleam=rim*.75+.30*rib*w+.10*w;
   cover=smoothstep(0.,.30,u)*(1.-.92*hole)*(1.-x*x*x)*(1.-smoothstep(.95,1.06,y));
 }else if(kind.x<1.5){
   N=normalize(N);thick=mix(1.,.62,smoothstep(.1,.5,u));lens=smoothstep(.10,.6,u);cover=smoothstep(0.,.42,u);
   // Seen from the side a column bends light sideways only, except in its round head.
   float lat=dot(N,normalize(vec3(V.z,0.,-V.x)));level=.62-.5*smoothstep(.3,.9,N.y);
   gleam=w*(.62*smoothstep(.30,.04,abs(lat+.52))+.24*smoothstep(.16,.02,abs(lat-.72))+.12);
 }else if(kind.x<2.5){
   float r=dot(aux.xy,aux.xy);if(r>1.)discard;
   vec3 side=normalize(vec3(V.z,0.,-V.x));N=normalize(side*aux.x+cross(V,side)*aux.y+V*sqrt(1.-r));lens=1.;w=1.;cover=smoothstep(1.,.80,r);thick=.85;
 }else if(kind.x>3.5){
   // A bubble: hardly there from the front, a bright ring at the edge, a dark seam at the foot.
   N=normalize(N);float side=1.-abs(dot(N,V));thick=.03+.10*side*side*side;cover=smoothstep(0.,.12,w);gleam=.7*smoothstep(.62,1.,side);w=.5;
 }else{
   // Far away: a jagged little fan that turns into a jet.
   float T=kind.z,x=aux.x,y=aux.y;
   float q=(x+1.)*4.5+kind.y,i=floor(q),f=fract(q)-.5,n=mix(hash(vec2(i,kind.y)),1.,.15);
   float top=(.25+.75*n)*(1.-.55*x*x),fan=T<.17?smoothstep(.0,.35,top*(1.-1.5*f*f)-y)*smoothstep(1.,.6,abs(x)-.25*y+.2)*(.45+.55*smoothstep(.1,.75,abs(x)+y)):0.;
   vec2 g=vec2(f,(y-top-.08)*4.);if(T<.17)fan=max(fan,smoothstep(.30,.12,length(g))*step(.35,n));
   float jet=T>.11?smoothstep(.09+.30*exp(-y*7.),.02,abs(x+.12*y*(n-.5)))*smoothstep(1.,.85,y):0.;
   vec3 tone=domeSoft(normalize(vec3(-V.x,.10,-V.z)),.10).rgb*.42+domeSoft(vec3(0.,1.,0.),.9).rgb*.40;
   float a=max(fan*(.34+.40*smoothstep(.45,1.,y/max(.1,top))),jet*(.40+.3*smoothstep(.0,.08,x)))*fade*smoothstep(0.,.22,y);if(a<.01)discard;
   o=vec4((mix(tint*zenith*6.,tone,.6+.4*y)+flash*.3)*a,a);return;
 }
 // From here on the same light as on the sea.
 float nv=clamp(dot(N,V),0.,1.),F=(kind.x>3.5?.07:.03)+.93*pow(1.-nv,mix(5.,3.6,w));
 vec3 R=reflect(-V,N),across=N-V*dot(N,V);float under=smoothstep(0.,-.32,R.y);R.y=abs(R.y)+.004;
 vec3 mirror=(domeSoft(normalize(R),.03+.05*w).rgb+flash*vec3(.55,.62,.85)*.3)*mix(1.,.38,under);
 vec2 uv=gl_FragCoord.xy/screen,face=V.xz/max(1e-4,length(V.xz)),sd=vec2(-face.y,face.x);
 vec4 twin=textureLod(mirrorMap,uv+vec2(-dot(N.xz,sd),-abs(dot(N.xz,face))*.55-dot(N.xz,face)*.6)*.62/(1.+dist*.13)*vec2(screen.y/screen.x,1.),1.);
 mirror=mix(mirror,mirror*(1.-twin.a)+twin.rgb,1.-.75*w);
 vec3 day=lampColor*max(0.,lamp.y)*.318+zenith*3.+flash*.12,body=tint*day*3.*(.80+.26*dot(N,normalize(vec3(-V.x*.3,1.,-V.z*.3))));
 body+=pow(tint,vec3(.62))*vec3(.55,1.15,.95)*(lampColor*.05+zenith*.5)*w;
 // Round water is a lens: it shows what lies behind it upside down.
 across.y*=1.-level;vec3 D=normalize(-V-across*1.7),behind=mix(body*.8,domeSoft(vec3(D.x,abs(D.y)+.01,D.z),.05).rgb*.92,smoothstep(-.30,.36,D.y));
 vec3 below=mix(body,behind,lens);
 // Thin edges gather light from the whole sky.
 if(gleam>0.)below+=domeSoft(vec3(-V.x,.45,-V.z),.5).rgb*gleam*1.25;
 vec3 Hh=normalize(V+lamp);float spec=pow(max(0.,dot(N,Hh)),260.)*step(0.,dot(N,lamp))*smoothstep(.2,.6,w);vec3 glint=lampColor*spec*2.2;glint*=9./(9.+max(glint.r,max(glint.g,glint.b)));
 float c=cover*fade,a=c*(F+(1.-F)*thick);if(c<.004)discard;
 o=vec4(min((mirror*F+below*(1.-F)*thick+glint)*c,vec3(40.)),a);
}`
