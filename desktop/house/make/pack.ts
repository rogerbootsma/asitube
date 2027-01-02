// Builds the flying house and packs it into one file, house.bin:
//   npx esbuild desktop/house/make/pack.ts --bundle --platform=node --format=esm --outfile=pack.mjs
//   node pack.mjs <folder with the packed station> <folder to work in> [paths for each patch]
// It needs the compiled baker (bake.cpp) in the folder to work in.
import {readFileSync,writeFileSync} from 'node:fs'
import {deflateRawSync} from 'node:zlib'
import {spawnSync} from 'node:child_process'
import * as T from 'three'
import {house,type Put} from './house'
import {openStation,type Shape} from './station'
import {names,skinTable,pattern} from '../skins'
import {hull,ring,sheer,wall,seats} from '../plan'
const [,,from,work,paths='100']=process.argv
const station=openStation(from),built=house()
// zone as the shader knows it: 0 inside, 1 terrace, 7 outside
type Copy={m:T.Matrix4;zone:number}
type Model={name:string;glass:boolean;pos:Float32Array;nor:Float32Array;uv:Float32Array;skin:Uint8Array;levels:Uint32Array[];copies:Copy[];cell:number;leaf?:boolean;patch?:Uint32Array;patches?:number[];base?:number;cut?:boolean}
const models:Model[]=[],id=(n:string)=>{const i=names.indexOf(n);if(i<0)throw Error('No skin '+n);return i}
// ---- the house itself, in blocks of about four metres
for(const kind of ['solid','glass'] as const){
  const r=built.solid.parts[kind],cells=new Map<string,number[]>()
  for(let t=0;t<r.i.length;t+=3){const [a,b,c]=[r.i[t],r.i[t+1],r.i[t+2]],x=(r.p[a*3]+r.p[b*3]+r.p[c*3])/3,y=(r.p[a*3+1]+r.p[b*3+1]+r.p[c*3+1])/3,z=(r.p[a*3+2]+r.p[b*3+2]+r.p[c*3+2])/3,zone=r.s[a]&7;const k=zone+'/'+(zone===7&&y<2?'u':y>4?'t':'m')+Math.floor((z+10)/4.6)+(y>4?'':x<0?'l':'r');let l=cells.get(k);if(!l)cells.set(k,l=[]);l.push(a,b,c)}
  for(const [k,l] of cells){
    const map=new Map<number,number>(),f:number[]=[],ix=Uint32Array.from(l,v=>{let n=map.get(v);if(n===undefined){map.set(v,n=f.length);f.push(v)}return n})
    const pick=(a:number[],w:number)=>Float32Array.from(f.flatMap(v=>a.slice(v*w,v*w+w)))
    models.push({name:'house '+k,glass:kind==='glass',pos:pick(r.p,3),nor:pick(r.n,3),uv:pick(r.u,2),skin:Uint8Array.from(f,v=>r.s[v]>>3),levels:[ix],copies:[{m:new T.Matrix4(),zone:Number(k[0])}],cell:0,cut:true})
  }
}
// ---- furniture of the station, where it stands there
const Z=new T.Matrix4().set(1,0,0,0, 0,0,1,0, 0,-1,0,0, 0,0,0,1)   // Blender's up is z
const as=(s:Shape,cell:number,leaf=false):Model=>({name:s.name,glass:s.glass,pos:s.pos,nor:s.nor,uv:s.uv,skin:Uint8Array.from(s.skin,id),levels:s.levels,copies:[],cell,leaf})
for(let i=12;i<=30;i++){
  const s=station.take(i,i===28||i===29||i===30?[2,3]:[1,2,3].slice(0,i===14||i===15?2:3)),m=as(s,.055)
  for(const l of s.copies as any[])if(l[14]===0){const f=l.slice(0,12) as number[];m.copies.push({zone:0,m:new T.Matrix4().set(f[0],f[1],f[2],f[3],f[4],f[5],f[6],f[7],f[8],f[9],f[10],f[11],0,0,0,1)})}
  if(m.copies.length)models.push(m)
}
// ---- what stands on the bar and round it
const shapes=new Map<string,Model[]>(),use=(part:string,cell:number,levels:number[])=>{let l=shapes.get(part);if(!l){l=station.find(part).map(i=>as(station.take(i,levels),cell));if(!l.length)throw Error('No part '+part);shapes.set(part,l);models.push(...l)}return l}
const where=(p:Put)=>{const q=new T.Quaternion().setFromEuler(new T.Euler(p.tilt??0,p.turn??0,p.roll??0,'YXZ')),s=p.scale??1;return new T.Matrix4().compose(new T.Vector3(...p.at),q,typeof s==='number'?new T.Vector3(s,s,s):new T.Vector3(...s)).multiply(Z)}
for(const p of built.puts)for(const m of use(p.part,/Bottle|glass|Tumbler/.test(p.part)?.12:.055,/Bar stool/.test(p.part)?[1,2,3]:/Hanging glasses/.test(p.part)?[1]:[1,2]))m.copies.push({zone:0,m:where(p)})
// ---- the garden beside the glass, and behind the house
let seed=90210;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const plant=(part:string,x:number,y:number,z:number,k:number,tilt=.12,zone=7)=>{for(const m of use(part,.30,[1,2,3])){m.leaf=true;m.copies.push({zone,m:where({part,at:[x,y,z],turn:rnd()*6.283,tilt:(rnd()-.5)*2*tilt,roll:(rnd()-.5)*2*tilt,scale:k})})}}
const edge=(z:number)=>{const t=Math.min(1,Math.abs(z-hull.z)/(hull.length-.16));return (hull.width-.16)*(1-t**hull.round)**(1/hull.round)}
{
  const kinds:[string,number,number][]=[['Fern 0',1.5,2.5],['Fern 1',1.5,2.6],['Fern 2',1.5,2.5],['Broad 0',.9,1.6],['Broad 1',.9,1.6],['Pothos 0',1,1.7],['Pothos 2',1,1.7],['Blossom 0',1.2,2.1],['Blossom 1',1.2,2.1],['Grass 0',1.1,1.9],['Grass 1',1.1,1.9],['Grass 2',1.1,1.9]]
  const placed:[number,number][]=[]
  for(const side of [-1,1])for(let n=0;n<5200;n++){
    const z=wall.garden+.35+(13.0-wall.garden)*rnd(),a=wall.x+.24,b=edge(z)-.24;if(b<a)continue;const x=a+(b-a)*rnd(),near=.215;if(placed.some(([p,q])=>Math.hypot(p-side*x,q-z)<near))continue;placed.push([side*x,z])
    // Groups of the same kind, like a planted border.
    const g=Math.sin(z*1.3+side*2)+.6*Math.sin(z*2.9+x*3)+.5*rnd(),k=kinds[Math.min(kinds.length-1,Math.max(0,Math.floor((g+1.6)/3.7*kinds.length)))],high=k[1]+(k[2]-k[1])*rnd()
    plant(k[0],side*x,sheer(z)+.10,z,high*(x>b-.3?.8:1))
    if(x>b-.25&&rnd()<.42)for(const part of ['Vine '+(1+Math.floor(rnd()*3))])for(const m of use(part,.30,[1,2,3])){m.leaf=true;m.copies.push({zone:7,m:where({part,at:[side*(edge(z)+.02),sheer(z)+.14,z],turn:Math.atan2(side,0)+(rnd()-.5),scale:.9+.9*rnd()})})}
  }
  for(let n=0;n<700;n++){const x=(rnd()*2-1)*5.3,zb=hull.z+(hull.length-.2)*(1-Math.min(1,Math.abs(x)/(hull.width-.16))**hull.round)**(1/hull.round),z=wall.back+.35+(zb-wall.back-.5)*rnd();if(zb<wall.back+.6||placed.some(([p,q])=>Math.hypot(p-x,q-z)<.24))continue;placed.push([x,z]);const k=kinds[Math.floor(rnd()*kinds.length)];plant(k[0],x,sheer(13)+.1,z,k[1]+(k[2]-k[1])*rnd())}
}
// ---- trees in the big pots: a few stems that fork, and olive leaves along every twig
{
  const bark=built.solid,leaf=use('Olive leaf',9,[1])[0];leaf.leaf=true
  void bark
  const stems:{p:number[];n:number[];u:number[];i:number[]}={p:[],n:[],u:[],i:[]}
  const tube=(a:T.Vector3,b:T.Vector3,ra:number,rb:number,bend:T.Vector3)=>{const line=new T.QuadraticBezierCurve3(a,a.clone().lerp(b,.5).add(bend),b),seg=ra>.02?9:5,n=ra>.02?7:4,fr=line.computeFrenetFrames(n),base=stems.p.length/3;for(let j=0;j<=n;j++){const c=line.getPoint(j/n),r=ra+(rb-ra)*j/n;for(let i=0;i<=seg;i++){const w=i/seg*6.2832,d=fr.normals[j].clone().multiplyScalar(Math.cos(w)).addScaledVector(fr.binormals[j],Math.sin(w));stems.p.push(c.x+d.x*r,c.y+d.y*r,c.z+d.z*r);stems.n.push(d.x,d.y,d.z);stems.u.push(i/seg,j/n);if(i<seg&&j<n){const k=base+j*(seg+1)+i;stems.i.push(k,k+1,k+seg+1,k+1,k+seg+2,k+seg+1)}}}return line}
  const up=new T.Vector3(0,1,0)
  for(const q of built.pots){
    const size=q.r,root=new T.Vector3(q.at[0],q.at[1]+.44,q.at[2]),inward=new T.Vector3(-Math.sign(q.at[0])*.12,0,0)
    function grow(a:T.Vector3,d:T.Vector3,len:number,r:number,level:number){
      const b=a.clone().addScaledVector(d,len),line=tube(a,b,r,r*.68,new T.Vector3(rnd()-.5,rnd()*.3,rnd()-.5).multiplyScalar(len*.28))
      if(level>=2){const n=Math.round(len/(.0098*(level===3?1:1.6)));for(let i=0;i<n;i++){const t=.12+.88*(i+rnd())/n,p=line.getPoint(t),w=line.getTangent(t),o=new T.Vector3(rnd()-.5,rnd()-.3,rnd()-.5).cross(w).normalize(),dir=o.addScaledVector(w,.55).addScaledVector(up,.12).normalize(),m=new T.Matrix4(),face=new T.Vector3(rnd()-.5,1,rnd()-.5).cross(dir).normalize(),third=dir.clone().cross(face).normalize(),k=(1.55+.95*rnd())*size*1.1
        m.makeBasis(face.multiplyScalar(k),third.multiplyScalar(k),dir.multiplyScalar(k));m.setPosition(p);leaf.copies.push({zone:q.zone,m})}}
      if(level<3){const n=level===0?4:level===1?4:4;for(let i=0;i<n;i++){const w=i/n*6.283+rnd()*1.2,out=level===0?.75:.95,nd=d.clone().multiplyScalar(level===0?1:.75).add(new T.Vector3(Math.cos(w)*out,.28*rnd(),Math.sin(w)*out)).normalize();grow(b.clone().lerp(a,level?rnd()*.45:rnd()*.12),nd,len*(level===0?.62:.60)*(.8+.4*rnd()),r*.56,level+1)}}
    }
    grow(root,new T.Vector3(.05,1,.03).add(inward).normalize(),.92*size,.045*size,0)
    // Under the tree, something green in the pot
    for(let i=0;i<5;i++){const w=i/5*6.28+rnd();plant(i%2?'Pothos 2':'Fern 1',q.at[0]+Math.cos(w)*.24*size,q.at[1]+.42*size+.02,q.at[2]+Math.sin(w)*.24*size,(.9+.4*rnd())*size,.3,q.zone)}
  }
  models.push({name:'stems',glass:false,pos:Float32Array.from(stems.p),nor:Float32Array.from(stems.n),uv:Float32Array.from(stems.u),skin:new Uint8Array(stems.p.length/3).fill(id('Bark')),levels:[Uint32Array.from(stems.i)],copies:[{m:new T.Matrix4(),zone:0}],cell:.10})
}
for(let i=models.length;i--;)if(!models[i].copies.length)models.splice(i,1)
// ---- patches of soft light: vertices that lie close together and look the same way share one
let patches=0;const P:number[]=[],v=new T.Vector3(),n=new T.Vector3(),N=new T.Matrix3()
for(const m of models){
  const count=m.pos.length/3,map=new Map<string,number>(),own=new Uint32Array(count),group:number[][]=[]
  for(let i=0;i<count;i++){
    const p=m.pos.subarray(i*3,i*3+3),q=m.nor.subarray(i*3,i*3+3);let key:string
    if(m.leaf)key=m.name==='Olive leaf'?'':[0,1,2].map(k=>Math.floor(p[k]/m.cell+.5)).join()
    else if(!m.cell)key=[...p,...q].map(x=>x.toFixed(3)).join()
    else{const a=[...q].map(Math.abs),k=a[0]>a[1]&&a[0]>a[2]?0:a[1]>a[2]?1:2;key=[0,1,2].map(j=>Math.floor(p[j]/m.cell+.5)).join()+'/'+(k*2+(q[k]>0?1:0))}
    let g=map.get(key);if(g===undefined){map.set(key,g=group.length);group.push([])}group[g].push(i);own[i]=g
  }
  m.patch=own;m.patches=group.map(l=>{let x=0,y=0,z=0;for(const i of l){x+=m.pos[i*3];y+=m.pos[i*3+1];z+=m.pos[i*3+2]}x/=l.length;y/=l.length;z/=l.length;let b=l[0],d=9;for(const i of l){const e=Math.hypot(m.pos[i*3]-x,m.pos[i*3+1]-y,m.pos[i*3+2]-z);if(e<d){d=e;b=i}}return b})
  m.base=patches;patches+=m.glass?0:m.patches.length*m.copies.length
  if(!m.glass)for(const c of m.copies){N.getNormalMatrix(c.m);for(const i of m.patches){v.fromArray(m.pos,i*3).applyMatrix4(c.m);n.fromArray(m.nor,i*3).applyMatrix3(N).normalize();
    // Leaves are lit from above and from the side they turn to.
    if(m.leaf){n.multiplyScalar(n.y<0?-1:1);n.y+=.6;n.normalize();v.addScaledVector(n,.02)}P.push(v.x,v.y,v.z,n.x,n.y,n.z)}}
}
// ---- what the light meets
const tris:number[]=[],a=new T.Vector3()
for(const m of models){
  if(m.glass)continue;const ix=m.levels[m.levels.length-1],thin=m.name==='Olive leaf'
  for(const c of m.copies)for(let t=0;t<ix.length;t+=3){for(let k=0;k<3;k++){a.fromArray(m.pos,ix[t+k]*3).applyMatrix4(c.m);tris.push(a.x,a.y,a.z)}tris.push(m.skin[ix[t]])}
  void thin
}
// Water in the pool lets light through; the screen is black.
const mats=names.flatMap(k=>{const s=skinTable[k],kind=s[9],metal=s[3];let c=[s[0],s[1],s[2]].map(x=>Math.min(.85,x*(1-.3*metal))),g=[0,0,0]
  if(kind===pattern.oak)c=[.5,.37,.26];if(kind===pattern.leaf)c=[.10,.16,.05]
  if(k==='Light warm'||k==='Light position')g=[1,.60,.27].map(x=>x*3);else if(k==='Lamp opal')g=[1,.66,.38].map(x=>x*6);else if(k==='Light cool')g=[.5,.8,1].map(x=>x*1.5);else if(k==='Light lift')g=[.4,.75,1].map(x=>x*.7);else if(k==='Backlight')g=[.92,.36,.09].map(x=>x*.9);else if(kind===pattern.glow)g=[1,.54,.22]
  if(g[0])c=[.6,.6,.6];return [...c,...g]})
