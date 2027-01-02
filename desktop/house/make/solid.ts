// A small kit for building: flat slabs with soft edges, lofts, tubes and turned shapes, cut finely enough to hold soft light.
import * as T from 'three'
import {names} from '../skins'
export type V=[number,number,number]
export type Raw={p:number[];n:number[];u:number[];s:number[];i:number[]}
const empty=():Raw=>({p:[],n:[],u:[],s:[],i:[]})
export class Solid{
  parts={solid:empty(),glass:empty()}
  // zone: 0 inside, 1 by the pool, 7 outside
  constructor(public zone=0){}
  private out(skin:string){return /^(Glass|Water|Drinking glass|Frosted glass|Bottle)/.test(skin)?this.parts.glass:this.parts.solid}
  private tag(skin:string){const k=names.indexOf(skin);if(k<0)throw Error('No skin '+skin);return k*8+this.zone}
  grid(skin:string,nu:number,nv:number,at:(u:number,v:number)=>V,normal?:(u:number,v:number)=>V,flip=false,uv?:(u:number,v:number)=>[number,number]){
    const o=this.out(skin),s=this.tag(skin),base=o.p.length/3,a=new T.Vector3(),b=new T.Vector3(),e=1e-3
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,p=at(u,v);o.p.push(...p)
      if(normal)o.n.push(...normal(u,v))
      else{
        const q=at(Math.min(1,u+e),v),r=at(Math.max(0,u-e),v),c=at(u,Math.min(1,v+e)),d=at(u,Math.max(0,v-e))
        a.set(q[0]-r[0],q[1]-r[1],q[2]-r[2]);b.set(c[0]-d[0],c[1]-d[1],c[2]-d[2]);a.cross(b);if(a.lengthSq()<1e-16)a.set(0,1,0);a.normalize();if(flip)a.negate();o.n.push(a.x,a.y,a.z)
      }
      o.u.push(...(uv?uv(u,v):[u,v] as [number,number]));o.s.push(s)
    }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=base+j*(nu+1)+i,l=k+nu+1;if(flip)o.i.push(k,l,k+1,k+1,l,l+1);else o.i.push(k,k+1,l,k+1,l+1,l)}
  }
  tri(skin:string,pts:V[],n:V){const o=this.out(skin),s=this.tag(skin),b=o.p.length/3;for(const p of pts){o.p.push(...p);o.n.push(...n);o.u.push(0,0);o.s.push(s)}o.i.push(b,b+1,b+2)}
  // A box round x,y,z with edges r taken off; its faces are cut into cells no larger than `cell`.
  box(skin:string,x:number,y:number,z:number,w:number,h:number,d:number,{r=.008,cell=.34,turn=0,tilt=0,open=''}:{r?:number;cell?:number;turn?:number;tilt?:number;open?:string}={}){
    const m=new T.Matrix4().makeRotationY(turn).multiply(new T.Matrix4().makeRotationX(tilt)),c=new T.Vector3(),half=[w/2,h/2,d/2];r=Math.min(r,.42*Math.min(w,h,d))
    const put=(p:number[]):V=>{c.set(p[0],p[1],p[2]).applyMatrix4(m);return [c.x+x,c.y+y,c.z+z]},way=(p:number[]):V=>{c.set(p[0],p[1],p[2]).applyMatrix4(m).normalize();return [c.x,c.y,c.z]}
    for(let k=0;k<3;k++)for(const s of [-1,1]){
      if(open.includes((s>0?'+':'-')+'xyz'[k]))continue
      const a=(k+1)%3,b=(k+2)%3,A=half[a]-r,B=half[b]-r,nu=Math.max(1,Math.ceil(2*A/cell)),nv=Math.max(1,Math.ceil(2*B/cell)),n=[0,0,0];n[k]=s;const N=way(n)
      this.grid(skin,nu,nv,(u,v)=>{const p=[0,0,0];p[k]=s*half[k];p[a]=A*(2*u-1);p[b]=B*(2*v-1);return put(p)},()=>N,s<0,(u,v)=>[(2*u-1)*A*1,(2*v-1)*B*1])
    }
    // The edges, rounded in the light
    for(let k=0;k<3;k++){const a=(k+1)%3,b=(k+2)%3,L=half[k]-r,nu=Math.max(1,Math.ceil(2*L/cell))
      for(const s of [-1,1])for(const t of [-1,1]){
        if(open.includes((s>0?'+':'-')+'xyz'[a])||open.includes((t>0?'+':'-')+'xyz'[b]))continue
        const na=[0,0,0],nb=[0,0,0];na[a]=s;nb[b]=t;const NA=way(na),NB=way(nb)
        this.grid(skin,nu,1,(u,v)=>{const p=[0,0,0];p[k]=L*(2*u-1);p[a]=s*(half[a]-(v?r:0));p[b]=t*(half[b]-(v?0:r));return put(p)},(u,v)=>v?NB:NA,s*t<0)
      }}
    for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1]){if(open)break
      const q=[put([sx*half[0],sy*(half[1]-r),sz*(half[2]-r)]),put([sx*(half[0]-r),sy*half[1],sz*(half[2]-r)]),put([sx*(half[0]-r),sy*(half[1]-r),sz*half[2]])] as V[]
      if(sx*sy*sz<0)q.reverse();this.tri(skin,q,way([sx,sy,sz]))}
  }
  tube(skin:string,pts:V[],r:number|((t:number)=>number),{seg=10,closed=false,steps=0,cell=.3}:{seg?:number;closed?:boolean;steps?:number;cell?:number}={}){
    const line=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed,'centripetal'),n=steps||Math.max(2,Math.ceil(line.getLength()/cell)),f=line.computeFrenetFrames(n,closed),P=line.getSpacedPoints(n),v=new T.Vector3()
    const len=line.getLength(),R=(t:number)=>typeof r==='number'?r:r(t)
    const dir=(i:number,a:number)=>v.copy(f.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(f.binormals[i],Math.sin(a))
    this.grid(skin,seg,n,(u,w)=>{const i=Math.round(w*n),d=dir(i,-u*Math.PI*2),p=P[i],k=R(w);return [p.x+d.x*k,p.y+d.y*k,p.z+d.z*k]},(u,w)=>{const d=dir(Math.round(w*n),-u*Math.PI*2);return [d.x,d.y,d.z]},false,(u,w)=>[w*len,u*R(w)*6])
    if(!closed)for(const e of [0,1]){const i=e*n,p=P[i],t=f.tangents[i].clone().multiplyScalar(e?1:-1),k=R(e);for(let j=0;j<seg;j++){const a=dir(i,-j/seg*Math.PI*2).clone(),b=dir(i,-(j+1)/seg*Math.PI*2).clone(),q=[[p.x,p.y,p.z],[p.x+a.x*k,p.y+a.y*k,p.z+a.z*k],[p.x+b.x*k,p.y+b.y*k,p.z+b.z*k]] as V[];if(e)q.reverse();this.tri(skin,q,[t.x,t.y,t.z])}}
  }
  rod(skin:string,a:V,b:V,r:number,seg=10){this.tube(skin,[a,b],r,{seg,steps:Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/.6))})}
  // Turned on a lathe: pairs of radius and height
  turn(skin:string,x:number,y:number,z:number,profile:[number,number][],seg=28){
    const n=profile.length-1
    for(let j=0;j<n;j++){const [r0,y0]=profile[j],[r1,y1]=profile[j+1],dx=r1-r0,dy=y1-y0,l=Math.hypot(dx,dy)||1
      this.grid(skin,seg,1,(u,v)=>{const a=-u*Math.PI*2,r=v?r1:r0;return [x+r*Math.cos(a),y+(v?y1:y0),z+r*Math.sin(a)]},u=>{const a=-u*Math.PI*2;return [dy/l*Math.cos(a),-dx/l,dy/l*Math.sin(a)]})}
  }
  // Rings of points joined to a skin
  // in_: the side that counts looks to the middle, as in a bath.
  loft(skin:string,rings:((t:number)=>V)[],{seg=120,in_=false,cut=1}:{seg?:number;in_?:boolean;cut?:number}={}){
    const n=rings.length-1
    // Which way round do its faces look now? Ask one in the middle of the right hand side.
    const at=(u:number,v:number)=>{const k=Math.min(n-1,Math.floor(v*n)),f=v*n-k,a=rings[k](u*Math.PI*2),b=rings[k+1](u*Math.PI*2);return new T.Vector3(...[0,1,2].map(i=>a[i]+(b[i]-a[i])*f))}
    let sum=0;for(const [u,v] of [[.2,.1],[.3,.5],[.25,.9]]){const p=at(u,v),mid=at(u+.5,v).add(p).multiplyScalar(.5);if(n>1)mid.y=at(u,.5).y;const q=at(u+.001,v).sub(p).cross(at(u,v+.001).sub(p)).normalize();sum+=q.dot(p.clone().sub(mid).normalize())}
    const flip=sum<0!==in_
    this.grid(skin,seg,n*cut,(u,v)=>{const k=Math.min(n-1,Math.floor(v*n)),f=v*n-k,a=rings[k](u*Math.PI*2),b=rings[k+1](u*Math.PI*2);return [0,1,2].map(i=>a[i]+(b[i]-a[i])*f) as V},undefined,flip)
  }
}
