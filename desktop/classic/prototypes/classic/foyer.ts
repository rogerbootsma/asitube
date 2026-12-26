import * as THREE from 'three'
import { posterText } from './fittings'
import { lightGLSL, withDistance } from './light'
import { door, floorAt, hallway, lampAt, room } from './plan'
import { Build, M, noiseGLSL, sconce } from './room'
import { woodGLSL } from './wood'

// The two pairs of doors at the top of the stairs and the hallways behind them.
// Everything is modelled for the right side; the left one is its mirror image.
const K = { carpet: 20, paper: 21, upright: 22, level: 23, panel: 24, ceiling: 25, poster: 26, pane: 27, seat: 28 }
const F = floorAt(room.back), C = hallway.top, { x0: X0, x1: X1, x2: X2, z0: Z0, z1: Z1, turn: ZT } = hallway
export const hallLamps = [[X1 - 0.26, 10.0], [X1 - 0.26, 12.0], [X0 + 0.26, 11.25], [door.x - 0.98, Z1 - 0.26], [door.x + 0.98, Z1 - 0.26], [7.6, Z1 - 0.26]].map(([x, z]) => [x, F + 1.88, z])
const posters = [{ z: 10.2, w: 0.8, h: 1.16 }, { z: 12.3, w: 0.8, h: 1.16 }], big = { x: door.x, w: 1.12, h: 1.6 }, posterY = F + 1.8

