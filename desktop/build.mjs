import {build} from 'esbuild'
import {writeFile,readFile,mkdir} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import films from '../src/catalog.json' with {type:'json'}
import {buildClassic} from './build-classic.mjs'
import {buildStation} from './build-station.mjs'
import {buildHouse} from './build-house.mjs'
import {sha} from './classic-delivery.mjs'
import {slim} from './sea/open/slim.mjs'
const stationVersion=await buildStation()
// The Cloud House: three modules, and one file with its shape and its soft light (desktop/house/make/pack.ts).
const houseVersion=await buildHouse(),houseModel=await readFile('desktop/house/model/house.bin')
await mkdir('dist/house',{recursive:true})
await writeFile('dist/house/house.bin',houseModel)
const classicVersion=await buildClassic()
const upholstery=await build({entryPoints:['desktop/cinema/upholstery/index.ts'],bundle:true,format:'esm',target:'es2022',minify:true,write:false,metafile:true})
if(Object.keys(upholstery.metafile.inputs).some(path=>!path.startsWith('desktop/cinema/upholstery/')))throw Error('Unexpected upholstery dependency')
const materialBytes=upholstery.outputFiles[0].contents
const materialSize=gzipSync(materialBytes,{level:9}).length
if(materialSize>=36000)throw Error('Upholstery bundle too large')
await writeFile('dist/cadillac-upholstery.js',materialBytes)
console.log('cadillac-upholstery.js',materialBytes.length,materialSize)
// The repaired rig loads on the first animal invitation in either room.
const animals=await build({entryPoints:['desktop/cinema/seatAnimals.ts'],bundle:true,format:'esm',target:'es2022',minify:true,write:false,metafile:true,
  footer:{js:'/*'+await readFile('node_modules/three/LICENSE','utf8')+'*/'}})
for(const name of Object.keys(animals.metafile.inputs))
  if(!['desktop/cinema/seatAnimals.ts','desktop/sea/open/friends.ts','desktop/sea/open/mini.ts'].includes(name))throw Error(name)
const animalCode=animals.outputFiles[0].contents
await writeFile('dist/seat-animals.js',animalCode)
// The white nine-tailed fox: one module and two model files for the Cadillac.
const vixen=await build({entryPoints:['desktop/fox/cadillac.ts'],bundle:true,format:'esm',target:'es2022',minify:true,write:false,metafile:true,
  plugins:[{name:'fox-shaders',setup(c){c.onLoad({filter:/fox[\\/](shaders|tails)\.ts$/},async({path})=>({loader:'ts',
    contents:(await readFile(path,'utf8')).replaceAll('\r\n','\n').replace(/`(?:[^`\\]|\\.)*`/g,s=>s.replace(/^[ \t]*\/\/[^\n]*\n/gm,'').replace(/[ \t]+\/\/ [^\n`$]*$/gm,'').replace(/\n[ \t]+/g,'\n'))}))}}],
  footer:{js:'/*'+await readFile('desktop/fox/NOTICE.txt','utf8')+'*/'}})
for(const name of Object.keys(vixen.metafile.inputs))
  if(!/^desktop\/fox\/(cadillac|cabin|fox|rig|tails|shaders|mirror|contact)\.ts$/.test(name)&&!['desktop/cinema/avatars/life.ts','desktop/cinema/places.ts'].includes(name))throw Error(name)
const foxCode=vixen.outputFiles[0].contents,foxParts=[foxCode]
await mkdir('dist/fox',{recursive:true})
for(const name of ['fox.bin','fox-coat.bin']){const part=await readFile('desktop/fox/model/'+name);foxParts.push(part);await writeFile('dist/fox/'+name,part)}
await writeFile('dist/fox.js',foxCode)
console.log('fox.js',foxCode.length,gzipSync(foxCode,{level:9}).length)
// The four-tailed cat: one module and one model file. She rides along in the opening crew.
const kitten=await build({entryPoints:['desktop/cat/cadillac.ts'],bundle:true,format:'esm',target:'es2022',minify:true,write:false,metafile:true,
  plugins:[{name:'cat-shaders',setup(c){c.onLoad({filter:/cat[\\/]shaders\.ts$/},async({path})=>({loader:'ts',
    contents:(await readFile(path,'utf8')).replaceAll('\r\n','\n').replace(/`(?:[^`\\]|\\.)*`/g,s=>s.replace(/^[ \t]*\/\/[^\n]*\n/gm,'').replace(/[ \t]+\/\/ [^\n`$]*$/gm,'').replace(/\n[ \t]+/g,'\n'))}))}}],
  footer:{js:'/* Body base: MakeHuman (CC0) */'}})
for(const name of Object.keys(kitten.metafile.inputs))
  if(!/^desktop\/cat\/(cadillac|cat|rig|tails|mane|math|shaders|life)\.ts$/.test(name)&&!['desktop/fox/cabin.ts','desktop/fox/contact.ts','desktop/fox/rig.ts','desktop/cinema/places.ts'].includes(name))throw Error(name)
