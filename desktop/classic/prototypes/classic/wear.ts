import * as THREE from 'three'
import { cabinShader } from '../../shaders/cabin'
import { bake, hideLayers } from '../../shaders/hides'
import { styleOf, styles, type Style } from '../../venues/styles'
import { lightGLSL, withDistance } from './light'
import { woodGLSL } from './wood'

// ---------------------------------------------------------------------------
// Seat covers. The Cadillac's interior styles are formulas over a point on the
// upholstery, so they fit a cinema seat too. This file takes the formulas as
// they are, and lights them with the cinema's own light. New Cadillac styles
// turn up here by themselves. The house velvet is the one cover made for here.
// ---------------------------------------------------------------------------
export type Cover = { name: string; group: string; note: string; tint: boolean; shades: string[]; swatch: string }
const velvet: Style = {
  ...styles.leather, name: 'House velvet', note: 'Pressed scrollwork, any color', tint: true, main: 0xb00a1c, second: 0x3a0508, thread: 0xd21a2c,
  carpet: 0x1a0f1c, metal: 0xb8b4b0, power: 0, swatch: 'linear-gradient(135deg,#d3182c,#5c0610)',
}
const plush: Style = { ...velvet, name: 'Corduroy', note: 'Soft round wales, any color', swatch: 'repeating-linear-gradient(90deg,#b5121f 0 4px,#6c0911 4px 6px)' }
// Smooth, waxed hide with a deep shine. Made for the light of the film.
const lounge: Style = { ...velvet, name: 'Cinema leather', note: 'Pleated hide with twin stitching, mirrors the film, any color', thread: 0xe6c79a, swatch: 'repeating-linear-gradient(90deg,#0000 0 9px,#0006 10px 11px),linear-gradient(160deg,#a8323c,#5c0f18)' }
const own: Record<string, Style> = { velvet, lounge, corduroy: plush }
export const lookOf = (id: string, shade?: string) => own[id] ?? styleOf(id, shade)
const groupNames: Record<string, string> = { signature: 'Signature', eras: 'Decades', pastel: 'Pastel', yarn: 'Yarn', living: 'Living', cozy: 'Cozy', comedy: 'Comedy' }
export const covers: Record<string, Cover> = Object.fromEntries(
  [...Object.entries(own), ...Object.entries(styles)].map(([id, s]) => [id, {
    name: s.name, group: own[id] ? 'House' : groupNames[s.category] ?? 'More', note: s.note, tint: !!s.tint, shades: Object.keys(s.shades ?? {}), swatch: s.swatch,
  }]),
)
// Saddle stitching: thick waxed thread, each stitch lying a little askew and
// sinking into its holes. Far away it settles into one fine line.
const stitch = `
void twin(inout Skin m,float across,float run,vec3 way,float px,float close){
  const float pitch=.0098,half2=.0031,r=.00125;
  float k=run/pitch,id=floor(k),t=(fract(k)-.5)*pitch;
  across+=t*.10;
  float len=length(vec2(max(0.,abs(t)-half2),across));
  float on=1.-smoothstep(r-px,r+px,len),far=smoothstep(.0009,.0026,px);
  float merged=(1.-smoothstep(r-px,r+px,abs(across)))*min(1.,2.*r/max(px,1e-5))*.60;
  float show=mix(on,merged,far),hole=1.-smoothstep(.0003,.0013,length(vec2(abs(t)-.00455,across)));
  float shadow=exp(-max(0.,len-r)/.0011)*(1.-on)*(1.-far);
  m.base*=1.-.55*shadow;m.base*=1.-.75*hole*(1.-on)*(1.-far);
  float ply=.80+.20*sin((t*1.1+across*2.6)*5200.)*close;
  m.base=mix(m.base,thread*ply*(.90+.16*hash(vec3(id,3.,1.))),show);
  vec3 dome=way*clamp(across/r,-1.,1.)*.9*on*(1.-far);
  m.bump=mix(m.bump,dome,on*(1.-far));coatBump*=1.-show;
  m.coat*=1.-.92*show;m.rough=mix(m.rough,.60,show);m.sheen+=thread*.10*show;
}
`
const cloths: Record<string, string> = {
  velvet: `
  if(soft){
    // Pressed scrollwork: raised pile between flattened lines.
    vec2 u=cloth()/.26;
    vec4 t=texture(scroll,u);
    float px=length(fwidth(u)),fine=1.-smoothstep(.010,.055,px);
    float nap=fbm(restPoint*vec3(7.,9.,7.)),brush=smoothstep(.30,.72,nap);
    vec3 s=lift(t.rg*2.-1.);
    m.bump+=1.25*fine*s;
    vec2 d;m.bump+=.30*hide(4.,.03,d);
    float up=mix(.45,t.b,fine);
    m.base*=(.80+.34*up)*(.74+.42*brush)*(.92+.16*d.x);
    m.sheen=(diffuse*1.35+.006)*(.60+.55*up)*(.65+.6*brush);
    m.rough=.92;
    // Handled edges shine, and the seam is piped in the same cloth.
    m.base*=1.-.55*exp(-pow((work.y-.004)/.0022,2.));
    m.sheen+=diffuse*.35*tex.x;
  }`,
  lounge: `
  if(soft){
    float px=length(fwidth(restPoint))*.6,close=1.-smoothstep(.0005,.0024,px),mid=1.-smoothstep(.0012,.0060,px);
    float x=restPoint.x-.414;int face=facing();
    // The hide: large and small pebbles with fine valleys between them.
    vec2 d,e;vec3 big=hide(0.,.098,d),small=hide(0.,.043,e);
    vec3 grain=big*.62+small*.34;
    float valley=mix(.80,d.y*(.55+.45*e.y),mid),tone=fbm(restPoint*7.),sit=fbm(restPoint*vec3(4.,5.,4.));
    m.bump+=grain*mix(.35,.95,close);
    coatBump+=grain*mix(.10,.44,close)-.35*slopeOf(.0050*sit);
    m.base=diffuse*(1.12+.46*tone)*mix(.55,1.06,valley);
    // Polish worn into the crowns and edges, dye left standing in the hollows.
    m.base=mix(m.base,m.base*1.35+.008,.55*tex.x+.18*smoothstep(.5,.8,sit));
    m.rough=.52;m.coat=.72;m.sheen=vec3(0.);
    coatRough=mix(.40,.31,close)-.06*smoothstep(.45,.8,sit)+.08*(1.-valley);
    // Small puckers where the thread pulls the hide in.
    float pull=exp(-work.y/.017)*mid,pk=noise3(vec3(work.z*62.,work.y*16.,zone*3.));
    pk=pow(1.-abs(2.*pk-1.),3.);
    m.base*=1.-.16*pull*pk;
    vec3 pucker=slopeOf(-.00045*pk*pull);m.bump-=pucker;coatBump-=.8*pucker;
    bool flank=zone==4.&&abs(restAxis.x)>.9;
    if(face==0&&zone==0.||face==1&&zone==1.||face==0&&zone==18.||flank){
      // A panel let into the middle. On the back and the seat it is sewn in soft
      // pleats that run on from one to the other. The rear stays plain.
      bool pleated=zone<2.;
      vec2 u=flank?vec2(restPoint.z+.325,restPoint.y-.335):zone==0.?vec2(x,restPoint.y-.585):zone==1.?vec2(x,restPoint.z+.235):vec2(x,restPoint.y-.60),h=flank?vec2(.262,.195):zone==0.?vec2(.252,.188):zone==1.?vec2(.252,.338):vec2(.315,.405);
      float R=pleated?.040:.085;
      vec2 q=abs(u)-h+R,out2=sign(u)*(q.x>0.&&q.y>0.?normalize(q):q.x>q.y?vec2(1.,0.):vec2(0.,1.));
      float s=length(max(q,0.))+min(max(q.x,q.y),0.)-R;
      float run=q.x>0.&&q.y>0.?atan(q.y,q.x)*R:q.x>q.y?u.y:u.x;
      // Both edges of the seam roll over into it.
      float roll=exp(-abs(s)/.0052);vec2 dip=out2*sign(s)*roll;
      if(pleated){
        float in2=smoothstep(-.004,-.030,s),w=h.x/3.,f=fract((u.x+h.x)/w)-.5,g=(.5-abs(f))*w;
        float bow=-f*2.*(.35+.65*pow(abs(f*2.),2.5));
        vec2 puff=vec2(-bow*.62*in2,0.);
        m.bump+=lift(puff);coatBump+=lift(puff)*.92;
        float line2=exp(-g/.0030)*in2;
        m.base*=1.-.62*line2;m.coat*=1.-.7*line2;coatRough+=.10*exp(-g/.010)*in2;
        // Where people sit, short soft creases cross the pleats.
        if(zone==1.){
          float lane=floor((u.x+h.x)/w),v=u.y*46.+1.1*sin(f*3.1+lane*2.3)+lane*7.7,row2=floor(v);
          float there=step(.80,hash(vec3(row2,lane,4.)))*smoothstep(.30,-.06,u.y+.05)*mid;
          float c2=(fract(v)-.5)/46.,soft2=there*(1.-smoothstep(.10,.46,abs(f)));
          float ridge=exp(-pow(c2/.0021,2.))*soft2;
          m.base*=1.-.10*ridge;vec3 cs=lift(vec2(0.,c2/.0021*ridge*.26));m.bump+=cs;coatBump+=cs*.8;
        }
      }
      m.base*=1.-.60*exp(-abs(s)/.0018);
      m.bump-=lift(dip)*.85;coatBump-=lift(dip)*.75;
      twin(m,abs(s)-.0074,run,lift(out2*sign(s)),px,close);
    }
    // The seam round every cushion, stitched on both sides.
    float seam=work.y;vec3 way=slopeOf(seam);
    if(seam<.028){
      m.base*=1.-.58*exp(-seam/.0018);m.coat*=1.-.5*exp(-seam/.0022);
      float jump=length(slopeOf(work.z));
      if(jump<1.7&&(zone!=2.||abs(normalize(restAxis).z)>.86))twin(m,seam-.0072,work.z,way,px,close);
    }
  }`,
  corduroy: `
  if(soft){
    vec2 u=cloth(),d;
    float px=pix()*1.8,rib=u.x/.0062,see=1.-smoothstep(.0009,.0030,px),c=cos(6.28318*rib);
    m.base*=1.-.42*see*(.5-.5*c);
    m.bump+=lift(vec2(-.75*see*sin(6.28318*rib),0.))+.35*hide(4.,.03,d);
    m.sheen=(diffuse*.95+.008)*(.55+.45*c*see);m.rough=.9;
    m.base*=.8+.35*fbm(restPoint*11.);
    sew(m,.7);
  }`,
}

