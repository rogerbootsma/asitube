import * as T from 'three'
import { places } from './places'
import type { Frame } from './stage'

type Active = NonNullable<Frame['appearance']>

export function upholsteryBindings(gl: WebGL2RenderingContext) {
  const scratch = new T.Color()
  const palette = new Float32Array(15)
  let style: Active['selection']['look'] | undefined
  const input = (u: WebGLUniformLocation, hex: number) => {
    const c = scratch.setHex(hex)
    gl.uniform3f(u, c.r, c.g, c.b)
  }
  return {
    shared(u: Record<string, WebGLUniformLocation>, f: Frame, selection: Active['selection'], hides: WebGLTexture) {
      const { look } = selection
      gl.uniform1f(u.time, f.reduced ? 0 : f.t)
      gl.uniform1i(u.eco, Number(f.eco))
      const eye = places[f.ride?.seat ?? 0]
      gl.uniform3f(u.eye, eye.x, 1.125 + (f.eye ?? .07), eye.z)
      if (u['pal[0]']) {
        if (style !== look) {
          const colors = look.palette ?? [look.main, look.second, look.thread, look.glow[0], look.glow[1]]
          for (let i = 0; i < 5; i++) scratch.setHex(colors[i] ?? colors[0]).toArray(palette, i * 3)
          style = look
        }
        gl.uniform3fv(u['pal[0]'], palette)
      }
      input(u.thread, look.thread)
      input(u.second, look.second)
      input(u.glowA, look.glow[0])
      input(u.glowB, look.glow[1])
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, hides)
      gl.uniform1i(u.hides, 1)
      gl.activeTexture(gl.TEXTURE0)
    },
    surface(u: Record<string, WebGLUniformLocation>, selection: Active['selection'], zone: number, original: T.Color) {
      const { look } = selection
      gl.uniform1f(u.zone, zone)
      if (look.tint && (zone <= 5 || zone === 16 || zone === 18)) {
        gl.uniform3f(u.diffuse, original.r, original.g, original.b)
      } else {
        input(u.diffuse, zone === 6 ? look.carpet : zone === 7 ? look.wood : zone === 17 ? look.metal :
          zone === 5 || zone === 16 || zone === 18 ? look.second : look.main)
      }
    },
  }
}
