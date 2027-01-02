import * as T from 'three'
import {later,pattern} from '../asinema/later'

// The film, the Earth's glow and the grain of oak and wool, as four grey pictures in one that repeats.
export const grain=pattern('grain',()=>{
  const N=1024,out=new Uint8Array(N*N*4),noise=(cells:number,seed:number,cy=cells)=>{
    let s=seed*7919+13;const r=()=>{s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0;s^=s>>>13;return (s>>>0)/4294967296}
    const gx=new Float32Array(cells*cy),gy=new Float32Array(cells*cy);for(let i=0;i<gx.length;i++){const a=r()*6.28318;gx[i]=Math.cos(a);gy[i]=Math.sin(a)}
    return (x:number,y:number)=>{const X=x*cells/N,Y=y*cy/N,i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,a=u*u*u*(u*(u*6-15)+10),b=v*v*v*(v*(v*6-15)+10),g=(p:number,q:number)=>{const k=(j+q)%cy*cells+(i+p)%cells;return gx[k]*(u-p)+gy[k]*(v-q)},l=g(0,0),m=g(0,1);return (l+(g(1,0)-l)*a)*(1-b)+(m+(g(1,1)-m)*a)*b}
  }
  // Wool: some thousand loops of yarn, laid over each other.
  const wool=new Float32Array(N*N);{let s=77;const r=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296},side=66
for(let k=0;k<side*side;k++){const cx=(k%side+1.1*r())*N/side,cy=(Math.floor(k/side)+1.1*r())*N/side,R=7+r()*9,flat=.55+r()*.45,t=r()*6.283,ct=Math.cos(t),st=Math.sin(t),a0=r()*6.283,sweep=3.4+r()*3.4,h0=.12+.55*r(),n=Math.ceil(sweep*R/2.1),th=4.2+r()*1.2
 for(let i=0;i<=n;i++){const a=a0+sweep*i/n,q=R*(1-.45*i/n)*(1+.10*Math.sin(a*3+k)),u=q*Math.cos(a),v=q*flat*Math.sin(a),x=cx+u*ct-v*st,y=cy+u*st+v*ct,h=h0+.08*Math.sin(Math.PI*i/n),X=Math.round(x),Y=Math.round(y),E=Math.ceil(th)
 for(let j=-E;j<=E;j++)for(let l=-E;l<=E;l++){const d=((X+l-x)**2+(Y+j-y)**2)/(th*th);if(d>=1)continue;const z=h-.32+.32*Math.sqrt(1-d)+.03*Math.sin(i*1.3+l*.9-j*.7),o=(Y+j&N-1)*N+(X+l&N-1);if(z>wool[o])wool[o]=z}}}}
  const fine=noise(256,3),oct=[4,8,16,32,64,128].map((c,i)=>noise(c,10+i)),w1=noise(170,30,14),w2=noise(14,31,170),br=noise(340,40),br2=noise(128,41)
  const clamp=(v:number)=>Math.max(0,Math.min(255,v*255))
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i+=4){
    out[i]=clamp(wool[y*N+x]*1.27);out[i+1]=clamp(.5+.62*(w1(x,y)+w2(x,y)))
    let f=0,a=.62;for(const o of oct){f+=o(x,y)*a;a*=.60}out[i+2]=clamp(.5+f*.95);out[i+3]=clamp(.5+.75*br(x,y)+.35*br2(x,y))
  }
  return out
})
// Leather, after the one in the Cadillac: small plates in two sizes with fine folds between them. Slope in RG, height in B.
export const hideGrain=pattern('hide',()=>{
  const N=512,h=new Float32Array(N*N),hash=(x:number,y:number,n:number)=>{let s=Math.imul(x*374761393+y*668265263+n*1442695041|0,1274126177);s=Math.imul(s^s>>>13,1103515245);return ((s^s>>>16)>>>0)/4294967296}
  for(const [cells,amount,seed,edge] of [[30,.74,1,.26],[67,.26,2,.22]] as const){
    const px=new Float32Array(cells*cells),py=new Float32Array(cells*cells),tall=new Float32Array(cells*cells);for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){const k=j*cells+i;px[k]=.5+(hash(i,j,seed)-.5)*.92;py[k]=.5+(hash(i,j,seed+9)-.5)*.92;tall[k]=.82+.18*hash(i,j,seed+5)}
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const X=(x+1.6*Math.sin(y*6.2832/N*5))*cells/N,Y=(y+1.6*Math.sin(x*6.2832/N*4))*cells/N,i=Math.floor(X),j=Math.floor(Y);let a=9,b=9,t=1,bx=0,by=0
      for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){const k=((j+q)%cells+cells)%cells*cells+((i+p)%cells+cells)%cells,dx=i+p+px[k]-X,dy=j+q+py[k]-Y,d=dx*dx+dy*dy;if(d<a){a=d;t=tall[k];bx=dx;by=dy}}
      for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){const k=((j+q)%cells+cells)%cells*cells+((i+p)%cells+cells)%cells,dx=i+p+px[k]-X,dy=j+q+py[k]-Y,ex=dx-bx,ey=dy-by,l=Math.hypot(ex,ey);if(l>1e-4)b=Math.min(b,((dx+bx)*ex+(dy+by)*ey)/(2*l))}
      const s=Math.min(1,Math.max(0,b/edge));h[y*N+x]+=amount*s*s*(3-2*s)*t
    }
  }
  const out=new Uint8Array(N*N*4),c=(v:number)=>Math.max(0,Math.min(255,v*255)),at=(x:number,y:number)=>h[(y&N-1)*N+(x&N-1)]
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i+=4){out[i]=c(.5+.9*(at(x-1,y)-at(x+1,y)));out[i+1]=c(.5+.9*(at(x,y-1)-at(x,y+1)));out[i+2]=c(at(x,y));out[i+3]=255}
  return out
})
export const tile=(name:string,N:number)=>{
  const t=later(name,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=8
  return t
}
