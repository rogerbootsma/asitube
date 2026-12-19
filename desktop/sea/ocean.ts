// Standalone implementation of the supplied December 19 ocean brief. Metres, seconds, degrees.
import * as T from 'three'
export const defaults = {
  wind:7, direction:-16, fetch:12, height:1.12, swell:.19, chop:.96,
  crests:1.45, ripples:.99, whitecaps:0, sun:2.1, azimuth:-13, mist:.23, eco:false,
}
export type OceanSettings = typeof defaults & {rollingSea?:boolean}
const g=9.81, tau=2*Math.PI, rad=tau/360
const wrap=(x:number,n=tau)=>x-n*Math.floor(x/n)
function smooth(a:number,b:number,x:number){
  const u=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return u*u*(3-2*u)
}
function spectrum(s:OceanSettings) {
  const count=s.eco?64:96, U=s.wind, F=s.fetch*1000
  const peak=Math.max(22*Math.cbrt(g*g/(U*F)),.855*g/U)
  const kp=peak**2/g, length=tau/kp
  const hs=Math.min(.0016*U*Math.sqrt(F/g),.21*U*U/g)*s.height
  // This artistic response is continuous in the controls, independent of
  // camera, time and lighting. Keep the legacy demos and calm water intact.
  const roll=s.rollingSea ? 1-(1-smooth(6.4,9.55,U))*(1-smooth(.39,1.1,s.swell))*(1-smooth(.55,1.13,hs)) : 0
  const wind=s.direction*rad, low=Math.round(.32*(count-6))
  let seed=29818
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const jitter=()=>2*random()-1
  const waves=Array.from({length:count},(_,i)=>{
    const swell=i<6, j=i-6, first=j<low
    const a=first ? .42*kp:5*kp,b=first?5*kp:tau/.02
    const step=Math.log(b/a)/(first?low:count-6-low)
    const k=swell?tau/(150*.86**i):a*Math.exp(step*((first?j:j-low)+.5+.35*jitter()))
    const omega=Math.sqrt(g*k*(1+(k/367)**2))
    const r=Math.max(.56,omega/peak)
    const beta=r<.95?2.61*r**1.3:r<1.6?2.28*r**-1.3:10**(-.4+.8393*Math.exp(-.567*Math.log(r)**2))
    const u=wrap(.5+i*.6180339887+.25*jitter(),1)
    let angle=wind+(swell?(28+10*jitter())*rad:Math.atanh((2*u-1)*Math.tanh(.999*beta*Math.PI))/beta)
    const sigma=k<kp ? .07 : .09
    const boost=Math.exp(-.5*((Math.sqrt(k/kp)-1)/sigma)**2)
    const S=.0081/(2*k**3)*Math.exp(-1.25*(kp/k)**2)*3.3**boost
    let A=swell?[.55,1,.8,.5,.3,.18][i]:Math.sqrt(2*S*k*step)
    if(roll>0&&!swell){
      // Long gravity waves organise into trains. Keep the short,
      // oblique waves that break up the reflection on their shoulders.
      const band=roll*(1-smooth(2,6,k/kp))
      angle=wind+(angle-wind)*(1-.24*band)
      // A secondary wind sea folds the long front, spreading narrower
      // breakers across the sloping face without cellular intersections.
      const second=Math.exp(-.5*(Math.log(k/(3.08*kp))/.43)**2)
      angle+=roll*second*(.33*Math.sin(i*2.15)-.24)
      A*=1+roll*(1.13*second+.18*boost)
    }
    const mid=smooth(.08,.15,tau/k)*(1-smooth(1.5,2.4,tau/k))
    return {k,A,angle,omega,mid,phase:tau*random(),m:.85+.35*random()}
  })
  for(const [section,height] of [[waves.slice(0,6),s.swell],[waves.slice(6),hs*(1+.39*roll)]] as const){
    const scale=height/(4*Math.sqrt(section.reduce((v,w)=>v+w.A*w.A/2,0)))
    for(const w of section)w.A*=scale
  }
  // Solve the quadratic in the weighted tail gain, leaving long waves unchanged.
  let aa=0,ab=0,bb=0
  for(const w of waves){
    const v=(w.k*w.A)**2*.5, t=smooth(3,12,w.k/kp)
    aa+=v*t*t;ab+=v*t*(1-t);bb+=v*(1-t)**2
  }
  const target=(.003+.00512*U)*s.ripples
  const gain=Math.max(0,(Math.sqrt(Math.max(0,ab*ab+aa*(target-bb)))-ab)/Math.max(1e-12,aa))
  const shape=new Float32Array(count*4),motion=new Float32Array(count*4)
  let steep=0
  waves.forEach((w,i)=>{
    const k=w.k
    w.A*=(1+(gain-1)*smooth(3,12,k/kp))*(tau/k<.12 ? .5 : 1)*(1+.7*w.mid)
    if(tau/k>2.5)steep+=w.A*k
    const power=1+1.8*s.chop*(.3+.7*w.mid)
    shape.set([Math.sin(w.angle),-Math.cos(w.angle),k,w.A],4*i)
    motion.set([w.phase,w.m*(1+.66*roll*smooth(.3,1.3,k/kp)*(1-smooth(5,14,k/kp))),power,smooth(2,8,k/kp)],4*i)
  })
  return {waves,shape,motion,kp,length,hs,roll,q:Math.min(.9*s.chop,.92/Math.max(.0001,steep))}
}
function polar(eco:boolean){
  const rings=eco?200:320,n=eco?256:448
  const p=new Float32Array((rings*n+1)*3), index:number[]=[]
  for(let i=0;i<rings;i++){
    const r=.25*96000**(i/(rings-1))
    for(let j=0;j<n;j++){
      const a=i*n+j+1,b=i*n+(j+1)%n+1
      p.set([r*Math.cos(tau*j/n),0,r*Math.sin(tau*j/n)],3*a)
      if(!i)index.push(0,b,a)
      else index.push(a-n,b,a,b,a-n,b-n)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(p,3))
  geo.setIndex(index)
  return geo
}
const output=`
layout(location=0) out highp vec4 outColor;
#define gl_FragColor outColor
void finishColor(vec3 light){
  gl_FragColor=vec4(max(vec3(0.),light),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  float d=fract(52.982*.999996*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  gl_FragColor.rgb+=(d-.5)/255.;
}`

const wavesGL=`
uniform vec4 wave[NW], motion[NW], groups[3], cells[3];
uniform vec2 wind, gustShift;
uniform float peakK, peakLength, Q, sharp;
const float PI=3.14159265;
vec2 across(vec2 d){return vec2(-d.y,d.x);}
uvec2 pcg(uvec2 v){
  v=v*1664525u+1013904223u;
  v.x+=v.y*1664525u; v.y+=v.x*1664525u;
  v^=v>>16u;
  v.x+=v.y*1664525u; v.y+=v.x*1664525u;
  return v^(v>>16u);
}
vec4 hash4(ivec2 i){
  uvec2 a=pcg(uvec2(i)&1023u);
  return vec4(a&65535u,a>>16u)/65535.;
}
vec4 cloud(vec2 p){
  ivec2 c=ivec2(floor(p));
  vec2 u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash4(c),hash4(c+ivec2(1,0)),u.x),
             mix(hash4(c+ivec2(0,1)),hash4(c+ivec2(1)),u.x),u.y);
}
vec4 envelope(vec2 x,int i){
  vec4 n=cloud(x*groups[i].x+groups[i].yz+float(i)*17.46);
  return .08+1.75*smoothstep(.22,.78,n);
}
float gust(vec2 x){
  vec2 p=x/max(30.,2.2*peakLength)+gustShift;
  return .46+1.08*(.68*cloud(p).y+.32*cloud(p*2.+3.4).w);
}
vec2 warp(vec2 x){
  vec2 u=x/(14.+peakLength);
  return x+(1.2+.06*peakLength)*.5*(sin(mat2(.86,-.68,.64,.98)*u)+sin(mat2(-1.33,.79,.69,1.31)*u+1.74));
}
// Log-sum-exp soft minimum of squared Euclidean distances. Return height and world-space slope.
vec3 f1(vec2 x,int i){
  vec4 c=cells[i];
  float a=i==0?.12:i==1?-.21:.30;
  vec2 d=mat2(cos(a),sin(a),-sin(a),cos(a))*wind;
  float stretch=i==0?1.7:i==1?1.5:1.35;
  vec2 p=vec2(dot(d,x),dot(across(d),x)/stretch)/c.x-vec2(c.z,0.);
  ivec2 base=ivec2(floor(p));
  vec2 uv=fract(p);
  vec3 total=vec3(0.);
  for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){
    ivec2 tile=ivec2(k,j);
    vec4 h=hash4(base+tile+i*137);
    float t=c.w+6.283185*h.z;
    vec2 r=vec2(tile)+.5+.64*(h.xy-.5)+.095*vec2(cos(t),sin(t))-uv;
    total+=exp(-sharp*dot(r,r))*vec3(1.,-2.*r);
  }
  float h=-log(total.x)/sharp-(.151-.65/sharp);
  vec2 slope=(d*total.y+across(d)*(.38/stretch)*total.z)/(total.x*c.x);
  return c.y*vec3(h,slope);
}
float amp(int i,vec4 w,vec4 e0,vec4 e1,vec4 e2,float gusts){
  vec4 group=w.z<2.5*peakK?e0:w.z<18.*peakK?e1:e2;
  return w.w*group[i&3]*mix(1.,gusts,motion[i].w);
}
float phase(vec2 x,int i,vec4 w,out vec2 grad){
  float t=.11*w.z*dot(x,across(w.xy))+float(i)*2.399;
  grad=w.z*(w.xy+.11*motion[i].y*cos(t)*across(w.xy));
  return w.z*dot(x,w.xy)+motion[i].x+motion[i].y*sin(t);
}
`
const vertex=`
${wavesGL}
out vec2 rest;
centroid out vec3 world;
void main(){
  rest=cameraPosition.xz+position.xz;
  float spacing=SPACING*length(position.xz)+.02;
  vec2 x=warp(rest);
  vec4 e0=envelope(x,0),e1=envelope(x,1),e2=envelope(x,2);
  float gusts=gust(x);
  vec3 displacement=vec3(0.);
  for(int i=0;i<NW;i++){
    vec4 w=wave[i];
    if(w.z>=2.513274 || w.z*spacing>=1.2)continue;
    vec2 grad;
    float t=phase(x,i,w,grad);
    float A=amp(i,w,e0,e1,e2,gusts)*(1.-smoothstep(.45,1.2,w.z*spacing));
    displacement.xz+=w.xy*(Q*A*cos(t));
    displacement.y+=A*sin(t);
  }
  displacement.y+=f1(x,0).x*(1.-smoothstep(.04,.2,spacing/cells[0].x));
  world=vec3(rest.x,0.,rest.y)+displacement;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`

const airGL=`
uniform vec3 sun, direct, fill, sunlightTau, body;
uniform float mist, day;
const vec3 rayleigh=vec3(.0464,.1085,.2648);
const vec3 ozone=vec3(.022,.06,.003);
float hg(float g,float c){return .07957747*(1.-g*g)*pow(max(.00001,1.+g*g-2.*c*g),-1.5);}
vec3 sky(vec3 d){
  float y=min(1.,sqrt(pow(max(0.,d.y),2.)+.000149)), mu=clamp(dot(d,sun),-1.,1.);
  float m=.05*(.2+.45*mist);
  float mass=1./(y+.50572*pow(6.07995+degrees(asin(y)),-1.6364));
  vec3 layer=(rayleigh+m)*mass+ozone*inversesqrt(.01+y*y);
  vec3 phase=rayleigh*(.0596831*(1.+mu*mu))+m*(.85*hg(.92,mu)+.15*hg(.35,mu));
  vec3 transmit=exp(-sunlightTau*mix(1.,.24,sqrt(y)));
  return fill+22.*day*phase*transmit*(1.-exp(-layer))*mass/layer*exp(-.24*layer*(1.-smoothstep(.06,.32,sun.y)))/(1.+.042*hg(.92,mu));
}
float fresnel(float x){
  float a=1.333;
  float t=sqrt(1.-(1.-x*x)/(a*a));
  vec2 k=(vec2(x,a*x)-vec2(a*t,t))/(vec2(x,a*x)+vec2(a*t,t));
  return .5*dot(k,k);
}
`
const fragment=`
${output}
${wavesGL}
${airGL}
uniform float exposureHint,foam,hs;
in vec2 rest;
centroid in vec3 world;
void main(){
  vec2 x=warp(rest);
  vec2 dx=dFdx(x),dy=dFdy(x);
  float footprint=max(length(dx),length(dy));
  vec4 e0=envelope(x,0),e1=envelope(x,1),e2=envelope(x,2);
  float gusts=gust(x);
  vec2 G=vec2(0.);
  vec3 S=vec3(0.);
  float variance=0.;
  float shortHeight=0.;
  for(int i=0;i<NW;i++){
    vec4 w=wave[i];
    float fp=w.z*max(abs(dot(dx,w.xy)),abs(dot(dy,w.xy)));
    float f=1.-smoothstep(.45,1.35,fp);
    float A=amp(i,w,e0,e1,e2,gusts);
    float ak=A*w.z;
    variance+=.35*ak*ak*(1.-f*f);
    if(f<=0.)continue;
    vec2 grad;
    float t=phase(x,i,w,grad);
    float sn=sin(t),cn=cos(t);
    if(w.z<2.513274){
      G+=f*A*cn*grad;
      S+=f*Q*ak*sn*w.xxy*w.xyy;
    }else{
      float p=motion[i].z;
      float u=max(.00001,.5+.5*sn);
      float a=pow(u,p-1.);
      G+=f*A*sqrt(p)*cn*a*grad;
      shortHeight+=f*A*(2.*u*a-1.)*inversesqrt(p);
    }
  }
  for(int i=0;i<NC;i++){
    float f=1.-smoothstep(.04,.2,footprint/cells[i].x);
    if(f>0.){
      vec3 cell=f1(x,i);
      G+=f*cell.yz;
      if(i!=0)shortHeight+=f*cell.x;
    }
  }
  float J=(1.-S.x)*(1.-S.z)-S.y*S.y;
  vec3 N=normalize(vec3(-G.y*S.y-(1.-S.z)*G.x,J,-S.y*G.x-G.y*(1.-S.x)));
  vec3 V=normalize(cameraPosition-world);
  float nv=max(.0001,dot(N,V)),nl=max(0.,dot(N,sun));
  vec3 R=reflect(-V,N);
  float dark=mix(1.,.45,clamp(-5.*R.y,0.,1.));
  R.y=max(0.,R.y);
  float F=fresnel(nv);
  vec3 col=mix(body,sky(normalize(R))*dark,F);
  vec3 H=normalize(V+sun);
  float a2=.012*.012+2.*variance;
  float nh=clamp(dot(N,H),0.,1.);
  float denom=(1.-nh*nh)+a2*nh*nh;
  float D=a2/(PI*denom*denom);
  float vis=.5/max(.000001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
  vec3 spec=direct*D*vis*fresnel(max(0.,dot(V,H)))*nl;
  float s=max(.0000001,max(spec.x,max(spec.y,spec.z))), limit=1.5/exposureHint;
  col+=spec*(limit*(1.-exp(-s/limit))/s);
  float back=pow(max(0.,dot(-V,sun)),4.);
  float crest=smoothstep(0.,max(.08,hs*.5),world.y+shortHeight);
  col+=vec3(.03,.15,.24)*direct*back*crest*(1.-F)*.075*smoothstep(.03,.25,nl);
  float white=foam*(1.-smoothstep(.28,.65,J))*crest;
  col=mix(col,(direct*.3+fill)*.72,clamp(white,0.,1.));
  float dist=length(cameraPosition-world);
  vec2 direction=-V.xz/max(length(V.xz),.0001);
  vec3 horizon=sky(normalize(vec3(direction.x,.012218,direction.y)));
  float fog=1.-exp(-dist*(2.2e-5+1.1e-4*mist));
  float rim=(1.-smoothstep(.00045,.0022,abs(V.y)))*smoothstep(100.,500.,dist);
  finishColor(mix(col,horizon,max(rim,max(fog,smoothstep(17000.,23990.,dist)))));
}`

const rgb=(r:number,g:number,b:number)=>new T.Vector3(r,g,b)
const ray=[.0464,.1085,.2648],oz=[.022,.06,.003]
const airMass=(y:number)=>1/(y+.50572*(6.07995+Math.asin(y)/rad)**-1.6364)
function lighting(s:OceanSettings){
  const el=rad*s.sun,az=rad*s.azimuth, y=Math.max(0,Math.sin(el))
  const ySun=y
  const sun=rgb(Math.cos(el)*Math.sin(az),Math.sin(el),-Math.cos(el)*Math.cos(az))
  const m=.05*(.2+.45*s.mist),day=smooth(-5,.4,s.sun)
  const tau=ray.map((v,i)=>(v+m)*airMass(y)+oz[i]/Math.sqrt(.01+y*y))
  const direct=new T.Vector3().fromArray(tau.map(x=>22*day*Math.exp(-x)))
  const fill=rgb(.0034,.0056,.0135).multiplyScalar(22*(.08+day))
  const hg=(g:number,c:number)=>.07957747*(1-g*g)/(1+g*g-2*c*g)**1.5
  const sky=(d:T.Vector3)=>{
    const y=Math.min(1,Math.hypot(d.y,.0122)),c=d.dot(sun),mass=airMass(y)
    return new T.Vector3().fromArray(ray.map((v,i)=>{
      const depth=(v+m)*mass+oz[i]/Math.sqrt(.01+y*y)
      const phase=v*.0596831*(1+c*c)+m*(.85*hg(.92,c)+.15*hg(.35,c))
      return 22*day*phase*Math.exp(-tau[i]*(1-.76*Math.sqrt(y)))*(1-Math.exp(-depth))*mass/depth*Math.exp(-.24*depth*(1-smooth(.06,.32,ySun)))/(1+.042*hg(.92,c))
    })).add(fill)
  }
  const body=sky(rgb(0,1,0)).multiplyScalar(Math.PI).addScaledVector(direct,y).multiply(rgb(.006,.014,.036)).divideScalar(Math.PI)
  return {sun,direct,fill,sunlightTau:new T.Vector3().fromArray(tau),body,mist:s.mist,day,sky}
}
export class ProceduralOcean {
  readonly object=new T.Group()
  private settings:OceanSettings
  private sea:T.Mesh<T.BufferGeometry,T.ShaderMaterial>
  private sky:T.Mesh<T.PlaneGeometry,T.ShaderMaterial>
  private spec:ReturnType<typeof spectrum>
  private light:ReturnType<typeof lighting>
  private elapsed=0
  private exposure=1
  private u:Record<string,T.IUniform>={}
  constructor(options:Partial<OceanSettings>={}){
    this.settings={...defaults,...options}
    this.light=lighting(this.settings)
    this.spec=spectrum(this.settings)
    const material=(vertexShader:string,fragmentShader:string)=>new T.ShaderMaterial({
      uniforms:this.u,glslVersion:T.GLSL3,vertexShader,fragmentShader})
    this.sea=new T.Mesh(polar(this.settings.eco),material(vertex,fragment))
    this.sky=new T.Mesh(new T.PlaneGeometry(2,2),material(`
      out vec3 dir;
      void main(){
        dir=vec3(position.xy/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.)*mat3(viewMatrix);
        gl_Position=vec4(position.xy,1.,1.);
      }`,`
      ${output}
      ${airGL}
      in vec3 dir;
      void main(){
        vec3 d=normalize(dir);
        vec3 c=sky(d.y<.012218?normalize(vec3(d.x,.012218,d.z)):d);
        float disk=1.-smoothstep(.0041,.0052,length(d-sun));
        finishColor(c+direct*(disk*180.+1.9*exp(-65.*length(d-sun))));
      }`))
    this.sky.material.depthWrite=false
    this.sky.renderOrder=1
    this.sea.frustumCulled=this.sky.frustumCulled=false
    this.object.add(this.sea,this.sky)
    this.refresh()
  }
  private refresh(){
    const s=this.settings,b=this.spec,L=b.length
    const {sky,...lights}=this.light
    const values={...lights,peakK:b.kp,peakLength:L,Q:b.q,rolling:b.roll,sharp:5+25*Math.min(1,s.chop/1.4),
      wind:new T.Vector2(Math.sin(s.direction*rad),-Math.cos(s.direction*rad)),
      wave:b.shape,motion:b.motion,groups:new Float32Array(12),cells:new Float32Array(12),
      gustShift:new T.Vector2(),hs:b.hs,foam:s.whitecaps,exposureHint:this.exposure}
    for(const [key,value] of Object.entries(values))this.u[key]={value}
    this.sea.material.defines={NW:b.waves.length,NC:s.eco?2:3,SPACING:s.eco?'0.058':'0.036'}
    this.sync()
  }
  private sync(){
    const s=this.settings,b=this.spec,t=this.elapsed,L=b.length
    const d=this.u.wind.value
    for(let i=0;i<3;i++){
      const group=[2.6*L,.55*L,Math.max(.07*L,.3)][i]
      const k=.5*Math.sqrt(g*group/tau)*t/group
      const cell=Math.max(.25,[.30,.115,.042][i]*L)
      const h=s.crests*Math.max(.15,s.chop)*cell*[.17,.14,.10][i]*Math.sqrt(s.height)
      const a=Math.min(h,[.75*b.hs,.5*b.hs,Infinity][i])
      this.u.groups.value.set([1/group,wrap(-d.x*k,1024),wrap(-d.y*k,1024),0],4*i)
      // Attenuate after the height cap so neither large displacement nor
      // fragment normals can retain a strong F1 pattern in a gale.
      const amplitude=a*(1-b.roll*[.95,.85,.58][i])
      this.u.cells.value.set([cell,amplitude,wrap(Math.sqrt(g*cell/tau)*t/cell,1024),wrap(.22*Math.sqrt(tau*g/cell)*t)],4*i)
    }
    const offset=-t*s.wind/Math.max(30,2.2*L)
    this.u.gustShift.value.set(wrap(d.x*offset,1024),wrap(d.y*offset,1024))
  }
  setSettings(patch:Partial<OceanSettings>){
    const wasEco=this.settings.eco
    Object.assign(this.settings,patch)
    const s=this.settings
    s.wind=Math.max(.5,s.wind);s.fetch=Math.max(.1,s.fetch);s.height=Math.max(0,s.height)
    if(wasEco!==s.eco){
      this.sea.geometry.dispose()
      this.sea.geometry=polar(s.eco)
      this.sea.material.needsUpdate=true
    }
    if(Object.keys(patch).some(k=>!['mist','sun','azimuth','whitecaps','crests'].includes(k))){
      this.spec=spectrum(s)
      this.spec.waves.forEach((w,i)=>this.spec.motion[i*4]=w.phase=wrap(w.phase-w.omega*this.elapsed))
    }
    this.light=lighting(s)
    this.refresh()
  }
  update(dt:number,_camera:T.Camera){
    this.elapsed+=dt
    const b=this.spec
    for(let i=0;i<b.waves.length;i++){
      const w=b.waves[i]
      w.phase=wrap(w.phase-w.omega*dt)
      b.motion[4*i]=w.phase
    }
    this.sync()
  }
  exposureFor(camera:T.PerspectiveCamera){
    camera.updateMatrixWorld()
    const {sky,body}=this.light
    let log=0
    for(let j=0;j<5;j++)for(let i=0;i<7;i++){
      const d=rgb((i-3)/3.5,(j-2)/2.5,.5).applyMatrix4(camera.projectionMatrixInverse).transformDirection(camera.matrixWorld)
      const down=d.y<0
      d.y=Math.abs(d.y)
      const v=d.y,c=sky(d)
      if(down){
        const n=1.333,t=Math.sqrt(1-(1-v*v)/(n*n))
        const f=.5*(((v-n*t)/(v+n*t))**2+((n*v-t)/(n*v+t))**2)
        c.lerp(body,1-f)
      }
      log+=Math.log(Math.max(.000001,.2126*c.x+.7152*c.y+.0722*c.z))
    }
    return .036/Math.exp(log/35)
  }
  setExposureHint(v:number){this.u.exposureHint.value=this.exposure=Math.max(.0001,v)}
  dispose(){
    for(const m of [this.sky,this.sea]){m.removeFromParent();m.geometry.dispose();m.material.dispose()}
  }
}
