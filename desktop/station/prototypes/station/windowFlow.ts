import * as T from 'three'
import {flightPhase} from '../../../commerce/flightClock'
import type {Painter} from './painter'

const width=640,height=413
const smooth=(t:number)=>T.MathUtils.smoothstep(t,0,1)

// Station metres. Bend around the nose before either wing reaches the hull.
// No part of the path depends on the viewer, their seat or the lens.
export function flight(slot:number,phase:number){
  const t=phase/2,side=slot%2?1:-1,bend=Math.min(1,t/.61)
  return {
    x:side*(2.45+5.85*Math.sin(bend*Math.PI/2)),
    y:slot%4<2?3.92:1.55,
    z:-16+11*t+12*t*t,
    yaw:-side*1.52*smooth((t-.18)/.67),
    fade:smooth(t/.065)*smooth((1-t)/.10),
  }
}

// Reuse the original buttons and their pointer, focus and playlist handlers.
// This homography maps their local pixels to the exact same quad as the GPU.
export function hitMatrix(mesh:T.Mesh,camera:T.Camera,w:number,h:number){
  const m=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  m.multiply(mesh.matrixWorld).multiply(new T.Matrix4().set(
    1/width,0,0,-.5, 0,-1/height,0,.5, 0,0,1,0, 0,0,0,1))
  const e=m.premultiply(new T.Matrix4().set(
    w/2,0,0,w/2, 0,-h/2,0,h/2, 0,0,0,0, 0,0,0,1)).elements
  e[8]=e[9]=e[11]=0;e[10]=1
  return 'matrix3d('+e.join(',')+')'
}

// The painter already separates the opaque cabin, reflections and glass from
// Earth. Insert the cards at that same boundary, outside even the thinnest rails.
const vertexShader=`
varying vec2 tex;
void main(){
  tex=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragmentShader=`
