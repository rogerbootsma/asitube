import * as T from 'three'

// Light that moves. Two directional lights fall on the car, each with its own
// shadow map: the passing sun and the glow of the galaxy. Light rods sweep by,
// the road shines up from below, and the cabin gets darker when the sun is gone.
// Everything is in the car's own metres: X right, Y up, -Z ahead.
export type Lamps = {
  car: T.Object3D
  keyDir: T.Vector3
  keyTone: T.Color
  // 0 without a sun, 1 with the sun close by.
  day: number
  bounce: T.Color
  rodTone: T.Color
  // Where the next rod stands along the car, and how bright the rods are.
  rodZ: number
  rods: number
  town?: number
}
export const createLamps = (car: T.Object3D): Lamps => ({
  car, keyDir: new T.Vector3(-0.46, 0.74, 0.49).normalize(), keyTone: new T.Color(1, 1, 1), day: 0,
  bounce: new T.Color(0), rodTone: new T.Color(0), rodZ: 0, rods: 0,
})

export const lampLight = `
uniform highp sampler2DShadow keyMap,sunMap;
uniform highp sampler2D keyRaw,sunRaw;
uniform mat4 keyAt,sunAt;
uniform vec3 keyDir,keyTone,bounce,rodTone;
uniform vec4 lampSet; // rod position, rod strength, daylight, quality
// Shadows are crisp where things touch and soften with distance, as under a
// sun this large. w is the size of the light.
float shade(mat4 m,highp sampler2DShadow map,highp sampler2D raw,vec3 p,vec3 n,float w,float dither){
  vec3 q=(m*vec4(p+n*.007,1.)).xyz;
  if(lampSet.w<.5||any(lessThan(q,vec3(.004)))||any(greaterThan(q,vec3(.996))))return 1.;
  // Counts come from a setting, so Windows keeps the loops short when it compiles.
  int taps=lampSet.w<1.5?6:18,scout=lampSet.w<1.5?5:8;
  float a0=6.2832*dither,sum=0.,hits=0.;
  for(int i=0;i<scout;i++){
    float a=a0+float(i)*2.39996,r=sqrt((float(i)+.5)/float(scout))*w*.42;
    float d=textureLod(raw,q.xy+vec2(cos(a),sin(a))*r,0.).r;
    if(d<q.z-.0006){sum+=d;hits++;}
  }
  if(hits<.5)return 1.;
  // The map is 9 m deep and 3.9 m wide.
  float gap=(q.z-sum/hits)*9.;
  float blur=clamp(gap*w*.36,.0008,w*.42),lit=0.;
  for(int i=0;i<taps;i++){
    float a=a0+float(i)*2.39996,r=sqrt((float(i)+.5)/float(taps))*blur;
    lit+=textureLod(map,vec3(q.xy+vec2(cos(a),sin(a))*r,q.z-.0007-blur*.018),0.);
  }
  return lit/float(taps);
}
// A rod of light passes on each side every 30.4 metres. The door hides its
// lower part from anyone sitting inside.
vec3 rodLight(vec3 p,vec3 n,out vec3 toward){
  float dz=mod(lampSet.x-p.z+15.2,30.4)-15.2,sum=0.;
  toward=vec3(0.);
  for(int i=0;i<2;i++){
    float way=i==0?-1.:1.;
    vec3 l=vec3(way*6.05-p.x,1.5-p.y,dz);
    float t=clamp((way*.92-p.x)/l.x,.02,1.);
    float seen=way*p.x>.90?1.:way*p.x<-.95?0.:clamp((2.2-(p.y+(.79-p.y)/t))/1.7,0.,1.);
    float d2=dot(l,l);vec3 d=l*inversesqrt(d2);
    float e=seen*(.12+.88*max(0.,dot(n,d)))/(d2*.045+.35);
    e*=smoothstep(15.2,6.,abs(dz));
    sum+=e;toward+=d*e;
  }
  return rodTone*lampSet.y*sum;
}
`
// What a mirror or polished metal sees of the road: its rods, and for the
// mirrors the whole road behind with light strips, lane marks and stars.
export const mirrorView = `
vec3 passing(vec3 p,vec3 r,float rough){
  float way=r.x<0.?-1.:1.,far=(way*6.05-p.x)/(abs(r.x)<.02?.02*way:r.x);
  float dz=mod(lampSet.x-(p.z+r.z*far)+15.2,30.4)-15.2,up=p.y+r.y*far;
  float w=.05+far*(.006+rough*.55);
  return rodTone*lampSet.y*exp(-dz*dz/(w*w))*min(1.,.16/w)*smoothstep(-.3-w,.1+w,up)*(1.-smoothstep(2.1-w*.5,2.3+w,up))*3.4;
}
float spark(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
vec3 behind(vec3 p,vec3 r){
  // No rods means the drive-in at dusk.
  if(lampSet.y<=0.)return mix(vec3(.30,.085,.075),vec3(.035,.014,.055),smoothstep(-.02,.16,r.y))*(.5+.5*smoothstep(-.10,-.01,r.y));
  vec3 c=pow(textureLod(space_,turnSky*r,0.).rgb,vec3(1.7))*1.6;
  vec3 q=r*190.,id=floor(q),o=fract(q)-.5;
  c+=step(.988,spark(id))*exp(-dot(o,o)*22.)*1.2*step(0.,r.y);
  if(r.y<-.003){
    float t=-p.y/r.y,x=abs(p.x+r.x*t),z=p.z+r.z*t,aa=t*.0024;
    float inside=1.-smoothstep(5.-aa,5.+aa,x),kerb=1.-smoothstep(6.2-aa,6.2+aa,x);
    vec3 glass=roadTone*(.9+2.6*exp(r.y*7.))+pow(textureLod(space_,turnSky*vec3(r.x,-r.y,r.z),1.).rgb,vec3(1.7))*.7;
    c=mix(c*.5,glass,inside);c=mix(c,roadTone*.8+roadEdge*.12,kerb*(1.-inside));
    c+=(roadEdge+.35)*1.3*((1.-smoothstep(.04-aa,.05+aa,abs(x-4.95)))*min(1.,.09/aa)+(1.-smoothstep(.03-aa,.04+aa,abs(x-5.65)))*min(1.,.07/aa));
    float dash=(1.-smoothstep(.08-aa,.09+aa,abs(x-1.67)))*min(1.,.16/aa)*step(abs(mod(z-lampSet.x+3.8,7.6)-3.8),1.7);
    c+=vec3(1.,.62,.16)*dash*.8*smoothstep(260.,60.,t);
    c+=vec3(1.,.06,.03)*.5*exp(-pow((x-.75)*1.2,2.)-max(0.,z-4.)*.25)*step(2.5,z);
    c=mix(c,vec3(.02,.03,.05),smoothstep(120.,420.,t));
  }
  // In Neo Tokyo the street behind has shops, towers and cars that follow.
  float town=fract(lampSet.w)*4.;
  if(town>.02){
    float az=atan(r.x,r.z),el=max(0.,r.y),cell=floor(az*17.),h=(.10+.30*spark(vec3(cell,3.,1.)))*(1.-.75*exp(-az*az*5.));
    vec3 city=mix(vec3(.13,.030,.16),vec3(.018,.012,.05),smoothstep(0.,.35,el));
    vec2 g=vec2(az*150.,el*170.);
    float body=smoothstep(h+.004,h-.004,el),lit=step(.70,spark(vec3(floor(g),2.)))*step(.25,fract(g.x))*step(.3,fract(g.y));
    city=mix(city,vec3(.020,.012,.045)+mix(vec3(.9,.45,.18),vec3(.10,.55,.85),step(.5,spark(vec3(cell,7.,2.))))*lit*.55,body);
    // The shop fronts on both sides.
    float wall=r.x>0.?11.9:-27.3,far=(wall-p.x)/(abs(r.x)<1e-3?1e-3:r.x),y=p.y+r.y*far,z=p.z+r.z*far-lampSet.x;
    if(y>.12&&y<7.6&&far<420.){
      float shop=step(.5,fract(z/30.4)),bay=step(.12,fract(z/2.17)),fog=exp(-far*.012);
      vec3 warm=mix(vec3(1.,.42,.12),vec3(.12,.62,.85),r.x>0.?shop:1.-shop);
      vec3 front=vec3(.030,.018,.055)+warm*(.75*bay*step(.7,y)*step(y,2.9)+.10*exp(-abs(y-3.)*1.5));
      front+=mix(vec3(1.,.05,.42),vec3(.05,.65,1.),shop)*1.1*(1.-smoothstep(.06,.12+far*.003,abs(y-3.6-.4*shop)));
      float roof=3.9+3.2*shop;if(y<roof)city=mix(vec3(.16,.035,.17),front,fog);
    }
    if(r.y>-.004)c=mix(c,city,town);
    else{
      float t=-p.y/r.y,x=p.x+r.x*t,z=p.z+r.z*t;
      c=mix(c,mix(c*.55+vec3(.012,.006,.022),city*.8,.35),town);
      c+=town*vec3(.10,.02,.09)*exp(-pow(abs(x+8.3)-2.6,2.)*2.);
    }
    // Two cars behind us, one in each side lane.
    for(int i=0;i<2;i++){
      float a=i==0?-3.3:3.3,z=i==0?24.:41.;vec2 o=(r.xy/r.z-vec2(a-p.x,.62-p.y)/z)*z;
      float d=length(vec2(abs(o.x)-.62,o.y));
      c=mix(c,vec3(.012,.010,.022),town*(1.-smoothstep(-.05,.05,max(abs(o.x)-.92,abs(o.y+.02)-.42))));
      c+=town*vec3(1.,.95,.88)*(1.6*exp(-d*d*60.)+.16*exp(-d*3.));
    }
  }
  return c+passing(p,r,0.)*1.2;
}
`
// The same light for things that are lit per hair or per corner.
export const lampLightFast = `
uniform highp sampler2DShadow keyMap,sunMap;
uniform mat4 keyAt,sunAt,toCar;
uniform vec3 rodTone,bounce;
uniform vec4 lampSet;
float shadeFast(mat4 m,highp sampler2DShadow map,vec3 p){
  vec3 q=(m*vec4(p,1.)).xyz;
  if(lampSet.w<.5||any(lessThan(q,vec3(.004)))||any(greaterThan(q,vec3(.996))))return 1.;
  float s=0.;
  for(int i=0;i<4;i++)s+=textureLod(map,vec3(q.xy+.0045*vec2(i&1,i>>1)-.00225,q.z-.0045),0.);
  return s*.25;
}
vec3 rodFast(vec3 p,vec3 n){
  float dz=mod(lampSet.x-p.z+15.2,30.4)-15.2,sum=0.;
  for(int i=0;i<2;i++){
    vec3 l=vec3((i==0?-6.05:6.05)-p.x,1.5-p.y,dz);
    float d2=dot(l,l);
    sum+=(.16+.84*max(0.,dot(n,l*inversesqrt(d2))))/(d2*.045+.35)*smoothstep(15.2,6.,abs(dz));
  }
  return rodTone*lampSet.y*sum*smoothstep(.55,.95,p.y);
}
`

