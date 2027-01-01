// Writes the bone matrices of a few poses (out/poses.json): pack.py lays the fur on the skin in all of them.
import {build} from 'esbuild';import {readFileSync,writeFileSync} from 'fs'
for(const f of ['fox','rig'])await build({entryPoints:[`/home/claude/site/desktop/fox/${f}.ts`],bundle:true,format:'esm',outfile:`/home/claude/fox/tmp/${f}.mjs`,logLevel:'error'})
const {readFox,calm}=await import('/home/claude/fox/tmp/fox.mjs'),{createRig}=await import('/home/claude/fox/tmp/rig.mjs')
const b=readFileSync('out/fox.bin'),d=await readFox(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),r=createRig(d.bones)
const poses={stand:calm('stand'),drive:calm('drive'),left:{...calm('drive'),yaw:1.25,pitch:.1},right:{...calm('drive'),yaw:-1.25,pitch:.1},sit:calm('sit'),standLeft:{...calm('stand'),yaw:.9},standRight:{...calm('stand'),yaw:-.9}}
writeFileSync('out/poses.json',JSON.stringify(Object.fromEntries(Object.entries(poses).map(([k,m])=>{for(let i=0;i<200;i++)r.pose(m,1,1/30);return [k,Array.from(r.matrices).map(v=>+v.toFixed(5))]}))))