if(!process.argv.includes('--again')){
  const f=new Float32Array(tris),h=new Int32Array([tris.length/10,names.length,patches]);writeFileSync(work+'/in.bin',Buffer.concat([Buffer.from(h.buffer),Buffer.from(new Float32Array(mats).buffer),Buffer.from(f.buffer),Buffer.from(new Float32Array(P).buffer)]))
  const r=spawnSync(work+'/bake',[work+'/in.bin',work+'/out.bin',paths],{stdio:'inherit'});if(r.status)throw Error('The baker failed')
}
const L=(b=>new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)))(readFileSync(work+'/out.bin'))
if(L.length!==patches*8)throw Error('The light belongs to another house')
// Patches under or inside something take the light of their neighbours.
for(const m of models)if(!m.glass&&!m.leaf)for(let c=0;c<m.copies.length;c++){
  const k=m.patches!.length,base=m.base!+c*k,bad=(i:number)=>L[(base+i)*8+6]>.30;let some=false;for(let i=0;i<k;i++)if(bad(i)){some=true;break}if(!some)continue
  const near:Set<number>[]=Array.from({length:k},()=>new Set()),ix=m.levels[0];for(let t=0;t<ix.length;t+=3)for(let j=0;j<3;j++){const p=m.patch![ix[t+j]],q=m.patch![ix[t+(j+1)%3]];if(p!==q){near[p].add(q);near[q].add(p)}}
  for(let round=0;round<4;round++){const fix:[number,number[]][]=[];for(let i=0;i<k;i++)if(bad(i)){const l=[...near[i]].filter(j=>!bad(j));if(l.length)fix.push([i,Array.from({length:7},(_,q)=>q===6?0:l.reduce((s,j)=>s+L[(base+j)*8+q],0)/l.length)])}for(const [i,x] of fix)L.set(x,(base+i)*8)}
}
// The house is cut into blocks. Where two blocks meet, both get the same light.
const join=()=>{
  const meet=new Map<string,number[]>()
  for(const m of models)if(m.cut&&!m.glass)m.patches!.forEach((v,i)=>{const k=[0,1,2].map(j=>Math.round(m.pos[v*3+j]*500)+'/'+Math.round(m.nor[v*3+j]*12)).join();let l=meet.get(k);if(!l)meet.set(k,l=[]);l.push(m.base!+i)})
  for(const l of meet.values())if(l.length>1){const good=l.filter(i=>L[i*8+6]<=.30),from=good.length?good:l,mean=Array.from({length:7},(_,q)=>from.reduce((s,i)=>s+L[i*8+q],0)/from.length);for(const i of l)L.set(mean,i*8)}
}
join()
// A little smoothing between patches that look the same way takes out the last grain.
for(const m of models)if(!m.glass&&!m.leaf){const k=m.patches!.length,near:Set<number>[]=Array.from({length:k},()=>new Set()),ix=m.levels[0];for(let t=0;t<ix.length;t+=3)for(let j=0;j<3;j++){const p=m.patch![ix[t+j]],q=m.patch![ix[t+(j+1)%3]];if(p!==q){near[p].add(q);near[q].add(p)}}
  for(let c=0;c<m.copies.length;c++){const base=m.base!+c*k,old=L.slice(base*8,(base+k)*8);for(let i=0;i<k;i++){const a=m.patches![i]*3,l=m.cut?[...near[i]].filter(j=>{const b=m.patches![j]*3;return m.nor[a]*m.nor[b]+m.nor[a+1]*m.nor[b+1]+m.nor[a+2]*m.nor[b+2]>.95}):[...near[i]];if(l.length)for(let q=0;q<6;q++)L[(base+i)*8+q]=old[i*8+q]*.5+.5*l.reduce((s,j)=>s+old[j*8+q],0)/l.length}}}
