import{A as Y,Aa as Ze,Ba as So,C as ha,D as tt,Da as it,Ea as ct,F as xa,Fa as Lo,G as wo,Ga as Ao,H as He,J as gt,K as he,L as Ca,M as at,N as ua,O as yo,P as Ne,Q as Eo,R as Ut,S as zo,T as ye,U as Nt,V as Va,W as ba,X as ko,Y as To,Z as Ro,_ as Oa,a as po,aa as ot,b as Tt,ba as Mo,ca as ze,da as wt,ea as Po,fa as rt,g as ho,ga as Ho,h as xo,ha as se,i as ut,ia as ue,j as $a,ja as st,k as Ve,ka as Da,l as Qe,la as X,ma as nt,n as uo,na as _e,o as bt,oa as ge,p as bo,pa as je,q as vo,qa as Ye,ra as qo,s as da,sa as Rt,ta as Ia,u as go,ua as Oe,va as $e,w as Ee,wa as Xt,xa as B,y as vt,ya as Ce,za as Se}from"./classic-core.js?v=573d5f4aeeb841ad";function Fo(){let e=new Y,i=new He,u=new Y,f=(X.high+X.low)/2,b=0,o=!1;function t(d,p,w){let r=p&&!o?1:0;return b===r?!1:(b=w?r?Math.min(1,b+d/.85):Math.max(0,b-d/.58):r,!0)}function a(d,p,w){let{at:r}=p,m=d.aspect;e.set(r.x*.25,3.3,X.z),i.lookAt(r,e,d.up).setPosition(r).invert();let c=Math.max(.12,.965-Math.abs(w.x)),y=Math.max(.12,.965-Math.abs(w.y)),x=0;for(let k of[-X.half,X.half])for(let P of[X.low,X.high])u.set(k,P,X.z).applyMatrix4(i),x=Math.max(x,Math.abs(u.x)/(-u.z*m*c),Math.abs(u.y)/(-u.z*y));if(d.fov=Math.max(d.fov,360/Math.PI*Math.atan(x)),!b)return;let v=Math.tan(d.fov*Math.PI/360),h=Math.max(X.half/(m*c),(X.high-f)/y)*.965/(.93*v),s=b*b*(3-2*b),l=d.position;l.x=r.x*(1-s),l.z=r.z+(X.z+h-r.z)*s,l.y=f+(r.y-f)*(1-s)**3;let g=(k,P)=>Math.atan2(.75*k,P-X.z),E=(k,P,$,H)=>Math.atan2(H-P,Math.hypot(.75*k,$-X.z));d.rotation.set(p.pitch-E(r.x,r.y,r.z,3.3)+E(l.x,l.y,l.z,3.3+(f-3.3)*s),p.yaw-g(r.x,r.z)+g(l.x,l.z),0,"YXZ")}return{advance:t,place:a,look(){o=!0},center(){o=!1},detach(){b=0,o=!1},get moving(){return b>0&&b<1}}}var S0=["none","orbit","neon","aurora","fireworks","video","player"],L0=`precision highp float;precision highp int;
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
else if(which==7){
vec2 p=vec2(.04,.15)+uv*vec2(.92,.76),stepUV=vec2(.24/48.,.21/27.);
vec3 sum=vec3(0.);
for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2){
vec3 s=texture(video,p+stepUV*vec2(float(i),float(j))).rgb;
sum+=s*s;
}
c=sum*.25;
}
else if(which==8)c=texture(video,uv).rgb;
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
}`;function No(e,i){let u=i?960:1920,f=Math.round(u*9/16),b=new tt(u,f,{type:bt,depthBuffer:!1,generateMipmaps:!0,minFilter:Qe,magFilter:Ve});b.texture.anisotropy=8;let o=new ze({glslVersion:Ee,depthTest:!1,depthWrite:!1,fragmentShader:L0,vertexShader:"precision highp float;in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}",uniforms:{time:{value:0},which:{value:0},shown:{value:1},video:{value:null},fit:{value:new vt(1,1)},zones:{value:Array.from({length:8},()=>new Y)}}}),t=new ye(new ot(2,2),o),a=new wt;t.frustumCulled=!1;let d=new Float32Array(24),p=null,w=!1,r=0,m=-1;function c(){return v&&"requestVideoFrameCallback"in v?o.uniforms.video.value?.version:v?.currentTime}function y(){o.uniforms.video.value?.dispose(),o.uniforms.video.value=null,p?.dispose(),p=null,v=null,w=!1,m=-1}let x="none",v=null,h=!0,s=0;return{texture:b.texture,width:u,get film(){return x},get moving(){return x==="video"?!!v&&!v.paused:x==="player"?w?c()!==m:r>0:x!=="none"},show(l){v&&l!=="video"&&y(),x=l,w=!1,o.uniforms.which.value=S0.indexOf(l),h=!0},video(l){y(),v=l;let g=new To(l);g.colorSpace=da,g.minFilter=g.magFilter=Ve,g.generateMipmaps=!1,g.needsUpdate=!0,o.uniforms.video.value=g,this.show("video")},glow(l){for(let g=0;g<24;g++)d[g]=l[6+g];(x!=="player"||w)&&this.show("player"),r=1.2},mirror(l){w&&v===l||(this.video(l),p=new tt(48,27,{depthBuffer:!1,generateMipmaps:!1}),x="player",w=!0,r=0)},get synced(){return w},bright(l){o.uniforms.shown.value!==l&&(o.uniforms.shown.value=l,h=!0)},update(l){if(!h&&!this.moving)return!1;if(w&&p&&v){if(v.readyState<2||!v.videoWidth)return!1;let g=o.uniforms.video.value;return m=c()??-1,o.uniforms.which.value=7,e.setRenderTarget(p),e.render(t,a),o.uniforms.which.value=8,o.uniforms.video.value=p.texture,e.setRenderTarget(b),e.render(t,a),o.uniforms.video.value=g,h=!1,!0}if(s+=l,o.uniforms.time.value=s,r>0){let g=o.uniforms.zones.value,E=1-Math.exp(-Math.max(l,.001)*9);r-=l,g.forEach((k,P)=>{k.x+=(d[P*3]-k.x)*E,k.y+=(d[P*3+1]-k.y)*E,k.z+=(d[P*3+2]-k.z)*E})}if(v){let g=(v.videoWidth||16)/(v.videoHeight||9)/(u/f);o.uniforms.fit.value.set(Math.min(1,g),Math.min(1,1/g))}return e.setRenderTarget(b),e.render(t,a),h=!1,!0},warm(){let l=e.getRenderTarget();e.setRenderTarget(b);let g=e.compileAsync(t,a);return e.setRenderTarget(l),g},seek(l){s=l,h=!0},dispose(){b.dispose(),y(),o.dispose(),t.geometry.dispose()}}}var $o="ABCDEF",Mt=1024,$t={top:448,step:170,high:160};function Co(){let e=document.createElement("canvas");e.width=e.height=Mt;let i=e.getContext("2d");i.fillStyle="#000",i.fillRect(0,0,Mt,Mt),i.fillStyle="#fff",i.textAlign="center",i.textBaseline="middle";let u='Didot, "Bodoni MT", "Playfair Display", Georgia, "Times New Roman", serif',f=(t,a,d,p,w,r=u,m="400")=>{do i.font=`${m} ${p}px ${r}`,p-=2;while(i.measureText(t).width>w&&p>8);i.fillText(t,a,d)};Se.forEach((t,a)=>f(t.label,(a%10+.5)*102.4,(Math.floor(a/10)+.5)*51.2+2,44,88,u,"600"));for(let t=0;t<6;t++)f($o[t],t*128+64,380,118,110,u,"600");i.save(),i.translate(752,312),i.lineCap=i.lineJoin="round",i.strokeStyle="#fff",i.fillRect(150,18,62,96),i.globalCompositeOperation="destination-out",i.fillStyle="#000",i.globalCompositeOperation="source-over",i.beginPath(),i.arc(116,30,10,0,7),i.fillStyle="#fff",i.fill();let b=(t,...a)=>{i.lineWidth=t,i.beginPath(),i.moveTo(a[0],a[1]);for(let d=2;d<a.length;d+=2)i.lineTo(a[d],a[d+1]);i.stroke()};b(15,107,50,96,72),b(9,108,48,126,60,140,54),b(9,104,48,86,50,76,64),b(10,98,74,114,86,112,108),b(10,94,74,82,92,62,94),i.restore(),[["AMBER TIDE","The sea remembers every sunset"],["A RING OF SALT","One planet. One keeper."],["LAST CURTAIN CALL","Tonight, the house is full"]].forEach(([t,a],d)=>{let p=$t.top+d*$t.step;f(t.split("").join("\u200A"),512,p+58,96,960),f(a,512,p+130,40,900,"Georgia, serif","italic 400")});let o=new Ro(e);return o.flipY=!1,o.colorSpace=da,o.anisotropy=8,o.generateMipmaps=!0,o.minFilter=Qe,o}var De={brass:0,plate:1,letter:2,exit:3,bulb:4,shell:5,black:6};function A0(){let e=[],i=[],u=[],f=[],b=[],o=(r,m,c,y,x)=>(e.push(r.x,r.y,r.z),i.push(m.x,m.y,m.z),u.push(c,y),f.push(x),e.length/3-1),t=r=>new Y(...r),a=new Y(0,1,0),d=(r,m,c,y,x,v,h,s,l,g=De.brass,E=.004)=>{let k=t(r),P=t(m),$=P.clone().cross(c).normalize(),H=[],D=z=>{let R=[],A=Math.max(.001,v-z);for(let[O,_,j]of[[1,-1,-90],[1,1,0],[-1,1,90],[-1,-1,180]])for(let J=0;J<=5;J++){let ee=(j+J*18)*Math.PI/180;R.push([O*(y/2-v)+A*Math.cos(ee),_*(x/2-v)+A*Math.sin(ee),Math.cos(ee),Math.sin(ee)])}return R},V=(z,R,A,O)=>{let _=D(z).map(([j,J,ee,L])=>o(k.clone().addScaledVector(P,j).addScaledVector(c,J).addScaledVector($,R),P.clone().multiplyScalar(ee*A).addScaledVector(c,L*A).addScaledVector($,1-A).normalize(),(l[0]+l[2]*(j/y+.5))/Mt,(l[1]+l[3]*(.5-J/x))/Mt,O));return H.push([z,R,[]]),_},F=(z,R)=>{let A=z.length;for(let O=0;O<A;O++){let _=(O+1)%A;b.push(z[O],z[_],R[O],R[O],z[_],R[_])}};F(V(0,0,1,g),V(0,h-E*.6,1,g)),F(V(0,h-E*.6,.75,g),V(E*.5,h,.3,g)),F(V(E*.5,h,.2,g),V(E,h-E*.25,-.2,g));let K=V(E,h-E*.25,0,s),C=o(k.clone().addScaledVector($,h-E*.25),$,(l[0]+l[2]/2)/Mt,(l[1]+l[3]/2)/Mt,s);K.forEach((z,R)=>b.push(C,z,K[(R+1)%K.length]))},p=new Y(0,1,.13).normalize();Se.forEach((r,m)=>{if(d([r.x,r.y+.95,r.z+.1475],[1,0,0],p,.082,.04,.012,.006,De.plate,[m%10*102.4,Math.floor(m/10)*51.2,102.4,51.2]),Math.abs(r.x)>3&&Math.abs(r.x)<3.3){let c=Math.sign(r.x),y=$o.indexOf(r.label[0]);d([c*(Math.abs(r.x)+.549),r.y+.4,r.z-.33],[0,0,-c],a,.088,.088,.012,.012,De.letter,[y*128,312,128,128],De.brass,.006)}});for(let r of[-1,1])d([r*B.x,Ze(se.back)+B.high+.35,se.back-.005],[-1,0,0],a,.4,.2,.012,.055,De.exit,[768,312,256,128],De.brass,.01);for(let r=0;r<11;r++){let m=(r-5)*.74,c=new Y(m,ge.high,ge.front-.2),y=28,x=8,v=e.length/3,h=(E,k)=>{let P=E/y*Math.PI,$=k/x*Math.PI*.5,H=.082*(1+.11*Math.abs(Math.sin(P*5.5))*Math.cos($));return new Y(Math.cos(P)*Math.cos($)*H,Math.sin($)*H*.95,Math.sin(P)*Math.cos($)*H*.9)};for(let E=0;E<=x;E++)for(let k=0;k<=y;k++){let P=h(k,E),$=h(k+.5,E).sub(h(k-.5,E)).cross(h(k,E+.5).sub(h(k,E-.5))).normalize();$.dot(P)<0&&$.negate(),o(P.add(c),$,k/y,E/x,De.shell)}for(let E=0;E<x;E++)for(let k=0;k<y;k++){let P=v+E*(y+1)+k,$=P+y+1;b.push(P,P+1,$,$,P+1,$+1)}let s=new Mo(.026,14,10),l=e.length/3,g=s.attributes.position;for(let E=0;E<g.count;E++)o(new Y().fromBufferAttribute(g,E).add(c).add(new Y(0,.034,.008)),new Y().fromBufferAttribute(s.attributes.normal,E),0,0,De.bulb);for(let E of s.index.array)b.push(l+E);s.dispose()}let w=new Ut;return w.setAttribute("position",new Ne(e,3)),w.setAttribute("normal",new Ne(i,3)),w.setAttribute("uv",new Ne(u,2)),w.setAttribute("kind",new Ne(f,1)),w.setIndex(b),w}function Vo(e){let i=new ze({name:"fittings",glslVersion:Ee,uniforms:e,side:Tt,vertexShader:"precision highp float;in vec3 position,normal;in vec2 uv;in float kind;uniform mat4 projectionMatrix,viewMatrix;centroid out vec3 world,axis;centroid out vec2 at;flat out float what;void main(){world=position;axis=normal;at=uv;what=kind;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:it(`precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
uniform vec3 cameraPosition;uniform sampler2D labels;
${ct}
centroid in vec3 world,axis;centroid in vec2 at;flat in float what;out vec4 pixel;
void main(){
int k=int(what+.01);vec3 V=normalize(cameraPosition-world),N=normalize(axis);bool inside=dot(N,V)<0.;if(inside)N=-N;
float nv=clamp(dot(N,V),0.,1.),text=texture(labels,at).r;
if(k==${De.bulb}){pixel=vec4((lampTone*.8+vec3(.3,.22,.12))*globes*.085*(.5+.5*nv),1.);return;}
if(k==${De.letter}){pixel=vec4(mix(vec3(.010,.006,.004),(lampTone*vec3(1.2,1.,.8)+vec3(.12,.06,.02))*stairs*.075,smoothstep(.25,.75,text)),1.);return;}
if(k==${De.exit}){pixel=vec4(mix(vec3(.004,.085,.038),vec3(.62,.80,.66),smoothstep(.25,.75,text))*mix(.24,.50,clamp(globes/28.,0.,1.)),1.);return;}
Light l=lightAt(world+N*.13,true);
vec3 e=matte(l,N)+doorLight(world,N),base=vec3(.86,.55,.22);
float rough=.26,mark=0.;
if(k==${De.plate}){mark=smoothstep(.25,.75,text);base*=.92+.08*sin(at.y*9000.);rough=.32;}
vec3 bend=fwidth(N);rough=min(.8,sqrt(rough*rough+min(.4,dot(bend,bend)*.9)));
vec3 R=reflect(-V,N),col=base*e*.40+base*roomSpace(world,R,rough,matte(l,R)*.9);
if(k==${De.shell}&&inside)col+=base*lampTone*globes*.022;
col=mix(col,vec3(.02,.012,.008)*(e+.2),mark*.93);
if(any(isnan(col)))col=vec3(0.);
pixel=vec4(clamp(col,0.,16.),1.);
}`)}),u=new ye(A0(),i);return u.frustumCulled=!1,u.matrixAutoUpdate=!1,u.name="fittings",u.renderOrder=.15,{mesh:u,dispose(){u.geometry.dispose(),i.dispose()}}}var Oo=7.7,Ba=.15,Ga=`
uniform highp sampler2DArray sheets;
vec3 onSheet(float s,float y,vec2 sheet){return vec3((s+${Ba})*sheet.y,y/${Oo},sheet.x);}
float foldAt(float s,float y,vec2 sheet){return textureLod(sheets,onSheet(s,y,sheet),0.).r;}
`;function Do(e,i,u,f){let b=!1,o=f?512:1024,t=96,a=new xa(o,t,u.length,{depthBuffer:!1,type:bt,generateMipmaps:!0,minFilter:Qe,magFilter:Ve,anisotropy:8}),d=new ze({name:"sheets",glslVersion:Ee,depthTest:!1,depthWrite:!1,uniforms:{bay:{value:new vt}},vertexShader:"in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}",fragmentShader:`precision highp float;in vec2 uv;out vec4 pixel;uniform vec2 bay;${i}
void main(){float s=uv.x*(bay.x+${2*Ba})-${Ba},y=uv.y*${Oo};
pixel=vec4(fold(s,y,bay.y),(fold(s+.003,y,bay.y)-fold(s-.003,y,bay.y))/.006,(fold(s,y+.02,bay.y)-fold(s,y-.02,bay.y))/.04,1.);}`}),p=new ye(new ot(2,2),d),w=new wt;return p.frustumCulled=!1,{texture:a.texture,async draw(){let r=e.getRenderTarget();e.setRenderTarget(a);let m=e.compileAsync(p,w);if(e.setRenderTarget(r),await m,b){d.dispose(),p.geometry.dispose();return}let c=e.getRenderTarget();a.texture.generateMipmaps=!1,u.forEach((y,x)=>{d.uniforms.bay.value.set(y[0],y[1]),x===u.length-1&&(a.texture.generateMipmaps=!0),e.setRenderTarget(a,x),e.render(p,w)}),e.setRenderTarget(c),d.dispose(),p.geometry.dispose()},dispose(){b=!0,a.dispose()}}}var Io=`
uniform sampler2D pile;
vec4 pileAt(vec2 q){vec4 t=texture(pile,q/128.);t.yz=t.yz*2.-1.;return t;}
`;function Bo(){let u=new Uint8Array(1048576),f=[0,1].map(t=>{let a=91+t*17;return Float32Array.from({length:16384},()=>(a=a*16807%2147483647)/2147483647)}),b=(t,a,d)=>{let p=Math.floor(a),w=Math.floor(d),r=a-p,m=d-w,c=r*r*(3-2*r),y=m*m*(3-2*m),x=127,v=(h,s)=>t[(s&x)*128+(h&x)];return(v(p,w)*(1-c)+v(p+1,w)*c)*(1-y)+(v(p,w+1)*(1-c)+v(p+1,w+1)*c)*y};for(let t=0;t<512;t++)for(let a=0;a<512;a++){let d=(a+.5)/4,p=(t+.5)/4,w=b(f[0],d,p);u.set([w*255,(.5+.5*(b(f[0],d+.25,p)-w))*255,(.5+.5*(b(f[0],d,p+.25)-w))*255,b(f[1],d,p)*255],(t*512+a)*4)}let o=new Nt(u,512,512);return o.wrapS=o.wrapT=ut,o.generateMipmaps=!0,o.minFilter=Qe,o.magFilter=Ve,o.anisotropy=8,o.needsUpdate=!0,o}function Go(e,i,u){let f=new gt,b=i.length,o=u.map(([a,d])=>{let p=new ot(1,1,a,d).translate(.5,.5,0),w=[];for(let h=0;h<a;h++)for(let s=0;s<d;s++){let l=s*(a+1)+h,g=l+a+1;w.push(l,g,l+1,g,g+1,l+1)}let r=[];for(let h=a-1;h>=0;h--)r.push(...w.slice(h*d*6,(h+1)*d*6));let m=[w,r].map(h=>new ua(new Uint16Array(h),1)),c=()=>new Va(new Float32Array(b*4),4),y={bay:c(),look:c(),sheet:new Va(new Float32Array(b*2),2)},x=new rt;x.setAttribute("position",p.attributes.position),x.setIndex(m[0]);for(let[h,s]of Object.entries(y))x.setAttribute(h,s);let v=new ye(x,e);return v.frustumCulled=!1,v.matrixAutoUpdate=!1,f.add(v),{m:v,g:x,a:y,order:m,ids:""}}),t=new Y;return{group:f,fit(a,d,p,w){let r=i.map((c,y)=>({i:y,d:c.box.distanceToPoint(a),m:t.copy(c.middle).distanceToSquared(a)})).filter(c=>d.intersectsBox(i[c.i].box)).sort((c,y)=>c.m-y.m),m=u.map(()=>[]);for(let c of r){let y=u.length-1;for(;y>0;y--){let x=i[c.i].bay[1]/u[y][0];if(x*x*6.3*p/Math.max(.3,c.d)<.45)break}m[y].push(c.i)}o.forEach((c,y)=>{let x=m[y],v=x.join();if(c.m.visible=x.length>0,x.length&&c.g.setIndex(c.order[w<0?1:0]),v!==c.ids){c.ids=v,c.g.instanceCount=x.length,x.forEach((h,s)=>{c.a.bay.set(i[h].bay,s*4),c.a.look.set(i[h].look,s*4),c.a.sheet.set(i[h].sheet,s*2)});for(let h of Object.values(c.a))h.needsUpdate=!0}})},dispose(){o.forEach(a=>a.g.dispose())}}}var Ct=`
float wh(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float wn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);
return mix(mix(mix(wh(i),wh(i+e.yxx),f.x),mix(wh(i+e.xyx),wh(i+e.yyx),f.x),f.y),mix(mix(wh(i+e.xxy),wh(i+e.yxy),f.x),mix(wh(i+e.xyy),wh(i+1.),f.x),f.y),f.z);}
vec3 walnut(float a,float l,float seed,vec3 tone,out float silk){
float px=max(length(vec2(dFdx(a),dFdy(a))),1e-6);
float sway=(wn(vec3(l*.8,seed,1.))-.5)*.11+(wn(vec3(l*2.7,seed,4.))-.5)*.03;
vec2 c=vec2(a+sway+(wh(vec3(seed,2.,3.))-.5)*.10,.030+.070*wn(vec3(l*.55,seed,8.))+.018*wn(vec3(l*2.,a*9.,seed)));
float r=length(c)*58.;
r+=2.6*wn(vec3(r*.33,seed*3.1,2.))+.55*wn(vec3(a*34.,l*2.4,seed+3.))+.20*wn(vec3(a*120.,l*9.,seed));
float e=px*75.;
float f=fract(r),ring=smoothstep(.02,.86,f)*(1.-smoothstep(.88,1.,f));
ring=mix(ring,.42,smoothstep(.25,.9,e));
float wide=wn(vec3(floor(r)*.37,seed,5.));
float fine=1.-smoothstep(.0002,.0012,px),mid=1.-smoothstep(.001,.006,px);
float fibre=.5,streak=.5,pore=0.;
if(mid>0.)streak=mix(.5,wn(vec3(a*190.,l*3.,seed+7.)),mid);
if(fine>0.){fibre=mix(.5,wn(vec3(a*1500.,l*22.,seed)),fine);pore=fine*smoothstep(.70,.86,wn(vec3(a*1100.,l*46.,seed+11.)))*(.35+.65*ring);}
silk=wn(vec3(a*26.,l*5.5,seed+17.))-.5;
vec3 light=tone*vec3(1.22,1.16,1.06),dark=tone*vec3(.34,.27,.24);
light*=.72+.52*wn(vec3(a*5.,l*.9,seed+23.));
vec3 wood=mix(light,dark,clamp(ring*(.18+.72*wide)+.62*(streak-.5)+.30*(fibre-.5)+.08,0.,1.));
return wood*(1.-.62*pore);
}
`;var Z=e=>e.toFixed(4),q={carpet:0,ceiling:1,wall:2,wood:3,brass:4,black:5,stairs:6,globe:7,lens:8,disc:9,film:10,trim:11,glass:12,platform:13,cove:15},Ie=class{p=[];n=[];m=[];i=[];get count(){return this.p.length/3}box(i,u,f,b,o,t,a,d="xXyYzZ"){let p=[Math.min(i,b),u,f],w=[Math.max(i,b),o,t];for(let r of d){let m="xyz".indexOf(r.toLowerCase()),c=r<"a",y=(m+1)%3,x=(m+2)%3,v=this.count;for(let[h,s]of[[0,0],[1,0],[1,1],[0,1]]){let l=[0,0,0];l[m]=c?w[m]:p[m],l[y]=h?w[y]:p[y],l[x]=s?w[x]:p[x];let g=[0,0,0];g[m]=c?1:-1,this.p.push(...l),this.n.push(...g),this.m.push(a)}this.i.push(...(c?[0,1,2,0,2,3]:[0,2,1,0,3,2]).map(h=>v+h))}return this}sweep(i,u,f,b=!1){for(let o=0;o+1<u.length;o++){let[t,a]=u[o],[d,p]=u[o+1],w=Math.hypot(d-t,p-a)||1,r=(p-a)/w,m=-(d-t)/w,c=this.count,y=i.length;for(let[x,v,h,s,l=1]of i)for(let[g,E]of[[t,a],[d,p]]){this.p.push(x+h*g*l,E,v+s*g*l);let k=Math.hypot(h,s);this.n.push(h/k*r,m,s/k*r),this.m.push(f(o))}for(let x=0;x+1<y+(b?1:0);x++){let v=c+2*(x%y),h=c+2*((x+1)%y);this.i.push(v,v+1,h,h,v+1,h+1)}}return this}lathe(i,u,f,b,o=36){let t=new Y(...u).normalize(),a=new Y(Math.abs(t.y)>.9?1:0,Math.abs(t.y)>.9?0:1,0).cross(t).normalize(),d=t.clone().cross(a),p=this.count,w=f.length;for(let r=0;r<w;r++){let m=f[Math.max(0,r-1)],c=f[Math.min(w-1,r+1)],y=c[0]-m[0],x=c[1]-m[1],v=Math.hypot(y,x)||1;for(let h=0;h<=o;h++){let s=h/o*Math.PI*2,l=Math.cos(s),g=Math.sin(s),[E,k]=f[r];for(let[P,$]of["x","y","z"].entries()){let H=$;this.p.push(i[P]+(a[H]*l+d[H]*g)*E+t[H]*k),this.n.push((a[H]*l+d[H]*g)*(x/v)-t[H]*(y/v))}this.m.push(b)}}for(let r=0;r+1<w;r++)for(let m=0;m<o;m++){let c=p+r*(o+1)+m,y=c+o+1;this.i.push(c,c+1,y,y,c+1,y+1)}return this}tube(i,u,f,b=14){let o=this.count,t=i.map(a=>new Y(...a));for(let a=0;a<t.length;a++){let d=t[Math.min(a+1,t.length-1)].clone().sub(t[Math.max(0,a-1)]).normalize(),p=new Y(0,0,1),w=d.clone().cross(p);for(let r=0;r<=b;r++){let m=r/b*Math.PI*2,c=p.clone().multiplyScalar(Math.cos(m)).addScaledVector(w,Math.sin(m));this.n.push(c.x,c.y,c.z),c.multiplyScalar(u).add(t[a]),this.p.push(c.x,c.y,c.z),this.m.push(f)}}for(let a=0;a+1<t.length;a++)for(let d=0;d<b;d++){let p=o+a*(b+1)+d,w=p+b+1;this.i.push(p,w,p+1,w,w+1,p+1)}return this}done(){let i=new Ut;return i.setAttribute("position",new Ne(this.p,3)),i.setAttribute("normal",new Ne(this.n,3)),i.setAttribute("mat",new Ne(this.m,1)),i.setIndex(this.i),i}};function F0(){let e=new Ie,i=se.wall+.2,u=se.front,f=se.back,b=st.from,o=st.to;e.box(-i,0,u,i,0,ue.first+ue.pitch,q.carpet,"Y");let t=[u,...je.slice(1,4).map(r=>r-_e.half),f];for(let r=0;r<4;r++){let m=Ye((t[r]+t[r+1])/2);e.box(-i,m,t[r],i,m+.1,t[r+1],q.ceiling,"y");for(let[c,y]of Ia)y>t[r]&&y<t[r+1]&&(N0(e,c,y,m,1.78,1.4),e.lathe([c,m,y],[0,-1,0],[[.4,0],[.4,.01],[.385,.018],[.365,.016],[.355,.007],[.3,.007],[.285,.014],[.25,.03],[.215,.034],[.195,.028],[.188,.014],[.17,.012],[.15,.012]],q.ceiling,48));r&&e.box(-i,m+.06,t[r]-.005,i,m+_e.drop,t[r]+.1,q.ceiling,"z")}e.box(-i,0,u-.1,i,se.top,u,q.wall,"Z");let a=Ye(f),d=Oe.y-.2,p=Oe.y+.2,w=.82;for(let r of[-1,1]){let m=B.x-B.half,c=B.x+B.half,y=Ze(f)+B.high;e.box(r*w,0,f,r*m,a,f+.1,q.wall,"z").box(r*m,y,f,r*c,a,f+.1,q.wall,"z").box(r*m,0,f,r*c,Ze(f),f+.1,q.wall,"z").box(r*c,0,f,r*i,a,f+.1,q.wall,"z")}e.box(-w,0,f,w,d,f+.1,q.wall,"z").box(-w,p,f,w,a,f+.1,q.wall,"z"),e.box(-w,d,f,w,p,f+.5,q.black,"Z");for(let[r,m,c,y]of[[-w-.05,d-.05,w+.05,d],[-w-.05,p,w+.05,p+.05],[-w-.05,d,-w,p],[w,d,w+.05,p]])e.box(r,m,f-.03,c,y,f,q.wood);e.box(-.17,Oe.y-.12,f+.1,.17,Oe.y+.12,f+.4,q.black,"xXyYz"),e.lathe([0,Oe.y,f+.12],[0,0,-1],[[.115,0],[.115,.06],[.106,.07],[.096,.06],[.09,.035]],q.trim),e.lathe([0,Oe.y,f+.08],[0,0,-1],[[.092,0],[.07,.014],[.035,.024],[0,.027]],q.lens);for(let r=1;r<ue.rows;r++){let m=ue.rise*r,c=ue.first+ue.pitch*r,y=r===ue.rows-1?f:c+ue.pitch;e.box(-b,m-ue.rise,c,b,m,y,q.carpet,"xXYz");for(let x of[-1,1])e.box(x*o,m-ue.rise,c,x*i,m,y,q.carpet,"xXYz")}for(let r of[-1,1])for(let[m,c]of Xt.entries())e.box(r*b,c.y-$e.high,c.z,r*o,c.y,m===Xt.length-1?f:c.z+$e.deep,q.carpet,"Yz");for(let r of[-1,1])for(let[m,c]of Xt.entries())if(m%3<2)for(let y of[b,o])e.box(r*y-.004,0,c.z,r*y+.004,c.y,c.z+$e.deep,q.carpet,"xX");return e.done()}function N0(e,i,u,f,b,o){let t=[[0,0],[0,-.012],[-.012,-.03],[-.03,-.036],[-.046,-.03],[-.056,-.016],[-.072,-.013],[-.076,-.02],[-.084,-.02],[-.088,-.012],[-.1,-.01],[-.104,0]];t.slice(1).forEach((a,d)=>{let p=t[d],w=Math.hypot(a[0]-p[0],a[1]-p[1])||1,r=-(a[1]-p[1])/w,m=(a[0]-p[0])/w;for(let[c,y]of[[1,0],[0,1],[-1,0],[0,-1]]){let x=e.count;for(let v of[-1,1])for(let[h,s]of[p,a]){let l=b+h,g=o+h;e.p.push(i+(c?c*l:v*l),f+s,u+(y?y*g:v*g)),e.n.push(c*r,m,y*r),e.m.push(d>=6&&d<=8?q.trim:q.ceiling)}e.i.push(x,x+1,x+2,x+2,x+1,x+3)}})}function $0(){let e=new Ie;_o(e,ge.half,se.front,ge.front,1.25,ge.high),_o(e,1.5,ge.front-.02,ge.front+.42,.34,ge.high/2);let i=8,u=7.8/i;for(let f=0;f<i;f++){let b=-3.9+f*u+.05,o=b+u-.1,t=.086,a=ge.high-.122,d=ge.front,p=.012;if(!(Math.abs((b+o)/2)<1.6))for(let[w,r,m]of[[0,p,q.wood],[p+.006,.004,q.brass]]){let c=b+w,y=o-w,x=t+w,v=a-w,h=m===q.brass?.003:p;e.box(c,x,d,y,x+h,d+r,m).box(c,v-h,d,y,v,d+r,m).box(c,x+h,d,c+h,v-h,d+r,m).box(y-h,x+h,d,y,v-h,d+r,m)}}return e.done()}function _o(e,i,u,f,b,o){let t=[];t.push([i,u,1,0]);for(let d=0;d<=24;d++){let p=d/24*Math.PI/2;t.push([i-b+b*Math.cos(p),f-b+b*Math.sin(p),Math.cos(p),Math.sin(p)])}for(let d=0;d<=24;d++){let p=Math.PI/2+d/24*Math.PI/2;t.push([-i+b+b*Math.cos(p),f-b+b*Math.sin(p),Math.cos(p),Math.sin(p)])}t.push([-i,u,-1,0]),e.sweep(t,[[-.02,0],[.015,0],[.015,.05],[0,.065],[0,o-.1],[.012,o-.09],[.04,o-.075],[.055,o-.045],[.055,o-.02],[.045,o-.005],[.028,o],[-.09,o],[-.1,o-.004]],()=>q.wood);let a=e.count;e.p.push(0,o-.004,(u+f)/2),e.n.push(0,1,0),e.m.push(q.platform);for(let[d,p,w,r]of t)e.p.push(d-w*.1,o-.004,p-r*.1),e.n.push(0,1,0),e.m.push(q.platform);for(let d=1;d<t.length;d++)e.i.push(a,a+d+1,a+d);e.i.push(a,a+1,a+t.length),e.sweep(t,[[-.03,o+4e-4],[-.036,o+4e-4]],()=>q.brass)}function Pt(e){let i=[];for(let[u,f,b]of e){let o=i[i.length-1];if(u==="l"||!o)i.push([f,b]);else for(let t=1;t<=7;t++){let a=t/7*Math.PI/2,d=Math.sin(a),p=1-Math.cos(a);i.push(u==="c"?[o[0]+(f-o[0])*p,o[1]+(b-o[1])*d]:[o[0]+(f-o[0])*d,o[1]+(b-o[1])*p])}}return i}function Yt(e){let i=e.slice(1).map((f,b)=>{let o=f[0]-e[b][0],t=f[1]-e[b][1],a=Math.hypot(o,t)||1;return[t/a,-o/a]}),u=(f,b)=>{if(!b||f[0]*b[0]+f[1]*b[1]<.8)return f;let o=f[0]+b[0],t=f[1]+b[1],a=Math.hypot(o,t);return[o/a,t/a]};return i.map((f,b)=>[u(f,i[b-1]),u(f,i[b+1])])}function C0(e){let i=new Ie,u=.27,f=.4,b=(v,h,s)=>{let l=i.count;v.forEach((g,E)=>{i.p.push(...g),i.n.push(...h[E]),i.m.push(s)}),i.i.push(l,l+1,l+2,l+2,l+1,l+3)},o=(v,h)=>{let s=Yt(v);for(let[l,g,E,k]of[[[0,-u],[f,-u],0,-1],[[f,-u],[f,u],1,0],[[f,u],[0,u],0,1]])s.forEach(([P,$],H)=>{let D=[],V=[];for(let F of[l,g])for(let[K,C]of[[v[H],P],[v[H+1],$]])D.push([F[0]+(F[0]?K[0]:0),K[1],F[1]+Math.sign(F[1])*K[0]]),V.push([E*C[0],C[1],k*C[0]]);b(D,V,h)})};o(Pt([["l",.05,0],["l",.05,.24],["l",.044,.25],["c",.016,.3],["l",.016,.31],["l",0,.316]]),q.wood),o(Pt([["l",0,.316],["l",.012,.318],["o",.018,.326],["l",.012,.334],["l",0,.336]]),q.brass);let t=e-.86;o(Pt([["l",0,t],["l",.012,t+.002],["o",.02,t+.012],["l",.012,t+.022],["l",0,t+.024]]),q.brass),o([[0,t+.024],[0,t+.2]],q.wood),o(Pt([["l",0,t+.2],["l",.014,t+.202],["l",.014,t+.216],["c",.058,t+.3],["l",.066,t+.3],["l",.066,t+.318],["o",.112,t+.385],["l",.112,t+.4],["l",.122,t+.402],["l",.122,t+.5]]),q.wood),o(Pt([["l",.122,t+.5],["l",.128,t+.502],["o",.134,t+.51],["l",.128,t+.518],["l",.122,t+.52]]),q.brass),o(Pt([["l",.122,t+.52],["c",.165,t+.62],["l",.172,t+.622],["l",.172,e]]),q.wood);let a=.336,d=t;for(let v of[-1,1])b([[0,a,v*u],[0,d,v*u],[f,a,v*u],[f,d,v*u]],Array(4).fill([0,0,v]),q.wood);let p=.062,w=[[a+.07,1.58],[1.72,d-.66],[d-.52,d-.07]],r=[1,0,0],m=(v,h,s,l)=>b([[f,v,s],[f,h,s],[f,v,l],[f,h,l]],Array(4).fill(r),q.wood);m(a,d,-u,-u+p),m(a,d,u-p,u),m(a,w[0][0],-u+p,u-p);for(let v=1;v<w.length;v++)m(w[v-1][1],w[v][0],-u+p,u-p);m(w[2][1],d,-u+p,u-p);let c=[[0,0],[.003,.004],[.007,.006],[.011,.004],[.014,-.002],[.017,-.012],[.022,-.019],[.028,-.022],[.034,-.022],[.034,-.0195],[.04,-.0195],[.04,-.022],[.056,-.022],[.066,-.019],[.082,-.012],[.086,-.0085]],y=new Set([8,9,10]),x=Yt(c);for(let[v,h]of w){x.forEach(([E,k],P)=>{let[$,H]=c[P],[D,V]=c[P+1],F=u-p,K=y.has(P)?q.brass:q.wood,C=O=>[[v+O,-F+O],[h-O,-F+O],[h-O,F-O],[v+O,F-O]],z=C($),R=C(D),A=[[0,-1],[1,0],[0,1],[-1,0]];for(let O=0;O<4;O++){let _=(O+1)%4,[j,J]=A[O],ee=[Math.abs(E[1]),E[0]*j,E[0]*J],L=[Math.abs(k[1]),k[0]*j,k[0]*J];b([[f+H,...z[O]],[f+H,...z[_]],[f+V,...R[O]],[f+V,...R[_]]],[ee,ee,L,L],K)}});let[s,l]=c[c.length-1],g=u-p-s;b([[f+l,v+s,-g],[f+l,h-s,-g],[f+l,v+s,g],[f+l,h-s,g]],Array(4).fill(r),q.wood)}return i.done()}var jo=(e,i)=>Pt([["l",.27,e+.16],["l",.27,e],["l",.285,e],["o",.3,e+.012],["l",.3,e+.04],["l",.306,e+.042],["c",.36,e+.15],["l",.368,e+.152],["l",.368,e+.17],["o",.43,e+.26],["l",.43,e+.29],["l",.44,e+.292],["l",.44,i]]);function V0(){let e=new Ie,i=se.top-nt.y,u=(o,t,a)=>{let d=a-i,p=jo(d,a),w=Yt(p);for(let r of[-1,1])w.forEach(([m,c],y)=>{let x=e.count;for(let v of[o,t])for(let[h,s]of[[p[y],m],[p[y+1],c]])e.p.push(r*(6.7-h[0]),h[1],v),e.n.push(-r*s[0],s[1],0),e.m.push(q.wood);e.i.push(x,x+1,x+2,x+2,x+1,x+3)}),e.box(r*6.424,d+.02,o,r*6.415,d+.034,t,q.cove,"xXy"),e.box(r*6.4,d+.052,o,r*6.392,d+.06,t,q.brass,"xXyY")},f=[se.front,...je.slice(1,4).map(o=>o-_e.half),se.back];for(let o=0;o<4;o++)u(f[o],f[o+1],Ye((f[o]+f[o+1])/2));let b=(o,t)=>Yt(o).forEach(([a,d],p)=>{let w=e.count;for(let r of[-6.8,6.8])for(let[m,c]of[[o[p],a],[o[p+1],d]])e.p.push(r,m[1],m[0]),e.n.push(0,c[1],c[0]),e.m.push(t(p));e.i.push(w,w+1,w+2,w+2,w+1,w+3)});{let o=Ye(se.back),t=o-i,a=se.back+.12,d=jo(t,o).map(([p,w])=>[a-p,w]);Yt(d).forEach(([p,w],r)=>{let m=e.count;for(let c of[-6.8,6.8])for(let[y,x]of[[d[r],p],[d[r+1],w]])e.p.push(c,y[1],y[0]),e.n.push(0,-x[1],-x[0]),e.m.push(q.wood);e.i.push(m,m+1,m+2,m+2,m+1,m+3)}),e.box(-6.6,t+.02,a-.276,6.6,t+.034,a-.285,q.cove,"zZy").box(-6.6,t+.052,a-.3,6.6,t+.06,a-.308,q.brass,"zZyY")}for(let[o,t]of je.entries()){let a=Ye(t),d=a-_e.sill,p=_e.half,w=o>0&&o<4,r=[[p,d],[p-.062,d],[p-.065,d+.004],[p-.073,d-.002],[p-.079,d+.012],[p-.09,d+.022],[p-.096,d+.0195],[p-.104,d+.0195],[p-.106,d+.022]],m=[[p+.05,a],[p+.05,d+.075],[p+.042,d+.07],...[1,2,3,4,5].map(E=>{let k=E/5*Math.PI/2;return[p+.042-.042*Math.sin(k),d+.07-.045*(1-Math.cos(k))]})],c=[[p-.004,a+.06],[p+.13,a+.06],[p+.13,a+.2],[p+.15,a+.2],[p+.156,a+.194],[p+.156,a+.18],[p+.15,a+.174],[p+.15,a+.12],...[1,2,3,4,5,6].map(E=>{let k=E/6*Math.PI/2;return[p+.15-.09*Math.sin(k),a+.12-.1*(1-Math.cos(k))]}),[p+.05,a+.02]],y=[...w?c:[],...m,...r],x=[...m,...r].reverse(),v=new Set([1,2,5,6]),h=[...y.map(([E,k])=>[t-E,k]),...x.map(([E,k])=>[t+E,k])],s=y.length,l=s-r.length,g=h.length;if(b(h,E=>w&&E>=3&&E<=5||v.has(E-l)||v.has(g-2-E-m.length)?q.brass:q.wood),w)for(let E of[-1,1])e.box(E*6.232,d,t-.442,E*6.8,a+_e.drop,t+.2,q.wood,E>0?"xz":"Xz").box(E*6.128,d-.012,t-.442,E*6.8,d-.002,t+.442,q.wood,"Y");w&&e.box(-6.3,a+.066,t-p-.075,6.3,a+.08,t-p-.045,q.cove,"zZY")}return e.done()}function _a(){let e=new Ie,i=Rt.r,u=.16,f=[];for(let o=0;o<=26;o++){let t=-Math.PI/2+.36+o/26*(Math.PI-.36);f.push([Math.max(0,i*Math.cos(t)),i*Math.sin(t)])}e.lathe([0,0,0],[0,1,0],f,q.globe,48),e.lathe([0,i-.003,0],[0,1,0],[[.03,0],[.031,.004],[.027,.008],[.013,.011],[.008,.016],[.0085,.021],[.012,.027],[.0115,.033],[.006,.039],[0,.041]],q.brass,28),e.lathe([0,-i,0],[0,1,0],[[0,-.125],[.008,-.122],[.012,-.112],[.008,-.102],[.012,-.096],[.019,-.09],[.019,-.04],[.026,-.034],[.03,-.026],[.03,-.02],[.045,-.012],[.056,0],[.058,.018],[.054,.024],[.05,.02]],q.brass);let b=[];for(let o=0;o<=18;o++){let t=o/18;b.push([u*t,-i-.065-.035*Math.sin(t*Math.PI),0])}return e.tube(b,.0125,q.brass),e.lathe([u+.1,-i-.065,0],[-1,0,0],[[.088,0],[.088,.078],[.083,.088],[.074,.09],[.07,.097],[.052,.102],[.034,.112],[.024,.122],[0,.124]],q.brass,40),e.done()}function O0(){return new Ie().lathe([0,0,0],[0,-1,0],[[.155,0],[.155,.006],[.148,.013],[.13,.014],[.118,.008],[.112,-.004]],q.trim,40).lathe([0,0,0],[0,-1,0],[[.114,.003],[.06,.004],[0,.004]],q.disc,40).done()}var ja=`float h1(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);
return mix(mix(mix(h1(i),h1(i+e.yxx),f.x),mix(h1(i+e.xyx),h1(i+e.yyx),f.x),f.y),mix(mix(h1(i+e.xxy),h1(i+e.yxy),f.x),mix(h1(i+e.xyy),h1(i+1.),f.x),f.y),f.z);}
`,Xo=`precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
uniform vec3 cameraPosition;
${ct}${Lo}${Ct}
uniform sampler2D scroll;uniform vec3 carpetTone,woodTone,wallTone;uniform float time,idle,polish;
${ja}float floorHeight(vec3 p){
float a=abs(p.x);
if(a>${st.from}&&a<${st.to})return ${Z($e.high)}*clamp(floor((p.z-(${Z($e.first)}))/${Z($e.deep)})+1.,0.,15.);
return ${Z(ue.rise)}*clamp(floor((p.z-(${Z(ue.first)}))/${Z(ue.pitch)}),0.,5.);
}
vec3 coveLight(vec3 p,vec3 n){
float s=p.x<0.?-1.:1.;float up=ledgeAt(p.z)+.04;vec3 v=vec3(s*6.40-p.x,up-p.y,0.);
float d=length(v);v/=d;
return lampTone*globes*.030*max(0.,.12+.88*dot(n,v))/(d+.10)*smoothstep(up,up-.08,p.y);
}
vec3 stepLight(vec3 p,vec3 n){
if(p.z>${Z(je[3]-_e.half+.05)})return vec3(0.);
float zf=${Z(je[1]-_e.half)}+4.2*max(0.,ceil((p.z-(${Z(je[1]-_e.half)})-.02)/4.2)),L=topAt(zf+.1);
vec3 v=vec3(0.,L+.10-p.y,zf-.06-p.z);float d=length(v);v/=d;
return lampTone*globes*.13*max(0.,.10+.90*dot(n,v))/(d+.18);
}
float underSeats(vec3 p){
float a=abs(p.x),r=clamp(floor((p.z-(${Z(ue.first)}))/${Z(ue.pitch)}),0.,5.),z=p.z-(${Z(ue.first+Da.depth)}+${Z(ue.pitch)}*r);
float dx=a<4.4?max(0.,a-3.70):max(0.,abs(a-${Z(Da.side)})-.545),dz=max(0.,abs(z+.30)-.38);
float d=length(vec2(dx,dz));
float step2=r>=5.?9.:max(0.,${Z(ue.pitch)}*(r+1.)+(${Z(ue.first)})-p.z);
return mix(.10,1.,smoothstep(-.02,.42,d))*mix(.45,1.,smoothstep(0.,.30,step2));
}
`,D0=`precision highp float;
in vec3 position,normal;in float mat;
#ifdef INSTANCED
in mat4 instanceMatrix;
#endif
uniform mat4 projectionMatrix,viewMatrix,modelMatrix;
centroid out vec3 world,axis,rest;out float kind,which;
void main(){
vec4 p=vec4(position,1.);vec3 n=normal;which=0.;
#ifdef INSTANCED
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;which=float(gl_InstanceID);
#endif
p=modelMatrix*p;
world=p.xyz;axis=n;rest=position;kind=mat;
gl_Position=projectionMatrix*viewMatrix*p;
}`,I0=`${Xo}
centroid in vec3 world,axis,rest;in float kind,which;out vec4 pixel;
void main(){
int k=int(kind+.01);
#ifdef INSTANCED
const bool isPost=true;
#else
const bool isPost=false;
#endif
vec3 N=normalize(axis),V=normalize(cameraPosition-world),P=world,smoothN=N;
if(dot(N,V)<-.15)N=-N;
float nv=clamp(dot(N,V),0.,1.);
if(k==${q.globe}){
vec3 c=globes*.095*mix(vec3(.9,.62,.38),vec3(1.),min(1.,globes*.06))*(lampTone*(.62+.55*pow(nv,1.5))+vec3(1.,.86,.62)*.32*pow(nv,3.)*min(1.,globes*.06));
c*=mix(.20,1.,pow(nv,.85))*(1.-.22*smoothstep(.02,-.13,rest.y));
c+=.05*roomSpace(P,reflect(-V,N),.06,vec3(0.))*(1.-nv);
pixel=vec4(c,1.);return;
}
if(k==${q.disc}){pixel=vec4((lampTone*1.15+.2*vec3(1.,.8,.55))*ceilingLamps*.0066*(.55+.6*smoothstep(.115,.0,length(rest.xz))),1.);return;}
if(k==${q.lens}){
vec3 c=textureLod(film,vec2(.5),8.).rgb*filmGain;
pixel=vec4(c*(1.1+3.*c*pow(nv,8.))+.02,1.);return;
}
if(k==${q.cove}){pixel=vec4((lampTone+vec3(.2,.14,.08))*globes*.10,1.);return;}
if(k==${q.stairs}){pixel=vec4((lampTone*vec3(1.35,1.05,.8)+vec3(.25,.12,.03))*stairs*.24,1.);return;}
Light l=lightAt(P+N*.13,k==${q.carpet});
vec3 e=matte(l,N)+doorLight(P,N),base=vec3(.5),col;
float ao=1.,rough=.9,metal=0.,coat=0.;
#ifdef SOFT
if(k==${q.carpet}||k==${q.platform}){
bool plat=k!=${q.carpet};
vec2 u=abs(N.y)>.5?P.xz:abs(N.z)>.5?P.xy:P.zy;
vec4 t=texture(scroll,u/(plat?.5:.62));
float px=length(fwidth(u)),fine=1.-smoothstep(.0008,.005,px);
float yarn=mix(.5,n3(vec3(u*420.,1.)),fine),tuft=n3(vec3(u*60.,4.));
base=carpetTone*(.62+.75*t.b)*(.7+.35*yarn+.25*tuft);
if(plat)base*=vec3(.70,.88,.92);
N=normalize(N+.35*(abs(N.y)>.5?vec3(t.r-.5,0.,t.g-.5):vec3(t.r-.5,t.g-.5,0.))*(1.-smoothstep(.002,.012,px)));
e=matte(l,N)+doorLight(P,N);
if(!plat){
bool walk=abs(P.x)>${st.from}&&abs(P.x)<${st.to};
if(abs(smoothN.y)>.5){ao=walk?1.:underSeats(P);if(P.z>${Z($e.first)}&&walk){float q=fract((P.z-(${Z($e.first)}))/${Z($e.deep)})*${Z($e.deep)};ao*=mix(.45,1.,smoothstep(0.,.16,${Z($e.deep)}-q));}}
else ao=mix(.5,1.,smoothstep(0.,.12,fract(P.y/(walk?${Z($e.high)}:${Z(ue.rise)})+1e-3)*(walk?${Z($e.high)}:${Z(ue.rise)})));
if(P.z<-5.)ao*=mix(.45,1.,smoothstep(0.,.3,length(max(abs(P.xz-vec2(0.,${Z((se.front+ge.front)/2)}))-vec2(${Z(ge.half)},${Z((ge.front-se.front)/2)}),0.))));
e+=stairLight(P,smoothN);
}
col=base*e*ao+base*pow(1.-nv,3.)*mean(l)*ao*1.2;
if(plat||polish>.01&&smoothN.y>.5){
float silk;vec3 q=P,b2;float on=plat?1.:polish,wear=n3(vec3(P.xz*2.3,3.))*.6+n3(vec3(P.xz*7.,8.))*.4;
if(plat){
float board=P.z/.16,at2=abs(fract(board)-.5);
b2=walnut((fract(board)-.5)*.16,P.x,floor(board)*1.7,woodTone*.36,silk)*(1.-.8*smoothstep(.485,.497,at2));
}else{
vec2 tile=abs(fract(P.xz/.9)-.5);
float vein=pow(1.-abs(2.*n3(vec3(P.xz*1.7+1.6*n3(vec3(P.xz*2.6,2.)),5.))-1.),14.);
b2=mix(vec3(.016,.014,.018),carpetTone*.5,.35)*(.7+.6*wear)+vec3(.10,.085,.075)*vein*.55;
b2*=1.-.7*smoothstep(.494,.498,max(tile.x,tile.y));
}
vec3 n2=normalize(smoothN+.006*vec3(n3(vec3(P.xz*5.,1.))-.5,0.,n3(vec3(P.xz*5.,9.))-.5));
vec3 r=reflect(-V,n2);float f=.05+.95*pow(1.-clamp(dot(n2,V),0.,1.),5.);
vec3 hard=b2*(matte(l,smoothN)+(plat?lampTone*globes*.010/(abs(P.z-(${Z(ge.front-.2)}))*1.6+.12)*smoothstep(4.5,3.6,abs(P.x)):vec3(0.)))*ao+f*roomSpace(P,r,mix(.10,.24,wear),matte(l,r)*.4)*mix(.35,1.,ao);
col=mix(col,hard,on);
}
}else if(k==${q.film}){
vec2 h=vec2(P.x,P.y-${((X.high+X.low)/2).toFixed(3)});
vec2 uv=h/vec2(${(2*X.half).toFixed(3)},${(X.high-X.low).toFixed(3)})+.5;
vec2 aa=fwidth(h),in2=smoothstep(-aa,aa,vec2(filmWide,1.5)-abs(h));
vec3 c=texture(film,uv).rgb*filmGain*(1.06-.16*dot(uv-.5,uv-.5)*2.);
vec2 g=smoothstep(vec2(.0),vec2(.02),vec2(filmWide,${Z((X.high-X.low)/2)})-abs(h));
c*=mix(1.18,1.,g.x*g.y);
pixel=vec4(c+.012*e,1.);return;
}else
#endif
#if !defined(SOFT)&&!defined(PLASTER)
if(k==${q.wood}){
vec3 q=rest;
float silk;
#ifdef INSTANCED
{
float nth=floor((P.z+9.6)/4.2+.5),own=nth+(P.x<0.?0.:5.),H=topAt(nth*4.2-9.6)-${Z(_e.sill)},yb=H-1.45;
bool rail=abs(q.x-.4)<.001&&(q.y<.41||abs(q.y-1.65)<.075||abs(q.y-yb)<.075||q.y>H-.935)&&abs(q.z)<.208||q.y<.317||q.y>H-.86;
bool inner=abs(q.z)<.13&&!rail;
float side2=abs(smoothN.z)>.7?q.x-.2:q.z,plank=own*3.+(inner?1.:0.)+(q.y>yb?.8:q.y>1.65?.5:0.)+(rail?floor(q.y*3.)*.13+2.:0.)+(abs(smoothN.z)>.7?sign(smoothN.z)*.21:0.);
base=walnut(rail?q.y:inner?abs(side2):side2,rail?q.z+q.x+own:q.y,plank,woodTone,silk);
vec3 near2=globeLight(P,N,.12);e+=near2/(1.+.55*max(near2.r,near2.g));
ao=mix(.35,1.,smoothstep(.085,.17,length(vec2(q.z,q.y-(${(Rt.y-Rt.r-.065).toFixed(3)})))));
if(abs(smoothN.x)>.3&&abs(q.z)<.21){
float y2=q.y<1.65?min(q.y-.406,1.58-q.y):q.y<yb?min(q.y-1.72,yb-.07-q.y):min(q.y-yb-.07,H-.93-q.y),e2=min(.208-abs(q.z),y2);
ao*=1.-.6*exp(-pow((e2-.030)/.010,2.))*step(0.,e2);
}
}
#else
bool high=P.y>3.,beam=high&&abs(P.x)<6.225;
float nth=floor((P.z+9.6)/4.2+.5)*4.2-9.6;bool pier=high&&!beam&&P.y>topAt(nth)-.12&&P.z>nth-.45&&P.z<nth&&nth>-6.&&nth<4.;
vec2 sq=abs(vec2(P.x,P.z-(${Z((se.front+ge.front)/2)})))-vec2(${Z(ge.half-1.25)},${Z((ge.front-se.front)/2-1.25)});
float inwards=P.z>${Z(ge.front+.06)}?-P.z:-length(max(sq,0.))-min(max(sq.x,sq.y),0.);
base=walnut(pier?P.z+P.x:beam?P.y*.9+P.z:high?P.y*.8+abs(P.x):P.y+inwards*1.6,pier?P.y:beam?P.x:high?P.z:P.x-P.z*sign(P.x)*smoothstep(3.6,5.2,abs(P.x)),beam?20.+floor((P.z+11.7)/4.2):high?3.+sign(P.x):9.,woodTone,silk)*(high?1.:1.15);
if(beam||pier)e+=stepLight(P,N)*(pier?.16:.6);
if(high&&N.y>.9)ao=.05;
if(high)e+=globeLight(P,N,.12);
#endif
base*=1.+.7*silk*(.35+2.*dot(V,vec3(.0,.35,.6)));
base*=1.5;
rough=isPost?.30:.26;coat=.8;col=base*e*ao;
if(P.y>ledgeAt(P.z)-.6)col+=base*coveLight(P,N)*.6*ao;
}else if(k==${q.brass}||k==${q.trim}){
metal=1.;base=k==${q.brass}?vec3(.86,.55,.22):vec3(.62,.45,.30);rough=k==${q.brass}?.24:.4;
e+=globeLight(P,N,.2)*.25;col=base*e*.45;
if(k==${q.trim}&&P.y>4.5)col+=base*lampTone*ceilingLamps*.0012;
}else
#endif
#ifdef PLASTER
if(k==${q.ceiling}){
base=vec3(.135,.080,.057)*(.86+.28*n3(smoothN.y<-.5?P*vec3(90.,1.,90.):P*vec3(90.,90.,1.)))*(.9+.2*n3(P*3.));
e+=globeLight(P,N,.0)+stepLight(P,smoothN);
vec2 g=downNear(P.xz);
float r=length(P.xz-g);
if(smoothN.y<-.5)e+=lampTone*ceilingLamps*(.003*exp(-(r-.14)*7.)+.0006*exp(-r*1.6));
ao=mix(.55,1.,smoothstep(0.,.5,6.3-abs(P.x)));
vec3 skim=reflect(-V,normalize(N+.03*vec3(n3(P*vec3(4.,1.,4.))-.5,0.,n3(P*vec3(4.,1.,4.)+7.)-.5)));
col=base*e*ao+(.03+.5*pow(1.-nv,4.))*roomSpace(P,skim,.46,vec3(0.))*.5*ao;
}else if(k==${q.wall}){
float line2=0.;
e+=globeLight(P,N,.0)*.8;
ao=mix(.45,1.,smoothstep(0.,.35,room_h(P)));
if(P.z>${Z(se.back-.2)}){float dy=ledgeAt(P.z)+.04-P.y;e+=lampTone*globes*.10*step(0.,dy)/(dy+.16)*(.25+.75/(1.+dy*.8));}
float slat=P.x/.115,x=fract(slat)-.5,px=fwidth(slat),soft=1.-smoothstep(.10,.38,px);
float gap=smoothstep(.36,.44,abs(x)),round2=clamp(x/.36,-1.,1.);
float silk;base=mix(walnut(x*.115,P.y,floor(slat)+40.,woodTone*.42,silk),vec3(.004),gap*soft);
if(P.z<${Z(se.front+.2)}){
vec2 c=vec2(0.,${Z((X.high+X.low)/2)}),h=vec2(filmWide,${Z((X.high-X.low)/2)}),q=P.xy-c,o=max(abs(q)-h,0.);
vec2 uv=clamp(clamp(q,-h,h)/vec2(${Z(2*X.half)},${Z(X.high-X.low)})+.5,.04,.96);
float out2=length(o),in2=min(h.x-abs(q.x),h.y-abs(q.y));
vec2 away=o.x+o.y>0.?normalize(P.xy-c-clamp(P.xy-c,-h,h)+1e-4):sign(q)*.5;
float rake=mix(1.,.35+1.1*max(0.,.55-away.x*round2*.85),soft*step(abs(x),.42));
e+=rake*(textureLod(film,uv,4.5).rgb*filmGain*2.4+.02)*(out2>0.?exp(-out2*2.1):exp(-max(in2,0.)*1.4));
e+=idle*lampTone*(.9*exp(-abs(out2>0.?out2:in2)*7.)+(.10+.42*exp(-max(in2,0.)*.42))*step(out2,0.));
e+=lampTone*globes*.0105*smoothstep(5.4,2.6,abs(P.x))*exp(-max(0.,P.y-.3)*.85)*mix(1.,.4+.9*abs(round2),soft);
line2=idle*(1.-smoothstep(.006,.006+fwidth(out2-max(in2,0.)),abs(out2-max(in2,0.))));
}
col=base*e*ao+lampTone*1.4*line2;
}else
#endif
if(k==${q.glass}){
col=vec3(0.);coat=1.;
}else{base=vec3(.008);col=base*e;}
vec3 bend=fwidth(N);rough=min(.8,sqrt(rough*rough+min(.4,dot(bend,bend)*.9)));
vec3 R=reflect(-V,N);
if(metal>.5)col+=base*roomSpace(P,R,rough,matte(l,R)*.8+globeLight(P,R,.3)*.22);
if(coat>0.){
float f=.04+.96*pow(1.-nv,5.);
vec3 s=roomSpace(P,R,rough,matte(l,R)*.35);
col=col*(1.-f*coat)+f*coat*s*ao;
}
float a=k==${q.glass}?.22+.5*pow(1.-nv,4.):1.;
if(any(isnan(col)))col=vec3(0.);
pixel=vec4(clamp(col,0.,24.),a);
}`.replace("room_h(P)","min(P.y-floorHeight(P),topAt(P.z)-P.y)"),B0=`
float fold(float s,float y,float seed){
float drop=clamp((${Z(nt.rail)}-y)/6.,0.,1.),free=smoothstep(.02,.30,drop);
float w=s*25.1+free*(1.25*sin(s*1.9+seed)+.75*sin(s*4.7+seed*2.3))+drop*(.42*sin(y*.8+s*2.3+seed)+.55*sin(s*7.9+seed*1.3));
float a=.5+.5*sin(w),b=.5+.5*sin(w*.5+seed);
float pinch=pow(a,2.6),full=1.-pow(1.-a,1.7);
float f=mix(pinch,full,free);
f*=mix(1.,.50+.62*b,smoothstep(.12,.8,drop));
f+=free*(.055*sin(w*2.+seed+y*.6)+.035*sin(s*61.+y*1.3+seed));
return f*.88;
}
`,Wo=`
uniform float open;
float deep(float y){return mix(.055,.175,smoothstep(${Z(nt.rail)},${Z(nt.rail-2)},y));}
`,Uo={vertex:`precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
${ct}
in vec3 position;in vec4 bay,look;in vec2 sheet;
uniform mat4 projectionMatrix,viewMatrix;
${Wo}${Ga}
out vec3 world,filmIn,filmWay;out vec2 at;out float above;flat out vec4 spec;flat out vec2 leaf;
void patch2(vec2 c){
vec3 v=vec3((c.x-.5)*${Z(2*X.half)},mix(${Z(X.low)},${Z(X.high)},c.y),${Z(X.z)})-world;
float d2=dot(v,v);v/=sqrt(d2);
vec3 color=textureLod(film,c,8.).rgb*filmGain;
color=max(vec3(0.),mix(vec3(dot(color,vec3(.25,.6,.15))),color,1.45))*${Z(2*X.half*(X.high-X.low)/6/3.1416)}*max(0.,-v.z)/(d2+3.);
filmIn+=color;filmWay+=v*(dot(color,vec3(.34))+1e-6);
}
void main(){
bool pelmet=look.x>.1&&look.x<.5;
float s=position.x*bay.y,low=look.y;
if(pelmet){float n=max(1.,floor(bay.y/.85+.5)),c=2.*fract(position.x*n*.99999)-1.;low-=.21*(1.-c*c);}
float real=mix(low,look.z,position.y),y=pelmet?${Z(nt.rail-.06)}-.5*(look.z-real):real+look.w;above=real-low;
float stretch=1.,f=foldAt(s,y,sheet);
if(look.x<.5)world=vec3(bay.z*((pelmet?6.500:6.665)-deep(y)*f),real,bay.x+s);
else{
float wide=mix(6.62,1.1,open),slide=open*open*1.1;
stretch=wide/bay.y;
float swing=.10*sin(y*1.1+time_())*open*(1.-open)*4.;
world=vec3(bay.z*(6.62-wide+s*stretch+slide+swing*(1.-position.y)),y,-10.75+deep(y)*f*mix(1.,1.9,open));
}
filmIn=vec3(0.);filmWay=vec3(0.);
if(look.x<.5){
patch2(vec2(.1667,.25));patch2(vec2(.5,.25));patch2(vec2(.8333,.25));patch2(vec2(.1667,.75));patch2(vec2(.5,.75));patch2(vec2(.8333,.75));
filmWay=normalize(filmWay);
filmIn*=mix(.25,1.,pastSeats(world+vec3(-.1*bay.z,0.,0.),filmWay,.22));
}else filmWay=vec3(0.,0.,-1.);
at=vec2(s,y);leaf=sheet;spec=vec4(look.x,bay.z,bay.w,stretch);
gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`.replace("time_()","0."),fragment:`${Xo}${Wo}${Ga}${Io}
uniform float velvet;in vec3 world,filmIn,filmWay;in vec2 at;in float above;flat in vec4 spec;flat in vec2 leaf;out vec4 pixel;
void main(){
float s=at.x,y=at.y,seed=spec.z,k=spec.x>.5?mix(1.,1.9,open):1.;
vec3 sheet=texture(sheets,onSheet(s,y,leaf),-.7).rgb;
float h=sheet.r,D=deep(y)*k,ds=sheet.g*D/spec.w,dy=sheet.b*D;
vec3 T,O;
if(spec.x<.5){T=vec3(0.,0.,1.);O=vec3(-spec.y,0.,0.);}else{T=vec3(spec.y,0.,0.);O=vec3(0.,0.,1.);}
float wide2=length(fwidth(at)),near=1.-smoothstep(.001,.006,wide2),mid=1.-smoothstep(.004,.03,wide2);
vec3 nap=near>0.?vec3(pileAt(vec2(s*900.,y*220.)).x,pileAt(vec2(s*220.+31.,y*900.)).w,.5)-.5:vec3(0.);
vec4 q1=pileAt(vec2(s*34.+seed*13.,y*3.2+seed)),q2=pileAt(vec2(s*85.+7.,y*11.+seed*5.));
vec3 c1=q1.xyz+.5*q2.xyz;float c0=c1.x;
float pull=exp(-max(0.,${Z(nt.y)}-y)*3.2)*sin(s*50.2+1.6)*sin(y*46.+3.*sin(s*9.));
vec3 N=normalize(O-T*ds-vec3(0.,1.,0.)*(dy+.16*pull)-mid*(T*c1.y*.55+vec3(0.,c1.z*.30,0.))+near*.55*(T*nap.x+vec3(0.,nap.y,0.)));
vec3 V=normalize(cameraPosition-world);
float nv=clamp(dot(N,V),0.,1.);
float valley=smoothstep(-.05,.85,h),ao=mix(.07,1.,valley*valley);
ao*=mix(.35,1.,smoothstep(0.,.35,world.y-floorHeight(world)))*mix(.35,1.,smoothstep(0.,.5,${Z(nt.y+.2)}-y));
Light l=lightAt(world+O*.16,spec.x>.5);
vec3 e=(matte(l,N)+doorLight(world,N))*ao,glow=mean(l)*ao;
float g=0.,sheen=0.;
for(int i=0;i<${je.length};i++){
vec3 v=lampPlace(world.x<0.?i:i+${je.length})-world;float d2=dot(v,v),d=sqrt(d2);
if(d>5.)continue;
vec3 w=v/d;
float along=dot(w,T),out2=max(.05,dot(w,O)),lit=1.;
if(d<3.4)for(float j=1.;j<4.;j++){
float q=j*.045;
lit=min(lit,1.-smoothstep(-.004,.020,foldAt(s+q*sign(along)/spec.w,y+q*w.y/max(.05,abs(along)),leaf)*D-(h*D+q*out2/max(.05,abs(along)))));
}
float a=LAMP_R*LAMP_R/(d2+.01)*mix(.12,1.,lit);
g+=a*max(0.,(dot(N,w)+.18)/1.18);
sheen+=a*pow(1.-abs(dot(N,normalize(w+V))),2.)*.9;
}
if(spec.x>.5){
float up=max(.1,world.y-.2),away=.55;vec3 w=normalize(vec3(0.,-up*.5,away));
g=(.032*exp(-up*.42)+.012*exp(-(7.4-world.y)*.8))*max(0.,.25+.75*dot(N,w))*mix(.35,1.,valley);sheen=g*.35;
}
vec3 lamp=lampTone*globes;
if(spec.x<.5){
float dy2=max(0.,${Z(nt.y+.04)}-y),reach=1./(dy2*1.15+.16);vec3 w=normalize(O*.62+vec3(0.,.30+dy2*.10,0.));
float lit=pow(max(0.,dot(N,w)),1.4)*mix(.10,1.,smoothstep(.15,.85,h));
g+=.019*reach*lit;sheen+=.012*reach*lit;
}
vec3 play=vec3(0.);
if(spec.x<.5&&filmGain*velvet>0.){
vec3 w=normalize(filmWay);
float along=dot(w,T),out2=max(.05,dot(w,O)),way=sign(along),up2=w.y/max(.05,abs(along)),lift=out2/max(.05,abs(along));
float lit=(1.-smoothstep(-.012,.045,foldAt(s+.05*way,y+.05*up2,leaf)*D-(h*D+.05*lift)))*(1.-smoothstep(-.012,.045,foldAt(s+.13*way,y+.13*up2,leaf)*D-(h*D+.13*lift)));
float stroke=clamp(.62+.75*(c0-.75)*mid+.5*(nap.x+nap.y)*near,.15,1.5);
vec3 hue=curtainTone/max(.02,max(curtainTone.r,max(curtainTone.g,curtainTone.b)));
float dn=dot(N,w),nl=clamp((dn+.38)/1.38,0.,1.),nh=dot(N,normalize(w+V));
float pile=pow(max(0.,1.-nh*nh),1.35)/(4.*(nl+nv-nl*nv)+.35);
float through=max(0.,-dot(w,V)),rim=pow(1.-nv,2.4)*(.35+.65*through*sqrt(through));
float tip=rim*1.9*smoothstep(-.75,.1,dn)+nl*pile*1.3;
play=filmIn*(tip*mix(hue,vec3(1.),.74)+nl*(pile*.6+.12)*mix(hue,vec3(1.),.12));
play*=mix(.30,1.,lit)*stroke*mix(.05,1.,ao)*7.2*velvet;
}
bool pelmet=spec.x>.1&&spec.x<.5;
float foot=pelmet?above:spec.x>.5?world.y-${Z(ge.high)}:world.y-floorHeight(world),long2=pelmet?.075:spec.x>.5?.20:.11,hem=foot-long2,sewnLine=exp(-pow((hem-.055)/.005,2.));
ao*=1.-.4*sewnLine;
float brush=.72+.36*n3(vec3(s*9.,y*1.6,seed))+(.34*(c0-.75)*mid)+.30*(nap.x+nap.y)*near;
vec3 base=curtainTone*brush;
float gold=0.,cord=0.;
if(hem<.034){
float big=spec.x>.5?.30:1.,fine2=1.-smoothstep(.0012,.006,wide2*big);
float q=s*(hem<0.?150.:95.)*big,t=hem<0.?sin(q*6.2832+(spec.x>.5?.35:.9)*sin(foot*40.+s*9.)):sin(q*3.1416+hem*220.*big)*sin(q*3.1416-hem*220.*big);
cord=mix(0.,t,fine2);gold=smoothstep(.034,.030,hem);
base=mix(base,vec3(.50,.29,.085)*(.62+.38*cord)*(hem<0.?mix(.55,1.,smoothstep(0.,long2,foot)):1.15),gold);
}
vec3 col=base*(e*1.15+lamp*g*1.35)+curtainTone*1.9*brush*(pow(1.-nv,1.7)*(glow*2.+e*1.1)+lamp*sheen*(.12+pow(1.-nv,1.2)));
if(gold>0.)col=mix(col,base*(e*1.25+lamp*g*1.5+glow*.9+lamp*sheen*(.5+.5*cord)),gold);
col+=play*mix(1.,.35,gold);
if(any(isnan(col)))col=vec3(0.);
pixel=vec4(col,1.);
}`};function Yo(e,i,u,f){let b=new gt,o=[],t={...i,scroll:{value:u},time:{value:0},carpetTone:{value:new he},woodTone:{value:new he},wallTone:{value:new he},open:{value:1},idle:{value:1},polish:{value:0},velvet:{value:1},labels:{value:Co()},pile:{value:Bo()},sheets:{value:null}},a=(z,R={})=>{let A=new ze({glslVersion:Ee,uniforms:t,vertexShader:D0,fragmentShader:it(I0),defines:z?{INSTANCED:1}:{},side:Tt,...R});return o.push(A),A},d=a(!1),p=a(!1,{defines:{SOFT:1}}),w=a(!1,{defines:{PLASTER:1}}),r=a(!0),m=[],c=z=>{let R=z.attributes.position,A=z.index.array,O=ee=>R.getZ(A[ee])+R.getZ(A[ee+1])+R.getZ(A[ee+2]),_=[];for(let ee=0;ee<A.length;ee+=3)_.push([O(ee),ee]);_.sort((ee,L)=>L[0]-ee[0]);let j=ee=>new yo(ee.flatMap(([,L])=>[A[L],A[L+1],A[L+2]]),1),J=[j(_),j([..._].reverse())];return z.setIndex(J[0]),m.push({g:z,order:J}),z},y=z=>{let R=z.attributes.mat,A=z.index.array,O=[],_=[],j=[],J=new Set([q.carpet,q.platform,q.film]),ee=new Set([q.ceiling,q.wall]);for(let I=0;I<A.length;I+=3)(J.has(R.getX(A[I]))?O:ee.has(R.getX(A[I]))?j:_).push(A[I],A[I+1],A[I+2]);let L=(I,be)=>{let ie=new Ut;Object.assign(ie.attributes,z.attributes),ie.setIndex(I),c(ie);let me=new ye(ie,be);return me.frustumCulled=!1,me.matrixAutoUpdate=!1,o.push(ie),me},Q=L(_,d);return O.length&&Q.add(L(O,p)),j.length&&Q.add(L(j,w)),Q},x={},v=(z,R)=>(R.frustumCulled=!1,R.matrixAutoUpdate=!1,R.name=z,b.add(R),x[z]=R,o.push(R.geometry),R);v("shell",y(F0())),v("stage",y($0()));let h=(z,R,A)=>{let O=new ba(R,r,A.length);A.forEach((_,j)=>O.setMatrixAt(j,_)),v(z,O)},s=[-1,1].flatMap(z=>je.map(R=>[z,R]));v("cornice",new ye(c(V0()),d));for(let[z,R]of[...new Set(je.map(A=>Ye(A)))].entries())h("columns"+(z||""),C0(R-_e.sill),s.filter(([,A])=>Ye(A)===R).map(([A,O])=>new He().makeRotationY(A>0?Math.PI:0).setPosition(A*6.7,0,O)));h("lamps",_a(),s.map(([z,R])=>new He().makeRotationY(z>0?0:Math.PI).setPosition(z*Rt.x,Rt.y,R))),h("downlights",O0(),Ia.map(([z,R])=>new He().setPosition(z,Ye(R),R))),h("strips",new Ie().box(-.5,-.011,-.012,.5,.004,.012,q.stairs).done(),[-1,1].flatMap(z=>Xt.map(R=>new He().makeScale(1.12,1,1).setPosition(z*(st.from+st.to)/2,R.y,R.z-.002))));let l=new Ie().box(-X.half,X.low,X.z-.045,X.half,X.high,X.z,q.film,"Z");v("screen",new ye(l.done(),p));let g=new ze({glslVersion:Ee,uniforms:t,vertexShader:Uo.vertex,fragmentShader:it(Uo.fragment),side:Tt});o.push(g);let E=[se.front+.02,...je.flatMap(z=>[z-.25,z+.25]),se.back],k=[];for(let z of[-1,1])for(let R=0;R<E.length;R+=2)k.push([E[R],E[R+1]-E[R],z,1.7*R+3*z+5]);let P=[[0,9.4,-1,2.2],[0,9.4,1,6.1]],$=Do(e,B0,[...k,...P].map(z=>[z[1],z[3]]),f);t.sheets.value=$.texture,o.push($);let H=f?[[260,14],[160,12]]:[[520,34],[260,28],[160,20]],D=(z,R,A,O=0)=>{let _=Go(g,R.map((j,J)=>{let ee=A(j),L=O?new at(new Y(j[2]<0?-7.8:-.1,0,-10.8),new Y(j[2]<0?.1:7.8,se.top,-10.3)):new at(new Y(j[2]<0?-6.7:6.3,Math.max(0,ee[1]-.25),j[0]),new Y(j[2]<0?-6.3:6.7,ee[2],j[0]+j[1]));return{bay:j,look:ee,sheet:[O+J,1/(j[1]+.3)],box:L,middle:L.getCenter(new Y)}}),H);return _.group.children.forEach(j=>{j.name=z}),_.group.matrixAutoUpdate=!1,b.add(_.group),x[z]=_.group,o.push(_),_},V=[D("pelmets",k,z=>{let R=Ye(z[0]+z[1]/2);return[.3,R-.86,R-.3,se.top-R]}),D("curtains",k,z=>{let R=Ye(z[0]+z[1]/2);return[0,0,R,se.top-R]}),D("stageCurtain",P,()=>[1,.02,se.top,0],k.length)],F=x.stageCurtain,K={lamps:.1,cornice:.2,pelmets:.25,curtains:.3,stageCurtain:.3,screen:.35,stage:.4,shell:.6};for(let[z,R]of Object.entries(x))R.traverse(A=>{A.renderOrder=K[z]??(z.startsWith("columns")?.1:.5)});F.visible=!1;let C={screen:!0};return{group:b,parts:x,shared:t,show:C,ready:()=>$.draw(),fit(z,R,A,O){for(let _ of m)_.g.setIndex(_.order[O<0?0:1]);for(let _ of V)_.fit(z,R,A,O)},finish(z){t.carpetTone.value.copy(z.carpet),t.woodTone.value.copy(z.wood),t.wallTone.value.copy(z.wall)},picture(z){t.idle.value=1-z,x.screen.visible=z>.01&&C.screen},curtain(z){t.open.value=z,F.visible=z<.995},dispose(){o.forEach(z=>z.dispose()),t.labels.value.dispose(),t.pile.value.dispose()}}}var U={carpet:20,paper:21,upright:22,level:23,panel:24,ceiling:25,poster:26,pane:27,seat:28},Te=Ze(se.back),Ht=Ce.top,{x0:Le,x1:Re,x2:qe,z0:Be,z1:ve,turn:Ae}=Ce,Zo=[[Re-.26,10],[Re-.26,12],[Le+.26,11.25],[B.x-.98,ve-.26],[B.x+.98,ve-.26],[7.6,ve-.26]].map(([e,i])=>[e,Te+1.88,i]),ft=[{z:10.2,w:.8,h:1.16},{z:12.3,w:.8,h:1.16}],mt={x:B.x,w:1.12,h:1.6},Vt=Te+1.8;function G0(){let e=new Ie,i=Ht-Te,u=[[.022,0,U.level],[.022,.13,U.level],[.012,.15,U.level],[0,.155,U.panel],[0,.93,U.level],[.014,.935,U.level],[.034,.962,U.level],[.038,.985,U.level],[.03,1,q.brass],[.03,1.008,U.level],[0,1.012,U.paper],[0,i-.3,q.brass],[.012,i-.296,q.brass],[.012,i-.284,U.level],[.03,i-.27,U.level],[.042,i-.2,U.level],[.085,i-.12,U.level],[.15,i-.07,U.level],[.16,i-.05,U.level],[.16,i,U.level]],f=(x,v,h,s,l,g=0)=>{let E=Math.hypot(v[0]-x[0],v[1]-x[1]),k=[(v[0]-x[0])/E,(v[1]-x[1])/E];for(let P=0;P+1<u.length;P++){let[$,H,D]=u[P],[V,F]=u[P+1];if(F<=g)continue;H=Math.max(H,g);let K=Math.hypot(V-$,F-H)||1,C=(F-H)/K,z=-(V-$)/K,R=e.count;for(let[A,O,_]of[[x,s,1],[v,l,-1]])for(let[j,J]of[[$,H],[V,F]])e.p.push(A[0]+h[0]*j+k[0]*j*O*_,Te+J,A[1]+h[1]*j+k[1]*j*O*_),e.n.push(h[0]*C,z,h[1]*C),e.m.push(D);e.i.push(R,R+1,R+2,R+2,R+1,R+3)}},b=B.x-B.half,o=B.x+B.half,t=(Ae+ve)/2;f([Le,Be],[Le,ve],[1,0],1,1),f([Le,ve],[qe,ve],[0,-1],1,1),f([qe,Ae],[Re,Ae],[0,1],1,-1),f([Re,Ae],[Re,Be],[-1,0],-1,1),f([Re,Be],[o,Be],[0,1],1,0),f([b,Be],[Le,Be],[0,1],0,1),f([o,Be],[b,Be],[0,1],0,0,B.high),f([qe,ve],[qe,t+B.half],[-1,0],1,0),f([qe,t-B.half],[qe,Ae],[-1,0],0,1),f([qe,t+B.half],[qe,t-B.half],[-1,0],0,0,B.high),e.box(Le,Te-.02,se.back,Re,Te,ve,U.carpet,"Y").box(Re,Te-.02,Ae,qe+.1,Te,ve,U.carpet,"Y"),e.box(Le,Ht,Be,Re,Ht+.02,ve,U.ceiling,"y").box(Re,Ht,Ae,qe,Ht+.02,ve,U.ceiling,"y");let a=(x,v,h,s)=>{let l=[[0,0],[0,.012],[.012,.028],[.03,.033],[.046,.026],[.056,.013],[.066,.012],[.07,.018],[.078,.018],[.082,.011],[.094,.009],[.098,0]];l.slice(1).forEach((g,E)=>{let k=l[E],P=Math.hypot(g[0]-k[0],g[1]-k[1])||1,$=(g[1]-k[1])/P,H=-(g[0]-k[0])/P,D=(K,C)=>[[x+K,v+K],[h-K,v+K],[h-K,s-K],[x+K,s-K]].map(([z,R])=>[z,Ht-C,R]),V=D(k[0],k[1]),F=D(g[0],g[1]);for(let K=0;K<4;K++){let C=(K+1)%4,[z,R]=[[0,-1],[1,0],[0,1],[-1,0]][K],A=e.count;for(let O of[V[K],F[K],V[C],F[C]])e.p.push(...O),e.n.push(z*$,H,R*$),e.m.push(E>=6&&E<=8?q.brass:U.ceiling);e.i.push(A,A+1,A+2,A+2,A+1,A+3)}})};a(Le+.42,Be+.42,Re-.42,Ae-.55),a(Le+.42,Ae+.05,Re-.42,ve-.42),a(Re+.15,Ae+.42,qe-.42,ve-.42);let d=(x,v)=>{let h=(g,E,k,P,$,H,D)=>{let V=x(g,E,k),F=x(P,$,H);e.box(Math.min(V[0],F[0]),Math.min(V[1],F[1]),Math.min(V[2],F[2]),Math.max(V[0],F[0]),Math.max(V[1],F[1]),Math.max(V[2],F[2]),D)},s=B.half,l=B.high;for(let g of[-1,1])h(g*s,0,0,g*(s+.13),l,.03,U.upright),h(g*(s+.095),0,.03,g*(s+.13),l,.048,U.upright),h(g*(s+.018),.2,.03,g*(s+.024),l-.02,.034,q.brass),h(g*(s-.004),0,.028,g*(s+.145),.2,.056,U.upright),h(g*s,0,-v,g*(s+.02),l,.002,U.upright);h(-s,l,-v,s,l+.02,.002,U.level),h(-s-.13,l,0,s+.13,l+.15,.03,U.level),h(-s-.024,l+.018,.03,s+.024,l+.024,.034,q.brass),h(-s-.15,l+.15,0,s+.15,l+.175,.06,U.level),h(-s-.17,l+.175,0,s+.17,l+.205,.085,U.level),h(-s-.165,l+.205,0,s+.165,l+.211,.08,q.brass)};d((x,v,h)=>[B.x+x,Te+v,se.back-h],.2),d((x,v,h)=>[B.x+x,Te+v,Be+h],0),d((x,v,h)=>[qe-h,Te+v,t+x],.1),e.box(qe+.1,Te,t-B.half,qe+.12,Te+B.high,t+B.half,U.pane,"x");for(let x of ft){let v=Vt-x.h/2,h=Vt+x.h/2,s=x.z-x.w/2,l=x.z+x.w/2,g=.045;e.box(Le,v,s,Le+.02,h,l,U.poster,"X");for(let[E,k,P,$]of[[v-g,s-g,v,l+g],[h,s-g,h+g,l+g],[v,s-g,h,s],[v,l,h,l+g]])e.box(Le,E,k,Le+.05,P,$,q.brass)}{let x=Vt-mt.h/2,v=Vt+mt.h/2,h=mt.x-mt.w/2,s=mt.x+mt.w/2,l=.05;e.box(h,x,ve-.02,s,v,ve,U.poster,"z");for(let[g,E,k,P]of[[h-l,x-l,s+l,x],[h-l,v,s+l,v+l],[h-l,x,h,v],[s,x,s+l,v]])e.box(g,E,ve-.05,k,P,ve,q.brass)}{let v=ve-.06,h=v-.44,s=Te+.33,l=.13,g=.05,E=40,k=18,P=e.count,$=(H,D)=>{let V=H/E*2-1,F=D/k*2-1,K=Math.min(1-Math.abs(V),(1-Math.abs(F))*.28/.78)*.78,C=K<g?Math.sqrt(Math.max(0,g*g-(g-K)**2))-g:0,z=0;for(let R=0;R<6;R++)for(let A of[-.32,.32]){let O=((V-(R-2.5)/3)*.78)**2+((F-A)*.22)**2;z+=.02*Math.exp(-O/.0022)}return new Y(B.x+V*.78,s+l+C+.022*(1-V*V)*(1-F*F)-z,(h+v)/2+F*.22)};for(let H=0;H<=k;H++)for(let D=0;D<=E;D++){let V=$(D,H),F=$(D,H+.2).sub($(D,H-.2)).cross($(D+.2,H).sub($(D-.2,H))).normalize();F.y>0||F.set(0,1,0),e.p.push(V.x,V.y,V.z),e.n.push(F.x,F.y,F.z),e.m.push(U.seat)}for(let H=0;H<k;H++)for(let D=0;D<E;D++){let V=P+H*(E+1)+D,F=V+E+1;e.i.push(V,F,V+1,V+1,F,F+1)}e.box(B.x-.78,s,h,B.x+.78,s+l-g,v,U.seat,"xXzZ").box(B.x-.78-.004,s-.022,h-.004,B.x+.78+.004,s,v,q.brass);for(let H of[-.78+.09,.78-.09])for(let D of[h+.06,v-.06])e.lathe([B.x+H,Te,D],[0,1,0],[[.018,0],[.019,.006],[.012,.014],[.015,.2],[.021,.27],[.024,.29],[.024,.31]],q.brass,16)}let p=_a(),w=p.attributes.position,r=p.attributes.normal,m=p.attributes.mat,c=new Y,y=[...p.index.array];return Zo.forEach(([x,v,h],s)=>{let l=new He().makeRotationY(s<2?0:s===2?Math.PI:-Math.PI/2),g=e.count;for(let E=0;E<w.count;E++)c.fromBufferAttribute(w,E).applyMatrix4(l),e.p.push(c.x+x,c.y+v,c.z+h),c.fromBufferAttribute(r,E).applyMatrix4(l),e.n.push(c.x,c.y,c.z),e.m.push(m.getX(E));e.i.push(...y.map(E=>E+g))}),p.dispose(),e.done()}function _0(){let e=new Ie,i=B.half-.0015,u=B.high-.012,f=.024,b=i/2,o=1.62,t=.165;e.box(0,.008,-f,i,u,f,U.upright,"xXyY");for(let a of[-1,1]){let d=(l,g,E)=>{let k=e.count;l.forEach(P=>{e.p.push(P[0],P[1],a*P[2]),e.n.push(g[0],g[1],a*g[2]),e.m.push(E)}),e.i.push(k,k+1,k+2,k+2,k+1,k+3)},p=(l,g,E,k,P)=>d([[l,g,f],[E,g,f],[l,k,f],[E,k,f]],[0,0,1],P);p(0,.008,i,.34,U.level),p(0,1.1,i,1.2,U.level),p(0,.34,.1,1.1,U.upright),p(i-.1,.34,i,1.1,U.upright);let y=[[0,0],[.004,.005],[.009,.003],[.013,-.006],[.019,-.013],[.028,-.014],[.028,-.0115],[.034,-.0115],[.034,-.014],[.05,-.014],[.064,-.008],[.07,-.005]];for(let l=0;l+1<y.length;l++){let[g,E]=y[l],[k,P]=y[l+1],$=Math.hypot(k-g,P-E)||1,H=Math.abs(k-g)/$,D=-(P-E)/$,V=l>=5&&l<=7?q.brass:U.upright,F=(z,R)=>[[.1+z,.34+z,f+R],[i-.1-z,.34+z,f+R],[i-.1-z,1.1-z,f+R],[.1+z,1.1-z,f+R]],K=F(g,E),C=F(k,P);for(let z=0;z<4;z++){let R=(z+1)%4,A=[[0,1],[-1,0],[0,-1],[1,0]][z];d([K[z],K[R],C[z],C[R]],[A[0]*D,A[1]*D,H],V===U.upright&&z%2===0?U.level:V)}}{let g=f-.005;d([[.1+.07,.34+.07,g],[i-.1-.07,.34+.07,g],[.1+.07,1.1-.07,g],[i-.1-.07,1.1-.07,g]],[0,0,1],U.upright)}let x=48,v=l=>{let g=Math.cos(l),E=Math.sin(l),k=Math.min(b/Math.max(1e-6,Math.abs(g)),(E>0?u-o:o-1.2)/Math.max(1e-6,Math.abs(E)));return[b+g*k,o+E*k]},h=[...Array.from({length:x},(l,g)=>g/x*2*Math.PI),...[[i,u],[0,u],[0,1.2],[i,1.2]].map(([l,g])=>(Math.atan2(g-o,l-b)+2*Math.PI)%(2*Math.PI))].sort((l,g)=>l-g);h.forEach((l,g)=>{let E=h[(g+1)%h.length],[k,P]=v(l),[$,H]=v(E);d([[k,P,f],[$,H,f],[b+t*Math.cos(l),o+t*Math.sin(l),f],[b+t*Math.cos(E),o+t*Math.sin(E),f]],[0,0,1],U.upright)}),e.lathe([b,o,0],[0,0,a],[[t-.012,0],[t-.012,f+.006],[t-.006,f+.014],[t+.008,f+.018],[t+.022,f+.014],[t+.03,f+.006],[t+.032,f]],q.brass,56);let s=(l,g,E,k)=>e.box(l,g,a>0?f:-f-.003,E,k,a>0?f+.003:-f,q.brass);s(.03,.04,i-.03,.25),s(i-.088,.98,i-.022,1.42),e.tube([[i-.055,1.04,a*(f+.002)],[i-.055,1.04,a*(f+.04)],[i-.055,1.055,a*(f+.052)],[i-.055,1.2,a*(f+.054)],[i-.055,1.345,a*(f+.052)],[i-.055,1.36,a*(f+.04)],[i-.055,1.36,a*(f+.002)]],.011,q.brass,12)}return e.done()}var ce=e=>e.toFixed(3),j0=`precision highp float;
in vec3 position,normal;in float mat;
#ifdef LEAF
in mat4 instanceMatrix;
#endif
uniform mat4 projectionMatrix,viewMatrix;
out vec3 world,rest;centroid out vec3 axis;flat out vec3 along;flat out float kind,own;
void main(){
own=float(gl_InstanceID);kind=mat;rest=position;
#ifdef LEAF
world=(instanceMatrix*vec4(position,1.)).xyz;axis=mat3(instanceMatrix)*normal;along=mat3(instanceMatrix)*vec3(1.,0.,0.);
#else
float s=gl_InstanceID==0?1.:-1.;
world=position*vec3(s,1.,1.);axis=normal*vec3(s,1.,1.);along=vec3(s,0.,0.);
#endif
gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`,W0=`precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
uniform vec3 cameraPosition;
${ct}${Ct}${ja}
uniform sampler2D scroll,labels;uniform vec3 carpetTone,woodTone;
in vec3 world,rest;centroid in vec3 axis;flat in vec3 along;flat in float kind,own;out vec4 pixel;
float lampOn(vec3 c,vec3 q,vec3 n){vec3 v=c-q;float d2=dot(v,v);return LAMP_R*LAMP_R*max(0.,(dot(n,v)/sqrt(d2)+.18)/1.18)/(d2+.012);}
float shineOn(vec3 c,vec3 o,vec3 d,float wide){vec3 v=c-o;float t=dot(v,d);if(t<0.)return 0.;float r=LAMP_R+wide*t;return min(.35,LAMP_R*LAMP_R/(r*r))*(1.-smoothstep(r*.55,r*1.35,length(v-d*t)));}
${Zo.map((e,i)=>`const vec3 lamp${i}=vec3(${e.map(ce).join(",")});`).join("")}
float sum6(vec3 q,vec3 n){
float side=smoothstep(${ce(Ae-1.2)},${ce(Ae+.4)},q.z);
return (lampOn(lamp0,q,n)+lampOn(lamp1,q,n)+lampOn(lamp2,q,n))*smoothstep(${ce(Re+1.6)},${ce(Re-.1)},q.x)+lampOn(lamp3,q,n)+lampOn(lamp4,q,n)+lampOn(lamp5,q,n)*side;
}
vec3 art(vec2 u,float id){
vec2 p=vec2(u.x*.7,u.y);vec3 c;
if(id<.5){
float d=length(p-vec2(0.,.10));
c=mix(vec3(.90,.36,.12),vec3(.10,.03,.12),smoothstep(-.1,.5,p.y));
c=mix(c,vec3(1.,.78,.40),smoothstep(.205,.20,d));
float wave=step(p.y,-.06),band=smoothstep(.35,.65,.5+.5*sin(p.y*150.+3.*sin(p.x*9.+p.y*30.)));
c=mix(c,mix(vec3(.12,.04,.10),vec3(.95,.52,.20),band*smoothstep(.30,.0,abs(p.x)+.25*(-.06-p.y))),wave);
}else if(id<1.5){
vec2 q=p-vec2(.03,.08);float d=length(q);
c=mix(vec3(.01,.03,.07),vec3(.03,.13,.20),smoothstep(.5,-.5,p.y));
c+=step(.9965,h1(vec3(floor(u*vec2(90.,130.)),3.)))*.8;
vec2 g=vec2(q.x*.92+q.y*.38,(q.y*.92-q.x*.38)*3.6);float ring=smoothstep(.235,.245,length(g))*smoothstep(.33,.32,length(g));
float lit=smoothstep(-.12,.16,q.y*.6-q.x*.8),ball=smoothstep(.166,.162,d);
vec3 r=vec3(.92,.74,.46)*(.6+.4*sin(length(g)*190.));
c=mix(c,r,ring*.9);c=mix(c,mix(vec3(.02,.07,.10),vec3(.22,.66,.68),lit)*(.85+.15*sin(q.y*70.+q.x*18.)),ball);
c=mix(c,r,ring*step(g.y,0.)*.95);
}else{
float w=.035+.42*(.36-p.y),cone=smoothstep(w,w-.05,abs(p.x))*step(p.y,.36);
c=mix(vec3(.16,.012,.02),vec3(.34,.02,.035),.5+.5*sin(p.x*70.+2.*sin(p.x*13.)));
c=mix(c,vec3(.98,.80,.50),cone*mix(.80,.34,clamp((.36-p.y)*1.3,0.,1.)));
float floor2=smoothstep(.30,.29,length((p-vec2(0.,-.33))*vec2(1.,4.)));c=mix(c,vec3(1.,.86,.60),floor2*.8);
float body=min(length((p-vec2(0.,-.125))*vec2(1.,.95))-.026,max(abs(p.x)-(.030+.05*(-.15-p.y)),max(p.y+.152,-.33-p.y)));
c=mix(c,vec3(.03,.008,.012),smoothstep(.003,-.003,body));
}
c*=1.-(id>1.5?.86:.45)*smoothstep(id>1.5?-.30:-.24,-.37,u.y);
float down=(-.345-u.y)/.11;
if(down>0.&&down<1.)c=mix(c,vec3(1.,.88,.64),smoothstep(.2,.8,texture(labels,vec2(u.x*1.08+.5,(${$t.top}.+${$t.step}.*floor(id+.5)+${$t.high}.*down)/1024.)).r));
float e=max(abs(u.x),abs(u.y));return c*smoothstep(.5,.47,e);
}
void main(){
int k=int(kind+.01);
vec3 N=normalize(axis),V=normalize(cameraPosition-world),P=world;
if(dot(N,V)<-.05)N=-N;
float nv=clamp(dot(N,V),0.,1.);
vec3 fold=vec3(P.x<0.?-1.:1.,1.,1.),Q=P*fold,M2=N*fold;
if(k==${q.globe}){vec3 c=hall*.095*(lampTone*(.62+.55*pow(nv,1.5))+vec3(1.,.86,.62)*.32*pow(nv,3.))*mix(.20,1.,pow(nv,.85));pixel=vec4(c,1.);return;}
if(k==${U.pane}){pixel=vec4(lampTone*hall*.016,1.);return;}
float inner=clamp((${ce(se.back+.4)}-P.z)/.35,0.,1.)*smoothstep(.45,-.25,N.z),outer=1.-smoothstep(-.25,-.8,N.z)*step(P.z,${ce(se.back+.17)});
float high=P.y-${ce(Te)};
float ao=mix(.45,1.,smoothstep(0.,.30,min(high,${ce(Ht-Te)}-high)+.06));
vec3 e=lampTone*hall*(sum6(Q,M2)*1.25+.00075*(1.+.4*M2.y)*mix(vec3(1.),vec3(1.2,.8,.7),.6))*outer,base,col;
Light l;bool near=inner>.001;
if(near){l=lightAt(vec3(P.xy,min(P.z,${ce(se.back-.15)}))-vec3(0.,0.,.1),false);e+=matte(l,N)*inner;}
float rough=.9,coat=0.,metal=0.;
vec2 u=abs(N.x)>.5?P.zy:abs(N.y)>.5?P.xz:P.xy;
if(k==${U.poster}){
bool end2=abs(N.z)>.5;
float c=end2?${ce(mt.x)}:Q.z<${ce((ft[0].z+ft[1].z)/2)}?${ce(ft[0].z)}:${ce(ft[1].z)};
vec2 s=end2?vec2(Q.x-c,P.y-${ce(Vt)})/vec2(${ce(mt.w)},${ce(mt.h)}):vec2(Q.z-c,P.y-${ce(Vt)})/vec2(${ce(ft[0].w)},${ce(ft[0].h)});
s.x*=end2?-1.:-fold.x;if(end2)s.x*=fold.x;
col=art(s,end2?2.:Q.z<${ce((ft[0].z+ft[1].z)/2)}?0.:1.)*vec3(1.,.90,.74)*hall*.0145;rough=.12;coat=.8;
}else if(k==${U.carpet}){
vec4 t=texture(scroll,u/.62);float px=length(fwidth(u)),fine=1.-smoothstep(.0008,.005,px);
base=carpetTone*(.62+.75*t.b)*(.7+.35*mix(.5,n3(vec3(u*420.,1.)),fine)+.25*n3(vec3(u*60.,4.)));
float edge=min(Q.x-${ce(Le)},Q.z<${ce(Ae)}?${ce(Re)}-Q.x:9.);if(Q.x>${ce(Re)})edge=min(Q.z-${ce(Ae)},${ce(ve)}-Q.z);
if(P.z>${ce(Be)})base=mix(base,vec3(.26,.15,.055),.65*smoothstep(.006,0.,abs(edge-.30)-.012));
ao*=mix(.5,1.,smoothstep(0.,.25,max(edge,P.z<${ce(Be)}?1.:0.)));
e+=doorLight(P,N);
col=base*e*2.*ao+base*pow(1.-nv,3.)*e*.8;
}else if(k==${U.paper}){
vec4 t=texture(scroll,u/.40);
vec3 ground=curtainTone*.42+vec3(.012,.004,.004);
base=mix(ground*.72,ground*1.12+vec3(.014,.007,.003),smoothstep(.2,.8,t.b))*(.92+.16*n3(vec3(u*3.,7.)));
ao*=mix(.6,1.,smoothstep(0.,.25,min(min(abs(Q.x-${ce(Le)})+step(.5,abs(N.x)),abs(Q.z-${ce(ve)})+step(.5,abs(N.z))),1.)));
rough=.38;coat=.14*smoothstep(.3,.7,t.b);col=base*e*2.2*ao;
}else if(k==${U.seat}){
base=curtainTone*(.62+.3*n3(P*vec3(160.,60.,160.))+.2*n3(P*14.));col=base*e*2.*ao+curtainTone*e*pow(1.-nv,2.)*2.2;
}else if(k==${U.ceiling}){base=vec3(.20,.125,.085)*(.9+.2*n3(P*vec3(60.,1.,60.)));col=base*e*1.6*ao;}
else if(k==${q.brass}){
metal=1.;base=vec3(.86,.55,.22);rough=.22;col=base*e*.16;
}else{
float silk;
#ifdef LEAF
vec2 g=k==${U.level}?rest.yx:rest.xy;float plank=own*2.+(k==${U.level}?floor(rest.y*2.)+7.:rest.x<.1?1.:rest.x>${ce(B.half-.104)}?2.:3.);
#else
float across=abs(N.x)>.5?P.z:abs(N.z)>.5?P.x:P.x+P.z;
vec2 g=k==${U.level}?vec2(P.y+(abs(N.y)>.5?P.z+P.x:0.),abs(N.x)>.5||abs(N.y)>.5&&abs(Q.x-${ce(B.x)})>${ce(B.half+.2)}?P.z:P.x):vec2(across,P.y);
float plank=k==${U.level}?floor(high*7.)+31.:floor(across/.46+.5)+(P.x<0.?50.:0.);
#endif
base=walnut(g.x,g.y,plank,woodTone,silk)*1.5*(1.+.7*silk*(.35+2.*dot(V,vec3(.0,.35,.6))));
if(k==${U.panel}){
vec2 s=vec2((fract(across_()/.92)-.5)*.92,high-.543),h=vec2(.375,.305),o=abs(s)-h;float d=max(o.x,o.y);
vec2 way=o.x>o.y?vec2(sign(s.x),0.):vec2(0.,sign(s.y));
float lip=smoothstep(-.030,-.022,d)*smoothstep(.004,-.004,d),brass=smoothstep(.0035,.0015,abs(d+.040));
vec3 T=abs(N.x)>.5?vec3(0.,0.,1.):vec3(1.,0.,0.);
N=normalize(N-(T*way.x+vec3(0.,1.,0.)*way.y)*lip*.75*sin((d+.013)*300.));
base*=1.-.55*exp(-abs(d)/.0025)-.35*exp(-abs(d+.028)/.003);base=mix(base,vec3(.62,.38,.14),brass);
}
rough=.30;coat=.75;col=base*e*ao;
}
if(any(isnan(col)))col=vec3(0.);
vec3 bend=fwidth(N);rough=min(.8,sqrt(rough*rough+min(.4,dot(bend,bend)*.9)));
if(coat+metal>0.){
vec3 R=reflect(-V,N),r=R*fold;float wide=rough*rough*1.4+.012;
vec3 s=lampTone*hall*(shineOn(lamp0,Q,r,wide)+shineOn(lamp1,Q,r,wide)+shineOn(lamp2,Q,r,wide)+shineOn(lamp3,Q,r,wide)+shineOn(lamp4,Q,r,wide))*outer+e*.4;
if(near)s+=roomSpace(vec3(P.xy,${ce(se.back-.05)}),R,rough,matte(l,R)*.35)*inner;
if(metal>.5)col+=base*(s+lampTone*hall*outer*(.0006+.0055*smoothstep(-.35,.75,R.y+.35*abs(R.x))*smoothstep(1.25,.35,abs(R.y))));
else{float f=.04+.96*pow(1.-nv,5.);col=col*(1.-f*coat)+f*coat*s*ao;}
}
pixel=vec4(clamp(col,0.,24.),1.);
}`.replace("across_()","(abs(N.x)>.5?P.z:P.x)");function Ko(e){let i=new gt,u=m=>new ze({name:"foyer",glslVersion:Ee,uniforms:e,vertexShader:j0,fragmentShader:it(W0),defines:m,side:Tt}),f=G0(),b=new rt;Object.assign(b.attributes,f.attributes),b.index=f.index,b.instanceCount=2;let o=new ye(b,u({})),t=new ba(_0(),u({LEAF:1}),8),a=new He,d=(m,c,y,x)=>t.setMatrixAt(m,a.makeRotationY(x).setPosition(c,Te,y)),p=(Ae+ve)/2;for(let[m,c]of[-1,1].entries())d(4+2*m,c*(qe+.03),p-B.half,-Math.PI/2),d(5+2*m,c*(qe+.03),p+B.half,Math.PI/2);let w=(m,c)=>{let y=c*1.52,x=m?1:-1,v=B.x-B.half,h=B.x+B.half,s=Math.max(0,Math.min(1,c*1.06-.03))*1.52;d(2*m,x>0?v:-h,B.z,-y),d(2*m+1,x>0?h:-v,B.z,Math.PI+s),t.instanceMatrix.needsUpdate=!0};w(0,0),w(1,0);for(let m of[o,t])m.frustumCulled=!1,m.matrixAutoUpdate=!1,m.renderOrder=.7,m.name="foyer",i.add(m);let r=new at(new Y(-10,0,se.back-.3),new Y(10,6,ve+.3));return{group:i,hall:o,leaves:t,swing:w,fit(m){o.visible=t.visible=m.intersectsBox(r)},dispose(){for(let m of[o,t])m.geometry.dispose(),m.material.dispose()}}}var U0="precision highp float;in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}",X0=`precision highp float;precision highp int;precision highp sampler2D;in vec2 uv;out vec4 pixel;
`;function Qo(e,i,u){let f={type:bt,minFilter:Ve,magFilter:Ve},b=new tt(4,4,{...f,samples:u?2:4,resolveDepthBuffer:!1}),o=new tt(4,4,{...f,depthBuffer:!1}),t=o.clone(),a=Array.from({length:6},()=>[0,1].map(()=>new tt(4,4,{...f,depthBuffer:!1}))),d=(P,$)=>new ze({glslVersion:Ee,vertexShader:U0,fragmentShader:X0+P,uniforms:$,depthTest:!1,depthWrite:!1}),p=()=>({value:null}),w=()=>({value:new vt}),r=new Uint8Array(32**3),m=5;for(let P=0;P<r.length;P++)r[P]=(m=m*16807%2147483647)>>8;let c=new wo(r,32,32,32);c.format=vo,c.minFilter=c.magFilter=Ve,c.wrapS=c.wrapT=c.wrapR=ut,c.unpackAlignment=1,c.needsUpdate=!0;let y=d("uniform sampler2D from;void main(){vec2 p=.5/vec2(textureSize(from,0));pixel=(textureLod(from,uv+p,0.)+textureLod(from,uv-p,0.)+textureLod(from,uv+vec2(p.x,-p.y),0.)+textureLod(from,uv+vec2(-p.x,p.y),0.))*.25;}",{from:{value:o.texture}}),x=d(`
uniform sampler2D scene,film;uniform highp sampler3D dust;uniform mat4 unproject;uniform vec3 eye;uniform float gain,time,grain,wide;
float n(vec3 p){vec3 i=floor(p),f=fract(p);return textureLod(dust,(i+f*f*(3.-2.*f)+.5)/32.,0.).r;}
void main(){
vec4 q=unproject*vec4(uv*2.-1.,0.,1.);float far=texture(scene,uv).a;if(far==1.)far=40.;
vec3 d=normalize(q.xyz/q.w-eye),A=vec3(0.,${Oe.y},${Oe.z});
float a=0.,b=far,Z=${(Oe.z-X.z).toFixed(3)};
vec2 lo=vec2(-wide,${X.low})-A.xy,hi=vec2(wide,${X.high})-A.xy;
vec3 pl[4]=vec3[4](vec3(1.,0.,lo.x/Z),vec3(-1.,0.,-hi.x/Z),vec3(0.,1.,lo.y/Z),vec3(0.,-1.,-hi.y/Z));
vec3 o=eye-A;
for(int i=0;i<4;i++){float s=dot(pl[i],o),r=dot(pl[i],d);if(abs(r)<1e-6){if(s<0.)b=-1.;}else{float t=-s/r;if(r>0.)a=max(a,t);else b=min(b,t);}}
if(abs(d.z)>1e-5){float t=(-.12-o.z)/d.z;if(d.z>0.)b=min(b,t);else a=max(a,t);}else if(o.z>-.12)b=-1.;
vec3 c=vec3(0.);
if(b>a){
const int N=${u?14:28};
float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+grain);
for(int i=0;i<N;i++){
float f=(float(i)+j)/float(N),t=mix(a,b,f);
vec3 p=o+d*t;float k=-p.z/Z;
vec2 s=(p.xy/k+A.xy-vec2(0.,${((X.low+X.high)/2).toFixed(3)}))/vec2(${2*X.half},${X.high-X.low})+.5;
vec3 w=p+A+vec3(.05,.025,.03)*time;
float dust=.45+.75*n(w*1.7)*n(w*3.9+4.)*2.2;
c+=textureLod(film,clamp(s,0.,1.),${u?"4.":"5."}).rgb*dust*min(9.,1./(k*k+.012));
}
float g=dot(d,normalize(A-eye)),phase=.32+1.7*pow(max(0.,g),7.)+.25*pow(max(0.,-g),3.);
c*=(b-a)/float(N)*phase*.0024*gain;
}
pixel=vec4(c,1.);
}`,{scene:{value:b.texture},dust:{value:c},film:i,unproject:{value:new He},eye:{value:new Y},gain:{value:1},time:{value:0},grain:{value:0},wide:{value:X.half}}),v=d(`uniform sampler2D from,extra;uniform vec2 px;uniform bool first;vec3 mist;
vec3 s(vec2 o){vec3 c=textureLod(from,uv+o*px,0.).rgb;if(first){c+=mist;float m=max(c.r,max(c.g,c.b));c=min(c,vec3(8.))*smoothstep(.35,1.5,m);c/=1.+max(c.r,max(c.g,c.b))*.35;}return c;}
void main(){mist=first?textureLod(extra,uv,0.).rgb:vec3(0.);vec3 c=s(vec2(0.))*.125+(s(vec2(-2.,-2.))+s(vec2(2.,-2.))+s(vec2(-2.,2.))+s(vec2(2.,2.)))*.03125+(s(vec2(0.,-2.))+s(vec2(0.,2.))+s(vec2(-2.,0.))+s(vec2(2.,0.)))*.0625+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125;pixel=vec4(c,1.);}`,{from:p(),extra:p(),px:w(),first:{value:!1}}),h=d(`uniform sampler2D from,keep;uniform vec2 px;uniform float mixing;
void main(){vec2 p=.5*px,q=vec2(p.x,-p.y);vec3 c=(textureLod(from,uv+p,0.).rgb+textureLod(from,uv-p,0.).rgb+textureLod(from,uv+q,0.).rgb+textureLod(from,uv-q,0.).rgb)*.25;pixel=vec4(textureLod(keep,uv,0.).rgb+c*mixing,1.);}`,{from:p(),keep:p(),px:w(),mixing:{value:1}}),s=d(`uniform sampler2D scene,beam,bloom;uniform float exposure,grain,black;uniform vec2 size;
vec3 curve(vec3 x){
float m=max(x.r,max(x.g,x.b))+1e-5,k=m<.55?m:.55+.45*(1.-exp(-(m-.55)/.45));
vec3 c=x*(k/m);return mix(c,vec3(k),smoothstep(.9,4.5,m)*.75);
}
void main(){
vec3 c=texture(scene,uv).rgb+texture(beam,uv).rgb+texture(bloom,uv).rgb*.085;
vec2 q=uv-.5;c*=exposure*(1.-.62*dot(q,q));
float y=dot(c,vec3(.25,.6,.15));c*=mix(.62,1.10,smoothstep(0.,.16,y));
c=curve(c);
c=mix(c*12.92,1.055*pow(max(c,vec3(1e-6)),vec3(.41667))-.055,step(.0031308,c));
vec2 g=gl_FragCoord.xy+grain*vec2(431.,217.);
float r=fract(52.9829189*fract(dot(g,vec2(.06711056,.00583715))))-.5;
pixel=vec4((c+r*(1.6/255.))*(1.-black),1.);
}`,{scene:{value:b.texture},beam:{value:t.texture},bloom:{value:a[0][1].texture},exposure:{value:1},grain:{value:0},black:{value:0},size:w()}),l=new ye(new ot(2,2),x),g=new wt;l.frustumCulled=!1;let E=(P,$)=>{l.material=P,e.setRenderTarget($),e.render(l,g)},k=0;return{main:b,air:x.uniforms,final:s.uniforms,haze:!0,glow:!0,resize(P,$){b.samples=u||P*$>11e6?2:4,b.setSize(P,$);let H=Math.max(u?3:2,P/900);for(let D of[o,t])D.setSize(Math.ceil(P/H),Math.ceil($/H));a.forEach((D,V)=>D.forEach(F=>F.setSize(Math.max(2,P>>V+1),Math.max(2,$>>V+1))))},warm(){let P=e.getRenderTarget(),$=[x,y,v,h,s].map(H=>(l.material=H,e.setRenderTarget(H===s?null:t),e.compileAsync(l,g)));return e.setRenderTarget(P),Promise.all($)},finish(P,$){if(k=(k+1)%64,this.haze&&(x.uniforms.unproject.value.multiplyMatrices(P.matrixWorld,P.projectionMatrixInverse),x.uniforms.eye.value.setFromMatrixPosition(P.matrixWorld)),this.haze?(E(x,o),E(y,t)):(e.setRenderTarget(t),e.clear()),this.glow){for(let H=0;H<a.length;H++){let D=H?a[H-1][0]:b;v.uniforms.from.value=D.texture,v.uniforms.extra.value=t.texture,v.uniforms.first.value=!H,v.uniforms.px.value.set(1/D.width,1/D.height),E(v,a[H][0])}for(let H=a.length-2;H>=0;H--){let D=H===a.length-2?a[H+1][0]:a[H+1][1];h.uniforms.from.value=D.texture,h.uniforms.keep.value=a[H][0].texture,h.uniforms.px.value.set(1/D.width,1/D.height),h.uniforms.mixing.value=.95,E(h,a[H][1])}}s.uniforms.grain.value=k,E(s,$)},dispose(){[b,o,t,...a.flat()].forEach(P=>P.dispose()),[x,y,v,h,s].forEach(P=>P.dispose()),c.dispose(),l.geometry.dispose()}}}var t0={classic:"Classic",royal:"Royal",shell:"Shell",heart:"Heart"},Y0=0,va=1,Jo=4,Me=9,Zt=15,Z0=18,Kt=7,e0=2;function Qt(e,i,u,f,b,o=60){let t=[],a=(w,r,m,c)=>{let y=m>.06?10:4;for(let x=0;x<=y;x++){let v=c+x/y*Math.PI/2;t.push([w+m*Math.cos(v),r+m*Math.sin(v)])}};a(i-b[0],u+b[0],b[0],-Math.PI/2),a(i-b[1],f-b[1],b[1],0),a(e+b[2],f-b[2],b[2],Math.PI/2),a(e+b[3],u+b[3],b[3],Math.PI);let d=[],p=Math.max(.02,2*(i-e+f-u)/o);return t.forEach((w,r)=>{let m=t[(r+1)%t.length],c=Math.hypot(m[0]-w[0],m[1]-w[1]);if(c<1e-6)return;let y=Math.max(1,Math.round(c/p/1.6));for(let x=0;x<y;x++)d.push([w[0]+(m[0]-w[0])*x/y,w[1]+(m[1]-w[1])*x/y])}),d}function K0(e,i){let u=[0];for(let b=0;b<e.length;b++){let o=e[b],t=e[(b+1)%e.length];u.push(u[b]+Math.hypot(t[0]-o[0],t[1]-o[1]))}let f=[];for(let b=0,o=0;b<i;b++){let t=b/i*u[e.length];for(;u[o+1]<t;)o++;let a=(t-u[o])/Math.max(1e-9,u[o+1]-u[o]),d=e[o],p=e[(o+1)%e.length];f.push([d[0]+(p[0]-d[0])*a,d[1]+(p[1]-d[1])*a])}return f}function Q0(e){if(e==="classic")return{pts:Qt(-.412,.412,.1,1.14,[.03,.165,.165,.03],72),middle:[0,.62]};let u=[[.31,.1],[.33,.13],[.334,.5]],f=[];if(e==="royal")for(let o=0;o<=30;o++){let t=o/30,a=.336*(1-t);f.push([a,.98+.2*Math.pow(Math.cos(a/.336*Math.PI/2),.8)+.03*Math.exp(-((a/.05)**2))-.05*Math.pow(a/.336,10)])}else if(e==="shell")for(let o=0;o<=70;o++){let t=-.1+o/70*(Math.PI/2+.1),a=1+.045*Math.abs(Math.sin((t+0)*4.5+Math.PI/4));f.push([.332*a*Math.cos(t),.74+.38*a*Math.sin(t)])}else{for(let o=0;o<=60;o++){let t=.05+o/60*Math.PI*.93,a=.165+.165*Math.cos(t),d=.86+.25*Math.sin(t);a>.004&&f.push([a,d])}u.length=0,u.push([.17,.1],[.19,.14],[.2,.42],[.31,.72]),f.push([0,.985])}u.push(...f);let b=u.filter(o=>o[0]>1e-6).reverse().map(([o,t])=>[-o,t]);return{pts:K0([...u,...b],72).map(([o,t])=>[o*1.225,.1+(t-.1)*1.03]),middle:[0,e==="heart"?.68:.62]}}function J0(e,i,u){let f=e.length,b=[0],o=t=>e[t%f];for(let t=0;t<f;){let a=t+1;for(let d=t+2;d<=f;d++){let p=o(t),w=o(d),r=w[0]-p[0],m=w[1]-p[1],c=Math.hypot(r,m);if(c>u||c<1e-6)break;let y=0;for(let x=t+1;x<d;x++)y=Math.max(y,Math.abs((o(x)[0]-p[0])*m-(o(x)[1]-p[1])*r)/c);if(y>i)break;a=d}b.push(t=a)}return b}function a0(e){let i=[],u=[],f=[],b=[],o=[],t=[[],[],[]],a=(s,l,g,E,k,P,$,H)=>(i.push(...s),u.push(...l),f.push(g,E,H),b.push(k,P?1:0,$?1:0),i.length/3-1);function d(s){let l=s.outline.length,g=i.length/3,E=Math.max(...s.outline.map(L=>Math.abs(L[0]-s.middle[0]))),k=Math.max(...s.outline.map(L=>Math.abs(L[1]-s.middle[1]))),P=(L,Q,I)=>{let be=Math.min(1,Math.abs(L)/E),ie=Math.min(1,Math.abs(Q)/k),me=Math.min(1,Math.max(0,(I-s.fillet)/(.3*s.inner)));return((1-be**2.2)*(1-ie**2.2))**.55*me*(2-me)},$=(L,Q,I,be=0)=>{let[ie,me]=s.outline[(I%l+l)%l],We=1-L/s.inner,Ue=(ie-s.middle[0])*We,Je=(me-s.middle[1])*We;return s.place(s.middle[0]+Ue,s.middle[1]+Je,Q+(be?be*P(Ue,Je,L):0))},H=(L,Q)=>Q*(1-Math.pow(1-Math.min(1,L/s.inner),2.6)),D=[],V=[1,.88,.76,.64,.52,.41,.31,.22,.15,.1].map(L=>L*(s.inner-5e-4)),F=s.fillet;for(let L of V)L>F*1.02&&D.push({inset:L,z:s.half,rise:s.front,zone:s.zones[0],seam:L-F*.9});for(let[L,Q]of[[1,0],[.86,-.004],[.74,.0015],[.62,-.001],[.52,-.005]])D.push({inset:F*L,z:s.half-F*(1-Math.sqrt(Math.max(0,1-(1-L)**2)))+Q,zone:s.zones[0],seam:Math.abs(L-.74)*F+(L===.74?0:.003)});for(let L of[.36,.2,.07,0])D.push({inset:F*L,z:s.half-F*(1-Math.sqrt(1-(1-L)**2)),zone:s.zones[0],seam:F*(.74-L)+.003});for(let L of[0,.1,.3,.62,1])D.push({inset:F*L,z:-s.half+F*(1-Math.sqrt(1-(1-L)**2)),zone:s.zones[1],seam:.03+F*L});for(let L of[.28,.6,1].map(Q=>Q*(s.inner-5e-4)))L>F*1.05&&D.push({inset:L,z:-s.half-H(L-F,s.rear),zone:s.zones[1],seam:.04+L});let K=[0];for(let L=0;L<l;L++){let Q=s.outline[L],I=s.outline[(L+1)%l];K.push(K[L]+Math.hypot(Q[0]-I[0],Q[1]-I[1]))}let C=D.length,z=D.map(L=>Array.from({length:l+1},(Q,I)=>new Y(...$(L.inset,L.z,I,L.rise)))),R=new Y,A=new Y,O=new Y,_=(L,Q)=>(R.subVectors(z[L][(Q+1)%l],z[L][(Q+l-1)%l]),A.subVectors(z[L+1][Q],z[L-1][Q]),O.crossVectors(A,R).normalize(),s.flip&&O.negate(),O),j=L=>{let Q=new Y;for(let I=0;I<l;I++)Q.add(_(L?C-2:1,I));O.copy(Q.normalize())};for(let L=0;L<C;L++)for(let Q=0;Q<=l;Q++){L===0||L===C-1?j(L):_(L,Q);let I=D[L],be=Math.exp(-(((I.inset-.2*F)/(.4*F))**2));a(z[L][Q].toArray(),O.toArray(),I.seam,K[Q],I.zone,!!s.hinge,!!s.right,be)}for(let L=0;L+1<C;L++)for(let Q=0;Q<l;Q++){let I=g+L*(l+1)+Q,be=I+l+1;s.flip?o.push(I,I+1,be,be,I+1,be+1):o.push(I,be,I+1,be,be+1,I+1)}let J=V.filter(L=>L>F*1.02).length,ee=C-(J+14);t.forEach((L,Q)=>{let I=[[...Array(J).keys()].filter(ie=>ie%2===0||ie===J-1).concat([0,1,2,3,4,5,6,8,9,11,12,13].map(ie=>J+ie),ee>1?[C-2,C-1]:[C-1]),[...Array(J).keys()].filter(ie=>ie%2===0||ie===J-1).concat([0,2,4,6,8,9,11,13].map(ie=>J+ie),ee>1?[C-2,C-1]:[C-1]),[0,J>>1,J-2,J-1,...[0,2,4,6,8,9,11,13].map(ie=>J+ie),C-1]][Q].filter((ie,me,We)=>ie<C&&We.indexOf(ie)===me),be=J0(s.outline,[7e-4,.0018,.004][Q],[.1,.16,.24][Q]);for(let ie=0;ie+1<I.length;ie++)for(let me=0;me+1<be.length;me++){let We=g+I[ie]*(l+1)+be[me],Ue=g+I[ie]*(l+1)+be[me+1],Je=g+I[ie+1]*(l+1)+be[me],yt=g+I[ie+1]*(l+1)+be[me+1];s.flip?L.push(We,Ue,Je,Je,Ue,yt):L.push(We,Je,Ue,Je,yt,Ue)}})}let p=s=>(s-.45)*.13,w=Q0(e);d({outline:w.pts,middle:w.middle,inner:.32,half:.078,fillet:.058,front:.046,rear:.014,zones:[Y0,Z0],flip:!0,place:(s,l,g)=>[s,l,-g+p(l)-.15*s*s]}),(e==="classic"||e==="royal")&&d({outline:Qt(-.315,.315,.8,1.07,[.09,.115,.115,.09],56),middle:[0,.935],inner:.13,half:.036,fillet:.036,front:.034,rear:0,zones:[e0,e0],flip:!0,place:(s,l,g)=>[s,l,-g-.112+p(l)-.15*s*s]}),d({outline:Qt(-.348,.348,-.045,.665,[.02,.09,.09,.02],56),middle:[0,.31],inner:.33,half:.094,fillet:.058,front:.036,rear:0,zones:[va,va],hinge:!0,place:(s,l,g)=>[s,.385+g-.034*Math.max(0,(l-.44)/.22)**2+.035*(l/.66),-l]}),d({outline:Qt(-.348,.348,.075,.325,[.03,.03,.03,.03],32),middle:[0,.2],inner:.12,half:.05,fillet:.026,front:.012,rear:0,zones:[va,va],flip:!0,place:(s,l,g)=>[s,l,-.575-g]});let r=.665,m=.715,c=.095;for(let s of[-1,1]){d({outline:Qt(-.035,m,.05,r,[.03,c,.05,.03],52),middle:[.34,.36],inner:.29,half:.097,fillet:.034,front:.004,rear:.004,zones:[Jo,Jo],right:s>0,place:(C,z,R)=>[s*.45+R,z,-C]});let l=[],g=(C,z,R,A)=>{let O=l[l.length-1];l.push([C,z,R,A,O?O[4]+Math.hypot(C-O[0],z-O[1]):0])};g(.055,r,0,1);for(let C=1;C<=6;C++)g(.055+(m-c-.055)*(C/6),r,0,1);for(let C=1;C<=9;C++){let z=C/9*Math.PI/2;g(m-c+c*Math.sin(z),r-c+c*Math.cos(z),Math.sin(z),Math.cos(z))}for(let C=1;C<=4;C++)g(m,r-c-(r-c-.13)*(C/4),1,0);let E=.062,k=.0075,P=[[-E-.0045,-.003,-1,0,Me],[-E-.0045,k-.001,-1,.5,Me],[-E-.0035,k+6e-4,-.3,1,Me],[-E,k+6e-4,0,1,Me],[-E,k,-.25,1,Kt],[-E+.006,k+.0016,-.12,1,Kt],[0,k+.0026,0,1,Kt],[E-.006,k+.0016,.12,1,Kt],[E,k,.25,1,Kt],[E,k+6e-4,0,1,Me],[E+.0035,k+6e-4,.3,1,Me],[E+.0045,k-.001,1,.5,Me],[E+.0045,-.003,1,0,Me]],$=i.length/3,H=P.length;for(let[C,z,R,A,O]of l)for(let[_,j,J,ee,L]of P){let Q=Math.hypot(J,ee);a([s*.45+_,z+A*j,-(C+R*j)],[J/Q,A*ee/Q,-(R*ee)/Q],.5,O,L,!1,s>0,_)}for(let C=0;C+1<l.length;C++)for(let z=0;z+1<H;z++){let R=$+C*H+z,A=R+H;o.push(R,R+1,A,A,R+1,A+1)}t.forEach((C,z)=>{let R=z>1?[0,6,9,12,15,19]:[0,3,6,8,10,12,15,19],A=z>1?[0,3,4,8,9,12]:[0,2,3,4,6,8,9,10,12];for(let O=0;O+1<R.length;O++)for(let _=0;_+1<A.length;_++){let j=$+R[O]*H+A[_],J=$+R[O]*H+A[_+1],ee=$+R[O+1]*H+A[_],L=$+R[O+1]*H+A[_+1];C.push(j,J,ee,ee,J,L)}});for(let[C,z]of[[0,1],[l.length-1,-1]]){let[R,A,O,_,j]=l[C],J=a([s*.45,A,-R],[0,z<0?-1:0,z>0?1:0],.5,j,Me,!1,s>0,0);for(let ee=0;ee+1<H;ee++){let L=$+C*H+ee;for(let Q of[o,...t])z>0?Q.push(J,L+1,L):Q.push(J,L,L+1)}}let D=[s*.45,r+.0095,-.54],V=32,F=i.length/3,K=[[.0525,-.002,1,.2,Me],[.052,.0025,.8,.6,Me],[.0495,.0045,.2,1,Me],[.0455,.0045,-.2,1,Me],[.0425,.0025,-.7,.7,Me],[.0415,-.001,-1,.1,Me],[.0415,-.001,-1,.1,Zt],[.039,.0012,-1,.4,Zt],[1e-4,.001,0,1,Zt]];for(let[C,z,R,A,O]of K)for(let _=0;_<=V;_++){let j=_/V*Math.PI*2,J=Math.hypot(R,A);a([D[0]+C*Math.cos(j),D[1]+z,D[2]+C*Math.sin(j)],[R*Math.cos(j)/J,A/J,R*Math.sin(j)/J],.5,C/.0415,O,!1,s>0,0)}for(let C=0;C+1<K.length;C++)if(C!==5)for(let z=0;z<V;z++){let R=F+C*(V+1)+z,A=R+V+1;o.push(R,A,R+1,A,A+1,R+1)}t.forEach((C,z)=>{let R=z>1?[[0,3,5],[6,8]]:[[0,2,3,5],[6,7,8]],A=z>1?4:z?2:1;for(let O of R)for(let _=0;_+1<O.length;_++)for(let j=0;j<V;j+=A){let J=F+O[_]*(V+1)+j,ee=F+O[_+1]*(V+1)+j;C.push(J,ee,J+A,ee,ee+A,J+A)}})}let y=(s,l,g,E,k,P,$)=>{let H=new Oa(E-s,k-l,P-g).translate((s+E)/2,(l+k)/2,(g+P)/2),D=i.length/3;for(let V=0;V<24;V++)a([0,1,2].map(F=>H.attributes.position.array[V*3+F]),[0,1,2].map(F=>H.attributes.normal.array[V*3+F]),.5,0,$,!1,!1,0);for(let V of H.index.array)for(let F of[o,...t])F.push(D+V);H.dispose()};y(-.356,.52,-.585,-.345,.572,-.475,Me);for(let s of[-.578,-.527])y(-.346,.527,s,-.3445,.565,s+.046,Zt),y(-.346,.531,s+.004,-.341,.561,s+.042,Me);let x=new Oa(.76,.09,.56).translate(0,.045,-.27),v=i.length/3;for(let s=0;s<24;s++)a([0,1,2].map(l=>x.attributes.position.array[s*3+l]),[0,1,2].map(l=>x.attributes.normal.array[s*3+l]),.5,0,Zt,!1,!1,0);for(let s of x.index.array)for(let l of[o,...t])l.push(v+s);let h=new rt;return h.setAttribute("position",new Ne(i,3)),h.setAttribute("normal",new Ne(u,3)),h.setAttribute("kind",new Ne(b,3)),h.setAttribute("work",new Ne(er(i,u,f,b),4)),h.setIndex(o),h.userData.levels=[h.index,...t.map(s=>new ua(new Uint16Array(s),1))],h}function er(e,i,u,f){let b=(p,w,r,m,c)=>{let y=Math.abs(p-m[0])-m[3]+c,x=Math.abs(w-m[1])-m[4]+c,v=Math.abs(r-m[2])-m[5]+c;return Math.hypot(Math.max(y,0),Math.max(x,0),Math.max(v,0))+Math.min(0,Math.max(y,x,v))-c},o=(p,w,r)=>{let m=w;for(let c of[-.9,0,.9]){let y=w>.6?.15:.03,x=Math.abs(p-c)-.395+y,v=Math.abs(w-.62)-.5+y,h=Math.hypot(Math.max(x,0),Math.max(v,0))+Math.min(0,Math.max(x,v))-y,s=Math.abs(r-(w-.45)*.13)-.035;m=Math.min(m,Math.hypot(Math.max(h,0),Math.max(s,0))+Math.min(0,Math.max(h,s)),b(p,w,r,[c,.215,-.3,.335,.215,.32],.05))}for(let c of[-1.35,-.45,.45,1.35])m=Math.min(m,b(p,w,r,[c,.325,-.335,.085,.325,.36],.03));return m},t=new Float32Array(e.length/3*4),a=22,d=new Map;for(let p=0;p*3<e.length;p++){let[w,r,m]=e.slice(p*3,p*3+3),[c,y,x]=i.slice(p*3,p*3+3),v=[w,r,m,c,y,x].map(l=>l.toFixed(2)).join(),h=d.get(v);if(h===void 0){let l=0;for(let g=0;g<a;g++){let E=1-(2*g+1)/a,k=2.399963*g,P=Math.sqrt(1-E*E),$=c+P*Math.cos(k)*.98,H=y+E*.98,D=x+P*Math.sin(k)*.98,V=Math.hypot($,H,D)||1;$/=V,H/=V,D/=V;let F=.025,K=1;for(let C=0;C<9&&F<.7;C++){let z=o(w+$*F,r+H*F,m+D*F);if(K=Math.min(K,z*7/F),z<.002){K=0;break}F+=Math.max(.02,z)}l+=Math.max(0,Math.min(1,K))}d.set(v,h=l/a)}let s=f[p*3];t.set([s===9||s===7?Math.max(.75,h):Math.min(1,h*1.12),u[p*3],u[p*3+1],u[p*3+2]],p*4)}return t}var o0=`
uniform highp sampler2DShadow keyMap,sunMap;
uniform highp sampler2D keyRaw,sunRaw;
uniform mat4 keyAt,sunAt;
uniform vec3 keyDir,keyTone,bounce,rodTone;
uniform vec4 lampSet;
float shade(mat4 m,highp sampler2DShadow map,highp sampler2D raw,vec3 p,vec3 n,float w,float dither){
vec3 q=(m*vec4(p+n*.007,1.)).xyz;
if(lampSet.w<.5||any(lessThan(q,vec3(.004)))||any(greaterThan(q,vec3(.996))))return 1.;
int taps=lampSet.w<1.5?6:18,scout=lampSet.w<1.5?5:8;
float a0=6.2832*dither,sum=0.,hits=0.;
for(int i=0;i<scout;i++){
float a=a0+float(i)*2.39996,r=sqrt((float(i)+.5)/float(scout))*w*.42;
float d=textureLod(raw,q.xy+vec2(cos(a),sin(a))*r,0.).r;
if(d<q.z-.0006){sum+=d;hits++;}
}
if(hits<.5)return 1.;
float gap=(q.z-sum/hits)*9.;
float blur=clamp(gap*w*.36,.0008,w*.42),lit=0.;
for(int i=0;i<taps;i++){
float a=a0+float(i)*2.39996,r=sqrt((float(i)+.5)/float(taps))*blur;
lit+=textureLod(map,vec3(q.xy+vec2(cos(a),sin(a))*r,q.z-.0007-blur*.018),0.);
}
return lit/float(taps);
}
vec3 rodLight(vec3 p,vec3 n,out vec3 toward){
float dz=mod(lampSet.x-p.z+15.2,30.4)-15.2,sum=0.;
toward=vec3(0.);
for(int i=0;i<2;i++){
float way=i==0?-1.:1.;
vec3 l=vec3(way*6.05-p.x,1.5-p.y,dz);
float t=clamp((way*.92-p.x)/l.x,.02,1.);
float seen=way*p.x>.90?1.:way*p.x<-.95?0.:clamp((2.2-(p.y+(.79-p.y)/t))/1.7,0.,1.);
float d2=dot(l,l);vec3 d=l*inversesqrt(d2);
float e=seen*(.12+.88*max(0.,dot(n,d)))/(d2*.045+.35);
e*=smoothstep(15.2,6.,abs(dz));
sum+=e;toward+=d*e;
}
return rodTone*lampSet.y*sum;
}
`,r0=`
vec3 passing(vec3 p,vec3 r,float rough){
float way=r.x<0.?-1.:1.,far=(way*6.05-p.x)/(abs(r.x)<.02?.02*way:r.x);
float dz=mod(lampSet.x-(p.z+r.z*far)+15.2,30.4)-15.2,up=p.y+r.y*far;
float w=.05+far*(.006+rough*.55);
return rodTone*lampSet.y*exp(-dz*dz/(w*w))*min(1.,.16/w)*smoothstep(-.3-w,.1+w,up)*(1.-smoothstep(2.1-w*.5,2.3+w,up))*3.4;
}
float spark(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
vec3 behind(vec3 p,vec3 r){
if(lampSet.y<=0.)return mix(vec3(.30,.085,.075),vec3(.035,.014,.055),smoothstep(-.02,.16,r.y))*(.5+.5*smoothstep(-.10,-.01,r.y));
vec3 c=pow(textureLod(space_,turnSky*r,0.).rgb,vec3(1.7))*1.6;
vec3 q=r*190.,id=floor(q),o=fract(q)-.5;
c+=step(.988,spark(id))*exp(-dot(o,o)*22.)*1.2*step(0.,r.y);
if(r.y<-.003){
float t=-p.y/r.y,x=abs(p.x+r.x*t),z=p.z+r.z*t,aa=t*.0024;
float inside=1.-smoothstep(5.-aa,5.+aa,x),kerb=1.-smoothstep(6.2-aa,6.2+aa,x);
vec3 glass=roadTone*(.9+2.6*exp(r.y*7.))+pow(textureLod(space_,turnSky*vec3(r.x,-r.y,r.z),1.).rgb,vec3(1.7))*.7;
c=mix(c*.5,glass,inside);c=mix(c,roadTone*.8+roadEdge*.12,kerb*(1.-inside));
c+=(roadEdge+.35)*1.3*((1.-smoothstep(.04-aa,.05+aa,abs(x-4.95)))*min(1.,.09/aa)+(1.-smoothstep(.03-aa,.04+aa,abs(x-5.65)))*min(1.,.07/aa));
float dash=(1.-smoothstep(.08-aa,.09+aa,abs(x-1.67)))*min(1.,.16/aa)*step(abs(mod(z-lampSet.x+3.8,7.6)-3.8),1.7);
c+=vec3(1.,.62,.16)*dash*.8*smoothstep(260.,60.,t);
c+=vec3(1.,.06,.03)*.5*exp(-pow((x-.75)*1.2,2.)-max(0.,z-4.)*.25)*step(2.5,z);
c=mix(c,vec3(.02,.03,.05),smoothstep(120.,420.,t));
}
float town=fract(lampSet.w)*4.;
if(town>.02){
float az=atan(r.x,r.z),el=max(0.,r.y),cell=floor(az*17.),h=(.10+.30*spark(vec3(cell,3.,1.)))*(1.-.75*exp(-az*az*5.));
vec3 city=mix(vec3(.13,.030,.16),vec3(.018,.012,.05),smoothstep(0.,.35,el));
vec2 g=vec2(az*150.,el*170.);
float body=smoothstep(h+.004,h-.004,el),lit=step(.70,spark(vec3(floor(g),2.)))*step(.25,fract(g.x))*step(.3,fract(g.y));
city=mix(city,vec3(.020,.012,.045)+mix(vec3(.9,.45,.18),vec3(.10,.55,.85),step(.5,spark(vec3(cell,7.,2.))))*lit*.55,body);
float wall=r.x>0.?11.9:-27.3,far=(wall-p.x)/(abs(r.x)<1e-3?1e-3:r.x),y=p.y+r.y*far,z=p.z+r.z*far-lampSet.x;
if(y>.12&&y<7.6&&far<420.){
float shop=step(.5,fract(z/30.4)),bay=step(.12,fract(z/2.17)),fog=exp(-far*.012);
vec3 warm=mix(vec3(1.,.42,.12),vec3(.12,.62,.85),r.x>0.?shop:1.-shop);
vec3 front=vec3(.030,.018,.055)+warm*(.75*bay*step(.7,y)*step(y,2.9)+.10*exp(-abs(y-3.)*1.5));
front+=mix(vec3(1.,.05,.42),vec3(.05,.65,1.),shop)*1.1*(1.-smoothstep(.06,.12+far*.003,abs(y-3.6-.4*shop)));
float roof=3.9+3.2*shop;if(y<roof)city=mix(vec3(.16,.035,.17),front,fog);
}
if(r.y>-.004)c=mix(c,city,town);
else{
float t=-p.y/r.y,x=p.x+r.x*t,z=p.z+r.z*t;
c=mix(c,mix(c*.55+vec3(.012,.006,.022),city*.8,.35),town);
c+=town*vec3(.10,.02,.09)*exp(-pow(abs(x+8.3)-2.6,2.)*2.);
}
for(int i=0;i<2;i++){
float a=i==0?-3.3:3.3,z=i==0?24.:41.;vec2 o=(r.xy/r.z-vec2(a-p.x,.62-p.y)/z)*z;
float d=length(vec2(abs(o.x)-.62,o.y));
c=mix(c,vec3(.012,.010,.022),town*(1.-smoothstep(-.05,.05,max(abs(o.x)-.92,abs(o.y+.02)-.42))));
c+=town*vec3(1.,.95,.88)*(1.6*exp(-d*d*60.)+.16*exp(-d*3.));
}
}
return c+passing(p,r,0.)*1.2;
}
`;var s0=`
uniform vec2 rimLight;
uniform vec3 rimLeft,rimRight;
vec3 rimColor(vec3 n, float edge) {
float wing=dot(n,cabinRight);
vec3 tone=mix(rimLeft,rimRight,smoothstep(-.4,.4,wing));
vec3 spill=mix(screenLight,screenRight,smoothstep(-.5,.5,wing));
tone=mix(tone,spill/max(.09,max(spill.r,max(spill.g,spill.b))),.68*min(1.,cinemaDim));
vec3 neutral=vec3(dot(tone,vec3(.2126,.7152,.0722)));
return mix(neutral,tone,rimLight.y)*rimLight.x*(.52+.48*abs(wing))*edge;
}`;var te=e=>({main:13221015,second:10983023,thread:15326400,carpet:6964274,paint:7480113,metal:16181720,wood:16770766,dial:16771789,glow:[16752704,16752704],power:0,category:"signature",...e}),Ot={leather:te({name:"Classic leather",note:"Grained hide with saddle stitching",tint:!0,swatch:"linear-gradient(135deg,#e6d5b2,#9c8a66)"}),quilt:te({name:"Diamond quilt",note:"Padded diamonds, contrast thread",tint:!0,thread:16761466,charm:"crystal",swatch:"repeating-linear-gradient(45deg,#0000 0 9px,#ffc27a 9px 10px),repeating-linear-gradient(-45deg,#0000 0 9px,#ffc27a 9px 10px),#5b1520"}),croc:te({name:"Crocodile",note:"Glossy scales, gold trim",tint:!0,thread:14197324,metal:16762218,wood:9071192,swatch:"radial-gradient(circle at 30% 30%,#4c8a6a,#0d2a22 60%)"}),army:te({name:"Army",note:"Ripstop camouflage and webbing",main:7039813,second:3093796,thread:10129251,carpet:2829344,paint:4870454,metal:4934980,wood:5857343,dial:10354570,charm:"tags",swatch:"radial-gradient(circle at 25% 35%,#2c3020 22%,#0000 23%),radial-gradient(circle at 70% 65%,#5b4a30 26%,#0000 27%),#76784c"}),safari:te({name:"Safari",note:"Tiger stripes over soft hide",main:14256686,second:2759184,thread:15778426,carpet:3678735,paint:10119716,metal:16763768,wood:14262378,swatch:"repeating-linear-gradient(100deg,#e2953a 0 9px,#1c120a 9px 13px)"}),seventies:te({name:"Seventies",category:"eras",note:"Racing stripes and corduroy",palette:[6893338,12536858,15372073,15648879,2716531],shades:{Sunset:{},Avocado:{main:15326382,second:4868636,carpet:6054952,paint:7240236,palette:[4012564,6253346,9740346,14856764,11818012],swatch:"linear-gradient(90deg,#3d3a14 20%,#5f6b22 20% 40%,#94a03a 40% 60%,#e2b23c 60% 80%,#b4541c 80%)"},Ocean:{main:15262415,second:1915468,carpet:2052200,paint:2058890,palette:[1389130,2058890,6009016,15785120,14711354],swatch:"linear-gradient(90deg,#15324a 20%,#1f6a8a 20% 40%,#5bb0b8 40% 60%,#f0dca0 60% 80%,#e07a3a 80%)"},Plum:{main:15654348,second:4069944,carpet:6563918,paint:8006234,palette:[4069944,8006234,13127802,15771768,15255642],swatch:"linear-gradient(90deg,#3e1a38 20%,#7a2a5a 20% 40%,#c8507a 40% 60%,#f0a878 60% 80%,#e8c85a 80%)"}},main:15257503,second:8011032,thread:16773327,carpet:11818012,paint:13789470,metal:16773338,wood:16763024,charm:"dice",swatch:"linear-gradient(90deg,#6b2f14 20%,#c8501c 20% 40%,#ee9a2e 40% 60%,#f3d38a 60% 80%,#2c7a78 80%)"}),lowrider:te({name:"Lowrider",note:"Crushed velvet, candy flake paint",main:7999536,second:3802648,thread:16765562,carpet:4852256,paint:11801148,metal:16765066,wood:9054773,glow:[16726634,16753210],power:.35,charm:"dice",swatch:"radial-gradient(circle at 50% 50%,#d92c5c,#4a0618 70%)"}),psychedelic:te({name:"Psychedelic",note:"Living liquid colour",main:16777215,second:5904538,thread:16777215,carpet:3805280,paint:8003504,metal:16769279,wood:16748752,dial:16754928,glow:[16728e3,3596543],power:.55,charm:"ball",swatch:"conic-gradient(from 40deg,#ff3f9a,#ffb02e,#7dff5a,#2ee0ff,#8a4dff,#ff3f9a)"}),galaxy:te({name:"Galaxy",note:"Nebula hide with twinkling stars",main:1841216,second:855074,thread:10466559,carpet:789276,paint:1380922,metal:13621503,wood:5921434,dial:12110079,glow:[6970623,3586303],power:.4,charm:"crystal",swatch:"radial-gradient(circle at 70% 30%,#c46bff 0,#0000 35%),radial-gradient(circle at 25% 75%,#2e8bff 0,#0000 40%),#0b0a20"}),tech:te({name:"Carbon tech",note:"Carbon fibre, hex pads, live circuits",main:2303788,second:1184791,thread:5232895,carpet:1053204,paint:11187389,metal:10134701,wood:3356733,dial:9431295,glow:[3066111,3066111],power:.45,charm:"ring",swatch:"linear-gradient(120deg,#0000 60%,#2ec8ff 61% 65%,#0000 66%),repeating-linear-gradient(45deg,#1b1f23 0 4px,#30363c 4px 8px)"}),neon:te({name:"Neon grid",note:"Black glass, every seam a light tube",main:461069,second:263431,thread:3073791,carpet:197638,paint:329482,metal:790806,wood:658706,dial:10482943,glow:[1629439,16742938],power:1,charm:"ring",swatch:"linear-gradient(90deg,#0000 47%,#18dcff 48% 52%,#0000 53%),linear-gradient(0deg,#0000 47%,#ff7a1a 48% 52%,#0000 53%),#05070b"}),hologram:te({name:"Hologram",note:"Pearl skin that shifts as you move",main:14673650,second:12109020,thread:16777215,carpet:9082036,paint:13621486,metal:16777215,wood:14213375,dial:13693183,glow:[11832575,7012330],power:.4,charm:"crystal",swatch:"linear-gradient(120deg,#ffc2ec,#c2d8ff 35%,#b8ffe6 65%,#fff3b8)"}),"living-lava":te({name:"Living lava",category:"living",note:"Melt drifts and breathes under cooled rock",main:1906453,second:1183245,thread:16742954,carpet:1314059,paint:1708560,metal:6970456,wood:4861992,dial:16752736,glow:[16730640,16747038],power:.6,swatch:"radial-gradient(circle at 60% 40%,#ffb02e,#e63a0a 25%,#1a0f0c 60%)"}),deco:te({name:"Art Deco",category:"eras",note:"1920s gilded fans on velvet",main:997940,second:663838,thread:14727264,carpet:794396,paint:728860,metal:16764794,wood:6965818,dial:16769696,palette:[666150,1331274,14857304,16777215,0],shades:{Emerald:{},Midnight:{second:791088,carpet:659238,paint:725040,palette:[791088,1845864,14857304,16777215,0],swatch:"radial-gradient(circle at 50% 100%,#0000 30%,#e2b458 31% 35%,#0000 36% 55%,#e2b458 56% 60%,#0000 61%),#15205a"},Blush:{second:6961724,carpet:4859432,paint:9065044,palette:[13208970,15252658,10119722,16777215,0],swatch:"radial-gradient(circle at 50% 100%,#0000 30%,#9a6a2a 31% 35%,#0000 36% 55%,#9a6a2a 56% 60%,#0000 61%),#e0aca4"}},swatch:"radial-gradient(circle at 50% 100%,#0000 30%,#e2b458 31% 35%,#0000 36% 55%,#e2b458 56% 60%,#0000 61%),#104038"}),diner:te({name:"Diner",category:"eras",note:"1950s two-tone sparkle vinyl",main:3125416,second:3125416,thread:16777215,carpet:2236962,paint:3520688,metal:16777215,wood:15790320,charm:"dice",palette:[2795680,16183780,14823994,1052690,16777215],shades:{Turquoise:{},Cherry:{paint:12853292,palette:[12853292,16183780,1052690,1052690,16777215],swatch:"linear-gradient(90deg,#c4202c 50%,#f6f1e4 50%)"},Pink:{paint:15764654,palette:[15763628,16315630,3816e3,1579036,16777215],swatch:"linear-gradient(90deg,#f088ac 50%,#f8f4ee 50%)"}},swatch:"linear-gradient(90deg,#2aa8a0 46%,#e2323a 46% 52%,#f6f1e4 52%)"}),atomic:te({name:"Atomic",category:"eras",note:"1950s boomerangs and starbursts",main:15327172,second:2060144,thread:2763304,carpet:2382170,paint:2787976,wood:16767144,palette:[15392706,2064256,14196778,14177070,2894890],swatch:"radial-gradient(circle at 30% 35%,#d8532e 18%,#0000 19%),radial-gradient(circle at 70% 65%,#1f7f80 22%,#0000 23%),#eadfc2"}),mod:te({name:"Mod",category:"eras",note:"1960s op-art in gloss vinyl",main:16777215,second:1315862,thread:16777215,carpet:1579034,paint:15225118,metal:16777215,wood:3158068,palette:[15884842,16774370,14689914,16760878,1577500],shades:{Pop:{},"Black and white":{paint:1579034,palette:[1052690,16052972,1052690,16052972,1052690],swatch:"radial-gradient(circle,#101012 22%,#f4f2ec 23% 45%,#101012 46%)"},Mint:{paint:2792070,palette:[2792070,16052960,1854560,15775802,1057836],swatch:"radial-gradient(circle,#f0b83a 22%,#1c4c60 23% 45%,#f4f2e0 46% 60%,#2a9a86 61%)"}},swatch:"radial-gradient(circle,#ffc02e 22%,#e0267a 23% 42%,#fff4e2 43% 58%,#f2622a 59%)"}),flower:te({name:"Flower power",category:"eras",note:"1960s daisies everywhere",main:15235614,second:8010258,thread:16773848,carpet:9059348,paint:15769642,palette:[14182428,16773852,16172090,15223416,8010258],shades:{Tangerine:{},Lilac:{second:4860508,carpet:4860508,paint:10119872,palette:[9067184,16774896,16177226,15764144,15245344],swatch:"radial-gradient(circle,#e8a020 18%,#fff6f0 19% 46%,#8a5ab0 47%)"},Lime:{second:2906664,carpet:2906664,paint:9223220,palette:[8827954,16776168,16179274,15757354,15769630],swatch:"radial-gradient(circle,#f0a01e 18%,#fffbe8 19% 46%,#86b432 47%)"}},swatch:"radial-gradient(circle,#7a3a12 18%,#fff2dc 19% 46%,#d8681c 47%)"}),sunset:te({name:"Seventies sunset",category:"eras",note:"A rainbow arch on every seat",main:15257503,second:8011032,thread:16773327,carpet:10111516,paint:15245376,metal:16773338,wood:16763024,palette:[7024404,12075036,15235114,15904832,16178330],shades:{Desert:{},Lagoon:{main:15525072,second:2115674,carpet:2054762,paint:3840672,palette:[1523802,2062984,6076584,15779936,15237178],swatch:"radial-gradient(circle at 50% 100%,#e8803a 25%,#f0c860 26% 38%,#5cb8a8 39% 51%,#1f7a88 52% 64%,#ece4d0 65%)"},Grape:{main:15785934,second:4857928,carpet:6040152,paint:10111622,palette:[4857928,9058938,14180474,15769712,16177296],swatch:"radial-gradient(circle at 50% 100%,#f6d890 25%,#f0a070 26% 38%,#d8607a 39% 51%,#8a3a7a 52% 64%,#f0dfce 65%)"}},swatch:"radial-gradient(circle at 50% 100%,#f6dc9a 25%,#f2b040 26% 38%,#e8782a 39% 51%,#b8401c 52% 64%,#e8cf9f 65%)"}),wallpaper:te({name:"Seventies wallpaper",category:"eras",note:"Flocked circles from the living room",main:12084510,second:5909522,thread:15784096,carpet:8010260,paint:12084510,wood:16763024,palette:[5909522,15239714,16048304,12076570,5909522],shades:{Brown:{},Olive:{second:3816468,carpet:4869660,paint:8160300,palette:[3816468,10002484,15787704,14192670,3816468],swatch:"radial-gradient(circle,#3a3c14 16%,#98a034 17% 30%,#d8901e 31% 42%,#f0e6b8 43% 58%,#3a3c14 59%)"},Teal:{second:1195076,carpet:1723476,paint:2783872,palette:[1195076,3840664,15786688,14706218,1195076],swatch:"radial-gradient(circle,#123c44 16%,#3a9a98 17% 30%,#e0662a 31% 42%,#f0e2c0 43% 58%,#123c44 59%)"}},swatch:"radial-gradient(circle,#5a2c12 16%,#e88a22 17% 30%,#b8461a 31% 42%,#f4e0b0 43% 58%,#5a2c12 59%)"}),disco:te({name:"Disco",category:"eras",note:"Sequins and a turning mirror ball",main:14211300,second:1839140,thread:13680864,carpet:1707556,paint:5909114,metal:16777215,wood:5257824,dial:16761072,glow:[16730816,6974207],power:.45,charm:"ball",palette:[14080228,13122200,0,0,0],shades:{"Silver and pink":{},Gold:{second:2758664,carpet:2758664,paint:10512924,glow:[16752688,16734768],palette:[15775818,11028508,0,0,0],swatch:"repeating-radial-gradient(circle at 50% 50%,#f0b84a 0 2px,#a8481c 3px 5px)"},Ocean:{second:530476,carpet:530476,paint:1723018,glow:[3191039,8018687],palette:[5818592,2771648,0,0,0],swatch:"repeating-radial-gradient(circle at 50% 50%,#58c8e0 0 2px,#2a4ac0 3px 5px)"}},swatch:"repeating-radial-gradient(circle at 50% 50%,#e4e6f0 0 2px,#c83a98 3px 5px)"}),memphis:te({name:"Memphis",category:"eras",note:"1980s squiggles, dots and zigzags",main:16051420,second:1579036,thread:1579036,carpet:15774920,paint:2799792,metal:16777215,wood:16765040,palette:[16183005,9428178,16233414,16171566,15222842],swatch:"radial-gradient(circle at 28% 30%,#e8483a 16%,#0000 17%),linear-gradient(45deg,#0000 46%,#18181c 47% 53%,#0000 54%),linear-gradient(90deg,#8fdcd2 50%,#f7b3c6 50%)"}),miami:te({name:"Miami nights",category:"eras",note:"1980s slatted sun and neon grid",main:5905018,second:2755648,thread:16743120,carpet:1443358,paint:3805280,metal:16767231,wood:5909120,dial:16751336,glow:[16726696,2808063],power:.7,charm:"ring",palette:[15749258,9054874,2756704,16730762,16764992],swatch:"radial-gradient(circle at 50% 45%,#ffd040 0,#ff4a8a 34%,#0000 35%),linear-gradient(#2a1060,#8a2a9a 60%,#f0508a)"}),windbreaker:te({name:"Tracksuit",category:"eras",note:"1990s crinkled nylon blocks",main:2074784,second:3811960,thread:15790324,carpet:2761816,paint:6961840,metal:16777215,wood:5917328,palette:[1483676,5910704,15218826,1841736,16039978],swatch:"linear-gradient(115deg,#16a39c 30%,#f0f0f4 30% 34%,#5a30b0 34% 60%,#f0f0f4 60% 64%,#e8388a 64%)"}),y2k:te({name:"Y2K",category:"eras",note:"See-through sweets and silver",main:2798800,second:10134704,thread:16777215,carpet:5925496,paint:12109008,metal:16777215,wood:11583696,dial:9498879,glow:[4249855,4249855],power:.25,shades:{Aqua:{},Tangerine:{main:15759900,dial:16763024,glow:[16748592,16748592],swatch:"radial-gradient(circle at 35% 30%,#fff 8%,#ff9a40 30%,#c04a08)"},Lime:{main:8045596,dial:13696912,glow:[10551104,10551104],swatch:"radial-gradient(circle at 35% 30%,#fff 8%,#a0e040 30%,#3a7008)"},Grape:{main:9062608,dial:14727423,glow:[11563263,11563263],swatch:"radial-gradient(circle at 35% 30%,#fff 8%,#b080f0 30%,#4a1a90)"}},swatch:"radial-gradient(circle at 35% 30%,#fff 8%,#50d0f0 30%,#0a6a90)"}),"pastel-cloud-ombre":te({name:"Cloud ombr\xE9",category:"pastel",note:"Lavender melts into peach, mint and powder blue",main:14865646,second:14208230,thread:16775922,carpet:12101832,paint:14995424,metal:16774378,wood:16771806,palette:[13153506,15909550,16178368,11982526,11455464],swatch:"linear-gradient(160deg,#c8b4e2,#f2c2ae,#b6d6be,#aecbe8)"}),"pastel-watercolor":te({name:"Watercolor",category:"pastel",note:"Damp washes that drift on cotton paper",main:15261908,second:13945048,thread:16775920,carpet:11581636,paint:14472416,metal:16774378,wood:16771806,palette:[15764644,8827116,10280110,16301180,11834604],swatch:"radial-gradient(circle at 30% 35%,#e8a0b0b0,#0000 50%),radial-gradient(circle at 70% 60%,#98b8e0c0,#0000 50%),#f2ece2"}),"pastel-macaron":te({name:"Macaron",category:"pastel",note:"Frosted velvet with a cream filling",main:12111766,second:11059080,thread:16773850,carpet:9084016,paint:12374684,metal:16774372,wood:16773340,shades:{Pistachio:{},"Rose milk":{main:15643322,second:14458536,carpet:11565700,paint:15775936,swatch:"linear-gradient(#eeb2ba 42%,#fff2da 42% 58%,#eeb2ba 58%)"},Buttercream:{main:15916196,second:14862992,carpet:11573864,paint:16048300,swatch:"linear-gradient(#f2dca4 42%,#fffaf0 42% 58%,#f2dca4 58%)"},Periwinkle:{main:11450086,second:10265812,carpet:7634088,paint:11844842,swatch:"linear-gradient(#aeb6e6 42%,#fff2da 42% 58%,#aeb6e6 58%)"}},swatch:"linear-gradient(#b8cf96 42%,#fff2da 42% 58%,#b8cf96 58%)"}),"pastel-aurora-silk":te({name:"Aurora silk",category:"pastel",note:"Slow ribbons on matte pearl",main:15789286,second:14736610,thread:16777215,carpet:12104900,paint:15263470,metal:16775924,wood:16774380,palette:[15789028,10935492,15774908,12889314,11325414],swatch:"linear-gradient(165deg,#f0ebe4 15%,#a6dcc4 30%,#f0ebe4 45%,#f0b4bc 60%,#c4ace2 78%,#f0ebe4)"}),"yarn-self-knitting":te({name:"Self-knitting yarn",category:"yarn",note:"New stitches ripple across the rows",main:15251648,second:9072776,thread:16773344,carpet:8022656,paint:14201028,metal:16774378,wood:16771284,palette:[15771828,16173210,16049840,11064500,11057380],swatch:"repeating-linear-gradient(0deg,#f0a8b4 0 5px,#f6c89a 5px 10px,#a8d4b4 10px 15px,#a8b8e4 15px 20px)"}),"yarn-cable-knit":te({name:"Cable knit",category:"yarn",note:"A chunky plaited blanket",main:15392712,second:9075298,thread:16774884,carpet:6970440,paint:12101252,metal:16773340,wood:16769208,shades:{Oat:{},Rust:{main:12081708,second:5909528,carpet:4858900,paint:10111524,swatch:"repeating-linear-gradient(60deg,#b85a2c 0 5px,#8a3e1c 5px 8px)"},Forest:{main:4880986,second:2112042,carpet:1847330,paint:3826248,swatch:"repeating-linear-gradient(60deg,#4a7a5a 0 5px,#2e5440 5px 8px)"},Blush:{main:15381688,second:9067108,carpet:7226960,paint:14195364,swatch:"repeating-linear-gradient(60deg,#eab4b8 0 5px,#c88c94 5px 8px)"}},swatch:"repeating-linear-gradient(60deg,#eadfc8 0 5px,#c4b494 5px 8px)"}),"yarn-granny-square":te({name:"Granny squares",category:"yarn",note:"Crochet patchwork, gently breathing",main:16049872,second:6965852,thread:16773854,carpet:5915218,paint:14192804,metal:16773340,wood:16769216,palette:[15765660,16170104,15916164,9226408,9742560],shades:{Pastel:{},Seventies:{second:4859924,carpet:4859924,paint:13132830,thread:16048824,palette:[13127708,15243816,15782e3,8030764,8010264],swatch:"radial-gradient(circle,#f0d070 18%,#c8501c 19% 34%,#7a8a2c 35% 50%,#f4e2b8 51%)"}},swatch:"radial-gradient(circle,#f2dc84 18%,#f0909c 19% 34%,#94a8e0 35% 50%,#fff2de 51%)"}),"yarn-rainbow-loom":te({name:"Rainbow loom",category:"yarn",note:"Colored threads weave themselves in",main:15787730,second:12100748,thread:16777215,carpet:9075304,paint:14733492,metal:16774372,wood:16771276,palette:[15630222,16101473,15785074,7652508,8362208],swatch:"repeating-linear-gradient(0deg,#0000 0 4px,#7f98e0aa 4px 6px),repeating-linear-gradient(90deg,#f0e6d2 0 4px,#ee7f8e 4px 6px,#f0e6d2 6px 10px,#74c49c 10px 12px)"}),"felt-embroidered-stars":te({name:"Felt and stars",category:"yarn",note:"Stitched constellations that twinkle",main:9083600,second:5923988,thread:16174178,carpet:4870264,paint:8030916,metal:16770736,wood:15259880,palette:[9083600,13148360,10142916,0,0],charm:"crystal",swatch:"radial-gradient(circle at 30% 30%,#f6cc62 9%,#0000 10%),radial-gradient(circle at 70% 60%,#fff 7%,#0000 8%),#8a9ad0"}),"liquid-mercury":te({name:"Liquid mercury",category:"living",note:"A mirror that ripples",main:15133424,second:14212324,thread:16777215,carpet:1711136,paint:13159636,metal:16777215,wood:6318192,dial:14741759,shades:{Mercury:{},Gold:{main:16760912,second:15773768,paint:14721072,metal:16767120,swatch:"linear-gradient(130deg,#6a4210,#ffe0a0 30%,#b87a1c 50%,#fff0c0 70%,#8a5a14)"},Rose:{main:16036e3,second:15246484,paint:14193796,metal:16767180,swatch:"linear-gradient(130deg,#6a3a32,#ffd8cc 30%,#c0786a 50%,#ffe8e0 70%,#8a4e44)"}},swatch:"linear-gradient(130deg,#30343a,#f4f8ff 30%,#7a828c 50%,#ffffff 70%,#4a5058)"}),"bioluminescent-coral":te({name:"Deep-sea coral",category:"living",note:"Glowing veins that breathe",main:662052,second:397336,thread:2803928,carpet:264720,paint:530474,metal:9089216,wood:2771546,dial:9502719,glow:[1630463,16726736],power:.45,charm:"crystal",palette:[1367284,15741640,0,0,0],swatch:"radial-gradient(circle at 30% 40%,#14dcf4,#0000 34%),radial-gradient(circle at 72% 62%,#f032c8,#0000 34%),#061018"}),"audio-eq-velvet":te({name:"Equalizer velvet",category:"living",note:"Gold threads that move with sound",main:2363438,second:1181720,thread:15249488,carpet:919060,paint:1838120,metal:16767120,wood:4862032,dial:16767120,glow:[16752688,16726656],power:.35,palette:[16758330,16734842,9067775,0,0],swatch:"linear-gradient(90deg,#0000 12%,#ffb63a 12% 24%,#0000 24% 38%,#ff5a7a 38% 50%,#0000 50% 64%,#8a5cff 64% 76%,#0000 76%),#1a0c24"}),"alien-goo":te({name:"Alien goo",category:"living",note:"Slime with slow rising bubbles",main:4900922,second:1313822,thread:11599728,carpet:788500,paint:2757192,metal:13172672,wood:3824186,dial:11599760,glow:[6356784,10502399],power:.5,palette:[3984424,8006864,0,0,0],swatch:"radial-gradient(circle at 35% 60%,#d8ffa0 9%,#0000 10%),radial-gradient(circle at 65% 35%,#d8ffa0 13%,#0000 14%),linear-gradient(140deg,#3ccc28,#7a2cd0)"}),"crt-scanline":te({name:"CRT terminal",category:"living",note:"Scanlines, typing and a rare glitch",main:528392,second:9077872,thread:3866474,carpet:2763302,paint:10130042,metal:13157560,wood:6973018,dial:8060826,glow:[3211104,3211104],power:.3,palette:[3473250,0,0,0,0],shades:{Green:{},Amber:{thread:16756784,dial:16760928,glow:[16751136,16751136],palette:[16753182,0,0,0,0],swatch:"repeating-linear-gradient(#ffa21e 0 2px,#1a0e02 2px 4px)"},Blue:{thread:7389439,dial:10541311,glow:[4231423,4231423],palette:[6599935,0,0,0,0],swatch:"repeating-linear-gradient(#64b4ff 0 2px,#040c1a 2px 4px)"}},swatch:"repeating-linear-gradient(#34ff62 0 2px,#041a08 2px 4px)"}),"hairy-fur":te({name:"Shaggy fur",category:"cozy",note:"Real layered hair that sways",main:5913124,second:1839114,thread:3810326,carpet:1839628,paint:3810328,metal:16769208,wood:13146736,fur:.026,shades:{Bear:{},Flokati:{main:16446176,second:12891284,carpet:9067060,paint:13141050,fur:.036,swatch:"repeating-conic-gradient(from 10deg,#f4ead4 0 14deg,#d8c8a8 14deg 24deg)"},Yeti:{main:16299212,second:10508408,carpet:8012896,paint:15241392,fur:.036,swatch:"repeating-conic-gradient(from 10deg,#f8b4cc 0 14deg,#e090b0 14deg 24deg)"},Monster:{main:4886752,second:1585258,carpet:1714776,paint:3828416,fur:.036,swatch:"repeating-conic-gradient(from 10deg,#4a90e0 0 14deg,#2a62b0 14deg 24deg)"}},swatch:"repeating-conic-gradient(from 10deg,#6a4428 0 14deg,#3a2212 14deg 24deg)"}),"arcade-90s-carpet":te({name:"Arcade carpet",category:"cozy",note:"Blacklight squiggles and tiny planets",main:657936,second:920598,thread:4251903,carpet:657938,paint:1313832,metal:14207231,wood:3811936,dial:10551216,glow:[9056511,16724160],power:.45,palette:[16722592,2156799,16769056,5308240,16742938],swatch:"radial-gradient(circle at 28% 30%,#ff2aa0 12%,#0000 13%),radial-gradient(circle at 72% 40%,#20e8ff 10%,#0000 11%),radial-gradient(circle at 48% 74%,#ffe020 11%,#0000 12%),#0a0a14"}),"persian-kilim-rug":te({name:"Kilim rug",category:"cozy",note:"Handwoven crimson, gold and indigo",main:10100514,second:4854808,thread:15785136,carpet:3805204,paint:6953502,metal:16767120,wood:14723192,palette:[9576479,1978210,14393404,15523e3,3037778],swatch:"conic-gradient(from 45deg at 50% 50%,#92201f 25%,#1e2f62 0 50%,#dba03c 0 75%,#1e2f62 0)"}),"emerald-tufted-velvet":te({name:"Tufted velvet",category:"cozy",note:"Deep buttons with brass studs",main:743998,second:403484,thread:15777888,carpet:401432,paint:670250,metal:16766088,wood:11040856,shades:{Emerald:{},"Midnight blue":{main:1452138,second:660016,carpet:527910,paint:1055818,swatch:"radial-gradient(circle,#f0c060 9%,#0000 10%),radial-gradient(circle,#3048a0,#0c1638)"},Plum:{main:5380688,second:2361892,carpet:1837084,paint:3805752,swatch:"radial-gradient(circle,#f0c060 9%,#0000 10%),radial-gradient(circle,#803a7c,#2a0c2a)"}},swatch:"radial-gradient(circle,#f0c060 9%,#0000 10%),radial-gradient(circle,#148a60,#063424)"}),"washed-denim":te({name:"Washed denim",category:"cozy",note:"Faded twill, orange stitching",main:2902650,second:8014372,thread:15243834,carpet:1845828,paint:2770032,metal:15251592,wood:14725256,shades:{Classic:{},Black:{main:2369068,second:1840144,carpet:1184536,paint:1842724,swatch:"repeating-linear-gradient(35deg,#2a2c34 0 3px,#4a4e58 3px 4px)"},Bleached:{main:8035524,second:11040842,carpet:5928086,paint:8824008,swatch:"repeating-linear-gradient(35deg,#86a8d0 0 3px,#c4d4e8 3px 4px)"}},swatch:"repeating-linear-gradient(35deg,#2c4a7a 0 3px,#6a8ab8 3px 4px)"}),"kintsugi-marble":te({name:"Kintsugi marble",category:"comedy",note:"Cracked stone mended with gold",main:1184534,second:6974580,thread:15906890,carpet:789518,paint:1052948,metal:16764016,wood:4867136,shades:{Obsidian:{},White:{main:15789544,second:9079956,carpet:6973540,paint:14999770,wood:15260876,swatch:"linear-gradient(115deg,#0000 44%,#f2b84a 45% 49%,#0000 50%),linear-gradient(40deg,#0000 60%,#f2b84a 61% 64%,#0000 65%),#eceae6"}},swatch:"linear-gradient(115deg,#0000 44%,#f2b84a 45% 49%,#0000 50%),linear-gradient(40deg,#0000 60%,#f2b84a 61% 64%,#0000 65%),#16171b"}),"iridescent-soap-bubble":te({name:"Soap bubble",category:"comedy",note:"Thin film that turns with every glance",main:1053728,second:1053728,thread:16777215,carpet:658452,paint:1053728,metal:15266047,wood:2107448,dial:13693183,glow:[16748768,8450303],power:.2,swatch:"conic-gradient(from 200deg at 40% 40%,#ff8ad0,#ffe07a,#7affc0,#7ab8ff,#c08aff,#ff8ad0)"}),"bubble-wrap":te({name:"Bubble wrap",category:"comedy",note:"Click the bubbles to pop them",main:12113124,second:6978184,thread:15792383,carpet:5924980,paint:11059408,metal:16777215,wood:13162724,shades:{Clear:{},Pink:{main:15770820,second:9067120,carpet:8015972,paint:14981304,swatch:"radial-gradient(circle at 40% 35%,#fff 10%,#f4b4d0 30%,#c87a9c 62%,#0000 63%),#e8a0c0"},Green:{main:10017952,second:4880984,carpet:4090442,paint:8964240,swatch:"radial-gradient(circle at 40% 35%,#fff 10%,#a8e8b0 30%,#5aa868 62%,#0000 63%),#88d094"}},swatch:"radial-gradient(circle at 40% 35%,#fff 10%,#c8e0ee 30%,#8aa8bc 62%,#0000 63%),#b0ccdc"}),"cardboard-duct-tape":te({name:"Cardboard",category:"comedy",note:"Duct tape and marker doodles",main:12886132,second:9729100,thread:4864032,carpet:8018484,paint:11041352,metal:11054256,wood:13146720,swatch:"linear-gradient(20deg,#0000 38%,#a8adb2 39% 62%,#0000 63%),repeating-linear-gradient(90deg,#b88850 0 4px,#a07440 4px 5px)"}),"swiss-cheese":te({name:"Swiss cheese",category:"comedy",note:"Holes included",main:16040508,second:12089368,thread:13142560,carpet:10119708,paint:15775790,metal:16773312,wood:16767104,shades:{Cheese:{},"Melted gold":{main:16760906,second:11036682,paint:14195240,metal:16767120,swatch:"radial-gradient(circle at 32% 36%,#7a4a08 14%,#0000 15%),radial-gradient(circle at 70% 64%,#7a4a08 18%,#0000 19%),linear-gradient(130deg,#ffe49a,#d8921c)"}},swatch:"radial-gradient(circle at 32% 36%,#b87818 14%,#0000 15%),radial-gradient(circle at 70% 64%,#b87818 18%,#0000 19%),#f4c23c"})},tr={lava:"living-lava"},ar=e=>Ot[e??""]?e:tr[e??""]??"leather",n0=new Map;function ga(e,i){let u=ar(e),f=u+"/"+i,b=n0.get(f);return b||n0.set(f,b={...Ot[u],...Ot[u].shades?.[i??""]}),b}var i0=`
float pix(){return max(.00004,length(fwidth(restPoint))*.55);}
float hash2(vec2 p){return hash(vec3(p,1.7));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float seatX(){return abs(restPoint.x)-.414;}
vec3 ramp(float t){
t=fract(t)*5.;
int i=int(t);
return mix(pal[i],pal[(i+1)%5],smoothstep(0.,1.,fract(t)));
}
vec3 pick5(float h){return pal[int(min(4.,floor(h*5.)))];}
float ink(float d,float px){return 1.-smoothstep(-px,px,d);}
float segment(vec2 p,vec2 a,vec2 b){vec2 q=p-a,r=b-a;return length(q-r*clamp(dot(q,r)/dot(r,r),0.,1.));}
float triangle(vec2 p,float r){
const float k=1.7320508;
p.x=abs(p.x)-r;p.y=p.y+r/k;
if(p.x+k*p.y>0.)p=vec2(p.x-k*p.y,-k*p.x-p.y)*.5;
p.x-=clamp(p.x,-2.*r,0.);
return -length(p)*sign(p.y);
}
void airy(inout Skin m,float k){m.glow+=m.base*k*(.35+.65*work.x);}
void woolly(inout Skin m,float k){
m.rough=.95;m.coat=0.;
m.sheen=k*(m.base*.42+.035);
airy(m,.10*k);
}
void satinWeave(inout Skin m,float k){
vec2 d;m.bump+=k*hide(4.,.04,d);
m.base*=.93+.14*d.x;
}
float knit(vec2 u,vec2 size,out vec2 slope,out vec2 id,out vec2 strand){
vec2 p=u/size;
float x=fract(p.x)-.5,s=x<0.?-1.:1.,best=-9.;
vec2 along=normalize(vec2(s*.46,1.)),across=vec2(along.y,-along.x);
slope=vec2(0.);id=floor(p);strand=vec2(0.);
for(int j=-1;j<=1;j++){
float row=floor(p.y)+float(j);
vec2 q=vec2(x-s*.235,p.y-row-.5);
float a=dot(q,along)/.80,b=dot(q,across)/.225;
float h=1.-a*a-b*b;
if(h>best){
best=h;
slope=(a/.80*along+b/.225*across)*.32;
id=vec2(floor(p.x),row);
strand=vec2(a,b);
}
}
return sqrt(max(0.,best));
}
float twist(vec2 strand,float turns){return .5+.5*sin(strand.x*turns+strand.y*4.);}
void yarnSkin(inout Skin m,vec3 tone,float h,vec2 slope,vec2 strand,float px,float size){
float close=1.-smoothstep(size*.10,size*.42,px);
float ply=mix(.5,twist(strand,26.),close);
m.base=tone*mix(.72,(.30+.78*h)*(.80+.32*ply),close);
m.bump+=close*lift(slope)*1.15;
m.bump+=close*.10*lift(vec2(cos(strand.x*26.+strand.y*4.),0.));
vec2 d;m.bump+=.30*hide(4.,.022,d);
woolly(m,1.25);
}
float flecks(){
vec3 b=P-vec3(0.,1.127,-.449);
float far=length(b);b/=far;
vec2 g=vec2(atan(b.x,b.z)*5.1+time*1.4,b.y*13.),q=fract(g)-.5;
float spot=smoothstep(.20,.06,length(q*vec2(1.,.8)))*step(.45,hash(vec3(floor(g),4.)));
return spot*(1.-smoothstep(.9,2.4,far))*max(0.,.2-dot(normalize(axis),b))*.8;
}
float confetti(vec2 u,float size,float seed,float px,out float tone){
vec2 g=u/size;
g.x+=.5*mod(floor(g.y),2.);
vec2 id=floor(g);
float h=hash(vec3(id,seed)),h2=hash(vec3(id.yx,seed+4.)),h3=hash(vec3(id,seed+9.));
vec2 p=(fract(g)-.5-.22*(vec2(h2,h3)-.5))*rot(h*6.283);
float w=.040,d=9.;
int kind=int(h2*7.);
if(kind==0)d=max(abs(p.y-.085*sin(p.x*19.))*.62,abs(p.x)-.30)-w;
else if(kind==1)d=abs(length(p)-.16)-w*.8;
else if(kind==2)d=abs(triangle(p,.20))-w*.75;
else if(kind==3){float z=abs(fract(p.x*4.6)-.5)*.22-.055;d=max(abs(p.y-z)*.72,abs(p.x)-.28)-w;}
else if(kind==4)d=min(max(abs(p.x)-w,abs(p.y)-.18),max(abs(p.y)-w,abs(p.x)-.18));
else if(kind==5)d=min(length(p-vec2(.13,.02)),min(length(p+vec2(.11,.09)),length(p+vec2(.02,-.15))))-.052;
else{
vec2 q=p*rot(.4);
float ring=abs(length(q*vec2(1.,2.9))-.27)*.5-w*.42;
d=min(length(q)-.135,max(ring,-(length(q)-.165)*step(0.,q.y)));
}
tone=h3;
return ink(d,px/size)*step(.14,h);
}
`,or="m.base=second;hidePebble(m,.8);",ne=e=>`
${e.all??""}
if(soft){
vec2 u=cloth();
float px=pix();
if(firm){${e.firm??or}}
else{${e.cloth}}
${e.seam===0?"":`sew(m,${(e.seam??1).toFixed(2)});`}
  }
  ${e.carpet?`if(zone==6.){vec2 u=cloth();float px=pix();${e.carpet}}`:""}
  ${e.paint?`if(zone==10.){vec2 u=cloth();float px=pix();${e.paint}}`:""}
  ${e.wood?`if(zone==7.){${e.wood}}`:""}
`;var rr=`
float rib=u.x/.0042,see=1.-smoothstep(.0005,.0014,px),wale=cos(6.28318*rib);
m.base*=1.-.26*see*(.5-.5*wale);
m.bump+=lift(vec2(-.55*see*sin(6.28318*rib),0.));
satinWeave(m,.35);
m.rough=.88;m.sheen=.16*m.base+.035;`,c0={deco:ne({cloth:`
vec2 q=u/.082;
float d=.5,start=floor((q.y-.5)/.35)+1.;
vec2 c=vec2(0.),id=vec2(0.);
for(int k=0;k<4;k++){
float row=start+float(k),off=.5*mod(row,2.);
c=q-vec2(floor(q.x-off+.5)+off,row*.35);
id=vec2(floor(q.x-off+.5),row);
d=length(c);
if(d<.5)break;
}
float e=px/.082,a=atan(c.x,c.y);
float arcs=max(max(line(d-.487,.012,e),line(d-.37,.007,e)),max(line(d-.25,.007,e),line(d-.12,.007,e)));
float ray=abs(fract(a*2.55+.5)-.5)/2.55*d;
float rays=line(ray,.006,e)*step(.12,d)*step(d,.37);
float gold=max(arcs,rays);
m.base=mix(pal[0],pal[1],smoothstep(.25,.37,d)*step(d,.49));
m.base*=.72+.5*d;
m.sheen=.5*m.base+.012;m.rough=.86;
satinWeave(m,.35);
m.bump+=lift(normalize(c+1e-4))*.35*smoothstep(.40,.5,d)*(1.-smoothstep(.002,.006,px));
m.base=mix(m.base,pal[2],gold);
m.metal=.92*gold;m.rough=mix(m.rough,.30,gold);m.sheen*=1.-gold;`}),diner:ne({cloth:`
float x=abs(seatX()),edge=x-.165;
bool seat=zone<2.;
float inner=seat?ink(edge,px):zone==18.?ink(x-.235,px):0.;
m.base=mix(pal[0],pal[1],inner);
if(zone==4.){
float v=u.y-.815;
vec2 g=floor(u/.021);
m.base=mix(m.base,mix(pal[1],pal[3],mod(g.x+g.y,2.)),ink(abs(v)-.021,px));
m.base=mix(m.base,pal[2],line(abs(v)-.0255,.0022,px));
}
if(seat)m.base=mix(m.base,pal[2],line(edge,.0042,px));
vec3 g=restPoint*620.,id=floor(g);
float star=step(.90,hash(id)),roll=pow(max(0.,sin(hash(id+3.)*6.28+dot(eye-P,vec3(9.,13.,7.)))),9.);
m.glow+=star*roll*.34*(m.base+.25)*(1.-smoothstep(.0006,.0022,px));
m.base*=1.+.10*star;
hidePebble(m,.42);
m.rough=.30;m.coat=.55;m.sheen=vec3(0.);`,firm:"m.base=zone==16.?pal[1]:pal[0];hidePebble(m,.5);m.rough=.32;m.coat=.45;",carpet:"vec2 g=floor(u/.085);m.base=mix(pal[1]*.9,pal[3],mod(g.x+g.y,2.));m.bump=vec3(0.);m.rough=.24;m.coat=.9;m.sheen=vec3(0.);"}),atomic:ne({cloth:`
vec2 g=u/.118;g.x+=.5*mod(floor(g.y),2.);
vec2 id=floor(g);
float h=hash(vec3(id,2.)),h2=hash(vec3(id,6.)),e=px/.118;
vec2 p=(fract(g)-.5-.12*(vec2(h2,h)-.5))*rot(h*6.283);
float a=atan(p.x,p.y),r=length(p),d=9.;
vec3 tone=pal[1+int(h2*3.99)];
if(h<.52){
vec2 q=vec2(abs(p.x),p.y),arm=vec2(.30,-.20),from=vec2(0.,.13);
float k=clamp(dot(q-from,arm)/dot(arm,arm),0.,1.);
d=length(q-from-arm*k)-mix(.098,.030,k);
}else{
float n=8.,s=(fract(a/6.28318*n+.5)-.5)*6.28318/n*r,major=mod(floor(a/6.28318*n+.5),2.);
float tip=mix(.24,.36,major);
d=max(abs(s)-.014*(1.-r/tip)-.004,r-tip);
d=min(d,length(vec2(s,r-tip))-.026);
d=min(d,r-.045);
}
m.base=pal[0];
float t1=line(abs(p.x*.8+p.y-.30)+max(0.,abs(p.x)-.12),.006,e);
m.base=mix(m.base,pal[4]*.4,t1*.7);
m.base=mix(m.base,tone,ink(d,e));
m.base=mix(m.base,pal[4]*.16,h<.52?line(d+.022,.006,e):0.);
vec2 n;m.bump+=.55*hide(3.,.075,n);m.base*=.78+.34*n.y;
m.rough=.9;m.sheen=.08*m.base+.012;`}),mod:ne({cloth:`
vec2 g=u/.108,id=floor(g),p=fract(g)-.5;
float e=px/.108,odd=mod(id.x+id.y,2.);
vec2 q=abs(p);
float round=length(p),square=pow(q.x*q.x*q.x*q.x+q.y*q.y*q.y*q.y,.25);
float d=mix(square,round,odd);
float k=odd>.5?0.:2.;
m.base=pal[int(mod(k,4.))];
m.base=mix(m.base,pal[int(mod(k+1.,4.))],ink(d-.43,e));
m.base=mix(m.base,pal[int(mod(k+2.,4.))],ink(d-.30,e));
m.base=mix(m.base,pal[int(mod(k+3.,4.))],ink(d-.17,e));
m.base=mix(m.base,pal[4],ink(d-.065,e));
hidePebble(m,.32);m.rough=.24;m.coat=.8;m.sheen=vec3(0.);`,firm:"m.base=pal[4];hidePebble(m,.4);m.rough=.28;m.coat=.6;"}),flower:ne({cloth:`
m.base=pal[0];
for(int i=0;i<2;i++){
float size=i==0?.066:.118;
vec2 g=u/size+float(i)*vec2(.37,.61);g.x+=.5*mod(floor(g.y),2.);
vec2 id=floor(g);
float h=hash(vec3(id,float(i)*5.+1.)),h2=hash(vec3(id,float(i)*5.+3.)),e=px/size;
if(h<.24)continue;
vec2 p=fract(g)-.5-.09*(vec2(h,h2)-.5);
float n=h2<.4?5.:h2<.75?7.:9.,a=atan(p.x,p.y)+h*6.28,r=length(p);
float s=(fract(a/6.28318*n+.5)-.5)*6.28318/n;
float petal=length(vec2(r*sin(s),r*cos(s)-.255)/vec2(n<6.?.150:n<8.?.108:.082,.165))-1.;
vec3 tone=i==0?pal[1]:pal[1+int(h2*2.99)];
m.base*=1.-.26*exp(-max(0.,petal)*7.);
m.base=mix(m.base,tone*(.80+.42*r/.4),ink(petal*.09,e));
float heart=r-.088;
m.base=mix(m.base,pal[4],ink(heart,e));
m.base*=1.-.4*line(heart,.010,e);
m.bump+=.45*lift(p/max(r,.05))*ink(petal*.09,.02)*(1.-smoothstep(.001,.004,px));
}
satinWeave(m,.5);m.rough=.88;m.sheen=.10*m.base+.02;`}),sunset:ne({cloth:`
bool back=zone==0.||zone==2.||zone==18.;
float y=restPoint.y-.70,w=.0305;
float d=zone==4.?u.y-.80-.030*sin(u.x*8.)+.080:zone==1.||y<0.?abs(seatX()):length(vec2(seatX(),y));
float from=zone==4.?0.:.135;
m.base=diffuse;
${rr}
float t=(d-from)/w,band=floor(t);
float inside=ink(max(from-d,d-from-5.*w),px);
float gap=smoothstep(.0008-px,.0008+px,(.5-abs(fract(t)-.5))*w);
float shade=dot(m.base,vec3(.33))/max(.01,dot(diffuse,vec3(.33)));
m.base=mix(m.base,pal[int(clamp(4.-band,0.,4.))]*shade,inside*gap);
if(back&&zone!=2.){
float sun=ink(length(vec2(seatX(),y))-.082,px)*step(0.,y+.004);
m.base=mix(m.base,mix(pal[3],pal[2],smoothstep(.09,0.,y))*shade,sun);
}`,firm:"m.base=second;hidePebble(m,1.);",paint:`
float x=abs(restPoint.x)-.36,t=x/.042+2.5;
float inside=ink(abs(x)-.105,px),gap=smoothstep(.0007-px,.0007+px,(.5-abs(fract(t)-.5))*.042);
m.base=mix(m.base,pal[int(clamp(floor(t),0.,4.))],inside*gap);m.rough=.3;`}),wallpaper:ne({cloth:`
vec2 g=u/vec2(.128,.110);g.y+=.5*mod(floor(g.x),2.);
vec2 p=fract(g)-.5;
float e=px/.115;
vec2 q=abs(p)*vec2(1.,.93);
float d=pow(pow(q.x,2.7)+pow(q.y,2.7),.37);
float ring=0.;
m.base=pal[0];
m.base=mix(m.base,pal[1],ink(d-.475,e));
m.base=mix(m.base,pal[2],ink(d-.385,e));
m.base=mix(m.base,pal[3],ink(d-.275,e));
m.base=mix(m.base,pal[1],ink(d-.175,e));
m.base=mix(m.base,pal[4],ink(d-.085,e));
float edge=min(min(abs(d-.475),abs(d-.385)),min(min(abs(d-.275),abs(d-.175)),abs(d-.085)));
m.base*=1.-.30*exp(-edge/.010);
float flock=ink(d-.475,e)*(1.-ink(d-.385,e))+ink(d-.275,e)*(1.-ink(d-.175,e));
vec2 n;m.bump+=(.35+.5*flock)*hide(4.,.045,n);m.base*=.84+.3*n.x;
m.bump+=lift(sign(p)*q/max(d,.05))*.45*exp(-edge/.012)*(1.-smoothstep(.0008,.003,px));
m.rough=.92;m.sheen=(.12+.38*flock)*m.base+.02;`}),disco:ne({cloth:`
vec2 g=u/vec2(.0088,.0074);g.x+=.5*mod(floor(g.y),2.);
vec2 id=floor(g),p=fract(g)-.5;
float h=hash(vec3(id,3.)),h2=hash(vec3(id,8.)),e=px/.008;
float close=1.-smoothstep(.12,.45,e),r=length(p*vec2(1.,.86));
float wave=.5+.5*sin(u.x*7.+3.*noise3(restPoint*4.)+u.y*11.);
float two=smoothstep(.44,.56,wave+.10*(h-.5));
m.base=mix(pal[0],pal[1],two);
float disc=ink(r-.49,max(e,.02));
m.base*=mix(.75,mix(.12,1.,disc)*(1.-.5*ink(length(p-vec2(0.,.34))-.055,e)),close);
vec2 tilt=vec2(h-.5,h2-.5);
m.bump+=lift(tilt*(1.5*close+.35)+close*vec2(0.,-.5)*p.y);
m.metal=.95;m.rough=mix(.34,.13,close);m.sheen=vec3(0.);
float flash=pow(max(0.,sin(6.283*h+dot(eye-P,vec3(7.,11.,5.))*(1.+h2)+time*.35)),34.);
m.glow+=flash*(m.base*1.3+.22)*(.4+.6*close);`,all:"if(soft||zone==6.)m.glow+=flecks()*(m.base*.8+.05);",seam:.4}),memphis:ne({cloth:`
m.base=zone==1.?pal[1]:zone==2.?pal[2]:pal[0];
float tone,a=confetti(u+.31,.044,3.,px,tone);
m.base=mix(m.base,vec3(.012),a*step(.45,tone));
float b=confetti(u,.128,1.,px,tone);
vec3 hue=tone<.34?pal[3]:tone<.62?pal[4]:tone<.82?vec3(.012):pal[2];
float c=confetti(u-vec2(.004,-.004),.128,1.,px,tone);
m.base=mix(m.base,vec3(.012),c*step(tone,.62));
m.base=mix(m.base,hue,b);
satinWeave(m,.35);m.rough=.7;m.sheen=.05*m.base+.01;`,firm:"m.base=pal[3];hidePebble(m,.5);",carpet:"vec2 g=fract(u/.045)-.5;m.base=mix(m.base,vec3(.012),ink((length(g)-.17)*.045,px));"}),miami:ne({cloth:`
bool back=zone==0.||zone==2.||zone==18.;
m.rough=.42;m.coat=.35;
if(back){
float y=clamp((restPoint.y-.50)/.56,0.,1.);
m.base=mix(pal[0],pal[1],smoothstep(.12,.55,y));
m.base=mix(m.base,pal[2],smoothstep(.55,1.,y));
vec2 p=vec2(seatX(),restPoint.y-.80);
float cut=(.5-abs(fract(p.y/.030)-.5))*.030-.0125*smoothstep(.10,-.15,p.y);
float sun=ink(length(p)-.150,px)*mix(1.,smoothstep(-px,px,cut),step(p.y,.06));
vec3 hot=mix(pal[4],pal[3],smoothstep(.13,-.13,p.y));
m.base=mix(m.base,hot,sun);m.glow+=hot*sun*.42*(1.-.4*smoothstep(0.,-.15,p.y));
hidePebble(m,.35);
}else{
m.base=pal[2]*.30;hidePebble(m,.35);
vec2 g=u/.052,e=(.5-abs(fract(g)-.5))*.052;
float near=min(e.x,e.y),run=.75+.25*sin(u.y*14.-time*1.2);
m.glow+=side()*run*(.75*line(near,.0010,px)+.16*exp(-near/.0045));
}`,firm:"m.base=pal[2]*.35;hidePebble(m,.7);m.glow+=side()*.5*line(work.y,.0010,px);",carpet:"vec2 e=(.5-abs(fract(u/.09)-.5))*.09;float near=min(e.x,e.y);m.base*=.4;m.glow+=side()*(.5*line(near,.0011,px)+.08*exp(-near/.008));"}),windbreaker:ne({cloth:`
float zig=abs(fract(u.x*3.6+.25)-.5)*.16;
float t=(u.y*1.15+u.x*.55+zig)/.125,band=floor(t),h=hash(vec3(band,4.,1.));
float edge=(.5-abs(fract(t)-.5))*.125;
m.base=pick5(fract(band*.4+.1));
m.base=mix(vec3(.80,.82,.85),m.base,smoothstep(.0022-px,.0022+px,edge));
m.base*=1.-.35*exp(-max(0.,edge-.0022)/.0022);
vec3 q=restPoint*vec3(30.,34.,30.);
float fold=abs(noise3(q+1.7*noise3(q*.5))-.5)+.5*abs(noise3(q*2.3+4.)-.5);
m.bump+=slopeOf(-.0085*fold);
m.base*=.80+.62*fold;
float grid=max(line((.5-abs(fract(u.x/.0042)-.5))*.0042,.00012,px),line((.5-abs(fract(u.y/.0042)-.5))*.0042,.00012,px));
m.base*=1.-.14*grid;
m.rough=.36;m.coat=.10;m.sheen=.12*m.base+.02;`}),y2k:ne({cloth:`
vec3 v=normalize(eye-P),n=normalize(axis);
float f=1.-abs(dot(n,v));
vec3 inside=P-v*.012;
float rib=.5+.5*cos(6.28318*inside.y/.0072),see=1.-smoothstep(.0008,.003,px);
float cloud=noise3(inside*22.);
m.base=diffuse*(.42+.30*rib*see+.20*cloud);
m.glow+=diffuse*(.10+.16*rib*see*(1.-f)+.20*f*f)+.05*f;
float speck=step(.965,hash(floor(inside*420.)))*(1.-smoothstep(.0007,.0025,px));
m.glow+=speck*(diffuse+.2)*.20;
m.rough=.16;m.coat=1.;m.sheen=vec3(0.);`,firm:"vec2 d;m.bump+=.14*hide(6.,.06,d);m.base=vec3(.62,.65,.69);m.metal=.85;m.rough=.33;",seam:.6})};var qt="m.rough=.94;m.coat=0.;m.base=mix(m.base,vec3(1.),.10);m.sheen=m.base*.34+.05;airy(m,.25);",l0={"pastel-cloud-ombre":ne({cloth:`
float drift=fbm(restPoint*1.7+vec3(0.,.012*time,0.));
m.base=ramp(restPoint.y*.72+restPoint.z*.16+abs(restPoint.x)*.20+.34*drift+.004*time);
vec2 d;m.bump+=.42*hide(4.,.06,d);
m.bump+=slopeOf(-.0045*noise3(restPoint*19.));
m.base*=.94+.10*d.x;${qt}`,firm:`m.base=ramp(restPoint.y*.72+restPoint.z*.16+abs(restPoint.x)*.20)*.92;hidePebble(m,.5);${qt}`,seam:.5}),"pastel-watercolor":ne({cloth:`
float t=time*.022;
vec3 q=restPoint*3.4;
vec3 w=q+1.3*vec3(noise3(q*1.1+t),noise3(q*1.1+9.-t),noise3(q*1.1+21.));
float a=noise3(w*1.05),b=noise3(w*1.35+31.),c=noise3(w*.9+57.);
vec3 paper=vec3(.90,.87,.82);
m.base=paper;
for(int i=0;i<3;i++){
float f=i==0?a:i==1?b:c;
float wash=smoothstep(.44,.56,f),rim=exp(-pow((f-.465)/.014,2.));
vec3 dye=mix(pal[i],pal[(i+2)%5],.5+.5*sin(time*.11+float(i)*2.1));
m.base=mix(m.base,dye,wash*(.74+.22*noise3(q*7.+float(i)*5.))+.34*rim);
}
vec2 d;m.bump+=.36*hide(3.,.11,d);
float grain=noise3(restPoint*260.);
m.base=mix(m.base,paper,.16*smoothstep(.62,.9,grain+.3*(d.x-.5)));
${qt}`,seam:.6}),"pastel-macaron":ne({cloth:`
vec2 d;m.bump+=.5*hide(4.,.032,d);
float sugar=step(.955,hash(floor(restPoint*900.)))*(1.-smoothstep(.0004,.0014,px));
m.base=diffuse*(zone==2.?1.10:1.)*(.90+.16*d.x);
float foot=1.-smoothstep(.0030,.0062,work.y+.0011*(noise3(restPoint*520.)-.5));
m.base=mix(m.base,thread*(.78+.40*noise3(restPoint*430.)),foot);
m.bump+=foot*slopeOf(-.0010*noise3(restPoint*430.));
${qt}m.base+=sugar*.10;m.glow+=sugar*.05;`,firm:`m.base=second;hidePebble(m,.5);${qt}`,seam:0}),"pastel-aurora-silk":ne({cloth:`
m.base=pal[0];
float t=time*.05;
for(int i=0;i<4;i++){
float k=float(i);
float wave=.075*sin(restPoint.x*4.3+t*(1.+.3*k)+k*1.9)+.060*sin(restPoint.z*5.1-t*1.3+k*2.7)+.05*(noise3(restPoint*2.6+vec3(t,k*7.,0.))-.5);
float y=fract(restPoint.y*1.45+k*.25+wave+.02*t)-.5;
m.base=mix(m.base,pal[1+i],.80*exp(-y*y/.0150));
}
float thread1=noise3(vec3(u.x*620.,u.y*22.,1.));
m.base*=.95+.09*thread1*(1.-smoothstep(.0006,.0022,px));
vec2 d;m.bump+=.18*hide(4.,.05,d);
${qt}m.rough=.84;m.sheen*=1.5;`,firm:`m.base=pal[0]*.92;hidePebble(m,.5);${qt}`,seam:.5})},f0={"yarn-self-knitting":ne({cloth:`
vec2 size=vec2(.0235,.0170),slope,id,strand;
vec2 q=u+vec2(0.,-.0022*time);
float h=knit(q,size,slope,id,strand);
float front=id.x*.32+id.y*.85-time*.95;
float work1=pow(.5+.5*sin(front*.21),14.);
float t=(id.y*.013+.035*sin(id.x*.21+id.y*.05));
vec3 tone=ramp(t);
yarnSkin(m,tone,h,slope*(1.+1.1*work1),strand,px,.017);
m.base*=1.+.22*work1;m.sheen*=1.+.9*work1;m.glow+=m.base*(.04+.07*work1);`,seam:.35}),"yarn-cable-knit":ne({cloth:`
vec2 size=vec2(.0112,.0084),slope,id,strand;
float wide=.092,x=(fract(u.x/wide)-.5)*wide,v=u.y*46.;
float best=-1.,cx=0.,lean=0.;
if(abs(x)<.031){
for(int k=0;k<3;k++){
float a=v*.5+2.0944*float(k);
float c=.0165*sin(a),z=.30*sin(2.*a),r=(x-c)/.0118;
float b=1.-r*r;
if(b>0.&&sqrt(b)+z>best){best=sqrt(b)+z;cx=r;lean=.0165*cos(a)*23.;}
}
}
m.base=diffuse;
if(best>-1.){
vec2 q=vec2(cx*.0118,u.y);
float h=knit(q,size,slope,id,strand);
yarnSkin(m,diffuse,h,slope*.75,strand,px,.0084);
m.base*=.62+.40*clamp(best,0.,1.2);
m.bump+=lift(vec2(cx,-lean*cx*.6))*1.25*(1.-smoothstep(.004,.012,px));
}else{
vec2 g=u/vec2(.0098,.0082);g.x+=.5*mod(floor(g.y),2.);
vec2 p=fract(g)-.5;
float h=1.-smoothstep(.05,.52,length(p));
yarnSkin(m,diffuse*.80,h,p*.9,p*2.,px,.0084);
m.base*=.72+.28*smoothstep(.031,.036,abs(x));
}
m.glow+=m.base*.03;`,seam:.3}),"yarn-granny-square":ne({cloth:`
vec2 g=u/.112,id=floor(g),p=fract(g)-.5;
float e=px/.112,h1=hash(vec3(id,2.));
float r=max(abs(p.x),abs(p.y)),a=length(p);
float d=mix(a,r,smoothstep(.10,.24,r));
float ring=min(4.,floor(d/.098)),f=fract(d/.098);
float along=abs(p.x)>abs(p.y)?p.y:p.x;
float n=ring<.5?0.:ring*2.+1.,c=fract(along/(2.*max(ring+.5,1.)*.098)*n+.5);
float gap=ring<.5||ring>3.5?0.:1.-smoothstep(.06,.15,abs(c-.5)*-1.+.5);
float post=.5+.5*cos(6.28318*c*3.);
vec3 tone=ring>3.5?thread:pal[int(mod(h1*5.+ring*(1.+floor(h1*3.)),5.))];
tone*=1.+.10*sin(time*.42+h1*30.+ring);
float round=sqrt(max(0.,1.-pow(2.*f-1.,2.)));
vec2 s=vec2(2.*f-1.)*(abs(p.x)>abs(p.y)?vec2(sign(p.x),0.):vec2(0.,sign(p.y)));
yarnSkin(m,tone,(.55+.45*round)*(.72+.28*post),s*.55,vec2(along*30.,f),px,.012);
m.base*=1.-.80*gap*(1.-smoothstep(.002,.006,px));
float joint=ink(.5-r-.012,e);
m.base=mix(m.base,thread*(.62+.30*sin(along*260.)),joint);
m.glow+=m.base*.035;`,seam:.3}),"yarn-rainbow-loom":ne({cloth:`
vec2 g=u/.0062,id=floor(g),p=fract(g)-.5;
float over=mod(id.x+id.y,2.);
vec2 q=over>.5?p:p.yx;
float yarnNo=over>.5?id.x:id.y+500.,run=over>.5?u.y:u.x;
float h=hash(vec3(yarnNo,1.,1.));
float head=fract(run*.55-time*.035*(.6+.8*h)+h*7.);
float dyed=step(.42,hash(vec3(yarnNo,5.,2.)))*smoothstep(.0,.05,head)*smoothstep(.62,.40,head);
vec3 tone=mix(diffuse,ramp(h*3.+head*.35),dyed);
float round=sqrt(max(0.,1.-3.6*q.x*q.x))*(1.-.75*q.y*q.y);
vec2 s=over>.5?vec2(q.x*2.2,q.y*.7):vec2(q.y*.7,q.x*2.2);
yarnSkin(m,tone,round,s*.55,vec2(run*160.,q.x),px,.0062);
m.glow+=m.base*(.03+.05*dyed);`,seam:.5}),"felt-embroidered-stars":ne({cloth:`
vec2 n1;m.bump+=.75*hide(4.,.034,n1);
float fibre=noise3(vec3(u*rot(.6)*vec2(900.,120.),1.))+noise3(vec3(u*rot(-.8)*vec2(900.,120.),4.));
m.base=(zone==2.?pal[1]:zone==4.?pal[2]:diffuse)*(.76+.16*fibre+.12*n1.x);
float size=.088,e=px/size,best=9.,stitch=0.;
vec2 g=u/size,id=floor(g),f=fract(g);
vec2 here=.5+.32*(vec2(hash2(id),hash2(id+31.))-.5)*2.*.5;
float thread2=9.;
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
vec2 c=id+vec2(x,y);
vec2 at=vec2(x,y)+.5+.32*(vec2(hash2(c),hash2(c+31.))-.5);
vec2 q=f-at;
float w=hash2(c+7.),len=.09+.11*w,a=atan(q.x,q.y)+w*1.5,r=length(q);
float points=w<.5?5.:4.,s=abs(fract(a/6.28318*points)-.5)*2.;
float star=r-len*mix(.36,1.,pow(s,1.7));
if(star<best){best=star;stitch=sin(a*34.+r*30.);thread2=w;}
}
vec2 a0=.5+.32*(vec2(hash2(id),hash2(id+31.))-.5);
float joinD=9.,dash=0.;
for(int i=0;i<3;i++){
vec2 o=i==0?vec2(1.,0.):i==1?vec2(0.,1.):vec2(-1.,0.);
vec2 lo=i==2?id+o:id;
if(hash2(lo+(i==1?53.:17.))<.50)continue;
vec2 c=id+o,b=o+.5+.32*(vec2(hash2(c),hash2(c+31.))-.5);
float d=segment(f,a0,b);
if(d<joinD){joinD=d;dash=dot(f-a0,normalize(b-a0));}
}
float sewn=line(joinD,.010,e)*step(.36,fract(dash*11.));
float star=ink(best,e),twinkle=.5+.5*sin(time*(.5+thread2)+thread2*40.);
m.base*=1.-.30*exp(-max(0.,best)/.030);
vec3 gold=mix(thread,vec3(.95,.93,.88),step(.55,thread2));
m.base=mix(m.base,gold*(.70+.30*stitch),max(star,.8*sewn));
m.bump+=.5*lift(vec2(stitch,-stitch)*.4)*star*(1.-smoothstep(.0006,.002,px));
woolly(m,1.2);
m.glow+=m.base*.03+gold*star*(.05+.30*twinkle*twinkle);`,seam:.8})};var m0={"living-lava":`
if(soft||zone==10.){
vec2 d,e,g;
vec3 s=hide(1.,.33,d),fine=hide(1.,.125,e),grit=hide(4.,.05,g);
float flow=fbm(restPoint*4.2+vec3(.02*time,-.05*time,.015*time));
float beat=.5+.5*sin(time*.55+7.*noise3(restPoint*2.6));
float heat=smoothstep(.32,.74,flow)*(.62+.38*beat)*(1.+.5*audio);
if(firm||zone==10.)heat*=.55;
float wide=mix(.42,.80,heat);
float open=1.-smoothstep(.08,wide,d.y),vein=(1.-smoothstep(.05,.40,e.y))*smoothstep(.45,.9,heat);
float melt=.62+.75*noise3(restPoint*24.+vec3(0.,-.55*time,.35*time));
float hot=max(open*(.18+.82*heat)*melt,.6*vein);
m.bump+=(1.5+.5*heat)*s+.75*fine+.55*grit;
float glassy=smoothstep(.45,.7,noise3(restPoint*7.));
m.base=diffuse*(.45+1.1*d.x*e.x)*(.7+.6*g.x);
m.base*=1.-.8*open;
vec3 fire=mix(vec3(.62,.020,.002),vec3(1.5,.30,.025),smoothstep(.12,.55,hot));
fire=mix(fire,vec3(2.1,1.15,.30),smoothstep(.55,1.,hot));
m.glow+=fire*smoothstep(.02,.62,hot)*1.15+vec3(.34,.040,.005)*heat*(1.-d.y)*.8;
m.rough=mix(.78,.26,glassy);m.coat=.6*glassy;m.sheen=vec3(0.);
m.glow+=vec3(1.3,.24,.02)*exp(-work.y/.0011)*heat*.55;
}`,"liquid-mercury":`
if(soft){
vec3 q=restPoint*8.5;float t=time*.42,h=.006;
vec3 k=vec3(0.,t,.6*t);
float a=noise3(q+k)+.42*noise3(q*2.3-k);
vec3 grad=vec3(noise3(q+k+vec3(.15,0.,0.))+.42*noise3(q*2.3-k+vec3(.345,0.,0.)),
noise3(q+k+vec3(0.,.15,0.))+.42*noise3(q*2.3-k+vec3(0.,.345,0.)),
noise3(q+k+vec3(0.,0.,.15))+.42*noise3(q*2.3-k+vec3(0.,0.,.345)))-a;
m.bump-=grad*(1.65+1.2*audio);
m.base=diffuse;m.metal=1.;m.rough=.045;m.sheen=vec3(0.);
m.base*=1.-.55*exp(-work.y/.0022);
m.glow+=diffuse*.018;
}`,"bioluminescent-coral":ne({cloth:`
vec3 q=restPoint*7.5;
vec3 w=q+.9*vec3(noise3(q*.8),noise3(q*.8+7.),noise3(q*.8+19.));
float a=abs(2.*noise3(w)-1.),b=abs(2.*noise3(w*2.2+5.)-1.),c=abs(2.*noise3(w*4.6+11.)-1.);
float thick=1.-smoothstep(.0,.11,a),mid=1.-smoothstep(.0,.13,b),thin=1.-smoothstep(.0,.15,c);
float reachOut=length(restPoint-vec3(0.,.6,.3));
float pulse=pow(.5+.5*sin(reachOut*13.-time*1.15),3.);
float breath=.55+.45*sin(time*.5);
vec3 hue=mix(pal[0],pal[1],smoothstep(.36,.64,noise3(q*.42+vec3(0.,.03*time,0.))));
float veins=thick+.55*mid*(.4+.6*thick+.35*breath)+.26*thin*breath;
float power1=(.22+.95*pulse+1.3*audio*pulse)*(.7+.3*breath);
m.base=diffuse*(.5+.8*noise3(q*2.));
m.glow+=hue*veins*power1+hue*.050*smoothstep(.45,0.,a)*(.6+pulse);
vec2 g=u/.021,id=floor(g),p=fract(g)-.5-.4*(vec2(hash2(id),hash2(id+5.))-.5);
float polyp=step(.66,hash2(id+9.))*exp(-dot(p,p)*(130.-85.*pulse))*(1.-smoothstep(.003,.009,px));
m.glow+=mix(hue,vec3(1.),.4)*polyp*(.25+1.2*pulse+audio);
vec2 d;m.bump+=.5*hide(4.,.055,d)+.35*hide(0.,.09,d);
m.rough=.30;m.coat=.55;m.sheen=vec3(0.);`,seam:.25}),"audio-eq-velvet":ne({cloth:`
vec2 d;m.bump+=.30*hide(4.,.05,d);
float crush=fbm(restPoint*vec3(14.,19.,14.));
m.base=diffuse*(.45+.9*crush);m.rough=.93;m.sheen=(diffuse*2.2+.02)*(.4+1.2*crush);
float col=floor(u.x/.021),x=(fract(u.x/.021)-.5)*.021;
float v=zone==4.?(u.y-.56)/.34:facing()==1?fract(u.y/.46+.1):(u.y-.52)/.50;
float band=hash2(vec2(col,3.));
float bass=noise3(vec3(col*.31,time*1.7,2.)),tick=noise3(vec3(col*.9,time*4.2,7.));
float level=.12+.20*bass+audio*(.08+1.05*pow(mix(bass,tick,.6),1.4));
float row=fract(v*34.),on=step(v,level)*step(0.,v),cap=line(floor(v*34.)-floor(level*34.)-1.,.5,.01)*step(0.,v);
float bar=ink(abs(x)-.0066,px)*ink(abs(row-.5)*.0147-.0044,px);
vec3 tone=mix(pal[0],mix(pal[1],pal[2],smoothstep(.45,.9,v)),smoothstep(.12,.5,v));
float strands=.72+.28*sin(x*5200.)*(1.-smoothstep(.0002,.0008,px));
m.base=mix(m.base,tone*.10,bar*.35);
m.glow+=tone*bar*strands*(on*(.42+.55*audio)+.70*cap+.018);`,seam:.8}),"alien-goo":ne({cloth:`
vec3 v=normalize(eye-P),n=normalize(axis);
float f=1.-abs(dot(n,v));
float breathe=.5+.5*sin(time*.6+3.*noise3(restPoint*2.));
vec3 q=restPoint*vec3(4.6,2.6,4.6)+vec3(0.,.05*time,0.);
float body=noise3(q+1.5*noise3(q*1.3));
vec3 deep=mix(pal[0],pal[1],smoothstep(.36,.62,body+.06*sin(time*.2)));
m.base=deep*.30;
m.glow+=deep*(.12+.16*body+.10*breathe+.30*pow(f,2.5));
for(int i=0;i<3;i++){
if(eco&&i==2)break;
float depth=.006+.012*float(i),size=.030+.016*float(i);
vec3 inside=restPoint-v*depth;
vec2 c=facing()==1?inside.xz:facing()==2?inside.zy:inside.xy;
vec2 g=c/size;g.y-=time*(.16-.035*float(i));
vec2 id=floor(g),p=fract(g)-.5;
float h=hash(vec3(id,float(i)*3.)),h2=hash(vec3(id,float(i)*3.+1.));
p-=vec2(.22*(h2-.5)+.05*sin(time*.9+h*40.),.2*(h-.5));
float r=(.08+.22*h*h)*step(.58,h2),l=length(p);
float rimB=exp(-pow((l-r)/.026,2.))*step(.01,r),fill=step(l,r);
float glint=exp(-dot(p-vec2(-.35,.35)*r,p-vec2(-.35,.35)*r)/max(1e-4,r*r*.05))*step(.01,r);
float fade=1.-.26*float(i);
m.glow+=(mix(deep,vec3(.8,1.,.7),.4)*rimB*.26+glint*.75)*fade;
m.glow*=1.-.22*fill*fade;
}
float swell=noise3(restPoint*10.+vec3(0.,-.10*time,0.));
m.bump+=slopeOf(-.0085*swell-.0020*noise3(restPoint*31.));
m.rough=.10;m.coat=1.;m.sheen=vec3(0.);`,firm:"m.base=second;hidePebble(m,.5);m.rough=.22;m.coat=.8;",seam:.2}),"crt-scanline":ne({cloth:`
float t=floor(time*12.)/12.;
float when=step(.86,hash2(vec2(floor(time*.7),4.))),at=hash2(vec2(floor(time*.7),9.))*1.2;
float slip=when*exp(-pow((u.y-at)/.030,2.))*.022*(hash2(vec2(floor(time*14.),2.))-.3);
vec2 q=u+vec2(slip,0.);
float scan=.5+.5*cos(6.28318*q.y/.0044),see=1.-smoothstep(.0006,.0020,px);
vec2 g=q/vec2(.0125,.0220);
vec2 id=floor(g),cell=fract(g);
vec2 bit=floor(cell*vec2(6.,8.));
float rowLen=6.+20.*hash2(vec2(id.y,1.)),pos=mod(id.x+400.,30.);
float typed=step(pos,mod(time*5.+hash2(vec2(id.y,8.))*60.,60.));
float glyph=step(.52,hash(vec3(id*7.+bit,3.)))*step(bit.x,4.)*step(1.,bit.y)*step(bit.y,6.)*step(pos,rowLen)*typed;
float roll=.90+.10*smoothstep(.0,.25,abs(fract(u.y*.8-time*.07)-.5));
float snow=hash(vec3(floor(q/.0022),t))*.16;
vec3 on=pal[0];
float fringe=step(.52,hash(vec3(floor((q.x+.0011)/.0125)*7.+bit.x,id.y,3.)))*0.;
float lumin=(.035+.95*glyph+.7*snow)*mix(.80,.35+.75*scan,see)*roll;
float triad=fract(u.x/.0030);
vec3 mask=mix(vec3(1.),vec3(step(triad,.34),step(.33,triad)*step(triad,.67),step(.66,triad))*2.4+.25,.38*(1.-smoothstep(.0003,.0010,px)));
m.base=vec3(.006,.008,.007);
m.glow+=on*lumin*mask*(.62+.5*audio);
m.glow+=on*when*.10*exp(-pow((u.y-at)/.012,2.));
m.rough=.14;m.coat=1.;m.sheen=vec3(0.);`,firm:"m.base=second;hidePebble(m,.7);m.rough=.55;",seam:.3})};var p0={"hairy-fur":ne({cloth:`
float pitch=.0021;
pitch*=exp2(max(0.,ceil(log2(px/.0011))));
vec2 clump=vec2(noise3(restPoint*58.),noise3(restPoint*58.+17.))-.5;
vec2 q=u+clump*.016*lay;
vec2 g=q/pitch,id=floor(g);
float h=hash2(id),len=.42+.58*h;
vec2 p=fract(g)-.5-.36*(vec2(h,hash2(id+7.))-.5);
if(lay>0.&&(lay>len||length(p)>.52*(1.-.82*lay/len)))discard;
float tuft=fbm(restPoint*13.);
m.base=mix(second,diffuse,smoothstep(.0,.75,lay+.15*tuft))*(.62+.62*h)*(.70+.6*tuft);
m.base*=.20+.95*lay;
m.bump+=lift(clump*1.3+vec2(0.,-.35));
m.rough=.86;m.sheen=(diffuse*.55+.03)*lay*(.6+.6*h);
airy(m,.26*lay);`,firm:"m.base=second;hidePebble(m,.7);",seam:0}),"arcade-90s-carpet":ne({cloth:`
vec2 d;m.bump+=.55*hide(5.,.040,d);
m.base=vec3(.010,.009,.016)*(.6+.8*d.x);
m.rough=.95;m.sheen=vec3(.012,.010,.022);
float pile=.62+.55*d.x,tone;
float a=confetti(u,.112,2.,px,tone);
vec3 c=pick5(tone);
m.base=mix(m.base,c*.55,a);m.glow+=c*a*pile*(.40+.05*sin(time*.6+tone*30.));
float b=confetti(u*rot(.5)+.7,.046,8.,px,tone);
c=pick5(fract(tone+.37));
m.base=mix(m.base,c*.4,b*(1.-a)*.8);m.glow+=c*b*(1.-a)*pile*.26;
vec2 g=u/.017,id=floor(g),p=fract(g)-.5-.5*(vec2(hash2(id),hash2(id+3.))-.5);
float dot1=ink(length(p)-.10,px/.017)*step(.72,hash2(id+8.))*(1.-a);
m.glow+=pick5(hash2(id+5.))*dot1*pile*.34;`,carpet:"float tone;float a=confetti(u,.14,2.,px,tone);vec3 c=pick5(tone);m.base*=.3;m.glow+=c*a*.32;"}),"persian-kilim-rug":ne({cloth:`
vec2 knot=vec2(.0034,.0030),k=floor(u/knot),q=(k+.5)*knot;
float see=1.-smoothstep(.0009,.0030,px);
q=mix(u,q,see);
float wide=zone==4.?.30:.40,x=mod(q.x+wide*.5,wide)-wide*.5,y=q.y;
vec3 c=pal[0];
vec2 g=vec2(abs(fract(q.x/.130+.5)-.5)*.130,abs(fract(q.y/.170)-.5)*.170);
float dia=g.x*1.25+g.y;
float ring=floor((.105-dia)/.0135);
if(dia<.105)c=ring<1.?pal[2]:ring<2.?pal[1]:ring<3.?pal[3]:ring<4.?pal[0]:ring<5.?pal[2]:pal[4];
float hook=step(abs(dia-.112),.0055)*step(.5,fract(g.x/.0160));
c=mix(c,pal[2],hook);
vec2 s=abs(g-vec2(.065,.085));
float star=min(max(s.x*2.6,s.y),max(s.x,s.y*2.6));
c=star<.0135?pal[3]:star<.0195?pal[1]:c;
float b=abs(mod(y+.13,.34)-.17);
if(b<.030){
float zig=abs(fract(q.x/.036)-.5)*.036;
c=b<.0245?(zig+b*.55<.0135?pal[2]:pal[1]):pal[3];
if(b<.006)c=pal[0];
}
float worn=fbm(restPoint*6.);
m.base=c*(.70+.42*worn)*(.86+.24*hash2(k));
vec2 p=fract(u/knot)-.5;
m.base*=mix(1.,.62+.45*sqrt(max(0.,1.-3.2*p.y*p.y)),see);
m.bump+=lift(vec2(.25*p.x,1.35*p.y))*see*.8;
vec2 d;m.bump+=.35*hide(4.,.03,d);
woolly(m,.7);
float tuft=abs(fract(work.z/.0068)-.5),hang=.010+.004*hash2(vec2(floor(work.z/.0068),2.));
float fringe=step(work.y,hang)*step(tuft,.33)*smoothstep(1.9,1.3,length(slopeOf(work.z)));
m.base=mix(m.base,thread*(.55+.8*(.5-tuft)),fringe);`,seam:0}),"emerald-tufted-velvet":ne({cloth:`
vec2 d;m.bump+=.30*hide(4.,.05,d);
float crush=fbm(restPoint*vec3(13.,18.,13.)+1.8*fbm(restPoint*8.));
m.bump+=.55*slopeOf(.008*crush);
m.base*=.40+1.05*smoothstep(.25,.75,crush);
m.rough=.92;m.sheen=(diffuse*2.3+.02)*(.45+1.15*crush);
diamonds(m,.104,2.);`,firm:"m.base=second*1.3;hidePebble(m,.7);"}),"washed-denim":ne({cloth:`
float see=1.-smoothstep(.0005,.0018,px);
float slub=noise3(vec3(u.x*70.,u.y*7.,1.))*.5+noise3(vec3(u.x*7.,u.y*70.,4.))*.5;
float twill=.5+.5*cos(6.28318*(u.x+u.y*.72)/.00230);
float wash=fbm(restPoint*vec3(5.,6.5,5.));
float pucker=.5+.5*sin(work.z*330.+3.*noise3(restPoint*40.));
float faded=clamp(.62*smoothstep(.30,.86,wash)+.55*tex.x+.42*exp(-work.y/.011)*pucker,0.,1.);
vec3 blue=mix(diffuse,mix(diffuse,vec3(.62,.70,.80),.62),faded);
m.base=mix(blue,vec3(.72,.76,.80),see*(1.-twill)*.42)*(.72+.52*slub);
m.bump+=see*.42*lift(vec2(1.,.72)*sin(6.28318*(u.x+u.y*.72)/.00230));
m.bump-=slopeOf(.0010*pucker*exp(-work.y/.012));
m.rough=.94;m.sheen=.05*m.base+.012;`,firm:"m.base=second;hidePebble(m,.9);"})},d0={"kintsugi-marble":ne({cloth:`
vec3 q=restPoint*3.3;
vec3 w=q+1.6*vec3(fbm(q),fbm(q+7.),fbm(q+15.));
float v=abs(2.*noise3(w*1.3)-1.),v2=abs(2.*noise3(w*3.1+4.)-1.);
float smoke=fbm(w*.8);
m.base=mix(diffuse,second,.55*smoothstep(.35,.75,smoke));
m.base=mix(m.base,second,.62*(1.-smoothstep(.0,.10,v))+.24*(1.-smoothstep(.0,.08,v2)));
vec2 d;vec3 s=hide(1.,.62,d);
float seam1=smoothstep(.33,.50,noise3(restPoint*3.1+40.));
float crack=(1.-smoothstep(.10,.26,d.y))*seam1;
float shimmer=.55+.45*sin(dot(restPoint,vec3(31.,23.,27.))-time*.9);
m.base=mix(m.base,thread,crack);m.metal=crack;
m.rough=mix(.12,.24,crack);m.coat=1.-crack;m.sheen=vec3(0.);
m.bump+=(-.9*s+slopeOf(-.0016*noise3(restPoint*90.)))*crack;
m.glow+=thread*crack*shimmer*.16;`,seam:.15}),"iridescent-soap-bubble":`
if(soft||zone==10.||zone==7.){
vec3 v=normalize(eye-P),n=normalize(axis);
float c=abs(dot(n,v));
vec3 q=restPoint*5.5+vec3(0.,.09*time,0.);
float swirl=noise3(q+1.7*noise3(q*1.2+.12*time))+.4*noise3(q*3.1-.1*time);
float thick=260.+520.*swirl+260.*(1.05-restPoint.y);
float path=2.*1.33*thick*sqrt(1.-(1.-c*c)/1.77);
vec3 film=.5-.5*cos(6.28318*path/vec3(650.,540.,445.));
float f=.10+.90*pow(1.-c,2.4);
vec3 r=reflect(-v,n);
m.base=vec3(.012,.014,.022)+.05*film;
m.glow+=film*(f*.85+.055)*(.55+1.5*space(r,.12));
m.glow+=pow(max(0.,dot(r,normalize(vec3(-.42,.86,.28)))),90.)*1.1;
m.glow+=.07*pow(max(0.,dot(-r,normalize(vec3(-.42,.86,.28)))),30.);
m.rough=.05;m.coat=.8;m.sheen=vec3(0.);
m.bump+=slopeOf(-.0030*swirl);
if(soft)m.glow+=film*.45*exp(-work.y/.0016);
}`,"bubble-wrap":ne({cloth:`
const float size=.0225;
vec2 k=u/size,r=vec2(1.,1.7320508),h=.5*r;
vec2 a=mod(k,r)-h,b=mod(k-h,r)-h,c=dot(a,a)<dot(b,b)?a:b,id=k-c;
float l=length(c),e=px/size,dome=ink(l-.43,e),h1=hash2(floor(id*4.+.5));
vec3 centre=restPoint-lift(c*size);
float flat1=step(.955,h1);
for(int i=0;i<16;i++)if(pops[i].w>0.&&distance(centre,pops[i].xyz)<size*.62)flat1=1.;
float up=dome*(1.-flat1);
vec2 s=c/.43;
float z=sqrt(max(.04,1.-dot(s,s)));
m.bump+=lift(s/z)*up*.9*(1.-smoothstep(.004,.012,px));
vec3 crease=slopeOf(-.0022*noise3(centre*900.+vec3(c*7.,0.)));
m.bump+=crease*dome*flat1*1.6;
vec2 d;m.bump+=.10*hide(0.,.12,d);
m.base=diffuse*(.40+.14*up);
m.base*=1.-.34*exp(-pow((l-.44)/.040,2.));
float glint=exp(-dot(s-vec2(-.34,.40),s-vec2(-.34,.40))*17.)+.35*exp(-dot(s-vec2(.36,-.46),s-vec2(.36,-.46))*12.);
m.glow+=up*(glint*.62+diffuse*.05*(1.-z))*(1.-smoothstep(.003,.009,px));
m.glow+=diffuse*(.10+.07*up);
m.rough=mix(.30,.10,up);m.coat=1.;m.sheen=vec3(0.);`,seam:.2}),"cardboard-duct-tape":ne({cloth:`
float see=1.-smoothstep(.0008,.0030,px);
bool cut=facing()==2&&zone!=4.;
float pulp=noise3(vec3(u*vec2(60.,340.),1.)),spots=step(.90,noise3(vec3(u*210.,6.)));
float flute=cos(6.28318*u.x/.0078);
m.base=diffuse*(.80+.22*pulp+.10*fbm(restPoint*6.));
m.base*=1.-.35*spots;
m.base*=1.-.10*see*(.5-.5*flute);
m.bump+=lift(vec2(-.24*see*sin(6.28318*u.x/.0078),0.));
if(cut){
float w=(fract(u.y/.0120)-.5)*.0120,wave=.0036*sin(u.x*800.);
float sheet=max(line(w-wave,.0007,px),line(abs(w)-.0052,.0008,px));
m.base=mix(diffuse*.16,diffuse*1.1,mix(.5,sheet,see));
}
vec2 g=u/.155,id=floor(g),p=(fract(g)-.5)*.155;
float h=hash2(id+3.),n=1.;
p=p*rot((hash2(id+8.)-.5)*.9)+.0022*vec2(noise3(vec3(u*60.,2.))-.5,noise3(vec3(u*60.,8.))-.5);
float doodle=9.;
if(h<.20){doodle=min(abs(length(p)-.034),min(length(p-vec2(.012,.010))-.0022,length(p+vec2(.012,-.010))-.0022));
doodle=min(doodle,max(abs(length(p)-.019),p.y+.004));}
else if(h<.36){float a1=atan(p.x,p.y),s1=abs(fract(a1/6.28318*5.)-.5)*2.;doodle=abs(length(p)-mix(.014,.037,pow(s1,1.3)));}
else if(h<.50){doodle=min(segment(p,vec2(-.036,0.),vec2(.030,0.)),min(segment(p,vec2(.032,0.),vec2(.014,.014)),segment(p,vec2(.032,0.),vec2(.014,-.014))));}
else if(h<.62){vec2 o=vec2(abs(p.x),p.y);doodle=abs(length(vec2(o.x-.0125,o.y-.006))-.0155);doodle=o.y<.0?segment(o,vec2(.0262,-.001),vec2(0.,-.030)):max(doodle,-(o.x-.0005)*0.);}
m.base=mix(m.base,vec3(.020,.020,.028),.88*ink(doodle-.0013,px));
vec2 g2=u/vec2(.23,.19)+vec2(.3,.1),id2=floor(g2);
float h2=hash2(id2+21.);
if(h2>.40){
vec2 t=(fract(g2)-.5)*vec2(.23,.19)*rot((hash2(id2+2.)-.5)*2.2);
float torn=.0028*(noise3(vec3(t.y*420.,h2*9.,0.))-.5);
float d2=max(abs(t.x)-.076-torn,abs(t.y)-.0235);
float tape=ink(d2,px);
m.base*=1.-.45*exp(-max(0.,d2)/.0026);
float weave=(.5+.5*cos(t.x*3600.))*(.5+.5*cos(t.y*3600.));
float wrinkle=abs(noise3(vec3(t*vec2(130.,38.),h2*30.))-.5);
m.base=mix(m.base,vec3(.46,.48,.50)*(.84+.22*weave*see+.5*wrinkle),tape);
m.metal=.62*tape;m.rough=mix(.93,.36,tape);
m.bump=mix(m.bump,slopeOf(-.0040*wrinkle),tape);
}else m.rough=.93;
m.sheen=.012*vec3(1.)*(1.-m.metal);`,firm:`m.base=diffuse*(.72+.25*noise3(restPoint*vec3(60.,300.,60.)));m.rough=.95;m.sheen=vec3(.01);
float t=fract(restPoint.x*5.3+.2);
if(t>.62){float w=abs(noise3(restPoint*vec3(40.,130.,130.))-.5);m.base=vec3(.44,.46,.48)*(.85+.5*w);m.metal=.6;m.rough=.38;m.bump=slopeOf(-.003*w);}`,seam:0}),"swiss-cheese":ne({cloth:`
float px2=px;vec3 warm=diffuse;
float hole=-9.;vec2 at=vec2(0.);
for(int i=0;i<2;i++){
float size=i==0?.092:.043;
vec2 g=u/size+float(i)*.37,id=floor(g),f=fract(g);
for(int y=0;y<=1;y++)for(int x=0;x<=1;x++){
vec2 o=vec2(x,y)-step(f,vec2(.5)),c=id+o;
float h=hash2(c+float(i)*11.);
if(h<.38)continue;
vec2 p=(f-o-.5-.42*(vec2(hash2(c+3.),hash2(c+6.))-.5))*vec2(1.,1.+.25*(h-.6));
float r=.16+.25*(h-.38);
float d=(r-length(p))*size;
if(d>hole){hole=d;at=p/r;}
}
}
float inHole=ink(-hole,px2),depth=sqrt(max(0.,1.-min(1.,dot(at,at))));
float mottled=fbm(restPoint*11.);
m.base=diffuse*(.86+.24*mottled);
float pits=step(.93,noise3(restPoint*260.))*(1.-smoothstep(.0005,.002,px));
m.base*=1.-.18*pits;
float shade=.34+.66*smoothstep(-.9,.9,-at.y*.9+at.x*.25);
m.base=mix(m.base,second*(.40+.55*shade)*(1.-.32*depth),inHole);
m.bump-=lift(at)*inHole*1.15*(1.-smoothstep(.004,.014,px));
m.bump+=slopeOf(-.0028*mottled);
float lipped=exp(-pow((hole+.0012)/.0016,2.));
m.base=mix(m.base,diffuse*1.16+.02,.55*lipped);
bool metal1=second.b<.005&&diffuse.r>.85;
m.glow+=diffuse*diffuse*(.075+.09*inHole*depth);
m.rough=metal1?.20:.44;m.metal=metal1?1.:0.;m.coat=metal1?0.:.30;m.sheen=metal1?vec3(0.):.06*diffuse;`,seam:0})};var sr=`
precision highp sampler2DArray;
varying vec3 restPoint,restAxis,P,axis,work;
varying vec2 tex;
varying float lay;
uniform vec3 pal[5];
uniform vec4 pops[16];
uniform float audio;
uniform mat4 part;
uniform sampler2DArray hides;
uniform sampler2D teak;
uniform vec2 repeatUV;
uniform bool textured,eco;
uniform float zone,time,power,acid,alpha;
uniform vec3 eye,diffuse,thread,second,glowA,glowB;
uniform vec3 skyLight,groundLight,sun,cabinLight,worldSun,solarColor;
uniform vec3 screenLight,screenRight,lowerLeft,lowerRight;
uniform float cinemaDim,halo;
const vec3 cabinRight=vec3(1.,0.,0.);
${s0}
struct Skin{vec3 base,bump,glow,sheen;float rough,metal,coat,flake;};

vec3 encode(vec3 x){
vec3 over=max(x-.62,0.);
x=min(x,vec3(.62))+.38*(1.-exp(-over/.38));
return mix(x*12.92,1.055*pow(max(x,vec3(0.)),vec3(.4166667))-.055,step(.0031308,x));
}
float hash(vec3 p){
p=fract(p*vec3(.1031,.103,.0973));
p+=dot(p,p.yzx+33.33);
return fract((p.x+p.y)*p.z);
}
float noise3(vec3 p){
vec3 i=floor(p),f=fract(p);
f=f*f*(3.-2.*f);
vec2 e=vec2(0.,1.);
return mix(mix(mix(hash(i),hash(i+e.yxx),f.x),mix(hash(i+e.xyx),hash(i+e.yyx),f.x),f.y),
mix(mix(hash(i+e.xxy),hash(i+e.yxy),f.x),mix(hash(i+e.xyy),hash(i+1.),f.x),f.y),f.z);
}
float fbm(vec3 p){
float v=0.,a=.53;
for(int i=0;i<4;i++){
if(eco && i==2)break;
v+=a*noise3(p);p=p.yzx*2.03+13.4;a*=.5;
}
return v;
}
vec3 hide(float layer,float tile,out vec2 data){
vec3 w=restAxis*restAxis;w*=w;
if(layer==1.){w*=w;w*=w;w+=1e-6;}w/=max(1e-4,w.x+w.y+w.z);
vec3 p=restPoint/tile;
vec4 a=texture(hides,vec3(p.zy,layer)),b=texture(hides,vec3(p.xz,layer)),c=texture(hides,vec3(p.xy,layer));
data=w.x*a.ba+w.y*b.ba+w.z*c.ba;
data=data.xy;
return w.x*vec3(0.,a.g-.5,a.r-.5)+w.y*vec3(b.r-.5,0.,b.g-.5)+w.z*vec3(c.rg-.5,0.);
}
int facing(){
vec3 a=abs(normalize(restAxis));
if(zone==1.)return a.y>.42?1:a.x>a.z?2:0;
if(zone==4.)return a.x>.45?2:a.y>a.z?1:0;
if(zone==6.||zone==10.)return a.y>a.x&&a.y>a.z?1:a.x>a.z?2:0;
return a.z>.42||a.z>max(a.x,a.y)?0:a.x>a.y?2:1;
}
vec2 cloth(){
int f=facing();
return f==1?restPoint.xz:f==2?restPoint.zy:restPoint.xy;
}
vec3 lift(vec2 s){
int f=facing();
return f==1?vec3(s.x,0.,s.y):f==2?vec3(0.,s.y,s.x):vec3(s,0.);
}
vec3 slopeOf(float f){
vec3 dx=dFdx(restPoint),dy=dFdy(restPoint),n=normalize(restAxis);
vec3 r1=cross(dy,n),r2=cross(n,dx);
float d=dot(dx,r1);
return (dFdx(f)*r1+dFdy(f)*r2)/(abs(d)<1e-12?1e-12:d);
}
float line(float d,float w,float px){return (1.-smoothstep(w-px,w+px,abs(d)))*min(1.,2.*w/px);}
vec3 rainbow(float t){return .5+.5*cos(6.28318*(t+vec3(0.,.33,.67)));}
vec3 side(){return mix(glowA,glowB,smoothstep(-.05,.05,P.x));}

#ifdef SKY
uniform samplerCube space_;
uniform vec3 roadTone,roadEdge;
uniform mat3 turnSky;
${o0}
${r0}
vec3 streaks(vec3 r,float rough){return passing(P,r,rough);}
#endif
vec3 space(vec3 r,float rough){
float k=1./(1.+11.*rough*rough+3.*rough);
vec3 c=mix(vec3(.018,.040,.082),vec3(.022,.028,.058),smoothstep(-.35,.6,r.y));
float down=smoothstep(.05+.4*rough,-.10-.4*rough,r.y);
#ifdef SKY
vec3 far=textureLod(space_,turnSky*r,rough*7.).rgb;
c+=far*far*(1.-down)*1.5*step(.001,lampSet.y)+streaks(r,rough);
float day=lampSet.z;
c+=down*(roadTone*(.55+1.6*exp(r.y*mix(5.,1.5,rough)))+
#else
c+=down*(vec3(.010,.040,.080)*(.35+1.5*exp(r.y*mix(5.,1.5,rough)))+
#endif
vec3(.05,.10,.15)*k*exp(-abs(r.x/min(-.12,r.y))*5.));
float edge=r.y+.222*abs(r.x)+.02;
#ifdef SKY
c+=(roadEdge*.75+vec3(.06,.10,.14))*k*exp(-abs(edge)*130.*k*k)*smoothstep(.02,.34,abs(r.x)+.3*rough);
#else
c+=vec3(.36,.64,.95)*.95*k*exp(-abs(edge)*130.*k*k)*smoothstep(.02,.34,abs(r.x)+.3*rough);
#endif
#ifdef SKY
c+=vec3(1.,.56,.27)*mix(.10,.55,smoothstep(-.7,.25,r.z))*(.30+.70*day)*sqrt(k)*exp(-abs(r.y-.11)*13.*sqrt(k));
float box=dot(r,keyDir);
#else
c+=vec3(1.,.56,.27)*mix(.16,.95,smoothstep(-.7,.25,r.z))*sqrt(k)*exp(-abs(r.y-.11)*13.*sqrt(k));
float box=dot(r,normalize(vec3(-.42,.86,.28)));
#endif
float wide=.05+.42*rough;
c+=vec3(.60,.74,1.)*mix(1.25,.42,rough)*smoothstep(.80-wide,.80+wide,box);
float ahead=dot(r,normalize(vec3(.62,.36,-.70)));
#ifndef SKY
c+=vec3(1.,.72,.46)*mix(.8,.22,rough)*smoothstep(.90-wide,.90+wide,ahead);
#endif
#ifndef SKY
if(rough<.22){
vec3 s=r*46.,i=floor(s);
float h=hash(i);
vec3 d=fract(s)-.5;
c+=.8*step(.965,h)*exp(-dot(d,d)*70.)*step(.0,r.y);
}
#endif
return c;
}
float lobe(float nh,float rough){
float a=max(.02,rough*rough);a*=a;
float d=nh*nh*(a-1.)+1.;
return a/(3.14159*d*d);
}
vec3 tube(vec3 N,vec3 a,vec3 b,vec3 tone){
vec3 ab=b-a;
float t=clamp(dot(P-a,ab)/dot(ab,ab),0.,1.);
vec3 l=a+t*ab-P;
float d=length(l);
return tone*max(0.,.24+.76*dot(N,l/max(d,1e-3)))*.042/(d*d+.03)*(1.-smoothstep(.55,1.05,d));
}
vec3 tubes(vec3 N){
float s=sign(P.x);
vec3 tone=side(),v=vec3(0.);
v+=tube(N,vec3(-.72,.70,-.66),vec3(0.,.70,-.69),glowA);
v+=tube(N,vec3(0.,.70,-.69),vec3(.72,.70,-.67),glowB);
v+=tube(N,vec3(.765*s,.75,-.6),vec3(.765*s,.75,.42),tone);
v+=tube(N,vec3(.765*s,.75,.44),vec3(.735*s,.75,1.),tone);
v+=.8*tube(N,vec3(.63*s,.35,.47),vec3(.13*s,.35,.47),tone);
return v;
}
`,h0={...c0,...l0,...f0,...m0,...p0,...d0,leather:`
  if(soft){hidePebble(m,1.);sew(m,1.);}
  `,quilt:`
  if(soft){
    hidePebble(m,.75);
    bool padded=zone<2.||zone==4.||zone==18.;
    if(padded)diamonds(m,.066,1.);
    sew(m,padded?.55:1.);
  }
  `,croc:`
if(soft){
vec2 d;
vec3 s=hide(1.,zone==2.||zone==0.?.19:.15,d);
m.bump+=1.55*s;
float tone=noise3(restPoint*19.);
float skin=smoothstep(.0,.55,d.y);
m.base*=mix(.34,1.,skin)*mix(.42,1.12,d.x*d.x)*(.78+.40*tone);
m.rough=mix(.60,.24,skin);
m.coat=.55*d.y;
m.sheen=vec3(0.);
sew(m,1.);
}
`,army:`
if(soft||zone==6.||zone==10.||zone==7.){
vec3 q=restPoint*vec3(8.6,10.4,8.6);
vec3 w=q+1.25*vec3(noise3(q*1.35),noise3(q*1.35+17.),noise3(q*1.35+31.));
float a=noise3(w)*.8+.2*noise3(w*3.1),b=noise3(w*1.12+41.)*.8+.2*noise3(w*3.4+3.),c=noise3(w*1.5+83.)*.78+.22*noise3(w*4.+7.);
vec3 camo=vec3(.36,.345,.185);
camo=mix(camo,vec3(.170,.098,.046),smoothstep(-1.,1.,(a-.57)/max(.004,fwidth(a))));
camo=mix(camo,vec3(.085,.130,.050),smoothstep(-1.,1.,(b-.53)/max(.004,fwidth(b))));
camo=mix(camo,vec3(.016,.018,.013),smoothstep(-1.,1.,(c-.645)/max(.004,fwidth(c))));
if(zone==10.){m.base=camo*1.15;m.rough=.62;m.coat=0.;m.flake=0.;}
else if(zone==7.){m.base=vec3(.082,.090,.048)*(.9+.2*noise3(restPoint*60.));m.rough=.55;m.coat=.05;}
else if(zone==6.)m.base*=.75+.5*noise3(restPoint*8.);
else{
vec2 d;
m.bump+=.62*hide(3.,.052,d);
m.base=(zone==5.||zone==16.?vec3(.060,.068,.038):camo)*(.66+.48*d.y);
m.rough=.86;m.sheen=vec3(.020,.022,.014);
if(zone==18.){
float v=restPoint.y/.052,row=abs(fract(v)-.5)*.052;
float px=fwidth(restPoint.y);
float strap=1.-smoothstep(.0118-px,.0132+px,row);
float weave=.5+.5*sin(restPoint.y*4200.)*(1.-smoothstep(.0002,.0009,px));
float tack=line((abs(fract(restPoint.x/.038)-.5)-.0)*.038,.0012,fwidth(restPoint.x))*strap;
m.base=mix(m.base,vec3(.185,.165,.088)*(.78+.3*weave),strap);
m.base=mix(m.base,vec3(.022,.024,.014),tack);
m.base*=1.-.6*exp(-pow((row-.0142)/.0021,2.));
m.bump+=vec3(0.,1.,0.)*.9*sign(fract(v)-.5)*exp(-pow((row-.0125)/.0012,2.));
}
sew(m,1.);
}
}
`,safari:`
if(soft||zone==10.){
hidePebble(m,zone==10.?0.:.55);
vec2 u=cloth();
float bendy=2.6*fbm(vec3(u*6.5,restPoint.z*3.))+.5*noise3(vec3(u*34.,1.));
float run=zone==4.||zone==18.?u.x:u.x*1.05;
float s=sin(run*78.+bendy*3.4+sin(u.y*17.)*.6);
float width=mix(-.10,1.12,smoothstep(.22,.74,noise3(vec3(u*vec2(12.,7.)+4.,2.))));
float edge=max(.05,fwidth(s)*1.2);
float ink=smoothstep(width-edge,width+edge,s+.09*(noise3(vec3(u*280.,3.))-.5));
float belly=smoothstep(.30,.72,noise3(vec3(u*5.,8.)));
vec3 coat=mix(diffuse*vec3(.92,.74,.62),diffuse*vec3(1.05,1.45,2.9),.85*belly);
if(zone==5.||zone==16.||zone==3.){ink*=0.;coat=second*1.35;}
if(zone==10.)coat=diffuse;
float hair=noise3(vec3(u*vec2(900.,130.),2.));
m.base=mix(coat*(.86+.26*hair),vec3(.018,.011,.007),ink);
m.rough=zone==10.?.3:.68;
m.sheen=zone==10.?vec3(0.):mix(vec3(.20,.12,.05),vec3(.03),ink);
if(soft)sew(m,1.);
}
`,seventies:`
if(soft||zone==10.){
vec2 u=cloth();
float px=pix()*1.8;
bool seat=zone<=2.||zone==18.;
float x=seat?abs(restPoint.x)-.414:zone==10.?abs(restPoint.x)-.36:(zone==4.?u.y-.80:9.);
if(zone==3.||zone==5.||zone==16.)x=9.;
float w=zone==4.?.0125:zone==10.?.042:.026;
float t=x/w+2.5,band=floor(t);
vec3 hue=pal[int(clamp(band,0.,4.))];
float inside=smoothstep(-px,px,2.5*w-abs(x));
float gap=smoothstep(.0007-px,.0007+px,(.5-abs(fract(t)-.5))*w);
if(zone==3.||zone==5.||zone==16.)m.base=second*1.1;
m.base=mix(m.base,hue,inside*gap);
if(zone!=10.){
float rib=u.x/.0042,see=1.-smoothstep(.0009,.0026,px);
if(zone<3.||zone==4.||zone==18.){
float c=cos(6.28318*rib);
m.base*=1.-.26*see*(.5-.5*c);
m.bump+=lift(vec2(-.55*see*sin(6.28318*rib),0.));
vec2 d;m.bump+=.35*hide(4.,.03,d);
m.rough=.88;m.sheen=.16*m.base+.035;
}else hidePebble(m,1.);
sew(m,1.);
}else{m.rough=.3;}
}
`,lowrider:`
if(soft){
vec2 d;
m.bump+=.35*hide(4.,.05,d);
float crush=fbm(restPoint*vec3(15.,21.,15.)+2.2*fbm(restPoint*9.));
m.bump+=.8*slopeOf(.010*crush);
m.base*=.35+1.2*smoothstep(.25,.75,crush);
m.rough=.92;
m.sheen=(diffuse*2.1+.02)*(.35+1.3*crush);
if(zone<2.||zone==4.||zone==18.)diamonds(m,.094,2.);
if(zone==3.||zone==5.||zone==16.){m.base=second*1.2;m.rough=.42;m.sheen=vec3(0.);hidePebble(m,.7);}
sew(m,1.);
}
if(zone==10.){m.flake=1.;m.base=diffuse*(.75+.5*noise3(restPoint*2.4));m.coat=1.;m.rough=.32;}
`,psychedelic:`
if(soft||zone==10.||zone==6.||zone==7.){
float t=time*.11;
vec3 q=restPoint*3.1;
vec3 w=q+1.5*vec3(noise3(q*1.2+t),noise3(q*1.2+9.-t),noise3(q*1.2+23.+.7*t));
w+=.75*vec3(noise3(w*1.9-t),noise3(w*1.9+5.),noise3(w*1.9+t+11.));
float f=noise3(w*1.15)+.45*noise3(w*2.4+7.);
vec3 ink=rainbow(1.45*f+.06*time);
ink=pow(ink,vec3(1.55))*vec3(1.,.86,1.05);
float c=f*11.,aa=max(.02,fwidth(c));
float ring=1.-smoothstep(.055,.055+aa,abs(fract(c)-.5)-.0);
float dark=mod(floor(c+.5),4.)<1.?1.:0.;
ink=mix(ink,ink*.10+vec3(.018,.0,.040),.92*dark*(1.-smoothstep(.36,.36+aa,abs(fract(c+.5)-.5))));
ink=mix(ink,vec3(1.,.93,.78),.55*ring*(1.-min(1.,aa)));
if(zone==5.||zone==16.||zone==3.)ink=mix(ink,second*.6,.38);
if(zone==6.)ink*=.32;
m.base=ink*.92;
m.glow+=ink*ink*(zone==10.?.05:.13);
m.glow+=flecks()*(.10+.5*ink);
m.rough=zone==10.?.25:.36;m.coat=zone==10.?1.:.35;
if(zone==7.){m.coat=1.;m.rough=.2;}
if(soft){hidePebble(m,.55);sew(m,1.);}
}
`,galaxy:`
if(soft||zone==10.||zone==7.){
vec3 q=restPoint*vec3(2.3,2.9,2.3)+vec3(0.,0.,.012*time);
float a=fbm(q+1.6*fbm(q*1.4)),b=fbm(q*1.7+4.1+1.4*a);
float arm=smoothstep(.40,.78,a);
vec3 cloud=mix(vec3(.045,.10,.46),vec3(.62,.10,.52),smoothstep(.36,.66,b));
cloud=mix(cloud,vec3(1.,.52,.26),smoothstep(.62,.86,b*a*1.7));
float lane=smoothstep(.42,.56,fbm(q*3.3+9.));
vec3 sky=vec3(.006,.007,.022)+cloud*arm*arm*(.30+.85*lane);
vec2 u=(abs(restAxis.y)>.7?restPoint.xz:abs(restAxis.x)>.7?restPoint.zy:restPoint.xy);
float px=max(.00006,length(fwidth(u))*.7);
float stars=0.;
for(int i=0;i<2;i++){
float cell=i==0?.0135:.031;
vec2 g=u/cell,id=floor(g);
float h=hash(vec3(id,float(i)*7.+3.)),h2=hash(vec3(id.yx,19.+float(i)));
vec2 o=(fract(g)-.2-.6*vec2(h,h2))*cell;
float size=(i==0?.00030:.00070)*(.35+1.1*h2*h2*h2);
float r=max(size,px*.62);
float twinkle=.62+.38*sin(time*(1.+2.5*h2)+h*60.);
stars+=step(i==0?.52:.70,h)*exp(-dot(o,o)/(r*r))*min(1.,size*size/(r*r)*1.6)*twinkle*(i==0?1.5:3.4);
}
vec3 tint=mix(vec3(.62,.76,1.),vec3(1.,.84,.62),hash(vec3(floor(u/.031),5.)));
m.base=vec3(.012,.012,.030)+.35*sky;
m.glow+=sky*.62+tint*stars;
if(zone==5.||zone==16.||zone==3.)m.glow*=.62;
m.rough=zone==10.?.2:.34;m.coat=zone==10.||zone==7.?1.:.4;
if(soft){hidePebble(m,.6);sew(m,.7);}
}
`,tech:`
if(soft||zone==7.){
vec2 u=cloth(),d;
float px=max(.00005,length(fwidth(u)));
bool pad=zone<2.;
if(pad||zone==18.){
vec2 k=u/.029,r=vec2(1.,1.7320508),h=.5*r;
vec2 a=mod(k,r)-h,b=mod(k-h,r)-h;
vec2 c=dot(a,a)<dot(b,b)?a:b,id=k-c,q=abs(c);
float edge=(.5-max(q.x,dot(q,.5*r)))*.029;
vec2 out2=q.x>dot(q,.5*r)?vec2(sign(c.x),0.):.5*r*sign(c);
float bevel=1.-smoothstep(.0008,.0044,edge);
m.bump+=lift(out2*bevel*.85);
vec2 n;m.bump+=.32*hide(4.,.04,n);
m.base=vec3(.021,.024,.028)*(1.-.72*(1.-smoothstep(.0,.0016,edge)));
m.rough=.62;m.sheen=vec3(.012,.016,.020);
float lane=hash(vec3(floor(id*vec2(2.,1.16)+.5),2.));
float beat=fract(time*.21+lane*5.+id.y*.045);
float live=step(.80,lane)*(.10+.90*exp(-beat*4.2));
m.glow+=side()*live*(line(edge-.0004,.00032,px)*1.5+.13*exp(-edge/.0022));
}else{
vec3 s=hide(2.,.034,d);
bool weave=zone==7.||zone==2.||zone==4.;
if(weave){
m.bump+=.55*s;
m.base=vec3(.010,.011,.013)+.030*d.y*d.x;
m.rough=.40;m.coat=1.;
vec3 v=normalize(eye-P);
m.base*=.45+1.7*mix(abs(v.x),abs(v.y),step(.5,d.y));
}else{
m.base=vec3(.028,.031,.035);
hidePebble(m,.7);
}
}
if(soft)sew(m,1.);
if(soft)m.glow+=side()*.55*line(work.y,.0010,px)*float(zone==2.||zone==3.);
}
`,neon:`
if(soft||zone==7.||zone==6.||zone==10.){
vec2 d;
float px=max(.00005,length(fwidth(restPoint))*.55);
vec3 tone=side();
if(soft){
m.bump+=.34*hide(0.,.075,d);
m.base=vec3(.0065,.0080,.0105);m.rough=.30;m.coat=.85;m.sheen=vec3(0.);
float run=.70+.30*sin(work.z*9.-time*1.7);
float comet=pow(fract(work.z*1.1-time*.16),14.);
float core=line(work.y,.00115,px),haze=.42*exp(-work.y/.0034)+.10*exp(-work.y/.013);
float cut=1.-smoothstep(.030,.043,work.y);
m.glow+=tone*(core*(1.05*run+1.3*comet)+haze*(run+comet)*cut);
m.glow+=(.30+tone*.5)*line(work.y,.0005,px)*(.75+.9*comet);
}else if(zone==6.){
vec2 g=(abs(restAxis.y)>.6?restPoint.xz:abs(restAxis.x)>.6?restPoint.zy:restPoint.xy)/.09;
vec2 e=(.5-abs(fract(g)-.5))*.09;
float near=min(e.x,e.y);
m.base=vec3(.004,.005,.007);m.rough=.25;m.coat=1.;m.bump=vec3(0.);
m.glow+=tone*(.62*line(near,.0011,px)+.07*exp(-near/.007));
}else if(zone==7.){m.base=vec3(.004,.005,.007);m.rough=.16;m.coat=1.;}
else{
float x=abs(restPoint.x);
float rib=min(abs(x-.30),abs(x-.62));
m.base=vec3(.004,.005,.008);m.rough=.18;m.coat=1.;
float on=step(.7,restAxis.y)*step(restPoint.z,-.8);
m.glow+=tone*on*(line(rib,.0022,px)*(.7+.9*pow(fract(restPoint.z*.55+time*.33),9.))+.06*exp(-rib/.014));
}
}
`,hologram:`
if(soft||zone==10.||zone==7.||zone==6.){
vec3 v=normalize(eye-P),n=normalize(axis);
float facing=abs(dot(n,v));
float shift=1.35*facing+1.1*dot(restPoint,vec3(.8,1.3,.6))+.35*fbm(restPoint*2.6+.03*time)+.012*time;
vec3 film=rainbow(shift);
vec3 pearl=mix(vec3(.80,.84,.94),film*1.10+.08,.58);
m.base=pearl*(zone==6.?.32:.66);
m.glow+=film*film*(.035+.12*pow(1.-facing,2.));
vec2 u=cloth();
float px=max(.00005,length(fwidth(u)));
vec2 g=u/.0095,id=floor(g+vec2(0.,.0));
float flip=step(fract(g.x)+fract(g.y),1.);
float h=hash(vec3(id,flip)),glint=pow(max(0.,sin(6.28318*(h+1.6*facing+.05*time))),18.);
if(soft&&zone!=5.&&zone!=16.&&zone!=3.)m.glow+=film*glint*.50*(1.-smoothstep(.002,.008,px));
m.rough=.24;m.coat=.9;m.metal=.15;m.sheen=vec3(0.);
if(soft){hidePebble(m,.35);sew(m,.8);}
}
`},nr=`
void hidePebble(inout Skin m,float k){
vec2 d,e;
vec3 s=hide(0.,.072,d);
m.bump+=k*.62*s;
float pull=exp(-work.y/.016);
vec3 q=restPoint*vec3(46.,58.,46.);
if(!eco){
float fold=noise3(q+2.*noise3(q*.4));
m.bump-=k*slopeOf(.0011*fold*(.35+1.2*pull));
}
float dye=fbm(restPoint*8.);
m.base*=(1.-.34*k*(1.-d.y))*(.90+.20*dye);
m.rough=mix(m.rough+.10,m.rough-.05,d.x);
float worn=textured?0.:tex.x*smoothstep(.30,.75,dye+.25*d.x);
m.base=mix(m.base,m.base*1.22+.012,.6*k*worn);
m.rough-=.09*worn;
}
void sew(inout Skin m,float k){
float px=max(.00004,length(fwidth(restPoint))*.55);
float d=work.y;
vec3 flow=slopeOf(work.z),grad=slopeOf(d);
if(d>.03)return;
m.base*=1.-.55*k*exp(-d/.0016);
const float gap=.0050,pitch=.0062;
float across=d-gap,run=(fract(work.z/pitch)-.5)*pitch;
float len=length(vec2(max(0.,abs(run)-.0018),across));
float r=.00072;
float show=1.-smoothstep(r-px,r+px,len);
float merged=line(across,r,px)*.72;
show=mix(show,merged,smoothstep(.0006,.0018,px));
show*=1.-smoothstep(1.25,1.9,length(flow));
float close=1.-smoothstep(.0004,.0011,px);
m.bump+=k*close*show*grad*(across/r)*.85;
m.bump-=k*close*grad*sign(across)*.55*exp(-pow((abs(across)-.0013)/.0006,2.))*(1.-show);
float hole=1.-smoothstep(.0002,.0009,length(vec2(abs(run)-.0029,across)));
m.base*=1.-.7*k*close*hole*(1.-show);
m.bump+=k*close*.16*flow*step(length(flow),1.6)*sin(6.28318*work.z/pitch)*exp(-abs(across)/.004);
float twist=.8+.2*sin((run+across*1.6)*7500.)*close;
m.base=mix(m.base,thread*twist,k*show);
m.rough=mix(m.rough,.62,k*show);
m.coat*=1.-k*show;
}
void diamonds(inout Skin m,float size,float style){
vec2 u=cloth();
if(zone<2.)u.x-=.414*sign(u.x);
float px=max(.00004,length(fwidth(u)));
vec2 g=vec2(u.x*1.25+u.y,u.x*1.25-u.y)/size;
vec2 f=fract(g)-.5,e=(.5-abs(f))*size*.62;
float d=min(e.x,e.y);
vec2 s=-sign(f)*exp(-e/(style>1.5?.0105:.0062));
vec2 slope=vec2(1.25*(s.x+s.y),s.x-s.y)*(style>1.5?.52:.85);
float keep=smoothstep(.0,.016,work.y);
m.bump-=lift(slope)*keep*(1.-smoothstep(.006,.02,px));
m.base*=1.-keep*(style>1.5?.46:.62)*exp(-d/(style>1.5?.0028:.0040));
m.sheen*=1.-keep*.6*exp(-d/.004);
if(style<1.5){
float a=e.x<e.y?g.y:g.x,run=(fract(a*size*.62/.0062)-.5)*.0062;
float r=.00070,len=length(vec2(max(0.,abs(run)-.0018),d));
float show=mix(1.-smoothstep(r-px,r+px,len),.7*line(d,r,px),smoothstep(.0006,.0018,px))*keep;
m.base=mix(m.base,thread,show);
}else{
vec2 c=.5-abs(f);
float r=length(c)*size*.62;
float button=1.-smoothstep(.0052-px,.0060+px,r);
m.base=mix(m.base,thread*.55,button*keep);
m.metal=mix(m.metal,.9,button*keep);
m.rough=mix(m.rough,.28,button*keep);
m.bump+=lift(vec2(1.25*(f.x>0.?-1.:1.)+0.,0.))*0.;
m.base*=1.-.55*keep*exp(-pow((r-.0068)/.0016,2.));
}
}`,ir=e=>`
void main(){
bool soft=zone<=5.||zone==16.||zone==18.;
bool firm=zone==3.||zone==5.||zone==16.;
Skin m;
m.base=diffuse;m.bump=vec3(0.);m.glow=vec3(0.);m.sheen=vec3(0.);
m.rough=.52;m.metal=0.;m.coat=0.;m.flake=0.;
float ao=work.x;
if(textured)m.base*=texture2D(teak,tex*repeatUV).rgb;
if(soft)m.sheen=.045*diffuse+.010;
if(zone==6.){
vec2 d;m.bump=.95*hide(5.,.075,d);
m.base*=(.35+.95*d.x)*(.8+.4*d.y);m.rough=.95;m.sheen=.10*diffuse+.004;
}else if(zone==7.){m.rough=.34;m.coat=.8;m.base*=1.5+.3*noise3(restPoint*vec3(6.,90.,20.));}
else if(zone==8.||zone==17.||zone==19.){m.metal=1.;m.rough=.10;}
else if(zone==9.){vec2 d;m.metal=.9;m.rough=.34;m.bump=.16*hide(6.,.06,d);m.rough+=.10*(d.x-.5);}
else if(zone==10.){m.rough=.38;m.coat=1.;m.flake=.35;}
else if(zone==11.){vec2 d;m.rough=.66;m.bump=.25*hide(0.,.05,d);}
else if(zone==13.){m.rough=.30;m.coat=.45;}
else if(zone==14.){m.metal=1.;m.rough=.05;}
else if(zone==15.)m.rough=.9;
STYLE
if(zone==20.){
vec3 t=side();
float core=pow(abs(dot(normalize(axis),normalize(eye-P))),2.2);
float beat=.86+.14*sin(P.z*6.+P.x*5.-time*1.9);
gl_FragColor=vec4(encode((t*1.1+core*(.42+.55*t))*beat*min(1.,.35+power)*(1.-.35*cinemaDim)),alpha);
return;
}
if(zone==21.){
vec3 v=normalize(eye-P),n=normalize(axis);
n*=sign(dot(n,v)+1e-4);
vec3 in1=refract(-v,n,.65),wave=sin(restPoint.yzx*vec3(260.,190.,310.));
vec3 deep=space(normalize(in1+.55*wave),.18)+space(normalize(reflect(in1,normalize(wave+.2))),.25);
float f=.05+.95*pow(1.-max(0.,dot(n,v)),5.);
vec3 c=diffuse*(.10+1.35*deep)+diffuse*diffuse*.18+f*space(reflect(-v,n),.05)*1.3;
c+=solarColor*diffuse*.35+vec3(1.)*pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.42,.86,.28)))),60.)*.9;
gl_FragColor=vec4(encode(c*(1.-.45*cinemaDim)),alpha);
return;
}
if(zone==12.){
vec3 col=m.base*(.92+.08*sin(time*.6));
gl_FragColor=vec4(encode(col*(1.-.42*cinemaDim)),alpha);
return;
}
${e?`
  if(zone==17.||zone==19.){
    float run=.80+.20*sin(P.z*7.+P.x*5.-time*1.6);
    vec3 tone=side();
    float lit=LINES;
    m.glow+=(tone*.95+.04+.38*pow(abs(dot(normalize(axis),normalize(eye-P))),3.))*run*lit;
    m.base*=1.-.8*lit;
  }`:""}
#ifdef SKY
if(zone==14.&&(P.y>1.165||abs(P.x)>.4)){
bool inside=abs(P.x)<.4;
float way=sign(P.x);
vec2 g=inside?vec2(P.x*2.7,(P.y-1.188)*2.7):vec2((P.x-way*.969)*3.1+way*.13,(P.y-1.014)*2.5-.015);
vec3 r=normalize(vec3(g+(inside?vec2(-eye.x*.10,.0):vec2(0.)),1.));
vec3 c=behind(P,r)*vec3(.88,.94,1.)+solarColor*2.*smoothstep(.985,.995,dot(r,worldSun));
if(inside){
float deck=smoothstep(.004,-.004,P.y-1.1755+.004*cos(P.x*26.));
c=mix(c,diffuse*.0+second*.16+bounce*.05,deck);
}else c=mix(c,vec3(.05,.012,.018),smoothstep(.004,-.004,way*P.x-.921));
gl_FragColor=vec4(encode(c*(1.-.4*cinemaDim)+.004),alpha);
return;
}
#endif
vec3 V=normalize(eye-P);
vec3 rest=normalize(restAxis);
vec3 b=m.bump-dot(m.bump,rest)*rest;
float turn=gl_FrontFacing?1.:-1.;
vec3 smoothN=normalize(axis)*turn;
vec3 N=normalize(mat3(part)*normalize(rest+b))*turn;
float nv=clamp(dot(N,V),.02,1.);
float cn=clamp(dot(smoothN,V),.02,1.);
bool night=cabinLight.z>0.;
vec3 dimmer=night?vec3(.50,.56,.68):vec3(1.);
#ifdef SKY
vec3 key=keyDir;
float day=lampSet.z,dither=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
float keyLit=shade(keyAt,keyMap,keyRaw,P,smoothN,.030,dither);
float sunLit=day>.01?shade(sunAt,sunMap,sunRaw,P,smoothN,.052,dither):0.;
float fill=mix(.50,.44,day);
#else
vec3 key=normalize(vec3(-.46,.74,.49));
const float keyLit=1.,fill=1.;
#endif
#ifdef SKY
vec3 keyTint=keyTone;
#else
const vec3 keyTint=vec3(1.);
#endif
vec3 F0=mix(vec3(.04),m.base,m.metal);
vec3 body=m.base*(1.-m.metal);
float hollow=mix(ao*ao,ao,.45);
float a=.5+.5*N.y;
vec3 col=body*mix(groundLight*vec3(.40,.40,.46),skyLight*.80,a)*.31831*hollow*fill;
#ifdef SKY
float kl=max(0.,dot(N,key)*.95+.05)*keyLit*mix(1.70,.55,day);
#else
float kl=max(0.,dot(N,key)*.86+.14);
#endif
vec3 H=normalize(V+key);
col+=(body*.31831*kl+F0*lobe(max(0.,dot(N,H)),m.rough)*kl*.30)*sun*keyTint*1.02*mix(.40,1.,ao);
float fuzz=pow(1.-nv,2.6);
col+=m.sheen*(fuzz*1.7+.10)*(skyLight*.42+sun*.22*kl)*hollow;
vec3 R=reflect(-V,N);
float f=pow(1.-nv,5.);
vec3 F=F0+(max(vec3(1.-m.rough),F0)-F0)*f*(1.-.85*m.coat);
float open=smoothstep(.0,.55,ao);
float shine=night?1.:1.35;
col+=F*space(R,m.rough)*shine*(zone==14.?.62:mix(1.55,1.9,m.metal))*open;
if(m.coat>0.){
vec3 r=reflect(-V,smoothN);
float c=.045+.955*pow(1.-cn,5.);
col*=1.-.5*c*m.coat;
col+=m.coat*c*space(r,.06)*.85*open;
float hh=max(0.,dot(smoothN,H));
col+=m.coat*.045*lobe(hh,.16)*sun*keyTint*.06*step(0.,dot(smoothN,key))*keyLit;
}
if(m.flake>0.){
vec3 g=restPoint*820.,id=floor(g);
vec3 tilt=vec3(hash(id),hash(id+7.),hash(id+19.))-.5;
float px=length(fwidth(restPoint))*820.;
float spark=pow(max(0.,dot(normalize(smoothN+.85*tilt),normalize(V+key*.8+vec3(0.,.2,0.)))),42.);
col+=m.flake*(m.base*1.6+.12)*mix(spark*2.4,.10,smoothstep(.35,1.5,px));
}
col*=dimmer;
float reachLeft=smoothstep(-.56,.56,P.x+.2*N.x);
if(night){
float glint=mix(cabinLight.x,cabinLight.y,reachLeft);
col+=vec3(.52,.75,1.)*glint*(mix(.075,.34,m.metal)*(.17+.83*abs(N.x))*(F0*2.+m.base*.6+.2)+.10*pow(1.-nv,3.));
if(cinemaDim>.001){
col*=1.-cinemaDim*.71;
vec3 screen=normalize(vec3(0.,.32,-1.));
vec3 o=R-screen;
float y=dot(o,cross(cabinRight,screen)),blur=.18+.5*m.rough;
float rect=(1.-smoothstep(.40-blur*.5,.40+blur,abs(o.x)))*(1.-smoothstep(.22-blur*.4,.22+blur*.8,abs(y)))
*smoothstep(.2,.8,dot(R,screen));
float wash=smoothstep(-.32,.94,dot(N,screen));
vec3 spill=mix(screenLight,screenRight,smoothstep(-1.,1.,1.43*P.x+.44*N.x));
vec3 picture=mix(screenLight,screenRight,smoothstep(-.39,.39,o.x));
vec3 lower=mix(lowerLeft,lowerRight,smoothstep(-.78,.78,P.x+.28*N.x));
float peak=max(lower.r,max(lower.g,lower.b));
lower*=mix(vec3(1.),lower/max(.001,peak),.46);
vec3 mirror=F*(1.4-m.rough)+m.coat*(.045+.955*pow(1.-cn,5.));
col+=cinemaDim*hollow*(spill*(body*(.10+.42*wash)+.018*wash)
+picture*rect*(mirror*.95+.012)
+halo*lower*(body*(.07+.17*wash)+m.sheen*(.35+fuzz)+m.metal*.062+.018*fuzz));
}
}
#ifdef SKY
{
vec3 toward,wash=rodLight(P,N,toward);
col+=wash*(body*.42+m.sheen*(.25+fuzz)*.6)*mix(.5,1.,ao);
float outer=max(smoothstep(.74,.98,P.y)*.55,smoothstep(.93,1.0,abs(P.x)));
col+=bounce*(body*(.30+.70*max(0.,-N.y)+.30*(1.-abs(N.y)))+m.sheen*fuzz*.4)*outer*ao;
col+=solarColor*body*(.10+.06*N.y)*hollow;
}
#endif
if(solarColor.r+solarColor.b>0.){
float nl=max(0.,dot(N,worldSun));
vec3 h=normalize(V+worldSun);
col+=solarColor*((body*nl*.80+m.sheen*(.2+fuzz)*smoothstep(-.2,.7,dot(N,worldSun)))
+F0*lobe(max(0.,dot(N,h)),max(.13,m.rough))*nl*.55
+m.coat*.045*lobe(max(0.,dot(smoothN,h)),.12)*step(0.,dot(smoothN,worldSun))*.22
+F*m.metal*smoothstep(.6,1.,dot(R,worldSun))*1.1)*mix(.6,1.,ao)
#ifdef SKY
*sunLit*3.1
#endif
;
}
if(rimLight.x>0.)col+=rimColor(N,pow(1.-nv,2.3))*(power>0.?.20:.56)*mix(1.,.55,m.rough);
${e?`
  if(power>0.){
    // Light tubes: soft light on the skin and a streak in anything glossy.
    vec3 wash=tubes(N);
    float dark=1.-.35*cinemaDim;
    col+=power*dark*wash*(body*1.15+m.sheen*.8+.020)*mix(.45,1.,ao);
    col+=power*dark*tubes(R)*(F*(1.05-m.rough)*.85+m.coat*.10);
  }`:""}
if(acid>=0.){
vec3 p=P*vec3(11.,11.,6.);
float swirl=sin(p.x+p.z+sin(1.6*p.y))+cos(p.y*.82+acid*.17)+.25*sin(2.4*p.x-p.y);
vec3 silk=.5+.5*cos(vec3(.1,2.1,4.2)+swirl*2.7+acid*.34);
col=col*.5+silk*silk*(.19+.45*length(col))+.025*silk;
}
col+=m.glow*(1.-.38*cinemaDim);
gl_FragColor=vec4(encode(col),alpha);
}`,Wa=new Map;function x0(e){let i=h0[e]?e:"leather";if(!Wa.has(i)){let u=ga(i).power>0,f=i==="neon"?"1.":i==="tech"?"(zone==17.?.55:0.)":"0.";Wa.set(i,sr+nr+i0+ir(u).replace("LINES",f).replace("STYLE",h0[i]))}return Wa.get(i)}var Ua=["leather","croc","carbon","canvas","suede","carpet","brushed"],u0=`#version 300 es
precision highp float;
uniform float layer,size;
out vec4 pixel;
vec2 hash2(vec2 p,float n){
p=mod(p,n);
vec3 a=fract(p.xyx*vec3(.1031,.103,.0973)+n*.0137);
a+=dot(a,a.yzx+33.33);
return fract((a.xx+a.yz)*a.zy);
}
float value(vec2 p,float n){
vec2 i=floor(p),f=fract(p);
f=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(hash2(i,n).x,hash2(i+vec2(1,0),n).x,f.x),
mix(hash2(i+vec2(0,1),n).x,hash2(i+1.,n).x,f.x),f.y);
}
float fbm(vec2 u,float n){
float v=0.,a=.5;
for(int i=0;i<5;i++){v+=a*value(u*n,n);n*=2.;a*=.5;}
return v;
}
vec3 cells(vec2 u,float n,float jitter){
vec2 p=u*n,i=floor(p),f=fract(p),best,cell;
float d=9.;
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
vec2 g=vec2(x,y),o=g+.5+(hash2(i+g,n)-.5)*jitter-f;
float r=dot(o,o);
if(r<d){d=r;best=o;cell=g;}
}
float border=9.;
for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){
vec2 g=cell+vec2(x,y),o=g+.5+(hash2(i+g,n)-.5)*jitter-f,e=o-best;
if(dot(e,e)>1e-5)border=min(border,dot(.5*(best+o),normalize(e)));
}
return vec3(border,sqrt(d),hash2(i+cell,n+3.).y);
}
vec2 surface(vec2 u){
if(layer<.5){
vec2 warp=u+.012*vec2(value(u*9.,9.)-.5,value(u*9.+4.,9.)-.5);
vec3 a=cells(warp,30.,.92),b=cells(warp+.37,67.,.95);
float dome=smoothstep(0.,.26,a.x)*(.82+.18*a.z);
float small=smoothstep(0.,.2,b.x);
float pore=smoothstep(.0,.05,cells(u,41.,.9).y);
return vec2(.74*dome+.17*small+.09*pore+.12*fbm(u,8.),smoothstep(.0,.11,a.x));
}
if(layer<1.5){
vec2 warp=u+.02*vec2(value(u*5.,5.)-.5,value(u*5.+2.,5.)-.5);
vec3 a=cells(warp*vec2(1.,1.),7.,.62);
float dome=1.-pow(1.-smoothstep(0.,.34,a.x),2.4);
float cracks=smoothstep(0.,.10,cells(u,29.,.95).x);
return vec2(.86*dome+.10*cracks*dome+.10*fbm(u,16.),smoothstep(.012,.075,a.x));
}
if(layer<2.5){
float n=16.;
vec2 p=u*n,i=floor(p),f=fract(p)-.5;
float over=step(1.5,mod(i.x+i.y,4.));
vec2 q=over>.5?f:f.yx,along=over>.5?p.yx:p;
float strands=.5+.5*sin(q.x*6.2831*7.);
float roll=sqrt(max(0.,1.-3.3*q.x*q.x));
return vec2(.78*roll+.10*strands+.12*(1.-2.*abs(q.y)),over*.8+.1+.1*strands);
}
if(layer<3.5){
float n=64.;
vec2 p=u*n,i=floor(p),f=fract(p)-.5;
float over=mod(i.x+i.y,2.);
vec2 q=over>.5?f:f.yx;
float yarn=sqrt(max(0.,1.-3.4*q.x*q.x))*(1.-.9*q.y*q.y);
vec2 rib=abs(fract(p/16.)-.5);
float grid=smoothstep(.43,.47,max(rib.x,rib.y));
return vec2(.62*yarn+.30*grid+.12*hash2(i,n).x,.55+.45*hash2(i+9.,n).y-.25*grid);
}
if(layer<4.5){
float nap=fbm(u+.04*vec2(fbm(u,6.),fbm(u+.5,6.)),24.);
float brush=fbm(u,5.);
return vec2(.5*nap+.3*value(u*180.,180.),smoothstep(.36,.62,brush));
}
if(layer<5.5){
vec3 a=cells(u,52.,.9);
float loop=1.-smoothstep(.0,.62,a.y);
return vec2(loop*(.7+.3*a.z)+.2*fbm(u,30.),a.z);
}
float line=value(vec2(u.x*6.,u.y*256.)+vec2(0.,0.),256.);
float fine=value(vec2(u.x*22.,u.y*512.),512.);
return vec2(.6*line+.4*fine,line);
}
void main(){
vec2 u=gl_FragCoord.xy/size;
float e=1./size;
vec2 c=surface(u);
vec2 slope=vec2(surface(u-vec2(e,0.)).x-surface(u+vec2(e,0.)).x,
surface(u-vec2(0.,e)).x-surface(u+vec2(0.,e)).x);
pixel=vec4(clamp(.5+.9*slope,0.,1.),c);
}`;var Xa={...Ot.leather,name:"House velvet",note:"Pressed scrollwork, any color",tint:!0,main:11536924,second:3802376,thread:13769260,carpet:1707804,metal:12104880,power:0,swatch:"linear-gradient(135deg,#d3182c,#5c0610)"},cr={...Xa,name:"Corduroy",note:"Soft round wales, any color",swatch:"repeating-linear-gradient(90deg,#b5121f 0 4px,#6c0911 4px 6px)"},lr={...Xa,name:"Cinema leather",note:"Pleated hide with twin stitching, mirrors the film, any color",thread:15124378,swatch:"repeating-linear-gradient(90deg,#0000 0 9px,#0006 10px 11px),linear-gradient(160deg,#a8323c,#5c0f18)"},Jt={velvet:Xa,lounge:lr,corduroy:cr},wa=(e,i)=>Jt[e]??ga(e,i),fr={signature:"Signature",eras:"Decades",pastel:"Pastel",yarn:"Yarn",living:"Living",cozy:"Cozy",comedy:"Comedy"},v0=Object.fromEntries([...Object.entries(Jt),...Object.entries(Ot)].map(([e,i])=>[e,{name:i.name,group:Jt[e]?"House":fr[i.category]??"More",note:i.note,tint:!!i.tint,shades:Object.keys(i.shades??{}),swatch:i.swatch}])),mr=`
void twin(inout Skin m,float across,float run,vec3 way,float px,float close){
const float pitch=.0098,half2=.0031,r=.00125;
float k=run/pitch,id=floor(k),t=(fract(k)-.5)*pitch;
across+=t*.10;
float len=length(vec2(max(0.,abs(t)-half2),across));
float on=1.-smoothstep(r-px,r+px,len),far=smoothstep(.0009,.0026,px);
float merged=(1.-smoothstep(r-px,r+px,abs(across)))*min(1.,2.*r/max(px,1e-5))*.60;
float show=mix(on,merged,far),hole=1.-smoothstep(.0003,.0013,length(vec2(abs(t)-.00455,across)));
float shadow=exp(-max(0.,len-r)/.0011)*(1.-on)*(1.-far);
m.base*=1.-.55*shadow;m.base*=1.-.75*hole*(1.-on)*(1.-far);
float ply=.80+.20*sin((t*1.1+across*2.6)*5200.)*close;
m.base=mix(m.base,thread*ply*(.90+.16*hash(vec3(id,3.,1.))),show);
vec3 dome=way*clamp(across/r,-1.,1.)*.9*on*(1.-far);
m.bump=mix(m.bump,dome,on*(1.-far));coatBump*=1.-show;
m.coat*=1.-.92*show;m.rough=mix(m.rough,.60,show);m.sheen+=thread*.10*show;
}
`,pr={velvet:`
if(soft){
vec2 u=cloth()/.26;
vec4 t=texture(scroll,u);
float px=length(fwidth(u)),fine=1.-smoothstep(.010,.055,px);
float nap=fbm(restPoint*vec3(7.,9.,7.)),brush=smoothstep(.30,.72,nap);
vec3 s=lift(t.rg*2.-1.);
m.bump+=1.25*fine*s;
vec2 d;m.bump+=.30*hide(4.,.03,d);
float up=mix(.45,t.b,fine);
m.base*=(.80+.34*up)*(.74+.42*brush)*(.92+.16*d.x);
m.sheen=(diffuse*1.35+.006)*(.60+.55*up)*(.65+.6*brush);
m.rough=.92;
m.base*=1.-.55*exp(-pow((work.y-.004)/.0022,2.));
m.sheen+=diffuse*.35*tex.x;
}`,lounge:`
if(soft){
float px=length(fwidth(restPoint))*.6,close=1.-smoothstep(.0005,.0024,px),mid=1.-smoothstep(.0012,.0060,px);
float x=restPoint.x-.414;int face=facing();
vec2 d,e;vec3 big=hide(0.,.098,d),small=hide(0.,.043,e);
vec3 grain=big*.62+small*.34;
float valley=mix(.80,d.y*(.55+.45*e.y),mid),tone=fbm(restPoint*7.),sit=fbm(restPoint*vec3(4.,5.,4.));
m.bump+=grain*mix(.35,.95,close);
coatBump+=grain*mix(.10,.44,close)-.35*slopeOf(.0050*sit);
m.base=diffuse*(1.12+.46*tone)*mix(.55,1.06,valley);
m.base=mix(m.base,m.base*1.35+.008,.55*tex.x+.18*smoothstep(.5,.8,sit));
m.rough=.52;m.coat=.72;m.sheen=vec3(0.);
coatRough=mix(.40,.31,close)-.06*smoothstep(.45,.8,sit)+.08*(1.-valley);
float pull=exp(-work.y/.017)*mid,pk=noise3(vec3(work.z*62.,work.y*16.,zone*3.));
pk=pow(1.-abs(2.*pk-1.),3.);
m.base*=1.-.16*pull*pk;
vec3 pucker=slopeOf(-.00045*pk*pull);m.bump-=pucker;coatBump-=.8*pucker;
bool flank=zone==4.&&abs(restAxis.x)>.9;
if(face==0&&zone==0.||face==1&&zone==1.||face==0&&zone==18.||flank){
bool pleated=zone<2.;
vec2 u=flank?vec2(restPoint.z+.325,restPoint.y-.335):zone==0.?vec2(x,restPoint.y-.585):zone==1.?vec2(x,restPoint.z+.235):vec2(x,restPoint.y-.60),h=flank?vec2(.262,.195):zone==0.?vec2(.252,.188):zone==1.?vec2(.252,.338):vec2(.315,.405);
float R=pleated?.040:.085;
vec2 q=abs(u)-h+R,out2=sign(u)*(q.x>0.&&q.y>0.?normalize(q):q.x>q.y?vec2(1.,0.):vec2(0.,1.));
float s=length(max(q,0.))+min(max(q.x,q.y),0.)-R;
float run=q.x>0.&&q.y>0.?atan(q.y,q.x)*R:q.x>q.y?u.y:u.x;
float roll=exp(-abs(s)/.0052);vec2 dip=out2*sign(s)*roll;
if(pleated){
float in2=smoothstep(-.004,-.030,s),w=h.x/3.,f=fract((u.x+h.x)/w)-.5,g=(.5-abs(f))*w;
float bow=-f*2.*(.35+.65*pow(abs(f*2.),2.5));
vec2 puff=vec2(-bow*.62*in2,0.);
m.bump+=lift(puff);coatBump+=lift(puff)*.92;
float line2=exp(-g/.0030)*in2;
m.base*=1.-.62*line2;m.coat*=1.-.7*line2;coatRough+=.10*exp(-g/.010)*in2;
if(zone==1.){
float lane=floor((u.x+h.x)/w),v=u.y*46.+1.1*sin(f*3.1+lane*2.3)+lane*7.7,row2=floor(v);
float there=step(.80,hash(vec3(row2,lane,4.)))*smoothstep(.30,-.06,u.y+.05)*mid;
float c2=(fract(v)-.5)/46.,soft2=there*(1.-smoothstep(.10,.46,abs(f)));
float ridge=exp(-pow(c2/.0021,2.))*soft2;
m.base*=1.-.10*ridge;vec3 cs=lift(vec2(0.,c2/.0021*ridge*.26));m.bump+=cs;coatBump+=cs*.8;
}
}
m.base*=1.-.60*exp(-abs(s)/.0018);
m.bump-=lift(dip)*.85;coatBump-=lift(dip)*.75;
twin(m,abs(s)-.0074,run,lift(out2*sign(s)),px,close);
}
float seam=work.y;vec3 way=slopeOf(seam);
if(seam<.028){
m.base*=1.-.58*exp(-seam/.0018);m.coat*=1.-.5*exp(-seam/.0022);
float jump=length(slopeOf(work.z));
if(jump<1.7&&(zone!=2.||abs(normalize(restAxis).z)>.86))twin(m,seam-.0072,work.z,way,px,close);
}
}`,corduroy:`
if(soft){
vec2 u=cloth(),d;
float px=pix()*1.8,rib=u.x/.0062,see=1.-smoothstep(.0009,.0030,px),c=cos(6.28318*rib);
m.base*=1.-.42*see*(.5-.5*c);
m.bump+=lift(vec2(-.75*see*sin(6.28318*rib),0.))+.35*hide(4.,.03,d);
m.sheen=(diffuse*.95+.008)*(.55+.45*c*see);m.rough=.9;
m.base*=.8+.35*fbm(restPoint*11.);
sew(m,.7);
}`},dr=`precision highp float;
precision highp int;
#define texture2D texture
#define varying in
`;function hr(e){let i=x0(Jt[e]?"leather":e),u=i.indexOf("void main(){"),f=i.indexOf("bool firm=",u),b=i.indexOf("if(zone==20.){",f);if(u<0||f<0||b<0)throw Error("The Cadillac shader changed shape. See prototypes/classic/wear.ts");let o=(p,w,r)=>{if(!p.includes(w))throw Error("Cadillac shader: missing "+w);return p.replace(w,r)},t=i.slice(0,u);t=o(t,"varying vec3 restPoint,restAxis,P,axis,work;",`in vec3 restPoint;centroid in vec3 restAxis,axis,world;in vec4 sewn;flat in vec3 diffuse,eye;flat in float zone;flat in vec4 state;
#define P restPoint
#define work vec3(sewn.x,max(sewn.y,0.),sewn.z)`),t=o(t,"varying vec2 tex;","#define tex clamp(sewn.wx,0.,1.)"),t=o(t,"uniform float zone,time,","uniform float time,"),t=o(t,"uniform vec3 eye,diffuse,thread,","uniform vec3 thread,"),t=o(t,"vec3 space(vec3 r,float rough){",`${ct}
uniform sampler2D scroll;uniform vec3 woodTone;
${Ct}
vec3 around,coatBump=vec3(0.);float coatRough=.08;
vec3 space(vec3 r,float rough){return roomSpace(world,r,rough,around);}
vec3 carSpace(vec3 r,float rough){`),e==="lounge"&&(t+=mr),t=o(t,"return (dFdx(f)*r1+dFdy(f)*r2)/(abs(d)<1e-12?1e-12:d);",`// Seen edge-on a pixel spans too much hide to hold a slope: fade it out, and cap it.
float flat2=abs(d)/max(1e-20,length(dx)*length(r1));
vec3 s=(dFdx(f)*r1+dFdy(f)*r2)/(abs(d)<1e-14?1e-14:d);
return s*smoothstep(.02,.12,flat2)/max(1.,length(s)/1.2);`);let a=i.slice(f,b);Jt[e]&&(a=a.slice(0,a.lastIndexOf("else if(zone==15.)"))+`else if(zone==15.)m.rough=.9;
`+pr[e]);let d=/zone==7\./.test(a.slice(a.lastIndexOf("else if(zone==15.)")));return{head:t,body:a,trim:d}}var b0=`precision highp float;precision highp int;
in vec3 position,normal,kind;in vec4 work;
uniform mat4 projectionMatrix,viewMatrix;uniform vec3 cameraPosition;
uniform highp sampler2D seats;uniform highp sampler2D order;
uniform int layers,base;uniform float furLength,time;uniform vec3 woodTone;
out vec3 restPoint;centroid out vec3 restAxis,axis,world;out vec4 sewn;out float lay;
flat out vec3 diffuse,eye;flat out float zone;flat out vec4 state;
invariant gl_Position;
void main(){
int id=int(texelFetch(order,ivec2(base+gl_InstanceID/layers,0),0).x+.5);
vec4 at=texelFetch(seats,ivec2(id,0),0),to=texelFetch(seats,ivec2(id,1),0),from=texelFetch(seats,ivec2(id,2),0);
state=texelFetch(seats,ivec2(id,3),0);
float n=float(gl_InstanceID%layers);
lay=layers>1?n/float(layers-1):0.;
vec3 p=position,q=normal;
zone=kind.x;
if(layers>1&&zone!=9.&&zone!=15.&&zone!=12.&&zone!=7.){
float h=lay*furLength;
vec3 comb=vec3(.55*sin(p.x*13.+p.y*9.),-.85,.45*cos(p.z*11.+p.y*7.));
comb+=.16*vec3(sin(time*.9+p.y*8.+at.x),0.,cos(time*.7+p.x*9.+at.z));
p+=q*h*(1.-.22*lay)+comb*h*lay*.62;
}
if(kind.y>.5&&state.x>0.){
float a=-state.x*1.28,c=cos(a),s=sin(a);
vec2 h=vec2(.40,-.06),r=p.yz-h;p.yz=h+vec2(c*r.x-s*r.y,s*r.x+c*r.y);q.yz=vec2(c*q.y-s*q.z,s*q.y+c*q.z);
}
if(kind.z>.5&&mod(state.w,2.)<.5)p=vec3(0.,.3,0.);
restPoint=position+vec3(.414,0.,0.);restAxis=normal;
axis=q;world=p+at.xyz;sewn=work;
if(zone==4.&&(position.x>.46&&mod(state.w,2.)>.5||position.x<-.46&&state.w>1.5))sewn.x=max(sewn.x,mix(.30,1.,smoothstep(.04,.40,position.y))*smoothstep(.1,.7,abs(normal.x)));
eye=cameraPosition-at.xyz+vec3(.414,0.,0.);
diffuse=kind.x==7.?woodTone:mix(from.rgb,to.rgb,at.w);
gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`,xr=`if(zone==7.){
m.base=walnut(work.w2,work.z,floor(world.x*2.+.5)+7.*floor(world.z+.5),woodTone,silk);
m.rough=.42;m.metal=0.;m.coat=.85;m.sheen=vec3(0.);m.glow=vec3(0.);m.bump=vec3(0.);
}`.replace("work.w2","sewn.w"),ur="precision highp float;void main(){}",br=`
out vec4 pixel;
vec3 toward(vec3 n,vec3 v){float k=dot(n,v);return k<.06?normalize(n+v*(.06-k)):n;}
void main(){
bool soft=zone<=5.||zone==16.||zone==18.;
BODY
vec3 V=normalize(cameraPosition-world),rest=normalize(restAxis);
m.bump=clamp(m.bump,vec3(-1.4),vec3(1.4));coatBump=clamp(coatBump,vec3(-1.1),vec3(1.1));
vec3 smoothN=normalize(axis),b=m.bump-dot(m.bump,rest)*rest;
if(state.x>0.&&abs(smoothN.y-rest.y)+abs(smoothN.z-rest.z)>.001)b*=.0;
vec3 N=normalize(smoothN+b);
if(!gl_FrontFacing){N=-N;smoothN=-smoothN;}
N=toward(N,V);
float nv=clamp(dot(N,V),.02,1.),cn=clamp(dot(smoothN,V),.02,1.),hollow=ao*mix(.55,1.,ao);
if(zone==15.){
m.base=vec3(.006);m.sheen=vec3(0.);m.coat=0.;m.metal=0.;m.glow=vec3(0.);
if(restPoint.y>.6){
vec2 o=restPoint.xz-vec2(restPoint.x>.414?.864:-.036,-.54);vec3 d=-V;d.y=min(d.y,-.02);
float a=dot(d.xz,d.xz)+1e-6,h=dot(o,d.xz),t=(-h+sqrt(max(0.,h*h-a*(dot(o,o)-.00172))))/a,deep2=-d.y*t;bool foot=deep2>.08;
if(foot){t=-.08/d.y;deep2=.08;}
float r=length(o+d.xz*t)/.0415,shade=1.-deep2/.08;
m.base=vec3(.30,.19,.085)*(foot?.03:.05+.75*shade*shade*shade);
m.glow=(lampTone+vec3(.12,.05,0.))*stairs*(foot?.11*pow(clamp(r,0.,1.),5.):.55*exp(-pow((deep2-.074)/.005,2.))+.05*exp(-(.08-deep2)/.014));
}
}
if(zone==9.){m.base=vec3(.78,.55,.29);m.metal=1.;m.rough=.34;m.bump=vec3(0.);m.glow=vec3(0.);}
float silk=0.;
WALNUT
Light l=lightAt(world+smoothN*.13,true);
vec3 e=matte(l,N)+doorLight(world,N),all=mean(l),R=reflect(-V,N);
around=matte(l,R)*(m.metal>.5?.55:.35);
if(zone==9.||zone==7.){vec3 bend=fwidth(smoothN);float more=min(.45,dot(bend,bend)*.8);m.rough=min(.85,sqrt(m.rough*m.rough+more));m.coat*=1.-more;}
vec3 F0=mix(vec3(.04),m.base,m.metal),body=m.base*(1.-m.metal);
vec3 col=body*e*hollow;
if(zone==7.)col*=1.+.55*silk*(.4+V.x*2.);
float fuzz=pow(1.-nv,2.2);
col+=m.sheen*(fuzz*1.9+.07)*(all*1.1+e*.55)*hollow;
float open=smoothstep(.05,.7,ao);
if(m.rough<.6||m.metal>.3){
float f=pow(1.-nv,5.);
vec3 F=F0+(max(vec3(1.-m.rough),F0)-F0)*f*(1.-.85*m.coat);
col+=F*min(roomSpace(world,R,m.rough,around),vec3(12.))*open;
}
if(m.coat>.02){
vec3 cb=coatBump-dot(coatBump,rest)*rest,n2=toward(normalize(smoothN+(state.x>0.?vec3(0.):cb)),V);
vec3 jump=fwidth(n2);coatRough=min(.8,sqrt(coatRough*coatRough+min(.35,dot(jump,jump)*.5)));
vec3 r=reflect(-V,n2);float c=.045+.955*pow(1.-clamp(dot(n2,V),.02,1.),5.)*(1.-coatRough);
col*=1.-.5*c*m.coat;
col+=m.coat*c*min(roomSpace(world,r,coatRough,matte(l,r)*.3),vec3(9.))*open;
}
col+=m.glow*GLOW;
col+=state.y*(vec3(1.,.62,.22)*(.04+.8*pow(1.-cn,2.)+.7*exp(-work.y/.004)*step(work.y,.03)));
if(state.z>0.){
float edge=pow(1.-cn,2.2)+.8*exp(-work.y/.003)*step(work.y,.03);
col+=state.z*vec3(.75,.88,1.)*(edge*.16+.004);
}
if(any(isnan(col))||any(isinf(col)))col=vec3(0.);
pixel=vec4(clamp(col,0.,24.),1.);
}`;function vr(e,i){let u=!1,f=new xa(i,i,Ua.length,{depthBuffer:!1,generateMipmaps:!0,minFilter:Qe,magFilter:Ve,wrapS:ut,wrapT:ut,anisotropy:8}),b=new tt(i,i,{depthBuffer:!1,type:bt,minFilter:$a,magFilter:$a}),o="precision highp float;in vec3 position;void main(){gl_Position=vec4(position,1.);}",t=new ot(2,2),a=new wt,d=u0.replace(`#version 300 es
`,""),p=d.lastIndexOf("void main(){");if(p<0||!d.includes("uniform float layer,size;"))throw Error("The leather texture changed shape. See prototypes/classic/wear.ts");let w=(c,y)=>{let x=new ye(t,new ze({glslVersion:Ee,depthTest:!1,vertexShader:o,fragmentShader:c,uniforms:y}));return x.frustumCulled=!1,x},r=w(`precision highp float;uniform highp sampler2D height;out vec4 pixel;
void main(){
ivec2 p=ivec2(gl_FragCoord.xy);const int m=${i-1};
vec2 s=vec2(texelFetch(height,ivec2((p.x-1)&m,p.y),0).x-texelFetch(height,ivec2((p.x+1)&m,p.y),0).x,texelFetch(height,ivec2(p.x,(p.y-1)&m),0).x-texelFetch(height,ivec2(p.x,(p.y+1)&m),0).x);
pixel=vec4(clamp(.5+.9*s,0.,1.),texelFetch(height,p,0).xy);
}`,{height:{value:b.texture}}),m=new Map;return{texture:f.texture,draw(c){let y=m.get(c);return y||m.set(c,y=(async()=>{let x=w(d.slice(0,p).replace("uniform float layer,size;",`const float layer=${c}.;uniform float size;`)+"void main(){pixel=vec4(surface(gl_FragCoord.xy/size),0.,1.);}",{size:{value:i}}),v=e.getRenderTarget();e.setRenderTarget(b);let h=e.compileAsync(x,a);if(e.setRenderTarget(v),await h,u){x.material.dispose();return}let s=e.getRenderTarget(),l=e.getActiveCubeFace();e.setRenderTarget(b),e.render(x,a),e.setRenderTarget(f,c),e.render(r,a),e.setRenderTarget(s,l),x.material.dispose()})()),y},dispose(){u=!0,f.dispose(),b.dispose(),t.dispose(),r.material.dispose()}}}function g0(e=1024){let i=document.createElement("canvas");i.width=i.height=e;let u=i.getContext("2d",{willReadFrequently:!0});u.fillStyle="#000",u.fillRect(0,0,e,e),u.lineCap=u.lineJoin="round",u.strokeStyle=u.fillStyle="#fff";let f=7,b=()=>(f=f*16807%2147483647)/2147483647,o=m=>{for(let c of[-1,0,1])for(let y of[-1,0,1])u.save(),u.translate(c,y),m(),u.restore()};u.scale(e,e);let t=(m,c,y,x,v,h)=>{let s=[],l=m,g=c,E=y;for(let k=0;k<46;k++){let P=k/46,$=x*.105*(1-.72*P);l+=Math.cos(E)*$,g+=Math.sin(E)*$,E+=v*(.045+.3*P*P),s.push([l,g,E])}o(()=>{for(let P=1;P<s.length;P++)u.lineWidth=.0125*(1-.55*(P/s.length))*(h?.8:1),u.beginPath(),u.moveTo(s[P-1][0],s[P-1][1]),u.lineTo(s[P][0],s[P][1]),u.stroke();for(let P of[9,17,25]){let[$,H,D]=s[P],V=D-v*1.05,F=x*.42*(1-P/60);u.beginPath(),u.moveTo($,H),u.quadraticCurveTo($+Math.cos(V-.55)*F*.7,H+Math.sin(V-.55)*F*.7,$+Math.cos(V)*F,H+Math.sin(V)*F),u.quadraticCurveTo($+Math.cos(V+.55)*F*.7,H+Math.sin(V+.55)*F*.7,$,H),u.fill()}let k=s[s.length-1];u.beginPath(),u.arc(k[0],k[1],.016,0,7),u.fill()}),h<1&&t(s[12][0],s[12][1],s[12][2]-v*1.2,x*.62,-v,h+1)};for(let m=0;m<6;m++)for(let c=0;c<6;c++)t((c+.5*(m%2)+.2*b())/6,(m+.2*b())/6,b()*6.28,.108,(c+m)%2?1:-1,0);let a=u.getImageData(0,0,e,e).data,d=new Float32Array(e*e);for(let m=0;m<d.length;m++)d[m]=a[m*4]/255;let p=e-1;for(let m=0;m<3;m++)for(let c of[1,e]){let y=new Float32Array(d.length);for(let x=0;x<e;x++)for(let v=0;v<e;v++){let h=0;for(let s=-2;s<=2;s++)h+=c===1?d[x*e+(v+s&p)]:d[(x+s&p)*e+v];y[x*e+v]=h/5}d=y}let w=new Uint8Array(e*e*4);for(let m=0;m<e;m++)for(let c=0;c<e;c++){let y=m*e+c,x=420,v=(d[m*e+(c-1&p)]-d[m*e+(c+1&p)])*x,h=(d[(m-1&p)*e+c]-d[(m+1&p)*e+c])*x;w.set([127.5+Math.max(-127,Math.min(127,v)),127.5+Math.max(-127,Math.min(127,h)),d[y]*255,255],y*4)}let r=new Nt(w,e,e);return r.wrapS=r.wrapT=ut,r.generateMipmaps=!0,r.minFilter=Qe,r.magFilter=Ve,r.anisotropy=8,r.needsUpdate=!0,r}function w0(e,i,u,f,b,o){let t=vr(e,o?256:512),a=Array.from({length:16},()=>new ha),d={...i,seats:{value:u},order:{value:f},scroll:{value:b},hides:{value:t.texture},teak:{value:null},repeatUV:{value:new vt(1,1)},woodTone:{value:new he},textured:{value:!1},eco:{value:o},time:{value:0},audio:{value:0},pops:{value:a}},p=new Set,w=0;return{shared:d,fabric:r=>Promise.all((r==="lounge"?[0]:Ua.map((m,c)=>c)).map(m=>t.draw(m))),material(r,m){let c=wa(r,m),{head:y,body:x,trim:v}=hr(r),h=c.fur?o?7:18:1,s=new ze({name:r,glslVersion:Ee,vertexShader:b0,depthFunc:ho,side:po,fragmentShader:dr+`uniform vec3 cameraPosition;
`+y+it(br).replace("BODY",()=>x).replace("WALNUT",v?"":xr).replace("GLOW",c.power>0?".55":".4"),uniforms:{...d,layers:{value:h},base:{value:0},furLength:{value:c.fur??0},power:{value:c.power},thread:{value:new he(c.thread)},second:{value:new he(c.second)},glowA:{value:new he(c.glow[0])},glowB:{value:new he(c.glow[1])},pal:{value:Array.from({length:5},(l,g)=>new he(c.palette?.[g]??0))}}});return p.add(s),s},depth:()=>{let r=new ze({glslVersion:Ee,vertexShader:b0,fragmentShader:ur,colorWrite:!1,uniforms:{...d,layers:{value:1},base:{value:0},furLength:{value:0}}});return p.add(r),r},pop(r,m,c){a[w++%16].set(r,m,c,1)},dispose(){p.forEach(r=>r.dispose()),t.dispose()}}}function y0(e,i,u){let f=wa(e,i);if(f.tint)return u.clone();let b=f.palette?.filter(Boolean);if(!b?.length)return new he(f.main);let o=new he(0);for(let t of b)o.add(new he(t));return o.multiplyScalar(1/b.length)}var E0={classic:{name:"Classic red",swatch:"#a30f1f",curtain:8129054,carpet:4864610,wood:8737068,wall:3817292,lamp:16754261,seat:"#a90d28"},midnight:{name:"Midnight blue",swatch:"#1c3a9c",curtain:1321600,carpet:1843510,wood:6964784,wall:1975344,lamp:16758896,seat:"#1d3fb0"},emerald:{name:"Emerald",swatch:"#0c6a48",curtain:676150,carpet:2763296,wood:11036718,wall:2304552,lamp:16756568,seat:"#0d7350"},plum:{name:"Plum",swatch:"#6b1f78",curtain:5642854,carpet:2759728,wood:8012840,wall:2695983,lamp:16751202,seat:"#7c2a90"},gold:{name:"Golden age",swatch:"#c48a2a",curtain:10512922,carpet:4856860,wood:7223836,wall:3024418,lamp:16756818,seat:"#c08a28"},noir:{name:"Black box",swatch:"#26262b",curtain:1513243,carpet:1710622,wood:2893862,wall:1579293,lamp:15260876,seat:"#3a3a42"}},ea={center:{name:"Center aisle",at:[0,3.75,6.7],look:[0,2.95,-9],fov:48},corner:{name:"High corner",at:[-5,4.3,6.9],look:[1.3,1.75,-5.6],fov:62},stage:{name:"From the wall",at:[0,2.5,-9.6],look:[0,2.05,6],fov:62},aisle:{name:"Right aisle",at:[2.95,3.25,6.1],look:[2.9,2.35,-4],fov:58},velvet:{name:"Seat close-up",at:[3.95,1.18,-3.75],look:[2.3,.84,-1.6],fov:50},walkway:{name:"Between the rows",at:[-3.35,2.42,2.85],look:[2.4,1.45,1.75],fov:60},doors:{name:"The doors",at:[1.7,3.85,2.6],look:[4.75,2.75,8.1],fov:50,side:1},hallway:{name:"Hallway",at:[4.38,3.45,9],look:[4.32,3.3,15.3],fov:62,side:1},middle:{name:"Best seat",at:[.45,2.27,3.3],look:[0,3.35,-11.4],fov:60}};function qs(e,i){let u=!1,f=!1,b=null,o=!!i.lite,t=n=>!i.only?.length||i.only.includes(n),a=new Ho({canvas:e,antialias:!1,alpha:!1,powerPreference:"high-performance",stencil:!1,depth:!1,preserveDrawingBuffer:!!i.still});a.outputColorSpace=go,a.toneMapping=xo,a.autoClear=!1,a.setClearColor(0,1);let d=a.getContext(),p=So(d),w=new Ca,r=new Po(50,1,.05,40);w.matrixAutoUpdate=!1;let m=No(a,o),c={value:m.texture},y=Ao(a,c,i.load),x=g0(o?512:1024),v=Qo(a,c,o);v.haze=t("beam"),v.glow=t("glow");let h=Yo(a,y.shared,x,o),s=Ko(h.shared),l=Vo(h.shared);w.add(h.group,s.group),h.parts.foyer=s.group,h.group.add(l.mesh),h.parts.fittings=l.mesh;for(let[n,M]of Object.entries(h.parts))n!=="stageCurtain"&&(M.visible=t(n==="shell"||n==="screen"?n:"room")||t(n));h.show.screen=t("screen");let g=new Float32Array(256*4),E=new Float32Array(256),k=(n,M,T)=>{let N=new Nt(n,M,T,bo,uo);return N.needsUpdate=!0,N},P=k(g,64,4),$=k(E,64,1),H=w0(a,y.shared,P,$,x,o),D=new Map,V=n=>(D.has(n)||D.set(n,a0(n)),D.get(n)),F={cover:"lounge",color:"#86101f",shape:"classic"},K=n=>({...F,...n}),C=Se.map(()=>({...K({}),tone:new he(F.color),from:new he(F.color),at:-9,fold:0,glow:0,wave:-9})),z=new Map,R=new Map,A=n=>n.cover+"/"+(n.shade??""),O=n=>n.shape+"|"+A(n),_=H.depth(),j=new gt;w.add(j);function J(n){let M=A(n),T=R.get(M);if(!T){let N=H.material(n.cover,n.shade),S=new rt,G=V(n.shape);Object.assign(S.attributes,G.attributes),S.index=G.index,S.instanceCount=1;let ae=new ye(S,N),oe=new Ca;ae.frustumCulled=!1,oe.add(ae),a.setRenderTarget(v.main),T=Promise.all([a.compileAsync(oe,r),H.fabric(n.cover)]).then(()=>N),R.set(M,T)}return T}let ee=n=>new ze({name:n.name,glslVersion:Ee,vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,depthFunc:n.depthFunc,colorWrite:n.colorWrite,uniforms:{...n.uniforms,base:{value:0}}}),L=new Map,Q=!0,I=!0,be=new Set,ie=-1,me=0;function We(){Q=!1;let n=new Map;C.forEach((M,T)=>{let N=O(M);n.set(N,[...n.get(N)??[],T])});for(let[M,T]of z)if(!n.has(M)){for(let N of T.levels)j.remove(N.mesh,N.depth),N.mesh.geometry.dispose(),N.depth.geometry.dispose(),N.own.forEach(S=>S.dispose());z.delete(M)}for(let[M,T]of n){let N=z.get(M);if(!N){let S=C[T[0]],G=V(S.shape),ae=L.get(A(S));N={levels:G.userData.levels.map(le=>{let re=(ke,we)=>{let kt=new rt;Object.assign(kt.attributes,G.attributes),kt.index=le;let Fe=new ye(kt,ke);return Fe.renderOrder=we,Fe.frustumCulled=!1,Fe.matrixAutoUpdate=!1,Fe},xe=[ee(ae),ee(_)],de={mesh:re(xe[0],1),depth:re(xe[1],-2),own:xe};return j.add(de.mesh,de.depth),de}),layers:ae.uniforms.layers.value,ids:T},z.set(M,N)}N.ids=T}}let Ue=new Eo(new Y,.98),Je=[0,.0011,.0032,.0065],yt={seats:0,triangles:0};function z0(n){let M=Se.map(S=>(Ue.center.set(S.x,S.y+.58,S.z-.27),na.intersectsSphere(Ue)?Math.max(.3,Ue.center.distanceTo(r.position)-.6):-1)),T=0,N=!1;yt={seats:0,triangles:0};for(let S of z.values()){let G=S.ids.filter(oe=>M[oe]>=0).sort((oe,le)=>M[oe]-M[le]),ae=S.levels.map(()=>[]);for(let oe of G){let le=S.levels.length-1;for(;le>0&&Je[le]*n/M[oe]>.8;)le--;ae[le].push(oe)}S.levels.forEach((oe,le)=>{let re=ae[le];oe.mesh.visible=oe.depth.visible=re.length>0,oe.own.forEach(xe=>{xe.uniforms.base.value=T}),oe.mesh.geometry.instanceCount=re.length*S.layers,oe.depth.geometry.instanceCount=re.length,yt.seats+=re.length,yt.triangles+=re.length*(1+S.layers)*oe.mesh.geometry.index.count/3;for(let xe of re)E[4*T]!==xe&&(E[4*T]=xe,N=!0),T++})}N&&($.needsUpdate=!0)}let Ya=n=>y0(n.cover,n.shade,new he(n.color??"#a90d28"));function ta(){let n=!1,M=y.seatTint.image.data;return C.forEach((T,N)=>{if(T.next&&me>=T.next.at){let le=(me-T.next.at)/.42,re=O(T)!==O({...T,...T.next.outfit});if(!re||le>=1)T.from.copy(T.tone),T.at=me,Object.assign(T,{shade:void 0,...T.next.outfit}),T.tone=Ya(T),re&&(Q=!0,T.from.copy(T.tone)),T.next=void 0;else{let xe=Math.min(1,le);T.fold=xe*xe*(3-2*xe)}}else!T.next&&T.fold>0&&(T.fold=Math.max(0,T.fold-Math.max(.004,Ja*2.6*(.25+T.fold))));let S=me-T.wave;T.glow=S>0&&S<1.3?Math.sin(S/1.3*Math.PI)**2:0;let G=Math.min(1,Math.max(0,(me-T.at)/.6)),ae=Se[N];(T.next||T.fold>0||G<1||S<1.3)&&(n=!0),g.set([ae.x,ae.y,ae.z,G*G*(3-2*G)],N*4),g.set([T.tone.r,T.tone.g,T.tone.b,1],(64+N)*4),g.set([T.from.r,T.from.g,T.from.b,1],(128+N)*4),g.set([T.fold,T.glow,be.has(N)?1:ie===N?.55:0,(ae.end?1:0)+(ae.col<2||ae.col>8?2:0)],(192+N)*4);let oe=(le,re)=>(le+(re-le)*G)*1;M.set([oe(T.from.r,T.tone.r)+T.glow*2,oe(T.from.g,T.tone.g)+T.glow*1.3,oe(T.from.b,T.tone.b)+T.glow*.5,1],N*4)}),P.needsUpdate=y.seatTint.needsUpdate=!0,n}let fe={globes:1,ceiling:1,stairs:1,film:1,open:1,exposure:1,throws:1.2,shown:0,shine:1,polish:0,left:0,right:0},Pe={...fe},Xe={lamp:new he,curtain:new he,carpet:new he,wood:new he,wall:new he},Et={lamp:new he,curtain:new he,carpet:new he,wood:new he,wall:new he},aa=!0,ya=null,Ea=()=>m.film==="none"?"house":(m.film==="player"?ya??!0:m.moving)?"film":"show",Za="classic",oa="house";function Ka(n,M=!1){let T=E0[n];if(T){Za=n;for(let N of["lamp","curtain","carpet","wood","wall"])Et[N].set(T[N]),M&&Xe[N].copy(Et[N]);I=!0}}function za(n,M=!1){oa=n,Object.assign(Pe,n==="house"?{globes:1,ceiling:1,stairs:1,film:1,exposure:1,throws:1.2,shine:1.2}:n==="film"?{globes:.045,ceiling:0,stairs:.4,film:1.15,exposure:1.35,throws:4.6,shine:2.8}:{globes:.45,ceiling:.22,stairs:1,film:1.1,exposure:1.15,throws:2.4,shine:1.9}),M&&Object.assign(fe,Pe),I=!0}Ka("classic",!0),za("house",!0);let W={at:new Y,yaw:0,pitch:0,fov:50},gr={yaw:0,pitch:0},pe=null,et=-1,St=(n,M,T)=>{let N=new Y(...M).sub(new Y(...n)).normalize();return{at:new Y(...n),yaw:Math.atan2(-N.x,-N.z),pitch:Math.asin(N.y),fov:T}},Ke=[],Lt=[!1,!1],ka=-1,pt=n=>n?"right":"left",Dt=(n,M,T=!1)=>{Pe[pt(n)]=M?1:0,T&&(fe[pt(n)]=Pe[pt(n)]),I=!0};function Qa(){for(let n of[0,1]){let M=Math.hypot(W.at.x-(n?B.x:-B.x),W.at.z-B.z);M<1.9&&!Pe[pt(n)]?(Lt[n]=!0,Dt(n,!0)):M>2.6&&Lt[n]&&(Lt[n]=!1,Dt(n,!1))}}function Ta(n,M=!1){Ke.length=0;let T=W.at.z>se.back,N=n.at.z>se.back;if(!M&&T!==N){let S=Math.sign((N?n:W).at.x)||1,G=S>0?1:0,ae=(re,xe)=>({...St([S*B.x,3.35,re],xe,60)});Pe[pt(G)]||(Lt[G]=!0,Dt(G,!0)),ka=G;let oe=[S*B.x,3.35,14],le=Math.abs((N?n:W).at.x)>Ce.x1;N?(Ke.push(ae(6.9,[S*B.x,3.2,14])),le&&Ke.push(St(oe,[S*9,3.3,14.1],62))):(le&&Ke.push(St(oe,[S*B.x,3.2,8],62)),Ke.push(ae(8.9,[S*B.x*.7,2.8,-4]))),Ke.push(n),Ra(Ke.shift())}else Ra(n,M)}function Ra(n,M=!1){if(M)W.at.copy(n.at),W.yaw=n.yaw,W.pitch=n.pitch,W.fov=n.fov,pe=null;else{let T=((n.yaw-W.yaw)%6.28319+9.42478)%6.28319-3.14159,N=W.at.distanceTo(n.at);pe={from:{at:W.at.clone(),yaw:W.yaw,pitch:W.pitch,fov:W.fov},to:{...n,yaw:W.yaw+T},t:0,long:.7+.13*N,lift:Math.min(.6,N*.09)}}I=!0}let It=16/9,k0=n=>It<1.5?Math.min(92,2*Math.atan(Math.tan(n*Math.PI/360)*Math.min(2.2,1.5/It))*180/Math.PI):n,At={x:0,y:0},ra={x:0,y:0},zt=Fo(),Ja=0,sa=0,Bt=!0,Ft=!0;function Ma(n){Ja=n,Bt&&(me+=n),Pe.shown=m.film==="none"?0:1;let M=1-Math.exp(-n*2.6),T=1-Math.exp(-n*(Pe.globes<fe.globes?.95:1.5));aa&&oa!==Ea()&&za(Ea());let N=zt.advance(n,!!Ge&&ya===!0,Bt);for(let S of Object.keys(fe)){let G=Pe[S]-fe[S];Math.abs(G)>.001?(fe[S]+=S==="left"||S==="right"?Math.sign(G)*Math.min(Math.abs(G),n*(.25+1.5*Math.sqrt(Math.min(Math.abs(G),1.02-Math.abs(G))))):S==="open"?Math.sign(G)*Math.min(Math.abs(G),n*.3):G*(S==="shown"||S==="polish"?M:T),N=!0):fe[S]=Pe[S]}for(let S of Object.keys(Xe))Math.abs(Xe[S].r-Et[S].r)+Math.abs(Xe[S].g-Et[S].g)+Math.abs(Xe[S].b-Et[S].b)>5e-4?(Xe[S].lerp(Et[S],M),N=!0):Xe[S].copy(Et[S]);for(let S of["x","y"]){let G=ra[S]-At[S];Math.abs(G)>.001?(At[S]+=G*(1-Math.exp(-n*6)),N=!0):At[S]=ra[S]}if(pe){pe.t=Math.min(1,pe.t+n/pe.long);let S=pe.t*pe.t*pe.t*(pe.t*(pe.t*6-15)+10);if(W.at.lerpVectors(pe.from.at,pe.to.at,S),W.at.y+=Math.sin(S*Math.PI)*pe.lift,W.yaw=pe.from.yaw+(pe.to.yaw-pe.from.yaw)*S,W.pitch=pe.from.pitch+(pe.to.pitch-pe.from.pitch)*S,W.fov=pe.from.fov+(pe.to.fov-pe.from.fov)*S,pe.t>=1){pe=null;let G=Ke.shift();G?Ra(G):ka>=0&&(Qa(),ka=-1)}N=!0}return N}let eo=new He,na=new ko;function to(n=null){let M=y.shared,T=Xe.lamp;if(M.lampTone.value.copy(T),M.curtainTone.value.copy(Xe.curtain),M.globes.value=28*fe.globes,M.ceilingLamps.value=720*fe.ceiling,M.stairs.value=7*fe.stairs,M.filmGain.value=.92*fe.film*fe.shown*Math.min(1,fe.open*1.4),M.shine.value=fe.shine,h.shared.polish.value=fe.polish,M.hall.value=28*(.3+.7*fe.globes),M.doors.value.set(fe.left,fe.right),s.swing(0,fe.left),s.swing(1,fe.right),M.fill.value=.045*fe.ceiling,M.filmThrow.value=.55*fe.throws,h.finish(Xe),h.curtain(fe.open),h.picture(fe.shown),H.shared.woodTone.value.copy(Xe.wood),h.shared.time.value=H.shared.time.value=v.air.time.value=me,v.air.gain.value=1*M.filmGain.value,v.air.grain.value=me*7.3%1,v.final.exposure.value=1.2*fe.exposure,Q&&We(),y.update(Ft),Ft=!1,r.position.copy(W.at),r.rotation.set(W.pitch,W.yaw,0,"YXZ"),r.fov=k0(W.fov),r.aspect=It,Ge&&zt.place(r,W,At),r.updateMatrixWorld(),r.updateProjectionMatrix(),!n&&!i.still){let S=r.projectionMatrix.elements;S[5]*=_t,S[8]=At.x,S[9]=(1+At.y)*_t-1,r.projectionMatrixInverse.copy(r.projectionMatrix).invert()}na.setFromProjectionMatrix(eo.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse));let N=jt.h*r.projectionMatrix.elements[5]*.5;h.fit(r.position,na,N,-Math.cos(r.rotation.y)),s.fit(na),z0(N),a.setRenderTarget(v.main),a.clear(),b?.draw(),w.children.length&&a.render(w,r),v.finish(r,n)}j.visible=t("seats");let Ge=null,Gt=0,Pa="",Ha=!1,ao=null,_t=1;function T0(n,M,T){let N=T?M:Math.min(M,ao?.clientHeight||M);(It!==n/N||_t!==N/M)&&(I=!0),It=n/N,_t=N/M}let ia=new ha,ca=new He,la=new He,R0=["position","left","top","width","height","transform-origin","transform"],qa=null;function oo(n,M=!1){if(!Se[n])return;Ge&&n%10!==4&&n%10!==5&&(n=Math.floor(n/10)*10+4);let T=Se[n];et=n,zt.center(),Ta(St([T.x,T.y+1.18,T.z-.3],[T.x*.25,3.3,X.z],62),M||!!Ge||!Bt)}function ro(n){if(n===Ge||u&&n)return;if(qa?.(),qa=null,Ge=n,ao=n?.closest(".asi-screen")??null,zt.detach(),Gt=0,Pa="",Ha=!1,I=!0,!n){m.film==="player"&&m.show("none");return}let M=R0.map(S=>[S,n.style.getPropertyValue(S),n.style.getPropertyPriority(S)]),T=n.getAttribute("data-hidden"),N=n.hasAttribute("data-corner");qa=()=>{for(let[S,G,ae]of M)n.style.setProperty(S,G,ae);n.toggleAttribute("data-corner",N),T===null?n.removeAttribute("data-hidden"):n.setAttribute("data-hidden",T)},m.film!=="player"&&m.show("player"),fe.open=Pe.open=1,oo(et<0?24:et,!0)}function so(){let n=Ge;if(!n)return;let M=e.clientWidth,T=e.clientHeight,{half:N,low:S,high:G,z:ae}=X;ca.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse);let oe=[[-N,G],[N,G],[N,S],[-N,S]].map(([Fe,ht])=>(ia.set(Fe,ht,ae,1).applyMatrix4(ca),[ia.x,ia.y,ia.w])),le=oe.some(([Fe,ht,xt])=>xt<.4||Math.abs(Fe)>xt||ht>xt||ht<(1-2*_t)*xt);n.hasAttribute("data-corner")!==le&&n.toggleAttribute("data-corner",le);let re=!M||!T||fe.open<.995;if(!re&&!le){let Fe=0;for(let ht=0;ht<9;ht++)for(let xt=0;xt<6;xt++){if(Wt.set(-N+N*ht/4,S+(G-S)*xt/5,ae),dt.origin.copy(r.position),dt.direction.copy(Wt).sub(r.position).normalize(),W.at.z>B.z){let ma=(W.at.z-B.z)/(W.at.z-ae),pa=W.at.x+(Wt.x-W.at.x)*ma,Na=W.at.y+(Wt.y-W.at.y)*ma-Ze(se.back);if(Math.abs(Math.abs(pa)-B.x)>B.half-.06||Na>B.high||fe[pt(pa>0?1:0)]<.98){Fe++;continue}}fo.some((ma,pa)=>pa!==et&&ma.some(Na=>dt.intersectsBox(Na)))&&Fe++}re=Fe>2}if(Ha!==re&&(Ha=re,I=!0),n.hasAttribute("data-hidden")!==re&&n.toggleAttribute("data-hidden",re),re||le)return;let xe=Math.hypot((oe[1][0]/oe[1][2]-oe[0][0]/oe[0][2])*M/2,(oe[1][1]/oe[1][2]-oe[0][1]/oe[0][2])*T/2);(!Gt||!pe&&!zt.moving&&Math.abs(xe/Gt-1)>.2)&&(Gt=Math.max(640,Math.min(2560,Math.round(xe/160)*160)));let de=Gt,ke=de*9/16;la.set(2*N/de,0,0,-N,0,-(G-S)/ke,0,G,0,0,0,ae,0,0,0,1),ca.multiply(la),la.set(M/2,0,0,M/2,0,-T/2,0,T/2,0,0,0,0,0,0,0,1);let we=la.multiply(ca).elements;we[8]=we[9]=we[11]=we[14]=we[2]=we[6]=0,we[10]=1;let kt=`matrix3d(${we.map(Fe=>+Fe.toPrecision(9)).join(",")})`;(kt!==Pa||!n.style.transform)&&(Pa=kt,Object.assign(n.style,{position:"absolute",left:"0",top:"0",width:de+"px",height:ke+"px",transformOrigin:"0 0",transform:kt}))}let jt={w:0,h:0};function Sa(n){let M=e.clientWidth||1280,T=e.clientHeight||720,N=M*T*Math.min(devicePixelRatio,2)**2,S=o?Math.min(1,Math.sqrt(9e5/(M*T))):Math.min(Math.min(devicePixelRatio,2),Math.sqrt(p.budget/(M*T))),G=n?.w??Math.max(1,Math.round(M*S)),ae=n?.h??Math.max(1,Math.round(T*S));return T0(n?G:M,n?ae:T,!!n||!!i.still),(G!==jt.w||ae!==jt.h)&&(jt={w:G,h:ae},a.setPixelRatio(1),a.setSize(G,ae,!1),v.resize(G,ae),I=!0),N}let fa=!1,La=0;function no(n){if(!fa)return;if(La=requestAnimationFrame(no),!f||document.hidden){sa=n,b?.reset();return}let M=Math.min(.1,(n-sa)/1e3);sa=n,Aa+=M;let T=Sa(),N=Ma(M),S=ta();aa&&oa!==Ea()&&(I=!0);let G=N||S||I;if(!G&&n-lo<9.5)return;let ae=(Ft=m.update(Aa)||Ft)||G||Fa||b?.active()||Bt&&C.some(oe=>M0.has(oe.cover));Aa=0,!(!ae&&io++>2)&&(ae&&(io=0),I=Fa=!1,lo=n,p.begin(T),to(),p.end(),so(),co++)}let io=0,co=0,Aa=0,lo=0,Fa=!1,M0=new Set(["psychedelic","galaxy","tech","neon","hologram","living-lava","disco","miami","pastel-cloud-ombre","pastel-watercolor","pastel-aurora-silk","yarn-self-knitting","yarn-granny-square","yarn-rainbow-loom","felt-embroidered-stars","liquid-mercury","bioluminescent-coral","audio-eq-velvet","alien-goo","crt-scanline","hairy-fur","arcade-90s-carpet","iridescent-soap-bubble"]),dt=new zo,Wt=new Y,P0=Se.map(n=>new at(new Y(n.x-.46,n.y,n.z-.72),new Y(n.x+.46,n.y+1.2,n.z+.2))),fo=Se.map(n=>[new at(new Y(n.x-.46,n.y,n.z-.72),new Y(n.x+.46,n.y+.66,n.z+.05)),new at(new Y(n.x-.4,n.y+.3,n.z-.12),new Y(n.x+.4,n.y+1.16,n.z+.18))]);function mo(n,M){let T=new Y(n*2-1,1-M*2,.5).unproject(r);dt.origin.copy(r.position),dt.direction.copy(T.sub(r.position)).normalize();let N=1/0,S=-1;return P0.forEach((G,ae)=>{if(!(ae===et||!dt.intersectsBox(G)))for(let oe of fo[ae]){let le=dt.intersectBox(oe,Wt);if(le){let re=le.distanceToSquared(dt.origin);re<N&&(N=re,S=ae)}}}),S}async function H0(n,M,{from:T=-1,at_once:N=!1,slow:S=.07,glow:G=!0}={}){let ae=n.map(re=>{let xe=C[re],de=xe.next?.outfit??xe,ke={cover:M.cover??de.cover,shade:"cover"in M?M.shade:de.shade,color:M.color??de.color,shape:M.shape??de.shape};return{id:re,o:ke}}),oe=new Map(ae.map(re=>[A(re.o),re.o]));await Promise.all([...oe].map(async([re,xe])=>{let de=await J(xe);L.set(re,de)}));let le=Se[T>=0?T:n[0]];for(let{id:re,o:xe}of ae){let de=C[re],ke=Se[re],we=N?0:Math.hypot(ke.x-le.x,ke.z-le.z)*S;N?(Object.assign(de,{shade:void 0,...xe}),de.tone=Ya(de),de.from.copy(de.tone),de.at=-9,de.next=void 0,de.fold=0,Q=!0):(de.next={outfit:xe,at:me+we,done:!1},G&&(de.wave=me+we))}I=!0}let q0=(async()=>{if(await Promise.all([y.ready,y.warm(),m.warm(),v.warm()]),u)return;let n=J(K({}));a.setRenderTarget(v.main);let[M]=await Promise.all([n,h.ready(),a.compileAsync(h.group,r,w),a.compileAsync(s.group,r,w)]);u||(L.set(A(K({})),M),We(),await a.compileAsync(j,r,w),!u&&(ta(),Sa(),m.update(0),et<0&&Ta(St(ea.center.at,ea.center.look,ea.center.fov),!0),f=!0))})();return{get disposed(){return u},get scene(){return w},bindGuests(n){if(u||b)throw new Error("Classic room unavailable");return b=n,()=>{b===n&&(b=null,I=!0)}},ready:q0,renderer:a,film:m,seats:C,places:Se,covers:v0,themes:E0,views:ea,shapes:t0,pacer:p,camera:r,viewProjection:eo.elements,dress:H0,theme:Ka,pick:mo,doors(n,M,T=!1){for(let N of n==="both"?[0,1]:[n])Lt[N]=!1,Dt(N,M,T)},doorOpen:n=>Pe[pt(n)]>.5,pickDoor(n,M){let T=new Y(n*2-1,1-M*2,.5).unproject(r).sub(r.position),N=(B.z-r.position.z)/T.z;if(!(N>0))return-1;let S=r.position.x+T.x*N,G=r.position.y+T.y*N-Ze(se.back);return Math.abs(Math.abs(S)-B.x)<B.half&&G>0&&G<B.high&&mo(n,M)<0?S>0?1:0:-1},velvet(n){h.shared.velvet.value!==n&&(I=!0),h.shared.velvet.value=n,Fa=!0},lamps(n,M=!1){if(aa=n==="auto",n==="auto"){I=!0;return}za(n,M)},get lampsFollow(){return aa},playing(n){ya=n,I=!0},floor(n){Pe.polish=n==="stone"?1:0,I=!0},get floorName(){return Pe.polish?"stone":"carpet"},prepare:J,projector:Oe,get themeName(){return Za},get lampsName(){return oa},get sitting(){return et},get frames(){return co},get pixels(){return jt},curtain(n,M=!1){Pe.open=n?1:0,M&&(fe.open=Pe.open),I=!0},player:ro,choose(n){be=new Set(n),I=!0},point(n){n!==ie&&(ie=n,I=!0)},pop(n,M,T,N){let S=Se[n];H.pop(M-S.x+.414,T-S.y,N-S.z),I=!0},go(n,M=!1){let T=ea[n];Ge||!T||(et=-1,T.side!==void 0&&(Lt[T.side]=!0,Dt(T.side,!0,M)),Ta(St(T.at,T.look,T.fov),M))},sit:oo,look(n,M){if(!Number.isFinite(n+M)||!n&&!M)return;Ge&&zt.look(),pe=null,Ke.length=0;let T=W.fov/50;W.yaw+=n*T,W.pitch=Math.max(-1.2,Math.min(1.1,W.pitch+M*T)),I=!0},zoom(n){n>0&&(Ge&&zt.look(),W.fov=Math.max(Ge?24:16,Math.min(78,W.fov*n)),I=!0)},walk(n,M,T){if(Ge)return;pe=null,Ke.length=0,et=-1;let N=Math.sin(W.yaw),S=Math.cos(W.yaw),G=(de,ke)=>{let we=Math.abs(de);return we<5.9&&ke>-8.1&&ke<7.8||Math.abs(we-B.x)<.42&&ke>7.7&&ke<9&&fe[pt(de>0?1:0)]>.55||we>Ce.x0+.4&&we<Ce.x1-.4&&ke>Ce.z0+.35&&ke<Ce.z1-.45||we>Ce.x0+.4&&we<Ce.x2-.5&&ke>Ce.turn+.4&&ke<Ce.z1-.45},ae=W.at.x-N*n+S*M,oe=W.at.z-S*n-N*M;G(ae,oe)?(W.at.x=ae,W.at.z=oe):G(ae,W.at.z)?W.at.x=ae:G(W.at.x,oe)&&(W.at.z=oe);let le=W.at.z>7.8,re=le?Ze(7.8)+1.25:ue.rise*Math.max(0,Math.min(5,(W.at.z-ue.first)/ue.pitch))+1.25,xe=le?W.at.z<9?3.75:Ce.top-.45:Math.min(qo(W.at.z),Math.abs(Math.abs(W.at.x)-B.x)<.5?3.75+Math.max(0,7.4-W.at.z):99);W.at.y=Math.max(re,Math.min(xe,W.at.y+T)),Qa(),I=!0},cover(n,M){ra.x=n,ra.y=-M,I=!0},sound(n){H.shared.audio.value=n},part(n,M){n==="seats"?j.visible=M:n==="beam"?v.haze=M:n==="glow"?v.glow=M:h.parts[n]&&(h.parts[n].visible=M),I=!0},calm(n){Bt=!n,I=!0},start(){!fa&&!u&&(fa=!0,I=!0,sa=performance.now(),La=requestAnimationFrame(no))},stop(){fa=!1,b?.reset(),cancelAnimationFrame(La)},still(n,M,T=0){!f||u||(Sa({w:n,h:M}),Ma(T),ta(),Ft=m.update(T)||Ft,to(),so())},settle(n){for(let M=0;M<n;M+=.05)Ma(.05),ta(),Q&&We()},lookOf:wa,get drawn(){return yt},dispose(){if(!u){u=!0,this.stop(),b?.dispose(),ro(null);for(let n of z.values())for(let M of n.levels)M.mesh.geometry.dispose(),M.depth.geometry.dispose(),M.own.forEach(T=>T.dispose());H.dispose(),h.dispose(),s.dispose(),l.dispose(),y.dispose(),m.dispose(),v.dispose(),x.dispose(),P.dispose(),$.dispose(),D.forEach(n=>n.dispose()),p.dispose(),a.dispose(),a.forceContextLoss()}}}}export{qs as createClassicCinema,E0 as themes,ea as views};
