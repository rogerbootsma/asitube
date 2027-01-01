// Her face in the rear-view mirror: a small second view, shown on the glass.
import type { V3 } from './rig'
const WIDE = 704, HIGH = 128
export const glass = { at: [-.001, 1.189, -.416] as V3, wide: .236, high: .044 }

export function createMirror(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()!
  for (const [type, text] of [[gl.VERTEX_SHADER, `#version 300 es
uniform mat4 view,projection;uniform vec3 at;out vec2 p;
void main(){p=(vec2(gl_VertexID&1,gl_VertexID>>1)-.5)*vec2(${glass.wide},${glass.high});gl_Position=projection*view*vec4(at+vec3(p,.004),1.);}`],
  [gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;uniform sampler2D face;uniform float dim;uniform vec3 glow;in vec2 p;out vec4 pixel;
void main(){
  vec2 d=abs(p)-vec2(.102-.22*p.y,.0115);if(length(max(d,vec2(0.)))>.010)discard;
  // A mirror swaps left and right.
  vec4 c=texture(face,vec2(.5-p.x/${glass.wide},.5+p.y/${glass.high}));
  float horizon=1.-smoothstep(.0,.034,abs(p.y+.018));
  vec3 back=mix(vec3(.026,.05,.106),vec3(.155,.205,.28),horizon);
  pixel=vec4(mix(back,c.rgb*.94+vec3(.012,.022,.04),c.a)*(1.-.2*dim)+glow*.05,1.);
}`]] as const) { const s = gl.createShader(type)!; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s); gl.deleteShader(s) }
  gl.linkProgram(program)
  const color = gl.createTexture()!, depth = gl.createRenderbuffer()!, target = gl.createFramebuffer()!, empty = gl.createVertexArray()!
  const held = gl.getParameter(gl.FRAMEBUFFER_BINDING)
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, color); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, WIDE, HIGH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, WIDE, HIGH)
  gl.bindFramebuffer(gl.FRAMEBUFFER, target)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth)
  gl.bindFramebuffer(gl.FRAMEBUFFER, held); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindRenderbuffer(gl.RENDERBUFFER, null)
  let places: (WebGLUniformLocation | null)[] | undefined
  return {
    // `paint` draws her as seen from the glass, looking at `face`.
    draw(face: V3, paint: (view: number[], projection: number[], screen: [number, number]) => void, view: ArrayLike<number>, projection: ArrayLike<number>, dim: number, glow: V3) {
      const frame = gl.getParameter(gl.FRAMEBUFFER_BINDING), port = gl.getParameter(gl.VIEWPORT), clear = gl.getParameter(gl.COLOR_CLEAR_VALUE)
      // Seen from a little ahead of the glass, so both eyes show.
      const g = glass.at, e = [g[0] - .15, g[1] + .015, g[2] - .27], z = [e[0] - face[0], e[1] - face[1], e[2] - face[2]], l = Math.hypot(...z); z.forEach((v, i) => (z[i] = v / l))
      const m = Math.hypot(z[0], z[2]), x = [z[2] / m, 0, -z[0] / m], y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], d = (a: number[]) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2])
      const look = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1]
      const f = l / .078, n = .03, F = 4, lens = [f * HIGH / WIDE, 0, 0, 0, 0, f, 0, 0, 0, 0, (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0]
      gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.viewport(0, 0, WIDE, HIGH); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      paint(look, lens, [WIDE, HIGH])
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.viewport(port[0], port[1], port[2], port[3]); gl.clearColor(clear[0], clear[1], clear[2], clear[3])
      places ??= ['view', 'projection', 'at', 'face', 'dim', 'glow'].map(k => gl.getUniformLocation(program, k))
      gl.useProgram(program); gl.bindVertexArray(empty); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, color); gl.generateMipmap(gl.TEXTURE_2D)
      gl.uniformMatrix4fv(places[0], false, view as Float32Array); gl.uniformMatrix4fv(places[1], false, projection as Float32Array); gl.uniform3f(places[2], g[0], g[1], g[2]); gl.uniform1i(places[3], 0); gl.uniform1f(places[4], dim); gl.uniform3f(places[5], glow[0], glow[1], glow[2])
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      gl.bindTexture(gl.TEXTURE_2D, null); gl.bindVertexArray(null); gl.useProgram(null)
    },
    dispose() { gl.deleteProgram(program); gl.deleteTexture(color); gl.deleteRenderbuffer(depth); gl.deleteFramebuffer(target); gl.deleteVertexArray(empty) },
  }
}
