export type Mode = 'AUTO' | 'HIGH' | 'ECO'
export function autoEco() {
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  return (
    !!device.connection?.saveData ||
    (device.deviceMemory ?? 8) <= 4 ||
    navigator.hardwareConcurrency <= 4 ||
    matchMedia('(pointer:coarse)').matches
  )
}

export function pixelRatio(eco: boolean, area: number, budget = 2400000) {
  return Math.min(devicePixelRatio, eco ? 1 : 2, Math.sqrt((eco ? 780000 : budget) / area))
}

// Finds the sharpest picture this graphics card draws with ease. It starts at
// the old fixed limit, times real frames, then moves one step at a time. A step
// that turned out too heavy is not tried again. Without a timer it stays put.
const steps = [1.2e6, 1.7e6, 2.4e6, 3.4e6, 4.8e6, 6.6e6, 9e6]
export function createPacer(gl: WebGL2RenderingContext) {
  const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  let level = 2, ceiling = steps.length - 1, frame = 0, settled = 0, capped = false
  let query: WebGLQuery | null = null, running = false
  const times: number[] = []
  function judge() {
    const ms = times.sort((a, b) => a - b)[times.length >> 1]
    times.length = 0
    const next = steps[level + 1] / steps[level]
    if (ms > 11 && level > 0) {
      ceiling = Math.max(0, level - 1)
      level--
      settled = frame + 90
    } else if (capped && level < ceiling && ms < 5 && ms * next < 6.5) {
      level++
      settled = frame + 90
    }
  }
  return {
    get budget() { return steps[level] },
    // Wrap one frame. `wanted` is how many pixels the screen could show.
    begin(wanted: number) {
      frame++
      // Conditions change, so a blocked step gets another chance after a minute.
      if (frame % 3600 === 0) ceiling = Math.min(ceiling + 1, steps.length - 1)
      capped = wanted > steps[level] * 1.02
      if (!timer) return
      if (query && !running && gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) {
        const ok = !gl.getParameter(timer.GPU_DISJOINT_EXT)
        if (ok && frame > settled) times.push(gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6)
        gl.deleteQuery(query)
        query = null
        if (times.length >= 9) judge()
      }
      if (!query && frame % 6 === 0 && frame > settled) {
        query = gl.createQuery()
        gl.beginQuery(timer.TIME_ELAPSED_EXT, query!)
        running = true
      }
    },
    end() {
      if (!running) return
      gl.endQuery(timer.TIME_ELAPSED_EXT)
      running = false
    },
    dispose() { if (query) gl.deleteQuery(query) },
  }
}

// Judge one second of presented frames at a time. Never count the initial
// warm-up, an inactive audience, a hidden tab or an enlarged player.
export function crowdBudget() {
  let last = -1, elapsed = 0, window = 0, frames = 0, slow = 0, limit = 60
  function reset() { last = -1; window = frames = slow = 0 }
  return {
    reset,
    sample(now: number, atFloor: boolean) {
      const dt = last < 0 ? 0 : now - last
      last = now
      elapsed += dt
      if (elapsed < 5000 || !atFloor || limit === 24) {
        window = frames = slow = 0
      } else {
        window += dt; frames++
        if (window >= 1000) {
          slow = frames * 1000 < 40 * window ? slow + window : 0
          window = frames = 0
          if (slow >= 3000) { limit = limit === 60 ? 40 : 24; slow = 0 }
        }
      }
      return limit
    },
  }
}
