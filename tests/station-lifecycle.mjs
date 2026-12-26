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
    export function modelKit(){return {shells:()=>new T.Scene(),preparePatterns:()=>({}),createModel:()=>({
      solid:new T.Group(),glass:new T.Group(),proxy:new T.Group(),chairs:()=>[],again(){},refresh(){},pick(){},shadows(){},look(){},
      shown:{},wings:1,openDoors(){},uniforms:{finer:{value:new T.Vector2()},lampGain:{value:[]},night:{},expose:{},pixelSize:{}}
    })}}`,
  '../planetoid/earth':`import * as T from 'three'
    export const createEarth=()=>({space:{sky:{},steady:{}},state:{},light:{sunTone:{value:new T.Color()},sunWay:{value:new T.Vector3()},earthTone:{value:new T.Color()}},
    dimmer:{},jobs:Promise.resolve(),ready:true,jump(){},place(){},setFlare(){},after(){},advance(){},draw(){},prepareLater(){}})`,
  './painter':'export class Painter {crowd={};uniforms={dimmer:{},screenAt:{value:{}}};draw(){} async prepare(){}}',
  '../classic/film':"export const createFilm=()=>({film:'none',show(k){this.film=k},update(){},dispose(){}})",
  './guests':'import * as T from "three";export async function createGuests(){return {root:new T.Group(),settings:{},show(){},sample(){},dispose(){},onFailure(){},retry(){}}}'
}
const result=await build({stdin:{contents:entry,resolveDir:folder,loader:'ts'},bundle:true,format:'esm',write:false,
  plugins:[{name:'mock-graphics',setup(b){
    b.onResolve({filter:/.*/},a=>Object.hasOwn(standins,a.path)?{path:a.path,namespace:'mock'}:undefined)
    b.onLoad({filter:/.*/,namespace:'mock'},a=>({contents:standins[a.path],resolveDir:folder}))
  }}]})
const {createStation}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
let active=0,observers=0,seq=0
const queue=new Map()
Object.assign(globalThis,{
  window:new EventTarget(),document:new EventTarget(),devicePixelRatio:1,
  MockRenderer:class {constructor(){active++} setSize(){}setPixelRatio(){}setRenderTarget(){}dispose(){}forceContextLoss(){active--}},
  ResizeObserver:class {observe(){observers++}disconnect(){observers--}},
  requestAnimationFrame:f=>{queue.set(++seq,f);return seq},cancelAnimationFrame:id=>queue.delete(id)
})
for(let i=0;i<20;i++){
  const canvas=Object.assign(new EventTarget(),{style:{},clientWidth:1366,clientHeight:768,width:1366,height:768,getContext:()=>({getExtension:()=>null})})
  let first=0
  const scene=createStation(canvas,{onFirst:()=>first++,onError:e=>{throw e}})
  assert.equal(active,1)
  await scene.ready
  const attrs=new Set()
  const el={style:{getPropertyValue(){return ''},getPropertyPriority(){return ''},setProperty(){}},hasAttribute:k=>attrs.has(k),toggleAttribute:(k,v)=>v?attrs.add(k):attrs.delete(k),removeAttribute:k=>attrs.delete(k)}
  const draw=()=>{const [key,fn]=queue.entries().next().value;queue.delete(key);fn(seq*17)}
  scene.player(el);scene.playing(true);scene.start();draw()
  assert.match(el.style.transform,/matrix3d/)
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
