import type * as T from 'three'
import type { createDraw } from './draw'

// Keep DOM films between sky and cabin. Both passes share the same pose,
// matrices and lights. Each mesh is uploaded and drawn by just one context.
export function cabinLayers(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, draw: typeof createDraw) {
  const world = draw(gl)
  let layer = document.createElement('canvas')
  layer.className = 'cabinLayer'
  layer.setAttribute('aria-hidden', 'true')
  const front = layer.getContext('webgl2', {alpha: true, antialias: true, premultipliedAlpha: true})
  let cabin = front && draw(front)
  let copy: CanvasRenderingContext2D | null = null
  gl.clearColor(0, 0, 0, 1)
  function fallback() {
    // If only one WebGL context is available, copy the transparent cabin
    // before reusing that drawing buffer for the sky.
    layer.removeEventListener('webglcontextlost', fallback)
    const replacement = layer.cloneNode(false) as HTMLCanvasElement
    layer.replaceWith(replacement)
    layer = replacement
    cabin = null
    copy = layer.getContext('2d')
  }
  if (front) layer.addEventListener('webglcontextlost', fallback)
  else fallback()
  canvas.after(layer)
  function inside(node: T.Object3D) {
    // The highway inherits the car's transform but belongs behind the films.
    while (node.parent && node.userData.cabinLayer === undefined) node = node.parent
    return node.userData.cabinLayer === true
  }
  const outside = (node: T.Object3D) => !inside(node)
  return {
    render(scene: T.Scene, camera: T.PerspectiveCamera, ratio: number) {
      if ((!cabin && !copy) || !scene.userData.hasCabin) {
        if (!layer.hidden) layer.hidden = true
        world.render(scene, camera, ratio)
        return
      }
      if (layer.hidden) layer.hidden = false
      if (layer.width !== canvas.width) layer.width = canvas.width
      if (layer.height !== canvas.height) layer.height = canvas.height
      if (cabin) {
        world.render(scene, camera, ratio, outside)
        cabin.render(scene, camera, ratio, inside, true)
      } else if (copy) {
        gl.clearColor(0, 0, 0, 0)
        world.render(scene, camera, ratio, inside)
        copy.globalCompositeOperation = 'copy'
        copy.drawImage(canvas, 0, 0)
        gl.clearColor(0, 0, 0, 1)
        world.render(scene, camera, ratio, outside, true)
      }
    },
    dispose() {
      layer.removeEventListener('webglcontextlost', fallback)
      layer.remove()
      cabin?.dispose()
      front?.getExtension('WEBGL_lose_context')?.loseContext()
      world.dispose()
    },
  }
}
