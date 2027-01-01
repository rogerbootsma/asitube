var De=Math.PI/180,he=(e,t,o=1)=>[e[0]+t[0]*o,e[1]+t[1]*o,e[2]+t[2]*o],fe=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Ie=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Ce=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],He=e=>Math.hypot(e[0],e[1],e[2]),se=e=>{let t=He(e)||1;return[e[0]/t,e[1]/t,e[2]/t]},Ye=(e,t,o)=>[e[0]+(t[0]-e[0])*o,e[1]+(t[1]-e[1])*o,e[2]+(t[2]-e[2])*o],Ae=(e,t)=>[e[3]*t[0]+e[0]*t[3]+e[1]*t[2]-e[2]*t[1],e[3]*t[1]-e[0]*t[2]+e[1]*t[3]+e[2]*t[0],e[3]*t[2]+e[0]*t[1]-e[1]*t[0]+e[2]*t[3],e[3]*t[3]-e[0]*t[0]-e[1]*t[1]-e[2]*t[2]],it=e=>[-e[0],-e[1],-e[2],e[3]];function ge(e,t){let o=Ce([e[0],e[1],e[2]],t),b=Ce([e[0],e[1],e[2]],[o[0]+e[3]*t[0],o[1]+e[3]*t[1],o[2]+e[3]*t[2]]);return[t[0]+2*b[0],t[1]+2*b[1],t[2]+2*b[2]]}function je(e,t,o=0){let[b,u,R,V,P,D]=[Math.cos(e*De/2),Math.sin(e*De/2),Math.cos(t*De/2),Math.sin(t*De/2),Math.cos(o*De/2),Math.sin(o*De/2)];return Ae(Ae([0,u,0,b],[V,0,0,R]),[0,0,D,P])}function et(e,t){let o=Ce(e,t),b=1+Ie(e,t),u=Math.hypot(o[0],o[1],o[2],b);return u<1e-5?[0,1,0,0]:[o[0]/u,o[1]/u,o[2]/u,b/u]}function Rt(e,t,o){let u=e[0]*t[0]+e[1]*t[1]+e[2]*t[2]+e[3]*t[3]<0?-1:1,R=[0,0,0,0];for(let P=0;P<4;P++)R[P]=e[P]*(1-o)+t[P]*u*o;let V=Math.hypot(...R);return[R[0]/V,R[1]/V,R[2]/V,R[3]/V]}var tt=(e="sit")=>({posture:e,yaw:0,pitch:0,roll:0,eyes:[0,0],blink:0,squint:0,ears:[0,0],jaw:0,breath:0,lean:0,sway:0,steer:0}),kt={sit:{Hips:[0,-37,0],Loin:[0,-12,0],Rib:[0,4,0],Chest:[0,4,0],Withers:[0,-8,0],Throat:[0,-6,0],Nape:[0,33,0],Skull:[0,22,0]},stand:{Hips:[0,0,0],Loin:[0,0,0],Rib:[0,0,0],Chest:[0,1,0],Withers:[0,-13,0],Throat:[0,-13,0],Nape:[0,15,0],Skull:[0,7,0]},drive:{Hips:[0,-57,0],Loin:[0,-13,0],Rib:[0,-3,0],Chest:[0,5,0],Withers:[0,2,0],Throat:[0,11,0],Nape:[0,34,0],Skull:[0,24,0]}},At={sit:7.2,stand:34.3,drive:7.2};function lt(e){let t=e.count,o={};e.names.forEach((i,k)=>o[i]=k);let b=[],u=[];for(let i=0;i<t;i++)b.push([e.rest[4*i],e.rest[4*i+1],e.rest[4*i+2]]),u.push(e.rest[4*i+3]);let R=i=>{for(;i>=e.names.length;)i=u[i];return e.names[i]},V=Array.from({length:t},(i,k)=>R(k)),P=b.map((i,k)=>u[k]<0?i:fe(i,b[u[k]])),D=(i,k)=>[[i[7*k],i[7*k+1],i[7*k+2]],[i[7*k+3],i[7*k+4],i[7*k+5],i[7*k+6]]],_=P.map(i=>[...i]),v=P.map(()=>[0,0,0,1]),N=P.map(i=>[...i]),C=P.map(()=>[0,0,0,1]),U=new Float32Array(t*12);function Y(i=0){for(let k=i;k<t;k++){let W=u[k];if(W<0){N[k]=_[k],C[k]=v[k];continue}C[k]=Ae(C[W],v[k]),N[k]=he(N[W],ge(C[W],_[k]))}}let X=/^(Hips|H[LR](Thigh|Knee|Hock|Foot|Toe))$/;function $(i,k,W,ae,ne,w){let f=o[i],A=o[k],z=o[W],g=He(P[A]),G=He(P[z]),x=fe(ae,N[f]),M=Math.min(He(x),(g+G)*.995);x=se(x);let H=(g*g-G*G+M*M)/(2*M),q=Math.sqrt(Math.max(0,g*g-H*H)),re=se(fe(ne,[x[0]*Ie(ne,x),x[1]*Ie(ne,x),x[2]*Ie(ne,x)])),te=he(he(N[f],x,H),re,q),de=he(N[f],x,M),ie=(d,E,y)=>{let n=se(ge(C[d],P[E])),s=Ae(et(n,se(fe(y,N[d]))),C[d]);v[d]=Ae(it(C[u[d]]),s),Y(d)};ie(f,A,te),ie(A,z,de),w&&(v[z]=Ae(it(C[A]),w),Y(z))}function ee(i){let k=kt[i.posture],W=i.posture==="stand"?e.stand:e.sit;for(let w=0;w<t;w++){let f=V[w];if(w<e.names.length){let[z]=[0];if(_[w]=[P[w][0]+z,P[w][1],P[w][2]],v[w]=[0,0,0,1],i.posture!=="drive"&&/^H[LR]/.test(f)){let[g,G]=D(W,w);_[w]=g,v[w]=G}if(i.posture==="stand"&&/^F[LR]/.test(f)){let[,g]=D(W,w);v[w]=Rt([0,0,0,1],g,.55)}}else if(i.posture!=="drive"&&X.test(f)){let[z,g]=D(W,w);_[w]=z,v[w]=g}else _[w]=[...P[w]],v[w]=[0,0,0,1]}for(let[w,[f,A,z]]of Object.entries(k))v[o[w]]=je(f,A,z);if(_[o.Root]=[0,0,0],_[o.Hips]=[0,At[i.posture],0],i.posture==="sit"){let w=o.Loin;_[w]=[P[w][0],P[w][1]+3.4,P[w][2]]}let ae=(w,f,A,z=0)=>v[o[w]]=Ae(v[o[w]],je(f/De,A/De,z/De));ae("Loin",i.sway*.4,-.012*i.breath+i.lean*.3,i.sway*.12),ae("Rib",i.sway*.4,.01*i.breath+i.lean*.3),ae("Chest",i.sway*.3,-.014*i.breath+i.lean*.2);let ne=[["Withers",.12],["Throat",.2],["Nape",.3],["Skull",.38]];for(let[w,f]of ne)ae(w,0,i.pitch*f);Y();for(let[w,f]of ne){let A=o[w],z=i.posture==="drive"||i.posture==="sit",g=ge(it(C[A]),z?se([0,1,w==="Skull"?0:.25]):[0,1,0]),G=Math.sin(i.yaw*f/2);v[A]=Ae(v[A],[g[0]*G,g[1]*G,g[2]*G,Math.cos(i.yaw*f/2)]),Y(A)}ae("Skull",0,0,i.roll);for(let[w,f]of[["L",0],["R",1]]){let A=f?-1:1,z=i.ears[f];ae("Ear"+w,A*(.34*Math.max(0,-z)-.1*Math.max(0,z)),-.5*Math.max(0,-z)+.07*Math.max(0,z),A*(-.62*Math.max(0,-z)+.05*Math.max(0,z))),ae("EarTip"+w,0,-.16*Math.max(0,-z),A*-.2*Math.max(0,-z)),ae("Globe"+w,i.eyes[0],i.eyes[1]);let g=Math.min(1,i.blink+i.squint*.42);ae("LidU"+w,0,.74*g+.1*i.eyes[1]),ae("LidL"+w,0,-.24*g+.06*i.eyes[1])}ae("Jaw",0,.48*i.jaw-.035*(1-i.jaw)),Y();for(let[w,f]of[["L",0],["R",1]]){let A="F"+w,z="H"+w,g=f?-1:1,G=i.hands?.[f]??(i.posture==="sit"?[g*3.9,5,23.5+(f?1.1:0)]:void 0);if(G){let M=i.posture==="drive"?[g*.34,-1,-.25]:[g*.1,0,-1],H=i.posture==="drive"?Ae(je(-g*6,i.paws??18),je(0,0,-g*9+i.steer/De*.55)):je(g*5,0);$(A+"Arm",A+"Elbow",A+"Wrist",G,M,H)}let x=i.feet?.[f];if(x){let M=se(fe(b[o[z+"Foot"]],b[o[z+"Hock"]])),H=se(i.toes?[i.toes[0]*g,i.toes[1],i.toes[2]]:[g*.2,.3,1]);$(z+"Thigh",z+"Knee",z+"Hock",x,[g*.5,1,.3],Ae(je(0,0,-g*12),et(M,H)))}}Y();for(let w=0;w<t;w++){let[f,A,z,g]=C[w],G=w*12,x=[1-2*(A*A+z*z),2*(f*A-z*g),2*(f*z+A*g),2*(f*A+z*g),1-2*(f*f+z*z),2*(A*z-f*g),2*(f*z-A*g),2*(A*z+f*g),1-2*(f*f+A*A)];for(let M=0;M<3;M++)U[G+M*4]=x[M*3],U[G+M*4+1]=x[M*3+1],U[G+M*4+2]=x[M*3+2],U[G+M*4+3]=N[w][M]-(x[M*3]*b[w][0]+x[M*3+1]*b[w][1]+x[M*3+2]*b[w][2])}}return{id:o,matrices:U,pose:ee,point:(i,k)=>{let W=o[i];return he(N[W],ge(C[W],fe(k,b[W])))},dir:(i,k)=>ge(C[o[i]],k),where:i=>N[o[i]]}}var Q=9,j=20,ce=j-1,Pe=1/120,be=(e,t,o)=>{let b=Math.max(0,Math.min(1,(o-e)/(t-e)));return b*b*(3-2*b)},Qe=e=>(2.5+7.2*be(.03,.46,e))*(1-.93*be(.5,1.01,e)),ut="float plume(float s){return (2.5+7.2*smoothstep(.03,.46,s))*(1.-.93*smoothstep(.50,1.01,s));}";function mt(e=Math.random){let t=Q*j,o=new Float32Array(t*3),b=new Float32Array(t*3),u=new Float32Array(t*3),R=new Float32Array(t*3),V=new Float32Array(j*Q*4*4),P=new Int32Array(Q*3),D=new Float32Array(Q*Q).fill(99),_=new Float32Array(Q*Q*j),v=new Float32Array(Q),N=new Float32Array(Q),C=[],U=(d,E)=>d+(E-d)*e(),Y=Array.from({length:Q},(d,E)=>({a:(E-4)/4,layer:E%2,p:U(0,6.28),q:U(0,6.28),w:U(.52,.74),v:U(.36,.55),curl:U(.72,1.12),reach:U(.94,1.04)})),X=Array.from({length:j},(d,E)=>Qe(E/ce)),$={length:104,spread:1.5,tilt:.5,rise:0,lead:[0,0,-1],sag:.16,hook:2.1,full:1,lean:0,fields:[]},ee=$.length/ce,i=0,k=0,W=0,ae=.8,ne=!1,w=-9,f=1,A=(d,E)=>{let y=(d*j+E)*3;return[o[y],o[y+1],o[y+2]]},z=Y.map(()=>[0,0,0]),g=[0,0,-1],G={d:0,u:0,k:0,t:0,n:[0,0,0],r:0};function x(d,E,y,n,s=0,r=ce){let l=1e9;for(let a=s;a<r;a++){let h=(n*j+a)*3,p=o[h],T=o[h+1],O=o[h+2],I=o[h+3]-p,L=o[h+4]-T,K=o[h+5]-O,c=((d-p)*I+(E-T)*L+(y-O)*K)/(I*I+L*L+K*K+1e-6);c=c<0?0:c>1?1:c;let m=d-p-I*c,S=E-T-L*c,F=y-O-K*c,B=X[a]+(X[a+1]-X[a])*c,Z=Math.sqrt(m*m+S*S+F*F),oe=Z-B;if(oe<l){l=oe,G.k=a,G.t=c,G.r=B,G.u=a+c;let J=Z>1e-4?1/Z:0;G.n[0]=m*J,G.n[1]=S*J,G.n[2]=F*J}}return G.d=l}function M(d,E,y,n){let s=Y[d],r=y-w,l=(s.a*f+1)/2,a=Math.exp(-(((r*.85-l-E*.28)/.17)**2))*n,h=n*(.17*Math.sin(s.w*2*y+s.p-2.6*E)+.08*Math.sin(s.w*3.7*y+s.q-4.4*E))*(.25+E),p=n*(.14*Math.sin(s.v*2*y+s.q-2.1*E)+.05*Math.sin(s.v*4.6*y+s.p-3.5*E))*(.25+E),T=$.lean+s.a*$.spread*(1+.16*E)+h+.42*a*f,O=Math.abs(s.a*$.spread)>1.2?-1:1;T+=(s.a<0||s.a===0&&s.p>3.14?-1:1)*O*s.curl*$.hook*be(.6,1.04,E)**1.25*(1+.22*Math.sin(s.v*2.6*y+s.p)*n);let I=$.tilt+(s.layer?.2:-.1)+p-.5*a-.12*E,L=[Math.sin(T)*Math.cos(I),Math.cos(T)*Math.cos(I),-Math.sin(I)];return L[1]-=$.sag*E*E*(1+Math.abs(Math.sin(T))),se(L)}function H(d,E,y){for(let n=0;n<Q;n++){let s=z[n];for(let r=0;r<j;r++){let l=(n*j+r)*3;u[l]=s[0],u[l+1]=s[1],u[l+2]=s[2];let a=(r+.5)/ce,h=$.rise,p=Y[n],T=[$.lead[0]+p.a*.34,$.lead[1],$.lead[2]+(p.layer?.1:-.08)],O=Ye(g,h?se(T):M(n,a,d,E),be(0,h?.1:.3,a)),I=h?se(Ye(O,M(n,a,d,E),be(h-.12,h+.2,a))):se(O);s=he(s,I,ee*Y[n].reach)}}for(let n of C){let s=d-n.start,r=be(0,.22,s/n.time)*(1-be(.74,1,s/n.time));if(r<=0)continue;let{a:l,b:a,seed:h}=n,p=(O,I)=>{let L=(O*j+I)*3;return[u[L],u[L+1],u[L+2]]},T=(O,I,L,K)=>{let c=(O*j+I)*3;for(let m=0;m<3;m++)u[c+m]+=(L[m]-u[c+m])*K};if(n.kind==="twine"){let O=(h>.5?1:-1)*(.75+.6*h)*be(.06,.5,s/n.time)*(1-be(.62,.96,s/n.time)),I=[];for(let K=0;K<j;K++)I.push(Ye(p(l,K),p(a,K),.5));let L=se(fe(p(l,9),p(a,9)));for(let K=3;K<j;K++){let c=K/ce,m=se(fe(I[Math.min(ce,K+1)],I[K-1]));L=se(fe(L,[m[0]*Ie(L,m),m[1]*Ie(L,m),m[2]*Ie(L,m)]));let S=Ce(m,L),F=O*6.283*be(.3,1.05,c),B=X[K]*.62,Z=[0,1,2].map(J=>(L[J]*Math.cos(F)+S[J]*Math.sin(F))*B),oe=r*be(.16,.5,c);T(l,K,he(I[K],Z),oe),T(a,K,he(I[K],Z,-1),oe)}}else if(n.kind==="nudge"){let O=n.met?2.4:1;for(let I=4;I<j;I++){let L=A(l,I),K=x(L[0],L[1],L[2],a),c=I/ce,m=Math.max(-3,K+X[I]*.55+O);T(l,I,he(L,G.n,-m),r*.85*be(.3,.85,c))}}else if(n.kind==="stroke"){let O=.34+.58*(.5-.5*Math.cos(s*2.1+h*6)),I=O*ce,L=Math.min(ce-1,Math.floor(I)),K=Ye(A(a,L),A(a,L+1),I-L),c=A(l,ce),m=se(fe(c,K)),S=he(K,m,Qe(O)*.62);for(let F=8;F<j;F++){let B=F/ce;T(l,F,he(S,fe(p(l,F),p(l,ce)),.8),r*.8*be(.5,1,B))}}else if(n.kind==="chase"){let O=A(l,ce),I=A(a,ce),L=se(fe(I,O)),K=He(fe(I,O)),c=se(Ce(L,[Math.sin(h*9),.4,Math.cos(h*9)]));for(let m=7;m<j;m++){let S=be(.42,1,m/ce)*r;T(l,m,he(he(p(l,m),fe(I,p(l,ce)),.8),c,4*Math.sin(s*4)),S*.8),T(a,m,he(he(p(a,m),L,11*(1-be(6,30,K))),c,8*Math.sin(s*2.6)),S)}}else if(n.kind==="curl"){let O=p(l,9),I=se(fe(p(l,9),p(l,7))),L=se(Ce(I,[Math.sin(h*20),.2,Math.cos(h*20)])),K=I,c=O;for(let m=10;m<j;m++){let S=Math.cos(.36),F=Math.sin(.36),B=Ce(L,K);K=se([K[0]*S+B[0]*F,K[1]*S+B[1]*F,K[2]*S+B[2]*F]),c=he(c,K,ee),T(l,m,c,r*.85)}}}if(y)for(let n=0;n<Q;n++){let s=A(n,ce),r=He(fe(s,y.at)),l=(1-be(y.reach*.5,y.reach,r))*.8;if(l<=0)continue;let a=se(fe(s,y.at)),h=he(y.at,a,5);for(let p=7;p<j;p++){let T=(n*j+p)*3,O=(n*j+ce)*3,I=l*be(.42,1,p/ce);for(let L=0;L<3;L++)u[T+L]+=(h[L]-u[O+L])*I*.8}}}function q(d,E){for(let n=0;n<Q;n++)for(let s=0;s<j;s++){let r=(n*j+s)*3,l=s/ce;if(s<2){for(let h=0;h<3;h++)b[r+h]=o[r+h],o[r+h]=u[r+h];continue}let a=.012+.12*(1-l)**2.2;for(let h=0;h<3;h++){let p=o[r+h],T=(p-b[r+h])*.945;T=Math.max(-2.4,Math.min(2.4,T)),b[r+h]=p,o[r+h]=p+T+d[h]*Pe*Pe*l+(u[r+h]-p)*a}}D.fill(99),i++;for(let n=0;n<Q;n++)for(let s=0;s<Q;s++){if(n===s)continue;let r=(n*j+9)*3,l=(s*j+9)*3;if(!(Math.hypot(o[r]-o[l],o[r+1]-o[l+1],o[r+2]-o[l+2])>$.length*1.15)){for(let a=2;a<j;a++){let h=(n*j+a)*3,p=(n*Q+s)*j+a,T=Math.floor(_[p]),O=(i+n+s*2+a)%7===0||T<1,I=x(o[h],o[h+1],o[h+2],s,O?1:Math.max(1,T-2),O?ce:Math.min(ce,T+3));_[p]=G.u;let L=I-X[a];a>2&&L<D[n*Q+s]&&(D[n*Q+s]=L);let K=X[a]+G.r,c=I+G.r,m=K*.74,S=K*.46;if(c>=m)continue;let F=be(.1,.34,Math.min(a,G.u)/ce),B=((m-c)*.045+Math.max(0,S-c)*.32)*F*.5,Z=(s*j+G.k)*3,oe=G.t;for(let J=0;J<3;J++){let ye=G.n[J]*B;o[h+J]+=ye,G.k>1&&(o[Z+J]-=ye*(1-oe)),G.k>0&&(o[Z+3+J]-=ye*oe)}}for(let a=0;a<2;a++)_[(n*Q+s)*j+a]=_[(n*Q+s)*j+2]}}for(let n=0;n<Q;n++){for(let s of $.fields)for(let r=3;r<j;r++){let l=(n*j+r)*3,a=[o[l],o[l+1],o[l+2]],h=X[r]*.5,p=s(a);if(p>=h)continue;let T=.4,O=se([s([a[0]+T,a[1],a[2]])-s([a[0]-T,a[1],a[2]]),s([a[0],a[1]+T,a[2]])-s([a[0],a[1]-T,a[2]]),s([a[0],a[1],a[2]+T])-s([a[0],a[1],a[2]-T])]);for(let I=0;I<3;I++)o[l+I]+=O[I]*(h-p)*.6,b[l+I]+=(o[l+I]-b[l+I])*.12}for(let s=0;s<4;s++)for(let r=2;r<j;r++){let l=(n*j+r)*3;r>2&&re(l-6,l,ee*1.91,r>3?.5:1,!0),re(l-3,l,ee,r>2?.5:1,!1)}for(let s=2;s<j;s++)re((n*j+s-1)*3,(n*j+s)*3,ee,1,!1)}if(E)for(let n=0;n<t*3;n++)R[n]+=((o[n]-b[n])/Pe-R[n])*.35}function re(d,E,y,n,s){let r=o[E]-o[d],l=o[E+1]-o[d+1],a=o[E+2]-o[d+2],h=Math.sqrt(r*r+l*l+a*a)+1e-6;if(s&&h>=y)return;let p=(y-h)/h,T=p*n,O=p*(1-n);o[E]+=r*T,o[E+1]+=l*T,o[E+2]+=a*T,O&&(o[d]-=r*O,o[d+1]-=l*O,o[d+2]-=a*O)}function te(d,E){for(let p=C.length-1;p>=0;p--){let T=C[p];T.b>=0&&!T.met&&D[T.a*Q+T.b]<-3.2&&d-T.start>.25&&(T.met=!0,N[T.a]=N[T.b]=.7,T.kind==="nudge"&&!T.answer&&e()<.7*E&&C.push({kind:e()<.35?"twine":"nudge",a:T.b,b:T.a,start:d+U(.5,1.1),time:U(1.5,2.4)+(e()<.3?1.5:0),seed:e(),answer:!0})),d-T.start>T.time&&C.splice(p,1)}if(d<ae||E<=0||(ae=d+U(.7,2.1)/Math.max(.25,E),C.length>4))return;let y=new Set(C.flatMap(p=>[p.a,p.b])),n=Y.map((p,T)=>T).filter(p=>!y.has(p));if(!n.length)return;let s=n[Math.floor(e()*n.length)],r=e(),l=-1,a=26;for(let p of n)if(p!==s){let T=Math.min(D[s*Q+p],D[p*Q+s])+U(0,9);T<a&&(a=T,l=p)}if(r<.12){w=d,f=e()<.5?1:-1;return}if(l<0||r<.25){C.push({kind:"curl",a:s,b:-1,start:d,time:U(2,3.6),seed:e()});return}let h=r<.52?"nudge":r<.72?"twine":r<.87?"stroke":"chase";C.push({kind:h,a:s,b:l,start:d,time:h==="twine"?U(4.4,7):h==="nudge"?U(1.5,2.6):U(2.8,4.6),seed:e()})}let de=(d,E)=>{if(E<1||E>=ce)return A(d,E);let y=A(d,E-1),n=A(d,E),s=A(d,E+1);return[0,1,2].map(r=>n[r]*.5+(y[r]+s[r])*.25)};function ie(){for(let d=0;d<Q;d++){let E=Array.from({length:j},(r,l)=>de(d,l)),y=se(fe(E[1],E[0])),n=se(Ce(y,[.31,.2,.93]));d%2&&(n=[-n[0],-n[1],-n[2]]);let s=Array.from({length:Q},(r,l)=>l).filter(r=>r!==d).sort((r,l)=>Math.min(D[d*Q+r],D[r*Q+d])-Math.min(D[d*Q+l],D[l*Q+d])).slice(0,3);for(let r=0;r<3;r++)P[d*3+r]=s[r];for(let r=0;r<j;r++){let l=se(fe(E[Math.min(ce,r+1)],E[Math.max(0,r-1)]));n=se(ge(et(y,l),n)),y=l;let a=p=>((d*4+p)*j+r)*4,h=(d*j+r)*3;V.set([...E[r],X[r]],a(0)),V.set([n[0],n[1],n[2],v[d]],a(1)),V.set([R[h],R[h+1],R[h+2],0],a(2)),V.set([...s.map(p=>_[(d*Q+p)*j+r]),0],a(3))}}}return{texture:V,friends:P,plays:C,near:D,touch:N,configure(d){$={...$,...d},ee=$.length/ce,X.forEach((E,y)=>X[y]=Qe(y/ce)*$.full)},get setup(){return $},update(d,E,y,n={}){let s=n.energy??1,r=n.lively??1;if(E.forEach((l,a)=>z[a]=l),g=se(y),!ne){H(0,r),o.set(u),b.set(u),ne=!0;for(let l=0;l<150;l++)q([0,0,0],!1)}for(W+=Math.min(.05,Math.max(0,d));W>=Pe;)W-=Pe,k+=Pe,Math.round(k/Pe)%4===0&&te(k,s),H(k,r,n.hand),q(n.force??[0,0,0],W<Pe);for(let l=0;l<Q;l++)N[l]*=Math.exp(-d*1.3),v[l]+=(N[l]-v[l])*(1-Math.exp(-d*7));ie()},clash(){let d=0;for(let E=0;E<Q;E++)for(let y=0;y<Q;y++)if(E!==y)for(let n=6;n<j;n++){let s=A(E,n),r=x(s[0],s[1],s[2],y,5)+G.r;d=Math.max(d,(X[n]+G.r)*.46-r)}return d},contacts(d){let E=[];for(let y=0;y<Q;y++)for(let n=y+1;n<Q;n++)for(let s=5;s<j;s++){let r=A(y,s),l=x(r[0],r[1],r[2],n,3)-X[s];l<d&&E.push({from:r,to:he([r[0],r[1],r[2]],G.n,-(G.d+G.r)),gap:l})}return E},node:A,startRipple(){w=k,f=e()<.5?1:-1},start(d,E,y,n=4){C.push({kind:d,a:E,b:y,start:k,time:n,seed:e()})}}}var ft=Array.from({length:Q},(e,t)=>{let o=(t-4)/4;return[o*4.3,31.6+(t%2?1.5:-.9)-1.5*o*o,-21.2-(t%2?.2:.9)+1.6*o*o]});var Be=`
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
float nl=dot(N,keyDir),through=exp(-.30*max(0.,deep-.5)),wrap=smoothstep(-.42,.95,nl);
float lit=wrap*mix(.10,1.,through);
vec3 c=albedo*keyColor*lit*.63*mix(vec3(.38,.37,.44),vec3(1.),open);
vec3 dome=mix(groundColor,skyColor,.5+.5*dot(N,upDir));
c+=albedo*dome*mix(vec3(.215,.20,.285),vec3(1.),open*open);
c+=albedo*albedo*vec3(1.06,.99,.92)*(keyColor*.10*(.4+.6*through)+.10*dome)*open;
float th=dot(normalize(T-N*.09),H),t2=dot(normalize(T+N*.16),H);
c+=keyColor*through*(.10*pow(max(0.,1.-th*th),52.)+.10*albedo*pow(max(0.,1.-t2*t2),9.))*smoothstep(-.25,.5,nl)*open*open;
float edge=pow(1.-clamp(abs(dot(N,V)),0.,1.),2.2),behind=smoothstep(.1,-.9,dot(V,keyDir));
c+=keyColor*albedo*edge*behind*through*.75*open;
c+=backColor*albedo*(.16+.84*edge)*smoothstep(-.3,.9,dot(N,backDir))*open;
float side=smoothstep(-1.,1.,1.5*dot(N,rightDir));
c+=albedo*mix(screenL,screenR,side)*smoothstep(-.35,.9,dot(N,screenDir))*(.35+.65*open);
return c;
}`,st=`
uniform sampler2D bones;
mat4x3 joint(float j){int x=int(j+.5)*3;vec4 a=texelFetch(bones,ivec2(x%240,x/240),0),b=texelFetch(bones,ivec2((x+1)%240,x/240),0),c=texelFetch(bones,ivec2((x+2)%240,x/240),0);
return transpose(mat3x4(a,b,c));}
mat4x3 pose(vec4 j,vec4 w){mat4x3 m=joint(j.x)*w.x;if(w.y>0.)m+=joint(j.y)*w.y;if(w.z>0.)m+=joint(j.z)*w.z;if(w.w>0.)m+=joint(j.w)*w.w;return m;}
vec3 unpack(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-v.z,0.);v.x+=v.x>=0.?-t:t;v.y+=v.y>=0.?-t:t;return normalize(v);}`,dt=`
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
}`,ot=`
uniform sampler2D tails;uniform int tail;uniform ivec3 friends;uniform vec3 friendly;
const int LAST=${j-1};const float SEG=float(LAST);
vec4 cell(int i,int row,int k){return texelFetch(tails,ivec2(clamp(k,0,LAST),i*4+row),0);}
uniform float fullness;
${ut}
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
}`;function ht(e,t){let o=(Y,X)=>`#version 300 es
`+X.replaceAll("LAMP_RANGE",t.toFixed(2)).replaceAll("LENGTH","tailLength").replace("precision highp float;",`precision highp float;
#define ${Y}
uniform float tailLength;
`),b=o("COAT",Be+st+dt+`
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
r+=across*s*(.016+.03*len)*(.6+.8*seed);
d=d*(.74+.28*seed)+across*s*len*(.05+.14*hash(seed*91.))+n*len*.09*(seed-.4);
b*=.7+.5*seed;
}
mat4x3 m=pose(joints,weights);
vec3 p=m*vec4(r,1.);mat3 q=mat3(m);
vec3 D=q*d,B=q*b,G=q*n;
float hang=smoothstep(1.6,6.5,len)*.62;
D.y-=len*hang;D-=G*min(0.,dot(D,G)-.10*len*(1.-info.y));D*=len/max(length(D),.01);
float loose=min(1.,len*.28);
vec3 air=wind*(.55+.45*sin(time*2.3+r.x*.34+r.z*.22+seed*1.7))*loose*len*.16;
vec3 at=p+D*t+B*2.*t*(1.-t)+air*t*t,to=D+B*(2.-4.*t)+air*2.*t;
mat4 mv=view*model;
vec3 eye=(mv*vec4(at,1.)).xyz,T=normalize(mat3(mv)*to),Nn=normalize(mat3(mv)*G);
vec3 N=normalize(Nn+T*.34);
float open=info.x*mix(mix(.62,.16,furry),1.,smoothstep(0.,.9,t+.22*(1.-loose)))*mix(1.,.62+.55*lock,furry*.8);
vec3 white=mix(vec3(.69,.67,.785),vec3(.91,.92,.955),.25+.75*t)*mix(.84,1.05,tone)*(.92+.12*seed);
vec3 albedo=mix(white,vec3(.045,.04,.05),info.y);
if(whisker){albedo=vec3(.42,.42,.45);open=1.;}
vec3 c=furLight(eye,N,T,albedo,open,buried((model*vec4(at,1.)).xyz)*(1.-.25*t));
float taper=whisker?1.-.85*t:1.-.9*t*t;
strand(eye,(mv*vec4(p,1.)).z,T,thick*.06*thicken*(whisker?1.:mix(.9,1.5,loose)),taper,side,whisker?0.:fract(seed*7.31+.13*float(child)),c);
}`),u=o("PLUME",Be+ot+dt+`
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
float reach=s0+o.x/tailLength,pinch=1.-.78*smoothstep(.84,1.12,reach);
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
float open=mix(.20,1.,smoothstep(.30,.98,depth))*(1.-.66*shut*(1.-.35*t))*(.66+.44*lock);
float sEnd=s0+o.x/tailLength;
vec3 white=mix(vec3(.66,.64,.775),vec3(.915,.93,.965),.15+.85*t)*(.91+.13*seed);
float tip=smoothstep(.62,1.04,sEnd+.05*(seed-.5));
vec3 tint=glowColor/max(.001,max(glowColor.r,max(glowColor.g,glowColor.b)));
vec3 albedo=mix(white,white*mix(vec3(1.),tint,.30),tip*min(1.,glow));
vec3 c=furLight(eye,normalize(Nn+T*.25),T,albedo,open,buried((model*vec4(p,1.)).xyz)*(1.-.3*t));
float pulse=.82+.18*sin(time*1.4+float(tail)*1.9);
c+=glowColor*glow*tip*tip*(.22+.78*t)*(pulse*.26+.75*h.flare)*(.55+.45*open);
strand(eye,(mv*vec4(a.p,1.)).z,T,bow.w*thicken,1.-.88*t*t,edge,fract(seed*5.77),c);
}`),R=o("SKIN",Be+st+`
layout(location=0) in vec3 root;layout(location=1) in vec2 normal;layout(location=2) in vec2 info;layout(location=3) in vec3 color;layout(location=4) in vec4 joints;layout(location=5) in vec4 weights;layout(location=6) in float bare;
uniform float grid;
out float shortCoat;
out vec3 eye,N,tint,rest,gaze;out float ao;flat out int part;
void main(){
mat4x3 m=pose(joints,weights);rest=root*grid;vec3 n=unpack(normal);
vec3 p=m*vec4(rest,1.);mat4 mv=view*model;
eye=(mv*vec4(p,1.)).xyz;N=mat3(mv)*(mat3(m)*n);tint=color*color;ao=info.y;shortCoat=bare;part=int(info.x*255.+.5);
gaze=transpose(mat3(m))*(transpose(mat3(mv))*(-eye));
gl_Position=projection*vec4(eye,1.);
}`),V=o("CORE",Be+ot+`
layout(location=0) in vec2 at;
out float shortCoat;
out vec3 eye,N,tint,rest,gaze;out float ao;flat out int part;
void main(){
Place o=along(tail,at.x);vec3 up=cross(o.t,o.side),n=o.side*cos(at.y)+up*sin(at.y);
float end=1.-smoothstep(.72,.97,at.x);
vec3 p=o.p+n*o.r*.47*end;float shut;p=meet(p,o,.47,shut);
mat4 mv=view*model;eye=(mv*vec4(p,1.)).xyz;N=mat3(mv)*n;
float tip=smoothstep(.76,1.02,at.x);
tint=mix(vec3(.60,.58,.69),glowColor,tip*.3*min(1.,glow));ao=.34*(1.-.5*shut);rest=vec3(at.x*90.,at.y*9.,float(tail));gaze=vec3(0.);shortCoat=0.;part=-1;
gl_Position=projection*vec4(eye,1.);
}`),P=o("SURFACE",Be+`
in vec3 eye,N,tint,rest,gaze;in float ao,shortCoat;flat in int part;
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
vec3 c=furLight(eye,n,normalize(cross(n,upDir+.01)),mix(tint,vec3(.87,.86,.91),s*.75*(1.-smoothstep(.06,.18,tint.r-tint.b)))*mix(.66+.3*g,.95+.12*g,s),ao*mix(.26,.93,s),mix(2.4,.5,s));
pixel=vec4(display(c),1.);return;
}
float gloss=part==2?38.:part==4?70.:part==5?90.:part==6?55.:part==10?60.:20.;
float wet=part==2?(rest.z>40.?.24:.08):part==4?.42:part==5?.5:part==6?.45:part==10?.25:.12;
vec3 base=tint;
if(part==2){float g=noise(rest*9.)*.6+noise(rest*21.)*.4;n=normalize(n+.22*(vec3(noise(rest*14.),noise(rest*14.+7.),noise(rest*14.+13.))-.5));base*=.7+.5*g;}
vec3 R=reflect(-V,n);float f=.04+.5*pow(1.-max(0.,dot(n,V)),4.);
float in_=part==5||part==6||part==8?.55:1.;
vec3 c=base*(keyColor*max(0.,nl*.8+.2)+mix(groundColor,skyColor,.5+.5*dot(n,upDir))+.5*(screenL+screenR)*max(0.,dot(n,screenDir)))*ao*in_;
c+=(world(R)*f*wet*1.2+keyColor*wet*pow(max(0.,dot(n,H)),gloss)*1.2)*ao*in_;
pixel=vec4(display(c),1.);
}`),D=o("HAIR",`precision highp float;
in vec3 shade;out vec4 pixel;
vec3 display(vec3 c){c=max(c,0.);c=mix(c,1.-exp(-1.18*c),smoothstep(.45,1.2,c));return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.4166667))-.055,step(.0031308,c));}
void main(){pixel=vec4(display(shade),1.);}`),_=o("DSKIN",Be+st+`
layout(location=0) in vec3 root;layout(location=1) in vec2 normal;layout(location=2) in vec2 info;layout(location=3) in vec3 color;layout(location=4) in vec4 joints;layout(location=5) in vec4 weights;
uniform float grid;
void main(){gl_Position=lamp*(model*vec4(pose(joints,weights)*vec4(root*grid,1.),1.));}`),v=o("DCORE",Be+ot+`
layout(location=0) in vec2 at;
void main(){Place o=along(tail,at.x);vec3 up=cross(o.t,o.side);gl_Position=lamp*(model*vec4(o.p+(o.side*cos(at.y)+up*sin(at.y))*o.r*.62,1.));}`),N=`#version 300 es
precision highp float;out vec4 pixel;void main(){pixel=vec4(1.);}`,C=o("HALO",Be+ot+`
out vec2 uv;out float power;
void main(){
int i=gl_InstanceID;vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;uv=q;
vec3 a=cell(i,0,LAST).xyz,b=cell(i,0,LAST-2).xyz;float f=cell(i,1,LAST).w;power=.5+1.7*f;
vec4 e=view*model*vec4(a+normalize(a-b)*2.2,1.);e.xy+=q*(11.+6.*f)*unitSize;e.z+=4.*unitSize;gl_Position=projection*e;
}`),U=o("HALOF",`precision highp float;
in vec2 uv;in float power;uniform vec3 glowColor;uniform float glow;out vec4 pixel;
void main(){float r=length(uv);float a=exp(-r*r*4.2)-.015;if(a<=0.)discard;pixel=vec4(glowColor*a*power*glow*.15,0.);}`);return{coatVertex:b,plumeVertex:u,skinVertex:R,coreVertex:V,surface:P,hair:D,depthSkin:_,depthCore:v,nothing:N,halo:C,haloPaint:U}}var Vt={glowColor:[.34,.78,1.25],glow:1,iris:[.24,.74,1],pupil:.3};async function pt(e){return new Uint8Array(await new Response(new Blob([e]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer())}function rt(e,t,o,b,u=[]){let R=9+b.reduce((_,v)=>_+v,0)&-4,V=new Uint8Array(o*R),P=new DataView(V.buffer);for(let _=0;_<3;_++){let v=0;for(let N=0;N<o;N++){let C=e[t+N]|e[t+o+N]<<8;v=v+(C>>>1^-(C&1))<<16>>16,P.setInt16(N*R+2*_,v,!0)}t+=2*o}let D=6;return b.forEach((_,v)=>{for(let N=0;N<_;N++,D++){let C=0,U=u.includes(v+1);for(let Y=0;Y<o;Y++)C=U?C+e[t+Y]&255:e[t+Y],V[Y*R+D]=C;t+=o}}),{data:V,stride:R,at:t}}async function bt(e){let t=await pt(e),o=new DataView(t.buffer),b=o.getUint32(0,!0),u=JSON.parse(new TextDecoder().decode(t.subarray(4,4+b))),R=4+b,V=Y=>{let X=new Float32Array(t.slice(R,R+Y*4).buffer);return R+=Y*4,X},P={names:u.names,count:u.joints,rest:V(u.joints*4),sit:V(u.joints*7),stand:V(u.joints*7)},D=rt(t,R,u.vertices,[2,2,3,4,4,1]);R=D.at;let _=new Uint16Array(u.triangles*3),v=0;for(let Y=0;Y<_.length;Y++){let X=0,$=0,ee;do ee=t[R++],X+=(ee&127)*2**$,$+=7;while(ee>127);v+=X%2?-(X+1)/2:X/2,_[Y]=v}let N=[3,1,3,1,2,1,1,1,4,4],C=rt(t,R,u.whiskers,N);R=C.at;let U=[];for(let Y of u.coat.slice(0,2)){let X=rt(t,R,Y,N,[2]);R=X.at,U.push(X.data)}return{head:u,bones:P,skin:D,index:_,whiskers:C.data,coat:U}}async function xt(e,t){let o=await pt(e),b=[],u=0;for(let R of t.slice(2)){let V=rt(o,u,R,[3,1,3,1,2,1,1,1,4,4],[2]);u=V.at,b.push(V.data)}return b}function Ft(e,t){let o=9173,b=()=>(o=Math.imul(o,1664525)+1013904223>>>0)/4294967296,u=(_,v,N)=>{let C=Math.max(0,Math.min(1,(N-_)/(v-_)));return C*C*(3-2*C)},R=Qe,V=360,P=Array.from({length:V},(_,v)=>({s:(v+.5)/V,a:v*2.39996%6.28319,k:.5+.42*b(),w:b()})),D=new Float32Array(e*12);for(let _=0;_<e;_++){let v=0;do v=b();while(b()*1.05>.4+.6*R(v)/9.7);let N=b()*6.28319,C=u(.8,1,v),U=R(v)*.42*(1-.8*C),Y=b()<.13,X=(R(v)-U)*(.66+.38*Math.sqrt(b()))*(Y?1.16:1),$=.4+.15*(b()-.5)+.1*u(.25,0,v),ee=X/Math.tan($)*(.86+.3*b())*(1-.25*u(.1,0,v))+C*6.5+1;X*=1-.62*C,ee=Math.min(ee,(.985+.17*b()*b()-v)*t);let i=(b()-.5)*(X*.34+C*2.4),k=9,W=P[0];for(let w=Math.max(0,Math.floor(v*V)-24);w<Math.min(V,Math.floor(v*V)+24);w++){let f=P[w],A=Math.atan2(Math.sin(f.a-N),Math.cos(f.a-N))*R(v)*.72,z=(f.s-v)**2*t*t*.36+A*A;z<k&&(k=z,W=f)}if(k<9){let w=Math.atan2(Math.sin(W.a-N),Math.cos(W.a-N))*R(v);i+=w*W.k*.8,ee+=(W.s-v)*t*W.k*.5,X*=.93+.14*W.w}ee=Math.max(.4,ee);let ae=Math.hypot(ee,X,i),ne=Math.min(.999,X/(R(v)-U+.01)*.8);D.set([v,N,U,Math.floor(W.w*8)+Math.min(.999,b()),ee/ae,X/ae,i/ae,ae,-.05,.13+.07*b(),.05*(b()-.5),Y?.036:.024+.016*b()],_*12)}return D}function yt(e,t,o={}){let u=o.plume??15e3,R=lt(t.bones),V=mt(o.random),P=V.setup.length,D=ht(P,190),_={},v=[];for(let[c,m,S]of[["coat",D.coatVertex,D.hair],["plume",D.plumeVertex,D.hair],["skin",D.skinVertex,D.surface],["core",D.coreVertex,D.surface],["shadeSkin",D.depthSkin,D.nothing],["shadeCore",D.depthCore,D.nothing],["halo",D.halo,D.haloPaint]]){let F=e.createProgram();for(let[B,Z]of[[e.VERTEX_SHADER,m],[e.FRAGMENT_SHADER,S]]){let oe=e.createShader(B);e.shaderSource(oe,Z),e.compileShader(oe),e.attachShader(F,oe),v.push(oe)}e.linkProgram(F),_[c]={program:F,u:{}}}let N=e.getExtension("KHR_parallel_shader_compile"),C=()=>!N||Object.values(_).every(c=>e.getProgramParameter(c.program,N.COMPLETION_STATUS_KHR)),U=()=>{for(let[c,m]of Object.entries(_)){if(!e.getProgramParameter(m.program,e.LINK_STATUS))throw Error("Fox "+c+": "+e.getAttachedShaders(m.program)?.map(S=>e.getShaderInfoLog(S)).join(`
`)+e.getProgramInfoLog(m.program));for(let S=0;S<e.getProgramParameter(m.program,e.ACTIVE_UNIFORMS);S++){let F=e.getActiveUniform(m.program,S).name.replace("[0]","");m.u[F]=e.getUniformLocation(m.program,F)}}v.forEach(c=>e.deleteShader(c)),v.length=0},Y=[],X=[],$=(c,m)=>{let S=e.createBuffer();return e.bindBuffer(c,S),e.bufferData(c,m,e.STATIC_DRAW),Y.push(S),S},ee=()=>{let c=e.createVertexArray();return X.push(c),e.bindVertexArray(c),c},i=(c,m,S,F,B,Z,oe=0)=>{e.enableVertexAttribArray(c),e.vertexAttribPointer(c,m,S,F,B,Z),e.vertexAttribDivisor(c,oe)};e.bindVertexArray(null);let k=[];for(let c=0;c<3;c++)for(let m=0;m<5;m++){let S=c*12+m*2;k.push(S,S+1,S+2,S+1,S+3,S+2)}let W=$(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(k));function ae(c){let m=ee(),S=$(e.ARRAY_BUFFER,c),F=28,B=e.BYTE,Z=e.UNSIGNED_BYTE;return e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,W),i(0,3,e.SHORT,!1,F,0,1),i(2,3,B,!0,F,6,1),i(3,1,Z,!0,F,9,1),i(4,3,B,!0,F,10,1),i(5,1,Z,!0,F,13,1),i(6,2,B,!0,F,14,1),i(1,2,Z,!0,F,16,1),i(7,1,Z,!0,F,18,1),i(8,4,Z,!1,F,19,1),i(9,4,Z,!0,F,23,1),{vao:m,buffer:S}}let ne=t.head.coat.reduce((c,m)=>c+m,0),w=ae(ne*28),f=0,A=c=>{let m=new Uint32Array(c.slice().buffer),S=c.length/28,F=77;for(let B=S-1;B>0;B--){F=Math.imul(F,1664525)+1013904223>>>0;let Z=Math.floor(F/4294967296*(B+1));for(let oe=0;oe<7;oe++){let J=m[B*7+oe];m[B*7+oe]=m[Z*7+oe],m[Z*7+oe]=J}}return m},z=c=>{e.bindBuffer(e.ARRAY_BUFFER,w.buffer);for(let m of c)e.bufferSubData(e.ARRAY_BUFFER,f*28,A(m)),f+=m.length/28};z(t.coat);let g=ae(t.whiskers),G=ee();$(e.ARRAY_BUFFER,t.skin.data);{let c=t.skin.stride;i(0,3,e.SHORT,!1,c,0),i(1,2,e.BYTE,!0,c,6),i(2,2,e.UNSIGNED_BYTE,!0,c,8),i(3,3,e.UNSIGNED_BYTE,!0,c,10),i(4,4,e.UNSIGNED_BYTE,!1,c,13),i(5,4,e.UNSIGNED_BYTE,!0,c,17),i(6,1,e.UNSIGNED_BYTE,!0,c,21)}$(e.ELEMENT_ARRAY_BUFFER,t.index);let x=ee();$(e.ARRAY_BUFFER,Ft(u,P)),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,W);for(let c=0;c<3;c++)i(c,4,e.FLOAT,!1,48,c*16,1);let M=ee(),H=14,q=46,re=[],te=[];for(let c=0;c<=q;c++)for(let m=0;m<H;m++)if(re.push(c/q,m/H*6.28319),c){let S=c*H+m,F=c*H+(m+1)%H;te.push(S-H,F-H,S,S,F-H,F)}$(e.ARRAY_BUFFER,new Float32Array(re)),i(0,2,e.FLOAT,!1,8,0),$(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(te));let de=ee();e.bindVertexArray(null);let ie=(c,m,S,F,B)=>{let Z=e.createTexture();e.bindTexture(e.TEXTURE_2D,Z),e.texImage2D(e.TEXTURE_2D,0,S,c,m,0,F,B,null);for(let[oe,J]of[[e.TEXTURE_MIN_FILTER,e.NEAREST],[e.TEXTURE_MAG_FILTER,e.NEAREST],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,oe,J);return Z},d=768,E=Math.ceil(t.head.joints*3/240),y=new Float32Array(240*E*4),n=ie(240,E,e.RGBA32F,e.RGBA,e.FLOAT),s=ie(j,Q*4,e.RGBA32F,e.RGBA,e.FLOAT),r=ie(d,d,e.DEPTH_COMPONENT24,e.DEPTH_COMPONENT,e.UNSIGNED_INT),l=e.createFramebuffer(),a=e.getParameter(e.FRAMEBUFFER_BINDING);e.bindFramebuffer(e.FRAMEBUFFER,l),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,r,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),e.bindFramebuffer(e.FRAMEBUFFER,a);let h=!0,p=!1,T=!1,O=new Float32Array(Q*3),I=[0,0,0],L={rig:R,tails:V,look:{...Vt},mood:tt("sit"),get settled(){return p},get strands(){return{coat:f*3,tails:u*Q*3}},addCoat:z,wind:I,tailRoots(){return ft.map(c=>R.point("Hips",c))},update(c,m={}){R.pose(L.mood);let S=L.tailRoots();V.update(c,S,m.heading??R.dir("Hips",[0,.1,-1]),m),h=!0,T=!0},draw(c,m,S,F,B,Z,oe={},J=0){if(!T)return;if(!p){if(!oe.wait&&!C())return;U(),p=!0}let ye=Math.hypot(S[0],S[1],S[2]),xe=e.getParameter(e.FRAMEBUFFER_BINDING),Se=e.getParameter(e.VIEWPORT);if(h){h=!1,y.set(R.matrices),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,n),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,0),e.texSubImage2D(e.TEXTURE_2D,0,0,0,240,E,e.RGBA,e.FLOAT,y),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,s),e.texSubImage2D(e.TEXTURE_2D,0,0,0,j,Q*4,e.RGBA,e.FLOAT,V.texture);for(let me=0;me<Q;me++)for(let Fe=0;Fe<3;Fe++){let le=V.friends[me*3+Fe],Ue=Math.min(V.near[me*Q+le],V.near[le*Q+me]);O[me*3+Fe]=Math.max(0,Math.min(1,(6-Ue)/6))}}let Te=K(S,F,ye),Me=me=>{let{program:Fe,u:le}=_[me];e.useProgram(Fe);let Ue=(ve,Ne)=>le[ve]&&e.uniformMatrix4fv(le[ve],!1,Ne),pe=(ve,Ne,nt=[0,0,0])=>{if(le[ve]){let ze=Ne??nt;e.uniform3f(le[ve],ze[0],ze[1],ze[2])}},Re=(ve,Ne)=>le[ve]&&e.uniform1f(le[ve],Ne),Ge=(ve,Ne)=>le[ve]&&e.uniform1i(le[ve],Ne);Ue("model",S),Ue("view",c),Ue("projection",m),Ue("lamp",Te),pe("keyDir",B.keyDir),pe("keyColor",B.keyColor),pe("skyColor",B.skyColor),pe("groundColor",B.groundColor),pe("backDir",B.backDir,[0,0,-1]),pe("backColor",B.backColor),pe("screenL",B.screenL),pe("screenR",B.screenR),pe("screenDir",B.screenDir,[0,0,-1]),pe("rightDir",B.rightDir,[1,0,0]),pe("upDir",B.upDir,[0,1,0]),pe("glowColor",L.look.glowColor),pe("irisColor",L.look.iris),Re("unitSize",ye),Re("time",J),Re("glow",L.look.glow),Re("pupil",L.look.pupil),Re("grid",t.head.scale),Re("tailLength",P),Re("fullness",V.setup.full),pe("wind",I),Ge("depthMap",3),Ge("bones",1),Ge("tails",2),le.screen&&e.uniform2f(le.screen,Z[0],Z[1]);let Le=t.bones.rest,_e=R.id.GlobeL*4,qe=R.id.GlobeR*4;return pe("globeL",[Le[_e],Le[_e+1],Le[_e+2]]),pe("globeR",[Le[qe],Le[qe+1],Le[qe+2]]),le},ue=(me,Fe)=>{for(let le=0;le<Q;le++)e.uniform1i(me.tail,le),me.friends&&e.uniform3i(me.friends,V.friends[le*3],V.friends[le*3+1],V.friends[le*3+2]),me.friendly&&e.uniform3f(me.friendly,O[le*3],O[le*3+1],O[le*3+2]),Fe()};e.disable(e.BLEND),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.depthMask(!0),e.disable(e.CULL_FACE),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,null),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,n),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,s),oe.shaded||(e.bindFramebuffer(e.FRAMEBUFFER,l),e.viewport(0,0,d,d),e.clear(e.DEPTH_BUFFER_BIT),e.bindVertexArray(G),Me("shadeSkin"),e.drawElements(e.TRIANGLES,t.index.length,e.UNSIGNED_SHORT,0),e.bindVertexArray(M),ue(Me("shadeCore"),()=>e.drawElements(e.TRIANGLES,te.length,e.UNSIGNED_SHORT,0)),e.bindFramebuffer(e.FRAMEBUFFER,xe),e.viewport(Se[0],Se[1],Se[2],Se[3])),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,r),e.bindVertexArray(G),Me("skin"),e.drawElements(e.TRIANGLES,t.index.length,e.UNSIGNED_SHORT,0),e.bindVertexArray(M),ue(Me("core"),()=>e.drawElements(e.TRIANGLES,te.length,e.UNSIGNED_SHORT,0));let Xe=oe.full??!0,Ve=Xe?90:30,Je=Math.min(1,oe.coat??1),Ze=Math.max(1,Math.round(f*Je)),We=Math.max(1,Math.round(u*Math.min(1,oe.tails??1))),ke=Me("coat");e.uniform1i(ke.whisker,0),e.uniform1f(ke.thicken,1.3*Math.min(2.7,(ne/Ze)**.85)*(Xe?1:1.75)),e.bindVertexArray(w.vao),e.drawElementsInstanced(e.TRIANGLES,Ve,e.UNSIGNED_SHORT,0,Ze),e.uniform1i(ke.whisker,1),e.uniform1f(ke.thicken,1),e.bindVertexArray(g.vao),e.drawElementsInstanced(e.TRIANGLES,30,e.UNSIGNED_SHORT,0,t.head.whiskers),ke=Me("plume"),e.uniform1f(ke.thicken,1.25*Math.min(3,(15e3/We)**.85)*(Xe?1:1.75)),e.bindVertexArray(x),ue(ke,()=>e.drawElementsInstanced(e.TRIANGLES,Ve,e.UNSIGNED_SHORT,0,We)),L.look.glow>0&&(Me("halo"),e.bindVertexArray(de),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.depthMask(!1),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,Q),e.depthMask(!0),e.disable(e.BLEND));for(let me of[3,2,1,0])e.activeTexture(e.TEXTURE0+me),e.bindTexture(e.TEXTURE_2D,null);e.bindVertexArray(null),e.useProgram(null)},setTailLength(c){P=c,V.configure({length:c})},dispose(){Y.forEach(c=>e.deleteBuffer(c)),X.forEach(c=>e.deleteVertexArray(c)),Object.values(_).forEach(c=>e.deleteProgram(c.program));for(let c of[n,s,r])e.deleteTexture(c);e.deleteFramebuffer(l)}};function K(c,m,S){let F=95*S,B=R.where("Rib"),Z=[0,1,2].map(ue=>c[ue]*B[0]+c[4+ue]*(B[1]+14)+c[8+ue]*(B[2]-14)+c[12+ue]),oe=Math.hypot(...m),J=m.map(ue=>ue/oe),ye=Math.abs(J[1])>.95?[1,0,0]:[0,1,0],xe=[ye[1]*J[2]-ye[2]*J[1],ye[2]*J[0]-ye[0]*J[2],ye[0]*J[1]-ye[1]*J[0]],Se=Math.hypot(...xe);xe=xe.map(ue=>ue/Se);let Te=[J[1]*xe[2]-J[2]*xe[1],J[2]*xe[0]-J[0]*xe[2],J[0]*xe[1]-J[1]*xe[0]],Me=ue=>-(ue[0]*Z[0]+ue[1]*Z[1]+ue[2]*Z[2])/F;return[xe[0]/F,Te[0]/F,-J[0]/F,0,xe[1]/F,Te[1]/F,-J[1]/F,0,xe[2]/F,Te[2]/F,-J[2]/F,0,Me(xe),Me(Te),-Me(J),1]}return L}var Ke={at:[-.001,1.189,-.416],wide:.236,high:.044};function vt(e){let t=e.createProgram();for(let[D,_]of[[e.VERTEX_SHADER,`#version 300 es
uniform mat4 view,projection;uniform vec3 at;out vec2 p;
void main(){p=(vec2(gl_VertexID&1,gl_VertexID>>1)-.5)*vec2(${Ke.wide},${Ke.high});gl_Position=projection*view*vec4(at+vec3(p,.004),1.);}`],[e.FRAGMENT_SHADER,`#version 300 es
precision highp float;uniform sampler2D face;uniform float dim;uniform vec3 glow;in vec2 p;out vec4 pixel;
void main(){
  vec2 d=abs(p)-vec2(.102-.22*p.y,.0115);if(length(max(d,vec2(0.)))>.010)discard;
  // A mirror swaps left and right.
  vec4 c=texture(face,vec2(.5-p.x/${Ke.wide},.5+p.y/${Ke.high}));
  float horizon=1.-smoothstep(.0,.034,abs(p.y+.018));
  vec3 back=mix(vec3(.026,.05,.106),vec3(.155,.205,.28),horizon);
  pixel=vec4(mix(back,c.rgb*.94+vec3(.012,.022,.04),c.a)*(1.-.2*dim)+glow*.05,1.);
}`]]){let v=e.createShader(D);e.shaderSource(v,_),e.compileShader(v),e.attachShader(t,v),e.deleteShader(v)}e.linkProgram(t);let o=e.createTexture(),b=e.createRenderbuffer(),u=e.createFramebuffer(),R=e.createVertexArray(),V=e.getParameter(e.FRAMEBUFFER_BINDING);e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,o),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,704,128,0,e.RGBA,e.UNSIGNED_BYTE,null);for(let[D,_]of[[e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,D,_);e.bindRenderbuffer(e.RENDERBUFFER,b),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,704,128),e.bindFramebuffer(e.FRAMEBUFFER,u),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,o,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,b),e.bindFramebuffer(e.FRAMEBUFFER,V),e.bindTexture(e.TEXTURE_2D,null),e.bindRenderbuffer(e.RENDERBUFFER,null);let P;return{draw(D,_,v,N,C,U){let Y=e.getParameter(e.FRAMEBUFFER_BINDING),X=e.getParameter(e.VIEWPORT),$=e.getParameter(e.COLOR_CLEAR_VALUE),ee=Ke.at,i=[ee[0]-.15,ee[1]+.015,ee[2]-.27],k=[i[0]-D[0],i[1]-D[1],i[2]-D[2]],W=Math.hypot(...k);k.forEach((M,H)=>k[H]=M/W);let ae=Math.hypot(k[0],k[2]),ne=[k[2]/ae,0,-k[0]/ae],w=[k[1]*ne[2]-k[2]*ne[1],k[2]*ne[0]-k[0]*ne[2],k[0]*ne[1]-k[1]*ne[0]],f=M=>-(M[0]*i[0]+M[1]*i[1]+M[2]*i[2]),A=[ne[0],w[0],k[0],0,ne[1],w[1],k[1],0,ne[2],w[2],k[2],0,f(ne),f(w),f(k),1],z=W/.078,g=.03,G=4,x=[z*128/704,0,0,0,0,z,0,0,0,0,(G+g)/(g-G),-1,0,0,2*G*g/(g-G),0];e.bindFramebuffer(e.FRAMEBUFFER,u),e.viewport(0,0,704,128),e.depthMask(!0),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),_(A,x,[704,128]),e.bindFramebuffer(e.FRAMEBUFFER,Y),e.viewport(X[0],X[1],X[2],X[3]),e.clearColor($[0],$[1],$[2],$[3]),P??=["view","projection","at","face","dim","glow"].map(M=>e.getUniformLocation(t,M)),e.useProgram(t),e.bindVertexArray(R),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,o),e.generateMipmap(e.TEXTURE_2D),e.uniformMatrix4fv(P[0],!1,v),e.uniformMatrix4fv(P[1],!1,N),e.uniform3f(P[2],ee[0],ee[1],ee[2]),e.uniform1i(P[3],0),e.uniform1f(P[4],C),e.uniform3f(P[5],U[0],U[1],U[2]),e.disable(e.BLEND),e.enable(e.DEPTH_TEST),e.disable(e.CULL_FACE),e.drawArrays(e.TRIANGLE_STRIP,0,4),e.bindTexture(e.TEXTURE_2D,null),e.bindVertexArray(null),e.useProgram(null)},dispose(){e.deleteProgram(t),e.deleteTexture(o),e.deleteRenderbuffer(b),e.deleteFramebuffer(u),e.deleteVertexArray(R)}}}var Oe=e=>{let t=Math.max(0,Math.min(1,e));return t*t*(3-2*t)},Ee=(e,t,o,b)=>Oe(e/t)*(1-Oe((e-t-o)/b));function Et(e=Math.random){let t=(r,l)=>r+(l-r)*e(),o=-1,b=!1,u=0,R="",V=-10,P=-10,D=0,_=0,v=t(0,6.28);function N(r,l){let a=0,h=-60;return(p,T,O=!0)=>(T?(a=p+t(r,l),h=-60):p>=a&&O&&(h=p,a=p+t(r,l)),p-h)}let C=N(2.1,6.6),U=N(3.2,8.5),Y=N(3.5,7.8),X=N(15,20),$=N(10,23),ee=N(7,14),i=N(4.2,8.6),k=N(6.5,14),W=0,ae=0,ne=0,w=0,f=0,A=0,z=0,g=0,G=1,x=0,M=0,H=0,q=0,re=0,te="",de=0,ie=0,d=1,E=1,y=4,n=0,s=0;return(r,l=0)=>{let a=r.t??0,h=o<0||a<o||a-o>1||r.reduced,p=h?0:a-o;o=a;let T=r.reduced?0:1;re=r.reduced?+!!r.watching:Math.min(1,Math.max(0,re+p*(r.watching?.59:-1.02)));let O=Oe((re-.075)/.925);h&&(D=_=n=s=0,V=P=-10,R="",te="",ie=0,W=f=A=z=0,x=M=H=q=0),r.passenger&&(!b||u!==r.hello)&&(V=a),b=!!r.passenger,u=r.hello;let I=a-V,L=Ee(I,.56,1.28,.76)*T,K=Ee(I-.67,.33,.05,.49)*T,c=r.passingCards,m=!r.watching&&!r.focusCard&&!L&&!l&&!r.reduced&&s<.05&&c&&c.length>0,S=ee(a,h,!!m);if(m&&!S){let ze=t(1.65,3.25),at=c.filter(ct=>Math.abs(ct.x)<.82&&(ct.secondsLeft??1/0)>=ze);at.length&&(te=at[Math.floor(e()*at.length)].key,de=a+ze)}(!m||a>=de)&&(te="");let F=te?c?.find(ze=>ze.key===te):void 0;F||(te="");let B=r.focusCard??F;B&&B.key!==R&&(P=a),R=B?.key??"";let Z=1-Math.exp(-p*(r.focusCard?7:5.4));ie+=(+!!B-ie)*Z,D+=((B?.x??0)-D)*Z,_+=((B?.y??0)-_)*Z;let oe=C(a,h);oe||(E=r.passingSide||(e()<.5?1:-1));let J=Ee(oe,.105,.055,.29)*T,ye=U(a,h),xe=Ee(ye,.12,.29,.27)*Math.sin(ye*29)*T,Se=Y(a,h),Te=!l&&!L&&!r.focusCard,Me=X(a,h,Te&&!r.watching);s+=((Te&&!r.watching?Ee(Me,.47,.82,.56):0)-s)*(1-Math.exp(-p*15));let ue=$(a,h,Te&&!r.watching);ue||(y=t(4.5,8),d=t(.8,1));let Xe=Ee(ue,1.48,y,1.4)*(1-Oe(Math.abs(r.bend)/.48))*(1-O);n+=(Xe-n)*(1-Math.exp(-p*6));let Ve=T*(1-Math.max(L,s,l)),Je=Ve*((B?.34:0)+.66*Ee(a-P,.2,.28,.63)),Ze=Math.sin(a*(2*Math.PI/4.5)+v)*T,We=n*Oe((ue-.64)/1.65)*d*(1-.34*Math.max(L,s,l,ie*.5)),ke=Te&&!r.watching&&!B&&s<.05,me=i(a,h,ke&&ie<.08);me||(W=W&&e()<.78?-W:e()<.5?-1:1,ae=W<0?t(.68,1.01):t(.49,.78),ne=t(.48,1.55),w=t(-.06,.105));let Fe=Ee(me,.74,ne,1.04),le=.045*Math.sin(a*1.14+v)+.028*Math.sin(a*.56),Ue=W*ae*Fe*(1-.11*Oe(me-.76)),pe=ke?Ue+le+.21*r.bend:0;f+=(pe-f)*(1-Math.exp(-p*(ke?6:9))),A+=(f-A)*(1-Math.exp(-p*3.3));let Re=1-Math.exp(-p*11);x+=(D*.68-ie*.16-x)*Re,M+=(_*.21-M)*Re,H+=(D*.123-H)*Re,q+=(f-q)*Re;let Ge=q*Ve,Le=k(a,h,Te&&!r.watching&&s<.1);Le||(g=t(.76,1.14)*(e()<.5?-1:1),G=t(.76,1.18));let _e=Le*G,qe=Ee(_e,.44,.03,.62)-.68*Ee(_e-.62,.53,.06,.7)+.26*Ee(_e-1.42,.39,.02,.65);z+=(g*qe-z)*(1-Math.exp(-p*5.2));let ve=z*Ve,Ne=T*Math.abs(g)*(Ee(_e,.39,.01,.55)+.46*Ee(_e-.75,.41,.02,.6)),nt=T*(.036+.084*We)*(Math.sin(a*.81+v)+.43*Math.sin(a*1.31))+Ve*(.155*A+.19*z);return{breath:Ze,rest:n,greeting:L,nod:K,glance:s,quiver:xe,sink:We,sway:nt,tracking:te,wiggle:ve,lift:Ne,cinema:O,scan:Ge,gaze:-.31*Oe(l)*(1-L)*T,tail:T*(.72*Math.sin(a*1.09+v)+.28*Math.sin(a*1.79)),wheel:T*(.021*Math.sin(a*1.26+v)+.009*Math.sin(a*2.22)),left:.3*Je+(E<0?.43*J:0)+.16*L,right:.3*Je+(E>0?.43*J:0)+.16*L,blink:T*Math.max(Ee(Se,.105,.04,.16),Ee(I-.65,.31,.12,.39)),yaw:x*Ve,pitch:M*Ve+w*Math.abs(Ge)+.026*ve,roll:H*Ve-.105*Ge-.108*ve}}}var wt=[{x:0,z:1.265},{x:-.414,z:.055},{x:.414,z:.055},{x:-.363,z:1.02},{x:.363,z:1.02}];var we=.0118,Mt=(e,t,o)=>{let b=Math.max(0,Math.min(1,(o-e)/(t-e)));return b*b*(3-2*b)},$e=(e,t,o,b)=>{let u=[0,1,2].map(R=>Math.abs(e[R]-t[R])-o[R]+b);return Math.hypot(Math.max(u[0],0),Math.max(u[1],0),Math.max(u[2],0))+Math.min(Math.max(u[0],u[1],u[2]),0)-b},Dt=e=>Math.min($e(e,[0,.47,-.13],[.72,.1,.29],.05),$e([e[0],e[1],e[2]-.16*(e[1]-.8)],[0,.8,.29],[.71,.29,.085],.06),$e(e,[0,.47,.79],[.7,.11,.28],.05),$e([e[0],e[1],e[2]-.2*(e[1]-.8)],[0,.78,1.2],[.7,.26,.09],.06),$e([Math.abs(e[0]),e[1],e[2]],[.95,.55,.2],[.13,.42,1.3],.05)),Tt={1:{at:[-.414,.565,.045],lean:.46,spread:1,rise:.45,length:92,tilt:.5,pose:"drive"},2:{at:[.414,.565,.03],lean:-.46,spread:1,rise:.45,length:92,tilt:.5,pose:"sit"},3:{at:[-.43,.565,.95],lean:.74,spread:.74,rise:.42,length:84,tilt:.62,pose:"sit"},4:{at:[.43,.565,.95],lean:-.74,spread:.74,rise:.42,length:84,tilt:.62,pose:"sit"}};function Lt(e,t){let o=e.dim??0,b=e.solarColor??[0,0,0],u=Math.max(...b),R=e.cabin&&e.cabin[2]>0?1:0,V=1-.55*o,P=.86*V,D=Math.min(1,u*1.2),_=[-.45,.8,.4],v=e.solar&&u>.02?[0,1,2].map(U=>_[U]*(1-D)+e.solar[U]*D):_,N=Math.hypot(...v)||1,C=R?[.86,.91,.98]:[1,.97,.92];return{keyDir:[v[0]/N,v[1]/N,v[2]/N],keyColor:[0,1,2].map(U=>C[U]*P*(1-.55*D)+b[U]*.85),skyColor:[.37*V,.41*V,.49*V],groundColor:[.2*V,.18*V,.2*V],backDir:[.35,.25,-.9],backColor:[.2*V,.27*V,.38*V],screenL:(e.screenL??[0,0,0]).map(U=>U*o*.9),screenR:(e.screenR??[0,0,0]).map(U=>U*o*.9),screenDir:e.screenDir??[0,0,-1],rightDir:e.rightDir??[1,0,0],upDir:[0,1,0]}}async function qt(e,t=Math.random){let o=await bt(await e("fox.bin")),b,u,R,V=!1,P,D=!1,_=1,v=0,N=-1,C=0,U=0,Y=0,X=0,$=-10,ee=0,i=0,k=0,W=0,ae=Et(t),ne=new Float32Array(16),w,f={eco:!1,still:!1,t:0,eye:[0,1.195,1.265],face:[-.41,1.2,-.2],film:0,near:0,next:!1,lean:0,spread:1,wheel:0},A=(x,M)=>[M[0]-x[0]*we,M[1]+x[1]*we,M[2]-x[2]*we],z=(x,M)=>[(M[0]-x[0])/we,(x[1]-M[1])/we,(M[2]-x[2])/we];function g(x){ne.set([-we,0,0,0,0,we,0,0,0,0,-we,0,x.at[0],x.at[1],x.at[2],1]),u.setTailLength(x.length),u.tails.configure({rise:x.rise,lead:[0,1,-.1],tilt:x.tilt,sag:.12,hook:1.9,fields:[M=>Dt(A(M,x.at))/we,M=>{let H=A(M,x.at),q=f.eye;return(Math.hypot(H[0]-q[0],(H[1]-q[1]+.12)*.8,H[2]-q[2])-.34)/we},M=>{if(f.film<.05)return 99;let H=A(M,x.at),q=f.eye,re=q[2]-H[2];return re<.12?99:Math.max(Math.abs(H[0]-q[0])-.5*re*f.film,Math.abs(H[1]-q[1]-.13*re)-.33*re)*.88/we},M=>f.near<.05?99:(.6+.5*(1-f.near)-A(M,x.at)[2])/we,M=>{let H=A(M,x.at),q=f.eye,re=f.face,te=[re[0]-q[0],re[1]-q[1],re[2]-q[2]],de=Math.max(.12,Math.min(.86,((H[0]-q[0])*te[0]+(H[1]-q[1])*te[1]+(H[2]-q[2])*te[2])/(te[0]**2+te[1]**2+te[2]**2)));return(Math.hypot(H[0]-q[0]-te[0]*de,(H[1]-q[1]-te[1]*de)*.9,H[2]-q[2]-te[2]*de)-.05-.1*de)/we},M=>{let H=A(M,x.at),q=-Math.sign(x.at[0]);return f.next?(-q*H[0]-(_>2?.24:-.06))/we:99}]})}let G={get ready(){return!!u},get fox(){return u},matrix:ne,state:f,update(x,M,H=()=>{}){let q=Tt[M],re=x.t;w=()=>G.update(x,M,H),f.still=x.reduced;let te=N<0||re<N||re-N>1?1/60:re-N;N=re;let de=M!==_||!v;_=M,f.eco=x.eco,f.t=re;let ie=x.ride,d=wt[ie?.seat??0];f.eye=[d.x,1.125+(x.eye??.07),d.z];let E=d.z>.5&&M<=2?1:0;if(U=v?U+(E-U)*(1-Math.exp(-te*2)):E,f.near=U,C+=((x.watching?1:0)-C)*(1-Math.exp(-te*2.2)),f.film=C,f.next=M===1?x.passenger||!!ie?.guests[0]||ie?.seat===2:M===2?ie?.seat!==1:M===3?!!ie?.guests[2]||ie?.seat===4||ie?.seat===0:!!ie?.guests[1]||ie?.seat===3||ie?.seat===0,!u)return;de&&(g(q),v=1);let y=ae(x,Y),n=u.mood={...tt(q.pose)},s=M===1;X!==x.glance&&(X=x.glance,$=re,W=1),k!==x.hello&&(k=x.hello,W=1);let r=re-$;Y=x.reduced?0:s?Mt(0,.68,r)*(1-Mt(1.94,2.77,r)):0;let l=M===1||M===3?-1:1,a=[d.x-q.at[0],d.z-q.at[2]],h=Math.atan2(-a[0],-a[1]),p=Math.max(-1.75,Math.min(1.75,h)),T=-(y.scan+y.yaw)*.8+.35*y.glance*l;n.yaw=T*(1-Y)+p*Y+1.15*l*y.greeting,n.pitch=-y.pitch*.8+.2*y.nod+.05*y.glance-.05*Y+(s?.02:.04)-.03*C,n.roll=-y.roll*.8-.1*Y*l+.06*y.greeting,n.eyes=[Math.max(-.5,Math.min(.5,-(y.scan+y.yaw)*.35+(h-p)*Y*.6)),-y.pitch*.3],n.blink=y.blink,n.squint=.25*y.greeting+.12*y.sink;let O=m=>.15+m*1.6-(m>.36?2.2*(m-.36):0);if(n.ears=[O(y.left),O(y.right)],n.jaw=s?x.mouth??0:0,n.breath=y.breath,n.sway=-.22*y.sway,n.lean=-.1*y.sink-.12*y.cinema,s){let m=-.31*(x.bend+y.wheel/.31);H(m),n.steer=m;let S=F=>{let B=F*1.1+m,Z=.207,oe=Math.sin(B)*Z,J=Math.cos(B)*Z;return z([-.4205+oe,.865+J*.936+.026,-.339-J*.352+.047],q.at)};n.hands=[S(-1),S(1)],n.paws=30,n.feet=[[8.6,4.6+.4*y.lift,22.5],[-8.6,4.6,22.5]],n.toes=[.16,.62,.78]}let I=x.reduced?0:s?1-.45*C:1-.3*C;i+=(Math.sin(re*.9)*.5+Math.sin(re*2.3+1)*.3-i)*Math.min(1,te*2);let L=(x.bend-ee)/Math.max(te,.004);ee=x.bend,W*=Math.exp(-te*.9);let K=Math.sign(q.lean)||1;u.setTailLength(q.length*(1-.13*U)),u.tails.configure({lean:q.lean+K*(.12*U+C*(M<=2?.34:.2)),spread:q.spread*(1-.1*U-.28*C+.16*W),tilt:q.tilt-.2*W-.34*U,full:1-.24*U-.06*C}),W>.99&&u.tails.startRipple();let c=x.reduced?0:1;u.wind[0]=.1*i*c,u.wind[1]=.02,u.wind[2]=-.22*c*(1+.5*i),f.face=A(u.rig.point("Skull",[0,37,38]),q.at),u.update(x.reduced?1/60:Math.min(te,.05),{energy:I,lively:x.reduced?0:1,heading:q.pose==="drive"?[0,.6,-1]:[0,.5,-1],force:[(x.bend*900+Math.max(-4,Math.min(4,L))*500)*c,260*i*c,(-900-500*i)*c*(1-.5*U)]})},draw(x,M,H,q,re){if(V||(R!==x&&(u?.dispose(),b?.dispose(),R=x,b=vt(R),u=yt(R,o,{random:t,plume:15e3}),v=0,P&&u.addCoat(P),N=-1,w?.()),!u||!v))return;!D&&!f.eco&&(D=!0,e("fox-coat.bin").then(r=>xt(r,o.head.coat)).then(r=>{P=r,V||u?.addCoat(r)}).catch(()=>{D=!1}));let te=Lt(q),de=te.keyDir,ie=[0,1,2].map(r=>M[r*4]*de[0]+M[r*4+1]*de[1]+M[r*4+2]*de[2]);re&&(u.look.glowColor=re);let d=Tt[_].at,E=Math.hypot(f.eye[0]-d[0],f.eye[2]-d[2]),y=R.drawingBufferWidth,n=R.drawingBufferHeight,s=Math.max(.42,Math.min(1,75e-5*H[5]*n*.5/Math.max(.35,E)));if(u.draw(M,H,ne,ie,te,[y,n],f.eco?{coat:Math.min(1,12e4/u.strands.coat),tails:.5,full:!1,wait:f.still}:{coat:s,tails:s,wait:f.still},f.t),_===1&&u.settled){let r=(a,h)=>[0,1,2].map(p=>a[p]*h[0]+a[4+p]*h[1]+a[8+p]*h[2]),l=(f.eye[1]-1.195)*.4;b.draw([f.face[0],f.face[1]+.012+l,f.face[2]],(a,h,p)=>u.draw(a,h,ne,ie,{...te,keyDir:r(a,ie),screenDir:r(a,[0,.3,-1]),upDir:r(a,[0,1,0]),rightDir:r(a,[1,0,0]),backDir:r(a,[.5,.4,.8])},p,{coat:f.eco?.12:.3,tails:f.eco?.06:.12,full:!f.eco,shaded:!0},f.t),M,H,q.dim??0,te.screenL??[0,0,0])}},dispose(){V=!0,u?.dispose(),b?.dispose(),u=b=void 0}};return G}export{Lt as cabinLight,qt as cadillacFox};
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
