var aa=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler3D;precision highp sampler2DShadow;
`,Le="void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}";function vo(e){let se={},m=[],o=new Set,r=new Set,W=new Set,Te=new Set,xe=e.getExtension("KHR_parallel_shader_compile"),te=e.createVertexArray(),f=()=>xe?m.filter(c=>e.getProgramParameter(c.id,xe.COMPLETION_STATUS_KHR)).length/m.length:1;function ne(c,B,C=""){let pe=globalThis.coldStart;pe&&(B=B.replace("void main(){",`void main(){if(gl_FragCoord.x<-${pe}.)discard;`));let V=e.createProgram();for(let[_,q]of[[e.VERTEX_SHADER,c],[e.FRAGMENT_SHADER,B]]){let I=e.createShader(_);e.shaderSource(I,aa+""+q),e.compileShader(I),e.attachShader(V,I)}e.linkProgram(V);let w;function Ae(){if(w)return;let _=performance.now();if(!e.getProgramParameter(V,e.LINK_STATUS)){let I=(e.getAttachedShaders(V)||[]).map(E=>e.getShaderInfoLog(E)).join(" ")+e.getProgramInfoLog(V);throw Error("Cloud shader "+I)}for(let I of e.getAttachedShaders(V)||[])e.detachShader(V,I),e.deleteShader(I);w=[],e.useProgram(V),C&&(se[C]=Math.round(performance.now()-_));let q=0;for(let I=0;I<e.getProgramParameter(V,e.ACTIVE_UNIFORMS);I++){let{name:E,type:M,size:F}=e.getActiveUniform(V,I),$=e.getUniformLocation(V,E),P=[e.SAMPLER_2D,e.SAMPLER_3D,e.SAMPLER_2D_ARRAY,e.SAMPLER_2D_SHADOW].includes(M);P&&e.uniform1i($,q),w.push({key:E.replace("[0]",""),type:M,at:$,size:F,unit:P?q++:-1})}}let Z={id:V,ready:Ae,use(_={}){Ae(),e.useProgram(V);for(let q of w){let I=_[q.key];if(I!==void 0){if(q.unit>=0){e.activeTexture(e.TEXTURE0+q.unit),e.bindTexture(I.kind,I.id);continue}switch(q.type){case e.FLOAT:typeof I=="number"?e.uniform1f(q.at,I):e.uniform1fv(q.at,I);break;case e.INT:case e.BOOL:e.uniform1i(q.at,+I);break;case e.FLOAT_VEC2:I.length?e.uniform2fv(q.at,I):e.uniform2f(q.at,I.x,I.y);break;case e.FLOAT_VEC3:I.length&&typeof I!="function"&&typeof I.length=="number"?e.uniform3fv(q.at,I):e.uniform3f(q.at,I.x,I.y,I.z);break;case e.FLOAT_VEC4:e.uniform4fv(q.at,I);break;case e.UNSIGNED_INT_VEC4:e.uniform4uiv(q.at,I);break;case e.FLOAT_MAT3:e.uniformMatrix3fv(q.at,!1,I);break;case e.FLOAT_MAT4:e.uniformMatrix4fv(q.at,!1,I.elements??I);break;default:throw Error("Uniform "+q.key)}}}}};return m.push(Z),Z}let g=e.getExtension("EXT_texture_filter_anisotropic");function T(c,B,C,ae,pe=0,V={}){let w=e.createTexture();o.add(w),e.activeTexture(e.TEXTURE0),e.bindTexture(c,w);let Ae=V.mips?Math.floor(Math.log2(Math.max(C,ae)))+1:1;pe?e.texStorage3D(c,Ae,B,C,ae,pe):e.texStorage2D(c,Ae,B,C,ae);let Z=V.filter??e.LINEAR,_=V.wrap??e.CLAMP_TO_EDGE;e.texParameteri(c,e.TEXTURE_MAG_FILTER,Z),e.texParameteri(c,e.TEXTURE_MIN_FILTER,V.mips?e.LINEAR_MIPMAP_LINEAR:Z);for(let q of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T,e.TEXTURE_WRAP_R])(q!==e.TEXTURE_WRAP_R||c===e.TEXTURE_3D)&&e.texParameteri(c,q,_);return V.aniso&&g&&e.texParameterf(c,g.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(V.aniso,e.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),{id:w,kind:c}}function b(c,B){let C=e.createFramebuffer();if(r.add(C),e.bindFramebuffer(e.FRAMEBUFFER,C),c.forEach(([ae,pe,V],w)=>{ae.kind===e.TEXTURE_2D?e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+w,ae.kind,ae.id,V||0):e.framebufferTextureLayer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+w,ae.id,V||0,pe||0)}),B&&e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,B.id,0),e.drawBuffers(c.length?c.map((ae,pe)=>e.COLOR_ATTACHMENT0+pe):[e.NONE]),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Cloud target unavailable");return C}function t(c,B,C,ae){let pe=e.createRenderbuffer();return Te.add(pe),e.bindRenderbuffer(e.RENDERBUFFER,pe),e.renderbufferStorageMultisample(e.RENDERBUFFER,c,B,C,ae),pe}function v(c,B,C,ae,pe,V=0,w=0){e.bindFramebuffer(e.FRAMEBUFFER,B),e.viewport(V,w,C,ae),e.bindVertexArray(te),c.use(pe),e.drawArrays(e.TRIANGLES,0,3)}function j(c){e.activeTexture(e.TEXTURE0),e.bindTexture(c.kind,c.id),e.generateMipmap(c.kind)}function oe(...c){for(let B of c)B&&(e.deleteTexture(B.id),o.delete(B.id))}function $e(...c){for(let B of c)B&&(e.deleteFramebuffer(B),r.delete(B))}function be(...c){for(let B of c)B&&(e.deleteRenderbuffer(B),Te.delete(B))}function Ee(c,B){let C=e.createBuffer();return W.add(C),e.bindBuffer(c,C),e.bufferData(c,B,e.STATIC_DRAW),C}function u(c){e.deleteBuffer(c),W.delete(c)}return{gl:e,compiled:f,waits:se,scrap:u,program:ne,texture:T,frame:b,store:t,pass:v,mips:j,free:oe,drop:$e,shed:be,buffer:Ee,empty:te,textures:o,dispose(){for(let c of m)e.deleteProgram(c.id);for(let c of o)e.deleteTexture(c);for(let c of r)e.deleteFramebuffer(c);for(let c of W)e.deleteBuffer(c);for(let c of Te)e.deleteRenderbuffer(c);e.deleteVertexArray(te)}}}var It=128,xo=`
uint mixer(uvec3 q){uint n=q.x*1597334677u^q.y*3812015801u^q.z*2798796415u;n=(n^(n>>16u))*2246822519u;n=(n^(n>>13u))*3266489917u;return n^(n>>16u);}
vec3 h3(ivec3 c,int m,int s){uint n=mixer(uvec3((c%m+m)%m)+uvec3(m*17+s));return vec3(uvec3(n,n>>10u,n>>20u)&1023u)/1023.;}
float bumps(vec3 p,int m){
p*=float(m);ivec3 c=ivec3(floor(p));vec3 f=fract(p);float d=9.;
for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 r=vec3(x,y,z)+h3(c+ivec3(x,y,z),m,0)-f;d=min(d,dot(r,r));}
return 1.-min(1.,d*1.15);
}
float caps(vec3 p,int m){float x=max(0.,(bumps(p,m)-.04)/.96);return x*inversesqrt(x+.10)*1.0488;}
float gator(vec3 p,int m,int s){
p*=float(m);ivec3 c=ivec3(floor(p));vec3 f=fract(p);float a=0.,b=0.;
for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
ivec3 k=ivec3(x,y,z);float d=length(vec3(k)+h3(c+k,m,s)-f);if(d>=1.)continue;
d=1.-d;d=d*d*(3.-2.*d)*(.35+.65*h3(c+k,m,s+41).x);if(d>a){b=a;a=d;}else b=max(b,d);
}
return a-b;
}
float waves(vec3 p,int m,int s){
p*=float(m);ivec3 c=ivec3(floor(p));vec3 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);float v=0.;
for(int i=0;i<8;i++){ivec3 q=ivec3(i&1,(i>>1)&1,i>>2);vec3 g=h3(c+q,m,s)*2.-1.,w=mix(1.-u,u,vec3(q));v+=dot(g,f-vec3(q))*w.x*w.y*w.z;}
return v;
}
`,ra=xo+`
uniform float slice;uniform int recipe;uniform vec4 fit;out vec4 o;
void main(){
vec3 p=vec3(gl_FragCoord.xy,slice+.5)/128.;
vec3 bend=vec3(waves(p,4,3),waves(p,4,5),waves(p,4,9));
float a=bumps(p+bend*.05,4)*.56+bumps(p,8)*.28+bumps(p,16)*.16;
float b=bumps(p+bend*.03,8)*.52+bumps(p,16)*.30+bumps(p,32)*.18;
vec3 curl=vec3(waves(p,6,51),waves(p,6,53),waves(p,6,57))*.11+vec3(waves(p,12,61),waves(p,12,63),waves(p,12,67))*.045;
if(recipe==1){a=caps(p+bend*.05,4)*.58+caps(p,8)*.27+caps(p,16)*.15;b=caps(p+bend*.03,8)*.54+caps(p,16)*.29+caps(p,32)*.17;}
if(recipe==2){
float c1=caps(p+bend*.05,4),c2=caps(p+bend*.02,8),c3=caps(p,16),c4=caps(p,32);
a=c1*(.62+.38*c2*(.60+.40*c3));b=c2*(.60+.40*c3*(.60+.40*c4));
}
if(recipe==3){a=gator(p+bend*.05,4,7)*.58+gator(p,8,9)*.27+gator(p,16,11)*.15;b=gator(p+bend*.03,8,9)*.54+gator(p,16,11)*.29+gator(p,32,13)*.17;}
if(recipe==4){vec3 q=p+curl;a=gator(q,4,7)*.58+gator(q,8,9)*.27+gator(q,16,11)*.15;b=gator(q,8,9)*.54+gator(q,16,11)*.29+gator(q,32,13)*.17;}
if(recipe==5){a=sqrt(abs(waves(p,4,71)))*.5+sqrt(abs(waves(p,8,73)))*.3+sqrt(abs(waves(p,16,75)))*.2;b=sqrt(abs(waves(p,8,73)))*.5+sqrt(abs(waves(p,16,75)))*.3+sqrt(abs(waves(p,32,77)))*.2;}
if(recipe==6){
float c1=caps(p+bend*.05,4),c2=caps(p+bend*.02,8),c3=caps(p,16),c4=caps(p,32),g=smoothstep(-.12,.18,waves(p,3,91));
a=c1*(.62+.38*c2*(.60+.40*c3));b=c2*(.60+.40*c3*(.60+.40*c4));
vec3 q=p+curl*.5;a=mix(a,.44+1.05*(gator(q,4,7)*.6+gator(q,8,9)*.4),g*.7);b=mix(b,.42+1.05*(gator(q,8,9)*.6+gator(q,16,11)*.4),g*.7);
}
a=a*fit.x+fit.y;b=b*fit.z+fit.w;
float w=waves(p,4,0)+.5*waves(p,8,0)+.25*waves(p,16,0)+.125*waves(p,32,0);
vec3 q=p+bend*.16+vec3(waves(p,8,21),waves(p,8,23),waves(p,8,25))*.055;
float t=(1.-abs(waves(q,5,31))*2.6)*.6+(1.-abs(waves(q,11,33))*2.6)*.4;
o=vec4(a,b,.5+.85*w,clamp(t,0.,1.));
}`,na=xo+`
uniform sampler3D raw;out vec4 o;
vec2 blow(vec2 p){
float a=textureLod(raw,vec3(p,.13),3.).b,b=textureLod(raw,vec3(p*2.,.57),3.).b;
float turn=.25+(a-.5)*1.9+(b-.5)*.9;
return vec2(cos(turn),sin(turn));
}
float grain(vec2 p,float k,float z){return textureLod(raw,vec3(p*k,z),0.).b;}
void main(){
vec2 p=gl_FragCoord.xy/1024.,q=p;float s=0.,f=0.,h=0.,w=0.;
for(int i=0;i<110;i++){
float k=float(i)/110.;k=(1.-k)*(1.-k);
s+=k*grain(q,5.,.31);f+=k*grain(q,13.,.71);h+=k*grain(q,29.,.21);w+=k;
q+=blow(q)*.0019;
}
s=.5+(s/w-.5)*2.2;f=.5+(f/w-.5)*3.;h=.5+(h/w-.5)*4.;
float here=grain(p,1.,.77)*.6+grain(p,2.,.43)*.4,tail=grain(q,1.,.77)*.6+grain(q,2.,.43)*.4;
float veil=smoothstep(.47,.76,max(here,tail*.96));
float strand=smoothstep(.38,.80,s*.34+f*.36+h*.30);
vec2 u=p+vec2(textureLod(raw,vec3(p*3.,.17),3.).b,textureLod(raw,vec3(p*3.,.63),3.).b)*.07;
float cell=textureLod(raw,vec3(u*vec2(4.,6.),.29),2.3).r*.62+textureLod(raw,vec3(u*vec2(9.,13.),.83),2.).r*.38;
o=vec4(veil*strand,smoothstep(.40,.70,max(here,tail)*.7+s*.3),smoothstep(.50,.80,cell),smoothstep(.25,.75,grain(p,2.,.93)));
}`;function yo(e){let{gl:se}=e,m=e.texture(se.TEXTURE_3D,se.RGBA16F,It,It,It,{wrap:se.REPEAT,mips:!0}),o=e.program(Le,ra,"block"),r=e.texture(se.TEXTURE_2D,se.RGBA8,1024,1024,0,{wrap:se.REPEAT,mips:!0,aniso:8}),W=e.program(Le,na,"fibres"),Te=[[1,0,1,0],[1.126,-.203,1.176,-.2425],[.795,.121,.817,.107],[1.37,.405,1.2105,.43],[1.336,.411,1.204,.4315],[1.512,.095,1.34,.165],[.943,.034,.972,.021]];function xe(te=0){for(let ne=0;ne<It;ne++){let g=e.frame([[m,ne]]);e.pass(o,g,It,It,{slice:ne,recipe:te,fit:Te[te]}),e.drop(g)}e.mips(m);let f=e.frame([[r]]);e.pass(W,f,1024,1024,{raw:m}),e.drop(f),e.mips(r)}return{raw:m,ice:r,bake:xe}}var Xt={z:16,half:1.15,floor:2.75},qt=10,Je={valley:{title:"Cloud valleys",sheet:0,deck:{level:1.1,relief:1,thick:.55,open:.52,roll:.45,cells:0,firm:.5,silk:.16,body:1}},towers:{title:"Towers",sheet:.35,deck:{level:.95,relief:.62,thick:.42,open:.58,roll:.35,cells:.25,firm:.36,silk:.26,body:.85}},fair:{title:"Fair weather",scatter:{alone:!0,chance:.36,apart:2.5},wings:.45,sheet:0,deck:{level:.6,relief:.2,thick:.2,open:2,roll:0,cells:0,firm:.5,silk:0,body:1}},angels:{title:"Angel wings",scatter:{alone:!0,chance:.24,apart:2.6,big:.42},wings:1.25,sheet:0,deck:{level:.6,relief:.2,thick:.2,open:2,roll:0,cells:0,firm:.5,silk:0,body:1}},layers:{title:"Layered sky",sheet:0,roof:.25,deck:{level:1.25,relief:.18,thick:.28,open:.5,roll:.3,cells:1,firm:.24,silk:.4,body:.5},upper:{level:6.9,thick:.26,relief:.06,open:.66,roll:.15,firm:.42,silk:.25,body:.62}},fleece:{title:"Soft pancakes",sheet:.25,deck:{level:2.15,relief:.26,thick:.3,open:.52,roll:.5,cells:1,firm:.18,silk:.62,body:.46}},carpet:{title:"Cloud carpet",sheet:.2,deck:{level:2.05,relief:.46,thick:.75,open:-1,roll:1,cells:0,firm:.36,silk:.24,body:1}},between:{title:"Between two layers",fall:1,sheet:0,roof:.32,deck:{level:1.75,relief:.55,thick:.55,open:.36,roll:.6,cells:0,firm:.36,silk:.26,body:1},upper:{level:6.75,thick:.42,relief:.2,open:.4,roll:.55,firm:.4,silk:.35,body:.85}},streets:{title:"Cloud streets",scatter:{alone:!0,chance:.66,apart:3.6,along:1.7,rows:1,big:.5},wings:.35,sheet:.15,deck:{level:.6,relief:.2,thick:.2,open:2,roll:0,cells:0,firm:.5,silk:0,body:1}},honeycomb:{title:"Honeycomb",sheet:0,deck:{level:1.6,relief:.34,thick:.36,open:.44,roll:0,cells:0,firm:.42,silk:.14,body:.95,comb:1}},lenses:{title:"Lens clouds",sheet:0,even:1,deck:{level:1.3,relief:.34,thick:.4,open:.44,roll:1,cells:0,firm:.18,silk:.6,body:.8}},veil:{title:"Veiled sun",sheet:0,roof:.2,halo:1,deck:{level:1.1,relief:.22,thick:.26,open:.72,roll:.2,cells:.8,firm:.3,silk:.3,body:.6},upper:{level:7.1,thick:.24,relief:.04,open:-.25,roll:.5,firm:.05,silk:1.2,body:.03}},waves:{title:"Rolling ceiling",fall:1,sheet:0,roof:.75,deck:{level:1.25,relief:.26,thick:.5,open:.1,roll:.7,cells:0,firm:.22,silk:.5,body:.9},upper:{level:7,thick:.45,relief:.7,open:-.12,roll:.6,firm:.12,silk:1.2,body:1}},horizon:{title:"Storm on the horizon",sheet:.3,deck:{level:1.2,relief:.22,thick:.3,open:.62,roll:.4,cells:.7,firm:.28,silk:.35,body:.7}},storm:{title:"Thunderstorm",sheet:0,deck:{level:1.15,relief:.85,thick:.6,open:-.9,roll:.3,cells:0,firm:.38,silk:.16,body:1}}};function wo(e,se=7,m){let o=0,r=new Float32Array(qt*8192),W=se*2654435761+97>>>0,Te=8,xe=0,te=[],f=()=>(W=Math.imul(W,1664525)+1013904223>>>0)/4294967296,ne=(a,n,p)=>{let i=Math.max(0,Math.min(1,(p-a)/(n-a)));return i*i*(3-2*i)},g=(a,n,p)=>a+(n-a)*p,T=a=>Math.max(0,Math.min(1,a)),b=a=>(f()*2-1)*a,t=(a,n)=>a+(n-a)*f(),v=1,j=0,oe=1,$e=!1;function be(a,n,p,i,l,x,L){if(Je[e].scatter?.alone){Te=1,xe=3;return}if(!(i<.02||n+l<x||Math.abs(p-Xt.z)-i<Xt.half&&n+l>Xt.floor&&n-l<Xt.floor+3.4)){if((o+1)*qt>r.length){let O=new Float32Array(r.length*2);O.set(r),r=O}r.set([a,n,p,i,l,x,L,T(v),T(j),T(oe)],o++*qt),!$e&&(Te=Math.min(Te,Math.max(x,n-l)),xe=Math.max(xe,n+l))}}function Ee(a,n,p,i,l){$e=!0,be(a,n,p,i,l,-9,-.35),$e=!1}let u=b(.6),c=Math.cos(u),B=Math.sin(u);function C(a,n,p,i,l,x,L,de){if(i<.1||v<.22)return;let O=Math.round((de?4.5:8)*g(.3,1,v)*t(.7,1.25));for(let re=0;re<O;re++){let J=f()*6.2832,U=Math.min(1,t(-.35,1.05)),z=Math.sqrt(1-U*U),Q=Math.cos(J)*z+x*.7,R=Math.sin(J)*z+L*.7,k=Math.hypot(Q,U,R)||1,ue=i*(.2+.42*Math.pow(f(),1.7)),Fe=i*t(.72,.98);if(ue<.058)continue;let S=a+Q/k*Fe,X=n+U/k*Fe,ce=p+R/k*Fe;be(S,X,ce,ue,ue*t(.82,1.05),l,Math.min(.12,ue*.7)),C(S,X,ce,ue,l,Q/k,R/k,de+1)}}let ae=(a,n,p,i,l,x,L,de=0)=>{be(a,n,p,i,i*t(.82,1.06),l,.5),C(a,n,p,i,l,x,L,0)};function pe(a,n,p,i,l,x,L){be(a,n,p,i*.7,i*t(.6,.78),l,.5);let de=f()*6.2832,O=3+Math.floor(f()*3);for(let re=0;re<O;re++){let J=de+re*2.4+b(.5),U=re?t(-.35,.85):t(.45,.95),z=Math.sqrt(1-U*U),Q=Math.cos(J)*z+x*.6,R=Math.sin(J)*z+L*.6,k=Math.hypot(Q,U,R)||1,ue=i*(re?t(.3,.58):t(.56,.74)),Fe=i*t(.5,.8),S=a+Q/k*Fe,X=n+U/k*Fe,ce=p+R/k*Fe;be(S,X,ce,ue,ue*t(.8,1.1),l,.5),C(S,X,ce,ue,l,Q/k,R/k,0)}}function V(a,n,p,i,l,x,L,de,O=0){i=Math.max(i,(l-O)/5);let re=b(.8)*i*Math.min(1.3,l/3),J=f()*6.2832,U=t(.55,1.05),z=O+i*.45,Q=a,R=n,k=p+z,ue=i,Fe=0;for(;Fe<16&&z<l-i*.45;Fe++){let S=T(z/l);ue=i*g(1.08,U,S)*(.52+.86*Math.pow(f(),.9)),S>.6&&(ue=Math.max(ue,i*t(.62,.95))),z+ue>l&&(ue=Math.max(i*.52,l-z));let X=J+Fe*2.1+b(.7),ce=i*t(.12,.62),ve=re*S*S*S;Q=a+x*z+c*ve+Math.cos(X)*ce,R=n+L*z+B*ve+Math.sin(X)*ce,k=p+z,v=de*g(.55,1.1,ne(.15,.8,S))*t(.8,1.1),oe=g(.7,1,ne(.1,.5,de)),pe(Q,k,R,ue,p,Math.cos(X)*.7,Math.sin(X)*.7);let me=ue*t(.72,1.22),_e=v,ye=z+me*.55;if(v=de*.38,oe*=.85,be(g(Q,a+x*ye+c*ve,.6),p+ye,g(R,n+L*ye+B*ve,.6),ue*t(.52,.72),ue*t(.5,.7),p,.5),v=_e,S>.08&&S<.72&&f()<.85){let we=X+3.1416+b(1.1),s=ue*t(.4,.95),G=ue*t(.85,1.2);Ee(a+x*ye+c*ve+Math.cos(we)*G,p+ye+b(ue*.2),n+L*ye+B*ve+Math.sin(we)*G,s,s*t(.45,.8))}z+=me}return[Q,k,R,ue]}function w(a,n,p,i,l,x){for(let L=0;L<x;L++){let de=f()*6.2832,O=i*t(.85,1.5),re=t(.11,.25)*Math.min(1,.5+i*.5),J=p+t(0,.55)*Math.min(1.4,l);v=t(0,.3),oe=t(.08,.42),j=0;let U=a+Math.cos(de)*O,z=n+Math.sin(de)*O;for(let Q=0,R=3+Math.floor(f()*3);Q<R;Q++)be(U+b(re*2.2),J+b(re*.7),z+b(re*1.4),re*t(.8,1.9),re*t(.45,.8),p-.05,.14)}}function Ae(a,n,p,i,l,x,L){let de=Math.cos(x),O=Math.sin(x);for(let re=0,J=Math.round(7+i*7);re<J;re++){let U=Math.sqrt(f())*1.02,z=f()*6.2832,Q=Math.cos(z)*U*i,R=Math.sin(z)*U*i*l,k=i*t(.2,.42)*(1.15-.45*U);v=L*g(.6,.05,ne(.35,1,U)),oe=g(1,.16,ne(.5,1.02,U)),be(a+de*Q-O*R,p+k*.1+b(.03),n+O*Q+de*R,k,k*t(.4,.62)*(1.1-.4*U),p+b(.05)+.06*U,.5)}}function Z(a,n,p,i){let l=v,x=oe;v=.1,j=1;for(let L=0,de=1+(f()<.4?1:0);L<de;L++){oe=.17;let O=i*(1.25-.35*L),re=n+i*.1+L*.13;be(a,re,p,O*.62,Math.max(.07,O*.12),n-9,.4);for(let J=0;J<16;J++){let U=J*.3927+b(.1),z=O*t(.55,.92);oe=.12,be(a+Math.cos(U)*z,re-z*z/O*.62,p+Math.sin(U)*z,O*.3,Math.max(.065,O*.09),n-9,.4)}}v=l,j=0,oe=x}function _(a,n,p,i,l,x,L=.16){let de=f()*6.2832,O=t(.5,1),re=Math.cos(de),J=Math.sin(de);j=0;let U=(S,X)=>{let ce=Math.cos(X)*S*l,ve=Math.sin(X)*S*l*O;return[n+re*ce-J*ve,p+J*ce+re*ve]},z=c*L,Q=B*L,R;if(a==="heap")return q(n,p,i,l,x,L);if(a==="wreck"){for(let S=0,X=Math.round(8+l*9);S<X;S++){let[ce,ve]=U(Math.sqrt(f())*1.15,f()*6.2832),me=l*t(.14,.34),_e=i+Math.pow(f(),1.5)*x,ye=_e-i;v=t(0,.22),oe=t(.14,.55),be(ce+z*ye*2,_e,ve+Q*ye*2,me*t(1,1.6),me*t(.5,.9),i-.05,.5),f()<.5&&be(ce+z*ye*2+b(me),_e+b(me*.5),ve+Q*ye*2+b(me),me*.7,me*.5,i-.05,.2)}return}let k=a==="puff"?t(.35,.95):t(a==="mound"?.55:.8,1);Ae(n,p,i,l*(a==="chimney"?1.25:a==="bank"?.8:a==="puff"?.72:.9),O,de,k);let ue=(S,X)=>{for(let ce=0;ce<S;ce++){let[ve,me]=U(t(.45,1.15),f()*6.2832);V(ve,me,i,l*t(.14,.3),X*t(.35,1.1),z+b(.2),Q+b(.2),k*t(.3,1))}},Fe=(S,X)=>{let ce=f()*6.2832,ve=X*t(.18,.45),me=l*t(.15,.26),_e=t(.22,.62);V(S[0]*0+n+z*ve-Math.cos(ce)*_e*ve*.55,p+Q*ve-Math.sin(ce)*_e*ve*.55,i,me,ve+X*t(.22,.5),z+Math.cos(ce)*_e,Q+Math.sin(ce)*_e,k*t(.55,1.05),ve)};if(a==="puff"){for(let S=0,X=2+Math.floor(l*5);S<X;S++){let[ce,ve]=U(f()*.62,f()*6.2832),me=l*t(.24,.52);v=k*t(.6,1.1),oe=t(.6,1),pe(ce,i+me*.4+f()*f()*Math.max(0,x-me*1.5),ve,me,i,(ce-n)/l,(ve-p)/l)}if(f()<.5){let[S,X]=U(t(.4,.9),f()*6.2832);Ee(S,i+x*t(.3,.8),X,l*t(.2,.4),l*t(.15,.3))}}else if(a==="mound"){let S=U(f()*.35,f()*6.2832);for(let X=0,ce=Math.round(3+l*2.4);X<ce;X++){let[ve,me]=X?U(Math.pow(f(),.7)*.85,f()*6.2832):S,_e=Math.hypot(ve-n,me-p)/l;V(ve,me,i,l*t(.2,.42)*(1.1-.35*_e),x*(X?g(1,.35,_e)*t(.45,1):1),z+(ve-n)/l*.15,Q+(me-p)/l*.15,k*t(.5,1.05))}}else if(a==="chimney")R=V(n,p,i,l*t(.44,.62),Math.min(x,l*3.4),z*1.4,Q*1.4,k),ue(3+Math.floor(f()*3),x*.38),f()<.6&&Fe(R,x*.8);else if(a==="bank"){for(let S=0,X=3+Math.round(l*1.4);S<X;S++){let ce=(S+.5)/X*2-1+b(.12),ve=n+re*ce*l*1.25,me=p+J*ce*l*1.25,_e=x*(S===Math.floor(X*.4)?1:t(.28,.92)),ye=V(ve+b(l*.15),me+b(l*.15),i,l*t(.2,.36),_e,z,Q,f()<.75?t(.8,1.05):t(.2,.5));(!R||ye[1]>R[1])&&(R=ye)}ue(3+Math.round(l*1.5),x*.4)}else{let[S,X]=U(f()*.25,f()*6.2832),ce=.4;a==="tower"&&(x=Math.min(x,l*2.7)),R=V(S,X,i,l*t(ce,ce+.14),x,z,Q,k);let ve=a==="storm"?7:1+Math.floor(f()*1.8+l*.3);for(let we=0;we<ve;we++){let s=f()<.6,[G,K]=U(s?t(.25,.5):t(.5,.85),f()*6.2832);V(G,K,i,l*t(.24,.42),x*(a==="storm"?t(.62,.98):s?t(.62,.95):t(.3,.65)),z+(G-n)/l*(a==="storm"?-.02:.1),Q+(K-p)/l*(a==="storm"?-.02:.1),f()<.7?t(.75,1.05):t(.2,.5))}let me=f()*6.2832,_e=l*t(.3,.46),ye=x*t(.62,.86);for(let we=1;we<=3+Math.floor(l)&&ye>l*.25;we++){let s=me+b(.45),G=_e*we*t(.85,1.15);V(S+Math.cos(s)*G,X+Math.sin(s)*G,i,l*t(.24,.44)*(1-.06*we),ye,z+Math.cos(s)*.08,Q+Math.sin(s)*.08,k*g(1.05,.45,we/5)*t(.75,1.1)),ye*=t(.52,.88)}for(let we=0,s=Math.floor(f()*2.6);we<s;we++)Fe(R,x*t(.6,.95));ue(Math.round(3+l*2),x*.36);for(let we=0,s=2+Math.round(l*.8);we<s;we++){let[G,K]=U(t(.75,1.1),f()*6.2832),h=x*t(.25,.85),H=l*t(.16,.34);Ee(G+z*h,i+h,K+Q*h,H*1.2,H*t(.6,1.1))}}if(R&&x>1.4&&f()<.45){let S=R[3]*t(.35,.7),X=R[1]+R[3]*t(-.4,.7),ce=R[3]*t(1.3,2.2);for(let ve=0;ve<9;ve++)v=t(.05,.35),oe=t(.2,.6),be(R[0]+c*ce+b(S*1.5),X+b(S*.7),R[2]+B*ce+b(S*1.2),S*t(.35,.8),S*t(.25,.55),-9,.3)}if(x>1.5&&f()<.14){let S=i+x*t(.35,.6),X=S-i;v=.12,j=.55,oe=.35;let ce=f()*6.2832;for(let ve=0;ve<9;ve++){let me=l*t(.3,1.1),_e=t(.25,.5)*Math.min(1.2,l),ye=b(.9)+ce;oe=g(.3,.07,me/l-.3),be(n+z*X+Math.cos(ye)*me,S+b(.12),p+Q*X+Math.sin(ye)*me,_e*1.6,Math.max(.09,_e*.2),S-.14,.4)}j=0}R&&a!=="storm"&&x>2.2&&f()<.18&&Z(R[0],R[1]+R[3]*.7,R[2],R[3]*1.1),w(n,p,i,l,x,Math.round(a==="puff"?1+l*3:3+l*4))}function q(a,n,p,i,l,x,L=.25){let de=f()*6.2832,O=t(.62,1),re=Math.cos(de),J=Math.sin(de),U=t(.28,.85),z=t(.88,1.08);j=0;let Q=(me,_e)=>{let ye=Math.cos(_e)*me*i,we=Math.sin(_e)*me*i*O;return[a+re*ye-J*we,n+J*ye+re*we]};Ae(a,n,p,i*.98,O,de,z);let R=f()*6.2832,[k,ue]=Q(L*f(),R),Fe=Math.round(6+i*5+l*1.5),S=f()<.6,[X,ce]=Q(t(.45,.75),R+3.1416+b(.9)),ve=t(.62,.92);for(let me=0;me<Fe;me++){let _e=me?Math.pow((me+.3)/Fe,.62)*.9:0,[ye,we]=me?Q(_e,R+me*2.39996+b(.5)):[k,ue],s=Math.min(1,Math.hypot(ye-k,we-ue)/(i*(1+L))),G=S?Math.min(1,Math.hypot(ye-X,we-ce)/(i*.75)):1,K=Math.max(Math.pow(1-s*s,U+(S?.45:0)),ve*Math.pow(1-G*G,U)),h=me?Math.max(i*.22,l*K*(f()<.22?t(.3,.6):t(.62,1))):l,H=Math.min(h*.62,Math.max(i*g(.46,.2,s)*t(.8,1.2),h/5.2)),le=f()*6.2832,fe=H*.5;for(let ke=0;ke<14;ke++){let De=Math.min(1,fe/h),Re=fe+H*.95>=h,Ge=H*g(1.06,.8,De)*(Re?t(.86,1.02):t(.82,1.12)),ge=H*t(.05,.3),Pe=Re?Math.max(Ge*.5,h-Ge):fe,Se=ye+x*c*Pe+(ye-k)*.1*De+Math.cos(le+ke*2.2)*ge,Be=we+x*B*Pe+(we-ue)*.1*De+Math.sin(le+ke*2.2)*ge;v=z*g(.45,1.12,ne(.1,.7,Pe/l))*t(.85,1.1),oe=g(.75,1,ne(0,.3,De));let ut=Math.hypot(ye-k,we-ue)||1;if(pe(Se,p+Pe,Be,Ge,p,(ye-k)/ut*.6*s,(we-ue)/ut*.6*s),Re){for(let pt=0,Ke=4+Math.floor(f()*4);pt<Ke;pt++){let qe=f()*6.2832,Oe=t(.05,.98),He=Math.sqrt(1-Oe*Oe),Ue=Ge*t(.3,.52);v=z*t(.95,1.2),ae(Se+Math.cos(qe)*He*Ge*.72,p+Pe+Oe*Ge*.66,Be+Math.sin(qe)*He*Ge*.72,Ue,p,Math.cos(qe)*He,Math.sin(qe)*He)}break}fe+=Ge*t(.55,.8)}}for(let me=0,_e=Math.round(4+i*4);me<_e;me++){let ye=u+b(.9),we=i*t(.7,1.18),s=l*t(.02,.42)*(1.25-we/i*.6),G=i*t(.1,.22);v=t(0,.28),oe=t(.12,.5),be(a+Math.cos(ye)*we+c*x*s,p+s,n+Math.sin(ye)*we+B*x*s,G*t(1,1.7),G*t(.5,.9),p-.03,.4)}w(a,n,p,i,l*.6,Math.round(2+i*2))}function I(a,n,p,i,l){v=.05,j=1;let x=u+1.57+b(.5),L=Math.cos(x),de=Math.sin(x);for(let O=0,re=Math.round(4+i*9);O<re;O++){let J=(O/(re-1)-.5)*2*i+b(.12),U=l*t(.35,1.1)*(1-.45*Math.abs(J/i)),z=a+L*J,Q=p+de*J;for(let R=0;R<8;R++){let k=R/7;oe=g(.17,0,k),be(z-c*k*k*U*.75,n-k*U,Q-B*k*k*U*.75,t(.17,.24)*(1-.35*k),U*.17+.08,-9,.3)}}j=0,oe=1}function E(a,n,p,i,l){let x=u+1.57+b(.25),L=Math.cos(x),de=Math.sin(x),O=n;for(let re=0;re<l;re++){let J=i*g(1,.58,re/Math.max(1,l-1||1))*t(.86,1.14),U=J*t(.11,.17),z=b(i*.1),Q=b(i*.1);for(let R=-4;R<=4;R++){let k=R/4;v=.55,j=1,oe=g(1,.35,k*k)*(re%2?.85:1);let ue=J*(1-.55*k*k);be(a+z+L*k*J*1.05,O,p+Q+de*k*J*1.05,ue,Math.max(.075,U*(1-.62*k*k)),-9,.5)}v=.12,oe=.2,be(a+z+c*J*.3,O-U*.2,p+Q+B*J*.3,J*1.35,Math.max(.07,U*.35),-9,.4),O+=U*t(1.25,2)+.05}j=0,oe=1,v=1}let M=(...a)=>{let n=f()*a.reduce((p,[,i])=>p+i,0);for(let[p,i]of a)if(n-=i,n<=0)return p;return a[0][0]};function F(a,n,p=()=>!0){let i=[];for(let l=0;l<a*60&&i.length<a;l++){let x=f()*32,L=f()*32;p(x,L)&&i.every(([de,O])=>{let re=Math.abs(de-x),J=Math.abs(O-L);return Math.hypot(Math.min(re,32-re),Math.min(J,32-J))>n})&&i.push([x,L])}return i}let $=(a,n)=>(p,i)=>a.some(([l,x])=>Math.hypot(l-p,x-i)<n),P=(a,n)=>(p,i)=>{let l=Math.abs(i-Xt.z);return l>a&&l<n},Ve=Je[e].deck,A=Ve.level-.35;function he(a,n){for(let[p,i]of a){let l=n++%4===3,x=n%4===0||n===3,L=t(2.5,3.1),de=x?t(4.6,5.3):5.75;if(_("storm",p,i,A,L,de,.1),te.push([p+.4,A+2.6,i]),x)continue;let O=A+5.55,re=L*t(1.75,2.2);for(let J=0;J<210;J++){let U=f()*6.2832,z=Math.sqrt(f()),Q=1+.22*Math.sin(U*3+p)+.13*Math.sin(U*7+i),R=Math.cos(U)*z*re*1.5*Q+re*.42,k=Math.sin(U)*z*re*(1-.15*Math.cos(U))*Q,ue=t(.6,1.3)*(1.15-.5*z),Fe=g(.8,.09,Math.pow(z,.62))*t(.8,1.15);v=g(.5,.08,ne(.1,.6,z)),j=g(.25,1,ne(.15,.65,z)),oe=g(1,.12,ne(.35,1,z)),be(p+.4+R,O+.42-Fe*.82+b(.03)+.1*(1-z),i+k,ue*1.35,Fe,O-3,.5)}for(let J=0;J<70;J++){let U=f()*6.2832,z=t(.25,.72),Q=Math.cos(U)*z*re*1.5+re*.42,R=Math.sin(U)*z*re,k=t(.16,.34);v=.3,j=.45,oe=g(.8,.3,z),be(p+.4+Q,O+.42-g(.8,.09,Math.pow(z,.62))*1.75,i+R,k*1.2,k*.8,O-3,.2)}for(let J=0;J<70;J++){let U=f()*6.2832,z=f(),Q=L*(.42+.8*z*z)*t(.55,1);v=l?.2:g(.8,.4,z),j=.3*z,oe=1;let R=p+.35+Math.cos(U)*Q,k=i+Math.sin(U)*Q,ue=t(.36,.62);be(R,O-1.7+1.6*z,k,ue,ue*t(.7,.95),A,.4),C(R,O-1.7+1.6*z,k,ue,A,Math.cos(U),Math.sin(U),1)}j=0,v=l?.3:1,oe=1;for(let J=0;J<(l?2:6);J++)ae(p+.5+b(L*.42),O+t(.1,.3),i+b(L*.42),t(.3,.55),O-1,0,0,0);l||Z(p+.5,O+.85,i,L*.4)}}if(m)for(let a of m)_(a.shape,a.x,a.z,a.base??A,a.R,a.tall);else if(e==="valley"){for(let[a,n]of F(8,5,P(3.1,9)))_(M(["heap",4],["tower",2.5],["bank",1]),a,n,A,t(1.5,2.4),t(2.1,2.9)+1.9*Math.pow(f(),2));for(let[a,n]of F(24,2.6,P(2,16)))_(M(["heap",5],["mound",1],["tower",1.5],["wreck",1.3]),a,n,A,t(.7,1.6),.6+1.8*Math.pow(f(),1.5));for(let[a,n]of F(34,1.1))_(M(["heap",3],["puff",2],["wreck",2]),a,n,A+.1,t(.3,.8),t(.4,1.1))}else if(e==="towers"){for(let[a,n]of F(8,6,P(4.1,16)))_(M(["tower",5],["heap",4],["bank",1]),a,n,A,t(1.7,2.9),2.8+3.4*Math.pow(f(),.9),.12);for(let[a,n]of F(24,2.2))_(M(["heap",5],["mound",1],["tower",1],["wreck",2]),a,n,A,t(.6,1.5),.5+1.9*Math.pow(f(),2.2));for(let[a,n]of F(46,1))_(M(["puff",3],["wreck",2]),a,n,A+.05,t(.3,.7),t(.4,.9))}else if(e==="fair"){let a=F(34,3);for(let[n,p]of a)_(M(["heap",8],["tower",1.5],["wreck",.6]),n,p,.95+b(.06),t(.8,1.6),.9+1.9*Math.pow(f(),1.2),.2);for(let[n,p]of F(140,.8,$(a,3.2)))_(M(["heap",4],["puff",3],["wreck",1.5]),n,p,.95+b(.06),t(.25,.65),t(.35,.95))}else if(e==="layers"){for(let[a,n]of F(10,5.2,P(3.4,16)))_(M(["tower",3],["heap",2.5]),a,n,A-.1,t(1.2,2.3),1.9+3.6*Math.pow(f(),1.1),.18);for(let[a,n]of F(9,4,P(2.6,16))){v=.2,j=.75;let p=t(2.9,4.6);for(let i=0;i<16;i++){let l=Math.sqrt(f()),x=f()*6.2832,L=t(.35,.8);oe=g(.6,.12,l),be(a+Math.cos(x)*l*2.3,p+b(.05),n+Math.sin(x)*l*1.3,L*1.4,t(.07,.13),-9,.4)}j=0}for(let[a,n]of F(16,3))_(M(["heap",3],["wreck",2]),a,n,A,t(.6,1.3),t(.6,1.3))}else if(e==="between"){for(let[a,n]of F(7,6,P(3.6,16)))_(M(["tower",3],["heap",3]),a,n,A-.2,t(1.4,2.4),t(2.4,4.9),.14);for(let[a,n]of F(16,3))_(M(["heap",4],["wreck",1]),a,n,A,t(.8,1.6),t(.7,1.5));for(let[a,n]of F(11,3.8,P(7.5,16)))I(a,6.42,n,t(.7,1.8),t(1,2.6))}else if(e==="streets")for(let a=0;a<10;a++){let n=f()*2,p=16+(a-4.5)*3.2+b(.25),i=1+Math.floor(f()*2.99),l=f()*6.28,x=t(.7,1.15);for(;n<32;){let L=.5+.5*Math.sin(n/32*6.2832*i+l),de=(t(.3,.5)+.52*L*f())*x,O=p+Math.sin(n/32*6.2832*2+a*1.7)*.22+b(.16);_(M(["heap",6],["puff",2],["wreck",.6]),n,O,.95+b(.04),de,de*t(.75,1.2)+1.1*L*Math.pow(f(),2.2),.18),f()<.35&&_("puff",n+b(.5),O+b(.6),.95+b(.05),t(.14,.28),t(.16,.34)),n+=de*t(1,1.5)+(f()<.1+.22*(1-L)?t(.7,2.2):0)}}else if(e==="honeycomb"){for(let[a,n]of F(9,5,P(2.6,16)))_("heap",a,n,A-.05,t(.8,1.5),t(.8,1.9));for(let[a,n]of F(20,2))_(M(["puff",2],["wreck",1]),a,n,A+.1,t(.3,.6),t(.35,.7))}else if(e==="lenses"){for(let[a,n]of F(9,6.4,P(4.2,16)))E(a,t(3,5.1),n,t(1.5,2.9),2+Math.floor(f()*4));for(let[a,n]of F(9,4.6,P(3,16)))E(a,t(2.5,6.4),n,t(.7,1.5),1+Math.floor(f()*2));for(let[a,n]of F(4,7))E(a,t(6.6,7.1),n,t(1.4,2.4),1+Math.floor(f()*2));for(let[a,n]of F(8,5,P(3,16)))_("mound",a,n,A,t(.8,1.5),t(.6,1.1))}else if(e==="veil"){for(let[a,n]of F(18,4))_(M(["heap",6],["puff",1]),a,n,A,t(.8,1.7),.8+1.6*Math.pow(f(),1.5),.2);for(let[a,n]of F(40,1.3))_(M(["puff",3],["wreck",2]),a,n,A+.05,t(.25,.6),t(.3,.8))}else if(e==="waves"){for(let[a,n]of F(5,7,P(4,16)))_(M(["tower",2],["heap",3]),a,n,A-.2,t(1.4,2.2),t(1.8,3.6),.2);for(let[a,n]of F(8,4.6,P(7.5,16)))I(a,6.1,n,t(.6,1.4),t(1,2.2))}else if(e==="horizon"){for(let[a,n]of F(26,2.6,P(0,9)))_(M(["heap",4],["puff",1],["wreck",1.5]),a,n,A,t(.4,1),t(.4,1.1));he(F(2,14,P(12,15)),1);for(let[a,n]of F(14,2.6,P(9.5,16)))_(M(["heap",4],["tower",1.5]),a,n,A,t(1,2),t(1.2,3.6))}else if(e==="fleece")for(let[a,n]of F(4,8,P(5,16)))_(M(["tower",1],["mound",1]),a,n,A-.4,t(.9,1.5),t(1.2,2.1));else if(e==="carpet"){for(let[a,n]of F(4,7,P(6,16)))_("heap",a,n,A-.2,t(1.3,2.1),t(1.2,2.7));for(let[a,n]of F(12,3.5,P(2.5,16)))_("mound",a,n,A-.1,t(.9,1.9),t(.5,.85))}else{he(F(4,10.5,P(6,16)),0);for(let[a,n]of F(26,2.4))_(M(["heap",5],["tower",1.5],["wreck",2]),a,n,A,t(.9,1.8),t(1,3.1));for(let[a,n]of F(50,1))_(M(["puff",2],["wreck",2],["mound",1]),a,n,A,t(.3,.7),t(.4,1.1))}let ze=m?void 0:Je[e].upper;return ze&&(xe=Math.max(xe,ze.level+ze.thick+.25)),{even:Je[e].even,lumps:r.subarray(0,o*qt),count:o,deck:Ve,upper:ze,low:Te,top:xe,hearts:te}}var ko={ultra:{side:640,tall:160,glow:320,rise:80,mood:224},high:{side:512,tall:128,glow:256,rise:64,mood:192},eco:{side:384,tall:96,glow:192,rise:48,mood:160},lite:{side:256,tall:64,glow:128,rise:32,mood:128}},no=`
const float WIDE=${32}.,HIGH=${8}.;
uniform sampler3D shape,light,raw;
uniform sampler3D mood;
uniform float swell;
uniform float vary;
float region(vec2 q){return vary*(sin(q.x*.043+q.y*.021+1.3)*sin(q.y*.057-q.x*.017+.4)+.6*sin(q.x*.019-q.y*.031+4.));}
float hull(vec3 p,float lod){return textureLod(shape,vec3(p.xz/WIDE,p.y/HIGH),lod).r-.5+swell+region(p.xz);}
`,go=`
layout(location=0) in vec3 at;layout(location=1) in vec4 body;
uniform float level;uniform float side;out vec2 q;flat out vec4 b;flat out float dy;
void main(){
vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
float r=body.x+abs(body.w);
q=c*r;b=body;dy=level-at.y;
gl_Position=vec4((at.xz+q)/WIDE*2.-1.,0.,1.);
}`.replace("uniform float level",`const float WIDE=${32}.;uniform float level`),ia=`
in vec2 q;flat in vec4 b;flat in float dy;uniform float level;out vec4 o;
void main(){
float r=b.x,ry=b.y;vec3 v=vec3(q/r,dy/ry);float l=length(v);
vec3 g=vec3(q/(r*r),dy/(ry*ry));
float d=l>.001?l*(1.-l)/max(1e-4,length(g)):min(r,ry);
d=min(d,min(r,ry));
d=min(d,(level-b.z)*.9);
o=b.w<0.?vec4(0.,clamp(.5+d,0.,1.),0.,1.):vec4(clamp(.5+d,0.,1.),0.,0.,1.);
}`,sa=go.replace("uniform float level;uniform float side;","layout(location=2) in vec3 kind;uniform float level;uniform float side;flat out vec3 k;").replace("q=c*r;","q=c*r;k=kind;"),ca=`
in vec2 q;flat in vec4 b;flat in float dy;flat in vec3 k;out vec4 o;
void main(){
float far=min(b.w,.35),w=max(0.,1.-length(vec3(q/(b.x+far),dy/(b.y+max(far,.22)))));
w=w*w*min(b.x,.8);o=vec4(k*w,w);
}`,la=`
uniform sampler3D sums,raw;uniform float level,side;
uniform float deckLevel,deckRelief,deckThick,deckOpen,deckFirm,deckSilk,deckBody;
uniform vec4 upA,upC;
out vec4 o;
const float WIDE=${32}.;
void main(){
vec3 p=vec3(gl_FragCoord.x/side*WIDE,level,gl_FragCoord.y/side*WIDE);
vec4 s=textureLod(sums,vec3(gl_FragCoord.xy/side,(level)/${8}.),0.);
vec3 f=vec3(p.x,0.,p.z);float a=textureLod(raw,f/WIDE+.37,0.).b,c=textureLod(raw,f*2./WIDE+.11,0.).b;
float v=(a*.6+c*.4-.5)*2.6,up=smoothstep(deckLevel-deckThick,deckLevel+deckRelief,p.y);
vec3 deck=clamp(vec3(deckFirm*(.55+.75*up)+v*.55,deckSilk-v*.6,deckBody+.25*v+.15*up-.1),0.,1.);
float w=deckOpen<1.5?.035*(1.-smoothstep(deckLevel+deckRelief,deckLevel+deckRelief+.5,p.y)):0.;
vec3 above=clamp(vec3(upC.x+v*.35,upC.y-v*.35,upC.z*(1.+.30*v)),0.,1.);
float w2=upC.w*.035*smoothstep(upA.x-upA.y-upA.z-.75,upA.x-upA.y-upA.z-.35,p.y);
vec3 k=(s.rgb+deck*w+above*w2+vec3(.5,0.,.7)*1e-5)/(s.a+w+w2+1e-5);
o=vec4(clamp(k,0.,1.),1.);
}`,fa=`
uniform sampler3D lumps,raw;uniform float level;uniform float side;
uniform float deckLevel,deckRelief,deckThick,deckOpen,deckRoll,deckCells,deckComb;
uniform vec4 upA,upC;uniform float upRoll,even;
uniform vec3 lane;
out vec4 o;
const float WIDE=${32}.,HIGH=${8}.;
vec4 n(vec3 p,float k,float lod){return textureLod(raw,p*k/WIDE,lod);}
vec2 comb(vec2 q,float k){
q*=k/WIDE;vec2 c=floor(q),f=q-c;float a=9.,b=9.;
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
vec2 g=vec2(x,y),i=mod(c+g,k),h=fract(sin(vec2(dot(i,vec2(127.1,311.7)),dot(i,vec2(269.5,183.3))))*43758.545);
float d=length(g+.5+(h-.5)*.78-f);if(d<a){b=a;a=d;}else b=min(b,d);
}
return vec2(a,b);
}
void main(){
vec3 p=vec3(gl_FragCoord.x/side*WIDE,level,gl_FragCoord.y/side*WIDE);
float loose=1.-.93*even*smoothstep(2.1,2.6,p.y);
vec3 up_=vec3(1.,smoothstep(1.0,1.7,p.y),1.);
vec3 s=p+loose*up_*(vec3(n(p,3.,1.).b,n(p.zxy+3.,3.,1.).b,n(p.yzx+7.,3.,1.).b)-.5)*vec3(.95,.30,.95)
+loose*up_*(vec3(n(p,9.,1.).b,n(p.zxy+5.,9.,1.).b,n(p.yzx+9.,9.,1.).b)-.5)*vec3(.34,.16,.34);
vec2 two=textureLod(lumps,vec3(s.xz/WIDE,s.y/HIGH),0.).rg-.5;
float d=min(two.x,.03-two.y);
float kin=0.;for(int i=0;i<4;i++){vec2 e=vec2(i==0?1.:i==1?-1.:0.,i==2?1.:i==3?-1.:0.)*.40;kin+=textureLod(lumps,vec3((s.xz+e)/WIDE,s.y/HIGH),0.).r;}
d-=.22*smoothstep(-.15,-.27,kin*.25-.5);
float cleft=n(p*vec3(1.,.45,1.),11.,1.).b;
d-=.05*loose*smoothstep(.56,.72,cleft)*smoothstep(.0,.25,d+.2);
if(deckOpen<1.5){
vec3 f=vec3(p.x,0.,p.z);
float big=n(f,2.,0.).b,mid=n(f+vec3(5.,3.,2.),5.,0.).b;
float land=smoothstep(.30,.70,n(f+vec3(9.,1.,4.),1.,0.).b),wavy=smoothstep(.46,.62,n(f+vec3(2.,7.,8.),1.,0.).b);
vec2 bent=f.xz+vec2(big,mid)*2.2;
float rolls=.5+.5*sin(6.2831853*(bent.x*9.+bent.y*5.)/WIDE+mid*6.);
vec3 cell=vec3(bent.x,p.y*.35,bent.y);
float coarse=n(cell,4.,0.).r,fine=n(cell,9.,0.).r,grain=n(cell,19.,0.).r;
float lumpy=mix(coarse*.44+fine*.28+grain*.28,coarse*.62+fine*.38,land);
lumpy=mix(lumpy,lumpy*.55+rolls*.42,deckRoll*mix(.25,.85,wavy));
float crest=deckLevel+deckRelief*mix(.55,1.25,land)*(lumpy*1.5-.75+(big-.5)*1.7);
float hole=(big*.55+mid*.45-.5)*2.4+.5-deckOpen;
float cake=textureLod(raw,vec3(bent.x*5.,p.y*.6,bent.y*9.)/WIDE,1.2).r*.62+textureLod(raw,vec3(bent.x*13.,p.y*.6+9.,bent.y*24.)/WIDE,1.).r*.38;
hole=mix(hole,(cake-.62)*1.9+(big-.5)*2.2+(.5-deckOpen),deckCells);
if(deckComb>0.){
vec2 c=comb(f.xz+(vec2(big,mid)-.5)*vec2(1.5,1.3),11.);float edge=c.y-c.x;
float type=smoothstep(.44,.56,n(f+vec3(6.,2.,11.),1.,0.).b*.8+big*.2);
float shut=min((edge-.13)*2.4+(mid-.5)*.35+(lumpy-.62)*.3,.60),ring=(.17-edge)*2.6+(lumpy-.62)*1.2+(mid-.5)*.7;
hole=mix(hole,mix(shut,ring,type)+(.5-deckOpen),deckComb);
crest=mix(crest,deckLevel+deckRelief*(mix(1.15-2.2*c.x*c.x,.75+(.25-edge)*1.6,type)-.35+(lumpy-.6)*1.0),deckComb);
}
float bottom=deckLevel-deckThick-.12*(mid-.5),full=1.-exp(-max(0.,hole+.10*(lumpy-.6))*3.4);
crest=mix(bottom+.10,crest,sqrt(full));bottom+=.22*(1.-full);
float sheet=min(min(crest-p.y,(p.y-bottom)*1.2)*.72,hole*1.1);
float h=max(0.,.16-abs(d-sheet));
d=max(d,sheet)+h*h/.64;
}
if(upC.w>0.){
vec3 f=vec3(p.x,0.,p.z);
float big=n(f+vec3(3.,6.,1.),2.,0.).b,mid=n(f+vec3(8.,2.,5.),5.,0.).b,slow=n(f+vec3(1.,9.,7.),1.,0.).b;
vec2 bent=f.xz+vec2(big,mid)*1.7;
float roll=.5+.5*sin(6.2831853*(bent.x*6.+bent.y*17.)/WIDE+mid*5.);
float cake=textureLod(raw,vec3(bent.x*7.,p.y*.5,bent.y*10.)/WIDE,1.1).r*.56+textureLod(raw,vec3(bent.x*17.,p.y*.5+9.,bent.y*25.)/WIDE,.7).r*.44;
float form=mix(smoothstep(.40,.82,cake),roll*.65+smoothstep(.40,.82,cake)*.35,upRoll);
float hole=(form-.55)*mix(1.5,1.1,upRoll)+(big-.5)*1.9+(slow-.5)*1.5+.5-upA.w;
float full=1.-exp(-max(0.,hole)*3.);
float w1=n(vec3(bent.x,0.,bent.y)+vec3(4.,1.,2.),3.,0.).b,w2=n(vec3(bent.x*1.3,0.,bent.y*2.6)+vec3(2.,8.,3.),4.,0.).b;
float hang=(1.-sqrt(pow(w1-.5,2.)*16.+.30))*.75+(.5+.5*sin(6.2831853*(bent.x*4.-bent.y*13.)/WIDE+w2*9.+big*4.))*.40;
float middle=upA.x+(big-.5)*.35,bottom=middle-upA.y*full*(.30+.70*form)-upA.z*hang*full,top=middle+upA.y*.5*full*(.5+.7*form);
float sheet=min(min(top-p.y,p.y-bottom)*.72,hole*1.1);
float h=max(0.,.16-abs(d-sheet));
d=max(d,sheet)+h*h/.64;
}
float zone=max(abs(p.z-lane.x)-lane.y+.28*(n(p,7.,1.).b-.5),max(lane.z-p.y,p.y-lane.z-2.9));
d=min(d,zone*.9+.02);
o=vec4(clamp(.5+d,0.,1.),0.,0.,1.);
}`,ma=5,ua=`
uniform sampler3D shape;uniform int from;uniform sampler2D below;uniform float columns;out vec4 o;
void main(){
if(from<0){
vec2 uv=gl_FragCoord.xy/columns;int n=textureSize(shape,1).z,split=int(float(n)*${(ma/8).toFixed(4)});float roof=0.,under=float(n+2),top=0.;
for(int k=0;k<n;k++)if(textureLod(shape,vec3(uv,(float(k)+.5)/float(n)),1.).r>.06){
top=float(k+2);if(k<=split)roof=float(k+2);if(k>=split)under=min(under,float(k-1));
}
o=vec4(roof/float(n),1.-under/float(n),top/float(n),1.);return;
}
ivec2 c=ivec2(gl_FragCoord.xy)*2;
vec4 m=vec4(0.);for(int i=0;i<4;i++)m=max(m,texelFetch(below,c+ivec2(i&1,i>>1),from));
o=vec4(m);
}`,da=no+`
uniform int reaches;uniform float layer,columns,rows,thick;uniform vec3 lamp;out vec4 o;
float mass(vec3 p,float lod){
if(p.y>HIGH||p.y<0.)return 0.;
float h=hull(p,lod);if(h<-.07)return 0.;
vec3 k=textureLod(mood,vec3(p.xz/WIDE,p.y/HIGH),0.).rgb;
return smoothstep(-.07,.13,h-.05*(1.-k.r))*mix(.12,1.,k.b*k.b);
}
void main(){
vec3 p=vec3(gl_FragCoord.x/columns*WIDE,layer/rows*HIGH,gl_FragCoord.y/columns*WIDE);
vec3 L=normalize(vec3(lamp.x,max(lamp.y,.012),lamp.z));
float exit=min(26.,(HIGH-p.y)/L.y),od=0.,t=.14,ds=.10;
for(int i=0;i<reaches;i++){
if(t>=exit||od>9.)break;
float w=min(ds,exit-t);
od+=w*mass(p+L*(t+w*.5),clamp(log2(ds/.09),0.,4.));
t+=w;ds*=1.20;
}
float open=0.;
for(int i=0;i<6;i++){
float a=float(i)*1.2566;vec3 v=i==5?vec3(0.,1.,0.):vec3(cos(a)*.80,.60,sin(a)*.80);
float s=.16,k=0.;
for(int j=0;j<4;j++){k+=mass(p+v*s,float(j)*.6)*s*.9;s*=2.1;}
open+=exp(-k*2.6);
}
open/=6.;
float here=mass(p,0.);
float sun=1./(1.+od*6.);
o=vec4(sun,open,here*exp(-od*thick*.10),here);
}`;function Mo(e,se,m,o){let{gl:r}=e,{side:W,tall:Te,glow:xe,rise:te,mood:f}=o,ne=256,g=w=>{let Ae=e.texture(r.TEXTURE_3D,w?r.R16F:r.RG16F,W,W,Te,{wrap:r.REPEAT,mips:w});return r.texParameteri(r.TEXTURE_3D,r.TEXTURE_WRAP_R,r.CLAMP_TO_EDGE),Ae},T=g(!0),b=e.texture(r.TEXTURE_3D,r.RGBA8,xe,xe,te,{wrap:r.REPEAT,mips:!0});r.texParameteri(r.TEXTURE_3D,r.TEXTURE_WRAP_R,r.CLAMP_TO_EDGE);let t=f/4,v=e.texture(r.TEXTURE_3D,r.RGBA8,f,f,t,{wrap:r.REPEAT});r.texParameteri(r.TEXTURE_3D,r.TEXTURE_WRAP_R,r.CLAMP_TO_EDGE);let j=e.texture(r.TEXTURE_2D,r.RGBA8,ne,ne,0,{wrap:r.REPEAT,mips:!0,filter:r.NEAREST});r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST_MIPMAP_NEAREST);let oe=e.program(go,ia,"splat"),$e=e.program(sa,ca,"mood"),be=e.program(Le,la,"settle"),Ee=e.program(Le,fa,"finish"),u=e.program(Le,ua,"cap"),c=e.program(Le,da,"light");function B(w){let Ae=g(!1),Z=e.texture(r.TEXTURE_3D,r.RGBA16F,f,f,t,{wrap:r.REPEAT}),_=8/Te,{lumps:q,count:I}=w;function E(A,he){let ze=8/A,a=Array.from({length:A},()=>[]);for(let x=0;x<I;x++){let L=x*qt;if(q[L+3]<he||he&&q[L+6]<0)continue;let de=q[L],O=q[L+1],re=q[L+2],J=q[L+3],U=q[L+4],z=q[L+5],Q=q[L+6],R=Math.abs(Q),k=J+R,ue=Math.max(0,Math.floor(Math.max(O-U-R,z-R)/ze)),Fe=Math.min(A-1,Math.ceil((O+U+R)/ze)),S=[(de%32+32)%32],X=[(re%32+32)%32];S[0]<k?S.push(S[0]+32):S[0]>32-k&&S.push(S[0]-32),X[0]<k?X.push(X[0]+32):X[0]>32-k&&X.push(X[0]-32);for(let ce=ue;ce<=Fe;ce++)for(let ve of S)for(let me of X)a[ce].push(ve,O,me,J,U,z,Q,q[L+7],q[L+8],q[L+9])}let n=a.reduce((x,L)=>x+L.length,0),p=new Float32Array(n),i=[],l=0;for(let x of a)i.push(l),p.set(x,l),l+=x.length;return{starts:i,buf:e.buffer(r.ARRAY_BUFFER,p),counts:a.map(x=>x.length/qt)}}let M=r.createVertexArray();r.disable(r.DEPTH_TEST),r.disable(r.CULL_FACE),r.disable(r.SCISSOR_TEST),r.depthMask(!1),r.enable(r.BLEND);function F(A,he,ze,a,n){let{starts:p,buf:i,counts:l}=E(a,n),x=qt*4;A.use({side:ze});for(let L=0;L<a;L++){let de=e.frame([[he,L]]);r.viewport(0,0,ze,ze),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT),l[L]&&(r.bindVertexArray(M),r.bindBuffer(r.ARRAY_BUFFER,i),[[0,3,0],[1,4,12],[2,3,28]].forEach(([O,re,J])=>{r.enableVertexAttribArray(O),r.vertexAttribPointer(O,re,r.FLOAT,!1,x,p[L]*4+J),r.vertexAttribDivisor(O,1)}),A.use({level:(L+.5)*8/a}),r.drawArraysInstanced(r.TRIANGLE_STRIP,0,4,l[L])),e.drop(de)}e.scrap(i)}r.blendEquation(r.MAX),F(oe,Ae,W,Te,0),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ONE),F($e,Z,f,t,.1),r.blendEquation(r.FUNC_ADD),r.disable(r.BLEND),r.bindVertexArray(null),r.deleteVertexArray(M);let $=w.deck,P=w.upper,Ve={upA:P?[P.level,P.thick,P.relief,P.open]:[20,0,0,2],upC:P?[P.firm,P.silk,P.body,1]:[0,0,0,0]};for(let A=0;A<t;A++){let he=e.frame([[v,A]]);e.pass(be,he,f,f,{sums:Z,raw:se,side:f,level:(A+.5)*8/t,deckLevel:$.level,deckRelief:$.relief,deckThick:$.thick,deckOpen:$.open,deckFirm:$.firm,deckSilk:$.silk,deckBody:$.body,...Ve}),e.drop(he)}e.free(Z);for(let A=0;A<Te;A++){let he=e.frame([[T,A]]);e.pass(Ee,he,W,W,{lumps:Ae,raw:se,side:W,level:(A+.5)*_,deckLevel:$.level,deckRelief:$.relief,deckThick:$.thick,deckOpen:$.open,deckRoll:$.roll,deckCells:$.cells,deckComb:$.comb??0,...Ve,upRoll:P?.roll??0,even:w.even??0,lane:[32/2,1.05,2.75]}),e.drop(he)}e.mips(T),e.free(Ae);for(let A=0;A<=Math.log2(ne);A++){let he=e.frame([[j,0,A]]),ze=ne>>A;r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,j.id),A&&(r.texParameteri(r.TEXTURE_2D,r.TEXTURE_BASE_LEVEL,A-1),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAX_LEVEL,A-1)),e.pass(u,he,ze,ze,{shape:T,below:A?j:m,from:A?0:-1,columns:ne}),e.drop(he)}r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,j.id),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_BASE_LEVEL,0),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAX_LEVEL,Math.log2(ne))}let C=te,ae;function pe(){C=0}function V(w,Ae){if(C>=te)return!0;ae??=Array.from({length:te},(Z,_)=>e.frame([[b,_]])),c.use({...w,reaches:26,shape:T,columns:xe,rows:te});for(let Z=Math.min(te,C+Ae);C<Z;C++)e.pass(c,ae[C],xe,xe,{shape:T,mood:v,layer:C+.5});return C>=te?(e.mips(b),!0):!1}return{shape:T,light:b,cap:j,mood:v,build:B,relight:pe,shine:V,get done(){return C>=te},CAP:ne}}var io=`
uniform vec3 lampA,lampB;uniform float powerA,powerB,mist,altitude;
const vec3 RAY=vec3(.0058,.0135,.0331),OZ=vec3(.00065,.00188,.000085);
vec3 depths(float h,float mu){
vec3 p=vec3(0.,6360.+h,0.),d=vec3(sqrt(max(0.,1.-mu*mu)),mu,0.);
float b=dot(p,d),c=dot(p,p)-6460.*6460.,t=-b+sqrt(max(0.,b*b-c)),x=0.;vec2 s=vec2(0.);float o=0.;
for(int i=0;i<8;i++){
float a=(float(i)+.5)/8.,w=t*2.*a/8.;x=t*a*a;
float y=max(0.,length(p+d*x)-6360.);
s+=vec2(exp(-y/8.),exp(-y/1.2))*w;o+=max(0.,1.-abs(y-25.)/15.)*w;
}
float close=smoothstep(-.012,.012,mu+sqrt(max(0.,2.*h/6360.)));
return RAY*s.x+.0044*(.6+1.6*mist)*s.y+OZ*o+(1.-close)*50.;
}
`;var Eo=io+`
out vec4 o;
void main(){
vec2 uv=gl_FragCoord.xy/vec2(256.,256.);
float a=(uv.x-.5)*6.2831853,v=uv.y*2.-1.,y=sign(v)*v*v,c=sqrt(max(0.,1.-y*y));vec3 d=vec3(sin(a)*c,y,-cos(a)*c);
float r0=6360.+altitude,b=r0*y,q=b*b-(r0*r0-6460.*6460.),t=-b+sqrt(q),land=b*b-(r0*r0-6360.*6360.);
bool ground=y<0.&&land>0.;
if(ground)t=-b-sqrt(land);
vec3 sum=vec3(0.),od=vec3(0.);float m=.0044*(.6+1.6*mist);
for(int i=0;i<20;i++){
float u=(float(i)+.5)/20.,w=ground?t/20.:t*2.*u/20.,x=ground?t*u:t*u*u;
vec3 p=vec3(0.,r0,0.)+d*x;float r=length(p),h=max(0.,r-6360.);
float rr=exp(-h/8.),mm=exp(-h/1.2);
vec3 ext=(RAY*rr+m*mm*1.1+OZ*max(0.,1.-abs(h-25.)/15.))*w,mid=od+ext*.5;od+=ext;
for(int j=0;j<2;j++){
vec3 L=j==0?lampA:lampB;float P=j==0?powerA:powerB;
if(P<1e-5)continue;
float k=dot(d,L),g=.76;
float pr=.0597*(1.+k*k),pm=.0796*(1.-g*g)*pow(1.+g*g-2.*g*k,-1.5)*.85+.012;
vec3 T=exp(-mid-depths(h,dot(p,L)/r));
vec3 more=exp(-(mid+depths(h,max(.02,dot(p,L)/r+.12))*.45))*.055*smoothstep(-.14,.12,L.y);
sum+=P*w*(RAY*rr*(pr*T+more)+m*mm*(pm*T+more));
}
}
float g=dot(sum,vec3(.2126,.7152,.0722));
sum=mix(sum,g*vec3(.90,1.,1.13),.62*exp(-abs(y+.02)*9.)*smoothstep(.06,.30,lampA.y));
sum*=mix(vec3(1.),vec3(1.07,.93,1.05),smoothstep(.15,.02,abs(lampA.y))*smoothstep(-.2,-.02,lampA.y));
o=vec4(sum,1.);
}`,To=`
uniform sampler2D air;
vec2 sphere(vec3 d){return vec2(atan(d.x,-d.z)*.15915494+.5,.5+.5*sign(d.y)*sqrt(abs(d.y)));}
vec3 airAt(vec3 d){return textureLod(air,sphere(d),0.).rgb;}
`;function _o(e,se,m){let o=6360+se,r=Math.max(-Math.sqrt(2*se/6360)-.004,e),W=o*r,Te=-W+Math.sqrt(W*W-(o*o-6460*6460)),xe=0,te=0,f=0;for(let g=0;g<32;g++){let T=(g+.5)/32,b=Te*2*T/32,t=Te*T*T,v=Math.max(0,Math.sqrt(o*o+t*t+2*o*t*r)-6360);xe+=Math.exp(-v/8)*b,te+=Math.exp(-v/1.2)*b,f+=Math.max(0,1-Math.abs(v-25)/15)*b}let ne=.0044*(.6+1.6*m);return[[.0058,65e-5],[.0135,.00188],[.0331,85e-6]].map(([g,T])=>Math.exp(-(g*xe+ne*te+T*f)))}function Ao(e,se=-1,m=-1){let o=e*2654435761+97>>>0,r=()=>(o=Math.imul(o,1664525)+1013904223>>>0)/4294967296;for(let E=0;E<4;E++)r();let W=(E,M)=>E+(M-E)*r(),Te=E=>(r()*2-1)*E,xe=(E,M,F)=>E+(M-E)*F;se<0&&(se=Math.pow(r(),1.6)),m<0&&(m=r()<.62?r()*.45:W(.45,1));let te=xe(.38,1.95,se)*W(.85,1.15),f=W(.72,1.35),ne=Math.min(4.8,te*xe(.95,2,se)*f*xe(1.08,.72,m)),g=new Float32Array(392),T=0,b=r()*6.2832,t=W(.05,.32)*xe(1,1.5,m),v=Math.cos(b),j=Math.sin(b),oe=W(.55,1),$e=r()*6.2832,be=Math.cos($e),Ee=Math.sin($e);function u(E,M,F,$,P,Ve){T<48&&g.set([E,M,F,$,$*P,Math.max(0,Math.min(1,Ve)),0,0],(2+T++*2)*4)}let c=(E,M)=>{let F=Math.cos(M)*E*te,$=Math.sin(M)*E*te*oe;return[be*F-Ee*$,Ee*F+be*$]},B=r()*6.2832,[C,ae]=c(W(.05,.4),B),pe=W(.3,.95),V=r()<.55,[w,Ae]=c(W(.45,.75),B+3.14+Te(.9)),Z=W(.55,.9);for(let E=0,M=5+Math.round(te*1.5);E<M;E++){let[F,$]=c(E?Math.sqrt((E+.5)/M)*.72:0,E*2.4+$e);u(F,te*.16,$,te*W(.36,.52),W(.42,.62),.35-m*.3)}let _=5+Math.round(te*2.2);for(let E=0;E<_&&T<39;E++){let[M,F]=E?c(Math.pow(E/_,.6)*.86,B+E*2.39996+Te(.5)):[C,ae],$=Math.min(1,Math.hypot(M-C,F-ae)/(te*1.25)),P=V?Math.min(1,Math.hypot(M-w,F-Ae)/(te*.75)):1,Ve=Math.max(Math.pow(1-$*$,pe),Z*Math.pow(1-P*P,pe)),A=E?Math.max(te*.3,ne*Ve*W(.62,1)):ne,he=Math.min(A*.5,te*xe(.46,.24,$)*W(.85,1.2)),ze=m+(M*v+F*j)/te*.35,a=Math.max(1,Math.min(4,Math.round(A/(he*1.35))));for(let n=0;n<a;n++){let p=a>1?n/(a-1):1,i=he*xe(1.12,.86,p)*W(.9,1.12),l=xe(i*.6,A-i*.9,p);u(M+t*v*l+Te(i*.28),l,F+t*j*l+Te(i*.28),i,W(.86,1.05),xe(.55,1.15,p)*(1-ze*.95))}if(A>ne*.55)for(let n=0;n<2;n++){let p=r()*6.2832,i=he*W(.42,.62);u(M+t*v*A+Math.cos(p)*he*.62,A-he*W(.35,.75),F+t*j*A+Math.sin(p)*he*.62,i,1,1.1-ze*.95)}}for(;T<47&&r()<.93;){let E=b+Te(1.1),M=te*W(.75,1.35),F=ne*W(.05,.55),$=te*W(.1,.24);u(Math.cos(E)*M+t*v*F,F,Math.sin(E)*M+t*j*F,$*W(1,1.5),W(.5,.8),.02)}let q=ne*.5+.42;for(let E=0;E<T;E++){let M=(2+E*2)*4;q=Math.max(q,Math.hypot(g[M],g[M+2])+g[M+3]*.95+.16,Math.abs(g[M+1]-ne*.5)+g[M+4]*.95+.2)}let I=q;for(let E=0;E<T;E++){let M=(2+E*2)*4;I=Math.max(I,Math.hypot(g[M],g[M+1]-ne*.5,g[M+2])+g[M+3]*.95+.16)}return g.set([T,te,ne,m,r()*7,r()*7,r()*7,q+.12],0),{data:g,half:q,ball:I,tall:ne,R:te}}var zo=[64,40],ht=[8,6,2],Ht=`
uniform sampler2D seeds;
struct Seed{int n;float R,tall,age;vec3 shift;float wide;};
Seed seedOf(int row){vec4 a=texelFetch(seeds,ivec2(0,row),0),b=texelFetch(seeds,ivec2(1,row),0);return Seed(int(a.x),a.y,a.z,a.w,b.xyz,b.w);}
vec3 boxOf(Seed s){return vec3(s.wide,-.35,s.tall+.55);}
`,pa=`
vec2 bubblesAt(vec3 p,int row,Seed s){
float d=-9.,f=0.,melt=.10*s.R;
for(int i=0;i<s.n;i++){
vec4 a=texelFetch(seeds,ivec2(2+i*2,row),0),b=texelFetch(seeds,ivec2(3+i*2,row),0);
vec3 q=p-a.xyz;float l=length(q/vec3(a.w,b.x,a.w)),e=(1.-l)*min(a.w,b.x);
if(e<d-melt)continue;
float h=clamp(.5+.5*(e-d)/melt,0.,1.);
d=mix(d,e,h)+melt*h*(1.-h);f=mix(f,b.y,h);
}
return vec2(d,f);
}
`,Zt=`
uniform sampler3D blocks;
vec4 blockAt(vec3 p,int row,Seed s,out float out_){
vec3 b=boxOf(s),u=vec3(p.x/b.x*.5+.5,p.z/b.x*.5+.5,(p.y-b.y)/(b.z-b.y)),h=.5/vec3(64.,64.,40.),c=clamp(u,h,1.-h);
out_=length((u-c)*vec3(2.*b.x,2.*b.x,b.z-b.y));
vec3 tile=vec3(row%8,(row/8)%6,row/48);
return textureLod(blocks,(tile+c)/vec3(8.,6.,2.),0.);
}
vec2 bodyAt(vec3 p,int row,Seed s){float o;vec4 b=blockAt(p,row,s,o);return vec2(b.r-o,b.g);}
float inTheWay(vec3 p,vec3 l,int row){
Seed s=seedOf(row);vec3 b=boxOf(s),lo=vec3(-b.x,b.y,-b.x),hi=vec3(b.x,b.z,b.x),v=1./(l+vec3(1e-5)),t0=(lo-p)*v,t1=(hi-p)*v,a=min(t0,t1),c=max(t0,t1);
float near=max(max(a.x,a.y),max(a.z,0.)),far=min(c.x,min(c.y,c.z));if(far<=near)return 0.;
float o;return (1./max(blockAt(p+l*(near+.02),row,s,o).b,.02)-1.)/6.;
}
`,Ro=`
const mat3 TURN=mat3(.00,.80,.60,-.80,.36,-.48,-.60,-.48,.64);
struct Bit{float rho,d,fold,soft;};
uniform float churn;
Bit bitAt(vec3 p,int row,Seed s,float foot,int fine){
vec3 w=p+s.shift;float scale=clamp(s.R,.45,1.3);
w.y-=churn*.22;vec4 slow=textureLod(raw,w/(5.2*scale),1.);
vec3 bent=p+(vec3(slow.b,textureLod(raw,w.zxy/(5.2*scale)+.4,1.).b,textureLod(raw,w.yzx/(5.2*scale)+.7,1.).b)-.5)*vec3(.62,.26*smoothstep(.0,.5,p.y),.62)*scale;
vec2 b=bodyAt(bent,row,s);float d=b.x;
float hem=.04+.10*scale*(slow.b-.42);d=min(d,(p.y-hem)*.85);
float reach=.36*scale;
if(d<-reach-.05)return Bit(0.,d+reach,.6,0.);
w.y-=churn*.55;vec3 q=TURN*w;float lod=log2(max(1.,foot*53./scale));
vec4 a=textureLod(raw,q/(2.05*scale),lod);
float low=1.-smoothstep(.04,.42,p.y/s.tall),patch_=(slow.g-.6)*1.1+(a.b-.5)*1.0;
float firm=clamp(b.y-low*.45+patch_,0.,1.),soft=1.-smoothstep(.12,.66,firm);
float e=d+scale*mix(.42*(a.r-.66)+.10*(a.g-.65),.50*(a.b-.56)+.16*(a.r-.66)-.03,soft);
float fold=mix(a.r,.66,soft*.8);
if(fine>0&&e>-.16*scale){
float l2=log2(max(1.,foot*205./scale)),keep=1.-smoothstep(1.8,4.2,l2);
vec4 c=textureLod(raw,(q-TURN*vec3(0.,churn*.45,0.))/(.56*scale)+vec3(a.b,a.a,a.g)*.05,l2);
e+=scale*mix(.125*(c.g-.65)*mix(.62,1.25,smoothstep(.35,.75,slow.a*.6+a.b*.4)),.30*(c.b-.53)+.17*(c.a-.60),soft)*keep;
fold=mix(fold,mix(c.g,.66,soft),.34*keep);
if(fine>1&&e>-.05*scale){
float l3=log2(max(1.,foot*730./scale)),k3=1.-smoothstep(1.2,3.8,l3);
vec4 g=textureLod(raw,q/(.155*scale)+vec3(c.b,c.a,c.g)*.07,l3);
e+=scale*mix(.026*(g.g-.65),.085*(g.b-.52)+.060*(g.a-.60),soft)*k3;
}
}
e=min(e,(p.y-hem+.035)*1.1+.05*(a.b-.5));
float width=mix(.012,.24*scale,soft*soft)+foot;
float rho=smoothstep(0.,1.,(e+width*.18)/width);
rho*=mix(1.,.05+.30*rho,soft);
return Bit(rho,e,fold,soft);
}
`,Lo=Ht+pa+`
uniform vec3 lamp;uniform int row;uniform float layer;uniform vec2 corner;out vec4 o;
void main(){
Seed s=seedOf(row);vec3 b=boxOf(s),u=vec3((gl_FragCoord.xy-corner)/64.,(layer+.5)/40.);
vec3 p=vec3((u.x*2.-1.)*b.x,mix(b.y,b.z,u.z),(u.y*2.-1.)*b.x);vec2 d=bubblesAt(p,row,s);
float od=0.,at=0.,k_=clamp(s.R,.45,1.3);
for(int k=0;k<9;k++){float l=.045*pow(1.5,float(k))*k_,m=at+l*.5;at+=l;vec3 q=p+lamp*m;if(q.y>s.tall+.5)break;od+=smoothstep(-.10,.16,bubblesAt(q,row,s).x-.04)*smoothstep(-.02,.12,q.y)*l;}
float over=bubblesAt(p+vec3(0.,.30*k_,0.),row,s).x,over2=bubblesAt(p+vec3(0.,.95*k_,0.),row,s).x;
o=vec4(d,1./(1.+6.*od),1.-.52*smoothstep(-.22,.20,over)-.26*smoothstep(-.35,.35,over2));
}`;function Fo(e){return{slope:void 0,lost:void 0,blow:void 0,tune(...se){},run(...se){},at(...se){}}}var So=`
uniform sampler2D sunMap,topMap;uniform vec3 mapAt,mapRight,mapUp,mapLamp;uniform vec2 mapHalf,topAt;uniform float mapOn,mapKind,topHalf;
float cloudAt(vec3 q,float lod){
vec3 r=q-mapAt;vec2 u=vec2(dot(r,mapRight),dot(r,mapUp))/mapHalf,e=smoothstep(1.,.86,abs(u));float in_=e.x*e.y*mapOn;if(in_<=0.)return 0.;
vec4 m=textureLod(sunMap,u*.5+.5,lod);if(m.r<.002)return 0.;
float near=m.g/m.r,far=max(near+.3,m.b/m.r);return m.r*in_*clamp((far-dot(r,mapLamp))/(far-near),0.,1.);
}
float sunAt(vec3 q,float lod){return exp(-6.*cloudAt(q,lod));}
vec2 aboveAt(vec2 x,float lod){vec2 u=(x-topAt)/topHalf,e=smoothstep(1.,.86,abs(u));vec4 m=textureLod(topMap,u*.5+.5,lod);return vec2(m.r*e.x*e.y*mapOn,.5*(m.g+m.b)/max(m.r,1e-3));}
vec3 wingSky(vec3 c,vec3 d,float blur);
`;var ha=70,Jt=2,ba=Math.log(ha/Jt+1),qo=`
uniform sampler2D beam;uniform vec4 beamGrid;uniform vec3 beamDense;uniform mat3 beamAim;uniform vec4 beamLens;
const float BK=${ba.toFixed(6)};
float beamDepth(float z){return ${Jt.toFixed(1)}*(exp(z*BK)-1.);}
float moist(float h){return .06*exp(-max(h,0.)/2.5)+1./(1.+exp((h-1.9)*4.));}
vec4 beamTile(vec2 uv,float slice){vec2 c=clamp(uv*beamGrid.xy,vec2(.5),beamGrid.xy-.5);float w=beamGrid.w,k=max(0.,slice);
return textureLod(beam,(vec2(mod(k,w),floor(k/w))*beamGrid.xy+c)/(beamGrid.xy*vec2(w,ceil(beamGrid.z/w))),0.);}
vec4 beamTo(vec3 d,float t){
if(beamDense.x<=0.)return vec4(0.,0.,0.,1.);
vec3 v=d*beamAim;vec2 uv=((v.xy/max(1e-4,-v.z))-beamLens.zw)/beamLens.xy*.5+.5;
float z=clamp(log(t/${Jt.toFixed(1)}+1.)/BK,0.,1.)*beamGrid.z-1.,i=floor(z);
vec4 a=i<0.?vec4(0.,0.,1.,1.):beamTile(uv,i),b=beamTile(uv,min(i+1.,beamGrid.z-1.)),s=mix(a,b,z-i);
float mu=dot(d,lamp);vec3 sun=mix(sunLow,sunHigh,.35);
vec3 far_=airAt(normalize(vec3(d.x,.05,d.z)));
vec3 c=sun*.0796*((1.15*phase(mu,.68)+.06*phase(mu,.93))*s.r-.22*min(phase(mu,.76),1.5)*s.g)+far_*(.24*s.r+.07*(1.-s.b));
return vec4(c,s.b);
}
`,va=e=>e+`
uniform sampler2D past;uniform mat3 aim,wasAim;uniform vec4 lens,wasLens;uniform vec3 step_;uniform float dice,trust;uniform int looks;out vec4 o;
void main(){
vec2 at=floor(gl_FragCoord.xy),tile=floor(at/beamGrid.xy),cell=at-tile*beamGrid.xy;float slice=tile.x+tile.y*beamGrid.w;
vec2 uv=(cell+.5)/beamGrid.xy;float j=fract(52.9829189*fract(dot(at,vec2(.06711056,.00583715)))+dice),k=fract(j*7.13+dice*3.);
vec3 d=normalize(aim*vec3(((cell+vec2(k,fract(k*5.7+j)))/beamGrid.xy*2.-1.)*lens.xy+lens.zw,-1.));float sum=0.,all_=0.;
for(int i=0;i<looks;i++){
float t=beamDepth((slice+(float(i)+j)/float(looks))/beamGrid.z);vec3 p=eye+d*t;p.y+=t*t*(1.-d.y*d.y)/12742.;
if(p.y<-.02||p.y>9.)continue;
float w=moist(p.y),lit=mapKind>.5?sunAt(p,clamp(log2(t*1.2/beamGrid.x/(2.*mapHalf.x/1024.)),0.,4.)):smoothstep(.14,.9,textureLod(light,vec3(p.xz/WIDE,min(p.y/HIGH,.98)),1.).r);
sum+=w*lit;all_+=w;
}
float v=all_>0.?sum/all_:1.;
if(trust>0.){
vec3 c=normalize(aim*vec3((uv*2.-1.)*lens.xy+lens.zw,-1.)),q=(c*beamDepth((slice+.5)/beamGrid.z)+step_)*wasAim;vec2 was=((q.xy/-q.z)-wasLens.zw)/wasLens.xy*.5+.5;
float z=log(length(q)/${Jt.toFixed(1)}+1.)/BK*beamGrid.z-.5,i=floor(z);
if(q.z<0.&&all(greaterThan(was,vec2(0.)))&&all(lessThan(was,vec2(1.)))){
vec2 e=clamp(was*beamGrid.xy,vec2(.5),beamGrid.xy-.5),all2=beamGrid.xy*vec2(beamGrid.w,ceil(beamGrid.z/beamGrid.w));float a=clamp(i,0.,beamGrid.z-1.),b=clamp(i+1.,0.,beamGrid.z-1.);
float old=mix(textureLod(past,(vec2(mod(a,beamGrid.w),floor(a/beamGrid.w))*beamGrid.xy+e)/all2,0.).r,textureLod(past,(vec2(mod(b,beamGrid.w),floor(b/beamGrid.w))*beamGrid.xy+e)/all2,0.).r,z-i);
v=mix(old,v,all_>0.?.10:1.);
}
}
o=vec4(v,0.,0.,1.);
}`,xa=e=>e+`
uniform sampler2D cells;uniform mat3 aim;uniform vec4 lens;out vec4 o;
void main(){
ivec2 at=ivec2(gl_FragCoord.xy),g=ivec2(beamGrid.xy),tile=at/g,cell=at-tile*g;int w=int(beamGrid.w),slice=tile.x+tile.y*w;
vec3 d=normalize(aim*vec3(((vec2(cell)+.5)/beamGrid.xy*2.-1.)*lens.xy+lens.zw,-1.));
float lit=0.,lack=0.,T=1.,native=1.,from=0.;
for(int i=0;i<=slice;i++){
float to=beamDepth(float(i+1)/beamGrid.z),t=.5*(from+to),ds=to-from,h=eye.y+d.y*t+t*t*(1.-d.y*d.y)/12742.;from=to;
if(h<-.05||h>14.)continue;
float v=texelFetch(cells,ivec2(i%w,i/w)*g+cell,0).r,rho=beamDense.x*moist(h),a=1.-exp(-rho*ds);
lit+=T*native*a*v;T*=1.-a;
float m=.0044*(.6+1.6*mist)*exp(-max(h,0.)/1.2);lack+=native*T*m*ds*(1.-v);native*=exp(-(m*1.1+.012*exp(-max(h,0.)/8.))*ds);
}
o=vec4(lit,lack,T,1.);
}`;function Do(e,se,m){let{gl:o}=e,[r,W,Te]=m.grid,xe=8,te=r*xe,f=W*Math.ceil(Te/xe),ne=e.program(Le,va(se),"beams"),g=e.program(Le,xa(se),"beam sum"),T=[0,1].map(()=>{let be=e.texture(o.TEXTURE_2D,o.R16F,te,f);return{t:be,f:e.frame([[be]])}}),b=e.texture(o.TEXTURE_2D,o.RGBA16F,te,f),t=e.frame([[b]]),v=0,j=0,oe,$e=[r,W,Te,xe];return{values(be,Ee,u){return{beam:b,beamGrid:$e,beamDense:[u,0,0],beamAim:be,beamLens:Ee}},reset(){oe=void 0},draw(be,Ee,u,c){j=(j+.618034)%1;let B=oe?[0,1,2].map(C=>Ee[C]-oe.eye[C]):[0,0,0];Math.hypot(...B)>1.5&&(oe=void 0),e.pass(ne,T[1-v].f,te,f,{...be,eye:Ee,aim:u,lens:c,past:T[v].t,wasAim:oe?.aim??u,wasLens:oe?.lens??c,step_:B,dice:j,trust:oe?1:0,looks:oe?m.looks:m.looks*3}),v=1-v,e.pass(g,t,te,f,{...be,eye:Ee,aim:u,lens:c,cells:T[v].t}),oe={aim:u,lens:c,eye:Ee}}}}var Po=`
uniform int kind;uniform float seed;uniform vec2 size;out vec4 o;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453)*2.-1.;}
float h1(float n){return fract(sin(n*91.345+seed*17.23)*47453.5453);}
float gn(vec2 p){p+=seed*7.31;vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(dot(h2(i),f),dot(h2(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(h2(i+vec2(0,1)),f-vec2(0,1)),dot(h2(i+1.),f-1.),u.x),u.y);}
float fbm(vec2 p){return gn(p)*.55+gn(p*2.03+3.1)*.28+gn(p*4.1+7.7)*.15;}
vec2 curl(vec2 p){const float e=.03;return vec2(gn(p+vec2(0.,e))-gn(p-vec2(0.,e)),gn(p-vec2(e,0.))-gn(p+vec2(e,0.)))/(2.*e);}
float silk(float u,float h,float id,float hard){
float n=0.,f=9.,a=.95;for(int i=0;i<6;i++){if(f>520.)break;n+=gn(vec2(u*f+id*3.7,h*f*.13+id*1.9+float(i)*5.))*a;f*=2.17;a*=.74;}
return exp(n*hard-.16*hard*hard);
}
`,Uo=Po+`
struct Head{vec2 at;float wide,much,shear,life;};
Head headOf(int i){
float a=h1(float(i)+1.),b=h1(float(i)+21.),c=h1(float(i)+41.),d=h1(float(i)+61.),n=float(i);Head h;
if(kind==0){
if(i==0)h=Head(vec2(-.80,.37),.062,2.7,2.5,.98);
else if(i<8){float u=n/8.;h=Head(vec2(-.70+.92*u+.05*a,.40-.50*u*u-.05*u+.05*b),.018+.034*c,.45+.75*d,2.4+1.4*a,.28+.30*b);}
else h=Head(vec2(-.2+.7*a,.42-.2*b),.010+.014*c,.3+.4*d,2.2,.22);}
else if(kind==1){
h=Head(vec2(-.92+.21*n+.09*a,.40-.075*n+.16*(b-.5)),.016+.034*c*c,.8+1.1*d,1.7+.9*a,.40+.36*b);}
else if(kind==2){
h=Head(vec2(-.98+.13*n+.10*a,.40-.60*b),.018+.030*c,.7+.9*d,5.5+3.*a,.26+.20*b);}
else if(kind==3){
if(i<2)h=Head(vec2(-.84+.62*n,.40-.03*n),.040-.008*n,2.1,1.9+.5*n,.86-.12*n);
else h=Head(vec2(-.80+.17*(n-2.)+.06*a,.38-.055*(n-2.)-.10*b),.012+.020*c,.4+.7*d,2.1,.25+.2*b);}
else if(kind==4){
h=Head(vec2(-.93+.085*n+.03*a,.41-.012*n-.07*b),.022+.020*c,.45+.55*d,1.75+.2*a,.62+.26*b);}
else{
h=Head(vec2(-.95+1.65*a,.41-.66*b),.010+.022*c*c,.5+.8*d,1.6+1.8*b,.16+.24*c);}
return h;
}
float ice(float a,float v,float t,float z,float X,Head h,float id){
float g=log(v),w=h.wide,fine=smoothstep(.0,w*5.,z);
float n=fbm(vec2(g*3.6+id*5.7,t*.7+a*.35))*1.25+fbm(vec2(g*10.+id*3.1,t*1.5+a*1.1+id))*.65*fine+gn(vec2(t*2.6+id*9.,g*1.1+a*.4))*.55;
float thread=smoothstep(-.50,.50,n);thread=mix(.16,1.55,thread*thread*(1.4-.4*thread));
float many=exp(-pow((v-.90)/.27,2.))*1.75+.40*exp(-pow((v-.42)/.30,2.));
float left=exp(-pow(z/h.life,2.)*2.5-t*.5),thin=1./(1.+pow(max(0.,X)/(w*8.),1.1));
return exp(-a*a*1.25)*thread*many*smoothstep(1.08,.92,v)*left*thin;
}
float trail(vec2 p,Head h,float id){
float w=h.wide;vec2 r=p-h.at;float z=w*.9-r.y;
r.x-=.46*max(0.,z)*(1.-.35*min(1.,z/h.life));if(r.x<-4.*w||z<-2.5*w||z>h.life*1.1)return 0.;
vec2 q=vec2(r.x+r.y*.9,r.y-w*.2)/vec2(w*1.7,w*1.15);float e=fbm(p*vec2(13.,19.)+id*3.)*2.3+fbm(p*41.+id)*.9;
vec2 y=p+vec2(gn(p*17.+id),gn(p*17.+id+9.))*.030+vec2(gn(p*43.+id),gn(p*43.+id+9.))*.010;
float tangle=.5*(silk(y.x*.9+y.y*.5,y.y*2.-y.x,id+20.,1.05)+silk(y.y*1.1-y.x*.35,y.x*2.,id+30.,1.05));
float sum=smoothstep(1.7,-.6,length(q)-e*.75)*.62*exp(-dot(q,q)*.30)*tangle;
if(z<=0.)return sum*h.much;
const int N=30;float k=h.shear*z*z*.5,start=smoothstep(0.,w*2.2,z);
float far_=smoothstep(.5,2.,k*1.6/w),A=0.,B=0.;
if(far_<1.)for(int j=0;j<N;j++){float v=mix(.12,1.08,(float(j)+.5)/float(N)),a=(r.x-k/v)/w;if(abs(a)<2.3)A+=ice(a,v,z/v,z,r.x,h,id);}
if(far_>0.)for(int j=0;j<N;j++){float a=(float(j)+.5)/float(N)*4.4-2.2,X=r.x-a*w;if(X<=1e-4)continue;float v=k/X;if(v<1.08&&v>.05)B+=ice(a,v,z/v,z,X,h,id);}
float fan=r.x/(w*1.1+k),thread=mix(1.,silk(fan*.24,z*.8,id+40.,1.2),smoothstep(-w,w*2.5,z)*.92);
return (sum*(1.-.35*start)+mix(A*.95,B*1.0,far_)/float(N)*4.1*start*mix(.72,1.,smoothstep(w*2.,w*7.,z))*(thread*.88+.12))*h.much;
}
void main(){
vec2 p=(gl_FragCoord.xy/size*2.-1.)*vec2(1.,.5),r=p;
mat2 lie=mat2(.83,.56,-.56,.83);vec2 q=lie*p;float rough=smoothstep(-.25,.45,gn(q*2.1+40.));
float big=kind==9?.9:kind==10?1.25:kind>5?.55:1.;q+=curl(q*vec2(.9,1.5)+11.)*.055*big;q+=curl(q*vec2(2.1,4.2)+5.)*.017*big;q+=curl(q*vec2(4.6,11.)+2.)*mix(.0022,.0085,rough);q+=curl(q*vec2(12.,29.))*mix(.0006,.0036,rough);q+=curl(q*vec2(30.,74.))*mix(.0002,.0013,rough);
p=q*lie;
float d=0.;int many=kind==0?11:kind==3?9:kind==4?17:kind==5?16:9;
for(int i=0;i<many;i++)d+=trail(p,headOf(i),float(i));
float tear=fbm(q*vec2(2.6,13.)+61.)*.9+fbm(q*vec2(7.,41.)+17.)*.45;if(kind<6)d=max(0.,d*(1.+.30*tear)-.05*smoothstep(.1,-.45,tear)-.008);
vec2 e=smoothstep(vec2(1.,.5),vec2(.80,.37),abs(r));
d*=e.x*e.y;
o=vec4(d,0.,0.,1.);
}`,Co=Po+`
struct Side{float len,flat_,bend,much;};
float wing(vec2 p,vec2 at,float turn,float len,float arch,float w,Side up,Side dn,float much,float id){
float c=cos(turn),s=sin(turn);vec2 r=p-at;
float fine=pow(clamp(1.3/len,1.,8.),.60),tiny=smoothstep(.95,.3,len);
r+=(vec2(gn(p*7.+id*3.),gn(p*7.+id*3.+50.))*.10+vec2(gn(p*19.+id),gn(p*19.+id+50.))*.035+vec2(gn(p*47.+id),gn(p*47.+id+50.))*.010)*tiny;
r=vec2(r.x*c+r.y*s,r.y*c-r.x*s);
float m=r.x/len;r.y-=arch*4.*m*(1.-m);r.y-=gn(vec2(r.x*2.2,id*7.))*.03;
Side a=dn;if(r.y>0.)a=up;float h=sqrt(r.y*r.y+.00005)-.00707,both=smoothstep(-.012,.012,r.y);a.much=mix(dn.much,up.much,both);
r.x+=(gn(r*vec2(5.,7.)+id*9.)*.085+gn(r*vec2(13.,17.)+id)*.030+gn(r*vec2(31.,37.)+id)*.012)*smoothstep(0.,.30,h);h*=1.+gn(r*vec2(5.,6.)+id*5.)*.22;
float u=r.x-a.flat_*(sqrt(h+.0022)-.0469)-a.bend*h*h,v=u/len;if(v<-.05||v>1.05)return 0.;
float ends=smoothstep(-.05,mix(.30,.46,tiny),v+.10*gn(r*vec2(4.,21.)+id*2.)+.05*gn(r*vec2(9.,60.)+id))*smoothstep(1.02,mix(.50,.45,tiny),v)*mix(.45,1.15,smoothstep(-.35,.25,gn(vec2(u*2.6,id*17.))+.4*gn(vec2(u*6.,id*8.))));
float lock=gn(vec2(u*7.,id*3.))*.9+gn(vec2(u*19.,id*5.))*.55,L=a.len*mix(pow(clamp(v*1.35+.24,0.,1.),.60),pow(clamp(v*1.6+.10,0.,1.),.55),tiny)*mix(1.,.55,smoothstep(.6,1.,v))*exp(lock*.75);
float f=h/max(L,.004);if(f>4.5&&h>5.*w)return 0.;
float body=exp(-f*1.9)*smoothstep(1.9,.5,f);
float soft=exp(-f*2.4)*.30+.10*exp(-f*1.1);
float side=(body*silk(u*fine,h*fine,id,1.15+.25*tiny)*(.55+.75*smoothstep(-.35,.45,lock))*.85+soft*(.8+.5*gn(r*vec2(4.,9.)+id)))*a.much;
float W=w*(mix(1.7,.55,tiny)+mix(.05,1.2,tiny)*smoothstep(0.,.35,v))*exp(gn(vec2(r.x*7.,id*11.))*.9),z=h/W,knots=.55+.9*smoothstep(-.3,.45,gn(vec2(r.x*5.,id*13.))+.5*gn(vec2(r.x*17.,id*4.)));
float core=(exp(-z*z*.8)*.55+.45*exp(-sqrt(z*z+.05)*.75))*mix(silk(u*.8*fine,h*1.5*fine,id+3.,.9),silk((r.y*1.1+r.x*.16)*fine,r.x*1.6*fine,id+3.,1.05),.45);
float point=mix(smoothstep(.02,.44,v+.12*gn(vec2(u*5.,id*21.))+.10*gn(r*vec2(3.,34.)+id)),1.,tiny);
return (side*(.45+.55*point)+core*knots*1.15*point)*ends*much;
}
struct Wing{vec2 at;float turn,len,arch,w;Side up,dn;float much,id;};
Wing wingOf(int i){
float n=float(i),k=h1(3.);Wing g;
if(kind==6){
if(i==0)g=Wing(vec2(-.78,-.32+.06*k),.40-.10*k,1.70,.05*k,.026,Side(.42,-.42,-.55,.62),Side(.10,.10,.8,.8),1.0,1.+k*9.);
else g=Wing(vec2(-.30,-.36),.30,1.15,.04,.010,Side(.12,-.35,-.5,.5),Side(.07,.10,.8,.6),.42,15.+k*9.);
}else if(kind==7){
if(i==0)g=Wing(vec2(.86,.16-.10*k),3.30+.16*k,1.80,-.07+.10*k,.014,Side(.10+.10*k,.62,1.2,.55),Side(.44,.56,.7,.62),1.0,2.+k*9.);
else g=Wing(vec2(.40,.20-.34*k),3.36,1.25,.05,.012,Side(.16,.6,1.,.5),Side(.24,.5,1.,.5),.48,12.+k*9.);
}else if(kind==8){
if(i==0)g=Wing(vec2(-.86,.02),-.06,.80,.02,.020,Side(.34,.55,.2,.42),Side(.36,.42,.9,.72),1.1,3.);
else g=Wing(vec2(-.02,.06),-.09,1.05,.03,.022,Side(.40,.65,.2,.45),Side(.40,.45,.9,.75),1.1,4.);
}else{
float a=h1(n+1.),b=h1(n+21.),c=h1(n+41.),e=h1(n+61.);
if(kind==9){
float l=.26+.50*c*c;vec2 at=vec2(-.84+.175*n+.10*a,-.38+.50*b*(1.-l));
g=Wing(at,1.52-(at.x+.05)*.80+.36*(a-.5),l,.12*(b-.5),.012+.010*c,Side(l*(.18+.55*e),.26,.5,.80),Side(l*(.73-.55*e),.26,.5,.80),.60+.60*c,n+5.);
}else{
float l=.18+.34*c*c;
g=Wing(vec2(-.96+.42*mod(n,4.)+.36*a,.40-.21*floor(n/4.)-.14*b),-.42+.8*(e-.5),l,.16*(a-.5),.009+.012*c,Side(l*(.05+.12*e),.35,1.2,.8),Side(l*(.30+.45*b),.42,1.4,.70),.38+.60*e,n+30.);}
}
return g;
}
void main(){
vec2 p=(gl_FragCoord.xy/size*2.-1.)*vec2(1.,.5),r=p;
mat2 lie=mat2(.83,.56,-.56,.83);vec2 q=lie*p;float rough=smoothstep(-.25,.45,gn(q*2.1+40.));
float big=kind==9?.9:kind==10?1.25:kind>5?.55:1.;q+=curl(q*vec2(.9,1.5)+11.)*.055*big;q+=curl(q*vec2(2.1,4.2)+5.)*.017*big;q+=curl(q*vec2(4.6,11.)+2.)*mix(.0022,.0085,rough);q+=curl(q*vec2(12.,29.))*mix(.0006,.0036,rough);q+=curl(q*vec2(30.,74.))*mix(.0002,.0013,rough);
p=q*lie;
float d=0.;int many=kind<9?2:kind==9?10:16;
for(int i=0;i<many;i++){Wing g=wingOf(i);d+=wing(p,g.at,g.turn,g.len,g.arch,g.w,g.up,g.dn,g.much,g.id);}
vec2 e=smoothstep(vec2(1.,.5),vec2(.80,.37),abs(r));
if(kind>5){vec2 far=abs(r)*vec2(1.,2.)+.20*gn(q*vec2(1.7,5.)+71.)+.13*gn(q*vec2(4.,9.)+33.)+.02*gn(q*vec2(9.,40.)+5.);vec2 g=smoothstep(vec2(.99),vec2(.52,.66),far);float keep=g.x*g.y;d=max(0.,d*keep-.05*(1.-keep));}
d*=e.x*e.y;
o=vec4(d,0.,0.,1.);
}`;var Lt=40,Qt=13,Tt=32,Rt=[[6,0,32,11.6,.95],[6,4,29,11.8,.95],[7,0,33,11.8,.95],[7,5,30,12,.95],[8,0,32,11.6,.85],[9,3,18,12.2,.75],[10,0,24,12.4,.85],[10,4,22,12.6,.85],[0,0,30,11.2,.72],[1,1,24,11.6,.85],[2,2,33,11.9,1.05],[3,3,28,11.4,.9]],eo=Rt.length,Gt=[.94,.34];function Io(e,se){let{gl:m}=e,o=se/2,r=e.texture(m.TEXTURE_2D_ARRAY,m.R16F,se,o,eo,{mips:!0,aniso:4}),W=e.program(Le,Uo,"wisps"),Te=e.program(Le,Co,"wings"),xe=new Float32Array(Lt*4),te=new Float32Array(Lt*4),f=new Float32Array(Lt*4),ne=new Uint32Array(Tt*2),g=(T,b,t)=>{let v=Math.imul(T,1597334677)^Math.imul(b,1812015801)^Math.imul(t+7,1798796415);return v=Math.imul(v^v>>>16,1246822519),v=Math.imul(v^v>>>13,1266489917),((v^v>>>16)>>>0)/4294967296};return{picture:r,bake(){m.enable(m.SCISSOR_TEST);for(let T=0;T<eo;T++){let b=e.frame([[r,T]]),t=o/8;for(let v=0;v<o;v+=t)m.scissor(0,v,se,t),e.pass(Rt[T][0]>5?Te:W,b,se,o,{kind:Rt[T][0],seed:Rt[T][1],size:[se,o]}),m.flush();e.drop(b)}m.disable(m.SCISSOR_TEST),e.mips(r)},near(T,b){let v=[],j=Math.floor(T[0]/30),oe=Math.floor(T[2]/30);if(b>0)for(let u=j-4;u<=j+4;u++)for(let c=oe-4;c<=oe+4;c++){if(g(u,c,1)>.27+.6*Math.min(1,b))continue;let B=(u+.1+.8*g(u,c,2))*30-T[0],C=(c+.1+.8*g(u,c,3))*30-T[2],ae=Math.hypot(B,C);if(ae>98||ae<11)continue;let pe=g(u,c,4),V=Math.floor(pe*eo),w=Math.min(1,.45+ae/60),Ae=g(u,c,5),Z=g(u,c,11)<.32,_=Rt[V][2]*(.55+.72*Ae*Ae)*w*(Z?1.3:1),q=Rt[V][3]+2.2*g(u,c,6)+_*.1,I=(g(u,c,7)-.5)*.5,E=Math.cos(I),M=Math.sin(I),F=-C/ae,$=B/ae,P=[F*E-$*M,0,F*M+$*E],Ve=[B*P[2]-C*P[0]>0?P[2]:-P[2],0,B*P[2]-C*P[0]>0?-P[0]:P[0]],A=Math.max(.34,(q-T[1])/ae),he=Math.hypot(1,A),ze=[Ve[0]*A/he,1/he,Ve[2]*A/he],a=P[0]*Gt[0]+P[2]*Gt[1],n=a<0?-1:1,p=Math.max(Rt[V][0]>5?.88:.62,Math.abs(a)),i=(g(u,c,10)-.5)*.34,l=Math.cos(i)/_,x=Math.sin(i)/_,L=Math.min(1,(98-ae)/18)*Math.min(1,(ae-11)/8)*(.7+.45*g(u,c,8))*Math.min(1.2,b)*Rt[V][4]*(Z?.36:1.08)*Math.min(1,Math.abs(a)/.12);v.push({d:ae,at:[B,q-T[1]-ae*ae/12742,C,n*(V+1)],right:[...P.map((de,O)=>(de*l+ze[O]*x)/p),_],up:[...ze.map((de,O)=>de*l-P[O]*x),L]})}let $e=Math.floor(T[0]/Qt),be=Math.floor(T[2]/Qt);if(b>0)for(let u=$e-2;u<=$e+2;u++)for(let c=be-2;c<=be+2;c++){if(g(u,c,21)>.3+.45*Math.min(1,b))continue;let B=(u+.15+.7*g(u,c,22))*Qt-T[0],C=(c+.15+.7*g(u,c,23))*Qt-T[2],ae=Math.hypot(B,C);if(ae>15)continue;let pe=Math.floor(g(u,c,24)*eo),V=5.2+4*g(u,c,25),w=(g(u,c,26)-.5)*.9,Ae=Math.cos(w),Z=Math.sin(w),_=[Gt[0]*Ae-Gt[1]*Z,0,Gt[0]*Z+Gt[1]*Ae],q=g(u,c,27)<.5?-1:1;v.push({d:ae*.5,at:[B,12.6+1.6*g(u,c,28)-T[1],C,pe+1],right:[..._.map(I=>I/V),V],up:[-_[2]*q/V,0,_[0]*q/V,Math.min(1,(15-ae)/5)*(.45+.5*g(u,c,29))*Math.min(1.2,b)*Rt[pe][4]]})}v.sort((u,c)=>c.d-u.d);let Ee=v.slice(-Lt);if(v.length>Lt){let u=v[v.length-Lt-1].d;for(let c of Ee)c.up[3]*=Math.min(1,(u-c.d)/9)}return xe.fill(0),te.fill(0),f.fill(0),Ee.forEach((u,c)=>{xe.set(u.at,c*4),te.set(u.right,c*4),f.set(u.up,c*4)}),ne.fill(0),Ee.forEach((u,c)=>{let B=u.right[3]*u.right[3],C=[[-1,-.5],[1,-.5],[1,.5],[-1,.5]].map(([E,M])=>[u.at[0]+(u.right[0]*E+u.up[0]*M)*B,u.at[2]+(u.right[2]*E+u.up[2]*M)*B]),ae=Math.atan2(C[0][1],C[0][0]),pe=ae,V=ae,w=ae,Ae=0;for(let E=1;E<=4;E++){let M=C[E%4],F=Math.atan2(M[1],M[0]),$=F-pe-2*Math.PI*Math.round((F-pe)/(2*Math.PI));pe+=$,Ae+=$,V=Math.min(V,pe),w=Math.max(w,pe)}let Z=2*Math.PI/Tt,_=Math.floor((V+Math.PI)/Z-.02),q=Math.floor((w+Math.PI)/Z+.02),I=Math.abs(Ae)>1?Tt:Math.min(Tt,q-_+1);for(let E=0;E<I;E++)ne[((_+E)%Tt+Tt)%Tt*2+(c>>5)]|=1<<(c&31)}),{wingAt:xe,wingRight:te,wingUp:f,wingIn:ne,wingCount:Ee.length}}}}var Go=`
uniform highp sampler2DArray wingArt;uniform vec4 wingAt[${Lt}],wingRight[${Lt}],wingUp[${Lt}];uniform highp uvec4 wingIn[${Tt/2}];uniform int wingCount;uniform float ringed,wingTime;
vec3 sunRings(vec3 c,vec3 d){
float apart=acos(clamp(dot(d,lamp),-1.,1.))*57.3,show=ringed*smoothstep(.0,.10,d.y);if(show<=0.||apart>34.)return c;
vec2 q=eye.xz+d.xz*(7.4/max(.05,d.y))-iceDrift;vec4 a=textureLod(ice,q/61.+.2,3.5),b=textureLod(ice,q/19.+.6,3.);
float ice_=smoothstep(.22,.78,a.a*.62+b.a*.38),veil=.34+1.0*ice_*ice_+.45*b.r;
vec3 r=(vec3(apart)-vec3(21.9,22.5,23.1))/vec3(.75,.80,.95);
vec3 wide_=exp(-r*r)*vec3(1.05,.92,.90)+.30*smoothstep(vec3(21.8),vec3(23.4),vec3(apart))*exp(-max(0.,apart-22.)*.30);
return c+sunHigh*.0796*show*veil*(wide_*.29+vec3(1.,.97,.90)*exp(-apart*apart/9.)*.45);
}
vec3 wingSky(vec3 c,vec3 d,float blur){
float mu=dot(d,lamp);
vec3 sun=sunHigh*.0796*(min(3.2,.30*phase(mu,.80)+.45*phase(mu,.25))+.92)*1.30,sky=skyUp*.85;
int part=int(min(${Tt-1}.,(atan(d.z,d.x)/6.2831853+.5)*${Tt}.));uvec4 two=wingIn[part>>1];
for(int w=0;w<2;w++){uint left=(part&1)==0?two[w]:two[w+2];
while(left!=0u){
uint one=left&(~left+1u);left^=one;int i=int(log2(float(one))+.5)+w*32;
vec4 a=wingAt[i],R=wingRight[i],U=wingUp[i];float half_=R.w,k=dot(d,cross(R.xyz,U.xyz));if(abs(k)*half_*half_<.03)continue;
float t=dot(a.xyz,cross(R.xyz,U.xyz))/k;if(t<4.)continue;vec3 q=d*t-a.xyz;vec2 u=vec2(dot(q,R.xyz),dot(q,U.xyz));
if(abs(u.x)>1.||abs(u.y)>.5)continue;
float lod=log2(max(1.,max(pixel,blur)*t/half_*.5*float(textureSize(wingArt,0).x)));
vec2 e=vec2(u.x*sign(a.w)*.5+.5,u.y+.5);
e+=vec2(sin(u.y*8.+wingTime*.021+float(i)),sin(u.x*6.-wingTime*.017+float(i)*2.))*.0045*(1.-u.x*u.x);float layer=abs(a.w)-1.,m=textureLod(wingArt,vec3(e,layer),max(0.,lod-.45)).r;
if(blur<=0.){float around=textureLod(wingArt,vec3(e,layer),lod+2.6).r;m=max(m*.45,m+(m-around)*1.05);}
vec2 l=vec2(dot(lamp,R.xyz)*sign(a.w),dot(lamp,U.xyz))*half_;l/=max(.35,length(l));
float before_=blur>0.?m:textureLod(wingArt,vec3(e+l*vec2(.011,.022),layer),max(lod,2.)).r;
float breath=textureLod(wingArt,vec3(e,layer),max(lod,5.6)).r;vec2 far_=vec2(u.x*sign(a.w)+u.y*.6,u.y*1.7)*half_+vec2(layer*37.+half_*3.,layer*19.);
float moist_=blur>0.?.55:smoothstep(.18,.72,textureLod(ice,far_/71.+.13,5.).a*.7+textureLod(ice,far_/29.+.4,5.).a*.3);
float tau=(m*mix(.62,1.,moist_)*mix(m/(m+.16),1.,moist_)+.26*breath*moist_*moist_)*1.02*U.w*smoothstep(.012,.075,d.y),cover_=1.-exp(-tau);
vec3 lit=sun*mix(1.,.76+.24*exp(-before_*1.0),smoothstep(.1,1.4,m))+sky*(.8+.2*exp(-m));
float away=1.-exp(-t*.0042*(1.+mist));lit=mix(lit,c,away);
c=mix(c,lit,cover_*.97);
}}
return c;
}
`;var _t=no+To+`
uniform sampler2D cap,ice;
uniform vec3 eye;
uniform vec3 lamp,sunLow,sunHigh,skyUp,skyDown;
uniform float mist,time,crisp,rays,pixel,cirrus,night,sheet;
uniform vec2 ends;
uniform vec2 zone;
uniform float fall;
uniform float roof,halo,ceiling;
uniform vec4 bolt;
uniform vec2 iceDrift;
const float CAPS=256.;
vec2 room_=vec2(0.,1e3);
uniform vec4 wallAt[3],wallU[3],wallV[3];uniform vec3 wallEye;
bool behindWall(vec3 d){
for(int i=0;i<3;i++){if(wallAt[i].w<.5)continue;vec3 u=wallU[i].xyz,v=wallV[i].xyz,n=cross(u,v),a=wallAt[i].xyz-wallEye;float k=dot(d,n);if(k==0.)continue;
float t=dot(a,n)/k;if(t<=0.)continue;vec3 q=d*t-a;vec2 e=vec2(dot(q,u),dot(q,v));if(wallAt[i].w>1.5?dot(e,e)<1.:max(abs(e.x),abs(e.y))<1.)return true;}
return false;
}
float phase(float c,float g){return (1.-g*g)*pow(1.+g*g-2.*g*c,-1.5);}
`+So+qo+Go+`
struct Skin{float d,width,fold,body;};
vec3 moodAt(vec3 p){return textureLod(mood,vec3(p.xz/WIDE,p.y/HIGH),0.).rgb;}
Skin skin(vec3 p,float d,float foot,int fine,vec3 k){
const mat3 turned=mat3(.00,.80,.60,-.80,.36,-.48,-.60,-.48,.64);
vec3 q=turned*(p+vec3(0.,-time*.0045,0.));
float lod=log2(max(1.,foot*53.));
vec4 a=textureLod(raw,q/2.37,lod);
float calm=textureLod(raw,p/vec3(9.7,5.,9.7)+.31,1.).b;
float firm=clamp(k.r+(calm-.5)*.9+(a.b-.5)*.5,0.,1.),old=1.-smoothstep(.12,.62,firm),silk=k.g;
float live=crisp*(1.-.88*silk);
float e=d+live*mix(.36*(a.r-.67)+.17*(a.g-.65),.55*(a.b-.55)+.20*(a.r-.67)-.02,old);
float fold=mix(a.r*.55+a.g*.45,.64+.8*(a.b-.5),old);
if(silk>.04){
float s1=textureLod(raw,vec3(p.x*.05+a.b*.02,p.y*.62,p.z*.16),max(0.,lod-1.)).b,s2=textureLod(raw,vec3(p.x*.13,p.y*1.3,p.z*.55),lod).b;
e+=silk*crisp*((s1-.5)*.26+(s2-.5)*.12)*(1.-fall*(1.-smoothstep(.06,.2,k.r)));
fold=mix(fold,.66+(s2-.5)*.35,silk);
}
if(e<-.17*live-.03)fine=0;
if(fine>0){
float lod2=log2(max(1.,foot*205.));
vec4 b=textureLod(raw,q/.623+vec3(a.b,a.a,a.g)*.10,lod2);
float keep=1.-smoothstep(1.6,4.,lod2);
float busy=mix(.30,1.15,smoothstep(.42,.64,a.b*.5+calm*.5));
e+=live*mix(.150*busy*(b.g-.65),.34*(b.b-.52)+.13*(b.a-.62)+.05*(b.g-.65),old)*keep;
fold=mix(fold,fold*.70+mix(b.g,.64+.9*(b.b-.5),old)*.30,keep*(1.-silk));
if(fine>1){
float lod3=log2(max(1.,foot*730.)),near=1.-smoothstep(1.,3.6,lod3);
if(near>0.){
vec4 c=textureLod(raw,(q+time*vec3(.002,-.001,.0016))/.171+vec3(b.b,b.a,b.g)*.16,lod3);
e+=live*mix(.030*busy*(c.g-.65),.10*(c.b-.51)+.050*(c.a-.62),old)*near;
fold=mix(fold,fold*.90+mix(c.g,.64,old)*.10,near*(1.-silk));
float close=1.-smoothstep(.0005,.0016,foot);
if(close>0.){
vec4 h=textureLod(raw,(q+time*vec3(-.003,.002,.001))/.043+vec3(c.b,c.a,c.g)*.25,0.);
e+=live*mix(.0085*(h.g-.65)+.012*(h.b-.52),.034*(h.b-.51)+.018*(h.a-.62),old)*close;
fold=mix(fold,fold*.92+h.g*.08,close*(1.-silk));
}
}
}
}
e-=.10*smoothstep(.015,.13,-d)*(1.-silk);
float body=mix(.05,1.,k.b*k.b);
return Skin(e,mix(.015,.115,old)*(1.-.3*silk)+foot*1.2,fold,body);
}
float threads(vec3 p,vec3 k,float foot){
float rain=(1.-smoothstep(.06,.2,k.r))*smoothstep(.6,.9,k.g)*(1.-smoothstep(6.2,6.5,p.y))*smoothstep(2.2,2.6,p.y);
vec2 h=p.xz+vec2(p.y*.16,p.y*.07);float lod=log2(max(1.,foot*80.));
float s1=textureLod(raw,vec3(h.x*.62,p.y*.045,h.y*.62),lod).b,s2=textureLod(raw,vec3(h.x*1.9,p.y*.07,h.y*1.9),lod+1.).b;
return mix(1.,.12+2.1*smoothstep(.36,.72,s1*.6+s2*.4),rain);
}
float density(Skin s){return smoothstep(-s.width*.55,s.width,s.d)*s.body;}
vec2 span(float dy,float low,float top,float range){
float k=(1.-dy*dy)/12742.,e=eye.y;
float qt=dy*dy-4.*k*(e-top),ql=dy*dy-4.*k*(e-low),st=sqrt(max(0.,qt)),sl=sqrt(max(0.,ql));
if(e>top){
if(dy>=0.||qt<=0.)return vec2(1.,0.);
return vec2(2.*(e-top)/(-dy+st),min(range,ql>0.?2.*(e-low)/(-dy+sl):(-dy+st)/(2.*k)));
}
float up=2.*(top-e)/(dy+st);if(dy+st<1e-6)up=range;
if(e<low){float a=2.*(low-e)/(dy+sl);return dy+sl<1e-6?vec2(1.,0.):vec2(a,min(range,up));}
return vec2(0.,min(range,dy<0.&&ql>0.?2.*(e-low)/(-dy+sl):up));
}
uniform vec2 layerY;uniform float stride;uniform int beams,refine;
const float DENSE=48.;
vec4 march(vec3 d,float jitter,int steps,out float far){
far=80.;
float range=ends.y;vec2 s=span(d.y,layerY.x,layerY.y,range);s=vec2(max(max(s.x,zone.x),room_.x),min(min(s.y,zone.y),room_.y));
vec3 sum=vec3(0.);float T=1.,t=s.x,where_=0.,weight=0.;
float mu=dot(d,lamp),bend=(1.-d.y*d.y)/12742.;
float p0=.76*phase(mu,.74)+.30*phase(mu,-.30)+.16*phase(mu,.93),p1=.62*phase(mu,.42)+.38*phase(mu,-.12),p2=1.;
float front=smoothstep(.35,-.75,mu);
float back=acos(clamp(-mu,-1.,1.));
vec3 ring=vec3(0.);
if(back<.85&&night<.5){
vec3 g1=(back-vec3(.046,.040,.034))/.011,g2=(back-vec3(.084,.074,.063))/.013,bow=(back-vec3(.70,.685,.665))/.045;
ring=1.1*exp(-g1*g1)+.55*exp(-g2*g2)+1.3*exp(-back*back*900.)+.16*exp(-bow*bow);
}
vec3 rim=vec3(.55);
if(halo>0.){
float deg=acos(clamp(mu,-1.,1.))*57.2958;vec3 r=(deg-vec3(22.1,22.45,22.8))/vec3(.85,1.0,1.3);
float level_=exp(-pow((d.y-lamp.y)*34.,2.));
rim+=(exp(-r*r)*.42+step(22.,deg)*exp(-(deg-22.)*.17)*.24-.10*(1.-smoothstep(19.,22.,deg)))*(1.+2.2*level_*exp(-pow((deg-23.)*.5,2.)))+1.6*exp(-deg*.55);
}
if(s.y>s.x){
t+=jitter*max(.02,t*.010);
float last=0.;bool inside=false;
for(int i=0;i<steps;i++){
if(t>=s.y||T<.02)break;
vec3 p=eye+d*t;p.y+=bend*t*t;
float foot=pixel*t;
float least=max((.011+.0044*t)*stride,foot*.8);
float m=hull(p,clamp(log2(foot*8.),0.,2.));
float room=-m-.19*crisp-.03;
if(room>0.){
float go=max(least,room*.86+.02);
if(m<swell+region(p.xz)-.44&&t>1.){
for(int l=5;l>2;l-=2){
float cell=WIDE/CAPS*float(1<<l);vec2 at=p.xz/cell,c=floor(at),f=at-c;
vec2 e=(mix(1.-f,f,lessThan(d.xz,vec2(0.))))*cell/max(abs(d.xz),1e-5);
float run=min(e.x,e.y)+.01,n=CAPS/float(1<<l);
vec3 map=texelFetch(cap,ivec2(mod(c,n)),l).rgb;
float grown=.16*crisp+max(0.,swell+vary*1.6),y2=p.y+(d.y+2.*bend*t+bend*run)*run,least_=min(p.y,y2);
if(least_>map.b*HIGH+grown||(least_>map.r*HIGH+grown&&max(p.y,y2)<(1.-map.g)*HIGH-grown)){go=max(go,run);break;}
}
}
last=t;t+=go;inside=false;continue;
}
float dice=fract(jitter+float(i)*.7548777);
float ds=least*(m>.22?1.9:1.)*(1.+1.4*(1.-T))*(.55+.9*dice);
vec3 kind=moodAt(p);Skin k=skin(p,m,foot,foot<.005?2:foot<.04?1:0,kind);
float rho=density(k);
if(fall>0.&&rho>.0015)rho*=threads(p,kind,foot);
if(rho<=.0015){last=t;inside=false;t+=max(least*(.4+1.2*dice),-k.d*(.46+.3*dice));continue;}
if(!inside){
inside=true;float lo=max(last,s.x),hi=t;
if(hi-lo>.016+foot){
for(int j=0;j<refine;j++){
float mid=.5*(lo+hi);vec3 q=eye+d*mid;q.y+=bend*mid*mid;
if(density(skin(q,hull(q,0.),foot,foot<.04?1:0,kind))>.004)hi=mid;else lo=mid;
}
t=hi;continue;
}
}
float fade=1.-smoothstep(ends.x,ends.y,t);
ds*=T<.10?2.4:T<.3?1.5:1.;
ds*=mix(2.4,1.,smoothstep(.05,.45,k.body));
float a=1.-exp(-rho*DENSE*ds*fade);
vec3 uvw=vec3(p.xz/WIDE,p.y/HIGH);
vec4 l=textureLod(light,uvw,clamp(log2(foot*8.),0.,2.));
float od=(1./max(l.r,.012)-1.)/6.,face=.45;
if(T>.22){
vec3 q=p+lamp*.105;float h2=hull(q,0.);
od+=smoothstep(-.05,.11,h2-.035*crisp*(1.-kind.g))*k.body*.085*(1.-.25*front);
q=p+lamp*.034;Skin n1=skin(q,hull(q,0.),max(foot,.004),foot<.012?1:0,kind);
od+=smoothstep(-.012,.030,n1.d)*n1.body*.050*(1.-.6*front);
face=(m-hull(p+lamp*.13,0.))/.13;
}else od+=rho*.10;
float tau=od*DENSE;
vec3 sun=mix(sunLow,sunHigh,clamp(p.y/7.,0.,1.));
float direct=p0*exp(-tau)+.55*p1*exp(-tau*.38)+.27*p2*exp(-tau*.11)+.08*exp(-tau*.024);
vec4 around=textureLod(light,uvw,2.4),wide_=textureLod(light,uvw,3.8);
float glow=around.b*.5+wide_.b*.5;
float shade=exp(-tau*.10);
float crease=mix(mix(.74,.42,shade),mix(1.04,1.16,shade),smoothstep(.42,.84,k.fold));
crease=mix(crease,.94+.10*(crease-.9),front*.6);
float sky=l.g*crease;
float form=mix(mix(.58,.22,front),mix(1.14,1.06,front),smoothstep(.15,.82,around.g*.55+l.g*.45));
float solid=smoothstep(-.14,.22,hull(p-vec3(0.,.24,0.),1.)),bulge=1.-smoothstep(-.03,.24,hull(p,3.3));
vec3 through=vec3(direct*mix(1.,mix(.60,1.05,solid)*mix(.66,1.07,bulge),.25+.75*front));
if(halo>0.)through=mix(through,rim*exp(-tau*.45),halo*smoothstep(5.6,6.3,p.y));
vec3 c=sun*(through*.0796*form*mix(.60,1.10,smoothstep(-.35,.95,face))*mix(.80,1.06,crease)+glow*.020*crease);
c+=sun*.0796*ring*exp(-tau*.8)*(1.-kind.g)*1.4;
c+=skyUp*(1.-roof*(1.-smoothstep(ceiling-.3,ceiling+.3,p.y)))*(sky*.50+.035)+skyDown*crease*(.05+.15*(1.-l.a));
if(bolt.w>0.){vec3 v=p-bolt.xyz;v.xz-=WIDE*floor(v.xz/WIDE+.5);float r2=dot(v*vec3(1.,.7,1.),v);
c+=vec3(.62,.72,1.10)*bolt.w*(exp(-r2*.42)*.75+exp(-r2*.09)*.20)*(.45+.55*crease);}
float w=T*a;
sum+=w*c;where_+=w*t;weight+=w;T*=1.-a;
t+=ds;
}
}
T=max(0.,(T-.021)/.979);
float path=weight>1e-3?where_/weight:80.;
if(weight>1e-3)far=path;
float h1=eye.y+d.y*path+bend*path*path;
vec2 e0=exp(-max(0.,eye.y)*vec2(.125,.8333)),e1=exp(-max(0.,h1)*vec2(.125,.8333));
vec2 mean=abs(h1-eye.y)<.05?e0:(e0-e1)/(vec2(.125,.8333)*(h1-eye.y));
vec3 ext=(vec3(.0058,.0135,.0331)*mean.x+.0048*(.6+1.6*mist)*mean.y+.0016*mist)*path;
vec3 keep=exp(-ext);
vec3 haze=airAt(normalize(vec3(d.x,max(d.y,.012),d.z)));
haze=mix(haze,airAt(vec3(d.x,.06,d.z)),.35);
sum=sum*keep+weight*haze*(1.-keep);
if(beamDense.x>0.){vec4 b=beamTo(d,path);sum=sum*b.a+weight*b.rgb;}
else if(rays>0.){
float from=zone.x,reach=max(0.,min(min(weight>.5?path:34.,34.),zone.y)-from),lit=0.,n=float(beams);
for(int i=0;i<beams;i++){
float u=(float(i)+jitter)/n,x=from+u*u*reach;vec3 p=eye+d*x;p.y+=bend*x*x;
if(p.y>HIGH||p.y<0.)continue;
float v=textureLod(light,vec3(p.xz/WIDE,p.y/HIGH),1.).r;
lit+=smoothstep(.18,.95,v)*exp(-p.y*.34)*2.*u;
}
sum+=mix(sunLow,sunHigh,.3)*lit/n*reach*rays*(.0016+.0040*mist)*(.0796*phase(mu,.72)*.8+.012);
}
return vec4(sum,T);
}
vec3 beyond(vec3 d,bool disc){
vec3 c=airAt(d);float reach_=70.;
float mu=dot(d,lamp),k=(1.-d.y*d.y)/12742.;
float drop=d.y*d.y-4.*k*eye.y;
if(d.y<0.&&drop>0.){
reach_=2.*eye.y/(-d.y+sqrt(drop));
}
c*=1.-.30*roof*(1.-smoothstep(-.02,.10,d.y))*step(d.y,.1);
if(d.y>.0||eye.y<9.){
float hi=11.2-eye.y,t=2.*hi/(d.y+sqrt(d.y*d.y+4.*k*hi));
if(cirrus>0.&&t<260.&&d.y>-.02){
vec2 q=eye.xz+d.xz*t-iceDrift;
float px=pixel*t*1.3;
vec2 g=textureLod(ice,q/47.,log2(max(1.,px*21.8))).rg;
vec2 f=textureLod(ice,q/17.3+.37,log2(max(1.,px*59.))).rg;
vec2 h=textureLod(ice,q/6.1+.61,log2(max(1.,px*168.))).rg;
float v=g.g*(.05+1.05*f.r*(.30+1.2*h.r))+g.r*f.g*.40*(.25+1.2*h.r);
v=1.-exp(-v*cirrus*1.35);
vec3 lit=sunHigh*.0796*(.55*phase(mu,.80)+.45*phase(mu,.1)+.42)*1.05+skyUp*.6;
float away=1.-exp(-t*.0062*(1.+mist));
c=mix(c,mix(lit,c,away),v*.86*smoothstep(-.02,.05,d.y));
}
}
if(sheet>0.&&d.y>.0){
float hi=7.9-eye.y,t=2.*hi/(d.y+sqrt(d.y*d.y+4.*k*hi));
if(hi>0.&&t<150.){
vec2 q=eye.xz+d.xz*t-iceDrift*.6;float px=pixel*t*1.2;
vec2 warp=vec2(textureLod(ice,q/61.,4.5).a,textureLod(ice,q/61.+.43,4.5).a)-.5;
float where_=textureLod(ice,q/97.,4.).a*.5+textureLod(ice,q/37.,3.).a*.5;
float patch_=smoothstep(.0,.42,where_-mix(.80,.38,sheet));
float cells=textureLod(ice,q/6.3+warp*.10,log2(max(1.,px*162.))+1.6).b,small=textureLod(ice,q/2.7+warp*.2,log2(max(1.,px*380.))+1.8).b;
float ahead=textureLod(ice,(q+normalize(lamp.xz+1e-4)*.22)/6.3+warp*.10,log2(max(1.,px*162.))+1.).b;
float side=clamp((cells-ahead)*1.5,-.6,.6)*exp(-px*px*30.);
float row=.5+.5*sin(q.x*3.1+q.y*5.4+warp.y*14.+cells*1.5);row=mix(.5,row,exp(-px*px*9.));
float puff=max(0.,cells*.62+small*.32+row*.20-mix(.86,.20,patch_)),thick=puff*puff*3.4*smoothstep(0.,.3,patch_)+.05*patch_*patch_;
vec3 lit=sunHigh*.0796*((.55*phase(mu,.78)+.42*phase(mu,.35))*exp(-thick*.9)+(.66+.50*exp(-thick*1.3))*(1.+.55*side))+skyUp*.5;
float cover_=(1.-exp(-thick*2.0))*smoothstep(.0,.05,d.y),away=1.-exp(-t*.0085*(1.+mist));
c=mix(c,mix(lit,c,away),cover_*.94);
}
}
if(d.y>-.03){if(ringed>0.)c=sunRings(c,d);if(wingCount>0&&d.y>.0)c=wingSky(c,d,0.);}
{vec4 b=beamTo(d,reach_);c=c*b.a+b.rgb;}
if(false){
vec3 a=abs(d),q=a.x>a.y&&a.x>a.z?d.yzx/a.x:a.y>a.z?d.zxy/a.y:d.xyz/a.z;
vec2 g=q.xy*150.,id=floor(g);vec3 r=fract(sin(vec3(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(419.2,371.9))))*43758.545);
float s=length(fract(g)-.2-.6*r.xy),b=pow(r.z,34.);
c+=night*b*.10*exp(-s*s*90.)*mix(vec3(.7,.82,1.1),vec3(1.1,.9,.75),r.x)*smoothstep(-.03,.18,d.y);
}
if(disc){
float a=acos(clamp(mu,-1.,1.));
float size=mix(.0052,.0085,night);
vec3 col=sunHigh*exp(-vec3(.0058,.0135,.0331)*2.);
c+=col*(1.-smoothstep(size*.86,size,a))*mix(26.,3.2,night)*(d.y>-.036?1.:0.);
float low_=1.-smoothstep(.02,.30,lamp.y);
c+=col*(.070*exp(-a*38.)+mix(.010,.034,low_)*exp(-a*9.)+low_*.010*exp(-a*3.2));
}
return c;
}
`,Bo=_t+`
layout(location=0) out vec4 o;layout(location=1) out vec4 f;
uniform mat3 aim;uniform vec4 lens;uniform vec2 grid,offset;uniform float spin,hide;uniform int steps;
uniform sampler2D front,before,beforeRange;
void main(){
vec2 ndc=((floor(gl_FragCoord.xy)*grid.x+offset+.5)/lensSize)*2.-1.;
vec3 d=normalize(aim*vec3(ndc*lens.xy+lens.zw,-1.));
float j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))+spin);
if(hide>0.&&max(texture(front,ndc*.5+.5).a,texture(front,ndc*.5+.5+4./lensSize).a)<.012){o=texture(before,ndc*.5+.5);f=vec4(texture(beforeRange,ndc*.5+.5).r,0.,0.,1.);return;}
float far;o=march(d,j,steps,far);f=vec4(far,0.,0.,1.);
}`.replace("uniform mat3 aim","uniform vec2 lensSize;uniform mat3 aim"),Oo=`
layout(location=0) out vec4 o;layout(location=1) out vec4 f;
uniform sampler2D fresh,range,old,oldRange;
uniform vec2 lensSize,small,offset;uniform float grid;uniform mat3 aim;uniform vec4 lens;
uniform mat3 wasAim;uniform vec4 wasLens;uniform vec3 step_;uniform float trust,still,leak;
vec4 crisp(sampler2D s,vec2 uv,vec2 size){
vec2 p=uv*size,c=floor(p-.5)+.5,x=p-c,a=x*(-.5+x*(1.-.5*x)),b=1.+x*x*(-2.5+1.5*x),e=x*(.5+x*(2.-1.5*x)),g=x*x*(-.5+.5*x);
vec2 m=b+e,u=(c+e/m)/size,l=(c-1.)/size,h=(c+2.)/size;
vec4 r=textureLod(s,vec2(u.x,u.y),0.)*m.x*m.y+textureLod(s,vec2(l.x,u.y),0.)*a.x*m.y+textureLod(s,vec2(h.x,u.y),0.)*g.x*m.y+textureLod(s,vec2(u.x,l.y),0.)*m.x*a.y+textureLod(s,vec2(u.x,h.y),0.)*m.x*g.y;
r/=m.x*m.y+(a.x+g.x)*m.y+m.x*(a.y+g.y);
ivec2 i=ivec2(c-.5),k=ivec2(size)-1;vec4 p0=texelFetch(s,clamp(i,ivec2(0),k),0),p1=texelFetch(s,clamp(i+ivec2(1,0),ivec2(0),k),0),p2=texelFetch(s,clamp(i+ivec2(0,1),ivec2(0),k),0),p3=texelFetch(s,clamp(i+1,ivec2(0),k),0);
return clamp(r,min(min(p0,p1),min(p2,p3)),max(max(p0,p1),max(p2,p3)));
}
void main(){
ivec2 at=ivec2(gl_FragCoord.xy);int k=int(grid);ivec2 cell=at/k,top=ivec2(small)-1;cell=min(cell,top);
bool mine=all(equal(at-cell*k,ivec2(offset)));
vec4 now=texelFetch(fresh,cell,0);float far=texelFetch(range,cell,0).r;
vec2 uvSmall=((gl_FragCoord.xy-offset-.5)/grid+.5)/small;
vec4 soft=mine?now:textureLod(fresh,uvSmall,0.);
vec4 m1=vec4(0.),m2=vec4(0.),lo=vec4(1e9),hi=vec4(-1e9);float close=1e9;
for(int i=0;i<9;i++){
ivec2 c=clamp(cell+ivec2(i%3,i/3)-1,ivec2(0),top);vec4 v=texelFetch(fresh,c,0);
m1+=v;m2+=v*v;lo=min(lo,v);hi=max(hi,v);close=min(close,texelFetch(range,c,0).r);
}
m1/=9.;m2=sqrt(max(vec4(0.),m2/9.-m1*m1));
vec2 ndc=gl_FragCoord.xy/lensSize*2.-1.;
vec3 d=aim*vec3(ndc*lens.xy+lens.zw,-1.);d=normalize(d);
vec3 q=(d*min(far,close*1.6)+step_)*wasAim;
vec2 prev=((q.xy/-q.z)-wasLens.zw)/wasLens.xy*.5+.5;
bool ok=trust>0.&&q.z<0.&&all(greaterThan(prev,vec2(0.)))&&all(lessThan(prev,vec2(1.)));
if(!ok){o=soft;f=vec4(far,mine?1.:0.,0.,1.);return;}
vec2 shift=abs(prev*lensSize-gl_FragCoord.xy);
vec4 past=max(vec4(0.),max(shift.x,shift.y)<.004?texelFetch(old,at,0):crisp(old,prev,lensSize));
float age=textureLod(oldRange,prev,0.).g;
float slack=mix(1.35,2.6,still);
vec4 a=min(lo,m1-m2*slack),b=max(hi,m1+m2*slack);
vec4 held=clamp(past,a,b);
float most=mix(14.,40.,still);age=min(age+(mine?1.:0.),most);
age*=1.-.75*smoothstep(.0,.5,length((held-past).rgb)/(.02+length(past.rgb)));
if(mine)age=max(age,1.);
float w=mine?1./age:.6*exp(-age*2.2)+leak;
o=mix(held,soft,clamp(w,0.,1.));f=vec4(far,age,0.,1.);
}`,Wo=_t+`
layout(location=0) out vec4 o;uniform vec2 size;uniform int steps;uniform float gain,herds;uniform sampler2D herd;
void main(){
vec2 uv=gl_FragCoord.xy/size;float a=(uv.x-.5)*6.2831853,v=uv.y*2.-1.,y=sign(v)*v*v,c=sqrt(max(0.,1.-y*y));
vec3 d=vec3(sin(a)*c,y,-cos(a)*c);float far;
float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
vec4 s;
if(herds>0.){
float k=mod(floor(a/1.5707963+.5),4.),b=a-k*1.5707963;vec2 q=vec2(tan(b),y/max(1e-3,c*cos(b))/1.4);
s=abs(q.y)<1.?textureLod(herd,vec2((k+clamp(q.x*.5+.5,.003,.997))*.25,q.y*.5+.5),0.):vec4(0.,0.,0.,1.);s=mix(vec4(0.,0.,0.,1.),s,smoothstep(1.,.85,abs(q.y)));
}else s=march(d,j,steps,far);
o=vec4(max(vec3(0.),beyond(d,false)*s.a+s.rgb)*gain,s.a);
}`,Xo=_t+`
out vec4 o;uniform sampler2D view,card,herd;uniform float cards,herds,views;uniform sampler2D soft;uniform float softs;uniform mat3 aim;uniform vec4 lens;uniform vec2 lensSize;uniform float gain;
void main(){
vec2 n=gl_FragCoord.xy/lensSize*2.-1.;vec3 d=normalize(aim*vec3(n*lens.xy+lens.zw,-1.));if(d.y<-.03){o=vec4(0.,0.,0.,1.);return;}
vec4 v=views>0.?texelFetch(view,ivec2(gl_FragCoord.xy),0):vec4(0.,0.,0.,1.);
if(cards>0.&&v.a>.004){vec4 w=texelFetch(card,ivec2(gl_FragCoord.xy),0);v=vec4(v.rgb+w.rgb*v.a,v.a*w.a);}
if(herds>0.&&v.a>.004){vec4 w=texelFetch(herd,ivec2(gl_FragCoord.xy),0);v=vec4(v.rgb+w.rgb*v.a,v.a*w.a);}
vec3 c=v.rgb;if(v.a>.004)c+=beyond(d,false)*v.a;
float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
c=c*gain;if(softs>0.){vec4 b=textureLod(soft,gl_FragCoord.xy/lensSize,0.);c=c*b.a+b.rgb;}
o=vec4(max(vec3(0.),c*(1.+g*.012)),v.a);
}`;var ya=`
uniform sampler3D raw;
uniform vec3 lamp,sunLow,sunHigh,skyUp,skyDown;uniform vec4 others[4];
`+Ht+Zt+Ro+`
float sunLeft(vec3 p){float od=0.;for(int k=0;k<4;k++){if(others[k].w<.5)break;
od+=inTheWay(p-others[k].xyz,lamp,int(others[k].w)-1)*exp(-length(others[k].xyz)/7.);}return mix(.16,1.,exp(-od*4.5));}
float lobe(float c,float g){return (1.-g*g)*pow(1.+g*g-2.*g*c,-1.5);}
const float THICK=52.;
vec4 lookAt(vec3 ro,vec3 d,int row,Seed s,float from,float to,float foot0,float dice,int steps,out float far){
float mu=dot(d,lamp),T=1.,t=from,sumW=0.,where_=0.;vec3 sum=vec3(0.);
float p0=.76*lobe(mu,.74)+.30*lobe(mu,-.30)+.16*lobe(mu,.93),p1=.62*lobe(mu,.42)+.38*lobe(mu,-.12);
float scale=clamp(s.R,.45,1.3),last=from,nook=1.,sunned=1.;int seen=0;bool inside=false;vec3 outward=normalize(lamp-d+vec3(0.,.6,0.));t+=dice*.03;
for(int i=0;i<steps;i++){
if(t>=to||T<.02)break;
vec3 p=ro+d*t;float foot=foot0*t;Bit b=bitAt(p,row,s,foot,2);
if(b.rho<.002){last=t;inside=false;t+=max(.012+foot,-b.d*.62);continue;}
float jit=fract(dice+float(i)*.7548777),scrap=1.;
if(!inside){inside=true;float lo=last,hi=t;for(int j=0;j<4;j++){float m=.5*(lo+hi);if(bitAt(ro+d*m,row,s,foot,2).rho>.002)hi=m;else lo=m;}
float leap=jit*mix(.018,.045,b.soft);t=hi+leap;p=ro+d*t;b=bitAt(p,row,s,foot,2);
if(b.rho<.002){t=hi+.0015;p=ro+d*t;b=bitAt(p,row,s,foot,2);if(b.rho<.002){last=t;continue;}scrap=min(1.,leap/.018*.5);}}
float jit2=fract(jit+.381966),ds=mix(.018,.045,b.soft)*(.6+.8*jit2)*(T<.25?2.:1.)*scrap;
float od=0.,at=0.;
for(int k=0;k<3;k++){
float l=.026*pow(1.95,float(k))*scale,m=at+l*(.35+.3*jit);at+=l;
vec3 q=p+lamp*m;if(q.y>s.tall+.6)break;
od+=(k<2?bitAt(q,row,s,max(foot,.006*float(k+1)),k==0?1:0).rho:smoothstep(-.10,.16,bodyAt(q,row,s).x-.05))*l;
}
float o1,o2;vec4 beyond_=blockAt(p+lamp*at,row,s,o1),here_=blockAt(p,row,s,o2);
od+=o1>.02?0.:(1./max(beyond_.b,.02)-1.)/6.;
float tau=od*THICK;
float direct=p0*exp(-tau)+.62*p1*exp(-tau*.34),glow=.40*exp(-tau*.10)+.30*exp(-tau*.022);
float open=here_.a;
float crease=mix(mix(.70,1.06,smoothstep(.40,.80,b.fold)),1.,b.soft*.75);
float deep_=mix(smoothstep(-.12,.26,here_.r/scale),.35,b.soft*.6);
float depth_=1.-exp(-max(0.,b.d)*18.);
float build=mix(1.,mix(.35,1.34,depth_),(1.-b.soft*.7)*mix(1.,.35,smoothstep(.1,.9,mu)));
if(T>.35){float far_=.15*scale;nook=clamp(-bitAt(p+outward*far_,row,s,.012,1).d/far_,0.,1.);}
float free_=mix(1.,mix(.60,1.10,nook),1.-b.soft*.6);
if(seen++%4==0)sunned=sunLeft(p);
vec3 sun=mix(sunLow,sunHigh,clamp((p.y+.95)/7.,0.,1.))*sunned;
vec3 c=sun*.0796*(direct*mix(1.,build,.75)*mix(1.,free_,.5)*mix(.80,1.05,crease)*mix(1.06,.86,deep_)+build*free_*glow*mix(1.18,.55,deep_)*mix(.7,1.04,crease))+skyUp*(.58*mix(1.,free_,.6)*open*crease*mix(1.12,.62,deep_)+.10)*mix(.62,1.,smoothstep(.0,.55*scale,p.y))+skyDown*(.08+.16*(1.-smoothstep(0.,.8,p.y)));
float a=1.-exp(-b.rho*THICK*ds),w=T*a;
sum+=w*c;where_+=w*t;sumW+=w;T*=1.-a;t+=ds;
}
T=max(0.,(T-.02)/.98);far=sumW>1e-3?where_/sumW:0.;
return vec4(sum,T);
}`,wa=ya+`
layout(location=0) out vec4 o;layout(location=1) out vec4 f;
uniform vec3 eye,mid,side,upward,away;uniform vec2 corner,card,pick;uniform float half_,spin,stride_;uniform int row,steps;
void main(){
vec2 q=(floor(gl_FragCoord.xy-corner)*stride_+pick+.5)/card*2.-1.;Seed s=seedOf(row);
vec3 to=mid+(side*q.x+upward*q.y)*half_-eye;float L=length(to);vec3 d=to/L;
float b=dot(mid-eye,d),r=half_*1.45,c=b*b-dot(mid-eye,mid-eye)+r*r;
if(c<=0.){o=vec4(0.,0.,0.,1.);f=vec4(0.);return;}
c=sqrt(c);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+spin),far;
o=lookAt(eye,d,row,s,max(0.,b-c),b+c,2.*half_/card.x/L,j,steps,far);
float rim=(1.-smoothstep(.93,1.,abs(q.x)))*(1.-smoothstep(.95,1.,abs(q.y)));o=mix(vec4(0.,0.,0.,1.),o,rim);
f=vec4(o.a>.985?0.:dot(eye+d*far-mid,away),0.,0.,1.);
}`,ka=`
layout(location=0) in vec4 mid;
layout(location=1) in vec4 was;
layout(location=2) in vec4 slot;
layout(location=3) in vec4 tone;
uniform mat3 aim;uniform vec4 lens;
out vec3 ray;flat out vec3 tint;flat out float lift;flat out vec4 m;flat out vec4 w;flat out vec4 s;
void main(){
vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;m=mid;w=was;s=slot;tint=tone.rgb;lift=tone.w;
vec3 d=normalize(mid.xyz),right=normalize(vec3(-d.z,0.,d.x)),up=cross(right,d);
ray=mid.xyz+(right*q.x+up*q.y)*mid.w*1.02;vec3 v=ray*aim;
gl_Position=vec4((v.xy+lens.zw*v.z)/lens.xy,0.,-v.z);
}`,ga=_t+Ht+Zt+`
in vec3 ray;flat in vec3 tint;flat in float lift;flat in vec4 m;flat in vec4 w;flat in vec4 s;out vec4 o;
uniform sampler2D card,deep;uniform vec2 atlas;uniform float gain;
void main(){
vec3 d=normalize(ray),e1=-m.xyz,e0=w.xyz;if(behindWall(d))discard;
vec3 away=normalize(-e0),side=normalize(vec3(-away.z,0.,away.x)),up=cross(side,away),rise=vec3(0.,lift,0.);
float da=dot(d,away),D=length(e0),z=0.;vec2 q=vec2(0.);vec3 p;
{vec3 r=e1+d*(-dot(e1,away))/max(da,.15)-rise-e0;q=vec2(dot(r,side),dot(r,up))*D/max(dot(r,away),.1)/-s.w;
if(textureLod(card,(s.xy+(clamp(q,-.93,.93)*.5+.5)*s.z)/atlas,3.).a>.9985)discard;}
for(int i=0;i<6;i++){
p=e1+d*(z-dot(e1,away))/max(da,.15);
vec3 r=p-rise-e0;q=vec2(dot(r,side),dot(r,up))*D/max(dot(r,away),.1)/-s.w;
float g=textureLod(deep,(s.xy+(clamp(q,-.985,.985)*.5+.5)*s.z)/atlas,0.).r;z=mix(z,g,i<4?1.:.5);
}
if(max(abs(q.x),abs(q.y))>.99)discard;
vec2 uv=(s.xy+(q*.5+.5)*s.z)/atlas;vec4 v;
v=textureLod(card,uv,clamp(log2(pixel*length(m.xyz)/(2.*-s.w/s.z)),0.,2.5));
if(v.a>.996)discard;v=vec4(v.rgb*v.rgb*4./gain*tint,v.a);
float path=length(ray);vec3 r=ray/path;float h1=eye.y+ray.y+path*path/12742.;
vec2 f0=exp(-max(0.,eye.y)*vec2(.125,.8333)),f1=exp(-max(0.,h1)*vec2(.125,.8333));
vec2 mean=abs(h1-eye.y)<.05?f0:(f0-f1)/(vec2(.125,.8333)*(h1-eye.y));
vec3 keep=exp(-(vec3(.0058,.0135,.0331)*mean.x+.0048*(.6+1.6*mist)*mean.y+.0016*mist)*path);
vec3 haze=mix(airAt(normalize(vec3(r.x,max(r.y,.012),r.z))),airAt(vec3(r.x,.06,r.z)),.35);
vec3 c=v.rgb*keep+(1.-v.a)*haze*(1.-keep);vec4 b=beamTo(r,path);
o=vec4((c*b.a+(1.-v.a)*b.rgb)*w.w,mix(1.,v.a,w.w));
}`,Ma=`layout(location=0) in vec4 spot;layout(location=1) in vec4 one;uniform vec2 half_;out vec2 q;flat out vec4 c;
void main(){q=spot.xy+(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*spot.w;c=one;gl_Position=vec4(q/half_,0.,1.);}`,Ea=Ht+Zt+`in vec2 q;flat in vec4 c;out vec4 o;uniform sampler3D raw;uniform vec3 right,upward,lamp;
void main(){
int row=int(c.w);Seed s=seedOf(row);vec3 p=right*q.x+upward*q.y-c.xyz,b=boxOf(s),v=1./(lamp+vec3(1e-5)),t0=(vec3(-b.x,b.y,-b.x)-p)*v,t1=(vec3(b.x,b.z,b.x)-p)*v,l=min(t0,t1),h=max(t0,t1);
float near=max(l.x,max(l.y,l.z)),far=min(h.x,min(h.y,h.z)),ds=(far-near)/16.,od=0.,from=1e3,to=0.;if(far<=near)discard;
for(int i=0;i<16;i++){float t=near+(float(i)+.5)*ds,k;vec3 x=p+lamp*t;vec4 m=blockAt(x,row,s,k);
vec4 n=textureLod(raw,(x+s.shift)/(1.25*clamp(s.R,.45,1.3)),1.),n2=textureLod(raw,(x+s.shift)/.41,1.);
float e=(n.b-.52)*.46+(n2.b-.52)*.22;float a=smoothstep(-.02,.10,m.r-k-.045+e*mix(1.15,.62,smoothstep(.15,.6,m.g)))*smoothstep(-.02,.10,x.y)*mix(.25,1.,smoothstep(.15,.6,m.g));od+=a*ds;if(a>.15){from=min(from,t);to=t;}}
if(od<.003||from>999.)discard;o=vec4(od,od*(from-ds),od*(to+ds),1.);
}`,Ta=`uniform sampler2D card,deep;uniform vec2 from;layout(location=0) out vec4 o;layout(location=1) out vec4 f;
void main(){ivec2 p=ivec2(gl_FragCoord.xy+from);o=texelFetch(card,p,0);f=vec4(texelFetch(deep,p,0).r,0.,0.,1.);}`,_a="uniform sampler2D card;out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy)*2;o=.25*(texelFetch(card,p,0)+texelFetch(card,p+ivec2(1,0),0)+texelFetch(card,p+ivec2(0,1),0)+texelFetch(card,p+ivec2(1,1),0));}",Aa=`uniform sampler2D a,b,oldC,oldD;uniform vec2 corner,was_,pick;uniform float gain,mine,rest_,size,room,made,stride_,lift;uniform vec3 e0,e1,side1,up1;uniform float half1;
layout(location=0) out vec4 o;layout(location=1) out vec4 f;
vec4 code(vec4 v){return vec4(sqrt(clamp(v.rgb*gain*.25,0.,1.)),v.a);}
void main(){
vec2 at=gl_FragCoord.xy-corner;ivec2 p=ivec2(at*made);bool own=true;vec4 lo,hi;
if(stride_<1.5){o=code(texelFetch(a,p,0));f=vec4(texelFetch(b,p,0).r,0.,0.,1.);if(rest_<=0.)return;lo=vec4(0.);hi=vec4(1.);}
else{
vec2 u=(floor(at)-pick)*.5;ivec2 i=ivec2(floor(u)),top=ivec2(size*.5)-1;vec2 w=u-vec2(i);own=w.x<.25&&w.y<.25;
o=vec4(0.);lo=vec4(1e3);hi=vec4(-1e3);float z=0.,n=0.;
for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){
ivec2 k=clamp(i+ivec2(x,y),ivec2(0),top);vec4 v=code(texelFetch(a,k,0));float l=max(0.,1.-abs(float(x)-w.x))*max(0.,1.-abs(float(y)-w.y)),d=texelFetch(b,k,0).r;
lo=min(lo,v);hi=max(hi,v);o+=v*l;if(v.a<=.985){z+=d*l;n+=l;}
}
f=vec4(n>0.?z/n:0.,0.,0.,1.);
}
vec2 n=at/size*2.-1.;vec3 d=normalize((side1*n.x+up1*n.y)*half1-e1),away=normalize(-e0),side=normalize(vec3(-away.z,0.,away.x)),up=cross(side,away),rise=vec3(0.,lift,0.);
float da=max(dot(d,away),.15),D=length(e0),z=f.r;vec2 q=vec2(0.);
for(int i=0;i<4;i++){
vec3 r=e1+d*(z-dot(e1,away))/da-rise-e0;q=vec2(dot(r,side),dot(r,up))*D/max(dot(r,away),.1)/was_.y;
z=mix(z,textureLod(oldD,(clamp(q,-.985,.985)*.5+.5)*was_.x/room,0.).r,i<2?1.:.5);
}
float k=(own?mine:rest_)*(1.-smoothstep(.90,.97,max(abs(q.x),abs(q.y))));if(k<=0.)return;
vec4 v=textureLod(oldC,(q*.5+.5)*was_.x/room,0.),slack=(hi-lo)*.12+.012;
o=mix(o,clamp(v,lo-slack,hi+slack),k);
}`,Nt=ht[0]*ht[1]*ht[2];function No(e,se,m){let{gl:o}=e,[r,W]=zo,Te=e.program(Le,wa,"window"),xe=e.program(Le,Lo,"block"),te=e.program(ka,ga,"sprite"),f=e.program(Le,Aa,"pack"),ne=e.program(Le,Ta,"copy"),g=e.program(Ma,Ea,"light map"),T=e.program(Le,_a,"less"),b=4096,t=m.sizes.map((s,G)=>Math.ceil(m.counts[G]*s/b)*s),v=t.reduce((s,G)=>s+G,0),j=e.texture(o.TEXTURE_2D,o.RGBA8,b,v,0,{mips:!0}),oe=e.texture(o.TEXTURE_2D,o.R16F,b,v),$e=e.frame([[j],[oe]]),be=[1,2,3].map(s=>e.frame([[j,0,s]])),Ee=(s,G)=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,j.id),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_BASE_LEVEL,s),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAX_LEVEL,G)};Ee(0,3);let u=m.sizes[0],c=e.texture(o.TEXTURE_2D,o.RGBA16F,u,u,0,{filter:o.NEAREST}),B=e.texture(o.TEXTURE_2D,o.R16F,u,u,0,{filter:o.NEAREST}),C=e.frame([[c],[B]]),ae=e.texture(o.TEXTURE_2D,o.RGBA16F,u,u,0,{filter:o.NEAREST}),pe=e.texture(o.TEXTURE_2D,o.R16F,u,u,0,{filter:o.NEAREST}),V=e.frame([[ae],[pe]]),w=e.texture(o.TEXTURE_2D,o.RGBA8,u,u),Ae=e.texture(o.TEXTURE_2D,o.R16F,u,u),Z=e.frame([[w],[Ae]]),_=e.texture(o.TEXTURE_2D,o.RGBA32F,98,Nt,0,{filter:o.NEAREST}),q=e.texture(o.TEXTURE_3D,o.RGBA16F,r*ht[0],r*ht[1],W*ht[2]),I=[],E=[],M=[],F="",$=0,P=0,Ve=1,A=[0,1,0],he=[1,1,1],ze=[];{let s=0;m.sizes.forEach((G,K)=>{let h=[],H=Math.floor(b/G);for(let le=0;le<m.counts[K];le++)h.push({key:"",x:le%H*G,y:s+Math.floor(le/H)*G,size:G,level:K,was:[0,0,0],seed:-1,stamp:-1,used:0,spin:0,looks:0,half:1,tone:[1,1,1],churn:0,turn:0,fresh:0});ze.push(h),s+=t[K]})}let a=new Map,n=o.createVertexArray(),p=o.createBuffer(),i=1600,l=new Float32Array(16*i);o.bindVertexArray(n),o.bindBuffer(o.ARRAY_BUFFER,p),o.bufferData(o.ARRAY_BUFFER,l.byteLength,o.DYNAMIC_DRAW);for(let s=0;s<4;s++)o.enableVertexAttribArray(s),o.vertexAttribPointer(s,4,o.FLOAT,!1,64,s*16),o.vertexAttribDivisor(s,1);o.bindVertexArray(null);let x=(s,G,K)=>{let h=Math.imul(s,1597334677)^Math.imul(G,1812015801)^Math.imul(K+7,1798796415);return h=Math.imul(h^h>>>16,1246822519),h=Math.imul(h^h>>>13,1266489917),((h^h>>>16)>>>0)/4294967296};function L(s){let G=s%ht[0]*r,K=Math.floor(s/ht[0])%ht[1]*r,h=Math.floor(s/ht[0]/ht[1])*W;o.enable(o.SCISSOR_TEST),o.scissor(G,K,r,r);for(let H=0;H<W;H++){let le=e.frame([[q,h+H]]);e.pass(xe,le,r*ht[0],r*ht[1],{seeds:_,lamp:A,row:s,layer:H,corner:[G,K]}),e.drop(le)}o.disable(o.SCISSOR_TEST),E[s]=$,M[s]=!0}let de=24,O=12,re=40,J=.55,U=[[0,0],[1,1],[1,0],[0,1]],z=0,Q=[],R=0,k,ue="",Fe=[],S=new Map,X={total:0,windows:0,filled:0,rays:0,blocks:0};return{stats:X,card:j,set churn(s){z=s},stale(s,G,K){A=s,Ve=G,he=K.map(h=>Math.max(1e-6,h*G)),$++,S.clear();for(let h of ze)for(let H of h)H.stamp=-1;E.fill(-1)},draw(s,G,K,h,H,le,fe,ke,De,Re,Ge,ge=1){P++,X.filled=X.rays=X.blocks=0;let Pe=Ge+"/"+(Re.small??0)+"/"+(Re.big??1);if(F!==Pe){F=Pe,a.clear(),S.clear(),k=void 0;for(let y of ze)for(let ie of y)ie.key="",ie.stamp=-1;for(let y=0;y<Nt;y++){let ie=(y+.5)/Nt;I[y]=Ao(Ge*1e3+y,(Re.small??0)+((Re.big??1)-(Re.small??0))*Math.pow(ie,2.5)),E[y]=-1,M[y]=!1,o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,_.id),o.texSubImage2D(o.TEXTURE_2D,0,0,y,98,1,o.RGBA,o.FLOAT,I[y].data)}}let Se=Math.atan2(-le[6],le[8]),Be=Math.atan(fe[0]+Math.abs(fe[2]))+.05,ut=2*fe[1]/K,pt=512,Ke=y=>(y%pt+pt)%pt,qe=[],Oe=Math.ceil(De/Re.apart),He=Re.along??Re.apart,Ue=Math.ceil(De/He),xt=Math.floor(H[0]/He),Ce=Math.floor(H[2]/Re.apart);Q=qe;let bt=Pe+"/"+Math.floor(xt/2)+"/"+Math.floor(Ce/2);if(bt!==ue){ue=bt,Fe=[];for(let y=-Ue-2;y<=Ue+2;y++)for(let ie=-Oe-2;ie<=Oe+2;ie++){let We=ce(xt+y,Ce+ie,Re,Ke);We&&Fe.push({...We,key:We.u+","+We.v})}}for(let y of Fe){let{k:ie}=y,We=y.x-H[0],Qe=y.z-H[2],je=Math.hypot(We,Qe);if(je<ke||je>De)continue;let at=I[ie],rt=.95+at.tall*.5-H[1]-je*je/12742,Ze=Math.atan2(We,-Qe),Ne=Math.abs(Math.atan2(Math.sin(Ze-Se),Math.cos(Ze-Se))),it=Ne<Be+at.half/je,et=Ne<Be+.45+at.half/je;if(!et&&je>re)continue;let nt=Math.hypot(je,rt),ft=2*at.half/nt/ut;if(ft<4||nt<at.half*1.05)continue;let gt=Math.min(1,Math.abs(rt)/nt*2.2),ct=at.half+(at.ball-at.half)*gt,tt=Math.max(ct,ct*nt/Math.sqrt(Math.max(nt*nt*.09,nt*nt-ct*ct)));qe.push({key:y.key,mid:[We,rt,Qe],r:je,seed:ie,half:tt,fade:Math.min(1,ke>.7?(je-ke)/(ke*.22):(nt/at.half-1.05)/.1)*Math.min(1,(De-je)/8),px:et?ft:Math.min(ft*.3,150),shown:it})}let kt=[],Dt=ze.map(y=>y.reduce((ie,We)=>Math.min(ie,We.used),1e9)),Kt=(y,ie)=>{let We=m.sizes.findIndex((Qe,je)=>je===m.sizes.length-1||y.px>m.sizes[je+1]*1.15);if(!ie||ie.level<=We)return ie&&ie.level<We&&y.px>m.sizes[We]*.8?ie.level:We;for(let Qe=We;Qe<ie.level;Qe++)if(Dt[Qe]<(y.shown?P-1:P-1.5))return Qe;return ie.level};for(let y of qe){let ie=a.get(y.key),We=Kt(y,ie);ie&&(ie.used=y.shown?P:P-.5,y.pane=ie);let Qe=Math.hypot(...y.mid);if(!ie||ie.stamp!==$){kt.push({o:y,need:(ie?6+y.px*.5:12+y.px)*(y.shown?1:.03)});continue}let je=-(y.mid[0]*ie.was[0]+y.mid[1]*ie.was[1]+y.mid[2]*ie.was[2])/Qe/Math.hypot(...ie.was),rt=Math.acos(Math.min(1,je))*y.px*.12+(ie.level>We?4*(y.px/ie.size-1):0)+Math.abs(Math.log(Qe/Math.hypot(...ie.was)))*y.px*.05+Math.abs(z-ie.churn)/(Qe*ut)*.3;rt>.5?kt.push({o:y,need:rt*2.5*(y.shown?1:.03)}):y.shown&&ie.looks<(P-ie.fresh<90?O:de)&&kt.push({o:y,need:(y.px/300+.5)/(4+ie.looks)*2,again:!0})}kt.sort((y,ie)=>ie.need-y.need),R=ge>1?0:Math.max(0,R-m.rays);let ot=ge>1?m.rays*ge:m.rays-R,At=y=>{ot-=y,X.rays+=y,X.total+=y};if(k&&(k.stamp!==$||!a.has(k.key)||ge>1)&&(k=void 0),k&&ot>0){let y=Math.min(k.across-k.at,Math.max(8,Math.ceil(ot/k.across)));_e(k,V,k.at,y,h),k.at+=y,At(y*k.across),k.at>=k.across&&(ye(k,ae,pe),k=void 0)}for(let{o:y,again:ie,need:We}of kt){if(ot<=0)break;if(k?.key===y.key)continue;if(ie&&ge>1&&X.rays>m.rays)break;let Qe=Kt(y,y.pane),je=y.pane?.stamp===$,at=!!ie||!!je&&y.pane.level===Qe&&We<14,rt=ie?y.pane.size:m.sizes[Qe],Ze=at?rt/2:rt;if(k&&je&&Ze*Ze>m.rays||!ie&&!y.pane&&!me(Qe,y.shown))continue;let Ne=S.get(y.key);Ne||(Ne=ve(y,H,A,Re,Ke),S.set(y.key,Ne));for(let tt of[y.seed,...Ne.rows])E[tt]!==$&&ot>0&&(L(tt),X.blocks++,ot-=3e4);if([y.seed,...Ne.rows].some(tt=>E[tt]!==$))break;let it=ie?y.pane.was.map(tt=>-tt):y.mid,et=it.map(tt=>tt/Math.hypot(...it)),nt=Math.hypot(et[0],et[2]),ft=[-et[2]/nt,0,et[0]/nt],gt=[ft[1]*et[2]-ft[2]*et[1],ft[2]*et[0]-ft[0]*et[2],ft[0]*et[1]-ft[1]*et[0]],ct={key:y.key,seed:y.seed,again:!!ie,s:rt,want:Qe,seat:it,away:et,side:ft,up:gt,half:ie?y.pane.half:y.half,spin:((y.pane?.spin??0)+.618)%1,stamp:$,at:0,shown:y.shown,others:Ne.list,across:Ze,churn:z,pick:U[(y.pane?.turn??0)%4],far:We>=14};if(ge===1&&je&&Ze*Ze>m.rays){k=ct;let tt=Math.min(Ze,Math.max(8,Math.ceil(ot/Ze)));_e(ct,V,0,tt,h),ct.at=tt,At(tt*Ze),tt>=Ze&&(ye(ct,ae,pe),k=void 0);continue}_e(ct,C,0,Ze,h),ye(ct,c,B),At(Ze*Ze)}ge===1&&ot<0&&(R=-ot+0);for(let y of qe)y.pane=a.get(y.key);we(s,0,0,G,K,h,H,le,fe,y=>y.shown)},prepare(s){for(let G=0;G<Nt;G++)if(!M[G]){if(s--<=0)return!1;L(G)}return I.length>0},cast(s,G,K,h){let H=0;for(let le of Fe){let fe=I[le.k],ke=[le.x-h.at[0],.95-h.at[1],le.z-h.at[2]],De=fe.tall*.5,Re=Se=>Se[0]*ke[0]+Se[1]*(ke[1]+De)+Se[2]*ke[2],Ge=Re(h.right),ge=Re(h.up),Pe=fe.half*1.08;H>=i||Math.abs(Ge)>h.half[0]+Pe||Math.abs(ge)>h.half[1]+Pe||l.set([Ge,ge,0,Pe,...ke,le.k+.1],H++*16)}o.bindFramebuffer(o.FRAMEBUFFER,s),o.viewport(0,0,G,G),o.enable(o.SCISSOR_TEST),o.scissor(0,K[0],G,K[1]),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT),H&&(o.bindBuffer(o.ARRAY_BUFFER,p),o.bufferSubData(o.ARRAY_BUFFER,0,l,0,H*16),o.bindVertexArray(n),g.use({raw:se,seeds:_,blocks:q,right:h.right,upward:h.up,lamp:h.lamp,half_:h.half}),o.enable(o.BLEND),o.blendFunc(o.ONE,o.ONE),o.drawArraysInstanced(o.TRIANGLE_STRIP,0,4,H),o.disable(o.BLEND),o.bindVertexArray(null)),o.disable(o.SCISSOR_TEST)},paint:we,shade(s){let G=1;for(let K of Q){let h=I[K.seed],H=K.mid[0]*s[0]+K.mid[1]*s[1]+K.mid[2]*s[2];if(H<0)continue;let le=Math.hypot((K.mid[0]-s[0]*H)/h.R,(K.mid[1]-s[1]*H)/h.tall*2,(K.mid[2]-s[2]*H)/h.R),fe=Math.max(0,Math.min(1,(1-le)/.45));G*=1-.88*fe*fe*(3-2*fe)}return G}};function ce(s,G,K,h){let H=h(s),le=h(G),fe=.5+.28*Math.sin(H*.0859+Math.sin(le*.0491)*2)+.22*Math.sin(le*.135+H*.0245);if(x(H,le,1)>K.chance*fe*2)return;let ke=K.along??K.apart,De=Math.floor(x(H,le,4)*Nt),Re=I[De],Ge=(G+(K.rows?.5+.2*(x(H,le,3)-.5):.1+.8*x(H,le,3)))*K.apart;if(!(.95+Re.tall>2.6&&Math.abs(Ge-16)<Re.half*.8+1.1)&&!(Math.hypot(Ge-16,2.88-Re.tall*.5)<Re.half*1.3))return{u:H,v:le,k:De,x:(s+.1+.8*x(H,le,2))*ke,z:Ge}}function ve(s,G,K,h,H){let le=I[s.seed],fe=s.mid[0]+G[0],ke=s.mid[2]+G[2],De=le.tall*.5,Re=Math.hypot(K[0],K[2]),Ge=Math.max(.03,K[1]),ge=Math.min(26,(4.9-Math.min(De,1))*Re/Ge)+1,Pe=h.along??h.apart,Se=4.2,Be=fe+K[0]/Math.max(Re,.001)*ge,ut=ke+K[2]/Math.max(Re,.001)*ge,pt=[];for(let Oe=Math.floor((Math.min(fe,Be)-Se)/Pe);Oe<=(Math.max(fe,Be)+Se)/Pe;Oe++)for(let He=Math.floor((Math.min(ke,ut)-Se)/h.apart);He<=(Math.max(ke,ut)+Se)/h.apart;He++){let Ue=ce(Oe,He,h,H);if(!Ue)continue;let xt=I[Ue.k],Ce=[Ue.x-fe,xt.tall*.5-De,Ue.z-ke],bt=Ce[0]*K[0]+Ce[1]*K[1]+Ce[2]*K[2];if(bt<.15||Math.hypot(Ce[0],Ce[2])<.02)continue;let kt=Math.hypot(Ce[0]-K[0]*bt,Ce[1]-K[1]*bt,Ce[2]-K[2]*bt),Dt=le.half+xt.half-kt;Dt<.25||pt.push({hit:Math.min(Dt,2*Math.min(le.half,xt.half))*Math.min(1,xt.half/le.half),k:Ue.k,at:[Ce[0],0,Ce[2]]})}pt.sort((Oe,He)=>He.hit-Oe.hit);let Ke=pt.slice(0,4),qe=new Float32Array(16);return Ke.forEach((Oe,He)=>qe.set([...Oe.at,Oe.k+1],He*4)),{rows:Ke.map(Oe=>Oe.k),list:qe}}function me(s,G){for(;s<m.sizes.length;s++){let K=ze[s].reduce((h,H)=>H.used<h.used?H:h);if(K.used<(G?P:P-.5))return K}}function _e(s,G,K,h,H){o.enable(o.SCISSOR_TEST),o.scissor(0,K,s.across,h);let le=[0,I[s.seed].tall*.5,0];e.pass(Te,G,s.across,s.across,{...H,raw:se,seeds:_,blocks:q,eye:le.map((fe,ke)=>fe-s.seat[ke]),mid:le,side:s.side,upward:s.up,away:s.away,others:s.others,corner:[0,0],card:[s.s,s.s],pick:s.across<s.s?s.pick:[0,0],stride_:s.s/s.across,churn:s.churn,half_:s.half,spin:s.spin,row:s.seed,steps:m.steps}),o.disable(o.SCISSOR_TEST)}function ye(s,G,K){let h=a.get(s.key),H=s.want,le=s.across<s.s,fe=h&&h.stamp===$&&!s.far?{x:h.x,y:h.y,size:h.size,was:h.was,half:h.half,churn:h.churn}:void 0;if(le&&(!fe||h.size!==s.s))return;if(!le&&(!h||h.level!==H)){let ge=me(H,s.shown);if(ge)h&&(h.key="",h.used=0,h.stamp=-1),ge.key&&a.delete(ge.key),ge.key=s.key,a.set(s.key,ge),h=ge;else if(!h)return}h=h,o.enable(o.SCISSOR_TEST),fe&&(o.scissor(0,0,fe.size,fe.size),e.pass(ne,Z,fe.size,fe.size,{card:j,deep:oe,from:[fe.x,fe.y]}));let ke=h.size,De=fe?h.looks:0,Re=fe?le?s.again?Math.floor(De/4)/(Math.floor(De/4)+1):.55:.6:0,Ge=fe?le?s.again?1:.94:.6:0;h.looks=le?Math.min(de,De+1):4,h.turn++,s.again||(h.fresh=fe?P:0),h.half=s.half,h.was=s.seat.map(ge=>-ge),h.seed=s.seed,h.stamp=$,h.tone=he,h.churn=s.churn,h.used=s.shown?P:P-.5,h.spin=s.spin,o.scissor(h.x,h.y,ke,ke),e.pass(f,$e,b,v,{a:G,b:K,oldC:w,oldD:Ae,corner:[h.x,h.y],gain:Ve,size:ke,made:le?1:s.s/ke,stride_:le?2:1,pick:s.pick,lift:fe?(s.churn-fe.churn)*J:0,room:u,mine:Re,rest_:Ge,was_:fe?[fe.size,fe.half]:[1,1],e0:fe?fe.was:[0,0,1],e1:h.was,side1:s.side,up1:s.up,half1:s.half});for(let ge=1;ge<4;ge++)Ee(ge-1,ge-1),o.scissor(h.x>>ge,h.y>>ge,ke>>ge,ke>>ge),e.pass(T,be[ge-1],b>>ge,v>>ge,{card:j});Ee(0,3),o.disable(o.SCISSOR_TEST),X.filled++}function we(s,G,K,h,H,le,fe,ke,De,Re){let Ge=2*De[1]/H,ge=Q.filter(Se=>Re(Se)&&Se.pane&&Se.pane.key===Se.key&&Se.pane.seed>=0).sort((Se,Be)=>Be.r-Se.r).slice(-i),Pe=0;for(let Se of ge){let Be=Se.pane;l.set([...Se.mid,Math.max(Se.half,Be.half),...Be.was,Se.fade,Be.x,Be.y,Be.size,-Be.half,...Be.stamp===$?[1,1,1]:he.map((ut,pt)=>ut/Be.tone[pt]),Be.stamp===$?(z-Be.churn)*J:0],Pe++*16)}G||(X.windows=ge.length),o.bindFramebuffer(o.FRAMEBUFFER,s),o.viewport(G,K,h,H),o.enable(o.SCISSOR_TEST),o.scissor(G,K,h,H),o.clearColor(0,0,0,1),o.clear(o.COLOR_BUFFER_BIT),o.disable(o.SCISSOR_TEST),ge.length&&(o.bindBuffer(o.ARRAY_BUFFER,p),o.bufferSubData(o.ARRAY_BUFFER,0,l,0,Pe*16),o.bindVertexArray(n),te.use({...le,seeds:_,blocks:q,eye:fe,aim:ke,lens:De,card:j,deep:oe,atlas:[b,v],gain:Ve,pixel:Ge}),o.enable(o.BLEND),o.blendFuncSeparate(o.ONE,o.SRC_ALPHA,o.ZERO,o.SRC_ALPHA),o.drawArraysInstanced(o.TRIANGLE_STRIP,0,4,Pe),o.disable(o.BLEND),o.bindVertexArray(null))}}var za=`
uniform highp sampler3D bankNoise;uniform vec4 banks[4],bankWay[4];uniform vec3 bankLamp,bankSun,bankSky;uniform vec4 bankMore;
float bankAt(vec3 p,int k,int fine){
vec3 w=p+bankWay[k].xyz;w.x+=bankMore.y*.010;
vec4 a=textureLod(bankNoise,w/2.3,1.);vec3 q=(p+(vec3(a.b,a.g,a.r)-vec3(.54,.62,.62))*vec3(.9,.42,.9)*banks[k].w)/(banks[k].w*vec3(1.05,.50,.80));
float e=1.-dot(q,q);if(e<=0.)return 0.;
vec4 b=textureLod(bankNoise,w/.92+vec3(0.,-bankMore.y*.004,0.),0.);float n=1.5*(b.b-.55)+.55*(b.r-.66);
if(fine>0){vec4 c=textureLod(bankNoise,w.zxy/.27+vec3(b.a*.05,bankMore.y*.012,0.),0.);n+=.62*(c.b-.53)+.28*(c.r-.66);if(fine>1)n+=.34*(textureLod(bankNoise,w.yzx/.083+c.b*.10,0.).b-.53);}
float r=smoothstep(.0,.50,e*.92+n*(1.75-.5*e)-.24);
vec3 h=p+banks[k].xyz;float lane=length(h.yz*vec2(1.25,1.))+(a.b-.54)*.22;
return r*(.30+.70*r)*smoothstep(0.,.30,e)*bankWay[k].w*mix(.10,1.,smoothstep(.06,.34,lane));
}
float bankSpread=.55,bankFar=2.;
vec4 bankOver(vec3 ro,vec3 d,float far,float dice){
vec3 sum=vec3(0.);float T=1.;dice=.5+(fract(dice+bankMore.w)-.5)*bankSpread;float weight=0.,where_=0.;
for(int k=0;k<4;k++){
if(banks[k].w<=0.||T<.02)break;
vec3 s=1./(banks[k].w*vec3(1.40,.74,1.15)),o=(ro-banks[k].xyz)*s,v=d*s;float a=dot(v,v),b=dot(o,v),c=dot(o,o)-1.,h=b*b-a*c;if(h<=0.)continue;
h=sqrt(h);float t0=max(0.,(-b-h)/a),t1=min(far,(-b+h)/a);if(t1<=t0)continue;
float len=t1-t0;int n=min(int(bankMore.x),3+int(len*34.));float mu=dot(d,bankLamp),was=0.,x=0.;bool lit=false;
float ph=.30+.62*pow(max(0.,mu),5.)+.14*mu*mu;
for(int i=0;i<n;i++){
float u=(float(i)+dice)/float(n),next=(float(i)+1.)/float(n);next=next*(.35+.65*next);float ds=(next-was)*len;was=next;
vec3 p=ro+d*(t0+len*u*(.35+.65*u))-banks[k].xyz;float r=bankAt(p,k,2);if(r<.004)continue;
if(!lit||(i&1)==0){lit=true;x=(bankAt(p+bankLamp*.030,k,1)*.055+bankAt(p+bankLamp*.12,k,0)*.15+.02*r)*bankMore.z*2.1;}
vec3 l=bankSun*(ph*1.25*exp(-x)+.36*exp(-x*.36)+.13*exp(-x*.09))+bankSky*(.36+.70*smoothstep(-.35,.40,p.y/banks[k].w));
float w=1.-exp(-r*bankMore.z*ds);sum+=T*w*l;weight+=T*w;where_+=T*w*(t0+len*u*(.35+.65*u));T*=1.-w;if(T<.02)break;
}
}
if(weight>.001)bankFar=where_/weight;
return vec4(sum,T);
}`,Vo=za+`
layout(location=0) out vec4 o;layout(location=1) out vec4 f;uniform vec3 bankEye;uniform mat3 aim;uniform vec4 lens;uniform vec2 lensSize;
void main(){
vec2 n=gl_FragCoord.xy/lensSize*2.-1.;vec3 d=normalize(aim*vec3(n*lens.xy+lens.zw,-1.));bankSpread=1.;
o=bankOver(bankEye,d,1e3,fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))));f=vec4(bankFar,0.,0.,1.);
}`;function Ko(e){let se=(o,r)=>{let W=Math.imul(o|0,1597334677)^Math.imul(r+e*13,1812015801);return W=Math.imul(W^W>>>16,1246822519),W=Math.imul(W^W>>>13,1266489917),((W^W>>>16)>>>0)/4294967296};return{near(o,r,W){let Te=[],xe=Math.floor((o-2.2)/1.75),te=Math.ceil((o+5)/1.75),f=1;for(let T=xe;T<=te;T++){if(se(T,1)>W)continue;let b=.3+.42*se(T,2),t=(T+.15+.7*se(T,3))*1.75-o,v=(se(T,4)-.5)*.7,j=(se(T,5)-.55)*.3;if(t<-2.1||t>4.6)continue;Te.push({x:t,y:j,z:v,r:b,way:[se(T,6)*9+t+o,se(T,7)*9,se(T,8)*9],d:Math.hypot(t-r[0],j-r[1],v-r[2]),fade:Math.min(1,(4.6-t)/1.1,(t+2.1)/.5)});let oe=1-(t/b/1.35)**2-(j/b/.6)**2-(v/b)**2;oe>0&&(f*=1-.45*Math.min(1,oe*1.6))}Te.sort((T,b)=>T.d-b.d);let ne=new Float32Array(16),g=new Float32Array(16);return Te.slice(0,4).forEach((T,b)=>{ne.set([T.x,T.y,T.z,T.r],b*4),g.set([T.way[0],T.way[1],T.way[2],Math.max(0,T.fade)],b*4)}),{banks:ne,way:g,many:Math.min(4,Te.length),shade:f}}}}var Ra={sun:23,azimuth:-76,cover:.5,cirrus:.6,mist:.2,rays:.6,crisp:1,speed:.012,level:3.83,sheet:1,flash:1,stir:1,banks:.7,wind:8.5,swell:1.8,wings:1,halo:1},La={ultra:{wisps:2048,map:2048,haze:{grid:[192,108,40],looks:4},bank:26,reach:[24,30],windows:{sizes:[1024,512,256,128,64],counts:[8,32,96,192,1024],rays:3e5,steps:170},refine:2,stride:.72,beams:14,grid:1,steps:280,probe:[2048,1024],probeSteps:96,layers:80,most:9e6},high:{wisps:2048,map:2048,haze:{grid:[160,90,32],looks:4},bank:18,reach:[24,30],windows:{sizes:[1024,512,256,128,64],counts:[8,32,96,192,1024],rays:12e4,steps:130},refine:2,stride:1,beams:9,grid:2,steps:210,probe:[1536,768],probeSteps:72,layers:64,most:42e5},eco:{wisps:1024,map:1024,haze:{grid:[112,63,24],looks:3},bank:13,reach:[9,12],windows:{sizes:[256,128,64],counts:[48,128,1024],rays:44e3,steps:100},refine:3,stride:1.7,beams:7,grid:2,steps:150,probe:[1024,512],probeSteps:48,layers:8,most:16e5},lite:{wisps:1024,map:1024,haze:{grid:[80,45,24],looks:2},bank:9,reach:[9,12],windows:{sizes:[256,128,64],counts:[32,96,768],rays:24e3,steps:80},refine:3,stride:2.4,beams:5,grid:3,steps:130,probe:[768,384],probeSteps:36,layers:4,most:11e5}},Vt=e=>.2126*e[0]+.7152*e[1]+.0722*e[2],Ut=(e,se,m)=>{let o=Math.max(0,Math.min(1,(m-e)/(se-e)));return o*o*(3-2*o)};function jo(e,se="high"){for(let d of["EXT_color_buffer_float","OES_texture_float_linear"])e.getExtension(d);let m=vo(e),o=La[se],r=()=>{e.disable(e.DEPTH_TEST),e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.depthMask(!1),e.colorMask(!0,!0,!0,!0),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1);for(let d=0;d<12;d++)e.bindSampler(d,null)};r();let W=m.program(Le,Eo,"air"),Te=m.program(Le,Bo,"march"),xe=m.program(Le,Oo,"steady"),te=m.program(Le,Wo,"probe"),f=m.program(Le,Xo,"whole"),ne=m.program(Le,Vo,"soft clouds"),g=m.program(Le,io+`uniform sampler2D air;out vec4 o;void main(){vec3 s=vec3(0.);float w=0.;float up=gl_FragCoord.x<1.?1.:-1.;
for(int i=0;i<8;i++)for(int j=0;j<16;j++){float y=(float(i)+.5)/8.;s+=y*textureLod(air,vec2((float(j)+.5)/16.,.5+.5*up*sqrt(y)),0.).rgb;w+=y;}o=vec4(s/w,1.);}`),{raw:T,ice:b,bake:t}=yo(m),v=Mo(m,T,b,ko[se]),j=m.texture(e.TEXTURE_2D,e.RGBA16F,256,256,0),oe=m.frame([[j]]);e.bindTexture(e.TEXTURE_2D,j.id),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT);let $e=m.texture(e.TEXTURE_2D,e.RGBA32F,2,1,0,{filter:e.NEAREST}),be=m.frame([[$e]]),Ee=new Float32Array(8),u={...Ra},c="valley",B=[.5,7.5],C=[0,0,0],ae=0,pe=0,V=0,w={sun:[0,1,0],lamp:[0,1,0],low:[1,1,1],high:[1,1,1],up:[0,0,0],down:[0,0,0],night:0,gain:.5};function Ae(){let d=u,D=Math.PI/180,Y=d.sun*D,ee=d.azimuth*D,N=[Math.cos(Y)*Math.sin(ee),Math.sin(Y),-Math.cos(Y)*Math.cos(ee)],Ie=Math.max(.17,Math.min(.62,-Y*.85)),st=[Math.cos(Ie)*Math.sin(ee),Math.sin(Ie),-Math.cos(Ie)*Math.cos(ee)],mt=d.sun>-4.5,zt=.3*Ut(-4,-11,d.sun),vt=mt?20*Ut(-4.4,-1.2,d.sun):zt;w.sun=N,w.lamp=mt?N:st,w.night=Ut(-3,-11,d.sun);let Mt=Ut(17,6,d.sun),Et=mt?[1+.08*Mt,1-.02*Mt,1-.26*Mt]:[.62,.84,1.24],St=yt=>_o(w.lamp[1],yt,d.mist).map((Ot,jt)=>Ot*vt*Et[jt]);w.low=St(1.6),w.high=St(6.5),r(),m.pass(W,oe,256,256,{lampA:N,lampB:st,powerA:d.sun>-19?20:0,powerB:zt,mist:d.mist,altitude:Math.max(.02,d.level)}),m.pass(g,be,2,1,{air:j}),e.readPixels(0,0,2,1,e.RGBA,e.FLOAT,Ee);let Ct=w.lamp[1],dt=Je[c].deck.open>1?.25:.7,Me=Vt(Ee),Ye=Ut(9,1,d.sun)*Ut(-9,-2,d.sun),lt=[1+.13*Ye,1-.1*Ye,1+.07*Ye];w.up=[0,1,2].map(yt=>(Ee[yt]*.62+Me*.38)*lt[yt]+6e-4*w.night),w.down=[0,1,2].map(yt=>Ee[4+yt]*(1-dt*.6)+dt*(w.low[yt]*.0796*1.5*Math.max(.01,Ct)+w.up[yt]*.42));let Pt=Vt(w.high)*.0796*1.2+Vt(w.up)*.5;w.gain=.7/Math.pow(Math.max(Pt,Vt(w.up)*6,1e-4),.8)*(1-.62*w.night)*(1+.75*(Je[c].roof??0))}let Z=[0,90],_=Fo(m),q=Do(m,_t,o.haze),I=Io(m,o.wisps),E=o.map,M=512,F=24,$=[0,1].map(()=>{let d=m.texture(e.TEXTURE_2D,e.RGBA16F,E,E,0,{mips:!0});return{t:d,f:m.frame([[d]])}}),P=m.texture(e.TEXTURE_2D,e.RGBA16F,M,M,0,{mips:!0}),Ve=m.frame([[P]]),A=0,he,ze,a=0,n=0,p=[0,0],i="",l=d=>{let D=w.lamp,Y=Math.max(.06,D[1]),ee=Math.hypot(D[0],Y,D[2]),N=[D[0]/ee,Y/ee,D[2]/ee],Ie=Math.hypot(N[0],N[2])||1e-4,st=[-N[2]/Ie,0,N[0]/Ie],mt=[-N[1]*st[2],Ie,N[1]*st[0]],zt=[F,F*N[1]+2.6*Ie+.4],vt=[d[0],2.2,d[2]],Mt=(dt,Me)=>{let Ye=2*Me/E;return Math.round((dt[0]*vt[0]+dt[1]*vt[1]+dt[2]*vt[2])/Ye)*Ye},Et=Mt(st,zt[0]),St=Mt(mt,zt[1]),Ct=N[0]*vt[0]+N[1]*vt[1]+N[2]*vt[2];return{at:[0,1,2].map(dt=>st[dt]*Et+mt[dt]*St+N[dt]*Ct),right:st,up:mt,lamp:N,half:zt,eye:d}};function x(d,D){if(!we()||!ce||!S.prepare(me>99?999:_e?16:6))return;let Y=he;if((!Y||Y.lamp.some((mt,zt)=>Math.abs(mt-L(zt))>1e-5)||Math.hypot(d[0]-Y.eye[0],d[2]-Y.eye[2])>2)&&!ze&&(ze=l(d),a=0),ze){let mt=Y&&!_e?E/8:E;S.cast($[1-A].f,E,[a,mt],ze),a+=mt,a>=E&&(A=1-A,he=ze,ze=void 0,m.mips($[A].t))}let N=80/M,Ie=Math.round(d[0]/N)*N,st=Math.round(d[2]/N)*N;(!i||Math.hypot(Ie-p[0],st-p[1])>3)&&(i="x",p=[Ie,st],S.cast(Ve,M,[0,M],{at:[Ie,0,st],right:[1,0,0],up:[0,0,1],lamp:[0,1,0],half:[40,40]}),m.mips(P)),he&&(n=Math.min(1,n+(D>0?D*1.5:1)))}let L=d=>{let D=w.lamp,Y=Math.max(.06,D[1]);return[D[0],Y,D[2]][d]/Math.hypot(D[0],Y,D[2])},de=()=>u.rays*(.022+.16*u.mist)*(we()?c==="angels"?.55:1:.4)*(.3+.7*Ut(1,3,u.level)),O=[1,0,0,0,1,0,0,0,1],re=[1,1,0,0],J=Ko(3),U=1,z=1,Q=0,R={bankNoise:T,banks:new Float32Array(16),bankWay:new Float32Array(16),bankLamp:[0,1,0],bankSun:[0,0,0],bankSky:[0,0,0],bankMore:[o.bank,0,15,0]};function k(d){let D=J.near(C[0],Array.from(d),u.banks),Y=w.gain,ee=w.high.map((N,Ie)=>(N+w.low[Ie])*.5*.0796*2*Y*(.25+.75*$t));for(let N=0;N<4;N++)D.way[N*4+3]*=U;R.banks=D.banks,R.bankWay=D.way,R.bankLamp=w.lamp,R.bankSun=ee,R.bankSky=w.up.map((N,Ie)=>(N*.75+w.down[Ie]*.25)*Y),R.bankMore=[o.bank,ae%4e3,15,Q=(Q+.618034)%1],z=u.banks>0?1-(1-D.shade)*U:1}let ue=[0,0,0],Fe=o.reach,S=No(m,T,o.windows),X=!0,ce=!1,ve=7,me=10,_e=0,ye=()=>X&&!!Je[c].scatter,we=()=>ye()&&!!Je[c].scatter.alone,s,G,K=()=>(u.cover-.5)*.55,h={wallAt:new Float32Array(12),wallU:new Float32Array(12),wallV:new Float32Array(12),wallEye:[0,0,0]},H;function le(){return{shape:v.shape,light:v.light,cap:v.cap,raw:T,ice:b,air:j,swell:K(),lamp:w.lamp[1]<.012?[w.lamp[0],.012,w.lamp[2]]:w.lamp,sunLow:w.low,sunHigh:w.high,skyUp:Je[c].roof?w.up.map(d=>d*.42+Vt(w.up)*.58):w.up,skyDown:w.down.map(d=>d*1.7),mist:u.mist,time:ae,crisp:u.crisp,rays:u.rays,cirrus:u.cirrus*(1-.95*Math.min(1,Je[c].wings??0)),night:w.night,roof:Je[c].roof??0,halo:(Je[c].halo??0)*Math.min(1,u.cirrus*1.6),ceiling:Je[c].upper?.level??99,vary:.11,fall:Je[c].fall??0,zone:Z,ends:ye()?Fe:[62,90],stride:o.stride,beams:o.beams,refine:o.refine,mood:v.mood,sheet:Math.min(1,Je[c].sheet*u.sheet),bolt:ke,iceDrift:[-pe*.01,pe*.003],layerY:B,waves:_.slope,lost:_.lost,blow:_.blow,seaWind:u.wind,seaAt:_.at(32/2+C[0]+ue[0],32/2+C[2]+ue[2]),sunMap:$[A].t,topMap:P,mapAt:he?.at??[0,0,0],mapRight:he?.right??[1,0,0],mapUp:he?.up??[0,0,1],mapLamp:he?.lamp??[0,1,0],mapHalf:he?.half??[1,1],mapOn:n,mapKind:we()?1:0,topAt:p,topHalf:40,...h,wingArt:I.picture,wingTime:pe,ringed:Je[c].halo?0:Math.min(1,.15+(Je[c].wings??0))*u.halo*(1-w.night)*Math.min(1,u.cirrus*1.7),...I.near(Pe(ue),(Je[c].wings??0)*u.wings),...q.values(O,re,0)}}let fe=[],ke=[0,0,0,0],De=5,Re=99,Ge=!1;function ge(d){if(!fe.length||u.flash<=0||d<=0){(!fe.length||u.flash<=0)&&(ke=[0,0,0,0]);return}if(Re+=d,De-=d,De<0){let ee=fe[Math.floor(Math.random()*fe.length)],N=()=>Math.random()*2-1;ke=[ee[0]+N()*1.6,ee[1]+N()*1.4,ee[2]+N()*1.6,0],Re=0,Ge=Math.random()<.5,De=4+Math.random()*9}let D=ee=>ee<0?0:Math.min(1,ee/.05)*Math.exp(-ee*5.5),Y=D(Re)+(Ge?.6*D(Re-.55):0);ke=[ke[0],ke[1],ke[2],Y<.004?0:Y*u.flash*1.5/w.gain]}let Pe=d=>[32/2+C[0]+d[0],u.level+C[1]+d[1],32/2+C[2]+d[2]],Se,Be,ut=12,pt={1:[[0,0]],2:[[0,0],[1,1],[1,0],[0,1]],3:[[1,1],[2,0],[0,2],[2,2],[0,0],[1,2],[2,1],[0,1],[1,0]],4:[0,10,2,8,5,15,7,13,1,11,3,9,4,14,6,12].map(d=>[d%4,d>>2]),5:Array.from({length:25},(d,D)=>{let Y=D*16%25;return[Y%5,Math.floor(Y/5)]})},Ke=0,qe=0,Oe,He,Ue=0,xt=!0,Ce,bt=(d,D,Y)=>{let ee=m.texture(e.TEXTURE_2D,e.RGBA16F,d,D),N=m.texture(e.TEXTURE_2D,e.RG16F,d,D,0,{filter:Y});return{color:ee,range:N,frame:m.frame([[ee],[N]])}},kt=d=>({grid:d,order:pt[d],small:bt(Math.ceil(Ke/d),Math.ceil(qe/d),e.NEAREST),full:[bt(Ke,qe,e.NEAREST),bt(Ke,qe,e.NEAREST)],flip:0,count:0}),Dt=d=>{if(d)for(let D of[d.small,...d.full])m.free(D.color,D.range),m.drop(D.frame)};function Kt(d,D){if(!(d===Ke&&D===qe)){Dt(Oe),Dt(He);for(let Y of ot)m.free(Y.color,Y.range),m.drop(Y.frame);ot=[],He=void 0,Ke=d,qe=D,Ue=0,Oe=kt(o.grid),m.free(s),m.drop(G),s=G=void 0,m.free(Se),m.drop(Be),Se=m.texture(e.TEXTURE_2D,e.RGBA16F,d,D),Be=m.frame([[Se]])}}let ot=[],At=0,y=!1,ie=0,We=99,Qe=!1;function je(d){Kt(d.width,d.height);let D=xt&&!fe.length&&!(ye()&&(Je[c].scatter.alone||Fe[1]<=ut));D!==Qe&&(Qe=D,Ue=0),D&&!He&&(He=kt(o.grid===3?5:o.grid*2));let Y=Pe(d.eye),ee=Array.from(d.lens),N=Array.from(d.aim);ue=d.eye,O=N,re=ee;let Ie={...le(),...H,wallEye:Array.from(d.eye)},st=de();ue=[0,0,0];let mt=Ce?[0,1,2].map(Me=>Y[Me]-Ce.eye[Me]):[0,0,0];Ce&&Math.hypot(...mt)>1.5&&(Ue=0),ie=(Ce?N.reduce((Me,Ye,lt)=>Me+Math.abs(Ye-Ce.aim[lt]),0)+ee.reduce((Me,Ye,lt)=>Me+Math.abs(Ye-Ce.lens[lt]),0):9)<1e-6?ie+1:0;function vt(Me,Ye,lt,Pt=!1,yt){let Ot=Me.order.length,jt=Me.order[Me.count%Ot],po=Math.ceil(Ke/Me.grid),ho=Math.ceil(qe/Me.grid),Wt=Me.full[Me.flip],bo=Me.full[1-Me.flip];return m.pass(Te,Me.small.frame,po,ho,{...Ie,zone:Ye,eye:Y,aim:N,lens:ee,lensSize:[Ke,qe],grid:[Me.grid,Me.grid],offset:jt,spin:(Math.floor(Me.count/Ot)*.61803399+Me.count%Ot*.7548777)%1,steps:o.steps,pixel:2*ee[1]/qe,hide:yt&&lt?1:0,front:yt??Wt.color,before:Wt.color,beforeRange:Wt.range}),m.pass(xe,bo.frame,Ke,qe,{fresh:Me.small.color,range:Me.small.range,old:Wt.color,oldRange:Wt.range,lensSize:[Ke,qe],small:[po,ho],grid:Me.grid,offset:jt,aim:N,lens:ee,wasAim:Pt?N:Ce?.aim??N,wasLens:Pt?ee:Ce?.lens??ee,step_:Pt?[0,0,0]:mt,trust:lt,still:Math.min(1,ie/6),leak:.024/(Me.grid*Me.grid)}),Me.flip=1-Me.flip,Me.count++,bo.color}st>0&&((!Ce||!Ue)&&q.reset(),q.draw({...Ie,...q.values(N,ee,st),beam:void 0},Y,N,ee),Object.assign(Ie,q.values(N,ee,st)));let Mt=we(),Et=Mt?Oe.full[Oe.flip].color:vt(Oe,D?[0,ut]:Z,Ue),St=Et;if(D){St=vt(He,[ut,90],Ue,!1,Et),We=(Ce&&Ue?Math.max(...[6,7,8].map(lt=>Math.abs(N[lt]-Ce.aim[lt])))/(2*ee[1]/qe):0)>.35||!Ue?0:We+1;let Ye=!Ue||We<20?Math.max(1,Math.round(He.grid*He.grid/(o.grid*o.grid))):1;for(let lt=1;lt<Ye;lt++)St=vt(He,[ut,90],1,!0,Et)}let Ct=ye();Ct&&(s||(s=m.texture(e.TEXTURE_2D,e.RGBA16F,Ke,qe,0,{filter:e.NEAREST}),G=m.frame([[s]])),ce||(ce=!0,S.stale(Ie.lamp,w.gain,w.high.map((Me,Ye)=>Me*.072+w.up[Ye]*.45)),_e=6),S.churn=V,S.draw(G,Ke,qe,Ie,Y,N,ee,Mt?.6:Fe[0],92,Je[c].scatter,ve,Ue&&!_e?1:me),_e&&_e--),k(d.eye);let dt=R.banks[3]>0;if(dt){let Me=Math.ceil(Ke/2),Ye=Math.ceil(qe/2);ot.length||(ot=[0,1,2].map(()=>bt(Me,Ye,e.NEAREST)),y=!1),m.pass(ne,ot[2].frame,Me,Ye,{...R,bankMore:[o.bank*2.2,R.bankMore[1],R.bankMore[2],R.bankMore[3]],bankEye:d.eye,aim:N,lens:ee,lensSize:[Me,Ye]});let lt=ot[At],Pt=ot[1-At];m.pass(xe,Pt.frame,Me,Ye,{fresh:ot[2].color,range:ot[2].range,old:lt.color,oldRange:lt.range,lensSize:[Me,Ye],small:[Me,Ye],grid:1,offset:[0,0],aim:N,lens:ee,wasAim:Ce?.aim??N,wasLens:Ce?.lens??ee,step_:mt,trust:y?Ue:0,still:Math.min(1,ie/6),leak:0}),At=1-At}return y=dt,m.pass(f,Be,Ke,qe,{...Ie,soft:dt?ot[At].color:Et,softs:dt?1:0,views:Mt?0:1,herd:s??Et,herds:Ct?1:0,view:Et,card:St,cards:D?1:0,eye:Y,aim:N,lens:ee,lensSize:[Ke,qe],pixel:2*ee[1]/qe,gain:1}),Ue=1,Ce={aim:N,lens:ee,eye:Y},Y}let[at,rt]=o.probe,Ze=[0,1,2].map(()=>{let d=m.texture(e.TEXTURE_2D,e.RGBA16F,at,rt,0,{mips:!0,aniso:4});return e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),{t:d,f:m.frame([[d]])}}),Ne=[0,1,2],it=-1,et=1,nt=!1,ft={},gt=!0,ct=64,tt=Math.round(rt*.75),Yt,to;function so(){if(Yt||(Yt=m.texture(e.TEXTURE_2D,e.RGBA16F,tt*4,tt),to=m.frame([[Yt]])),we()&&ce){let d=Pe([0,0,0]),D=le();for(let Y=0;Y<4;Y++){let ee=Y*Math.PI/2,N=Math.cos(ee),Ie=Math.sin(ee);S.paint(to,Y*tt,0,tt,tt,D,d,[N,0,Ie,0,1,0,-Ie,0,N],[1,1.4,0,0],()=>!0)}}else e.bindFramebuffer(e.FRAMEBUFFER,to),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT);return{herd:Yt,herds:we()?1:0}}function Zo(d){let D=gt?.25:3;if(et+=d/D,et>=1&&nt&&(Ne=[Ne[1],Ne[2],Ne[0]],nt=!1,et=0,gt=!1),it<0&&!nt&&(ft={...le(),...so(),ends:[62,90],eye:Pe([0,0,0]),size:[at,rt],gain:1,steps:o.probeSteps,stride:o.stride*1.8,pixel:Math.PI/rt*1.2},it=0),it>=0){let Y=Math.min(ct-it,Math.max(1,Math.ceil(ct*d/(D*.8))));e.enable(e.SCISSOR_TEST),e.scissor(it*at/ct,0,Y*at/ct,rt),m.pass(te,Ze[Ne[2]].f,at,rt,ft),e.disable(e.SCISSOR_TEST),it+=Y,it>=ct&&(it=-1,nt=!0,m.mips(Ze[Ne[2]].t))}}function co(){for(let d=0;d<2;d++)it=0,ft={...le(),...so(),ends:[62,90],eye:Pe([0,0,0]),size:[at,rt],gain:1,steps:o.probeSteps,stride:o.stride*1.8,pixel:Math.PI/rt*1.2},m.pass(te,Ze[Ne[2]].f,at,rt,ft),m.mips(Ze[Ne[2]].t),Ne=[Ne[1],Ne[2],Ne[0]];it=-1,nt=!1,et=1,gt=!1}let Jo=m.texture(e.TEXTURE_2D,e.RGBA32F,1,1,0,{filter:e.NEAREST}),Qo=m.frame([[Jo]]),ea=m.program(Le,"uniform sampler3D light;uniform vec3 at;out vec4 o;void main(){o=textureLod(light,at,0.);}"),oo=e.createBuffer();e.bindBuffer(e.PIXEL_PACK_BUFFER,oo),e.bufferData(e.PIXEL_PACK_BUFFER,16,e.STREAM_READ),e.bindBuffer(e.PIXEL_PACK_BUFFER,null);let Bt=null,$t=1,ao=1,lo=11,fo=new Float32Array(4);function ta(d){if(we())ao=S.shade(w.lamp);else if(Bt)e.clientWaitSync(Bt,0,0)!==e.TIMEOUT_EXPIRED&&(e.bindBuffer(e.PIXEL_PACK_BUFFER,oo),e.getBufferSubData(e.PIXEL_PACK_BUFFER,0,fo),e.bindBuffer(e.PIXEL_PACK_BUFFER,null),e.deleteSync(Bt),Bt=null,ao=Math.exp(-(1/Math.max(.02,fo[0])-1)/6*9));else if(++lo>=12){lo=0;let D=Pe([0,0,0]);m.pass(ea,Qo,1,1,{light:v.light,at:[D[0]/32,D[1]/8,D[2]/32]}),e.bindBuffer(e.PIXEL_PACK_BUFFER,oo),e.readPixels(0,0,1,1,e.RGBA,e.FLOAT,0),e.bindBuffer(e.PIXEL_PACK_BUFFER,null),Bt=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0)}$t+=(ao-$t)*(1-Math.exp(-1.6*d))}let oa=48,mo=()=>({lamp:w.lamp,thick:oa,swell:K(),raw:T}),ro=!1,uo=!1;return{gl:e,g:m,light:w,compiled:m.compiled,begin(){uo||(uo=!0,r(),t(6),I.bake(),Ae())},tier:se,plan:o,light0(){this.begin(),r(),Ae()},get kind(){return c},get here(){return Pe([0,0,0])},get weather(){return u},get shade(){return $t*z},get way(){return R},set walls(d){H=void 0,d.length&&(H={wallAt:new Float32Array(12),wallU:new Float32Array(12),wallV:new Float32Array(12),wallEye:[0,0,0]},d.slice(0,3).forEach((D,Y)=>{let ee=N=>{let Ie=N[0]*N[0]+N[1]*N[1]+N[2]*N[2];return N.map(st=>st/Ie)};H.wallAt.set([...D.at,D.round?2:1],Y*4),H.wallU.set(ee(D.u),Y*4),H.wallV.set(ee(D.v),Y*4)}))},set calm(d){U=d},get flash(){return ke[3]*w.gain},test(d){ke=d},get uniforms(){return le()},get picture(){return Se},get range(){return Oe?.full[Oe.flip].range},get size(){return[Ke,qe]},get probe(){return{a:Ze[Ne[0]].t,b:Ze[Ne[1]].t,mix:Math.min(1,et)}},grow(d,D=7,Y){this.begin(),r(),C[0]=D%50*41,c=d,n=0,he=ze=void 0,i="",ve=D,ce=!1,_e=6;let ee=wo(d,D,Y);return v.build(ee),fe=ee.hearts,ke=[0,0,0,0],De=4,B=[Math.max(.02,Math.min(ee.low,ee.deck.open<1.5?ee.deck.level-ee.deck.thick:9)-.35),Math.min(8-.03,ee.top+.35)],Ae(),v.relight(),v.shine(mo(),999),Ue=0,gt=!0,it=-1,nt=!1,et=1,co(),gt=we(),ee},set(d){let D=u;u={...u,...d},["sun","azimuth","cover","mist","level"].some(Y=>D[Y]!==u[Y])&&(ro=!0),["sun","azimuth","cover","mist","level","cirrus","rays","crisp","sheet","wings","halo"].some(Y=>D[Y]!==u[Y])&&(gt=!0,it=-1)},draw(d,D,Y=.016){r(),ro&&v.done&&(Ae(),v.relight(),ce=!1,ro=!1),v.shine(mo(),o.layers),ge(D),ae+=D,pe+=D*Math.min(2,u.speed/.012),V+=D*u.stir*.006,C[0]=(C[0]+D*u.speed)%2048,C[1]=C[2]=0;let ee;return _.tune(u.wind,28,u.swell),_.run(ae,D),x(Pe([0,0,0]),D),d&&(ee=je(d)),Zo(Y),ta(Y),ee},ballNow(){r(),co()},set rush(d){me=d},set reach(d){Fe=d,Ue=0},get herds(){return X},set herds(d){X=d,Ue=0},get windows(){return S.stats},recipe(d){r(),t(d)},set zone(d){Z=d,Ue=0},get cards(){return xt},set cards(d){xt=d,Ue=0},reset(){Ue=0},dispose(){m.dispose()}}}var Fa=[["","Sea clouds",{}],["fair","Fair weather",{}],["angels","Angel wings",{}],["streets","Cloud streets",{}],["layers","Layered sky",{}],["between","Two layers",{}],["veil","Veiled sun",{}],["waves","Rolling ceiling",{}],["lenses","Lens clouds",{}],["fleece","Soft pancakes",{}],["horizon","Storm far away",{}],["towers","Towers",{}]],Ft=2048;function Mr(e,se,m=!1){let o=jo(e,m?"eco":"high"),{g:r}=o,W=r.program(Le,se+`
uniform sampler2D ball,old;uniform float share,house;out vec4 o;
void main(){
vec2 uv=gl_FragCoord.xy/vec2(${Ft}.,${Ft/4}.);float y=uv.y*uv.y,a=(uv.x-.5)*6.2831853;
vec4 fresh=house>.5?textureLod(ball,vec2(uv.x,.5+.5*uv.y),0.):domeAt(vec3(sin(a)*sqrt(1.-y*y),y,-cos(a)*sqrt(1.-y*y)),0.);
o=mix(textureLod(old,uv,0.),fresh,share);
}`),Te=r.program(Le,`
uniform sampler2D view,old;uniform float share;uniform vec2 size;uniform mat3 aim;uniform vec4 lens;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/size;vec3 d=normalize(aim*vec3((u*2.-1.)*lens.xy+lens.zw,-1.));
o=mix(textureLod(old,vec2(atan(d.x,-d.z)*.15915494+.5,sqrt(max(d.y,0.))),0.),textureLod(view,u,0.),share);}`),xe=r.program(Le,_t+`
out vec4 o;uniform vec2 here;
void main(){
vec2 p=here+(gl_FragCoord.xy/256.-.5)*32.;float v=mapKind>.5?cloudAt(vec3(p.x,0.,p.y),0.):0.;
o=vec4(mapKind>.5?mix(exp(-11.*v),1./(1.+4.5*v),.5):smoothstep(.10,.8,textureLod(light,vec3(p/WIDE,.35/HIGH),0.).r));
}`),te=()=>{let Z=r.texture(e.TEXTURE_2D,e.RGBA16F,Ft,Ft/4,0,{mips:!0});return e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),{t:Z,f:r.frame([[Z]])}},f=[te(),te()],ne=te(),g=r.texture(e.TEXTURE_2D,e.RGBA8,256,256),T=r.frame([[g]]),b=0,t=1,v=0,j=7,oe=7,$e=!1,be=!1,Ee=[],u,c=0,B=9,C=1,ae=!1,pe={},V="",w=()=>({domeA:f[0].t,domeB:f[1].t,domeMix:o.probe.mix,domeWide:Ft});function Ae(){e.depthMask(!0),e.bindVertexArray(null),e.disable(e.SCISSOR_TEST)}return{clouds:o,get ready(){return!be&&($e||=o.compiled()===1)},get kind(){return b},get share(){return t},aim(Z,_){v=Z,pe={sun:_.sun,azimuth:_.azimuth,cover:_.cloudy??.5,cirrus:Math.min(1.4,_.cirrus),mist:_.mist+.2,rays:.12+.5*Math.min(1,_.mist),level:.02,speed:.012*_.drift,stir:_.drift,banks:0,flash:0,halo:.6},j=_.sown||7},run(Z,_){try{return this.paint(Z,_)}catch(q){return be=!0,console.warn("Clouds unavailable",q),Ae(),null}},paint(Z,_){if(!this.ready||!v&&!b&&t>=1)return null;(v!==b||v&&j!==oe)&&(r.pass(W,ne.f,Ft,Ft/4,{...b?w():_.domes,old:ne.t===f[0].t?f[1].t:f[0].t,ball:f[0].t,house:0,share:1}),r.mips(ne.t),b=v,oe=j,t=0,B=9,V="",Ee=[],b&&(o.set(pe),o.grow(Fa[b][0],oe))),t=Z.now?1:Math.min(1,t+Z.dt/3);let q=b>0,I=Math.min(1,Math.sqrt(32e5/(Z.width*Z.height)))*2/Z.fine,E=Math.round(Z.width*I),M=Math.round(Z.height*I),F=Z.project,$=[1/F[0],1/F[5],F[8]/F[0],F[9]/F[5]],P=[0,1,2,4,5,6,8,9,10].map(a=>Z.aim[a]),Ve=_.sky;if(q){B+=Z.wait;let a=JSON.stringify(pe);a!==V&&(B>.35||Z.now)&&(V=a,B=0,o.set(pe));let n=Z.eye.map(p=>p*.001);if(o.draw({width:E,height:M,aim:P,lens:$,eye:n},Z.dt,Z.wait),Z.now){for(let p=0;p<5;p++)o.draw({width:E,height:M,aim:P,lens:$,eye:n},0,0);o.ballNow()}Ve=o.picture}let A=o.probe,he=[A.a,A.b];ae=!1,Z.now||!q||t<1?Ee=[]:Ee[1]&&Ee[1]===he[0]&&Ee[0]!==he[0]&&(f.reverse(),Ee=[he[0]]);for(let a=0;a<2;a++)Ee[a]!==he[a]&&(r.pass(W,f[a].f,Ft,Ft/4,{..._.domes,old:ne.t,ball:he[a],house:+q,share:t}),r.mips(f[a].t),Ee[a]=he[a],ae=!0);if(t<1&&(Ee=[]),q&&(Z.now||c++%3===0)){let a=o.here;r.pass(xe,T,256,256,{...o.uniforms,here:[a[0],a[2]]})}C+=((q?.16+.84*o.shade:1)-C)*(Z.now?1:1-Math.exp(-1.5*Z.wait));let ze=Ve;if(Ve&&t<1){if(!u||u.w!==E||u.h!==M){u&&(r.free(u.t),r.drop(u.f));let a=r.texture(e.TEXTURE_2D,e.RGBA16F,E,M);u={t:a,f:r.frame([[a]]),w:E,h:M}}r.pass(Te,u.f,E,M,{view:Ve,old:ne.t,share:t*t*(3-2*t),size:[E,M],aim:P,lens:$}),ze=u.t}return Ae(),{sky:ze,domes:w(),shade:q?g:null,direct:C,own:!q,fresh:ae}},dispose(){o.dispose()}}}export{Mr as skies,Fa as skyNames};
/*Cloud engine for ASITube, December 2026. Original code.

Ideas learned from, no code copied:
- Cloud Lab by Lovis Odin, MIT licence, https://github.com/lovisdotio/cloud-lab
  (clouds built from seeded ellipsoids, a cached light volume, several orders of scattering)
- Vitrine by Felix Yang, MIT licence, https://github.com/felixpy/vitrine
  (temporal rebuilding of a low resolution cloud picture, clipping of its history)
*/
