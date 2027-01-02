// Takes furniture, bottles and plants out of the packed Orbital Station: the same shapes, in the plainer levels.
import {readFileSync} from 'node:fs'
import {inflateRawSync} from 'node:zlib'
import {corners} from '../../station/prototypes/station/corners'
export type Shape={name:string;glass:boolean;pos:Float32Array;nor:Float32Array;uv:Float32Array;skin:string[];levels:Uint32Array[];copies:number[][];box:number[]}
type Span=[number,number]
export function openStation(folder:string){
  const both=Buffer.concat(['station-shape.bin','station-shape-2.bin'].map(f=>inflateRawSync(readFileSync(folder+f)))),size=both.readUInt32LE(0),head=JSON.parse(both.subarray(4,4+size).toString()),bytes=new Uint8Array(both.buffer,both.byteOffset+4+size,both.length-4-size)
  const cut=(r:Span)=>bytes.subarray(r[0],r[0]+r[1])
  const planes=(r:Span,n:number,w:number,f=1)=>{const b=cut(r),out=new Uint16Array(n*w);for(let k=0;k<w;k++){const l=2*k*n,h=l+n;let v=0;for(let i=0;i<n;i++){const z=b[l+i]|b[h+i]<<8;v+=z>>>1^-(z&1);out[i*w+k]=(v&65535)*f}}return out}
  const parts=head.parts as any[]
  // keep: which levels to take, finest first; 0 is the shape as it was modelled.
  function take(i:number,keep:number[]):Shape{
    const p=parts[i],all=corners(cut(p.ix),p.ix[2]),whole:number[]=[];let o=0;for(const l of p.cn){whole.push(o);for(const c of l)o+=c}whole.push(o)
    const P=planes(p.pos,p.n,3,p.f),N=planes(p.nor,p.n,2),U=planes(p.uv,p.n,2),S=cut(p.skin),map=new Map<number,number>(),from:number[]=[]
    const levels=keep.map(l=>{const k=Math.min(l,p.lv.length-1),t=all.subarray(whole[k],whole[k+1]);return Uint32Array.from(t,v=>{let n=map.get(v);if(n===undefined){map.set(v,n=from.length);from.push(v)}return n})})
    const pos=new Float32Array(from.length*3),nor=new Float32Array(from.length*3),uv=new Float32Array(from.length*2),skin:string[]=[],box=[9,9,9,-9,-9,-9]
    from.forEach((v,j)=>{
      for(let k=0;k<3;k++){const x=p.lo[k]+P[v*3+k]/65535*p.size;pos[j*3+k]=x;box[k]=Math.min(box[k],x);box[k+3]=Math.max(box[k+3],x)}
      let x=N[v*2]/2047*2-1,y=N[v*2+1]/2047*2-1;const z=1-Math.abs(x)-Math.abs(y);if(z<0){const a=(1-Math.abs(y))*(x>=0?1:-1),b=(1-Math.abs(x))*(y>=0?1:-1);x=a;y=b}const l=Math.hypot(x,y,z);nor.set([x/l,y/l,z/l],j*3)
      uv[j*2]=U[v*2]/p.us;uv[j*2+1]=U[v*2+1]/p.us;skin.push(head.mats[S[v]])
    })
    return {name:p.name,glass:p.kind==='glass',pos,nor,uv,skin,levels,copies:p.crowd?[]:p.inst,box}
  }
  const find=(name:string)=>parts.map((p,i)=>p.name===name||p.name.startsWith(name+' |')?i:-1).filter(i=>i>=0)
  const crowd=(i:number)=>{const p=parts[i];return new Float32Array(cut(p.m).slice().buffer)}
  return {parts,take,find,crowd,head}
}
