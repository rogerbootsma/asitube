// Makes the cat's body for the car out of the full one: the same surface, hair and skeleton, far fewer triangles.
// node desktop/cat/lite.mjs <full cat.bin>   writes desktop/cat/model/cat.bin
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {gunzipSync,gzipSync} from 'node:zlib'
import {build} from 'esbuild'
import {MeshoptSimplifier as M} from 'three/examples/jsm/libs/meshopt_simplifier.module.js'
await M.ready
await mkdir('qa',{recursive:true})
await build({entryPoints:['desktop/cat/cat.ts'],bundle:true,format:'esm',platform:'node',outfile:'qa/cat-read.mjs',logLevel:'error'})
const {readCat}=await import('../../qa/cat-read.mjs')
const file=await readFile(process.argv[2]),{head,f,index,guides}=await readCat(file.buffer.slice(file.byteOffset,file.byteOffset+file.length)),n=head.n,g=1/head.scale
const P=Float32Array.from(f.pos,v=>v*g),A=new Float32Array(n*7)
for(let i=0;i<n;i++){let x=f.normal[2*i]/127,y=f.normal[2*i+1]/127;const z=1-Math.abs(x)-Math.abs(y),t=Math.max(-z,0);x+=x>=0?-t:t;y+=y>=0?-t:t;const l=Math.hypot(x,y,z)
  A.set([x/l,y/l,z/l,f.color[3*i]/255,f.color[3*i+1]/255,f.color[3*i+2]/255,f.fur[i]/8000],7*i)}
const face=i=>P[3*i+1]>133&&P[3*i+1]<158&&P[3*i+2]>1&&Math.abs(P[3*i])<9
// Borders between skin, cloth and jewels keep their points.
const edge=new Uint8Array(n);for(let t=0;t<index.length;t+=3){const a=index[t],b=index[t+1],c=index[t+2],m=f.mat;if(m[a]!==m[b]||m[b]!==m[c])edge[a]=edge[b]=edge[c]=1}
// In the car she only sits.
f.stand.fill(0);guides.fill(0,guides.length/2)
const weights=[2.2,2.2,2.2,2,2,2,.6]
const run=(ix,lock,target,error)=>M.simplifyWithAttributes(ix,P,3,A,7,weights,lock,Math.floor(target)*3,error,['ErrorAbsolute'])
const bodyLock=new Uint8Array(n).map((_,i)=>edge[i]||face(i)?1:0),faceLock=new Uint8Array(n).map((_,i)=>edge[i]||!face(i)?1:0)
// Lashes, whiskers, eyebrows and the hair in her ears are thin tubes, stored as a center line and a radius. They cannot be
// simplified: lashes and whiskers stay, of the dense brows every second hair does, of the ear hair every third.
const own=[],rest=[],up=new Int32Array(n).map((_,i)=>i),top=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},tube=i=>f.mat[i]===9
for(let t=0;t<index.length;t+=3)if(tube(index[t])){const a=top(index[t]);up[top(index[t+1])]=a;up[top(index[t+2])]=a}
const count={},rank=new Map()
for(let t=0;t<index.length;t+=3){
  const a=index[t],b=index[t+1],c=index[t+2]
  if(!tube(a)){rest.push(a,b,c);continue}
  const r=top(a),light=f.ao[2*a],kind=light===253?2:light===255?3:1
  if(!rank.has(r)){count[kind]??=0;rank.set(r,count[kind]++)}
  if(rank.get(r)%kind===0)own.push(a,b,c)
}
console.log('hairs (whiskers and lashes, brows, ears)',count)
let [ix,e1]=run(Uint32Array.from(rest),bodyLock,+process.env.BODY||72000,.35)
let [done,e2]=run(ix,faceLock,ix.length/3-(+process.env.FACE||0),.03)
console.log('body error',e1,'face error',e2,'triangles',index.length/3,ix.length/3,done.length/3)
done=Uint32Array.from([...done,...own]);console.log('small hairs on',own.length/3,'triangles')
// Points in order of first use pack best.
const map=new Int32Array(n).fill(-1),order=[];for(const i of done)if(map[i]<0){map[i]=order.length;order.push(i)}
const m=order.length,parts=[],H=[]
for(const [name,width,type,delta] of head.fields){
  const wide=type.endsWith('16'),out=Buffer.alloc(m*width*(wide?2:1))
  for(let c=0;c<width;c++){let last=0;const at=c*m*(wide?2:1);for(let i=0;i<m;i++){let v=f[name][order[i]*width+c];if(delta){const d=v-last;last=v;v=d>=0?2*d:-2*d-1;if(v>65535)throw Error('step')}
    if(wide){out[at+i]=v&255;out[at+m+i]=v>>8&255}else out[at+i]=v&255}}
  parts.push(out);H.push([name,width,type,delta,out.length])
}
const bytes=[];let last=0;for(const i of done){const v=map[i],d=v-last;last=v;let z=d>=0?2*d:-2*d-1;while(z>127){bytes.push(z&127|128);z=Math.floor(z/128)}bytes.push(z)}
const text=Buffer.from(JSON.stringify({...head,n:m,tris:done.length/3,fields:H,index:bytes.length})),size=Buffer.alloc(4);size.writeUInt32LE(text.length)
const packed=gzipSync(Buffer.concat([size,text,...parts,Buffer.from(bytes),Buffer.from(guides.buffer)]),{level:9})
const check=await readCat(packed.buffer.slice(packed.byteOffset,packed.byteOffset+packed.length))
for(const k in f){const w=f[k].length/n;for(let i=0;i<m;i+=97)for(let c=0;c<w;c++)if(check.f[k][i*w+c]!==f[k][order[i]*w+c])throw Error(k)}
if(!check.index.every((v,i)=>order[v]===done[i])||!check.guides.every((v,i)=>v===guides[i]))throw Error('index')
await mkdir('desktop/cat/model',{recursive:true});await writeFile(process.env.OUT||'desktop/cat/model/cat.bin',packed)
console.log('points',n,'to',m,'file',file.length,'to',packed.length)
