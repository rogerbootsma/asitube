import * as T from 'three'
// Lagrangian water probes, using the live vertex uniforms. A raft travels
// with its patch of water, including horizontal displacement under crests.
const {sin,cos,exp,log,floor,imul}=Math
function smooth(a:number,b:number,x:number){
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return t*t*(3-2*t)
}
const h=new Float64Array(4)
function seed(i:number,j:number){
 let a=imul(i&1023,1664525)+1013904223,b=imul(j&1023,1664525)+1013904223
 a+=imul(b,1664525);b+=imul(a,1664525)
 a^=a>>>16;b^=b>>>16
 a+=imul(b,1664525);b+=imul(a,1664525)
 a^=a>>>16;b^=b>>>16
 h[0]=(a&65535)/65535;h[1]=(b&65535)/65535;h[2]=(a>>>16)/65535;h[3]=(b>>>16)/65535
}
const group=new Float64Array(12)
function noise(x:number,z:number,index:number){
 const i=floor(x),j=floor(z),u=smooth(0,1,x-i),v=smooth(0,1,z-j)
 for(let n=0;n<4;n++)group[index+n]=0
 for(let q=0;q<4;q++){
   seed(i+(q&1),j+(q>>1))
   const weight=(q&1?u:1-u)*(q>>1?v:1-v)
   for(let n=0;n<4;n++)group[index+n]+=weight*h[n]
 }
}
type Uniforms=Record<string,T.IUniform>
function cell(u:Uniforms,x:number,z:number,i:number){
 const p=u.seaShape.value,c=u.cells.value,j=i*4,a=i?-.21:.12,d=u.wind.value
 const dx=cos(a)*d.x-sin(a)*d.y,dz=cos(a)*d.y+sin(a)*d.x
 const k=u.sharp.value*p[50+i]
 let s=(dx*x+dz*z)/c[j]-c[j+2],v=(dx*z-dz*x)/((i?1.5:1.7)*p[48+i]*c[j])
 const t=(s*349+v*578)*.00613592315+c[j+3],b=(-s*517+v*230)*.00613592315-c[j+3]
 s+=sin(t)*p[0]*.107;v+=sin(b)*p[0]*.057
 let sum=0
 for(let m=floor(s)-1;m<=floor(s)+1;m++)for(let n=floor(v)-1;n<=floor(v)+1;n++){
   seed(m+137*i,n+137*i)
   const phase=c[j+3]+6.283185*h[2]
   const rx=m+.5+.64*(h[0]-.5)+.095*cos(phase)-s,rz=n+.5+.64*(h[1]-.5)+.095*sin(phase)-v
   sum+=exp(-k*(rx*rx+rz*rz))
 }
 const y=-log(sum)/k-(.151-.65/k)
 return c[j+1]*p[2+i]*(y+p[1]*p[54+i]*(y*y-.013))*(i?p[16]:1)
}
export function sample(u:Uniforms,x0:number,z0:number,out:T.Vector3){
 const L=u.peakLength.value,kp=u.peakK.value,M=.6+.03*L
 const a=x0/(14+L),b=z0/(14+L)
 const x=x0+M*(sin(.86*a+.64*b)+sin(-1.33*a+.69*b+1.74))
 const z=z0+M*(sin(-.68*a+.98*b)+sin(.79*a+1.31*b+1.74))
 const l=Math.max(30,2.2*L),gx=x/l+u.gustShift.value.x,gz=z/l+u.gustShift.value.y
 noise(gx,gz,0);noise(2*gx+3.4,2*gz+3.4,4)
 const gust=.46+1.08*(.68*group[1]+.32*group[7])
 const g=u.groups.value,w=u.wave.value,m=u.motion.value
 for(let i=0;i<12;i+=4){
   noise(x*g[i]+g[i+1]+i*4.365,z*g[i]+g[i+2]+i*4.365,i)
   for(let j=i;j<i+4;j++)group[j]=.08+1.75*smooth(.22,.78,group[j])
 }
 let y=cell(u,x,z,0)+cell(u,x,z,1),X=x0,Z=z0
 for(let i=0;i<w.length;i+=4){
   const k=w[i+2]
   if(k>=2.513274)continue
   const dx=w[i],dz=w[i+1]
   const t=k*(dx*x+dz*z)+m[i]+m[i+1]*sin(.11*k*(dx*z-dz*x)+i*.59975)
   const A=w[i+3]*group[(k<2.5*kp?0:k<18*kp?4:8)+((i>>2)&3)]*(1+(gust-1)*m[i+3])
   const sn=sin(t),cn=cos(t),c=.5+.5*sn
   const lip=1.8*c*c+.34*c**6-.7516992-.24*c*cn*cn*cn
   y+=A*(sn+(lip-sn)*u.blend.value.x*smooth(.35,1.8,k/kp))
   X+=dx*u.Q.value*A*cn;Z+=dz*u.Q.value*A*cn
 }
 return out.set(X,y,Z)
}
export class Raft{
 pos=new T.Vector3()
 normal=new T.Vector3(0,1,0)
 private points=Array.from({length:5},()=>new T.Vector3())
 private q=new T.Quaternion()
 private axis=new T.Vector3(0,1,0)
 error=0
 step(u:Uniforms,root:T.Group,x:number,z:number,heading:number,t:number,dt:number){
   const [c,l,r,n,s]=this.points
   sample(u,x,z,c)
   sample(u,x-.62,z,l);sample(u,x+.62,z,r)
   sample(u,x,z-.62,n);sample(u,x,z+.62,s)
   const height=.4*c.y+.15*(l.y+r.y+n.y+s.y)
   c.y=Math.max(height,c.y-.075)
   const tilt=s.sub(n).cross(r.sub(l)).normalize()
   if(tilt.y<.72)tilt.y=.72
   tilt.normalize()
   this.normal.lerp(tilt,dt>0?1-exp(-8*dt):1).normalize()
   this.pos.lerp(c,dt>0?1-exp(-22*dt):1)
   this.pos.y=T.MathUtils.clamp(this.pos.y,c.y-.064,c.y+.064)
   this.error=this.pos.y-height
   root.position.copy(this.pos)
   root.quaternion.setFromUnitVectors(this.axis,this.normal).multiply(this.q.setFromAxisAngle(this.axis,heading+.06*sin(t*.71+x)))
 }
}
