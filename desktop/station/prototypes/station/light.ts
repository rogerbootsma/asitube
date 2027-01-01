import {boxes,screen} from './plan'
const f=(v:number)=>v.toFixed(4),v3=(a:readonly number[])=>`vec3(${a.map(f).join()})`
// The light of open space, coming in through the windows.
//
// The sun is live: two shadow maps tell what it reaches, a sharp one for the dome
// you are in and a wide one for the whole station. All soft light was worked out
// beforehand in Blender for every patch of the model, for three kinds of light:
// the Earth below, light from all sides, and every lamp. Here they are only
// mixed, as bright as the Earth, sun and lamps are now.
export const base=`
uniform vec3 sunWay,sunTone,earthWay,earthTone,lampTone;
uniform float night,expose,globes,filmGain,beat,filmOn,tiltSin,tiltCos,lampMax;
uniform sampler2D film,tile,globe;uniform samplerCube room0,room1,room2,room3,room4,room5,room6;
uniform highp sampler2DShadow sunNear,sunFar,crowdShade;uniform mat4 nearMatrix,farMatrix,crowdMatrix;uniform vec2 shadowTexel,shadowReach;uniform float crowd;
uniform vec3 boxAt[7],boxLo[7],boxHi[7];uniform float lampGain[8];
const vec3 screenAt=${v3([screen.x,screen.y,screen.z])};
const vec2 screenHalf=vec2(${f(screen.half)},${f(screen.high)});
vec3 develop(vec3 c){
  c=max(c*expose,0.);float l=max(c.r,max(c.g,c.b));
  c=mix(c,vec3(dot(c,vec3(.25,.6,.15))),smoothstep(1.,5.,l)*.55);
  vec3 over=max(c-.55,0.),d=min(c,vec3(.55))+.45*(1.-exp(-over/.62));
  // Bright colours keep part of their own tone, so that lamplight does not turn yellow.
  l=max(1e-5,max(c.r,max(c.g,c.b)));c=mix(d,c/l*max(d.r,max(d.g,d.b)),.42);
  return mix(c*12.92,1.055*pow(c,vec3(.4166667))-.055,step(.0031308,c));
}
const mat2 spiral[6]=mat2[6](${[0,1,2,3,4,5].map(i=>{const r=Math.sqrt((i+.5)/6)*1.9,a=2.39996*(i+1),c=r*Math.cos(a),s=r*Math.sin(a);return `mat2(${[c,s,-s,c].map(v=>v.toFixed(7)).join()})`}).join()});
float tap6(highp sampler2DShadow m,vec3 q,float texel){
  // Six points on a spiral. Each lies a fixed turn further than the last, so one sine and cosine are enough for all.
  float a=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+beat),e=0.;vec2 way=vec2(cos(a),sin(a))*texel;
  for(int i=0;i<6;i++)e+=textureLod(m,vec3(q.xy+spiral[i]*way,q.z),0.);
  return e/6.;
}
// The shadow of the small guests: they move, so they have a map of their own (guests.ts).
float crowdSun(vec3 p){
  if(crowd<.5)return 1.;
  vec3 q=(crowdMatrix*vec4(p,1.)).xyz*.5+.5;if(any(greaterThan(abs(q-.5),vec3(.495))))return 1.;
  q.z-=.0008;return tap6(crowdShade,q,1./2048.);
}
float sunAt(vec3 p,vec3 n){
  float k=dot(n,sunWay);
  if(k<=0.||max(sunTone.r,sunTone.b)<=0.)return 0.;
  // max: rounding can make k a hair more than 1, and the root of a negative number put out all shadows for one picture.
  float side=sqrt(max(0.,1.-k*k)),e=1.;
  vec3 q=(nearMatrix*vec4(p+n*2.*shadowReach.x*shadowTexel.x*(.55+2.1*side),1.)).xyz*.5+.5;
  if(all(lessThan(abs(q-.5),vec3(.498)))){q.z-=.00006;e=tap6(sunNear,q,shadowTexel.x);}
  else{
    q=(farMatrix*vec4(p+n*2.*shadowReach.y*shadowTexel.y*(.55+2.1*side),1.)).xyz*.5+.5;
    if(any(greaterThan(abs(q-.5),vec3(.499))))return smoothstep(0.,.04,k);
    q.z-=.0001;e=tap6(sunFar,q,shadowTexel.y);
  }
  return e<=0.?0.:e*smoothstep(0.,.04,k)*crowdSun(p+n*.012);
}
float wide(vec3 F,vec3 n){float s=length(F);return s<1e-4?0.:max(0.,(s*s+dot(F/s,n))/(s+1.))*s;}
vec3 filmArrow(vec3 p){
  if(filmOn<.5||p.z<screenAt.z+.02||p.z>8.8||p.y<-.05)return vec3(0.);
  vec3 c=screenAt-p,v[4]=vec3[4](normalize(c+vec3(-screenHalf.x,-screenHalf.y,0.)),normalize(c+vec3(screenHalf.x,-screenHalf.y,0.)),normalize(c+vec3(screenHalf,0.)),normalize(c+vec3(-screenHalf.x,screenHalf.y,0.))),F=vec3(0.);
  for(int i=0;i<4;i++){vec3 a=v[i],b=v[(i+1)&3],x=cross(a,b);float l=length(x);F+=x*(l<1e-5?1.:acos(clamp(dot(a,b),-1.,1.))/l);}
  F/=6.2832;return dot(F,c)<0.?-F:F;
}
float gloss(float nh,float r){float a=max(.0016,r*r);a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.14159*d*d);}
// Outside the windows: a small picture of the Earth, as bright as it is now.
vec3 heaven(vec3 d,float rough){
  vec3 e=vec3(d.x,d.y*tiltCos+d.z*tiltSin,d.z*tiltCos-d.y*tiltSin);
  vec2 uv=vec2(.5-atan(-e.z,e.x)*.15915494,.5+asin(clamp(e.y,-1.,1.))*.31830989);
  vec3 c=textureLod(globe,uv,rough*9.).rgb;
  return c*earthTone*vec3(3.4,2.7,2.0);
}
`
export const light=base+`
// What a shiny surface sees: its own room, and through the windows the Earth.
vec3 mirror(vec3 p,vec3 d,float rough,int zone){
  // First its own room. Only where that is open one looks out.
  vec4 c=vec4(0.);
  if(zone<7){
    vec3 lo=boxLo[zone],hi=boxHi[zone];
    if(!any(lessThan(p,lo-.04))&&!any(greaterThan(p,hi+.04))){
      vec3 t=max((lo-p)/d,(hi-p)/d);float far_=max(0.,min(t.x,min(t.y,t.z)));
      vec3 e=p+d*far_-boxAt[zone];float l=min(7.,rough*rough*22.+rough*3.2);
      c=zone==0?textureLod(room0,e,l):zone==1?textureLod(room1,e,l):zone==2?textureLod(room2,e,l):zone==3?textureLod(room3,e,l):zone==4?textureLod(room4,e,l):zone==5?textureLod(room5,e,l):textureLod(room6,e,l);
      if(c.a>=1.)return c.rgb;
    }
  }
  return c.rgb+heaven(d,rough)*(1.-c.a);
}
// Is this spot inside? Sunlight bounces about in there; outside it is gone.
bool indoors(vec3 p){
  float z=11.5-abs(p.z-11.5),x=abs(p.x);
  if(p.y>-.03)return p.y<5.2&&(z<8.75?x<5.45&&(z>0.||length(vec2(x,z))<5.45):x<1.45&&p.y<3.9);
  return p.y>-3.84&&p.y<-.9&&(z<8.8?x<4.5:x<2.6);
}
`
// Numbers that never change, for the uniforms.
export const boxNumbers={at:boxes.map(b=>b.at),lo:boxes.map(b=>b.lo),hi:boxes.map(b=>b.hi),lamps:[...boxes.map(b=>b.lamps),.2]}
