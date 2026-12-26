import * as THREE from 'three'

// ---------------------------------------------------------------------------
// What the curtains need, worked out once instead of for every pixel.
//
// Sheets: the folds of every bay as a picture, one layer each. Red is how far
// the cloth stands out, green and blue how steeply that changes along the wall
// and upwards. With its smaller versions it also stays calm far away.
// Pile: one tile of soft noise with its own slopes.
// ---------------------------------------------------------------------------
export const sheetTall = 7.7, sheetEdge = 0.15
export const sheetGLSL = `
uniform highp sampler2DArray sheets;
vec3 onSheet(float s,float y,vec2 sheet){return vec3((s+${sheetEdge})*sheet.y,y/${sheetTall},sheet.x);}
float foldAt(float s,float y,vec2 sheet){return textureLod(sheets,onSheet(s,y,sheet),0.).r;}
`
// folds: the formula, GLSL `float fold(float s,float y,float seed)`. bays: length and seed.
export function createSheets(renderer: THREE.WebGLRenderer, folds: string, bays: number[][], lite: boolean) {
  let disposed = false
  const W = lite ? 512 : 1024, H = 96, target = new THREE.WebGLArrayRenderTarget(W, H, bays.length, { depthBuffer: false, type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 8 })
  const material = new THREE.RawShaderMaterial({
    name: 'sheets', glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { bay: { value: new THREE.Vector2() } },
    vertexShader: 'in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}',
    fragmentShader: `precision highp float;in vec2 uv;out vec4 pixel;uniform vec2 bay;${folds}
void main(){float s=uv.x*(bay.x+${2 * sheetEdge})-${sheetEdge},y=uv.y*${sheetTall};
pixel=vec4(fold(s,y,bay.y),(fold(s+.003,y,bay.y)-fold(s-.003,y,bay.y))/.006,(fold(s,y+.02,bay.y)-fold(s,y-.02,bay.y))/.04,1.);}`,
  })
  const page = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material), camera = new THREE.Camera()
  page.frustumCulled = false
  return {
    texture: target.texture,
    async draw() {
      const was = renderer.getRenderTarget()
      renderer.setRenderTarget(target); const ready = renderer.compileAsync(page, camera); renderer.setRenderTarget(was)
      await ready
      if (disposed) { material.dispose(); page.geometry.dispose(); return }
      const now = renderer.getRenderTarget()
      // The smaller versions are made after the last layer only.
      target.texture.generateMipmaps = false
      bays.forEach((b, i) => { material.uniforms.bay.value.set(b[0], b[1]); if (i === bays.length - 1) target.texture.generateMipmaps = true; renderer.setRenderTarget(target, i); renderer.render(page, camera) })
      renderer.setRenderTarget(now); material.dispose(); page.geometry.dispose()
    },
    dispose() { disposed = true; target.dispose() },
  }
}

export const pileGLSL = `
uniform sampler2D pile;
// x: noise, y and z: how much it grows a quarter step right and up, w: other noise.
vec4 pileAt(vec2 q){vec4 t=texture(pile,q/128.);t.yz=t.yz*2.-1.;return t;}
`
export function drawPile() {
  const cells = 128, S = 512, out = new Uint8Array(S * S * 4), grid = [0, 1].map((k) => { let seed = 91 + k * 17; return Float32Array.from({ length: cells * cells }, () => (seed = (seed * 16807) % 2147483647) / 2147483647) })
  const noise = (g: Float32Array, x: number, y: number) => {
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), m = cells - 1
    const at = (p: number, q: number) => g[(q & m) * cells + (p & m)]
    return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const p = (x + 0.5) / 4, q = (y + 0.5) / 4, n = noise(grid[0], p, q)
    out.set([n * 255, (0.5 + 0.5 * (noise(grid[0], p + 0.25, q) - n)) * 255, (0.5 + 0.5 * (noise(grid[0], p, q + 0.25) - n)) * 255, noise(grid[1], p, q) * 255], (y * S + x) * 4)
  }
  const t = new THREE.DataTexture(out, S, S)
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true
  return t
}

// Bays of cloth: only those in view, the nearest first, each as finely divided
// as its size in the picture asks for.
export function createDrape(material: THREE.Material, bays: { bay: number[]; look: number[]; sheet: number[]; box: THREE.Box3; middle: THREE.Vector3 }[], fine: [number, number][]) {
  const group = new THREE.Group(), n = bays.length
  const meshes = fine.map(([X, Y]) => {
    // Columns of the cloth in both orders, so the near folds are drawn first.
    const plane = new THREE.PlaneGeometry(1, 1, X, Y).translate(0.5, 0.5, 0), there: number[] = []
    for (let i = 0; i < X; i++) for (let j = 0; j < Y; j++) { const a = j * (X + 1) + i, b = a + X + 1; there.push(a, b, a + 1, b, b + 1, a + 1) }
    const back: number[] = []
    for (let i = X - 1; i >= 0; i--) back.push(...there.slice(i * Y * 6, (i + 1) * Y * 6))
    const order = [there, back].map((v) => new THREE.BufferAttribute(new Uint16Array(v), 1))
    const make = () => new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), a = { bay: make(), look: make(), sheet: new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2) }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', plane.attributes.position); g.setIndex(order[0]); for (const [k, v] of Object.entries(a)) g.setAttribute(k, v)
    const m = new THREE.Mesh(g, material); m.frustumCulled = false; m.matrixAutoUpdate = false; group.add(m)
    return { m, g, a, order, ids: '' }
  })
  const near = new THREE.Vector3()
  return {
    group,
    // px: how many pixels a metre covers at one metre from the eye.
    fit(eye: THREE.Vector3, view: THREE.Frustum, px: number, way: number) {
      const list = bays.map((b, i) => ({ i, d: b.box.distanceToPoint(eye), m: near.copy(b.middle).distanceToSquared(eye) })).filter((b) => view.intersectsBox(bays[b.i].box)).sort((a, b) => a.m - b.m)
      const sets: number[][] = fine.map(() => [])
      // A fold drawn with too few strips would stray from its curve by `err` metres.
      for (const b of list) { let k = fine.length - 1; for (; k > 0; k--) { const step = bays[b.i].bay[1] / fine[k][0], err = step * step * 6.3; if ((err * px) / Math.max(0.3, b.d) < 0.45) break } sets[k].push(b.i) }
      meshes.forEach((q, k) => {
        const ids = sets[k], name = ids.join()
        q.m.visible = ids.length > 0
        if (ids.length) q.g.setIndex(q.order[way < 0 ? 1 : 0])
        if (name === q.ids) return
        q.ids = name; q.g.instanceCount = ids.length
        ids.forEach((id, j) => { q.a.bay.set(bays[id].bay, j * 4); q.a.look.set(bays[id].look, j * 4); q.a.sheet.set(bays[id].sheet, j * 2) })
        for (const v of Object.values(q.a)) v.needsUpdate = true
      })
    },
    dispose() { meshes.forEach((q) => q.g.dispose()) },
  }
}
