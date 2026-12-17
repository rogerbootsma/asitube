import * as T from 'three'
import { mesh, random, type Frame } from '../stage'

// Two staggered planet tracks and one slower sun. Homogeneous coordinates
// keep the vanishing point at infinity without requiring a longer far plane.
// Dividing by lateral yields a constant side offset and a decreasing depth.
export function orbitAt(t: number, track: 0|1|2) {
  const solar = track === 2
  const clock = solar ? t/114 + .36 : t/51 + .42 + track*.5
  const cycle = Math.floor(clock), phase = clock - cycle
  const index = solar ? cycle : 2*cycle - track
  const seed = random(7523 + index * 3571)
  const side = (index%2 ? 1 : -1) * (solar ? -1 : 1)
  const kind = (index + 5) % 5
  const width = solar ? .142 : [.185,.142,.219,.19,.16][kind]
  const lateral = .44 * phase * (.5 + .5*phase)
  const depth = 1 - 1.35*phase - 2.7*Math.pow(Math.max(0,phase-.75),2)
  const x = side * lateral
  const y = .126*depth + lateral*(solar ? .08+.19*seed() : .28+.46*seed())
  const z = -depth
  const distance = Math.hypot(x,y,z)
  const size = width * (.94+.12*seed()) * lateral / distance
  // Only illumination falls off with distance. Geometry is always opaque.
  const light = 1.16*(1-Math.exp(-4.2*lateral*lateral/(distance*distance+.036)))
    * (1 - T.MathUtils.smoothstep(phase,.76,.995))
  return { x:x/distance,y:y/distance,z:z/distance,size,kind,seed:seed()*81,
    blue: cycle%3===1,light,phase }
}

// The expensive noise is evaluated only on the small projected discs.
// Sample 3D fields on the sphere to avoid a longitude seam at the poles.
const field = `
  float hash(vec3 p){
    p=fract(p*vec3(.1031,.103,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
  }
  float noise3(vec3 p){
    vec3 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    vec3 x=vec3(1,0,0),y=x.yxz,z=x.yzx;
    return mix(mix(mix(hash(i),hash(i+x),f.x),mix(hash(i+y),hash(i+y+x),f.x),f.y),
               mix(mix(hash(i+z),hash(i+x+z),f.x),mix(hash(i+y+z),hash(i+1.),f.x),f.y),f.z);
  }
  float terrain(vec3 p){
    float v=.0,a=.53;
    for(int i=0;i<5;i++){
      if(eco && i==3)break;
      v+=a*noise3(p);
      p=p.yzx*2.08+13.4;
      a*=.49;
    }
    return v;
  }
  mat2 rotate(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
`
const disc = `
  varying vec2 p;
  uniform float time, kind, seed;
  uniform bool eco;
  ${field}
  void main(){
    float r=length(p),aa=clamp(fwidth(r),.001,.12);
    if(r>1.31)discard;
    vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));
    vec3 sun=normalize(vec3(.86,.56,.47));
    if(kind==1. || kind==3.)sun.x*=-1.;
    float light=dot(n,sun);
    vec3 air=kind==1.?vec3(1.,.39,.16):vec3(.26,.65,1.);
    float edge=exp(-abs(r-1.)*19.);
    if(r>1.+aa){gl_FragColor=vec4(air,.56*edge);return;}
    vec3 q=n;
    q.xy=rotate(.48*sin(seed))*q.xy;
    q.xz=rotate(.064*time+seed)*q.xz;
    vec3 base;
    float spec=0.;
    if(kind<1.5){
      vec3 domain=q*3.1+seed;
      float h=terrain(domain+.52*terrain(domain*1.6));
      float relief=terrain(q*19.+seed);
      if(kind<.5){
        float land=smoothstep(.48,.512,h);
        vec3 ocean=mix(vec3(.014,.095,.31),vec3(.045,.65,.73),smoothstep(.32,.54,h));
        vec3 ground=mix(vec3(.13,.34,.19),vec3(.79,.65,.38),smoothstep(.48,.76,relief));
        base=mix(ocean,ground,land);
        base=mix(base,vec3(.91,.97,1.),smoothstep(.79,.98,abs(q.y)+.16*relief));
        vec3 wind=q*6.4;
        wind.xz=rotate(.027*time+.19*sin(wind.y))*wind.xz;
        float clouds=terrain(wind+seed+terrain(wind*1.4));
        base=mix(base,vec3(1.),.9*smoothstep(.48,.69,clouds));
        spec=.52*pow(max(0.,dot(n,normalize(sun+vec3(0,0,1)))),56.)*(1.-land);
      }else{
        base=mix(vec3(.31,.081,.05),vec3(1.,.55,.29),smoothstep(.28,.78,h));
        float canyon=abs(q.y+.12+.18*sin(3.*q.x)+.31*(relief-.5));
        base*=.98+.43*(relief-.5)-.38*(1.-smoothstep(.0,.04,canyon));
        base=mix(base,vec3(.98,.85,.77),smoothstep(.87,.99,abs(q.y)+.09*h));
      }
    }else{
      vec3 storm=q-vec3(.25,-.25,.93);
      float vortex=length(storm*vec3(.89,1.8,1.));
      q.xy+=.036*sin(7.*vortex)*exp(-vortex*2.);
      float curl=exp(-vortex*3.)*sin(16.*vortex);
      float lat=q.y*31.+2.1*terrain(q*5.+seed)+.43*sin(8.*q.x)+.85*curl;
      float eddy=terrain(vec3(q.x*4.,lat*1.83,q.z*5.+seed));
      float belt=.47+.21*sin(lat)+.13*sin(2.42*lat)+.4*(eddy-.5);
      base=kind<2.5?mix(vec3(.46,.19,.085),vec3(1.,.88,.69),smoothstep(.12,.73,belt)):
                    mix(vec3(.052,.15,.44),vec3(.37,.96,.93),smoothstep(.04,.98,belt));
      if(kind<2.5){
        float eye=vortex+.038*eddy;
        base=mix(base,vec3(1.,.86,.63),.64*exp(-abs(eye-.21)*44.));
        base=mix(base,vec3(.91,.34,.15)*(.72+.18*sin(eye*83.)+.39*eddy),1.-smoothstep(.16,.22,eye));
      }
      base*=.79+.41*eddy;
    }
    float lit=pow(max(0.,light),.65);
    vec3 col=base*(vec3(.05,.074,.14)+lit)+spec;
    col+=air*(.24*edge+.41*pow(1.-n.z,2.4))*(.4+lit);
    gl_FragColor=vec4(col,1.-.44*smoothstep(1.-aa,1.+aa,r));
  }`

