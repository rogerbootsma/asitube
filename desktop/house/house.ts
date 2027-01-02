import {dragRate,lookKey,wheelStep} from '../look'
import * as T from 'three'
import {createFilm} from '../station/prototypes/classic/film'
import {FilmView} from '../station/prototypes/station/filmView'
import {livesIn} from '../station/prototypes/asinema/later'
import {release} from '../station/prototypes/station/release'
import type {Plan} from '../classic/prototypes/audience/sharedSeats'
import type {Guests} from '../station/prototypes/station/guests'
import {cloudSky} from './clouds/three'
import type {Kind as Sky} from './clouds/clouds'
import {houseKit} from './model'
import {createPool} from './water'
import {choices,floorAt,floors,front,hull,places,pool as basin,screen,seats,wall} from './plan'

export {setSource} from '../station/prototypes/files'
livesIn(import.meta.url)
type View='sit'|'walk'|'place'|'outside'|'back'
type Options={lite?:boolean;onError?:(error:unknown)=>void;onGuestError?:()=>void;onToggle?:()=>void;onReturnToFlow?:()=>void;onFirst?:()=>void;onProgress?:(share:number)=>void;onView?:(kind:View,seat:number)=>void}
const clamp=T.MathUtils.clamp
// Sun height and direction, and what the sky is made of then.
export const moments:Record<string,{name:string;sun:number;azimuth:number}>={
  golden:{name:'Golden hour',sun:7,azimuth:118},morning:{name:'Morning',sun:13,azimuth:-122},day:{name:'Midday',sun:36,azimuth:122},
  sunset:{name:'Sunset',sun:1.2,azimuth:112},dusk:{name:'Dusk',sun:-3,azimuth:108},moon:{name:'Moonlight',sun:-15,azimuth:130},
}
export const skies:[Sky,string][]=[['fair','Fair weather'],['towers','Cloud towers'],['valley','Cloud valley'],['angels','Angel wings'],['streets','Cloud streets'],['honeycomb','Honeycomb'],['fleece','Little sheep'],['carpet','Above the carpet'],['between','Between two layers'],['layers','Layers'],['lenses','Flying saucers'],['veil','Thin veil'],['waves','Waves'],['horizon','Clear, far towers'],['storm','Thunderstorm']]
// How high somebody stands, or null where nobody can.
const posts:[number,number,number][]=[...seats.filter(s=>s.label.endsWith('b')?false:true).filter(s=>s.kind!=='hanging'&&!s.label.startsWith('stool')).map(s=>[s.at.x+(s.couple?.33:0),s.at.z,s.kind==='chair'?.50:s.kind==='daybed'?.82:s.kind==='stool'?.24:s.couple?.62:.48] as [number,number,number]),[-6.15,-3.55,.50],[6.15,-3.55,.50],[-4.95,9.6,.40],[4.95,9.6,.40]]
export function ground(x:number,z:number,y:number){
  const near=.20
  if(z>floors[0].z-.1){
    if(Math.abs(x)>wall.x-near&&z>wall.garden-.1||z>11.9)return null
    let h=floorAt(z);if(Math.abs(x)>4.2&&Math.abs(x)<5.52)for(const f of floors.slice(1))if(z<f.z&&z>f.z-.86)h=Math.max(floorAt(f.z-.5),f.y-(f.y-floorAt(f.z-.5))*Math.ceil((f.z-z)/.285)/4)
    if(Math.abs(h-y)>.26)return null
    // The rail and the bar.
    if(Math.abs(x)<4.1+near&&z>8.05&&z<8.62+near)return null
    const c=10.72+.052*x*x-.0009*x**4;if(Math.abs(x)<3.12+near&&z>c-.38-near&&z<c+.30+near)return null;if(Math.abs(x)<3.5+near&&z>11.82)return null
    for(const [a,b,r] of posts)if((x-a)**2+(z-b)**2<(r+near*.6)**2)return null
    return h
  }
  if(Math.abs(y)>.3)return null
  const t=Math.min(1,Math.abs(z-hull.z)/(hull.length-.5));if(Math.abs(x)>(hull.width-.62)*(1-t**hull.round)**(1/hull.round)-near)return null
  if(Math.hypot(Math.max(0,Math.abs(x)-basin.half[0]),Math.max(0,Math.abs(z-basin.z)-basin.half[1]))<basin.round+.12)return null
  for(const [a,b,r] of posts.slice(-4))if((x-a)**2+(z-b)**2<(r+near)**2)return null
  return 0
}
export function createHouse(canvas:HTMLCanvasElement,options:Options={}){
  const context=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
  if(!context)throw Error('WebGL 2 unavailable')
  // Graphics that are built into the processor get the lighter clouds and a smaller picture, like the energy-saving mode.
  const about=context.getExtension('WEBGL_debug_renderer_info'),card=String(context.getParameter(about?about.UNMASKED_RENDERER_WEBGL:context.RENDERER))
  const lite=!!options.lite||/intel(?!.*\barc\b)|radeon(\(tm\))? (vega \S+ )?graphics|mali|adreno|powervr|videocore|llvmpipe|swiftshader|basic render/i.test(card)
  const gl=context,renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.05,420)
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.853;renderer.info.autoReset=false
  const events=new AbortController(),{signal}=events,kit=houseKit(seats.filter(s=>s.kind==='sack').length)
  let disposed=false,running=false,reduce=false,playing=false,raf=0,cleanup=()=>{}
  const saved:unknown[]=[scene],check=()=>signal.throwIfAborted(),keep=<U,>(r:U)=>{if(disposed){release(r);check()}saved.push(r);return r}
  let api:Awaited<ReturnType<typeof initialise>>|undefined
  const ready=initialise().then(r=>{check();api=r})
  function dispose(){
    if(disposed)return
    disposed=true;running=false;events.abort();cancelAnimationFrame(raf)
    try{cleanup();if(document.pointerLockElement===canvas)document.exitPointerLock();release(saved)}
    finally{saved.length=0;scene.clear();try{renderer.dispose()}finally{renderer.forceContextLoss()}}
  }
  return {
    ready,dispose,places,seats,choices,moments,skies,camera,renderer,
    get film(){return api!.film},get view(){return api!.view},get frames(){return api?.frames??0},get inside(){return api},
    start(){if(!disposed&&api&&!running){running=true;api.start()}},
    stop(){running=false;cancelAnimationFrame(raf);raf=0;api?.stop()},
    player(el:HTMLElement|null){api?.player(el)},
    playing(on:boolean){if(playing!==on){playing=on;api?.playback()}},
    calm(on:boolean){reduce=on;api?.calm(on)},
    creatures(on:boolean,plan?:Plan){return api?.invite(on,plan)},
    moment(id:string){api?.moment(id)},weather(id:string){api?.weather(id as Sky)},
    sit(id:number){api?.go('sit',id)},
    go(kind:View,id?:number|string,quick=false){api?.go(kind,id,quick)},
    press(key:string,down:boolean){api?.press(key,down)},
    center(){api?.center()},zoom(k:number){api?.zoom(k)},look(x:number,y:number){api?.turnBy(x,y)},redraw(){api?.redraw()},
  }
  async function initialise(){
    const redraw=()=>{if(!raf&&running&&!document.hidden&&!disposed)raf=requestAnimationFrame(t=>{try{frame(t)}catch(e){running=false;options.onError?.(e)}})}
    const film=createFilm(renderer,lite);cleanup=()=>film.dispose()
    // ---- light ------------------------------------------------------------
    // The sky all round in one small picture, for mirrors and for the soft light.
    const globe=new T.WebGLRenderTarget(1024,512,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping});keep(globe)
    const light:Record<string,T.IUniform>={sunWay:{value:new T.Vector3(0,1,0)},sunTone:{value:new T.Color(1,1,1)},earthWay:{value:new T.Vector3(0,1,0)},earthTone:{value:new T.Color(.625,.625,.625)},lampTone:{value:new T.Color(1,.60,.27)},skyUp:{value:new T.Vector3()},skyMid:{value:new T.Vector3()},skyDown:{value:new T.Vector3()},globes:{value:.5},filmGain:{value:1.5},filmOn:{value:0},beat:{value:0},film:{value:film.texture},globe:{value:globe.texture},tiltSin:{value:0},tiltCos:{value:1}}
    const tier=lite?'eco':'high'
    options.onProgress?.(0)
    const shells=keep(kit.shells());keep(kit.patterns)
    // The driver works on the large shaders while the file comes in and the clouds grow.
    Object.assign(kit.uniforms,light,{probing:{value:0}})
    const early=renderer.compileAsync(shells,camera).catch(()=>{})
    const sky=await cloudSky(renderer,{tier,kind:'fair',progress:x=>options.onProgress?.(x*.7)});let gone=false
    const endSky=()=>{if(!gone){gone=true;sky.dispose()}};cleanup=()=>{film.dispose();endSky()};check()
    for(const k of ['banks','bankWay','bankLamp','bankSun','bankSky','bankMore','bankScale','bankNoise'] as const)light[k]=(sky.optics as Record<string,T.IUniform>)[k]
    const model=keep(await kit.open(light,lite?2048:4096));await Promise.all([kit.patterned,early]);check();options.onProgress?.(.85)
    const pool=createPool(model.uniforms,light.film as T.IUniform<T.Texture>,lite);keep(pool.target)
    scene.add(model.solid,model.glass,pool.surface,pool.shown,pool.mask,sky.sky);model.glass.renderOrder=5;scene.traverse(o=>{o.matrixAutoUpdate=false})
    const mirrored=new T.Scene();keep(mirrored);mirrored.add(model.mirrored,pool.picture);model.mirrored.matrixAutoUpdate=false
    // No sky is worked out under the floor, nor behind a player that lies there for sure.
    const below={at:[0,-.6,hull.z],u:[6.1,0,0],v:[0,0,9.9],round:true},behind={at:[0,screen.y,screen.z],u:[screen.half-.10,0,0],v:[0,screen.high-.10,0]}
    sky.walls=[below]
    const flat=new T.Camera(),page=new T.PlaneGeometry(2,2),full='in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}'
    const around=new T.Mesh(page,new T.RawShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms:{probeA:sky.optics.probeA,probeB:sky.optics.probeB,probeMix:sky.optics.probeMix},vertexShader:full,fragmentShader:'precision highp float;in vec2 uv;out vec4 o;uniform sampler2D probeA,probeB;uniform float probeMix;void main(){o=vec4(min(mix(textureLod(probeA,uv,.5),textureLod(probeB,uv,.5),probeMix).rgb,vec3(24.)),1.);}'}))
    // Mean light of four heights, read back without waiting for it.
    const bands=new T.WebGLRenderTarget(4,1,{type:T.FloatType,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});keep(bands)
    const weigh=new T.Mesh(page,new T.RawShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms:{globe:light.globe},vertexShader:full,fragmentShader:`precision highp float;out vec4 o;uniform sampler2D globe;
void main(){int k=int(gl_FragCoord.x);vec3 s=vec3(0.);float w=0.;for(int i=0;i<16;i++)for(int j=0;j<16;j++){float y=1.-(float(i)+.5)/8.,u=smoothstep(0.,.55,y),q=smoothstep(0.,.35,-y),m=k==0?u:k==1?1.-u-q:q;s+=textureLod(globe,vec2((float(j)+.5)/16.,.5+.5*sign(y)*sqrt(abs(y))),5.).rgb*m;w+=m;}o=vec4(s/w,1.);}`}))
    for(const m of [around,weigh]){m.frustumCulled=false;keep(m)}
    const got=new Float32Array(16),soft=[light.skyUp,light.skyMid,light.skyDown].map(u=>u.value as T.Vector3);let reading=false
    const takeUp=(k:number)=>soft.forEach((v,i)=>{const now=new T.Vector3(got[i*4],got[i*4+1],got[i*4+2]),g=now.x*.25+now.y*.65+now.z*.1;now.lerp(new T.Vector3(g,g,g),.25);if([now.x,now.y,now.z].every(Number.isFinite))v.lerp(now,k)})
    function measure(quick=false){
      const was=renderer.getRenderTarget();renderer.setRenderTarget(globe);renderer.render(around,flat)
      if(!reading){renderer.setRenderTarget(bands);renderer.render(weigh,flat)
        if(quick){renderer.readRenderTargetPixels(bands,0,0,4,1,got);takeUp(1)}
        else{reading=true;renderer.readRenderTargetPixelsAsync(bands,0,0,4,1,got).then(()=>{reading=false;takeUp(.5)},()=>{reading=false})}}
      renderer.setRenderTarget(was)
    }
    const state={moment:'golden',sun:moments.golden.sun,azimuth:moments.golden.azimuth,speed:4}
    const tune=()=>sky.set({sun:state.sun,azimuth:state.azimuth,cover:.5,cirrus:.6,wings:1,halo:1,mist:.2,rays:.6,wind:8.5,crisp:1,stir:reduce?0:1,banks:.7,speed:reduce?0:.012*state.speed,flash:reduce?0:1})
    let fresh=true,lamps=-1,hush=0
    function moment(id:string){const m=moments[id];if(!m)return;Object.assign(state,{moment:id,sun:m.sun,azimuth:m.azimuth});tune();fresh=true;lamps=-1;redraw()}
    function weather(kind:Sky){if(!skies.some(s=>s[0]===kind)||kind===sky.kind)return;sky.grow(kind);fresh=true;redraw()}
    // Inside, the eye gets used to the shade.
    const indoors=()=>{const p=camera.position,e=Math.max(Math.abs(p.x)-wall.x,-3.4-p.z,p.z-wall.back,p.y-5.2,-p.y)/2.4;return 1-T.MathUtils.smoothstep(e,0,1)}
    function enlighten(dt:number){
      const L=sky.light,g=L.gain,shade=.18+.82*sky.clouds.shade,tone=light.sunTone.value as T.Color,dusk=1-T.MathUtils.smoothstep(state.sun,-4,16)
      const goal=player&&playing?1:0;hush+=(goal-hush)*(fresh?1:1-Math.exp(-dt*1.6))
      // While a film plays the daylight steps back a little, and the lamps too.
      const day=1-.38*hush,sun=.235*g*shade*day;tone.setRGB((L.low[0]+L.high[0])*.5*sun,(L.low[1]+L.high[1])*.5*sun,(L.low[2]+L.high[2])*.5*sun);(light.sunWay.value as T.Vector3).fromArray(L.lamp).normalize();if(light.sunWay.value.y<.02){light.sunWay.value.y=.02;light.sunWay.value.normalize()}
      const want=(.30+.62*dusk)*(1-.45*hush);lamps=lamps<0?want:lamps+(want-lamps)*(1-Math.exp(-dt*1.5));light.globes.value=lamps
      const within=indoors();model.uniforms.expose.value=(1.12+.52*within+.12*dusk)*(1-.06*hush);light.filmGain.value=1.05+1.0*dusk;light.filmOn.value=film.film==='none'&&!player?0:1
      pool.glow.value=1;renderer.toneMappingExposure=.853*(1-.20*hush)
      model.glance([...L.lamp.map(v=>v.toFixed(2)),Math.round(Math.log2(1e-4+soft[1].y)*5),Math.round(lamps*12),Math.round(shade*4)].join())
    }
    // ---- guests ------------------------------------------------------------
    let guests:Guests|null=null,wanted=false,coming=false,seating:Plan|undefined
    async function invite(on:boolean,plan?:Plan){
      seating=plan;wanted=on
      if(guests){if(on)guests.retry();if(plan)guests.seating(plan);guests.show(on);looked='';redraw();return}
      if(!on||coming||disposed)return
      coming=true;let g:Guests|undefined
      try{
        const {createGuests}=await import('../station/prototypes/station/guests');check();if(!wanted)return
        g=await createGuests(renderer,model.uniforms,film,redraw,{lite:lite});check()
        g.onFailure(()=>{if(!disposed)options.onGuestError?.()});g.settings.lively=!reduce;g.show(false)
        await renderer.compileAsync(g.sample(),camera,scene).catch(()=>{});check()
        scene.add(g.root);guests=g;if(seating)g.seating(seating);g.show(wanted);looked='';redraw()
      }catch(error){g?.dispose();if(g)release(g.root);throw error}finally{coming=false}
    }
    // ---- where you are -----------------------------------------------------
    const framing=new FilmView(),view={kind:'back' as View,seat:front,place:'bar',yaw:0,tilt:0,far:19,fov:58}
    const feet=new T.Vector3(0,1.5,7.3),eye=new T.Vector3(),turn=new T.Quaternion(),q=new T.Quaternion(),v=new T.Vector3(),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),hub=new T.Vector3(0,1.1,1.4)
    let floor=1.5,trip=1,fromFov=58,fov=58;const fromEye=new T.Vector3(),fromTurn=new T.Quaternion(),keys=new Set<string>(),pull={x:0,y:0},spin={x:0,y:0},gait=new T.Vector3(),middle=new T.Vector3(screen.x,screen.y,screen.z)
    const settleLook=()=>{view.yaw+=pull.x;view.tilt+=pull.y;pull.x=pull.y=spin.x=spin.y=0}
    const turnBy=(x:number,y:number)=>{if(player&&(x||y))framing.look();pull.x+=x;pull.y=clamp(view.tilt+pull.y+y,-1.5,view.kind==='outside'?1.2:1.5)-view.tilt;if(reduce)settleLook();redraw()}
    const gliding=()=>Math.abs(pull.x)+Math.abs(pull.y)>1e-5||Math.abs(spin.x)+Math.abs(spin.y)>2e-4
    function glide(dt:number){if(!gliding()){pull.x=pull.y=spin.x=spin.y=0;return}const w=10.5,n=Math.max(1,Math.ceil(dt/.006)),h=dt/n;for(let i=0;i<n;i++)for(const a of ['x','y'] as const){spin[a]+=(pull[a]*w*w-2*w*spin[a])*h;const d=spin[a]*h;pull[a]-=d;if(a==='x')view.yaw+=d;else view.tilt=clamp(view.tilt+d,-1.5,1.5)}}
    const aim=(from:T.Vector3,to:T.Vector3)=>{v.copy(to).sub(from);view.yaw=Math.atan2(v.x,-v.z);view.tilt=Math.atan2(v.y,Math.hypot(v.x,v.z))}
    function stood(){
      if(view.kind==='sit'){const s=seats[view.seat];eye.copy(s.eye).applyQuaternion(s.turn).add(s.at)}
      else if(view.kind==='place')eye.set(...places[view.place].eye)
      else if(view.kind==='back')eye.set(0,3.98,8.95)
      else if(view.kind==='walk')eye.set(feet.x,floor+1.66,feet.z)
      turn.setFromAxisAngle(Y,-view.yaw).multiply(q.setFromAxisAngle(X,view.tilt))
      if(view.kind==='outside'){v.set(0,0,1).applyQuaternion(turn);eye.copy(hub).addScaledVector(v,view.far)}
    }
    function getUp(){
      const p=view.kind==='outside'||view.kind==='back'?new T.Vector3(0,2.25,9.5):eye.clone();if(view.kind==='sit'){const s=seats[view.seat];p.copy(s.at).addScaledVector(v.set(0,0,-1).applyQuaternion(s.turn),.9)}
      // The nearest spot where one can stand.
      let best=1e9;feet.set(0,1.5,7.5);for(let x=-5.4;x<=5.4;x+=.2)for(let z=-8;z<=11.8;z+=.2)for(const y of [floorAt(z)]){const d=(x-p.x)**2+(z-p.z)**2;if(d<best&&ground(x,z,y)!==null){best=d;feet.set(x,y,z)}}
      floor=feet.y
    }
    const filmSeat=()=>view.kind==='back'||view.kind==='sit'
    function go(kind:View,where:number|string=kind==='place'?view.place:view.seat,quick=false){
      if(disposed)return
      if(kind==='place'&&(typeof where!=='string'||!Object.hasOwn(places,where)))return
      if(kind==='sit'&&(typeof where!=='number'||!seats[where]))return
      pull.x=pull.y=spin.x=spin.y=0;gait.set(0,0,0);if(kind==='outside')letGo()
      if(kind==='walk'&&view.kind!=='walk'){getUp();view.tilt=clamp(view.tilt,-.35,.3)}
      if(eye.lengthSq()){fromEye.copy(camera.position);fromTurn.copy(camera.quaternion);fromFov=camera.fov;trip=quick||reduce?1:0}
      const before=view.kind;view.kind=kind;if(typeof where==='string')view.place=where;else view.seat=where;view.fov=58
      if(kind==='sit'){stood();aim(eye,middle);view.fov=62;if(film.film==='none'&&!player){view.tilt*=.8;view.yaw*=.5}}
      else if(kind==='place'){stood();aim(eye,new T.Vector3(...places[view.place].look));view.fov=places[view.place].fov}
      else if(kind==='back'){stood();aim(eye,middle);view.tilt-=.03;view.fov=60}
      else if(kind==='outside'){view.yaw=-2.35;view.tilt=-.20;view.far=27;view.fov=44}
      else{view.fov=66;if(before==='outside'||before==='back')view.yaw=0}
      stood();framing.reset(turn)
      // Widen a front seat just enough that no corner of the film falls outside the picture.
      if(filmSeat()&&player){const inverse=turn.clone().invert();for(const dx of [-screen.half,screen.half])for(const dy of [-screen.high,screen.high]){const p=v.set(screen.x+dx,screen.y+dy,screen.z).sub(eye).applyQuaternion(inverse);if(p.z>=-.3)continue;const t=Math.max(Math.abs(p.x)/1.45,Math.abs(p.y))/(-p.z*.96);view.fov=Math.max(view.fov,Math.min(108,T.MathUtils.radToDeg(2*Math.atan(t))))}}
      options.onView?.(kind,view.seat);redraw()
    }
    function center(){letGo();if(player&&framing.centered&&filmSeat()){framing.focus();redraw();return}go(view.kind==='sit'?'sit':'back');if(player)framing.focus()}
    let drag=-1,ox=0,oy=0,far=0,free=false,locked=false,lx:number|null=null,ly=0;const steer=new T.Vector2()
    function letGo(){if(!free)return;free=false;steer.set(0,0);delete canvas.dataset.free;if(document.pointerLockElement===canvas)document.exitPointerLock()}
    function stroll(dt:number){
      const axis=(a:string,b:string)=>Number(keys.has(a))-Number(keys.has(b)),side=axis('d','a'),ahead=axis('w','s')
      v.set(side,0,-ahead);if(side||ahead)v.multiplyScalar((keys.has('shift')?3.6:1.7)/Math.hypot(side,ahead));gait.lerp(v,1-Math.exp(-dt*(side||ahead?9:12)));if(!side&&!ahead&&gait.length()<.02)gait.set(0,0,0)
      if(gait.lengthSq()>0){
        v.copy(gait).applyAxisAngle(Y,-view.yaw).multiplyScalar(dt);const n=Math.max(1,Math.ceil(dt*gait.length()/.03)),hop=(x:number,z:number)=>{const y=ground(feet.x+x,feet.z+z,feet.y);if(y===null)return false;feet.set(feet.x+x,y,feet.z+z);return true}
        for(let i=0;i<n;i++)if(!hop(v.x/n,v.z/n)&&!hop(v.x/n,0)&&!hop(0,v.z/n)){const l=Math.hypot(v.x,v.z)/n,a=Math.atan2(v.z,v.x);if(!hop(l*.7*Math.cos(a+.8),l*.7*Math.sin(a+.8)))hop(l*.7*Math.cos(a-.8),l*.7*Math.sin(a-.8))}
      }
      floor+=(feet.y-floor)*(1-Math.exp(-dt*11));if(Math.abs(feet.y-floor)<.0005)floor=feet.y
    }
    // ---- the player on the screen --------------------------------------------
    let player:HTMLElement|null=null,placed='',covered=false,looked='';const whole=new T.Matrix4(),one=new T.Matrix4(),corner=new T.Vector4(),ray=new T.Vector3()
    // A web page always lies on top of a drawing, so when something stands before the screen the player steps aside.
    function blocked(){
      const flip=seats.map(s=>s.turn.clone().invert());let n=0
      for(let i=0;i<9;i++)for(let j=0;j<6;j++){
        ray.set(screen.x+screen.half*(i/4-1),screen.y+screen.high*(j/2.5-1),screen.z).sub(camera.position);const end=ray.length();ray.divideScalar(end)
        if(seats.some((s,k)=>{
          if(view.kind==='sit'&&k===view.seat)return false
          const o=camera.position.clone().sub(s.at).applyQuaternion(flip[k]),d=ray.clone().applyQuaternion(flip[k])
          for(const [y0,y1,w,z] of s.kind==='hanging'?[[-.5,.10,.66,0]]:s.kind==='daybed'?[[.1,.72,.6,.6]]:s.kind==='stool'?[[.3,.98,.24,.1]]:s.kind==='sack'?guests?.on&&guests.taken(k)?[[-.19,.36,.40,.25],[.1,.62,.27,0]]:s.label.startsWith('stool')?[]:[[-.19,.36,.40,.25]]:[[.1,.72,.48,.2]]){const h=(z-o.z)/d.z;if(h<=0||h>end)continue;const x=o.x+d.x*h,y=o.y+d.y*h;if(Math.abs(x)<w&&y>y0&&y<y1)return true}
          return false
        }))n++
        // The roof, seen from above or from far behind.
        else if(ray.y){const h=(5.3-camera.position.y)/ray.y,x=camera.position.x+ray.x*h,z=camera.position.z+ray.z*h;if(h>0&&h<end&&Math.abs(x)<6.3&&z>-1.9&&z<14)n++}
      }
      return n>2
    }
    // Does the player really lie over its place? Asks the page itself: one that is faded, moved or cut off hides nothing.
    let hidden=false,askAt=0
    function lies(){
      const inner=player!.querySelector('iframe,.embed'),holder=player!.closest('.asi-screen');if(!inner)return false
      const look=getComputedStyle(player!);if(look.visibility!=='visible'||look.opacity!=='1')return false
      const a=inner.getBoundingClientRect(),c=canvas.getBoundingClientRect(),X:number[]=[],Y:number[]=[];for(const [i,j] of [[-1,1],[1,1],[1,-1],[-1,-1]]){corner.set(screen.x+i*screen.half,screen.y+j*screen.high,screen.z,1).applyMatrix4(one.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));X.push(c.left+(corner.x/corner.w+1)/2*c.width);Y.push(c.top+(1-corner.y/corner.w)/2*c.height)}
      const l=Math.min(...X),r=Math.max(...X),t=Math.min(...Y),b=Math.max(...Y);if([a.left-l,a.right-r,a.top-t,a.bottom-b].some(k=>Math.abs(k)>3))return false
      if(!holder)return true;const h=holder.getBoundingClientRect();return h.left<l+3&&h.right>r-3&&h.top<t+3&&h.bottom>b-3
    }
    function hide(){
      const may=!!player&&playing&&!covered&&trip>=1&&stillFor>20,now=may&&(askAt++%30?hidden:lies());if(!may)askAt=0
      if(now!==hidden){hidden=now;pool.mask.visible=now;sky.walls=now?[behind,below]:[below]}
    }
    function placePlayer(){
      if(!player){looked='';return}
      const pose=[...camera.matrixWorld.elements,camera.fov,canvas.clientWidth,canvas.clientHeight].join(),moved=pose!==looked;looked=pose
      const w=canvas.clientWidth,h=canvas.clientHeight,{half,high,x,y,z}=screen;whole.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      if(moved)covered=camera.position.z<=z+.05||[[-1,1],[1,1],[1,-1],[-1,-1]].some(([a,b])=>{corner.set(x+a*half,y+b*high,z,1).applyMatrix4(whole);return corner.w<.3||Math.abs(corner.x)>corner.w||Math.abs(corner.y)>corner.w})||view.kind==='place'||view.kind==='outside'||blocked()
      if(player.hasAttribute('data-corner')!==covered)player.toggleAttribute('data-corner',covered)
      if(covered)return
      const W=1920,H=1080;one.set(2*half/W,0,0,x-half,0,-2*high/H,0,y+high,0,0,0,z,0,0,0,1);whole.multiply(one);one.set(w/2,0,0,w/2,0,-h/2,0,h/2,0,0,0,0,0,0,0,1)
      const m=one.multiply(whole).elements;m[8]=m[9]=m[11]=m[14]=m[2]=m[6]=0;m[10]=1;const matrix=`matrix3d(${m.map(k=>+k.toPrecision(9)).join(',')})`
      if(matrix!==placed||!player.style.transform){placed=matrix;Object.assign(player.style,{position:'absolute',left:'0',top:'0',width:W+'px',height:H+'px',transformOrigin:'0 0',transform:matrix})}
    }
    // ---- how sharp ------------------------------------------------------------
    // On a slower card the picture first gets fewer points, never fewer pictures. A film is a page of its own and stays sharp.
    const most=lite?1.5e6:8.3e6;let sharp=1,mean=16,slow=0,calm=0,patience=6,crawl=0
    function pace(wait:number){
      crawl=wait>=.0999?crawl+1:0;if(crawl&&crawl<25){slow=calm=0;return}
      if(frames<50||trip<1)return
      mean+=(wait*1000-mean)*.03;calm=mean<18.5?calm+wait:0;slow=mean>24?slow+wait:0
      if(slow>1&&sharp>.42){sharp*=mean>45?.72:.86;mean=15;slow=calm=0;patience=Math.min(600,patience*2);w=0;if(sharp<.62&&sky.clouds.tier==='high')void sky.tier('eco').then(()=>{if(!gone){tune();fresh=true}}).catch(()=>{})}
      else if(sharp<1&&calm>patience){sharp=Math.min(1,sharp/.88);calm=0;w=0}
    }
    // ---- drawing ----------------------------------------------------------------
    let last=0,frames=0,w=0,h=0,insetTop=0,insetBottom=0,framed:HTMLElement|null=null,mirrorAt=0,skyAt=0,skyOwes=0,pose='',stillFor=0
    const size=new T.Vector2()
    // The house from under the water, in plain light.
    function under(mirrorEye:T.PerspectiveCamera){
      model.pick(mirrorEye,pool.target.height,1,true)
      const u=model.uniforms;u.probing.value=1;pool.picture.visible=light.filmOn.value>.5;mirrored.add(sky.sky);if(guests?.on){guests.root.visible=true;mirrored.add(guests.root)}
      const tone=renderer.toneMapping;renderer.toneMapping=T.NoToneMapping;renderer.render(mirrored,mirrorEye);renderer.toneMapping=tone
      scene.add(sky.sky);if(guests?.on)scene.add(guests.root);u.probing.value=0
    }
    function frame(t:number){
      raf=0;if(!running||disposed||document.hidden||!canvas.clientWidth||!canvas.clientHeight)return
      // At most some 70 pictures a second. Sitting still in front of a playing film, 30 are enough: the clouds hardly move
      // and the film is a page of its own with its own speed. That halves the work of the graphics card.
      if(last&&t-last<(lite||player&&playing&&stillFor>30?30:11)&&trip>=1&&player===framed&&w===canvas.clientWidth&&h===canvas.clientHeight){redraw();return}
      const elapsed=last?Math.min(.2,Math.max(0,(t-last)/1000)):0,dt=Math.min(.05,elapsed),axis=(a:string,b:string)=>Number(keys.has(a))-Number(keys.has(b));last=t
      {const x=axis('arrowright','arrowleft'),y=axis('arrowup','arrowdown');if(x||y)turnBy(x*dt*1.5,y*dt*1.2)}
      if(free&&!document.pointerLockElement&&steer.lengthSq()>0)turnBy(steer.x*dt*1.9,-steer.y*dt*1.3)
      glide(dt);if(view.kind==='walk')stroll(dt);stood()
      if(trip<1){trip=Math.min(1,trip+elapsed/1.5);const e=trip*trip*trip*(trip*(trip*6-15)+10);camera.position.copy(fromEye).lerp(eye,e);camera.quaternion.copy(fromTurn).slerp(turn,e);fov=fromFov+(view.fov-fromFov)*e}
      else{camera.position.copy(eye);camera.quaternion.copy(turn);fov=view.fov}
      if(player!==framed||w!==canvas.clientWidth||h!==canvas.clientHeight){framed=player;const watch=player?.closest?.('.watch');insetTop=watch?.querySelector<HTMLElement>('.watchStrip')?.offsetHeight??0;insetBottom=watch?.querySelector<HTMLElement>('.asi-dock')?.offsetHeight??0}
      if(w!==canvas.clientWidth||h!==canvas.clientHeight){w=canvas.clientWidth;h=canvas.clientHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(most/(w*h)))*sharp);renderer.setSize(w,h,false)}
      const safe=Math.max(h*.5,h-insetTop-insetBottom);camera.aspect=w/safe;camera.fov=Math.min(108,T.MathUtils.radToDeg(2*Math.atan(Math.tan(T.MathUtils.degToRad(fov/2))*Math.max(1,1.45/camera.aspect))));camera.setViewOffset(w,safe,0,-insetTop,w,h)
      if(trip>=1&&filmSeat())framing.apply(camera,!!player&&playing,elapsed,reduce,player&&view.kind==='back'?safe:0)
      camera.updateMatrixWorld()
      const now=[...camera.matrixWorld.elements,...camera.projectionMatrix.elements].join();stillFor=now===pose?stillFor+1:0;pose=now
      renderer.info.reset();renderer.getDrawingBufferSize(size)
      // The engine works out the whole sky first: the light of the house comes from it. In front of a film the mist stays away.
      sky.clouds.calm=player&&playing?0:player?.15:view.kind==='sit'||view.kind==='back'?.35:1
      if(fresh)sky.draw(camera,0,.05)
      // While you look around the sky is new in every picture. From a place that stands still, clouds kilometres away need no more than some 35 a second.
      skyOwes+=elapsed;if(fresh||stillFor<4||t-skyAt>24){skyAt=t;sky.draw(camera,reduce?0:Math.min(.08,skyOwes),skyOwes);skyOwes=0}
      if(fresh||frames%5===0)measure(fresh)
      enlighten(dt);film.update(elapsed)
      model.shadows(renderer,light.sunWay.value);model.mirrors(renderer,fresh);fresh=false
      if(guests?.on){guests.root.visible=true;guests.update(Math.min(.1,elapsed),camera,size.y,view.kind==='sit'&&trip>=1?view.seat:-1,true)}
      pool.time.value+=reduce?0:dt*1.15;model.uniforms.breeze.value+=reduce?0:dt
      const wet=pool.seen(camera);pool.surface.visible=wet
      // Some forty times a second is plenty for moving water.
      if(wet&&t-mirrorAt>(hidden?60:22)){mirrorAt=t;pool.reflect(renderer,camera,under)}
      placePlayer();hide();pool.shown.visible=!!player&&covered&&live
      model.pick(camera,size.y);renderer.setRenderTarget(null);renderer.render(scene,camera)
      if(++frames===1)options.onFirst?.();pace(elapsed)
      redraw()
    }
    // ---- hands ------------------------------------------------------------------
    let restore:(()=>void)|undefined,live=false
    // With only the colours of a film there is nothing to show when the player has stepped aside. With its moving picture there is.
    const shownFilm={glow(z:ArrayLike<number>){live=false;film.glow(z)},mirror(v:HTMLVideoElement){live=true;film.mirror(v)},get film(){return film.film}}
    function setPlayer(el:HTMLElement|null){
      if(el===player)return
      restore?.();restore=undefined;player=el;placed=looked='';covered=false
      if(el){const attrs=['position','left','top','width','height','transform-origin','transform'],prev=attrs.map(k=>[k,el.style.getPropertyValue(k),el.style.getPropertyPriority(k)]);restore=()=>{for(const [k,x,p] of prev)el.style.setProperty(k,x,p);el.removeAttribute('data-corner')};go(view.kind==='sit'?'sit':'back',view.seat,true)}
      else framing.playback()
      film.show(el?'player':'none');redraw()
    }
    const scale=()=>2.25/Math.max(420,canvas.clientHeight);let clickTimer=0,firstDrag=false;const cancelClick=()=>{clearTimeout(clickTimer);clickTimer=0}
    canvas.onpointerdown=e=>{if(drag!==-1||!e.isPrimary||e.button!==0)return;cancelClick();canvas.focus({preventScroll:true});if(!document.pointerLockElement){drag=e.pointerId;canvas.setPointerCapture(drag)}else letGo();ox=e.clientX;oy=e.clientY;far=0}
    canvas.onpointermove=e=>{
      if(free&&drag===-1){
        if(document.pointerLockElement){const m=(k:number)=>clamp(k,-160,160);turnBy(m(e.movementX)*scale(),-m(e.movementY)*scale())}
        else{const m=(k:number)=>clamp(k,-90,90),r=canvas.getBoundingClientRect(),near=(k:number)=>Math.sign(k)*Math.max(0,Math.abs(k)-.72)/.28;if(lx!==null)turnBy(m(e.clientX-lx)*scale(),-m(e.clientY-ly)*scale());lx=e.clientX;ly=e.clientY;steer.set(near((e.clientX-r.left)/canvas.clientWidth*2-1),near((e.clientY-r.top)/canvas.clientHeight*2-1));redraw()}
        return
      }
      if(drag!==e.pointerId)return
      const dx=e.clientX-ox,dy=e.clientY-oy;far+=Math.abs(dx)+Math.abs(dy);if(far<3)return
      ox=e.clientX;oy=e.clientY;turnBy(dx*dragRate,-dy*dragRate)
    }
    canvas.onpointerleave=()=>steer.set(0,0)
    document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&free&&locked)letGo();locked=document.pointerLockElement===canvas},{signal})
    function takeHold(){free=true;lx=null;steer.set(0,0);canvas.dataset.free='';try{const p=canvas.requestPointerLock() as unknown as Promise<void>|undefined;p?.catch?.(()=>{})}catch{/* then the cursor stays */}}
    canvas.onlostpointercapture=e=>{drag=-1;if(far>5)return;if(free){letGo();return}if(e.pointerType==='touch'||view.kind==='outside')pick(e);else clickTimer=window.setTimeout(()=>pick(e),320)}
    function pick(e:PointerEvent){
      // A click on a seat sits you down in it; a click on a creature gets its attention.
      const box=canvas.getBoundingClientRect();v.set((e.clientX-box.left)/canvas.clientWidth*2-1,1-(e.clientY-box.top)/canvas.clientHeight*2,.5).unproject(camera).sub(camera.position).normalize();const d=v.clone(),r=new T.Ray(),hit=new T.Vector3();let best=90,id=-1
      const B=(a:number[],b:number[])=>new T.Box3(new T.Vector3(...a),new T.Vector3(...b)),boxes={chair:B([-.56,0,-.6],[.56,.8,.6]),hanging:B([-.72,-.58,-.52],[.72,.15,.52]),daybed:B([-.7,0,-.9],[.7,.8,.9]),sack:B([-.36,-.19,-.46],[.36,.34,.46]),stool:B([-.26,0,-.26],[.26,1,.26])},somebody=B([-.31,-.12,-.36],[.31,.66,.36])
      seats.forEach((s,i)=>{
        const full=!!guests?.on&&guests.taken(i);if(view.kind==='sit'&&i===view.seat||s.at.distanceTo(camera.position)>16||(s.label.startsWith('stool')&&!full))return
        const f=s.turn.clone().invert();r.origin.copy(camera.position).sub(s.at).applyQuaternion(f);r.direction.copy(d).applyQuaternion(f);if(r.intersectBox(full?somebody:boxes[s.kind],hit)){const l=hit.distanceTo(r.origin);if(l<best){best=l;id=i}}
      })
      if(id>=0&&guests?.on&&guests.taken(id)){guests.poke(id);redraw()}else if(id>=0)go('sit',id);else if(e.pointerType!=='touch'&&view.kind!=='outside')takeHold()
    }
    function zoom(k:number){if(!(k>0))return;if(view.kind==='outside')view.far=clamp(view.far*k,16,70);else if(!(player&&filmSeat()&&framing.zoom(k)))view.fov=clamp(view.fov*k,14,108);redraw()}
    canvas.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();zoom(wheelStep(e.deltaY))},{passive:false,signal})
    canvas.addEventListener('click',e=>{if(e.detail===1)firstDrag=far>5},{signal})
    canvas.ondblclick=e=>{
      cancelClick();if(firstDrag||far>5||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||canvas.closest?.('.asi-stage')?.querySelector('.asi-panel:not([hidden])'))return
      if(view.kind==='outside'&&!player){go(view.kind);return}
      reset();options.onReturnToFlow?.()
    }
    const press=(k:string,on:boolean)=>{if(on){keys.add(k);redraw()}else keys.delete(k)}
    function reset(){cancelClick();keys.clear();steer.set(0,0);letGo();drag=-1;last=0}
    canvas.addEventListener('keydown',e=>{
      if(e.ctrlKey||e.altKey||e.metaKey||!running||e.target!==canvas)return
      const k=e.key.toLowerCase();if(k==='escape')letGo();else if(k==='g'){if(!e.repeat)options.onToggle?.()}else if(k==='h')center()
      else if(['w','a','s','d','shift'].includes(k)){if(k.length===1&&view.kind!=='walk')go('walk');press(k,true)}
      else if(!lookKey(e,(yaw,pitch)=>turnBy(-yaw,pitch),zoom,center))return
      e.preventDefault();e.stopPropagation()
    },{signal})
    canvas.addEventListener('keyup',e=>press(e.key.toLowerCase(),false),{signal});canvas.addEventListener('blur',reset,{signal});window.addEventListener('blur',reset,{signal})
    document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;reset()}else redraw()},{signal})
    const observer=new ResizeObserver(redraw);observer.observe(canvas)
    cleanup=()=>{observer.disconnect();canvas.onpointermove=canvas.onpointerdown=canvas.onlostpointercapture=canvas.onpointerleave=canvas.ondblclick=null;reset();restore?.();player=null;guests?.dispose();pool.dispose();page.dispose();film.dispose();endSky()}
    film.show('none');tune();go('back',undefined,true)
    await renderer.compileAsync(scene,camera).catch(()=>{});check();options.onProgress?.(1)
    return {scene,mirrored,under,film:shownFilm,get hidden(){return hidden},view,sky,model,pool,light,state,go,center,playback(){framing.playback();redraw()},turnBy,press,zoom,moment,weather,invite,redraw,player:setPlayer,get guests(){return guests},
      start(){last=0;redraw()},stop:reset,calm(value:boolean){if(guests)guests.settings.lively=!value;tune();redraw()},get frames(){return frames},get triangles(){return model.triangles}}
  }
}
export type HouseScene=ReturnType<typeof createHouse>

