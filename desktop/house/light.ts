import {bankGLSL} from './clouds/banks'
import {boxes,screen,wall} from './plan'
const f=(v:number)=>v.toFixed(4),v3=(a:readonly number[])=>`vec3(${a.map(f).join()})`
// The light of the sky, coming in from all sides. The functions have the names of those of the Orbital Station, because
// its surfaces (skins.ts) and its small guests (guests.ts) are used here as they are; build-house.mjs puts this file in the
// place of the station's own.
//
// The sun is live, with two shadow maps. All soft light was worked out beforehand for every patch of the house: how much
// it gets of the sky above, of the horizon, of the clouds below, and of the lamps. Here these are only mixed, with the
// colours that the cloud engine has now.
export const base=`
uniform vec3 sunWay,sunTone,earthWay,earthTone,lampTone;
uniform float night,expose,globes,filmGain,beat,filmOn,tiltSin,tiltCos,lampMax;
uniform sampler2D film,tile,globe;uniform samplerCube room0,room1;
uniform highp sampler2DShadow sunNear,sunFar,crowdShade;uniform mat4 nearMatrix,farMatrix,crowdMatrix;uniform vec2 shadowTexel,shadowReach;uniform float crowd;
uniform float lampGain[8];
const vec3 screenAt=${v3([screen.x,screen.y,screen.z])};
const vec2 screenHalf=vec2(${f(screen.half)},${f(screen.high)});
// From light to the picture: the film curve that three.js gives the sky, so that house and clouds belong together.
vec3 develop(vec3 c){
  c=max(c*expose,0.)*(.853/.6);
  c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;
  c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);
  c=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);
  return mix(c*12.92,1.055*pow(c,vec3(.4166667))-.055,step(.0031308,c));
}
const mat2 spiral[6]=mat2[6](${[0,1,2,3,4,5].map(i=>{const r=Math.sqrt((i+.5)/6)*1.9,a=2.39996*(i+1),c=r*Math.cos(a),s=r*Math.sin(a);return `mat2(${[c,s,-s,c].map(v=>v.toFixed(7)).join()})`}).join()});
float tap6(highp sampler2DShadow m,vec3 q,float texel){
  float a=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),e=0.;vec2 way=vec2(cos(a),sin(a))*texel;
  for(int i=0;i<6;i++)e+=textureLod(m,vec3(q.xy+spiral[i]*way,q.z),0.);
  return e/6.;
}
float crowdSun(vec3 p){
  if(crowd<.5)return 1.;
  vec3 q=(crowdMatrix*vec4(p,1.)).xyz*.5+.5;if(any(greaterThan(abs(q-.5),vec3(.495))))return 1.;
  q.z-=.0008;return tap6(crowdShade,q,1./2048.);
}
float sunAt(vec3 p,vec3 n){
  float k=dot(n,sunWay);
  if(k<=0.||max(sunTone.r,sunTone.b)<=0.)return 0.;
  float side=sqrt(max(0.,1.-k*k)),e=1.;
  vec3 q=(nearMatrix*vec4(p+n*2.*shadowReach.x*shadowTexel.x*(.55+2.1*side),1.)).xyz*.5+.5;
  if(all(lessThan(abs(q-.5),vec3(.498)))){q.z-=.00006;e=tap6(sunNear,q,shadowTexel.x*1.5);}
  else{
    q=(farMatrix*vec4(p+n*2.*shadowReach.y*shadowTexel.y*(.55+2.1*side),1.)).xyz*.5+.5;
    if(any(greaterThan(abs(q-.5),vec3(.499))))return smoothstep(0.,.04,k);
    q.z-=.0001;e=tap6(sunFar,q,shadowTexel.y*1.5);
  }
  return e<=0.?0.:e*smoothstep(0.,.04,k)*crowdSun(p+n*.012);
}
float wide(vec3 F,vec3 n){float s=length(F);return s<1e-4?0.:max(0.,(s*s+dot(F/s,n))/(s+1.))*s;}
vec3 filmArrow(vec3 p){
  if(filmOn<.5||p.z<screenAt.z+.02||p.z>13.)return vec3(0.);
  vec3 c=screenAt-p,v[4]=vec3[4](normalize(c+vec3(-screenHalf.x,-screenHalf.y,0.)),normalize(c+vec3(screenHalf.x,-screenHalf.y,0.)),normalize(c+vec3(screenHalf,0.)),normalize(c+vec3(-screenHalf.x,screenHalf.y,0.))),F=vec3(0.);
  for(int i=0;i<4;i++){vec3 a=v[i],b=v[(i+1)&3],x=cross(a,b);float l=length(x);F+=x*(l<1e-5?1.:acos(clamp(dot(a,b),-1.,1.))/l);}
  F/=6.2832;return dot(F,c)<0.?-F:F;
}
float gloss(float nh,float r){float a=max(.0016,r*r);a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.14159*d*d);}
// Outside: the clouds all round, as they are now, soft for dull surfaces.
vec3 heaven(vec3 d,float rough){
  d=normalize(d);return textureLod(globe,vec2(atan(d.x,-d.z)*.15915494+.5,.5+.5*sign(d.y)*sqrt(abs(d.y))),rough*7.5).rgb;
}
`
const room=(i:number)=>`{vec3 lo=${v3(boxes[i].lo)},hi=${v3(boxes[i].hi)};
      if(!any(lessThan(p,lo-.06))&&!any(greaterThan(p,hi+.06))){vec3 t=max((lo-p)/d,(hi-p)/d);c=textureLod(room${i},p+d*max(0.,min(t.x,min(t.y,t.z)))-${v3(boxes[i].at)},l);}}`
// Seen from the house the way through the mist is short: fewer and plainer steps give the same soft veil there.
const change=(s:string,a:string,b:string)=>{if(s.split(a).length!==2)throw Error('The mist has changed: '+a);return s.replace(a,b)}
export const veil=change(change(bankGLSL,'int n=min(int(bankMore.x),3+int(len*34.))','int n=min(5,2+int(len*22.))'),'bankAt(p,k,2)','bankAt(p,k,1)')
export const light=base+veil+`
uniform float bankScale;
// The soft clouds that drift through the house lie in front of everything in them.
vec3 mist(vec3 c,vec3 at,vec3 eye){
  if(banks[0].w<=0.)return c;
  vec3 v=at-eye;float l=length(v);vec4 b=bankOver(eye*bankScale,v/l,l*bankScale,fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));
  return c*b.a+b.rgb;
}
vec3 mirror(vec3 p,vec3 d,float rough,int zone){
  vec4 c=vec4(0.);
  if(zone<7){
    float l=min(7.,rough*rough*22.+rough*3.2);
    if(zone==0)${room(0)}
    else ${room(1)}
    if(c.a>=1.)return c.rgb;
  }
  return c.rgb+heaven(d,rough)*(1.-c.a);
}
bool indoors(vec3 p){return abs(p.x)<${f(wall.x)}&&p.z>-3.&&p.z<${f(wall.back)}&&p.y>-.05;}
`
// Lamps are as bright inside as on the terrace; under the hull they only glow.
export const boxNumbers={lamps:[.78,.7,.7,.7,.7,.7,.7,.5]}