type P2 = [number, number]
function passage() {
  const b = new Build(), H = C - F
  // A wall from a to b with skirting, panelling, paper and crown. n points into
  // the hallway; ma, mb say how a corner is mitred: 1 inwards, -1 outwards.
  const profile: [number, number, number][] = [
    [0.022, 0, K.level], [0.022, 0.13, K.level], [0.012, 0.15, K.level], [0, 0.155, K.panel], [0, 0.93, K.level], [0.014, 0.935, K.level], [0.034, 0.962, K.level], [0.038, 0.985, K.level], [0.03, 1.0, M.brass], [0.03, 1.008, K.level], [0, 1.012, K.paper],
    [0, H - 0.3, M.brass], [0.012, H - 0.296, M.brass], [0.012, H - 0.284, K.level], [0.03, H - 0.27, K.level], [0.042, H - 0.2, K.level], [0.085, H - 0.12, K.level], [0.15, H - 0.07, K.level], [0.16, H - 0.05, K.level], [0.16, H, K.level],
  ]
  const wall = (a: P2, c: P2, n: P2, ma: number, mb: number, from = 0) => {
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]), d = [(c[0] - a[0]) / l, (c[1] - a[1]) / l]
    for (let k = 0; k + 1 < profile.length; k++) {
      let [o0, y0, mat] = profile[k]; const [o1, y1] = profile[k + 1]
      if (y1 <= from) continue
      y0 = Math.max(y0, from)
      const q = Math.hypot(o1 - o0, y1 - y0) || 1, no = (y1 - y0) / q, ny = -(o1 - o0) / q, s = b.count
      for (const [p, m, e] of [[a, ma, 1], [c, mb, -1]] as [P2, number, number][]) for (const [o, y] of [[o0, y0], [o1, y1]]) {
        b.p.push(p[0] + n[0] * o + d[0] * o * m * e, F + y, p[1] + n[1] * o + d[1] * o * m * e); b.n.push(n[0] * no, ny, n[1] * no); b.m.push(mat)
      }
      b.i.push(s, s + 1, s + 2, s + 2, s + 1, s + 3)
    }
  }
  const L = door.x - door.half, R = door.x + door.half, zc = (ZT + Z1) / 2
  wall([X0, Z0], [X0, Z1], [1, 0], 1, 1); wall([X0, Z1], [X2, Z1], [0, -1], 1, 1); wall([X2, ZT], [X1, ZT], [0, 1], 1, -1); wall([X1, ZT], [X1, Z0], [-1, 0], -1, 1)
  wall([X1, Z0], [R, Z0], [0, 1], 1, 0); wall([L, Z0], [X0, Z0], [0, 1], 0, 1); wall([R, Z0], [L, Z0], [0, 1], 0, 0, door.high)
  wall([X2, Z1], [X2, zc + door.half], [-1, 0], 1, 0); wall([X2, zc - door.half], [X2, ZT], [-1, 0], 0, 1); wall([X2, zc + door.half], [X2, zc - door.half], [-1, 0], 0, 0, door.high)
  b.box(X0, F - 0.02, room.back, X1, F, Z1, K.carpet, 'Y').box(X1, F - 0.02, ZT, X2 + 0.1, F, Z1, K.carpet, 'Y')
  b.box(X0, C, Z0, X1, C + 0.02, Z1, K.ceiling, 'y').box(X1, C, ZT, X2, C + 0.02, Z1, K.ceiling, 'y')
  // Plaster frames on the ceiling, with a brass bead: one field per stretch.
  const field = (x0: number, z0: number, x1: number, z1: number) => {
    const p = [[0, 0], [0, 0.012], [0.012, 0.028], [0.03, 0.033], [0.046, 0.026], [0.056, 0.013], [0.066, 0.012], [0.070, 0.018], [0.078, 0.018], [0.082, 0.011], [0.094, 0.009], [0.098, 0]]
    p.slice(1).forEach((q, k) => {
      const o = p[k], l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, a = (q[1] - o[1]) / l, down = -(q[0] - o[0]) / l
      const ring = (d: number, h: number) => [[x0 + d, z0 + d], [x1 - d, z0 + d], [x1 - d, z1 - d], [x0 + d, z1 - d]].map(([x, z]) => [x, C - h, z])
      const A = ring(o[0], o[1]), B2 = ring(q[0], q[1])
      for (let e = 0; e < 4; e++) { const f = (e + 1) % 4, [nx, nz] = [[0, -1], [1, 0], [0, 1], [-1, 0]][e], s = b.count; for (const v of [A[e], B2[e], A[f], B2[f]]) { b.p.push(...v); b.n.push(nx * a, down, nz * a); b.m.push(k >= 6 && k <= 8 ? M.brass : K.ceiling) } b.i.push(s, s + 1, s + 2, s + 2, s + 1, s + 3) }
    })
  }
  field(X0 + 0.42, Z0 + 0.42, X1 - 0.42, ZT - 0.55); field(X0 + 0.42, ZT + 0.05, X1 - 0.42, Z1 - 0.42); field(X1 + 0.15, ZT + 0.42, X2 - 0.42, Z1 - 0.42)
  // Frames round the openings, jambs included. `t` maps (across, up, out) to the room.
  const frame = (t: (u: number, v: number, w: number) => number[], deep: number) => {
    const put = (u0: number, v0: number, w0: number, u1: number, v1: number, w1: number, mat: number) => {
      const p = t(u0, v0, w0), q = t(u1, v1, w1)
      b.box(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.min(p[2], q[2]), Math.max(p[0], q[0]), Math.max(p[1], q[1]), Math.max(p[2], q[2]), mat)
    }
    const h = door.half, T = door.high
    for (const s of [-1, 1]) {
      put(s * h, 0, 0, s * (h + 0.13), T, 0.03, K.upright); put(s * (h + 0.095), 0, 0.03, s * (h + 0.13), T, 0.048, K.upright)
      put(s * (h + 0.018), 0.2, 0.03, s * (h + 0.024), T - 0.02, 0.034, M.brass); put(s * (h - 0.004), 0, 0.028, s * (h + 0.145), 0.2, 0.056, K.upright)
      put(s * h, 0, -deep, s * (h + 0.02), T, 0.002, K.upright)
    }
    put(-h, T, -deep, h, T + 0.02, 0.002, K.level)
    put(-h - 0.13, T, 0, h + 0.13, T + 0.15, 0.03, K.level); put(-h - 0.024, T + 0.018, 0.03, h + 0.024, T + 0.024, 0.034, M.brass)
    put(-h - 0.15, T + 0.15, 0, h + 0.15, T + 0.175, 0.06, K.level); put(-h - 0.17, T + 0.175, 0, h + 0.17, T + 0.205, 0.085, K.level); put(-h - 0.165, T + 0.205, 0, h + 0.165, T + 0.211, 0.08, M.brass)
  }
  frame((u, v, w) => [door.x + u, F + v, room.back - w], 0.2); frame((u, v, w) => [door.x + u, F + v, Z0 + w], 0)
  frame((u, v, w) => [X2 - w, F + v, zc + u], 0.1)
  b.box(X2 + 0.1, F, zc - door.half, X2 + 0.12, F + door.high, zc + door.half, K.pane, 'x')
  // Lit posters in brass cases
  for (const q of posters) {
    const y0 = posterY - q.h / 2, y1 = posterY + q.h / 2, z0 = q.z - q.w / 2, z1 = q.z + q.w / 2, g = 0.045
    b.box(X0, y0, z0, X0 + 0.02, y1, z1, K.poster, 'X')
    for (const [a, c, d, e] of [[y0 - g, z0 - g, y0, z1 + g], [y1, z0 - g, y1 + g, z1 + g], [y0, z0 - g, y1, z0], [y0, z1, y1, z1 + g]]) b.box(X0, a, c, X0 + 0.05, d, e, M.brass)
  }
  { const y0 = posterY - big.h / 2, y1 = posterY + big.h / 2, x0 = big.x - big.w / 2, x1 = big.x + big.w / 2, g = 0.05
    b.box(x0, y0, Z1 - 0.02, x1, y1, Z1, K.poster, 'z')
    for (const [a, c, d, e] of [[x0 - g, y0 - g, x1 + g, y0], [x0 - g, y1, x1 + g, y1 + g], [x0 - g, y0, x0, y1], [x1, y0, x1 + g, y1]]) b.box(a, c, Z1 - 0.05, d, e, Z1, M.brass) }
  // A bench under the large poster: a buttoned velvet seat on brass feet.
  { const w = 0.78, z1 = Z1 - 0.06, z0 = z1 - 0.44, y = F + 0.33, h = 0.13, r = 0.05, nx = 40, nz = 18, s = b.count
    const at = (i: number, j: number) => {
      // Rolled edges, a soft crown, and two rows of buttons.
      const u = (i / nx) * 2 - 1, v = (j / nz) * 2 - 1, edge = Math.min(1 - Math.abs(u), (1 - Math.abs(v)) * 0.28 / 0.78) * w, up = edge < r ? Math.sqrt(Math.max(0, r * r - (r - edge) ** 2)) - r : 0
      let dip = 0
      for (let a = 0; a < 6; a++) for (const c of [-0.32, 0.32]) { const d2 = ((u - (a - 2.5) / 3) * w) ** 2 + ((v - c) * 0.22) ** 2; dip += 0.020 * Math.exp(-d2 / 0.0022) }
      return new THREE.Vector3(door.x + u * w, y + h + up + 0.022 * (1 - u * u) * (1 - v * v) - dip, (z0 + z1) / 2 + v * 0.22)
    }
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const p = at(i, j), n = at(i, j + 0.2).sub(at(i, j - 0.2)).cross(at(i + 0.2, j).sub(at(i - 0.2, j))).normalize(); if (!(n.y > 0)) n.set(0, 1, 0); b.p.push(p.x, p.y, p.z); b.n.push(n.x, n.y, n.z); b.m.push(K.seat) }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = s + j * (nx + 1) + i, c = a + nx + 1; b.i.push(a, c, a + 1, a + 1, c, c + 1) }
    b.box(door.x - w, y, z0, door.x + w, y + h - r, z1, K.seat, 'xXzZ').box(door.x - w - 0.004, y - 0.022, z0 - 0.004, door.x + w + 0.004, y, z1, M.brass)
    for (const x of [-w + 0.09, w - 0.09]) for (const z of [z0 + 0.06, z1 - 0.06]) b.lathe([door.x + x, F, z], [0, 1, 0], [[0.018, 0], [0.019, 0.006], [0.012, 0.014], [0.015, 0.2], [0.021, 0.27], [0.024, 0.29], [0.024, 0.31]], M.brass, 16)
  }
  // The lamps are the ones from the room.
  const g = sconce(), pos = g.attributes.position, nor = g.attributes.normal, mat = g.attributes.mat, v = new THREE.Vector3(), index = [...g.index!.array]
  hallLamps.forEach(([x, y, z], k) => {
    const turn = new THREE.Matrix4().makeRotationY(k < 2 ? 0 : k === 2 ? Math.PI : -Math.PI / 2), s = b.count
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(turn); b.p.push(v.x + x, v.y + y, v.z + z); v.fromBufferAttribute(nor, i).applyMatrix4(turn); b.n.push(v.x, v.y, v.z); b.m.push(mat.getX(i)) }
    b.i.push(...index.map((i) => i + s))
  })
  g.dispose()
  return b.done()
}