const sunDisc = `
  varying vec2 p;
  uniform float time,seed;
  uniform bool eco;
  ${field}
  void main(){
    float r=length(p);
    if(r>5.)discard;
    vec2 polar=p/max(.001,r);
    if(r>2.55){
      vec3 halo=mix(vec3(1.,.41,.088),vec3(.26,.64,1.),seed);
      gl_FragColor=vec4(halo,.5*exp(-r*.76)*(1.-smoothstep(3.5,5.,r)));
      return;
    }
    float granules=terrain(vec3(p*8.,time*.24));
    float loops=terrain(vec3(polar*6.+.55*granules,r*1.4-time*.37));
    // Integrate a thin, turbulent shell along the view ray. The bright
    // surface blocks the far half of the corona inside the limb.
    float volume=0.;
    if(r>.94){
      float stepZ=eco?.65:.325;
      for(int i=0;i<8;i++){
        if(eco && i==4)break;
        float z=-1.3+(float(i)+.5)*stepZ;
        vec3 samplePos=vec3(p,z);
        float radius=length(samplePos);
        float plasma=noise3(samplePos*(5.6/radius)+vec3(0.,-.18*time,.22*time));
        volume+=stepZ*plasma*exp(-abs(radius-1.)*(7.2-5.3*loops));
      }
    }
    float flare=volume*(1.-smoothstep(1.85,2.55,r));
    float core=1.-smoothstep(.96,1.03,r+.034*(granules-.5));
    vec3 hue=mix(vec3(1.,.41,.088),vec3(.26,.64,1.),seed);
    vec3 surface=mix(hue,vec3(1.,.987,.9),.61+.56*granules-.48*r*r);
    vec3 corona=hue*(.5*exp(-r*.76)+flare*(.42+loops*.9))+.36*exp(-abs(r-1.)*8.);
    float opacity=mix(min(1.,max(corona.r,corona.b)),1.,core);
    vec3 glow=mix(corona/max(.01,opacity),surface,core);
    gl_FragColor=vec4(glow,opacity*(1.-smoothstep(3.5,5.,r)));
  }`

