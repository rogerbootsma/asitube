import * as THREE from 'three'
import { lightGLSL } from '../classic/light'
import { MOVES } from './cast'

// ---------------------------------------------------------------------------
// One material for the whole audience. The graphics card does the acting: it
// reads a small table of poses, so sixty faces cost the processor next to
// nothing. The light is the cinema's own (classic/light.ts), film included.
// ---------------------------------------------------------------------------
export const POSE = 48 // texels per guest in the table of poses
export const RIG = 256 // texels per character in the table of rigs
// The measures of an arm, as in cast-tools/arms.py
export const WRIST = 0.44, KNUCKLE = 0.066, FINGER = 0.14
export const vertex = `precision highp float;precision highp int;precision highp sampler2D;precision highp isampler2D;
in vec4 position,surface,weight,joint;in uint list;
uniform mat4 viewMatrix,projectionMatrix;uniform sampler2D poses,rigs;uniform highp isampler2D moves;uniform vec4 crew[60];uniform int who,cell;uniform float unit;
out vec3 world,shape,rest,local;out vec2 uv,rim;out float hollow,thin;out vec3 marks;
flat out vec4 turn,skin,tint;flat out int part,eyeNo,kind;flat out vec3 gaze,side;flat out vec4 mood;flat out float alpha;
vec4 pose(int k,int g){return texelFetch(poses,ivec2(k,g),0);}
vec4 rig(int k){return texelFetch(rigs,ivec2(k,who),0);}
vec3 spin(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
vec4 both(vec4 a,vec4 b){return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz));}
// How much a round limb between two points takes away of the light at a spot.
float shade(vec3 at,vec3 n,vec3 a,vec3 b,float r){vec3 u=b-a,v=a+u*clamp(dot(at-a,u)/max(dot(u,u),1e-6),0.,1.)-at;float m=max(length(v),1e-4);return 1.-.80*clamp(dot(n,v)/m*.75+.25,0.,1.)*min(1.,r*r/(m*m))*(1.-smoothstep(3.,6.,m/r));}
vec3 curve(int o,int g,float t){float i=1.-t;return pose(o,g).xyz*i*i*i+3.*pose(o+1,g).xyz*i*i*t+3.*pose(o+2,g).xyz*i*t*t+pose(o+3,g).xyz*t*t*t;}
vec4 mixq(vec4 a,vec4 b,float t){return normalize(mix(a,dot(a,b)<0.?-b:b,t));}
// An arm. In its table: four points of a curve and four turns along it. The foot
// stays on the skin, the rest follows the curve, the hand follows the last turn.
void arm(int g,vec3 p,vec3 n){
  int o=marks.y>.5?32:24;float sg=marks.y>.5?-1.:1.,W=${WRIST},K=${KNUCKLE};p.y-=.5;local=p;
  vec4 a=pose(o,g),b=pose(o+1,g),c=pose(o+2,g),d=pose(o+3,g),seat=pose(0,g),body=pose(10,g);
  // thumb
  float k=weight.y;
  if(k>0.){vec3 T=rig(224).xyz;T.x*=sg;float t=b.w*k*sg,s=sin(t),e=cos(t);p-=T;p.xy=vec2(e*p.x-s*p.y,s*p.x+e*p.y);p+=T;n.xy=vec2(e*n.x-s*n.y,s*n.x+e*n.y);}
  // the big finger curls evenly
  float u=p.z-W-K;
  if(u>0.&&k<.35){vec3 p0=p,n0=n;float len=${FINGER},q=(abs(a.w)<.002?.002:a.w)/len,t=q*u,s=sin(t),e=cos(t);p=vec3(p.x,-(1.-e)/q+p.y*e,W+K+s/q+p.y*s);n=vec3(n.x,n.y*e-n.z*s,n.y*s+n.z*e);float f=smoothstep(.02,.35,k);p=mix(p,p0,f);n=normalize(mix(n,n0,f));}
  vec4 q0=pose(o+4,g),q3=pose(o+7,g);vec3 P,N;
  if(p.z>=W){P=d.xyz+spin(q3,vec3(p.xy,p.z-W))*seat.w;N=spin(q3,n);}
  else{
    float t=clamp(p.z/W,0.,1.),i=1.-t,f=t*3.;
    vec3 u1=b.xyz-a.xyz,u2=c.xyz-b.xyz,u3=d.xyz-c.xyz,B=a.xyz*i*i*i+3.*b.xyz*i*i*t+3.*c.xyz*i*t*t+d.xyz*t*t*t,D=3.*(u1*i*i+2.*u2*i*t+u3*t*t)+1e-7,T=normalize(D);
    vec4 q=f<1.?mixq(q0,pose(o+5,g),f):f<2.?mixq(pose(o+5,g),pose(o+6,g),f-1.):mixq(pose(o+6,g),q3,f-2.);
    vec3 z=spin(q,vec3(0.,0.,1.));vec4 fix=normalize(vec4(cross(z,T),1.+dot(z,T)+1e-5));q=both(fix,q);
    vec3 off=spin(q,vec3(p.xy,0.))*seat.w;N=spin(q,n);
    // On the inside of a bend the skin is pushed together, but never through itself.
    vec3 bend=6.*((u2-u1)*i+(u3-u2)*t);bend=(bend-T*dot(bend,T))/dot(D,D);
    float in1=dot(off,bend);if(in1>.40)off-=bend/dot(bend,bend)*(in1-(.40+.42*(1.-exp((.40-in1)/.42))));
    P=B+off+T*min(p.z,0.)*seat.w;
    // From the body to the arm: the rim stays on the skin, the rest turns along little by little.
    float w=weight.z;
    if(w<1.){vec3 v=spin(q0,p);v.y*=body.y;v.xz*=inversesqrt(max(body.y,.3));P=mix(a.xyz+v*seat.w,P,w);N=normalize(mix(spin(q0,n),N,w));}
  }
  world=P;shape=N;uv=surface.zw/16384.;marks=vec3(0.);rim=vec2(9.,-9.);alpha=1.;mood=pose(20,g);hollow=weight.w;
  // The body, taken as a round thing, shades the side of the arm that lies against it.
  vec3 half1=pose(19,g).xyw,rel=P-seat.xyz-vec3(0.,half1.y*.5,0.),e1=rel/vec3(half1.x,half1.y*.5,half1.z);float far1=length(e1),gap=(far1-1.)*min(half1.x,half1.z);
  hollow*=1.-.62*clamp(dot(N,-normalize(e1/vec3(half1.x,half1.y*.5,half1.z)))*.7+.3,0.,1.)*exp(-max(gap,0.)/.045)*smoothstep(.06,.18,p.z);
thin=1.-joint.w/255.;
  turn=vec4(0.,0.,0.,1.);gaze=side=vec3(0.);skin=vec4(rig(6).xyz,float(who));tint=vec4(pose(18,g).xyz,crew[gl_InstanceID].y);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}
void main(){
  int g=int(crew[gl_InstanceID].x);
  int tag=int(position.w);part=tag&3;eyeNo=(tag>>2)&3;marks=vec3(float((tag>>4)&15),float((tag>>8)&15),0.)/15.;kind=int(rig(6).w);
  vec3 p=position.xyz*unit+vec3(0.,.5,0.),n=vec3(surface.xy/32767.,0.);
  n.z=1.-abs(n.x)-abs(n.y);if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);n=normalize(n);
  rest=n;vec3 calm=p;
  if(eyeNo==3){arm(g,p,n);return;}
  float w[24];for(int i=0;i<6;i++){vec4 m=pose(12+i,g);w[4*i]=m.x;w[4*i+1]=m.y;w[4*i+2]=m.z;w[4*i+3]=m.w;}
  int from=int(list>>6u),many=int(list&63u);
  for(int i=0;i<many;i++){
    ivec4 m=texelFetch(moves,ivec2((from+i)%${MOVES},(from+i)/${MOVES}),0);
    float k=w[m.w&31];
    p+=vec3(m.xyz)*1e-6*k;n+=(vec3(ivec3((m.w>>5)&511,(m.w>>14)&511,(m.w>>23)&511))-256.)/80.*k;
  }
  n=normalize(n);
  vec4 head=pose(1,g),jaw=pose(2,g),tuft=pose(3,g);vec3 H=rig(0).xyz,P=vec3(0.),N=vec3(0.);
  float shut=0.;
  for(int i=0;i<3;i++){
    float k=weight[i];if(k<=0.)continue;
    int j=int(joint[i]);vec3 q=p,m=n;
    if(j>0){
      if(j==2){vec3 a=rig(1).xyz;float s=sin(jaw.x),c=cos(jaw.x);q-=a;q=vec3(q.x,c*q.y-s*q.z,s*q.y+c*q.z)+a;m=vec3(m.x,c*m.y-s*m.z,s*m.y+c*m.z);}
      else if(j==3){vec3 a=rig(2).xyz;q=spin(tuft,q-a)+a;m=spin(tuft,m);}
      else if(j==4){q.y+=jaw.y;marks.z+=k;}
      else if(j>4&&j<8){vec3 a=rig(j-2).xyz;vec4 e=pose(j-1,g);q=spin(e,q-a)+a;m=spin(e,m);q.z-=pose(j+2,g).w*rig(j-2).w;}
      else if(j>7){
        // A lid: slides over the globe, further the more the eye closes.
        vec4 l=rig(j);vec3 a=rig(3+int(l.y)).xyz;vec4 s2=pose(7+int(l.y),g);
        float slant=l.w*(jaw.z-jaw.w*rig(7)[int(l.y)]*(l.z>.5?1.:.35)),tilt=(l.z>.5?s2.x:s2.y)+(slant>0.?slant:slant*.3),close=clamp(s2.z+(1.-s2.z)*tilt,-.19,1.),t=l.x*close,s=sin(t),c=cos(t);
        q-=a;q=vec3(q.x,c*q.y-s*q.z,s*q.y+c*q.z)+a;m=vec3(m.x,c*m.y-s*m.z,s*m.y+c*m.z);
      }
      q=spin(head,q-H)+H;m=spin(head,m);
    }
    P+=k*q;N+=k*m;
  }
  local=calm;rim=vec2(9.,-9.);alpha=1.;mood=pose(20,g);
  if(part==2){
    // Where on the globe: rest turns with the eye, local stays with the head.
    vec3 a=rig(3+eyeNo).xyz;float r=rig(3+eyeNo).w;rest=normalize(calm-a);local=spin(pose(4+eyeNo,g),p-a)/r;alpha=rig(220)[eyeNo];
    // How far both lids reach down and up at this spot, for their shadow and the wet edge.
    float ct=clamp(local.x/.885,-.985,.985),k=clamp(acos(ct)*5.7295780-1.,0.,15.999);int k0=int(k);
    vec4 e=mix(rig(160+eyeNo*17+k0),rig(161+eyeNo*17+k0),k-float(k0)),s2=pose(7+eyeNo,g);
    float bias=jaw.w*rig(7)[eyeNo],up=.24*ct*(jaw.z-bias),dn=-.24*ct*(jaw.z-bias*.35);
    vec2 t2=s2.xy+vec2(up>0.?up:up*.3,dn>0.?dn:dn*.3),c2=clamp(s2.zz+(1.-s2.z)*t2,-.19,1.);
    rim=vec2(e.y-e.x*c2.x,e.w-e.z*c2.y);
  }
  hollow=weight.w;thin=1.-joint.w/255.;
  // Jelly: squash, sway, and the seat.
  vec4 body=pose(10,g),seat=pose(0,g),way=pose(11,g);
  float s=body.y,h=max(P.y,0.);P.y*=s;P.xz*=inversesqrt(max(s,.3));N=vec3(N.xz*s,N.y).xzy;N.y/=max(s,.3);
  P.xz+=body.zw*h*h;N.y-=dot(N.xz,body.zw)*2.*h;N=normalize(N);
  P*=seat.w;P.y+=body.x;P=spin(way,P);N=spin(way,N);
  world=P+seat.xyz;shape=N;turn=both(way,head);vec4 eq=both(turn,pose(4+eyeNo,g));gaze=spin(eq,vec3(0.,0.,1.));side=spin(eq,vec3(1.,0.,0.));
  uv=surface.zw/16384.;if(part==1){local=vec3(uv,0.);alpha=2.*rig(3+eyeNo).w;uv=(vec2(float((cell+eyeNo)%4),float((cell+eyeNo)/4))+clamp(uv,vec2(.01),vec2(.99)))/vec2(4.,13.);}
  skin=vec4(rig(6).xyz,float(who));tint=vec4(pose(18,g).xyz,crew[gl_InstanceID].y);
  // Arms, hands and the tub lie on the body with a soft shadow. Not for guests far away.
  if(unit<.0002&&(part==0||part==1)){
    for(int o=24;o<33;o+=8){
      vec3 a=curve(o,g,.34),b=curve(o,g,.68),c=pose(o+3,g).xyz,d=c+spin(pose(o+7,g),vec3(0.,-.01,.15))*seat.w;float r=.047*seat.w;
      hollow*=shade(world,N,a,b,r)*shade(world,N,b,c,r)*shade(world,N,c,d,r*1.15);
    }
    vec4 tb=pose(42,g);if(tb.w>.01)hollow*=shade(world,N,tb.xyz+vec3(0.,.03,0.),tb.xyz+vec3(0.,.12,0.),.054);
  }
  // The seat shades what sits deep in it.
  hollow*=mix(.42,1.,smoothstep(-.02,.30,P.y/seat.w))*mix(.72,1.,smoothstep(-.42,.12,-P.z/seat.w));
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`

