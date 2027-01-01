import * as T from 'three'
import {materials} from '../asinema/materials'
import {planet} from '../asinema/low/planet'
import {tones} from '../asinema/low/cities'
import {loadTempests,loadVeils,trackAt} from '../asinema/low/patch'
import {Lightning} from '../asinema/low/lightning'
import {Flare,type FlareName} from '../asinema/low/flare'
import {skyFor,looks,builds} from '../asinema/low/sky'

// The Earth of the 100 km test (asinema/low), on its flight all the way round,
// without the space station around it. Nothing in those files is changed.
export const lapKm=2*Math.PI*6371
const seasons={march:[0,.78],june:[23,0],september:[0,.12],december:[-23,1]} as const
export type Season=keyof typeof seasons
const sights:[number,string][]=[[0,'Northern Italy, the Alps ahead'],[3,'Croatia and Hungary'],[7,'Serbia and Romania'],[14,'Black Sea'],[22,'Caucasus'],[27,'Caspian Sea'],[31,'Turkmenistan'],[39,'Afghanistan, Hindu Kush'],[46,'Kashmir and Karakoram'],[53,'Himalaya'],[64,'Bhutan, Assam, Bangladesh'],[69,'Myanmar'],[77,'Thailand'],[84,'Cambodia and the Mekong'],[90,'South China Sea'],[95,'Borneo'],[104,'Java Sea and Sulawesi'],[111,'Timor Sea'],[121,'Northern Australia'],[129,'Central Australia'],[138,'Eastern Australia'],[149,'Tasman Sea'],[163,'New Zealand'],[171,'South Pacific'],[255,'Pacific, towards Peru'],[263,'Andes of Peru'],[270,'Amazon'],[283,'Venezuela and Guyana'],[290,'Atlantic'],[336,'Atlantic, towards Portugal'],[345,'Portugal and Spain'],[353,'Gulf of Lion']]
export const nameOf=(deg:number)=>sights.reduce((a,b)=>b[0]<=deg?b:a)[1]

