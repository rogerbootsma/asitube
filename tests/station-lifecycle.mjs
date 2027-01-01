// Exercise the real visit, camera and teardown logic. Only GPU resources and I/O are mocked.
import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {getEventListeners} from 'node:events'
import assert from 'node:assert/strict'
const folder=process.cwd()+'/desktop/station/prototypes/station'
const entry=readFileSync(folder+'/station.ts','utf8').replace('new T.WebGLRenderer','new globalThis.MockRenderer')
const standins={
  './model':`import * as T from 'three'
    export function fetchModel(){return Promise.resolve([])}
    export function modelKit(){return {shells:()=>new T.Scene(),patterns:{},patterned:undefined,createModel:()=>({
      solid:new T.Group(),glass:new T.Group(),proxy:new T.Group(),chairs:()=>[],again(){},refresh(){},pick(){},first(on){globalThis.early=on},shadows(){},look(){},
      shown:globalThis.rig={},wings:1,openDoors(){},uniforms:{finer:{value:new T.Vector2()},lampGain:{value:[]},night:{},expose:{},pixelSize:{}}
    })}}`,
  '../planetoid/earth':`import * as T from 'three'
    export const createEarth=()=>({space:Object.assign(new T.Group(),{sky:{most:525000},steady:globalThis.ground={},cover:{set(corners){globalThis.hole=corners}}}),state:{},light:{sunTone:{value:new T.Color()},sunWay:{value:new T.Vector3()},earthTone:{value:new T.Color()}},
    dimmer:{},jobs:Promise.resolve(),ready:true,jump(){},place(){},setFlare(){},after(){},advance(){},draw(){},prepareLater(){}})`,
  './painter':'export class Painter {constructor(){globalThis.brush=this}crowd={};waiting=false;scale=1;uniforms={dimmer:{},screenAt:{value:{}}};draw(...a){globalThis.painted.push(a[4])} async prepare(){} async ready(){}}',
  '../classic/film':"export const createFilm=()=>({film:'none',show(k){this.film=k},update(){},dispose(){}})",
  './guests':'import * as T from "three";export async function createGuests(){return {root:new T.Group(),settings:{},show(){},sample(){},dispose(){},onFailure(){},retry(){}}}'
}
const result=await build({stdin:{contents:entry,resolveDir:folder,loader:'ts'},bundle:true,format:'esm',write:false,
  plugins:[{name:'mock-graphics',setup(b){
    b.onResolve({filter:/.*/},a=>Object.hasOwn(standins,a.path)?{path:a.path,namespace:'mock'}:undefined)
    b.onLoad({filter:/.*/,namespace:'mock'},a=>({contents:standins[a.path],resolveDir:folder}))
  }}]})
