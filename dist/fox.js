var _e=Math.PI/180,be=(e,o,t=1)=>[e[0]+o[0]*t,e[1]+o[1]*t,e[2]+o[2]*t],de=(e,o)=>[e[0]-o[0],e[1]-o[1],e[2]-o[2]],Fe=(e,o)=>e[0]*o[0]+e[1]*o[1]+e[2]*o[2],ze=(e,o)=>[e[1]*o[2]-e[2]*o[1],e[2]*o[0]-e[0]*o[2],e[0]*o[1]-e[1]*o[0]],Ue=e=>Math.hypot(e[0],e[1],e[2]),le=e=>{let o=Ue(e)||1;return[e[0]/o,e[1]/o,e[2]/o]},qe=(e,o,t)=>[e[0]+(o[0]-e[0])*t,e[1]+(o[1]-e[1])*t,e[2]+(o[2]-e[2])*t],Ve=(e,o)=>[e[3]*o[0]+e[0]*o[3]+e[1]*o[2]-e[2]*o[1],e[3]*o[1]-e[0]*o[2]+e[1]*o[3]+e[2]*o[0],e[3]*o[2]+e[0]*o[1]-e[1]*o[0]+e[2]*o[3],e[3]*o[3]-e[0]*o[0]-e[1]*o[1]-e[2]*o[2]],st=e=>[-e[0],-e[1],-e[2],e[3]];function Xe(e,o){let t=ze([e[0],e[1],e[2]],o),p=ze([e[0],e[1],e[2]],[t[0]+e[3]*o[0],t[1]+e[3]*o[1],t[2]+e[3]*o[2]]);return[o[0]+2*p[0],o[1]+2*p[1],o[2]+2*p[2]]}function ge(e,o,t=0){let[p,w,b,V,P,F]=[Math.cos(e*_e/2),Math.sin(e*_e/2),Math.cos(o*_e/2),Math.sin(o*_e/2),Math.cos(t*_e/2),Math.sin(t*_e/2)];return Ve(Ve([0,w,0,p],[V,0,0,b]),[0,0,F,P])}function tt(e,o){let t=ze(e,o),p=1+Fe(e,o),w=Math.hypot(t[0],t[1],t[2],p);return w<1e-5?[0,1,0,0]:[t[0]/w,t[1]/w,t[2]/w,p/w]}function ft(e,o,t){let w=e[0]*o[0]+e[1]*o[1]+e[2]*o[2]+e[3]*o[3]<0?-1:1,b=[0,0,0,0];for(let P=0;P<4;P++)b[P]=e[P]*(1-t)+o[P]*w*t;let V=Math.hypot(...b);return[b[0]/V,b[1]/V,b[2]/V,b[3]/V]}var ot=(e="sit")=>({posture:e,yaw:0,pitch:0,roll:0,eyes:[0,0],blink:0,squint:0,ears:[0,0],jaw:0,breath:0,lean:0,sway:0,steer:0}),Ft={sit:{Hips:[0,-37,0],Loin:[0,-12,0],Rib:[0,4,0],Chest:[0,4,0],Withers:[0,-8,0],Throat:[0,-6,0],Nape:[0,33,0],Skull:[0,22,0]},stand:{Hips:[0,0,0],Loin:[0,0,0],Rib:[0,0,0],Chest:[0,1,0],Withers:[0,-22,0],Throat:[0,-23,0],Nape:[0,25,0],Skull:[0,25,0]},drive:{Hips:[0,-61,0],Loin:[0,-15,0],Rib:[0,-3,0],Chest:[0,5,0],Withers:[0,2,0],Throat:[0,13,0],Nape:[0,36,0],Skull:[0,26,0]}},Dt={sit:7.2,stand:34.3,drive:7.2};function mt(e){let o=e.count,t={};e.names.forEach((c,A)=>t[c]=A);let p=[],w=[];for(let c=0;c<o;c++)p.push([e.rest[4*c],e.rest[4*c+1],e.rest[4*c+2]]),w.push(e.rest[4*c+3]);let b=c=>{for(;c>=e.names.length;)c=w[c];return e.names[c]},V=Array.from({length:o},(c,A)=>b(A)),P=p.map((c,A)=>w[A]<0?c:de(c,p[w[A]])),F=(c,A)=>[[c[7*A],c[7*A+1],c[7*A+2]],[c[7*A+3],c[7*A+4],c[7*A+5],c[7*A+6]]],D=P.map(c=>[...c]),R=P.map(()=>[0,0,0,1]),C=P.map(c=>[...c]),L=P.map(()=>[0,0,0,1]),Y=new Float32Array(o*12);function g(c=0){for(let A=c;A<o;A++){let K=w[A];if(K<0){C[A]=D[A],L[A]=R[A];continue}L[A]=Ve(L[K],R[A]),C[A]=be(C[K],Xe(L[K],D[A]))}}let M=/^(Hips|H[LR](Thigh|Knee|Hock|Foot|Toe))$/;function _(c,A,K,J,ie,se){let re=t[c],u=t[A],k=t[K],G=Ue(P[u]),j=Ue(P[k]),O=de(J,C[re]),E=Math.min(Ue(O),(G+j)*.995);O=le(O);let S=(G*G-j*j+E*E)/(2*E),z=Math.sqrt(Math.max(0,G*G-S*S)),a=le(de(ie,[O[0]*Fe(ie,O),O[1]*Fe(ie,O),O[2]*Fe(ie,O)])),h=be(be(C[re],O,S),a,z),x=be(C[re],O,E),d=(n,r,s)=>{let i=le(Xe(L[n],P[r])),l=Ve(tt(i,le(de(s,C[n]))),L[n]);R[n]=Ve(st(L[w[n]]),l),g(n)};d(re,u,h),d(u,k,x),se&&(R[k]=Ve(st(L[u]),se),g(k))}let Q,H=0,q=[],te=[];function oe(c,A=0,K=0){A&&Q&&Q!==c.posture&&(q=R.map(u=>[...u]),te=D.map(u=>[...u]),H=1),Q=c.posture,H=A?Math.max(0,H-K/A):0;let J=Ft[c.posture],ie=c.posture==="stand"?e.stand:e.sit;for(let u=0;u<o;u++){let k=V[u];if(u<e.names.length){let[j]=[0];if(D[u]=[P[u][0]+j,P[u][1],P[u][2]],R[u]=[0,0,0,1],c.posture!=="drive"&&/^H[LR]/.test(k)){let[O,E]=F(ie,u);D[u]=O,R[u]=E}if(c.posture==="stand"&&/^F[LR]/.test(k)){let[,O]=F(ie,u);R[u]=ft([0,0,0,1],O,.55)}}else if(c.posture!=="drive"&&M.test(k)){let[j,O]=F(ie,u);D[u]=j,R[u]=O}else D[u]=[...P[u]],R[u]=[0,0,0,1]}for(let[u,[k,G,j]]of Object.entries(J))R[t[u]]=ge(k,G,j);if(D[t.Root]=[0,0,0],D[t.Hips]=[0,Dt[c.posture],0],c.posture==="sit"){let u=t.Loin;D[u]=[P[u][0],P[u][1]+3.4,P[u][2]]}let se=(u,k,G,j=0)=>R[t[u]]=Ve(R[t[u]],ge(k/_e,G/_e,j/_e));se("Loin",c.sway*.4,-.012*c.breath+c.lean*.3,c.sway*.12),se("Rib",c.sway*.4,.01*c.breath+c.lean*.3),se("Chest",c.sway*.3,-.014*c.breath+c.lean*.2);let re=[["Withers",.22],["Throat",.29],["Nape",.27],["Skull",.22]];for(let[u,k]of re)se(u,0,c.pitch*k);g();for(let[u,k]of re){let G=t[u],j=c.posture==="drive"||c.posture==="sit",O=Xe(st(L[G]),j?le([0,1,u==="Skull"?0:.25]):[0,1,0]),E=Math.sin(c.yaw*k/2);R[G]=Ve(R[G],[O[0]*E,O[1]*E,O[2]*E,Math.cos(c.yaw*k/2)]),g(G)}se("Skull",0,0,c.roll);for(let[u,k]of[["L",0],["R",1]]){let G=k?-1:1,j=c.ears[k];se("Ear"+u,G*(.34*Math.max(0,-j)-.1*Math.max(0,j)),-.5*Math.max(0,-j)+.07*Math.max(0,j),G*(-.62*Math.max(0,-j)+.05*Math.max(0,j))),se("EarTip"+u,0,-.16*Math.max(0,-j),G*-.2*Math.max(0,-j)),se("Globe"+u,c.eyes[0],c.eyes[1]);let O=Math.min(1,c.blink+c.squint*.42);se("LidU"+u,0,.74*O+.1*c.eyes[1]),se("LidL"+u,0,-.24*O+.06*c.eyes[1])}se("Jaw",0,.48*c.jaw-.035*(1-c.jaw)),g();for(let[u,k]of[["L",0],["R",1]]){let G="F"+u,j="H"+u,O=k?-1:1,E=c.hands?.[k]??(c.posture==="sit"?[O*3.9,5,23.5+(k?1.1:0)]:c.posture==="stand"?k?[-3.4,6.5,30.6]:[2.9,6.5,38.4]:void 0);if(E){let z=c.posture==="drive"?[O*.34,-1,-.25]:[O*.1,0,-1],a=c.posture==="drive"?Ve(ge(-O*6,c.paws??18),ge(0,0,-O*9+c.steer/_e*.55)):ge(O*5,0);_(G+"Arm",G+"Elbow",G+"Wrist",E,z,a)}let S=c.feet?.[k];if(S){let z=le(de(p[t[j+"Foot"]],p[t[j+"Hock"]])),a=le(c.toes?[c.toes[0]*O,c.toes[1],c.toes[2]]:[O*.2,.3,1]);_(j+"Thigh",j+"Knee",j+"Hock",S,[O*.5,1,.3],Ve(ge(0,0,-O*12),tt(z,a)))}}if(H>0){let u=H*H*(3-2*H);for(let k=0;k<o;k++)R[k]=ft(R[k],q[k],u),D[k]=qe(D[k],te[k],u)}g();for(let u=0;u<o;u++){let[k,G,j,O]=L[u],E=u*12,S=[1-2*(G*G+j*j),2*(k*G-j*O),2*(k*j+G*O),2*(k*G+j*O),1-2*(k*k+j*j),2*(G*j-k*O),2*(k*j-G*O),2*(G*j+k*O),1-2*(k*k+G*G)];for(let z=0;z<3;z++)Y[E+z*4]=S[z*3],Y[E+z*4+1]=S[z*3+1],Y[E+z*4+2]=S[z*3+2],Y[E+z*4+3]=C[u][z]-(S[z*3]*p[u][0]+S[z*3+1]*p[u][1]+S[z*3+2]*p[u][2])}}return{id:t,matrices:Y,pose:oe,point:(c,A)=>{let K=t[c];return be(C[K],Xe(L[K],de(A,p[K])))},dir:(c,A)=>Xe(L[t[c]],A),where:c=>C[t[c]]}}var ee=9,Z=20,ue=Z-1,Ge=1/120,ye=(e,o,t)=>{let p=Math.max(0,Math.min(1,(t-e)/(o-e)));return p*p*(3-2*p)},$e=e=>(2.5+7.4*ye(.03,.45,e))*(1-.955*Math.max(0,Math.min(1,(e-.38)/.63))**1.65),dt="float plume(float s){return (2.5+7.4*smoothstep(.03,.45,s))*(1.-.955*pow(clamp((s-.38)/.63,0.,1.),1.65));}";function ht(e=Math.random){let o=ee*Z,t=new Float32Array(o*3),p=new Float32Array(o*3),w=new Float32Array(o*3),b=new Float32Array(o*3),V=new Float32Array(Z*ee*4*4),P=new Int32Array(ee*3),F=new Float32Array(ee*ee).fill(99),D=new Float32Array(ee*ee*Z),R=new Float32Array(ee),C=new Float32Array(ee),L=[],Y=(a,h)=>a+(h-a)*e(),g=Array.from({length:ee},(a,h)=>({a:(h-4)/4,layer:h%2,p:Y(0,6.28),q:Y(0,6.28),w:Y(.52,.74),v:Y(.36,.55),curl:Y(.72,1.12),reach:Y(.94,1.04)})),M=Array.from({length:Z},(a,h)=>$e(h/ue)),_={length:104,spread:1.5,tilt:.5,rise:0,lead:[0,0,-1],sag:.16,hook:2.1,full:1,lean:0,fields:[]},Q=_.length/ue,H=0,q=0,te=0,oe=.8,c=!1,A=-9,K=1,J=(a,h)=>{let x=(a*Z+h)*3;return[t[x],t[x+1],t[x+2]]},ie=g.map(()=>[0,0,0]),se=[0,0,-1],re={d:0,u:0,k:0,t:0,n:[0,0,0],r:0};function u(a,h,x,d,n=0,r=ue){let s=1e9;for(let i=n;i<r;i++){let l=(d*Z+i)*3,f=t[l],y=t[l+1],I=t[l+2],N=t[l+3]-f,T=t[l+4]-y,$=t[l+5]-I,m=((a-f)*N+(h-y)*T+(x-I)*$)/(N*N+T*T+$*$+1e-6);m=m<0?0:m>1?1:m;let v=a-f-N*m,B=h-y-T*m,U=x-I-$*m,X=M[i]+(M[i+1]-M[i])*m,ne=Math.sqrt(v*v+B*B+U*U),ae=ne-X;if(ae<s){s=ae,re.k=i,re.t=m,re.r=X,re.u=i+m;let W=ne>1e-4?1/ne:0;re.n[0]=v*W,re.n[1]=B*W,re.n[2]=U*W}}return re.d=s}function k(a,h,x,d){let n=g[a],r=x-A-.65,s=(n.a*K+1)/2,i=Math.exp(-(((r*.8-s-h*.28)/.24)**2))*d,l=d*(.17*Math.sin(n.w*2*x+n.p-2.6*h)+.08*Math.sin(n.w*3.7*x+n.q-4.4*h))*(.25+h),f=d*(.14*Math.sin(n.v*2*x+n.q-2.1*h)+.05*Math.sin(n.v*4.6*x+n.p-3.5*h))*(.25+h),y=_.lean+n.a*_.spread*(1+.16*h)+l+.42*i*K,I=Math.abs(n.a*_.spread)>1.2?-1:1;y+=(n.a<0||n.a===0&&n.p>3.14?-1:1)*I*n.curl*_.hook*ye(.6,1.04,h)**1.25*(1+.22*Math.sin(n.v*2.6*x+n.p)*d);let N=_.tilt+(n.layer?.2:-.1)+f-.5*i-.12*h,T=[Math.sin(y)*Math.cos(N),Math.cos(y)*Math.cos(N),-Math.sin(N)];return T[1]-=_.sag*h*h*(1+Math.abs(Math.sin(y))),le(T)}function G(a,h,x){for(let d=0;d<ee;d++){let n=ie[d];for(let r=0;r<Z;r++){let s=(d*Z+r)*3;w[s]=n[0],w[s+1]=n[1],w[s+2]=n[2];let i=(r+.5)/ue,l=_.rise,f=g[d],y=[_.lead[0]+f.a*.34,_.lead[1],_.lead[2]+(f.layer?.1:-.08)],I=qe(se,l?le(y):k(d,i,a,h),ye(0,l?.1:.3,i)),N=l?le(qe(I,k(d,i,a,h),ye(l-.12,l+.2,i))):le(I);n=be(n,N,Q*g[d].reach)}}for(let d of L){let n=a-d.start,r=ye(0,.22,n/d.time)*(1-ye(.74,1,n/d.time));if(r<=0)continue;let{a:s,b:i,seed:l}=d,f=(I,N)=>{let T=(I*Z+N)*3;return[w[T],w[T+1],w[T+2]]},y=(I,N,T,$)=>{let m=(I*Z+N)*3;for(let v=0;v<3;v++)w[m+v]+=(T[v]-w[m+v])*$};if(d.kind==="twine"){let I=(l>.5?1:-1)*(.75+.6*l)*ye(.06,.5,n/d.time)*(1-ye(.62,.96,n/d.time)),N=[];for(let $=0;$<Z;$++)N.push(qe(f(s,$),f(i,$),.5));let T=le(de(f(s,9),f(i,9)));for(let $=3;$<Z;$++){let m=$/ue,v=le(de(N[Math.min(ue,$+1)],N[$-1]));T=le(de(T,[v[0]*Fe(T,v),v[1]*Fe(T,v),v[2]*Fe(T,v)]));let B=ze(v,T),U=I*6.283*ye(.3,1.05,m),X=M[$]*.62,ne=[0,1,2].map(W=>(T[W]*Math.cos(U)+B[W]*Math.sin(U))*X),ae=r*ye(.16,.5,m);y(s,$,be(N[$],ne),ae),y(i,$,be(N[$],ne,-1),ae)}}else if(d.kind==="nudge"){let I=d.met?2.4:1;for(let N=4;N<Z;N++){let T=J(s,N),$=u(T[0],T[1],T[2],i),m=N/ue,v=Math.max(-3,$+M[N]*.55+I);y(s,N,be(T,re.n,-v),r*.85*ye(.3,.85,m))}}else if(d.kind==="stroke"){let I=.34+.58*(.5-.5*Math.cos(n*2.1+l*6)),N=I*ue,T=Math.min(ue-1,Math.floor(N)),$=qe(J(i,T),J(i,T+1),N-T),m=J(s,ue),v=le(de(m,$)),B=be($,v,$e(I)*.62);for(let U=8;U<Z;U++){let X=U/ue;y(s,U,be(B,de(f(s,U),f(s,ue)),.8),r*.8*ye(.5,1,X))}}else if(d.kind==="chase"){let I=J(s,ue),N=J(i,ue),T=le(de(N,I)),$=Ue(de(N,I)),m=le(ze(T,[Math.sin(l*9),.4,Math.cos(l*9)]));for(let v=7;v<Z;v++){let B=ye(.42,1,v/ue)*r;y(s,v,be(be(f(s,v),de(N,f(s,ue)),.8),m,4*Math.sin(n*4)),B*.8),y(i,v,be(be(f(i,v),T,11*(1-ye(6,30,$))),m,8*Math.sin(n*2.6)),B)}}else if(d.kind==="curl"){let I=f(s,9),N=le(de(f(s,9),f(s,7))),T=le(ze(N,[Math.sin(l*20),.2,Math.cos(l*20)])),$=N,m=I;for(let v=10;v<Z;v++){let B=Math.cos(.36),U=Math.sin(.36),X=ze(T,$);$=le([$[0]*B+X[0]*U,$[1]*B+X[1]*U,$[2]*B+X[2]*U]),m=be(m,$,Q),y(s,v,m,r*.85)}}}if(x)for(let d=0;d<ee;d++){let n=J(d,ue),r=Ue(de(n,x.at)),s=(1-ye(x.reach*.5,x.reach,r))*.8;if(s<=0)continue;let i=le(de(n,x.at)),l=be(x.at,i,5);for(let f=7;f<Z;f++){let y=(d*Z+f)*3,I=(d*Z+ue)*3,N=s*ye(.42,1,f/ue);for(let T=0;T<3;T++)w[y+T]+=(l[T]-w[I+T])*N*.8}}}function j(a,h){let d=[0,0,0];for(let n=0;n<ee;n++)for(let r=0;r<Z;r++){let s=(n*Z+r)*3,i=r/ue;if(r||d.fill(0),r<2){for(let f=0;f<3;f++)p[s+f]=t[s+f],t[s+f]=w[s+f];continue}let l=.012+.12*(1-i)**2.2;for(let f=0;f<3;f++){let y=t[s+f],I=y-p[s+f],N=d[f];d[f]=I;let T=(I+(N-I)*.3)*.945;T=Math.max(-1.7,Math.min(1.7,T)),p[s+f]=y,t[s+f]=y+T+a[f]*Ge*Ge*i+(w[s+f]-y)*l}}F.fill(99),H++;for(let n=0;n<ee;n++)for(let r=0;r<ee;r++){if(n===r)continue;let s=(n*Z+9)*3,i=(r*Z+9)*3;if(!(Math.hypot(t[s]-t[i],t[s+1]-t[i+1],t[s+2]-t[i+2])>_.length*1.15)){for(let l=2;l<Z;l++){let f=(n*Z+l)*3,y=(n*ee+r)*Z+l,I=Math.floor(D[y]),N=(H+n+r*2+l)%7===0||I<1,T=u(t[f],t[f+1],t[f+2],r,N?1:Math.max(1,I-2),N?ue:Math.min(ue,I+3));D[y]=re.u;let $=T-M[l];l>2&&$<F[n*ee+r]&&(F[n*ee+r]=$);let m=M[l]+re.r,v=T+re.r,B=m*.74,U=m*.46;if(v>=B)continue;let X=ye(.1,.34,Math.min(l,re.u)/ue),ne=((B-v)*.09+Math.max(0,U-v)*.6)*X*.5,ae=(r*Z+re.k)*3,W=re.t;for(let ce=0;ce<3;ce++){let me=re.n[ce]*ne,Te=me*.6;t[f+ce]+=me,p[f+ce]+=Te,re.k>1&&(t[ae+ce]-=me*(1-W),p[ae+ce]-=Te*(1-W)),re.k>0&&(t[ae+3+ce]-=me*W,p[ae+3+ce]-=Te*W)}}for(let l=0;l<2;l++)D[(n*ee+r)*Z+l]=D[(n*ee+r)*Z+2]}}for(let n=0;n<ee;n++){for(let r of _.fields)for(let s=3;s<Z;s++){let i=(n*Z+s)*3,l=[t[i],t[i+1],t[i+2]],f=M[s]*.5,y=r(l);if(y>=f)continue;let I=.4,N=le([r([l[0]+I,l[1],l[2]])-r([l[0]-I,l[1],l[2]]),r([l[0],l[1]+I,l[2]])-r([l[0],l[1]-I,l[2]]),r([l[0],l[1],l[2]+I])-r([l[0],l[1],l[2]-I])]);for(let T=0;T<3;T++)t[i+T]+=N[T]*(f-y)*.6,p[i+T]+=(t[i+T]-p[i+T])*.12}for(let r=0;r<4;r++)for(let s=2;s<Z;s++){let i=(n*Z+s)*3;s>2&&O(i-6,i,Q*1.91,s>3?.5:1,!0),O(i-3,i,Q,s>2?.5:1,!1)}for(let r=2;r<Z;r++){let s=(n*Z+r)*3,i=t[s],l=t[s+1],f=t[s+2];O(s-3,s,Q,1,!1),p[s]+=t[s]-i,p[s+1]+=t[s+1]-l,p[s+2]+=t[s+2]-f}}if(h)for(let n=0;n<o*3;n++)b[n]+=((t[n]-p[n])/Ge-b[n])*.35}function O(a,h,x,d,n){let r=t[h]-t[a],s=t[h+1]-t[a+1],i=t[h+2]-t[a+2],l=Math.sqrt(r*r+s*s+i*i)+1e-6;if(n&&l>=x)return;let f=(x-l)/l,y=f*d,I=f*(1-d);t[h]+=r*y,t[h+1]+=s*y,t[h+2]+=i*y,I&&(t[a]-=r*I,t[a+1]-=s*I,t[a+2]-=i*I)}function E(a,h){for(let f=L.length-1;f>=0;f--){let y=L[f];y.b>=0&&!y.met&&F[y.a*ee+y.b]<-3.2&&a-y.start>.25&&(y.met=!0,C[y.a]=C[y.b]=.7,y.kind==="nudge"&&!y.answer&&e()<.7*h&&L.push({kind:e()<.35?"twine":"nudge",a:y.b,b:y.a,start:a+Y(.5,1.1),time:Y(1.5,2.4)+(e()<.3?1.5:0),seed:e(),answer:!0})),a-y.start>y.time&&L.splice(f,1)}if(a<oe||h<=0||(oe=a+Y(.7,2.1)/Math.max(.25,h),L.length>4))return;let x=new Set(L.flatMap(f=>[f.a,f.b])),d=g.map((f,y)=>y).filter(f=>!x.has(f));if(!d.length)return;let n=d[Math.floor(e()*d.length)],r=e(),s=-1,i=26;for(let f of d)if(f!==n){let y=Math.min(F[n*ee+f],F[f*ee+n])+Y(0,9);y<i&&(i=y,s=f)}if(r<.12){A=a,K=e()<.5?1:-1;return}if(s<0||r<.25){L.push({kind:"curl",a:n,b:-1,start:a,time:Y(2,3.6),seed:e()});return}let l=r<.52?"nudge":r<.72?"twine":r<.87?"stroke":"chase";L.push({kind:l,a:n,b:s,start:a,time:l==="twine"?Y(4.4,7):l==="nudge"?Y(1.5,2.6):Y(2.8,4.6),seed:e()})}let S=(a,h)=>{if(h<1||h>=ue)return J(a,h);let x=J(a,h-1),d=J(a,h),n=J(a,h+1);return[0,1,2].map(r=>d[r]*.5+(x[r]+n[r])*.25)};function z(){for(let a=0;a<ee;a++){let h=Array.from({length:Z},(r,s)=>S(a,s)),x=le(de(h[1],h[0])),d=le(ze(x,[.31,.2,.93]));a%2&&(d=[-d[0],-d[1],-d[2]]);let n=Array.from({length:ee},(r,s)=>s).filter(r=>r!==a).sort((r,s)=>Math.min(F[a*ee+r],F[r*ee+a])-Math.min(F[a*ee+s],F[s*ee+a])).slice(0,3);for(let r=0;r<3;r++)P[a*3+r]=n[r];for(let r=0;r<Z;r++){let s=le(de(h[Math.min(ue,r+1)],h[Math.max(0,r-1)]));d=le(Xe(tt(x,s),d)),x=s;let i=f=>((a*4+f)*Z+r)*4,l=(a*Z+r)*3;V.set([...h[r],M[r]],i(0)),V.set([d[0],d[1],d[2],R[a]],i(1)),V.set([b[l],b[l+1],b[l+2],0],i(2)),V.set([...n.map(f=>D[(a*ee+f)*Z+r]),0],i(3))}}}return{texture:V,friends:P,plays:L,near:F,touch:C,configure(a){_={..._,...a},Q=_.length/ue,M.forEach((h,x)=>M[x]=$e(x/ue)*_.full)},get setup(){return _},update(a,h,x,d={}){let n=d.energy??1,r=d.lively??1;if(h.forEach((s,i)=>ie[i]=s),se=le(x),!c){G(0,r),t.set(w),p.set(w),c=!0;for(let s=0;s<150;s++)j([0,0,0],!1)}for(te+=Math.min(.05,Math.max(0,a));te>=Ge;)te-=Ge,q+=Ge,Math.round(q/Ge)%4===0&&E(q,n),G(q,r,d.hand),j(d.force??[0,0,0],te<Ge);for(let s=0;s<ee;s++)C[s]*=Math.exp(-a*1.3),R[s]+=(C[s]-R[s])*(1-Math.exp(-a*7));z()},clash(){let a=0;for(let h=0;h<ee;h++)for(let x=0;x<ee;x++)if(h!==x)for(let d=6;d<Z;d++){let n=J(h,d),r=u(n[0],n[1],n[2],x,5)+re.r;a=Math.max(a,(M[d]+re.r)*.46-r)}return a},distance(a){let h=99;for(let x=0;x<ee;x++)for(let d=1;d<ue-1;d+=3){let n=(x*Z+d)*3,r=(x*Z+Math.min(ue,d+3))*3,s=t[r]-t[n],i=t[r+1]-t[n+1],l=t[r+2]-t[n+2],f=((a[0]-t[n])*s+(a[1]-t[n+1])*i+(a[2]-t[n+2])*l)/(s*s+i*i+l*l+1e-6);f=f<0?0:f>1?1:f;let y=Math.hypot(a[0]-t[n]-s*f,a[1]-t[n+1]-i*f,a[2]-t[n+2]-l*f)-M[Math.min(ue,d+Math.round(3*f))]*.8;y<h&&(h=y)}return h},contacts(a){let h=[];for(let x=0;x<ee;x++)for(let d=x+1;d<ee;d++)for(let n=5;n<Z;n++){let r=J(x,n),s=u(r[0],r[1],r[2],d,3)-M[n];s<a&&h.push({from:r,to:be([r[0],r[1],r[2]],re.n,-(re.d+re.r)),gap:s})}return h},node:J,startRipple(){A=q,K=e()<.5?1:-1},start(a,h,x,d=4){L.push({kind:a,a:h,b:x,start:q,time:d,seed:e()})}}}var pt=Array.from({length:ee},(e,o)=>{let t=(o-4)/4;return[t*4.3,31.6+(o%2?1.5:-.9)-1.5*t*t,-21.2-(o%2?.2:.9)+1.6*t*t]});var He=`
precision highp float;precision highp int;precision highp sampler2D;
uniform mat4 model,view,projection,lamp;
uniform vec3 keyDir,keyColor,skyColor,groundColor,backDir,backColor,screenL,screenR,screenDir,rightDir,upDir,glowColor;
uniform float unitSize,time,glow;
uniform sampler2D depthMap;
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=dot(i,vec3(1.,57.,113.));
return mix(mix(mix(hash(n),hash(n+1.),f.x),mix(hash(n+57.),hash(n+58.),f.x),f.y),mix(mix(hash(n+113.),hash(n+114.),f.x),mix(hash(n+170.),hash(n+171.),f.x),f.y),f.z);}
float buried(vec3 p){
vec4 c=lamp*vec4(p,1.);vec3 q=c.xyz*.5+.5;
float s=0.;
for(int i=0;i<4;i++){
vec2 o=vec2(i==0||i==3?-1.:1.,i<2?-1.:1.)*(i%2==0?.0062:.0098);
s+=max(0.,q.z-textureLod(depthMap,q.xy+o,0.).r);
}
return s*.25*LAMP_RANGE;
}
vec3 display(vec3 c){
c=max(c,0.);c=mix(c,1.-exp(-1.18*c),smoothstep(.45,1.2,c));
return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.4166667))-.055,step(.0031308,c));
}
vec3 furLight(vec3 p,vec3 N,vec3 T,vec3 albedo,float open,float deep){
vec3 V=normalize(-p),H=normalize(V+keyDir);
float nl=dot(N,keyDir),through=exp(-.22*max(0.,deep-.5)),wrap=pow(smoothstep(-.52,1.,nl),1.35);
float lit=wrap*mix(.28,1.,through);
vec3 c=albedo*keyColor*lit*.60*mix(vec3(.40,.385,.48),vec3(1.),open)*mix(vec3(.94,.92,1.10),vec3(1.),lit);
vec3 dome=mix(groundColor,skyColor,.5+.5*dot(N,upDir));
c+=albedo*dome*mix(vec3(.215,.20,.285),vec3(1.),open*open);
c+=albedo*albedo*vec3(1.0,.975,.985)*(keyColor*.085*(.4+.6*through)+.10*dome)*open;
float th=dot(normalize(T-N*.09),H),t2=dot(normalize(T+N*.16),H);
c+=keyColor*through*(.085*pow(max(0.,1.-th*th),52.)+.10*albedo*pow(max(0.,1.-t2*t2),9.))*smoothstep(-.25,.5,nl)*open*open;
float edge=pow(1.-clamp(abs(dot(N,V)),0.,1.),2.2),behind=smoothstep(.1,-.9,dot(V,keyDir));
c+=keyColor*albedo*edge*behind*through*.75*open;
c+=backColor*albedo*(.16+.84*edge)*smoothstep(-.3,.9,dot(N,backDir))*open;
float side=smoothstep(-1.,1.,1.5*dot(N,rightDir));
c+=albedo*mix(screenL,screenR,side)*smoothstep(-.35,.9,dot(N,screenDir))*(.35+.65*open);
return c;
}`,ct=`
uniform sampler2D bones;
mat4x3 joint(float j){int x=int(j+.5)*3;vec4 a=texelFetch(bones,ivec2(x%240,x/240),0),b=texelFetch(bones,ivec2((x+1)%240,x/240),0),c=texelFetch(bones,ivec2((x+2)%240,x/240),0);
return transpose(mat3x4(a,b,c));}
mat4x3 pose(vec4 j,vec4 w){mat4x3 m=joint(j.x)*w.x;if(w.y>0.)m+=joint(j.y)*w.y;if(w.z>0.)m+=joint(j.z)*w.z;if(w.w>0.)m+=joint(j.w)*w.w;return m;}
vec3 unpack(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-v.z,0.);v.x+=v.x>=0.?-t:t;v.y+=v.y>=0.?-t:t;return normalize(v);}`,bt=`
uniform vec2 screen;uniform float thicken;
out vec3 shade;
void strand(vec3 p,float far,vec3 along,float width,float taper,float side,float chance,vec3 color){
vec4 c=projection*vec4(p,1.);
vec4 e=projection*vec4(p+along*.01*max(.0001,-p.z),1.);
vec2 d=(e.xy/e.w-c.xy/c.w)*screen;
vec2 n=normalize(vec2(-d.y,d.x)+1e-6);
float px=width*unitSize*projection[1][1]*screen.y*.5/max(-far,1e-3);
float draw=max(px,1.05);
c.xy+=n*side*draw*taper/screen*c.w;
gl_Position=chance*draw>px?vec4(3.,3.,3.,1.):c;
shade=color;
}`,rt=`
uniform sampler2D tails;uniform int tail;uniform ivec3 friends;uniform vec3 friendly;
const int LAST=${Z-1};const float SEG=float(LAST);
vec4 cell(int i,int row,int k){return texelFetch(tails,ivec2(clamp(k,0,LAST),i*4+row),0);}
uniform float fullness;
${dt}
struct Place{vec3 p,t,side,v;float r,flare;vec3 u;};
Place along(int i,float s){
float f=clamp(s,0.,1.)*SEG;int k=min(int(f),LAST-1);float t=f-float(k);
vec3 b=cell(i,0,k).xyz,c=cell(i,0,k+1).xyz,a=k>0?cell(i,0,k-1).xyz:2.*b-c,d=k<LAST-1?cell(i,0,k+2).xyz:2.*c-b;
Place o;
o.p=.5*(2.*b+t*(c-a+t*(2.*a-5.*b+4.*c-d+t*(3.*(b-c)+d-a))));
o.t=normalize(.5*(c-a+t*(2.*(2.*a-5.*b+4.*c-d)+3.*t*(3.*(b-c)+d-a))));
o.p+=o.t*max(0.,s-1.)*LENGTH;
vec4 e=mix(cell(i,1,k),cell(i,1,k+1),t);
o.side=normalize(e.xyz-o.t*dot(e.xyz,o.t));o.flare=e.w;
o.v=mix(cell(i,2,k).xyz,cell(i,2,k+1).xyz,t);
o.u=mix(cell(i,3,k).xyz,cell(i,3,k+1).xyz,t);
o.r=plume(s)*fullness;return o;
}
vec4 core(int i,float u,out vec3 dir){
int k=min(int(u),LAST-1);float t=u-float(k);vec4 a=cell(i,0,k),b=cell(i,0,k+1);
dir=normalize(b.xyz-a.xyz);return mix(a,b,t);
}
vec3 meet(vec3 p,Place o,float mine,out float shut){
shut=0.;
for(int n=0;n<3;n++){
if(friendly[n]<=0.)continue;
vec3 dir;vec4 c=core(friends[n],o.u[n],dir);
vec3 q=p-c.xyz;q-=dir*clamp(dot(q,dir),-9.,9.);
float l=length(q),wide=max(c.w,1.5),theirs=l/wide;
float over=clamp((min(mine,1.1)-theirs)*friendly[n],-2.,1.);
float press=.5*(over+sqrt(over*over+.006));
p+=q/max(l,.01)*press*.52*wide;
shut=max(shut,(1.-smoothstep(.55,1.55,theirs))*friendly[n]);
}
return p;
}`;function xt(e,o){let t=(g,M)=>`#version 300 es
`+M.replaceAll("LAMP_RANGE",o.toFixed(2)).replaceAll("LENGTH","tailLength").replace("precision highp float;",`precision highp float;
#define ${g}
uniform float tailLength;
`),p=t("COAT",He+ct+bt+`
layout(location=0) in vec3 root;layout(location=1) in vec2 info;layout(location=2) in vec3 dir;layout(location=3) in float size;
layout(location=4) in vec3 bow;layout(location=5) in float thick;layout(location=6) in vec2 normal;layout(location=7) in float tone;
layout(location=8) in vec4 joints;layout(location=9) in vec4 weights;
uniform float grid;uniform vec3 wind;uniform bool whisker;
void main(){
int v=gl_VertexID,child=v/12,j=v%12;float t=float(j>>1)*.2,side=float(j&1)*2.-1.;
float seed=hash(float(gl_InstanceID)*.731+float(child)*17.3),len=size*size*12.;
vec3 n=unpack(normal),d=normalize(dir)*len,b=bow*len,r=root*grid;
vec3 tuft=vec3(noise(r*.62),noise(r*.62+31.),noise(r*.62+67.))-.5;
float furry=smoothstep(1.7,4.2,len),lock=noise(r*1.15+11.);
tuft-=n*dot(tuft,n);
d+=tuft*len*.34*furry;b+=tuft*len*.16*furry;
vec3 across=normalize(cross(d,n)+1e-5);
if(child>0){
float s=child==1?1.:-1.;
float wide=.016+.03*len+.055*(1.-smoothstep(.5,1.6,len));
r+=across*s*wide*(.5+.9*seed)+d*(seed-.5)*.5*(1.-smoothstep(.5,1.6,len));
d=d*(.74+.28*seed)+across*s*len*(.05+.14*hash(seed*91.))*(1.-.62*furry)+n*len*.09*(seed-.4);
b*=.7+.5*seed;
}
mat4x3 m=pose(joints,weights);
vec3 p=m*vec4(r,1.);mat3 q=mat3(m);
vec3 D=q*d,B=q*b,G=q*n;
float hang=whisker?0.:smoothstep(1.4,5.4,len)*.82;
D.y-=len*hang;D-=G*min(0.,dot(D,G)-.10*len*(1.-info.y));D*=len/max(length(D),.01);
float loose=min(1.,len*.28);
vec3 air=wind*(.55+.45*sin(time*2.3+r.x*.34+r.z*.22+seed*1.7))*loose*len*.16;
vec3 at=p+D*t+B*2.*t*(1.-t)+air*t*t,to=D+B*(2.-4.*t)+air*2.*t;
mat4 mv=view*model;
vec3 eye=(mv*vec4(at,1.)).xyz,T=normalize(mat3(mv)*to),Nn=normalize(mat3(mv)*G);
float streak=noise(r*vec3(2.1,2.1,1.3)+5.)*.6+noise(r*vec3(5.3,5.3,2.6)+9.)*.4;
vec3 N=normalize(Nn+T*mix(.5,.34,furry));
float open=info.x*mix(mix(.84,.34,furry),1.,smoothstep(0.,.9,t+.22*(1.-loose)))*mix(1.,.62+.55*lock,furry*.8);
vec3 white=mix(vec3(.69,.67,.785),vec3(.91,.92,.955),mix(.72,.25,furry)+mix(.28,.75,furry)*t)*mix(.86,1.04,tone)*mix(.80+.10*seed+.20*streak,.92+.12*seed,furry);
vec3 albedo=mix(white,vec3(.045,.04,.05),info.y);
if(whisker){albedo=vec3(.74,.74,.79);open=1.;}
vec3 c=furLight(eye,N,T,albedo,open,buried((model*vec4(mix(p+G*(.55+.35*min(len,2.)),at,.25+.5*furry),1.)).xyz)*(1.-.25*t));
float taper=whisker?.62-.52*t:1.-.9*t*t;
strand(eye,(mv*vec4(p,1.)).z,T,thick*.06*thicken*(whisker?1.:mix(.9,1.5,loose)),taper,side,whisker?0.:fract(seed*7.31+.13*float(child)),c);
}`),w=t("PLUME",He+rt+bt+`
layout(location=0) in vec4 seat;layout(location=1) in vec4 dir;layout(location=2) in vec4 bow;
void main(){
int v=gl_VertexID,child=v/12,j=v%12;float t=float(j>>1)*.2,edge=float(j&1)*2.-1.;
float seed=fract(seat.w+float(child)*.377+float(tail)*.1731),s0=seat.x,phi=seat.y+float(tail)*2.399,len=dir.w;
vec3 d=dir.xyz,b=bow.xyz;
if(child>0){float k=child==1?1.:-1.;phi+=k*(.05+.09*seed);s0+=(seed-.5)*.006;d*=.76+.3*seed;d.z+=k*(.10+.14*hash(seed*71.));d.y*=.86+.3*hash(seed*13.);}
vec3 o=(d*t+b*2.*t*(1.-t))*len;
Place a=along(tail,s0);
Place h=along(tail,s0+o.x*.93/tailLength);
vec3 up=cross(h.t,h.side),N=h.side*cos(phi)+up*sin(phi),W=cross(h.t,N);
float reach=s0+o.x/tailLength,pinch=1.-.80*smoothstep(.80,1.14,reach);
pinch*=fullness;float out_=(seat.z+o.y)*pinch;o.z*=pinch;
vec3 p=h.p+N*out_+W*o.z+h.t*o.x*.07;
vec3 drag=-h.v*.0105*len*t*t*(.16+.05*seed);float dl=length(drag);p+=drag*(1./(1.+dl*.42));
float shut;
vec3 before=p;p=meet(p,h,length(vec2(out_,o.z))/max(h.r,2.5),shut);
vec3 dd=(d+b*(2.-4.*t))*len;
vec3 to=h.t*dd.x+N*dd.y+W*dd.z+drag*2.*t;
mat4 mv=view*model;
vec3 eye=(mv*vec4(p,1.)).xyz,T=normalize(mat3(mv)*to),Nn=normalize(mat3(mv)*(N+h.t*.18+(p-before)*.10));
float depth=clamp(out_/h.r,0.,1.);
float lock=floor(seat.w)/7.;
float open=mix(.34,1.,smoothstep(.22,.95,depth))*(1.-.60*shut*(1.-.35*t))*(.74+.34*lock);
float sEnd=s0+o.x/tailLength;
vec3 white=mix(vec3(.66,.64,.775),vec3(.915,.93,.965),.15+.85*t)*(.91+.13*seed);
float tip=smoothstep(.50,1.06,sEnd+.07*(seed-.5));
vec3 tint=glowColor/max(.001,max(glowColor.r,max(glowColor.g,glowColor.b)));
vec3 albedo=mix(white,white*mix(vec3(1.),tint,.24),tip*min(1.,glow));
vec3 c=furLight(eye,normalize(Nn+T*.25),T,albedo,open,buried((model*vec4(p,1.)).xyz)*(1.-.3*t));
float pulse=.82+.18*sin(time*1.4+float(tail)*1.9);
vec3 shine=mix(glowColor,vec3(dot(glowColor,vec3(.33))),.22);
c+=shine*glow*tip*tip*(.25+.75*t)*(pulse*.20+.70*h.flare)*(.45+.55*open);
strand(eye,(mv*vec4(a.p,1.)).z,T,bow.w*thicken,1.-.88*t*t,edge,fract(seed*5.77),c);
}`),b=t("SKIN",He+ct+`
layout(location=0) in vec3 root;layout(location=1) in vec2 normal;layout(location=2) in vec2 info;layout(location=3) in vec3 color;layout(location=4) in vec4 joints;layout(location=5) in vec4 weights;layout(location=6) in float bare;
uniform float grid;
out float shortCoat,hidden;
out vec3 eye,N,tint,rest,gaze;out float ao;flat out int part;
void main(){
mat4x3 m=pose(joints,weights);rest=root*grid;vec3 n=unpack(normal);
vec3 p=m*vec4(rest,1.);mat4 mv=view*model;
eye=(mv*vec4(p,1.)).xyz;N=mat3(mv)*(mat3(m)*n);tint=color*color;ao=info.y;shortCoat=bare;part=int(info.x*255.+.5);
gaze=transpose(mat3(m))*(transpose(mat3(mv))*(-eye));
hidden=buried((model*vec4(p+mat3(m)*n*.6,1.)).xyz);
gl_Position=projection*vec4(eye,1.);
}`),V=t("CORE",He+rt+`
layout(location=0) in vec2 at;
out float shortCoat,hidden;
out vec3 eye,N,tint,rest,gaze;out float ao;flat out int part;
void main(){
Place o=along(tail,at.x);vec3 up=cross(o.t,o.side),n=o.side*cos(at.y)+up*sin(at.y);
float end=1.-smoothstep(.72,.97,at.x);
vec3 p=o.p+n*o.r*.47*end;float shut;p=meet(p,o,.47,shut);
mat4 mv=view*model;eye=(mv*vec4(p,1.)).xyz;N=mat3(mv)*n;
float tip=smoothstep(.76,1.02,at.x);
tint=mix(vec3(.70,.68,.80),glowColor,tip*.3*min(1.,glow));ao=.50*(1.-.5*shut);rest=vec3(at.x*90.,at.y*9.,float(tail));gaze=vec3(0.);shortCoat=0.;part=-1;hidden=buried((model*vec4(p+n*2.,1.)).xyz);
gl_Position=projection*vec4(eye,1.);
}`),P=t("SURFACE",He+`
in vec3 eye,N,tint,rest,gaze;in float ao,shortCoat,hidden;flat in int part;
uniform vec3 globeL,globeR,irisColor;uniform float pupil;
out vec4 pixel;
vec3 world(vec3 r){
float u=dot(r,upDir),s=dot(r,rightDir);
vec3 c=mix(groundColor*.5,skyColor*1.15,smoothstep(-.25,.55,u));
c+=skyColor*1.6*smoothstep(.72,.9,u);
c+=mix(screenL,screenR,.5+.5*s)*1.5*smoothstep(.72,.95,dot(r,screenDir));
return c+backColor*.8*pow(max(0.,dot(r,backDir)),18.);
}
vec3 iris(vec3 n,vec3 V,out vec3 bump){
float side=rest.x>0.?1.:-1.;vec3 c=rest.x>0.?globeL:globeR;
vec3 q=(rest-c)/1.379,axis=normalize(vec3(side*.531,.403,.745)),h=normalize(cross(vec3(0.,1.,0.),axis)),v=cross(axis,h);
float cs=dot(q,axis);
vec3 ray=refract(-normalize(gaze),normalize(q),1./1.34);
float go=max(0.,(cs-.84))/max(.12,-dot(ray,axis));
vec3 hit=q+ray*min(go,.5);
vec2 uv=vec2(dot(hit,h),dot(hit,v))/.50;float r=length(uv),a=atan(uv.y,uv.x);
vec2 slit=vec2(mix(.17,.36,pupil),mix(.52,.48,pupil));
float d=pow(pow(abs(uv.x)/slit.x,1.7)+pow(abs(uv.y)/slit.y,1.7),1./1.7);
float fib=noise(vec3(a*19.,r*2.2,3.))*.6+noise(vec3(a*47.,r*3.4,9.))*.4,coarse=noise(vec3(a*6.,r*3.,1.));
vec3 deep=irisColor*irisColor*vec3(.35,.45,.62),pale=mix(irisColor,vec3(.92,.98,1.),.55);
vec3 col=mix(irisColor*.95,deep,smoothstep(.55,.98,r));
col=mix(col,pale,(1.-smoothstep(1.,1.75,d))*.85);
col*=.52+.92*fib*fib+.28*coarse;
col+=pale*.34*smoothstep(.62,.86,fib)*(1.-smoothstep(.5,.95,r));
col*=smoothstep(.96,1.10,d);
float rim=smoothstep(.86,1.02,r);
col=mix(col,vec3(.012,.012,.016),rim);
col*=.62+.55*smoothstep(-.8,.9,dot(normalize(vec3(uv,.4)),vec3(.3,-.55,.3)));
bump=normalize(n+.0*V);
return col;
}
void main(){
vec3 n=normalize(N)*(gl_FrontFacing||part==3?1.:-1.),V=normalize(-eye),H=normalize(V+keyDir);
float nl=dot(n,keyDir);
if(part==3){
vec3 b;vec3 col=iris(n,V,b);
vec3 R=reflect(-V,n);float f=.03+.97*pow(1.-max(0.,dot(n,V)),5.);
float lid=mix(.42,1.,smoothstep(.75,-.35,dot(n,upDir)));
vec3 c=col*(keyColor*(.34+.5*smoothstep(-.3,.9,nl))+skyColor*.75+groundColor*.3+(screenL+screenR)*.4)*lid+col*.05;
c+=world(R)*(f*.9+.03)*mix(.45,1.,lid);
float s=max(0.,dot(n,H));c+=keyColor*(3.2*pow(s,900.)+.22*pow(s,90.));
c+=(skyColor+.3*keyColor)*.9*pow(max(0.,dot(R,normalize(upDir*.9-rightDir*.55+vec3(0.,0.,.5)))),160.);
pixel=vec4(display(c),1.);return;
}
if(part<=1){
float g=noise(rest*3.1)*.5+noise(rest*8.3)*.5;
float s=shortCoat;
vec3 c=furLight(eye,n,normalize(cross(n,upDir+.01)),mix(tint,vec3(.87,.86,.91),s*.75*(1.-smoothstep(.06,.18,tint.r-tint.b)))*mix(.66+.3*g,.95+.12*g,s),ao*mix(.72,.93,s),hidden+mix(.9,.3,s));
pixel=vec4(display(c),1.);return;
}
float gloss=part==2?38.:part==4?70.:part==5?90.:part==6?55.:part==10?60.:20.;
float wet=part==2?(rest.z>40.?.24:.08):part==4?.42:part==5?.5:part==6?.45:part==10?.25:.12;
vec3 base=tint;
if(part==2){float g=noise(rest*9.)*.6+noise(rest*21.)*.4;n=normalize(n+.13*(vec3(noise(rest*14.),noise(rest*14.+7.),noise(rest*14.+13.))-.5));base*=.7+.5*g;}
vec3 R=reflect(-V,n);float f=.04+.5*pow(1.-max(0.,dot(n,V)),4.);
float in_=part==5||part==6||part==8?.55:1.;
vec3 c=base*(keyColor*max(0.,nl*.8+.2)*(.25+.75*exp(-.22*hidden))+mix(groundColor,skyColor,.5+.5*dot(n,upDir))+.5*(screenL+screenR)*max(0.,dot(n,screenDir)))*ao*in_;
c+=(world(R)*f*wet*1.2+keyColor*wet*pow(max(0.,dot(n,H)),gloss)*1.2)*ao*in_;
pixel=vec4(display(c),1.);
}`),F=t("HAIR",`precision highp float;
in vec3 shade;out vec4 pixel;
vec3 display(vec3 c){c=max(c,0.);c=mix(c,1.-exp(-1.18*c),smoothstep(.45,1.2,c));return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.4166667))-.055,step(.0031308,c));}
void main(){pixel=vec4(display(shade),1.);}`),D=t("DSKIN",He+ct+`
layout(location=0) in vec3 root;layout(location=1) in vec2 normal;layout(location=2) in vec2 info;layout(location=3) in vec3 color;layout(location=4) in vec4 joints;layout(location=5) in vec4 weights;
uniform float grid;
void main(){gl_Position=lamp*(model*vec4(pose(joints,weights)*vec4(root*grid,1.),1.));}`),R=t("DCORE",He+rt+`
layout(location=0) in vec2 at;
void main(){Place o=along(tail,at.x);vec3 up=cross(o.t,o.side);gl_Position=lamp*(model*vec4(o.p+(o.side*cos(at.y)+up*sin(at.y))*o.r*.62,1.));}`),C=`#version 300 es
precision highp float;out vec4 pixel;void main(){pixel=vec4(1.);}`,L=t("HALO",He+rt+`
out vec2 uv;out float power;
void main(){
int i=gl_InstanceID;vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;uv=q;
vec3 a=cell(i,0,LAST).xyz,b=cell(i,0,LAST-2).xyz;float f=cell(i,1,LAST).w;power=.5+1.7*f;
vec4 e=view*model*vec4(a+normalize(a-b)*2.2,1.);e.xy+=q*(11.+6.*f)*unitSize;e.z+=4.*unitSize;gl_Position=projection*e;
}`),Y=t("HALOF",`precision highp float;
in vec2 uv;in float power;uniform vec3 glowColor;uniform float glow;out vec4 pixel;
void main(){float r=length(uv);float a=exp(-r*r*4.2)-.015;if(a<=0.)discard;pixel=vec4(glowColor*a*power*glow*.15,0.);}`);return{coatVertex:p,plumeVertex:w,skinVertex:b,coreVertex:V,surface:P,hair:F,depthSkin:D,depthCore:R,nothing:C,halo:L,haloPaint:Y}}var Lt={glowColor:[.34,.78,1.25],glow:1,iris:[.24,.74,1],pupil:.6};async function yt(e){return new Uint8Array(await new Response(new Blob([e]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer())}function nt(e,o,t,p,w=[]){let b=9+p.reduce((D,R)=>D+R,0)&-4,V=new Uint8Array(t*b),P=new DataView(V.buffer);for(let D=0;D<3;D++){let R=0;for(let C=0;C<t;C++){let L=e[o+C]|e[o+t+C]<<8;R=R+(L>>>1^-(L&1))<<16>>16,P.setInt16(C*b+2*D,R,!0)}o+=2*t}let F=6;return p.forEach((D,R)=>{for(let C=0;C<D;C++,F++){let L=0,Y=w.includes(R+1);for(let g=0;g<t;g++)L=Y?L+e[o+g]&255:e[o+g],V[g*b+F]=L;o+=t}}),{data:V,stride:b,at:o}}async function vt(e){let o=await yt(e),t=new DataView(o.buffer),p=t.getUint32(0,!0),w=JSON.parse(new TextDecoder().decode(o.subarray(4,4+p))),b=4+p,V=g=>{let M=new Float32Array(o.slice(b,b+g*4).buffer);return b+=g*4,M},P={names:w.names,count:w.joints,rest:V(w.joints*4),sit:V(w.joints*7),stand:V(w.joints*7)},F=nt(o,b,w.vertices,[2,2,3,4,4,1]);b=F.at;let D=new Uint16Array(w.triangles*3),R=0;for(let g=0;g<D.length;g++){let M=0,_=0,Q;do Q=o[b++],M+=(Q&127)*2**_,_+=7;while(Q>127);R+=M%2?-(M+1)/2:M/2,D[g]=R}let C=[3,1,3,1,2,1,1,1,4,4],L=nt(o,b,w.whiskers,C);b=L.at;let Y=[];for(let g of w.coat.slice(0,2)){let M=nt(o,b,g,C,[2]);b=M.at,Y.push(M.data)}return{head:w,bones:P,skin:F,index:D,whiskers:L.data,coat:Y}}async function Et(e,o){let t=await yt(e),p=[],w=0;for(let b of o.slice(2)){let V=nt(t,w,b,[3,1,3,1,2,1,1,1,4,4],[2]);w=V.at,p.push(V.data)}return p}function _t(e,o){let t=9173,p=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296,w=(D,R,C)=>{let L=Math.max(0,Math.min(1,(C-D)/(R-D)));return L*L*(3-2*L)},b=$e,V=360,P=Array.from({length:V},(D,R)=>({s:(R+.5)/V,a:R*2.39996%6.28319,k:.5+.42*p(),w:p()})),F=new Float32Array(e*12);for(let D=0;D<e;D++){let R=0;do R=p();while(p()*1.05>.4+.6*b(R)/9.7);let C=p()*6.28319,L=w(.74,1,R),Y=b(R)*.42*(1-.8*L),g=p()<.13,M=(b(R)-Y)*(.66+.38*Math.sqrt(p()))*(g?1.16:1),_=.4+.15*(p()-.5)+.1*w(.25,0,R),Q=M/Math.tan(_)*(.86+.3*p())*(1-.25*w(.1,0,R))+L*7.5+1;M*=1-.62*L,Q=Math.min(Q,(.985+.2*p()*p()-R)*o);let H=(p()-.5)*(M*.34+L*2.4),q=9,te=P[0];for(let A=Math.max(0,Math.floor(R*V)-24);A<Math.min(V,Math.floor(R*V)+24);A++){let K=P[A],J=Math.atan2(Math.sin(K.a-C),Math.cos(K.a-C))*b(R)*.72,ie=(K.s-R)**2*o*o*.36+J*J;ie<q&&(q=ie,te=K)}if(q<9){let A=Math.atan2(Math.sin(te.a-C),Math.cos(te.a-C))*b(R);H+=A*te.k*.8,Q+=(te.s-R)*o*te.k*.5,M*=.93+.14*te.w}if(L>0){let A=Math.floor(p()*7),K=Math.sin(A*12.9+1)*.5+.5;M+=L*(K-.35)*1.5,H+=L*Math.sin(A*4.7)*1.5,Q+=L*(K-.5)*4.5}Q=Math.max(.4,Q);let oe=Math.hypot(Q,M,H),c=Math.min(.999,M/(b(R)-Y+.01)*.8);F.set([R,C,Y,Math.floor(te.w*8)+Math.min(.999,p()),Q/oe,M/oe,H/oe,oe,-.05,.13+.07*p(),.05*(p()-.5),g?.036:.024+.016*p()],D*12)}return F}function wt(e,o,t={}){let w=t.plume??15e3,b=mt(o.bones),V=ht(t.random),P=V.setup.length,F=xt(P,190),D={},R=[];for(let[m,v,B]of[["coat",F.coatVertex,F.hair],["plume",F.plumeVertex,F.hair],["skin",F.skinVertex,F.surface],["core",F.coreVertex,F.surface],["shadeSkin",F.depthSkin,F.nothing],["shadeCore",F.depthCore,F.nothing],["halo",F.halo,F.haloPaint]]){let U=e.createProgram();for(let[X,ne]of[[e.VERTEX_SHADER,v],[e.FRAGMENT_SHADER,B]]){let ae=e.createShader(X);e.shaderSource(ae,ne),e.compileShader(ae),e.attachShader(U,ae),R.push(ae)}e.linkProgram(U),D[m]={program:U,u:{}}}let C=e.getExtension("KHR_parallel_shader_compile"),L=()=>!C||Object.values(D).every(m=>e.getProgramParameter(m.program,C.COMPLETION_STATUS_KHR)),Y=()=>{for(let[m,v]of Object.entries(D)){if(!e.getProgramParameter(v.program,e.LINK_STATUS))throw Error("Fox "+m+": "+e.getAttachedShaders(v.program)?.map(B=>e.getShaderInfoLog(B)).join(`
`)+e.getProgramInfoLog(v.program));for(let B=0;B<e.getProgramParameter(v.program,e.ACTIVE_UNIFORMS);B++){let U=e.getActiveUniform(v.program,B).name.replace("[0]","");v.u[U]=e.getUniformLocation(v.program,U)}}R.forEach(m=>e.deleteShader(m)),R.length=0},g=[],M=[],_=(m,v)=>{let B=e.createBuffer();return e.bindBuffer(m,B),e.bufferData(m,v,e.STATIC_DRAW),g.push(B),B},Q=()=>{let m=e.createVertexArray();return M.push(m),e.bindVertexArray(m),m},H=(m,v,B,U,X,ne,ae=0)=>{e.enableVertexAttribArray(m),e.vertexAttribPointer(m,v,B,U,X,ne),e.vertexAttribDivisor(m,ae)};e.bindVertexArray(null);let q=[];for(let m=0;m<3;m++)for(let v=0;v<5;v++){let B=m*12+v*2;q.push(B,B+1,B+2,B+1,B+3,B+2)}let te=_(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(q));function oe(m){let v=Q(),B=_(e.ARRAY_BUFFER,m),U=28,X=e.BYTE,ne=e.UNSIGNED_BYTE;return e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,te),H(0,3,e.SHORT,!1,U,0,1),H(2,3,X,!0,U,6,1),H(3,1,ne,!0,U,9,1),H(4,3,X,!0,U,10,1),H(5,1,ne,!0,U,13,1),H(6,2,X,!0,U,14,1),H(1,2,ne,!0,U,16,1),H(7,1,ne,!0,U,18,1),H(8,4,ne,!1,U,19,1),H(9,4,ne,!0,U,23,1),{vao:v,buffer:B}}let c=o.head.coat.reduce((m,v)=>m+v,0),A=oe(c*28),K=0,J=m=>{let v=new Uint32Array(m.slice().buffer),B=m.length/28,U=77;for(let X=B-1;X>0;X--){U=Math.imul(U,1664525)+1013904223>>>0;let ne=Math.floor(U/4294967296*(X+1));for(let ae=0;ae<7;ae++){let W=v[X*7+ae];v[X*7+ae]=v[ne*7+ae],v[ne*7+ae]=W}}return v},ie=m=>{e.bindBuffer(e.ARRAY_BUFFER,A.buffer);for(let v of m)e.bufferSubData(e.ARRAY_BUFFER,K*28,J(v)),K+=v.length/28};ie(o.coat);let se=oe(o.whiskers),re=Q();_(e.ARRAY_BUFFER,o.skin.data);{let m=o.skin.stride;H(0,3,e.SHORT,!1,m,0),H(1,2,e.BYTE,!0,m,6),H(2,2,e.UNSIGNED_BYTE,!0,m,8),H(3,3,e.UNSIGNED_BYTE,!0,m,10),H(4,4,e.UNSIGNED_BYTE,!1,m,13),H(5,4,e.UNSIGNED_BYTE,!0,m,17),H(6,1,e.UNSIGNED_BYTE,!0,m,21)}_(e.ELEMENT_ARRAY_BUFFER,o.index);let u=Q();_(e.ARRAY_BUFFER,_t(w,P)),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,te);for(let m=0;m<3;m++)H(m,4,e.FLOAT,!1,48,m*16,1);let k=Q(),G=14,j=46,O=[],E=[];for(let m=0;m<=j;m++)for(let v=0;v<G;v++)if(O.push(m/j,v/G*6.28319),m){let B=m*G+v,U=m*G+(v+1)%G;E.push(B-G,U-G,B,B,U-G,U)}_(e.ARRAY_BUFFER,new Float32Array(O)),H(0,2,e.FLOAT,!1,8,0),_(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(E));let S=Q();e.bindVertexArray(null);let z=(m,v,B,U,X)=>{let ne=e.createTexture();e.bindTexture(e.TEXTURE_2D,ne),e.texImage2D(e.TEXTURE_2D,0,B,m,v,0,U,X,null);for(let[ae,W]of[[e.TEXTURE_MIN_FILTER,e.NEAREST],[e.TEXTURE_MAG_FILTER,e.NEAREST],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,ae,W);return ne},a=768,h=Math.ceil(o.head.joints*3/240),x=new Float32Array(240*h*4),d=z(240,h,e.RGBA32F,e.RGBA,e.FLOAT),n=z(Z,ee*4,e.RGBA32F,e.RGBA,e.FLOAT),r=z(a,a,e.DEPTH_COMPONENT24,e.DEPTH_COMPONENT,e.UNSIGNED_INT),s=e.createFramebuffer(),i=e.getParameter(e.FRAMEBUFFER_BINDING);e.bindFramebuffer(e.FRAMEBUFFER,s),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,r,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),e.bindFramebuffer(e.FRAMEBUFFER,i);let l=!0,f=!1,y=!1,I=new Float32Array(ee*3),N=[0,0,0],T={rig:b,tails:V,look:{...Lt},mood:ot("sit"),get settled(){return f},get strands(){return{coat:K*3,tails:w*ee*3}},addCoat:ie,wind:N,tailRoots(){return pt.map(m=>b.point("Hips",m))},update(m,v={}){b.pose(T.mood,v.fade,m);let B=T.tailRoots();V.update(m,B,v.heading??b.dir("Hips",[0,.1,-1]),v),l=!0,y=!0},draw(m,v,B,U,X,ne,ae={},W=0){if(!y)return;if(!f){if(!ae.wait&&!L())return;Y(),f=!0}let ce=Math.hypot(B[0],B[1],B[2]),me=e.getParameter(e.FRAMEBUFFER_BINDING),Te=e.getParameter(e.VIEWPORT);if(l){l=!1,x.set(b.matrices),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,d),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,0),e.texSubImage2D(e.TEXTURE_2D,0,0,0,240,h,e.RGBA,e.FLOAT,x),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,n),e.texSubImage2D(e.TEXTURE_2D,0,0,0,Z,ee*4,e.RGBA,e.FLOAT,V.texture);for(let pe=0;pe<ee;pe++)for(let Le=0;Le<3;Le++){let fe=V.friends[pe*3+Le],Be=Math.min(V.near[pe*ee+fe],V.near[fe*ee+pe]);I[pe*3+Le]=Math.max(0,Math.min(1,(6-Be)/6))}}let we=$(B,U,ce),Ee=pe=>{let{program:Le,u:fe}=D[pe];e.useProgram(Le);let Be=(Me,Ce)=>fe[Me]&&e.uniformMatrix4fv(fe[Me],!1,Ce),xe=(Me,Ce,at=[0,0,0])=>{if(fe[Me]){let Pe=Ce??at;e.uniform3f(fe[Me],Pe[0],Pe[1],Pe[2])}},Ae=(Me,Ce)=>fe[Me]&&e.uniform1f(fe[Me],Ce),je=(Me,Ce)=>fe[Me]&&e.uniform1i(fe[Me],Ce);Be("model",B),Be("view",m),Be("projection",v),Be("lamp",we),xe("keyDir",X.keyDir),xe("keyColor",X.keyColor),xe("skyColor",X.skyColor),xe("groundColor",X.groundColor),xe("backDir",X.backDir,[0,0,-1]),xe("backColor",X.backColor),xe("screenL",X.screenL),xe("screenR",X.screenR),xe("screenDir",X.screenDir,[0,0,-1]),xe("rightDir",X.rightDir,[1,0,0]),xe("upDir",X.upDir,[0,1,0]),xe("glowColor",T.look.glowColor),xe("irisColor",T.look.iris),Ae("unitSize",ce),Ae("time",W),Ae("glow",T.look.glow),Ae("pupil",T.look.pupil),Ae("grid",o.head.scale),Ae("tailLength",P),Ae("fullness",V.setup.full),xe("wind",N),je("depthMap",3),je("bones",1),je("tails",2),fe.screen&&e.uniform2f(fe.screen,ne[0],ne[1]);let Ne=o.bones.rest,Se=b.id.GlobeL*4,Ke=b.id.GlobeR*4;return xe("globeL",[Ne[Se],Ne[Se+1],Ne[Se+2]]),xe("globeR",[Ne[Ke],Ne[Ke+1],Ne[Ke+2]]),fe},he=(pe,Le)=>{for(let fe=0;fe<ee;fe++)e.uniform1i(pe.tail,fe),pe.friends&&e.uniform3i(pe.friends,V.friends[fe*3],V.friends[fe*3+1],V.friends[fe*3+2]),pe.friendly&&e.uniform3f(pe.friendly,I[fe*3],I[fe*3+1],I[fe*3+2]),Le()};e.disable(e.BLEND),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.depthMask(!0),e.disable(e.CULL_FACE),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,null),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,d),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,n),ae.shaded||(e.bindFramebuffer(e.FRAMEBUFFER,s),e.viewport(0,0,a,a),e.clear(e.DEPTH_BUFFER_BIT),e.bindVertexArray(re),Ee("shadeSkin"),e.drawElements(e.TRIANGLES,o.index.length,e.UNSIGNED_SHORT,0),e.bindVertexArray(k),he(Ee("shadeCore"),()=>e.drawElements(e.TRIANGLES,E.length,e.UNSIGNED_SHORT,0)),e.bindFramebuffer(e.FRAMEBUFFER,me),e.viewport(Te[0],Te[1],Te[2],Te[3])),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,r),e.bindVertexArray(re),Ee("skin"),e.drawElements(e.TRIANGLES,o.index.length,e.UNSIGNED_SHORT,0),e.bindVertexArray(k),he(Ee("core"),()=>e.drawElements(e.TRIANGLES,E.length,e.UNSIGNED_SHORT,0));let Ie=ae.full??!0,De=Ie?90:30,Je=Math.min(1,ae.coat??1),et=Math.max(1,Math.round(K*Je)),Qe=Math.max(1,Math.round(w*Math.min(1,ae.tails??1))),ke=Ee("coat");e.uniform1i(ke.whisker,0),e.uniform1f(ke.thicken,1.3*Math.min(2.7,(c/et)**.85)*(Ie?1:1.75)),e.bindVertexArray(A.vao),e.drawElementsInstanced(e.TRIANGLES,De,e.UNSIGNED_SHORT,0,et),e.uniform1i(ke.whisker,1),e.uniform1f(ke.thicken,1),e.bindVertexArray(se.vao),e.drawElementsInstanced(e.TRIANGLES,30,e.UNSIGNED_SHORT,0,o.head.whiskers),ke=Ee("plume"),e.uniform1f(ke.thicken,1.25*Math.min(3,(15e3/Qe)**.85)*(Ie?1:1.75)),e.bindVertexArray(u),he(ke,()=>e.drawElementsInstanced(e.TRIANGLES,De,e.UNSIGNED_SHORT,0,Qe)),T.look.glow>0&&(Ee("halo"),e.bindVertexArray(S),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.depthMask(!1),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,ee),e.depthMask(!0),e.disable(e.BLEND));for(let pe of[3,2,1,0])e.activeTexture(e.TEXTURE0+pe),e.bindTexture(e.TEXTURE_2D,null);e.bindVertexArray(null),e.useProgram(null)},setTailLength(m){P=m,V.configure({length:m})},dispose(){g.forEach(m=>e.deleteBuffer(m)),M.forEach(m=>e.deleteVertexArray(m)),Object.values(D).forEach(m=>e.deleteProgram(m.program));for(let m of[d,n,r])e.deleteTexture(m);e.deleteFramebuffer(s)}};function $(m,v,B){let U=95*B,X=b.where("Rib"),ne=[0,1,2].map(he=>m[he]*X[0]+m[4+he]*(X[1]+14)+m[8+he]*(X[2]-14)+m[12+he]),ae=Math.hypot(...v),W=v.map(he=>he/ae),ce=Math.abs(W[1])>.95?[1,0,0]:[0,1,0],me=[ce[1]*W[2]-ce[2]*W[1],ce[2]*W[0]-ce[0]*W[2],ce[0]*W[1]-ce[1]*W[0]],Te=Math.hypot(...me);me=me.map(he=>he/Te);let we=[W[1]*me[2]-W[2]*me[1],W[2]*me[0]-W[0]*me[2],W[0]*me[1]-W[1]*me[0]],Ee=he=>-(he[0]*ne[0]+he[1]*ne[1]+he[2]*ne[2])/U;return[me[0]/U,we[0]/U,-W[0]/U,0,me[1]/U,we[1]/U,-W[1]/U,0,me[2]/U,we[2]/U,-W[2]/U,0,Ee(me),Ee(we),-Ee(W),1]}return T}var We={at:[-.001,1.189,-.416],wide:.236,high:.044};function Mt(e){let o=e.createProgram();for(let[F,D]of[[e.VERTEX_SHADER,`#version 300 es
uniform mat4 view,projection;uniform vec3 at;out vec2 p;
void main(){p=(vec2(gl_VertexID&1,gl_VertexID>>1)-.5)*vec2(${We.wide},${We.high});gl_Position=projection*view*vec4(at+vec3(p,.004),1.);}`],[e.FRAGMENT_SHADER,`#version 300 es
precision highp float;uniform sampler2D face;uniform float dim;uniform vec3 glow;in vec2 p;out vec4 pixel;
void main(){
  vec2 d=abs(p)-vec2(.102-.22*p.y,.0115);if(length(max(d,vec2(0.)))>.010)discard;
  // A mirror swaps left and right.
  vec4 c=texture(face,vec2(.5-p.x/${We.wide},.5+p.y/${We.high}));
  float horizon=1.-smoothstep(.0,.034,abs(p.y+.018));
  vec3 back=mix(vec3(.026,.05,.106),vec3(.155,.205,.28),horizon);
  pixel=vec4(mix(back,c.rgb*.94+vec3(.012,.022,.04),c.a)*(1.-.2*dim)+glow*.05,1.);
}`]]){let R=e.createShader(F);e.shaderSource(R,D),e.compileShader(R),e.attachShader(o,R),e.deleteShader(R)}e.linkProgram(o);let t=e.createTexture(),p=e.createRenderbuffer(),w=e.createFramebuffer(),b=e.createVertexArray(),V=e.getParameter(e.FRAMEBUFFER_BINDING);e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,t),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,704,128,0,e.RGBA,e.UNSIGNED_BYTE,null);for(let[F,D]of[[e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,F,D);e.bindRenderbuffer(e.RENDERBUFFER,p),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,704,128),e.bindFramebuffer(e.FRAMEBUFFER,w),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,p),e.bindFramebuffer(e.FRAMEBUFFER,V),e.bindTexture(e.TEXTURE_2D,null),e.bindRenderbuffer(e.RENDERBUFFER,null);let P;return{draw(F,D,R,C,L,Y){let g=e.getParameter(e.FRAMEBUFFER_BINDING),M=e.getParameter(e.VIEWPORT),_=e.getParameter(e.COLOR_CLEAR_VALUE),Q=We.at,H=[Q[0]-.15,Q[1]+.015,Q[2]-.27],q=[H[0]-F[0],H[1]-F[1],H[2]-F[2]],te=Math.hypot(...q);q.forEach((k,G)=>q[G]=k/te);let oe=Math.hypot(q[0],q[2]),c=[q[2]/oe,0,-q[0]/oe],A=[q[1]*c[2]-q[2]*c[1],q[2]*c[0]-q[0]*c[2],q[0]*c[1]-q[1]*c[0]],K=k=>-(k[0]*H[0]+k[1]*H[1]+k[2]*H[2]),J=[c[0],A[0],q[0],0,c[1],A[1],q[1],0,c[2],A[2],q[2],0,K(c),K(A),K(q),1],ie=te/.078,se=.03,re=4,u=[ie*128/704,0,0,0,0,ie,0,0,0,0,(re+se)/(se-re),-1,0,0,2*re*se/(se-re),0];e.bindFramebuffer(e.FRAMEBUFFER,w),e.viewport(0,0,704,128),e.depthMask(!0),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),D(J,u,[704,128]),e.bindFramebuffer(e.FRAMEBUFFER,g),e.viewport(M[0],M[1],M[2],M[3]),e.clearColor(_[0],_[1],_[2],_[3]),P??=["view","projection","at","face","dim","glow"].map(k=>e.getUniformLocation(o,k)),e.useProgram(o),e.bindVertexArray(b),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,t),e.generateMipmap(e.TEXTURE_2D),e.uniformMatrix4fv(P[0],!1,R),e.uniformMatrix4fv(P[1],!1,C),e.uniform3f(P[2],Q[0],Q[1],Q[2]),e.uniform1i(P[3],0),e.uniform1f(P[4],L),e.uniform3f(P[5],Y[0],Y[1],Y[2]),e.disable(e.BLEND),e.enable(e.DEPTH_TEST),e.disable(e.CULL_FACE),e.drawArrays(e.TRIANGLE_STRIP,0,4),e.bindTexture(e.TEXTURE_2D,null),e.bindVertexArray(null),e.useProgram(null)},dispose(){e.deleteProgram(o),e.deleteTexture(t),e.deleteRenderbuffer(p),e.deleteFramebuffer(w),e.deleteVertexArray(b)}}}var Oe=25;function Rt(e,o,t){let p=e.createProgram();for(let[M,_]of[[e.VERTEX_SHADER,`#version 300 es
layout(location=0) in vec3 at;layout(location=1) in float shade;uniform mat4 view,projection;out float s;
void main(){s=shade;vec4 e=view*vec4(at,1.);e.xyz*=1.-.022/max(.3,length(e.xyz));gl_Position=projection*e;}`],[e.FRAGMENT_SHADER,`#version 300 es
precision highp float;in float s;out vec4 pixel;
void main(){float a=clamp(s,0.,1.);pixel=vec4(mix(vec3(1.),vec3(.30,.255,.27),a*a*(3.-2.*a)*.5+a*.5),1.);}`]]){let Q=e.createShader(M);e.shaderSource(Q,_),e.compileShader(Q),e.attachShader(p,Q),e.deleteShader(Q)}e.linkProgram(p);let w=[],b=0,V=0,P=0,F=new Float32Array(0),D=0,R=e.createVertexArray(),C=e.createBuffer(),L=e.createBuffer(),Y=e.createBuffer(),g=(M,_)=>{for(let Q=0;Q<6;Q++){let H=o(M),q=H-_,te=.002,oe=[o([M[0]+te,M[1],M[2]])-H,o([M[0],M[1]+te,M[2]])-H,o([M[0],M[1],M[2]+te])-H],c=Ue(oe)||1;M=[M[0]-oe[0]/c*q,M[1]-oe[1]/c*q,M[2]-oe[2]/c*q]}return M};return{lay(M,_,Q){let H=[];M.forEach((oe,c)=>{if(!c)return H.push(oe);let A=M[c-1],K=Math.max(1,Math.round(Math.hypot(oe[0]-A[0],oe[1]-A[1])/.035));for(let J=1;J<=K;J++)H.push([A[0]+(oe[0]-A[0])*J/K,A[1]+(oe[1]-A[1])*J/K])}),b=H.length,w=[],P=0;for(let[oe,c]of H)for(let A=0;A<Oe;A++)w.push(g([_+(A/(Oe-1)*2-1)*Q,oe,c],oe>M[2][0]+.015?.055:.002));F=new Float32Array(w.length);let q=[];for(let oe=1;oe<b;oe++)for(let c=1;c<Oe;c++){let A=(oe-1)*Oe+c-1,K=A+1,J=oe*Oe+c-1,ie=J+1;q.push(A,K,J,J,K,ie)}D=q.length;let te=e.getParameter(e.VERTEX_ARRAY_BINDING);e.bindVertexArray(R),e.bindBuffer(e.ARRAY_BUFFER,C),e.bufferData(e.ARRAY_BUFFER,new Float32Array(w.flat()),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,3,e.FLOAT,!1,0,0),e.bindBuffer(e.ARRAY_BUFFER,L),e.bufferData(e.ARRAY_BUFFER,F,e.DYNAMIC_DRAW),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,1,e.FLOAT,!1,0,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,Y),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(q),e.STATIC_DRAW),e.bindVertexArray(te)},feel(M,_,Q){let H=P<1,q=H?1:3;V=(V+1)%q,P=1;for(let te=V;te<w.length;te+=q){let oe=Q(w[te]),c=1;for(let[se,re,u]of M){let k=de(re,se),G=de(oe,se),j=Math.max(0,Math.min(1,Fe(G,k)/(Fe(k,k)+1e-6))),O=Math.max(0,Math.hypot(G[0]-k[0]*j,G[1]-k[1]*j,G[2]-k[2]*j)-u);c*=1-.6*Math.exp(-O/8.5)}c*=1-.72*Math.exp(-Math.max(0,_(oe))/8);let A=te%Oe/(Oe-1),K=Math.floor(te/Oe)/(b-1),J=Math.min(1,Math.min(A,1-A)*7)*Math.min(1,Math.min(K,1-K)*9),ie=(1-c)*J;F[te]=H?ie:F[te]+(ie-F[te])*.7}},draw(M,_){D&&(e.useProgram(p),e.uniformMatrix4fv(e.getUniformLocation(p,"view"),!1,M),e.uniformMatrix4fv(e.getUniformLocation(p,"projection"),!1,_),e.bindVertexArray(R),e.bindBuffer(e.ARRAY_BUFFER,L),e.bufferSubData(e.ARRAY_BUFFER,0,F),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.depthMask(!1),e.disable(e.CULL_FACE),e.enable(e.BLEND),e.blendEquation(e.FUNC_ADD),e.blendFuncSeparate(e.ZERO,e.SRC_COLOR,e.ZERO,e.ONE),e.drawElements(e.TRIANGLES,D,e.UNSIGNED_SHORT,0),e.depthMask(!0),e.disable(e.BLEND),e.bindVertexArray(null),e.useProgram(null))},get darkest(){return F.reduce((M,_)=>Math.max(M,_),0)},scale:t,dispose(){e.deleteProgram(p),e.deleteVertexArray(R),[C,L,Y].forEach(M=>e.deleteBuffer(M))}}}var Ye=e=>{let o=Math.max(0,Math.min(1,e));return o*o*(3-2*o)},Re=(e,o,t,p)=>Ye(e/o)*(1-Ye((e-o-t)/p));function Tt(e=Math.random){let o=(r,s)=>r+(s-r)*e(),t=-1,p=!1,w=0,b="",V=-10,P=-10,F=0,D=0,R=o(0,6.28);function C(r,s){let i=0,l=-60;return(f,y,I=!0)=>(y?(i=f+o(r,s),l=-60):f>=i&&I&&(l=f,i=f+o(r,s)),f-l)}let L=C(2.1,6.6),Y=C(3.2,8.5),g=C(3.5,7.8),M=C(15,20),_=C(10,23),Q=C(7,14),H=C(4.2,8.6),q=C(6.5,14),te=0,oe=0,c=0,A=0,K=0,J=0,ie=0,se=0,re=1,u=0,k=0,G=0,j=0,O=0,E="",S=0,z=0,a=1,h=1,x=4,d=0,n=0;return(r,s=0)=>{let i=r.t??0,l=t<0||i<t||i-t>1||r.reduced,f=l?0:i-t;t=i;let y=r.reduced?0:1;O=r.reduced?+!!r.watching:Math.min(1,Math.max(0,O+f*(r.watching?.59:-1.02)));let I=Ye((O-.075)/.925);l&&(F=D=d=n=0,V=P=-10,b="",E="",z=0,te=K=J=ie=0,u=k=G=j=0),r.passenger&&(!p||w!==r.hello)&&(V=i),p=!!r.passenger,w=r.hello;let N=i-V,T=Re(N,.56,1.28,.76)*y,$=Re(N-.67,.33,.05,.49)*y,m=r.passingCards,v=!r.watching&&!r.focusCard&&!T&&!s&&!r.reduced&&n<.05&&m&&m.length>0,B=Q(i,l,!!v);if(v&&!B){let Pe=o(1.65,3.25),it=m.filter(lt=>Math.abs(lt.x)<.82&&(lt.secondsLeft??1/0)>=Pe);it.length&&(E=it[Math.floor(e()*it.length)].key,S=i+Pe)}(!v||i>=S)&&(E="");let U=E?m?.find(Pe=>Pe.key===E):void 0;U||(E="");let X=r.focusCard??U;X&&X.key!==b&&(P=i),b=X?.key??"";let ne=1-Math.exp(-f*(r.focusCard?7:5.4));z+=(+!!X-z)*ne,F+=((X?.x??0)-F)*ne,D+=((X?.y??0)-D)*ne;let ae=L(i,l);ae||(h=r.passingSide||(e()<.5?1:-1));let W=Re(ae,.105,.055,.29)*y,ce=Y(i,l),me=Re(ce,.12,.29,.27)*Math.sin(ce*29)*y,Te=g(i,l),we=!s&&!T&&!r.focusCard,Ee=M(i,l,we&&!r.watching);n+=((we&&!r.watching?Re(Ee,.47,.82,.56):0)-n)*(1-Math.exp(-f*15));let he=_(i,l,we&&!r.watching);he||(x=o(4.5,8),a=o(.8,1));let Ie=Re(he,1.48,x,1.4)*(1-Ye(Math.abs(r.bend)/.48))*(1-I);d+=(Ie-d)*(1-Math.exp(-f*6));let De=y*(1-Math.max(T,n,s)),Je=De*((X?.34:0)+.66*Re(i-P,.2,.28,.63)),et=Math.sin(i*(2*Math.PI/4.5)+R)*y,Qe=d*Ye((he-.64)/1.65)*a*(1-.34*Math.max(T,n,s,z*.5)),ke=we&&!r.watching&&!X&&n<.05,pe=H(i,l,ke&&z<.08);pe||(te=te&&e()<.78?-te:e()<.5?-1:1,oe=te<0?o(.68,1.01):o(.49,.78),c=o(.48,1.55),A=o(-.06,.105));let Le=Re(pe,.74,c,1.04),fe=.045*Math.sin(i*1.14+R)+.028*Math.sin(i*.56),Be=te*oe*Le*(1-.11*Ye(pe-.76)),xe=ke?Be+fe+.21*r.bend:0;K+=(xe-K)*(1-Math.exp(-f*(ke?6:9))),J+=(K-J)*(1-Math.exp(-f*3.3));let Ae=1-Math.exp(-f*11);u+=(F*.68-z*.16-u)*Ae,k+=(D*.21-k)*Ae,G+=(F*.123-G)*Ae,j+=(K-j)*Ae;let je=j*De,Ne=q(i,l,we&&!r.watching&&n<.1);Ne||(se=o(.76,1.14)*(e()<.5?-1:1),re=o(.76,1.18));let Se=Ne*re,Ke=Re(Se,.44,.03,.62)-.68*Re(Se-.62,.53,.06,.7)+.26*Re(Se-1.42,.39,.02,.65);ie+=(se*Ke-ie)*(1-Math.exp(-f*5.2));let Me=ie*De,Ce=y*Math.abs(se)*(Re(Se,.39,.01,.55)+.46*Re(Se-.75,.41,.02,.6)),at=y*(.036+.084*Qe)*(Math.sin(i*.81+R)+.43*Math.sin(i*1.31))+De*(.155*J+.19*ie);return{breath:et,rest:d,greeting:T,nod:$,glance:n,quiver:me,sink:Qe,sway:at,tracking:E,wiggle:Me,lift:Ce,cinema:I,scan:je,gaze:-.31*Ye(s)*(1-T)*y,tail:y*(.72*Math.sin(i*1.09+R)+.28*Math.sin(i*1.79)),wheel:y*(.021*Math.sin(i*1.26+R)+.009*Math.sin(i*2.22)),left:.3*Je+(h<0?.43*W:0)+.16*T,right:.3*Je+(h>0?.43*W:0)+.16*T,blink:y*Math.max(Re(Te,.105,.04,.16),Re(N-.65,.31,.12,.39)),yaw:u*De,pitch:k*De+A*Math.abs(je)+.026*Me,roll:G*De-.105*je-.108*Me}}}var At=[{x:0,z:1.265},{x:-.414,z:.055},{x:.414,z:.055},{x:-.363,z:1.02},{x:.363,z:1.02}];var ve=.0118,ut=(e,o,t)=>{let p=Math.max(0,Math.min(1,(t-e)/(o-e)));return p*p*(3-2*p)},Ze=(e,o,t,p)=>{let w=[0,1,2].map(b=>Math.abs(e[b]-o[b])-t[b]+p);return Math.hypot(Math.max(w[0],0),Math.max(w[1],0),Math.max(w[2],0))+Math.min(Math.max(w[0],w[1],w[2]),0)-p},kt=e=>Math.min(Ze(e,[0,.47,-.13],[.72,.1,.29],.05),Ze([e[0],e[1],e[2]-.16*(e[1]-.8)],[0,.8,.29],[.71,.29,.085],.06),Ze(e,[0,.47,.79],[.7,.11,.28],.05),Ze([e[0],e[1],e[2]-.2*(e[1]-.8)],[0,.78,1.2],[.7,.26,.09],.06),Ze([Math.abs(e[0]),e[1],e[2]],[.95,.55,.2],[.13,.42,1.3],.05)),Vt={1:{at:[-.414,.565,.045],lean:.52,spread:1,rise:.45,length:92,tilt:.5,back:.1,out:.14,pose:"drive"},2:{at:[.414,.565,.03],lean:-.52,spread:1,rise:.45,length:92,tilt:.5,back:.1,out:-.14,pose:"sit"},3:{at:[-.43,.565,.95],lean:1,spread:.82,rise:.42,length:84,tilt:.8,back:.22,out:.62,pose:"sit"},4:{at:[.43,.565,.95],lean:-1,spread:.82,rise:.42,length:84,tilt:.8,back:.22,out:-.62,pose:"sit"}},Nt=[[.5,-.43],[.57,-.4],[.57,.14],[.6,.17],[.8,.205],[1.05,.245],[1.09,.28],[1.09,.38]],St=[[.5,.5],[.58,.53],[.58,1.05],[.61,1.075],[.78,1.11],[.99,1.155],[1.035,1.19],[1.035,1.29]];function Ct(e,o){let t=e.dim??0,p=e.solarColor??[0,0,0],w=Math.max(...p),b=e.cabin&&e.cabin[2]>0?1:0,V=1-.55*t,P=.76*V,F=!!e.solar&&w>.02,D=F?ut(.45,1.15,w):0,R=[-.45,.8,.4],C=[0,1,2].map(_=>R[_]*(1-D)+(e.solar?.[_]??0)*D),L=Math.hypot(...C)||1,Y=b?[.86,.91,.98]:[1,.97,.92],g=[.2,.27,.38],M=F?1-D:0;return{keyDir:[C[0]/L,C[1]/L,C[2]/L],keyColor:[0,1,2].map(_=>Y[_]*P*(1-.45*D-.16*M)+p[_]*(.25+.6*D)),skyColor:[.35*V,.4*V,.5*V],groundColor:[.3*V,.245*V,.215*V],backDir:F?e.solar:[.35,.25,-.9],backColor:[0,1,2].map(_=>g[_]*V*(1-.6*M)+p[_]*1.4*M),screenL:(e.screenL??[0,0,0]).map(_=>_*t*.9),screenR:(e.screenR??[0,0,0]).map(_=>_*t*.9),screenDir:e.screenDir??[0,0,-1],rightDir:e.rightDir??[1,0,0],upDir:[0,1,0]}}async function eo(e,o=Math.random){let t=await vt(await e("fox.bin")),p,w,b,V,P=!1,F,D=!1,R=1,C=0,L=-1,Y=0,g=0,M=0,_=0,Q=-10,H=0,q=0,te=0,oe=0,c=Tt(o),A=new Float32Array(16),K,J=1,ie=0,se=0,re=()=>{let E=performance.now(),S=E-se;se=E,!(S>150||S<1)&&(ie=S>23?ie+1:Math.max(0,ie-.5),ie>45&&J>.3&&(J=Math.max(.3,J*.8),ie=0))},u={eco:!1,still:!1,t:0,eye:[0,1.195,1.265],face:[-.41,1.2,-.2],film:0,near:0,next:!1,beside:0},k=(E,S)=>[S[0]-E[0]*ve,S[1]+E[1]*ve,S[2]-E[2]*ve],G=(E,S)=>[(S[0]-E[0])/ve,(E[1]-S[1])/ve,(S[2]-E[2])/ve];function j(E){A.set([-ve,0,0,0,0,ve,0,0,0,0,-ve,0,E.at[0],E.at[1],E.at[2],1]),w.lay(E.at[2]<.5?Nt:St,E.at[0],.3),b.setTailLength(E.length),b.tails.configure({rise:E.rise,lead:[E.out,1,-E.back],tilt:E.tilt,sag:.12,hook:1.9,fields:[S=>kt(k(S,E.at))/ve,S=>{let z=k(S,E.at),a=u.eye;return(Math.hypot(z[0]-a[0],(z[1]-a[1]+.12)*.8,z[2]-a[2])-.34-.12*u.beside)/ve},S=>{if(u.film<.05)return 99;let z=k(S,E.at),a=u.eye,h=a[2]-z[2];return h<.12?99:Math.max(Math.abs(z[0]-a[0])-.5*h*u.film,Math.abs(z[1]-a[1]-.13*h)-.33*h)*.88/ve},S=>u.near<.05?99:(.6+.5*(1-u.near)-k(S,E.at)[2])/ve,S=>{let z=k(S,E.at),a=u.eye,h=u.face,x=[h[0]-a[0],h[1]-a[1],h[2]-a[2]],d=Math.max(.12,Math.min(.86,((z[0]-a[0])*x[0]+(z[1]-a[1])*x[1]+(z[2]-a[2])*x[2])/(x[0]**2+x[1]**2+x[2]**2)));return(Math.hypot(z[0]-a[0]-x[0]*d,(z[1]-a[1]-x[1]*d)*.9,z[2]-a[2]-x[2]*d)-.05-(R>2?.15:.1)*d)/ve},S=>{if(R!==1||u.near<.05)return 99;let z=k(S,E.at),a=u.eye,h=We.at,x=[h[0]-a[0],h[1]-a[1],h[2]-a[2]],d=Math.max(.1,Math.min(1,((z[0]-a[0])*x[0]+(z[1]-a[1])*x[1]+(z[2]-a[2])*x[2])/(x[0]**2+x[1]**2+x[2]**2)));return(Math.hypot(z[0]-a[0]-x[0]*d,z[1]-a[1]-x[1]*d,z[2]-a[2]-x[2]*d)-.03-.11*d)/ve},S=>{let z=k(S,E.at),a=-Math.sign(E.at[0]);return u.next?(-a*z[0]-(R>2?.24:-.06))/ve:99}]})}let O={get ready(){return!!b},get fox(){return b},get share(){return J},matrix:A,state:u,update(E,S,z=()=>{}){let a=Vt[S],h=E.t;K=()=>O.update(E,S,z),u.still=E.reduced;let x=L<0||h<L||h-L>1?1/60:h-L;L=h;let d=S!==R||!C;R=S,u.eco=E.eco,u.t=h;let n=E.ride,r=At[n?.seat??0];u.eye=[r.x,1.125+(E.eye??.07),r.z];let s=r.z>.5&&S<=2?1:0;if(u.beside=r.z>.5&&S>2?1:0,g=C?g+(s-g)*(1-Math.exp(-x*2)):s,u.near=g,Y+=((E.watching?1:0)-Y)*(1-Math.exp(-x*2.2)),u.film=Y,u.next=S===1?E.passenger||!!n?.guests[0]||n?.seat===2:S===2?n?.seat!==1:S===3?!!n?.guests[2]||n?.seat===4||n?.seat===0:!!n?.guests[1]||n?.seat===3||n?.seat===0,!b)return;d&&(j(a),C=1);let i=c(E,M),l=b.mood={...ot(a.pose)},f=S===1;_!==E.glance&&(_=E.glance,Q=h,oe=1),te!==E.hello&&(te=E.hello,oe=1);let y=h-Q;M=E.reduced?0:f?ut(0,.68,y)*(1-ut(1.94,2.77,y)):0;let I=S===1||S===3?-1:1,N=[r.x-a.at[0],r.z-a.at[2]],T=Math.atan2(-N[0],-N[1]),$=Math.max(-1.75,Math.min(1.75,T)),m=-(i.scan+i.yaw)*.8+.35*i.glance*I;l.yaw=m*(1-M)+$*M+1.15*I*i.greeting,l.pitch=-i.pitch*.8+.2*i.nod+.05*i.glance+(.12+Math.atan2(u.face[1]+.04-u.eye[1],Math.hypot(N[0],N[1])))*M+(f?.02:.04)-.03*Y,l.roll=-i.roll*.8-.1*M*I+.06*i.greeting,l.eyes=[Math.max(-.5,Math.min(.5,-(i.scan+i.yaw)*.35+(T-$)*M*.6)),-i.pitch*.3],l.blink=i.blink,l.squint=.25*i.greeting+.12*i.sink;let v=ce=>.15+ce*1.6-(ce>.36?2.2*(ce-.36):0);if(l.ears=[v(i.left),v(i.right)],l.jaw=f?E.mouth??0:0,l.breath=i.breath,l.sway=-.22*i.sway,l.lean=-.1*i.sink-.12*i.cinema,f){let ce=-.31*(E.bend+i.wheel/.31);z(ce),l.steer=ce;let me=Te=>{let we=Te*1.1+ce,Ee=.207,he=Math.sin(we)*Ee,Ie=Math.cos(we)*Ee;return G([-.4205+he,.865+Ie*.936+.026,-.339-Ie*.352+.047],a.at)};l.hands=[me(-1),me(1)],l.paws=30,l.feet=[[8.6,4.6+.4*i.lift,22.5],[-8.6,4.6,22.5]],l.toes=[.16,.62,.78]}let B=E.reduced?0:f?1-.45*Y:1-.3*Y;q+=(Math.sin(h*.9)*.5+Math.sin(h*2.3+1)*.3-q)*Math.min(1,x*2);let U=(E.bend-H)/Math.max(x,.004);H=E.bend,oe*=Math.exp(-x*.9);let X=Math.sign(a.lean)||1;b.setTailLength(a.length*(1-.13*g)),b.tails.configure({lean:a.lean+X*(.12*g+Y*(S<=2?.34:.2)),spread:a.spread*(1-.1*g-.28*Y+.16*oe),tilt:a.tilt-.2*oe-.34*g,full:1-.24*g-.06*Y-.16*u.beside}),oe>.99&&b.tails.startRipple();let ne=E.reduced?0:1;b.wind[0]=.1*q*ne,b.wind[1]=.02,b.wind[2]=-.22*ne*(1+.5*q),u.face=k(b.rig.point("Skull",[0,37,38]),a.at),b.update(E.reduced?1/60:Math.min(x,.05),{energy:B,lively:E.reduced?0:1,heading:a.pose==="drive"?[0,.6,-1]:[0,.5,-1],force:[(E.bend*900+Math.max(-4,Math.min(4,U))*500)*ne,260*q*ne,(-900-500*q)*ne*(1-.5*g)]});let ae=b.rig,W=ae.where;w.feel([[W("Hips"),W("Rib"),7.6],[W("Rib"),W("Chest"),7.2],[W("HLThigh"),W("HLKnee"),4.2],[W("HRThigh"),W("HRKnee"),4.2],[W("HLKnee"),W("HLFoot"),1.9],[W("HRKnee"),W("HRFoot"),1.9],[W("FLElbow"),W("FLFoot"),1.8],[W("FRElbow"),W("FRFoot"),1.8]],b.tails.distance,ce=>G(ce,a.at))},draw(E,S,z,a,h){if(P||(V!==E&&(b?.dispose(),p?.dispose(),w?.dispose(),V=E,p=Mt(V),w=Rt(V,kt,ve),b=wt(V,t,{random:o,plume:15e3}),C=0,F&&b.addCoat(F),L=-1,K?.()),!b||!C))return;!D&&!u.eco&&(D=!0,e("fox-coat.bin").then(y=>Et(y,t.head.coat)).then(y=>{F=y,P||b?.addCoat(y)}).catch(()=>{D=!1})),u.still||re();let x=Ct(a),d=x.keyDir,n=[0,1,2].map(y=>S[y*4]*d[0]+S[y*4+1]*d[1]+S[y*4+2]*d[2]);h&&(b.look.glowColor=h);let r=Vt[R].at,s=Math.hypot(u.eye[0]-r[0],u.eye[2]-r[2]),i=V.drawingBufferWidth,l=V.drawingBufferHeight,f=Math.max(.42,Math.min(1,75e-5*z[5]*l*.5/Math.max(.35,s)));if(b.settled&&w.draw(S,z),b.draw(S,z,A,n,x,[i,l],u.eco?{coat:Math.min(1,12e4/b.strands.coat),tails:.5,full:!1,wait:u.still}:{coat:f*J,tails:f*J,wait:u.still},u.t),R===1&&b.settled){let y=(N,T)=>[0,1,2].map($=>N[$]*T[0]+N[4+$]*T[1]+N[8+$]*T[2]),I=(u.eye[1]-1.195)*.4;p.draw([u.face[0],u.face[1]+.012+I,u.face[2]],(N,T,$)=>b.draw(N,T,A,n,{...x,keyDir:y(N,n),screenDir:y(N,[0,.3,-1]),upDir:y(N,[0,1,0]),rightDir:y(N,[1,0,0]),backDir:y(N,[.5,.4,.8])},$,{coat:u.eco?.12:.3,tails:u.eco?.06:.12,full:!u.eco,shaded:!0},u.t),S,z,a.dim??0,x.screenL??[0,0,0])}},dispose(){P=!0,b?.dispose(),p?.dispose(),w?.dispose(),b=p=w=void 0}};return O}export{Ct as cabinLight,eo as cadillacFox};
/*White nine-tailed fox for ASITube.
Body, resting and sitting pose and hair roots are adapted from "London Fox" by Peter Gostev
(https://github.com/petergpt/london-fox), reshaped, recolored and regroomed.

MIT License

Copyright (c) 2026 Peter Gostev

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