// Also for the Cadillac and Open Sea, which bring their own light. See cabinDraw.ts.
export const fragment = `precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
in vec3 world,shape,rest,local;in vec2 uv,rim;in float hollow,thin;in vec3 marks;flat in vec4 turn,skin,tint,mood;flat in int part,eyeNo,kind;flat in vec3 gaze,side;flat in float alpha;out vec4 pixel;
uniform vec3 cameraPosition,palette[36];uniform sampler2DArray skins,forms,sharpSkins,sharpForms,grain,armSkins;uniform sampler2D lids,irisMap,veinMap,rigs;uniform float eyeShine,seeForm;uniform int slot;
${lightGLSL}
vec3 spin(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
vec3 toward(vec3 n,vec3 v){float k=dot(n,v);return k<.05?normalize(n+v*(.05-k)):n;}
// Red travels furthest under a skin, so red sees a softer surface than blue.
vec3 under(Light l,vec3 n,vec3 soft,float deep){
  vec3 a=normalize(mix(n,soft,deep)),b=normalize(mix(n,soft,deep*.45));
  return vec3(facingLight(l.r,a),facingLight(l.g,b),facingLight(l.b,n))+lampTone*vec3(facingLight(l.n,a),facingLight(l.n,b),facingLight(l.n,n));
}
float glow(float a,float b,float x){return smoothstep(a,b,x);}
// ---------------------------------------------------------------------------
// One eye for everybody. A clear dome that bulges more than the globe, bends the
// view and mirrors the film; behind it the iris, made of fibres with real slopes;
// round it a white with two layers of blood vessels that fill when it is sore.
// ---------------------------------------------------------------------------
vec3 eyeball(vec3 V){
  float red=mood.x,tear=mood.y,pupil=mood.z,seed=mood.w,al=alpha;
  vec3 d=normalize(rest),X=side,Z=gaze,Y=cross(gaze,side),v=vec3(dot(V,X),dot(V,Y),dot(V,Z));
  float ang=acos(clamp(d.z,-1.,1.)),t=ang/al;vec2 rd=d.xy/max(length(d.xy),1e-5);
  vec3 ball=X*d.x+Y*d.y+Z*d.z;
  float close=1./max(length(fwidth(d)),1e-4);bool fine=close>48.;
  float a2=ang*(1.+.46*(1.-glow(.78,1.05,t)));vec3 ne=vec3(rd*sin(a2),cos(a2));
  vec3 N=toward(X*ne.x+Y*ne.y+Z*ne.z,V);
  Light l=lightAt(world+ball*.08,true);
  vec3 all=mean(l),soft=under(l,ball,normalize(mix(ball,V,.35)),.55);
  // Shadow of the lids, worked out from where their edges are.
  float ph=atan(local.y,local.z),du=rim.x-ph,dl=ph-rim.y;
  float sh=mix(.22,1.,glow(-.04,.46,du))*mix(.50,1.,glow(-.04,.24,dl));
  vec3 dim=pow(vec3(sh),vec3(.82,1.04,1.1));
  vec3 col;float inside=1.-glow(.965,1.045,t);int look=int(skin.z+.5);

  // --- the white
  vec3 white=vec3(1.06,.965,.84);
  if(inside<.999){
    float m=.335+(ang-al)/(1.78-al)*.60;float tw=(seed-.5)*.5;vec2 q=mat2(cos(tw),-sin(tw),sin(tw),cos(tw))*rd;q.x*=eyeNo==1?-1.:1.;q.y*=seed>.5?-1.:1.;
    vec3 b=texture(veinMap,.5+.5*m*q).rgb;
    float lo=mix(.20,.0,min(1.,red*1.15)),sharp=glow(lo,lo+mix(.40,.24,red),b.r),corner=glow(.55,1.45,ang)*(.45+.55*abs(rd.x));
    white*=.93+.14*b.b;white=mix(white,vec3(.84,.62,.44),corner*.42+.10*glow(.55,.8,b.b));
    white=mix(white,vec3(.88,.34,.27),clamp(corner*(.20+.62*red)+red*.24*(.5+.9*b.b),0.,.85));
    white*=mix(vec3(1.),vec3(.80,.62,.70),b.g*(.38+.5*red));
    white=mix(white,vec3(.46,.020,.010),sharp*(.42+.5*red));
    white=mix(white,white*vec3(.62,.68,.78),(1.-glow(1.0,1.24,t))*.75);
  }
  float edge=1.-glow(-.01,.085,min(du,dl));white=mix(white,white*vec3(.92,.50,.44),edge*(.55+.4*red));
  float round=mix(.42,1.,glow(.05,.92,dot(ball,V)));col=white*mix(soft,all,.15)*1.30*dim*pow(vec3(round),vec3(.80,1.05,1.10));

  // --- the iris
  if(inside>.001&&look!=4){
    // The view bends in the dome and lands on the iris behind it.
    vec3 r=refract(-v,ne,.75);float z=cos(al)-.02,tt=(z-d.z)/min(r.z,-.05);vec2 q=(d.xy+r.xy*tt)/sin(al);
    float rho=max(length(q),1e-4),pr=pupil;vec2 er=q/rho;
    if(look==5)pr=1./sqrt(er.x*er.x/(pupil*pupil*.10)+er.y*er.y/.74); // the rebel's slit
    float s=(rho-pr)/(1.-pr),th=atan(q.y,q.x)*.15915494+seed*3.7+float(eyeNo)*.37;
    vec2 qx=dFdx(q),qy=dFdy(q),gx=vec2((q.x*qx.y-q.y*qx.x)/(rho*rho)*.15915494,dot(er,qx)/(1.-pr)),gy=vec2((q.x*qy.y-q.y*qy.x)/(rho*rho)*.15915494,dot(er,qy)/(1.-pr));
    vec2 at=vec2(th,clamp(s,.002,.998));vec3 f=textureGrad(irisMap,at,gx,gy).rgb;
    vec3 ni=vec3(-er*.10,1.);
    if(fine){
      float hs=textureGrad(irisMap,at+vec2(0.,.004),gx,gy).g-textureGrad(irisMap,at-vec2(0.,.004),gx,gy).g,ht=textureGrad(irisMap,at+vec2(.0009,0.),gx,gy).g-textureGrad(irisMap,at-vec2(.0009,0.),gx,gy).g;
      ni.xy-=(er*hs*.9+vec2(-er.y,er.x)*ht*1.9)*clamp(close/220.,.25,1.);
    }
    ni=normalize(ni);vec3 nw=X*ni.x+Y*ni.y+Z*ni.z;
    vec3 A=palette[look*4],B=palette[look*4+1],C=palette[look*4+2],D=palette[look*4+3];
    vec3 tone=mix(mix(A,B,glow(.16,.44,s)),C*1.15,glow(.62,1.05,s));
    vec3 ib=tone*(.24+1.5*f.r)+(D*1.25-tone)*f.r*f.r*.85;ib*=1.-.80*f.b;
    ib=mix(ib,ib*vec3(1.35,1.05,.72),(1.-glow(.05,.36,s))*.6);
    ib*=mix(1.,.16,glow(.80,1.02,rho));                                   // the dark ring
    ib=mix(vec3(.020,.008,.004),ib,glow(.005,.05+.05*f.g,s));            // frill at the pupil
    vec3 sun=vec3(l.r.y+l.g.y+l.b.y,l.r.z+l.g.z+l.b.z,l.r.w+l.g.w+l.b.w)+dot(lampTone,vec3(1.))*l.n.yzw;vec3 to=sun/(length(sun)+1e-6);
    vec2 le=vec2(dot(to,X),dot(to,Y));
    // Light gathers on the far side of the iris, and the rim shades the near side.
    float far=glow(-.15,.75,-dot(er,le)*rho*1.5),near=glow(.45,1.,rho)*glow(.1,.9,dot(er,le));
    vec3 ie=mix(matte(l,nw),all,.12)*(1.+.55*far-.50*near);
    vec3 iris=ib*ie*2.35+ib*all*far*glow(.25,.7,rho)*1.1;
    float aa=length(vec2(dot(er,qx),dot(er,qy)))/(1.-pr)+.004;iris*=glow(-aa,aa,s);
    // Deep inside the pupil a breath of light comes back.
    iris+=(1.-glow(-aa,aa,s))*vec3(.010,.004,.003)*all;
    col=mix(col,iris*dim,inside);
  }
  // --- the photographer's lens
  if(inside>.001&&look==4){
    vec3 r=-v;float ta=(cos(al)-.10-d.z)/min(r.z,-.1),tb=(cos(al)-.42-d.z)/min(r.z,-.1);vec2 q=(d.xy+r.xy*ta)/sin(al),p=(d.xy+r.xy*tb)/sin(al);
    float rho=length(q),rp=length(p),aa=fwidth(rho)+1e-4;vec3 b=vec3(.012,.011,.013);
    for(float i=0.;i<4.;i++){float c=.96-.085*i-.02*i*i;b+=vec3(.10,.095,.10)*(1.-glow(aa,2.*aa+.006,abs(rho-c)))*(1.-.18*i);b*=1.-.25*(1.-glow(0.,.05,abs(rho-c+.03)));}
    // Seven blades that open and close with the light.
    float k=atan(p.y,p.x)+pupil*2.2,sg=6.2831853/7.,h=mod(k,sg)-sg*.5,open=.16+.62*pupil,blade=rp*cos(h)/cos(sg*.5)-open,ab=fwidth(blade)+1e-4;
    vec3 bl=vec3(.030,.030,.036)*(.55+.9*abs(h)/sg)*(.7+.6*fract(k/sg))+vec3(.09)*(1.-glow(0.,.014,abs(h-.9*sg*.5+blade*.6)))*.4;
    if(rho<.70)b=mix(b,mix(vec3(.0015),bl,glow(-ab,ab,blade)),1.-glow(.70-3.*aa,.70,rho));
    vec3 lens=b*all*2.2;
    // Coated glass inside mirrors the film again, smaller, upside down and tinted.
    if(fine){
      vec3 n1=normalize(Z+(ball-Z)*.55),n2=normalize(Z-(ball-Z)*.75),n3=normalize(Z-(ball-Z)*1.7);
      lens+=roomSpace(world,reflect(-V,n1),.07,vec3(0.))*vec3(.050,.014,.070)+roomSpace(world,reflect(-V,n2),.09,vec3(0.))*vec3(.010,.055,.036)+roomSpace(world,reflect(-V,n3),.10,vec3(0.))*vec3(.060,.034,.008);
    }
    col=mix(col,lens*dim,inside);
  }

  // --- the wet surface
  float nv=clamp(dot(N,V),.02,1.),f=.045+.955*pow(1.-nv,5.);vec3 R=reflect(-V,N);
  vec3 mirror=min(roomSpace(world,R,mix(.13,.045,inside),all*.35),vec3(14.));
  col+=mirror*f*eyeShine*mix(.25,1.,sh)*mix(.8,1.,inside);
  // Tears stand along the lower lid as a thin bright line.
  float wide=.052+.085*tear,x=dl/wide;
  if(x<1.6&&x>-.6&&fine){
    vec3 up=spin(turn,vec3(0.,1.,0.)),nm=normalize(ball+up*mix(1.25,-.25,clamp(x,0.,1.)));float k=(1.-glow(.75,1.25,x))*glow(-.5,.05,x);
    col=mix(col,col*.80,k*.6)+min(roomSpace(world,reflect(-V,toward(nm,V)),.16,matte(l,nm)*.9),vec3(8.))*k*(.20+.22*tear);
  }
  return col;
}
// A tear: a bead with a wet trail. How much, and which way the surface leans.
vec3 tears(){
  vec3 o=vec3(0.);float amount=mood.y;int who=int(skin.w);
  for(int i=0;i<3;i++){
    float al=texelFetch(rigs,ivec2(220,who),0)[i];if(al<=0.)continue;
    vec4 e=texelFetch(rigs,ivec2(3+i,who),0);float s=i==1?-1.:1.,y0=e.y-e.w*.80,run=fract(mood.w*7.+float(i)*.43)*.25+.75;
    float len=.46*run*glow(.12,1.,amount),y=local.y,yd=y0-len,cx=e.x+s*e.w*.30+.008*sin(y*23.+float(i)*2.)+.004*sin(y*61.);
    float dx=local.x-cx,w=.017*(1.+.30*sin(y*70.)*sin(y*29.))*(.6+.4*amount),in1=glow(yd-.004,yd+.02,y)*(1.-glow(y0-.02,y0+.05,y));
    float trail=(1.-glow(w*.55,w*1.25,abs(dx)))*in1;vec2 b=vec2(dx,(y-yd)*(y>yd?.62:1.))/.042;float bead=1.-glow(.72,1.06,length(b));
    if(trail*.85>o.x)o=vec3(trail*.85,dx/w*.9,0.);if(bead>o.x)o=vec3(bead,b*vec2(1.15,1.15));
  }
  return o*vec3(glow(.10,.22,amount),1.,1.);
}
// Skin grain laid on from three sides.
vec3 grains(vec3 at,vec3 n,out float pit){
  vec3 w=n*n;w*=w;w/=w.x+w.y+w.z;float k=float(kind);vec3 c=at*5.,a=texture(grain,vec3(c.zy,k)).xyz,b=texture(grain,vec3(c.xz,k)).xyz,d=texture(grain,vec3(c.xy,k)).xyz;
  pit=a.z*w.x+b.z*w.y+d.z*w.z;vec2 ga=a.xy*2.-1.,gb=b.xy*2.-1.,gd=d.xy*2.-1.;return vec3(0.,ga.y,ga.x)*w.x+vec3(gb.x,0.,gb.y)*w.y+vec3(gd,0.)*w.z;
}
void main(){
  vec3 V=normalize(cameraPosition-world),S=normalize(shape);if(!gl_FrontFacing&&part!=2)S=-S;
  vec3 N=S,base,col;float rough,ao=hollow,back=thin*thin;
  if(part==2)col=eyeball(V);
  else if(part==3){
    base=vec3(.014,.005,.007);Light l=lightAt(world,false);col=base*matte(l,S)*ao+pow(1.-abs(dot(S,V)),4.)*.03*mean(l);
  }else{
    float look=tint.w,lip=0.,cheek=0.,tooth=0.;
    if(part==0){
      lip=glow(.1,.9,marks.x);cheek=marks.y;tooth=glow(.5,.95,marks.z);
      bool limb=eyeNo==3;vec3 rn=normalize(rest),f;vec4 way=turn;
      if(limb){
        // An arm turns differently at every spot; the grain only needs the shortest way there.
        base=texture(armSkins,vec3(uv,skin.w)).rgb;f=rn*.5+.5;way=normalize(vec4(cross(rn,S),1.+dot(rn,S)+1e-3));
      }else{base=texture(skins,vec3(uv,skin.w)).rgb;f=texture(forms,vec3(uv,skin.w)).xyz;}
      bool sharp=!limb&&slot>=0&&look>0.;
      if(sharp){base=mix(base,texture(sharpSkins,vec3(uv,float(slot))).rgb,look);f=mix(f,texture(sharpForms,vec3(uv,float(slot))).xyz,look);}
      // The fine surface was measured on the 75,000-face original at rest. Only
      // what differs from this model is added, and it turns along with the head.
      vec3 fine=normalize(f*2.-1.)-rn;if(!gl_FrontFacing)fine=-fine;
      float off=dot(fine,fine);fine*=1.12;fine*=min(1.,.85/sqrt(off+1e-5));
      rough=skin.x;
      // Skin grain, shared by everybody and laid on from three sides, so it has no seams.
      float px=max(length(dFdx(local)),length(dFdy(local)))*2560.,near=(1.-glow(1.3,4.8,px))*(1.-tooth);
      if(near>.01){
        float pit;vec3 bumps=grains(local,rn,pit);
        float amt=near*(1.-.55*lip);fine+=bumps*amt*(kind==1?.26:.62);
        base*=mix(1.,.42+.99*pit,amt*(kind==1?.22:.55));rough+=(.59-pit)*.30*amt;ao*=mix(1.,.62+.65*pit,amt*.6);
      }
      N=normalize(S+spin(way,fine)*seeForm);
      // What is painted on the skin also stands out a little: spots, scars and folds.
      if(sharp){
        vec3 lum=vec3(.35,.5,.15);vec2 ux=dFdx(uv),uy=dFdy(uv);float h=dot(base,lum),hx=dot(texture(sharpSkins,vec3(uv+ux,float(slot))).rgb,lum)-dot(texture(sharpSkins,vec3(uv-ux,float(slot))).rgb,lum),hy=dot(texture(sharpSkins,vec3(uv+uy,float(slot))).rgb,lum)-dot(texture(sharpSkins,vec3(uv-uy,float(slot))).rgb,lum);
        vec3 px2=dFdx(world),py2=dFdy(world),r1=cross(py2,N),r2=cross(N,px2);float det=dot(px2,r1),same=1.-glow(.0,.02,max(length(ux),length(uy)));
        N=normalize(abs(det)*N-sign(det)*(hx*r1+hy*r2)*.0016*look*same*(1.-tooth));
      }
      if(limb){
        vec3 lum=vec3(.35,.5,.15);vec2 ux=dFdx(uv),uy=dFdy(uv);float who2=skin.w,hx=dot(texture(armSkins,vec3(uv+ux,who2)).rgb-texture(armSkins,vec3(uv-ux,who2)).rgb,lum),hy=dot(texture(armSkins,vec3(uv+uy,who2)).rgb-texture(armSkins,vec3(uv-uy,who2)).rgb,lum);
        vec3 px2=dFdx(world),py2=dFdy(world),r1=cross(py2,N),r2=cross(N,px2);float det=dot(px2,r1);N=normalize(abs(det)*N-sign(det)*(hx*r1+hy*r2)*.0016*(1.-glow(.0,.03,max(length(ux),length(uy)))));
      }
      // Pits are dark, ridges catch light.
      ao*=clamp(1.+.55*dot(fine,rn)*seeForm,.4,1.15);
      rough=mix(rough,.26,lip*.85);base=mix(base,base*base*vec3(1.25,1.0,1.0)+base*vec3(.42,.22,.22),lip*.55);
      rough=mix(rough,.17,tooth);
    }else{
      base=texture(lids,uv).rgb;rough=skin.y;ao*=.92;
      // The same grain, plus fine creases that run along the fold.
      // The grain lies on the lid itself, so it folds and unrolls with it.
      vec2 at=local.xy*vec2(1.,.72)*alpha,ux=dFdx(at),uy=dFdy(at);float v=local.y,px=max(length(ux),length(uy))*2560.,near=(1.-glow(1.3,4.8,px))*glow(.0,.10,v);
      if(near>.01){
        vec3 g=texture(grain,vec3(at*5.,float(kind))).xyz,g2=texture(grain,vec3(at.yx*1.7+.3,0.)).xyz;vec2 vein=texture(veinMap,.5+(local.xy-vec2(.5,.35))*vec2(.62,.5)).rg;
        float wav=v*46.+2.2*sin(local.x*9.+v*5.)+sin(local.x*23.),band=glow(.06,.35,v)*(1.-glow(.72,.9,v));
        vec2 sl=(g.xy*2.-1.)*.75+(g2.xy*2.-1.)*.35;sl.y+=cos(wav)*.10*band;
        vec3 px2=dFdx(world),py2=dFdy(world),r1=cross(py2,N),r2=cross(N,px2),T=r1*ux.x+r2*uy.x,B=r1*ux.y+r2*uy.y;
        float down=sign(dot(px2,r1));N=normalize(N+(T*inversesqrt(max(dot(T,T),1e-24))*sl.x+B*inversesqrt(max(dot(B,B),1e-24))*sl.y)*down*near*(kind==1?.45:.75));
        base*=mix(1.,(.42+.99*g.z)*(.55+.77*g2.z),near*.7)*(1.-.10*band*near*(.5+.5*sin(wav)));
        base*=1.-vec3(.22,.42,.30)*min(1.,vein.y*.8+vein.x*.5)*near*(.55+.45*mood.x);rough+=(.62-g.z)*.35*near;
      }
      // The edge of the lid is wet and pink, more so when the eye is sore.
      float m=glow(.88,.975,local.y);base=mix(base,base*.45+vec3(.30,.075,.055)*(1.+.8*mood.x),m*(.60+.3*mood.x));rough=mix(rough,.15,m);
      base*=1.+mood.x*vec3(.30,-.10,-.08);
    }
    base=mix(base,dot(base,vec3(.3,.6,.1))*vec3(.75,1.15,.45),max(0.,tint.x));base*=1.+tint.y*(.30+1.35*cheek)*vec3(.62,-.22,-.10);base*=tint.z;
    float wet=0.;
    if(part==0&&eyeNo!=3&&mood.y>.10&&rest.z>.05){vec3 w=tears();w.x*=(1.-tooth)*glow(.25,.55,hollow);if(w.x>.01){wet=w.x;N=normalize(mix(N,S,wet*.9)+spin(turn,vec3(w.yz,0.))*wet*.9);rough=mix(rough,.09,wet);base*=1.+wet*(-.16-.55*w.z);}}
    N=toward(N,V);
    // The blur of tiny bumps goes into the gloss instead of sparkling.
    vec3 bend=fwidth(N);rough=clamp(sqrt(rough*rough+min(.4,dot(bend,bend)*.6)),.06,.9);
    Light l=lightAt(world+S*.10,true);
    vec3 all=mean(l),e=under(l,N,S,.75),R=reflect(-V,N);
    vec3 dark=pow(vec3(clamp(ao,.03,1.)),1.15-.65*clamp(base,0.,1.)); // light that bounces in a fold takes its color
    // Fruit keeps some of its own color, whatever color the film throws at it.
    e=mix(e,vec3(dot(e,vec3(.33,.45,.22))),.34)+vec3(.013,.015,.021)*(.6+.4*N.y);
    col=base*e*dark*1.7;
    // Leaves, ears and sprouts let light through.
    col+=pow(base,vec3(.8))*vec3(1.1,.95,.7)*matte(l,-S)*back*.75;
    float nv=clamp(dot(N,V),.02,1.),f=pow(1.-nv,5.),open=smoothstep(.12,.75,ao);
    vec3 r=min(roomSpace(world,R,rough,matte(l,R)*.45),vec3(9.));
    col+=(.04+(max(1.-rough,.04)-.04)*f)*r*open*(1.+.5*tooth+6.*wet*glow(.15,1.6,dot(r,vec3(.33))));
    // Fine fuzz at the edge, most of all on a peach.
    col+=base*all*pow(1.-nv,3.)*(kind==1&&skin.x>.5?.8:.35)*open;
  }
  if(any(isnan(col))||any(isinf(col)))col=vec3(0.);
  pixel=vec4(clamp(col,0.,24.),distance(cameraPosition,world));
}`

