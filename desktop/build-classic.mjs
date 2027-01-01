import {build} from 'esbuild'
import {textureUnitsPlugin} from './texture-units.mjs'
import {readFile,writeFile} from 'node:fs/promises'
import {basename} from 'node:path'
import {gzipSync} from 'node:zlib'
import {classicFiles, classicVersion, checkClassicSizes} from './classic-delivery.mjs'

// Only compact comments and indentation in shader template literals.
const strip = t => t.replace(/`(?:[^`\\]|\\.)*`/g,s=>/void main|vec[234]|float /.test(s)
  ? s.replace(/^[ \t]*\/\/[^\n]*\n/gm,'').replace(/[ \t]+\/\/ [^\n`$]*$/gm,'').replace(/\n[ \t]+/g,'\n') : s)
export async function buildClassic(){
  const three=JSON.parse(await readFile('node_modules/three/package.json'))
  if(three.version!=='0.187.0')throw Error('Review Classic Three version')
  const result=await build({tsconfigRaw:{},
    entryPoints:{classic:'desktop/classic/prototypes/classic/cinema.ts',guests:'desktop/classic/prototypes/audience/audience.ts'},
    bundle:true,splitting:true,format:'esm',minify:true,target:'es2022',write:false,metafile:true,
    outdir:'dist',chunkNames:'classic-core',plugins:[textureUnitsPlugin,{name:'classic-shaders',setup(ctx){
      ctx.onLoad({filter:/\.ts$/},async({path})=>({contents:strip(await readFile(path,'utf8')),loader:'ts'}))
    }}]
  })
  for(const name of Object.keys(result.metafile.inputs)){
    if(name!=="desktop/fox/mirror.ts"&&!/^(desktop\/classic\/|node_modules\/three\/)/.test(name)||/tips\.ts|\.private\./.test(name))throw Error(name)
  }
  const modules=Object.fromEntries(result.outputFiles.map(f=>[basename(f.path),f.text]))
  if(result.outputFiles.length!==3||classicFiles.some(n=>!modules[n]))throw Error('Expected Classic entries and one shared chunk')
  for(const name of classicFiles){
    const meta=result.metafile.outputs['dist/'+name]
    const entry=name!=='classic-core.js'
    if(Boolean(meta.entryPoint)!==entry || meta.imports.length!==Number(entry) ||
      meta.imports.some(i=>i.kind!=='import-statement'||i.path!=='dist/classic-core.js'))throw Error('Invalid Classic split '+name)
  }
  modules['classic-core.js']+='/*'+await readFile('node_modules/three/LICENSE','utf8')+'*/\n'
  const version=classicVersion(modules)
  const sizes={}
  for(const name of classicFiles){
    modules[name]=modules[name].replaceAll('"./classic-core.js"','"./classic-core.js?v='+version+'"')
    sizes[name]=gzipSync(modules[name],{level:9}).length
    console.log(name,Buffer.byteLength(modules[name]),sizes[name])
  }
  checkClassicSizes(sizes)
  for(const name of classicFiles)await writeFile('dist/'+name,modules[name])
  return version
}
