import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import {Matrix4,Vector3} from 'three'
const source=readFileSync('desktop/station/prototypes/station/station.ts','utf8')
const piece=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)))
// Use the actual camera, seating, occlusion and player functions, minus GPU resources.
const ts=`
import * as T from 'three'
import {FilmView} from './filmView'
import {front,screen,seats,cinemaSeats,places} from './plan'
export {screen,seats}
export function sample(w:number,h:number,id:number,elapsed=0,insetTop=0,insetBottom=0,playing=elapsed>0){
const canvas={clientWidth:w,clientHeight:h}
const camera=new T.PerspectiveCamera(60,w/h,.05,400)
const film={film:'player'},options={},allSeats=seats,guests=null
let disposed=false,reduce=false,still=false,jumped=false,zone=0
const zoneAt=()=>0,redraw=()=>{}
`+piece('  const framing=','  const ground=model.floor')+
piece('  function go(kind:', '  function letGo(')+
piece('  let player:HTMLElement','  // ---- drawing')+`
player={hasAttribute(){return false},toggleAttribute(){},style:{}}
if(id<0)go('back',undefined,true);else go('sit',id,true)
camera.position.copy(eye);camera.quaternion.copy(turn);fov=view.fov
`+piece('    const safeHeight=', '    // ---- light')+`
placePlayer()
return {camera,css:player.style.transform,covered,view}
}`
const {outputFiles}=await build({stdin:{contents:ts,loader:'ts',resolveDir:process.cwd()+'/desktop/station/prototypes/station'},bundle:true,format:'esm',write:false})
const {sample,screen,seats}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
assert.equal(seats.length,41)
// At the back of the room leave the paused player readable with Venue
// open or closed. Keep its actual wall projection and the original lens.
for(const bottom of [72,136]){
  const {css,camera,covered}=sample(1366,768,-1,1,64,bottom,false)
  assert(!covered)
  assert(Math.abs(camera.fov-57)<1e-6)
  const matrix=new Matrix4().fromArray(css.slice(9,-1).split(',').map(Number))
  const point=y=>new Vector3(960,y,0).applyMatrix4(matrix).y
  assert(Math.abs(point(1080)-point(0)-224)<1)
}
let count=0,max=0
for(const [w,h] of [[1366,768],[1920,1080],[2560,1249]]){
  const skipped=[]
  for(let id=-1;id<seats.length;id++){
    const {css,camera,covered,view}=sample(w,h,id)
    if([17,18].includes(id)){assert.equal(view.kind,'back');continue}
    if(covered){skipped.push(id);continue}
    const m=new Matrix4().fromArray(css.slice(9,-1).split(',').map(Number))
    for(const x of [0,1])for(const y of [0,1]){
      const actual=new Vector3(x*1920,y*1080,0).applyMatrix4(m)
      const p=new Vector3(screen.x+(2*x-1)*screen.half,screen.y+(1-2*y)*screen.high,screen.z).project(camera)
      max=Math.max(max,Math.hypot((p.x+1)*w/2-actual.x,(1-p.y)*h/2-actual.y));count++
    }
  }
  assert.deepEqual(skipped,[])
  console.log(w,h,'corner fallback seats',skipped)
}
for(const [w,h] of [[1366,768],[1920,1080],[2560,1249]]){
  const failed=new Set()
  for(let id=-1;id<seats.length;id++){
    if([17,18].includes(id))continue
    for(let i=1;i<=17;i++){
      const {covered,camera}=sample(w,h,id,i*.05)
      if(covered)failed.add(id)
      if(i===17){
        const p=new Vector3(screen.half,screen.y+screen.high,screen.z).project(camera)
        assert(Math.abs(Math.max(p.x,p.y)-.93)<1e-6)
      }
    }
  }
  // A full canvas continues through both controls. Leave the projected movie
  // inside the usable rectangle even if both toolbars were visible.
  const top=64,bottom=Math.max(72,Math.round(h*.09))
  for(let id=-1;id<seats.length;id++){
    if([17,18].includes(id))continue
    for(let i=0;i<=17;i++){
      const {css,camera,covered}=sample(w,h,id,i*.05,top,bottom)
      assert(!covered)
      const m=new Matrix4().fromArray(css.slice(9,-1).split(',').map(Number))
      for(const x of [0,1])for(const y of [0,1]){
        const actual=new Vector3(x*1920,y*1080,0).applyMatrix4(m)
        const p=new Vector3(screen.x+(2*x-1)*screen.half,screen.y+(1-2*y)*screen.high,screen.z).project(camera)
        assert(actual.y>=top-.01 && actual.y<=h-bottom+.01)
        max=Math.max(max,Math.hypot((p.x+1)*w/2-actual.x,(1-p.y)*h/2-actual.y));count++
      }
    }
  }
  assert.deepEqual([...failed],[])
  console.log(w,h,'PASS 17 approach steps per view')
}
assert(max<2)
console.log('PASS',count,'corners, maximum projection error',max,'CSS pixels')
