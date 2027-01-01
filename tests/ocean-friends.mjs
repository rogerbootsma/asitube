// Run from the release checkout with the verified .asi and Classic files in the staged asset folder.
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'

const folder = resolve(process.argv[2] || 'qa/station-assets')
const { outputFiles } = await build({ stdin: { contents: `
  export * from './desktop/sea/open/friends'
  export * from './desktop/cinema/produce'
  export { resource } from './desktop/cinema/ride'
  export { seaCast } from './desktop/classic/prototypes/audience/cabinCast'
`, resolveDir: process.cwd() }, bundle: true, write: false, format: 'esm', platform: 'node' })
const { names, seated, clean, resource, produce, assignPassenger, seaCast } =
  await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'))
const manifest = JSON.parse(await readFile('desktop/asset-manifest.json'))
globalThis.location = { protocol: 'http:' }
globalThis.fetch = async path => {
  assert.equal(path, '/' + manifest.filename)
  return new Response(await readFile(resolve(folder, manifest.filename)))
}
let maps = 0
globalThis.createImageBitmap = async blob => {
  assert(!(blob instanceof Blob) || blob.size > 0)
  maps++
  return { close() { maps-- } }
}
for (const name of names) {
  const {root,head} = await seated(name, resource)
  const faces = head.children.filter(c => c.material.map).map(c => c.geometry.attributes.position.array)
  let joined = 0, hairs = 0, worst = 0
  for (const mesh of root.children) {
    if (mesh === head) continue
    const {neck,position,aux} = mesh.geometry.attributes
    assert.equal(mesh.geometry.userData.neckJoint,head)
    assert.equal(neck.count, position.count)
    assert.equal(aux.count, position.count)
    if (!mesh.material.map) {
      hairs += position.count/2
      assert(neck.array.some(w=>w>0))
      assert(aux.array.some(w=>w>0))
      continue
    }
    for (let i=0;i<neck.count;i++) {
      if (neck.array[i]!==1) continue
      assert.equal(aux.array[i],0)
      joined++
      const [x,y,z] = position.array.subarray(3*i,3*i+3)
      let best = Infinity
      for (const a of faces) for (let j=0;j<a.length;j+=3) {
        const s=head.scale.x
        best=Math.min(best,(x-a[j]*s)**2+(y-a[j+1]*s)**2+(z-a[j+2]*s)**2)
      }
      worst = Math.max(worst,Math.sqrt(best))
    }
  }
  console.log(name,{joined,hairs,worst})
  if (name!=='frog') assert(joined>0 && hairs>0 && worst<1e-6)
  clean(root)
  assert.equal(maps,0)
}
const files=JSON.parse(await readFile('desktop/classic-manifest.json')).files
let base=0
async function load(path) {
  if(path==='base.bin')base++
  const file=files[path], bytes=await readFile(resolve(folder,file.filename))
  assert.equal(createHash('sha256').update(bytes).digest('hex'),file.hash)
  return Uint8Array.from(bytes).buffer
}
const ids=Object.keys(produce)
assert.equal(ids.length,27)
const cast=seaCast(load)
for (const id of ids) {
  const rider=await cast.pick(id)
  // Skin, arms and form of this one, and seven pictures shared by all.
  assert.equal(maps,3+7)
  rider.dispose()
  assert.equal(maps,7)
}
assert.equal(base,1)
cast.dispose()
assert.equal(maps,0)
const fallback=seaCast(path=>path.startsWith('detail/')?Promise.reject(Error('offline')):load(path))
const rider=await fallback.pick('produce:088')
rider.dispose()
fallback.dispose()
assert.equal(maps,0)
assert.deepEqual(assignPassenger(['dog','produce:004'],0,'produce:004'),['produce:004','dog'])
assert.deepEqual(assignPassenger(ids.slice(0,4),2,'random-produce',()=>0),[ids[0],ids[1],ids[4],ids[3]])
console.log('PASS all animals, all 27 detailed character meshes, shared base, fallback, disposal, swaps and reroll')