uniform sampler2D poster,cabin;
uniform float fade;
varying vec2 tex;
void main(){
  vec4 front=texelFetch(cabin,ivec2(gl_FragCoord.xy),0);
  vec4 card=texture2D(poster,tex);
  if(front.a>=.998||card.a<.01)discard;
  gl_FragColor=vec4(front.rgb+card.rgb*(1.-front.a),fade*card.a);
}`

function makeCard(tile:HTMLElement,geometry:T.PlaneGeometry,painter:Painter){
  const surface=document.createElement('canvas')
  surface.width=width;surface.height=height
  const ctx=surface.getContext('2d')!
  const texture=new T.CanvasTexture(surface)
  texture.anisotropy=4
  const uniforms={poster:{value:texture},cabin:painter.uniforms.moon,fade:{value:0}}
  const material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide})
  material.forceSinglePass=true
  const mesh=new T.Mesh(geometry,material)
  mesh.scale.set(3.48,3.48*height/width,1)
  let key='',state='',image:HTMLImageElement|undefined
  const css=getComputedStyle(tile)
  function paint(article:HTMLElement,buttons:HTMLButtonElement[],highlight:boolean){
    const labels=article.matches('.sidePick')
      ? ['',...Array.from(article.children,el=>el.textContent||'')]
      : Array.from(article.querySelectorAll('button:first-child > span'),el=>el.textContent||'')
    ctx.clearRect(0,0,width,height)
    ctx.save()
    ctx.beginPath();ctx.roundRect(2,2,width-4,height-4,24);ctx.clip()
    ctx.fillStyle='#0a1326';ctx.fillRect(0,0,width,height)
    const bottom=Math.round(height*.79)
    if(image?.naturalWidth){
      const h=width*image.naturalHeight/image.naturalWidth
      ctx.drawImage(image,0,(bottom-h)/2,width,h)
    }
    const shade=ctx.createLinearGradient(0,0,0,bottom)
    shade.addColorStop(0,'#03081bba');shade.addColorStop(.32,'#04092108');shade.addColorStop(.96,'#060c1df5')
    ctx.fillStyle=shade;ctx.fillRect(0,0,width,bottom)
    function label(value:string,x:number,y:number,size:number,color:string,limit=width-48){
      ctx.font='bold '+size+'px system-ui';ctx.fillStyle=color
      let text=value
      if(ctx.measureText(text).width>limit){
        while(text.length&&ctx.measureText(text+'…').width>limit)text=text.slice(0,-1)
        text+='…'
      }
      ctx.fillText(text,x,y)
    }
    const [genre='',time='',title='',channel='']=labels
    label(genre.toUpperCase(),24,47,24,'#caffea',460)
    ctx.textAlign='right';label(time,width-24,47,24,'white',126);ctx.textAlign='left'
    label(title,24,bottom-60,40,'white');label(channel,24,bottom-21,25,'#d7e3f5')
    buttons.forEach((button,i)=>{
      const pressed=button.getAttribute('aria-pressed')==='true',w=width/buttons.length
      ctx.fillStyle=pressed||button.matches(':hover,:focus-visible')?'#204047':'#0e192c'
      ctx.fillRect(i*w,bottom,w,height-bottom)
      ctx.save();ctx.translate((i+.5)*w-19,(bottom+height)/2-19);ctx.scale(38/24,38/24)
      ctx.lineWidth=1.8;ctx.lineJoin='round';ctx.lineCap='round'
      ctx.strokeStyle=ctx.fillStyle=pressed?'#bfffe2':'#dfedff'
      const icon=new Path2D(button.querySelector('path')?.getAttribute('d')??'')
      if(button.querySelector('svg')?.getAttribute('fill')==='currentColor')ctx.fill(icon)
      ctx.stroke(icon);ctx.restore()
    })
    ctx.strokeStyle=highlight?'#bcffe5':'#adbfdc95';ctx.lineWidth=highlight?10:4;ctx.stroke()
    ctx.restore();texture.needsUpdate=true
  }
  return {mesh,tile,css,update(p:ReturnType<typeof flight>){
    mesh.position.set(p.x,p.y,p.z);mesh.rotation.y=p.yaw;mesh.updateMatrixWorld()
    uniforms.fade.value=p.fade
    const article=tile.querySelector<HTMLElement>('article,.sidePick')
    if(!article)return false
    const id=tile.dataset.video+article.tagName
    if(key!==id){
      key=id;state=''
      if(image)image.onload=null
      image=new Image()
      image.onload=()=>{state=''}
      const url=article.style.getPropertyValue('--film-image').match(/\/thumbnails\/[\w-]{11}\.jpg/)
      if(url)image.src=url[0]
    }
    const buttons=Array.from(tile.querySelectorAll<HTMLButtonElement>('article div > button,.passActions > button'))
    const highlight=tile.matches(':hover,:focus-within')
    const next=(article.querySelector('small')?.textContent??'')+String(highlight)+buttons.map(b=>b.getAttribute('aria-pressed')+String(b.matches(':hover,:focus-visible'))).join()
    if(next!==state){paint(article,buttons,highlight);state=next}
    return true
  },dispose(){
    if(image)image.onload=null
    texture.dispose();material.dispose()
    tile.style.removeProperty('z-index');tile.style.visibility='hidden'
  }}
}

export function windowFlow(canvas:HTMLCanvasElement,painter:Painter,signal:AbortSignal){
  const stage=canvas.closest?.('.asi-stage')
  const scene=new T.Scene(),geometry=new T.PlaneGeometry()
  const cards=new Map<HTMLElement,ReturnType<typeof makeCard>>()
  const frustum=new T.Frustum(),pv=new T.Matrix4()
  let x=-1,y=-1,nav:HTMLElement|null=null,checking=false,lastCheck=-Infinity
  let style:CSSStyleDeclaration|undefined
  const pointer=new T.Vector2(),ray=new T.Raycaster()
  const hits:T.Intersection[]=[]
  stage?.addEventListener('pointermove',event=>{
    const e=event as PointerEvent
    x=e.clientX;y=e.clientY
  },{capture:true,signal})
  stage?.addEventListener('pointerleave',()=>{x=y=-1},{signal})
  function clear(){
    nav?.removeAttribute('data-pane');nav=null;style=undefined
    for(const card of cards.values())card.dispose()
    cards.clear();scene.clear()
  }
  // Says whether there are cards in the picture.
  function draw(gl:T.WebGLRenderer,camera:T.PerspectiveCamera,enabled:boolean){
    const active=enabled && stage?.querySelector<HTMLElement>('.cinemaFlow')
    if(!active){if(nav)clear();return false}
    if(active!==nav){clear();nav=active;style=getComputedStyle(active)}
    // The cards live in WebGL, outside the CSS opacity group. Read its live
    // value once per frame so pause, resume and reversals share the UI clock.
    const opacity=Number(style!.opacity)
    const interactive=!nav.inert && opacity>.2
    if(!interactive)nav.removeAttribute('data-pane')
    // Keep the poster textures warm while hidden, without drawing or hit-testing.
    if(!opacity || (nav.dataset.browse==='true' && nav.inert))return false
    for(const [tile,card] of cards)if(tile.parentElement!==nav){
      scene.remove(card.mesh);card.dispose();cards.delete(tile)
    }
    for(const tile of nav.querySelectorAll<HTMLElement>('.filmPass'))if(!cards.has(tile)){
      const card=makeCard(tile,geometry,painter)
      cards.set(tile,card);scene.add(card.mesh)
    }
    const poses=Array.from(cards.values(),card=>{
      const pose=flight(Number(card.tile.dataset.pass),flightPhase(card.tile,card.css))
      pose.fade*=opacity
      return pose
    })
    frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const rect=canvas.getBoundingClientRect()
    let i=0,any=false
    for(const {mesh,tile,update} of cards.values()){
      const p=poses[i++]
      mesh.visible=tile.dataset.playing!=='true'&&p.fade>0&&update(p)&&frustum.intersectsObject(mesh)
      if(!mesh.visible){tile.style.visibility='hidden';continue}
      any=true
      tile.style.transform=hitMatrix(mesh,camera,rect.width,rect.height)
      tile.style.zIndex=String(1000-Math.round(camera.position.distanceTo(mesh.position)*10))
      tile.style.visibility=p.fade>.2?'visible':'hidden'
    }
    if(!any){nav.removeAttribute('data-pane');return false}
    const auto=gl.autoClear
    gl.autoClear=false
    try{gl.render(scene,camera)}finally{gl.autoClear=auto}
    if(!interactive)return true
    // Probe the station's resolved colour attachment, never the film or display.
    // Only one async pixel in flight. Opaque cabin surfaces keep their mouse events.
    const u=(x-rect.left)/rect.width,v=(rect.bottom-y)/rect.height,now=performance.now()
    if(canvas.hasAttribute('data-free')||u<0||u>=1||v<0||v>=1){nav.removeAttribute('data-pane');return true}
    if(!checking&&now-lastCheck>64){
      ray.setFromCamera(pointer.set(2*u-1,2*v-1),camera)
      lastCheck=now
      hits.length=0
      if(!scene.children.some(mesh=>mesh.visible&&ray.intersectObject(mesh,false,hits).length)){nav.removeAttribute('data-pane');return true}
      checking=true
      painter.throughPane(gl,u,v).then(open=>{
        if(nav===active&&!signal.aborted){
          const near=Math.abs(x-rect.left-u*rect.width)<12&&Math.abs(rect.bottom-y-v*rect.height)<12
          active.toggleAttribute('data-pane',open&&near&&!active.inert&&!canvas.hasAttribute('data-free'))
        }
      }).finally(()=>{checking=false})
    }
    return true
  }
  return {draw,dispose(){clear();geometry.dispose()}}
}
