import{A as Z,Aa as Ce,Ba as Se,C as pa,Ca as Ye,D as ut,Da as it,Ea as ct,F as da,Fa as So,G as go,Ga as Lo,H as qe,J as bt,K as he,L as Fa,M as at,N as ha,O as wo,P as Ne,Q as yo,R as jt,S as Eo,T as ye,U as $t,V as Na,W as xa,X as zo,Y as ko,Z as To,_ as $a,a as mo,aa as ot,b as Rt,ba as Ro,ca as ze,da as vt,ea as Mo,fa as rt,g as po,ga as Po,h as ho,ha as Ho,i as dt,j as Aa,ja as se,k as Oe,ka as ue,l as Ze,la as st,ma as Ca,n as xo,na as oe,o as ht,oa as nt,p as uo,pa as _e,q as bo,qa as ge,ra as Ge,s as ma,sa as Xe,ta as qo,u as vo,ua as Mt,va as Oa,w as Ee,wa as Ve,xa as $e,y as xt,ya as Wt,za as B}from"./classic-core.js?v=89ac8f540a53d578";var P0=["none","orbit","neon","aurora","fireworks","video","player"],H0=`precision highp float;precision highp int;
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
}`;function Ao(e,i){let b=i?960:1920,f=Math.round(b*9/16),v=new ut(b,f,{type:ht,depthBuffer:!1,generateMipmaps:!0,minFilter:Ze,magFilter:Oe});v.texture.anisotropy=8;let r=new ze({glslVersion:Ee,depthTest:!1,depthWrite:!1,fragmentShader:H0,vertexShader:"precision highp float;in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}",uniforms:{time:{value:0},which:{value:0},shown:{value:1},video:{value:null},fit:{value:new xt(1,1)},zones:{value:Array.from({length:8},()=>new Z)}}}),t=new ye(new ot(2,2),r),a=new vt;t.frustumCulled=!1;let h=new Float32Array(24),m=!1,g=0,n="none",l=null,c=!0,w=0;return{texture:v.texture,width:b,get film(){return n},get moving(){return n==="video"?!!l&&!l.paused:n==="player"?m||g>0:n!=="none"},show(p){n=p,m=!1,r.uniforms.which.value=P0.indexOf(p),c=!0},video(p){l=p,r.uniforms.video.value?.dispose();let u=new ko(p);u.colorSpace=ma,u.minFilter=u.magFilter=Oe,u.generateMipmaps=!1,r.uniforms.video.value=u,this.show("video")},glow(p){for(let u=0;u<24;u++)h[u]=p[6+u];n!=="player"&&this.show("player"),g=1.2},mirror(p){this.video(p),n="player",m=!0},bright(p){r.uniforms.shown.value!==p&&(r.uniforms.shown.value=p,c=!0)},update(p){if(!c&&!this.moving)return!1;if(w+=p,r.uniforms.time.value=w,g>0){let u=r.uniforms.zones.value,d=1-Math.exp(-Math.max(p,.001)*9);g-=p,u.forEach((o,x)=>{o.x+=(h[x*3]-o.x)*d,o.y+=(h[x*3+1]-o.y)*d,o.z+=(h[x*3+2]-o.z)*d})}if(l){let u=(l.videoWidth||16)/(l.videoHeight||9)/(b/f);r.uniforms.fit.value.set(Math.min(1,u),Math.min(1,1/u))}return e.setRenderTarget(v),e.render(t,a),c=!1,!0},warm(){let p=e.getRenderTarget();e.setRenderTarget(v);let u=e.compileAsync(t,a);return e.setRenderTarget(p),u},seek(p){w=p,c=!0},dispose(){v.dispose(),r.uniforms.video.value?.dispose(),r.dispose(),t.geometry.dispose()}}}var Fo="ABCDEF",Pt=1024,Ct={top:448,step:170,high:160};function No(){let e=document.createElement("canvas");e.width=e.height=Pt;let i=e.getContext("2d");i.fillStyle="#000",i.fillRect(0,0,Pt,Pt),i.fillStyle="#fff",i.textAlign="center",i.textBaseline="middle";let b='Didot, "Bodoni MT", "Playfair Display", Georgia, "Times New Roman", serif',f=(t,a,h,m,g,n=b,l="400")=>{do i.font=`${l} ${m}px ${n}`,m-=2;while(i.measureText(t).width>g&&m>8);i.fillText(t,a,h)};Se.forEach((t,a)=>f(t.label,(a%10+.5)*102.4,(Math.floor(a/10)+.5)*51.2+2,44,88,b,"600"));for(let t=0;t<6;t++)f(Fo[t],t*128+64,380,118,110,b,"600");i.save(),i.translate(752,312),i.lineCap=i.lineJoin="round",i.strokeStyle="#fff",i.fillRect(150,18,62,96),i.globalCompositeOperation="destination-out",i.fillStyle="#000",i.globalCompositeOperation="source-over",i.beginPath(),i.arc(116,30,10,0,7),i.fillStyle="#fff",i.fill();let v=(t,...a)=>{i.lineWidth=t,i.beginPath(),i.moveTo(a[0],a[1]);for(let h=2;h<a.length;h+=2)i.lineTo(a[h],a[h+1]);i.stroke()};v(15,107,50,96,72),v(9,108,48,126,60,140,54),v(9,104,48,86,50,76,64),v(10,98,74,114,86,112,108),v(10,94,74,82,92,62,94),i.restore(),[["AMBER TIDE","The sea remembers every sunset"],["A RING OF SALT","One planet. One keeper."],["LAST CURTAIN CALL","Tonight, the house is full"]].forEach(([t,a],h)=>{let m=Ct.top+h*Ct.step;f(t.split("").join("\u200A"),512,m+58,96,960),f(a,512,m+130,40,900,"Georgia, serif","italic 400")});let r=new To(e);return r.flipY=!1,r.colorSpace=ma,r.anisotropy=8,r.generateMipmaps=!0,r.minFilter=Ze,r}var De={brass:0,plate:1,letter:2,exit:3,bulb:4,shell:5,black:6};function q0(){let e=[],i=[],b=[],f=[],v=[],r=(n,l,c,w,p)=>(e.push(n.x,n.y,n.z),i.push(l.x,l.y,l.z),b.push(c,w),f.push(p),e.length/3-1),t=n=>new Z(...n),a=new Z(0,1,0),h=(n,l,c,w,p,u,d,o,x,y=De.brass,z=.004)=>{let R=t(n),P=t(l),N=P.clone().cross(c).normalize(),H=[],D=E=>{let T=[],A=Math.max(.001,u-E);for(let[V,j,W]of[[1,-1,-90],[1,1,0],[-1,1,90],[-1,-1,180]])for(let Q=0;Q<=5;Q++){let J=(W+Q*18)*Math.PI/180;T.push([V*(w/2-u)+A*Math.cos(J),j*(p/2-u)+A*Math.sin(J),Math.cos(J),Math.sin(J)])}return T},O=(E,T,A,V)=>{let j=D(E).map(([W,Q,J,L])=>r(R.clone().addScaledVector(P,W).addScaledVector(c,Q).addScaledVector(N,T),P.clone().multiplyScalar(J*A).addScaledVector(c,L*A).addScaledVector(N,1-A).normalize(),(x[0]+x[2]*(W/w+.5))/Pt,(x[1]+x[3]*(.5-Q/p))/Pt,V));return H.push([E,T,[]]),j},F=(E,T)=>{let A=E.length;for(let V=0;V<A;V++){let j=(V+1)%A;v.push(E[V],E[j],T[V],T[V],E[j],T[j])}};F(O(0,0,1,y),O(0,d-z*.6,1,y)),F(O(0,d-z*.6,.75,y),O(z*.5,d,.3,y)),F(O(z*.5,d,.2,y),O(z,d-z*.25,-.2,y));let Y=O(z,d-z*.25,0,o),C=r(R.clone().addScaledVector(N,d-z*.25),N,(x[0]+x[2]/2)/Pt,(x[1]+x[3]/2)/Pt,o);Y.forEach((E,T)=>v.push(C,E,Y[(T+1)%Y.length]))},m=new Z(0,1,.13).normalize();Se.forEach((n,l)=>{if(h([n.x,n.y+.95,n.z+.1475],[1,0,0],m,.082,.04,.012,.006,De.plate,[l%10*102.4,Math.floor(l/10)*51.2,102.4,51.2]),Math.abs(n.x)>3&&Math.abs(n.x)<3.3){let c=Math.sign(n.x),w=Fo.indexOf(n.label[0]);h([c*(Math.abs(n.x)+.549),n.y+.4,n.z-.33],[0,0,-c],a,.088,.088,.012,.012,De.letter,[w*128,312,128,128],De.brass,.006)}});for(let n of[-1,1])h([n*B.x,Ye(se.back)+B.high+.35,se.back-.005],[-1,0,0],a,.4,.2,.012,.055,De.exit,[768,312,256,128],De.brass,.01);for(let n=0;n<11;n++){let l=(n-5)*.74,c=new Z(l,ge.high,ge.front-.2),w=28,p=8,u=e.length/3,d=(z,R)=>{let P=z/w*Math.PI,N=R/p*Math.PI*.5,H=.082*(1+.11*Math.abs(Math.sin(P*5.5))*Math.cos(N));return new Z(Math.cos(P)*Math.cos(N)*H,Math.sin(N)*H*.95,Math.sin(P)*Math.cos(N)*H*.9)};for(let z=0;z<=p;z++)for(let R=0;R<=w;R++){let P=d(R,z),N=d(R+.5,z).sub(d(R-.5,z)).cross(d(R,z+.5).sub(d(R,z-.5))).normalize();N.dot(P)<0&&N.negate(),r(P.add(c),N,R/w,z/p,De.shell)}for(let z=0;z<p;z++)for(let R=0;R<w;R++){let P=u+z*(w+1)+R,N=P+w+1;v.push(P,P+1,N,N,P+1,N+1)}let o=new Ro(.026,14,10),x=e.length/3,y=o.attributes.position;for(let z=0;z<y.count;z++)r(new Z().fromBufferAttribute(y,z).add(c).add(new Z(0,.034,.008)),new Z().fromBufferAttribute(o.attributes.normal,z),0,0,De.bulb);for(let z of o.index.array)v.push(x+z);o.dispose()}let g=new jt;return g.setAttribute("position",new Ne(e,3)),g.setAttribute("normal",new Ne(i,3)),g.setAttribute("uv",new Ne(b,2)),g.setAttribute("kind",new Ne(f,1)),g.setIndex(v),g}function $o(e){let i=new ze({name:"fittings",glslVersion:Ee,uniforms:e,side:Rt,vertexShader:"precision highp float;in vec3 position,normal;in vec2 uv;in float kind;uniform mat4 projectionMatrix,viewMatrix;centroid out vec3 world,axis;centroid out vec2 at;flat out float what;void main(){world=position;axis=normal;at=uv;what=kind;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:it(`precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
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
}`)}),b=new ye(q0(),i);return b.frustumCulled=!1,b.matrixAutoUpdate=!1,b.name="fittings",b.renderOrder=.15,{mesh:b,dispose(){b.geometry.dispose(),i.dispose()}}}var Co=7.7,Va=.15,Da=`
uniform highp sampler2DArray sheets;
vec3 onSheet(float s,float y,vec2 sheet){return vec3((s+${Va})*sheet.y,y/${Co},sheet.x);}
float foldAt(float s,float y,vec2 sheet){return textureLod(sheets,onSheet(s,y,sheet),0.).r;}
`;function Oo(e,i,b,f){let v=!1,r=f?512:1024,t=96,a=new da(r,t,b.length,{depthBuffer:!1,type:ht,generateMipmaps:!0,minFilter:Ze,magFilter:Oe,anisotropy:8}),h=new ze({name:"sheets",glslVersion:Ee,depthTest:!1,depthWrite:!1,uniforms:{bay:{value:new xt}},vertexShader:"in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}",fragmentShader:`precision highp float;in vec2 uv;out vec4 pixel;uniform vec2 bay;${i}
void main(){float s=uv.x*(bay.x+${2*Va})-${Va},y=uv.y*${Co};
pixel=vec4(fold(s,y,bay.y),(fold(s+.003,y,bay.y)-fold(s-.003,y,bay.y))/.006,(fold(s,y+.02,bay.y)-fold(s,y-.02,bay.y))/.04,1.);}`}),m=new ye(new ot(2,2),h),g=new vt;return m.frustumCulled=!1,{texture:a.texture,async draw(){let n=e.getRenderTarget();e.setRenderTarget(a);let l=e.compileAsync(m,g);if(e.setRenderTarget(n),await l,v){h.dispose(),m.geometry.dispose();return}let c=e.getRenderTarget();a.texture.generateMipmaps=!1,b.forEach((w,p)=>{h.uniforms.bay.value.set(w[0],w[1]),p===b.length-1&&(a.texture.generateMipmaps=!0),e.setRenderTarget(a,p),e.render(m,g)}),e.setRenderTarget(c),h.dispose(),m.geometry.dispose()},dispose(){v=!0,a.dispose()}}}var Vo=`
uniform sampler2D pile;
vec4 pileAt(vec2 q){vec4 t=texture(pile,q/128.);t.yz=t.yz*2.-1.;return t;}
`;function Do(){let b=new Uint8Array(1048576),f=[0,1].map(t=>{let a=91+t*17;return Float32Array.from({length:16384},()=>(a=a*16807%2147483647)/2147483647)}),v=(t,a,h)=>{let m=Math.floor(a),g=Math.floor(h),n=a-m,l=h-g,c=n*n*(3-2*n),w=l*l*(3-2*l),p=127,u=(d,o)=>t[(o&p)*128+(d&p)];return(u(m,g)*(1-c)+u(m+1,g)*c)*(1-w)+(u(m,g+1)*(1-c)+u(m+1,g+1)*c)*w};for(let t=0;t<512;t++)for(let a=0;a<512;a++){let h=(a+.5)/4,m=(t+.5)/4,g=v(f[0],h,m);b.set([g*255,(.5+.5*(v(f[0],h+.25,m)-g))*255,(.5+.5*(v(f[0],h,m+.25)-g))*255,v(f[1],h,m)*255],(t*512+a)*4)}let r=new $t(b,512,512);return r.wrapS=r.wrapT=dt,r.generateMipmaps=!0,r.minFilter=Ze,r.magFilter=Oe,r.anisotropy=8,r.needsUpdate=!0,r}function Io(e,i,b){let f=new bt,v=i.length,r=b.map(([a,h])=>{let m=new ot(1,1,a,h).translate(.5,.5,0),g=[];for(let d=0;d<a;d++)for(let o=0;o<h;o++){let x=o*(a+1)+d,y=x+a+1;g.push(x,y,x+1,y,y+1,x+1)}let n=[];for(let d=a-1;d>=0;d--)n.push(...g.slice(d*h*6,(d+1)*h*6));let l=[g,n].map(d=>new ha(new Uint16Array(d),1)),c=()=>new Na(new Float32Array(v*4),4),w={bay:c(),look:c(),sheet:new Na(new Float32Array(v*2),2)},p=new rt;p.setAttribute("position",m.attributes.position),p.setIndex(l[0]);for(let[d,o]of Object.entries(w))p.setAttribute(d,o);let u=new ye(p,e);return u.frustumCulled=!1,u.matrixAutoUpdate=!1,f.add(u),{m:u,g:p,a:w,order:l,ids:""}}),t=new Z;return{group:f,fit(a,h,m,g){let n=i.map((c,w)=>({i:w,d:c.box.distanceToPoint(a),m:t.copy(c.middle).distanceToSquared(a)})).filter(c=>h.intersectsBox(i[c.i].box)).sort((c,w)=>c.m-w.m),l=b.map(()=>[]);for(let c of n){let w=b.length-1;for(;w>0;w--){let p=i[c.i].bay[1]/b[w][0];if(p*p*6.3*m/Math.max(.3,c.d)<.45)break}l[w].push(c.i)}r.forEach((c,w)=>{let p=l[w],u=p.join();if(c.m.visible=p.length>0,p.length&&c.g.setIndex(c.order[g<0?1:0]),u!==c.ids){c.ids=u,c.g.instanceCount=p.length,p.forEach((d,o)=>{c.a.bay.set(i[d].bay,o*4),c.a.look.set(i[d].look,o*4),c.a.sheet.set(i[d].sheet,o*2)});for(let d of Object.values(c.a))d.needsUpdate=!0}})},dispose(){r.forEach(a=>a.g.dispose())}}}var Ot=`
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
`;var X=e=>e.toFixed(4),q={carpet:0,ceiling:1,wall:2,wood:3,brass:4,black:5,stairs:6,globe:7,lens:8,disc:9,film:10,trim:11,glass:12,platform:13,cove:15},Ie=class{p=[];n=[];m=[];i=[];get count(){return this.p.length/3}box(i,b,f,v,r,t,a,h="xXyYzZ"){let m=[Math.min(i,v),b,f],g=[Math.max(i,v),r,t];for(let n of h){let l="xyz".indexOf(n.toLowerCase()),c=n<"a",w=(l+1)%3,p=(l+2)%3,u=this.count;for(let[d,o]of[[0,0],[1,0],[1,1],[0,1]]){let x=[0,0,0];x[l]=c?g[l]:m[l],x[w]=d?g[w]:m[w],x[p]=o?g[p]:m[p];let y=[0,0,0];y[l]=c?1:-1,this.p.push(...x),this.n.push(...y),this.m.push(a)}this.i.push(...(c?[0,1,2,0,2,3]:[0,2,1,0,3,2]).map(d=>u+d))}return this}sweep(i,b,f,v=!1){for(let r=0;r+1<b.length;r++){let[t,a]=b[r],[h,m]=b[r+1],g=Math.hypot(h-t,m-a)||1,n=(m-a)/g,l=-(h-t)/g,c=this.count,w=i.length;for(let[p,u,d,o,x=1]of i)for(let[y,z]of[[t,a],[h,m]]){this.p.push(p+d*y*x,z,u+o*y*x);let R=Math.hypot(d,o);this.n.push(d/R*n,l,o/R*n),this.m.push(f(r))}for(let p=0;p+1<w+(v?1:0);p++){let u=c+2*(p%w),d=c+2*((p+1)%w);this.i.push(u,u+1,d,d,u+1,d+1)}}return this}lathe(i,b,f,v,r=36){let t=new Z(...b).normalize(),a=new Z(Math.abs(t.y)>.9?1:0,Math.abs(t.y)>.9?0:1,0).cross(t).normalize(),h=t.clone().cross(a),m=this.count,g=f.length;for(let n=0;n<g;n++){let l=f[Math.max(0,n-1)],c=f[Math.min(g-1,n+1)],w=c[0]-l[0],p=c[1]-l[1],u=Math.hypot(w,p)||1;for(let d=0;d<=r;d++){let o=d/r*Math.PI*2,x=Math.cos(o),y=Math.sin(o),[z,R]=f[n];for(let[P,N]of["x","y","z"].entries()){let H=N;this.p.push(i[P]+(a[H]*x+h[H]*y)*z+t[H]*R),this.n.push((a[H]*x+h[H]*y)*(p/u)-t[H]*(w/u))}this.m.push(v)}}for(let n=0;n+1<g;n++)for(let l=0;l<r;l++){let c=m+n*(r+1)+l,w=c+r+1;this.i.push(c,c+1,w,w,c+1,w+1)}return this}tube(i,b,f,v=14){let r=this.count,t=i.map(a=>new Z(...a));for(let a=0;a<t.length;a++){let h=t[Math.min(a+1,t.length-1)].clone().sub(t[Math.max(0,a-1)]).normalize(),m=new Z(0,0,1),g=h.clone().cross(m);for(let n=0;n<=v;n++){let l=n/v*Math.PI*2,c=m.clone().multiplyScalar(Math.cos(l)).addScaledVector(g,Math.sin(l));this.n.push(c.x,c.y,c.z),c.multiplyScalar(b).add(t[a]),this.p.push(c.x,c.y,c.z),this.m.push(f)}}for(let a=0;a+1<t.length;a++)for(let h=0;h<v;h++){let m=r+a*(v+1)+h,g=m+v+1;this.i.push(m,g,m+1,g,g+1,m+1)}return this}done(){let i=new jt;return i.setAttribute("position",new Ne(this.p,3)),i.setAttribute("normal",new Ne(this.n,3)),i.setAttribute("mat",new Ne(this.m,1)),i.setIndex(this.i),i}};function S0(){let e=new Ie,i=se.wall+.2,b=se.front,f=se.back,v=st.from,r=st.to;e.box(-i,0,b,i,0,ue.first+ue.pitch,q.carpet,"Y");let t=[b,...Ge.slice(1,4).map(n=>n-_e.half),f];for(let n=0;n<4;n++){let l=Xe((t[n]+t[n+1])/2);e.box(-i,l,t[n],i,l+.1,t[n+1],q.ceiling,"y");for(let[c,w]of Oa)w>t[n]&&w<t[n+1]&&(L0(e,c,w,l,1.78,1.4),e.lathe([c,l,w],[0,-1,0],[[.4,0],[.4,.01],[.385,.018],[.365,.016],[.355,.007],[.3,.007],[.285,.014],[.25,.03],[.215,.034],[.195,.028],[.188,.014],[.17,.012],[.15,.012]],q.ceiling,48));n&&e.box(-i,l+.06,t[n]-.005,i,l+_e.drop,t[n]+.1,q.ceiling,"z")}e.box(-i,0,b-.1,i,se.top,b,q.wall,"Z");let a=Xe(f),h=Ve.y-.2,m=Ve.y+.2,g=.82;for(let n of[-1,1]){let l=B.x-B.half,c=B.x+B.half,w=Ye(f)+B.high;e.box(n*g,0,f,n*l,a,f+.1,q.wall,"z").box(n*l,w,f,n*c,a,f+.1,q.wall,"z").box(n*l,0,f,n*c,Ye(f),f+.1,q.wall,"z").box(n*c,0,f,n*i,a,f+.1,q.wall,"z")}e.box(-g,0,f,g,h,f+.1,q.wall,"z").box(-g,m,f,g,a,f+.1,q.wall,"z"),e.box(-g,h,f,g,m,f+.5,q.black,"Z");for(let[n,l,c,w]of[[-g-.05,h-.05,g+.05,h],[-g-.05,m,g+.05,m+.05],[-g-.05,h,-g,m],[g,h,g+.05,m]])e.box(n,l,f-.03,c,w,f,q.wood);e.box(-.17,Ve.y-.12,f+.1,.17,Ve.y+.12,f+.4,q.black,"xXyYz"),e.lathe([0,Ve.y,f+.12],[0,0,-1],[[.115,0],[.115,.06],[.106,.07],[.096,.06],[.09,.035]],q.trim),e.lathe([0,Ve.y,f+.08],[0,0,-1],[[.092,0],[.07,.014],[.035,.024],[0,.027]],q.lens);for(let n=1;n<ue.rows;n++){let l=ue.rise*n,c=ue.first+ue.pitch*n,w=n===ue.rows-1?f:c+ue.pitch;e.box(-v,l-ue.rise,c,v,l,w,q.carpet,"xXYz");for(let p of[-1,1])e.box(p*r,l-ue.rise,c,p*i,l,w,q.carpet,"xXYz")}for(let n of[-1,1])for(let[l,c]of Wt.entries())e.box(n*v,c.y-$e.high,c.z,n*r,c.y,l===Wt.length-1?f:c.z+$e.deep,q.carpet,"Yz");for(let n of[-1,1])for(let[l,c]of Wt.entries())if(l%3<2)for(let w of[v,r])e.box(n*w-.004,0,c.z,n*w+.004,c.y,c.z+$e.deep,q.carpet,"xX");return e.done()}function L0(e,i,b,f,v,r){let t=[[0,0],[0,-.012],[-.012,-.03],[-.03,-.036],[-.046,-.03],[-.056,-.016],[-.072,-.013],[-.076,-.02],[-.084,-.02],[-.088,-.012],[-.1,-.01],[-.104,0]];t.slice(1).forEach((a,h)=>{let m=t[h],g=Math.hypot(a[0]-m[0],a[1]-m[1])||1,n=-(a[1]-m[1])/g,l=(a[0]-m[0])/g;for(let[c,w]of[[1,0],[0,1],[-1,0],[0,-1]]){let p=e.count;for(let u of[-1,1])for(let[d,o]of[m,a]){let x=v+d,y=r+d;e.p.push(i+(c?c*x:u*x),f+o,b+(w?w*y:u*y)),e.n.push(c*n,l,w*n),e.m.push(h>=6&&h<=8?q.trim:q.ceiling)}e.i.push(p,p+1,p+2,p+2,p+1,p+3)}})}function A0(){let e=new Ie;Bo(e,ge.half,se.front,ge.front,1.25,ge.high),Bo(e,1.5,ge.front-.02,ge.front+.42,.34,ge.high/2);let i=8,b=7.8/i;for(let f=0;f<i;f++){let v=-3.9+f*b+.05,r=v+b-.1,t=.086,a=ge.high-.122,h=ge.front,m=.012;if(!(Math.abs((v+r)/2)<1.6))for(let[g,n,l]of[[0,m,q.wood],[m+.006,.004,q.brass]]){let c=v+g,w=r-g,p=t+g,u=a-g,d=l===q.brass?.003:m;e.box(c,p,h,w,p+d,h+n,l).box(c,u-d,h,w,u,h+n,l).box(c,p+d,h,c+d,u-d,h+n,l).box(w-d,p+d,h,w,u-d,h+n,l)}}return e.done()}function Bo(e,i,b,f,v,r){let t=[];t.push([i,b,1,0]);for(let h=0;h<=24;h++){let m=h/24*Math.PI/2;t.push([i-v+v*Math.cos(m),f-v+v*Math.sin(m),Math.cos(m),Math.sin(m)])}for(let h=0;h<=24;h++){let m=Math.PI/2+h/24*Math.PI/2;t.push([-i+v+v*Math.cos(m),f-v+v*Math.sin(m),Math.cos(m),Math.sin(m)])}t.push([-i,b,-1,0]),e.sweep(t,[[-.02,0],[.015,0],[.015,.05],[0,.065],[0,r-.1],[.012,r-.09],[.04,r-.075],[.055,r-.045],[.055,r-.02],[.045,r-.005],[.028,r],[-.09,r],[-.1,r-.004]],()=>q.wood);let a=e.count;e.p.push(0,r-.004,(b+f)/2),e.n.push(0,1,0),e.m.push(q.platform);for(let[h,m,g,n]of t)e.p.push(h-g*.1,r-.004,m-n*.1),e.n.push(0,1,0),e.m.push(q.platform);for(let h=1;h<t.length;h++)e.i.push(a,a+h+1,a+h);e.i.push(a,a+1,a+t.length),e.sweep(t,[[-.03,r+4e-4],[-.036,r+4e-4]],()=>q.brass)}function Ht(e){let i=[];for(let[b,f,v]of e){let r=i[i.length-1];if(b==="l"||!r)i.push([f,v]);else for(let t=1;t<=7;t++){let a=t/7*Math.PI/2,h=Math.sin(a),m=1-Math.cos(a);i.push(b==="c"?[r[0]+(f-r[0])*m,r[1]+(v-r[1])*h]:[r[0]+(f-r[0])*h,r[1]+(v-r[1])*m])}}return i}function Ut(e){let i=e.slice(1).map((f,v)=>{let r=f[0]-e[v][0],t=f[1]-e[v][1],a=Math.hypot(r,t)||1;return[t/a,-r/a]}),b=(f,v)=>{if(!v||f[0]*v[0]+f[1]*v[1]<.8)return f;let r=f[0]+v[0],t=f[1]+v[1],a=Math.hypot(r,t);return[r/a,t/a]};return i.map((f,v)=>[b(f,i[v-1]),b(f,i[v+1])])}function F0(e){let i=new Ie,b=.27,f=.4,v=(u,d,o)=>{let x=i.count;u.forEach((y,z)=>{i.p.push(...y),i.n.push(...d[z]),i.m.push(o)}),i.i.push(x,x+1,x+2,x+2,x+1,x+3)},r=(u,d)=>{let o=Ut(u);for(let[x,y,z,R]of[[[0,-b],[f,-b],0,-1],[[f,-b],[f,b],1,0],[[f,b],[0,b],0,1]])o.forEach(([P,N],H)=>{let D=[],O=[];for(let F of[x,y])for(let[Y,C]of[[u[H],P],[u[H+1],N]])D.push([F[0]+(F[0]?Y[0]:0),Y[1],F[1]+Math.sign(F[1])*Y[0]]),O.push([z*C[0],C[1],R*C[0]]);v(D,O,d)})};r(Ht([["l",.05,0],["l",.05,.24],["l",.044,.25],["c",.016,.3],["l",.016,.31],["l",0,.316]]),q.wood),r(Ht([["l",0,.316],["l",.012,.318],["o",.018,.326],["l",.012,.334],["l",0,.336]]),q.brass);let t=e-.86;r(Ht([["l",0,t],["l",.012,t+.002],["o",.02,t+.012],["l",.012,t+.022],["l",0,t+.024]]),q.brass),r([[0,t+.024],[0,t+.2]],q.wood),r(Ht([["l",0,t+.2],["l",.014,t+.202],["l",.014,t+.216],["c",.058,t+.3],["l",.066,t+.3],["l",.066,t+.318],["o",.112,t+.385],["l",.112,t+.4],["l",.122,t+.402],["l",.122,t+.5]]),q.wood),r(Ht([["l",.122,t+.5],["l",.128,t+.502],["o",.134,t+.51],["l",.128,t+.518],["l",.122,t+.52]]),q.brass),r(Ht([["l",.122,t+.52],["c",.165,t+.62],["l",.172,t+.622],["l",.172,e]]),q.wood);let a=.336,h=t;for(let u of[-1,1])v([[0,a,u*b],[0,h,u*b],[f,a,u*b],[f,h,u*b]],Array(4).fill([0,0,u]),q.wood);let m=.062,g=[[a+.07,1.58],[1.72,h-.66],[h-.52,h-.07]],n=[1,0,0],l=(u,d,o,x)=>v([[f,u,o],[f,d,o],[f,u,x],[f,d,x]],Array(4).fill(n),q.wood);l(a,h,-b,-b+m),l(a,h,b-m,b),l(a,g[0][0],-b+m,b-m);for(let u=1;u<g.length;u++)l(g[u-1][1],g[u][0],-b+m,b-m);l(g[2][1],h,-b+m,b-m);let c=[[0,0],[.003,.004],[.007,.006],[.011,.004],[.014,-.002],[.017,-.012],[.022,-.019],[.028,-.022],[.034,-.022],[.034,-.0195],[.04,-.0195],[.04,-.022],[.056,-.022],[.066,-.019],[.082,-.012],[.086,-.0085]],w=new Set([8,9,10]),p=Ut(c);for(let[u,d]of g){p.forEach(([z,R],P)=>{let[N,H]=c[P],[D,O]=c[P+1],F=b-m,Y=w.has(P)?q.brass:q.wood,C=V=>[[u+V,-F+V],[d-V,-F+V],[d-V,F-V],[u+V,F-V]],E=C(N),T=C(D),A=[[0,-1],[1,0],[0,1],[-1,0]];for(let V=0;V<4;V++){let j=(V+1)%4,[W,Q]=A[V],J=[Math.abs(z[1]),z[0]*W,z[0]*Q],L=[Math.abs(R[1]),R[0]*W,R[0]*Q];v([[f+H,...E[V]],[f+H,...E[j]],[f+O,...T[V]],[f+O,...T[j]]],[J,J,L,L],Y)}});let[o,x]=c[c.length-1],y=b-m-o;v([[f+x,u+o,-y],[f+x,d-o,-y],[f+x,u+o,y],[f+x,d-o,y]],Array(4).fill(n),q.wood)}return i.done()}var _o=(e,i)=>Ht([["l",.27,e+.16],["l",.27,e],["l",.285,e],["o",.3,e+.012],["l",.3,e+.04],["l",.306,e+.042],["c",.36,e+.15],["l",.368,e+.152],["l",.368,e+.17],["o",.43,e+.26],["l",.43,e+.29],["l",.44,e+.292],["l",.44,i]]);function N0(){let e=new Ie,i=se.top-nt.y,b=(r,t,a)=>{let h=a-i,m=_o(h,a),g=Ut(m);for(let n of[-1,1])g.forEach(([l,c],w)=>{let p=e.count;for(let u of[r,t])for(let[d,o]of[[m[w],l],[m[w+1],c]])e.p.push(n*(6.7-d[0]),d[1],u),e.n.push(-n*o[0],o[1],0),e.m.push(q.wood);e.i.push(p,p+1,p+2,p+2,p+1,p+3)}),e.box(n*6.424,h+.02,r,n*6.415,h+.034,t,q.cove,"xXy"),e.box(n*6.4,h+.052,r,n*6.392,h+.06,t,q.brass,"xXyY")},f=[se.front,...Ge.slice(1,4).map(r=>r-_e.half),se.back];for(let r=0;r<4;r++)b(f[r],f[r+1],Xe((f[r]+f[r+1])/2));let v=(r,t)=>Ut(r).forEach(([a,h],m)=>{let g=e.count;for(let n of[-6.8,6.8])for(let[l,c]of[[r[m],a],[r[m+1],h]])e.p.push(n,l[1],l[0]),e.n.push(0,c[1],c[0]),e.m.push(t(m));e.i.push(g,g+1,g+2,g+2,g+1,g+3)});{let r=Xe(se.back),t=r-i,a=se.back+.12,h=_o(t,r).map(([m,g])=>[a-m,g]);Ut(h).forEach(([m,g],n)=>{let l=e.count;for(let c of[-6.8,6.8])for(let[w,p]of[[h[n],m],[h[n+1],g]])e.p.push(c,w[1],w[0]),e.n.push(0,-p[1],-p[0]),e.m.push(q.wood);e.i.push(l,l+1,l+2,l+2,l+1,l+3)}),e.box(-6.6,t+.02,a-.276,6.6,t+.034,a-.285,q.cove,"zZy").box(-6.6,t+.052,a-.3,6.6,t+.06,a-.308,q.brass,"zZyY")}for(let[r,t]of Ge.entries()){let a=Xe(t),h=a-_e.sill,m=_e.half,g=r>0&&r<4,n=[[m,h],[m-.062,h],[m-.065,h+.004],[m-.073,h-.002],[m-.079,h+.012],[m-.09,h+.022],[m-.096,h+.0195],[m-.104,h+.0195],[m-.106,h+.022]],l=[[m+.05,a],[m+.05,h+.075],[m+.042,h+.07],...[1,2,3,4,5].map(z=>{let R=z/5*Math.PI/2;return[m+.042-.042*Math.sin(R),h+.07-.045*(1-Math.cos(R))]})],c=[[m-.004,a+.06],[m+.13,a+.06],[m+.13,a+.2],[m+.15,a+.2],[m+.156,a+.194],[m+.156,a+.18],[m+.15,a+.174],[m+.15,a+.12],...[1,2,3,4,5,6].map(z=>{let R=z/6*Math.PI/2;return[m+.15-.09*Math.sin(R),a+.12-.1*(1-Math.cos(R))]}),[m+.05,a+.02]],w=[...g?c:[],...l,...n],p=[...l,...n].reverse(),u=new Set([1,2,5,6]),d=[...w.map(([z,R])=>[t-z,R]),...p.map(([z,R])=>[t+z,R])],o=w.length,x=o-n.length,y=d.length;if(v(d,z=>g&&z>=3&&z<=5||u.has(z-x)||u.has(y-2-z-l.length)?q.brass:q.wood),g)for(let z of[-1,1])e.box(z*6.232,h,t-.442,z*6.8,a+_e.drop,t+.2,q.wood,z>0?"xz":"Xz").box(z*6.128,h-.012,t-.442,z*6.8,h-.002,t+.442,q.wood,"Y");g&&e.box(-6.3,a+.066,t-m-.075,6.3,a+.08,t-m-.045,q.cove,"zZY")}return e.done()}function Ia(){let e=new Ie,i=Mt.r,b=.16,f=[];for(let r=0;r<=26;r++){let t=-Math.PI/2+.36+r/26*(Math.PI-.36);f.push([Math.max(0,i*Math.cos(t)),i*Math.sin(t)])}e.lathe([0,0,0],[0,1,0],f,q.globe,48),e.lathe([0,i-.003,0],[0,1,0],[[.03,0],[.031,.004],[.027,.008],[.013,.011],[.008,.016],[.0085,.021],[.012,.027],[.0115,.033],[.006,.039],[0,.041]],q.brass,28),e.lathe([0,-i,0],[0,1,0],[[0,-.125],[.008,-.122],[.012,-.112],[.008,-.102],[.012,-.096],[.019,-.09],[.019,-.04],[.026,-.034],[.03,-.026],[.03,-.02],[.045,-.012],[.056,0],[.058,.018],[.054,.024],[.05,.02]],q.brass);let v=[];for(let r=0;r<=18;r++){let t=r/18;v.push([b*t,-i-.065-.035*Math.sin(t*Math.PI),0])}return e.tube(v,.0125,q.brass),e.lathe([b+.1,-i-.065,0],[-1,0,0],[[.088,0],[.088,.078],[.083,.088],[.074,.09],[.07,.097],[.052,.102],[.034,.112],[.024,.122],[0,.124]],q.brass,40),e.done()}function $0(){return new Ie().lathe([0,0,0],[0,-1,0],[[.155,0],[.155,.006],[.148,.013],[.13,.014],[.118,.008],[.112,-.004]],q.trim,40).lathe([0,0,0],[0,-1,0],[[.114,.003],[.06,.004],[0,.004]],q.disc,40).done()}var Ba=`float h1(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);
return mix(mix(mix(h1(i),h1(i+e.yxx),f.x),mix(h1(i+e.xyx),h1(i+e.yyx),f.x),f.y),mix(mix(h1(i+e.xxy),h1(i+e.yxy),f.x),mix(h1(i+e.xyy),h1(i+1.),f.x),f.y),f.z);}
`,Wo=`precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
uniform vec3 cameraPosition;
${ct}${So}${Ot}
uniform sampler2D scroll;uniform vec3 carpetTone,woodTone,wallTone;uniform float time,idle,polish;
${Ba}float floorHeight(vec3 p){
float a=abs(p.x);
if(a>${st.from}&&a<${st.to})return ${X($e.high)}*clamp(floor((p.z-(${X($e.first)}))/${X($e.deep)})+1.,0.,15.);
return ${X(ue.rise)}*clamp(floor((p.z-(${X(ue.first)}))/${X(ue.pitch)}),0.,5.);
}
vec3 coveLight(vec3 p,vec3 n){
float s=p.x<0.?-1.:1.;float up=ledgeAt(p.z)+.04;vec3 v=vec3(s*6.40-p.x,up-p.y,0.);
float d=length(v);v/=d;
return lampTone*globes*.030*max(0.,.12+.88*dot(n,v))/(d+.10)*smoothstep(up,up-.08,p.y);
}
vec3 stepLight(vec3 p,vec3 n){
if(p.z>${X(Ge[3]-_e.half+.05)})return vec3(0.);
float zf=${X(Ge[1]-_e.half)}+4.2*max(0.,ceil((p.z-(${X(Ge[1]-_e.half)})-.02)/4.2)),L=topAt(zf+.1);
vec3 v=vec3(0.,L+.10-p.y,zf-.06-p.z);float d=length(v);v/=d;
return lampTone*globes*.13*max(0.,.10+.90*dot(n,v))/(d+.18);
}
float underSeats(vec3 p){
float a=abs(p.x),r=clamp(floor((p.z-(${X(ue.first)}))/${X(ue.pitch)}),0.,5.),z=p.z-(${X(ue.first+Ca.depth)}+${X(ue.pitch)}*r);
float dx=a<4.4?max(0.,a-3.70):max(0.,abs(a-${X(Ca.side)})-.545),dz=max(0.,abs(z+.30)-.38);
float d=length(vec2(dx,dz));
float step2=r>=5.?9.:max(0.,${X(ue.pitch)}*(r+1.)+(${X(ue.first)})-p.z);
return mix(.10,1.,smoothstep(-.02,.42,d))*mix(.45,1.,smoothstep(0.,.30,step2));
}
`,C0=`precision highp float;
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
}`,O0=`${Wo}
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
if(abs(smoothN.y)>.5){ao=walk?1.:underSeats(P);if(P.z>${X($e.first)}&&walk){float q=fract((P.z-(${X($e.first)}))/${X($e.deep)})*${X($e.deep)};ao*=mix(.45,1.,smoothstep(0.,.16,${X($e.deep)}-q));}}
else ao=mix(.5,1.,smoothstep(0.,.12,fract(P.y/(walk?${X($e.high)}:${X(ue.rise)})+1e-3)*(walk?${X($e.high)}:${X(ue.rise)})));
if(P.z<-5.)ao*=mix(.45,1.,smoothstep(0.,.3,length(max(abs(P.xz-vec2(0.,${X((se.front+ge.front)/2)}))-vec2(${X(ge.half)},${X((ge.front-se.front)/2)}),0.))));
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
vec3 hard=b2*(matte(l,smoothN)+(plat?lampTone*globes*.010/(abs(P.z-(${X(ge.front-.2)}))*1.6+.12)*smoothstep(4.5,3.6,abs(P.x)):vec3(0.)))*ao+f*roomSpace(P,r,mix(.10,.24,wear),matte(l,r)*.4)*mix(.35,1.,ao);
col=mix(col,hard,on);
}
}else if(k==${q.film}){
vec2 h=vec2(P.x,P.y-${((oe.high+oe.low)/2).toFixed(3)});
vec2 uv=h/vec2(${(2*oe.half).toFixed(3)},${(oe.high-oe.low).toFixed(3)})+.5;
vec2 aa=fwidth(h),in2=smoothstep(-aa,aa,vec2(filmWide,1.5)-abs(h));
vec3 c=texture(film,uv).rgb*filmGain*(1.06-.16*dot(uv-.5,uv-.5)*2.);
vec2 g=smoothstep(vec2(.0),vec2(.02),vec2(filmWide,${X((oe.high-oe.low)/2)})-abs(h));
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
float nth=floor((P.z+9.6)/4.2+.5),own=nth+(P.x<0.?0.:5.),H=topAt(nth*4.2-9.6)-${X(_e.sill)},yb=H-1.45;
bool rail=abs(q.x-.4)<.001&&(q.y<.41||abs(q.y-1.65)<.075||abs(q.y-yb)<.075||q.y>H-.935)&&abs(q.z)<.208||q.y<.317||q.y>H-.86;
bool inner=abs(q.z)<.13&&!rail;
float side2=abs(smoothN.z)>.7?q.x-.2:q.z,plank=own*3.+(inner?1.:0.)+(q.y>yb?.8:q.y>1.65?.5:0.)+(rail?floor(q.y*3.)*.13+2.:0.)+(abs(smoothN.z)>.7?sign(smoothN.z)*.21:0.);
base=walnut(rail?q.y:inner?abs(side2):side2,rail?q.z+q.x+own:q.y,plank,woodTone,silk);
vec3 near2=globeLight(P,N,.12);e+=near2/(1.+.55*max(near2.r,near2.g));
ao=mix(.35,1.,smoothstep(.085,.17,length(vec2(q.z,q.y-(${(Mt.y-Mt.r-.065).toFixed(3)})))));
if(abs(smoothN.x)>.3&&abs(q.z)<.21){
float y2=q.y<1.65?min(q.y-.406,1.58-q.y):q.y<yb?min(q.y-1.72,yb-.07-q.y):min(q.y-yb-.07,H-.93-q.y),e2=min(.208-abs(q.z),y2);
ao*=1.-.6*exp(-pow((e2-.030)/.010,2.))*step(0.,e2);
}
}
#else
bool high=P.y>3.,beam=high&&abs(P.x)<6.225;
float nth=floor((P.z+9.6)/4.2+.5)*4.2-9.6;bool pier=high&&!beam&&P.y>topAt(nth)-.12&&P.z>nth-.45&&P.z<nth&&nth>-6.&&nth<4.;
vec2 sq=abs(vec2(P.x,P.z-(${X((se.front+ge.front)/2)})))-vec2(${X(ge.half-1.25)},${X((ge.front-se.front)/2-1.25)});
float inwards=P.z>${X(ge.front+.06)}?-P.z:-length(max(sq,0.))-min(max(sq.x,sq.y),0.);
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
if(P.z>${X(se.back-.2)}){float dy=ledgeAt(P.z)+.04-P.y;e+=lampTone*globes*.10*step(0.,dy)/(dy+.16)*(.25+.75/(1.+dy*.8));}
float slat=P.x/.115,x=fract(slat)-.5,px=fwidth(slat),soft=1.-smoothstep(.10,.38,px);
float gap=smoothstep(.36,.44,abs(x)),round2=clamp(x/.36,-1.,1.);
float silk;base=mix(walnut(x*.115,P.y,floor(slat)+40.,woodTone*.42,silk),vec3(.004),gap*soft);
if(P.z<${X(se.front+.2)}){
vec2 c=vec2(0.,${X((oe.high+oe.low)/2)}),h=vec2(filmWide,${X((oe.high-oe.low)/2)}),q=P.xy-c,o=max(abs(q)-h,0.);
vec2 uv=clamp(clamp(q,-h,h)/vec2(${X(2*oe.half)},${X(oe.high-oe.low)})+.5,.04,.96);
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
}`.replace("room_h(P)","min(P.y-floorHeight(P),topAt(P.z)-P.y)"),V0=`
float fold(float s,float y,float seed){
float drop=clamp((${X(nt.rail)}-y)/6.,0.,1.),free=smoothstep(.02,.30,drop);
float w=s*25.1+free*(1.25*sin(s*1.9+seed)+.75*sin(s*4.7+seed*2.3))+drop*(.42*sin(y*.8+s*2.3+seed)+.55*sin(s*7.9+seed*1.3));
float a=.5+.5*sin(w),b=.5+.5*sin(w*.5+seed);
float pinch=pow(a,2.6),full=1.-pow(1.-a,1.7);
float f=mix(pinch,full,free);
f*=mix(1.,.50+.62*b,smoothstep(.12,.8,drop));
f+=free*(.055*sin(w*2.+seed+y*.6)+.035*sin(s*61.+y*1.3+seed));
return f*.88;
}
`,Go=`
uniform float open;
float deep(float y){return mix(.055,.175,smoothstep(${X(nt.rail)},${X(nt.rail-2)},y));}
`,jo={vertex:`precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
${ct}
in vec3 position;in vec4 bay,look;in vec2 sheet;
uniform mat4 projectionMatrix,viewMatrix;
${Go}${Da}
out vec3 world,filmIn,filmWay;out vec2 at;out float above;flat out vec4 spec;flat out vec2 leaf;
void patch2(vec2 c){
vec3 v=vec3((c.x-.5)*${X(2*oe.half)},mix(${X(oe.low)},${X(oe.high)},c.y),${X(oe.z)})-world;
float d2=dot(v,v);v/=sqrt(d2);
vec3 color=textureLod(film,c,8.).rgb*filmGain;
color=max(vec3(0.),mix(vec3(dot(color,vec3(.25,.6,.15))),color,1.45))*${X(2*oe.half*(oe.high-oe.low)/6/3.1416)}*max(0.,-v.z)/(d2+3.);
filmIn+=color;filmWay+=v*(dot(color,vec3(.34))+1e-6);
}
void main(){
bool pelmet=look.x>.1&&look.x<.5;
float s=position.x*bay.y,low=look.y;
if(pelmet){float n=max(1.,floor(bay.y/.85+.5)),c=2.*fract(position.x*n*.99999)-1.;low-=.21*(1.-c*c);}
float real=mix(low,look.z,position.y),y=pelmet?${X(nt.rail-.06)}-.5*(look.z-real):real+look.w;above=real-low;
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
}`.replace("time_()","0."),fragment:`${Wo}${Go}${Da}${Vo}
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
float pull=exp(-max(0.,${X(nt.y)}-y)*3.2)*sin(s*50.2+1.6)*sin(y*46.+3.*sin(s*9.));
vec3 N=normalize(O-T*ds-vec3(0.,1.,0.)*(dy+.16*pull)-mid*(T*c1.y*.55+vec3(0.,c1.z*.30,0.))+near*.55*(T*nap.x+vec3(0.,nap.y,0.)));
vec3 V=normalize(cameraPosition-world);
float nv=clamp(dot(N,V),0.,1.);
float valley=smoothstep(-.05,.85,h),ao=mix(.07,1.,valley*valley);
ao*=mix(.35,1.,smoothstep(0.,.35,world.y-floorHeight(world)))*mix(.35,1.,smoothstep(0.,.5,${X(nt.y+.2)}-y));
Light l=lightAt(world+O*.16,spec.x>.5);
vec3 e=(matte(l,N)+doorLight(world,N))*ao,glow=mean(l)*ao;
float g=0.,sheen=0.;
for(int i=0;i<${Ge.length};i++){
vec3 v=lampPlace(world.x<0.?i:i+${Ge.length})-world;float d2=dot(v,v),d=sqrt(d2);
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
float dy2=max(0.,${X(nt.y+.04)}-y),reach=1./(dy2*1.15+.16);vec3 w=normalize(O*.62+vec3(0.,.30+dy2*.10,0.));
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
float foot=pelmet?above:spec.x>.5?world.y-${X(ge.high)}:world.y-floorHeight(world),long2=pelmet?.075:spec.x>.5?.20:.11,hem=foot-long2,sewnLine=exp(-pow((hem-.055)/.005,2.));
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
}`};function Uo(e,i,b,f){let v=new bt,r=[],t={...i,scroll:{value:b},time:{value:0},carpetTone:{value:new he},woodTone:{value:new he},wallTone:{value:new he},open:{value:1},idle:{value:1},polish:{value:0},velvet:{value:1},labels:{value:No()},pile:{value:Do()},sheets:{value:null}},a=(E,T={})=>{let A=new ze({glslVersion:Ee,uniforms:t,vertexShader:C0,fragmentShader:it(O0),defines:E?{INSTANCED:1}:{},side:Rt,...T});return r.push(A),A},h=a(!1),m=a(!1,{defines:{SOFT:1}}),g=a(!1,{defines:{PLASTER:1}}),n=a(!0),l=[],c=E=>{let T=E.attributes.position,A=E.index.array,V=J=>T.getZ(A[J])+T.getZ(A[J+1])+T.getZ(A[J+2]),j=[];for(let J=0;J<A.length;J+=3)j.push([V(J),J]);j.sort((J,L)=>L[0]-J[0]);let W=J=>new wo(J.flatMap(([,L])=>[A[L],A[L+1],A[L+2]]),1),Q=[W(j),W([...j].reverse())];return E.setIndex(Q[0]),l.push({g:E,order:Q}),E},w=E=>{let T=E.attributes.mat,A=E.index.array,V=[],j=[],W=[],Q=new Set([q.carpet,q.platform,q.film]),J=new Set([q.ceiling,q.wall]);for(let I=0;I<A.length;I+=3)(Q.has(T.getX(A[I]))?V:J.has(T.getX(A[I]))?W:j).push(A[I],A[I+1],A[I+2]);let L=(I,be)=>{let ie=new jt;Object.assign(ie.attributes,E.attributes),ie.setIndex(I),c(ie);let me=new ye(ie,be);return me.frustumCulled=!1,me.matrixAutoUpdate=!1,r.push(ie),me},K=L(j,h);return V.length&&K.add(L(V,m)),W.length&&K.add(L(W,g)),K},p={},u=(E,T)=>(T.frustumCulled=!1,T.matrixAutoUpdate=!1,T.name=E,v.add(T),p[E]=T,r.push(T.geometry),T);u("shell",w(S0())),u("stage",w(A0()));let d=(E,T,A)=>{let V=new xa(T,n,A.length);A.forEach((j,W)=>V.setMatrixAt(W,j)),u(E,V)},o=[-1,1].flatMap(E=>Ge.map(T=>[E,T]));u("cornice",new ye(c(N0()),h));for(let[E,T]of[...new Set(Ge.map(A=>Xe(A)))].entries())d("columns"+(E||""),F0(T-_e.sill),o.filter(([,A])=>Xe(A)===T).map(([A,V])=>new qe().makeRotationY(A>0?Math.PI:0).setPosition(A*6.7,0,V)));d("lamps",Ia(),o.map(([E,T])=>new qe().makeRotationY(E>0?0:Math.PI).setPosition(E*Mt.x,Mt.y,T))),d("downlights",$0(),Oa.map(([E,T])=>new qe().setPosition(E,Xe(T),T))),d("strips",new Ie().box(-.5,-.011,-.012,.5,.004,.012,q.stairs).done(),[-1,1].flatMap(E=>Wt.map(T=>new qe().makeScale(1.12,1,1).setPosition(E*(st.from+st.to)/2,T.y,T.z-.002))));let x=new Ie().box(-oe.half,oe.low,oe.z-.045,oe.half,oe.high,oe.z,q.film,"Z");u("screen",new ye(x.done(),m));let y=new ze({glslVersion:Ee,uniforms:t,vertexShader:jo.vertex,fragmentShader:it(jo.fragment),side:Rt});r.push(y);let z=[se.front+.02,...Ge.flatMap(E=>[E-.25,E+.25]),se.back],R=[];for(let E of[-1,1])for(let T=0;T<z.length;T+=2)R.push([z[T],z[T+1]-z[T],E,1.7*T+3*E+5]);let P=[[0,9.4,-1,2.2],[0,9.4,1,6.1]],N=Oo(e,V0,[...R,...P].map(E=>[E[1],E[3]]),f);t.sheets.value=N.texture,r.push(N);let H=f?[[260,14],[160,12]]:[[520,34],[260,28],[160,20]],D=(E,T,A,V=0)=>{let j=Io(y,T.map((W,Q)=>{let J=A(W),L=V?new at(new Z(W[2]<0?-7.8:-.1,0,-10.8),new Z(W[2]<0?.1:7.8,se.top,-10.3)):new at(new Z(W[2]<0?-6.7:6.3,Math.max(0,J[1]-.25),W[0]),new Z(W[2]<0?-6.3:6.7,J[2],W[0]+W[1]));return{bay:W,look:J,sheet:[V+Q,1/(W[1]+.3)],box:L,middle:L.getCenter(new Z)}}),H);return j.group.children.forEach(W=>{W.name=E}),j.group.matrixAutoUpdate=!1,v.add(j.group),p[E]=j.group,r.push(j),j},O=[D("pelmets",R,E=>{let T=Xe(E[0]+E[1]/2);return[.3,T-.86,T-.3,se.top-T]}),D("curtains",R,E=>{let T=Xe(E[0]+E[1]/2);return[0,0,T,se.top-T]}),D("stageCurtain",P,()=>[1,.02,se.top,0],R.length)],F=p.stageCurtain,Y={lamps:.1,cornice:.2,pelmets:.25,curtains:.3,stageCurtain:.3,screen:.35,stage:.4,shell:.6};for(let[E,T]of Object.entries(p))T.traverse(A=>{A.renderOrder=Y[E]??(E.startsWith("columns")?.1:.5)});F.visible=!1;let C={screen:!0};return{group:v,parts:p,shared:t,show:C,ready:()=>N.draw(),fit(E,T,A,V){for(let j of l)j.g.setIndex(j.order[V<0?0:1]);for(let j of O)j.fit(E,T,A,V)},finish(E){t.carpetTone.value.copy(E.carpet),t.woodTone.value.copy(E.wood),t.wallTone.value.copy(E.wall)},picture(E){t.idle.value=1-E,p.screen.visible=E>.01&&C.screen},curtain(E){t.open.value=E,F.visible=E<.995},dispose(){r.forEach(E=>E.dispose()),t.labels.value.dispose(),t.pile.value.dispose()}}}var U={carpet:20,paper:21,upright:22,level:23,panel:24,ceiling:25,poster:26,pane:27,seat:28},Te=Ye(se.back),qt=Ce.top,{x0:Le,x1:Re,x2:He,z0:Be,z1:ve,turn:Ae}=Ce,Xo=[[Re-.26,10],[Re-.26,12],[Le+.26,11.25],[B.x-.98,ve-.26],[B.x+.98,ve-.26],[7.6,ve-.26]].map(([e,i])=>[e,Te+1.88,i]),lt=[{z:10.2,w:.8,h:1.16},{z:12.3,w:.8,h:1.16}],ft={x:B.x,w:1.12,h:1.6},Vt=Te+1.8;function D0(){let e=new Ie,i=qt-Te,b=[[.022,0,U.level],[.022,.13,U.level],[.012,.15,U.level],[0,.155,U.panel],[0,.93,U.level],[.014,.935,U.level],[.034,.962,U.level],[.038,.985,U.level],[.03,1,q.brass],[.03,1.008,U.level],[0,1.012,U.paper],[0,i-.3,q.brass],[.012,i-.296,q.brass],[.012,i-.284,U.level],[.03,i-.27,U.level],[.042,i-.2,U.level],[.085,i-.12,U.level],[.15,i-.07,U.level],[.16,i-.05,U.level],[.16,i,U.level]],f=(p,u,d,o,x,y=0)=>{let z=Math.hypot(u[0]-p[0],u[1]-p[1]),R=[(u[0]-p[0])/z,(u[1]-p[1])/z];for(let P=0;P+1<b.length;P++){let[N,H,D]=b[P],[O,F]=b[P+1];if(F<=y)continue;H=Math.max(H,y);let Y=Math.hypot(O-N,F-H)||1,C=(F-H)/Y,E=-(O-N)/Y,T=e.count;for(let[A,V,j]of[[p,o,1],[u,x,-1]])for(let[W,Q]of[[N,H],[O,F]])e.p.push(A[0]+d[0]*W+R[0]*W*V*j,Te+Q,A[1]+d[1]*W+R[1]*W*V*j),e.n.push(d[0]*C,E,d[1]*C),e.m.push(D);e.i.push(T,T+1,T+2,T+2,T+1,T+3)}},v=B.x-B.half,r=B.x+B.half,t=(Ae+ve)/2;f([Le,Be],[Le,ve],[1,0],1,1),f([Le,ve],[He,ve],[0,-1],1,1),f([He,Ae],[Re,Ae],[0,1],1,-1),f([Re,Ae],[Re,Be],[-1,0],-1,1),f([Re,Be],[r,Be],[0,1],1,0),f([v,Be],[Le,Be],[0,1],0,1),f([r,Be],[v,Be],[0,1],0,0,B.high),f([He,ve],[He,t+B.half],[-1,0],1,0),f([He,t-B.half],[He,Ae],[-1,0],0,1),f([He,t+B.half],[He,t-B.half],[-1,0],0,0,B.high),e.box(Le,Te-.02,se.back,Re,Te,ve,U.carpet,"Y").box(Re,Te-.02,Ae,He+.1,Te,ve,U.carpet,"Y"),e.box(Le,qt,Be,Re,qt+.02,ve,U.ceiling,"y").box(Re,qt,Ae,He,qt+.02,ve,U.ceiling,"y");let a=(p,u,d,o)=>{let x=[[0,0],[0,.012],[.012,.028],[.03,.033],[.046,.026],[.056,.013],[.066,.012],[.07,.018],[.078,.018],[.082,.011],[.094,.009],[.098,0]];x.slice(1).forEach((y,z)=>{let R=x[z],P=Math.hypot(y[0]-R[0],y[1]-R[1])||1,N=(y[1]-R[1])/P,H=-(y[0]-R[0])/P,D=(Y,C)=>[[p+Y,u+Y],[d-Y,u+Y],[d-Y,o-Y],[p+Y,o-Y]].map(([E,T])=>[E,qt-C,T]),O=D(R[0],R[1]),F=D(y[0],y[1]);for(let Y=0;Y<4;Y++){let C=(Y+1)%4,[E,T]=[[0,-1],[1,0],[0,1],[-1,0]][Y],A=e.count;for(let V of[O[Y],F[Y],O[C],F[C]])e.p.push(...V),e.n.push(E*N,H,T*N),e.m.push(z>=6&&z<=8?q.brass:U.ceiling);e.i.push(A,A+1,A+2,A+2,A+1,A+3)}})};a(Le+.42,Be+.42,Re-.42,Ae-.55),a(Le+.42,Ae+.05,Re-.42,ve-.42),a(Re+.15,Ae+.42,He-.42,ve-.42);let h=(p,u)=>{let d=(y,z,R,P,N,H,D)=>{let O=p(y,z,R),F=p(P,N,H);e.box(Math.min(O[0],F[0]),Math.min(O[1],F[1]),Math.min(O[2],F[2]),Math.max(O[0],F[0]),Math.max(O[1],F[1]),Math.max(O[2],F[2]),D)},o=B.half,x=B.high;for(let y of[-1,1])d(y*o,0,0,y*(o+.13),x,.03,U.upright),d(y*(o+.095),0,.03,y*(o+.13),x,.048,U.upright),d(y*(o+.018),.2,.03,y*(o+.024),x-.02,.034,q.brass),d(y*(o-.004),0,.028,y*(o+.145),.2,.056,U.upright),d(y*o,0,-u,y*(o+.02),x,.002,U.upright);d(-o,x,-u,o,x+.02,.002,U.level),d(-o-.13,x,0,o+.13,x+.15,.03,U.level),d(-o-.024,x+.018,.03,o+.024,x+.024,.034,q.brass),d(-o-.15,x+.15,0,o+.15,x+.175,.06,U.level),d(-o-.17,x+.175,0,o+.17,x+.205,.085,U.level),d(-o-.165,x+.205,0,o+.165,x+.211,.08,q.brass)};h((p,u,d)=>[B.x+p,Te+u,se.back-d],.2),h((p,u,d)=>[B.x+p,Te+u,Be+d],0),h((p,u,d)=>[He-d,Te+u,t+p],.1),e.box(He+.1,Te,t-B.half,He+.12,Te+B.high,t+B.half,U.pane,"x");for(let p of lt){let u=Vt-p.h/2,d=Vt+p.h/2,o=p.z-p.w/2,x=p.z+p.w/2,y=.045;e.box(Le,u,o,Le+.02,d,x,U.poster,"X");for(let[z,R,P,N]of[[u-y,o-y,u,x+y],[d,o-y,d+y,x+y],[u,o-y,d,o],[u,x,d,x+y]])e.box(Le,z,R,Le+.05,P,N,q.brass)}{let p=Vt-ft.h/2,u=Vt+ft.h/2,d=ft.x-ft.w/2,o=ft.x+ft.w/2,x=.05;e.box(d,p,ve-.02,o,u,ve,U.poster,"z");for(let[y,z,R,P]of[[d-x,p-x,o+x,p],[d-x,u,o+x,u+x],[d-x,p,d,u],[o,p,o+x,u]])e.box(y,z,ve-.05,R,P,ve,q.brass)}{let u=ve-.06,d=u-.44,o=Te+.33,x=.13,y=.05,z=40,R=18,P=e.count,N=(H,D)=>{let O=H/z*2-1,F=D/R*2-1,Y=Math.min(1-Math.abs(O),(1-Math.abs(F))*.28/.78)*.78,C=Y<y?Math.sqrt(Math.max(0,y*y-(y-Y)**2))-y:0,E=0;for(let T=0;T<6;T++)for(let A of[-.32,.32]){let V=((O-(T-2.5)/3)*.78)**2+((F-A)*.22)**2;E+=.02*Math.exp(-V/.0022)}return new Z(B.x+O*.78,o+x+C+.022*(1-O*O)*(1-F*F)-E,(d+u)/2+F*.22)};for(let H=0;H<=R;H++)for(let D=0;D<=z;D++){let O=N(D,H),F=N(D,H+.2).sub(N(D,H-.2)).cross(N(D+.2,H).sub(N(D-.2,H))).normalize();F.y>0||F.set(0,1,0),e.p.push(O.x,O.y,O.z),e.n.push(F.x,F.y,F.z),e.m.push(U.seat)}for(let H=0;H<R;H++)for(let D=0;D<z;D++){let O=P+H*(z+1)+D,F=O+z+1;e.i.push(O,F,O+1,O+1,F,F+1)}e.box(B.x-.78,o,d,B.x+.78,o+x-y,u,U.seat,"xXzZ").box(B.x-.78-.004,o-.022,d-.004,B.x+.78+.004,o,u,q.brass);for(let H of[-.78+.09,.78-.09])for(let D of[d+.06,u-.06])e.lathe([B.x+H,Te,D],[0,1,0],[[.018,0],[.019,.006],[.012,.014],[.015,.2],[.021,.27],[.024,.29],[.024,.31]],q.brass,16)}let m=Ia(),g=m.attributes.position,n=m.attributes.normal,l=m.attributes.mat,c=new Z,w=[...m.index.array];return Xo.forEach(([p,u,d],o)=>{let x=new qe().makeRotationY(o<2?0:o===2?Math.PI:-Math.PI/2),y=e.count;for(let z=0;z<g.count;z++)c.fromBufferAttribute(g,z).applyMatrix4(x),e.p.push(c.x+p,c.y+u,c.z+d),c.fromBufferAttribute(n,z).applyMatrix4(x),e.n.push(c.x,c.y,c.z),e.m.push(l.getX(z));e.i.push(...w.map(z=>z+y))}),m.dispose(),e.done()}function I0(){let e=new Ie,i=B.half-.0015,b=B.high-.012,f=.024,v=i/2,r=1.62,t=.165;e.box(0,.008,-f,i,b,f,U.upright,"xXyY");for(let a of[-1,1]){let h=(x,y,z)=>{let R=e.count;x.forEach(P=>{e.p.push(P[0],P[1],a*P[2]),e.n.push(y[0],y[1],a*y[2]),e.m.push(z)}),e.i.push(R,R+1,R+2,R+2,R+1,R+3)},m=(x,y,z,R,P)=>h([[x,y,f],[z,y,f],[x,R,f],[z,R,f]],[0,0,1],P);m(0,.008,i,.34,U.level),m(0,1.1,i,1.2,U.level),m(0,.34,.1,1.1,U.upright),m(i-.1,.34,i,1.1,U.upright);let w=[[0,0],[.004,.005],[.009,.003],[.013,-.006],[.019,-.013],[.028,-.014],[.028,-.0115],[.034,-.0115],[.034,-.014],[.05,-.014],[.064,-.008],[.07,-.005]];for(let x=0;x+1<w.length;x++){let[y,z]=w[x],[R,P]=w[x+1],N=Math.hypot(R-y,P-z)||1,H=Math.abs(R-y)/N,D=-(P-z)/N,O=x>=5&&x<=7?q.brass:U.upright,F=(E,T)=>[[.1+E,.34+E,f+T],[i-.1-E,.34+E,f+T],[i-.1-E,1.1-E,f+T],[.1+E,1.1-E,f+T]],Y=F(y,z),C=F(R,P);for(let E=0;E<4;E++){let T=(E+1)%4,A=[[0,1],[-1,0],[0,-1],[1,0]][E];h([Y[E],Y[T],C[E],C[T]],[A[0]*D,A[1]*D,H],O===U.upright&&E%2===0?U.level:O)}}{let y=f-.005;h([[.1+.07,.34+.07,y],[i-.1-.07,.34+.07,y],[.1+.07,1.1-.07,y],[i-.1-.07,1.1-.07,y]],[0,0,1],U.upright)}let p=48,u=x=>{let y=Math.cos(x),z=Math.sin(x),R=Math.min(v/Math.max(1e-6,Math.abs(y)),(z>0?b-r:r-1.2)/Math.max(1e-6,Math.abs(z)));return[v+y*R,r+z*R]},d=[...Array.from({length:p},(x,y)=>y/p*2*Math.PI),...[[i,b],[0,b],[0,1.2],[i,1.2]].map(([x,y])=>(Math.atan2(y-r,x-v)+2*Math.PI)%(2*Math.PI))].sort((x,y)=>x-y);d.forEach((x,y)=>{let z=d[(y+1)%d.length],[R,P]=u(x),[N,H]=u(z);h([[R,P,f],[N,H,f],[v+t*Math.cos(x),r+t*Math.sin(x),f],[v+t*Math.cos(z),r+t*Math.sin(z),f]],[0,0,1],U.upright)}),e.lathe([v,r,0],[0,0,a],[[t-.012,0],[t-.012,f+.006],[t-.006,f+.014],[t+.008,f+.018],[t+.022,f+.014],[t+.03,f+.006],[t+.032,f]],q.brass,56);let o=(x,y,z,R)=>e.box(x,y,a>0?f:-f-.003,z,R,a>0?f+.003:-f,q.brass);o(.03,.04,i-.03,.25),o(i-.088,.98,i-.022,1.42),e.tube([[i-.055,1.04,a*(f+.002)],[i-.055,1.04,a*(f+.04)],[i-.055,1.055,a*(f+.052)],[i-.055,1.2,a*(f+.054)],[i-.055,1.345,a*(f+.052)],[i-.055,1.36,a*(f+.04)],[i-.055,1.36,a*(f+.002)]],.011,q.brass,12)}return e.done()}var le=e=>e.toFixed(3),B0=`precision highp float;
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
}`,_0=`precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;
uniform vec3 cameraPosition;
${ct}${Ot}${Ba}
uniform sampler2D scroll,labels;uniform vec3 carpetTone,woodTone;
in vec3 world,rest;centroid in vec3 axis;flat in vec3 along;flat in float kind,own;out vec4 pixel;
float lampOn(vec3 c,vec3 q,vec3 n){vec3 v=c-q;float d2=dot(v,v);return LAMP_R*LAMP_R*max(0.,(dot(n,v)/sqrt(d2)+.18)/1.18)/(d2+.012);}
float shineOn(vec3 c,vec3 o,vec3 d,float wide){vec3 v=c-o;float t=dot(v,d);if(t<0.)return 0.;float r=LAMP_R+wide*t;return min(.35,LAMP_R*LAMP_R/(r*r))*(1.-smoothstep(r*.55,r*1.35,length(v-d*t)));}
${Xo.map((e,i)=>`const vec3 lamp${i}=vec3(${e.map(le).join(",")});`).join("")}
float sum6(vec3 q,vec3 n){
float side=smoothstep(${le(Ae-1.2)},${le(Ae+.4)},q.z);
return (lampOn(lamp0,q,n)+lampOn(lamp1,q,n)+lampOn(lamp2,q,n))*smoothstep(${le(Re+1.6)},${le(Re-.1)},q.x)+lampOn(lamp3,q,n)+lampOn(lamp4,q,n)+lampOn(lamp5,q,n)*side;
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
if(down>0.&&down<1.)c=mix(c,vec3(1.,.88,.64),smoothstep(.2,.8,texture(labels,vec2(u.x*1.08+.5,(${Ct.top}.+${Ct.step}.*floor(id+.5)+${Ct.high}.*down)/1024.)).r));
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
float inner=clamp((${le(se.back+.4)}-P.z)/.35,0.,1.)*smoothstep(.45,-.25,N.z),outer=1.-smoothstep(-.25,-.8,N.z)*step(P.z,${le(se.back+.17)});
float high=P.y-${le(Te)};
float ao=mix(.45,1.,smoothstep(0.,.30,min(high,${le(qt-Te)}-high)+.06));
vec3 e=lampTone*hall*(sum6(Q,M2)*1.25+.00075*(1.+.4*M2.y)*mix(vec3(1.),vec3(1.2,.8,.7),.6))*outer,base,col;
Light l;bool near=inner>.001;
if(near){l=lightAt(vec3(P.xy,min(P.z,${le(se.back-.15)}))-vec3(0.,0.,.1),false);e+=matte(l,N)*inner;}
float rough=.9,coat=0.,metal=0.;
vec2 u=abs(N.x)>.5?P.zy:abs(N.y)>.5?P.xz:P.xy;
if(k==${U.poster}){
bool end2=abs(N.z)>.5;
float c=end2?${le(ft.x)}:Q.z<${le((lt[0].z+lt[1].z)/2)}?${le(lt[0].z)}:${le(lt[1].z)};
vec2 s=end2?vec2(Q.x-c,P.y-${le(Vt)})/vec2(${le(ft.w)},${le(ft.h)}):vec2(Q.z-c,P.y-${le(Vt)})/vec2(${le(lt[0].w)},${le(lt[0].h)});
s.x*=end2?-1.:-fold.x;if(end2)s.x*=fold.x;
col=art(s,end2?2.:Q.z<${le((lt[0].z+lt[1].z)/2)}?0.:1.)*vec3(1.,.90,.74)*hall*.0145;rough=.12;coat=.8;
}else if(k==${U.carpet}){
vec4 t=texture(scroll,u/.62);float px=length(fwidth(u)),fine=1.-smoothstep(.0008,.005,px);
base=carpetTone*(.62+.75*t.b)*(.7+.35*mix(.5,n3(vec3(u*420.,1.)),fine)+.25*n3(vec3(u*60.,4.)));
float edge=min(Q.x-${le(Le)},Q.z<${le(Ae)}?${le(Re)}-Q.x:9.);if(Q.x>${le(Re)})edge=min(Q.z-${le(Ae)},${le(ve)}-Q.z);
if(P.z>${le(Be)})base=mix(base,vec3(.26,.15,.055),.65*smoothstep(.006,0.,abs(edge-.30)-.012));
ao*=mix(.5,1.,smoothstep(0.,.25,max(edge,P.z<${le(Be)}?1.:0.)));
e+=doorLight(P,N);
col=base*e*2.*ao+base*pow(1.-nv,3.)*e*.8;
}else if(k==${U.paper}){
vec4 t=texture(scroll,u/.40);
vec3 ground=curtainTone*.42+vec3(.012,.004,.004);
base=mix(ground*.72,ground*1.12+vec3(.014,.007,.003),smoothstep(.2,.8,t.b))*(.92+.16*n3(vec3(u*3.,7.)));
ao*=mix(.6,1.,smoothstep(0.,.25,min(min(abs(Q.x-${le(Le)})+step(.5,abs(N.x)),abs(Q.z-${le(ve)})+step(.5,abs(N.z))),1.)));
rough=.38;coat=.14*smoothstep(.3,.7,t.b);col=base*e*2.2*ao;
}else if(k==${U.seat}){
base=curtainTone*(.62+.3*n3(P*vec3(160.,60.,160.))+.2*n3(P*14.));col=base*e*2.*ao+curtainTone*e*pow(1.-nv,2.)*2.2;
}else if(k==${U.ceiling}){base=vec3(.20,.125,.085)*(.9+.2*n3(P*vec3(60.,1.,60.)));col=base*e*1.6*ao;}
else if(k==${q.brass}){
metal=1.;base=vec3(.86,.55,.22);rough=.22;col=base*e*.16;
}else{
float silk;
#ifdef LEAF
vec2 g=k==${U.level}?rest.yx:rest.xy;float plank=own*2.+(k==${U.level}?floor(rest.y*2.)+7.:rest.x<.1?1.:rest.x>${le(B.half-.104)}?2.:3.);
#else
float across=abs(N.x)>.5?P.z:abs(N.z)>.5?P.x:P.x+P.z;
vec2 g=k==${U.level}?vec2(P.y+(abs(N.y)>.5?P.z+P.x:0.),abs(N.x)>.5||abs(N.y)>.5&&abs(Q.x-${le(B.x)})>${le(B.half+.2)}?P.z:P.x):vec2(across,P.y);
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
if(near)s+=roomSpace(vec3(P.xy,${le(se.back-.05)}),R,rough,matte(l,R)*.35)*inner;
if(metal>.5)col+=base*(s+lampTone*hall*outer*(.0006+.0055*smoothstep(-.35,.75,R.y+.35*abs(R.x))*smoothstep(1.25,.35,abs(R.y))));
else{float f=.04+.96*pow(1.-nv,5.);col=col*(1.-f*coat)+f*coat*s*ao;}
}
pixel=vec4(clamp(col,0.,24.),1.);
}`.replace("across_()","(abs(N.x)>.5?P.z:P.x)");function Yo(e){let i=new bt,b=l=>new ze({name:"foyer",glslVersion:Ee,uniforms:e,vertexShader:B0,fragmentShader:it(_0),defines:l,side:Rt}),f=D0(),v=new rt;Object.assign(v.attributes,f.attributes),v.index=f.index,v.instanceCount=2;let r=new ye(v,b({})),t=new xa(I0(),b({LEAF:1}),8),a=new qe,h=(l,c,w,p)=>t.setMatrixAt(l,a.makeRotationY(p).setPosition(c,Te,w)),m=(Ae+ve)/2;for(let[l,c]of[-1,1].entries())h(4+2*l,c*(He+.03),m-B.half,-Math.PI/2),h(5+2*l,c*(He+.03),m+B.half,Math.PI/2);let g=(l,c)=>{let w=c*1.52,p=l?1:-1,u=B.x-B.half,d=B.x+B.half,o=Math.max(0,Math.min(1,c*1.06-.03))*1.52;h(2*l,p>0?u:-d,B.z,-w),h(2*l+1,p>0?d:-u,B.z,Math.PI+o),t.instanceMatrix.needsUpdate=!0};g(0,0),g(1,0);for(let l of[r,t])l.frustumCulled=!1,l.matrixAutoUpdate=!1,l.renderOrder=.7,l.name="foyer",i.add(l);let n=new at(new Z(-10,0,se.back-.3),new Z(10,6,ve+.3));return{group:i,hall:r,leaves:t,swing:g,fit(l){r.visible=t.visible=l.intersectsBox(n)},dispose(){for(let l of[r,t])l.geometry.dispose(),l.material.dispose()}}}var G0="precision highp float;in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}",j0=`precision highp float;precision highp int;precision highp sampler2D;in vec2 uv;out vec4 pixel;
`;function Ko(e,i,b){let f={type:ht,minFilter:Oe,magFilter:Oe},v=new ut(4,4,{...f,samples:b?2:4,resolveDepthBuffer:!1}),r=new ut(4,4,{...f,depthBuffer:!1}),t=r.clone(),a=Array.from({length:6},()=>[0,1].map(()=>new ut(4,4,{...f,depthBuffer:!1}))),h=(P,N)=>new ze({glslVersion:Ee,vertexShader:G0,fragmentShader:j0+P,uniforms:N,depthTest:!1,depthWrite:!1}),m=()=>({value:null}),g=()=>({value:new xt}),n=new Uint8Array(32**3),l=5;for(let P=0;P<n.length;P++)n[P]=(l=l*16807%2147483647)>>8;let c=new go(n,32,32,32);c.format=bo,c.minFilter=c.magFilter=Oe,c.wrapS=c.wrapT=c.wrapR=dt,c.unpackAlignment=1,c.needsUpdate=!0;let w=h("uniform sampler2D from;void main(){vec2 p=.5/vec2(textureSize(from,0));pixel=(textureLod(from,uv+p,0.)+textureLod(from,uv-p,0.)+textureLod(from,uv+vec2(p.x,-p.y),0.)+textureLod(from,uv+vec2(-p.x,p.y),0.))*.25;}",{from:{value:r.texture}}),p=h(`
uniform sampler2D scene,film;uniform highp sampler3D dust;uniform mat4 unproject;uniform vec3 eye;uniform float gain,time,grain,wide;
float n(vec3 p){vec3 i=floor(p),f=fract(p);return textureLod(dust,(i+f*f*(3.-2.*f)+.5)/32.,0.).r;}
void main(){
vec4 q=unproject*vec4(uv*2.-1.,0.,1.);float far=texture(scene,uv).a;if(far==1.)far=40.;
vec3 d=normalize(q.xyz/q.w-eye),A=vec3(0.,${Ve.y},${Ve.z});
float a=0.,b=far,Z=${(Ve.z-oe.z).toFixed(3)};
vec2 lo=vec2(-wide,${oe.low})-A.xy,hi=vec2(wide,${oe.high})-A.xy;
vec3 pl[4]=vec3[4](vec3(1.,0.,lo.x/Z),vec3(-1.,0.,-hi.x/Z),vec3(0.,1.,lo.y/Z),vec3(0.,-1.,-hi.y/Z));
vec3 o=eye-A;
for(int i=0;i<4;i++){float s=dot(pl[i],o),r=dot(pl[i],d);if(abs(r)<1e-6){if(s<0.)b=-1.;}else{float t=-s/r;if(r>0.)a=max(a,t);else b=min(b,t);}}
if(abs(d.z)>1e-5){float t=(-.12-o.z)/d.z;if(d.z>0.)b=min(b,t);else a=max(a,t);}else if(o.z>-.12)b=-1.;
vec3 c=vec3(0.);
if(b>a){
const int N=${b?14:28};
float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+grain);
for(int i=0;i<N;i++){
float f=(float(i)+j)/float(N),t=mix(a,b,f);
vec3 p=o+d*t;float k=-p.z/Z;
vec2 s=(p.xy/k+A.xy-vec2(0.,${((oe.low+oe.high)/2).toFixed(3)}))/vec2(${2*oe.half},${oe.high-oe.low})+.5;
vec3 w=p+A+vec3(.05,.025,.03)*time;
float dust=.45+.75*n(w*1.7)*n(w*3.9+4.)*2.2;
c+=textureLod(film,clamp(s,0.,1.),${b?"4.":"5."}).rgb*dust*min(9.,1./(k*k+.012));
}
float g=dot(d,normalize(A-eye)),phase=.32+1.7*pow(max(0.,g),7.)+.25*pow(max(0.,-g),3.);
c*=(b-a)/float(N)*phase*.0024*gain;
}
pixel=vec4(c,1.);
}`,{scene:{value:v.texture},dust:{value:c},film:i,unproject:{value:new qe},eye:{value:new Z},gain:{value:1},time:{value:0},grain:{value:0},wide:{value:oe.half}}),u=h(`uniform sampler2D from,extra;uniform vec2 px;uniform bool first;vec3 mist;
vec3 s(vec2 o){vec3 c=textureLod(from,uv+o*px,0.).rgb;if(first){c+=mist;float m=max(c.r,max(c.g,c.b));c=min(c,vec3(8.))*smoothstep(.35,1.5,m);c/=1.+max(c.r,max(c.g,c.b))*.35;}return c;}
void main(){mist=first?textureLod(extra,uv,0.).rgb:vec3(0.);vec3 c=s(vec2(0.))*.125+(s(vec2(-2.,-2.))+s(vec2(2.,-2.))+s(vec2(-2.,2.))+s(vec2(2.,2.)))*.03125+(s(vec2(0.,-2.))+s(vec2(0.,2.))+s(vec2(-2.,0.))+s(vec2(2.,0.)))*.0625+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125;pixel=vec4(c,1.);}`,{from:m(),extra:m(),px:g(),first:{value:!1}}),d=h(`uniform sampler2D from,keep;uniform vec2 px;uniform float mixing;
void main(){vec2 p=.5*px,q=vec2(p.x,-p.y);vec3 c=(textureLod(from,uv+p,0.).rgb+textureLod(from,uv-p,0.).rgb+textureLod(from,uv+q,0.).rgb+textureLod(from,uv-q,0.).rgb)*.25;pixel=vec4(textureLod(keep,uv,0.).rgb+c*mixing,1.);}`,{from:m(),keep:m(),px:g(),mixing:{value:1}}),o=h(`uniform sampler2D scene,beam,bloom;uniform float exposure,grain,black;uniform vec2 size;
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
}`,{scene:{value:v.texture},beam:{value:t.texture},bloom:{value:a[0][1].texture},exposure:{value:1},grain:{value:0},black:{value:0},size:g()}),x=new ye(new ot(2,2),p),y=new vt;x.frustumCulled=!1;let z=(P,N)=>{x.material=P,e.setRenderTarget(N),e.render(x,y)},R=0;return{main:v,air:p.uniforms,final:o.uniforms,haze:!0,glow:!0,resize(P,N){v.samples=b||P*N>11e6?2:4,v.setSize(P,N);let H=Math.max(b?3:2,P/900);for(let D of[r,t])D.setSize(Math.ceil(P/H),Math.ceil(N/H));a.forEach((D,O)=>D.forEach(F=>F.setSize(Math.max(2,P>>O+1),Math.max(2,N>>O+1))))},warm(){let P=e.getRenderTarget(),N=[p,w,u,d,o].map(H=>(x.material=H,e.setRenderTarget(H===o?null:t),e.compileAsync(x,y)));return e.setRenderTarget(P),Promise.all(N)},finish(P,N){if(R=(R+1)%64,this.haze&&(p.uniforms.unproject.value.multiplyMatrices(P.matrixWorld,P.projectionMatrixInverse),p.uniforms.eye.value.setFromMatrixPosition(P.matrixWorld)),this.haze?(z(p,r),z(w,t)):(e.setRenderTarget(t),e.clear()),this.glow){for(let H=0;H<a.length;H++){let D=H?a[H-1][0]:v;u.uniforms.from.value=D.texture,u.uniforms.extra.value=t.texture,u.uniforms.first.value=!H,u.uniforms.px.value.set(1/D.width,1/D.height),z(u,a[H][0])}for(let H=a.length-2;H>=0;H--){let D=H===a.length-2?a[H+1][0]:a[H+1][1];d.uniforms.from.value=D.texture,d.uniforms.keep.value=a[H][0].texture,d.uniforms.px.value.set(1/D.width,1/D.height),d.uniforms.mixing.value=.95,z(d,a[H][1])}}o.uniforms.grain.value=R,z(o,N)},dispose(){[v,r,t,...a.flat()].forEach(P=>P.dispose()),[p,w,u,d,o].forEach(P=>P.dispose()),c.dispose(),x.geometry.dispose()}}}var Jo={classic:"Classic",royal:"Royal",shell:"Shell",heart:"Heart"},W0=0,ua=1,Zo=4,Me=9,Xt=15,U0=18,Yt=7,Qo=2;function Kt(e,i,b,f,v,r=60){let t=[],a=(g,n,l,c)=>{let w=l>.06?10:4;for(let p=0;p<=w;p++){let u=c+p/w*Math.PI/2;t.push([g+l*Math.cos(u),n+l*Math.sin(u)])}};a(i-v[0],b+v[0],v[0],-Math.PI/2),a(i-v[1],f-v[1],v[1],0),a(e+v[2],f-v[2],v[2],Math.PI/2),a(e+v[3],b+v[3],v[3],Math.PI);let h=[],m=Math.max(.02,2*(i-e+f-b)/r);return t.forEach((g,n)=>{let l=t[(n+1)%t.length],c=Math.hypot(l[0]-g[0],l[1]-g[1]);if(c<1e-6)return;let w=Math.max(1,Math.round(c/m/1.6));for(let p=0;p<w;p++)h.push([g[0]+(l[0]-g[0])*p/w,g[1]+(l[1]-g[1])*p/w])}),h}function X0(e,i){let b=[0];for(let v=0;v<e.length;v++){let r=e[v],t=e[(v+1)%e.length];b.push(b[v]+Math.hypot(t[0]-r[0],t[1]-r[1]))}let f=[];for(let v=0,r=0;v<i;v++){let t=v/i*b[e.length];for(;b[r+1]<t;)r++;let a=(t-b[r])/Math.max(1e-9,b[r+1]-b[r]),h=e[r],m=e[(r+1)%e.length];f.push([h[0]+(m[0]-h[0])*a,h[1]+(m[1]-h[1])*a])}return f}function Y0(e){if(e==="classic")return{pts:Kt(-.412,.412,.1,1.14,[.03,.165,.165,.03],72),middle:[0,.62]};let b=[[.31,.1],[.33,.13],[.334,.5]],f=[];if(e==="royal")for(let r=0;r<=30;r++){let t=r/30,a=.336*(1-t);f.push([a,.98+.2*Math.pow(Math.cos(a/.336*Math.PI/2),.8)+.03*Math.exp(-((a/.05)**2))-.05*Math.pow(a/.336,10)])}else if(e==="shell")for(let r=0;r<=70;r++){let t=-.1+r/70*(Math.PI/2+.1),a=1+.045*Math.abs(Math.sin((t+0)*4.5+Math.PI/4));f.push([.332*a*Math.cos(t),.74+.38*a*Math.sin(t)])}else{for(let r=0;r<=60;r++){let t=.05+r/60*Math.PI*.93,a=.165+.165*Math.cos(t),h=.86+.25*Math.sin(t);a>.004&&f.push([a,h])}b.length=0,b.push([.17,.1],[.19,.14],[.2,.42],[.31,.72]),f.push([0,.985])}b.push(...f);let v=b.filter(r=>r[0]>1e-6).reverse().map(([r,t])=>[-r,t]);return{pts:X0([...b,...v],72).map(([r,t])=>[r*1.225,.1+(t-.1)*1.03]),middle:[0,e==="heart"?.68:.62]}}function K0(e,i,b){let f=e.length,v=[0],r=t=>e[t%f];for(let t=0;t<f;){let a=t+1;for(let h=t+2;h<=f;h++){let m=r(t),g=r(h),n=g[0]-m[0],l=g[1]-m[1],c=Math.hypot(n,l);if(c>b||c<1e-6)break;let w=0;for(let p=t+1;p<h;p++)w=Math.max(w,Math.abs((r(p)[0]-m[0])*l-(r(p)[1]-m[1])*n)/c);if(w>i)break;a=h}v.push(t=a)}return v}function e0(e){let i=[],b=[],f=[],v=[],r=[],t=[[],[],[]],a=(o,x,y,z,R,P,N,H)=>(i.push(...o),b.push(...x),f.push(y,z,H),v.push(R,P?1:0,N?1:0),i.length/3-1);function h(o){let x=o.outline.length,y=i.length/3,z=Math.max(...o.outline.map(L=>Math.abs(L[0]-o.middle[0]))),R=Math.max(...o.outline.map(L=>Math.abs(L[1]-o.middle[1]))),P=(L,K,I)=>{let be=Math.min(1,Math.abs(L)/z),ie=Math.min(1,Math.abs(K)/R),me=Math.min(1,Math.max(0,(I-o.fillet)/(.3*o.inner)));return((1-be**2.2)*(1-ie**2.2))**.55*me*(2-me)},N=(L,K,I,be=0)=>{let[ie,me]=o.outline[(I%x+x)%x],je=1-L/o.inner,We=(ie-o.middle[0])*je,Qe=(me-o.middle[1])*je;return o.place(o.middle[0]+We,o.middle[1]+Qe,K+(be?be*P(We,Qe,L):0))},H=(L,K)=>K*(1-Math.pow(1-Math.min(1,L/o.inner),2.6)),D=[],O=[1,.88,.76,.64,.52,.41,.31,.22,.15,.1].map(L=>L*(o.inner-5e-4)),F=o.fillet;for(let L of O)L>F*1.02&&D.push({inset:L,z:o.half,rise:o.front,zone:o.zones[0],seam:L-F*.9});for(let[L,K]of[[1,0],[.86,-.004],[.74,.0015],[.62,-.001],[.52,-.005]])D.push({inset:F*L,z:o.half-F*(1-Math.sqrt(Math.max(0,1-(1-L)**2)))+K,zone:o.zones[0],seam:Math.abs(L-.74)*F+(L===.74?0:.003)});for(let L of[.36,.2,.07,0])D.push({inset:F*L,z:o.half-F*(1-Math.sqrt(1-(1-L)**2)),zone:o.zones[0],seam:F*(.74-L)+.003});for(let L of[0,.1,.3,.62,1])D.push({inset:F*L,z:-o.half+F*(1-Math.sqrt(1-(1-L)**2)),zone:o.zones[1],seam:.03+F*L});for(let L of[.28,.6,1].map(K=>K*(o.inner-5e-4)))L>F*1.05&&D.push({inset:L,z:-o.half-H(L-F,o.rear),zone:o.zones[1],seam:.04+L});let Y=[0];for(let L=0;L<x;L++){let K=o.outline[L],I=o.outline[(L+1)%x];Y.push(Y[L]+Math.hypot(K[0]-I[0],K[1]-I[1]))}let C=D.length,E=D.map(L=>Array.from({length:x+1},(K,I)=>new Z(...N(L.inset,L.z,I,L.rise)))),T=new Z,A=new Z,V=new Z,j=(L,K)=>(T.subVectors(E[L][(K+1)%x],E[L][(K+x-1)%x]),A.subVectors(E[L+1][K],E[L-1][K]),V.crossVectors(A,T).normalize(),o.flip&&V.negate(),V),W=L=>{let K=new Z;for(let I=0;I<x;I++)K.add(j(L?C-2:1,I));V.copy(K.normalize())};for(let L=0;L<C;L++)for(let K=0;K<=x;K++){L===0||L===C-1?W(L):j(L,K);let I=D[L],be=Math.exp(-(((I.inset-.2*F)/(.4*F))**2));a(E[L][K].toArray(),V.toArray(),I.seam,Y[K],I.zone,!!o.hinge,!!o.right,be)}for(let L=0;L+1<C;L++)for(let K=0;K<x;K++){let I=y+L*(x+1)+K,be=I+x+1;o.flip?r.push(I,I+1,be,be,I+1,be+1):r.push(I,be,I+1,be,be+1,I+1)}let Q=O.filter(L=>L>F*1.02).length,J=C-(Q+14);t.forEach((L,K)=>{let I=[[...Array(Q).keys()].filter(ie=>ie%2===0||ie===Q-1).concat([0,1,2,3,4,5,6,8,9,11,12,13].map(ie=>Q+ie),J>1?[C-2,C-1]:[C-1]),[...Array(Q).keys()].filter(ie=>ie%2===0||ie===Q-1).concat([0,2,4,6,8,9,11,13].map(ie=>Q+ie),J>1?[C-2,C-1]:[C-1]),[0,Q>>1,Q-2,Q-1,...[0,2,4,6,8,9,11,13].map(ie=>Q+ie),C-1]][K].filter((ie,me,je)=>ie<C&&je.indexOf(ie)===me),be=K0(o.outline,[7e-4,.0018,.004][K],[.1,.16,.24][K]);for(let ie=0;ie+1<I.length;ie++)for(let me=0;me+1<be.length;me++){let je=y+I[ie]*(x+1)+be[me],We=y+I[ie]*(x+1)+be[me+1],Qe=y+I[ie+1]*(x+1)+be[me],wt=y+I[ie+1]*(x+1)+be[me+1];o.flip?L.push(je,We,Qe,Qe,We,wt):L.push(je,Qe,We,Qe,wt,We)}})}let m=o=>(o-.45)*.13,g=Y0(e);h({outline:g.pts,middle:g.middle,inner:.32,half:.078,fillet:.058,front:.046,rear:.014,zones:[W0,U0],flip:!0,place:(o,x,y)=>[o,x,-y+m(x)-.15*o*o]}),(e==="classic"||e==="royal")&&h({outline:Kt(-.315,.315,.8,1.07,[.09,.115,.115,.09],56),middle:[0,.935],inner:.13,half:.036,fillet:.036,front:.034,rear:0,zones:[Qo,Qo],flip:!0,place:(o,x,y)=>[o,x,-y-.112+m(x)-.15*o*o]}),h({outline:Kt(-.348,.348,-.045,.665,[.02,.09,.09,.02],56),middle:[0,.31],inner:.33,half:.094,fillet:.058,front:.036,rear:0,zones:[ua,ua],hinge:!0,place:(o,x,y)=>[o,.385+y-.034*Math.max(0,(x-.44)/.22)**2+.035*(x/.66),-x]}),h({outline:Kt(-.348,.348,.075,.325,[.03,.03,.03,.03],32),middle:[0,.2],inner:.12,half:.05,fillet:.026,front:.012,rear:0,zones:[ua,ua],flip:!0,place:(o,x,y)=>[o,x,-.575-y]});let n=.665,l=.715,c=.095;for(let o of[-1,1]){h({outline:Kt(-.035,l,.05,n,[.03,c,.05,.03],52),middle:[.34,.36],inner:.29,half:.097,fillet:.034,front:.004,rear:.004,zones:[Zo,Zo],right:o>0,place:(C,E,T)=>[o*.45+T,E,-C]});let x=[],y=(C,E,T,A)=>{let V=x[x.length-1];x.push([C,E,T,A,V?V[4]+Math.hypot(C-V[0],E-V[1]):0])};y(.055,n,0,1);for(let C=1;C<=6;C++)y(.055+(l-c-.055)*(C/6),n,0,1);for(let C=1;C<=9;C++){let E=C/9*Math.PI/2;y(l-c+c*Math.sin(E),n-c+c*Math.cos(E),Math.sin(E),Math.cos(E))}for(let C=1;C<=4;C++)y(l,n-c-(n-c-.13)*(C/4),1,0);let z=.062,R=.0075,P=[[-z-.0045,-.003,-1,0,Me],[-z-.0045,R-.001,-1,.5,Me],[-z-.0035,R+6e-4,-.3,1,Me],[-z,R+6e-4,0,1,Me],[-z,R,-.25,1,Yt],[-z+.006,R+.0016,-.12,1,Yt],[0,R+.0026,0,1,Yt],[z-.006,R+.0016,.12,1,Yt],[z,R,.25,1,Yt],[z,R+6e-4,0,1,Me],[z+.0035,R+6e-4,.3,1,Me],[z+.0045,R-.001,1,.5,Me],[z+.0045,-.003,1,0,Me]],N=i.length/3,H=P.length;for(let[C,E,T,A,V]of x)for(let[j,W,Q,J,L]of P){let K=Math.hypot(Q,J);a([o*.45+j,E+A*W,-(C+T*W)],[Q/K,A*J/K,-(T*J)/K],.5,V,L,!1,o>0,j)}for(let C=0;C+1<x.length;C++)for(let E=0;E+1<H;E++){let T=N+C*H+E,A=T+H;r.push(T,T+1,A,A,T+1,A+1)}t.forEach((C,E)=>{let T=E>1?[0,6,9,12,15,19]:[0,3,6,8,10,12,15,19],A=E>1?[0,3,4,8,9,12]:[0,2,3,4,6,8,9,10,12];for(let V=0;V+1<T.length;V++)for(let j=0;j+1<A.length;j++){let W=N+T[V]*H+A[j],Q=N+T[V]*H+A[j+1],J=N+T[V+1]*H+A[j],L=N+T[V+1]*H+A[j+1];C.push(W,Q,J,J,Q,L)}});for(let[C,E]of[[0,1],[x.length-1,-1]]){let[T,A,V,j,W]=x[C],Q=a([o*.45,A,-T],[0,E<0?-1:0,E>0?1:0],.5,W,Me,!1,o>0,0);for(let J=0;J+1<H;J++){let L=N+C*H+J;for(let K of[r,...t])E>0?K.push(Q,L+1,L):K.push(Q,L,L+1)}}let D=[o*.45,n+.0095,-.54],O=32,F=i.length/3,Y=[[.0525,-.002,1,.2,Me],[.052,.0025,.8,.6,Me],[.0495,.0045,.2,1,Me],[.0455,.0045,-.2,1,Me],[.0425,.0025,-.7,.7,Me],[.0415,-.001,-1,.1,Me],[.0415,-.001,-1,.1,Xt],[.039,.0012,-1,.4,Xt],[1e-4,.001,0,1,Xt]];for(let[C,E,T,A,V]of Y)for(let j=0;j<=O;j++){let W=j/O*Math.PI*2,Q=Math.hypot(T,A);a([D[0]+C*Math.cos(W),D[1]+E,D[2]+C*Math.sin(W)],[T*Math.cos(W)/Q,A/Q,T*Math.sin(W)/Q],.5,C/.0415,V,!1,o>0,0)}for(let C=0;C+1<Y.length;C++)if(C!==5)for(let E=0;E<O;E++){let T=F+C*(O+1)+E,A=T+O+1;r.push(T,A,T+1,A,A+1,T+1)}t.forEach((C,E)=>{let T=E>1?[[0,3,5],[6,8]]:[[0,2,3,5],[6,7,8]],A=E>1?4:E?2:1;for(let V of T)for(let j=0;j+1<V.length;j++)for(let W=0;W<O;W+=A){let Q=F+V[j]*(O+1)+W,J=F+V[j+1]*(O+1)+W;C.push(Q,J,Q+A,J,J+A,Q+A)}})}let w=(o,x,y,z,R,P,N)=>{let H=new $a(z-o,R-x,P-y).translate((o+z)/2,(x+R)/2,(y+P)/2),D=i.length/3;for(let O=0;O<24;O++)a([0,1,2].map(F=>H.attributes.position.array[O*3+F]),[0,1,2].map(F=>H.attributes.normal.array[O*3+F]),.5,0,N,!1,!1,0);for(let O of H.index.array)for(let F of[r,...t])F.push(D+O);H.dispose()};w(-.356,.52,-.585,-.345,.572,-.475,Me);for(let o of[-.578,-.527])w(-.346,.527,o,-.3445,.565,o+.046,Xt),w(-.346,.531,o+.004,-.341,.561,o+.042,Me);let p=new $a(.76,.09,.56).translate(0,.045,-.27),u=i.length/3;for(let o=0;o<24;o++)a([0,1,2].map(x=>p.attributes.position.array[o*3+x]),[0,1,2].map(x=>p.attributes.normal.array[o*3+x]),.5,0,Xt,!1,!1,0);for(let o of p.index.array)for(let x of[r,...t])x.push(u+o);let d=new rt;return d.setAttribute("position",new Ne(i,3)),d.setAttribute("normal",new Ne(b,3)),d.setAttribute("kind",new Ne(v,3)),d.setAttribute("work",new Ne(Z0(i,b,f,v),4)),d.setIndex(r),d.userData.levels=[d.index,...t.map(o=>new ha(new Uint16Array(o),1))],d}function Z0(e,i,b,f){let v=(m,g,n,l,c)=>{let w=Math.abs(m-l[0])-l[3]+c,p=Math.abs(g-l[1])-l[4]+c,u=Math.abs(n-l[2])-l[5]+c;return Math.hypot(Math.max(w,0),Math.max(p,0),Math.max(u,0))+Math.min(0,Math.max(w,p,u))-c},r=(m,g,n)=>{let l=g;for(let c of[-.9,0,.9]){let w=g>.6?.15:.03,p=Math.abs(m-c)-.395+w,u=Math.abs(g-.62)-.5+w,d=Math.hypot(Math.max(p,0),Math.max(u,0))+Math.min(0,Math.max(p,u))-w,o=Math.abs(n-(g-.45)*.13)-.035;l=Math.min(l,Math.hypot(Math.max(d,0),Math.max(o,0))+Math.min(0,Math.max(d,o)),v(m,g,n,[c,.215,-.3,.335,.215,.32],.05))}for(let c of[-1.35,-.45,.45,1.35])l=Math.min(l,v(m,g,n,[c,.325,-.335,.085,.325,.36],.03));return l},t=new Float32Array(e.length/3*4),a=22,h=new Map;for(let m=0;m*3<e.length;m++){let[g,n,l]=e.slice(m*3,m*3+3),[c,w,p]=i.slice(m*3,m*3+3),u=[g,n,l,c,w,p].map(x=>x.toFixed(2)).join(),d=h.get(u);if(d===void 0){let x=0;for(let y=0;y<a;y++){let z=1-(2*y+1)/a,R=2.399963*y,P=Math.sqrt(1-z*z),N=c+P*Math.cos(R)*.98,H=w+z*.98,D=p+P*Math.sin(R)*.98,O=Math.hypot(N,H,D)||1;N/=O,H/=O,D/=O;let F=.025,Y=1;for(let C=0;C<9&&F<.7;C++){let E=r(g+N*F,n+H*F,l+D*F);if(Y=Math.min(Y,E*7/F),E<.002){Y=0;break}F+=Math.max(.02,E)}x+=Math.max(0,Math.min(1,Y))}h.set(u,d=x/a)}let o=f[m*3];t.set([o===9||o===7?Math.max(.75,d):Math.min(1,d*1.12),b[m*3],b[m*3+1],b[m*3+2]],m*4)}return t}var t0=`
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
`,a0=`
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
`;var o0=`
uniform vec2 rimLight;
uniform vec3 rimLeft,rimRight;
vec3 rimColor(vec3 n, float edge) {
float wing=dot(n,cabinRight);
vec3 tone=mix(rimLeft,rimRight,smoothstep(-.4,.4,wing));
vec3 spill=mix(screenLight,screenRight,smoothstep(-.5,.5,wing));
tone=mix(tone,spill/max(.09,max(spill.r,max(spill.g,spill.b))),.68*min(1.,cinemaDim));
vec3 neutral=vec3(dot(tone,vec3(.2126,.7152,.0722)));
return mix(neutral,tone,rimLight.y)*rimLight.x*(.52+.48*abs(wing))*edge;
}`;var ee=e=>({main:13221015,second:10983023,thread:15326400,carpet:6964274,paint:7480113,metal:16181720,wood:16770766,dial:16771789,glow:[16752704,16752704],power:0,category:"signature",...e}),Dt={leather:ee({name:"Classic leather",note:"Grained hide with saddle stitching",tint:!0,swatch:"linear-gradient(135deg,#e6d5b2,#9c8a66)"}),quilt:ee({name:"Diamond quilt",note:"Padded diamonds, contrast thread",tint:!0,thread:16761466,charm:"crystal",swatch:"repeating-linear-gradient(45deg,#0000 0 9px,#ffc27a 9px 10px),repeating-linear-gradient(-45deg,#0000 0 9px,#ffc27a 9px 10px),#5b1520"}),croc:ee({name:"Crocodile",note:"Glossy scales, gold trim",tint:!0,thread:14197324,metal:16762218,wood:9071192,swatch:"radial-gradient(circle at 30% 30%,#4c8a6a,#0d2a22 60%)"}),army:ee({name:"Army",note:"Ripstop camouflage and webbing",main:7039813,second:3093796,thread:10129251,carpet:2829344,paint:4870454,metal:4934980,wood:5857343,dial:10354570,charm:"tags",swatch:"radial-gradient(circle at 25% 35%,#2c3020 22%,#0000 23%),radial-gradient(circle at 70% 65%,#5b4a30 26%,#0000 27%),#76784c"}),safari:ee({name:"Safari",note:"Tiger stripes over soft hide",main:14256686,second:2759184,thread:15778426,carpet:3678735,paint:10119716,metal:16763768,wood:14262378,swatch:"repeating-linear-gradient(100deg,#e2953a 0 9px,#1c120a 9px 13px)"}),seventies:ee({name:"Seventies",category:"eras",note:"Racing stripes and corduroy",palette:[6893338,12536858,15372073,15648879,2716531],shades:{Sunset:{},Avocado:{main:15326382,second:4868636,carpet:6054952,paint:7240236,palette:[4012564,6253346,9740346,14856764,11818012],swatch:"linear-gradient(90deg,#3d3a14 20%,#5f6b22 20% 40%,#94a03a 40% 60%,#e2b23c 60% 80%,#b4541c 80%)"},Ocean:{main:15262415,second:1915468,carpet:2052200,paint:2058890,palette:[1389130,2058890,6009016,15785120,14711354],swatch:"linear-gradient(90deg,#15324a 20%,#1f6a8a 20% 40%,#5bb0b8 40% 60%,#f0dca0 60% 80%,#e07a3a 80%)"},Plum:{main:15654348,second:4069944,carpet:6563918,paint:8006234,palette:[4069944,8006234,13127802,15771768,15255642],swatch:"linear-gradient(90deg,#3e1a38 20%,#7a2a5a 20% 40%,#c8507a 40% 60%,#f0a878 60% 80%,#e8c85a 80%)"}},main:15257503,second:8011032,thread:16773327,carpet:11818012,paint:13789470,metal:16773338,wood:16763024,charm:"dice",swatch:"linear-gradient(90deg,#6b2f14 20%,#c8501c 20% 40%,#ee9a2e 40% 60%,#f3d38a 60% 80%,#2c7a78 80%)"}),lowrider:ee({name:"Lowrider",note:"Crushed velvet, candy flake paint",main:7999536,second:3802648,thread:16765562,carpet:4852256,paint:11801148,metal:16765066,wood:9054773,glow:[16726634,16753210],power:.35,charm:"dice",swatch:"radial-gradient(circle at 50% 50%,#d92c5c,#4a0618 70%)"}),psychedelic:ee({name:"Psychedelic",note:"Living liquid colour",main:16777215,second:5904538,thread:16777215,carpet:3805280,paint:8003504,metal:16769279,wood:16748752,dial:16754928,glow:[16728e3,3596543],power:.55,charm:"ball",swatch:"conic-gradient(from 40deg,#ff3f9a,#ffb02e,#7dff5a,#2ee0ff,#8a4dff,#ff3f9a)"}),galaxy:ee({name:"Galaxy",note:"Nebula hide with twinkling stars",main:1841216,second:855074,thread:10466559,carpet:789276,paint:1380922,metal:13621503,wood:5921434,dial:12110079,glow:[6970623,3586303],power:.4,charm:"crystal",swatch:"radial-gradient(circle at 70% 30%,#c46bff 0,#0000 35%),radial-gradient(circle at 25% 75%,#2e8bff 0,#0000 40%),#0b0a20"}),tech:ee({name:"Carbon tech",note:"Carbon fibre, hex pads, live circuits",main:2303788,second:1184791,thread:5232895,carpet:1053204,paint:11187389,metal:10134701,wood:3356733,dial:9431295,glow:[3066111,3066111],power:.45,charm:"ring",swatch:"linear-gradient(120deg,#0000 60%,#2ec8ff 61% 65%,#0000 66%),repeating-linear-gradient(45deg,#1b1f23 0 4px,#30363c 4px 8px)"}),neon:ee({name:"Neon grid",note:"Black glass, every seam a light tube",main:461069,second:263431,thread:3073791,carpet:197638,paint:329482,metal:790806,wood:658706,dial:10482943,glow:[1629439,16742938],power:1,charm:"ring",swatch:"linear-gradient(90deg,#0000 47%,#18dcff 48% 52%,#0000 53%),linear-gradient(0deg,#0000 47%,#ff7a1a 48% 52%,#0000 53%),#05070b"}),hologram:ee({name:"Hologram",note:"Pearl skin that shifts as you move",main:14673650,second:12109020,thread:16777215,carpet:9082036,paint:13621486,metal:16777215,wood:14213375,dial:13693183,glow:[11832575,7012330],power:.4,charm:"crystal",swatch:"linear-gradient(120deg,#ffc2ec,#c2d8ff 35%,#b8ffe6 65%,#fff3b8)"}),"living-lava":ee({name:"Living lava",category:"living",note:"Melt drifts and breathes under cooled rock",main:1906453,second:1183245,thread:16742954,carpet:1314059,paint:1708560,metal:6970456,wood:4861992,dial:16752736,glow:[16730640,16747038],power:.6,swatch:"radial-gradient(circle at 60% 40%,#ffb02e,#e63a0a 25%,#1a0f0c 60%)"}),deco:ee({name:"Art Deco",category:"eras",note:"1920s gilded fans on velvet",main:997940,second:663838,thread:14727264,carpet:794396,paint:728860,metal:16764794,wood:6965818,dial:16769696,palette:[666150,1331274,14857304,16777215,0],shades:{Emerald:{},Midnight:{second:791088,carpet:659238,paint:725040,palette:[791088,1845864,14857304,16777215,0],swatch:"radial-gradient(circle at 50% 100%,#0000 30%,#e2b458 31% 35%,#0000 36% 55%,#e2b458 56% 60%,#0000 61%),#15205a"},Blush:{second:6961724,carpet:4859432,paint:9065044,palette:[13208970,15252658,10119722,16777215,0],swatch:"radial-gradient(circle at 50% 100%,#0000 30%,#9a6a2a 31% 35%,#0000 36% 55%,#9a6a2a 56% 60%,#0000 61%),#e0aca4"}},swatch:"radial-gradient(circle at 50% 100%,#0000 30%,#e2b458 31% 35%,#0000 36% 55%,#e2b458 56% 60%,#0000 61%),#104038"}),diner:ee({name:"Diner",category:"eras",note:"1950s two-tone sparkle vinyl",main:3125416,second:3125416,thread:16777215,carpet:2236962,paint:3520688,metal:16777215,wood:15790320,charm:"dice",palette:[2795680,16183780,14823994,1052690,16777215],shades:{Turquoise:{},Cherry:{paint:12853292,palette:[12853292,16183780,1052690,1052690,16777215],swatch:"linear-gradient(90deg,#c4202c 50%,#f6f1e4 50%)"},Pink:{paint:15764654,palette:[15763628,16315630,3816e3,1579036,16777215],swatch:"linear-gradient(90deg,#f088ac 50%,#f8f4ee 50%)"}},swatch:"linear-gradient(90deg,#2aa8a0 46%,#e2323a 46% 52%,#f6f1e4 52%)"}),atomic:ee({name:"Atomic",category:"eras",note:"1950s boomerangs and starbursts",main:15327172,second:2060144,thread:2763304,carpet:2382170,paint:2787976,wood:16767144,palette:[15392706,2064256,14196778,14177070,2894890],swatch:"radial-gradient(circle at 30% 35%,#d8532e 18%,#0000 19%),radial-gradient(circle at 70% 65%,#1f7f80 22%,#0000 23%),#eadfc2"}),mod:ee({name:"Mod",category:"eras",note:"1960s op-art in gloss vinyl",main:16777215,second:1315862,thread:16777215,carpet:1579034,paint:15225118,metal:16777215,wood:3158068,palette:[15884842,16774370,14689914,16760878,1577500],shades:{Pop:{},"Black and white":{paint:1579034,palette:[1052690,16052972,1052690,16052972,1052690],swatch:"radial-gradient(circle,#101012 22%,#f4f2ec 23% 45%,#101012 46%)"},Mint:{paint:2792070,palette:[2792070,16052960,1854560,15775802,1057836],swatch:"radial-gradient(circle,#f0b83a 22%,#1c4c60 23% 45%,#f4f2e0 46% 60%,#2a9a86 61%)"}},swatch:"radial-gradient(circle,#ffc02e 22%,#e0267a 23% 42%,#fff4e2 43% 58%,#f2622a 59%)"}),flower:ee({name:"Flower power",category:"eras",note:"1960s daisies everywhere",main:15235614,second:8010258,thread:16773848,carpet:9059348,paint:15769642,palette:[14182428,16773852,16172090,15223416,8010258],shades:{Tangerine:{},Lilac:{second:4860508,carpet:4860508,paint:10119872,palette:[9067184,16774896,16177226,15764144,15245344],swatch:"radial-gradient(circle,#e8a020 18%,#fff6f0 19% 46%,#8a5ab0 47%)"},Lime:{second:2906664,carpet:2906664,paint:9223220,palette:[8827954,16776168,16179274,15757354,15769630],swatch:"radial-gradient(circle,#f0a01e 18%,#fffbe8 19% 46%,#86b432 47%)"}},swatch:"radial-gradient(circle,#7a3a12 18%,#fff2dc 19% 46%,#d8681c 47%)"}),sunset:ee({name:"Seventies sunset",category:"eras",note:"A rainbow arch on every seat",main:15257503,second:8011032,thread:16773327,carpet:10111516,paint:15245376,metal:16773338,wood:16763024,palette:[7024404,12075036,15235114,15904832,16178330],shades:{Desert:{},Lagoon:{main:15525072,second:2115674,carpet:2054762,paint:3840672,palette:[1523802,2062984,6076584,15779936,15237178],swatch:"radial-gradient(circle at 50% 100%,#e8803a 25%,#f0c860 26% 38%,#5cb8a8 39% 51%,#1f7a88 52% 64%,#ece4d0 65%)"},Grape:{main:15785934,second:4857928,carpet:6040152,paint:10111622,palette:[4857928,9058938,14180474,15769712,16177296],swatch:"radial-gradient(circle at 50% 100%,#f6d890 25%,#f0a070 26% 38%,#d8607a 39% 51%,#8a3a7a 52% 64%,#f0dfce 65%)"}},swatch:"radial-gradient(circle at 50% 100%,#f6dc9a 25%,#f2b040 26% 38%,#e8782a 39% 51%,#b8401c 52% 64%,#e8cf9f 65%)"}),wallpaper:ee({name:"Seventies wallpaper",category:"eras",note:"Flocked circles from the living room",main:12084510,second:5909522,thread:15784096,carpet:8010260,paint:12084510,wood:16763024,palette:[5909522,15239714,16048304,12076570,5909522],shades:{Brown:{},Olive:{second:3816468,carpet:4869660,paint:8160300,palette:[3816468,10002484,15787704,14192670,3816468],swatch:"radial-gradient(circle,#3a3c14 16%,#98a034 17% 30%,#d8901e 31% 42%,#f0e6b8 43% 58%,#3a3c14 59%)"},Teal:{second:1195076,carpet:1723476,paint:2783872,palette:[1195076,3840664,15786688,14706218,1195076],swatch:"radial-gradient(circle,#123c44 16%,#3a9a98 17% 30%,#e0662a 31% 42%,#f0e2c0 43% 58%,#123c44 59%)"}},swatch:"radial-gradient(circle,#5a2c12 16%,#e88a22 17% 30%,#b8461a 31% 42%,#f4e0b0 43% 58%,#5a2c12 59%)"}),disco:ee({name:"Disco",category:"eras",note:"Sequins and a turning mirror ball",main:14211300,second:1839140,thread:13680864,carpet:1707556,paint:5909114,metal:16777215,wood:5257824,dial:16761072,glow:[16730816,6974207],power:.45,charm:"ball",palette:[14080228,13122200,0,0,0],shades:{"Silver and pink":{},Gold:{second:2758664,carpet:2758664,paint:10512924,glow:[16752688,16734768],palette:[15775818,11028508,0,0,0],swatch:"repeating-radial-gradient(circle at 50% 50%,#f0b84a 0 2px,#a8481c 3px 5px)"},Ocean:{second:530476,carpet:530476,paint:1723018,glow:[3191039,8018687],palette:[5818592,2771648,0,0,0],swatch:"repeating-radial-gradient(circle at 50% 50%,#58c8e0 0 2px,#2a4ac0 3px 5px)"}},swatch:"repeating-radial-gradient(circle at 50% 50%,#e4e6f0 0 2px,#c83a98 3px 5px)"}),memphis:ee({name:"Memphis",category:"eras",note:"1980s squiggles, dots and zigzags",main:16051420,second:1579036,thread:1579036,carpet:15774920,paint:2799792,metal:16777215,wood:16765040,palette:[16183005,9428178,16233414,16171566,15222842],swatch:"radial-gradient(circle at 28% 30%,#e8483a 16%,#0000 17%),linear-gradient(45deg,#0000 46%,#18181c 47% 53%,#0000 54%),linear-gradient(90deg,#8fdcd2 50%,#f7b3c6 50%)"}),miami:ee({name:"Miami nights",category:"eras",note:"1980s slatted sun and neon grid",main:5905018,second:2755648,thread:16743120,carpet:1443358,paint:3805280,metal:16767231,wood:5909120,dial:16751336,glow:[16726696,2808063],power:.7,charm:"ring",palette:[15749258,9054874,2756704,16730762,16764992],swatch:"radial-gradient(circle at 50% 45%,#ffd040 0,#ff4a8a 34%,#0000 35%),linear-gradient(#2a1060,#8a2a9a 60%,#f0508a)"}),windbreaker:ee({name:"Tracksuit",category:"eras",note:"1990s crinkled nylon blocks",main:2074784,second:3811960,thread:15790324,carpet:2761816,paint:6961840,metal:16777215,wood:5917328,palette:[1483676,5910704,15218826,1841736,16039978],swatch:"linear-gradient(115deg,#16a39c 30%,#f0f0f4 30% 34%,#5a30b0 34% 60%,#f0f0f4 60% 64%,#e8388a 64%)"}),y2k:ee({name:"Y2K",category:"eras",note:"See-through sweets and silver",main:2798800,second:10134704,thread:16777215,carpet:5925496,paint:12109008,metal:16777215,wood:11583696,dial:9498879,glow:[4249855,4249855],power:.25,shades:{Aqua:{},Tangerine:{main:15759900,dial:16763024,glow:[16748592,16748592],swatch:"radial-gradient(circle at 35% 30%,#fff 8%,#ff9a40 30%,#c04a08)"},Lime:{main:8045596,dial:13696912,glow:[10551104,10551104],swatch:"radial-gradient(circle at 35% 30%,#fff 8%,#a0e040 30%,#3a7008)"},Grape:{main:9062608,dial:14727423,glow:[11563263,11563263],swatch:"radial-gradient(circle at 35% 30%,#fff 8%,#b080f0 30%,#4a1a90)"}},swatch:"radial-gradient(circle at 35% 30%,#fff 8%,#50d0f0 30%,#0a6a90)"}),"pastel-cloud-ombre":ee({name:"Cloud ombr\xE9",category:"pastel",note:"Lavender melts into peach, mint and powder blue",main:14865646,second:14208230,thread:16775922,carpet:12101832,paint:14995424,metal:16774378,wood:16771806,palette:[13153506,15909550,16178368,11982526,11455464],swatch:"linear-gradient(160deg,#c8b4e2,#f2c2ae,#b6d6be,#aecbe8)"}),"pastel-watercolor":ee({name:"Watercolor",category:"pastel",note:"Damp washes that drift on cotton paper",main:15261908,second:13945048,thread:16775920,carpet:11581636,paint:14472416,metal:16774378,wood:16771806,palette:[15764644,8827116,10280110,16301180,11834604],swatch:"radial-gradient(circle at 30% 35%,#e8a0b0b0,#0000 50%),radial-gradient(circle at 70% 60%,#98b8e0c0,#0000 50%),#f2ece2"}),"pastel-macaron":ee({name:"Macaron",category:"pastel",note:"Frosted velvet with a cream filling",main:12111766,second:11059080,thread:16773850,carpet:9084016,paint:12374684,metal:16774372,wood:16773340,shades:{Pistachio:{},"Rose milk":{main:15643322,second:14458536,carpet:11565700,paint:15775936,swatch:"linear-gradient(#eeb2ba 42%,#fff2da 42% 58%,#eeb2ba 58%)"},Buttercream:{main:15916196,second:14862992,carpet:11573864,paint:16048300,swatch:"linear-gradient(#f2dca4 42%,#fffaf0 42% 58%,#f2dca4 58%)"},Periwinkle:{main:11450086,second:10265812,carpet:7634088,paint:11844842,swatch:"linear-gradient(#aeb6e6 42%,#fff2da 42% 58%,#aeb6e6 58%)"}},swatch:"linear-gradient(#b8cf96 42%,#fff2da 42% 58%,#b8cf96 58%)"}),"pastel-aurora-silk":ee({name:"Aurora silk",category:"pastel",note:"Slow ribbons on matte pearl",main:15789286,second:14736610,thread:16777215,carpet:12104900,paint:15263470,metal:16775924,wood:16774380,palette:[15789028,10935492,15774908,12889314,11325414],swatch:"linear-gradient(165deg,#f0ebe4 15%,#a6dcc4 30%,#f0ebe4 45%,#f0b4bc 60%,#c4ace2 78%,#f0ebe4)"}),"yarn-self-knitting":ee({name:"Self-knitting yarn",category:"yarn",note:"New stitches ripple across the rows",main:15251648,second:9072776,thread:16773344,carpet:8022656,paint:14201028,metal:16774378,wood:16771284,palette:[15771828,16173210,16049840,11064500,11057380],swatch:"repeating-linear-gradient(0deg,#f0a8b4 0 5px,#f6c89a 5px 10px,#a8d4b4 10px 15px,#a8b8e4 15px 20px)"}),"yarn-cable-knit":ee({name:"Cable knit",category:"yarn",note:"A chunky plaited blanket",main:15392712,second:9075298,thread:16774884,carpet:6970440,paint:12101252,metal:16773340,wood:16769208,shades:{Oat:{},Rust:{main:12081708,second:5909528,carpet:4858900,paint:10111524,swatch:"repeating-linear-gradient(60deg,#b85a2c 0 5px,#8a3e1c 5px 8px)"},Forest:{main:4880986,second:2112042,carpet:1847330,paint:3826248,swatch:"repeating-linear-gradient(60deg,#4a7a5a 0 5px,#2e5440 5px 8px)"},Blush:{main:15381688,second:9067108,carpet:7226960,paint:14195364,swatch:"repeating-linear-gradient(60deg,#eab4b8 0 5px,#c88c94 5px 8px)"}},swatch:"repeating-linear-gradient(60deg,#eadfc8 0 5px,#c4b494 5px 8px)"}),"yarn-granny-square":ee({name:"Granny squares",category:"yarn",note:"Crochet patchwork, gently breathing",main:16049872,second:6965852,thread:16773854,carpet:5915218,paint:14192804,metal:16773340,wood:16769216,palette:[15765660,16170104,15916164,9226408,9742560],shades:{Pastel:{},Seventies:{second:4859924,carpet:4859924,paint:13132830,thread:16048824,palette:[13127708,15243816,15782e3,8030764,8010264],swatch:"radial-gradient(circle,#f0d070 18%,#c8501c 19% 34%,#7a8a2c 35% 50%,#f4e2b8 51%)"}},swatch:"radial-gradient(circle,#f2dc84 18%,#f0909c 19% 34%,#94a8e0 35% 50%,#fff2de 51%)"}),"yarn-rainbow-loom":ee({name:"Rainbow loom",category:"yarn",note:"Colored threads weave themselves in",main:15787730,second:12100748,thread:16777215,carpet:9075304,paint:14733492,metal:16774372,wood:16771276,palette:[15630222,16101473,15785074,7652508,8362208],swatch:"repeating-linear-gradient(0deg,#0000 0 4px,#7f98e0aa 4px 6px),repeating-linear-gradient(90deg,#f0e6d2 0 4px,#ee7f8e 4px 6px,#f0e6d2 6px 10px,#74c49c 10px 12px)"}),"felt-embroidered-stars":ee({name:"Felt and stars",category:"yarn",note:"Stitched constellations that twinkle",main:9083600,second:5923988,thread:16174178,carpet:4870264,paint:8030916,metal:16770736,wood:15259880,palette:[9083600,13148360,10142916,0,0],charm:"crystal",swatch:"radial-gradient(circle at 30% 30%,#f6cc62 9%,#0000 10%),radial-gradient(circle at 70% 60%,#fff 7%,#0000 8%),#8a9ad0"}),"liquid-mercury":ee({name:"Liquid mercury",category:"living",note:"A mirror that ripples",main:15133424,second:14212324,thread:16777215,carpet:1711136,paint:13159636,metal:16777215,wood:6318192,dial:14741759,shades:{Mercury:{},Gold:{main:16760912,second:15773768,paint:14721072,metal:16767120,swatch:"linear-gradient(130deg,#6a4210,#ffe0a0 30%,#b87a1c 50%,#fff0c0 70%,#8a5a14)"},Rose:{main:16036e3,second:15246484,paint:14193796,metal:16767180,swatch:"linear-gradient(130deg,#6a3a32,#ffd8cc 30%,#c0786a 50%,#ffe8e0 70%,#8a4e44)"}},swatch:"linear-gradient(130deg,#30343a,#f4f8ff 30%,#7a828c 50%,#ffffff 70%,#4a5058)"}),"bioluminescent-coral":ee({name:"Deep-sea coral",category:"living",note:"Glowing veins that breathe",main:662052,second:397336,thread:2803928,carpet:264720,paint:530474,metal:9089216,wood:2771546,dial:9502719,glow:[1630463,16726736],power:.45,charm:"crystal",palette:[1367284,15741640,0,0,0],swatch:"radial-gradient(circle at 30% 40%,#14dcf4,#0000 34%),radial-gradient(circle at 72% 62%,#f032c8,#0000 34%),#061018"}),"audio-eq-velvet":ee({name:"Equalizer velvet",category:"living",note:"Gold threads that move with sound",main:2363438,second:1181720,thread:15249488,carpet:919060,paint:1838120,metal:16767120,wood:4862032,dial:16767120,glow:[16752688,16726656],power:.35,palette:[16758330,16734842,9067775,0,0],swatch:"linear-gradient(90deg,#0000 12%,#ffb63a 12% 24%,#0000 24% 38%,#ff5a7a 38% 50%,#0000 50% 64%,#8a5cff 64% 76%,#0000 76%),#1a0c24"}),"alien-goo":ee({name:"Alien goo",category:"living",note:"Slime with slow rising bubbles",main:4900922,second:1313822,thread:11599728,carpet:788500,paint:2757192,metal:13172672,wood:3824186,dial:11599760,glow:[6356784,10502399],power:.5,palette:[3984424,8006864,0,0,0],swatch:"radial-gradient(circle at 35% 60%,#d8ffa0 9%,#0000 10%),radial-gradient(circle at 65% 35%,#d8ffa0 13%,#0000 14%),linear-gradient(140deg,#3ccc28,#7a2cd0)"}),"crt-scanline":ee({name:"CRT terminal",category:"living",note:"Scanlines, typing and a rare glitch",main:528392,second:9077872,thread:3866474,carpet:2763302,paint:10130042,metal:13157560,wood:6973018,dial:8060826,glow:[3211104,3211104],power:.3,palette:[3473250,0,0,0,0],shades:{Green:{},Amber:{thread:16756784,dial:16760928,glow:[16751136,16751136],palette:[16753182,0,0,0,0],swatch:"repeating-linear-gradient(#ffa21e 0 2px,#1a0e02 2px 4px)"},Blue:{thread:7389439,dial:10541311,glow:[4231423,4231423],palette:[6599935,0,0,0,0],swatch:"repeating-linear-gradient(#64b4ff 0 2px,#040c1a 2px 4px)"}},swatch:"repeating-linear-gradient(#34ff62 0 2px,#041a08 2px 4px)"}),"hairy-fur":ee({name:"Shaggy fur",category:"cozy",note:"Real layered hair that sways",main:5913124,second:1839114,thread:3810326,carpet:1839628,paint:3810328,metal:16769208,wood:13146736,fur:.026,shades:{Bear:{},Flokati:{main:16446176,second:12891284,carpet:9067060,paint:13141050,fur:.036,swatch:"repeating-conic-gradient(from 10deg,#f4ead4 0 14deg,#d8c8a8 14deg 24deg)"},Yeti:{main:16299212,second:10508408,carpet:8012896,paint:15241392,fur:.036,swatch:"repeating-conic-gradient(from 10deg,#f8b4cc 0 14deg,#e090b0 14deg 24deg)"},Monster:{main:4886752,second:1585258,carpet:1714776,paint:3828416,fur:.036,swatch:"repeating-conic-gradient(from 10deg,#4a90e0 0 14deg,#2a62b0 14deg 24deg)"}},swatch:"repeating-conic-gradient(from 10deg,#6a4428 0 14deg,#3a2212 14deg 24deg)"}),"arcade-90s-carpet":ee({name:"Arcade carpet",category:"cozy",note:"Blacklight squiggles and tiny planets",main:657936,second:920598,thread:4251903,carpet:657938,paint:1313832,metal:14207231,wood:3811936,dial:10551216,glow:[9056511,16724160],power:.45,palette:[16722592,2156799,16769056,5308240,16742938],swatch:"radial-gradient(circle at 28% 30%,#ff2aa0 12%,#0000 13%),radial-gradient(circle at 72% 40%,#20e8ff 10%,#0000 11%),radial-gradient(circle at 48% 74%,#ffe020 11%,#0000 12%),#0a0a14"}),"persian-kilim-rug":ee({name:"Kilim rug",category:"cozy",note:"Handwoven crimson, gold and indigo",main:10100514,second:4854808,thread:15785136,carpet:3805204,paint:6953502,metal:16767120,wood:14723192,palette:[9576479,1978210,14393404,15523e3,3037778],swatch:"conic-gradient(from 45deg at 50% 50%,#92201f 25%,#1e2f62 0 50%,#dba03c 0 75%,#1e2f62 0)"}),"emerald-tufted-velvet":ee({name:"Tufted velvet",category:"cozy",note:"Deep buttons with brass studs",main:743998,second:403484,thread:15777888,carpet:401432,paint:670250,metal:16766088,wood:11040856,shades:{Emerald:{},"Midnight blue":{main:1452138,second:660016,carpet:527910,paint:1055818,swatch:"radial-gradient(circle,#f0c060 9%,#0000 10%),radial-gradient(circle,#3048a0,#0c1638)"},Plum:{main:5380688,second:2361892,carpet:1837084,paint:3805752,swatch:"radial-gradient(circle,#f0c060 9%,#0000 10%),radial-gradient(circle,#803a7c,#2a0c2a)"}},swatch:"radial-gradient(circle,#f0c060 9%,#0000 10%),radial-gradient(circle,#148a60,#063424)"}),"washed-denim":ee({name:"Washed denim",category:"cozy",note:"Faded twill, orange stitching",main:2902650,second:8014372,thread:15243834,carpet:1845828,paint:2770032,metal:15251592,wood:14725256,shades:{Classic:{},Black:{main:2369068,second:1840144,carpet:1184536,paint:1842724,swatch:"repeating-linear-gradient(35deg,#2a2c34 0 3px,#4a4e58 3px 4px)"},Bleached:{main:8035524,second:11040842,carpet:5928086,paint:8824008,swatch:"repeating-linear-gradient(35deg,#86a8d0 0 3px,#c4d4e8 3px 4px)"}},swatch:"repeating-linear-gradient(35deg,#2c4a7a 0 3px,#6a8ab8 3px 4px)"}),"kintsugi-marble":ee({name:"Kintsugi marble",category:"comedy",note:"Cracked stone mended with gold",main:1184534,second:6974580,thread:15906890,carpet:789518,paint:1052948,metal:16764016,wood:4867136,shades:{Obsidian:{},White:{main:15789544,second:9079956,carpet:6973540,paint:14999770,wood:15260876,swatch:"linear-gradient(115deg,#0000 44%,#f2b84a 45% 49%,#0000 50%),linear-gradient(40deg,#0000 60%,#f2b84a 61% 64%,#0000 65%),#eceae6"}},swatch:"linear-gradient(115deg,#0000 44%,#f2b84a 45% 49%,#0000 50%),linear-gradient(40deg,#0000 60%,#f2b84a 61% 64%,#0000 65%),#16171b"}),"iridescent-soap-bubble":ee({name:"Soap bubble",category:"comedy",note:"Thin film that turns with every glance",main:1053728,second:1053728,thread:16777215,carpet:658452,paint:1053728,metal:15266047,wood:2107448,dial:13693183,glow:[16748768,8450303],power:.2,swatch:"conic-gradient(from 200deg at 40% 40%,#ff8ad0,#ffe07a,#7affc0,#7ab8ff,#c08aff,#ff8ad0)"}),"bubble-wrap":ee({name:"Bubble wrap",category:"comedy",note:"Click the bubbles to pop them",main:12113124,second:6978184,thread:15792383,carpet:5924980,paint:11059408,metal:16777215,wood:13162724,shades:{Clear:{},Pink:{main:15770820,second:9067120,carpet:8015972,paint:14981304,swatch:"radial-gradient(circle at 40% 35%,#fff 10%,#f4b4d0 30%,#c87a9c 62%,#0000 63%),#e8a0c0"},Green:{main:10017952,second:4880984,carpet:4090442,paint:8964240,swatch:"radial-gradient(circle at 40% 35%,#fff 10%,#a8e8b0 30%,#5aa868 62%,#0000 63%),#88d094"}},swatch:"radial-gradient(circle at 40% 35%,#fff 10%,#c8e0ee 30%,#8aa8bc 62%,#0000 63%),#b0ccdc"}),"cardboard-duct-tape":ee({name:"Cardboard",category:"comedy",note:"Duct tape and marker doodles",main:12886132,second:9729100,thread:4864032,carpet:8018484,paint:11041352,metal:11054256,wood:13146720,swatch:"linear-gradient(20deg,#0000 38%,#a8adb2 39% 62%,#0000 63%),repeating-linear-gradient(90deg,#b88850 0 4px,#a07440 4px 5px)"}),"swiss-cheese":ee({name:"Swiss cheese",category:"comedy",note:"Holes included",main:16040508,second:12089368,thread:13142560,carpet:10119708,paint:15775790,metal:16773312,wood:16767104,shades:{Cheese:{},"Melted gold":{main:16760906,second:11036682,paint:14195240,metal:16767120,swatch:"radial-gradient(circle at 32% 36%,#7a4a08 14%,#0000 15%),radial-gradient(circle at 70% 64%,#7a4a08 18%,#0000 19%),linear-gradient(130deg,#ffe49a,#d8921c)"}},swatch:"radial-gradient(circle at 32% 36%,#b87818 14%,#0000 15%),radial-gradient(circle at 70% 64%,#b87818 18%,#0000 19%),#f4c23c"})},Q0={lava:"living-lava"},J0=e=>Dt[e??""]?e:Q0[e??""]??"leather",r0=new Map;function ba(e,i){let b=J0(e),f=b+"/"+i,v=r0.get(f);return v||r0.set(f,v={...Dt[b],...Dt[b].shades?.[i??""]}),v}var s0=`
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
`,er="m.base=second;hidePebble(m,.8);",ne=e=>`
${e.all??""}
if(soft){
vec2 u=cloth();
float px=pix();
if(firm){${e.firm??er}}
else{${e.cloth}}
${e.seam===0?"":`sew(m,${(e.seam??1).toFixed(2)});`}
  }
  ${e.carpet?`if(zone==6.){vec2 u=cloth();float px=pix();${e.carpet}}`:""}
  ${e.paint?`if(zone==10.){vec2 u=cloth();float px=pix();${e.paint}}`:""}
  ${e.wood?`if(zone==7.){${e.wood}}`:""}