// One door leaf. It hangs at x = 0 and reaches to +x; both sides are finished.
function leaf() {
  const b = new Build(), W = door.half - 0.0015, H = door.high - 0.012, t = 0.024, cx = W / 2, cy = 1.62, r = 0.165
  b.box(0, 0.008, -t, W, H, t, K.upright, 'xXyY')
  for (const s of [-1, 1]) {
    const quad = (p: number[][], n: number[], mat: number) => { const c = b.count; p.forEach((q) => { b.p.push(q[0], q[1], s * q[2]); b.n.push(n[0], n[1], s * n[2]); b.m.push(mat) }); b.i.push(c, c + 1, c + 2, c + 2, c + 1, c + 3) }
    const flat = (x0: number, y0: number, x1: number, y1: number, mat: number) => quad([[x0, y0, t], [x1, y0, t], [x0, y1, t], [x1, y1, t]], [0, 0, 1], mat)
    const e = 0.10, p0 = 0.34, p1 = 1.10, h0 = 1.20
    flat(0, 0.008, W, p0, K.level); flat(0, p1, W, h0, K.level); flat(0, p0, e, p1, K.upright); flat(W - e, p0, W, p1, K.upright)
    // The sunken panel, with the brass line of the columns
    const cut = [[0, 0], [0.004, 0.005], [0.009, 0.003], [0.013, -0.006], [0.019, -0.013], [0.028, -0.014], [0.028, -0.0115], [0.034, -0.0115], [0.034, -0.014], [0.05, -0.014], [0.064, -0.008], [0.07, -0.005]]
    for (let k = 0; k + 1 < cut.length; k++) {
      const [i0, d0] = cut[k], [i1, d1] = cut[k + 1], l = Math.hypot(i1 - i0, d1 - d0) || 1, up = Math.abs(i1 - i0) / l, tilt = -(d1 - d0) / l, mat = k >= 5 && k <= 7 ? M.brass : K.upright
      const ring = (i: number, d: number) => [[e + i, p0 + i, t + d], [W - e - i, p0 + i, t + d], [W - e - i, p1 - i, t + d], [e + i, p1 - i, t + d]]
      const A = ring(i0, d0), B = ring(i1, d1)
      for (let q = 0; q < 4; q++) { const f = (q + 1) % 4, w = [[0, 1], [-1, 0], [0, -1], [1, 0]][q]; quad([A[q], A[f], B[q], B[f]], [w[0] * tilt, w[1] * tilt, up], mat === K.upright && q % 2 === 0 ? K.level : mat) }
    }
    { const i = 0.07, d = t - 0.005; quad([[e + i, p0 + i, d], [W - e - i, p0 + i, d], [e + i, p1 - i, d], [W - e - i, p1 - i, d]], [0, 0, 1], K.upright) }
    // Round the porthole: from the edge of the field to the circle.
    const N = 48, rim = (a: number) => { const c = Math.cos(a), d = Math.sin(a), k = Math.min(cx / Math.max(1e-6, Math.abs(c)), (d > 0 ? H - cy : cy - h0) / Math.max(1e-6, Math.abs(d))); return [cx + c * k, cy + d * k] }
    const stops = [...Array.from({ length: N }, (_, i) => (i / N) * 2 * Math.PI), ...[[W, H], [0, H], [0, h0], [W, h0]].map(([x, y]) => (Math.atan2(y - cy, x - cx) + 2 * Math.PI) % (2 * Math.PI))].sort((a, c) => a - c)
    stops.forEach((a, i) => { const c = stops[(i + 1) % stops.length], [x0, y0] = rim(a), [x1, y1] = rim(c); quad([[x0, y0, t], [x1, y1, t], [cx + r * Math.cos(a), cy + r * Math.sin(a), t], [cx + r * Math.cos(c), cy + r * Math.sin(c), t]], [0, 0, 1], K.upright) })
    b.lathe([cx, cy, 0], [0, 0, s], [[r - 0.012, 0], [r - 0.012, t + 0.006], [r - 0.006, t + 0.014], [r + 0.008, t + 0.018], [r + 0.022, t + 0.014], [r + 0.03, t + 0.006], [r + 0.032, t]], M.brass, 56)
    // Kick plate, push plate and a round bar to pull
    const plate = (x0: number, y0: number, x1: number, y1: number) => b.box(x0, y0, s > 0 ? t : -t - 0.003, x1, y1, s > 0 ? t + 0.003 : -t, M.brass)
    plate(0.03, 0.04, W - 0.03, 0.25); plate(W - 0.088, 0.98, W - 0.022, 1.42)
    b.tube([[W - 0.055, 1.04, s * (t + 0.002)], [W - 0.055, 1.04, s * (t + 0.04)], [W - 0.055, 1.055, s * (t + 0.052)], [W - 0.055, 1.2, s * (t + 0.054)], [W - 0.055, 1.345, s * (t + 0.052)], [W - 0.055, 1.36, s * (t + 0.04)], [W - 0.055, 1.36, s * (t + 0.002)]], 0.011, M.brass, 12)
  }
  return b.done()
}

