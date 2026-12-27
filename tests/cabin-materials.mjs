import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {gzipSync} from 'node:zlib'
import manifest from '../desktop/asset-manifest.json' with {type:'json'}
const load = async (contents, resolveDir = process.cwd(), platform = 'browser') => {
  const {outputFiles} = await build({stdin:{contents,resolveDir,loader:'ts'},bundle:true,format:'esm',write:false,
    platform,jsx:'automatic',loader:{'.css':'empty'},
    banner:platform==='node'?{js:"import {createRequire} from 'node:module'; const require=createRequire(process.cwd()+'/package.json')"}:undefined,
    alias:{three:'three/src/Three.Core.js'}})
  return import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
}
const materials = await load(`
  export * from "./desktop/cinema/upholstery"
  export {panelData} from "./desktop/cinema/upholstery/preparation"
`)
const app = await load(`
  export {Scene,Vector3,HemisphereLight,DirectionalLight,BufferGeometry,PerspectiveCamera} from 'three'
  export {loadEldorado} from './desktop/cinema/venues/Eldorado'
  export {createDraw} from './desktop/cinema/draw'
  export {pose} from './desktop/cinema/cues'
`)
const ids = Object.keys(materials.styles)
assert.equal(ids.length,49)
assert.equal(Object.keys(materials.categories).length,7)
assert.equal(materials.selectUpholstery('toString',''),undefined)
assert.equal(materials.selectUpholstery('constructor',''),undefined)
assert.equal(materials.numberedStyles.length,49)
assert.deepEqual(materials.numberedChoice('00'),{id:'',shade:''})
for(const bad of ['00.2','12.0','12.9','12.2.3','50','constructor']) {
  assert.equal(materials.numberedChoice(bad),undefined)
}
const publicSet=await import('../dist/cadillac-upholstery.js')
assert.deepEqual(publicSet.styles,materials.styles)
assert.equal(publicSet.samples.length,92)
assert.equal(new Set(publicSet.samples).size,92)
assert.deepEqual(publicSet.numberedChoice('12.4'),{id:'seventies',shade:'Plum'})
for(const tag of publicSet.samples.slice(1)){
  const {id,shade}=publicSet.numberedChoice(tag)
  assert.equal(publicSet.selectUpholstery(id,shade).shade,shade)
}
let namedColors=0
for(const id of ids){
  const {look,shade} = materials.selectUpholstery(id,'__proto__')
  const colors = Object.keys(look.shades ?? {})
  assert.equal(shade,colors[0] ?? '')
  for(const name of colors){
    const option = materials.selectUpholstery(id,name)
    const source = {...publicSet.styles[id], ...publicSet.styles[id].shades?.[name]}
    assert.equal(option.shade,name)
    for (const key of ['main','second','thread','carpet','wood','metal','glow','palette','tint']) {
      assert.deepEqual(option.look[key],source[key],id+' '+name+' '+key)
    }
    namedColors++
  }
}
assert.equal(namedColors,62)
const releaseDraw=await readFile('desktop/cinema/draw.ts','utf8')
// Use the original release lighting template markers as the assembly contract.
const extract=(name)=>releaseDraw.match(new RegExp('const '+name+' = `([\\s\\S]*?)\\r?\\n\\}`'))?.[1]+'\n}'
const vertex=extract('vertex'), fragment=extract('fragment')
const compiled=new Set()
for(const id of ids){
  const result=materials.upholsteryProgram(vertex,fragment,id)
  assert(result.vertex.includes('attribute vec4 cabinWork'))
  assert(result.fragment.includes('Skin skin=upholstery('))
  assert(result.fragment.includes('solarColor') && result.fragment.includes('screenLight'))
  assert(!/\b(?:uPops|pops|tubeLamp|lampSet|space_|sunMap)\b/.test(result.fragment))
  compiled.add(result.fragment)
  for(const [a,b] of [['{','}'],['(',')'],['[',']']]){
    const code=result.fragment.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g,'')
    assert.equal(code.split(a).length,code.split(b).length,id+' '+a+b)
  }
}
assert.equal(compiled.size,49)

const frame={t:0,aspect:1.6,interior:0xedd3a9,viewer:false,passenger:false,eco:false,twilight:false,
  flybys:true,reduced:false,watching:false,bend:0,trippy:false,orbit:[],selected:null,reaction:app.pose(null,0,false)}
globalThis.location={protocol:'http:'}
const pack=await readFile('qa/station-assets/'+manifest.filename)
globalThis.fetch=async (url)=>{
  assert.equal(url,'/'+manifest.filename)
  return new Response(pack)
}
globalThis.createImageBitmap=async ()=>({close(){}})
const car=await app.loadEldorado(new app.BufferGeometry())
const scene=new app.Scene()
scene.add(new app.HemisphereLight(),new app.DirectionalLight(),car.root)
car.update(frame)
scene.updateMatrixWorld()
const surfaces=[]
car.root.traverse(obj=>{
  if(obj.userData.upholsteryZone!==undefined)surfaces.push(obj)
})
assert(surfaces.length>25)
assert(surfaces.every(obj=>!/Carpaint|Glass|Mirror|Gauge/.test(obj.name)))
let vertexCount=0,maxMeshMs=0,totalMeshMs=0
let workerStarted=0,workerStopped=0
globalThis.Worker=class {
  constructor(){workerStarted++}
  postMessage(panels){
    queueMicrotask(()=>this.onmessage({data:panels.map(panel=>{
      const start=performance.now(),data=materials.panelData(panel)
      const elapsed=performance.now()-start
      totalMeshMs+=elapsed
      maxMeshMs=Math.max(maxMeshMs,elapsed)
      return data
    })}))
  }
  terminate(){workerStopped++}
}
assert(surfaces.every(mesh=>!mesh.geometry.attributes.cabinWork))
await car.prepare(materials,new AbortController().signal)
assert.equal(workerStarted,1)
assert.equal(workerStopped,1)
delete globalThis.Worker
for(const mesh of surfaces){
  const attribute=mesh.geometry.attributes.cabinWork
  vertexCount+=attribute.count
  for(let i=0;i<attribute.count;i++){
    assert(Number.isFinite(attribute.getX(i)) && Number.isFinite(attribute.getY(i)) && Number.isFinite(attribute.getZ(i)))
    assert(attribute.getY(i)>=0 && attribute.getY(i)<=.045001)
  }
}
const fallbackPanel={position:new Float32Array(9),normal:new Float32Array(9),color:new Float32Array(9),
  index:new Uint16Array([0,1,2]),zone:6}
