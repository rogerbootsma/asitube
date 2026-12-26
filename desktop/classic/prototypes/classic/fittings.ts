import * as THREE from 'three'
import { lightGLSL, withDistance } from './light'
import { door, floorAt, places, room, stage } from './plan'

// The small things: numbered plates on the seats, letters at the rows, exit
// signs and footlights. One mesh, one draw, and one sheet with all lettering.
const LETTERS = 'ABCDEF', SIZE = 1024
export const posterText = { top: 448, step: 170, high: 160 }
export function drawLabels() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = SIZE
  const c = canvas.getContext('2d')!
  c.fillStyle = '#000'; c.fillRect(0, 0, SIZE, SIZE); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'
  const serif = 'Didot, "Bodoni MT", "Playfair Display", Georgia, "Times New Roman", serif'
  const fit = (t: string, x: number, y: number, size: number, wide: number, face = serif, weight = '400') => { do { c.font = `${weight} ${size}px ${face}`; size -= 2 } while (c.measureText(t).width > wide && size > 8); c.fillText(t, x, y) }
  places.forEach((p, i) => fit(p.label, (i % 10 + 0.5) * 102.4, (Math.floor(i / 10) + 0.5) * 51.2 + 2, 44, 88, serif, '600'))
  for (let i = 0; i < 6; i++) fit(LETTERS[i], i * 128 + 64, 380, 118, 110, serif, '600')
  // Exit: somebody on the way through a door
  c.save(); c.translate(752, 312); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#fff'
  c.fillRect(150, 18, 62, 96); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.globalCompositeOperation = 'source-over'
  c.beginPath(); c.arc(116, 30, 10, 0, 7); c.fillStyle = '#fff'; c.fill()
  const limb = (w: number, ...p: number[]) => { c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke() }
  limb(15, 107, 50, 96, 72); limb(9, 108, 48, 126, 60, 140, 54); limb(9, 104, 48, 86, 50, 76, 64); limb(10, 98, 74, 114, 86, 112, 108); limb(10, 94, 74, 82, 92, 62, 94)
  c.restore()
  ;[['AMBER TIDE', 'The sea remembers every sunset'], ['A RING OF SALT', 'One planet. One keeper.'], ['LAST CURTAIN CALL', 'Tonight, the house is full']].forEach(([a, b], i) => {
    const y = posterText.top + i * posterText.step
    fit(a.split('').join('\u200a'), 512, y + 58, 96, 960); fit(b, 512, y + 130, 40, 900, 'Georgia, serif', 'italic 400')
  })
  const t = new THREE.CanvasTexture(canvas); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter
  return t
}

const K = { brass: 0, plate: 1, letter: 2, exit: 3, bulb: 4, shell: 5, black: 6 }
function model() {
  const p: number[] = [], n: number[] = [], uv: number[] = [], kind: number[] = [], index: number[] = []
  const add = (q: THREE.Vector3, m: THREE.Vector3, u: number, v: number, k: number) => { p.push(q.x, q.y, q.z); n.push(m.x, m.y, m.z); uv.push(u, v); kind.push(k); return p.length / 3 - 1 }
  const V = (a: number[]) => new THREE.Vector3(...a), Y = new THREE.Vector3(0, 1, 0)
  // A plate with round corners and a turned edge. `label`: x, y, w, h on the sheet.
  const plate = (at: number[], right: number[], up: THREE.Vector3, w: number, h: number, r: number, thick: number, face: number, label: number[], rim = K.brass, edge = 0.004) => {
    const o = V(at), u = V(right), out = u.clone().cross(up).normalize(), rings: [number, number, THREE.Vector3[]][] = []
    const shape = (inset: number) => { const s: number[][] = [], q = Math.max(0.001, r - inset); for (const [sx, sy, a0] of [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]]) for (let i = 0; i <= 5; i++) { const a = ((a0 + i * 18) * Math.PI) / 180; s.push([sx * (w / 2 - r) + q * Math.cos(a), sy * (h / 2 - r) + q * Math.sin(a), Math.cos(a), Math.sin(a)]) } return s }
    const put = (inset: number, z: number, lean: number, k: number) => { const ids = shape(inset).map(([x, y, a, b]) => add(o.clone().addScaledVector(u, x).addScaledVector(up, y).addScaledVector(out, z), u.clone().multiplyScalar(a * lean).addScaledVector(up, b * lean).addScaledVector(out, 1 - lean).normalize(), (label[0] + label[2] * (x / w + 0.5)) / SIZE, (label[1] + label[3] * (0.5 - y / h)) / SIZE, k)); rings.push([inset, z, []]); return ids }
    const join = (a: number[], b: number[]) => { const N = a.length; for (let i = 0; i < N; i++) { const j = (i + 1) % N; index.push(a[i], a[j], b[i], b[i], a[j], b[j]) } }
    join(put(0, 0, 1, rim), put(0, thick - edge * 0.6, 1, rim)); join(put(0, thick - edge * 0.6, 0.75, rim), put(edge * 0.5, thick, 0.3, rim)); join(put(edge * 0.5, thick, 0.2, rim), put(edge, thick - edge * 0.25, -0.2, rim))
    const f = put(edge, thick - edge * 0.25, 0, face), c = add(o.clone().addScaledVector(out, thick - edge * 0.25), out, (label[0] + label[2] / 2) / SIZE, (label[1] + label[3] / 2) / SIZE, face)
    f.forEach((a, i) => index.push(c, a, f[(i + 1) % f.length]))
  }
  // Seat numbers, on the back of every seat where the row behind reads them
  const lean = new THREE.Vector3(0, 1, 0.13).normalize()
  places.forEach((s, i) => {
    plate([s.x, s.y + 0.95, s.z + 0.1475], [1, 0, 0], lean, 0.082, 0.040, 0.012, 0.006, K.plate, [(i % 10) * 102.4, Math.floor(i / 10) * 51.2, 102.4, 51.2])
    // Row letters, glowing softly, on the arms along the stairs
    if (Math.abs(s.x) > 3 && Math.abs(s.x) < 3.3) {
      const q = Math.sign(s.x), row = LETTERS.indexOf(s.label[0])
      plate([q * (Math.abs(s.x) + 0.549), s.y + 0.40, s.z - 0.33], [0, 0, -q], Y, 0.088, 0.088, 0.012, 0.012, K.letter, [row * 128, 312, 128, 128], K.brass, 0.006)
    }
  })
  // Exit signs over the doors
  for (const q of [-1, 1]) plate([q * door.x, floorAt(room.back) + door.high + 0.35, room.back - 0.005], [-1, 0, 0], Y, 0.40, 0.20, 0.012, 0.055, K.exit, [768, 312, 256, 128], K.brass, 0.010)
  // Footlights: fluted brass shells, open towards the stage
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 0.74, o = new THREE.Vector3(x, stage.high, stage.front - 0.20), A = 28, B = 8, first = p.length / 3
    const at = (a: number, b: number) => { const f = (a / A) * Math.PI, g = (b / B) * Math.PI * 0.5, r = 0.082 * (1 + 0.11 * Math.abs(Math.sin(f * 5.5)) * Math.cos(g)); return new THREE.Vector3(Math.cos(f) * Math.cos(g) * r, Math.sin(g) * r * 0.95, Math.sin(f) * Math.cos(g) * r * 0.9) }
    for (let b = 0; b <= B; b++) for (let a = 0; a <= A; a++) { const q = at(a, b), m = at(a + 0.5, b).sub(at(a - 0.5, b)).cross(at(a, b + 0.5).sub(at(a, b - 0.5))).normalize(); if (m.dot(q) < 0) m.negate(); add(q.add(o), m, a / A, b / B, K.shell) }
    for (let b = 0; b < B; b++) for (let a = 0; a < A; a++) { const s = first + b * (A + 1) + a, t = s + A + 1; index.push(s, s + 1, t, t, s + 1, t + 1) }
    const ball = new THREE.SphereGeometry(0.026, 14, 10), s = p.length / 3, bp = ball.attributes.position
    for (let k = 0; k < bp.count; k++) add(new THREE.Vector3().fromBufferAttribute(bp, k).add(o).add(new THREE.Vector3(0, 0.034, 0.008)), new THREE.Vector3().fromBufferAttribute(ball.attributes.normal, k), 0, 0, K.bulb)
    for (const k of ball.index!.array) index.push(s + k)
    ball.dispose()
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 1)); g.setIndex(index)
  return g
}

