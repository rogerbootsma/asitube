/*! Trees and leaf sprays follow the method of mote, https://github.com/3merillon/mote (branch "ava", src/world/trees.ts).
MIT License. Copyright (c) 2026 3merillon
Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. */
var{max:Ne,min:Le,abs:qt,sqrt:ao,exp:no,sin:Dr,cos:Sr,PI:Nr}=Math,_t=o=>o<0?-3*(1-no(o/39)):.0769*o+.0016*o*o*no(-o/9);function*so(){let d=new Float64Array(576),u=new Float64Array(576),h=new Float64Array(577),x=new Float64Array(577),w=new Float64Array(576),i=new Float64Array(576),c=new Uint8Array(576),m=new Float64Array(576),b=new Float64Array(576),z=new Float64Array(576),M=new Float64Array(576),P=new Float64Array(576),E=new Float64Array(576),g=new Float64Array(576),T=new Float64Array(576),I=new Float64Array(576),p=new Float64Array(576),f=new Float64Array(576),r=new Float64Array(576);for(let Q=0;Q<576;Q++)d[Q]=_t((Q+.5)*.125-58),u[Q]=Ne(0,-d[Q]);let l=[[0,.3],[5.6,.44],[11.1,.52],[16.9,.4],[22.9,.24],[29.2,.2],[35.3,.36],[41,.5],[46.5,.55],[52.3,.34],[58.4,.22]],y=Q=>{let re=0;Q%=64;for(let[W,se]of l)for(let le of[-64,0,64]){let me=(Q-W-le)/.92;if(qt(me)<9){let n=1/Math.cosh(me);re+=se*n*n}}return re*.8-.08},A=.0125,q=64/A,L=q/1024,B=new Float32Array(576*1024*4),Y=new Float32Array(576*1024*4);for(let Q=-Math.round(q*.6);Q<q;Q++){let re=(Q*A%64+64)%64,W=u[0],se=u[0]+d[0];h[0]=ao(9.81/Ne(.2,-d[0]))*(2*y(re)-se);for(let n=1;n<576;n++){let $=n-1,pe=u[$]+d[$],ye=u[n]+d[n],ze=Ne(pe,ye)-Ne(d[$],d[n]);if(ze<.0025){x[n]=0;continue}let Ae=Se=>h[Se]>=0?h[Se]*(Se>0?u[Se-1]:u[0]):h[Se]*(Se<576?u[Le(Se,575)]:0),Ze=.5*(Ae(n-1)+Ae(n)),Be=.5*(Ae(n)+Ae(Le(576,n+1))),Ce=Ne(.0025,.5*(u[$]+u[n])),ft=Ze>=0?h[n-1]:h[n],zt=Be>=0?h[n]:h[Le(576,n+1)],Ke=(Be*zt-Ze*ft-h[n]*(Be-Ze))/(Ce*.125),Je=h[n]-A*(Ke+9.81*(ye-pe)/.125);Je/=1+A*.012*qt(h[n])/Ne(.012,ze),x[n]=Ne(-4,Le(4,Je))}x[0]=h[0],x[576]=0;for(let n=0;n<576;n++){if(c[n]||u[n]<.05||n<1||n>573||u[n-1]<.05||u[n+1]<.05){T[n]=p[n]=f[n]=0,I[n]=1;continue}let pe=.5*(u[n-1]+u[n]),ye=.5*(u[n]+u[n+1]),ze=(u[n]+2*d[n]-u[n-1]-2*d[n-1])/(2*pe),Ae=(u[n+1]+2*d[n+1]-u[n]-2*d[n])/(2*ye),Ze=u[n]*u[n],Be=A/.125;T[n]=Be*(-.5+.5*ze)/.125*1,I[n]=Be*(.5+.5*ze)/.125+Be*(.5-.5*Ae)/.125+2*A/Ze*1,p[n]=Be*(-.5-.5*Ae)/.125;let Ce=-.5*(x[n]+x[n+1])*(d[Le(575,n+1)]-d[n-1])/(2*.125)*-1;f[n]=-((x[n+1]-x[n])/.125+(w[n]-Ce)/u[n]*1)}for(let n=1;n<576;n++){let $=T[n]/I[n-1];I[n]-=$*p[n-1],f[n]-=$*f[n-1]}i[575]=f[575]/I[575];for(let n=574;n>=0;n--)i[n]=(f[n]-p[n]*i[n+1])/I[n];for(let n=1;n<576;n++){let $=.5*(u[n-1]+u[n]);$>.05&&(i[n]||i[n-1])&&(x[n]-=A*(.5*(i[n]-i[n-1])/.125+(i[n]+i[n-1])*.25/$*(u[n]+2*d[n]-u[n-1]-2*d[n-1])/.125))}for(let n=0;n<576;n++)if(i[n])w[n]+=A*2*i[n]/u[n];else{let $=.5*(x[n]+x[n+1])*(d[Le(575,n+1)]-d[Ne(0,n-1)])/.25;w[n]=$-u[n]*(x[n+1]-x[n])/.125}h.set(x),r.set(u);let le=n=>n===0?h[0]*W:n===576?0:h[n]>=0?h[n]*r[n-1]:h[n]*r[n],me=le(0);for(let n=0;n<576;n++){let $=le(n+1);u[n]=Ne(0,r[n]-A*($-me)/.125),me=$}for(let n=0;n<576;n++){let $=(u[n]-r[n])/A,pe=ao(9.81*Ne(.01,u[n])),ye=c[n]||n>0&&c[n-1]||n<575&&c[n+1];c[n]=u[n]>.0025&&$>(ye?.24:.5)*pe?1:0;let ze=u[n]>.004&&$>.1*pe?Le(1,($/pe-.1)*2.6)*Le(1,u[n]/.05):0;P[n]+=(ze-P[n])*Le(1,A*(ze>P[n]?14:4.2))}E.set(m),g.set(b);for(let n=0;n<576;n++){let $=.5*(h[n]+h[n+1])*1;if(u[n]>.0025){let ye=$>0?Ne(0,n-1):Le(575,n+1),ze=Le(1,qt($)*A/.125),Ae=r[ye]>.0025?ye:n;m[n]=E[n]+(E[Ae]-E[n])*ze,b[n]=g[n]+(g[Ae]-g[n])*ze-$*A,b[n]*=1-A/14,m[n]+=P[n]*A*3.4*(.92-m[n]),m[n]*=1-A*(u[n]<.03?.42:.46),z[n]=1,M[n]=1}else m[n]*=1-A*.55,z[n]*=1-A*.42,M[n]*=1-A*.021,b[n]*=1-A/14}if(Q>=0&&Q%L===0){let n=Q/L;for(let $=0;$<576;$++){let pe=4*(n*576+$);B[pe]=u[$],B[pe+1]=P[$],B[pe+2]=m[$],B[pe+3]=b[$],Y[pe]=z[$],Y[pe+1]=M[$],Y[pe+2]=.5*(h[$]+h[$+1]),Y[pe+3]=u[$]>.0025?u[$]+d[$]:0}}(Q&63)===0&&(yield)}return{a:B,b:Y,W:576,H:1024,CELL:.125}}var de=640,ne=640,xe=1024,{sin:co,cos:io,sqrt:lo,abs:Ot,min:pt,max:rt,exp:Io,floor:it,hypot:Pe,PI:Or}=Math,Re=(o,s=0,t=1)=>o<s?s:o>t?t:o,be=(o,s,t)=>{let v=Re((t-o)/(s-o));return v*v*(3-2*v)};function At(o,s){let t=Math.imul(o|0,1597334677)^Math.imul(s|0,-479151671);return t=Math.imul(t^t>>>15,-2048144777),t^=t>>>13,t=Math.imul(t,-1028477379),((t^t>>>16)>>>0)/4294967296}function ve(o,s){let t=it(o),v=it(s),e=o-t,a=s-v;e=e*e*(3-2*e),a=a*a*(3-2*a);let d=At(t,v),u=At(t+1,v),h=At(t,v+1),x=At(t+1,v+1);return d+(u-d)*e+(h-d)*a+(d-u-h+x)*e*a}var ot=(o,s,t)=>{let v=0,e=.5,a=0;for(let d=0;d<t;d++){v+=e*ve(o,s),a+=e,e*=.5;let u=o*1.62-s*1.18+3.1;s=o*1.18+s*1.62+7.7,o=u}return v/a};function Ee(o){return()=>(o=Math.imul(o,1664525)+1013904223>>>0,o/4294967296)}var Xo=[[-38,-12,22,10],[-10,-26,20,9],[-70,3,18,8],[47,-8,21,10],[68,-20,15,8],[14,-4,11,4]],qe=15;function mo(o,s){let t=o+9*(ve(o*.021+5,s*.021)-.5)*2,v=s+9*(ve(o*.021,s*.021+9)-.5)*2,e=Pe(t/122,v/64),a=Pe(t/14884,v/4096),d=e<1e-4?-64:e*(e-1)/a,u=(x,w,i)=>{let c=Re(.5+.5*(w-x)/i);return w+(x-w)*c-i*c*(1-c)};d=u(d,Pe(t+104,v-26)-19,26);let h=Re(((t-70)*78+(v-14)*38)/7528);return d=u(d,Pe(t-70-78*h,v-14-38*h)- -9*h,20),d=-u(-d,Pe(t-10,v-104)-60,18),d=u(d,Pe(o+176,s-66)+5,5),-d+qe+3*(ve(o*.09,s*.09)-.5)}function Co(o,s,t=mo(o,s)){if(t<0){let w=-t,i=ve(o*.03+40,s*.03)-.5,c=_t(t)-i*1.5*be(33,50,w);c+=1.7*be(70,92,w)*be(118,98,w)*(.55+.9*ve(o*.07,s*.07));let m=rt(0,w-104);return[(w>30?pt(c,-.7):c)-m*m/(m+34)*.72,0,0]}let v=_t(pt(t,13))+.052*rt(0,t-13)+.85*be(11,20,t)+(.3*be(10,16,t)+.35*be(24,34,t))*(ve(o*.16,s*.16)-.2)+.14*be(10,15,t)*(ot(o*.42,s*.42,2)-.5);t-=qe;let e=be(13,58,t),a=(w,i,c,m)=>Io(-(((o-w)/c)**2)-((s-i)/m)**2),d=1-Ot(2*ot(o*.021+11,s*.021+4,3)-1),u=38*a(-30,-22,42,30)+23*a(52,-22,36,25)+9*a(-84,-4,30,26)+5;u*=.7+.42*d,u+=5*(ot(o*.06,s*.06,3)-.5)*e,v+=u*e;let h=0;for(let[w,i,c,m]of Xo){if(Ot(o-w)>c*1.5||Ot(s-i)>c*1.5)continue;let b=o-w+c*.75*(ot(o*.075+w,s*.075,3)-.5),z=s-i+c*.75*(ot(o*.075,s*.075+i,3)-.5),M=(b*b*.8+z*z*1.15)/(c*c);if(M<1){let P=lo(1-M),E=ve(b*.16+z*.05+w,z*.055);v+=m*P**.95*(.66+.42*E)+1.5*(ot(o*.22,s*.22,2)-.5)*P,h=rt(h,be(0,.25,P)*(1-be(.56,.68,ot(o*.13+50,s*.13,2)+.08*P)))}}let x=be(13,24,t+7*(ve(o*.07+3,s*.07)-.5))*(1-h);return[v,h,x]}function*fo(){let o=new Float32Array(ne*ne*4);for(let p=0;p<ne;p++){for(let f=0;f<ne;f++){let r=((f+.5)/ne-.5)*de,l=((p+.5)/ne-.5)*de,y=mo(r,l),[A,q,L]=Co(r,l,y),B=4*(p*ne+f);o[B]=A,o[B+1]=q,o[B+2]=L,o[B+3]=y}p%8===7&&(yield)}let s=(p,f,r)=>{let l=Re((p/de+.5)*ne-.5,0,ne-1.001),y=Re((f/de+.5)*ne-.5,0,ne-1.001),A=l|0,q=y|0,L=l-A,B=y-q,Y=4*(q*ne+A)+r,Q=Y+4*ne;return(o[Y]*(1-L)+o[Y+4]*L)*(1-B)+(o[Q]*(1-L)+o[Q+4]*L)*B},t=(p,f)=>s(p,f,0),v=(p,f)=>[t(p+1,f)-t(p-1,f),t(p,f+1)-t(p,f-1)].map(r=>r/2),e=Ee(4711),a=[],d=(p,f,r=2.6,l=!1)=>{for(let $=0;$<a.length;$+=8)if(Pe(a[$]-p,a[$+2]-f)<r)return!1;let y=s(p,f,3)-qe,A=t(p,f),q=s(p+3,f,3)-s(p-3,f,3),L=s(p,f+3,3)-s(p,f-3,3),B=Pe(q,L)+.001,Y=y<21?.16+.8*e()*e()+.22*e():.05+.16*e(),Q=(e()-.5)*1.3,re=io(Q),W=co(Q),se=-q/B,le=-L/B,me=l?.7+2.2*e():6+3.5*e()+5.5*e()*e(),n=l?.35:1;return a.push(p,A-.34,f,me,n*Y*(se*re-le*W),n*Y*(se*W+le*re),l?.42+.1*me:.86+.3*e(),e()),!0};for(let p=0;p<5200&&a.length<960;p++){let f=(e()-.5)*330,r=-30+e()*130,l=s(f,r,3)-qe;if(l<-2||l>50||s(f,r,1)>.05)continue;let y=(.012+be(7,13,l))*(l<27?1:.16)*(.03+2.1*ve(f*.055+8,r*.055)**3);e()<y*.42&&d(f,r,l<27?2.3:6)}for(let p=0,f=0;p<3e3&&f<34;p++){let r=(e()-.5)*320,l=-20+e()*125,y=s(r,l,3)-qe;y>6&&y<20&&s(r,l,1)<.05&&ve(r*.09+70,l*.09)>.45&&d(r,l,2.2,!0)&&f++}for(let[p,f]of[[-69,-3],[-24,-1],[-21,1],[27,-3],[70,0],[73,1.5]]){let r=110;for(;r>0&&s(p,r,3)<qe+f;)r--;d(p,r,1)}for(let[p,f]of[[-176,66],[-173.5,64],[118,38],[124,42],[131,43],[104,32]])t(p,f)>.5&&d(p,f,1);yield;let u=[[],[],[]],h=[[],[],[],[]],x=[];for(let p=-52;p<72;p+=4.1){for(let f=-150;f<160;f+=4.1){let r=f+(e()-.5)*3.9,l=p+(e()-.5)*3.9,y=s(r,l,3)-qe,[A,q]=v(r,l),L=e();if(y<19||s(r,l,2)<.55||Pe(A,q)>2.6||e()>be(16,30,y)*.97)continue;let B=(.62+.42*e())*(.72+.28*be(19,44,y));u[L<.42?0:L<.8?1:2].push(r,t(r,l)-.2,l,B,e()*6.283,e(),A*.05,q*.05)}yield}for(let p=-46;p<92;p+=2.3){for(let f=-150;f<170;f+=2.3){let r=f+(e()-.5)*2.2,l=p+(e()-.5)*2.2,y=s(r,l,3)-qe,A=s(r,l,2);y<12||s(r,l,1)>.6||e()>(y<31?.62*be(12,18,y+6*(ve(r*.13,l*.13)-.5)):.16+.3*(1-A)+1.1*pt(1,rt(0,Pe(...v(r,l))-.5)))||h[e()<.6?0:1].push(r,t(r,l)-.08,l,.55+.75*e()*e()+.25*be(13,22,y),e()*6.283,e(),0,0)}yield}for(let p=0;p<2600;p++){let f=(e()-.5)*330,r=-20+e()*130,l=s(f,r,3)-qe;l<4||l>21||s(f,r,1)>.1||e()>.25+1.1*ve(f*.2,r*.2)-.35*be(12,8,l)||x.push(f,t(f,r)-.03,r,.5+.7*e(),e()*6.283,e(),0,0)}let w=[[],[],[],[],[],[]],i=(p,f,r,l=.3,y=t(p,f),A=r>2.6?it(e()*5):r>1.1?1+it(e()*5):e()<.7?5:3,q=e()*6.283)=>{w[A].push(p,y+r*(.5-l)*(A?.8:1),f,r,q,(e()-.5)*(r>2.6?.24:.6),.86+.24*e(),e())},c=(p,f,r,l,y)=>{for(let A=0;A<l;A++){let q=(A/l)**1.5,L=e()*6.283,B=r*lo(e())*(.35+.75*q);i(p+io(L)*B,f+co(L)*B*.7,rt(.35,y*(1-q)*(.75+.5*e())))}};c(-124,52,18,32,8.5),c(-108,68,11,14,5.5),c(-144,30,13,14,6.5),c(-176,71,8,12,4.6),c(-62,46,8,10,4.2),c(43,65,9,13,4.8),c(57,57,7,8,3.2),c(-27,52,3,4,1.8),c(150,52,5,6,1.6),c(96,36,5,6,2.4);let m=(p,f)=>{let r=112;for(;r>0&&s(p,r,3)<f;)r-=.5;return r},b=[2.2,.5,.4,2.3,2.35,1],z=(p,f,r,l)=>{for(let[y,A,q,L,B]of l){let Y=p+y*r,Q=m(Y,f+A*r);i(Y,Q,q*r,.3,t(Y,Q)+B*r,L,b[L]+(e()-.5)*.5)}};z(-56,8,1,[[0,2.5,7.4,0,0],[-5.2,3.6,6.4,4,0],[4.6,4.4,5.2,3,0],[-1.6,-2.2,5,1,0],[3.4,-1.2,3.4,2,0],[-6.6,-2,3.6,1,0],[-5.9,3.5,2.9,5,3.7],[6.8,1.6,2.2,5,0],[1.4,-5.2,2.4,3,0],[-3.9,-5.4,1.9,5,0],[5.6,-3.2,1.5,5,0],[-9.4,1,2.6,2,0],[2.6,-7.6,1.3,5,0],[8.3,-.4,1.1,5,0]]),z(24,3,1,[[0,0,3.6,1,0],[2.9,1,2.7,3,0],[-2.3,1.2,2.2,4,0],[.8,-2.4,1.7,5,0],[3.6,-1.6,1.2,5,0],[-2.9,-1.3,1,3,0]]),c(-34,8,15,9,5.2),c(54,8,13,7,4.4),c(-88,16,10,8,5);for(let p=0;p<110;p++){let f=(e()-.5)*330,r=20+e()*85,l=s(f,r,3);l>-5&&l<30&&i(f,r,.18+.5*e()**3,.4)}for(let p=0,f=0,r=0;p<9e3&&f+r<330;p++){let l=(e()-.5)*330,y=-20+e()*130,A=s(l,y,3)-qe;s(l,y,1)>.05||(A>0&&A<13&&f<170&&ve(l*.075+31,y*.075)>.5+.02*Math.abs(A-7)?(h[2].push(l,t(l,y)+.02,y,.8+.9*e(),e()*6.283,e(),v(l,y)[0],v(l,y)[1]),f++):A>13&&A<30&&r<160&&ve(l*.11+3,y*.11+50)>.52&&(h[3].push(l,t(l,y)-.05,y,1+1.1*e(),e()*6.283,e(),0,0),r++))}let M=[[],[],[]];for(let p=0,f=0;p<4e3&&f<58;p++){let r=(e()-.5)*330,l=-10+e()*125,y=s(r,l,3),A=f%8===0?1:f%3===0?2:0;if(y<(A===1?11.5:13)||y>(A===1?16:34)||s(r,l,1)>.05)continue;let q=(L,B)=>(t(r+L,l+B)-t(r-L,l-B))/3;M[A].push(r,t(r,l)+(f%8===0||f%3===0?-.045:.015),l,.01,-q(1.5,0)/.55,-q(0,1.5)/.55,.75+.5*e(),e()),f++}let P=p=>{let f=[];for(let r=0;r<p.length;r+=8)w.some(l=>{for(let y=0;y<l.length;y+=8)if(l[y+3]>1.4&&Pe(l[y]-p[r],l[y+2]-p[r+2])<l[y+3]*.46)return!0;return!1})||f.push(...p.slice(r,r+8));return f},E=p=>new Float32Array(p);yield;let g=new Uint8Array(xe*xe*4),T=xe/de,I=(p,f,r,l,y,A=255)=>{let q=r+l;for(let L=rt(0,it((f-q)*T+xe/2));L<=pt(xe-1,(f+q)*T+xe/2);L++)for(let B=rt(0,it((p-q)*T+xe/2));B<=pt(xe-1,(p+q)*T+xe/2);B++){let Y=Pe((B+.5-xe/2)/T-p,(L+.5-xe/2)/T-f),Q=4*(L*xe+B)+y,re=A*Re((q-Y)/l);re>g[Q]&&(g[Q]=re)}};for(let p of w){for(let f=0;f<p.length;f+=8)p[f+3]>.5&&I(p[f],p[f+2],p[f+3]*.43,1.8,0);yield}for(let p=0;p<a.length;p+=8)I(a[p],a[p+2],.1,1.1,1),I(a[p]+a[p+4]*a[p+3],a[p+2]+a[p+5]*a[p+3],.6,3.4,2,130);for(let p of u){for(let f=0;f<p.length;f+=8)I(p[f],p[f+2],2.6*p[f+3],3.4,2);yield}for(let p=0;p<ne;p++)for(let f=0;f<ne;f++){let r=4*(p*ne+f);o[r+3]<qe&&o[r+2]<=0&&(o[r+2]=-g[4*(((p+.5)*xe/ne|0)*xe+((f+.5)*xe/ne|0))]/255)}return{map:o,near:g,drift:M.map(E),palms:E(P(a)),trees:u.map(E),bushes:h.map(E),grass:E(x),rocks:w.map(E),at:t}}var ut=2.39996323,{cos:Ye,sin:Oe,PI:po,hypot:Go,atan2:Vo,floor:jo}=Math,Te=(o,s,t,v)=>[o[0]+Ye(s)*t,o[1]+v,o[2]+Oe(s)*t],uo=(o,s,t)=>o.map((v,e)=>v+(s[e]-v)*t),vt=o=>({parts:new Float32Array(o.flat()),count:o.length});function vo(o,s){let t=Ee(s),v=[[],[]],e=(m,b,z,M,P=1)=>{let E=.86+.28*t();for(let g=0;g<=P;g++)v[g].push([...m,z,...b,M,E,0,0,0])},a=(m,b,z,M,P)=>{v[m].push([...b,M,...z,-1,P,t(),t(),m])};function d(m,b,z,M){let P=m,E=Go(m[0]-b[0],m[2]-b[2]),g=Vo(b[2]-m[2],b[0]-m[0]),T=(t()-.5)*.39,I=.12*t()+.01;for(let p=1;p<=2;p++){let f=p/2,r=E*Oe(f*po),l=Te(uo(m,b,f),g+po/2,r*T,-r*I);e(P,l,z+(M-z)*(p-1)/2,z+(M-z)*f,0),P=l}v[1].push([...m,z,...b,M,1,0,0,0])}function u(m,b,z,M){let P=.75+.41*t(),E=Te(b,z,M*.42,M*.35);a(1,m,E,M*1.15,P);for(let g=0;g<8;g++){let T=(g+.6)/8,I=uo(m,b,T),p=z+(g%2?-1:1)*(.36+t()*1.26),f=M*(.53+.3*t()),r=Te(I,p,f,f*(o?.12+t()*.48:.1+t()*.8));a(0,I,Te(r,p,.26*M,.1*M),M*(.44+.14*t()),P*(.77+t()*.44))}}let h=[0,-.8,0],x=[],w=t()*6.28,i=o?1.25:.9+t()*.45,c=o?1.12:.86+t()*.34;for(let m=0;m<5;m++){let b=ut*m;e([0,1.3,0],Te([0,0,0],b,.9,-.3),.22,.1,0)}for(let m=0;m<9;m++){let b=Te(h,w+1.48*Oe(m*1.36)+.54*t(),m<2?.05:.14+.2*t(),.78*c);e(h,b,.36*(1.21-m*.11),.36*(1.1-m*.11)),x.push(b),h=b}for(let m=0;m<9;m++){let b=ut*m+t()*.83,z=x[3+jo(5*m/8)],M=i*(4.5-m*.36)*(.64+.63*t()),P=o?6.6-z[1]+t()*.9:(.9+1.6*t())*c,E=Te(z,b,M*.49,P*(o?.63:.43)),g=Te(E,b+t()-.5,M*.35,P*(o?.37:.57)),T=.17-.012*m;d(z,E,T,T*.68),d(E,g,T*.68,T*.43);for(let I=0;I<3;I++){let p=b+(I-1)*1.24+t()*.73,f=I?g:E,r=Te(f,p,.69+t()*.86,o?.72:.41+t()*1.28);d(f,r,T*.45,.033);for(let l of[-1,1]){let y=p+l*(.25+t()*.8),A=Te(r,y,.88+t()*.85,o?.16+t()*.5:.24+t()*1.1);u(r,A,y,o?1.2:1.25+t()*.5)}}}return[vt(v[0]),vt(v[1])]}function Ut(o,s,t){let v=Ee(s),e=[];for(let a=0;a<t;a++){let d=ut*a+v()*.7,u=(a+.5)/t,h=o?.45+.85*u:.12+1.25*u,x=o?1.15-.35*u:.62+.35*v(),w=o?0:.15+.75*Oe(h)*v(),i=o?[0,.05+.25*u,0]:[Ye(d)*.55*(1-u)*v(),w*.7,Oe(d)*.55*(1-u)*v()],c=Te(i,d,Ye(h)*x,Oe(h)*x);o?(e.push([...i,.17,...c,-1,.72+.4*u,v(),v(),2]),e.push([...c,.15,...Te(c,d,x*.55,-x*(.55-.35*u)),-1,.95+.2*u,v(),v(),3])):e.push([...i,.42+.16*v(),...c,-1,.7+.45*u*v()+.1,v(),v(),v()<.22?4:0])}return vt(e)}function Bt(o,s){let t=Ee(o),v=[];if(s)for(let e=0;e<15;e++){let a=ut*e+t(),d=[Ye(a)*.12,.03,Oe(a)*.12];for(let u=0;u<3;u++){a+=(t()-.5)*1.1;let h=Te(d,a,.62+.35*t(),(u?0:.05)-.01*t());v.push([...d,.36+.1*t(),...h,-1,.85+.3*t(),t(),t(),8]),d=h}}else for(let e=0;e<9;e++){let a=ut*e+t()*.5,d=e/9,u=1.42-1.05*d,h=[Ye(a)*.06,.1,Oe(a)*.06],x=Te(h,a,Ye(u)*.75,Oe(u)*.85+.25),w=Te(x,a,1.15+.35*d,.72-1.3*d);v.push([...h,.03,...x,.018,.8,0,0,0]),v.push([...x,.46+.12*t(),...w,-1,.8+.3*t(),t(),t(),7])}return vt(v)}function xo(o){let s=Ee(o),t=[];for(let v=0;v<6;v++){let e=v*1.3+s(),a=.15+.5*s();t.push([Ye(e)*a*.6,-.05,Oe(e)*a*.6,.62,Ye(e)*(a+.25),.55+.35*s(),Oe(e)*(a+.25),-1,.9+.2*s(),s(),s(),5])}return vt(t)}var It=9;function*ho(o){let s=document.createElement("canvas");s.width=s.height=o;let t=s.getContext("2d",{willReadFrequently:!0}),v=Ee(619),e=o/256,a=(x=82,w=244)=>{t.fillStyle="rgb("+(x+v()*(w-x)|0)+",0,92)"},d=(x,w)=>{t.beginPath(),t.moveTo(0,0),t.bezierCurveTo(-w,-.2*x,-w,-.76*x,0,-x),t.bezierCurveTo(w,-.78*x,w,-.33*x,0,0),t.fill()};function u(x,w){t.save(),t.beginPath(),t.moveTo(0,0),t.bezierCurveTo(-w,-.2*x,-w,-.76*x,0,-x),t.bezierCurveTo(w,-.78*x,w,-.33*x,0,0),t.clip();let i=t.createLinearGradient(-w*.7,0,w*.7,0);if(i.addColorStop(0,"rgba(20,0,92,.34)"),i.addColorStop(.49,"rgba(40,0,92,.05)"),i.addColorStop(.51,"rgba(255,0,92,.42)"),i.addColorStop(1,"rgba(255,0,92,.10)"),t.fillStyle=i,t.fillRect(-w,-x,2*w,x),x*e>14){t.strokeStyle="rgba(20,0,92,.22)",t.lineWidth=.7,t.beginPath();for(let c=.14;c<.9;c+=.12)for(let m of[-1,1])t.moveTo(0,-c*x),t.quadraticCurveTo(m*w*.5,-(c+.05)*x,m*w,-(c+.17)*x);t.stroke()}t.strokeStyle="rgba(255,0,92,.75)",t.lineWidth=Math.max(.6,x*.022),t.beginPath(),t.moveTo(0,0),t.lineTo(0,-x*.94),t.stroke(),t.restore()}function h(x,w,i,c,m,b,z){t.save(),t.translate(x,w),t.rotate(i),t.strokeStyle="rgb(70,0,39)",t.lineWidth=c*.013+.5,t.beginPath(),t.moveTo(0,0),t.lineTo(0,-c),t.stroke();for(let M=0;M<b;M++)for(let P of[-1,1]){let E=(M+v()*.6)/b,g=P*(.36+.75*v())*(1.15-.42*E),T=c*(.58-.31*E)*(.58+v()*.49);if(m){h(0,-E*c,g,T,m-1,7,z);continue}t.save(),t.translate(0,-E*c),t.rotate(g);let I=T*.8,p=I*(.25+v()*.13);if(a(70,215),d(I,p),u(I,p),v()<z){t.translate(0,-I),t.fillStyle="rgb("+(150+v()*105|0)+",255,0)";for(let f=0;f<5;f++)t.rotate(1.2566),t.beginPath(),t.ellipse(0,-I*.26,I*.17,I*.27,0,0,7),t.fill()}t.restore()}t.restore()}for(let x=0;x<It;x++){if(t.setTransform(e,0,0,e,0,0),t.clearRect(0,0,256,256),x===0||x===4)h(128,255,0,211,1,7,x?.3:0);else if(x===1)h(128,255,0,205,2,7,0);else if(x===2||x===3)for(let i=0;i<5;i++)t.save(),t.translate(128+(i-2)*42,x===2?262:260),t.rotate((i-2)*(x===2?.02:.1)),a(),x===2?(t.fillRect(-15,-262,30,264),t.fillStyle="rgba(255,0,92,.4)",t.fillRect(0,-262,15,264)):d(235-v()*40,20),t.restore();else if(x===5)for(let i=0;i<34;i++)t.save(),t.translate(60+v()*136,256),t.rotate((v()-.5)*1.1),a(),d(120+v()*125,3.2+v()*2.6),t.restore();else if(x===7){t.translate(128,254),t.strokeStyle="rgb(200,0,92)",t.lineWidth=5,t.beginPath(),t.moveTo(0,0),t.lineTo(0,-40),t.stroke(),t.translate(0,-22);for(let i=0;i<44;i++)for(let c of[-1,1]){let m=i/44,b=66*Math.sqrt(Math.sin(Math.min(1,m*1.05+.03)*3.05))*(v()<.16?.72+.2*v():1),z=-m*212,M=212/44+(v()<.13?-1.6:.9);t.fillStyle="rgb("+((c>0?172:112)+v()*46|0)+",0,92)",t.beginPath(),t.moveTo(0,z),t.quadraticCurveTo(c*b*.6,z-7,c*b,z-19),t.lineTo(c*b,z-19-M),t.quadraticCurveTo(c*b*.6,z-7-M,0,z-M),t.fill()}t.strokeStyle="rgb(250,0,92)",t.lineWidth=3.4,t.beginPath(),t.moveTo(0,0),t.lineTo(0,-226),t.stroke()}else if(x===8){t.strokeStyle="rgb(120,0,92)",t.lineWidth=2.5,t.beginPath(),t.moveTo(128,256),t.quadraticCurveTo(140,130,124,8),t.stroke();for(let i=0;i<30;i++){let c=(i+v())/30,m=i%2?-1:1,b=26+v()*20;if(t.save(),t.translate(130-6*c+m*(10+v()*44),252-c*238),t.rotate(m*(.2+v()*1.1)),a(100,235),i%6===3){t.fillStyle="rgb(215,255,0)";for(let z=0;z<5;z++)t.rotate(1.2566),t.beginPath(),t.ellipse(0,-b*.3,b*.26,b*.34,0,0,7),t.fill();t.fillStyle="rgb(255,190,0)",t.beginPath(),t.arc(0,0,b*.13,0,7),t.fill()}else t.beginPath(),t.moveTo(0,0),t.bezierCurveTo(-b*.9,-b*.1,-b*.8,-b*1.05,-b*.22,-b),t.quadraticCurveTo(0,-b*.8,b*.22,-b),t.bezierCurveTo(b*.8,-b*1.05,b*.9,-b*.1,0,0),t.fill(),t.strokeStyle="rgba(255,0,92,.7)",t.lineWidth=1.2,t.beginPath(),t.moveTo(0,0),t.lineTo(0,-b*.82),t.stroke();t.restore()}}else{t.strokeStyle="rgb(235,0,60)",t.lineWidth=5,t.beginPath(),t.moveTo(128,256),t.lineTo(128,6),t.stroke();for(let i=0;i<64;i++)for(let c of[-1,1]){let m=(i+.5+.6*v())/64,b=250-m*244,z=124*Math.min(1,.42+2.1*m)*Math.sqrt(Math.max(.04,1-m**3.2))*(.74+.3*v());t.save(),t.translate(128,b),t.rotate(c*(1.26-.8*m+.26*(v()-.5))),a(105,235),d(z,1.75),t.restore()}}let w=t.getImageData(0,0,o,o);for(let i=0;i<w.data.length;i+=4)w.data[i+3]<12&&(w.data[i]=150,w.data[i+1]=0);yield w}}var{sin:Et,cos:bo,abs:lt,sqrt:dt,hypot:at,min:je,max:De,atan2:Ho}=Math,yo=(o,s,t)=>{let v=De(0,t-lt(o-s))/t;return je(o,s)-v*v*t*.25},Xt=(o,s,t)=>-yo(-o,-s,t),Yo=[{a:[.64,1.04,.5],r:.5,flutes:7,deep:.17,hollows:0,splits:0,lean:.34,lump:.42},{a:[1.1,.54,.68],r:.54,flutes:6,deep:.14,hollows:1,splits:0,lean:.2,lump:.42},{a:[.94,.78,.74],r:.4,flutes:3,deep:.06,hollows:0,splits:2,lean:.14,lump:.2},{a:[.94,.74,.78],r:.6,flutes:3,deep:.08,hollows:4,splits:0,lean:.18,lump:.4},{a:[.92,.9,.8],r:.74,flutes:7,deep:.15,hollows:0,splits:0,lean:.16,lump:.35},{a:[.96,.66,.76],r:.64,flutes:0,deep:0,hollows:0,splits:0,lean:.1,lump:.3}];function*wo(o,s){let t=Yo[o],v=Ee(101+o*17),e=o*7.3,a=[],d=new Map,u=(1+dt(5))/2,h=(r,l,y)=>{let A=at(r,l,y);return a.push(r/A,l/A,y/A),a.length/3-1};for(let r of[[-1,u,0],[1,u,0],[-1,-u,0],[1,-u,0],[0,-1,u],[0,1,u],[0,-1,-u],[0,1,-u],[u,0,-1],[u,0,1],[-u,0,-1],[-u,0,1]])h(r[0],r[1],r[2]);let x=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],w=(r,l)=>{let y=r<l?r*131072+l:l*131072+r,A=d.get(y);return A===void 0&&d.set(y,A=h(a[3*r]+a[3*l],a[3*r+1]+a[3*l+1],a[3*r+2]+a[3*l+2])),A};for(let r=0;r<s;r++){let l=[];for(let y=0;y<x.length;y+=3){let A=x[y],q=x[y+1],L=x[y+2],B=w(A,q),Y=w(q,L),Q=w(L,A);l.push(A,B,Q,q,Y,B,L,Q,Y,B,Y,Q)}x=l}let i=(r,l)=>{let y=v()*6.283,A=r+(l-r)*v(),q=dt(1-A*A);return[bo(y)*q,A,Et(y)*q]},c=Array.from({length:8},()=>[...i(-.55,.6),.62+.2*v()]),m=Array.from({length:t.hollows},()=>{let r=i(-.35,.5),l=.34+.3*v();return[...r,l,.98+.1*v()]}),b=Array.from({length:t.splits},(r,l)=>{let y=v()*6.283,A=l?.12:.93,q=dt(1-A*A);return[bo(y)*q,A,Et(y)*q,(v()-.5)*.3]}),z=v()*6.283,M=i(-.1,.5),[P,E,g]=t.a;function T(r,l,y){r-=t.lean*(l+.4);let A=ve(r*1.1+e,y*1.1+l*.8)-.5,q=r+.16*A,L=y+.16*(ve(y*1.2+5+e,r*1.1-l*.7)-.5),B=lt(q)-P+t.r,Y=lt(l)-E+t.r*.92,Q=lt(L)-g+t.r,re=at(De(B,0),De(Y,0),De(Q,0))+je(De(B,Y,Q),0)-t.r;t.lump&&(re=yo(re,at(r-M[0]*P*.75,l-M[1]*E*.75,y-M[2]*g*.75)-t.lump-.18,.42));for(let[W,se,le,me]of c)re=Xt(re,r*W+l*se+y*le-me*at(W*P,se*E,le*g)*1.22,.3);if(t.flutes){let W=Ho(y/g,r/P),se=W*t.flutes*.5+z+2.6*(ve(W*.9+e+9,l*.8+3)-.5)+.7*(ve(r*1.7+y*1.3+e,l*.9)-.5),le=Et(se),me=Et(se*1.71+1.1),n=1.1-dt(le*le+.012),$=1.1-dt(me*me+.03),pe=je(1,De(0,at(r/P,y/g)*1.9-.55)),ye=je(1.25,De(0,2.6*ve(r*1.1+30+e,y*1.1+l*.5)-.55)),ze=je(1,De(0,(E*(.62+.5*ve(W*1.5+60,e))-l)*2.2)),Ae=je(1,De(.35,(l+E*.95)*2));re+=t.deep*pe*ye*ze*Ae*(n*n+.3*$*$)}for(let[W,se,le,me,n]of m)re=Xt(re,me-at(r-W*P*(n+me*.35),(l-se*E)*1.2,y-le*g*(n+me*.35)),.22);for(let[W,se,le,me]of b)re=Xt(re,.024-lt(r*W+l*se+y*le-me+.1*(ve(r*1.5+e,y*1.5+l)-.5)),.17);return re+.055*(ve(r*2.3+e,y*2.3-l*1.6)-.5)+.02*(ve(r*5.7+l*3.1,y*5.7-l*2.7+e)-.5)}let I=a.length/3,p=new Float32Array(I*8),f=.022;for(let r=0;r<I;r++){let l=a[3*r],y=a[3*r+1],A=a[3*r+2],q=1.75;for(let $=0;$<16;$++){let pe=T(l*q,y*q,A*q);if(q-=pe*.72,lt(pe)<.0015)break}let L=l*q,B=y*q,Y=A*q,Q=T(L,B,Y),re=T(L+f,B,Y)-Q,W=T(L,B+f,Y)-Q,se=T(L,B,Y+f)-Q,le=at(re,W,se)||1;re/=le,W/=le,se/=le;let me=.6*je(1,De(0,T(L+re*.1,B+W*.1,Y+se*.1)/.1))+.4*je(1,De(0,T(L+re*.3,B+W*.3,Y+se*.3)/.3)),n=je(1,De(0,1+T(L-re*.12,B-W*.12,Y-se*.12)/.12));p.set([L,B,Y,me,re,W,se,n],8*r),r%700===699&&(yield)}return{data:p,index:I>65535?new Uint32Array(x):new Uint16Array(x)}}function*zo(o){let{exp:s,cos:t,sin:v,PI:e,sqrt:a,round:d,max:u,min:h}=Math,x=o/13,w=d(x*.95),i=d(o/26),c=[],m=[],b=0,z=0;for(let r=-w;r<=w;r++){let l=t(2*e*r/x)*s(-r*r/(2*(x*.45)**2));c.push(l),b+=l}for(let r=-i;r<=i;r++){let l=s(-r*r/(2*(i*.5)**2));m.push(l),z+=l}b/=c.length;for(let r=0;r<c.length;r++)c[r]-=b;for(let r=0;r<m.length;r++)m[r]/=z;let M=new Float32Array(o*o),P=new Float32Array(o*o),E=77;for(let r=0;r<M.length;r++)E=Math.imul(E,1664525)+1013904223>>>0,M[r]=E/2147483648-1;for(let r=0;r<16;r++){P.fill(0);for(let y=-w;y<=w;y++){let A=c[y+w];for(let q=0;q<o;q++){let L=q*o,B=(q+y+o)%o*o;for(let Y=0;Y<o;Y++)P[L+Y]+=A*M[B+Y]}}let l=0;M.fill(0);for(let y=0;y<o;y++){let A=y*o;for(let q=-i;q<=i;q++){let L=m[q+i];for(let B=0;B<o;B++){let Y=B+q;Y<0?Y+=o:Y>=o&&(Y-=o),M[A+B]+=L*P[A+Y]}}for(let q=0;q<o;q++)l+=M[A+q]**2}l=1.5/a(l/M.length);for(let y=0;y<M.length;y++){let A=M[y]*l;M[y]=r===15?A/a(4+A*A)*1.5:A/a(1+A*A)}yield}let g=(r,l)=>M[(l+o)%o*o+(r+o)%o],T=new Uint8Array(o*o*4),I=new Float32Array(o*o);for(let r=0;r<o;r++)for(let l=0;l<o;l++){let y=x*.11*g(l,r),A=Math.floor(y),q=u(0,.5+.5*(g(l,r+A)*(1-y+A)+g(l,r+A+1)*(y-A)));I[r*o+l]=q**1.5}let p=(r,l)=>I[(l+o)%o*o+(r+o)%o],f=r=>u(0,h(255,d(r)));for(let r=0;r<o;r++)for(let l=0;l<o;l++){let y=4*(r*o+l),A=p(l,r),q=0;for(let L=-4;L<=4;L+=2)q+=p(l,r+L);T[y]=f(A*255),T[y+1]=f(127.5+127.5*(p(l+1,r)-p(l-1,r))*x*.17),T[y+2]=f(127.5+127.5*(p(l,r+1)-p(l,r-1))*x*.17),T[y+3]=f(255*h(1,.45+.8*q/5))}return T}var He="void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}";var Wo=o=>o?{X:32,Y:64,Z:32,C:8,R:4,D:.042}:{X:48,Y:96,Z:48,C:8,R:6,D:.028},$o=o=>`
const ivec3 N=ivec3(${o.X},${o.Y},${o.Z});const int COLS=${o.C};const float D=${o.D};
ivec3 me(){ivec2 f=ivec2(gl_FragCoord.xy),s=f/N.xy;return ivec3(f-s*N.xy,s.y*COLS+s.x);}
bool inside(ivec3 p){return all(greaterThanEqual(p,ivec3(0)))&&all(lessThan(p,N));}
vec4 cell(sampler2D m,ivec3 p){p=clamp(p,ivec3(0),N-1);return texelFetch(m,ivec2(p.z%COLS,p.z/COLS)*N.xy+p.xy,0);}
vec4 flow(sampler2D m,vec3 p){p=clamp(p,vec3(.5),vec3(N)-.5);float z=p.z-.5,k=floor(z);int a=int(k),b=min(a+1,N.z-1);vec2 s=1./vec2(textureSize(m,0));
return mix(texture(m,(vec2(a%COLS,a/COLS)*vec2(N.xy)+p.xy)*s),texture(m,(vec2(b%COLS,b/COLS)*vec2(N.xy)+p.xy)*s),z-k);}
`,Qo=`
out vec4 o;uniform sampler2D air,spin;uniform highp sampler3D grain;uniform float dt,now,power;uniform vec2 wind;
void main(){
ivec3 c=me();vec3 q=vec3(c)+.5,v=cell(air,c).xyz,p=q-dt/D*flow(air,q-.5*dt/D*v).xyz;vec4 s=flow(air,p);
vec3 w=(q-vec3(float(N.x)*.5,0.,float(N.z)*.5))*D;float r=length(w.xz);
vec3 g=vec3(cell(spin,c+ivec3(1,0,0)).w-cell(spin,c-ivec3(1,0,0)).w,cell(spin,c+ivec3(0,1,0)).w-cell(spin,c-ivec3(0,1,0)).w,cell(spin,c+ivec3(0,0,1)).w-cell(spin,c-ivec3(0,0,1)).w);
s.xyz+=dt*FEED*cross(g/(length(g)+1e-3),cell(spin,c).xyz)*smoothstep(0.,.15,s.w);
s.y+=dt*LIFT*s.w;s.w=max(0.,s.w-dt*(BURN+THIN*(1.-s.w)));
vec4 n=texture(grain,w*vec3(.34,.20,.34)+vec3(0.,-now*.13,now*.02)),m=texture(grain,w*vec3(.38,.12,.38)+vec3(now*.014,-now*.035,.4));
float cone=.45*(1.-w.y/.95)*(.55+.45*power),wood=smoothstep(.04,-.04,r-cone-.22*(n.x-.5))*smoothstep(.465,.55,.62*m.y+.38*n.z+.05*(power-1.)+.05*smoothstep(.25,.0,w.y))*step(w.y,.72)*smoothstep(-.02,.05,w.y);
float give=wood*mix(1.,.72,smoothstep(.1,.65,w.y))*min(1.,power);
s.w=max(s.w,give);s.y+=(.95-s.y)*give*.35;
s.xyz+=dt*(n.xyz-.5)*vec3(13.,8.,13.)*smoothstep(.95,.1,w.y)*smoothstep(0.,.3,s.w);
s.xz+=(wind-s.xz)*dt*.8*(1.-min(1.,s.w*3.))*smoothstep(0.,.5,w.y);
if(c.y==0)s.y=max(0.,s.y);
o=vec4(clamp(s.xyz,-9.,9.),min(s.w,1.));
}`,Zo=`
out vec4 o;uniform sampler2D air;
void main(){ivec3 c=me();ivec2 e=ivec2(1,0);vec3 a=cell(air,c+e.xyy).xyz-cell(air,c-e.xyy).xyz,b=cell(air,c+e.yxy).xyz-cell(air,c-e.yxy).xyz,d=cell(air,c+e.yyx).xyz-cell(air,c-e.yyx).xyz;
vec3 w=vec3(b.z-d.y,d.x-a.z,a.y-b.x)*.5;o=vec4(w,length(w));}`,Ko=`
out vec4 o;uniform sampler2D air;
void main(){ivec3 c=me();ivec2 e=ivec2(1,0);float down=c.y==0?0.:cell(air,c-e.yxy).y;
o=vec4(.5*(cell(air,c+e.xyy).x-cell(air,c-e.xyy).x+cell(air,c+e.yxy).y-down+cell(air,c+e.yyx).z-cell(air,c-e.yyx).z)-.10*smoothstep(.75,1.,cell(air,c).w),0.,0.,1.);}`,Jo=`
out vec4 o;uniform sampler2D lack,press;
float P(ivec3 p,float own){return p.y<0?own:inside(p)?texelFetch(press,ivec2(p.z%COLS,p.z/COLS)*N.xy+p.xy,0).x:0.;}
void main(){ivec3 c=me();ivec2 e=ivec2(1,0);float m=cell(press,c).x;
o=vec4((P(c+e.xyy,m)+P(c-e.xyy,m)+P(c+e.yxy,m)+P(c-e.yxy,m)+P(c+e.yyx,m)+P(c-e.yyx,m)-cell(lack,c).x)/6.,0.,0.,1.);}`,er=`
out vec4 o;uniform sampler2D air,press;
float P(ivec3 p,float own){return p.y<0?own:inside(p)?cell(press,p).x:0.;}
void main(){ivec3 c=me();ivec2 e=ivec2(1,0);vec4 a=cell(air,c);float m=cell(press,c).x;
a.xyz-=.5*vec3(P(c+e.xyy,m)-P(c-e.xyy,m),P(c+e.yxy,m)-P(c-e.yxy,m),P(c+e.yyx,m)-P(c-e.yyx,m));if(c.y==0)a.y=max(0.,a.y);o=a;}`,tr=`
uniform mat4 viewProjection;uniform vec3 eye;uniform vec4 hearth;uniform float half_;out vec3 ray;
void main(){vec2 q=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:0.);
vec3 b=vec3(hearth.x,hearth.y-.62,hearth.z),v=eye-b;v.y=0.;v=normalize(v);vec3 s=vec3(v.z,0.,-v.x),p=b+s*q.x*.95+vec3(0.,q.y*2.75+.02,0.)+v*(half_>.5?.66:.0);ray=p-eye;gl_Position=viewProjection*vec4(p,1.);}`,or=`
in vec3 ray;out vec4 o;uniform vec3 eye;uniform vec4 hearth;uniform float time,blaze,half_;uniform vec2 breeze;uniform sampler2D air;uniform highp sampler3D grain;
vec3 fine(vec3 p){p=p*32.+.5;vec3 i=floor(p),f=p-i;return texture(grain,(i+f*f*(3.-2.*f)-.5)/32.).xyz;}
void main(){
vec3 d=normalize(ray),b=vec3(hearth.x,hearth.y-.62,hearth.z),e=eye-b;
float A=dot(d.xz,d.xz),B=dot(e.xz,d.xz),R=float(N.x)*D*.5,C=dot(e.xz,e.xz)-R*R,Q=B*B-A*C;if(Q<0.)discard;Q=sqrt(Q);
float mid=-B/A,t0=max(0.,mid-Q/A),t1=mid+Q/A,high=float(N.y)*D;if(half_>.5)t1=mid;else t0=max(t0,mid);
if(abs(d.y)>1e-4){float u=-e.y/d.y,w=(high-e.y)/d.y;t0=max(t0,min(u,w));t1=min(t1,max(u,w));}if(t1<=t0)discard;
float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),h=(t1-t0)/float(STEPS),t=t0+h*n,sum=0.,warm=0.;
vec3 scale=vec3(1./D),mid_=vec3(float(N.x)*.5,0.,float(N.z)*.5);
for(int i=0;i<STEPS;i++,t+=h){
vec3 p=e+d*t;vec3 q=p*scale+mid_;
if(flow(air,q).w<.015)continue;
vec3 k=p*vec3(1.05,.26,1.05)-vec3(0.,time*.52,0.);vec3 f=fine(k)-.5,f2=fine(k*2.3+.31)-.5;
float rim=smoothstep(R,R*.80,length(p.xz)),a=rim*flow(air,q+(f*3.6+f2*1.5)*vec3(1.,.8,1.)*(.35+.65*p.y)).w+(.14*f2.x+.20*f.y)*smoothstep(.02,.35,p.y);
float body=smoothstep(.07,.26,a),g=body*(.05+a*a*.85+.34*exp(-(a-.30)*(a-.30)*60.));sum+=g*h;warm+=g*h*a;
}
if(sum<1e-4)discard;warm/=sum;
float thick=1.-exp(-sum*DENSE);
float hot=clamp(warm*.95+thick*.32-.16,0.,1.);
vec3 c=mix(vec3(1.,.055,.001),vec3(1.,.165,.004),smoothstep(.0,.38,hot));c=mix(c,vec3(1.,.32,.018),smoothstep(.32,.70,hot));c=mix(c,vec3(1.,.45,.062),smoothstep(.72,1.,hot));
o=vec4(c*thick*(.34+2.1*hot+1.9*hot*hot*hot)*blaze*POWER,min(.96,thick*1.3));
}`;function go(o,s){let{gl:t}=o,v=Wo(s),e=v.X*v.C,a=v.Y*v.R,d=$o(v),u=s?.67:1,h={carry:o.program(He,d+Qo,`#define LIFT 19.
#define BURN ${s?.34:.46}
#define THIN ${s?.75:1.05}
#define FEED ${(22*u).toFixed(1)}
`),spin:o.program(He,d+Zo),lack:o.program(He,d+Ko),press:o.program(He,d+Jo),even:o.program(He,d+er),flame:o.program(tr,d+or,`#define STEPS ${s?16:26}
#define DENSE 3.4
#define POWER .46
`)},x=f=>{let r=o.texture(t.TEXTURE_2D,f,e,a);return{t:r,f:o.frame([[r]])}},w=x(t.RGBA16F),i=x(t.RGBA16F),c=x(t.R16F),m=x(t.R16F),b=0,z=0,M=!0,P=x(t.RGBA16F),E=x(t.R16F),g=32,T=o.texture(t.TEXTURE_3D,t.RGBA8,g,g,g,{wrap:t.REPEAT}),I=new Uint8Array(g*g*g*4);{let f=7;for(let r=0;r<I.length;r++)f=Math.imul(f,48271)%2147483647,I[r]=f>>>8&255}t.bindTexture(t.TEXTURE_3D,T.id),t.texSubImage3D(t.TEXTURE_3D,0,0,0,0,g,g,g,t.RGBA,t.UNSIGNED_BYTE,I);function p(f,r,l){b+=f,t.disable(t.BLEND),t.disable(t.DEPTH_TEST),o.pass(h.spin,P.f,e,a,{air:w.t}),o.pass(h.carry,i.f,e,a,{air:w.t,spin:P.t,grain:T,dt:f,now:b%1e3,power:r,wind:l}),[w,i]=[i,w],o.pass(h.lack,E.f,e,a,{air:w.t});for(let y=0;y<8;y++)o.pass(h.press,m.f,e,a,{lack:E.t,press:c.t}),[c,m]=[m,c];o.pass(h.even,i.f,e,a,{air:w.t,press:c.t}),[w,i]=[i,w]}return{programs:Object.values(h),peek:()=>({air:w.f,press:c.f,W:e,H:a}),run(f,r,l){if(M){for(let A of[w,i,c,m])t.bindFramebuffer(t.FRAMEBUFFER,A.f),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT);M=!1,b=0,z=0}z=Math.min(z+f,.05);let y=b<1.2?3:0;for(;z>=.0125||y>0;){let A=y>0?.016666666666666666:Math.min(z,.022222222222222223);y>0?y--:z-=A,p(A,r,l)}},out(){M=!0},draw(f){let r={...f,air:w.t,grain:T};h.flame.use({...r,half_:0}),t.drawArrays(t.TRIANGLES,0,6),h.flame.use({...r,half_:1}),t.disable(t.DEPTH_TEST),t.drawArrays(t.TRIANGLES,0,6),t.enable(t.DEPTH_TEST)}}}var xt=[[0,0],[-1.16,-2.46],[1.16,-2.46],[-2.98,-3.68],[2.98,-3.68]],mt=[[-1.02,-.92,.4],[1.02,-1.12,.4]],Fe=[-.62,-4.1],{sin:J,cos:he,PI:Me,hypot:ht,max:Ct}=Math,Ao=`
uniform vec4 hearth;uniform mat4 hearthView,shadowMatrix;uniform sampler2DShadow hearthMap,shadowMap;uniform vec4 seats[7];uniform float seated;
float fireOpen(vec3 p){
vec4 s=hearthView*vec4(p,1.);if(s.w<.12)return 1.;vec3 q=s.xyz/s.w*.5+.5;if(max(abs(q.x-.5),abs(q.y-.5))>.495)return 1.;
float t=0.;for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.),b=float(i)*2.39996;t+=texture(hearthMap,vec3(q.xy+vec2(cos(b),sin(b))*r*.0075,q.z-.00035/max(.3,s.w)));}return t/6.;}
const vec3 EMBER=vec3(1.,.40,.105);
vec3 fireOn(vec3 p,vec3 N){
if(hearth.w<.005)return vec3(0.);vec3 d=hearth.xyz-p;float r=dot(d,d),n=(dot(N,d)/sqrt(r)+.22)/1.22;if(n<0.||r>5e3)return vec3(0.);
return EMBER*hearth.w*n/(r+1.5)*fireOpen(p+N*.03);}
float groupOpen(vec3 p){
vec3 s=(shadowMatrix*vec4(p,1.)).xyz*.5+.5;if(seated<.5||max(abs(s.x-.5),abs(s.y-.5))>.495)return 1.;
float t=0.;for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.),b=float(i)*2.39996;t+=texture(shadowMap,vec3(s.xy+vec2(cos(b),sin(b))*r*.0016,s.z-.0012));}return t/6.;}
float under(vec3 p){float k=1.;if(seated>.5)for(int i=0;i<7;i++){vec2 d=p.xz-seats[i].xy;k*=1.-seats[i].w*exp(-dot(d,d)*seats[i].z);}return k;}
`,$e=(o,s,t,v,e,a,d,u=0,h=0)=>{let x=ht(v[0],v[1],v[2])||1;return o.v.push(s[0],s[1],s[2],t,v[0]/x,v[1]/x,v[2]/x,e,a,d,u,h)/12-1},Mt=(o,s)=>[o[1]*s[2]-o[2]*s[1],o[2]*s[0]-o[0]*s[2],o[0]*s[1]-o[1]*s[0]],Tt=o=>{let s=ht(...o)||1;return o.map(t=>t/s)};function Xe(o,s,t,v,e,a,d=[1,0,0],u=h=>1){let x=s.length-1,w=0,i=o.v.length/12;for(let c=0;c<=x;c++){let m=s[Ct(0,c-1)],b=s[Math.min(x,c+1)],z=Tt(b.map((T,I)=>T-m[I])),M=Tt(Mt(Mt(z,d),z)),P=Tt(Mt(M,z)),E=s[c],g=u(c/x);c&&(w+=ht(...E.map((T,I)=>T-s[c-1][I])));for(let T=0;T<=16;T++){let I=T/16*2*Me,p=he(I),f=J(I),r=L=>Math.sign(L)*Math.abs(L)**.42,l=r(p)*t/2*g,y=r(f)*v/2*g,A=Math.sign(p)*Math.abs(p)**1.6,q=Math.sign(f)*Math.abs(f)**1.6;if($e(o,E.map((L,B)=>L+M[B]*l+P[B]*y),e,M.map((L,B)=>L*A+P[B]*q),a,T/16*(t+v)*1.7,w+a*7),c<x&&T<16){let L=i+c*17+T;o.ix.push(L,L+16+1,L+1,L+1,L+16+1,L+16+2)}}}for(let[c,m]of[[0,-1],[x,1]]){let b=s[c],z=s[c?x-1:1],M=Tt(b.map((T,I)=>T-z[I])),P=$e(o,b.map((T,I)=>T+M[I]*.004),e,M,a,0,w),E=i+c*17,g=0;for(let T=0;T<=16;T++){let I=12*(E+T),p=$e(o,[o.v[I],o.v[I+1],o.v[I+2]],e,M,a,o.v[I]*.6,o.v[I+1]);T?o.ix.push(P,m>0?p-1:p,m>0?p:p-1):g=p}}}var nt=(o,s,t)=>Array.from({length:t+1},(v,e)=>o.map((a,d)=>a+(s[d]-a)*e/t));function We(o,s,t,v,e,a=20,d=(u,h)=>1){let u=o.v.length/12,h=0;t.forEach(([x,w],i)=>{let c=t[Ct(0,i-1)],m=t[Math.min(t.length-1,i+1)],b=[m[0]-c[0],m[1]-c[1]];i&&(h+=ht(x-t[i-1][0],w-t[i-1][1]));for(let z=0;z<=a;z++){let M=z/a*2*Me,P=x*d(M,w);if($e(o,[s[0]+P*he(M),s[1]+w,s[2]+P*J(M)],v,[b[1]*he(M),-b[0],b[1]*J(M)],e,z/a*x*6.28,h,w,x),i<t.length-1&&z<a){let E=u+i*(a+1)+z;o.ix.push(E,E+a+1,E+1,E+1,E+a+1,E+a+2)}}})}function rr(){let o={v:[],ix:[]};for(let i of[-1,1]){let c=i*.565;Xe(o,nt([c,.02,.62],[c,.47,-.47],8),.036,.062,0,.1+.1*i),Xe(o,nt([c-i*.05,.015,-.3],[c-i*.05,1.15,.5],10),.036,.062,0,.4+.1*i),Xe(o,nt([c+i*.012,.66,-.5],[c+i*.012,.62,.36],10),.095,.026,0,.7+.1*i,[1,0,0],m=>.86+.14*J(Me*Math.min(1,m*1.6))),Xe(o,nt([c+i*.012,.43,-.38],[c+i*.012,.655,-.36],4),.034,.05,0,.2+.1*i),Xe(o,nt([c+i*0,.5,.18],[c+i*.012,.62,.2],3),.034,.05,0,.8+.1*i)}for(let[i,c,m]of[[.47,-.47,.042],[1.15,.5,.042],[.06,.55,.034],[.09,-.25,.034]])Xe(o,nt([-.6,i,c],[.6,i,c],6),m,m,0,i,[0,1,0]);let s=[.485,-.485],t=[.33,-.03],v=[.5,.17],e=[1.175,.515],a=26,d=12,u=o.v.length/12,h=i=>{let c=1-i;return[0,1].map(m=>c*c*c*s[m]+3*c*c*i*(t[m]*1-.1*(1-m))+3*c*i*i*(v[m]-.12*(1-m)+.12*m)+i*i*i*e[m])},x=0,w=h(0);for(let i=0;i<=a;i++){let c=i/a,m=h(c),b=h(c+.01),z=h(c-.01),M=[b[0]-z[0],b[1]-z[1]];x+=ht(m[0]-w[0],m[1]-w[1]),w=m;for(let P=0;P<=d;P++){let E=P/d*2-1,g=.045*(1-E*E)*J(Me*c);if($e(o,[E*.5,m[0]-g,m[1]+g*.35],1,[-.18*E*J(Me*c),M[1],-M[0]],0,E*.5,x,c,1-Math.abs(E)),i<a&&P<d){let T=u+i*(d+1)+P;o.ix.push(T,T+d+1,T+1,T+1,T+d+1,T+d+2)}}}{let i=o.v.length/12,c=14,m=16;for(let b=0;b<=m;b++){let z=b/m*2-1,M=Math.sqrt(Ct(0,1-Math.abs(z)**6)),P=.078*M*(1+.03*J(b*2.4))*(.2+.8*Math.min(1,(1-Math.abs(z))*9+0));for(let E=0;E<=c;E++){let g=E/c*2*Me;if($e(o,[z*.36,1.075+P*J(g)*.92,.385+P*he(g)],1,[z**9*2,J(g),he(g)],1,z*.36,g*.078,.5,.2),b<m&&E<c){let T=i+b*(c+1)+E;o.ix.push(T,T+1,T+c+1,T+1,T+c+2,T+c+1)}}}}return o}function _o(o){let s={v:[],ix:[]},t=Ee(5+o),v=[1,2,3,4].map(()=>t()*6),e=a=>1+.05*J(a*2+v[0])+.035*J(a*5+v[1])+.02*J(a*9+v[2]);if(We(s,[0,0,0],[[.25,-.08],[.235,0],[.215,.1],[.205,.25],[.207,.375],[.2,.395]],3,.02,26,e),We(s,[0,0,0],[[.2,.395],[.14,.401],[.07,.402],[.001,.402]],0,2.2,26,e),!o){let a=[-.075,.4,.03];We(s,a,[[.001,0],[.066,0],[.068,.012],[.058,.02],[.056,.032]],7,.3),We(s,a,[[.052,.032],[.056,.07],[.056,.12],[.05,.155]],5,0,18),We(s,a,[[.056,.152],[.06,.16],[.042,.185],[.022,.196],[.018,.214],[.001,.218]],7,.5),We(s,a,[[.018,.032],[.018,.085],[.001,.088]],8,1,10);for(let u=0;u<4;u++){let h=u*Me/2+.4;Xe(s,nt([a[0]+.061*he(h),.43,a[2]+.061*J(h)],[a[0]+.061*he(h),.556,a[2]+.061*J(h)],2),.006,.006,7,.2,[0,0,1])}Xe(s,Array.from({length:13},(u,h)=>{let x=h/12*Me;return[a[0]+.062*he(x),.6+.075*J(x),a[2]]}),.006,.006,7,.4,[0,0,1]);let d=[.085,.395,-.03];We(s,d,[[.001,0],[.04,.006],[.066,.03],[.076,.062],[.07,.096],[.05,.118]],6,.3,20,u=>1+.02*J(u*3)),We(s,d,[[.05,.118],[.042,.119],[.038,.108],[.001,.106]],8,0,20),Xe(s,[[.095,.47,-.03],[.115,.565,-.035],[.128,.6,-.038],[.165,.625,-.045]],.008,.008,9,0,[0,0,1])}return s}function ar(){let o={v:[],ix:[]},s=Ee(31);{let e=o.v.length/12;for(let a=0;a<=10;a++)for(let d=0;d<=30;d++){let u=a/10,h=d/30*2*Me,x=u*.56*(1+.06*J(h*3+1)+.04*J(h*7));if($e(o,[x*he(h),.12*(1-u*u)*(1+.25*J(h*4+u*9))-.03*u,x*J(h)],4,[he(h)*u*.4,1,J(h)*u*.4],u,x*he(h),x*J(h),u,0),a<10&&d<30){let w=e+a*31+d;o.ix.push(w,w+1,w+31,w+1,w+32,w+31)}}}let t=(e,a,d)=>{let h=[(s()-.5)*.09,(s()-.5)*.05,(s()-.5)*.09],x=s();Xe(o,Array.from({length:10},(w,i)=>{let c=i/9,m=J(c*Me);return e.map((b,z)=>b+(a[z]-b)*c+h[z]*m)}),d,d*(.85+.2*s()),3,x,[.3,.2,1],w=>1-.22*w+.05*J(w*9+x*9))};for(let e=0;e<8;e++){let a=e/8*2*Me+(s()-.5)*.4,d=.4+.09*s(),u=a+Me+(s()-.5)*.9,h=.07+.05*s();t([d*he(a),0,d*J(a)],[h*he(u),.66+.2*s(),h*J(u)],.075+.045*s())}for(let[e,a,d]of[[.35,.18,.1],[1.6,-.16,.13],[2.5,.02,.19]])t([-.46*he(e)-a*J(e),d,-.46*J(e)+a*he(e)],[.46*he(e)-a*J(e),d+.03,.46*J(e)+a*he(e)],.11);let v=13;for(let e=0;e<v;e++){let a=e/v*2*Me+(s()-.5)*.12,d=.7+.05*s(),u=[d*he(a),.055,d*J(a)],h=[.135+.045*s(),.095+.05*s(),.105+.035*s()],x=[s()*9,s()*9,s()*9],w=o.v.length/12,i=s(),c=(m,b)=>{let z=[J(m)*he(b),he(m),J(m)*J(b)],M=1+.1*J(z[0]*3+x[0])+.08*J(z[1]*4+x[1]+z[2]*2)+.05*J(z[2]*7+z[0]*5+x[2]),P=z[0]*h[2]*M,E=z[2]*h[0]*M;return[u[0]+P*he(a)-E*J(a),u[1]+z[1]*h[1]*M,u[2]+P*J(a)+E*he(a)]};for(let m=0;m<=10;m++)for(let b=0;b<=14;b++){let z=m/10*Me,M=b/14*2*Me,P=c(z,M),E=Mt(c(z,M+.05).map((g,T)=>g-c(z,M-.05)[T]),c(z+.05,M).map((g,T)=>g-c(z-.05,M)[T]));if($e(o,P,2,m<1?[0,1,0]:m>9?[0,-1,0]:E,i,P[0],P[2],P[1],i),m<10&&b<14){let g=w+m*15+b;o.ix.push(g,g+15,g+1,g+1,g+15,g+16)}}}return o}var nr=o=>o+`
void main(){
vec3 p=a0.xyz,n=a1.xyz;p.xz=spin(p.xz,i1.x);n.xz=spin(n.xz,i1.x);wp=i0.xyz+p*i0.w;nn=n;st=a2.xy;tv=vec4(a0.w,a1.w,a2.z,a2.w);seed=i1.y;gl_Position=viewProjection*vec4(wp,1.);lightUp();
}`,sr=o=>o+`
uniform float blaze;
float bits(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){
vec3 V=normalize(eye-wp),N=normalize(nn),c=vec3(.5),lit=vec3(0.);float shine=.1,power=24.,dist=distance(eye,wp),fine=smoothstep(7.,1.5,dist),kind=tv.x,thin=0.,occ=1.,ink=seed*7.31;
if(dot(N,V)<0.)N=-N;
vec4 k=texture(laceMap,st*vec2(.9,.35)+ink),z=texture(laceMap,st*vec2(5.2,1.1)+tv.y+ink);
if(kind<.5){
vec2 q=tv.y>2.?vec2(length(st)*1.0,0.):st;float ring=tv.y>2.?tv.w*75.+k.x*2.:q.x*38.+z.z*5.+k.z*7.;float g=.5+.5*sin(ring),f=texture(laceMap,vec2(q.x*11.,q.y*.8)+ink+tv.y).w;
c=mix(vec3(.30,.135,.052),vec3(.55,.30,.135),.55*g+.45*f)*(.82+.36*k.w);c*=1.-.30*smoothstep(.5,.8,texture(laceMap,vec2(q.x*17.,q.y*.55)+ink*3.).w)*fine;if(tv.y>2.)c=mix(c*1.25,vec3(.10,.055,.03),smoothstep(.17,.205,tv.w));shine=.35;power=46.;
}else if(kind<1.5){
float w=seed*4.999,v=floor(w);vec3 a=v<1.?vec3(.62,.085,.055):v<2.?vec3(.030,.17,.33):v<3.?vec3(.74,.36,.050):v<4.?vec3(.035,.26,.21):vec3(.42,.12,.23),b=vec3(.80,.745,.62);
float s=abs(st.x)*10.2,e=fwidth(s)+.02,band=smoothstep(.5-e,.5+e,abs(fract(s*.5+.25)-.5)*2.),thread=smoothstep(.34-e,.34,abs(fract(s*.5+.25)-.5)*2.)*smoothstep(.42+e,.42,abs(fract(s*.5+.25)-.5)*2.);
c=tv.y>.5?mix(b,a,.12):mix(a,b,band);c=mix(c,tv.y>.5?c:b,thread*.9);
vec2 t=st*620.;float weave=(sin(t.x)*sin(t.y))*smoothstep(1.6,.35,fwidth(t.x)+fwidth(t.y));c*=1.+.16*weave;c*=.86+.22*k.w+.10*(z.w-.5);
float hem=smoothstep(.055,.045,tv.w)*step(tv.y,.5);c*=1.-.16*hem;c*=1.-.35*smoothstep(.006,.0,abs(tv.w-.052))*step(tv.y,.5);
N=normalize(N+vec3(z.z-.5,0.,k.z-.5)*.16);thin=tv.y>.5?0.:.42;shine=.03;power=9.;occ=mix(1.,.72,sin(3.14*clamp(tv.z,0.,1.))*step(tv.y,.5));
}else if(kind<2.5){
vec4 a=texture(laceMap,st*1.9+tv.y),b=texture(laceMap,(st+tv.z)*5.7);c=mix(vec3(.20,.185,.17),vec3(.47,.42,.36),.6*a.z+.5*(b.w-.2))*(.75+.5*tv.w);
vec2 d=wp.xz-hearth.xz;float near_=smoothstep(.74,.60,length(d));c*=1.-.72*near_*smoothstep(-.2,.6,b.z+a.w-.4);N=normalize(N+(b.zwx-.5)*.35);occ=smoothstep(-.03,.10,tv.z)*.7+.3;
}else if(kind<3.5){
vec4 a=texture(laceMap,st*vec2(3.1,.9)+tv.y*3.),b=texture(laceMap,st*vec2(9.,3.1)+tv.y);float h=.6*a.w+.4*b.w;c=mix(vec3(.060,.040,.028),vec3(.30,.205,.135),h)*(.7+.6*a.z);
vec3 d=wp-vec3(hearth.x,hearth.y-.55,hearth.z);float heat=seed>.9?exp(-dot(d.xz,d.xz)*9.)*smoothstep(-.1,.35,d.y):0.,burnt=smoothstep(.05,.34,heat+.25*(h-.5));
vec2 q=st*vec2(30.,11.)+b.zw*.35,i=floor(q),f=q-i,own=i;float m=9.,m2=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o_=vec2(x,y),r=o_+vec2(bits(i+o_),bits(i+o_+7.))-f;float l=dot(r,r);if(l<m){m2=m;m=l;own=i+o_;}else m2=min(m2,l);}
float split=sqrt(m2)-sqrt(m),crack=smoothstep(.16,.02,split),wave=.5+.5*sin(time*.9+a.x*11.+tv.y*30.)*sin(time*.53+a.w*9.),spot_=smoothstep(.34,.80,a.z*.62+b.w*.30+.26*wave+.22*(bits(own+3.)-.5)),t_=spot_*(.42+.62*crack);
float film=smoothstep(.55,.85,a.x+.35*b.y)*(1.-crack);c=mix(c,vec3(.013,.012,.011)*(1.+1.2*b.z)+vec3(.13,.125,.12)*film,burnt);N=normalize(N+(b.zwx-.5)*.5+vec3(crack*.4,-crack*.2,0.));
lit=mix(vec3(1.,.045,.002),vec3(1.,.30,.028),smoothstep(.35,1.,t_))*t_*t_*(1.-.75*film)*burnt*smoothstep(.10,.70,heat)*blaze*1.15;shine=.02;
}else if(kind<4.5){
vec4 a=texture(laceMap,st*1.7),b=texture(laceMap,st*5.3+a.zw*.2);float q=tv.z;c=mix(vec3(.035,.032,.031),vec3(.34,.32,.30),smoothstep(.35,.75,a.z+.3*(b.w-.5)+.2*q));
vec2 g=st*17.+b.xy*.4,i=floor(g),f=g-i,own=i;float m=9.,m2=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o_=vec2(x,y),r=o_+vec2(bits(i+o_),bits(i+o_+7.))-f;float l=dot(r,r);if(l<m){m2=m;m=l;own=i+o_;}else m2=min(m2,l);}
float gap=1.-smoothstep(.0,.30,sqrt(m2)-sqrt(m)),live=smoothstep(1.,.30,q+.5*(a.w-.5)),own_=bits(own+5.),t_=live*(.25+.55*own_+.55*gap*b.z+.18*sin(time*(.7+own_)+own_*40.)-.25*smoothstep(.5,.8,b.w));t_=max(0.,t_);
lit=mix(vec3(1.,.05,.002),vec3(1.,.36,.045),smoothstep(.25,1.,t_))*t_*t_*2.6*blaze;c*=.6+.5*own_;occ=.5;N=normalize(N+vec3(f.x-.5,0.,f.y-.5)*.8);
}else if(kind<5.5){float up_=clamp((tv.z-.03)/.13,0.,1.);lit=vec3(1.,.50,.16)*(.35+2.4*exp(-pow((up_-.55)/.30,2.))*pow(max(0.,dot(N,V)),1.5))*(.92+.08*sin(time*9.+3.*sin(time*2.3)))*.8;c=vec3(.04);shine=1.;power=180.;}
else if(kind<6.5){float f=texture(laceMap,st*vec2(12.,1.5)).w;c=mix(vec3(.085,.045,.022),vec3(.26,.155,.08),f*k.w*1.7);N=normalize(N+vec3(f-.5)*.4);}
else if(kind<7.5){c=vec3(.50,.30,.10);shine=2.2;power=60.;}
else if(kind<8.5)c=vec3(.82,.79,.72);else c=vec3(.80,.10,.12);
float open=openAt(wp+N*.02,.0009);vec3 sky_=around(N,sun*vec3(.17,.13,.08)+fireOn(wp,vec3(0.,1.,0.))*vec3(.16,.12,.07));
vec3 F=kind>2.5&&kind<4.5&&seed>.9?vec3(0.):fireOn(wp,N);
vec3 r=c*(sun*max(0.,dot(N,lamp))*open+sky_*occ+F);
r+=c*c*thin*(sun*max(0.,-dot(N,lamp))*openAt(wp-N*.05,.0009)+fireOn(wp-N*.06,-N)*1.2);
vec3 H=normalize(V+lamp),f=normalize(hearth.xyz-wp),G=normalize(V+f);
r+=(sun*pow(max(0.,dot(N,H)),power)*open+F*pow(max(0.,dot(N,G)),power)*2.+low*.25*pow(1.-max(0.,dot(N,V)),4.))*shine*(kind>6.5&&kind<7.5?c*2.:vec3(1.));
done(r+lit,1.);
}`,cr=`
uniform mat4 viewProjection;uniform vec3 eye;uniform vec4 hearth;uniform vec2 breeze;out vec3 at;
void main(){vec2 q=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:0.);
vec3 b=vec3(hearth.x,hearth.y-.2,hearth.z),v=eye-b;v.y=0.;v=normalize(v);vec3 s=vec3(v.z,0.,-v.x);float y=q.y*5.;vec3 p=b+s*q.x*(.55+.42*y)+vec3(breeze.x*.10*y*y,y,breeze.y*.10*y*y);at=vec3(q.x,y,dot(s.xz,breeze));gl_Position=viewProjection*vec4(p,1.);}`,ir=`
in vec3 at;out vec4 o;uniform float time,blaze;uniform highp sampler3D matter;
void main(){float y=at.y,x=at.x*(.55+.42*y);vec3 p=vec3(x*.26,y*.17-time*.15,time*.017);float a=texture(matter,p).r;p.xy+=(a-.5)*.30;float b=texture(matter,p*2.3+.37).r,c=texture(matter,p*3.7+.11).r;
float s=smoothstep(.36,.95,.62*a+.30*b+.08*c+.10*(1.-abs(at.x)))*smoothstep(1.,.35,abs(at.x))*smoothstep(.35,1.5,y)*smoothstep(5.,2.4,y);
o=vec4(vec3(1.,.42,.13)*.17*blaze*exp(-y*.85)*s+vec3(.010,.012,.016)*s,s*.16);}`,lr=`
uniform mat4 viewProjection;uniform vec3 eye;uniform vec4 hearth;uniform float time,blaze,thick;uniform vec2 breeze;out vec2 st;out vec3 tone;
float h(float n){return fract(sin(n*91.345)*47453.5453);}
vec3 way(float a,float id){float r=h(id+3.)*.26*(1.-.5*min(1.,a)),v=.75+1.5*h(id+5.),k=h(id+7.)*6.28;float y=.15+v*a+.10*sin(a*3.+k);
return vec3(r*cos(k)+breeze.x*.10*y*y+(.05+.16*y)*sin(a*(1.7+2.*h(id+11.))+k)*(.4+h(id+13.)),y,r*sin(k)+breeze.y*.10*y*y+(.05+.16*y)*cos(a*(1.4+2.*h(id+17.))+k*2.)*(.4+h(id+19.)));}
void main(){
float i=float(gl_InstanceID),span=1.3+2.9*h(i+1.),u=time/span+h(i+2.),n=floor(u),a=fract(u),id=i+mod(n,97.)*131.;
float burst=smoothstep(.35,.9,.5+.5*sin((time-a*span)*.83+1.3*sin((time-a*span)*.31))),on=step(h(id+23.),.35+.65*burst)*blaze;
vec3 b=vec3(hearth.x,hearth.y-.55,hearth.z),p=b+way(a*span,id),q=b+way(max(0.,a*span-.030),id);vec4 P=viewProjection*vec4(p,1.),Q=viewProjection*vec4(q,1.);
vec2 s=P.xy/P.w-Q.xy/Q.w;float l=length(s);s=l>1e-5?s/l:vec2(0.,1.);vec2 c=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:-1.);
float size=max(thick,(.0035+.004*h(id+29.))/P.w);vec4 at=c.y>0.?P:Q;at.xy+=(vec2(-s.y,s.x)*c.x+s*c.y)*size*at.w;gl_Position=on>.01?at:vec4(2.,2.,2.,1.);st=c;
float cool=a;tone=mix(vec3(1.,.55,.16),vec3(1.,.13,.015),cool)*pow(1.-cool,1.3)*smoothstep(0.,.05,a)*(.6+.4*sin(time*23.+id))*min(1.,(.006/P.w)/size)*3.;
}`,mr="in vec2 st;in vec3 tone;out vec4 o;void main(){float d=length(st);o=vec4(tone*exp(-d*d*2.6)*smoothstep(1.,.7,d),0.);}",fr=`layout(location=0) in vec4 a0;layout(location=3) in vec4 i0;layout(location=4) in vec4 i1;uniform mat4 viewProjection;
void main(){float c=cos(i1.x),s=sin(i1.x);vec3 p=a0.xyz;p.xz=vec2(p.x*c-p.z*s,p.x*s+p.z*c);gl_Position=viewProjection*vec4(i0.xyz+p*i0.w,1.);}`;function Eo(o,s,t,v,e){let{gl:a}=o,d={stuff:o.program(nr(t),sr(v)),cast:o.program(fr,"void main(){}"),smoke:o.program(cr,ir),spark:o.program(lr,mr)},u=go(o,e),h=e?512:1024,x=o.texture(a.TEXTURE_2D,a.DEPTH_COMPONENT24,h,h);a.texParameteri(a.TEXTURE_2D,a.TEXTURE_COMPARE_MODE,a.COMPARE_REF_TO_TEXTURE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_COMPARE_FUNC,a.LEQUAL);let w=o.frame([],x),i=new Float32Array(16),c=new Float32Array(28),m=[0,-99,0,0],b=[],z=[],M="";return{programs:[...Object.values(d),...u.programs],spots:b,values:{hearth:m,hearthMap:x,hearthView:i,seats:c},*build(){for(let[P,E]of[[rr,5],[()=>_o(0),1],[()=>_o(1),1],[ar,1]]){let{v:g,ix:T}=P();z.push(s(new Float32Array(g),[4,4,4],new Uint32Array(T),E)),yield}},set(P,E,g){let p=[P(0,0),E>0].join();if(p!==M){M=p,b.length=0;let Q=[[],[],[],[]];xt.forEach(([W,se],le)=>{let me=P(0+W,-4.97+se),n=Math.atan2(W,9.2+se);b.push([0+W,me,-4.97+se,n]),Q[0].push(0+W,me-.02,-4.97+se,1,-n,[.45,.02,.25,.66,.85][le],0,0),c.set([0+W,-4.97+se+.08,2.6,.62],4*le)}),mt.forEach(([W,se],le)=>{let me=P(0+W,-4.97+se);Q[1+le].push(0+W,me,-4.97+se,1,le*2,.31+.4*le,0,0),c.set([0+W,-4.97+se,14,.6],4*(5+le))});let re=P(0+Fe[0],-4.97+Fe[1]);Q[3].push(0+Fe[0],re,-4.97+Fe[1],1,0,.95,0,0),m[0]=0+Fe[0],m[1]=re+.62,m[2]=-4.97+Fe[1],z.forEach((W,se)=>W.fill(new Float32Array(Q[se])))}let f=.84+.09*J(g*7.3+2*J(g*2.9))+.06*J(g*13.1+1.7*J(g*5.3))+.05*J(g*3.1);m[3]=E*f*2.8;let r=g*6.1,l=m[0]+.045*J(r)+.03*J(r*2.3),y=m[1]+.05*J(r*1.4+1),A=m[2]+.04*he(r*1.2),q=1/Math.tan(1.27),L=.25,B=14,Y=[-q,0,0,0,0,q,0,0,0,0,(B+L)/(B-L),1,q*l,-q*y,0,0];Y[14]=-A*(B+L)/(B-L)-2*B*L/(B-L),Y[15]=-A,i.set(Y)},cast(P,E=9){d.cast.use({viewProjection:P}),z.slice(0,E).forEach(g=>{a.bindVertexArray(g.vao),a.drawElementsInstanced(a.TRIANGLES,g.count,g.type,0,g.n)})},shade(P){a.bindFramebuffer(a.FRAMEBUFFER,w),a.viewport(0,0,h,h),a.enable(a.DEPTH_TEST),a.depthFunc(a.LEQUAL),a.depthMask(!0),a.clear(a.DEPTH_BUFFER_BIT),!(m[3]<.01)&&(a.enable(a.POLYGON_OFFSET_FILL),a.polygonOffset(1.5,3),P(i),this.cast(i,3),a.disable(a.POLYGON_OFFSET_FILL))},draw(P){d.stuff.use({...P,...this.values,blaze:m[3]/2.6});for(let E of z)a.bindVertexArray(E.vao),a.drawElementsInstanced(a.TRIANGLES,E.count,E.type,0,E.n)},burn(P,E,g){m[3]<.01?u.out():g&&u.run(P,m[3]/2.6,E)},flames(P,E){if(m[3]<.01)return;a.bindVertexArray(o.empty),a.enable(a.BLEND),a.blendFuncSeparate(a.ONE,a.ONE_MINUS_SRC_ALPHA,a.ZERO,a.ONE),a.depthMask(!1);let g={...P,...this.values,blaze:m[3]/2.6};d.smoke.use(g),a.drawArrays(a.TRIANGLES,0,6),u.draw(g),d.spark.use({...g,thick:1.1/E}),a.drawArraysInstanced(a.TRIANGLES,0,6,e?70:150),a.depthMask(!0),a.disable(a.BLEND)}}}var Mo=6.4,ct=26,pr=-2,{sin:st,cos:bt,PI:Rt,hypot:kt,atan2:To}=Math,ur=o=>o+`
out vec4 o;uniform float size;
float dents(vec2 p,int m,float keep){p*=float(m);ivec2 c=ivec2(floor(p));vec2 q=fract(p);float s=0.;
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 t=ivec2(x,y);float k=h1(c+t+ivec2(17,3),m);if(k>keep)continue;
vec2 r=vec2(t)+.15+.7*vec2(h1(c+t,m),h1(c+t+ivec2(71,13),m))-q;float a=h1(c+t+ivec2(29,51),m)*6.283;r=vec2(r.x*cos(a)-r.y*sin(a),(r.x*sin(a)+r.y*cos(a))*(1.25+.9*h1(c+t+ivec2(5,37),m)));
float d=length(r)/(.34+.26*h1(c+t+ivec2(43,7),m)),age=.35+.65*k/keep;s+=age*(-pow(max(0.,1.-d*d*.82),1.5)+.42*exp(-pow((d-1.12)/.24,2.)));}
return s;}
float sand(vec2 p){
vec2 w=p+vec2(value(p,7),value(p+.37,7))*.045;
float h=.040*(value(w,3)-.5)+.032*(value(w,6)-.5)+.020*(value(w+.2,13)-.5);
h+=.019*dents(w,13,.72)+.012*dents(w+.41,21,.70)+.0062*dents(w+.13,43,.62);
h+=.0075*(value(w,37)-.5)+.0042*(value(p,83)-.5)+.0022*(value(p,167)-.5);
return h+.010*abs(value(w+.7,9)-.5);
}
void main(){vec2 p=gl_FragCoord.xy/size;float e=1./size,h=sand(p),b=0.;
vec2 g=vec2(sand(p+vec2(e,0.))-sand(p-vec2(e,0.)),sand(p+vec2(0.,e))-sand(p-vec2(0.,e)))*.5/(e*${Mo.toFixed(1)});
for(int i=0;i<8;i++){float a=float(i)*.7854;b+=sand(p+vec2(cos(a),sin(a))*.018);}
o=vec4(.5+g*.5,.5+h*5.,clamp(.5+(h-b/8.)*28.,0.,1.));}`,vr="layout(location=0) in vec4 a0;layout(location=1) in vec4 a1;out vec2 q;flat out vec4 k;void main(){q=a0.zw;k=a1;gl_Position=vec4(a0.xy,0.,1.);}",dr=`
in vec2 q;flat in vec4 k;out vec4 o;
float blob(vec2 p,vec2 c,vec2 r){return length((p-c)/r);}
float join_(float a,float b,float s){float h=clamp(.5+.5*(b-a)/s,0.,1.);return mix(b,a,h)-s*h*(1.-h);}
void main(){
float d,h=0.,calm=0.,fresh=0.;vec2 p=q*1.45;
if(k.x<.5){
d=join_(blob(p,vec2(-.02,-.66),vec2(.27,.31)),blob(p,vec2(.13,-.08),vec2(.20,.52)),.35);d=join_(d,blob(p,vec2(.02,.36),vec2(.38,.29)),.35);
float t=min(blob(p,vec2(-.25,.86),vec2(.135,.17)),min(blob(p,vec2(-.02,.91),vec2(.095,.12)),min(blob(p,vec2(.14,.85),vec2(.085,.11)),min(blob(p,vec2(.27,.75),vec2(.08,.10)),blob(p,vec2(.37,.62),vec2(.075,.09))))));
h=-smoothstep(1.12,.70,d)*(.80+.35*smoothstep(.1,.6,p.y)+.25*smoothstep(-.3,-.8,p.y))-.75*smoothstep(1.15,.55,t);
h+=.42*exp(-pow((min(d,t)-1.32)/.20,2.))*(1.+.8*smoothstep(-.2,-1.1,p.y));
}else if(k.x<1.5){
d=join_(blob(p,vec2(0.,-.34),vec2(.46,.36)),blob(p,vec2(0.,-.06),vec2(.26,.26)),.3);float t=9.,c=9.;
for(int i=0;i<4;i++){float a=(float(i)-1.5)*.52;vec2 e=vec2(sin(a)*.70,.60*cos(a)+.02);t=min(t,blob(p,e,vec2(.17,.23)));c=min(c,blob(p,e*1.36+vec2(0.,.05),vec2(.045,.09)));}
h=-smoothstep(1.12,.62,d)-.85*smoothstep(1.12,.55,t)-.5*smoothstep(1.2,.4,c)+.40*exp(-pow((min(d,t)-1.30)/.22,2.));
}else if(k.x<2.5){d=length(q);h=exp(-d*d*5.5)-.35*exp(-d*d*2.2)*step(k.y,0.)-.30*exp(-pow((d-.62)/.16,2.));calm=1.3*exp(-d*d*6.);}
else if(k.x<3.5){d=length(q)*${1.7.toFixed(1)};h=exp(-pow((d-.86)/.13,2.))*(.75+.35*sin(atan(q.y,q.x)*5.+k.z*9.))-.45*smoothstep(.85,.5,d);calm=smoothstep(1.05,.75,d);fresh=.6*smoothstep(1.3,.8,d);}
else{float y=abs(q.y),x=q.x+.06*sin(q.y*5.+k.z*20.);h=(-exp(-x*x*40.)+.45*exp(-pow((abs(x)-.30)/.12,2.)))*smoothstep(1.,.7,y);}
float edge=smoothstep(1.,.86,max(abs(q.x),abs(q.y)));fresh+=smoothstep(.15,.8,-h);
o=vec4(h*k.y,calm,fresh,0.)*edge;
}`,xr=`
out vec4 o;uniform sampler2D a;uniform float size;
void main(){ivec2 c=ivec2(gl_FragCoord.xy);vec4 m=texelFetch(a,c,0);float e=size/${ct.toFixed(1)}*.5;
#define A(x,y) texelFetch(a,clamp(c+ivec2(x,y),ivec2(0),ivec2(int(size)-1)),0).r
vec2 g=vec2(A(1,0)-A(-1,0),A(0,1)-A(0,-1))*e;o=vec4(.5+g*.42,.5+m.r*6.,.5+.5*clamp(m.g,0.,1.)-.5*clamp(m.b,0.,1.));}`;function hr(){let o=[],s=Ee(77),t=(i,c,m,b,z,M,P=b)=>{let E=bt(m),g=st(m),T=(f,r)=>2*(i+f*P*E+r*b*g)/ct,I=(f,r)=>2*(c-pr-r*b*E+f*P*g)/ct,p=s();for(let[f,r]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])o.push(T(f,r),I(f,r),f,r,z,M,p,b)},v=(i,c,m,b,z,M,P,E=0)=>{let g=c[0]-i[0],T=c[1]-i[1],I=kt(g,T),p=Math.floor(I/b);for(let f=1;f<p;f++){let r=(f+.3*(s()-.5))/p,l=E*st(r*Rt),y=i[0]+g*r-T/I*l,A=i[1]+T*r+g/I*l,q=E*Rt*bt(r*Rt)/I,L=To(g-T*q,-(T+g*q))+(s()-.5)*.24,B=f%2?1:-1;if(xt.some(re=>kt(re[0]-y,re[1]-A)<.72)||mt.some(re=>kt(re[0]-y,re[1]-A)<.38)||kt(Fe[0]-y,Fe[1]-A)<1.05)continue;let Y=y+bt(L)*B*z,Q=A+st(L)*B*z;t(Y,Q,L+B*.1,M,m,P*(.75+.5*s()),M*(m?.95:.62)*(m?1:B))}},e=-11.5,[a,d,u,h,x]=xt,w=[Fe[0],Fe[1]];v([.35,-.6],[2.6,e],0,.62,.1,.2,.03,.9),v([1.5,e],[.1,-.7],0,.64,.1,.2,.028,-.7),v([-.1,-.7],[w[0]+.5,w[1]+1],0,.5,.09,.2,.03,.15),v([.5,8.5],[.55,.8],0,.62,.1,.2,.027,-.5),v([d[0]+.6,d[1]-.8],[-3.4,e],1,.52,.15,.155,.031,-.8),v([-5.2,e],[h[0]-.7,h[1]-.9],1,.5,.13,.125,.026,.6),v([-4.8,8.5],[d[0]-.5,d[1]+.9],1,.54,.15,.155,.029,.7),v([u[0]-.5,u[1]-.9],[4.4,e],1,.44,.11,.115,.026,.9),v([6.2,e],[x[0]+.6,x[1]-.8],1,.56,.17,.17,.033,-.5),v([5.6,8.5],[x[0]+.8,x[1]+.9],1,.56,.17,.17,.031,.8),v([u[0]-.7,u[1]-.8],[w[0]+1.3,w[1]+.4],1,.42,.11,.115,.026,-.3),v([d[0]+.7,d[1]-.7],[w[0]-.9,w[1]+1.1],1,.46,.15,.155,.03,.2);for(let i=0;i<22;i++){let c=i/21,m=3+(mt[1][0]+.2-3)*c+.35*st(c*7),b=e+(mt[1][1]-.35-e)*c;for(let z of[-1,1])t(m+z*.07,b,Rt+.3*st(c*7)+z*.5,.055,1,.014)}for(let i=0;i<9;i++){let c=(s()-.5)*24,m=6-s()*14,b=s()*6.28,z=5+6*s();v([c,m],[c+z*bt(b),m+z*st(b)],s()<.5?0:1,.55+.15*s(),.12,.15+.04*s(),.013+.007*s(),(s()-.5)*2)}for(let[i,c]of xt){let m=-To(i,9.2+c),b=bt(m),z=st(m),M=(g,T)=>[i+g*b-T*z,c+g*z+T*b];for(let[g,T]of[[-.565,.62],[.565,.62],[-.515,-.3],[.515,-.3]]){let[I,p]=M(g,T);t(I,p,0,.26,2,.03)}for(let g of[-.565,.565]){let[T,I]=M(g,1.35);t(T,I,m,.72,4,.016,.12)}let[P,E]=M(0,-.92);t(P,E,m,.42,2,-.03)}for(let[i,c]of mt)t(i,c,0,.52,2,.034);return t(Fe[0],Fe[1],0,1.55,3,.055),o}var Gt=`
uniform sampler2D duneMap,plotMap;uniform vec4 plot;uniform float patchy;
vec2 PL;
void plotAt(vec2 st){vec2 w=toSea(st)-plot.xy;PL=w/${ct.toFixed(1)}+.5;}
bool onPlot(float in_){vec2 e=abs(PL-.5)*${ct.toFixed(1)};return plot.z>.5&&e.x<12.2-in_&&e.y<10.7-in_;}
float plotShare(){vec2 e=abs(PL-.5)*${ct.toFixed(1)};return plot.z*smoothstep(12.2,11.2,e.x)*smoothstep(10.7,9.7,e.y);}
vec2 DA,DB;float DF;
float calmOf(float a){return clamp(a*2.-1.,0.,1.);}
float whereAt(vec2 st,sampler2D lace){return textureLod(lace,st*.0113,2.).z+textureLod(lace,st*.0291+.3,2.).w;}
void duneFrom(float where){float i=where*11.,f=fract(i);i=floor(i);DA=sin(vec2(3.1,7.7)*i)*.5;DB=sin(vec2(3.1,7.7)*(i+1.))*.5;DF=smoothstep(.2,.8,f);}
const mat2 DT=mat2(.788,.616,-.616,.788);
float duneHeight(vec2 st,float lod){vec2 p=st/${Mo.toFixed(1)};return (mix(textureLod(duneMap,p+DA,lod).b,textureLod(duneMap,p+DB,lod).b,DF)-.5)*.2;}
float highAt(vec2 st,float lod){
vec2 w=(toSea(st)-plot.xy)/${ct.toFixed(1)}+.5;vec4 m=plot.z>.5?textureLod(plotMap,w,max(0.,lod-1.)):vec4(.5,.5,.5,0.);float s=plotShare();
return duneHeight(st,lod)*.85*(1.-s*calmOf(m.a))+(m.b-.5)/6.*s;}
`;function Ro(o,s,t,v){let{gl:e}=o,a=v?512:1024,d=v?1024:2048,u={dune:o.program(He,ur(t)),mark:o.program(vr,dr),plot:o.program(He,xr)},h=o.texture(e.TEXTURE_2D,e.RGBA8,a,a,0,{wrap:e.REPEAT,mips:!0,aniso:8}),x=o.texture(e.TEXTURE_2D,e.RGBA8,d,d,0,{mips:!0,aniso:8});return{programs:Object.values(u),values:{duneMap:h,plotMap:x},*build(){for(;!Object.values(u).every(b=>b.done());)yield;e.disable(e.BLEND),e.disable(e.DEPTH_TEST),o.pass(u.dune,o.frame([[h]]),a,a,{size:a}),o.mips(h),yield;let w=hr(),i=s(new Float32Array(w),[4,4],Uint32Array.from({length:w.length/8},(b,z)=>z),1),c=o.texture(e.TEXTURE_2D,e.RGBA16F,d,d),m=o.frame([[c]]);yield,e.bindFramebuffer(e.FRAMEBUFFER,m),e.viewport(0,0,d,d),e.clearColor(0,0,0,0),e.disable(e.BLEND),e.disable(e.DEPTH_TEST),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),u.mark.use(),e.bindVertexArray(i.vao),e.drawElements(e.TRIANGLES,i.count,i.type,0),e.disable(e.BLEND),e.bindVertexArray(null),o.pass(u.plot,o.frame([[x]]),d,d,{a:c,size:d}),o.mips(x),o.drop(m),o.free(c)},ground(){let w=v?.2:.095,i=Math.round(24.6/w),c=Math.round(21.6/w),m=new Float32Array((i+1)*(c+1)*2),b=new Uint32Array(i*c*6),z=0,M=0;for(let E=0;E<=c;E++)for(let g=0;g<=i;g++)if(m[z++]=-12.3+g*w,m[z++]=-10.8+E*w,g<i&&E<c){let T=E*(i+1)+g,I=T+i+1;b.set([T,I,T+1,T+1,I,I+1],M),M+=6}let P=s(m,[2],b,1);return P.n=1,P}}}var br=62,jt=`
uniform sampler2D landMap;uniform vec4 place;uniform float rise,surge;
vec2 toLand(vec2 p){p-=place.xy;return vec2(p.x*place.z+p.y*place.w,p.y*place.z-p.x*place.w);}
vec2 toSea(vec2 q){return place.xy+vec2(q.x*place.z-q.y*place.w,q.x*place.w+q.y*place.z);}
`,Fo=`
vec4 wild(sampler2D m,vec2 p,float k,float where,vec2 dx,vec2 dy){
float i=where*13.,f=fract(i);i=floor(i);vec2 a=sin(vec2(3.1,7.7)*i)*.5,b=sin(vec2(3.1,7.7)*(i+1.))*.5;
vec4 x=textureGrad(m,p*k+a,dx*k,dy*k),y=textureGrad(m,p*k+b,dx*k,dy*k);return mix(x,y,smoothstep(.25,.75,f-.12*dot(x-y,vec4(1.))));
}
`,Pt=`
uniform sampler2DArray swash;
float lagAt(vec2 l){return 2.6*sin(l.x*.041+1.4*sin(l.y*.033))+1.2*sin(l.x*.093+2.1+.7*sin(l.y*.06))+.34*sin(l.x*.29+l.y*.17)+.13*sin(l.x*.83-l.y*.4);}
float tongue(vec2 l){return (1.+.17*sin(l.x*.19+1.1*sin(l.x*.07)+l.y*.05)+.09*sin(l.x*.47+l.y*.3+.8)+.035*sin(l.x*1.21+l.y))*(.55+.45*surge);}
float beach(float s){return s<0.?-3.*(1.-exp(s/39.)):.0769*s+.0016*s*s*exp(-s/9.);}
void lap(vec2 l,float s,float lod,out vec4 a,out vec4 b){
float k=s>0.?tongue(l):1.;vec2 u=vec2((s/k+${58}.)/${72}.,(time-lagAt(l))/${64}.);
a=textureLod(swash,vec3(u,0.),lod);b=textureLod(swash,vec3(u,1.),lod);
}
float levelOf(vec4 a,vec4 b,float s){return mix(b.a*surge*1.3,beach(s)+a.r,smoothstep(-5.,-1.3,s));}
float shoreAt(vec2 l){return textureLod(landMap,l/${de}.+.5,0.).a+rise*8.;}
float calmAt(float s){return mix(.06,1.,smoothstep(1.,24.,-s));}
`,yr={v:jt+"uniform sampler2D laceMap;uniform float time,strip;"+Pt,s:`
 if(strip>.5){rest=toSea(grid);step_=.5;r=length(rest-centre);}`,a:` vec2 ll=toLand(rest);float s=-1e3,level=0.;
if(max(abs(ll.x),abs(ll.y))<310.){s=shoreAt(ll);if(s>-58.&&s<17.){vec4 a_,b_;d*=calmAt(s);lap(ll,s,max(0.,log2(step_*8.)-.1),a_,b_);level=levelOf(a_,b_,s)*smoothstep(-58.,-47.,s)+a_.g*.30*(textureLod(laceMap,ll*.19+vec2(0.,time*.05),1.).w-.42);if(a_.r<.0025&&s>-1.2&&strip<.5)level-=.03;d.y+=level;}}`,b:jt+"uniform float strip,strips;uniform sampler2D ribMap;"+Pt+`
uniform mat4 viewProjection;
float off=1e3,reefy=1.,hidden=0.,fine=0.;vec2 ll,inw=vec2(0.);vec4 A=vec4(0.),B=vec4(0.);
float floorAt(vec2 p){vec2 l=toLand(p);if(max(abs(l.x),abs(l.y))>310.)return depth;vec4 m=textureLod(landMap,l/${de}.+.5,0.);float s=m.a+rise*8.;return mix(mix(-beach(s),-m.r-rise,smoothstep(-30.,-48.,s)),depth,smoothstep(58.,126.,-m.a));}
vec2 GX,GY;
`+Fo+`vec4 T_(vec2 p,float k){return textureGrad(laceMap,p*k,GX*k,GY*k);}
float churn(vec2 p){vec4 a=T_(p,.17),b=T_(p+a.zw*.26,.47);return .50*(1.-a.x)*(.55+.9*a.w)+.34*(1.-b.x)*(.5+b.y)+.16*T_(p+b.zw*.06,1.6).y;}
float netOf(vec2 p,float C,out vec4 n2,out vec4 n3){
vec4 n0=T_(p,.043),n1=wild(laceMap,p,.19,n0.z+.5*n0.w,GX,GY);n2=wild(laceMap,p+n1.zw*.127,.71,n1.w+n0.w,GX,GY);n3=T_(p+n2.zw*.026,2.3);
float net=.52*n1.x+.50*n2.x+.30*n3.x+.24*(n2.y-.5)+.30*(n1.z-.5)+.16*(n3.y-.5),gone=1.-smoothstep(0.,1.12,C);
return smoothstep(gone*.98-.03,gone*.98+.24,net+.10)*smoothstep(.06,.26,C);
}
`,j:` ll=toLand(rest);GX=dFdx(ll);GY=dFdy(ll);
if(max(abs(ll.x),abs(ll.y))<310.){
off=-shoreAt(ll);reefy=smoothstep(26.,70.,off);
if(strip>.5?off>29.5:strips>.5&&off<26.6&&ll.y>-44.)discard;
if(off<58.){float w=length(fwidth(rest));lap(ll,-off,clamp(log2(w*8.),0.,4.),A,B);if(A.r<.0032&&off<1.2)discard;fine=1.-smoothstep(.015,.10,w);}
}`,c:` if(off<58.){
float s=-off,e=max(.14,px*.8),calm=calmAt(s),y0=levelOf(A,B,s);vec4 a_,b_;
vec2 px_=ll+vec2(e,0.),pz_=ll+vec2(0.,e),sl,up_=vec2(shoreAt(ll+vec2(2.5,0.))-shoreAt(ll-vec2(2.5,0.)),shoreAt(ll+vec2(0.,2.5))-shoreAt(ll-vec2(0.,2.5)))*.2;
inw=normalize(up_+1e-5);float sx=s+up_.x*e,sz=s+up_.y*e,L=clamp(log2(e*8.),0.,4.);
lap(px_,sx,L,a_,b_);sl.x=levelOf(a_,b_,sx)-y0;lap(pz_,sz,L,a_,b_);sl.y=levelOf(a_,b_,sz)-y0;sl=clamp(sl/e,-1.1,1.1)*smoothstep(58.,47.,off);
vec2 q=ll+inw*A.a;vec4 r1=texture(laceMap,q*.33+time*.01),r2=texture(laceMap,q*1.3-time*.013);
sl+=((r1.zw-.5)*.11+(r2.wz-.5)*.12*fine)*(.25+min(1.2,abs(B.b)))*smoothstep(12.,3.,off)+((r2.zw-.5)*.9+(r1.wz-.5)*.6)*A.g;
sl=vec2(sl.x*place.z-sl.y*place.w,sl.x*place.w+sl.y*place.z);
S=S*mix(calm,1.,.45)+sl;D*=calm;broad=broad*calm+sl;
}`,d:`
if(nv<.62&&dot(normalize(R.xz+1e-5),place.xy-world.xz)>-12.){
float far_=max(8.,length(place.xy-world.xz)-76.);vec4 m=vec4(0.);
for(int i=0;i<6;i++){
vec3 r=normalize(R+vec3(0.,(float(i)-1.6)*(.6*sg+.004+.016*smoothstep(60.,20.,off)),0.));if(r.y<0.)continue;
vec4 c=viewProjection*vec4(world+r*far_/max(.2,length(r.xz)),1.);vec2 u=c.xy/c.w*.5+.5;
if(c.w>0.&&u.y<1.&&u.y>0.){vec4 k=textureLod(sceneMap,vec2(clamp(u.x,.002,.998),u.y),0.);
for(int j=1;j<6&&k.a<900.;j++)k=textureLod(sceneMap,vec2(clamp(u.x+((j&1)==1?.05:-.05)*float(j),.002,.998),u.y),0.);
if(k.a>900.)m+=vec4(k.rgb,(1000.-k.a)*.02);}
}
m*=(1.-.7*under)*smoothstep(.62,.48,nv)/6.;mirror=mirror*(1.-clamp(m.a,0.,1.))+m.rgb;hidden=m.a;
}`,i:"g*=1.-clamp(hidden*1.2,0.,1.);",e:`
if(off<150.){
vec2 l=toLand(bed);vec4 a=texture(laceMap,l*.021),b=texture(laceMap,bed*.6),c=texture(laceMap,l*2.1);
float k=(1.-reefy)+.35*reefy*smoothstep(.62,.45,a.z);vec3 sand=mix(SAND(.25+.5*b.z+.3*(c.w-.5)),mix(vec3(.93,.785,.52),vec3(.83,.775,.64),smoothstep(3.,15.,off))*(.86+.22*b.z+.10*a.w),smoothstep(0.,8.,off));
if(off<30.){
sand*=mix(vec3(.62,.58,.52),vec3(1.),smoothstep(-1.,5.,off));
vec4 n2,n3;
if(A.b>.05)sand*=1.-.32*netOf(ll+inw*A.a-vec2(lamp.x*place.z+lamp.z*place.w,lamp.z*place.z-lamp.x*place.w)*d/max(.35,lamp.y),A.b,n2,n3)*smoothstep(.03,.10,d);
vec2 far_=abs(bed-WIN.xy)/WIN.z;if(max(far_.x,far_.y)>.36){vec4 g1_=texture(laceMap,l*.17+vec2(time*.017,time*.011)),g2_=texture(laceMap,l*.23-vec2(time*.013,-time*.015)+g1_.zw*.05);
sand*=1.+(1.1*smoothstep(.35,1.25,g1_.x*g2_.x*2.4+.3*g2_.x)-.12)*sparkle*sunUp*smoothstep(.04,.35,d)*smoothstep(3.,1.2,d)*smoothstep(.36,.5,max(far_.x,far_.y));}
}
if(off<46.){
#define ALONG(q) atan(q.x,q.y+70.)*125.
vec2 rest_=vec2(ALONG(ll),off),dx_=dFdx(rest_),dy_=dFdy(rest_),rc=vec2(ALONG(l),-shoreAt(l));
vec4 h1=T_(l,.031),h2=T_(l+27.,.011);rc.y+=(h1.z-.5)*1.5+(h2.w-.5)*2.;rc.x+=(h1.w-.5)*1.2;
vec4 rb=mix(textureGrad(ribMap,rc*vec2(.17,.21),dx_*.19,dy_*.19),textureGrad(ribMap,rc*vec2(.27,.34)+.37,dx_*.3,dy_*.3),smoothstep(.40,.60,h1.w*.6+h2.z*.4+.12*smoothstep(12.,2.,rc.y)));
vec2 sunny_=normalize(vec2(lamp.x*place.z+lamp.z*place.w,lamp.z*place.z-lamp.x*place.w)+1e-4);
float turn_=sunny_.y<0.?-1.:1.,relief_=dot(rb.gb*2.-1.,vec2(dot(sunny_,vec2(-inw.y,inw.x)),turn_*max(turn_*dot(sunny_,-inw),.72))),combed=smoothstep(.1,1.4,rc.y)*smoothstep(44.,27.,off)*mix(.48,.96,smoothstep(.34,.56,h2.w+.3*(h1.z-.5)));
sand*=1.+combed*mix(.8,1.,smoothstep(4.,15.,dist))*(1.+.75*smoothstep(.9,2.6,d))*(clamp(-relief_*.80/max(.55,lamp.y*1.2),-.50,.55)+(rb.r-.33)*.46-(1.-rb.a)*.44+.05);
}
sand*=mix(vec3(1.),vec3(.56,1.06,1.03),smoothstep(.10,1.15,d));
ground=mix(ground,sand,k)*mix(.45,1.,strip>.5?open:1.)*(1.+1.9*smoothstep(.45,.08,sunUp)*(1.-reefy));
}`,f:"if(off<58.)f*=calmAt(-off);",g:` if(off<30.){
float stony=smoothstep(.30,.92,-texture(landMap,ll/${de}.+.5).b),C=min(1.,A.b+stony*(.16+.42*min(1.,abs(B.b))+.35*A.g)*smoothstep(26.,16.,off)),Hs=A.r,v=B.b;vec4 n2,n3;vec2 q=ll+inw*A.a;
float lace=netOf(q,C,n2,n3);lace*=mix(mix(.30,1.,smoothstep(.30,.72,.55*n3.x+.45*n2.x+.15*(n3.y-.5))),1.,smoothstep(.55,1.,C));float clump=.42*n2.y+.34*n3.y+.24*texture(laceMap,q*6.7).y;
float big=texture(laceMap,q*.083+.3).z,mat=smoothstep(.66,1.10,C*1.02+1.2*(clump-.5)+1.2*(big-.5));
float lumps=.5,l0=.5,l1=.5;if(A.g>.012){
float t0=fract(time*.55),t1=fract(time*.55+.5),turn_=abs(t0*2.-1.);vec2 sunward=vec2(lamp.x*place.z+lamp.z*place.w,lamp.z*place.z-lamp.x*place.w)*.10;
l0=mix(churn(q-inw*t0*1.5),churn(q-inw*t1*1.5+3.7),turn_);l1=mix(churn(q-inw*t0*1.5+sunward),churn(q-inw*t1*1.5+3.7+sunward),turn_);lumps=l0;}
float edge=smoothstep(.12,.46,A.g*1.30+(lumps-.5)*.75+(n3.y-.5)*.25)*smoothstep(.02,.16,A.g);
float rim=smoothstep(.034,.008,Hs+.012*(n3.y-.5))*smoothstep(-.35,.25,v)*smoothstep(1.5,-.5,off)*smoothstep(.12,.42,C+.5*(n2.x-.2));
float here=max(max(lace*(.55+.40*C),mat*.93),max(edge*.97,rim*.85));
float blur=smoothstep(.05,.45,px);here=mix(here,clamp(C*.78+A.g*.6,0.,1.),blur*.85);
foam=max(foam,here*(.93+.12*n3.y));
col=mix(col,min(col,vec3(1.2)),clamp(here*1.7,0.,1.));
relief=mix(relief,mix((.66+.46*clamp((clump-.5)*2.7+.5,0.,1.))*(.80+.42*big),clamp((.46+.92*l0)*(1.+4.2*(l0-l1)*(1.-blur)),.30,1.25),edge)*(1.+.9*fine*(texture(laceMap,q*2.3+lamp.xz*.022).y-n3.y)+.6*(texture(laceMap,q*.71+n2.xy*.0+lamp.xz*.03).y-texture(laceMap,q*.71).y)),step(.01,here));
}`},wr=`if(glow>.001){
float quick=off<58.?smoothstep(.03,.55,A.g)*1.7+min(1.,A.b)*.35+smoothstep(.35,1.6,abs(B.b))*.25*smoothstep(9.,2.,off):0.;
float stir=clamp(work.z*1.6+loc.w*1.4,0.,1.8)+foam*.30+smoothstep(.05,.30,length(loc.yz))*.9+smoothstep(.12,.40,length(S))*.07+quick;
vec2 at_=ll+inw*A.a,g=at_*11.,i=floor(g);float k=hash(i),flare=pow(max(0.,sin(time*(1.1+1.9*hash(i+3.))+k*40.)),6.),w=max(.10+.08*k,px*11.);vec2 o_=g-i-.5-.6*(vec2(hash(i+7.),hash(i+13.))-.5);float speck=exp(-dot(o_,o_)/(w*w))*min(1.,.05/(w*w));
vec4 b1=texture(laceMap,at_*vec2(.31,.55)),b2=texture(laceMap,at_*1.7+b1.zw*.2);float patchy=.12+2.3*b1.y*b1.w+.75*b2.x*b2.y;col+=mix(vec3(.004,.10,.34),vec3(.015,.36,.62),clamp(stir*patchy,0.,1.))*glow*stir*patchy*.34+vec3(.05,.55,.80)*glow*speck*flare*(.10+1.6*min(1.2,stir))*step(.45,k)*1.5;
}`,Ht=`
#define SAND(t) mix(vec3(.63,.47,.245),vec3(.935,.775,.485),clamp(t,0.,1.))
`,yt=`
layout(location=0) in vec4 a0;layout(location=1) in vec4 a1;layout(location=2) in vec4 a2;layout(location=3) in vec4 i0;layout(location=4) in vec4 i1;
uniform mat4 viewProjection;uniform vec3 eye,lamp,lampColor,lampRaw,zenith;uniform float time,haze,gust,shaded,flash;uniform sampler2D shadeMap,probe;uniform vec2 breeze;
out vec3 wp,nn,air,sun,up,low;out vec4 tv;out vec2 st;out float fog;flat out float seed;
void lightUp(){
vec3 v=wp-eye;float d=length(v),az=atan(v.x,-v.z)*.15915494+.5;fog=1.-exp(-d*(.00006+haze));air=textureLod(probe,vec2(az,.16667),0.).rgb+flash*vec3(.05,.06,.085);
sun=mix(lampColor,lampRaw*(.45*smoothstep(.0,.3,length(lampColor)/max(.001,length(lampRaw)))+.55*textureLod(shadeMap,wp.xz/32000.+.5,0.).r),shaded*smoothstep(35.,170.,d))*.318*smoothstep(-.02,.03,lamp.y);
up=textureLod(probe,vec2(.5,.83333),0.).rgb+lampColor*max(0.,lamp.y)*.012+flash*vec3(.10,.12,.16);low=textureLod(probe,vec2(az+.5,.5),0.).rgb;
}
void finish(vec3 l,vec3 n){
wp=vec3(toSea(l.xz),l.y+rise).xzy;nn=vec3(n.x*place.z-n.z*place.w,n.y,n.x*place.w+n.z*place.z);
gl_Position=viewProjection*vec4(wp,1.);lightUp();
}
vec2 spin(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
`,zr=`
out vec4 o;void main(){
float a=(gl_FragCoord.x/16.-.5)*6.2831853;vec3 d=vec3(sin(a),0.,-cos(a)),c;
if(gl_FragCoord.y<1.)c=domeSoft(normalize(d+vec3(0.,.012,0.)),.035).rgb;
else if(gl_FragCoord.y<2.){c=domeAt(normalize(d+vec3(0.,.35,0.)),7.).rgb;c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),.25);}
else{c=domeAt(vec3(0.,1.,0.),7.5).rgb*1.75;c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),.30);}
o=vec4(c,1.);
}`,Yt=`
float h1(ivec2 c,int m){c=(c%m+m)%m;uint n=uint(c.x)*1597334677u^uint(c.y)*3812015801u^uint(m)*977u;n=(n^(n>>15u))*2246822519u;n^=n>>13u;n*=3266489917u;return float((n^(n>>16u))&65535u)/65535.;}
float value(vec2 p,int m){p*=float(m);ivec2 c=ivec2(floor(p));vec2 u=fract(p);u=u*u*u*(u*(u*6.-15.)+10.);return mix(mix(h1(c,m),h1(c+ivec2(1,0),m),u.x),mix(h1(c+ivec2(0,1),m),h1(c+ivec2(1,1),m),u.x),u.y);}
float pits(vec2 p,int m){p*=float(m);ivec2 c=ivec2(floor(p));vec2 q=fract(p);float d=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 t=ivec2(x,y);vec2 r=vec2(t)+vec2(h1(c+t,m),h1(c+t+ivec2(71,13),m))-q;d=min(d,length(r)/(.35+.65*h1(c+t+ivec2(5,37),m)));}return smoothstep(.0,.75,d);}
`,gr=`
out vec4 o;
`+Yt+`float skin(vec2 p){
vec2 w=p+vec2(value(p,5),value(p+.4,5))*.06;
return .40*value(w,4)+.24*value(w,9)+.15*value(w,19)+.10*value(p,41)+.06*value(p,87)+.035*value(p,173)-.16*(1.-pits(w,13))*value(p+.2,3)-.07*(1.-pits(p,37));
}
void main(){
vec2 p=gl_FragCoord.xy/512.;float e=1./512.,h=skin(p);vec2 g=vec2(skin(p+vec2(e,0.))-skin(p-vec2(e,0.)),skin(p+vec2(0.,e))-skin(p-vec2(0.,e)))*.5/e;
o=vec4(.5+g*.045,clamp(h*1.25+.10,0.,1.),.45*value(p,211)+.35*value(p,120)+.2*h1(ivec2(gl_FragCoord.xy),512));
}`,_r=`
out vec4 o;uniform float kind;
`+Yt+`
float grain(vec2 p,int a,int b){vec2 q=p*vec2(a,b);ivec2 c=ivec2(floor(q)),m=ivec2(a,b);vec2 u=fract(q);u=u*u*(3.-2.*u);
#define G(i,j) h1(ivec2((c.x+i)%m.x,(c.y+j)%m.y),4096)
return mix(mix(G(0,0),G(1,0),u.x),mix(G(0,1),G(1,1),u.x),u.y);}
vec2 bark(vec2 p){
if(kind<.5){
float y=p.y*8.+.42*(grain(p,3,8)-.5)+.22*(grain(p,9,16)-.5)+.10*sin(p.x*6.2832),k=fract(y),n=floor(y);
float wear=smoothstep(.25,.65,grain(p+.37,4,8)),lip=smoothstep(.0,.13,k)*(1.-.62*smoothstep(.12,1.,k)),scar=smoothstep(.11,.03,abs(k-.05))*(.4+.6*wear);
float split=abs(grain(p+vec2(.05*(grain(p,6,24)-.5),0.),17,5)-.5)*2.,gash=smoothstep(.16,.02,split)*smoothstep(.40,.62,grain(p+.71,7,13));
float fibre=.6*grain(p,64,9)+.4*grain(p,128,21);
return vec2(.16+.56*lip*(.55+.45*wear)+.20*(fibre-.5)+.12*grain(p,13,24)-.22*scar-.42*gash,.50+.45*(grain(p+.2,5,9)-.5)+.30*(fibre-.5)+.22*lip-.35*scar-.40*gash);
}
vec2 q=p+vec2(.085*(grain(p,5,4)-.5)+.035*(grain(p,11,9)-.5),0.);
float a=abs(grain(q,11,3)-.5)*2.,b=abs(grain(q+.31,17,5)-.5)*2.,ridge=smoothstep(.03,.42,min(a,b*1.25)),across=smoothstep(.10,.02,abs(grain(p+vec2(0.,.03*grain(p,20,8)),6,22)-.5))*ridge;
float fibre=.6*grain(p,70,11)+.4*grain(p,140,30);
return vec2(.12+.68*ridge*(.72+.28*grain(p,9,12))-.20*across+.14*(fibre-.5),.30+.40*ridge+.30*(fibre-.5)-.22*across+.25*(grain(p+.6,4,5)-.5));
}
void main(){
vec2 p=gl_FragCoord.xy/512.,e=vec2(1./512.,0.),h=bark(p);
o=vec4(.5+vec2(bark(p+e).x-bark(p-e).x,bark(p+e.yx).x-bark(p-e.yx).x)*256.*.020,h);
}`,Ar=yt+Gt+`uniform sampler2D laceMap;
void main(){
vec2 l=a0.xy;if(patchy>.5)l=toLand(plot.xy+a0.xy);
vec4 m=textureLod(landMap,l/${de}.+.5,0.);st=l;tv=vec4(0.);seed=0.;float y=m.r;
if(patchy>.5){plotAt(l);duneFrom(whereAt(l,laceMap));y+=highAt(l,3.5)*plotShare()*smoothstep(6.,9.5,m.a+rise*8.)*(1.-m.b);}
finish(vec3(l.x,y,l.y),vec3(0.,1.,0.));
}`,Er=yt+`
uniform float lay;uniform vec2 core;
void main(){
int k=gl_VertexID&3;float v=float(k>>1),u=float(k&1),leafy=step(a1.w,-.5);
vec3 a=a0.xyz,b=a1.xyz;float s=i0.w;
a.xz=spin(a.xz,i1.x);b.xz=spin(b.xz,i1.x);
vec2 wind=vec2(breeze.x*place.z+breeze.y*place.w,breeze.y*place.z-breeze.x*place.w);
float ph=time*(.9+.5*i1.y)+i0.x*.11+i0.z*.07,full=core.x+core.y*.8;
#define SWAY(c) wind*gust*max(0.,c.y)*max(0.,c.y)/(full*full)*core.y*.11*(1.+.8*sin(ph)+.35*sin(ph*2.7+c.x))*(1.-lay)
a.xz+=SWAY(a);b.xz+=SWAY(b);
b.y+=leafy*a0.w*gust*sin(time*(2.7+2.*a2.y)+a2.z*31.)*mix(.11,.05,lay);
vec3 lift=vec3(i1.z,0.,i1.w)*(1.-lay);float ya=a.y,yb=b.y;
a=i0.xyz+s*(a+lift*a.y);b=i0.xyz+s*(b+lift*b.y);
if(lay>.5){a.y=textureLod(landMap,a.xz/${de}.+.5,0.).r+.03+ya*s;b.y=textureLod(landMap,b.xz/${de}.+.5,0.).r+.03+yb*s;}
vec3 p=mix(a,b,v),e=vec3(toLand(eye.xz),eye.y-rise).xzy,t=b-a,w=cross(p-e,t);w/=max(1e-4,length(w));
if(lay>.5){vec3 g=normalize(vec3(t.z,0.,-t.x)+1e-5);w=normalize(w*.55+g*(dot(g,w)<0.?-1.:1.));}
float wide=leafy>.5?a0.w:mix(a0.w,a1.w,v)*2.;
p+=w*(u-.5)*wide*s;
vec3 mid=vec3(i0.x,i0.y+core.x*s,i0.z),o=(p-mid)/(core.y*s);
vec3 face=normalize(cross(t,w));if(dot(face,e-p)<0.)face=-face;
vec3 n=leafy>.5?normalize(normalize(o*vec3(1.,1.25,1.)+vec3(0.,.25,0.))+face*.28+vec3(a2.y-.5,a2.z-.5,a2.y-a2.z)*.55):normalize(face+w*(u-.5)*1.7);
st=vec2(u,1.-v);tv=vec4(leafy>.5?a2.w:-1.,a2.x,smoothstep(.15,1.05,length(o))*.75+.25*smoothstep(-.9,.6,o.y),i1.y);seed=a2.y;
finish(p,n);
}`,Tr=yt+`
void main(){
float H=i0.w,s=i1.z,L=length(i1.xy);vec3 p,n=a1.xyz;
vec2 wind=vec2(breeze.x*place.z+breeze.y*place.w,breeze.y*place.z-breeze.x*place.w)*gust;
float ph=time*1.05+i1.w*40.+i0.x*.1,bend=.5+.5*sin(ph)+.25*sin(ph*2.3);
vec2 lean=i1.xy+wind*.030*bend*step(1.,H);
#define STEM(t) vec3(lean.x*H*pow(t,1.75),H*(t-.16*L*L*t*t),lean.y*H*pow(t,1.75))
if(a0.w<-.5){vec3 c=a0.xyz;c.xz=spin(c.xz,i1.w*61.);n.xz=spin(n.xz,i1.w*61.);c.y-=dot(c.xz,lean)*.55;p=c*s;}
else if(a0.w<.5){
float t=a0.y;p=STEM(t);float around_=atan(a0.z,a0.x),r=(mix(.160,.092,smoothstep(0.,.85,t))+.16*exp(-t*H*2.9)*(1.+.22*sin(around_*5.+i1.w*30.))+.035*smoothstep(.95,1.,t))*(.85+.3*fract(i1.w*13.7))*mix(.42,1.,smoothstep(1.,6.,H));
p.xz+=a0.xz*r*(1.+.030*sin(t*H*25.76));p.xz+=vec2(sin(t*4.4+i1.w*9.),cos(t*3.7+i1.w*5.))*.10*t*(1.-t)*4.;n=normalize(vec3(a0.x,-.2*dot(lean,a0.xz),a0.z));
}else{
vec3 c=a0.xyz;c.xz=spin(c.xz,i1.w*61.);n.xz=spin(n.xz,i1.w*61.);
float o=length(c.xz);vec2 out_=c.xz/max(.01,o);
if(a0.w<1.5){
float f=a2.z,g=dot(out_,wind);
c.y+=o*o*.016*gust*sin(time*(1.7+f)+f*40.)+o*.05*gust*sin(time*3.1+f*17.+o*2.)*(a2.x-.5);
c.xz+=wind*o*.075*(.75+.4*sin(ph+f*9.));c.y-=o*.035*max(0.,-g);
}
c.y-=dot(c.xz,lean)*.55;p=STEM(1.)+c*s;
}
st=a2.xy;tv=vec4(a0.w,a1.w,a2.w,i1.w);seed=a2.z;
finish(i0.xyz+p,n);
}`,Mr=yt+`
void main(){
vec3 p=a0.xyz,n=a1.xyz;p.y*=i1.z;n.y/=i1.z;
float t=i1.y,c=cos(t),s=sin(t);p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);
p.xz=spin(p.xz,i1.x);n.xz=spin(n.xz,i1.x);
st=vec2(0.);tv=vec4(i0.w,i1.w,a0.w,a1.w);seed=i1.w;finish(i0.xyz+p*i0.w*.5,normalize(n));
}`,wt=`
in vec3 wp,nn,air,sun,up,low;in vec4 tv;in vec2 st;in float fog;flat in float seed;out vec4 o;
uniform vec3 eye,lamp;uniform float time,wet,snowed;uniform sampler2D laceMap;
uniform sampler2DShadow landShadow;uniform mat4 landLight;uniform float landLit;
`+Ao+`float openAt(vec3 p,float soft){
vec2 l=toLand(p.xz);vec3 s=(landLight*vec4(l.x,p.y-rise,l.y,1.)).xyz*.5+.5;
if(max(abs(s.x-.5),abs(s.y-.5))>.499||s.z>1.)return 1.;
float t=0.;
for(int i=0;i<TAPS;i++){float r=sqrt((float(i)+.5)/float(TAPS)),b=float(i)*2.39996;t+=texture(landShadow,vec3(s.xy+vec2(cos(b),sin(b))*r*soft,s.z-.0012));}
return mix(1.,t/float(TAPS),landLit)*groupOpen(p);
}
vec3 around(vec3 N,vec3 ground){return mix(ground,mix(low,up,smoothstep(-.1,.9,N.y)),smoothstep(-.8,.35,N.y));}
void done(vec3 c,float a){o=vec4(min(mix(c,air,fog),vec3(60.)),a);}
`,Wt=`
vec3 dent(vec3 N,float H){
vec3 x=dFdx(wp),y=dFdy(wp),a=cross(y,N),b=cross(N,x);float d=dot(x,a);
vec3 g=sign(d)*(dFdx(H)*a+dFdy(H)*b),M=normalize(abs(d)*N-g);return all(lessThan(abs(M),vec3(2.)))?M:N;
}
`,Po=Wt+`
uniform sampler2D skinMap;
vec4 skinAt(vec3 p,vec3 w,float k,out vec3 g){
vec4 x=texture(skinMap,p.zy*k+.13),y=texture(skinMap,p.xz*k+.41),z=texture(skinMap,p.xy*k+.77);
g=w.x*vec3(0.,x.g-.5,x.r-.5)+w.y*vec3(y.r-.5,0.,y.g-.5)+w.z*vec3(z.r-.5,z.g-.5,0.);return x*w.x+y*w.y+z*w.z;
}
float cave=1.,rib=0.;
vec3 stoneAt(vec3 p,inout vec3 N,float h,out float gloss){
vec3 w=abs(N);w=w*w*w;w/=w.x+w.y+w.z;
vec3 gA,gB;vec4 sA=skinAt(p,w,.115,gA),sB=skinAt(p.zxy+7.3,w.zxy,.47,gB);gB=gB.yzx;
vec4 a=texture(laceMap,p.zy*.047)*w.x+texture(laceMap,p.xz*.047)*w.y+texture(laceMap,p.xy*.047)*w.z,e=texture(laceMap,p.zy*.21+a.zw*.3)*w.x+texture(laceMap,p.xz*.21+a.zw*.3)*w.y+texture(laceMap,p.xy*.21+a.zw*.3)*w.z;
float side=1.-w.y,b=sA.b,f=sB.b,hollow=1.-cave;
vec3 c=mix(vec3(.60,.475,.39),vec3(.74,.645,.555),smoothstep(.30,.62,a.z+.25*(e.z-.5)));
c=mix(c,vec3(.74,.52,.37),smoothstep(.46,.70,a.w+.3*(e.w-.5))*.65);
c=mix(c,vec3(.87,.81,.735),(.55*smoothstep(.45,.95,w.y)+.75*rib*rib)*(.55+.6*e.z));
c*=.82+.22*b+.14*f+(sB.a-.5)*.40;
float close=smoothstep(14.,5.,distance(eye,wp));if(close>0.){vec3 gC;vec4 sC=skinAt(p.yzx+3.1,w.yzx,2.3,gC);c*=1.+close*((sC.b-.5)*.24+(sC.a-.5)*.62);gB+=gC.zxy*.8*close;}
float hang=dot(p.xz,vec2(.23,.19))+a.z*.30,streak=smoothstep(.50,.68,.60*texture(laceMap,vec2(hang,p.y*.010)).z+.40*texture(laceMap,vec2(hang*3.1,p.y*.022)).w+.12*(e.z-.5))*side;
c=mix(c,vec3(.135,.112,.095),clamp(streak*.55+smoothstep(.22,.85,hollow)*(.40+.35*e.w),0.,.68));
c*=mix(vec3(1.),vec3(.84,.70,.59),smoothstep(.05,.5,hollow)*.7);
float dry=smoothstep(1.2,2.4,h)*smoothstep(.75,.25,side);
c=mix(c,vec3(.60,.60,.47),smoothstep(.60,.68,a.w*.5+e.x*.35+f*.15)*dry*.55);c=mix(c,vec3(.74,.40,.10),smoothstep(.66,.72,e.w*.6+e.x*.3+f*.12)*dry*.55);
c=mix(c,vec3(.80,.75,.68),smoothstep(.34,.0,abs(h-1.02-.35*(e.z-.5)))*.38);
float tide=smoothstep(.66,.34,h+.45*(e.z-.5)+.16*(f-.5));
c=mix(c,mix(vec3(.050,.046,.030),vec3(.100,.108,.042),smoothstep(.4,.7,f))*(.6+.8*f),tide*.84);gloss=max(tide*.8,wet*.7);
vec3 g=gA*.40+gB*.30*(1.-.6*w.y);N=normalize(N-(g-N*dot(g,N)));
return c;
}`,Rr=wt+Fo+Po+Pt+Ht+`
uniform sampler2D nearMap;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec3 bits(vec2 l,float size,float share,float r){
vec2 c=floor(l/size);float h=h1(c);if(h>share)return vec3(0.);
vec2 o=vec2(h1(c+7.1),h1(c+3.7)),q=(l/size-c-.25-.5*o);float t=h1(c+1.3)*6.283;q=vec2(q.x*cos(t)-q.y*sin(t),(q.x*sin(t)+q.y*cos(t))*(1.1+1.3*o.x));
float d=length(q)/(r*(.6+.8*o.y));return vec3(smoothstep(1.,.8,d),h1(c+9.),1.08-.28*d*d);
}
`+Gt+`uniform float strips,glow;vec3 sunk=vec3(0.,1.,0.);
float clear_(vec2 st,vec3 l,float lod){vec2 d=vec2(l.x*place.z+l.z*place.w,l.z*place.z-l.x*place.w);float r=length(d);d/=r;float t=max(.05,l.y/r),h=highAt(st,lod),o=0.;for(int i=0;i<5;i++){float s=.022*exp2(float(i)*.95);o=max(o,(highAt(st+d*s,lod+.4*float(i))-h-t*s)/(.004+.05*s));}return 1.-clamp(o,0.,1.);}
vec4 T0(vec2 p,float k){return texture(laceMap,p*k);}
void main(){
plotAt(st);if(patchy<.5&&onPlot(.25))discard;
vec2 u=st/${de}.+.5,k=vec2(1./${de}.,0.);if(strips>.5&&texture(landMap,u).a<-3.)discard;vec4 m=max(texture(landMap,u),vec4(-1e4,0.,0.,-1e4)),by=texture(nearMap,u);
vec2 fall=vec2(texture(landMap,u-k).r-texture(landMap,u+k).r,texture(landMap,u-k.yx).r-texture(landMap,u+k.yx).r)*.5;
vec2 X_=dFdx(st),Y_=dFdy(st),st2=vec2(st.x*.788-st.y*.616,st.x*.616+st.y*.788);
vec4 a=.5*(texture(laceMap,st*.037)+texture(laceMap,st2*.0231+.3));a.zw=(a.zw-.5)*1.4+.5;
vec4 b=wild(laceMap,st+a.zw*.95,.21,a.w,X_,Y_),f=wild(laceMap,st2,1.7,b.z*.7+a.z,X_,Y_),t=wild(laceMap,st,7.3,b.w+a.w*.6,X_,Y_);
float h=m.r+rise,s=m.a+rise*8.,px=length(fwidth(st)),fine=1.-smoothstep(.012,.07,px),mid_=1.-smoothstep(.06,.35,px),reach=max(.3,tongue(st)),up_=s/reach;
vec4 A=vec4(0.),B=vec4(0.);if(s>-6.&&s<18.)lap(st,s,clamp(log2(px*8.),0.,4.),A,B);
float film=B.r*smoothstep(14.,12.,up_),damp=max(B.g*.92,smoothstep(8.6,6.2,up_+1.1*(b.z-.5)+.5*(f.w-.5))*.82);
float tone=.42+.26*b.z+.18*(f.w-.5)+.22*(a.z-.4)+.18*(t.w-.5)*fine;
vec3 sand=SAND(tone)*(.93+.14*t.y*fine+.07*(1.-fine)),bump=vec3(0.);
float dry=smoothstep(7.,10.5,up_);
float wind=dot(st,vec2(.86,.51))*34.+a.z*26.+b.z*9.,crest=sin(wind)+.35*sin(wind*2.+1.);
bump.xz+=vec2(.86,.51)*cos(wind)*.09*fine*dry*smoothstep(.40,.6,b.w+.3*a.z);sand*=1.+.03*crest*fine*dry;
bump.xz+=((b.zw-.5)*mix(.55,.35,dry)+(f.zw-.5)*mix(.42,.34,dry)*mid_+(t.zw-.5)*.30*fine)*mix(.18,1.,dry)*(1.-film*.9);
float firm=smoothstep(8.6,7.,up_)*smoothstep(.8,2.4,up_),halt_=up_*.62+1.1*(b.z-.5)+1.3*(a.w-.5)+.10*(f.w-.5),mark_=smoothstep(.16,.0,abs(fract(halt_)-.5))*smoothstep(.40,.58,b.w+.25*(f.w-.5));
float comb_=texture(laceMap,vec2(st.x*.55+b.z*.3,s*.045)).z-.5;
sand*=1.+firm*(.34*comb_+.22*(b.w-.5)+.20*(f.w-.5)*mid_-.10*mark_);bump.xz+=firm*(vec2(comb_,0.)*.25-fall*mark_*2.*mid_);
float line=up_-7.35-.55*(b.z-.5)-.5*(a.w-.5),old=up_-10.2-2.2*(a.z-.5);
vec4 w=wild(laceMap,st2+b.zw*.32,.62,a.z+.4*b.w,X_,Y_);
float weed=max(smoothstep(.42,.05,abs(line))*smoothstep(.45,.58,.42*f.w+.30*t.w+.28*b.w+.10*w.x),.7*smoothstep(.55,.1,abs(old))*smoothstep(.52,.64,.42*f.w+.30*t.w+.28*a.w+.08*w.x));
sand=mix(sand,mix(vec3(.055,.034,.014),vec3(.17,.10,.035),f.y),weed*(.88));bump.xz+=(f.zw-.5)*weed*.9;
float rich=.018+.10*smoothstep(1.3,.1,abs(line))+.04*smoothstep(1.6,.2,abs(old));
vec3 shell=vec3(0.);if(px<.045&&s<34.){vec3 p1=bits(st,.085,rich*2.2,.20),p2=bits(st+31.7,.31,rich*1.2,.15);shell=p2.x>p1.x?p2:p1;}float bit=shell.x*(1.-smoothstep(.012,.045,px))*step(-1.,s)*(1.-m.b);
sand=mix(sand,mix(vec3(.90,.84,.74),shell.y<.35?vec3(.80,.46,.34):shell.y<.55?vec3(.42,.32,.24):vec3(.93,.90,.84),.8)*shell.z,bit);
float litter=smoothstep(26.,36.,s+7.*(b.z-.5)+5.*(a.w-.5));
sand=mix(sand,mix(vec3(.20,.125,.055),vec3(.38,.27,.13),f.y)*(.6+.8*b.w),litter*.78);
vec3 green=mix(vec3(.030,.065,.014),vec3(.10,.17,.035),b.w*.7+f.y*.5);
float soft_=smoothstep(6.2,9.2,up_)*(1.-m.b)*(1.-.6*litter)*(1.-m.g),pit=.5,high=0.,trace=0.;duneFrom(whereAt(st,laceMap));
{vec2 p=st/6.4,X=X_/6.4,Y=Y_/6.4,p2=DT*st/10.9+.37;vec4 d1=mix(textureGrad(duneMap,p+DA,X,Y),textureGrad(duneMap,p+DB,X,Y),DF),d2=textureGrad(duneMap,p2,DT*X_/10.9,DT*Y_/10.9);
vec2 lean=(d1.rg-.5)*2.*.85+((d2.rg-.5)*2.*.50)*DT;pit=mix(.5,.65*d1.a+.35*d2.a,soft_);float share=0.,quiet=0.;
if(onPlot(0.)){share=plotShare();vec2 w=PL,Q=vec2(place.z,place.w);vec2 X2=vec2(X_.x*Q.x-X_.y*Q.y,X_.x*Q.y+X_.y*Q.x)/26.,Y2=vec2(Y_.x*Q.x-Y_.y*Q.y,Y_.x*Q.y+Y_.y*Q.x)/26.;vec4 q=textureGrad(plotMap,w,X2,Y2);quiet=calmOf(q.a)*share;trace=clamp(1.-q.a*2.,0.,1.)*share;
vec2 g=(q.rg-.5)/.42*share;g=vec2(g.x*Q.x+g.y*Q.y,g.y*Q.x-g.x*Q.y);float firm_=smoothstep(4.0,6.2,up_);lean=lean*(1.-quiet*.9)*soft_+g*firm_;pit=clamp(pit+(q.b-.5)*2.2*share*firm_,0.,1.);}
else lean*=soft_;
bump.xz-=lean*1.15;high=1.;}
sand*=vec3(1.05,.975,.80)*mix(1.,.76+.50*pit,.85);sand=mix(sand,sand*vec3(.86,.80,.70),trace*.30);
float spark=0.;if(px<.02&&up_>3.){vec2 g=st*310.;vec2 i0=floor(g);float g1=h1(i0),g2=h1(floor(g*.43+9.)),near_=1.-smoothstep(.002,.015,px);sand*=1.+(.42*(g1-.5)+.34*(g2-.5))*near_;
sand=mix(sand,vec3(.10,.075,.06),step(.972,g1)*.75*near_);sand=mix(sand,vec3(.95,.90,.82),step(g2,.030)*.6*near_);vec4 e=T0(st,2.9);bump.xz+=(e.zw-.5)*.55*soft_;
vec3 gn=normalize(vec3(h1(i0+3.)-.5,.55,h1(i0+11.)-.5));{vec2 q0=st*105.,i1=floor(q0),q1=q0-i1-.5-.5*(vec2(h1(i1+5.),h1(i1+9.))-.5);gn=normalize(vec3(h1(i1+3.)-.5,.62,h1(i1+11.)-.5));float w=max(.16,px*105.*.7);spark=step(.72,h1(i1+23.))*exp(-dot(q1,q1)/(w*w))*min(1.,.04/(w*w))*(1.-smoothstep(.004,.02,px))*(1.-damp);}bump+=vec3(0.);sunk=gn;}
vec3 c=mix(sand,green*(.25+1.2*f.w*b.z+.5*smoothstep(.4,.7,a.z)),m.b);
bump.xz+=(vec2(b.w,b.z)-.5+.6*(vec2(f.w,f.y)-.5))*1.5*max(m.b,litter*.4);
damp*=1.-m.b;c*=mix(vec3(1.),vec3(.475,.43,.365),damp*(1.-.7*bit));
float left_=A.b*(1.-smoothstep(.0,.004,A.r))*step(-2.,s);
vec3 n=vec3(fall.x,1.,fall.y)+bump*mix(1.,.10,film*damp);
vec3 N=normalize(vec3(n.x*place.z-n.z*place.w,n.y,n.x*place.w+n.z*place.z));
if(m.g>.01){vec3 G=N;float shine;vec3 r=stoneAt(vec3(st.x,m.r,st.y),G,h,shine);float q=smoothstep(.10,.45,m.g+.25*(b.w-.5));c=mix(c,r,q);N=normalize(mix(N,G,q));}
float selfs=1.,selff=1.,fade_=soft_*(1.-smoothstep(.02,.06,px));
if(fade_>.02){float lod=max(0.,log2(px*160.));if(landLit>.5)selfs=mix(1.,mix(.22,1.,clear_(st,lamp,lod)),fade_);vec3 hd=hearth.xyz-wp;if(hearth.w>.005&&dot(hd,hd)<200.)selff=mix(1.,mix(.25,1.,clear_(st,normalize(hd+vec3(0.,.25,0.)),lod)),fade_);}
float open=openAt(wp+N*.25,.0009)*selfs,tuck=1.-.62*by.r*by.r,shade=mix(1.,.62,m.b)*mix(1.,.70+.6*pit,.8)*under(wp)*tuck*(1.-.55*by.g*by.g)*(1.-.40*by.b);
vec3 V=normalize(eye-wp),l=sun*max(0.,dot(N,lamp))*open*mix(1.,tuck,.5)+around(N,sun*vec3(.13,.10,.06))*shade+fireOn(wp,normalize(vec3(N.x*.62,N.y,N.z*.62)))*selff*mix(.55,1.,under(wp));
c=mix(c*(1.-.3*wet),vec3(.86),snowed*smoothstep(.5,.8,N.y+.3*(b.w-.5))*.9);
if(left_>.02){vec4 e=texture(laceMap,st*2.3);c=mix(c,vec3(.86),smoothstep(1.05-left_,1.45-left_,e.x+.5*b.x+.4*e.y)*.8);}
vec3 r=c*l;
if(spark>0.){vec3 s_=normalize(vec3(sunk.x*place.z-sunk.z*place.w,sunk.y,sunk.x*place.w+sunk.z*place.z));r+=(sun*open*pow(max(0.,dot(s_,normalize(V+lamp))),160.)*14.+fireOn(wp,vec3(0.,1.,0.))*pow(max(0.,dot(s_,normalize(V+normalize(hearth.xyz-wp)))),160.)*16.)*spark;}
float gloss=max(damp*(.25+.75*film),wet*.35);
if(gloss>.02){
vec3 R=reflect(-V,N);R.y=abs(R.y);float F=.02+.98*pow(max(0.,1.-max(0.,dot(N,V))),5.);
vec2 go=vec2(R.x*place.z+R.z*place.w,R.z*place.z-R.x*place.w);float hide=0.;
for(int i=0;i<4;i++){float d=3.5*exp2(float(i));vec2 q=(st+go*d)/${de}.+.5;float top=texture(landMap,q).r+texture(nearMap,q).b*9.;hide=max(hide,smoothstep(-1.2,1.2,top-(m.r+R.y*d)));}
vec3 sky=domeSoft(normalize(R+vec3(0.,.03,0.)),.03+.25*(1.-film)).rgb;
vec3 back=mix(sky,up*vec3(.055,.075,.030)+sun*vec3(.020,.030,.010),hide);
r=mix(r,back,F*gloss*mix(.55,.95,film));
vec3 H=normalize(V+lamp);float nh=max(0.,dot(N,H));r+=sun*(pow(nh,mix(40.,700.,film))*mix(.10,3.,film))*gloss*open*F*8.*(1.-hide);
}
if(glow>.001&&s<9.&&damp>.1){vec2 g=st*13.,i=floor(g);float k=h1(i),w=max(.045+.08*h1(i+4.),px*13.);vec2 q=g-i-.5-.7*(vec2(h1(i+7.),h1(i+13.))-.5);r+=vec3(.03,.42,.66)*glow*exp(-dot(q,q)/(w*w))*min(1.,.03/(w*w))*step(.62,k)*smoothstep(.0,.03,film+.4*A.b)*pow(max(0.,sin(time*(1.+k*2.)+k*50.)),3.)*1.6;}
done(r,1.);
}`,kr=wt+Wt+`
uniform sampler2D woodMap;
uniform highp sampler2DArray leaves;uniform vec3 young,old;uniform float bloomy;
void main(){
vec3 V=normalize(eye-wp),N=normalize(nn);
if(tv.x<-.5){
float up_=dot(wp,vec3(.25,.95,.2));vec4 b=texture(laceMap,vec2(st.x*.2,up_*.11)),m=texture(woodMap,vec2(acos(clamp(1.-2.*st.x,-1.,1.))*.45+up_*.03,up_*.42));
vec3 c=mix(vec3(.105,.080,.058),vec3(.42,.36,.29),clamp(m.a+.5*(b.w-.5),0.,1.))*mix(.40,1.1,smoothstep(.1,.7,m.b));c=mix(c,vec3(.10,.13,.045),smoothstep(.5,.7,b.z)*.4);
N=dent(N,m.b*.045);
float open=openAt(wp+N*.3,.0009);done(c*(sun*max(0.,dot(N,lamp))*open+around(N,sun*.05)*mix(.35,1.,tv.z)+fireOn(wp,N)),1.);return;
}
vec4 t=texture(leaves,vec3(st,tv.x));
vec2 d=fwidth(st)*float(textureSize(leaves,0).x);float lod=max(0.,log2(max(d.x,d.y))),a=clamp((t.a-.42)/max(fwidth(t.a),.12)+.5,0.,1.);a=mix(a,min(1.,t.a*1.35),smoothstep(.8,2.6,lod));if(a<.08)discard;
float vary=clamp(tv.w*.75+seed*.35-.05,0.,1.);
vec3 c=mix(old,young,vary)*(.50+1.32*t.r)*tv.y;c*=mix(vec3(1.18,1.,.7),vec3(.82,1.,1.25),fract(tv.w*7.3));
if(bloomy>.5&&tv.w>.87)c=mix(c,mix(vec3(.60,.045,.010),vec3(.86,.17,.02),seed)*(.45+1.*t.r)*tv.y,smoothstep(.46,.70,t.r+.16*(seed-.5)));
c=mix(c,vec3(.23,.13,.035),smoothstep(.965,.99,fract(seed*13.7))*.55);
if(t.g>.3){vec3 bloom=tv.w<.42?vec3(.80,.10,.24):tv.w<.72?vec3(.92,.84,.70):vec3(.88,.32,.06);c=mix(c,bloom*(.5+.6*t.r),smoothstep(.3,.7,t.g));}
float open=openAt(wp+N*.55+lamp*.35,.0011),nl=dot(N,lamp),depth=tv.z;
c=mix(c*(1.-.2*wet),vec3(.82),snowed*smoothstep(.2,.7,N.y)*.85);
vec3 l=sun*(max(0.,nl*.82+.18)*mix(.10,1.,open))+around(N,sun*vec3(.06,.08,.035))*(.42+.58*depth)+fireOn(wp,N)*depth;
vec3 r=c*l*mix(.70,1.,depth)+c*up*vec3(.10,.17,.05)*(1.-depth);
float glow_=pow(max(0.,dot(-V,lamp)*.5+.5),2.5);r+=c*vec3(1.25,1.15,.35)*sun*glow_*.55*mix(.15,1.,open)*depth;
vec3 H=normalize(V+lamp);r+=sun*pow(max(0.,dot(N,H)),18.)*.05*open*(1.+3.*wet);
done(r,a);
}`,Fr=wt+Wt+`
uniform highp sampler2DArray leaves;uniform sampler2D barkMap,woodMap;
void main(){
vec3 V=normalize(eye-wp),N=normalize(nn);float a=1.,open=openAt(wp+N*.3+lamp*.2,.0009);vec3 c;
if(tv.x>.5&&tv.x<1.5||tv.x>2.5){
vec4 t=texture(leaves,vec3(st,6.));vec2 d=fwidth(st)*float(textureSize(leaves,0).x);float lod=max(0.,log2(max(d.x,d.y)));
a=clamp((t.a-.42)/max(fwidth(t.a),.12)+.5,0.,1.);a=mix(a,min(1.,t.a*1.75),smoothstep(.6,2.2,lod));if(a<.08)discard;
if(dot(N,V)<0.)N=-N;
float age=tv.y;c=mix(vec3(.17,.27,.045),vec3(.065,.135,.025),smoothstep(0.,.6,age));c=mix(c,vec3(.33,.235,.125),smoothstep(.86,.97,age));
c=mix(c,vec3(.34,.33,.10),smoothstep(.05,.0,abs(st.x-.5))*.6)*(.45+.75*t.r);
c=mix(c*(1.-.2*wet),vec3(.82),snowed*smoothstep(.3,.8,abs(N.y))*.8);
float nl=dot(N,lamp),through=max(0.,-nl)*.75+.22*pow(max(0.,dot(-V,lamp)),3.),in_=.40+.60*smoothstep(.1,.45,1.-st.y);
vec3 r=c*(sun*max(0.,nl)*mix(.15,1.,open)+around(vec3(N.x,abs(N.y),N.z),sun*.06)*in_+fireOn(wp,N))+c*vec3(1.35,1.2,.35)*sun*through*mix(.2,1.,open);
vec3 H=normalize(V+lamp);r+=sun*pow(max(0.,dot(N,H)),28.)*.10*open+low*.05*pow(1.-max(0.,dot(N,V)),4.);
done(r,a);return;
}
if(tv.x>1.5){float kind=fract(tv.w*7.+seed*.35);c=kind<.45?vec3(.15,.23,.035):kind<.75?vec3(.42,.30,.05):vec3(.20,.115,.05);c*=.8+.4*texture(laceMap,st*.8+seed).w;}
else{
float y=tv.z*st.y,wood=step(tv.x,-.5),dist=length(eye-wp);vec4 k=texture(laceMap,vec2(st.x*.5+tv.w,y*.31)),z=texture(laceMap,vec2(st.x*1.4,y*2.1)+tv.w);
vec2 q=vec2(st.x+tv.w*7.,(y*4.1+.7*(k.z-.5))/8.+tv.w*3.),qx=dFdx(vec2(st.x,y*.5125)),qy=dFdy(vec2(st.x,y*.5125));if(abs(qx.x)>.5||abs(qy.x)>.5){qx.x=0.;qy.x=0.;}
vec3 X=dFdx(wp),Y=dFdy(wp),T=normalize(cross(vec3(.02,1.,.01),N)),U=cross(N,T);if(dot(X,T)*qx.x+dot(Y,T)*qy.x<0.)T=-T;if(dot(X,U)*qx.y+dot(Y,U)*qy.y<0.)U=-U;
#define BARK(p) (wood>.5?textureGrad(woodMap,p,qx,qy):textureGrad(barkMap,p,qx,qy))
vec3 into=vec3(dot(V,T),dot(V,U),max(.22,dot(V,N)));vec2 dig=-into.xy/into.z*vec2(.075,.029)*(1.-smoothstep(16.,40.,dist));vec4 m=BARK(q);
if(dist<40.){float was=1.,now=1.;for(int i=0;i<7&&m.b<now;i++){was=now-m.b;now-=.143;m=BARK(q+dig*(1.-now));}float gap=max(0.,m.b-now);q+=dig*(1.-now-.143*gap/(gap+was+1e-4));m=BARK(q);}
vec3 at_=vec3(dot(lamp,T),dot(lamp,U),max(.15,dot(lamp,N)));float roof=max(BARK(q+at_.xy/at_.z*vec2(.013,.005)).b-m.b-.05,BARK(q+at_.xy/at_.z*vec2(.030,.011)).b-m.b-.12);
open*=1.-.85*smoothstep(0.,.20,roof);
c=mix(vec3(.215,.165,.115),vec3(.72,.64,.51),clamp(m.a*1.10+.45*(k.w-.5),0.,1.))*mix(.42,1.,smoothstep(.06,.50,m.b));
c=mix(c,vec3(.61,.61,.52),smoothstep(.56,.68,z.z+.4*(k.z-.5))*smoothstep(.25,.5,m.b)*.35);c=mix(c,vec3(.15,.175,.07),smoothstep(.52,.70,k.z+.2*(z.w-.5))*.38);
if(wood>.5)c=mix(c,vec3(.70,.65,.56)*(.45+.75*m.b),.7);
else c*=mix(.62,1.,smoothstep(.0,.5,y))*mix(1.,.62,smoothstep(.93,1.,st.y));
vec2 tilt=(m.rg-.5)*vec2(1.,.40)*mix(2.3,1.2,wood);N=normalize(N-T*tilt.x-U*tilt.y);
}
done(c*(sun*max(0.,dot(N,lamp))*open+around(N,sun*.10)+fireOn(wp,N)),1.);
}`,Pr=wt+Po+Pt+Ht+`
void main(){
vec3 N=normalize(nn),V=normalize(eye-wp);float gloss,h=wp.y;vec2 l=toLand(wp.xz);
vec4 m=texture(landMap,l/${de}.+.5),A=vec4(0.),B=vec4(0.);float s=m.a+rise*8.,above=wp.y-rise-m.r,level=-9.;
if(s>-57.&&s<17.){lap(l,s,0.,A,B);level=levelOf(A,B,s);}
cave=tv.z;rib=tv.w;vec3 c=stoneAt(vec3(l.x,wp.y-rise,l.y)+seed*31.,N,h,gloss)*(.90+.20*seed)*mix(vec3(.95,.99,1.03),vec3(1.08,.98,.90),fract(seed*7.7));
vec4 t=texture(laceMap,l*.9+wp.y*.7);
float splashed=smoothstep(.34,.06,wp.y-max(level,.02)-.22*t.z)*step(-8.,level);c*=1.-.42*splashed*(1.-gloss);gloss=max(gloss,splashed*.9);
c=mix(c,SAND(.35+.4*t.z),smoothstep(.16,.02,above-.12*(t.w-.4))*.8*step(-1.,s));
float open=openAt(wp+nn*.30,.0008),foot=mix(.40,1.,smoothstep(-.05,.9,above))*mix(.62,1.,smoothstep(-.9,.35,nn.y))*mix(.42,1.,cave);open*=mix(.7,1.,smoothstep(.1,.6,cave));
c=mix(c,vec3(.86),snowed*smoothstep(.45,.75,N.y)*.9);
vec3 r=c*(sun*max(0.,dot(N,lamp))*open+around(N,sun*vec3(.17,.13,.08))*foot+fireOn(wp,N));
float ring=smoothstep(.085,.0,abs(wp.y-level-.015)-.03*(t.y-.4))*smoothstep(.25,.6,t.x+t.y*.6+A.b)*step(.004,A.r);
r=mix(r,vec3(.80)*(sun*max(.15,lamp.y)*open+around(vec3(0.,1.,0.),vec3(0.))),ring*.85);
vec3 H=normalize(V+lamp);r+=(sun*pow(max(0.,dot(N,H)),90.)*1.4*open+low*.45*pow(max(0.,1.-max(0.,dot(N,V))),5.))*gloss*(1.-ring);
done(r,1.);
}`;function la(o,s,t){let v=R=>R.replace("vec3 ground=bedColor(bed,rocky);","vec3 ground=vec3(.8);rocky=0.;if(reefy>0.)ground=bedColor(bed,rocky);").replace(/for\(int i=0;i<2;i\+\+\)\{(vec2 q=world\.xz\+T\.xz\*slant\*d;)(d=max\(SHALLOW,BED\(q\)\+world\.y)([^;]*;)\}/,(X,D,k,S)=>"for(int i=0;i<2;i++){"+D+"if(reefy>0.){"+k+S+"}else "+k+");}").replace(/if\(glow>\.001\)\{[^]*?\n ?\}/,()=>wr),{gl:e}=o,a=R=>"#define TAPS "+R+`
`,d=s.lookup+jt,u=R=>R.replace(/@(\w)/g,(C,X)=>yr[X]??""),h={water:o.program(u(s.waterVS),v(u(s.waterFS)),`#define SHALLOW .004
#define REEF reefy
#define BED(q) floorAt(q)
`+Ht.trim()+`
`),ground:o.program(d+Ar,d+Rr,a(8)),leaf:o.program(d+Er,d+kr,a(3)),palm:o.program(d+Tr,d+Fr,a(4)),rock:o.program(d+Mr,d+Pr,a(6)),bark:o.program("void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}",_r),skin:o.program("void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}",gr),probe:o.program("void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}",s.lookup+zr),mark:o.program("void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,.99999,1.);}","out vec4 o;void main(){o=vec4(0.,0.,0.,950.);}")},x=t?1536:3072,w=o.texture(e.TEXTURE_2D,e.DEPTH_COMPONENT24,x,x);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_COMPARE_FUNC,e.LEQUAL);let i=o.texture(e.TEXTURE_2D,e.RGBA16F,16,3),c=o.frame([[i]]);e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,i.id),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT);let m=o.frame([],w),b=o.texture(e.TEXTURE_2D,e.RGBA16F,ne,ne),z=o.texture(e.TEXTURE_2D,e.RGBA8,xe,xe),M=t?128:256,P=o.texture(e.TEXTURE_2D,e.RGBA8,512,512,0,{wrap:e.REPEAT,mips:!0,aniso:8}),E=[0,1].map(()=>o.texture(e.TEXTURE_2D,e.RGBA8,512,512,0,{wrap:e.REPEAT,mips:!0,aniso:8})),g=o.texture(e.TEXTURE_2D,e.RGBA8,M,M,0,{wrap:e.REPEAT,mips:!0,aniso:8}),T=o.texture(e.TEXTURE_2D_ARRAY,e.RGBA16F,576,1024,2,{mips:!0});e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.REPEAT);let I=[];function p(R,C,X,D){let k=e.createVertexArray();I.push(k),e.bindVertexArray(k),o.buffer(e.ARRAY_BUFFER,R);let S=C.reduce((G,ee)=>G+ee)*4,F=0;C.forEach((G,ee)=>{e.enableVertexAttribArray(ee),e.vertexAttribPointer(ee,G,e.FLOAT,!1,S,F),F+=4*G});let O=o.buffer(e.ARRAY_BUFFER,new Float32Array(8*Math.max(1,D)));for(let G of[0,1])e.enableVertexAttribArray(3+G),e.vertexAttribPointer(3+G,4,e.FLOAT,!1,32,16*G),e.vertexAttribDivisor(3+G,1);X&&o.buffer(e.ELEMENT_ARRAY_BUFFER,X),e.bindVertexArray(null);let j={vao:k,count:X.length,type:X instanceof Uint16Array?e.UNSIGNED_SHORT:e.UNSIGNED_INT,n:0,fill(G){j.n=G.length/8,e.bindBuffer(e.ARRAY_BUFFER,O),e.bufferSubData(e.ARRAY_BUFFER,0,G)}};return j}let f=44;function r(){let R=new Map;return{add(C,X,...D){let k=Math.floor(C/f)*1e3+Math.floor(X/f),S=R.get(k);S||R.set(k,S=[]),S.push(...D)},done(){let C=0,X=[];for(let[k,S]of R){let F=(k%1e3+1500)%1e3-500,O=(k-F)/1e3;X.push({from:C,count:S.length,x:(O+.5)*f,z:(F+.5)*f,r:f*.72}),C+=S.length}let D=new Uint32Array(C);C=0;for(let k of R.values())D.set(k,C),C+=k.length;return{index:D,parts:X}}}}function l(R,C){let X=new Float32Array(R.count*48),D=new Uint32Array(R.count*6);for(let k=0;k<R.count;k++){let S=R.parts.subarray(12*k,12*k+12);for(let O=0;O<4;O++)X.set(S,48*k+12*O);let F=4*k;D.set([F,F+1,F+2,F+2,F+1,F+3],6*k)}return p(X,[4,4,4],D,C)}function y(R,C,X){let D=Ee(R),k=[],S=[],{cos:F,sin:O}=Math,j=(K,_,U,N,V,ce,te,oe)=>k.push(...K,_,...U,N,V,ce,te,oe);for(let K=0;K<=20;K++)for(let _=0;_<=9;_++){let U=_/9*6.28319,N=K<4?K*.018:.054+(K-3)/17*.946;if(j([F(U),N,O(U)],0,[F(U),0,O(U)],0,_/9,N,0,9),K<20&&_<9){let V=K*10+_;S.push(V,V+10,V+1,V+1,V+10,V+11)}}let G=30,ee=1-.045*X;for(let K=0;K<G;K++){let _=(K+.5)/G,U=K*2.39996+D()*.35,N=(3.2+1.6*Math.sin(3.1*Math.min(1,.25+_*.8)))*(.9+.2*D()),V=_>ee?-.75-.35*D():1.42-1.62*_+.22*(D()-.5),ce=_>ee?.55:.7+1.15*_+.35*D(),te=D(),oe=(D()-.5)*.7,ae=_>ee?.9+D()*.1:_*.7,H=.1*F(U),fe=.05,ie=.1*O(U),ue=k.length/12,ge=10;for(let Ie=0;Ie<=ge;Ie++){let Ge=Ie/ge,Ve=V-ce*Ge**1.35,St=F(Ve)*F(U),qo=O(Ve),Oo=F(Ve)*O(U);Ie&&(H+=St*N/ge,fe+=qo*N/ge,ie+=Oo*N/ge);let Nt=.72*N/4*(.5+.5*Math.min(1,Ge*4)),Uo=oe*Ge,Kt=-O(U),Jt=F(U),eo=-O(Ve)*F(U),to=F(Ve),oo=-O(Ve)*O(U);for(let _e of[-1,0,1]){let ro=_e*Nt*F(.42+.5*Ge),Lt=-Math.abs(_e)*Nt*O(.42+.5*Ge)+_e*Nt*Uo,Bo=[eo*.85+_e*Kt*.5,to*.85,oo*.85+_e*Jt*.5];j([H+Kt*ro+eo*Lt,fe+to*Lt,ie+Jt*ro+oo*Lt],1,Bo,ae,.5+.5*_e,1-Ge,te,N)}if(Ie<ge){let _e=ue+3*Ie;S.push(_e,_e+3,_e+1,_e+1,_e+3,_e+4,_e+1,_e+4,_e+2,_e+2,_e+4,_e+5)}}}for(let K=0;K<11;K++){let _=K*2.4+D(),U=.2+.1*D(),N=[U*F(_),-.12-.3*D(),U*O(_)],V=k.length/12,ce=D();for(let te=0;te<=4;te++)for(let oe=0;oe<=6;oe++){let ae=te/4*3.1416,H=oe/6*6.2832,fe=[O(ae)*F(H),F(ae),O(ae)*O(H)];if(j([N[0]+fe[0]*.125,N[1]+fe[1]*.155,N[2]+fe[2]*.125],2,fe,0,0,0,ce,0),te<4&&oe<6){let ie=V+te*7+oe;S.push(ie,ie+7,ie+1,ie+1,ie+7,ie+8)}}}return p(new Float32Array(k),[4,4,4],new Uint32Array(S),C)}function A(R,C){let X=Ee(9+R),D=[],k=[],{cos:S,sin:F}=Math,O=(j,G,ee,K,_,U,N,V)=>D.push(...j,G,...ee,K,_,U,N,V);if(R===0)for(let j=0;j<=12;j++){let G=j/12,ee=3.6*G,K=.05+.16*F(G*3.1)*(1-G)+.03*F(G*9),_=.5*G*G,U=.6*(.5+.5*Math.min(1,G*4));for(let N of[-1,0,1])O([ee-.25*N*U*G,K-Math.abs(N)*(K*.8+.03*F(G*17+N)),_+N*U],3,[0,.95,-.3*N],.97,.5+.5*N,1-G,X(),1);if(j<12){let N=3*j;k.push(N,N+3,N+1,N+1,N+3,N+4,N+1,N+4,N+2,N+2,N+4,N+5)}}else if(R===1)for(let[j,G,ee,K,_,U]of[[-1.6,0,1,.12,3.4,.13],[.3,.05,.6,.8,.9,.06],[-.7,0,.75,-.65,.6,.05]]){let N=D.length/12,V=Math.hypot(ee,K);for(let ce=0;ce<=10;ce++)for(let te=0;te<=8;te++){let oe=ce/10,ae=te/8*6.2832,H=U*(1.15-.55*oe)*(1+.12*F(oe*23+U*90))*(ce===0||ce===10?.35:1),fe=-K/V*S(ae),ie=ee/V*S(ae);if(O([j+ee/V*_*oe+fe*H+.1*F(oe*5)*-K,U*.75+F(ae)*H+.07*F(oe*4+U*40)*(U<.1?2.2*oe+1:1),G+K/V*_*oe+ie*H+.14*F(oe*5+1)*ee],-1,[fe,F(ae),ie],0,te/8,oe,0,_),ce<10&&te<8){let ue=N+ce*9+te;k.push(ue,ue+9,ue+1,ue+1,ue+9,ue+10)}}}else for(let[j,G]of[[0,0],[.42,.25],[-.9,.6]]){let ee=D.length/12,K=X();for(let _=0;_<=6;_++)for(let U=0;U<=9;U++){let N=_/6*3.1416,V=U/9*6.2832,ce=[F(N)*S(V),S(N),F(N)*F(V)];if(O([j+ce[0]*.15,.09+ce[1]*.12,G+ce[2]*.125],2,ce,0,U/9,_/6,K*2.8,0),_<6&&U<9){let te=ee+_*10+U;k.push(te,te+10,te+1,te+1,te+10,te+11)}}}return p(new Float32Array(D),[4,4,4],new Uint32Array(k),C)}function*q(R,C,X){let{data:D,index:k}=yield*wo(R,C);return p(D,[4,4],k,X)}let L=Eo(o,(R,C,X,D)=>p(R,C,X,D),d+yt,a(4)+d+wt,t),B=Ro(o,(R,C,X,D)=>p(R,C,X,D),Yt,t),Y=[...Object.values(h),...L.programs,...B.programs],Q,re=[],W,se,le,me,n=[],$=[],pe=[],ye=[],ze,Ae=[];function*Ze(){let R=yield*fo();W=R;{let _=[],U=(N,V)=>Math.round((N/de+.5)*V);for(let N=-160;N<=160;N++){let V=130;for(;V>-60&&R.map[4*(U(V,ne)*ne+U(N,ne))+3]<0;)V--;let ce=V;for(let te=0;te<60;te++)R.near[4*(U(V+te,xe)*xe+U(N,xe))]>9&&(ce=V+te);_.push(ce)}Ke=_.map((N,V)=>{let ce=0,te=0;for(let oe=-14;oe<=14;oe++){let ae=_[Math.min(320,Math.max(0,V+oe))],H=Math.exp(-oe*oe/60);ce+=H*ae,te+=H}return Math.max(ce/te,Math.max(..._.slice(Math.max(0,V-5),V+6))*.5+ce/te*.5)})}for(yield*L.build(),yield*B.build(),Q=B.ground(),yield,e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,b.id),e.texSubImage2D(e.TEXTURE_2D,0,0,0,ne,ne,e.RGBA,e.FLOAT,R.map),e.bindTexture(e.TEXTURE_2D,z.id),e.texSubImage2D(e.TEXTURE_2D,0,0,0,xe,xe,e.RGBA,e.UNSIGNED_BYTE,R.near),yield;!h.skin.done();)yield;for(o.pass(h.skin,o.frame([[P]]),512,512),o.mips(P),yield;!h.bark.done();)yield;for(let _ of[0,1])o.pass(h.bark,o.frame([[E[_]]]),512,512,{kind:_}),o.mips(E[_]),yield;{let _=yield*zo(M);e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,g.id),e.texSubImage2D(e.TEXTURE_2D,0,0,0,M,M,e.RGBA,e.UNSIGNED_BYTE,_),o.mips(g)}yield;let C=yield*so();Se=C.b;{let _=new Float32Array(1024*2),{a:U,b:N}=C;for(let V=0;V<1024;V++){let ce=0,te=0;for(let oe=0;oe<576;oe++){let ae=4*(V*576+oe);ce+=U[ae+1]*Math.min(1,U[ae])*(oe/576)**1.5,oe>576*.78&&(te+=Math.abs(N[ae+2])*Math.min(.05,U[ae])*(.3+U[ae+2]))}_[2*V]=ce,_[2*V+1]=te}for(let V of[0,1]){let ce=[..._].filter((ae,H)=>(H&1)===V).sort((ae,H)=>ae-H),te=ce[1024*.12|0],oe=ce[1024*.97|0];for(let ae=V;ae<2*1024;ae+=2)_[ae]=Re((_[ae]-te)/(oe-te),0,1.15)}gt=_}e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D_ARRAY,T.id),[C.a,C.b].forEach((_,U)=>e.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,U,576,1024,1,e.RGBA,e.FLOAT,_)),o.mips(T),yield;{let _=t?.8:.4,U=Math.round(358/_),N=Math.round(166/_),V=new Int32Array((U+1)*(N+1)).fill(-1),ce=[],te=r(),oe=(ie,ue)=>{let ge=-196+ie*_,Ie=122-ue*_;return R.map[4*(Re(Math.round((Ie/de+.5)*ne-.5),0,ne-1)*ne+Re(Math.round((ge/de+.5)*ne-.5),0,ne-1))+3]},ae=(ie,ue)=>{let ge=ue*(U+1)+ie;return V[ge]<0&&(V[ge]=ce.length/2,ce.push(-196+ie*_,122-ue*_)),V[ge]};for(let ie=0;ie<N;ie++){for(let ue=0;ue<U;ue++){let ge=oe(ue,ie);if(ge>-31&&ge<17&&122-ie*_>-45){let Ie=ae(ue,ie),Ge=ae(ue,ie+1),Ve=ae(ue+1,ie),St=ae(ue+1,ie+1);te.add(-196+ue*_,122-ie*_,Ie,Ge,Ve,Ve,Ge,St)}}ie%24===23&&(yield)}let{index:H,parts:fe}=te.done();me=p(new Float32Array(ce),[2],H,1),me.parts=fe,me.n=1}yield;let X=t?256:512;se=o.texture(e.TEXTURE_2D_ARRAY,e.RGBA8,X,X,It,{mips:!0,aniso:4}),yield;let D=[];for(let _ of ho(X))D.push(_),yield;e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D_ARRAY,se.id),D.forEach((_,U)=>e.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,U,X,X,1,e.RGBA,e.UNSIGNED_BYTE,_)),o.mips(se),yield;let k=t?2:1.25,S=Math.round(358/k),F=Math.round(214/k),O=new Float32Array((S+1)*(F+1)*2),j=r(),G=_=>R.at(O[2*_],O[2*_+1])<-1.1;for(let _=0,U=0;_<=F;_++)for(let N=0;N<=S;N++)O[U++]=-196+N*k,O[U++]=118-_*k;for(let _=0;_<F;_++)for(let U=0;U<S;U++){let N=_*(S+1)+U,V=N+S+1;O[2*N+1]>-64&&!(G(N)&&G(V)&&G(N+1)&&G(V+1))&&j.add(O[2*N],O[2*N+1],N,V,N+1,N+1,V,V+1)}{let{index:_,parts:U}=j.done();le=p(O,[2],_,1),le.parts=U,le.n=1}yield;for(let _=0;_<3;_++){let[U,N]=vo(_===2,[5,21,9][_]),V=R.trees[_].length/8;pe.push([l(U,V),l(N,V)]),yield}ye=[l(Ut(!1,3,26),R.bushes[0].length/8),l(Ut(!0,8,15),R.bushes[1].length/8),l(Bt(5,!0),R.bushes[2].length/8),l(Bt(2,!1),R.bushes[3].length/8)],ze=l(xo(4),R.grass.length/8),ye.forEach((_,U)=>_.fill(R.bushes[U])),ze.fill(R.grass),yield;let ee=R.palms.length/8;n=[y(3,ee,2),y(17,ee,1),y(41,ee,0)],yield,$=R.drift.map((_,U)=>{let N=A(U,_.length/8);return N.fill(_),N}),yield;for(let _=0;_<R.rocks.length;_++){Ae.push([]);for(let U of t?[4,3,2]:[5,4,2])Ae[_].push(yield*q(_,U,R.rocks[_].length/8)),yield}let K=[[],[],[]];for(let _=0;_<R.palms.length;_+=8)K[R.palms[_+3]<5?2:Math.floor(R.palms[_+7]*2.999)].push(...R.palms.subarray(_,_+8));re=K.map(_=>new Float32Array(_)),n.forEach((_,U)=>_.fill(re[U]))}let Be=Ze(),Ce=0,ft=1,zt=47,Ke,Je=!1,Se,gt,$t="",Dt="",Z=[0,0,1,0],et=new Float32Array(16),we={x:0,z:0,fx:0,fz:-1,half:9};function Qt(R,C,X,D=0){if(we.half>2)return!0;let k=R-we.x,S=C-we.z,F=Math.hypot(k,S);return F<X+4?!0:Math.abs(Math.atan2(k*we.fz-S*we.fx,k*we.fx+S*we.fz))<we.half+D+Math.asin(Math.min(1,X/F))}function Do(R){let C=[we.x/4,we.z/4,R/6,Math.atan2(we.fx,we.fz)*9,we.half*12].map(Math.round).join();if(C===Dt||!W)return;Dt=C;let X=(k,S)=>{let F=[];for(let O=0;O<k.length;O+=8)Qt(k[O],k[O+2],S*k[O+3],.13)&&F.push([Math.hypot(k[O]-we.x,k[O+2]-we.z),O]);return F.sort((O,j)=>O[0]-j[0])},D=(k,S)=>{let F=new Float32Array(S.length*8);return S.forEach(([,O],j)=>F.set(k.subarray(O,O+8),8*j)),F};W.trees.forEach((k,S)=>{let F=X(k,7),O=F.findIndex(([G])=>G>=R),j=O<0?F.length:O;pe[S][0].fill(D(k,F.slice(0,j))),pe[S][1].fill(D(k,F.slice(j)))}),W.bushes.forEach((k,S)=>ye[S].fill(D(k,X(k,2)))),ze.fill(D(W.grass,X(W.grass,1))),re.forEach((k,S)=>n[S].fill(D(k,X(k,1.3)))),W.rocks.forEach((k,S)=>{let F=X(k,.8),O=([j,G])=>k[G+3]/Math.max(1,j)*R;Ae[S].forEach((j,G)=>j.fill(D(k,F.filter(ee=>{let K=O(ee);return G===(K>52?0:K>13?1:2)}))))})}function ke(R,C=!1){if(!R.n)return;e.bindVertexArray(R.vao);let X=(S,F)=>{e.drawElementsInstanced(e.TRIANGLES,F,R.type,S*4,R.n),tt.calls++,tt.triangles+=F/3*R.n};if(!R.parts||C){X(0,R.count);return}let D=-1,k=0;for(let S of R.parts)Qt(S.x,S.z,S.r)&&(D>=0&&S.from!==k&&(X(D,k-D),D=-1),D<0&&(D=S.from),k=S.from+S.count);D>=0&&X(D,k-D)}let tt={calls:0,triangles:0};function Zt(R,C){let X={...R,...B.values,plot:[0,-6.97,+!!(R.seated&&!C),0],patchy:0,landMap:b,nearMap:z,swash:T,probe:i,skinMap:P,laceMap:s.lace(),place:C?[0,0,1,0]:Z,rise:C?0:R.rise};h.rock.use(X);for(let D of Ae)for(let k of D)ke(k);h.palm.use({...X,leaves:se,barkMap:E[0],woodMap:E[1]});for(let D of n)ke(D);for(let D of $)ke(D);h.leaf.use({...X,leaves:se,woodMap:E[1],lay:0,core:[.25,1],bloomy:0,young:[.125,.225,.04],old:[.035,.085,.018]}),ke(ye[0]),h.leaf.use({core:[.15,.75],young:[.26,.36,.09],old:[.12,.19,.045]}),ke(ze),h.leaf.use({core:[.2,1.25],young:[.15,.24,.055],old:[.045,.1,.026]}),ke(ye[1]),h.leaf.use({core:[.5,1.35],young:[.105,.225,.03],old:[.045,.125,.02]}),ke(ye[3]),h.leaf.use({lay:1,core:[.05,1.7],young:[.17,.29,.055],old:[.075,.155,.03]}),ke(ye[2]),h.leaf.use({lay:0}),pe.forEach(([D,k],S)=>{h.leaf.use({core:[[6.6,5.4],[6.3,5.4],[6.6,5.8]][S],young:[[.105,.205,.034],[.155,.235,.045],[.085,.165,.045]][S],old:[[.036,.092,.016],[.06,.12,.02],[.03,.078,.02]][S],bloomy:+(S===2)}),C||ke(D),ke(k)}),h.ground.use(X),ke(le,C),R.seated&&!C&&Q&&(h.ground.use({patchy:1}),ke(Q,!0))}function So(R,C){let X=Z[2],D=Z[3],k=[R[0]*X+R[2]*D,Math.max(.05,R[1]),R[2]*X-R[0]*D],S=Math.hypot(...k),F=k.map(H=>H/S),O=F.map(H=>H.toFixed(2)).join();if(O===$t)return;$t=O;let j=Math.hypot(F[0],F[2])||.001,G=F[1]>.999?[1,0,0]:[F[2]/j,0,-F[0]/j],ee=[F[1]*G[2]-F[2]*G[1],F[2]*G[0]-F[0]*G[2],F[0]*G[1]-F[1]*G[0]],K=158*Math.abs(G[0])+100*Math.abs(G[2])+12,_=Math.abs(ee[0])*158+Math.abs(ee[2])*100+Math.abs(ee[1])*30+14,U=230,N=[-6,20,10],V=(H,fe)=>[H[0]/fe,H[1]/fe,H[2]/fe,-(H[0]*N[0]+H[1]*N[1]+H[2]*N[2])/fe],ce=V(G,K),te=V(ee,_),oe=V(F.map(H=>-H),U);for(let H=0;H<4;H++)et[4*H]=ce[H],et[4*H+1]=te[H],et[4*H+2]=oe[H],et[4*H+3]=H===3?1:0;e.bindFramebuffer(e.FRAMEBUFFER,m),e.viewport(0,0,x,x),e.depthMask(!0),e.clear(e.DEPTH_BUFFER_BIT),e.enable(e.POLYGON_OFFSET_FILL),e.polygonOffset(1.5,3);let ae=W;pe.forEach(([H,fe],ie)=>{H.n=0,fe.fill(ae.trees[ie])}),ye.forEach((H,fe)=>H.fill(ae.bushes[fe])),ze.fill(ae.grass),re.forEach((H,fe)=>n[fe].fill(H)),Ae.forEach((H,fe)=>{H[0].n=H[2].n=0,H[1].fill(ae.rocks[fe])}),Zt({...C,...L.values,seated:0,hearth:[0,0,0,0],viewProjection:et,eye:F.map(H=>H*4e3),gust:0,time:0,haze:0,landShadow:No,landLit:0},!0),e.disable(e.POLYGON_OFFSET_FILL),Dt=""}let No=o.texture(e.TEXTURE_2D,e.DEPTH_COMPONENT24,1,1);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE);let Lo=()=>({landMap:b,place:Z,rise:Ce,probe:i,laceMap:s.lace()});return{water:h.water,count:tt,site:L,floor(R,C){let X=R-Z[0],D=C-Z[1];return W.at(X*Z[2]+D*Z[3],D*Z[2]-X*Z[3])+Ce},ready(R=!0){if(!Je){let C=performance.now()+(R?4:1e9);for(;!Je&&performance.now()<C;)Je=!!Be.next().done}return Je&&(!R||Y.every(C=>C.done()))},aim(R,C,X,D,k=0){{let G=Re(k+160,0,319.99),ee=G|0;zt=Ke?Ke[ee]+(Ke[ee+1]-Ke[ee])*(G-ee):47}let S=C*Math.PI/180,F=R+zt,O=Math.cos(S),j=Math.sin(S);return Z[0]=F*j-k*O,Z[1]=-4.97-k*j-F*O,Z[2]=O,Z[3]=j,Ce=-br*(1-X),ft=Re(.95+.35*D,1,1.75),{landMap:b,ribMap:g,swash:T,place:Z,rise:Ce,surge:ft,strip:0,strips:+(X>.9999)}},edge(R){let C=Z[2],X=Z[3],D=et,k=new Float32Array(16),S=[C,0,-X,0,0,1,0,0,X,0,C,0,-(Z[0]*C+Z[1]*X),0,Z[0]*X-Z[1]*C,1];for(let F=0;F<4;F++)for(let O=0;O<4;O++)for(let j=0;j<4;j++)k[4*F+O]+=D[4*j+O]*S[4*F+j];h.water.use({strip:1,shadowMap:w,shadowMatrix:k,shadowOn:+R}),e.enable(e.POLYGON_OFFSET_FILL),e.polygonOffset(-1,-6),tt.calls=tt.triangles=0,ke(me),e.disable(e.POLYGON_OFFSET_FILL)},lap(R,C){if(!Se||!W)return;let X=R.x-Z[0],D=R.z-Z[1],k=X*Z[2]+D*Z[3],S=D*Z[2]-X*Z[3];if(Math.max(Math.abs(k),Math.abs(S))>300)return;let F=(k/de+.5)*ne-.5,O=(S/de+.5)*ne-.5,j=F|0,G=O|0,ee=F-j,K=O-G,_=(ue,ge)=>W.map[4*(ge*ne+ue)+3],U=Math.min(-1.5,(_(j,G)*(1-ee)+_(j+1,G)*ee)*(1-K)+(_(j,G+1)*(1-ee)+_(j+1,G+1)*ee)*K+Ce*8);if(U<-58)return;let{sin:N}=Math,V=2.6*N(k*.041+1.4*N(S*.033))+1.2*N(k*.093+2.1+.7*N(S*.06))+.34*N(k*.29+S*.17)+.13*N(k*.83-S*.4),ce=((C-V)/64%1+1)%1*1024,te=(U+58)/72*576-.5,oe=Math.floor(ce),ae=Math.floor(te),H=ce-oe,fe=te-ae,ie=(ue,ge)=>Se[4*(ue%1024*576+ge)+3];R.y=R.y*(.06+.94*be(1,24,-U))+((ie(oe,ae)*(1-fe)+ie(oe,ae+1)*fe)*(1-H)+(ie(oe+1,ae)*(1-fe)+ie(oe+1,ae+1)*fe)*H)*ft*1.3*be(-58,-47,U)},hear(R,C,X){if(!gt||!W)return[0,0,0];let D=R-Z[0],k=C-Z[1],S=D*Z[2]+k*Z[3],F=k*Z[2]-D*Z[3];if(Math.max(Math.abs(S),Math.abs(F))>300)return[0,0,0];let O=W.map[4*(Re(Math.round((F/de+.5)*ne),0,ne-1)*ne+Re(Math.round((S/de+.5)*ne),0,ne-1))+3],{sin:j}=Math,G=2.6*j(S*.041+1.4*j(F*.033))+1.2*j(S*.093+2.1+.7*j(F*.06)),ee=((X-G)/64%1+1)%1*1024,K=2*(Math.floor(ee)%1024);return[gt[K],gt[K+1],1/(1+Math.pow(Math.max(0,Math.abs(O+4)-8)/24,1.5))]},depth(R,C){let X=-Z[0],D=-4.97-Z[1],k=[X*Z[2]+D*Z[3],D*Z[2]-X*Z[3]];if(!W||Math.max(...k.map(Math.abs))>300)return R;let S=-W.map[4*(Math.round((k[1]/de+.5)*ne)*ne+Math.round((k[0]/de+.5)*ne))+3],F=-W.at(k[0],k[1])-C,O=be(58,126,S);return Math.max(.3,F+(R-F)*O)},paint(R,C,X,D){tt.calls=tt.triangles=0;let k=R.eye,S=k.x-Z[0],F=k.z-Z[1];e.enable(e.DEPTH_TEST),e.disable(e.CULL_FACE),o.pass(h.probe,c,16,3,R),e.enable(e.DEPTH_TEST),C&&So(R.lamp,R);let O=R.viewProjection.elements,j=O[3],G=O[7],ee=O[11],K=Math.hypot(j,ee)||1;we.x=S*Z[2]+F*Z[3],we.z=F*Z[2]-S*Z[3],we.fx=(j*Z[2]+ee*Z[3])/K,we.fz=(ee*Z[2]-j*Z[3])/K,we.half=Math.abs(G)>.55?9:Math.atan(1/Math.hypot(O[0],O[4],O[8]))+.06,Do(X),D(),e.colorMask(!0,!0,!0,!1),e.enable(e.SAMPLE_ALPHA_TO_COVERAGE);let _={...R,...L.values,landShadow:w,landLight:et,landLit:+C};Zt(_,!1),R.seated&&L.draw({..._,...Lo()}),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.colorMask(!1,!1,!1,!0),e.depthFunc(e.GREATER),e.depthMask(!1),e.bindVertexArray(o.empty),h.mark.use(),e.drawArrays(e.TRIANGLES,0,3),e.colorMask(!0,!0,!0,!0),e.depthFunc(e.LEQUAL),e.depthMask(!0)}}}export{la as island};