assert.deepEqual((await materials.preparePanels([fallbackPanel],new AbortController().signal))[0],materials.panelData(fallbackPanel))
const aborted=new AbortController()
const abandoned=materials.preparePanels([fallbackPanel],aborted.signal)
aborted.abort()
await assert.rejects(abandoned,/aborted/i)

// Draw with a synthetic GL interface. This checks bindings, program selection,
// lazy resource allocation, error recovery and disposal. No shader executes.
function mockGL(){
  const log={bakes:0,styleCompiles:0,deletedTextures:0,draws:0,shades:[],fail:false}
  const constants=new Map()
  const methods={
    createTexture:()=>({}),createVertexArray:()=>({}),createFramebuffer:()=>({}),createBuffer:()=>({}),
    createProgram:()=>({sources:[]}),createShader:()=>({}),
    shaderSource:(shader,source)=>{shader.source=source},
    attachShader:(program,shader)=>program.sources.push(shader.source),
    getProgramParameter:(program,what)=>what===gl.LINK_STATUS && !program.sources.some(s=>
      (log.fail && s.includes('Skin skin=upholstery('))),
    linkProgram:program=>{
      if(program.sources.some(s=>s.includes('Skin skin=upholstery(')))log.styleCompiles++
    },
    getParameter:key=>key===gl.VIEWPORT?[0,0,600,400]:null,
    isEnabled:()=>false,getExtension:()=>null,getProgramInfoLog:()=>'',checkFramebufferStatus:()=>gl.FRAMEBUFFER_COMPLETE,
    texStorage3D:(target,levels,format,w,h,layers)=>{
      assert.equal(w,256);assert.equal(h,256);assert.equal(layers,7);assert.equal(levels,9)
      log.bakes++
    },
    uniform3f:(loc,...values)=>{ if(loc==='diffuse')log.shades.push(values) },
    getActiveUniform:()=>({name:'diffuse'}),
    getUniformLocation:(program,name)=>name,
    drawElements:()=>log.draws++,
    deleteTexture:()=>log.deletedTextures++,
  }
  const gl=new Proxy(methods,{get(target,key){
    if(key=== 'drawingBufferWidth')return 600
    if(key=== 'drawingBufferHeight')return 400
    if(key=== 'getProgramParameter')return (p,what)=>what===gl.ACTIVE_UNIFORMS && p.sources.some(s=>s.includes('uniform vec3 diffuse'))?1:
      target.getProgramParameter(p,what)
    if(key in target)return target[key]
    if(/^[A-Z_\d]+$/.test(key)){
      if(!constants.has(key))constants.set(key,constants.size+1)
      return constants.get(key)
    }
    return ()=>{}
  }})
  return {gl,log}
}
const {gl,log}=mockGL()
const renderer=app.createDraw(gl)
const camera=new app.PerspectiveCamera(60,1.6,.05,280)
const seat=surfaces.find(obj=>obj.userData.upholsteryZone===0)
seat.frustumCulled=false
function render(id='', shade='', fail=()=>assert.fail('Style unexpectedly failed')){
  scene.userData.cabinAppearance = id ? {...frame,appearance:{
    materials,selection:materials.selectUpholstery(id,shade),fail
  }} : undefined
  renderer.render(scene,camera,1,obj=>obj===seat)
  return log.shades.at(-1)
}
const original=render()
assert.equal(log.bakes,0)
const bronze=render('seventies','Sunset')
assert.equal(log.bakes,1)
assert.equal(log.styleCompiles,1)
assert.notDeepEqual(render('seventies','Plum'),bronze)
assert.equal(log.styleCompiles,1)
assert.deepEqual(render(),original)
log.fail=true
let rejected
const warn=console.warn
try {
  console.warn=(message,error)=>assert.match(message+' '+error.message,/Using original Cadillac upholstery Room shader link failed/)
  assert.deepEqual(render('washed-denim','',id=>{rejected=id}),original)
} finally {
  console.warn=warn
}
assert.equal(rejected,'washed-denim')
assert.equal(log.bakes,1)
renderer.dispose()
assert(log.deletedTextures>=1)
car.dispose()
const sizes = Object.fromEntries(await Promise.all(['flow.js','scene.js','cadillac-upholstery.js'].map(async name=>{
  const bytes=await readFile('dist/'+name)
  return [name,gzipSync(bytes,{level:9}).length]
})))
assert(sizes['cadillac-upholstery.js']<36000)
console.log('PASS 49 styles, 92 samples, 62 shades, prepare, abort, default, shade switch, reset, failed shader fallback, disposal',surfaces.length,'meshes,',vertexCount,'vertices')
