import * as THREE from 'three'
import { lightGLSL } from '../classic/light'
import { floorAt, places } from '../classic/plan'
import { cup, tub } from './arms'

// ---------------------------------------------------------------------------
// Popcorn, tubs and drinks. Shapes are made here, nothing is downloaded. One
// drawing for all tubs, one for all cups, one for all popcorn. Flying popcorn is
// thrown once and then falls by itself on the graphics card.
// ---------------------------------------------------------------------------
type Build = { p: number[]; n: number[]; k: number[]; i: number[] }
const make = (): Build => ({ p: [], n: [], k: [], i: [] })
// A shape turned on a lathe. ring: radius, height, normal out, normal up, kind, how far along
function lathe(o: Build, rings: number[][], seg: number, cx = 0, cz = 0) {
  const s = o.p.length / 3
  for (const [r, h, no, nu, kind, v] of rings) for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI * 2, l = Math.hypot(no, nu); o.p.push(cx + r * Math.cos(a), h, cz + r * Math.sin(a)); o.n.push((no * Math.cos(a)) / l, nu / l, (no * Math.sin(a)) / l); o.k.push(kind, i / seg, v) }
  for (let r = 0; r + 1 < rings.length; r++) { if (rings[r][4] !== rings[r + 1][4]) continue; for (let i = 0; i < seg; i++) { const a = s + r * (seg + 1) + i, b = a + seg + 1; o.i.push(a, b, a + 1, b, b + 1, a + 1) } }
}
const dice = (seed: number) => { let x = seed | 0; return () => { x = (Math.imul(x, 1664525) + 1013904223) | 0; return (x >>> 0) / 4294967296 } }
// One piece of popcorn: a handful of round lobes that burst out of a dark hull.
function kernel(detail: number, seed: number) {
  const rnd = dice(seed), g = new THREE.IcosahedronGeometry(1, detail), P = g.attributes.position, lobes = Array.from({ length: 7 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 7, a = i * 2.4 + rnd(), r = Math.sqrt(1 - y * y); return { d: new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a)).normalize(), o: 0.40 + 0.22 * rnd(), r: 0.36 + 0.22 * rnd() } })
  const key = new Map<string, number>(), pos: number[] = [], idx: number[] = [], hull: number[] = [], v = new THREE.Vector3()
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i).normalize(); const k = `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`; let n = key.get(k)
    if (n === undefined) {
      let far = 0.34, near = 0; for (const l of lobes) { const b = v.dot(l.d) * l.o, q = b * b - l.o * l.o + l.r * l.r; if (q > 0) { const t = b + Math.sqrt(q); if (t > far) { near = far; far = t } else near = Math.max(near, t) } }
      n = pos.length / 3; key.set(k, n); pos.push(v.x * far, v.y * far, v.z * far); hull.push(THREE.MathUtils.clamp((far - 0.42) / 0.4, 0, 1))
    }
    idx.push(n)
  }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); m.setIndex(idx); m.computeVertexNormals()
  return { pos, idx, hull, normal: Array.from(m.attributes.normal.array) }
}
function add(o: Build, k: ReturnType<typeof kernel>, at: THREE.Vector3, turn: THREE.Quaternion, size: number, lift: number) {
  const s = o.p.length / 3, v = new THREE.Vector3()
  for (let i = 0; i < k.hull.length; i++) { v.fromArray(k.pos, i * 3).applyQuaternion(turn).multiplyScalar(size).add(at); o.p.push(v.x, v.y, v.z); v.fromArray(k.normal, i * 3).applyQuaternion(turn); o.n.push(v.x, v.y, v.z); o.k.push(5, k.hull[i], lift) }
  for (const i of k.idx) o.i.push(s + i)
}
const KERNEL = 0.0115 // metres
function tubShape(fine: boolean) {
  const o = make(), seg = fine ? 40 : 16, { high, top, foot } = tub, lean = (top - foot) / high
  lathe(o, [[foot * 0.9, 0.004, -0.2, -1, 0, 0], [foot, 0.0, 1, -0.6, 0, 0], [foot + lean * 0.004, 0.004, 1, -lean, 0, 0.02], [top, high, 1, -lean, 0, 1]], seg)
  lathe(o, [[top, high - 0.004, 1, -0.5, 1, 0], [top + 0.0030, high - 0.001, 1, 0, 1, 0], [top + 0.0020, high + 0.0025, 0.6, 1, 1, 0], [top - 0.0010, high + 0.0025, -0.6, 1, 1, 0], [top - 0.0020, high - 0.002, -1, 0, 1, 0]], seg)
  lathe(o, [[top - 0.002, high, -1, 0, 2, 0], [foot + lean * high * 0.35, high * 0.35, -1, 0, 2, 1]], seg)
  // The heap: popcorn on a dome, high in the middle.
  const rnd = dice(77), turn = new THREE.Quaternion(), dome = (r: number) => high + 0.018 * Math.sqrt(Math.max(0, 1 - (r / (top * 1.02)) ** 2)) - 0.004
  if (fine) {
    const kinds = [kernel(1, 3), kernel(1, 11), kernel(1, 29)]
    lathe(o, [[top - 0.004, high - 0.012, 0, 1, 6, 1], [top * 0.6, high - 0.001, 0.4, 1, 6, 0.6], [0.0001, high + 0.004, 0, 1, 6, 0]], 14)
    for (let i = 0, n = 46; i < n; i++) { const r = Math.sqrt((i + 0.5) / n) * (top - 0.007), a = i * 2.39996 + rnd() * 0.3; turn.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(); add(o, kinds[i % 3], new THREE.Vector3(r * Math.cos(a), dome(r) - 0.004 + 0.007 * rnd(), r * Math.sin(a)), turn, KERNEL * (0.92 + 0.35 * rnd()), 1) }
  } else {
    const k = kernel(0, 3)
    lathe(o, [[top - 0.002, high - 0.006, 0.8, 1, 6, 1], [top * 0.7, high + 0.007, 0.5, 1, 6, 0.6], [0.0001, high + 0.014, 0, 1, 6, 0]], 12)
    for (let i = 0; i < 14; i++) { const r = Math.sqrt((i + 0.5) / 14) * (top - 0.008), a = i * 2.4; turn.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(); add(o, k, new THREE.Vector3(r * Math.cos(a), dome(r), r * Math.sin(a)), turn, KERNEL * 1.25, 1) }
  }
  return o
}
function cupShape(fine: boolean) {
  const o = make(), seg = fine ? 36 : 14, { high, top, foot } = cup, lean = (top - foot) / high
  lathe(o, [[foot, 0, 1, -lean, 3, 0], [top, high, 1, -lean, 3, 1]], seg)
  lathe(o, [[top, high - 0.003, 1, -0.6, 4, 0], [top + 0.0026, high, 1, 0, 4, 0], [top + 0.0018, high + 0.0035, 0.7, 1, 4, 0], [top - 0.003, high + 0.0042, -0.2, 1, 4, 0], [top - 0.0055, high + 0.001, -0.5, 1, 4, 0.3], [0.0001, high + 0.0006, 0, 1, 4, 0.3]], seg)
  const s = fine ? 10 : 6, r = 0.0032, [sx, sy] = cup.straw, rows = [[sx * 0.2, high - 0.005], [sx * 0.35, high + 0.028], [sx * 0.55, high + 0.040], [sx, sy]]
  for (let k = 0; k < rows.length; k++) for (let i = 0; i <= s; i++) { const a = (i / s) * Math.PI * 2; o.p.push(rows[k][0] + r * Math.cos(a), rows[k][1], r * Math.sin(a)); o.n.push(Math.cos(a), 0, Math.sin(a)); o.k.push(7, i / s, rows[k][1]) }
  const b = o.p.length / 3 - rows.length * (s + 1); for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < s; i++) { const a = b + k * (s + 1) + i, c = a + s + 1; o.i.push(a, c, a + 1, c, c + 1, a + 1) }
  return o
}
function geometry(o: Build) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('kind', new THREE.Float32BufferAttribute(o.k, 3)); g.setIndex(o.i); g.instanceCount = 0; return g
}

