import * as T from 'three'
import {room} from './stage'
import {createDraw} from './draw'
import {cabinLayers} from './cabinLayers'
import {highway} from './shaders/highway'
import {cockpit} from './venues/Cockpit'
import {passenger} from './avatars/Passenger'
import {places} from './places'
import {pixelRatio} from './quality'
import {pose} from './cues'

export function start(canvas: HTMLCanvasElement) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if (!gl) throw Error('WebGL2 unavailable')
  const renderer=cabinLayers(canvas,gl,createDraw)
  const camera=new T.PerspectiveCamera(60,1,.035,280)
  const {scene,trim}=room(0x9baccf,0xffd5a5,false)
  const cabin=new T.Scene()
  cabin.userData.cabinLayer=true
  scene.userData.hasCabin=true
  scene.add(cabin)
  const road=highway(scene), driver=cockpit(cabin,trim), guest=passenger(cabin,trim)
  canvas.dataset.cabin='starlight'
  const frame=(v,w,h,t,eco,reduced,watching,zones,ms,cue)=>{
    const ratio=pixelRatio(eco,w*h)
    if (canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){
      canvas.width=Math.floor(w*ratio)
      canvas.height=Math.floor(h*ratio)
    }
    if(camera.aspect!==w/h || camera.zoom!==v.lens/26){
      camera.aspect=w/h
      camera.zoom=v.lens/26
      camera.updateProjectionMatrix()
    }
    scene.rotation.set(-v.pitch,-v.yaw,0,'XYZ')
    const eye=places[v.seat], aspect=Math.max(1.45,Math.min(2,w/h))
    cabin.position.set(-eye.x*aspect/2,-v.eye,-eye.z)
    const f={
      t,aspect,eco,reduced,watching,ride:{seat:v.seat},eye:v.eye,
      hello:v.greeting,glance:v.greeting,passenger:v.guest&&v.seat!==2,viewer:true,
      actor:'robot',interior:0xb04b39,trippy:false,twilight:false,atmosphere:1,
      bend:reduced?0:Math.sin(t*.19)*.22, reaction:pose(cue,ms,reduced),
      screenTint:v.glow?0x9dcfff:0,screenZones:zones,frameGlow:v.glow*.5
    }
    driver(f)
    guest(f)
    road.update(f)
    renderer.render(scene,camera,ratio)
  }
  return Object.assign(frame,{dispose:renderer.dispose})
}
