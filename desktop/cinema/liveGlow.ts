// Two RGB washes for the cabin, plus optional samples around the perimeter:
// TL, T, TR, L, R, BL, B, BR. Discard the source pixels after sampling.
export function measureGlow(pixels: Uint8ClampedArray, out: Float32Array) {
  out.fill(0)
  for (let i=0; i<72; i++) {
    const x=i%12, y=Math.floor(i/12)
    const side = x < 6 ? 0 : 3
    const edge = y<2 ? Math.floor(x/4) : y>=4 ? 5+Math.floor(x/4) : x<3 ? 3 : x>=9 ? 4 : -1
    for (let c=0; c<3; c++) {
      const v = Math.max(0, pixels[i*4+c]-7)/248
      out[side+c] += v*v/36
      if(out.length>=30 && edge>=0) out[6+edge*3+c] += v*v/(edge===3 || edge===4 ? 6 : 8)
    }
  }
  // Soft shoulder for highlights. Preserve relative luminance, including black.
  for (let c=0; c<out.length; c++) out[c] = Math.min(1,2.4*out[c]/(1+1.4*out[c]))
  return out
}

type Devices = MediaDevices & {
  setCaptureHandleConfig?: (config: {handle: string; permittedOrigins: string[]}) => void
}
type TabTrack = MediaStreamTrack & {
  getCaptureHandle?: () => {handle: string} | null
  cropTo?: (target: unknown) => Promise<void>
}
type CropAPI = { fromElement: (element: Element) => Promise<unknown> }

// Called only by the viewer's live-light button. Never fall back to
// scanning a whole display, a different tab, or an uncropped stream.
export function startGlow(element: HTMLElement, values: {current: Float32Array | null},
  status: (state: string) => void, cropped?: {current: HTMLVideoElement | null}) {
  const devices = navigator.mediaDevices as Devices
  const crop = (window as Window & { CropTarget?: CropAPI }).CropTarget
  const handle = crypto.randomUUID()
  let stopped = false, configured = false
  let stream: MediaStream | undefined
  let timer: number | undefined
  const preview = document.createElement('video')
  preview.muted = preview.playsInline = true
  const finish = (message: string) => {
    if (stopped) return
    stopped = true
    window.clearInterval(timer)
    window.removeEventListener('pagehide',stop)
    if (cropped) cropped.current = null
    stream?.getTracks().forEach(track => track.stop())
    preview.srcObject = null
    if (configured) devices.setCaptureHandleConfig?.({handle:'',permittedOrigins:[]})
    values.current = null
    status(message)
  }
  const stop = () => finish('')
  async function connect() {
    if (!crop || !devices?.setCaptureHandleConfig || !devices.getDisplayMedia)
      return finish('Live light needs a browser with tab region capture. Try desktop Chrome.')
    try {
      devices.setCaptureHandleConfig({handle, permittedOrigins:[location.origin]})
      configured = true
      status('Choosing tab')
      window.addEventListener('pagehide',stop)
      stream = await devices.getDisplayMedia({
        video: {displaySurface:'browser',width:{ideal:480},height:{ideal:270},frameRate:{ideal:8,max:10}},
        audio: false, preferCurrentTab: true, selfBrowserSurface:'include',
        surfaceSwitching:'exclude', monitorTypeSurfaces:'exclude',
      } as DisplayMediaStreamOptions)
      if (stopped) { stream.getTracks().forEach(track=>track.stop()); return }
      const track = stream.getVideoTracks()[0] as TabTrack
      const matches = () => track?.getCaptureHandle?.()?.handle === handle
      if (!track?.cropTo || !matches()) return finish('Choose this ASITube tab for live light.')
      track.addEventListener('ended', stop, {once:true})
      track.addEventListener('capturehandlechange', () => { if (!matches()) stop() })
      const target = await crop.fromElement(element)
      if (stopped) return
      await track.cropTo(target)
      if (stopped || !matches()) return stop()
      preview.srcObject = stream
      await preview.play()
      if (stopped) return
      const tile = document.createElement('canvas')
      tile.width = 12
      tile.height = 6
      const ctx = tile.getContext('2d',{willReadFrequently:true})
      if (!ctx) return finish('Live light unavailable.')
      const rgb = new Float32Array(30)
      const root = element.closest<HTMLElement>('#root')
      const room = element.closest('.asi-cinema')
      let state = '', darkSince = 0, lastPicture = performance.now(), frameTime = -1
      function report(next:string) {
        if (state !== next) status(state=next)
      }
      function sample() {
        if (stopped || !element.isConnected || !matches()) return stop()
        if (document.hidden) return
        // Region capture crops a rectangle. During a manual pan the
        // player is a trapezoid, so hold the last clean sample until the
        // viewer recenters instead of reading adjacent cards or the glow.
        if (root?.style.getPropertyValue('--film-view') && room?.getAttribute('data-wide')!=='true'
          && !room?.querySelector('.asi-panel:not([hidden])')) return report('Panned')
        const now = performance.now()
        if (preview.readyState < 2 || track.muted || preview.currentTime === frameTime) {
          if (now-lastPicture>2000 || track.muted) {
            if (cropped) cropped.current = null
            values.current = null
            report('Waiting')
          }
          return
        }
        frameTime = preview.currentTime
        lastPicture = now
        try {
          // Ignore the outer edges and the player controls at the bottom.
          const w=preview.videoWidth, h=preview.videoHeight
          ctx!.drawImage(preview,.04*w,.09*h,.92*w,.76*h,0,0,12,6)
          values.current=measureGlow(ctx!.getImageData(0,0,12,6).data,rgb)
          ctx!.clearRect(0,0,12,6)
          if (cropped) cropped.current = preview
          if (rgb.some(value=>value>.001)) darkSince=0
          else if (!darkSince) darkSince=now
          report(darkSince && now-darkSince>3000 ? 'Black' : 'Live')
        } catch { finish('Live light unavailable for this picture.') }
      }
      report('Waiting')
      timer=window.setInterval(sample,125)
      sample()
    } catch (e) {
      finish(e instanceof DOMException && e.name === 'NotAllowedError'
        ? 'Tab access declined. Using the selected glow.' : 'Live light unavailable. Using the selected glow.')
    }
  }
  void connect()
  return stop
}
