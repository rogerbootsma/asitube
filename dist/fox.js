var _e=Math.PI/180,be=(e,o,t=1)=>[e[0]+o[0]*t,e[1]+o[1]*t,e[2]+o[2]*t],he=(e,o)=>[e[0]-o[0],e[1]-o[1],e[2]-o[2]],Fe=(e,o)=>e[0]*o[0]+e[1]*o[1]+e[2]*o[2],ze=(e,o)=>[e[1]*o[2]-e[2]*o[1],e[2]*o[0]-e[0]*o[2],e[0]*o[1]-e[1]*o[0]],Ue=e=>Math.hypot(e[0],e[1],e[2]),fe=e=>{let o=Ue(e)||1;return[e[0]/o,e[1]/o,e[2]/o]},qe=(e,o,t)=>[e[0]+(o[0]-e[0])*t,e[1]+(o[1]-e[1])*t,e[2]+(o[2]-e[2])*t],Ve=(e,o)=>[e[3]*o[0]+e[0]*o[3]+e[1]*o[2]-e[2]*o[1],e[3]*o[1]-e[0]*o[2]+e[1]*o[3]+e[2]*o[0],e[3]*o[2]+e[0]*o[1]-e[1]*o[0]+e[2]*o[3],e[3]*o[3]-e[0]*o[0]-e[1]*o[1]-e[2]*o[2]],ct=e=>[-e[0],-e[1],-e[2],e[3]];function je(e,o){let t=ze([e[0],e[1],e[2]],o),p=ze([e[0],e[1],e[2]],[t[0]+e[3]*o[0],t[1]+e[3]*o[1],t[2]+e[3]*o[2]]);return[o[0]+2*p[0],o[1]+2*p[1],o[2]+2*p[2]]}function Ye(e,o,t=0){let[p,w,b,V,B,L]=[Math.cos(e*_e/2),Math.sin(e*_e/2),Math.cos(o*_e/2),Math.sin(o*_e/2),Math.cos(t*_e/2),Math.sin(t*_e/2)];return Ve(Ve([0,w,0,p],[V,0,0,b]),[0,0,L,B])}function ot(e,o){let t=ze(e,o),p=1+Fe(e,o),w=Math.hypot(t[0],t[1],t[2],p);return w<1e-5?[0,1,0,0]:[t[0]/w,t[1]/w,t[2]/w,p/w]}function ft(e,o,t){let w=e[0]*o[0]+e[1]*o[1]+e[2]*o[2]+e[3]*o[3]<0?-1:1,b=[0,0,0,0];for(let B=0;B<4;B++)b[B]=e[B]*(1-t)+o[B]*w*t;let V=Math.hypot(...b);return[b[0]/V,b[1]/V,b[2]/V,b[3]/V]}function ut(e,o=.05){let t=Math.floor(e/.85),p=e/.85-t,w=x=>{let N=Math.sin(x*127.1+11.7)*43758.5453;return N-Math.floor(N)},b=x=>{for(;w(x+500)<.36;)x--;return[(w(x)-.5)*2*o,(w(x+900)-.5)*o]},V=b(t-1),B=b(t),L=Math.min(1,p/.07),F=L*L*(3-2*L);return[V[0]+(B[0]-V[0])*F,V[1]+(B[1]-V[1])*F]}var rt=(e="sit")=>({posture:e,yaw:0,pitch:0,roll:0,eyes:[0,0],blink:0,squint:0,ears:[0,0],jaw:0,breath:0,lean:0,sway:0,steer:0}),Ft={sit:{Hips:[0,-37,0],Loin:[0,-12,0],Rib:[0,4,0],Chest:[0,4,0],Withers:[0,-8,0],Throat:[0,-6,0],Nape:[0,33,0],Skull:[0,22,0]},stand:{Hips:[0,0,0],Loin:[0,0,0],Rib:[0,0,0],Chest:[0,1,0],Withers:[0,-22,0],Throat:[0,-23,0],Nape:[0,25,0],Skull:[0,25,0]},drive:{Hips:[0,-61,0],Loin:[0,-15,0],Rib:[0,-3,0],Chest:[0,5,0],Withers:[0,2,0],Throat:[0,13,0],Nape:[0,36,0],Skull:[0,26,0]}},Dt={sit:7.2,stand:34.3,drive:7.2};function dt(e){let o=e.count,t={};e.names.forEach((c,T)=>t[c]=T);let p=[],w=[];for(let c=0;c<o;c++)p.push([e.rest[4*c],e.rest[4*c+1],e.rest[4*c+2]]),w.push(e.rest[4*c+3]);let b=c=>{for(;c>=e.names.length;)c=w[c];return e.names[c]},V=Array.from({length:o},(c,T)=>b(T)),B=p.map((c,T)=>w[T]<0?c:he(c,p[w[T]])),L=(c,T)=>[[c[7*T],c[7*T+1],c[7*T+2]],[c[7*T+3],c[7*T+4],c[7*T+5],c[7*T+6]]],F=B.map(c=>[...c]),x=B.map(()=>[0,0,0,1]),N=B.map(c=>[...c]),D=B.map(()=>[0,0,0,1]),X=new Float32Array(o*12);function W(c=0){for(let T=c;T<o;T++){let Q=w[T];if(Q<0){N[T]=F[T],D[T]=x[T];continue}D[T]=Ve(D[Q],x[T]),N[T]=be(N[Q],je(D[Q],F[T]))}}let R=/^(Hips|H[LR](Thigh|Knee|Hock|Foot|Toe))$/;function S(c,T,Q,$,se,ue){let oe=t[c],u=t[T],k=t[Q],I=Ue(B[u]),g=Ue(B[k]),O=he($,N[oe]),v=Math.min(Ue(O),(I+g)*.995);O=fe(O);let _=(I*I-g*g+v*v)/(2*v),U=Math.sqrt(Math.max(0,I*I-_*_)),n=fe(he(se,[O[0]*Fe(se,O),O[1]*Fe(se,O),O[2]*Fe(se,O)])),d=be(be(N[oe],O,_),n,U),E=be(N[oe],O,v),h=(a,r,s)=>{let i=fe(je(D[a],B[r])),l=Ve(ot(i,fe(he(s,N[a]))),D[a]);x[a]=Ve(ct(D[w[a]]),l),W(a)};h(oe,u,d),h(u,k,E),ue&&(x[k]=Ve(ct(D[u]),ue),W(k))}let q,H=0,Y=[],ee=[];function te(c,T=0,Q=0){T&&q&&q!==c.posture&&(Y=x.map(u=>[...u]),ee=F.map(u=>[...u]),H=1),q=c.posture,H=T?Math.max(0,H-Q/T):0;let $=Ft[c.posture],se=c.posture==="stand"?e.stand:e.sit;for(let u=0;u<o;u++){let k=V[u];if(u<e.names.length){let[g]=[0];if(F[u]=[B[u][0]+g,B[u][1],B[u][2]],x[u]=[0,0,0,1],c.posture!=="drive"&&/^H[LR]/.test(k)){let[O,v]=L(se,u);F[u]=O,x[u]=v}if(c.posture==="stand"&&/^F[LR]/.test(k)){let[,O]=L(se,u);x[u]=ft([0,0,0,1],O,.55)}}else if(c.posture!=="drive"&&R.test(k)){let[g,O]=L(se,u);F[u]=g,x[u]=O}else F[u]=[...B[u]],x[u]=[0,0,0,1]}for(let[u,[k,I,g]]of Object.entries($))x[t[u]]=Ye(k,I,g);if(F[t.Root]=[0,0,0],F[t.Hips]=[0,Dt[c.posture],0],c.posture==="sit"){let u=t.Loin;F[u]=[B[u][0],B[u][1]+3.4,B[u][2]]}let ue=(u,k,I,g=0)=>x[t[u]]=Ve(x[t[u]],Ye(k/_e,I/_e,g/_e));ue("Loin",c.sway*.4,-.012*c.breath+c.lean*.3,c.sway*.12),ue("Rib",c.sway*.4,.01*c.breath+c.lean*.3),ue("Chest",c.sway*.3,-.014*c.breath+c.lean*.2);let oe=[["Withers",.22],["Throat",.29],["Nape",.27],["Skull",.22]];for(let[u,k]of oe)ue(u,0,c.pitch*k);W();for(let[u,k]of oe){let I=t[u],g=c.posture==="drive"||c.posture==="sit",O=je(ct(D[I]),g?fe([0,1,u==="Skull"?0:.25]):[0,1,0]),v=Math.sin(c.yaw*k/2);x[I]=Ve(x[I],[O[0]*v,O[1]*v,O[2]*v,Math.cos(c.yaw*k/2)]),W(I)}ue("Skull",0,0,c.roll);for(let[u,k]of[["L",0],["R",1]]){let I=k?-1:1,g=c.ears[k];ue("Ear"+u,I*(.34*Math.max(0,-g)-.1*Math.max(0,g)),-.5*Math.max(0,-g)+.07*Math.max(0,g),I*(-.62*Math.max(0,-g)+.05*Math.max(0,g))),ue("EarTip"+u,0,-.16*Math.max(0,-g),I*-.2*Math.max(0,-g));let O=Math.min(1,c.blink+c.squint*.42);ue("Globe"+u,c.eyes[0],c.eyes[1]);let v=t["Globe"+u];F[v]=be(B[v],[.573*I,.225,.788],-.15*O);let _=(U,n)=>{let d=Math.sin(n/2);x[t[U+u]]=Ve(x[t[U+u]],[.7219*d,.3173*d*I,-.615*d*I,Math.cos(n/2)])};_("LidU",.68*O+.12*c.eyes[1]),_("LidL",-.22*O+.08*c.eyes[1])}ue("Jaw",0,.48*c.jaw-.035*(1-c.jaw)),W();for(let[u,k]of[["L",0],["R",1]]){let I="F"+u,g="H"+u,O=k?-1:1,v=c.hands?.[k]??(c.posture==="sit"?[O*3.9,5,23.5+(k?1.1:0)]:c.posture==="stand"?k?[-3.4,6.5,30.6]:[2.9,6.5,38.4]:void 0);if(v){let U=c.posture==="drive"?[O*.34,-1,-.25]:[O*.1,0,-1],n=c.posture==="drive"?Ve(Ye(-O*6,c.paws??18),Ye(0,0,-O*9+c.steer/_e*.55)):Ye(O*5,0);S(I+"Arm",I+"Elbow",I+"Wrist",v,U,n)}let _=c.feet?.[k];if(_){let U=fe(he(p[t[g+"Foot"]],p[t[g+"Hock"]])),n=fe(c.toes?[c.toes[0]*O,c.toes[1],c.toes[2]]:[O*.2,.3,1]);S(g+"Thigh",g+"Knee",g+"Hock",_,[O*.5,1,.3],Ve(Ye(0,0,-O*12),ot(U,n)))}}if(H>0){let u=H*H*(3-2*H);for(let k=0;k<o;k++)x[k]=ft(x[k],Y[k],u),F[k]=qe(F[k],ee[k],u)}W();for(let u=0;u<o;u++){let[k,I,g,O]=D[u],v=u*12,_=[1-2*(I*I+g*g),2*(k*I-g*O),2*(k*g+I*O),2*(k*I+g*O),1-2*(k*k+g*g),2*(I*g-k*O),2*(k*g-I*O),2*(I*g+k*O),1-2*(k*k+I*I)];for(let U=0;U<3;U++)X[v+U*4]=_[U*3],X[v+U*4+1]=_[U*3+1],X[v+U*4+2]=_[U*3+2],X[v+U*4+3]=N[u][U]-(_[U*3]*p[u][0]+_[U*3+1]*p[u][1]+_[U*3+2]*p[u][2])}}return{id:t,matrices:X,pose:te,point:(c,T)=>{let Q=t[c];return be(N[Q],je(D[Q],he(T,p[Q])))},dir:(c,T)=>je(D[t[c]],T),where:c=>N[t[c]]}}var J=9,Z=20,le=Z-1,Pe=1/120,ye=(e,o,t)=>{let p=Math.max(0,Math.min(1,(t-e)/(o-e)));return p*p*(3-2*p)},Ze=e=>(2.5+7.4*ye(.03,.45,e))*(1-.955*Math.max(0,Math.min(1,(e-.38)/.63))**1.65),ht="float plume(float s){return (2.5+7.4*smoothstep(.03,.45,s))*(1.-.955*pow(clamp((s-.38)/.63,0.,1.),1.65));}";function pt(e=Math.random){let o=J*Z,t=new Float32Array(o*3),p=new Float32Array(o*3),w=new Float32Array(o*3),b=new Float32Array(o*3),V=new Float32Array(Z*J*4*4),B=new Int32Array(J*3),L=new Float32Array(J*J).fill(99),F=new Float32Array(J*J*Z),x=new Float32Array(J),N=new Float32Array(J),D=[],X=(n,d)=>n+(d-n)*e(),W=Array.from({length:J},(n,d)=>({a:(d-4)/4,layer:d%2,p:X(0,6.28),q:X(0,6.28),w:X(.52,.74),v:X(.36,.55),curl:X(.72,1.12),reach:X(.94,1.04)})),R=Array.from({length:Z},(n,d)=>Ze(d/le)),S={length:104,spread:1.5,tilt:.5,rise:0,lead:[0,0,-1],sag:.16,hook:2.1,full:1,lean:0,fields:[]},q=S.length/le,H=0,Y=0,ee=0,te=.8,c=!1,T=-9,Q=1,$=(n,d)=>{let E=(n*Z+d)*3;return[t[E],t[E+1],t[E+2]]},se=W.map(()=>[0,0,0]),ue=[0,0,-1],oe={d:0,u:0,k:0,t:0,n:[0,0,0],r:0};function u(n,d,E,h,a=0,r=le){let s=1e9;for(let i=a;i<r;i++){let l=(h*Z+i)*3,m=t[l],y=t[l+1],G=t[l+2],C=t[l+3]-m,A=t[l+4]-y,K=t[l+5]-G,f=((n-m)*C+(d-y)*A+(E-G)*K)/(C*C+A*A+K*K+1e-6);f=f<0?0:f>1?1:f;let M=n-m-C*f,P=d-y-A*f,z=E-G-K*f,j=R[i]+(R[i+1]-R[i])*f,ie=Math.sqrt(M*M+P*P+z*z),re=ie-j;if(re<s){s=re,oe.k=i,oe.t=f,oe.r=j,oe.u=i+f;let ne=ie>1e-4?1/ie:0;oe.n[0]=M*ne,oe.n[1]=P*ne,oe.n[2]=z*ne}}return oe.d=s}function k(n,d,E,h){let a=W[n],r=E-T-.65,s=(a.a*Q+1)/2,i=Math.exp(-(((r*.8-s-d*.28)/.24)**2))*h,l=h*(.17*Math.sin(a.w*2*E+a.p-2.6*d)+.08*Math.sin(a.w*3.7*E+a.q-4.4*d))*(.25+d),m=h*(.14*Math.sin(a.v*2*E+a.q-2.1*d)+.05*Math.sin(a.v*4.6*E+a.p-3.5*d))*(.25+d),y=S.lean+a.a*S.spread*(1+.16*d)+l+.42*i*Q,G=Math.abs(a.a*S.spread)>1.2?-1:1;y+=(a.a<0||a.a===0&&a.p>3.14?-1:1)*G*a.curl*S.hook*ye(.6,1.04,d)**1.25*(1+.22*Math.sin(a.v*2.6*E+a.p)*h);let C=S.tilt+(a.layer?.2:-.1)+m-.5*i-.12*d,A=[Math.sin(y)*Math.cos(C),Math.cos(y)*Math.cos(C),-Math.sin(C)];return A[1]-=S.sag*d*d*(1+Math.abs(Math.sin(y))),fe(A)}function I(n,d,E){for(let h=0;h<J;h++){let a=se[h];for(let r=0;r<Z;r++){let s=(h*Z+r)*3;w[s]=a[0],w[s+1]=a[1],w[s+2]=a[2];let i=(r+.5)/le,l=S.rise,m=W[h],y=[S.lead[0]+m.a*.34,S.lead[1],S.lead[2]+(m.layer?.1:-.08)],G=qe(ue,l?fe(y):k(h,i,n,d),ye(0,l?.1:.3,i)),C=l?fe(qe(G,k(h,i,n,d),ye(l-.12,l+.2,i))):fe(G);a=be(a,C,q*W[h].reach)}}for(let h of D){let a=n-h.start,r=ye(0,.22,a/h.time)*(1-ye(.74,1,a/h.time));if(r<=0)continue;let{a:s,b:i,seed:l}=h,m=(G,C)=>{let A=(G*Z+C)*3;return[w[A],w[A+1],w[A+2]]},y=(G,C,A,K)=>{let f=(G*Z+C)*3;for(let M=0;M<3;M++)w[f+M]+=(A[M]-w[f+M])*K};if(h.kind==="twine"){let G=(l>.5?1:-1)*(.75+.6*l)*ye(.06,.5,a/h.time)*(1-ye(.62,.96,a/h.time)),C=[];for(let K=0;K<Z;K++)C.push(qe(m(s,K),m(i,K),.5));let A=fe(he(m(s,9),m(i,9)));for(let K=3;K<Z;K++){let f=K/le,M=fe(he(C[Math.min(le,K+1)],C[K-1]));A=fe(he(A,[M[0]*Fe(A,M),M[1]*Fe(A,M),M[2]*Fe(A,M)]));let P=ze(M,A),z=G*6.283*ye(.3,1.05,f),j=R[K]*.62,ie=[0,1,2].map(ne=>(A[ne]*Math.cos(z)+P[ne]*Math.sin(z))*j),re=r*ye(.16,.5,f);y(s,K,be(C[K],ie),re),y(i,K,be(C[K],ie,-1),re)}}else if(h.kind==="nudge"){let G=h.met?2.4:1;for(let C=4;C<Z;C++){let A=$(s,C),K=u(A[0],A[1],A[2],i),f=C/le,M=Math.max(-3,K+R[C]*.55+G);y(s,C,be(A,oe.n,-M),r*.85*ye(.3,.85,f))}}else if(h.kind==="stroke"){let G=.34+.58*(.5-.5*Math.cos(a*2.1+l*6)),C=G*le,A=Math.min(le-1,Math.floor(C)),K=qe($(i,A),$(i,A+1),C-A),f=$(s,le),M=fe(he(f,K)),P=be(K,M,Ze(G)*.62);for(let z=8;z<Z;z++){let j=z/le;y(s,z,be(P,he(m(s,z),m(s,le)),.8),r*.8*ye(.5,1,j))}}else if(h.kind==="chase"){let G=$(s,le),C=$(i,le),A=fe(he(C,G)),K=Ue(he(C,G)),f=fe(ze(A,[Math.sin(l*9),.4,Math.cos(l*9)]));for(let M=7;M<Z;M++){let P=ye(.42,1,M/le)*r;y(s,M,be(be(m(s,M),he(C,m(s,le)),.8),f,4*Math.sin(a*4)),P*.8),y(i,M,be(be(m(i,M),A,11*(1-ye(6,30,K))),f,8*Math.sin(a*2.6)),P)}}else if(h.kind==="curl"){let G=m(s,9),C=fe(he(m(s,9),m(s,7))),A=fe(ze(C,[Math.sin(l*20),.2,Math.cos(l*20)])),K=C,f=G;for(let M=10;M<Z;M++){let P=Math.cos(.36),z=Math.sin(.36),j=ze(A,K);K=fe([K[0]*P+j[0]*z,K[1]*P+j[1]*z,K[2]*P+j[2]*z]),f=be(f,K,q),y(s,M,f,r*.85)}}}if(E)for(let h=0;h<J;h++){let a=$(h,le),r=Ue(he(a,E.at)),s=(1-ye(E.reach*.5,E.reach,r))*.8;if(s<=0)continue;let i=fe(he(a,E.at)),l=be(E.at,i,5);for(let m=7;m<Z;m++){let y=(h*Z+m)*3,G=(h*Z+le)*3,C=s*ye(.42,1,m/le);for(let A=0;A<3;A++)w[y+A]+=(l[A]-w[G+A])*C*.8}}}function g(n,d){let h=[0,0,0];for(let a=0;a<J;a++)for(let r=0;r<Z;r++){let s=(a*Z+r)*3,i=r/le;if(r||h.fill(0),r<2){for(let m=0;m<3;m++)p[s+m]=t[s+m],t[s+m]=w[s+m];continue}let l=.012+.12*(1-i)**2.2;for(let m=0;m<3;m++){let y=t[s+m],G=y-p[s+m],C=h[m];h[m]=G;let A=(G+(C-G)*.3)*.945;A=Math.max(-1.7,Math.min(1.7,A)),p[s+m]=y,t[s+m]=y+A+n[m]*Pe*Pe*i+(w[s+m]-y)*l}}L.fill(99),H++;for(let a=0;a<J;a++)for(let r=0;r<J;r++){if(a===r)continue;let s=(a*Z+9)*3,i=(r*Z+9)*3;if(!(Math.hypot(t[s]-t[i],t[s+1]-t[i+1],t[s+2]-t[i+2])>S.length*1.15)){for(let l=2;l<Z;l++){let m=(a*Z+l)*3,y=(a*J+r)*Z+l,G=Math.floor(F[y]),C=(H+a+r*2+l)%7===0||G<1,A=u(t[m],t[m+1],t[m+2],r,C?1:Math.max(1,G-2),C?le:Math.min(le,G+3));F[y]=oe.u;let K=A-R[l];l>2&&K<L[a*J+r]&&(L[a*J+r]=K);let f=R[l]+oe.r,M=A+oe.r,P=f*.74,z=f*.46;if(M>=P)continue;let j=ye(.1,.34,Math.min(l,oe.u)/le),ie=((P-M)*.09+Math.max(0,z-M)*.6)*j*.5,re=(r*Z+oe.k)*3,ne=oe.t;for(let ae=0;ae<3;ae++){let ce=oe.n[ae]*ie,we=ce*.6;t[m+ae]+=ce,p[m+ae]+=we,oe.k>1&&(t[re+ae]-=ce*(1-ne),p[re+ae]-=we*(1-ne)),oe.k>0&&(t[re+3+ae]-=ce*ne,p[re+3+ae]-=we*ne)}}for(let l=0;l<2;l++)F[(a*J+r)*Z+l]=F[(a*J+r)*Z+2]}}for(let a=0;a<J;a++){for(let r of S.fields)for(let s=3;s<Z;s++){let i=(a*Z+s)*3,l=[t[i],t[i+1],t[i+2]],m=R[s]*.5,y=r(l);if(y>=m)continue;let G=.4,C=fe([r([l[0]+G,l[1],l[2]])-r([l[0]-G,l[1],l[2]]),r([l[0],l[1]+G,l[2]])-r([l[0],l[1]-G,l[2]]),r([l[0],l[1],l[2]+G])-r([l[0],l[1],l[2]-G])]);for(let A=0;A<3;A++)t[i+A]+=C[A]*(m-y)*.6,p[i+A]+=(t[i+A]-p[i+A])*.12}for(let r=0;r<4;r++)for(let s=2;s<Z;s++){let i=(a*Z+s)*3;s>2&&O(i-6,i,q*1.91,s>3?.5:1,!0),O(i-3,i,q,s>2?.5:1,!1)}for(let r=2;r<Z;r++){let s=(a*Z+r)*3,i=t[s],l=t[s+1],m=t[s+2];O(s-3,s,q,1,!1),p[s]+=t[s]-i,p[s+1]+=t[s+1]-l,p[s+2]+=t[s+2]-m}}if(d)for(let a=0;a<o*3;a++)b[a]+=((t[a]-p[a])/Pe-b[a])*.35}function O(n,d,E,h,a){let r=t[d]-t[n],s=t[d+1]-t[n+1],i=t[d+2]-t[n+2],l=Math.sqrt(r*r+s*s+i*i)+1e-6;if(a&&l>=E)return;let m=(E-l)/l,y=m*h,G=m*(1-h);t[d]+=r*y,t[d+1]+=s*y,t[d+2]+=i*y,G&&(t[n]-=r*G,t[n+1]-=s*G,t[n+2]-=i*G)}function v(n,d){for(let m=D.length-1;m>=0;m--){let y=D[m];y.b>=0&&!y.met&&L[y.a*J+y.b]<-3.2&&n-y.start>.25&&(y.met=!0,N[y.a]=N[y.b]=.7,y.kind==="nudge"&&!y.answer&&e()<.7*d&&D.push({kind:e()<.35?"twine":"nudge",a:y.b,b:y.a,start:n+X(.5,1.1),time:X(1.5,2.4)+(e()<.3?1.5:0),seed:e(),answer:!0})),n-y.start>y.time&&D.splice(m,1)}if(n<te||d<=0||(te=n+X(.7,2.1)/Math.max(.25,d),D.length>4))return;let E=new Set(D.flatMap(m=>[m.a,m.b])),h=W.map((m,y)=>y).filter(m=>!E.has(m));if(!h.length)return;let a=h[Math.floor(e()*h.length)],r=e(),s=-1,i=26;for(let m of h)if(m!==a){let y=Math.min(L[a*J+m],L[m*J+a])+X(0,9);y<i&&(i=y,s=m)}if(r<.12){T=n,Q=e()<.5?1:-1;return}if(s<0||r<.25){D.push({kind:"curl",a,b:-1,start:n,time:X(2,3.6),seed:e()});return}let l=r<.52?"nudge":r<.72?"twine":r<.87?"stroke":"chase";D.push({kind:l,a,b:s,start:n,time:l==="twine"?X(4.4,7):l==="nudge"?X(1.5,2.6):X(2.8,4.6),seed:e()})}let _=(n,d)=>{if(d<1||d>=le)return $(n,d);let E=$(n,d-1),h=$(n,d),a=$(n,d+1);return[0,1,2].map(r=>h[r]*.5+(E[r]+a[r])*.25)};function U(){for(let n=0;n<J;n++){let d=Array.from({length:Z},(r,s)=>_(n,s)),E=fe(he(d[1],d[0])),h=fe(ze(E,[.31,.2,.93]));n%2&&(h=[-h[0],-h[1],-h[2]]);let a=Array.from({length:J},(r,s)=>s).filter(r=>r!==n).sort((r,s)=>Math.min(L[n*J+r],L[r*J+n])-Math.min(L[n*J+s],L[s*J+n])).slice(0,3);for(let r=0;r<3;r++)B[n*3+r]=a[r];for(let r=0;r<Z;r++){let s=fe(he(d[Math.min(le,r+1)],d[Math.max(0,r-1)]));h=fe(je(ot(E,s),h)),E=s;let i=m=>((n*4+m)*Z+r)*4,l=(n*Z+r)*3;V.set([...d[r],R[r]],i(0)),V.set([h[0],h[1],h[2],x[n]],i(1)),V.set([b[l],b[l+1],b[l+2],0],i(2)),V.set([...a.map(m=>F[(n*J+m)*Z+r]),0],i(3))}}}return{texture:V,friends:B,plays:D,near:L,touch:N,configure(n){S={...S,...n},q=S.length/le,R.forEach((d,E)=>R[E]=Ze(E/le)*S.full)},get setup(){return S},update(n,d,E,h={}){let a=h.energy??1,r=h.lively??1;if(d.forEach((s,i)=>se[i]=s),ue=fe(E),!c){I(0,r),t.set(w),p.set(w),c=!0;for(let s=0;s<150;s++)g([0,0,0],!1)}for(ee+=Math.min(.05,Math.max(0,n));ee>=Pe;)ee-=Pe,Y+=Pe,Math.round(Y/Pe)%4===0&&v(Y,a),I(Y,r,h.hand),g(h.force??[0,0,0],ee<Pe);for(let s=0;s<J;s++)N[s]*=Math.exp(-n*1.3),x[s]+=(N[s]-x[s])*(1-Math.exp(-n*7));U()},clash(){let n=0;for(let d=0;d<J;d++)for(let E=0;E<J;E++)if(d!==E)for(let h=6;h<Z;h++){let a=$(d,h),r=u(a[0],a[1],a[2],E,5)+oe.r;n=Math.max(n,(R[h]+oe.r)*.46-r)}return n},distance(n){let d=99;for(let E=0;E<J;E++)for(let h=1;h<le-1;h+=3){let a=(E*Z+h)*3,r=(E*Z+Math.min(le,h+3))*3,s=t[r]-t[a],i=t[r+1]-t[a+1],l=t[r+2]-t[a+2],m=((n[0]-t[a])*s+(n[1]-t[a+1])*i+(n[2]-t[a+2])*l)/(s*s+i*i+l*l+1e-6);m=m<0?0:m>1?1:m;let y=Math.hypot(n[0]-t[a]-s*m,n[1]-t[a+1]-i*m,n[2]-t[a+2]-l*m)-R[Math.min(le,h+Math.round(3*m))]*.8;y<d&&(d=y)}return d},contacts(n){let d=[];for(let E=0;E<J;E++)for(let h=E+1;h<J;h++)for(let a=5;a<Z;a++){let r=$(E,a),s=u(r[0],r[1],r[2],h,3)-R[a];s<n&&d.push({from:r,to:be([r[0],r[1],r[2]],oe.n,-(oe.d+oe.r)),gap:s})}return d},node:$,startRipple(){T=Y,Q=e()<.5?1:-1},start(n,d,E,h=4){D.push({kind:n,a:d,b:E,start:Y,time:h,seed:e()})}}}var bt=Array.from({length:J},(e,o)=>{let t=(o-4)/4;return[t*4.3,31.6+(o%2?1.5:-.9)-1.5*t*t,-21.2-(o%2?.2:.9)+1.6*t*t]});var Ge=`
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
float lit=wrap*mix(.40,1.,through);
vec3 c=albedo*keyColor*lit*.60*mix(vec3(.40,.385,.48),vec3(1.),open)*mix(vec3(.94,.92,1.10),vec3(1.),lit);
vec3 dome=mix(groundColor,skyColor,.5+.5*dot(N,upDir));
c+=albedo*dome*mix(vec3(.285,.27,.365),vec3(1.),open*open);
c+=albedo*albedo*vec3(1.0,.975,.985)*(keyColor*.085*(.4+.6*through)+.10*dome)*open;
float th=dot(normalize(T-N*.09),H),t2=dot(normalize(T+N*.16),H);
c+=keyColor*through*(.085*pow(max(0.,1.-th*th),52.)+.10*albedo*pow(max(0.,1.-t2*t2),9.))*smoothstep(-.25,.5,nl)*open*open;
float edge=pow(1.-clamp(abs(dot(N,V)),0.,1.),2.2),behind=smoothstep(.1,-.9,dot(V,keyDir));
c+=keyColor*albedo*edge*behind*through*.75*open;
c+=backColor*albedo*(.16+.84*edge)*smoothstep(-.3,.9,dot(N,backDir))*open;
float side=smoothstep(-1.,1.,1.5*dot(N,rightDir));
c+=albedo*mix(screenL,screenR,side)*smoothstep(-.35,.9,dot(N,screenDir))*(.35+.65*open);
return c;
}`,lt=`
uniform sampler2D bones;
mat4x3 joint(float j){int x=int(j+.5)*3;vec4 a=texelFetch(bones,ivec2(x%240,x/240),0),b=texelFetch(bones,ivec2((x+1)%240,x/240),0),c=texelFetch(bones,ivec2((x+2)%240,x/240),0);
return transpose(mat3x4(a,b,c));}
mat4x3 pose(vec4 j,vec4 w){mat4x3 m=joint(j.x)*w.x;if(w.y>0.)m+=joint(j.y)*w.y;if(w.z>0.)m+=joint(j.z)*w.z;if(w.w>0.)m+=joint(j.w)*w.w;return m;}
vec3 unpack(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-v.z,0.);v.x+=v.x>=0.?-t:t;v.y+=v.y>=0.?-t:t;return normalize(v);}`,xt=`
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
}`,nt=`
uniform sampler2D tails;uniform int tail;uniform ivec3 friends;uniform vec3 friendly;
const int LAST=${Z-1};const float SEG=float(LAST);
vec4 cell(int i,int row,int k){return texelFetch(tails,ivec2(clamp(k,0,LAST),i*4+row),0);}
uniform float fullness;
${ht}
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
}`;function yt(e,o){let t=(W,R)=>`#version 300 es
`+R.replaceAll("LAMP_RANGE",o.toFixed(2)).replaceAll("LENGTH","tailLength").replace("precision highp float;",`precision highp float;
#define ${W}
uniform float tailLength;
`),p=t("COAT",Ge+lt+xt+`
layout(location=0) in vec3 root;layout(location=1) in vec2 info;layout(location=2) in vec3 dir;layout(location=3) in float size;
layout(location=4) in vec3 bow;layout(location=5) in float thick;layout(location=6) in vec2 normal;layout(location=7) in float tone;
layout(location=8) in vec4 joints;layout(location=9) in vec4 weights;
uniform float grid;uniform vec3 wind;uniform bool whisker;
void main(){
int v=gl_VertexID,child=v/12,j=v%12;float t=float(j>>1)*.2,side=float(j&1)*2.-1.;
float seed=hash(float(gl_InstanceID)*.731+float(child)*17.3),len=size*size*12.;
vec3 n=unpack(normal),d=normalize(dir)*len,b=bow*len,r=root*grid;
vec3 tuft=vec3(noise(r*.62),noise(r*.62+31.),noise(r*.62+67.))-.5;
float furry=whisker?0.:smoothstep(1.7,4.2,len),lock=noise(r*1.15+11.);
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
D.y-=len*hang;if(!whisker)D-=G*min(0.,dot(D,G)-.10*len*(1.-info.y));D*=len/max(length(D),.01);
float loose=min(1.,len*.28);
vec3 air=wind*(.55+.45*sin(time*2.3+r.x*.34+r.z*.22+seed*1.7))*loose*len*.16;
vec3 at=p+D*t+B*2.*t*(1.-t)+air*t*t,to=D+B*(2.-4.*t)+air*2.*t;
mat4 mv=view*model;
vec3 eye=(mv*vec4(at,1.)).xyz,T=normalize(mat3(mv)*to),Nn=normalize(mat3(mv)*G);
float streak=noise(r*vec3(2.1,2.1,1.3)+5.)*.6+noise(r*vec3(5.3,5.3,2.6)+9.)*.4;
vec3 N=normalize(Nn+T*mix(.5,.34,furry));
float open=info.x*mix(mix(.84,.50,furry),1.,smoothstep(0.,.9,t+.22*(1.-loose)))*mix(1.,.70+.45*lock,furry*.8);
vec3 white=mix(vec3(.69,.67,.785),vec3(.91,.92,.955),mix(.72,.25,furry)+mix(.28,.75,furry)*t)*mix(.86,1.04,tone)*mix(.80+.10*seed+.20*streak,.92+.12*seed,furry);
vec3 albedo=mix(white,vec3(.045,.04,.05),info.y);
if(whisker){albedo=vec3(.74,.74,.79);open=1.;}
vec3 c=furLight(eye,N,T,albedo,open,buried((model*vec4(mix(p+G*(.55+.35*min(len,2.)),at,.25+.5*furry),1.)).xyz)*(1.-.25*t));
if(whisker)c=mix(c,(keyColor*.34+skyColor*.50+groundColor*.20+(screenL+screenR)*.25)*vec3(.92,.93,1.),.72);
float taper=whisker?.62-.52*t:1.-.9*t*t;
strand(eye,(mv*vec4(p,1.)).z,T,thick*.06*thicken*(whisker?1.:mix(.9,1.5,loose)),taper,side,whisker?0.:fract(seed*7.31+.13*float(child)),c);
}`),w=t("PLUME",Ge+nt+xt+`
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
}`),b=t("SKIN",Ge+lt+`
layout(location=0) in vec3 root;layout(location=1) in vec2 normal;layout(location=2) in vec2 info;layout(location=3) in vec3 color;layout(location=4) in vec4 joints;layout(location=5) in vec4 weights;layout(location=6) in float bare;
uniform float grid;
out float shortCoat,hidden;
out vec3 eye,N,tint,rest,gaze,toLamp,toRight;out float ao;flat out int part;
void main(){
mat4x3 m=pose(joints,weights);rest=root*grid;vec3 n=unpack(normal);
vec3 p=m*vec4(rest,1.);mat4 mv=view*model;
eye=(mv*vec4(p,1.)).xyz;N=mat3(mv)*(mat3(m)*n);tint=color*color;ao=info.y;shortCoat=bare;part=int(info.x*255.+.5);
gaze=transpose(mat3(m))*(transpose(mat3(mv))*(-eye));
mat3 back=transpose(mat3(m))*transpose(mat3(mv));
toLamp=back*normalize(vec3(keyDir.xy*vec2(1.,.6)+vec2(0.,.45),.001));toRight=back*rightDir;
hidden=buried((model*vec4(p+mat3(m)*n*.6,1.)).xyz);
gl_Position=projection*vec4(eye,1.);
}`),V=t("CORE",Ge+nt+`
layout(location=0) in vec2 at;
out float shortCoat,hidden;
out vec3 eye,N,tint,rest,gaze,toLamp,toRight;out float ao;flat out int part;
void main(){
toLamp=toRight=vec3(0.);Place o=along(tail,at.x);vec3 up=cross(o.t,o.side),n=o.side*cos(at.y)+up*sin(at.y);
float end=1.-smoothstep(.72,.97,at.x);
vec3 p=o.p+n*o.r*.47*end;float shut;p=meet(p,o,.47,shut);
mat4 mv=view*model;eye=(mv*vec4(p,1.)).xyz;N=mat3(mv)*n;
float tip=smoothstep(.76,1.02,at.x);
tint=mix(vec3(.70,.68,.80),glowColor,tip*.3*min(1.,glow));ao=.50*(1.-.5*shut);rest=vec3(at.x*90.,at.y*9.,float(tail));gaze=vec3(0.);shortCoat=0.;part=-1;hidden=buried((model*vec4(p+n*2.,1.)).xyz);
gl_Position=projection*vec4(eye,1.);
}`),B=t("SURFACE",Ge+`
in vec3 eye,N,tint,rest,gaze,toLamp,toRight;in float ao,shortCoat,hidden;flat in int part;
uniform vec3 globeL,globeR,irisColor;uniform float pupil;
out vec4 pixel;
vec3 world(vec3 r){
float u=dot(r,upDir),s=dot(r,rightDir);
vec3 c=mix(groundColor*.5,skyColor*1.15,smoothstep(-.25,.55,u));
c+=skyColor*1.6*smoothstep(.72,.9,u);
c+=mix(screenL,screenR,.5+.5*s)*1.5*smoothstep(.72,.95,dot(r,screenDir));
return c+backColor*.8*pow(max(0.,dot(r,backDir)),18.);
}
uniform vec4 gazing;
const float BALL=1.66;const vec3 GAZE=vec3(0.4759,0.1908,0.8586),LH=vec3(0.8090,0.0000,-0.5878),LU=vec3(-0.1322,0.9744,-0.1820);
vec3 iris(vec3 n,vec3 V,out float lid,out float clear){
float side=rest.x>0.?1.:-1.;vec3 c=rest.x>0.?globeL:globeR,m=vec3(side,1.,1.);
vec3 q=(rest-c)*m/BALL,g=normalize(gaze*m),h=normalize(cross(vec3(0.,1.,0.),GAZE)),v=cross(GAZE,h);
float cs=dot(q,GAZE);
vec3 ray=refract(-g,normalize(q),1./1.34);
float go=max(0.,cs-.815)/max(.15,-dot(ray,GAZE));
vec3 hit=q+ray*min(go,.5);
vec2 uv=vec2(dot(hit,h),dot(hit,v))/.57;float r=length(uv),a=atan(uv.y,uv.x);
clear=1.-smoothstep(.94,1.04,r);
float w1=noise(vec3(a*3.+20.,r*3.,4.)),aa=a+.10*(w1-.5);
float fine=noise(vec3(aa*52.+300.,r*2.6,9.)),mid=noise(vec3(aa*23.+150.,r*3.2,3.)),wide=noise(vec3(aa*8.+60.,r*2.,1.));
float fibre=.50*fine+.34*mid+.16*wide;
float hole=mix(.20,.44,pupil),d=length(uv*vec2(1.06,.94))/hole;
vec3 deep=irisColor*irisColor*vec3(.10,.30,.50),pale=mix(irisColor,vec3(.62,1.,1.),.50);
vec3 col=mix(irisColor*vec3(.50,.90,1.),deep,smoothstep(.46,.93,r));
float ring=exp(-pow((r-hole-.13-.10*mid)/.15,2.));
col=mix(col,pale,ring*.62);
col*=.50+1.02*fibre*fibre+.28*fibre;
col+=pale*.34*pow(fine,5.)*(1.-smoothstep(.45,.92,r));
float pool=smoothstep(.55,-.85,uv.y+.25*uv.x*side);
col*=mix(.42,1.75,pool);
col+=pale*.20*pool*smoothstep(.95,.45,abs(r-.62)*2.4);
col*=smoothstep(.93,1.10,d);
col=mix(col,vec3(.006,.012,.030),smoothstep(.80,.97,r));
vec3 white=mix(vec3(.055,.045,.060),vec3(.20,.17,.20),smoothstep(1.05,1.9,r));
col=mix(white,col,clear);
vec2 s=vec2(dot(q,LH)+side*gazing.x,dot(q,LU)-gazing.y)*BALL-vec2(.02,.03);s=vec2(s.x*0.9455+s.y*0.3256,s.y*0.9455-s.x*0.3256);
float x=clamp(s.x/1.40,-1.,1.),e=1.-x*x,hi=.63*pow(e,.84)*(1.-.18*x),lo=-.59*pow(e,.95)*(1.+.30*x);
hi-=gazing.z*.68*BALL*(hi-lo)/1.40;
lid=mix(.20,1.,smoothstep(-.02,.52,hi-s.y))*mix(.55,1.,smoothstep(-.02,.14,s.y-lo));
return col;
}
void main(){
vec3 n=normalize(N)*(gl_FrontFacing||part==3?1.:-1.),V=normalize(-eye),H=normalize(V+keyDir);
float nl=dot(n,keyDir);
if(part==3){
float lid,clear;vec3 col=iris(n,V,lid,clear);
vec3 R=reflect(-V,n);float f=.025+.97*pow(1.-max(0.,dot(n,V)),5.);
vec3 c=col*(keyColor*(.42+.42*smoothstep(-.3,.9,nl))+skyColor*.75+groundColor*.35+(screenL+screenR)*.4)*lid+col*.20*(.35+.65*lid)*clear;
c+=world(R)*(f*.8+.018)*lid;
vec3 k=normalize(toLamp),W=normalize(gaze),B=normalize(rest-(rest.x>0.?globeL:globeR)),X=normalize(toRight),Y=normalize(k-X*dot(k,X)-W*.001);float turn=clamp(dot(k,X)*1.6,-1.,1.);vec3 M=normalize(W*.14+GAZE*vec3(rest.x>0.?1.:-1.,1.,1.)*.86),L1=normalize(M+.25*Y+.20*turn*X),L2=normalize(M-.23*Y-.20*turn*X);
float g1=dot(B,L1),g2=dot(B,L2);
c+=(keyColor*1.5+.25)*smoothstep(.9950,.9966,g1)*mix(.6,1.,lid)+keyColor*.16*smoothstep(.965,.998,g1)*lid;
c+=(skyColor*.9+.10)*smoothstep(.9972,.9990,g2)*.50;
pixel=vec4(display(c),1.);return;
}
vec3 under=tint;float inked=0.;
if(part==12){
float ink=(tint.r-.5)/2.2,soft=max(fwidth(ink),.006);inked=1.-smoothstep(-soft,soft*1.2,ink);under=mix(vec3(tint.g),vec3(.030,.022,.034),inked);
}
if(part<=1||part==12){
float g=noise(rest*3.1)*.5+noise(rest*8.3)*.5;
float s=shortCoat;
vec3 c=furLight(eye,n,normalize(cross(n,upDir+.01)),mix(under,vec3(.87,.86,.91),s*.75*(1.-smoothstep(.06,.18,under.r-under.b))*smoothstep(.10,.50,under.g))*mix(.66+.3*g,.95+.12*g,s),ao*mix(.72,.93,s),hidden+mix(.9,.3,s));
pixel=vec4(display(c),1.);return;
}
float shutMouth=(1.-smoothstep(.02,.22,gazing.w))*(part==4?1.-smoothstep(37.2,38.6,rest.z):part==5||part==6||part==8||part==10&&rest.z>33.?1.:0.);
float gloss=part==2?38.:part==4?70.:part==5?90.:part==6?55.:part==10?60.:20.;
float wet=part==2?(rest.z>40.?.24:.08):part==4?.42:part==5?.5:part==6?.45:part==10?.25:.12;
vec3 base=mix(tint,vec3(.47,.45,.54),shutMouth);wet*=1.-shutMouth;
if(part==2){float g=noise(rest*9.)*.6+noise(rest*21.)*.4;n=normalize(n+.13*(vec3(noise(rest*14.),noise(rest*14.+7.),noise(rest*14.+13.))-.5));base*=.7+.5*g;}
vec3 R=reflect(-V,n);float f=.04+.5*pow(1.-max(0.,dot(n,V)),4.);
float in_=part==5||part==6||part==8?.55:1.;
vec3 c=base*(keyColor*max(0.,nl*.8+.2)*(.25+.75*exp(-.22*hidden))+mix(groundColor,skyColor,.5+.5*dot(n,upDir))+.5*(screenL+screenR)*max(0.,dot(n,screenDir)))*ao*in_;
c+=(world(R)*f*wet*1.2+keyColor*wet*pow(max(0.,dot(n,H)),gloss)*1.2)*ao*in_;
pixel=vec4(display(c),1.);
}`),L=t("HAIR",`precision highp float;
in vec3 shade;out vec4 pixel;
vec3 display(vec3 c){c=max(c,0.);c=mix(c,1.-exp(-1.18*c),smoothstep(.45,1.2,c));return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.4166667))-.055,step(.0031308,c));}
void main(){pixel=vec4(display(shade),1.);}`),F=t("DSKIN",Ge+lt+`
layout(location=0) in vec3 root;layout(location=1) in vec2 normal;layout(location=2) in vec2 info;layout(location=3) in vec3 color;layout(location=4) in vec4 joints;layout(location=5) in vec4 weights;
uniform float grid;
void main(){gl_Position=lamp*(model*vec4(pose(joints,weights)*vec4(root*grid,1.),1.));}`),x=t("DCORE",Ge+nt+`
layout(location=0) in vec2 at;
void main(){Place o=along(tail,at.x);vec3 up=cross(o.t,o.side);gl_Position=lamp*(model*vec4(o.p+(o.side*cos(at.y)+up*sin(at.y))*o.r*.62,1.));}`),N=`#version 300 es
precision highp float;out vec4 pixel;void main(){pixel=vec4(1.);}`,D=t("HALO",Ge+nt+`
out vec2 uv;out float power;
void main(){
int i=gl_InstanceID;vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;uv=q;
vec3 a=cell(i,0,LAST).xyz,b=cell(i,0,LAST-2).xyz;float f=cell(i,1,LAST).w;power=.5+1.7*f;
vec4 e=view*model*vec4(a+normalize(a-b)*2.2,1.);e.xy+=q*(11.+6.*f)*unitSize;e.z+=4.*unitSize;gl_Position=projection*e;
}`),X=t("HALOF",`precision highp float;
in vec2 uv;in float power;uniform vec3 glowColor;uniform float glow;out vec4 pixel;
void main(){float r=length(uv);float a=exp(-r*r*4.2)-.015;if(a<=0.)discard;pixel=vec4(glowColor*a*power*glow*.15,0.);}`);return{coatVertex:p,plumeVertex:w,skinVertex:b,coreVertex:V,surface:B,hair:L,depthSkin:F,depthCore:x,nothing:N,halo:D,haloPaint:X}}var _t={glowColor:[.34,.78,1.25],glow:1,iris:[.24,.74,1],pupil:.45};async function vt(e){return new Uint8Array(await new Response(new Blob([e]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer())}function at(e,o,t,p,w=[]){let b=9+p.reduce((F,x)=>F+x,0)&-4,V=new Uint8Array(t*b),B=new DataView(V.buffer);for(let F=0;F<3;F++){let x=0;for(let N=0;N<t;N++){let D=e[o+N]|e[o+t+N]<<8;x=x+(D>>>1^-(D&1))<<16>>16,B.setInt16(N*b+2*F,x,!0)}o+=2*t}let L=6;return p.forEach((F,x)=>{for(let N=0;N<F;N++,L++){let D=0,X=w.includes(x+1);for(let W=0;W<t;W++)D=X?D+e[o+W]&255:e[o+W],V[W*b+L]=D;o+=t}}),{data:V,stride:b,at:o}}async function Et(e){let o=await vt(e),t=new DataView(o.buffer),p=t.getUint32(0,!0),w=JSON.parse(new TextDecoder().decode(o.subarray(4,4+p))),b=4+p,V=W=>{let R=new Float32Array(o.slice(b,b+W*4).buffer);return b+=W*4,R},B={names:w.names,count:w.joints,rest:V(w.joints*4),sit:V(w.joints*7),stand:V(w.joints*7)},L=at(o,b,w.vertices,[2,2,3,4,4,1]);b=L.at;let F=new Uint16Array(w.triangles*3),x=0;for(let W=0;W<F.length;W++){let R=0,S=0,q;do q=o[b++],R+=(q&127)*2**S,S+=7;while(q>127);x+=R%2?-(R+1)/2:R/2,F[W]=x}let N=[3,1,3,1,2,1,1,1,4,4],D=at(o,b,w.whiskers,N);b=D.at;let X=[];for(let W of w.coat.slice(0,2)){let R=at(o,b,W,N,[2]);b=R.at,X.push(R.data)}return{head:w,bones:B,skin:L,index:F,whiskers:D.data,coat:X}}async function wt(e,o){let t=await vt(e),p=[],w=0;for(let b of o.slice(2)){let V=at(t,w,b,[3,1,3,1,2,1,1,1,4,4],[2]);w=V.at,p.push(V.data)}return p}function Nt(e,o){let t=9173,p=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296,w=(F,x,N)=>{let D=Math.max(0,Math.min(1,(N-F)/(x-F)));return D*D*(3-2*D)},b=Ze,V=360,B=Array.from({length:V},(F,x)=>({s:(x+.5)/V,a:x*2.39996%6.28319,k:.5+.42*p(),w:p()})),L=new Float32Array(e*12);for(let F=0;F<e;F++){let x=0;do x=p();while(p()*1.05>.4+.6*b(x)/9.7);let N=p()*6.28319,D=w(.74,1,x),X=b(x)*.42*(1-.8*D),W=p()<.13,R=(b(x)-X)*(.66+.38*Math.sqrt(p()))*(W?1.16:1),S=.4+.15*(p()-.5)+.1*w(.25,0,x),q=R/Math.tan(S)*(.86+.3*p())*(1-.25*w(.1,0,x))+D*7.5+1;R*=1-.62*D,q=Math.min(q,(.985+.2*p()*p()-x)*o);let H=(p()-.5)*(R*.34+D*2.4),Y=9,ee=B[0];for(let T=Math.max(0,Math.floor(x*V)-24);T<Math.min(V,Math.floor(x*V)+24);T++){let Q=B[T],$=Math.atan2(Math.sin(Q.a-N),Math.cos(Q.a-N))*b(x)*.72,se=(Q.s-x)**2*o*o*.36+$*$;se<Y&&(Y=se,ee=Q)}if(Y<9){let T=Math.atan2(Math.sin(ee.a-N),Math.cos(ee.a-N))*b(x);H+=T*ee.k*.8,q+=(ee.s-x)*o*ee.k*.5,R*=.93+.14*ee.w}if(D>0){let T=Math.floor(p()*7),Q=Math.sin(T*12.9+1)*.5+.5;R+=D*(Q-.35)*1.5,H+=D*Math.sin(T*4.7)*1.5,q+=D*(Q-.5)*4.5}q=Math.max(.4,q);let te=Math.hypot(q,R,H),c=Math.min(.999,R/(b(x)-X+.01)*.8);L.set([x,N,X,Math.floor(ee.w*8)+Math.min(.999,p()),q/te,R/te,H/te,te,-.05,.13+.07*p(),.05*(p()-.5),W?.036:.024+.016*p()],F*12)}return L}function Mt(e,o,t={}){let w=t.plume??15e3,b=dt(o.bones),V=pt(t.random),B=V.setup.length,L=yt(B,190),F={},x=[];for(let[f,M,P]of[["coat",L.coatVertex,L.hair],["plume",L.plumeVertex,L.hair],["skin",L.skinVertex,L.surface],["core",L.coreVertex,L.surface],["shadeSkin",L.depthSkin,L.nothing],["shadeCore",L.depthCore,L.nothing],["halo",L.halo,L.haloPaint]]){let z=e.createProgram();for(let[j,ie]of[[e.VERTEX_SHADER,M],[e.FRAGMENT_SHADER,P]]){let re=e.createShader(j);e.shaderSource(re,ie),e.compileShader(re),e.attachShader(z,re),x.push(re)}e.linkProgram(z),F[f]={program:z,u:{}}}let N=e.getExtension("KHR_parallel_shader_compile"),D=()=>!N||Object.values(F).every(f=>e.getProgramParameter(f.program,N.COMPLETION_STATUS_KHR)),X=()=>{for(let[f,M]of Object.entries(F)){if(!e.getProgramParameter(M.program,e.LINK_STATUS))throw Error("Fox "+f+": "+e.getAttachedShaders(M.program)?.map(P=>e.getShaderInfoLog(P)).join(`
`)+e.getProgramInfoLog(M.program));for(let P=0;P<e.getProgramParameter(M.program,e.ACTIVE_UNIFORMS);P++){let z=e.getActiveUniform(M.program,P).name.replace("[0]","");M.u[z]=e.getUniformLocation(M.program,z)}}x.forEach(f=>e.deleteShader(f)),x.length=0},W=[],R=[],S=(f,M)=>{let P=e.createBuffer();return e.bindBuffer(f,P),e.bufferData(f,M,e.STATIC_DRAW),W.push(P),P},q=()=>{let f=e.createVertexArray();return R.push(f),e.bindVertexArray(f),f},H=(f,M,P,z,j,ie,re=0)=>{e.enableVertexAttribArray(f),e.vertexAttribPointer(f,M,P,z,j,ie),e.vertexAttribDivisor(f,re)};e.bindVertexArray(null);let Y=[];for(let f=0;f<3;f++)for(let M=0;M<5;M++){let P=f*12+M*2;Y.push(P,P+1,P+2,P+1,P+3,P+2)}let ee=S(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(Y));function te(f){let M=q(),P=S(e.ARRAY_BUFFER,f),z=28,j=e.BYTE,ie=e.UNSIGNED_BYTE;return e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,ee),H(0,3,e.SHORT,!1,z,0,1),H(2,3,j,!0,z,6,1),H(3,1,ie,!0,z,9,1),H(4,3,j,!0,z,10,1),H(5,1,ie,!0,z,13,1),H(6,2,j,!0,z,14,1),H(1,2,ie,!0,z,16,1),H(7,1,ie,!0,z,18,1),H(8,4,ie,!1,z,19,1),H(9,4,ie,!0,z,23,1),{vao:M,buffer:P}}let c=o.head.coat.reduce((f,M)=>f+M,0),T=te(c*28),Q=0,$=f=>{let M=new Uint32Array(f.slice().buffer),P=f.length/28,z=77;for(let j=P-1;j>0;j--){z=Math.imul(z,1664525)+1013904223>>>0;let ie=Math.floor(z/4294967296*(j+1));for(let re=0;re<7;re++){let ne=M[j*7+re];M[j*7+re]=M[ie*7+re],M[ie*7+re]=ne}}return M},se=f=>{e.bindBuffer(e.ARRAY_BUFFER,T.buffer);for(let M of f)e.bufferSubData(e.ARRAY_BUFFER,Q*28,$(M)),Q+=M.length/28};se(o.coat);let ue=te(o.whiskers),oe=q();S(e.ARRAY_BUFFER,o.skin.data);{let f=o.skin.stride;H(0,3,e.SHORT,!1,f,0),H(1,2,e.BYTE,!0,f,6),H(2,2,e.UNSIGNED_BYTE,!0,f,8),H(3,3,e.UNSIGNED_BYTE,!0,f,10),H(4,4,e.UNSIGNED_BYTE,!1,f,13),H(5,4,e.UNSIGNED_BYTE,!0,f,17),H(6,1,e.UNSIGNED_BYTE,!0,f,21)}S(e.ELEMENT_ARRAY_BUFFER,o.index);let u=q();S(e.ARRAY_BUFFER,Nt(w,B)),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,ee);for(let f=0;f<3;f++)H(f,4,e.FLOAT,!1,48,f*16,1);let k=q(),I=14,g=46,O=[],v=[];for(let f=0;f<=g;f++)for(let M=0;M<I;M++)if(O.push(f/g,M/I*6.28319),f){let P=f*I+M,z=f*I+(M+1)%I;v.push(P-I,z-I,P,P,z-I,z)}S(e.ARRAY_BUFFER,new Float32Array(O)),H(0,2,e.FLOAT,!1,8,0),S(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(v));let _=q();e.bindVertexArray(null);let U=(f,M,P,z,j)=>{let ie=e.createTexture();e.bindTexture(e.TEXTURE_2D,ie),e.texImage2D(e.TEXTURE_2D,0,P,f,M,0,z,j,null);for(let[re,ne]of[[e.TEXTURE_MIN_FILTER,e.NEAREST],[e.TEXTURE_MAG_FILTER,e.NEAREST],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,re,ne);return ie},n=768,d=Math.ceil(o.head.joints*3/240),E=new Float32Array(240*d*4),h=U(240,d,e.RGBA32F,e.RGBA,e.FLOAT),a=U(Z,J*4,e.RGBA32F,e.RGBA,e.FLOAT),r=U(n,n,e.DEPTH_COMPONENT24,e.DEPTH_COMPONENT,e.UNSIGNED_INT),s=e.createFramebuffer(),i=e.getParameter(e.FRAMEBUFFER_BINDING);e.bindFramebuffer(e.FRAMEBUFFER,s),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,r,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),e.bindFramebuffer(e.FRAMEBUFFER,i);let l=!0,m=!1,y=!1,G=new Float32Array(J*3),C=[0,0,0],A={rig:b,tails:V,look:{..._t},mood:rt("sit"),get settled(){return m},get strands(){return{coat:Q*3,tails:w*J*3}},addCoat:se,wind:C,tailRoots(){return bt.map(f=>b.point("Hips",f))},update(f,M={}){b.pose(A.mood,M.fade,f);let P=A.tailRoots();V.update(f,P,M.heading??b.dir("Hips",[0,.1,-1]),M),l=!0,y=!0},draw(f,M,P,z,j,ie,re={},ne=0){if(!y)return;if(!m){if(!re.wait&&!D())return;X(),m=!0}let ae=Math.hypot(P[0],P[1],P[2]),ce=e.getParameter(e.FRAMEBUFFER_BINDING),we=e.getParameter(e.VIEWPORT);if(l){l=!1,E.set(b.matrices),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,h),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,0),e.texSubImage2D(e.TEXTURE_2D,0,0,0,240,d,e.RGBA,e.FLOAT,E),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,a),e.texSubImage2D(e.TEXTURE_2D,0,0,0,Z,J*4,e.RGBA,e.FLOAT,V.texture);for(let pe=0;pe<J;pe++)for(let De=0;De<3;De++){let me=V.friends[pe*3+De],Be=Math.min(V.near[pe*J+me],V.near[me*J+pe]);G[pe*3+De]=Math.max(0,Math.min(1,(6-Be)/6))}}let Ae=K(P,z,ae),Ee=pe=>{let{program:De,u:me}=F[pe];e.useProgram(De);let Be=(Me,Ce)=>me[Me]&&e.uniformMatrix4fv(me[Me],!1,Ce),xe=(Me,Ce,it=[0,0,0])=>{if(me[Me]){let Ie=Ce??it;e.uniform3f(me[Me],Ie[0],Ie[1],Ie[2])}},ke=(Me,Ce)=>me[Me]&&e.uniform1f(me[Me],Ce),ge=(Me,Ce)=>me[Me]&&e.uniform1i(me[Me],Ce);Be("model",P),Be("view",f),Be("projection",M),Be("lamp",Ae),xe("keyDir",j.keyDir),xe("keyColor",j.keyColor),xe("skyColor",j.skyColor),xe("groundColor",j.groundColor),xe("backDir",j.backDir,[0,0,-1]),xe("backColor",j.backColor),xe("screenL",j.screenL),xe("screenR",j.screenR),xe("screenDir",j.screenDir,[0,0,-1]),xe("rightDir",j.rightDir,[1,0,0]),xe("upDir",j.upDir,[0,1,0]),xe("glowColor",A.look.glowColor),xe("irisColor",A.look.iris),ke("unitSize",ae),ke("time",ne),ke("glow",A.look.glow),ke("pupil",A.look.pupil),ke("grid",o.head.scale),ke("tailLength",B),ke("fullness",V.setup.full),xe("wind",C),ge("depthMap",3),ge("bones",1),ge("tails",2),me.screen&&e.uniform2f(me.screen,ie[0],ie[1]),me.gazing&&e.uniform4f(me.gazing,A.mood.eyes[0],A.mood.eyes[1],Math.min(1,A.mood.blink+A.mood.squint*.42),A.mood.jaw);let Ne=o.bones.rest,Se=b.id.GlobeL*4,Ke=b.id.GlobeR*4;return xe("globeL",[Ne[Se],Ne[Se+1],Ne[Se+2]]),xe("globeR",[Ne[Ke],Ne[Ke+1],Ne[Ke+2]]),me},de=(pe,De)=>{for(let me=0;me<J;me++)e.uniform1i(pe.tail,me),pe.friends&&e.uniform3i(pe.friends,V.friends[me*3],V.friends[me*3+1],V.friends[me*3+2]),pe.friendly&&e.uniform3f(pe.friendly,G[me*3],G[me*3+1],G[me*3+2]),De()};e.disable(e.BLEND),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.depthMask(!0),e.disable(e.CULL_FACE),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,null),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,h),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,a),re.shaded||(e.bindFramebuffer(e.FRAMEBUFFER,s),e.viewport(0,0,n,n),e.clear(e.DEPTH_BUFFER_BIT),e.bindVertexArray(oe),Ee("shadeSkin"),e.drawElements(e.TRIANGLES,o.index.length,e.UNSIGNED_SHORT,0),e.bindVertexArray(k),de(Ee("shadeCore"),()=>e.drawElements(e.TRIANGLES,v.length,e.UNSIGNED_SHORT,0)),e.bindFramebuffer(e.FRAMEBUFFER,ce),e.viewport(we[0],we[1],we[2],we[3])),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,r),e.bindVertexArray(oe),Ee("skin"),e.drawElements(e.TRIANGLES,o.index.length,e.UNSIGNED_SHORT,0),e.bindVertexArray(k),de(Ee("core"),()=>e.drawElements(e.TRIANGLES,v.length,e.UNSIGNED_SHORT,0));let Oe=re.full??!0,Te=Oe?90:30,et=Math.min(1,re.coat??1),tt=Math.max(1,Math.round(Q*et)),Qe=Math.max(1,Math.round(w*Math.min(1,re.tails??1))),Le=Ee("coat");e.uniform1i(Le.whisker,0),e.uniform1f(Le.thicken,1.3*Math.min(2.7,(c/tt)**.85)*(Oe?1:1.75)),e.bindVertexArray(T.vao),e.drawElementsInstanced(e.TRIANGLES,Te,e.UNSIGNED_SHORT,0,tt),e.uniform1i(Le.whisker,1),e.uniform1f(Le.thicken,1),e.bindVertexArray(ue.vao),e.drawElementsInstanced(e.TRIANGLES,30,e.UNSIGNED_SHORT,0,o.head.whiskers),Le=Ee("plume"),e.uniform1f(Le.thicken,1.25*Math.min(3,(15e3/Qe)**.85)*(Oe?1:1.75)),e.bindVertexArray(u),de(Le,()=>e.drawElementsInstanced(e.TRIANGLES,Te,e.UNSIGNED_SHORT,0,Qe)),A.look.glow>0&&(Ee("halo"),e.bindVertexArray(_),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.depthMask(!1),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,J),e.depthMask(!0),e.disable(e.BLEND));for(let pe of[3,2,1,0])e.activeTexture(e.TEXTURE0+pe),e.bindTexture(e.TEXTURE_2D,null);e.bindVertexArray(null),e.useProgram(null)},setTailLength(f){B=f,V.configure({length:f})},dispose(){W.forEach(f=>e.deleteBuffer(f)),R.forEach(f=>e.deleteVertexArray(f)),Object.values(F).forEach(f=>e.deleteProgram(f.program));for(let f of[h,a,r])e.deleteTexture(f);e.deleteFramebuffer(s)}};function K(f,M,P){let z=95*P,j=b.where("Rib"),ie=[0,1,2].map(de=>f[de]*j[0]+f[4+de]*(j[1]+14)+f[8+de]*(j[2]-14)+f[12+de]),re=Math.hypot(...M),ne=M.map(de=>de/re),ae=Math.abs(ne[1])>.95?[1,0,0]:[0,1,0],ce=[ae[1]*ne[2]-ae[2]*ne[1],ae[2]*ne[0]-ae[0]*ne[2],ae[0]*ne[1]-ae[1]*ne[0]],we=Math.hypot(...ce);ce=ce.map(de=>de/we);let Ae=[ne[1]*ce[2]-ne[2]*ce[1],ne[2]*ce[0]-ne[0]*ce[2],ne[0]*ce[1]-ne[1]*ce[0]],Ee=de=>-(de[0]*ie[0]+de[1]*ie[1]+de[2]*ie[2])/z;return[ce[0]/z,Ae[0]/z,-ne[0]/z,0,ce[1]/z,Ae[1]/z,-ne[1]/z,0,ce[2]/z,Ae[2]/z,-ne[2]/z,0,Ee(ce),Ee(Ae),-Ee(ne),1]}return A}var Xe={at:[-.001,1.189,-.416],wide:.236,high:.044};function Rt(e){let o=e.createProgram();for(let[L,F]of[[e.VERTEX_SHADER,`#version 300 es
uniform mat4 view,projection;uniform vec3 at;out vec2 p;
void main(){p=(vec2(gl_VertexID&1,gl_VertexID>>1)-.5)*vec2(${Xe.wide},${Xe.high});gl_Position=projection*view*vec4(at+vec3(p,.004),1.);}`],[e.FRAGMENT_SHADER,`#version 300 es
precision highp float;uniform sampler2D face;uniform float dim;uniform vec3 glow;in vec2 p;out vec4 pixel;
void main(){
  vec2 d=abs(p)-vec2(.102-.22*p.y,.0115);if(length(max(d,vec2(0.)))>.010)discard;
  // A mirror swaps left and right.
  vec4 c=texture(face,vec2(.5-p.x/${Xe.wide},.5+p.y/${Xe.high}));
  float horizon=1.-smoothstep(.0,.034,abs(p.y+.018));
  vec3 back=mix(vec3(.026,.05,.106),vec3(.155,.205,.28),horizon);
  pixel=vec4(mix(back,c.rgb*.94+vec3(.012,.022,.04),c.a)*(1.-.2*dim)+glow*.05,1.);
}`]]){let x=e.createShader(L);e.shaderSource(x,F),e.compileShader(x),e.attachShader(o,x),e.deleteShader(x)}e.linkProgram(o);let t=e.createTexture(),p=e.createRenderbuffer(),w=e.createFramebuffer(),b=e.createVertexArray(),V=e.getParameter(e.FRAMEBUFFER_BINDING);e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,t),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,704,128,0,e.RGBA,e.UNSIGNED_BYTE,null);for(let[L,F]of[[e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,L,F);e.bindRenderbuffer(e.RENDERBUFFER,p),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,704,128),e.bindFramebuffer(e.FRAMEBUFFER,w),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,p),e.bindFramebuffer(e.FRAMEBUFFER,V),e.bindTexture(e.TEXTURE_2D,null),e.bindRenderbuffer(e.RENDERBUFFER,null);let B;return{draw(L,F,x,N,D,X){let W=e.getParameter(e.FRAMEBUFFER_BINDING),R=e.getParameter(e.VIEWPORT),S=e.getParameter(e.COLOR_CLEAR_VALUE),q=Xe.at,H=[q[0]-.15,q[1]+.015,q[2]-.27],Y=[H[0]-L[0],H[1]-L[1],H[2]-L[2]],ee=Math.hypot(...Y);Y.forEach((k,I)=>Y[I]=k/ee);let te=Math.hypot(Y[0],Y[2]),c=[Y[2]/te,0,-Y[0]/te],T=[Y[1]*c[2]-Y[2]*c[1],Y[2]*c[0]-Y[0]*c[2],Y[0]*c[1]-Y[1]*c[0]],Q=k=>-(k[0]*H[0]+k[1]*H[1]+k[2]*H[2]),$=[c[0],T[0],Y[0],0,c[1],T[1],Y[1],0,c[2],T[2],Y[2],0,Q(c),Q(T),Q(Y),1],se=ee/.078,ue=.03,oe=4,u=[se*128/704,0,0,0,0,se,0,0,0,0,(oe+ue)/(ue-oe),-1,0,0,2*oe*ue/(ue-oe),0];e.bindFramebuffer(e.FRAMEBUFFER,w),e.viewport(0,0,704,128),e.depthMask(!0),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),F($,u,[704,128]),e.bindFramebuffer(e.FRAMEBUFFER,W),e.viewport(R[0],R[1],R[2],R[3]),e.clearColor(S[0],S[1],S[2],S[3]),B??=["view","projection","at","face","dim","glow"].map(k=>e.getUniformLocation(o,k)),e.useProgram(o),e.bindVertexArray(b),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,t),e.generateMipmap(e.TEXTURE_2D),e.uniformMatrix4fv(B[0],!1,x),e.uniformMatrix4fv(B[1],!1,N),e.uniform3f(B[2],q[0],q[1],q[2]),e.uniform1i(B[3],0),e.uniform1f(B[4],D),e.uniform3f(B[5],X[0],X[1],X[2]),e.disable(e.BLEND),e.enable(e.DEPTH_TEST),e.disable(e.CULL_FACE),e.drawArrays(e.TRIANGLE_STRIP,0,4),e.bindTexture(e.TEXTURE_2D,null),e.bindVertexArray(null),e.useProgram(null)},dispose(){e.deleteProgram(o),e.deleteTexture(t),e.deleteRenderbuffer(p),e.deleteFramebuffer(w),e.deleteVertexArray(b)}}}var He=25;function At(e,o,t){let p=e.createProgram();for(let[R,S]of[[e.VERTEX_SHADER,`#version 300 es
layout(location=0) in vec3 at;layout(location=1) in float shade;uniform mat4 view,projection;out float s;
void main(){s=shade;vec4 e=view*vec4(at,1.);e.xyz*=1.-.022/max(.3,length(e.xyz));gl_Position=projection*e;}`],[e.FRAGMENT_SHADER,`#version 300 es
precision highp float;in float s;out vec4 pixel;
void main(){float a=clamp(s,0.,1.);pixel=vec4(mix(vec3(1.),vec3(.30,.255,.27),a*a*(3.-2.*a)*.5+a*.5),1.);}`]]){let q=e.createShader(R);e.shaderSource(q,S),e.compileShader(q),e.attachShader(p,q),e.deleteShader(q)}e.linkProgram(p);let w=[],b=0,V=0,B=0,L=new Float32Array(0),F=0,x=e.createVertexArray(),N=e.createBuffer(),D=e.createBuffer(),X=e.createBuffer(),W=(R,S)=>{for(let q=0;q<6;q++){let H=o(R),Y=H-S,ee=.002,te=[o([R[0]+ee,R[1],R[2]])-H,o([R[0],R[1]+ee,R[2]])-H,o([R[0],R[1],R[2]+ee])-H],c=Ue(te)||1;R=[R[0]-te[0]/c*Y,R[1]-te[1]/c*Y,R[2]-te[2]/c*Y]}return R};return{lay(R,S,q){let H=[];R.forEach((te,c)=>{if(!c)return H.push(te);let T=R[c-1],Q=Math.max(1,Math.round(Math.hypot(te[0]-T[0],te[1]-T[1])/.035));for(let $=1;$<=Q;$++)H.push([T[0]+(te[0]-T[0])*$/Q,T[1]+(te[1]-T[1])*$/Q])}),b=H.length,w=[],B=0;for(let[te,c]of H)for(let T=0;T<He;T++)w.push(W([S+(T/(He-1)*2-1)*q,te,c],te>R[2][0]+.015?.055:.002));L=new Float32Array(w.length);let Y=[];for(let te=1;te<b;te++)for(let c=1;c<He;c++){let T=(te-1)*He+c-1,Q=T+1,$=te*He+c-1,se=$+1;Y.push(T,Q,$,$,Q,se)}F=Y.length;let ee=e.getParameter(e.VERTEX_ARRAY_BINDING);e.bindVertexArray(x),e.bindBuffer(e.ARRAY_BUFFER,N),e.bufferData(e.ARRAY_BUFFER,new Float32Array(w.flat()),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,3,e.FLOAT,!1,0,0),e.bindBuffer(e.ARRAY_BUFFER,D),e.bufferData(e.ARRAY_BUFFER,L,e.DYNAMIC_DRAW),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,1,e.FLOAT,!1,0,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,X),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(Y),e.STATIC_DRAW),e.bindVertexArray(ee)},feel(R,S,q){let H=B<1,Y=H?1:3;V=(V+1)%Y,B=1;for(let ee=V;ee<w.length;ee+=Y){let te=q(w[ee]),c=1;for(let[ue,oe,u]of R){let k=he(oe,ue),I=he(te,ue),g=Math.max(0,Math.min(1,Fe(I,k)/(Fe(k,k)+1e-6))),O=Math.max(0,Math.hypot(I[0]-k[0]*g,I[1]-k[1]*g,I[2]-k[2]*g)-u);c*=1-.6*Math.exp(-O/8.5)}c*=1-.72*Math.exp(-Math.max(0,S(te))/8);let T=ee%He/(He-1),Q=Math.floor(ee/He)/(b-1),$=Math.min(1,Math.min(T,1-T)*7)*Math.min(1,Math.min(Q,1-Q)*9),se=(1-c)*$;L[ee]=H?se:L[ee]+(se-L[ee])*.7}},draw(R,S){F&&(e.useProgram(p),e.uniformMatrix4fv(e.getUniformLocation(p,"view"),!1,R),e.uniformMatrix4fv(e.getUniformLocation(p,"projection"),!1,S),e.bindVertexArray(x),e.bindBuffer(e.ARRAY_BUFFER,D),e.bufferSubData(e.ARRAY_BUFFER,0,L),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.depthMask(!1),e.disable(e.CULL_FACE),e.enable(e.BLEND),e.blendEquation(e.FUNC_ADD),e.blendFuncSeparate(e.ZERO,e.SRC_COLOR,e.ZERO,e.ONE),e.drawElements(e.TRIANGLES,F,e.UNSIGNED_SHORT,0),e.depthMask(!0),e.disable(e.BLEND),e.bindVertexArray(null),e.useProgram(null))},get darkest(){return L.reduce((R,S)=>Math.max(R,S),0)},scale:t,dispose(){e.deleteProgram(p),e.deleteVertexArray(x),[N,D,X].forEach(R=>e.deleteBuffer(R))}}}var We=e=>{let o=Math.max(0,Math.min(1,e));return o*o*(3-2*o)},Re=(e,o,t,p)=>We(e/o)*(1-We((e-o-t)/p));function Tt(e=Math.random){let o=(r,s)=>r+(s-r)*e(),t=-1,p=!1,w=0,b="",V=-10,B=-10,L=0,F=0,x=o(0,6.28);function N(r,s){let i=0,l=-60;return(m,y,G=!0)=>(y?(i=m+o(r,s),l=-60):m>=i&&G&&(l=m,i=m+o(r,s)),m-l)}let D=N(2.1,6.6),X=N(3.2,8.5),W=N(3.5,7.8),R=N(15,20),S=N(10,23),q=N(7,14),H=N(4.2,8.6),Y=N(6.5,14),ee=0,te=0,c=0,T=0,Q=0,$=0,se=0,ue=0,oe=1,u=0,k=0,I=0,g=0,O=0,v="",_=0,U=0,n=1,d=1,E=4,h=0,a=0;return(r,s=0)=>{let i=r.t??0,l=t<0||i<t||i-t>1||r.reduced,m=l?0:i-t;t=i;let y=r.reduced?0:1;O=r.reduced?+!!r.watching:Math.min(1,Math.max(0,O+m*(r.watching?.59:-1.02)));let G=We((O-.075)/.925);l&&(L=F=h=a=0,V=B=-10,b="",v="",U=0,ee=Q=$=se=0,u=k=I=g=0),r.passenger&&(!p||w!==r.hello)&&(V=i),p=!!r.passenger,w=r.hello;let C=i-V,A=Re(C,.56,1.28,.76)*y,K=Re(C-.67,.33,.05,.49)*y,f=r.passingCards,M=!r.watching&&!r.focusCard&&!A&&!s&&!r.reduced&&a<.05&&f&&f.length>0,P=q(i,l,!!M);if(M&&!P){let Ie=o(1.65,3.25),st=f.filter(mt=>Math.abs(mt.x)<.82&&(mt.secondsLeft??1/0)>=Ie);st.length&&(v=st[Math.floor(e()*st.length)].key,_=i+Ie)}(!M||i>=_)&&(v="");let z=v?f?.find(Ie=>Ie.key===v):void 0;z||(v="");let j=r.focusCard??z;j&&j.key!==b&&(B=i),b=j?.key??"";let ie=1-Math.exp(-m*(r.focusCard?7:5.4));U+=(+!!j-U)*ie,L+=((j?.x??0)-L)*ie,F+=((j?.y??0)-F)*ie;let re=D(i,l);re||(d=r.passingSide||(e()<.5?1:-1));let ne=Re(re,.105,.055,.29)*y,ae=X(i,l),ce=Re(ae,.12,.29,.27)*Math.sin(ae*29)*y,we=W(i,l),Ae=!s&&!A&&!r.focusCard,Ee=R(i,l,Ae&&!r.watching);a+=((Ae&&!r.watching?Re(Ee,.47,.82,.56):0)-a)*(1-Math.exp(-m*15));let de=S(i,l,Ae&&!r.watching);de||(E=o(4.5,8),n=o(.8,1));let Oe=Re(de,1.48,E,1.4)*(1-We(Math.abs(r.bend)/.48))*(1-G);h+=(Oe-h)*(1-Math.exp(-m*6));let Te=y*(1-Math.max(A,a,s)),et=Te*((j?.34:0)+.66*Re(i-B,.2,.28,.63)),tt=Math.sin(i*(2*Math.PI/4.5)+x)*y,Qe=h*We((de-.64)/1.65)*n*(1-.34*Math.max(A,a,s,U*.5)),Le=Ae&&!r.watching&&!j&&a<.05,pe=H(i,l,Le&&U<.08);pe||(ee=ee&&e()<.78?-ee:e()<.5?-1:1,te=ee<0?o(.68,1.01):o(.49,.78),c=o(.48,1.55),T=o(-.06,.105));let De=Re(pe,.74,c,1.04),me=.045*Math.sin(i*1.14+x)+.028*Math.sin(i*.56),Be=ee*te*De*(1-.11*We(pe-.76)),xe=Le?Be+me+.21*r.bend:0;Q+=(xe-Q)*(1-Math.exp(-m*(Le?6:9))),$+=(Q-$)*(1-Math.exp(-m*3.3));let ke=1-Math.exp(-m*11);u+=(L*.68-U*.16-u)*ke,k+=(F*.21-k)*ke,I+=(L*.123-I)*ke,g+=(Q-g)*ke;let ge=g*Te,Ne=Y(i,l,Ae&&!r.watching&&a<.1);Ne||(ue=o(.76,1.14)*(e()<.5?-1:1),oe=o(.76,1.18));let Se=Ne*oe,Ke=Re(Se,.44,.03,.62)-.68*Re(Se-.62,.53,.06,.7)+.26*Re(Se-1.42,.39,.02,.65);se+=(ue*Ke-se)*(1-Math.exp(-m*5.2));let Me=se*Te,Ce=y*Math.abs(ue)*(Re(Se,.39,.01,.55)+.46*Re(Se-.75,.41,.02,.6)),it=y*(.036+.084*Qe)*(Math.sin(i*.81+x)+.43*Math.sin(i*1.31))+Te*(.155*$+.19*se);return{breath:tt,rest:h,greeting:A,nod:K,glance:a,quiver:ce,sink:Qe,sway:it,tracking:v,wiggle:Me,lift:Ce,cinema:G,scan:ge,gaze:-.31*We(s)*(1-A)*y,tail:y*(.72*Math.sin(i*1.09+x)+.28*Math.sin(i*1.79)),wheel:y*(.021*Math.sin(i*1.26+x)+.009*Math.sin(i*2.22)),left:.3*et+(d<0?.43*ne:0)+.16*A,right:.3*et+(d>0?.43*ne:0)+.16*A,blink:y*Math.max(Re(we,.105,.04,.16),Re(C-.65,.31,.12,.39)),yaw:u*Te,pitch:k*Te+T*Math.abs(ge)+.026*Me,roll:I*Te-.105*ge-.108*Me}}}var kt=[{x:0,z:1.265},{x:-.414,z:.055},{x:.414,z:.055},{x:-.363,z:1.02},{x:.363,z:1.02}];var ve=.0118,Je=(e,o,t)=>{let p=Math.max(0,Math.min(1,(t-e)/(o-e)));return p*p*(3-2*p)},$e=(e,o,t,p)=>{let w=[0,1,2].map(b=>Math.abs(e[b]-o[b])-t[b]+p);return Math.hypot(Math.max(w[0],0),Math.max(w[1],0),Math.max(w[2],0))+Math.min(Math.max(w[0],w[1],w[2]),0)-p},Vt=e=>Math.min($e(e,[0,.47,-.13],[.72,.1,.29],.05),$e([e[0],e[1],e[2]-.16*(e[1]-.8)],[0,.8,.29],[.71,.29,.085],.06),$e(e,[0,.47,.79],[.7,.11,.28],.05),$e([e[0],e[1],e[2]-.2*(e[1]-.8)],[0,.78,1.2],[.7,.26,.09],.06),$e([Math.abs(e[0]),e[1],e[2]],[.95,.55,.2],[.13,.42,1.3],.05)),Lt={1:{at:[-.414,.565,.045],lean:.52,spread:1,rise:.45,length:92,tilt:.5,back:.1,out:.14,pose:"drive"},2:{at:[.414,.565,.03],lean:-.52,spread:1,rise:.45,length:92,tilt:.5,back:.1,out:-.14,pose:"sit"},3:{at:[-.43,.565,.95],lean:1,spread:.82,rise:.42,length:84,tilt:.8,back:.22,out:.62,pose:"sit"},4:{at:[.43,.565,.95],lean:-1,spread:.82,rise:.42,length:84,tilt:.8,back:.22,out:-.62,pose:"sit"}},St=[[.5,-.43],[.57,-.4],[.57,.14],[.6,.17],[.8,.205],[1.05,.245],[1.09,.28],[1.09,.38]],Ct=[[.5,.5],[.58,.53],[.58,1.05],[.61,1.075],[.78,1.11],[.99,1.155],[1.035,1.19],[1.035,1.29]];function Ut(e,o){let t=e.dim??0,p=e.solarColor??[0,0,0],w=Math.max(...p),b=e.cabin&&e.cabin[2]>0?1:0,V=1-.55*t,B=.76*V,L=!!e.solar&&w>.02,F=L?Je(.45,1.15,w):0,x=[-.45,.8,.4],N=[0,1,2].map(S=>x[S]*(1-F)+(e.solar?.[S]??0)*F),D=Math.hypot(...N)||1,X=b?[.86,.91,.98]:[1,.97,.92],W=[.2,.27,.38],R=L?1-F:0;return{keyDir:[N[0]/D,N[1]/D,N[2]/D],keyColor:[0,1,2].map(S=>X[S]*B*(1-.45*F-.16*R)+p[S]*(.25+.6*F)),skyColor:[.35*V,.4*V,.5*V],groundColor:[.3*V,.245*V,.215*V],backDir:L?e.solar:[.35,.25,-.9],backColor:[0,1,2].map(S=>W[S]*V*(1-.6*R)+p[S]*1.4*R),screenL:(e.screenL??[0,0,0]).map(S=>S*t*.9),screenR:(e.screenR??[0,0,0]).map(S=>S*t*.9),screenDir:e.screenDir??[0,0,-1],rightDir:e.rightDir??[1,0,0],upDir:[0,1,0]}}async function to(e,o=Math.random){let t=await Et(await e("fox.bin")),p,w,b,V,B=!1,L,F=!1,x=1,N=0,D=-1,X=0,W=0,R=0,S=0,q=-10,H=0,Y=0,ee=0,te=0,c=Tt(o),T=new Float32Array(16),Q,$=1,se=0,ue=0,oe=()=>{let v=performance.now(),_=v-ue;ue=v,!(_>150||_<1)&&(se=_>23?se+1:Math.max(0,se-.5),se>45&&$>.3&&($=Math.max(.3,$*.8),se=0))},u={eco:!1,still:!1,t:0,eye:[0,1.195,1.265],face:[-.41,1.2,-.2],film:0,near:0,next:!1,beside:0},k=(v,_)=>[_[0]-v[0]*ve,_[1]+v[1]*ve,_[2]-v[2]*ve],I=(v,_)=>[(_[0]-v[0])/ve,(v[1]-_[1])/ve,(_[2]-v[2])/ve];function g(v){T.set([-ve,0,0,0,0,ve,0,0,0,0,-ve,0,v.at[0],v.at[1],v.at[2],1]),w.lay(v.at[2]<.5?St:Ct,v.at[0],.3),b.setTailLength(v.length),b.tails.configure({rise:v.rise,lead:[v.out,1,-v.back],tilt:v.tilt,sag:.12,hook:1.9,fields:[_=>Vt(k(_,v.at))/ve,_=>{let U=k(_,v.at),n=u.eye;return(Math.hypot(U[0]-n[0],(U[1]-n[1]+.12)*.8,U[2]-n[2])-.34-.12*u.beside)/ve},_=>{if(u.film<.05)return 99;let U=k(_,v.at),n=u.eye,d=n[2]-U[2];return d<.12?99:Math.max(Math.abs(U[0]-n[0])-.5*d*u.film,Math.abs(U[1]-n[1]-.13*d)-.33*d)*.88/ve},_=>u.near<.05?99:(.6+.5*(1-u.near)-k(_,v.at)[2])/ve,_=>{let U=k(_,v.at),n=u.eye,d=u.face,E=[d[0]-n[0],d[1]-n[1],d[2]-n[2]],h=Math.max(.12,Math.min(.86,((U[0]-n[0])*E[0]+(U[1]-n[1])*E[1]+(U[2]-n[2])*E[2])/(E[0]**2+E[1]**2+E[2]**2)));return(Math.hypot(U[0]-n[0]-E[0]*h,(U[1]-n[1]-E[1]*h)*.9,U[2]-n[2]-E[2]*h)-.05-(x>2?.15:.1)*h)/ve},_=>{if(x!==1||u.near<.05)return 99;let U=k(_,v.at),n=u.eye,d=Xe.at,E=[d[0]-n[0],d[1]-n[1],d[2]-n[2]],h=Math.max(.1,Math.min(1,((U[0]-n[0])*E[0]+(U[1]-n[1])*E[1]+(U[2]-n[2])*E[2])/(E[0]**2+E[1]**2+E[2]**2)));return(Math.hypot(U[0]-n[0]-E[0]*h,U[1]-n[1]-E[1]*h,U[2]-n[2]-E[2]*h)-.03-.11*h)/ve},_=>{let U=k(_,v.at),n=-Math.sign(v.at[0]);return u.next?(-n*U[0]-(x>2?.24:-.06))/ve:99}]})}let O={get ready(){return!!b},get fox(){return b},get share(){return $},matrix:T,state:u,update(v,_,U=()=>{}){let n=Lt[_],d=v.t;Q=()=>O.update(v,_,U),u.still=v.reduced;let E=D<0||d<D||d-D>1?1/60:d-D;D=d;let h=_!==x||!N;x=_,u.eco=v.eco,u.t=d;let a=v.ride,r=kt[a?.seat??0];u.eye=[r.x,1.125+(v.eye??.07),r.z];let s=r.z>.5&&_<=2?1:0;if(u.beside=r.z>.5&&_>2?1:0,W=N?W+(s-W)*(1-Math.exp(-E*2)):s,u.near=W,X+=((v.watching?1:0)-X)*(1-Math.exp(-E*2.2)),u.film=X,u.next=_===1?v.passenger||!!a?.guests[0]||a?.seat===2:_===2?a?.seat!==1:_===3?!!a?.guests[2]||a?.seat===4||a?.seat===0:!!a?.guests[1]||a?.seat===3||a?.seat===0,!b)return;h&&(g(n),N=1);let i=c(v,R),l=b.mood={...rt(n.pose)},m=_===1;S!==v.glance&&(S=v.glance,q=d,te=1),ee!==v.hello&&(ee=v.hello,te=1);let y=d-q;R=v.reduced?0:m?Je(0,.68,y)*(1-Je(1.94,2.77,y)):0;let G=_===1||_===3?-1:1,C=[r.x-n.at[0],r.z-n.at[2]],A=Math.atan2(-C[0],-C[1]),K=Math.max(-1.75,Math.min(1.75,A)),f=-(i.scan+i.yaw)*.8+.35*i.glance*G;if(l.yaw=f*(1-R)+K*R+1.15*G*i.greeting,l.pitch=-i.pitch*.8+.2*i.nod+.05*i.glance+(.12+Math.atan2(u.face[1]+.04-u.eye[1],Math.hypot(C[0],C[1])))*R+(m?.02:.04)-.03*X,l.roll=-i.roll*.8-.1*R*G+.06*i.greeting,l.eyes=[Math.max(-.5,Math.min(.5,-(i.scan+i.yaw)*.35+(A-K)*R*.6)),-i.pitch*.3],!v.reduced){let ce=ut(d);l.eyes=[l.eyes[0]+ce[0],l.eyes[1]+ce[1]]}let M=R*Je(.95,1.25,y)*(1-Je(1.35,1.75,y));l.blink=Math.max(i.blink,.92*M),l.squint=.1+.25*i.greeting+.12*i.sink;let P=ce=>.15+ce*1.6-(ce>.36?2.2*(ce-.36):0);if(l.ears=[P(i.left),P(i.right)],l.jaw=m?.62*(v.mouth??0):0,l.breath=i.breath,l.sway=-.22*i.sway,l.lean=-.1*i.sink-.12*i.cinema,m){let ce=-.31*(v.bend+i.wheel/.31);U(ce),l.steer=ce;let we=Ae=>{let Ee=Ae*1.1+ce,de=.207,Oe=Math.sin(Ee)*de,Te=Math.cos(Ee)*de;return I([-.4205+Oe,.865+Te*.936+.026,-.339-Te*.352+.047],n.at)};l.hands=[we(-1),we(1)],l.paws=30,l.feet=[[8.6,4.6+.4*i.lift,22.5],[-8.6,4.6,22.5]],l.toes=[.16,.62,.78]}let z=v.reduced?0:m?1-.45*X:1-.3*X;Y+=(Math.sin(d*.9)*.5+Math.sin(d*2.3+1)*.3-Y)*Math.min(1,E*2);let j=(v.bend-H)/Math.max(E,.004);H=v.bend,te*=Math.exp(-E*.9);let ie=Math.sign(n.lean)||1;b.setTailLength(n.length*(1-.13*W)),b.tails.configure({lean:n.lean+ie*(.12*W+X*(_<=2?.34:.2)),spread:n.spread*(1-.1*W-.28*X+.16*te),tilt:n.tilt-.2*te-.34*W,full:1-.24*W-.06*X-.16*u.beside}),te>.99&&b.tails.startRipple();let re=v.reduced?0:1;b.wind[0]=.1*Y*re,b.wind[1]=.02,b.wind[2]=-.22*re*(1+.5*Y),u.face=k(b.rig.point("Skull",[0,37,38]),n.at),b.update(v.reduced?1/60:Math.min(E,.05),{energy:z,lively:v.reduced?0:1,heading:n.pose==="drive"?[0,.6,-1]:[0,.5,-1],force:[(v.bend*900+Math.max(-4,Math.min(4,j))*500)*re,260*Y*re,(-900-500*Y)*re*(1-.5*W)]});let ne=b.rig,ae=ne.where;w.feel([[ae("Hips"),ae("Rib"),7.6],[ae("Rib"),ae("Chest"),7.2],[ae("HLThigh"),ae("HLKnee"),4.2],[ae("HRThigh"),ae("HRKnee"),4.2],[ae("HLKnee"),ae("HLFoot"),1.9],[ae("HRKnee"),ae("HRFoot"),1.9],[ae("FLElbow"),ae("FLFoot"),1.8],[ae("FRElbow"),ae("FRFoot"),1.8]],b.tails.distance,ce=>I(ce,n.at))},draw(v,_,U,n,d){if(B||(V!==v&&(b?.dispose(),p?.dispose(),w?.dispose(),V=v,p=Rt(V),w=At(V,Vt,ve),b=Mt(V,t,{random:o,plume:15e3}),N=0,L&&b.addCoat(L),D=-1,Q?.()),!b||!N))return;!F&&!u.eco&&(F=!0,e("fox-coat.bin").then(y=>wt(y,t.head.coat)).then(y=>{L=y,B||b?.addCoat(y)}).catch(()=>{F=!1})),u.still||oe();let E=Ut(n),h=E.keyDir,a=[0,1,2].map(y=>_[y*4]*h[0]+_[y*4+1]*h[1]+_[y*4+2]*h[2]);d&&(b.look.glowColor=d);let r=Lt[x].at,s=Math.hypot(u.eye[0]-r[0],u.eye[2]-r[2]),i=V.drawingBufferWidth,l=V.drawingBufferHeight,m=Math.max(.42,Math.min(1,75e-5*U[5]*l*.5/Math.max(.35,s)));if(b.settled&&w.draw(_,U),b.draw(_,U,T,a,E,[i,l],u.eco?{coat:Math.min(1,12e4/b.strands.coat),tails:.5,full:!1,wait:u.still}:{coat:m*$,tails:m*$,wait:u.still},u.t),x===1&&b.settled){let y=(C,A)=>[0,1,2].map(K=>C[K]*A[0]+C[4+K]*A[1]+C[8+K]*A[2]),G=(u.eye[1]-1.195)*.4;p.draw([u.face[0],u.face[1]+.012+G,u.face[2]],(C,A,K)=>b.draw(C,A,T,a,{...E,keyDir:y(C,a),screenDir:y(C,[0,.3,-1]),upDir:y(C,[0,1,0]),rightDir:y(C,[1,0,0]),backDir:y(C,[.5,.4,.8])},K,{coat:u.eco?.12:.3,tails:u.eco?.06:.12,full:!u.eco,shaded:!0},u.t),_,U,n.dim??0,E.screenL??[0,0,0])}},dispose(){B=!0,b?.dispose(),p?.dispose(),w?.dispose(),b=p=w=void 0}};return O}export{Ut as cabinLight,to as cadillacFox};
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