const header = `precision highp float;
precision highp int;
#define texture2D texture
#define varying in
`
// The part of the car's shader before its lighting, and the chosen pattern.
function pattern(id: string) {
  const all = cabinShader(own[id] ? 'leather' : id)
  const split = all.indexOf('void main(){'), from = all.indexOf('bool firm=', split), to = all.indexOf('if(zone==20.){', from)
  if (split < 0 || from < 0 || to < 0) throw Error('The Cadillac shader changed shape. See prototypes/classic/wear.ts')
  const swap = (s: string, a: string, b: string) => { if (!s.includes(a)) throw Error('Cadillac shader: missing ' + a); return s.replace(a, b) }
  let head = all.slice(0, split)
  head = swap(head, 'varying vec3 restPoint,restAxis,P,axis,work;', 'in vec3 restPoint;centroid in vec3 restAxis,axis,world;in vec4 sewn;flat in vec3 diffuse,eye;flat in float zone;flat in vec4 state;\n#define P restPoint\n#define work vec3(sewn.x,max(sewn.y,0.),sewn.z)')
  head = swap(head, 'varying vec2 tex;', '#define tex clamp(sewn.wx,0.,1.)')
  head = swap(head, 'uniform float zone,time,', 'uniform float time,')
  head = swap(head, 'uniform vec3 eye,diffuse,thread,', 'uniform vec3 thread,')
  head = swap(head, 'vec3 space(vec3 r,float rough){', `${lightGLSL}
uniform sampler2D scroll;uniform vec3 woodTone;
${woodGLSL}
vec3 around,coatBump=vec3(0.);float coatRough=.08;
vec3 space(vec3 r,float rough){return roomSpace(world,r,rough,around);}
vec3 carSpace(vec3 r,float rough){`)
  if (id === 'lounge') head += stitch
  head = swap(head, 'return (dFdx(f)*r1+dFdy(f)*r2)/(abs(d)<1e-12?1e-12:d);', `// Seen edge-on a pixel spans too much hide to hold a slope: fade it out, and cap it.
  float flat2=abs(d)/max(1e-20,length(dx)*length(r1));
  vec3 s=(dFdx(f)*r1+dFdy(f)*r2)/(abs(d)<1e-14?1e-14:d);
  return s*smoothstep(.02,.12,flat2)/max(1.,length(s)/1.2);`)
  let body = all.slice(from, to)
  if (own[id]) body = body.slice(0, body.lastIndexOf('else if(zone==15.)')) + 'else if(zone==15.)m.rough=.9;\n' + cloths[id]
  // Some styles bring their own trim. The others get the cinema's walnut.
  const trim = /zone==7\./.test(body.slice(body.lastIndexOf('else if(zone==15.)')))
  return { head, body, trim }
}
const vertex = `precision highp float;precision highp int;
in vec3 position,normal,kind;in vec4 work;
uniform mat4 projectionMatrix,viewMatrix;uniform vec3 cameraPosition;
uniform highp sampler2D seats;uniform highp sampler2D order;
uniform int layers,base;uniform float furLength,time;uniform vec3 woodTone;
// Patterns are measured from pixel to pixel, so what they are drawn from must run
// evenly over the pixels. Centroid steps aside at every triangle edge, and slopes
// taken from it burst into sparks. Only light and normals keep it.
out vec3 restPoint;centroid out vec3 restAxis,axis,world;out vec4 sewn;out float lay;
flat out vec3 diffuse,eye;flat out float zone;flat out vec4 state;
invariant gl_Position;
void main(){
  int id=int(texelFetch(order,ivec2(base+gl_InstanceID/layers,0),0).x+.5);
  vec4 at=texelFetch(seats,ivec2(id,0),0),to=texelFetch(seats,ivec2(id,1),0),from=texelFetch(seats,ivec2(id,2),0);
  state=texelFetch(seats,ivec2(id,3),0); // fold, glow, chosen, and which sides are free: 1 right, 2 left
  float n=float(gl_InstanceID%layers);
  lay=layers>1?n/float(layers-1):0.;
  vec3 p=position,q=normal;
  zone=kind.x;
  if(layers>1&&zone!=9.&&zone!=15.&&zone!=12.&&zone!=7.){
    float h=lay*furLength;
    vec3 comb=vec3(.55*sin(p.x*13.+p.y*9.),-.85,.45*cos(p.z*11.+p.y*7.));
    comb+=.16*vec3(sin(time*.9+p.y*8.+at.x),0.,cos(time*.7+p.x*9.+at.z));
    p+=q*h*(1.-.22*lay)+comb*h*lay*.62;
  }
  if(kind.y>.5&&state.x>0.){
    // The cushion tips up.
    float a=-state.x*1.28,c=cos(a),s=sin(a);
    vec2 h=vec2(.40,-.06),r=p.yz-h;p.yz=h+vec2(c*r.x-s*r.y,s*r.x+c*r.y);q.yz=vec2(c*q.y-s*q.z,s*q.y+c*q.z);
  }
  if(kind.z>.5&&mod(state.w,2.)<.5)p=vec3(0.,.3,0.);
  restPoint=position+vec3(.414,0.,0.);restAxis=normal;
  axis=q;world=p+at.xyz;sewn=work;
  // No neighbour, no shadow of one: the outside of a row stands in the open.
  if(zone==4.&&(position.x>.46&&mod(state.w,2.)>.5||position.x<-.46&&state.w>1.5))sewn.x=max(sewn.x,mix(.30,1.,smoothstep(.04,.40,position.y))*smoothstep(.1,.7,abs(normal.x)));
  eye=cameraPosition-at.xyz+vec3(.414,0.,0.);
  diffuse=kind.x==7.?woodTone:mix(from.rgb,to.rgb,at.w);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
// Lacquered walnut on the arms: grain runs forwards, then down over the front.
const walnutArm = `if(zone==7.){
    m.base=walnut(work.w2,work.z,floor(world.x*2.+.5)+7.*floor(world.z+.5),woodTone,silk);
    m.rough=.42;m.metal=0.;m.coat=.85;m.sheen=vec3(0.);m.glow=vec3(0.);m.bump=vec3(0.);
  }`.replace('work.w2', 'sewn.w')
const depthOnly = 'precision highp float;void main(){}'
const lit = `
out vec4 pixel;
// A bump may lean away from the eye, but never past its edge.
vec3 toward(vec3 n,vec3 v){float k=dot(n,v);return k<.06?normalize(n+v*(.06-k)):n;}
void main(){
  bool soft=zone<=5.||zone==16.||zone==18.;
  BODY
  vec3 V=normalize(cameraPosition-world),rest=normalize(restAxis);
  m.bump=clamp(m.bump,vec3(-1.4),vec3(1.4));coatBump=clamp(coatBump,vec3(-1.1),vec3(1.1));
  // The tipped cushion turns its pattern with it.
  vec3 smoothN=normalize(axis),b=m.bump-dot(m.bump,rest)*rest;
  if(state.x>0.&&abs(smoothN.y-rest.y)+abs(smoothN.z-rest.z)>.001)b*=.0;
  vec3 N=normalize(smoothN+b);
  if(!gl_FrontFacing){N=-N;smoothN=-smoothN;}
  N=toward(N,V);
  float nv=clamp(dot(N,V),.02,1.),cn=clamp(dot(smoothN,V),.02,1.),hollow=ao*mix(.55,1.,ao);
  if(zone==15.){
    m.base=vec3(.006);m.sheen=vec3(0.);m.coat=0.;m.metal=0.;m.glow=vec3(0.);
    if(restPoint.y>.6){
      // The cup holder: this disc is a window into a well 8 cm deep. A line of
      // light runs round its foot.
      vec2 o=restPoint.xz-vec2(restPoint.x>.414?.864:-.036,-.54);vec3 d=-V;d.y=min(d.y,-.02);
      float a=dot(d.xz,d.xz)+1e-6,h=dot(o,d.xz),t=(-h+sqrt(max(0.,h*h-a*(dot(o,o)-.00172))))/a,deep2=-d.y*t;bool foot=deep2>.08;
      if(foot){t=-.08/d.y;deep2=.08;}
      float r=length(o+d.xz*t)/.0415,shade=1.-deep2/.08;
      m.base=vec3(.30,.19,.085)*(foot?.03:.05+.75*shade*shade*shade);
      m.glow=(lampTone+vec3(.12,.05,0.))*stairs*(foot?.11*pow(clamp(r,0.,1.),5.):.55*exp(-pow((deep2-.074)/.005,2.))+.05*exp(-(.08-deep2)/.014));
    }
  }
  if(zone==9.){m.base=vec3(.78,.55,.29);m.metal=1.;m.rough=.34;m.bump=vec3(0.);m.glow=vec3(0.);}
  float silk=0.;
  WALNUT
  Light l=lightAt(world+smoothN*.13,true);
  vec3 e=matte(l,N)+doorLight(world,N),all=mean(l),R=reflect(-V,N);
  around=matte(l,R)*(m.metal>.5?.55:.35);
  if(zone==9.||zone==7.){vec3 bend=fwidth(smoothN);float more=min(.45,dot(bend,bend)*.8);m.rough=min(.85,sqrt(m.rough*m.rough+more));m.coat*=1.-more;}
  vec3 F0=mix(vec3(.04),m.base,m.metal),body=m.base*(1.-m.metal);
  vec3 col=body*e*hollow;
  // Pile catches light that grazes it, from any side.
  if(zone==7.)col*=1.+.55*silk*(.4+V.x*2.);
  float fuzz=pow(1.-nv,2.2);
  col+=m.sheen*(fuzz*1.9+.07)*(all*1.1+e*.55)*hollow;
  float open=smoothstep(.05,.7,ao);
  if(m.rough<.6||m.metal>.3){
    float f=pow(1.-nv,5.);
    vec3 F=F0+(max(vec3(1.-m.rough),F0)-F0)*f*(1.-.85*m.coat);
    col+=F*min(roomSpace(world,R,m.rough,around),vec3(12.))*open;
  }
  if(m.coat>.02){
    vec3 cb=coatBump-dot(coatBump,rest)*rest,n2=toward(normalize(smoothN+(state.x>0.?vec3(0.):cb)),V);
    // Bumps too small for the pixel blur the reflection instead of sparking.
    vec3 jump=fwidth(n2);coatRough=min(.8,sqrt(coatRough*coatRough+min(.35,dot(jump,jump)*.5)));
    vec3 r=reflect(-V,n2);float c=.045+.955*pow(1.-clamp(dot(n2,V),.02,1.),5.)*(1.-coatRough);
    col*=1.-.5*c*m.coat;
    col+=m.coat*c*min(roomSpace(world,r,coatRough,matte(l,r)*.3),vec3(9.))*open;
  }
  col+=m.glow*GLOW;
  // A tip runs through the house as a wave of gold.
  col+=state.y*(vec3(1.,.62,.22)*(.04+.8*pow(1.-cn,2.)+.7*exp(-work.y/.004)*step(work.y,.03)));
  if(state.z>0.){
    float edge=pow(1.-cn,2.2)+.8*exp(-work.y/.003)*step(work.y,.03);
    col+=state.z*vec3(.75,.88,1.)*(edge*.16+.004);
  }
  if(any(isnan(col))||any(isinf(col)))col=vec3(0.);
  pixel=vec4(clamp(col,0.,24.),1.);
}`

// Leather, weave and the other base textures of the Cadillac, drawn once. First
// the height, then the slope from it: one look at the pattern per pixel, where
// the car takes five. Windows drivers needed six seconds for those five. Each
// fabric has a shader of its own, made when the first seat wears it.
function createTiles(renderer: THREE.WebGLRenderer, size: number) {
  let disposed = false
  const target = new THREE.WebGLArrayRenderTarget(size, size, hideLayers.length, {
    depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter,
    wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 8,
  })
  const rough = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })
  const flat = 'precision highp float;in vec3 position;void main(){gl_Position=vec4(position,1.);}', quad = new THREE.PlaneGeometry(2, 2), camera = new THREE.Camera()
  const source = bake.replace('#version 300 es\n', ''), cut = source.lastIndexOf('void main(){')
  if (cut < 0 || !source.includes('uniform float layer,size;')) throw Error('The leather texture changed shape. See prototypes/classic/wear.ts')
  const page = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) => { const m = new THREE.Mesh(quad, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, vertexShader: flat, fragmentShader, uniforms })); m.frustumCulled = false; return m }
  const slope = page(`precision highp float;uniform highp sampler2D height;out vec4 pixel;
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);const int m=${size - 1};
  vec2 s=vec2(texelFetch(height,ivec2((p.x-1)&m,p.y),0).x-texelFetch(height,ivec2((p.x+1)&m,p.y),0).x,texelFetch(height,ivec2(p.x,(p.y-1)&m),0).x-texelFetch(height,ivec2(p.x,(p.y+1)&m),0).x);
  pixel=vec4(clamp(.5+.9*s,0.,1.),texelFetch(height,p,0).xy);
}`, { height: { value: rough.texture } })
  const drawn = new Map<number, Promise<void>>()
  return {
    texture: target.texture,
    draw(i: number) {
      let p = drawn.get(i)
      if (!p) drawn.set(i, p = (async () => {
        const height = page(source.slice(0, cut).replace('uniform float layer,size;', `const float layer=${i}.;uniform float size;`) + 'void main(){pixel=vec4(surface(gl_FragCoord.xy/size),0.,1.);}', { size: { value: size } })
        const before = renderer.getRenderTarget()
        renderer.setRenderTarget(rough); const ready = renderer.compileAsync(height, camera); renderer.setRenderTarget(before)
        await ready
        if (disposed) { height.material.dispose(); return }
        const now = renderer.getRenderTarget(), layer = renderer.getActiveCubeFace()
        renderer.setRenderTarget(rough); renderer.render(height, camera)
        renderer.setRenderTarget(target, i); renderer.render(slope, camera)
        renderer.setRenderTarget(now, layer); height.material.dispose()
      })())
      return p
    },
    dispose() { disposed = true; target.dispose(); rough.dispose(); quad.dispose(); slope.material.dispose() },
  }
}
// The scrollwork: vines drawn with a pen, then pressed. RG slope, B height.
export function drawScroll(size = 1024) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  c.fillStyle = '#000'; c.fillRect(0, 0, size, size)
  c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = '#fff'
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const wrap = (draw: () => void) => { for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) { c.save(); c.translate(x, y); draw(); c.restore() } }
  c.scale(size, size)
  const curl = (x: number, y: number, a: number, r: number, way: number, depth: number) => {
    // A stem that winds into a spiral, with leaves on the outside and one branch.
    const pts: number[][] = []
    let px = x, py = y, t = a
    for (let i = 0; i < 46; i++) { const k = i / 46, step = r * 0.105 * (1 - 0.72 * k); px += Math.cos(t) * step; py += Math.sin(t) * step; t += way * (0.045 + 0.30 * k * k); pts.push([px, py, t]) }
    wrap(() => {
      for (let i = 1; i < pts.length; i++) { c.lineWidth = 0.0125 * (1 - 0.55 * (i / pts.length)) * (depth ? 0.8 : 1); c.beginPath(); c.moveTo(pts[i - 1][0], pts[i - 1][1]); c.lineTo(pts[i][0], pts[i][1]); c.stroke() }
      for (const i of [9, 17, 25]) {
        const [lx, ly, lt] = pts[i], q = lt - way * 1.05, s = r * 0.42 * (1 - i / 60)
        c.beginPath(); c.moveTo(lx, ly)
        c.quadraticCurveTo(lx + Math.cos(q - 0.55) * s * 0.7, ly + Math.sin(q - 0.55) * s * 0.7, lx + Math.cos(q) * s, ly + Math.sin(q) * s)
        c.quadraticCurveTo(lx + Math.cos(q + 0.55) * s * 0.7, ly + Math.sin(q + 0.55) * s * 0.7, lx, ly); c.fill()
      }
      const e = pts[pts.length - 1]; c.beginPath(); c.arc(e[0], e[1], 0.016, 0, 7); c.fill()
    })
    if (depth < 1) curl(pts[12][0], pts[12][1], pts[12][2] - way * 1.2, r * 0.62, -way, depth + 1)
  }
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) curl((i + 0.5 * (j % 2) + 0.2 * rnd()) / 6, (j + 0.2 * rnd()) / 6, rnd() * 6.28, 0.108, (i + j) % 2 ? 1 : -1, 0)
  const px = c.getImageData(0, 0, size, size).data
  let h: Float32Array = new Float32Array(size * size)
  for (let i = 0; i < h.length; i++) h[i] = px[i * 4] / 255
  const m = size - 1
  for (let pass = 0; pass < 3; pass++) for (const step of [1, size]) {
    const o = new Float32Array(h.length)
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let s = 0
      for (let k = -2; k <= 2; k++) s += step === 1 ? h[y * size + ((x + k) & m)] : h[((y + k) & m) * size + x]
      o[y * size + x] = s / 5
    }
    h = o
  }
  const out = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x, k = 420
    const dx = (h[y * size + ((x - 1) & m)] - h[y * size + ((x + 1) & m)]) * k, dy = (h[((y - 1) & m) * size + x] - h[((y + 1) & m) * size + x]) * k
    out.set([127.5 + Math.max(-127, Math.min(127, dx)), 127.5 + Math.max(-127, Math.min(127, dy)), h[i] * 255, 255], i * 4)
  }
  const t = new THREE.DataTexture(out, size, size)
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8
  t.needsUpdate = true
  return t
}

export function createWardrobe(renderer: THREE.WebGLRenderer, light: Record<string, THREE.IUniform>, seats: THREE.Texture, order: THREE.Texture, scroll: THREE.Texture, lite: boolean) {
  const tiles = createTiles(renderer, lite ? 256 : 512)
  const pops = Array.from({ length: 16 }, () => new THREE.Vector4())
  const shared = {
    ...light, seats: { value: seats }, order: { value: order }, scroll: { value: scroll }, hides: { value: tiles.texture }, teak: { value: null }, repeatUV: { value: new THREE.Vector2(1, 1) },
    woodTone: { value: new THREE.Color() }, textured: { value: false }, eco: { value: lite }, time: { value: 0 }, audio: { value: 0 }, pops: { value: pops },
  }
  const made = new Set<THREE.Material>()
  let popped = 0
  return {
    shared,
    // The base textures a cover needs. The house leather needs only one.
    fabric: (id: string) => Promise.all((id === 'lounge' ? [0] : hideLayers.map((_, i) => i)).map((i) => tiles.draw(i))),
    material(id: string, shade?: string) {
      const look = lookOf(id, shade), { head, body, trim } = pattern(id), layers = look.fur ? (lite ? 7 : 18) : 1
      const material = new THREE.RawShaderMaterial({
        name: id, glslVersion: THREE.GLSL3, vertexShader: vertex, depthFunc: THREE.LessEqualDepth, side: THREE.FrontSide,
        fragmentShader: header + 'uniform vec3 cameraPosition;\n' + head + withDistance(lit).replace('BODY', () => body).replace('WALNUT', trim ? '' : walnutArm).replace('GLOW', look.power > 0 ? '.55' : '.4'),
        uniforms: {
          ...shared, layers: { value: layers }, base: { value: 0 }, furLength: { value: look.fur ?? 0 }, power: { value: look.power },
          thread: { value: new THREE.Color(look.thread) }, second: { value: new THREE.Color(look.second) },
          glowA: { value: new THREE.Color(look.glow[0]) }, glowB: { value: new THREE.Color(look.glow[1]) },
          pal: { value: Array.from({ length: 5 }, (_, i) => new THREE.Color(look.palette?.[i] ?? 0)) },
        },
      })
      made.add(material)
      return material
    },
    depth: () => {
      const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vertex, fragmentShader: depthOnly, colorWrite: false,
        uniforms: { ...shared, layers: { value: 1 }, base: { value: 0 }, furLength: { value: 0 } } })
      made.add(m)
      return m
    },
    pop(x: number, y: number, z: number) { pops[popped++ % 16].set(x, y, z, 1) },
    dispose() { made.forEach((m) => m.dispose()); tiles.dispose() },
  }
}
// One average color per cover, for the light a seat gives back to the room.
export function toneOf(id: string, shade: string | undefined, color: THREE.Color) {
  const s = lookOf(id, shade)
  if (s.tint) return color.clone()
  const p = s.palette?.filter(Boolean)
  if (!p?.length) return new THREE.Color(s.main)
  const t = new THREE.Color(0)
  for (const c of p) t.add(new THREE.Color(c))
  return t.multiplyScalar(1 / p.length)
}
