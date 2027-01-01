import {readFileSync as r,writeFileSync as w} from 'fs'
import {MeshoptSimplifier as M} from 'meshoptimizer'
await M.ready;M.useExperimentalFeatures=true
const f32=p=>{const b=r(p);return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))},u32=p=>{const b=r(p);return new Uint32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}
const v=f32('in.v'),f=u32('in.f'),p=u32('in.p'),T=JSON.parse(r('target.json'))
const lock=new Uint8Array(r('in.l'))
const n=v.length/9,pos=new Float32Array(n*3),att=new Float32Array(n*6)
for(let i=0;i<n;i++){for(let k=0;k<3;k++)pos[i*3+k]=v[i*9+k];for(let k=0;k<6;k++)att[i*6+k]=v[i*9+3+k]}
const out=[]
for(let a=0;a<p.length;){let b=a;while(b<p.length&&p[b]===p[a])b++
 const ix=f.slice(a*3,b*3),t=Math.min(ix.length,(T[p[a]]||500)*3)
 const [res,err]=M.simplifyWithAttributes(ix,pos,3,att,6,[.6,.6,.6,.8,.8,.8],lock,t,.08,['ErrorAbsolute'].slice(1))
 console.log('part',p[a],ix.length/3,'->',res.length/3,'err',err.toFixed(5));out.push(res);a=b}
const tot=out.reduce((s,x)=>s+x.length,0),all=new Uint32Array(tot);let o=0;for(const x of out){all.set(x,o);o+=x.length}
w('out.f',Buffer.from(all.buffer))
