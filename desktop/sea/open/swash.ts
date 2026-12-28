// Small waves on a beach, worked out once and then replayed.
// One slice of shore, from 58 m out to 14 m up the sand, is simulated for a minute with a
// one-layer non-hydrostatic wave model (the method of SWASH: Stelling & Zijlema 2003, breaking
// after Smit et al. 2013). Waves rise as it gets shallow, break, run up as a sheet of water,
// stop, and drain back under the next one. Foam, wet film and damp sand are carried along.
export const OUT=58,UP=14,PERIOD=64,COLS=576,ROWS=1024
const {max,min,abs,sqrt,exp,sin,cos,PI}=Math
// Height of the beach at s metres inland (below zero: under water). shape.ts builds the island with it.
export const beach=(s:number)=>s<0?-3.0*(1-exp(s/39)):.0769*s+.0016*s*s*exp(-s/9)
export function* surfLoop():Generator<void,{a:Float32Array,b:Float32Array,W:number,H:number,CELL:number}>{
 const CELL=(OUT+UP)/COLS,SUB=1,dx=CELL/SUB,N=COLS*SUB,g=9.81,DRY=.0025
 const zb=new Float64Array(N),h=new Float64Array(N),u=new Float64Array(N+1),un=new Float64Array(N+1),w=new Float64Array(N),q=new Float64Array(N),hydro=new Uint8Array(N)
 const foam=new Float64Array(N),shift=new Float64Array(N),film=new Float64Array(N),damp=new Float64Array(N),roll=new Float64Array(N),fn=new Float64Array(N),sn=new Float64Array(N)
 const A=new Float64Array(N),B=new Float64Array(N),C=new Float64Array(N),D=new Float64Array(N),old=new Float64Array(N)
 for(let i=0;i<N;i++){zb[i]=beach((i+.5)*dx-OUT);h[i]=max(0,-zb[i])}
 // Eleven waves to the minute, none like the other: they come in sets.
 const crests=[[0,.30],[5.6,.44],[11.1,.52],[16.9,.40],[22.9,.24],[29.2,.20],[35.3,.36],[41.0,.50],[46.5,.55],[52.3,.34],[58.4,.22]]
 const incoming=(t:number)=>{let e=0;t%=PERIOD;for(const [c,a] of crests){for(const k of [-PERIOD,0,PERIOD]){const x=(t-c-k)/.92;if(abs(x)<9){const s=1/Math.cosh(x);e+=a*s*s}}}return e*.80-.080}
 const dt=.0125,steps=PERIOD/dt,every=steps/ROWS,a=new Float32Array(COLS*ROWS*4),b=new Float32Array(COLS*ROWS*4)
 for(let n=-Math.round(steps*.6);n<steps;n++){
   const t=((n*dt)%PERIOD+PERIOD)%PERIOD
   // Momentum with upwind advection, bed friction, wetting and drying.
   const d0=h[0],e0=h[0]+zb[0];u[0]=sqrt(g/max(.2,-zb[0]))*(2*incoming(t)-e0)
   for(let i=1;i<N;i++){
     const l=i-1,el=h[l]+zb[l],er=h[i]+zb[i],hf=max(el,er)-max(zb[l],zb[i])
     if(hf<DRY){un[i]=0;continue}
     const hu=(k:number)=>u[k]>=0?u[k]*(k>0?h[k-1]:h[0]):u[k]*(k<N?h[min(k,N-1)]:0)
     const qm=.5*(hu(i-1)+hu(i)),qp=.5*(hu(i)+hu(min(N,i+1))),hm=max(DRY,.5*(h[l]+h[i]))
     const um=qm>=0?u[i-1]:u[i],up=qp>=0?u[i]:u[min(N,i+1)],adv=(qp*up-qm*um-u[i]*(qp-qm))/(hm*dx)
     let v=u[i]-dt*(adv+g*(er-el)/dx);v/=1+dt*.012*abs(u[i])/max(.012,hf)
     un[i]=max(-4,min(4,v))
   }
   un[0]=u[0];un[N]=0
   // Pressure that is not just the weight of the water: it lets waves stand up into crests.
   for(let i=0;i<N;i++){
     const off=hydro[i]||h[i]<.05||i<1||i>N-3||h[i-1]<.05||h[i+1]<.05
     if(off){A[i]=C[i]=D[i]=0;B[i]=1;continue}
     const Hl=.5*(h[i-1]+h[i]),Hr=.5*(h[i]+h[i+1]),sl=(h[i]+2*zb[i]-h[i-1]-2*zb[i-1])/(2*Hl),sr=(h[i+1]+2*zb[i+1]-h[i]-2*zb[i])/(2*Hr)
     const H2=h[i]*h[i],k=dt/dx
     A[i]=k*(-.5+.5*sl)/dx*1;B[i]=k*(.5+.5*sl)/dx+k*(.5-.5*sr)/dx+2*dt/H2*1;C[i]=k*(-.5-.5*sr)/dx
     // Vertical speed at the bed follows its slope.
     const wb=-.5*(un[i]+un[i+1])*(zb[min(N-1,i+1)]-zb[i-1])/(2*dx)*-1
     D[i]=-((un[i+1]-un[i])/dx+(w[i]-wb)/h[i]*1)
   }
   for(let i=1;i<N;i++){const m=A[i]/B[i-1];B[i]-=m*C[i-1];D[i]-=m*D[i-1]}
   q[N-1]=D[N-1]/B[N-1];for(let i=N-2;i>=0;i--)q[i]=(D[i]-C[i]*q[i+1])/B[i]
   for(let i=1;i<N;i++){const Hf=.5*(h[i-1]+h[i]);if(Hf>.05&&(q[i]||q[i-1]))un[i]-=dt*(.5*(q[i]-q[i-1])/dx+(q[i]+q[i-1])*.25/Hf*(h[i]+2*zb[i]-h[i-1]-2*zb[i-1])/dx)}
   for(let i=0;i<N;i++){if(q[i])w[i]+=dt*2*q[i]/h[i];else{const wb=.5*(un[i]+un[i+1])*(zb[min(N-1,i+1)]-zb[max(0,i-1)])/(2*dx);w[i]=wb-h[i]*(un[i+1]-un[i])/dx}}
   u.set(un)
   // Water level.
   old.set(h)
   const flux=(k:number)=>k===0?u[0]*d0:k===N?0:u[k]>=0?u[k]*old[k-1]:u[k]*old[k]
   let f0=flux(0);for(let i=0;i<N;i++){const f1=flux(i+1);h[i]=max(0,old[i]-dt*(f1-f0)/dx);f0=f1}
   // A front that rises too fast breaks: from here on it is a bore.
   for(let i=0;i<N;i++){
     const rise=(h[i]-old[i])/dt,c=sqrt(g*max(.01,h[i])),was=hydro[i]||(i>0&&hydro[i-1])||(i<N-1&&hydro[i+1])
     hydro[i]=h[i]>DRY&&rise>(was?.24:.50)*c?1:0
     const push=h[i]>.004&&rise>.10*c?min(1,(rise/c-.10)*2.6)*min(1,h[i]/.05):0
     roll[i]+=(push-roll[i])*min(1,dt*(push>roll[i]?14:4.2))
   }
   // What the water carries: foam, and how far it has moved the pattern on it.
   fn.set(foam);sn.set(shift)
   for(let i=0;i<N;i++){
     const v=.5*(u[i]+u[i+1])*1.0,wet=h[i]>DRY
     if(wet){
       const j=v>0?max(0,i-1):min(N-1,i+1),k=min(1,abs(v)*dt/dx),src=old[j]>DRY?j:i
       foam[i]=fn[i]+(fn[src]-fn[i])*k;shift[i]=sn[i]+(sn[src]-sn[i])*k-v*dt
       shift[i]*=1-dt/14
       foam[i]+=roll[i]*dt*3.4*(.92-foam[i])
       // Bubbles burst; quicker where the sheet is thin.
       foam[i]*=1-dt*(h[i]<.03?.42:.46)
       film[i]=1;damp[i]=1
     }else{foam[i]*=1-dt*.55;film[i]*=1-dt*(.42);damp[i]*=1-dt*.021;shift[i]*=1-dt/14}
   }
   if(n>=0&&n%every===0){
     const r=n/every
     for(let i=0;i<COLS;i++){const k=4*(r*COLS+i);a[k]=h[i];a[k+1]=roll[i];a[k+2]=foam[i];a[k+3]=shift[i];b[k]=film[i];b[k+1]=damp[i];b[k+2]=.5*(u[i]+u[i+1]);b[k+3]=h[i]>DRY?h[i]+zb[i]:0}
   }
   if((n&63)===0)yield
 }
 return {a,b,W:COLS,H:ROWS,CELL}
}
