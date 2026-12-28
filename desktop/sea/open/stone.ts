// Granite boulders as the sea and the rain leave them in the Seychelles and on Sardinia: big soft bodies,
// flutes that run down the sides, hollows scooped out by salt, and splits with rounded edges.
// Each is a distance function, seen from its middle in every direction.
import {dice,noise} from './shape'
const {sin,cos,abs,sqrt,hypot,min,max,atan2}=Math
const join=(a:number,b:number,k:number)=>{const h=max(0,k-abs(a-b))/k;return min(a,b)-h*h*k*.25}   // soft union
const carve=(a:number,b:number,k:number)=>-join(-a,-b,k)                                               // soft cut
// half length, height, depth, roundness | flutes, how deep | hollows | splits | lean
type Kind={a:[number,number,number],r:number,flutes:number,deep:number,hollows:number,splits:number,lean:number,lump:number}
export const KINDS:Kind[]=[
 {a:[.64,1.04,.50],r:.50,flutes:7,deep:.170,hollows:0,splits:0,lean:.34,lump:.42}, // a sail that stands up
 {a:[1.10,.54,.68],r:.54,flutes:6,deep:.140,hollows:1,splits:0,lean:.20,lump:.42}, // a whale's back
 {a:[.94,.78,.74],r:.40,flutes:3,deep:.060,hollows:0,splits:2,lean:.14,lump:.20},  // split blocks
 {a:[.94,.74,.78],r:.60,flutes:3,deep:.080,hollows:4,splits:0,lean:.18,lump:.40},  // hollowed by salt
 {a:[.92,.90,.80],r:.74,flutes:7,deep:.150,hollows:0,splits:0,lean:.16,lump:.35},  // a fluted dome
 {a:[.96,.66,.76],r:.64,flutes:0,deep:0,hollows:0,splits:0,lean:.10,lump:.30}]     // a plain round one
// Triangles of a sphere cut finer and finer: position, how open it lies; normal, how sharp the edge is.
export function* boulder(kind:number,detail:number):Generator<void,{data:Float32Array,index:Uint16Array|Uint32Array}>{
 const K=KINDS[kind],r=dice(101+kind*17),seed=kind*7.3,v:number[]=[],id=new Map<number,number>(),q=(1+sqrt(5))/2
 const put=(x:number,y:number,z:number)=>{const l=hypot(x,y,z);v.push(x/l,y/l,z/l);return v.length/3-1}
 for(const p of [[-1,q,0],[1,q,0],[-1,-q,0],[1,-q,0],[0,-1,q],[0,1,q],[0,-1,-q],[0,1,-q],[q,0,-1],[q,0,1],[-q,0,-1],[-q,0,1]])put(p[0],p[1],p[2])
 let f=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1]
 const half=(a:number,b:number)=>{const k=a<b?a*131072+b:b*131072+a;let i=id.get(k);if(i===undefined)id.set(k,i=put(v[3*a]+v[3*b],v[3*a+1]+v[3*b+1],v[3*a+2]+v[3*b+2]));return i}
 for(let n=0;n<detail;n++){const g:number[]=[];for(let i=0;i<f.length;i+=3){const a=f[i],b=f[i+1],c=f[i+2],d=half(a,b),e=half(b,c),h=half(c,a);g.push(a,d,h,b,e,d,c,h,e,d,e,h)}f=g}
 const way=(low:number,high:number)=>{const a=r()*6.283,y=low+(high-low)*r(),c=sqrt(1-y*y);return [cos(a)*c,y,sin(a)*c]}
 const cuts=Array.from({length:8},()=>[...way(-.55,.6),.62+.20*r()])
 const scoops=Array.from({length:K.hollows},()=>{const w=way(-.35,.5),s=.34+.30*r();return [...w,s,.98+.10*r()]})
 const splits=Array.from({length:K.splits},(_,i)=>{const a=r()*6.283,y=i?.12:.93,c=sqrt(1-y*y);return [cos(a)*c,y,sin(a)*c,(r()-.5)*.3]})
 const wave=r()*6.283,lumpAt=way(-.1,.5),[A,B,C]=K.a
 function d(x:number,y:number,z:number){
   x-=K.lean*(y+.4);
   const bend=noise(x*1.1+seed,z*1.1+y*.8)-.5,bx=x+.16*bend,bz=z+.16*(noise(z*1.2+5+seed,x*1.1-y*.7)-.5)
   const X=abs(bx)-A+K.r,Y=abs(y)-B+K.r*.92,Z=abs(bz)-C+K.r;let o=hypot(max(X,0),max(Y,0),max(Z,0))+min(max(X,Y,Z),0)-K.r
   if(K.lump)o=join(o,hypot(x-lumpAt[0]*A*.75,y-lumpAt[1]*B*.75,z-lumpAt[2]*C*.75)-K.lump-.18,.42)
   for(const [a,b,c,e] of cuts)o=carve(o,x*a+y*b+z*c-e*hypot(a*A,b*B,c*C)*1.22,.30)
   if(K.flutes){
     // Sharp valleys, round ribs between them. They wander, start below the top and get deeper on the way down.
     const az=atan2(z/C,x/A),w=az*K.flutes*.5+wave+2.6*(noise(az*.9+seed+9,y*.8+3)-.5)+.7*(noise(x*1.7+z*1.3+seed,y*.9)-.5),q=sin(w),p=sin(w*1.71+1.1),s=1.1-sqrt(q*q+.012),t=1.1-sqrt(p*p+.03)
     const side=min(1,max(0,hypot(x/A,z/C)*1.9-.55)),size=min(1.25,max(0,2.6*noise(x*1.1+30+seed,z*1.1+y*.5)-.55)),start=min(1,max(0,(B*(.62+.5*noise(az*1.5+60,seed))-y)*2.2)),end=min(1,max(.35,(y+B*.95)*2))
     o+=K.deep*side*size*start*end*(s*s+.30*t*t)
   }
   for(const [a,b,c,s,e] of scoops)o=carve(o,s-hypot(x-a*A*(e+s*.35),(y-b*B)*1.2,z-c*C*(e+s*.35)),.22)
   for(const [a,b,c,e] of splits)o=carve(o,.024-abs(x*a+y*b+z*c-e+.10*(noise(x*1.5+seed,z*1.5+y)-.5)),.17)
   return o+.055*(noise(x*2.3+seed,z*2.3-y*1.6)-.5)+.020*(noise(x*5.7+y*3.1,z*5.7-y*2.7+seed)-.5)
 }
 const n=v.length/3,out=new Float32Array(n*8),e=.022
 for(let i=0;i<n;i++){
   const x=v[3*i],y=v[3*i+1],z=v[3*i+2];let t=1.75;for(let k=0;k<16;k++){const h=d(x*t,y*t,z*t);t-=h*.72;if(abs(h)<.0015)break}
   const X=x*t,Y=y*t,Z=z*t,o=d(X,Y,Z);let a=d(X+e,Y,Z)-o,b=d(X,Y+e,Z)-o,c=d(X,Y,Z+e)-o;const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l
   const open=.6*min(1,max(0,d(X+a*.10,Y+b*.10,Z+c*.10)/.10))+.4*min(1,max(0,d(X+a*.30,Y+b*.30,Z+c*.30)/.30)),edge=min(1,max(0,1+d(X-a*.12,Y-b*.12,Z-c*.12)/.12))
   out.set([X,Y,Z,open,a,b,c,edge],8*i);if(i%700===699)yield
 }
 return {data:out,index:n>65535?new Uint32Array(f):new Uint16Array(f)}
}