const spin = 'vec3 spin(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}'
// Tubs and cups stand where the table of poses says. `at`: texel of the thing.
const standing = `precision highp float;precision highp int;precision highp sampler2D;
in vec3 position,normal,kind;uniform mat4 viewMatrix,projectionMatrix;uniform sampler2D poses;uniform vec4 crew[60];uniform int at;
out vec3 world,shape,what;flat out vec3 axis;flat out float luck;${spin}
void main(){
  int g=int(crew[gl_InstanceID].x);vec4 p=texelFetch(poses,ivec2(at,g),0),q=texelFetch(poses,ivec2(at+1,g),0);
  vec3 v=position;float full=p.w;if(at==42&&(kind.x>4.5)&&kind.x<6.5){float low=(1.-full)*.052;v.y-=low;v.xz*=1.-low*2.2;}
  world=p.xyz+spin(q,v);shape=spin(q,normal);what=kind;axis=spin(q,vec3(0.,1.,0.));luck=fract(float(g)*.618);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
// Popcorn in the air and on the floor, and popcorn between two fingers.
const flying = `precision highp float;precision highp int;precision highp sampler2D;
in vec3 position,normal,kind;in vec4 born,speed,fate;uniform mat4 viewMatrix,projectionMatrix;uniform sampler2D poses;uniform float now;
out vec3 world,shape,what;flat out vec3 axis;flat out float luck;${spin}
vec4 about(vec3 a,float t){return vec4(normalize(a)*sin(t*.5),cos(t*.5));}
void main(){
  vec3 o;vec4 q;float size=${KERNEL}*fate.z,seed=fate.x;luck=seed;
  if(fate.w<0.){
    // Held: seat, and which one of the handful
    int g=int(-fate.w)-1;float i=born.x;vec4 hand=texelFetch(poses,ivec2(27,g),0),turn=texelFetch(poses,ivec2(31,g),0);float s=texelFetch(poses,ivec2(0,g),0).w;
    o=hand.xyz+spin(turn,vec3(-.012+(i==1.?.016:i==2.?-.016:0.),-.064+(i==2.?.010:0.),.137+(i==0.?0.:-.010))*s);q=turn;
  }else{
    float t=max(now-born.w,0.),life=speed.w,G=9.81,low=fate.y;
    // Falls, hops once, lies still.
    float drop=max(born.y-low,0.),hit=(speed.y+sqrt(speed.y*speed.y+2.*G*drop))/G,vy=.28*(G*hit-speed.y),hop=2.*vy/G,a=min(t,hit),b=clamp(t-hit,0.,hop);
    o=born.xyz+vec3(speed.x,0.,speed.z)*(a+b*.35);o.y=t<hit?born.y+speed.y*t-.5*G*t*t:low+vy*b-.5*G*b*b;
    q=about(vec3(sin(seed*40.),cos(seed*71.),sin(seed*93.)+.1),(a+b*.6)*(5.+13.*seed)+seed*6.);
    size*=step(t,life)*(life>1.?1.-smoothstep(life-.5,life,t):1.);if(life<1.)size*=1.-smoothstep(life*.75,life,t)*.6;
  }
  world=o+spin(q,position)*size;shape=spin(q,normal);what=vec3(5.,kind.y,1.);axis=vec3(0.,1.,0.);
  gl_Position=size<1e-5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(world,1.);
}`
const fragment = `precision highp float;precision highp int;
in vec3 world,shape,what;flat in vec3 axis;flat in float luck;out vec4 pixel;uniform vec3 cameraPosition;
${lightGLSL}
float bar(float x,float w,float f){return smoothstep(.5-w-f,.5-w+f,x)*(1.-smoothstep(.5+w-f,.5+w+f,x));}
void main(){
  vec3 V=normalize(cameraPosition-world),N=normalize(shape);if(!gl_FrontFacing)N=-N;
  int k=int(what.x+.5);vec3 base=vec3(.8);float rough=.4,ao=1.,glow=0.;
  vec3 red=vec3(.50,.022,.026),cream=vec3(.86,.76,.58);
  if(k==0){
    // Striped card, with a round badge: an eye that watches the film.
    float s=fract(what.y*9.);base=mix(cream,red,bar(s,.25,fwidth(what.y*9.)));ao=mix(.62,1.,smoothstep(0.,.25,what.z));
    vec2 b=vec2((fract(what.y*3.+.75)-.5)*6.2831853/3.*.052,(what.z-.52)*${tub.high});float r=length(b),w=fwidth(r);
    float d=1.-smoothstep(.0215-w,.0215+w,r);base=mix(base,cream,d);base=mix(base,red,(1.-smoothstep(.0190-w,.0190+w,r))*smoothstep(.0175-w,.0175+w,r));
    float lid=length(vec2(b.x,abs(b.y)+.0085))-.0165;base=mix(base,vec3(.045,.015,.012),(1.-smoothstep(-w,w,abs(lid)-.0007))*d);
    float in1=1.-smoothstep(-w,w,lid);base=mix(base,vec3(.95,.92,.86),in1);base=mix(base,vec3(.95,.42,.05),in1*(1.-smoothstep(.0068-w,.0068+w,r)));base=mix(base,vec3(.012),in1*(1.-smoothstep(.0033-w,.0033+w,r)));
    rough=.42;
  }else if(k==1){base=cream;rough=.4;}
  else if(k==2){base=cream*.75;ao=mix(.55,.12,what.z);rough=.7;}
  else if(k==3){
    vec3 deep=vec3(.012,.115,.125),mint=vec3(.42,.66,.52);float wave=what.z+.045*sin(what.y*6.2831853*3.);
    float fw=fwidth(wave);base=mix(deep,mint,bar((wave-.52)*2.6+.5,.18,fw*2.6));base=mix(base,cream,bar((wave-.74)*8.+.5,.18,fw*8.));base=mix(base,cream,bar((wave-.30)*8.+.5,.18,fw*8.));rough=.3;ao=mix(.7,1.,smoothstep(0.,.2,what.z));
  }else if(k==4){base=vec3(.70,.70,.66)*(1.-what.z);rough=.24;}
  else if(k==7){base=mix(vec3(.9,.86,.78),red,bar(fract(what.z*60.+what.y),.25,min(.5,fwidth(what.z*60.)*1.4)));rough=.3;}
  else if(k==6){base=vec3(.42,.27,.10);ao=.42;rough=.8;}
  else{
    // Popcorn: buttery white lobes, golden in the folds, a brown hull deep inside.
    base=mix(vec3(.50,.26,.055),mix(vec3(.90,.70,.36),vec3(.93,.86,.68),luck*.6+.4),smoothstep(.05,.55,what.y));base=mix(vec3(.16,.055,.015),base,smoothstep(.0,.14,what.y));ao=mix(.38,1.,smoothstep(.0,.7,what.y));rough=.55;glow=.30;
  }
  Light l=lightAt(world+N*.05,true);vec3 all=mean(l),e=matte(l,N);e=mix(e,vec3(dot(e,vec3(.33,.45,.22))),.25)+vec3(.012,.013,.017)*(.6+.4*N.y);
  if(glow>0.)e=mix(e,all+matte(l,-N)*.5,glow);
  float nv=clamp(dot(N,V),.02,1.),f=pow(1.-nv,5.);vec3 c=base*e*ao*1.7,R=reflect(-V,N);
  c+=(.04+(1.-rough-.04)*f)*min(roomSpace(world,R,rough,matte(l,R)*.45),vec3(9.))*ao;
  pixel=vec4(clamp(c,0.,24.),distance(cameraPosition,world));
}`

const POOL = 420
export function createProps(light: Record<string, THREE.IUniform>, poses: THREE.IUniform) {
  const root = new THREE.Group(); root.name = 'snacks'; root.matrixAutoUpdate = false
  const clock = { value: 0 }
  const mesh = (g: THREE.BufferGeometry, vertexShader: string, more: Record<string, THREE.IUniform>) => { const m = new THREE.Mesh(g, new THREE.RawShaderMaterial({ name: 'snacks', glslVersion: THREE.GLSL3, vertexShader, fragmentShader: fragment, side: THREE.DoubleSide, uniforms: { ...light, poses, ...more } })); m.frustumCulled = false; m.renderOrder = -1; m.matrixAutoUpdate = false; m.visible = false; root.add(m); return m }
  const crew = () => ({ value: Array.from({ length: 60 }, () => new THREE.Vector4()) })
  const things = [[42, tubShape], [40, cupShape]].map(([at, shape]) => [true, false].map((fine) => { const c = crew(), g = geometry((shape as typeof tubShape)(fine)); return { crew: c.value, count: 0, g, mesh: mesh(g, standing, { crew: c, at: { value: at } }), size: g.index!.count / 3 } }))
  // Popcorn
  const k = kernel(1, 11), o = make(); add(o, k, new THREE.Vector3(), new THREE.Quaternion(), 1, 1)
  const loose = geometry(o), born = new Float32Array(POOL * 4), speed = new Float32Array(POOL * 4), fate = new Float32Array(POOL * 4)
  const HELD = 90, buffers = ([['born', born], ['speed', speed], ['fate', fate]] as const).map(([n, a]) => { const b = new THREE.InstancedBufferAttribute(a, 4); b.setUsage(THREE.DynamicDrawUsage); loose.setAttribute(n, b); return b })
  const corn = mesh(loose, flying, { now: clock }); let next = 0, until = 0, held = 0, top = 0
  return {
    root, stats: { draws: 0, triangles: 0, flying: 0 },
    begin() { for (const t of things) for (const l of t) l.count = 0; held = 0 },
    // px: how large a guest is on the screen
    place(seat: number, px: number, popcorn: boolean, drink: boolean, kernels: number) {
      const l = px > 300 ? 0 : 1; if (popcorn) { const t = things[0][l]; t.crew[t.count++].x = seat } if (drink) { const t = things[1][l]; t.crew[t.count++].x = seat }
      for (let i = 0; i < kernels && held < HELD; i++) { const a = held * 4; if (fate[a + 3] !== -seat - 1 || born[a] !== i) { born[a] = i; fate[a] = (i * 0.37 + seat * 0.21) % 1; fate[a + 2] = 1; fate[a + 3] = -seat - 1; buffers[0].needsUpdate = buffers[2].needsUpdate = true } held++ }
    },
    throw(from: THREE.Vector3, v: THREE.Vector3, life: number, size: number, now: number) {
      const a = (HELD + next) * 4; next = (next + 1) % (POOL - HELD); top = Math.max(top, next || POOL - HELD)
      // Where it comes down: a seat, an armrest or the floor.
      const land = (y: number) => { const t = (v.y + Math.sqrt(Math.max(0, v.y * v.y + 2 * 9.81 * Math.max(0, from.y - y)))) / 9.81; return [from.x + v.x * t * 1.02, from.z + v.z * t * 1.02] }
      let low = floorAt(from.z + v.z * 0.6) + 0.012
      for (const p of places) { if (Math.abs(p.x - from.x) > 2 || Math.abs(p.z - from.z) > 4) continue; const c = land(p.y + 0.445), dx = Math.abs(c[0] - p.x), dz = c[1] - p.z; if (dx < 0.34 && dz < -0.05 && dz > -0.64 && from.y > p.y + 0.445) low = Math.max(low, p.y + 0.442); const s = land(p.y + 0.685); if (Math.abs(Math.abs(s[0] - p.x) - 0.45) < 0.085 && s[1] < p.z && s[1] > p.z - 0.66 && from.y > p.y + 0.685) low = Math.max(low, p.y + 0.686) }
      if (low < from.y) { const c = land(low); if (low < 0.4 + floorAt(c[1])) low = Math.min(low, Math.max(low, floorAt(c[1]) + 0.012)) }
      born.set([from.x, from.y, from.z, now], a); speed.set([v.x, v.y, v.z, life], a); fate.set([Math.random(), low, size, 1], a); for (const b of buffers) b.needsUpdate = true; until = Math.max(until, now + life)
    },
    end(now: number, on: boolean) {
      clock.value = now; const s = this.stats; s.draws = 0; s.triangles = 0
      for (const t of things) for (const l of t) { l.mesh.visible = on && l.count > 0; l.g.instanceCount = l.count; l.mesh.material.uniformsNeedUpdate = true; if (l.mesh.visible) { s.draws++; s.triangles += l.count * l.size } }
      for (let i = held; i < HELD; i++) if (fate[i * 4 + 3] !== 1 || speed[i * 4 + 3] !== 0) { fate[i * 4 + 3] = 1; speed[i * 4 + 3] = 0; buffers[1].needsUpdate = buffers[2].needsUpdate = true }
      const air = now < until; if (!air) { top = 0; next = 0 }
      loose.instanceCount = air ? HELD + top : held; corn.visible = on && (air || held > 0); if (corn.visible) { s.draws++; s.triangles += loose.instanceCount * (o.i.length / 3) }
      s.flying = air ? top : 0
    },
    dispose() { for (const m of root.children as THREE.Mesh<THREE.BufferGeometry, THREE.Material>[]) { m.geometry.dispose(); m.material.dispose() } },
  }
}
