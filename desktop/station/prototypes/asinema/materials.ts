import * as T from 'three'

// One local, seeded random lattice for fabric nap, metal brushing, walnut
// fibres, cloud fields and stars. No photographic room or external maps.
function lattice(){
  const data=new Uint8Array(512*512*4)
  let seed=250063
  for(let i=0;i<data.length;i++){
    seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5
    data[i]=seed&255
  }
  const tex=new T.DataTexture(data,512,512,T.RGBAFormat)
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.needsUpdate=true
  return tex
}

export const randomField=`
uniform sampler2D lattice;
vec4 rnd(vec2 p){
  vec2 i=floor(p),f=fract(p);
  return texture2D(lattice,(i+f*f*(3.-2.*f)+.5)/512.);
}
float nv(vec2 p){return rnd(p).r;}
float grain(vec2 p){return texture2D(lattice,p/512.).g-.5;}
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
`
const vertex=`
attribute vec3 ink,offset;
attribute float finish;
varying vec3 world,axis,base;
varying float kind;
varying vec3 local;
void main(){
  local=position;
  vec3 p=position+offset;
  vec4 w=modelMatrix*vec4(p,1.);
  world=w.xyz;
  axis=mat3(modelMatrix)*normal;
  base=ink;
  kind=finish;
  gl_Position=projectionMatrix*viewMatrix*w;
}
`
const header=randomField+`
varying vec3 world,axis,base,local;
varying float kind;
uniform float dimmer;
const vec3 amber=vec3(1.,.51,.19), pearl=vec3(.62,.79,1.);
float gloss(vec3 r,vec3 dir,float power){
  return pow(sat(dot(normalize(dir),r)),power);
}
float distanceToStrip(vec3 p){
  float d=100.;
  for(int i=0;i<6;i++){
    float a=float(i);
    vec2 k=p.yz-vec2((a+1.)*.131-.029,-1.60+floor(a/3.)*1.84+mod(a,3.)*.305);
    k.y=min(k.y,0.)+max(0.,k.y)*5.;
    d=min(d,length(k));
  }
  return d;
}
`
const fragment=header+`
// The main material pass shades in display space. Analytic strips and
// environment lobes are sized for this cabin and never read a movie frame.
vec3 alloy(vec3 p,vec3 n,vec3 v,vec3 r,float edge){
  float sky=smoothstep(-.23,.52,r.y);
  float grey=.17+.075*sky+.046*n.y;
  vec3 env=vec3(grey);
  float a=r.y+.12*r.x-.06*r.z;
  env+=vec3(.26,.46,.88)*exp(-18.*abs(a-.29));
  env+=vec3(.94,.61,.31)*(.24*exp(-5.*abs(a+.49))+.65*exp(-56.*abs(a+.49)));
  env+=vec3(1.,.80,.58)*(.50*exp(-16.*abs(r.x-.42))+.31*exp(-30.*abs(r.x+.73)));
  env+=vec3(.44,.67,1.)*exp(-5.*abs(a-.69));
  float lamp=gloss(r,vec3(.9,.22,-1.),55.)+gloss(r,vec3(-.31,.86,.27),83.);
  env+=vec3(1.,.86,.68)*(.46*lamp+.33*gloss(r,vec3(.28,.65,-.56),8.));
  float ground=1.-smoothstep(.15,1.3,p.y);
  env+=amber*ground*.83*exp(-12.*abs(r.y+.29));
  env+=.51*vec3(1.,.91,.73)*edge;
  vec2 q=vec2(p.x+p.y*.47+p.z*.23,p.z+p.x*.18+p.y);
  float brushed=grain(q*vec2(23.,1650.))*.097+grain(q*vec2(10.,230.))*.038;
  float highlight=.83*exp(-47.*abs(r.x+.28*r.y-.14))+.76*exp(-32.*abs(r.x-.78*r.y+.42));
  float strip=exp(-19.*abs(r.y+r.x*.23+.21));
  float reflection=.23+.69*pow(abs(n.z),2.)+.4*smoothstep(1.,4.,p.y);
  float seal=step(.02,length(base))*.92;
  vec3 c=base*(env+brushed)+sky*vec3(.035,.077,.135)+lamp*vec3(.54,.42,.29);
  c=mix(c,c*vec3(.91,.70,.51),.61);
  c+=vec3(1.,.72,.44)*(.63*highlight+.59*strip)*reflection*seal;
  c+=.08*amber*abs(n.y);
  c+=vec3(.27,.13,.06)*smoothstep(.41,.89,abs(n.x));
  float bevel=pow(abs(n.z),2.)*(.49+.51*sin(21.*r.y+17.*r.x+3.*r.z));
  c+=vec3(.16,.103,.057)*bevel;
  float lampWash=.7*exp(-16.*abs(abs(p.x)-.61)-11.*max(0.,abs(p.y-2.40)-.304));
  if(p.z>3.)c+=amber*lampWash;
  return c;
}
vec3 timber(vec3 p,vec3 v,vec3 n,vec3 r,float edge){
  vec2 q=vec2(p.z+p.y*.85,p.x+.019*p.z)+vec2(.01,p.y*.032);
  if(p.z>3.)q=vec2(p.y,p.x);
  float w=q.y+.017*(nv(q*vec2(3.2,12.))-.5)+.003*nv(q*vec2(10.,45.));
  float ring=nv(vec2(q.x*2.,w*78.));
  float fibre=grain(vec2(q.x*13.,w*860.));
  float band=sin(w*412.+2.*ring);
  float figure=.79+.23*ring+.067*band+.36*fibre+.08*grain(vec2(q.x*2.,w*262.));
  float lit=.45+.21*n.y+.18*abs(n.z)+.10*n.x;
  vec3 spec=vec3(.83,.88,1.)*(.019+edge*.12)*(.6+.4*r.y);
  spec+=vec3(1.,.76,.46)*(.19*exp(-14.*abs(.18-r.y))+.18*gloss(r,vec3(.35,.8,-1.),51.));
  float occlusion=1.;
  if(abs(p.x)<2.205&&p.z<2.22&&p.z>-2.55){
    occlusion=.42+.58*smoothstep(.04,.44,local.y);
    float cup=length(local.xz-vec2(0.,-.30));
    occlusion*=.39+.61*smoothstep(.048,.078,cup);
    occlusion*=1.-.49*smoothstep(-.28,.116,local.z);
  }
  float bevel=pow(abs(n.x*n.y)*2.,3.);
  float highlight=exp(-19.*abs(abs(n.x)-.227));
  spec+=vec3(.54,.42,.29)*highlight*(.4+.6*abs(n.z))+.135*gloss(r,vec3(.7,.47,-.40),12.);
  return (base*figure*lit+spec*(.89+fibre*.32)+.28*bevel*vec3(.94,.74,.54))*occlusion;
}
vec3 velvet(vec3 p,vec3 n,vec3 v,float edge){
  vec2 q=vec2(p.x+p.z*.42,p.y+p.z*.78);
  vec2 curl=rnd(q*26.).rg-.5;
  float velvetNap=grain(q*536.)*.25+grain(q*196.)*.17+.11*grain(q*77.+curl*1.4)+.29*grain(q*23.+curl*.61)+.14*grain(q*8.);
  float key=sat(dot(n,normalize(vec3(.31,.75,-.53))));
  float fill=sat(dot(n,normalize(vec3(-.91,.31,.41))));
  float rim=pow(1.-abs(dot(n,v)),2.6);
  float ao=.41+.59*smoothstep(.15,.55,local.y);
  float facing=mix(.6,1.,smoothstep(-.15,.42,local.y-.36));
  float lit=.118+.52*key+.097*fill+.076*max(0.,n.y)+.076*max(0.,-n.z);
  float occlusion=1.-.55*exp(-abs(local.y-.465)*16.-abs(local.z+.157)*6.);
  ao*=occlusion*(1.-.36*exp(-abs(local.y-.78)*22.-abs(local.z+.068)*6.));
  vec3 pile=base*vec3(.87,.64,.59)*(lit+.18*rim)*(1.+velvetNap);
  pile+=vec3(.31,.123,.082)*rim*(.23+key+.31*fill)*(1.+velvetNap);
  pile+=vec3(.09,.086,.14)*(key*.54+edge*.5)*smoothstep(.1,.6,n.y);
  pile+=vec3(.20,.04,.019)*pow(abs(n.x),4.)*smoothstep(1.24,2.1,abs(world.x));
  float channel=mod(local.x+.044,.088)-.044;
  float lumbar=(1.-smoothstep(.70,.77,local.y))*smoothstep(.43,.50,local.y)*step(local.z,0.);
  ao*=1.-.44*pow(abs(channel)*22.72,5.)*lumbar;
  ao*=1.-.50*smoothstep(.30,.45,abs(local.x))*(1.-smoothstep(.47,.67,local.y));
  vec3 edgeColour=mix(vec3(.32,.103,.071),vec3(.63,.31,.14),smoothstep(.98,2.,abs(world.x)));
  float sheen=gloss(reflect(-v,n),vec3(.6,.58,-.54),9.)*.25;
  float upper=1.-smoothstep(.008,.08,abs(local.y-.99));
  pile+=edgeColour*(sheen+.049*upper+.18*pow(1.-abs(n.y),3.)*rim);
  vec3 trim=vec3(.29,.144,.048)*exp(-9.*abs(abs(world.x)-2.15))*sat(-n.z+.1);
  float pileGrain=1.+.22*grain(q*64.+curl)+.18*grain(q*337.);
  float keyEdge=pow(sat(dot(n,normalize(vec3(.12,.74,.56)))),20.);
  pile+=vec3(.086,.045,.052)*keyEdge;
  return (pile*ao*facing+trim)*pileGrain;
}
vec3 flooring(vec3 p,vec3 n){
  float x=abs(p.x);
  vec2 q=p.xz+vec2(.183,.92)*p.y;
  float nap=.432+.54*grain(q*612.)+.24*grain(q*150.)+.128*grain(q*74.);
  float repeatX=mod(p.x+.5125,1.025)-.5125;
  float repeatZ=mod(p.z+.92,1.84)-.92;
  float contact=smoothstep(.02,.38,length(max(abs(vec2(repeatX,repeatZ+.19))-vec2(.37,.26),0.)));
  nap*=mix(.1+.90*contact,1.,max(smoothstep(2.04,2.3,x),step(2.36,p.z)));
  float warm=exp(-abs(p.z+3.07)*9.)*.58;
  if(p.z< -3.08)warm+=.73*exp(-8.*abs(p.z+4.39+.65*max(0.,1.-sq(p.x/5.8))));
  if(x>2.212){
    float d=distanceToStrip(p);
    warm+=1.44*exp(-6.8*d)+.61*exp(-8.*abs(x-3.89))+.26*exp(-12.*abs(x-2.25));
  }else{
    warm+=.49*exp(-13.*abs(abs(p.z+.07)-.92))*(.21+contact*.79);
  }
  return (base+vec3(.015,.021,.027))*nap+vec3(1.,.46,.136)*warm*(nap+.19);
}
void main(){
  vec3 n=normalize(axis),v=normalize(cameraPosition-world);
  if(dot(n,v)<0.)n=-n;
  vec3 r=reflect(-v,n);
  float edge=pow(1.-sat(dot(n,v)),4.);
  vec3 c=base;
  if(kind<.5)c*=.65+.22*n.y;
  else if(kind<1.5||kind>8.5)c=alloy(world,n,v,r,edge);
  else if(kind<2.5){
    if(local.y>.47&&local.y<.59&&length(local.xz-vec2(0.,-.30))<.047)discard;
    c=timber(world,v,n,r,edge);
  }
  else if(kind<3.5)c=velvet(world,n,v,edge);
  else if(kind<4.5)c=flooring(world,n);
  else if(kind<5.5)c=base*vec3(1.47,1.08,.96)+vec3(.24,.09,.04);
  else{
    vec2 q=world.xy;
    float down=exp(-3.*abs(q.y-3.65));
    float glow=exp(-12.*abs(abs(q.x)-.61)-14.*max(abs(q.y-2.4)-.31,0.));
    float high=1.53+2.76*sqrt(max(0.,1.-sq(q.x/3.97)));
    float arch=exp(-5.*abs(high-.10-q.y));
    float frame=exp(-11.*abs(abs(q.x)-1.418)-7.*max(q.y-3.98,0.));
    c=base*(.28+.32*down+.14*n.y+.27*grain(q*395.))+amber*(.86*glow+.34*arch+.31*frame);
    c+=vec3(.22,.15,.09)*exp(-2.*length((q-vec2(0.,3.18))*vec2(.48,1.)));
  }
  gl_FragColor=vec4(c*mix(dimmer,1.,step(4.5,kind)*step(kind,5.5)),1.);
}
`
const glazing=header+`
void main(){
  vec3 ray=normalize(world-cameraPosition),n=normalize(axis);
  float edge=1.-abs(dot(ray,n));
  float fresnel=.021+.55*pow(edge,4.);
  vec3 c=vec3(.32,.54,.73);
  float shine=.0;
  if(world.z< -3.066 && world.y<1.10 && abs(n.y)>.65){
    // Reflected strip lights seen across the thickness of the deck.
    float fall=exp(-4.*abs(world.z+4.65));
    float side=exp(-.98*abs(abs(world.x)-3.36));
    shine=fall*.34+side*.30*exp(-1.6*abs(world.z+3.45));
    float reflected=exp(-10.*abs(length(vec2(world.x/4.,(world.z+2.92)/1.29))-1.));
    shine+=.11*reflected;

    float bars=exp(-6.*abs(world.z+4.41))*(.2+.65*abs(cos(3.2*world.x)));
    shine+=.24*bars+.16*exp(-6.*abs(world.z+5.88))+.13*exp(-8.*abs(world.z+3.1));
    vec3 bounced=reflect(ray,n);
    float arch=abs(length(vec2(bounced.x,bounced.y*1.25))-.79);
    shine+=.146*exp(-190.*arch)+.046*exp(-26.*arch);
    float seat=pow(sat(.47+.53*bounced.z),5.);
    c=mix(c,vec3(.69,.17,.094),seat);
    fresnel+=.103;
  }else{
    vec3 r=reflect(ray,n);
    float v=max(.002,abs(r.y));
    vec3 hit=world+r*max(world.y-.08,0.)/v;
    shine=.21*exp(-19.*abs(abs(hit.x)-3.86))+.26*exp(-16.*abs(hit.z+3.06));
    shine*=smoothstep(.01,.21,-r.y)*step(abs(hit.x),4.)*step(abs(hit.z),3.4);
  }
  gl_FragColor=vec4(mix(c,vec3(1.,.68,.37),sat(shine*5.)),min(.7,fresnel+shine));
}
`
export function materials(){
  const noise=lattice()
  const uniforms={lattice:{value:noise},dimmer:{value:1}}
  function shader(fragmentShader:string){
    const mat=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader,side:T.DoubleSide})
    Object.assign(mat.defaultAttributeValues,{offset:[0,0,0]})
    return mat
  }
  const solid=shader(fragment)
  const glass=shader(glazing)
  glass.transparent=true
  glass.depthWrite=false
  glass.forceSinglePass=true
  const film=shader(header+`
    void main(){
      vec2 uv=local.xy/vec2(4.54,2.55375);
      float d=min(2.27-abs(local.x),1.276875-abs(local.y));
      float a=1.-smoothstep(.007,.013,d);
      vec3 c=vec3(.131,.13,.142)*(.78+.36*exp(-dot(uv,uv)*3.));
      c+=.006*grain(local.xy*690.);
      gl_FragColor=vec4(mix(c,vec3(.055,.05,.058)+vec3(.43,.39,.33)*exp(-600.*abs(d-.006)),a),1.);
    }`)
  return {solid,glass,film,noise}
}
