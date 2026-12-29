import {versionForSite} from './desktop/classic-delivery.mjs'
import {entryPages,pageHead,sitemap} from './pages.mjs'
import {build} from 'esbuild'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
const films=JSON.parse(await readFile('src/catalog.json'))
const html=await readFile('src/cinema.html','utf8')
// The custom WebGL draw path needs Three geometry and scene graphs only.
const result=await build({tsconfigRaw:{},alias:{three:'three/src/Three.Core.js'},entryPoints:['src/cinema.js'],bundle:true,format:'iife',minify:true,target:'es2022',metafile:true,outfile:'dist/cinema.js'})
for (const name of Object.keys(result.metafile.inputs)) {
  if(!/^(src\/|node_modules\/three\/)/.test(name)||/private|localCast|localCabin/i.test(name))throw Error(name)
}
if(!films.length||films.some(f=>!/^[-\w]{11}$/.test(f.id)||/[<>]/.test(f.title))) throw Error('Invalid public film entry')
await import('./desktop/build.mjs')
// A fresh document must load a matching set of scripts and styles on Pages.
const version=await versionForSite()
const links=films.map(f=>'<li><a href="https://www.youtube.com/watch?v='+f.id+'">'+f.title.replaceAll('&','&amp;')+'</a></li>').join('')
for (const path of entryPages(films)) {
  await mkdir('dist/'+path,{recursive:true})
  await writeFile('dist/'+path+'index.html',html.replace('/boot.js','/boot.js?v='+version).replace('<!--films-->',()=>links).replace('<!--page-->',()=>pageHead(path,films)))
}
await writeFile('dist/sitemap.xml',sitemap(films))
for (const file of ['cinema.js','cinema.css','index.html','art/asitube/asit-header.webp','art/asitube/asitube-header.webp']) {
  const buf=await readFile('dist/'+file)
  console.log(file,buf.length,gzipSync(buf,{level:9}).length)
}