join()
let lampMax=0;{const all:number[]=[];for(let i=0;i<patches;i+=7)all.push(Math.max(L[i*8+3],L[i*8+4],L[i*8+5]));all.sort((x,y)=>x-y);lampMax=all[Math.floor(all.length*.995)]*1.15}
// ---- packing ----------------------------------------------------------------
const chunks:Uint8Array[]=[];let at=0;const add=(b:Uint8Array)=>{const r=[at,b.length];chunks.push(b);at+=b.length;return r}
const planes=(a:ArrayLike<number>,w:number,bytes=2)=>{const n=a.length/w,out=new Uint8Array(a.length*bytes);for(let k=0;k<w;k++){let last=0;for(let i=0;i<n;i++){const d=(a[i*w+k]-last)<<(bytes===2?16:24)>>(bytes===2?16:24);last=a[i*w+k];const z=d<<1^d>>31;for(let b=0;b<bytes;b++)out[(k*bytes+b)*n+i]=z>>>8*b}}return out}
const order=(a:ArrayLike<number>)=>{const n=a.length,out=new Uint8Array(n*3);let last=0;for(let i=0;i<n;i++){const d=a[i]-last;last=a[i];const z=(d<<1^d>>31)>>>0;out[i]=z;out[n+i]=z>>>8;out[2*n+i]=z>>>16}return out}
const parts=models.map(m=>{
  const lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9];for(let i=0;i<m.pos.length;i++){lo[i%3]=Math.min(lo[i%3],m.pos[i]);hi[i%3]=Math.max(hi[i%3],m.pos[i])}
  const size=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])*1.0001,count=m.pos.length/3
  const oct:number[]=[];for(let i=0;i<count;i++){let [x,y,z]=m.nor.subarray(i*3,i*3+3);const s=Math.abs(x)+Math.abs(y)+Math.abs(z);x/=s;y/=s;if(z<0){const a=(1-Math.abs(y))*(x>=0?1:-1),b=(1-Math.abs(x))*(y>=0?1:-1);x=a;y=b}oct.push(Math.round((x*.5+.5)*2047),Math.round((y*.5+.5)*2047))}
  // Grain along tubes and brushed metal needs these; most surfaces lay their pattern by place. Only the remainder counts, so it stays small.
  let top=.001,low=0;for(const x of m.uv){top=Math.max(top,x);low=Math.min(low,x)}const us=Math.min(1024,65000/(top-low))
  const mats=[...new Set(m.skin)],copies:number[]=[];for(const c of m.copies){const e=c.m.elements;copies.push(...[e[0],e[4],e[8],e[12],e[1],e[5],e[9],e[13],e[2],e[6],e[10],e[14]].map((x,i)=>Math.round(x*(i%4===3?2000:8192))))}
  return {name:m.name,glass:m.glass?1:0,n:count,lo,size,us,pos:add(planes(Array.from(m.pos,(x,i)=>Math.round((x-lo[i%3])/size*65535)),3)),oct:add(planes(oct,2)),uv:add(planes(Array.from(m.uv,x=>Math.round((x-low)*us)),2)),mats:mats.map(i=>names[i]),skin:add(Uint8Array.from(m.skin,x=>mats.indexOf(x))),patch:add(order(m.patch!)),nc:m.patches!.length,base:m.glass?-1:m.base,levels:m.levels.map(l=>[...add(order(l)),l.length]),copies:add(planes(copies,12)),zones:add(Uint8Array.from(m.copies,c=>c.zone)),count:m.copies.length,leaf:m.leaf?1:0}
})
const S=(x:number)=>Math.max(0,Math.min(255,Math.round(Math.sqrt(Math.max(0,x))*255))),light=new Uint8Array(patches*6);for(let i=0;i<patches;i++){for(let k=0;k<3;k++)light[k*patches+i]=S(L[i*8+k]);for(let k=0;k<3;k++)light[(3+k)*patches+i]=Math.max(0,Math.min(255,Math.round(Math.cbrt(Math.max(0,L[i*8+3+k]/lampMax))*255)))}
for(let k=0;k<6;k++)for(let i=patches;i-->1;)light[k*patches+i]-=light[k*patches+i-1]
const head={parts,patches,lampMax,light:add(light),seats:seats.length},text=new TextEncoder().encode(JSON.stringify(head,(_,x)=>typeof x==='number'&&!Number.isInteger(x)?+x.toPrecision(8):x))
const size=new Uint8Array(4);new DataView(size.buffer).setUint32(0,text.length,true);const all=Buffer.concat([size,text,...chunks]),out=deflateRawSync(all,{level:9});writeFileSync(work+'/house.bin',out)
const tri=(l:number)=>models.reduce((s,m)=>s+m.levels[Math.min(l,m.levels.length-1)].length/3*m.copies.length,0)
console.log({models:models.length,copies:models.reduce((s,m)=>s+m.copies.length,0),patches,lampMax,occluders:tris.length/10,near:tri(0),middle:tri(1),far:tri(2),raw:all.length,packed:out.length})
console.log(parts.map(p=>[p.name,p.count,p.pos[1]+p.oct[1]+p.uv[1]+p.patch[1]+p.levels.reduce((s,l)=>s+l[1],0),p.nc*p.count].join(' ')).sort((a,b)=>Number(b.split(' ').at(-2))-Number(a.split(' ').at(-2))).slice(0,14).join('\n'))
