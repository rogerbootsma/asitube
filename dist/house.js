import{A as io,Aa as bn,B as Ie,Ba as ur,Ca as pr,D as Qt,Da as ua,E as so,Ea as dr,G as Qa,H as It,J as Ta,K as Uo,L as yo,M as sa,N as zo,P as Za,Q as Ja,R as er,S as tr,T as Et,U as Go,V as za,W as la,Y as or,Z as ar,_ as rr,a as Na,aa as lo,b as Yo,ba as nr,c as Va,ca as qt,d as ga,da as ca,e as ka,ea as Wo,f as Oa,fa as ir,g as Ha,ga as Aa,h as ia,ha as Ea,i as Co,ia as sr,j as To,ja as _a,k as oo,ka as Jo,l as Xa,la as He,m as $a,ma as ea,n as Qo,na as Lt,o as xo,oa as Ao,p as Ma,pa as Zt,q as ja,qa as lr,ra as cr,s as Zo,sa as fa,ta as Bo,v as Ka,w as Ya,x as Ft,xa as ma,y as ao,ya as fr,z as Yt,za as mr}from"./house-core.js?v=d94ff89fa260eb20";var hr=e=>Math.exp(Math.sign(e)*.08);function vr(e,c,a,o){if(e.ctrlKey||e.metaKey||e.altKey)return!1;switch(e.key){case"Home":o();break;case"ArrowLeft":c(.08,0);break;case"ArrowRight":c(-.08,0);break;case"ArrowUp":c(0,.06);break;case"ArrowDown":c(0,-.06);break;case"+":case"=":a(.93);break;case"-":a(1.07);break;default:return!1}return!0}var xn=["none","orbit","neon","aurora","fireworks","video","player"],yn=`precision highp float;precision highp int;
in vec2 uv;out vec4 pixel;
uniform float time,aspect,shown;uniform int which;uniform sampler2D video;uniform vec2 fit;uniform vec3 zones[8];
float h(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=mat2(.8,.6,-.6,.8)*p*2.03+3.1;a*=.5;}return v;}
vec3 orbit(vec2 p){
vec2 c=vec2(.25,-2.75);float r=2.35,d=length(p-c),a=atan(p.x-c.x,p.y-c.y);
float sun=-.55+.10*time*.25;sun=mix(-.42,.30,.5+.5*sin(time*.05-1.2));
vec3 col=vec3(0.);
for(int i=0;i<2;i++){vec2 g=p*(34.+30.*float(i))+time*.02,k=floor(g);float s=h(k+float(i)*9.);col+=step(.965,s)*exp(-dot(fract(g)-.5,fract(g)-.5)*170.)*vec3(.7,.82,1.)*(.4+.6*sin(time*2.+s*90.)*.3+.3);}
float day=exp(-abs(a-sun)*2.4),edge=d-r;
float air=exp(-max(edge,0.)*24.)*step(0.,edge);
col=mix(col,vec3(0.),air*.8);
col+=air*(vec3(.16,.42,1.)*(.12+1.6*day)+vec3(1.,.42,.12)*exp(-abs(a-sun)*9.)*1.5);
if(edge<0.){
vec2 q=vec2(a*2.6+time*.008,(r-d)*3.);
float land=smoothstep(.50,.56,fb(q*2.2)),cloud=smoothstep(.46,.78,fb(q*vec2(3.,7.)+7.));
vec3 g=mix(vec3(.010,.045,.12),vec3(.07,.075,.035),land);g=mix(g,vec3(.62,.68,.75),cloud);
float city=land*(1.-cloud)*step(.80,n(q*70.))*n(q*16.);
col=g*(.02+1.5*day*exp(-(-edge)*1.4))+vec3(1.,.62,.25)*city*.5*(1.-day)+vec3(.12,.36,.9)*exp(edge*9.)*(.10+1.2*day);
}
vec2 s=c+(r+.015)*vec2(sin(sun),cos(sun));float g=length(p-s);
col+=vec3(1.,.86,.62)*(.008/(g*g+.004))*.55+vec3(1.,.50,.22)*.045/(g*1.6+.10)*exp(-g*1.1)+vec3(.5,.7,1.)*.05*exp(-abs(p.y-s.y)*60.)/(abs(p.x-s.x)+.2);
return col;
}
vec3 neon(vec2 p){
float y=p.y+.12;vec3 col=mix(vec3(.55,.05,.42),vec3(.03,.01,.12),smoothstep(-.05,.95,y));
float r=length(p-vec2(0.,.26));
float slit=step(.0,sin((p.y-.26)*70.+time*.6)+1.6+(p.y-.10)*5.);
col=mix(col,mix(vec3(1.4,.16,.55),vec3(1.6,1.05,.22),smoothstep(-.05,.62,p.y)),smoothstep(.375,.365,r)*slit);
col+=vec3(1.,.2,.5)*.09/(r+.16);
float ridge=.10+.24*pow(abs(p.x)*.72,1.3)*(n(vec2(p.x*5.+9.,1.))+.5*n(vec2(p.x*14.,3.)));
if(y<ridge&&y>0.)col=mix(vec3(.02,.005,.06),vec3(.25,.05,.5),smoothstep(ridge-.012,ridge,y));
if(y<0.){
float z=.24/(-y+.002),x=p.x*z*2.4;vec2 g=abs(fract(vec2(x,z*2.2+time*1.6))-.5);
vec2 w=fwidth(vec2(x,z*2.2))*.9+.02;
float l=max(smoothstep(.5-w.x,.5,g.x),smoothstep(.5-w.y,.5,g.y))*exp(-z*.12);
col=vec3(.03,.0,.08)+vec3(.15,.95,1.3)*l*.85+vec3(1.2,.3,.6)*.5*exp(-abs(p.x)*5.)*exp(y*4.);
}
return col;
}
vec3 aurora(vec2 p){
vec3 col=mix(vec3(.008,.03,.05),vec3(.004,.006,.03),smoothstep(-.3,.9,p.y));
vec2 g=p*46.,k=floor(g);col+=step(.955,h(k))*exp(-dot(fract(g)-.5,fract(g)-.5)*36.)*.6;
for(int i=0;i<3;i++){
float f=float(i),x=p.x*(1.1+.25*f)+f*2.7,b=-.05+.20*f+.24*sin(x*1.4+time*.10+f)+.16*fb(vec2(x*1.6+time*.05,f));
float d=p.y-b,ray=.45+.75*n(vec2(x*15.+3.*sin(time*.12+x),time*.25+f));
float v=smoothstep(-.03,.05,d)*exp(-max(d,0.)*(2.4+f))*ray;
col+=v*mix(vec3(.08,1.05,.45),vec3(.62,.16,.95),smoothstep(.05,.62,d))*(.85-.18*f);
}
float m=-.46+.20*fb(vec2(p.x*2.2+4.,1.))+.05*n(vec2(p.x*20.,2.));
float lake=-.52;
if(p.y<m)col=vec3(.004,.008,.014)+.03*vec3(.1,.5,.35)*smoothstep(m-.05,m,p.y);
if(p.y<lake){float q=lake-p.y;vec2 r=vec2(p.x+.012*sin(p.y*90.+time)*q*8.,0.);col=vec3(.02,.12,.10)*(.6+.6*n(vec2(p.x*3.+time*.1,p.y*40.)))*exp(-q*1.4)+vec3(.03,.2,.13)*exp(-q*6.);}
return col;
}
vec3 works(vec2 p){
vec3 col=mix(vec3(.02,.012,.05),vec3(.004,.004,.02),p.y+.5);
float city=-.62+.18*h(vec2(floor(p.x*13.),2.))*step(.2,h(vec2(floor(p.x*13.),5.)))+.03;
vec3 light=vec3(0.);
for(int i=0;i<7;i++){
float f=float(i),T=time*.42+f*.53,id=floor(T),t=fract(T);
vec2 c=vec2((h(vec2(id,f))-.5)*2.9,.12+.42*h(vec2(id,f+7.)));
vec3 tone=.55+.45*cos(6.283*(h(vec2(id,f+3.))+vec3(0.,.33,.67)));tone=mix(tone,vec3(1.,.72,.35),.25);
float e=1.-exp(-t*4.5),fade=pow(1.-t,1.6);
light+=tone*fade*exp(-length(p-c)*3.4)*.5;
for(int j=0;j<54;j++){
float a=float(j)*2.39996+h(vec2(float(j),id))*.5,q=sqrt((float(j)+.5)/54.)*(.82+.3*h(vec2(float(j),f))),s=.46+.24*h(vec2(f,id));
vec2 w=vec2(cos(a),sin(a))*q*s,d=w*e-vec2(0.,.22*t*t),tail=w*(e-(1.-exp(-max(0.,t-.07)*4.5)))-vec2(0.,.22*(t*t-pow(max(0.,t-.07),2.)));
vec2 r=p-c-d;float k=clamp(-dot(r,tail)/(dot(tail,tail)+1e-6),0.,1.),l=length(r+tail*k);
col+=mix(vec3(1.,.95,.85),tone,min(1.,t*5.+k))*fade*(.000022/(l*l+.000016))*(1.-.85*k)*(.75+.5*sin(time*30.+a*7.)*t);
}
}
col+=light*.10;
if(p.y<city){vec2 g=vec2(p.x*90.,p.y*70.);col=vec3(.006,.006,.012)+light*.10+vec3(1.,.7,.35)*.5*step(.90,h(floor(g)))*step(.4,fract(g.x))*step(.45,fract(g.y));}
return col;
}
void main(){
vec2 p=(uv-.5)*vec2(16./9.,1.)*2.;p*=.5*1.2;
vec3 c;
if(which==0)c=vec3(0.);
else if(which==6){
vec3 sum=vec3(0.);float all=0.;
for(int i=0;i<8;i++){int k=i<4?i:i+1;vec2 d=uv-vec2(k%3,2-k/3)*.5;float w=1./(dot(d,d)+.03);sum+=zones[i]*w;all+=w;}
c=sum/all;
}
else if(which==1)c=orbit(p*1.15);
else if(which==2)c=neon(p*1.1);
else if(which==3)c=aurora(p);
else if(which==4)c=works(p*1.2);
else{
vec2 q=(uv-.5)/fit+.5;
c=max(abs(q.x-.5),abs(q.y-.5))>.5?vec3(0.):texture(video,q).rgb;
c=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));
}
pixel=vec4(min(c,vec3(3.))*shown,1.);
}`;function br(e,c){let a=c?960:1920,o=Math.round(a*9/16),r=new so(a,o,{type:xo,depthBuffer:!1,generateMipmaps:!0,minFilter:oo,magFilter:To});r.texture.anisotropy=8;let S=new qt({glslVersion:Ft,depthTest:!1,depthWrite:!1,fragmentShader:yn,vertexShader:"precision highp float;in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}",uniforms:{time:{value:0},which:{value:0},shown:{value:1},video:{value:null},fit:{value:new Yt(1,1)},zones:{value:Array.from({length:8},()=>new Ie)}}}),F=new Et(new lo(2,2),S),g=new ca;F.frustumCulled=!1;let P=new Float32Array(24),s=!1,ne=0,v="none",A=null,u=!0,t=0;return{texture:r.texture,width:a,get film(){return v},get moving(){return v==="video"?!!A&&!A.paused:v==="player"?s||ne>0:v!=="none"},show(f){v=f,s=!1,S.uniforms.which.value=xn.indexOf(f),u=!0},video(f){A=f,S.uniforms.video.value?.dispose();let D=new or(f);D.colorSpace=Zo,D.minFilter=D.magFilter=To,D.generateMipmaps=!1,S.uniforms.video.value=D,this.show("video")},glow(f){for(let D=0;D<24;D++)P[D]=f[6+D];(v!=="player"||s)&&this.show("player"),ne=1.2},mirror(f){this.video(f),v="player",s=!0},bright(f){S.uniforms.shown.value!==f&&(S.uniforms.shown.value=f,u=!0)},update(f){if(!u&&!this.moving)return!1;if(t+=f,S.uniforms.time.value=t,ne>0){let D=S.uniforms.zones.value,G=1-Math.exp(-Math.max(f,.001)*9);ne-=f,D.forEach((_e,oe)=>{_e.x+=(P[oe*3]-_e.x)*G,_e.y+=(P[oe*3+1]-_e.y)*G,_e.z+=(P[oe*3+2]-_e.z)*G})}if(A){let D=(A.videoWidth||16)/(A.videoHeight||9)/(a/o);S.uniforms.fit.value.set(Math.min(1,D),Math.min(1,1/D))}return e.setRenderTarget(r),e.render(F,g),u=!1,!0},warm(){let f=e.getRenderTarget();e.setRenderTarget(r);let D=e.compileAsync(F,g);return e.setRenderTarget(f),D},seek(f){t=f,u=!0},dispose(){r.dispose(),S.uniforms.video.value?.dispose(),S.dispose(),F.geometry.dispose()}}}var pa=class{progress=0;manual=null;exploring=!1;home=new io;offset=new io;point=new Ie;inverse=new io;facing=new io;aim=new It;middle=new Ie(He.x,He.y,He.z);up=new Ie(0,1,0);reset(c){this.home.copy(c).invert(),this.progress=0,this.manual=null,this.exploring=!1}look(){this.exploring=!0,this.manual=null}zoom(c){return this.exploring?!1:(this.manual=ao.clamp((this.manual??this.progress)-Math.log(c)*1.65,0,1.05),!0)}get centered(){return!this.exploring}focus(){this.manual=1}playback(){this.manual=null}apply(c,a,o,r,S=0){let F=Math.tan(c.fov*Math.PI/360),g=Math.max(He.half/c.aspect,He.high)/(.93*F),P=this.manual??(a&&!this.exploring?1:0);if(S&&!a&&!this.exploring&&this.manual===null){let f=c.position.z-He.z,D=He.high*S/(224*F);if(f>D&&f>g){let G=Math.min(1,(f-D)/(f-g));P=.5-Math.sin(Math.asin(1-2*G)/3)}}let s=this.manual!==null?.36:a&&!this.exploring?.85:.58,ne=o/s,v=this.progress=r?P:ao.clamp(P,this.progress-ne,this.progress+ne);if(!v)return P!==v;let A=Math.min(1,v),u=A*A*(3-2*A),t=c.position;if(t.x*=1-u,t.y=He.y+(t.y-He.y)*(1-u)**3,t.z+=(He.z+g/Math.max(1,v)-t.z)*u,this.offset.multiplyQuaternions(this.home,c.quaternion),this.aim.lookAt(t,this.middle,this.up),this.facing.setFromRotationMatrix(this.aim).multiply(this.offset),c.quaternion.slerp(this.facing,1-(1-u)**5),!this.exploring&&u<1){this.inverse.copy(c.quaternion).invert();let f=Math.tan(c.fov*Math.PI/360)*.985,D=0;for(let G of[-He.half,He.half])for(let _e of[-He.high,He.high]){let oe=this.point.set(G,_e,0).add(this.middle).sub(t).applyQuaternion(this.inverse);D=Math.max(D,oe.z+Math.max(Math.abs(oe.x)/c.aspect,Math.abs(oe.y))/f)}c.translateZ(D)}return v!==P}};var Sa=new Map,Fa=(e,c)=>(Sa.set(e,c),e),Ra=[];function xr(e,c,a){let o=new Go(null,c,a);return Ra.push({name:e,texture:o}),o}var La="",yr=e=>{La=e};typeof self<"u"&&!("document"in self)&&self.addEventListener("message",e=>{let c=Sa.get(e.data);if(!c)throw Error("No pattern "+e.data);let a=c();self.postMessage([e.data,a],{transfer:[a.buffer]})});async function wr(){let e=Ra;Ra=[];let c=(a,o)=>{for(let r of e)r.name===a&&!r.texture.image.data&&(r.texture.image.data=o,r.texture.needsUpdate=!0)};if(typeof Worker<"u"&&La)try{let a=new Worker(La,{type:"module"});try{await new Promise((o,r)=>{let S=e.length;a.onmessage=F=>{c(...F.data),--S||o()},a.onerror=F=>{F.preventDefault(),r(Error("No second thread"))};for(let F of e)a.postMessage(F.name)})}finally{a.terminate()}}catch{}for(let a of e)a.texture.image.data||(await new Promise(o=>setTimeout(o)),c(a.name,Sa.get(a.name)()))}function da(e){let c=new Set;function a(o){if(!(!o||typeof o!="object"||ArrayBuffer.isView(o)||c.has(o))){if(c.add(o),o.isTexture){o.image?.close?.(),o.dispose();return}if(o.isRenderTarget||o.isBufferGeometry){o.dispose();return}if(o.isMaterial){a(o.uniforms),a(o.map),o.dispose();return}if(o.isObject3D){a(o.geometry),a(o.material),a(o.children),o.sky&&a(o.sky),o.steady&&a(o.steady);return}if(o instanceof Map||o instanceof Set){for(let r of o.values())a(r);return}if(!(o instanceof ArrayBuffer||o instanceof EventTarget||o.isWebGLRenderer))for(let r of Object.values(o))a(r)}}a(e)}var wn=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler3D;precision highp sampler2DShadow;
`,Qe="void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}";function gr(e){let c={},a=[],o=new Set,r=new Set,S=new Set,F=new Set,g=e.getExtension("KHR_parallel_shader_compile"),P=e.createVertexArray(),s=()=>g?a.filter(i=>e.getProgramParameter(i.id,g.COMPLETION_STATUS_KHR)).length/a.length:1;function ne(i,q,w=""){let x=globalThis.coldStart;x&&(q=q.replace("void main(){",`void main(){if(gl_FragCoord.x<-${x}.)discard;`));let M=e.createProgram();for(let[O,re]of[[e.VERTEX_SHADER,i],[e.FRAGMENT_SHADER,q]]){let B=e.createShader(O);e.shaderSource(B,wn+""+re),e.compileShader(B),e.attachShader(M,B)}e.linkProgram(M);let z;function fe(){if(z)return;let O=performance.now();if(!e.getProgramParameter(M,e.LINK_STATUS)){let B=(e.getAttachedShaders(M)||[]).map(j=>e.getShaderInfoLog(j)).join(" ")+e.getProgramInfoLog(M);throw Error("Cloud shader "+B)}for(let B of e.getAttachedShaders(M)||[])e.detachShader(M,B),e.deleteShader(B);z=[],e.useProgram(M),w&&(c[w]=Math.round(performance.now()-O));let re=0;for(let B=0;B<e.getProgramParameter(M,e.ACTIVE_UNIFORMS);B++){let{name:j,type:L,size:N}=e.getActiveUniform(M,B),te=e.getUniformLocation(M,j),K=[e.SAMPLER_2D,e.SAMPLER_3D,e.SAMPLER_2D_ARRAY,e.SAMPLER_2D_SHADOW].includes(L);K&&e.uniform1i(te,re),z.push({key:j.replace("[0]",""),type:L,at:te,size:N,unit:K?re++:-1})}}let Te={id:M,ready:fe,use(O={}){fe(),e.useProgram(M);for(let re of z){let B=O[re.key];if(B!==void 0){if(re.unit>=0){e.activeTexture(e.TEXTURE0+re.unit),e.bindTexture(B.kind,B.id);continue}switch(re.type){case e.FLOAT:typeof B=="number"?e.uniform1f(re.at,B):e.uniform1fv(re.at,B);break;case e.INT:case e.BOOL:e.uniform1i(re.at,+B);break;case e.FLOAT_VEC2:B.length?e.uniform2fv(re.at,B):e.uniform2f(re.at,B.x,B.y);break;case e.FLOAT_VEC3:B.length&&typeof B!="function"&&typeof B.length=="number"?e.uniform3fv(re.at,B):e.uniform3f(re.at,B.x,B.y,B.z);break;case e.FLOAT_VEC4:e.uniform4fv(re.at,B);break;case e.UNSIGNED_INT_VEC4:e.uniform4uiv(re.at,B);break;case e.FLOAT_MAT3:e.uniformMatrix3fv(re.at,!1,B);break;case e.FLOAT_MAT4:e.uniformMatrix4fv(re.at,!1,B.elements??B);break;default:throw Error("Uniform "+re.key)}}}}};return a.push(Te),Te}let v=e.getExtension("EXT_texture_filter_anisotropic");function A(i,q,w,T,x=0,M={}){let z=e.createTexture();o.add(z),e.activeTexture(e.TEXTURE0),e.bindTexture(i,z);let fe=M.mips?Math.floor(Math.log2(Math.max(w,T)))+1:1;x?e.texStorage3D(i,fe,q,w,T,x):e.texStorage2D(i,fe,q,w,T);let Te=M.filter??e.LINEAR,O=M.wrap??e.CLAMP_TO_EDGE;e.texParameteri(i,e.TEXTURE_MAG_FILTER,Te),e.texParameteri(i,e.TEXTURE_MIN_FILTER,M.mips?e.LINEAR_MIPMAP_LINEAR:Te);for(let re of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T,e.TEXTURE_WRAP_R])(re!==e.TEXTURE_WRAP_R||i===e.TEXTURE_3D)&&e.texParameteri(i,re,O);return M.aniso&&v&&e.texParameterf(i,v.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.aniso,e.getParameter(v.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),{id:z,kind:i}}function u(i,q){let w=e.createFramebuffer();if(r.add(w),e.bindFramebuffer(e.FRAMEBUFFER,w),i.forEach(([T,x,M],z)=>{T.kind===e.TEXTURE_2D?e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+z,T.kind,T.id,M||0):e.framebufferTextureLayer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+z,T.id,M||0,x||0)}),q&&e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,q.id,0),e.drawBuffers(i.length?i.map((T,x)=>e.COLOR_ATTACHMENT0+x):[e.NONE]),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Cloud target unavailable");return w}function t(i,q,w,T){let x=e.createRenderbuffer();return F.add(x),e.bindRenderbuffer(e.RENDERBUFFER,x),e.renderbufferStorageMultisample(e.RENDERBUFFER,i,q,w,T),x}function f(i,q,w,T,x,M=0,z=0){e.bindFramebuffer(e.FRAMEBUFFER,q),e.viewport(M,z,w,T),e.bindVertexArray(P),i.use(x),e.drawArrays(e.TRIANGLES,0,3)}function D(i){e.activeTexture(e.TEXTURE0),e.bindTexture(i.kind,i.id),e.generateMipmap(i.kind)}function G(...i){for(let q of i)q&&(e.deleteTexture(q.id),o.delete(q.id))}function _e(...i){for(let q of i)q&&(e.deleteFramebuffer(q),r.delete(q))}function oe(...i){for(let q of i)q&&(e.deleteRenderbuffer(q),F.delete(q))}function ae(i,q){let w=e.createBuffer();return S.add(w),e.bindBuffer(i,w),e.bufferData(i,q,e.STATIC_DRAW),w}function d(i){e.deleteBuffer(i),S.delete(i)}return{gl:e,compiled:s,waits:c,scrap:d,program:ne,texture:A,frame:u,store:t,pass:f,mips:D,free:G,drop:_e,shed:oe,buffer:ae,empty:P,textures:o,dispose(){for(let i of a)e.deleteProgram(i.id);for(let i of o)e.deleteTexture(i);for(let i of r)e.deleteFramebuffer(i);for(let i of S)e.deleteBuffer(i);for(let i of F)e.deleteRenderbuffer(i);e.deleteVertexArray(P)}}}var Io=128,kr=`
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
`,gn=kr+`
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
}`,kn=kr+`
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
}`;function Mr(e){let{gl:c}=e,a=e.texture(c.TEXTURE_3D,c.RGBA16F,Io,Io,Io,{wrap:c.REPEAT,mips:!0}),o=e.program(Qe,gn,"block"),r=e.texture(c.TEXTURE_2D,c.RGBA8,1024,1024,0,{wrap:c.REPEAT,mips:!0,aniso:8}),S=e.program(Qe,kn,"fibres"),F=[[1,0,1,0],[1.126,-.203,1.176,-.2425],[.795,.121,.817,.107],[1.37,.405,1.2105,.43],[1.336,.411,1.204,.4315],[1.512,.095,1.34,.165],[.943,.034,.972,.021]];function g(P=0){for(let ne=0;ne<Io;ne++){let v=e.frame([[a,ne]]);e.pass(o,v,Io,Io,{slice:ne,recipe:P,fit:F[P]}),e.drop(v)}e.mips(a);let s=e.frame([[r]]);e.pass(S,s,1024,1024,{raw:a}),e.drop(s),e.mips(r)}return{raw:a,ice:r,bake:g}}var ta={z:16,half:1.15,floor:2.75},go=10,gt={valley:{title:"Cloud valleys",sheet:0,deck:{level:1.1,relief:1,thick:.55,open:.52,roll:.45,cells:0,firm:.5,silk:.16,body:1}},towers:{title:"Towers",sheet:.35,deck:{level:.95,relief:.62,thick:.42,open:.58,roll:.35,cells:.25,firm:.36,silk:.26,body:.85}},fair:{title:"Fair weather",scatter:{alone:!0,chance:.36,apart:2.5},wings:.45,sheet:0,deck:{level:.6,relief:.2,thick:.2,open:2,roll:0,cells:0,firm:.5,silk:0,body:1}},angels:{title:"Angel wings",scatter:{alone:!0,chance:.24,apart:2.6,big:.42},wings:1.25,sheet:0,deck:{level:.6,relief:.2,thick:.2,open:2,roll:0,cells:0,firm:.5,silk:0,body:1}},layers:{title:"Layered sky",sheet:0,roof:.25,deck:{level:1.25,relief:.18,thick:.28,open:.5,roll:.3,cells:1,firm:.24,silk:.4,body:.5},upper:{level:6.9,thick:.26,relief:.06,open:.66,roll:.15,firm:.42,silk:.25,body:.62}},fleece:{title:"Soft pancakes",sheet:.25,deck:{level:2.15,relief:.26,thick:.3,open:.52,roll:.5,cells:1,firm:.18,silk:.62,body:.46}},carpet:{title:"Cloud carpet",sheet:.2,deck:{level:2.05,relief:.46,thick:.75,open:-1,roll:1,cells:0,firm:.36,silk:.24,body:1}},between:{title:"Between two layers",fall:1,sheet:0,roof:.32,deck:{level:1.75,relief:.55,thick:.55,open:.36,roll:.6,cells:0,firm:.36,silk:.26,body:1},upper:{level:6.75,thick:.42,relief:.2,open:.4,roll:.55,firm:.4,silk:.35,body:.85}},streets:{title:"Cloud streets",scatter:{alone:!0,chance:.66,apart:3.6,along:1.7,rows:1,big:.5},wings:.35,sheet:.15,deck:{level:.6,relief:.2,thick:.2,open:2,roll:0,cells:0,firm:.5,silk:0,body:1}},honeycomb:{title:"Honeycomb",sheet:0,deck:{level:1.6,relief:.34,thick:.36,open:.44,roll:0,cells:0,firm:.42,silk:.14,body:.95,comb:1}},lenses:{title:"Lens clouds",sheet:0,even:1,deck:{level:1.3,relief:.34,thick:.4,open:.44,roll:1,cells:0,firm:.18,silk:.6,body:.8}},veil:{title:"Veiled sun",sheet:0,roof:.2,halo:1,deck:{level:1.1,relief:.22,thick:.26,open:.72,roll:.2,cells:.8,firm:.3,silk:.3,body:.6},upper:{level:7.1,thick:.24,relief:.04,open:-.25,roll:.5,firm:.05,silk:1.2,body:.03}},waves:{title:"Rolling ceiling",fall:1,sheet:0,roof:.75,deck:{level:1.25,relief:.26,thick:.5,open:.1,roll:.7,cells:0,firm:.22,silk:.5,body:.9},upper:{level:7,thick:.45,relief:.7,open:-.12,roll:.6,firm:.12,silk:1.2,body:1}},horizon:{title:"Storm on the horizon",sheet:.3,deck:{level:1.2,relief:.22,thick:.3,open:.62,roll:.4,cells:.7,firm:.28,silk:.35,body:.7}},storm:{title:"Thunderstorm",sheet:0,deck:{level:1.15,relief:.85,thick:.6,open:-.9,roll:.3,cells:0,firm:.38,silk:.16,body:1}}};function Tr(e,c=7,a){let o=0,r=new Float32Array(go*8192),S=c*2654435761+97>>>0,F=8,g=0,P=[],s=()=>(S=Math.imul(S,1664525)+1013904223>>>0)/4294967296,ne=(l,m,R)=>{let y=Math.max(0,Math.min(1,(R-l)/(m-l)));return y*y*(3-2*y)},v=(l,m,R)=>l+(m-l)*R,A=l=>Math.max(0,Math.min(1,l)),u=l=>(s()*2-1)*l,t=(l,m)=>l+(m-l)*s(),f=1,D=0,G=1,_e=!1;function oe(l,m,R,y,k,W,J){if(gt[e].scatter?.alone){F=1,g=3;return}if(!(y<.02||m+k<W||Math.abs(R-ta.z)-y<ta.half&&m+k>ta.floor&&m-k<ta.floor+3.4)){if((o+1)*go>r.length){let me=new Float32Array(r.length*2);me.set(r),r=me}r.set([l,m,R,y,k,W,J,A(f),A(D),A(G)],o++*go),!_e&&(F=Math.min(F,Math.max(W,m-k)),g=Math.max(g,m+k))}}function ae(l,m,R,y,k){_e=!0,oe(l,m,R,y,k,-9,-.35),_e=!1}let d=u(.6),i=Math.cos(d),q=Math.sin(d);function w(l,m,R,y,k,W,J,Le){if(y<.1||f<.22)return;let me=Math.round((Le?4.5:8)*v(.3,1,f)*t(.7,1.25));for(let de=0;de<me;de++){let ge=s()*6.2832,ie=Math.min(1,t(-.35,1.05)),Y=Math.sqrt(1-ie*ie),ye=Math.cos(ge)*Y+W*.7,ee=Math.sin(ge)*Y+J*.7,$=Math.hypot(ye,ie,ee)||1,se=y*(.2+.42*Math.pow(s(),1.7)),V=y*t(.72,.98);if(se<.058)continue;let p=l+ye/$*V,X=m+ie/$*V,le=R+ee/$*V;oe(p,X,le,se,se*t(.82,1.05),k,Math.min(.12,se*.7)),w(p,X,le,se,k,ye/$,ee/$,Le+1)}}let T=(l,m,R,y,k,W,J,Le=0)=>{oe(l,m,R,y,y*t(.82,1.06),k,.5),w(l,m,R,y,k,W,J,0)};function x(l,m,R,y,k,W,J){oe(l,m,R,y*.7,y*t(.6,.78),k,.5);let Le=s()*6.2832,me=3+Math.floor(s()*3);for(let de=0;de<me;de++){let ge=Le+de*2.4+u(.5),ie=de?t(-.35,.85):t(.45,.95),Y=Math.sqrt(1-ie*ie),ye=Math.cos(ge)*Y+W*.6,ee=Math.sin(ge)*Y+J*.6,$=Math.hypot(ye,ie,ee)||1,se=y*(de?t(.3,.58):t(.56,.74)),V=y*t(.5,.8),p=l+ye/$*V,X=m+ie/$*V,le=R+ee/$*V;oe(p,X,le,se,se*t(.8,1.1),k,.5),w(p,X,le,se,k,ye/$,ee/$,0)}}function M(l,m,R,y,k,W,J,Le,me=0){y=Math.max(y,(k-me)/5);let de=u(.8)*y*Math.min(1.3,k/3),ge=s()*6.2832,ie=t(.55,1.05),Y=me+y*.45,ye=l,ee=m,$=R+Y,se=y,V=0;for(;V<16&&Y<k-y*.45;V++){let p=A(Y/k);se=y*v(1.08,ie,p)*(.52+.86*Math.pow(s(),.9)),p>.6&&(se=Math.max(se,y*t(.62,.95))),Y+se>k&&(se=Math.max(y*.52,k-Y));let X=ge+V*2.1+u(.7),le=y*t(.12,.62),ue=de*p*p*p;ye=l+W*Y+i*ue+Math.cos(X)*le,ee=m+J*Y+q*ue+Math.sin(X)*le,$=R+Y,f=Le*v(.55,1.1,ne(.15,.8,p))*t(.8,1.1),G=v(.7,1,ne(.1,.5,Le)),x(ye,$,ee,se,R,Math.cos(X)*.7,Math.sin(X)*.7);let h=se*t(.72,1.22),Q=f,be=Y+h*.55;if(f=Le*.38,G*=.85,oe(v(ye,l+W*be+i*ue,.6),R+be,v(ee,m+J*be+q*ue,.6),se*t(.52,.72),se*t(.5,.7),R,.5),f=Q,p>.08&&p<.72&&s()<.85){let we=X+3.1416+u(1.1),b=se*t(.4,.95),C=se*t(.85,1.2);ae(l+W*be+i*ue+Math.cos(we)*C,R+be+u(se*.2),m+J*be+q*ue+Math.sin(we)*C,b,b*t(.45,.8))}Y+=h}return[ye,$,ee,se]}function z(l,m,R,y,k,W){for(let J=0;J<W;J++){let Le=s()*6.2832,me=y*t(.85,1.5),de=t(.11,.25)*Math.min(1,.5+y*.5),ge=R+t(0,.55)*Math.min(1.4,k);f=t(0,.3),G=t(.08,.42),D=0;let ie=l+Math.cos(Le)*me,Y=m+Math.sin(Le)*me;for(let ye=0,ee=3+Math.floor(s()*3);ye<ee;ye++)oe(ie+u(de*2.2),ge+u(de*.7),Y+u(de*1.4),de*t(.8,1.9),de*t(.45,.8),R-.05,.14)}}function fe(l,m,R,y,k,W,J){let Le=Math.cos(W),me=Math.sin(W);for(let de=0,ge=Math.round(7+y*7);de<ge;de++){let ie=Math.sqrt(s())*1.02,Y=s()*6.2832,ye=Math.cos(Y)*ie*y,ee=Math.sin(Y)*ie*y*k,$=y*t(.2,.42)*(1.15-.45*ie);f=J*v(.6,.05,ne(.35,1,ie)),G=v(1,.16,ne(.5,1.02,ie)),oe(l+Le*ye-me*ee,R+$*.1+u(.03),m+me*ye+Le*ee,$,$*t(.4,.62)*(1.1-.4*ie),R+u(.05)+.06*ie,.5)}}function Te(l,m,R,y){let k=f,W=G;f=.1,D=1;for(let J=0,Le=1+(s()<.4?1:0);J<Le;J++){G=.17;let me=y*(1.25-.35*J),de=m+y*.1+J*.13;oe(l,de,R,me*.62,Math.max(.07,me*.12),m-9,.4);for(let ge=0;ge<16;ge++){let ie=ge*.3927+u(.1),Y=me*t(.55,.92);G=.12,oe(l+Math.cos(ie)*Y,de-Y*Y/me*.62,R+Math.sin(ie)*Y,me*.3,Math.max(.065,me*.09),m-9,.4)}}f=k,D=0,G=W}function O(l,m,R,y,k,W,J=.16){let Le=s()*6.2832,me=t(.5,1),de=Math.cos(Le),ge=Math.sin(Le);D=0;let ie=(p,X)=>{let le=Math.cos(X)*p*k,ue=Math.sin(X)*p*k*me;return[m+de*le-ge*ue,R+ge*le+de*ue]},Y=i*J,ye=q*J,ee;if(l==="heap")return re(m,R,y,k,W,J);if(l==="wreck"){for(let p=0,X=Math.round(8+k*9);p<X;p++){let[le,ue]=ie(Math.sqrt(s())*1.15,s()*6.2832),h=k*t(.14,.34),Q=y+Math.pow(s(),1.5)*W,be=Q-y;f=t(0,.22),G=t(.14,.55),oe(le+Y*be*2,Q,ue+ye*be*2,h*t(1,1.6),h*t(.5,.9),y-.05,.5),s()<.5&&oe(le+Y*be*2+u(h),Q+u(h*.5),ue+ye*be*2+u(h),h*.7,h*.5,y-.05,.2)}return}let $=l==="puff"?t(.35,.95):t(l==="mound"?.55:.8,1);fe(m,R,y,k*(l==="chimney"?1.25:l==="bank"?.8:l==="puff"?.72:.9),me,Le,$);let se=(p,X)=>{for(let le=0;le<p;le++){let[ue,h]=ie(t(.45,1.15),s()*6.2832);M(ue,h,y,k*t(.14,.3),X*t(.35,1.1),Y+u(.2),ye+u(.2),$*t(.3,1))}},V=(p,X)=>{let le=s()*6.2832,ue=X*t(.18,.45),h=k*t(.15,.26),Q=t(.22,.62);M(p[0]*0+m+Y*ue-Math.cos(le)*Q*ue*.55,R+ye*ue-Math.sin(le)*Q*ue*.55,y,h,ue+X*t(.22,.5),Y+Math.cos(le)*Q,ye+Math.sin(le)*Q,$*t(.55,1.05),ue)};if(l==="puff"){for(let p=0,X=2+Math.floor(k*5);p<X;p++){let[le,ue]=ie(s()*.62,s()*6.2832),h=k*t(.24,.52);f=$*t(.6,1.1),G=t(.6,1),x(le,y+h*.4+s()*s()*Math.max(0,W-h*1.5),ue,h,y,(le-m)/k,(ue-R)/k)}if(s()<.5){let[p,X]=ie(t(.4,.9),s()*6.2832);ae(p,y+W*t(.3,.8),X,k*t(.2,.4),k*t(.15,.3))}}else if(l==="mound"){let p=ie(s()*.35,s()*6.2832);for(let X=0,le=Math.round(3+k*2.4);X<le;X++){let[ue,h]=X?ie(Math.pow(s(),.7)*.85,s()*6.2832):p,Q=Math.hypot(ue-m,h-R)/k;M(ue,h,y,k*t(.2,.42)*(1.1-.35*Q),W*(X?v(1,.35,Q)*t(.45,1):1),Y+(ue-m)/k*.15,ye+(h-R)/k*.15,$*t(.5,1.05))}}else if(l==="chimney")ee=M(m,R,y,k*t(.44,.62),Math.min(W,k*3.4),Y*1.4,ye*1.4,$),se(3+Math.floor(s()*3),W*.38),s()<.6&&V(ee,W*.8);else if(l==="bank"){for(let p=0,X=3+Math.round(k*1.4);p<X;p++){let le=(p+.5)/X*2-1+u(.12),ue=m+de*le*k*1.25,h=R+ge*le*k*1.25,Q=W*(p===Math.floor(X*.4)?1:t(.28,.92)),be=M(ue+u(k*.15),h+u(k*.15),y,k*t(.2,.36),Q,Y,ye,s()<.75?t(.8,1.05):t(.2,.5));(!ee||be[1]>ee[1])&&(ee=be)}se(3+Math.round(k*1.5),W*.4)}else{let[p,X]=ie(s()*.25,s()*6.2832),le=.4;l==="tower"&&(W=Math.min(W,k*2.7)),ee=M(p,X,y,k*t(le,le+.14),W,Y,ye,$);let ue=l==="storm"?7:1+Math.floor(s()*1.8+k*.3);for(let we=0;we<ue;we++){let b=s()<.6,[C,ce]=ie(b?t(.25,.5):t(.5,.85),s()*6.2832);M(C,ce,y,k*t(.24,.42),W*(l==="storm"?t(.62,.98):b?t(.62,.95):t(.3,.65)),Y+(C-m)/k*(l==="storm"?-.02:.1),ye+(ce-R)/k*(l==="storm"?-.02:.1),s()<.7?t(.75,1.05):t(.2,.5))}let h=s()*6.2832,Q=k*t(.3,.46),be=W*t(.62,.86);for(let we=1;we<=3+Math.floor(k)&&be>k*.25;we++){let b=h+u(.45),C=Q*we*t(.85,1.15);M(p+Math.cos(b)*C,X+Math.sin(b)*C,y,k*t(.24,.44)*(1-.06*we),be,Y+Math.cos(b)*.08,ye+Math.sin(b)*.08,$*v(1.05,.45,we/5)*t(.75,1.1)),be*=t(.52,.88)}for(let we=0,b=Math.floor(s()*2.6);we<b;we++)V(ee,W*t(.6,.95));se(Math.round(3+k*2),W*.36);for(let we=0,b=2+Math.round(k*.8);we<b;we++){let[C,ce]=ie(t(.75,1.1),s()*6.2832),_=W*t(.25,.85),he=k*t(.16,.34);ae(C+Y*_,y+_,ce+ye*_,he*1.2,he*t(.6,1.1))}}if(ee&&W>1.4&&s()<.45){let p=ee[3]*t(.35,.7),X=ee[1]+ee[3]*t(-.4,.7),le=ee[3]*t(1.3,2.2);for(let ue=0;ue<9;ue++)f=t(.05,.35),G=t(.2,.6),oe(ee[0]+i*le+u(p*1.5),X+u(p*.7),ee[2]+q*le+u(p*1.2),p*t(.35,.8),p*t(.25,.55),-9,.3)}if(W>1.5&&s()<.14){let p=y+W*t(.35,.6),X=p-y;f=.12,D=.55,G=.35;let le=s()*6.2832;for(let ue=0;ue<9;ue++){let h=k*t(.3,1.1),Q=t(.25,.5)*Math.min(1.2,k),be=u(.9)+le;G=v(.3,.07,h/k-.3),oe(m+Y*X+Math.cos(be)*h,p+u(.12),R+ye*X+Math.sin(be)*h,Q*1.6,Math.max(.09,Q*.2),p-.14,.4)}D=0}ee&&l!=="storm"&&W>2.2&&s()<.18&&Te(ee[0],ee[1]+ee[3]*.7,ee[2],ee[3]*1.1),z(m,R,y,k,W,Math.round(l==="puff"?1+k*3:3+k*4))}function re(l,m,R,y,k,W,J=.25){let Le=s()*6.2832,me=t(.62,1),de=Math.cos(Le),ge=Math.sin(Le),ie=t(.28,.85),Y=t(.88,1.08);D=0;let ye=(h,Q)=>{let be=Math.cos(Q)*h*y,we=Math.sin(Q)*h*y*me;return[l+de*be-ge*we,m+ge*be+de*we]};fe(l,m,R,y*.98,me,Le,Y);let ee=s()*6.2832,[$,se]=ye(J*s(),ee),V=Math.round(6+y*5+k*1.5),p=s()<.6,[X,le]=ye(t(.45,.75),ee+3.1416+u(.9)),ue=t(.62,.92);for(let h=0;h<V;h++){let Q=h?Math.pow((h+.3)/V,.62)*.9:0,[be,we]=h?ye(Q,ee+h*2.39996+u(.5)):[$,se],b=Math.min(1,Math.hypot(be-$,we-se)/(y*(1+J))),C=p?Math.min(1,Math.hypot(be-X,we-le)/(y*.75)):1,ce=Math.max(Math.pow(1-b*b,ie+(p?.45:0)),ue*Math.pow(1-C*C,ie)),_=h?Math.max(y*.22,k*ce*(s()<.22?t(.3,.6):t(.62,1))):k,he=Math.min(_*.62,Math.max(y*v(.46,.2,b)*t(.8,1.2),_/5.2)),ze=s()*6.2832,xe=he*.5;for(let Ge=0;Ge<14;Ge++){let ke=Math.min(1,xe/_),Re=xe+he*.95>=_,De=he*v(1.06,.8,ke)*(Re?t(.86,1.02):t(.82,1.12)),Se=he*t(.05,.3),Ce=Re?Math.max(De*.5,_-De):xe,Ue=be+W*i*Ce+(be-$)*.1*ke+Math.cos(ze+Ge*2.2)*Se,Xe=we+W*q*Ce+(we-se)*.1*ke+Math.sin(ze+Ge*2.2)*Se;f=Y*v(.45,1.12,ne(.1,.7,Ce/k))*t(.85,1.1),G=v(.75,1,ne(0,.3,ke));let vt=Math.hypot(be-$,we-se)||1;if(x(Ue,R+Ce,Xe,De,R,(be-$)/vt*.6*b,(we-se)/vt*.6*b),Re){for(let Mt=0,je=4+Math.floor(s()*4);Mt<je;Mt++){let Oe=s()*6.2832,ct=t(.05,.98),nt=Math.sqrt(1-ct*ct),Ye=De*t(.3,.52);f=Y*t(.95,1.2),T(Ue+Math.cos(Oe)*nt*De*.72,R+Ce+ct*De*.66,Xe+Math.sin(Oe)*nt*De*.72,Ye,R,Math.cos(Oe)*nt,Math.sin(Oe)*nt)}break}xe+=De*t(.55,.8)}}for(let h=0,Q=Math.round(4+y*4);h<Q;h++){let be=d+u(.9),we=y*t(.7,1.18),b=k*t(.02,.42)*(1.25-we/y*.6),C=y*t(.1,.22);f=t(0,.28),G=t(.12,.5),oe(l+Math.cos(be)*we+i*W*b,R+b,m+Math.sin(be)*we+q*W*b,C*t(1,1.7),C*t(.5,.9),R-.03,.4)}z(l,m,R,y,k*.6,Math.round(2+y*2))}function B(l,m,R,y,k){f=.05,D=1;let W=d+1.57+u(.5),J=Math.cos(W),Le=Math.sin(W);for(let me=0,de=Math.round(4+y*9);me<de;me++){let ge=(me/(de-1)-.5)*2*y+u(.12),ie=k*t(.35,1.1)*(1-.45*Math.abs(ge/y)),Y=l+J*ge,ye=R+Le*ge;for(let ee=0;ee<8;ee++){let $=ee/7;G=v(.17,0,$),oe(Y-i*$*$*ie*.75,m-$*ie,ye-q*$*$*ie*.75,t(.17,.24)*(1-.35*$),ie*.17+.08,-9,.3)}}D=0,G=1}function j(l,m,R,y,k){let W=d+1.57+u(.25),J=Math.cos(W),Le=Math.sin(W),me=m;for(let de=0;de<k;de++){let ge=y*v(1,.58,de/Math.max(1,k-1||1))*t(.86,1.14),ie=ge*t(.11,.17),Y=u(y*.1),ye=u(y*.1);for(let ee=-4;ee<=4;ee++){let $=ee/4;f=.55,D=1,G=v(1,.35,$*$)*(de%2?.85:1);let se=ge*(1-.55*$*$);oe(l+Y+J*$*ge*1.05,me,R+ye+Le*$*ge*1.05,se,Math.max(.075,ie*(1-.62*$*$)),-9,.5)}f=.12,G=.2,oe(l+Y+i*ge*.3,me-ie*.2,R+ye+q*ge*.3,ge*1.35,Math.max(.07,ie*.35),-9,.4),me+=ie*t(1.25,2)+.05}D=0,G=1,f=1}let L=(...l)=>{let m=s()*l.reduce((R,[,y])=>R+y,0);for(let[R,y]of l)if(m-=y,m<=0)return R;return l[0][0]};function N(l,m,R=()=>!0){let y=[];for(let k=0;k<l*60&&y.length<l;k++){let W=s()*32,J=s()*32;R(W,J)&&y.every(([Le,me])=>{let de=Math.abs(Le-W),ge=Math.abs(me-J);return Math.hypot(Math.min(de,32-de),Math.min(ge,32-ge))>m})&&y.push([W,J])}return y}let te=(l,m)=>(R,y)=>l.some(([k,W])=>Math.hypot(k-R,W-y)<m),K=(l,m)=>(R,y)=>{let k=Math.abs(y-ta.z);return k>l&&k<m},et=gt[e].deck,H=et.level-.35;function We(l,m){for(let[R,y]of l){let k=m++%4===3,W=m%4===0||m===3,J=t(2.5,3.1),Le=W?t(4.6,5.3):5.75;if(O("storm",R,y,H,J,Le,.1),P.push([R+.4,H+2.6,y]),W)continue;let me=H+5.55,de=J*t(1.75,2.2);for(let ge=0;ge<210;ge++){let ie=s()*6.2832,Y=Math.sqrt(s()),ye=1+.22*Math.sin(ie*3+R)+.13*Math.sin(ie*7+y),ee=Math.cos(ie)*Y*de*1.5*ye+de*.42,$=Math.sin(ie)*Y*de*(1-.15*Math.cos(ie))*ye,se=t(.6,1.3)*(1.15-.5*Y),V=v(.8,.09,Math.pow(Y,.62))*t(.8,1.15);f=v(.5,.08,ne(.1,.6,Y)),D=v(.25,1,ne(.15,.65,Y)),G=v(1,.12,ne(.35,1,Y)),oe(R+.4+ee,me+.42-V*.82+u(.03)+.1*(1-Y),y+$,se*1.35,V,me-3,.5)}for(let ge=0;ge<70;ge++){let ie=s()*6.2832,Y=t(.25,.72),ye=Math.cos(ie)*Y*de*1.5+de*.42,ee=Math.sin(ie)*Y*de,$=t(.16,.34);f=.3,D=.45,G=v(.8,.3,Y),oe(R+.4+ye,me+.42-v(.8,.09,Math.pow(Y,.62))*1.75,y+ee,$*1.2,$*.8,me-3,.2)}for(let ge=0;ge<70;ge++){let ie=s()*6.2832,Y=s(),ye=J*(.42+.8*Y*Y)*t(.55,1);f=k?.2:v(.8,.4,Y),D=.3*Y,G=1;let ee=R+.35+Math.cos(ie)*ye,$=y+Math.sin(ie)*ye,se=t(.36,.62);oe(ee,me-1.7+1.6*Y,$,se,se*t(.7,.95),H,.4),w(ee,me-1.7+1.6*Y,$,se,H,Math.cos(ie),Math.sin(ie),1)}D=0,f=k?.3:1,G=1;for(let ge=0;ge<(k?2:6);ge++)T(R+.5+u(J*.42),me+t(.1,.3),y+u(J*.42),t(.3,.55),me-1,0,0,0);k||Te(R+.5,me+.85,y,J*.4)}}if(a)for(let l of a)O(l.shape,l.x,l.z,l.base??H,l.R,l.tall);else if(e==="valley"){for(let[l,m]of N(8,5,K(3.1,9)))O(L(["heap",4],["tower",2.5],["bank",1]),l,m,H,t(1.5,2.4),t(2.1,2.9)+1.9*Math.pow(s(),2));for(let[l,m]of N(24,2.6,K(2,16)))O(L(["heap",5],["mound",1],["tower",1.5],["wreck",1.3]),l,m,H,t(.7,1.6),.6+1.8*Math.pow(s(),1.5));for(let[l,m]of N(34,1.1))O(L(["heap",3],["puff",2],["wreck",2]),l,m,H+.1,t(.3,.8),t(.4,1.1))}else if(e==="towers"){for(let[l,m]of N(8,6,K(4.1,16)))O(L(["tower",5],["heap",4],["bank",1]),l,m,H,t(1.7,2.9),2.8+3.4*Math.pow(s(),.9),.12);for(let[l,m]of N(24,2.2))O(L(["heap",5],["mound",1],["tower",1],["wreck",2]),l,m,H,t(.6,1.5),.5+1.9*Math.pow(s(),2.2));for(let[l,m]of N(46,1))O(L(["puff",3],["wreck",2]),l,m,H+.05,t(.3,.7),t(.4,.9))}else if(e==="fair"){let l=N(34,3);for(let[m,R]of l)O(L(["heap",8],["tower",1.5],["wreck",.6]),m,R,.95+u(.06),t(.8,1.6),.9+1.9*Math.pow(s(),1.2),.2);for(let[m,R]of N(140,.8,te(l,3.2)))O(L(["heap",4],["puff",3],["wreck",1.5]),m,R,.95+u(.06),t(.25,.65),t(.35,.95))}else if(e==="layers"){for(let[l,m]of N(10,5.2,K(3.4,16)))O(L(["tower",3],["heap",2.5]),l,m,H-.1,t(1.2,2.3),1.9+3.6*Math.pow(s(),1.1),.18);for(let[l,m]of N(9,4,K(2.6,16))){f=.2,D=.75;let R=t(2.9,4.6);for(let y=0;y<16;y++){let k=Math.sqrt(s()),W=s()*6.2832,J=t(.35,.8);G=v(.6,.12,k),oe(l+Math.cos(W)*k*2.3,R+u(.05),m+Math.sin(W)*k*1.3,J*1.4,t(.07,.13),-9,.4)}D=0}for(let[l,m]of N(16,3))O(L(["heap",3],["wreck",2]),l,m,H,t(.6,1.3),t(.6,1.3))}else if(e==="between"){for(let[l,m]of N(7,6,K(3.6,16)))O(L(["tower",3],["heap",3]),l,m,H-.2,t(1.4,2.4),t(2.4,4.9),.14);for(let[l,m]of N(16,3))O(L(["heap",4],["wreck",1]),l,m,H,t(.8,1.6),t(.7,1.5));for(let[l,m]of N(11,3.8,K(7.5,16)))B(l,6.42,m,t(.7,1.8),t(1,2.6))}else if(e==="streets")for(let l=0;l<10;l++){let m=s()*2,R=16+(l-4.5)*3.2+u(.25),y=1+Math.floor(s()*2.99),k=s()*6.28,W=t(.7,1.15);for(;m<32;){let J=.5+.5*Math.sin(m/32*6.2832*y+k),Le=(t(.3,.5)+.52*J*s())*W,me=R+Math.sin(m/32*6.2832*2+l*1.7)*.22+u(.16);O(L(["heap",6],["puff",2],["wreck",.6]),m,me,.95+u(.04),Le,Le*t(.75,1.2)+1.1*J*Math.pow(s(),2.2),.18),s()<.35&&O("puff",m+u(.5),me+u(.6),.95+u(.05),t(.14,.28),t(.16,.34)),m+=Le*t(1,1.5)+(s()<.1+.22*(1-J)?t(.7,2.2):0)}}else if(e==="honeycomb"){for(let[l,m]of N(9,5,K(2.6,16)))O("heap",l,m,H-.05,t(.8,1.5),t(.8,1.9));for(let[l,m]of N(20,2))O(L(["puff",2],["wreck",1]),l,m,H+.1,t(.3,.6),t(.35,.7))}else if(e==="lenses"){for(let[l,m]of N(9,6.4,K(4.2,16)))j(l,t(3,5.1),m,t(1.5,2.9),2+Math.floor(s()*4));for(let[l,m]of N(9,4.6,K(3,16)))j(l,t(2.5,6.4),m,t(.7,1.5),1+Math.floor(s()*2));for(let[l,m]of N(4,7))j(l,t(6.6,7.1),m,t(1.4,2.4),1+Math.floor(s()*2));for(let[l,m]of N(8,5,K(3,16)))O("mound",l,m,H,t(.8,1.5),t(.6,1.1))}else if(e==="veil"){for(let[l,m]of N(18,4))O(L(["heap",6],["puff",1]),l,m,H,t(.8,1.7),.8+1.6*Math.pow(s(),1.5),.2);for(let[l,m]of N(40,1.3))O(L(["puff",3],["wreck",2]),l,m,H+.05,t(.25,.6),t(.3,.8))}else if(e==="waves"){for(let[l,m]of N(5,7,K(4,16)))O(L(["tower",2],["heap",3]),l,m,H-.2,t(1.4,2.2),t(1.8,3.6),.2);for(let[l,m]of N(8,4.6,K(7.5,16)))B(l,6.1,m,t(.6,1.4),t(1,2.2))}else if(e==="horizon"){for(let[l,m]of N(26,2.6,K(0,9)))O(L(["heap",4],["puff",1],["wreck",1.5]),l,m,H,t(.4,1),t(.4,1.1));We(N(2,14,K(12,15)),1);for(let[l,m]of N(14,2.6,K(9.5,16)))O(L(["heap",4],["tower",1.5]),l,m,H,t(1,2),t(1.2,3.6))}else if(e==="fleece")for(let[l,m]of N(4,8,K(5,16)))O(L(["tower",1],["mound",1]),l,m,H-.4,t(.9,1.5),t(1.2,2.1));else if(e==="carpet"){for(let[l,m]of N(4,7,K(6,16)))O("heap",l,m,H-.2,t(1.3,2.1),t(1.2,2.7));for(let[l,m]of N(12,3.5,K(2.5,16)))O("mound",l,m,H-.1,t(.9,1.9),t(.5,.85))}else{We(N(4,10.5,K(6,16)),0);for(let[l,m]of N(26,2.4))O(L(["heap",5],["tower",1.5],["wreck",2]),l,m,H,t(.9,1.8),t(1,3.1));for(let[l,m]of N(50,1))O(L(["puff",2],["wreck",2],["mound",1]),l,m,H,t(.3,.7),t(.4,1.1))}let Ve=a?void 0:gt[e].upper;return Ve&&(g=Math.max(g,Ve.level+Ve.thick+.25)),{even:gt[e].even,lumps:r.subarray(0,o*go),count:o,deck:et,upper:Ve,low:F,top:g,hearts:P}}var zr={ultra:{side:640,tall:160,glow:320,rise:80,mood:224},high:{side:512,tall:128,glow:256,rise:64,mood:192},eco:{side:384,tall:96,glow:192,rise:48,mood:160},lite:{side:256,tall:64,glow:128,rise:32,mood:128}},qa=`
const float WIDE=${32}.,HIGH=${8}.;
uniform sampler3D shape,light,raw;
uniform sampler3D mood;
uniform float swell;
uniform float vary;
float region(vec2 q){return vary*(sin(q.x*.043+q.y*.021+1.3)*sin(q.y*.057-q.x*.017+.4)+.6*sin(q.x*.019-q.y*.031+4.));}
float hull(vec3 p,float lod){return textureLod(shape,vec3(p.xz/WIDE,p.y/HIGH),lod).r-.5+swell+region(p.xz);}
`,Ar=`
layout(location=0) in vec3 at;layout(location=1) in vec4 body;
uniform float level;uniform float side;out vec2 q;flat out vec4 b;flat out float dy;
void main(){
vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
float r=body.x+abs(body.w);
q=c*r;b=body;dy=level-at.y;
gl_Position=vec4((at.xz+q)/WIDE*2.-1.,0.,1.);
}`.replace("uniform float level",`const float WIDE=${32}.;uniform float level`),Mn=`
in vec2 q;flat in vec4 b;flat in float dy;uniform float level;out vec4 o;
void main(){
float r=b.x,ry=b.y;vec3 v=vec3(q/r,dy/ry);float l=length(v);
vec3 g=vec3(q/(r*r),dy/(ry*ry));
float d=l>.001?l*(1.-l)/max(1e-4,length(g)):min(r,ry);
d=min(d,min(r,ry));
d=min(d,(level-b.z)*.9);
o=b.w<0.?vec4(0.,clamp(.5+d,0.,1.),0.,1.):vec4(clamp(.5+d,0.,1.),0.,0.,1.);
}`,Tn=Ar.replace("uniform float level;uniform float side;","layout(location=2) in vec3 kind;uniform float level;uniform float side;flat out vec3 k;").replace("q=c*r;","q=c*r;k=kind;"),zn=`
in vec2 q;flat in vec4 b;flat in float dy;flat in vec3 k;out vec4 o;
void main(){
float far=min(b.w,.35),w=max(0.,1.-length(vec3(q/(b.x+far),dy/(b.y+max(far,.22)))));
w=w*w*min(b.x,.8);o=vec4(k*w,w);
}`,An=`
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
}`,En=`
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
}`,_n=5,Rn=`
uniform sampler3D shape;uniform int from;uniform sampler2D below;uniform float columns;out vec4 o;
void main(){
if(from<0){
vec2 uv=gl_FragCoord.xy/columns;int n=textureSize(shape,1).z,split=int(float(n)*${(_n/8).toFixed(4)});float roof=0.,under=float(n+2),top=0.;
for(int k=0;k<n;k++)if(textureLod(shape,vec3(uv,(float(k)+.5)/float(n)),1.).r>.06){
top=float(k+2);if(k<=split)roof=float(k+2);if(k>=split)under=min(under,float(k-1));
}
o=vec4(roof/float(n),1.-under/float(n),top/float(n),1.);return;
}
ivec2 c=ivec2(gl_FragCoord.xy)*2;
vec4 m=vec4(0.);for(int i=0;i<4;i++)m=max(m,texelFetch(below,c+ivec2(i&1,i>>1),from));
o=vec4(m);
}`,Ln=qa+`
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
}`;function Er(e,c,a,o){let{gl:r}=e,{side:S,tall:F,glow:g,rise:P,mood:s}=o,ne=256,v=z=>{let fe=e.texture(r.TEXTURE_3D,z?r.R16F:r.RG16F,S,S,F,{wrap:r.REPEAT,mips:z});return r.texParameteri(r.TEXTURE_3D,r.TEXTURE_WRAP_R,r.CLAMP_TO_EDGE),fe},A=v(!0),u=e.texture(r.TEXTURE_3D,r.RGBA8,g,g,P,{wrap:r.REPEAT,mips:!0});r.texParameteri(r.TEXTURE_3D,r.TEXTURE_WRAP_R,r.CLAMP_TO_EDGE);let t=s/4,f=e.texture(r.TEXTURE_3D,r.RGBA8,s,s,t,{wrap:r.REPEAT});r.texParameteri(r.TEXTURE_3D,r.TEXTURE_WRAP_R,r.CLAMP_TO_EDGE);let D=e.texture(r.TEXTURE_2D,r.RGBA8,ne,ne,0,{wrap:r.REPEAT,mips:!0,filter:r.NEAREST});r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST_MIPMAP_NEAREST);let G=e.program(Ar,Mn,"splat"),_e=e.program(Tn,zn,"mood"),oe=e.program(Qe,An,"settle"),ae=e.program(Qe,En,"finish"),d=e.program(Qe,Rn,"cap"),i=e.program(Qe,Ln,"light");function q(z){let fe=v(!1),Te=e.texture(r.TEXTURE_3D,r.RGBA16F,s,s,t,{wrap:r.REPEAT}),O=8/F,{lumps:re,count:B}=z;function j(H,We){let Ve=8/H,l=Array.from({length:H},()=>[]);for(let W=0;W<B;W++){let J=W*go;if(re[J+3]<We||We&&re[J+6]<0)continue;let Le=re[J],me=re[J+1],de=re[J+2],ge=re[J+3],ie=re[J+4],Y=re[J+5],ye=re[J+6],ee=Math.abs(ye),$=ge+ee,se=Math.max(0,Math.floor(Math.max(me-ie-ee,Y-ee)/Ve)),V=Math.min(H-1,Math.ceil((me+ie+ee)/Ve)),p=[(Le%32+32)%32],X=[(de%32+32)%32];p[0]<$?p.push(p[0]+32):p[0]>32-$&&p.push(p[0]-32),X[0]<$?X.push(X[0]+32):X[0]>32-$&&X.push(X[0]-32);for(let le=se;le<=V;le++)for(let ue of p)for(let h of X)l[le].push(ue,me,h,ge,ie,Y,ye,re[J+7],re[J+8],re[J+9])}let m=l.reduce((W,J)=>W+J.length,0),R=new Float32Array(m),y=[],k=0;for(let W of l)y.push(k),R.set(W,k),k+=W.length;return{starts:y,buf:e.buffer(r.ARRAY_BUFFER,R),counts:l.map(W=>W.length/go)}}let L=r.createVertexArray();r.disable(r.DEPTH_TEST),r.disable(r.CULL_FACE),r.disable(r.SCISSOR_TEST),r.depthMask(!1),r.enable(r.BLEND);function N(H,We,Ve,l,m){let{starts:R,buf:y,counts:k}=j(l,m),W=go*4;H.use({side:Ve});for(let J=0;J<l;J++){let Le=e.frame([[We,J]]);r.viewport(0,0,Ve,Ve),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT),k[J]&&(r.bindVertexArray(L),r.bindBuffer(r.ARRAY_BUFFER,y),[[0,3,0],[1,4,12],[2,3,28]].forEach(([me,de,ge])=>{r.enableVertexAttribArray(me),r.vertexAttribPointer(me,de,r.FLOAT,!1,W,R[J]*4+ge),r.vertexAttribDivisor(me,1)}),H.use({level:(J+.5)*8/l}),r.drawArraysInstanced(r.TRIANGLE_STRIP,0,4,k[J])),e.drop(Le)}e.scrap(y)}r.blendEquation(r.MAX),N(G,fe,S,F,0),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ONE),N(_e,Te,s,t,.1),r.blendEquation(r.FUNC_ADD),r.disable(r.BLEND),r.bindVertexArray(null),r.deleteVertexArray(L);let te=z.deck,K=z.upper,et={upA:K?[K.level,K.thick,K.relief,K.open]:[20,0,0,2],upC:K?[K.firm,K.silk,K.body,1]:[0,0,0,0]};for(let H=0;H<t;H++){let We=e.frame([[f,H]]);e.pass(oe,We,s,s,{sums:Te,raw:c,side:s,level:(H+.5)*8/t,deckLevel:te.level,deckRelief:te.relief,deckThick:te.thick,deckOpen:te.open,deckFirm:te.firm,deckSilk:te.silk,deckBody:te.body,...et}),e.drop(We)}e.free(Te);for(let H=0;H<F;H++){let We=e.frame([[A,H]]);e.pass(ae,We,S,S,{lumps:fe,raw:c,side:S,level:(H+.5)*O,deckLevel:te.level,deckRelief:te.relief,deckThick:te.thick,deckOpen:te.open,deckRoll:te.roll,deckCells:te.cells,deckComb:te.comb??0,...et,upRoll:K?.roll??0,even:z.even??0,lane:[32/2,1.05,2.75]}),e.drop(We)}e.mips(A),e.free(fe);for(let H=0;H<=Math.log2(ne);H++){let We=e.frame([[D,0,H]]),Ve=ne>>H;r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,D.id),H&&(r.texParameteri(r.TEXTURE_2D,r.TEXTURE_BASE_LEVEL,H-1),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAX_LEVEL,H-1)),e.pass(d,We,Ve,Ve,{shape:A,below:H?D:a,from:H?0:-1,columns:ne}),e.drop(We)}r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,D.id),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_BASE_LEVEL,0),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAX_LEVEL,Math.log2(ne))}let w=P,T;function x(){w=0}function M(z,fe){if(w>=P)return!0;T??=Array.from({length:P},(Te,O)=>e.frame([[u,O]])),i.use({...z,reaches:26,shape:A,columns:g,rows:P});for(let Te=Math.min(P,w+fe);w<Te;w++)e.pass(i,T[w],g,g,{shape:A,mood:f,layer:w+.5});return w>=P?(e.mips(u),!0):!1}return{shape:A,light:u,cap:D,mood:f,build:q,relight:x,shine:M,get done(){return w>=P},CAP:ne}}var Pa=`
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
`;var _r=Pa+`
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
}`,Rr=`
uniform sampler2D air;
vec2 sphere(vec3 d){return vec2(atan(d.x,-d.z)*.15915494+.5,.5+.5*sign(d.y)*sqrt(abs(d.y)));}
vec3 airAt(vec3 d){return textureLod(air,sphere(d),0.).rgb;}
`;function Lr(e,c,a){let o=6360+c,r=Math.max(-Math.sqrt(2*c/6360)-.004,e),S=o*r,F=-S+Math.sqrt(S*S-(o*o-6460*6460)),g=0,P=0,s=0;for(let v=0;v<32;v++){let A=(v+.5)/32,u=F*2*A/32,t=F*A*A,f=Math.max(0,Math.sqrt(o*o+t*t+2*o*t*r)-6360);g+=Math.exp(-f/8)*u,P+=Math.exp(-f/1.2)*u,s+=Math.max(0,1-Math.abs(f-25)/15)*u}let ne=.0044*(.6+1.6*a);return[[.0058,65e-5],[.0135,.00188],[.0331,85e-6]].map(([v,A])=>Math.exp(-(v*g+ne*P+A*s)))}function Sr(e,c=-1,a=-1){let o=e*2654435761+97>>>0,r=()=>(o=Math.imul(o,1664525)+1013904223>>>0)/4294967296;for(let j=0;j<4;j++)r();let S=(j,L)=>j+(L-j)*r(),F=j=>(r()*2-1)*j,g=(j,L,N)=>j+(L-j)*N;c<0&&(c=Math.pow(r(),1.6)),a<0&&(a=r()<.62?r()*.45:S(.45,1));let P=g(.38,1.95,c)*S(.85,1.15),s=S(.72,1.35),ne=Math.min(4.8,P*g(.95,2,c)*s*g(1.08,.72,a)),v=new Float32Array(392),A=0,u=r()*6.2832,t=S(.05,.32)*g(1,1.5,a),f=Math.cos(u),D=Math.sin(u),G=S(.55,1),_e=r()*6.2832,oe=Math.cos(_e),ae=Math.sin(_e);function d(j,L,N,te,K,et){A<48&&v.set([j,L,N,te,te*K,Math.max(0,Math.min(1,et)),0,0],(2+A++*2)*4)}let i=(j,L)=>{let N=Math.cos(L)*j*P,te=Math.sin(L)*j*P*G;return[oe*N-ae*te,ae*N+oe*te]},q=r()*6.2832,[w,T]=i(S(.05,.4),q),x=S(.3,.95),M=r()<.55,[z,fe]=i(S(.45,.75),q+3.14+F(.9)),Te=S(.55,.9);for(let j=0,L=5+Math.round(P*1.5);j<L;j++){let[N,te]=i(j?Math.sqrt((j+.5)/L)*.72:0,j*2.4+_e);d(N,P*.16,te,P*S(.36,.52),S(.42,.62),.35-a*.3)}let O=5+Math.round(P*2.2);for(let j=0;j<O&&A<39;j++){let[L,N]=j?i(Math.pow(j/O,.6)*.86,q+j*2.39996+F(.5)):[w,T],te=Math.min(1,Math.hypot(L-w,N-T)/(P*1.25)),K=M?Math.min(1,Math.hypot(L-z,N-fe)/(P*.75)):1,et=Math.max(Math.pow(1-te*te,x),Te*Math.pow(1-K*K,x)),H=j?Math.max(P*.3,ne*et*S(.62,1)):ne,We=Math.min(H*.5,P*g(.46,.24,te)*S(.85,1.2)),Ve=a+(L*f+N*D)/P*.35,l=Math.max(1,Math.min(4,Math.round(H/(We*1.35))));for(let m=0;m<l;m++){let R=l>1?m/(l-1):1,y=We*g(1.12,.86,R)*S(.9,1.12),k=g(y*.6,H-y*.9,R);d(L+t*f*k+F(y*.28),k,N+t*D*k+F(y*.28),y,S(.86,1.05),g(.55,1.15,R)*(1-Ve*.95))}if(H>ne*.55)for(let m=0;m<2;m++){let R=r()*6.2832,y=We*S(.42,.62);d(L+t*f*H+Math.cos(R)*We*.62,H-We*S(.35,.75),N+t*D*H+Math.sin(R)*We*.62,y,1,1.1-Ve*.95)}}for(;A<47&&r()<.93;){let j=u+F(1.1),L=P*S(.75,1.35),N=ne*S(.05,.55),te=P*S(.1,.24);d(Math.cos(j)*L+t*f*N,N,Math.sin(j)*L+t*D*N,te*S(1,1.5),S(.5,.8),.02)}let re=ne*.5+.42;for(let j=0;j<A;j++){let L=(2+j*2)*4;re=Math.max(re,Math.hypot(v[L],v[L+2])+v[L+3]*.95+.16,Math.abs(v[L+1]-ne*.5)+v[L+4]*.95+.2)}let B=re;for(let j=0;j<A;j++){let L=(2+j*2)*4;B=Math.max(B,Math.hypot(v[L],v[L+1]-ne*.5,v[L+2])+v[L+3]*.95+.16)}return v.set([A,P,ne,a,r()*7,r()*7,r()*7,re+.12],0),{data:v,half:re,ball:B,tall:ne,R:P}}var Fr=[64,40],Nt=[8,6,2],oa=`
uniform sampler2D seeds;
struct Seed{int n;float R,tall,age;vec3 shift;float wide;};
Seed seedOf(int row){vec4 a=texelFetch(seeds,ivec2(0,row),0),b=texelFetch(seeds,ivec2(1,row),0);return Seed(int(a.x),a.y,a.z,a.w,b.xyz,b.w);}
vec3 boxOf(Seed s){return vec3(s.wide,-.35,s.tall+.55);}
`,Sn=`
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
`,ha=`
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
`,qr=`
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
`,Pr=oa+Sn+`
uniform vec3 lamp;uniform int row;uniform float layer;uniform vec2 corner;out vec4 o;
void main(){
Seed s=seedOf(row);vec3 b=boxOf(s),u=vec3((gl_FragCoord.xy-corner)/64.,(layer+.5)/40.);
vec3 p=vec3((u.x*2.-1.)*b.x,mix(b.y,b.z,u.z),(u.y*2.-1.)*b.x);vec2 d=bubblesAt(p,row,s);
float od=0.,at=0.,k_=clamp(s.R,.45,1.3);
for(int k=0;k<9;k++){float l=.045*pow(1.5,float(k))*k_,m=at+l*.5;at+=l;vec3 q=p+lamp*m;if(q.y>s.tall+.5)break;od+=smoothstep(-.10,.16,bubblesAt(q,row,s).x-.04)*smoothstep(-.02,.12,q.y)*l;}
float over=bubblesAt(p+vec3(0.,.30*k_,0.),row,s).x,over2=bubblesAt(p+vec3(0.,.95*k_,0.),row,s).x;
o=vec4(d,1./(1.+6.*od),1.-.52*smoothstep(-.22,.20,over)-.26*smoothstep(-.35,.35,over2));
}`;var rt=256,_o=[2917,431,67],No=2*Math.PI,Eo=9.81,Dr=No/600,Fn=[0,100*No/_o[0],110*No/_o[1],1e9],qn=`
uniform vec4 windSea,blow,swell;
float energy(vec2 k){
float l=length(k);if(l<1e-5)return 0.;
float r=sqrt(l/windSea.x),s=l<windSea.x?.07:.09;
float S=.00405/(l*l*l)*exp(-1.25*pow(windSea.x/l,2.))*pow(3.3,exp(-.5*pow((r-1.)/s,2.)))*windSea.y;
S*=exp(-l*l/90000.);
float beta=r<.95?2.61*pow(max(r,.56),1.3):r<1.6?2.28*pow(r,-1.3):pow(10.,-.4+.8393*exp(-.567*log(r*r)));beta=max(beta,.62);
float a=acos(clamp(dot(k,blow.xy)/l,-1.,1.)),h=1./cosh(beta*a),E=S*beta*.5*h*h/l;
vec2 q=vec2(dot(k,blow.zw)-swell.x,dot(k,vec2(-blow.w,blow.z)));
return E+swell.y*exp(-.5*(q.x*q.x/(swell.z*swell.z)+q.y*q.y/(swell.w*swell.w)))/(6.2831853*swell.z*swell.w);
}`,Pn=qn+`
uniform sampler2D seeds;uniform float time;uniform vec3 tiles;uniform vec4 edges;out vec4 o;
const int N=${rt};
vec2 mul(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
void main(){
ivec2 f=ivec2(gl_FragCoord.xy);int c=f.x/N;ivec2 q=ivec2(f.x%N,f.y),n=ivec2(q.x<N/2?q.x:q.x-N,q.y<N/2?q.y:q.y-N);
float dk=6.283185307/tiles[c];vec2 k=vec2(n)*dk;float l=length(k);o=vec4(0.);
if(l<=edges[c]||l>edges[c+1]||n.x==-N/2||n.y==-N/2||l<1e-5)return;
vec4 s=texelFetch(seeds,f,0),m=texelFetch(seeds,ivec2(c*N+(N-q.x)%N,(N-q.y)%N),0);
float w=s.z*time;vec2 e=vec2(cos(w),sin(w));
vec2 h=mul(s.xy,vec2(e.x,-e.y))*sqrt(energy(k)*.25)*dk+mul(vec2(m.x,-m.y),e)*sqrt(energy(-k)*.25)*dk;
vec2 ih=vec2(-h.y,h.x),Hx=ih*k.x,Hz=ih*k.y,squeeze=-h*l*1.1;
o=vec4(Hx+vec2(-Hz.y,Hz.x),squeeze);
}`,Cr=`
uniform sampler2D a;out vec4 o;uniform int M,P;uniform bool down;
vec4 cm(vec4 z,vec2 w){return vec4(z.x*w.x-z.y*w.y,z.x*w.y+z.y*w.x,z.z*w.x-z.w*w.y,z.z*w.y+z.w*w.x);}
void main(){
ivec2 f=ivec2(gl_FragCoord.xy);int base=down?0:(f.x/M)*M,n=down?f.y:f.x-base,k=n%P,q=(n/P)%RADIX,i=(n/(RADIX*P))*P+k,t=M/RADIX;
float s=6.283185307/float(RADIX);o=vec4(0.);
for(int j=0;j<RADIX;j++){int at=i+j*t;float w=s*(float(j*k)/float(P)+float((j*q)%RADIX));o+=cm(texelFetch(a,down?ivec2(f.x,at):ivec2(base+at,f.y),0),vec2(cos(w),sin(w)));}
}`,Dn=`uniform sampler2D a;uniform int layer;out vec4 o;void main(){o=texelFetch(a,ivec2(gl_FragCoord.xy)+ivec2(layer*${rt},0),0);}`;function Ur(e){let{gl:c}=e,a=90211,o=()=>(a=Math.imul(a,1664525)+1013904223>>>0,(a+.5)/4294967296),r=new Float32Array(rt*rt*3*4);for(let ae=0;ae<3;ae++)for(let d=0;d<rt;d++)for(let i=0;i<rt;i++){let q=4*(d*rt*3+ae*rt+i),w=Math.sqrt(-2*Math.log(o())),T=No*o(),x=i<rt/2?i:i-rt,M=d<rt/2?d:d-rt,z=Math.hypot(x,M)*No/_o[ae];r[q]=w*Math.cos(T),r[q+1]=w*Math.sin(T),r[q+2]=Math.max(1,Math.round(Math.sqrt(Eo*z*(1+(z/367)**2))/Dr))*Dr}let S={filter:c.NEAREST},F=e.texture(c.TEXTURE_2D,c.RGBA32F,rt*3,rt,0,S);c.texSubImage2D(c.TEXTURE_2D,0,0,0,rt*3,rt,c.RGBA,c.FLOAT,r);let g=[0,1].map(()=>{let ae=e.texture(c.TEXTURE_2D,c.RGBA32F,rt*3,rt,0,S);return{t:ae,f:e.frame([[ae]])}}),P=e.texture(c.TEXTURE_2D_ARRAY,c.RGBA16F,rt,rt,3,{wrap:c.REPEAT,mips:!0,aniso:8}),s=[0,1,2].map(ae=>e.frame([[P,ae]])),ne=e.program(Qe,Pn,"waves"),v=e.program(Qe,Cr.replaceAll("RADIX","4"),"fft4"),A=e.program(Qe,Cr.replaceAll("RADIX","2"),"fft2"),u=e.program(Qe,Dn,"slopes"),t=new Float32Array(16),f="",D={},G=9,_e=7;function oe(ae,d,i){let q=[ae,d,i].join();if(q===f)return;f=q,_e=ae;let w=8e4,T=Math.max(22*Math.cbrt(Eo*Eo/(ae*w)),.855*Eo/ae),x=T**2/Eo,M=Math.min(.0016*ae*Math.sqrt(w/Eo),.21*ae*ae/Eo),z=L=>.00405/L**3*Math.exp(-1.25*(x/L)**2)*3.3**Math.exp(-.5*((Math.sqrt(L/x)-1)/(L<x?.07:.09))**2),fe=0;for(let L=0;L<400;L++){let N=.3*x*Math.exp(L*.025);fe+=z(N)*N*.025}let Te=(M/4)**2/fe,O=No/170,re=Math.PI/180,B=L=>[Math.sin(L*re),-Math.cos(L*re)];D={windSea:[x,Te,1,0],blow:[...B(d),...B(d+38)],swell:[O,(i/4)**2,.16*O,.2*O]};let j=0;for(let L=15;L>=0;L--){let N=.01*2**L;for(let te=11;te>=0;te--){let K=N*2**((te+.5)/12);j+=z(K)*Te*Math.exp(-K*K/9e4)*K*K*K*Math.LN2/12}t[L]=j}G=9}return oe(7.5,28,1.6),{slope:P,lost:t,tune:oe,get blow(){return D.blow},get wind(){return _e},at(ae,d){let i=new Float32Array(12);for(let q=0;q<3;q++){let w=ae*1e3/_o[q],T=d*1e3/_o[q],x=(.7986*w-.6018*T)*.731+.37*q,M=(.6018*w+.7986*T)*.731+.37*q;i[q*2]=w-Math.floor(w),i[q*2+1]=T-Math.floor(T),i[6+q*2]=x-Math.floor(x),i[7+q*2]=M-Math.floor(M)}return i},run(ae,d){if(G+=d,G<.045)return;G=0,e.pass(ne,g[0].f,rt*3,rt,{...D,seeds:F,time:ae%600,tiles:_o,edges:Fn});let i=0;for(let q of[!1,!0])for(let w=1;w<rt;){let T=rt/w>=4?v:A;e.pass(T,g[1-i].f,rt*3,rt,{a:g[i].t,M:rt,P:w,down:q}),w*=rt/w>=4?4:2,i=1-i}for(let q=0;q<3;q++)e.pass(u,s[q],rt,rt,{a:g[i].t,layer:q});e.mips(P)}}}var Gr=`
uniform highp sampler2DArray waves;uniform vec2 seaAt[6];uniform vec4 blow;uniform float lost[16],seaWind;
uniform sampler2D sunMap,topMap;uniform vec3 mapAt,mapRight,mapUp,mapLamp;uniform vec2 mapHalf,topAt;uniform float mapOn,mapKind,topHalf;
float cloudAt(vec3 q,float lod){
vec3 r=q-mapAt;vec2 u=vec2(dot(r,mapRight),dot(r,mapUp))/mapHalf,e=smoothstep(1.,.86,abs(u));float in_=e.x*e.y*mapOn;if(in_<=0.)return 0.;
vec4 m=textureLod(sunMap,u*.5+.5,lod);if(m.r<.002)return 0.;
float near=m.g/m.r,far=max(near+.3,m.b/m.r);return m.r*in_*clamp((far-dot(r,mapLamp))/(far-near),0.,1.);
}
float sunAt(vec3 q,float lod){return exp(-6.*cloudAt(q,lod));}
vec2 aboveAt(vec2 x,float lod){vec2 u=(x-topAt)/topHalf,e=smoothstep(1.,.86,abs(u));vec4 m=textureLod(topMap,u*.5+.5,lod);return vec2(m.r*e.x*e.y*mapOn,.5*(m.g+m.b)/max(m.r,1e-3));}
vec3 wingSky(vec3 c,vec3 d,float blur);
vec3 seaLight(vec3 d,vec3 p,float t,float down){
vec2 ahead=normalize(d.xz+vec2(1e-6)),across=vec2(-ahead.y,ahead.x);
float slim=pixel*t*1000.,wide=slim/max(.02,down),px=max(wide/8.,slim);
vec2 along=blow.xy,k=p.xz,w=vec2(dot(k,along),dot(k,vec2(-along.y,along.x)));
float lod=log2(max(1.,wide*.001*22.));
vec4 region=textureLod(ice,k/61.+.3,max(3.,lod)),gust=textureLod(ice,k/13.7+region.rg*.2,max(3.4,lod+1.6)),roll=textureLod(ice,w/vec2(37.,3.9)+region.ba*.15,max(3.2,lod+2.8)),paw=textureLod(ice,k/3.1+.6,max(3.,lod+3.));
float g_=(region.a-.5)*.9+(gust.a-.5)*.8+(roll.b-.45)*.55+(paw.a-.5)*.35;
float rough=clamp(1.+1.5*g_,.30,2.1);
float film=smoothstep(.62,.36,abs(gust.b-.5)*3.+paw.b*.5)*smoothstep(1.0,.5,rough)*.6;rough*=1.-.5*film;
vec2 S=vec2(0.);float lean=0.;
for(int i=0;i<3;i++){
float T=vec3(${_o.map(e=>e.toFixed(1)).join()})[i];if(wide>T*.5&&slim>T*.12)continue;
vec2 q=seaAt[i]+d.xz*t*1000./T,a=ahead*wide/T,b=across*slim/T;
vec4 s=textureGrad(waves,vec3(q,float(i)),a,b);
const mat2 R=mat2(.7986,.6018,-.6018,.7986);vec2 q2=seaAt[i+3]+R*(d.xz*t*1000./T)*.731;
vec4 s2=textureGrad(waves,vec3(q2,float(i)),R*a*.731,R*b*.731);
float m=smoothstep(.35,.65,textureLod(ice,k/(i==0?7.3:2.1)+.17,4.).a),wa=sqrt(m),wb=sqrt(1.-m),z=i==0?1.:sqrt(rough);
S+=(s.xy*wa+(s2.xy*R)*wb)*z;lean+=(s.z*wa+s2.z*wb)*z;
}
float band=clamp(log2(3.1416/(px*.01)),0.,15.);int b0=int(band);
float var=mix(lost[b0],lost[min(15,b0+1)],fract(band))*rough+.0009;
vec3 n=normalize(vec3(-S.x,1.,-S.y));float nv=dot(n,-d);if(nv<.04){n=normalize(n-d*(.045-nv));nv=dot(n,-d);}
float sg=sqrt(var),veil=mapKind>.5?cloudAt(vec3(p.x,0.,p.z)+vec3(gust.b-.45,0.,paw.b-.45)*.12,clamp(log2(wide*.001*512./mapHalf.x),0.,4.)):0.,
lit=mapKind>.5?mix(exp(-11.*veil),1./(1.+4.5*veil),.5):smoothstep(.10,.8,textureLod(light,vec3(p.xz/WIDE,.35/HIGH),clamp(log2(pixel*t*8.),0.,3.)).r);
vec2 roof_=mapKind>.5?aboveAt(p.xz,2.5):vec2(0.);float gloom=mapKind>.5?1.-.42*(1.-exp(-roof_.x*2.2)):.55+.45*textureLod(light,vec3(p.xz/WIDE,.35/HIGH),2.5).g;
vec3 R=reflect(d,n);R.y=abs(R.y)+sg*1.35*(1.-nv)*(1.-nv);R=normalize(R);
float F=.02+.98*pow(max(0.,1.-nv),5.*exp(-2.4*sg))/(1.+20.*pow(sg,1.5));
vec3 sky=airAt(normalize(vec3(R.x,max(R.y,.05),R.z)));
if(R.y>.05&&F>.026)sky=wingSky(sky,normalize(R),.05+sg*.55);
float open_=1.;
if(mapKind<.5)open_=smoothstep(.15,.85,textureLod(light,vec3((p.xz+R.xz/max(.12,R.y)*1.6)/WIDE,.35/HIGH),2.5).g);else
for(int i=0;i<3;i++){
float h=i==0?1.05:i==1?1.9:3.1,far=h/max(.09,R.y);vec2 m=aboveAt(p.xz+R.xz*far,clamp(log2(far*(sg*1.6+.02)*512./topHalf),0.,6.));
open_*=1.-(1.-exp(-m.x*3.2))*smoothstep(-.5,.35,(2.*m.y-.95)-h)*(i==0?.75:.6);
}
float turned=.5-.5*dot(normalize(R.xz+1e-5),normalize(lamp.xz+1e-5));
vec3 wall=skyUp*.55+skyDown*.35+sunHigh*.0796*(.22+1.25*turned*turned);
sky=mix(wall,sky,open_);
vec3 deep=mix(vec3(.0021,.0106,.0268),vec3(.0027,.0132,.0272),smoothstep(.3,.7,region.g)),day=sunLow*max(0.,lamp.y)*mix(.03,1.,lit)+skyUp*1.9*gloom;
vec3 c=deep*day*(1.+.30*(region.r-.5)-.25*film)*max(.35,.92+2.4*dot(S,-ahead))+sky*F*max(.3,1.+2.2*dot(S,ahead));
vec3 h=normalize(lamp-d);
if(h.y>0.&&lamp.y>0.){
vec2 q=h.xz/h.y-n.xz/n.y;float v2=var+.00006,P=exp(-dot(q,q)/(2.*v2))/(6.2831853*v2),h4=h.y*h.y*h.y*h.y;
float spec=P*(.02+.98*pow(max(0.,1.-dot(-d,h)),5.))/(4.*h4*max(.10,nv+sg*.6));
spec*=1.+.9*(paw.a-.5)*smoothstep(300.,30.,wide)+.5*(roll.b-.45);
vec3 s=sunLow*spec*mix(.02,1.,lit)*smoothstep(0.,.05,lamp.y);float top=max(s.r,max(s.g,s.b));c+=s*(3./(3.+top));
}
float white=smoothstep(.17,.32,-lean*.5*(.45+.65*rough))*smoothstep(24.,5.,px),mean_=2.9e-6*pow(seaWind*mix(.8,1.25,rough*.5),3.52)*2.;
c=mix(c,(sunLow*max(.05,lamp.y)*mix(.12,1.,lit)*.24+skyUp*.75),clamp(max(white*.8,mean_),0.,.85));
return c;
}
`;var Cn=70,va=2,Un=Math.log(Cn/va+1),Wr=`
uniform sampler2D beam;uniform vec4 beamGrid;uniform vec3 beamDense;uniform mat3 beamAim;uniform vec4 beamLens;
const float BK=${Un.toFixed(6)};
float beamDepth(float z){return ${va.toFixed(1)}*(exp(z*BK)-1.);}
float moist(float h){return .06*exp(-max(h,0.)/2.5)+1./(1.+exp((h-1.9)*4.));}
vec4 beamTile(vec2 uv,float slice){vec2 c=clamp(uv*beamGrid.xy,vec2(.5),beamGrid.xy-.5);float w=beamGrid.w,k=max(0.,slice);
return textureLod(beam,(vec2(mod(k,w),floor(k/w))*beamGrid.xy+c)/(beamGrid.xy*vec2(w,ceil(beamGrid.z/w))),0.);}
vec4 beamTo(vec3 d,float t){
if(beamDense.x<=0.)return vec4(0.,0.,0.,1.);
vec3 v=d*beamAim;vec2 uv=((v.xy/max(1e-4,-v.z))-beamLens.zw)/beamLens.xy*.5+.5;
float z=clamp(log(t/${va.toFixed(1)}+1.)/BK,0.,1.)*beamGrid.z-1.,i=floor(z);
vec4 a=i<0.?vec4(0.,0.,1.,1.):beamTile(uv,i),b=beamTile(uv,min(i+1.,beamGrid.z-1.)),s=mix(a,b,z-i);
float mu=dot(d,lamp);vec3 sun=mix(sunLow,sunHigh,.35);
vec3 far_=airAt(normalize(vec3(d.x,.05,d.z)));
vec3 c=sun*.0796*((1.15*phase(mu,.68)+.06*phase(mu,.93))*s.r-.8*phase(mu,.76)*s.g)+far_*(.24*s.r+.07*(1.-s.b));
return vec4(c,s.b);
}
`,Gn=e=>e+`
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
float z=log(length(q)/${va.toFixed(1)}+1.)/BK*beamGrid.z-.5,i=floor(z);
if(q.z<0.&&all(greaterThan(was,vec2(0.)))&&all(lessThan(was,vec2(1.)))){
vec2 e=clamp(was*beamGrid.xy,vec2(.5),beamGrid.xy-.5),all2=beamGrid.xy*vec2(beamGrid.w,ceil(beamGrid.z/beamGrid.w));float a=clamp(i,0.,beamGrid.z-1.),b=clamp(i+1.,0.,beamGrid.z-1.);
float old=mix(textureLod(past,(vec2(mod(a,beamGrid.w),floor(a/beamGrid.w))*beamGrid.xy+e)/all2,0.).r,textureLod(past,(vec2(mod(b,beamGrid.w),floor(b/beamGrid.w))*beamGrid.xy+e)/all2,0.).r,z-i);
v=mix(old,v,all_>0.?.10:1.);
}
}
o=vec4(v,0.,0.,1.);
}`,Wn=e=>e+`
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
}`;function Br(e,c,a){let{gl:o}=e,[r,S,F]=a.grid,g=8,P=r*g,s=S*Math.ceil(F/g),ne=e.program(Qe,Gn(c),"beams"),v=e.program(Qe,Wn(c),"beam sum"),A=[0,1].map(()=>{let oe=e.texture(o.TEXTURE_2D,o.R16F,P,s);return{t:oe,f:e.frame([[oe]])}}),u=e.texture(o.TEXTURE_2D,o.RGBA16F,P,s),t=e.frame([[u]]),f=0,D=0,G,_e=[r,S,F,g];return{values(oe,ae,d){return{beam:u,beamGrid:_e,beamDense:[d,0,0],beamAim:oe,beamLens:ae}},reset(){G=void 0},draw(oe,ae,d,i){D=(D+.618034)%1;let q=G?[0,1,2].map(w=>ae[w]-G.eye[w]):[0,0,0];Math.hypot(...q)>1.5&&(G=void 0),e.pass(ne,A[1-f].f,P,s,{...oe,eye:ae,aim:d,lens:i,past:A[f].t,wasAim:G?.aim??d,wasLens:G?.lens??i,step_:q,dice:D,trust:G?1:0,looks:G?a.looks:a.looks*3}),f=1-f,e.pass(v,t,P,s,{...oe,eye:ae,aim:d,lens:i,cells:A[f].t}),G={aim:d,lens:i,eye:ae}}}}var Ir=`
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
`,Nr=Ir+`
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
}`,Vr=Ir+`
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
}`;var fo=40,ba=13,ro=32,co=[[6,0,32,11.6,.95],[6,4,29,11.8,.95],[7,0,33,11.8,.95],[7,5,30,12,.95],[8,0,32,11.6,.85],[9,3,18,12.2,.75],[10,0,24,12.4,.85],[10,4,22,12.6,.85],[0,0,30,11.2,.72],[1,1,24,11.6,.85],[2,2,33,11.9,1.05],[3,3,28,11.4,.9]],xa=co.length,Vo=[.94,.34];function Or(e,c){let{gl:a}=e,o=c/2,r=e.texture(a.TEXTURE_2D_ARRAY,a.R16F,c,o,xa,{mips:!0,aniso:4}),S=e.program(Qe,Nr,"wisps"),F=e.program(Qe,Vr,"wings"),g=new Float32Array(fo*4),P=new Float32Array(fo*4),s=new Float32Array(fo*4),ne=new Uint32Array(ro*2),v=(A,u,t)=>{let f=Math.imul(A,1597334677)^Math.imul(u,1812015801)^Math.imul(t+7,1798796415);return f=Math.imul(f^f>>>16,1246822519),f=Math.imul(f^f>>>13,1266489917),((f^f>>>16)>>>0)/4294967296};return{picture:r,bake(){a.enable(a.SCISSOR_TEST);for(let A=0;A<xa;A++){let u=e.frame([[r,A]]),t=o/8;for(let f=0;f<o;f+=t)a.scissor(0,f,c,t),e.pass(co[A][0]>5?F:S,u,c,o,{kind:co[A][0],seed:co[A][1],size:[c,o]}),a.flush();e.drop(u)}a.disable(a.SCISSOR_TEST),e.mips(r)},near(A,u){let f=[],D=Math.floor(A[0]/30),G=Math.floor(A[2]/30);if(u>0)for(let d=D-4;d<=D+4;d++)for(let i=G-4;i<=G+4;i++){if(v(d,i,1)>.27+.6*Math.min(1,u))continue;let q=(d+.1+.8*v(d,i,2))*30-A[0],w=(i+.1+.8*v(d,i,3))*30-A[2],T=Math.hypot(q,w);if(T>98||T<11)continue;let x=v(d,i,4),M=Math.floor(x*xa),z=Math.min(1,.45+T/60),fe=v(d,i,5),Te=v(d,i,11)<.32,O=co[M][2]*(.55+.72*fe*fe)*z*(Te?1.3:1),re=co[M][3]+2.2*v(d,i,6)+O*.1,B=(v(d,i,7)-.5)*.5,j=Math.cos(B),L=Math.sin(B),N=-w/T,te=q/T,K=[N*j-te*L,0,N*L+te*j],et=[q*K[2]-w*K[0]>0?K[2]:-K[2],0,q*K[2]-w*K[0]>0?-K[0]:K[0]],H=Math.max(.34,(re-A[1])/T),We=Math.hypot(1,H),Ve=[et[0]*H/We,1/We,et[2]*H/We],l=K[0]*Vo[0]+K[2]*Vo[1],m=l<0?-1:1,R=Math.max(co[M][0]>5?.88:.62,Math.abs(l)),y=(v(d,i,10)-.5)*.34,k=Math.cos(y)/O,W=Math.sin(y)/O,J=Math.min(1,(98-T)/18)*Math.min(1,(T-11)/8)*(.7+.45*v(d,i,8))*Math.min(1.2,u)*co[M][4]*(Te?.36:1.08)*Math.min(1,Math.abs(l)/.12);f.push({d:T,at:[q,re-A[1]-T*T/12742,w,m*(M+1)],right:[...K.map((Le,me)=>(Le*k+Ve[me]*W)/R),O],up:[...Ve.map((Le,me)=>Le*k-K[me]*W),J]})}let _e=Math.floor(A[0]/ba),oe=Math.floor(A[2]/ba);if(u>0)for(let d=_e-2;d<=_e+2;d++)for(let i=oe-2;i<=oe+2;i++){if(v(d,i,21)>.3+.45*Math.min(1,u))continue;let q=(d+.15+.7*v(d,i,22))*ba-A[0],w=(i+.15+.7*v(d,i,23))*ba-A[2],T=Math.hypot(q,w);if(T>15)continue;let x=Math.floor(v(d,i,24)*xa),M=5.2+4*v(d,i,25),z=(v(d,i,26)-.5)*.9,fe=Math.cos(z),Te=Math.sin(z),O=[Vo[0]*fe-Vo[1]*Te,0,Vo[0]*Te+Vo[1]*fe],re=v(d,i,27)<.5?-1:1;f.push({d:T*.5,at:[q,12.6+1.6*v(d,i,28)-A[1],w,x+1],right:[...O.map(B=>B/M),M],up:[-O[2]*re/M,0,O[0]*re/M,Math.min(1,(15-T)/5)*(.45+.5*v(d,i,29))*Math.min(1.2,u)*co[x][4]]})}f.sort((d,i)=>i.d-d.d);let ae=f.slice(-fo);if(f.length>fo){let d=f[f.length-fo-1].d;for(let i of ae)i.up[3]*=Math.min(1,(d-i.d)/9)}return g.fill(0),P.fill(0),s.fill(0),ae.forEach((d,i)=>{g.set(d.at,i*4),P.set(d.right,i*4),s.set(d.up,i*4)}),ne.fill(0),ae.forEach((d,i)=>{let q=d.right[3]*d.right[3],w=[[-1,-.5],[1,-.5],[1,.5],[-1,.5]].map(([j,L])=>[d.at[0]+(d.right[0]*j+d.up[0]*L)*q,d.at[2]+(d.right[2]*j+d.up[2]*L)*q]),T=Math.atan2(w[0][1],w[0][0]),x=T,M=T,z=T,fe=0;for(let j=1;j<=4;j++){let L=w[j%4],N=Math.atan2(L[1],L[0]),te=N-x-2*Math.PI*Math.round((N-x)/(2*Math.PI));x+=te,fe+=te,M=Math.min(M,x),z=Math.max(z,x)}let Te=2*Math.PI/ro,O=Math.floor((M+Math.PI)/Te-.02),re=Math.floor((z+Math.PI)/Te+.02),B=Math.abs(fe)>1?ro:Math.min(ro,re-O+1);for(let j=0;j<B;j++)ne[((O+j)%ro+ro)%ro*2+(i>>5)]|=1<<(i&31)}),{wingAt:g,wingRight:P,wingUp:s,wingIn:ne,wingCount:ae.length}}}}var Hr=`
uniform highp sampler2DArray wingArt;uniform vec4 wingAt[${fo}],wingRight[${fo}],wingUp[${fo}];uniform highp uvec4 wingIn[${ro/2}];uniform int wingCount;uniform float ringed,wingTime;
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
int part=int(min(${ro-1}.,(atan(d.z,d.x)/6.2831853+.5)*${ro}.));uvec4 two=wingIn[part>>1];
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
`;var ko=qa+Rr+`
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
`+Gr+Wr+Hr+`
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
float t=2.*eye.y/(-d.y+sqrt(drop));vec3 p=eye+d*t;
float path=t,h1=0.;vec2 e0=exp(-max(0.,eye.y)*vec2(.125,.8333)),mean=eye.y<.05?vec2(1.):(e0-1.)/(vec2(.125,.8333)*(0.-eye.y));
vec3 keep=exp(-(vec3(.0058,.0135,.0331)*mean.x+.0048*(.6+1.6*mist)*mean.y)*path);
vec3 w=seaLight(d,p,t,max(.004,-d.y-t/6371.));
c+=w*keep;reach_=t;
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
if(night>0.&&d.y>-.03){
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
`,Xr=ko+`
layout(location=0) out vec4 o;layout(location=1) out vec4 f;
uniform mat3 aim;uniform vec4 lens;uniform vec2 grid,offset;uniform float spin,hide;uniform int steps;
uniform sampler2D front,before,beforeRange;
void main(){
vec2 ndc=((floor(gl_FragCoord.xy)*grid.x+offset+.5)/lensSize)*2.-1.;
vec3 d=normalize(aim*vec3(ndc*lens.xy+lens.zw,-1.));
float j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))+spin);
if(hide>0.&&max(texture(front,ndc*.5+.5).a,texture(front,ndc*.5+.5+4./lensSize).a)<.012){o=texture(before,ndc*.5+.5);f=vec4(texture(beforeRange,ndc*.5+.5).r,0.,0.,1.);return;}
float far;o=march(d,j,steps,far);f=vec4(far,0.,0.,1.);
}`.replace("uniform mat3 aim","uniform vec2 lensSize;uniform mat3 aim"),$r=`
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
}`,jr=ko+`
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
o=vec4(max(vec3(0.),beyond(d,false)*s.a+s.rgb)*gain,1.);
}`,Kr=ko+`
out vec4 o;uniform sampler2D view,card,herd;uniform float cards,herds,views;uniform sampler2D soft;uniform float softs;uniform mat3 aim;uniform vec4 lens;uniform vec2 lensSize;uniform float gain;
void main(){
vec2 n=gl_FragCoord.xy/lensSize*2.-1.;vec3 d=normalize(aim*vec3(n*lens.xy+lens.zw,-1.));if(behindWall(d)){o=vec4(0.,0.,0.,1.);return;}
vec4 v=views>0.?texelFetch(view,ivec2(gl_FragCoord.xy),0):vec4(0.,0.,0.,1.);
if(cards>0.&&v.a>.004){vec4 w=texelFetch(card,ivec2(gl_FragCoord.xy),0);v=vec4(v.rgb+w.rgb*v.a,v.a*w.a);}
if(herds>0.&&v.a>.004){vec4 w=texelFetch(herd,ivec2(gl_FragCoord.xy),0);v=vec4(v.rgb+w.rgb*v.a,v.a*w.a);}
vec3 c=v.rgb;if(v.a>.004)c+=beyond(d,true)*v.a;
float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
c=c*gain;if(softs>0.){vec4 b=textureLod(soft,gl_FragCoord.xy/lensSize,0.);c=c*b.a+b.rgb;}
o=vec4(max(vec3(0.),c*(1.+g*.012)),1.);
}`;var Bn=`
uniform sampler3D raw;
uniform vec3 lamp,sunLow,sunHigh,skyUp,skyDown;uniform vec4 others[4];
`+oa+ha+qr+`
float sunLeft(vec3 p){float od=0.;for(int k=0;k<4;k++){if(others[k].w<.5)break;// Light finds its way around a cloud that is far away.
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
}`,In=Bn+`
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
}`,Nn=`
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
}`,Vn=ko+oa+ha+`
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
}`,On=`layout(location=0) in vec4 spot;layout(location=1) in vec4 one;uniform vec2 half_;out vec2 q;flat out vec4 c;
void main(){q=spot.xy+(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*spot.w;c=one;gl_Position=vec4(q/half_,0.,1.);}`,Hn=oa+ha+`in vec2 q;flat in vec4 c;out vec4 o;uniform sampler3D raw;uniform vec3 right,upward,lamp;
void main(){
int row=int(c.w);Seed s=seedOf(row);vec3 p=right*q.x+upward*q.y-c.xyz,b=boxOf(s),v=1./(lamp+vec3(1e-5)),t0=(vec3(-b.x,b.y,-b.x)-p)*v,t1=(vec3(b.x,b.z,b.x)-p)*v,l=min(t0,t1),h=max(t0,t1);
float near=max(l.x,max(l.y,l.z)),far=min(h.x,min(h.y,h.z)),ds=(far-near)/16.,od=0.,from=1e3,to=0.;if(far<=near)discard;
for(int i=0;i<16;i++){float t=near+(float(i)+.5)*ds,k;vec3 x=p+lamp*t;vec4 m=blockAt(x,row,s,k);// The same kind of relief as the cloud itself, so its shadow is as ragged.
vec4 n=textureLod(raw,(x+s.shift)/(1.25*clamp(s.R,.45,1.3)),1.),n2=textureLod(raw,(x+s.shift)/.41,1.);
float e=(n.b-.52)*.46+(n2.b-.52)*.22;float a=smoothstep(-.02,.10,m.r-k-.045+e*mix(1.15,.62,smoothstep(.15,.6,m.g)))*smoothstep(-.02,.10,x.y)*mix(.25,1.,smoothstep(.15,.6,m.g));od+=a*ds;if(a>.15){from=min(from,t);to=t;}}
if(od<.003||from>999.)discard;o=vec4(od,od*(from-ds),od*(to+ds),1.);
}`,Xn=`uniform sampler2D card,deep;uniform vec2 from;layout(location=0) out vec4 o;layout(location=1) out vec4 f;
void main(){ivec2 p=ivec2(gl_FragCoord.xy+from);o=texelFetch(card,p,0);f=vec4(texelFetch(deep,p,0).r,0.,0.,1.);}`,$n="uniform sampler2D card;out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy)*2;o=.25*(texelFetch(card,p,0)+texelFetch(card,p+ivec2(1,0),0)+texelFetch(card,p+ivec2(0,1),0)+texelFetch(card,p+ivec2(1,1),0));}",jn=`uniform sampler2D a,b,oldC,oldD;uniform vec2 corner,was_,pick;uniform float gain,mine,rest_,size,room,made,stride_,lift;uniform vec3 e0,e1,side1,up1;uniform float half1;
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
}`,aa=Nt[0]*Nt[1]*Nt[2];function Qr(e,c,a){let{gl:o}=e,[r,S]=Fr,F=e.program(Qe,In,"window"),g=e.program(Qe,Pr,"block"),P=e.program(Nn,Vn,"sprite"),s=e.program(Qe,jn,"pack"),ne=e.program(Qe,Xn,"copy"),v=e.program(On,Hn,"light map"),A=e.program(Qe,$n,"less"),u=4096,t=a.sizes.map((b,C)=>Math.ceil(a.counts[C]*b/u)*b),f=t.reduce((b,C)=>b+C,0),D=e.texture(o.TEXTURE_2D,o.RGBA8,u,f,0,{mips:!0}),G=e.texture(o.TEXTURE_2D,o.R16F,u,f),_e=e.frame([[D],[G]]),oe=[1,2,3].map(b=>e.frame([[D,0,b]])),ae=(b,C)=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,D.id),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_BASE_LEVEL,b),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAX_LEVEL,C)};ae(0,3);let d=a.sizes[0],i=e.texture(o.TEXTURE_2D,o.RGBA16F,d,d,0,{filter:o.NEAREST}),q=e.texture(o.TEXTURE_2D,o.R16F,d,d,0,{filter:o.NEAREST}),w=e.frame([[i],[q]]),T=e.texture(o.TEXTURE_2D,o.RGBA16F,d,d,0,{filter:o.NEAREST}),x=e.texture(o.TEXTURE_2D,o.R16F,d,d,0,{filter:o.NEAREST}),M=e.frame([[T],[x]]),z=e.texture(o.TEXTURE_2D,o.RGBA8,d,d),fe=e.texture(o.TEXTURE_2D,o.R16F,d,d),Te=e.frame([[z],[fe]]),O=e.texture(o.TEXTURE_2D,o.RGBA32F,98,aa,0,{filter:o.NEAREST}),re=e.texture(o.TEXTURE_3D,o.RGBA16F,r*Nt[0],r*Nt[1],S*Nt[2]),B=[],j=[],L=[],N="",te=0,K=0,et=1,H=[0,1,0],We=[1,1,1],Ve=[];{let b=0;a.sizes.forEach((C,ce)=>{let _=[],he=Math.floor(u/C);for(let ze=0;ze<a.counts[ce];ze++)_.push({key:"",x:ze%he*C,y:b+Math.floor(ze/he)*C,size:C,level:ce,was:[0,0,0],seed:-1,stamp:-1,used:0,spin:0,looks:0,half:1,tone:[1,1,1],churn:0,turn:0,fresh:0});Ve.push(_),b+=t[ce]})}let l=new Map,m=o.createVertexArray(),R=o.createBuffer(),y=1600,k=new Float32Array(16*y);o.bindVertexArray(m),o.bindBuffer(o.ARRAY_BUFFER,R),o.bufferData(o.ARRAY_BUFFER,k.byteLength,o.DYNAMIC_DRAW);for(let b=0;b<4;b++)o.enableVertexAttribArray(b),o.vertexAttribPointer(b,4,o.FLOAT,!1,64,b*16),o.vertexAttribDivisor(b,1);o.bindVertexArray(null);let W=(b,C,ce)=>{let _=Math.imul(b,1597334677)^Math.imul(C,1812015801)^Math.imul(ce+7,1798796415);return _=Math.imul(_^_>>>16,1246822519),_=Math.imul(_^_>>>13,1266489917),((_^_>>>16)>>>0)/4294967296};function J(b){let C=b%Nt[0]*r,ce=Math.floor(b/Nt[0])%Nt[1]*r,_=Math.floor(b/Nt[0]/Nt[1])*S;o.enable(o.SCISSOR_TEST),o.scissor(C,ce,r,r);for(let he=0;he<S;he++){let ze=e.frame([[re,_+he]]);e.pass(g,ze,r*Nt[0],r*Nt[1],{seeds:O,lamp:H,row:b,layer:he,corner:[C,ce]}),e.drop(ze)}o.disable(o.SCISSOR_TEST),j[b]=te,L[b]=!0}let Le=24,me=12,de=40,ge=.55,ie=[[0,0],[1,1],[1,0],[0,1]],Y=0,ye=[],ee=0,$,se="",V=[],p=new Map,X={total:0,windows:0,filled:0,rays:0,blocks:0};return{stats:X,card:D,set churn(b){Y=b},stale(b,C,ce){H=b,et=C,We=ce.map(_=>Math.max(1e-6,_*C)),te++,p.clear();for(let _ of Ve)for(let he of _)he.stamp=-1;j.fill(-1)},draw(b,C,ce,_,he,ze,xe,Ge,ke,Re,De,Se=1){K++,X.filled=X.rays=X.blocks=0;let Ce=De+"/"+(Re.small??0)+"/"+(Re.big??1);if(N!==Ce){N=Ce,l.clear(),p.clear(),$=void 0;for(let I of Ve)for(let qe of I)qe.key="",qe.stamp=-1;for(let I=0;I<aa;I++){let qe=(I+.5)/aa;B[I]=Sr(De*1e3+I,(Re.small??0)+((Re.big??1)-(Re.small??0))*Math.pow(qe,2.5)),j[I]=-1,L[I]=!1,o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,O.id),o.texSubImage2D(o.TEXTURE_2D,0,0,I,98,1,o.RGBA,o.FLOAT,B[I].data)}}let Ue=Math.atan2(-ze[6],ze[8]),Xe=Math.atan(xe[0]+Math.abs(xe[2]))+.05,vt=2*xe[1]/ce,Mt=512,je=I=>(I%Mt+Mt)%Mt,Oe=[],ct=Math.ceil(ke/Re.apart),nt=Re.along??Re.apart,Ye=Math.ceil(ke/nt),Vt=Math.floor(he[0]/nt),Ze=Math.floor(he[2]/Re.apart);ye=Oe;let kt=Ce+"/"+Math.floor(Vt/2)+"/"+Math.floor(Ze/2);if(kt!==se){se=kt,V=[];for(let I=-Ye-2;I<=Ye+2;I++)for(let qe=-ct-2;qe<=ct+2;qe++){let at=le(Vt+I,Ze+qe,Re,je);at&&V.push({...at,key:at.u+","+at.v})}}for(let I of V){let{k:qe}=I,at=I.x-he[0],dt=I.z-he[2],tt=Math.hypot(at,dt);if(tt<Ge||tt>ke)continue;let it=B[qe],xt=.95+it.tall*.5-he[1]-tt*tt/12742,Be=Math.atan2(at,-dt),st=Math.abs(Math.atan2(Math.sin(Be-Ue),Math.cos(Be-Ue))),mt=st<Xe+it.half/tt,lt=st<Xe+.45+it.half/tt;if(!lt&&tt>de)continue;let ht=Math.hypot(tt,xt),wt=2*it.half/ht/vt;if(wt<4||ht<it.half*1.05)continue;let _t=Math.min(1,Math.abs(xt)/ht*2.2),ft=it.half+(it.ball-it.half)*_t,bt=Math.max(ft,ft*ht/Math.sqrt(Math.max(ht*ht*.09,ht*ht-ft*ft)));Oe.push({key:I.key,mid:[at,xt,dt],r:tt,seed:qe,half:bt,fade:Math.min(1,Ge>.7?(tt-Ge)/(Ge*.22):(ht/it.half-1.05)/.1)*Math.min(1,(ke-tt)/8),px:lt?wt:Math.min(wt*.3,150),shown:mt})}let Gt=[],Pt=Ve.map(I=>I.reduce((qe,at)=>Math.min(qe,at.used),1e9)),uo=(I,qe)=>{let at=a.sizes.findIndex((dt,tt)=>tt===a.sizes.length-1||I.px>a.sizes[tt+1]*1.15);if(!qe||qe.level<=at)return qe&&qe.level<at&&I.px>a.sizes[at]*.8?qe.level:at;for(let dt=at;dt<qe.level;dt++)if(Pt[dt]<(I.shown?K-1:K-1.5))return dt;return qe.level};for(let I of Oe){let qe=l.get(I.key),at=uo(I,qe);qe&&(qe.used=I.shown?K:K-.5,I.pane=qe);let dt=Math.hypot(...I.mid);if(!qe||qe.stamp!==te){Gt.push({o:I,need:(qe?6+I.px*.5:12+I.px)*(I.shown?1:.03)});continue}let tt=-(I.mid[0]*qe.was[0]+I.mid[1]*qe.was[1]+I.mid[2]*qe.was[2])/dt/Math.hypot(...qe.was),xt=Math.acos(Math.min(1,tt))*I.px*.12+(qe.level>at?4*(I.px/qe.size-1):0)+Math.abs(Math.log(dt/Math.hypot(...qe.was)))*I.px*.05+Math.abs(Y-qe.churn)/(dt*vt)*.3;xt>.5?Gt.push({o:I,need:xt*2.5*(I.shown?1:.03)}):I.shown&&qe.looks<(K-qe.fresh<90?me:Le)&&Gt.push({o:I,need:(I.px/300+.5)/(4+qe.looks)*2,again:!0})}Gt.sort((I,qe)=>qe.need-I.need),ee=Se>1?0:Math.max(0,ee-a.rays);let pt=Se>1?a.rays*Se:a.rays-ee,St=I=>{pt-=I,X.rays+=I,X.total+=I};if($&&($.stamp!==te||!l.has($.key)||Se>1)&&($=void 0),$&&pt>0){let I=Math.min($.across-$.at,Math.max(8,Math.ceil(pt/$.across)));Q($,M,$.at,I,_),$.at+=I,St(I*$.across),$.at>=$.across&&(be($,T,x),$=void 0)}for(let{o:I,again:qe,need:at}of Gt){if(pt<=0)break;if($?.key===I.key)continue;if(qe&&Se>1&&X.rays>a.rays)break;let dt=uo(I,I.pane),tt=I.pane?.stamp===te,it=!!qe||!!tt&&I.pane.level===dt&&at<14,xt=qe?I.pane.size:a.sizes[dt],Be=it?xt/2:xt;if($&&tt&&Be*Be>a.rays||!qe&&!I.pane&&!h(dt,I.shown))continue;let st=p.get(I.key);st||(st=ue(I,he,H,Re,je),p.set(I.key,st));for(let bt of[I.seed,...st.rows])j[bt]!==te&&pt>0&&(J(bt),X.blocks++,pt-=3e4);if([I.seed,...st.rows].some(bt=>j[bt]!==te))break;let mt=qe?I.pane.was.map(bt=>-bt):I.mid,lt=mt.map(bt=>bt/Math.hypot(...mt)),ht=Math.hypot(lt[0],lt[2]),wt=[-lt[2]/ht,0,lt[0]/ht],_t=[wt[1]*lt[2]-wt[2]*lt[1],wt[2]*lt[0]-wt[0]*lt[2],wt[0]*lt[1]-wt[1]*lt[0]],ft={key:I.key,seed:I.seed,again:!!qe,s:xt,want:dt,seat:mt,away:lt,side:wt,up:_t,half:qe?I.pane.half:I.half,spin:((I.pane?.spin??0)+.618)%1,stamp:te,at:0,shown:I.shown,others:st.list,across:Be,churn:Y,pick:ie[(I.pane?.turn??0)%4],far:at>=14};if(Se===1&&tt&&Be*Be>a.rays){$=ft;let bt=Math.min(Be,Math.max(8,Math.ceil(pt/Be)));Q(ft,M,0,bt,_),ft.at=bt,St(bt*Be),bt>=Be&&(be(ft,T,x),$=void 0);continue}Q(ft,w,0,Be,_),be(ft,i,q),St(Be*Be)}Se===1&&pt<0&&(ee=-pt+0);for(let I of Oe)I.pane=l.get(I.key);we(b,0,0,C,ce,_,he,ze,xe,I=>I.shown)},prepare(b){for(let C=0;C<aa;C++)if(!L[C]){if(b--<=0)return!1;J(C)}return B.length>0},cast(b,C,ce,_){let he=0;for(let ze of V){let xe=B[ze.k],Ge=[ze.x-_.at[0],.95-_.at[1],ze.z-_.at[2]],ke=xe.tall*.5,Re=Ue=>Ue[0]*Ge[0]+Ue[1]*(Ge[1]+ke)+Ue[2]*Ge[2],De=Re(_.right),Se=Re(_.up),Ce=xe.half*1.08;he>=y||Math.abs(De)>_.half[0]+Ce||Math.abs(Se)>_.half[1]+Ce||k.set([De,Se,0,Ce,...Ge,ze.k+.1],he++*16)}o.bindFramebuffer(o.FRAMEBUFFER,b),o.viewport(0,0,C,C),o.enable(o.SCISSOR_TEST),o.scissor(0,ce[0],C,ce[1]),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT),he&&(o.bindBuffer(o.ARRAY_BUFFER,R),o.bufferSubData(o.ARRAY_BUFFER,0,k,0,he*16),o.bindVertexArray(m),v.use({raw:c,seeds:O,blocks:re,right:_.right,upward:_.up,lamp:_.lamp,half_:_.half}),o.enable(o.BLEND),o.blendFunc(o.ONE,o.ONE),o.drawArraysInstanced(o.TRIANGLE_STRIP,0,4,he),o.disable(o.BLEND),o.bindVertexArray(null)),o.disable(o.SCISSOR_TEST)},paint:we,shade(b){let C=1;for(let ce of ye){let _=B[ce.seed],he=ce.mid[0]*b[0]+ce.mid[1]*b[1]+ce.mid[2]*b[2];if(he<0)continue;let ze=Math.hypot((ce.mid[0]-b[0]*he)/_.R,(ce.mid[1]-b[1]*he)/_.tall*2,(ce.mid[2]-b[2]*he)/_.R),xe=Math.max(0,Math.min(1,(1-ze)/.45));C*=1-.88*xe*xe*(3-2*xe)}return C}};function le(b,C,ce,_){let he=_(b),ze=_(C),xe=.5+.28*Math.sin(he*.0859+Math.sin(ze*.0491)*2)+.22*Math.sin(ze*.135+he*.0245);if(W(he,ze,1)>ce.chance*xe*2)return;let Ge=ce.along??ce.apart,ke=Math.floor(W(he,ze,4)*aa),Re=B[ke],De=(C+(ce.rows?.5+.2*(W(he,ze,3)-.5):.1+.8*W(he,ze,3)))*ce.apart;if(!(.95+Re.tall>2.6&&Math.abs(De-16)<Re.half*.8+1.1)&&!(Math.hypot(De-16,2.88-Re.tall*.5)<Re.half*1.3))return{u:he,v:ze,k:ke,x:(b+.1+.8*W(he,ze,2))*Ge,z:De}}function ue(b,C,ce,_,he){let ze=B[b.seed],xe=b.mid[0]+C[0],Ge=b.mid[2]+C[2],ke=ze.tall*.5,Re=Math.hypot(ce[0],ce[2]),De=Math.max(.03,ce[1]),Se=Math.min(26,(4.9-Math.min(ke,1))*Re/De)+1,Ce=_.along??_.apart,Ue=4.2,Xe=xe+ce[0]/Math.max(Re,.001)*Se,vt=Ge+ce[2]/Math.max(Re,.001)*Se,Mt=[];for(let ct=Math.floor((Math.min(xe,Xe)-Ue)/Ce);ct<=(Math.max(xe,Xe)+Ue)/Ce;ct++)for(let nt=Math.floor((Math.min(Ge,vt)-Ue)/_.apart);nt<=(Math.max(Ge,vt)+Ue)/_.apart;nt++){let Ye=le(ct,nt,_,he);if(!Ye)continue;let Vt=B[Ye.k],Ze=[Ye.x-xe,Vt.tall*.5-ke,Ye.z-Ge],kt=Ze[0]*ce[0]+Ze[1]*ce[1]+Ze[2]*ce[2];if(kt<.15||Math.hypot(Ze[0],Ze[2])<.02)continue;let Gt=Math.hypot(Ze[0]-ce[0]*kt,Ze[1]-ce[1]*kt,Ze[2]-ce[2]*kt),Pt=ze.half+Vt.half-Gt;Pt<.25||Mt.push({hit:Math.min(Pt,2*Math.min(ze.half,Vt.half))*Math.min(1,Vt.half/ze.half),k:Ye.k,at:[Ze[0],0,Ze[2]]})}Mt.sort((ct,nt)=>nt.hit-ct.hit);let je=Mt.slice(0,4),Oe=new Float32Array(16);return je.forEach((ct,nt)=>Oe.set([...ct.at,ct.k+1],nt*4)),{rows:je.map(ct=>ct.k),list:Oe}}function h(b,C){for(;b<a.sizes.length;b++){let ce=Ve[b].reduce((_,he)=>he.used<_.used?he:_);if(ce.used<(C?K:K-.5))return ce}}function Q(b,C,ce,_,he){o.enable(o.SCISSOR_TEST),o.scissor(0,ce,b.across,_);let ze=[0,B[b.seed].tall*.5,0];e.pass(F,C,b.across,b.across,{...he,raw:c,seeds:O,blocks:re,eye:ze.map((xe,Ge)=>xe-b.seat[Ge]),mid:ze,side:b.side,upward:b.up,away:b.away,others:b.others,corner:[0,0],card:[b.s,b.s],pick:b.across<b.s?b.pick:[0,0],stride_:b.s/b.across,churn:b.churn,half_:b.half,spin:b.spin,row:b.seed,steps:a.steps}),o.disable(o.SCISSOR_TEST)}function be(b,C,ce){let _=l.get(b.key),he=b.want,ze=b.across<b.s,xe=_&&_.stamp===te&&!b.far?{x:_.x,y:_.y,size:_.size,was:_.was,half:_.half,churn:_.churn}:void 0;if(ze&&(!xe||_.size!==b.s))return;if(!ze&&(!_||_.level!==he)){let Se=h(he,b.shown);if(Se)_&&(_.key="",_.used=0,_.stamp=-1),Se.key&&l.delete(Se.key),Se.key=b.key,l.set(b.key,Se),_=Se;else if(!_)return}_=_,o.enable(o.SCISSOR_TEST),xe&&(o.scissor(0,0,xe.size,xe.size),e.pass(ne,Te,xe.size,xe.size,{card:D,deep:G,from:[xe.x,xe.y]}));let Ge=_.size,ke=xe?_.looks:0,Re=xe?ze?b.again?Math.floor(ke/4)/(Math.floor(ke/4)+1):.55:.6:0,De=xe?ze?b.again?1:.94:.6:0;_.looks=ze?Math.min(Le,ke+1):4,_.turn++,b.again||(_.fresh=xe?K:0),_.half=b.half,_.was=b.seat.map(Se=>-Se),_.seed=b.seed,_.stamp=te,_.tone=We,_.churn=b.churn,_.used=b.shown?K:K-.5,_.spin=b.spin,o.scissor(_.x,_.y,Ge,Ge),e.pass(s,_e,u,f,{a:C,b:ce,oldC:z,oldD:fe,corner:[_.x,_.y],gain:et,size:Ge,made:ze?1:b.s/Ge,stride_:ze?2:1,pick:b.pick,lift:xe?(b.churn-xe.churn)*ge:0,room:d,mine:Re,rest_:De,was_:xe?[xe.size,xe.half]:[1,1],e0:xe?xe.was:[0,0,1],e1:_.was,side1:b.side,up1:b.up,half1:b.half});for(let Se=1;Se<4;Se++)ae(Se-1,Se-1),o.scissor(_.x>>Se,_.y>>Se,Ge>>Se,Ge>>Se),e.pass(A,oe[Se-1],u>>Se,f>>Se,{card:D});ae(0,3),o.disable(o.SCISSOR_TEST),X.filled++}function we(b,C,ce,_,he,ze,xe,Ge,ke,Re){let De=2*ke[1]/he,Se=ye.filter(Ue=>Re(Ue)&&Ue.pane&&Ue.pane.key===Ue.key&&Ue.pane.seed>=0).sort((Ue,Xe)=>Xe.r-Ue.r).slice(-y),Ce=0;for(let Ue of Se){let Xe=Ue.pane;k.set([...Ue.mid,Math.max(Ue.half,Xe.half),...Xe.was,Ue.fade,Xe.x,Xe.y,Xe.size,-Xe.half,...Xe.stamp===te?[1,1,1]:We.map((vt,Mt)=>vt/Xe.tone[Mt]),Xe.stamp===te?(Y-Xe.churn)*ge:0],Ce++*16)}C||(X.windows=Se.length),o.bindFramebuffer(o.FRAMEBUFFER,b),o.viewport(C,ce,_,he),o.enable(o.SCISSOR_TEST),o.scissor(C,ce,_,he),o.clearColor(0,0,0,1),o.clear(o.COLOR_BUFFER_BIT),o.disable(o.SCISSOR_TEST),Se.length&&(o.bindBuffer(o.ARRAY_BUFFER,R),o.bufferSubData(o.ARRAY_BUFFER,0,k,0,Ce*16),o.bindVertexArray(m),P.use({...ze,seeds:O,blocks:re,eye:xe,aim:Ge,lens:ke,card:D,deep:G,atlas:[u,f],gain:et,pixel:De}),o.enable(o.BLEND),o.blendFuncSeparate(o.ONE,o.SRC_ALPHA,o.ZERO,o.SRC_ALPHA),o.drawArraysInstanced(o.TRIANGLE_STRIP,0,4,Ce),o.disable(o.BLEND),o.bindVertexArray(null))}}var Kn={sun:23,azimuth:-76,cover:.5,cirrus:.6,mist:.2,rays:.6,crisp:1,speed:.012,level:3.83,sheet:1,flash:1,stir:1,banks:.7,wind:8.5,swell:1.8,wings:1,halo:1},Yn={ultra:{wisps:2048,map:2048,haze:{grid:[192,108,40],looks:4},bank:26,reach:[24,30],windows:{sizes:[1024,512,256,128,64],counts:[8,32,96,192,1024],rays:3e5,steps:170},refine:2,stride:.72,beams:14,grid:1,steps:280,probe:[2048,1024],probeSteps:96,layers:80,most:9e6},high:{wisps:2048,map:2048,haze:{grid:[160,90,32],looks:4},bank:18,reach:[24,30],windows:{sizes:[1024,512,256,128,64],counts:[8,32,96,192,1024],rays:12e4,steps:130},refine:2,stride:1,beams:9,grid:2,steps:210,probe:[1536,768],probeSteps:72,layers:64,most:42e5},eco:{wisps:1024,map:1024,haze:{grid:[112,63,24],looks:3},bank:13,reach:[9,12],windows:{sizes:[256,128,64],counts:[48,128,1024],rays:44e3,steps:100},refine:3,stride:1.7,beams:7,grid:2,steps:150,probe:[1024,512],probeSteps:48,layers:8,most:16e5},lite:{wisps:1024,map:1024,haze:{grid:[80,45,24],looks:2},bank:9,reach:[9,12],windows:{sizes:[256,128,64],counts:[32,96,768],rays:24e3,steps:80},refine:3,stride:2.4,beams:5,grid:3,steps:130,probe:[768,384],probeSteps:36,layers:4,most:11e5}},ya=e=>.2126*e[0]+.7152*e[1]+.0722*e[2],Ro=(e,c,a)=>{let o=Math.max(0,Math.min(1,(a-e)/(c-e)));return o*o*(3-2*o)};function Da(e,c="high"){for(let E of["EXT_color_buffer_float","OES_texture_float_linear"])e.getExtension(E);let a=gr(e),o=Yn[c],r=()=>{e.disable(e.DEPTH_TEST),e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.depthMask(!1),e.colorMask(!0,!0,!0,!0),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1);for(let E=0;E<12;E++)e.bindSampler(E,null)};r();let S=a.program(Qe,_r,"air"),F=a.program(Qe,Xr,"march"),g=a.program(Qe,$r,"steady"),P=a.program(Qe,jr,"probe"),s=a.program(Qe,Kr,"whole"),ne=a.program(Qe,fr,"soft clouds"),v=a.program(Qe,Pa+`uniform sampler2D air;out vec4 o;void main(){vec3 s=vec3(0.);float w=0.;float up=gl_FragCoord.x<1.?1.:-1.;
for(int i=0;i<8;i++)for(int j=0;j<16;j++){float y=(float(i)+.5)/8.;s+=y*textureLod(air,vec2((float(j)+.5)/16.,.5+.5*up*sqrt(y)),0.).rgb;w+=y;}o=vec4(s/w,1.);}`),{raw:A,ice:u,bake:t}=Mr(a),f=Er(a,A,u,zr[c]),D=a.texture(e.TEXTURE_2D,e.RGBA16F,256,256,0),G=a.frame([[D]]);e.bindTexture(e.TEXTURE_2D,D.id),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT);let _e=a.texture(e.TEXTURE_2D,e.RGBA32F,2,1,0,{filter:e.NEAREST}),oe=a.frame([[_e]]),ae=new Float32Array(8),d={...Kn},i="valley",q=[.5,7.5],w=[0,0,0],T=0,x=0,M=0,z={sun:[0,1,0],lamp:[0,1,0],low:[1,1,1],high:[1,1,1],up:[0,0,0],down:[0,0,0],night:0,gain:.5};function fe(){let E=d,pe=Math.PI/180,Ae=E.sun*pe,Ee=E.azimuth*pe,Me=[Math.cos(Ae)*Math.sin(Ee),Math.sin(Ae),-Math.cos(Ae)*Math.cos(Ee)],Je=Math.max(.3,Math.min(.8,-Ae*1.6)),yt=[Math.cos(Je)*Math.sin(Ee),Math.sin(Je),-Math.cos(Je)*Math.cos(Ee)],Tt=E.sun>-4.5,Ht=.3*Ro(-4,-11,E.sun),Wt=Tt?20*Ro(-4.4,-1.2,E.sun):Ht;z.sun=Me,z.lamp=Tt?Me:yt,z.night=Ro(-3,-11,E.sun);let Xt=Ro(17,6,E.sun),Bt=Tt?[1+.08*Xt,1-.02*Xt,1-.26*Xt]:[.62,.84,1.24],Kt=Fe=>Lr(z.lamp[1],Fe,E.mist).map((Pe,$e)=>Pe*Wt*Bt[$e]);z.low=Kt(1.6),z.high=Kt(6.5),r(),a.pass(S,G,256,256,{lampA:Me,lampB:yt,powerA:E.sun>-19?20:0,powerB:Ht,mist:E.mist,altitude:Math.max(.02,E.level)}),a.pass(v,oe,2,1,{air:D}),e.readPixels(0,0,2,1,e.RGBA,e.FLOAT,ae);let $t=z.lamp[1],zt=gt[i].deck.open>1?.25:.7,n=ya(ae),U=Ro(9,1,E.sun)*Ro(-9,-2,E.sun),Z=[1+.13*U,1-.1*U,1+.07*U];z.up=[0,1,2].map(Fe=>(ae[Fe]*.62+n*.38)*Z[Fe]+6e-4*z.night),z.down=[0,1,2].map(Fe=>ae[4+Fe]*(1-zt*.6)+zt*(z.low[Fe]*.0796*1.5*Math.max(.01,$t)+z.up[Fe]*.42));let ve=ya(z.high)*.0796*1.2+ya(z.up)*.5;z.gain=.7/Math.pow(Math.max(ve,ya(z.up)*6,1e-4),.8)*(1-.62*z.night)*(1+.75*(gt[i].roof??0))}let Te=[0,90],O=Ur(a),re=Br(a,ko,o.haze),B=Or(a,o.wisps),j=o.map,L=512,N=24,te=[0,1].map(()=>{let E=a.texture(e.TEXTURE_2D,e.RGBA16F,j,j,0,{mips:!0});return{t:E,f:a.frame([[E]])}}),K=a.texture(e.TEXTURE_2D,e.RGBA16F,L,L,0,{mips:!0}),et=a.frame([[K]]),H=0,We,Ve,l=0,m=0,R=[0,0],y="",k=E=>{let pe=z.lamp,Ae=Math.max(.06,pe[1]),Ee=Math.hypot(pe[0],Ae,pe[2]),Me=[pe[0]/Ee,Ae/Ee,pe[2]/Ee],Je=Math.hypot(Me[0],Me[2])||1e-4,yt=[-Me[2]/Je,0,Me[0]/Je],Tt=[-Me[1]*yt[2],Je,Me[1]*yt[0]],Ht=[N,N*Me[1]+2.6*Je+.4],Wt=[E[0],2.2,E[2]],Xt=(zt,n)=>{let U=2*n/j;return Math.round((zt[0]*Wt[0]+zt[1]*Wt[1]+zt[2]*Wt[2])/U)*U},Bt=Xt(yt,Ht[0]),Kt=Xt(Tt,Ht[1]),$t=Me[0]*Wt[0]+Me[1]*Wt[1]+Me[2]*Wt[2];return{at:[0,1,2].map(zt=>yt[zt]*Bt+Tt[zt]*Kt+Me[zt]*$t),right:yt,up:Tt,lamp:Me,half:Ht,eye:E}};function W(E,pe){if(!we()||!le||!p.prepare(h>99?999:Q?16:6))return;let Ae=We;if((!Ae||Ae.lamp.some((Tt,Ht)=>Math.abs(Tt-J(Ht))>1e-5)||Math.hypot(E[0]-Ae.eye[0],E[2]-Ae.eye[2])>2)&&!Ve&&(Ve=k(E),l=0),Ve){let Tt=Ae&&!Q?j/8:j;p.cast(te[1-H].f,j,[l,Tt],Ve),l+=Tt,l>=j&&(H=1-H,We=Ve,Ve=void 0,a.mips(te[H].t))}let Me=80/L,Je=Math.round(E[0]/Me)*Me,yt=Math.round(E[2]/Me)*Me;(!y||Math.hypot(Je-R[0],yt-R[1])>3)&&(y="x",R=[Je,yt],p.cast(et,L,[0,L],{at:[Je,0,yt],right:[1,0,0],up:[0,0,1],lamp:[0,1,0],half:[40,40]}),a.mips(K)),We&&(m=Math.min(1,m+(pe>0?pe*1.5:1)))}let J=E=>{let pe=z.lamp,Ae=Math.max(.06,pe[1]);return[pe[0],Ae,pe[2]][E]/Math.hypot(pe[0],Ae,pe[2])},Le=()=>d.rays*(.022+.16*d.mist)*(we()?i==="angels"?.55:1:.4)*(.3+.7*Ro(1,3,d.level)),me=[1,0,0,0,1,0,0,0,1],de=[1,1,0,0],ge=mr(3),ie=1,Y=1,ye=0,ee={bankNoise:A,banks:new Float32Array(16),bankWay:new Float32Array(16),bankLamp:[0,1,0],bankSun:[0,0,0],bankSky:[0,0,0],bankMore:[o.bank,0,15,0]};function $(E){let pe=ge.near(w[0],Array.from(E),d.banks),Ae=z.gain,Ee=z.high.map((Me,Je)=>(Me+z.low[Je])*.5*.0796*2*Ae*(.25+.75*no));for(let Me=0;Me<4;Me++)pe.way[Me*4+3]*=ie;ee.banks=pe.banks,ee.bankWay=pe.way,ee.bankLamp=z.lamp,ee.bankSun=Ee,ee.bankSky=z.up.map((Me,Je)=>(Me*.75+z.down[Je]*.25)*Ae),ee.bankMore=[o.bank,T%4e3,15,ye=(ye+.618034)%1],Y=d.banks>0?1-(1-pe.shade)*ie:1}let se=[0,0,0],V=o.reach,p=Qr(a,A,o.windows),X=!0,le=!1,ue=7,h=10,Q=0,be=()=>X&&!!gt[i].scatter,we=()=>be()&&!!gt[i].scatter.alone,b,C,ce=()=>(d.cover-.5)*.55,_={wallAt:new Float32Array(12),wallU:new Float32Array(12),wallV:new Float32Array(12),wallEye:[0,0,0]},he;function ze(){return{shape:f.shape,light:f.light,cap:f.cap,raw:A,ice:u,air:D,swell:ce(),lamp:z.lamp[1]<.012?[z.lamp[0],.012,z.lamp[2]]:z.lamp,sunLow:z.low,sunHigh:z.high,skyUp:z.up,skyDown:z.down,mist:d.mist,time:T,crisp:d.crisp,rays:d.rays,cirrus:d.cirrus*(1-.95*Math.min(1,gt[i].wings??0)),night:z.night,roof:gt[i].roof??0,halo:(gt[i].halo??0)*Math.min(1,d.cirrus*1.6),ceiling:gt[i].upper?.level??99,vary:.11,fall:gt[i].fall??0,zone:Te,ends:be()?V:[62,90],stride:o.stride,beams:o.beams,refine:o.refine,mood:f.mood,sheet:Math.min(1,gt[i].sheet*d.sheet),bolt:Ge,iceDrift:[-x*.01,x*.003],layerY:q,waves:O.slope,lost:O.lost,blow:O.blow,seaWind:d.wind,seaAt:O.at(32/2+w[0]+se[0],32/2+w[2]+se[2]),sunMap:te[H].t,topMap:K,mapAt:We?.at??[0,0,0],mapRight:We?.right??[1,0,0],mapUp:We?.up??[0,0,1],mapLamp:We?.lamp??[0,1,0],mapHalf:We?.half??[1,1],mapOn:m,mapKind:we()?1:0,topAt:R,topHalf:40,..._,wingArt:B.picture,wingTime:x,ringed:gt[i].halo?0:Math.min(1,.15+(gt[i].wings??0))*d.halo*(1-z.night)*Math.min(1,d.cirrus*1.7),...B.near(Ce(se),(gt[i].wings??0)*d.wings),...re.values(me,de,0)}}let xe=[],Ge=[0,0,0,0],ke=5,Re=99,De=!1;function Se(E){if(!xe.length||d.flash<=0||E<=0){(!xe.length||d.flash<=0)&&(Ge=[0,0,0,0]);return}if(Re+=E,ke-=E,ke<0){let Ee=xe[Math.floor(Math.random()*xe.length)],Me=()=>Math.random()*2-1;Ge=[Ee[0]+Me()*1.6,Ee[1]+Me()*1.4,Ee[2]+Me()*1.6,0],Re=0,De=Math.random()<.5,ke=4+Math.random()*9}let pe=Ee=>Ee<0?0:Math.min(1,Ee/.05)*Math.exp(-Ee*5.5),Ae=pe(Re)+(De?.6*pe(Re-.55):0);Ge=[Ge[0],Ge[1],Ge[2],Ae<.004?0:Ae*d.flash*1.5/z.gain]}let Ce=E=>[32/2+w[0]+E[0],d.level+w[1]+E[1],32/2+w[2]+E[2]],Ue,Xe,vt=12,Mt={1:[[0,0]],2:[[0,0],[1,1],[1,0],[0,1]],3:[[1,1],[2,0],[0,2],[2,2],[0,0],[1,2],[2,1],[0,1],[1,0]],4:[0,10,2,8,5,15,7,13,1,11,3,9,4,14,6,12].map(E=>[E%4,E>>2]),5:Array.from({length:25},(E,pe)=>{let Ae=pe*16%25;return[Ae%5,Math.floor(Ae/5)]})},je=0,Oe=0,ct,nt,Ye=0,Vt=!0,Ze,kt=(E,pe,Ae)=>{let Ee=a.texture(e.TEXTURE_2D,e.RGBA16F,E,pe),Me=a.texture(e.TEXTURE_2D,e.RG16F,E,pe,0,{filter:Ae});return{color:Ee,range:Me,frame:a.frame([[Ee],[Me]])}},Gt=E=>({grid:E,order:Mt[E],small:kt(Math.ceil(je/E),Math.ceil(Oe/E),e.NEAREST),full:[kt(je,Oe,e.NEAREST),kt(je,Oe,e.NEAREST)],flip:0,count:0}),Pt=E=>{if(E)for(let pe of[E.small,...E.full])a.free(pe.color,pe.range),a.drop(pe.frame)};function uo(E,pe){if(!(E===je&&pe===Oe)){Pt(ct),Pt(nt);for(let Ae of pt)a.free(Ae.color,Ae.range),a.drop(Ae.frame);pt=[],nt=void 0,je=E,Oe=pe,Ye=0,ct=Gt(o.grid),a.free(b),a.drop(C),b=C=void 0,a.free(Ue),a.drop(Xe),Ue=a.texture(e.TEXTURE_2D,e.RGBA16F,E,pe),Xe=a.frame([[Ue]])}}let pt=[],St=0,I=!1,qe=0,at=99,dt=!1;function tt(E){uo(E.width,E.height);let pe=Vt&&!xe.length&&!(be()&&(gt[i].scatter.alone||V[1]<=vt));pe!==dt&&(dt=pe,Ye=0),pe&&!nt&&(nt=Gt(o.grid===3?5:o.grid*2));let Ae=Ce(E.eye),Ee=Array.from(E.lens),Me=Array.from(E.aim);se=E.eye,me=Me,de=Ee;let Je={...ze(),...he,wallEye:Array.from(E.eye)},yt=Le();se=[0,0,0];let Tt=Ze?[0,1,2].map(n=>Ae[n]-Ze.eye[n]):[0,0,0];Ze&&Math.hypot(...Tt)>1.5&&(Ye=0),qe=(Ze?Me.reduce((n,U,Z)=>n+Math.abs(U-Ze.aim[Z]),0)+Ee.reduce((n,U,Z)=>n+Math.abs(U-Ze.lens[Z]),0):9)<1e-6?qe+1:0;function Wt(n,U,Z,ve=!1,Fe){let Pe=n.order.length,$e=n.order[n.count%Pe],Ne=Math.ceil(je/n.grid),ot=Math.ceil(Oe/n.grid),Ct=n.full[n.flip],Rt=n.full[1-n.flip];return a.pass(F,n.small.frame,Ne,ot,{...Je,zone:U,eye:Ae,aim:Me,lens:Ee,lensSize:[je,Oe],grid:[n.grid,n.grid],offset:$e,spin:(Math.floor(n.count/Pe)*.61803399+n.count%Pe*.7548777)%1,steps:o.steps,pixel:2*Ee[1]/Oe,hide:Fe&&Z?1:0,front:Fe??Ct.color,before:Ct.color,beforeRange:Ct.range}),a.pass(g,Rt.frame,je,Oe,{fresh:n.small.color,range:n.small.range,old:Ct.color,oldRange:Ct.range,lensSize:[je,Oe],small:[Ne,ot],grid:n.grid,offset:$e,aim:Me,lens:Ee,wasAim:ve?Me:Ze?.aim??Me,wasLens:ve?Ee:Ze?.lens??Ee,step_:ve?[0,0,0]:Tt,trust:Z,still:Math.min(1,qe/6),leak:.024/(n.grid*n.grid)}),n.flip=1-n.flip,n.count++,Rt.color}yt>0&&((!Ze||!Ye)&&re.reset(),re.draw({...Je,...re.values(Me,Ee,yt),beam:void 0},Ae,Me,Ee),Object.assign(Je,re.values(Me,Ee,yt)));let Xt=we(),Bt=Xt?ct.full[ct.flip].color:Wt(ct,pe?[0,vt]:Te,Ye),Kt=Bt;if(pe){Kt=Wt(nt,[vt,90],Ye,!1,Bt),at=(Ze&&Ye?Math.max(...[6,7,8].map(Z=>Math.abs(Me[Z]-Ze.aim[Z])))/(2*Ee[1]/Oe):0)>.35||!Ye?0:at+1;let U=!Ye||at<20?Math.max(1,Math.round(nt.grid*nt.grid/(o.grid*o.grid))):1;for(let Z=1;Z<U;Z++)Kt=Wt(nt,[vt,90],1,!0,Bt)}let $t=be();$t&&(b||(b=a.texture(e.TEXTURE_2D,e.RGBA16F,je,Oe,0,{filter:e.NEAREST}),C=a.frame([[b]])),le||(le=!0,p.stale(Je.lamp,z.gain,z.high.map((n,U)=>n*.072+z.up[U]*.45)),Q=6),p.churn=M,p.draw(C,je,Oe,Je,Ae,Me,Ee,Xt?.6:V[0],92,gt[i].scatter,ue,Ye&&!Q?1:h),Q&&Q--),$(E.eye);let zt=ee.banks[3]>0;if(zt){let n=Math.ceil(je/2),U=Math.ceil(Oe/2);pt.length||(pt=[0,1,2].map(()=>kt(n,U,e.NEAREST)),I=!1),a.pass(ne,pt[2].frame,n,U,{...ee,bankMore:[o.bank*2.2,ee.bankMore[1],ee.bankMore[2],ee.bankMore[3]],bankEye:E.eye,aim:Me,lens:Ee,lensSize:[n,U]});let Z=pt[St],ve=pt[1-St];a.pass(g,ve.frame,n,U,{fresh:pt[2].color,range:pt[2].range,old:Z.color,oldRange:Z.range,lensSize:[n,U],small:[n,U],grid:1,offset:[0,0],aim:Me,lens:Ee,wasAim:Ze?.aim??Me,wasLens:Ze?.lens??Ee,step_:Tt,trust:I?Ye:0,still:Math.min(1,qe/6),leak:0}),St=1-St}return I=zt,a.pass(s,Xe,je,Oe,{...Je,soft:zt?pt[St].color:Bt,softs:zt?1:0,views:Xt?0:1,herd:b??Bt,herds:$t?1:0,view:Bt,card:Kt,cards:pe?1:0,eye:Ae,aim:Me,lens:Ee,lensSize:[je,Oe],pixel:2*Ee[1]/Oe,gain:z.gain}),Ye=1,Ze={aim:Me,lens:Ee,eye:Ae},Ae}let[it,xt]=o.probe,Be=[0,1,2].map(()=>{let E=a.texture(e.TEXTURE_2D,e.RGBA16F,it,xt,0,{mips:!0,aniso:4});return e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),{t:E,f:a.frame([[E]])}}),st=[0,1,2],mt=-1,lt=1,ht=!1,wt={},_t=!0,ft=64,bt=Math.round(xt*.75),So,Ho;function to(){if(So||(So=a.texture(e.TEXTURE_2D,e.RGBA16F,bt*4,bt),Ho=a.frame([[So]])),we()&&le){let E=Ce([0,0,0]),pe=ze();for(let Ae=0;Ae<4;Ae++){let Ee=Ae*Math.PI/2,Me=Math.cos(Ee),Je=Math.sin(Ee);p.paint(Ho,Ae*bt,0,bt,bt,pe,E,[Me,0,Je,0,1,0,-Je,0,Me],[1,1.4,0,0],()=>!0)}}else e.bindFramebuffer(e.FRAMEBUFFER,Ho),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT);return{herd:So,herds:we()?1:0}}function po(E){let pe=_t?.25:3;if(lt+=E/pe,lt>=1&&ht&&(st=[st[1],st[2],st[0]],ht=!1,lt=0,_t=!1),mt<0&&!ht&&(wt={...ze(),...to(),ends:[62,90],eye:Ce([0,0,0]),size:[it,xt],gain:z.gain,steps:o.probeSteps,stride:o.stride*1.8,pixel:Math.PI/xt*1.2},mt=0),mt>=0){let Ae=Math.min(ft-mt,Math.max(1,Math.ceil(ft*E/(pe*.8))));e.enable(e.SCISSOR_TEST),e.scissor(mt*it/ft,0,Ae*it/ft,xt),a.pass(P,Be[st[2]].f,it,xt,wt),e.disable(e.SCISSOR_TEST),mt+=Ae,mt>=ft&&(mt=-1,ht=!0,a.mips(Be[st[2]].t))}}function ho(){for(let E=0;E<2;E++)mt=0,wt={...ze(),...to(),ends:[62,90],eye:Ce([0,0,0]),size:[it,xt],gain:z.gain,steps:o.probeSteps,stride:o.stride*1.8,pixel:Math.PI/xt*1.2},a.pass(P,Be[st[2]].f,it,xt,wt),a.mips(Be[st[2]].t),st=[st[1],st[2],st[0]];mt=-1,ht=!1,lt=1,_t=!1}let vo=a.texture(e.TEXTURE_2D,e.RGBA32F,1,1,0,{filter:e.NEAREST}),Xo=a.frame([[vo]]),Fo=a.program(Qe,"uniform sampler3D light;uniform vec3 at;out vec4 o;void main(){o=textureLod(light,at,0.);}"),$o=e.createBuffer();e.bindBuffer(e.PIXEL_PACK_BUFFER,$o),e.bufferData(e.PIXEL_PACK_BUFFER,16,e.STREAM_READ),e.bindBuffer(e.PIXEL_PACK_BUFFER,null);let Ot=null,no=1,Dt=1,jt=11,qo=new Float32Array(4);function na(E){if(we())Dt=p.shade(z.lamp);else if(Ot)e.clientWaitSync(Ot,0,0)!==e.TIMEOUT_EXPIRED&&(e.bindBuffer(e.PIXEL_PACK_BUFFER,$o),e.getBufferSubData(e.PIXEL_PACK_BUFFER,0,qo),e.bindBuffer(e.PIXEL_PACK_BUFFER,null),e.deleteSync(Ot),Ot=null,Dt=Math.exp(-(1/Math.max(.02,qo[0])-1)/6*9));else if(++jt>=12){jt=0;let pe=Ce([0,0,0]);a.pass(Fo,Xo,1,1,{light:f.light,at:[pe[0]/32,pe[1]/8,pe[2]/32]}),e.bindBuffer(e.PIXEL_PACK_BUFFER,$o),e.readPixels(0,0,1,1,e.RGBA,e.FLOAT,0),e.bindBuffer(e.PIXEL_PACK_BUFFER,null),Ot=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0)}no+=(Dt-no)*(1-Math.exp(-1.6*E))}let jo=48,Ko=()=>({lamp:z.lamp,thick:jo,swell:ce(),raw:A}),Po=!1,Mo=!1;return{gl:e,g:a,light:z,compiled:a.compiled,begin(){Mo||(Mo=!0,r(),t(6),B.bake(),fe())},tier:c,plan:o,light0(){this.begin(),r(),fe()},get kind(){return i},get weather(){return d},get shade(){return no*Y},get way(){return ee},set walls(E){he=void 0,E.length&&(he={wallAt:new Float32Array(12),wallU:new Float32Array(12),wallV:new Float32Array(12),wallEye:[0,0,0]},E.slice(0,3).forEach((pe,Ae)=>{let Ee=Me=>{let Je=Me[0]*Me[0]+Me[1]*Me[1]+Me[2]*Me[2];return Me.map(yt=>yt/Je)};he.wallAt.set([...pe.at,pe.round?2:1],Ae*4),he.wallU.set(Ee(pe.u),Ae*4),he.wallV.set(Ee(pe.v),Ae*4)}))},set calm(E){ie=E},get flash(){return Ge[3]*z.gain},test(E){Ge=E},get uniforms(){return ze()},get picture(){return Ue},get range(){return ct?.full[ct.flip].range},get size(){return[je,Oe]},get probe(){return{a:Be[st[0]].t,b:Be[st[1]].t,mix:Math.min(1,lt)}},grow(E,pe=7,Ae){this.begin(),r(),i=E,m=0,We=Ve=void 0,y="",ue=pe,le=!1,Q=6;let Ee=Tr(E,pe,Ae);return f.build(Ee),xe=Ee.hearts,Ge=[0,0,0,0],ke=4,q=[Math.max(.02,Math.min(Ee.low,Ee.deck.open<1.5?Ee.deck.level-Ee.deck.thick:9)-.35),Math.min(8-.03,Ee.top+.35)],fe(),f.relight(),f.shine(Ko(),999),Ye=0,_t=!0,mt=-1,ht=!1,lt=1,ho(),_t=we(),Ee},set(E){let pe=d;d={...d,...E},["sun","azimuth","cover","mist","level"].some(Ae=>pe[Ae]!==d[Ae])&&(Po=!0),["sun","azimuth","cover","mist","level","cirrus","rays","crisp","sheet","wings","halo"].some(Ae=>pe[Ae]!==d[Ae])&&(_t=!0,mt=-1)},draw(E,pe,Ae=.016){r(),Po&&f.done&&(fe(),f.relight(),le=!1,Po=!1),f.shine(Ko(),o.layers),Se(pe),T+=pe,x+=pe*Math.min(2,d.speed/.012),M+=pe*d.stir*.006,w[0]=(w[0]+pe*d.speed)%2048,w[1]=.035*Math.sin(w[0]*1.9)+.02*Math.sin(w[0]*4.3),w[2]=.2*Math.sin(w[0]*.27);let Ee;return O.tune(d.wind,28,d.swell),O.run(T,pe),W(Ce([0,0,0]),pe),E&&(Ee=tt(E)),po(Ae),na(Ae),Ee},ballNow(){r(),ho()},set rush(E){h=E},set reach(E){V=E,Ye=0},get herds(){return X},set herds(E){X=E,Ye=0},get windows(){return p.stats},recipe(E){r(),t(E)},set zone(E){Te=E,Ye=0},get cards(){return Vt},set cards(E){Vt=E,Ye=0},reset(){Ye=0},dispose(){a.dispose()}}}var Qn=`
uniform sampler2D probeA,probeB;uniform float probeMix;
vec3 atmosphereSoft(vec3 d,float lod){
d=normalize(d);vec2 uv=vec2(atan(d.x,-d.z)*.15915494+.5,.5+.5*sign(d.y)*sqrt(abs(d.y)));
return mix(textureLod(probeA,uv,lod),textureLod(probeB,uv,lod),probeMix).rgb;
}
vec3 atmosphere(vec3 d){return atmosphereSoft(d,0.);}
`,en=ma+`
uniform float bankScale;
vec4 bankSeen(vec3 world){vec3 v=world-cameraPosition;float l=length(v);return bankOver(cameraPosition*bankScale,v/l,l*bankScale,fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));}
vec3 bankMist(vec3 c,vec3 world){if(banks[0].w<=0.)return c;vec4 b=bankSeen(world);
#ifndef TONE_MAPPING
b.rgb=b.rgb/(1.+.55*b.rgb);
#endif
return c*b.a+b.rgb;}
`;async function tn(e,c={}){let a=e.getContext(),o=c.scale??.012,r=Da(a,c.tier),S=c.kind??"valley";async function F(w){e.resetState();for(let T=0;(T=w.compiled())<1;)c.progress?.(T),await new Promise(x=>setTimeout(x,40));c.progress?.(1)}await F(r),r.grow(S),e.resetState();let g=0,P=[],s=()=>P.map(w=>({at:w.at.map(T=>T*o),u:w.u.map(T=>T*o),v:w.v.map(T=>T*o),round:w.round})),ne=()=>{let w=new rr;return w.colorSpace=Zo,w},v=ne(),A=ne(),u=ne(),t=new Qa(null,1,1,1);t.colorSpace=Zo;let f={bankNoise:{value:t},banks:{value:new Float32Array(16)},bankWay:{value:new Float32Array(16)},bankLamp:{value:new Ie},bankSun:{value:new Ie},bankSky:{value:new Ie},bankMore:{value:new Qt},bankScale:{value:o}},D={probeA:{value:A},probeB:{value:u},probeMix:{value:1},sunlight:{value:new Ie(0,1,0)},...f},G={...D,screen:{value:v},main:{value:!0},size:{value:new Yt}},_e=new nr({uniforms:G,depthWrite:!1,depthTest:!0,vertexShader:`varying vec3 ray;void main(){
ray=vec3((position.xy+projectionMatrix[2].xy)/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.)*mat3(viewMatrix);
gl_Position=vec4(position.xy,1.,1.);}`,fragmentShader:Qn+en+`varying vec3 ray;uniform sampler2D screen;uniform bool main_;uniform vec2 size;
void main(){
gl_FragColor=vec4(main_?texture2D(screen,gl_FragCoord.xy/size).rgb:bankMist(atmosphere(ray),cameraPosition+normalize(ray)*900.),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});G.main_=G.main;let oe=new Et(new lo(2,2),_e);oe.frustumCulled=!1,oe.renderOrder=10;let ae;oe.onBeforeRender=(w,T,x)=>{let M=x===ae;G.main.value!==M&&(G.main.value=M),_e.uniformsNeedUpdate=!0};let d=(w,T)=>{T&&w.sourceTexture!==T.id&&(w.sourceTexture=T.id)};function i(){d(v,r.picture),d(A,r.probe.a),d(u,r.probe.b),D.probeMix.value=r.probe.mix;let w=r.way;e.properties.get(t).__webglTexture=w.bankNoise.id,f.banks.value=w.banks,f.bankWay.value=w.bankWay;for(let T of["bankLamp","bankSun","bankSky","bankMore"])f[T].value.fromArray(w[T]);D.sunlight.value.fromArray(r.light.lamp)}i();let q=new Yt;return{sky:oe,optics:D,get clouds(){return r},get light(){return r.light},get kind(){return S},drift(w){w.traverse(T=>{let x=T.material;for(let M of Array.isArray(x)?x:x?[x]:[]){if(M.isShaderMaterial||M.userData.banks)continue;M.userData.banks=!0;let z=M.onBeforeCompile,fe=M.customProgramCacheKey.bind(M);M.onBeforeCompile=(Te,O)=>{z.call(M,Te,O),Object.assign(Te.uniforms,f),Te.vertexShader=`varying vec3 bankView;
`+Te.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
bankView=mvPosition.xyz;`),Te.fragmentShader=`varying vec3 bankView;
`+en+Te.fragmentShader.replace("#include <tonemapping_fragment>",`gl_FragColor.rgb=bankMist(gl_FragColor.rgb,cameraPosition+(vec4(bankView,0.)*viewMatrix).xyz);
#include <tonemapping_fragment>`)},M.customProgramCacheKey=()=>fe()+"banks",M.needsUpdate=!0}})},set walls(w){P=w,r.walls=s()},set(w){r.set(w)},grow(w,T){S=w,r.grow(w,T),e.resetState(),i()},async tier(w){if(w===r.tier)return;let T=++g,x=Da(a,w);if(await F(x),T!==g){x.dispose();return}x.set(r.weather),x.grow(S),r.dispose(),r=x,r.walls=s(),e.resetState(),i()},draw(w,T,x=T){ae=w,w.updateMatrixWorld(),e.getDrawingBufferSize(q),G.size.value.copy(q);let M=w.matrixWorld.elements,z=w.projectionMatrix.elements;r.draw({width:q.x,height:q.y,aim:[M[0],M[1],M[2],M[4],M[5],M[6],M[8],M[9],M[10]],lens:[1/z[0],1/z[5],z[8]/z[0],z[9]/z[5]],eye:[M[12]*o,M[13]*o,M[14]*o]},T,x),e.resetState(),i()},dispose(){r.dispose(),oe.geometry.dispose(),_e.dispose()}}}var on=Fa("grain",()=>{let c=new Uint8Array(4194304),a=(v,A,u=v)=>{let t=A*7919+13,f=()=>(t=Math.imul(t^t>>>15,2246822519)+2654435769|0,t^=t>>>13,(t>>>0)/4294967296),D=new Float32Array(v*u),G=new Float32Array(v*u);for(let _e=0;_e<D.length;_e++){let oe=f()*6.28318;D[_e]=Math.cos(oe),G[_e]=Math.sin(oe)}return(_e,oe)=>{let ae=_e*v/1024,d=oe*u/1024,i=Math.floor(ae),q=Math.floor(d),w=ae-i,T=d-q,x=w*w*w*(w*(w*6-15)+10),M=T*T*T*(T*(T*6-15)+10),z=(O,re)=>{let B=(q+re)%u*v+(i+O)%v;return D[B]*(w-O)+G[B]*(T-re)},fe=z(0,0),Te=z(0,1);return(fe+(z(1,0)-fe)*x)*(1-M)+(Te+(z(1,1)-Te)*x)*M}},o=new Float32Array(1024*1024);{let v=77,A=()=>{v=v+1831565813|0;let t=Math.imul(v^v>>>15,1|v);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296},u=66;for(let t=0;t<u*u;t++){let f=(t%u+1.1*A())*1024/u,D=(Math.floor(t/u)+1.1*A())*1024/u,G=7+A()*9,_e=.55+A()*.45,oe=A()*6.283,ae=Math.cos(oe),d=Math.sin(oe),i=A()*6.283,q=3.4+A()*3.4,w=.12+.55*A(),T=Math.ceil(q*G/2.1),x=4.2+A()*1.2;for(let M=0;M<=T;M++){let z=i+q*M/T,fe=G*(1-.45*M/T)*(1+.1*Math.sin(z*3+t)),Te=fe*Math.cos(z),O=fe*_e*Math.sin(z),re=f+Te*ae-O*d,B=D+Te*d+O*ae,j=w+.08*Math.sin(Math.PI*M/T),L=Math.round(re),N=Math.round(B),te=Math.ceil(x);for(let K=-te;K<=te;K++)for(let et=-te;et<=te;et++){let H=((L+et-re)**2+(N+K-B)**2)/(x*x);if(H>=1)continue;let We=j-.32+.32*Math.sqrt(1-H)+.03*Math.sin(M*1.3+et*.9-K*.7),Ve=(N+K&1023)*1024+(L+et&1023);We>o[Ve]&&(o[Ve]=We)}}}}let r=a(256,3),S=[4,8,16,32,64,128].map((v,A)=>a(v,10+A)),F=a(170,30,14),g=a(14,31,170),P=a(340,40),s=a(128,41),ne=v=>Math.max(0,Math.min(255,v*255));for(let v=0,A=0;v<1024;v++)for(let u=0;u<1024;u++,A+=4){c[A]=ne(o[v*1024+u]*1.27),c[A+1]=ne(.5+.62*(F(u,v)+g(u,v)));let t=0,f=.62;for(let D of S)t+=D(u,v)*f,f*=.6;c[A+2]=ne(.5+t*.95),c[A+3]=ne(.5+.75*P(u,v)+.35*s(u,v))}return c}),an=Fa("hide",()=>{let c=new Float32Array(262144),a=(F,g,P)=>{let s=Math.imul(F*374761393+g*668265263+P*1442695041|0,1274126177);return s=Math.imul(s^s>>>13,1103515245),((s^s>>>16)>>>0)/4294967296};for(let[F,g,P,s]of[[30,.74,1,.26],[67,.26,2,.22]]){let ne=new Float32Array(F*F),v=new Float32Array(F*F),A=new Float32Array(F*F);for(let u=0;u<F;u++)for(let t=0;t<F;t++){let f=u*F+t;ne[f]=.5+(a(t,u,P)-.5)*.92,v[f]=.5+(a(t,u,P+9)-.5)*.92,A[f]=.82+.18*a(t,u,P+5)}for(let u=0;u<512;u++)for(let t=0;t<512;t++){let f=(t+1.6*Math.sin(u*6.2832/512*5))*F/512,D=(u+1.6*Math.sin(t*6.2832/512*4))*F/512,G=Math.floor(f),_e=Math.floor(D),oe=9,ae=9,d=1,i=0,q=0;for(let T=-1;T<=1;T++)for(let x=-1;x<=1;x++){let M=((_e+T)%F+F)%F*F+((G+x)%F+F)%F,z=G+x+ne[M]-f,fe=_e+T+v[M]-D,Te=z*z+fe*fe;Te<oe&&(oe=Te,d=A[M],i=z,q=fe)}for(let T=-1;T<=1;T++)for(let x=-1;x<=1;x++){let M=((_e+T)%F+F)%F*F+((G+x)%F+F)%F,z=G+x+ne[M]-f,fe=_e+T+v[M]-D,Te=z-i,O=fe-q,re=Math.hypot(Te,O);re>1e-4&&(ae=Math.min(ae,((z+i)*Te+(fe+q)*O)/(2*re)))}let w=Math.min(1,Math.max(0,ae/s));c[u*512+t]+=g*w*w*(3-2*w)*d}}let o=new Uint8Array(512*512*4),r=F=>Math.max(0,Math.min(255,F*255)),S=(F,g)=>c[(g&511)*512+(F&511)];for(let F=0,g=0;F<512;F++)for(let P=0;P<512;P++,g+=4)o[g]=r(.5+.9*(S(P-1,F)-S(P+1,F))),o[g+1]=r(.5+.9*(S(P,F-1)-S(P,F+1))),o[g+2]=r(S(P,F)),o[g+3]=255;return o}),Ca=(e,c)=>{let a=xr(e,c,c);return a.wrapS=a.wrapT=ia,a.generateMipmaps=!0,a.minFilter=oo,a.magFilter=To,a.anisotropy=8,a};var ra=class e{constructor(c,a,o,r=o){this.size=c;this.middle=a;this.reach=o;this.deep=r;this.target=e.map(c)}size;middle;reach;deep;target;matrix=new It;scene=new yo;camera=new ir(-1,1,1,-1,1,80);last=new Ie;plain=new qt({glslVersion:Ft,colorWrite:!1,side:Na,vertexShader:"precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"precision highp float;void main(){}"});static map(c){let a=new so(c,c,{format:ja,generateMipmaps:!1,minFilter:Co,magFilter:Co}),o=new ar(c,c,$a);return o.compareFunction=Ka,o.minFilter=o.magFilter=To,a.depthTexture=o,a}add(c,a=this.scene){let o=new Et(c,this.plain);o.frustumCulled=!1,a.add(o)}again(){this.last.set(0,0,0)}draw(c,a){if(this.last.angleTo(a)<9e-4&&this.last.lengthSq())return!1;this.aim(a),this.matrix.copy(this.next);let o=c.getRenderTarget(),r=c.autoClear;return c.autoClear=!0,c.setRenderTarget(this.target),c.render(this.scene,this.camera),c.setRenderTarget(o),c.autoClear=r,!0}next=new It;aim(c){this.last.copy(c);let a=this.camera,o=this.reach;a.left=a.bottom=-o,a.right=a.top=o,a.near=1,a.far=2*this.deep+2,a.updateProjectionMatrix(),a.up.set(0,0,1),Math.abs(c.z)>.9&&a.up.set(1,0,0),a.position.copy(this.middle).addScaledVector(c,this.deep+1),a.lookAt(this.middle),a.updateMatrixWorld(),this.next.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse)}steps=[];get busy(){return this.steps.length>0}begin(c,a,o){this.aim(c);let r=this.scene.children.filter(g=>g.visible),S=r.reduce((g,P)=>g+a(P),0);this.steps=[[]];let F=0;for(let g of r)F>S/o*this.steps.length&&this.steps.length<o&&this.steps.push([]),this.steps[this.steps.length-1].push(g),F+=a(g),g.visible=!1;this.fresh=!0}fresh=!1;step(c,a){let o=this.steps.shift(),r=c.getRenderTarget(),S=c.autoClear;for(let g of o)g.visible=!0;c.autoClear=this.fresh,this.fresh=!1,c.setRenderTarget(a),c.render(this.scene,this.camera),c.setRenderTarget(r),c.autoClear=S;for(let g of o)g.visible=!1;if(this.steps.length)return null;let F=this.target;return this.target=a,this.matrix.copy(this.next),F}stop(){this.steps=[]}};var Ua={Backlight:[.16,.07,.022,0,.6,0,.05,0,0,17],Bark:[.16,.1,.065,0,.9,0,.05,0,0,7],"Bottle amber":[.33,.095,.012,0,.02,0,.05,0,0,21],"Bottle blue":[.1,.25,.55,0,.02,0,.05,0,0,21],"Bottle clear":[.93,.97,.96,0,.02,0,.05,0,0,21],"Bottle green":[.05,.17,.05,0,.02,0,.05,0,0,21],Boucle:[.46,.385,.3,0,.95,0,.05,.35,0,4],Brass:[.8,.52,.2,1,.22,0,.05,0,0,0],"Brass brushed":[.8,.55,.265,.92,.17,0,.05,0,0,2],"Cabin window":[.05,.05,.06,0,.45,0,.05,0,0,10],Carpet:[.2,.145,.1,0,.95,0,.05,.25,0,4],"Carpet blue":[.027,.046,.075,0,.95,0,.05,.25,0,4],China:[.84,.81,.765,0,.16,.7,.05,0,0,0],Coffee:[.03,.012,.006,0,.12,0,.05,0,0,0],Curtain:[.66,.57,.46,0,.85,0,.05,.3,0,18],"Deck floor":[.15,.168,.195,0,.5,.45,.1,0,0,25],"Denim blue":[.05,.1,.21,0,.86,0,.05,.3,0,5],"Door white":[.72,.7,.67,0,.42,.45,.2,0,0,0],"Drinking glass":[1,1,1,0,0,0,.05,0,0,21],Duvet:[.8,.76,.69,0,.88,0,.05,.3,0,18],"Enamel panel":[.7,.68,.65,0,.42,.45,.2,0,0,0],"Enamel shell":[.8,.765,.72,0,.32,1,.05,0,0,1],"Enamel white":[.8,.765,.72,0,.32,1,.05,0,0,1],"Felt dark":[.022,.024,.02,0,.95,0,.05,.3,0,18],"Frosted glass":[.86,.92,.94,0,.42,0,.05,0,0,23],"Fur cream":[.7,.56,.39,0,.7,0,.05,.3,0,0],Glass:[1,1,1,0,0,0,.05,0,0,24],"Glass blue":[.03,.09,.17,0,.06,1,.05,0,0,0],Hole:[.012,.012,.013,0,.5,0,.05,0,0,0],Insulation:[.6,.58,.55,0,.42,.45,.2,0,0,0],Label:[.72,.66,.54,0,.7,0,.05,0,0,26],"Label dark":[.03,.035,.05,0,.6,0,.05,0,0,0],"Lamp opal":[.55,.48,.4,0,.45,0,.05,0,0,10],"Lamp small":[.55,.48,.4,0,.45,0,.05,0,0,10],"Leaf broad":[.025,.085,.026,0,.24,0,.05,0,.45,8],"Leaf fern":[.085,.2,.03,0,.5,0,.05,0,.45,8],"Leaf grass":[.12,.215,.045,0,.45,0,.05,0,.45,8],"Leaf ivy":[.04,.11,.026,0,.33,0,.05,0,.34,8],"Leaf pothos":[.058,.155,.028,0,.38,0,.05,0,.32,8],"Leather tan":[.36,.17,.075,0,.45,0,.05,0,0,0],"Light amber":[1,.54,.22,0,.45,0,.05,0,0,10],"Light cool":[.62,.86,1,0,.45,0,.05,0,0,10],"Light position":[1,.86,.66,0,.5,0,.05,0,0,10],"Light warm":[1,.58,.23,0,.5,0,.05,0,0,10],Linen:[.7,.62,.51,0,.9,0,.05,.3,0,18],Mirror:[.9,.9,.9,1,.02,0,.05,0,0,0],Moss:[.08,.11,.02,0,.95,0,.05,0,0,9],Nozzle:[.075,.062,.055,.9,.34,0,.05,0,0,0],"Oak edge":[.5,.37,.265,0,.46,0,.05,0,0,20],"Oak light":[.5,.37,.265,0,.46,0,.05,0,0,20],"Olive leaf":[.17,.21,.075,0,.5,0,.05,0,.45,8],Orange:[.8,.13,.022,0,.34,.5,.05,0,0,0],Pastry:[.55,.28,.09,0,.6,0,.05,0,0,0],"Petal coral":[.62,.17,.085,0,.6,0,.05,0,.35,27],"Petal white":[.74,.7,.62,0,.6,0,.05,0,.35,27],"Rubber black":[.012,.012,.014,0,.42,0,.05,0,0,0],"Screen frame":[.012,.012,.013,0,.35,0,.05,0,0,0],"Screen picture (swap the image here)":[.02,.02,.02,0,.35,0,.05,0,0,0],"Ship steel":[.62,.61,.6,.95,.3,0,.05,0,0,15],"Ship tiles":[.018,.018,.02,0,.62,0,.05,0,0,14],Soil:[.03,.02,.013,0,1,0,.05,0,0,9],"Solar cells":[.008,.018,.06,0,.2,1,.04,0,0,13],"Star sky":[.004,.01,.032,0,.25,1,.05,0,0,16],"Steel brushed":[.565,.54,.505,.8,.3,0,.05,0,0,2],"Steel dark":[.17,.17,.175,1,.36,0,.05,0,0,0],"Steel polished":[.7,.685,.66,1,.1,0,.05,0,0,19],"Steel rope":[.6,.58,.55,.9,.36,0,.05,0,0,0],"Steel warm":[.6,.555,.49,.8,.2,0,.05,0,0,2],Stem:[.095,.13,.045,0,.6,0,.05,0,0,0],"Stone green":[.02,.055,.042,0,.12,.6,.05,0,0,11],"Stone pot":[.6,.52,.43,0,.8,0,.05,0,0,6],"Stone white":[.47,.435,.385,0,.2,.6,.05,0,0,11],"Stripe blue":[.035,.13,.3,0,.34,.5,.05,0,0,0],"Velvet ivory":[.76,.67,.55,0,.85,0,.05,.3,0,18],"Wall blue":[.045,.075,.115,0,.5,.3,.05,0,0,0],"Wall cream":[.68,.6,.5,0,.92,0,.05,.3,0,18],Champagne:[.83,.7,.55,1,.12,0,.05,0,0,19],"Leather ivory":[.62,.525,.41,0,.45,.22,.22,.05,0,28],"Leather cognac":[.3,.112,.034,0,.42,.25,.2,.05,0,28],"Leather blue":[.04,.078,.16,0,.42,.25,.2,.08,0,28],"Hull plate":[.8,.765,.72,0,.34,.8,.1,0,0,1],"Station black":[.03,.031,.034,.25,.42,0,.05,0,0,0],"Station plate":[.66,.66,.645,.2,.4,0,.05,0,0,1],"Beta cloth":[.7,.68,.64,0,.9,0,.05,.2,0,18],Yellow:[.8,.48,.02,0,.45,0,.05,0,0,0],"Rail blue":[.02,.1,.36,0,.35,.4,.05,0,0,0],"Kapton gold":[.72,.4,.12,.75,.36,0,.05,0,0,29],Walnut:[.185,.094,.048,0,.4,.25,.18,0,0,3,0],"Walnut along":[.185,.094,.048,0,.4,.25,.18,0,0,3,2],"Walnut floor":[.235,.128,.07,0,.4,.3,.16,0,0,12],"Walnut lying":[.185,.094,.048,0,.4,.25,.18,0,0,3,1],Water:[.93,.97,1,0,0,0,.05,0,0,22]},Ke={plain:0,leather:28,foil:29,enamel:1,brushed:2,wood:3,loops:4,denim:5,pot:6,bark:7,leaf:8,moss:9,glow:10,marble:11,boards:12,cells:13,tiles:14,ship:15,stars:16,backlight:17,cloth:18,polished:19,oak:20,glass:21,water:22,frosted:23,pane:24,deck:25,label:26,petal:27},Zi=Object.keys(Ua);var Ga={...Ua,"Teak deck":[.4,.235,.125,0,.46,.18,.22,0,0,12],"Hull pearl":[.82,.8,.765,0,.3,1,.05,0,0,1],"Hull deep":[.06,.105,.15,0,.34,1,.06,0,0,1],Bronze:[.47,.32,.2,1,.26,0,.05,0,0,2],"Roof cream":[.8,.775,.73,0,.5,.35,.22,0,0,1],"Jade tile":[.045,.3,.31,0,.14,.6,.05,0,0,0],"Float red":[.62,.03,.026,0,.26,.8,.14,.05,0,0],"Float mint":[.1,.48,.36,0,.26,.8,.14,.05,0,0],"Float white":[.86,.84,.8,0,.28,.8,.12,.05,0,0],"Light lift":[.55,.86,1,0,.45,0,.05,0,0,10]},Oo=Object.keys(Ga);var Ut=e=>{let c=Oo.indexOf(e);if(c<0)throw Error("No skin "+e);return String(c)},rn=`uniform highp sampler2D copies;
void copyOf(float id,out vec4 a,out vec4 b,out vec4 c,out vec4 d){int i=int(id+.5);ivec2 t=ivec2((i&1023)<<2,i>>10);a=texelFetch(copies,t,0);b=texelFetch(copies,t+ivec2(1,0),0);c=texelFetch(copies,t+ivec2(2,0),0);d=texelFetch(copies,t+ivec2(3,0),0);}
`,nn=`precision highp float;precision highp int;precision highp sampler2D;
in vec3 position;in vec2 oct,uv;in uint spot;in float id;
uniform mat4 projectionMatrix,viewMatrix;uniform highp sampler2D shapes;
${rn}
vec3 open(vec2 e){vec2 a=e/2047.*2.-1.;vec3 n=vec3(a,1.-abs(a.x)-abs(a.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
`,Wa=nn+`uniform vec3 skyUp,skyMid,skyDown;uniform sampler2D baked,bakedLamps;uniform int guestN;uniform vec4 guestAt[28];
out vec3 P,G,L;out vec2 U;out vec4 A;out vec3 B;flat out float pick,mirrored;flat out ivec2 what;flat out vec4 grow;
void main(){
vec4 m0,m1,m2,m3;copyOf(id,m0,m1,m2,m3);int shape=int(m3.z+.5)<<1;vec4 box=texelFetch(shapes,ivec2(shape,0),0);vec4 v=vec4(box.xyz+position*box.w,1.);L=v.xyz;
P=vec3(dot(m0,v),dot(m1,v),dot(m2,v));vec3 n=open(oct);G=vec3(dot(m0.xyz,n),dot(m1.xyz,n),dot(m2.xyz,n));grow=vec4(normalize(vec3(m0.z,m1.z,m2.z)+1e-6),box.z+box.w*.5);U=uv/texelFetch(shapes,ivec2(shape+1,0),0).x;pick=id;
mirrored=dot(cross(m0.xyz,m1.xyz),m2.xyz)<0.?-1.:1.;what=ivec2(int(spot>>24u),int(m3.y+.5));
uint c=spot&0xffffffu;
if(m3.x<0.||c==0xffffffu){A=vec4(1.);B=vec3(0.);}
else{int k=int(m3.x+.5)+int(c);ivec2 at=ivec2(k&4095,k>>12);A=texelFetch(baked,at,0);B=texelFetch(bakedLamps,at,0).rgb;}
A*=A;B*=B*B;A=vec4((skyUp*A.r+skyMid*A.g+skyDown*A.b)*(m3.y<.5?1.35:1.),min(1.,A.r+A.g+A.b));
if(guestN>0&&(${["Leather ivory","Leather cognac","Leather blue"].map(e=>"what.x=="+Ut(e)).join("||")})){
float open_=1.;for(int i=0;i<guestN;i++){vec3 d=P-guestAt[i].xyz;if(dot(d,d)>.9)continue;vec3 r=vec3(guestAt[i].w,.36,guestAt[i].w);float e=length(d/r);open_*=1.-.90*clamp(-dot(G,normalize(d/(r*r)+1e-5))*.55+.5,0.,1.)*exp(-max(e-1.,0.)*r.x/.13);}
A*=open_;B*=open_;
}
gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`,Ba=nn+"void main(){vec4 a,b,c,d;copyOf(id,a,b,c,d);vec4 box=texelFetch(shapes,ivec2(int(d.z+.5)<<1,0),0);vec4 v=vec4(box.xyz+position*box.w,1.);gl_Position=projectionMatrix*viewMatrix*vec4(dot(a,v),dot(b,v),dot(c,v),1.);}",sn=`in vec3 P,G,L;in vec2 U;in vec4 A;in vec3 B;flat in float pick,mirrored;flat in ivec2 what;flat in vec4 grow;
layout(location=0) out vec4 pixel;
uniform vec4 look[${Oo.length*3}];
`,ln=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;precision highp sampler3D;
uniform vec3 cameraPosition;uniform float probing,debug;uniform sampler2D hide;
${ua}
${sn}
uniform vec2 finer;
vec4 tileAt(vec2 u){return texture(tile,u,finer.y);}
vec4 hideAt(vec2 u){return texture(hide,u,finer.y);}
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
float hash2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 walnut(vec2 g,vec3 c,out float rough){
float a=tileAt(vec2(g.x*3.6,g.y*.17)).b,f=tileAt(vec2(g.x*13.,g.y*.26)+.4).a,w=tileAt(vec2(g.x*.2,g.y*.03)+.7).b;
vec3 k=mix(c*.56,c,smoothstep(.25,.5,a));k=mix(k,c*1.5,smoothstep(.5,.78,a));k=mix(k,c*.30,smoothstep(.42,.22,f)*.6);rough=mix(.30,.46,a);
return mix(k,c*1.7,smoothstep(.35,.75,w)*.3);
}
void main(){
int skin=what.x*3,zone=what.y;vec4 l0=look[skin],l1=look[skin+1],l2=look[skin+2];int kind=int(l2.y+.5);
vec3 N=normalize(G),V=cameraPosition-P;float far=length(V);V/=far;if(gl_FrontFacing!=(mirrored>0.))N=-N;
if(what.x==${Ut("Mirror")}){vec3 f=normalize(cross(dFdx(P),dFdy(P)));N=dot(f,N)<0.?-f:f;}
vec3 base=l0.rgb;float metal=l0.a,rough=l1.x,coat=l1.y,coatRough=l1.z,soft=l1.w,through=l2.x;vec3 bend=vec3(0.),glow=vec3(0.);float dark=1.;
vec3 q=abs(N);vec3 ax=q.x>q.y&&q.x>q.z?vec3(0.,0.,1.):vec3(1.,0.,0.),ay=q.y>q.x&&q.y>q.z?vec3(0.,0.,1.):vec3(0.,1.,0.);
vec2 flat_=vec2(dot(P,ax),dot(P,ay));
if(kind==${Ke.enamel}){
vec2 w=flat_*.42;float a=tileAt(w).b,b=tileAt(w+vec2(.012,0.)).b,c=tileAt(w+vec2(0.,.012)).b;bend=(ax*(a-b)+ay*(a-c))*(zone==7?.055:mix(.055,.004,smoothstep(.9,.985,-N.y)));
if(zone==7){float t=tileAt(flat_*.083+.3).b,s=tileAt(vec2(flat_.x*.55,flat_.y*.045)).a;base*=.86+.20*t+.05*s;rough+=.10*s;coatRough+=.10*t;}
}else if(kind==${Ke.brushed}){
float a=tileAt(U*vec2(.9,34.)).a,b=tileAt(U*vec2(.35,11.)+.37).a;
base*=.86+.28*mix(a,b,.4);rough+=.16*a;
vec3 t=dFdx(P)*dFdy(U.y)-dFdy(P)*dFdx(U.y);float l=dot(t,t);if(l>1e-20)bend=cross(N,t*inversesqrt(l))*(a-.5)*.05*(1.-smoothstep(.05,.30,finer.x*fwidth(U.y)*34.*18.));
}else if(kind==${Ke.polished})rough+=.05*tileAt(flat_*.9).b;
else if(kind==${Ke.wood}){
vec2 g=l2.z<.5?vec2(L.x+L.y,L.z):l2.z<1.5?vec2(L.y+L.z,L.x):vec2(L.x+L.z,L.y);
base=walnut(g+vec2(hash(floor(pick))*7.,0.),base,rough);
}else if(kind==${Ke.boards}){
float r=floor(P.x/.145),x=fract(P.x/.145),y=P.z+hash(r+.5)*1.9,b=floor(y/1.9),h=hash2(vec2(r,b));
base=walnut(vec2(P.x+h*9.,y+h*5.),base,rough)*(.72+.46*h);
float w=finer.x*fwidth(P.x)/.145,e=min(x,1.-x),gap=1.-smoothstep(.006,.012+w,e),e2=min(fract(y/1.9),1.-fract(y/1.9))*13.1;gap=max(gap*min(1.,.02/max(w,.001)),(1.-smoothstep(.006,.012+w,e2))*min(1.,.02/max(w,.001)));
base*=1.-.75*gap;rough-=.05;bend=vec3(e<.03?(x<.5?-1.:1.)*.05:0.,0.,0.)*(1.-min(1.,w*8.));
}else if(kind==${Ke.oak}){
vec2 g=what.x==${Ut("Oak light")}?(P.z>8.4?P.xy:vec2(U.y,P.y)):vec2(q.y>.6?P.z:P.y,q.x>.8?P.z:P.x);
float a=tileAt(vec2(g.x*3.3,g.y*.16)).b,f=tileAt(vec2(g.x*12.,g.y*.24)+.4).a,w=tileAt(vec2(g.x*.15,g.y*.02)+.7).b;
base=mix(vec3(.41,.29,.20),vec3(.51,.375,.265),smoothstep(.25,.5,a));base=mix(base,vec3(.59,.45,.335),smoothstep(.5,.75,a));
base=mix(base,vec3(.33,.225,.15),smoothstep(.40,.22,f)*.55);base=mix(base,vec3(.63,.50,.38),smoothstep(.35,.7,w)*.3);
}else if(kind==${Ke.loops}){
bool wool=what.x==${Ut("Boucle")};float k=wool?3.4:5.6;vec2 w=flat_*k;const float e=.0012;
float h=tileAt(w).r,hx=tileAt(w+vec2(e,0.)).r,hy=tileAt(w+vec2(0.,e)).r;
bend=(ax*(h-hx)+ay*(h-hy))*(wool?2.2:1.9);
float big=tileAt(flat_*.13).b;
base*=(wool?mix(.88,1.52,h):mix(1.0,1.80,h))*(.90+.2*big);dark=mix(.62,1.07,h);
}else if(kind==${Ke.leather}){
vec3 w3=q*q*q*q;w3/=w3.x+w3.y+w3.z;const float k=14.;vec4 t=hideAt(P.zy*k)*w3.x+hideAt(P.xz*k)*w3.y+hideAt(P.xy*k)*w3.z;
float big=tileAt(flat_*.55).b,fold=tileAt(flat_*vec2(2.1,1.3)+.3).b;vec2 g=t.xy*2.-1.;bend=(ax*g.x+ay*g.y)*.40;
base*=(.80+.27*t.z)*(.84+.32*big);rough+=.10*(fold-.5)+.06*(1.-t.z);
float d=abs(U.y-.5)*.125,a=U.x*.125,px=length(finer.x*fwidth(P))*.7+1e-6;
if(d<.012){
float near_=1.-smoothstep(.0009,.0032,px),l=finer.x*fwidth(U.x)*.125;
float side=sign(U.y-.5),into=exp(-d*d/.0000052);vec3 out_=dFdx(P)*dFdy(U.y)-dFdy(P)*dFdx(U.y);vec3 way=cross(N,out_);way*=inversesqrt(max(dot(way,way),1e-24));if(dot(way,dFdx(P))*dFdx(U.y)+dot(way,dFdy(P))*dFdy(U.y)<0.)way=-way;
bend-=way*side*into*.55*(1.-smoothstep(.002,.006,px));dark*=1.-.62*exp(-d*d/.0000022)*mix(1.,.35,smoothstep(.001,.004,px));
float u=(abs(fract(a/.009)-.5)-.24)*.009,v=d-.0062,r=length(vec2(max(u,0.),v)),w=max(px,.00012),on=(1.-smoothstep(.00105-w*.5,.00105+w*.5,r))*step(l,.004);
on*=min(1.,.0021/w);float shade=(1.-smoothstep(.0009,.0021+w,r))*(1.-on);
vec3 thread=what.x==${Ut("Leather ivory")}?vec3(.30,.125,.045):vec3(.72,.61,.45);
base=mix(base,thread*(.82+.3*fract(a/.0011)),on);rough=mix(rough,.75,on);coat*=1.-on;dark*=1.-.45*shade*near_;bend+=way*side*clamp(v/.00105,-1.,1.)*on*.8*near_;
}
}else if(kind==${Ke.foil}){
float a=tileAt(L.xy*.9+hash(pick)).b,b=tileAt(L.xy*.9+hash(pick)+vec2(.006,0.)).b,c=tileAt(L.xy*.9+hash(pick)+vec2(0.,.006)).b;bend=(ax*(a-b)+ay*(a-c))*1.3;
vec2 g=vec2(L.x/.085,(abs(L.y)-.44)/.084),f=abs(fract(g)-.5),w=finer.x*fwidth(g)+1e-4;float near_=1.-smoothstep(.2,.5,max(w.x,w.y));base*=(.80+.4*a)*(1.-.35*near_*max(smoothstep(.47-w.x,.485,f.x),smoothstep(.47-w.y,.485,f.y)));
}else if(kind==${Ke.denim}){
vec4 t=tileAt(flat_*2.6);float s=t.g,big=tileAt(flat_*.31).b;
base=mix(vec3(.022,.041,.085),vec3(.042,.078,.155),smoothstep(.2,.6,s));base=mix(base,vec3(.09,.145,.24),smoothstep(.50,.95,s)*.5);base*=.82+.32*big;
bend=(ax*(s-tileAt(flat_*2.6+vec2(.0012,0.)).g)+ay*(s-tileAt(flat_*2.6+vec2(0.,.0012)).g))*.35;
}else if(kind==${Ke.cloth}){
float s=tileAt(flat_*3.4).g,big=tileAt(flat_*.31).b;base*=(.86+.22*s)*(.92+.16*big);
bend=(ax*(s-tileAt(flat_*3.4+vec2(.0012,0.)).g)+ay*(s-tileAt(flat_*3.4+vec2(0.,.0012)).g))*.16;
}else if(kind==${Ke.pot}){float a=tileAt(flat_*1.1).b;base=mix(vec3(.46,.39,.31),vec3(.68,.60,.50),smoothstep(.3,.7,a));bend=(ax*(a-tileAt(flat_*1.1+vec2(.004,0.)).b)+ay*(a-tileAt(flat_*1.1+vec2(0.,.004)).b))*.5;}
else if(kind==${Ke.bark}){vec2 w=flat_*vec2(4.,1.1);float a=tileAt(w).b;base=mix(vec3(.045,.028,.018),vec3(.27,.18,.12),smoothstep(.3,.68,a));bend=(ax*(a-tileAt(w+vec2(.006,0.)).b)+ay*(a-tileAt(w+vec2(0.,.006)).b))*1.6;dark=smoothstep(.1,.5,a)*.5+.5;}
else if(kind==${Ke.leaf}){
float r=hash(pick);
if(what.x==${Ut("Olive leaf")}){base=mix(vec3(.075,.115,.035),vec3(.17,.21,.075),smoothstep(0.,.55,r));base=mix(base,vec3(.36,.36,.16),smoothstep(.55,1.,r));if(!gl_FrontFacing)base=mix(base,vec3(.34,.37,.26),.6);}
else{float n=tileAt(L.xy*1.7+r).b;r=mix(r,n,.4);base=mix(base*.55,base*1.25,smoothstep(.1,.6,r));base=mix(base,base*vec3(2.0,1.55,1.5),smoothstep(.62,.95,r)*.7);float mid=abs(U.x-1.);base=mix(base*1.8+.02,base,smoothstep(0.,.07,mid));
if(L.z>0.)dark=mix(.16,1.,smoothstep(.0,.13,L.z))*(.40+.48*max(0.,dot(N,grow.xyz)));}
}else if(kind==${Ke.deck}){
vec2 c=P.xz+vec2(0.,.75),g;float cut=1.;
if(zone==5){float r=length(c),k=(r-2.52)/.86;g=vec2(k,atan(c.y,c.x)*3.8197186*(k<0.?1.:1.)+.5*mod(floor(k),2.));cut=.86;if(r<2.52)g=vec2(.5,atan(c.y,c.x)*3.8197186);float w=finer.x*fwidth(r)/.86+.0035;vec2 e=vec2(min(fract(g.x),1.-fract(g.x)),min(fract(g.y),1.-fract(g.y))*r*.2618/.86);cut=smoothstep(.0,w,min(e.x-.0015,e.y-.0015));cut=mix(1.,cut,min(1.,.0055/w));}
else{g=P.xz/.72+vec2(.5,.02);vec2 w=finer.x*fwidth(g)+.0045,e=min(fract(g),1.-fract(g))-.0015;cut=min(smoothstep(0.,w.x,e.x),smoothstep(0.,w.y,e.y));cut=mix(1.,cut,min(1.,.007/max(w.x,w.y)));}
float px=finer.x*fwidth(P.x)+finer.x*fwidth(P.z),big=tileAt(P.xz*.23).b,flake=0.,tone=0.;vec2 wob=(tileAt(P.xz*2.1).bb-.5)*vec2(.016,-.013);
for(int i=0;i<2;i++){
float k=i==0?57.:93.,c_=i==0?.83:.54,s_=i==0?.56:-.84;vec2 f=mat2(c_,s_,-s_,c_)*(P.xz+wob)*k,id=floor(f),o=vec2(hash2(id),hash2(id+71.3));float h=hash2(id+13.7+float(i)*5.),r=.08+.34*h*h,d=length((fract(f)-.5-(o-.5)*(1.-2.*r))*vec2(1.,.75+.6*o.y))-r;
float m=(1.-smoothstep(-.06,.06+px*k,d))*step(.52,h);m=mix(m,.12,smoothstep(.3,1.,px*k));if(m>flake){flake=m;tone=o.x;}
}
base*=(.82+.36*big)*(.94+.12*hash2(floor(g)));base=mix(base,mix(vec3(.30,.33,.37),vec3(.62,.50,.34),step(.74,tone)),flake*.55);base*=mix(.35,1.,cut);coat*=cut;
}else if(kind==${Ke.label}){
float r=hash(pick),a=atan(L.y,L.x)*.038,z=L.z-.045,w=finer.x*fwidth(z)+1e-5;vec3 ink=r<.3?vec3(.05,.10,.20):r<.55?vec3(.22,.05,.035):r<.8?vec3(.04,.11,.07):vec3(.05,.04,.035);
base=mix(base,base*vec3(.82,.76,.66),step(.6,fract(r*7.)));vec2 q=vec2(mod(a+.0597,.1194)-.0597,z);
float mark=1.-smoothstep(-w,w,abs(length(q-vec2(0.,.044))-.0085)-.0011),dot_=1.-smoothstep(-w,w,length(q-vec2(0.,.044))-.0042);
float band=1.-smoothstep(-w,w,abs(z-.0052)-.0030),rows=0.;for(int i=0;i<4;i++){float y=.0165+float(i)*.0045,half_=i==3?.017:.011-.002*float(i);rows=max(rows,(1.-smoothstep(-w,w,abs(z-y)-(i==3?.0016:.0006)))*step(abs(q.x),half_)*(i==3?step(.22,fract(q.x*330.+r*9.)):step(.3,hash2(vec2(floor(q.x*900.),float(i)+r)))));}
base=mix(base,ink,max(max(mark,dot_),max(band,rows))*.88);
}else if(kind==${Ke.petal}){
float t=U.y-1.,x=U.x-1.,v=tileAt(vec2(x*3.1+hash(pick),t*.3)).a;base*=(.60+.55*t)*(.90+.18*v);base=mix(vec3(.60,.36,.045),base,smoothstep(.10,.36,t));dark=mix(.35,1.,smoothstep(.0,.55,t));
}else if(kind==${Ke.moss}){float a=tileAt(flat_*3.).b;base*=mix(.5,2.1,smoothstep(.3,.7,a));dark=.5+a;}
else if(kind==${Ke.marble}){
vec2 w=flat_*.42+tileAt(flat_*.21).bb*.35;float a=tileAt(w).b,b=tileAt(flat_*.9).b,v=abs(a-.5);bool green=what.x==${Ut("Stone green")};
base=mix(base,green?vec3(.010,.026,.021):vec3(.37,.33,.285),smoothstep(.35,.7,b)*.6);base=mix(base,green?vec3(.62,.66,.56):vec3(.17,.13,.10),(green?.45:.62)*(1.-smoothstep(.0,green?.03:.022,v)));rough=.14;
}else if(kind==${Ke.cells}){
vec2 c=vec2(L.x/.085,(abs(L.y)-.44)/.084),f=abs(fract(c)-.5),w=finer.x*fwidth(c)+1e-4;float near_=1.-smoothstep(.10,.36,max(w.x,w.y)),own=hash(floor(pick)*.37+step(0.,L.y)),v=hash2(floor(c)+own*31.);
base=mix(vec3(.014,.021,.082),vec3(.034,.047,.165),mix(own,v,mix(.25,.75,near_)));
float e=max(max(f.x,f.y),f.x+f.y-.43),wd=max(w.x,w.y),line=smoothstep(.472-wd,.480+wd*.4,e);base=mix(base,vec3(.52,.40,.25),mix(.07,line*.92,near_));
float x=L.x/.0125,g=finer.x*fwidth(x);base=mix(base,vec3(.17,.14,.15),.26*smoothstep(.43-g,.46,abs(fract(x)-.5))*(1.-smoothstep(.2,.5,g))*(1.-line));rough=.24;bend=(ax*(v-.5)+ay*(fract(v*7.)-.5))*.012*near_;
}else if(kind==${Ke.tiles}){
vec2 h=U*3.2,s=vec2(1.,1.7320508),a=mod(h,s)-s*.5,b=mod(h-s*.5,s)-s*.5,g=dot(a,a)<dot(b,b)?a:b;g=abs(g);float e=max(g.x,dot(g,vec2(.5,.8660254))),w=finer.x*fwidth(e)+.004;
float n=tileAt(U*.21).b;base=mix(vec3(.012),vec3(.036,.036,.039),n)*mix(1.,.25,smoothstep(.46-w,.475,e)*min(1.,.03/w));rough=.5+.2*n;
}else if(kind==${Ke.ship}){
float n=tileAt(vec2(L.x*.23+L.y*.23,L.z*.04)).b,f=tileAt(vec2(L.x*.1,L.z*1.4)).a;base*=.78+.32*n;rough=.36+.14*n+.10*f;bend=ay*(f-.5)*.03;
}else if(kind==${Ke.glow}){
float on=.10+2.6*globes;
if(what.x==${Ut("Light position")})glow=vec3(1.,.86,.66)*2.4;
else if(what.x==${Ut("Light warm")})glow=lampTone*on;
else if(what.x==${Ut("Light cool")}||what.x==${Ut("Light lift")})glow=base*(1.3+1.2*globes);
else if(what.x==${Ut("Lamp opal")}){float f=max(0.,dot(N,V));glow=mix(vec3(1.,.50,.22),vec3(1.,.74,.46),f)*(.12+1.15*globes)*mix(.30,1.,f*sqrt(f));}
else if(what.x==${Ut("Cabin window")})glow=vec3(1.,.74,.46)*.9;
else if(what.x==${Ut("Lamp small")})glow=vec3(1.,.52,.21)*(.2+1.8*globes);
else glow=vec3(1.,.54,.22)*(.25+2.2*globes);
base=vec3(.6);
}else if(kind==${Ke.backlight}){float a=tileAt(flat_*.35+tileAt(flat_*.2).b*.3).b;vec3 c=mix(vec3(.72,.19,.03),vec3(.95,.36,.085),smoothstep(.25,.5,a));c=mix(c,vec3(1.,.54,.20),smoothstep(.5,.75,a));glow=c*(.05+.55*globes);}
else if(kind==${Ke.stars}){vec3 c=floor(L*46.),o=vec3(hash2(c.xy+c.z*3.1),hash2(c.yz+c.x*7.7),hash2(c.zx+c.y*1.3))-.5;float d=length(fract(L*46.)-.5-o*.5),r=hash2(c.xz+c.y*5.3);glow=vec3(.75,.86,1.)*smoothstep(.16,.05,d)*step(.80,r)*(.4+1.6*fract(r*37.));}
vec3 M=normalize(N+bend);float nv=dot(M,V);if(nv<.03){M=normalize(M+V*(.03-nv));nv=.03;}
float s=max(0.,dot(M,sunWay)),shadow=s>0.?sunAt(P,N):0.;
bool in_=indoors(P+N*.03);
float turned=clamp((.12+wide(earthWay*.885,M))/(.12+wide(earthWay*.885,N)),.55,1.5);
vec3 around=earthTone*A.rgb*1.6*turned+sunTone*vec3(1.,.90,.78)*A.a*(in_?.16:.006)+globes*B*lampMax*lampGain[zone]*vec3(6.6,7.4,8.8)*LAMPS;
if(!in_)around+=vec3(.050,.064,.094)*night*A.a*(.55+.45*M.y);
vec3 arrow=filmArrow(P);
if(filmOn>.5&&dot(arrow,arrow)>0.){vec2 v=clamp((P.xy-screenAt.xy)/screenHalf*.32+.5,.2,.8);around+=textureLod(film,v,8.).rgb*filmGain*wide(arrow,M)*min(1.,A.a*1.7);}
vec3 sunny=sunTone*shadow*s,matte=base*(1.-metal);
vec3 col=matte*(sunny+around*dark);
if(soft>0.)col+=matte*soft*pow(1.-nv,3.)*(sunny*.6+around);
if(through>0.){float b=max(0.,-dot(M,sunWay));col+=base*vec3(1.1,1.2,.5)*through*sunTone*b*sunAt(P,-N);}
if(probing>.5){pixel=vec4(min(col+glow+base*metal*(sunny*.35+around*.8),vec3(6.)),1.);return;}
float f5=pow(1.-nv,5.),open_=zone>2&&zone<7?clamp(A.a*1.7+.55,0.,1.):clamp(A.a*1.7+.12,0.,1.);
vec3 R=reflect(-V,M),H=normalize(V+sunWay),F0=mix(vec3(.04),base,metal),F=F0+(max(vec3(1.-rough),F0)-F0)*f5;
float nh=max(0.,dot(M,H));
if(metal>0.||rough<.7)col+=F*(mirror(P,R,rough,zone)*open_*(metal>0.?1.:.55)+sunTone*shadow*min(14.,gloss(nh,max(rough,.10))*.25)*s);
if(coat>0.){float c=coat*(.045+.955*f5);vec3 M2=normalize(N+bend*.6),R2=reflect(-V,M2);col=col*(1.-c)+c*(mirror(P,R2,coatRough,zone)*open_+sunTone*shadow*min(30.,gloss(max(0.,dot(M2,H)),.10)*.25)*s);}
if(kind==${Ke.leaf}&&what.x!=${Ut("Olive leaf")}){vec3 to=normalize(V+normalize(grow.xyz+vec3(0.,.8,0.)));col+=(globes*B*lampMax*lampGain[zone]*5.*LAMPS+earthTone*A.rgb*.8)*dark*(.30*pow(max(0.,dot(M,to)),64.)+.008);}
col+=glow;
if(any(isnan(col))||any(isinf(col)))col=vec3(0.);
if(debug>.5){pixel=debug<1.5?vec4(A.rgb,1.):debug<2.5?vec4(vec3(A.a),1.):debug<3.5?vec4(develop(B*lampMax*LAMPS*3.),1.):debug<4.5?vec4(N*.5+.5,1.):vec4(vec3(float(zone&1),float((zone>>1)&1),float(zone>>2)),1.);return;}
pixel=vec4(develop(mist(col,P,cameraPosition)),kind==${Ke.glow}||kind==${Ke.backlight}?.98039:1.);
}`,cn=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;precision highp sampler3D;
uniform vec3 cameraPosition;uniform float probing;
${ua}
${sn}
void main(){
int kind=int(look[what.x*3+2].y+.5),zone=what.y;vec3 tint=look[what.x*3].rgb;
vec3 N=normalize(G),V=normalize(cameraPosition-P);if(dot(N,V)<0.)N=-N;
float nv=dot(N,V),f=.030+.97*pow(1.-nv,5.);bool pane=kind==${Ke.pane};
if(pane)f=(gl_FrontFacing==(mirrored>0.))?1.6*f/(1.+f):0.;
else f=kind==${Ke.water}?f*.6:f*1.3+.03;
if(f<=0.)discard;
vec3 R=reflect(-V,N),c=mirror(P+N*.03*(pane?0.:1.),R,.035,zone);
float s=max(0.,dot(R,sunWay));// The sun in the glass is a small spot. Everywhere else there is no need to ask whether something stands before it.
if(s>.985)c+=sunTone*sunAt(P+R*.02,sunWay)*(smoothstep(.99985,.99996,s)*14.+.05*pow(s,900.));
if(kind==${Ke.glass}||kind==${Ke.frosted}){
float clear=kind==${Ke.frosted}?0.:step(.9,tint.r),edge=pow(1.-nv,2.);
vec3 lit=earthTone*.35+lampTone*globes*lampGain[zone]*.35+sunTone*.05;
float a=kind==${Ke.frosted}?.62:clear>.5?.06+.25*edge:.45+.45*edge;
pixel=vec4(develop(c)*f+develop(tint*lit*(clear>.5?.5:1.))*a,min(1.,f+a));return;
}
pixel=vec4(develop(c)*f,f+(pane?.025:.05));
}`,rs=`precision highp float;precision highp int;precision highp sampler2D;
in vec3 position,next;in vec3 side;in float id,root;
uniform mat4 projectionMatrix,viewMatrix;uniform vec4 box;uniform vec3 cameraPosition;uniform sampler2D baked,bakedLamps;uniform float pixelSize;uniform vec2 part;
${rn}
out vec3 P,D;out vec4 A;out vec3 B;out float along;
void main(){
vec4 m0,m1,m2,m3;copyOf(id,m0,m1,m2,m3);vec4 p=vec4(box.xyz+position*box.w,1.),n=vec4(box.xyz+next*box.w,1.);
vec3 a=vec3(dot(m0,p),dot(m1,p),dot(m2,p)),b=vec3(dot(m0,n),dot(m1,n),dot(m2,n));D=normalize(b-a)*side.z;P=a;along=side.y;
vec3 v=cameraPosition-a;float d=length(v),last=part.x<1.?smoothstep(0.,.18,1.-float(gl_VertexID/10)/(part.x*part.y)):1.,w=mix(.00135,.00025,along)/part.x*(part.x<1.?1.1:1.);w=max(w,pixelSize*d*.42)*last;
P+=normalize(cross(D,v))*side.x*w;
int k=int(m3.x+root+.5);ivec2 at=ivec2(k&4095,k>>12);A=texelFetch(baked,at,0);B=texelFetch(bakedLamps,at,0).rgb;A*=A;B*=B*B;
gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`,ns=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
uniform vec3 cameraPosition;uniform float probing;
${ua}
in vec3 P,D;in vec4 A;in vec3 B;in float along;
layout(location=0) out vec4 pixel;
void main(){
vec3 T=normalize(D),V=normalize(cameraPosition-P);float st=sqrt(max(0.,1.-pow(dot(T,sunWay),2.))),deep=mix(.42,1.05,smoothstep(0.,.8,along));
vec3 base=vec3(.84,.69,.49),N=normalize(V-T*dot(V,T));
float shadow=sunAt(P+sunWay*.012,sunWay);
vec3 around=earthTone*A.rgb*1.6+sunTone*vec3(1.,.9,.78)*A.a*.16+globes*B*lampMax*vec3(6.6,7.4,8.8)*LAMPS;
if(filmOn>.5)around+=textureLod(film,vec2(.5),8.).rgb*filmGain*wide(filmArrow(P),N)*min(1.,A.a*1.7);
vec3 col=base*deep*(sunTone*shadow*st*.40+around*1.15);
vec3 H=normalize(V+sunWay);float th=dot(T,H);col+=sunTone*shadow*.06*pow(sqrt(max(0.,1.-th*th)),60.)*deep;
pixel=probing>.5?vec4(col,1.):vec4(develop(col),1.);
}`;function fn(e){let c={tile:Ca(on,1024),hide:Ca(an,512)},a=wr(),o={},r=v=>v.replaceAll("LAMPS","1.0000"),S=new qt({name:"house",glslVersion:Ft,side:Yo,vertexShader:Wa,fragmentShader:r(ln),uniforms:o}),F=new qt({name:"house glass",glslVersion:Ft,side:Yo,vertexShader:Wa,fragmentShader:r(cn),uniforms:o,transparent:!0,depthWrite:!1,blending:Va,blendSrc:ga,blendDst:ka,blendSrcAlpha:ga,blendDstAlpha:ka}),g=new qt({name:"house first",glslVersion:Ft,colorWrite:!1,side:Yo,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:2,vertexShader:Ba,fragmentShader:"precision highp float;void main(){}",uniforms:o}),P=new qt({name:"house shadow",glslVersion:Ft,colorWrite:!1,side:Yo,vertexShader:Ba,fragmentShader:"precision highp float;void main(){}",uniforms:o});function s(){let v=new Ja,A=new yo;v.setAttribute("position",new zo(new Float32Array(9),3));for(let u of[S,F,g]){let t=new Et(v,u);t.frustumCulled=!1,A.add(t)}return A}async function ne(v,A){let u=new Uint8Array(await new Response(new Blob([await ur("house.bin")]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()),t=new DataView(u.buffer).getUint32(0,!0),f=JSON.parse(new TextDecoder().decode(u.subarray(4,4+t))),D=u.subarray(4+t),G=V=>D.subarray(V[0],V[0]+V[1]),_e=(V,p,X)=>{let le=G(V),ue=new Uint16Array(p*X);for(let h=0;h<X;h++){let Q=2*h*p,be=Q+p,we=0;for(let b=0;b<p;b++){let C=le[Q+b]|le[be+b]<<8;we+=C>>>1^-(C&1),ue[b*X+h]=we&65535}}return ue},oe=(V,p)=>{let X=G(V),le=new Uint32Array(p),ue=0;for(let h=0;h<p;h++){let Q=X[h]|X[p+h]<<8|X[2*p+h]<<16;ue+=Q>>>1^-(Q&1),le[h]=ue}return le},ae=f.patches,d=4096,i=Math.ceil(ae/d),q=G(f.light),w=new Uint8Array(d*i*4),T=new Uint8Array(d*i*4);{let V=[0,0,0,0,0,0];for(let p=0;p<ae;p++){for(let le=0;le<6;le++)V[le]=V[le]+q[le*ae+p]&255;let X=p*4;w.set([V[0],V[1],V[2],255],X),T.set([V[3],V[4],V[5],255],X)}}let x=V=>{let p=new Go(V,d,i);return p.needsUpdate=!0,p},M=fa.map(()=>new Ea(256,{type:xo,generateMipmaps:!0,minFilter:oo})),z=new Ea(4),fe=[7.2,16.5],Te=new ra(A,new Ie(0,1.2,2.6),fe[0],22),O=new ra(A,new Ie(0,1,2.4),fe[1],26),re=[];for(let V of Oo){let p=Ga[V];re.push(new Qt(p[0],p[1],p[2],p[3]),new Qt(p[4],p[5],p[6],p[7]),new Qt(p[8],p[9],p[10]??0,0))}let B=f.parts.reduce((V,p)=>V+p.count,0),j=Math.ceil(B/1024),L=new Float32Array(4096*j*4),N=new Go(L,4096,j,Ma,Qo),te=new Float32Array(f.parts.length*8);f.parts.forEach((V,p)=>te.set([V.lo[0],V.lo[1],V.lo[2],V.size,V.us],p*8));let K=new Go(te,f.parts.length*2,1,Ma,Qo);K.needsUpdate=!0,Object.assign(o,{...v,baked:{value:x(w)},bakedLamps:{value:x(T)},lampMax:{value:f.lampMax},tile:{value:c.tile},hide:{value:c.hide},copies:{value:N},shapes:{value:K},look:{value:re},probing:{value:0},finer:{value:new Yt(1,0)},expose:{value:1},night:{value:0},debug:{value:0},sunNear:{value:Te.target.depthTexture},sunFar:{value:O.target.depthTexture},nearMatrix:{value:Te.matrix},farMatrix:{value:O.matrix},shadowTexel:{value:new Yt(1/A,1/A)},shadowReach:{value:new Yt(...fe)},lampGain:{value:dr.lamps.slice()},crowd:{value:0},crowdShade:{value:Te.target.depthTexture},crowdMatrix:{value:new It},guestN:{value:0},guestAt:{value:Array.from({length:e},()=>new Qt)}}),M.forEach((V,p)=>o["room"+p]={value:V.texture});let et=V=>(V.frustumCulled=!1,V.matrixAutoUpdate=!1,V),H=new Ta,We=new Ta,Ve=[],l=0,m=performance.now();for(let[V,p]of f.parts.entries()){performance.now()-m>10&&(await new Promise(ke=>{let Re=new MessageChannel;Re.port1.onmessage=()=>{Re.port1.close(),ke()},Re.port2.postMessage(0)}),m=performance.now());let X=G(p.skin),le=oe(p.patch,p.n),ue=new Uint32Array(p.n),h=p.mats.map(ke=>Oo.indexOf(ke));for(let ke=0;ke<p.n;ke++)ue[ke]=(h[X[ke]]<<24|(p.glass?16777215:le[ke]))>>>0;let Q=new zo(_e(p.pos,p.n,3),3,!0),be=new zo(_e(p.oct,p.n,2),2),we=new zo(_e(p.uv,p.n,2),2),b=new zo(ue,1);b.gpuType=Xa;let C=new Int16Array(_e(p.copies,p.count,12).buffer),ce=G(p.zones),_=[],he=new Ie,ze=Q.array;{let ke=[0,0,0];for(let Re=0;Re<ze.length;Re++)ke[Re%3]=Math.max(ke[Re%3],ze[Re]);he.set(p.lo[0]+ke[0]/131070*p.size,p.lo[1]+ke[1]/131070*p.size,p.lo[2]+ke[2]/131070*p.size);var R=Math.hypot(...ke)/131070*p.size}let xe=new Map;for(let ke=0;ke<p.count;ke++){let Re=l++,De=Re*16;for(let Oe=0;Oe<12;Oe++)L[De+Oe]=C[ke*12+Oe]/(Oe%4===3?2e3:8192);L[De+12]=p.glass?-1:p.base+ke*p.nc,L[De+13]=ce[ke],L[De+14]=V;let Se=Math.hypot(L[De],L[De+4],L[De+8]),Ce=Oe=>L[De+Oe]*he.x+L[De+Oe+1]*he.y+L[De+Oe+2]*he.z+L[De+Oe+3],Ue=Ce(0),Xe=Ce(4),vt=Ce(8);if(!p.leaf||p.name!=="Olive leaf"){_.push({ids:[Re],x:Ue,y:Xe,z:vt,r:R*Se,part:V});continue}let Mt=(Ue>0?1:0)+"/"+(vt>3?1:0),je=xe.get(Mt);je?(je.ids.push(Re),je.x+=Ue,je.y+=Xe,je.z+=vt):xe.set(Mt,{ids:[Re],x:Ue,y:Xe,z:vt,r:1.9,part:V})}for(let ke of xe.values())ke.x/=ke.ids.length,ke.y/=ke.ids.length,ke.z/=ke.ids.length,_.push(ke);let Ge=p.levels.map((ke,Re)=>{let De=new Aa,Se=oe(ke,ke[2]);De.setAttribute("position",Q),De.setAttribute("oct",be),De.setAttribute("uv",we),De.setAttribute("spot",b),De.setIndex(new zo(p.n<65536?new Uint16Array(Se):Se,1));let Ce=new za(new Float32Array(p.count),1);Ce.setUsage(Ya),De.setAttribute("id",Ce),De.instanceCount=0;let Ue=et(new Et(De,p.glass?F:S));Ue.name=p.name,Ue.visible=!1,(p.glass?We:H).add(Ue);let Xe;return!p.glass&&!p.leaf&&(Xe=et(new Et(De,g)),Xe.renderOrder=-100,Xe.visible=!1,H.add(Xe)),{level:Re,mesh:Ue,first:Xe,geometry:De,id:Ce}});if(!p.glass){let ke=Ge[Ge.length-1].geometry,Re=new Aa;Re.setAttribute("position",Q),Re.setIndex(ke.index);let De=new Float32Array(p.count).map((Se,Ce)=>l-p.count+Ce);Re.setAttribute("id",new za(De,1)),Re.instanceCount=p.count;for(let Se of[Te,O])Se.scene.add(et(new Et(Re,P)))}Ve.push({part:p,entries:_,draws:Ge,lists:Ge.map(()=>[])})}N.needsUpdate=!0;let y=new la,k=new It,W=new Za,J=0;function Le(V,p,X=0){y.setFromProjectionMatrix(k.multiplyMatrices(V.projectionMatrix,V.matrixWorldInverse));let le=V.position,ue=p*V.projectionMatrix.elements[5]*.5;J=0;for(let h of Ve){for(let Q of h.lists)Q.length=0;for(let Q of h.entries){if(W.center.set(Q.x,Q.y,Q.z),W.radius=Q.r,!y.intersectsSphere(W))continue;let be=ue*Q.r/Math.max(.05,W.center.distanceTo(le)-Q.r*.5),we=(h.part.leaf?be>150?0:be>55?1:2:be>210?0:be>70?1:2)+X,b=h.lists[Math.min(h.lists.length-1,we)];for(let C of Q.ids)b.push(C)}h.draws.forEach((Q,be)=>{let we=h.lists[be],b=Q.id.array;Q.mesh.visible=we.length>0,Q.first&&(Q.first.visible=we.length>0);let C=Q.geometry.instanceCount===we.length;for(let ce=0;ce<we.length;ce++)b[ce]!==we[ce]&&(b[ce]=we[ce],C=!1);Q.geometry.instanceCount=we.length,J+=we.length*h.part.levels[be][2]/3,!C&&we.length&&(Q.id.clearUpdateRanges(),Q.id.addUpdateRange(0,we.length),Q.id.needsUpdate=!0)})}}function me(V,p){let X=Te.draw(V,p),le=O.draw(V,p);return X||le}let de=new Wo(90,1,.05,60),ge=[[1,0,0,0,-1,0],[-1,0,0,0,-1,0],[0,1,0,0,0,1],[0,-1,0,0,0,-1],[0,0,1,0,-1,0],[0,0,-1,0,-1,0]],ie=new Ie,Y=new yo,ye=12,ee="";function $(V,p=!1){for(;ye>0;){let X=12-ye,le=X<6?0:1,ue=ge[X%6],h=M[le],Q=V.getRenderTarget(),be=new Uo,we=V.getClearAlpha();V.getClearColor(be),de.position.set(...fa[le].at),de.up.set(ue[3],ue[4],ue[5]),de.lookAt(ie.set(...fa[le].at).add(new Ie(ue[0],ue[1],ue[2]))),de.updateMatrixWorld();let b=["room0","room1"].map(ce=>o[ce].value);o.room0.value=o.room1.value=z.texture,o.probing.value=1;let C=H.parent;Y.add(H),Le(de,256,1);for(let ce of Ve)for(let _ of ce.draws)_.first&&(_.first.visible=!1);if(h.texture.generateMipmaps=X%6===5,V.setClearColor(0,0),V.setRenderTarget(h,X%6),V.clear(),V.render(Y,de),V.setRenderTarget(Q),V.setClearColor(be,we),o.probing.value=0,o.room0.value=b[0],o.room1.value=b[1],C?C.add(H):Y.remove(H),ye--,!p)break}return ye>0}function se(V){V!==ee&&(ee=V,ye||(ye=12))}return{head:f,uniforms:o,solid:H,glass:We,sets:Ve,pick:Le,shadows:me,mirrors:$,glance:se,again(){Te.again(),O.again(),ye=12},probes:M,blankCube:z,nearShade:Te,farShade:O,get triangles(){return J},get due(){return ye},seats:Zt}}return{open:ne,shells:s,patterns:c,patterned:a,uniforms:o}}var mn=`vec3 idle(vec2 v,float t){
vec2 p=(v-.5)*vec2(1.7778,1.);float d=length(p+vec2(0.,.287)),h=max(0.,d-.461),rise=.29*sin(t*.17),light=length(p-vec2(rise,.16-rise*rise)),rnd=fract(sin(dot(floor(p*670.),vec2(91.4,49.1)))*41563.);
vec3 c=vec3(.014,.036,.091)+vec3(.085,.44,.99)*exp(-17.*h);c+=vec3(.97,.64,.27)*exp(-8.*light)*2.+.82*smoothstep(.998,1.,rnd);
c=mix(vec3(.006,.009,.033),c,smoothstep(.455,.462,d));return min(c+vec3(1.,.62,.16)*exp(-220.*abs(d-.461))*.17/(light+.012),vec3(1.));
}`,mo=e=>e.toFixed(4);function un(e,c,a){let o=new so(a?512:1024,a?288:576,{type:xo,generateMipmaps:!0,minFilter:oo}),r=new It,S={value:0},F={value:1},[g,P]=Lt.half,s=Lt.round,ne=new Et(new lo(2*(g+s),2*(P+s)).rotateX(-Math.PI/2).translate(0,Lt.water,Lt.z),new qt({name:"pool",glslVersion:Ft,uniforms:{...e,mirrorMap:{value:o.texture},poolView:{value:r},time:S,glow:F},vertexShader:"precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;out vec3 P;void main(){P=position;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}",fragmentShader:`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
in vec3 P;layout(location=0) out vec4 pixel;uniform vec3 cameraPosition,skyUp,skyMid,skyDown;uniform mat4 poolView;uniform sampler2D mirrorMap;uniform float time,glow,probing;
${pr}${ma}
uniform float bankScale;
float waves(vec2 p){return texture(tile,p*.16+time*vec2(.011,.016)).b*.62+texture(tile,p*.37-time*vec2(.021,.012)).b*.26+texture(tile,p*.95+time*vec2(-.03,.041)).b*.085;}
float net(vec2 p,float blur){
vec2 q=p+.24*(texture(tile,p*.21+time*vec2(.010,-.013)).bb-.5);float v=0.;
for(int i=0;i<2;i++){float s=i==0?.33:.52;vec4 t=textureLod(tile,q*s+(i==0?1.:-1.)*time*vec2(.013,.017)+float(i)*.37,2.5+blur);v+=pow(1.-min(1.,abs(t.b-.5)*(i==0?7.:8.5)),3.);}
return v;
}
void main(){
vec2 o=abs(P.xz-vec2(0.,${mo(Lt.z)}))-vec2(${mo(g)},${mo(P)});if(length(max(o,0.))>${mo(s)})discard;
vec3 V=cameraPosition-P;float far=length(V);V/=far;
const float e=.05;float h=waves(P.xz);vec2 g=vec2(waves(P.xz+vec2(e,0.))-h,waves(P.xz+vec2(0.,e))-h)/e;
vec3 N=normalize(vec3(-g.x*.062,1.,-g.y*.062));float nv=max(.02,dot(N,V));
vec3 ray=refract(-V,N,.7502);float deep=.96/max(.36,-ray.y);vec2 bed=P.xz+ray.xz*deep;
vec2 side=abs(bed-vec2(0.,${mo(Lt.z)}))-vec2(${mo(g)},${mo(P)});float out_=length(max(side,0.))-${mo(s)},up=clamp(out_/max(length(ray.xz),.02)*max(.36,-ray.y),0.,.92);
vec2 cell=(up>.01?vec2(bed.x+bed.y,up):bed)*6.25,t=abs(fract(cell)-.5);float px=length(fwidth(bed))*6.25;
float line=smoothstep(.455-px,.49,max(t.x,t.y))*(1.-smoothstep(.15,.7,px)),tone=texture(tile,floor(cell)*.0371).b;
vec3 stone=mix(vec3(.022,.150,.165),vec3(.050,.27,.27),smoothstep(.3,.7,tone));stone=mix(stone,vec3(.34,.52,.49),line*.55);
vec3 sunny=sunTone*max(0.,sunWay.y)*sunAt(P+vec3(0.,.02,0.),vec3(0.,1.,0.));
vec3 soft=skyUp*.50+skyMid*.25;
vec3 in_=stone*(soft+sunny*(.50+.95*net(bed*.72+sunWay.xz*.3,1.+px*.3)));
float rim=smoothstep(.75,.0,-(length(max(o,0.))+min(max(o.x,o.y),0.)-${mo(s)}));
in_+=globes*.36*(stone*.9+.035)*vec3(.55,.92,1.)*(.20+.85*rim*rim)*(.85+.3*net(bed*.9,1.6));
vec3 arrow=filmArrow(P+vec3(0.,.05,0.));if(filmOn>.5)in_+=stone*textureLod(film,vec2(.5),8.).rgb*filmGain*wide(arrow,vec3(0.,1.,0.))*1.3;
in_*=exp(-vec3(.62,.10,.13)*(deep*(1.-up*.6)));
vec3 R=reflect(-V,N);vec4 q=poolView*vec4(P+vec3(N.x,0.,N.z)*min(far,4.)*.55,1.);vec2 uv=q.xy/q.w*.5+.5;
vec3 back=textureLod(mirrorMap,clamp(uv,.002,.998),0.).rgb;float edge=smoothstep(.44,.5,max(abs(uv.x-.5),abs(uv.y-.5)));back=mix(back,heaven(R,.15),edge);
float F=.035+.965*pow(1.-nv,4.);vec3 c=mix(in_,back,F)+sunTone*sunAt(P+vec3(0.,.02,0.),vec3(0.,1.,0.))*min(60.,gloss(max(0.,dot(N,normalize(V+sunWay))),.075)*.06);
if(banks[0].w>0.&&probing<.5){vec3 v=P-cameraPosition;vec4 m=bankOver(cameraPosition*bankScale,v/far,far*bankScale,fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));c=c*m.a+m.rgb;}
pixel=vec4(probing>.5?c:develop(c),1.);
}`}));ne.frustumCulled=!1,ne.matrixAutoUpdate=!1;let v=new Et(new lo(He.half*2,He.high*2).translate(He.x,He.y,He.z+.004),new qt({name:"film in the pool",glslVersion:Ft,uniforms:{film:c,filmGain:e.filmGain,filmOn:e.filmOn,time:S},vertexShader:"precision highp float;in vec3 position;in vec2 uv;uniform mat4 projectionMatrix,viewMatrix;out vec2 v;void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"precision highp float;in vec2 v;out vec4 o;uniform sampler2D film;uniform float filmGain,filmOn,time;"+mn+"void main(){o=vec4(filmOn>.5?texture(film,v).rgb*filmGain*.62:pow(idle(v,time),vec3(2.2))*.8,1.);}"}));v.frustumCulled=!1,v.matrixAutoUpdate=!1;let A=new Et(v.geometry,new qt({name:"film in the room",glslVersion:Ft,uniforms:{film:c,filmOn:e.filmOn,time:S},vertexShader:v.material.vertexShader,fragmentShader:"precision highp float;in vec2 v;out vec4 o;uniform sampler2D film;uniform float filmOn,time;"+mn+"void main(){if(filmOn<.5){o=vec4(idle(v,time),1.);return;}vec3 c=clamp(texture(film,v).rgb,0.,1.);o=vec4(mix(c*12.92,1.055*pow(c,vec3(.4166667))-.055,step(.0031308,c)),1.);}"}));A.frustumCulled=!1,A.matrixAutoUpdate=!1,A.visible=!1;let u=new Wo,t=new er,f=new Qt,D=new Qt,G=new Ie,_e=new sa(new Ie(-g-s,0,Lt.z-P-s),new Ie(g+s,.1,Lt.z+P+s)),oe=new la,ae=new It;return{surface:ne,picture:v,shown:A,target:o,time:S,glow:F,seen(d){return d.position.y>Lt.water&&oe.setFromProjectionMatrix(ae.multiplyMatrices(d.projectionMatrix,d.matrixWorldInverse)).intersectsBox(_e)},reflect(d,i,q){let w=Lt.water*2;u.copy(i),i.getWorldDirection(G).add(i.position),G.y=w-G.y,u.position.y=w-i.position.y,u.up.set(0,1,0).applyQuaternion(i.quaternion),u.up.y*=-1,u.lookAt(G),u.updateMatrixWorld(),t.set(new Ie(0,1,0),-Lt.water).applyMatrix4(u.matrixWorldInverse),f.set(t.normal.x,t.normal.y,t.normal.z,t.constant);let T=u.projectionMatrix.elements;D.set((Math.sign(f.x)+T[8])/T[0],(Math.sign(f.y)+T[9])/T[5],-1,(1+T[10])/T[14]),f.multiplyScalar(2/f.dot(D)),T[2]=f.x,T[6]=f.y,T[10]=f.z+1,T[14]=f.w,r.multiplyMatrices(u.projectionMatrix,u.matrixWorldInverse);let x=d.getRenderTarget();d.setRenderTarget(o),q(u),d.setRenderTarget(x)},dispose(){o.dispose(),ne.geometry.dispose(),ne.material.dispose(),v.geometry.dispose(),v.material.dispose(),A.material.dispose()}}}yr(import.meta.url);var Lo=ao.clamp,wa={golden:{name:"Golden hour",sun:7,azimuth:118},morning:{name:"Morning",sun:13,azimuth:-122},day:{name:"Midday",sun:36,azimuth:122},sunset:{name:"Sunset",sun:1.2,azimuth:112},dusk:{name:"Dusk",sun:-3,azimuth:108},moon:{name:"Moonlight",sun:-15,azimuth:130}},dn=[["fair","Fair weather"],["towers","Cloud towers"],["valley","Cloud valley"],["angels","Angel wings"],["streets","Cloud streets"],["honeycomb","Honeycomb"],["fleece","Little sheep"],["carpet","Above the carpet"],["between","Between two layers"],["layers","Layers"],["lenses","Flying saucers"],["veil","Thin veil"],["waves","Waves"],["horizon","Clear, far towers"],["storm","Thunderstorm"]],hn=[...Zt.filter(e=>!e.label.endsWith("b")).filter(e=>e.kind!=="hanging"&&!e.label.startsWith("stool")).map(e=>[e.at.x+(e.couple?.33:0),e.at.z,e.kind==="chair"?.5:e.kind==="daybed"?.82:e.kind==="stool"?.24:e.couple?.62:.48]),[-6.15,-3.55,.5],[6.15,-3.55,.5],[-4.95,9.6,.4],[4.95,9.6,.4]];function vn(e,c,a){if(c>_a[0].z-.1){if(Math.abs(e)>ea.x-.2&&c>ea.garden-.1||c>11.9)return null;let S=Jo(c);if(Math.abs(e)>4.2&&Math.abs(e)<5.52)for(let g of _a.slice(1))c<g.z&&c>g.z-.86&&(S=Math.max(Jo(g.z-.5),g.y-(g.y-Jo(g.z-.5))*Math.ceil((g.z-c)/.285)/4));if(Math.abs(S-a)>.26||Math.abs(e)<4.1+.2&&c>8.05&&c<8.62+.2)return null;let F=10.72+.052*e*e-9e-4*e**4;if(Math.abs(e)<3.12+.2&&c>F-.38-.2&&c<F+.3+.2||Math.abs(e)<3.5+.2&&c>11.82)return null;for(let[g,P,s]of hn)if((e-g)**2+(c-P)**2<(s+.2*.6)**2)return null;return S}if(Math.abs(a)>.3)return null;let r=Math.min(1,Math.abs(c-Ao.z)/(Ao.length-.5));if(Math.abs(e)>(Ao.width-.62)*(1-r**Ao.round)**(1/Ao.round)-.2||Math.hypot(Math.max(0,Math.abs(e)-Lt.half[0]),Math.max(0,Math.abs(c-Lt.z)-Lt.half[1]))<Lt.round+.12||c<He.z+.35&&c>He.z-.35&&Math.abs(Math.abs(e)-2.6)<.45)return null;for(let[S,F,g]of hn.slice(-4))if((e-S)**2+(c-F)**2<(g+.2)**2)return null;return 0}function Rs(e,c={}){let a=e.getContext("webgl2",{alpha:!1,antialias:!0,powerPreference:"high-performance"});if(!a)throw Error("WebGL 2 unavailable");let o=a.getExtension("WEBGL_debug_renderer_info"),r=String(a.getParameter(o?o.UNMASKED_RENDERER_WEBGL:a.RENDERER)),S=!!c.lite||/intel(?!.*\barc\b)|radeon(\(tm\))? (vega \S+ )?graphics|mali|adreno|powervr|videocore|llvmpipe|swiftshader|basic render/i.test(r),F=a,g=new sr({canvas:e,context:F,antialias:!0}),P=new yo,s=new Wo(60,1,.05,420);g.toneMapping=Ha,g.toneMappingExposure=.853,g.info.autoReset=!1;let ne=new AbortController,{signal:v}=ne,A=fn(Zt.filter(x=>x.kind==="sack").length),u=!1,t=!1,f=!1,D=!1,G=0,_e=()=>{},oe=[P],ae=()=>v.throwIfAborted(),d=x=>(u&&(da(x),ae()),oe.push(x),x),i,q=T().then(x=>{ae(),i=x});function w(){if(!u){u=!0,t=!1,ne.abort(),cancelAnimationFrame(G);try{_e(),document.pointerLockElement===e&&document.exitPointerLock(),da(oe)}finally{oe.length=0,P.clear();try{g.dispose()}finally{g.forceContextLoss()}}}}return{ready:q,dispose:w,places:Bo,seats:Zt,choices:lr,moments:wa,skies:dn,camera:s,renderer:g,get film(){return i.film},get view(){return i.view},get frames(){return i?.frames??0},get inside(){return i},start(){!u&&i&&!t&&(t=!0,i.start())},stop(){t=!1,cancelAnimationFrame(G),G=0,i?.stop()},player(x){i?.player(x)},playing(x){D!==x&&(D=x,i?.playback())},calm(x){f=x,i?.calm(x)},creatures(x,M){return i?.invite(x,M)},moment(x){i?.moment(x)},weather(x){i?.weather(x)},sit(x){i?.go("sit",x)},go(x,M,z=!1){i?.go(x,M,z)},press(x,M){i?.press(x,M)},center(){i?.center()},zoom(x){i?.zoom(x)},look(x,M){i?.turnBy(x,M)},redraw(){i?.redraw()}};async function T(){let x=()=>{!G&&t&&!document.hidden&&!u&&(G=requestAnimationFrame(n=>{try{Ae(n)}catch(U){t=!1,c.onError?.(U)}}))},M=br(g,S);_e=()=>M.dispose();let z=new so(1024,512,{type:xo,depthBuffer:!1,generateMipmaps:!0,minFilter:oo,wrapS:ia});d(z);let fe={sunWay:{value:new Ie(0,1,0)},sunTone:{value:new Uo(1,1,1)},earthWay:{value:new Ie(0,1,0)},earthTone:{value:new Uo(.625,.625,.625)},lampTone:{value:new Uo(1,.6,.27)},skyUp:{value:new Ie},skyMid:{value:new Ie},skyDown:{value:new Ie},globes:{value:.5},filmGain:{value:1.5},filmOn:{value:0},beat:{value:0},film:{value:M.texture},globe:{value:z.texture},tiltSin:{value:0},tiltCos:{value:1}},Te=S?"eco":"high";c.onProgress?.(0);let O=d(A.shells());d(A.patterns),Object.assign(A.uniforms,fe,{probing:{value:0}});let re=g.compileAsync(O,s).catch(()=>{}),B=await tn(g,{tier:Te,kind:"fair",progress:n=>c.onProgress?.(n*.7)}),j=!1,L=()=>{j||(j=!0,B.dispose())};_e=()=>{M.dispose(),L()},ae();for(let n of["banks","bankWay","bankLamp","bankSun","bankSky","bankMore","bankScale","bankNoise"])fe[n]=B.optics[n];let N=d(await A.open(fe,S?2048:4096));await Promise.all([A.patterned,re]),ae(),c.onProgress?.(.85);let te=un(N.uniforms,fe.film,S);d(te.target),P.add(N.solid,N.glass,te.surface,te.shown,B.sky),N.glass.renderOrder=5,P.traverse(n=>{n.matrixAutoUpdate=!1});let K=new yo;d(K),B.walls=[{at:[0,He.y,He.z-.05],u:[He.half-.05,0,0],v:[0,He.high-.05,0]},{at:[0,-.6,Ao.z],u:[6.1,0,0],v:[0,0,9.9],round:!0}];let et=new ca,H=new lo(2,2),We="in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}",Ve=new Et(H,new qt({glslVersion:Ft,depthTest:!1,depthWrite:!1,uniforms:{probeA:B.optics.probeA,probeB:B.optics.probeB,probeMix:B.optics.probeMix},vertexShader:We,fragmentShader:"precision highp float;in vec2 uv;out vec4 o;uniform sampler2D probeA,probeB;uniform float probeMix;void main(){o=vec4(min(mix(textureLod(probeA,uv,.5),textureLod(probeB,uv,.5),probeMix).rgb,vec3(24.)),1.);}"})),l=new so(4,1,{type:Qo,depthBuffer:!1,minFilter:Co,magFilter:Co});d(l);let m=new Et(H,new qt({glslVersion:Ft,depthTest:!1,depthWrite:!1,uniforms:{globe:fe.globe},vertexShader:We,fragmentShader:`precision highp float;out vec4 o;uniform sampler2D globe;
void main(){int k=int(gl_FragCoord.x);vec3 s=vec3(0.);float w=0.;for(int i=0;i<16;i++)for(int j=0;j<16;j++){float y=1.-(float(i)+.5)/8.,u=smoothstep(0.,.55,y),q=smoothstep(0.,.35,-y),m=k==0?u:k==1?1.-u-q:q;s+=textureLod(globe,vec2((float(j)+.5)/16.,.5+.5*sign(y)*sqrt(abs(y))),5.).rgb*m;w+=m;}o=vec4(s/w,1.);}`}));for(let n of[Ve,m])n.frustumCulled=!1,d(n);let R=new Float32Array(16),y=[fe.skyUp,fe.skyMid,fe.skyDown].map(n=>n.value),k=!1,W=n=>y.forEach((U,Z)=>{let ve=new Ie(R[Z*4],R[Z*4+1],R[Z*4+2]),Fe=ve.x*.25+ve.y*.65+ve.z*.1;ve.lerp(new Ie(Fe,Fe,Fe),.25),[ve.x,ve.y,ve.z].every(Number.isFinite)&&U.lerp(ve,n)});function J(n=!1){let U=g.getRenderTarget();g.setRenderTarget(z),g.render(Ve,et),k||(g.setRenderTarget(l),g.render(m,et),n?(g.readRenderTargetPixels(l,0,0,4,1,R),W(1)):(k=!0,g.readRenderTargetPixelsAsync(l,0,0,4,1,R).then(()=>{k=!1,W(.5)},()=>{k=!1}))),g.setRenderTarget(U)}let Le={moment:"golden",sun:wa.golden.sun,azimuth:wa.golden.azimuth,speed:4},me=()=>B.set({sun:Le.sun,azimuth:Le.azimuth,cover:.5,cirrus:.6,wings:1,halo:1,mist:.2,rays:.6,wind:8.5,crisp:1,stir:f?0:1,banks:.7,speed:f?0:.012*Le.speed,flash:f?0:1}),de=!0,ge=-1,ie=0;function Y(n){let U=wa[n];U&&(Object.assign(Le,{moment:n,sun:U.sun,azimuth:U.azimuth}),me(),de=!0,ge=-1,x())}function ye(n){!dn.some(U=>U[0]===n)||n===B.kind||(B.grow(n),de=!0,x())}let ee=()=>{let n=s.position,U=Math.max(Math.abs(n.x)-ea.x,-3.4-n.z,n.z-ea.back,n.y-5.2,-n.y)/2.4;return 1-ao.smoothstep(U,0,1)};function $(n){let U=B.light,Z=U.gain,ve=.18+.82*B.clouds.shade,Fe=fe.sunTone.value,Pe=1-ao.smoothstep(Le.sun,-4,16);ie+=((Be&&D?1:0)-ie)*(de?1:1-Math.exp(-n*1.6));let Ne=1-.38*ie,ot=.235*Z*ve*Ne;Fe.setRGB((U.low[0]+U.high[0])*.5*ot,(U.low[1]+U.high[1])*.5*ot,(U.low[2]+U.high[2])*.5*ot),fe.sunWay.value.fromArray(U.lamp).normalize(),fe.sunWay.value.y<.02&&(fe.sunWay.value.y=.02,fe.sunWay.value.normalize());let Ct=(.3+.62*Pe)*(1-.45*ie);ge=ge<0?Ct:ge+(Ct-ge)*(1-Math.exp(-n*1.5)),fe.globes.value=ge;let Rt=ee();N.uniforms.expose.value=(1.12+.52*Rt+.12*Pe)*(1-.06*ie),fe.filmGain.value=1.05+1*Pe,fe.filmOn.value=M.film==="none"&&!Be?0:1,te.glow.value=1,g.toneMappingExposure=.853*(1-.2*ie),N.glance([...U.lamp.map(At=>At.toFixed(2)),Math.round(Math.log2(1e-4+y[1].y)*5),Math.round(ge*12),Math.round(ve*4)].join())}let se=null,V=!1,p=!1,X;async function le(n,U){if(X=U,V=n,se){n&&se.retry(),U&&se.seating(U),se.show(n),lt="",x();return}if(!n||p||u)return;p=!0;let Z;try{let{createGuests:ve}=await import("./house-guests.js?v=d94ff89fa260eb20");if(ae(),!V)return;Z=await ve(g,N.uniforms,M,x,{lite:S}),ae(),Z.onFailure(()=>{u||c.onGuestError?.()}),Z.settings.lively=!f,Z.show(!1),await g.compileAsync(Z.sample(),s,P).catch(()=>{}),ae(),P.add(Z.root),se=Z,X&&Z.seating(X),Z.show(V),lt="",x()}catch(ve){throw Z?.dispose(),Z&&da(Z.root),ve}finally{p=!1}}let ue=new pa,h={kind:"back",seat:cr,place:"bar",yaw:0,tilt:0,far:19,fov:58},Q=new Ie(0,1.5,7.3),be=new Ie,we=new io,b=new io,C=new Ie,ce=new Ie(1,0,0),_=new Ie(0,1,0),he=new Ie(0,1.1,1.4),ze=1.5,xe=1,Ge=58,ke=58,Re=new Ie,De=new io,Se=new Set,Ce={x:0,y:0},Ue={x:0,y:0},Xe=new Ie,vt=new Ie(He.x,He.y,He.z),Mt=()=>{h.yaw+=Ce.x,h.tilt+=Ce.y,Ce.x=Ce.y=Ue.x=Ue.y=0},je=(n,U)=>{Be&&(n||U)&&ue.look(),Ce.x+=n,Ce.y=Lo(h.tilt+Ce.y+U,-1.5,h.kind==="outside"?1.2:1.5)-h.tilt,f&&Mt(),x()},Oe=()=>Math.abs(Ce.x)+Math.abs(Ce.y)>1e-5||Math.abs(Ue.x)+Math.abs(Ue.y)>2e-4;function ct(n){if(!Oe()){Ce.x=Ce.y=Ue.x=Ue.y=0;return}let U=10.5,Z=Math.max(1,Math.ceil(n/.006)),ve=n/Z;for(let Fe=0;Fe<Z;Fe++)for(let Pe of["x","y"]){Ue[Pe]+=(Ce[Pe]*U*U-2*U*Ue[Pe])*ve;let $e=Ue[Pe]*ve;Ce[Pe]-=$e,Pe==="x"?h.yaw+=$e:h.tilt=Lo(h.tilt+$e,-1.5,1.5)}}let nt=(n,U)=>{C.copy(U).sub(n),h.yaw=Math.atan2(C.x,-C.z),h.tilt=Math.atan2(C.y,Math.hypot(C.x,C.z))};function Ye(){if(h.kind==="sit"){let n=Zt[h.seat];be.copy(n.eye).applyQuaternion(n.turn).add(n.at)}else h.kind==="place"?be.set(...Bo[h.place].eye):h.kind==="back"?be.set(0,3.98,8.95):h.kind==="walk"&&be.set(Q.x,ze+1.66,Q.z);we.setFromAxisAngle(_,-h.yaw).multiply(b.setFromAxisAngle(ce,h.tilt)),h.kind==="outside"&&(C.set(0,0,1).applyQuaternion(we),be.copy(he).addScaledVector(C,h.far))}function Vt(){let n=h.kind==="outside"||h.kind==="back"?new Ie(0,2.25,9.5):be.clone();if(h.kind==="sit"){let Z=Zt[h.seat];n.copy(Z.at).addScaledVector(C.set(0,0,-1).applyQuaternion(Z.turn),.9)}let U=1e9;Q.set(0,1.5,7.5);for(let Z=-5.4;Z<=5.4;Z+=.2)for(let ve=-8;ve<=11.8;ve+=.2)for(let Fe of[Jo(ve)]){let Pe=(Z-n.x)**2+(ve-n.z)**2;Pe<U&&vn(Z,ve,Fe)!==null&&(U=Pe,Q.set(Z,Fe,ve))}ze=Q.y}let Ze=()=>h.kind==="back"||h.kind==="sit";function kt(n,U=n==="place"?h.place:h.seat,Z=!1){if(u||n==="place"&&(typeof U!="string"||!Object.hasOwn(Bo,U))||n==="sit"&&(typeof U!="number"||!Zt[U]))return;Ce.x=Ce.y=Ue.x=Ue.y=0,Xe.set(0,0,0),n==="outside"&&it(),n==="walk"&&h.kind!=="walk"&&(Vt(),h.tilt=Lo(h.tilt,-.35,.3)),be.lengthSq()&&(Re.copy(s.position),De.copy(s.quaternion),Ge=s.fov,xe=Z||f?1:0);let ve=h.kind;if(h.kind=n,typeof U=="string"?h.place=U:h.seat=U,h.fov=58,n==="sit"?(Ye(),nt(be,vt),h.fov=62,M.film==="none"&&!Be&&(h.tilt*=.8,h.yaw*=.5)):n==="place"?(Ye(),nt(be,new Ie(...Bo[h.place].look)),h.fov=Bo[h.place].fov):n==="back"?(Ye(),nt(be,vt),h.tilt-=.03,h.fov=60):n==="outside"?(h.yaw=-2.35,h.tilt=-.2,h.far=27,h.fov=44):(h.fov=66,(ve==="outside"||ve==="back")&&(h.yaw=0)),Ye(),ue.reset(we),Ze()&&Be){let Fe=we.clone().invert();for(let Pe of[-He.half,He.half])for(let $e of[-He.high,He.high]){let Ne=C.set(He.x+Pe,He.y+$e,He.z).sub(be).applyQuaternion(Fe);if(Ne.z>=-.3)continue;let ot=Math.max(Math.abs(Ne.x)/1.45,Math.abs(Ne.y))/(-Ne.z*.96);h.fov=Math.max(h.fov,Math.min(108,ao.radToDeg(2*Math.atan(ot))))}}c.onView?.(n,h.seat),x()}function Gt(){if(it(),Be&&ue.centered&&Ze()){ue.focus(),x();return}kt(h.kind==="sit"?"sit":"back"),Be&&ue.focus()}let Pt=-1,uo=0,pt=0,St=0,I=!1,qe=!1,at=null,dt=0,tt=new Yt;function it(){I&&(I=!1,tt.set(0,0),delete e.dataset.free,document.pointerLockElement===e&&document.exitPointerLock())}function xt(n){let U=(Fe,Pe)=>Number(Se.has(Fe))-Number(Se.has(Pe)),Z=U("d","a"),ve=U("w","s");if(C.set(Z,0,-ve),(Z||ve)&&C.multiplyScalar((Se.has("shift")?3.6:1.7)/Math.hypot(Z,ve)),Xe.lerp(C,1-Math.exp(-n*(Z||ve?9:12))),!Z&&!ve&&Xe.length()<.02&&Xe.set(0,0,0),Xe.lengthSq()>0){C.copy(Xe).applyAxisAngle(_,-h.yaw).multiplyScalar(n);let Fe=Math.max(1,Math.ceil(n*Xe.length()/.03)),Pe=($e,Ne)=>{let ot=vn(Q.x+$e,Q.z+Ne,Q.y);return ot===null?!1:(Q.set(Q.x+$e,ot,Q.z+Ne),!0)};for(let $e=0;$e<Fe;$e++)if(!Pe(C.x/Fe,C.z/Fe)&&!Pe(C.x/Fe,0)&&!Pe(0,C.z/Fe)){let Ne=Math.hypot(C.x,C.z)/Fe,ot=Math.atan2(C.z,C.x);Pe(Ne*.7*Math.cos(ot+.8),Ne*.7*Math.sin(ot+.8))||Pe(Ne*.7*Math.cos(ot-.8),Ne*.7*Math.sin(ot-.8))}}ze+=(Q.y-ze)*(1-Math.exp(-n*11)),Math.abs(Q.y-ze)<5e-4&&(ze=Q.y)}let Be=null,st="",mt=!1,lt="",ht=new It,wt=new It,_t=new Qt,ft=new Ie;function bt(){let n=Zt.map(Z=>Z.turn.clone().invert()),U=0;for(let Z=0;Z<9;Z++)for(let ve=0;ve<6;ve++){ft.set(He.x+He.half*(Z/4-1),He.y+He.high*(ve/2.5-1),He.z).sub(s.position);let Fe=ft.length();if(ft.divideScalar(Fe),Zt.some((Pe,$e)=>{if(h.kind==="sit"&&$e===h.seat)return!1;let Ne=s.position.clone().sub(Pe.at).applyQuaternion(n[$e]),ot=ft.clone().applyQuaternion(n[$e]);for(let[Ct,Rt,At,bo]of Pe.kind==="hanging"?[[-.5,.1,.66,0]]:Pe.kind==="daybed"?[[.1,.72,.6,.6]]:Pe.kind==="stool"?[[.3,.98,.24,.1]]:Pe.kind==="sack"?se?.on&&se.taken($e)?[[-.19,.36,.4,.25],[.1,.62,.27,0]]:Pe.label.startsWith("stool")?[]:[[-.19,.36,.4,.25]]:[[.1,.72,.48,.2]]){let Jt=(bo-Ne.z)/ot.z;if(Jt<=0||Jt>Fe)continue;let Do=Ne.x+ot.x*Jt,Ia=Ne.y+ot.y*Jt;if(Math.abs(Do)<At&&Ia>Ct&&Ia<Rt)return!0}return!1}))U++;else if(ft.y){let Pe=(5.3-s.position.y)/ft.y,$e=s.position.x+ft.x*Pe,Ne=s.position.z+ft.z*Pe;Pe>0&&Pe<Fe&&Math.abs($e)<6.3&&Ne>-1.9&&Ne<14&&U++}}return U>2}function So(){if(!Be){lt="";return}let n=[...s.matrixWorld.elements,s.fov,e.clientWidth,e.clientHeight].join(),U=n!==lt;lt=n;let Z=e.clientWidth,ve=e.clientHeight,{half:Fe,high:Pe,x:$e,y:Ne,z:ot}=He;if(ht.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),U&&(mt=s.position.z<=ot+.05||[[-1,1],[1,1],[1,-1],[-1,-1]].some(([Jt,Do])=>(_t.set($e+Jt*Fe,Ne+Do*Pe,ot,1).applyMatrix4(ht),_t.w<.3||Math.abs(_t.x)>_t.w||Math.abs(_t.y)>_t.w))||h.kind==="place"||h.kind==="outside"||bt()),Be.hasAttribute("data-corner")!==mt&&Be.toggleAttribute("data-corner",mt),mt)return;let Ct=1920,Rt=1080;wt.set(2*Fe/Ct,0,0,$e-Fe,0,-2*Pe/Rt,0,Ne+Pe,0,0,0,ot,0,0,0,1),ht.multiply(wt),wt.set(Z/2,0,0,Z/2,0,-ve/2,0,ve/2,0,0,0,0,0,0,0,1);let At=wt.multiply(ht).elements;At[8]=At[9]=At[11]=At[14]=At[2]=At[6]=0,At[10]=1;let bo=`matrix3d(${At.map(Jt=>+Jt.toPrecision(9)).join(",")})`;(bo!==st||!Be.style.transform)&&(st=bo,Object.assign(Be.style,{position:"absolute",left:"0",top:"0",width:Ct+"px",height:Rt+"px",transformOrigin:"0 0",transform:bo}))}let Ho=S?15e5:83e5,to=1,po=16,ho=0,vo=0,Xo=6,Fo=0;function $o(n){if(Fo=n>=.0999?Fo+1:0,Fo&&Fo<25){ho=vo=0;return}no<50||xe<1||(po+=(n*1e3-po)*.03,vo=po<18.5?vo+n:0,ho=po>24?ho+n:0,ho>1&&to>.42?(to*=po>45?.72:.86,po=15,ho=vo=0,Xo=Math.min(600,Xo*2),Dt=0,to<.62&&B.clouds.tier==="high"&&B.tier("eco").then(()=>{j||(me(),de=!0)}).catch(()=>{})):to<1&&vo>Xo&&(to=Math.min(1,to/.88),vo=0,Dt=0))}let Ot=0,no=0,Dt=0,jt=0,qo=0,na=0,jo=null,Ko=0,Po="",Mo=0,E=new Yt;function pe(n){N.pick(n,te.target.height,1);for(let ve of N.sets)for(let Fe of ve.draws)Fe.first&&(Fe.first.visible=!1);let U=N.uniforms;U.probing.value=1,K.add(N.solid,te.picture,B.sky),se?.on&&(se.root.visible=!0,K.add(se.root));let Z=g.toneMapping;g.toneMapping=Oa,g.render(K,n),g.toneMapping=Z,P.add(N.solid,B.sky),se?.on&&P.add(se.root),U.probing.value=0}function Ae(n){if(G=0,!t||u||document.hidden||!e.clientWidth||!e.clientHeight)return;if(Ot&&n-Ot<(S||Be&&D&&Mo>30?30:11)&&xe>=1&&Be===jo&&Dt===e.clientWidth&&jt===e.clientHeight){x();return}let U=Ot?Math.min(.2,Math.max(0,(n-Ot)/1e3)):0,Z=Math.min(.05,U),ve=(Ne,ot)=>Number(Se.has(Ne))-Number(Se.has(ot));Ot=n;{let Ne=ve("arrowright","arrowleft"),ot=ve("arrowup","arrowdown");(Ne||ot)&&je(Ne*Z*1.5,ot*Z*1.2)}if(I&&!document.pointerLockElement&&tt.lengthSq()>0&&je(tt.x*Z*1.9,-tt.y*Z*1.3),ct(Z),h.kind==="walk"&&xt(Z),Ye(),xe<1){xe=Math.min(1,xe+U/1.5);let Ne=xe*xe*xe*(xe*(xe*6-15)+10);s.position.copy(Re).lerp(be,Ne),s.quaternion.copy(De).slerp(we,Ne),ke=Ge+(h.fov-Ge)*Ne}else s.position.copy(be),s.quaternion.copy(we),ke=h.fov;if(Be!==jo||Dt!==e.clientWidth||jt!==e.clientHeight){jo=Be;let Ne=Be?.closest?.(".watch");qo=Ne?.querySelector(".watchStrip")?.offsetHeight??0,na=Ne?.querySelector(".asi-dock")?.offsetHeight??0}(Dt!==e.clientWidth||jt!==e.clientHeight)&&(Dt=e.clientWidth,jt=e.clientHeight,g.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(Ho/(Dt*jt)))*to),g.setSize(Dt,jt,!1));let Fe=Math.max(jt*.5,jt-qo-na);s.aspect=Dt/Fe,s.fov=Math.min(108,ao.radToDeg(2*Math.atan(Math.tan(ao.degToRad(ke/2))*Math.max(1,1.45/s.aspect)))),s.setViewOffset(Dt,Fe,0,-qo,Dt,jt),xe>=1&&Ze()&&ue.apply(s,!!Be&&D,U,f,Be&&h.kind==="back"?Fe:0),s.updateMatrixWorld();let Pe=[...s.matrixWorld.elements,...s.projectionMatrix.elements].join();Mo=Pe===Po?Mo+1:0,Po=Pe,g.info.reset(),g.getDrawingBufferSize(E),B.clouds.calm=Be&&D?0:Be?.15:h.kind==="sit"||h.kind==="back"?.35:1,de&&B.draw(s,0,.05),B.draw(s,f?0:Z,U),(de||no%5===0)&&J(de),$(Z),M.update(U),N.shadows(g,fe.sunWay.value),N.mirrors(g,de),de=!1,se?.on&&(se.root.visible=!0,se.update(Math.min(.1,U),s,E.y,h.kind==="sit"&&xe>=1?h.seat:-1,!0)),te.time.value+=f?0:Z*1.15;let $e=te.seen(s);te.surface.visible=$e,$e&&(Mo<2||n-Ko>30)&&(Ko=n,te.reflect(g,s,pe)),So(),te.shown.visible=!Be||mt,N.pick(s,E.y),g.setRenderTarget(null),g.render(P,s),++no===1&&c.onFirst?.(),$o(U),x()}let Ee;function Me(n){if(n!==Be){if(Ee?.(),Ee=void 0,Be=n,st=lt="",mt=!1,n){let U=["position","left","top","width","height","transform-origin","transform"],Z=U.map(ve=>[ve,n.style.getPropertyValue(ve),n.style.getPropertyPriority(ve)]);Ee=()=>{for(let[ve,Fe,Pe]of Z)n.style.setProperty(ve,Fe,Pe);n.removeAttribute("data-corner")},kt(h.kind==="sit"?"sit":"back",h.seat,!0)}else ue.playback();M.show(n?"player":"none"),x()}}let Je=()=>2.25/Math.max(420,e.clientHeight),yt=0,Tt=!1,Ht=()=>{clearTimeout(yt),yt=0};e.onpointerdown=n=>{Pt!==-1||!n.isPrimary||n.button!==0||(Ht(),e.focus({preventScroll:!0}),document.pointerLockElement?it():(Pt=n.pointerId,e.setPointerCapture(Pt)),uo=n.clientX,pt=n.clientY,St=0)},e.onpointermove=n=>{if(I&&Pt===-1){if(document.pointerLockElement){let ve=Fe=>Lo(Fe,-160,160);je(ve(n.movementX)*Je(),-ve(n.movementY)*Je())}else{let ve=$e=>Lo($e,-90,90),Fe=e.getBoundingClientRect(),Pe=$e=>Math.sign($e)*Math.max(0,Math.abs($e)-.72)/.28;at!==null&&je(ve(n.clientX-at)*Je(),-ve(n.clientY-dt)*Je()),at=n.clientX,dt=n.clientY,tt.set(Pe((n.clientX-Fe.left)/e.clientWidth*2-1),Pe((n.clientY-Fe.top)/e.clientHeight*2-1)),x()}return}if(Pt!==n.pointerId)return;let U=n.clientX-uo,Z=n.clientY-pt;St+=Math.abs(U)+Math.abs(Z),!(St<3)&&(uo=n.clientX,pt=n.clientY,je(U*.0025,-Z*.0025))},e.onpointerleave=()=>tt.set(0,0),document.addEventListener("pointerlockchange",()=>{!document.pointerLockElement&&I&&qe&&it(),qe=document.pointerLockElement===e},{signal:v});function Wt(){I=!0,at=null,tt.set(0,0),e.dataset.free="";try{e.requestPointerLock()?.catch?.(()=>{})}catch{}}e.onlostpointercapture=n=>{if(Pt=-1,!(St>5)){if(I){it();return}n.pointerType==="touch"||h.kind==="outside"?Xt(n):yt=window.setTimeout(()=>Xt(n),320)}};function Xt(n){let U=e.getBoundingClientRect();C.set((n.clientX-U.left)/e.clientWidth*2-1,1-(n.clientY-U.top)/e.clientHeight*2,.5).unproject(s).sub(s.position).normalize();let Z=C.clone(),ve=new tr,Fe=new Ie,Pe=90,$e=-1,Ne=(Rt,At)=>new sa(new Ie(...Rt),new Ie(...At)),ot={chair:Ne([-.56,0,-.6],[.56,.8,.6]),hanging:Ne([-.72,-.58,-.52],[.72,.15,.52]),daybed:Ne([-.7,0,-.9],[.7,.8,.9]),sack:Ne([-.36,-.19,-.46],[.36,.34,.46]),stool:Ne([-.26,0,-.26],[.26,1,.26])},Ct=Ne([-.31,-.12,-.36],[.31,.66,.36]);Zt.forEach((Rt,At)=>{let bo=!!se?.on&&se.taken(At);if(h.kind==="sit"&&At===h.seat||Rt.at.distanceTo(s.position)>16||Rt.label.startsWith("stool")&&!bo)return;let Jt=Rt.turn.clone().invert();if(ve.origin.copy(s.position).sub(Rt.at).applyQuaternion(Jt),ve.direction.copy(Z).applyQuaternion(Jt),ve.intersectBox(bo?Ct:ot[Rt.kind],Fe)){let Do=Fe.distanceTo(ve.origin);Do<Pe&&(Pe=Do,$e=At)}}),$e>=0&&se?.on&&se.taken($e)?(se.poke($e),x()):$e>=0?kt("sit",$e):n.pointerType!=="touch"&&h.kind!=="outside"&&Wt()}function Bt(n){n>0&&(h.kind==="outside"?h.far=Lo(h.far*n,16,70):Be&&Ze()&&ue.zoom(n)||(h.fov=Lo(h.fov*n,14,108)),x())}e.addEventListener("wheel",n=>{n.ctrlKey||n.metaKey||(n.preventDefault(),Bt(hr(n.deltaY)))},{passive:!1,signal:v}),e.addEventListener("click",n=>{n.detail===1&&(Tt=St>5)},{signal:v}),e.ondblclick=n=>{if(Ht(),!(Tt||St>5||n.button!==0||n.altKey||n.ctrlKey||n.metaKey||n.shiftKey||e.closest?.(".asi-stage")?.querySelector(".asi-panel:not([hidden])"))){if(h.kind==="outside"&&!Be){kt(h.kind);return}$t(),c.onReturnToFlow?.()}};let Kt=(n,U)=>{U?(Se.add(n),x()):Se.delete(n)};function $t(){Ht(),Se.clear(),tt.set(0,0),it(),Pt=-1,Ot=0}e.addEventListener("keydown",n=>{if(n.ctrlKey||n.altKey||n.metaKey||!t||n.target!==e)return;let U=n.key.toLowerCase();if(U==="escape")it();else if(U==="g")n.repeat||c.onToggle?.();else if(U==="h")Gt();else if(["w","a","s","d","shift"].includes(U))U.length===1&&h.kind!=="walk"&&kt("walk"),Kt(U,!0);else if(!vr(n,(Z,ve)=>je(-Z,ve),Bt,Gt))return;n.preventDefault(),n.stopPropagation()},{signal:v}),e.addEventListener("keyup",n=>Kt(n.key.toLowerCase(),!1),{signal:v}),e.addEventListener("blur",$t,{signal:v}),window.addEventListener("blur",$t,{signal:v}),document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(G),G=0,$t()):x()},{signal:v});let zt=new ResizeObserver(x);return zt.observe(e),_e=()=>{zt.disconnect(),e.onpointermove=e.onpointerdown=e.onlostpointercapture=e.onpointerleave=e.ondblclick=null,$t(),Ee?.(),Be=null,se?.dispose(),te.dispose(),H.dispose(),M.dispose(),L()},M.show("none"),me(),kt("back",void 0,!0),await g.compileAsync(P,s).catch(()=>{}),ae(),c.onProgress?.(1),{film:M,view:h,sky:B,model:N,pool:te,light:fe,state:Le,go:kt,center:Gt,playback(){ue.playback(),x()},turnBy:je,press:Kt,zoom:Bt,moment:Y,weather:ye,invite:le,redraw:x,player:Me,get guests(){return se},start(){Ot=0,x()},stop:$t,calm(n){se&&(se.settings.lively=!n),me(),x()},get frames(){return no},get triangles(){return N.triangles}}}}export{Rs as createHouse,vn as ground,wa as moments,bn as setSource,dn as skies};
/*Cloud engine for ASITube, December 2026. Original code.

Ideas learned from, no code copied:
- Cloud Lab by Lovis Odin, MIT licence, https://github.com/lovisdotio/cloud-lab
  (clouds built from seeded ellipsoids, a cached light volume, several orders of scattering)
- Vitrine by Felix Yang, MIT licence, https://github.com/felixpy/vitrine
  (temporal rebuilding of a low resolution cloud picture, clipping of its history)
*/