export function createEarth(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,redraw:()=>void,mark:(name:string)=>void,lean=false){
  const space=planet(materials().noise),earth=space.material.uniforms as Record<string,T.IUniform>
  const dimmer={value:1},bolts=new Lightning(space.sky,dimmer),flare=new Flare()
  scene.add(space)
  const air=[0,0,0,0,0,0],way=new T.Vector3()
  // pitch: how far the Earth is turned up in front of the seats, in degrees.
  const state={flown:0,minutes:720,km:400,flight:0,speed:0,season:'june' as Season,clouds:55,pitch:0,near:false,band:false,built:false,mapped:false,begun:false}
  earth.look.value.fromArray(looks.mixed);earth.build.value.fromArray(builds.mixed)
  earth.veils.value=.55;earth.aurora.value.x=.6;earth.lamps.value=1
  function place(){
    const at=trackAt(state.flown/6371)
    earth.lap.value=Number(state.band);earth.close.value=Number(state.band);earth.ocean.value=0;earth.roof.value=12.5
    earth.lane.value=state.flown;earth.bearing.value=at.bearing
    earth.region.value.set(at.lon,at.lat);earth.R.value=1+state.km/6371
  }
  function dressed(){
    const [lon,lat]=[13,30]
    earth.tone.value.fromArray(tones.med);earth.front.value.set(0,0)
    earth.winter.value=seasons[state.season][1];earth.storm.value.set(0,0,0,1)
    earth.origin.value.set(lon*Math.PI/180,lat*Math.PI/180);state.mapped=true
    place();redraw()
  }
  const sunHeight=()=>{
    const a=state.minutes*Math.PI/720-Math.PI,lat=earth.region.value.y,dec=seasons[state.season][0]*Math.PI/180,c=Math.cos(dec),s=Math.sin(dec),v=Math.cos(a)*c
    const north=s*Math.cos(lat)-v*Math.sin(lat),zenith=s*Math.sin(lat)+v*Math.cos(lat),b=Math.acos(1/earth.R.value)+.355
    const h=earth.bearing.value,right=-Math.sin(a)*c*Math.cos(h)+north*Math.sin(h),ahead=north*Math.cos(h)+Math.sin(a)*c*Math.sin(h)
    earth.sun.value.set(right,ahead*Math.sin(b)+zenith*Math.cos(b),zenith*Math.sin(b)-ahead*Math.cos(b))
    earth.solar.value=T.MathUtils.clamp(zenith+.16,0,1)
    return zenith
  }
  const light={sunWay:{value:new T.Vector3(0,1,0)},sunTone:{value:new T.Color()},earthWay:{value:new T.Vector3()},earthTone:{value:new T.Color()}}
  // What reaches the little moon: the sun, red and then gone at the Earth's
  // edge, and the glow of the day side below.
  function shine(){
    const zenith=sunHeight(),R=earth.R.value,b=Math.acos(1/R)+.355
    way.copy(earth.sun.value).applyQuaternion(space.quaternion).normalize()
    light.sunWay.value.copy(way)
    light.earthWay.value.set(0,-Math.cos(b),-Math.sin(b)).applyQuaternion(space.quaternion)
    // How high the sun stands over the edge of the Earth, in sun widths.
    const angle=Math.asin(T.MathUtils.clamp(zenith,-1,1))+Math.acos(1/R),up=angle/.0093,s=T.MathUtils.smoothstep
    const free=s(up,-.5,.6),r=free*(.55+.45*s(up,0,3)),g=free*(.20+.80*s(up,.2,5)),bl=free*(.06+.94*s(up,.8,8))
    light.sunTone.value.setRGB(2.5*r,2.42*g,2.28*bl)
    const day=s(zenith,-.16,.75),low=s(zenith,-.22,.10)*(1-s(zenith,.05,.45))
    light.earthTone.value.setRGB(.0022+.30*day+.030*low,.0032+.40*day+.022*low,.0065+.56*day+.024*low)
  }
  // lean: only what the flight round the Earth needs. The close-up of the Alps, 4 MB and a lot of memory on the card, stays away.
  const zoom=()=>lean?Promise.all([loadTempests().then(t=>{space.sky.uniforms.tempests.value=t}),loadVeils().then(t=>{space.sky.uniforms.veilmap.value=t})]).then(()=>{earth.close.value=1}):space.zoom(renderer)
  const jobs=Promise.all([space.patterns,space.geography.select('med',dressed),space.prepare(renderer,camera,'lap').then(()=>{state.built=true;mark('Earth shaders')}),zoom().then(()=>{state.near=true;mark('maps near')}),space.circle(renderer).then(ok=>{state.band=ok;place();mark('maps round')})]).then(redraw)
  if(space.geography.ready())dressed()
  return {
    space,uniforms:earth,state,light,flare,dimmer,jobs,shine,place,
    get ready(){return state.mapped&&space.geography.ready()&&state.built&&state.near&&state.band},
    jump(deg:number,hour?:number){
      const to=deg/360*lapKm,a=trackAt(state.flown/6371).lon,b=trackAt(to/6371).lon
      state.minutes=hour===undefined?(state.minutes+(b-a)*720/Math.PI+2880)%1440:hour*60
      state.flown=to;place()
    },
    setFlare(name:FlareName,strength=1){flare.choose(name);flare.strength=strength},
    // speed: kilometres of ground per second.
    advance(dt:number){
      if(dt&&state.speed){
        state.flight+=dt
        const was=trackAt(state.flown/6371).lon
        state.flown+=dt*state.speed
        const step=trackAt(state.flown/6371).lon-was
        state.minutes=(state.minutes+(step<-1?step+2*Math.PI:step)*720/Math.PI+1440)%1440
        place()
      }
      const t=state.flight
      space.rotation.set(state.pitch*Math.PI/180+.006*Math.sin(t*.113),.010*Math.sin(t*.072),.008*Math.sin(t*.133));space.updateMatrixWorld()
      earth.windTravel.value.set(t*.00016,0);earth.aurora.value.y=t
      earth.opacity.value=state.clouds*.01;earth.winter.value=seasons[state.season][1]
      shine()
      const goal=skyFor('world',state.minutes,state.season),ease=state.begun&&dt?1-Math.exp(-dt*.6):1
      goal.forEach((v,i)=>{air[i]+=(v-air[i])*ease})
      earth.skyMix.value.set(air[0],air[1],air[2],air[3]);earth.mist.value=air[4]<.03?0:air[4];earth.frontal.value=air[5]<.02?0:air[5]
      earth.breeze.value.set(t*.022,-t*.007);earth.pulse.value=11+t
      state.begun=true
    },
    // hidden: things that are not solid, or have a stand-in.
    draw(hidden:T.Object3D[],moving:boolean,dt:number,mean:number,fresh:boolean){
      space.sky.draw(renderer,scene,camera,space,hidden,moving,fresh)
      space.dress()
      space.steady.draw(renderer,scene,camera,space,hidden,dt||.0167,fresh,mean)
      space.cover.done()
      return space.steady.picture
    },
    after(live:boolean,still:boolean){
      if(live)bolts.draw(renderer,space.steady.picture,state.flight)
      return flare.draw(renderer,scene,camera,space,earth.sun.value,earth.R.value,still)
    },
    prepareLater(){flare.prepare(renderer,redraw);bolts.prepare(renderer)},
  }
}