const catCode=kitten.outputFiles[0].contents,catModel=await readFile('desktop/cat/model/cat.bin')
await mkdir('dist/cat',{recursive:true})
await writeFile('dist/cat/cat.bin',catModel)
await writeFile('dist/cat.js',catCode)
console.log('cat.js',catCode.length,gzipSync(catCode,{level:9}).length)
// The low-poly people: one module for the first invitation and one small file per body.
const bodies=['01','02','03','04','05','06','07','08']
const folks=await build({entryPoints:['desktop/cinema/seatPeople.ts'],bundle:true,format:'esm',target:'es2022',minify:true,write:false,metafile:true,
  plugins:[{name:'people-shaders',setup(ctx){ctx.onLoad({filter:/people[\\/]look\.js$/},async({path})=>({loader:'js',
    // Only comments and indentation inside the shader text.
    contents:(await readFile(path,'utf8')).replaceAll('\r\n','\n').replace(/`(?:[^`\\]|\\.)*`/g,s=>/void main/.test(s)?s.replace(/^[ \t]*\/\/[^\n]*\n/gm,'').replace(/[ \t]+\/\/ [^\n`$]*$/gm,'').replace(/\n[ \t]+/g,'\n'):s)}))}}]})
for(const name of Object.keys(folks.metafile.inputs))
  if(name!=='desktop/cinema/seatPeople.ts'&&!/^desktop\/cinema\/people\/[a-z]+\.(js|ts|json)$/.test(name)&&!/^desktop\/fox\/(cabin|contact|rig)\.ts$/.test(name))throw Error(name)
const peopleOutput=Object.values(folks.metafile.outputs)[0],peopleCode=folks.outputFiles[0].contents
if(!peopleOutput.exports.includes('makePerson')||!peopleOutput.exports.includes('makeRider')||peopleOutput.imports.length)throw Error('Invalid people module')
await mkdir('dist/people',{recursive:true})
const peopleParts=[peopleCode]
for(const code of bodies){
  const text=Buffer.from(JSON.stringify(JSON.parse(await readFile('desktop/cinema/people/bodies/'+code+'.json','utf8'))))
  peopleParts.push(text)
  await writeFile('dist/people/'+code+'.json',text)
}
console.log('people.js',peopleCode.length,gzipSync(peopleCode,{level:9}).length)
await writeFile('dist/people.js',peopleCode)
const options={bundle:true,format:'iife',jsx:'automatic',minify:true,target:'es2022',write:false,metafile:true,
  alias:{three:'three/src/Three.Core.js'},define:{__HOUSE_VERSION__:JSON.stringify(houseVersion),__HOUSE_BYTES__:String(houseModel.length),__HOUSE_MODEL__:JSON.stringify(sha(houseModel).slice(0,16)),__STATION_VERSION__:JSON.stringify(stationVersion),__CLASSIC_VERSION__:JSON.stringify(classicVersion),__STUDIO__:'false','process.env.NODE_ENV':'"production"','process.env.NEXT_PUBLIC_RC2_ASSETS':'""'}}
