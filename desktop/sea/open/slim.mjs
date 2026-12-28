// Shader text travels as written, comments and all. This takes the comments and the
// indentation out while building. The files themselves stay readable.
import {readFile} from 'node:fs/promises'
export const slim={name:'slim',setup(build){build.onLoad({filter:/[\\/](open[\\/](foam|waves|local|sky|skies|clouds|ground|twister|fluid|water|draw|splash|air|isle|night|camp|life|dune|blaze)|house[\\/][a-z]+)\.ts$/},async({path})=>{
 const text=await readFile(path,'utf8')
 return {loader:'ts',contents:text.replace(/`[^`]*`/g,t=>/void main|vec[234]|float /.test(t)?t.replace(/\/\/[^\n]*/g,'').replace(/[ \t]*\n\s*/g,'\n'):t)}
})}}
