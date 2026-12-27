import { dragRate, lookKey, wheelStep } from '../../look'

// Bind only to the Open Sea canvas. The weather controls retain keyboard focus.
export function bindSeaLook(canvas: HTMLCanvasElement, turn: (x:number,y:number)=>void,
  zoom: (k:number)=>void, home: ()=>void) {
  let pointer = -1, x = 0, y = 0
  canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return
    canvas.focus({preventScroll:true})
    pointer = e.pointerId
    canvas.setPointerCapture(pointer)
    x = e.clientX
    y = e.clientY
  }
  canvas.onpointermove = e => {
    if (pointer !== e.pointerId) return
    if (!(e.buttons & 1)) { pointer = -1; return }
    turn((x-e.clientX)*dragRate, (y-e.clientY)*dragRate)
    x = e.clientX
    y = e.clientY
  }
  canvas.onlostpointercapture = () => { pointer = -1 }
  canvas.ondblclick = home
  canvas.onwheel = e => {
    if (e.ctrlKey || e.metaKey || !e.deltaY) return
    e.preventDefault()
    zoom(wheelStep(e.deltaY))
  }
  canvas.onkeydown = e => {
    if (!lookKey(e, turn, zoom, home)) return
    e.preventDefault()
    e.stopPropagation()
  }
}