// Two shadow maps, taking turns, so only one is drawn per frame.
export function createShadows(gl: WebGL2RenderingContext) {
  const size = 2048
  const compare = gl.createSampler()!, plain = gl.createSampler()!
  for (const s of [compare, plain]) for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.samplerParameteri(s, side, gl.CLAMP_TO_EDGE)
  gl.samplerParameteri(compare, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE)
  gl.samplerParameteri(compare, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL)
  gl.samplerParameteri(compare, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.samplerParameteri(compare, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.samplerParameteri(plain, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.samplerParameteri(plain, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  const maps = [0, 1].map(() => {
    const texture = gl.createTexture()!, frame = gl.createFramebuffer()!
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT32F, size, size)
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texture, 0)
    gl.drawBuffers([gl.NONE])
    gl.readBuffer(gl.NONE)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    return { texture, frame, at: new T.Matrix4(), ready: false }
  })
  const lens = new T.OrthographicCamera(-1.95, 1.95, 1.95, -1.95, 0.5, 9.5)
  const view = new T.Matrix4(), inverse = new T.Matrix4(), up = new T.Vector3(0, 1, 0.01)
  const centre = new T.Vector3(0, 0.72, 0.1), from = new T.Vector3()
  const half = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
  lens.updateProjectionMatrix()
  let turn = 0
  return {
    maps,
    projection: lens.projectionMatrix,
    // Draws one map. `paint` gets the view from the light, for objects placed in the scene.
    update(lamps: Lamps, sun: T.Vector3, paint: (view: T.Matrix4) => void) {
      const all = !maps[0].ready
      for (let k = 0; k < (all ? 2 : 1); k++) {
        const i = lamps.day > 0.01 || all ? turn++ % 2 : 1
        const dir = i === 0 ? sun : lamps.keyDir
        from.copy(centre).addScaledVector(dir, 5)
        view.lookAt(from, centre, up).setPosition(from).invert()
        maps[i].at.multiplyMatrices(half, lens.projectionMatrix).multiply(view)
        gl.bindFramebuffer(gl.FRAMEBUFFER, maps[i].frame)
        gl.viewport(0, 0, size, size)
        gl.depthMask(true)
        gl.clear(gl.DEPTH_BUFFER_BIT)
        gl.enable(gl.POLYGON_OFFSET_FILL)
        gl.polygonOffset(1.5, 3)
        paint(view.multiply(inverse.copy(lamps.car.matrixWorld).invert()))
        gl.disable(gl.POLYGON_OFFSET_FILL)
        maps[i].ready = true
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    },
    bind() {
      for (const [unit, map, sampler] of [[8, 1, compare], [9, 0, compare], [10, 1, plain], [11, 0, plain]] as const) {
        gl.activeTexture(gl.TEXTURE0 + unit)
        gl.bindTexture(gl.TEXTURE_2D, maps[map].texture)
        gl.bindSampler(unit, sampler)
      }
      gl.activeTexture(gl.TEXTURE0)
    },
    dispose() {
      maps.forEach((m) => { gl.deleteTexture(m.texture); gl.deleteFramebuffer(m.frame) })
      gl.deleteSampler(compare)
      gl.deleteSampler(plain)
    },
  }
}