function body(scene:T.Scene, sun:boolean) {
  const uniforms = {time:{value:0},eco:{value:false},seed:{value:0},kind:{value:0}}
  const mat = new T.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false,
    vertexShader:`varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:sun ? sunDisc : disc,
  })
  const span=sun?10:2.64
  const globe=mesh(scene,new T.PlaneGeometry(span,span),mat)
  globe.renderOrder=sun ? -7 : -6
  globe.name=sun?'Passing sun':'Passing planet'
  return globe
}

// Road and nearby sparkles use the same path in road-local metres.
export const roadPath = `
  float roadCentre(float z,float bend){
    float curve=max(z-10.,0.);
    return bend*.25*curve*curve/(curve+40.);
  }
`

function sparks(parent:T.Object3D, close:boolean, ring:T.Vector3) {
  const seed=random(close ? 6041 : 4872)
  const geo=new T.BufferGeometry()
  const count=close?320:3280
  const positions=new T.Float32BufferAttribute(Array.from({length:3*count},seed),3)
  const paths=new T.Float32BufferAttribute(new Float32Array(count*3),3)
  for(let i=0;i<count;i++){
    const a=positions.getX(i)*2*Math.PI
    const layer=positions.getY(i)*11%1
    const d=close?2.8+layer*25:14+layer*117
    const rate=close ? .034+.041*layer : .0034+.0085*layer
    paths.setXYZ(i,Math.cos(a)*d,Math.sin(a)*d*.73,rate)
  }
  geo.setAttribute('position',positions)
  geo.setAttribute('color',paths)
  const mat=new T.ShaderMaterial({
    uniforms:{time:{value:0},eco:{value:false},bend:{value:0},drop:{value:Number(close)},ringCentre:{value:ring},brightness:{value:1}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float time,drop,bend,brightness;
      attribute vec3 color;
      uniform vec3 ringCentre;
      varying vec3 hue;
      varying float glint;
      ${roadPath}
      void main(){
        float nearDust=drop;
        float t=fract(position.z+time*color.z);
        float depth=mix(168.,78.,nearDust)*(1.-t);
        // Only the distant layer uses the sky's own projection. The dust
        // inherits the highway lens, including the tilt into movie mode.
        vec2 axis=nearDust>.5 ? vec2(roadCentre(depth,bend),0.) : vec2(.085*bend,-.058)*depth;
        vec3 v=vec3(color.xy+axis,-depth);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
        glint=smoothstep(.84,.99,fract(position.x*71.));
        float scale=mix(2.4+min(7.,202./length(v)),5.+min(22.,184./length(v)),nearDust);
        gl_PointSize=scale*(1.+glint*.68);
        float pulse=.92+.08*sin(1.1*time+300.*position.z);
        hue=mix(vec3(.6,.81,1.),vec3(1.,.78,.53),step(.76,position.z))
            *brightness*pulse*mix(.76,1.3,nearDust)*smoothstep(.0,.2,t)*(1.-smoothstep(.95,1.,t));
        if(nearDust<.5 && dot(ringCentre,v)>0.){
          float limb=length(cross(normalize(v),ringCentre));
          hue*=smoothstep(.99,1.05,limb);
        }
      }`,
    fragmentShader:`varying vec3 hue;
      varying float glint;
      void main(){
        vec2 v=gl_PointCoord-.5;
        float d=dot(v,v);
        float spike=exp(-min(abs(v.x),abs(v.y))*60.-d*17.)*glint;
        gl_FragColor=vec4(hue,exp(-d*145.)+.26*exp(-d*21.)+.59*spike);
      }`,
  })
  const points=new T.Points(geo,mat)
  points.name=close?'Road sparkles':'Distant stars'
  points.frustumCulled=false
  points.renderOrder=close?-5:-9
  parent.add(points)
  return points
}

// Sample only the brightest nearby particles. Their exact GPU trajectories
// drive two soft pools of light, without adding one light per point.
function particleGlints(geometry:T.BufferGeometry) {
  const { position, color } = geometry.attributes
  const bright: {i:number; strength:number; phase:number; x:number; y:number; speed:number}[]=[]
  for(let i=0;i<position.count;i++){
    const strength=T.MathUtils.smoothstep(position.getX(i)*71%1,.84,.99)
    if(strength===0 || color.getY(i)<-2)continue
    bright.push({i, strength, phase:position.getZ(i), x:color.getX(i), y:color.getY(i), speed:color.getZ(i)})
  }
  return (time:number,bend:number,result:T.Vector3)=>{
    for (const p of bright){
      if(p.i>=geometry.drawRange.count)break
      const age=(p.phase+time*p.speed)%1
      const z=78*(1-age)
      const curve=Math.max(0,z-10)
      const side=p.x+bend*.25*curve*curve/(curve+40)
      const near=Math.abs(side)/(z+1.265)
      const pass=T.MathUtils.smoothstep(near,.31,.93)*(1-T.MathUtils.smoothstep(near,.93,1.52))
      const glow=p.strength*pass*(1-T.MathUtils.smoothstep(age,.94,1))/
        (1+.006*(p.x*p.x+p.y*p.y))
      if(side<0) result.x+=glow
      else result.y+=glow
    }
    result.x=1-Math.exp(-result.x)
    result.y=1-Math.exp(-result.y)
  }
}