`;var tr=`
float rib=u.x/.0042,see=1.-smoothstep(.0005,.0014,px),wale=cos(6.28318*rib);
m.base*=1.-.26*see*(.5-.5*wale);
m.bump+=lift(vec2(-.55*see*sin(6.28318*rib),0.));
satinWeave(m,.35);
m.rough=.88;m.sheen=.16*m.base+.035;`,n0={deco:ne({cloth:`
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
${tr}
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
m.rough=.16;m.coat=1.;m.sheen=vec3(0.);`,firm:"vec2 d;m.bump+=.14*hide(6.,.06,d);m.base=vec3(.62,.65,.69);m.metal=.85;m.rough=.33;",seam:.6})};var St="m.rough=.94;m.coat=0.;m.base=mix(m.base,vec3(1.),.10);m.sheen=m.base*.34+.05;airy(m,.25);",i0={"pastel-cloud-ombre":ne({cloth:`
float drift=fbm(restPoint*1.7+vec3(0.,.012*time,0.));
m.base=ramp(restPoint.y*.72+restPoint.z*.16+abs(restPoint.x)*.20+.34*drift+.004*time);
vec2 d;m.bump+=.42*hide(4.,.06,d);
m.bump+=slopeOf(-.0045*noise3(restPoint*19.));
m.base*=.94+.10*d.x;${St}`,firm:`m.base=ramp(restPoint.y*.72+restPoint.z*.16+abs(restPoint.x)*.20)*.92;hidePebble(m,.5);${St}`,seam:.5}),"pastel-watercolor":ne({cloth:`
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
${St}`,seam:.6}),"pastel-macaron":ne({cloth:`
vec2 d;m.bump+=.5*hide(4.,.032,d);
float sugar=step(.955,hash(floor(restPoint*900.)))*(1.-smoothstep(.0004,.0014,px));
m.base=diffuse*(zone==2.?1.10:1.)*(.90+.16*d.x);
float foot=1.-smoothstep(.0030,.0062,work.y+.0011*(noise3(restPoint*520.)-.5));
m.base=mix(m.base,thread*(.78+.40*noise3(restPoint*430.)),foot);
m.bump+=foot*slopeOf(-.0010*noise3(restPoint*430.));
${St}m.base+=sugar*.10;m.glow+=sugar*.05;`,firm:`m.base=second;hidePebble(m,.5);${St}`,seam:0}),"pastel-aurora-silk":ne({cloth:`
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
${St}m.rough=.84;m.sheen*=1.5;`,firm:`m.base=pal[0]*.92;hidePebble(m,.5);${St}`,seam:.5})},c0={"yarn-self-knitting":ne({cloth:`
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
m.glow+=m.base*.03+gold*star*(.05+.30*twinkle*twinkle);`,seam:.8})};var l0={"living-lava":`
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
m.rough=.14;m.coat=1.;m.sheen=vec3(0.);`,firm:"m.base=second;hidePebble(m,.7);m.rough=.55;",seam:.3})};var f0={"hairy-fur":ne({cloth:`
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
m.rough=.94;m.sheen=.05*m.base+.012;`,firm:"m.base=second;hidePebble(m,.9);"})},m0={"kintsugi-marble":ne({cloth:`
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
m.rough=metal1?.20:.44;m.metal=metal1?1.:0.;m.coat=metal1?0.:.30;m.sheen=metal1?vec3(0.):.06*diffuse;`,seam:0})};var ar=`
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
${o0}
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
${t0}
${a0}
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
`,p0={...n0,...i0,...c0,...l0,...f0,...m0,leather:`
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
`},or=`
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
}`,rr=e=>`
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
}`,_a=new Map;function d0(e){let i=p0[e]?e:"leather";if(!_a.has(i)){let b=ba(i).power>0,f=i==="neon"?"1.":i==="tech"?"(zone==17.?.55:0.)":"0.";_a.set(i,ar+or+s0+rr(b).replace("LINES",f).replace("STYLE",p0[i]))}return _a.get(i)}var Ga=["leather","croc","carbon","canvas","suede","carpet","brushed"],h0=`#version 300 es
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
}`;var ja={...Dt.leather,name:"House velvet",note:"Pressed scrollwork, any color",tint:!0,main:11536924,second:3802376,thread:13769260,carpet:1707804,metal:12104880,power:0,swatch:"linear-gradient(135deg,#d3182c,#5c0610)"},sr={...ja,name:"Corduroy",note:"Soft round wales, any color",swatch:"repeating-linear-gradient(90deg,#b5121f 0 4px,#6c0911 4px 6px)"},nr={...ja,name:"Cinema leather",note:"Pleated hide with twin stitching, mirrors the film, any color",thread:15124378,swatch:"repeating-linear-gradient(90deg,#0000 0 9px,#0006 10px 11px),linear-gradient(160deg,#a8323c,#5c0f18)"},Zt={velvet:ja,lounge:nr,corduroy:sr},va=(e,i)=>Zt[e]??ba(e,i),ir={signature:"Signature",eras:"Decades",pastel:"Pastel",yarn:"Yarn",living:"Living",cozy:"Cozy",comedy:"Comedy"},u0=Object.fromEntries([...Object.entries(Zt),...Object.entries(Dt)].map(([e,i])=>[e,{name:i.name,group:Zt[e]?"House":ir[i.category]??"More",note:i.note,tint:!!i.tint,shades:Object.keys(i.shades??{}),swatch:i.swatch}])),cr=`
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
`,lr={velvet:`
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
}`},fr=`precision highp float;
precision highp int;
#define texture2D texture
#define varying in
`;function mr(e){let i=d0(Zt[e]?"leather":e),b=i.indexOf("void main(){"),f=i.indexOf("bool firm=",b),v=i.indexOf("if(zone==20.){",f);if(b<0||f<0||v<0)throw Error("The Cadillac shader changed shape. See prototypes/classic/wear.ts");let r=(m,g,n)=>{if(!m.includes(g))throw Error("Cadillac shader: missing "+g);return m.replace(g,n)},t=i.slice(0,b);t=r(t,"varying vec3 restPoint,restAxis,P,axis,work;",`in vec3 restPoint;centroid in vec3 restAxis,axis,world;in vec4 sewn;flat in vec3 diffuse,eye;flat in float zone;flat in vec4 state;
#define P restPoint
#define work vec3(sewn.x,max(sewn.y,0.),sewn.z)`),t=r(t,"varying vec2 tex;","#define tex clamp(sewn.wx,0.,1.)"),t=r(t,"uniform float zone,time,","uniform float time,"),t=r(t,"uniform vec3 eye,diffuse,thread,","uniform vec3 thread,"),t=r(t,"vec3 space(vec3 r,float rough){",`${ct}
uniform sampler2D scroll;uniform vec3 woodTone;
${Ot}
vec3 around,coatBump=vec3(0.);float coatRough=.08;
vec3 space(vec3 r,float rough){return roomSpace(world,r,rough,around);}
vec3 carSpace(vec3 r,float rough){`),e==="lounge"&&(t+=cr),t=r(t,"return (dFdx(f)*r1+dFdy(f)*r2)/(abs(d)<1e-12?1e-12:d);",`// Seen edge-on a pixel spans too much hide to hold a slope: fade it out, and cap it.
float flat2=abs(d)/max(1e-20,length(dx)*length(r1));
vec3 s=(dFdx(f)*r1+dFdy(f)*r2)/(abs(d)<1e-14?1e-14:d);
return s*smoothstep(.02,.12,flat2)/max(1.,length(s)/1.2);`);let a=i.slice(f,v);Zt[e]&&(a=a.slice(0,a.lastIndexOf("else if(zone==15.)"))+`else if(zone==15.)m.rough=.9;
`+lr[e]);let h=/zone==7\./.test(a.slice(a.lastIndexOf("else if(zone==15.)")));return{head:t,body:a,trim:h}}var x0=`precision highp float;precision highp int;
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
}`,pr=`if(zone==7.){
m.base=walnut(work.w2,work.z,floor(world.x*2.+.5)+7.*floor(world.z+.5),woodTone,silk);
m.rough=.42;m.metal=0.;m.coat=.85;m.sheen=vec3(0.);m.glow=vec3(0.);m.bump=vec3(0.);
}`.replace("work.w2","sewn.w"),dr="precision highp float;void main(){}",hr=`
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
}`;function xr(e,i){let b=!1,f=new da(i,i,Ga.length,{depthBuffer:!1,generateMipmaps:!0,minFilter:Ze,magFilter:Oe,wrapS:dt,wrapT:dt,anisotropy:8}),v=new ut(i,i,{depthBuffer:!1,type:ht,minFilter:Aa,magFilter:Aa}),r="precision highp float;in vec3 position;void main(){gl_Position=vec4(position,1.);}",t=new ot(2,2),a=new vt,h=h0.replace(`#version 300 es
`,""),m=h.lastIndexOf("void main(){");if(m<0||!h.includes("uniform float layer,size;"))throw Error("The leather texture changed shape. See prototypes/classic/wear.ts");let g=(c,w)=>{let p=new ye(t,new ze({glslVersion:Ee,depthTest:!1,vertexShader:r,fragmentShader:c,uniforms:w}));return p.frustumCulled=!1,p},n=g(`precision highp float;uniform highp sampler2D height;out vec4 pixel;
void main(){
ivec2 p=ivec2(gl_FragCoord.xy);const int m=${i-1};
vec2 s=vec2(texelFetch(height,ivec2((p.x-1)&m,p.y),0).x-texelFetch(height,ivec2((p.x+1)&m,p.y),0).x,texelFetch(height,ivec2(p.x,(p.y-1)&m),0).x-texelFetch(height,ivec2(p.x,(p.y+1)&m),0).x);
pixel=vec4(clamp(.5+.9*s,0.,1.),texelFetch(height,p,0).xy);
}`,{height:{value:v.texture}}),l=new Map;return{texture:f.texture,draw(c){let w=l.get(c);return w||l.set(c,w=(async()=>{let p=g(h.slice(0,m).replace("uniform float layer,size;",`const float layer=${c}.;uniform float size;`)+"void main(){pixel=vec4(surface(gl_FragCoord.xy/size),0.,1.);}",{size:{value:i}}),u=e.getRenderTarget();e.setRenderTarget(v);let d=e.compileAsync(p,a);if(e.setRenderTarget(u),await d,b){p.material.dispose();return}let o=e.getRenderTarget(),x=e.getActiveCubeFace();e.setRenderTarget(v),e.render(p,a),e.setRenderTarget(f,c),e.render(n,a),e.setRenderTarget(o,x),p.material.dispose()})()),w},dispose(){b=!0,f.dispose(),v.dispose(),t.dispose(),n.material.dispose()}}}function b0(e=1024){let i=document.createElement("canvas");i.width=i.height=e;let b=i.getContext("2d",{willReadFrequently:!0});b.fillStyle="#000",b.fillRect(0,0,e,e),b.lineCap=b.lineJoin="round",b.strokeStyle=b.fillStyle="#fff";let f=7,v=()=>(f=f*16807%2147483647)/2147483647,r=l=>{for(let c of[-1,0,1])for(let w of[-1,0,1])b.save(),b.translate(c,w),l(),b.restore()};b.scale(e,e);let t=(l,c,w,p,u,d)=>{let o=[],x=l,y=c,z=w;for(let R=0;R<46;R++){let P=R/46,N=p*.105*(1-.72*P);x+=Math.cos(z)*N,y+=Math.sin(z)*N,z+=u*(.045+.3*P*P),o.push([x,y,z])}r(()=>{for(let P=1;P<o.length;P++)b.lineWidth=.0125*(1-.55*(P/o.length))*(d?.8:1),b.beginPath(),b.moveTo(o[P-1][0],o[P-1][1]),b.lineTo(o[P][0],o[P][1]),b.stroke();for(let P of[9,17,25]){let[N,H,D]=o[P],O=D-u*1.05,F=p*.42*(1-P/60);b.beginPath(),b.moveTo(N,H),b.quadraticCurveTo(N+Math.cos(O-.55)*F*.7,H+Math.sin(O-.55)*F*.7,N+Math.cos(O)*F,H+Math.sin(O)*F),b.quadraticCurveTo(N+Math.cos(O+.55)*F*.7,H+Math.sin(O+.55)*F*.7,N,H),b.fill()}let R=o[o.length-1];b.beginPath(),b.arc(R[0],R[1],.016,0,7),b.fill()}),d<1&&t(o[12][0],o[12][1],o[12][2]-u*1.2,p*.62,-u,d+1)};for(let l=0;l<6;l++)for(let c=0;c<6;c++)t((c+.5*(l%2)+.2*v())/6,(l+.2*v())/6,v()*6.28,.108,(c+l)%2?1:-1,0);let a=b.getImageData(0,0,e,e).data,h=new Float32Array(e*e);for(let l=0;l<h.length;l++)h[l]=a[l*4]/255;let m=e-1;for(let l=0;l<3;l++)for(let c of[1,e]){let w=new Float32Array(h.length);for(let p=0;p<e;p++)for(let u=0;u<e;u++){let d=0;for(let o=-2;o<=2;o++)d+=c===1?h[p*e+(u+o&m)]:h[(p+o&m)*e+u];w[p*e+u]=d/5}h=w}let g=new Uint8Array(e*e*4);for(let l=0;l<e;l++)for(let c=0;c<e;c++){let w=l*e+c,p=420,u=(h[l*e+(c-1&m)]-h[l*e+(c+1&m)])*p,d=(h[(l-1&m)*e+c]-h[(l+1&m)*e+c])*p;g.set([127.5+Math.max(-127,Math.min(127,u)),127.5+Math.max(-127,Math.min(127,d)),h[w]*255,255],w*4)}let n=new $t(g,e,e);return n.wrapS=n.wrapT=dt,n.generateMipmaps=!0,n.minFilter=Ze,n.magFilter=Oe,n.anisotropy=8,n.needsUpdate=!0,n}function v0(e,i,b,f,v,r){let t=xr(e,r?256:512),a=Array.from({length:16},()=>new pa),h={...i,seats:{value:b},order:{value:f},scroll:{value:v},hides:{value:t.texture},teak:{value:null},repeatUV:{value:new xt(1,1)},woodTone:{value:new he},textured:{value:!1},eco:{value:r},time:{value:0},audio:{value:0},pops:{value:a}},m=new Set,g=0;return{shared:h,fabric:n=>Promise.all((n==="lounge"?[0]:Ga.map((l,c)=>c)).map(l=>t.draw(l))),material(n,l){let c=va(n,l),{head:w,body:p,trim:u}=mr(n),d=c.fur?r?7:18:1,o=new ze({name:n,glslVersion:Ee,vertexShader:x0,depthFunc:po,side:mo,fragmentShader:fr+`uniform vec3 cameraPosition;
`+w+it(hr).replace("BODY",()=>p).replace("WALNUT",u?"":pr).replace("GLOW",c.power>0?".55":".4"),uniforms:{...h,layers:{value:d},base:{value:0},furLength:{value:c.fur??0},power:{value:c.power},thread:{value:new he(c.thread)},second:{value:new he(c.second)},glowA:{value:new he(c.glow[0])},glowB:{value:new he(c.glow[1])},pal:{value:Array.from({length:5},(x,y)=>new he(c.palette?.[y]??0))}}});return m.add(o),o},depth:()=>{let n=new ze({glslVersion:Ee,vertexShader:x0,fragmentShader:dr,colorWrite:!1,uniforms:{...h,layers:{value:1},base:{value:0},furLength:{value:0}}});return m.add(n),n},pop(n,l,c){a[g++%16].set(n,l,c,1)},dispose(){m.forEach(n=>n.dispose()),t.dispose()}}}function g0(e,i,b){let f=va(e,i);if(f.tint)return b.clone();let v=f.palette?.filter(Boolean);if(!v?.length)return new he(f.main);let r=new he(0);for(let t of v)r.add(new he(t));return r.multiplyScalar(1/v.length)}var w0={classic:{name:"Classic red",swatch:"#a30f1f",curtain:8129054,carpet:4864610,wood:8737068,wall:3817292,lamp:16754261,seat:"#a90d28"},midnight:{name:"Midnight blue",swatch:"#1c3a9c",curtain:1321600,carpet:1843510,wood:6964784,wall:1975344,lamp:16758896,seat:"#1d3fb0"},emerald:{name:"Emerald",swatch:"#0c6a48",curtain:676150,carpet:2763296,wood:11036718,wall:2304552,lamp:16756568,seat:"#0d7350"},plum:{name:"Plum",swatch:"#6b1f78",curtain:5642854,carpet:2759728,wood:8012840,wall:2695983,lamp:16751202,seat:"#7c2a90"},gold:{name:"Golden age",swatch:"#c48a2a",curtain:10512922,carpet:4856860,wood:7223836,wall:3024418,lamp:16756818,seat:"#c08a28"},noir:{name:"Black box",swatch:"#26262b",curtain:1513243,carpet:1710622,wood:2893862,wall:1579293,lamp:15260876,seat:"#3a3a42"}},Qt={center:{name:"Center aisle",at:[0,3.75,6.7],look:[0,2.95,-9],fov:48},corner:{name:"High corner",at:[-5,4.3,6.9],look:[1.3,1.75,-5.6],fov:62},stage:{name:"From the wall",at:[0,2.5,-9.6],look:[0,2.05,6],fov:62},aisle:{name:"Right aisle",at:[2.95,3.25,6.1],look:[2.9,2.35,-4],fov:58},velvet:{name:"Seat close-up",at:[3.95,1.18,-3.75],look:[2.3,.84,-1.6],fov:50},walkway:{name:"Between the rows",at:[-3.35,2.42,2.85],look:[2.4,1.45,1.75],fov:60},doors:{name:"The doors",at:[1.7,3.85,2.6],look:[4.75,2.75,8.1],fov:50,side:1},hallway:{name:"Hallway",at:[4.38,3.45,9],look:[4.32,3.3,15.3],fov:62,side:1},middle:{name:"Best seat",at:[.45,2.27,3.3],look:[0,3.35,-11.4],fov:60}};function ks(e,i){let b=!1,f=!1,v=null,r=!!i.lite,t=s=>!i.only?.length||i.only.includes(s),a=new Po({canvas:e,antialias:!1,alpha:!1,powerPreference:"high-performance",stencil:!1,depth:!1,preserveDrawingBuffer:!!i.still});a.outputColorSpace=vo,a.toneMapping=ho,a.autoClear=!1,a.setClearColor(0,1);let h=a.getContext(),m=Ho(h),g=new Fa,n=new Mo(50,1,.05,40);g.matrixAutoUpdate=!1;let l=Ao(a,r),c={value:l.texture},w=Lo(a,c,i.load),p=b0(r?512:1024),u=Ko(a,c,r);u.haze=t("beam"),u.glow=t("glow");let d=Uo(a,w.shared,p,r),o=Yo(d.shared),x=$o(d.shared);g.add(d.group,o.group),d.parts.foyer=o.group,d.group.add(x.mesh),d.parts.fittings=x.mesh;for(let[s,M]of Object.entries(d.parts))s!=="stageCurtain"&&(M.visible=t(s==="shell"||s==="screen"?s:"room")||t(s));d.show.screen=t("screen");let y=new Float32Array(256*4),z=new Float32Array(256),R=(s,M,k)=>{let $=new $t(s,M,k,uo,xo);return $.needsUpdate=!0,$},P=R(y,64,4),N=R(z,64,1),H=v0(a,w.shared,P,N,p,r),D=new Map,O=s=>(D.has(s)||D.set(s,e0(s)),D.get(s)),F={cover:"lounge",color:"#86101f",shape:"classic"},Y=s=>({...F,...s}),C=Se.map(()=>({...Y({}),tone:new he(F.color),from:new he(F.color),at:-9,fold:0,glow:0,wave:-9})),E=new Map,T=new Map,A=s=>s.cover+"/"+(s.shade??""),V=s=>s.shape+"|"+A(s),j=H.depth(),W=new bt;g.add(W);function Q(s){let M=A(s),k=T.get(M);if(!k){let $=H.material(s.cover,s.shade),S=new rt,_=O(s.shape);Object.assign(S.attributes,_.attributes),S.index=_.index,S.instanceCount=1;let te=new ye(S,$),ae=new Fa;te.frustumCulled=!1,ae.add(te),a.setRenderTarget(u.main),k=Promise.all([a.compileAsync(ae,n),H.fabric(s.cover)]).then(()=>$),T.set(M,k)}return k}let J=s=>new ze({name:s.name,glslVersion:Ee,vertexShader:s.vertexShader,fragmentShader:s.fragmentShader,depthFunc:s.depthFunc,colorWrite:s.colorWrite,uniforms:{...s.uniforms,base:{value:0}}}),L=new Map,K=!0,I=!0,be=new Set,ie=-1,me=0;function je(){K=!1;let s=new Map;C.forEach((M,k)=>{let $=V(M);s.set($,[...s.get($)??[],k])});for(let[M,k]of E)if(!s.has(M)){for(let $ of k.levels)W.remove($.mesh,$.depth),$.mesh.geometry.dispose(),$.depth.geometry.dispose(),$.own.forEach(S=>S.dispose());E.delete(M)}for(let[M,k]of s){let $=E.get(M);if(!$){let S=C[k[0]],_=O(S.shape),te=L.get(A(S));$={levels:_.userData.levels.map(ce=>{let re=(ke,we)=>{let zt=new rt;Object.assign(zt.attributes,_.attributes),zt.index=ce;let Fe=new ye(zt,ke);return Fe.renderOrder=we,Fe.frustumCulled=!1,Fe.matrixAutoUpdate=!1,Fe},xe=[J(te),J(j)],de={mesh:re(xe[0],1),depth:re(xe[1],-2),own:xe};return W.add(de.mesh,de.depth),de}),layers:te.uniforms.layers.value,ids:k},E.set(M,$)}$.ids=k}}let We=new yo(new Z,.98),Qe=[0,.0011,.0032,.0065],wt={seats:0,triangles:0};function y0(s){let M=Se.map(S=>(We.center.set(S.x,S.y+.58,S.z-.27),sa.intersectsSphere(We)?Math.max(.3,We.center.distanceTo(n.position)-.6):-1)),k=0,$=!1;wt={seats:0,triangles:0};for(let S of E.values()){let _=S.ids.filter(ae=>M[ae]>=0).sort((ae,ce)=>M[ae]-M[ce]),te=S.levels.map(()=>[]);for(let ae of _){let ce=S.levels.length-1;for(;ce>0&&Qe[ce]*s/M[ae]>.8;)ce--;te[ce].push(ae)}S.levels.forEach((ae,ce)=>{let re=te[ce];ae.mesh.visible=ae.depth.visible=re.length>0,ae.own.forEach(xe=>{xe.uniforms.base.value=k}),ae.mesh.geometry.instanceCount=re.length*S.layers,ae.depth.geometry.instanceCount=re.length,wt.seats+=re.length,wt.triangles+=re.length*(1+S.layers)*ae.mesh.geometry.index.count/3;for(let xe of re)z[4*k]!==xe&&(z[4*k]=xe,$=!0),k++})}$&&(N.needsUpdate=!0)}let Wa=s=>g0(s.cover,s.shade,new he(s.color??"#a90d28"));function Jt(){let s=!1,M=w.seatTint.image.data;return C.forEach((k,$)=>{if(k.next&&me>=k.next.at){let ce=(me-k.next.at)/.42,re=V(k)!==V({...k,...k.next.outfit});if(!re||ce>=1)k.from.copy(k.tone),k.at=me,Object.assign(k,{shade:void 0,...k.next.outfit}),k.tone=Wa(k),re&&(K=!0,k.from.copy(k.tone)),k.next=void 0;else{let xe=Math.min(1,ce);k.fold=xe*xe*(3-2*xe)}}else!k.next&&k.fold>0&&(k.fold=Math.max(0,k.fold-Math.max(.004,Za*2.6*(.25+k.fold))));let S=me-k.wave;k.glow=S>0&&S<1.3?Math.sin(S/1.3*Math.PI)**2:0;let _=Math.min(1,Math.max(0,(me-k.at)/.6)),te=Se[$];(k.next||k.fold>0||_<1||S<1.3)&&(s=!0),y.set([te.x,te.y,te.z,_*_*(3-2*_)],$*4),y.set([k.tone.r,k.tone.g,k.tone.b,1],(64+$)*4),y.set([k.from.r,k.from.g,k.from.b,1],(128+$)*4),y.set([k.fold,k.glow,be.has($)?1:ie===$?.55:0,(te.end?1:0)+(te.col<2||te.col>8?2:0)],(192+$)*4);let ae=(ce,re)=>(ce+(re-ce)*_)*1;M.set([ae(k.from.r,k.tone.r)+k.glow*2,ae(k.from.g,k.tone.g)+k.glow*1.3,ae(k.from.b,k.tone.b)+k.glow*.5,1],$*4)}),P.needsUpdate=w.seatTint.needsUpdate=!0,s}let fe={globes:1,ceiling:1,stairs:1,film:1,open:1,exposure:1,throws:1.2,shown:0,shine:1,polish:0,left:0,right:0},Pe={...fe},Ue={lamp:new he,curtain:new he,carpet:new he,wood:new he,wall:new he},yt={lamp:new he,curtain:new he,carpet:new he,wood:new he,wall:new he},ea=!0,Ua=null,ga=()=>l.film==="none"?"house":(l.film==="player"?Ua??!0:l.moving)?"film":"show",Xa="classic",ta="house";function Ya(s,M=!1){let k=w0[s];if(k){Xa=s;for(let $ of["lamp","curtain","carpet","wood","wall"])yt[$].set(k[$]),M&&Ue[$].copy(yt[$]);I=!0}}function wa(s,M=!1){ta=s,Object.assign(Pe,s==="house"?{globes:1,ceiling:1,stairs:1,film:1,exposure:1,throws:1.2,shine:1.2}:s==="film"?{globes:.045,ceiling:0,stairs:.4,film:1.15,exposure:1.35,throws:4.6,shine:2.8}:{globes:.45,ceiling:.22,stairs:1,film:1.1,exposure:1.15,throws:2.4,shine:1.9}),M&&Object.assign(fe,Pe),I=!0}Ya("classic",!0),wa("house",!0);let G={at:new Z,yaw:0,pitch:0,fov:50},ur={yaw:0,pitch:0},pe=null,Je=-1,Lt=(s,M,k)=>{let $=new Z(...M).sub(new Z(...s)).normalize();return{at:new Z(...s),yaw:Math.atan2(-$.x,-$.z),pitch:Math.asin($.y),fov:k}},Ke=[],At=[!1,!1],ya=-1,mt=s=>s?"right":"left",It=(s,M,k=!1)=>{Pe[mt(s)]=M?1:0,k&&(fe[mt(s)]=Pe[mt(s)]),I=!0};function Ka(){for(let s of[0,1]){let M=Math.hypot(G.at.x-(s?B.x:-B.x),G.at.z-B.z);M<1.9&&!Pe[mt(s)]?(At[s]=!0,It(s,!0)):M>2.6&&At[s]&&(At[s]=!1,It(s,!1))}}function Ea(s,M=!1){Ke.length=0;let k=G.at.z>se.back,$=s.at.z>se.back;if(!M&&k!==$){let S=Math.sign(($?s:G).at.x)||1,_=S>0?1:0,te=(re,xe)=>({...Lt([S*B.x,3.35,re],xe,60)});Pe[mt(_)]||(At[_]=!0,It(_,!0)),ya=_;let ae=[S*B.x,3.35,14],ce=Math.abs(($?s:G).at.x)>Ce.x1;$?(Ke.push(te(6.9,[S*B.x,3.2,14])),ce&&Ke.push(Lt(ae,[S*9,3.3,14.1],62))):(ce&&Ke.push(Lt(ae,[S*B.x,3.2,8],62)),Ke.push(te(8.9,[S*B.x*.7,2.8,-4]))),Ke.push(s),za(Ke.shift())}else za(s,M)}function za(s,M=!1){if(M)G.at.copy(s.at),G.yaw=s.yaw,G.pitch=s.pitch,G.fov=s.fov,pe=null;else{let k=((s.yaw-G.yaw)%6.28319+9.42478)%6.28319-3.14159,$=G.at.distanceTo(s.at);pe={from:{at:G.at.clone(),yaw:G.yaw,pitch:G.pitch,fov:G.fov},to:{...s,yaw:G.yaw+k},t:0,long:.7+.13*$,lift:Math.min(.6,$*.09)}}I=!0}let Ft=16/9,E0=s=>Ft<1.5?Math.min(92,2*Math.atan(Math.tan(s*Math.PI/360)*Math.min(2.2,1.5/Ft))*180/Math.PI):s,Et={x:0,y:0},aa={x:0,y:0},Za=0,oa=0,ra=!0,Nt=!0;function ka(s){Za=s,ra&&(me+=s),Pe.shown=l.film==="none"?0:1;let M=1-Math.exp(-s*2.6),k=1-Math.exp(-s*(Pe.globes<fe.globes?.95:1.5));ea&&ta!==ga()&&wa(ga());let $=!1;for(let S of Object.keys(fe)){let _=Pe[S]-fe[S];Math.abs(_)>.001?(fe[S]+=S==="left"||S==="right"?Math.sign(_)*Math.min(Math.abs(_),s*(.25+1.5*Math.sqrt(Math.min(Math.abs(_),1.02-Math.abs(_))))):S==="open"?Math.sign(_)*Math.min(Math.abs(_),s*.3):_*(S==="shown"||S==="polish"?M:k),$=!0):fe[S]=Pe[S]}for(let S of Object.keys(Ue))Math.abs(Ue[S].r-yt[S].r)+Math.abs(Ue[S].g-yt[S].g)+Math.abs(Ue[S].b-yt[S].b)>5e-4?(Ue[S].lerp(yt[S],M),$=!0):Ue[S].copy(yt[S]);for(let S of["x","y"]){let _=aa[S]-Et[S];Math.abs(_)>.001?(Et[S]+=_*(1-Math.exp(-s*6)),$=!0):Et[S]=aa[S]}if(pe){pe.t=Math.min(1,pe.t+s/pe.long);let S=pe.t*pe.t*pe.t*(pe.t*(pe.t*6-15)+10);if(G.at.lerpVectors(pe.from.at,pe.to.at,S),G.at.y+=Math.sin(S*Math.PI)*pe.lift,G.yaw=pe.from.yaw+(pe.to.yaw-pe.from.yaw)*S,G.pitch=pe.from.pitch+(pe.to.pitch-pe.from.pitch)*S,G.fov=pe.from.fov+(pe.to.fov-pe.from.fov)*S,pe.t>=1){pe=null;let _=Ke.shift();_?za(_):ya>=0&&(Ka(),ya=-1)}$=!0}return $}let Qa=new qe,sa=new zo;function Ja(s=null){let M=w.shared,k=Ue.lamp;if(M.lampTone.value.copy(k),M.curtainTone.value.copy(Ue.curtain),M.globes.value=28*fe.globes,M.ceilingLamps.value=720*fe.ceiling,M.stairs.value=7*fe.stairs,M.filmGain.value=.92*fe.film*fe.shown*Math.min(1,fe.open*1.4),M.shine.value=fe.shine,d.shared.polish.value=fe.polish,M.hall.value=28*(.3+.7*fe.globes),M.doors.value.set(fe.left,fe.right),o.swing(0,fe.left),o.swing(1,fe.right),M.fill.value=.045*fe.ceiling,M.filmThrow.value=.55*fe.throws,d.finish(Ue),d.curtain(fe.open),d.picture(fe.shown),H.shared.woodTone.value.copy(Ue.wood),d.shared.time.value=H.shared.time.value=u.air.time.value=me,u.air.gain.value=1*M.filmGain.value,u.air.grain.value=me*7.3%1,u.final.exposure.value=1.2*fe.exposure,K&&je(),w.update(Nt),Nt=!1,n.position.copy(G.at),n.rotation.set(G.pitch,G.yaw,0,"YXZ"),n.fov=E0(G.fov),n.aspect=Ft,n.updateMatrixWorld(),et){to.set(G.at.x*.25,3.3,oe.z),eo.lookAt(G.at,to,n.up).setPosition(G.at).invert();let S=0,_=Math.max(.12,.965-Math.abs(Et.x)),te=Math.max(.12,.965-Math.abs(Et.y));for(let ae of[-oe.half,oe.half])for(let ce of[oe.low,oe.high])tt.set(ae,ce,oe.z,1).applyMatrix4(eo),S=Math.max(S,Math.abs(tt.x)/(-tt.z*Ft*_),Math.abs(tt.y)/(-tt.z*te));n.fov=Math.max(n.fov,360/Math.PI*Math.atan(S))}n.updateProjectionMatrix(),!s&&!i.still&&(n.projectionMatrix.elements[8]=Et.x,n.projectionMatrix.elements[9]=Et.y,n.projectionMatrixInverse.copy(n.projectionMatrix).invert()),sa.setFromProjectionMatrix(Qa.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse));let $=_t.h*n.projectionMatrix.elements[5]*.5;d.fit(n.position,sa,$,-Math.cos(G.yaw)),o.fit(sa),y0($),a.setRenderTarget(u.main),a.clear(),v?.draw(),g.children.length&&a.render(g,n),u.finish(n,s)}W.visible=t("seats");let et=null,Bt=0,Ta="",Ra=!1,eo=new qe,to=new Z,tt=new pa,na=new qe,ia=new qe,z0=["position","left","top","width","height","transform-origin","transform"],Ma=null;function ao(s,M=!1){if(!Se[s])return;et&&s%10!==4&&s%10!==5&&(s=Math.floor(s/10)*10+4);let k=Se[s];Je=s,Ea(Lt([k.x,k.y+1.18,k.z-.3],[k.x*.25,3.3,oe.z],62),M||!!et||!ra)}function oo(s){if(s===et||b&&s)return;if(Ma?.(),Ma=null,et=s,Bt=0,Ta="",Ra=!1,I=!0,!s){l.film==="player"&&l.show("none");return}let M=z0.map(S=>[S,s.style.getPropertyValue(S),s.style.getPropertyPriority(S)]),k=s.getAttribute("data-hidden"),$=s.hasAttribute("data-corner");Ma=()=>{for(let[S,_,te]of M)s.style.setProperty(S,_,te);s.toggleAttribute("data-corner",$),k===null?s.removeAttribute("data-hidden"):s.setAttribute("data-hidden",k)},l.film!=="player"&&l.show("player"),fe.open=Pe.open=1,ao(Je<0?24:Je,!0)}function ro(){let s=et;if(!s)return;let M=e.clientWidth,k=e.clientHeight,{half:$,low:S,high:_,z:te}=oe;na.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse);let ae=[[-$,_],[$,_],[$,S],[-$,S]].map(([Fe,kt])=>(tt.set(Fe,kt,te,1).applyMatrix4(na),[tt.x,tt.y,tt.w])),ce=ae.some(([Fe,kt,Tt])=>Tt<.4||Math.abs(Fe)>Tt||Math.abs(kt)>Tt);s.hasAttribute("data-corner")!==ce&&s.toggleAttribute("data-corner",ce);let re=!M||!k||fe.open<.995;if(!re&&!ce){let Fe=0;for(let kt=0;kt<9;kt++)for(let Tt=0;Tt<6;Tt++){if(Gt.set(-$+$*kt/4,S+(_-S)*Tt/5,te),pt.origin.copy(G.at),pt.direction.copy(Gt).sub(G.at).normalize(),G.at.z>B.z){let la=(G.at.z-B.z)/(G.at.z-te),fa=G.at.x+(Gt.x-G.at.x)*la,La=G.at.y+(Gt.y-G.at.y)*la-Ye(se.back);if(Math.abs(Math.abs(fa)-B.x)>B.half-.06||La>B.high||fe[mt(fa>0?1:0)]<.98){Fe++;continue}}lo.some((la,fa)=>fa!==Je&&la.some(La=>pt.intersectsBox(La)))&&Fe++}re=Fe>2}if(Ra!==re&&(Ra=re,I=!0),s.hasAttribute("data-hidden")!==re&&s.toggleAttribute("data-hidden",re),re||ce)return;let xe=Math.hypot((ae[1][0]/ae[1][2]-ae[0][0]/ae[0][2])*M/2,(ae[1][1]/ae[1][2]-ae[0][1]/ae[0][2])*k/2);(!Bt||!pe&&Math.abs(xe/Bt-1)>.2)&&(Bt=Math.max(640,Math.min(2560,Math.round(xe/160)*160)));let de=Bt,ke=de*9/16;ia.set(2*$/de,0,0,-$,0,-(_-S)/ke,0,_,0,0,0,te,0,0,0,1),na.multiply(ia),ia.set(M/2,0,0,M/2,0,-k/2,0,k/2,0,0,0,0,0,0,0,1);let we=ia.multiply(na).elements;we[8]=we[9]=we[11]=we[14]=we[2]=we[6]=0,we[10]=1;let zt=`matrix3d(${we.map(Fe=>+Fe.toPrecision(9)).join(",")})`;(zt!==Ta||!s.style.transform)&&(Ta=zt,Object.assign(s.style,{position:"absolute",left:"0",top:"0",width:de+"px",height:ke+"px",transformOrigin:"0 0",transform:zt}))}let _t={w:0,h:0};function Pa(s){let M=e.clientWidth||1280,k=e.clientHeight||720,$=M*k*Math.min(devicePixelRatio,2)**2,S=r?Math.min(1,Math.sqrt(9e5/(M*k))):Math.min(Math.min(devicePixelRatio,2),Math.sqrt(m.budget/(M*k))),_=s?.w??Math.max(1,Math.round(M*S)),te=s?.h??Math.max(1,Math.round(k*S));return!s&&Ft!==M/k&&(I=!0),Ft=s?_/te:M/k,(_!==_t.w||te!==_t.h)&&(_t={w:_,h:te},a.setPixelRatio(1),a.setSize(_,te,!1),u.resize(_,te),I=!0),$}let ca=!1,Ha=0;function so(s){if(!ca)return;if(Ha=requestAnimationFrame(so),!f||document.hidden){oa=s,v?.reset();return}let M=Math.min(.1,(s-oa)/1e3);oa=s,qa+=M;let k=Pa(),$=ka(M),S=Jt();ea&&ta!==ga()&&(I=!0);let _=$||S||I;if(!_&&s-co<9.5)return;let te=(Nt=l.update(qa)||Nt)||_||Sa||v?.active()||ra&&C.some(ae=>k0.has(ae.cover));qa=0,!(!te&&no++>2)&&(te&&(no=0),I=Sa=!1,co=s,m.begin(k),Ja(),m.end(),ro(),io++)}let no=0,io=0,qa=0,co=0,Sa=!1,k0=new Set(["psychedelic","galaxy","tech","neon","hologram","living-lava","disco","miami","pastel-cloud-ombre","pastel-watercolor","pastel-aurora-silk","yarn-self-knitting","yarn-granny-square","yarn-rainbow-loom","felt-embroidered-stars","liquid-mercury","bioluminescent-coral","audio-eq-velvet","alien-goo","crt-scanline","hairy-fur","arcade-90s-carpet","iridescent-soap-bubble"]),pt=new Eo,Gt=new Z,T0=Se.map(s=>new at(new Z(s.x-.46,s.y,s.z-.72),new Z(s.x+.46,s.y+1.2,s.z+.2))),lo=Se.map(s=>[new at(new Z(s.x-.46,s.y,s.z-.72),new Z(s.x+.46,s.y+.66,s.z+.05)),new at(new Z(s.x-.4,s.y+.3,s.z-.12),new Z(s.x+.4,s.y+1.16,s.z+.18))]);function fo(s,M){let k=new Z(s*2-1,1-M*2,.5).unproject(n);pt.origin.copy(n.position),pt.direction.copy(k.sub(n.position)).normalize();let $=1/0,S=-1;return T0.forEach((_,te)=>{if(!(te===Je||!pt.intersectsBox(_)))for(let ae of lo[te]){let ce=pt.intersectBox(ae,Gt);if(ce){let re=ce.distanceToSquared(pt.origin);re<$&&($=re,S=te)}}}),S}async function R0(s,M,{from:k=-1,at_once:$=!1,slow:S=.07,glow:_=!0}={}){let te=s.map(re=>{let xe=C[re],de=xe.next?.outfit??xe,ke={cover:M.cover??de.cover,shade:"cover"in M?M.shade:de.shade,color:M.color??de.color,shape:M.shape??de.shape};return{id:re,o:ke}}),ae=new Map(te.map(re=>[A(re.o),re.o]));await Promise.all([...ae].map(async([re,xe])=>{let de=await Q(xe);L.set(re,de)}));let ce=Se[k>=0?k:s[0]];for(let{id:re,o:xe}of te){let de=C[re],ke=Se[re],we=$?0:Math.hypot(ke.x-ce.x,ke.z-ce.z)*S;$?(Object.assign(de,{shade:void 0,...xe}),de.tone=Wa(de),de.from.copy(de.tone),de.at=-9,de.next=void 0,de.fold=0,K=!0):(de.next={outfit:xe,at:me+we,done:!1},_&&(de.wave=me+we))}I=!0}let M0=(async()=>{if(await Promise.all([w.ready,w.warm(),l.warm(),u.warm()]),b)return;let s=Q(Y({}));a.setRenderTarget(u.main);let[M]=await Promise.all([s,d.ready(),a.compileAsync(d.group,n,g),a.compileAsync(o.group,n,g)]);b||(L.set(A(Y({})),M),je(),await a.compileAsync(W,n,g),!b&&(Jt(),Pa(),l.update(0),Je<0&&Ea(Lt(Qt.center.at,Qt.center.look,Qt.center.fov),!0),f=!0))})();return{get disposed(){return b},get scene(){return g},bindGuests(s){if(b||v)throw new Error("Classic room unavailable");return v=s,()=>{v===s&&(v=null,I=!0)}},ready:M0,renderer:a,film:l,seats:C,places:Se,covers:u0,themes:w0,views:Qt,shapes:Jo,pacer:m,camera:n,viewProjection:Qa.elements,dress:R0,theme:Ya,pick:fo,doors(s,M,k=!1){for(let $ of s==="both"?[0,1]:[s])At[$]=!1,It($,M,k)},doorOpen:s=>Pe[mt(s)]>.5,pickDoor(s,M){let k=new Z(s*2-1,1-M*2,.5).unproject(n).sub(n.position),$=(B.z-n.position.z)/k.z;if(!($>0))return-1;let S=n.position.x+k.x*$,_=n.position.y+k.y*$-Ye(se.back);return Math.abs(Math.abs(S)-B.x)<B.half&&_>0&&_<B.high&&fo(s,M)<0?S>0?1:0:-1},velvet(s){d.shared.velvet.value!==s&&(I=!0),d.shared.velvet.value=s,Sa=!0},lamps(s,M=!1){if(ea=s==="auto",s==="auto"){I=!0;return}wa(s,M)},get lampsFollow(){return ea},playing(s){Ua=s,I=!0},floor(s){Pe.polish=s==="stone"?1:0,I=!0},get floorName(){return Pe.polish?"stone":"carpet"},prepare:Q,projector:Ve,get themeName(){return Xa},get lampsName(){return ta},get sitting(){return Je},get frames(){return io},get pixels(){return _t},curtain(s,M=!1){Pe.open=s?1:0,M&&(fe.open=Pe.open),I=!0},player:oo,choose(s){be=new Set(s),I=!0},point(s){s!==ie&&(ie=s,I=!0)},pop(s,M,k,$){let S=Se[s];H.pop(M-S.x+.414,k-S.y,$-S.z),I=!0},go(s,M=!1){let k=Qt[s];et||!k||(Je=-1,k.side!==void 0&&(At[k.side]=!0,It(k.side,!0,M)),Ea(Lt(k.at,k.look,k.fov),M))},sit:ao,look(s,M){if(!Number.isFinite(s+M))return;pe=null,Ke.length=0;let k=G.fov/50;G.yaw+=s*k,G.pitch=Math.max(-1.2,Math.min(1.1,G.pitch+M*k)),I=!0},zoom(s){s>0&&(G.fov=Math.max(et?24:16,Math.min(78,G.fov*s)),I=!0)},walk(s,M,k){if(et)return;pe=null,Ke.length=0,Je=-1;let $=Math.sin(G.yaw),S=Math.cos(G.yaw),_=(de,ke)=>{let we=Math.abs(de);return we<5.9&&ke>-8.1&&ke<7.8||Math.abs(we-B.x)<.42&&ke>7.7&&ke<9&&fe[mt(de>0?1:0)]>.55||we>Ce.x0+.4&&we<Ce.x1-.4&&ke>Ce.z0+.35&&ke<Ce.z1-.45||we>Ce.x0+.4&&we<Ce.x2-.5&&ke>Ce.turn+.4&&ke<Ce.z1-.45},te=G.at.x-$*s+S*M,ae=G.at.z-S*s-$*M;_(te,ae)?(G.at.x=te,G.at.z=ae):_(te,G.at.z)?G.at.x=te:_(G.at.x,ae)&&(G.at.z=ae);let ce=G.at.z>7.8,re=ce?Ye(7.8)+1.25:ue.rise*Math.max(0,Math.min(5,(G.at.z-ue.first)/ue.pitch))+1.25,xe=ce?G.at.z<9?3.75:Ce.top-.45:Math.min(qo(G.at.z),Math.abs(Math.abs(G.at.x)-B.x)<.5?3.75+Math.max(0,7.4-G.at.z):99);G.at.y=Math.max(re,Math.min(xe,G.at.y+k)),Ka(),I=!0},cover(s,M){aa.x=s,aa.y=-M,I=!0},sound(s){H.shared.audio.value=s},part(s,M){s==="seats"?W.visible=M:s==="beam"?u.haze=M:s==="glow"?u.glow=M:d.parts[s]&&(d.parts[s].visible=M),I=!0},calm(s){ra=!s,I=!0},start(){!ca&&!b&&(ca=!0,I=!0,oa=performance.now(),Ha=requestAnimationFrame(so))},stop(){ca=!1,v?.reset(),cancelAnimationFrame(Ha)},still(s,M,k=0){!f||b||(Pa({w:s,h:M}),ka(k),Jt(),Nt=l.update(k)||Nt,Ja(),ro())},settle(s){for(let M=0;M<s;M+=.05)ka(.05),Jt(),K&&je()},lookOf:va,get drawn(){return wt},dispose(){if(!b){b=!0,this.stop(),v?.dispose(),oo(null);for(let s of E.values())for(let M of s.levels)M.mesh.geometry.dispose(),M.depth.geometry.dispose(),M.own.forEach(k=>k.dispose());H.dispose(),d.dispose(),o.dispose(),x.dispose(),w.dispose(),l.dispose(),u.dispose(),p.dispose(),P.dispose(),N.dispose(),D.forEach(s=>s.dispose()),m.dispose(),a.dispose(),a.forceContextLoss()}}}}export{ks as createClassicCinema,w0 as themes,Qt as views};
