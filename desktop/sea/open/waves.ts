// The open sea. Three tiles of simulated waves (250, 41 and 5.3 m) hold every
// wave from ocean swell to ripples of a few centimetres. The graphics card sums
// them with an FFT. The long ones are summed again on the processor for the
// floats, from the same numbers, so a float always sits on the wave you see.
import type {Graphics,Fourier,Tex} from './gl'
import {cover} from './gl'
import {spume} from './foam'
export type Sea={wind:number,direction:number,fetch:number,height:number,swell:number,swellFrom:number,swellLength:number,chop:number,ripples:number,whitecaps:number}
export const N=256,TILES=[250,41,5.3]
const TAU=2*Math.PI,G=9.81,BASE=TAU/600
// Bands never overlap, so no wave is counted twice.
const EDGES=[0,31*TAU/TILES[0],84*TAU/TILES[1],1e9]
// The floats are too wide to follow anything shorter than 1.7 m.
const FELT=[31,24]
const spectrum=`
uniform vec4 windSea;   // peak wave number, energy, ripples, chop
uniform vec4 blow;      // wind direction, swell direction
uniform vec4 swell;     // wave number, variance, width along, width across
float energy(vec2 k){
 float l=length(k);
 if(l<1e-5)return 0.;
 float r=sqrt(l/windSea.x),s=l<windSea.x?.07:.09;
 float S=.00405/(l*l*l)*exp(-1.25*pow(windSea.x/l,2.))*pow(3.3,exp(-.5*pow((r-1.)/s,2.)))*windSea.y;
 S*=mix(1.,windSea.z,smoothstep(2.,12.,l))*exp(-l*l/90000.);
 float beta=r<.95?2.61*pow(max(r,.56),1.3):r<1.6?2.28*pow(r,-1.3):pow(10.,-.4+.8393*exp(-.567*log(r*r)));
 beta=max(beta,.62);
 float c=dot(k,blow.xy)/l,a=acos(clamp(c,-1.,1.)),h=1./cosh(beta*a);
 float E=S*beta*.5*h*h/l;
 vec2 q=vec2(dot(k,blow.zw)-swell.x,dot(k,vec2(-blow.w,blow.z)));
 return E+swell.y*exp(-.5*(q.x*q.x/(swell.z*swell.z)+q.y*q.y/(swell.w*swell.w)))/(6.2831853*swell.z*swell.w);
}`
const evolve=spectrum+`
uniform sampler2D seeds;uniform float time;uniform vec3 tiles;uniform vec4 edges;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
const int N=${N};
vec2 mul(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
void main(){
 ivec2 f=ivec2(gl_FragCoord.xy);
 int c=f.x/N;ivec2 q=ivec2(f.x%N,f.y),n=ivec2(q.x<N/2?q.x:q.x-N,q.y<N/2?q.y:q.y-N);
 float dk=6.283185307/tiles[c];vec2 k=vec2(n)*dk;float l=length(k);
 o0=o1=vec4(0.);
 if(l<=edges[c]||l>edges[c+1]||n.x==-N/2||n.y==-N/2||l<1e-5)return;
 vec4 s=texelFetch(seeds,f,0),m=texelFetch(seeds,ivec2(c*N+(N-q.x)%N,(N-q.y)%N),0);
 float w=s.z*time;vec2 e=vec2(cos(w),sin(w));
 vec2 h=mul(s.xy,vec2(e.x,-e.y))*sqrt(energy(k)*.25)*dk+mul(vec2(m.x,-m.y),e)*sqrt(energy(-k)*.25)*dk;
 vec2 d=k/l*windSea.w,ih=vec2(-h.y,h.x);
 vec2 Dx=ih*d.x,Dz=ih*d.y,Hx=ih*k.x,Hz=ih*k.y,xx=-h*k.x*d.x,zz=-h*k.y*d.y,xz=-h*k.x*d.y;
 #define PACK(a,b) (a+vec2(-b.y,b.x))
 o0=vec4(PACK(h,Dx),PACK(Dz,xz));o1=vec4(PACK(Hx,Hz),PACK(xx,zz));
}`
// Unpack: drift and height, and how much the surface is squeezed in every direction.
const resolve=`
uniform sampler2D a,b;uniform int layer;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
void main(){
 ivec2 p=ivec2(gl_FragCoord.xy)+ivec2(layer*${N},0);vec4 u=texelFetch(a,p,0);
 o0=vec4(u.y,u.x,u.z,u.w);o1=texelFetch(b,p,0);
}`
const smooth=(a:number,b:number,x:number)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// Steepness at which a crest breaks. Chosen so that the foam cover follows what is measured at sea.
const crack=(W:number)=>.280-.032*smooth(.34,.62,W)+.030*smooth(.62,.95,W)+.35*Math.max(0,.34-W)
export function waves(g:Graphics,fft:Fourier){
 const {gl}=g
 let seed=90211
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed+.5)/4294967296}
 const table=new Float32Array(N*N*3*4)
 for(let c=0;c<3;c++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const o=4*(y*N*3+c*N+x),r=Math.sqrt(-2*Math.log(random())),a=TAU*random()
   const n=x<N/2?x:x-N,m=y<N/2?y:y-N,k=Math.hypot(n,m)*TAU/TILES[c]
   table[o]=r*Math.cos(a);table[o+1]=r*Math.sin(a)
   // Frequencies are whole steps of one long loop, so the clock can wrap.
   table[o+2]=Math.max(1,Math.round(Math.sqrt(G*k*(1+(k/367)**2))/BASE))*BASE
 }
 const near=gl.NEAREST
 const seeds=g.texture(gl.TEXTURE_2D,gl.RGBA32F,N*3,N,0,{filter:near})
 gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N*3,N,gl.RGBA,gl.FLOAT,table)
 const pair=[0,1].map(()=>{const t=[0,1].map(()=>g.texture(gl.TEXTURE_2D,gl.RGBA32F,N*3,N,0,{filter:near}));return {t,frame:g.frame(t.map(x=>[x]))}})
 const look={wrap:gl.REPEAT,mips:true,aniso:8}
 const shape=[0,1].map(()=>g.texture(gl.TEXTURE_2D_ARRAY,gl.RGBA16F,N,N,3,look)),slope=g.texture(gl.TEXTURE_2D_ARRAY,gl.RGBA16F,N,N,3,look)
 const layers=shape.map(s=>[0,1,2].map(i=>g.frame([[s,i],[slope,i]])))
 for(const l of layers)for(const f of l){gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
 const step=g.program(cover,evolve),unpack=g.program(cover,resolve),foam=spume(g)
 let now=0,last:Sea|undefined,uniforms:Record<string,any>={}
 // Long waves for the floats: tile, column, row, frequency and amplitudes.
 let felt:{n:number,rows:Int32Array,at:Int32Array,row:Int32Array,w:Float64Array,a:Float64Array,b:Float64Array,l:Float64Array,nl:Float64Array}[]=[]
 const lost=new Float32Array(16)
 let hs=0,rise=.1
 function tune(s:Sea){
   if(last&&(Object.keys(s) as (keyof Sea)[]).every(k=>last![k]===s[k]))return
   last={...s}
   const U=Math.max(.5,s.wind),F=Math.max(.1,s.fetch)*1000
   const peak=Math.max(22*Math.cbrt(G*G/(U*F)),.855*G/U),kp=peak**2/G
   hs=Math.min(.0016*U*Math.sqrt(F/G),.21*U*U/G)*s.height
   const line=(k:number)=>.00405/k**3*Math.exp(-1.25*(kp/k)**2)*3.3**Math.exp(-.5*((Math.sqrt(k/kp)-1)/(k<kp?.07:.09))**2)
   let m0=0
   for(let i=0;i<400;i++){const k=.3*kp*Math.exp(i*.025),d=k*.025;m0+=line(k)*d}
   rise=Math.max(.02,Math.sqrt((hs/4)**2+(s.swell/4)**2))
   const gain=(hs/4)**2/m0,ks=TAU/s.swellLength,rad=Math.PI/180
   const wx=Math.sin(s.direction*rad),wz=-Math.cos(s.direction*rad),sx=Math.sin(s.swellFrom*rad),sz=-Math.cos(s.swellFrom*rad)
   // The spectrum integrates to half the variance per direction pair.
   uniforms={windSea:[kp,gain,s.ripples,s.chop],blow:[wx,wz,sx,sz],swell:[ks,(s.swell/4)**2,.022+.12*ks,.02+.16*ks]}
   // Slope variance that a pixel cannot resolve, per octave of wave number.
   let sum=0
   for(let j=15;j>=0;j--){
     const k0=.25*2**j
     for(let q=11;q>=0;q--){
       const k=k0*2**((q+.5)/12),d=k*Math.LN2/12
       sum+=line(k)*gain*(1+(s.ripples-1)*smooth(2,12,k))*Math.exp(-k*k/90000)*k*k*d
     }
     lost[j]=sum
   }
   const E=(kx:number,ky:number)=>{
     const l=Math.hypot(kx,ky),r=Math.sqrt(l/kp)
     const S=line(l)*gain*(1+(s.ripples-1)*smooth(2,12,l))
     const beta=Math.max(.62,r<.95?2.61*Math.max(r,.56)**1.3:r<1.6?2.28*r**-1.3:10**(-.4+.8393*Math.exp(-.567*Math.log(r*r))))
     const h=1/Math.cosh(beta*Math.acos(Math.max(-1,Math.min(1,(kx*wx+ky*wz)/l))))
     const p=kx*sx+ky*sz-ks,q=-kx*sz+ky*sx,[,v,a,b]=uniforms.swell
     return S*beta*.5*h*h/l+v*Math.exp(-.5*(p*p/(a*a)+q*q/(b*b)))/(TAU*a*b)
   }
   felt=FELT.map((R,c)=>{
     const list:number[][]=[],dk=TAU/TILES[c]
     for(let m=-R;m<=R;m++)for(let n=-R;n<=R;n++){
       const kx=n*dk,ky=m*dk,l=Math.hypot(kx,ky)
       if(l<=EDGES[c]||l>EDGES[c+1]||l<1e-5)continue
       const o=4*(((m+N)%N)*N*3+c*N+(n+N)%N),A=Math.sqrt(E(kx,ky)*.25)*dk*2
       if(A>1e-4)list.push([n,m,table[o+2],A*table[o],A*table[o+1]])
     }
     // Sorted in rows of equal m, ready for the probe below.
     const rows:number[]=[]
     list.forEach((v,i)=>{if(!i||list[i-1][1]!==v[1])rows.push(i)});rows.push(list.length)
     const F=(f:(v:number[])=>number)=>Float64Array.from(list,f)
     return {n:list.length,rows:Int32Array.from(rows),at:Int32Array.from(list,v=>v[0]+R),row:Int32Array.from(list,v=>v[1]),w:F(v=>v[2]),a:F(v=>v[3]),b:F(v=>v[4]),l:F(v=>1/Math.hypot(v[0],v[1])),nl:F(v=>v[0]/Math.hypot(v[0],v[1]))}
   })
 }
 const cx=new Float64Array(64),sx_=new Float64Array(64),cy=new Float64Array(64),sy=new Float64Array(64)
 const phase=FELT.map(R=>new Float64Array(2*(2*R+1)**2))
 // Water height and drift for a point that rides along with the surface.
 function probe(x:number,z:number,out:{x:number,y:number,z:number}){
   let h=0,dx=0,dz=0
   for(let c=0;c<2;c++){
     const f=felt[c],R=FELT[c],dk=TAU/TILES[c],P=phase[c]
     for(let i=0;i<=2*R;i++){const u=(i-R)*dk*x,v=(i-R)*dk*z;cx[i]=Math.cos(u);sx_[i]=Math.sin(u);cy[i]=Math.cos(v);sy[i]=Math.sin(v)}
     const {rows,at,row,l,nl}=f
     for(let r=0;r<rows.length-1;r++){
       let hr=0,hi=0,xr=0,xi=0,zr=0,zi=0
       for(let i=rows[r],e=rows[r+1];i<e;i++){
         const j=at[i],p=P[2*i],q=P[2*i+1],re=p*cx[j]-q*sx_[j],im=p*sx_[j]+q*cx[j]
         hr+=re;hi+=im;xr+=re*nl[i];xi+=im*nl[i];zr+=re*l[i];zi+=im*l[i]
       }
       const m=row[rows[r]],co=cy[m+R],si=sy[m+R]
       h+=hr*co-hi*si;dx-=xr*si+xi*co;dz-=m*(zr*si+zi*co)
     }
   }
   out.x=x+dx*last!.chop;out.y=h;out.z=z+dz*last!.chop
 }
 return {tiles:TILES,lost,slope,probe,tune,
   get shape(){return shape[now]},get height(){return hs},get windTo(){return uniforms.blow as number[]},get peak(){return uniforms.windSea[0] as number},
   foam,get surf(){return .80*Math.sqrt(G/uniforms.windSea[0])},get limit(){return crack(last!.whitecaps)},get rise(){return rise},
   run(time:number,dt:number,lace?:Tex,fine=1024){
     const t=time%600
     for(let c=0;c<2;c++){
       const f=felt[c],P=phase[c]
       for(let i=0;i<f.n;i++){const w=f.w[i]*t,k=Math.cos(w),s=Math.sin(w);P[2*i]=f.a[i]*k+f.b[i]*s;P[2*i+1]=f.b[i]*k-f.a[i]*s}
     }
     g.pass(step,pair[0].frame,N*3,N,{...uniforms,seeds,time:t,tiles:TILES,edges:EDGES})
     const r=fft(pair,0,N,3,1)
     now=1-now
     for(let i=0;i<3;i++)g.pass(unpack,layers[now][i],N,N,{a:pair[r].t[0],b:pair[r].t[1],layer:i})
     g.mips(shape[now]);g.mips(slope)
     if(lace){
       // Breakers run a little slower than the waves that carry them.
       const [wx,wz]=uniforms.blow,c=.80*Math.sqrt(G/uniforms.windSea[0]),W=last!.whitecaps
       foam.run(fine,dt,time%900,{slope,shape:shape[now],laceMap:lace,tiles:TILES,go:[wx*c,wz*c,wx,wz],limit:crack(W),amount:W,windSpeed:last!.wind,rise,life:4+8*smooth(6,18,last!.wind)})
     }
   }}
}
export type Waves=ReturnType<typeof waves>
