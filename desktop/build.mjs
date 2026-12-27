import {build} from 'esbuild'
import {writeFile,readFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import films from '../src/catalog.json' with {type:'json'}
import {buildClassic} from './build-classic.mjs'
import {buildStation} from './build-station.mjs'
import {sha} from './classic-delivery.mjs'
const stationVersion=await buildStation()
const classicVersion=await buildClassic()
const upholstery=await build({entryPoints:['desktop/cinema/upholstery/index.ts'],bundle:true,format:'esm',target:'es2022',minify:true,write:false,metafile:true})
if(Object.keys(upholstery.metafile.inputs).some(path=>!path.startsWith('desktop/cinema/upholstery/')))throw Error('Unexpected upholstery dependency')
const materialBytes=upholstery.outputFiles[0].contents
const materialSize=gzipSync(materialBytes,{level:9}).length
if(materialSize>=36000)throw Error('Upholstery bundle too large')
await writeFile('dist/cadillac-upholstery.js',materialBytes)
console.log('cadillac-upholstery.js',materialBytes.length,materialSize)
const options={bundle:true,format:'iife',jsx:'automatic',minify:true,target:'es2022',write:false,metafile:true,
  alias:{three:'three/src/Three.Core.js'},define:{__STATION_VERSION__:JSON.stringify(stationVersion),__CLASSIC_VERSION__:JSON.stringify(classicVersion),__STUDIO__:'false','process.env.NODE_ENV':'"production"','process.env.NEXT_PUBLIC_RC2_ASSETS':'""'}}
options.define.__UPHOLSTERY_VERSION__=JSON.stringify(sha(materialBytes).slice(0,16))
for(const [file,entry] of [['scene','cinema/renderer.ts'],['flow','entry.tsx']]){
  const result=await build({tsconfigRaw:{},...options,entryPoints:['desktop/'+entry],outfile:'dist/'+file+'.js',globalName:file==='scene'?'ASIScene':undefined})
  for(const path of Object.keys(result.metafile.inputs)){
    if(path.startsWith('desktop/cinema/upholstery/'))throw Error('Eager upholstery dependency '+path)
    if(/^desktop\/(classic|station)\//.test(path)||(file==='flow'&&/^node_modules\/three\//.test(path)))throw Error('Eager scene dependency '+path)
    if(!/^(desktop\/|src\/(art\.js|catalog\.json|playbackMenus\.ts|cabinLayers\.ts)$|node_modules\/(three|react|react-dom|scheduler)\/)/.test(path)||/\.private\.|localCabin|localCast\/|^private\//.test(path))throw Error(path)
  }
  for(const output of result.outputFiles){
    const size=gzipSync(output.contents,{level:9}).length
    console.log(output.path.split(/[\\/]/).pop(),output.contents.length,size)
    if(file==='scene'&&size>=150000)throw Error('Scene too large')
    await writeFile(output.path,output.contents)
  }
}
const licenses=await Promise.all(['node_modules/three/LICENSE','desktop/sea/Ultra-Water-LICENSE.txt'].map(file=>readFile(file,'utf8')))
const sea=await build({tsconfigRaw:{},entryPoints:['desktop/sea/float/main.ts'],format:'esm',target:'es2022',minify:true,bundle:true,write:false,
  metafile:true,footer:{js:'/*'+licenses.join('\n')+'*/'}})
for(const name of Object.keys(sea.metafile.inputs)){
  if(name!=='desktop/look.ts'&&!/^(desktop\/sea\/|node_modules\/three\/)/.test(name))throw Error(name)
}
const oceanOutput=Object.values(sea.metafile.outputs)[0]
if(!oceanOutput.exports.includes('mountOcean')||oceanOutput.imports.length)throw Error('Invalid ocean module')
const moduleBytes=sea.outputFiles[0].contents
console.log('ocean.js',moduleBytes.length,gzipSync(moduleBytes,{level:9}).length)
await writeFile('dist/ocean.js',moduleBytes)
await writeFile('dist/featured.json',JSON.stringify({schema_version:'1.0.0',films:films.map(({id,title,channel,theme,creator})=>({video_key:'yt:'+id,studio_slug:channel==='@ASI-Tube'?'asi-tube':channel,channel_title:creator,title,genre:theme}))})+'\n')
