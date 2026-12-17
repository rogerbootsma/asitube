import {build} from 'esbuild'
import {writeFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import films from '../src/catalog.json' with {type:'json'}
const options={bundle:true,format:'iife',jsx:'automatic',minify:true,target:'es2022',write:false,metafile:true,
  alias:{three:'three/src/Three.Core.js'},define:{__STUDIO__:'false','process.env.NODE_ENV':'"production"','process.env.NEXT_PUBLIC_RC2_ASSETS':'""'}}
for(const [file,entry] of [['scene','cinema/renderer.ts'],['flow','entry.tsx']]){
  const result=await build({...options,entryPoints:['desktop/'+entry],outfile:'dist/'+file+'.js',globalName:file==='scene'?'ASIScene':undefined})
  for(const path of Object.keys(result.metafile.inputs)){
    if(!/^(desktop\/|src\/(art\.js|catalog\.json|playbackMenus\.ts|cabinLayers\.ts)$|node_modules\/(three|react|react-dom|scheduler)\/)/.test(path)||/\.private\.|localCabin|localCast\/|^private\//.test(path))throw Error(path)
  }
  for(const output of result.outputFiles){
    const size=gzipSync(output.contents,{level:9}).length
    console.log(output.path.split(/[\\/]/).pop(),output.contents.length,size)
    if(file==='scene'&&size>=150000)throw Error('Scene too large')
    await writeFile(output.path,output.contents)
  }
}
await writeFile('dist/featured.json',JSON.stringify({schema_version:'1.0.0',films:films.map(({id,title,channel,theme,creator})=>({video_key:'yt:'+id,studio_slug:channel==='@ASI-Tube'?'asi-tube':channel,channel_title:creator,title,genre:theme}))})+'\n')
