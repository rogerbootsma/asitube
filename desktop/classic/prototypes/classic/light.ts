import * as THREE from 'three'
import { cell, scale, size } from './light.data'
import { aisle, columns, door, downGrid, downlights, floorAt, lampAt, lens, room, screen, seat, stair, steps, tier, topGLSL } from './plan'

// ---------------------------------------------------------------------------
// The light in the room. How every lamp and every part of the picture spreads,
// bounces and is blocked was worked out beforehand (bake.c). Here one tiny pass
// mixes those answers with the colours of this moment: the film, the lamps, the
// curtains and the seats. Surfaces then only look the result up. So a frame of
// film, or a seat that turns blue, lights the whole room for next to nothing.
// ---------------------------------------------------------------------------
const [NX, NY, NZ] = size
const sides = columns.length, across = 6, down = Math.ceil(NY / across)

export type AssetLoader = (name: string) => Promise<ArrayBuffer>
async function unpack(load: AssetLoader) {
  const packed = await load('light.bin')
  if (packed.byteLength !== 974150) throw new Error('Invalid Classic light size')
  const stream = new Blob([packed]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
  const flat = new Uint8Array(await new Response(stream).arrayBuffer()), plane = NX * NY * NZ
  if (flat.length !== plane * 64) throw new Error('Invalid Classic light volume')
  const out = new Uint8Array(plane * 64)
  for (let c = 0; c < 64; c++) for (let i = 0, v = 0; i < plane; i++) {
    v = i % NX ? (v + flat[c * plane + i]) & 255 : flat[c * plane + i]
    out[((c >> 2) * plane + i) * 4 + (c & 3)] = v
  }
  const t = new THREE.DataArrayTexture(out, NX, NY * NZ, 16)
  t.needsUpdate = true
  return t
}

const n = (v: number) => v.toFixed(4)
const vec = (a: readonly number[]) => `vec3(${a.map((v) => v.toFixed(4)).join(',')})`
// Every surface also writes how far it is from the eye, next to its color. The
// projector's beam needs that, and a second picture of all depths costs far more.
export const withDistance = (shader: string) => { const i = shader.lastIndexOf('void main(){'); return shader.slice(0, i) + 'void surface(){' + shader.slice(i + 12) + '\nvoid main(){surface();pixel.a=distance(cameraPosition,world);}' }
// Everything a surface needs to be lit. Shared by the seats and the room.
export const lightGLSL = `
uniform sampler2D volR,volG,volB,volN,film;
uniform vec3 lampTone,curtainTone;
uniform float globes,ceilingLamps,stairs,filmGain,filmWide,shine,hall;uniform vec2 doors;
const float LAMP_R=${lampAt.r.toFixed(3)};
struct Light{vec4 r,g,b,n;};
vec4 slab(sampler2D t,vec3 q,float k){
  vec2 c=vec2(mod(k,${across}.),floor(k/${across}.))*vec2(${2 * NX}.,${NZ}.)+q.xz;
  return textureLod(t,c/vec2(${2 * NX * across}.,${NZ * down}.),0.);
}
Light lightAt(vec3 p,bool near){
  vec3 q=(p-vec3(${(-NX * cell).toFixed(4)},-.06,${room.front.toFixed(3)}))/${cell};
  q.xz=clamp(q.xz,vec2(.5),vec2(${2 * NX}.-.5,${NZ}.-.5));
  float y=clamp(q.y-.5,0.,${NY}.-1.001),k=floor(y),f=y-k;
  Light l;
  l.r=mix(slab(volR,q,k),slab(volR,q,k+1.),f);
  l.g=mix(slab(volG,q,k),slab(volG,q,k+1.),f);
  l.b=mix(slab(volB,q,k),slab(volB,q,k+1.),f);
  l.n=near?mix(slab(volN,q,k),slab(volN,q,k+1.),f):vec4(0.);
  return l;
}
// Light on a matte surface facing n, from an average and a main direction.
float facingLight(vec4 l,vec3 n){
  float m=length(l.yzw)+1e-9,s=min(.96,m/(l.x+1e-9)),q=.5+.5*dot(l.yzw/m,n);
  float a=(1.-s)/(1.+s),p=1.+2.*s;
  return l.x*(a+(1.-a)*(p+1.)*pow(max(q,1e-4),p));
}
vec3 matte(Light l,vec3 n){return vec3(facingLight(l.r,n),facingLight(l.g,n),facingLight(l.b,n))+lampTone*facingLight(l.n,n);}
vec3 mean(Light l){return vec3(l.r.x,l.g.x,l.b.x)+lampTone*l.n.x;}

const float columnZ[${sides}]=float[${sides}](${columns.map((z) => z.toFixed(2)).join(',')});
vec2 downNear(vec2 h){return vec2(clamp(floor(h.x/${n(downGrid.x)}+.5),-1.,1.)*${n(downGrid.x)},clamp(floor((h.y-(${n(downGrid.z)}))/${n(downGrid.gap)}+.5),0.,3.)*${n(downGrid.gap)}+(${n(downGrid.z)}));}
${topGLSL}
vec3 lampPlace(int i){return vec3(i<${sides}?-${lampAt.x}:${lampAt.x},${lampAt.y},columnZ[i%${sides}]);}
// How much of the picture gets past the rows of seats in between.
float pastSeats(vec3 o,vec3 d,float wide){
  float open=1.;
  for(float r=0.;r<6.;r++){
    float z=${n(tier.first + seat.depth + 0.06)}+${n(tier.pitch)}*r;
    if(z>o.z-.42)break;
    float t=(z-o.z)/d.z,y=o.y+d.y*t,x=abs(o.x+d.x*t),top=${n(tier.rise)}*r+1.11,w=.015+wide*t;
    float in1=1.-smoothstep(3.62-w,3.62+w,x),in2=1.-smoothstep(.42-w,.42+w,abs(x-${n(seat.side)}));
    open*=1.-smoothstep(top+w,top-w,y)*max(in1,in2);
  }
  return open;
}
// What a shiny surface sees in this direction. The picture, the globes and the
// ceiling lamps are exact. The rest is the soft light of that corner.
vec3 roomSpace(vec3 o,vec3 d,float rough,vec3 soft){
  vec3 c=soft;
  float wide=rough*rough*1.4+.012;
  if(d.z<-.02&&o.z>${screen.z.toFixed(2)}){
    float t=(${screen.z.toFixed(2)}-o.z)/d.z;
    vec2 h=(o+d*t).xy,half2=vec2(filmWide,${((screen.high - screen.low) / 2).toFixed(3)});
    float blur=wide*t+.02;
    vec2 e=smoothstep(-blur,blur,half2-abs(h-vec2(0.,${((screen.high + screen.low) / 2).toFixed(3)})));
    vec2 uv=clamp((h-vec2(0.,${((screen.high + screen.low) / 2).toFixed(3)}))/vec2(${(2 * screen.half).toFixed(3)},${(screen.high - screen.low).toFixed(3)})+.5,0.,1.);
    if(e.x*e.y*filmGain>0.)c+=textureLod(film,uv,clamp(log2(blur*160.),0.,9.)).rgb*filmGain*shine*e.x*e.y*pastSeats(o,d,wide);
  }
  // The globes hang in two rows along the walls. Only the row this way counts,
  // or the one right beside a surface at the wall.
  int row=(abs(o.x)>${(lampAt.x - 0.15).toFixed(2)}?o.x:d.x)<0.?0:${sides};
  for(int i=0;i<${sides};i++){
    vec3 v=lampPlace(i+row)-o;float t=dot(v,d);
    if(t<0.)continue;
    float r=LAMP_R+wide*t,m=length(v-d*t);
    c+=lampTone*globes*min(.35,LAMP_R*LAMP_R/(r*r))*(1.-smoothstep(r*mix(.93,.35,min(1.,wide*9.)),r*mix(1.05,1.6,min(1.,wide*9.)),m));
  }
  if(d.y>.05){
    float t=(topAt(o.z)-o.y)/d.y;t=(topAt(o.z+d.z*t)-o.y)/d.y;vec2 h=(o+d*t).xz;
    vec2 g=downNear(h);
    float r=.11+wide*max(t,0.),r2=min(r,1.5);
    c+=lampTone*ceilingLamps*min(.0075,.0121/(r*r))*(1.-smoothstep(r2*.35,r2*1.4,length(h-g)))*smoothstep(.05,.35,d.y)*step(0.,t)*.8;
  }
  return c;
}
// Light from a hallway when its doors stand open: a soft glow from the opening
// and a clear patch that runs down the stairs.
float doorOne(vec3 p,vec3 n,float s,float open){
  if(open<.001)return 0.;
  vec3 v=vec3(s*${n(door.x)},${n(floorAt(room.back) + 1.2)},${n(door.z)})-p;float d2=dot(v,v),d=sqrt(d2);
  float e=open*.075*max(0.,v.z/d)*max(0.,dot(n,v)/d+.08)/(d2+.7);
  vec3 q=vec3(s*${n(door.x + 0.15)},${n(floorAt(room.back) + 1.95)},${n(door.z + 1.9)})-p;float t=(${n(door.z)}-p.z)/q.z,f2=dot(q,q);vec2 h=(p+q*t).xy;
  float w=.02+.05*(1.-t)/max(.08,t)*.35;
  e+=.42*smoothstep(-w,w,${n(door.half)}*open-abs(h.x-s*${n(door.x)}))*smoothstep(-w,w,${n(floorAt(room.back) + door.high)}-h.y)*max(0.,dot(n,q))/sqrt(f2)/(f2+.5);
  return e;
}
vec3 doorLight(vec3 p,vec3 n){return p.z>${n(room.back + 0.1)}?vec3(0.):lampTone*hall*(doorOne(p,n,-1.,doors.x)+doorOne(p,n,1.,doors.y));}
float glossy(float nh,float rough){float a=max(.03,rough*rough);a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.14159*d*d);}
// The two nearest globes, exactly, for the walls beside them.
vec3 globeLight(vec3 p,vec3 n,float wrap){
  float e=0.;
  for(int i=0;i<${sides};i++){
    vec3 v=lampPlace(p.x<0.?i:i+${sides})-p;float d2=dot(v,v),d=sqrt(d2);
    e+=max(0.,(dot(n,v/d)+wrap)/(1.+wrap))*LAMP_R*LAMP_R/(d2+.006);
  }
  return lampTone*globes*e;
}
`
export const steplight = `
// The glowing edges of the nearest stairs.
vec3 stairLight(vec3 p,vec3 n){
  float s=p.x<0.?-1.:1.,e=0.,first=clamp(floor((p.z-(${steps[0].z.toFixed(4)}))/${n(stair.deep)}),-1.,${steps.length - 2}.);
  for(float j=0.;j<3.;j++){
    float k=first-0.+j-0.;
    if(k<0.||k>${steps.length - 1}.)continue;
    vec3 v=vec3(s*clamp(abs(p.x),${n(aisle.from + 0.05)},${n(aisle.to - 0.05)}),${n(stair.high)}*(k+1.)+.004,${steps[0].z.toFixed(4)}+${n(stair.deep)}*k-.012)-p;
    float d=length(v);v/=max(d,1e-3);
    float out2=max(0.,.55*-v.y+.83*v.z)*.85+.15;
    e+=max(0.,dot(n,v))*out2*.021/(d+.012)*step(-.02,v.z+.02);
  }
  return lampTone*stairs*e;
}`

export type Mood = {
  lamp: THREE.Color; curtain: THREE.Color; globes: number; ceiling: number; stairs: number; film: number
}
export function createLight(renderer: THREE.WebGLRenderer, film: { value: THREE.Texture }, load: AssetLoader) {
  const target = new THREE.WebGLRenderTarget(2 * NX * across, NZ * down, {
    count: 4, type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
  })
  const seatTint = new THREE.DataTexture(new Float32Array(10 * 6 * 4), 10, 6, THREE.RGBAFormat, THREE.FloatType)
  const shared = {
    volR: { value: target.textures[0] }, volG: { value: target.textures[1] }, volB: { value: target.textures[2] }, volN: { value: target.textures[3] },
    film, lampTone: { value: new THREE.Color(1, 0.62, 0.3) }, curtainTone: { value: new THREE.Color(0.3, 0.01, 0.02) },
    globes: { value: 1 }, ceilingLamps: { value: 1 }, stairs: { value: 1 }, filmGain: { value: 1 }, filmThrow: { value: 1 }, fill: { value: 0 }, filmWide: { value: screen.half }, shine: { value: 1 }, hall: { value: 28 }, doors: { value: new THREE.Vector2() },
  }
  const material = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false,
    uniforms: { ...shared, rays: { value: null as THREE.Texture | null }, seatTint: { value: seatTint }, scale: { value: scale } },
    vertexShader: 'in vec3 position;void main(){gl_Position=vec4(position,1.);}',
    fragmentShader: `precision highp float;precision highp int;precision highp sampler2DArray;
layout(location=0) out vec4 R;layout(location=1) out vec4 G;layout(location=2) out vec4 B;layout(location=3) out vec4 N;
uniform sampler2DArray rays;uniform sampler2D seatTint,film;uniform float scale[64];
uniform vec3 lampTone,curtainTone;uniform float globes,ceilingLamps,stairs,filmGain,filmThrow,fill;
vec3 seats(vec2 p){
  float c=abs(p.x)<${n(aisle.from)}?(p.x-(${n(seat.first)}))/${n(seat.gap)}+1.:p.x<0.?0.:9.;
  float r=clamp((p.y-(${n(tier.first + seat.depth - 0.25)}))/${n(tier.pitch)},0.,5.);
  vec2 q=vec2(clamp(c,0.,9.),r),f=fract(q);ivec2 i=ivec2(q),j=min(i+1,ivec2(9,5));
  return mix(mix(texelFetch(seatTint,i,0).rgb,texelFetch(seatTint,ivec2(j.x,i.y),0).rgb,f.x),mix(texelFetch(seatTint,ivec2(i.x,j.y),0).rgb,texelFetch(seatTint,j,0).rgb,f.x),f.y);
}
void main(){
  ivec2 o=ivec2(gl_FragCoord.xy),tile=o/ivec2(${2 * NX},${NZ}),at=o-tile*ivec2(${2 * NX},${NZ});
  int y=tile.y*${across}+tile.x,x=at.x-${NX};
  R=G=B=N=vec4(0.);
  if(y>=${NY})return;
  bool left=x<0;if(left)x=-x-1;
  float c[64];
  for(int k=0;k<16;k++){vec4 t=texelFetch(rays,ivec3(x,y*${NZ}+at.y,k),0);c[4*k]=t.x;c[4*k+1]=t.y;c[4*k+2]=t.z;c[4*k+3]=t.w;}
  vec3 seat=seats(vec2((float(at.x)+.5-${NX}.)*${cell},${room.front.toFixed(2)}+(float(at.y)+.5)*${cell}));
  for(int g=0;g<9;g++){
    int b=g*6;
    vec3 l=vec3(c[b],c[b+1],c[b+2]);l=l*l*l*vec3(scale[b],scale[b+1],scale[b+2]);
    vec3 way=vec3(c[b+3],c[b+4],c[b+5])*2.-1.;if(left)way.x=-way.x;
    vec3 power;
    if(g==1)power=mix(lampTone,vec3(.72,.66,.62),.45)*ceilingLamps;else if(g<3)power=lampTone*(g==0?globes:stairs);
    else{int zx=(g-3)%3;if(left)zx=2-zx;power=textureLod(film,vec2((float(zx)+.5)/3.,g<6?.25:.75),8.7).rgb*filmGain*filmThrow;}
    vec3 a=power*(l.x+l.y*curtainTone+l.z*seat);
    R+=a.r*vec4(1.,way);G+=a.g*vec4(1.,way);B+=a.b*vec4(1.,way);
  }
  // What the bounced light of a whole evening room adds everywhere.
  vec3 f=mix(lampTone,vec3(.75,.68,.62),.5)*fill;R.x+=f.r;G.x+=f.g;B.x+=f.b;
  for(int g=0;g<2;g++){
    int b=54+4*g;float l=c[b];l=l*l*l*scale[b]*(g==0?globes:stairs);
    vec3 way=vec3(c[b+1],c[b+2],c[b+3])*2.-1.;if(left)way.x=-way.x;
    N+=l*vec4(1.,way);
  }
}`,
  })
  const page = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material), camera = new THREE.Camera()
  page.frustumCulled = false
  let disposed = false
  let last: number[] | null = null
  return {
    shared, seatTint,
    ready: unpack(load).then((t) => { if (disposed) { t.dispose(); return } material.uniforms.rays.value = t }),
    warm() { const was = renderer.getRenderTarget(); renderer.setRenderTarget(target); const p = renderer.compileAsync(page, camera); renderer.setRenderTarget(was); return p },
    // Mixes the light again, but only if something that shines has changed.
    update(fresh: boolean) {
      const u = shared, a = [...u.lampTone.value.toArray(), ...u.curtainTone.value.toArray(), u.globes.value, u.ceilingLamps.value, u.stairs.value, u.filmGain.value, u.filmThrow.value, u.fill.value, ...(seatTint.image.data as unknown as Float32Array)]
      if (!fresh && last && a.every((v, i) => v === last![i])) return
      last = a
      renderer.setRenderTarget(target)
      renderer.render(page, camera)
    },
    dispose() { disposed = true; target.dispose(); material.dispose(); seatTint.dispose(); material.uniforms.rays.value?.dispose(); page.geometry.dispose() },
  }
}
export { downlights, lens, vec }
