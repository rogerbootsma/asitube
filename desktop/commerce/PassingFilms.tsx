import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { marquee } from './flowPoster'

type Film = {
  video_key: string
  title: string
  channel_title: string
  illustration?: { row: number; col: number }
}
type Pass = { film: Film; lane: number; age: number }
export type PassFilm = (film: Film, lane: number) => void

// Keep the identity of each outgoing tile until it recedes behind the car.
// The front layer is a plane, so turn the trailing billboards toward the
// viewer independently as they pass the camera and move into the rear view.
export function PassingFilms({ register, previous, paused, choose, current }: {
  register: Ref<PassFilm>
  previous: Film[]
  paused: boolean
  choose: (key:string)=>void
  current?: string
}) {
  const [passes, setPasses]=useState<Pass[]>(()=>previous.slice(-4).map((film,i)=>({
    film, lane:i, age:[11,14,6,8][i],
  })))
  useImperativeHandle(register,()=> (film,lane)=>{
    setPasses(old=>[...old.filter(p=>p.film.video_key!==film.video_key && p.age<24).slice(-13),
      {film,lane:lane%4,age:0}])
  },[])
  const host=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const layer=host.current!
    const camera=layer.closest<HTMLElement>('#root')?.dataset
    if(!camera) return
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    let last=performance.now(), raf=0
    function tick(now:number) {
      raf=requestAnimationFrame(tick)
      const dt=paused || motion.matches || document.hidden ? 0 : Math.min(.1,(now-last)/1000)
      last=now
      const yaw=Number(camera?.filmYaw || 0), pitch=Number(camera?.filmPitch || 0)
      const w=innerWidth,h=innerHeight, focal=h*Number(camera?.filmZoom || 1)/(2*Math.tan(Math.PI/6))
      const sinPitch=Math.sin(pitch), cosPitch=Math.cos(pitch)
      const front=Math.abs(yaw)<.04
      if(layer.hidden!==front) layer.hidden=front
      for (let i=0;i<passes.length;i++) {
        const p=passes[i]
        if (front) { p.age+=dt; continue }
        const tile=layer.children[i] as HTMLButtonElement
        if (!tile) continue
        if (p.age>=24 || current===p.film.video_key) {
          if(!tile.hidden) tile.hidden=true
          continue
        }
        const held=!front && !tile.hidden && tile.matches(':hover,:focus-visible')
        if (!held) p.age+=dt
        const side=p.lane%2 ? 1 : -1
        // Constant lateral offset with a receding longitudinal position.
        // The apparent angular velocity peaks alongside the car.
        const depth=focal/(w*.64)-p.age*.205
        const bearing=yaw+side*Math.atan2(1,depth)
        // Rotate the lane direction into the same 60 degree camera as the car.
        // A pitch change affects depth as well as vertical position.
        const forward=Math.cos(bearing)
        const up=((p.lane<2 ? .23 : .01)-.022*Math.sin(p.age*.55+p.lane))*h/focal
        const z=forward*cosPitch+up*sinPitch
        const x=w/2+focal*Math.sin(bearing)/Math.max(.15,z)
        const y=h/2+focal*(forward*sinPitch-up*cosPitch)/Math.max(.15,z)
        const width=Math.min(w*.285,h*.43)*(1-.59*Math.min(1,p.age/24))/Math.max(.85,z)
        const hide=z<=0 || x< -width*.6 || x>w+width*.6 || y< -width*.35 || y>h+width*.35 || p.age>=24
        if(tile.hidden!==hide) tile.hidden=hide
        if(hide) continue
        const size=held ? Math.max(width,Math.min(w*.3,310)) : width
        const cx=held ? Math.max(size/2+6,Math.min(w-size/2-6,x)) : x
        tile.style.width=size+'px'
        const turn=-.46*Math.atan2(x-w/2,focal), tilt=.4*Math.atan2(y-h/2,focal)
        tile.style.transform='translate3d('+cx+'px,'+y+'px,0) translate(-50%,-50%)'+
          (held ? '' : ' perspective('+focal+'px) rotateY('+turn+'rad) rotateX('+tilt+'rad)')
        tile.style.opacity=String(held ? 1 : Math.max(0,Math.min(.92,p.age*3,(24-p.age)/3)))
        tile.style.zIndex=String(held ? 30 : 24-Math.floor(p.age))
      }
    }
    raf=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(raf)
  },[passes,paused,current])
  return <div ref={host} className="passedFilms" hidden>
    {passes.map(({film})=>{
      const art=film.illustration
      return <button type="button" className="passedFilm" key={film.video_key} data-passed={film.video_key}
        aria-label={'Watch '+film.title+' by '+film.channel_title}
        onClick={()=>choose(film.video_key)}
        style={{backgroundPosition:art && art.col*50+'% '+art.row*20+'%'}}>
        <strong dir="auto">{marquee(film.title)}</strong>
        <bdi>{film.channel_title}</bdi>
      </button>
    })}
  </div>
}
