import{A as bo,Aa as En,B as Be,Ba as kr,Ca as Mr,D as ao,Da as Tr,E as xo,Ea as xa,Fa as zr,G as ir,H as Vt,J as pa,K as $o,L as Ro,M as da,N as Co,P as sr,Q as lr,R as cr,S as fr,T as Lt,U as jo,V as Da,W as ha,Y as mr,Z as ur,_ as pr,a as Qa,aa as uo,b as Oo,ba as dr,c as Za,ca as Ft,d as Fa,da as va,e as Pa,ea as Ko,f as Ja,fa as hr,g as er,ga as Ca,h as ua,ha as Ga,i as Xo,ia as vr,j as Do,ja as Ua,k as fo,ka as ra,l as tr,la as Pe,m as or,ma as na,n as oa,na as Dt,o as _o,oa as Go,p as qa,pa as ro,q as ar,qa as br,ra as xr,s as aa,sa as ba,ta as Yo,v as rr,w as nr,x as St,xa as yr,y as mo,ya as wr,z as oo,za as gr}from"./house-core.js?v=d31d03edab6152e1";var Ar=e=>Math.exp(Math.sign(e)*.08);function Er(e,c,a,o){if(e.ctrlKey||e.metaKey||e.altKey)return!1;switch(e.key){case"Home":o();break;case"ArrowLeft":c(.08,0);break;case"ArrowRight":c(-.08,0);break;case"ArrowUp":c(0,.06);break;case"ArrowDown":c(0,-.06);break;case"+":case"=":a(.93);break;case"-":a(1.07);break;default:return!1}return!0}var _n=["none","orbit","neon","aurora","fireworks","video","player"],Rn=`precision highp float;precision highp int;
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
}`;function _r(e,c){let a=c?960:1920,o=Math.round(a*9/16),r=new xo(a,o,{type:_o,depthBuffer:!1,generateMipmaps:!0,minFilter:fo,magFilter:Do});r.texture.anisotropy=8;let D=new Ft({glslVersion:St,depthTest:!1,depthWrite:!1,fragmentShader:Rn,vertexShader:"precision highp float;in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}",uniforms:{time:{value:0},which:{value:0},shown:{value:1},video:{value:null},fit:{value:new oo(1,1)},zones:{value:Array.from({length:8},()=>new Be)}}}),P=new Lt(new uo(2,2),D),k=new va;P.frustumCulled=!1;let q=new Float32Array(24),i=!1,ie=0,b="none",R=null,u=!0,t=0;return{texture:r.texture,width:a,get film(){return b},get moving(){return b==="video"?!!R&&!R.paused:b==="player"?i||ie>0:b!=="none"},show(m){b=m,i=!1,D.uniforms.which.value=_n.indexOf(m),u=!0},video(m){R=m,D.uniforms.video.value?.dispose();let A=new mr(m);A.colorSpace=aa,A.minFilter=A.magFilter=Do,A.generateMipmaps=!1,D.uniforms.video.value=A,this.show("video")},glow(m){for(let A=0;A<24;A++)q[A]=m[6+A];(b!=="player"||i)&&this.show("player"),ie=1.2},mirror(m){this.video(m),b="player",i=!0},bright(m){D.uniforms.shown.value!==m&&(D.uniforms.shown.value=m,u=!0)},update(m){if(!u&&!this.moving)return!1;if(t+=m,D.uniforms.time.value=t,ie>0){let A=D.uniforms.zones.value,I=1-Math.exp(-Math.max(m,.001)*9);ie-=m,A.forEach((we,ne)=>{we.x+=(q[ne*3]-we.x)*I,we.y+=(q[ne*3+1]-we.y)*I,we.z+=(q[ne*3+2]-we.z)*I})}if(R){let A=(R.videoWidth||16)/(R.videoHeight||9)/(a/o);D.uniforms.fit.value.set(Math.min(1,A),Math.min(1,1/A))}return e.setRenderTarget(r),e.render(P,k),u=!1,!0},warm(){let m=e.getRenderTarget();e.setRenderTarget(r);let A=e.compileAsync(P,k);return e.setRenderTarget(m),A},seek(m){t=m,u=!0},dispose(){r.dispose(),D.uniforms.video.value?.dispose(),D.dispose(),P.geometry.dispose()}}}var ya=class{progress=0;manual=null;exploring=!1;home=new bo;offset=new bo;point=new Be;inverse=new bo;facing=new bo;aim=new Vt;middle=new Be(Pe.x,Pe.y,Pe.z);up=new Be(0,1,0);reset(c){this.home.copy(c).invert(),this.progress=0,this.manual=null,this.exploring=!1}look(){this.exploring=!0,this.manual=null}zoom(c){return this.exploring?!1:(this.manual=mo.clamp((this.manual??this.progress)-Math.log(c)*1.65,0,1.05),!0)}get centered(){return!this.exploring}focus(){this.manual=1}playback(){this.manual=null}apply(c,a,o,r,D=0){let P=Math.tan(c.fov*Math.PI/360),k=Math.max(Pe.half/c.aspect,Pe.high)/(.93*P),q=this.manual??(a&&!this.exploring?1:0);if(D&&!a&&!this.exploring&&this.manual===null){let m=c.position.z-Pe.z,A=Pe.high*D/(224*P);if(m>A&&m>k){let I=Math.min(1,(m-A)/(m-k));q=.5-Math.sin(Math.asin(1-2*I)/3)}}let i=this.manual!==null?.36:a&&!this.exploring?.85:.58,ie=o/i,b=this.progress=r?q:mo.clamp(q,this.progress-ie,this.progress+ie);if(!b)return q!==b;let R=Math.min(1,b),u=R*R*(3-2*R),t=c.position;if(t.x*=1-u,t.y=Pe.y+(t.y-Pe.y)*(1-u)**3,t.z+=(Pe.z+k/Math.max(1,b)-t.z)*u,this.offset.multiplyQuaternions(this.home,c.quaternion),this.aim.lookAt(t,this.middle,this.up),this.facing.setFromRotationMatrix(this.aim).multiply(this.offset),c.quaternion.slerp(this.facing,1-(1-u)**5),!this.exploring&&u<1){this.inverse.copy(c.quaternion).invert();let m=Math.tan(c.fov*Math.PI/360)*.985,A=0;for(let I of[-Pe.half,Pe.half])for(let we of[-Pe.high,Pe.high]){let ne=this.point.set(I,we,0).add(this.middle).sub(t).applyQuaternion(this.inverse);A=Math.max(A,ne.z+Math.max(Math.abs(ne.x)/c.aspect,Math.abs(ne.y))/m)}c.translateZ(A)}return b!==q}};var Ia=new Map,Na=(e,c)=>(Ia.set(e,c),e),Wa=[];function Rr(e,c,a){let o=new jo(null,c,a);return Wa.push({name:e,texture:o}),o}var Ba="",Lr=e=>{Ba=e};typeof self<"u"&&!("document"in self)&&self.addEventListener("message",e=>{let c=Ia.get(e.data);if(!c)throw Error("No pattern "+e.data);let a=c();self.postMessage([e.data,a],{transfer:[a.buffer]})});async function Sr(){let e=Wa;Wa=[];let c=(a,o)=>{for(let r of e)r.name===a&&!r.texture.image.data&&(r.texture.image.data=o,r.texture.needsUpdate=!0)};if(typeof Worker<"u"&&Ba)try{let a=new Worker(Ba,{type:"module"});try{await new Promise((o,r)=>{let D=e.length;a.onmessage=P=>{c(...P.data),--D||o()},a.onerror=P=>{P.preventDefault(),r(Error("No second thread"))};for(let P of e)a.postMessage(P.name)})}finally{a.terminate()}}catch{}for(let a of e)a.texture.image.data||(await new Promise(o=>setTimeout(o)),c(a.name,Ia.get(a.name)()))}function wa(e){let c=new Set;function a(o){if(!(!o||typeof o!="object"||ArrayBuffer.isView(o)||c.has(o))){if(c.add(o),o.isTexture){o.image?.close?.(),o.dispose();return}if(o.isRenderTarget||o.isBufferGeometry){o.dispose();return}if(o.isMaterial){a(o.uniforms),a(o.map),o.dispose();return}if(o.isObject3D){a(o.geometry),a(o.material),a(o.children),o.sky&&a(o.sky),o.steady&&a(o.steady);return}if(o instanceof Map||o instanceof Set){for(let r of o.values())a(r);return}if(!(o instanceof ArrayBuffer||o instanceof EventTarget||o.isWebGLRenderer))for(let r of Object.values(o))a(r)}}a(e)}var Ln=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler3D;precision highp sampler2DShadow;
`,tt="void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}";function Fr(e){let c={},a=[],o=new Set,r=new Set,D=new Set,P=new Set,k=e.getExtension("KHR_parallel_shader_compile"),q=e.createVertexArray(),i=()=>k?a.filter(n=>e.getProgramParameter(n.id,k.COMPLETION_STATUS_KHR)).length/a.length:1;function ie(n,S,w=""){let d=globalThis.coldStart;d&&(S=S.replace("void main(){",`void main(){if(gl_FragCoord.x<-${d}.)discard;`));let T=e.createProgram();for(let[O,ee]of[[e.VERTEX_SHADER,n],[e.FRAGMENT_SHADER,S]]){let W=e.createShader(O);e.shaderSource(W,Ln+""+ee),e.compileShader(W),e.attachShader(T,W)}e.linkProgram(T);let z;function fe(){if(z)return;let O=performance.now();if(!e.getProgramParameter(T,e.LINK_STATUS)){let W=(e.getAttachedShaders(T)||[]).map(Y=>e.getShaderInfoLog(Y)).join(" ")+e.getProgramInfoLog(T);throw Error("Cloud shader "+W)}for(let W of e.getAttachedShaders(T)||[])e.detachShader(T,W),e.deleteShader(W);z=[],e.useProgram(T),w&&(c[w]=Math.round(performance.now()-O));let ee=0;for(let W=0;W<e.getProgramParameter(T,e.ACTIVE_UNIFORMS);W++){let{name:Y,type:G,size:C}=e.getActiveUniform(T,W),te=e.getUniformLocation(T,Y),j=[e.SAMPLER_2D,e.SAMPLER_3D,e.SAMPLER_2D_ARRAY,e.SAMPLER_2D_SHADOW].includes(G);j&&e.uniform1i(te,ee),z.push({key:Y.replace("[0]",""),type:G,at:te,size:C,unit:j?ee++:-1})}}let Le={id:T,ready:fe,use(O={}){fe(),e.useProgram(T);for(let ee of z){let W=O[ee.key];if(W!==void 0){if(ee.unit>=0){e.activeTexture(e.TEXTURE0+ee.unit),e.bindTexture(W.kind,W.id);continue}switch(ee.type){case e.FLOAT:typeof W=="number"?e.uniform1f(ee.at,W):e.uniform1fv(ee.at,W);break;case e.INT:case e.BOOL:e.uniform1i(ee.at,+W);break;case e.FLOAT_VEC2:W.length?e.uniform2fv(ee.at,W):e.uniform2f(ee.at,W.x,W.y);break;case e.FLOAT_VEC3:W.length&&typeof W!="function"&&typeof W.length=="number"?e.uniform3fv(ee.at,W):e.uniform3f(ee.at,W.x,W.y,W.z);break;case e.FLOAT_VEC4:e.uniform4fv(ee.at,W);break;case e.UNSIGNED_INT_VEC4:e.uniform4uiv(ee.at,W);break;case e.FLOAT_MAT3:e.uniformMatrix3fv(ee.at,!1,W);break;case e.FLOAT_MAT4:e.uniformMatrix4fv(ee.at,!1,W.elements??W);break;default:throw Error("Uniform "+ee.key)}}}}};return a.push(Le),Le}let b=e.getExtension("EXT_texture_filter_anisotropic");function R(n,S,w,E,d=0,T={}){let z=e.createTexture();o.add(z),e.activeTexture(e.TEXTURE0),e.bindTexture(n,z);let fe=T.mips?Math.floor(Math.log2(Math.max(w,E)))+1:1;d?e.texStorage3D(n,fe,S,w,E,d):e.texStorage2D(n,fe,S,w,E);let Le=T.filter??e.LINEAR,O=T.wrap??e.CLAMP_TO_EDGE;e.texParameteri(n,e.TEXTURE_MAG_FILTER,Le),e.texParameteri(n,e.TEXTURE_MIN_FILTER,T.mips?e.LINEAR_MIPMAP_LINEAR:Le);for(let ee of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T,e.TEXTURE_WRAP_R])(ee!==e.TEXTURE_WRAP_R||n===e.TEXTURE_3D)&&e.texParameteri(n,ee,O);return T.aniso&&b&&e.texParameterf(n,b.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.aniso,e.getParameter(b.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),{id:z,kind:n}}function u(n,S){let w=e.createFramebuffer();if(r.add(w),e.bindFramebuffer(e.FRAMEBUFFER,w),n.forEach(([E,d,T],z)=>{E.kind===e.TEXTURE_2D?e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+z,E.kind,E.id,T||0):e.framebufferTextureLayer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+z,E.id,T||0,d||0)}),S&&e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,S.id,0),e.drawBuffers(n.length?n.map((E,d)=>e.COLOR_ATTACHMENT0+d):[e.NONE]),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Cloud target unavailable");return w}function t(n,S,w,E){let d=e.createRenderbuffer();return P.add(d),e.bindRenderbuffer(e.RENDERBUFFER,d),e.renderbufferStorageMultisample(e.RENDERBUFFER,n,S,w,E),d}function m(n,S,w,E,d,T=0,z=0){e.bindFramebuffer(e.FRAMEBUFFER,S),e.viewport(T,z,w,E),e.bindVertexArray(q),n.use(d),e.drawArrays(e.TRIANGLES,0,3)}function A(n){e.activeTexture(e.TEXTURE0),e.bindTexture(n.kind,n.id),e.generateMipmap(n.kind)}function I(...n){for(let S of n)S&&(e.deleteTexture(S.id),o.delete(S.id))}function we(...n){for(let S of n)S&&(e.deleteFramebuffer(S),r.delete(S))}function ne(...n){for(let S of n)S&&(e.deleteRenderbuffer(S),P.delete(S))}function se(n,S){let w=e.createBuffer();return D.add(w),e.bindBuffer(n,w),e.bufferData(n,S,e.STATIC_DRAW),w}function h(n){e.deleteBuffer(n),D.delete(n)}return{gl:e,compiled:i,waits:c,scrap:h,program:ie,texture:R,frame:u,store:t,pass:m,mips:A,free:I,drop:we,shed:ne,buffer:se,empty:q,textures:o,dispose(){for(let n of a)e.deleteProgram(n.id);for(let n of o)e.deleteTexture(n);for(let n of r)e.deleteFramebuffer(n);for(let n of D)e.deleteBuffer(n);for(let n of P)e.deleteRenderbuffer(n);e.deleteVertexArray(q)}}}var Qo=128,Pr=`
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
`,Sn=Pr+`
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
}`,Fn=Pr+`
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
}`;function qr(e){let{gl:c}=e,a=e.texture(c.TEXTURE_3D,c.RGBA16F,Qo,Qo,Qo,{wrap:c.REPEAT,mips:!0}),o=e.program(tt,Sn,"block"),r=e.texture(c.TEXTURE_2D,c.RGBA8,1024,1024,0,{wrap:c.REPEAT,mips:!0,aniso:8}),D=e.program(tt,Fn,"fibres"),P=[[1,0,1,0],[1.126,-.203,1.176,-.2425],[.795,.121,.817,.107],[1.37,.405,1.2105,.43],[1.336,.411,1.204,.4315],[1.512,.095,1.34,.165],[.943,.034,.972,.021]];function k(q=0){for(let ie=0;ie<Qo;ie++){let b=e.frame([[a,ie]]);e.pass(o,b,Qo,Qo,{slice:ie,recipe:q,fit:P[q]}),e.drop(b)}e.mips(a);let i=e.frame([[r]]);e.pass(D,i,1024,1024,{raw:a}),e.drop(i),e.mips(r)}return{raw:a,ice:r,bake:k}}var ia={z:16,half:1.15,floor:2.75},So=10,Et={valley:{title:"Cloud valleys",sheet:0,deck:{level:1.1,relief:1,thick:.55,open:.52,roll:.45,cells:0,firm:.5,silk:.16,body:1}},towers:{title:"Towers",sheet:.35,deck:{level:.95,relief:.62,thick:.42,open:.58,roll:.35,cells:.25,firm:.36,silk:.26,body:.85}},fair:{title:"Fair weather",scatter:{alone:!0,chance:.36,apart:2.5},wings:.45,sheet:0,deck:{level:.6,relief:.2,thick:.2,open:2,roll:0,cells:0,firm:.5,silk:0,body:1}},angels:{title:"Angel wings",scatter:{alone:!0,chance:.24,apart:2.6,big:.42},wings:1.25,sheet:0,deck:{level:.6,relief:.2,thick:.2,open:2,roll:0,cells:0,firm:.5,silk:0,body:1}},layers:{title:"Layered sky",sheet:0,roof:.25,deck:{level:1.25,relief:.18,thick:.28,open:.5,roll:.3,cells:1,firm:.24,silk:.4,body:.5},upper:{level:6.9,thick:.26,relief:.06,open:.66,roll:.15,firm:.42,silk:.25,body:.62}},fleece:{title:"Soft pancakes",sheet:.25,deck:{level:2.15,relief:.26,thick:.3,open:.52,roll:.5,cells:1,firm:.18,silk:.62,body:.46}},carpet:{title:"Cloud carpet",sheet:.2,deck:{level:2.05,relief:.46,thick:.75,open:-1,roll:1,cells:0,firm:.36,silk:.24,body:1}},between:{title:"Between two layers",fall:1,sheet:0,roof:.32,deck:{level:1.75,relief:.55,thick:.55,open:.36,roll:.6,cells:0,firm:.36,silk:.26,body:1},upper:{level:6.75,thick:.42,relief:.2,open:.4,roll:.55,firm:.4,silk:.35,body:.85}},streets:{title:"Cloud streets",scatter:{alone:!0,chance:.66,apart:3.6,along:1.7,rows:1,big:.5},wings:.35,sheet:.15,deck:{level:.6,relief:.2,thick:.2,open:2,roll:0,cells:0,firm:.5,silk:0,body:1}},honeycomb:{title:"Honeycomb",sheet:0,deck:{level:1.6,relief:.34,thick:.36,open:.44,roll:0,cells:0,firm:.42,silk:.14,body:.95,comb:1}},lenses:{title:"Lens clouds",sheet:0,even:1,deck:{level:1.3,relief:.34,thick:.4,open:.44,roll:1,cells:0,firm:.18,silk:.6,body:.8}},veil:{title:"Veiled sun",sheet:0,roof:.2,halo:1,deck:{level:1.1,relief:.22,thick:.26,open:.72,roll:.2,cells:.8,firm:.3,silk:.3,body:.6},upper:{level:7.1,thick:.24,relief:.04,open:-.25,roll:.5,firm:.05,silk:1.2,body:.03}},waves:{title:"Rolling ceiling",fall:1,sheet:0,roof:.75,deck:{level:1.25,relief:.26,thick:.5,open:.1,roll:.7,cells:0,firm:.22,silk:.5,body:.9},upper:{level:7,thick:.45,relief:.7,open:-.12,roll:.6,firm:.12,silk:1.2,body:1}},horizon:{title:"Storm on the horizon",sheet:.3,deck:{level:1.2,relief:.22,thick:.3,open:.62,roll:.4,cells:.7,firm:.28,silk:.35,body:.7}},storm:{title:"Thunderstorm",sheet:0,deck:{level:1.15,relief:.85,thick:.6,open:-.9,roll:.3,cells:0,firm:.38,silk:.16,body:1}}};function Dr(e,c=7,a){let o=0,r=new Float32Array(So*8192),D=c*2654435761+97>>>0,P=8,k=0,q=[],i=()=>(D=Math.imul(D,1664525)+1013904223>>>0)/4294967296,ie=(s,f,F)=>{let x=Math.max(0,Math.min(1,(F-s)/(f-s)));return x*x*(3-2*x)},b=(s,f,F)=>s+(f-s)*F,R=s=>Math.max(0,Math.min(1,s)),u=s=>(i()*2-1)*s,t=(s,f)=>s+(f-s)*i(),m=1,A=0,I=1,we=!1;function ne(s,f,F,x,g,B,J){if(Et[e].scatter?.alone){P=1,k=3;return}if(!(x<.02||f+g<B||Math.abs(F-ia.z)-x<ia.half&&f+g>ia.floor&&f-g<ia.floor+3.4)){if((o+1)*So>r.length){let pe=new Float32Array(r.length*2);pe.set(r),r=pe}r.set([s,f,F,x,g,B,J,R(m),R(A),R(I)],o++*So),!we&&(P=Math.min(P,Math.max(B,f-g)),k=Math.max(k,f+g))}}function se(s,f,F,x,g){we=!0,ne(s,f,F,x,g,-9,-.35),we=!1}let h=u(.6),n=Math.cos(h),S=Math.sin(h);function w(s,f,F,x,g,B,J,Se){if(x<.1||m<.22)return;let pe=Math.round((Se?4.5:8)*b(.3,1,m)*t(.7,1.25));for(let ge=0;ge<pe;ge++){let xe=i()*6.2832,oe=Math.min(1,t(-.35,1.05)),N=Math.sqrt(1-oe*oe),ve=Math.cos(xe)*N+B*.7,ae=Math.sin(xe)*N+J*.7,X=Math.hypot(ve,oe,ae)||1,ze=x*(.2+.42*Math.pow(i(),1.7)),Ke=x*t(.72,.98);if(ze<.058)continue;let U=s+ve/X*Ke,de=f+oe/X*Ke,_=F+ae/X*Ke;ne(U,de,_,ze,ze*t(.82,1.05),g,Math.min(.12,ze*.7)),w(U,de,_,ze,g,ve/X,ae/X,Se+1)}}let E=(s,f,F,x,g,B,J,Se=0)=>{ne(s,f,F,x,x*t(.82,1.06),g,.5),w(s,f,F,x,g,B,J,0)};function d(s,f,F,x,g,B,J){ne(s,f,F,x*.7,x*t(.6,.78),g,.5);let Se=i()*6.2832,pe=3+Math.floor(i()*3);for(let ge=0;ge<pe;ge++){let xe=Se+ge*2.4+u(.5),oe=ge?t(-.35,.85):t(.45,.95),N=Math.sqrt(1-oe*oe),ve=Math.cos(xe)*N+B*.6,ae=Math.sin(xe)*N+J*.6,X=Math.hypot(ve,oe,ae)||1,ze=x*(ge?t(.3,.58):t(.56,.74)),Ke=x*t(.5,.8),U=s+ve/X*Ke,de=f+oe/X*Ke,_=F+ae/X*Ke;ne(U,de,_,ze,ze*t(.8,1.1),g,.5),w(U,de,_,ze,g,ve/X,ae/X,0)}}function T(s,f,F,x,g,B,J,Se,pe=0){x=Math.max(x,(g-pe)/5);let ge=u(.8)*x*Math.min(1.3,g/3),xe=i()*6.2832,oe=t(.55,1.05),N=pe+x*.45,ve=s,ae=f,X=F+N,ze=x,Ke=0;for(;Ke<16&&N<g-x*.45;Ke++){let U=R(N/g);ze=x*b(1.08,oe,U)*(.52+.86*Math.pow(i(),.9)),U>.6&&(ze=Math.max(ze,x*t(.62,.95))),N+ze>g&&(ze=Math.max(x*.52,g-N));let de=xe+Ke*2.1+u(.7),_=x*t(.12,.62),M=ge*U*U*U;ve=s+B*N+n*M+Math.cos(de)*_,ae=f+J*N+S*M+Math.sin(de)*_,X=F+N,m=Se*b(.55,1.1,ie(.15,.8,U))*t(.8,1.1),I=b(.7,1,ie(.1,.5,Se)),d(ve,X,ae,ze,F,Math.cos(de)*.7,Math.sin(de)*.7);let le=ze*t(.72,1.22),me=m,y=N+le*.55;if(m=Se*.38,I*=.85,ne(b(ve,s+B*y+n*M,.6),F+y,b(ae,f+J*y+S*M,.6),ze*t(.52,.72),ze*t(.5,.7),F,.5),m=me,U>.08&&U<.72&&i()<.85){let ce=de+3.1416+u(1.1),p=ze*t(.4,.95),V=ze*t(.85,1.2);se(s+B*y+n*M+Math.cos(ce)*V,F+y+u(ze*.2),f+J*y+S*M+Math.sin(ce)*V,p,p*t(.45,.8))}N+=le}return[ve,X,ae,ze]}function z(s,f,F,x,g,B){for(let J=0;J<B;J++){let Se=i()*6.2832,pe=x*t(.85,1.5),ge=t(.11,.25)*Math.min(1,.5+x*.5),xe=F+t(0,.55)*Math.min(1.4,g);m=t(0,.3),I=t(.08,.42),A=0;let oe=s+Math.cos(Se)*pe,N=f+Math.sin(Se)*pe;for(let ve=0,ae=3+Math.floor(i()*3);ve<ae;ve++)ne(oe+u(ge*2.2),xe+u(ge*.7),N+u(ge*1.4),ge*t(.8,1.9),ge*t(.45,.8),F-.05,.14)}}function fe(s,f,F,x,g,B,J){let Se=Math.cos(B),pe=Math.sin(B);for(let ge=0,xe=Math.round(7+x*7);ge<xe;ge++){let oe=Math.sqrt(i())*1.02,N=i()*6.2832,ve=Math.cos(N)*oe*x,ae=Math.sin(N)*oe*x*g,X=x*t(.2,.42)*(1.15-.45*oe);m=J*b(.6,.05,ie(.35,1,oe)),I=b(1,.16,ie(.5,1.02,oe)),ne(s+Se*ve-pe*ae,F+X*.1+u(.03),f+pe*ve+Se*ae,X,X*t(.4,.62)*(1.1-.4*oe),F+u(.05)+.06*oe,.5)}}function Le(s,f,F,x){let g=m,B=I;m=.1,A=1;for(let J=0,Se=1+(i()<.4?1:0);J<Se;J++){I=.17;let pe=x*(1.25-.35*J),ge=f+x*.1+J*.13;ne(s,ge,F,pe*.62,Math.max(.07,pe*.12),f-9,.4);for(let xe=0;xe<16;xe++){let oe=xe*.3927+u(.1),N=pe*t(.55,.92);I=.12,ne(s+Math.cos(oe)*N,ge-N*N/pe*.62,F+Math.sin(oe)*N,pe*.3,Math.max(.065,pe*.09),f-9,.4)}}m=g,A=0,I=B}function O(s,f,F,x,g,B,J=.16){let Se=i()*6.2832,pe=t(.5,1),ge=Math.cos(Se),xe=Math.sin(Se);A=0;let oe=(U,de)=>{let _=Math.cos(de)*U*g,M=Math.sin(de)*U*g*pe;return[f+ge*_-xe*M,F+xe*_+ge*M]},N=n*J,ve=S*J,ae;if(s==="heap")return ee(f,F,x,g,B,J);if(s==="wreck"){for(let U=0,de=Math.round(8+g*9);U<de;U++){let[_,M]=oe(Math.sqrt(i())*1.15,i()*6.2832),le=g*t(.14,.34),me=x+Math.pow(i(),1.5)*B,y=me-x;m=t(0,.22),I=t(.14,.55),ne(_+N*y*2,me,M+ve*y*2,le*t(1,1.6),le*t(.5,.9),x-.05,.5),i()<.5&&ne(_+N*y*2+u(le),me+u(le*.5),M+ve*y*2+u(le),le*.7,le*.5,x-.05,.2)}return}let X=s==="puff"?t(.35,.95):t(s==="mound"?.55:.8,1);fe(f,F,x,g*(s==="chimney"?1.25:s==="bank"?.8:s==="puff"?.72:.9),pe,Se,X);let ze=(U,de)=>{for(let _=0;_<U;_++){let[M,le]=oe(t(.45,1.15),i()*6.2832);T(M,le,x,g*t(.14,.3),de*t(.35,1.1),N+u(.2),ve+u(.2),X*t(.3,1))}},Ke=(U,de)=>{let _=i()*6.2832,M=de*t(.18,.45),le=g*t(.15,.26),me=t(.22,.62);T(U[0]*0+f+N*M-Math.cos(_)*me*M*.55,F+ve*M-Math.sin(_)*me*M*.55,x,le,M+de*t(.22,.5),N+Math.cos(_)*me,ve+Math.sin(_)*me,X*t(.55,1.05),M)};if(s==="puff"){for(let U=0,de=2+Math.floor(g*5);U<de;U++){let[_,M]=oe(i()*.62,i()*6.2832),le=g*t(.24,.52);m=X*t(.6,1.1),I=t(.6,1),d(_,x+le*.4+i()*i()*Math.max(0,B-le*1.5),M,le,x,(_-f)/g,(M-F)/g)}if(i()<.5){let[U,de]=oe(t(.4,.9),i()*6.2832);se(U,x+B*t(.3,.8),de,g*t(.2,.4),g*t(.15,.3))}}else if(s==="mound"){let U=oe(i()*.35,i()*6.2832);for(let de=0,_=Math.round(3+g*2.4);de<_;de++){let[M,le]=de?oe(Math.pow(i(),.7)*.85,i()*6.2832):U,me=Math.hypot(M-f,le-F)/g;T(M,le,x,g*t(.2,.42)*(1.1-.35*me),B*(de?b(1,.35,me)*t(.45,1):1),N+(M-f)/g*.15,ve+(le-F)/g*.15,X*t(.5,1.05))}}else if(s==="chimney")ae=T(f,F,x,g*t(.44,.62),Math.min(B,g*3.4),N*1.4,ve*1.4,X),ze(3+Math.floor(i()*3),B*.38),i()<.6&&Ke(ae,B*.8);else if(s==="bank"){for(let U=0,de=3+Math.round(g*1.4);U<de;U++){let _=(U+.5)/de*2-1+u(.12),M=f+ge*_*g*1.25,le=F+xe*_*g*1.25,me=B*(U===Math.floor(de*.4)?1:t(.28,.92)),y=T(M+u(g*.15),le+u(g*.15),x,g*t(.2,.36),me,N,ve,i()<.75?t(.8,1.05):t(.2,.5));(!ae||y[1]>ae[1])&&(ae=y)}ze(3+Math.round(g*1.5),B*.4)}else{let[U,de]=oe(i()*.25,i()*6.2832),_=.4;s==="tower"&&(B=Math.min(B,g*2.7)),ae=T(U,de,x,g*t(_,_+.14),B,N,ve,X);let M=s==="storm"?7:1+Math.floor(i()*1.8+g*.3);for(let ce=0;ce<M;ce++){let p=i()<.6,[V,K]=oe(p?t(.25,.5):t(.5,.85),i()*6.2832);T(V,K,x,g*t(.24,.42),B*(s==="storm"?t(.62,.98):p?t(.62,.95):t(.3,.65)),N+(V-f)/g*(s==="storm"?-.02:.1),ve+(K-F)/g*(s==="storm"?-.02:.1),i()<.7?t(.75,1.05):t(.2,.5))}let le=i()*6.2832,me=g*t(.3,.46),y=B*t(.62,.86);for(let ce=1;ce<=3+Math.floor(g)&&y>g*.25;ce++){let p=le+u(.45),V=me*ce*t(.85,1.15);T(U+Math.cos(p)*V,de+Math.sin(p)*V,x,g*t(.24,.44)*(1-.06*ce),y,N+Math.cos(p)*.08,ve+Math.sin(p)*.08,X*b(1.05,.45,ce/5)*t(.75,1.1)),y*=t(.52,.88)}for(let ce=0,p=Math.floor(i()*2.6);ce<p;ce++)Ke(ae,B*t(.6,.95));ze(Math.round(3+g*2),B*.36);for(let ce=0,p=2+Math.round(g*.8);ce<p;ce++){let[V,K]=oe(t(.75,1.1),i()*6.2832),v=B*t(.25,.85),Q=g*t(.16,.34);se(V+N*v,x+v,K+ve*v,Q*1.2,Q*t(.6,1.1))}}if(ae&&B>1.4&&i()<.45){let U=ae[3]*t(.35,.7),de=ae[1]+ae[3]*t(-.4,.7),_=ae[3]*t(1.3,2.2);for(let M=0;M<9;M++)m=t(.05,.35),I=t(.2,.6),ne(ae[0]+n*_+u(U*1.5),de+u(U*.7),ae[2]+S*_+u(U*1.2),U*t(.35,.8),U*t(.25,.55),-9,.3)}if(B>1.5&&i()<.14){let U=x+B*t(.35,.6),de=U-x;m=.12,A=.55,I=.35;let _=i()*6.2832;for(let M=0;M<9;M++){let le=g*t(.3,1.1),me=t(.25,.5)*Math.min(1.2,g),y=u(.9)+_;I=b(.3,.07,le/g-.3),ne(f+N*de+Math.cos(y)*le,U+u(.12),F+ve*de+Math.sin(y)*le,me*1.6,Math.max(.09,me*.2),U-.14,.4)}A=0}ae&&s!=="storm"&&B>2.2&&i()<.18&&Le(ae[0],ae[1]+ae[3]*.7,ae[2],ae[3]*1.1),z(f,F,x,g,B,Math.round(s==="puff"?1+g*3:3+g*4))}function ee(s,f,F,x,g,B,J=.25){let Se=i()*6.2832,pe=t(.62,1),ge=Math.cos(Se),xe=Math.sin(Se),oe=t(.28,.85),N=t(.88,1.08);A=0;let ve=(le,me)=>{let y=Math.cos(me)*le*x,ce=Math.sin(me)*le*x*pe;return[s+ge*y-xe*ce,f+xe*y+ge*ce]};fe(s,f,F,x*.98,pe,Se,N);let ae=i()*6.2832,[X,ze]=ve(J*i(),ae),Ke=Math.round(6+x*5+g*1.5),U=i()<.6,[de,_]=ve(t(.45,.75),ae+3.1416+u(.9)),M=t(.62,.92);for(let le=0;le<Ke;le++){let me=le?Math.pow((le+.3)/Ke,.62)*.9:0,[y,ce]=le?ve(me,ae+le*2.39996+u(.5)):[X,ze],p=Math.min(1,Math.hypot(y-X,ce-ze)/(x*(1+J))),V=U?Math.min(1,Math.hypot(y-de,ce-_)/(x*.75)):1,K=Math.max(Math.pow(1-p*p,oe+(U?.45:0)),M*Math.pow(1-V*V,oe)),v=le?Math.max(x*.22,g*K*(i()<.22?t(.3,.6):t(.62,1))):g,Q=Math.min(v*.62,Math.max(x*b(.46,.2,p)*t(.8,1.2),v/5.2)),ke=i()*6.2832,Te=Q*.5;for(let Ae=0;Ae<14;Ae++){let We=Math.min(1,Te/v),Oe=Te+Q*.95>=v,Qe=Q*b(1.06,.8,We)*(Oe?t(.86,1.02):t(.82,1.12)),Ce=Q*t(.05,.3),ot=Oe?Math.max(Qe*.5,v-Qe):Te,re=y+B*n*ot+(y-X)*.1*We+Math.cos(ke+Ae*2.2)*Ce,Ee=ce+B*S*ot+(ce-ze)*.1*We+Math.sin(ke+Ae*2.2)*Ce;m=N*b(.45,1.12,ie(.1,.7,ot/g))*t(.85,1.1),I=b(.75,1,ie(0,.3,We));let Ne=Math.hypot(y-X,ce-ze)||1;if(d(re,F+ot,Ee,Qe,F,(y-X)/Ne*.6*p,(ce-ze)/Ne*.6*p),Oe){for(let Ye=0,Je=4+Math.floor(i()*4);Ye<Je;Ye++){let Xe=i()*6.2832,$e=t(.05,.98),st=Math.sqrt(1-$e*$e),et=Qe*t(.3,.52);m=N*t(.95,1.2),E(re+Math.cos(Xe)*st*Qe*.72,F+ot+$e*Qe*.66,Ee+Math.sin(Xe)*st*Qe*.72,et,F,Math.cos(Xe)*st,Math.sin(Xe)*st)}break}Te+=Qe*t(.55,.8)}}for(let le=0,me=Math.round(4+x*4);le<me;le++){let y=h+u(.9),ce=x*t(.7,1.18),p=g*t(.02,.42)*(1.25-ce/x*.6),V=x*t(.1,.22);m=t(0,.28),I=t(.12,.5),ne(s+Math.cos(y)*ce+n*B*p,F+p,f+Math.sin(y)*ce+S*B*p,V*t(1,1.7),V*t(.5,.9),F-.03,.4)}z(s,f,F,x,g*.6,Math.round(2+x*2))}function W(s,f,F,x,g){m=.05,A=1;let B=h+1.57+u(.5),J=Math.cos(B),Se=Math.sin(B);for(let pe=0,ge=Math.round(4+x*9);pe<ge;pe++){let xe=(pe/(ge-1)-.5)*2*x+u(.12),oe=g*t(.35,1.1)*(1-.45*Math.abs(xe/x)),N=s+J*xe,ve=F+Se*xe;for(let ae=0;ae<8;ae++){let X=ae/7;I=b(.17,0,X),ne(N-n*X*X*oe*.75,f-X*oe,ve-S*X*X*oe*.75,t(.17,.24)*(1-.35*X),oe*.17+.08,-9,.3)}}A=0,I=1}function Y(s,f,F,x,g){let B=h+1.57+u(.25),J=Math.cos(B),Se=Math.sin(B),pe=f;for(let ge=0;ge<g;ge++){let xe=x*b(1,.58,ge/Math.max(1,g-1||1))*t(.86,1.14),oe=xe*t(.11,.17),N=u(x*.1),ve=u(x*.1);for(let ae=-4;ae<=4;ae++){let X=ae/4;m=.55,A=1,I=b(1,.35,X*X)*(ge%2?.85:1);let ze=xe*(1-.55*X*X);ne(s+N+J*X*xe*1.05,pe,F+ve+Se*X*xe*1.05,ze,Math.max(.075,oe*(1-.62*X*X)),-9,.5)}m=.12,I=.2,ne(s+N+n*xe*.3,pe-oe*.2,F+ve+S*xe*.3,xe*1.35,Math.max(.07,oe*.35),-9,.4),pe+=oe*t(1.25,2)+.05}A=0,I=1,m=1}let G=(...s)=>{let f=i()*s.reduce((F,[,x])=>F+x,0);for(let[F,x]of s)if(f-=x,f<=0)return F;return s[0][0]};function C(s,f,F=()=>!0){let x=[];for(let g=0;g<s*60&&x.length<s;g++){let B=i()*32,J=i()*32;F(B,J)&&x.every(([Se,pe])=>{let ge=Math.abs(Se-B),xe=Math.abs(pe-J);return Math.hypot(Math.min(ge,32-ge),Math.min(xe,32-xe))>f})&&x.push([B,J])}return x}let te=(s,f)=>(F,x)=>s.some(([g,B])=>Math.hypot(g-F,B-x)<f),j=(s,f)=>(F,x)=>{let g=Math.abs(x-ia.z);return g>s&&g<f},it=Et[e].deck,Z=it.level-.35;function qe(s,f){for(let[F,x]of s){let g=f++%4===3,B=f%4===0||f===3,J=t(2.5,3.1),Se=B?t(4.6,5.3):5.75;if(O("storm",F,x,Z,J,Se,.1),q.push([F+.4,Z+2.6,x]),B)continue;let pe=Z+5.55,ge=J*t(1.75,2.2);for(let xe=0;xe<210;xe++){let oe=i()*6.2832,N=Math.sqrt(i()),ve=1+.22*Math.sin(oe*3+F)+.13*Math.sin(oe*7+x),ae=Math.cos(oe)*N*ge*1.5*ve+ge*.42,X=Math.sin(oe)*N*ge*(1-.15*Math.cos(oe))*ve,ze=t(.6,1.3)*(1.15-.5*N),Ke=b(.8,.09,Math.pow(N,.62))*t(.8,1.15);m=b(.5,.08,ie(.1,.6,N)),A=b(.25,1,ie(.15,.65,N)),I=b(1,.12,ie(.35,1,N)),ne(F+.4+ae,pe+.42-Ke*.82+u(.03)+.1*(1-N),x+X,ze*1.35,Ke,pe-3,.5)}for(let xe=0;xe<70;xe++){let oe=i()*6.2832,N=t(.25,.72),ve=Math.cos(oe)*N*ge*1.5+ge*.42,ae=Math.sin(oe)*N*ge,X=t(.16,.34);m=.3,A=.45,I=b(.8,.3,N),ne(F+.4+ve,pe+.42-b(.8,.09,Math.pow(N,.62))*1.75,x+ae,X*1.2,X*.8,pe-3,.2)}for(let xe=0;xe<70;xe++){let oe=i()*6.2832,N=i(),ve=J*(.42+.8*N*N)*t(.55,1);m=g?.2:b(.8,.4,N),A=.3*N,I=1;let ae=F+.35+Math.cos(oe)*ve,X=x+Math.sin(oe)*ve,ze=t(.36,.62);ne(ae,pe-1.7+1.6*N,X,ze,ze*t(.7,.95),Z,.4),w(ae,pe-1.7+1.6*N,X,ze,Z,Math.cos(oe),Math.sin(oe),1)}A=0,m=g?.3:1,I=1;for(let xe=0;xe<(g?2:6);xe++)E(F+.5+u(J*.42),pe+t(.1,.3),x+u(J*.42),t(.3,.55),pe-1,0,0,0);g||Le(F+.5,pe+.85,x,J*.4)}}if(a)for(let s of a)O(s.shape,s.x,s.z,s.base??Z,s.R,s.tall);else if(e==="valley"){for(let[s,f]of C(8,5,j(3.1,9)))O(G(["heap",4],["tower",2.5],["bank",1]),s,f,Z,t(1.5,2.4),t(2.1,2.9)+1.9*Math.pow(i(),2));for(let[s,f]of C(24,2.6,j(2,16)))O(G(["heap",5],["mound",1],["tower",1.5],["wreck",1.3]),s,f,Z,t(.7,1.6),.6+1.8*Math.pow(i(),1.5));for(let[s,f]of C(34,1.1))O(G(["heap",3],["puff",2],["wreck",2]),s,f,Z+.1,t(.3,.8),t(.4,1.1))}else if(e==="towers"){for(let[s,f]of C(8,6,j(4.1,16)))O(G(["tower",5],["heap",4],["bank",1]),s,f,Z,t(1.7,2.9),2.8+3.4*Math.pow(i(),.9),.12);for(let[s,f]of C(24,2.2))O(G(["heap",5],["mound",1],["tower",1],["wreck",2]),s,f,Z,t(.6,1.5),.5+1.9*Math.pow(i(),2.2));for(let[s,f]of C(46,1))O(G(["puff",3],["wreck",2]),s,f,Z+.05,t(.3,.7),t(.4,.9))}else if(e==="fair"){let s=C(34,3);for(let[f,F]of s)O(G(["heap",8],["tower",1.5],["wreck",.6]),f,F,.95+u(.06),t(.8,1.6),.9+1.9*Math.pow(i(),1.2),.2);for(let[f,F]of C(140,.8,te(s,3.2)))O(G(["heap",4],["puff",3],["wreck",1.5]),f,F,.95+u(.06),t(.25,.65),t(.35,.95))}else if(e==="layers"){for(let[s,f]of C(10,5.2,j(3.4,16)))O(G(["tower",3],["heap",2.5]),s,f,Z-.1,t(1.2,2.3),1.9+3.6*Math.pow(i(),1.1),.18);for(let[s,f]of C(9,4,j(2.6,16))){m=.2,A=.75;let F=t(2.9,4.6);for(let x=0;x<16;x++){let g=Math.sqrt(i()),B=i()*6.2832,J=t(.35,.8);I=b(.6,.12,g),ne(s+Math.cos(B)*g*2.3,F+u(.05),f+Math.sin(B)*g*1.3,J*1.4,t(.07,.13),-9,.4)}A=0}for(let[s,f]of C(16,3))O(G(["heap",3],["wreck",2]),s,f,Z,t(.6,1.3),t(.6,1.3))}else if(e==="between"){for(let[s,f]of C(7,6,j(3.6,16)))O(G(["tower",3],["heap",3]),s,f,Z-.2,t(1.4,2.4),t(2.4,4.9),.14);for(let[s,f]of C(16,3))O(G(["heap",4],["wreck",1]),s,f,Z,t(.8,1.6),t(.7,1.5));for(let[s,f]of C(11,3.8,j(7.5,16)))W(s,6.42,f,t(.7,1.8),t(1,2.6))}else if(e==="streets")for(let s=0;s<10;s++){let f=i()*2,F=16+(s-4.5)*3.2+u(.25),x=1+Math.floor(i()*2.99),g=i()*6.28,B=t(.7,1.15);for(;f<32;){let J=.5+.5*Math.sin(f/32*6.2832*x+g),Se=(t(.3,.5)+.52*J*i())*B,pe=F+Math.sin(f/32*6.2832*2+s*1.7)*.22+u(.16);O(G(["heap",6],["puff",2],["wreck",.6]),f,pe,.95+u(.04),Se,Se*t(.75,1.2)+1.1*J*Math.pow(i(),2.2),.18),i()<.35&&O("puff",f+u(.5),pe+u(.6),.95+u(.05),t(.14,.28),t(.16,.34)),f+=Se*t(1,1.5)+(i()<.1+.22*(1-J)?t(.7,2.2):0)}}else if(e==="honeycomb"){for(let[s,f]of C(9,5,j(2.6,16)))O("heap",s,f,Z-.05,t(.8,1.5),t(.8,1.9));for(let[s,f]of C(20,2))O(G(["puff",2],["wreck",1]),s,f,Z+.1,t(.3,.6),t(.35,.7))}else if(e==="lenses"){for(let[s,f]of C(9,6.4,j(4.2,16)))Y(s,t(3,5.1),f,t(1.5,2.9),2+Math.floor(i()*4));for(let[s,f]of C(9,4.6,j(3,16)))Y(s,t(2.5,6.4),f,t(.7,1.5),1+Math.floor(i()*2));for(let[s,f]of C(4,7))Y(s,t(6.6,7.1),f,t(1.4,2.4),1+Math.floor(i()*2));for(let[s,f]of C(8,5,j(3,16)))O("mound",s,f,Z,t(.8,1.5),t(.6,1.1))}else if(e==="veil"){for(let[s,f]of C(18,4))O(G(["heap",6],["puff",1]),s,f,Z,t(.8,1.7),.8+1.6*Math.pow(i(),1.5),.2);for(let[s,f]of C(40,1.3))O(G(["puff",3],["wreck",2]),s,f,Z+.05,t(.25,.6),t(.3,.8))}else if(e==="waves"){for(let[s,f]of C(5,7,j(4,16)))O(G(["tower",2],["heap",3]),s,f,Z-.2,t(1.4,2.2),t(1.8,3.6),.2);for(let[s,f]of C(8,4.6,j(7.5,16)))W(s,6.1,f,t(.6,1.4),t(1,2.2))}else if(e==="horizon"){for(let[s,f]of C(26,2.6,j(0,9)))O(G(["heap",4],["puff",1],["wreck",1.5]),s,f,Z,t(.4,1),t(.4,1.1));qe(C(2,14,j(12,15)),1);for(let[s,f]of C(14,2.6,j(9.5,16)))O(G(["heap",4],["tower",1.5]),s,f,Z,t(1,2),t(1.2,3.6))}else if(e==="fleece")for(let[s,f]of C(4,8,j(5,16)))O(G(["tower",1],["mound",1]),s,f,Z-.4,t(.9,1.5),t(1.2,2.1));else if(e==="carpet"){for(let[s,f]of C(4,7,j(6,16)))O("heap",s,f,Z-.2,t(1.3,2.1),t(1.2,2.7));for(let[s,f]of C(12,3.5,j(2.5,16)))O("mound",s,f,Z-.1,t(.9,1.9),t(.5,.85))}else{qe(C(4,10.5,j(6,16)),0);for(let[s,f]of C(26,2.4))O(G(["heap",5],["tower",1.5],["wreck",2]),s,f,Z,t(.9,1.8),t(1,3.1));for(let[s,f]of C(50,1))O(G(["puff",2],["wreck",2],["mound",1]),s,f,Z,t(.3,.7),t(.4,1.1))}let He=a?void 0:Et[e].upper;return He&&(k=Math.max(k,He.level+He.thick+.25)),{even:Et[e].even,lumps:r.subarray(0,o*So),count:o,deck:it,upper:He,low:P,top:k,hearts:q}}var Cr={ultra:{side:640,tall:160,glow:320,rise:80,mood:224},high:{side:512,tall:128,glow:256,rise:64,mood:192},eco:{side:384,tall:96,glow:192,rise:48,mood:160},lite:{side:256,tall:64,glow:128,rise:32,mood:128}},Va=`
const float WIDE=${32}.,HIGH=${8}.;
uniform sampler3D shape,light,raw;
uniform sampler3D mood;
uniform float swell;
uniform float vary;
float region(vec2 q){return vary*(sin(q.x*.043+q.y*.021+1.3)*sin(q.y*.057-q.x*.017+.4)+.6*sin(q.x*.019-q.y*.031+4.));}
float hull(vec3 p,float lod){return textureLod(shape,vec3(p.xz/WIDE,p.y/HIGH),lod).r-.5+swell+region(p.xz);}
`,Gr=`
layout(location=0) in vec3 at;layout(location=1) in vec4 body;
uniform float level;uniform float side;out vec2 q;flat out vec4 b;flat out float dy;
void main(){
vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
float r=body.x+abs(body.w);
q=c*r;b=body;dy=level-at.y;
gl_Position=vec4((at.xz+q)/WIDE*2.-1.,0.,1.);
}`.replace("uniform float level",`const float WIDE=${32}.;uniform float level`),Pn=`
in vec2 q;flat in vec4 b;flat in float dy;uniform float level;out vec4 o;
void main(){
float r=b.x,ry=b.y;vec3 v=vec3(q/r,dy/ry);float l=length(v);
vec3 g=vec3(q/(r*r),dy/(ry*ry));
float d=l>.001?l*(1.-l)/max(1e-4,length(g)):min(r,ry);
d=min(d,min(r,ry));
d=min(d,(level-b.z)*.9);
o=b.w<0.?vec4(0.,clamp(.5+d,0.,1.),0.,1.):vec4(clamp(.5+d,0.,1.),0.,0.,1.);
}`,qn=Gr.replace("uniform float level;uniform float side;","layout(location=2) in vec3 kind;uniform float level;uniform float side;flat out vec3 k;").replace("q=c*r;","q=c*r;k=kind;"),Dn=`
in vec2 q;flat in vec4 b;flat in float dy;flat in vec3 k;out vec4 o;
void main(){
float far=min(b.w,.35),w=max(0.,1.-length(vec3(q/(b.x+far),dy/(b.y+max(far,.22)))));
w=w*w*min(b.x,.8);o=vec4(k*w,w);
}`,Cn=`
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
}`,Gn=`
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
}`,Un=5,Wn=`
uniform sampler3D shape;uniform int from;uniform sampler2D below;uniform float columns;out vec4 o;
void main(){
if(from<0){
vec2 uv=gl_FragCoord.xy/columns;int n=textureSize(shape,1).z,split=int(float(n)*${(Un/8).toFixed(4)});float roof=0.,under=float(n+2),top=0.;
for(int k=0;k<n;k++)if(textureLod(shape,vec3(uv,(float(k)+.5)/float(n)),1.).r>.06){
top=float(k+2);if(k<=split)roof=float(k+2);if(k>=split)under=min(under,float(k-1));
}
o=vec4(roof/float(n),1.-under/float(n),top/float(n),1.);return;
}
ivec2 c=ivec2(gl_FragCoord.xy)*2;
vec4 m=vec4(0.);for(int i=0;i<4;i++)m=max(m,texelFetch(below,c+ivec2(i&1,i>>1),from));
o=vec4(m);
}`,Bn=Va+`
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
}`;function Ur(e,c,a,o){let{gl:r}=e,{side:D,tall:P,glow:k,rise:q,mood:i}=o,ie=256,b=z=>{let fe=e.texture(r.TEXTURE_3D,z?r.R16F:r.RG16F,D,D,P,{wrap:r.REPEAT,mips:z});return r.texParameteri(r.TEXTURE_3D,r.TEXTURE_WRAP_R,r.CLAMP_TO_EDGE),fe},R=b(!0),u=e.texture(r.TEXTURE_3D,r.RGBA8,k,k,q,{wrap:r.REPEAT,mips:!0});r.texParameteri(r.TEXTURE_3D,r.TEXTURE_WRAP_R,r.CLAMP_TO_EDGE);let t=i/4,m=e.texture(r.TEXTURE_3D,r.RGBA8,i,i,t,{wrap:r.REPEAT});r.texParameteri(r.TEXTURE_3D,r.TEXTURE_WRAP_R,r.CLAMP_TO_EDGE);let A=e.texture(r.TEXTURE_2D,r.RGBA8,ie,ie,0,{wrap:r.REPEAT,mips:!0,filter:r.NEAREST});r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST_MIPMAP_NEAREST);let I=e.program(Gr,Pn,"splat"),we=e.program(qn,Dn,"mood"),ne=e.program(tt,Cn,"settle"),se=e.program(tt,Gn,"finish"),h=e.program(tt,Wn,"cap"),n=e.program(tt,Bn,"light");function S(z){let fe=b(!1),Le=e.texture(r.TEXTURE_3D,r.RGBA16F,i,i,t,{wrap:r.REPEAT}),O=8/P,{lumps:ee,count:W}=z;function Y(Z,qe){let He=8/Z,s=Array.from({length:Z},()=>[]);for(let B=0;B<W;B++){let J=B*So;if(ee[J+3]<qe||qe&&ee[J+6]<0)continue;let Se=ee[J],pe=ee[J+1],ge=ee[J+2],xe=ee[J+3],oe=ee[J+4],N=ee[J+5],ve=ee[J+6],ae=Math.abs(ve),X=xe+ae,ze=Math.max(0,Math.floor(Math.max(pe-oe-ae,N-ae)/He)),Ke=Math.min(Z-1,Math.ceil((pe+oe+ae)/He)),U=[(Se%32+32)%32],de=[(ge%32+32)%32];U[0]<X?U.push(U[0]+32):U[0]>32-X&&U.push(U[0]-32),de[0]<X?de.push(de[0]+32):de[0]>32-X&&de.push(de[0]-32);for(let _=ze;_<=Ke;_++)for(let M of U)for(let le of de)s[_].push(M,pe,le,xe,oe,N,ve,ee[J+7],ee[J+8],ee[J+9])}let f=s.reduce((B,J)=>B+J.length,0),F=new Float32Array(f),x=[],g=0;for(let B of s)x.push(g),F.set(B,g),g+=B.length;return{starts:x,buf:e.buffer(r.ARRAY_BUFFER,F),counts:s.map(B=>B.length/So)}}let G=r.createVertexArray();r.disable(r.DEPTH_TEST),r.disable(r.CULL_FACE),r.disable(r.SCISSOR_TEST),r.depthMask(!1),r.enable(r.BLEND);function C(Z,qe,He,s,f){let{starts:F,buf:x,counts:g}=Y(s,f),B=So*4;Z.use({side:He});for(let J=0;J<s;J++){let Se=e.frame([[qe,J]]);r.viewport(0,0,He,He),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT),g[J]&&(r.bindVertexArray(G),r.bindBuffer(r.ARRAY_BUFFER,x),[[0,3,0],[1,4,12],[2,3,28]].forEach(([pe,ge,xe])=>{r.enableVertexAttribArray(pe),r.vertexAttribPointer(pe,ge,r.FLOAT,!1,B,F[J]*4+xe),r.vertexAttribDivisor(pe,1)}),Z.use({level:(J+.5)*8/s}),r.drawArraysInstanced(r.TRIANGLE_STRIP,0,4,g[J])),e.drop(Se)}e.scrap(x)}r.blendEquation(r.MAX),C(I,fe,D,P,0),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ONE),C(we,Le,i,t,.1),r.blendEquation(r.FUNC_ADD),r.disable(r.BLEND),r.bindVertexArray(null),r.deleteVertexArray(G);let te=z.deck,j=z.upper,it={upA:j?[j.level,j.thick,j.relief,j.open]:[20,0,0,2],upC:j?[j.firm,j.silk,j.body,1]:[0,0,0,0]};for(let Z=0;Z<t;Z++){let qe=e.frame([[m,Z]]);e.pass(ne,qe,i,i,{sums:Le,raw:c,side:i,level:(Z+.5)*8/t,deckLevel:te.level,deckRelief:te.relief,deckThick:te.thick,deckOpen:te.open,deckFirm:te.firm,deckSilk:te.silk,deckBody:te.body,...it}),e.drop(qe)}e.free(Le);for(let Z=0;Z<P;Z++){let qe=e.frame([[R,Z]]);e.pass(se,qe,D,D,{lumps:fe,raw:c,side:D,level:(Z+.5)*O,deckLevel:te.level,deckRelief:te.relief,deckThick:te.thick,deckOpen:te.open,deckRoll:te.roll,deckCells:te.cells,deckComb:te.comb??0,...it,upRoll:j?.roll??0,even:z.even??0,lane:[32/2,1.05,2.75]}),e.drop(qe)}e.mips(R),e.free(fe);for(let Z=0;Z<=Math.log2(ie);Z++){let qe=e.frame([[A,0,Z]]),He=ie>>Z;r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,A.id),Z&&(r.texParameteri(r.TEXTURE_2D,r.TEXTURE_BASE_LEVEL,Z-1),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAX_LEVEL,Z-1)),e.pass(h,qe,He,He,{shape:R,below:Z?A:a,from:Z?0:-1,columns:ie}),e.drop(qe)}r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,A.id),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_BASE_LEVEL,0),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAX_LEVEL,Math.log2(ie))}let w=q,E;function d(){w=0}function T(z,fe){if(w>=q)return!0;E??=Array.from({length:q},(Le,O)=>e.frame([[u,O]])),n.use({...z,reaches:26,shape:R,columns:k,rows:q});for(let Le=Math.min(q,w+fe);w<Le;w++)e.pass(n,E[w],k,k,{shape:R,mood:m,layer:w+.5});return w>=q?(e.mips(u),!0):!1}return{shape:R,light:u,cap:A,mood:m,build:S,relight:d,shine:T,get done(){return w>=q},CAP:ie}}var Ha=`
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
`;var Wr=Ha+`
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
}`,Br=`
uniform sampler2D air;
vec2 sphere(vec3 d){return vec2(atan(d.x,-d.z)*.15915494+.5,.5+.5*sign(d.y)*sqrt(abs(d.y)));}
vec3 airAt(vec3 d){return textureLod(air,sphere(d),0.).rgb;}
`;function Ir(e,c,a){let o=6360+c,r=Math.max(-Math.sqrt(2*c/6360)-.004,e),D=o*r,P=-D+Math.sqrt(D*D-(o*o-6460*6460)),k=0,q=0,i=0;for(let b=0;b<32;b++){let R=(b+.5)/32,u=P*2*R/32,t=P*R*R,m=Math.max(0,Math.sqrt(o*o+t*t+2*o*t*r)-6360);k+=Math.exp(-m/8)*u,q+=Math.exp(-m/1.2)*u,i+=Math.max(0,1-Math.abs(m-25)/15)*u}let ie=.0044*(.6+1.6*a);return[[.0058,65e-5],[.0135,.00188],[.0331,85e-6]].map(([b,R])=>Math.exp(-(b*k+ie*q+R*i)))}function Nr(e,c=-1,a=-1){let o=e*2654435761+97>>>0,r=()=>(o=Math.imul(o,1664525)+1013904223>>>0)/4294967296;for(let Y=0;Y<4;Y++)r();let D=(Y,G)=>Y+(G-Y)*r(),P=Y=>(r()*2-1)*Y,k=(Y,G,C)=>Y+(G-Y)*C;c<0&&(c=Math.pow(r(),1.6)),a<0&&(a=r()<.62?r()*.45:D(.45,1));let q=k(.38,1.95,c)*D(.85,1.15),i=D(.72,1.35),ie=Math.min(4.8,q*k(.95,2,c)*i*k(1.08,.72,a)),b=new Float32Array(392),R=0,u=r()*6.2832,t=D(.05,.32)*k(1,1.5,a),m=Math.cos(u),A=Math.sin(u),I=D(.55,1),we=r()*6.2832,ne=Math.cos(we),se=Math.sin(we);function h(Y,G,C,te,j,it){R<48&&b.set([Y,G,C,te,te*j,Math.max(0,Math.min(1,it)),0,0],(2+R++*2)*4)}let n=(Y,G)=>{let C=Math.cos(G)*Y*q,te=Math.sin(G)*Y*q*I;return[ne*C-se*te,se*C+ne*te]},S=r()*6.2832,[w,E]=n(D(.05,.4),S),d=D(.3,.95),T=r()<.55,[z,fe]=n(D(.45,.75),S+3.14+P(.9)),Le=D(.55,.9);for(let Y=0,G=5+Math.round(q*1.5);Y<G;Y++){let[C,te]=n(Y?Math.sqrt((Y+.5)/G)*.72:0,Y*2.4+we);h(C,q*.16,te,q*D(.36,.52),D(.42,.62),.35-a*.3)}let O=5+Math.round(q*2.2);for(let Y=0;Y<O&&R<39;Y++){let[G,C]=Y?n(Math.pow(Y/O,.6)*.86,S+Y*2.39996+P(.5)):[w,E],te=Math.min(1,Math.hypot(G-w,C-E)/(q*1.25)),j=T?Math.min(1,Math.hypot(G-z,C-fe)/(q*.75)):1,it=Math.max(Math.pow(1-te*te,d),Le*Math.pow(1-j*j,d)),Z=Y?Math.max(q*.3,ie*it*D(.62,1)):ie,qe=Math.min(Z*.5,q*k(.46,.24,te)*D(.85,1.2)),He=a+(G*m+C*A)/q*.35,s=Math.max(1,Math.min(4,Math.round(Z/(qe*1.35))));for(let f=0;f<s;f++){let F=s>1?f/(s-1):1,x=qe*k(1.12,.86,F)*D(.9,1.12),g=k(x*.6,Z-x*.9,F);h(G+t*m*g+P(x*.28),g,C+t*A*g+P(x*.28),x,D(.86,1.05),k(.55,1.15,F)*(1-He*.95))}if(Z>ie*.55)for(let f=0;f<2;f++){let F=r()*6.2832,x=qe*D(.42,.62);h(G+t*m*Z+Math.cos(F)*qe*.62,Z-qe*D(.35,.75),C+t*A*Z+Math.sin(F)*qe*.62,x,1,1.1-He*.95)}}for(;R<47&&r()<.93;){let Y=u+P(1.1),G=q*D(.75,1.35),C=ie*D(.05,.55),te=q*D(.1,.24);h(Math.cos(Y)*G+t*m*C,C,Math.sin(Y)*G+t*A*C,te*D(1,1.5),D(.5,.8),.02)}let ee=ie*.5+.42;for(let Y=0;Y<R;Y++){let G=(2+Y*2)*4;ee=Math.max(ee,Math.hypot(b[G],b[G+2])+b[G+3]*.95+.16,Math.abs(b[G+1]-ie*.5)+b[G+4]*.95+.2)}let W=ee;for(let Y=0;Y<R;Y++){let G=(2+Y*2)*4;W=Math.max(W,Math.hypot(b[G],b[G+1]-ie*.5,b[G+2])+b[G+3]*.95+.16)}return b.set([R,q,ie,a,r()*7,r()*7,r()*7,ee+.12],0),{data:b,half:ee,ball:W,tall:ie,R:q}}var Vr=[64,40],Ht=[8,6,2],sa=`
uniform sampler2D seeds;
struct Seed{int n;float R,tall,age;vec3 shift;float wide;};
Seed seedOf(int row){vec4 a=texelFetch(seeds,ivec2(0,row),0),b=texelFetch(seeds,ivec2(1,row),0);return Seed(int(a.x),a.y,a.z,a.w,b.xyz,b.w);}
vec3 boxOf(Seed s){return vec3(s.wide,-.35,s.tall+.55);}
`,In=`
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
`,ga=`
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
`,Hr=`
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
`,Or=sa+In+`
uniform vec3 lamp;uniform int row;uniform float layer;uniform vec2 corner;out vec4 o;
void main(){
Seed s=seedOf(row);vec3 b=boxOf(s),u=vec3((gl_FragCoord.xy-corner)/64.,(layer+.5)/40.);
vec3 p=vec3((u.x*2.-1.)*b.x,mix(b.y,b.z,u.z),(u.y*2.-1.)*b.x);vec2 d=bubblesAt(p,row,s);
float od=0.,at=0.,k_=clamp(s.R,.45,1.3);
for(int k=0;k<9;k++){float l=.045*pow(1.5,float(k))*k_,m=at+l*.5;at+=l;vec3 q=p+lamp*m;if(q.y>s.tall+.5)break;od+=smoothstep(-.10,.16,bubblesAt(q,row,s).x-.04)*smoothstep(-.02,.12,q.y)*l;}
float over=bubblesAt(p+vec3(0.,.30*k_,0.),row,s).x,over2=bubblesAt(p+vec3(0.,.95*k_,0.),row,s).x;
o=vec4(d,1./(1.+6.*od),1.-.52*smoothstep(-.22,.20,over)-.26*smoothstep(-.35,.35,over2));
}`;var ft=256,Wo=[2917,431,67],Zo=2*Math.PI,Uo=9.81,Xr=Zo/600,Nn=[0,100*Zo/Wo[0],110*Zo/Wo[1],1e9],Vn=`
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
}`,Hn=Vn+`
uniform sampler2D seeds;uniform float time;uniform vec3 tiles;uniform vec4 edges;out vec4 o;
const int N=${ft};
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
}`,$r=`
uniform sampler2D a;out vec4 o;uniform int M,P;uniform bool down;
vec4 cm(vec4 z,vec2 w){return vec4(z.x*w.x-z.y*w.y,z.x*w.y+z.y*w.x,z.z*w.x-z.w*w.y,z.z*w.y+z.w*w.x);}
void main(){
ivec2 f=ivec2(gl_FragCoord.xy);int base=down?0:(f.x/M)*M,n=down?f.y:f.x-base,k=n%P,q=(n/P)%RADIX,i=(n/(RADIX*P))*P+k,t=M/RADIX;
float s=6.283185307/float(RADIX);o=vec4(0.);
for(int j=0;j<RADIX;j++){int at=i+j*t;float w=s*(float(j*k)/float(P)+float((j*q)%RADIX));o+=cm(texelFetch(a,down?ivec2(f.x,at):ivec2(base+at,f.y),0),vec2(cos(w),sin(w)));}
}`,On=`uniform sampler2D a;uniform int layer;out vec4 o;void main(){o=texelFetch(a,ivec2(gl_FragCoord.xy)+ivec2(layer*${ft},0),0);}`;function jr(e){let{gl:c}=e,a=90211,o=()=>(a=Math.imul(a,1664525)+1013904223>>>0,(a+.5)/4294967296),r=new Float32Array(ft*ft*3*4);for(let se=0;se<3;se++)for(let h=0;h<ft;h++)for(let n=0;n<ft;n++){let S=4*(h*ft*3+se*ft+n),w=Math.sqrt(-2*Math.log(o())),E=Zo*o(),d=n<ft/2?n:n-ft,T=h<ft/2?h:h-ft,z=Math.hypot(d,T)*Zo/Wo[se];r[S]=w*Math.cos(E),r[S+1]=w*Math.sin(E),r[S+2]=Math.max(1,Math.round(Math.sqrt(Uo*z*(1+(z/367)**2))/Xr))*Xr}let D={filter:c.NEAREST},P=e.texture(c.TEXTURE_2D,c.RGBA32F,ft*3,ft,0,D);c.texSubImage2D(c.TEXTURE_2D,0,0,0,ft*3,ft,c.RGBA,c.FLOAT,r);let k=[0,1].map(()=>{let se=e.texture(c.TEXTURE_2D,c.RGBA32F,ft*3,ft,0,D);return{t:se,f:e.frame([[se]])}}),q=e.texture(c.TEXTURE_2D_ARRAY,c.RGBA16F,ft,ft,3,{wrap:c.REPEAT,mips:!0,aniso:8}),i=[0,1,2].map(se=>e.frame([[q,se]])),ie=e.program(tt,Hn,"waves"),b=e.program(tt,$r.replaceAll("RADIX","4"),"fft4"),R=e.program(tt,$r.replaceAll("RADIX","2"),"fft2"),u=e.program(tt,On,"slopes"),t=new Float32Array(16),m="",A={},I=9,we=7;function ne(se,h,n){let S=[se,h,n].join();if(S===m)return;m=S,we=se;let w=8e4,E=Math.max(22*Math.cbrt(Uo*Uo/(se*w)),.855*Uo/se),d=E**2/Uo,T=Math.min(.0016*se*Math.sqrt(w/Uo),.21*se*se/Uo),z=G=>.00405/G**3*Math.exp(-1.25*(d/G)**2)*3.3**Math.exp(-.5*((Math.sqrt(G/d)-1)/(G<d?.07:.09))**2),fe=0;for(let G=0;G<400;G++){let C=.3*d*Math.exp(G*.025);fe+=z(C)*C*.025}let Le=(T/4)**2/fe,O=Zo/170,ee=Math.PI/180,W=G=>[Math.sin(G*ee),-Math.cos(G*ee)];A={windSea:[d,Le,1,0],blow:[...W(h),...W(h+38)],swell:[O,(n/4)**2,.16*O,.2*O]};let Y=0;for(let G=15;G>=0;G--){let C=.01*2**G;for(let te=11;te>=0;te--){let j=C*2**((te+.5)/12);Y+=z(j)*Le*Math.exp(-j*j/9e4)*j*j*j*Math.LN2/12}t[G]=Y}I=9}return ne(7.5,28,1.6),{slope:q,lost:t,tune:ne,get blow(){return A.blow},get wind(){return we},at(se,h){let n=new Float32Array(12);for(let S=0;S<3;S++){let w=se*1e3/Wo[S],E=h*1e3/Wo[S],d=(.7986*w-.6018*E)*.731+.37*S,T=(.6018*w+.7986*E)*.731+.37*S;n[S*2]=w-Math.floor(w),n[S*2+1]=E-Math.floor(E),n[6+S*2]=d-Math.floor(d),n[7+S*2]=T-Math.floor(T)}return n},run(se,h){if(I+=h,I<.045)return;I=0,e.pass(ie,k[0].f,ft*3,ft,{...A,seeds:P,time:se%600,tiles:Wo,edges:Nn});let n=0;for(let S of[!1,!0])for(let w=1;w<ft;){let E=ft/w>=4?b:R;e.pass(E,k[1-n].f,ft*3,ft,{a:k[n].t,M:ft,P:w,down:S}),w*=ft/w>=4?4:2,n=1-n}for(let S=0;S<3;S++)e.pass(u,i[S],ft,ft,{a:k[n].t,layer:S});e.mips(q)}}}var Kr=`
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
float T=vec3(${Wo.map(e=>e.toFixed(1)).join()})[i];if(wide>T*.5&&slim>T*.12)continue;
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
`;var Xn=70,ka=2,$n=Math.log(Xn/ka+1),Yr=`
uniform sampler2D beam;uniform vec4 beamGrid;uniform vec3 beamDense;uniform mat3 beamAim;uniform vec4 beamLens;
const float BK=${$n.toFixed(6)};
float beamDepth(float z){return ${ka.toFixed(1)}*(exp(z*BK)-1.);}
float moist(float h){return .06*exp(-max(h,0.)/2.5)+1./(1.+exp((h-1.9)*4.));}
vec4 beamTile(vec2 uv,float slice){vec2 c=clamp(uv*beamGrid.xy,vec2(.5),beamGrid.xy-.5);float w=beamGrid.w,k=max(0.,slice);
return textureLod(beam,(vec2(mod(k,w),floor(k/w))*beamGrid.xy+c)/(beamGrid.xy*vec2(w,ceil(beamGrid.z/w))),0.);}
vec4 beamTo(vec3 d,float t){
if(beamDense.x<=0.)return vec4(0.,0.,0.,1.);
vec3 v=d*beamAim;vec2 uv=((v.xy/max(1e-4,-v.z))-beamLens.zw)/beamLens.xy*.5+.5;
float z=clamp(log(t/${ka.toFixed(1)}+1.)/BK,0.,1.)*beamGrid.z-1.,i=floor(z);
vec4 a=i<0.?vec4(0.,0.,1.,1.):beamTile(uv,i),b=beamTile(uv,min(i+1.,beamGrid.z-1.)),s=mix(a,b,z-i);
float mu=dot(d,lamp);vec3 sun=mix(sunLow,sunHigh,.35);
vec3 far_=airAt(normalize(vec3(d.x,.05,d.z)));
vec3 c=sun*.0796*((1.15*phase(mu,.68)+.06*phase(mu,.93))*s.r-.8*phase(mu,.76)*s.g)+far_*(.24*s.r+.07*(1.-s.b));
return vec4(c,s.b);
}
`,jn=e=>e+`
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
float z=log(length(q)/${ka.toFixed(1)}+1.)/BK*beamGrid.z-.5,i=floor(z);
if(q.z<0.&&all(greaterThan(was,vec2(0.)))&&all(lessThan(was,vec2(1.)))){
vec2 e=clamp(was*beamGrid.xy,vec2(.5),beamGrid.xy-.5),all2=beamGrid.xy*vec2(beamGrid.w,ceil(beamGrid.z/beamGrid.w));float a=clamp(i,0.,beamGrid.z-1.),b=clamp(i+1.,0.,beamGrid.z-1.);
float old=mix(textureLod(past,(vec2(mod(a,beamGrid.w),floor(a/beamGrid.w))*beamGrid.xy+e)/all2,0.).r,textureLod(past,(vec2(mod(b,beamGrid.w),floor(b/beamGrid.w))*beamGrid.xy+e)/all2,0.).r,z-i);
v=mix(old,v,all_>0.?.10:1.);
}
}
o=vec4(v,0.,0.,1.);
}`,Kn=e=>e+`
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
}`;function Qr(e,c,a){let{gl:o}=e,[r,D,P]=a.grid,k=8,q=r*k,i=D*Math.ceil(P/k),ie=e.program(tt,jn(c),"beams"),b=e.program(tt,Kn(c),"beam sum"),R=[0,1].map(()=>{let ne=e.texture(o.TEXTURE_2D,o.R16F,q,i);return{t:ne,f:e.frame([[ne]])}}),u=e.texture(o.TEXTURE_2D,o.RGBA16F,q,i),t=e.frame([[u]]),m=0,A=0,I,we=[r,D,P,k];return{values(ne,se,h){return{beam:u,beamGrid:we,beamDense:[h,0,0],beamAim:ne,beamLens:se}},reset(){I=void 0},draw(ne,se,h,n){A=(A+.618034)%1;let S=I?[0,1,2].map(w=>se[w]-I.eye[w]):[0,0,0];Math.hypot(...S)>1.5&&(I=void 0),e.pass(ie,R[1-m].f,q,i,{...ne,eye:se,aim:h,lens:n,past:R[m].t,wasAim:I?.aim??h,wasLens:I?.lens??n,step_:S,dice:A,trust:I?1:0,looks:I?a.looks:a.looks*3}),m=1-m,e.pass(b,t,q,i,{...ne,eye:se,aim:h,lens:n,cells:R[m].t}),I={aim:h,lens:n,eye:se}}}}var Zr=`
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
`,Jr=Zr+`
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
}`,en=Zr+`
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
}`;var wo=40,Ma=13,po=32,yo=[[6,0,32,11.6,.95],[6,4,29,11.8,.95],[7,0,33,11.8,.95],[7,5,30,12,.95],[8,0,32,11.6,.85],[9,3,18,12.2,.75],[10,0,24,12.4,.85],[10,4,22,12.6,.85],[0,0,30,11.2,.72],[1,1,24,11.6,.85],[2,2,33,11.9,1.05],[3,3,28,11.4,.9]],Ta=yo.length,Jo=[.94,.34];function tn(e,c){let{gl:a}=e,o=c/2,r=e.texture(a.TEXTURE_2D_ARRAY,a.R16F,c,o,Ta,{mips:!0,aniso:4}),D=e.program(tt,Jr,"wisps"),P=e.program(tt,en,"wings"),k=new Float32Array(wo*4),q=new Float32Array(wo*4),i=new Float32Array(wo*4),ie=new Uint32Array(po*2),b=(R,u,t)=>{let m=Math.imul(R,1597334677)^Math.imul(u,1812015801)^Math.imul(t+7,1798796415);return m=Math.imul(m^m>>>16,1246822519),m=Math.imul(m^m>>>13,1266489917),((m^m>>>16)>>>0)/4294967296};return{picture:r,bake(){a.enable(a.SCISSOR_TEST);for(let R=0;R<Ta;R++){let u=e.frame([[r,R]]),t=o/8;for(let m=0;m<o;m+=t)a.scissor(0,m,c,t),e.pass(yo[R][0]>5?P:D,u,c,o,{kind:yo[R][0],seed:yo[R][1],size:[c,o]}),a.flush();e.drop(u)}a.disable(a.SCISSOR_TEST),e.mips(r)},near(R,u){let m=[],A=Math.floor(R[0]/30),I=Math.floor(R[2]/30);if(u>0)for(let h=A-4;h<=A+4;h++)for(let n=I-4;n<=I+4;n++){if(b(h,n,1)>.27+.6*Math.min(1,u))continue;let S=(h+.1+.8*b(h,n,2))*30-R[0],w=(n+.1+.8*b(h,n,3))*30-R[2],E=Math.hypot(S,w);if(E>98||E<11)continue;let d=b(h,n,4),T=Math.floor(d*Ta),z=Math.min(1,.45+E/60),fe=b(h,n,5),Le=b(h,n,11)<.32,O=yo[T][2]*(.55+.72*fe*fe)*z*(Le?1.3:1),ee=yo[T][3]+2.2*b(h,n,6)+O*.1,W=(b(h,n,7)-.5)*.5,Y=Math.cos(W),G=Math.sin(W),C=-w/E,te=S/E,j=[C*Y-te*G,0,C*G+te*Y],it=[S*j[2]-w*j[0]>0?j[2]:-j[2],0,S*j[2]-w*j[0]>0?-j[0]:j[0]],Z=Math.max(.34,(ee-R[1])/E),qe=Math.hypot(1,Z),He=[it[0]*Z/qe,1/qe,it[2]*Z/qe],s=j[0]*Jo[0]+j[2]*Jo[1],f=s<0?-1:1,F=Math.max(yo[T][0]>5?.88:.62,Math.abs(s)),x=(b(h,n,10)-.5)*.34,g=Math.cos(x)/O,B=Math.sin(x)/O,J=Math.min(1,(98-E)/18)*Math.min(1,(E-11)/8)*(.7+.45*b(h,n,8))*Math.min(1.2,u)*yo[T][4]*(Le?.36:1.08)*Math.min(1,Math.abs(s)/.12);m.push({d:E,at:[S,ee-R[1]-E*E/12742,w,f*(T+1)],right:[...j.map((Se,pe)=>(Se*g+He[pe]*B)/F),O],up:[...He.map((Se,pe)=>Se*g-j[pe]*B),J]})}let we=Math.floor(R[0]/Ma),ne=Math.floor(R[2]/Ma);if(u>0)for(let h=we-2;h<=we+2;h++)for(let n=ne-2;n<=ne+2;n++){if(b(h,n,21)>.3+.45*Math.min(1,u))continue;let S=(h+.15+.7*b(h,n,22))*Ma-R[0],w=(n+.15+.7*b(h,n,23))*Ma-R[2],E=Math.hypot(S,w);if(E>15)continue;let d=Math.floor(b(h,n,24)*Ta),T=5.2+4*b(h,n,25),z=(b(h,n,26)-.5)*.9,fe=Math.cos(z),Le=Math.sin(z),O=[Jo[0]*fe-Jo[1]*Le,0,Jo[0]*Le+Jo[1]*fe],ee=b(h,n,27)<.5?-1:1;m.push({d:E*.5,at:[S,12.6+1.6*b(h,n,28)-R[1],w,d+1],right:[...O.map(W=>W/T),T],up:[-O[2]*ee/T,0,O[0]*ee/T,Math.min(1,(15-E)/5)*(.45+.5*b(h,n,29))*Math.min(1.2,u)*yo[d][4]]})}m.sort((h,n)=>n.d-h.d);let se=m.slice(-wo);if(m.length>wo){let h=m[m.length-wo-1].d;for(let n of se)n.up[3]*=Math.min(1,(h-n.d)/9)}return k.fill(0),q.fill(0),i.fill(0),se.forEach((h,n)=>{k.set(h.at,n*4),q.set(h.right,n*4),i.set(h.up,n*4)}),ie.fill(0),se.forEach((h,n)=>{let S=h.right[3]*h.right[3],w=[[-1,-.5],[1,-.5],[1,.5],[-1,.5]].map(([Y,G])=>[h.at[0]+(h.right[0]*Y+h.up[0]*G)*S,h.at[2]+(h.right[2]*Y+h.up[2]*G)*S]),E=Math.atan2(w[0][1],w[0][0]),d=E,T=E,z=E,fe=0;for(let Y=1;Y<=4;Y++){let G=w[Y%4],C=Math.atan2(G[1],G[0]),te=C-d-2*Math.PI*Math.round((C-d)/(2*Math.PI));d+=te,fe+=te,T=Math.min(T,d),z=Math.max(z,d)}let Le=2*Math.PI/po,O=Math.floor((T+Math.PI)/Le-.02),ee=Math.floor((z+Math.PI)/Le+.02),W=Math.abs(fe)>1?po:Math.min(po,ee-O+1);for(let Y=0;Y<W;Y++)ie[((O+Y)%po+po)%po*2+(n>>5)]|=1<<(n&31)}),{wingAt:k,wingRight:q,wingUp:i,wingIn:ie,wingCount:se.length}}}}var on=`
uniform highp sampler2DArray wingArt;uniform vec4 wingAt[${wo}],wingRight[${wo}],wingUp[${wo}];uniform highp uvec4 wingIn[${po/2}];uniform int wingCount;uniform float ringed,wingTime;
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
int part=int(min(${po-1}.,(atan(d.z,d.x)/6.2831853+.5)*${po}.));uvec4 two=wingIn[part>>1];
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
`;var Fo=Va+Br+`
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
`+Kr+Yr+on+`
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
`,an=Fo+`
layout(location=0) out vec4 o;layout(location=1) out vec4 f;
uniform mat3 aim;uniform vec4 lens;uniform vec2 grid,offset;uniform float spin,hide;uniform int steps;
uniform sampler2D front,before,beforeRange;
void main(){
vec2 ndc=((floor(gl_FragCoord.xy)*grid.x+offset+.5)/lensSize)*2.-1.;
vec3 d=normalize(aim*vec3(ndc*lens.xy+lens.zw,-1.));
float j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))+spin);
if(hide>0.&&max(texture(front,ndc*.5+.5).a,texture(front,ndc*.5+.5+4./lensSize).a)<.012){o=texture(before,ndc*.5+.5);f=vec4(texture(beforeRange,ndc*.5+.5).r,0.,0.,1.);return;}
float far;o=march(d,j,steps,far);f=vec4(far,0.,0.,1.);
}`.replace("uniform mat3 aim","uniform vec2 lensSize;uniform mat3 aim"),rn=`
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
}`,nn=Fo+`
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
}`,sn=Fo+`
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
}`;var Yn=`
uniform sampler3D raw;
uniform vec3 lamp,sunLow,sunHigh,skyUp,skyDown;uniform vec4 others[4];
`+sa+ga+Hr+`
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
}`,Qn=Yn+`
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
}`,Zn=`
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
}`,Jn=Fo+sa+ga+`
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
}`,ei=`layout(location=0) in vec4 spot;layout(location=1) in vec4 one;uniform vec2 half_;out vec2 q;flat out vec4 c;
void main(){q=spot.xy+(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*spot.w;c=one;gl_Position=vec4(q/half_,0.,1.);}`,ti=sa+ga+`in vec2 q;flat in vec4 c;out vec4 o;uniform sampler3D raw;uniform vec3 right,upward,lamp;
void main(){
int row=int(c.w);Seed s=seedOf(row);vec3 p=right*q.x+upward*q.y-c.xyz,b=boxOf(s),v=1./(lamp+vec3(1e-5)),t0=(vec3(-b.x,b.y,-b.x)-p)*v,t1=(vec3(b.x,b.z,b.x)-p)*v,l=min(t0,t1),h=max(t0,t1);
float near=max(l.x,max(l.y,l.z)),far=min(h.x,min(h.y,h.z)),ds=(far-near)/16.,od=0.,from=1e3,to=0.;if(far<=near)discard;
for(int i=0;i<16;i++){float t=near+(float(i)+.5)*ds,k;vec3 x=p+lamp*t;vec4 m=blockAt(x,row,s,k);// The same kind of relief as the cloud itself, so its shadow is as ragged.
vec4 n=textureLod(raw,(x+s.shift)/(1.25*clamp(s.R,.45,1.3)),1.),n2=textureLod(raw,(x+s.shift)/.41,1.);
float e=(n.b-.52)*.46+(n2.b-.52)*.22;float a=smoothstep(-.02,.10,m.r-k-.045+e*mix(1.15,.62,smoothstep(.15,.6,m.g)))*smoothstep(-.02,.10,x.y)*mix(.25,1.,smoothstep(.15,.6,m.g));od+=a*ds;if(a>.15){from=min(from,t);to=t;}}
if(od<.003||from>999.)discard;o=vec4(od,od*(from-ds),od*(to+ds),1.);
}`,oi=`uniform sampler2D card,deep;uniform vec2 from;layout(location=0) out vec4 o;layout(location=1) out vec4 f;
void main(){ivec2 p=ivec2(gl_FragCoord.xy+from);o=texelFetch(card,p,0);f=vec4(texelFetch(deep,p,0).r,0.,0.,1.);}`,ai="uniform sampler2D card;out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy)*2;o=.25*(texelFetch(card,p,0)+texelFetch(card,p+ivec2(1,0),0)+texelFetch(card,p+ivec2(0,1),0)+texelFetch(card,p+ivec2(1,1),0));}",ri=`uniform sampler2D a,b,oldC,oldD;uniform vec2 corner,was_,pick;uniform float gain,mine,rest_,size,room,made,stride_,lift;uniform vec3 e0,e1,side1,up1;uniform float half1;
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
}`,la=Ht[0]*Ht[1]*Ht[2];function cn(e,c,a){let{gl:o}=e,[r,D]=Vr,P=e.program(tt,Qn,"window"),k=e.program(tt,Or,"block"),q=e.program(Zn,Jn,"sprite"),i=e.program(tt,ri,"pack"),ie=e.program(tt,oi,"copy"),b=e.program(ei,ti,"light map"),R=e.program(tt,ai,"less"),u=4096,t=a.sizes.map((p,V)=>Math.ceil(a.counts[V]*p/u)*p),m=t.reduce((p,V)=>p+V,0),A=e.texture(o.TEXTURE_2D,o.RGBA8,u,m,0,{mips:!0}),I=e.texture(o.TEXTURE_2D,o.R16F,u,m),we=e.frame([[A],[I]]),ne=[1,2,3].map(p=>e.frame([[A,0,p]])),se=(p,V)=>{o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,A.id),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_BASE_LEVEL,p),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAX_LEVEL,V)};se(0,3);let h=a.sizes[0],n=e.texture(o.TEXTURE_2D,o.RGBA16F,h,h,0,{filter:o.NEAREST}),S=e.texture(o.TEXTURE_2D,o.R16F,h,h,0,{filter:o.NEAREST}),w=e.frame([[n],[S]]),E=e.texture(o.TEXTURE_2D,o.RGBA16F,h,h,0,{filter:o.NEAREST}),d=e.texture(o.TEXTURE_2D,o.R16F,h,h,0,{filter:o.NEAREST}),T=e.frame([[E],[d]]),z=e.texture(o.TEXTURE_2D,o.RGBA8,h,h),fe=e.texture(o.TEXTURE_2D,o.R16F,h,h),Le=e.frame([[z],[fe]]),O=e.texture(o.TEXTURE_2D,o.RGBA32F,98,la,0,{filter:o.NEAREST}),ee=e.texture(o.TEXTURE_3D,o.RGBA16F,r*Ht[0],r*Ht[1],D*Ht[2]),W=[],Y=[],G=[],C="",te=0,j=0,it=1,Z=[0,1,0],qe=[1,1,1],He=[];{let p=0;a.sizes.forEach((V,K)=>{let v=[],Q=Math.floor(u/V);for(let ke=0;ke<a.counts[K];ke++)v.push({key:"",x:ke%Q*V,y:p+Math.floor(ke/Q)*V,size:V,level:K,was:[0,0,0],seed:-1,stamp:-1,used:0,spin:0,looks:0,half:1,tone:[1,1,1],churn:0,turn:0,fresh:0});He.push(v),p+=t[K]})}let s=new Map,f=o.createVertexArray(),F=o.createBuffer(),x=1600,g=new Float32Array(16*x);o.bindVertexArray(f),o.bindBuffer(o.ARRAY_BUFFER,F),o.bufferData(o.ARRAY_BUFFER,g.byteLength,o.DYNAMIC_DRAW);for(let p=0;p<4;p++)o.enableVertexAttribArray(p),o.vertexAttribPointer(p,4,o.FLOAT,!1,64,p*16),o.vertexAttribDivisor(p,1);o.bindVertexArray(null);let B=(p,V,K)=>{let v=Math.imul(p,1597334677)^Math.imul(V,1812015801)^Math.imul(K+7,1798796415);return v=Math.imul(v^v>>>16,1246822519),v=Math.imul(v^v>>>13,1266489917),((v^v>>>16)>>>0)/4294967296};function J(p){let V=p%Ht[0]*r,K=Math.floor(p/Ht[0])%Ht[1]*r,v=Math.floor(p/Ht[0]/Ht[1])*D;o.enable(o.SCISSOR_TEST),o.scissor(V,K,r,r);for(let Q=0;Q<D;Q++){let ke=e.frame([[ee,v+Q]]);e.pass(k,ke,r*Ht[0],r*Ht[1],{seeds:O,lamp:Z,row:p,layer:Q,corner:[V,K]}),e.drop(ke)}o.disable(o.SCISSOR_TEST),Y[p]=te,G[p]=!0}let Se=24,pe=12,ge=40,xe=.55,oe=[[0,0],[1,1],[1,0],[0,1]],N=0,ve=[],ae=0,X,ze="",Ke=[],U=new Map,de={total:0,windows:0,filled:0,rays:0,blocks:0};return{stats:de,card:A,set churn(p){N=p},stale(p,V,K){Z=p,it=V,qe=K.map(v=>Math.max(1e-6,v*V)),te++,U.clear();for(let v of He)for(let Q of v)Q.stamp=-1;Y.fill(-1)},draw(p,V,K,v,Q,ke,Te,Ae,We,Oe,Qe,Ce=1){j++,de.filled=de.rays=de.blocks=0;let ot=Qe+"/"+(Oe.small??0)+"/"+(Oe.big??1);if(C!==ot){C=ot,s.clear(),U.clear(),X=void 0;for(let H of He)for(let _e of H)_e.key="",_e.stamp=-1;for(let H=0;H<la;H++){let _e=(H+.5)/la;W[H]=Nr(Qe*1e3+H,(Oe.small??0)+((Oe.big??1)-(Oe.small??0))*Math.pow(_e,2.5)),Y[H]=-1,G[H]=!1,o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,O.id),o.texSubImage2D(o.TEXTURE_2D,0,0,H,98,1,o.RGBA,o.FLOAT,W[H].data)}}let re=Math.atan2(-ke[6],ke[8]),Ee=Math.atan(Te[0]+Math.abs(Te[2]))+.05,Ne=2*Te[1]/K,Ye=512,Je=H=>(H%Ye+Ye)%Ye,Xe=[],$e=Math.ceil(We/Oe.apart),st=Oe.along??Oe.apart,et=Math.ceil(We/st),zt=Math.floor(Q[0]/st),Ve=Math.floor(Q[2]/Oe.apart);ve=Xe;let Nt=ot+"/"+Math.floor(zt/2)+"/"+Math.floor(Ve/2);if(Nt!==ze){ze=Nt,Ke=[];for(let H=-et-2;H<=et+2;H++)for(let _e=-$e-2;_e<=$e+2;_e++){let at=_(zt+H,Ve+_e,Oe,Je);at&&Ke.push({...at,key:at.u+","+at.v})}}for(let H of Ke){let{k:_e}=H,at=H.x-Q[0],yt=H.z-Q[2],pt=Math.hypot(at,yt);if(pt<Ae||pt>We)continue;let wt=W[_e],mt=.95+wt.tall*.5-Q[1]-pt*pt/12742,ct=Math.atan2(at,-yt),vt=Math.abs(Math.atan2(Math.sin(ct-re),Math.cos(ct-re))),De=vt<Ee+wt.half/pt,bt=vt<Ee+.45+wt.half/pt;if(!bt&&pt>ge)continue;let dt=Math.hypot(pt,mt),gt=2*wt.half/dt/Ne;if(gt<4||dt<wt.half*1.05)continue;let Ut=Math.min(1,Math.abs(mt)/dt*2.2),kt=wt.half+(wt.ball-wt.half)*Ut,rt=Math.max(kt,kt*dt/Math.sqrt(Math.max(dt*dt*.09,dt*dt-kt*kt)));Xe.push({key:H.key,mid:[at,mt,yt],r:pt,seed:_e,half:rt,fade:Math.min(1,Ae>.7?(pt-Ae)/(Ae*.22):(dt/wt.half-1.05)/.1)*Math.min(1,(We-pt)/8),px:bt?gt:Math.min(gt*.3,150),shown:De})}let Ct=[],Gt=He.map(H=>H.reduce((_e,at)=>Math.min(_e,at.used),1e9)),ko=(H,_e)=>{let at=a.sizes.findIndex((yt,pt)=>pt===a.sizes.length-1||H.px>a.sizes[pt+1]*1.15);if(!_e||_e.level<=at)return _e&&_e.level<at&&H.px>a.sizes[at]*.8?_e.level:at;for(let yt=at;yt<_e.level;yt++)if(Gt[yt]<(H.shown?j-1:j-1.5))return yt;return _e.level};for(let H of Xe){let _e=s.get(H.key),at=ko(H,_e);_e&&(_e.used=H.shown?j:j-.5,H.pane=_e);let yt=Math.hypot(...H.mid);if(!_e||_e.stamp!==te){Ct.push({o:H,need:(_e?6+H.px*.5:12+H.px)*(H.shown?1:.03)});continue}let pt=-(H.mid[0]*_e.was[0]+H.mid[1]*_e.was[1]+H.mid[2]*_e.was[2])/yt/Math.hypot(..._e.was),mt=Math.acos(Math.min(1,pt))*H.px*.12+(_e.level>at?4*(H.px/_e.size-1):0)+Math.abs(Math.log(yt/Math.hypot(..._e.was)))*H.px*.05+Math.abs(N-_e.churn)/(yt*Ne)*.3;mt>.5?Ct.push({o:H,need:mt*2.5*(H.shown?1:.03)}):H.shown&&_e.looks<(j-_e.fresh<90?pe:Se)&&Ct.push({o:H,need:(H.px/300+.5)/(4+_e.looks)*2,again:!0})}Ct.sort((H,_e)=>_e.need-H.need),ae=Ce>1?0:Math.max(0,ae-a.rays);let ut=Ce>1?a.rays*Ce:a.rays-ae,Ot=H=>{ut-=H,de.rays+=H,de.total+=H};if(X&&(X.stamp!==te||!s.has(X.key)||Ce>1)&&(X=void 0),X&&ut>0){let H=Math.min(X.across-X.at,Math.max(8,Math.ceil(ut/X.across)));me(X,T,X.at,H,v),X.at+=H,Ot(H*X.across),X.at>=X.across&&(y(X,E,d),X=void 0)}for(let{o:H,again:_e,need:at}of Ct){if(ut<=0)break;if(X?.key===H.key)continue;if(_e&&Ce>1&&de.rays>a.rays)break;let yt=ko(H,H.pane),pt=H.pane?.stamp===te,wt=!!_e||!!pt&&H.pane.level===yt&&at<14,mt=_e?H.pane.size:a.sizes[yt],ct=wt?mt/2:mt;if(X&&pt&&ct*ct>a.rays||!_e&&!H.pane&&!le(yt,H.shown))continue;let vt=U.get(H.key);vt||(vt=M(H,Q,Z,Oe,Je),U.set(H.key,vt));for(let rt of[H.seed,...vt.rows])Y[rt]!==te&&ut>0&&(J(rt),de.blocks++,ut-=3e4);if([H.seed,...vt.rows].some(rt=>Y[rt]!==te))break;let De=_e?H.pane.was.map(rt=>-rt):H.mid,bt=De.map(rt=>rt/Math.hypot(...De)),dt=Math.hypot(bt[0],bt[2]),gt=[-bt[2]/dt,0,bt[0]/dt],Ut=[gt[1]*bt[2]-gt[2]*bt[1],gt[2]*bt[0]-gt[0]*bt[2],gt[0]*bt[1]-gt[1]*bt[0]],kt={key:H.key,seed:H.seed,again:!!_e,s:mt,want:yt,seat:De,away:bt,side:gt,up:Ut,half:_e?H.pane.half:H.half,spin:((H.pane?.spin??0)+.618)%1,stamp:te,at:0,shown:H.shown,others:vt.list,across:ct,churn:N,pick:oe[(H.pane?.turn??0)%4],far:at>=14};if(Ce===1&&pt&&ct*ct>a.rays){X=kt;let rt=Math.min(ct,Math.max(8,Math.ceil(ut/ct)));me(kt,T,0,rt,v),kt.at=rt,Ot(rt*ct),rt>=ct&&(y(kt,E,d),X=void 0);continue}me(kt,w,0,ct,v),y(kt,n,S),Ot(ct*ct)}Ce===1&&ut<0&&(ae=-ut+0);for(let H of Xe)H.pane=s.get(H.key);ce(p,0,0,V,K,v,Q,ke,Te,H=>H.shown)},prepare(p){for(let V=0;V<la;V++)if(!G[V]){if(p--<=0)return!1;J(V)}return W.length>0},cast(p,V,K,v){let Q=0;for(let ke of Ke){let Te=W[ke.k],Ae=[ke.x-v.at[0],.95-v.at[1],ke.z-v.at[2]],We=Te.tall*.5,Oe=re=>re[0]*Ae[0]+re[1]*(Ae[1]+We)+re[2]*Ae[2],Qe=Oe(v.right),Ce=Oe(v.up),ot=Te.half*1.08;Q>=x||Math.abs(Qe)>v.half[0]+ot||Math.abs(Ce)>v.half[1]+ot||g.set([Qe,Ce,0,ot,...Ae,ke.k+.1],Q++*16)}o.bindFramebuffer(o.FRAMEBUFFER,p),o.viewport(0,0,V,V),o.enable(o.SCISSOR_TEST),o.scissor(0,K[0],V,K[1]),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT),Q&&(o.bindBuffer(o.ARRAY_BUFFER,F),o.bufferSubData(o.ARRAY_BUFFER,0,g,0,Q*16),o.bindVertexArray(f),b.use({raw:c,seeds:O,blocks:ee,right:v.right,upward:v.up,lamp:v.lamp,half_:v.half}),o.enable(o.BLEND),o.blendFunc(o.ONE,o.ONE),o.drawArraysInstanced(o.TRIANGLE_STRIP,0,4,Q),o.disable(o.BLEND),o.bindVertexArray(null)),o.disable(o.SCISSOR_TEST)},paint:ce,shade(p){let V=1;for(let K of ve){let v=W[K.seed],Q=K.mid[0]*p[0]+K.mid[1]*p[1]+K.mid[2]*p[2];if(Q<0)continue;let ke=Math.hypot((K.mid[0]-p[0]*Q)/v.R,(K.mid[1]-p[1]*Q)/v.tall*2,(K.mid[2]-p[2]*Q)/v.R),Te=Math.max(0,Math.min(1,(1-ke)/.45));V*=1-.88*Te*Te*(3-2*Te)}return V}};function _(p,V,K,v){let Q=v(p),ke=v(V),Te=.5+.28*Math.sin(Q*.0859+Math.sin(ke*.0491)*2)+.22*Math.sin(ke*.135+Q*.0245);if(B(Q,ke,1)>K.chance*Te*2)return;let Ae=K.along??K.apart,We=Math.floor(B(Q,ke,4)*la),Oe=W[We],Qe=(V+(K.rows?.5+.2*(B(Q,ke,3)-.5):.1+.8*B(Q,ke,3)))*K.apart;if(!(.95+Oe.tall>2.6&&Math.abs(Qe-16)<Oe.half*.8+1.1)&&!(Math.hypot(Qe-16,2.88-Oe.tall*.5)<Oe.half*1.3))return{u:Q,v:ke,k:We,x:(p+.1+.8*B(Q,ke,2))*Ae,z:Qe}}function M(p,V,K,v,Q){let ke=W[p.seed],Te=p.mid[0]+V[0],Ae=p.mid[2]+V[2],We=ke.tall*.5,Oe=Math.hypot(K[0],K[2]),Qe=Math.max(.03,K[1]),Ce=Math.min(26,(4.9-Math.min(We,1))*Oe/Qe)+1,ot=v.along??v.apart,re=4.2,Ee=Te+K[0]/Math.max(Oe,.001)*Ce,Ne=Ae+K[2]/Math.max(Oe,.001)*Ce,Ye=[];for(let $e=Math.floor((Math.min(Te,Ee)-re)/ot);$e<=(Math.max(Te,Ee)+re)/ot;$e++)for(let st=Math.floor((Math.min(Ae,Ne)-re)/v.apart);st<=(Math.max(Ae,Ne)+re)/v.apart;st++){let et=_($e,st,v,Q);if(!et)continue;let zt=W[et.k],Ve=[et.x-Te,zt.tall*.5-We,et.z-Ae],Nt=Ve[0]*K[0]+Ve[1]*K[1]+Ve[2]*K[2];if(Nt<.15||Math.hypot(Ve[0],Ve[2])<.02)continue;let Ct=Math.hypot(Ve[0]-K[0]*Nt,Ve[1]-K[1]*Nt,Ve[2]-K[2]*Nt),Gt=ke.half+zt.half-Ct;Gt<.25||Ye.push({hit:Math.min(Gt,2*Math.min(ke.half,zt.half))*Math.min(1,zt.half/ke.half),k:et.k,at:[Ve[0],0,Ve[2]]})}Ye.sort(($e,st)=>st.hit-$e.hit);let Je=Ye.slice(0,4),Xe=new Float32Array(16);return Je.forEach(($e,st)=>Xe.set([...$e.at,$e.k+1],st*4)),{rows:Je.map($e=>$e.k),list:Xe}}function le(p,V){for(;p<a.sizes.length;p++){let K=He[p].reduce((v,Q)=>Q.used<v.used?Q:v);if(K.used<(V?j:j-.5))return K}}function me(p,V,K,v,Q){o.enable(o.SCISSOR_TEST),o.scissor(0,K,p.across,v);let ke=[0,W[p.seed].tall*.5,0];e.pass(P,V,p.across,p.across,{...Q,raw:c,seeds:O,blocks:ee,eye:ke.map((Te,Ae)=>Te-p.seat[Ae]),mid:ke,side:p.side,upward:p.up,away:p.away,others:p.others,corner:[0,0],card:[p.s,p.s],pick:p.across<p.s?p.pick:[0,0],stride_:p.s/p.across,churn:p.churn,half_:p.half,spin:p.spin,row:p.seed,steps:a.steps}),o.disable(o.SCISSOR_TEST)}function y(p,V,K){let v=s.get(p.key),Q=p.want,ke=p.across<p.s,Te=v&&v.stamp===te&&!p.far?{x:v.x,y:v.y,size:v.size,was:v.was,half:v.half,churn:v.churn}:void 0;if(ke&&(!Te||v.size!==p.s))return;if(!ke&&(!v||v.level!==Q)){let Ce=le(Q,p.shown);if(Ce)v&&(v.key="",v.used=0,v.stamp=-1),Ce.key&&s.delete(Ce.key),Ce.key=p.key,s.set(p.key,Ce),v=Ce;else if(!v)return}v=v,o.enable(o.SCISSOR_TEST),Te&&(o.scissor(0,0,Te.size,Te.size),e.pass(ie,Le,Te.size,Te.size,{card:A,deep:I,from:[Te.x,Te.y]}));let Ae=v.size,We=Te?v.looks:0,Oe=Te?ke?p.again?Math.floor(We/4)/(Math.floor(We/4)+1):.55:.6:0,Qe=Te?ke?p.again?1:.94:.6:0;v.looks=ke?Math.min(Se,We+1):4,v.turn++,p.again||(v.fresh=Te?j:0),v.half=p.half,v.was=p.seat.map(Ce=>-Ce),v.seed=p.seed,v.stamp=te,v.tone=qe,v.churn=p.churn,v.used=p.shown?j:j-.5,v.spin=p.spin,o.scissor(v.x,v.y,Ae,Ae),e.pass(i,we,u,m,{a:V,b:K,oldC:z,oldD:fe,corner:[v.x,v.y],gain:it,size:Ae,made:ke?1:p.s/Ae,stride_:ke?2:1,pick:p.pick,lift:Te?(p.churn-Te.churn)*xe:0,room:h,mine:Oe,rest_:Qe,was_:Te?[Te.size,Te.half]:[1,1],e0:Te?Te.was:[0,0,1],e1:v.was,side1:p.side,up1:p.up,half1:p.half});for(let Ce=1;Ce<4;Ce++)se(Ce-1,Ce-1),o.scissor(v.x>>Ce,v.y>>Ce,Ae>>Ce,Ae>>Ce),e.pass(R,ne[Ce-1],u>>Ce,m>>Ce,{card:A});se(0,3),o.disable(o.SCISSOR_TEST),de.filled++}function ce(p,V,K,v,Q,ke,Te,Ae,We,Oe){let Qe=2*We[1]/Q,Ce=ve.filter(re=>Oe(re)&&re.pane&&re.pane.key===re.key&&re.pane.seed>=0).sort((re,Ee)=>Ee.r-re.r).slice(-x),ot=0;for(let re of Ce){let Ee=re.pane;g.set([...re.mid,Math.max(re.half,Ee.half),...Ee.was,re.fade,Ee.x,Ee.y,Ee.size,-Ee.half,...Ee.stamp===te?[1,1,1]:qe.map((Ne,Ye)=>Ne/Ee.tone[Ye]),Ee.stamp===te?(N-Ee.churn)*xe:0],ot++*16)}V||(de.windows=Ce.length),o.bindFramebuffer(o.FRAMEBUFFER,p),o.viewport(V,K,v,Q),o.enable(o.SCISSOR_TEST),o.scissor(V,K,v,Q),o.clearColor(0,0,0,1),o.clear(o.COLOR_BUFFER_BIT),o.disable(o.SCISSOR_TEST),Ce.length&&(o.bindBuffer(o.ARRAY_BUFFER,F),o.bufferSubData(o.ARRAY_BUFFER,0,g,0,ot*16),o.bindVertexArray(f),q.use({...ke,seeds:O,blocks:ee,eye:Te,aim:Ae,lens:We,card:A,deep:I,atlas:[u,m],gain:it,pixel:Qe}),o.enable(o.BLEND),o.blendFuncSeparate(o.ONE,o.SRC_ALPHA,o.ZERO,o.SRC_ALPHA),o.drawArraysInstanced(o.TRIANGLE_STRIP,0,4,ot),o.disable(o.BLEND),o.bindVertexArray(null))}}var ni={sun:23,azimuth:-76,cover:.5,cirrus:.6,mist:.2,rays:.6,crisp:1,speed:.012,level:3.83,sheet:1,flash:1,stir:1,banks:.7,wind:8.5,swell:1.8,wings:1,halo:1},ii={ultra:{wisps:2048,map:2048,haze:{grid:[192,108,40],looks:4},bank:26,reach:[24,30],windows:{sizes:[1024,512,256,128,64],counts:[8,32,96,192,1024],rays:3e5,steps:170},refine:2,stride:.72,beams:14,grid:1,steps:280,probe:[2048,1024],probeSteps:96,layers:80,most:9e6},high:{wisps:2048,map:2048,haze:{grid:[160,90,32],looks:4},bank:18,reach:[24,30],windows:{sizes:[1024,512,256,128,64],counts:[8,32,96,192,1024],rays:12e4,steps:130},refine:2,stride:1,beams:9,grid:2,steps:210,probe:[1536,768],probeSteps:72,layers:64,most:42e5},eco:{wisps:1024,map:1024,haze:{grid:[112,63,24],looks:3},bank:13,reach:[9,12],windows:{sizes:[256,128,64],counts:[48,128,1024],rays:44e3,steps:100},refine:3,stride:1.7,beams:7,grid:2,steps:150,probe:[1024,512],probeSteps:48,layers:8,most:16e5},lite:{wisps:1024,map:1024,haze:{grid:[80,45,24],looks:2},bank:9,reach:[9,12],windows:{sizes:[256,128,64],counts:[32,96,768],rays:24e3,steps:80},refine:3,stride:2.4,beams:5,grid:3,steps:130,probe:[768,384],probeSteps:36,layers:4,most:11e5}},za=e=>.2126*e[0]+.7152*e[1]+.0722*e[2],Bo=(e,c,a)=>{let o=Math.max(0,Math.min(1,(a-e)/(c-e)));return o*o*(3-2*o)};function Oa(e,c="high"){for(let L of["EXT_color_buffer_float","OES_texture_float_linear"])e.getExtension(L);let a=Fr(e),o=ii[c],r=()=>{e.disable(e.DEPTH_TEST),e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.depthMask(!1),e.colorMask(!0,!0,!0,!0),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1);for(let L=0;L<12;L++)e.bindSampler(L,null)};r();let D=a.program(tt,Wr,"air"),P=a.program(tt,an,"march"),k=a.program(tt,rn,"steady"),q=a.program(tt,nn,"probe"),i=a.program(tt,sn,"whole"),ie=a.program(tt,wr,"soft clouds"),b=a.program(tt,Ha+`uniform sampler2D air;out vec4 o;void main(){vec3 s=vec3(0.);float w=0.;float up=gl_FragCoord.x<1.?1.:-1.;
for(int i=0;i<8;i++)for(int j=0;j<16;j++){float y=(float(i)+.5)/8.;s+=y*textureLod(air,vec2((float(j)+.5)/16.,.5+.5*up*sqrt(y)),0.).rgb;w+=y;}o=vec4(s/w,1.);}`),{raw:R,ice:u,bake:t}=qr(a),m=Ur(a,R,u,Cr[c]),A=a.texture(e.TEXTURE_2D,e.RGBA16F,256,256,0),I=a.frame([[A]]);e.bindTexture(e.TEXTURE_2D,A.id),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT);let we=a.texture(e.TEXTURE_2D,e.RGBA32F,2,1,0,{filter:e.NEAREST}),ne=a.frame([[we]]),se=new Float32Array(8),h={...ni},n="valley",S=[.5,7.5],w=[0,0,0],E=0,d=0,T=0,z={sun:[0,1,0],lamp:[0,1,0],low:[1,1,1],high:[1,1,1],up:[0,0,0],down:[0,0,0],night:0,gain:.5};function fe(){let L=h,ue=Math.PI/180,Me=L.sun*ue,Re=L.azimuth*ue,ye=[Math.cos(Me)*Math.sin(Re),Math.sin(Me),-Math.cos(Me)*Math.cos(Re)],nt=Math.max(.3,Math.min(.8,-Me*1.6)),At=[Math.cos(nt)*Math.sin(Re),Math.sin(nt),-Math.cos(nt)*Math.cos(Re)],Tt=L.sun>-4.5,$t=.3*Bo(-4,-11,L.sun),Bt=Tt?20*Bo(-4.4,-1.2,L.sun):$t;z.sun=ye,z.lamp=Tt?ye:At,z.night=Bo(-3,-11,L.sun);let Zt=Bo(17,6,L.sun),It=Tt?[1+.08*Zt,1-.02*Zt,1-.26*Zt]:[.62,.84,1.24],Jt=jt=>Ir(z.lamp[1],jt,L.mist).map((zo,Ao)=>zo*Bt*It[Ao]);z.low=Jt(1.6),z.high=Jt(6.5),r(),a.pass(D,I,256,256,{lampA:ye,lampB:At,powerA:L.sun>-19?20:0,powerB:$t,mist:L.mist,altitude:Math.max(.02,L.level)}),a.pass(b,ne,2,1,{air:A}),e.readPixels(0,0,2,1,e.RGBA,e.FLOAT,se);let To=z.lamp[1],Pt=Et[n].deck.open>1?.25:.7,Ue=za(se),ht=Bo(9,1,L.sun)*Bo(-9,-2,L.sun),Rt=[1+.13*ht,1-.1*ht,1+.07*ht];z.up=[0,1,2].map(jt=>(se[jt]*.62+Ue*.38)*Rt[jt]+6e-4*z.night),z.down=[0,1,2].map(jt=>se[4+jt]*(1-Pt*.6)+Pt*(z.low[jt]*.0796*1.5*Math.max(.01,To)+z.up[jt]*.42));let io=za(z.high)*.0796*1.2+za(z.up)*.5;z.gain=.7/Math.pow(Math.max(io,za(z.up)*6,1e-4),.8)*(1-.62*z.night)*(1+.75*(Et[n].roof??0))}let Le=[0,90],O=jr(a),ee=Qr(a,Fo,o.haze),W=tn(a,o.wisps),Y=o.map,G=512,C=24,te=[0,1].map(()=>{let L=a.texture(e.TEXTURE_2D,e.RGBA16F,Y,Y,0,{mips:!0});return{t:L,f:a.frame([[L]])}}),j=a.texture(e.TEXTURE_2D,e.RGBA16F,G,G,0,{mips:!0}),it=a.frame([[j]]),Z=0,qe,He,s=0,f=0,F=[0,0],x="",g=L=>{let ue=z.lamp,Me=Math.max(.06,ue[1]),Re=Math.hypot(ue[0],Me,ue[2]),ye=[ue[0]/Re,Me/Re,ue[2]/Re],nt=Math.hypot(ye[0],ye[2])||1e-4,At=[-ye[2]/nt,0,ye[0]/nt],Tt=[-ye[1]*At[2],nt,ye[1]*At[0]],$t=[C,C*ye[1]+2.6*nt+.4],Bt=[L[0],2.2,L[2]],Zt=(Pt,Ue)=>{let ht=2*Ue/Y;return Math.round((Pt[0]*Bt[0]+Pt[1]*Bt[1]+Pt[2]*Bt[2])/ht)*ht},It=Zt(At,$t[0]),Jt=Zt(Tt,$t[1]),To=ye[0]*Bt[0]+ye[1]*Bt[1]+ye[2]*Bt[2];return{at:[0,1,2].map(Pt=>At[Pt]*It+Tt[Pt]*Jt+ye[Pt]*To),right:At,up:Tt,lamp:ye,half:$t,eye:L}};function B(L,ue){if(!ce()||!_||!U.prepare(le>99?999:me?16:6))return;let Me=qe;if((!Me||Me.lamp.some((Tt,$t)=>Math.abs(Tt-J($t))>1e-5)||Math.hypot(L[0]-Me.eye[0],L[2]-Me.eye[2])>2)&&!He&&(He=g(L),s=0),He){let Tt=Me&&!me?Y/8:Y;U.cast(te[1-Z].f,Y,[s,Tt],He),s+=Tt,s>=Y&&(Z=1-Z,qe=He,He=void 0,a.mips(te[Z].t))}let ye=80/G,nt=Math.round(L[0]/ye)*ye,At=Math.round(L[2]/ye)*ye;(!x||Math.hypot(nt-F[0],At-F[1])>3)&&(x="x",F=[nt,At],U.cast(it,G,[0,G],{at:[nt,0,At],right:[1,0,0],up:[0,0,1],lamp:[0,1,0],half:[40,40]}),a.mips(j)),qe&&(f=Math.min(1,f+(ue>0?ue*1.5:1)))}let J=L=>{let ue=z.lamp,Me=Math.max(.06,ue[1]);return[ue[0],Me,ue[2]][L]/Math.hypot(ue[0],Me,ue[2])},Se=()=>h.rays*(.022+.16*h.mist)*(ce()?n==="angels"?.55:1:.4)*(.3+.7*Bo(1,3,h.level)),pe=[1,0,0,0,1,0,0,0,1],ge=[1,1,0,0],xe=gr(3),oe=1,N=1,ve=0,ae={bankNoise:R,banks:new Float32Array(16),bankWay:new Float32Array(16),bankLamp:[0,1,0],bankSun:[0,0,0],bankSky:[0,0,0],bankMore:[o.bank,0,15,0]};function X(L){let ue=xe.near(w[0],Array.from(L),h.banks),Me=z.gain,Re=z.high.map((ye,nt)=>(ye+z.low[nt])*.5*.0796*2*Me*(.25+.75*lo));for(let ye=0;ye<4;ye++)ue.way[ye*4+3]*=oe;ae.banks=ue.banks,ae.bankWay=ue.way,ae.bankLamp=z.lamp,ae.bankSun=Re,ae.bankSky=z.up.map((ye,nt)=>(ye*.75+z.down[nt]*.25)*Me),ae.bankMore=[o.bank,E%4e3,15,ve=(ve+.618034)%1],N=h.banks>0?1-(1-ue.shade)*oe:1}let ze=[0,0,0],Ke=o.reach,U=cn(a,R,o.windows),de=!0,_=!1,M=7,le=10,me=0,y=()=>de&&!!Et[n].scatter,ce=()=>y()&&!!Et[n].scatter.alone,p,V,K=()=>(h.cover-.5)*.55,v={wallAt:new Float32Array(12),wallU:new Float32Array(12),wallV:new Float32Array(12),wallEye:[0,0,0]},Q;function ke(){return{shape:m.shape,light:m.light,cap:m.cap,raw:R,ice:u,air:A,swell:K(),lamp:z.lamp[1]<.012?[z.lamp[0],.012,z.lamp[2]]:z.lamp,sunLow:z.low,sunHigh:z.high,skyUp:z.up,skyDown:z.down,mist:h.mist,time:E,crisp:h.crisp,rays:h.rays,cirrus:h.cirrus*(1-.95*Math.min(1,Et[n].wings??0)),night:z.night,roof:Et[n].roof??0,halo:(Et[n].halo??0)*Math.min(1,h.cirrus*1.6),ceiling:Et[n].upper?.level??99,vary:.11,fall:Et[n].fall??0,zone:Le,ends:y()?Ke:[62,90],stride:o.stride,beams:o.beams,refine:o.refine,mood:m.mood,sheet:Math.min(1,Et[n].sheet*h.sheet),bolt:Ae,iceDrift:[-d*.01,d*.003],layerY:S,waves:O.slope,lost:O.lost,blow:O.blow,seaWind:h.wind,seaAt:O.at(32/2+w[0]+ze[0],32/2+w[2]+ze[2]),sunMap:te[Z].t,topMap:j,mapAt:qe?.at??[0,0,0],mapRight:qe?.right??[1,0,0],mapUp:qe?.up??[0,0,1],mapLamp:qe?.lamp??[0,1,0],mapHalf:qe?.half??[1,1],mapOn:f,mapKind:ce()?1:0,topAt:F,topHalf:40,...v,wingArt:W.picture,wingTime:d,ringed:Et[n].halo?0:Math.min(1,.15+(Et[n].wings??0))*h.halo*(1-z.night)*Math.min(1,h.cirrus*1.7),...W.near(ot(ze),(Et[n].wings??0)*h.wings),...ee.values(pe,ge,0)}}let Te=[],Ae=[0,0,0,0],We=5,Oe=99,Qe=!1;function Ce(L){if(!Te.length||h.flash<=0||L<=0){(!Te.length||h.flash<=0)&&(Ae=[0,0,0,0]);return}if(Oe+=L,We-=L,We<0){let Re=Te[Math.floor(Math.random()*Te.length)],ye=()=>Math.random()*2-1;Ae=[Re[0]+ye()*1.6,Re[1]+ye()*1.4,Re[2]+ye()*1.6,0],Oe=0,Qe=Math.random()<.5,We=4+Math.random()*9}let ue=Re=>Re<0?0:Math.min(1,Re/.05)*Math.exp(-Re*5.5),Me=ue(Oe)+(Qe?.6*ue(Oe-.55):0);Ae=[Ae[0],Ae[1],Ae[2],Me<.004?0:Me*h.flash*1.5/z.gain]}let ot=L=>[32/2+w[0]+L[0],h.level+w[1]+L[1],32/2+w[2]+L[2]],re,Ee,Ne=12,Ye={1:[[0,0]],2:[[0,0],[1,1],[1,0],[0,1]],3:[[1,1],[2,0],[0,2],[2,2],[0,0],[1,2],[2,1],[0,1],[1,0]],4:[0,10,2,8,5,15,7,13,1,11,3,9,4,14,6,12].map(L=>[L%4,L>>2]),5:Array.from({length:25},(L,ue)=>{let Me=ue*16%25;return[Me%5,Math.floor(Me/5)]})},Je=0,Xe=0,$e,st,et=0,zt=!0,Ve,Nt=(L,ue,Me)=>{let Re=a.texture(e.TEXTURE_2D,e.RGBA16F,L,ue),ye=a.texture(e.TEXTURE_2D,e.RG16F,L,ue,0,{filter:Me});return{color:Re,range:ye,frame:a.frame([[Re],[ye]])}},Ct=L=>({grid:L,order:Ye[L],small:Nt(Math.ceil(Je/L),Math.ceil(Xe/L),e.NEAREST),full:[Nt(Je,Xe,e.NEAREST),Nt(Je,Xe,e.NEAREST)],flip:0,count:0}),Gt=L=>{if(L)for(let ue of[L.small,...L.full])a.free(ue.color,ue.range),a.drop(ue.frame)};function ko(L,ue){if(!(L===Je&&ue===Xe)){Gt($e),Gt(st);for(let Me of ut)a.free(Me.color,Me.range),a.drop(Me.frame);ut=[],st=void 0,Je=L,Xe=ue,et=0,$e=Ct(o.grid),a.free(p),a.drop(V),p=V=void 0,a.free(re),a.drop(Ee),re=a.texture(e.TEXTURE_2D,e.RGBA16F,L,ue),Ee=a.frame([[re]])}}let ut=[],Ot=0,H=!1,_e=0,at=99,yt=!1;function pt(L){ko(L.width,L.height);let ue=zt&&!Te.length&&!(y()&&(Et[n].scatter.alone||Ke[1]<=Ne));ue!==yt&&(yt=ue,et=0),ue&&!st&&(st=Ct(o.grid===3?5:o.grid*2));let Me=ot(L.eye),Re=Array.from(L.lens),ye=Array.from(L.aim);ze=L.eye,pe=ye,ge=Re;let nt={...ke(),...Q,wallEye:Array.from(L.eye)},At=Se();ze=[0,0,0];let Tt=Ve?[0,1,2].map(Ue=>Me[Ue]-Ve.eye[Ue]):[0,0,0];Ve&&Math.hypot(...Tt)>1.5&&(et=0),_e=(Ve?ye.reduce((Ue,ht,Rt)=>Ue+Math.abs(ht-Ve.aim[Rt]),0)+Re.reduce((Ue,ht,Rt)=>Ue+Math.abs(ht-Ve.lens[Rt]),0):9)<1e-6?_e+1:0;function Bt(Ue,ht,Rt,io=!1,jt){let zo=Ue.order.length,Ao=Ue.order[Ue.count%zo],Vo=Math.ceil(Je/Ue.grid),vo=Math.ceil(Xe/Ue.grid),Eo=Ue.full[Ue.flip],l=Ue.full[1-Ue.flip];return a.pass(P,Ue.small.frame,Vo,vo,{...nt,zone:ht,eye:Me,aim:ye,lens:Re,lensSize:[Je,Xe],grid:[Ue.grid,Ue.grid],offset:Ao,spin:(Math.floor(Ue.count/zo)*.61803399+Ue.count%zo*.7548777)%1,steps:o.steps,pixel:2*Re[1]/Xe,hide:jt&&Rt?1:0,front:jt??Eo.color,before:Eo.color,beforeRange:Eo.range}),a.pass(k,l.frame,Je,Xe,{fresh:Ue.small.color,range:Ue.small.range,old:Eo.color,oldRange:Eo.range,lensSize:[Je,Xe],small:[Vo,vo],grid:Ue.grid,offset:Ao,aim:ye,lens:Re,wasAim:io?ye:Ve?.aim??ye,wasLens:io?Re:Ve?.lens??Re,step_:io?[0,0,0]:Tt,trust:Rt,still:Math.min(1,_e/6),leak:.024/(Ue.grid*Ue.grid)}),Ue.flip=1-Ue.flip,Ue.count++,l.color}At>0&&((!Ve||!et)&&ee.reset(),ee.draw({...nt,...ee.values(ye,Re,At),beam:void 0},Me,ye,Re),Object.assign(nt,ee.values(ye,Re,At)));let Zt=ce(),It=Zt?$e.full[$e.flip].color:Bt($e,ue?[0,Ne]:Le,et),Jt=It;if(ue){Jt=Bt(st,[Ne,90],et,!1,It),at=(Ve&&et?Math.max(...[6,7,8].map(Rt=>Math.abs(ye[Rt]-Ve.aim[Rt])))/(2*Re[1]/Xe):0)>.35||!et?0:at+1;let ht=!et||at<20?Math.max(1,Math.round(st.grid*st.grid/(o.grid*o.grid))):1;for(let Rt=1;Rt<ht;Rt++)Jt=Bt(st,[Ne,90],1,!0,It)}let To=y();To&&(p||(p=a.texture(e.TEXTURE_2D,e.RGBA16F,Je,Xe,0,{filter:e.NEAREST}),V=a.frame([[p]])),_||(_=!0,U.stale(nt.lamp,z.gain,z.high.map((Ue,ht)=>Ue*.072+z.up[ht]*.45)),me=6),U.churn=T,U.draw(V,Je,Xe,nt,Me,ye,Re,Zt?.6:Ke[0],92,Et[n].scatter,M,et&&!me?1:le),me&&me--),X(L.eye);let Pt=ae.banks[3]>0;if(Pt){let Ue=Math.ceil(Je/2),ht=Math.ceil(Xe/2);ut.length||(ut=[0,1,2].map(()=>Nt(Ue,ht,e.NEAREST)),H=!1),a.pass(ie,ut[2].frame,Ue,ht,{...ae,bankMore:[o.bank*2.2,ae.bankMore[1],ae.bankMore[2],ae.bankMore[3]],bankEye:L.eye,aim:ye,lens:Re,lensSize:[Ue,ht]});let Rt=ut[Ot],io=ut[1-Ot];a.pass(k,io.frame,Ue,ht,{fresh:ut[2].color,range:ut[2].range,old:Rt.color,oldRange:Rt.range,lensSize:[Ue,ht],small:[Ue,ht],grid:1,offset:[0,0],aim:ye,lens:Re,wasAim:Ve?.aim??ye,wasLens:Ve?.lens??Re,step_:Tt,trust:H?et:0,still:Math.min(1,_e/6),leak:0}),Ot=1-Ot}return H=Pt,a.pass(i,Ee,Je,Xe,{...nt,soft:Pt?ut[Ot].color:It,softs:Pt?1:0,views:Zt?0:1,herd:p??It,herds:To?1:0,view:It,card:Jt,cards:ue?1:0,eye:Me,aim:ye,lens:Re,lensSize:[Je,Xe],pixel:2*Re[1]/Xe,gain:z.gain}),et=1,Ve={aim:ye,lens:Re,eye:Me},Me}let[wt,mt]=o.probe,ct=[0,1,2].map(()=>{let L=a.texture(e.TEXTURE_2D,e.RGBA16F,wt,mt,0,{mips:!0,aniso:4});return e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),{t:L,f:a.frame([[L]])}}),vt=[0,1,2],De=-1,bt=1,dt=!1,gt={},Ut=!0,kt=64,rt=Math.round(mt*.75),Xt,ta;function Mo(){if(Xt||(Xt=a.texture(e.TEXTURE_2D,e.RGBA16F,rt*4,rt),ta=a.frame([[Xt]])),ce()&&_){let L=ot([0,0,0]),ue=ke();for(let Me=0;Me<4;Me++){let Re=Me*Math.PI/2,ye=Math.cos(Re),nt=Math.sin(Re);U.paint(ta,Me*rt,0,rt,rt,ue,L,[ye,0,nt,0,1,0,-nt,0,ye],[1,1.4,0,0],()=>!0)}}else e.bindFramebuffer(e.FRAMEBUFFER,ta),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT);return{herd:Xt,herds:ce()?1:0}}function fa(L){let ue=Ut?.25:3;if(bt+=L/ue,bt>=1&&dt&&(vt=[vt[1],vt[2],vt[0]],dt=!1,bt=0,Ut=!1),De<0&&!dt&&(gt={...ke(),...Mo(),ends:[62,90],eye:ot([0,0,0]),size:[wt,mt],gain:z.gain,steps:o.probeSteps,stride:o.stride*1.8,pixel:Math.PI/mt*1.2},De=0),De>=0){let Me=Math.min(kt-De,Math.max(1,Math.ceil(kt*L/(ue*.8))));e.enable(e.SCISSOR_TEST),e.scissor(De*wt/kt,0,Me*wt/kt,mt),a.pass(q,ct[vt[2]].f,wt,mt,gt),e.disable(e.SCISSOR_TEST),De+=Me,De>=kt&&(De=-1,dt=!0,a.mips(ct[vt[2]].t))}}function ma(){for(let L=0;L<2;L++)De=0,gt={...ke(),...Mo(),ends:[62,90],eye:ot([0,0,0]),size:[wt,mt],gain:z.gain,steps:o.probeSteps,stride:o.stride*1.8,pixel:Math.PI/mt*1.2},a.pass(q,ct[vt[2]].f,wt,mt,gt),a.mips(ct[vt[2]].t),vt=[vt[1],vt[2],vt[0]];De=-1,dt=!1,bt=1,Ut=!1}let _a=a.texture(e.TEXTURE_2D,e.RGBA32F,1,1,0,{filter:e.NEAREST}),Ra=a.frame([[_a]]),La=a.program(tt,"uniform sampler3D light;uniform vec3 at;out vec4 o;void main(){o=textureLod(light,at,0.);}"),no=e.createBuffer();e.bindBuffer(e.PIXEL_PACK_BUFFER,no),e.bufferData(e.PIXEL_PACK_BUFFER,16,e.STREAM_READ),e.bindBuffer(e.PIXEL_PACK_BUFFER,null);let Yt=null,lo=1,co=1,No=11,Po=new Float32Array(4);function Sa(L){if(ce())co=U.shade(z.lamp);else if(Yt)e.clientWaitSync(Yt,0,0)!==e.TIMEOUT_EXPIRED&&(e.bindBuffer(e.PIXEL_PACK_BUFFER,no),e.getBufferSubData(e.PIXEL_PACK_BUFFER,0,Po),e.bindBuffer(e.PIXEL_PACK_BUFFER,null),e.deleteSync(Yt),Yt=null,co=Math.exp(-(1/Math.max(.02,Po[0])-1)/6*9));else if(++No>=12){No=0;let ue=ot([0,0,0]);a.pass(La,Ra,1,1,{light:m.light,at:[ue[0]/32,ue[1]/8,ue[2]/32]}),e.bindBuffer(e.PIXEL_PACK_BUFFER,no),e.readPixels(0,0,1,1,e.RGBA,e.FLOAT,0),e.bindBuffer(e.PIXEL_PACK_BUFFER,null),Yt=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0)}lo+=(co-lo)*(1-Math.exp(-1.6*L))}let ho=48,qo=()=>({lamp:z.lamp,thick:ho,swell:K(),raw:R}),Wt=!1,Qt=!1;return{gl:e,g:a,light:z,compiled:a.compiled,begin(){Qt||(Qt=!0,r(),t(6),W.bake(),fe())},tier:c,plan:o,light0(){this.begin(),r(),fe()},get kind(){return n},get weather(){return h},get shade(){return lo*N},get way(){return ae},set walls(L){Q=void 0,L.length&&(Q={wallAt:new Float32Array(12),wallU:new Float32Array(12),wallV:new Float32Array(12),wallEye:[0,0,0]},L.slice(0,3).forEach((ue,Me)=>{let Re=ye=>{let nt=ye[0]*ye[0]+ye[1]*ye[1]+ye[2]*ye[2];return ye.map(At=>At/nt)};Q.wallAt.set([...ue.at,ue.round?2:1],Me*4),Q.wallU.set(Re(ue.u),Me*4),Q.wallV.set(Re(ue.v),Me*4)}))},set calm(L){oe=L},get flash(){return Ae[3]*z.gain},test(L){Ae=L},get uniforms(){return ke()},get picture(){return re},get range(){return $e?.full[$e.flip].range},get size(){return[Je,Xe]},get probe(){return{a:ct[vt[0]].t,b:ct[vt[1]].t,mix:Math.min(1,bt)}},grow(L,ue=7,Me){this.begin(),r(),n=L,f=0,qe=He=void 0,x="",M=ue,_=!1,me=6;let Re=Dr(L,ue,Me);return m.build(Re),Te=Re.hearts,Ae=[0,0,0,0],We=4,S=[Math.max(.02,Math.min(Re.low,Re.deck.open<1.5?Re.deck.level-Re.deck.thick:9)-.35),Math.min(8-.03,Re.top+.35)],fe(),m.relight(),m.shine(qo(),999),et=0,Ut=!0,De=-1,dt=!1,bt=1,ma(),Ut=ce(),Re},set(L){let ue=h;h={...h,...L},["sun","azimuth","cover","mist","level"].some(Me=>ue[Me]!==h[Me])&&(Wt=!0),["sun","azimuth","cover","mist","level","cirrus","rays","crisp","sheet","wings","halo"].some(Me=>ue[Me]!==h[Me])&&(Ut=!0,De=-1)},draw(L,ue,Me=.016){r(),Wt&&m.done&&(fe(),m.relight(),_=!1,Wt=!1),m.shine(qo(),o.layers),Ce(ue),E+=ue,d+=ue*Math.min(2,h.speed/.012),T+=ue*h.stir*.006,w[0]=(w[0]+ue*h.speed)%2048,w[1]=.035*Math.sin(w[0]*1.9)+.02*Math.sin(w[0]*4.3),w[2]=.2*Math.sin(w[0]*.27);let Re;return O.tune(h.wind,28,h.swell),O.run(E,ue),B(ot([0,0,0]),ue),L&&(Re=pt(L)),fa(Me),Sa(Me),Re},ballNow(){r(),ma()},set rush(L){le=L},set reach(L){Ke=L,et=0},get herds(){return de},set herds(L){de=L,et=0},get windows(){return U.stats},recipe(L){r(),t(L)},set zone(L){Le=L,et=0},get cards(){return zt},set cards(L){zt=L,et=0},reset(){et=0},dispose(){a.dispose()}}}var si=`
uniform sampler2D probeA,probeB;uniform float probeMix;
vec3 atmosphereSoft(vec3 d,float lod){
d=normalize(d);vec2 uv=vec2(atan(d.x,-d.z)*.15915494+.5,.5+.5*sign(d.y)*sqrt(abs(d.y)));
return mix(textureLod(probeA,uv,lod),textureLod(probeB,uv,lod),probeMix).rgb;
}
vec3 atmosphere(vec3 d){return atmosphereSoft(d,0.);}
`,un=yr+`
uniform float bankScale;
vec4 bankSeen(vec3 world){vec3 v=world-cameraPosition;float l=length(v);return bankOver(cameraPosition*bankScale,v/l,l*bankScale,fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));}
vec3 bankMist(vec3 c,vec3 world){if(banks[0].w<=0.)return c;vec4 b=bankSeen(world);
#ifndef TONE_MAPPING
b.rgb=b.rgb/(1.+.55*b.rgb);
#endif
return c*b.a+b.rgb;}
`;async function pn(e,c={}){let a=e.getContext(),o=c.scale??.012,r=Oa(a,c.tier),D=c.kind??"valley";async function P(w){e.resetState();for(let E=0;(E=w.compiled())<1;)c.progress?.(E),await new Promise(d=>setTimeout(d,40));c.progress?.(1)}await P(r),r.grow(D),e.resetState();let k=0,q=[],i=()=>q.map(w=>({at:w.at.map(E=>E*o),u:w.u.map(E=>E*o),v:w.v.map(E=>E*o),round:w.round})),ie=()=>{let w=new pr;return w.colorSpace=aa,w},b=ie(),R=ie(),u=ie(),t=new ir(null,1,1,1);t.colorSpace=aa;let m={bankNoise:{value:t},banks:{value:new Float32Array(16)},bankWay:{value:new Float32Array(16)},bankLamp:{value:new Be},bankSun:{value:new Be},bankSky:{value:new Be},bankMore:{value:new ao},bankScale:{value:o}},A={probeA:{value:R},probeB:{value:u},probeMix:{value:1},sunlight:{value:new Be(0,1,0)},...m},I={...A,screen:{value:b},main:{value:!0},size:{value:new oo}},we=new dr({uniforms:I,depthWrite:!1,depthTest:!0,vertexShader:`varying vec3 ray;void main(){
ray=vec3((position.xy+projectionMatrix[2].xy)/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.)*mat3(viewMatrix);
gl_Position=vec4(position.xy,1.,1.);}`,fragmentShader:si+un+`varying vec3 ray;uniform sampler2D screen;uniform bool main_;uniform vec2 size;
void main(){
gl_FragColor=vec4(main_?texture2D(screen,gl_FragCoord.xy/size).rgb:bankMist(atmosphere(ray),cameraPosition+normalize(ray)*900.),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});I.main_=I.main;let ne=new Lt(new uo(2,2),we);ne.frustumCulled=!1,ne.renderOrder=10;let se;ne.onBeforeRender=(w,E,d)=>{let T=d===se;I.main.value!==T&&(I.main.value=T),we.uniformsNeedUpdate=!0};let h=(w,E)=>{E&&w.sourceTexture!==E.id&&(w.sourceTexture=E.id)};function n(){h(b,r.picture),h(R,r.probe.a),h(u,r.probe.b),A.probeMix.value=r.probe.mix;let w=r.way;e.properties.get(t).__webglTexture=w.bankNoise.id,m.banks.value=w.banks,m.bankWay.value=w.bankWay;for(let E of["bankLamp","bankSun","bankSky","bankMore"])m[E].value.fromArray(w[E]);A.sunlight.value.fromArray(r.light.lamp)}n();let S=new oo;return{sky:ne,optics:A,get clouds(){return r},get light(){return r.light},get kind(){return D},drift(w){w.traverse(E=>{let d=E.material;for(let T of Array.isArray(d)?d:d?[d]:[]){if(T.isShaderMaterial||T.userData.banks)continue;T.userData.banks=!0;let z=T.onBeforeCompile,fe=T.customProgramCacheKey.bind(T);T.onBeforeCompile=(Le,O)=>{z.call(T,Le,O),Object.assign(Le.uniforms,m),Le.vertexShader=`varying vec3 bankView;
`+Le.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
bankView=mvPosition.xyz;`),Le.fragmentShader=`varying vec3 bankView;
`+un+Le.fragmentShader.replace("#include <tonemapping_fragment>",`gl_FragColor.rgb=bankMist(gl_FragColor.rgb,cameraPosition+(vec4(bankView,0.)*viewMatrix).xyz);
#include <tonemapping_fragment>`)},T.customProgramCacheKey=()=>fe()+"banks",T.needsUpdate=!0}})},set walls(w){q=w,r.walls=i()},set(w){r.set(w)},grow(w,E){D=w,r.grow(w,E),e.resetState(),n()},async tier(w){if(w===r.tier)return;let E=++k,d=Oa(a,w);if(await P(d),E!==k){d.dispose();return}d.set(r.weather),d.grow(D),r.dispose(),r=d,r.walls=i(),e.resetState(),n()},draw(w,E,d=E){se=w,w.updateMatrixWorld(),e.getDrawingBufferSize(S),I.size.value.copy(S);let T=w.matrixWorld.elements,z=w.projectionMatrix.elements;r.draw({width:S.x,height:S.y,aim:[T[0],T[1],T[2],T[4],T[5],T[6],T[8],T[9],T[10]],lens:[1/z[0],1/z[5],z[8]/z[0],z[9]/z[5]],eye:[T[12]*o,T[13]*o,T[14]*o]},E,d),e.resetState(),n()},dispose(){r.dispose(),ne.geometry.dispose(),we.dispose()}}}var dn=Na("grain",()=>{let c=new Uint8Array(4194304),a=(b,R,u=b)=>{let t=R*7919+13,m=()=>(t=Math.imul(t^t>>>15,2246822519)+2654435769|0,t^=t>>>13,(t>>>0)/4294967296),A=new Float32Array(b*u),I=new Float32Array(b*u);for(let we=0;we<A.length;we++){let ne=m()*6.28318;A[we]=Math.cos(ne),I[we]=Math.sin(ne)}return(we,ne)=>{let se=we*b/1024,h=ne*u/1024,n=Math.floor(se),S=Math.floor(h),w=se-n,E=h-S,d=w*w*w*(w*(w*6-15)+10),T=E*E*E*(E*(E*6-15)+10),z=(O,ee)=>{let W=(S+ee)%u*b+(n+O)%b;return A[W]*(w-O)+I[W]*(E-ee)},fe=z(0,0),Le=z(0,1);return(fe+(z(1,0)-fe)*d)*(1-T)+(Le+(z(1,1)-Le)*d)*T}},o=new Float32Array(1024*1024);{let b=77,R=()=>{b=b+1831565813|0;let t=Math.imul(b^b>>>15,1|b);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296},u=66;for(let t=0;t<u*u;t++){let m=(t%u+1.1*R())*1024/u,A=(Math.floor(t/u)+1.1*R())*1024/u,I=7+R()*9,we=.55+R()*.45,ne=R()*6.283,se=Math.cos(ne),h=Math.sin(ne),n=R()*6.283,S=3.4+R()*3.4,w=.12+.55*R(),E=Math.ceil(S*I/2.1),d=4.2+R()*1.2;for(let T=0;T<=E;T++){let z=n+S*T/E,fe=I*(1-.45*T/E)*(1+.1*Math.sin(z*3+t)),Le=fe*Math.cos(z),O=fe*we*Math.sin(z),ee=m+Le*se-O*h,W=A+Le*h+O*se,Y=w+.08*Math.sin(Math.PI*T/E),G=Math.round(ee),C=Math.round(W),te=Math.ceil(d);for(let j=-te;j<=te;j++)for(let it=-te;it<=te;it++){let Z=((G+it-ee)**2+(C+j-W)**2)/(d*d);if(Z>=1)continue;let qe=Y-.32+.32*Math.sqrt(1-Z)+.03*Math.sin(T*1.3+it*.9-j*.7),He=(C+j&1023)*1024+(G+it&1023);qe>o[He]&&(o[He]=qe)}}}}let r=a(256,3),D=[4,8,16,32,64,128].map((b,R)=>a(b,10+R)),P=a(170,30,14),k=a(14,31,170),q=a(340,40),i=a(128,41),ie=b=>Math.max(0,Math.min(255,b*255));for(let b=0,R=0;b<1024;b++)for(let u=0;u<1024;u++,R+=4){c[R]=ie(o[b*1024+u]*1.27),c[R+1]=ie(.5+.62*(P(u,b)+k(u,b)));let t=0,m=.62;for(let A of D)t+=A(u,b)*m,m*=.6;c[R+2]=ie(.5+t*.95),c[R+3]=ie(.5+.75*q(u,b)+.35*i(u,b))}return c}),hn=Na("hide",()=>{let c=new Float32Array(262144),a=(P,k,q)=>{let i=Math.imul(P*374761393+k*668265263+q*1442695041|0,1274126177);return i=Math.imul(i^i>>>13,1103515245),((i^i>>>16)>>>0)/4294967296};for(let[P,k,q,i]of[[30,.74,1,.26],[67,.26,2,.22]]){let ie=new Float32Array(P*P),b=new Float32Array(P*P),R=new Float32Array(P*P);for(let u=0;u<P;u++)for(let t=0;t<P;t++){let m=u*P+t;ie[m]=.5+(a(t,u,q)-.5)*.92,b[m]=.5+(a(t,u,q+9)-.5)*.92,R[m]=.82+.18*a(t,u,q+5)}for(let u=0;u<512;u++)for(let t=0;t<512;t++){let m=(t+1.6*Math.sin(u*6.2832/512*5))*P/512,A=(u+1.6*Math.sin(t*6.2832/512*4))*P/512,I=Math.floor(m),we=Math.floor(A),ne=9,se=9,h=1,n=0,S=0;for(let E=-1;E<=1;E++)for(let d=-1;d<=1;d++){let T=((we+E)%P+P)%P*P+((I+d)%P+P)%P,z=I+d+ie[T]-m,fe=we+E+b[T]-A,Le=z*z+fe*fe;Le<ne&&(ne=Le,h=R[T],n=z,S=fe)}for(let E=-1;E<=1;E++)for(let d=-1;d<=1;d++){let T=((we+E)%P+P)%P*P+((I+d)%P+P)%P,z=I+d+ie[T]-m,fe=we+E+b[T]-A,Le=z-n,O=fe-S,ee=Math.hypot(Le,O);ee>1e-4&&(se=Math.min(se,((z+n)*Le+(fe+S)*O)/(2*ee)))}let w=Math.min(1,Math.max(0,se/i));c[u*512+t]+=k*w*w*(3-2*w)*h}}let o=new Uint8Array(512*512*4),r=P=>Math.max(0,Math.min(255,P*255)),D=(P,k)=>c[(k&511)*512+(P&511)];for(let P=0,k=0;P<512;P++)for(let q=0;q<512;q++,k+=4)o[k]=r(.5+.9*(D(q-1,P)-D(q+1,P))),o[k+1]=r(.5+.9*(D(q,P-1)-D(q,P+1))),o[k+2]=r(D(q,P)),o[k+3]=255;return o}),Xa=(e,c)=>{let a=Rr(e,c,c);return a.wrapS=a.wrapT=ua,a.generateMipmaps=!0,a.minFilter=fo,a.magFilter=Do,a.anisotropy=8,a};var ca=class e{constructor(c,a,o,r=o){this.size=c;this.middle=a;this.reach=o;this.deep=r;this.target=e.map(c)}size;middle;reach;deep;target;matrix=new Vt;scene=new Ro;camera=new hr(-1,1,1,-1,1,80);last=new Be;plain=new Ft({glslVersion:St,colorWrite:!1,side:Qa,vertexShader:"precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"precision highp float;void main(){}"});static map(c){let a=new xo(c,c,{format:ar,generateMipmaps:!1,minFilter:Xo,magFilter:Xo}),o=new ur(c,c,or);return o.compareFunction=rr,o.minFilter=o.magFilter=Do,a.depthTexture=o,a}add(c,a=this.scene){let o=new Lt(c,this.plain);o.frustumCulled=!1,a.add(o)}again(){this.last.set(0,0,0)}draw(c,a){if(this.last.angleTo(a)<9e-4&&this.last.lengthSq())return!1;this.aim(a),this.matrix.copy(this.next);let o=c.getRenderTarget(),r=c.autoClear;return c.autoClear=!0,c.setRenderTarget(this.target),c.render(this.scene,this.camera),c.setRenderTarget(o),c.autoClear=r,!0}next=new Vt;aim(c){this.last.copy(c);let a=this.camera,o=this.reach;a.left=a.bottom=-o,a.right=a.top=o,a.near=1,a.far=2*this.deep+2,a.updateProjectionMatrix(),a.up.set(0,0,1),Math.abs(c.z)>.9&&a.up.set(1,0,0),a.position.copy(this.middle).addScaledVector(c,this.deep+1),a.lookAt(this.middle),a.updateMatrixWorld(),this.next.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse)}steps=[];get busy(){return this.steps.length>0}begin(c,a,o){this.aim(c);let r=this.scene.children.filter(k=>k.visible),D=r.reduce((k,q)=>k+a(q),0);this.steps=[[]];let P=0;for(let k of r)P>D/o*this.steps.length&&this.steps.length<o&&this.steps.push([]),this.steps[this.steps.length-1].push(k),P+=a(k),k.visible=!1;this.fresh=!0}fresh=!1;step(c,a){let o=this.steps.shift(),r=c.getRenderTarget(),D=c.autoClear;for(let k of o)k.visible=!0;c.autoClear=this.fresh,this.fresh=!1,c.setRenderTarget(a),c.render(this.scene,this.camera),c.setRenderTarget(r),c.autoClear=D;for(let k of o)k.visible=!1;if(this.steps.length)return null;let P=this.target;return this.target=a,this.matrix.copy(this.next),P}stop(){this.steps=[]}};var $a={Backlight:[.16,.07,.022,0,.6,0,.05,0,0,17],Bark:[.16,.1,.065,0,.9,0,.05,0,0,7],"Bottle amber":[.33,.095,.012,0,.02,0,.05,0,0,21],"Bottle blue":[.1,.25,.55,0,.02,0,.05,0,0,21],"Bottle clear":[.93,.97,.96,0,.02,0,.05,0,0,21],"Bottle green":[.05,.17,.05,0,.02,0,.05,0,0,21],Boucle:[.46,.385,.3,0,.95,0,.05,.35,0,4],Brass:[.8,.52,.2,1,.22,0,.05,0,0,0],"Brass brushed":[.8,.55,.265,.92,.17,0,.05,0,0,2],"Cabin window":[.05,.05,.06,0,.45,0,.05,0,0,10],Carpet:[.2,.145,.1,0,.95,0,.05,.25,0,4],"Carpet blue":[.027,.046,.075,0,.95,0,.05,.25,0,4],China:[.84,.81,.765,0,.16,.7,.05,0,0,0],Coffee:[.03,.012,.006,0,.12,0,.05,0,0,0],Curtain:[.66,.57,.46,0,.85,0,.05,.3,0,18],"Deck floor":[.15,.168,.195,0,.5,.45,.1,0,0,25],"Denim blue":[.05,.1,.21,0,.86,0,.05,.3,0,5],"Door white":[.72,.7,.67,0,.42,.45,.2,0,0,0],"Drinking glass":[1,1,1,0,0,0,.05,0,0,21],Duvet:[.8,.76,.69,0,.88,0,.05,.3,0,18],"Enamel panel":[.7,.68,.65,0,.42,.45,.2,0,0,0],"Enamel shell":[.8,.765,.72,0,.32,1,.05,0,0,1],"Enamel white":[.8,.765,.72,0,.32,1,.05,0,0,1],"Felt dark":[.022,.024,.02,0,.95,0,.05,.3,0,18],"Frosted glass":[.86,.92,.94,0,.42,0,.05,0,0,23],"Fur cream":[.7,.56,.39,0,.7,0,.05,.3,0,0],Glass:[1,1,1,0,0,0,.05,0,0,24],"Glass blue":[.03,.09,.17,0,.06,1,.05,0,0,0],Hole:[.012,.012,.013,0,.5,0,.05,0,0,0],Insulation:[.6,.58,.55,0,.42,.45,.2,0,0,0],Label:[.72,.66,.54,0,.7,0,.05,0,0,26],"Label dark":[.03,.035,.05,0,.6,0,.05,0,0,0],"Lamp opal":[.55,.48,.4,0,.45,0,.05,0,0,10],"Lamp small":[.55,.48,.4,0,.45,0,.05,0,0,10],"Leaf broad":[.025,.085,.026,0,.24,0,.05,0,.45,8],"Leaf fern":[.085,.2,.03,0,.5,0,.05,0,.45,8],"Leaf grass":[.12,.215,.045,0,.45,0,.05,0,.45,8],"Leaf ivy":[.04,.11,.026,0,.33,0,.05,0,.34,8],"Leaf pothos":[.058,.155,.028,0,.38,0,.05,0,.32,8],"Leather tan":[.36,.17,.075,0,.45,0,.05,0,0,0],"Light amber":[1,.54,.22,0,.45,0,.05,0,0,10],"Light cool":[.62,.86,1,0,.45,0,.05,0,0,10],"Light position":[1,.86,.66,0,.5,0,.05,0,0,10],"Light warm":[1,.58,.23,0,.5,0,.05,0,0,10],Linen:[.7,.62,.51,0,.9,0,.05,.3,0,18],Mirror:[.9,.9,.9,1,.02,0,.05,0,0,0],Moss:[.08,.11,.02,0,.95,0,.05,0,0,9],Nozzle:[.075,.062,.055,.9,.34,0,.05,0,0,0],"Oak edge":[.5,.37,.265,0,.46,0,.05,0,0,20],"Oak light":[.5,.37,.265,0,.46,0,.05,0,0,20],"Olive leaf":[.17,.21,.075,0,.5,0,.05,0,.45,8],Orange:[.8,.13,.022,0,.34,.5,.05,0,0,0],Pastry:[.55,.28,.09,0,.6,0,.05,0,0,0],"Petal coral":[.62,.17,.085,0,.6,0,.05,0,.35,27],"Petal white":[.74,.7,.62,0,.6,0,.05,0,.35,27],"Rubber black":[.012,.012,.014,0,.42,0,.05,0,0,0],"Screen frame":[.012,.012,.013,0,.35,0,.05,0,0,0],"Screen picture (swap the image here)":[.02,.02,.02,0,.35,0,.05,0,0,0],"Ship steel":[.62,.61,.6,.95,.3,0,.05,0,0,15],"Ship tiles":[.018,.018,.02,0,.62,0,.05,0,0,14],Soil:[.03,.02,.013,0,1,0,.05,0,0,9],"Solar cells":[.008,.018,.06,0,.2,1,.04,0,0,13],"Star sky":[.004,.01,.032,0,.25,1,.05,0,0,16],"Steel brushed":[.565,.54,.505,.8,.3,0,.05,0,0,2],"Steel dark":[.17,.17,.175,1,.36,0,.05,0,0,0],"Steel polished":[.7,.685,.66,1,.1,0,.05,0,0,19],"Steel rope":[.6,.58,.55,.9,.36,0,.05,0,0,0],"Steel warm":[.6,.555,.49,.8,.2,0,.05,0,0,2],Stem:[.095,.13,.045,0,.6,0,.05,0,0,0],"Stone green":[.02,.055,.042,0,.12,.6,.05,0,0,11],"Stone pot":[.6,.52,.43,0,.8,0,.05,0,0,6],"Stone white":[.47,.435,.385,0,.2,.6,.05,0,0,11],"Stripe blue":[.035,.13,.3,0,.34,.5,.05,0,0,0],"Velvet ivory":[.76,.67,.55,0,.85,0,.05,.3,0,18],"Wall blue":[.045,.075,.115,0,.5,.3,.05,0,0,0],"Wall cream":[.68,.6,.5,0,.92,0,.05,.3,0,18],Champagne:[.83,.7,.55,1,.12,0,.05,0,0,19],"Leather ivory":[.62,.525,.41,0,.45,.22,.22,.05,0,28],"Leather cognac":[.3,.112,.034,0,.42,.25,.2,.05,0,28],"Leather blue":[.04,.078,.16,0,.42,.25,.2,.08,0,28],"Hull plate":[.8,.765,.72,0,.34,.8,.1,0,0,1],"Station black":[.03,.031,.034,.25,.42,0,.05,0,0,0],"Station plate":[.66,.66,.645,.2,.4,0,.05,0,0,1],"Beta cloth":[.7,.68,.64,0,.9,0,.05,.2,0,18],Yellow:[.8,.48,.02,0,.45,0,.05,0,0,0],"Rail blue":[.02,.1,.36,0,.35,.4,.05,0,0,0],"Kapton gold":[.72,.4,.12,.75,.36,0,.05,0,0,29],Walnut:[.185,.094,.048,0,.4,.25,.18,0,0,3,0],"Walnut along":[.185,.094,.048,0,.4,.25,.18,0,0,3,2],"Walnut floor":[.235,.128,.07,0,.4,.3,.16,0,0,12],"Walnut lying":[.185,.094,.048,0,.4,.25,.18,0,0,3,1],Water:[.93,.97,1,0,0,0,.05,0,0,22]},Ze={plain:0,leather:28,foil:29,enamel:1,brushed:2,wood:3,loops:4,denim:5,pot:6,bark:7,leaf:8,moss:9,glow:10,marble:11,boards:12,cells:13,tiles:14,ship:15,stars:16,backlight:17,cloth:18,polished:19,oak:20,glass:21,water:22,frosted:23,pane:24,deck:25,label:26,petal:27},ls=Object.keys($a);var ja={...$a,"Teak deck":[.4,.235,.125,0,.46,.18,.22,0,0,12],"Hull pearl":[.82,.8,.765,0,.3,1,.05,0,0,1],"Hull deep":[.06,.105,.15,0,.34,1,.06,0,0,1],Bronze:[.47,.32,.2,1,.26,0,.05,0,0,2],"Roof cream":[.8,.775,.73,0,.5,.35,.22,0,0,1],"Jade tile":[.045,.3,.31,0,.14,.6,.05,0,0,0],"Float red":[.62,.03,.026,0,.26,.8,.14,.05,0,0],"Float mint":[.1,.48,.36,0,.26,.8,.14,.05,0,0],"Float white":[.86,.84,.8,0,.28,.8,.12,.05,0,0],"Light lift":[.55,.86,1,0,.45,0,.05,0,0,10],"Garden monstera":[.02,.085,.028,0,.38,.42,.24,0,.38,30],"Garden paradise":[.042,.135,.04,0,.4,.3,.28,0,.48,30],"Garden fern":[.06,.175,.03,0,.52,0,.05,0,.55,30],"Garden grass":[.085,.18,.045,0,.44,.1,.3,0,.5,30],"Garden cushion":[.045,.135,.034,0,.48,.1,.3,0,.45,30],"Garden vine":[.04,.135,.036,0,.38,.28,.26,0,.45,30],"Garden stem":[.095,.15,.045,0,.45,.1,.3,0,.15,0],"Garden twig":[.15,.13,.085,0,.8,0,.05,0,.05,0],"Garden olive":[.105,.145,.06,0,.46,.12,.3,0,.3,30],"Garden fig":[.03,.11,.026,0,.34,.45,.22,0,.42,30],"Garden petal rose":[.8,.16,.27,0,.55,0,.05,.1,.45,27],"Garden petal white":[.88,.85,.78,0,.55,0,.05,.1,.45,27],"Garden petal violet":[.34,.2,.72,0,.55,0,.05,.1,.45,27]},ea=Object.keys(ja);var _t=e=>{let c=ea.indexOf(e);if(c<0)throw Error("No skin "+e);return String(c)},vn=`uniform highp sampler2D copies;
void copyOf(float id,out vec4 a,out vec4 b,out vec4 c,out vec4 d){int i=int(id+.5);ivec2 t=ivec2((i&1023)<<2,i>>10);a=texelFetch(copies,t,0);b=texelFetch(copies,t+ivec2(1,0),0);c=texelFetch(copies,t+ivec2(2,0),0);d=texelFetch(copies,t+ivec2(3,0),0);}
`,bn=`precision highp float;precision highp int;precision highp sampler2D;
in vec3 position;in vec2 oct,uv;in uint spot;in float id;
uniform mat4 projectionMatrix,viewMatrix;uniform highp sampler2D shapes;
${vn}
vec3 open(vec2 e){vec2 a=e/2047.*2.-1.;vec3 n=vec3(a,1.-abs(a.x)-abs(a.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
`,Aa=bn+`uniform float breeze;uniform vec3 skyUp,skyMid,skyDown;uniform sampler2D baked,bakedLamps;uniform int guestN;uniform vec4 guestAt[28];
out vec3 P,G,L;out vec2 U;out vec4 A;out vec3 B;flat out float pick,mirrored;flat out ivec2 what;flat out vec4 grow;
void main(){
vec4 m0,m1,m2,m3;copyOf(id,m0,m1,m2,m3);int shape=int(m3.z+.5)<<1;vec4 box=texelFetch(shapes,ivec2(shape,0),0);vec4 v=vec4(box.xyz+position*box.w,1.);L=v.xyz;
P=vec3(dot(m0,v),dot(m1,v),dot(m2,v));vec3 n=open(oct);G=vec3(dot(m0.xyz,n),dot(m1.xyz,n),dot(m2.xyz,n));if(int(spot>>24u)>=${_t("Garden monstera")}){float h=min(1.2,abs(L.z)),t=breeze+P.x*.55+P.z*.8,gust=.55+.45*sin(breeze*.43+P.x*.21-P.z*.17);P+=vec3(sin(t*1.25)+.45*sin(t*2.9+id),.25*sin(t*2.1+id*1.7),cos(t*1.07+.6)+.4*sin(t*2.5+id*.7))*gust*(.034*h*sqrt(h)+.0035*sin(breeze*5.1+id*2.4+uv.y*.004)*min(1.,h*8.));}
grow=vec4(normalize(vec3(m0.z,m1.z,m2.z)+1e-6),box.z+box.w*.5);U=uv/texelFetch(shapes,ivec2(shape+1,0),0).x;pick=id;
mirrored=dot(cross(m0.xyz,m1.xyz),m2.xyz)<0.?-1.:1.;what=ivec2(int(spot>>24u),int(m3.y+.5));
uint c=spot&0xffffffu;
if(m3.x<0.||c==0xffffffu){A=vec4(1.);B=vec3(0.);}
else{int k=int(m3.x+.5)+int(c);ivec2 at=ivec2(k&4095,k>>12);A=texelFetch(baked,at,0);B=texelFetch(bakedLamps,at,0).rgb;}
A*=A;B*=B*B;A=vec4((skyUp*A.r+skyMid*A.g+skyDown*A.b)*(m3.y<.5?1.35:1.),min(1.,A.r+A.g+A.b));
if(guestN>0&&(${["Leather ivory","Leather cognac","Leather blue"].map(e=>"what.x=="+_t(e)).join("||")})){
float open_=1.;for(int i=0;i<guestN;i++){vec3 d=P-guestAt[i].xyz;if(dot(d,d)>.9)continue;vec3 r=vec3(guestAt[i].w,.36,guestAt[i].w);float e=length(d/r);open_*=1.-.90*clamp(-dot(G,normalize(d/(r*r)+1e-5))*.55+.5,0.,1.)*exp(-max(e-1.,0.)*r.x/.13);}
A*=open_;B*=open_;
}
gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`,Ka=bn+"void main(){vec4 a,b,c,d;copyOf(id,a,b,c,d);vec4 box=texelFetch(shapes,ivec2(int(d.z+.5)<<1,0),0);vec4 v=vec4(box.xyz+position*box.w,1.);gl_Position=projectionMatrix*viewMatrix*vec4(dot(a,v),dot(b,v),dot(c,v),1.);}",xn=`in vec3 P,G,L;in vec2 U;in vec4 A;in vec3 B;flat in float pick,mirrored;flat in ivec2 what;flat in vec4 grow;
layout(location=0) out vec4 pixel;
uniform vec4 look[${ea.length*3}];
`,yn=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;precision highp sampler3D;
uniform vec3 cameraPosition;uniform float probing,debug;uniform sampler2D hide;
${xa}
${xn}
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
if(what.x==${_t("Mirror")}){vec3 f=normalize(cross(dFdx(P),dFdy(P)));N=dot(f,N)<0.?-f:f;}
vec3 base=l0.rgb;float metal=l0.a,rough=l1.x,coat=l1.y,coatRough=l1.z,soft=l1.w,through=l2.x;vec3 bend=vec3(0.),glow=vec3(0.);float dark=1.;
vec3 q=abs(N);vec3 ax=q.x>q.y&&q.x>q.z?vec3(0.,0.,1.):vec3(1.,0.,0.),ay=q.y>q.x&&q.y>q.z?vec3(0.,0.,1.):vec3(0.,1.,0.);
vec2 flat_=vec2(dot(P,ax),dot(P,ay));
if(kind==${Ze.enamel}){
vec2 w=flat_*.42;float a=tileAt(w).b,b=tileAt(w+vec2(.012,0.)).b,c=tileAt(w+vec2(0.,.012)).b;bend=(ax*(a-b)+ay*(a-c))*(zone==7?.055:mix(.055,.004,smoothstep(.9,.985,-N.y)));
if(zone==7){float t=tileAt(flat_*.083+.3).b,s=tileAt(vec2(flat_.x*.55,flat_.y*.045)).a;base*=.86+.20*t+.05*s;rough+=.10*s;coatRough+=.10*t;}
}else if(kind==${Ze.brushed}){
float a=tileAt(U*vec2(.9,34.)).a,b=tileAt(U*vec2(.35,11.)+.37).a;
base*=.86+.28*mix(a,b,.4);rough+=.16*a;
vec3 t=dFdx(P)*dFdy(U.y)-dFdy(P)*dFdx(U.y);float l=dot(t,t);if(l>1e-20)bend=cross(N,t*inversesqrt(l))*(a-.5)*.05*(1.-smoothstep(.05,.30,finer.x*fwidth(U.y)*34.*18.));
}else if(kind==${Ze.polished})rough+=.05*tileAt(flat_*.9).b;
else if(kind==${Ze.wood}){
vec2 g=l2.z<.5?vec2(L.x+L.y,L.z):l2.z<1.5?vec2(L.y+L.z,L.x):vec2(L.x+L.z,L.y);
base=walnut(g+vec2(hash(floor(pick))*7.,0.),base,rough);
}else if(kind==${Ze.boards}){
float r=floor(P.x/.145),x=fract(P.x/.145),y=P.z+hash(r+.5)*1.9,b=floor(y/1.9),h=hash2(vec2(r,b));
base=walnut(vec2(P.x+h*9.,y+h*5.),base,rough)*(.72+.46*h);
float w=finer.x*fwidth(P.x)/.145,e=min(x,1.-x),gap=1.-smoothstep(.006,.012+w,e),e2=min(fract(y/1.9),1.-fract(y/1.9))*13.1;gap=max(gap*min(1.,.02/max(w,.001)),(1.-smoothstep(.006,.012+w,e2))*min(1.,.02/max(w,.001)));
base*=1.-.75*gap;rough-=.05;bend=vec3(e<.03?(x<.5?-1.:1.)*.05:0.,0.,0.)*(1.-min(1.,w*8.));
}else if(kind==${Ze.oak}){
vec2 g=what.x==${_t("Oak light")}?(P.z>8.4?P.xy:vec2(U.y,P.y)):vec2(q.y>.6?P.z:P.y,q.x>.8?P.z:P.x);
float a=tileAt(vec2(g.x*3.3,g.y*.16)).b,f=tileAt(vec2(g.x*12.,g.y*.24)+.4).a,w=tileAt(vec2(g.x*.15,g.y*.02)+.7).b;
base=mix(vec3(.41,.29,.20),vec3(.51,.375,.265),smoothstep(.25,.5,a));base=mix(base,vec3(.59,.45,.335),smoothstep(.5,.75,a));
base=mix(base,vec3(.33,.225,.15),smoothstep(.40,.22,f)*.55);base=mix(base,vec3(.63,.50,.38),smoothstep(.35,.7,w)*.3);
}else if(kind==${Ze.loops}){
bool wool=what.x==${_t("Boucle")};float k=wool?3.4:5.6;vec2 w=flat_*k;const float e=.0012;
float h=tileAt(w).r,hx=tileAt(w+vec2(e,0.)).r,hy=tileAt(w+vec2(0.,e)).r;
bend=(ax*(h-hx)+ay*(h-hy))*(wool?2.2:1.9);
float big=tileAt(flat_*.13).b;
base*=(wool?mix(.88,1.52,h):mix(1.0,1.80,h))*(.90+.2*big);dark=mix(.62,1.07,h);
}else if(kind==${Ze.leather}){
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
vec3 thread=what.x==${_t("Leather ivory")}?vec3(.30,.125,.045):vec3(.72,.61,.45);
base=mix(base,thread*(.82+.3*fract(a/.0011)),on);rough=mix(rough,.75,on);coat*=1.-on;dark*=1.-.45*shade*near_;bend+=way*side*clamp(v/.00105,-1.,1.)*on*.8*near_;
}
}else if(kind==${Ze.foil}){
float a=tileAt(L.xy*.9+hash(pick)).b,b=tileAt(L.xy*.9+hash(pick)+vec2(.006,0.)).b,c=tileAt(L.xy*.9+hash(pick)+vec2(0.,.006)).b;bend=(ax*(a-b)+ay*(a-c))*1.3;
vec2 g=vec2(L.x/.085,(abs(L.y)-.44)/.084),f=abs(fract(g)-.5),w=finer.x*fwidth(g)+1e-4;float near_=1.-smoothstep(.2,.5,max(w.x,w.y));base*=(.80+.4*a)*(1.-.35*near_*max(smoothstep(.47-w.x,.485,f.x),smoothstep(.47-w.y,.485,f.y)));
}else if(kind==${Ze.denim}){
vec4 t=tileAt(flat_*2.6);float s=t.g,big=tileAt(flat_*.31).b;
base=mix(vec3(.022,.041,.085),vec3(.042,.078,.155),smoothstep(.2,.6,s));base=mix(base,vec3(.09,.145,.24),smoothstep(.50,.95,s)*.5);base*=.82+.32*big;
bend=(ax*(s-tileAt(flat_*2.6+vec2(.0012,0.)).g)+ay*(s-tileAt(flat_*2.6+vec2(0.,.0012)).g))*.35;
}else if(kind==${Ze.cloth}){
float s=tileAt(flat_*3.4).g,big=tileAt(flat_*.31).b;base*=(.86+.22*s)*(.92+.16*big);
bend=(ax*(s-tileAt(flat_*3.4+vec2(.0012,0.)).g)+ay*(s-tileAt(flat_*3.4+vec2(0.,.0012)).g))*.16;
}else if(kind==${Ze.pot}){float a=tileAt(flat_*1.1).b;base=mix(vec3(.46,.39,.31),vec3(.68,.60,.50),smoothstep(.3,.7,a));bend=(ax*(a-tileAt(flat_*1.1+vec2(.004,0.)).b)+ay*(a-tileAt(flat_*1.1+vec2(0.,.004)).b))*.5;}
else if(kind==${Ze.bark}){vec2 w=flat_*vec2(4.,1.1);float a=tileAt(w).b;base=mix(vec3(.045,.028,.018),vec3(.27,.18,.12),smoothstep(.3,.68,a));bend=(ax*(a-tileAt(w+vec2(.006,0.)).b)+ay*(a-tileAt(w+vec2(0.,.006)).b))*1.6;dark=smoothstep(.1,.5,a)*.5+.5;}
else if(kind==${Ze.leaf}){
float r=hash(pick);
if(what.x==${_t("Olive leaf")}){base=mix(vec3(.075,.115,.035),vec3(.17,.21,.075),smoothstep(0.,.55,r));base=mix(base,vec3(.36,.36,.16),smoothstep(.55,1.,r));if(!gl_FrontFacing)base=mix(base,vec3(.34,.37,.26),.6);}
else{float n=tileAt(L.xy*1.7+r).b;r=mix(r,n,.4);base=mix(base*.55,base*1.25,smoothstep(.1,.6,r));base=mix(base,base*vec3(2.0,1.55,1.5),smoothstep(.62,.95,r)*.7);float mid=abs(U.x-1.);base=mix(base*1.8+.02,base,smoothstep(0.,.07,mid));
if(L.z>0.)dark=mix(.16,1.,smoothstep(.0,.13,L.z))*(.40+.48*max(0.,dot(N,grow.xyz)));}
}else if(kind==${Ze.deck}){
vec2 c=P.xz+vec2(0.,.75),g;float cut=1.;
if(zone==5){float r=length(c),k=(r-2.52)/.86;g=vec2(k,atan(c.y,c.x)*3.8197186*(k<0.?1.:1.)+.5*mod(floor(k),2.));cut=.86;if(r<2.52)g=vec2(.5,atan(c.y,c.x)*3.8197186);float w=finer.x*fwidth(r)/.86+.0035;vec2 e=vec2(min(fract(g.x),1.-fract(g.x)),min(fract(g.y),1.-fract(g.y))*r*.2618/.86);cut=smoothstep(.0,w,min(e.x-.0015,e.y-.0015));cut=mix(1.,cut,min(1.,.0055/w));}
else{g=P.xz/.72+vec2(.5,.02);vec2 w=finer.x*fwidth(g)+.0045,e=min(fract(g),1.-fract(g))-.0015;cut=min(smoothstep(0.,w.x,e.x),smoothstep(0.,w.y,e.y));cut=mix(1.,cut,min(1.,.007/max(w.x,w.y)));}
float px=finer.x*fwidth(P.x)+finer.x*fwidth(P.z),big=tileAt(P.xz*.23).b,flake=0.,tone=0.;vec2 wob=(tileAt(P.xz*2.1).bb-.5)*vec2(.016,-.013);
for(int i=0;i<2;i++){
float k=i==0?57.:93.,c_=i==0?.83:.54,s_=i==0?.56:-.84;vec2 f=mat2(c_,s_,-s_,c_)*(P.xz+wob)*k,id=floor(f),o=vec2(hash2(id),hash2(id+71.3));float h=hash2(id+13.7+float(i)*5.),r=.08+.34*h*h,d=length((fract(f)-.5-(o-.5)*(1.-2.*r))*vec2(1.,.75+.6*o.y))-r;
float m=(1.-smoothstep(-.06,.06+px*k,d))*step(.52,h);m=mix(m,.12,smoothstep(.3,1.,px*k));if(m>flake){flake=m;tone=o.x;}
}
base*=(.82+.36*big)*(.94+.12*hash2(floor(g)));base=mix(base,mix(vec3(.30,.33,.37),vec3(.62,.50,.34),step(.74,tone)),flake*.55);base*=mix(.35,1.,cut);coat*=cut;
}else if(kind==${Ze.label}){
float r=hash(pick),a=atan(L.y,L.x)*.038,z=L.z-.045,w=finer.x*fwidth(z)+1e-5;vec3 ink=r<.3?vec3(.05,.10,.20):r<.55?vec3(.22,.05,.035):r<.8?vec3(.04,.11,.07):vec3(.05,.04,.035);
base=mix(base,base*vec3(.82,.76,.66),step(.6,fract(r*7.)));vec2 q=vec2(mod(a+.0597,.1194)-.0597,z);
float mark=1.-smoothstep(-w,w,abs(length(q-vec2(0.,.044))-.0085)-.0011),dot_=1.-smoothstep(-w,w,length(q-vec2(0.,.044))-.0042);
float band=1.-smoothstep(-w,w,abs(z-.0052)-.0030),rows=0.;for(int i=0;i<4;i++){float y=.0165+float(i)*.0045,half_=i==3?.017:.011-.002*float(i);rows=max(rows,(1.-smoothstep(-w,w,abs(z-y)-(i==3?.0016:.0006)))*step(abs(q.x),half_)*(i==3?step(.22,fract(q.x*330.+r*9.)):step(.3,hash2(vec2(floor(q.x*900.),float(i)+r)))));}
base=mix(base,ink,max(max(mark,dot_),max(band,rows))*.88);
}else if(kind==${Ze.petal}){
float t=U.y-1.,x=U.x-1.,v=tileAt(vec2(x*3.1+hash(pick),t*.3)).a;base*=(.60+.55*t)*(.90+.18*v);base=mix(vec3(.60,.36,.045),base,smoothstep(.10,.36,t));dark=mix(.35,1.,smoothstep(.0,.55,t));
}else if(kind==30){
float r=hash(pick+floor(L.x*9.)*.37+floor(L.y*9.)*.73),side=abs(U.x-1.),n=tileAt(L.xy*1.7+r).b,w_=U.y*(what.x==${_t("Garden fig")}?8.:11.)-side*2.1,px=finer.x*fwidth(w_),near_=1.-smoothstep(.12,.5,px);
bool thin=what.x==${_t("Garden fern")}||what.x==${_t("Garden grass")}||what.x==${_t("Garden olive")};
float mid=1.-smoothstep(.0,.055+finer.x*fwidth(U.x),side),vein=thin?0.:(1.-smoothstep(.02,.09+px,.5-abs(fract(w_)-.5)))*near_;
base=mix(base*.62,base*1.42,smoothstep(.15,.85,n*.55+r*.5));base=mix(base,base*vec3(2.3,1.75,1.1),smoothstep(.78,1.,r)*.65);
if(what.x==${_t("Garden olive")}&&(gl_FrontFacing!=(mirrored>0.)))base=mix(base,vec3(.235,.275,.175),.65);
else if(gl_FrontFacing!=(mirrored>0.)){base=base*1.3+.012;coat*=.2;}
base=mix(base,base*1.75+vec3(.022,.030,.008),max(mid*(thin?.35:.8),vein*.38));
if(!thin){vec3 t=dFdx(P)*dFdy(U.x)-dFdy(P)*dFdx(U.x);float l=dot(t,t);if(l>1e-20)bend=t*inversesqrt(l)*cos(w_*6.2832)*.17*near_;}
base=mix(base,vec3(.20,.125,.035),smoothstep(.90,1.,U.y)*step(.72,r)*.45);dark=.70+.30*smoothstep(0.,.5,U.y);
}else if(kind==${Ze.moss}){float a=tileAt(flat_*3.).b;base*=mix(.5,2.1,smoothstep(.3,.7,a));dark=.5+a;}
else if(kind==${Ze.marble}){
vec2 w=flat_*.42+tileAt(flat_*.21).bb*.35;float a=tileAt(w).b,b=tileAt(flat_*.9).b,v=abs(a-.5);bool green=what.x==${_t("Stone green")};
base=mix(base,green?vec3(.010,.026,.021):vec3(.37,.33,.285),smoothstep(.35,.7,b)*.6);base=mix(base,green?vec3(.62,.66,.56):vec3(.17,.13,.10),(green?.45:.62)*(1.-smoothstep(.0,green?.03:.022,v)));rough=.14;
}else if(kind==${Ze.cells}){
vec2 c=vec2(L.x/.085,(abs(L.y)-.44)/.084),f=abs(fract(c)-.5),w=finer.x*fwidth(c)+1e-4;float near_=1.-smoothstep(.10,.36,max(w.x,w.y)),own=hash(floor(pick)*.37+step(0.,L.y)),v=hash2(floor(c)+own*31.);
base=mix(vec3(.014,.021,.082),vec3(.034,.047,.165),mix(own,v,mix(.25,.75,near_)));
float e=max(max(f.x,f.y),f.x+f.y-.43),wd=max(w.x,w.y),line=smoothstep(.472-wd,.480+wd*.4,e);base=mix(base,vec3(.52,.40,.25),mix(.07,line*.92,near_));
float x=L.x/.0125,g=finer.x*fwidth(x);base=mix(base,vec3(.17,.14,.15),.26*smoothstep(.43-g,.46,abs(fract(x)-.5))*(1.-smoothstep(.2,.5,g))*(1.-line));rough=.24;bend=(ax*(v-.5)+ay*(fract(v*7.)-.5))*.012*near_;
}else if(kind==${Ze.tiles}){
vec2 h=U*3.2,s=vec2(1.,1.7320508),a=mod(h,s)-s*.5,b=mod(h-s*.5,s)-s*.5,g=dot(a,a)<dot(b,b)?a:b;g=abs(g);float e=max(g.x,dot(g,vec2(.5,.8660254))),w=finer.x*fwidth(e)+.004;
float n=tileAt(U*.21).b;base=mix(vec3(.012),vec3(.036,.036,.039),n)*mix(1.,.25,smoothstep(.46-w,.475,e)*min(1.,.03/w));rough=.5+.2*n;
}else if(kind==${Ze.ship}){
float n=tileAt(vec2(L.x*.23+L.y*.23,L.z*.04)).b,f=tileAt(vec2(L.x*.1,L.z*1.4)).a;base*=.78+.32*n;rough=.36+.14*n+.10*f;bend=ay*(f-.5)*.03;
}else if(kind==${Ze.glow}){
float on=.10+2.6*globes;
if(what.x==${_t("Light position")})glow=vec3(1.,.86,.66)*2.4;
else if(what.x==${_t("Light warm")})glow=lampTone*on;
else if(what.x==${_t("Light cool")}||what.x==${_t("Light lift")})glow=base*(1.3+1.2*globes);
else if(what.x==${_t("Lamp opal")}){float f=max(0.,dot(N,V));glow=mix(vec3(1.,.50,.22),vec3(1.,.74,.46),f)*(.12+1.15*globes)*mix(.30,1.,f*sqrt(f));}
else if(what.x==${_t("Cabin window")})glow=vec3(1.,.74,.46)*.9;
else if(what.x==${_t("Lamp small")})glow=vec3(1.,.52,.21)*(.2+1.8*globes);
else glow=vec3(1.,.54,.22)*(.25+2.2*globes);
base=vec3(.6);
}else if(kind==${Ze.backlight}){float a=tileAt(flat_*.35+tileAt(flat_*.2).b*.3).b;vec3 c=mix(vec3(.72,.19,.03),vec3(.95,.36,.085),smoothstep(.25,.5,a));c=mix(c,vec3(1.,.54,.20),smoothstep(.5,.75,a));glow=c*(.05+.55*globes);}
else if(kind==${Ze.stars}){vec3 c=floor(L*46.),o=vec3(hash2(c.xy+c.z*3.1),hash2(c.yz+c.x*7.7),hash2(c.zx+c.y*1.3))-.5;float d=length(fract(L*46.)-.5-o*.5),r=hash2(c.xz+c.y*5.3);glow=vec3(.75,.86,1.)*smoothstep(.16,.05,d)*step(.80,r)*(.4+1.6*fract(r*37.));}
vec3 M=normalize(N+bend);float nv=dot(M,V);if(nv<.03){M=normalize(M+V*(.03-nv));nv=.03;}
float s=max(0.,dot(M,sunWay)),shadow=s>0.?sunAt(P,N):0.;
bool in_=zone!=7&&indoors(P+N*.03);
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
if(kind==${Ze.leaf}&&what.x!=${_t("Olive leaf")}){vec3 to=normalize(V+normalize(grow.xyz+vec3(0.,.8,0.)));col+=(globes*B*lampMax*lampGain[zone]*5.*LAMPS+earthTone*A.rgb*.8)*dark*(.30*pow(max(0.,dot(M,to)),64.)+.008);}
col+=glow;
if(any(isnan(col))||any(isinf(col)))col=vec3(0.);
if(debug>.5){pixel=debug<1.5?vec4(A.rgb,1.):debug<2.5?vec4(vec3(A.a),1.):debug<3.5?vec4(develop(B*lampMax*LAMPS*3.),1.):debug<4.5?vec4(N*.5+.5,1.):vec4(vec3(float(zone&1),float((zone>>1)&1),float(zone>>2)),1.);return;}
pixel=vec4(develop(mist(col,P,cameraPosition)),kind==${Ze.glow}||kind==${Ze.backlight}?.98039:1.);
}`,wn=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;precision highp sampler3D;
uniform vec3 cameraPosition;uniform float probing;
${xa}
${xn}
void main(){
int kind=int(look[what.x*3+2].y+.5),zone=what.y;vec3 tint=look[what.x*3].rgb;
vec3 N=normalize(G),V=normalize(cameraPosition-P);if(dot(N,V)<0.)N=-N;
float nv=dot(N,V),f=.030+.97*pow(1.-nv,5.);bool pane=kind==${Ze.pane};
if(pane)f=(gl_FrontFacing==(mirrored>0.))?1.6*f/(1.+f):0.;
else f=kind==${Ze.water}?f*.6:f*1.3+.03;
if(f<=0.)discard;
vec3 R=reflect(-V,N),c=mirror(P+N*.03*(pane?0.:1.),R,.035,zone);
float s=max(0.,dot(R,sunWay));// The sun in the glass is a small spot. Everywhere else there is no need to ask whether something stands before it.
if(s>.985)c+=sunTone*sunAt(P+R*.02,sunWay)*(smoothstep(.99985,.99996,s)*14.+.05*pow(s,900.));
if(kind==${Ze.glass}||kind==${Ze.frosted}){
float clear=kind==${Ze.frosted}?0.:step(.9,tint.r),edge=pow(1.-nv,2.);
vec3 lit=earthTone*.35+lampTone*globes*lampGain[zone]*.35+sunTone*.05;
float a=kind==${Ze.frosted}?.62:clear>.5?.06+.25*edge:.45+.45*edge;
pixel=vec4(develop(c)*f+develop(tint*lit*(clear>.5?.5:1.))*a,min(1.,f+a));return;
}
pixel=vec4(develop(c)*f,f+(pane?.025:.05));
}`,ds=`precision highp float;precision highp int;precision highp sampler2D;
in vec3 position,next;in vec3 side;in float id,root;
uniform mat4 projectionMatrix,viewMatrix;uniform vec4 box;uniform vec3 cameraPosition;uniform sampler2D baked,bakedLamps;uniform float pixelSize;uniform vec2 part;
${vn}
out vec3 P,D;out vec4 A;out vec3 B;out float along;
void main(){
vec4 m0,m1,m2,m3;copyOf(id,m0,m1,m2,m3);vec4 p=vec4(box.xyz+position*box.w,1.),n=vec4(box.xyz+next*box.w,1.);
vec3 a=vec3(dot(m0,p),dot(m1,p),dot(m2,p)),b=vec3(dot(m0,n),dot(m1,n),dot(m2,n));D=normalize(b-a)*side.z;P=a;along=side.y;
vec3 v=cameraPosition-a;float d=length(v),last=part.x<1.?smoothstep(0.,.18,1.-float(gl_VertexID/10)/(part.x*part.y)):1.,w=mix(.00135,.00025,along)/part.x*(part.x<1.?1.1:1.);w=max(w,pixelSize*d*.42)*last;
P+=normalize(cross(D,v))*side.x*w;
int k=int(m3.x+root+.5);ivec2 at=ivec2(k&4095,k>>12);A=texelFetch(baked,at,0);B=texelFetch(bakedLamps,at,0).rgb;A*=A;B*=B*B;
gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`,hs=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
uniform vec3 cameraPosition;uniform float probing;
${xa}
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
}`;function gn(e){let c={tile:Xa(dn,1024),hide:Xa(hn,512)},a=Sr(),o={},r=R=>R.replaceAll("LAMPS","1.0000"),D=new Ft({name:"house",glslVersion:St,side:Oo,vertexShader:Aa,fragmentShader:r(yn),uniforms:o}),P=new Ft({name:"house glass",glslVersion:St,side:Oo,vertexShader:Aa,fragmentShader:r(wn),uniforms:o,transparent:!0,depthWrite:!1,blending:Za,blendSrc:Fa,blendDst:Pa,blendSrcAlpha:Fa,blendDstAlpha:Pa}),k=new Ft({name:"house first",glslVersion:St,colorWrite:!1,side:Oo,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:2,vertexShader:Ka,fragmentShader:"precision highp float;void main(){}",uniforms:o}),q=new Ft({name:"leaves first",glslVersion:St,colorWrite:!1,side:Oo,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:2,vertexShader:Aa,fragmentShader:"precision highp float;void main(){}",uniforms:o}),i=new Ft({name:"house shadow",glslVersion:St,colorWrite:!1,side:Oo,vertexShader:Ka,fragmentShader:"precision highp float;void main(){}",uniforms:o});function ie(){let R=new lr,u=new Ro;R.setAttribute("position",new Co(new Float32Array(9),3));for(let t of[D,P,k,q]){let m=new Lt(R,t);m.frustumCulled=!1,u.add(m)}return u}async function b(R,u){let t=new Uint8Array(await new Response(new Blob([await kr("house.bin")]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()),m=new DataView(t.buffer).getUint32(0,!0),A=JSON.parse(new TextDecoder().decode(t.subarray(4,4+m))),I=t.subarray(4+m),we=_=>I.subarray(_[0],_[0]+_[1]),ne=(_,M,le)=>{let me=we(_),y=new Uint16Array(M*le);for(let ce=0;ce<le;ce++){let p=2*ce*M,V=p+M,K=0;for(let v=0;v<M;v++){let Q=me[p+v]|me[V+v]<<8;K+=Q>>>1^-(Q&1),y[v*le+ce]=K&65535}}return y},se=(_,M)=>{let le=we(_),me=new Uint32Array(M),y=0;for(let ce=0;ce<M;ce++){let p=le[ce]|le[M+ce]<<8|le[2*M+ce]<<16;y+=p>>>1^-(p&1),me[ce]=y}return me},h=A.patches,n=4096,S=Math.ceil(h/n),w=we(A.light),E=new Uint8Array(n*S*4),d=new Uint8Array(n*S*4);{let _=[0,0,0,0,0,0];for(let M=0;M<h;M++){for(let me=0;me<6;me++)_[me]=_[me]+w[me*h+M]&255;let le=M*4;E.set([_[0],_[1],_[2],255],le),d.set([_[3],_[4],_[5],255],le)}}let T=_=>{let M=new jo(_,n,S);return M.needsUpdate=!0,M},z=ba.map(()=>new Ga(256,{type:_o,generateMipmaps:!0,minFilter:fo})),fe=new Ga(4),Le=[7.2,16.5],O=new ca(u,new Be(0,1.2,2.6),Le[0],22),ee=new ca(u,new Be(0,1,2.4),Le[1],26),W=[];for(let _ of ea){let M=ja[_];W.push(new ao(M[0],M[1],M[2],M[3]),new ao(M[4],M[5],M[6],M[7]),new ao(M[8],M[9],M[10]??0,0))}let Y=A.parts.reduce((_,M)=>_+M.count,0),G=Math.ceil(Y/1024),C=new Float32Array(4096*G*4),te=new jo(C,4096,G,qa,oa),j=new Float32Array(A.parts.length*8);A.parts.forEach((_,M)=>j.set([_.lo[0],_.lo[1],_.lo[2],_.size,_.us],M*8));let it=new jo(j,A.parts.length*2,1,qa,oa);it.needsUpdate=!0,Object.assign(o,{...R,baked:{value:T(E)},bakedLamps:{value:T(d)},lampMax:{value:A.lampMax},tile:{value:c.tile},hide:{value:c.hide},copies:{value:te},shapes:{value:it},look:{value:W},probing:{value:0},finer:{value:new oo(1,0)},expose:{value:1},night:{value:0},breeze:{value:0},debug:{value:0},sunNear:{value:O.target.depthTexture},sunFar:{value:ee.target.depthTexture},nearMatrix:{value:O.matrix},farMatrix:{value:ee.matrix},shadowTexel:{value:new oo(1/u,1/u)},shadowReach:{value:new oo(...Le)},lampGain:{value:zr.lamps.slice()},crowd:{value:0},crowdShade:{value:O.target.depthTexture},crowdMatrix:{value:new Vt},guestN:{value:0},guestAt:{value:Array.from({length:e},()=>new ao)}}),z.forEach((_,M)=>o["room"+M]={value:_.texture});let Z=_=>(_.frustumCulled=!1,_.matrixAutoUpdate=!1,_),qe=new pa,He=new pa,s=[],f=new pa,F=0,x=performance.now();for(let[_,M]of A.parts.entries()){performance.now()-x>10&&(await new Promise(re=>{let Ee=new MessageChannel;Ee.port1.onmessage=()=>{Ee.port1.close(),re()},Ee.port2.postMessage(0)}),x=performance.now());let le=we(M.skin),me=se(M.patch,M.n),y=new Uint32Array(M.n),ce=M.mats.map(re=>ea.indexOf(re));for(let re=0;re<M.n;re++)y[re]=(ce[le[re]]<<24|(M.glass?16777215:me[re]))>>>0;let p=new Co(ne(M.pos,M.n,3),3,!0),V=new Co(ne(M.oct,M.n,2),2),K=new Co(ne(M.uv,M.n,2),2),v=new Co(y,1);v.gpuType=tr;let Q=new Int16Array(ne(M.copies,M.count,12).buffer),ke=we(M.zones),Te=[],Ae=new Be,We=p.array;{let re=[0,0,0];for(let Ee=0;Ee<We.length;Ee++)re[Ee%3]=Math.max(re[Ee%3],We[Ee]);Ae.set(M.lo[0]+re[0]/131070*M.size,M.lo[1]+re[1]/131070*M.size,M.lo[2]+re[2]/131070*M.size);var g=Math.hypot(...re)/131070*M.size}let Oe=new Map;for(let re=0;re<M.count;re++){let Ee=F++,Ne=Ee*16;for(let Ve=0;Ve<12;Ve++)C[Ne+Ve]=Q[re*12+Ve]/(Ve%4===3?2e3:8192);C[Ne+12]=M.glass?-1:M.base+re*M.nc,C[Ne+13]=ke[re],C[Ne+14]=_;let Ye=Math.hypot(C[Ne],C[Ne+4],C[Ne+8]),Je=Ve=>C[Ne+Ve]*Ae.x+C[Ne+Ve+1]*Ae.y+C[Ne+Ve+2]*Ae.z+C[Ne+Ve+3],Xe=Je(0),$e=Je(4),st=Je(8);if(!M.tree){Te.push({ids:[Ee],x:Xe,y:$e,z:st,r:g*Ye,part:_});continue}let et=(Xe>0?1:0)+"/"+(st>3?1:0),zt=Oe.get(et);zt?(zt.ids.push(Ee),zt.x+=Xe,zt.y+=$e,zt.z+=st):Oe.set(et,{ids:[Ee],x:Xe,y:$e,z:st,r:1.9,part:_})}for(let re of Oe.values())re.x/=re.ids.length,re.y/=re.ids.length,re.z/=re.ids.length,Te.push(re);let Qe=M.levels.map(re=>{let Ee=se(re,re[2]);return new Co(M.n<65536?new Uint16Array(Ee):Ee,1)}),Ce=re=>M.levels.map((Ee,Ne)=>{let Ye=new Ca;Ye.setAttribute("position",p),Ye.setAttribute("oct",V),Ye.setAttribute("uv",K),Ye.setAttribute("spot",v),Ye.setIndex(Qe[Ne]);let Je=new Da(new Float32Array(M.count),1);Je.setUsage(nr),Ye.setAttribute("id",Je),Ye.instanceCount=0;let Xe=Z(new Lt(Ye,M.glass?P:D));Xe.name=M.name,Xe.visible=!1,(re?f:M.glass?He:qe).add(Xe);let $e;return!re&&!M.glass&&($e=Z(new Lt(Ye,M.leaf?q:k)),$e.renderOrder=-100,$e.visible=!1,qe.add($e)),{level:Ne,mesh:Xe,first:$e,geometry:Ye,id:Je}}),ot=[Ce(!1),M.glass?[]:Ce(!0)];if(!M.glass){let re=new Ca;re.setAttribute("position",p),re.setIndex(Qe[Qe.length-1]);let Ee=new Float32Array(M.count).map((Ne,Ye)=>F-M.count+Ye);re.setAttribute("id",new Da(Ee,1)),re.instanceCount=M.count;for(let Ne of[O,ee])Ne.scene.add(Z(new Lt(re,i)))}s.push({part:M,entries:Te,lanes:ot,lists:Qe.map(()=>[])})}te.needsUpdate=!0;let B=new ha,J=new Vt,Se=new sr,pe=0,ge=["",""];function xe(_,M,le=0,me=!1){let y=[..._.matrixWorld.elements,..._.projectionMatrix.elements,M].join();if(ge[+me]===y)return;ge[+me]=y,B.setFromProjectionMatrix(J.multiplyMatrices(_.projectionMatrix,_.matrixWorldInverse));let ce=_.position,p=M*_.projectionMatrix.elements[5]*.5;me||(pe=0);for(let V of s)if(!(me&&V.part.glass)){for(let K of V.lists)K.length=0;for(let K of V.entries){if(Se.center.set(K.x,K.y,K.z),Se.radius=K.r,!B.intersectsSphere(Se))continue;let v=p*K.r/Math.max(.05,Se.center.distanceTo(ce)-K.r*.5),Q=(V.part.tree?v>430?0:v>95?1:2:V.part.leaf?v>105?0:v>36?1:2:v>210?0:v>70?1:2)+le,ke=V.lists[Math.min(V.lists.length-1,Q)];for(let Te of K.ids)ke.push(Te)}V.lanes[+me].forEach((K,v)=>{let Q=V.lists[v],ke=K.id.array;K.mesh.visible=Q.length>0,K.first&&(K.first.visible=Q.length>0);let Te=K.geometry.instanceCount===Q.length;for(let Ae=0;Ae<Q.length;Ae++)ke[Ae]!==Q[Ae]&&(ke[Ae]=Q[Ae],Te=!1);K.geometry.instanceCount=Q.length,me||(pe+=Q.length*V.part.levels[v][2]/3),!Te&&Q.length&&(K.id.clearUpdateRanges(),K.id.addUpdateRange(0,Q.length),K.id.needsUpdate=!0)})}}function oe(_,M){let le=O.draw(_,M),me=ee.draw(_,M);return le||me}let N=new Ko(90,1,.05,60),ve=[[1,0,0,0,-1,0],[-1,0,0,0,-1,0],[0,1,0,0,0,1],[0,-1,0,0,0,-1],[0,0,1,0,-1,0],[0,0,-1,0,-1,0]],ae=new Be,X=new Ro,ze=12,Ke="";function U(_,M=!1){for(;ze>0;){let le=12-ze,me=le<6?0:1,y=ve[le%6],ce=z[me],p=_.getRenderTarget(),V=new $o,K=_.getClearAlpha();_.getClearColor(V),N.position.set(...ba[me].at),N.up.set(y[3],y[4],y[5]),N.lookAt(ae.set(...ba[me].at).add(new Be(y[0],y[1],y[2]))),N.updateMatrixWorld();let v=["room0","room1"].map(ke=>o[ke].value);o.room0.value=o.room1.value=fe.texture,o.probing.value=1;let Q=f.parent;if(X.add(f),xe(N,256,1,!0),ce.texture.generateMipmaps=le%6===5,_.setClearColor(0,0),_.setRenderTarget(ce,le%6),_.clear(),_.render(X,N),_.setRenderTarget(p),_.setClearColor(V,K),o.probing.value=0,o.room0.value=v[0],o.room1.value=v[1],Q?Q.add(f):X.remove(f),ze--,!M)break}return ze>0}function de(_){_!==Ke&&(Ke=_,ze||(ze=12))}return{head:A,uniforms:o,solid:qe,glass:He,mirrored:f,sets:s,pick:xe,shadows:oe,mirrors:U,glance:de,again(){O.again(),ee.again(),ze=12},probes:z,blankCube:fe,nearShade:O,farShade:ee,get triangles(){return pe},get due(){return ze},seats:ro}}return{open:b,shells:ie,patterns:c,patterned:a,uniforms:o}}var go=e=>e.toFixed(4);function kn(e,c,a){let o=new xo(a?512:1024,a?288:576,{type:_o,generateMipmaps:!0,minFilter:fo}),r=new Vt,D={value:0},P={value:1},[k,q]=Dt.half,i=Dt.round,ie=new Lt(new uo(2*(k+i),2*(q+i)).rotateX(-Math.PI/2).translate(0,Dt.water,Dt.z),new Ft({name:"pool",glslVersion:St,uniforms:{...e,mirrorMap:{value:o.texture},poolView:{value:r},time:D,glow:P},vertexShader:"precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;out vec3 P;void main(){P=position;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}",fragmentShader:`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
in vec3 P;layout(location=0) out vec4 pixel;uniform vec3 cameraPosition,skyUp,skyMid,skyDown;uniform mat4 poolView;uniform sampler2D mirrorMap;uniform float time,glow,probing;
${Mr}${Tr}
uniform float bankScale;
float waves(vec2 p){return texture(tile,p*.16+time*vec2(.011,.016)).b*.62+texture(tile,p*.37-time*vec2(.021,.012)).b*.26+texture(tile,p*.95+time*vec2(-.03,.041)).b*.085;}
float net(vec2 p,float blur){
vec2 q=p+.24*(texture(tile,p*.21+time*vec2(.010,-.013)).bb-.5);float v=0.;
for(int i=0;i<2;i++){float s=i==0?.33:.52;vec4 t=textureLod(tile,q*s+(i==0?1.:-1.)*time*vec2(.013,.017)+float(i)*.37,2.5+blur);v+=pow(1.-min(1.,abs(t.b-.5)*(i==0?7.:8.5)),3.);}
return v;
}
void main(){
vec2 o=abs(P.xz-vec2(0.,${go(Dt.z)}))-vec2(${go(k)},${go(q)});if(length(max(o,0.))>${go(i)})discard;
vec3 V=cameraPosition-P;float far=length(V);V/=far;
const float e=.05;float h=waves(P.xz);vec2 g=vec2(waves(P.xz+vec2(e,0.))-h,waves(P.xz+vec2(0.,e))-h)/e;
vec3 N=normalize(vec3(-g.x*.062,1.,-g.y*.062));float nv=max(.02,dot(N,V));
vec3 ray=refract(-V,N,.7502);float deep=.96/max(.36,-ray.y);vec2 bed=P.xz+ray.xz*deep;
vec2 side=abs(bed-vec2(0.,${go(Dt.z)}))-vec2(${go(k)},${go(q)});float out_=length(max(side,0.))-${go(i)},up=clamp(out_/max(length(ray.xz),.02)*max(.36,-ray.y),0.,.92);
vec2 cell=(up>.01?vec2(bed.x+bed.y,up):bed)*6.25,t=abs(fract(cell)-.5);float px=length(fwidth(bed))*6.25;
float line=smoothstep(.455-px,.49,max(t.x,t.y))*(1.-smoothstep(.15,.7,px)),tone=texture(tile,floor(cell)*.0371).b;
vec3 stone=mix(vec3(.022,.150,.165),vec3(.050,.27,.27),smoothstep(.3,.7,tone));stone=mix(stone,vec3(.34,.52,.49),line*.55);
vec3 sunny=sunTone*max(0.,sunWay.y)*sunAt(P+vec3(0.,.02,0.),vec3(0.,1.,0.));
vec3 soft=skyUp*.50+skyMid*.25;
vec3 in_=stone*(soft+sunny*(.50+.95*net(bed*.72+sunWay.xz*.3,1.+px*.3)));
float rim=smoothstep(.75,.0,-(length(max(o,0.))+min(max(o.x,o.y),0.)-${go(i)}));
in_+=globes*.36*(stone*.9+.035)*vec3(.55,.92,1.)*(.20+.85*rim*rim)*(.85+.3*net(bed*.9,1.6));
vec3 arrow=filmArrow(P+vec3(0.,.05,0.));if(filmOn>.5)in_+=stone*textureLod(film,vec2(.5),8.).rgb*filmGain*wide(arrow,vec3(0.,1.,0.))*1.3;
in_*=exp(-vec3(.62,.10,.13)*(deep*(1.-up*.6)));
vec3 R=reflect(-V,N);vec4 q=poolView*vec4(P+vec3(N.x,0.,N.z)*min(far,4.)*.55,1.);vec2 uv=q.xy/q.w*.5+.5;
vec3 back=textureLod(mirrorMap,clamp(uv,.002,.998),0.).rgb;float edge=smoothstep(.44,.5,max(abs(uv.x-.5),abs(uv.y-.5)));back=mix(back,heaven(R,.15),edge);
float F=.035+.965*pow(1.-nv,4.);vec3 c=mix(in_,back,F)+sunTone*sunAt(P+vec3(0.,.02,0.),vec3(0.,1.,0.))*min(60.,gloss(max(0.,dot(N,normalize(V+sunWay))),.075)*.06);
if(banks[0].w>0.&&probing<.5){vec3 v=P-cameraPosition;vec4 m=bankOver(cameraPosition*bankScale,v/far,far*bankScale,fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));c=c*m.a+m.rgb;}
pixel=vec4(probing>.5?c:develop(c),1.);
}`}));ie.frustumCulled=!1,ie.matrixAutoUpdate=!1;let b=new Lt(new uo(Pe.half*2,Pe.high*2).translate(Pe.x,Pe.y,Pe.z+.004),new Ft({name:"film in the pool",glslVersion:St,uniforms:{film:c,filmGain:e.filmGain},vertexShader:"precision highp float;in vec3 position;in vec2 uv;uniform mat4 projectionMatrix,viewMatrix;out vec2 v;void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"precision highp float;in vec2 v;out vec4 o;uniform sampler2D film;uniform float filmGain;void main(){o=vec4(texture(film,v).rgb*filmGain*.62,1.);}"}));b.frustumCulled=!1,b.matrixAutoUpdate=!1;let R=new Lt(b.geometry,new Ft({name:"film in the room",glslVersion:St,uniforms:{film:c},vertexShader:b.material.vertexShader,fragmentShader:"precision highp float;in vec2 v;out vec4 o;uniform sampler2D film;void main(){vec3 c=clamp(texture(film,v).rgb,0.,1.);o=vec4(mix(c*12.92,1.055*pow(c,vec3(.4166667))-.055,step(.0031308,c)),1.);}"}));R.frustumCulled=!1,R.matrixAutoUpdate=!1,R.visible=!1;let u=new Lt(new uo(Pe.half*2-.06,Pe.high*2-.06).translate(Pe.x,Pe.y,Pe.z),new Ft({name:"behind the player",glslVersion:St,vertexShader:"precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"precision highp float;out vec4 o;void main(){o=vec4(0.,0.,0.,1.);}"}));u.frustumCulled=!1,u.matrixAutoUpdate=!1,u.visible=!1,u.renderOrder=-200;let t=new Ko,m=new cr,A=new ao,I=new ao,we=new Be,ne=new da(new Be(-k-i,0,Dt.z-q-i),new Be(k+i,.1,Dt.z+q+i)),se=new ha,h=new Vt;return{surface:ie,picture:b,shown:R,mask:u,target:o,time:D,glow:P,seen(n){return n.position.y>Dt.water&&se.setFromProjectionMatrix(h.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse)).intersectsBox(ne)},reflect(n,S,w){let E=Dt.water*2;t.copy(S),S.getWorldDirection(we).add(S.position),we.y=E-we.y,t.position.y=E-S.position.y,t.up.set(0,1,0).applyQuaternion(S.quaternion),t.up.y*=-1,t.lookAt(we),t.updateMatrixWorld(),m.set(new Be(0,1,0),-Dt.water).applyMatrix4(t.matrixWorldInverse),A.set(m.normal.x,m.normal.y,m.normal.z,m.constant);let d=t.projectionMatrix.elements;I.set((Math.sign(A.x)+d[8])/d[0],(Math.sign(A.y)+d[9])/d[5],-1,(1+d[10])/d[14]),A.multiplyScalar(2/A.dot(I)),d[2]=A.x,d[6]=A.y,d[10]=A.z+1,d[14]=A.w,r.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse);let T=n.getRenderTarget();n.setRenderTarget(o),w(t),n.setRenderTarget(T)},dispose(){o.dispose(),ie.geometry.dispose(),ie.material.dispose(),b.geometry.dispose(),b.material.dispose(),R.material.dispose(),u.geometry.dispose(),u.material.dispose()}}}Lr(import.meta.url);var Io=mo.clamp,Ea={golden:{name:"Golden hour",sun:7,azimuth:118},morning:{name:"Morning",sun:13,azimuth:-122},day:{name:"Midday",sun:36,azimuth:122},sunset:{name:"Sunset",sun:1.2,azimuth:112},dusk:{name:"Dusk",sun:-3,azimuth:108},moon:{name:"Moonlight",sun:-15,azimuth:130}},Tn=[["fair","Fair weather"],["towers","Cloud towers"],["valley","Cloud valley"],["angels","Angel wings"],["streets","Cloud streets"],["honeycomb","Honeycomb"],["fleece","Little sheep"],["carpet","Above the carpet"],["between","Between two layers"],["layers","Layers"],["lenses","Flying saucers"],["veil","Thin veil"],["waves","Waves"],["horizon","Clear, far towers"],["storm","Thunderstorm"]],zn=[...ro.filter(e=>!e.label.endsWith("b")).filter(e=>e.kind!=="hanging"&&!e.label.startsWith("stool")).map(e=>[e.at.x+(e.couple?.33:0),e.at.z,e.kind==="chair"?.5:e.kind==="daybed"?.82:e.kind==="stool"?.24:e.couple?.62:.48]),[-6.15,-3.55,.5],[6.15,-3.55,.5],[-4.95,9.6,.4],[4.95,9.6,.4]];function An(e,c,a){if(c>Ua[0].z-.1){if(Math.abs(e)>na.x-.2&&c>na.garden-.1||c>11.9)return null;let D=ra(c);if(Math.abs(e)>4.2&&Math.abs(e)<5.52)for(let k of Ua.slice(1))c<k.z&&c>k.z-.86&&(D=Math.max(ra(k.z-.5),k.y-(k.y-ra(k.z-.5))*Math.ceil((k.z-c)/.285)/4));if(Math.abs(D-a)>.26||Math.abs(e)<4.1+.2&&c>8.05&&c<8.62+.2)return null;let P=10.72+.052*e*e-9e-4*e**4;if(Math.abs(e)<3.12+.2&&c>P-.38-.2&&c<P+.3+.2||Math.abs(e)<3.5+.2&&c>11.82)return null;for(let[k,q,i]of zn)if((e-k)**2+(c-q)**2<(i+.2*.6)**2)return null;return D}if(Math.abs(a)>.3)return null;let r=Math.min(1,Math.abs(c-Go.z)/(Go.length-.5));if(Math.abs(e)>(Go.width-.62)*(1-r**Go.round)**(1/Go.round)-.2||Math.hypot(Math.max(0,Math.abs(e)-Dt.half[0]),Math.max(0,Math.abs(c-Dt.z)-Dt.half[1]))<Dt.round+.12)return null;for(let[D,P,k]of zn.slice(-4))if((e-D)**2+(c-P)**2<(k+.2)**2)return null;return 0}function Us(e,c={}){let a=e.getContext("webgl2",{alpha:!1,antialias:!0,powerPreference:"high-performance"});if(!a)throw Error("WebGL 2 unavailable");let o=a.getExtension("WEBGL_debug_renderer_info"),r=String(a.getParameter(o?o.UNMASKED_RENDERER_WEBGL:a.RENDERER)),D=!!c.lite||/intel(?!.*\barc\b)|radeon(\(tm\))? (vega \S+ )?graphics|mali|adreno|powervr|videocore|llvmpipe|swiftshader|basic render/i.test(r),P=a,k=new vr({canvas:e,context:P,antialias:!0}),q=new Ro,i=new Ko(60,1,.05,420);k.toneMapping=er,k.toneMappingExposure=.853,k.info.autoReset=!1;let ie=new AbortController,{signal:b}=ie,R=gn(ro.filter(d=>d.kind==="sack").length),u=!1,t=!1,m=!1,A=!1,I=0,we=()=>{},ne=[q],se=()=>b.throwIfAborted(),h=d=>(u&&(wa(d),se()),ne.push(d),d),n,S=E().then(d=>{se(),n=d});function w(){if(!u){u=!0,t=!1,ie.abort(),cancelAnimationFrame(I);try{we(),document.pointerLockElement===e&&document.exitPointerLock(),wa(ne)}finally{ne.length=0,q.clear();try{k.dispose()}finally{k.forceContextLoss()}}}}return{ready:S,dispose:w,places:Yo,seats:ro,choices:br,moments:Ea,skies:Tn,camera:i,renderer:k,get film(){return n.film},get view(){return n.view},get frames(){return n?.frames??0},get inside(){return n},start(){!u&&n&&!t&&(t=!0,n.start())},stop(){t=!1,cancelAnimationFrame(I),I=0,n?.stop()},player(d){n?.player(d)},playing(d){A!==d&&(A=d,n?.playback())},calm(d){m=d,n?.calm(d)},creatures(d,T){return n?.invite(d,T)},moment(d){n?.moment(d)},weather(d){n?.weather(d)},sit(d){n?.go("sit",d)},go(d,T,z=!1){n?.go(d,T,z)},press(d,T){n?.press(d,T)},center(){n?.center()},zoom(d){n?.zoom(d)},look(d,T){n?.turnBy(d,T)},redraw(){n?.redraw()}};async function E(){let d=()=>{!I&&t&&!document.hidden&&!u&&(I=requestAnimationFrame(l=>{try{Zt(l)}catch($){t=!1,c.onError?.($)}}))},T=_r(k,D);we=()=>T.dispose();let z=new xo(1024,512,{type:_o,depthBuffer:!1,generateMipmaps:!0,minFilter:fo,wrapS:ua});h(z);let fe={sunWay:{value:new Be(0,1,0)},sunTone:{value:new $o(1,1,1)},earthWay:{value:new Be(0,1,0)},earthTone:{value:new $o(.625,.625,.625)},lampTone:{value:new $o(1,.6,.27)},skyUp:{value:new Be},skyMid:{value:new Be},skyDown:{value:new Be},globes:{value:.5},filmGain:{value:1.5},filmOn:{value:0},beat:{value:0},film:{value:T.texture},globe:{value:z.texture},tiltSin:{value:0},tiltCos:{value:1}},Le=D?"eco":"high";c.onProgress?.(0);let O=h(R.shells());h(R.patterns),Object.assign(R.uniforms,fe,{probing:{value:0}});let ee=k.compileAsync(O,i).catch(()=>{}),W=await pn(k,{tier:Le,kind:"fair",progress:l=>c.onProgress?.(l*.7)}),Y=!1,G=()=>{Y||(Y=!0,W.dispose())};we=()=>{T.dispose(),G()},se();for(let l of["banks","bankWay","bankLamp","bankSun","bankSky","bankMore","bankScale","bankNoise"])fe[l]=W.optics[l];let C=h(await R.open(fe,D?2048:4096));await Promise.all([R.patterned,ee]),se(),c.onProgress?.(.85);let te=kn(C.uniforms,fe.film,D);h(te.target),q.add(C.solid,C.glass,te.surface,te.shown,te.mask,W.sky),C.glass.renderOrder=5,q.traverse(l=>{l.matrixAutoUpdate=!1});let j=new Ro;h(j),j.add(C.mirrored,te.picture),C.mirrored.matrixAutoUpdate=!1;let it={at:[0,-.6,Go.z],u:[6.1,0,0],v:[0,0,9.9],round:!0},Z={at:[0,Pe.y,Pe.z],u:[Pe.half-.1,0,0],v:[0,Pe.high-.1,0]};W.walls=[it];let qe=new va,He=new uo(2,2),s="in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}",f=new Lt(He,new Ft({glslVersion:St,depthTest:!1,depthWrite:!1,uniforms:{probeA:W.optics.probeA,probeB:W.optics.probeB,probeMix:W.optics.probeMix},vertexShader:s,fragmentShader:"precision highp float;in vec2 uv;out vec4 o;uniform sampler2D probeA,probeB;uniform float probeMix;void main(){o=vec4(min(mix(textureLod(probeA,uv,.5),textureLod(probeB,uv,.5),probeMix).rgb,vec3(24.)),1.);}"})),F=new xo(4,1,{type:oa,depthBuffer:!1,minFilter:Xo,magFilter:Xo});h(F);let x=new Lt(He,new Ft({glslVersion:St,depthTest:!1,depthWrite:!1,uniforms:{globe:fe.globe},vertexShader:s,fragmentShader:`precision highp float;out vec4 o;uniform sampler2D globe;
void main(){int k=int(gl_FragCoord.x);vec3 s=vec3(0.);float w=0.;for(int i=0;i<16;i++)for(int j=0;j<16;j++){float y=1.-(float(i)+.5)/8.,u=smoothstep(0.,.55,y),q=smoothstep(0.,.35,-y),m=k==0?u:k==1?1.-u-q:q;s+=textureLod(globe,vec2((float(j)+.5)/16.,.5+.5*sign(y)*sqrt(abs(y))),5.).rgb*m;w+=m;}o=vec4(s/w,1.);}`}));for(let l of[f,x])l.frustumCulled=!1,h(l);let g=new Float32Array(16),B=[fe.skyUp,fe.skyMid,fe.skyDown].map(l=>l.value),J=!1,Se=l=>B.forEach(($,he)=>{let be=new Be(g[he*4],g[he*4+1],g[he*4+2]),Ge=be.x*.25+be.y*.65+be.z*.1;be.lerp(new Be(Ge,Ge,Ge),.25),[be.x,be.y,be.z].every(Number.isFinite)&&$.lerp(be,l)});function pe(l=!1){let $=k.getRenderTarget();k.setRenderTarget(z),k.render(f,qe),J||(k.setRenderTarget(F),k.render(x,qe),l?(k.readRenderTargetPixels(F,0,0,4,1,g),Se(1)):(J=!0,k.readRenderTargetPixelsAsync(F,0,0,4,1,g).then(()=>{J=!1,Se(.5)},()=>{J=!1}))),k.setRenderTarget($)}let ge={moment:"golden",sun:Ea.golden.sun,azimuth:Ea.golden.azimuth,speed:4},xe=()=>W.set({sun:ge.sun,azimuth:ge.azimuth,cover:.5,cirrus:.6,wings:1,halo:1,mist:.2,rays:.6,wind:8.5,crisp:1,stir:m?0:1,banks:.7,speed:m?0:.012*ge.speed,flash:m?0:1}),oe=!0,N=-1,ve=0;function ae(l){let $=Ea[l];$&&(Object.assign(ge,{moment:l,sun:$.sun,azimuth:$.azimuth}),xe(),oe=!0,N=-1,d())}function X(l){!Tn.some($=>$[0]===l)||l===W.kind||(W.grow(l),oe=!0,d())}let ze=()=>{let l=i.position,$=Math.max(Math.abs(l.x)-na.x,-3.4-l.z,l.z-na.back,l.y-5.2,-l.y)/2.4;return 1-mo.smoothstep($,0,1)};function Ke(l){let $=W.light,he=$.gain,be=.18+.82*W.clouds.shade,Ge=fe.sunTone.value,Fe=1-mo.smoothstep(ge.sun,-4,16);ve+=((De&&A?1:0)-ve)*(oe?1:1-Math.exp(-l*1.6));let Ie=1-.38*ve,lt=.235*he*be*Ie;Ge.setRGB(($.low[0]+$.high[0])*.5*lt,($.low[1]+$.high[1])*.5*lt,($.low[2]+$.high[2])*.5*lt),fe.sunWay.value.fromArray($.lamp).normalize(),fe.sunWay.value.y<.02&&(fe.sunWay.value.y=.02,fe.sunWay.value.normalize());let eo=(.3+.62*Fe)*(1-.45*ve);N=N<0?eo:N+(eo-N)*(1-Math.exp(-l*1.5)),fe.globes.value=N;let qt=ze();C.uniforms.expose.value=(1.12+.52*qt+.12*Fe)*(1-.06*ve),fe.filmGain.value=1.05+1*Fe,fe.filmOn.value=T.film==="none"&&!De?0:1,te.glow.value=1,k.toneMappingExposure=.853*(1-.2*ve),C.glance([...$.lamp.map(Mt=>Mt.toFixed(2)),Math.round(Math.log2(1e-4+B[1].y)*5),Math.round(N*12),Math.round(be*4)].join())}let U=null,de=!1,_=!1,M;async function le(l,$){if(M=$,de=l,U){l&&U.retry(),$&&U.seating($),U.show(l),gt="",d();return}if(!l||_||u)return;_=!0;let he;try{let{createGuests:be}=await import("./house-guests.js?v=d31d03edab6152e1");if(se(),!de)return;he=await be(k,C.uniforms,T,d,{lite:D}),se(),he.onFailure(()=>{u||c.onGuestError?.()}),he.settings.lively=!m,he.show(!1),await k.compileAsync(he.sample(),i,q).catch(()=>{}),se(),q.add(he.root),U=he,M&&he.seating(M),he.show(de),gt="",d()}catch(be){throw he?.dispose(),he&&wa(he.root),be}finally{_=!1}}let me=new ya,y={kind:"back",seat:xr,place:"bar",yaw:0,tilt:0,far:19,fov:58},ce=new Be(0,1.5,7.3),p=new Be,V=new bo,K=new bo,v=new Be,Q=new Be(1,0,0),ke=new Be(0,1,0),Te=new Be(0,1.1,1.4),Ae=1.5,We=1,Oe=58,Qe=58,Ce=new Be,ot=new bo,re=new Set,Ee={x:0,y:0},Ne={x:0,y:0},Ye=new Be,Je=new Be(Pe.x,Pe.y,Pe.z),Xe=()=>{y.yaw+=Ee.x,y.tilt+=Ee.y,Ee.x=Ee.y=Ne.x=Ne.y=0},$e=(l,$)=>{De&&(l||$)&&me.look(),Ee.x+=l,Ee.y=Io(y.tilt+Ee.y+$,-1.5,y.kind==="outside"?1.2:1.5)-y.tilt,m&&Xe(),d()},st=()=>Math.abs(Ee.x)+Math.abs(Ee.y)>1e-5||Math.abs(Ne.x)+Math.abs(Ne.y)>2e-4;function et(l){if(!st()){Ee.x=Ee.y=Ne.x=Ne.y=0;return}let $=10.5,he=Math.max(1,Math.ceil(l/.006)),be=l/he;for(let Ge=0;Ge<he;Ge++)for(let Fe of["x","y"]){Ne[Fe]+=(Ee[Fe]*$*$-2*$*Ne[Fe])*be;let je=Ne[Fe]*be;Ee[Fe]-=je,Fe==="x"?y.yaw+=je:y.tilt=Io(y.tilt+je,-1.5,1.5)}}let zt=(l,$)=>{v.copy($).sub(l),y.yaw=Math.atan2(v.x,-v.z),y.tilt=Math.atan2(v.y,Math.hypot(v.x,v.z))};function Ve(){if(y.kind==="sit"){let l=ro[y.seat];p.copy(l.eye).applyQuaternion(l.turn).add(l.at)}else y.kind==="place"?p.set(...Yo[y.place].eye):y.kind==="back"?p.set(0,3.98,8.95):y.kind==="walk"&&p.set(ce.x,Ae+1.66,ce.z);V.setFromAxisAngle(ke,-y.yaw).multiply(K.setFromAxisAngle(Q,y.tilt)),y.kind==="outside"&&(v.set(0,0,1).applyQuaternion(V),p.copy(Te).addScaledVector(v,y.far))}function Nt(){let l=y.kind==="outside"||y.kind==="back"?new Be(0,2.25,9.5):p.clone();if(y.kind==="sit"){let he=ro[y.seat];l.copy(he.at).addScaledVector(v.set(0,0,-1).applyQuaternion(he.turn),.9)}let $=1e9;ce.set(0,1.5,7.5);for(let he=-5.4;he<=5.4;he+=.2)for(let be=-8;be<=11.8;be+=.2)for(let Ge of[ra(be)]){let Fe=(he-l.x)**2+(be-l.z)**2;Fe<$&&An(he,be,Ge)!==null&&($=Fe,ce.set(he,Ge,be))}Ae=ce.y}let Ct=()=>y.kind==="back"||y.kind==="sit";function Gt(l,$=l==="place"?y.place:y.seat,he=!1){if(u||l==="place"&&(typeof $!="string"||!Object.hasOwn(Yo,$))||l==="sit"&&(typeof $!="number"||!ro[$]))return;Ee.x=Ee.y=Ne.x=Ne.y=0,Ye.set(0,0,0),l==="outside"&&ct(),l==="walk"&&y.kind!=="walk"&&(Nt(),y.tilt=Io(y.tilt,-.35,.3)),p.lengthSq()&&(Ce.copy(i.position),ot.copy(i.quaternion),Oe=i.fov,We=he||m?1:0);let be=y.kind;if(y.kind=l,typeof $=="string"?y.place=$:y.seat=$,y.fov=58,l==="sit"?(Ve(),zt(p,Je),y.fov=62,T.film==="none"&&!De&&(y.tilt*=.8,y.yaw*=.5)):l==="place"?(Ve(),zt(p,new Be(...Yo[y.place].look)),y.fov=Yo[y.place].fov):l==="back"?(Ve(),zt(p,Je),y.tilt-=.03,y.fov=60):l==="outside"?(y.yaw=-2.35,y.tilt=-.2,y.far=27,y.fov=44):(y.fov=66,(be==="outside"||be==="back")&&(y.yaw=0)),Ve(),me.reset(V),Ct()&&De){let Ge=V.clone().invert();for(let Fe of[-Pe.half,Pe.half])for(let je of[-Pe.high,Pe.high]){let Ie=v.set(Pe.x+Fe,Pe.y+je,Pe.z).sub(p).applyQuaternion(Ge);if(Ie.z>=-.3)continue;let lt=Math.max(Math.abs(Ie.x)/1.45,Math.abs(Ie.y))/(-Ie.z*.96);y.fov=Math.max(y.fov,Math.min(108,mo.radToDeg(2*Math.atan(lt))))}}c.onView?.(l,y.seat),d()}function ko(){if(ct(),De&&me.centered&&Ct()){me.focus(),d();return}Gt(y.kind==="sit"?"sit":"back"),De&&me.focus()}let ut=-1,Ot=0,H=0,_e=0,at=!1,yt=!1,pt=null,wt=0,mt=new oo;function ct(){at&&(at=!1,mt.set(0,0),delete e.dataset.free,document.pointerLockElement===e&&document.exitPointerLock())}function vt(l){let $=(Ge,Fe)=>Number(re.has(Ge))-Number(re.has(Fe)),he=$("d","a"),be=$("w","s");if(v.set(he,0,-be),(he||be)&&v.multiplyScalar((re.has("shift")?3.6:1.7)/Math.hypot(he,be)),Ye.lerp(v,1-Math.exp(-l*(he||be?9:12))),!he&&!be&&Ye.length()<.02&&Ye.set(0,0,0),Ye.lengthSq()>0){v.copy(Ye).applyAxisAngle(ke,-y.yaw).multiplyScalar(l);let Ge=Math.max(1,Math.ceil(l*Ye.length()/.03)),Fe=(je,Ie)=>{let lt=An(ce.x+je,ce.z+Ie,ce.y);return lt===null?!1:(ce.set(ce.x+je,lt,ce.z+Ie),!0)};for(let je=0;je<Ge;je++)if(!Fe(v.x/Ge,v.z/Ge)&&!Fe(v.x/Ge,0)&&!Fe(0,v.z/Ge)){let Ie=Math.hypot(v.x,v.z)/Ge,lt=Math.atan2(v.z,v.x);Fe(Ie*.7*Math.cos(lt+.8),Ie*.7*Math.sin(lt+.8))||Fe(Ie*.7*Math.cos(lt-.8),Ie*.7*Math.sin(lt-.8))}}Ae+=(ce.y-Ae)*(1-Math.exp(-l*11)),Math.abs(ce.y-Ae)<5e-4&&(Ae=ce.y)}let De=null,bt="",dt=!1,gt="",Ut=new Vt,kt=new Vt,rt=new ao,Xt=new Be;function ta(){let l=ro.map(he=>he.turn.clone().invert()),$=0;for(let he=0;he<9;he++)for(let be=0;be<6;be++){Xt.set(Pe.x+Pe.half*(he/4-1),Pe.y+Pe.high*(be/2.5-1),Pe.z).sub(i.position);let Ge=Xt.length();if(Xt.divideScalar(Ge),ro.some((Fe,je)=>{if(y.kind==="sit"&&je===y.seat)return!1;let Ie=i.position.clone().sub(Fe.at).applyQuaternion(l[je]),lt=Xt.clone().applyQuaternion(l[je]);for(let[eo,qt,Mt,to]of Fe.kind==="hanging"?[[-.5,.1,.66,0]]:Fe.kind==="daybed"?[[.1,.72,.6,.6]]:Fe.kind==="stool"?[[.3,.98,.24,.1]]:Fe.kind==="sack"?U?.on&&U.taken(je)?[[-.19,.36,.4,.25],[.1,.62,.27,0]]:Fe.label.startsWith("stool")?[]:[[-.19,.36,.4,.25]]:[[.1,.72,.48,.2]]){let Kt=(to-Ie.z)/lt.z;if(Kt<=0||Kt>Ge)continue;let Ho=Ie.x+lt.x*Kt,Ya=Ie.y+lt.y*Kt;if(Math.abs(Ho)<Mt&&Ya>eo&&Ya<qt)return!0}return!1}))$++;else if(Xt.y){let Fe=(5.3-i.position.y)/Xt.y,je=i.position.x+Xt.x*Fe,Ie=i.position.z+Xt.z*Fe;Fe>0&&Fe<Ge&&Math.abs(je)<6.3&&Ie>-1.9&&Ie<14&&$++}}return $>2}let Mo=!1,fa=0;function ma(){let l=De.querySelector("iframe,.embed"),$=De.closest(".asi-screen");if(!l)return!1;let he=getComputedStyle(De);if(he.visibility!=="visible"||he.opacity!=="1")return!1;let be=l.getBoundingClientRect(),Ge=e.getBoundingClientRect(),Fe=[],je=[];for(let[to,Kt]of[[-1,1],[1,1],[1,-1],[-1,-1]])rt.set(Pe.x+to*Pe.half,Pe.y+Kt*Pe.high,Pe.z,1).applyMatrix4(kt.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse)),Fe.push(Ge.left+(rt.x/rt.w+1)/2*Ge.width),je.push(Ge.top+(1-rt.y/rt.w)/2*Ge.height);let Ie=Math.min(...Fe),lt=Math.max(...Fe),eo=Math.min(...je),qt=Math.max(...je);if([be.left-Ie,be.right-lt,be.top-eo,be.bottom-qt].some(to=>Math.abs(to)>3))return!1;if(!$)return!0;let Mt=$.getBoundingClientRect();return Mt.left<Ie+3&&Mt.right>lt-3&&Mt.top<eo+3&&Mt.bottom>qt-3}function _a(){let l=!!De&&A&&!dt&&We>=1&&Tt>20,$=l&&(fa++%30?Mo:ma());l||(fa=0),$!==Mo&&(Mo=$,te.mask.visible=$,W.walls=$?[Z,it]:[it])}function Ra(){if(!De){gt="";return}let l=[...i.matrixWorld.elements,i.fov,e.clientWidth,e.clientHeight].join(),$=l!==gt;gt=l;let he=e.clientWidth,be=e.clientHeight,{half:Ge,high:Fe,x:je,y:Ie,z:lt}=Pe;if(Ut.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),$&&(dt=i.position.z<=lt+.05||[[-1,1],[1,1],[1,-1],[-1,-1]].some(([Kt,Ho])=>(rt.set(je+Kt*Ge,Ie+Ho*Fe,lt,1).applyMatrix4(Ut),rt.w<.3||Math.abs(rt.x)>rt.w||Math.abs(rt.y)>rt.w))||y.kind==="place"||y.kind==="outside"||ta()),De.hasAttribute("data-corner")!==dt&&De.toggleAttribute("data-corner",dt),dt)return;let eo=1920,qt=1080;kt.set(2*Ge/eo,0,0,je-Ge,0,-2*Fe/qt,0,Ie+Fe,0,0,0,lt,0,0,0,1),Ut.multiply(kt),kt.set(he/2,0,0,he/2,0,-be/2,0,be/2,0,0,0,0,0,0,0,1);let Mt=kt.multiply(Ut).elements;Mt[8]=Mt[9]=Mt[11]=Mt[14]=Mt[2]=Mt[6]=0,Mt[10]=1;let to=`matrix3d(${Mt.map(Kt=>+Kt.toPrecision(9)).join(",")})`;(to!==bt||!De.style.transform)&&(bt=to,Object.assign(De.style,{position:"absolute",left:"0",top:"0",width:eo+"px",height:qt+"px",transformOrigin:"0 0",transform:to}))}let La=D?15e5:83e5,no=1,Yt=16,lo=0,co=0,No=6,Po=0;function Sa(l){if(Po=l>=.0999?Po+1:0,Po&&Po<25){lo=co=0;return}qo<50||We<1||(Yt+=(l*1e3-Yt)*.03,co=Yt<18.5?co+l:0,lo=Yt>24?lo+l:0,lo>1&&no>.42?(no*=Yt>45?.72:.86,Yt=15,lo=co=0,No=Math.min(600,No*2),Wt=0,no<.62&&W.clouds.tier==="high"&&W.tier("eco").then(()=>{Y||(xe(),oe=!0)}).catch(()=>{})):no<1&&co>No&&(no=Math.min(1,no/.88),co=0,Wt=0))}let ho=0,qo=0,Wt=0,Qt=0,L=0,ue=0,Me=null,Re=0,ye=0,nt=0,At="",Tt=0,$t=new oo;function Bt(l){C.pick(l,te.target.height,1,!0);let $=C.uniforms;$.probing.value=1,te.picture.visible=fe.filmOn.value>.5,j.add(W.sky),U?.on&&(U.root.visible=!0,j.add(U.root));let he=k.toneMapping;k.toneMapping=Ja,k.render(j,l),k.toneMapping=he,q.add(W.sky),U?.on&&q.add(U.root),$.probing.value=0}function Zt(l){if(I=0,!t||u||document.hidden||!e.clientWidth||!e.clientHeight)return;if(ho&&l-ho<(D||De&&A&&Tt>30?30:11)&&We>=1&&De===Me&&Wt===e.clientWidth&&Qt===e.clientHeight){d();return}let $=ho?Math.min(.2,Math.max(0,(l-ho)/1e3)):0,he=Math.min(.05,$),be=(Ie,lt)=>Number(re.has(Ie))-Number(re.has(lt));ho=l;{let Ie=be("arrowright","arrowleft"),lt=be("arrowup","arrowdown");(Ie||lt)&&$e(Ie*he*1.5,lt*he*1.2)}if(at&&!document.pointerLockElement&&mt.lengthSq()>0&&$e(mt.x*he*1.9,-mt.y*he*1.3),et(he),y.kind==="walk"&&vt(he),Ve(),We<1){We=Math.min(1,We+$/1.5);let Ie=We*We*We*(We*(We*6-15)+10);i.position.copy(Ce).lerp(p,Ie),i.quaternion.copy(ot).slerp(V,Ie),Qe=Oe+(y.fov-Oe)*Ie}else i.position.copy(p),i.quaternion.copy(V),Qe=y.fov;if(De!==Me||Wt!==e.clientWidth||Qt!==e.clientHeight){Me=De;let Ie=De?.closest?.(".watch");L=Ie?.querySelector(".watchStrip")?.offsetHeight??0,ue=Ie?.querySelector(".asi-dock")?.offsetHeight??0}(Wt!==e.clientWidth||Qt!==e.clientHeight)&&(Wt=e.clientWidth,Qt=e.clientHeight,k.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(La/(Wt*Qt)))*no),k.setSize(Wt,Qt,!1));let Ge=Math.max(Qt*.5,Qt-L-ue);i.aspect=Wt/Ge,i.fov=Math.min(108,mo.radToDeg(2*Math.atan(Math.tan(mo.degToRad(Qe/2))*Math.max(1,1.45/i.aspect)))),i.setViewOffset(Wt,Ge,0,-L,Wt,Qt),We>=1&&Ct()&&me.apply(i,!!De&&A,$,m,De&&y.kind==="back"?Ge:0),i.updateMatrixWorld();let Fe=[...i.matrixWorld.elements,...i.projectionMatrix.elements].join();Tt=Fe===At?Tt+1:0,At=Fe,k.info.reset(),k.getDrawingBufferSize($t),W.clouds.calm=De&&A?0:De?.15:y.kind==="sit"||y.kind==="back"?.35:1,oe&&W.draw(i,0,.05),nt+=$,(oe||Tt<4||l-ye>24)&&(ye=l,W.draw(i,m?0:Math.min(.08,nt),nt),nt=0),(oe||qo%5===0)&&pe(oe),Ke(he),T.update($),C.shadows(k,fe.sunWay.value),C.mirrors(k,oe),oe=!1,U?.on&&(U.root.visible=!0,U.update(Math.min(.1,$),i,$t.y,y.kind==="sit"&&We>=1?y.seat:-1,!0)),te.time.value+=m?0:he*1.15,C.uniforms.breeze.value+=m?0:he;let je=te.seen(i);te.surface.visible=je,je&&l-Re>(Mo?60:22)&&(Re=l,te.reflect(k,i,Bt)),Ra(),_a(),te.shown.visible=!!De&&dt&&Jt,C.pick(i,$t.y),k.setRenderTarget(null),k.render(q,i),++qo===1&&c.onFirst?.(),Sa($),d()}let It,Jt=!1,To={glow(l){Jt=!1,T.glow(l)},mirror(l){Jt=!0,T.mirror(l)},get film(){return T.film}};function Pt(l){if(l!==De){if(It?.(),It=void 0,De=l,bt=gt="",dt=!1,l){let $=["position","left","top","width","height","transform-origin","transform"],he=$.map(be=>[be,l.style.getPropertyValue(be),l.style.getPropertyPriority(be)]);It=()=>{for(let[be,Ge,Fe]of he)l.style.setProperty(be,Ge,Fe);l.removeAttribute("data-corner")},Gt(y.kind==="sit"?"sit":"back",y.seat,!0)}else me.playback();T.show(l?"player":"none"),d()}}let Ue=()=>2.25/Math.max(420,e.clientHeight),ht=0,Rt=!1,io=()=>{clearTimeout(ht),ht=0};e.onpointerdown=l=>{ut!==-1||!l.isPrimary||l.button!==0||(io(),e.focus({preventScroll:!0}),document.pointerLockElement?ct():(ut=l.pointerId,e.setPointerCapture(ut)),Ot=l.clientX,H=l.clientY,_e=0)},e.onpointermove=l=>{if(at&&ut===-1){if(document.pointerLockElement){let be=Ge=>Io(Ge,-160,160);$e(be(l.movementX)*Ue(),-be(l.movementY)*Ue())}else{let be=je=>Io(je,-90,90),Ge=e.getBoundingClientRect(),Fe=je=>Math.sign(je)*Math.max(0,Math.abs(je)-.72)/.28;pt!==null&&$e(be(l.clientX-pt)*Ue(),-be(l.clientY-wt)*Ue()),pt=l.clientX,wt=l.clientY,mt.set(Fe((l.clientX-Ge.left)/e.clientWidth*2-1),Fe((l.clientY-Ge.top)/e.clientHeight*2-1)),d()}return}if(ut!==l.pointerId)return;let $=l.clientX-Ot,he=l.clientY-H;_e+=Math.abs($)+Math.abs(he),!(_e<3)&&(Ot=l.clientX,H=l.clientY,$e($*.0025,-he*.0025))},e.onpointerleave=()=>mt.set(0,0),document.addEventListener("pointerlockchange",()=>{!document.pointerLockElement&&at&&yt&&ct(),yt=document.pointerLockElement===e},{signal:b});function jt(){at=!0,pt=null,mt.set(0,0),e.dataset.free="";try{e.requestPointerLock()?.catch?.(()=>{})}catch{}}e.onlostpointercapture=l=>{if(ut=-1,!(_e>5)){if(at){ct();return}l.pointerType==="touch"||y.kind==="outside"?zo(l):ht=window.setTimeout(()=>zo(l),320)}};function zo(l){let $=e.getBoundingClientRect();v.set((l.clientX-$.left)/e.clientWidth*2-1,1-(l.clientY-$.top)/e.clientHeight*2,.5).unproject(i).sub(i.position).normalize();let he=v.clone(),be=new fr,Ge=new Be,Fe=90,je=-1,Ie=(qt,Mt)=>new da(new Be(...qt),new Be(...Mt)),lt={chair:Ie([-.56,0,-.6],[.56,.8,.6]),hanging:Ie([-.72,-.58,-.52],[.72,.15,.52]),daybed:Ie([-.7,0,-.9],[.7,.8,.9]),sack:Ie([-.36,-.19,-.46],[.36,.34,.46]),stool:Ie([-.26,0,-.26],[.26,1,.26])},eo=Ie([-.31,-.12,-.36],[.31,.66,.36]);ro.forEach((qt,Mt)=>{let to=!!U?.on&&U.taken(Mt);if(y.kind==="sit"&&Mt===y.seat||qt.at.distanceTo(i.position)>16||qt.label.startsWith("stool")&&!to)return;let Kt=qt.turn.clone().invert();if(be.origin.copy(i.position).sub(qt.at).applyQuaternion(Kt),be.direction.copy(he).applyQuaternion(Kt),be.intersectBox(to?eo:lt[qt.kind],Ge)){let Ho=Ge.distanceTo(be.origin);Ho<Fe&&(Fe=Ho,je=Mt)}}),je>=0&&U?.on&&U.taken(je)?(U.poke(je),d()):je>=0?Gt("sit",je):l.pointerType!=="touch"&&y.kind!=="outside"&&jt()}function Ao(l){l>0&&(y.kind==="outside"?y.far=Io(y.far*l,16,70):De&&Ct()&&me.zoom(l)||(y.fov=Io(y.fov*l,14,108)),d())}e.addEventListener("wheel",l=>{l.ctrlKey||l.metaKey||(l.preventDefault(),Ao(Ar(l.deltaY)))},{passive:!1,signal:b}),e.addEventListener("click",l=>{l.detail===1&&(Rt=_e>5)},{signal:b}),e.ondblclick=l=>{if(io(),!(Rt||_e>5||l.button!==0||l.altKey||l.ctrlKey||l.metaKey||l.shiftKey||e.closest?.(".asi-stage")?.querySelector(".asi-panel:not([hidden])"))){if(y.kind==="outside"&&!De){Gt(y.kind);return}vo(),c.onReturnToFlow?.()}};let Vo=(l,$)=>{$?(re.add(l),d()):re.delete(l)};function vo(){io(),re.clear(),mt.set(0,0),ct(),ut=-1,ho=0}e.addEventListener("keydown",l=>{if(l.ctrlKey||l.altKey||l.metaKey||!t||l.target!==e)return;let $=l.key.toLowerCase();if($==="escape")ct();else if($==="g")l.repeat||c.onToggle?.();else if($==="h")ko();else if(["w","a","s","d","shift"].includes($))$.length===1&&y.kind!=="walk"&&Gt("walk"),Vo($,!0);else if(!Er(l,(he,be)=>$e(-he,be),Ao,ko))return;l.preventDefault(),l.stopPropagation()},{signal:b}),e.addEventListener("keyup",l=>Vo(l.key.toLowerCase(),!1),{signal:b}),e.addEventListener("blur",vo,{signal:b}),window.addEventListener("blur",vo,{signal:b}),document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(I),I=0,vo()):d()},{signal:b});let Eo=new ResizeObserver(d);return Eo.observe(e),we=()=>{Eo.disconnect(),e.onpointermove=e.onpointerdown=e.onlostpointercapture=e.onpointerleave=e.ondblclick=null,vo(),It?.(),De=null,U?.dispose(),te.dispose(),He.dispose(),T.dispose(),G()},T.show("none"),xe(),Gt("back",void 0,!0),await k.compileAsync(q,i).catch(()=>{}),se(),c.onProgress?.(1),{scene:q,mirrored:j,under:Bt,film:To,get hidden(){return Mo},view:y,sky:W,model:C,pool:te,light:fe,state:ge,go:Gt,center:ko,playback(){me.playback(),d()},turnBy:$e,press:Vo,zoom:Ao,moment:ae,weather:X,invite:le,redraw:d,player:Pt,get guests(){return U},start(){ho=0,d()},stop:vo,calm(l){U&&(U.settings.lively=!l),xe(),d()},get frames(){return qo},get triangles(){return C.triangles}}}}export{Us as createHouse,An as ground,Ea as moments,En as setSource,Tn as skies};
/*Cloud engine for ASITube, December 2026. Original code.

Ideas learned from, no code copied:
- Cloud Lab by Lovis Odin, MIT licence, https://github.com/lovisdotio/cloud-lab
  (clouds built from seeded ellipsoids, a cached light volume, several orders of scattering)
- Vitrine by Felix Yang, MIT licence, https://github.com/felixpy/vitrine
  (temporal rebuilding of a low resolution cloud picture, clipping of its history)
*/