export function createFittings(shared: Record<string, THREE.IUniform>) {
  const material = new THREE.RawShaderMaterial({
    name: 'fittings', glslVersion: THREE.GLSL3, uniforms: shared, side: THREE.DoubleSide,
    vertexShader: 'precision highp float;in vec3 position,normal;in vec2 uv;in float kind;uniform mat4 projectionMatrix,viewMatrix;centroid out vec3 world,axis;centroid out vec2 at;flat out float what;void main(){world=position;axis=normal;at=uv;what=kind;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader: withDistance(`precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
uniform vec3 cameraPosition;uniform sampler2D labels;
${lightGLSL}
centroid in vec3 world,axis;centroid in vec2 at;flat in float what;out vec4 pixel;
void main(){
  int k=int(what+.01);vec3 V=normalize(cameraPosition-world),N=normalize(axis);bool inside=dot(N,V)<0.;if(inside)N=-N;
  float nv=clamp(dot(N,V),0.,1.),text=texture(labels,at).r;
  // Everything lit by itself keeps on glowing a little during the film.
  if(k==${K.bulb}){pixel=vec4((lampTone*.8+vec3(.3,.22,.12))*globes*.085*(.5+.5*nv),1.);return;}
  if(k==${K.letter}){pixel=vec4(mix(vec3(.010,.006,.004),(lampTone*vec3(1.2,1.,.8)+vec3(.12,.06,.02))*stairs*.075,smoothstep(.25,.75,text)),1.);return;}
  if(k==${K.exit}){pixel=vec4(mix(vec3(.004,.085,.038),vec3(.62,.80,.66),smoothstep(.25,.75,text))*mix(.24,.50,clamp(globes/28.,0.,1.)),1.);return;}
  Light l=lightAt(world+N*.13,true);
  vec3 e=matte(l,N)+doorLight(world,N),base=vec3(.86,.55,.22);
  float rough=.26,mark=0.;
  if(k==${K.plate}){mark=smoothstep(.25,.75,text);base*=.92+.08*sin(at.y*9000.);rough=.32;}
  vec3 bend=fwidth(N);rough=min(.8,sqrt(rough*rough+min(.4,dot(bend,bend)*.9)));
  vec3 R=reflect(-V,N),col=base*e*.40+base*roomSpace(world,R,rough,matte(l,R)*.9);
  if(k==${K.shell}&&inside)col+=base*lampTone*globes*.022;
  col=mix(col,vec3(.02,.012,.008)*(e+.2),mark*.93);
  if(any(isnan(col)))col=vec3(0.);
  pixel=vec4(clamp(col,0.,16.),1.);
}`),
  })
  const mesh = new THREE.Mesh(model(), material)
  mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.name = 'fittings'; mesh.renderOrder = 0.15
  return { mesh, dispose() { mesh.geometry.dispose(); material.dispose() } }
}
