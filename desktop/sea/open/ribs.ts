// Ripple marks in sand. Noise is filtered over and over until only ridges of one width are left,
// the way fingerprints are drawn by computer. Where ridges do not meet up they fork or end,
// as they do on the sea floor. The square repeats on all sides.
export const RIDGES=13
export function* ribs(N:number):Generator<void,Uint8Array>{
 const {exp,cos,sin,PI,sqrt,round,max,min}=Math,wave=N/RIDGES,R=round(wave*.95),S=round(N/26),kv:number[]=[],ku:number[]=[]
 let mean=0,sum=0;for(let d=-R;d<=R;d++){const v=cos(2*PI*d/wave)*exp(-d*d/(2*(wave*.45)**2));kv.push(v);mean+=v}
 for(let d=-S;d<=S;d++){const v=exp(-d*d/(2*(S*.5)**2));ku.push(v);sum+=v}
 mean/=kv.length;for(let i=0;i<kv.length;i++)kv[i]-=mean;for(let i=0;i<ku.length;i++)ku[i]/=sum
 let a=new Float32Array(N*N),b=new Float32Array(N*N),seed=77
 for(let i=0;i<a.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;a[i]=seed/2147483648-1}
 for(let n=0;n<16;n++){
   // Across the ridges, then along them.
   b.fill(0);for(let d=-R;d<=R;d++){const k=kv[d+R];for(let y=0;y<N;y++){const p=y*N,q=((y+d+N)%N)*N;for(let x=0;x<N;x++)b[p+x]+=k*a[q+x]}}
   let rms=0;a.fill(0);for(let y=0;y<N;y++){const p=y*N;for(let d=-S;d<=S;d++){const k=ku[d+S];for(let x=0;x<N;x++){let q=x+d;if(q<0)q+=N;else if(q>=N)q-=N;a[p+x]+=k*b[p+q]}}for(let x=0;x<N;x++)rms+=a[p+x]**2}
   rms=1.5/sqrt(rms/a.length);for(let i=0;i<a.length;i++){const v=a[i]*rms;a[i]=n===15?v/sqrt(4+v*v)*1.5:v/sqrt(1+v*v)}
   yield
 }
 // Sharp crests, round hollows; each ridge leans towards the shore.
 const h=(x:number,y:number)=>a[((y+N)%N)*N+(x+N)%N],o=new Uint8Array(N*N*4),H=new Float32Array(N*N)
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const l=wave*.11*h(x,y),f=Math.floor(l),v=max(0,.5+.5*(h(x,y+f)*(1-l+f)+h(x,y+f+1)*(l-f)));H[y*N+x]=v**1.5}
 const g=(x:number,y:number)=>H[((y+N)%N)*N+(x+N)%N],c=(v:number)=>max(0,min(255,round(v)))
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const p=4*(y*N+x),v=g(x,y);let low=0;for(let d=-4;d<=4;d+=2)low+=g(x,y+d)
   o[p]=c(v*255);o[p+1]=c(127.5+127.5*(g(x+1,y)-g(x-1,y))*wave*.17);o[p+2]=c(127.5+127.5*(g(x,y+1)-g(x,y-1))*wave*.17);o[p+3]=c(255*min(1,.45+.8*low/5))
 }
 return o
}
