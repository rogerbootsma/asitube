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
import {garden,rim} from './plants'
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
  // In the station the hanging seats are clamped to a rail. Here only the chain below that clamp is used; the ceiling mounts are in house.ts.
  if(i===27)m.levels=m.levels.map(l=>{const keep:number[]=[];for(let t=0;t<l.length;t+=3){const v=[l[t],l[t+1],l[t+2]];if(v.some(a=>s.skin[a]==='Steel brushed')||v.every(a=>s.pos[a*3+2]>-.0565))continue;keep.push(...v)}return Uint32Array.from(keep)})
  for(const l of s.copies as any[])if(l[14]===0){const f=l.slice(0,12) as number[];m.copies.push({zone:0,m:new T.Matrix4().set(f[0],f[1],f[2],f[3],f[4],f[5],f[6],f[7],f[8],f[9],f[10],f[11],0,0,0,1)})}
  if(m.copies.length)models.push(m)
}
// ---- what stands on the bar and round it
const shapes=new Map<string,Model[]>(),use=(part:string,cell:number,levels:number[])=>{let l=shapes.get(part);if(!l){l=station.find(part).map(i=>as(station.take(i,levels),cell));if(!l.length)throw Error('No part '+part);shapes.set(part,l);models.push(...l)}return l}
const where=(p:Put)=>{const q=new T.Quaternion().setFromEuler(new T.Euler(p.tilt??0,p.turn??0,p.roll??0,'YXZ')),s=p.scale??1;return new T.Matrix4().compose(new T.Vector3(...p.at),q,typeof s==='number'?new T.Vector3(s,s,s):new T.Vector3(...s)).multiply(Z)}
for(const p of built.puts)for(const m of use(p.part,/Bottle|glass|Tumbler/.test(p.part)?.12:.055,/Bar stool/.test(p.part)?[1,2,3]:/Hanging glasses/.test(p.part)?[1]:[1,2]))m.copies.push({zone:0,m:where(p)})
// ---- the garden beside the glass, and behind the house
let seed=90210;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),some=(a:number,b:number)=>a+(b-a)*rnd()
const grown=new Map<string,Model[]>(Object.entries(garden).map(([k,l])=>[k,l.map(s=>{const m=as(s,k==='twig'||k==='fig'?9:.17,true);models.push(m);return m})]))
const edge=(z:number)=>{const t=Math.min(1,Math.abs(z-hull.z)/(hull.length-.16));return (hull.width-.16)*(1-t**hull.round)**(1/hull.round)}
// far: nobody comes close enough to see more of it; such a plant may be kept plain.
const plant=(kind:string,x:number,y:number,z:number,k:number,turn=rnd()*6.283,tilt=.10,zone=7)=>{const l=grown.get(kind)!,m=l[Math.floor(rnd()*l.length)];m.copies.push({zone,m:where({part:'',at:[x,y,z],turn,tilt:(rnd()-.5)*2*tilt,roll:(rnd()-.5)*2*tilt,scale:k})})}
{
  // A border as a gardener would plant it: tall ones in groups along the middle, lower ones round them, flowers in drifts, cushions along both rims.
  const tall:[number,number,number][]=[],low:[number,number,number][]=[],free=(x:number,z:number,r:number,placed=tall)=>{for(const [a,b,q] of placed)if((a-x)**2+(b-z)**2<(r+q)**2)return false;placed.push([x,z,r]);return true}
  const soil=(z:number)=>sheer(z)+.10
  const bed=(pick:()=>[number,number,number]|null,tries:number,kinds:[string,number,number,number][],chance:(x:number,z:number,k:string)=>number)=>{for(let n=0;n<tries;n++){const p=pick();if(!p)continue;const [x,y,z]=p,k=kinds[Math.floor(rnd()*kinds.length)];if(rnd()>chance(x,z,k[0])||!free(x,z,k[3],k[0]==='cushion'?low:tall))continue;plant(k[0],x,y,z,some(k[1],k[2]))}}
  const drift=(z:number,o:number)=>.5+.5*Math.sin(z*1.15+o)*Math.cos(z*.47+o*2.3)
  for(const side of [-1,1]){
    const in_=wall.x+.16,at=(from:number,to:number)=>():[number,number,number]|null=>{const z=some(wall.garden+.25,13.1),a=in_,b=edge(z)-.17;if(b-a<.2)return null;return [side*(a+(b-a)*some(from,to)),soil(z),z]}
    bed(at(.35,.65),260,[['paradise',.95,1.3,.42]],(_,z)=>drift(z,side)>.66?1:0)
    bed(at(.25,.80),900,[['monstera',.9,1.35,.30]],(_,z)=>drift(z,side+2)>.45?1:.12)
    bed(at(.10,.90),2200,[['fern',.9,1.35,.20],['fern',.7,1.0,.17],['grass',.85,1.25,.15]],(_,z,k)=>k==='fern'?drift(z,side+4):1-drift(z,side+4)*.8)
    bed(at(.05,.95),1800,[['rose',.9,1.25,.11],['white',.9,1.25,.11],['violet',.9,1.25,.11]],(_,z,k)=>{const d=Math.sin(z*.9+side*1.7)+.25*Math.sin(z*3.1);return k==='rose'?d>.45?.8:0:k==='white'?Math.abs(d)<.45?.7:0:d<-.45?.8:0})
    bed(at(0,1),5200,[['cushion',.95,1.35,.088]],()=>1)
  }
  const back=(from:number,to:number)=>():[number,number,number]|null=>{const x=some(-5.3,5.3),zb=hull.z+(hull.length-.2)*(1-Math.min(1,Math.abs(x)/(hull.width-.16))**hull.round)**(1/hull.round),a=wall.back+.25,b=zb-.14;if(b-a<.3)return null;return [x,sheer(13)+.09,a+(b-a)*some(from,to)]}
  bed(back(.3,.8),160,[['paradise',.95,1.25,.45]],()=>.6);bed(back(.1,.9),300,[['monstera',.9,1.3,.30],['fern',.9,1.3,.22]],()=>1);bed(back(.05,.95),300,[['grass',.9,1.2,.16],['white',.9,1.2,.13]],()=>1);bed(back(0,1),3000,[['cushion',.95,1.35,.095]],()=>1)
  // Vines all the way round, from the front of the garden along the stern to the other side. Each stands square to the edge and
  // follows its slope, so that it lies over the rim and hangs down outside it, never through it.
  const side=(t:number)=>{const p=ring(hull.width,hull.length,hull.z,hull.round,t),a=ring(hull.width,hull.length,hull.z,hull.round,t-.002),b=ring(hull.width,hull.length,hull.z,hull.round,t+.002),l=Math.hypot(b[0]-a[0],b[1]-a[1]);return {p,along:[(b[0]-a[0])/l,(b[1]-a[1])/l],out:[-(b[1]-a[1])/l,(b[0]-a[0])/l],rise:(sheer(b[1])-sheer(a[1]))/l}}
  let gone=0,last=side(-Math.PI).p
  for(let t=-Math.PI;t<Math.PI;t+=.0015){
    const q=side(t);gone-=Math.hypot(q.p[0]-last[0],q.p[1]-last[1]);last=q.p;if(gone>0||q.p[1]<wall.garden+.35)continue
    // In groups, with open stretches between them, and some much longer than others.
    const thick=.5+.5*Math.sin(t*9.1+1.3)*Math.cos(t*4.3);gone=some(.14,.34)+.45*(1-thick)*rnd();if(rnd()<.10+.35*(1-thick))continue
    const o=q.out[0]*q.p[0]+q.out[1]*(q.p[1]-hull.z)>0?1:-1,out=new T.Vector3(q.out[0]*o,0,q.out[1]*o),along=new T.Vector3(q.along[0],q.rise,q.along[1]),l=grown.get('trail')!,m=new T.Matrix4().makeBasis(o>0?along.negate():along,out,new T.Vector3(0,.55+.35*rnd()+.75*rnd()**3*thick,0))
    if(m.determinant()<0){const e=m.elements;for(const i of [0,1,2])e[i]*=-1}
    m.setPosition(q.p[0]-out.x*rim,sheer(q.p[1])+.104,q.p[1]-out.z*rim);l[Math.floor(rnd()*l.length)].copies.push({zone:7,m})
  }
  // Is every leaf outside? The hull at each height: how much narrower it is there than at its widest.
  {const shell=[[.10,.05],[.045,0],[-.34,0],[-.62,.12],[-.86,.42],[-1.3,1.1]],v=new T.Vector3();let inside=0,count=0
    for(const m of grown.get('trail')!)for(const c of m.copies)for(const i of new Set(m.levels[0])){v.fromArray(m.pos,i*3).applyMatrix4(c.m);const y=v.y-sheer(v.z);count++;if(y>.095)continue;let k=0;while(k<shell.length-2&&y<shell[k+1][0])k++;const f=(shell[k][0]-y)/(shell[k][0]-shell[k+1][0]),less=shell[k][1]+(shell[k+1][1]-shell[k][1])*Math.min(1,f);if((Math.abs(v.x)/(hull.width-less))**hull.round+(Math.abs(v.z-hull.z)/(hull.length-less))**hull.round<1)inside++}
    console.log('vines',(100*inside/count).toFixed(2)+'% of their points inside the hull')}
  console.log('garden',[...grown].map(([k,l])=>k+' '+l.reduce((s,m)=>s+m.copies.length,0)).join(', '))
}
// ---- trees in the big pots: two olive trees by the pool, two figs at the bar
{
  const stems:{p:number[];n:number[];u:number[];i:number[]}={p:[],n:[],u:[],i:[]}
  // Bark is never quite round, and a trunk widens where it meets the earth.
  const tube=(a:T.Vector3,b:T.Vector3,ra:number,rb:number,bend:T.Vector3,root=false)=>{const line=new T.QuadraticBezierCurve3(a,a.clone().lerp(b,.5).add(bend),b),seg=ra>.02?16:ra>.008?8:5,n=ra>.02?16:ra>.008?7:3,fr=line.computeFrenetFrames(n),base=stems.p.length/3;for(let j=0;j<=n;j++){const t=j/n,c=line.getPoint(t),r=(ra+(rb-ra)*t)*(root?1+1.1*Math.max(0,1-t*6)**2:1);for(let i=0;i<=seg;i++){const w=i/seg*6.2832,d=fr.normals[j].clone().multiplyScalar(Math.cos(w)).addScaledVector(fr.binormals[j],Math.sin(w)),k=ra>.02?r*(1+.13*Math.sin(w*3+t*5)+.07*Math.sin(w*5-t*9)):r;stems.p.push(c.x+d.x*k,c.y+d.y*k,c.z+d.z*k);stems.n.push(d.x,d.y,d.z);stems.u.push(i/seg,t);if(i<seg&&j<n){const q=base+j*(seg+1)+i;stems.i.push(q,q+1,q+seg+1,q+1,q+seg+2,q+seg+1)}}}return line}
  const up=new T.Vector3(0,1,0),twigs=grown.get('twig')!,leaves=grown.get('fig')!
  const set=(l:Model[],zone:number,p:T.Vector3,dir:T.Vector3,k:number,flat?:boolean)=>{
    // Twigs grow along their own z. A fig leaf lies along its x, with its face up.
    const m=new T.Matrix4();if(flat){const x=dir.clone().normalize(),y=up.clone().cross(x).normalize(),z=x.clone().cross(y);m.makeBasis(x.multiplyScalar(k),y.multiplyScalar(k),z.multiplyScalar(k))}else{const z=dir.clone().normalize(),x=new T.Vector3(rnd()-.5,rnd()-.5,rnd()-.5).cross(z).normalize(),y=z.clone().cross(x);m.makeBasis(x.multiplyScalar(k),y.multiplyScalar(k),z.multiplyScalar(k))}m.setPosition(p);l[Math.floor(rnd()*l.length)].copies.push({zone,m})}
  for(const q of built.pots){
    const size=q.r,root=new T.Vector3(q.at[0],q.at[1]+.43*size,q.at[2])
    if(q.at[2]<3){
      const grow=(a:T.Vector3,d:T.Vector3,len:number,r:number,level:number)=>{
        const b=a.clone().addScaledVector(d,len),line=tube(a,b,r,r*.66,new T.Vector3(rnd()-.5,(rnd()-.3)*.4,rnd()-.5).multiplyScalar(len*.34),!level)
        if(level>=2){const n=Math.max(2,Math.round(len/(level===3?.030:.055)));for(let i=0;i<n;i++){const t=(level===3?.05:.35)+(level===3?.95:.65)*(i+rnd())/n,p=line.getPoint(t),w=line.getTangent(t),o=new T.Vector3(rnd()-.5,rnd()-.35,rnd()-.5).cross(w).normalize();set(twigs,q.zone,p,o.multiplyScalar(.85).addScaledVector(w,.6).addScaledVector(up,.38),some(.72,1.12))}}
        if(level<3){const n=level===0?5:4;for(let i=0;i<n;i++){const w=i/n*6.283+rnd()*1.1,out=level===0?.70:.92,nd=d.clone().multiplyScalar(level===0?1:.72).add(new T.Vector3(Math.cos(w)*out,.22*rnd(),Math.sin(w)*out)).normalize();grow(line.getPoint(level?some(.50,1):some(.84,1)),nd,len*(level===0?.56:.62)*some(.8,1.2),r*.54,level+1)}}
      }
      grow(root,new T.Vector3(-Math.sign(q.at[0])*.10,1,.05).normalize(),.86*size,.050*size,0)
    }else{
      // Three stems of a fiddle-leaf fig, with large leaves all the way round.
      for(let s=0;s<3;s++){const w=s*2.1+rnd(),top=root.clone().add(new T.Vector3(Math.cos(w)*.20,[1.75,1.35,1.05][s]*size,Math.sin(w)*.20)),line=tube(root.clone().add(new T.Vector3(Math.cos(w)*.05,0,Math.sin(w)*.05)),top,.022*size,.011*size,new T.Vector3(rnd()-.5,0,rnd()-.5).multiplyScalar(.16));const n=[19,14,10][s];for(let i=0;i<n;i++){const t=.34+.66*(i+.5)/n,a=i*2.39996+s,p=line.getPoint(Math.min(1,t));set(leaves,q.zone,p,new T.Vector3(Math.cos(a),-.05+.55*t*t,Math.sin(a)),some(.85,1.22)*(t>.95?.8:1),true)}}
    }
    for(let i=0;i<9;i++){const w=i/9*6.28+rnd(),r=(i%3?.20:.13)*size;plant(i%3?'cushion':'fern',q.at[0]+Math.cos(w)*r,q.at[1]+.425*size,q.at[2]+Math.sin(w)*r,(i%3?.62:.5)*size,rnd()*6.28,.15,q.zone)}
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
    if(m.leaf)key=m.cell>1?'':[0,1,2].map(k=>Math.floor(p[k]/m.cell+.5)).join()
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
  if(m.glass)continue;const ix=m.levels[m.levels.length-1],thin=!!m.leaf
  for(const c of m.copies)for(let t=0;t<ix.length;t+=3){for(let k=0;k<3;k++){a.fromArray(m.pos,ix[t+k]*3).applyMatrix4(c.m);tris.push(a.x,a.y,a.z)}tris.push(m.skin[ix[t]])}
  void thin
}
// Water in the pool lets light through; the screen is black.
const mats=names.flatMap(k=>{const s=skinTable[k],kind=s[9],metal=s[3];let c=[s[0],s[1],s[2]].map(x=>Math.min(.85,x*(1-.3*metal))),g=[0,0,0]
  if(kind===pattern.oak)c=[.5,.37,.26];if(kind===pattern.leaf||kind===30)c=[.10,.17,.05]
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
  return {name:m.name,glass:m.glass?1:0,n:count,lo,size,us,tree:/^(Olive twig|Fig leaf)/.test(m.name)?1:0,pos:add(planes(Array.from(m.pos,(x,i)=>Math.round((x-lo[i%3])/size*65535)),3)),oct:add(planes(oct,2)),uv:add(planes(Array.from(m.uv,x=>Math.round((x-low)*us)),2)),mats:mats.map(i=>names[i]),skin:add(Uint8Array.from(m.skin,x=>mats.indexOf(x))),patch:add(order(m.patch!)),nc:m.patches!.length,base:m.glass?-1:m.base,levels:m.levels.map(l=>[...add(order(l)),l.length]),copies:add(planes(copies,12)),zones:add(Uint8Array.from(m.copies,c=>c.zone)),count:m.copies.length,leaf:m.leaf?1:0}
})
const S=(x:number)=>Math.max(0,Math.min(255,Math.round(Math.sqrt(Math.max(0,x))*255))),light=new Uint8Array(patches*6);for(let i=0;i<patches;i++){for(let k=0;k<3;k++)light[k*patches+i]=S(L[i*8+k]);for(let k=0;k<3;k++)light[(3+k)*patches+i]=Math.max(0,Math.min(255,Math.round(Math.cbrt(Math.max(0,L[i*8+3+k]/lampMax))*255)))}
for(let k=0;k<6;k++)for(let i=patches;i-->1;)light[k*patches+i]-=light[k*patches+i-1]
const head={parts,patches,lampMax,light:add(light),seats:seats.length},text=new TextEncoder().encode(JSON.stringify(head,(_,x)=>typeof x==='number'&&!Number.isInteger(x)?+x.toPrecision(8):x))
const size=new Uint8Array(4);new DataView(size.buffer).setUint32(0,text.length,true);const all=Buffer.concat([size,text,...chunks]),out=deflateRawSync(all,{level:9});writeFileSync(work+'/house.bin',out)
const tri=(l:number)=>models.reduce((s,m)=>s+m.levels[Math.min(l,m.levels.length-1)].length/3*m.copies.length,0)
console.log({models:models.length,copies:models.reduce((s,m)=>s+m.copies.length,0),patches,lampMax,occluders:tris.length/10,near:tri(0),middle:tri(1),far:tri(2),raw:all.length,packed:out.length})
console.log(parts.map(p=>[p.name,p.count,p.pos[1]+p.oct[1]+p.uv[1]+p.patch[1]+p.levels.reduce((s,l)=>s+l[1],0),p.nc*p.count].join(' ')).sort((a,b)=>Number(b.split(' ').at(-2))-Number(a.split(' ').at(-2))).slice(0,14).join('\n'))