export function flybys(scene:T.Scene, ring:T.Vector3, road:T.Object3D=scene) {
  const tracks=[body(scene,false),body(scene,false),body(scene,true)] as const
  const stars=sparks(scene,false,ring), particles=sparks(road,true,ring)
  const glints=particleGlints(particles.geometry)
  const light=scene.userData.flyby={
    direction:new T.Vector3(),color:new T.Color(0),cabin:new T.Vector3(),
    screen:new T.Color(0), screenRight:new T.Color(0), dim:0, halo:0,
    lowerLeft:new T.Color(0), lowerRight:new T.Color(0),
  }
  const tint=new T.Color()
  let previous=0
  const origin=new T.Vector3()
  return (f: Frame) => {
    const active=!f.reduced && !f.twilight && !f.watching
    const dt=Math.max(0,f.t-previous)
    previous=f.t
    // House lights fade more slowly than the two halves of the projector.
    // A black frame still leaves the house lights down.
    const preset=f.screenTint ?? 0
    const cinema=f.watching && !f.twilight && preset!==0
    const zones=cinema && f.screenZones
    const blend=f.reduced ? 1 : 1-Math.exp(-dt*(zones ? 6 : 4))
    const target=cinema ? (f.expanded ? 1.12 : 1) : 0
    light.dim+=(target-light.dim)*(f.reduced ? 1 : 1-Math.exp(-dt*(target ? 2.45 : 3.8)))
    if(zones) tint.fromArray(zones,0)
    else tint.setHex(cinema ? preset : 0)
    light.screen.lerp(tint,blend)
    if(zones) tint.fromArray(zones,3)
    light.screenRight.lerp(tint,blend)
    light.halo+=((cinema ? f.frameGlow ?? 0 : 0)-light.halo)*blend
    if(zones && zones.length>=30) {
      light.lowerLeft.lerp(tint.fromArray(zones,21),blend)
      light.lowerRight.lerp(tint.fromArray(zones,27),blend)
    } else {
      light.lowerLeft.copy(light.screen)
      light.lowerRight.copy(light.screenRight)
    }
    stars.visible=particles.visible=!f.twilight
    // Freeze distant stars in place, let nearby dust keep its phase. No
    // flashes on the upholstery or moving suns while watching a film.
    if (!f.watching || f.reduced) stars.material.uniforms.time.value=active?f.t:0
    particles.material.uniforms.time.value=f.reduced || f.twilight ? 0 : f.t
    particles.material.uniforms.brightness.value=f.watching ? .5 : 1
    stars.material.uniforms.bend.value=particles.material.uniforms.bend.value=f.bend
    stars.geometry.setDrawRange(0,f.eco?1690:3280)
    particles.geometry.setDrawRange(0,f.eco?160:320)
    light.cabin.set(0,0,f.twilight?0:1)
    if(active) glints(f.t,f.bend,light.cabin)
    ring.setScalar(0)
    light.color.setScalar(0)
    // The preference affects only the discs and their light. Leave both star fields running.
    for (const i of [0,1,2] as const) {
      const obj=tracks[i]
      obj.visible=false
      if(!active || f.flybys === false)continue
      const o=orbitAt(f.t,i)
      if(i===2){
        light.direction.set(o.x,o.y,o.z)
        if(o.blue) light.color.setRGB(.32,.66,1)
        else light.color.setRGB(1,.49,.155)
        const flicker=1+.073*Math.sin(f.t*1.52+o.seed)+.041*Math.sin(f.t*2.39)+.023*Math.sin(f.t*3.76)
        light.color.multiplyScalar(o.light*flicker)
      }
      if(o.size<.00015)continue
      if(i!==2 && o.kind===4){
        ring.set(o.x,o.y,o.z).multiplyScalar(1/o.size)
        continue
      }
      obj.visible=true
      obj.position.set(o.x,o.y,o.z).multiplyScalar(85)
      obj.scale.setScalar(85*o.size)
      obj.material.uniforms.kind.value=o.kind
      obj.material.uniforms.seed.value=i===2?Number(o.blue):o.seed
      obj.lookAt(origin)
      obj.material.uniforms.time.value=f.t
      obj.material.uniforms.eco.value=f.eco
    }
  }
}