options.define.__SEAT_ANIMALS__=JSON.stringify(sha(animalCode).slice(0,16))
options.define.__SEAT_PEOPLE__=JSON.stringify(sha(Buffer.concat(peopleParts)).slice(0,16))
options.define.__FOX_VERSION__=JSON.stringify(sha(Buffer.concat(foxParts)).slice(0,16))
options.define.__CAT_VERSION__=JSON.stringify(sha(Buffer.concat([catCode,catModel])).slice(0,16))
options.define.__UPHOLSTERY_VERSION__=JSON.stringify(sha(materialBytes).slice(0,16))
for(const [file,entry] of [['scene','cinema/renderer.ts'],['flow','entry.tsx']]){
  const result=await build({tsconfigRaw:{},...options,entryPoints:['desktop/'+entry],outfile:'dist/'+file+'.js',globalName:file==='scene'?'ASIScene':undefined})
  for(const path of Object.keys(result.metafile.inputs)){
    if(path.startsWith('desktop/cinema/upholstery/'))throw Error('Eager upholstery dependency '+path)
    if(/^desktop\/(classic|station|house|fox|cat)\//.test(path)||(file==='flow'&&/^node_modules\/three\//.test(path)))throw Error('Eager scene dependency '+path)
    if(!/^(desktop\/|src\/(art\.js|catalog\.json|playbackMenus\.ts|cabinLayers\.ts|playlists\.ts)$|node_modules\/(three|react|react-dom|scheduler)\/)/.test(path)||/\.private\.|localCabin|localCast\/|^private\//.test(path))throw Error(path)
  }
  for(const output of result.outputFiles){
    const size=gzipSync(output.contents,{level:9}).length
    console.log(output.path.split(/[\\/]/).pop(),output.contents.length,size)
    if(file==='scene'&&size>=150000)throw Error('Scene too large')
    await writeFile(output.path,output.contents)
  }
}
const licenses=await Promise.all(['node_modules/three/LICENSE','desktop/sea/Ultra-Water-LICENSE.txt'].map(file=>readFile(file,'utf8')))
const sea=await build({tsconfigRaw:{},plugins:[slim],entryPoints:['desktop/sea/open/main.ts'],format:'esm',target:'es2022',minify:true,bundle:true,write:false,
  metafile:true,footer:{js:'/*'+licenses.join('\n')+'*/'}})
for(const name of Object.keys(sea.metafile.inputs)){
  if(name!=='desktop/look.ts'&&!/^(desktop\/sea\/|node_modules\/three\/)/.test(name))throw Error(name)
}
const oceanOutput=Object.values(sea.metafile.outputs)[0]
if(!oceanOutput.exports.includes('mountOcean')||oceanOutput.imports.length)throw Error('Invalid ocean module')
const moduleBytes=sea.outputFiles[0].contents
console.log('ocean.js',moduleBytes.length,gzipSync(moduleBytes,{level:9}).length)
await writeFile('dist/ocean.js',moduleBytes)
// The island is a second small module that the sea only fetches when it is wanted.
const mote=(await readFile('desktop/sea/open/grow.ts','utf8')).match(/^\/\*![\s\S]*?\*\//)?.[0]
if(!mote?.includes('Copyright (c) 2026 3merillon'))throw Error('Missing island license')
const isle=await build({plugins:[slim],entryPoints:['desktop/sea/open/isle.ts'],format:'esm',target:'es2022',minify:true,bundle:true,write:false,metafile:true,legalComments:'none',banner:{js:mote}})
for(const name of Object.keys(isle.metafile.inputs))if(!name.startsWith('desktop/sea/open/'))throw Error(name)
const isleOutput=Object.values(isle.metafile.outputs)[0],isleBytes=isle.outputFiles[0].contents
if(!isleOutput.exports.includes('island')||isleOutput.imports.length)throw Error('Invalid island module')
console.log('island.js',isleBytes.length,gzipSync(isleBytes,{level:9}).length)
await writeFile('dist/island.js',isleBytes)
// So are the clouds of the Cloud House.
const high=await build({plugins:[slim],entryPoints:['desktop/sea/open/skies.ts'],format:'esm',target:'es2022',minify:true,bundle:true,write:false,metafile:true,footer:{js:'/*'+await readFile('desktop/sea/open/house/NOTICE.txt','utf8')+'*/'}})
for(const name of Object.keys(high.metafile.inputs))if(!name.startsWith('desktop/sea/open/'))throw Error(name)
const highOutput=Object.values(high.metafile.outputs)[0],highBytes=high.outputFiles[0].contents
if(!highOutput.exports.includes('skies')||highOutput.imports.length)throw Error('Invalid clouds module')
console.log('skies.js',highBytes.length,gzipSync(highBytes,{level:9}).length)
await writeFile('dist/skies.js',highBytes)
// And the night sky: galaxy, stars and moon.
const dark=await build({plugins:[slim],entryPoints:['desktop/sea/open/night.ts'],format:'esm',target:'es2022',minify:true,bundle:true,write:false,metafile:true,legalComments:'none'})
for(const name of Object.keys(dark.metafile.inputs))if(!name.startsWith('desktop/sea/open/'))throw Error(name)
const darkOutput=Object.values(dark.metafile.outputs)[0],darkBytes=dark.outputFiles[0].contents
if(!darkOutput.exports.includes('night')||darkOutput.imports.length)throw Error('Invalid night module')
console.log('night.js',darkBytes.length,gzipSync(darkBytes,{level:9}).length)
await writeFile('dist/night.js',darkBytes)
// And its sounds, made live.
const loud=await build({plugins:[slim],entryPoints:['desktop/sea/open/sound.ts'],format:'esm',target:'es2022',minify:true,bundle:true,write:false,metafile:true,legalComments:'none'})
for(const name of Object.keys(loud.metafile.inputs))if(!name.startsWith('desktop/sea/open/'))throw Error(name)
const loudOutput=Object.values(loud.metafile.outputs)[0],loudBytes=loud.outputFiles[0].contents
if(!loudOutput.exports.includes('sound')||loudOutput.imports.length)throw Error('Invalid sound module')
console.log('sound.js',loudBytes.length,gzipSync(loudBytes,{level:9}).length)
await writeFile('dist/sound.js',loudBytes)
await writeFile('dist/featured.json',JSON.stringify({schema_version:'1.0.0',films:films.map(({id,title,channel,theme,creator})=>({video_key:'yt:'+id,studio_slug:channel==='@ASI-Tube'?'asi-tube':channel,channel_title:creator,title,genre:theme}))})+'\n')