const f3 = (v: number) => v.toFixed(3)
const vertex = `precision highp float;
in vec3 position,normal;in float mat;
#ifdef LEAF
in mat4 instanceMatrix;
#endif
uniform mat4 projectionMatrix,viewMatrix;
out vec3 world,rest;centroid out vec3 axis;flat out vec3 along;flat out float kind,own;
void main(){
  own=float(gl_InstanceID);kind=mat;rest=position;
#ifdef LEAF
  world=(instanceMatrix*vec4(position,1.)).xyz;axis=mat3(instanceMatrix)*normal;along=mat3(instanceMatrix)*vec3(1.,0.,0.);
#else
  float s=gl_InstanceID==0?1.:-1.;
  world=position*vec3(s,1.,1.);axis=normal*vec3(s,1.,1.);along=vec3(s,0.,0.);
#endif
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const fragment = `precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
uniform vec3 cameraPosition;
${lightGLSL}${woodGLSL}${noiseGLSL}
uniform sampler2D scroll,labels;uniform vec3 carpetTone,woodTone;
in vec3 world,rest;centroid in vec3 axis;flat in vec3 along;flat in float kind,own;out vec4 pixel;
// The hallway's own lamps, on the right side; the left one is folded over.
float lampOn(vec3 c,vec3 q,vec3 n){vec3 v=c-q;float d2=dot(v,v);return LAMP_R*LAMP_R*max(0.,(dot(n,v)/sqrt(d2)+.18)/1.18)/(d2+.012);}
float shineOn(vec3 c,vec3 o,vec3 d,float wide){vec3 v=c-o;float t=dot(v,d);if(t<0.)return 0.;float r=LAMP_R+wide*t;return min(.35,LAMP_R*LAMP_R/(r*r))*(1.-smoothstep(r*.55,r*1.35,length(v-d*t)));}
${hallLamps.map((l, i) => `const vec3 lamp${i}=vec3(${l.map(f3).join(',')});`).join('')}
float sum6(vec3 q,vec3 n){
  float side=smoothstep(${f3(ZT - 1.2)},${f3(ZT + 0.4)},q.z);
  return (lampOn(lamp0,q,n)+lampOn(lamp1,q,n)+lampOn(lamp2,q,n))*smoothstep(${f3(X1 + 1.6)},${f3(X1 - 0.1)},q.x)+lampOn(lamp3,q,n)+lampOn(lamp4,q,n)+lampOn(lamp5,q,n)*side;
}
// Three posters of films that were never made.
vec3 art(vec2 u,float id){
  vec2 p=vec2(u.x*.7,u.y);vec3 c;
  if(id<.5){ // a sun over still water
    float d=length(p-vec2(0.,.10));
    c=mix(vec3(.90,.36,.12),vec3(.10,.03,.12),smoothstep(-.1,.5,p.y));
    c=mix(c,vec3(1.,.78,.40),smoothstep(.205,.20,d));
    float wave=step(p.y,-.06),band=smoothstep(.35,.65,.5+.5*sin(p.y*150.+3.*sin(p.x*9.+p.y*30.)));
    c=mix(c,mix(vec3(.12,.04,.10),vec3(.95,.52,.20),band*smoothstep(.30,.0,abs(p.x)+.25*(-.06-p.y))),wave);
  }else if(id<1.5){ // a ringed world
    vec2 q=p-vec2(.03,.08);float d=length(q);
    c=mix(vec3(.01,.03,.07),vec3(.03,.13,.20),smoothstep(.5,-.5,p.y));
    c+=step(.9965,h1(vec3(floor(u*vec2(90.,130.)),3.)))*.8;
    vec2 g=vec2(q.x*.92+q.y*.38,(q.y*.92-q.x*.38)*3.6);float ring=smoothstep(.235,.245,length(g))*smoothstep(.33,.32,length(g));
    float lit=smoothstep(-.12,.16,q.y*.6-q.x*.8),ball=smoothstep(.166,.162,d);
    vec3 r=vec3(.92,.74,.46)*(.6+.4*sin(length(g)*190.));
    c=mix(c,r,ring*.9);c=mix(c,mix(vec3(.02,.07,.10),vec3(.22,.66,.68),lit)*(.85+.15*sin(q.y*70.+q.x*18.)),ball);
    c=mix(c,r,ring*step(g.y,0.)*.95);
  }else{ // a lone figure in a cone of light
    float w=.035+.42*(.36-p.y),cone=smoothstep(w,w-.05,abs(p.x))*step(p.y,.36);
    c=mix(vec3(.16,.012,.02),vec3(.34,.02,.035),.5+.5*sin(p.x*70.+2.*sin(p.x*13.)));
    c=mix(c,vec3(.98,.80,.50),cone*mix(.80,.34,clamp((.36-p.y)*1.3,0.,1.)));
    float floor2=smoothstep(.30,.29,length((p-vec2(0.,-.33))*vec2(1.,4.)));c=mix(c,vec3(1.,.86,.60),floor2*.8);
    float body=min(length((p-vec2(0.,-.125))*vec2(1.,.95))-.026,max(abs(p.x)-(.030+.05*(-.15-p.y)),max(p.y+.152,-.33-p.y)));
    c=mix(c,vec3(.03,.008,.012),smoothstep(.003,-.003,body));
  }
  // Title and one line below it
  c*=1.-(id>1.5?.86:.45)*smoothstep(id>1.5?-.30:-.24,-.37,u.y);
  float down=(-.345-u.y)/.11;
  if(down>0.&&down<1.)c=mix(c,vec3(1.,.88,.64),smoothstep(.2,.8,texture(labels,vec2(u.x*1.08+.5,(${posterText.top}.+${posterText.step}.*floor(id+.5)+${posterText.high}.*down)/1024.)).r));
  float e=max(abs(u.x),abs(u.y));return c*smoothstep(.5,.47,e);
}
void main(){
  int k=int(kind+.01);
  vec3 N=normalize(axis),V=normalize(cameraPosition-world),P=world;
  if(dot(N,V)<-.05)N=-N;
  float nv=clamp(dot(N,V),0.,1.);
  vec3 fold=vec3(P.x<0.?-1.:1.,1.,1.),Q=P*fold,M2=N*fold;
  if(k==${M.globe}){vec3 c=hall*.095*(lampTone*(.62+.55*pow(nv,1.5))+vec3(1.,.86,.62)*.32*pow(nv,3.))*mix(.20,1.,pow(nv,.85));pixel=vec4(c,1.);return;}
  if(k==${K.pane}){pixel=vec4(lampTone*hall*.016,1.);return;}
  // What lies towards the cinema takes the cinema's light, the rest the hallway's.
  float inner=clamp((${f3(room.back + 0.4)}-P.z)/.35,0.,1.)*smoothstep(.45,-.25,N.z),outer=1.-smoothstep(-.25,-.8,N.z)*step(P.z,${f3(room.back + 0.17)});
  float high=P.y-${f3(F)};
  float ao=mix(.45,1.,smoothstep(0.,.30,min(high,${f3(C - F)}-high)+.06));
  vec3 e=lampTone*hall*(sum6(Q,M2)*1.25+.00075*(1.+.4*M2.y)*mix(vec3(1.),vec3(1.2,.8,.7),.6))*outer,base,col;
  Light l;bool near=inner>.001;
  if(near){l=lightAt(vec3(P.xy,min(P.z,${f3(room.back - 0.15)}))-vec3(0.,0.,.1),false);e+=matte(l,N)*inner;}
  float rough=.9,coat=0.,metal=0.;
  vec2 u=abs(N.x)>.5?P.zy:abs(N.y)>.5?P.xz:P.xy;
  if(k==${K.poster}){
    bool end2=abs(N.z)>.5;
    float c=end2?${f3(big.x)}:Q.z<${f3((posters[0].z + posters[1].z) / 2)}?${f3(posters[0].z)}:${f3(posters[1].z)};
    vec2 s=end2?vec2(Q.x-c,P.y-${f3(posterY)})/vec2(${f3(big.w)},${f3(big.h)}):vec2(Q.z-c,P.y-${f3(posterY)})/vec2(${f3(posters[0].w)},${f3(posters[0].h)});
    s.x*=end2?-1.:-fold.x;if(end2)s.x*=fold.x;
    col=art(s,end2?2.:Q.z<${f3((posters[0].z + posters[1].z) / 2)}?0.:1.)*vec3(1.,.90,.74)*hall*.0145;rough=.12;coat=.8;
  }else if(k==${K.carpet}){
    vec4 t=texture(scroll,u/.62);float px=length(fwidth(u)),fine=1.-smoothstep(.0008,.005,px);
    base=carpetTone*(.62+.75*t.b)*(.7+.35*mix(.5,n3(vec3(u*420.,1.)),fine)+.25*n3(vec3(u*60.,4.)));
    // A border in the color of the brass runs along both walls.
    float edge=min(Q.x-${f3(X0)},Q.z<${f3(ZT)}?${f3(X1)}-Q.x:9.);if(Q.x>${f3(X1)})edge=min(Q.z-${f3(ZT)},${f3(Z1)}-Q.z);
    if(P.z>${f3(Z0)})base=mix(base,vec3(.26,.15,.055),.65*smoothstep(.006,0.,abs(edge-.30)-.012));
    ao*=mix(.5,1.,smoothstep(0.,.25,max(edge,P.z<${f3(Z0)}?1.:0.)));
    e+=doorLight(P,N);
    col=base*e*2.*ao+base*pow(1.-nv,3.)*e*.8;
  }else if(k==${K.paper}){
    // Pressed paper: the pattern lies smooth in a matt ground.
    vec4 t=texture(scroll,u/.40);
    vec3 ground=curtainTone*.42+vec3(.012,.004,.004);
    base=mix(ground*.72,ground*1.12+vec3(.014,.007,.003),smoothstep(.2,.8,t.b))*(.92+.16*n3(vec3(u*3.,7.)));
    ao*=mix(.6,1.,smoothstep(0.,.25,min(min(abs(Q.x-${f3(X0)})+step(.5,abs(N.x)),abs(Q.z-${f3(Z1)})+step(.5,abs(N.z))),1.)));
    rough=.38;coat=.14*smoothstep(.3,.7,t.b);col=base*e*2.2*ao;
  }else if(k==${K.seat}){
    // Velvet: dark where you look into it, bright along its edges.
    base=curtainTone*(.62+.3*n3(P*vec3(160.,60.,160.))+.2*n3(P*14.));col=base*e*2.*ao+curtainTone*e*pow(1.-nv,2.)*2.2;
  }else if(k==${K.ceiling}){base=vec3(.20,.125,.085)*(.9+.2*n3(P*vec3(60.,1.,60.)));col=base*e*1.6*ao;}
  else if(k==${M.brass}){
    metal=1.;base=vec3(.86,.55,.22);rough=.22;col=base*e*.16;
  }else{
    float silk;
#ifdef LEAF
    vec2 g=k==${K.level}?rest.yx:rest.xy;float plank=own*2.+(k==${K.level}?floor(rest.y*2.)+7.:rest.x<.1?1.:rest.x>${f3(door.half - 0.104)}?2.:3.);
#else
    float across=abs(N.x)>.5?P.z:abs(N.z)>.5?P.x:P.x+P.z;
    vec2 g=k==${K.level}?vec2(P.y+(abs(N.y)>.5?P.z+P.x:0.),abs(N.x)>.5||abs(N.y)>.5&&abs(Q.x-${f3(door.x)})>${f3(door.half + 0.2)}?P.z:P.x):vec2(across,P.y);
    float plank=k==${K.level}?floor(high*7.)+31.:floor(across/.46+.5)+(P.x<0.?50.:0.);
#endif
    base=walnut(g.x,g.y,plank,woodTone,silk)*1.5*(1.+.7*silk*(.35+2.*dot(V,vec3(.0,.35,.6))));
    if(k==${K.panel}){
      // The panelling: a sunken field with a fine brass line, every 92 cm.
      vec2 s=vec2((fract(across_()/.92)-.5)*.92,high-.543),h=vec2(.375,.305),o=abs(s)-h;float d=max(o.x,o.y);
      vec2 way=o.x>o.y?vec2(sign(s.x),0.):vec2(0.,sign(s.y));
      float lip=smoothstep(-.030,-.022,d)*smoothstep(.004,-.004,d),brass=smoothstep(.0035,.0015,abs(d+.040));
      vec3 T=abs(N.x)>.5?vec3(0.,0.,1.):vec3(1.,0.,0.);
      N=normalize(N-(T*way.x+vec3(0.,1.,0.)*way.y)*lip*.75*sin((d+.013)*300.));
      base*=1.-.55*exp(-abs(d)/.0025)-.35*exp(-abs(d+.028)/.003);base=mix(base,vec3(.62,.38,.14),brass);
    }
    rough=.30;coat=.75;col=base*e*ao;
  }
  if(any(isnan(col)))col=vec3(0.);
  vec3 bend=fwidth(N);rough=min(.8,sqrt(rough*rough+min(.4,dot(bend,bend)*.9)));
  if(coat+metal>0.){
    vec3 R=reflect(-V,N),r=R*fold;float wide=rough*rough*1.4+.012;
    vec3 s=lampTone*hall*(shineOn(lamp0,Q,r,wide)+shineOn(lamp1,Q,r,wide)+shineOn(lamp2,Q,r,wide)+shineOn(lamp3,Q,r,wide)+shineOn(lamp4,Q,r,wide))*outer+e*.4;
    if(near)s+=roomSpace(vec3(P.xy,${f3(room.back - 0.05)}),R,rough,matte(l,R)*.35)*inner;
    // Brass mirrors the hallway: bright towards the lamps and the ceiling, dark below.
    if(metal>.5)col+=base*(s+lampTone*hall*outer*(.0006+.0055*smoothstep(-.35,.75,R.y+.35*abs(R.x))*smoothstep(1.25,.35,abs(R.y))));
    else{float f=.04+.96*pow(1.-nv,5.);col=col*(1.-f*coat)+f*coat*s*ao;}
  }
  pixel=vec4(clamp(col,0.,24.),1.);
}`.replace('across_()', '(abs(N.x)>.5?P.z:P.x)')

export function createFoyer(shared: Record<string, THREE.IUniform>) {
  const group = new THREE.Group()
  const make = (defines: Record<string, number>) => new THREE.RawShaderMaterial({ name: 'foyer', glslVersion: THREE.GLSL3, uniforms: shared, vertexShader: vertex, fragmentShader: withDistance(fragment), defines, side: THREE.DoubleSide })
  const g = passage(), halls = new THREE.InstancedBufferGeometry()
  Object.assign(halls.attributes, g.attributes); halls.index = g.index; halls.instanceCount = 2
  const hall = new THREE.Mesh(halls, make({}))
  // Eight leaves: two pairs that move, two at the far ends that stay shut.
  const leaves = new THREE.InstancedMesh(leaf(), make({ LEAF: 1 }), 8), m = new THREE.Matrix4()
  const hang = (i: number, x: number, z: number, turn: number) => leaves.setMatrixAt(i, m.makeRotationY(turn).setPosition(x, F, z))
  const zc = (ZT + Z1) / 2
  for (const [k, s] of [-1, 1].entries()) { hang(4 + 2 * k, s * (X2 + 0.03), zc - door.half, -Math.PI / 2); hang(5 + 2 * k, s * (X2 + 0.03), zc + door.half, Math.PI / 2) }
  const swing = (side: number, open: number) => {
    const a = open * 1.52, s = side ? 1 : -1, L = door.x - door.half, R = door.x + door.half
    // Never quite in step, like real doors.
    const b = Math.max(0, Math.min(1, open * 1.06 - 0.03)) * 1.52
    hang(2 * side, s > 0 ? L : -R, door.z, -a); hang(2 * side + 1, s > 0 ? R : -L, door.z, Math.PI + b)
    leaves.instanceMatrix.needsUpdate = true
  }
  swing(0, 0); swing(1, 0)
  for (const o of [hall, leaves]) { o.frustumCulled = false; o.matrixAutoUpdate = false; o.renderOrder = 0.7; o.name = 'foyer'; group.add(o) }
  // Everything here lies at the back wall and behind it.
  const box = new THREE.Box3(new THREE.Vector3(-10, 0, room.back - 0.3), new THREE.Vector3(10, 6, Z1 + 0.3))
  return { group, hall, leaves, swing, fit(view: THREE.Frustum) { hall.visible = leaves.visible = view.intersectsBox(box) }, dispose() { for (const o of [hall, leaves]) { o.geometry.dispose(); (o.material as THREE.Material).dispose() } } }
}
void lampAt
