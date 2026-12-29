import{A as at,Aa as Or,B as de,Ba as Ya,C as Xt,D as G,Da as Ao,E as go,Ea as $t,F as ba,G as ge,H as Pe,J as wo,K as se,M as bo,N as Ft,O as Me,P as ja,Q as Sr,R as nt,U as ya,V as Fr,W as zr,X as ue,Y as Ve,Z as Et,_ as yo,a as Mr,aa as Pr,b as uo,ba as To,c as ot,ca as Mo,d as rt,da as Qa,e as Pa,f as sa,fa as xt,g as ho,ga as et,h as Xo,ha as st,i as Ze,ia as mt,j as Ke,ja as ko,k as $,ka as Cr,l as Se,la as Zt,m as Ha,ma as Rr,n as kr,na as Br,o as po,oa as Zo,p as so,pa as Er,q as Je,qa as es,r as vt,ra as _o,s as Bt,sa as Jt,t as vo,ta as pe,ua as qr,v as _r,va as na,w as Ar,wa as Vr,x as Lr,y as xo,ya as Jo,z as it,za as Ta}from"./station-core.js?v=f53d1927f20a53d5";var Dr=r=>Math.exp(Math.sign(r)*.08);function Gr(r,e,o,t){if(r.ctrlKey||r.metaKey||r.altKey)return!1;switch(r.key){case"Home":t();break;case"ArrowLeft":e(.08,0);break;case"ArrowRight":e(-.08,0);break;case"ArrowUp":e(0,.06);break;case"ArrowDown":e(0,-.06);break;case"+":case"=":o(.93);break;case"-":o(1.07);break;default:return!1}return!0}var ts=["none","orbit","neon","aurora","fireworks","video","player"],as=`precision highp float;precision highp int;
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
}`;function Ur(r,e){let o=e?960:1920,t=Math.round(o*9/16),a=new Pe(o,t,{type:Je,depthBuffer:!1,generateMipmaps:!0,minFilter:Se,magFilter:$});a.texture.anisotropy=8;let l=new st({glslVersion:it,depthTest:!1,depthWrite:!1,fragmentShader:as,vertexShader:"precision highp float;in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}",uniforms:{time:{value:0},which:{value:0},shown:{value:1},video:{value:null},fit:{value:new de(1,1)},zones:{value:Array.from({length:8},()=>new G)}}}),s=new ue(new xt(2,2),l),i=new mt;s.frustumCulled=!1;let n=new Float32Array(24),d=!1,p=0,h="none",b=null,c=!0,f=0;return{texture:a.texture,width:o,get film(){return h},get moving(){return h==="video"?!!b&&!b.paused:h==="player"?d||p>0:h!=="none"},show(m){h=m,d=!1,l.uniforms.which.value=ts.indexOf(m),c=!0},video(m){b=m,l.uniforms.video.value?.dispose();let u=new Pr(m);u.colorSpace=_r,u.minFilter=u.magFilter=$,u.generateMipmaps=!1,l.uniforms.video.value=u,this.show("video")},glow(m){for(let u=0;u<24;u++)n[u]=m[6+u];(h!=="player"||d)&&this.show("player"),p=1.2},mirror(m){this.video(m),h="player",d=!0},bright(m){l.uniforms.shown.value!==m&&(l.uniforms.shown.value=m,c=!0)},update(m){if(!c&&!this.moving)return!1;if(f+=m,l.uniforms.time.value=f,p>0){let u=l.uniforms.zones.value,w=1-Math.exp(-Math.max(m,.001)*9);p-=m,u.forEach((k,A)=>{k.x+=(n[A*3]-k.x)*w,k.y+=(n[A*3+1]-k.y)*w,k.z+=(n[A*3+2]-k.z)*w})}if(b){let u=(b.videoWidth||16)/(b.videoHeight||9)/(o/t);l.uniforms.fit.value.set(Math.min(1,u),Math.min(1,1/u))}return r.setRenderTarget(a),r.render(s,i),c=!1,!0},warm(){let m=r.getRenderTarget();r.setRenderTarget(a);let u=r.compileAsync(s,i);return r.setRenderTarget(m),u},seek(m){f=m,c=!0},dispose(){a.dispose(),l.uniforms.video.value?.dispose(),l.dispose(),s.geometry.dispose()}}}function os(){let r=new Uint8Array(1048576),e=250063;for(let t=0;t<r.length;t++)e^=e<<13,e^=e>>>17,e^=e<<5,r[t]=e&255;let o=new Ve(r,512,512,vt);return o.magFilter=$,o.minFilter=Se,o.generateMipmaps=!0,o.wrapS=o.wrapT=Ze,o.needsUpdate=!0,o}var $o=`
uniform sampler2D lattice;
vec4 rnd(vec2 p){
vec2 i=floor(p),f=fract(p);
return texture2D(lattice,(i+f*f*(3.-2.*f)+.5)/512.);
}
float nv(vec2 p){return rnd(p).r;}
float grain(vec2 p){return texture2D(lattice,p/512.).g-.5;}
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
`,rs=`
attribute vec3 ink,offset;
attribute float finish;
varying vec3 world,axis,base;
varying float kind;
varying vec3 local;
void main(){
local=position;
vec3 p=position+offset;
vec4 w=modelMatrix*vec4(p,1.);
world=w.xyz;
axis=mat3(modelMatrix)*normal;
base=ink;
kind=finish;
gl_Position=projectionMatrix*viewMatrix*w;
}
`,er=$o+`
varying vec3 world,axis,base,local;
varying float kind;
uniform float dimmer;
const vec3 amber=vec3(1.,.51,.19), pearl=vec3(.62,.79,1.);
float gloss(vec3 r,vec3 dir,float power){
return pow(sat(dot(normalize(dir),r)),power);
}
float distanceToStrip(vec3 p){
float d=100.;
for(int i=0;i<6;i++){
float a=float(i);
vec2 k=p.yz-vec2((a+1.)*.131-.029,-1.60+floor(a/3.)*1.84+mod(a,3.)*.305);
k.y=min(k.y,0.)+max(0.,k.y)*5.;
d=min(d,length(k));
}
return d;
}
`,is=er+`
vec3 alloy(vec3 p,vec3 n,vec3 v,vec3 r,float edge){
float sky=smoothstep(-.23,.52,r.y);
float grey=.17+.075*sky+.046*n.y;
vec3 env=vec3(grey);
float a=r.y+.12*r.x-.06*r.z;
env+=vec3(.26,.46,.88)*exp(-18.*abs(a-.29));
env+=vec3(.94,.61,.31)*(.24*exp(-5.*abs(a+.49))+.65*exp(-56.*abs(a+.49)));
env+=vec3(1.,.80,.58)*(.50*exp(-16.*abs(r.x-.42))+.31*exp(-30.*abs(r.x+.73)));
env+=vec3(.44,.67,1.)*exp(-5.*abs(a-.69));
float lamp=gloss(r,vec3(.9,.22,-1.),55.)+gloss(r,vec3(-.31,.86,.27),83.);
env+=vec3(1.,.86,.68)*(.46*lamp+.33*gloss(r,vec3(.28,.65,-.56),8.));
float ground=1.-smoothstep(.15,1.3,p.y);
env+=amber*ground*.83*exp(-12.*abs(r.y+.29));
env+=.51*vec3(1.,.91,.73)*edge;
vec2 q=vec2(p.x+p.y*.47+p.z*.23,p.z+p.x*.18+p.y);
float brushed=grain(q*vec2(23.,1650.))*.097+grain(q*vec2(10.,230.))*.038;
float highlight=.83*exp(-47.*abs(r.x+.28*r.y-.14))+.76*exp(-32.*abs(r.x-.78*r.y+.42));
float strip=exp(-19.*abs(r.y+r.x*.23+.21));
float reflection=.23+.69*pow(abs(n.z),2.)+.4*smoothstep(1.,4.,p.y);
float seal=step(.02,length(base))*.92;
vec3 c=base*(env+brushed)+sky*vec3(.035,.077,.135)+lamp*vec3(.54,.42,.29);
c=mix(c,c*vec3(.91,.70,.51),.61);
c+=vec3(1.,.72,.44)*(.63*highlight+.59*strip)*reflection*seal;
c+=.08*amber*abs(n.y);
c+=vec3(.27,.13,.06)*smoothstep(.41,.89,abs(n.x));
float bevel=pow(abs(n.z),2.)*(.49+.51*sin(21.*r.y+17.*r.x+3.*r.z));
c+=vec3(.16,.103,.057)*bevel;
float lampWash=.7*exp(-16.*abs(abs(p.x)-.61)-11.*max(0.,abs(p.y-2.40)-.304));
if(p.z>3.)c+=amber*lampWash;
return c;
}
vec3 timber(vec3 p,vec3 v,vec3 n,vec3 r,float edge){
vec2 q=vec2(p.z+p.y*.85,p.x+.019*p.z)+vec2(.01,p.y*.032);
if(p.z>3.)q=vec2(p.y,p.x);
float w=q.y+.017*(nv(q*vec2(3.2,12.))-.5)+.003*nv(q*vec2(10.,45.));
float ring=nv(vec2(q.x*2.,w*78.));
float fibre=grain(vec2(q.x*13.,w*860.));
float band=sin(w*412.+2.*ring);
float figure=.79+.23*ring+.067*band+.36*fibre+.08*grain(vec2(q.x*2.,w*262.));
float lit=.45+.21*n.y+.18*abs(n.z)+.10*n.x;
vec3 spec=vec3(.83,.88,1.)*(.019+edge*.12)*(.6+.4*r.y);
spec+=vec3(1.,.76,.46)*(.19*exp(-14.*abs(.18-r.y))+.18*gloss(r,vec3(.35,.8,-1.),51.));
float occlusion=1.;
if(abs(p.x)<2.205&&p.z<2.22&&p.z>-2.55){
occlusion=.42+.58*smoothstep(.04,.44,local.y);
float cup=length(local.xz-vec2(0.,-.30));
occlusion*=.39+.61*smoothstep(.048,.078,cup);
occlusion*=1.-.49*smoothstep(-.28,.116,local.z);
}
float bevel=pow(abs(n.x*n.y)*2.,3.);
float highlight=exp(-19.*abs(abs(n.x)-.227));
spec+=vec3(.54,.42,.29)*highlight*(.4+.6*abs(n.z))+.135*gloss(r,vec3(.7,.47,-.40),12.);
return (base*figure*lit+spec*(.89+fibre*.32)+.28*bevel*vec3(.94,.74,.54))*occlusion;
}
vec3 velvet(vec3 p,vec3 n,vec3 v,float edge){
vec2 q=vec2(p.x+p.z*.42,p.y+p.z*.78);
vec2 curl=rnd(q*26.).rg-.5;
float velvetNap=grain(q*536.)*.25+grain(q*196.)*.17+.11*grain(q*77.+curl*1.4)+.29*grain(q*23.+curl*.61)+.14*grain(q*8.);
float key=sat(dot(n,normalize(vec3(.31,.75,-.53))));
float fill=sat(dot(n,normalize(vec3(-.91,.31,.41))));
float rim=pow(1.-abs(dot(n,v)),2.6);
float ao=.41+.59*smoothstep(.15,.55,local.y);
float facing=mix(.6,1.,smoothstep(-.15,.42,local.y-.36));
float lit=.118+.52*key+.097*fill+.076*max(0.,n.y)+.076*max(0.,-n.z);
float occlusion=1.-.55*exp(-abs(local.y-.465)*16.-abs(local.z+.157)*6.);
ao*=occlusion*(1.-.36*exp(-abs(local.y-.78)*22.-abs(local.z+.068)*6.));
vec3 pile=base*vec3(.87,.64,.59)*(lit+.18*rim)*(1.+velvetNap);
pile+=vec3(.31,.123,.082)*rim*(.23+key+.31*fill)*(1.+velvetNap);
pile+=vec3(.09,.086,.14)*(key*.54+edge*.5)*smoothstep(.1,.6,n.y);
pile+=vec3(.20,.04,.019)*pow(abs(n.x),4.)*smoothstep(1.24,2.1,abs(world.x));
float channel=mod(local.x+.044,.088)-.044;
float lumbar=(1.-smoothstep(.70,.77,local.y))*smoothstep(.43,.50,local.y)*step(local.z,0.);
ao*=1.-.44*pow(abs(channel)*22.72,5.)*lumbar;
ao*=1.-.50*smoothstep(.30,.45,abs(local.x))*(1.-smoothstep(.47,.67,local.y));
vec3 edgeColour=mix(vec3(.32,.103,.071),vec3(.63,.31,.14),smoothstep(.98,2.,abs(world.x)));
float sheen=gloss(reflect(-v,n),vec3(.6,.58,-.54),9.)*.25;
float upper=1.-smoothstep(.008,.08,abs(local.y-.99));
pile+=edgeColour*(sheen+.049*upper+.18*pow(1.-abs(n.y),3.)*rim);
vec3 trim=vec3(.29,.144,.048)*exp(-9.*abs(abs(world.x)-2.15))*sat(-n.z+.1);
float pileGrain=1.+.22*grain(q*64.+curl)+.18*grain(q*337.);
float keyEdge=pow(sat(dot(n,normalize(vec3(.12,.74,.56)))),20.);
pile+=vec3(.086,.045,.052)*keyEdge;
return (pile*ao*facing+trim)*pileGrain;
}
vec3 flooring(vec3 p,vec3 n){
float x=abs(p.x);
vec2 q=p.xz+vec2(.183,.92)*p.y;
float nap=.432+.54*grain(q*612.)+.24*grain(q*150.)+.128*grain(q*74.);
float repeatX=mod(p.x+.5125,1.025)-.5125;
float repeatZ=mod(p.z+.92,1.84)-.92;
float contact=smoothstep(.02,.38,length(max(abs(vec2(repeatX,repeatZ+.19))-vec2(.37,.26),0.)));
nap*=mix(.1+.90*contact,1.,max(smoothstep(2.04,2.3,x),step(2.36,p.z)));
float warm=exp(-abs(p.z+3.07)*9.)*.58;
if(p.z< -3.08)warm+=.73*exp(-8.*abs(p.z+4.39+.65*max(0.,1.-sq(p.x/5.8))));
if(x>2.212){
float d=distanceToStrip(p);
warm+=1.44*exp(-6.8*d)+.61*exp(-8.*abs(x-3.89))+.26*exp(-12.*abs(x-2.25));
}else{
warm+=.49*exp(-13.*abs(abs(p.z+.07)-.92))*(.21+contact*.79);
}
return (base+vec3(.015,.021,.027))*nap+vec3(1.,.46,.136)*warm*(nap+.19);
}
void main(){
vec3 n=normalize(axis),v=normalize(cameraPosition-world);
if(dot(n,v)<0.)n=-n;
vec3 r=reflect(-v,n);
float edge=pow(1.-sat(dot(n,v)),4.);
vec3 c=base;
if(kind<.5)c*=.65+.22*n.y;
else if(kind<1.5||kind>8.5)c=alloy(world,n,v,r,edge);
else if(kind<2.5){
if(local.y>.47&&local.y<.59&&length(local.xz-vec2(0.,-.30))<.047)discard;
c=timber(world,v,n,r,edge);
}
else if(kind<3.5)c=velvet(world,n,v,edge);
else if(kind<4.5)c=flooring(world,n);
else if(kind<5.5)c=base*vec3(1.47,1.08,.96)+vec3(.24,.09,.04);
else{
vec2 q=world.xy;
float down=exp(-3.*abs(q.y-3.65));
float glow=exp(-12.*abs(abs(q.x)-.61)-14.*max(abs(q.y-2.4)-.31,0.));
float high=1.53+2.76*sqrt(max(0.,1.-sq(q.x/3.97)));
float arch=exp(-5.*abs(high-.10-q.y));
float frame=exp(-11.*abs(abs(q.x)-1.418)-7.*max(q.y-3.98,0.));
c=base*(.28+.32*down+.14*n.y+.27*grain(q*395.))+amber*(.86*glow+.34*arch+.31*frame);
c+=vec3(.22,.15,.09)*exp(-2.*length((q-vec2(0.,3.18))*vec2(.48,1.)));
}
gl_FragColor=vec4(c*mix(dimmer,1.,step(4.5,kind)*step(kind,5.5)),1.);
}
`,ss=er+`
void main(){
vec3 ray=normalize(world-cameraPosition),n=normalize(axis);
float edge=1.-abs(dot(ray,n));
float fresnel=.021+.55*pow(edge,4.);
vec3 c=vec3(.32,.54,.73);
float shine=.0;
if(world.z< -3.066 && world.y<1.10 && abs(n.y)>.65){
float fall=exp(-4.*abs(world.z+4.65));
float side=exp(-.98*abs(abs(world.x)-3.36));
shine=fall*.34+side*.30*exp(-1.6*abs(world.z+3.45));
float reflected=exp(-10.*abs(length(vec2(world.x/4.,(world.z+2.92)/1.29))-1.));
shine+=.11*reflected;

float bars=exp(-6.*abs(world.z+4.41))*(.2+.65*abs(cos(3.2*world.x)));
shine+=.24*bars+.16*exp(-6.*abs(world.z+5.88))+.13*exp(-8.*abs(world.z+3.1));
vec3 bounced=reflect(ray,n);
float arch=abs(length(vec2(bounced.x,bounced.y*1.25))-.79);
shine+=.146*exp(-190.*arch)+.046*exp(-26.*arch);
float seat=pow(sat(.47+.53*bounced.z),5.);
c=mix(c,vec3(.69,.17,.094),seat);
fresnel+=.103;
}else{
vec3 r=reflect(ray,n);
float v=max(.002,abs(r.y));
vec3 hit=world+r*max(world.y-.08,0.)/v;
shine=.21*exp(-19.*abs(abs(hit.x)-3.86))+.26*exp(-16.*abs(hit.z+3.06));
shine*=smoothstep(.01,.21,-r.y)*step(abs(hit.x),4.)*step(abs(hit.z),3.4);
}
gl_FragColor=vec4(mix(c,vec3(1.,.68,.37),sat(shine*5.)),min(.7,fresnel+shine));
}
`;function Kr(){let r=os(),e={lattice:{value:r},dimmer:{value:1}};function o(s){let i=new et({uniforms:e,vertexShader:rs,fragmentShader:s,side:ot});return Object.assign(i.defaultAttributeValues,{offset:[0,0,0]}),i}let t=o(is),a=o(ss);a.transparent=!0,a.depthWrite=!1,a.forceSinglePass=!0;let l=o(er+`
void main(){
vec2 uv=local.xy/vec2(4.54,2.55375);
float d=min(2.27-abs(local.x),1.276875-abs(local.y));
float a=1.-smoothstep(.007,.013,d);
vec3 c=vec3(.131,.13,.142)*(.78+.36*exp(-dot(uv,uv)*3.));
c+=.006*grain(local.xy*690.);
gl_FragColor=vec4(mix(c,vec3(.055,.05,.058)+vec3(.43,.39,.33)*exp(-600.*abs(d-.006)),a),1.);
}`);return{solid:t,glass:a,film:l,noise:r}}function Nr(){let r=new Uint8Array(35840);for(let o=0;o<56;o++){let t=100*(o/55)**2,a=6371+t,l=-Math.sqrt(1-(6371/a)**2);for(let s=0;s<160;s++){let i=l+(1-l)*(s/159)**2,n=Math.sqrt((a*i)**2+6471**2-a*a)-a*i,d=0,p=0,h=0;for(let c=0;c<40;c++){let f=(c+.5)/40,m=n*f*f,u=2*n*f/40,w=Math.max(0,Math.sqrt(a*a+m*m+2*a*i*m)-6371);d+=Math.exp(-w/8)*u,p+=Math.exp(-w/1.2)*u,h+=Math.max(0,1-Math.abs(w-25)/15)*u}let b=4*(160*o+s);for(let c=0;c<3;c++){let f=[.0058,.01355,.0331][c]*d+.0044*p+[65e-5,.00188,85e-6][c]*h;r[b+c]=Math.round(255*Math.exp(-f))}r[b+3]=255}}let e=new Ve(r,160,56);return e.minFilter=e.magFilter=$,e.needsUpdate=!0,e}var Wr=`
uniform sampler2D transmittance,lights;
uniform float lamps;
vec3 directSun(float h,float cosine){
h=max(h,0.);
float edge=-sqrt(h*(12742.+h))/(6371.+h);
vec2 st=sqrt(clamp(vec2((cosine-edge)/(1.-edge),h*.01),0.,1.));
return textureLod(transmittance,(st*vec2(159.,55.)+.5)/vec2(160.,56.),0.).rgb*smoothstep(-.00465,.00465,cosine-edge);
}
vec3 scatter(vec3 behind,vec3 d,float b,float gap,float lift,float dusk){
float disc=b*b-R*R+1.;
float local=dot(normalize(R*up+b*d),sun);
float outer=disc+.031638;
if(b<0.||outer<=0.)return behind;
float root=sqrt(outer);
float nearT=b-root;
float span=gap>0.?root-sqrt(max(0.,disc)):2.*root;
float nu=dot(d,sun);
float rayleigh=.05968*(1.+nu*nu);
float mie=.01765*(1.+nu*nu)/pow(max(.0484,1.6084-1.56*nu),1.5);
vec3 glow=vec3(0.),left=vec3(1.);
int steps=gap>0.?8:16;
float prev=0.;
for(int j=0;j<16;j++){
if(j>=steps)break;
float s=float(j+1)/float(steps);
float next=gap>0.?s*(2.-s):s;
float t=nearT+span*(next+prev)*.5;
float ds=6371.*span*(next-prev);
prev=next;
vec3 n=R*up+t*d;
float rad=length(n),h=max(0.,6371.*(rad-1.));
float cosine=dot(sun,n)/rad;
vec3 gas=vec3(.0058,.01355,.0331)*exp(-h/8.);
float dust=.004*exp(-h/1.2);
vec3 loss=gas+1.1*dust+vec3(.00065,.00188,.000085)*max(0.,1.-abs(h-25.)/15.);
vec3 trans=exp(-loss*ds);
vec3 diffuse=vec3(.004,.008,.016)*smoothstep(-.16,.12,cosine);
vec3 source=directSun(h,cosine)*(rayleigh*gas+mie*dust)+diffuse*(gas+dust);
glow+=left*(1.-trans)*source/max(loss,vec3(1e-8));
left*=trans;
}
left=mix(left,sqrt(left),lift);
left=mix(left,vec3(left.g),.58*smoothstep(.05,.34,local));
vec3 lit=behind*sqrt(left);
float limb=1.-smoothstep(.0,.24,max(0.,gap));
vec3 haze=1.-exp(-glow*mix(vec3(1.02,2.35,3.05),vec3(2.4,6.6,8.8),limb));
haze*=1.-.28*lift;
float low=(1.-smoothstep(-.05,.17,local))*limb;
vec3 even=1.-exp(-glow*vec3(8.2,7.3,6.2)*(1.+1.5*dusk));
haze=mix(haze,even,low);
return sqrt(lit*lit+haze);
}
`;var Ir={med:[13,41,8.5,10,"med-night.avif","med-day.avif","med-height.avif"]};function tr(r,e,o,t){let a=new Ve(r,e,o,t);return a.magFilter=$,a.minFilter=Se,a.generateMipmaps=!0,a.anisotropy=4,a.needsUpdate=!0,a}function Hr(r){let e=()=>tr(new Uint8Array(1),1,1,Bt),o={lights:{value:e()},relief:{value:e()},projection:{value:new ge(0,0,1,1)},mapped:{value:0}},t="",a="",l=!1,s,i={key:"",decodeMs:0,textureBytes:0,failures:0};async function n(p){let h=performance.now(),[b,c,f,m,...u]=Ir[p],w=await Promise.all(u.map(z=>Jt(z,!1)));if(await(s??=r()),p!==a)return;let k=document.createElement("canvas"),A=k.getContext("2d",{willReadFrequently:!0});function M(z){return k.width=z.width,k.height=z.height,A.drawImage(z,0,0),A.getImageData(0,0,z.width,z.height).data}let[x,y,S]=w;if(y.width!==S.width||y.height!==S.height)throw Error("Mismatched surface grids");let g=M(y),_=M(S);for(let z=0;z<g.length;z+=4)g[z+3]=_[z];let L=M(x),C=new Uint8Array(x.width*x.height);for(let z=0;z<C.length;z++)C[z]=L[z*4];k.width=k.height=1,o.lights.value.dispose(),o.relief.value.dispose(),o.lights.value=tr(C,x.width,x.height,Bt),o.relief.value=tr(new Uint8Array(g.buffer),y.width,y.height,vt),o.projection.value.set(b,c,f,m),t=p,i.key=p,i.decodeMs=performance.now()-h,i.textureBytes=g.byteLength+C.byteLength}async function d(p,h){if(a=p,!l){if(t===p){o.mapped.value=1;return}l=!0;try{for(;a!==t;){let b=a;try{await n(b)}catch(c){throw i.failures++,c}}}finally{l=!1,o.mapped.value=+(t===a),h()}}}return{uniforms:o,select:d,lastLoad:i,ready:()=>!l}}var ar="=KS6TK,FH+2C9+8Z,-H:8715]=Wi3hB.@=>AX.92K,;_,X,5h-?H5,9X,0T,?<-D[,F=-ADK-J3662],j,;`,1/56/EK,D17361d,?>W,@O-^-+:;<,X-GN-/FP,b.0b,BP,0DT,HL,V,+@DN,.JR,`,:V.H:P.4L-X,R,.363/.>:=8,4;B333.56+>::57+9;87J8;0R-P,N-GZ,1<0F?R,5P,U,/Q,2=Z,],?,+;Z,<@-?Q,+=DQ,Dj,^,03AE+1[,GO,0E518M,+:L,^,^,DL,R,/>612.L,A11908S,JY,D18E3-+5N,AF-H9L,,N-K,X/6R.N,d-.T.V,Z,d,`-003T,/N.4DDL,0L-P,`-/L,9FAN,7+[,A2AG+K.R,S-8e-V,O-2[,`,U-3.-5;H;/+5FS,-3=:+<335>1033+G^,e-1O,;I-K,0=A[,1--R,93AM,[,?[-a,W,.a-IA;K,,e-GA=K,a,K,A6O,1GY,W,Q,P--K,;0-9BE31,73-3673[,4B1;G4029/;;9C4+34+.575?24EE;-9-<5/1433-M,765352AEO,<Y,X,2P,1310.=C;K,05</=A:+=9+:711>5AG3EE;0A;=9-+9;2+7E?58_,150159+,Ib,A537271A<=19>Y-@?1?87,Y,E8D=-1:5+-?;5EBDF/82861@6-R,N,^,/6_,R,G2/89-Y,@M,J[,6;F],@I/A9O,a-9K-4[-5c,?7:E7C107S-?93,,29:1V,9]O6bM,?</FV,4T,7.7;A=WS5ZS,K-L,IJ]-^,-8J/L.i,N,M,@O,Y,Yj2a,5+AO,I5+HFBU,Jf,;041N,IT,D7@I-M,6A/94=7Y,EA4@34+@@@Q,WU/RM.E5/4:.3.],7;26:81D0O,462h,7@4/M,019E38.87ci.WL0`,3O.7I7S,,;85i^.SK0R,-@?[/2`,,;f],eX/-:^,6B1f-.EEK-,_,57[j4\\=94C-IHj,36=?_U2g;0.3Ac.[.1K,;A3^,JFD4@T,=K`2SBA,/4;1,:@H^,B3Y-67ASa2O=N,E4AG=,E5C=3;./4Dd,5P,EOd2aAC-14,F=H2247-@:3+S,278,0Q,?[e2MD=@,P,;L,L,1672917N,E4E=Y\\2iEI,A>+J<D>=<U,>;/3=ib4V8:6B54EFC,K,C6CL,A8?i\\4Z4.0490K,BM,L.a,/7Y-V,K-`,1:7M`3\\;:2R,-G_,W,79>E[N3b0_,:?F.<h,M,@,,2P,9@6D=8@,=?A7ch2P1A>+8L,6R,E-?I]`2R<Z.>H3T,,05/=[,5_,>M,1A4M,?/14-511:=K[2b=O,@;BB66-T,IJ/27?5O,[W2^;C-12917@T,60564R-:<1/I?5E.E<=3F;.7C-9UT2R<.:Z,19-+?A9?2;gQ2T;=:N,F0=F749I,93EM_1T.A^,G06@-4T,;8S,T,5AI3-16-77-;SX,S`.W,6f,8B<79>11303M,QV,Qh/G,=@S-.>4].:P/HB-;;Z.0.1?/I?R,3J;-1@/7Ug.aL008j,8d--B3G=9gi-aL0K-,;6h,3N.>63N-/I]O.gL0g-:^0>8.=,+2P,.R,+2-A1h,,@3[-9W-+5==[O.WU/,22/H:X,2H/493?O,59gc.gV/+8X,+85N,-HCQ,77WX/Q]/\\,+1=A1W,-Q,<5Wd0Wj/L,+P-=S-/S.25cM2e_/P,>\\-;C-975Ke3K_/P,0>=a,/50EaZ,MR-?/.0;2c-,/8M,74<`-0@9b,1,=73CeY,iX-34Q,45F=.-28+@AB/DCB/C5CiO-QR-L,>3<B,V,DN,52;+3O,1/7U,,i,?=OQ,a^.:2,:3.Z,J3767-=E=IOD]Z.@>76>0,B6,8EB->K,A-?97</=A5C.7U@SZ.5>6:R,147-57U1]Z-?0DBB9>-],EAN\\2Z^/=:X,4+4\\-0T,17123;3X,3A5I`g2\\]/Q,2K,:P,2_--K,22.A2,4Z--T-=@;R,.8=535VO/NK0R.M,_.0E416G`^.NK/C1;:6.30F162D1=/25<,59A15.9Vi.hK/00G+d,<L,5],G=.=X^/RX/50Z-<h-283c-;55C6795j`/XV/O,8D:h,535W,PO1dZ/.89+399-3220;0IAK,+;.`,>]-556,4L,.-0P/+T3IQ/;G6U-=A`_/P]/>6=664`-=67_,1F7A/M-030;jR/hQ/^,<>;],W,S,7:D=2N,89bP6OZ/M,,a,>>4`-2`,/+M,Q,``.\\Q.E,.490-5=-544.7,d,>-4L,/34@22/2317K,;,7;PU-NW.C,/4A+K,J<2\\,M,T-AA\\^/`a-P,35A7Q-K,21<02/4>2A@>8?\\c.hQ.K--R,L,@,24P,1Y,=@/A1>=O,h_/TM.+L,2>4+2=5=:00>J/-57+-345C/23=7-;C.5j\\/\\d-D+,37?I49^f.QM.X-3h-U,C/]-8M-F34Q,Pe.gf-9-6:?-=9:+EA12A,.23.b,BP,,45-GM,S,C9584JAha5Sj.M-/c,>a,.24L,+>625X,;Z-/-;7RW5cc.E.3DN,4h,;>99hQ5iX.C>h,,L,8>3GCU,5=Ze/iO,e,>3:R,/B:N,5N,E35A19RO/gO,K,.+2@<X--.C13c,d\\4_^.I+,0;460L,-;4L-</0>60-=7H52.7040BG79E1G@4?5-83/1A4=//7?.9d[4c_.=+52h,:F1Q,7.3?hP3KZ.8<8/,3B6,777-;A3=:S,NV3a[.C,18K,6EF>3229+;4.0;+.JP-Q,51.7T,7G323B.97;bU3K].E2,:@95BD+0A<7AhX3a].AR,.J<?15H359<9@:+=C;?VX3U_.G+GL,JECF-8L,>6/3AFc,K,XZ3[_.3002/,=3C2+6B,C.-:R,72:8-T,M,;;52;NL3gT./D6:.I4.<?5=E4GTT3SW.A,52B>A-/AI3@d,L,.83?-D5:K,-5EZR3WU.3:@.K,620A6.05,.2f,S,051/B3K,^j.ig-31O,2Q-,J8/6@,813/4111:4@/`,IEC0<;j[/K]-00W,5\\-D`,,I=g,1A5S,eZ4\\39/=2.HB:7<02N,0<@Z,@^,,^-S,17e-.;M,1L,Y,1EIA1.W,?]i2f;\\,HP-Bh,b,P,6:/3U,U-U,??].AU-MM4\\\\-]-BE13055I+K,9;.3b-2;6<2D/J6.2751:1262;.F://26@`,/,79/@-BA>Y,=</5670,+5HU,2E/=GML1OM0_-:+2X,.00C88.^1:`/A]-=G5R,-Y,9i/;S,WN1UK0A2D6-0W,3;7a-83.<40>T,,],632J2b.,Z,7L/1N,?T-1g.Q,U,cX1[i/HDM,9c,1_,>M,,78P,:L24b-8N,/[,?CEO,-2399M,9U,0.39/W,2e,Oc3ab/[,87AK,5U-:M-+W.@`-JX-;25?7.1R,,8,1:g,FT,4H7X.4P,3P,>j,5T-K,A-+EG+49U,5W,/7Wg3e^/U-@5>^27W,-Y,E?]P4ca/U.-54Y/08:L.2h,-f.C=C?.c.]e5fP-51U,>/45/=L,6,EJ0L,Q,4/85-.Y,?<?d,W-@Y,GM,2:b,>4.L,B7H42@72<Hb,N-T,D49<,+9:.M,U,1A05d-_,17[,A9c,31@Y,329345>+<G90+AB329;D0.T,a,99>269/7HO,?-.0g/Se5\\]-_,A2@7=?,<8A5>@-870.0j,R-P,>3.82M,8-4P,+1/2/64:758f,@0T,4+32FT,16F2T,N,P,.X,-69@+>9V,.217560+780+5K,16/73<+73,1=0/3659-.197/4-7=73..5M,E_,7,3[-Q,01G/9?/4+7=97W,G;A],C9=+8++2=6c-Kg2_=7,3@6@;21<3f,DD+L,BM-20>N,98/J>B2I<6`,M,0Q,9EN,E4+0D>=:4.74-H^,6-,9?[,U,95=C=E<,BC59C?,5E=0/5=,,[,S.Q]2SP,[,@E70^,CL,Df,L,:+<6@=N,.45FG8,9G5?25F91+9K,8+2:.;B,4C00H63/9R,34EN,I2,7H.88AP,EF<J98.+C?I@9+D4+6?4/>e-//?:9/,K.;c,]2iU3X,U,23L,4@1P,=L,+;5//D5-->92E+[,[,3?W,7/;],Cc.b,a,034G,c-P,g,8O,BE+_-j,,P,W.N,C@+DV,+48=L,c,R,3H725BQ,-/H[,6:236i,:D.98@2N,?h.=Z,W,.?@3P,c,L.K,@6J==HD.16P-2>3;6U,0;<+8X,@F5P-.R-M-3;64N,029><01;O,@AG/P,;=1FK,4E116-53:,,;\\,M,^-E\\,1JA-35-P,+256,<A5E>@2J44<,8C352=\\,K,;1K,0IAK,6992337f,6T,-<;0Gf,3;Q,U-K,G.S/cd2K-FL,V,4J+:7d/-D:6H/BQ,^,K,-EK,E0?7Q,+,1?1=8.8H1T,T,P,@>-g,L-3<4FGH5--@Z,20>F1053K,X,O,5C+ED1D<7\\,4f-5FX,04/6?;]-4M,H,230W,?;9M,+M,7K,99362],O,O-?2=E9/K,:a,,E691c,0W-a,16Q-ca1j6=8W,.AJ[.4EK,A:A-O,:G,;B+:90O--A4,R,9B`-K,N,2V-1X/Q,b-+R,;^,1/?@3f,137127?3+1A79[,697W.KL1Y5O-+W,^,/>e-d,_,j,A:,?7+GN,O,:AP,U,:,6F6],=A818@:+B=>U,45\\,?<6J?9G+S,X,6L,-b-2^,D;:6H9,BZ,_,^-g,DO,L,GX,e,,?L,S-T,a,J?N,M.d,I0K,R,Y,L,;`,a,BS,+=E-K,>Y1_T2W8,0GA/:E@,@42K,73644C1;8U,82<b,0.4C@+2N,2>168=FX,.=6+:=2.2K,R,<<Y-N-H4@/<9/8848H-L-T,F47+<HH5+2@90-6:4-@6.14<H\\-N,4],6.+7R,80=<.>?.:82H+F:4W,Z,6,56243>.4i,23+Q,<AD119:73I>?,G/A532+/;?G;1;<a-@65;O,.;9+/CK.Eg,Q-/?G1O,C-2E/596977=-e,c-_-[R/[c/d7f,N->90Z,4.2F/86J+1<`,8142.F/96d,@R.5V,2631/H;e,7W,G],1L,3e,AV,5[,,?5,1[,+I?_,7e-;U,,;9].,K.3O1S,i,.G8,4Q-_Y._]/S-2:4.8D,>8,4568<U-`,U-BH2d,3?22,X0;@/;--7K,-Z,90/13h-.@1495=U,/C7=A@3_,32/+9O.7W-[h3eW.9:.BE^,2L-S,T.M,P-A>-:T,S,h,.L,R-+>U,h,=,1B4@4M,X,3J\\,8M,7W,.I9E>[,=_,0O-5Q,JM,1-45+A7K,,O,A5C.7IBCM-_j3Sc-e,6U,C:T,9@K,/f,Bf,2L,H6Dd-Q,F,D8<9:+4<a,HJ+B@:+/G:C-?O,C,AY,2;1-CA_,4W,/;=1g,`,W0Ye3c]-;-,V,CF7J,@.>BB.@B.26-L-Fd,?JD82>J<,C=?:/6:-:F34F:8,A1/61L,L,R-+97>/02-?0-<BA:,2J2FR,8.:/>G,=?AT,3J,P-D`,+4HD9`,0,=35A+Q.Q-M-+Y-;38Q,/77,AS,S,5S,I5DD3<90O-IO,S,K,;G],;[,.9:/;A,G?51C;,3@C-3AF0+33;Q,aW3[O-=,3DB86@N,;@2HR,4+/58+0M,B0S,A=E;4E1+9A1M-WQ3QN-K,+4>C,1B@D>N-<--6D:1Y,84-BF95727+?GM,2-/7>A20/:3+-4<1<8-52A?8DES-W,;.=K]2SX,4V,0-T,S--O,e,c-O,;A>L,\\.Gch1KS,3@@B8L,B>L,8`,?,],S,G0-/1e,7G0/5M,ij/_>=,IDU,f,K,T-+B:Hd,HF-658W,4a--1-:?M.A0D7U.MN.fCER,?T.7F,H8@<K,:.7h,.>@F.P-V/f7HBN,.T,@B-P-M,BW,/],HU-;M-?5Q,[--K,DU-.c,GY,/IG-?;C.17I/;6.939I=58+=;C3/+<?C7.6?9E.??.M,G3G2CGC5WO.ad-61-11/04=Ni4^j/^01`.=N,75;c,=c,,W0T,S,<?`W/Vj/V-/:7??g,;O1K,[,+L0`,F8,6i,Xe-^h/Q.,U,R,,@<4H.;.,0T6HP,2b3063+7g,IQ-.e.U,3/01@/9A;12/57S-M,S.;Y-+U.8_,>4:R-.<2K,Xb.`K00B\\,8N/1J;R-4j/IU5.G1D-07Q-=Y,,50.8I0S.NW/VU/,2C+?<Q-^-/d,<@V,BT12V,9?5c.0U,5f-,:3Q-9j,1L,7P,<`,/;6H2\\,1P,;-5;1W,.,571],81/87c-+`,9A/K-0a-9K,6+;^-9c,=W,,V,;^,,P,3453I@5,5;7i-5?6i-TU/TT.C192?D6-.6A.5:Y,JM-HO-4<8L-2X.9b,0R,7\\,0d-915Y,+=336C,N,E+;9/,1515B:+C@K,-C2/2=3h,A49/5[,;.1^,,:7/7=1:7G.G?M.`N0UY,W-.a,8M,HQ,,O-N,3/A88,34539:U-8322<a,.Y,B+2h,:,120b,1N.4S,O,2;d,1B?8M,R,+b,=<;L,.4904N,185A327d,+R,HL,.28H4+5B0O,9.?A=],?g,eT,[K0U,+Y,65AO,/?,6:]-5i/6=0-4V-<@8X.8Z-57/Z01F1Q-5N/+H7Q,1f,3g-,7-@7O,2/1651+Y/]L,ej/O-030>@[,9E426Y-6Y,-5,<0c,8V.2L,:4<N,.8JP,2H@10<414B.^/U,B;W,-95S/321^02>/07S,,./M.;e-1Z,1A5b-64337@4@18,,670h-4\\.W,M--F/.3732+Z,4HE/321K-/Q,0.1i-/92`-6],+S,8/;_,7e,P,Q,8L,[,GAK,S>c\\-7B480R-J10<>,:=5S,4//C<C-;A.U,EE8Ai=_`-1V,BZ,B9/1:;/52;;;K,3/?COJYW-HZ,7D4BR,3:9R.O,69?C54C5K,8EXT.gV/W,238`.@F5M,/4/P-739I+L,7I7Q-0g,Vi2SP.Y.>S,\\,a,>Y,Z,<4h-E01=9-728P,.>571</+5R,+-7E1D-B98.2;R,+,?E,-7P,0<7G7K-hZ/YR,E7Q,+],<9/9BM,,D4g,8AB@>:7@-J+V,863B.DT,R,Q,^,.R,1B8P,C195-g-8E3-3HC1CX,=O,9M,RN.8K,/Y,4FN-6241,6<1088.:/F.:M,75873S,E5U2R1K`.06\\,@,27,<:Y,5a-,=8^,d,X,6G-74V,8D/Y,4I1G2K,@G`,S-P,20AF\\,3C,O,@/6>:;0=5K,+Q,81<4@B4,4F054H0i,0+6F:Z,6R.5/0V,0+2h,3D0<BJ5L,2D:J-g-S-O--W,M,`,BR,9@,51<1L,2:3,7i,A;;2CP,0EAM,5U,..51-?2>7390779>+FG39G5j.64;K,K,87-7=/:3-1D<+7950,>64R,4,9I2++;GW,H8H7E34/??85754359G+:7/7A+,?i./Y.V9OY.;3_,-ED44=+346//<Z,<?N-FP,50N,001P-F@/+4b,8N,,;9L,0M,=Z,.G?F1O,-25=5a,38/d,6G;5=C3T-7,5E-63?1>//9:/-1M.+01K,?R,-C71=S,11204AEA2Q0^R6gT/g,6A48//2Q,0-6=1P,9a,<..[/L,3:40C1500:5>44G016?3-:=9F79505H5e-,40/2/5U,.H3Y-2_-R,2.=-/2M,0^,62:\\,5C80.Z,+b,7O,806@,C,/4`,8;.04M,6L,1+4:08//7D4`,Ab,1D7+9:;h,5`-20;F=7,9E@88-.560-2B-0<GBT,H+e2O0LJYO/g,5L,<G.2<E-1042?1M,266;<<.6:@+:@X-8\\,>V-426X,2L.5>313:.F7N.2,=K,.Y,AP,.51,1A3J0B;`-,83S/753Z,+U,;N-5j,6N,3S,+:;_,,N,1?-:5A+4/51K-<+5J5G/R,/;1G+M-D2.9..4<,M,F?AA.3I3/Y,>3=M,3W,H4G[,6E9U,+,;=1;,1_5cU.2-E-1]L,]a-@-I+1\\b.gb-@-E-1fM/QO,2-=+1ZL/]N,5,<.1LM0Y\\,0+7-3Ti5TU,/-.2851WT.ee-2/1/1f_.jR.+00/1O[-QK,/02-1Qb2X.2-/71OP/MX/41-51dW0cK,8.C31iR5``/83I33aT5LR/8-/;945UZ5Tg/b-4<9c,0S,7?QY5^e/[/8^,4R--V,6J?E5831/K,+3a^5P^/B/?9765iT1VN/V,1?7K,+523_V0hP/J7K,+321MX0\\P/>/G+1eV/dZ/220/1iS/^[/797.1SL1LO/E2X,,5K[/RX/@3+531=<1SP5hO/>/+51[S1XO/6-9/1aP1hO/:1A,3eY1fM/8,F?C,1ZM4Xb/d,5E/3PP4hd/J,,3i,.1PT4jd/X,1c,.1`U4Xd/M-.T--3NQ3P`/P-5E3],05NZ2R_/@-;147g,.1ZT2T_/T,-[-93bi2R`/L,189i,41XU4`e/=,X,/3jN5RQ0L--Z,;U/61XW4\\d/T,-],+1\\P4Rd/N,+911hK5PN0h17i-11dW4be/P-1I/1XU4Re/N.5e,11jf4PO0j,?U-:3d6NX/:.<7I-1M1PX/F/S,31h0XY/@-035_-ZW/428=I//07L0\\X/G,V,@,763N,55M4hW/@-25G-321ML.\\P/:-K,-5YK,jV/T,3A5Y,,>05a`,bW/J.B7A7=,9Ri,^j/=-/3U-:^,0N.=?11fN-^i/T0-O-75\\1LX/8-?7K,..2?PT,b^/.<94.6>-@Ab,-e,5G?503PK,V\\/8+857/1jCV[/H37/3`K-Vj/:-93G,1Xf-Ld.M,6\\,31NW.^e.2/533ZQ/fi/^-+M,9i,.1TY.Xe.<3],,9LZ.Vi.C,10\\,+L,221I71bZ.Lj.B/M,,1Z].NL/61M,35h^.df.A2f,8F-?91ff.NK/0,933jf.XV/N,M,?+G61^i.bL/:,C57^g.fK/H,=92373C21N[.Pi.<.<37Rd.Nh.],.B243\\,+A51b].^j.=,P,-1Te.hV/:-;/3Zd.XX/4-,5K,+1Nd.NY/B1?/3Td.bj.>-;75,9Ta0V]/@+5=>=a,+06363L\\1T]/@,:75/3Li0T\\/:+Y,7343VZ/ZW/A.@2051jZ/VV/h,5K,13b^/`]/<-?7?+3`N/`N/@-9;A+3PP/VO/<0159-3`Q/\\R/@-.1Q,+3bQ/dP/8-53701KS6hL,0+171_`4_M.6,7C1eW.iK0P,+/31Ue.gL0P-/K./3MV.WK0^-/i,5U,27Q].aK0-422\\--=3-33Wb.ij/\\,-S,3C29ja/ZL.2+,53;,=5-;P,3^a/VP.2.+=?,5b_/fT.Y,2M,<T-;FAGVV/dX.Y-./.82A09D^,9+7>144548-N,=1=5Pa/`L.<><,510;1Rc.dQ.439,5[V.SD[,.\\,:D9971aU.[[,4-933Y`.YS,.39A/47W[.e`,88V,.I7+3M,+5K_-YL,/11:@9/95U[-WJ;0F-1/073QP.c^,21+;3-3]K.Sf,6715561g[5\\L,:,.71][5`K,@3933g[5LN,54.2B11eZ5fI8+?5;[X5^H/@;93J04@,29.[,7eY5PK,G@D20E6/-95cj4L<f,K,HK,i,JE<5Kf4`9.0@3T,W,Q,<1U]2O7;2L,+1Ra/`j-21?-1R^/^d-4;3.3N`/PL.B,>Q,G73NL/XX.[,+^,6213Le.\\R.5+.481Ef\\/hU.I2;866H20/97<-.42+0=L,7E37PQ/TY.:241N,,:;O-+7jX/bX.70E/184.h,?1\\Q/\\Z.</735N`/\\Q..2F+883A5Na/\\O.B.3AG2-.7^`/RR.-6;44>4+:K,;bY/LW.A0-242>5H0<;97?Z^/dc-:6;V,@,+3L,M,37E11;=41^_/Vf-B-CI1N^/ie-D,K,=1V^/Qf-4,=31hd.Kf-2/7+5df.]i-3,8,/9M,71LY/ch-0+?31ZP/Wd-4.171VS/ac-8.175aN2P9X,2D5A7K-05`e4a.50D55.+71La3V>9.>05^U4VN,36D3,7;-3Nc3d<4,,37+3`c5hE3@>-:;1`i4g2/4213ha5LGF-25G,1X`5`G0-;-1^^5PQ,2-111QX3c9.5371[L4[E07971U_3K>00371KZ5dF03//1K^5LR,400=3a]5fP,@/-93-7K[5fU,3++64,4;7/5eY5TU,@53721;+1SW5Z@@,;39[L5^;;>.6949T,P,U,6Q,;YN5b?C0=@P,1:5,78/-13ON5R>+441,A1Wi4R=4/1/1UK5j<;2>-7[f4Z;5:02:A@-==3Qg4V<4.,77-1ce4X<45553Wd4f:69/5;43We4P;81/35.1ab4P94+/33_g4_82+.35+1Mj5\\S-6/-51ef5b\\-2,77;VK6Zb-62417:4021/7<-5YW5ZP.-0B-9=7,7U[5bh-2.92X,6=A,91Q]3\\J4//31QT3^A2=3/1MU4\\S,0+-31]O4XO,-<8;1]g3X@0,.35Kb3NL,@63=?/101ia3RM,-3/0;Y\\3^F7-4<72,0N,/1A971[[3^F2+151Q\\3bA..;G1a[3PB40=93iO3VB32N,-;G7SP3bAU,7;:P,JF?2G1We2PH0+/31gQ2\\T,2.371WM2N_,8=,;3aQ4da-,08/751gQ4Za-41//3gj3R[-095?5B3_S4^[-52..D35KS4ZZ-?:+68.>C=Q^3ZR-M,0H.84V,-8513Y,5;,1M^4fa,0<+?9O]4Z^,07/C77.7111@1UY4jY,1<8;1QU2c:2--53eZ2K@2,/55.1cZ2MB,42/5Q[2UC3/18>+2?1M[2YB4;5.3U`2i?2,+5555ca2g=+M,U,_-,b,><7Qd2]>H66-27M,A921Wb2[=.4211[[2[5F6A=5Q_2g72,2;91;41Og2]>+=3:1Wf2e>695?3e^2MF9.2:435Q_2aC0:.;/;5/1U`2_C855-1]a2aD14DE1]b2iC+04?7Yb2]C?>+8N,I><1U,5ac2SF40437E761M_2KI0@0C1e^2eP,0.351M^2cQ,+04/3MS4^6:7+3=21WQ4f563331MO4X44/333OQ4h.C0d,43;3U`4f52?13181U\\4R1+0231[V4N.81/35gW4T0<+67;1905QY4L?7/.8:16C1aW4j=83153MX4`=;.3:H-1QY4X<07333S\\4h<?0-4H93M^4hA92H/.97cY3T,M,.IBH04C0.1iY3P.g-8V,01e`3b;@/933aO3V./<40J73KQ3^-8/0=A/1SP3L,4-51A_P3+I4/2@0B==:40.520>5355iK3O/6,.=C=-B3[i2J2,+;5+1_i2\\,4-/3;Oj2>3404=62.</4?+53UK3T.P,.43;;;[X3X6,N,<.<=79233+9=5MX3f78D8+1C.=1gT3d600=W,1_T3`62..?1OL3P24,-31]K3V2@+E5CWa2N4+:2/0B988.4:4+.57=/Q,9;7U`2\\500</1M,?5/>3M_2f58717303[a2R36007;-1Og2f/6C/13Mg2\\.?,b,2017id2X.9+34d,2.5/7?Ya2T--873/68+06,?<<.51;1c^2D+08,5_h2M30-17.?5<1Uf2g14-,;1M\\2^7,4,W,3cP3^;0,;;5,7_Q3j:6++?M,O,1.2F3aN3h:2.299+1UL3V92/1/1_j2P;?.001ei2R:,31,7_h2T:@<F/825AU,11ea2^?0/535g`2d@2+-5M,=-61c^2P@4-=35Od2T;K,,/2Z,0/93]c2`;2681?95gb2\\;B<@-;9.-1_a2`;<.751iY2Z<,?301cQ2h821=.1gV2O36.0;1UV2]1053,3_S2b2:2+M,993Yf1V-:0+==,1cd1e00,137_c1W28-51:5;;581[^1c0.7503YV1Q/+>8.0?3gW1K-4/,A761KX1i-+2H;1MY1[,L,1+;1UY1c,H7-11]Y1M,4-/33M[1W-1,.42/5Q\\1Y-,B296.373]\\1690N,1193i[1@3286271[Z1@<+137Yc1j0488382-U,O,21[]1R82+315iM1i-IJ2DX,c,;11cW1h5:5;.3gS1V1-4<O,=81YS1Z08.+=1aR1`/:1,97UQ1\\.@58G19;+AT,5iO1L,4+3?299:3iK1c/T,=057/1UU2U901713KK-Yg-5.P,1.39gX,_`.D227@/Q,5;0141aY,O`.</=-1_R-WM/,8:71c`,Uh/H3Q,01Oe,eh/S,+^..1OO.OK0J1[,-1eQ.gj/^--a,31ML-SK0N-,U/39_^.MN0[,2X,,52N,2X./:33YX.SM0i0@^.4^.71[P.OM0B/O,,5S`.MM0?6j,.X,;a,11Uj.QN0N.1W.,3]_.YN0B+91]-+5[ASh/c,Dj,;N,GE.1YQ,e_/D1C-5UU.[Y//066\\,AM,15U`/c\\/N,5?1O,.8,1Kb/i]/4,Y,33Sf/][/Z,-Y,?],43Kj/Y\\/b,3M,;C61[T0i_/B+K,-3UX0i`/I,60V,/3WO0ea/84H3M,31ML1]c/84j,11]K1Me/j,+]-31K^0We/@-M,/3[c/Uj/a-4f,+P,53MK0aL0N-+;3Y-,1]_1Yg/:+W,/1ea1[e/2-E+1iK2Sd/72V,31Md2a^/61?.3gZ3ea/J,;II:1UU4Ud/Z,+K-33W[3e^/^,AU,4901i^3KZ/:.T,13W]5QV/d-;O,7O-67SR5Q`.6.==-7_,9/@5UX5aX.+4d,Q,M,-,41ec4UP.:/?55eb4_O.J<89K,5EC1Q_4]L.0+931K[4eh-<.O,?3WV4Uf-:.M,GQ,7?QT4_e-f,@Z,N,AGS,C/532;-K,9-21QX4Ma.2-;/7g^3QY.=.JB:9:0AE1W]3QY.24@-1YP4[b-0/=+7YO4Kd-A.T,@>:,6211]c2M\\,46,13cb2][,6-115,1ge2[\\,4,+59[K3U`,B8.<4.;Q,7,593gM3Yc,.083M,=1SP3[g,:3=+1iP3eg,0-7E1UL3]L-;28.3QO3YK-2--=5+1cO3gK-2-9/7a_3_V-2--;;9,:1+1ia3Q_-,13/3gX3]O-2041A;3OM3aL-.137/21KN3YM-2,771]N3[N-0+-11]M3SO-.73,1cM3aO-0-5?1]S3gN-5,8,1eW2M\\,-24-1[L3_P-:/933OK3_P-+06-,35_g2YM-4175O,-,41Yg2cO-0/911Mh2[V-.2051c^2Kj,@/>;3]_2if,:-.5?01_Z2i],2,-73cg1QU,5+,28-1Qb1YU,62/71Mb1gT,2,531O[1e?,B6A1gW1KC2,,71iZ1a->,531]S1]50+/73aR1i7/240051OS1Q>06,51eO1e:22-C3cf0a8,06=593Kd0O@2+,7551Wd0cA0+-3?Yd0MB6A;A.?3_,97+>6<3D201YO1g@/6631WO1g>..571MP1eB.7523OP1[B,80-.93eO1QD/242+A1_O1QE+4.;1ON1[K,0//73ig0gJ.0,5991Wf0WP,67;+1Kf0eR,+4071Ke0gR,-02;3Yf0OR,92,04,1cb0aV,,0+71Ua0WW,20/G1Ob0cW,41/57]`0QW,<,7;6M,1-=B3h<aX/2+[,=C+9Pb4KQ,</6W,;;,=U,<CH3Xe4YU,K,.40D/7jc4gT,9+=6D4<A115^f4iU,74J+4=?13bi4gV,D177;+1`d4]T,837+1YR6eR.8/3/1eM6cR.4-E71Yf5cS.>-C13_d5KU.S,4J0F73Zd5ic.M,4`,7315VL5_Y.3//6<,.71^O5aX.217-3bj4SY.@6-7=51ji4UY.40151X`5QT.0+9/1`V5OW.:1E.1NV5SW.03;.7hZ5aU.R-JEC?/19I+ARX5eV.E-@:;+H8`,86/O-E>/-5A/3hc5]S.4+515,1Nf5SS.M,,h,-9Vh5MS.P,+i,721=13.083PL6cR.52L,4=E1TM6YR.J,M,;5bN6UR.6-//63M,.3Y^/RU.:.89Q,41]U/NM.279+1aV-fh-:-7/5ab,gR-2-+7K,=2B1Wa,iQ-23591M^,iT-41531]],OU-6,531i],eS-0.-31_`,_V-;0H+1c^,]T-2+?31K],[V->9=.5Q_,YW-6-1149?,9e_,aY-5@D-358081?71W\\,_X-4,,73g],iZ-04<-+51]\\,S\\-:/711i^,S[->+;31RK,OA2/7/1bK,YR,.21=3VM,cL-K,2@0635`K,cc,.8:4:A],95XFed,4,17?7+:7VGUc,>.=39K,5-0J1LDg9D3?/5dIUc,,@8.433=5T],gL,4+,5?1/01b\\,_L,8-513VM,Mc,21/1501dJiA2+/31jJcB,2231bN,_b,24413dX,[K,90,2:+3^[,aH2+.35/3`N,Kd,4;/1921P[,SL,82031fY,KI<,,C1ic-PC-:<71]b-^C/.833We-hD2/-;301ia-dB:51C1YZ-h:2-?=5KZ-V7/600<=3I3U^.jS,@/AG387_Z.`U,F/4915A+783aK.bE2+,33/1gN.dL,269E1V6jJ0+/13cZ-d42L,0/-G1MZ.V4+0477[<[25+-28D:-+73U832..5971g9O.0-/11_9e36+131PL.d_,.3331jK.\\b,,9351Ze-bZ,6,373i@YN-:--3=.1d3WW.B2AA3P5gY.:-,77-7\\6a[.L,.796/91A47R7gZ.-<8.+760151h6_Z.01A93L-Kd.21/31,9^-Md.;0:N,-=B3=/651\\,_d.42-33V3_U.3+>66;1N0Ya.0+;11f0[`.0/3+3N1Ma.?.P,/131V9Sg.3.B/5R8Yg.,26-36HA1d7[g.2,,3AV7c_.B<3.L,<2/;38/-9?,.3M,7;T7K^.-6I0@6,5<+F;E93X9W^.3.00>/3Z9S].2+,;3+9KS,ac.;084<+.75.,53YU,[i.9+60431UQ,g^.2,?/5ML,][.2-+;Q,[,3+3QIMY.D/-5E07YFcW.+0@,83-5;51ODiX.F.557cAeX.C0-2>.F5-51O?cX.:-,51Y@[X.01??1OA[].6+?/3_;]X.1=,4;+1V-ef-,04;3N-WP.60>/;31c4OU.4,551e?a`-+2</1i;OY-.0.31];M]-.,133]3aZ-D3,1C,3g-eX-8+37=+1Ri,eY-4+-11Na,UX->3;+1Td,MX-6/5-3Tc,gW-1,D+033T^,aV-I+:2D71OHaR-2,051_Hid-B3331cIib-/.411KHUd-6;-;1QN,]`-50D13ST,cW-3>D39=5cT,_V-306.67/11WT,QX-2+3;5OS,gY-6-8?=+021OY,WS-4--51g2[R.30B/5jP.OV/8+2=U,+803LU-MN/4+,5=,3LV.MY/F1C7541LY.]\\/L,8T,51VR.aX/H/7/3\\g-]d.02D3O,51Pg2aM.-04-1d_2ei-0.+57N`2UK.78B=35104.3Th2QN.<3+37+3Ve2QO.49-1921L[2eN-817-1bZ2QO-?.:.3`W2cM--.2+251XL/]K-4+911jW/c]-@,931ZY/K^-0,371hV/[]-:-733Lb/[Q-4,5/-K,1TM1U_,:U,-C1dT0Uf,8,C11X]0Qg,2,511\\b0Kf,833-7Tf/[[,007,+B8+8I1Tf/gV,:5=,;Xe/e^,6353+E:=F/E+IB1N_/YX,8+,31f_/O[,20-37L]/WU,28L,+59=,751X_/YW,CK,+6;Td/K^,M,B,H451+/?R,?/33``/eX,B;136C3^a/W[,6.15>E1bf/SW,4/-39Zf/Y\\,+:<629<37-1M,9NP0OV,D2859+2715=.7jg/Y`,O,,^,6:770991bK0U],86AC1`Z0gM,043;1Vb0WP,2+=/1fX0_S,,7913dd._F,025595^d.KH:,/38;=09jd.S?d,.E9-?63[,3261XS/UC,22=3ja.QE2+,9941`j.SA.:J11Xf.MM,4///3\\e.[I0,0E703^e.YK,8+/==:3Pf.KK,4/+=7.1Ve.UE035/1L]/gW,=2D/1ZT/OC:1491`[/aV,7.6,1dL5O`.81E33j\\4S].B.13C,1j[4K`.2-;11Nb4_Z.6-511V`4g[.0+A31X_4K\\.0/7-3dO4gc.?,J2033ZR4_b.2-W,K,9.1LS4Oc.:+C-1TR4gc.4:031fR4_d.6-115bT3eX.;+08X,S,A0=jV3a\\.;66L,:.+A1/630;911^U3MZ.@:093`Q3QY.36B3+93ZT3M\\.6-19=87RS3S[.+6:+>;???:1\\T3[[.:3C/1fP3iW.-55+3ZO3iV.22@/=75`N3UU.V,C31I6761fj2iQ.875/1bK3eS..=711TM3SU.4-/71La3OV/:-E+3jd.c<./53-23RK0h04,/;?-7`R.f-0+E],=3122B1dh/[-0-111^d.S=2,731jc-f0003?1ZX-PE19/23ZN.=4>F//73^O.g.4,,95-3TP.2<601753fM.2D-A7303fO.3+26/;M,3TO.E0.,7913`_0\\,67;1141d]0d,6-?71PN0a9:3-33fa0H6-,57-=\\a0-I\\,><<-03C?>M,4-931N`0@>/131\\e1Ra,4,/11j_1SV,0.,31dh1[P,4-/11Nh1K],-0473TM2Oe,@;0;E:1TQ2Oc,6-3=5VK2Ke,088//C5-3NK2M\\,8;3K,,F1iX5Ve-/22/1Qd2KB853-1i`2L<0.=31OV2b;.75-1MW/KP/N,9Q,,3aL1Wc/0-139,1SS1Sj/8,E/7iM5eT/@9,=E912:21[]2Qc,2-111KO2YW,4-71K?PX0KY/g,5a,23Q,T,/N,?Q,9M-6N,=9/X,->?E;K-6X-?O-CS,.23K,1_./;07<O,6+6?4f,HQ,3>8;28,,4[,??,85;1a,4+:E4<97;U-4Z,761-1W,5a,+W-4U,:+0b,J],Ac,,,6d,2M,,>HK,GS,35.H>I7M,>0;C5[-4I:f-Fc,9O-+.<R-@Q,/4BIIc,;Q.85022P.B]-78:;,M,70/73=,I:7<`,-X-<c.,W,820R-1P-4S,1U,42:f-/Q-4=4Y-0>270049//0-7E/.::6Q,9/2C-,630+7G53,68E/],<8./4V,+1,[,.;3O,2T,F_-1;3_,B80P,1O,:>0V,15020M,6R,+;6<8J->7/2:.?,,D8<Z,;/9<<`,S,i,O,N,:^,.59D0f,K,>.1:T,5W,F40H-T,=<.M,0-8?0.8C1G880K,<5:/7E4+2=5K,450:2I.42B,G:I+22;+564,/F4+L,K,3JC>H+/>R-I+06-:9,6X-U,7<\\,=D+[,L,I0.0].\\,42/6:,^/EJ5HAT,,`,;53D.T,AS,7d,317>0h,Q,77R,+44.5@/87809:L--.2N-4f,3D;3AW,90553i-:?4.45.15H?[/76=T,Cc-O,;?O,9R-M-//L,-,?<+32F-H9518/;/2-Z.B-?Q,-?7b,??3b,,;5Z,/6EJ,\\,C@6Q,8+6<.N05S,672..T,9X,0b,5R0-L,36713j-8f,=R,M,a/.N0G4/6GC961-9IA3=K,?K-?g,3]..-0R-FN,JA<1N,W-N,M6jU/MQ0O10L/<O2;E2K-+4.O,442O./I4h,>j7Z,e29\\4R-T-5I>^.0K..\\,49.:0N-.h.7:,W-0=4^/6d-1_-:S-,.4N3+Y,2S./_.<F6L.,Y-6\\,>L/..DF4N/.P-9C4\\,0O00=:g,-=2<<L0B6-5521Z,-^,9?:T.+@9.@N-,R-=88T,/45+8d,-0C221:L-1/?g,;[.3b,;D=//]-1U-DQ-0e,/K-O,V-HP-,D/+7<7g,;E+V,/3=^,DR,,?;j,8T,//9W,C_.3Y.2M.7T0-4/K-+X.Q,R-78=33]0,M/L,Y-0A/b,-j.S,S7O,`./G9e-=^/>N,<Z-6b.0U,9f0:h-1c-Ci.5j/2f.BL.;]03M.;V4:@1[,3H1;-a.5X02<-],7b.+[,7c0=M-2E1Q.0P.;Y.9_-2i,:?-F19/Q1Dj0O,[,3F1_-,B57-[/0d-9=-e/.i-@G/N.EY0+[.<\\,9c-5S-6J3i-1ON/^g0[Z/K,-/4Y,<5<08S,8=>?+72Z,/64M,.d,Bi,2Y,3:2M-.J6@+],D0D?6A9;K,C;9-M-H9JL,,-@i,Z,],=5AI;;Q,_,38/99J52S,S16B4G014a,.P,>Y,2T,<T,,A<9-.:],F6Ff.V,R-Q,>/<2C-M,:AHZ,+h,AR-,-4Y,:h-\\,L,+\\.Q,V.+K.4i,Fg.4:B^,R,X,6B3/4d,776>+5442T,0L.7`-C3<=,01Y-:>2S,3S-B.@T,4f,+G8R,.84;8V,9?4F6+0:+=4P,>-28,-6FL,:0102R-68W,@.D9Gg,,[,d-BBW.?M,,].Da-\\,].FI:4:?7U--K.:7:8N,=F+N,28W,P,88A+_,H9BD:C7C,[,L,BC-9C=EF7?:=M,I>E-7B_,5721//:13/P,K,g.S,M-Y,9K,,W,@O,T,K,f,E/;W,I0139C0419A>/5/:=71<177P,+W,[,L,=0G[,=W.>0.G3Y,6,1g,;M-@0<=1=07460Q,-867,0.?6U-0=8M,5/4@@/Fh,,g,2380@A,6F:1B8C.K,7Q,-?45:2@V,:S,5CG5864?=/D39a,=A==218/30;U,;>5=1.5G0B5,;E+23AG?.12B4K,//>5/?>62E,34N,2Y,+,69+76T,@?3S,+8<F6[,576A.+<L,2Q,0.4S,:,>R-3[,<60K,.<4A+/42.A2A/789/.296FDc,;?2DBQ,C;,9>_,-O,<X-L,V-8@::/?4:8W.W,Y,3B-+/e,,=BD474_,?O,>5:081@J2O,.,08-?8\\-X,L.6P.L-R.463^,1\\20F8FT,d,4d-j,`-=[-B8@\\-h,f,8Z,@JHN,:<-A6Z,@U-GEO,O-O,O.IO-g,U,EY/[,O-5i,6A8<,;4+2j,L,V,5\\,4c,2;:Q,7=26@D<I,.6CR,S,0/.8.],<Q,+.0=,K,;78G0/26.G0\\/R,<-,8B7046/+8V-^,T,=.A?E<2//U.a,?>-7Y,5j-,O,K,>1-266P-D:111D>V,/-<1.62T,286B30:<1/9HN,D2,3484/8.T,h,96D<=2?HG/:=5+5DX,4,7H8+;2.014Dd-0N-L,3?07-@>B=22R,-9BR,JF-9R,A3=A7D60>IV,0654d,\\-,;?O,6++E8065+59->1736/9721C72-316/@@4/342.5V,:5?FT,A8,7I<HO-J084+R,I_,P,/88.<9IF2.89R,3Q,45<K,+IP-Da,.67@@5+2D449+:U,+,<;=12,6D>>/.360<1M,:<<<512K,,1..0`,:23-6B:6@,9,:D+F6@H,5.<T,>+4V,45.248538F@.@661062.>=L-Y,\\-/P,2S,064E],f..h,BR,R,0+77.FQ,@3:M,3762-E<0FS,?A83,:637M-L-O-@5\\-D,7@;1542X,;A+21f,471+3<8X,29/8E2>\\,-V,:L,980.490G51.427093/8B6W,F248..9X,A10.>B7:6L,53-0;:+D=@<f,9R,.,;,<b,>97:+-7<.5>DDN,@D2;3F,639:<20/.8>,14B4564>@3167,.<3H?HL,T.6Z.1L,GL,0<-=BIO,^-Y,`,7L,K,L,2+Y,2Y,L,e,=W,-G9I-/6C.;5.=0,W,I/C795O-M,=a-=Y-2/16-A-96+DP,\\,,@::;,8:+05-@j,8;-?>J9+-26P,,j,P,X,?4+7I:G9],4O,-E7./M,2K,1E6?+K,D8322A6;+45=29::69H>P,+`-2/-;48/H0-.6788@M,j,O,T,E8-85,.470=-25C>I+g,EO,CG.S,2U,@O-R-+C2;S,G;CE/1],6.IS,EAK,26232;O,a,,M-Q,5?M,;A03><<N,6?N,.+3@L,`,K,Z,C157-CF_,-G[-E35=.+9B.0;1971CX,_,,E<=T,c.3EBY,6g,EI-P,3g/3J6L,,9:.873;D;7?@,771_,L,:88N,B+?6K,7U,-a-b,AF8d,=GG.[,P,-T,9IY,2A6/=K..=00H?Gg,@S,J,41154/B7=5N,1;A8K,h.;<K,6/J`,f,L,>V,\\-V,6Y,,M-U,9^,=:E5=0E9>f,E[,K,E;2352/-;?EO,152+5g.X,3B=;A:.03/3>861299/8862T,==9I3,0>_,GS-DC-E4K.-K.`,]-V-Q,6S-.9DEh-+f,JZ-DH4+-4L,R,\\,P,4@+5@`,N,Z,:26A4412@V,1,.D3+2R,7X->^--L,JL,2^-V-V.,Z,X,>:<.@f,,6;.<V,0.-=/61Z,4/8Z,>48J-d,HR-\\,/2::+18-.4:/?8::-@207d,.b,6Jf,^,N,N-P,^,R-b,,=C/E?3A7-=C,=3+-7H2<A5@2B./4DH<8J/<L,h,Z,T,BP,B<Z,<\\,5J2h,IV,,N,O,,7/M,=90K,-J<42L,5L,20;DY,@E@8L,?BA0+P,`,R-R,@T.D\\-4X-7/F922+30.@<B5J48N,8T,,Z-E6.0<5j,I4,45,?--34/G154+DD6HCH4.0Y,8L,8DB+X,DB-@N,-Z,<T,^,1BY,N,g,4/DF:E2T.j,FN-@0DA+6>.C+74L,8DT,5-3N,D,K,0O,R,`,1B:T->8j,>0b,;8=I3->3--=I7/94/d,B<@J9AK,;.A5S,/X-/DL,L,9E339H6D/,9:=G055G0I99:44710;1=R,;O,@f,88;F1;/+Ab,9<CE-0731=2;>?27=,5>>87+3;+V,?=9C,@9-7G+:55E<H41-_,A3H+2IW-4850A8<<,F=33=231@5?;4E60J3-;N,61:<9],O,2=e,1-=515,8R,B4G/1?3--:8H1,;U,49-9G3A0J7-5Y,K,-5P,=;M,.??=0C/55+4;5/960E>/G;/586D7><B+2-356/4E?U-;77O,>Y,/I6A+A/5C-1IM,g,,5EK,9g,AK,0O,?G<M//=;71K,8Y,AO,M,M/.O,=M,2Q,5Q-6?;E;a-.W.8e-h,Y,6EN2c.`,],F[,3/-GR,M->=.EDCR-U0Z-a.T-Y,+79-/9Hi,3GEK,],K,?S,2M,0J0+-9<BV,M,9;4a,A;1;7,6;GM,.S,W-G-;45;99.,O,],C[,W-6+,5.2.?2,;K,0Q,49=;8E1C\\,i,:M,;?E:@C2061+40=H?H/:4.:X,BIX,`,<8W,8<818Eh,76.+6DQ,6/7>>/25172A`,E2AL,A+4C<68N,?8C7A:=57d._./3;04E>/8:T,370^-CT,Ad,1b,O,T.K.H9C:T,5-54.23229.V.N,Z-?j,O,f,7T-IN-],L.AHM,L-IL,U,6EE9:9;?-CFK,2S,T-[-^,Q,90-3F3@I9,X,I:.5;>263.?;=/.4=67<,6EL,94A19P,1L-O-d,S.-M,P,5296/82\\,E5:0J?R-_,T,;F=23>9.5R,C<I`,700=94=f,Q,d,-L,=:3;a,b,0>J:BW,V.[-+Y,>U,T,C2A24>.:;P,;09H?,1Y,-;68;9K,b,e,Z,EBO-P,[,-=FK,Dg,R,G>-0=T,1F=N-7+M,X-Y-/K,P,C0?/=C@:M,],/b,12@H717\\,Y,4c,JQ,=Q-Ha-Cc,9c..U,],.`,3-?14/9:9=1<+:W,<?.E[,8W-,3:HL,7/2/M,G4<3@8..368E-=9.E59:315:55/,;<=:.,50-,1A5D.1A@<D3.97491</,93301<D:+<7BG79+;6BD+.526F-@1M,3P,,354-+704F,T,=-7=;Y,3T,+>:693?2+/7A57/M,@HE;;.3.6\\,D:H:C?519@49M,>04AN,9.5?7.4i,<<7H1.791F+:6,:>4\\,I?EE1H,@91;],_,81<J-_,283@6B>6>/8A?5BU,13Z,84>6+07CE=/R,7>C>3+5T,3-58?M,0D=A-L,,>95I@>F5HI:O,28Ef,^,5-54;918,27.>\\,=.4G.92..E6L,6f,Ah,O,^-C?5+=50/:/79-F5h,<j,73123:4\\-3X-.,3X,79?N,<T,197b,/5181-5?/P-8R,-;=P,43,268,?2B6K,/5.80+::4`,+216>23.48--082D+@>j,+e,M,D2D3GK,1Ic,=c-4j,=Y,A<+@8T,-h,@f,X,J-C4+2N,47...N,.F<08],61022`,F-4Z,2\\,HT,6-488\\.N,42=2622366Z,62629d-H<+/59+@1L,J>.:7.:F/+48./=C/Y-Y,I3?,027213G.:79?e-O,90-;A=I9C,87/CG3>/,5O,A5C@:L-:>9/5A,@3B2-L,4,X,K,:0H;j,D\\,+G3.;31>-3GN,W,IE6+N,D50,6`-6Z,K,D1-1>-M,CK,2.6C7=6?5J1?/L.-;7H//1066+>;-7:,.5A-<3I/09M,CG-01;360,=G34131I-?220I+U,;A;],.O,7558GJ7O,5/7:5R,2h,FJ=0.;.00N,5Z-2V-3>3/9L,9],3Z-5V,9W.K,],,65a-?a,,<+3,:>A2[..I;G005X,-Z,M,9-A438?0c-.49J-L,0F39=0/^./P,K,T0],E/5Ge./],9C99CO-Q,30>0O-5c,=5,289./9G-X,1E5].1g-M,0.i,8N,670_,;i,<i,3e,046W,042U0/O.<e..W-6e-5_.HY/4_-DS0DT,;A1@197E+35W,+/9M,6>:M-7?9G+4-//c-5I9i,/50^-FP-2h-V,9041S,,7/8/-5_,735Y,+18a,K,Y-;:4?.O,AQ,5H555],<Q,N,e,@O,/69O,A8-G33,-@=0@:3._,+?57=]-+S.Fe0HU-.63_,,_,6U,@22T,+V,B?0S02g/?G<Q,,7:95S,@+4J+[-V,HA,9Q,0^,g,91.3c-5-3U,=X,.26L-+04P,,D5C=W/?I.?FY,654M-/U-Be2/>511M-FG1B;T,,HGc,+431-K,.C8M,/<<[,9DZ,98G-.2C,+4L-/U,F:?S,+5?DK,7=Y,-_-O,8+,;4388L,-K,?4-+5S,126?585R,.@760Z-=F=,7?9A-2/3/H+83-?I=K,.55H/W,AS,/5XL0[T.^-?73Y,-C<7R^/]R/`,-<9C/g,2-63bf/ii.A:D0P,?7jN0ih.2>d,FT,.8=M,I9Lj/eg.;8BL,4.F9+=9;7N\\1Ue/T,-`,M,],.[,>/07hi0]f/c.+I2X,8T/-<59\\P1ij/+64.N-523E5W,,7`^0]e/T-/69A1U,.I4=Lf0Ma//606h,,N/ES,EQ-7i,6E>5^f1Uh/A036f2,e/E3^W2Qb/P--],=S-77\\]1e\\/T.Q,?7S-1e,8,:g-jR1g^/a,8K.5M,032R,4A2J0T,>_,/M,<,2Q,//:@2906656h,8P,-274.=@H2J/f-],R-5j,G59A1g,@],/17=.27<1Y,-N,3J.T,9O,1G4H?K--1/>-a,dT0[M/E9E:M/N,CF66M-/=40,E0\\,@`-;09`,9^-`,\\,6BO,d-0;?W,92G?i,;?;/?25442=Vb/_S/S,22X,P,6d,,>-89+AIC?Lj/U^/[-+O-4S-R,d12F3:AP,30?I1Y-VN1ic/.298.<<0I./<>1809:D-/4X/,:7?/N,1M.A`16<1U,=W-.>,83/1F1?5N,-A5e.J7-F5Q,-b,1G/f,5a,5W-445?/O-fY1_i/M,0;2.25053W,1W,402S-0E4:212[,>44^,.R,3H=L./23\\.0J;g-+1/N,-U,3^,-?3<1Z,6.-97`,197Q/bb0SM0Y-L,e-03..6A0U,,F3,33-a,,/6>0[,.92>>g,-A4A5S,@f.>T,<>/,5538,8>=4\\,/5688X-EM,Dh,56,A2P-+f-=i,/d-/@5I-j,7a0Ej-/\\/4R,3/3[-9f-.R,5>=S/.E3T-.j,7a,/P,7-37-K/4N.=95M/3f,3+1U-+W/\\g0ed/O-4>>M,7W./],6b,,S/422j.-S/F/,F6[,01-,37-I4U,+=3_-821S/?].-K0D56b,8i,2f,+7226T.2j,14;F17464d,0R,1..>/B0R0+2/996/>4@/+2B.j,/D111:4B+H38=3/>3,5A;27d,K,V/0Z,;C1Z-5K,/@5e,1CXK1Mh/_-4F4E4N/:T,=Y,/R-5:5;1<7i,-=hg1Qg/a,,Z-8Y,0,8Z.6X-72=i,7K-NR2ce/1.b,6M,6F,?6N-68:\\,39C0-d,>52B8P,54692B4J,FCB8V-,8/-5>,I;c,1i/a,[/-3->1M,1i.\\c1Oc/O,.>6_,1?8936371],,?.3:DJ80N-4^-+B3V2T,h,-b,9M.?W-/S,7V0427C5N,-26@-520.P,2B5>4b.?A7W--e,7j.,U/;T.//3C1g-+N-1a,9_,.C8S-,_,:60K,,K,:i..71,1f,;G5b,?i-EC.44K,B<2O,Te0U_/g,6S--[,2X-R,3.V,FP/+G0;8R,FL--.I@C,_,g,,F955K,fM1UV/S->O,FI0^-@b,/f-E@.>5O-=,;K,0<797E+=0g/LP2Q\\/i,/39C3].<R,B9,i-AFAU,,[-DO,`,C0K,=B;N,K-?/03O.4O-DM,^,K,D2Je,FM,2+5c-B34I+7>24F764N,5B2,4^,1C6.:i,=7..6;..4N-8V/1/7R-/6/.7:-\\,FL/>N28L,?2E^0;P,C0;Q0;i0+R/C`2.\\,AO,7K0AR00</I7Z-1/;Y,;:711_.M,g.?E.5D],ZZ2S_/M,/16Q,;M-,Q/X,N2^,L,BV,0FX,R-.P-@H/V,M,`.=9=S,A-;E1:7K-U,B3JGW17g.>3Lh0[b/B7E/981bi/gR.</C13^h/U[.0,1;5/Efh/][.:D0/1=>@:.9?H8K,E-9.@;E?61Xj/K^.2,131hj/Y[.0/I71NK0]b.0,;13\\L1g\\/>/-3I.1`M1M`/D,A31\\O1c^/R--[.51V_0eU/04831j_0YU/<37-3b`/aS/L,;G/561Lh/Yd.2+E13hh/WS/8/-1?.3Vd/ei.V,7;1I63^L/Oh.E.:2>11Vh.OQ/6+I33XS/[c.4/9;A23`W/Oh.F-F=],43`L/ce.P,=U,+3.1dR/MV/>1I+7fi/]V//.60J+12^,71Lg/YV/+2^,23RQ0]O/7,2.655Xi/aT/61[,EG,R,D3jd/UU/>-,9W,,1LM/cf.72D51dX0SW/E0^,/7XR0]N/K,0d,1,3>7W,29PX0[R/>1/521=9=2+>5VT0ON/D7.;E456=XW1Kc/9.^-6=5Z,+8-71P,/W.91XU1Qd/D+a-33L[1Qd/K-4^-0:;1jX1Ug/<+K,/5VV1Wf/V,-05a,-S,47X^0Kd/F-D9S,1;0225PK1Kb/Z,261U,7E01^i0K`/L,1A-5`N2[f/Z,-F7W,1Y,81N]2[b/6+C73NN2[d/\\--g,3C05R[1Ma/Z,3M,=K,.76[0hY.MR.24F,-47++4d,L-0BS,K,-6U,-R,@;-88Y,/-2332Da,G/6I1A2/4P,B?-20;.D:Q-908Z,B;,:872EAE3<B+:9/5938Db,L,.+M,D>6-AO,4?63>H-5B6HHH,25E3Y,K,P,+66N,-;1-9f,:N.5P,2>-0?K-Q,^,-?7.07.?K,E00/358-,375;,47K,_,;32/;5-5AAU,91LZ.YP.0-5-3PW.[N.30>.+31\\[.ah-0,+=1XW.gi-0,7;3XS1_T/B,,9=+1jR1KU/:/1/1^S1KX/B5E.;ji0OV/3.248+,9480/371TU1eU/65A03`V1QT/H1I3303L\\1eS/L,5I+505db1eQ/,083-73+1Pc1KQ/=+241jd.M[.6-111Zf.O^.34B51TU/Ma.6.-73WW,cc.9.,4>31gU,Md.2.031dK/cc.@+033K\\/b94314+71a\\,KM/<-G+3if,]V/8+139.1i4Qe.4++11Q;ai.</;/1i;Uj.6-M,11KDeN/.-A/3eCMO/0+555+3]R,YW/?2>,693gY,_X/P,<J,@53]T,QW/B-;15+1Q^,UY/O,2`,+1SZ,OX/@<B15M[,OX/8,45?+3,3cF[S/;+d,:151iDcR/4.?;?KN,QV/O,628F+D6</5/-;C+419[Q,OW/A,^,FX,+S,7C;/9C[JOT/M,?=4P,>X.8U-G5;2--3U,;>:3>7YIgT/7464`,1G/991YAcL/H+=11Q5_c.02,;1Ni/gb/R,.a,91TZ/_e/`,/O--7bd-QO0b.;P,;g,1K.85.3TP,aN0B,P,=?-7RN,_j/L-0H3O,5Q--/05jP,if/2,6EC1/>5PP,Mc/0+DE-;A,5jN,ea/36I6j--/;3hN,Uf/:+M,7,2_Fff,OR0U3>X74,2e87U,<g.0K-6P.<h74<0A2W.3W0.c,>],1O,;Q.-92,:@:N.J20/.K2a,U/8a-Cc.-_0@V.B^-092<2Z/6_,2N,6f0+X,:18Y,..BE4R/L,50Z,`,A,K,9c-692d--I:e,4c,-52.8:4d.5R-8X,1:0Y,2C<S,-K-602I:1:-642h,3T-<N,1M,4W,19::45,IAE+Y,F+6`.8`,39981+6B05.449.[.42@2,X.6b,3f,AL,4`,;[,>\\-<X-7[,6L-29.Y1AQ/J,J8.+8\\.CN,M,L/>a.73DL,0U,+Q0T,L,:-2/217O,-9f,`,..E:FR,+T,9P,O,^-AX-/+0[-.78N->V./G466d,8O0,^,6>6;,A7K.5_1:b,8-0^,,34L,++4d,610b-HX2JL,/12@.`-C366,98f,@j,f,L,<N,6V,7;>Z,<4528D1V,<:3Y,Q,b,/E2B@D1?<h.4S,8V,<`,,34?-IFP,:^,1i,6/D86<,,8<8^,5O,:<8L-,],44D7>H2=,Dd,>:d,/Y,61@62T,1?6:,J37AD:Z,5+7E197R,8T,725=Gj,D^-,,/G5P,+.7J12;8/1167M,9\\,0,51/Z,;+;M,?P,8P-a,0A_-9:+/1P-863K,AM,3A+A:2=D/FE;BJ6152,V,L,474[,<7e,CM,/h->R,31C>1W/_,^.V,P,,+;9;C5U,/^-363/=_-Ac.8L,5=10-\\,.P,1d-<Q,U,O.4G?L-4V-1A?G1i,6K,/?7F,5C],-Z,/;GI34571f.-Z.AL,=C3a-.]->a,,R,7/;L,5[,+@3R./23a-CT.0=96,HK,51<.IDN,:/6X,0d,7.3AGI9Z,4,3A->3U,173+7>3P,+,3E745>0@7;7BCj,+K,1+9I1^/_,?5<7T0IP/7P/8P,3R-.E82+j-3T-?a-;Z.577f,6L,;O,3S.+a,7[.0.351L,7b,4f,/X,2X-;G3T-,L.C9121;1_,5U09,1U,1O05M,;K,O,Q,1T0,@9O,;S/I],/U,669;3O.0A=0A[,5U-,U0JT0Q,Y4Ce,61JM,91541/7S/Dc-+V-A<9i,+U-.U3R,7/0;C=.1Z-=W3+P57i1?W.4i,;W/@95^,9U/5gZ,L].bi.7:<+,5>,\\,:Z,F700.36V,76:>5P-L,R,,36B+84E8:,>:?<Q-9A.F41.24D7><B9N,,..9>00R,IJ,10D<?8f,/6810:090V,.1<683242],+P,8G.:61,O-4.791K-/`,6G628c,F7@G>,48/44c,2J8-6U,-ABj,D[,190,4X-8M.,+BN,,+2[,05>C/2@F/L,2d,7C@M,,?6F:H-40_,0^,4S-,T,6b,/E@<4N-;+8Z,0Q,,32N-2M-22,j0N,f0@d,@P..h15j.0M-P,c,6M02D>\\,6b-.V5Ej,0[2JE0+2F6d/.^/EV-GO,FL,.K,>Q.>[,DC+-7A-g207:L,<P10i-4]./W,<U,JM/,a/=e,@W-+G4Q0@Y107.L0,f,.K.4j.0=,.670_,0c37X/@a,FW,,-0D:5.e..Y2K-_.=S6=K-0S-/98J>[,,S/9Y/i,U0GO.6[-5U,;K39?3i-3i6953L8;<1-725V0.L0=X,5+5[,Q,g,?K,=g-=O,+S1],U4Q,i6AF7_-c,[.,S-I.1P..=5P,119a,A]-,?3>=Q-.Y.CM,K,,5T-36;E1S-<],G>1/1O-:O,Jg,53?<=31_.3A2J>,4K2+S,2g,7M,HO-Gc-=K6K,=5a,2S,=_.JY,0[-O,>5G+[,<K/-O,5A:e-2?;O,/7.4DC8U./U,Q,U,808W,2G1E?9+A2+6C6[.2K2Y,S0?CCFO,17_,9Y,,BD],+[,P,[-/M,6U,1Q-F,5c,O,5IA5W/IO,;g1I09;3],086C4Y,-5>=9,;Q,?J+:7],1[,:O,+,C<915M.E].7S.2e.T,B0T,1?8T,@A.Q,7c,/S-8K,<Y-3Y/<K-5S4B[-3-<CFF<1HX,4,0?608d,-d,FU,4Q-392.<>>`,BP,P,L,f,D6_,6U,9+AG;U-3Y.[,K,_,i,E/?K,;S,1S,2O--K,AW.GW,G/9I9]3Q,W-IY-,[/CY.,c/?M/6[,7W,2O.3S,0M,3Q,6M,+K.?K,C_-1]8L-U-C,9?;W/;S,2S,Fi,6?8@:\\-6043.W0CK/0U.7h-@9.c/=W,9].=a,0O-?],29:U,>e,._,1K,O,a,;a03[,696g,AY->],1g,8W2:Y,6M-378G/=2T,X,U-;a,+a,@+>=0c-0i/33,/B5.=3M.4S,3/C3-S.X,g.<I3a.@A61:_,@EJ[,81/:M,U,3U,>O-3U1>S,Bi.F=9EHR,.66.<=-,6\\.7e-@>@J2T,3X-0X,9E<c,6`.694Z,28K,>,.49B60S,L,T.+@7^,F6Fj-0]-2/4O,8B>=.1:20/6>8U,.K,@7>Y,<L,:U,0],=;<e-8+4f/1j.>h,C44G@N-,D27:V,4C0H0W,8\\.<84O/+04?2P,.I2+<:4a/L,c,>L0830Y.,[.7c/HI:K-+f,8I0e0.c,8K:N,Q,2+T6jZA++U6];6Y3>MA@j,=i,-2-j;G2-K./f,5W,5f,7b0-`-AP5U,W-2[-/e1B]0+W-:_-3g,6[0+K/7E3T,1Y/5i/M,X.K,[,;N1CK,5K<?R-3.3`-;A7e.123?-.3b0?L-9,3d/1P.=@3W/Cj0/j,;85==+A9/c,4e,5e-,e,0G6[.,K/BO.AP,30//5Y-6S,/c,:I-87=1F3A129L-;b03a-=c0>f,?C9]--U-=Y-/i-:@9O/CM.1i,0G?a,5Q.4Y./]/2[09K6.a.1a-=S12Q,Q,S-6:<E0N,68>g/71-671/2971_-6+@T-D30O/-U04Y.9].-e-,W,<]/173d.?I9:7j,,HIT-;/3E-W.2_.3L.=h//HI;1[,,1024W3,_.<U-1K-0e-5g.4I/5=g,197A+Q,0B@50K--S,6i,7a,>]0@c,1530?//a,4<?75e,4[,Dg.-10B:/,].9]-.O-;U2=S.?a,[,T,O,8a,X,U,.C:9a--E;D=;11A;7B9II`,--EI73>E,+Q,Y,/190355G+03],-49a,9:;?;W,0.7Q,1-7;0S,5[,M,K2a,5cP6_X/87-1_-G+L,cL0iN,aa.U,,T.T,Z,,Y,2<.388D1>6:/6L,`,60P-+-0L,63>42^-+1AJM,A,477+-7H=L,],2-,;<5+96-0S,9/L,367.C,44.-::<@,<514j-^,V,2H+23404/13N-C-CI2=3<.85/9I;X-D/E95?.G5J/S,I9-,87;=1`,4j,X,/II-D149M,;L,.2E].3;8+5O,3:1134:V,184N-,>=A3F?11M-2W,1R.5/3O,9i,1N,.99Y-.3-41O,-`-+79S,5M,+M,:H?I7:571O,+-2M,5A8Y,/,5U,761=14/D45.2.b,<J9K-W,O-E@.99U,9A0E;J4<15=EAA/:3[-9d,0.959[,3>3G9_-/h,1M,=S,817F//5L,.-3?5K,,@1Y,7?@.35169a-3N-1e,=?=C/+555Q,487O-?,B?CA3->:<E7;+8519M,,=3M,449H5a-5U,D-=U,;C743K,7M-6J:<@-2i-_,9.46-:E1??9+<31/_,-;.,0H6C,0DU,S,e,8?-54[,6X,8h--_,618E,5574S-,G3+5K-:02^,-=4Q-,4<40M,;U/2c.JY,@S-<;++1O,>Q,25F9.4DP-Jf-:T1AV,9@.,1\\-7>71/L-/[.X,<0[,2O,<14BBED3:.652S,.Y,BO-6M,31509\\,1P,C.5;/17c0R,?9C+R,O,+;U.M,[,EK-2G422O,2+;EE.=T,?G[,+;b,GO08],J+2T-0R,@U,8?<S,0U-59S,i,109E,a0U,E6?3B3i-EW,+V,05.8876V,4S.0/7I7S,1Q-0O-?c,3?::2,6S,093,;Q,+G=\\,Q,[,;]1>Y,<Q/BY,B],4S,Q,P,-D=29B3N,142073;?1033M,P,/5;8-=7c-ES-]-Y/.W-8:V,V,L,Y,>36,J863J,^,M-JH<.DH6Z,P,H,5<^,4@/?5V.-76],6Q/4;119c-G=EY,C,=@A7AM,3a-1],J.V,Q,8U--`-5.;37A/@U,T.AV-4L-139>E[,],\\,S,H9O,Ea-?/E<;Q,,965>H>,4;488G4c.2Y,8W,+1/P,-<;\\.=DAa,3W,6S,/47R,+O-?i,,_-<e,Bg-+3.:8T,6.:1668/6CIE-->@BE2,7G/;7P,O,EG,5@7L,/N,?\\-;4979D=5A_7?3.Z-B-2c,8\\,=U.Gj,GN,/E3_,.f-=E5W,0Q,=L,//1U,,M0Ii2C^-+E3a/-I,D6g,100U/AS-8@81+?3,7j,A]0,1/Z,/5567Y.Q,c-9O/@b.<[14L-F_--I9g0,i,:40W,+7:4.S,7=@=+<@P-=K,<[,2\\,FP1V,,4R.Hd,.P,<J,L-L,O,/[,=]-/S1M,X-1Q,9_-+@.74[,0S,-51037.C::6A2,<@876A,F7?;-5?3B5O,1]-1Q10K,2H+,8_-<]009-83S,.I9>;17S-3O->U,3-4=.I9Y,0a-@J8G,94`,6c,03228N.?W-T,?5;4R,0=.S,H],89/=8M,5IA7EG=M-JK-.e-;a.J01I1D/?9O,-G6[,/<7-7B/a,;j,,,7G5K.1F;5/g5H+0`-/Z,4?.c/1X,@2+97H10412V,+.67.c,3W-K,[/4M,:P-6Y.:N,:c,5S,0K,:@.[,2e1;]04Y-F16<F30O-63J?6JB;-IA,IS,;M-1S28M-9?45<K-6?>e,-I?DIF-A9+;]0<53i/,g0L,U-D+d2h-H\\,3b,CL,,W,.7240j,7j-<K.9=662Y-7/@;2A075IL,-6:07+14-336G4/24.?8FH`.=/7>+.270T0Z,b,0J><//4J4+0^.R,:HB1@CD5j.6f,N,439M,Z-D2:F9D4+1B-B:0HR-b,6BG@;9O,4HL,/FG21H<68-85E?B,40-4F4BP,CZ,H8`,+X,@8D7T,F3`,@<3340JDN,`-`,8E4S-:CN,_/5c,;S,c,Q,372?Q,-99S,,g,M,S,Q,e.M-??U.G43G?63E_,C7S,073j,9N-4>T,9842:5F.R.d,P,27EP,.M,g,Z,6B9P/:D8.6d,P,Z,>V,L,2>_,07.+6V,-H4R,5N,<J1j,469S-3d,Ab,.7/j,9P,452D-.49+:2H5Z,2h,7H>J;V.+\\-4^.f,@J\\.`,h,`,f/V-+8Q,2i,-0^,G+1905K,1>6K,4P,DW,/Q,C-4><7+99-O,S,2I/e,T,W,>-086@1E:2DC:2<F<D^,1X,460f,:L,Z,N,\\,^,:L,T,X,^.f-DL,h-d,`,:`,7+GB8/78,R,R,F-3228H2JH,b,X-X,f,@4N,g,L,O-R.+j,5++2@Z,X,0.8D5>.+:>1/6442//9@>4/86<C=+/36+2AAE21;98=,M,@1A9C6138;2Q,:1:2@;F<@995L,-CGK,3D3;I,;P,942<C:4F-^,<b,L,<.,2J4.7Q,7.375L,++5;1+9=1GO,DI22L,/X,V,N-HFN,T,2<5:08F1:A:g,45@4@A8I-K,M,K,5c,BG/Q,28@1260D3b,@:+166,0<8.052,0.72`,V,<HS-N,Q,Z-,BK,8/8GD-06+T-CJ4W,-/4c,J9DH2P,FB-:2?/36S,7G@E0P,BC312.B63<2;44,30665B@.216<8,10:>+6>>6F8,.9022/=FD<@/96=/+P,F-18>+.<<0-8N,+:498FD4+0:03626/FX,`,022>1@66308<++:B311BC+;0,669>+BD4.52>B287.8B1@<N,.H<43:D90.6724:D+-5>I=O,D9+4F0+5>-6=2+-<6/.2F.D8.862H//:8HN,@@h,;HS,N,,80-i-f-7-],h,K,L.,N,5V,0520-V,:R,Z.f,:;.:832.5,+4<-?66:HAGN,60L,G?D+6T,>BH@,35.a,/971.5B1DCB3<0.1796=6:6+,O,L,Y,.0^,Q,^,,/],B3N,8,V-`,`.1N-Q,-5V,=>;N-<O,06=DQ,>I+W.R.=P,,X.M,V,?\\,008;-4L,227N/a--CP,Y,//4A<Q.8IFG0I:-R,c,21640-.O,Ge-240U,EM-:-.e-B_,.:8g,3+870M-253M,@,6O,@?/B4>>8:=3@N,<BF,C4<:+,C:</Q,<D8.CM.@W-65,C0BFI?277BA13H52829/?86/549,<DK,:E6U-DM,:8<.<G.O,,6</?64L,7BDL,4-5=:2.11A6J:60K,-B46:5,9243<81040M,.H4,43,22+/K,:;9:8>`,>8:1N,8BB>2/,4T,8.7:2.4;-T,JV,`,X.V-2L,J8H+>P,>5B68T,;N.4902=82V,BV,4V,52+b,L,.BV,18C4F1N,6862L,L,<H9JQ,:M,.K,9D2ER,g-\\,W-N,g.FO,0Q,4/@[,HW/3C,326,3+97,812I;a,0G6;312+K,=P,.5=4+-7;/R,/16:<9<:Bh,DL,1L.g-1594e,=?M,`,@`,?DK,C=L,:0;,0:5>,:?4O,H3+A:A>.A.V.222P,9J..2`,-Z-4Z,74502f,5F.85L-1F3>M->?P,-h-T,D7L,-L-Q,8?b,;>;Dg,61,;JK,0=J4N,A918-4HB0J/7F6/:8A.[,R.G85>[,L,4-9B.82-/4Y,V-.S,;O,;7=:,B1H4D4.3.06=+;@=,M,7U-0A1;3AM,W-i,9G;30V,/R,=N,O,L,O.DU,b,C4+6F^,HBFX,:-.5<@4N,1T,j,<FZ,d,4D^,j,,h-L,@>,Jd,Fh.P,V,N,T,+P,DR,6R-2R,L,P-6F/<Q,/E6?4g,<=51,S-JK-R,O,d,[.L-S,FQ,<e,/Y,P,S-N,IB1@M,152?h.[0N,-AK.8<@Z-6<h,_,V,e-0,0>9>/Be,L-+>=D3L,Y-V/Q,L,:,,27`,W-d,/F?J02-`,=^-Q-Z,AR,Q,d.=D1AAHi,BIT,Q,B5B3+;@?.;F+@^,L,S,/S-P-U,,c,E[,0a,GU.1O-;U,GI24J/V,285376F,2d,h,h-\\,\\.P-V.d.L/T-T,V-h,Z.^.P,d,B.6HL,84R,R,X-<6Dd-/<U,V,:J5H2FAZ,/^,U,@;>20106J7\\-4@3,-R-30.>5/-><V,P,Z,6./4Z,L,P.P,N,FL,\\,4/+4D2d,^,<312,T,;@?`,-Z,/.1A/6-T,6`,5+0@FJT.P,N,D6@;<370Z,JT.L-b,b-f.P/Z.Z-T,^,,:<N,/668,d,7R-+\\,BZ-0J>X,5-3:5:,0=:+,:251IP,e,=/7;0[,b,_-P,g-L-M-BQ,8c,472]-@a,,[.L-M.h,i.V,g,,U/=AM,O/EU,G;=E5O-`,K/AC-?N,e-L,a,],;R,267.K,D[,N/Q/A0F7>I5+61:K,=>7/8//7<+@Y,90AA/W,36?295H18=7130,K,8/G_,3U-:G112+077-.98+,2F50I:1-02,+9>7-BR,,23:08518804?1@:,,3,2>,-384N,O,2K,736.63=1@-:CF?j,1=5B6L/:B@V,.Z/j,Z-C9+4948\\,7H.O,,Z-+0.?,`,2R.T,X,;b,IT-K-J;f,],\\,=-CB/2A>=7+77<.,=5-834E:3+E2.8=D14M,006=24.A42+36/,=C1@-05E7`,6-5D3/76,@;A54160-_,A4i,7j,2@O,534,BU,B1C7Q,_,1a,Cg,+K-2I<C732,9[,8G6,:I8:5O-Q,W,O,W-62/7K-c,3W,?[,e,Q,S,U-c-Ec-O-M,Y,+A8=/Y,IU,1I[,W,Q.Y,O,_,EK-U,3-<S,DY-+G73<g,,K-O,I9C,C?g,Ca-/C7_,3i,+M,:Y-GG6?/,39,I8e,5c,A5,+6-3?,1F3.M,A76R,R,1BE:3BFN,R,H;JE,+6;39BQ-DK-/e.JM,h,S/JQ-T,U,3EE5C8S,7EK,CK-AO,,e,<+<72Q.:AFW,1c,4]/R,U-E79M,1B4G/13G2A/;68326?657A8_-3O,EW-U0??.a,459G4?CA+521T,@V,;L-R,d,4D5@A\\,=P,/8P,Z,2H5:ET,1640,/3N,../M,1;7j,./59-HK,5/+;f,?5C;>I1:-4;;561-5459=\\,0/M,O,EM,/G23-215-3+,2M-+85O-9X,7-=Q/2O-S,O-?c-.;15,,276[,,ADC1=6_-:O-5_,2U-I==/;@],L.Y,T-_,L,3@=@+<=P,7?3815/A4G1,7?G5.15?+P,?29Y,-.5a,90;T.8Z,@h,0^,L,=7.5B:7JGBW,3E,4@f,-B<R,0N,@H77A.7N-?U-M,.5R-+R,755F3_,075L,-<O,5<,<@+-344R,.N,V,P,41B4JJ0-94+.D8<0\\,02@-68.FB<ID9Jc,@08\\,1V,2:<N-R,/;M,?V,+:9Z,5>4>1B8@-3@A034R,7;8,4J=7>X,I-7>0,HY,`,40+5:/,472J4W,8],L,+FL,AH4IF@0F7GP-FA<>@O,6<>A1=N,M,==;+55Q-B+1;3Z,;f,22744DM,A-+3@,H?HY,F;.C9S-B5L,K,R.O,W,4^,O,d,3^,U,./A-J?2K,<9:-FJ@S,;545D+f,@.6?<<:5JU-T,Gb,M,FS,>K-,:DO/`,K,F2D<36AH/85:,DX,Q,B/BN,60DHHD19Q,?3-7L,O-Z,;+947F.33F1>GR,+h-M-H1+5T,G>i,d-K,\\,N,Z,6V,JF2X,5@9@.T,9^,D8@=N,4218T-T,N-8>:70>0d,P-1HE>X,F<L,14P,.@6HP,Z/.>8H.8>:0D5@G5=6.HGh,<Z,3D07E.K-9+41D0,991;A@@@/1M,M,],5S,.g,2/1705772++A8,19>5/9a,917O,5S,6Y-1_-:g,3O,451c,2K,9;K-736,5c,M,L,8ID;5-2O,R,7>C/527E+Z,1/5@-+3L.7B9A383?-H/+5K.?M,>;3G.11M,,65,C:K,Q,+3>i,0O,5<//7Y-E75+K,77U.I],,\\,5a,.<37-:713GC?S,=-I?]-5C4215=E-C+7:55563IQ,,O,<^,C.?:-?;<;.S,J7-K-K,09;?./?2-@>J-AC_,/M,EU,5661>::+BU,666F,2@<,30F:/86:9,/6=248a,4=//08<O,.U-M,I.E:=+9@U,6,7R,/2;O,6_.AC=W,5a,3U,4>/EBO,+G;3=Y,7GM,0<FBQ,,/M,6A,_,W,g,a,5Y,R,C2Y,=.M,9O,D.@1<=73:3/=c,=O-//1e/855+9=075E+95i,2/1H9T,+D7453,-34/h.<-966D-/2<.\\/<F659<7F63AT-9.C3Q,1-@E1=:ACE7+27],1.3=9O-Ci,],Y,/./5/251?T,7.7L.0V,34<V,6-46/56F>E@J<<>T/V,<67+,0>2<1-83.T,2;::@16<-.43b,E4?/Q,@,0;.9<U0WP.gh-^,@L,.0:N,6-68-b,@41/46>:D0/:8,8Q,@5L,7?6`,;@Q-N-U,^,Y,>78^,0:P,/:8>6/0V,9Z,M-:_,P,_,6M/?3+80=,4S-/K-4=B3601AA,21-;J1-88=0A9S,98I+;4K,-.5C--7R,I@Q,\\,44:-L,BW,3c,V,3<=@--=HY,P,959S-0L,CEG].+D9AS,.=17:?F-@4f,=";function jr(){let t=new Uint8ClampedArray(2097152),a=41077,l=()=>(a=Math.imul(a,1664525)+1013904223>>>0)/4294967296;function s(m,u,w,k=new Float32Array(524288)){let A=Float32Array.from({length:m*(u+1)},l),M=g=>g*g*g*(g*(g*6-15)+10),x=new Int32Array(1024),y=new Int32Array(1024),S=new Float32Array(1024);for(let g=0;g<1024;g++){let _=g*m/1024,L=Math.floor(_);x[g]=L,y[g]=(L+1)%m,S[g]=M(_-L)}for(let g=0,_=0;g<512;g++){let L=g*u/512,C=Math.floor(L),z=M(L-C),R=C*m,E=Math.min(u,C+1)*m;for(let q=0;q<1024;q++,_++){let K=x[q],Q=y[q],Y=S[q];k[_]+=w*((A[R+K]*(1-Y)+A[R+Q]*Y)*(1-z)+(A[E+K]*(1-Y)+A[E+Q]*Y)*z-.5)}}return k}let i=s(3,2,.42);s(6,4,.3,i),s(13,8,.105,i),s(31,17,.03,i);for(let m=0,u=0;m<512;m++)for(let w=0;w<1024;w++,u++)i[u]+=m/512-.5;let n=s(9,3,1),d=s(26,5,1),p=s(420,6,.65,s(170,5,.6)),h=s(7,3,1,s(17,4,.5)),b=4.5,c=2.15;for(let m=0,u=0;m<512;m++)for(let w=0;w<1024;w++,u++){let k=m*1024,A=(i[k+(w+1)%1024]-i[k+(w+1024-1)%1024])/(2*b),M=(i[Math.min(511,m+1)*1024+w]-i[Math.max(0,m-1)*1024+w])/(2*c),x=Math.sqrt(A*A+M*M)+22e-5,y=i[u]/x,S=0;if(y>-60&&y<90)for(let L=0;L<5;L++){let C=(L-1.6)*13+16*n[u]*Math.sin(L*2.1+1)+9*d[u]*Math.cos(L*3.7),z=L===1?5.2:3.6+L*.5,R=(y-C)/z;if(R>3||R<-3)continue;let E=(L===1?1:.62)*Math.max(0,Math.min(1,.55+1.5*(L===1?h[u]*.4+.3:d[u]*Math.cos(L*5.1)+n[u]*Math.sin(L*2.9))));S=Math.max(S,E*Math.exp(-R*R))}let g=(y+150+40*n[u])/9;g>-3&&g<3&&(S=Math.max(S,.34*Math.exp(-g*g)*Math.max(0,.6+h[u]))),t[u*4]=255*S,t[u*4+1]=255*Math.max(0,Math.min(1,.5+1.35*p[u]));let _=Math.exp(-Math.abs(y)/110);t[u*4+2]=255*(.8*_*_*_+.2*_),t[u*4+3]=255*Math.max(0,Math.min(1,.55+1.1*h[u]))}let f=new Ve(new Uint8Array(t.buffer),1024,512);return f.wrapS=Ze,f.minFilter=Se,f.magFilter=$,f.anisotropy=16,f.generateMipmaps=!0,f.needsUpdate=!0,f}var Qr=`
uniform sampler2D curtain;
uniform vec2 aurora;
vec3 poleM,sideM,acrossM;
void magneticFrame(){
float dl=-1.26885-region.x,cp=cos(1.40848),sp=sin(1.40848),cr=cos(region.y),sr=sin(region.y);
poleM=trueE*(cp*sin(dl))+trueN*(cr*sp-sr*cp*cos(dl))+up*(sr*sp+cr*cp*cos(dl));
sideM=normalize(cross(poleM,up));
acrossM=cross(sideM,poleM);
}
float ovalAngle(){return radians(21.5+14.5*aurora.x*sqrt(aurora.x));}
vec2 ovalPlace(vec3 n){
return vec2(atan(dot(n,sideM),dot(n,acrossM))*.63662,(acos(clamp(dot(n,poleM),-1.,1.))-ovalAngle())*5.88);
}
float darkness(vec3 n){return 1.-smoothstep(-.17,-.035,dot(n,sun));}
vec2 flow(vec2 q){
float t=aurora.y;
return vec2(q.x+t*.0008,q.y+.5
+.050*sin(q.x*3.14159+t*.031)+.030*sin(q.x*9.42478-t*.083)
+.0085*sin(q.x*28.27433+t*.27));
}
vec3 curtains(vec3 d,float b,float disc,float side){
vec3 total=vec3(0.);
const float inner=1.+95./6371.,outer=1.+520./6371.;
float far=disc+outer*outer;
if(far<=0.)return total;
float s0=sqrt(max(0.,disc+inner*inner)),s1=sqrt(far),t=aurora.y;
if(side>0.)s0=max(s0,-b);
if(side<0.)s1=min(s1,b);
if(s1<=s0)return total;
float amid=side<0.?1.-smoothstep(1.020,1.050,R):0.;
vec2 last=vec2(0.);
for(int i=0;i<16;i++){
float x=(float(i)+.5)/16.,bunch=mix(x*x*(.45+.55*x),x*x*(3.-2.*x),amid);
float s=s0+(s1-s0)*bunch,r=sqrt(max(1.,s*s-disc)),h=(r-1.)*6371.;
vec3 n=(R*up+(b+side*s)*d)/r;
vec2 q=ovalPlace(n);
vec2 along=q-last;
along.x-=4.*floor(along.x*.25+.5);
if(i==0)along=vec2(.003,0.);
last=q;
float dark=darkness(n);
if(dark<=0.||abs(q.y)>.86)continue;
float path=(s1-s0)*mix(.90*x+1.65*x*x,6.*x*(1.-x),amid)/16.*6371./62.;
vec2 uv=flow(q);
if(h<250.){
vec2 grain=clamp(gradP[1],-.004,.004)*vec2(.6,3.);
vec4 c=textureGrad(curtain,uv,along,grain);
float ray=textureGrad(curtain,vec2(uv.x+t*.0032,uv.y*.5+.2),along*vec2(1.,.5),grain).g;
float lively=smoothstep(.45,.85,c.a);
float comb=mix(.80,.30+1.7*ray*ray,.35+.65*lively);
float sheet=c.r*(.62+1.15*c.a)*comb+.105*c.b*(.5+.8*c.a);
float reach=mix(17.,20.+58.*ray*ray,.3+.7*lively);
float green=smoothstep(95.,107.,h)*(.75*exp(-max(0.,h-112.)/reach)+.85*exp(-abs(h-110.)/9.));
float hem=exp(-sq((h-98.)/5.))*aurora.x*aurora.x*smoothstep(.4,.9,c.r)*lively;
total+=(vec3(.20,1.,.42)*green*(.70+1.0*aurora.x)+vec3(1.,.30,.80)*.7*hem)*sheet*dark*path;
}
if(h>150.){
float broad=exp(-sq((q.y-.10)/(.20+.08*aurora.x)));
vec4 soft=textureLod(curtain,vec2(uv.x,.5),3.2);
float pillar=textureLod(curtain,vec2(uv.x*1.+t*.0006,.7),1.6).g;
float red=smoothstep(140.,225.,h)*exp(-max(0.,h-225.)/62.);
red*=broad*(.30+1.10*soft.a)*(.72+.55*pillar)*aurora.x*sqrt(aurora.x);
float sunlit=smoothstep(-.30,-.13,dot(n,sun));
total+=mix(vec3(1.,.045,.095),vec3(.42,.10,1.)*.8,sunlit)*red*.046*dark*path;
}
}
return total;
}
float auroraWash(vec3 n){
vec2 q=ovalPlace(n);
float dark=darkness(n);
if(dark<=0.||abs(q.y)>.6)return 0.;
vec4 c=textureLod(curtain,flow(q),3.5);
return dark*(1.1*c.r+.8*c.b)*(.4+.9*aurora.x);
}
`;var Yr=`
vec3 ravines(vec2 p,vec2 dir){
vec2 cell=floor(p),f=p-cell,w=f*f*f*(f*(f*6.-15.)+10.);
vec2 side=vec2(-dir.y,dir.x);
vec3 sum=vec3(0.);
for(int i=0;i<4;i++){
vec2 corner=vec2(float(i&1),float(i>>1));
vec4 dice=texelFetch(lattice,ivec2(cell+corner)&511,0);
vec2 wave=side*(5.2+2.6*dice.y);
float phase=dot(f-corner,wave)+dice.x*6.2831853;
float weight=(corner.x>.5?w.x:1.-w.x)*(corner.y>.5?w.y:1.-w.y);
sum+=weight*vec3(cos(phase),-sin(phase)*wave);
}
return sum;
}
float heightSoft(vec2 ll){
return mapped>.5?altitudeOf(textureLod(relief,projectMap(ll),.8).a):heightKm(ll);
}
float heightBeside(vec2 ll,float height){
if(mapped<.5)return heightKm(ll);
float a=textureLod(relief,projectMap(ll),.8).a;
return mix(max(altitudeOf(a),height-.2),altitudeOf(a),isLand(a));
}
struct Ground{vec2 slope;float carve,steep,wild;};
Ground carveGround(vec2 ll,float cosLat,float height,float sandy){
Ground g;
float reach=mix(.0036,.00040,mapped);
vec2 ew=vec2(reach/cosLat,0.),ns=vec2(0.,reach);
g.slope=vec2(heightBeside(ll+ew,height)-heightBeside(ll-ew,height),heightBeside(ll+ns,height)-heightBeside(ll-ns,height))/(12742.*reach);
float real=length(g.slope);
g.wild=smoothstep(.014,.075,real);
g.carve=0.;
vec2 scale=vec2(cos(projection.y*.0174533),1.)*6371.;
vec2 q=ll*scale,across=gradLL[0]*scale,down=gradLL[1]*scale;
if(g.wild>.001){
float rough=g.wild*(.45+.75*smoothstep(.2,2.2,height));
float size=9.4;
for(int i=0;i<4;i++){
float s=length(g.slope);
vec2 dir=g.slope/max(s,1e-4),side=vec2(-dir.y,dir.x);
float pixel=abs(dot(across,side))+abs(dot(down,side));
float keep=smoothstep(1.9,4.0,size/pixel);
if(keep<=0.){size*=.47;continue;}
vec3 cut=ravines(q/size+float(i)*17.3,dir);
float edge=.62+.38*cut.x;
float amount=size*min(s,.42)*.175*rough*keep;
g.carve+=amount*(cut.x-.22*(1.-cut.x*cut.x));
g.slope+=amount/size*cut.yz*edge*1.35;
size*=.47;
}
}
if(sandy>.01){
float pixel=max(length(across),length(down));
float keep=smoothstep(2.1,4.4,3.1/pixel)*sandy*(1.-g.wild);
if(keep>0.){
vec3 dune=ravines(q/3.1,normalize(vec2(.86,.5)+.35*(texture2D(detail,ll*3.1).ra-.5)));
g.slope+=dune.yz*.0135*keep;
g.carve+=dune.x*.04*keep;
}
}
g.steep=length(g.slope);
return g;
}
float mountainShade(vec2 ll,float cosLat,vec2 toSun,float cosine,float height){
if(cosine>.62||cosine<-.03)return 0.;
float rise=max(0.,cosine)/sqrt(max(.05,1.-cosine*cosine))*.60,dark=0.;
float away=3.4;
for(int i=0;i<4;i++){
float top=heightSoft(ll+toSun*away/6371.*vec2(1./cosLat,1.));
float over=top-height-away*rise-away*away/12742.;
dark=max(dark,smoothstep(.0,.42+.022*away,over));
away*=2.15;
}
return dark*smoothstep(-.03,.0,cosine)*(1.-smoothstep(.46,.62,cosine));
}
`;function Xr(){let o=new Uint8Array(4194304),t=70921,a=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296;function l(d,p,h,b,c){let f=Math.ceil(d-h-.5),m=Math.floor(d+h+.5),u=Math.floor(p+h+.5);for(let w=Math.ceil(p-h-.5);w<=u;w++)for(let k=f;k<=m;k++){let A=h+.5-Math.sqrt((k-d)*(k-d)+(w-p)*(w-p));if(A<=0)continue;let M=b*(A<1?A:1),x=((w&1023)*1024+(k&1023))*4+c;M>o[x]&&(o[x]=M)}}function s(d,p,h,b,c,f,m,u){let w=1024/d,k=new Float32Array(d*d),A=new Float32Array(d*d);for(let M=0;M<d*d;M++)k[M]=(M%d+.5+p*(a()-.5))*w,A[M]=(Math.floor(M/d)+.5+p*(a()-.5))*w;for(let M=0;M<d;M++)for(let x=0;x<d;x++)for(let y=0;y<3;y++){let S=y===1?0:1,g=y===0?0:1;if(a()>(y===2?h*.16:h))continue;let _=M*d+x,L=(M+g)%d*d+(x+S)%d,C=k[_],z=A[_],R=k[L]+(x+S>=d?1024:0),E=A[L]+(M+g>=d?1024:0),q=m*w*(a()-.5),K=m*w*(a()-.5),Q=255*(c+(f-c)*a()),Y=Math.ceil(Math.hypot(R-C,E-z)*1.15);for(let le=0;le<=Y;le++){let Le=le/Y,B=4*Le*(1-Le);l(C+(R-C)*Le+q*B,z+(E-z)*Le+K*B,b*.5,Q,u)}}}function i(d,p,h,b,c,f,m){for(let u=0;u<d;u++){let w=a()**f;l(a()*1024,a()*1024,p+(h-p)*w**3,255*(b+(c-b)*w),m)}}s(128,.62,.66,.62,.1,.34,.12,0),s(58,.72,.82,.95,.3,.7,.2,0),i(6e4,.42,1.45,.12,1,1.8,0),s(44,.95,.62,.58,.2,.74,.42,1),s(19,.95,.8,.75,.5,.92,.46,1),i(5200,.5,1.35,.25,1,1.2,1),i(9e3,4,11,0,1,1,2);for(let d=0;d<128;d++){let p=d*8,h=d%4===0,b=255*(h?.8:.22+.34*a()),c=h?.62:.35;for(let f=0;f<1024;f++)!h&&(f>>5)%3===(d*7+(f>>7))%5||(l(f,p,c,b,3),l(p,f,c,b,3))}i(26e3,.45,1.5,.12,1,1.7,3);let n=new Ve(o,1024,1024);return n.wrapS=n.wrapT=Ze,n.minFilter=Se,n.magFilter=$,n.anisotropy=8,n.generateMipmaps=!0,n.needsUpdate=!0,n}var Zr={med:[.44,0,0],alps:[.52,0,0],cuba:[.4,0,1],japan:[.56,.8,.25],red:[.26,.05,.35],india:[.42,.1,0],africa:[.3,0,.4],australia:[.42,0,.9],north:[.6,0,0]},Jr=`
uniform sampler2D lampmap;
vec3 lampsAt(vec2 q,mat2 g,float k,float mask,float link,float grid){
vec4 s=textureGrad(lampmap,q*k,g[0]*k*1.05,g[1]*k*1.05);
float streets=smoothstep(.97-mask,1.32-mask,mix(s.r,s.a,grid)*1.86);
float roads=smoothstep(1.02-link,1.40-link,s.g*2.05);
return vec3(streets,roads,s.b);
}
vec3 lampColour(float t){
vec3 c=mix(vec3(1.,.47,.13),vec3(1.,.74,.42),smoothstep(.24,.48,t));
c=mix(c,vec3(.80,.88,1.),smoothstep(.50,.76,t));
return mix(c,vec3(.62,1.,.80),tone.y*smoothstep(.30,.70,t));
}
float lampAge(vec2 ll,float district){
float country=textureLod(detail,ll*.83+.21,3.6).r;
return tone.x+1.25*(country-.5)+(.62+.45*tone.y)*(district-.5);
}
vec3 cityLights(vec2 ll,vec2 tex,vec2 dx,vec2 dy,vec4 photo,float land,vec2 bend){
float town=textureGrad(lights,tex,dx,dy).r;
float halo=textureGrad(lights,tex,dx*3.4,dy*3.4).r;
float outer=textureGrad(lights,tex,dx*10.,dy*10.).r;
if(max(town,outer)<.012)return vec3(0.);
float shrink=cos(projection.y*.0174533);
vec2 straight=ll*vec2(shrink,1.),q=straight+bend*.0011;
mat2 g=mat2(gradLL[0]*vec2(shrink,1.),gradLL[1]*vec2(shrink,1.));
float km=6371.*sqrt(max(1e-12,abs(g[0].x*g[1].y-g[0].y*g[1].x)));
float level=clamp(log2(max(km,.01)/.48),0.,2.1),lower=floor(level);
float sharp=1.-smoothstep(4.5,10.,km);
float peak=max(0.,town-.022+.95*(town-halo));
float structure=smoothstep(.13,.41,photo.r+.21*photo.g);
float downtown=smoothstep(.28,.92,halo);
float base=(.40*peak+.62*peak*peak)*mix(1.,.45+.55*structure,downtown);
float grid=tone.z*step(.5,land);
if(projection.x<-60.)grid*=smoothstep(.420,.432,ll.y);
vec3 made=vec3(0.,0.,.5);
if(sharp>0.){
float mask=.96*pow(smoothstep(.030,.78,town),.42);
float link=.90*pow(smoothstep(.010,.34,max(outer*1.15,halo*.9)),.60)*land;
float k=6371./225.*exp2(-lower);
vec2 at=mix(q,straight,grid);
made=lampsAt(at,g,k,mask,link,grid);
float next=smoothstep(.2,.8,level-lower);
if(next>0.)made=mix(made,lampsAt(at+.37,g,k*.5,mask,link,grid),next);
}
float present=smoothstep(.024,.085,town);
float points=made.x*present*(.80+.95*town);
float roads=made.y*smoothstep(.012,.06,halo)*(.20+.50*halo)*(1.-.72*smoothstep(.16,.50,halo));
float core=mix(base*1.5,base+points+roads,sharp);
float energy=core+.10*halo*halo+.05*max(0.,outer-.05);
float age=lampAge(ll,made.z);
vec3 temp=mix(lampColour(age),vec3(1.,.95,.88),.42*smoothstep(.62,1.,town)*(1.-.7*tone.y));
vec3 emission=1.-exp(-energy*temp*1.55);
return emission+temp*.060*smoothstep(.22,.95,halo);
}
`;var $r=`
uniform float close,rise3d,ocean;
uniform sampler2D high,groundmap,landmap;
uniform vec4 patchAt;
vec3 patchE,patchN,patchU;
float beamAngle;
#ifdef LAP
uniform float lane;
const float cellKm=2.443,ceiling_=7.6;
vec2 bandPlace(vec3 p){
float t=p.x/max(.2,p.z),k=t*t;
return vec2(lane+6371.*t*(1.-k*(.3333333-k*(.2-k*(.1428571-k*.1111111)))),6371.*p.y*(1.5-.5*dot(p,p)));
}
void patchFrame(){patchU=up;patchE=east;patchN=north;}
vec2 patchPlace(vec3 p){return bandPlace(vec3(dot(p,patchE),dot(p,patchN),dot(p,patchU)));}
vec3 patchPoint(vec2 q){
float a=(q.x-lane)/6371.,s=q.y/6371.;
return sqrt(1.-s*s)*(sin(a)*patchE+cos(a)*patchU)+s*patchN;
}
vec2 patchUV(vec2 q){return vec2(q.x/40030.17,.5+q.y/(3127.*sqrt(1.+q.y*q.y/4e6)));}
vec2 patchRate(vec2 q){float k=1.+q.y*q.y/4e6;return vec2(1./40030.17,1./(3127.*k*sqrt(k)));}
float patchInside(vec2 q){return 1.;}
#else
const float cellKm=.2344,ceiling_=4.85;
vec3 onGlobe(float x,float y,float z){return x*trueE+y*trueN+z*up;}
void patchFrame(){
float a=patchAt.x-region.x,sa=sin(a),ca=cos(a),s=sin(patchAt.y),c=cos(patchAt.y);
float sr=sin(region.y),cr=cos(region.y);
patchU=onGlobe(c*sa,cr*s-sr*c*ca,sr*s+cr*c*ca);
patchE=onGlobe(ca,sr*sa,-cr*sa);
patchN=cross(patchU,patchE);
}
vec2 patchPlace(vec3 p){return vec2(dot(p,patchE),dot(p,patchN))/max(.2,dot(p,patchU))*6371.;}
vec2 patchUV(vec2 q){return .5+.5*q/patchAt.zw;}
vec2 patchRate(vec2 q){return .5/patchAt.zw;}
vec3 patchPoint(vec2 q){return normalize(patchU+(q.x*patchE+q.y*patchN)/6371.);}
float patchInside(vec2 q){
if(ocean>.5)return 0.;
vec2 edge=(patchAt.zw-abs(q))/vec2(34.,26.);
return smoothstep(0.,1.,min(edge.x,edge.y));
}
#endif
float groundAt(vec2 q,float lod){return textureLod(high,patchUV(q),lod).b*rise3d*patchInside(q);}
float meetGround(vec3 n,vec3 d,float mu){
float top=ceiling_*rise3d/6371.;
float x=sqrt(mu*mu+top*(2.+top))-mu;
#ifdef LAP
vec2 q0=patchUV(patchPlace(n)),q1=patchUV(patchPlace(n-x*d));
float tall=max(textureLod(high,q0,3.5).b,max(textureLod(high,mix(q0,q1,.5),3.5).b,textureLod(high,q1,3.5).b));
if(tall<.06)return 0.;
top=min(top,(tall*2.6+.5)*rise3d/6371.);
x=sqrt(mu*mu+top*(2.+top))-mu;
#endif
if(max(patchInside(patchPlace(n)),patchInside(patchPlace(n-x*d)))<=0.)return 0.;
float before=x,over=1.,last=1.;
float range=sqrt(R*R-1.)+.01;
for(int i=0;i<40;i++){
float height=6371.*.5*x*(x+2.*mu),slant=min(1.,x+mu);
vec3 p=n-x*d;
float dist=max(.01,length(p-R*up)),pixel=dist*6371.*beamAngle;
over=height-groundAt(patchPlace(p),log2(max(1.,pixel/cellKm)));
if(over<.35*pixel*slant||x<=0.)break;
before=x;last=over;
x-=max(over/(slant+.62*rise3d*sqrt(1.-slant*slant)),.30*pixel)/6371.;
x=max(0.,x);
}
if(over<0.&&last>over)x=mix(before,x,last/(last-over));
return max(0.,x);
}
float mountainSun(vec2 q,float height,vec3 nn,vec2 toSun,float cosine){
if(cosine>.80||cosine<-.05)return 1.;
float climb=max(-.02,cosine)/sqrt(max(.03,1.-cosine*cosine)),open=1.,away=mix(.42,1.6,step(1.,cellKm));
for(int i=0;i<13;i++){
float need=height+away*climb+away*away/12742.;
if(need>(ceiling_+.05)*rise3d)break;
float clear=need-groundAt(q+toSun*away,log2(max(1.,away*.0375/cellKm)));
open=min(open,.5+clear/(.05+.030*away));
if(open<=0.)return 0.;
away*=1.40;
}
return smoothstep(0.,1.,open);
}
vec4 dice(vec2 cell){return texelFetch(lattice,ivec2(cell)&511,0);}
float even(float v){return smoothstep(.12,.88,v);}
vec4 hexed(vec2 uv,vec2 dx,vec2 dy){
vec2 s=mat2(1.,0.,-.57735027,1.15470054)*uv*2.3,b=floor(s);
vec3 w;w.xy=s-b;w.z=1.-w.x-w.y;
float k=step(0.,-w.z),z=2.*k-1.;
w=vec3(-w.z*z,k-w.y*z,k-w.x*z);
vec2 c[3]=vec2[3](b+k,b+vec2(k,1.-k),b+vec2(1.-k,k));
w=w*w*w;w/=w.x+w.y+w.z;
vec4 sum=vec4(0.);
for(int i=0;i<3;i++){
if(w[i]<.004)continue;
vec4 r=dice(c[i]);
float a=r.z*6.2831853,cs=cos(a),sn=sin(a);
mat2 m=mat2(cs,sn,-sn,cs);
sum+=w[i]*(textureGrad(detail,m*uv+r.xy,m*dx,m*dy)-.5);
}
return .5+sum/sqrt(dot(w,w));
}
vec4 hexed(vec2 uv,float lod){float g=exp2(lod)/512.;return hexed(uv,vec2(g,0.),vec2(0.,g));}
#ifdef LAP
vec3 crop(float h,float green){
h=h*4.;
vec3 c=h<1.?vec3(1.42,1.16,.84):h<2.?vec3(.58,.98,.62):h<3.?vec3(.80,.72,.80):vec3(1.20,1.14,1.14);
return mix(c,vec3(.80,1.06,.80)*(.75+.5*fract(h*7.)),green);
}
vec4 farmland(vec2 q,float foot,vec4 wide,float dry,float wetland,float lat,out float town){
vec2 p=q/9.+.9*(wide.ra-.5),c=floor(p),home=c;
float n=9.,m=9.;
for(int i=0;i<9;i++){
vec2 id=c+vec2(float(i%3-1),float(i/3-1));
float d=length(id+.12+.76*dice(id+vec2(57.,113.)).xy-p);
if(d<n){m=n;n=d;home=id;}else if(d<m)m=d;
}
vec4 z=dice(home+vec2(57.,113.)),y=dice(home.yx+vec2(211.,71.));
vec2 g=(p-home-.12-.76*z.xy)*9.;
town=length(g+.35*(z.wz-.5));
float region_=textureLod(detail,q/1900.+.4,0.).r;
float kind=y.x<.16?4.:region_+.35*(y.y-.5)>.56?1.:0.;
if(dry>.45+.3*y.y)kind=y.z<.6?2.:1.;
if(wetland>.35+.3*y.y)kind=3.;
float a=kind==1.||kind==2.?.25*(region_-.5)+.06*(z.z-.5):z.z*6.2831853,cs=cos(a),sn=sin(a);
g=mat2(cs,sn,-sn,cs)*(kind==4.?g:q-home*9.);
vec3 colour=vec3(1.);
float parcel=.5,line=0.;
vec2 size=vec2(kind==1.?6.2:kind==3.?5.6:kind==2.?4.4:4.2),u,cell;
if(kind==4.){
float r=length(g);
u=vec2((atan(g.y,g.x)/6.2831853+.5)*8.,r/3.);cell=floor(u);u-=cell;
size=vec2(max(.25,r)*.785,3.);
}else{
float row=floor(g.y/size.y);
g.x+=dice(vec2(row,home.x*3.+home.y*7.)).x*size.x;
cell=floor(g/size);u=g/size-cell;
}
vec2 seed=cell*vec2(7.,13.)+home*vec2(37.,91.);
float green=max(wetland,.0);
if(kind==2.){
vec2 four=floor(u*2.),v=(fract(u*2.)-.5)*2.;
vec4 h=dice(seed+four+301.);
float rim=length(v)/.94,soft_=max(.03,foot/(size.x*.25));
float disc=h.w<.72?smoothstep(1.+soft_,1.-soft_,rim):0.;
float show=smoothstep(1.,3.2,size.x*.5/foot);
float part=fract(atan(v.y,v.x)/6.2831853+h.x)>h.y*.45?1.:0.;
vec3 crop_=mix(vec3(1.12,1.05,.98),vec3(.60,.92,.64)*(.85+.4*h.z),part);
colour=mix(vec3(1.06,1.01,.98),crop_,disc*show);
parcel=h.z;
return vec4(mix(vec3(.95,1.,.96),colour,show),parcel);
}
float amp=.20;
int cuts=kind==1.?4:kind==3.?6:5;
for(int i=0;i<6;i++){
vec4 h=dice(seed);
float show=smoothstep(.9,2.4,min(size.x,size.y)/foot);
colour+=show*amp*(crop(h.z,green*.7)-1.);
if(show>.4)parcel=h.w;
if(i>=cuts||show<=0.)break;
float cut=mix(.33,.67,h.x);
bool across=size.x*(kind==3.?.17:kind==1.?.9:.75)>size.y;
if(kind!=3.)across=across||(size.x>size.y*.75&&h.y>.62);
vec2 e=u*size;
if(across){float d=abs(u.x-cut)*size.x;line=max(line,show*(1.-smoothstep(.5,1.4,d/max(.035,foot*.55)))*min(1.,.05/foot));
if(u.x<cut){u.x/=cut;size.x*=cut;seed+=vec2(1.,17.);}else{u.x=(u.x-cut)/(1.-cut);size.x*=1.-cut;seed+=vec2(23.,5.);}}
else{float d=abs(u.y-cut)*size.y;line=max(line,show*(1.-smoothstep(.5,1.4,d/max(.035,foot*.55)))*min(1.,.05/foot));
if(u.y<cut){u.y/=cut;size.y*=cut;seed+=vec2(41.,3.);}else{u.y=(u.y-cut)/(1.-cut);size.y*=1.-cut;seed+=vec2(11.,29.);}}
amp=i<1?.25:i<3?.36:.44;
}
colour*=1.+line*(kind==0.?-.34:.22);
return vec4(max(vec3(.45),colour),parcel);
}
#endif
vec4 fields(vec2 q,float pixel){
vec2 p=q/3.4+.35*(textureLod(detail,q/61.,0.).ra-.5),cell=floor(p);
float near=9.;
vec2 home=cell;
for(int i=0;i<9;i++){
vec2 c=cell+vec2(float(i%3-1),float(i/3-1));
float far=length(c+.15+.7*dice(c).xy-p);
if(far<near){near=far;home=c;}
}
vec4 z=dice(home+vec2(57.,113.));
float a=z.x*6.2831853,cs=cos(a),sn=sin(a);
vec2 g=mat2(cs,-sn,sn,cs)*q;
vec2 size=mix(vec2(.30,.72),vec2(.62,.95),z.y);
float row=floor(g.y/size.x);
float shift=dice(vec2(row,z.w*97.)).y*7.;
float col=floor(g.x/size.y+shift);
vec4 f=dice(vec2(row*3.+col*7.,col+z.z*311.));
float show=1.-smoothstep(size.x*.36,size.x*1.15,pixel);
vec2 rim=vec2(fract(g.x/size.y+shift),fract(g.y/size.x));
rim=min(rim,1.-rim)*size.yx;
float hedge=1.-smoothstep(.0,.035+pixel*.7,min(rim.x,rim.y));
return vec4((f.x-.5)*show,(f.y-.5)*show,hedge*show*step(.45,f.z),f.w);
}
#ifdef LAP
uniform sampler2D streams;
vec3 riverAt(vec2 q){
vec2 size=vec2(textureSize(streams,0)),t=patchUV(q)*size-.5,c=floor(t),cell=1./(patchRate(q)*size),range=2.25*cell;
vec4 at[4];vec2 way[4];
for(int i=0;i<4;i++){
vec2 id=c+vec2(float(i&1),float(i>>1));
vec4 r=texelFetch(streams,ivec2(mod(id.x,size.x),clamp(id.y,0.,size.y-1.)),0);
float a=r.b*3.14159265;
at[i]=vec4((t-id)*cell-(r.rg*255./127.5-1.)*range,r.a,0.);way[i]=vec2(cos(a),sin(a));
}
vec3 best=vec3(99.,.1,0.);
for(int i=0;i<4;i++)for(int j=i;j<4;j++){
if(at[i].z<.05||at[j].z<.05)continue;
vec2 v=at[j].xy-at[i].xy;
float long_=length(v);
if(long_>.06&&(max(abs(v.x*way[i].y-v.y*way[i].x),abs(v.x*way[j].y-v.y*way[j].x))>.86*long_||long_>3.2*max(cell.x,cell.y)))continue;
float u=long_>.001?clamp(-dot(at[i].xy,v)/(long_*long_),0.,1.):0.,far_=length(at[i].xy+u*v);
if(far_<best.x){
float kind=floor((max(at[i].z,at[j].z)*255.-20.)/15.+.5),w=floor(kind*.5);
best=vec3(far_,.055+.040*w+.0095*w*w,kind-2.*w);
}
}
return best;
}
#endif
float waterShare,riverShare,riverGlow,peakSun;
vec3 lakeBody;
vec3 shown(vec3 reflectance){return pow(max(vec3(0.),reflectance)*2.05,vec3(.60));}
vec3 closeSurface(vec3 n,vec3 d,vec2 ll,vec2 q,float height,float dist,float shadeCloud){
vec2 uv=patchUV(q);
vec3 e=normalize(patchE-n*dot(n,patchE)),u=cross(n,e);
float mu=max(.05,-dot(n,d)),pixel=dist*beamAngle;
vec2 away=normalize(vec2(dot(d,e),dot(d,u))+1e-5),side=vec2(-away.y,away.x);
vec2 da=away*pixel/mu,ds=side*pixel;
vec2 rate_=patchRate(q),ga=da*rate_,gs=ds*rate_;
float grainKm=pixel/sqrt(mu);
#ifdef LAP
vec4 wide=hexed(q/163.,da/163.,ds/163.);
vec4 mid=hexed(turn*q/37.+.3,turn*da/37.,turn*ds/37.);
vec4 fine=hexed(q/11.3+.2*mid.ra,da/11.3,ds/11.3);
vec4 grit=hexed(turn*q/3.7+.13*fine.gr,turn*da/3.7,turn*ds/3.7);
vec2 ragged=((mid.ga-.5)*3.4+(fine.rb-.5)*3.2+(grit.ra-.5)*1.7)*rate_;
vec4 photo=textureGrad(groundmap,uv+ragged,ga,gs),kind=textureGrad(landmap,uv+ragged,ga,gs);
#else
vec4 photo=textureGrad(groundmap,uv,ga,gs),kind=textureGrad(landmap,uv,ga,gs);
#endif
vec2 slope=textureGrad(high,uv,ga,gs).rg;
#ifdef LAP
slope*=1.7;
#endif
vec3 raw=photo.rgb*photo.rgb*.36;
float cosSun=dot(n,sun);
vec2 toSun=normalize(vec2(dot(e,sun),dot(u,sun))+1e-5);
#ifndef LAP
vec4 wide=textureGrad(detail,q/163.,da/163.,ds/163.);
#endif
#ifndef LAP
vec4 mid=textureGrad(detail,turn*q/37.+.3,turn*da/37.,turn*ds/37.);
vec4 fine=textureGrad(detail,q/11.3+.2*mid.ra,da/11.3,ds/11.3);
vec4 grit=textureGrad(detail,turn*q/3.7+.13*fine.gr,turn*da/3.7,turn*ds/3.7);
#endif
float shoreline=clamp(grainKm/cellKm,.10,.5);
float wet=smoothstep(.5-shoreline,.5+shoreline,photo.a+.22*(fine.r-.5)*photo.a*(1.-photo.a)*4.);
#ifdef LAP
{
float bend_=(.62*(mid.r-.5)+.46*(fine.r-.5)+.22*(grit.r-.5))*photo.a*(1.-photo.a)*4.;
wet=smoothstep(.5-shoreline,.5+shoreline,photo.a+bend_);
}
peakSun=1.;riverShare=0.;riverGlow=0.;waterShare=wet;
lakeBody=raw;
if(wet>.996){return vec3(0.);}
float white_=smoothstep(.20,.38,min(raw.r,min(raw.g,raw.b)))*(1.-smoothstep(.10,.5,photo.a));
float snowy=smoothstep(4.7,5.7,height+5.2*smoothstep(.50,.98,abs(ll.y)));
white_*=max(snowy,smoothstep(.10,.35,kind.a));
raw=mix(raw,vec3(.105,.096,.086),smoothstep(0.,.35,white_));
float lush=smoothstep(.92,1.22,raw.g/max(.004,raw.r));
float glow_=dot(raw,vec3(.30,.59,.11));
raw*=mix(1.,1./(1.+1.5*max(0.,glow_-.050)/.050),smoothstep(.55,.72,abs(ll.y))*smoothstep(.5,1.1,height)*lush);
float sandy=smoothstep(.10,.20,raw.r)*smoothstep(1.35,2.1,raw.r/max(.01,raw.b))*(1.-smoothstep(.05,.16,length(slope)))*(1.-wet);
if(sandy>.01){
vec2 wind_=normalize(vec2(.86,.5)+.9*(textureLod(detail,q/900.,0.).ra-.5));
float k1=smoothstep(1.7,3.8,5.2/pixel*mu),k2=smoothstep(1.7,3.8,1.6/pixel*mu);
vec2 bent=q+9.*(wide.ra-.5)+2.2*(mid.ra-.5);
sandy*=smoothstep(.34,.68,wide.b*.6+mid.b*.4);
if(k1>0.)slope+=ravines(turn*bent/6.7,turn*wind_).yz*turn*.026*sandy*k1;
if(k2>0.)slope+=ravines(bent/2.1+7.,wind_).yz*.026*sandy*k2;
}
#endif
#ifdef LAP
float plain=(1.-wet)*(1.-smoothstep(.05,.16,length(slope)));
float swell_=0.,stream=0.,bank_=0.;
if(plain>.01&&pixel<1.4){
vec2 off=toSun*.55;
swell_=(hexed(q/7.9+.4,da/7.9,ds/7.9).r-hexed((q+off)/7.9+.4,da/7.9,ds/7.9).r)*plain*(1.-smoothstep(.45,1.3,pixel/mu));
}
float dryBed=0.;
if(pixel<1.6){
float loose=smoothstep(.10,.02,length(slope));
vec2 bend_=((textureLod(detail,q/47.+.3,4.4).gr-.5)*4.6+(textureLod(detail,turn*q/19.+.6,4.2).br-.5)*1.5)*mix(.30,1.,loose);
vec3 river=riverAt(q+bend_);
if(river.x<9.){
float room_=textureLod(detail,q/71.+.6,3.6).r+.35*(textureLod(detail,q/17.+.1,3.4).a-.5);
float size_=river.y*mix(.60,2.3,smoothstep(.36,.68,room_)*mix(.4,1.,loose)),edge_=max(.03,pixel/pow(mu,.6)*.55);
float bed=smoothstep(size_+edge_,max(0.,size_-edge_),river.x)*min(1.,size_*1.9/edge_)*(1.-wet);
bed*=1.-smoothstep(.56,.64,fine.g+.25*(grit.r-.5))*smoothstep(.20,.42,size_)*smoothstep(size_*.95,size_*.6,river.x)*(1.-smoothstep(.12,.5,pixel));
bank_=exp(-river.x/(size_*3.+.18))*(1.-wet);
stream=bed*(1.-river.z);dryBed=bed*river.z;
riverShare=stream;
riverGlow=exp(-river.x/(size_*1.5+edge_*1.4))*min(1.,size_*1.5/edge_)*(1.-river.z)*(1.-wet);
}
}
#endif
float real=length(slope),wild=smoothstep(.07,.34,real);
#ifdef LAP
wild=smoothstep(.040,.21,real);
#endif
float carve=0.;
if(wild>.01){
#ifdef LAP
{
vec2 w=q+3.4*(mid.ra-.5)+1.3*(fine.gr-.5),bend=vec2(0.);
float up_=0.;
for(int i=0;i<2;i++){
float tile_=i<1?196.:87.,step_=i<1?.9:.42,amp=(i<1?3.4:1.55)*wild*(1.-.6*smoothstep(.6,1.6,real));
mat2 m=i<1?mat2(1.,0.,0.,1.):turn;
vec3 v;
for(int k=0;k<3;k++){
vec2 p=w+vec2(k==1?step_:0.,k==2?step_:0.);
float n=textureLod(detail,m*p/tile_+.37*float(i),max(i<1?3.1:3.,log2(max(1.,pixel*512./tile_)))).g-.5;
v[k]=-sqrt(n*n+.0004);
}
bend+=amp*(v.yz-v.x)/step_;up_+=amp*(v.x+.09);
}
slope+=bend;carve+=up_*.35;
}
float size=4.2,rough=wild*.95;
for(int i=0;i<6;i++){
#else
float size=1.05,rough=wild*(.55+.65*smoothstep(.8,2.6,height));
for(int i=0;i<4;i++){
#endif
float s=length(slope);
vec2 dir=slope/max(s,1e-4),across=vec2(-dir.y,dir.x);
float foot=abs(dot(da,across))+abs(dot(ds,across));
float keep=smoothstep(1.8,3.8,size/foot);
if(keep<=0.)break;
#ifdef LAP
vec3 cut=ravines((q+1.5*(fine.ra-.5)+.55*(grit.gb-.5))/size+float(i)*17.3,dir);
#else
vec3 cut=ravines(q/size+float(i)*17.3,dir);
#endif
float amount=size*min(s,.62)*.125*rough*keep;
#ifdef LAP
cut.yz*=.55+.95*max(0.,cut.x);
#endif
carve+=amount*(cut.x-.22*(1.-cut.x*cut.x));
slope+=amount/size*cut.yz*(.62+.38*cut.x)*1.25;
size*=.5;
}
}
float steep=length(slope);
float tree=kind.r,bushy=smoothstep(.02,.14,tree)*(1.-smoothstep(.90,1.,tree)*.0);
float rank=even(.50*fine.r+.30*grit.r+.20*mid.a);
float tame=smoothstep(.10,.45,kind.g)*(1.-smoothstep(.05,.14,real));
vec4 plot=vec4(0.,0.,0.,.5);
#ifdef LAP
float footing=pixel/pow(mu,.70),village=99.;
vec3 tilled=vec3(1.);
if(max(kind.g,kind.b*3.)>.03&&footing<4.5){
float dry=(1.-lush)*(1.-smoothstep(.10,.45,tree))*smoothstep(.45,.62,1.-abs(ll.y)*.9);
float wetland=smoothstep(.55,.42,abs(ll.y))*(1.-smoothstep(.02,.10,height))*lush;
vec4 f=farmland(q,footing,wide,dry,wetland,ll.y,village);
tilled=f.rgb;plot.w=f.a;
}
#else
if(max(kind.g,1.-tree)>.05&&grainKm<.9)plot=fields(q,grainKm);
#endif
rank=mix(rank,clamp(.62*plot.w+.38*even(grit.r)+.04,0.,1.),tame*.92);
float edge=.05+.42*smoothstep(.10,.55,grainKm);
float wood=smoothstep(rank-edge,rank+edge,tree*1.02)*bushy;
wood=mix(wood,tree,smoothstep(.30,.75,grainKm));
vec3 open_=vec3(.050,.041,.026)*mix(.72,1.05,smoothstep(.2,1.4,height));
vec3 land=raw-open_*(wood-tree);
float leaf=(grit.g-.5)*.50+(grit.b-.5)*.42+(fine.a-.5)*.34;
land*=1.+wood*leaf*.95;
land*=mix(vec3(1.),vec3(1.10,1.13,.92),wood*even(mid.r)*(1.-smoothstep(.7,1.5,height)));
if(cosSun<.75&&grainKm<.34&&tree>.03){
vec2 look=q+toSun*mix(.16,.07,smoothstep(.1,.7,cosSun));
vec4 f2=textureGrad(detail,look/11.3+.2*mid.ra,da/11.3,ds/11.3),g2=textureGrad(detail,turn*look/3.7+.13*f2.gr,turn*da/3.7,turn*ds/3.7);
float r2=even(.50*f2.r+.30*g2.r+.20*mid.a);
r2=mix(r2,rank,tame*.92);
float next=smoothstep(r2-edge,r2+edge,tree*1.02)*bushy;
land*=1.+clamp((wood-next)*.50,-.42,.30)*(1.-smoothstep(.5,.75,cosSun));
}
float spare=.45*max(0.,1.-tree-kind.g-kind.b-kind.a)*(1.-smoothstep(.5,1.1,height))*(1.-smoothstep(.05,.16,real));
#ifdef LAP
spare*=smoothstep(.02,.25,kind.g)*lush;
#endif
float farm=max(kind.g*(1.-wood),spare)*(1.-wet);
#ifdef LAP
farm=min(1.,farm*1.35)*(1.-smoothstep(.10,.28,real))*(1.-wood*.6);
#endif
if(farm>.02&&grainKm<(cellKm>1.?4.5:.9)){
vec4 f=plot;
vec3 tint=1.+f.x*vec3(.92,.50,.55)+f.y*vec3(-.52,.36,-.26);
#ifdef LAP
f.z=0.;tint=tilled;
#endif
land*=mix(vec3(1.),tint*(1.-.30*f.z),farm*mix(1.,.45,winter));
}
#ifdef LAP
float built=kind.b;
if(built>.004){
float reach_=.22+2.7*sqrt(built),rag=.5*reach_*(grit.r-.5)+.9*reach_*(fine.r-.5);
float inside_=1.-smoothstep(-.12-footing*.5,.12+footing*.5,village+rag-reach_);
inside_=max(inside_,smoothstep(.30,.62,built+.5*(fine.r-.5)));
inside_*=smoothstep(.004,.02,built)*(1.-wet);
float tone_=dot(land,vec3(.30,.59,.11));
vec3 street=tone_*vec3(1.04,.99,.95)*(.80+.40*grit.a);
inside_*=smoothstep(.25,.75,.5*grit.b+.5*fine.a+.35*built);
land=mix(land,street,.55*inside_*(1.-.5*smoothstep(1.,4.,footing)));
}
#else
float town=kind.b;
if(town>.01){
vec4 block=textureGrad(detail,q/1.31+.1*grit.ra,da/1.31,ds/1.31);
float speck=even(.60*block.r+.40*block.a);
float roof=smoothstep(speck-.22,speck+.22,town*1.05);
float seen=1.-smoothstep(.09,.26,grainKm);
land+=vec3(.070,.062,.052)*(roof-town)*seen*(1.-wet);
land*=1.-.24*town*(1.-wet);
}
#endif
float bare=smoothstep(.42,.86,steep+.25*(fine.b-.5))*wild;
float high_=smoothstep(2.15,3.0,height+.6*(mid.r-.5)+.5*(steep-.4));
#ifdef LAP
high_=0.;
#endif
float meadow_=smoothstep(.7,1.4,height)*(1.-wood)*(1.-winter)*(1.-kind.b);
#ifdef LAP
meadow_*=lush*.6;
#endif
land*=mix(vec3(1.),vec3(.70,.93,.68),meadow_);
float limestone=even(textureLod(detail,q/410.,2.).r);
vec3 stone=mix(vec3(.118,.108,.098),vec3(.205,.192,.170),limestone)*(.76+.55*fine.a)*(1.+carve*2.6);
#ifdef LAP
stone=mix(stone,raw*(.70+.55*fine.a)*(1.+carve*.7),.62*(1.-lush*.6));
stone*=mix(1.,.50,lush);
land*=1.+clamp(carve*.75,-.30,.22);
land=mix(land,stone,bare*mix(.62,.34,tree));
#else
land=mix(land,stone,max(bare*(.22+.66*smoothstep(1.4,2.5,height)),high_*.72*(1.-wood)));
#endif
land*=1.+.34*(grit.a-.5)*(1.-wood)+.20*(fine.b-.5);
#ifdef LAP
land*=1.+clamp(swell_*mix(.26,.62,lush)*(1.-.65*farm)*(.35+1.3*smoothstep(.35,.7,wide.a)),-.26,.26);
float dry_=(1.-lush)*(1.-wood)*(1.-farm)*(1.-wet);
if(dry_>.02&&pixel<1.2){
vec2 m=q+7.*(mid.rg-.5)+2.6*(fine.gr-.5);
float a1=abs(textureLod(detail,m/71.+.3,max(1.5,log2(max(1.,pixel*7.2)))).g-.5),a2=abs(textureLod(detail,turn*m/29.+.7,max(1.2,log2(max(1.,pixel*17.6)))).r-.5);
float wadi=(1.-smoothstep(.0,.035,a1))*.7+(1.-smoothstep(.0,.05,a2))*.45*smoothstep(.35,.65,wide.b);
land*=1.+dry_*(.30*wadi*(1.-sandy*.6)-.24*smoothstep(.44,.78,mid.b*.6+fine.a*.45)*(1.-sandy*.6)+.30*(wide.a-.5)+.22*(mid.r-.5));
land*=mix(vec3(1.),mix(vec3(1.08,.97,.86),vec3(.95,1.,1.07),smoothstep(.35,.65,wide.r)),dry_*.42);
}
land=mix(land,land*vec3(.62,.95,.60),bank_*.45*(1.-lush)*(1.-dryBed));
land=mix(land,vec3(.19,.165,.125)*(.8+.4*grit.r),dryBed*.55);
#endif
float shadeSide=dot(slope,vec2(0.,1.));
float line=mix(2.72,.72,pow(winter,.8));
#ifdef LAP
float far_=abs(ll.y),cool=mix(1.-winter,winter,smoothstep(-.05,.05,ll.y));
line=mix(mix(5.7,2.85,smoothstep(.56,.86,far_)),mix(4.9,.62,smoothstep(.50,.82,far_)),pow(cool,.8));
line-=2.2*smoothstep(.80,1.1,far_);
#endif
float cold=height+.55*(mid.r-.5)+.42*(fine.r-.5)+.16*(grit.r-.5)-clamp(shadeSide,-.8,.8)*.62-carve*2.4-.75*max(0.,steep-.42);
#ifdef LAP
cold+=carve*1.9;
#endif
float span_=.9*steep*grainKm;
float snow=smoothstep(line-.10-.35*edge-span_,line+.22+.35*edge+span_,cold);
float glacier=smoothstep(.30,.62,kind.a+.30*(fine.r-.5));
#ifdef LAP
float bias=.46+.62*clamp(steep-.62,-.45,.7)-.75*carve+.40*(fine.r-.5)+.34*(grit.r-.5);
float late=(1.-cool)*(1.-smoothstep(4.2,5.4,height));
bias+=late*(.34+.30*clamp(1.-2.6*steep,0.,1.)-.55*smoothstep(2.1,3.6,height));
snow=max(snow*smoothstep(.25,.6,cool+white_),smoothstep(bias-.06-edge*.5-span_*.5,bias+.06+edge*.5+span_*.5,white_)*smoothstep(.04,.22,white_));
glacier=0.;
#endif
snow=max(snow,glacier*(1.-.65*bare));
snow*=1.-wood*mix(.75,.55,winter);
snow*=1.-wet*.95;
vec3 col=shown(land);
vec3 white=mix(vec3(.86,.905,.965),vec3(.70,.80,.88),glacier*(1.-winter)*.55*(1.-smoothstep(2.7,3.3,height)));
#ifdef LAP
float old_=(1.-cool)*(1.-smoothstep(4.2,5.4,height));
white*=mix(1.,.88+.16*(grit.g-.5),old_);
snow*=mix(1.,.30+.70*smoothstep(.36,.56,.5*grit.r+.5*fine.g+.55*carve),old_);
#endif
col=mix(col,white*(.94+.12*(fine.a-.5)),snow*.95);
#ifdef LAP
slope*=1.2;
#endif
vec3 normal=normalize(n-(slope.x*e+slope.y*u)*1.45*mix(1.,rise3d,.35));
float direct=sat(dot(normal,normalize(sun+.10*n)));
float sunny=mountainSun(q,height*rise3d+.012+max(0.,carve),n,toSun,cosSun);
peakSun=sunny;
float hollow=textureLod(high,uv,5.).b-height;
float skyOpen=(1.-.40*smoothstep(.0,.9,hollow))*(1.-.28*smoothstep(.0,.10,-carve));
float flat_=sat(dot(n,normalize(sun+.10*n)));
float key=.34*skyOpen+1.02*mix(flat_,direct,.90)*sunny;
key=mix(key,key/(1.+.30*max(0.,key-.55)),1.);
float bounce=.10*snow*sunny;
key=mix(key*1.06,.05+1.02*key/(1.+.32*key),snow)+bounce;
col*=key;
#ifdef LAP
lakeBody=mix(raw,mix(mix(vec3(.034,.044,.032),vec3(.052,.092,.082),smoothstep(.45,.65,textureLod(detail,q/910.+.2,4.).a)),mix(vec3(.016,.018,.012),vec3(.230,.142,.060),smoothstep(.40,.56,textureLod(detail,q/770.+.4,4.).r)),lush*smoothstep(.55,.25,abs(ll.y))),riverShare/max(.001,riverShare+wet));
waterShare=max(wet,riverShare);
#endif
return col*mix(vec3(.34,.42,.56),vec3(1.),shadeCloud);
}
`;var ei=`
float slopesOf(float wind,float film){return mix(.0030+.00512*wind,.0062+.00130*wind,film);}
float glitter(vec3 at,vec3 d,vec3 from,float slopes){
vec3 h=normalize(from-d);
float c=max(.05,dot(h,at)),c2=c*c,view=max(0.,-dot(at,d));
float mirror=.02+.98*pow(1.-sat(-dot(h,d)),5.);
float open_=4.*sqrt(view*view+.9*slopes)*c2*c2*(1.+.5*slopes/max(.01,view*view+.02));
return mirror*exp(-(1.-c2)/(c2*slopes))/(slopes*open_)*smoothstep(-.02,.03,dot(at,from));
}
float skyMirror(float view,float slopes){return .02+.98*pow(1.-view,5.)/(1.+28.*slopes+.9*sqrt(slopes));}
vec3 brighten(vec3 col,vec3 light){
col=pow(pow(max(vec3(0.),col),vec3(1.6667))+2.05*light,vec3(.6));
vec3 over=max(vec3(0.),col-.58);
return col-over+.42*(1.-exp(-over/.60));
}
struct Sea{float streak,roll;vec2 tilt;};
Sea combed(vec2 k,float foot,float view,vec2 along_){
Sea sea_=Sea(0.,0.,vec2(0.));
float slant=foot/max(.12,view);
k+=20.*(textureLod(detail,k/270.,5.4).rg-.5);
vec2 s=mat2(1.,0.,-.57735027,1.15470054)*k/520.,b=floor(s);
vec3 w;w.xy=s-b;w.z=1.-w.x-w.y;
float o=step(0.,-w.z),z=2.*o-1.;
w=vec3(-w.z*z,o-w.y*z,o-w.x*z);
vec2 c[3]=vec2[3](b+o,b+vec2(o,1.-o),b+vec2(1.-o,o));
w=w*w*w;w*=w;w/=w.x+w.y+w.z;
for(int n=0;n<3;n++){
if(w[n]<.01)continue;
vec4 h=dice(c[n]);
vec2 p=k-520.*vec2(c[n].x+.5*c[n].y,c[n].y/1.15470054);
float a=.5+2.2*(h.z-.5),cs=cos(a),sn=sin(a);
p=mat2(cs,-sn,sn,cs)*p;
vec2 at_=h.xy*7.;
float streak=(textureLod(detail,p/vec2(46.,7.3)+at_,log2(max(1.,slant*70.))).r-.5)*1.2+(textureLod(detail,p/vec2(19.,2.9)+at_,log2(max(1.,slant*176.))).a-.5)*1.1;
vec4 r1=textureLod(detail,p/vec2(150.,14.)+at_,log2(max(1.,slant*36.))),r2=textureLod(detail,p/vec2(64.,5.6)+at_,log2(max(1.,slant*91.)));
float roll=smoothstep(.36,.64,r1.g)-.5+.7*(smoothstep(.34,.66,r2.b)-.5);
vec2 tilt=vec2(0.);
if(foot<.5){
vec4 g=textureLod(detail,p/31.+at_,max(2.6,log2(max(1.,slant*16.5))));
vec2 look=mat2(cs,-sn,sn,cs)*along_;
float leads=smoothstep(.40,.60,textureLod(detail,p/118.+at_.yx+.3,4.).b);
for(int i=0;i<7;i++){
float m=float(i),L=.40*pow(1.33,m),t=(i%2==0?-.35:.62)+.19*sin(m*2.4);
vec2 dir=vec2(cos(t),sin(t));
float seen_=foot*mix(1.,1./max(.12,view),abs(dot(dir,look))),fade=smoothstep(.46,.22,seen_/L);
if(fade<=0.)continue;
float phase=6.2831853*(dot(p,dir)/L+1.5*(g[(i+1)%4]-.5)),group=smoothstep(.36,.62,g[i%4])*mix(.10,1.12,i%2==0?1.-leads:leads);
tilt+=dir*fade*group*(cos(phase)+.28*cos(2.*phase))*(i<3?.030:i<5?.019:.012);
}
tilt*=.25+1.0*smoothstep(.40,.60,textureLod(detail,p/210.+at_.yx,4.6).g);
tilt=tilt*mat2(cs,-sn,sn,cs);
}
sea_.streak+=w[n]*streak;sea_.roll+=w[n]*roll;sea_.tilt+=w[n]*tilt;
}
return sea_;
}
vec3 waterLight(vec3 at,vec3 d,vec2 k,vec2 q,float foot,vec3 body,float fetch,float shore,float shadow,float km,float lee,float gale){
float view=max(0.,-dot(at,d)),cosSun=dot(at,sun),slant=foot/max(.12,view);
vec4 region_=hexed(k/420.+.3,0.),gust=hexed(turn*k/71.,log2(max(1.,slant*7.2))),paw=hexed(k/9.,log2(max(1.,slant*57.)));
float wind=6.2+7.*(region_.r-.5)+1.7*(gust.r-.5)+.9*(paw.r-.5);
float film=0.,lines_=0.,roll_=0.,streak_=0.,foam_=1.;
vec2 tilt=vec2(0.);
if(fetch>.3){
Sea sea_=combed(k,foot,view,close>.5?normalize(vec2(dot(d,patchE),dot(d,patchN))+1e-5):vec2(0.,1.));
float fresh_=smoothstep(2.5,7.,wind);
roll_=sea_.roll*fresh_;tilt=sea_.tilt;
wind+=3.*sea_.streak*fresh_;
streak_=sea_.streak*fresh_;
foam_=.35+1.3*(.5+.6*sea_.streak);
float calm_=smoothstep(8.6,4.6,wind)*smoothstep(1.8,.35,slant);
if(calm_>.01){
vec2 c=k/64.+region_.gb;
for(int i=0;i<3;i++){vec2 f=textureLod(detail,c*.29+float(i)*.37,4.6).ra-.5;c+=vec2(f.y,-f.x)*1.15;}
vec4 t=textureLod(detail,c*.62,log2(max(1.,slant*5.5))),u=textureLod(detail,c*1.9+.4,log2(max(1.,slant*17.)));
float thin=1.-smoothstep(.010,.045,abs(t.r-.5)),fine_=1.-smoothstep(.012,.06,abs(u.a-.5+.4*(t.g-.5)));
film=calm_*sat(.85*thin*smoothstep(.30,.60,t.a)+.62*fine_*smoothstep(.42,.70,t.b)+.45*smoothstep(.56,.72,t.a));
}
if(shore>.02&&fetch>.8&&slant<.9){
vec2 v=k/210.,id=floor(v);
for(int i=0;i<4;i++){
vec2 cell=id+vec2(float(i&1),float(i>>1))-step(fract(v),vec2(.5))*1.;
vec4 z=texelFetch(lattice,ivec2(cell+vec2(401.,77.))&511,0);
if(z.w>.55)continue;
vec2 off=(v-cell-.25-.5*z.xy)*210.;
float r=length(off),turn_=z.z*6.2831853,ahead=dot(off,vec2(cos(turn_),sin(turn_)))/max(r,1.),in_=(62.+30.*z.w-r)/26.;
if(in_<0.||in_>1.||ahead<.72)continue;
float beat_=sqrt(in_)*13.,wave=cos(beat_*6.2831853),gap=26.*2.*sqrt(in_)/13.;
lines_+=wave*(1.-in_)*smoothstep(.0,.03,in_)*smoothstep(.72,.90,ahead)*smoothstep(.9,.35,slant/max(.2,gap))*min(1.,shore*3.);
}
}
}
float marks_=max(.3,(1.+.45*(region_.r-.5)+.42*roll_+.34*streak_+.30*lines_)*(1.-.34*film)*(1.-.40*lee));
wind+=1.3*roll_;
wind*=1.-.72*lee;
wind=mix(max(.6,wind)*mix(.22,1.,smoothstep(0.,.8,fetch)),gale,step(16.,gale));
float slopes=slopesOf(min(wind,19.),film)*(1.+.58*lines_);
float foam=1.-exp(-2.9e-6*pow(min(wind,34.),3.52)*3.4);
foam*=foam_;
body=mix(body*(1.+.35*(region_.r-.5)+.08*(gust.r-.5)),vec3(.62,.68,.72),min(.75,foam));
float dark_=1.-smoothstep(-.23,.02,cosSun);
vec3 e_=normalize(cross(at,vec3(.31,.17,.93))),u_=cross(at,e_);
vec2 lean_=.016*(gust.gb-.5)+.012*(paw.gb-.5)*smoothstep(.55,.12,slant)+.026*(region_.gb-.5);
vec3 wave_=normalize(at-(close>.5?tilt.x*patchE+tilt.y*patchN:tilt.x*e_+tilt.y*u_));
float face_=max(.02,-dot(wave_,d));
at=normalize(wave_+(lean_.x*e_+lean_.y*u_)*mix(.45,.55,fetch));
float high_=smoothstep(-.02,.42,cosSun);
vec3 col=body*illumination(at,km)*mix(vec3(.26,.34,.48),mix(vec3(.66,.72,.80),vec3(1.12,1.54,1.84),high_),shadow);
float side_=mix(1.,smoothstep(-.9,.75,dot(reflect(d,wave_),sun)),.62*(1.-smoothstep(.12,.62,cosSun)));
vec3 light=skyMirror(face_,slopes)*skylight(cosSun)*vec3(.80,.95,1.10)*side_*marks_;
vec3 beam=directSun(km,cosSun)*vec3(1.16,1.08,.98);
beam=mix(beam,vec3(dot(beam,vec3(.30,.59,.11)))*vec3(1.02,1.,.97),.55*smoothstep(.10,.40,cosSun));
float sparkle=1.+.45*(1.0*(hexed(turn*k/4.3+.6*paw.gr,log2(max(1.,slant*119.))).a-.5)+.8*(paw.b-.5)+.7*(gust.a-.5))*smoothstep(.55,.10,slant);
light+=1.45*glitter(at,d,sun,slopes)*sparkle*beam*shadow;
light+=.20*glitter(at,d,sun,slopes*2.3)*beam*shadow;
float low_=1.-smoothstep(.12,.62,cosSun);
if(cosSun>-.10){
float lit=shadow;
if(close>.5&&opacity>0.&&foot<2.6){
vec2 back_=-vec2(dot(d,patchE),dot(d,patchN))/max(.10,view);
lit=.40*shadow;
for(int i=0;i<3;i++){
float h=i<1?.30:i<2?.75:1.30;
lit+=.20*cloudSun(q+back_*h,h);
}
}
float mu=dot(d,sun),mirror_=dot(reflect(d,wave_),sun);
vec3 warm=directSun(.6,cosSun);
float grey_=dot(warm,vec3(.35,.5,.15));
float near_=pow(sat(.5+.5*mirror_),mix(11.,9.,low_)),rough_=marks_;
vec3 bronze=mix(warm,vec3(grey_)*vec3(1.00,1.06,.84),.62);
light+=float(.150)*mix(.45,1.,low_)*near_*mix(.30,1.,pow(1.-face_,3.))*1.35*rough_*bronze*mix(.22,1.,lit);
float thick=mix(.066,.052,smoothstep(.10,.60,cosSun))/max(.20,view);
float throw_=.34*(1.-.38)/pow(max(.05,1.38-1.2*mu),1.5)+mix(.24,.10,low_);
vec3 glow=mix(vec3(grey_)*vec3(.46,.86,1.56),bronze,low_*smoothstep(.10,.78,mu));
light+=thick*throw_*.42*glow*lit;
}
if(dark_>0.)light+=glitter(at,d,2.*dot(sun,pole)*pole-sun,slopes)*vec3(.060,.076,.100)*dark_;
return brighten(col,light);
}
`;var ti=64,Lo=40,ai=4,qt=240;function ns(){let r=new Float32Array(qt*16*2*4),e=new Float32Array(16),o=new Float32Array(16),t=30211,a=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296,l=i=>(a()*2-1)*i;for(let i=0;i<16;i++){let n=0,d=(c,f,m,u,w,k)=>{if(n>=qt)return;let A=(i*2*qt+n)*4,M=A+qt*4;r.set([c,f,m,0],A),r.set([u,w,k,0],M),n++},p=(c,f,m,u,w)=>{d(c,f,m,u,u*(.9+a()*.35),u);for(let k=0;k<w;k++){let A=a()*6.283,M=-.25+a()*1.2,x=Math.sqrt(Math.max(0,1-Math.min(1,M)**2)),y=u*(.26+.36*a()),S=u*(.74+.24*a());d(c+Math.cos(A)*x*S,f+Math.min(1,M)*S*1.08,m+Math.sin(A)*x*S,y,y*(.85+.3*a()),y)}};if(i>=14){let c=i===14?3:4,f=.05+l(.06);for(let m=0;m<c;m++){let u=m/(c-1),w=.84-.3*u+l(.07);d(f*m+l(.04),.22+.17*m,l(.04),w,.115-.014*m,w*(.34+.06*m))}}else{let c=i>=12,f=c?.35:i/11,m=.56+a()*.24,u=m*(.5+a()*.38),w=l(.5),k=5+Math.floor(a()*5);for(let S=0;S<k;S++){let g=a()*6.283,_=Math.sqrt(a())*.8;d(Math.cos(g)*_*m+w*Math.sin(g)*_*u,.06+a()*.05,Math.sin(g)*_*u,.17+a()*.2,.075+a()*.06,.14+a()*.15)}let A=c?7:5+Math.floor(a()*3+f*5),M=c?.13:.09+.33*f+l(.04),x=l(.4)*m,y=l(.4)*u;for(let S=0;S<A;S++){let g=a()*6.283,_=S?.25+.75*Math.sqrt(a()):0,L=S?x*(1-_)+Math.cos(g)*_*m*.86:x,C=S?y*(1-_)+Math.sin(g)*_*u*.86:y,z=S?(1-.72*_)*(.55+.55*a()):1,R=(.165+.08*z+.11*f*z)*(c?.62:.88+.3*a()),E=M*z,q=1+Math.floor(E/(R*1.05));for(let K=0;K<=q;K++){let Q=K/q;p(L+.12*E*Q+l(.05),.07+E*Q,C+l(.05),R*(1.3-.42*Q+l(.1)),K===q?10:6)}}for(let S=0;S<(c?26:9);S++){let g=a()*6.283,_=.85+a()*.35,L=.028+a()*.055;d(Math.cos(g)*_*m,.05+a()*(c?.34:.13),Math.sin(g)*_*u,L*1.3,L*.8,L)}}let h=.01;for(let c=0;c<n;c++){let f=(i*2*qt+c)*4,m=f+qt*4;h=Math.max(h,Math.abs(r[f])+r[m],Math.abs(r[f+2])+r[m+2],(r[f+1]+r[m+1])/.92)}let b=Math.min(i>=14?1:1.25,.86/h);for(let c=0;c<n*4;c++)r[i*2*qt*4+c]*=b,r[(i*2*qt+qt)*4+c]*=b;e[i]=n;for(let c=0;c<n;c++){let f=(i*2*qt+c)*4,m=f+qt*4;o[i]=Math.max(o[i],r[f+1]+r[m+1])}o[i]=Math.min(1,o[i]+.07)}let s=new Ve(r,qt,32,vt,so);return s.needsUpdate=!0,{t:s,count:e,crown:o}}var ls=`precision highp float;precision highp int;precision highp sampler3D;
in vec2 st;out vec4 color;
uniform sampler2D lumps;uniform sampler3D puff;uniform float layer,count[16];
vec2 n3(vec3 p){return textureLod(puff,p,0.).rg-.5;}
void main(){
vec2 cell=floor(st*4.);int form=int(cell.x+4.*cell.y);
vec2 q=fract(st*4.)*2.-1.;
vec3 p=vec3(q.x,layer*1.25,q.y);
bool lens=form>=14;
vec3 seat=vec3(cell*3.17,float(form)*1.73);
vec2 a=n3(p*.23+seat*.37),b=n3(p*.31+seat*.61+.5);
vec3 bend=vec3(a.x,b.x*.7,a.y+b.y*.5);
vec2 c=n3(p*.47+bend*.16+seat),e=n3(p*.93+vec3(c.y,a.x,c.x)*.13+seat*1.3);
vec3 at=lens?p:p+bend*vec3(.17,.09,.17);
float d=-.5;
int n=int(count[form]);
for(int i=0;i<n;i++){
vec3 r=texelFetch(lumps,ivec2(i,form*2+1),0).xyz,v=(at-texelFetch(lumps,ivec2(i,form*2),0).xyz)/r;
float s=min(r.x,min(r.y,r.z))*(1.-length(v)),k=lens?.03:.022;
float h=max(0.,k-abs(d-s));
d=max(d,s)+h*h/(4.*k);
}
if(!lens){
d+=.060*c.y+.052*e.y+.035*c.x;
float cleft=abs(a.x*1.2+c.x*.55+.10)-.030;
d=min(d,d*.25+cleft*.62+.050+.05*step(.0,.12-p.y)*0.);
if(form>=12)d-=.022+.05*max(0.,b.x+c.y*.6);
d=min(d,(p.y-.030-.030*a.x)*1.1);
}
float rim=1.-smoothstep(.90,.985,max(abs(q.x),abs(q.y)));
color=vec4(clamp(.5+d*2.*rim-(1.-rim)*.5,0.,1.),0.,0.,1.);
}`,oi=`
uniform highp sampler3D library;
float formAt(vec3 p,float form,float lod){
vec2 cell=vec2(mod(form,4.),floor(form*.25));
vec3 at=vec3((cell+clamp(p.xy*.5+.5,.03,.97))*.25,clamp(p.z*.8,.0125,.9875));
return textureLod(library,at,min(lod,2.5)).r*.5-.25;
}
`;function ri(r,e,o,t,a){let{t:l,count:s,crown:i}=ns(),n=new wo(ti*ai,ti*ai,Lo,{format:Bt,depthBuffer:!1});n.texture.minFilter=Se,n.texture.magFilter=$;let d=new st({glslVersion:it,uniforms:{layer:{value:0},lumps:{value:l},count:{value:s},puff:{value:a}},depthTest:!1,depthWrite:!1,blending:rt,vertexShader:"in vec3 position;in vec2 uv;out vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:ls});o.material=d;for(let p=0;p<Lo;p++)d.uniforms.layer.value=(p+.5)/Lo,n.texture.generateMipmaps=p===Lo-1,r.setRenderTarget(n,p),r.render(e,t);return d.dispose(),l.dispose(),{library:n.texture,crown:i}}var or=class{on=!1;log=["script "+(performance.now()/1e3).toFixed(1)];note(e){this.log.push(e+" "+(performance.now()/1e3).toFixed(1))}free=[];open=[];sums={};ext=null;gl;start(e){this.gl=e,this.ext=e.getExtension("EXT_disjoint_timer_query_webgl2"),this.on=!!this.ext,this.sums={}}run(e,o){if(!this.on||!this.gl||!this.ext){o();return}let t=this.gl,a=this.free.pop()??t.createQuery();t.beginQuery(this.ext.TIME_ELAPSED_EXT,a),o(),t.endQuery(this.ext.TIME_ELAPSED_EXT),this.open.push({name:e,query:a})}read(e){let o=this.gl;if(o)for(;this.open.length&&o.getQueryParameter(this.open[0].query,o.QUERY_RESULT_AVAILABLE);){let{name:t,query:a}=this.open.shift(),l=this.sums[t]??=[0,0];l[0]+=o.getQueryParameter(a,o.QUERY_RESULT)/1e6,l[1]++,this.free.push(a)}return{left:this.open.length,ms:Object.fromEntries(Object.entries(this.sums).map(([t,a])=>[t,a[0]/e]))}}},la=new or;var Po=`float turning(float r,float rm){
if(r<rm)return mix(.62,1.,r/rm);
float x=pow(rm/r,1.35);
return sqrt(x*exp(1.-x))*rm/r;
}
`,ni=`
uniform sampler2D shades;
uniform vec4 shadeBox,shadeMid,shadeFar;
vec4 shadesAt(vec2 q){
vec2 st=(q-shadeBox.xy)/shadeBox.zw*.5+.5,rim=min(st,1.-st);
float near_=smoothstep(.003,.07,min(rim.x,rim.y));
if(near_>=1.)return textureLod(shades,vec2(st.x/3.,st.y),0.);
vec2 su=(q-shadeMid.xy)/shadeMid.zw*.5+.5;
rim=min(su,1.-su);
float mid_=smoothstep(.003,.05,min(rim.x,rim.y));
vec4 v=vec4(0.);
if(mid_<1.)v=textureLod(shades,vec2((2.+clamp((q.x-shadeFar.x)/shadeFar.z*.5+.5,.001,.999))/3.,clamp((q.y-shadeFar.y)/shadeFar.w*.5+.5,.001,.999)),0.);
if(mid_>0.)v=mix(v,textureLod(shades,vec2((1.+su.x)/3.,su.y),0.),mid_);
if(near_>0.)v=mix(v,textureLod(shades,vec2(st.x/3.,st.y),0.),near_);
return v;
}
vec3 sunFrom(vec2 q,vec4 s,vec2 ship){
vec2 v=(q-ship)/6371.;
return vec3(s.xy-v*s.z,s.z*(1.-.5*dot(v,v))+dot(v,s.xy));
}
vec2 slantOf(vec3 s){return s.xy/max(.055,s.z);}
`,ii=oi+ni+`
uniform highp sampler3D puff;
uniform sampler2D weather,weatherFar;
uniform vec4 skyBox,farBox;
uniform vec4 skyMix;
uniform float mist,roof;
uniform vec2 breeze;
const mat3 lean1=mat3(-0.75815,0.36239,0.54210,-0.52845,-0.82852,-0.18520,0.38203,-0.42689,0.81965);
const mat3 lean2=mat3(-0.76066,0.53084,0.37363,-0.03406,-0.60742,0.79365,0.64826,0.59097,0.48012);
#ifdef LAP
const float ridgeTop=12.,plainTop=8.;
#else
const float ridgeTop=8.,plainTop=4.;
#endif
vec2 carry=vec2(0.);
vec4 weatherAt(vec2 q,float lod){
vec2 st=(q+carry-skyBox.xy)/skyBox.zw*.5+.5;
vec2 rim=smoothstep(vec2(.004),vec2(.07),min(st,1.-st));
float near_=rim.x*rim.y;
vec4 w=vec4(0.);
if(near_<1.)w=textureLod(weatherFar,(q+carry-farBox.xy)/farBox.zw*.5+.5,max(0.,lod-2.4));
if(near_>0.)w=mix(w,textureLod(weather,st,lod),near_);
return vec4(w.r,w.g*(ocean>.5?20.:plainTop),w.b,w.a);
}
#ifdef LAP
vec2 joinPlace(vec3 p){return bandPlace(p);}
#else
vec2 joinPlace(vec3 p){return p.xy/p.z*6371.;}
#endif
#ifdef LAP
float baseOf(vec4 w){return 1.5+rise3d*w.g;}
#else
float baseOf(vec4 w){return ocean>.5?.70:1.75+.62*w.g;}
#endif
float fogOf(vec4 w){return (.36+.52*w.g)*rise3d;}
const vec3 plots=vec3(19.,10.3,5.1);
vec2 here;
float wetHere;
float grown(float moist,float need){return smoothstep(0.,.34,moist-need);}
float lidOf(vec4 w){
float top=mist>0.?fogOf(w)+.15:0.;
if(w.r>.02)w.r=min(1.,w.r*1.2+.08);
if(w.r>.02)top=max(top,baseOf(w)+(w.r>.38?8.9*grown(w.r,.38):0.)+min(4.9,.4+7.*w.r));
if(w.b>.02)top=max(top,baseOf(w)+.62);
if(ocean>.5){if(w.a>.02)top=max(top,w.g+1.3);}
else if(w.a>.03)top=w.a>.5?12.45:11.5;
if(skyMix.w>.9)top=max(top,8.4);
return top;
}
float heap(vec2 p,mat2 aim,float up_,float moist,float plot,float need,float foot,float salt,inout float size){
float most=plot*.49*grown(moist,need);
float above=up_-.95*most;
if(above>0.||most<plot*.07)return -max(above,.12*plot);
float row=floor(p.y/plot);
p.x+=texelFetch(lattice,ivec2(row+salt,salt)&511,0).g*plot*7.;
vec2 id=vec2(floor(p.x/plot),row),at=p-id*plot,edge=min(at,plot-at);
float border=min(edge.x,edge.y)+.02*plot;
vec4 z=texelFetch(lattice,ivec2(id+salt)&511,0);
vec2 home=(at-.5*plot)*aim;
moist=min(weatherAt(here-home,0.).r,wetHere+.10);
float s=plot*.49*mix(.42,1.,z.x*z.x*(.6+.4*z.x)+.55*smoothstep(.40,.90,moist))*grown(moist,need+.24*z.w);
if(plot<6.)s*=1.-smoothstep(1.2,2.2,foot);
s=min(s,plot*.49);
if(s<plot*.07)return -border;
vec2 off=at-.5*plot-(z.yz-.5)*(plot-2.*s);
float gap=max(length(off)-s,up_-.95*s);
if(gap>0.)return -min(gap,border)-.01;
vec4 y=texelFetch(lattice,ivec2(id.yx+salt*3.+91.)&511,0);
float a=y.x*6.2831853,cs=cos(a),sn=sin(a);
off=mat2(cs,sn,-sn,cs)*off/s;
float form=y.z>.90?12.+step(.95,y.z):floor(min(11.99,12.*mix(y.w,plot*(.030+.050*z.x),.50)));
float d=formAt(vec3(off,up_/s),form,log2(max(1.,foot*32./s)))*s;
size=s;
return max(d,-border-.05*s);
}
uniform float pulse;
uniform vec4 look;
uniform vec3 build;
uniform vec4 eyes[2];
${Po}// The finest lumps on a hurricane, carried round by the same wind as the map.
vec2 lumps(vec3 a,float foot){
int k=length(a.xy-eyes[0].xy)<length(a.xy-eyes[1].xy)?0:1;
vec4 eye=eyes[k];
vec2 off=a.xy-eye.xy,sum=vec2(0.);
float speed=turning(length(off),eye.z)*eye.w,power=0.;
float near_=log2(max(1.,foot*13.)),fine_=log2(max(1.,foot*36.));
for(int i=0;i<2;i++){
float p=fract(pulse/44.+.5*float(i)+float(k)*.27),turn_=(.5-p)*speed,share=1.-abs(2.*p-1.);
float cs=cos(turn_),sn=sin(turn_);
vec3 v=lean2*vec3(mat2(cs,sn,-sn,cs)*off,a.z);
sum+=share*vec2(textureLod(puff,v/8.2+.37*float(i),near_).g-.5,textureLod(puff,v/2.9+.37*float(i),fine_).g-.5);
power+=share*share;
}
return .5+sum/sqrt(power);
}
float skinOf(vec3 a,float foot,float proud){
int k=length(a.xy-eyes[0].xy)<length(a.xy-eyes[1].xy)?0:1;
vec4 eye=eyes[k];
vec2 off=a.xy-eye.xy;
float r=length(off),speed=turning(r,eye.z)*eye.w,power=0.,sum=0.;
for(int i=0;i<2;i++){
float p=fract(pulse/44.+.5*float(i)+float(k)*.27),turn_=(.5-p)*speed,share=smoothstep(.22,.78,1.-abs(2.*p-1.)),seed=.37*float(i);
if(share<=0.)continue;
float cs=cos(turn_),sn=sin(turn_),up_=0.;
vec2 q=mat2(cs,sn,-sn,cs)*off;
if(proud>.03){
vec3 v=lean2*vec3(q,a.z);
float big=textureLod(puff,v/29.+seed,log2(max(1.,foot*3.6))).r;
v+=2.6*(big-.5);
float mid=textureLod(puff,v/11.+seed,log2(max(1.,foot*9.6))).r,small=textureLod(puff,v/4.3+seed,log2(max(1.,foot*24.))).r;
up_+=proud*(1.5*max(-.06,big-.42)+smoothstep(.30,.75,big)*(.80*(mid-.45)+.30*smoothstep(.35,.8,mid)*(small-.45)));
}
if(proud<.97){
float coil=log(r+14.),b=atan(q.y,q.x)+2.0*coil;
vec2 dir=vec2(cos(b),sin(b));
float wide_=textureLod(puff,vec3(dir*2.1,coil*1.1+seed),log2(max(1.,foot*220./r))).r;
dir=vec2(cos(b+.10*(wide_-.5)),sin(b+.10*(wide_-.5)));
up_+=(1.-proud)*(.17*(wide_-.5)+.10*(textureLod(puff,vec3(dir*6.5,coil*2.6+seed),log2(max(1.,foot*620./r))).r-.5));
}
sum+=share*up_;power+=share*share;
}
return sum/sqrt(max(power,.25));
}
float skinSeen=0.,proudSeen=0.;bool sameSkin=false;
float iceRelief(vec2 q,float foot,float rim){
vec2 v=mat2(.96,-.28,.28,.96)*(q-breeze);
vec4 slow=textureLod(detail,v/290.+.3,log2(max(1.,foot*12.)));
v.y+=16.*(slow.r-.5);
float a=textureLod(detail,v/vec2(150.,31.)+.3,log2(max(1.,foot*17.))).r-.5,b=textureLod(detail,v/vec2(74.,11.)+.7,log2(max(1.,foot*47.))).r-.5,c=textureLod(detail,v/vec2(33.,4.6)+.1,log2(max(1.,foot*110.))).r-.5;
float waves=sin(rim*.95+9.*slow.g+5.*a)*smoothstep(.48,.66,slow.a)*(1.-smoothstep(.8,2.4,foot));
return .75*(slow.r-.5)+.62*a+.34*b+.15*c+.045*waves;
}
vec2 cloudAt(vec3 a,vec4 w,float foot,bool fine){
float h=a.z,base=baseOf(w),d=-1.,block=7.;
bool lens=false,tempestuous=false,boiling=false,icy=false;
float crisp_=.30,grownUp=0.,cutting=.175;
vec3 s=vec3(a.xy-breeze,h);
s.x-=h*.35;
float lod=log2(max(1.,foot*5.));
float body=.5;
vec2 bits=vec2(-1.);
if(w.b>.02||(w.a>.03&&(ocean<.5||w.a<.97))||(w.r>.12&&h>base&&h<base+2.3)){
body=textureLod(puff,lean1*s/21.,max(0.,lod-.5)).r*.66+textureLod(puff,lean2*s/57.,max(0.,lod-1.9)).r*.34;
body=sat((body-.5)*1.32+.5);
}
float away=-9.;
if(w.r>.02&&h<=base-.04)away=0.;
if(w.r>.02&&h>base-.04&&(ocean<.5||w.a<.97)){
float up_=h-base,size=1.;
const mat2 t0=mat2(.788,.616,-.616,.788),t1=mat2(.921,-.390,.390,.921),t2=mat2(.545,-.839,.839,.545);
here=a.xy;wetHere=w.r;
vec2 plan=s.xy+vec2(5.5,-3.)*sin(s.yx*vec2(.071,.063)+vec2(0.,1.7))+vec2(3.1,2.6)*sin(s.yx*vec2(-.029,.037)+s.xy*.021);
float moistest=max(w.r,weatherAt(a.xy,3.5).r*1.3+.08);
float big=moistest>.38?heap(t0*plan,t0,up_,moistest,plots.x,.38,foot,11.,size):-1.;
float mid=heap(t1*plan,t1,up_,moistest,plots.y,.12,foot,47.,size);
float low=foot<2.2?heap(t2*plan,t2,up_,moistest,plots.z,.03,foot,83.,size):-1.;
away=max(big,max(mid,low));
crisp_=clamp(foot*2.2,.13,.30);grownUp=smoothstep(1.1,5.5,size);cutting=mix(.175,.105*size,grownUp);
d=max(d,(away+.05)/crisp_);
if(w.r>.12&&up_>0.&&up_<2.3){
float rich=smoothstep(.12,.56,w.r),y=up_/(.55+1.75*rich*rich);
float lumps_=textureLod(puff,lean2*s/12.5,max(0.,lod-.0)).r;
float bank=rich*.90*smoothstep(0.,.05,y)*(1.-y*sqrt(max(0.,y)));
if(y<1.)d=max(d,(mix(body,lumps_,.62)-1.+bank)/.24);
}
}
if(w.b>.02&&h>base-.30&&h<base+.62){
float y=(h-base+.30)/(.55+.75*body);
float cell=textureLod(puff,lean2*vec3(s.xy*vec2(1.,.62),s.z*.5)/23.,max(0.,lod-.7)).r;
float rows=.5+.5*sin((s.y+.35*s.x)*.62+5.*body+2.4*cell);
if(ocean>.5)rows=.5;
float cover=w.b*(.80+.30*rows)*smoothstep(0.,.12,y)*(1.-smoothstep(.45,1.,y)*.75);
d=max(d,(cell*.62+body*.38-1.+cover)/.30);
}
if(ocean>.5){
if(w.a>.02){
float solid=smoothstep(.74,.97,w.a),deep=.7+1.5*w.a;
float top=w.g;
if(build.z>0.){
if(fine&&!sameSkin){
skinSeen=0.;
if(abs(h-top)<1.5){
bits=vec2(.55);
proudSeen=smoothstep(.05,.95,w.g-weatherAt(a.xy,4.3).g);
skinSeen=skinOf(a,foot,proudSeen)*build.z*smoothstep(.25,.8,w.a);
}
}
if(fine||sameSkin)top+=skinSeen;
if(sameSkin)bits=vec2(.55);
}
float bottom=mix(top-deep,.5,solid),soft_=.55;
if(build.x>0.&&solid>0.&&h<w.g-1.2){
float among=smoothstep(.50,.86,weatherAt(a.xy,4.8).a);
bottom=mix(max(bottom,w.g-3.2),bottom,among);soft_=mix(2.4,.55,among);
}
float skin=min((top-h)/mix(.55,.95,solid),(h-bottom)/soft_);
float veil=-log(1.-.955*w.a)/(deep*.62)*mix(.62,1.,w.a);
float sheet=min(skin,1.)+(1.-solid)*(body-.5)*.7*(1.-w.a);
if(w.b<=.02)away=h>top?-.55*(h-top):h>bottom-.6?0.:max(away,-3.);
if(sheet>d){d=sheet;block=mix(veil,6.,solid);tempestuous=true;}
}
}else if(w.a>.03&&h>base-.04){
float left=1.-2.*min(w.a,.5),rim=-13.*log(max(.012,left)),core=sat(2.*w.a-1.),over=smoothstep(.0,.42,core);
float y=(h-base)/(10.2-base);
float tower=y<1.&&core>0.?((core-.30+.30*smoothstep(.55,1.,y)-.06*sin(y*9.+w.g*7.))*14.+(body-.5)*9.)/2.2:-1.;
tower*=smoothstep(-.01,.03,y);
if(tower>d){d=tower;block=8.;boiling=true;}
if(h>7.){
float fibre=iceRelief(a.xy,foot,rim);
vec2 scallop=vec2(textureLod(puff,lean2*s/9.3+.21,log2(max(1.,foot*10.))).g,fine?textureLod(puff,lean1*s/3.1+.57,log2(max(1.,foot*31.))).g:.5);
rim+=(scallop.x-.55)*7.+(scallop.y-.5)*2.6+fibre*(13.+.35*max(0.,rim));
float top=10.25+.75*(1.-pow(left,.6))+fibre+over*(.95+2.2*(body-.5)+.95*(scallop.x-.5)+.28*(scallop.y-.5));
float thick=min(.10+.10*max(0.,rim),2.3)+2.*core;
float shell=min((top-h)/.26,(h-top+thick)/.5);
shell=min(shell,1.)*smoothstep(-.3,1.6,rim);
if(h>top)away=max(-3.,-.6*(h-top));
if(shell>d){boiling=false;icy=true;d=shell;block=mix(.26,5.,smoothstep(3.,30.,rim));}
}
}
if(ocean<.5&&skyMix.w>.9&&h>5.4&&h<8.4){
vec2 p=mat2(.94,-.34,.34,.94)*a.xy,id=floor(p/31.);
vec4 z=texelFetch(lattice,ivec2(id+151.)&511,0);
if(z.w<.24*smoothstep(.45,1.3,w.g)){
float r=8.+7.*z.x;
vec3 v=vec3((p-(id+.5)*31.-(z.yz-.5)*5.)/r,(h-5.7-.5*z.y)/(r*.36));
if(max(abs(v.x),abs(v.y))<1.&&v.z>0.&&v.z<1.2){
float l=formAt(v,z.w*97.-floor(z.w*97.)>.5?14.:15.,log2(max(1.,foot*32./r)))*r*.36;
if(l*1.7>d){d=l*1.7;block=3.4;lens=true;}
}
}
}
if(boiling&&d>-.1&&d<1.9){
vec3 v=lean1*s/13.1+.43;
float big=textureLod(puff,v,log2(max(1.,foot*7.3))).g,mid=textureLod(puff,lean2*s/5.2+.21+.05*big,log2(max(1.,foot*18.))).g,small=fine?textureLod(puff,lean1*s/2.+.57,log2(max(1.,foot*48.))).g:.5;
d-=(1.15*(1.-big)+.75*(1.-mid)+.40*(1.-small))*(1.-sat(d*.5)*.6);
}else if(d>-.1&&d*crisp_<.42+3.*cutting*grownUp&&fine&&!lens&&!icy){
if(bits.x<0.)bits=tempestuous?lumps(a,foot):vec2(textureLod(puff,lean2*s/5.6+.21,log2(max(1.,foot*17.))).g,textureLod(puff,lean1*s/1.9+.57,log2(max(1.,foot*48.))).g);
float lobes=bits.x,shreds=bits.y;
float bite=.66*(1.-lobes)+.52*(1.-shreds);
if(grownUp>0.&&!tempestuous)bite=mix(bite,1.5*(1.-textureLod(puff,lean1*s/12.4+.43,log2(max(1.,foot*7.7))).g)+1.05*(1.-lobes)+.62*(1.-shreds),grownUp);
d-=bite*(tempestuous?.13+.11*look.x:cutting/crisp_)*(1.-sat(d*crisp_*mix(3.3,.45/cutting,grownUp))*.80);
}
else if(!fine&&!lens&&!boiling&&!icy&&grownUp>0.&&d>-.1)d-=1.15*cutting/crisp_*grownUp*(1.-sat(d*crisp_*.45/cutting)*.8);
if(w.b>.02&&h>base+.6)away=max(away,.6+base-h);
if(d<=0.)d=w.b>.02&&h<base+.9||(ocean<.5&&w.a>.03&&away>-.2)||skyMix.w>.9?0.:clamp(away,-6.,0.);
d=min(d,1.);
if(mist>0.){
float top=fogOf(w);
if(h<top+.15){
float patches=textureLod(puff,lean1*vec3(s.xy,0.)/95.,0.).r;
float swell=.10*(textureLod(puff,lean2*vec3(s.xy,0.)/9.,lod).r-.5);
float fog=mist*smoothstep(top+.05,top-.22,h+swell)*smoothstep(1.-mist*1.15,1.22-mist*1.15,patches+.18);
if(fog>d){d=fog;block=4.;}
}
}
return vec2(d,block);
}
`,li=ni+`
uniform sampler2D sheet;
uniform vec2 nudge;
uniform vec4 shadeSun;
uniform vec2 shadeShip;
vec4 pickClouds(){
vec2 at=(gl_FragCoord.xy+nudge)/sparse-.5,cell=floor(at+.5);
vec4 sum=vec4(0.),wide_=vec4(0.);float total=0.,much=0.;
ivec2 last=textureSize(sheet,0)-1;
for(int i=0;i<9;i++){
vec2 c=cell+vec2(float(i%3-1),float(i/3-1)),off=abs(c-at);
vec4 t=texelFetch(sheet,clamp(ivec2(c),ivec2(0),last),0);
float w=max(0.,1.-off.x)*max(0.,1.-off.y)*step(0.,t.a),v=max(0.,1.5-off.x)*max(0.,1.5-off.y)*step(0.,t.a);
sum+=w*t;total+=w;wide_+=v*t;much+=v;
}
if(much<=0.)return vec4(0.);
wide_/=much;
if(total<.05)return wide_;
vec4 c=sum/total;
c+=clamp((c-wide_)*.75,-.12,.12);
c.a=clamp(c.a,0.,1.);
return vec4(clamp(c.rgb,vec3(0.),vec3(1.02*c.a+.02)),c.a);
}
float cloudSun(vec2 q,float km){
vec3 from_=sunFrom(q,shadeSun,shadeShip);
vec2 slant=slantOf(from_);
q-=slant*km;
vec3 s;
if(from_.z>.34)s=shadesAt(q).rgb;
else{
vec2 smear=slant*mix(.085,.03,smoothstep(.05,.34,from_.z));
s=.30*(shadesAt(q-.38*smear).rgb+shadesAt(q+.38*smear).rgb)+.20*(shadesAt(q-smear).rgb+shadesAt(q+smear).rgb);
}
return mix(mix(s.r,s.g,smoothstep(1.5,2.3,km)),s.b,smoothstep(3.6,4.6,km));
}
`,cs=`
varying vec2 st;
uniform float frontal;
uniform sampler2D tempests;
vec4 pick(vec2 c){return texelFetch(lattice,ivec2(c)&511,0);}
vec4 wide(vec2 w,float km,float salt){return textureLod(detail,turn*w/km+salt,0.)-.5;}
vec3 cells(vec2 p){
vec2 c=floor(p);float n=9.,m=9.,z=0.;
for(int i=0;i<9;i++){
vec2 id=c+vec2(float(i%3-1),float(i/3-1));
vec4 r=pick(id+vec2(71.,133.));
float d=length(id+.08+.84*r.xy-p);
if(d<n){m=n;n=d;z=r.w;}else if(d<m)m=d;
}
return vec3(n,m,z);
}
float crowd(vec2 p,float flat_){
vec2 c=floor(p);float top=0.;
for(int i=0;i<9;i++){
vec2 id=c+vec2(float(i%3-1),float(i/3-1));
vec4 r=pick(id+vec2(71.,133.));
vec2 v=id+.12+.76*r.xy-p;
float d=dot(v,v)/(.26+.52*r.w);
if(d>=1.)continue;
float dome=(1.-d)*(.12+.88*r.w*r.w),anvil=(.62*smoothstep(1.,.22,d)+.38*max(0.,1.-6.*d))*(.40+.75*r.w);
float h=mix(dome,anvil,flat_),k=.24,g=max(0.,k-abs(h-top))/k;
top=max(top,h)+g*g*k*.25*min(1.,min(h,top)*6.);
}
return top;
}
vec2 stir(vec2 v,float size,float salt,float wound){
vec2 c=floor(v/size);
vec4 z=pick(c+salt);
vec2 centre=(c+.5+.30*(z.xy-.5))*size,d=v-centre;
float k=dot(d,d)/sq(size*(.22+.12*z.z));
if(k>=1.)return v;
float a=-sq(1.-k)*wound*(z.w<.22?-.8:.55+.6*z.w),cs=cos(a),sn=sin(a);
return centre+mat2(cs,sn,-sn,cs)*d;
}
float crest(float n){n=(n-.5)*4.2;return 1.12-min(1.12,sqrt(n*n+.03));}
vec3 galaxy(vec2 v,float seed,float texel){
float size=length(v)/texel;
float coil=log(length(v)+14.),bearing=atan(v.y,v.x)+2.3*coil;
vec2 dir=vec2(cos(bearing),sin(bearing));
float a=textureLod(puff,vec3(dir*.17,coil*.45+seed),0.).r-.5,b=textureLod(puff,vec3(dir*.17+.31,coil*.45+seed),0.).r-.5;
bearing+=.95*a;coil+=.30*b;
dir=vec2(cos(bearing),sin(bearing));
float arm=.5+.5*cos(3.*bearing+5.*b);
float c=textureLod(puff,vec3(dir*.52,coil*.42+seed),0.).r,e=textureLod(puff,vec3(dir*.52+.43,coil*.42+seed),0.).r;
bearing+=.40*(c-.5);coil+=.16*(e-.5);
dir=vec2(cos(bearing),sin(bearing));
float f=textureLod(puff,vec3(dir*1.3,coil*.75+seed),0.).r;
bearing+=.16*(f-.5);
dir=vec2(cos(bearing),sin(bearing));
float g=textureLod(puff,vec3(dir*3.2,coil*1.7+seed),0.).r;
float fit=smoothstep(70.,170.,size),finest=smoothstep(170.,420.,size);
return vec3(arm*arm*.8+crest(c)*.6-.62,crest(e)*.45+(crest(f)*.65-.30)*fit-.25,(crest(g)-.5)*finest);
}
vec3 tempest(vec2 off,float which,vec4 eye,out vec4 grain,out vec3 heat){
grain=vec4(0.);heat=vec3(0.);
float r=length(off);
if(r>775.)return vec3(0.);
float speed=turning(r,eye.z);
float round_=atan(off.y,off.x),near_=exp(-sq((r-eye.z*.75)/(eye.z*.33)));
off*=1.+near_*(.085*cos(5.*round_-pulse*.13)+.06*cos(3.*round_-pulse*.085+1.)+.04*cos(8.*round_-pulse*.23+2.));
vec3 sum=vec3(0.);
float texel=skyBox.z*2.*dFdx(st.x),power=0.;
for(int i=0;i<2;i++){
float p=fract(pulse/44.+.5*float(i)+which*.27),t=p-.5,a=-t*speed*eye.w;
float share=smoothstep(.22,.78,1.-abs(2.*p-1.)),seed=.37*float(i)+.19*which;
if(share<=0.)continue;
float cs=cos(a),sn=sin(a);
vec2 v=mat2(cs,sn,-sn,cs)*off;
v*=1.-.055*t*smoothstep(50.,260.,r);
v+=t*26.*(textureLod(detail,v/170.+float(i)*.37,1.).ra-.5)*smoothstep(12.,120.,r);
float loose=smoothstep(90.,230.,r);
v=stir(v,118.,31.+7.*which,(.8+1.9*p)*loose*look.w);
v=stir(v+17.,53.,63.+7.*which,look.w*(1.+2.6*p)*smoothstep(70.,190.,r))-17.;
vec2 uv=v/1560.+.5;
sum+=share*textureLod(tempests,vec2((clamp(uv.x,.001,.999)+which)*.5,uv.y),0.).rgb;
v=stir(v+9.,23.,97.+7.*which,look.w*(1.2+2.8*p)*smoothstep(80.,240.,r))-9.;
float swell=textureLod(puff,vec3(v/21.,seed),max(0.,log2(max(1.,texel*5.))-.5)).r-.5;
float knob=textureLod(puff,vec3(v/6.3,seed+.5),log2(max(1.,texel*14.))).g-.5;
float hot=0.;
if(look.y>0.){
float far_=length(v),group=textureLod(detail,v/430.+seed,0.).r+.35*textureLod(detail,v/130.+seed,0.).a;
float where=smoothstep(eye.z*.7,eye.z*1.1,far_)*(1.-smoothstep(330.,520.,far_));
group=smoothstep(.78,.90,group+.10*exp(-sq((far_-eye.z*1.5)/34.)))*where;
if(group>.01){
vec3 big=cells(v/27.+seed*9.),small=cells(v/6.1+seed*23.);
hot=group*(max(0.,1.-1.5*big.x*big.x)*(.55+.45*big.z)+.42*max(0.,1.-1.6*small.x*small.x));
if(build.x>0.)hot=mix(hot,group*(crowd(v/27.+seed*9.,1.)+.14*crowd(v/6.1+seed*23.,0.)),min(1.,build.x));
}
}
float run=1.;
if(build.x>0.){
float patch_=.62*textureLod(detail,v/640.+seed,0.).g+.38*textureLod(detail,v/230.+seed,0.).r;
run=smoothstep(.34,.50,patch_);
float mound=crowd(v/17.+seed*31.,0.)+.22*crowd(v/6.5+seed*17.,0.);
float level=smoothstep(.45,.52,textureLod(detail,v/900.+seed*3.,0.).b+.22*(patch_-.5))-.5;
heat.yz+=share*vec2(mound*(1.-.80*run),level);
run=mix(1.,.10+1.10*run,build.x);
}
heat.x+=share*hot;
grain+=share*vec4(galaxy(v,seed,texel)*look.x*run,swell*.75+knob*.45);
power+=share*share;
}
grain/=sqrt(max(power,.25));
return sum;
}
float lodOf(float a){return max(0.,a+log2(.2344/cellKm));}
float busy(vec2 w){return wide(w,1250.,.35).r+.45*wide(w,2100.,.1).a;}
void main(){
orient(.5);
patchFrame();
vec2 q=skyBox.xy+(st*2.-1.)*skyBox.zw,w=q-breeze;
vec2 ll=coordinatesAt(patchPoint(q));
float real=textureLod(deck,deckUV(ll,max(.2,cos(ll.y))),1.5).r;
float inside=patchInside(q);
vec2 at=patchUV(q);
float plain=textureLod(high,at,lodOf(6.)).b*inside;
vec4 bend=wide(w,760.,.2),kink=wide(w,190.,.7),fray=wide(w,47.,.4);
vec2 v=w+95.*bend.ra+26.*kink.ra+5.*fray.ra;
vec4 a=wide(w,230.,0.),b=wide(w,83.,.3),e=wide(w+3.*fray.ga,31.,.1);
float cover=opacity*1.75;
float moist=.52+.20*(skyMix.x-.6)+.34*(cover-.95)+1.55*wide(v,1500.,.35).r+.85*wide(v,620.,.6).a+.40*a.r+.30*(real-.25);
#ifdef LAP
moist=.40+.20*(skyMix.x-.6)+.34*(cover-.95)+1.05*wide(v,1500.,.35).r+.70*wide(v,620.,.6).a+.36*a.r+1.25*(real-.24);
#endif
float comb=.5+2.1*wide(v,1900.,.8).r+1.2*wide(w,900.,.15).a;
float windy=smoothstep(.38,.66,comb);
const vec2 along=vec2(.882,.471),cross_=vec2(-.471,.882);
vec2 flow=w+75.*bend.ra+13.*kink.ra+2.*fray.ra;

float dust=.27+.55*e.g+.40*b.g;
float heaps=.40+1.25*a.g+1.15*b.g+.80*b.r+.75*e.g;
float lane=dot(flow,cross_)/17.+1.2*bend.b+.25*kink.b;
float gaps=textureLod(detail,vec2(dot(flow,along)/230.,(floor(lane)+.5)*.137),0.).r-.5;
float streets=smoothstep(.30,.92,.5-.5*cos(6.2831853*lane))*(.88+2.4*gaps+.9*e.g+.5*b.r)+.08;
vec3 ring=cells(v/47.+.8*kink.gb);
float wall=1.-smoothstep(.0,.20+.16*ring.z,ring.y-ring.x);
float honey=wall*(1.02+1.1*b.r+.8*e.g);
float pools=0.,hush=0.;
vec2 pc=floor(v/112.);
for(int i=0;i<9;i++){
vec2 id=pc+vec2(float(i%3-1),float(i/3-1));
vec4 z=pick(id+vec2(19.,57.));
if(z.w>.72)continue;
vec2 off=v-(id+.1+.8*z.xy)*112.;
float size=17.+38.*z.z,r=length(off)*(1.+.5*kink.r)/size;
float side=.55+.45*dot(normalize(off+1e-3),normalize(z.yx-.5));
pools=max(pools,exp(-sq((r-1.)*size/6.5))*side*1.5);
hush=max(hush,1.-smoothstep(.72,1.02,r));
}
pools=max(pools*(.75+1.2*e.g+.6*b.r),(heaps-.12)*(1.-hush)*.8);
float upwind=0.;
for(int i=1;i<=4;i++)upwind=max(upwind,textureLod(high,patchUV(q-along*float(i)*24.),lodOf(5.)).b*patchInside(q-along*float(i)*24.)*(1.-.16*float(i)));
float lee=smoothstep(.55,1.5,upwind-.55*plain);
float bar=smoothstep(.35,.95,.5+.5*sin(dot(flow,along)*.40+1.2*bend.b));

float some=smoothstep(.10,.34,moist),plenty=smoothstep(.40,.68,moist),full=smoothstep(.76,1.02,moist);
float calm=mix(heaps,mix(pools,honey,smoothstep(-.10,.12,wide(w,1050.,.9).r)),plenty);
float combed=streets*(.72+.40*plenty);
float cumulus=mix(dust,mix(calm,combed,windy),smoothstep(.22,.50,moist))*some;
cumulus*=1.-.80*full;

float ridge=textureLod(high,at,lodOf(2.6)).b-textureLod(high,at,lodOf(5.4)).b;
float alpine=smoothstep(.45,1.1,plain)*inside;
float perched=smoothstep(-.12,.62,ridge+.55*b.r+.5*e.g)*(.62+.9*a.g+.5*b.r)*smoothstep(-.05,.35,moist+.12);
cumulus=mix(cumulus,max(cumulus*.35,perched),alpine*.85);
cumulus=skyMix.x*clamp(cumulus,0.,1.)*min(1.15,.45+cover*.55);
cumulus*=smoothstep(.10,.30,cumulus);

vec3 tile_=cells(v/29.+.7*kink.ab);
float deckCells=smoothstep(.015,.20,tile_.y-tile_.x)*(1.02+.5*b.r+.35*e.r)+.10;
float wet=smoothstep(.52-.30*skyMix.y,.92-.30*skyMix.y,moist+.18*b.r);
float sheet_=skyMix.y*wet*mix(deckCells,mix(deckCells,bar*1.05,.75),windy*.6);
sheet_=max(sheet_,min(1.,skyMix.y+.6*skyMix.x)*lee*bar*smoothstep(.12,.40,moist)*.92*step(.3,windy+.4*lee));

float storm_=0.;
if(skyMix.z>0.){
for(int n=0;n<18;n++){
bool giant=n>8;
int i=giant?n-9:n;
float room=giant?330.:104.;
vec2 slide=giant?vec2(61.,-117.):vec2(0.),id=floor((w+slide)/room)+vec2(float(i%3-1),float(i/3-1));
vec4 z=pick(id+(giant?vec2(5.,307.):vec2(211.,37.))),y=pick(id+(giant?vec2(401.,83.):vec2(23.,171.)));
vec2 heart=(id+.08+.84*z.xy)*room-slide,off=w-heart;
float odds=skyMix.z*min(1.,.35+cover*.6)*(giant?1.15:1.55)*smoothstep(-.17,.16,busy(heart));
#ifdef LAP
vec2 there=coordinatesAt(patchPoint(heart+breeze));
odds*=1.5*smoothstep(.22,.55,textureLod(deck,atlas(there),3.).r)*mix(1.,.25,smoothstep(.35,.75,abs(there.y)));
odds*=1.-smoothstep(1.8,3.2,textureLod(high,patchUV(heart+breeze),lodOf(6.)).b);
#endif
float age=sat((odds+.05-z.z)/.15);
if(age<=0.)continue;
float rises=smoothstep(0.,.65,age),spreads=smoothstep(.20,1.,age);
float inner=(giant?mix(13.,23.,y.x):mix(7.,14.,y.x))*mix(.6,1.,rises),outer=max(inner*1.35,(giant?mix(85.,165.,y.y*y.y):mix(20.,44.,y.y))*mix(.35,1.,spreads));
float turn_=-.28+1.1*(y.z-.5),cs=cos(turn_),sn=sin(turn_);
vec2 v=mat2(cs,-sn,sn,cs)*off;
float down=v.x/outer;
v.x-=.36*outer;
float scale_=sqrt(outer/50.);
float slim=y.w*y.w;
float rim=outer-length(v*vec2(mix(.90,.66,slim),mix(1.02,1.75,slim)))+scale_*(26.*b.r+13.*e.r+7.*fray.r)+outer*.55*a.r;
rim*=mix(1.,.20,smoothstep(.15,1.25,down));
float old_=smoothstep(.45,.15,fract(z.w*7.+y.x*3.));
rim*=mix(1.,.24,old_);rises*=1.-.9*old_;
float shield=1.-exp(-max(0.,rim)/13.);
off+=9.*e.ra+5.*fray.ga;
float r=length(off),core=max(0.,1.-r/inner)*rises;
storm_=max(storm_,.5*shield+.5*core*smoothstep(.35,.8,shield));
cumulus=max(cumulus*(1.-.55*skyMix.z*rises*smoothstep(outer*2.,outer*.7,r)),.90*rises*(1.-smoothstep(inner*.9,inner*2.+20.,r))*(.77+.9*e.g));
}
}

if(frontal>0.){
vec2 dir=vec2(.80,-.60),side=vec2(.60,.80);
float run=dot(q,side),f=dot(q-breeze*3.,dir)+run*run*.00042+70.*bend.r+24.*kink.r+6.*fray.r;
f=mod(f+1010.,1900.)-950.;
float edge=smoothstep(-34.,-14.,f+7.*e.r),ahead=1.-smoothstep(70.,250.,f+60.*kink.a);
float band=edge*ahead*frontal;
float folds=.5+.5*sin(f*.085+3.*kink.g+1.5*fray.r);
float bulk=edge*(1.-smoothstep(40.,120.,f+20.*kink.g));
storm_=max(storm_*(1.-band),band*(.15+.17*folds+.30*a.r+.16*bulk));
sheet_=mix(sheet_,.95*max(bulk,ahead*(.35+.6*folds)),band);
float line=exp(-sq((f+6.)/9.));
cumulus=mix(cumulus,.25+.6*bulk,band);
cumulus=max(cumulus,line*frontal*(.95+.8*b.r));
float behind=1.-smoothstep(-60.,-20.,f),rear=smoothstep(-650.,-420.,f);
float open_=smoothstep(-70.,-190.,f)*rear;
cumulus=mix(cumulus,max(honey*1.05,.0)*open_,behind*rear*frontal*(1.-.5*alpine));
sheet_*=1.-behind*rear*frontal*.85;
}
if(ocean>.5){
vec3 best=vec3(0.);
float eyeDeck=0.,calm_=1.;
for(int i=0;i<2;i++){
vec2 off=q-eyes[i].xy;
float r=length(off);
vec4 grain;vec3 heat,t=tempest(off,float(i),eyes[i],grain,heat);
if(t.g>.01){
float outer=smoothstep(22.,85.,r),wild=smoothstep(60.,240.,r);
float relief=grain.x*mix(.062,.068,wild)+grain.y*mix(.066,.070,wild)+grain.z*.036;
t.r+=(relief*outer+mix(.006,.026,wild)*(1.+look.x)*grain.w*smoothstep(10.,50.,r))*smoothstep(.2,.7,t.g);
float veil=1.-smoothstep(.62,.95,t.g),lift=.42*grain.x+.50*grain.y+.26*grain.z;
float deck=smoothstep(.40,.85,t.g)*smoothstep(eyes[i].z*.9,eyes[i].z*1.7,r)*build.x;
t.r+=deck*(.062*heat.y+.060*heat.z);
t.g=sat(t.g+deck*(.16*heat.y-.05));
float hot=heat.x*look.y*smoothstep(.15,.6,t.g);
t.g=max(t.g,min(1.,1.5*hot));t.r+=hot*build.y/17.*mix(1.,smoothstep(.45,.85,t.g),min(1.,build.x));
t.g=sat(t.g+lift*outer*t.g*mix(.52,.95,veil));
}
t.g*=mix(1.,smoothstep(.20,.42,t.r),1.-smoothstep(45.,90.,r));
if(r<60.){
float turn=atan(off.y,off.x)-pulse*.05-r*.085;
vec2 arm=vec2(cos(turn),sin(turn));
float curl=textureLod(puff,vec3(arm*(.12+r*.011),r*.021),0.).r*.6+textureLod(puff,vec3(arm*(.3+r*.03),r*.05+.4),0.).r*.4;
eyeDeck=max(eyeDeck,(.35+.65*t.b)*smoothstep(.35,.60,curl)*.85*(1.-smoothstep(34.,58.,r)));
}
t.b*=smoothstep(38.,58.,r);
best=max(best,t);
calm_*=mix(1.,smoothstep(330.,900.,r),.78);
}
float trade=cumulus*calm_*(1.-.8*smoothstep(.1,.5,best.g));
gl_FragColor=vec4(sat(max(trade,best.b*.85*(1.-smoothstep(.12,.4,best.g)))),best.r*.85,sat(max(eyeDeck*.95,sheet_*.9*calm_*(1.-smoothstep(.05,.4,best.g)))),best.g);
return;
}
gl_FragColor=vec4(sat(cumulus),plain/plainTop,sat(sheet_)*.90,sat(storm_));
}`,ci=`
uniform float veils;
uniform sampler2D veilmap;
float shake=.5;
vec4 strewn(vec2 c){return texelFetch(lattice,ivec2(c)&511,0);}
vec2 veilAt(vec2 q,float foot,bool fine){
vec2 w=q-breeze*2.2,home=floor(w/640.);
float ice=0.,bright=0.;
for(int i=0;i<9;i++){
vec2 id=home+vec2(float(i%3-1),float(i/3-1));
vec4 r=strewn(id+vec2(301.,17.));
if(r.w>veils*1.25)continue;
float half_=mix(230.,430.,r.z*r.z);
vec2 off=w-(id+.12+.76*r.xy)*640.;
if(dot(off,off)>half_*half_*1.7)continue;
vec4 y=strewn(id.yx+vec2(89.,241.));
float a=.35+1.5*(textureLod(detail,(id+.5)/23.,0.).r-.5)+.8*(y.x-.5),cs=cos(a),sn=sin(a);
vec2 flip=vec2(y.y>.5?1.:-1.,y.w>.5?1.:-1.);
vec2 bend=textureLod(detail,off/690.+y.xw,2.).ra-.5;
vec2 v=flip*(mat2(cs,-sn,sn,cs)*(off+34.*bend))/half_;
if(max(abs(v.x),abs(v.y))>=.995)continue;
float k=floor(y.z*7.999);
vec2 uv=(vec2(mod(k,4.),floor(k*.25))+clamp(v*.5+.5,.004,.996))*vec2(.25,.5);
vec3 t=textureLod(veilmap,uv,log2(max(1.,foot*320./half_))).rgb;
float ice_=t.r;
if(fine&&ice_>.008&&foot<.9){
vec2 two=t.gb*2.-1.,k_=v*half_;
float lean_=clamp(.5*two.y/max(.35,1.+two.x),-.6,.6);
vec4 slow=textureLod(detail,k_/vec2(420.,300.)+y.xz,5.),quick=textureLod(detail,k_/vec2(190.,90.)+y.zw,4.6);
vec4 fray=textureLod(detail,k_/vec2(64.,27.)+y.xz,max(1.6,log2(max(1.,foot*19.))));
float over=k_.y+25.*(slow.r-.5)+6.*(quick.g-.5)+(.4+3.4*smoothstep(.45,.75,quick.r))*(fray.r-.5);
vec2 along=mat2(cs,sn,-sn,cs)*(flip*vec2(1.,lean_));
vec4 n1=textureLod(detail,vec2(k_.x/170.,over/15.)+y.wx,log2(max(1.,foot*34.)));
vec4 n2=textureLod(detail,vec2(k_.x/83.,over/6.1)+y.yz,log2(max(1.,foot*84.)));
vec4 n3=textureLod(detail,vec2(k_.x/37.,over/2.7)+y.xy,log2(max(1.,foot*190.)));
float show=1.-smoothstep(.45,1.1,foot);
float broad_=(n1.r-.5)*2.5,thin=((n2.a-.5)*1.7+(n2.r-.5)*1.+(n3.r-.5)*1.05)*(1.-smoothstep(.16,.5,foot));
vec4 tuft=textureLod(detail,w/53.+.6,log2(max(1.,foot*10.)));
float gap=(tuft.r-.5)*1.7+(tuft.a-.5)*.8+(fray.a-.5)*1.1;
float hair=clamp((broad_+thin)*mix(.55,1.15,smoothstep(.35,.65,slow.g))+gap,-1.1,2.2)*show;
float rows_=smoothstep(.50,.80,textureLod(detail,w/290.+.35,0.).r+.5*(tuft.g-.5))*(1.-smoothstep(.12,.34,foot));
if(rows_>0.){
float cell=textureLod(puff,lean2*vec3(w+2.*(tuft.gr-.5),4.)/9.5,log2(max(1.,foot*12.))).g,line=.5+.5*sin(dot(w,along)*2.6+6.*tuft.g+2.*cell);
hair=mix(hair,clamp((cell-.50)*2.6+(line-.5)*.8+.3*broad_,-.9,1.2),rows_*.75);
}
ice_=max(0.,ice_*(1.+.95*hair)+hair*.09*smoothstep(.0,.12,ice_));
}
ice=ice+ice_-ice*ice_*.5;
bright=max(bright,ice_);
}
if(ocean>.5)ice*=smoothstep(380.,760.,min(length(q-eyes[0].xy),length(q-eyes[1].xy)));
return vec2(ice,bright);
}
`,fs=ci+`
varying vec2 st;
uniform vec4 sunPatch;
uniform vec2 sunShip;
void main(){
vec2 q=shadeBox.xy+(st*2.-1.)*shadeBox.zw;
vec3 sun_=sunFrom(q,sunPatch,sunShip);
float rise=max(.055,sun_.z);
vec2 slant=slantOf(sun_);
float grain_=shadeBox.z/768.,rough_=clamp(1.+.8*log2(grain_/.46),1.,2.2),soft_=clamp(grain_*.48,.22,1.1);
float foot_=ocean>.5||mist>0.?.15:max(.15,baseOf(weatherAt(q,2.))-.55);
float all_=0.,mid=0.,top=0.,was=foot_;
vec2 cell_=2.*shadeBox.zw/1536.;
float shift_=(texelFetch(lattice,ivec2(floor(q/cell_+.5))&511,0).b-.5)*.29*smoothstep(.45,.12,sun_.z)*(1.-step(.5,ocean));
if(opacity>0.&&sun_.z>-.02)for(int i=1;i<=40;i++){
float x=float(i)/40.,h=foot_+(i<28?.145*float(i):4.06+(roof-.4-foot_-4.06)*(float(i)-28.)/12.);
float km=.5*(h+was)+shift_*min(1.,(h-was)*7.),slab=h-was;
was=h;
vec2 p=q+slant*km;
vec4 w=weatherAt(p,rough_);
if(km>lidOf(w))continue;
vec2 c=cloudAt(vec3(p,km),w,soft_,false);
float depth=max(0.,c.x-.10)*c.y*slab/max(rise,.22)*.62;
all_+=depth;
if(km>2.)mid+=depth;
if(km>4.)top+=depth;
}
if(sun_.z>.03&&veils>0.)all_+=.36*veilAt(q+slant*10.1,2.,false).x;
float hidden=0.,away=cellKm>1.?1.7:.6;
vec2 ahead=normalize(sun_.xy+1e-5);
float climb=max(-.02,sun_.z)/sqrt(max(.03,1.-sun_.z*sun_.z));
if(ocean>.5)away*=1.+.115*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
if(ocean>.5)for(int i=0;i<44;i++){
vec4 w=weatherAt(q+ahead*away,log2(max(1.,away*.10)));
hidden=max(hidden,w.g-9.*(1.-smoothstep(.40,.85,w.a))-away*climb-away*away/12742.);
away*=1.115;
}else for(int i=0;i<22;i++){
vec2 p=q+ahead*away;
hidden=max(hidden,textureLod(high,patchUV(p),log2(max(1.,away*.0234/cellKm))).b*rise3d*patchInside(p)-away*climb-away*away/12742.);
away*=1.26;
}
gl_FragColor=vec4(exp(-vec3(all_,mid,top)),hidden/(ocean>.5?20.:ridgeTop));
}`,no=1536,si=12,ms=`
varying vec2 st;
uniform vec4 capBox;
uniform float crown[16];
float crownOf(vec2 p,mat2 aim,float moist,float plot,float need,float salt,float room){
if(plot*.49*grown(moist,need)<plot*.07)return -1.;
float top=-1.;
float slack=skyMix.z>0.&&weatherAt(here,4.5).a>.001?.16:0.;
for(int k=0;k<4;k++){
vec2 v=p+room*vec2(k<2?-1.:1.,(k&1)<1?-1.:1.);
float row=floor(v.y/plot),slide=texelFetch(lattice,ivec2(row+salt,salt)&511,0).g*plot*7.;
vec2 id=vec2(floor((v.x+slide)/plot),row),at=vec2(p.x+slide,p.y)-id*plot;
vec4 z=texelFetch(lattice,ivec2(id+salt)&511,0);
vec2 home=(at-.5*plot)*aim;
float m=min(weatherAt(here-home,0.).r,wetHere+.10)+slack;
float s=plot*.49*mix(.42,1.,z.x*z.x*(.6+.4*z.x)+.55*smoothstep(.40,.90,m))*grown(m,need+.24*z.w);
s=min(s,plot*.49);
if(s<plot*.07)continue;
vec2 off=at-.5*plot-(z.yz-.5)*(plot-2.*s);
if(length(off)-.96*s>room*1.42)continue;
vec4 y=texelFetch(lattice,ivec2(id.yx+salt*3.+91.)&511,0);
float form=y.z>.90?12.+step(.95,y.z):floor(min(11.99,12.*mix(y.w,plot*(.030+.050*z.x),.50)));
top=max(top,s*crown[int(form)]+.06);
}
return top;
}
void main(){
vec2 q=capBox.xy+(st*2.-1.)*capBox.zw;
float half_=capBox.z/1536.;
vec4 w=weatherAt(q,0.);
float base=baseOf(w),top=-1.,low=40.;
float moistest=max(w.r,weatherAt(q,3.5).r*1.3+.08);
here=q;wetHere=w.r;
if(moistest>.02&&(ocean<.5||w.a<.97)){
float room=half_*1.7+.45;
vec2 s=q-breeze-vec2((base+.6)*.35,0.);
vec2 plan=s+vec2(5.5,-3.)*sin(s.yx*vec2(.071,.063)+vec2(0.,1.7))+vec2(3.1,2.6)*sin(s.yx*vec2(-.029,.037)+s.xy*.021);
const mat2 t0=mat2(.788,.616,-.616,.788),t1=mat2(.921,-.390,.390,.921),t2=mat2(.545,-.839,.839,.545);
float up_=crownOf(t2*plan,t2,moistest,plots.z,.03,83.,room);
up_=max(up_,crownOf(t1*plan,t1,moistest,plots.y,.12,47.,room));
if(moistest>.38)up_=max(up_,crownOf(t0*plan,t0,moistest,plots.x,.38,11.,room+.5));
float rich=smoothstep(.12,.56,w.r);
if(rich>.16)up_=max(up_,.55+1.75*rich*rich);
if(up_>0.){top=base+up_+.05;low=base-.06;}
}
if(w.b>.02){top=max(top,base+.64);low=min(low,base-.32);}
if(ocean>.5){if(w.a>.02){top=max(top,w.g+1.3);low=w.a>.70?0.:min(low,max(0.,w.g-4.6));}}
else if(w.a>.03){top=w.a>.47?12.45:11.5;low=min(low,w.a>.47?base-.06:7.);}
if(skyMix.w>.9){top=max(top,8.4);low=min(low,5.);}
if(mist>0.){top=max(top,fogOf(w)+.15);low=0.;}
gl_FragColor=vec4(top,low,0.,1.);
}`,ds=`
uniform sampler2D cap;
void main(){
vec2 v=vec2(-1.,40.);ivec2 from=ivec2(gl_FragCoord.xy)*12;
for(int j=0;j<12;j++)for(int i=0;i<12;i++){vec2 c=texelFetch(cap,from+ivec2(i,j),0).rg;v=vec2(max(v.x,c.x),min(v.y,c.y));}
gl_FragColor=vec4(v,0.,1.);
}`,us=ci+`
uniform vec2 sunShip;
uniform highp sampler2D cap,capFar;
uniform vec4 capBox;
uniform vec4 sunPatch;
uniform float rays;
uniform float mapPulse,beat;
float lobe(float mu,float g){return (1.-g*g)/pow(1.+g*g-2.*g*mu,1.5);}
vec2 ripples(vec2 q,float foot){
vec2 w=q-breeze*1.3;
vec4 bend=textureLod(detail,w/170.,0.);
float where_=smoothstep(.50,.74,textureLod(detail,w/420.+.2,0.).r*.62+bend.a*.45-.03+.10*opacity);
if(where_<=0.)return vec2(0.);
float lod=log2(max(1.,foot*8.));
vec2 p=turn*(w+9.*(bend.ra-.5));
float cells=textureLod(puff,lean1*vec3(p*vec2(1.,1.7),3.)/15.,lod).g;
float wave=.5+.5*sin(p.y*2.35+4.*bend.g);
wave=mix(.5,wave,1.-smoothstep(.35,1.1,foot));
float veil=textureLod(puff,lean2*vec3(p*vec2(1.,1.35),7.)/47.,max(0.,lod-1.6)).r;
float s=veil*.62+cells*.34+.13*wave+.40*(where_-1.);
return vec2(.72*smoothstep(.46,1.02,s),s);
}
void main(){
orient(acos(1./R)+.355);
horizon=sqrt(R*R-1.);
vec3 d=normalize(ray);
float b=-R*dot(up,d),gap=b-horizon,disc=b*b-R*R;
beamAngle=.5*(length(dFdx(d))+length(dFdy(d)))/rays;
gl_FragColor=vec4(0.);
float topKm=roof;
float far=disc+sq(1.+topKm/6371.);
if(opacity<=0.||b<=0.||far<=0.)return;
float mu=sqrt(max(0.,disc+1.));
patchFrame();
float stop=1e5;
if(gap>0.){
vec3 n=R*up+(b-mu)*d;
stop=(b-mu-meetGround(n,d,mu))*6371.;
}
float rootFar=sqrt(far),t0=(b-rootFar)*6371.,t1=min(stop,(b+rootFar)*6371.);
if(t1<=t0)return;
vec3 middle=normalize(R*up+(b-.6*rootFar)*d);
float cosine=dot(middle,sun);
vec3 toSun=vec3(sunPatch.xy,max(cosine,.02));
toSun/=max(1e-3,length(toSun));
float mus=dot(d,sun);
vec3 phase=vec3(mix(1.,.72*lobe(mus,.62)+.28*lobe(mus,-.22),.62),mix(1.,lobe(mus,.30),.5),1.);
float day=smoothstep(-.09,.13,cosine);
float night=1.-smoothstep(-.19,.015,cosine);
vec3 skyAbove=mix(skylight(cosine)*vec3(.66,.60,.56),vec3(.235,.325,.470),smoothstep(0.,.22,cosine));
vec3 colour=vec3(0.);
float clear=1.;
float tHigh=-1.,tMid=-1.;
vec4 midSheet=vec4(0.);
if(beat>0.)shake=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+beat);
if(veils>0.){
float x=disc+sq(1.+10.1/6371.);
if(x>0.){
tHigh=(b-sqrt(x))*6371.;
if(tHigh<stop){
vec3 p=R*up+tHigh/6371.*d;
float foot=tHigh*beamAngle;
vec2 v=veilAt(patchPlace(p),foot,true);
if(v.x>.002){
float mu_=max(.24,dot(-d,normalize(p)));
float c=1.-exp(-v.x*(.75+.75*v.x)/mu_);
vec3 ice=skyAbove*1.12+vec3(.74,.755,.77)*sunbeam(10.1,cosine)*day*(.74+.10*v.y+.20*min(2.2,lobe(mus,.62)));
ice+=vec3(.080,.108,.165)*night;
c*=mix(.45,1.,smoothstep(-.16,.05,cosine));
colour+=ice*c;clear*=1.-c;
}
}
}
}
if(skyMix.w>.9){
float x;
x=disc+sq(1.+5.3/6371.);
if(x>0.){
tMid=(b-sqrt(x))*6371.;
if(tMid<stop){
vec3 p=R*up+tMid/6371.*d;
vec2 q=patchPlace(p);
float foot=tMid*beamAngle;
vec2 c=ripples(q,foot);
if(c.x>.003){
float lit=c.y-ripples(q+toSun.xy*.75,foot).y;
vec3 tone=skyAbove+vec3(.90,.88,.85)*sunbeam(5.3,cosine)*day*clamp(.74+1.5*lit,.25,1.15);
tone+=vec3(.036,.050,.080)*night;
midSheet=vec4(tone,c.x*skyMix.w*.80*min(1.,.4+opacity));
}
}
}
}
vec2 pixel=floor(gl_FragCoord.xy);
float dither=fract(52.9829189*fract(dot(pixel,vec2(.06711056,.00583715)))+beat);
if(ocean>.5&&pulse!=mapPulse){
vec2 q=patchPlace(R*up+t0/6371.*d);
float km=14.;
for(int i=0;i<2;i++){
q=patchPlace(R*up+max(0.,b-sqrt(max(0.,disc+sq(1.+km/6371.))))*d);
vec4 w=weatherAt(q,1.5);
km=mix(1.6,w.g,smoothstep(.05,.3,w.a));
}
vec4 eye=length(q-eyes[0].xy)<length(q-eyes[1].xy)?eyes[0]:eyes[1];
q-=eye.xy;
carry=(pulse-mapPulse)/44.*eye.w*turning(length(q),eye.z)*vec2(q.y,-q.x);
}
float t=t0;
bool dense=false;
float touch=-1.,leap=0.,creep=0.;
float square=2.*capBox.z/1536.;
vec2 go=vec2(dot(d,patchE),dot(d,patchN))/square,way=vec2(go.x>0.?1.:0.,go.y>0.?1.:0.);
go+=vec2(go.x<0.?-1e-5:1e-5,go.y<0.?-1e-5:1e-5);
vec3 partA=vec3(0.),partB=vec3(0.),partC=vec3(0.);
int slot=0;
float behind=clear;
for(int i=0;i<150;i++){
if(t>=t1||clear<.02)break;
float s,h;vec2 q;
if(!dense&&t>=touch){
for(int k=0;k<7;k++){
s=b-t/6371.;h=6371.*(sqrt(max(0.,s*s-disc))-1.);
q=patchPlace(R*up+t/6371.*d);
vec2 at=(q+carry-capBox.xy+capBox.zw)/square;
if(t>=t1||min(at.x,at.y)<=1.||max(at.x,at.y)>=1535.)break;
vec2 far_=((floor(at/12.)+way)*12.-at)/go;
float e=min(far_.x,far_.y)+.24*square,fall=s/max(.9,1.+h/6371.),h1=h-fall*e+e*e/12742.;
vec2 span=texelFetch(capFar,ivec2(at/12.),0).rg;
if(min(h,h1)<=span.x&&max(h,h1)>=span.y){
float drop=(h-span.x)/max(.05,s);
if(s>.05&&drop>.4)e=drop*.98;
else{
far_=((floor(at)+way)-at)/go;
e=min(far_.x,far_.y)+.02*square;h1=h-fall*e;
span=texelFetch(cap,ivec2(at),0).rg;
if(min(h,h1)<=span.x&&max(h,h1)>=span.y)break;
}
}
t+=e;
}
if(t>=t1)break;
}
s=b-t/6371.;h=6371.*(sqrt(max(0.,s*s-disc))-1.);
if(s<0.&&h>4.)break;
if(midSheet.a>0.&&t>=tMid){
colour+=clear*midSheet.rgb*midSheet.a;clear*=1.-midSheet.a;midSheet.a=0.;
}
float slope=max(.02,abs(s)),lean=sqrt(max(.02,1.-slope*slope)),foot=max(.05,t*beamAngle);
q=patchPlace(R*up+t/6371.*d);
vec4 w=weatherAt(q,log2(max(ocean>.5?1.16:1.,foot*(ocean>.5?1.6:1.1))));
float lid=lidOf(w);
float fineStep=max(.075,foot*.45)*(1.+3.2*(1.-clear));
vec2 c=vec2(-9.,0.);
if(h<=lid)c=cloudAt(vec3(q,h),w,foot,true);
if(c.x<=.004){
if(t<touch)leap=max(fineStep,creep);
else if(h>lid)leap=max(.18+foot,min((h-lid)/slope,max(lid>0.?2.2:3.4,foot*5.)/lean+max(0.,h-roof)/slope));
else leap=dense?fineStep*1.3:max(max(.24,foot*1.1),-.70*c.x);
t+=leap;
if(dense&&slot<2&&(slot<1?partA.x:partB.x)>.04)slot++;
dense=false;
continue;
}
if(!dense&&t>touch+.02){
dense=true;touch=t+fineStep;
float back=max(max(.26,foot*1.2),ocean>.5?min(leap,1.4):0.);
creep=back/(ocean>.5?8.:5.);
t=max(t-back-fineStep*dither,t0);
continue;
}
dense=true;
float amount=c.x*c.y,alpha=1.-exp(-amount*fineStep),share=clear*alpha;
vec3 more=share*vec3(1.,t,amount);
if(slot<1)partA+=more;else if(slot<2)partB+=more;else partC+=more;
clear*=1.-alpha;
if(slot<2&&clear<(slot<1?.60:.22)*behind)slot++;
t+=fineStep;
}
float most_=max(partA.x,max(partB.x,partC.x)),faint=0.;
if(partA.x<.05*step(.15,most_)){faint+=partA.x;partA=vec3(0.);}
if(partB.x<.05*step(.15,most_)){faint+=partB.x;partB=vec3(0.);}
if(partC.x<.05*step(.15,most_)){faint+=partC.x;partC=vec3(0.);}
faint=1.+faint/max(1e-3,partA.x+partB.x+partC.x);
for(int n=0;n<3;n++){
vec3 part=(n<1?partA:n<2?partB:partC)*faint;
float share=part.x;
if(share<.006)continue;
t=part.y/share;
float amount=part.z/share,s=b-t/6371.,h=6371.*(sqrt(max(0.,s*s-disc))-1.),foot=max(.05,t*beamAngle);
vec3 p=R*up+t/6371.*d;
vec2 q=patchPlace(p);
vec4 w=weatherAt(q,log2(max(ocean>.5?1.16:1.,foot*(ocean>.5?1.6:1.1))));
float lid=lidOf(w);
vec3 a=vec3(q,h);
float depth=0.,reach=.13,was=0.,own=0.,next=0.;
if(ocean>.5&&build.z>0.&&abs(h-w.g)<1.5){
float solid_=build.z*smoothstep(.25,.8,w.a);
proudSeen=smoothstep(.05,.95,w.g-weatherAt(q,4.3).g);
own=skinOf(a,foot,proudSeen)*solid_;
next=n<2?skinOf(a+toSun*.62,foot*1.4,proudSeen)*solid_:own;
}
for(int j=0;j<6;j++){
bool above=j>4;
vec3 at=above?a+vec3(0.,0.,.55):a+toSun*(was+reach)*.5;
vec4 v=j<3||above?w:weatherAt(at.xy,1.);
if(!above&&(at.z>roof||depth>14.))continue;
sameSkin=true;skinSeen=above||j<1?own:j<2?mix(own,next,.4):j<3?next:.4*next;
vec2 e=at.z>lidOf(v)&&!above?vec2(0.):cloudAt(at,v,above?max(.6,foot):j<2?foot:max(.6,foot+reach*.2),j<2);
sameSkin=false;
if(above)own=e.x;
else depth+=max(0.,e.x)*e.y*(reach-was);
was=reach;reach*=2.7;
}
float fold=exp(-1.15*max(0.,own));
float lit=ocean>.5?.66*exp(-depth*.80)*phase.x+.36*exp(-depth*.22)*phase.y+.20*exp(-depth*.055)
:.56*exp(-depth*.80)*phase.x+.33*exp(-depth*.26)*phase.y+.21*exp(-depth*.085)+.14*exp(-depth*.022);
float crease=.6,ice=0.,moonlit=1.;
if(ocean<.5&&w.a>.03&&h>8.6){
float rim=-13.*log(max(.012,1.-2.*min(w.a,.5))),dome=smoothstep(.52,.70,w.a),step_=max(1.1,foot*1.5);
vec2 to=toSun.xy/max(.12,length(toSun.xy));
float here_=iceRelief(q,foot,rim),there=iceRelief(q+to*step_,foot,rim);
float tilt_=(here_-there)/step_*min(4.,length(toSun.xy)/max(.12,toSun.z));
float deep_=smoothstep(2.,30.,rim);
lit*=mix(clamp(mix(.50,.74,deep_)+1.15*tilt_+.42*here_,.30,1.08)*mix(.60,1.,smoothstep(.06,.50,cosine)),1.,dome);
ice=1.-dome;
moonlit=mix(clamp(.42+.75*here_+1.6*(here_-there)/step_,.10,1.),1.,dome);
}
if(ocean<.5&&foot<1.2){
vec3 v=vec3(a.xy-breeze-vec2(h*.35,0.),h);
crease=sat(1.25*textureLod(puff,lean2*v/5.6+.21,log2(max(1.,foot*17.))).g+.95*textureLod(puff,lean1*v/1.9+.57,log2(max(1.,foot*48.))).g-.62);
crease=mix(crease,.72,h>8.6&&w.a>.03?max(ice,.6):0.);
lit*=mix(.80,1.10,crease);
}
lit*=1.-mix(.26,-.30,smoothstep(.15,.85,mus))*exp(-amount*.55-depth*.5);
if(ocean>.5?cosine<.97:h<7.&&cosine<.75){
float ridge=shadesAt(q+carry).a*(ocean>.5?20.:ridgeTop);
if(ocean<.5)lit*=mix(.10,1.,smoothstep(ridge-.10,ridge+.16,h));
else lit*=mix(1.,mix(.46,1.,smoothstep(ridge-1.5,ridge-.5,h)),min(1.,build.x+.3));
if(h<4.2)lit*=mix(.22,1.,shadesAt(q+carry-slantOf(sunFrom(q,sunPatch,sunShip))*h).b);
}
float inner=lid>0.?sat((h-baseOf(w)+.35)/max(.6,min(lid,9.)-baseOf(w)+.35)):1.;
if(h<fogOf(w)+.1&&mist>0.)inner=.85;
float open_=(.36+.64*inner)*(.62+.38*fold)*mix(.84,1.08,crease);
lit*=.80+.20*fold;
vec3 sunny=vec3(1.34,1.305,1.255)*sunbeam(h,cosine)*day;
vec3 tone=skyAbove*open_*(.62+.38*exp(-amount*.3))+sunny*lit;
if(ocean<.5)tone+=vec3(.060,.066,.060)*sunbeam(0.,cosine)*day*(1.-.65*inner)*max(0.,cosine);
if(ocean>.5&&w.a>.2)tone*=mix(vec3(.93,.955,.98),vec3(.985,.99,1.),smoothstep(.25,.75,w.a))*mix(.86,1.,smoothstep(.80,1.,w.a+.25*(1.-smoothstep(.5,.75,w.a))))*mix(1.,mix(.60,.96,smoothstep(.34,.98,w.a)),look.z);
if(night>.001){
tone+=vec3(.165,.215,.315)*night*(.22+.95*inner)*(.45+.55*fold)*mix(.55,1.2,crease)*moonlit;
if(lamps*mapped>.5&&h<4.){
vec2 ll=coordinatesAt(normalize(p));
tone+=vec3(1.,.72,.46)*night*textureLod(lights,
#ifdef LAP
patchUV(q),2.
#else
projectMap(ll),3.
#endif
).r*.34*(1.-.6*inner);
}
}
colour+=share*tone;
}
if(midSheet.a>0.){colour+=clear*midSheet.rgb*midSheet.a;clear*=1.-midSheet.a;}
float cover=1.-clear;
if(cover<.003)return;
vec3 excess=max(vec3(0.),colour/cover-.84);
colour-=cover*excess*excess/(excess+.22);
gl_FragColor=vec4(colour,cover);
}`,hs=`
uniform sampler2D quarters,history;
uniform mat4 past,shift;
uniform vec4 phases;
uniform vec2 jitter;
uniform vec3 eyeAt;
uniform vec4 flat_;
varying vec2 st;
vec4 earlier(vec2 uv){
vec2 size=flat_.xy,at=uv*size,cell=floor(at-.5),f=at-.5-cell;
vec4 soft_=vec4(0.),lo=vec4(1e3),hi=vec4(-1e3);float total=0.,whole=1.;
for(int i=0;i<4;i++){
vec2 o=vec2(float(i&1),float(i>>1)),id=cell+o;
vec4 c=any(lessThan(id,vec2(0.)))||any(greaterThanEqual(id,size))?vec4(-1.):texelFetch(history,ivec2(id),0);
if(c.a<0.){whole=0.;continue;}
float t=abs(1.-o.x-f.x)*abs(1.-o.y-f.y);
soft_+=t*c;total+=t;lo=min(lo,c);hi=max(hi,c);
}
if(whole<.5)return total>.2?soft_/total:vec4(-1.);
vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2;
vec2 a=(cell-.5)/size,m=(cell+.5+w2/w12)/size,z=(cell+2.5)/size;
vec4 sum=w12.x*w12.y*texture2D(history,m);float k=w12.x*w12.y;
vec4 c=texture2D(history,vec2(m.x,a.y));if(c.a>=0.){sum+=w12.x*w0.y*c;k+=w12.x*w0.y;}
c=texture2D(history,vec2(a.x,m.y));if(c.a>=0.){sum+=w0.x*w12.y*c;k+=w0.x*w12.y;}
c=texture2D(history,vec2(z.x,m.y));if(c.a>=0.){sum+=w3.x*w12.y*c;k+=w3.x*w12.y;}
c=texture2D(history,vec2(m.x,z.y));if(c.a>=0.){sum+=w12.x*w3.y*c;k+=w12.x*w3.y;}
vec4 room=.35*(hi-lo);
return clamp(sum/k,max(vec4(0.),lo-room),hi+room);
}
void main(){
vec2 full=floor(gl_FragCoord.xy);
vec4 d4=shift*vec4(st*2.-1.,1.,1.);
vec3 d=normalize(d4.xyz);
float b=-dot(eyeAt,d),c=dot(eyeAt,eyeAt),km=flat_.z;
if(b<=0.||b*b-c+sq(1.+roof/6371.)<=0.){gl_FragColor=vec4(0.);return;}
float wide=phases.x;
vec2 mid_=(full+.5)/wide-jitter,cell=floor(mid_);
ivec2 last=textureSize(quarters,0)-1;
vec4 fresh=vec4(0.),wide_=vec4(0.),lo=vec4(1e3),hi=vec4(-1e3);float sure=0.,total=0.;
for(int i=0;i<9;i++){
vec2 id=cell+vec2(float(i%3-1),float(i/3-1));
if(any(lessThan(id,vec2(0.)))||any(greaterThan(id,vec2(last))))continue;
vec4 t=texelFetch(quarters,ivec2(id),0);
if(t.a<0.)continue;
vec2 gone=id+.5-mid_,near_=abs(gone)*wide;
float w=max(0.,1.-near_.x)*max(0.,1.-near_.y);w=min(1.,1.9*w);float v=exp(-2.4*dot(gone,gone));
fresh+=w*t;sure+=w;wide_+=v*t;total+=v;
lo=min(lo,t);hi=max(hi,t);
}
vec4 was=vec4(-1.);
vec2 at=vec2(0.);
if(phases.y<.5){
vec3 place;
for(int i=0;i<3;i++){
float top=1.+km/6371.;
place=eyeAt+max(0.,b-sqrt(max(0.,b*b-c+top*top)))*d;
if(i>1||place.z<.2)break;
vec4 w=weatherAt(joinPlace(place),1.5);
km=ocean>.5?mix(1.6,w.g,smoothstep(.05,.3,w.a)):w.a>.05?mix(3.,10.6,smoothstep(.05,.22,w.a)):baseOf(w)+1.6*w.r;
}
if(ocean>.5&&place.z>.2){
vec2 q=place.xy/place.z*6371.;
vec4 eye=length(q-eyes[0].xy)<length(q-eyes[1].xy)?eyes[0]:eyes[1];
vec2 off=q-eye.xy;float r=length(off);
if(r<900.)place.xy+=phases.z*eye.w/44.*turning(r,eye.z)*vec2(off.y,-off.x)/6371.*place.z;
}
vec4 at4=past*vec4(place,1.);
at=at4.xy/max(1e-6,at4.w)*.5+.5;
if(at4.w>0.)was=earlier(at);
}
if(was.a<0.){
gl_FragColor=total>0.?wide_/total:vec4(0.,0.,0.,-1.);
return;
}
if(total<=0.){gl_FragColor=length(at*flat_.xy-full-.5)>5.?vec4(-1.):was;return;}
vec4 room=(hi-lo)*.15+.012;
float moved=length(at*flat_.xy-full-.5),hurry=smoothstep(5.,18.,moved);
was=mix(was,clamp(was,lo-room,hi+room),mix(.08,1.,smoothstep(3.,9.,moved)));
vec4 now_=sure>0.?fresh/sure:was;
gl_FragColor=mix(mix(was,now_,min(1.,sure)*phases.w),wide_/total,hurry);
}`,ps=`precision highp float;precision highp int;
in vec2 st;out vec4 color;uniform float layer;
uvec3 mixed(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 dice(ivec3 c,int n,uint k){c=((c%n)+n)%n;return vec3(mixed(uvec3(c)+uvec3(k,k*7u,k*13u)))/4294967295.;}
float round_(vec3 p,int n,uint k){
p*=float(n);ivec3 c=ivec3(floor(p));vec3 f=fract(p);float best=9.;
for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec3 o=ivec3(x,y,z);vec3 v=vec3(o)+dice(c+o,n,k)-f;best=min(best,dot(v,v));}
return 1.-min(1.,sqrt(best));
}
float soft(vec3 p,int n,uint k){
p*=float(n);ivec3 c=ivec3(floor(p));vec3 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);float s=0.;
for(int i=0;i<8;i++){
ivec3 o=ivec3(i&1,(i>>1)&1,i>>2);vec3 g=dice(c+o,n,k)*2.-1.,w=mix(1.-u,u,vec3(o));
s+=w.x*w.y*w.z*dot(g,f-vec3(o));
}
return s;
}
void main(){
vec3 p=vec3(st,layer);
float w=.58*round_(p,4,1u)+.28*round_(p,8,2u)+.14*round_(p,16,3u);
float s=.60*soft(p,3,4u)+.30*soft(p,6,5u)+.15*soft(p,12,6u);
float g=.55*round_(p,5,7u)+.30*round_(p,10,8u)+.15*round_(p,20,9u);
color=vec4(smoothstep(.14,.86,(w-.30)*1.55+s*.62+.12),smoothstep(.10,.90,(g-.25)*1.9),0.,1.);
}`,fi={mixed:[.6,1,.3,.5],real:[.3,0,.22,.09],towers:[.3,1,.25,.09],flowing:[1,0,1,1]},mi={mixed:[1,3.6,1],real:[0,1,0],towers:[0,1,0],flowing:[0,1,0]},vs={cumulus:[1,.5,0,.12,0,0],layers:[.45,1,0,.25,0,0],storm:[.62,.1,.66,.3,0,0],high:[.35,.2,0,1,0,0],fog:[0,0,0,.45,1,0],front:[.95,.55,0,.35,0,1],sea:[.95,.35,0,.1,0,0],world:[.9,.45,.34,.42,0,0]};function di(r,e,o){if(r!=="natural")return vs[r];let t=e/60,a=(s,i)=>Math.exp(-((((t-s+36)%24-12)/i)**2)),l=o==="june"?1:o==="september"?.6:o==="march"?.45:.15;return[.62+.3*l*a(15,5)+.08*l,.55*(1-.55*l)+.25*a(5,4),.6*Math.max(0,l-.5)*2*a(17.5,2.6),.55,o==="june"?0:.95*a(7,3.2),0]}var So=[12,4,16,12,14,5,1],xs=So.reduce((r,e)=>r+e),rr=["map","alps","sea","lap"],Fo=(r,e)=>r.replace("uniform float close,rise3d,ocean;",`uniform float rise3d;${e==="lap"?`
#define LAP`:""}
#define close ${e==="map"?"0.":"1."}
#define ocean ${e==="sea"?"1.":"0."}`),zo=class{uniforms;maps=[0,1].map(()=>({weather:new Pe(1536,1536,{depthBuffer:!1,generateMipmaps:!0,minFilter:Se,magFilter:$}),far:new Pe(1024,1024,{depthBuffer:!1,generateMipmaps:!0,minFilter:Se,magFilter:$}),shades:new Pe(4608,1536,{depthBuffer:!1,minFilter:$,magFilter:$}),cap:new Pe(no,no,{type:Je,format:vo,depthBuffer:!1,minFilter:Ke,magFilter:Ke}),capFar:new Pe(no/si,no/si,{type:Je,format:vo,depthBuffer:!1,minFilter:Ke,magFilter:Ke})}));job;sheets=[0,1].map(()=>new Pe(4,4,{type:Je,depthBuffer:!1,minFilter:$,magFilter:$}));quarters=new Pe(4,4,{type:Je,minFilter:Ke,magFilter:Ke});last=[];past=new se;get place(){return this.past}seenFrom=0;time=0;count=0;outline;flat=new Me;view=new Me;page;passes;camera=new mt;ready=!1;box;drawn="";share=1;most=525e3;seen="";constructor(e,o,t,a){this.uniforms=Object.assign(e,{weather:{value:this.maps[0].weather.texture},weatherFar:{value:this.maps[0].far.texture},farBox:{value:new ge(0,0,1,1)},shadeFar:{value:new ge(0,0,1,1)},shadeMid:{value:new ge(0,0,1,1)},sunShip:{value:new de},shadeShip:{value:new de},shades:{value:this.maps[0].shades.texture},sheet:{value:this.sheets[0].texture},history:{value:this.sheets[1].texture},jitter:{value:new de},beat:{value:0},skyBox:{value:new ge(0,0,1,1)},shadeBox:{value:new ge(0,0,1,1)},skyMix:{value:new ge},mist:{value:0},frontal:{value:0},pulse:{value:0},mapPulse:{value:0},rays:{value:1},quarters:{value:this.quarters.texture},past:{value:new se},shift:{value:new se},phases:{value:new ge},eyeAt:{value:new G},flat_:{value:new ge},look:{value:new ge(.65,.9,.55,.5)},build:{value:new G(1,2.6,1)},roof:{value:12.5},veils:{value:.55},veilmap:{value:null},tempests:{value:null},eyes:{value:[new ge(0,0,45,2.2),new ge(0,0,24,2.2)]},breeze:{value:new de},sunPatch:{value:new ge(0,0,1,0)},shadeSun:{value:new ge(0,0,1,0)},puff:{value:null},library:{value:null},crown:{value:new Float32Array(16)},cap:{value:null},capFar:{value:null},capBox:{value:new ge(0,0,1,1)}});let l=Object.assign({},this.uniforms,a),s=d=>d==="lap"?l:this.uniforms,i=(d,p)=>new et({uniforms:s(p),depthTest:!1,depthWrite:!1,blending:rt,vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:Fo(o+ii+d,p)}),n=d=>({weather:i(cs,d),cap:i(ms,d),capFar:i(ds,d),shade:i(fs,d),join:i(hs,d),cloud:new et({uniforms:s(d),side:uo,depthWrite:!1,blending:rt,vertexShader:t,fragmentShader:Fo(o+ii+us,d)})});this.passes={alps:n("alps"),sea:n("sea"),lap:n("lap")},this.page=new ue(new xt(2,2),this.passes.alps.weather),this.page.frustumCulled=!1,this.flat.add(this.page),this.box=new ue(new Qa(2,2,2),this.passes.alps.cloud),this.box.frustumCulled=!1,this.view.add(this.box)}noise(e){let t=new wo(96,96,96,{format:vo,depthBuffer:!1}),a=t.texture;a.wrapS=a.wrapT=a.wrapR=Ze,a.minFilter=Se,a.magFilter=$;let l=new st({glslVersion:it,uniforms:{layer:{value:0}},depthTest:!1,depthWrite:!1,blending:rt,vertexShader:"in vec3 position;in vec2 uv;out vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:ps});this.page.material=l;for(let n=0;n<96;n++)l.uniforms.layer.value=(n+.5)/96,a.generateMipmaps=n===95,e.setRenderTarget(t,n),e.render(this.flat,this.camera);l.dispose(),this.uniforms.puff.value=a;let{library:s,crown:i}=ri(e,this.flat,this.page,this.camera,a);this.uniforms.library.value=s,this.uniforms.crown.value=i}draw(e,o,t,a,l,s,i=!1){let n=this.uniforms,d=e.getRenderTarget(),p=e.autoClear;this.ready||(this.noise(e),this.ready=!0);let h=n.region.value.x-n.patchAt.value.x,b=n.region.value.y,c=n.patchAt.value.y,f=Math.cos(b),m=Math.sin(c)*Math.sin(b)+Math.cos(c)*f*Math.cos(h),u=n.lap.value?"lap":n.ocean.value?"sea":"alps",w=u==="lap",k=w?n.lane.value:6371*f*Math.sin(h)/m,A=w?0:6371*(Math.cos(c)*Math.sin(b)-Math.sin(c)*f*Math.cos(h))/m,M=(n.R.value-1)*6371,x=(we,Ce,Re,Fe,F)=>{let qe=32*Re/F,ve=32*Fe/F;we.set(Math.round(k/qe)*qe,Math.round((A+Ce)/ve)*ve,Re,Fe)},y=Math.pow(2,Math.ceil(Math.max(0,Math.log2(M/100)*.55-.02)*2)/2),S=n.sun.value,g=Math.acos(1/n.R.value)+.355,_=S.y*Math.cos(g)+S.z*Math.sin(g),L=S.y*Math.sin(g)-S.z*Math.cos(g);n.sunPatch.value.set(S.x,L,_,0),n.sunShip.value.set(k,A);let C=n.opacity.value>0,z=n.skyMix.value,R=n.breeze.value,E=_<.3?600:260,q=[k%40030/3,A/3,Math.log(M)*60,S.x*900,L*900,_*900,R.x*6,R.y*6,z.x*90,z.y*90,z.z*90,n.frontal.value*90,n.mist.value*90,n.opacity.value*200,n.ocean.value,n.pulse.value*n.ocean.value*8,n.look.value.x*99,n.look.value.y*99,n.look.value.w*99,n.veils.value*120,n.build.value.x*99,n.build.value.y*9],K=[3/14,3/14,1,E/900,E/900,E/900],Q=q.map((we,Ce)=>Math.round(we*(K[Ce]??1))).join(),Y=!s;if(C){let we=n.ocean.value,Ce=we?2048:1536,Re=new ge,Fe=new ge,F=new ge,qe=new ge,ve=new ge,Ae=new ge,Oe=Math.acos(1/n.R.value),ne=w?2500:Math.min(7e3,Math.max(2600,6371*Math.tan(Oe)*1.35+500));x(F,0,ne,ne,1024),x(qe,0,Math.min(ne,6371*Oe*1.15+260),Math.min(ne,6371*Oe*1.15+260),1536),x(Re,430,Math.min(we?1700:1100,640*y),Math.min(we?1600:1e3,640*y),Ce),x(Ae,300,Math.min(780,430*y),Math.min(780,430*y),no),x(Fe,(we?290:190)*y,Math.min(we?1e3:620,(we?420:250)*y),Math.min(we?900:560,(we?370:225)*y),1536),x(ve,(we?420:380)*y,Fe.z*2.7,Fe.w*2.7,1536);let dt=n.skyBox.value,zt=u!==this.drawn||Math.hypot(dt.x-Re.x,dt.y-Re.y)>.12*Re.z||Math.abs(Math.log(dt.z/Re.z))>.12;Y||=zt,Q!==this.seen&&(Y||!this.job)&&(this.seen=Q,this.job={step:0,kind:u,held:{capBox:Ae,skyBox:Re,farBox:F,shadeBox:Fe,shadeMid:ve,shadeFar:qe,sunPatch:n.sunPatch.value.clone(),sunShip:n.sunShip.value.clone(),breeze:R.clone(),pulse:n.pulse.value}},this.maps[1].weather.width!==Ce&&this.maps[1].weather.setSize(Ce,Ce)),this.job&&la.run("weather maps",()=>{do this.strip(e);while(Y&&this.job)})}e.autoClear=!1;let le=e.getDrawingBufferSize(new de),Le=le.x,B=le.y,Ee=Math.max(1,Math.sqrt(Le*B/(this.most*(i?2:this.share)))),me=Math.max(2,Math.ceil(Le/Ee)),$e=Math.max(2,Math.ceil(B/Ee));if(this.sheets[0].width!==Le||this.sheets[0].height!==B){for(let we of this.sheets)we.setSize(Le,B);Y=!0}if((this.quarters.width!==me||this.quarters.height!==$e)&&this.quarters.setSize(me,$e),(this.last.length!==q.length||q.some((we,Ce)=>Math.abs(we-this.last[Ce])>12))&&(Y=!0),this.last=q,C){let we=Math.cos(g),Ce=Math.sin(g),Re=Math.sin(-h),Fe=Math.cos(-h),F=Math.sin(c),qe=Math.cos(c),ve=Math.sin(b),Ae=Math.cos(b),Oe=(wt,Gt,ct)=>new G(wt,Gt*Ce+ct*we,-Gt*we+ct*Ce),ne=w?Oe(0,0,1):Oe(qe*Re,Ae*F-ve*qe*Fe,ve*F+Ae*qe*Fe),dt=w?new G(1,0,0):Oe(Fe,ve*Re,-Ae*Re),zt=new G().crossVectors(ne,dt),Mt=Oe(0,0,n.R.value);a.updateMatrixWorld(),t.updateMatrixWorld();let ut=new se().extractRotation(t.matrixWorldInverse).multiply(new se().extractRotation(a.matrixWorld)).clone().multiply(new se().makeBasis(dt,zt,ne)),Ot=new G(Mt.dot(dt),Mt.dot(zt),Mt.dot(ne)),ea=t.projectionMatrix.clone();n.eyeAt.value.copy(Ot);let ua=ea.clone().multiply(ut);n.shift.value.copy(ut).transpose().multiply(t.projectionMatrixInverse),ua.multiply(new se().makeTranslation(-Ot.x,-Ot.y,-Ot.z)),this.outline||(this.outline=new et({vertexShader:"attribute vec3 offset;void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position+offset,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(0.,0.,0.,-1.);}",side:ot}),Object.assign(this.outline.defaultAttributeValues,{offset:[0,0,0]}));let kt=l.map(wt=>wt.visible),lt=o.overrideMaterial;this.box.quaternion.copy(a.quaternion);let ft=this.passes[u];this.box.material=ft.cloud;let gt=this.quarters;Y&&(this.count=0);let Lt=this.count++,Ba=(.5+Lt*.7548776662466927)%1-.5,Dt=(.5+Lt*.5698402909980532)%1-.5;n.jitter.value.set(Ba,Dt),n.beat.value=this.count*.61803%1,n.rays.value=Ee;let Nt=me*Ee/Le,Ie=$e*Ee/B,ht=t.projectionMatrix.elements;ht[0]/=Nt,ht[4]/=Nt,ht[8]=(ht[8]-1)/Nt+1,ht[1]/=Ie,ht[5]/=Ie,ht[9]=(ht[9]-1)/Ie+1,ht[8]+=Ba*2/me,ht[9]+=Dt*2/$e;for(let wt of l)wt.visible=!1;a.visible=!1,o.overrideMaterial=this.outline,e.setRenderTarget(gt),e.clear(),e.render(o,t),e.getContext().clearBufferfv(6144,0,[0,0,0,-1]),o.overrideMaterial=lt,l.forEach((wt,Gt)=>{wt.visible=kt[Gt]}),a.visible=!0,la.run("clouds",()=>e.render(this.view,t)),n.phases.value.set(Ee,Y?1:0,n.pulse.value-this.time,Lt<Ee*Ee*1.4?.95:Math.min(.85,.16+.05*Ee*Ee)),t.projectionMatrix.copy(ea);let Ea=w?k/6371-this.seenFrom:0,Qe=Math.cos(Ea),Pt=Math.sin(Ea);n.past.value.copy(this.past).multiply(new se().set(Qe,0,Pt,0,0,1,0,0,-Pt,0,Qe,0,0,0,0,1)),this.past.copy(ua),this.time=n.pulse.value,this.seenFrom=w?k/6371:0,n.flat_.value.set(Le,B,n.ocean.value?14:3,0),this.page.material=ft.join,this.sheets.reverse(),n.sheet.value=this.sheets[0].texture,n.history.value=this.sheets[1].texture,e.setRenderTarget(this.sheets[0]),la.run("cloud picture",()=>e.render(this.flat,this.camera))}else e.setRenderTarget(this.sheets[0]),e.getContext().clearBufferfv(6144,0,[0,0,0,0]);e.autoClear=p,e.setRenderTarget(d)}strip(e){let o=this.job,t=this.uniforms,a=this.maps[1],l=0,s=o.step;for(;s>=So[l];)s-=So[l++];let i=l>1,n=l>4,d=So[l],p=l===6?a.capFar:n?a.cap:i?a.shades:l?a.far:a.weather,h={...o.held};l===1&&(h.skyBox=h.farBox),l===3&&(h.shadeBox=h.shadeFar),l===4&&(h.shadeBox=h.shadeMid);let b=Object.entries(h).map(([x,y])=>{let S=t[x].value;return t[x].value=y,[x,S]}),c=[t.weather.value,t.weatherFar.value],f=e.autoClear,m=t.cap.value;i&&(t.weather.value=a.weather.texture,t.weatherFar.value=a.far.texture),l===6&&(t.cap.value=a.cap.texture);let u=Math.round(p.height*s/d),w=Math.round(p.height*(s+1)/d),k=i&&!n?p.width/3:p.width,A=l===3?k*2:l===4?k:0;p.viewport.set(A,0,k,p.height),p.scissorTest=!0,p.scissor.set(A,u,k,w-u),i||(p.texture.generateMipmaps=s===d-1),e.autoClear=!1;let M=this.passes[o.kind];this.page.material=l===6?M.capFar:n?M.cap:i?M.shade:M.weather,e.setRenderTarget(p),e.render(this.flat,this.camera),e.autoClear=f,[t.weather.value,t.weatherFar.value]=c,t.cap.value=m;for(let[x,y]of b)t[x].value=y;++o.step<xs||(this.maps.reverse(),t.weather.value=a.weather.texture,t.weatherFar.value=a.far.texture,t.shades.value=a.shades.texture,t.cap.value=a.cap.texture,t.capFar.value=a.capFar.texture,t.capBox.value=o.held.capBox,t.skyBox.value=o.held.skyBox,t.farBox.value=o.held.farBox,t.shadeBox.value=o.held.shadeBox,t.shadeFar.value=o.held.shadeFar,t.shadeMid.value=o.held.shadeMid,t.shadeSun.value.copy(o.held.sunPatch),t.shadeShip.value.copy(o.held.sunShip),t.mapPulse.value=o.held.pulse,this.drawn=o.kind,this.job=void 0)}prepare(e,o){let t=e.getRenderTarget(),a=[],l=this.passes[o];for(let[s,i]of[["weather",this.maps[0].weather],["cap",this.maps[0].cap],["capFar",this.maps[0].capFar],["shade",this.maps[0].shades],["join",this.sheets[0]],["cloud",this.quarters]]){let n=new Me,d=new ue(s==="cloud"?this.box.geometry:this.page.geometry,l[s]);d.frustumCulled=!1,n.add(d),e.setRenderTarget(i),a.push(e.compileAsync(n,this.camera).then(()=>la.note(s)))}return e.setRenderTarget(t),Promise.all(a)}warm(e){let o=e.getRenderTarget(),t=new Me;for(let a of Object.values(this.passes))for(let l of Object.values(a)){if(a.cloud===this.box.material)break;let s=new ue(this.page.geometry,l);s.frustumCulled=!1,t.add(s)}e.setRenderTarget(this.quarters),e.compileAsync(t,this.camera).catch(()=>{}),e.setRenderTarget(o)}read(e){let o=this.maps[0].weather,{width:t,height:a}=o,l=new Uint8Array(t*a*4);return e.readRenderTargetPixels(o,0,0,t,a,l),{width:t,height:a,data:l}}};var gs=16,ws=`
precision highp float;
uniform sampler2D now,was;
uniform mat4 aim,back,backSky;
uniform mat3 ground_;
uniform vec4 eyes[2];
uniform vec3 up,windStep;
uniform vec2 nudge,grid;
uniform float R,lift,share,stormTime,fresh,steady;
varying vec2 st;
TURNING
float calm(vec3 c){return 1./(1.+max(c.r,max(c.g,c.b)));}
void main(){
ivec2 px=ivec2(gl_FragCoord.xy),last=ivec2(grid)-1;
vec2 size=vec2(textureSize(was,0)),ratio=size/grid,mid_=gl_FragCoord.xy/ratio-nudge;
ivec2 cell_=ivec2(floor(mid_));
vec3 sum=vec3(0.),mean=vec3(0.),square=vec3(0.),lo=vec3(1e3),hi=vec3(-1e3);
float total=0.,n=0.,best=-1.,km=0.,low=1e3,top_=-1.;
for(int i=0;i<9;i++){
ivec2 o=ivec2(i%3-1,i/3-1),id=cell_+o;
if(any(lessThan(id,ivec2(0)))||any(greaterThan(id,last)))continue;
vec4 t=texelFetch(now,id,0);
if(t.a<0.)continue;
vec2 off=(vec2(id)+.5-mid_)*ratio;
float w=exp(-3.2*dot(off,off));
if(w>best){best=w;km=t.a;}
float k=w*calm(t.rgb);
sum+=k*t.rgb;total+=k;
mean+=t.rgb;square+=t.rgb*t.rgb;n++;
low=min(low,t.a);top_=max(top_,t.a);
lo=min(lo,t.rgb);hi=max(hi,t.rgb);
}
if(n<1.){gl_FragColor=fresh<.5&&steady>.5?texelFetch(was,px,0):vec4(0.,0.,0.,-1.);return;}
vec3 colour=sum/total;
if(fresh>.5){gl_FragColor=vec4(colour,km);return;}
vec3 d=normalize((aim*vec4(st*2.-1.,1.,1.)).xyz);
vec4 p;
if(km>200.)p=backSky*vec4(d,0.);
else{
float top=km/6371.,b=-R*dot(up,d),c=(lift-top)*(R+1.+top);
float root=sqrt(max(0.,b*b-c)),far_=c/max(1e-5,b+root);
vec3 rel=far_*d;
rel-=windStep*smoothstep(0.,3.,km);
if(stormTime!=0.&&km>1.){
vec3 at=ground_*(R*up+rel);
vec2 q=at.xy/at.z*6371.;
vec4 eye=length(q-eyes[0].xy)<length(q-eyes[1].xy)?eyes[0]:eyes[1];
vec2 off=q-eye.xy;float r=length(off);
if(r<900.)rel+=vec3(smoothstep(1.,6.,km)*stormTime*eye.w/44.*turning(r,eye.z)*vec2(off.y,-off.x)/6371.*at.z,0.)*ground_;
}
p=back*vec4(rel,1.);
}
vec2 uv=p.xy/max(1e-6,p.w)*.5+.5;
if(ratio.x>1.01)colour=mix(colour,mean/n,.75*smoothstep(8.,20.,length((uv-st)*size)));
vec2 kept_=clamp(uv,.5/size,1.-.5/size);
float moved=length((uv-st)*size);
if(length((uv-kept_)*size)<2.5)uv=kept_;
if(p.w<=0.||uv!=kept_){gl_FragColor=vec4(colour,km);return;}
vec3 old;float then_;
vec4 s=vec4(0.);float w=0.,whole=1.;
{
vec2 at=uv*size-.5,cell=floor(at),f=at-cell;
for(int i=0;i<4;i++){
vec2 o=vec2(float(i&1),float(i>>1));
vec4 t=texelFetch(was,ivec2(cell+o),0);
float held=step(0.,t.a),k=abs(1.-o.x-f.x)*abs(1.-o.y-f.y)*held;
s+=k*t;w+=k;whole*=held;
}
}
if(whole<.5){
if(w<.15){gl_FragColor=vec4(colour,km);return;}
s/=w;old=s.rgb;then_=s.a;
}else{
vec2 at=uv*size,cell=floor(at-.5)+.5,f=at-cell;
vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2;
vec2 a=(cell-1.)/size,m=(cell+w2/w12)/size,z=(cell+2.)/size;
vec4 c0=texture2D(was,vec2(m.x,a.y)),c1=texture2D(was,vec2(a.x,m.y)),c2=texture2D(was,m),c3=texture2D(was,vec2(z.x,m.y)),c4=texture2D(was,vec2(m.x,z.y));
float k0=w12.x*w0.y*step(0.,c0.a),k1=w0.x*w12.y*step(0.,c1.a),k2=w12.x*w12.y,k3=w3.x*w12.y*step(0.,c3.a),k4=w12.x*w3.y*step(0.,c4.a);
old=max(vec3(0.),(k0*c0.rgb+k1*c1.rgb+k2*c2.rgb+k3*c3.rgb+k4*c4.rgb)/(k0+k1+k2+k3+k4));
then_=s.a/w;
}
float same=1.-smoothstep(.4,2.5,max(low-then_,then_-top_));
mean/=n;vec3 spread=sqrt(max(vec3(0.),square/n-mean*mean));
vec3 room=mix(spread*.25+.004,spread*1.6+.03,same);
vec3 fair=clamp(old,min(lo,mean-spread)-room,max(hi,mean+spread)+room);
old=mix(mix(old,fair,.22),fair,smoothstep(3.,14.,moved));
float part=share*mix(1.,clamp(best*1.35,.12,1.),step(1.01,ratio.x));
float a=part*calm(colour),z_=(1.-part)*calm(old);
gl_FragColor=vec4((a*colour+z_*old)/(a+z_),km);
}`,Co=class{constructor(e,o){this.u=e;Object.assign(this.outline.defaultAttributeValues,{offset:[0,0,0]}),e.nudge={value:new de},e.sparse={value:new de(1,1)},this.mix=new et({depthTest:!1,depthWrite:!1,blending:rt,uniforms:{now:{value:this.now.texture},was:{value:null},aim:{value:new se},back:{value:new se},backSky:{value:new se},ground_:{value:new go},eyes:e.eyes,up:{value:new G},windStep:{value:new G},nudge:e.nudge,grid:{value:new de(1,1)},R:e.R,lift:{value:0},share:{value:.1},stormTime:{value:0},fresh:{value:1},steady:{value:0}},vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:ws.replace("TURNING",o)});let t=new ue(new xt(2,2),this.mix);t.frustumCulled=!1,this.flat.add(t),this.box=new ue(new Qa(2,2,2)),this.box.frustumCulled=!1,this.view.add(this.box)}u;now=new Pe(4,4,{type:Je,minFilter:Ke,magFilter:Ke});kept=[0,1].map(()=>new Pe(4,4,{type:Je,depthBuffer:!1,minFilter:$,magFilter:$}));outline=new et({vertexShader:"attribute vec3 offset;void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position+offset,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(0.,0.,0.,-1.);}",side:ot});mix;flat=new Me;camera=new mt;view=new Me;box;last;count=0;most=46e5;share=1;get picture(){return this.kept[0].texture}prepare(e,o,t){let a=e.getRenderTarget(),l=new Me,s=new ue(this.box.geometry,t);s.frustumCulled=!1,l.add(s),e.setRenderTarget(this.now);let i=[e.compileAsync(l,o).then(()=>la.note("ground"))];return e.setRenderTarget(this.kept[0]),i.push(e.compileAsync(this.flat,this.camera)),e.setRenderTarget(a),Promise.all(i)}draw(e,o,t,a,l,s,i=!1,n=0){let d=this.u,p=this.mix.uniforms,h=e.getRenderTarget(),b=e.autoClear,c=e.getDrawingBufferSize(new de);if(this.now.width!==c.x||this.now.height!==c.y){for(let Ae of[this.now,...this.kept])Ae.setSize(c.x,c.y);i=!0}a.updateMatrixWorld(),t.updateMatrixWorld();let f=d.R.value,m=Math.acos(1/f)+.355,u=d.lap.value>0,w=u?d.lane.value/6371:d.region.value.x-d.patchAt.value.x,k=u?0:d.region.value.y,A=u?0:d.patchAt.value.y,M=(Ae,Oe,ne)=>new G(Ae,Oe*Math.sin(m)+ne*Math.cos(m),-Oe*Math.cos(m)+ne*Math.sin(m)),x=Math.sin(-w),y=Math.cos(-w),S=Math.sin(A),g=Math.cos(A),_=Math.sin(k),L=Math.cos(k),C=u?M(x,0,y):M(g*x,L*S-_*g*y,_*S+L*g*y),z=u?M(y,0,-x):M(y,_*x,-L*x),R=new G().crossVectors(C,z),E=new se().makeBasis(z,R,C).transpose(),q=M(0,0,1),K=q.clone().multiplyScalar(f),Q=new se().extractRotation(t.matrixWorldInverse).multiply(new se().extractRotation(a.matrixWorld)),Y=t.projectionMatrix.clone(),le=Y.clone().multiply(Q),Le=[d.lap.value,d.ocean.value,d.close.value].join(),B=this.last;if(!B||B.kind!==Le||Math.abs(f/B.R-1)>.02)i=!0;else{let Ae=B.frame.clone().transpose().multiply(E),Oe=K.clone().applyMatrix4(Ae).sub(B.eye);Oe.length()>.02&&(i=!0),p.back.value.copy(B.camera).multiply(Ae.setPosition(Oe)),p.backSky.value.copy(B.camera)}p.aim.value.copy(Q).transpose().multiply(t.projectionMatrixInverse),p.up.value.copy(q),p.lift.value=f-1,p.ground_.value.setFromMatrix4(E),p.stormTime.value=d.ocean.value&&B?d.pulse.value-B.time:0,p.share.value=n||Math.min(.14,Math.max(.03,1-Math.exp(-s/.25))),p.fresh.value=i?1:0,p.steady.value=B&&B.turn.equals(t.matrixWorldInverse)&&Math.abs(w-B.lon)*6371<(f-1)*6371*.003?1:0;let Ee=d.windTravel.value;p.windStep.value.set(0,0,0),!d.close.value&&B&&p.windStep.value.copy(M(Ee.x-B.wind.x,Ee.y-B.wind.y,0)).multiplyScalar(.0705),this.last={lon:w,wind:Ee.clone(),turn:t.matrixWorldInverse.clone(),camera:le,eye:K,frame:E,kind:Le,R:f,time:d.pulse.value};let me=(Ae,Oe)=>{let ne=1,dt=0;for(;Ae;)ne/=Oe,dt+=ne*(Ae%Oe),Ae=Math.floor(Ae/Oe);return dt};i&&(this.count=0);let $e=this.count++%gs,we=$e?me($e,2)-.5:0,Ce=$e?me($e,3)-.5:0;d.nudge.value.set(we,Ce);let Re=i||n||!d.close.value?1:Math.min(1,Math.sqrt(Math.min(this.share,this.most/(c.x*c.y)))),Fe=Math.round(c.x*Re),F=Math.round(c.y*Re);p.grid.value.set(Fe,F),d.sparse.value.set(Fe/c.x,F/c.y),this.now.viewport.set(0,0,Fe,F),this.now.scissor.set(0,0,Fe,F),this.now.scissorTest=!0,t.projectionMatrix.elements[8]+=we*2/Fe,t.projectionMatrix.elements[9]+=Ce*2/F;let qe=l.map(Ae=>Ae.visible),ve=o.overrideMaterial;for(let Ae of l)Ae.visible=!1;a.visible=!1,o.overrideMaterial=this.outline,e.autoClear=!1,e.setRenderTarget(this.now),e.clear(),e.render(o,t),e.getContext().clearBufferfv(6144,0,[0,0,0,-1]),o.overrideMaterial=ve,l.forEach((Ae,Oe)=>{Ae.visible=qe[Oe]}),a.visible=!0,this.box.quaternion.copy(a.quaternion),this.box.material=a.material,la.run("ground and air",()=>e.render(this.view,t)),t.projectionMatrix.copy(Y),this.kept.reverse(),p.was.value=this.kept[1].texture,e.setRenderTarget(this.kept[0]),la.run("steadying",()=>e.render(this.flat,this.camera)),e.autoClear=b,e.setRenderTarget(h)}};var Ro=40030.17,ir=3127,Bo=.5;function bs(r){let e=0,o=()=>{let s=0,i=0,n;do n=r.charCodeAt(e++)-43,s|=(n&31)<<i,i+=5;while(n>31);return s>>>1^-(s&1)},t=[],a=0,l=0;for(;e<r.length;){let s=o(),i=s>>4,n=s&15;for(let d=0;d<i;d++){let p=a,h=l;a+=o(),l+=o(),d&&t.push(p*Bo,h*Bo,a*Bo,l*Bo,n)}}return t}function ui(r,e){let o=Math.min(16384,r.capabilities.maxTextureSize),t=1280,a=8,l=o/a,s=Ro/o,i=bs(e),n=i.length/5,d=Array.from({length:a},()=>[]);for(let L=0;L<n;L++){let C=L*5,z=Math.min(i[C],i[C+2])-3*s,R=Math.max(i[C],i[C+2])+3*s,E=Ro/a;for(let q=Math.floor(z/E);q<=Math.floor(R/E);q++){let K=(q%a+a)%a,Q=(K-q)*E;d[K].push(i[C]+Q,i[C+1],i[C+2]+Q,i[C+3],i[C+4])}}let p=`uniform vec2 from;const float cell=${s.toFixed(8)};
float rowTall(float y){float k=1.+y*y/4e6;return ${(ir/t).toFixed(8)}*k*sqrt(k);}`,h=new Zt;h.setAttribute("position",new nt(new Float32Array([0,0,0,1,0,0,0,1,0,1,1,0]),3)),h.setIndex([0,1,2,2,1,3]);let b=new st({glslVersion:it,uniforms:{from:{value:new de}},side:ot,blending:rt,vertexShader:`precision highp float;in vec3 position;in vec4 line;in float kind;flat out vec4 go;flat out float what;${p}
void main(){
vec2 lo=min(line.xy,line.zw),hi=max(line.xy,line.zw);
float far_=max(abs(lo.y),abs(hi.y)),wide=2.4*rowTall(far_);
vec2 p=mix(lo-vec2(2.4*cell,wide),hi+vec2(2.4*cell,wide),position.xy);
go=line;what=kind;
gl_Position=vec4((p.x-from.x)/from.y*2.-1.,p.y/(${ir.toFixed(1)}*sqrt(1.+p.y*p.y/4e6))*2.,0.,1.);
}`,fragmentShader:`precision highp float;flat in vec4 go;flat in float what;out vec4 color;${p}
void main(){
float f=(gl_FragCoord.y/${t}.-.5)*${ir.toFixed(1)};
vec2 p=vec2(from.x+gl_FragCoord.x*cell,f/sqrt(1.-f*f/4e6)),d=go.zw-go.xy;
vec2 off=go.xy+d*clamp(dot(p-go.xy,d)/max(1e-6,dot(d,d)),0.,1.)-p,range=2.25*vec2(cell,rowTall(p.y));
vec2 share=off/range;
if(max(abs(share.x),abs(share.y))>1.)discard;
color=vec4(share*.5+.5,mod(atan(d.y,d.x)/3.14159265+1.,1.),(what*15.+20.)/255.);
gl_FragDepth=clamp(length(share)*.69-what*.0004+.01,0.,1.);
}`}),c=new ue(h,b),f=new Me,m=new mt;c.frustumCulled=!1,f.add(c);let u=new Pe(l,t,{minFilter:Ke,magFilter:Ke}),w=new Pe(o,t,{depthBuffer:!1,minFilter:Ke,magFilter:Ke,wrapS:Ze}),k=new st({glslVersion:it,uniforms:{s:{value:u.texture},x:{value:0}},depthTest:!1,depthWrite:!1,blending:rt,vertexShader:"precision highp float;void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}",fragmentShader:"precision highp float;uniform sampler2D s;uniform float x;out vec4 color;void main(){color=texelFetch(s,ivec2(gl_FragCoord.xy)-ivec2(int(x),0),0);}"}),A=new ya;A.setAttribute("position",new nt(new Float32Array(9),3));let M=new Me,x=new ue(A,k);x.frustumCulled=!1,M.add(x);let y=r.getRenderTarget(),S=r.getClearColor(new Ft),g=r.getClearAlpha(),_=r.autoClear;return r.setClearColor(0,0),r.autoClear=!1,d.forEach((L,C)=>{let z=L.length/5,R=new Float32Array(z*4),E=new Float32Array(z);for(let q=0;q<z;q++)R.set(L.slice(q*5,q*5+4),q*4),E[q]=L[q*5+4];h.setAttribute("line",new Et(R,4)),h.setAttribute("kind",new Et(E,1)),h.instanceCount=z,b.uniforms.from.value.set(C*Ro/a,Ro/a),r.setRenderTarget(u),r.clear(),z&&r.render(f,m),k.uniforms.x.value=C*l,w.viewport.set(C*l,0,l,t),w.scissor.set(C*l,0,l,t),w.scissorTest=!0,r.setRenderTarget(w),r.render(M,m)}),r.setRenderTarget(y),r.setClearColor(S,g),r.autoClear=_,u.dispose(),h.dispose(),A.dispose(),b.dispose(),k.dispose(),w.texture}var ys="alps-parent.png",Ts="alps-child.avif",Ms="alps-day.avif",ks="alps-cover.avif",_s="alps-water.avif",As="alps-ice.avif",Ls="tempests.avif",Ss="lap-day.avif",Fs="lap-height.avif",zs="lap-cover.avif",Ps="lap-night.avif",Cs="lap-water.avif",Rs="veils.avif",ca={lon:10.5,lat:46.5,halfX:480,halfY:300,width:4096,height:2560},pi="out vec2 st;void main(){st=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(st*2.-1.,0.,1.);}",qo=()=>vi(Ls,!1),Vo=()=>vi(Rs,!0);async function vi(r,e){let o=new ba(await Jt(r));return o.flipY=!1,o.minFilter=e?Se:$,o.magFilter=$,o.generateMipmaps=e,o.needsUpdate=!0,o}var lo=Math.PI/180,xi=(r,e)=>new G(Math.cos(e*lo)*Math.cos(r*lo),Math.cos(e*lo)*Math.sin(r*lo),Math.sin(e*lo)),Eo=xi(10,44.7),Bs=Eo.clone().cross(xi(85,26.5)).normalize(),hi=Bs.clone().cross(Eo);function Xa(r){let e=Eo.clone().multiplyScalar(Math.cos(r)).addScaledVector(hi,Math.sin(r)),o=Math.atan2(e.y,e.x),t=Math.asin(e.z),a=hi.clone().multiplyScalar(Math.cos(r)).addScaledVector(Eo,-Math.sin(r));return{lon:o,lat:t,bearing:Math.atan2(a.z/Math.cos(t),-Math.sin(o)*a.x+Math.cos(o)*a.y)}}async function gi(r){let e=r.capabilities.maxTextureSize,o=async u=>{let w=await Jt(u),k=w;w.width>e&&(k=document.createElement("canvas"),k.width=e,k.height=Math.round(w.height*e/w.width),k.getContext("2d").drawImage(w,0,0,k.width,k.height));let A=new ba(k);return A.flipY=!1,A.minFilter=A.magFilter=$,A.generateMipmaps=!1,A.wrapS=Ze,A.needsUpdate=!0,{t:A,w:k.width,h:k.height}},[t,a,l,s,i]=await Promise.all([Ss,Fs,zs,Ps,Cs].map(o)),n=new mt,d=new Me,p=new ya;p.setAttribute("position",new nt(new Float32Array(9),3));let h=(u,w,k,A,M,x)=>{let y=new Pe(u,w,{format:k,type:A,depthBuffer:!1,generateMipmaps:!0,minFilter:Se,magFilter:$,anisotropy:8,wrapS:Ze}),S=new st({glslVersion:it,uniforms:M,vertexShader:pi,fragmentShader:`precision highp float;precision highp int;
in vec2 st;out vec4 color;
`+x,depthTest:!1,depthWrite:!1,blending:rt}),g=new ue(p,S);g.frustumCulled=!1,d.add(g);let _=r.getRenderTarget();return r.setRenderTarget(y),r.render(d,n),r.setRenderTarget(_),d.remove(g),S.dispose(),y.texture},b=h(a.w,a.h,vt,Je,{p:{value:a.t}},`uniform sampler2D p;
float h(int x,int y){ivec2 n=textureSize(p,0),i=ivec2(gl_FragCoord.xy)+ivec2(x,y);float v=texelFetch(p,ivec2((i.x+n.x)%n.x,clamp(i.y,0,n.y-1)),0).r;v=max(0.,v*1.02-.02);return v*v*8.9;}
void main(){
float a=h(-1,-1),b=h(1,-1),c=h(-1,1),d=h(1,1);
float f=(st.y-.5)*3127.,k=1.-f*f/4e6,cell=40030.17/float(textureSize(p,0).x),tall=3127./float(textureSize(p,0).y)/(k*sqrt(k));
color=vec4((2.*(h(1,0)-h(-1,0))+b+d-a-c)/(8.*cell),(2.*(h(0,1)-h(0,-1))+c+d-a-b)/(8.*tall),h(0,0),0.);
}`),c=h(t.w,t.h,vt,Ha,{d:{value:t.t},w:{value:i.t}},"uniform sampler2D d,w;void main(){color=vec4(texture(d,st).rgb,texture(w,st).r);}"),f=h(l.w,l.h/2,vt,Ha,{k:{value:l.t}},"uniform sampler2D k;void main(){float y=clamp(st.y,.001,.999)*.5;color=vec4(texture(k,vec2(st.x,y+.5)).rgb,texture(k,vec2(st.x,y)).r);}"),m=h(s.w,s.h,Bt,Ha,{n:{value:s.t}},"uniform sampler2D n;void main(){color=vec4(max(0.,texture(n,st).r*1.02-.02));}");for(let u of[t,a,l,s,i])u.t.dispose();return p.dispose(),{high:b,ground:c,land:f,lights:m,streams:ui(r,new TextDecoder().decode(await _o("rivers.txt")))}}async function wi(r){let e=async k=>{let A=new ba(await Jt(k));return A.flipY=!1,A.minFilter=A.magFilter=$,A.generateMipmaps=!1,A.needsUpdate=!0,A},[o,t,a,l,s,i]=await Promise.all([ys,Ts,Ms,ks,_s,As].map(e));if(o.minFilter=o.magFilter=Ke,!r.extensions.has("EXT_color_buffer_float")&&!r.extensions.has("EXT_color_buffer_half_float"))throw Error("Cannot build heights on this GPU");let n=new mt,d=new Me,p=[],h=new ya;h.setAttribute("position",new nt(new Float32Array(9),3));function b(k,A,M,x){let y=new Pe(ca.width,ca.height,{format:k,type:A,depthBuffer:!1,generateMipmaps:!0,minFilter:Se,magFilter:$,anisotropy:8}),S=new st({glslVersion:it,uniforms:M,vertexShader:pi,fragmentShader:`precision highp float;precision highp int;
in vec2 st;out vec4 color;
`+x,depthTest:!1,depthWrite:!1,blending:rt}),g=new ue(h,S);g.frustumCulled=!1,d.add(g);let _=r.getRenderTarget();return r.setRenderTarget(y),r.render(d,n),r.setRenderTarget(_),d.remove(g),S.dispose(),p.push(y),y.texture}let c=b(Bt,Je,{p:{value:o},c:{value:t}},`uniform sampler2D p,c;
float at(ivec2 i){vec4 t=texelFetch(p,clamp(i,ivec2(0),textureSize(p,0)-1),0);return (floor(t.r*255.+.5)*256.+floor(t.g*255.+.5))*.125;}
vec4 cubic(float t){
const float a=-.75;
float u=1.-t;
float w0=a*t*u*u,w1=(a+2.)*t*t*t-(a+3.)*t*t+1.;
float w2=(a+2.)*u*u*u-(a+3.)*u*u+1.;
return vec4(w0,w1,w2,1.-w0-w1-w2);
}
void main(){
vec2 q=st*vec2(textureSize(p,0))-.5,f=fract(q);
ivec2 i=ivec2(floor(q));
vec4 x=cubic(f.x),y=cubic(f.y);
float sum=0.;
for(int k=0;k<4;k++){
vec4 row=vec4(at(i+ivec2(-1,k-1)),at(i+ivec2(0,k-1)),at(i+ivec2(1,k-1)),at(i+ivec2(2,k-1)));
sum+=y[k]*dot(x,row);
}
float t=texelFetch(c,ivec2(gl_FragCoord.xy),0).r*2.-1.;
color=vec4(max(0.,sum+sign(t)*t*t*2000.)*.001);
}`),f=(ca.halfX*2/ca.width).toFixed(8),m=b(vt,Je,{high:{value:c}},`uniform sampler2D high;
float h(int x,int y){return texelFetch(high,clamp(ivec2(gl_FragCoord.xy)+ivec2(x,y),ivec2(0),textureSize(high,0)-1),0).r;}
void main(){
float a=h(-1,-1),b=h(1,-1),c=h(-1,1),d=h(1,1);
color=vec4(2.*(h(1,0)-h(-1,0))+b+d-a-c,2.*(h(0,1)-h(0,-1))+c+d-a-b,0.,0.)/(8.*${f});
color.b=h(0,0);
}`),u=b(vt,Ha,{d:{value:a},w:{value:s}},"uniform sampler2D d,w;void main(){color=vec4(texture(d,st).rgb,texture(w,st).r);}"),w=b(vt,Ha,{k:{value:l},i:{value:i}},"uniform sampler2D k,i;void main(){color=vec4(texture(k,st).rgb,texture(i,st).r);}");for(let k of[o,t,a,l,s,i])k.dispose();return p[0].dispose(),h.dispose(),{high:m,ground:u,land:w}}var Es="clouds.avif",qs="regimes.avif";async function bi(r,e,o){let t=new ba(await Jt(r));t.flipY=!1,o&&(t.format=Bt),t.wrapS=Ze,t.minFilter=Se,t.anisotropy=4,t.needsUpdate=!0,e.value.dispose(),e.value=t}async function yi(r,e){await Promise.all([bi(Es,r,!0),bi(qs,e,!1)])}function Ti(){let t=new Uint8ClampedArray(1048576),a=90823,l=()=>(a=Math.imul(a,1664525)+1013904223>>>0)/4294967296;function s(x){let y=Float32Array.from({length:x*x},l),S=new Float32Array(262144),g=new Int32Array(512),_=new Int32Array(512),L=new Float32Array(512);for(let C=0;C<512;C++){let z=C*x/512,R=z-Math.floor(z);g[C]=Math.floor(z),_[C]=(g[C]+1)%x,L[C]=R*R*(3-2*R)}for(let C=0,z=0;C<512;C++){let R=g[C]*x,E=_[C]*x,q=L[C];for(let K=0;K<512;K++,z++){let Q=g[K],Y=_[K],le=L[K];S[z]=(y[R+Q]*(1-le)+y[R+Y]*le)*(1-q)+(y[E+Q]*(1-le)+y[E+Y]*le)*q}}return S}let i=0,n=0;function d(x){let y=Float32Array.from({length:x*x*2},()=>.12+.76*l()),S=x/512;return(g,_)=>{let L=g*S,C=_*S,z=Math.floor(L),R=Math.floor(C);i=n=81;for(let E=R-1;E<=R+1;E++){let q=(E%x+x)%x*x;for(let K=z-1;K<=z+1;K++){let Q=(q+(K%x+x)%x)*2,Y=K+y[Q]-L,le=E+y[Q+1]-C,Le=Y*Y+le*le;Le<i?(n=i,i=Le):Le<n&&(n=Le)}}i=Math.sqrt(i),n=Math.sqrt(n)}}let p=(x,y,S)=>(S=(S-x)/(y-x),S=S<0?0:S>1?1:S,S*S*(3-2*S)),h=d(27),b=d(18),c=s(7),f=s(6),m=s(31),u=s(73),w=s(5),k=s(9),A=new Float32Array(262144);for(let x=0;x<120;x++){let y=l()*512,S=l()*512,g=5+34*l()**3.2;for(let _=0;_<26;_++){let L=Math.sqrt(_/26)*g,C=_*2.4+l(),z=y+L*Math.cos(C),R=S+L*Math.sin(C),E=g*(.55-.36*_/26)*(.55+.8*l()),q=(1-.6*_/26)*(.55+.45*Math.min(1,g/18))*(.75+.25*l());for(let K=Math.ceil(R-E);K<=R+E;K++)for(let Q=Math.ceil(z-E);Q<=z+E;Q++){let Y=1-((Q-z)**2+(K-R)**2)/(E*E);if(Y<=0)continue;let le=(K&511)*512+(Q&511),Le=q*Math.sqrt(Y);Le>A[le]&&(A[le]=Le)}}}for(let x=0,y=0;x<512;x++)for(let S=0;S<512;S++,y++){let g=S*512+x,_=S+34*(c[y]-.5)+15*(m[y]-.5)+7*(u[y]-.5),L=x+34*(f[y]-.5)+15*(m[g]-.5)+7*(u[g]-.5);h(_,L),t[y*4]=255*Math.sqrt(p(-.06,.62,n-i))*(1-.38*i)*(.72+.4*f[g]),b(_,L),t[y*4+1]=255*(1-p(0,.26+.42*m[y],n-i))*(.25+1.1*m[g])*(.6+.6*u[y])*p(.12,.6,w[g]+.12);let C=x*Math.PI*2*34/512+5.2*(c[y]-.5)+3*(k[y]-.5);t[y*4+2]=127.5+127.5*Math.sin(C)*p(.28,.66,w[y]),t[y*4+3]=255*A[y]}let M=new Ve(new Uint8Array(t.buffer),512,512);return M.wrapS=M.wrapT=Ze,M.minFilter=Se,M.magFilter=$,M.anisotropy=4,M.generateMipmaps=!0,M.needsUpdate=!0,M}function Mi(){let t=53971,a=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296;function l(d,p,h){let b=new Float32Array(262144),c=1;for(let f=0,m=d;f<p;f++,m*=2,c*=.54){let u=Float32Array.from({length:m*m},a),w=new Int32Array(512),k=new Int32Array(512),A=new Float32Array(512);for(let M=0;M<512;M++){let x=M*m/512,y=x-Math.floor(x);w[M]=Math.floor(x),k[M]=(w[M]+1)%m,A[M]=y*y*y*(y*(y*6-15)+10)}for(let M=0,x=0;M<512;M++){let y=w[M]*m,S=k[M]*m,g=A[M];for(let _=0;_<512;_++,x++){let L=w[_],C=k[_],z=A[_],R=(u[y+L]*(1-z)+u[y+C]*z)*(1-g)+(u[S+L]*(1-z)+u[S+C]*z)*g;b[x]+=c*(h?1-Math.abs(2*R-1):R)}}}return b}let s=new Float32Array(262144);for(let[d,p,h]of[[520,30,1],[2300,13,.62],[9e3,6,.36]]){let b=new Float32Array(262144);for(let c=0;c<d;c++){let f=p*(.45+.75*a()),m=a()*512,u=a()*512,w=.5+.5*a(),k=1/(f*f);for(let A=Math.ceil(u-f);A<=u+f;A++)for(let M=Math.ceil(m-f);M<=m+f;M++){let x=1-((M-m)**2+(A-u)**2)*k;if(x<=0)continue;let y=(A&511)*512+(M&511),S=w*Math.sqrt(x);S>b[y]&&(b[y]=S)}}for(let c=0;c<262144;c++)s[c]+=h*b[c]}let i=new Uint8Array(262144*4);[l(8,6,!1),s,l(6,6,!0),l(5,6,!1)].forEach((d,p)=>{let h=0,b=0;for(let f of d)h+=f,b+=f*f;h/=262144;let c=255*.17/Math.sqrt(b/262144-h*h);for(let f=0;f<262144;f++)i[f*4+p]=Math.max(0,Math.min(255,127.5+(d[f]-h)*c))});let n=new Ve(i,512,512);return n.wrapS=n.wrapT=Ze,n.minFilter=Se,n.magFilter=$,n.anisotropy=4,n.generateMipmaps=!0,n.needsUpdate=!0,n}var ki=`
uniform sampler2D deck,regimes,forms;
uniform vec2 front;
uniform vec4 storm;
const float RE=6371.;
struct Air{vec2 ll,p;vec3 e,nn;float cosLat;vec4 warp;vec3 kind;float mean,peak,gale;};
vec2 deckUV(vec2 ll,float cosLat){
return atlas(ll+front-windTravel*vec2(.0725/cosLat,.0725));
}
vec2 stormPlace(vec2 ll){
vec2 v=ll-storm.xy-.012*sin(windTravel.x*vec2(.31,.23));
return v*vec2(cos(storm.y),1.)/storm.z;
}
vec3 cyclone(vec2 v,vec4 warp){
float r=length(v)+1e-4;
v+=(warp.ra-.5)*.10*smoothstep(.05,.5,r);
r=length(v)+1e-4;
float wind=storm.w*(2.05*log(r+.035)-windTravel.x*1.7);
float cs=cos(wind),sn=sin(wind);
vec2 q=mat2(cs,sn,-sn,cs)*v;
float angle=atan(q.y,q.x);
float arms=.5+.5*cos(2.*angle+1.1*sin(angle)+3.*(warp.g-.5));
float fine=.5+.5*cos(5.*angle+2.2*warp.b+9.*r);
float core=1.-smoothstep(.16,.40,r+.10*(warp.a-.5));
float bands=mix(.16,1.,smoothstep(.30,.92,arms*.74+fine*.34))*(1.-smoothstep(.50,1.,r));
float amount=max(core*.74,bands*.70);
amount+=.30*exp(-sq((r-.078)/.030));
amount*=smoothstep(.030,.058,r);
return vec3(amount,vec2(angle*.397887,log(r+.035)*1.25));
}
float shape(Air a,vec3 delta,float blur){
vec2 move=vec2(dot(delta,a.e),dot(delta,a.nn));
vec2 ll=a.ll+move*vec2(1./a.cosLat,1.);
vec2 p=a.p+vec2(delta.x,dot(delta,north));
vec2 w=a.warp.ra-.5;
float c=textureGrad(deck,deckUV(ll,a.cosLat)+w*vec2(.0021,.0034),gradLL[0]*.15915*blur,gradLL[1]*.3183*blur).r;
vec2 uv=(p-windTravel*.0651)*31.+w*.16;
vec4 d=textureGrad(detail,uv,gradP[0]*31.*blur,gradP[1]*31.*blur);
vec4 f=textureGrad(detail,turn*uv*3.83+.31*d.ra,gradP[0]*118.7*blur,gradP[1]*118.7*blur);
float crisp=.26*(f.g-.5)+.24*(f.b-.5);
float extra=.42*(opacity-.78);
float result=0.;
if(a.gale<1.){
vec4 g=textureGrad(forms,turn*(p-windTravel*.0690)*12.+w*.07+(d.ra-.5)*.030,gradP[0]*12.*blur,gradP[1]*12.*blur);
float room=smoothstep(.01,.26,c)*(1.-.45*smoothstep(.40,.85,c));
float some=smoothstep(.02,.16,c);
float street=(1.-smoothstep(.10,.34,a.mean))*smoothstep(.015,.10,a.mean+.4*c);
float loose=c*1.22+(.34*(d.g-.5)+.46*(d.r-.5)+.38*(d.b-.5)+crisp)*room*1.12;
loose+=street*(.60*smoothstep(.52,.88,.62*d.g+.22*g.b+.34*f.g)-.03);
float rest=max(0.,1.-dot(a.kind,vec3(1.)));
result=loose*rest;
if(a.kind.r>.01){
float full=mix(.0,.60,smoothstep(.06,.46,c))+.42*(g.r-.58)+.95*crisp+.34*(d.r-.5)+.20*(d.g-.5);
float rings=c*.95+.80*(g.g-.20)+1.05*crisp+.44*(d.g-.5)+.16*(d.r-.5);
float solid=smoothstep(.15,.33,a.mean+.10*(a.warp.g-.5));
result+=a.kind.r*(mix(rings,full,solid)-.35*(1.-smoothstep(.015,.11,c+.5*a.mean)));
}
if(a.kind.g>.01)
result+=a.kind.g*(c*1.02+.74*(g.a-.30)*smoothstep(.04,.40,c)+.34*(d.g-.5)*room+.36*(d.r-.5)*room+crisp*room*1.5);
if(a.kind.b>.01)
result+=a.kind.b*(c*1.06+.55*(a.warp.g-.5)*some+some*(.44*(d.r-.5)+.42*(d.b-.5)+.17*(g.b-.5)+1.15*crisp));
result+=extra*some;
}
if(a.gale>0.){
vec2 v=stormPlace(ll);
vec3 y=cyclone(v,a.warp);
float foot=length(gradLL[0])+length(gradLL[1]);
float level=clamp(log2(foot/storm.z*512.*1.7*blur/max(.12,length(v))),0.,7.);
vec4 s=textureLod(detail,y.yz*vec2(2.,2.6),level);
float gust=.46*(s.r-.5)+.62*(s.b-.5)+.40*(s.g-.5)+.9*crisp;
float turning=y.x*1.04+gust*smoothstep(.02,.4,y.x)*.92+extra*y.x*.6;
result=mix(result,turning,a.gale);
}
return result;
}
float thickness(float s){return smoothstep(.03,.80,s)*(.10+2.5*s*s);}
float topOf(Air a,float s){return 1.1+a.peak*smoothstep(.26,1.12,s);}
Air airAt(vec3 n,vec2 ll){
Air a;
a.ll=ll;a.p=ground(n);
a.e=normalize(cross(pole,n));a.nn=cross(n,a.e);
a.cosLat=max(.2,cos(ll.y));
a.warp=textureGrad(detail,(a.p-windTravel*.0725)*6.1,gradP[0]*6.1,gradP[1]*6.1);
vec2 uv=deckUV(ll,a.cosLat);
a.kind=textureLod(regimes,uv+(a.warp.gb-.5)*.012,0.).rgb;
if(mapped>.5)a.kind.r*=1.-.94*isLand(textureLod(relief,projectMap(ll+(a.warp.gb-.5)*.02),3.).a);
a.kind*=.90/max(1.,dot(a.kind,vec3(1.)));
a.mean=textureLod(deck,uv,4.).r;
a.peak=dot(a.kind,vec3(1.7,14.5,8.))+5.2*max(0.,1.-dot(a.kind,vec3(1.)));
a.gale=0.;
if(storm.z>0.){
a.gale=1.-smoothstep(.62,1.12,length(stormPlace(ll))+.16*(a.warp.r-.5));
a.peak=mix(a.peak,13.5,a.gale);
}
return a;
}
float groundShade(Air a,vec3 n,float mu){
if(opacity<=0.||mu<=.0)return 1.;
vec3 slant=sun-n*mu;
float depth=0.;
for(int i=0;i<2;i++){
float km=i==0?1.9:8.5;
if(i==1&&a.peak<6.)break;
float h=km/RE,t=h*(2.+h)/(mu+sqrt(mu*mu+h*(2.+h)));
float s=shape(a,slant*t,1.7);
depth+=thickness(s)*(i==0?1.:smoothstep(-1.5,2.5,topOf(a,s)-km));
}
return exp(-depth*1.35*smoothstep(0.,.35,opacity));
}
vec4 cloudLayer(vec3 d,float b,float disc,out float lift){
lift=0.;
float rm=1.+5.5/RE,span=disc+rm*rm;
if(opacity<=0.||b<=0.||span<=0.)return vec4(0.);
float tm=b-sqrt(span);
vec3 n=normalize(R*up+tm*d);
vec2 ll=coordinatesAt(n);
float c0=max(.2,cos(ll.y));
float near=textureLod(deck,deckUV(ll,c0),3.).r;
if(near<.012&&(storm.z<=0.||length(stormPlace(ll))>1.25))return vec4(0.);
Air a=airAt(n,ll);
float mu=max(.045,-dot(n,d));
float clear=1.,sumS=0.,sumL=0.,total=0.;
vec3 where=vec3(0.);
float km=12.6,gap=1.;
vec2 comb=turn*(a.p-windTravel*.110);
comb.y+=.010*(a.warp.r-.5);
float moist=smoothstep(.02,.30,textureLod(deck,deckUV(ll,c0)+vec2(.006,-.004),4.).r);
float fibre=textureGrad(detail,comb*vec2(5.,31.),gradP[0]*17.,gradP[1]*17.).b;
float veil=moist*smoothstep(.40,.92,fibre*.62+a.warp.g*.5)*mix(.42,.14,a.kind.r)*smoothstep(.012,.085,near);
if(a.kind.g>.02){
vec2 tip=turn*(a.p-windTravel*.0690)*12.+(a.warp.ra-.5)*.05-vec2(.050,.018);
float head=textureGrad(forms,tip,gradP[0]*12.+vec2(.030,0.),gradP[1]*12.+vec2(0.,.022)).a;
float sheet=smoothstep(.20,.62,head*.92+.42*(fibre-.5))*smoothstep(.10,.42,near);
veil=max(veil,sheet*a.kind.g*.74);
}
if(a.gale>0.){
vec2 v=stormPlace(ll);
float r=length(v)+1e-4,angle=atan(v.y,v.x)-storm.w*(.9*log(r+.05)-windTravel.x*.5);
float plume=textureLod(detail,vec2(angle*.955,r*.7),clamp(log2((length(gradLL[0])+length(gradLL[1]))/storm.z*400.),0.,6.)).b;
float cap=smoothstep(.06,.16,r)*(1.-smoothstep(.34,1.02,r+.5*(plume-.5)));
veil=mix(veil,cap*(.06+.46*smoothstep(.42,.85,plume)),a.gale);
}
veil*=smoothstep(.0,.5,opacity+.12);
for(int i=0;i<6;i++){
float r=1.+km/RE,q=disc+r*r;
if(q>0.&&km<a.peak+3.2){
vec3 delta=(b-sqrt(q)-tm)*d;
float s=shape(a,delta,1.);
float full=smoothstep(-2.1,1.1,topOf(a,s)-km);
float alpha=1.-exp(-thickness(s)*full*min(3.2,.62+.20*gap/mu));
float w=clear*alpha;
sumS+=w*s;sumL+=w*min(km,topOf(a,s));where+=w*delta;total+=w;
clear*=1.-alpha;
if(clear<.03)break;
}
gap=km*.30+.35;
km-=gap;
}
if(total+veil<.004)return vec4(0.);
sumS=mix(.32,sumS/max(total,1e-4),step(1e-4,total));
sumL=mix(9.,sumL/max(total,1e-4),step(1e-4,total));
where/=max(total,1e-4);
lift=mix(sumL,12.,veil*(1.-total));
float cosine=dot(n,sun);
vec3 slant=sun-n*cosine;
float reach=mix(5.5,3.4,a.kind.r*(1.-a.gale));
float s1=shape(a,where+slant*(reach/RE),1.),s2=s1;
if(a.peak>4.)s2=shape(a,where+slant*(19./RE),1.4);
float relief=sumS-s1;
float umbra=smoothstep(-.4,5.,topOf(a,s1)-sumL-reach*max(0.,cosine))*.45
+smoothstep(0.,6.,topOf(a,s2)-sumL-19.*max(0.,cosine))*.55;
float key=clamp(.80+mix(mix(2.1,1.35,a.kind.r),3.3,a.gale)*relief+.22*(sumS-.6),.16,1.18)*(1.-.62*umbra);
if(cosine<.30&&cosine>-.08){
float s3=shape(a,where+slant*(58./RE),2.4);
float rise=smoothstep(.0,7.,topOf(a,s3)-sumL-58.*max(0.,cosine));
key*=1.-.55*rise*(1.-smoothstep(.14,.30,cosine));
}
vec3 beam=sunbeam(sumL,cosine)*smoothstep(-.10,.17,cosine);
vec3 ambient=mix(skylight(cosine)*vec3(.62,.50,.42),vec3(.24,.315,.43),smoothstep(.0,.22,cosine))*(.80+.28*smoothstep(.2,1.,sumS));
vec3 col=ambient+vec3(.80,.785,.765)*beam*key;
float forward=pow(sat(dot(d,sun)),7.);
col+=vec3(.62,.44,.26)*beam*forward*clear*1.5;
float night=1.-smoothstep(-.19,.015,cosine);
if(night>.001){
col+=vec3(.040,.056,.088)*night*(.22+1.35*key*smoothstep(.2,1.,sumS));
if(lamps*mapped>.5){
vec2 place=projectMap(ll);
float spot=textureLod(lights,place,2.5).r,source=textureLod(lights,place,4.2).r;
float leak=.62*smoothstep(.02,.62,source)+1.05*spot*spot;
col+=mix(vec3(1.,.58,.30),vec3(.86,.88,.96),smoothstep(.45,.75,tone.x))*night*leak*(.42+.40*key+.35*clear);
}
if(windTravel.x>0.&&sumL>8.2){
vec2 site=(a.p-windTravel*.0725)*58.+.5*(a.warp.gb-.5);
float beat=windTravel.x*690.+textureLod(lattice,(floor(site)+.5)/512.,0.).a;
vec4 dice=textureLod(lattice,(floor(site)+vec2(37.,91.)*floor(beat)+.5)/512.,0.);
vec2 off=fract(site)-.3-.4*dice.xy;
float strike=step(.986,dice.z)*exp(-7.*fract(beat))*exp(-22.*dot(off,off));
col+=vec3(.55,.62,.82)*strike*night*(.3+sumS);
}
}
vec3 excess=max(vec3(0.),col-.80);
col-=excess*excess/(excess+.21);
float cover=1.-clear,all=1.-(1.-cover)*(1.-veil);
vec3 ice=ambient*1.05+vec3(.66,.67,.68)*beam*(1.+.6*forward);
col=mix(col,ice,veil*(1.-.75*cover)/max(all,.001));
return vec4(col,all*smoothstep(0.,.35,opacity));
}
`;function Vs(){let r=document.createElement("canvas");r.width=4096,r.height=2048;let e=r.getContext("2d",{alpha:!1}),o=0;function t(){let l=0,s=0,i;do i=ar.charCodeAt(o++)-43,l|=(i&31)<<s,s+=5;while(i>31);return l>>>1^-(l&1)}for(e.fillStyle="white",e.beginPath();o<ar.length;){let l=t(),s=0,i=0;for(let n=0;n<l;n++){s+=t(),i+=t();let d=2048+s*4096/(360*32),p=1024-i*4096/(360*32);n?e.lineTo(d,p):e.moveTo(d,p)}e.closePath()}e.fill("evenodd");let a=new To(r);return a.wrapS=Ze,a}var _i=$o+`
uniform float dimmer,opacity,solar,R,winter;
uniform vec3 tone;
uniform vec2 sparse;
uniform vec2 region,origin,windTravel;
uniform float bearing;
uniform vec3 sun;
varying vec3 ray;
vec3 up,north,pole,trueE,trueN;
float horizon;
const vec3 east=vec3(1.,0.,0.);
void orient(float tilt){
float ct=cos(tilt),st=sin(tilt),c=cos(bearing),s=sin(bearing);
up=vec3(0.,ct,st);north=vec3(0.,st,-ct);
trueE=c*east-s*north;trueN=s*east+c*north;
pole=trueN*cos(region.y)+up*sin(region.y);
}
${Wr}
const mat2 turn=mat2(.8,.6,-.6,.8);
uniform sampler2D detail;
mat2 gradLL,gradP;
vec4 tile(vec2 ll,float k){return textureGrad(detail,ll*k,gradLL[0]*k,gradLL[1]*k);}
vec2 ground(vec3 n){return vec2(n.x,dot(n,north));}
vec2 coordinatesAt(vec3 n){
float sn=sin(region.y),cs=cos(region.y),alt=dot(n,up),y=dot(n,trueN);
return vec2(atan(dot(n,trueE),cs*alt-sn*y)+region.x,asin(clamp(sn*alt+cs*y,-1.,1.)));
}
uniform sampler2D coast;
vec2 atlas(vec2 ll){return ll*vec2(.15915494,.31830989)+.5;}
uniform sampler2D relief;
uniform vec4 projection;
uniform float mapped;
vec2 projectMap(vec2 ll){
vec2 delta=ll*57.29578-projection.xy;
return .5+vec2(.5,-.5)*atan(delta/projection.zw)/atan(vec2(80.,60.)/projection.zw);
}
float altitudeOf(float a){return max(0.,a*255.-98.)*.0314;}
float isLand(float a){return smoothstep(74.,94.,a*255.);}
float heightKm(vec2 ll){
if(mapped>.5)return altitudeOf(textureLod(relief,projectMap(ll),0.).a);
return 0.;
}
float desertZone(vec2 ll){
float africa=smoothstep(.22,.40,ll.y)*(1.-smoothstep(.59,.635,ll.y));
africa*=smoothstep(-.4,.04,ll.x)*(1.-smoothstep(.98,1.42,ll.x));
float outback=1.-smoothstep(.12,.29,length(ll-vec2(2.28,-.43)));
float namib=1.-smoothstep(.06,.22,length(ll-vec2(.30,-.39)));
return max(africa,max(outback,namib));
}
vec3 skylight(float c){
vec3 v=mix(vec3(.031,.066,.138),vec3(.056,.088,.205),smoothstep(-.26,-.12,c));
v=mix(v,vec3(.160,.132,.200),smoothstep(-.12,-.02,c));
return mix(v,vec3(.131,.216,.350),smoothstep(-.005,.17,c));
}
vec3 sunbeam(float km,float c){
vec3 low=directSun(km,c);
vec3 hue=sqrt(low/max(.02,low.r))*vec3(1.04,.90,.80);
return mix(hue*sqrt(min(1.,low.r*2.2)),sqrt(low),smoothstep(.01,.22,c));
}
vec3 illumination(vec3 n,float km){
float c=dot(n,sun);
return skylight(c)+vec3(1.,.945,.88)*sunbeam(km,c)*sqrt(sat(.47+c));
}
${ki}
${Yr}
${Qr}
${Jr}
${$r}
`,Os=_i+li+`
uniform vec4 eyes[2];
${Po}${ei}#ifndef LAP
vec3 surface(vec3 n,vec2 ll0,vec3 d,float mu,float light){
vec3 e=normalize(cross(pole,n)),u=cross(n,e);
float cosLat=max(.2,cos(ll0.y));
vec2 lean=vec2(dot(d,e)/cosLat,dot(d,u));
float raised=heightKm(ll0);
float shift=mix(.00094,.00028,mapped)/max(.26,mu);
float top=heightKm(ll0-lean*raised*shift*.5);
vec2 ll=ll0-lean*mix(raised,top,.64)*shift;
vec2 p=ground(n);
float lat=ll.y;
vec4 fine=tile(ll,59.),broad=tile(ll+.37,4.6);
float m=fine.r;
vec2 tex=projectMap(ll);
vec2 dx=dFdx(tex),dy=dFdy(tex);
vec4 photo=textureGrad(relief,tex,dx,dy);
float land=isLand(photo.a);
float shallow=1.-smoothstep(2.,21.,68.-255.*photo.a);
float shelf=shallow*.47;
if(mapped<.5){
vec2 uv=atlas(ll)+.0006*(fine.ra-.5);
land=textureGrad(coast,uv,gradLL[0]*.15915,gradLL[1]*.3183).r;
shelf=textureLod(coast,uv,3.8).r;
}
float cosSun=dot(n,sun);
float beam;
if(close>.5)beam=opacity>0.&&cosSun>-.03?cloudSun(patchPlace(n),0.):1.;
else{Air air=airAt(n,ll0);beam=groundShade(air,n,cosSun);}
float plankton=broad.r+.55*(broad.a-.5);
vec3 sea=mix(vec3(.004,.034,.092),vec3(.014,.135,.262),smoothstep(.12,.98,plankton));
vec3 bank=mix(vec3(.023,.352,.45),vec3(.030,.645,.735),smoothstep(.07,.53,.73-abs(lat)));
float sediment=smoothstep(.024,.225,photo.g)*.62*mapped;
sea=mix(sea,bank,sat(shelf*1.47)*(.50+.26*m));
sea=mix(sea,photo.rgb*vec3(.62,1.18,1.28),sediment*(1.-land));
float ice=smoothstep(0.,.045,lat-1.385+.105*winter+.07*(broad.r-.5)+.02*(fine.r-.5))*(1.-land);
ice*=.30+.70*smoothstep(.36,.52,fine.b*.6+broad.b*.4);
vec3 seaLit=vec3(0.);
if(land<.996){
vec2 k=(ll-origin)*vec2(cos(origin.y),1.)*6371.;
float foot=max(.02,(-R*dot(up,d)-mu)*6371.*beamAngle),gale=0.;
if(ocean>.5){
vec2 v=patchPlace(n);
for(int i=0;i<2;i++){vec2 off=v-eyes[i].xy;gale=max(gale,46.*turning(length(off),eyes[i].z)*smoothstep(3.,16.,length(off)));}
gale=gale<16.?0.:gale;
}
seaLit=waterLight(n,d,k,close>.5?patchPlace(n):k,foot,sea,1.,shelf,beam,0.,0.,gale);
vec3 pack=vec3(.74,.82,.90)*illumination(n,0.)*mix(vec3(.34,.42,.56),vec3(1.),beam);
seaLit=mix(seaLit,pack,ice*.9);
}
float peak=mapped>.5?altitudeOf(photo.a):heightKm(ll+.0034*(fine.ga-.5));
float h=peak;
vec4 rough=textureGrad(detail,turn*ll*35.+.21*broad.gr,gradLL[0]*35.,gradLL[1]*35.);
float crag=smoothstep(.12,1.12,peak);
vec3 groundColor=vec3(0.);
float snow=0.;
if(land>.004){
vec2 toSun=normalize(vec2(dot(e,sun),dot(u,sun))+1e-5);
float sandy=mapped*smoothstep(.30,.52,photo.r)*smoothstep(.04,.16,photo.r-photo.b)*(1.-crag);
Ground g=carveGround(ll,cosLat,peak,sandy);
h=max(0.,peak+g.carve);
crag=max(crag*.55,g.wild);
vec3 normal=normalize(n-(g.slope.x*e+g.slope.y*u)*2.5);
float direct=sat(dot(normal,normalize(sun+.22*n)));
float shade=mountainShade(ll,cosLat,toSun,cosSun,h);
float hollow=mapped>.5?altitudeOf(textureLod(relief,tex,3.2).a)-h:0.;
float open_sky=1.-.34*smoothstep(.05,1.1,hollow)-.20*smoothstep(.0,.22,-g.carve);
float key=mix(.81+.29*solar,(.30+1.26*direct)*open_sky,max(crag,sandy*.85))*(1.-.60*shade);
float mountains=broad.r,desert=desertZone(ll+.054*(mountains-.5));
if(mapped<.97){
float dry=(1.-smoothstep(.50,.84,abs(lat)))*(.4+.56*m);
float meadow=smoothstep(.22,.74,.34*m+.095+.47*mountains);
vec3 forest=mix(vec3(.044,.107,.067),vec3(.19,.278,.116),meadow);
vec3 pasture=mix(vec3(.177,.215,.084),vec3(.499,.382,.216),dry*.8+.085);
groundColor=mix(forest,pasture,smoothstep(.27,.73,meadow*.78+dry*.49)*(1.-.74*crag));
groundColor*=.77+.47*fine.a;
groundColor=mix(groundColor,mix(vec3(.44,.234,.134),vec3(.92,.762,.55),m),desert);
groundColor=mix(groundColor,vec3(.425,.372,.315),.45*crag);
}
float cold=h+max(0.,abs(lat)-.61)*3.9;
vec3 albedo=pow(photo.rgb,vec3(.87))*vec3(1.045,1.085,1.06);
vec3 localMean=textureLod(relief,tex,2.).rgb;
vec3 crisp=(photo.rgb-localMean)*.42*smoothstep(.86,1.,land);
albedo+=clamp(crisp,vec3(-.065),vec3(.065));
float grainy=(.055*(fine.a-.5)+.10*(rough.a-.5)+.06*(rough.b-.5)*crag)*(.35+1.3*broad.a);
albedo*=1.+grainy*1.35;
float face=smoothstep(.20,.52,g.steep)*crag;
vec3 rock=mix(vec3(.335,.325,.31),vec3(.49,.40,.31),smoothstep(.02,.13,photo.r-photo.b))*(.86+.5*fine.a);
albedo=mix(albedo,rock,face*(.34+.30*smoothstep(.9,2.4,h)));
albedo*=1.+crag*clamp(g.carve*1.3,-.30,.20);
groundColor=mix(groundColor,albedo,mapped);
groundColor=mix(groundColor,vec3(.90,.94,1.),.80*smoothstep(2.55,3.45,cold)*mix(1.,smoothstep(.22,.5,photo.g),mapped)*(1.-.72*face));
snow=winter*smoothstep(.0,.13,lat-1.155+.255*winter+.085*h+.11*(broad.r-.5)+.03*(fine.a-.5));
float wooded=1.-smoothstep(.16,.34,photo.g);
groundColor=mix(groundColor,vec3(.86,.905,.965),snow*mix(.96,.76,wooded*mapped)*(1.-.45*face));
float white=smoothstep(.50,.84,groundColor.g)*smoothstep(.55,.95,groundColor.b/max(.01,groundColor.r));
groundColor*=mix(key,.02+1.16*key/(1.+.25*key),white*crag);
}
vec3 base=groundColor;
base*=mix(vec3(.34,.42,.56),vec3(1.),beam);
base*=illumination(n,h*land);
base=mix(seaLit,base,land);
float lunar=1.-smoothstep(-.23,.02,cosSun);
if(lunar>0.){
base+=vec3(.009,.021,.047)*lunar*(1.-land)*.63;
base+=vec3(.02,.037,.057)*lunar*(land*(.5+.7*crag+1.9*snow)+1.6*ice);
}
float turnOn=-.015-.135*nv(ll*610.);
float night=lamps*(1.-smoothstep(turnOn-.030,turnOn+.022,cosSun));
if(night>.001&&mapped>.5){
vec3 emission=cityLights(ll,tex,dx,dy,photo,land,broad.gr-.5);
base+=night*mix(.07,1.,land)*emission;
}
return base;
}
#endif
vec3 nearby(vec3 n,vec2 ll,vec3 d,float b,float mu,float x,float light){
vec3 p=n-x*d,at=normalize(p);
vec2 q=patchPlace(p);
float inside=patchInside(q);
#ifndef LAP
if(inside<=0.)return surface(n,ll,d,mu,light);
#endif
vec2 here=coordinatesAt(at);
vec3 e=normalize(patchE-at*dot(at,patchE)),u=cross(at,e);
float cosSun=dot(at,sun),height=textureLod(high,patchUV(q),0.).b;
float open_=opacity>0.&&cosSun>-.03?cloudSun(q,height*rise3d):1.;
float dist=(b-mu-x)*6371.;
float foot=dist*beamAngle;
vec3 col=closeSurface(at,d,here,q,height,dist,open_);
col*=illumination(at,height)*1.10+vec3(.050,.070,.112)*(1.-smoothstep(-.23,.02,cosSun));
if(waterShare>.002){
vec4 tint=hexed(q/9.,log2(max(1.,foot*57.)));
vec3 body=mix(vec3(.010,.046,.098),vec3(.016,.092,.150),tint.r);
float fetch=.5,shore=0.,lee=0.;
#ifdef LAP
vec4 wide_=hexed(q/420.+.3,0.),gusts=hexed(turn*q/71.,log2(max(1.,foot*7.2)));
vec2 uv=patchUV(q);
float close_=1.-textureLod(groundmap,uv,2.4).a,coast_=1.-textureLod(groundmap,uv,4.6).a,far_=1.-textureLod(groundmap,uv,6.2).a;
float warm_=smoothstep(.62,.30,abs(here.y));
float open_sea=smoothstep(.12,.45,1.-coast_)*(1.-smoothstep(.02,.20,height))*(1.-riverShare);
float bed=open_sea*2.1*close_*(.45+1.1*tint.g)+.35*open_sea*coast_*smoothstep(.45,.75,gusts.g);
body=mix(body,mix(vec3(.030,.130,.145),vec3(.026,.32,.37),warm_),sat(bed*mix(.62,.95,warm_)));
float rich_=smoothstep(.50,.72,wide_.g+.45*coast_*open_sea-.18*warm_)*open_sea;
if(rich_>0.){
vec2 c=q/110.+wide_.rb;
for(int i=0;i<3;i++){vec2 f=textureLod(detail,c*.31+float(i)*.37,4.2).ra-.5;c+=vec2(f.y,-f.x)*.62;}
vec4 bloom=textureLod(detail,c*1.3,log2(max(1.,foot/max(.12,mu)*8.)));
body=mix(body,vec3(.030,.170,.190),smoothstep(.42,.74,bloom.r*.62+bloom.a*.38)*rich_*.55);
}
body=mix(body,body*.55+shown(lakeBody)*.40,.55*(1.-open_sea));
body=mix(body,shown(lakeBody)*vec3(.66,.50,.38),riverShare/max(.001,waterShare));
fetch=mix(mix(.5,1.,open_sea),0.,riverShare/max(.001,waterShare));
shore=sat(far_*2.2)*open_sea;
if(far_>.004&&open_sea>.05){
float a=.6+2.2*(wide_.a-.5);
vec2 up_=vec2(cos(a),-sin(a));
for(int i=0;i<4;i++){
float s=i<1?7.:i<2?16.:i<3?32.:58.;
lee=max(lee,smoothstep(.10,.9,textureLod(high,patchUV(q-up_*s+vec2(up_.y,-up_.x)*s*.10*(gusts.b-.5)),1.2+.5*float(i)).b)*(1.-s/95.));
}
lee*=.75+.5*tint.b;
}
#else
body=mix(body,body*.55+shown(lakeBody)*.40,.55);
#endif
vec3 wet_=waterLight(at,d,q,q,foot,body,fetch,shore,open_*peakSun,height,sat(lee),0.);
col=mix(col,wet_,waterShare);
if(riverGlow>.01)col+=riverGlow*.30*max(vec3(0.),wet_-.45)*(1.-waterShare);
}
float turnOn=-.015-.135*nv(here*610.);
float night=lamps*(1.-smoothstep(turnOn-.030,turnOn+.022,cosSun));
#ifdef LAP
if(night>.001){
vec2 tex=patchUV(q),flat_=patchUV(patchPlace(n)),dx=dFdx(flat_)*sparse.x,dy=dFdy(flat_)*sparse.y;
vec4 photo=textureGrad(groundmap,tex,dx,dy);
#else
if(night>.001&&mapped>.5){
vec2 tex=projectMap(here),flat_=projectMap(ll),dx=dFdx(flat_)*sparse.x,dy=dFdy(flat_)*sparse.y;
vec4 photo=textureGrad(relief,tex,dx,dy);
#endif
col+=night*cityLights(here,tex,dx,dy,photo,1.,texture2D(detail,here*4.6).gr-.5);
}
#ifndef LAP
if(inside<1.)col=mix(surface(n,ll,d,mu,light),col,inside);
#endif
return col;
}
void main(){
orient(acos(1./R)+.355);
horizon=sqrt(R*R-1.);
float dusk=1.-smoothstep(-.24,.16,dot(up,sun));
vec3 d=normalize(ray);
float b=-R*dot(up,d);
float gap=b-horizon,disc=b*b-R*R;
float mu=sqrt(max(0.,disc+1.));
vec3 n=R*up+(b-mu)*d;
vec2 ll=coordinatesAt(n),plane=ground(n);
gradLL=mat2(dFdx(ll)*sparse.x,dFdy(ll)*sparse.y);
gradP=mat2(dFdx(plane)*sparse.x,dFdy(plane)*sparse.y);
float light=sat(dot(d,sun));
float dist=length(sun-d);
beamAngle=.5*(length(dFdx(d))+length(dFdy(d)))*sparse.x;
vec3 sky;
float lift=0.;
vec4 cloud;
float x=0.;
float km=300.;
if(close>.5){
patchFrame();
if(gap>0.)x=meetGround(n,d,mu);
cloud=pickClouds();
cloud.rgb/=max(cloud.a,1e-4);lift=4.5;
}else cloud=cloudLayer(d,b,disc,lift);
if(gap>0.){
if(cloud.a>.985)sky=cloud.rgb;
else if(close>.5)sky=nearby(n,ll,d,b,mu,x,light);
#ifndef LAP
else sky=surface(n,ll,d,mu,light);
#endif
}else{
vec2 a=vec2(atan(d.x,-d.z),asin(d.y))*302.;
vec4 stars=texture2D(lattice,(floor(a)+.5)/512.);
vec2 spot=fract(a)-.64*stars.xy-.18;
float star=pow(stars.z,40.)*exp(-dot(spot,spot)*22.)*mix(.50,1.05,dusk);
sky=vec3(.004,.012,.034)+star*vec3(.76,.87,1.)+vec3(.015,.028,.06)*textureLod(detail,d.xy,2.).r;
sky+=vec3(1.,.90,.76)*(2.1*(1.-smoothstep(.007,.009,dist))+.31*exp(-50.*dist));
}
sky=mix(sky,cloud.rgb,cloud.a);
if(gap>0.)km=mix(6371.*.5*x*(x+2.*mu),close<.5?lift:ocean>.5?mix(1.6,12.,smoothstep(.3,.9,cloud.a)):4.,cloud.a);
bool northern=aurora.x>0.&&dusk>.01;
if(northern){
magneticFrame();
if(gap>0.)sky+=vec3(.050,.150,.058)*auroraWash(n)*(.20+cloud.rgb*cloud.a*9.+sky*2.2);
}
vec3 plain=sky;
sky=scatter(sky,d,b,gap,cloud.a*smoothstep(1.,12.,lift),dusk);
if(close>.5&&gap>0.)sky=mix(sky,plain,.40*(1.-smoothstep(.02,.115,b-mu))*smoothstep(-.02,.2,dot(n,sun)));
if(northern){
vec3 glow=b>0.?curtains(d,b,disc,-1.):vec3(0.);
if(gap<=0.)glow+=curtains(d,b,disc,1.)*(b<=0.?1.:smoothstep(4.,46.,(sqrt(max(1.,-disc))-1.)*6371.));
glow*=mix(.46,1.,smoothstep(1.018,1.060,R));
float strong=max(0.,glow.g-.62);
glow+=vec3(.62,.22,.50)*strong*strong/(strong+.55);
glow=1.-exp(-glow*1.6);
sky=sky+glow*(1.-.55*sky);
}
float sunGap=-R*dot(up,sun)-horizon;
float graze=exp(-abs(sunGap)*18.);
float low_=exp(-max(0.,-sunGap)*16.);
sky+=mix(vec3(.10,.10,.105),vec3(1.,.57,.23),low_)*smoothstep(-.014,.01,-sunGap)*(.48*exp(-10.*dist)+1.15*exp(-38.*dist));
float edge_=b<=0.?0.:gap<0.?exp(-(sqrt(max(0.,R*R-b*b))-1.)*6371./6.5):exp(-max(0.,gap)*92.);
sky+=.80*vec3(1.,.37,.078)*graze*edge_*exp(-dist*4.2);
sky+=.80*vec3(.52,.136,.021)*edge_*exp(-abs(dot(normalize(R*up+b*d),sun))*24.);
float limbNight=1.-smoothstep(-.22,.05,dot(normalize(R*up+b*d),sun));
if(b>0.){
float shellTop=sqrt(max(0.,disc+sq(1.+97./6371.))),shellLow=sqrt(max(0.,disc+sq(1.+83./6371.)));
float shell=(shellTop-shellLow)*(gap>0.?1.:2.)*6371.*smoothstep(80./6371.,330./6371.,R-1.);
sky+=vec3(.120,.150,.052)*(1.-exp(-shell*.0019))*limbNight;
sky+=vec3(.024,.068,.135)*exp(-abs(gap)*65.)*limbNight;
}
gl_FragColor=vec4(sky,km);
}`;function Ai(r){let e=new Ve(new Uint8Array(16384),128,128,Bt);e.magFilter=e.minFilter=$;let o=()=>{let g=new Ve(new Uint8Array(4),1,1);return g.needsUpdate=!0,{value:g}},t=o(),a=o(),l=Hr(()=>yi(t,a)),s=()=>{let g=new Ve(new Uint8Array(4),1,1);return g.needsUpdate=!0,{value:g}},i=Math.PI/180,n={close:{value:0},ocean:{value:0},lap:{value:0},lane:{value:0},bearing:{value:0},rise3d:{value:1.35},high:s(),groundmap:s(),landmap:s(),patchAt:{value:new ge(ca.lon*i,ca.lat*i,ca.halfX,ca.halfY)},...l.uniforms,deck:t,regimes:a,detail:{value:Mi()},curtain:{value:jr()},lampmap:{value:Xr()},tone:{value:new G(.45,0,0)},aurora:{value:new de(.6,0)},winter:{value:0},forms:{value:Ti()},front:{value:new de},storm:{value:new ge},transmittance:{value:Nr()},lamps:{value:1},sun:{value:new G},windTravel:{value:new de},solar:{value:0},origin:{value:new de},elevation:{value:e},R:{value:1.165},lattice:{value:r},dimmer:{value:1},opacity:{value:1},coast:{value:null},region:{value:new de(.228,.549)}},d=`
varying vec3 ray;
void main(){
ray=position;
gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
ray=transpose(mat3(modelMatrix))*position;
gl_Position.z=gl_Position.w*.999999;
}`,p={high:s(),groundmap:s(),landmap:s(),lights:s(),streams:s(),projection:{value:new ge(0,34,1,1)}},h=new zo(n,_i,d,p),b=new Co(n,Po),c={};for(let g of rr)c[g]=new et({uniforms:g==="lap"?Object.assign({},n,p):n,side:uo,depthWrite:!1,vertexShader:d,fragmentShader:Fo(Os,g)});let f=new ue(new Qa(2,2,2),c.map),m=()=>{f.material=c[n.close.value<.5?"map":n.lap.value?"lap":n.ocean.value>.5?"sea":"alps"]},u=(g,_,L)=>Promise.all([b.prepare(g,_,c[L]),L==="map"?void 0:h.prepare(g,L)]).then(()=>!0,()=>!0),w=(g,_)=>{let L=new Me;for(let C of rr)if(c[C]!==f.material){let z=new ue(f.geometry,c[C]);z.frustumCulled=!1,L.add(z)}g.compileAsync(L,_).catch(()=>{}),h.warm(g)};f.frustumCulled=!1,f.renderOrder=2;let k,A=()=>qo().then(g=>{h.uniforms.tempests.value=g}).catch(g=>console.warn("Hurricane map unavailable",g)),M=()=>Vo().then(g=>{h.uniforms.veilmap.value=g}).catch(g=>{h.uniforms.veils.value=0,console.warn("Cirrus unavailable",g)}),x=g=>k??=Promise.all([wi(g),A(),M()]).then(([_])=>{n.high.value=_.high,n.groundmap.value=_.ground,n.landmap.value=_.land,n.close.value=1}).catch(_=>console.warn("Close-up maps unavailable",_)),y;return Object.assign(f,{geography:l,zoom:x,circle:g=>y??=gi(g).then(_=>(p.high.value=_.high,p.groundmap.value=_.ground,p.landmap.value=_.land,p.lights.value=_.lights,p.streams.value=_.streams,!0)),sky:h,steady:b,prepare:u,dress:m,warm:w,fallback:()=>{n.coast.value??=Vs()}})}var Oo=34,sr=62,Ds=`
uniform sampler2D weather;
uniform vec4 skyBox,sunPatch;
uniform mat4 toPicture;
uniform vec3 eyeAt;
uniform float lane,sea;
attribute vec3 heart;
varying vec2 km;
varying float power;
vec3 onGlobe(vec2 q){
if(lane>-1e8){float a=(q.x-lane)/6371.,s=q.y/6371.;return vec3(sqrt(1.-s*s)*sin(a),s,sqrt(1.-s*s)*cos(a));}
return normalize(vec3(q,6371.));
}
void main(){
km=position.xy*${sr.toFixed(1)};
vec2 at=(heart.xy-skyBox.xy)/skyBox.zw*.5+.5;
float storm=textureLod(weather,at,2.5).a;
power=heart.z*(sea>.5?smoothstep(.80,.95,storm):smoothstep(.10,.35,storm)*(.30+.70*smoothstep(.49,.60,storm)));
vec3 n=onGlobe(heart.xy);
power*=1.-smoothstep(-.10,.05,dot(n,normalize(sunPatch.xyz)));
gl_Position=vec4(2.,2.,2.,1.);
if(power<.01||min(at.x,at.y)<.02||max(at.x,at.y)>.98||dot(n,eyeAt)<1.)return;
gl_Position=toPicture*vec4(onGlobe(heart.xy+km)*(1.+10.6/6371.),1.);
}`,Gs=`
precision highp float;
uniform sampler2D sheet,earth;
uniform float dimmer;
varying vec2 km;
varying float power;
void main(){
ivec2 px=ivec2(gl_FragCoord.xy);
vec4 seen=texelFetch(earth,px,0);
if(seen.a<0.)discard;
float cloud=clamp(texelFetch(sheet,px,0).a,0.,1.),r=dot(km,km),rim=1.-smoothstep(.55,1.,r/${(sr*sr).toFixed(1)});
float relief=clamp(dot(seen.rgb,vec3(.3,.5,.2))/(.012+.085*cloud),.40,1.75);
vec3 glow=vec3(.80,.87,1.06)*(1.0*exp(-r/70.)+.34*exp(-r/430.))+vec3(.17,.09,.36)*exp(-r/900.);
gl_FragColor=vec4(min(vec3(.97),glow*power*rim*dimmer*(cloud*relief+.05)),1.);
}`,Li=256,Za=(r,e,o)=>{let t=Math.imul(r,374761393)^Math.imul(e,668265263)^Math.imul(o,1274126177);return t=Math.imul(t^t>>>13,1103515245),t=Math.imul(t^t>>>15,2246822519),((t^t>>>16)>>>0)/4294967296},Do=class{constructor(e,o){this.sky=e;let t=new xt(2,2),a=this.shape,l=e.uniforms;a.index=t.index,a.setAttribute("position",t.getAttribute("position")),a.setAttribute("heart",this.heart),this.heart.setUsage(xo),this.material=new et({vertexShader:Ds,fragmentShader:Gs,side:ot,depthTest:!1,depthWrite:!1,blending:Pa,blendSrc:sa,blendDst:ho,uniforms:{weather:l.weather,skyBox:l.skyBox,sunPatch:l.sunPatch,eyeAt:l.eyeAt,sheet:l.sheet,toPicture:{value:e.place},lane:{value:0},sea:{value:0},earth:{value:null},dimmer:o}});let s=new ue(a,this.material);s.frustumCulled=!1,this.scene.add(s)}sky;heart=new Et(new Float32Array(Li*3),3);shape=new Zt;material;scene=new Me;camera=new mt;ready=!1;prepare(e){e.compileAsync(this.scene,this.camera).catch(()=>{}).then(()=>{this.ready=!0})}draw(e,o,t){let a=this.sky.uniforms,l=a.sunPatch.value,s=a.sunShip.value,i=a.breeze.value;if(!this.ready||a.opacity.value<=0||!a.skyMix.value.z&&!a.ocean.value||l.z>.12)return;let n=Math.floor((s.x-i.x)/Oo),d=Math.floor((s.y-i.y)/Oo),p=19,h=this.heart.array,b=0;for(let m=d-p;m<=d+p;m++)for(let u=n-p;u<=n+p&&b<Li;u++){let w=t*.5+Za(u,m,-1)*19,k=Math.floor(w),A=w-k;if(A>.45||Za(u,m,k*4)<.52)continue;let M=.17+.1*Za(u,m,k*4+1),x=Math.exp(-26*A)+(A>.09?.8*Math.exp(-30*(A-.09)):0)+(A>M?Math.exp(-17*(A-M)):0);x<.02||(h[b*3]=(u+.2+.6*Za(u,m,k*4+2))*Oo+i.x,h[b*3+1]=(m+.2+.6*Za(u,m,k*4+3))*Oo+i.y,h[b*3+2]=x*(.55+.9*Za(m,u,k)),b++)}if(!b)return;this.shape.instanceCount=b,this.heart.needsUpdate=!0;let c=this.material.uniforms,f=e.autoClear;c.toPicture.value=this.sky.place,c.lane.value=a.lap.value?a.lane.value:-1e9,c.sea.value=a.ocean.value,c.earth.value=o,e.autoClear=!1,e.render(this.scene,this.camera),e.autoClear=f}};var nr=[[29.475,3.76,1.67,25.2],[84.83,.12,1,25.2],[19.275,4.025,1.67,23],[40.77,3.275,1.699,23],[12.75,5.705,1,18],[0,4.5,1,17.1],[-14.495,1.18,1.603,17],[40.77,6.065,1.658,20],[-20.385,.19,1,20],[437.065,3.22,1.717,20],[-39.73,5,1,20]],Si=[[35.98738,1.21638,1.54,23.716],[11.69718,9.9957,1,17.996],[13.08714,5.12622,1.772,12.364],[-22.63294,1.76924,1.617,9.812],[71.05802,.8184,1,9.152],[0,2.27766,1,8.756],[-9.58584,2.43254,1.617,8.184],[-11.28864,.11506,1,9.152],[-166.7765,3.09606,1.713,10.648],[-7.5911,1.32682,1.805,11.44],[-16.7662,3.98068,1,12.276],[-7.70286,1.21638,1.617,13.42],[-11.97328,26,1,17.996]],Ma=(r,e,o)=>new G(r,e,o),Ca=(r,e,o,t)=>new ge(r,e,o,t),Fi={photo:{glass:Si,stop:.42,zoom:.62,blades:9,round:.1,coat:[520,610,470,560,640,500,590,450,660,530,600,480],coated:.3,ghosts:.24,level:.56,star:1,starSize:.95,turn:.21,rough:.05,glow:Ca(3.2,.03,.2,.2),tint:Ma(1,.985,1.02),veil:.01,streak:0,squeeze:1,ring:0,dust:.5},cinema:{glass:nr,stop:.62,zoom:1,blades:8,round:.3,coat:[590,470,640,520,450,560,610,490,660,540],coated:.45,ghosts:.2,level:.58,star:1.15,starSize:.8,turn:.39,rough:.012,glow:Ca(2.8,.027,.26,.22),tint:Ma(1,.97,.93),veil:.022,streak:.1,squeeze:1,ring:.12,dust:.25},wide:{glass:Si,stop:.7,zoom:.62,blades:11,round:.62,coat:[640,600,670,580,650,690,620,560,660,630,600,680],coated:.55,ghosts:.46,level:.55,star:.22,starSize:.6,turn:.1,rough:.01,glow:Ca(2.8,.026,.22,.2),tint:Ma(.93,.98,1.06),veil:.016,streak:1,squeeze:.52,ring:0,dust:.1},seventies:{glass:nr,stop:.8,zoom:1.15,blades:6,round:.05,coat:[430,470,410,700,450,480,720,430,460,690],coated:.95,ghosts:.2,level:.5,star:.8,starSize:.85,turn:.52,rough:.006,glow:Ca(2.8,.032,.4,.34),tint:Ma(1.06,.93,.76),veil:.05,streak:0,squeeze:1,ring:.62,dust:.35},eye:{glass:nr,stop:1,zoom:1,blades:40,round:1,coat:[550],coated:0,ghosts:0,level:1,star:1,starSize:.66,turn:0,rough:.03,glow:Ca(3,.022,.3,.13),tint:Ma(1,.98,.95),veil:.012,streak:0,squeeze:1,ring:.3,dust:0}};function lr(r,e,o,t,a=-1,l=-1){let[s,i]=t,n=[0,0],d=h=>h?e[h-1]:1,p=(h,b)=>{for(let c=h;c<b;c++){let[f,m]=r[c];f?i=(d(c)*i-(e[c]-d(c))*s/f)/e[c]:n=[s,i],c<r.length-1&&(s+=i*m)}};if(a<0)p(0,r.length);else{p(0,a),i+=2*s/r[a][0];for(let h=a-1;h>l;h--){s+=i*r[h][1];let b=r[h][0];b&&(i=(e[h]*i+(d(h)-e[h])*s/b)/d(h))}s+=i*r[l][1],i-=2*s/r[l][0],s+=i*r[l][1],p(l+1,r.length)}return{stop:n,film:[s+i*o,i]}}function zi(r,e,o,t,a){if(r>1&&e>1)return((r-e)/(r+e))**2;let l=Math.max(1.38,Math.sqrt(r*e)),s=(r-l)/(r+l),i=(l-e)/(l+e),n=2*s*i*Math.cos(Math.PI*t/o);return a*(s*s+i*i+n)/(1+s*s*i*i+n)}function Us(r){let e=[615,540,460],o=[-.42,0,.62],t=r.glass,a=t.findIndex(m=>!m[0]),l=[],s=o.map(m=>t.map(([,,u])=>u>1?u+m*(u-1)/Math.min(64,Math.max(25,64-(u-1.5)*110)):1)),[i,n]=lr(t,s[1],0,[1,0]).film,d=-i/n,p=-1/n,h=t[0][3]/2,b=t[a][3]/2*r.stop;for(let m=0;m<t.length;m++)for(let u=m+1;u<t.length;u++){if(m<a!=u<a||m===a||u===a)continue;let w={place:[],size:[],aPlace:[],aSize:[],colour:[],power:0};e.forEach((k,A)=>{let M=s[A],x=L=>L?M[L-1]:1,y=lr(t,M,d,[1,0],u,m),S=lr(t,M,d,[0,1],u,m),g=y.film[0],_=y.stop[0];w.place.push(S.film[0]/p),w.size.push(Math.abs(g)*h/p*r.zoom),w.aPlace.push((S.film[0]-g*S.stop[0]/_)/p),w.aSize.push(Math.abs(g/_)*b/p*r.zoom),w.colour.push(zi(x(u),M[u],k,r.coat[u%r.coat.length],r.coated)*zi(M[m],x(m),k,r.coat[m%r.coat.length],r.coated)/Math.max(.02,g*g))}),w.power=Math.max(...w.colour),w.aSize[1]<2.6&&w.aSize.every(isFinite)&&l.push(w)}l.sort((m,u)=>u.power-m.power);let c=l[Math.min(l.length-1,3)]?.power||1,f=[0,1,2].map(m=>l.reduce((u,w)=>u+w.colour[m]/w.power,0)/l.length);for(let m of l)m.colour=m.colour.map((u,w)=>u*(f[0]+f[1]+f[2])/3/f[w]);for(let m of l){let u=Math.min(1.5,(m.power/c)**r.level)/m.power;m.colour=m.colour.map(w=>w*u*r.ghosts)}return l}var Ks="varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",Ns=`
precision highp float;
uniform sampler2D probe;
uniform mat3 aim;
uniform vec3 up;
uniform float R,reach,disc;
void main(){
vec4 sum=vec4(0.);vec2 mid=vec2(0.);float all=0.;
for(int i=0;i<576;i++){
vec2 p=(vec2(float(i%24),float(i/24))+.5)/12.-1.;
float r=length(p)*reach/disc;
float w=smoothstep(1.06,.94,r)*(.45+.55*sqrt(max(0.,1.-r*r)));
if(w<=0.)continue;
all+=w;
float open_=textureLod(probe,p*.5+.5,0.).r;
if(open_<=0.)continue;
vec3 d=normalize(aim*vec3(p*reach,-1.));
float b=-R*dot(up,d);
vec3 air=vec3(1.);
if(b>0.){
float km=(sqrt(max(0.,R*R-b*b))-1.)*6371.;
air=km<=0.?vec3(0.):exp(-70.7*vec3(.040,.099,.222)*exp(-km/8.)-10.*exp(-km/1.5))*smoothstep(1.,9.,km);
}
w*=open_;
sum+=w*vec4(air,1.);
mid+=w*dot(air,vec3(.4,.5,.1))*p;
}
float bright=dot(sum.rgb,vec3(.4,.5,.1));
gl_FragColor=gl_FragCoord.x<1.?sum/max(all,1e-4):vec4(mid/max(bright,1e-4)*reach,0.,1.);
}`,Ws=`
precision highp float;
varying vec2 st;
uniform vec4 edge[MOST];
uniform vec3 speck[48];
uniform vec3 colour;
uniform float scale,specks,keep;
uniform int edges,parts;
uniform vec2 slip;
void main(){
vec2 k=((st*2.-1.)+slip)*scale;
float k2=max(dot(k,k),1e-4);
vec2 f=vec2(0.);
vec2 blade=vec2(0.);float apart=0.,grain=mix(smoothstep(.10,.55,length(st*2.-1.)),1.,step(.9,keep))*keep;
for(int i=0;i<edges;i++){
vec2 a=edge[i].xy,b=edge[i].zw,e=b-a,m=.5*(a+b);
float h=.5*dot(k,e),s=abs(h)<1e-3?1.:sin(h)/h,c=(k.x*e.y-k.y*e.x)*s/k2,t=dot(k,m);
vec2 g=c*vec2(cos(t),sin(t));
f+=g;blade+=g;
if((i+1)%parts==0){apart+=dot(blade,blade)*(.35+1.3*fract(sin(float(i/parts)*78.233+4.1)*43758.5453));blade=vec2(0.);}
}
if(specks>0.)for(int i=0;i<48;i++){
vec3 q=speck[i];
float x=q.z*q.z*k2,t=dot(k,q.xy);
f-=specks*3.1416*q.z*q.z*exp(-x*.125)*vec2(sin(t),-cos(t));
}
gl_FragColor=vec4(colour*mix(apart,dot(f,f),grain)*k2,1.);
}`,Is=`
uniform sampler2D seen;
uniform mat4 view_;
uniform vec2 sun;
uniform float power,squeeze;
attribute vec3 place,size,aPlace,aSize,tint;
varying vec2 at;
varying vec3 c_,s_,ca_,sa_,t_;
void main(){
vec4 light=texelFetch(seen,ivec2(0),0);
c_=place;s_=size;ca_=aPlace;sa_=aSize;t_=tint*light.rgb*power;
float big=max(aSize.x,max(aSize.y,aSize.z))*1.06+.004;
vec2 lo=min(min(aPlace.x,aPlace.y),aPlace.z)*sun,hi=max(max(aPlace.x,aPlace.y),aPlace.z)*sun;
vec2 mid=.5*(lo+hi),half_=abs(hi-lo)*.5+big*vec2(squeeze,1.);
at=mid+position.xy*half_;
bool dark=light.a<=0.||max(t_.r,max(t_.g,t_.b))<.0004||length((aPlace.y-place.y)*sun)>size.y+aSize.y;
gl_Position=dark?vec4(2.,2.,2.,1.):vec4(view_[0][0]*at.x-view_[2][0],view_[1][1]*at.y-view_[2][1],0.,1.);
}`,Hs=`
precision highp float;
uniform vec2 sun;
uniform float blades,round_,turn_,squeeze,dust;
varying vec2 at;
varying vec3 c_,s_,ca_,sa_,t_;
float opening(vec2 p){
float r=length(p),a=atan(p.y,p.x)+turn_,w=6.2831853/blades;
float flat_=r*cos(mod(a,w)-.5*w)/cos(.5*w*.72);
return mix(flat_,r,round_);
}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
vec3 light=vec3(0.);
vec2 thin=vec2(1./squeeze,1.);
for(int i=0;i<3;i++){
vec2 a=(at-ca_[i]*sun)*thin/sa_[i],p=(at-c_[i]*sun)*thin/s_[i];
float e=opening(a),r=length(p);
float soft=clamp(.0052*(1.+abs(ca_[i]))/sa_[i],.010,.5);
float in_=(1.-smoothstep(1.-soft,1.+soft*.4,e))*(1.-smoothstep(.90,1.02,r));
if(in_<=0.)continue;
float x=max(0.,1.-e);
float rim=.62+.55*e*e*e+.20*cos(sqrt(x)*46.)*exp(-x*9.);
light[i]=in_*rim;
}
if(dust>0.&&light.g>0.){
vec2 q=(at-ca_.g*sun)/sa_.g*7.+ca_.g*13.,c=floor(q);
float h=hash(c),r=length(fract(q)-.5-.28*(vec2(hash(c+3.),hash(c+7.))-.5));
light*=1.-dust*.30*step(.80,h)*smoothstep(.05+.16*h*h,.02,r)*smoothstep(.06,.2,sa_.g);
}
gl_FragColor=vec4(light*t_,1.);
}`,js=`
uniform sampler2D seen;
uniform mat4 view_;
uniform vec2 sun;
uniform float power,burst;
varying vec2 st;
varying vec3 light;
void main(){
vec4 s=texelFetch(seen,ivec2(0),0);
light=s.rgb*power/pow(max(s.a,.02),.35);
st=position.xy;
vec2 at=sun+texelFetch(seen,ivec2(1,0),0).xy+position.xy*burst;
gl_Position=s.a<=0.?vec4(2.,2.,2.,1.):vec4(view_[0][0]*at.x-view_[2][0],view_[1][1]*at.y-view_[2][1],0.,1.);
}`,Qs=`
precision highp float;
uniform sampler2D star;
uniform float gain,burst;
varying vec2 st;
varying vec3 light;
void main(){
float r=length(st);
vec3 s=textureLod(star,st*.5+.5,0.).rgb/max(pow(r,1.5),.0009);
s*=mix(.4,1.,smoothstep(.0,.05,r*burst));
gl_FragColor=vec4(s*light*gain*(1.-smoothstep(.72,1.,r)),1.);
}`,Ys=`
uniform sampler2D seen;
uniform mat4 view_;
varying vec2 st,at;
varying vec3 light;
varying vec2 mid_;
varying float share_;
void main(){
vec4 s=texelFetch(seen,ivec2(0),0);
light=s.rgb/pow(max(s.a,.02),.35);share_=s.a;
mid_=texelFetch(seen,ivec2(1,0),0).xy;
st=uv;
at=vec2((position.x+view_[2][0])/view_[0][0],(position.y+view_[2][1])/view_[1][1]);
gl_Position=s.a<=0.?vec4(2.,2.,2.,1.):vec4(position.xy,0.,1.);
}`,Xs=`
precision highp float;
uniform sampler2D lens;
uniform vec2 sun;
uniform vec4 glow;
uniform vec3 tint;
uniform float power,veil,streak,ring,squeeze;
varying vec2 st,at,mid_;
varying vec3 light;
varying float share_;
void main(){
vec2 o=at-sun-mid_;
o.x*=mix(1.,.82,step(squeeze,.99));
float r2=dot(o,o),r=sqrt(r2);
vec3 sum=textureLod(lens,st,0.).rgb;
float core=glow.x*exp(-r2/(glow.y*glow.y))+glow.x*.30*exp(-r/(glow.y*1.5));
float wide=glow.z*glow.w*glow.w*.20/(r2+glow.w*glow.w*.20)*exp(-r*1.5);
sum+=light*tint*power*(core+wide+veil);
if(streak>0.){
float x=abs(o.x),y=abs(o.y);
float line=exp(-y/.0032)*1.15/(1.+x*2.6)+exp(-y/.016)*.20/(1.+x*4.);
vec3 blue=mix(vec3(1.),vec3(.16,.42,1.),smoothstep(.0,.16,x));
for(int i=0;i<3;i++){
float c=i<1?-.55:i<2?-1.25:.45,q=abs(at.y-c*sun.y);
line+=(i<1?.10:.055)*exp(-q/.0042)*exp(-abs(at.x-c*sun.x)*2.4);
}
sum+=light*power*streak*line*blue*(1.-smoothstep(1.2,2.6,x));
}
if(ring>0.){
vec3 w=(r-vec3(.452,.430,.408))/.017;
float a=atan(o.y,o.x),part=.55+.45*sin(a*3.+1.7)*sin(a*7.-.6);
sum+=light*power*ring*.085*part*exp(-w*w);
}
sum=1.-exp(-sum);
float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
gl_FragColor=vec4(max(vec3(0.),sum+grain/255.),1.);
}`,cr=54,fa=48,Pi=48,Ci=.0083,Ri=.0098,Go=class{probe=new Pe(Pi,Pi,{generateMipmaps:!1,minFilter:$,magFilter:$});seen=new Pe(2,1,{type:Je,depthBuffer:!1,minFilter:Ke,magFilter:Ke});star=new Pe(1024,1024,{type:Je,depthBuffer:!1,generateMipmaps:!1,minFilter:$,magFilter:$});lens=new Pe(4,4,{type:Je,depthBuffer:!1,minFilter:$,magFilter:$});eye=new ko(2*Math.atan(Ri)*180/Math.PI,1,.025,90);solid=new et({side:ot,fragmentShader:"void main(){gl_FragColor=vec4(0.,0.,0.,1.);}",vertexShader:`attribute vec3 offset;void main(){vec4 p=vec4(position+offset,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
gl_Position=projectionMatrix*viewMatrix*modelMatrix*p;}`});u={probe:{value:this.probe.texture},seen:{value:this.seen.texture},star:{value:this.star.texture},lens:{value:this.lens.texture},aim:{value:new go},up:{value:new G},R:{value:1.1},reach:{value:Ri},disc:{value:Ci},view_:{value:new se},sun:{value:new de},power:{value:1},squeeze:{value:1},blades:{value:9},round_:{value:0},turn_:{value:0},dust:{value:0},burst:{value:1},gain:{value:0},glow:{value:Ca(0,1,0,1)},tint:{value:Ma(1,1,1)},veil:{value:0},streak:{value:0},ring:{value:0},edge:{value:Array.from({length:cr},()=>Ca(0,0,0,0))},edges:{value:0},speck:{value:Array.from({length:48},()=>Ma(0,0,0))},specks:{value:0},keep:{value:0},parts:{value:1},colour:{value:Ma(1,1,1)},scale:{value:1},slip:{value:new de}};page;flatScene=new Me;lensScene=new Me;camera=new mt;ghosts;seenPass;starPass;overPass;name="off";baked=0;clearing=new Ft;strength=1;constructor(){let e=(s,i={})=>new et({uniforms:this.u,vertexShader:Ks,fragmentShader:s,depthTest:!1,depthWrite:!1,blending:rt,...i}),o={blending:Pa,blendSrc:sa,blendDst:sa};this.solid.defaultAttributeValues={...this.solid.defaultAttributeValues,offset:[0,0,0]},this.seenPass=e(Ns),this.starPass=e(Ws.replace("MOST",String(cr)),o),this.overPass=e(Xs,{vertexShader:Ys,blending:Pa,blendSrc:sa,blendDst:ho});let t=new xt(2,2);this.page=new ue(t,this.seenPass),this.page.frustumCulled=!1,this.flatScene.add(this.page);let a=new Zt;a.index=t.index,a.setAttribute("position",t.getAttribute("position")),this.ghosts=new ue(a,e(Hs,{vertexShader:Is,...o})),this.ghosts.frustumCulled=!1;let l=new ue(t,e(Qs,{vertexShader:js,...o}));l.frustumCulled=!1,this.lensScene.add(this.ghosts,l)}state="new";prepare(e,o=()=>{}){if(this.state!=="new")return;this.state="busy";let t=e.getRenderTarget(),a=new Me,l=[];for(let i of[this.seenPass,this.starPass]){let n=new ue(this.page.geometry,i);n.frustumCulled=!1,a.add(n)}e.setRenderTarget(this.lens),l.push(e.compileAsync(a,this.camera),e.compileAsync(this.lensScene,this.camera)),e.setRenderTarget(t);let s=new Me;s.add(new ue(this.page.geometry,this.overPass)),l.push(e.compileAsync(s,this.camera)),Promise.all(l).catch(()=>{}).then(()=>{this.state="ready",o()})}get ready(){return this.state==="ready"}get done(){return this.name==="off"||this.baked>=fa}choose(e){if(e===this.name||(this.name=e,e==="off"))return;let o=Fi[e],t=this.u;this.baked=0,t.squeeze.value=o.squeeze,t.blades.value=o.blades,t.round_.value=o.round,t.turn_.value=o.turn,t.dust.value=o.dust,t.burst.value=o.starSize,t.glow.value.copy(o.glow),t.tint.value.copy(o.tint),t.veil.value=o.veil,t.streak.value=o.streak,t.ring.value=o.ring;let a=o.ghosts?Us(o):[],l=this.ghosts.geometry;for(let b of["place","size","aPlace","aSize"])l.setAttribute(b,new Et(new Float32Array(a.flatMap(c=>c[b])),3));l.setAttribute("tint",new Et(new Float32Array(a.flatMap(b=>b.colour)),3)),l.instanceCount=a.length,this.ghosts.visible=a.length>0;let s=7,i=()=>(s=s*16807%2147483647)/2147483647-.5,n=o.round<.99&&o.blades*3<=cr?3:1,d=o.blades*n,p=[],h=Array.from({length:o.blades},()=>[1+i()*o.rough*2,i()*o.rough*2]);for(let b=0;b<o.blades;b++){let[c,f]=h[b],[m,u]=h[(b+1)%o.blades],w=2*Math.PI/o.blades,k=o.turn+b*w+f,A=o.turn+(b+1)*w+u;for(let M=0;M<n;M++){let x=M/n,y=(1-x)*c*Math.cos(k)+x*m*Math.cos(A),S=(1-x)*c*Math.sin(k)+x*m*Math.sin(A),g=Math.hypot(y,S),_=1+(1/g-1)*o.round*.35;p.push([y*_,S*_])}}p.forEach(([b,c],f)=>{let[m,u]=p[(f+1)%d];t.edge.value[f].set(b,c,m,u)}),t.edges.value=d,t.parts.value=n,t.keep.value=e==="eye"?1:.35,t.specks.value=e==="eye"?1:e==="photo"?.16:0,t.speck.value.forEach(b=>{let c=Math.sqrt(i()+.5)*.94,f=i()*2*Math.PI;b.set(c*Math.cos(f),c*Math.sin(f),.03+.055*(i()+.5))})}bake(e,o){let t=this.u;e.setRenderTarget(this.star),this.baked||(e.setClearColor(0,0),e.clear()),this.page.material=this.starPass;let a=Fi[this.name];for(let l=0;l<o&&this.baked<fa;l++){let s=this.baked++,i=(s*.618034+.5/fa)%1,n=400+300*i,d=(b,c)=>Math.exp(-(((n-b)/c)**2));t.colour.value.set((1.1*d(605,52)+.28*d(445,24))*.8,d(545,50)*.96,1.4*d(452,36)).multiplyScalar(1/fa),t.scale.value=(this.name==="eye"?250:this.name==="photo"?330:240)*540/n;let p=s*2.39996,h=(this.name==="eye"?.0085:.005)/a.starSize*Math.sqrt((s+.5)/fa);t.slip.value.set(h*Math.cos(p),h*Math.sin(p)),e.render(this.flatScene,this.camera)}t.gain.value=a.star*(this.name==="eye"?.013:this.name==="photo"?.115:.06)*fa/this.baked*at.smoothstep(this.baked,0,fa)}draw(e,o,t,a,l,s,i){if(this.name==="off"||this.strength<=0||!this.ready)return!1;let n=this.u,d=t.projectionMatrix.elements,p=Math.acos(1/s)+.355;n.up.value.set(0,Math.cos(p),Math.sin(p)),n.R.value=s;let h=-s*n.up.value.dot(l);if(h>0&&Math.sqrt(Math.max(0,s*s-h*h))<1-Ci*h*1.2)return!1;let b=l.clone().applyQuaternion(a.quaternion),c=b.clone().transformDirection(t.matrixWorldInverse);if(c.z>-.12)return!1;let f=-c.x/c.z,m=-c.y/c.z,u=Math.max(Math.abs(d[0]*f-d[8]),Math.abs(d[5]*m-d[9]))-1,w=1-at.smoothstep(u,.02,.42);if(w<=0)return!1;n.sun.value.set(f,m),n.view_.value.copy(t.projectionMatrix),n.power.value=this.strength*w;let k=e.getRenderTarget(),A=e.autoClear,M=e.getClearAlpha();e.getClearColor(this.clearing),e.autoClear=!1,this.baked<fa&&this.bake(e,i?fa:1),this.eye.position.setFromMatrixPosition(t.matrixWorld),this.eye.up.set(0,1,0).transformDirection(t.matrixWorld),this.eye.lookAt(b.clone().multiplyScalar(10).add(this.eye.position)),this.eye.updateMatrixWorld(),n.aim.value.setFromMatrix4(new se().makeRotationFromQuaternion(a.quaternion.clone().invert()).multiply(new se().extractRotation(this.eye.matrixWorld)));let x=[];o.traverseVisible(_=>{let L=_.material;(_===a||L&&(Array.isArray(L)?L.every(C=>C.transparent):L.transparent))&&x.push(_)});for(let _ of x)_.visible=!1;let y=o.overrideMaterial,S=o.background;o.overrideMaterial=this.solid,o.background=null,e.setRenderTarget(this.probe),e.setClearColor(16777215,1),e.clear(),e.render(o,this.eye),o.overrideMaterial=y,o.background=S;for(let _ of x)_.visible=!0;e.setRenderTarget(this.seen),this.page.material=this.seenPass,e.render(this.flatScene,this.camera);let g=e.getDrawingBufferSize(new de).multiplyScalar(.5).ceil();return(this.lens.width!==g.x||this.lens.height!==g.y)&&this.lens.setSize(g.x,g.y),e.setRenderTarget(this.lens),e.setClearColor(0,1),e.clear(),e.render(this.lensScene,this.camera),e.setRenderTarget(k),this.page.material=this.overPass,e.render(this.flatScene,this.camera),e.setClearColor(this.clearing,M),e.autoClear=A,!0}read(e){let o=new Uint16Array(8);return e.readRenderTargetPixels(this.seen,0,0,2,1,o),Array.from(o,t=>+Sr.fromHalfFloat(t).toFixed(4))}};var Zs=2*Math.PI*6371,fr={march:[0,.78],june:[23,0],september:[0,.12],december:[-23,1]};function Bi(r,e,o,t,a,l=!1){let s=Ai(Kr().noise),i=s.material.uniforms,n={value:1},d=new Do(s.sky,n),p=new Go;e.add(s);let h=[0,0,0,0,0,0],b=new G,c={flown:0,minutes:720,km:400,flight:0,speed:0,season:"june",clouds:55,pitch:0,near:!1,band:!1,built:!1,mapped:!1,begun:!1};i.look.value.fromArray(fi.mixed),i.build.value.fromArray(mi.mixed),i.veils.value=.55,i.aurora.value.x=.6,i.lamps.value=1;function f(){let x=Xa(c.flown/6371);i.lap.value=Number(c.band),i.close.value=Number(c.band),i.ocean.value=0,i.roof.value=12.5,i.lane.value=c.flown,i.bearing.value=x.bearing,i.region.value.set(x.lon,x.lat),i.R.value=1+c.km/6371}function m(){let[x,y]=[13,30];i.tone.value.fromArray(Zr.med),i.front.value.set(0,0),i.winter.value=fr[c.season][1],i.storm.value.set(0,0,0,1),i.origin.value.set(x*Math.PI/180,y*Math.PI/180),c.mapped=!0,f(),t()}let u=()=>{let x=c.minutes*Math.PI/720-Math.PI,y=i.region.value.y,S=fr[c.season][0]*Math.PI/180,g=Math.cos(S),_=Math.sin(S),L=Math.cos(x)*g,C=_*Math.cos(y)-L*Math.sin(y),z=_*Math.sin(y)+L*Math.cos(y),R=Math.acos(1/i.R.value)+.355,E=i.bearing.value,q=-Math.sin(x)*g*Math.cos(E)+C*Math.sin(E),K=C*Math.cos(E)+Math.sin(x)*g*Math.sin(E);return i.sun.value.set(q,K*Math.sin(R)+z*Math.cos(R),z*Math.sin(R)-K*Math.cos(R)),i.solar.value=at.clamp(z+.16,0,1),z},w={sunWay:{value:new G(0,1,0)},sunTone:{value:new Ft},earthWay:{value:new G},earthTone:{value:new Ft}};function k(){let x=u(),y=i.R.value,S=Math.acos(1/y)+.355;b.copy(i.sun.value).applyQuaternion(s.quaternion).normalize(),w.sunWay.value.copy(b),w.earthWay.value.set(0,-Math.cos(S),-Math.sin(S)).applyQuaternion(s.quaternion);let g=Math.asin(at.clamp(x,-1,1))+Math.acos(1/y),_=g/.0093,L=at.smoothstep,C=L(_,-.5,.6),z=C*(.55+.45*L(_,0,3)),R=C*(.2+.8*L(_,.2,5)),E=C*(.06+.94*L(_,.8,8));w.sunTone.value.setRGB(2.5*z,2.42*R,2.28*E);let q=L(x,-.16,.75),K=L(x,-.22,.1)*(1-L(x,.05,.45));w.earthTone.value.setRGB(.0022+.3*q+.03*K,.0032+.4*q+.022*K,.0065+.56*q+.024*K)}let A=()=>l?Promise.all([qo().then(x=>{s.sky.uniforms.tempests.value=x}),Vo().then(x=>{s.sky.uniforms.veilmap.value=x})]).then(()=>{i.close.value=1}):s.zoom(r),M=Promise.all([s.geography.select("med",m),s.prepare(r,o,"lap").then(()=>{c.built=!0,a("Earth shaders")}),A().then(()=>{c.near=!0,a("maps near")}),s.circle(r).then(x=>{c.band=x,f(),a("maps round")})]).then(t);return s.geography.ready()&&m(),{space:s,uniforms:i,state:c,light:w,flare:p,dimmer:n,jobs:M,shine:k,place:f,get ready(){return c.mapped&&s.geography.ready()&&c.built&&c.near&&c.band},jump(x,y){let S=x/360*Zs,g=Xa(c.flown/6371).lon,_=Xa(S/6371).lon;c.minutes=y===void 0?(c.minutes+(_-g)*720/Math.PI+2880)%1440:y*60,c.flown=S,f()},setFlare(x,y=1){p.choose(x),p.strength=y},advance(x){if(x&&c.speed){c.flight+=x;let _=Xa(c.flown/6371).lon;c.flown+=x*c.speed;let L=Xa(c.flown/6371).lon-_;c.minutes=(c.minutes+(L<-1?L+2*Math.PI:L)*720/Math.PI+1440)%1440,f()}let y=c.flight;s.rotation.set(c.pitch*Math.PI/180+.006*Math.sin(y*.113),.01*Math.sin(y*.072),.008*Math.sin(y*.133)),s.updateMatrixWorld(),i.windTravel.value.set(y*16e-5,0),i.aurora.value.y=y,i.opacity.value=c.clouds*.01,i.winter.value=fr[c.season][1],k();let S=di("world",c.minutes,c.season),g=c.begun&&x?1-Math.exp(-x*.6):1;S.forEach((_,L)=>{h[L]+=(_-h[L])*g}),i.skyMix.value.set(h[0],h[1],h[2],h[3]),i.mist.value=h[4]<.03?0:h[4],i.frontal.value=h[5]<.02?0:h[5],i.breeze.value.set(y*.022,-y*.007),i.pulse.value=11+y,c.begun=!0},draw(x,y,S,g,_){return s.sky.draw(r,e,o,s,x,y,_),s.dress(),s.steady.draw(r,e,o,s,x,S||.0167,_,g),s.steady.picture},after(x,y){return x&&d.draw(r,s.steady.picture,c.flight),p.draw(r,e,o,s,i.sun.value,i.R.value,y)},prepareLater(){p.prepare(r,t),d.prepare(r)}}}var co=[[0,3.12,6.5,0,2.4,-6,3.5],[.05,3.12,7,4,2.5,3],[.05,3.12,7.7,3,2.3,14],[0,3.12,8.9,0,1.9,16],[0,1.72,13.5,0,1.5,24],[0,1.62,15.8,0,1.6,27,.6],[-.5,1.62,17.9,-3.2,1.35,15.2,1.8],[.3,1.6,19.1,-.4,1.1,24],[1.1,1.6,20.5,2.6,.9,25,1.2],[1.8,1.6,20.5,1.9,.1,14],[1.8,-.1,16.9,1.8,-2.1,10.5],[1.75,-2.16,13.2,.2,-2.6,9.4,.8],[.5,-2.17,12.7,-.4,-2.5,19],[0,-2.17,14.8,0,-2.3,25],[0,-2.17,21.2,-1.2,-2.35,23.4],[-.55,-2.17,22.2,-3,-2.5,21.7],[-1.5,-2.15,22,-4.4,-2.9,20.8,2],[-.45,-2.17,22.1,.3,-2.3,18],[0,-2.17,20.6,0,-2.35,10],[0,-2.17,13,0,-2.4,0],[0,-2.17,8.3,0,-2.5,-3,1.2],[.9,-2.17,7.55,1.2,-2.6,0],[1.95,-2.15,6,.8,-2.9,-1],[1.95,-2.1,2.2,-.1,-3.9,-.9,3]],Js=1.25,$s=16,Ja=co.map(r=>new G(r[0],r[1],r[2])),Uo=co.map(r=>new G(r[3],r[4],r[5])),$a=[],ma=[];{let r=0;co.forEach((e,o)=>{if(o){let t=Ja[o].clone().sub(Uo[o]).angleTo(Ja[o-1].clone().sub(Uo[o-1]));r+=Math.max(Ja[o].distanceTo(Ja[o-1])/Js,t*1.35,.5)}$a.push(r),r+=e[6]??0,ma.push(r)})}var _t=ma[ma.length-1],eo=_t+$s;function Ei(r,e,o,t){let a=r[e],l=r[e+1],s=$a[e+1]-ma[e],i=(c,f)=>c<=0||c>=r.length-1||ma[c]>$a[c]?f.set(0,0,0):f.copy(r[c+1]).sub(r[c-1]).divideScalar($a[c+1]-ma[c-1]),n=i(e,new G),d=i(e+1,new G),p=o,h=p*p,b=h*p;return t.set(0,0,0).addScaledVector(a,2*b-3*h+1).addScaledVector(n,(b-2*h+p)*s).addScaledVector(l,-2*b+3*h).addScaledVector(d,(b-h)*s)}function qi(r,e,o){if(r>=_t)return!1;let t=0;for(;t<co.length-1&&r>$a[t+1];)t++;if(r<=ma[t]||t===co.length-1)return e.copy(Ja[t]),o.copy(Uo[t]),!0;let a=(r-ma[t])/($a[t+1]-ma[t]);return Ei(Ja,t,a,e),Ei(Uo,t,a,o),!0}var mr=new WeakMap;function Vi(r,e){let o=mr.get(r);(!o||o.currentTime===null)&&(o=r.getAnimations().find(a=>a instanceof CSSAnimation&&a.animationName==="passFilm"),o?mr.set(r,o):mr.delete(r));let t=o?.effect?.getComputedTiming().progress;return t==null?Number(e.getPropertyValue("--flight")):t*2}var Vt=640,da=413,dr=r=>at.smoothstep(r,0,1);function en(r,e){let o=e/2,t=r%2?1:-1,a=Math.min(1,o/.61);return{x:t*(2.45+5.85*Math.sin(a*Math.PI/2)),y:r%4<2?3.92:1.55,z:-16+11*o+12*o*o,yaw:-t*1.52*dr((o-.18)/.67),fade:dr(o/.065)*dr((1-o)/.1)}}function tn(r,e,o,t){let a=new se().multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse);a.multiply(r.matrixWorld).multiply(new se().set(1/Vt,0,0,-.5,0,-1/da,0,.5,0,0,1,0,0,0,0,1));let l=a.premultiply(new se().set(o/2,0,0,o/2,0,-t/2,0,t/2,0,0,0,0,0,0,0,1)).elements;return l[8]=l[9]=l[11]=0,l[10]=1,"matrix3d("+l.join(",")+")"}var an=`
varying vec2 tex;
void main(){
tex=uv;
gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`,on=`
uniform sampler2D poster,cabin;
uniform float fade;
varying vec2 tex;
void main(){
vec4 front=texelFetch(cabin,ivec2(gl_FragCoord.xy),0);
vec4 card=texture2D(poster,tex);
if(front.a>=.998||card.a<.01)discard;
gl_FragColor=vec4(front.rgb+card.rgb*(1.-front.a),fade*card.a);
}`;function rn(r,e,o){let t=document.createElement("canvas");t.width=Vt,t.height=da;let a=t.getContext("2d"),l=new To(t);l.anisotropy=4;let s={poster:{value:l},cabin:o.uniforms.moon,fade:{value:0}},i=new et({vertexShader:an,fragmentShader:on,uniforms:s,transparent:!0,depthTest:!1,depthWrite:!1,side:ot});i.forceSinglePass=!0;let n=new ue(e,i);n.scale.set(3.48,3.48*da/Vt,1);let d="",p="",h,b=getComputedStyle(r);function c(f,m,u){let w=f.matches(".sidePick")?["",...Array.from(f.children,_=>_.textContent||"")]:Array.from(f.querySelectorAll("button:first-child > span"),_=>_.textContent||"");a.clearRect(0,0,Vt,da),a.save(),a.beginPath(),a.roundRect(2,2,Vt-4,da-4,24),a.clip(),a.fillStyle="#0a1326",a.fillRect(0,0,Vt,da);let k=Math.round(da*.79);if(h?.naturalWidth){let _=Vt*h.naturalHeight/h.naturalWidth;a.drawImage(h,0,(k-_)/2,Vt,_)}let A=a.createLinearGradient(0,0,0,k);A.addColorStop(0,"#03081bba"),A.addColorStop(.32,"#04092108"),A.addColorStop(.96,"#060c1df5"),a.fillStyle=A,a.fillRect(0,0,Vt,k);function M(_,L,C,z,R,E=Vt-48){a.font="bold "+z+"px system-ui",a.fillStyle=R;let q=_;if(a.measureText(q).width>E){for(;q.length&&a.measureText(q+"\u2026").width>E;)q=q.slice(0,-1);q+="\u2026"}a.fillText(q,L,C)}let[x="",y="",S="",g=""]=w;M(x.toUpperCase(),24,47,24,"#caffea",460),a.textAlign="right",M(y,Vt-24,47,24,"white",126),a.textAlign="left",M(S,24,k-60,40,"white"),M(g,24,k-21,25,"#d7e3f5"),m.forEach((_,L)=>{let C=_.getAttribute("aria-pressed")==="true",z=Vt/m.length;a.fillStyle=C||_.matches(":hover,:focus-visible")?"#204047":"#0e192c",a.fillRect(L*z,k,z,da-k),a.save(),a.translate((L+.5)*z-19,(k+da)/2-19),a.scale(38/24,38/24),a.lineWidth=1.8,a.lineJoin="round",a.lineCap="round",a.strokeStyle=a.fillStyle=C?"#bfffe2":"#dfedff";let R=new Path2D(_.querySelector("path")?.getAttribute("d")??"");_.querySelector("svg")?.getAttribute("fill")==="currentColor"&&a.fill(R),a.stroke(R),a.restore()}),a.strokeStyle=u?"#bcffe5":"#adbfdc95",a.lineWidth=u?10:4,a.stroke(),a.restore(),l.needsUpdate=!0}return{mesh:n,tile:r,css:b,update(f){n.position.set(f.x,f.y,f.z),n.rotation.y=f.yaw,n.updateMatrixWorld(),s.fade.value=f.fade;let m=r.querySelector("article,.sidePick");if(!m)return!1;let u=r.dataset.video+m.tagName;if(d!==u){d=u,p="",h&&(h.onload=null),h=new Image,h.onload=()=>{p=""};let M=m.style.getPropertyValue("--film-image").match(/\/thumbnails\/[\w-]{11}\.jpg/);M&&(h.src=M[0])}let w=Array.from(r.querySelectorAll("article div > button,.passActions > button")),k=r.matches(":hover,:focus-within"),A=(m.querySelector("small")?.textContent??"")+String(k)+w.map(M=>M.getAttribute("aria-pressed")+String(M.matches(":hover,:focus-visible"))).join();return A!==p&&(c(m,w,k),p=A),!0},dispose(){h&&(h.onload=null),l.dispose(),i.dispose(),r.style.removeProperty("z-index"),r.style.visibility="hidden"}}}function Oi(r,e,o){let t=r.closest?.(".asi-stage"),a=new Me,l=new xt,s=new Map,i=new yo,n=new se,d=-1,p=-1,h=null,b=!1,c=-1/0,f,m=new de,u=new Br,w=[];t?.addEventListener("pointermove",M=>{let x=M;d=x.clientX,p=x.clientY},{capture:!0,signal:o}),t?.addEventListener("pointerleave",()=>{d=p=-1},{signal:o});function k(){h?.removeAttribute("data-pane"),h=null,f=void 0;for(let M of s.values())M.dispose();s.clear(),a.clear()}function A(M,x,y){let S=y&&t?.querySelector(".cinemaFlow");if(!S){h&&k();return}S!==h&&(k(),h=S,f=getComputedStyle(S));let g=Number(f.opacity),_=!h.inert&&g>.2;if(_||h.removeAttribute("data-pane"),!g||h.dataset.browse==="true"&&h.inert)return;for(let[Y,le]of s)Y.parentElement!==h&&(a.remove(le.mesh),le.dispose(),s.delete(Y));for(let Y of h.querySelectorAll(".filmPass"))if(!s.has(Y)){let le=rn(Y,l,e);s.set(Y,le),a.add(le.mesh)}let L=Array.from(s.values(),Y=>{let le=en(Number(Y.tile.dataset.pass),Vi(Y.tile,Y.css));return le.fade*=g,le});i.setFromProjectionMatrix(n.multiplyMatrices(x.projectionMatrix,x.matrixWorldInverse));let C=r.getBoundingClientRect(),z=0,R=!1;for(let{mesh:Y,tile:le,update:Le}of s.values()){let B=L[z++];if(Y.visible=le.dataset.playing!=="true"&&B.fade>0&&Le(B)&&i.intersectsObject(Y),!Y.visible){le.style.visibility="hidden";continue}R=!0,le.style.transform=tn(Y,x,C.width,C.height),le.style.zIndex=String(1e3-Math.round(x.position.distanceTo(Y.position)*10)),le.style.visibility=B.fade>.2?"visible":"hidden"}if(!R){h.removeAttribute("data-pane");return}let E=M.autoClear;M.autoClear=!1;try{M.render(a,x)}finally{M.autoClear=E}if(!_)return;let q=(d-C.left)/C.width,K=(C.bottom-p)/C.height,Q=performance.now();if(r.hasAttribute("data-free")||q<0||q>=1||K<0||K>=1){h.removeAttribute("data-pane");return}if(!b&&Q-c>64){if(u.setFromCamera(m.set(2*q-1,2*K-1),x),c=Q,w.length=0,!a.children.some(Y=>Y.visible&&u.intersectObject(Y,!1,w).length)){h.removeAttribute("data-pane");return}b=!0,e.throughPane(M,q,K).then(Y=>{if(h===S&&!o.aborted){let le=Math.abs(d-C.left-q*C.width)<12&&Math.abs(C.bottom-p-K*C.height)<12;S.toggleAttribute("data-pane",Y&&le&&!S.inert&&!r.hasAttribute("data-free"))}}).finally(()=>{b=!1})}}return{draw:A,dispose(){k(),l.dispose()}}}var Ko=class{progress=0;manual=null;exploring=!1;home=new Xt;offset=new Xt;point=new G;inverse=new Xt;facing=new Xt;aim=new se;middle=new G(pe.x,pe.y,pe.z);up=new G(0,1,0);reset(e){this.home.copy(e).invert(),this.progress=0,this.manual=null,this.exploring=!1}look(){this.exploring=!0,this.manual=null}zoom(e){return this.exploring?!1:(this.manual=at.clamp((this.manual??this.progress)-Math.log(e)*1.65,0,1.05),!0)}get centered(){return!this.exploring}focus(){this.manual=1}playback(){this.manual=null}apply(e,o,t,a,l=0){let s=Math.tan(e.fov*Math.PI/360),i=Math.max(pe.half/e.aspect,pe.high)/(.93*s),n=this.manual??(o&&!this.exploring?1:0);if(l&&!o&&!this.exploring&&this.manual===null){let m=e.position.z-pe.z,u=pe.high*l/(224*s);if(m>u&&m>i){let w=Math.min(1,(m-u)/(m-i));n=.5-Math.sin(Math.asin(1-2*w)/3)}}let d=this.manual!==null?.36:o&&!this.exploring?.85:.58,p=t/d,h=this.progress=a?n:at.clamp(n,this.progress-p,this.progress+p);if(!h)return n!==h;let b=Math.min(1,h),c=b*b*(3-2*b),f=e.position;if(f.x*=1-c,f.y=pe.y+(f.y-pe.y)*(1-c)**3,f.z+=(pe.z+i/Math.max(1,h)-f.z)*c,this.offset.multiplyQuaternions(this.home,e.quaternion),this.aim.lookAt(f,this.middle,this.up),this.facing.setFromRotationMatrix(this.aim).multiply(this.offset),e.quaternion.slerp(this.facing,1-(1-c)**5),!this.exploring&&c<1){this.inverse.copy(e.quaternion).invert();let m=Math.tan(e.fov*Math.PI/360)*.985,u=0;for(let w of[-pe.half,pe.half])for(let k of[-pe.high,pe.high]){let A=this.point.set(w,k,0).add(this.middle).sub(f).applyQuaternion(this.inverse);u=Math.max(u,A.z+Math.max(Math.abs(A.x)/e.aspect,Math.abs(A.y))/m)}e.translateZ(u)}return h!==n}};var ur="void main(){gl_Position=vec4(position.xy,0.,1.);}",sn=`
precision highp float;
uniform sampler2D earth,moon,film;
uniform mat4 back;
uniform vec3 eye,screenAt;uniform vec2 screenHalf,size;
uniform sampler2D halo;uniform float dimmer,shown,crisp,glow,scale;
vec3 plain(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 display(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(.4166667))-.055,step(.0031308,c));}
void main(){
ivec2 px=ivec2(gl_FragCoord.xy);
vec4 near=texelFetch(moon,px,0);
vec3 c=vec3(0.);
vec4 w=back*vec4(gl_FragCoord.xy/size*2.-1.,1.,1.);vec3 d=w.xyz/w.w-eye;
float t=(screenAt.z-eye.z)/d.z;vec2 q=(eye+d*t).xy-screenAt.xy;
vec2 uv=q/screenHalf*.5+.5,dx=dFdx(uv),dy=dFdy(uv);
if(near.a<.998){
if(t>0.&&d.z<0.&&all(lessThan(abs(q),screenHalf+.03)))c=display(textureGrad(film,clamp(uv,.0005,.9995),dx,dy).rgb*shown)*(1.-near.a);
else{
ivec2 last=textureSize(earth,0)-1;vec4 s=texelFetch(earth,px,0);vec3 sum=vec3(0.);float n=0.;
for(int i=0;i<4;i++){ivec2 o=i<2?ivec2(i*2-1,0):ivec2(0,i*2-5);vec4 k=texelFetch(earth,clamp(px+o,ivec2(0),last),0);if(k.a>=0.){sum+=k.rgb;n++;}}
if(s.a<0.)s.rgb=n>0.?sum/n:vec3(0.);else if(n>0.)s.rgb+=clamp((s.rgb-sum/n)*crisp,-.05,.05);
if(scale<1.){
vec2 at=gl_FragCoord.xy*scale-.5,f=fract(at);ivec2 i=ivec2(floor(at));s=vec4(0.);sum=vec3(0.);float w=0.;n=0.;
for(int k=0;k<16;k++){ivec2 o=ivec2(k&3,k>>2)-1;vec4 e=texelFetch(earth,clamp(i+o,ivec2(0),last),0);if(e.a<0.)continue;vec2 r=vec2(o)-f;float g=exp(-1.9*dot(r,r)),b=exp(-.75*dot(r,r));s.rgb+=e.rgb*g;w+=g;sum+=e.rgb*b;n+=b;}
if(w>1e-4){s.rgb/=w;sum/=n;s.rgb+=clamp((s.rgb-sum)*(crisp+.55),-.07,.07);}else s.rgb=vec3(0.);
}
c=max(vec3(0.),s.rgb)*dimmer*(1.-near.a);
}
}
float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
c+=near.rgb;
vec3 g=texture2D(halo,gl_FragCoord.xy/size).rgb*glow;
if(g.r+g.g+g.b>.0004)c=display(plain(clamp(c,0.,1.))+g);
gl_FragColor=vec4(c+grain/255.,1.);
}`,nn=`
precision highp float;precision highp int;
uniform sampler2D once,before;uniform highp sampler2D depth;
uniform mat4 now,then_;uniform vec2 size,shake;uniform float share,scale,crowd;uniform bool moving;
vec4 one(ivec2 q){vec4 c=texelFetch(once,q,0);if(crowd>.5&&abs(c.a-.94510)<.003)c.a=1.5;return c;}
void main(){
ivec2 p=ivec2(gl_FragCoord.xy),last=ivec2(size)-1;vec4 c;float share=share;bool moving=moving,alive=false,fresh=false;
if(crowd>.5&&share<1.){
ivec2 e=textureSize(once,0)-1,m=scale<1.?clamp(ivec2(floor(gl_FragCoord.xy*scale-shake)),ivec2(0),e):p;bool was=texelFetch(before,ivec2(gl_FragCoord.xy),0).a>1.2;
for(int i=0;i<9&&!alive;i++)alive=one(clamp(m+ivec2(i%3-1,i/3-1),ivec2(0),e)).a>1.2;
fresh=alive||was;if(fresh){moving=true;share=max(share,.24);}
}
if(scale<1.){
last=textureSize(once,0)-1;vec2 o=gl_FragCoord.xy*scale-shake;p=clamp(ivec2(floor(o)),ivec2(0),last);c=vec4(0.);float w=0.,best=0.;
for(int i=0;i<9;i++){ivec2 q=p+ivec2(i%3-1,i/3-1);vec2 r=vec2(q)+.5-o;float d=dot(r,r),g=exp(-3.2*d);c+=one(clamp(q,ivec2(0),last))*g;w+=g;best=max(best,exp(-1.6*d/(scale*scale)));}
c/=w;if(share<1.)share=clamp(share*best/(1.75*scale*scale+.02),moving?.02:0.,moving?.35:1.);
}else c=one(p);
if(alive&&c.a>.93)c.a=1.5;
if(share>=1.){gl_FragColor=c;return;}
if(!moving){gl_FragColor=mix(texelFetch(before,ivec2(gl_FragCoord.xy),0),c,share);return;}
vec4 lo=c,hi=c,sum=c,sq=c*c;float d=texelFetch(depth,p,0).r;
for(int i=0;i<9;i++){if(i==4)continue;ivec2 q=clamp(p+ivec2(i%3-1,i/3-1),ivec2(0),last);vec4 n=one(q);lo=min(lo,n);hi=max(hi,n);sum+=n;sq+=n*n;d=min(d,texelFetch(depth,q,0).r);}
vec4 w=now*vec4(gl_FragCoord.xy/size*2.-1.,d*2.-1.,1.),o=then_*vec4(w.xyz/w.w,1.);vec2 uv=o.xy/o.w*.5+.5;
if(o.w<=0.||any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.)))){gl_FragColor=c;return;}
vec2 at=uv*size,m=floor(at-.5)+.5,f=at-m,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,t0=(m-1.)/size,t3=(m+2.)/size,t12=(m+w2/w12)/size;
vec4 h=textureLod(before,vec2(t12.x,t0.y),0.)*w12.x*w0.y+textureLod(before,vec2(t0.x,t12.y),0.)*w0.x*w12.y+textureLod(before,t12,0.)*w12.x*w12.y+textureLod(before,vec2(t3.x,t12.y),0.)*w3.x*w12.y+textureLod(before,vec2(t12.x,t3.y),0.)*w12.x*w3.y;
h/=w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y;
vec4 mid=sum/9.,wide=sqrt(max(vec4(0.),sq/9.-mid*mid))*(fresh?1.05:1.35)+.004,h0=h;
h=clamp(h,max(lo,mid-wide),min(hi,mid+wide));
if(fresh)share=max(share,mix(share,.7,smoothstep(.012,.10,length(h0.rgb-h.rgb))));
gl_FragColor=mix(h,c,share);
}`,ln=`
precision highp float;uniform sampler2D from;uniform vec2 size;
void main(){vec3 s=vec3(0.);ivec2 p=ivec2(gl_FragCoord.xy)*4;for(int i=0;i<4;i++){vec4 c=texelFetch(from,min(p+ivec2(i&1,i>>1)*2+ivec2(0,i&1),ivec2(size)-1),0);float m=c.a<.975?0.:clamp((1.-c.a)/.0196,0.,1.);s+=pow(max(c.rgb,0.),vec3(2.2))*m;}gl_FragColor=vec4(s*.25,1.);}`,cn=`
precision highp float;uniform sampler2D from;uniform vec2 size;
void main(){vec2 uv=gl_FragCoord.xy/size;vec3 s=vec3(0.);float w[6]=float[6](.10,.17,.21,.21,.18,.13);
for(int l=1;l<7;l++){vec2 e=exp2(float(l))/size*.75;vec3 q=vec3(0.);for(int i=0;i<4;i++)q+=textureLod(from,uv+e*(vec2(i&1,i>>1)*2.-1.),float(l)).rgb;s+=q*.25*w[l-1];}
gl_FragColor=vec4(s,1.);}`,No=class{constructor(e,o,t){this.beat=t;this.uniforms={earth:{value:null},moon:{value:null},film:e,back:{value:new se},eye:{value:new G},screenAt:{value:new G(o.x,o.y,o.z)},screenHalf:{value:new de(o.half,o.high)},size:{value:new de},dimmer:{value:1},shown:{value:1},crisp:{value:.35},scale:{value:1},halo:{value:null},glow:{value:.42}};let a={depthTest:!1,depthWrite:!1};this.lay=new et({vertexShader:ur,fragmentShader:sn,...a,blending:rt,uniforms:this.uniforms});let l=this.once;this.keep=new et({vertexShader:ur,fragmentShader:nn,...a,blending:rt,uniforms:{once:{value:l.texture},depth:{value:l.depthTexture},before:{value:null},now:{value:new se},then_:{value:this.then_},size:{value:new de},shake:{value:new de},scale:{value:1},share:{value:1},moving:{value:!1},crowd:this.crowd}}),this.halos=[ln,cn].map(s=>new et({vertexShader:ur,fragmentShader:s,...a,blending:rt,uniforms:{from:{value:null},size:{value:new de}}})),this.uniforms.halo.value=this.small[1].texture,this.page=new ue(new xt(2,2),this.lay),this.page.frustumCulled=!1,this.flat.add(this.page)}beat;once=new Pe(4,4,{samples:4,generateMipmaps:!1,minFilter:Ke,magFilter:Ke,depthTexture:new Mo(4,4,po)});means=[0,1].map(()=>new Pe(4,4,{type:Je,depthBuffer:!1,generateMipmaps:!1,minFilter:$,magFilter:$}));small=[0,1].map(e=>new Pe(4,4,{type:Je,depthBuffer:!1,generateMipmaps:e===0,minFilter:e===0?Se:$,magFilter:$}));turn=0;beats=0;view=new se;then_=new se;crowd={value:0};steady=!0;uniforms;lay;keep;page;flat=new Me;halos;camera=new mt;seen="";clearing=new Ft;count=0;scale=1;longest=22;prepare(e,o,t){let a=e.getRenderTarget();e.setRenderTarget(this.once);let l=e.compileAsync(o,t);return e.setRenderTarget(a),l}get span(){return Math.round(this.longest/(this.scale*this.scale))}get settled(){return this.count>=this.span}async throughPane(e,o,t){let a=this.once,l=new Uint8Array(4);try{return await e.readRenderTargetPixelsAsync(a,Math.floor(o*a.width),Math.floor(t*a.height),1,1,l),l[3]<204}catch{return!1}}draw(e,o,t,a,l,s=!1,i=!1){let n=e.getDrawingBufferSize(this.uniforms.size.value),d=this.uniforms,p=Math.ceil(n.x*this.scale),h=Math.ceil(n.y*this.scale);if(this.once.width!==p||this.once.height!==h){let w=p*h>6e6?2:4;w!==this.once.samples&&(this.once.samples=w,this.once.dispose()),this.once.setSize(p,h)}if(this.means[0].width!==n.x||this.means[0].height!==n.y){for(let w of this.means)w.setSize(n.x,n.y);for(let w of this.small)w.setSize(Math.ceil(n.x/4),Math.ceil(n.y/4));this.seen="",s=!0}t.updateMatrixWorld();let b=[...t.matrixWorld.elements,...t.projectionMatrix.elements].join(),c=!1;b!==this.seen||s?(c=this.seen!==""&&!s&&this.steady,this.seen=b,this.count=c?Math.min(this.count,8):0):i&&this.steady&&(c=!0,this.count=Math.min(this.count,8));let f=e.getRenderTarget(),m=e.autoClear,u=e.getClearAlpha();if(e.getClearColor(this.clearing),e.autoClear=!1,this.view.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),d.back.value.copy(this.view).invert(),d.eye.value.setFromMatrixPosition(t.matrixWorld),this.count<this.span||l){let w=++this.count,k=++this.beats,A=t.projectionMatrix,M=A.elements[8],x=A.elements[9],y=(L,C)=>{let z=1,R=0;for(;L;)z/=C,R+=z*(L%C),L=Math.floor(L/C);return R},S=this.keep.uniforms.shake.value;if(S.set(0,0),w>1){let L=k%128+1;S.set(y(L,2)-.5,y(L,3)-.5),A.elements[8]+=S.x*2/p,A.elements[9]+=S.y*2/h}this.beat.value=k*.61803%1,e.setClearColor(0,0),e.setRenderTarget(this.once),e.clear(),e.render(o,t),A.elements[8]=M,A.elements[9]=x;let g=this.keep.uniforms,_=this.means[this.turn^1];g.before.value=this.means[this.turn].texture,g.now.value.copy(d.back.value),g.size.value.copy(n),g.share.value=c?Math.max(.1,1/w):1/Math.min(w,this.span),g.moving.value=c,g.scale.value=d.scale.value=p===n.x?1:p/n.x,this.page.material=this.keep,e.setRenderTarget(_),e.render(this.flat,this.camera),this.turn^=1,this.then_.copy(this.view),this.halos.forEach((L,C)=>{L.uniforms.from.value=C?this.small[0].texture:this.means[this.turn].texture,L.uniforms.size.value.set(C?this.small[0].width:n.x,C?this.small[0].height:n.y),this.page.material=L,e.setRenderTarget(this.small[C]),e.render(this.flat,this.camera)})}d.earth.value=a,d.moon.value=this.means[this.turn].texture,e.setRenderTarget(f),e.setClearColor(this.clearing,u),this.page.material=this.lay,e.render(this.flat,this.camera),e.autoClear=m}};var fo=class{constructor(e,o,t,a=t){this.size=e;this.middle=o;this.reach=t;this.deep=a;this.target=new Pe(e,e,{generateMipmaps:!1,minFilter:Ke,magFilter:Ke});let l=new Mo(e,e,po);l.compareFunction=Lr,l.minFilter=l.magFilter=$,this.target.depthTexture=l}size;middle;reach;deep;target;matrix=new se;scene=new Me;camera=new Cr(-1,1,1,-1,1,80);last=new G;plain=new st({glslVersion:it,colorWrite:!1,side:Mr,vertexShader:"precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"precision highp float;void main(){}"});add(e,o=this.scene){let t=new ue(e,this.plain);t.frustumCulled=!1,o.add(t)}again(){this.last.set(0,0,0)}draw(e,o){if(this.last.angleTo(o)<9e-4&&this.last.lengthSq())return!1;this.last.copy(o);let t=this.camera,a=this.reach;t.left=t.bottom=-a,t.right=t.top=a,t.near=1,t.far=2*this.deep+2,t.updateProjectionMatrix(),t.up.set(0,0,1),Math.abs(o.z)>.9&&t.up.set(1,0,0),t.position.copy(this.middle).addScaledVector(o,this.deep+1),t.lookAt(this.middle),t.updateMatrixWorld(),this.matrix.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse);let l=e.getRenderTarget(),s=e.autoClear;return e.autoClear=!0,e.setRenderTarget(this.target),e.render(this.scene,t),e.setRenderTarget(l),e.autoClear=s,!0}};var hr={Backlight:[.16,.07,.022,0,.6,0,.05,0,0,17],Bark:[.16,.1,.065,0,.9,0,.05,0,0,7],"Bottle amber":[.33,.095,.012,0,.02,0,.05,0,0,21],"Bottle blue":[.1,.25,.55,0,.02,0,.05,0,0,21],"Bottle clear":[.93,.97,.96,0,.02,0,.05,0,0,21],"Bottle green":[.05,.17,.05,0,.02,0,.05,0,0,21],Boucle:[.46,.385,.3,0,.95,0,.05,.35,0,4],Brass:[.8,.52,.2,1,.22,0,.05,0,0,0],"Brass brushed":[.8,.55,.265,.92,.17,0,.05,0,0,2],"Cabin window":[.05,.05,.06,0,.45,0,.05,0,0,10],Carpet:[.2,.145,.1,0,.95,0,.05,.25,0,4],"Carpet blue":[.027,.046,.075,0,.95,0,.05,.25,0,4],China:[.84,.81,.765,0,.16,.7,.05,0,0,0],Coffee:[.03,.012,.006,0,.12,0,.05,0,0,0],Curtain:[.66,.57,.46,0,.85,0,.05,.3,0,18],"Deck floor":[.15,.168,.195,0,.5,.45,.1,0,0,25],"Denim blue":[.05,.1,.21,0,.86,0,.05,.3,0,5],"Door white":[.72,.7,.67,0,.42,.45,.2,0,0,0],"Drinking glass":[1,1,1,0,0,0,.05,0,0,21],Duvet:[.8,.76,.69,0,.88,0,.05,.3,0,18],"Enamel panel":[.7,.68,.65,0,.42,.45,.2,0,0,0],"Enamel shell":[.8,.765,.72,0,.32,1,.05,0,0,1],"Enamel white":[.8,.765,.72,0,.32,1,.05,0,0,1],"Felt dark":[.022,.024,.02,0,.95,0,.05,.3,0,18],"Frosted glass":[.86,.92,.94,0,.42,0,.05,0,0,23],"Fur cream":[.7,.56,.39,0,.7,0,.05,.3,0,0],Glass:[1,1,1,0,0,0,.05,0,0,24],"Glass blue":[.03,.09,.17,0,.06,1,.05,0,0,0],Hole:[.012,.012,.013,0,.5,0,.05,0,0,0],Insulation:[.6,.58,.55,0,.42,.45,.2,0,0,0],Label:[.72,.66,.54,0,.7,0,.05,0,0,26],"Label dark":[.03,.035,.05,0,.6,0,.05,0,0,0],"Lamp opal":[.55,.48,.4,0,.45,0,.05,0,0,10],"Lamp small":[.55,.48,.4,0,.45,0,.05,0,0,10],"Leaf broad":[.025,.085,.026,0,.24,0,.05,0,.45,8],"Leaf fern":[.085,.2,.03,0,.5,0,.05,0,.45,8],"Leaf grass":[.12,.215,.045,0,.45,0,.05,0,.45,8],"Leaf ivy":[.04,.11,.026,0,.33,0,.05,0,.34,8],"Leaf pothos":[.058,.155,.028,0,.38,0,.05,0,.32,8],"Leather tan":[.36,.17,.075,0,.45,0,.05,0,0,0],"Light amber":[1,.54,.22,0,.45,0,.05,0,0,10],"Light cool":[.62,.86,1,0,.45,0,.05,0,0,10],"Light position":[1,.86,.66,0,.5,0,.05,0,0,10],"Light warm":[1,.58,.23,0,.5,0,.05,0,0,10],Linen:[.7,.62,.51,0,.9,0,.05,.3,0,18],Mirror:[.9,.9,.9,1,.02,0,.05,0,0,0],Moss:[.08,.11,.02,0,.95,0,.05,0,0,9],Nozzle:[.075,.062,.055,.9,.34,0,.05,0,0,0],"Oak edge":[.5,.37,.265,0,.46,0,.05,0,0,20],"Oak light":[.5,.37,.265,0,.46,0,.05,0,0,20],"Olive leaf":[.17,.21,.075,0,.5,0,.05,0,.45,8],Orange:[.8,.13,.022,0,.34,.5,.05,0,0,0],Pastry:[.55,.28,.09,0,.6,0,.05,0,0,0],"Petal coral":[.62,.17,.085,0,.6,0,.05,0,.35,27],"Petal white":[.74,.7,.62,0,.6,0,.05,0,.35,27],"Rubber black":[.012,.012,.014,0,.42,0,.05,0,0,0],"Screen frame":[.012,.012,.013,0,.35,0,.05,0,0,0],"Screen picture (swap the image here)":[.02,.02,.02,0,.35,0,.05,0,0,0],"Ship steel":[.62,.61,.6,.95,.3,0,.05,0,0,15],"Ship tiles":[.018,.018,.02,0,.62,0,.05,0,0,14],Soil:[.03,.02,.013,0,1,0,.05,0,0,9],"Solar cells":[.008,.018,.06,0,.2,1,.04,0,0,13],"Star sky":[.004,.01,.032,0,.25,1,.05,0,0,16],"Steel brushed":[.565,.54,.505,.8,.3,0,.05,0,0,2],"Steel dark":[.17,.17,.175,1,.36,0,.05,0,0,0],"Steel polished":[.7,.685,.66,1,.1,0,.05,0,0,19],"Steel rope":[.6,.58,.55,.9,.36,0,.05,0,0,0],"Steel warm":[.6,.555,.49,.8,.2,0,.05,0,0,2],Stem:[.095,.13,.045,0,.6,0,.05,0,0,0],"Stone green":[.02,.055,.042,0,.12,.6,.05,0,0,11],"Stone pot":[.6,.52,.43,0,.8,0,.05,0,0,6],"Stone white":[.47,.435,.385,0,.2,.6,.05,0,0,11],"Stripe blue":[.035,.13,.3,0,.34,.5,.05,0,0,0],"Velvet ivory":[.76,.67,.55,0,.85,0,.05,.3,0,18],"Wall blue":[.045,.075,.115,0,.5,.3,.05,0,0,0],"Wall cream":[.68,.6,.5,0,.92,0,.05,.3,0,18],Champagne:[.83,.7,.55,1,.12,0,.05,0,0,19],"Leather ivory":[.62,.525,.41,0,.45,.22,.22,.05,0,28],"Leather cognac":[.3,.112,.034,0,.42,.25,.2,.05,0,28],"Leather blue":[.04,.078,.16,0,.42,.25,.2,.08,0,28],"Hull plate":[.8,.765,.72,0,.34,.8,.1,0,0,1],"Station black":[.03,.031,.034,.25,.42,0,.05,0,0,0],"Station plate":[.66,.66,.645,.2,.4,0,.05,0,0,1],"Beta cloth":[.7,.68,.64,0,.9,0,.05,.2,0,18],Yellow:[.8,.48,.02,0,.45,0,.05,0,0,0],"Rail blue":[.02,.1,.36,0,.35,.4,.05,0,0,0],"Kapton gold":[.72,.4,.12,.75,.36,0,.05,0,0,29],Walnut:[.185,.094,.048,0,.4,.25,.18,0,0,3,0],"Walnut along":[.185,.094,.048,0,.4,.25,.18,0,0,3,2],"Walnut floor":[.235,.128,.07,0,.4,.3,.16,0,0,12],"Walnut lying":[.185,.094,.048,0,.4,.25,.18,0,0,3,1],Water:[.93,.97,1,0,0,0,.05,0,0,22]},ke={plain:0,leather:28,foil:29,enamel:1,brushed:2,wood:3,loops:4,denim:5,pot:6,bark:7,leaf:8,moss:9,glow:10,marble:11,boards:12,cells:13,tiles:14,ship:15,stars:16,backlight:17,cloth:18,polished:19,oak:20,glass:21,water:22,frosted:23,pane:24,deck:25,label:26,petal:27},to=Object.keys(hr);var At=r=>{let e=to.indexOf(r);if(e<0)throw Error("No skin "+r);return String(e)},Di=`uniform highp sampler2D copies;
void copyOf(float id,out vec4 a,out vec4 b,out vec4 c,out vec4 d){int i=int(id+.5);ivec2 t=ivec2((i&1023)<<2,i>>10);a=texelFetch(copies,t,0);b=texelFetch(copies,t+ivec2(1,0),0);c=texelFetch(copies,t+ivec2(2,0),0);d=texelFetch(copies,t+ivec2(3,0),0);}
`,Gi=`precision highp float;precision highp int;precision highp sampler2D;
in vec3 position;in vec2 oct,uv;in uint spot;in float id;
uniform mat4 projectionMatrix,viewMatrix;uniform highp sampler2D shapes;
${Di}
vec3 open(vec2 e){vec2 a=e/2047.*2.-1.;vec3 n=vec3(a,1.-abs(a.x)-abs(a.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
`,pr=Gi+`uniform sampler2D baked,bakedLamps;uniform int guestN;uniform vec4 guestAt[23];
out vec3 P,G,L;out vec2 U;out vec4 A;out vec3 B;flat out float pick,mirrored;flat out ivec2 what;flat out vec4 grow;
void main(){
vec4 m0,m1,m2,m3;copyOf(id,m0,m1,m2,m3);int shape=int(m3.z+.5)<<1;vec4 box=texelFetch(shapes,ivec2(shape,0),0);vec4 v=vec4(box.xyz+position*box.w,1.);L=v.xyz;
P=vec3(dot(m0,v),dot(m1,v),dot(m2,v));vec3 n=open(oct);G=vec3(dot(m0.xyz,n),dot(m1.xyz,n),dot(m2.xyz,n));grow=vec4(normalize(vec3(m0.z,m1.z,m2.z)+1e-6),box.z+box.w*.5);U=uv/texelFetch(shapes,ivec2(shape+1,0),0).x;pick=id;
mirrored=dot(cross(m0.xyz,m1.xyz),m2.xyz)<0.?-1.:1.;what=ivec2(int(spot>>24u),int(m3.y+.5));
uint c=spot&0xffffffu;
if(m3.x<0.||c==0xffffffu){A=vec4(1.);B=vec3(0.);}
else{int k=int(m3.x+.5)+int(c);ivec2 at=ivec2(k&4095,k>>12);A=texelFetch(baked,at,0);B=texelFetch(bakedLamps,at,0).rgb;}
A*=A;B*=B*B;
if(guestN>0&&(${["Leather ivory","Leather cognac","Leather blue"].map(r=>"what.x=="+At(r)).join("||")})){
float open_=1.;for(int i=0;i<guestN;i++){vec3 d=P-guestAt[i].xyz;if(dot(d,d)>.9)continue;vec3 r=vec3(guestAt[i].w,.36,guestAt[i].w);float e=length(d/r);open_*=1.-.90*clamp(-dot(G,normalize(d/(r*r)+1e-5))*.55+.5,0.,1.)*exp(-max(e-1.,0.)*r.x/.13);}
A*=open_;B*=open_;
}
gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`,Ui=Gi+"void main(){vec4 a,b,c,d;copyOf(id,a,b,c,d);vec4 box=texelFetch(shapes,ivec2(int(d.z+.5)<<1,0),0);vec4 v=vec4(box.xyz+position*box.w,1.);gl_Position=projectionMatrix*viewMatrix*vec4(dot(a,v),dot(b,v),dot(c,v),1.);}",Ki=`in vec3 P,G,L;in vec2 U;in vec4 A;in vec3 B;flat in float pick,mirrored;flat in ivec2 what;flat in vec4 grow;
layout(location=0) out vec4 pixel;
uniform vec4 look[${to.length*3}];
`,Ni=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
uniform vec3 cameraPosition;uniform float probing,debug;uniform sampler2D hide;
${Ao}
${Ki}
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
if(what.x==${At("Mirror")}){vec3 f=normalize(cross(dFdx(P),dFdy(P)));N=dot(f,N)<0.?-f:f;}
vec3 base=l0.rgb;float metal=l0.a,rough=l1.x,coat=l1.y,coatRough=l1.z,soft=l1.w,through=l2.x;vec3 bend=vec3(0.),glow=vec3(0.);float dark=1.;
vec3 q=abs(N);vec3 ax=q.x>q.y&&q.x>q.z?vec3(0.,0.,1.):vec3(1.,0.,0.),ay=q.y>q.x&&q.y>q.z?vec3(0.,0.,1.):vec3(0.,1.,0.);
vec2 flat_=vec2(dot(P,ax),dot(P,ay));
if(kind==${ke.enamel}){
vec2 w=flat_*.42;float a=tileAt(w).b,b=tileAt(w+vec2(.012,0.)).b,c=tileAt(w+vec2(0.,.012)).b;bend=(ax*(a-b)+ay*(a-c))*(zone==7?.055:mix(.055,.004,smoothstep(.9,.985,-N.y)));
if(zone==7){float t=tileAt(flat_*.083+.3).b,s=tileAt(vec2(flat_.x*.55,flat_.y*.045)).a;base*=.86+.20*t+.05*s;rough+=.10*s;coatRough+=.10*t;}
}else if(kind==${ke.brushed}){
float a=tileAt(U*vec2(.9,34.)).a,b=tileAt(U*vec2(.35,11.)+.37).a;
base*=.86+.28*mix(a,b,.4);rough+=.16*a;
vec3 t=dFdx(P)*dFdy(U.y)-dFdy(P)*dFdx(U.y);float l=dot(t,t);if(l>1e-20)bend=cross(N,t*inversesqrt(l))*(a-.5)*.05*(1.-smoothstep(.05,.30,finer.x*fwidth(U.y)*34.*18.));
}else if(kind==${ke.polished})rough+=.05*tileAt(flat_*.9).b;
else if(kind==${ke.wood}){
vec2 g=l2.z<.5?vec2(L.x+L.y,L.z):l2.z<1.5?vec2(L.y+L.z,L.x):vec2(L.x+L.z,L.y);
base=walnut(g+vec2(hash(floor(pick))*7.,0.),base,rough);
}else if(kind==${ke.boards}){
float r=floor(P.x/.145),x=fract(P.x/.145),y=P.z+hash(r+.5)*1.9,b=floor(y/1.9),h=hash2(vec2(r,b));
base=walnut(vec2(P.x+h*9.,y+h*5.),base,rough)*(.72+.46*h);
float w=finer.x*fwidth(P.x)/.145,e=min(x,1.-x),gap=1.-smoothstep(.006,.012+w,e),e2=min(fract(y/1.9),1.-fract(y/1.9))*13.1;gap=max(gap*min(1.,.02/max(w,.001)),(1.-smoothstep(.006,.012+w,e2))*min(1.,.02/max(w,.001)));
base*=1.-.75*gap;rough-=.05;bend=vec3(e<.03?(x<.5?-1.:1.)*.05:0.,0.,0.)*(1.-min(1.,w*8.));
}else if(kind==${ke.oak}){
vec2 g=what.x==${At("Oak light")}?(P.z>8.4?P.xy:vec2(U.y,P.y)):vec2(q.y>.6?P.z:P.y,q.x>.8?P.z:P.x);
float a=tileAt(vec2(g.x*3.3,g.y*.16)).b,f=tileAt(vec2(g.x*12.,g.y*.24)+.4).a,w=tileAt(vec2(g.x*.15,g.y*.02)+.7).b;
base=mix(vec3(.41,.29,.20),vec3(.51,.375,.265),smoothstep(.25,.5,a));base=mix(base,vec3(.59,.45,.335),smoothstep(.5,.75,a));
base=mix(base,vec3(.33,.225,.15),smoothstep(.40,.22,f)*.55);base=mix(base,vec3(.63,.50,.38),smoothstep(.35,.7,w)*.3);
}else if(kind==${ke.loops}){
bool wool=what.x==${At("Boucle")};float k=wool?3.4:5.6;vec2 w=flat_*k;const float e=.0012;
float h=tileAt(w).r,hx=tileAt(w+vec2(e,0.)).r,hy=tileAt(w+vec2(0.,e)).r;
bend=(ax*(h-hx)+ay*(h-hy))*(wool?2.2:1.9);
float big=tileAt(flat_*.13).b;
base*=(wool?mix(.88,1.52,h):mix(1.0,1.80,h))*(.90+.2*big);dark=mix(.62,1.07,h);
}else if(kind==${ke.leather}){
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
vec3 thread=what.x==${At("Leather ivory")}?vec3(.30,.125,.045):vec3(.72,.61,.45);
base=mix(base,thread*(.82+.3*fract(a/.0011)),on);rough=mix(rough,.75,on);coat*=1.-on;dark*=1.-.45*shade*near_;bend+=way*side*clamp(v/.00105,-1.,1.)*on*.8*near_;
}
}else if(kind==${ke.foil}){
float a=tileAt(L.xy*.9+hash(pick)).b,b=tileAt(L.xy*.9+hash(pick)+vec2(.006,0.)).b,c=tileAt(L.xy*.9+hash(pick)+vec2(0.,.006)).b;bend=(ax*(a-b)+ay*(a-c))*1.3;
vec2 g=vec2(L.x/.085,(abs(L.y)-.44)/.084),f=abs(fract(g)-.5),w=finer.x*fwidth(g)+1e-4;float near_=1.-smoothstep(.2,.5,max(w.x,w.y));base*=(.80+.4*a)*(1.-.35*near_*max(smoothstep(.47-w.x,.485,f.x),smoothstep(.47-w.y,.485,f.y)));
}else if(kind==${ke.denim}){
vec4 t=tileAt(flat_*2.6);float s=t.g,big=tileAt(flat_*.31).b;
base=mix(vec3(.022,.041,.085),vec3(.042,.078,.155),smoothstep(.2,.6,s));base=mix(base,vec3(.09,.145,.24),smoothstep(.50,.95,s)*.5);base*=.82+.32*big;
bend=(ax*(s-tileAt(flat_*2.6+vec2(.0012,0.)).g)+ay*(s-tileAt(flat_*2.6+vec2(0.,.0012)).g))*.35;
}else if(kind==${ke.cloth}){
float s=tileAt(flat_*3.4).g,big=tileAt(flat_*.31).b;base*=(.86+.22*s)*(.92+.16*big);
bend=(ax*(s-tileAt(flat_*3.4+vec2(.0012,0.)).g)+ay*(s-tileAt(flat_*3.4+vec2(0.,.0012)).g))*.16;
}else if(kind==${ke.pot}){float a=tileAt(flat_*1.1).b;base=mix(vec3(.46,.39,.31),vec3(.68,.60,.50),smoothstep(.3,.7,a));bend=(ax*(a-tileAt(flat_*1.1+vec2(.004,0.)).b)+ay*(a-tileAt(flat_*1.1+vec2(0.,.004)).b))*.5;}
else if(kind==${ke.bark}){vec2 w=flat_*vec2(4.,1.1);float a=tileAt(w).b;base=mix(vec3(.045,.028,.018),vec3(.27,.18,.12),smoothstep(.3,.68,a));bend=(ax*(a-tileAt(w+vec2(.006,0.)).b)+ay*(a-tileAt(w+vec2(0.,.006)).b))*1.6;dark=smoothstep(.1,.5,a)*.5+.5;}
else if(kind==${ke.leaf}){
float r=hash(pick);
if(what.x==${At("Olive leaf")}){base=mix(vec3(.075,.115,.035),vec3(.17,.21,.075),smoothstep(0.,.55,r));base=mix(base,vec3(.36,.36,.16),smoothstep(.55,1.,r));if(!gl_FrontFacing)base=mix(base,vec3(.34,.37,.26),.6);}
else{float n=tileAt(L.xy*1.7+r).b;r=mix(r,n,.4);base=mix(base*.55,base*1.25,smoothstep(.1,.6,r));base=mix(base,base*vec3(2.0,1.55,1.5),smoothstep(.62,.95,r)*.7);float mid=abs(U.x-1.);base=mix(base*1.8+.02,base,smoothstep(0.,.07,mid));
if(L.z>0.)dark=mix(.16,1.,smoothstep(.0,.13,L.z))*(.40+.48*max(0.,dot(N,grow.xyz)));}
}else if(kind==${ke.deck}){
vec2 c=P.xz+vec2(0.,.75),g;float cut=1.;
if(zone==5){float r=length(c),k=(r-2.52)/.86;g=vec2(k,atan(c.y,c.x)*3.8197186*(k<0.?1.:1.)+.5*mod(floor(k),2.));cut=.86;if(r<2.52)g=vec2(.5,atan(c.y,c.x)*3.8197186);float w=finer.x*fwidth(r)/.86+.0035;vec2 e=vec2(min(fract(g.x),1.-fract(g.x)),min(fract(g.y),1.-fract(g.y))*r*.2618/.86);cut=smoothstep(.0,w,min(e.x-.0015,e.y-.0015));cut=mix(1.,cut,min(1.,.0055/w));}
else{g=P.xz/.72+vec2(.5,.02);vec2 w=finer.x*fwidth(g)+.0045,e=min(fract(g),1.-fract(g))-.0015;cut=min(smoothstep(0.,w.x,e.x),smoothstep(0.,w.y,e.y));cut=mix(1.,cut,min(1.,.007/max(w.x,w.y)));}
float px=finer.x*fwidth(P.x)+finer.x*fwidth(P.z),big=tileAt(P.xz*.23).b,flake=0.,tone=0.;vec2 wob=(tileAt(P.xz*2.1).bb-.5)*vec2(.016,-.013);
for(int i=0;i<2;i++){
float k=i==0?57.:93.,c_=i==0?.83:.54,s_=i==0?.56:-.84;vec2 f=mat2(c_,s_,-s_,c_)*(P.xz+wob)*k,id=floor(f),o=vec2(hash2(id),hash2(id+71.3));float h=hash2(id+13.7+float(i)*5.),r=.08+.34*h*h,d=length((fract(f)-.5-(o-.5)*(1.-2.*r))*vec2(1.,.75+.6*o.y))-r;
float m=(1.-smoothstep(-.06,.06+px*k,d))*step(.52,h);m=mix(m,.12,smoothstep(.3,1.,px*k));if(m>flake){flake=m;tone=o.x;}
}
base*=(.82+.36*big)*(.94+.12*hash2(floor(g)));base=mix(base,mix(vec3(.30,.33,.37),vec3(.62,.50,.34),step(.74,tone)),flake*.55);base*=mix(.35,1.,cut);coat*=cut;
}else if(kind==${ke.label}){
float r=hash(pick),a=atan(L.y,L.x)*.038,z=L.z-.045,w=finer.x*fwidth(z)+1e-5;vec3 ink=r<.3?vec3(.05,.10,.20):r<.55?vec3(.22,.05,.035):r<.8?vec3(.04,.11,.07):vec3(.05,.04,.035);
base=mix(base,base*vec3(.82,.76,.66),step(.6,fract(r*7.)));vec2 q=vec2(mod(a+.0597,.1194)-.0597,z);
float mark=1.-smoothstep(-w,w,abs(length(q-vec2(0.,.044))-.0085)-.0011),dot_=1.-smoothstep(-w,w,length(q-vec2(0.,.044))-.0042);
float band=1.-smoothstep(-w,w,abs(z-.0052)-.0030),rows=0.;for(int i=0;i<4;i++){float y=.0165+float(i)*.0045,half_=i==3?.017:.011-.002*float(i);rows=max(rows,(1.-smoothstep(-w,w,abs(z-y)-(i==3?.0016:.0006)))*step(abs(q.x),half_)*(i==3?step(.22,fract(q.x*330.+r*9.)):step(.3,hash2(vec2(floor(q.x*900.),float(i)+r)))));}
base=mix(base,ink,max(max(mark,dot_),max(band,rows))*.88);
}else if(kind==${ke.petal}){
float t=U.y-1.,x=U.x-1.,v=tileAt(vec2(x*3.1+hash(pick),t*.3)).a;base*=(.60+.55*t)*(.90+.18*v);base=mix(vec3(.60,.36,.045),base,smoothstep(.10,.36,t));dark=mix(.35,1.,smoothstep(.0,.55,t));
}else if(kind==${ke.moss}){float a=tileAt(flat_*3.).b;base*=mix(.5,2.1,smoothstep(.3,.7,a));dark=.5+a;}
else if(kind==${ke.marble}){
vec2 w=flat_*.42+tileAt(flat_*.21).bb*.35;float a=tileAt(w).b,b=tileAt(flat_*.9).b,v=abs(a-.5);bool green=what.x==${At("Stone green")};
base=mix(base,green?vec3(.010,.026,.021):vec3(.37,.33,.285),smoothstep(.35,.7,b)*.6);base=mix(base,green?vec3(.62,.66,.56):vec3(.17,.13,.10),(green?.45:.62)*(1.-smoothstep(.0,green?.03:.022,v)));rough=.14;
}else if(kind==${ke.cells}){
vec2 c=vec2(L.x/.085,(abs(L.y)-.44)/.084),f=abs(fract(c)-.5),w=finer.x*fwidth(c)+1e-4;float near_=1.-smoothstep(.10,.36,max(w.x,w.y)),own=hash(floor(pick)*.37+step(0.,L.y)),v=hash2(floor(c)+own*31.);
base=mix(vec3(.014,.021,.082),vec3(.034,.047,.165),mix(own,v,mix(.25,.75,near_)));
float e=max(max(f.x,f.y),f.x+f.y-.43),wd=max(w.x,w.y),line=smoothstep(.472-wd,.480+wd*.4,e);base=mix(base,vec3(.52,.40,.25),mix(.07,line*.92,near_));
float x=L.x/.0125,g=finer.x*fwidth(x);base=mix(base,vec3(.17,.14,.15),.26*smoothstep(.43-g,.46,abs(fract(x)-.5))*(1.-smoothstep(.2,.5,g))*(1.-line));rough=.24;bend=(ax*(v-.5)+ay*(fract(v*7.)-.5))*.012*near_;
}else if(kind==${ke.tiles}){
vec2 h=U*3.2,s=vec2(1.,1.7320508),a=mod(h,s)-s*.5,b=mod(h-s*.5,s)-s*.5,g=dot(a,a)<dot(b,b)?a:b;g=abs(g);float e=max(g.x,dot(g,vec2(.5,.8660254))),w=finer.x*fwidth(e)+.004;
float n=tileAt(U*.21).b;base=mix(vec3(.012),vec3(.036,.036,.039),n)*mix(1.,.25,smoothstep(.46-w,.475,e)*min(1.,.03/w));rough=.5+.2*n;
}else if(kind==${ke.ship}){
float n=tileAt(vec2(L.x*.23+L.y*.23,L.z*.04)).b,f=tileAt(vec2(L.x*.1,L.z*1.4)).a;base*=.78+.32*n;rough=.36+.14*n+.10*f;bend=ay*(f-.5)*.03;
}else if(kind==${ke.glow}){
float on=.10+2.6*globes;
if(what.x==${At("Light position")})glow=vec3(1.,.86,.66)*2.4;
else if(what.x==${At("Light warm")})glow=lampTone*on;
else if(what.x==${At("Light cool")})glow=base*(1.3+1.2*globes);
else if(what.x==${At("Lamp opal")}){float f=max(0.,dot(N,V));glow=mix(vec3(1.,.50,.22),vec3(1.,.74,.46),f)*(.12+1.15*globes)*mix(.30,1.,f*sqrt(f));}
else if(what.x==${At("Cabin window")})glow=vec3(1.,.74,.46)*.9;
else if(what.x==${At("Lamp small")})glow=vec3(1.,.52,.21)*(.2+1.8*globes);
else glow=vec3(1.,.54,.22)*(.25+2.2*globes);
base=vec3(.6);
}else if(kind==${ke.backlight}){float a=tileAt(flat_*.35+tileAt(flat_*.2).b*.3).b;vec3 c=mix(vec3(.72,.19,.03),vec3(.95,.36,.085),smoothstep(.25,.5,a));c=mix(c,vec3(1.,.54,.20),smoothstep(.5,.75,a));glow=c*(.05+.55*globes);}
else if(kind==${ke.stars}){vec3 c=floor(L*46.),o=vec3(hash2(c.xy+c.z*3.1),hash2(c.yz+c.x*7.7),hash2(c.zx+c.y*1.3))-.5;float d=length(fract(L*46.)-.5-o*.5),r=hash2(c.xz+c.y*5.3);glow=vec3(.75,.86,1.)*smoothstep(.16,.05,d)*step(.80,r)*(.4+1.6*fract(r*37.));}
vec3 M=normalize(N+bend);float nv=dot(M,V);if(nv<.03){M=normalize(M+V*(.03-nv));nv=.03;}
float shadow=sunAt(P,N),s=max(0.,dot(M,sunWay));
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
if(kind==${ke.leaf}&&what.x!=${At("Olive leaf")}){vec3 to=normalize(V+normalize(grow.xyz+vec3(0.,.8,0.)));col+=(globes*B*lampMax*lampGain[zone]*5.*LAMPS+earthTone*A.rgb*.8)*dark*(.30*pow(max(0.,dot(M,to)),64.)+.008);}
col+=glow;
if(any(isnan(col))||any(isinf(col)))col=vec3(0.);
if(debug>.5){pixel=debug<1.5?vec4(A.rgb,1.):debug<2.5?vec4(vec3(A.a),1.):debug<3.5?vec4(develop(B*lampMax*LAMPS*3.),1.):debug<4.5?vec4(N*.5+.5,1.):vec4(vec3(float(zone&1),float((zone>>1)&1),float(zone>>2)),1.);return;}
pixel=vec4(develop(col),kind==${ke.glow}||kind==${ke.backlight}?.98039:1.);
}`,Wi=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
uniform vec3 cameraPosition;uniform float probing;
${Ao}
${Ki}
void main(){
int kind=int(look[what.x*3+2].y+.5),zone=what.y;vec3 tint=look[what.x*3].rgb;
vec3 N=normalize(G),V=normalize(cameraPosition-P);if(dot(N,V)<0.)N=-N;
float nv=dot(N,V),f=.030+.97*pow(1.-nv,5.);bool pane=kind==${ke.pane};
if(pane)f=(gl_FrontFacing==(mirrored>0.))?1.6*f/(1.+f):0.;
else f=kind==${ke.water}?f*.6:f*1.3+.03;
if(f<=0.)discard;
vec3 R=reflect(-V,N),c=mirror(P+N*.03*(pane?0.:1.),R,.035,zone);
float s=max(0.,dot(R,sunWay));c+=sunTone*sunAt(P+R*.02,sunWay)*(smoothstep(.99985,.99996,s)*14.+.05*pow(s,900.));
if(kind==${ke.glass}||kind==${ke.frosted}){
float clear=kind==${ke.frosted}?0.:step(.9,tint.r),edge=pow(1.-nv,2.);
vec3 lit=earthTone*.35+lampTone*globes*lampGain[zone]*.35+sunTone*.05;
float a=kind==${ke.frosted}?.62:clear>.5?.06+.25*edge:.45+.45*edge;
pixel=vec4(develop(c)*f+develop(tint*lit*(clear>.5?.5:1.))*a,min(1.,f+a));return;
}
pixel=vec4(develop(c)*f,f+(pane?.025:.05));
}`,Ii=`precision highp float;precision highp int;precision highp sampler2D;
in vec3 position,next;in vec3 side;in float id,root;
uniform mat4 projectionMatrix,viewMatrix;uniform vec4 box;uniform vec3 cameraPosition;uniform sampler2D baked,bakedLamps;uniform float pixelSize;uniform vec2 part;
${Di}
out vec3 P,D;out vec4 A;out vec3 B;out float along;
void main(){
vec4 m0,m1,m2,m3;copyOf(id,m0,m1,m2,m3);vec4 p=vec4(box.xyz+position*box.w,1.),n=vec4(box.xyz+next*box.w,1.);
vec3 a=vec3(dot(m0,p),dot(m1,p),dot(m2,p)),b=vec3(dot(m0,n),dot(m1,n),dot(m2,n));D=normalize(b-a)*side.z;P=a;along=side.y;
vec3 v=cameraPosition-a;float d=length(v),last=part.x<1.?smoothstep(0.,.18,1.-float(gl_VertexID/10)/(part.x*part.y)):1.,w=mix(.00135,.00025,along)/part.x*(part.x<1.?1.1:1.);w=max(w,pixelSize*d*.42)*last;
P+=normalize(cross(D,v))*side.x*w;
int k=int(m3.x+root+.5);ivec2 at=ivec2(k&4095,k>>12);A=texelFetch(baked,at,0);B=texelFetch(bakedLamps,at,0).rgb;A*=A;B*=B*B;
gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`,Hi=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
uniform vec3 cameraPosition;uniform float probing;
${Ao}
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
}`;function ji(r,e){let o=new Uint32Array(e),t=e/3,a=r.length-16,l=new Uint32Array(32),s=new Uint32Array(16),i=1+t,n=0,d=0,p=0,h=0,b=0,c=()=>{let f=0,m=128;for(let u=0;m>127;u+=7)m=r[i++],f|=(m&127)<<u;return d=d+(f>>>1^-(f&1))>>>0};for(let f=1;f<=t;f++){let m=r[f],u=m>>4,w=m&15;if(u<15){let k=l[p-1-u*2&31],A=l[p-2-u*2&31],M;w?w<13?M=s[h-1-w&15]:M=s[h++&15]=w===13?--d:w===14?++d:c():M=s[h++&15]=n++,l[p++&31]=A,l[p++&31]=M,l[p++&31]=M,l[p++&31]=k,o[b++]=k,o[b++]=A,o[b++]=M}else{let k=w>13,A=k?r[i++]:r[a+w],M=A>>4,x=A&15;k&&!A&&(n=0);let y=w===15?c():n++,S=M?k&&M===15?c():s[h-M&15]:n++,g=x?k&&x===15?c():s[h-x&15]:n++;s[h++&15]=y,(!M||k&&M===15)&&(s[h++&15]=S),(!x||k&&x===15)&&(s[h++&15]=g),l[p++&31]=y,l[p++&31]=S,l[p++&31]=S,l[p++&31]=g,l[p++&31]=g,l[p++&31]=y,o[b++]=y,o[b++]=S,o[b++]=g}}return o}var fn="globe.jpg",Qi=["cinema","passage","restaurant","stairs","hall","hotel","room","observatory","hull","ship","wing","screen"],vr=["cinema passage restaurant stairs screen hull ship wing","cinema passage restaurant stairs hall screen hull ship wing","passage restaurant stairs hall hotel cinema screen hull ship wing","stairs hall hotel observatory room hull ship wing","stairs hall hotel room observatory hull ship wing","hall hotel stairs observatory hull ship wing","room hotel hull ship wing",Qi.join(" ")].map(r=>{let e=r.split(" ");return Qi.map(o=>e.includes(o))});async function Yi(){return Promise.all(["station-shape.bin","station-shape-2.bin","station-light.bin"].map(async r=>new Response(new Blob([await _o(r)]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()))}function mn(){let e=new Uint8Array(4194304),o=(b,c,f=b)=>{let m=c*7919+13,u=()=>(m=Math.imul(m^m>>>15,2246822519)+2654435769|0,m^=m>>>13,(m>>>0)/4294967296),w=new Float32Array(b*f),k=new Float32Array(b*f);for(let A=0;A<w.length;A++){let M=u()*6.28318;w[A]=Math.cos(M),k[A]=Math.sin(M)}return(A,M)=>{let x=A*b/1024,y=M*f/1024,S=Math.floor(x),g=Math.floor(y),_=x-S,L=y-g,C=_*_*_*(_*(_*6-15)+10),z=L*L*L*(L*(L*6-15)+10),R=(K,Q)=>{let Y=(g+Q)%f*b+(S+K)%b;return w[Y]*(_-K)+k[Y]*(L-Q)},E=R(0,0),q=R(0,1);return(E+(R(1,0)-E)*C)*(1-z)+(q+(R(1,1)-q)*C)*z}},t=new Float32Array(1024*1024);{let b=77,c=()=>{b=b+1831565813|0;let m=Math.imul(b^b>>>15,1|b);return m=m+Math.imul(m^m>>>7,61|m)^m,((m^m>>>14)>>>0)/4294967296},f=66;for(let m=0;m<f*f;m++){let u=(m%f+1.1*c())*1024/f,w=(Math.floor(m/f)+1.1*c())*1024/f,k=7+c()*9,A=.55+c()*.45,M=c()*6.283,x=Math.cos(M),y=Math.sin(M),S=c()*6.283,g=3.4+c()*3.4,_=.12+.55*c(),L=Math.ceil(g*k/2.1),C=4.2+c()*1.2;for(let z=0;z<=L;z++){let R=S+g*z/L,E=k*(1-.45*z/L)*(1+.1*Math.sin(R*3+m)),q=E*Math.cos(R),K=E*A*Math.sin(R),Q=u+q*x-K*y,Y=w+q*y+K*x,le=_+.08*Math.sin(Math.PI*z/L),Le=Math.round(Q),B=Math.round(Y),Ee=Math.ceil(C);for(let me=-Ee;me<=Ee;me++)for(let $e=-Ee;$e<=Ee;$e++){let we=((Le+$e-Q)**2+(B+me-Y)**2)/(C*C);if(we>=1)continue;let Ce=le-.32+.32*Math.sqrt(1-we)+.03*Math.sin(z*1.3+$e*.9-me*.7),Re=(B+me&1023)*1024+(Le+$e&1023);Ce>t[Re]&&(t[Re]=Ce)}}}}let a=o(256,3),l=[4,8,16,32,64,128].map((b,c)=>o(b,10+c)),s=o(170,30,14),i=o(14,31,170),n=o(340,40),d=o(128,41),p=b=>Math.max(0,Math.min(255,b*255));for(let b=0,c=0;b<1024;b++)for(let f=0;f<1024;f++,c+=4){e[c]=p(t[b*1024+f]*1.27),e[c+1]=p(.5+.62*(s(f,b)+i(f,b)));let m=0,u=.62;for(let w of l)m+=w(f,b)*u,u*=.6;e[c+2]=p(.5+m*.95),e[c+3]=p(.5+.75*n(f,b)+.35*d(f,b))}let h=new Ve(e,1024,1024);return h.wrapS=h.wrapT=Ze,h.generateMipmaps=!0,h.minFilter=Se,h.magFilter=$,h.anisotropy=8,h.needsUpdate=!0,h}function dn(){let e=new Float32Array(262144),o=(i,n,d)=>{let p=Math.imul(i*374761393+n*668265263+d*1442695041|0,1274126177);return p=Math.imul(p^p>>>13,1103515245),((p^p>>>16)>>>0)/4294967296};for(let[i,n,d,p]of[[30,.74,1,.26],[67,.26,2,.22]]){let h=new Float32Array(i*i),b=new Float32Array(i*i),c=new Float32Array(i*i);for(let f=0;f<i;f++)for(let m=0;m<i;m++){let u=f*i+m;h[u]=.5+(o(m,f,d)-.5)*.92,b[u]=.5+(o(m,f,d+9)-.5)*.92,c[u]=.82+.18*o(m,f,d+5)}for(let f=0;f<512;f++)for(let m=0;m<512;m++){let u=(m+1.6*Math.sin(f*6.2832/512*5))*i/512,w=(f+1.6*Math.sin(m*6.2832/512*4))*i/512,k=Math.floor(u),A=Math.floor(w),M=9,x=9,y=1,S=0,g=0;for(let L=-1;L<=1;L++)for(let C=-1;C<=1;C++){let z=((A+L)%i+i)%i*i+((k+C)%i+i)%i,R=k+C+h[z]-u,E=A+L+b[z]-w,q=R*R+E*E;q<M&&(M=q,y=c[z],S=R,g=E)}for(let L=-1;L<=1;L++)for(let C=-1;C<=1;C++){let z=((A+L)%i+i)%i*i+((k+C)%i+i)%i,R=k+C+h[z]-u,E=A+L+b[z]-w,q=R-S,K=E-g,Q=Math.hypot(q,K);Q>1e-4&&(x=Math.min(x,((R+S)*q+(E+g)*K)/(2*Q)))}let _=Math.min(1,Math.max(0,x/p));e[f*512+m]+=n*_*_*(3-2*_)*y}}let t=new Uint8Array(512*512*4),a=i=>Math.max(0,Math.min(255,i*255)),l=(i,n)=>e[(n&511)*512+(i&511)];for(let i=0,n=0;i<512;i++)for(let d=0;d<512;d++,n+=4)t[n]=a(.5+.9*(l(d-1,i)-l(d+1,i))),t[n+1]=a(.5+.9*(l(d,i-1)-l(d,i+1))),t[n+2]=a(l(d,i)),t[n+3]=255;let s=new Ve(t,512,512);return s.wrapS=s.wrapT=Ze,s.generateMipmaps=!0,s.minFilter=Se,s.magFilter=$,s.anisotropy=8,s.needsUpdate=!0,s}function Xi(){let r,e=()=>r??={tile:mn(),hide:dn()},o={},t=d=>d.replaceAll("LAMPS","1.0000"),a=new st({name:"station",glslVersion:it,side:ot,vertexShader:pr,fragmentShader:t(Ni),uniforms:o}),l=new st({name:"glass",glslVersion:it,side:ot,vertexShader:pr,fragmentShader:t(Wi),uniforms:o,transparent:!0,depthWrite:!1,blending:Pa,blendSrc:sa,blendDst:Xo,blendSrcAlpha:sa,blendDstAlpha:Xo});function s(){let d=new ya,p=new Me;d.setAttribute("position",new nt(new Float32Array(9),3));for(let h of[a,l]){let b=new ue(d,h);b.frustumCulled=!1,p.add(b)}return p}async function i(d,p,h){let b=new Uint8Array(p[0].byteLength+p[1].byteLength);b.set(new Uint8Array(p[0])),b.set(new Uint8Array(p[1]),p[0].byteLength);let c=new DataView(b.buffer).getUint32(0,!0),f=JSON.parse(new TextDecoder().decode(b.subarray(4,4+c))),m=b.subarray(4+c),u=v=>m.subarray(v[0],v[0]+v[1]),w=(v,P,V,O=1)=>{let W=u(v),I=new Uint16Array(P*V);for(let Z=0;Z<V;Z++){let be=2*Z*P,ee=be+P,j=0;for(let J=0;J<P;J++){let ae=W[be+J]|W[ee+J]<<8;j+=ae>>>1^-(ae&1),I[J*V+Z]=(j&65535)*O}}return I},k=(v,P)=>{let V=u(v),O=new Uint32Array(P),W=0;for(let I=0;I<P;I++){let Z=V[I]|V[P+I]<<8|V[2*P+I]<<16;W+=Z>>>1^-(Z&1),O[I]=W}return O},A=f.patches,M=4096,x=Math.ceil(A/M),y=new Uint8Array(p[2]),S=new Uint8Array(M*x*4),g=new Uint8Array(M*x*4);{let v=[0,0,0,0,0,0,0];for(let P=0;P<A;P++){for(let O=0;O<7;O++)v[O]=v[O]+y[O*A+P]&255;let V=P*4;S[V+1]=v[1],S[V]=v[0]+v[1]&255,S[V+2]=v[2]+v[1]&255,S[V+3]=v[3],g[V+1]=v[5],g[V]=v[4]+v[5]&255,g[V+2]=v[6]+v[5]&255}}let _=v=>{let P=new Ve(v,M,x);return P.needsUpdate=!0,P},L=new ba(await Jt(fn));L.flipY=!1,L.needsUpdate=!0,L.colorSpace=Ar,L.wrapS=Ze,L.generateMipmaps=!0,L.minFilter=Se;let C=$t.at.map((v,P)=>new Zo(P===0||P===2?384:256,{type:Je,generateMipmaps:!0,minFilter:Se})),z=new Zo(4),R=[10.2,33],E=[new G(0,.7,1.7),new G(0,.7,21.3),new G(0,-1.5,11.5)],q=new fo(h,E[0].clone(),R[0],24),K=new fo(h,new G(0,-1,11.5),R[1],44),Q=[];for(let v of to){let P=hr[v];Q.push(new ge(P[0],P[1],P[2],P[3]),new ge(P[4],P[5],P[6],P[7]),new ge(P[8],P[9],P[10]??0,0))}let Y=v=>v.map(P=>new G(P[0],P[1],P[2])),le=0;for(let v of f.parts)le+=v.crowd?v.count:v.inst.length;let Le=Math.ceil(le/1024),B=new Float32Array(4096*Le*4),Ee=new Ve(B,4096,Le,vt,so),me=new Float32Array(f.parts.length*8);f.parts.forEach((v,P)=>me.set([v.lo[0],v.lo[1],v.lo[2],v.size,v.us],P*8));let $e=new Ve(me,f.parts.length*2,1,vt,so);$e.needsUpdate=!0,Object.assign(o,{...d,baked:{value:_(S)},bakedLamps:{value:_(g)},lampMax:{value:f.lampmax},tile:{value:e().tile},hide:{value:e().hide},globe:{value:L},copies:{value:Ee},shapes:{value:$e},look:{value:Q},probing:{value:0},finer:{value:new de(1,0)},expose:{value:1},night:{value:0},debug:{value:0},sunNear:{value:q.target.depthTexture},sunFar:{value:K.target.depthTexture},nearMatrix:{value:q.matrix},farMatrix:{value:K.matrix},shadowTexel:{value:new de(1/h,1/h)},shadowReach:{value:new de(...R)},pixelSize:{value:.001},boxAt:{value:Y($t.at)},boxLo:{value:Y($t.lo)},boxHi:{value:Y($t.hi)},lampGain:{value:[...$t.lamps]},crowd:{value:0},crowdShade:{value:q.target.depthTexture},crowdMatrix:{value:new se},guestN:{value:0},guestAt:{value:Array.from({length:23},()=>new ge)}}),C.forEach((v,P)=>o["room"+P]={value:v.texture});let we=new st({name:"shadow",glslVersion:it,colorWrite:!1,side:ot,vertexShader:Ui,fragmentShader:"precision highp float;void main(){}",uniforms:o}),Ce=v=>(v.frustumCulled=!1,v.matrixAutoUpdate=!1,v),Re=new bo,Fe=new bo,F=[],qe=(v,P,V)=>{let O=Ce(new ue(v,P));return O.name=V.name,O},ve=[],Ae=0,Oe=0,ne=0,dt=[],zt=[],Mt=new Int32Array(512),We;f.parts.forEach((v,P)=>{let V=u(v.skin),O=u(v.none),W=k(v.spot,v.n),I=new Uint32Array(v.n),Z=v.kind==="glass",be=f.mats.map(he=>to.indexOf(he));for(let he=0;he<v.n;he++)I[he]=(be[V[he]]<<24|(O[he>>3]>>7-(he&7)&1?16777215:W[he]))>>>0;let ee=new nt(w(v.pos,v.n,3,v.f),3,!0),j=new nt(w(v.nor,v.n,2),2),J=new nt(w(v.uv,v.n,2),2),ae=new nt(I,1);ae.gpuType=kr;let Ye=ji(u(v.ix),v.ix[2]),ze=new nt(v.n<65536?new Uint16Array(Ye):Ye,1),He=[],te=[];{let he=0;for(let Ge of v.cn)te.push(he),He.push(Ge.map(oe=>{let xe=he;return he+=oe,xe}));te.push(he)}let X=v.crowd?v.count:v.inst.length,ye=v.crowd?new Float32Array(u(v.m).slice().buffer):null,De=v.crowd?u(v.pz):null,je=v.crowd?u(v.zn):null,Te=new G(...v.ball[0].slice(0,3)),Xe=v.ball[0][3],Yt=[],oo=new Map,Ka=[],xa=[],mo=ze.array instanceof Uint16Array?5123:5125,Sa=ze.array.BYTES_PER_ELEMENT,Fa=(he,Ge,oe,xe)=>{let Ue=new Zt;Ue.setAttribute("position",ee),xe&&(Ue.setAttribute("oct",j),Ue.setAttribute("uv",J),Ue.setAttribute("spot",ae)),Ue.setAttribute("id",new Et(new Float32Array([Ge]),1)),Ue.setIndex(ze),Ue.instanceCount=1;let pt=he.length,T={mesh:qe(Ue,oe,v),geometry:Ue,starts:new Int32Array(pt),counts:new Int32Array(pt),ones:new Int32Array(pt).fill(1),n:0,entries:he};return T.mesh.onAfterRender=U=>{if(T.n<2)return;let N=U.getContext();if(We===void 0&&(We=N.getExtension("WEBGL_multi_draw")),We){for(let D=1;D<T.n;D++)Mt[D-1]=T.starts[D]*Sa;We.multiDrawElementsInstancedWEBGL(N.TRIANGLES,T.counts,1,mo,Mt,0,T.ones,0,T.n-1)}else for(let D=1;D<T.n;D++)N.drawElementsInstanced(N.TRIANGLES,T.counts[D],mo,T.starts[D]*Sa,1)},T};for(let he=0;he<X;he++){let Ge=Ae++,oe=Ge*16,xe=v.crowd?null:v.inst[he],Ue,pt;if(xe){for(let H=0;H<12;H++)B[oe+H]=xe[H];B[oe+12]=xe[12],Ue=xe[13],pt=xe[14];let fe=xe[15];if(fe&&(fe[0]==="door"||fe[1]!=="Wing root")){let H=xe.slice(0,12),_e=new se().set(H[0],H[1],H[2],H[3],H[4],H[5],H[6],H[7],H[8],H[9],H[10],H[11],0,0,0,1);ve.push(fe[0]==="door"?{id:Ge,rest:_e,door:fe[1]}:{id:Ge,rest:_e,wing:{what:fe[1],k:fe[2],side:fe[3]}})}}else B.set(ye.subarray(he*12,he*12+12),oe),B[oe+12]=v.base<0?-1:v.base+he*v.nc,Ue=De[he],pt=je[he];B[oe+13]=Ue,B[oe+14]=P;let T=Math.hypot(B[oe],B[oe+4],B[oe+8]),U=B[oe]*Te.x+B[oe+1]*Te.y+B[oe+2]*Te.z+B[oe+3],N=B[oe+4]*Te.x+B[oe+5]*Te.y+B[oe+6]*Te.z+B[oe+7],D=B[oe+8]*Te.x+B[oe+9]*Te.y+B[oe+10]*Te.z+B[oe+11],ie=Xe*T;if(P===f.fur.group&&zt.push(Ge),v.cut){let fe=v.ball.map((H,_e)=>({ids:[Ge],x:B[oe]*H[0]+B[oe+1]*H[1]+B[oe+2]*H[2]+B[oe+3],y:B[oe+4]*H[0]+B[oe+5]*H[1]+B[oe+6]*H[2]+B[oe+7],z:B[oe+8]*H[0]+B[oe+9]*H[1]+B[oe+10]*H[2]+B[oe+11],r:H[3]*T,one:H[3]*T,zone:pt,part:P,bit:ne++,piece:_e}));Ka.push(Fa(fe,Ge,a,!0)),xa.push(Fa(fe,Ge,we,!1),Fa(fe,Ge,we,!1)),Yt.push(...fe);continue}if(!v.crowd){Yt.push({ids:[Ge],x:U,y:N,z:D,r:pt===10?ie+(Math.abs(U)>9?1:0):ie,one:ie,zone:pt,part:P,bit:ne++,piece:0});continue}let ce=[Math.floor(U/2),Math.floor(N/2),Math.floor(D/2),pt].join(),re=oo.get(ce);if(!re)oo.set(ce,{ids:[Ge],x:U,y:N,z:D,r:ie,one:ie,zone:pt,part:P,bit:ne++,piece:0});else{let fe=Math.hypot(U-re.x,N-re.y,D-re.z);if(fe+ie>re.r){let H=(re.r+fe+ie)/2,_e=(H-re.r)/Math.max(fe,1e-6);re.x+=(U-re.x)*_e,re.y+=(N-re.y)*_e,re.z+=(D-re.z)*_e,re.r=H}re.ids.push(Ge)}}Yt.push(...oo.values()),Oe+=v.k/3*X;let Na=(he,Ge,oe)=>{let xe=new Zt;xe.setAttribute("position",ee),oe&&(xe.setAttribute("oct",j),xe.setAttribute("uv",J),xe.setAttribute("spot",ae));let Ue=new Et(new Float32Array(X),1);return Ue.setUsage(xo),xe.setAttribute("id",Ue),xe.setIndex(ze),xe.setDrawRange(te[he],te[he+1]-te[he]),xe.instanceCount=0,{geometry:xe,id:Ue,mesh:qe(xe,Ge,v)}},Wa=v.name.startsWith("Screw"),Ia={entries:Yt,sets:v.cut?[]:v.lv.map((he,Ge)=>Na(Ge,Z?l:a,!0)),cuts:Ka,from:He,glass:Z,screw:Wa,shape:v,care:Z||/^\w+\/(?!outside)/.test(v.name)?6:1};for(let he of[...Ia.sets,...Ka])(Z?Fe:Re).add(he.mesh);if(!Z&&!Wa){let he=v.lv.reduce((oe,xe,Ue)=>xe<=(v.crowd?.008:.0021)?Ue:oe,0),Ge=v.lv.length;Ia.shade=[{level:he,cuts:xa.filter((oe,xe)=>!(xe&1)),set:v.cut?void 0:Na(he,we,!1)},{level:Ge,cuts:xa.filter((oe,xe)=>xe&1),set:v.cut?void 0:Na(Ge,we,!1)}],[q,K].forEach((oe,xe)=>{let Ue=Ia.shade[xe];Ue.set&&oe.scene.add(Ue.set.mesh);for(let pt of Ue.cuts)oe.scene.add(pt.mesh)})}F.push(Ia)});let ut=new se,Ot=new se,ea=Object.entries(f.doors).map(([v,[P,V,O]])=>{let W=new se().fromArray(P).transpose();return{k:Number(v),hinge:W,back:W.clone().invert(),open:V,slide:!!O,now:O?1:0,want:0,at:new G().setFromMatrixPosition(W)}}),ua=Object.fromEntries(Object.entries(f.wings).map(([v,P])=>[v,new se().fromArray(P).transpose()])),kt=(v,P)=>{let V=P.elements,O=v*16;for(let W=0;W<3;W++)for(let I=0;I<4;I++)B[O+W*4+I]=V[I*4+W]},lt=new se().set(1,0,0,0,0,0,1,0,0,-1,0,0,0,0,0,1),ft=1,gt=new Map;for(let v of F)for(let P of v.entries)P.ids.length===1&&gt.set(P.ids[0],P);function Lt(v){ft=v;let P=1.02,V=12.85,O=2*P-.0016,W=O/2,I=.016+(O-.016)*v,Z=Math.sqrt(Math.max(0,P*P-I*I/4)),be=Math.atan2(Z,I/2);for(let ee of ve)if(ee.wing){let{what:j,k:J,side:ae}=ee.wing,Ye=[V+(J-1)*I,0,0],ze=0,He=4;j==="Panela"?ze=-be:j==="Panelb"?(Ye=[Ye[0]+I/2,0,Z],ze=be):j==="Mast bay"?(Ye=[Math.max(V-1.24,V+(J-1)*W-(1-v)*(26*W-.05)),0,0],He=.9):Ye=[V+13*I,0,0],ut.makeRotationY(ze),ut.setPosition(Ye[0],Ye[1],Ye[2]),ut.premultiply(ua[ae]),kt(ee.id,ut);let te=gt.get(ee.id);te&&(te.x=ut.elements[12],te.y=ut.elements[13],te.z=ut.elements[14],te.r=He)}Ee.needsUpdate=!0,ct=!0,q.again(),K.again()}function Ba(v,P){let V=!1;for(let O of ea){if(v&&(O.want=Math.abs(v.y-1.4-O.at.y)<1.2&&Math.hypot(v.x-(O.slide?0:O.at.x),v.z-O.at.z)<(O.slide?2.3:1.45)?1:0),Math.abs(O.now-O.want)<.001)continue;let W=P/(O.slide?1.15:.9);O.now+=at.clamp(O.want-O.now,-W,W),V=!0;let I=O.now*O.now*(3-2*O.now);O.slide?Ot.makeTranslation(O.open*(I-1),0,0):Ot.makeRotationZ(O.open*I),ut.copy(O.hinge).multiply(Ot).multiply(O.back);for(let Z of ve)if(Z.door===O.k){let be=ut.clone().multiply(Z.rest);kt(Z.id,be);let ee=gt.get(Z.id);ee&&(ee.r=2.6)}}return V&&(Ee.needsUpdate=!0,ct=!0),V}for(let v of gt.values())ve.some(P=>P.id===v.ids[0]&&P.door)&&(v.r=2.6);{let v=f.fur,P=w(v.pos,v.n*5,3),V=u(v.root),O=v.n*10,W=new Uint16Array(O*3),I=new Uint16Array(O*3),Z=new Float32Array(O*3),be=new Float32Array(O),ee=new Uint32Array(v.n*24),j=Math.floor(v.n*.6180339),J=(ze,He)=>He?J(He,ze%He):ze;for(;J(j,v.n)>1;)j++;for(let ze=0,He=0,te=0;ze<v.n;ze++)for(let X=0,ye=ze*j%v.n;X<5;X++){let De=(ye*5+X)*3,je=X<4?De+3:De-3;for(let Te of[-1,1]){for(let Xe=0;Xe<3;Xe++)W[He*3+Xe]=P[De+Xe],I[He*3+Xe]=P[je+Xe];Z.set([Te,X/4,X<4?1:-1],He*3),be[He]=V[ye]|V[v.n+ye]<<8,He++}if(X<4){let Te=(ze*5+X)*2;ee.set([Te,Te+1,Te+2,Te+1,Te+3,Te+2],te),te+=6}}let ae={position:new nt(W,3,!0),next:new nt(I,3,!0),side:new nt(Z,3),root:new nt(be,1)},Ye=new nt(ee,1);Oe+=v.n*8*zt.length,n=Ce(new bo);for(let[ze,He]of zt.entries()){let te=new Zt;for(let[je,Te]of Object.entries(ae))te.setAttribute(je,Te);te.setIndex(Ye),te.setAttribute("id",new Et(new Float32Array([He]),1)),te.instanceCount=1;let X=new st({name:"sheepskin",glslVersion:it,side:ot,vertexShader:Ii,fragmentShader:t(Hi),uniforms:{...o,box:{value:new ge(...v.lo,v.size)},part:{value:new de(1,v.n)}}}),ye=Ce(new ue(te,X)),De=F[v.group].entries[ze];ye.renderOrder=900,n.add(ye),dt.push({mesh:ye,entry:De,part:X.uniforms.part.value})}Re.add(n)}let Dt=Ce(new ue(new xt(pe.half*2,pe.high*2).translate(pe.x,pe.y,pe.z),new st({name:"film",glslVersion:it,vertexShader:"precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"precision highp float;out vec4 pixel;void main(){pixel=vec4(0.);}"})));Dt.renderOrder=901,Dt.visible=!1,Re.add(Dt);let Nt=new ya;Nt.setAttribute("position",new nt(new Float32Array(u(f.proxy.pos).slice().buffer),3)),Nt.addGroup(0,f.proxy.fixed,0),Nt.addGroup(f.proxy.fixed,f.proxy.n-f.proxy.fixed,1);let Ie=()=>new zr({color:0,side:ot}),ht=Ie(),Ea=Ce(new ue(Nt,[Ie(),ht])),Qe={ship:!0,screen:!1,small:!0,fine:!0,all:!1},Pt=new yo,wt=new se,Gt=new Float32Array(17),ct=!0,ta=0,Wt=-1,It=1080,ao=1250,qa=(v,P)=>{if(!v)return;let V=v.id.array,O=v.geometry.instanceCount===P.length;for(let W=0;W<P.length;W++)V[W]!==P[W]&&(V[W]=P[W],O=!1);v.geometry.instanceCount=P.length,v.mesh.visible=P.length>0,O||(v.id.clearUpdateRanges(),v.id.addUpdateRange(0,P.length),v.id.needsUpdate=!0)},aa=v=>(v!==9||Qe.ship)&&(v!==11||Qe.screen),bt=f.see.wide,Va=f.see.rows,Oa=new Uint16Array(u(f.see.map).slice().buffer),Da=new Uint8Array(Va*bt);{let v=u(f.see.bits);for(let P=0;P<Va;P++)for(let V=0;V<bt;V++)Da[P*bt+V]=v[V*Va+P]^(P?Da[(P-1)*bt+V]:0)}function Ut(v){if(Qe.all)return null;let P=-1;if(Ta(v)!==7){let O=Math.floor((v.x+5.8)/1.45),W=Math.floor((v.y+4)/1.45),I=Math.floor((v.z+5.8)/1.45);O>=0&&W>=0&&I>=0&&O<8&&W<7&&I<24&&(P=(I*7+W)*8+O)}else{let O=[v.x,v.y-.3,v.z-11.5],W=O.map(Math.abs),I=W[0]>=W[1]&&W[0]>=W[2]?0:W[1]>=W[2]?1:2;if(Math.hypot(...O)>=15){let Z=be=>Math.min(5,Math.max(0,Math.floor((be/W[I]+1)*3)));P=1344+((I*2+(O[I]>0?1:0))*6+Z(O[(I+2)%3]))*6+Z(O[(I+1)%3])}}let V=P<0?0:Oa[P];return V?Da.subarray((V-1)*bt,V*bt):null}function Ht(v,P,V,O,W=1e9){ta=0;let I=V*Math.min(1,(Qe.fine?2200:ao)/It),Z=P?.planes,be=vr[O],ee=[],j=Ut(v);for(let J of F){let ae=J.shape.lv,Ye=J.care,ze=ae.map(()=>[]),He=X=>{if(!be[X.zone]||!aa(X.zone)||j&&!(j[X.bit>>3]>>(X.bit&7)&1))return-1;let ye=X.x-v.x,De=X.y-v.y,je=X.z-v.z,Te=Math.max(.05,Math.sqrt(ye*ye+De*De+je*je)-X.r);if(Te>W||X.one*2*V/Te<1.3)return-1;if(Z){for(let Xe of Z)if(Xe.normal.x*X.x+Xe.normal.y*X.y+Xe.normal.z*X.z+Xe.constant<-X.r)return-1}return Te},te=X=>{let ye=ae.length-1;for(;ye&&ae[ye]*Ye*I/X>=(ye>1?1.05:.85);)ye--;return ye};if(!J.screw||Qe.small){for(let X of J.cuts){let ye=[];for(let De of X.entries){let je=He(De);je>=0&&ye.push([je,De])}ye.sort((De,je)=>De[0]-je[0]),X.n=ye.length,X.mesh.visible=X.n>0,X.n&&(ye.forEach(([De,je],Te)=>{let Xe=te(De),Yt=J.shape.cn[Xe][je.piece];Te?X.starts[Te]=J.from[Xe][je.piece]:X.geometry.setDrawRange(J.from[Xe][je.piece],Yt),X.counts[Te]=Yt,ta+=Yt/3}),ee.push([ye[0][0],X.mesh]))}if(!J.cuts.length)for(let X of J.entries){let ye=He(X);ye>=0&&ze[te(ye)].push([ye,X.ids])}}else for(let X of J.cuts)X.n=0,X.mesh.visible=!1;J.sets.forEach((X,ye)=>{let De=ze[ye];De.sort((Te,Xe)=>Te[0]-Xe[0]);let je=[];for(let Te of De)for(let Xe of Te[1])je.push(Xe);qa(X,je),ta+=je.length*X.geometry.drawRange.count/3,!J.glass&&De.length&&ee.push([De[0][0]+ye*.005,X.mesh])})}if(ee.sort((J,ae)=>J[0]-ae[0]),ee.forEach((J,ae)=>J[1].renderOrder=ae),n.visible=be[0]&&Qe.small&&Math.hypot(v.x,v.y-2,v.z-4)<16,n.visible)for(let J of dt){let ae=J.entry,Ye=Math.max(.05,Math.hypot(ae.x-v.x,ae.y-v.y,ae.z-v.z)-ae.r);J.mesh.visible=!(j&&!(j[ae.bit>>3]>>(ae.bit&7)&1))&&!Z?.some(ze=>ze.normal.x*ae.x+ze.normal.y*ae.y+ze.normal.z*ae.z+ze.constant<-ae.r),J.part.x=Math.min(1,Math.max(.12,.0014*V/Ye)),J.mesh.geometry.setDrawRange(0,Math.ceil(f.fur.n*J.part.x)*24),J.mesh.visible&&(ta+=f.fur.n*J.part.x*8)}Dt.visible=Qe.screen&&be[11]}function Io(v,P,V){wt.multiplyMatrices(v.projectionMatrix,v.matrixWorldInverse);let O=!ct&&V===Wt&&Gt[16]===P;for(let W=0;W<16;W++)Math.abs(Gt[W]-wt.elements[W])>1e-5&&(O=!1,Gt[W]=wt.elements[W]);O||(Gt[16]=P,Wt=V,ct=!1,It=P,Pt.setFromProjectionMatrix(wt),Ht(v.position,Pt,P/(2*Math.tan(v.fov*Math.PI/360)),V))}let ha=-1,Be="",Ga=!1,pa=(v,P)=>{let V=v.last;return!(V.angleTo(P)<9e-4&&V.lengthSq())},Ct=new G,jt=new G;function ka(v,P,V,O){Ct.set(0,0,1),Math.abs(P.z)>.9&&Ct.set(1,0,0),jt.crossVectors(P,Ct).normalize(),Ct.crossVectors(jt,P).normalize();let W=I=>{if(!aa(I.zone))return!1;let Z=I.x-V.x,be=I.y-V.y,ee=I.z-V.z,j=O+I.r;return Math.abs(Z*Ct.x+be*Ct.y+ee*Ct.z)<j&&Math.abs(Z*jt.x+be*jt.y+ee*jt.z)<j};for(let I of F){let Z=I.shade?.[v];if(!Z)continue;if(Z.set){let j=[];if(!(v&&I.shape.crowd&&I.shape.size<.05)){for(let J of I.entries)if(W(J))for(let ae of J.ids)j.push(ae)}qa(Z.set,j)}let be=I.shape.cn[Z.level],ee=I.from[Z.level];for(let j of Z.cuts){j.n=0;let J=-1;for(let ae of j.entries)W(ae)&&(ee[ae.piece]===J?j.counts[j.n-1]+=be[ae.piece]:(j.starts[j.n]=ee[ae.piece],j.counts[j.n++]=be[ae.piece]),J=ee[ae.piece]+be[ae.piece]);j.mesh.visible=j.n>0,j.geometry.setDrawRange(j.starts[0],j.counts[0])}}}function Ua(v,P,V){let O=V===7?-2:V===0||V===5?0:V===3||V===1?2:1,W=String(Qe.ship)+Qe.screen;(O!==-2&&O!==ha||W!==Be)&&(O!==-2?ha=O:ha<0&&(ha=0),Be=W,q.middle.copy(E[ha]),q.again(),K.again());let I=pa(q,P);I&&(ka(0,P,E[ha],R[0]),q.draw(v,P));let Z=(!I||!Ga)&&pa(K,P);return Z&&(ka(1,P,E[2],R[1]),K.draw(v,P)),Ga=!0,I||Z}let _a=new Rr(.05,60,C[0]),Qt=new Me;Qt.background=null;let Ho=$t.at.map(()=>({sun:new G,tone:-1,lamps:-1,screen:!1,room:-1})),Rt=0,yt=[[0],[1],[2],[4],[4,5],[5],[6]];function Aa(v,P,V,O=!1){if(P===6||P===4){let ee=1e9;Jo.forEach((j,J)=>{let ae=Math.hypot(V.x-j.side*2.4,V.z-(j.lo+j.hi)/2);ae<ee&&(ee=ae,Rt=J)})}let W=o.sunWay.value,I=o.sunTone.value.g+o.earthTone.value.g*3,Z=o.globes.value,be=O?$t.at.map((ee,j)=>j):[P,...[0,1,2,3,4,5,6].filter(ee=>ee!==P&&vr[P][[0,1,2,4,5,7,6][ee]])].filter(ee=>ee<7);for(let ee of be){let j=Ho[ee];if(!O&&W.angleTo(j.sun)<.02&&Math.abs(I-j.tone)<.04+.06*j.tone&&Math.abs(Z-j.lamps)<.08&&j.screen===Qe.screen&&(ee!==6||j.room===Rt))continue;if(j.sun.copy(W),j.tone=I,j.lamps=Z,j.screen=Qe.screen,j.room=Rt,ee===6){let te=Jo[Rt];o.boxAt.value[6].set(te.side*2.4,-2.2,(te.lo+te.hi)/2),o.boxLo.value[6].set(te.side>0?.8:-4.4,-3.8,te.lo),o.boxHi.value[6].set(te.side>0?4.4:-.8,-.95,te.hi)}let J=Re.parent,ae=v.autoClear,Ye=v.getClearColor(new Ft),ze=v.getClearAlpha(),He=Qe.small;_a.renderTarget=C[ee],_a.position.copy(o.boxAt.value[ee]),_a.updateMatrixWorld(),Qe.small=!1,Ht(_a.position,null,120,[0,1,2,3,4,5,6][ee],14),Qe.small=He,Qt.add(Re),o.probing.value=1;for(let te=0;te<7;te++)o["room"+te].value=z.texture;if(Dt.visible=!1,n.visible=!1,v.autoClear=!0,v.setClearColor(0,0),_a.update(v,Qt),o.probing.value=0,C.forEach((te,X)=>o["room"+X].value=te.texture),v.autoClear=ae,v.setClearColor(Ye,ze),J?.add(Re),ct=!0,!O)return!0}return O}let va=new Or({...f.nav,h:w(f.nav.at,f.nav.shape[0]*f.nav.shape[1]*f.nav.shape[2],1)});return Ee.needsUpdate=!0,{targets:[q,K,C,z],solidMat:a,define:t,solid:Re,glass:Fe,proxy:Ea,chairs:v=>f.parts.filter(P=>P.name===v&&P.inst).slice(0,1).flatMap(P=>P.inst.map(V=>({at:new G(V[3],V[7],V[11]),ahead:new G(V[1],V[5],V[9]).normalize()}))),uniforms:o,triangles:Oe,floor:va,shown:Qe,pick:Io,shadows:Ua,look:Aa,foldWings:Lt,openDoors:Ba,zoneAt:Ta,doors:ea,groups:F,sees:v=>vr[v][0],get count(){return ta},get wings(){return ft},again(){q.again(),K.again()},refresh(){ht.visible=Qe.ship,ct=!0,Be="x"}}}let n;return{shells:s,preparePatterns:e,createModel:i}}function Wo(r){let e=new Set;function o(t){if(!(!t||typeof t!="object"||ArrayBuffer.isView(t)||e.has(t))){if(e.add(t),t.isTexture){t.image?.close?.(),t.dispose();return}if(t.isRenderTarget||t.isBufferGeometry){t.dispose();return}if(t.isMaterial){o(t.uniforms),o(t.map),t.dispose();return}if(t.isObject3D){o(t.geometry),o(t.material),o(t.children),t.sky&&o(t.sky),t.steady&&o(t.steady);return}if(t instanceof Map||t instanceof Set){for(let a of t.values())o(a);return}if(!(t instanceof ArrayBuffer||t instanceof EventTarget||t.isWebGLRenderer))for(let a of Object.values(t))o(a)}}o(r)}var Ra=at.clamp;function Nl(r,e={}){let o=r.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"});if(!o)throw Error("WebGL 2 unavailable");let t=o,a=new Er({canvas:r,context:t,antialias:!1}),l=new Me,s=new ko(60,1,.05,400),i=new AbortController,{signal:n}=i,d=qr.slice(),p=d,{createModel:h,shells:b,preparePatterns:c}=Xi(),f=!1,m=!1,u=!1,w=!1,k=0,A=()=>{},M=[l],x=()=>n.throwIfAborted(),y=z=>(f&&(Wo(z),x()),M.push(z),z),S=()=>{},g,_=C().then(z=>{x(),g=z});function L(){if(!f){f=!0,m=!1,i.abort(),cancelAnimationFrame(k);try{A(),document.pointerLockElement===r&&document.exitPointerLock(),Wo(M)}finally{M.length=0,l.clear();try{a.dispose()}finally{a.forceContextLoss()}}}}return{ready:_,dispose:L,places:Ya,seats:d,camera:s,renderer:a,get film(){return g.film},get view(){return g.view},get frames(){return g?.frames??0},start(){!f&&g&&!m&&(m=!0,g.start())},stop(){m=!1,cancelAnimationFrame(k),k=0,g?.stop()},player(z){g?.player(z)},playing(z){w!==z&&(w=z,g?.playback())},calm(z){u=z,g?.calm(z)},creatures(z,R){return g?.invite(z,R)},moment(z){g?.goTo(z)},sit(z){g?.go("sit",z)},go(z,R,E=!1){g?.go(z,R,E)},press(z,R){g?.press(z,R)},center(){g?.center()},zoom(z){g?.zoom(z)},look(z,R){g?.turnBy(z,R)},redraw(){g?.redraw()}};async function C(){let R=()=>{!k&&m&&!document.hidden&&!f&&(k=requestAnimationFrame(T=>{try{Xe(T)}catch(U){m=!1,e.onError?.(U)}}))},E=y(Bi(a,l,s,R,S,!0)),q=Ur(a,!!e.lite);A=()=>q.dispose();let K={...E.light,lampTone:{value:new Ft(1,.6,.27)},globes:{value:0},filmGain:{value:1},filmOn:{value:0},beat:{value:0},film:{value:q.texture},tiltSin:{value:0},tiltCos:{value:1}},Q=new No(K.film,pe,K.beat);Q.longest=22,Q.steady=!0;let Y=y(b()),le=setTimeout(()=>{f||y(c())},30),Le=Q.prepare(a,Y,s);A=()=>{clearTimeout(le),q.dispose()},y(Q);let[B]=await Promise.all([Yi().then(T=>(x(),h(K,T,4096))).then(y),E.jobs,Le]);if(x(),!E.ready)throw Error("Earth preparation failed");for(let[T,U,N]of[["Dining chair | denim blue","Restaurant chair",1.17],["Bar stool | denim blue","Bar stool",1.42],["Club chair","Armchair",1.12]])for(let D of B.chairs(T))d.some(ie=>ie.at.distanceTo(D.at)<.5)||d.push({id:d.length,label:U,kind:"chair",at:D.at,turn:new Xt().setFromAxisAngle(new G(0,1,0),Math.atan2(-D.ahead.x,-D.ahead.z)),eye:new G(0,N,.04)});l.add(B.solid,B.glass,B.proxy);let Ee=new Ve(new Uint8Array([0,0,0,255]),1,1);Ee.needsUpdate=!0,y(Ee),l.traverse(T=>{T.matrixAutoUpdate=T===E.space});let me=null,$e=!1,we=!1,Ce;async function Re(T,U){if(Ce=U,$e=T,me){T&&me.retry(),U&&me.seating(U),me.show(T),ee=!0,Qt="",B.refresh(),R();return}if(!T||we||f)return;we=!0;let N;try{let{createGuests:D}=await import("./station-guests.js?v=f53d1927f20a53d5");if(x(),!$e)return;N=await D(a,B.uniforms,q,R,{lite:!!e.lite}),x(),N.onFailure(()=>{f||e.onGuestError?.()}),N.settings.lively=!u,N.show(!1),await Q.prepare(a,N.sample(),s),x(),l.add(N.root),me=N,Ce&&N.seating(Ce),N.show($e),ee=!0,Qt="",R()}catch(D){throw N?.dispose(),N&&Wo(N.root),D}finally{we=!1}}let Fe=new Ko,F={kind:"back",seat:Vr,place:"door",yaw:0,tilt:0,far:19,fov:58},qe=new G(0,1.5,7.4),ve=new G,Ae=new Xt,Oe=new Xt,ne=new G,dt=new G(1,0,0),zt=new G(0,1,0),Mt=1.5,We=1,ut=new G,Ot=new Xt,ea=58,ua=58,kt=new Set,lt={x:0,y:0},ft={x:0,y:0},gt=new G,Lt=(T,U)=>{Be&&(T||U)&&Fe.look(),lt.x+=T,lt.y=Ra(F.tilt+lt.y+U,-1.5,1.5)-F.tilt,u&&Ba(),R()},Ba=()=>{F.yaw+=lt.x,F.tilt+=lt.y,lt.x=lt.y=ft.x=ft.y=0},Dt=()=>Math.abs(lt.x)+Math.abs(lt.y)>1e-5||Math.abs(ft.x)+Math.abs(ft.y)>2e-4;function Nt(T){if(!Dt()){lt.x=lt.y=ft.x=ft.y=0;return}let U=10.5,N=Math.max(1,Math.ceil(T/.006)),D=T/N;for(let ie=0;ie<N;ie++)for(let ce of["x","y"]){ft[ce]+=(lt[ce]*U*U-2*U*ft[ce])*D;let re=ft[ce]*D;lt[ce]-=re,ce==="x"?F.yaw+=re:F.tilt=Ra(F.tilt+re,-1.5,1.5)}}let Ie=0,ht=new G,Ea=new G(pe.x,pe.y,pe.z),Qe=(T,U)=>{ne.copy(U).sub(T),F.yaw=Math.atan2(ne.x,-ne.z),F.tilt=Math.atan2(ne.y,Math.hypot(ne.x,ne.z))};function Pt(){if(F.kind==="sit"){let T=d[F.seat];ve.copy(T.eye).applyQuaternion(T.turn).add(T.at)}else if(F.kind==="place")ve.set(...Ya[F.place].eye);else if(F.kind==="back")ve.set(0,3.24,7.95);else if(F.kind==="walk")ve.set(qe.x,Mt+1.66,qe.z);else if(F.kind==="tour")if(qi(Ie,ve,ht))Qe(ve,ht);else{let T=(Ie-_t)/(eo-_t);F.yaw=-.5-T*3.7,F.tilt=-.34+.3*T,ne.set(0,0,1).applyAxisAngle(dt,F.tilt).applyAxisAngle(zt,-F.yaw),ve.set(0,.2,11.5).addScaledVector(ne,40-6*T)}Ae.setFromAxisAngle(zt,-F.yaw).multiply(Oe.setFromAxisAngle(dt,F.tilt)),F.kind==="outside"&&(ne.set(0,0,1).applyQuaternion(Ae),ve.set(0,.4,11.5).addScaledVector(ne,F.far))}let wt=B.floor;function Gt(){let T=F.kind==="outside"||F.kind==="back"||F.kind==="tour"&&Ie>=_t?new G(0,1.5,7.3):ve.clone();if(F.kind==="sit"){let D=d[F.seat];T.copy(D.at).addScaledVector(ne.set(0,0,-1).applyQuaternion(D.turn),1)}let U=T.y===1.5?1.5:F.kind==="tour"?ve.y-1.62:F.kind==="sit"?d[F.seat].kind==="hanging"?d[F.seat].at.y-.92:d[F.seat].at.y:T.y>-.3?Math.max(0,T.y-1.6):-3.8,N=wt.near(T.x,T.z,U)??new G(0,1.5,7.3);qe.copy(N),Mt=N.y}function ct(T,U=T==="place"?F.place:F.seat,N=!1){if(f||T==="place"&&(typeof U!="string"||!Object.hasOwn(Ya,U))||T==="sit"&&(typeof U!="number"||!d[U]||Be&&(U===17||U===18)))return;let D=Ta(ve);lt.x=lt.y=ft.x=ft.y=0,gt.set(0,0,0),(T==="outside"||T==="tour")&&Ht(),T==="walk"&&F.kind!=="walk"&&(Gt(),F.tilt=Ra(F.tilt,-.35,.3)),ve.lengthSq()&&(ut.copy(s.position),Ot.copy(s.quaternion),ea=s.fov,We=N||u?1:0);let ie=F.kind;if(F.kind=T,typeof U=="string"?F.place=U:F.seat=U,F.fov=58,T==="sit"&&F.seat>=na){let re=new G(0,0,-1).applyQuaternion(d[F.seat].turn);Pt(),F.yaw=Math.atan2(re.x,-re.z),F.tilt=-.12,F.fov=66}else if(T==="sit")Pt(),Qe(ve,Ea),F.tilt=q.film==="none"&&!Be?-.05:F.tilt*.8,q.film==="none"&&!Be&&(F.yaw*=.4),F.fov=62;else if(T==="place")Pt(),Qe(ve,new G(...Ya[F.place].look)),F.fov=Ya[F.place].fov;else if(T==="tour")Ie=0,Pt(),F.fov=64;else if(T==="back")F.yaw=0,F.tilt=-.1,F.fov=57;else if(T==="outside"){{let re=E.light.sunWay.value;F.yaw=[-1.2,1.95,-1.95,1.2].map(fe=>[fe,-Math.sin(fe)*re.x+Math.cos(fe)*re.z]).sort((fe,H)=>H[1]-fe[1])[0][0]}F.tilt=-.19,F.far=45,F.fov=42}else F.fov=66,(ie==="outside"||ie==="back")&&(F.yaw=0);if(Pt(),Fe.reset(Ae),T==="sit"&&F.seat<na&&Be){let re=Ae.clone().invert();for(let fe of[-pe.half,pe.half])for(let H of[-pe.high,pe.high]){let _e=ne.set(pe.x+fe,pe.y+H,pe.z).sub(ve).applyQuaternion(re);if(_e.z>=-.3)continue;let Kt=Math.max(Math.abs(_e.x)/1.45,Math.abs(_e.y))/(-_e.z*.96);F.fov=Math.max(F.fov,Math.min(108,at.radToDeg(2*Math.atan(Kt))))}}let ce=Ta(ve);We<1&&ce!==D&&!(ce<3&&D<3&&Math.abs(ut.x)<1&&Math.abs(ve.x)<1)&&(We=1,Wt=1),We>=1&&(ee=!0),e.onView?.(T,F.seat),R()}function ta(){if(Ht(),Be&&Fe.centered&&(F.kind==="back"||F.kind==="sit"&&F.seat<na)){Fe.focus(),R();return}ct(F.kind==="sit"&&(!Be||F.seat<na)?"sit":"back"),Be&&Fe.focus()}let Wt=0,It=-1,ao=0,qa=0,aa=0,bt=!1,Va=!1,Oa=null,Da=0,Ut=new de;function Ht(){bt&&(bt=!1,Ut.set(0,0),delete r.dataset.free,document.pointerLockElement===r&&document.exitPointerLock())}function Io(){r.style.opacity="1",ct(Ie>=_t?"outside":"walk")}function ha(T){let U=(ie,ce)=>Number(kt.has(ie))-Number(kt.has(ce)),N=U("d","a"),D=U("w","s");if(ne.set(N,0,-D),(N||D)&&ne.multiplyScalar((kt.has("shift")?3.6:1.7)/Math.hypot(N,D)),gt.lerp(ne,1-Math.exp(-T*(N||D?9:12))),!N&&!D&&gt.length()<.02&&gt.set(0,0,0),gt.lengthSq()>0){let ie=T*gt.length();ne.copy(gt).applyAxisAngle(zt,-F.yaw).multiplyScalar(T);let ce=Math.max(1,Math.ceil(ie/.03)),re=(fe,H)=>{let _e=wt.at(qe.x+fe,qe.z+H,qe.y);return _e===null?!1:(qe.set(qe.x+fe,_e,qe.z+H),!0)};for(let fe=0;fe<ce;fe++)if(!re(ne.x/ce,ne.z/ce)&&!re(ne.x/ce,0)&&!re(0,ne.z/ce)){let H=Math.hypot(ne.x,ne.z)/ce,_e=Math.atan2(ne.z,ne.x);re(H*.7*Math.cos(_e+.8),H*.7*Math.sin(_e+.8))||re(H*.7*Math.cos(_e-.8),H*.7*Math.sin(_e-.8))}}Mt+=(qe.y-Mt)*(1-Math.exp(-T*11)),Math.abs(qe.y-Mt)<5e-4&&(Mt=qe.y)}let Be=null,Ga="",pa=!1,Ct=new se,jt=new se,ka=new ge,Ua=new G;function _a(){let T=p.slice(0,na),U=T.map(D=>D.turn.clone().invert()),N=0;for(let D=0;D<9;D++)for(let ie=0;ie<6;ie++){Ua.set(pe.x+pe.half*(D/4-1),pe.y+pe.high*(ie/2.5-1),pe.z).sub(s.position);let ce=Ua.length();Ua.divideScalar(ce),T.some((re,fe)=>{if(F.kind==="sit"&&fe===F.seat)return!1;let H=s.position.clone().sub(re.at).applyQuaternion(U[fe]),_e=Ua.clone().applyQuaternion(U[fe]);for(let[Kt,oa,Tt,ra]of re.kind==="hanging"?[[-.5,.1,.66,0]]:re.kind==="daybed"?[[.1,.72,.6,.6]]:re.kind==="sack"?me?.on&&me.taken(fe)?[[-.19,.36,.4,.25],[.1,.62,.27,0]]:[[-.19,.36,.4,.25]]:[[.1,.72,.48,.2]]){let St=(ra-H.z)/_e.z;if(St<=0||St>ce)continue;let ga=H.x+_e.x*St,wa=H.y+_e.y*St;if(Math.abs(ga)<Tt&&wa>Kt&&wa<oa)return!0}return!1})&&N++}return N>2}let Qt="";function Ho(){if(!Be){Qt="";return}let T=[...s.matrixWorld.elements,s.fov,r.clientWidth,r.clientHeight].join(),U=T!==Qt;Qt=T;let N=r.clientWidth,D=r.clientHeight,{half:ie,high:ce,x:re,y:fe,z:H}=pe;Ct.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse);let _e=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([St,ga])=>(ka.set(re+St*ie,fe+ga*ce,H,1).applyMatrix4(Ct),[ka.x,ka.y,ka.w]));if(U&&(pa=s.position.z<=H+.05||_e.some(([St,ga,wa])=>wa<.3||Math.abs(St)>wa||Math.abs(ga)>wa)||F.kind==="place"||F.kind==="outside"||te>2||_a()),Be.hasAttribute("data-corner")!==pa&&Be.toggleAttribute("data-corner",pa),pa)return;let Kt=1920,oa=1080;jt.set(2*ie/Kt,0,0,re-ie,0,-2*ce/oa,0,fe+ce,0,0,0,H,0,0,0,1),Ct.multiply(jt),jt.set(N/2,0,0,N/2,0,-D/2,0,D/2,0,0,0,0,0,0,0,1);let Tt=jt.multiply(Ct).elements;Tt[8]=Tt[9]=Tt[11]=Tt[14]=Tt[2]=Tt[6]=0,Tt[10]=1;let ra=`matrix3d(${Tt.map(St=>+St.toPrecision(9)).join(",")})`;(ra!==Ga||!Be.style.transform)&&(Ga=ra,Object.assign(Be.style,{position:"absolute",left:"0",top:"0",width:Kt+"px",height:oa+"px",transformOrigin:"0 0",transform:ra}))}let Rt=[[1,1,1],[.72,1,1],[.5,1,1],[.5,.82,1],[.42,.67,1],[.36,.5,1],[.33,.5,.75],[.3,.5,.5]],yt=0,Aa=0,va=0,La=0,v=!1,P=0,V=0,O="",W=0,I=0,Z=-1,be=0,ee=!0,j=[],J=t.getExtension("EXT_disjoint_timer_query_webgl2"),ae=J&&t.createQuery(),Ye=!1,ze=()=>({lamps:.8,hush:.45});function He(T){if(!T||va<24||We<1||(j.push(T),j.length<14))return;let U=[...j].sort((ce,re)=>ce-re)[j.length>>1],N=I>0&&I<U*550;if(j.length<60&&(U<.036||N))return;j.length=0,W=U<.0185||N&&I<U*330?Math.max(1,W+1):U>.025&&!N?Math.min(-1,W-1):0;let D=Rt.length-1,ie=U>.036&&!N?Math.min(D,yt+(U>.09?4:U>.055?3:2)):W<=-2?Math.min(D,yt+1):W>=6?Math.max(0,yt-1):yt;ie!==yt&&(Rt[ie][2]!==Rt[yt][2]&&(P=0),yt=ie,W=0)}let te=0,X=1,ye=!1,De=0,je=0,Te=null;function Xe(T){if(k=0,!m||f||document.hidden||!r.clientWidth||!r.clientHeight)return;let U=v;v=!1;let N=Aa?Math.min(.2,Math.max(0,(T-Aa)/1e3)):0,D=Math.min(.05,N);Aa=T;let ie=(Ne,ia)=>Number(kt.has(Ne))-Number(kt.has(ia));{let Ne=ie("arrowright","arrowleft"),ia=ie("arrowup","arrowdown");(Ne||ia)&&Lt(Ne*D*1.5,ia*D*1.2)}if(bt&&!document.pointerLockElement&&Ut.lengthSq()>0&&Lt(Ut.x*D*1.9,-Ut.y*D*1.3),Nt(D),F.kind==="walk"&&ha(D),F.kind==="tour"&&We>=1){let Ne=Ie;Ie+=Math.min(.1,N),Ne<_t&&Ie>=_t||Ie>eo?(Ie>eo&&(Ie=0),Wt=1,ee=!0):(Ie<_t&&Ie>_t-.45||Ie>eo-.45)&&(r.style.opacity=String(Math.max(0,((Ie<_t?_t:eo)-Ie)/.45)))}Pt();let ce=B.openDoors(ve,D);if(Wt>0&&(Wt=Math.max(0,Wt-N/.45),r.style.opacity=String(1-Wt)),X!==B.wings){let Ne=D/9;B.foldWings(Math.abs(X-B.wings)<Ne?X:B.wings+Math.sign(X-B.wings)*Ne)}if(We<1){We=Math.min(1,We+N/1.5);let Ne=We*We*We*(We*(We*6-15)+10);s.position.copy(ut).lerp(ve,Ne),s.quaternion.copy(Ot).slerp(Ae,Ne),ua=ea+(F.fov-ea)*Ne}else s.position.copy(ve),s.quaternion.copy(Ae),ua=F.fov;if(Be!==Te||P!==r.clientWidth||V!==r.clientHeight){Te=Be;let Ne=Be?.closest?.(".watch");De=Ne?.querySelector(".watchStrip")?.offsetHeight??0,je=Ne?.querySelector(".asi-dock")?.offsetHeight??0}(P!==r.clientWidth||V!==r.clientHeight)&&(P=r.clientWidth,V=r.clientHeight,a.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(84e5/(P*V)))*Rt[yt][2]),a.setSize(P,V,!1),ee=!0);let re=Math.max(V*.5,V-De-je);s.aspect=P/re,s.fov=Math.min(108,at.radToDeg(2*Math.atan(Math.tan(at.degToRad(ua/2))*Math.max(1,1.45/s.aspect)))),s.setViewOffset(P,re,0,-De,P,V);let fe=We>=1&&(F.kind==="back"||F.kind==="sit"&&F.seat<na)&&Fe.apply(s,!!Be&&w,N,u,Be&&F.kind==="back"?re:0);s.updateMatrixWorld();let H=-12,_e=F.kind==="outside"||F.kind==="tour"&&Ie>=_t,Kt=_e?0:at.smoothstep(ve.z,8.9,14.3),oa=_e?H-28:H+(-76-2*H)*Kt,Tt=Math.abs(oa-E.state.pitch)>.01;E.state.pitch=oa;let ra=ze();if(E.state.speed=u?0:7.8,E.advance(N),!E.ready)return;let St=Be&&w?ra.hush:0;be+=(St-be)*(va?1-Math.exp(-D*1.6):1);let ga=E.light.sunTone.value,wa=E.light.earthTone.value,ro=1-at.smoothstep(ga.g,.05,1.4),jo=ra.lamps*(.55+.45*ro);Z=Z<0?jo:Z+(jo-Z)*(1-Math.exp(-D*1.4)),K.globes.value=Z;let xr=B.uniforms.lampGain.value;$t.lamps.forEach((Ne,ia)=>{let io=[0,.8,0,1,1,.5,.5,0][ia];xr[ia]=Ne*(1+io*(ra.lamps*.72/Math.max(.02,Z)-1))}),ga.multiplyScalar(1-.8*be),wa.multiplyScalar(1-.6*be),E.dimmer.value=1-.58*be,Q.uniforms.dimmer.value=E.dimmer.value,K.filmGain.value=1.5+1.2*be+3*ro,K.filmOn.value=q.film==="none"&&!Be?0:1;let gr=E.state.pitch*Math.PI/180;K.tiltSin.value=Math.sin(gr),K.tiltCos.value=Math.cos(gr);let Ji=q.update(N),wr=E.state.speed>0,za=fe||wr||We<1||kt.size>0||Dt()||gt.lengthSq()>0||bt&&Ut.lengthSq()>0||F.kind==="tour"||Tt||ce||X!==B.wings||Wt>0||F.kind==="walk"&&Math.abs(Mt-qe.y)>.001||Math.abs(St-be)>.004||Math.abs(jo-Z)>.004;B.shown.fine!==yt<2&&(B.shown.fine=yt<2,B.refresh());let Qo=r.height*Math.sqrt(Rt[yt][1]);if(B.uniforms.pixelSize.value=2*Math.tan(s.fov*Math.PI/360)/r.height,te=Ta(s.position),B.pick(s,Qo,te),B.uniforms.expose.value=te===7?.66+1.05*ro:1,xr[7]=.2+.75*ro,B.uniforms.night.value=Math.sqrt(ro)*(te===7||te===1?1:.6),J&&Ye&&t.getQueryParameter(ae,t.QUERY_RESULT_AVAILABLE)){if(!t.getParameter(J.GPU_DISJOINT_EXT)){let Ne=t.getQueryParameter(ae,t.QUERY_RESULT)/1e6;I=I?I*.95+Ne*.05:Ne}Ye=!1}let br=J&&!Ye;br&&t.beginQuery(J.TIME_ELAPSED_EXT,ae);let yr=F.yaw.toFixed(5)+F.tilt.toFixed(5)+F.kind;(yr!==O||We<1)&&(La=0),O=yr,E.space.sky.share=E.space.steady.share=Rt[yt][0],B.solid.visible=B.glass.visible=!1,B.proxy.visible=!0,me&&(me.root.visible=!1),Q.scale=Rt[yt][1],B.uniforms.finer.value.set(Q.scale,Math.log2(Q.scale));let Tr=a.getDrawingBufferSize;Q.scale<1&&(a.getDrawingBufferSize=Ne=>Tr.call(a,Ne).multiplyScalar(Q.scale).ceil());let Yo=!za&&U,$i=E.draw([B.solid,B.glass],za||Yo,N,Yo?1/(La+1):0,!za&&!Yo);a.getDrawingBufferSize=Tr,B.solid.visible=B.glass.visible=!0,B.proxy.visible=!1,E.space.visible=!1;{let Ne=B.shadows(a,E.light.sunWay.value,te),ia=B.look(a,te,s.position,!va);B.pick(s,Qo,te);let io=!!me?.on&&B.sees(te);me&&io&&(me.root.visible=!0,me.update(U&&!za?0:Math.min(.1,N),s,Qo,F.kind==="sit"&&We>=1?F.seat:-1)),ye=io&&me.busy,Q.crowd.value=io?1:0,a.setRenderTarget(null),Q.draw(a,l,s,$i??Ee,Ji||wr||Ne||ia||za||!1||ye,ee,ce||X!==B.wings),Ue.draw(a,s,te===0),me&&(me.root.visible=!1)}E.space.visible=!0,B.solid.visible=B.glass.visible=!1,B.proxy.visible=!0,E.after(za,!1),br&&(t.endQuery(J.TIME_ELAPSED_EXT),Ye=!0),ee=!1,Ho(),++va===1&&e.onFirst?.(),va===2&&E.prepareLater(),He(N),za||q.moving||ye?(La=0,R()):(La=U?La+1:1,La<Q.span+2&&(v=!0,R()))}let Yt={day:[262,9.6],dawn:[96,5.2],evening:[262,17.6],noon:[53,11.5],dusk:[312,19.2],edge:[8,22.5],night:[83,.2],storm:[257,16.6]},oo=()=>{ee=!0,Z=-1,B.again(),E.state.begun=!1,R()};function Ka(T){let U=Yt[T];U&&(E.jump(U[0],U[1]),oo())}let xa;function mo(T){if(T!==Be){if(xa?.(),xa=void 0,Be=T,Ga=Qt="",pa=!1,T){let N=["position","left","top","width","height","transform-origin","transform"].map(D=>[D,T.style.getPropertyValue(D),T.style.getPropertyPriority(D)]);xa=()=>{for(let[D,ie,ce]of N)T.style.setProperty(D,ie,ce);T.removeAttribute("data-corner")},ct(F.kind==="sit"&&F.seat<na&&![17,18].includes(F.seat)?"sit":"back",F.seat,!0)}else Fe.playback();q.show(T?"player":"none"),ee=!0,R()}}let Sa=()=>2.25/Math.max(420,r.clientHeight),Fa=0,Na=!1,Wa=()=>{clearTimeout(Fa),Fa=0};r.onpointerdown=T=>{It!==-1||!T.isPrimary||T.button!==0||(Wa(),r.focus({preventScroll:!0}),document.pointerLockElement?Ht():(It=T.pointerId,r.setPointerCapture(It)),ao=T.clientX,qa=T.clientY,aa=0)},r.onpointermove=T=>{if(bt&&It===-1){if(document.pointerLockElement){let D=ie=>Ra(ie,-160,160);Lt(D(T.movementX)*Sa(),-D(T.movementY)*Sa())}else{let D=ce=>Ra(ce,-90,90);Oa!==null&&Lt(D(T.clientX-Oa)*Sa(),-D(T.clientY-Da)*Sa()),Oa=T.clientX,Da=T.clientY;let ie=ce=>Math.sign(ce)*Math.max(0,Math.abs(ce)-.72)/.28;Ut.set(ie((T.clientX-r.getBoundingClientRect().left)/r.clientWidth*2-1),ie((T.clientY-r.getBoundingClientRect().top)/r.clientHeight*2-1)),R()}return}if(It!==T.pointerId)return;let U=T.clientX-ao,N=T.clientY-qa;if(aa+=Math.abs(U)+Math.abs(N),!(aa<3)){if(F.kind==="tour"){Io();return}ao=T.clientX,qa=T.clientY,Lt(U*.0025,-N*.0025)}},r.onpointerleave=()=>Ut.set(0,0),document.addEventListener("pointerlockchange",()=>{!document.pointerLockElement&&bt&&Va&&Ht(),Va=document.pointerLockElement===r},{signal:n});function Ia(){bt=!0,Oa=null,Ut.set(0,0),r.dataset.free="";try{r.requestPointerLock()?.catch?.(()=>{})}catch{}}r.onlostpointercapture=T=>{if(It=-1,!(aa>5)){if(bt){Ht();return}T.pointerType==="touch"||F.kind==="outside"?he(T):Fa=window.setTimeout(()=>he(T),320)}};function he(T){ne.set((T.clientX-r.getBoundingClientRect().left)/r.clientWidth*2-1,1-(T.clientY-r.getBoundingClientRect().top)/r.clientHeight*2,.5).unproject(s).sub(s.position).normalize();let U=ne.clone(),N=90,D=-1,ie=new Fr,ce=new G,re={chair:new ja(new G(-.56,0,-.6),new G(.56,.8,.6)),hanging:new ja(new G(-.72,-.58,-.52),new G(.72,.15,.52)),daybed:new ja(new G(-.7,0,-.9),new G(.7,.8,.9)),sack:new ja(new G(-.36,-.19,-.46),new G(.36,.34,.46))},fe=new ja(new G(-.31,-.12,-.36),new G(.31,.66,.36));d.forEach((H,_e)=>{let Kt=H.turn.clone().invert();if(ie.origin.copy(s.position).sub(H.at).applyQuaternion(Kt),ie.direction.copy(U).applyQuaternion(Kt),F.kind==="sit"&&_e===F.seat||H.at.distanceTo(s.position)>12||Ta(H.eye.clone().add(H.at))!==te&&!(te<3&&H.at.y>-1&&H.at.distanceTo(s.position)<7))return;let oa=!!me?.on&&me.taken(_e);if(ie.intersectBox(oa?fe:re[H.kind],ce)){let Tt=ce.distanceTo(ie.origin);Tt<N&&(N=Tt,D=_e)}}),D>=0&&me?.on&&me.taken(D)?(me.poke(D),R()):D>=0?ct("sit",D):T.pointerType!=="touch"&&F.kind!=="outside"&&F.kind!=="tour"&&Ia()}function Ge(T){T>0&&(F.kind==="outside"?F.far=Ra(F.far*T,16,150):Be&&(F.kind==="back"||F.kind==="sit"&&F.seat<na)&&Fe.zoom(T)||(F.fov=Ra(F.fov*T,14,108)),R())}r.addEventListener("wheel",T=>{T.ctrlKey||T.metaKey||(T.preventDefault(),Ge(Dr(T.deltaY)))},{passive:!1,signal:n}),r.addEventListener("click",T=>{T.detail===1&&(Na=aa>5)},{signal:n}),r.ondblclick=T=>{if(Wa(),!(Na||aa>5||T.button!==0||T.altKey||T.ctrlKey||T.metaKey||T.shiftKey||r.closest?.(".asi-stage")?.querySelector(".asi-panel:not([hidden])"))){if(F.kind==="outside"&&!Be){ct(F.kind);return}xe(),e.onReturnToFlow?.()}};let oe=(T,U)=>{U?(kt.add(T),R()):kt.delete(T)};function xe(){Wa(),kt.clear(),Ut.set(0,0),Ht(),It=-1,Aa=0}r.addEventListener("keydown",T=>{if(T.ctrlKey||T.altKey||T.metaKey||!m||T.target!==r)return;let U=T.key.toLowerCase();if(U==="escape")Ht();else if(U==="g")T.repeat||e.onToggle?.();else if(U==="h")ta();else if(["w","a","s","d","shift"].includes(U))U.length===1&&F.kind!=="walk"&&ct("walk"),oe(U,!0);else if(!Gr(T,(N,D)=>Lt(-N,D),Ge,ta))return;T.preventDefault(),T.stopPropagation()},{signal:n}),r.addEventListener("keyup",T=>oe(T.key.toLowerCase(),!1),{signal:n}),r.addEventListener("blur",xe,{signal:n}),window.addEventListener("blur",xe,{signal:n}),document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(k),k=0,xe()):R()},{signal:n});let Ue=Oi(r,Q,n),pt=new ResizeObserver(R);return pt.observe(r),A=()=>{clearTimeout(le),pt.disconnect(),Ue.dispose(),r.onpointermove=r.onpointerdown=r.onlostpointercapture=r.onpointerleave=r.ondblclick=null,xe(),xa?.(),Be=null,ae&&t.deleteQuery(ae),me?.dispose(),q.dispose()},E.state.season="june",E.state.km=400,E.state.clouds=50,E.place(),Ka("day"),E.setFlare("photo",.8),B.shown.screen=!1,B.refresh(),Q.uniforms.screenAt.value.z=1e6,ct("back",void 0,!0),await Q.prepare(a,l,s),x(),{film:q,view:F,go:ct,center:ta,playback(){Fe.playback(),R()},turnBy:Lt,press:oe,zoom:Ge,goTo:Ka,invite:Re,redraw:R,player:mo,start(){Aa=0,R()},stop:xe,calm(T){me&&(me.settings.lively=!T),R()},get frames(){return va}}}}export{Nl as createStation,es as setSource};
