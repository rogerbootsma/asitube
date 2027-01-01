// The soft shadow she casts on the seat. A thin sheet lies over cushion and
// backrest; each of its points asks how far away her body and tails are, with
// the same distance fields that the tails use to feel each other.
import { dot, len, sub, type V3 } from './rig'

const WIDE = 25
type Line = [number, number][]
export function createContact(gl: WebGL2RenderingContext, solids: (p: V3) => number, scale: number) {
  const program = gl.createProgram()!
  for (const [type, text] of [[gl.VERTEX_SHADER, `#version 300 es
layout(location=0) in vec3 at;layout(location=1) in float shade;uniform mat4 view,projection;out float s;
void main(){s=shade;vec4 e=view*vec4(at,1.);e.xyz*=1.-.022/max(.3,length(e.xyz));gl_Position=projection*e;}`],
  [gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;in float s;out vec4 pixel;
void main(){float a=clamp(s,0.,1.);pixel=vec4(mix(vec3(1.),vec3(.30,.255,.27),a*a*(3.-2.*a)*.5+a*.5),1.);}`]] as const) {
    const s = gl.createShader(type)!; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s); gl.deleteShader(s)
  }
  gl.linkProgram(program)
  let points: V3[] = [], rows = 0, turn = 0, filled = 0
  let shade = new Float32Array(0), faces = 0
  const vao = gl.createVertexArray()!, spots = gl.createBuffer()!, tones = gl.createBuffer()!, order = gl.createBuffer()!
  // Pull a point onto the surface of the seat.
  const settle = (p: V3, lift: number): V3 => {
    for (let i = 0; i < 6; i++) {
      const a = solids(p), d = a - lift, e = .002, g: V3 = [solids([p[0] + e, p[1], p[2]]) - a, solids([p[0], p[1] + e, p[2]]) - a, solids([p[0], p[1], p[2] + e]) - a], l = len(g) || 1
      p = [p[0] - g[0] / l * d, p[1] - g[1] / l * d, p[2] - g[2] / l * d]
    }
    return p
  }
  return {
    // `line` runs over the seat from front to back, as [height, depth] pairs.
    lay(line: Line, middle: number, half: number) {
      const path: [number, number][] = []
      line.forEach((q, i) => { if (!i) return path.push(q); const p = line[i - 1], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / .035)); for (let k = 1; k <= n; k++) path.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]) })
      rows = path.length; points = []; filled = 0
      // The padding of the backrest bulges out a little further than its field.
      for (const [y, z] of path) for (let c = 0; c < WIDE; c++) points.push(settle([middle + (c / (WIDE - 1) * 2 - 1) * half, y, z], y > line[2][0] + .015 ? .055 : .002))
      shade = new Float32Array(points.length)
      const ix: number[] = []
      for (let r = 1; r < rows; r++) for (let c = 1; c < WIDE; c++) { const a = (r - 1) * WIDE + c - 1, b = a + 1, d = r * WIDE + c - 1, e = d + 1; ix.push(a, b, d, d, b, e) }
      faces = ix.length
      const held = gl.getParameter(gl.VERTEX_ARRAY_BINDING)
      gl.bindVertexArray(vao)
      gl.bindBuffer(gl.ARRAY_BUFFER, spots); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points.flat()), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0)
      gl.bindBuffer(gl.ARRAY_BUFFER, tones); gl.bufferData(gl.ARRAY_BUFFER, shade, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 0, 0)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW)
      gl.bindVertexArray(held)
    },
    // Body parts as capsules in centimetres; one third of the sheet per picture.
    feel(body: [V3, V3, number][], tails: (p: V3) => number, toFox: (p: V3) => V3) {
      const all = filled < 1, parts = all ? 1 : 3
      turn = (turn + 1) % parts; filled = 1
      for (let i = turn; i < points.length; i += parts) {
        const p = toFox(points[i]); let light = 1
        for (const [a, b, r] of body) {
          const ab = sub(b, a), ap = sub(p, a), t = Math.max(0, Math.min(1, dot(ap, ab) / (dot(ab, ab) + 1e-6)))
          const d = Math.max(0, Math.hypot(ap[0] - ab[0] * t, ap[1] - ab[1] * t, ap[2] - ab[2] * t) - r)
          light *= 1 - .60 * Math.exp(-d / 8.5)
        }
        light *= 1 - .72 * Math.exp(-Math.max(0, tails(p)) / 8)
        // Soft ends, so the sheet itself never shows.
        const c = i % WIDE / (WIDE - 1), r = Math.floor(i / WIDE) / (rows - 1), edge = Math.min(1, Math.min(c, 1 - c) * 7) * Math.min(1, Math.min(r, 1 - r) * 9)
        const now = (1 - light) * edge
        shade[i] = all ? now : shade[i] + (now - shade[i]) * .7
      }
    },
    draw(view: ArrayLike<number>, projection: ArrayLike<number>) {
      if (!faces) return
      gl.useProgram(program)
      gl.uniformMatrix4fv(gl.getUniformLocation(program, 'view'), false, view as Float32Array); gl.uniformMatrix4fv(gl.getUniformLocation(program, 'projection'), false, projection as Float32Array)
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, tones); gl.bufferSubData(gl.ARRAY_BUFFER, 0, shade)
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD)
      gl.blendFuncSeparate(gl.ZERO, gl.SRC_COLOR, gl.ZERO, gl.ONE)
      gl.drawElements(gl.TRIANGLES, faces, gl.UNSIGNED_SHORT, 0)
      gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null); gl.useProgram(null)
    },
    // In the seat's own measure, for the tests.
    get darkest() { return shade.reduce((a, b) => Math.max(a, b), 0) }, scale,
    dispose() { gl.deleteProgram(program); gl.deleteVertexArray(vao); [spots, tones, order].forEach(b => gl.deleteBuffer(b)) },
  }
}
