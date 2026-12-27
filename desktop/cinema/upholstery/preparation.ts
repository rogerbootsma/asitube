import { seams } from './seams'

export type Panel = {
  position: Float32Array
  normal: Float32Array
  color: Float32Array
  index: ArrayLike<number>
  zone: number
}

export function panelData({ position, normal, color, index, zone }: Panel) {
  const data = new Float32Array(4 * position.length / 3)
  const sewn = zone <= 5 || zone === 16 || zone === 18
  const stitches = sewn ? seams(position, normal, index) : undefined
  for (let i = 0; i < position.length / 3; i++) {
    data[4 * i] = color[3 * i]
    data[4 * i + 1] = stitches?.seam[2 * i] ?? .045
    data[4 * i + 2] = stitches?.seam[2 * i + 1] ?? 0
    data[4 * i + 3] = stitches?.edge[i] ?? 0
  }
  return data
}

// Use this same optional module in a short-lived worker. Geometry stays owned
// by the renderer. Only the derived attributes are transferred back.
if (typeof self !== 'undefined' && !('document' in self)) {
  self.addEventListener('message', (event: MessageEvent<Panel[]>) => {
    const data = event.data.map(panelData)
    self.postMessage(data, { transfer: data.map(values => values.buffer) })
  })
}

export async function preparePanels(panels: Panel[], signal: AbortSignal) {
  signal.throwIfAborted()
  if (typeof Worker !== 'undefined') {
    let worker: Worker | undefined
    let abort: (() => void) | undefined
    try {
      worker = new Worker(import.meta.url, { type: 'module' })
      const active = worker
      return await new Promise<Float32Array[]>((resolve, reject) => {
        abort = () => reject(signal.reason)
        signal.addEventListener('abort', abort, { once: true })
        active.onmessage = event => resolve(event.data)
        active.onerror = event => { event.preventDefault(); reject(Error('Upholstery worker unavailable')) }
        active.postMessage(panels)
      })
    } catch {
      signal.throwIfAborted()
    } finally {
      if (abort) signal.removeEventListener('abort', abort)
      worker?.terminate()
    }
  }
  // Restrictive browsers can prepare a panel at a time between rendering tasks.
  const data: Float32Array[] = []
  for (const panel of panels) {
    await new Promise(resolve => setTimeout(resolve, 0))
    signal.throwIfAborted()
    data.push(panelData(panel))
  }
  return data
}