const shadowVertex = `precision highp float;precision highp int;precision highp sampler2D;
in vec3 position;uniform mat4 viewMatrix,projectionMatrix;uniform sampler2D poses;uniform vec4 crew[60];out vec2 q,edge;flat out float k;flat out float lean;
void main(){
  int g=int(crew[gl_InstanceID/2].x);vec4 seat=texelFetch(poses,ivec2(0,g),0),body=texelFetch(poses,ivec2(10,g),0),size=texelFetch(poses,ivec2(19,g),0);
  q=edge=position.xy;bool up=(gl_InstanceID&1)==1;lean=up?1.:0.;
  vec3 p=up?vec3(position.x*.36,.36+position.y*.36,.262+.05*position.y):vec3(position.x*.345,.060,position.y*.33);
  k=(1.-.6*smoothstep(0.,.25,body.x))*size.z;
  q*=up?vec2(.36,.36)/max(vec2(.1),size.xy*vec2(1.,.5)):vec2(.345,.33)/max(vec2(.1),size.xw);
  gl_Position=projectionMatrix*viewMatrix*vec4(p+seat.xyz,1.);gl_Position.z-=.0006*gl_Position.w*.5;
}`
const shadowFragment = `precision highp float;in vec2 q,edge;flat in float k,lean;out vec4 pixel;
void main(){float r=length(q),d=lean>.5?.62*exp(-r*r*.8):.95*exp(-r*r*.95);vec2 a=1.-smoothstep(vec2(.72),vec2(1.),abs(edge));d*=k*a.y*(lean>.5?a.x:1.);pixel=vec4(vec3(1.-d*vec3(.92,.97,1.)),1.);}`

export function skinMaterial(shared: Record<string, THREE.IUniform>) {
  return new THREE.RawShaderMaterial({ name: 'audience', glslVersion: THREE.GLSL3, vertexShader: vertex, fragmentShader: fragment, side: THREE.DoubleSide, uniforms: shared })
}
export function shadowMaterial(shared: Record<string, THREE.IUniform>) {
  return new THREE.RawShaderMaterial({ name: 'audience shadow', glslVersion: THREE.GLSL3, vertexShader: shadowVertex, fragmentShader: shadowFragment, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide, uniforms: shared })
}
