import * as T from 'three'
import { createDraw } from './draw'
import { cabinLayers } from '../../src/cabinLayers'
import type { Venue } from '../../contracts/types'
import { Cosmos } from './venues/Cosmos'
import { Desert } from './venues/Desert'
import { Yacht } from './venues/Yacht'
import { disposeStage, type Stage, type Frame } from './stage'
import { pixelRatio } from './quality'

export function start(canvas: HTMLCanvasElement, ready = () => {}) {
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'default',
  })
  if (!context) throw Error('WebGL2 unavailable')
  const renderer = cabinLayers(canvas, context, createDraw)
  const camera = new T.PerspectiveCamera(60, 1, 0.05, 280)
  const cache: Partial<Record<Venue, Stage>> = {}
  let current: Stage | undefined
  let width = 0,
    height = 0,
    ratio = 0
  return {
    draw(venue: Venue, w: number, h: number, frame: Frame) {
      current = cache[venue] ??=
        venue === 'desert' ? Desert(ready) : venue === 'yacht' ? Yacht() : Cosmos()
      if (venue === 'desert') {
        if (canvas.dataset.cabin !== current.scene.name) canvas.dataset.cabin = current.scene.name
      } else if (canvas.dataset.cabin) delete canvas.dataset.cabin
      const scale = pixelRatio(frame.eco, w * h)
      if (width !== w || height !== h || scale !== ratio) {
        width = w
        height = h
        ratio = scale
        canvas.width = Math.floor(w * ratio)
        canvas.height = Math.floor(h * ratio)
      }
      const zoom = venue === 'desert' ? frame.zoom ?? 1 : 1
      if (camera.aspect !== frame.aspect || camera.zoom !== zoom) {
        camera.zoom = zoom
        camera.aspect = frame.aspect
        camera.updateProjectionMatrix()
      }
      current.update(frame)
      renderer.render(current.scene, camera, ratio)
    },
    pick: (x: number, y: number) => current?.pick?.(x, y) ?? null,
    dispose(release = false) {
      Object.values(cache).forEach(disposeStage)
      renderer.dispose()
      if (release) context.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