const {createStation}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
globalThis.painted=[]
let active=0,observers=0,seq=0
const queue=new Map()
Object.assign(globalThis,{
  window:new EventTarget(),document:new EventTarget(),devicePixelRatio:1,
  MockRenderer:class {constructor(){active++} setSize(){}setPixelRatio(){}getPixelRatio(){return 1}setRenderTarget(){}dispose(){}forceContextLoss(){active--}},
  ResizeObserver:class {observe(){observers++}disconnect(){observers--}},
  requestAnimationFrame:f=>{queue.set(++seq,f);return seq},cancelAnimationFrame:id=>queue.delete(id)
})
for(let i=0;i<20;i++){
  const canvas=Object.assign(new EventTarget(),{style:{},clientWidth:1366,clientHeight:768,width:1366,height:768,getContext:()=>({getExtension:()=>null,getParameter:()=>''})})
  let first=0,returns=0
  const scene=createStation(canvas,{onReturnToFlow:()=>returns++,onFirst:()=>first++,onError:e=>{throw e}})
  assert.equal(active,1)
  await scene.ready
  const attrs=new Set()
  const el={style:{getPropertyValue(){return ''},getPropertyPriority(){return ''},setProperty(){}},hasAttribute:k=>attrs.has(k),toggleAttribute:(k,v)=>v?attrs.add(k):attrs.delete(k),removeAttribute:k=>attrs.delete(k),querySelector:()=>globalThis.page??null,closest:()=>null}
  const draw=()=>{const [key,fn]=queue.entries().next().value;queue.delete(key);fn(seq*17)}
  scene.player(el);scene.playing(true);scene.start();draw()
  assert.match(el.style.transform,/matrix3d/)
  assert.equal(globalThis.rig.screen,false)
  canvas.ondblclick({button:0,ctrlKey:true})
  canvas.ondblclick({button:2})
  assert.equal(returns,0)
  canvas.ondblclick({button:0})
  assert.equal(returns,1)
  if(!i){
    const advance=n=>{for(let k=0;k<n;k++){scene.redraw();draw()}}
    const seat=scene.camera.position.clone(),lens=scene.camera.fov
    advance(52)
    const close=scene.camera.position.clone()
    assert(close.z<.2 && !attrs.has('data-corner'))
    assert.equal(scene.camera.fov,lens)
    scene.zoom(1.3);advance(24)
    assert(scene.camera.position.z>close.z+.2)
    scene.zoom(.6);advance(24)
    assert(scene.camera.position.z<close.z && !attrs.has('data-corner'))
    scene.playing(false);advance(38)
    // Pause backs out only as far as the readable wall position. Manual
    // zoom-out and looking away below must still reach the original seat.
    const paused=scene.camera.position.clone()
    assert(paused.z>close.z && paused.z<seat.z && !attrs.has('data-corner'))
    assert.equal(scene.camera.fov,lens)
    scene.center();advance(25)
    assert(scene.camera.position.distanceTo(close)<1e-6)
    scene.zoom(2);advance(25)
    assert(scene.camera.position.distanceTo(seat)<1e-6)
    scene.playing(true);advance(54)
    assert(scene.camera.position.distanceTo(close)<1e-6)
    scene.look(Math.PI,0);advance(86)
    assert(scene.camera.position.distanceTo(seat)<1e-6 && attrs.has('data-corner'))
    scene.center();advance(145)
    assert(scene.camera.position.distanceTo(close)<1e-6 && !attrs.has('data-corner'))
    // A view that stands still: the station is drawn again only now and then, and nothing under a playing film.
    painted.length=0;advance(60)
    assert(painted.length>=59&&painted.filter(Boolean).length<=8,'A still station must not be drawn every time')
    assert.equal(globalThis.hole,null)
    const m=el.style.transform.slice(9,-1).split(',').map(Number)
    const at=(x,y)=>{const w=m[3]*x+m[7]*y+m[15];return [(m[0]*x+m[4]*y+m[12])/w,(m[1]*x+m[5]*y+m[13])/w]}
    const [l,t]=at(0,0),[right,b]=at(1920,1080)
    canvas.getBoundingClientRect=()=>({left:0,top:0,width:1366,height:768})
    globalThis.getComputedStyle=()=>({visibility:'visible',opacity:'1'})
    globalThis.page={getBoundingClientRect:()=>({left:l,right,top:t,bottom:b})}
    scene.look(.3,0);advance(80);scene.center();advance(145)
    assert.equal(globalThis.hole?.length,4,'What the film hides must be left out')
    const [x,y]=globalThis.hole[0];assert(Math.abs((x+1)*683-l)<1&&Math.abs((1-y)*384-b)<1)
    scene.look(.01,0);advance(1);assert.equal(globalThis.hole,null,'Moving: draw everything')
    advance(80);scene.center();advance(145);assert(globalThis.hole)
    // A player that is see-through or not where it should be hides nothing.
    globalThis.page={getBoundingClientRect:()=>({left:l+9,right,top:t,bottom:b})};advance(31);assert.equal(globalThis.hole,null)
    globalThis.page=undefined;scene.playing(false);advance(2);assert.equal(globalThis.hole,null);scene.playing(true)
    scene.sit(5);advance(148)
    scene.look(.8,0);advance(75);scene.center();advance(148)
    assert.equal(scene.view.seat,5)
    assert.equal(scene.view.kind,'sit')
    assert(!attrs.has('data-corner'))
    scene.player(null);advance(38)
    assert(!attrs.size)
    scene.center();advance(100)
    assert.equal(scene.view.kind,'sit');assert.equal(scene.view.seat,5)
    // Exercise the real Station input listeners, with rendering stubbed.
    Object.assign(canvas,{focus(){},setPointerCapture(){}})
    const key=key=>canvas.dispatchEvent(Object.assign(new Event('keydown'),{key}))
    for(const pointerType of ['mouse','touch']){
      scene.go('back',undefined,true);advance(5)
      const {yaw,tilt}=scene.view
      const start={pointerType,pointerId:3,isPrimary:true,button:0,clientX:120,clientY:100}
      canvas.onpointerdown(start)
      canvas.onpointermove({...start,clientX:200,clientY:60})
      canvas.onlostpointercapture(start)
      advance(95)
      assert(scene.view.yaw>yaw && scene.view.tilt>tilt,pointerType+' right/up')
      key('Home');advance(100)
      assert(Math.abs(scene.view.yaw-yaw)<.001 && Math.abs(scene.view.tilt-tilt)<.001)
      key('ArrowRight');key('ArrowUp');advance(95)
      assert(scene.view.yaw>yaw && scene.view.tilt>tilt)
      const before=scene.view.fov
      key('+');assert(scene.view.fov<before);key('-');assert(scene.view.fov>before*.93)
    }
    console.log('PASS Station mouse, touch, Home, arrows, zoom')
    scene.player(el)
    console.log('PASS Play, physical approach, zoom both ways, Pause, resume, look behind, Center, seat retention, detach')
  }
  await scene.creatures(true)
  scene.go('outside',undefined,true);draw();assert(attrs.has('data-corner'))
  scene.go('back',undefined,true);draw();assert(!attrs.has('data-corner'))
  scene.go('place','door',true);scene.moment('night');draw()
  scene.stop();assert.equal(queue.size,0);scene.start();draw()
  scene.dispose();scene.dispose()
  assert.equal(first,1)
  assert.equal(active+observers+queue.size,0)
  for(const node of [window,document,canvas])for(const event of ['blur','visibilitychange','pointerlockchange','keydown','keyup','wheel'])assert.equal(getEventListeners(node,event).length,0)
}
console.log('PASS 20 visits with mocked renderer, start/stop, corner, return, observers, event handlers, animation queue and context release')
// The quality control and the choice to lay down the depth first, on cards of which the speed is made up.
// whole, still: how long the card takes for a picture with and without the whole station in it, in ms.
async function card(timer,whole,still,[wide,high]=[1366,768],hz=60,name=''){
  let ms=0,now=1e4;const ext={TIME_ELAPSED_EXT:1,GPU_DISJOINT_EXT:2}
  const gl={QUERY_RESULT:3,QUERY_RESULT_AVAILABLE:4,getExtension:n=>timer&&n.startsWith('EXT_disjoint')?ext:null,createQuery:()=>({}),deleteQuery(){},beginQuery(){},endQuery(){ms=cost()},getQueryParameter:(q,k)=>k===4||ms*1e6,getParameter:k=>k===2?false:name}
  const cost=()=>(painted.at(-1)?whole:still)({early,scale:brush.scale,ground:Math.min(ground.most??4.6e6,(ground.share??1)*(brush.scale??1)**2*wide*high)/1e6,all:(brush.scale??1)**2*wide*high/1e6})
  const canvas=Object.assign(new EventTarget(),{style:{},clientWidth:wide,clientHeight:high,width:wide,height:high,getContext:()=>gl})
  const scene=createStation(canvas,{onError:e=>{throw e}});await scene.ready;scene.start()
  const run=(n,moving)=>{for(let k=0;k<n;k++){if(moving)scene.look(k&32?.004:-.004,0);scene.redraw();const [key,fn]=queue.entries().next().value;queue.delete(key);fn(now);const beat=1000/hz;const took=cost();assert(Number.isFinite(took));now+=Math.max(1,Math.ceil(took/beat))*beat}}
  return {run,scene}
}
for(const better of [true,false]){
  const c=await card(true,({early})=>early===better?6:9,()=>2);c.run(200,true);assert.equal(early,better,'The card itself says whether the depth goes first');c.run(50,true);assert.equal(early,better);c.scene.dispose()
}
for(const timer of [true,false]){
  // Fine as long as nobody looks around: that must not bring back what was too much.
  const c=await card(timer,({scale})=>scale<1?15:45,()=>4);c.run(400,true);assert(brush.scale<1,'Too slow: fewer points')
  c.run(6000,false);assert(brush.scale<1,'A still view says nothing about looking around');c.scene.dispose()
}
{
  // A hiccup, on a card that is fast enough: back to the best picture, also when nobody moves.
  let slow=true;const c=await card(true,()=>slow?60:5,()=>slow?60:3);c.run(200,true);assert(brush.scale<1);slow=false;c.run(300,true);c.run(5000,false);assert.equal(brush.scale,1);c.scene.dispose()
}
// Cards of different strength, which take as long as there are points to draw: k ms for a million of them. Once found, the step stays.
for(const [wide,high] of [[1920,1080],[3840,2160]])for(const k of [.5,1,2,4,8,16])for(const hz of [60,144]){
  let last;const c=await card(true,q=>(last={...q,ms:k*(q.ground+.45*q.all)}).ms,()=>k*.3,[wide,high],hz);c.run(3000,true)
  const seen=new Set();for(let i=0;i<40;i++){c.run(50,true);seen.add(last.ground.toFixed(2)+' '+last.all.toFixed(2))}
  const full=Math.min(4.6,wide*high/1e6)
  if(process.env.SHOW)console.log(wide+'x'+high,hz+' Hz, '+k+' ms a million:',(k*(full+.45*wide*high/1e6)).toFixed(0)+' ms at full quality ->',last.ms.toFixed(1)+' ms, ground '+last.ground.toFixed(2)+'M, station '+last.all.toFixed(2)+'M, steps seen',seen.size)
  assert(Number.isFinite(last.ms));assert(seen.size<3,'The quality keeps going up and down')
  if(k*(full+.45*wide*high/1e6)<9)assert.equal(last.ground,full,'A fast card keeps everything')
  c.scene.dispose()
}
for(const [name,most] of [['ANGLE (Intel, Intel(R) UHD Graphics 770 Direct3D11)',1920*1080],['ANGLE (Intel, Intel(R) Arc(TM) A770 Graphics)',4.6e6],['ANGLE (AMD, AMD Radeon(TM) Graphics Direct3D11)',1920*1080],['ANGLE (AMD, AMD Radeon RX 7800 XT)',4.6e6],['ANGLE (NVIDIA, NVIDIA GeForce RTX 4090)',4.6e6]]){
  const c=await card(true,()=>5,()=>2,[3840,2160],60,name);c.run(5,true);assert.equal(ground.most,most,name);c.scene.dispose()
}
console.log('PASS Quality control: depth first, still views, hiccups, cards of every strength')
