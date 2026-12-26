// No real media, capture or 3D context. Test the actual light inputs to the room.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {existsSync} from 'node:fs'
import sharp from 'sharp'

const {outputFiles} = await build({stdin:{contents:`
  export {roomAmbience,edgePalette} from './thumbnailGlow'
  export {measureGlow} from './liveGlow'
`,resolveDir:'desktop/cinema'},bundle:true,format:'esm',write:false})
const {roomAmbience,edgePalette,measureGlow}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))

function balanced(source) {
  const snapshot=source.slice()
  const wash=roomAmbience(source)
  assert.deepEqual(source,snapshot)
  for(let i=0;i<30;i++) {
    assert(wash[i]>=0 && wash[i]<.131)
    assert.equal(wash[i],wash[i%3])
  }
  assert(wash.some(v=>v>0))
}
const poster=new Float32Array(30)
poster.set([.01,.03,.095,.56,.67,.72])
poster.set([.99,1,.99],12)
balanced(poster)
const jpeg='dist/thumbnails/0xVo5hX4ezw.jpg'
if(existsSync(jpeg)) {
  const actual=edgePalette(await sharp(jpeg).resize(48,36,{fit:'fill'}).ensureAlpha().raw().toBuffer())
  if(actual)balanced(actual)
}
const pixels=new Uint8ClampedArray(12*6*4),zones=new Float32Array(30)
for(const reverse of [false,true]) {
  for(let i=0;i<72;i++)pixels.set((i%12<6)!==reverse?[255,0,0,255]:[0,0,255,255],i*4)
  measureGlow(pixels,zones)
  for(const [left,right] of [[0,3],[6,12],[15,18],[21,27]]) {
    assert.equal(zones[left+(reverse?2:0)],1)
    assert.equal(zones[right+(reverse?0:2)],1)
    assert.equal(zones[right+(reverse?2:0)],0)
    assert.equal(zones[left+(reverse?0:2)],0)
  }
}
measureGlow(pixels.fill(0),zones)
assert(zones.every(value=>value===0))
console.log('PASS symmetric cinema ambience, unmodified cabin palette, directional live samples and black frames')
