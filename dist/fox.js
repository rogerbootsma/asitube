var Se=Math.PI/180,xe=(e,o,t=1)=>[e[0]+o[0]*t,e[1]+o[1]*t,e[2]+o[2]*t],he=(e,o)=>[e[0]-o[0],e[1]-o[1],e[2]-o[2]],Fe=(e,o)=>e[0]*o[0]+e[1]*o[1]+e[2]*o[2],Ue=(e,o)=>[e[1]*o[2]-e[2]*o[1],e[2]*o[0]-e[0]*o[2],e[0]*o[1]-e[1]*o[0]],De=e=>Math.hypot(e[0],e[1],e[2]),me=e=>{let o=De(e)||1;return[e[0]/o,e[1]/o,e[2]/o]},$e=(e,o,t)=>[e[0]+(o[0]-e[0])*t,e[1]+(o[1]-e[1])*t,e[2]+(o[2]-e[2])*t],Le=(e,o)=>[e[3]*o[0]+e[0]*o[3]+e[1]*o[2]-e[2]*o[1],e[3]*o[1]-e[0]*o[2]+e[1]*o[3]+e[2]*o[0],e[3]*o[2]+e[0]*o[1]-e[1]*o[0]+e[2]*o[3],e[3]*o[3]-e[0]*o[0]-e[1]*o[1]-e[2]*o[2]],ct=e=>[-e[0],-e[1],-e[2],e[3]];function Ye(e,o){let t=Ue([e[0],e[1],e[2]],o),h=Ue([e[0],e[1],e[2]],[t[0]+e[3]*o[0],t[1]+e[3]*o[1],t[2]+e[3]*o[2]]);return[o[0]+2*h[0],o[1]+2*h[1],o[2]+2*h[2]]}function Ze(e,o,t=0){let[h,b,x,T,U,V]=[Math.cos(e*Se/2),Math.sin(e*Se/2),Math.cos(o*Se/2),Math.sin(o*Se/2),Math.cos(t*Se/2),Math.sin(t*Se/2)];return Le(Le([0,b,0,h],[T,0,0,x]),[0,0,V,U])}function ot(e,o){let t=Ue(e,o),h=1+Fe(e,o),b=Math.hypot(t[0],t[1],t[2],h);return b<1e-5?[0,1,0,0]:[t[0]/b,t[1]/b,t[2]/b,h/b]}function dt(e,o,t){let b=e[0]*o[0]+e[1]*o[1]+e[2]*o[2]+e[3]*o[3]<0?-1:1,x=[0,0,0,0];for(let U=0;U<4;U++)x[U]=e[U]*(1-t)+o[U]*b*t;let T=Math.hypot(...x);return[x[0]/T,x[1]/T,x[2]/T,x[3]/T]}function ut(e,o=.05){let t=Math.floor(e/.85),h=e/.85-t,b=M=>{let N=Math.sin(M*127.1+11.7)*43758.5453;return N-Math.floor(N)},x=M=>{for(;b(M+500)<.36;)M--;return[(b(M)-.5)*2*o,(b(M+900)-.5)*o]},T=x(t-1),U=x(t),V=Math.min(1,h/.07),D=V*V*(3-2*V);return[T[0]+(U[0]-T[0])*D,T[1]+(U[1]-T[1])*D]}var rt=(e="sit")=>({posture:e,yaw:0,pitch:0,roll:0,eyes:[0,0],blink:0,squint:0,ears:[0,0],jaw:0,breath:0,lean:0,sway:0,steer:0}),St={sit:{Hips:[0,-37,0],Loin:[0,-12,0],Rib:[0,4,0],Chest:[0,4,0],Withers:[0,-8,0],Throat:[0,-6,0],Nape:[0,33,0],Skull:[0,22,0]},stand:{Hips:[0,0,0],Loin:[0,0,0],Rib:[0,0,0],Chest:[0,1,0],Withers:[0,-22,0],Throat:[0,-23,0],Nape:[0,25,0],Skull:[0,25,0]},drive:{Hips:[0,-61,0],Loin:[0,-15,0],Rib:[0,-3,0],Chest:[0,5,0],Withers:[0,2,0],Throat:[0,13,0],Nape:[0,36,0],Skull:[0,26,0]}},Ct={sit:7.2,stand:34.3,drive:7.2};function ht(e){let o=e.count,t={};e.names.forEach((l,F)=>t[l]=F);let h=[],b=[];for(let l=0;l<o;l++)h.push([e.rest[4*l],e.rest[4*l+1],e.rest[4*l+2]]),b.push(e.rest[4*l+3]);let x=l=>{for(;l>=e.names.length;)l=b[l];return e.names[l]},T=Array.from({length:o},(l,F)=>x(F)),U=h.map((l,F)=>b[F]<0?l:he(l,h[b[F]])),V=(l,F)=>[[l[7*F],l[7*F+1],l[7*F+2]],[l[7*F+3],l[7*F+4],l[7*F+5],l[7*F+6]]],D=U.map(l=>[...l]),M=U.map(()=>[0,0,0,1]),N=U.map(l=>[...l]),S=U.map(()=>[0,0,0,1]),G=new Float32Array(o*12);function B(l=0){for(let F=l;F<o;F++){let W=b[F];if(W<0){N[F]=D[F],S[F]=M[F];continue}S[F]=Le(S[W],M[F]),N[F]=xe(N[W],Ye(S[W],D[F]))}}let E=/^(Hips|H[LR](Thigh|Knee|Hock|Foot|Toe))$/;function R(l,F,W,te,ie,ae){let K=t[l],L=t[F],z=t[W],v=De(U[L]),H=De(U[z]),X=he(te,N[K]),re=Math.min(De(X),(v+H)*.995);X=me(X);let fe=(v*v-H*H+re*re)/(2*re),w=Math.sqrt(Math.max(0,v*v-fe*fe)),P=me(he(ie,[X[0]*Fe(ie,X),X[1]*Fe(ie,X),X[2]*Fe(ie,X)])),q=xe(xe(N[K],X,fe),P,w),a=xe(N[K],X,re),f=(d,i,s)=>{let r=me(Ye(S[d],U[i])),c=Le(ot(r,me(he(s,N[d]))),S[d]);M[d]=Le(ct(S[b[d]]),c),B(d)};f(K,L,q),f(L,z,a),ae&&(M[z]=Le(ct(S[L]),ae),B(z))}let g,O=0,Q=[],ee=[];function J(l,F=0,W=0){F&&g&&g!==l.posture&&(Q=M.map(L=>[...L]),ee=D.map(L=>[...L]),O=1),g=l.posture,O=F?Math.max(0,O-W/F):0;let te=St[l.posture],ie=l.posture==="stand"?e.stand:e.sit;for(let L=0;L<o;L++){let z=T[L];if(L<e.names.length){let[H]=[0];if(D[L]=[U[L][0]+H,U[L][1],U[L][2]],M[L]=[0,0,0,1],l.posture!=="drive"&&/^H[LR]/.test(z)){let[X,re]=V(ie,L);D[L]=X,M[L]=re}if(l.posture==="stand"&&/^F[LR]/.test(z)){let[,X]=V(ie,L);M[L]=dt([0,0,0,1],X,.55)}}else if(l.posture!=="drive"&&E.test(z)){let[H,X]=V(ie,L);D[L]=H,M[L]=X}else D[L]=[...U[L]],M[L]=[0,0,0,1]}for(let[L,[z,v,H]]of Object.entries(te))M[t[L]]=Ze(z,v,H);if(D[t.Root]=[0,0,0],D[t.Hips]=[0,Ct[l.posture],0],l.posture==="sit"){let L=t.Loin;D[L]=[U[L][0],U[L][1]+3.4,U[L][2]]}let ae=(L,z,v,H=0)=>M[t[L]]=Le(M[t[L]],Ze(z/Se,v/Se,H/Se));ae("Loin",l.sway*.4,-.012*l.breath+l.lean*.3,l.sway*.12),ae("Rib",l.sway*.4,.01*l.breath+l.lean*.3),ae("Chest",l.sway*.3,-.014*l.breath+l.lean*.2);let K=[["Withers",.22],["Throat",.29],["Nape",.27],["Skull",.22]];for(let[L,z]of K)ae(L,0,l.pitch*z);B();for(let[L,z]of K){let v=t[L],H=l.posture==="drive"||l.posture==="sit",X=Ye(ct(S[v]),H?me([0,1,L==="Skull"?0:.25]):[0,1,0]),re=Math.sin(l.yaw*z/2);M[v]=Le(M[v],[X[0]*re,X[1]*re,X[2]*re,Math.cos(l.yaw*z/2)]),B(v)}ae("Skull",0,0,l.roll);for(let[L,z]of[["L",0],["R",1]]){let v=z?-1:1,H=l.ears[z];ae("Ear"+L,v*(.34*Math.max(0,-H)-.1*Math.max(0,H)),-.5*Math.max(0,-H)+.07*Math.max(0,H),v*(-.62*Math.max(0,-H)+.05*Math.max(0,H))),ae("EarTip"+L,0,-.16*Math.max(0,-H),v*-.2*Math.max(0,-H));let X=Math.min(1,l.blink+l.squint*.42);ae("Globe"+L,l.eyes[0],l.eyes[1]);let re=t["Globe"+L];D[re]=xe(U[re],[.573*v,.225,.788],-.15*X);let fe=(w,P)=>{let q=Math.sin(P/2);M[t[w+L]]=Le(M[t[w+L]],[.7219*q,.3173*q*v,-.615*q*v,Math.cos(P/2)])};fe("LidU",.68*X+.12*l.eyes[1]),fe("LidL",-.22*X+.08*l.eyes[1])}ae("Jaw",0,.48*l.jaw-.035*(1-l.jaw)),B();for(let[L,z]of[["L",0],["R",1]]){let v="F"+L,H="H"+L,X=z?-1:1,re=l.hands?.[z]??(l.posture==="sit"?[X*3.9,5,23.5+(z?1.1:0)]:l.posture==="stand"?z?[-3.4,6.5,30.6]:[2.9,6.5,38.4]:void 0);if(re){let w=l.posture==="drive"?[X*.34,-1,-.25]:[X*.1,0,-1],P=l.posture==="drive"?Le(Ze(-X*6,l.paws??18),Ze(0,0,-X*9+l.steer/Se*.55)):Ze(X*5,0);R(v+"Arm",v+"Elbow",v+"Wrist",re,w,P)}let fe=l.feet?.[z];if(fe){let w=me(he(h[t[H+"Foot"]],h[t[H+"Hock"]])),P=me(l.toes?[l.toes[0]*X,l.toes[1],l.toes[2]]:[X*.2,.3,1]);R(H+"Thigh",H+"Knee",H+"Hock",fe,[X*.5,1,.3],Le(Ze(0,0,-X*12),ot(w,P)))}}if(O>0){let L=O*O*(3-2*O);for(let z=0;z<o;z++)M[z]=dt(M[z],Q[z],L),D[z]=$e(D[z],ee[z],L)}B();for(let L=0;L<o;L++){let[z,v,H,X]=S[L],re=L*12,fe=[1-2*(v*v+H*H),2*(z*v-H*X),2*(z*H+v*X),2*(z*v+H*X),1-2*(z*z+H*H),2*(v*H-z*X),2*(z*H-v*X),2*(v*H+z*X),1-2*(z*z+v*v)];for(let w=0;w<3;w++)G[re+w*4]=fe[w*3],G[re+w*4+1]=fe[w*3+1],G[re+w*4+2]=fe[w*3+2],G[re+w*4+3]=N[L][w]-(fe[w*3]*h[L][0]+fe[w*3+1]*h[L][1]+fe[w*3+2]*h[L][2])}}return{id:t,matrices:G,pose:J,point:(l,F)=>{let W=t[l];return xe(N[W],Ye(S[W],he(F,h[W])))},dir:(l,F)=>Ye(S[t[l]],F),where:l=>N[t[l]]}}var Z=9,Y=20,ue=Y-1,Ge=1/120,ve=(e,o,t)=>{let h=Math.max(0,Math.min(1,(t-e)/(o-e)));return h*h*(3-2*h)},et=e=>(2.5+7.4*ve(.03,.45,e))*(1-.955*Math.max(0,Math.min(1,(e-.38)/.63))**1.65),pt="float plume(float s){return (2.5+7.4*smoothstep(.03,.45,s))*(1.-.955*pow(clamp((s-.38)/.63,0.,1.),1.65));}";function bt(e=Math.random){let o=Z*Y,t=new Float32Array(o*3),h=new Float32Array(o*3),b=new Float32Array(o*3),x=new Float32Array(o*3),T=new Float32Array(Y*Z*4*4),U=new Int32Array(Z*3),V=new Float32Array(Z*Z).fill(99),D=new Float32Array(Z*Z*Y),M=new Float32Array(Z),N=new Float32Array(Z),S=[],G=(a,f)=>a+(f-a)*e(),B=Array.from({length:Z},(a,f)=>({a:(f-4)/4,layer:f%2,p:G(0,6.28),q:G(0,6.28),w:G(.52,.74),v:G(.36,.55),curl:G(.72,1.12),reach:G(.94,1.04)})),E=Array.from({length:Y},(a,f)=>et(f/ue)),R={length:104,spread:1.5,tilt:.5,rise:0,lead:[0,0,-1],sag:.16,hook:2.1,full:1,lean:0,fields:[],rest:0,drape:null},g=R.length/ue,O=0,Q=0,ee=0,J=.8,l=!1,F=-9,W=1,te=(a,f)=>{let d=(a*Y+f)*3;return[t[d],t[d+1],t[d+2]]},ie=B.map(()=>[0,0,0]),ae=[0,0,-1],K={d:0,u:0,k:0,t:0,n:[0,0,0],r:0};function L(a,f,d,i,s=0,r=ue){let c=1e9;for(let y=s;y<r;y++){let u=(i*Y+y)*3,m=t[u],A=t[u+1],_=t[u+2],I=t[u+3]-m,n=t[u+4]-A,p=t[u+5]-_,C=((a-m)*I+(f-A)*n+(d-_)*p)/(I*I+n*n+p*p+1e-6);C=C<0?0:C>1?1:C;let k=a-m-I*C,j=f-A-n*C,$=d-_-p*C,oe=E[y]+(E[y+1]-E[y])*C,ne=Math.sqrt(k*k+j*j+$*$),pe=ne-oe;if(pe<c){c=pe,K.k=y,K.t=C,K.r=oe,K.u=y+C;let le=ne>1e-4?1/ne:0;K.n[0]=k*le,K.n[1]=j*le,K.n[2]=$*le}}return K.d=c}function z(a,f,d,i){let s=B[a],r=d-F-.65,c=(s.a*W+1)/2,y=Math.exp(-(((r*.8-c-f*.28)/.24)**2))*i,u=i*(.17*Math.sin(s.w*2*d+s.p-2.6*f)+.08*Math.sin(s.w*3.7*d+s.q-4.4*f))*(.25+f),m=i*(.14*Math.sin(s.v*2*d+s.q-2.1*f)+.05*Math.sin(s.v*4.6*d+s.p-3.5*f))*(.25+f),A=R.lean+s.a*R.spread*(1+.16*f)+u+.42*y*W,_=Math.abs(s.a*R.spread)>1.2?-1:1;A+=(s.a<0||s.a===0&&s.p>3.14?-1:1)*_*s.curl*R.hook*ve(.6,1.04,f)**1.25*(1+.22*Math.sin(s.v*2.6*d+s.p)*i);let I=R.tilt+(s.layer?.2:-.1)+m-.5*y-.12*f,n=[Math.sin(A)*Math.cos(I),Math.cos(A)*Math.cos(I),-Math.sin(I)];return n[1]-=R.sag*f*f*(1+Math.abs(Math.sin(A))),me(n)}let v=a=>{let f=.5*(1-Math.abs(B[a].a))+.13*B[a].layer;return ve(0,1,R.rest*1.63-f)};function H(a,f,d){let i=v(a);if(i<=0||!R.drape)return;let s=B[a],r=[ie[a],...R.drape(s.a,s.layer)],c=g*s.reach,y=0,u=0,m=r[0];for(let A=1;A<Y;A++){let _=c;for(;y<r.length-2&&De(he(r[y+1],r[y]))-u<_;)_-=De(he(r[y+1],r[y]))-u,y++,u=0;u+=_,m=xe(r[y],me(he(r[y+1],r[y])),u);let I=A/ue,n=d*ve(.5,1,I)*(2.4*Math.sin(s.v*f+s.p-2*I)+1.1*Math.sin(s.w*1.9*f+s.q)),p=(a*Y+A)*3;b[p]+=(m[0]+n-b[p])*i,b[p+1]+=(m[1]-b[p+1])*i,b[p+2]+=(m[2]+.3*n-b[p+2])*i}}function X(a,f,d){for(let i=0;i<Z;i++){let s=ie[i];for(let r=0;r<Y;r++){let c=(i*Y+r)*3;b[c]=s[0],b[c+1]=s[1],b[c+2]=s[2];let y=(r+.5)/ue,u=R.rise,m=B[i],A=[R.lead[0]+m.a*.34,R.lead[1],R.lead[2]+(m.layer?.1:-.08)],_=$e(ae,u?me(A):z(i,y,a,f),ve(0,u?.1:.3,y)),I=u?me($e(_,z(i,y,a,f),ve(u-.12,u+.2,y))):me(_);s=xe(s,I,g*B[i].reach)}}if(R.rest>0)for(let i=0;i<Z;i++)H(i,a,f);for(let i of S){let s=a-i.start,r=ve(0,.22,s/i.time)*(1-ve(.74,1,s/i.time));if(r<=0)continue;let{a:c,b:y,seed:u}=i,m=(_,I)=>{let n=(_*Y+I)*3;return[b[n],b[n+1],b[n+2]]},A=(_,I,n,p)=>{let C=(_*Y+I)*3;for(let k=0;k<3;k++)b[C+k]+=(n[k]-b[C+k])*p};if(i.kind==="twine"){let _=(u>.5?1:-1)*(.75+.6*u)*ve(.06,.5,s/i.time)*(1-ve(.62,.96,s/i.time)),I=[];for(let p=0;p<Y;p++)I.push($e(m(c,p),m(y,p),.5));let n=me(he(m(c,9),m(y,9)));for(let p=3;p<Y;p++){let C=p/ue,k=me(he(I[Math.min(ue,p+1)],I[p-1]));n=me(he(n,[k[0]*Fe(n,k),k[1]*Fe(n,k),k[2]*Fe(n,k)]));let j=Ue(k,n),$=_*6.283*ve(.3,1.05,C),oe=E[p]*.62,ne=[0,1,2].map(le=>(n[le]*Math.cos($)+j[le]*Math.sin($))*oe),pe=r*ve(.16,.5,C);A(c,p,xe(I[p],ne),pe),A(y,p,xe(I[p],ne,-1),pe)}}else if(i.kind==="nudge"){let _=i.met?2.4:1;for(let I=4;I<Y;I++){let n=te(c,I),p=L(n[0],n[1],n[2],y),C=I/ue,k=Math.max(-3,p+E[I]*.55+_);A(c,I,xe(n,K.n,-k),r*.85*ve(.3,.85,C))}}else if(i.kind==="stroke"){let _=.34+.58*(.5-.5*Math.cos(s*2.1+u*6)),I=_*ue,n=Math.min(ue-1,Math.floor(I)),p=$e(te(y,n),te(y,n+1),I-n),C=te(c,ue),k=me(he(C,p)),j=xe(p,k,et(_)*.62);for(let $=8;$<Y;$++){let oe=$/ue;A(c,$,xe(j,he(m(c,$),m(c,ue)),.8),r*.8*ve(.5,1,oe))}}else if(i.kind==="chase"){let _=te(c,ue),I=te(y,ue),n=me(he(I,_)),p=De(he(I,_)),C=me(Ue(n,[Math.sin(u*9),.4,Math.cos(u*9)]));for(let k=7;k<Y;k++){let j=ve(.42,1,k/ue)*r;A(c,k,xe(xe(m(c,k),he(I,m(c,ue)),.8),C,4*Math.sin(s*4)),j*.8),A(y,k,xe(xe(m(y,k),n,11*(1-ve(6,30,p))),C,8*Math.sin(s*2.6)),j)}}else if(i.kind==="curl"){let _=m(c,9),I=me(he(m(c,9),m(c,7))),n=me(Ue(I,[Math.sin(u*20),.2,Math.cos(u*20)])),p=I,C=_;for(let k=10;k<Y;k++){let j=Math.cos(.36),$=Math.sin(.36),oe=Ue(n,p);p=me([p[0]*j+oe[0]*$,p[1]*j+oe[1]*$,p[2]*j+oe[2]*$]),C=xe(C,p,g),A(c,k,C,r*(R.rest>.4?.35*ve(.55,1,k/ue):.85))}}}if(d)for(let i=0;i<Z;i++){let s=te(i,ue),r=De(he(s,d.at)),c=(1-ve(d.reach*.5,d.reach,r))*.8;if(c<=0)continue;let y=me(he(s,d.at)),u=xe(d.at,y,5);for(let m=7;m<Y;m++){let A=(i*Y+m)*3,_=(i*Y+ue)*3,I=c*ve(.42,1,m/ue);for(let n=0;n<3;n++)b[A+n]+=(u[n]-b[_+n])*I*.8}}}function re(a,f){let i=[0,0,0];for(let s=0;s<Z;s++)for(let r=0;r<Y;r++){let c=(s*Y+r)*3,y=r/ue;if(r||i.fill(0),r<2){for(let m=0;m<3;m++)h[c+m]=t[c+m],t[c+m]=b[c+m];continue}let u=.012+.12*(1-y)**2.2;for(let m=0;m<3;m++){let A=t[c+m],_=A-h[c+m],I=i[m];i[m]=_;let n=(_+(I-_)*.3)*.945;n=Math.max(-1.7,Math.min(1.7,n)),h[c+m]=A,t[c+m]=A+n+a[m]*Ge*Ge*y+(b[c+m]-A)*u}}V.fill(99),O++;for(let s=0;s<Z;s++)for(let r=0;r<Z;r++){if(s===r)continue;let c=(s*Y+9)*3,y=(r*Y+9)*3;if(!(Math.hypot(t[c]-t[y],t[c+1]-t[y+1],t[c+2]-t[y+2])>R.length*1.15)){for(let u=2;u<Y;u++){let m=(s*Y+u)*3,A=(s*Z+r)*Y+u,_=Math.floor(D[A]),I=(O+s+r*2+u)%7===0||_<1,n=L(t[m],t[m+1],t[m+2],r,I?1:Math.max(1,_-2),I?ue:Math.min(ue,_+3));D[A]=K.u;let p=n-E[u];u>2&&p<V[s*Z+r]&&(V[s*Z+r]=p);let C=E[u]+K.r,k=n+K.r,j=C*.74,$=C*.46;if(k>=j)continue;let oe=ve(.1,.34,Math.min(u,K.u)/ue),ne=((j-k)*.09+Math.max(0,$-k)*.6)*oe*.5,pe=(r*Y+K.k)*3,le=K.t;for(let be=0;be<3;be++){let we=K.n[be]*ne,se=we*.6;t[m+be]+=we,h[m+be]+=se,K.k>1&&(t[pe+be]-=we*(1-le),h[pe+be]-=se*(1-le)),K.k>0&&(t[pe+3+be]-=we*le,h[pe+3+be]-=se*le)}}for(let u=0;u<2;u++)D[(s*Z+r)*Y+u]=D[(s*Z+r)*Y+2]}}for(let s=0;s<Z;s++){for(let r of R.fields)for(let c=3;c<Y;c++){let y=(s*Y+c)*3,u=[t[y],t[y+1],t[y+2]],m=E[c]*.5,A=r(u);if(A>=m)continue;let _=.4,I=me([r([u[0]+_,u[1],u[2]])-r([u[0]-_,u[1],u[2]]),r([u[0],u[1]+_,u[2]])-r([u[0],u[1]-_,u[2]]),r([u[0],u[1],u[2]+_])-r([u[0],u[1],u[2]-_])]);for(let n=0;n<3;n++)t[y+n]+=I[n]*(m-A)*.6,h[y+n]+=(t[y+n]-h[y+n])*.12}for(let r=0;r<4;r++)for(let c=2;c<Y;c++){let y=(s*Y+c)*3;c>2&&fe(y-6,y,g*1.91,c>3?.5:1,!0),fe(y-3,y,g,c>2?.5:1,!1)}for(let r=2;r<Y;r++){let c=(s*Y+r)*3,y=t[c],u=t[c+1],m=t[c+2];fe(c-3,c,g,1,!1),h[c]+=t[c]-y,h[c+1]+=t[c+1]-u,h[c+2]+=t[c+2]-m}}if(f)for(let s=0;s<o*3;s++)x[s]+=((t[s]-h[s])/Ge-x[s])*.35}function fe(a,f,d,i,s){let r=t[f]-t[a],c=t[f+1]-t[a+1],y=t[f+2]-t[a+2],u=Math.sqrt(r*r+c*c+y*y)+1e-6;if(s&&u>=d)return;let m=(d-u)/u,A=m*i,_=m*(1-i);t[f]+=r*A,t[f+1]+=c*A,t[f+2]+=y*A,_&&(t[a]-=r*_,t[a+1]-=c*_,t[a+2]-=y*_)}function w(a,f){for(let m=S.length-1;m>=0;m--){let A=S[m];A.b>=0&&!A.met&&V[A.a*Z+A.b]<-3.2&&a-A.start>.25&&(A.met=!0,N[A.a]=N[A.b]=.7,A.kind==="nudge"&&!A.answer&&e()<.7*f&&S.push({kind:e()<.35?"twine":"nudge",a:A.b,b:A.a,start:a+G(.5,1.1),time:G(1.5,2.4)+(e()<.3?1.5:0),seed:e(),answer:!0})),a-A.start>A.time&&S.splice(m,1)}if(a<J||f<=0)return;if(J=a+G(.7,2.1)/Math.max(.25,f),R.rest>.4){J=a+G(5,12),S.length||S.push({kind:"curl",a:Math.floor(e()*Z),b:-1,start:a,time:G(2.4,4),seed:e()});return}if(S.length>4)return;let d=new Set(S.flatMap(m=>[m.a,m.b])),i=B.map((m,A)=>A).filter(m=>!d.has(m));if(!i.length)return;let s=i[Math.floor(e()*i.length)],r=e(),c=-1,y=26;for(let m of i)if(m!==s){let A=Math.min(V[s*Z+m],V[m*Z+s])+G(0,9);A<y&&(y=A,c=m)}if(r<.12){F=a,W=e()<.5?1:-1;return}if(c<0||r<.25){S.push({kind:"curl",a:s,b:-1,start:a,time:G(2,3.6),seed:e()});return}let u=r<.52?"nudge":r<.72?"twine":r<.87?"stroke":"chase";S.push({kind:u,a:s,b:c,start:a,time:u==="twine"?G(4.4,7):u==="nudge"?G(1.5,2.6):G(2.8,4.6),seed:e()})}let P=(a,f)=>{if(f<1||f>=ue)return te(a,f);let d=te(a,f-1),i=te(a,f),s=te(a,f+1);return[0,1,2].map(r=>i[r]*.5+(d[r]+s[r])*.25)};function q(){for(let a=0;a<Z;a++){let f=Array.from({length:Y},(r,c)=>P(a,c)),d=me(he(f[1],f[0])),i=me(Ue(d,[.31,.2,.93]));a%2&&(i=[-i[0],-i[1],-i[2]]);let s=Array.from({length:Z},(r,c)=>c).filter(r=>r!==a).sort((r,c)=>Math.min(V[a*Z+r],V[r*Z+a])-Math.min(V[a*Z+c],V[c*Z+a])).slice(0,3);for(let r=0;r<3;r++)U[a*3+r]=s[r];for(let r=0;r<Y;r++){let c=me(he(f[Math.min(ue,r+1)],f[Math.max(0,r-1)]));i=me(Ye(ot(d,c),i)),d=c;let y=m=>((a*4+m)*Y+r)*4,u=(a*Y+r)*3;T.set([...f[r],E[r]],y(0)),T.set([i[0],i[1],i[2],M[a]],y(1)),T.set([x[u],x[u+1],x[u+2],0],y(2)),T.set([...s.map(m=>D[(a*Z+m)*Y+r]),0],y(3))}}}return{texture:T,friends:U,plays:S,near:V,touch:N,configure(a){R={...R,...a},g=R.length/ue,E.forEach((f,d)=>E[d]=et(d/ue)*R.full)},get setup(){return R},update(a,f,d,i={}){let s=i.energy??1,r=i.lively??1;if(f.forEach((c,y)=>ie[y]=c),ae=me(d),!l){X(0,r),t.set(b),h.set(b),l=!0;for(let c=0;c<150;c++)re([0,0,0],!1)}for(ee+=Math.min(.05,Math.max(0,a));ee>=Ge;)ee-=Ge,Q+=Ge,Math.round(Q/Ge)%4===0&&w(Q,s),X(Q,r,i.hand),re(i.force??[0,0,0],ee<Ge);for(let c=0;c<Z;c++)N[c]*=Math.exp(-a*1.3),M[c]+=(N[c]-M[c])*(1-Math.exp(-a*7));q()},clash(){let a=0;for(let f=0;f<Z;f++)for(let d=0;d<Z;d++)if(f!==d)for(let i=6;i<Y;i++){let s=te(f,i),r=L(s[0],s[1],s[2],d,5)+K.r;a=Math.max(a,(E[i]+K.r)*.46-r)}return a},distance(a){let f=99;for(let d=0;d<Z;d++)for(let i=1;i<ue-1;i+=3){let s=(d*Y+i)*3,r=(d*Y+Math.min(ue,i+3))*3,c=t[r]-t[s],y=t[r+1]-t[s+1],u=t[r+2]-t[s+2],m=((a[0]-t[s])*c+(a[1]-t[s+1])*y+(a[2]-t[s+2])*u)/(c*c+y*y+u*u+1e-6);m=m<0?0:m>1?1:m;let A=Math.hypot(a[0]-t[s]-c*m,a[1]-t[s+1]-y*m,a[2]-t[s+2]-u*m)-E[Math.min(ue,i+Math.round(3*m))]*.8;A<f&&(f=A)}return f},contacts(a){let f=[];for(let d=0;d<Z;d++)for(let i=d+1;i<Z;i++)for(let s=5;s<Y;s++){let r=te(d,s),c=L(r[0],r[1],r[2],i,3)-E[s];c<a&&f.push({from:r,to:xe([r[0],r[1],r[2]],K.n,-(K.d+K.r)),gap:c})}return f},node:te,startRipple(){F=Q,W=e()<.5?1:-1},start(a,f,d,i=4){S.push({kind:a,a:f,b:d,start:Q,time:i,seed:e()})}}}var xt=Array.from({length:Z},(e,o)=>{let t=(o-4)/4;return[t*4.3,31.6+(o%2?1.5:-.9)-1.5*t*t,-21.2-(o%2?.2:.9)+1.6*t*t]});var He=`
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
vec3 unpack(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-v.z,0.);v.x+=v.x>=0.?-t:t;v.y+=v.y>=0.?-t:t;return normalize(v);}`,yt=`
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
const int LAST=${Y-1};const float SEG=float(LAST);
vec4 cell(int i,int row,int k){return texelFetch(tails,ivec2(clamp(k,0,LAST),i*4+row),0);}
uniform float fullness;
${pt}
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
}`;function vt(e,o){let t=(B,E)=>`#version 300 es
`+E.replaceAll("LAMP_RANGE",o.toFixed(2)).replaceAll("LENGTH","tailLength").replace("precision highp float;",`precision highp float;
#define ${B}
uniform float tailLength;
`),h=t("COAT",He+lt+yt+`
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
}`),b=t("PLUME",He+nt+yt+`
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
}`),x=t("SKIN",He+lt+`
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
}`),T=t("CORE",He+nt+`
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
}`),U=t("SURFACE",He+`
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
}`),V=t("HAIR",`precision highp float;
in vec3 shade;out vec4 pixel;
vec3 display(vec3 c){c=max(c,0.);c=mix(c,1.-exp(-1.18*c),smoothstep(.45,1.2,c));return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.4166667))-.055,step(.0031308,c));}
void main(){pixel=vec4(display(shade),1.);}`),D=t("DSKIN",He+lt+`
layout(location=0) in vec3 root;layout(location=1) in vec2 normal;layout(location=2) in vec2 info;layout(location=3) in vec3 color;layout(location=4) in vec4 joints;layout(location=5) in vec4 weights;
uniform float grid;
void main(){gl_Position=lamp*(model*vec4(pose(joints,weights)*vec4(root*grid,1.),1.));}`),M=t("DCORE",He+nt+`
layout(location=0) in vec2 at;
void main(){Place o=along(tail,at.x);vec3 up=cross(o.t,o.side);gl_Position=lamp*(model*vec4(o.p+(o.side*cos(at.y)+up*sin(at.y))*o.r*.62,1.));}`),N=`#version 300 es
precision highp float;out vec4 pixel;void main(){pixel=vec4(1.);}`,S=t("HALO",He+nt+`
out vec2 uv;out float power;
void main(){
int i=gl_InstanceID;vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;uv=q;
vec3 a=cell(i,0,LAST).xyz,b=cell(i,0,LAST-2).xyz;float f=cell(i,1,LAST).w;power=.5+1.7*f;
vec4 e=view*model*vec4(a+normalize(a-b)*2.2,1.);e.xy+=q*(11.+6.*f)*unitSize;e.z+=4.*unitSize;gl_Position=projection*e;
}`),G=t("HALOF",`precision highp float;
in vec2 uv;in float power;uniform vec3 glowColor;uniform float glow;out vec4 pixel;
void main(){float r=length(uv);float a=exp(-r*r*4.2)-.015;if(a<=0.)discard;pixel=vec4(glowColor*a*power*glow*.15,0.);}`);return{coatVertex:h,plumeVertex:b,skinVertex:x,coreVertex:T,surface:U,hair:V,depthSkin:D,depthCore:M,nothing:N,halo:S,haloPaint:G}}var Nt={glowColor:[.34,.78,1.25],glow:1,iris:[.24,.74,1],pupil:.45};async function wt(e){return new Uint8Array(await new Response(new Blob([e]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer())}function at(e,o,t,h,b=[]){let x=9+h.reduce((D,M)=>D+M,0)&-4,T=new Uint8Array(t*x),U=new DataView(T.buffer);for(let D=0;D<3;D++){let M=0;for(let N=0;N<t;N++){let S=e[o+N]|e[o+t+N]<<8;M=M+(S>>>1^-(S&1))<<16>>16,U.setInt16(N*x+2*D,M,!0)}o+=2*t}let V=6;return h.forEach((D,M)=>{for(let N=0;N<D;N++,V++){let S=0,G=b.includes(M+1);for(let B=0;B<t;B++)S=G?S+e[o+B]&255:e[o+B],T[B*x+V]=S;o+=t}}),{data:T,stride:x,at:o}}async function Mt(e){let o=await wt(e),t=new DataView(o.buffer),h=t.getUint32(0,!0),b=JSON.parse(new TextDecoder().decode(o.subarray(4,4+h))),x=4+h,T=B=>{let E=new Float32Array(o.slice(x,x+B*4).buffer);return x+=B*4,E},U={names:b.names,count:b.joints,rest:T(b.joints*4),sit:T(b.joints*7),stand:T(b.joints*7)},V=at(o,x,b.vertices,[2,2,3,4,4,1]);x=V.at;let D=new Uint16Array(b.triangles*3),M=0;for(let B=0;B<D.length;B++){let E=0,R=0,g;do g=o[x++],E+=(g&127)*2**R,R+=7;while(g>127);M+=E%2?-(E+1)/2:E/2,D[B]=M}let N=[3,1,3,1,2,1,1,1,4,4],S=at(o,x,b.whiskers,N);x=S.at;let G=[];for(let B of b.coat.slice(0,2)){let E=at(o,x,B,N,[2]);x=E.at,G.push(E.data)}return{head:b,bones:U,skin:V,index:D,whiskers:S.data,coat:G}}async function Et(e,o){let t=await wt(e),h=[],b=0;for(let x of o.slice(2)){let T=at(t,b,x,[3,1,3,1,2,1,1,1,4,4],[2]);b=T.at,h.push(T.data)}return h}function zt(e,o){let t=9173,h=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296,b=(D,M,N)=>{let S=Math.max(0,Math.min(1,(N-D)/(M-D)));return S*S*(3-2*S)},x=et,T=360,U=Array.from({length:T},(D,M)=>({s:(M+.5)/T,a:M*2.39996%6.28319,k:.5+.42*h(),w:h()})),V=new Float32Array(e*12);for(let D=0;D<e;D++){let M=0;do M=h();while(h()*1.05>.4+.6*x(M)/9.7);let N=h()*6.28319,S=b(.74,1,M),G=x(M)*.42*(1-.8*S),B=h()<.13,E=(x(M)-G)*(.66+.38*Math.sqrt(h()))*(B?1.16:1),R=.4+.15*(h()-.5)+.1*b(.25,0,M),g=E/Math.tan(R)*(.86+.3*h())*(1-.25*b(.1,0,M))+S*7.5+1;E*=1-.62*S,g=Math.min(g,(.985+.2*h()*h()-M)*o);let O=(h()-.5)*(E*.34+S*2.4),Q=9,ee=U[0];for(let F=Math.max(0,Math.floor(M*T)-24);F<Math.min(T,Math.floor(M*T)+24);F++){let W=U[F],te=Math.atan2(Math.sin(W.a-N),Math.cos(W.a-N))*x(M)*.72,ie=(W.s-M)**2*o*o*.36+te*te;ie<Q&&(Q=ie,ee=W)}if(Q<9){let F=Math.atan2(Math.sin(ee.a-N),Math.cos(ee.a-N))*x(M);O+=F*ee.k*.8,g+=(ee.s-M)*o*ee.k*.5,E*=.93+.14*ee.w}if(S>0){let F=Math.floor(h()*7),W=Math.sin(F*12.9+1)*.5+.5;E+=S*(W-.35)*1.5,O+=S*Math.sin(F*4.7)*1.5,g+=S*(W-.5)*4.5}g=Math.max(.4,g);let J=Math.hypot(g,E,O),l=Math.min(.999,E/(x(M)-G+.01)*.8);V.set([M,N,G,Math.floor(ee.w*8)+Math.min(.999,h()),g/J,E/J,O/J,J,-.05,.13+.07*h(),.05*(h()-.5),B?.036:.024+.016*h()],D*12)}return V}function Rt(e,o,t={}){let b=t.plume??15e3,x=ht(o.bones),T=bt(t.random),U=T.setup.length,V=vt(U,190),D={},M=[];for(let[n,p,C]of[["coat",V.coatVertex,V.hair],["plume",V.plumeVertex,V.hair],["skin",V.skinVertex,V.surface],["core",V.coreVertex,V.surface],["shadeSkin",V.depthSkin,V.nothing],["shadeCore",V.depthCore,V.nothing],["halo",V.halo,V.haloPaint]]){let k=e.createProgram();for(let[j,$]of[[e.VERTEX_SHADER,p],[e.FRAGMENT_SHADER,C]]){let oe=e.createShader(j);e.shaderSource(oe,$),e.compileShader(oe),e.attachShader(k,oe),M.push(oe)}e.linkProgram(k),D[n]={program:k,u:{}}}let N=e.getExtension("KHR_parallel_shader_compile"),S=()=>!N||Object.values(D).every(n=>e.getProgramParameter(n.program,N.COMPLETION_STATUS_KHR)),G=()=>{for(let[n,p]of Object.entries(D)){if(!e.getProgramParameter(p.program,e.LINK_STATUS))throw Error("Fox "+n+": "+e.getAttachedShaders(p.program)?.map(C=>e.getShaderInfoLog(C)).join(`
`)+e.getProgramInfoLog(p.program));for(let C=0;C<e.getProgramParameter(p.program,e.ACTIVE_UNIFORMS);C++){let k=e.getActiveUniform(p.program,C).name.replace("[0]","");p.u[k]=e.getUniformLocation(p.program,k)}}M.forEach(n=>e.deleteShader(n)),M.length=0},B=[],E=[],R=(n,p)=>{let C=e.createBuffer();return e.bindBuffer(n,C),e.bufferData(n,p,e.STATIC_DRAW),B.push(C),C},g=()=>{let n=e.createVertexArray();return E.push(n),e.bindVertexArray(n),n},O=(n,p,C,k,j,$,oe=0)=>{e.enableVertexAttribArray(n),e.vertexAttribPointer(n,p,C,k,j,$),e.vertexAttribDivisor(n,oe)};e.bindVertexArray(null);let Q=[];for(let n=0;n<3;n++)for(let p=0;p<5;p++){let C=n*12+p*2;Q.push(C,C+1,C+2,C+1,C+3,C+2)}let ee=R(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(Q));function J(n){let p=g(),C=R(e.ARRAY_BUFFER,n),k=28,j=e.BYTE,$=e.UNSIGNED_BYTE;return e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,ee),O(0,3,e.SHORT,!1,k,0,1),O(2,3,j,!0,k,6,1),O(3,1,$,!0,k,9,1),O(4,3,j,!0,k,10,1),O(5,1,$,!0,k,13,1),O(6,2,j,!0,k,14,1),O(1,2,$,!0,k,16,1),O(7,1,$,!0,k,18,1),O(8,4,$,!1,k,19,1),O(9,4,$,!0,k,23,1),{vao:p,buffer:C}}let l=o.head.coat.reduce((n,p)=>n+p,0),F=J(l*28),W=0,te=n=>{let p=new Uint32Array(n.slice().buffer),C=n.length/28,k=77;for(let j=C-1;j>0;j--){k=Math.imul(k,1664525)+1013904223>>>0;let $=Math.floor(k/4294967296*(j+1));for(let oe=0;oe<7;oe++){let ne=p[j*7+oe];p[j*7+oe]=p[$*7+oe],p[$*7+oe]=ne}}return p},ie=n=>{e.bindBuffer(e.ARRAY_BUFFER,F.buffer);for(let p of n)e.bufferSubData(e.ARRAY_BUFFER,W*28,te(p)),W+=p.length/28};ie(o.coat);let ae=J(o.whiskers),K=g();R(e.ARRAY_BUFFER,o.skin.data);{let n=o.skin.stride;O(0,3,e.SHORT,!1,n,0),O(1,2,e.BYTE,!0,n,6),O(2,2,e.UNSIGNED_BYTE,!0,n,8),O(3,3,e.UNSIGNED_BYTE,!0,n,10),O(4,4,e.UNSIGNED_BYTE,!1,n,13),O(5,4,e.UNSIGNED_BYTE,!0,n,17),O(6,1,e.UNSIGNED_BYTE,!0,n,21)}R(e.ELEMENT_ARRAY_BUFFER,o.index);let L=g();R(e.ARRAY_BUFFER,zt(b,U)),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,ee);for(let n=0;n<3;n++)O(n,4,e.FLOAT,!1,48,n*16,1);let z=g(),v=14,H=46,X=[],re=[];for(let n=0;n<=H;n++)for(let p=0;p<v;p++)if(X.push(n/H,p/v*6.28319),n){let C=n*v+p,k=n*v+(p+1)%v;re.push(C-v,k-v,C,C,k-v,k)}R(e.ARRAY_BUFFER,new Float32Array(X)),O(0,2,e.FLOAT,!1,8,0),R(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(re));let fe=g();e.bindVertexArray(null);let w=(n,p,C,k,j)=>{let $=e.createTexture();e.bindTexture(e.TEXTURE_2D,$),e.texImage2D(e.TEXTURE_2D,0,C,n,p,0,k,j,null);for(let[oe,ne]of[[e.TEXTURE_MIN_FILTER,e.NEAREST],[e.TEXTURE_MAG_FILTER,e.NEAREST],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,oe,ne);return $},P=768,q=Math.ceil(o.head.joints*3/240),a=new Float32Array(240*q*4),f=w(240,q,e.RGBA32F,e.RGBA,e.FLOAT),d=w(Y,Z*4,e.RGBA32F,e.RGBA,e.FLOAT),i=w(P,P,e.DEPTH_COMPONENT24,e.DEPTH_COMPONENT,e.UNSIGNED_INT),s=e.createFramebuffer(),r=e.getParameter(e.FRAMEBUFFER_BINDING);e.bindFramebuffer(e.FRAMEBUFFER,s),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,i,0),e.drawBuffers([e.NONE]),e.readBuffer(e.NONE),e.bindFramebuffer(e.FRAMEBUFFER,r);let c=!0,y=!1,u=!1,m=new Float32Array(Z*3),A=[0,0,0],_={rig:x,tails:T,look:{...Nt},mood:rt("sit"),get settled(){return y},get strands(){return{coat:W*3,tails:b*Z*3}},addCoat:ie,wind:A,tailRoots(){return xt.map(n=>x.point("Hips",n))},update(n,p={}){x.pose(_.mood,p.fade,n);let C=_.tailRoots();T.update(n,C,p.heading??x.dir("Hips",[0,.1,-1]),p),c=!0,u=!0},draw(n,p,C,k,j,$,oe={},ne=0){if(!u)return;if(!y){if(!oe.wait&&!S())return;G(),y=!0}let pe=Math.hypot(C[0],C[1],C[2]),le=e.getParameter(e.FRAMEBUFFER_BINDING),be=e.getParameter(e.VIEWPORT);if(c){c=!1,a.set(x.matrices),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,f),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,0),e.texSubImage2D(e.TEXTURE_2D,0,0,0,240,q,e.RGBA,e.FLOAT,a),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,d),e.texSubImage2D(e.TEXTURE_2D,0,0,0,Y,Z*4,e.RGBA,e.FLOAT,T.texture);for(let ye=0;ye<Z;ye++)for(let _e=0;_e<3;_e++){let de=T.friends[ye*3+_e],Ie=Math.min(T.near[ye*Z+de],T.near[de*Z+ye]);m[ye*3+_e]=Math.max(0,Math.min(1,(6-Ie)/6))}}let we=I(C,k,pe),se=ye=>{let{program:_e,u:de}=D[ye];e.useProgram(_e);let Ie=(Re,ze)=>de[Re]&&e.uniformMatrix4fv(de[Re],!1,ze),Me=(Re,ze,it=[0,0,0])=>{if(de[Re]){let Pe=ze??it;e.uniform3f(de[Re],Pe[0],Pe[1],Pe[2])}},Ve=(Re,ze)=>de[Re]&&e.uniform1f(de[Re],ze),We=(Re,ze)=>de[Re]&&e.uniform1i(de[Re],ze);Ie("model",C),Ie("view",n),Ie("projection",p),Ie("lamp",we),Me("keyDir",j.keyDir),Me("keyColor",j.keyColor),Me("skyColor",j.skyColor),Me("groundColor",j.groundColor),Me("backDir",j.backDir,[0,0,-1]),Me("backColor",j.backColor),Me("screenL",j.screenL),Me("screenR",j.screenR),Me("screenDir",j.screenDir,[0,0,-1]),Me("rightDir",j.rightDir,[1,0,0]),Me("upDir",j.upDir,[0,1,0]),Me("glowColor",_.look.glowColor),Me("irisColor",_.look.iris),Ve("unitSize",pe),Ve("time",ne),Ve("glow",_.look.glow),Ve("pupil",_.look.pupil),Ve("grid",o.head.scale),Ve("tailLength",U),Ve("fullness",T.setup.full),Me("wind",A),We("depthMap",3),We("bones",1),We("tails",2),de.screen&&e.uniform2f(de.screen,$[0],$[1]),de.gazing&&e.uniform4f(de.gazing,_.mood.eyes[0],_.mood.eyes[1],Math.min(1,_.mood.blink+_.mood.squint*.42),_.mood.jaw);let Ce=o.bones.rest,Ne=x.id.GlobeL*4,Je=x.id.GlobeR*4;return Me("globeL",[Ce[Ne],Ce[Ne+1],Ce[Ne+2]]),Me("globeR",[Ce[Je],Ce[Je+1],Ce[Je+2]]),de},ce=(ye,_e)=>{for(let de=0;de<Z;de++)e.uniform1i(ye.tail,de),ye.friends&&e.uniform3i(ye.friends,T.friends[de*3],T.friends[de*3+1],T.friends[de*3+2]),ye.friendly&&e.uniform3f(ye.friendly,m[de*3],m[de*3+1],m[de*3+2]),_e()};e.disable(e.BLEND),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.depthMask(!0),e.disable(e.CULL_FACE),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,null),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,f),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,d),oe.shaded||(e.bindFramebuffer(e.FRAMEBUFFER,s),e.viewport(0,0,P,P),e.clear(e.DEPTH_BUFFER_BIT),e.bindVertexArray(K),se("shadeSkin"),e.drawElements(e.TRIANGLES,o.index.length,e.UNSIGNED_SHORT,0),e.bindVertexArray(z),ce(se("shadeCore"),()=>e.drawElements(e.TRIANGLES,re.length,e.UNSIGNED_SHORT,0)),e.bindFramebuffer(e.FRAMEBUFFER,le),e.viewport(be[0],be[1],be[2],be[3])),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,i),e.bindVertexArray(K),se("skin"),e.drawElements(e.TRIANGLES,o.index.length,e.UNSIGNED_SHORT,0),e.bindVertexArray(z),ce(se("core"),()=>e.drawElements(e.TRIANGLES,re.length,e.UNSIGNED_SHORT,0));let Be=oe.full??!0,ke=Be?90:30,Oe=Math.min(1,oe.coat??1),je=Math.max(1,Math.round(W*Oe)),Xe=Math.max(1,Math.round(b*Math.min(1,oe.tails??1))),Te=se("coat");e.uniform1i(Te.whisker,0),e.uniform1f(Te.thicken,1.3*Math.min(2.7,(l/je)**.85)*(Be?1:1.75)),e.bindVertexArray(F.vao),e.drawElementsInstanced(e.TRIANGLES,ke,e.UNSIGNED_SHORT,0,je),e.uniform1i(Te.whisker,1),e.uniform1f(Te.thicken,1),e.bindVertexArray(ae.vao),e.drawElementsInstanced(e.TRIANGLES,30,e.UNSIGNED_SHORT,0,o.head.whiskers),Te=se("plume"),e.uniform1f(Te.thicken,1.25*Math.min(3,(15e3/Xe)**.85)*(Be?1:1.75)),e.bindVertexArray(L),ce(Te,()=>e.drawElementsInstanced(e.TRIANGLES,ke,e.UNSIGNED_SHORT,0,Xe)),_.look.glow>0&&(se("halo"),e.bindVertexArray(fe),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.depthMask(!1),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,Z),e.depthMask(!0),e.disable(e.BLEND));for(let ye of[3,2,1,0])e.activeTexture(e.TEXTURE0+ye),e.bindTexture(e.TEXTURE_2D,null);e.bindVertexArray(null),e.useProgram(null)},setTailLength(n){U=n,T.configure({length:n})},dispose(){B.forEach(n=>e.deleteBuffer(n)),E.forEach(n=>e.deleteVertexArray(n)),Object.values(D).forEach(n=>e.deleteProgram(n.program));for(let n of[f,d,i])e.deleteTexture(n);e.deleteFramebuffer(s)}};function I(n,p,C){let k=95*C,j=x.where("Rib"),$=[0,1,2].map(ce=>n[ce]*j[0]+n[4+ce]*(j[1]+14)+n[8+ce]*(j[2]-14)+n[12+ce]),oe=Math.hypot(...p),ne=p.map(ce=>ce/oe),pe=Math.abs(ne[1])>.95?[1,0,0]:[0,1,0],le=[pe[1]*ne[2]-pe[2]*ne[1],pe[2]*ne[0]-pe[0]*ne[2],pe[0]*ne[1]-pe[1]*ne[0]],be=Math.hypot(...le);le=le.map(ce=>ce/be);let we=[ne[1]*le[2]-ne[2]*le[1],ne[2]*le[0]-ne[0]*le[2],ne[0]*le[1]-ne[1]*le[0]],se=ce=>-(ce[0]*$[0]+ce[1]*$[1]+ce[2]*$[2])/k;return[le[0]/k,we[0]/k,-ne[0]/k,0,le[1]/k,we[1]/k,-ne[1]/k,0,le[2]/k,we[2]/k,-ne[2]/k,0,se(le),se(we),-se(ne),1]}return _}var qe={at:[-.001,1.189,-.416],wide:.236,high:.044};function At(e){let o=e.createProgram();for(let[V,D]of[[e.VERTEX_SHADER,`#version 300 es
uniform mat4 view,projection;uniform vec3 at;out vec2 p;
void main(){p=(vec2(gl_VertexID&1,gl_VertexID>>1)-.5)*vec2(${qe.wide},${qe.high});gl_Position=projection*view*vec4(at+vec3(p,.004),1.);}`],[e.FRAGMENT_SHADER,`#version 300 es
precision highp float;uniform sampler2D face;uniform float dim;uniform vec3 glow;in vec2 p;out vec4 pixel;
void main(){
  vec2 d=abs(p)-vec2(.102-.22*p.y,.0115);if(length(max(d,vec2(0.)))>.010)discard;
  // A mirror swaps left and right.
  vec4 c=texture(face,vec2(.5-p.x/${qe.wide},.5+p.y/${qe.high}));
  float horizon=1.-smoothstep(.0,.034,abs(p.y+.018));
  vec3 back=mix(vec3(.026,.05,.106),vec3(.155,.205,.28),horizon);
  pixel=vec4(mix(back,c.rgb*.94+vec3(.012,.022,.04),c.a)*(1.-.2*dim)+glow*.05,1.);
}`]]){let M=e.createShader(V);e.shaderSource(M,D),e.compileShader(M),e.attachShader(o,M),e.deleteShader(M)}e.linkProgram(o);let t=e.createTexture(),h=e.createRenderbuffer(),b=e.createFramebuffer(),x=e.createVertexArray(),T=e.getParameter(e.FRAMEBUFFER_BINDING);e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,t),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,704,128,0,e.RGBA,e.UNSIGNED_BYTE,null);for(let[V,D]of[[e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,V,D);e.bindRenderbuffer(e.RENDERBUFFER,h),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,704,128),e.bindFramebuffer(e.FRAMEBUFFER,b),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,h),e.bindFramebuffer(e.FRAMEBUFFER,T),e.bindTexture(e.TEXTURE_2D,null),e.bindRenderbuffer(e.RENDERBUFFER,null);let U;return{draw(V,D,M,N,S,G){let B=e.getParameter(e.FRAMEBUFFER_BINDING),E=e.getParameter(e.VIEWPORT),R=e.getParameter(e.COLOR_CLEAR_VALUE),g=qe.at,O=[g[0]-.15,g[1]+.015,g[2]-.27],Q=[O[0]-V[0],O[1]-V[1],O[2]-V[2]],ee=Math.hypot(...Q);Q.forEach((z,v)=>Q[v]=z/ee);let J=Math.hypot(Q[0],Q[2]),l=[Q[2]/J,0,-Q[0]/J],F=[Q[1]*l[2]-Q[2]*l[1],Q[2]*l[0]-Q[0]*l[2],Q[0]*l[1]-Q[1]*l[0]],W=z=>-(z[0]*O[0]+z[1]*O[1]+z[2]*O[2]),te=[l[0],F[0],Q[0],0,l[1],F[1],Q[1],0,l[2],F[2],Q[2],0,W(l),W(F),W(Q),1],ie=ee/.078,ae=.03,K=4,L=[ie*128/704,0,0,0,0,ie,0,0,0,0,(K+ae)/(ae-K),-1,0,0,2*K*ae/(ae-K),0];e.bindFramebuffer(e.FRAMEBUFFER,b),e.viewport(0,0,704,128),e.depthMask(!0),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),D(te,L,[704,128]),e.bindFramebuffer(e.FRAMEBUFFER,B),e.viewport(E[0],E[1],E[2],E[3]),e.clearColor(R[0],R[1],R[2],R[3]),U??=["view","projection","at","face","dim","glow"].map(z=>e.getUniformLocation(o,z)),e.useProgram(o),e.bindVertexArray(x),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,t),e.generateMipmap(e.TEXTURE_2D),e.uniformMatrix4fv(U[0],!1,M),e.uniformMatrix4fv(U[1],!1,N),e.uniform3f(U[2],g[0],g[1],g[2]),e.uniform1i(U[3],0),e.uniform1f(U[4],S),e.uniform3f(U[5],G[0],G[1],G[2]),e.disable(e.BLEND),e.enable(e.DEPTH_TEST),e.disable(e.CULL_FACE),e.drawArrays(e.TRIANGLE_STRIP,0,4),e.bindTexture(e.TEXTURE_2D,null),e.bindVertexArray(null),e.useProgram(null)},dispose(){e.deleteProgram(o),e.deleteTexture(t),e.deleteRenderbuffer(h),e.deleteFramebuffer(b),e.deleteVertexArray(x)}}}var ge=25;function Tt(e,o,t){let h=e.createProgram();for(let[E,R]of[[e.VERTEX_SHADER,`#version 300 es
layout(location=0) in vec3 at;layout(location=1) in float shade;uniform mat4 view,projection;out float s;
void main(){s=shade;vec4 e=view*vec4(at,1.);e.xyz*=1.-.022/max(.3,length(e.xyz));gl_Position=projection*e;}`],[e.FRAGMENT_SHADER,`#version 300 es
precision highp float;in float s;out vec4 pixel;
void main(){float a=clamp(s,0.,1.);pixel=vec4(mix(vec3(1.),vec3(.30,.255,.27),a*a*(3.-2.*a)*.5+a*.5),1.);}`]]){let g=e.createShader(E);e.shaderSource(g,R),e.compileShader(g),e.attachShader(h,g),e.deleteShader(g)}e.linkProgram(h);let b=[],x=0,T=0,U=0,V=new Float32Array(0),D=0,M=e.createVertexArray(),N=e.createBuffer(),S=e.createBuffer(),G=e.createBuffer(),B=(E,R)=>{for(let g=0;g<6;g++){let O=o(E),Q=O-R,ee=.002,J=[o([E[0]+ee,E[1],E[2]])-O,o([E[0],E[1]+ee,E[2]])-O,o([E[0],E[1],E[2]+ee])-O],l=De(J)||1;E=[E[0]-J[0]/l*Q,E[1]-J[1]/l*Q,E[2]-J[2]/l*Q]}return E};return{lay(E,R,g){let O=[];E.forEach((J,l)=>{if(!l)return O.push(J);let F=E[l-1],W=Math.max(1,Math.round(Math.hypot(J[0]-F[0],J[1]-F[1])/.035));for(let te=1;te<=W;te++)O.push([F[0]+(J[0]-F[0])*te/W,F[1]+(J[1]-F[1])*te/W])}),x=O.length,b=[],U=0;for(let[J,l]of O)for(let F=0;F<ge;F++)b.push(B([R+(F/(ge-1)*2-1)*g,J,l],J>E[2][0]+.015?.055:.002));V=new Float32Array(b.length);let Q=[];for(let J=1;J<x;J++)for(let l=1;l<ge;l++){let F=(J-1)*ge+l-1,W=F+1,te=J*ge+l-1,ie=te+1;Q.push(F,W,te,te,W,ie)}D=Q.length;let ee=e.getParameter(e.VERTEX_ARRAY_BINDING);e.bindVertexArray(M),e.bindBuffer(e.ARRAY_BUFFER,N),e.bufferData(e.ARRAY_BUFFER,new Float32Array(b.flat()),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,3,e.FLOAT,!1,0,0),e.bindBuffer(e.ARRAY_BUFFER,S),e.bufferData(e.ARRAY_BUFFER,V,e.DYNAMIC_DRAW),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,1,e.FLOAT,!1,0,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,G),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(Q),e.STATIC_DRAW),e.bindVertexArray(ee)},feel(E,R,g){let O=U<1,Q=O?1:3;T=(T+1)%Q,U=1;for(let ee=T;ee<b.length;ee+=Q){let J=g(b[ee]),l=1;for(let[ae,K,L]of E){let z=he(K,ae),v=he(J,ae),H=Math.max(0,Math.min(1,Fe(v,z)/(Fe(z,z)+1e-6))),X=Math.max(0,Math.hypot(v[0]-z[0]*H,v[1]-z[1]*H,v[2]-z[2]*H)-L);l*=1-.6*Math.exp(-X/8.5)}l*=1-.72*Math.exp(-Math.max(0,R(J))/8);let F=ee%ge/(ge-1),W=Math.floor(ee/ge)/(x-1),te=Math.min(1,Math.min(F,1-F)*7)*Math.min(1,Math.min(W,1-W)*9),ie=(1-l)*te;V[ee]=O?ie:V[ee]+(ie-V[ee])*.7}},draw(E,R){D&&(e.useProgram(h),e.uniformMatrix4fv(e.getUniformLocation(h,"view"),!1,E),e.uniformMatrix4fv(e.getUniformLocation(h,"projection"),!1,R),e.bindVertexArray(M),e.bindBuffer(e.ARRAY_BUFFER,S),e.bufferSubData(e.ARRAY_BUFFER,0,V),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.depthMask(!1),e.disable(e.CULL_FACE),e.enable(e.BLEND),e.blendEquation(e.FUNC_ADD),e.blendFuncSeparate(e.ZERO,e.SRC_COLOR,e.ZERO,e.ONE),e.drawElements(e.TRIANGLES,D,e.UNSIGNED_SHORT,0),e.depthMask(!0),e.disable(e.BLEND),e.bindVertexArray(null),e.useProgram(null))},get darkest(){return V.reduce((E,R)=>Math.max(E,R),0)},scale:t,dispose(){e.deleteProgram(h),e.deleteVertexArray(M),[N,S,G].forEach(E=>e.deleteBuffer(E))}}}var Qe=(e,o,t)=>{let h=Math.max(0,Math.min(1,(t-e)/(o-e)));return h*h*(3-2*h)},tt=(e,o,t,h)=>{let b=[0,1,2].map(x=>Math.abs(e[x]-o[x])-t[x]+h);return Math.hypot(Math.max(b[0],0),Math.max(b[1],0),Math.max(b[2],0))+Math.min(Math.max(b[0],b[1],b[2]),0)-h},mt=e=>Math.min(tt(e,[0,.47,-.13],[.72,.1,.29],.05),tt([e[0],e[1],e[2]-.16*(e[1]-.8)],[0,.8,.29],[.71,.29,.085],.06),tt(e,[0,.47,.79],[.7,.11,.28],.05),tt([e[0],e[1],e[2]-.2*(e[1]-.8)],[0,.78,1.2],[.7,.26,.09],.06),tt([Math.abs(e[0]),e[1],e[2]],[.95,.55,.2],[.13,.42,1.3],.05)),kt=[[.5,-.43],[.57,-.4],[.57,.14],[.6,.17],[.8,.205],[1.05,.245],[1.09,.28],[1.09,.38]],Vt=[[.5,.5],[.58,.53],[.58,1.05],[.61,1.075],[.78,1.11],[.99,1.155],[1.035,1.19],[1.035,1.29]];function Lt(e,o){let t=e.dim??0,h=e.solarColor??[0,0,0],b=Math.max(...h),x=e.cabin&&e.cabin[2]>0?1:0,T=1-.55*t,U=.76*T,V=!!e.solar&&b>.02,D=V?Qe(.45,1.15,b):0,M=[-.45,.8,.4],N=[0,1,2].map(R=>M[R]*(1-D)+(e.solar?.[R]??0)*D),S=Math.hypot(...N)||1,G=x?[.86,.91,.98]:[1,.97,.92],B=[.2,.27,.38],E=V?1-D:0;return{keyDir:[N[0]/S,N[1]/S,N[2]/S],keyColor:[0,1,2].map(R=>G[R]*U*(1-.45*D-.16*E)+h[R]*(.25+.6*D)),skyColor:[.35*T,.4*T,.5*T],groundColor:[.3*T,.245*T,.215*T],backDir:V?e.solar:[.35,.25,-.9],backColor:[0,1,2].map(R=>B[R]*T*(1-.6*E)+h[R]*1.4*E),screenL:(e.screenL??[0,0,0]).map(R=>R*t*.9),screenR:(e.screenR??[0,0,0]).map(R=>R*t*.9),screenDir:e.screenDir??[0,0,-1],rightDir:e.rightDir??[1,0,0],upDir:[0,1,0]}}var Ke=e=>{let o=Math.max(0,Math.min(1,e));return o*o*(3-2*o)},Ae=(e,o,t,h)=>Ke(e/o)*(1-Ke((e-o-t)/h));function Ft(e=Math.random){let o=(i,s)=>i+(s-i)*e(),t=-1,h=!1,b=0,x="",T=-10,U=-10,V=0,D=0,M=o(0,6.28);function N(i,s){let r=0,c=-60;return(y,u,m=!0)=>(u?(r=y+o(i,s),c=-60):y>=r&&m&&(c=y,r=y+o(i,s)),y-c)}let S=N(2.1,6.6),G=N(3.2,8.5),B=N(3.5,7.8),E=N(15,20),R=N(10,23),g=N(7,14),O=N(4.2,8.6),Q=N(6.5,14),ee=0,J=0,l=0,F=0,W=0,te=0,ie=0,ae=0,K=1,L=0,z=0,v=0,H=0,X=0,re="",fe=0,w=0,P=1,q=1,a=4,f=0,d=0;return(i,s=0)=>{let r=i.t??0,c=t<0||r<t||r-t>1||i.reduced,y=c?0:r-t;t=r;let u=i.reduced?0:1;X=i.reduced?+!!i.watching:Math.min(1,Math.max(0,X+y*(i.watching?.59:-1.02)));let m=Ke((X-.075)/.925);c&&(V=D=f=d=0,T=U=-10,x="",re="",w=0,ee=W=te=ie=0,L=z=v=H=0),i.passenger&&(!h||b!==i.hello)&&(T=r),h=!!i.passenger,b=i.hello;let A=r-T,_=Ae(A,.56,1.28,.76)*u,I=Ae(A-.67,.33,.05,.49)*u,n=i.passingCards,p=!i.watching&&!i.focusCard&&!_&&!s&&!i.reduced&&d<.05&&n&&n.length>0,C=g(r,c,!!p);if(p&&!C){let Pe=o(1.65,3.25),st=n.filter(ft=>Math.abs(ft.x)<.82&&(ft.secondsLeft??1/0)>=Pe);st.length&&(re=st[Math.floor(e()*st.length)].key,fe=r+Pe)}(!p||r>=fe)&&(re="");let k=re?n?.find(Pe=>Pe.key===re):void 0;k||(re="");let j=i.focusCard??k;j&&j.key!==x&&(U=r),x=j?.key??"";let $=1-Math.exp(-y*(i.focusCard?7:5.4));w+=(+!!j-w)*$,V+=((j?.x??0)-V)*$,D+=((j?.y??0)-D)*$;let oe=S(r,c);oe||(q=i.passingSide||(e()<.5?1:-1));let ne=Ae(oe,.105,.055,.29)*u,pe=G(r,c),le=Ae(pe,.12,.29,.27)*Math.sin(pe*29)*u,be=B(r,c),we=!s&&!_&&!i.focusCard,se=E(r,c,we&&!i.watching);d+=((we&&!i.watching?Ae(se,.47,.82,.56):0)-d)*(1-Math.exp(-y*15));let ce=R(r,c,we&&!i.watching);ce||(a=o(4.5,8),P=o(.8,1));let Be=Ae(ce,1.48,a,1.4)*(1-Ke(Math.abs(i.bend)/.48))*(1-m);f+=(Be-f)*(1-Math.exp(-y*6));let ke=u*(1-Math.max(_,d,s)),Oe=ke*((j?.34:0)+.66*Ae(r-U,.2,.28,.63)),je=Math.sin(r*(2*Math.PI/4.5)+M)*u,Xe=f*Ke((ce-.64)/1.65)*P*(1-.34*Math.max(_,d,s,w*.5)),Te=we&&!i.watching&&!j&&d<.05,ye=O(r,c,Te&&w<.08);ye||(ee=ee&&e()<.78?-ee:e()<.5?-1:1,J=ee<0?o(.68,1.01):o(.49,.78),l=o(.48,1.55),F=o(-.06,.105));let _e=Ae(ye,.74,l,1.04),de=.045*Math.sin(r*1.14+M)+.028*Math.sin(r*.56),Ie=ee*J*_e*(1-.11*Ke(ye-.76)),Me=Te?Ie+de+.21*i.bend:0;W+=(Me-W)*(1-Math.exp(-y*(Te?6:9))),te+=(W-te)*(1-Math.exp(-y*3.3));let Ve=1-Math.exp(-y*11);L+=(V*.68-w*.16-L)*Ve,z+=(D*.21-z)*Ve,v+=(V*.123-v)*Ve,H+=(W-H)*Ve;let We=H*ke,Ce=Q(r,c,we&&!i.watching&&d<.1);Ce||(ae=o(.76,1.14)*(e()<.5?-1:1),K=o(.76,1.18));let Ne=Ce*K,Je=Ae(Ne,.44,.03,.62)-.68*Ae(Ne-.62,.53,.06,.7)+.26*Ae(Ne-1.42,.39,.02,.65);ie+=(ae*Je-ie)*(1-Math.exp(-y*5.2));let Re=ie*ke,ze=u*Math.abs(ae)*(Ae(Ne,.39,.01,.55)+.46*Ae(Ne-.75,.41,.02,.6)),it=u*(.036+.084*Xe)*(Math.sin(r*.81+M)+.43*Math.sin(r*1.31))+ke*(.155*te+.19*ie);return{breath:je,rest:f,greeting:_,nod:I,glance:d,quiver:le,sink:Xe,sway:it,tracking:re,wiggle:Re,lift:ze,cinema:m,scan:We,gaze:-.31*Ke(s)*(1-_)*u,tail:u*(.72*Math.sin(r*1.09+M)+.28*Math.sin(r*1.79)),wheel:u*(.021*Math.sin(r*1.26+M)+.009*Math.sin(r*2.22)),left:.3*Oe+(q<0?.43*ne:0)+.16*_,right:.3*Oe+(q>0?.43*ne:0)+.16*_,blink:u*Math.max(Ae(be,.105,.04,.16),Ae(A-.65,.31,.12,.39)),yaw:L*ke,pitch:z*ke+F*Math.abs(We)+.026*Re,roll:v*ke-.105*We-.108*Re}}}var Dt=[{x:0,z:1.265},{x:-.414,z:.055},{x:.414,z:.055},{x:-.363,z:1.02},{x:.363,z:1.02}];var Ee=.0118,_t={1:{at:[-.414,.565,.045],lean:.52,spread:1,rise:.45,length:92,tilt:.5,back:.1,out:.14,pose:"drive"},2:{at:[.414,.565,.085],lean:-.52,spread:1,rise:.45,length:92,tilt:.5,back:.1,out:-.14,pose:"sit"},3:{at:[-.43,.565,.95],lean:1,spread:.82,rise:.42,length:84,tilt:.8,back:.22,out:.62,pose:"sit"},4:{at:[.43,.565,.95],lean:-1,spread:.82,rise:.42,length:84,tilt:.8,back:.22,out:-.62,pose:"sit"}},Ut=e=>(o,t)=>{let h=e.at[0],b=Math.sign(h),x=e.at[2]<.5,T=x?0:.87,U=x?0:-.05,V=t*.05,D=o*b;if(D<-.6){let B=h-b*(D<-.9?.25:.17),E=x?0:.88,R=D<-.9?0:.06;return[[B,.66+R,.02+E],[B-b*.02,.635+R,-.16+E],[B,.63+R,-.34+E],[B+b*.03,.53+R,-.46+E],[B+b*.06,.37+R,-.48+E],[B+b*.16,.32+R,-.49+E],[B+b*.4,.32+R,-.49+E]]}let M=Qe(.7,1,D),N=Math.sin(o*11+1),S=U-.09*M,G=h+b*(.075+.235*D);return[[h+o*.17,.93+S,.175+T],[h+(G-h)*.8,1.09+S+V*.5,.255+T],[G,1.137+S+V,.345+T],[G,1.08+S+V*.5,.47+T+V],[G+.015*N,.88+U,.47+T+V],[G+.05*N,.64+U,.425+T+V],[G+.09*N,.5+U,.47+T+V]]};async function no(e,o=Math.random){let t=await Mt(await e("fox.bin")),h,b,x,T,U=!1,V,D=!1,M=1,N=0,S=-1,G=0,B=0,E=0,R=0,g=0,O=0,Q=-10,ee=0,J=0,l=0,F=0,W=Ft(o),te=new Float32Array(16),ie,ae=1,K=0,L=0,z=()=>{let w=performance.now(),P=w-L;L=w,!(P>150||P<1)&&(K=P>23?K+1:Math.max(0,K-.5),K>45&&ae>.3&&(ae=Math.max(.3,ae*.8),K=0))},v={eco:!1,still:!1,t:0,eye:[0,1.195,1.265],face:[-.41,1.2,-.2],film:0,near:0,next:!1,beside:0},H=(w,P)=>[P[0]-w[0]*Ee,P[1]+w[1]*Ee,P[2]-w[2]*Ee],X=(w,P)=>[(P[0]-w[0])/Ee,(w[1]-P[1])/Ee,(P[2]-w[2])/Ee];function re(w){te.set([-Ee,0,0,0,0,Ee,0,0,0,0,-Ee,0,w.at[0],w.at[1],w.at[2],1]),b.lay(w.at[2]<.5?kt:Vt,w.at[0],.3),x.setTailLength(w.length),x.tails.configure({rise:w.rise,lead:[w.out,1,-w.back],tilt:w.tilt,sag:.12,hook:1.9,drape:(P,q)=>Ut(w)(P,q).map(a=>X(a,w.at)),fields:[P=>mt(H(P,w.at))/Ee,P=>{let q=H(P,w.at),a=v.eye;return(Math.hypot(q[0]-a[0],(q[1]-a[1]+.12)*.8,q[2]-a[2])-.34-.12*v.beside)/Ee},P=>{if(v.film<.05)return 99;let q=H(P,w.at),a=v.eye,f=a[2]-q[2];if(f<.12)return 99;let d=q[2]>.2&&B>.25?a[1]+.03*f-q[1]-.5*(1-B):-9;return Math.max(Math.abs(q[0]-a[0])-.5*f*v.film,Math.abs(q[1]-a[1]-.13*f)-.33*f,d)*.88/Ee},P=>v.near<.05?99:(.6+.5*(1-v.near)-H(P,w.at)[2])/Ee,P=>{let q=H(P,w.at),a=v.eye,f=v.face,d=[f[0]-a[0],f[1]-a[1],f[2]-a[2]],i=Math.max(.12,Math.min(.86,((q[0]-a[0])*d[0]+(q[1]-a[1])*d[1]+(q[2]-a[2])*d[2])/(d[0]**2+d[1]**2+d[2]**2)));return(Math.hypot(q[0]-a[0]-d[0]*i,(q[1]-a[1]-d[1]*i)*.9,q[2]-a[2]-d[2]*i)-.05-(M>2?.15:.1)*i)/Ee},P=>{if(M!==1||v.near<.05)return 99;let q=H(P,w.at),a=v.eye,f=qe.at,d=[f[0]-a[0],f[1]-a[1],f[2]-a[2]],i=Math.max(.1,Math.min(1,((q[0]-a[0])*d[0]+(q[1]-a[1])*d[1]+(q[2]-a[2])*d[2])/(d[0]**2+d[1]**2+d[2]**2)));return(Math.hypot(q[0]-a[0]-d[0]*i,q[1]-a[1]-d[1]*i,q[2]-a[2]-d[2]*i)-.03-.11*i)/Ee},P=>{let q=H(P,w.at),a=-Math.sign(w.at[0]);return v.next?(-a*q[0]-(M>2?.24:-.06))/Ee:99}]})}let fe={get ready(){return!!x},get fox(){return x},get share(){return ae},matrix:te,state:v,update(w,P,q=()=>{}){let a=_t[P],f=w.t;ie=()=>fe.update(w,P,q),v.still=w.reduced;let d=S<0||f<S||f-S>1?1/60:f-S;S=f;let i=P!==M||!N;M=P,v.eco=w.eco,v.t=f;let s=w.ride,r=Dt[s?.seat??0];v.eye=[r.x,1.125+(w.eye??.07),r.z];let c=r.z>.5&&P<=2?1:0;v.beside=r.z>.5&&P>2?1:0,R=N?R+(c-R)*(1-Math.exp(-d*2)):c,v.near=R,G+=((w.watching?1:0)-G)*(1-Math.exp(-d*2.2)),v.film=G,E=w.watching&&w.playing?9:w.watching?Math.max(0,E-d):0;let y=E>0?1:0;if(B=w.reduced||!N?y:y>B?Math.min(1,B+d/8):Math.max(0,B-d/5),v.next=P===1?w.passenger||!!s?.guests[0]||s?.seat===2:P===2?s?.seat!==1:P===3?!!s?.guests[2]||s?.seat===4||s?.seat===0:!!s?.guests[1]||s?.seat===3||s?.seat===0,!x)return;i&&(re(a),N=1);let u=W(w,g),m=x.mood={...rt(a.pose)},A=P===1;O!==w.glance&&(O=w.glance,Q=f,F=1),l!==w.hello&&(l=w.hello,F=1);let _=f-Q;g=w.reduced?0:A?Qe(0,.68,_)*(1-Qe(1.94,2.77,_)):0;let I=P===1||P===3?-1:1,n=[r.x-a.at[0],r.z-a.at[2]],p=Math.atan2(-n[0],-n[1]),C=Math.max(-1.75,Math.min(1.75,p)),k=-(u.scan+u.yaw)*.8+.35*u.glance*I;if(m.yaw=k*(1-g)+C*g+1.15*I*u.greeting,m.pitch=-u.pitch*.8+.2*u.nod+.05*u.glance+(.12+Math.atan2(v.face[1]+.04-v.eye[1],Math.hypot(n[0],n[1])))*g+(A?.02:.04)-.03*G,m.roll=-u.roll*.8-.1*g*I+.06*u.greeting,m.eyes=[Math.max(-.5,Math.min(.5,-(u.scan+u.yaw)*.35+(p-C)*g*.6)),-u.pitch*.3],!w.reduced){let ce=ut(f);m.eyes=[m.eyes[0]+ce[0],m.eyes[1]+ce[1]]}let j=g*Qe(.95,1.25,_)*(1-Qe(1.35,1.75,_));m.blink=Math.max(u.blink,.92*j),m.squint=.1+.25*u.greeting+.12*u.sink;let $=ce=>.15+ce*1.6-(ce>.36?2.2*(ce-.36):0);if(m.ears=[$(u.left),$(u.right)],m.jaw=A?.62*(w.mouth??0):0,m.breath=u.breath,m.sway=-.22*u.sway,m.lean=-.1*u.sink-.12*u.cinema,A){let ce=-.31*(w.bend+u.wheel/.31);q(ce),m.steer=ce;let Be=ke=>{let Oe=ke*1.1+ce,je=.207,Xe=Math.sin(Oe)*je,Te=Math.cos(Oe)*je;return X([-.4205+Xe,.865+Te*.936+.026,-.339-Te*.352+.047],a.at)};m.hands=[Be(-1),Be(1)],m.paws=30,m.feet=[[8.6,4.6+.4*u.lift,22.5],[-8.6,4.6,22.5]],m.toes=[.16,.62,.78]}let oe=w.reduced?0:A?1-.45*G:1-.3*G;J+=(Math.sin(f*.9)*.5+Math.sin(f*2.3+1)*.3-J)*Math.min(1,d*2);let ne=(w.bend-ee)/Math.max(d,.004);ee=w.bend,F*=Math.exp(-d*.9);let pe=Math.sign(a.lean)||1;x.setTailLength(a.length*(1-.13*R*(1-B))*(1+.3*B)),x.tails.configure({lean:a.lean+pe*(.12*R+G*(P<=2?.34:.2)),spread:a.spread*(1-.1*R-.28*G+.16*F),tilt:a.tilt-.2*F-.34*R,full:1-.24*R*(1-.3*B)-.06*G-.16*v.beside*(1-B)-.15*B}),x.tails.configure({rest:B}),F>.99&&B<.1&&x.tails.startRipple();let be=(w.reduced?0:1)*(1-.75*B);x.wind[0]=.1*J*be,x.wind[1]=.02,x.wind[2]=-.22*be*(1+.5*J),v.face=H(x.rig.point("Skull",[0,37,38]),a.at),x.update(w.reduced?1/60:Math.min(d,.05),{energy:oe,lively:w.reduced?0:1,heading:a.pose==="drive"?[0,.6,-1]:[0,.5,-1],force:[(w.bend*900+Math.max(-4,Math.min(4,ne))*500)*be,260*J*be-500*B,(-900-500*J)*be*(1-.5*R)]});let we=x.rig,se=we.where;b.feel([[se("Hips"),se("Rib"),7.6],[se("Rib"),se("Chest"),7.2],[se("HLThigh"),se("HLKnee"),4.2],[se("HRThigh"),se("HRKnee"),4.2],[se("HLKnee"),se("HLFoot"),1.9],[se("HRKnee"),se("HRFoot"),1.9],[se("FLElbow"),se("FLFoot"),1.8],[se("FRElbow"),se("FRFoot"),1.8]],x.tails.distance,ce=>X(ce,a.at))},draw(w,P,q,a,f){if(U||(T!==w&&(x?.dispose(),h?.dispose(),b?.dispose(),T=w,h=At(T),b=Tt(T,mt,Ee),x=Rt(T,t,{random:o,plume:15e3}),N=0,V&&x.addCoat(V),S=-1,ie?.()),!x||!N))return;!D&&!v.eco&&(D=!0,e("fox-coat.bin").then(A=>Et(A,t.head.coat)).then(A=>{V=A,U||x?.addCoat(A)}).catch(()=>{D=!1})),v.still||z();let d=Lt(a),i=d.keyDir,s=[0,1,2].map(A=>P[A*4]*i[0]+P[A*4+1]*i[1]+P[A*4+2]*i[2]);f&&(x.look.glowColor=f);let r=_t[M].at,c=Math.hypot(v.eye[0]-r[0],v.eye[2]-r[2]),y=T.drawingBufferWidth,u=T.drawingBufferHeight,m=Math.max(.42,Math.min(1,75e-5*q[5]*u*.5/Math.max(.35,c)));if(x.settled&&b.draw(P,q),x.draw(P,q,te,s,d,[y,u],v.eco?{coat:Math.min(1,12e4/x.strands.coat),tails:.5,full:!1,wait:v.still}:{coat:m*ae,tails:m*ae,wait:v.still},v.t),M===1&&x.settled){let A=(I,n)=>[0,1,2].map(p=>I[p]*n[0]+I[4+p]*n[1]+I[8+p]*n[2]),_=(v.eye[1]-1.195)*.4;h.draw([v.face[0],v.face[1]+.012+_,v.face[2]],(I,n,p)=>x.draw(I,n,te,s,{...d,keyDir:A(I,s),screenDir:A(I,[0,.3,-1]),upDir:A(I,[0,1,0]),rightDir:A(I,[1,0,0]),backDir:A(I,[.5,.4,.8])},p,{coat:v.eco?.12:.3,tails:v.eco?.06:.12,full:!v.eco,shaded:!0},v.t),P,q,a.dim??0,d.screenL??[0,0,0])}},dispose(){U=!0,x?.dispose(),h?.dispose(),b?.dispose(),x=h=b=void 0}};return fe}export{Lt as cabinLight,no as cadillacFox};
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
