import{$ as Ri,Aa as Di,B as Fi,Ba,C as zi,Ca as Ui,D as Ho,E as ft,Ea as Vr,F as st,Fa as Qa,G as pe,Ga as Ni,H as ha,Ha as po,I as K,J as Qo,K as Ha,L as Me,M as Ee,Ma as ar,Na as Ma,O as Yo,P as ne,R as Xo,S as jt,T as we,U as uo,V as Pi,W as nt,Z as Ht,_ as Ci,a as yi,aa as me,b as Wo,ba as ut,c as et,ca as sa,d as tt,da as Zo,e as to,f as Ra,fa as Bi,g as Io,ga as Jo,h as qr,ha as $o,i as Ti,ia as ho,j as at,k as We,ka as kt,l as oe,la as Ye,m as Ve,ma as mt,n as mo,na as vt,o as Mi,oa as er,p as ki,pa as Ei,q as Eo,qa as ya,r as ot,ra as qi,s as _i,sa as Gi,t as St,ta as Vi,u as Ai,ua as Gr,v as Gt,va as Oi,w as jo,wa as mn,xa as tr,y as Li,ya as Ta,z as Si,za as be}from"./station-core.js?v=cdd877c2d126e90d";var Ki=r=>Math.exp(Math.sign(r)*.08);function Wi(r,e,t,a){if(r.ctrlKey||r.metaKey||r.altKey)return!1;switch(r.key){case"Home":a();break;case"ArrowLeft":e(.08,0);break;case"ArrowRight":e(-.08,0);break;case"ArrowUp":e(0,.06);break;case"ArrowDown":e(0,-.06);break;case"+":case"=":t(.93);break;case"-":t(1.07);break;default:return!1}return!0}var dn=["none","orbit","neon","aurora","fireworks","video","player"],un=`precision highp float;precision highp int;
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
}`;function Ii(r,e){let t=e?960:1920,a=Math.round(t*9/16),o=new Ee(t,a,{type:ot,depthBuffer:!1,generateMipmaps:!0,minFilter:Ve,magFilter:oe});o.texture.anisotropy=8;let l=new mt({glslVersion:ft,depthTest:!1,depthWrite:!1,fragmentShader:un,vertexShader:"precision highp float;in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}",uniforms:{time:{value:0},which:{value:0},shown:{value:1},video:{value:null},fit:{value:new pe(1,1)},zones:{value:Array.from({length:8},()=>new K)}}}),i=new me(new kt(2,2),l),c=new vt;i.frustumCulled=!1;let n=new Float32Array(24),g=!1,d=0,m="none",x=null,s=!0,u=0;return{texture:o.texture,width:t,get film(){return m},get moving(){return m==="video"?!!x&&!x.paused:m==="player"?g||d>0:m!=="none"},show(f){m=f,g=!1,l.uniforms.which.value=dn.indexOf(f),s=!0},video(f){x=f,l.uniforms.video.value?.dispose();let h=new Bi(f);h.colorSpace=Li,h.minFilter=h.magFilter=oe,h.generateMipmaps=!1,l.uniforms.video.value=h,this.show("video")},glow(f){for(let h=0;h<24;h++)n[h]=f[6+h];(m!=="player"||g)&&this.show("player"),d=1.2},mirror(f){this.video(f),m="player",g=!0},bright(f){l.uniforms.shown.value!==f&&(l.uniforms.shown.value=f,s=!0)},update(f){if(!s&&!this.moving)return!1;if(u+=f,l.uniforms.time.value=u,d>0){let h=l.uniforms.zones.value,T=1-Math.exp(-Math.max(f,.001)*9);d-=f,h.forEach((k,_)=>{k.x+=(n[_*3]-k.x)*T,k.y+=(n[_*3+1]-k.y)*T,k.z+=(n[_*3+2]-k.z)*T})}if(x){let h=(x.videoWidth||16)/(x.videoHeight||9)/(t/a);l.uniforms.fit.value.set(Math.min(1,h),Math.min(1,1/h))}return r.setRenderTarget(o),r.render(i,c),s=!1,!0},warm(){let f=r.getRenderTarget();r.setRenderTarget(o);let h=r.compileAsync(i,c);return r.setRenderTarget(f),h},seek(f){u=f,s=!0},dispose(){o.dispose(),l.uniforms.video.value?.dispose(),l.dispose(),i.geometry.dispose()}}}function hn(){let r=new Uint8Array(1048576),e=250063;for(let a=0;a<r.length;a++)e^=e<<13,e^=e>>>17,e^=e<<5,r[a]=e&255;let t=new ut(r,512,512,St);return t.magFilter=oe,t.minFilter=Ve,t.generateMipmaps=!0,t.wrapS=t.wrapT=at,t.needsUpdate=!0,t}var Or=`
uniform sampler2D lattice;
vec4 rnd(vec2 p){
vec2 i=floor(p),f=fract(p);
return texture2D(lattice,(i+f*f*(3.-2.*f)+.5)/512.);
}
float nv(vec2 p){return rnd(p).r;}
float grain(vec2 p){return texture2D(lattice,p/512.).g-.5;}
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
`,pn=`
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
`,Dr=Or+`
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
`,vn=Dr+`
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
`,gn=Dr+`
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
`;function ji(){let r=hn(),e={lattice:{value:r},dimmer:{value:1}};function t(i){let c=new Ye({uniforms:e,vertexShader:pn,fragmentShader:i,side:et});return Object.assign(c.defaultAttributeValues,{offset:[0,0,0]}),c}let a=t(vn),o=t(gn);o.transparent=!0,o.depthWrite=!1,o.forceSinglePass=!0;let l=t(Dr+`
void main(){
vec2 uv=local.xy/vec2(4.54,2.55375);
float d=min(2.27-abs(local.x),1.276875-abs(local.y));
float a=1.-smoothstep(.007,.013,d);
vec3 c=vec3(.131,.13,.142)*(.78+.36*exp(-dot(uv,uv)*3.));
c+=.006*grain(local.xy*690.);
gl_FragColor=vec4(mix(c,vec3(.055,.05,.058)+vec3(.43,.39,.33)*exp(-600.*abs(d-.006)),a),1.);
}`);return{solid:a,glass:o,film:l,noise:r}}function Hi(){let r=new Uint8Array(35840);for(let t=0;t<56;t++){let a=100*(t/55)**2,o=6371+a,l=-Math.sqrt(1-(6371/o)**2);for(let i=0;i<160;i++){let c=l+(1-l)*(i/159)**2,n=Math.sqrt((o*c)**2+6471**2-o*o)-o*c,g=0,d=0,m=0;for(let s=0;s<40;s++){let u=(s+.5)/40,f=n*u*u,h=2*n*u/40,T=Math.max(0,Math.sqrt(o*o+f*f+2*o*c*f)-6371);g+=Math.exp(-T/8)*h,d+=Math.exp(-T/1.2)*h,m+=Math.max(0,1-Math.abs(T-25)/15)*h}let x=4*(160*t+i);for(let s=0;s<3;s++){let u=[.0058,.01355,.0331][s]*g+.0044*d+[65e-5,.00188,85e-6][s]*m;r[x+s]=Math.round(255*Math.exp(-u))}r[x+3]=255}}let e=new ut(r,160,56);return e.minFilter=e.magFilter=oe,e.needsUpdate=!0,e}var Qi=`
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
`;var Yi={med:[13,41,8.5,10,"med-night.avif","med-day.avif","med-height.avif"]};function Ur(r,e,t,a){let o=new ut(r,e,t,a);return o.magFilter=oe,o.minFilter=Ve,o.generateMipmaps=!0,o.anisotropy=4,o.needsUpdate=!0,o}function Xi(r){let e=()=>Ur(new Uint8Array(1),1,1,Gt),t={lights:{value:e()},relief:{value:e()},projection:{value:new Me(0,0,1,1)},mapped:{value:0}},a="",o="",l=!1,i,c={key:"",decodeMs:0,textureBytes:0,failures:0};async function n(d){let m=performance.now(),[x,s,u,f,...h]=Yi[d],T=await Promise.all(h.map(R=>Ta(R,!1)));if(await(i??=r()),d!==o)return;let k=document.createElement("canvas"),_=k.getContext("2d",{willReadFrequently:!0});function b(R){return k.width=R.width,k.height=R.height,_.drawImage(R,0,0),_.getImageData(0,0,R.width,R.height).data}let[v,A,L]=T;if(A.width!==L.width||A.height!==L.height)throw Error("Mismatched surface grids");let z=b(A),y=b(L);for(let R=0;R<z.length;R+=4)z[R+3]=y[R];let S=b(v),P=new Uint8Array(v.width*v.height);for(let R=0;R<P.length;R++)P[R]=S[R*4];k.width=k.height=1,t.lights.value.dispose(),t.relief.value.dispose(),t.lights.value=Ur(P,v.width,v.height,Gt),t.relief.value=Ur(new Uint8Array(z.buffer),A.width,A.height,St),t.projection.value.set(x,s,u,f),a=d,c.key=d,c.decodeMs=performance.now()-m,c.textureBytes=z.byteLength+P.byteLength}async function g(d,m){if(o=d,!l){if(a===d){t.mapped.value=1;return}l=!0;try{for(;o!==a;){let x=o;try{await n(x)}catch(s){throw c.failures++,s}}}finally{l=!1,t.mapped.value=+(a===o),m()}}}return{uniforms:t,select:g,lastLoad:c,ready:()=>!l}}var Nr="=KS6TK,FH+2C9+8Z,-H:8715]=Wi3hB.@=>AX.92K,;_,X,5h-?H5,9X,0T,?<-D[,F=-ADK-J3662],j,;`,1/56/EK,D17361d,?>W,@O-^-+:;<,X-GN-/FP,b.0b,BP,0DT,HL,V,+@DN,.JR,`,:V.H:P.4L-X,R,.363/.>:=8,4;B333.56+>::57+9;87J8;0R-P,N-GZ,1<0F?R,5P,U,/Q,2=Z,],?,+;Z,<@-?Q,+=DQ,Dj,^,03AE+1[,GO,0E518M,+:L,^,^,DL,R,/>612.L,A11908S,JY,D18E3-+5N,AF-H9L,,N-K,X/6R.N,d-.T.V,Z,d,`-003T,/N.4DDL,0L-P,`-/L,9FAN,7+[,A2AG+K.R,S-8e-V,O-2[,`,U-3.-5;H;/+5FS,-3=:+<335>1033+G^,e-1O,;I-K,0=A[,1--R,93AM,[,?[-a,W,.a-IA;K,,e-GA=K,a,K,A6O,1GY,W,Q,P--K,;0-9BE31,73-3673[,4B1;G4029/;;9C4+34+.575?24EE;-9-<5/1433-M,765352AEO,<Y,X,2P,1310.=C;K,05</=A:+=9+:711>5AG3EE;0A;=9-+9;2+7E?58_,150159+,Ib,A537271A<=19>Y-@?1?87,Y,E8D=-1:5+-?;5EBDF/82861@6-R,N,^,/6_,R,G2/89-Y,@M,J[,6;F],@I/A9O,a-9K-4[-5c,?7:E7C107S-?93,,29:1V,9]O6bM,?</FV,4T,7.7;A=WS5ZS,K-L,IJ]-^,-8J/L.i,N,M,@O,Y,Yj2a,5+AO,I5+HFBU,Jf,;041N,IT,D7@I-M,6A/94=7Y,EA4@34+@@@Q,WU/RM.E5/4:.3.],7;26:81D0O,462h,7@4/M,019E38.87ci.WL0`,3O.7I7S,,;85i^.SK0R,-@?[/2`,,;f],eX/-:^,6B1f-.EEK-,_,57[j4\\=94C-IHj,36=?_U2g;0.3Ac.[.1K,;A3^,JFD4@T,=K`2SBA,/4;1,:@H^,B3Y-67ASa2O=N,E4AG=,E5C=3;./4Dd,5P,EOd2aAC-14,F=H2247-@:3+S,278,0Q,?[e2MD=@,P,;L,L,1672917N,E4E=Y\\2iEI,A>+J<D>=<U,>;/3=ib4V8:6B54EFC,K,C6CL,A8?i\\4Z4.0490K,BM,L.a,/7Y-V,K-`,1:7M`3\\;:2R,-G_,W,79>E[N3b0_,:?F.<h,M,@,,2P,9@6D=8@,=?A7ch2P1A>+8L,6R,E-?I]`2R<Z.>H3T,,05/=[,5_,>M,1A4M,?/14-511:=K[2b=O,@;BB66-T,IJ/27?5O,[W2^;C-12917@T,60564R-:<1/I?5E.E<=3F;.7C-9UT2R<.:Z,19-+?A9?2;gQ2T;=:N,F0=F749I,93EM_1T.A^,G06@-4T,;8S,T,5AI3-16-77-;SX,S`.W,6f,8B<79>11303M,QV,Qh/G,=@S-.>4].:P/HB-;;Z.0.1?/I?R,3J;-1@/7Ug.aL008j,8d--B3G=9gi-aL0K-,;6h,3N.>63N-/I]O.gL0g-:^0>8.=,+2P,.R,+2-A1h,,@3[-9W-+5==[O.WU/,22/H:X,2H/493?O,59gc.gV/+8X,+85N,-HCQ,77WX/Q]/\\,+1=A1W,-Q,<5Wd0Wj/L,+P-=S-/S.25cM2e_/P,>\\-;C-975Ke3K_/P,0>=a,/50EaZ,MR-?/.0;2c-,/8M,74<`-0@9b,1,=73CeY,iX-34Q,45F=.-28+@AB/DCB/C5CiO-QR-L,>3<B,V,DN,52;+3O,1/7U,,i,?=OQ,a^.:2,:3.Z,J3767-=E=IOD]Z.@>76>0,B6,8EB->K,A-?97</=A5C.7U@SZ.5>6:R,147-57U1]Z-?0DBB9>-],EAN\\2Z^/=:X,4+4\\-0T,17123;3X,3A5I`g2\\]/Q,2K,:P,2_--K,22.A2,4Z--T-=@;R,.8=535VO/NK0R.M,_.0E416G`^.NK/C1;:6.30F162D1=/25<,59A15.9Vi.hK/00G+d,<L,5],G=.=X^/RX/50Z-<h-283c-;55C6795j`/XV/O,8D:h,535W,PO1dZ/.89+399-3220;0IAK,+;.`,>]-556,4L,.-0P/+T3IQ/;G6U-=A`_/P]/>6=664`-=67_,1F7A/M-030;jR/hQ/^,<>;],W,S,7:D=2N,89bP6OZ/M,,a,>>4`-2`,/+M,Q,``.\\Q.E,.490-5=-544.7,d,>-4L,/34@22/2317K,;,7;PU-NW.C,/4A+K,J<2\\,M,T-AA\\^/`a-P,35A7Q-K,21<02/4>2A@>8?\\c.hQ.K--R,L,@,24P,1Y,=@/A1>=O,h_/TM.+L,2>4+2=5=:00>J/-57+-345C/23=7-;C.5j\\/\\d-D+,37?I49^f.QM.X-3h-U,C/]-8M-F34Q,Pe.gf-9-6:?-=9:+EA12A,.23.b,BP,,45-GM,S,C9584JAha5Sj.M-/c,>a,.24L,+>625X,;Z-/-;7RW5cc.E.3DN,4h,;>99hQ5iX.C>h,,L,8>3GCU,5=Ze/iO,e,>3:R,/B:N,5N,E35A19RO/gO,K,.+2@<X--.C13c,d\\4_^.I+,0;460L,-;4L-</0>60-=7H52.7040BG79E1G@4?5-83/1A4=//7?.9d[4c_.=+52h,:F1Q,7.3?hP3KZ.8<8/,3B6,777-;A3=:S,NV3a[.C,18K,6EF>3229+;4.0;+.JP-Q,51.7T,7G323B.97;bU3K].E2,:@95BD+0A<7AhX3a].AR,.J<?15H359<9@:+=C;?VX3U_.G+GL,JECF-8L,>6/3AFc,K,XZ3[_.3002/,=3C2+6B,C.-:R,72:8-T,M,;;52;NL3gT./D6:.I4.<?5=E4GTT3SW.A,52B>A-/AI3@d,L,.83?-D5:K,-5EZR3WU.3:@.K,620A6.05,.2f,S,051/B3K,^j.ig-31O,2Q-,J8/6@,813/4111:4@/`,IEC0<;j[/K]-00W,5\\-D`,,I=g,1A5S,eZ4\\39/=2.HB:7<02N,0<@Z,@^,,^-S,17e-.;M,1L,Y,1EIA1.W,?]i2f;\\,HP-Bh,b,P,6:/3U,U-U,??].AU-MM4\\\\-]-BE13055I+K,9;.3b-2;6<2D/J6.2751:1262;.F://26@`,/,79/@-BA>Y,=</5670,+5HU,2E/=GML1OM0_-:+2X,.00C88.^1:`/A]-=G5R,-Y,9i/;S,WN1UK0A2D6-0W,3;7a-83.<40>T,,],632J2b.,Z,7L/1N,?T-1g.Q,U,cX1[i/HDM,9c,1_,>M,,78P,:L24b-8N,/[,?CEO,-2399M,9U,0.39/W,2e,Oc3ab/[,87AK,5U-:M-+W.@`-JX-;25?7.1R,,8,1:g,FT,4H7X.4P,3P,>j,5T-K,A-+EG+49U,5W,/7Wg3e^/U-@5>^27W,-Y,E?]P4ca/U.-54Y/08:L.2h,-f.C=C?.c.]e5fP-51U,>/45/=L,6,EJ0L,Q,4/85-.Y,?<?d,W-@Y,GM,2:b,>4.L,B7H42@72<Hb,N-T,D49<,+9:.M,U,1A05d-_,17[,A9c,31@Y,329345>+<G90+AB329;D0.T,a,99>269/7HO,?-.0g/Se5\\]-_,A2@7=?,<8A5>@-870.0j,R-P,>3.82M,8-4P,+1/2/64:758f,@0T,4+32FT,16F2T,N,P,.X,-69@+>9V,.217560+780+5K,16/73<+73,1=0/3659-.197/4-7=73..5M,E_,7,3[-Q,01G/9?/4+7=97W,G;A],C9=+8++2=6c-Kg2_=7,3@6@;21<3f,DD+L,BM-20>N,98/J>B2I<6`,M,0Q,9EN,E4+0D>=:4.74-H^,6-,9?[,U,95=C=E<,BC59C?,5E=0/5=,,[,S.Q]2SP,[,@E70^,CL,Df,L,:+<6@=N,.45FG8,9G5?25F91+9K,8+2:.;B,4C00H63/9R,34EN,I2,7H.88AP,EF<J98.+C?I@9+D4+6?4/>e-//?:9/,K.;c,]2iU3X,U,23L,4@1P,=L,+;5//D5-->92E+[,[,3?W,7/;],Cc.b,a,034G,c-P,g,8O,BE+_-j,,P,W.N,C@+DV,+48=L,c,R,3H725BQ,-/H[,6:236i,:D.98@2N,?h.=Z,W,.?@3P,c,L.K,@6J==HD.16P-2>3;6U,0;<+8X,@F5P-.R-M-3;64N,029><01;O,@AG/P,;=1FK,4E116-53:,,;\\,M,^-E\\,1JA-35-P,+256,<A5E>@2J44<,8C352=\\,K,;1K,0IAK,6992337f,6T,-<;0Gf,3;Q,U-K,G.S/cd2K-FL,V,4J+:7d/-D:6H/BQ,^,K,-EK,E0?7Q,+,1?1=8.8H1T,T,P,@>-g,L-3<4FGH5--@Z,20>F1053K,X,O,5C+ED1D<7\\,4f-5FX,04/6?;]-4M,H,230W,?;9M,+M,7K,99362],O,O-?2=E9/K,:a,,E691c,0W-a,16Q-ca1j6=8W,.AJ[.4EK,A:A-O,:G,;B+:90O--A4,R,9B`-K,N,2V-1X/Q,b-+R,;^,1/?@3f,137127?3+1A79[,697W.KL1Y5O-+W,^,/>e-d,_,j,A:,?7+GN,O,:AP,U,:,6F6],=A818@:+B=>U,45\\,?<6J?9G+S,X,6L,-b-2^,D;:6H9,BZ,_,^-g,DO,L,GX,e,,?L,S-T,a,J?N,M.d,I0K,R,Y,L,;`,a,BS,+=E-K,>Y1_T2W8,0GA/:E@,@42K,73644C1;8U,82<b,0.4C@+2N,2>168=FX,.=6+:=2.2K,R,<<Y-N-H4@/<9/8848H-L-T,F47+<HH5+2@90-6:4-@6.14<H\\-N,4],6.+7R,80=<.>?.:82H+F:4W,Z,6,56243>.4i,23+Q,<AD119:73I>?,G/A532+/;?G;1;<a-@65;O,.;9+/CK.Eg,Q-/?G1O,C-2E/596977=-e,c-_-[R/[c/d7f,N->90Z,4.2F/86J+1<`,8142.F/96d,@R.5V,2631/H;e,7W,G],1L,3e,AV,5[,,?5,1[,+I?_,7e-;U,,;9].,K.3O1S,i,.G8,4Q-_Y._]/S-2:4.8D,>8,4568<U-`,U-BH2d,3?22,X0;@/;--7K,-Z,90/13h-.@1495=U,/C7=A@3_,32/+9O.7W-[h3eW.9:.BE^,2L-S,T.M,P-A>-:T,S,h,.L,R-+>U,h,=,1B4@4M,X,3J\\,8M,7W,.I9E>[,=_,0O-5Q,JM,1-45+A7K,,O,A5C.7IBCM-_j3Sc-e,6U,C:T,9@K,/f,Bf,2L,H6Dd-Q,F,D8<9:+4<a,HJ+B@:+/G:C-?O,C,AY,2;1-CA_,4W,/;=1g,`,W0Ye3c]-;-,V,CF7J,@.>BB.@B.26-L-Fd,?JD82>J<,C=?:/6:-:F34F:8,A1/61L,L,R-+97>/02-?0-<BA:,2J2FR,8.:/>G,=?AT,3J,P-D`,+4HD9`,0,=35A+Q.Q-M-+Y-;38Q,/77,AS,S,5S,I5DD3<90O-IO,S,K,;G],;[,.9:/;A,G?51C;,3@C-3AF0+33;Q,aW3[O-=,3DB86@N,;@2HR,4+/58+0M,B0S,A=E;4E1+9A1M-WQ3QN-K,+4>C,1B@D>N-<--6D:1Y,84-BF95727+?GM,2-/7>A20/:3+-4<1<8-52A?8DES-W,;.=K]2SX,4V,0-T,S--O,e,c-O,;A>L,\\.Gch1KS,3@@B8L,B>L,8`,?,],S,G0-/1e,7G0/5M,ij/_>=,IDU,f,K,T-+B:Hd,HF-658W,4a--1-:?M.A0D7U.MN.fCER,?T.7F,H8@<K,:.7h,.>@F.P-V/f7HBN,.T,@B-P-M,BW,/],HU-;M-?5Q,[--K,DU-.c,GY,/IG-?;C.17I/;6.939I=58+=;C3/+<?C7.6?9E.??.M,G3G2CGC5WO.ad-61-11/04=Ni4^j/^01`.=N,75;c,=c,,W0T,S,<?`W/Vj/V-/:7??g,;O1K,[,+L0`,F8,6i,Xe-^h/Q.,U,R,,@<4H.;.,0T6HP,2b3063+7g,IQ-.e.U,3/01@/9A;12/57S-M,S.;Y-+U.8_,>4:R-.<2K,Xb.`K00B\\,8N/1J;R-4j/IU5.G1D-07Q-=Y,,50.8I0S.NW/VU/,2C+?<Q-^-/d,<@V,BT12V,9?5c.0U,5f-,:3Q-9j,1L,7P,<`,/;6H2\\,1P,;-5;1W,.,571],81/87c-+`,9A/K-0a-9K,6+;^-9c,=W,,V,;^,,P,3453I@5,5;7i-5?6i-TU/TT.C192?D6-.6A.5:Y,JM-HO-4<8L-2X.9b,0R,7\\,0d-915Y,+=336C,N,E+;9/,1515B:+C@K,-C2/2=3h,A49/5[,;.1^,,:7/7=1:7G.G?M.`N0UY,W-.a,8M,HQ,,O-N,3/A88,34539:U-8322<a,.Y,B+2h,:,120b,1N.4S,O,2;d,1B?8M,R,+b,=<;L,.4904N,185A327d,+R,HL,.28H4+5B0O,9.?A=],?g,eT,[K0U,+Y,65AO,/?,6:]-5i/6=0-4V-<@8X.8Z-57/Z01F1Q-5N/+H7Q,1f,3g-,7-@7O,2/1651+Y/]L,ej/O-030>@[,9E426Y-6Y,-5,<0c,8V.2L,:4<N,.8JP,2H@10<414B.^/U,B;W,-95S/321^02>/07S,,./M.;e-1Z,1A5b-64337@4@18,,670h-4\\.W,M--F/.3732+Z,4HE/321K-/Q,0.1i-/92`-6],+S,8/;_,7e,P,Q,8L,[,GAK,S>c\\-7B480R-J10<>,:=5S,4//C<C-;A.U,EE8Ai=_`-1V,BZ,B9/1:;/52;;;K,3/?COJYW-HZ,7D4BR,3:9R.O,69?C54C5K,8EXT.gV/W,238`.@F5M,/4/P-739I+L,7I7Q-0g,Vi2SP.Y.>S,\\,a,>Y,Z,<4h-E01=9-728P,.>571</+5R,+-7E1D-B98.2;R,+,?E,-7P,0<7G7K-hZ/YR,E7Q,+],<9/9BM,,D4g,8AB@>:7@-J+V,863B.DT,R,Q,^,.R,1B8P,C195-g-8E3-3HC1CX,=O,9M,RN.8K,/Y,4FN-6241,6<1088.:/F.:M,75873S,E5U2R1K`.06\\,@,27,<:Y,5a-,=8^,d,X,6G-74V,8D/Y,4I1G2K,@G`,S-P,20AF\\,3C,O,@/6>:;0=5K,+Q,81<4@B4,4F054H0i,0+6F:Z,6R.5/0V,0+2h,3D0<BJ5L,2D:J-g-S-O--W,M,`,BR,9@,51<1L,2:3,7i,A;;2CP,0EAM,5U,..51-?2>7390779>+FG39G5j.64;K,K,87-7=/:3-1D<+7950,>64R,4,9I2++;GW,H8H7E34/??85754359G+:7/7A+,?i./Y.V9OY.;3_,-ED44=+346//<Z,<?N-FP,50N,001P-F@/+4b,8N,,;9L,0M,=Z,.G?F1O,-25=5a,38/d,6G;5=C3T-7,5E-63?1>//9:/-1M.+01K,?R,-C71=S,11204AEA2Q0^R6gT/g,6A48//2Q,0-6=1P,9a,<..[/L,3:40C1500:5>44G016?3-:=9F79505H5e-,40/2/5U,.H3Y-2_-R,2.=-/2M,0^,62:\\,5C80.Z,+b,7O,806@,C,/4`,8;.04M,6L,1+4:08//7D4`,Ab,1D7+9:;h,5`-20;F=7,9E@88-.560-2B-0<GBT,H+e2O0LJYO/g,5L,<G.2<E-1042?1M,266;<<.6:@+:@X-8\\,>V-426X,2L.5>313:.F7N.2,=K,.Y,AP,.51,1A3J0B;`-,83S/753Z,+U,;N-5j,6N,3S,+:;_,,N,1?-:5A+4/51K-<+5J5G/R,/;1G+M-D2.9..4<,M,F?AA.3I3/Y,>3=M,3W,H4G[,6E9U,+,;=1;,1_5cU.2-E-1]L,]a-@-I+1\\b.gb-@-E-1fM/QO,2-=+1ZL/]N,5,<.1LM0Y\\,0+7-3Ti5TU,/-.2851WT.ee-2/1/1f_.jR.+00/1O[-QK,/02-1Qb2X.2-/71OP/MX/41-51dW0cK,8.C31iR5``/83I33aT5LR/8-/;945UZ5Tg/b-4<9c,0S,7?QY5^e/[/8^,4R--V,6J?E5831/K,+3a^5P^/B/?9765iT1VN/V,1?7K,+523_V0hP/J7K,+321MX0\\P/>/G+1eV/dZ/220/1iS/^[/797.1SL1LO/E2X,,5K[/RX/@3+531=<1SP5hO/>/+51[S1XO/6-9/1aP1hO/:1A,3eY1fM/8,F?C,1ZM4Xb/d,5E/3PP4hd/J,,3i,.1PT4jd/X,1c,.1`U4Xd/M-.T--3NQ3P`/P-5E3],05NZ2R_/@-;147g,.1ZT2T_/T,-[-93bi2R`/L,189i,41XU4`e/=,X,/3jN5RQ0L--Z,;U/61XW4\\d/T,-],+1\\P4Rd/N,+911hK5PN0h17i-11dW4be/P-1I/1XU4Re/N.5e,11jf4PO0j,?U-:3d6NX/:.<7I-1M1PX/F/S,31h0XY/@-035_-ZW/428=I//07L0\\X/G,V,@,763N,55M4hW/@-25G-321ML.\\P/:-K,-5YK,jV/T,3A5Y,,>05a`,bW/J.B7A7=,9Ri,^j/=-/3U-:^,0N.=?11fN-^i/T0-O-75\\1LX/8-?7K,..2?PT,b^/.<94.6>-@Ab,-e,5G?503PK,V\\/8+857/1jCV[/H37/3`K-Vj/:-93G,1Xf-Ld.M,6\\,31NW.^e.2/533ZQ/fi/^-+M,9i,.1TY.Xe.<3],,9LZ.Vi.C,10\\,+L,221I71bZ.Lj.B/M,,1Z].NL/61M,35h^.df.A2f,8F-?91ff.NK/0,933jf.XV/N,M,?+G61^i.bL/:,C57^g.fK/H,=92373C21N[.Pi.<.<37Rd.Nh.],.B243\\,+A51b].^j.=,P,-1Te.hV/:-;/3Zd.XX/4-,5K,+1Nd.NY/B1?/3Td.bj.>-;75,9Ta0V]/@+5=>=a,+06363L\\1T]/@,:75/3Li0T\\/:+Y,7343VZ/ZW/A.@2051jZ/VV/h,5K,13b^/`]/<-?7?+3`N/`N/@-9;A+3PP/VO/<0159-3`Q/\\R/@-.1Q,+3bQ/dP/8-53701KS6hL,0+171_`4_M.6,7C1eW.iK0P,+/31Ue.gL0P-/K./3MV.WK0^-/i,5U,27Q].aK0-422\\--=3-33Wb.ij/\\,-S,3C29ja/ZL.2+,53;,=5-;P,3^a/VP.2.+=?,5b_/fT.Y,2M,<T-;FAGVV/dX.Y-./.82A09D^,9+7>144548-N,=1=5Pa/`L.<><,510;1Rc.dQ.439,5[V.SD[,.\\,:D9971aU.[[,4-933Y`.YS,.39A/47W[.e`,88V,.I7+3M,+5K_-YL,/11:@9/95U[-WJ;0F-1/073QP.c^,21+;3-3]K.Sf,6715561g[5\\L,:,.71][5`K,@3933g[5LN,54.2B11eZ5fI8+?5;[X5^H/@;93J04@,29.[,7eY5PK,G@D20E6/-95cj4L<f,K,HK,i,JE<5Kf4`9.0@3T,W,Q,<1U]2O7;2L,+1Ra/`j-21?-1R^/^d-4;3.3N`/PL.B,>Q,G73NL/XX.[,+^,6213Le.\\R.5+.481Ef\\/hU.I2;866H20/97<-.42+0=L,7E37PQ/TY.:241N,,:;O-+7jX/bX.70E/184.h,?1\\Q/\\Z.</735N`/\\Q..2F+883A5Na/\\O.B.3AG2-.7^`/RR.-6;44>4+:K,;bY/LW.A0-242>5H0<;97?Z^/dc-:6;V,@,+3L,M,37E11;=41^_/Vf-B-CI1N^/ie-D,K,=1V^/Qf-4,=31hd.Kf-2/7+5df.]i-3,8,/9M,71LY/ch-0+?31ZP/Wd-4.171VS/ac-8.175aN2P9X,2D5A7K-05`e4a.50D55.+71La3V>9.>05^U4VN,36D3,7;-3Nc3d<4,,37+3`c5hE3@>-:;1`i4g2/4213ha5LGF-25G,1X`5`G0-;-1^^5PQ,2-111QX3c9.5371[L4[E07971U_3K>00371KZ5dF03//1K^5LR,400=3a]5fP,@/-93-7K[5fU,3++64,4;7/5eY5TU,@53721;+1SW5Z@@,;39[L5^;;>.6949T,P,U,6Q,;YN5b?C0=@P,1:5,78/-13ON5R>+441,A1Wi4R=4/1/1UK5j<;2>-7[f4Z;5:02:A@-==3Qg4V<4.,77-1ce4X<45553Wd4f:69/5;43We4P;81/35.1ab4P94+/33_g4_82+.35+1Mj5\\S-6/-51ef5b\\-2,77;VK6Zb-62417:4021/7<-5YW5ZP.-0B-9=7,7U[5bh-2.92X,6=A,91Q]3\\J4//31QT3^A2=3/1MU4\\S,0+-31]O4XO,-<8;1]g3X@0,.35Kb3NL,@63=?/101ia3RM,-3/0;Y\\3^F7-4<72,0N,/1A971[[3^F2+151Q\\3bA..;G1a[3PB40=93iO3VB32N,-;G7SP3bAU,7;:P,JF?2G1We2PH0+/31gQ2\\T,2.371WM2N_,8=,;3aQ4da-,08/751gQ4Za-41//3gj3R[-095?5B3_S4^[-52..D35KS4ZZ-?:+68.>C=Q^3ZR-M,0H.84V,-8513Y,5;,1M^4fa,0<+?9O]4Z^,07/C77.7111@1UY4jY,1<8;1QU2c:2--53eZ2K@2,/55.1cZ2MB,42/5Q[2UC3/18>+2?1M[2YB4;5.3U`2i?2,+5555ca2g=+M,U,_-,b,><7Qd2]>H66-27M,A921Wb2[=.4211[[2[5F6A=5Q_2g72,2;91;41Og2]>+=3:1Wf2e>695?3e^2MF9.2:435Q_2aC0:.;/;5/1U`2_C855-1]a2aD14DE1]b2iC+04?7Yb2]C?>+8N,I><1U,5ac2SF40437E761M_2KI0@0C1e^2eP,0.351M^2cQ,+04/3MS4^6:7+3=21WQ4f563331MO4X44/333OQ4h.C0d,43;3U`4f52?13181U\\4R1+0231[V4N.81/35gW4T0<+67;1905QY4L?7/.8:16C1aW4j=83153MX4`=;.3:H-1QY4X<07333S\\4h<?0-4H93M^4hA92H/.97cY3T,M,.IBH04C0.1iY3P.g-8V,01e`3b;@/933aO3V./<40J73KQ3^-8/0=A/1SP3L,4-51A_P3+I4/2@0B==:40.520>5355iK3O/6,.=C=-B3[i2J2,+;5+1_i2\\,4-/3;Oj2>3404=62.</4?+53UK3T.P,.43;;;[X3X6,N,<.<=79233+9=5MX3f78D8+1C.=1gT3d600=W,1_T3`62..?1OL3P24,-31]K3V2@+E5CWa2N4+:2/0B988.4:4+.57=/Q,9;7U`2\\500</1M,?5/>3M_2f58717303[a2R36007;-1Og2f/6C/13Mg2\\.?,b,2017id2X.9+34d,2.5/7?Ya2T--873/68+06,?<<.51;1c^2D+08,5_h2M30-17.?5<1Uf2g14-,;1M\\2^7,4,W,3cP3^;0,;;5,7_Q3j:6++?M,O,1.2F3aN3h:2.299+1UL3V92/1/1_j2P;?.001ei2R:,31,7_h2T:@<F/825AU,11ea2^?0/535g`2d@2+-5M,=-61c^2P@4-=35Od2T;K,,/2Z,0/93]c2`;2681?95gb2\\;B<@-;9.-1_a2`;<.751iY2Z<,?301cQ2h821=.1gV2O36.0;1UV2]1053,3_S2b2:2+M,993Yf1V-:0+==,1cd1e00,137_c1W28-51:5;;581[^1c0.7503YV1Q/+>8.0?3gW1K-4/,A761KX1i-+2H;1MY1[,L,1+;1UY1c,H7-11]Y1M,4-/33M[1W-1,.42/5Q\\1Y-,B296.373]\\1690N,1193i[1@3286271[Z1@<+137Yc1j0488382-U,O,21[]1R82+315iM1i-IJ2DX,c,;11cW1h5:5;.3gS1V1-4<O,=81YS1Z08.+=1aR1`/:1,97UQ1\\.@58G19;+AT,5iO1L,4+3?299:3iK1c/T,=057/1UU2U901713KK-Yg-5.P,1.39gX,_`.D227@/Q,5;0141aY,O`.</=-1_R-WM/,8:71c`,Uh/H3Q,01Oe,eh/S,+^..1OO.OK0J1[,-1eQ.gj/^--a,31ML-SK0N-,U/39_^.MN0[,2X,,52N,2X./:33YX.SM0i0@^.4^.71[P.OM0B/O,,5S`.MM0?6j,.X,;a,11Uj.QN0N.1W.,3]_.YN0B+91]-+5[ASh/c,Dj,;N,GE.1YQ,e_/D1C-5UU.[Y//066\\,AM,15U`/c\\/N,5?1O,.8,1Kb/i]/4,Y,33Sf/][/Z,-Y,?],43Kj/Y\\/b,3M,;C61[T0i_/B+K,-3UX0i`/I,60V,/3WO0ea/84H3M,31ML1]c/84j,11]K1Me/j,+]-31K^0We/@-M,/3[c/Uj/a-4f,+P,53MK0aL0N-+;3Y-,1]_1Yg/:+W,/1ea1[e/2-E+1iK2Sd/72V,31Md2a^/61?.3gZ3ea/J,;II:1UU4Ud/Z,+K-33W[3e^/^,AU,4901i^3KZ/:.T,13W]5QV/d-;O,7O-67SR5Q`.6.==-7_,9/@5UX5aX.+4d,Q,M,-,41ec4UP.:/?55eb4_O.J<89K,5EC1Q_4]L.0+931K[4eh-<.O,?3WV4Uf-:.M,GQ,7?QT4_e-f,@Z,N,AGS,C/532;-K,9-21QX4Ma.2-;/7g^3QY.=.JB:9:0AE1W]3QY.24@-1YP4[b-0/=+7YO4Kd-A.T,@>:,6211]c2M\\,46,13cb2][,6-115,1ge2[\\,4,+59[K3U`,B8.<4.;Q,7,593gM3Yc,.083M,=1SP3[g,:3=+1iP3eg,0-7E1UL3]L-;28.3QO3YK-2--=5+1cO3gK-2-9/7a_3_V-2--;;9,:1+1ia3Q_-,13/3gX3]O-2041A;3OM3aL-.137/21KN3YM-2,771]N3[N-0+-11]M3SO-.73,1cM3aO-0-5?1]S3gN-5,8,1eW2M\\,-24-1[L3_P-:/933OK3_P-+06-,35_g2YM-4175O,-,41Yg2cO-0/911Mh2[V-.2051c^2Kj,@/>;3]_2if,:-.5?01_Z2i],2,-73cg1QU,5+,28-1Qb1YU,62/71Mb1gT,2,531O[1e?,B6A1gW1KC2,,71iZ1a->,531]S1]50+/73aR1i7/240051OS1Q>06,51eO1e:22-C3cf0a8,06=593Kd0O@2+,7551Wd0cA0+-3?Yd0MB6A;A.?3_,97+>6<3D201YO1g@/6631WO1g>..571MP1eB.7523OP1[B,80-.93eO1QD/242+A1_O1QE+4.;1ON1[K,0//73ig0gJ.0,5991Wf0WP,67;+1Kf0eR,+4071Ke0gR,-02;3Yf0OR,92,04,1cb0aV,,0+71Ua0WW,20/G1Ob0cW,41/57]`0QW,<,7;6M,1-=B3h<aX/2+[,=C+9Pb4KQ,</6W,;;,=U,<CH3Xe4YU,K,.40D/7jc4gT,9+=6D4<A115^f4iU,74J+4=?13bi4gV,D177;+1`d4]T,837+1YR6eR.8/3/1eM6cR.4-E71Yf5cS.>-C13_d5KU.S,4J0F73Zd5ic.M,4`,7315VL5_Y.3//6<,.71^O5aX.217-3bj4SY.@6-7=51ji4UY.40151X`5QT.0+9/1`V5OW.:1E.1NV5SW.03;.7hZ5aU.R-JEC?/19I+ARX5eV.E-@:;+H8`,86/O-E>/-5A/3hc5]S.4+515,1Nf5SS.M,,h,-9Vh5MS.P,+i,721=13.083PL6cR.52L,4=E1TM6YR.J,M,;5bN6UR.6-//63M,.3Y^/RU.:.89Q,41]U/NM.279+1aV-fh-:-7/5ab,gR-2-+7K,=2B1Wa,iQ-23591M^,iT-41531]],OU-6,531i],eS-0.-31_`,_V-;0H+1c^,]T-2+?31K],[V->9=.5Q_,YW-6-1149?,9e_,aY-5@D-358081?71W\\,_X-4,,73g],iZ-04<-+51]\\,S\\-:/711i^,S[->+;31RK,OA2/7/1bK,YR,.21=3VM,cL-K,2@0635`K,cc,.8:4:A],95XFed,4,17?7+:7VGUc,>.=39K,5-0J1LDg9D3?/5dIUc,,@8.433=5T],gL,4+,5?1/01b\\,_L,8-513VM,Mc,21/1501dJiA2+/31jJcB,2231bN,_b,24413dX,[K,90,2:+3^[,aH2+.35/3`N,Kd,4;/1921P[,SL,82031fY,KI<,,C1ic-PC-:<71]b-^C/.833We-hD2/-;301ia-dB:51C1YZ-h:2-?=5KZ-V7/600<=3I3U^.jS,@/AG387_Z.`U,F/4915A+783aK.bE2+,33/1gN.dL,269E1V6jJ0+/13cZ-d42L,0/-G1MZ.V4+0477[<[25+-28D:-+73U832..5971g9O.0-/11_9e36+131PL.d_,.3331jK.\\b,,9351Ze-bZ,6,373i@YN-:--3=.1d3WW.B2AA3P5gY.:-,77-7\\6a[.L,.796/91A47R7gZ.-<8.+760151h6_Z.01A93L-Kd.21/31,9^-Md.;0:N,-=B3=/651\\,_d.42-33V3_U.3+>66;1N0Ya.0+;11f0[`.0/3+3N1Ma.?.P,/131V9Sg.3.B/5R8Yg.,26-36HA1d7[g.2,,3AV7c_.B<3.L,<2/;38/-9?,.3M,7;T7K^.-6I0@6,5<+F;E93X9W^.3.00>/3Z9S].2+,;3+9KS,ac.;084<+.75.,53YU,[i.9+60431UQ,g^.2,?/5ML,][.2-+;Q,[,3+3QIMY.D/-5E07YFcW.+0@,83-5;51ODiX.F.557cAeX.C0-2>.F5-51O?cX.:-,51Y@[X.01??1OA[].6+?/3_;]X.1=,4;+1V-ef-,04;3N-WP.60>/;31c4OU.4,551e?a`-+2</1i;OY-.0.31];M]-.,133]3aZ-D3,1C,3g-eX-8+37=+1Ri,eY-4+-11Na,UX->3;+1Td,MX-6/5-3Tc,gW-1,D+033T^,aV-I+:2D71OHaR-2,051_Hid-B3331cIib-/.411KHUd-6;-;1QN,]`-50D13ST,cW-3>D39=5cT,_V-306.67/11WT,QX-2+3;5OS,gY-6-8?=+021OY,WS-4--51g2[R.30B/5jP.OV/8+2=U,+803LU-MN/4+,5=,3LV.MY/F1C7541LY.]\\/L,8T,51VR.aX/H/7/3\\g-]d.02D3O,51Pg2aM.-04-1d_2ei-0.+57N`2UK.78B=35104.3Th2QN.<3+37+3Ve2QO.49-1921L[2eN-817-1bZ2QO-?.:.3`W2cM--.2+251XL/]K-4+911jW/c]-@,931ZY/K^-0,371hV/[]-:-733Lb/[Q-4,5/-K,1TM1U_,:U,-C1dT0Uf,8,C11X]0Qg,2,511\\b0Kf,833-7Tf/[[,007,+B8+8I1Tf/gV,:5=,;Xe/e^,6353+E:=F/E+IB1N_/YX,8+,31f_/O[,20-37L]/WU,28L,+59=,751X_/YW,CK,+6;Td/K^,M,B,H451+/?R,?/33``/eX,B;136C3^a/W[,6.15>E1bf/SW,4/-39Zf/Y\\,+:<629<37-1M,9NP0OV,D2859+2715=.7jg/Y`,O,,^,6:770991bK0U],86AC1`Z0gM,043;1Vb0WP,2+=/1fX0_S,,7913dd._F,025595^d.KH:,/38;=09jd.S?d,.E9-?63[,3261XS/UC,22=3ja.QE2+,9941`j.SA.:J11Xf.MM,4///3\\e.[I0,0E703^e.YK,8+/==:3Pf.KK,4/+=7.1Ve.UE035/1L]/gW,=2D/1ZT/OC:1491`[/aV,7.6,1dL5O`.81E33j\\4S].B.13C,1j[4K`.2-;11Nb4_Z.6-511V`4g[.0+A31X_4K\\.0/7-3dO4gc.?,J2033ZR4_b.2-W,K,9.1LS4Oc.:+C-1TR4gc.4:031fR4_d.6-115bT3eX.;+08X,S,A0=jV3a\\.;66L,:.+A1/630;911^U3MZ.@:093`Q3QY.36B3+93ZT3M\\.6-19=87RS3S[.+6:+>;???:1\\T3[[.:3C/1fP3iW.-55+3ZO3iV.22@/=75`N3UU.V,C31I6761fj2iQ.875/1bK3eS..=711TM3SU.4-/71La3OV/:-E+3jd.c<./53-23RK0h04,/;?-7`R.f-0+E],=3122B1dh/[-0-111^d.S=2,731jc-f0003?1ZX-PE19/23ZN.=4>F//73^O.g.4,,95-3TP.2<601753fM.2D-A7303fO.3+26/;M,3TO.E0.,7913`_0\\,67;1141d]0d,6-?71PN0a9:3-33fa0H6-,57-=\\a0-I\\,><<-03C?>M,4-931N`0@>/131\\e1Ra,4,/11j_1SV,0.,31dh1[P,4-/11Nh1K],-0473TM2Oe,@;0;E:1TQ2Oc,6-3=5VK2Ke,088//C5-3NK2M\\,8;3K,,F1iX5Ve-/22/1Qd2KB853-1i`2L<0.=31OV2b;.75-1MW/KP/N,9Q,,3aL1Wc/0-139,1SS1Sj/8,E/7iM5eT/@9,=E912:21[]2Qc,2-111KO2YW,4-71K?PX0KY/g,5a,23Q,T,/N,?Q,9M-6N,=9/X,->?E;K-6X-?O-CS,.23K,1_./;07<O,6+6?4f,HQ,3>8;28,,4[,??,85;1a,4+:E4<97;U-4Z,761-1W,5a,+W-4U,:+0b,J],Ac,,,6d,2M,,>HK,GS,35.H>I7M,>0;C5[-4I:f-Fc,9O-+.<R-@Q,/4BIIc,;Q.85022P.B]-78:;,M,70/73=,I:7<`,-X-<c.,W,820R-1P-4S,1U,42:f-/Q-4=4Y-0>270049//0-7E/.::6Q,9/2C-,630+7G53,68E/],<8./4V,+1,[,.;3O,2T,F_-1;3_,B80P,1O,:>0V,15020M,6R,+;6<8J->7/2:.?,,D8<Z,;/9<<`,S,i,O,N,:^,.59D0f,K,>.1:T,5W,F40H-T,=<.M,0-8?0.8C1G880K,<5:/7E4+2=5K,450:2I.42B,G:I+22;+564,/F4+L,K,3JC>H+/>R-I+06-:9,6X-U,7<\\,=D+[,L,I0.0].\\,42/6:,^/EJ5HAT,,`,;53D.T,AS,7d,317>0h,Q,77R,+44.5@/87809:L--.2N-4f,3D;3AW,90553i-:?4.45.15H?[/76=T,Cc-O,;?O,9R-M-//L,-,?<+32F-H9518/;/2-Z.B-?Q,-?7b,??3b,,;5Z,/6EJ,\\,C@6Q,8+6<.N05S,672..T,9X,0b,5R0-L,36713j-8f,=R,M,a/.N0G4/6GC961-9IA3=K,?K-?g,3]..-0R-FN,JA<1N,W-N,M6jU/MQ0O10L/<O2;E2K-+4.O,442O./I4h,>j7Z,e29\\4R-T-5I>^.0K..\\,49.:0N-.h.7:,W-0=4^/6d-1_-:S-,.4N3+Y,2S./_.<F6L.,Y-6\\,>L/..DF4N/.P-9C4\\,0O00=:g,-=2<<L0B6-5521Z,-^,9?:T.+@9.@N-,R-=88T,/45+8d,-0C221:L-1/?g,;[.3b,;D=//]-1U-DQ-0e,/K-O,V-HP-,D/+7<7g,;E+V,/3=^,DR,,?;j,8T,//9W,C_.3Y.2M.7T0-4/K-+X.Q,R-78=33]0,M/L,Y-0A/b,-j.S,S7O,`./G9e-=^/>N,<Z-6b.0U,9f0:h-1c-Ci.5j/2f.BL.;]03M.;V4:@1[,3H1;-a.5X02<-],7b.+[,7c0=M-2E1Q.0P.;Y.9_-2i,:?-F19/Q1Dj0O,[,3F1_-,B57-[/0d-9=-e/.i-@G/N.EY0+[.<\\,9c-5S-6J3i-1ON/^g0[Z/K,-/4Y,<5<08S,8=>?+72Z,/64M,.d,Bi,2Y,3:2M-.J6@+],D0D?6A9;K,C;9-M-H9JL,,-@i,Z,],=5AI;;Q,_,38/99J52S,S16B4G014a,.P,>Y,2T,<T,,A<9-.:],F6Ff.V,R-Q,>/<2C-M,:AHZ,+h,AR-,-4Y,:h-\\,L,+\\.Q,V.+K.4i,Fg.4:B^,R,X,6B3/4d,776>+5442T,0L.7`-C3<=,01Y-:>2S,3S-B.@T,4f,+G8R,.84;8V,9?4F6+0:+=4P,>-28,-6FL,:0102R-68W,@.D9Gg,,[,d-BBW.?M,,].Da-\\,].FI:4:?7U--K.:7:8N,=F+N,28W,P,88A+_,H9BD:C7C,[,L,BC-9C=EF7?:=M,I>E-7B_,5721//:13/P,K,g.S,M-Y,9K,,W,@O,T,K,f,E/;W,I0139C0419A>/5/:=71<177P,+W,[,L,=0G[,=W.>0.G3Y,6,1g,;M-@0<=1=07460Q,-867,0.?6U-0=8M,5/4@@/Fh,,g,2380@A,6F:1B8C.K,7Q,-?45:2@V,:S,5CG5864?=/D39a,=A==218/30;U,;>5=1.5G0B5,;E+23AG?.12B4K,//>5/?>62E,34N,2Y,+,69+76T,@?3S,+8<F6[,576A.+<L,2Q,0.4S,:,>R-3[,<60K,.<4A+/42.A2A/789/.296FDc,;?2DBQ,C;,9>_,-O,<X-L,V-8@::/?4:8W.W,Y,3B-+/e,,=BD474_,?O,>5:081@J2O,.,08-?8\\-X,L.6P.L-R.463^,1\\20F8FT,d,4d-j,`-=[-B8@\\-h,f,8Z,@JHN,:<-A6Z,@U-GEO,O-O,O.IO-g,U,EY/[,O-5i,6A8<,;4+2j,L,V,5\\,4c,2;:Q,7=26@D<I,.6CR,S,0/.8.],<Q,+.0=,K,;78G0/26.G0\\/R,<-,8B7046/+8V-^,T,=.A?E<2//U.a,?>-7Y,5j-,O,K,>1-266P-D:111D>V,/-<1.62T,286B30:<1/9HN,D2,3484/8.T,h,96D<=2?HG/:=5+5DX,4,7H8+;2.014Dd-0N-L,3?07-@>B=22R,-9BR,JF-9R,A3=A7D60>IV,0654d,\\-,;?O,6++E8065+59->1736/9721C72-316/@@4/342.5V,:5?FT,A8,7I<HO-J084+R,I_,P,/88.<9IF2.89R,3Q,45<K,+IP-Da,.67@@5+2D449+:U,+,<;=12,6D>>/.360<1M,:<<<512K,,1..0`,:23-6B:6@,9,:D+F6@H,5.<T,>+4V,45.248538F@.@661062.>=L-Y,\\-/P,2S,064E],f..h,BR,R,0+77.FQ,@3:M,3762-E<0FS,?A83,:637M-L-O-@5\\-D,7@;1542X,;A+21f,471+3<8X,29/8E2>\\,-V,:L,980.490G51.427093/8B6W,F248..9X,A10.>B7:6L,53-0;:+D=@<f,9R,.,;,<b,>97:+-7<.5>DDN,@D2;3F,639:<20/.8>,14B4564>@3167,.<3H?HL,T.6Z.1L,GL,0<-=BIO,^-Y,`,7L,K,L,2+Y,2Y,L,e,=W,-G9I-/6C.;5.=0,W,I/C795O-M,=a-=Y-2/16-A-96+DP,\\,,@::;,8:+05-@j,8;-?>J9+-26P,,j,P,X,?4+7I:G9],4O,-E7./M,2K,1E6?+K,D8322A6;+45=29::69H>P,+`-2/-;48/H0-.6788@M,j,O,T,E8-85,.470=-25C>I+g,EO,CG.S,2U,@O-R-+C2;S,G;CE/1],6.IS,EAK,26232;O,a,,M-Q,5?M,;A03><<N,6?N,.+3@L,`,K,Z,C157-CF_,-G[-E35=.+9B.0;1971CX,_,,E<=T,c.3EBY,6g,EI-P,3g/3J6L,,9:.873;D;7?@,771_,L,:88N,B+?6K,7U,-a-b,AF8d,=GG.[,P,-T,9IY,2A6/=K..=00H?Gg,@S,J,41154/B7=5N,1;A8K,h.;<K,6/J`,f,L,>V,\\-V,6Y,,M-U,9^,=:E5=0E9>f,E[,K,E;2352/-;?EO,152+5g.X,3B=;A:.03/3>861299/8862T,==9I3,0>_,GS-DC-E4K.-K.`,]-V-Q,6S-.9DEh-+f,JZ-DH4+-4L,R,\\,P,4@+5@`,N,Z,:26A4412@V,1,.D3+2R,7X->^--L,JL,2^-V-V.,Z,X,>:<.@f,,6;.<V,0.-=/61Z,4/8Z,>48J-d,HR-\\,/2::+18-.4:/?8::-@207d,.b,6Jf,^,N,N-P,^,R-b,,=C/E?3A7-=C,=3+-7H2<A5@2B./4DH<8J/<L,h,Z,T,BP,B<Z,<\\,5J2h,IV,,N,O,,7/M,=90K,-J<42L,5L,20;DY,@E@8L,?BA0+P,`,R-R,@T.D\\-4X-7/F922+30.@<B5J48N,8T,,Z-E6.0<5j,I4,45,?--34/G154+DD6HCH4.0Y,8L,8DB+X,DB-@N,-Z,<T,^,1BY,N,g,4/DF:E2T.j,FN-@0DA+6>.C+74L,8DT,5-3N,D,K,0O,R,`,1B:T->8j,>0b,;8=I3->3--=I7/94/d,B<@J9AK,;.A5S,/X-/DL,L,9E339H6D/,9:=G055G0I99:44710;1=R,;O,@f,88;F1;/+Ab,9<CE-0731=2;>?27=,5>>87+3;+V,?=9C,@9-7G+:55E<H41-_,A3H+2IW-4850A8<<,F=33=231@5?;4E60J3-;N,61:<9],O,2=e,1-=515,8R,B4G/1?3--:8H1,;U,49-9G3A0J7-5Y,K,-5P,=;M,.??=0C/55+4;5/960E>/G;/586D7><B+2-356/4E?U-;77O,>Y,/I6A+A/5C-1IM,g,,5EK,9g,AK,0O,?G<M//=;71K,8Y,AO,M,M/.O,=M,2Q,5Q-6?;E;a-.W.8e-h,Y,6EN2c.`,],F[,3/-GR,M->=.EDCR-U0Z-a.T-Y,+79-/9Hi,3GEK,],K,?S,2M,0J0+-9<BV,M,9;4a,A;1;7,6;GM,.S,W-G-;45;99.,O,],C[,W-6+,5.2.?2,;K,0Q,49=;8E1C\\,i,:M,;?E:@C2061+40=H?H/:4.:X,BIX,`,<8W,8<818Eh,76.+6DQ,6/7>>/25172A`,E2AL,A+4C<68N,?8C7A:=57d._./3;04E>/8:T,370^-CT,Ad,1b,O,T.K.H9C:T,5-54.23229.V.N,Z-?j,O,f,7T-IN-],L.AHM,L-IL,U,6EE9:9;?-CFK,2S,T-[-^,Q,90-3F3@I9,X,I:.5;>263.?;=/.4=67<,6EL,94A19P,1L-O-d,S.-M,P,5296/82\\,E5:0J?R-_,T,;F=23>9.5R,C<I`,700=94=f,Q,d,-L,=:3;a,b,0>J:BW,V.[-+Y,>U,T,C2A24>.:;P,;09H?,1Y,-;68;9K,b,e,Z,EBO-P,[,-=FK,Dg,R,G>-0=T,1F=N-7+M,X-Y-/K,P,C0?/=C@:M,],/b,12@H717\\,Y,4c,JQ,=Q-Ha-Cc,9c..U,],.`,3-?14/9:9=1<+:W,<?.E[,8W-,3:HL,7/2/M,G4<3@8..368E-=9.E59:315:55/,;<=:.,50-,1A5D.1A@<D3.97491</,93301<D:+<7BG79+;6BD+.526F-@1M,3P,,354-+704F,T,=-7=;Y,3T,+>:693?2+/7A57/M,@HE;;.3.6\\,D:H:C?519@49M,>04AN,9.5?7.4i,<<7H1.791F+:6,:>4\\,I?EE1H,@91;],_,81<J-_,283@6B>6>/8A?5BU,13Z,84>6+07CE=/R,7>C>3+5T,3-58?M,0D=A-L,,>95I@>F5HI:O,28Ef,^,5-54;918,27.>\\,=.4G.92..E6L,6f,Ah,O,^-C?5+=50/:/79-F5h,<j,73123:4\\-3X-.,3X,79?N,<T,197b,/5181-5?/P-8R,-;=P,43,268,?2B6K,/5.80+::4`,+216>23.48--082D+@>j,+e,M,D2D3GK,1Ic,=c-4j,=Y,A<+@8T,-h,@f,X,J-C4+2N,47...N,.F<08],61022`,F-4Z,2\\,HT,6-488\\.N,42=2622366Z,62629d-H<+/59+@1L,J>.:7.:F/+48./=C/Y-Y,I3?,027213G.:79?e-O,90-;A=I9C,87/CG3>/,5O,A5C@:L-:>9/5A,@3B2-L,4,X,K,:0H;j,D\\,+G3.;31>-3GN,W,IE6+N,D50,6`-6Z,K,D1-1>-M,CK,2.6C7=6?5J1?/L.-;7H//1066+>;-7:,.5A-<3I/09M,CG-01;360,=G34131I-?220I+U,;A;],.O,7558GJ7O,5/7:5R,2h,FJ=0.;.00N,5Z-2V-3>3/9L,9],3Z-5V,9W.K,],,65a-?a,,<+3,:>A2[..I;G005X,-Z,M,9-A438?0c-.49J-L,0F39=0/^./P,K,T0],E/5Ge./],9C99CO-Q,30>0O-5c,=5,289./9G-X,1E5].1g-M,0.i,8N,670_,;i,<i,3e,046W,042U0/O.<e..W-6e-5_.HY/4_-DS0DT,;A1@197E+35W,+/9M,6>:M-7?9G+4-//c-5I9i,/50^-FP-2h-V,9041S,,7/8/-5_,735Y,+18a,K,Y-;:4?.O,AQ,5H555],<Q,N,e,@O,/69O,A8-G33,-@=0@:3._,+?57=]-+S.Fe0HU-.63_,,_,6U,@22T,+V,B?0S02g/?G<Q,,7:95S,@+4J+[-V,HA,9Q,0^,g,91.3c-5-3U,=X,.26L-+04P,,D5C=W/?I.?FY,654M-/U-Be2/>511M-FG1B;T,,HGc,+431-K,.C8M,/<<[,9DZ,98G-.2C,+4L-/U,F:?S,+5?DK,7=Y,-_-O,8+,;4388L,-K,?4-+5S,126?585R,.@760Z-=F=,7?9A-2/3/H+83-?I=K,.55H/W,AS,/5XL0[T.^-?73Y,-C<7R^/]R/`,-<9C/g,2-63bf/ii.A:D0P,?7jN0ih.2>d,FT,.8=M,I9Lj/eg.;8BL,4.F9+=9;7N\\1Ue/T,-`,M,],.[,>/07hi0]f/c.+I2X,8T/-<59\\P1ij/+64.N-523E5W,,7`^0]e/T-/69A1U,.I4=Lf0Ma//606h,,N/ES,EQ-7i,6E>5^f1Uh/A036f2,e/E3^W2Qb/P--],=S-77\\]1e\\/T.Q,?7S-1e,8,:g-jR1g^/a,8K.5M,032R,4A2J0T,>_,/M,<,2Q,//:@2906656h,8P,-274.=@H2J/f-],R-5j,G59A1g,@],/17=.27<1Y,-N,3J.T,9O,1G4H?K--1/>-a,dT0[M/E9E:M/N,CF66M-/=40,E0\\,@`-;09`,9^-`,\\,6BO,d-0;?W,92G?i,;?;/?25442=Vb/_S/S,22X,P,6d,,>-89+AIC?Lj/U^/[-+O-4S-R,d12F3:AP,30?I1Y-VN1ic/.298.<<0I./<>1809:D-/4X/,:7?/N,1M.A`16<1U,=W-.>,83/1F1?5N,-A5e.J7-F5Q,-b,1G/f,5a,5W-445?/O-fY1_i/M,0;2.25053W,1W,402S-0E4:212[,>44^,.R,3H=L./23\\.0J;g-+1/N,-U,3^,-?3<1Z,6.-97`,197Q/bb0SM0Y-L,e-03..6A0U,,F3,33-a,,/6>0[,.92>>g,-A4A5S,@f.>T,<>/,5538,8>=4\\,/5688X-EM,Dh,56,A2P-+f-=i,/d-/@5I-j,7a0Ej-/\\/4R,3/3[-9f-.R,5>=S/.E3T-.j,7a,/P,7-37-K/4N.=95M/3f,3+1U-+W/\\g0ed/O-4>>M,7W./],6b,,S/422j.-S/F/,F6[,01-,37-I4U,+=3_-821S/?].-K0D56b,8i,2f,+7226T.2j,14;F17464d,0R,1..>/B0R0+2/996/>4@/+2B.j,/D111:4B+H38=3/>3,5A;27d,K,V/0Z,;C1Z-5K,/@5e,1CXK1Mh/_-4F4E4N/:T,=Y,/R-5:5;1<7i,-=hg1Qg/a,,Z-8Y,0,8Z.6X-72=i,7K-NR2ce/1.b,6M,6F,?6N-68:\\,39C0-d,>52B8P,54692B4J,FCB8V-,8/-5>,I;c,1i/a,[/-3->1M,1i.\\c1Oc/O,.>6_,1?8936371],,?.3:DJ80N-4^-+B3V2T,h,-b,9M.?W-/S,7V0427C5N,-26@-520.P,2B5>4b.?A7W--e,7j.,U/;T.//3C1g-+N-1a,9_,.C8S-,_,:60K,,K,:i..71,1f,;G5b,?i-EC.44K,B<2O,Te0U_/g,6S--[,2X-R,3.V,FP/+G0;8R,FL--.I@C,_,g,,F955K,fM1UV/S->O,FI0^-@b,/f-E@.>5O-=,;K,0<797E+=0g/LP2Q\\/i,/39C3].<R,B9,i-AFAU,,[-DO,`,C0K,=B;N,K-?/03O.4O-DM,^,K,D2Je,FM,2+5c-B34I+7>24F764N,5B2,4^,1C6.:i,=7..6;..4N-8V/1/7R-/6/.7:-\\,FL/>N28L,?2E^0;P,C0;Q0;i0+R/C`2.\\,AO,7K0AR00</I7Z-1/;Y,;:711_.M,g.?E.5D],ZZ2S_/M,/16Q,;M-,Q/X,N2^,L,BV,0FX,R-.P-@H/V,M,`.=9=S,A-;E1:7K-U,B3JGW17g.>3Lh0[b/B7E/981bi/gR.</C13^h/U[.0,1;5/Efh/][.:D0/1=>@:.9?H8K,E-9.@;E?61Xj/K^.2,131hj/Y[.0/I71NK0]b.0,;13\\L1g\\/>/-3I.1`M1M`/D,A31\\O1c^/R--[.51V_0eU/04831j_0YU/<37-3b`/aS/L,;G/561Lh/Yd.2+E13hh/WS/8/-1?.3Vd/ei.V,7;1I63^L/Oh.E.:2>11Vh.OQ/6+I33XS/[c.4/9;A23`W/Oh.F-F=],43`L/ce.P,=U,+3.1dR/MV/>1I+7fi/]V//.60J+12^,71Lg/YV/+2^,23RQ0]O/7,2.655Xi/aT/61[,EG,R,D3jd/UU/>-,9W,,1LM/cf.72D51dX0SW/E0^,/7XR0]N/K,0d,1,3>7W,29PX0[R/>1/521=9=2+>5VT0ON/D7.;E456=XW1Kc/9.^-6=5Z,+8-71P,/W.91XU1Qd/D+a-33L[1Qd/K-4^-0:;1jX1Ug/<+K,/5VV1Wf/V,-05a,-S,47X^0Kd/F-D9S,1;0225PK1Kb/Z,261U,7E01^i0K`/L,1A-5`N2[f/Z,-F7W,1Y,81N]2[b/6+C73NN2[d/\\--g,3C05R[1Ma/Z,3M,=K,.76[0hY.MR.24F,-47++4d,L-0BS,K,-6U,-R,@;-88Y,/-2332Da,G/6I1A2/4P,B?-20;.D:Q-908Z,B;,:872EAE3<B+:9/5938Db,L,.+M,D>6-AO,4?63>H-5B6HHH,25E3Y,K,P,+66N,-;1-9f,:N.5P,2>-0?K-Q,^,-?7.07.?K,E00/358-,375;,47K,_,;32/;5-5AAU,91LZ.YP.0-5-3PW.[N.30>.+31\\[.ah-0,+=1XW.gi-0,7;3XS1_T/B,,9=+1jR1KU/:/1/1^S1KX/B5E.;ji0OV/3.248+,9480/371TU1eU/65A03`V1QT/H1I3303L\\1eS/L,5I+505db1eQ/,083-73+1Pc1KQ/=+241jd.M[.6-111Zf.O^.34B51TU/Ma.6.-73WW,cc.9.,4>31gU,Md.2.031dK/cc.@+033K\\/b94314+71a\\,KM/<-G+3if,]V/8+139.1i4Qe.4++11Q;ai.</;/1i;Uj.6-M,11KDeN/.-A/3eCMO/0+555+3]R,YW/?2>,693gY,_X/P,<J,@53]T,QW/B-;15+1Q^,UY/O,2`,+1SZ,OX/@<B15M[,OX/8,45?+3,3cF[S/;+d,:151iDcR/4.?;?KN,QV/O,628F+D6</5/-;C+419[Q,OW/A,^,FX,+S,7C;/9C[JOT/M,?=4P,>X.8U-G5;2--3U,;>:3>7YIgT/7464`,1G/991YAcL/H+=11Q5_c.02,;1Ni/gb/R,.a,91TZ/_e/`,/O--7bd-QO0b.;P,;g,1K.85.3TP,aN0B,P,=?-7RN,_j/L-0H3O,5Q--/05jP,if/2,6EC1/>5PP,Mc/0+DE-;A,5jN,ea/36I6j--/;3hN,Uf/:+M,7,2_Fff,OR0U3>X74,2e87U,<g.0K-6P.<h74<0A2W.3W0.c,>],1O,;Q.-92,:@:N.J20/.K2a,U/8a-Cc.-_0@V.B^-092<2Z/6_,2N,6f0+X,:18Y,..BE4R/L,50Z,`,A,K,9c-692d--I:e,4c,-52.8:4d.5R-8X,1:0Y,2C<S,-K-602I:1:-642h,3T-<N,1M,4W,19::45,IAE+Y,F+6`.8`,39981+6B05.449.[.42@2,X.6b,3f,AL,4`,;[,>\\-<X-7[,6L-29.Y1AQ/J,J8.+8\\.CN,M,L/>a.73DL,0U,+Q0T,L,:-2/217O,-9f,`,..E:FR,+T,9P,O,^-AX-/+0[-.78N->V./G466d,8O0,^,6>6;,A7K.5_1:b,8-0^,,34L,++4d,610b-HX2JL,/12@.`-C366,98f,@j,f,L,<N,6V,7;>Z,<4528D1V,<:3Y,Q,b,/E2B@D1?<h.4S,8V,<`,,34?-IFP,:^,1i,6/D86<,,8<8^,5O,:<8L-,],44D7>H2=,Dd,>:d,/Y,61@62T,1?6:,J37AD:Z,5+7E197R,8T,725=Gj,D^-,,/G5P,+.7J12;8/1167M,9\\,0,51/Z,;+;M,?P,8P-a,0A_-9:+/1P-863K,AM,3A+A:2=D/FE;BJ6152,V,L,474[,<7e,CM,/h->R,31C>1W/_,^.V,P,,+;9;C5U,/^-363/=_-Ac.8L,5=10-\\,.P,1d-<Q,U,O.4G?L-4V-1A?G1i,6K,/?7F,5C],-Z,/;GI34571f.-Z.AL,=C3a-.]->a,,R,7/;L,5[,+@3R./23a-CT.0=96,HK,51<.IDN,:/6X,0d,7.3AGI9Z,4,3A->3U,173+7>3P,+,3E745>0@7;7BCj,+K,1+9I1^/_,?5<7T0IP/7P/8P,3R-.E82+j-3T-?a-;Z.577f,6L,;O,3S.+a,7[.0.351L,7b,4f,/X,2X-;G3T-,L.C9121;1_,5U09,1U,1O05M,;K,O,Q,1T0,@9O,;S/I],/U,669;3O.0A=0A[,5U-,U0JT0Q,Y4Ce,61JM,91541/7S/Dc-+V-A<9i,+U-.U3R,7/0;C=.1Z-=W3+P57i1?W.4i,;W/@95^,9U/5gZ,L].bi.7:<+,5>,\\,:Z,F700.36V,76:>5P-L,R,,36B+84E8:,>:?<Q-9A.F41.24D7><B9N,,..9>00R,IJ,10D<?8f,/6810:090V,.1<683242],+P,8G.:61,O-4.791K-/`,6G628c,F7@G>,48/44c,2J8-6U,-ABj,D[,190,4X-8M.,+BN,,+2[,05>C/2@F/L,2d,7C@M,,?6F:H-40_,0^,4S-,T,6b,/E@<4N-;+8Z,0Q,,32N-2M-22,j0N,f0@d,@P..h15j.0M-P,c,6M02D>\\,6b-.V5Ej,0[2JE0+2F6d/.^/EV-GO,FL,.K,>Q.>[,DC+-7A-g207:L,<P10i-4]./W,<U,JM/,a/=e,@W-+G4Q0@Y107.L0,f,.K.4j.0=,.670_,0c37X/@a,FW,,-0D:5.e..Y2K-_.=S6=K-0S-/98J>[,,S/9Y/i,U0GO.6[-5U,;K39?3i-3i6953L8;<1-725V0.L0=X,5+5[,Q,g,?K,=g-=O,+S1],U4Q,i6AF7_-c,[.,S-I.1P..=5P,119a,A]-,?3>=Q-.Y.CM,K,,5T-36;E1S-<],G>1/1O-:O,Jg,53?<=31_.3A2J>,4K2+S,2g,7M,HO-Gc-=K6K,=5a,2S,=_.JY,0[-O,>5G+[,<K/-O,5A:e-2?;O,/7.4DC8U./U,Q,U,808W,2G1E?9+A2+6C6[.2K2Y,S0?CCFO,17_,9Y,,BD],+[,P,[-/M,6U,1Q-F,5c,O,5IA5W/IO,;g1I09;3],086C4Y,-5>=9,;Q,?J+:7],1[,:O,+,C<915M.E].7S.2e.T,B0T,1?8T,@A.Q,7c,/S-8K,<Y-3Y/<K-5S4B[-3-<CFF<1HX,4,0?608d,-d,FU,4Q-392.<>>`,BP,P,L,f,D6_,6U,9+AG;U-3Y.[,K,_,i,E/?K,;S,1S,2O--K,AW.GW,G/9I9]3Q,W-IY-,[/CY.,c/?M/6[,7W,2O.3S,0M,3Q,6M,+K.?K,C_-1]8L-U-C,9?;W/;S,2S,Fi,6?8@:\\-6043.W0CK/0U.7h-@9.c/=W,9].=a,0O-?],29:U,>e,._,1K,O,a,;a03[,696g,AY->],1g,8W2:Y,6M-378G/=2T,X,U-;a,+a,@+>=0c-0i/33,/B5.=3M.4S,3/C3-S.X,g.<I3a.@A61:_,@EJ[,81/:M,U,3U,>O-3U1>S,Bi.F=9EHR,.66.<=-,6\\.7e-@>@J2T,3X-0X,9E<c,6`.694Z,28K,>,.49B60S,L,T.+@7^,F6Fj-0]-2/4O,8B>=.1:20/6>8U,.K,@7>Y,<L,:U,0],=;<e-8+4f/1j.>h,C44G@N-,D27:V,4C0H0W,8\\.<84O/+04?2P,.I2+<:4a/L,c,>L0830Y.,[.7c/HI:K-+f,8I0e0.c,8K:N,Q,2+T6jZA++U6];6Y3>MA@j,=i,-2-j;G2-K./f,5W,5f,7b0-`-AP5U,W-2[-/e1B]0+W-:_-3g,6[0+K/7E3T,1Y/5i/M,X.K,[,;N1CK,5K<?R-3.3`-;A7e.123?-.3b0?L-9,3d/1P.=@3W/Cj0/j,;85==+A9/c,4e,5e-,e,0G6[.,K/BO.AP,30//5Y-6S,/c,:I-87=1F3A129L-;b03a-=c0>f,?C9]--U-=Y-/i-:@9O/CM.1i,0G?a,5Q.4Y./]/2[09K6.a.1a-=S12Q,Q,S-6:<E0N,68>g/71-671/2971_-6+@T-D30O/-U04Y.9].-e-,W,<]/173d.?I9:7j,,HIT-;/3E-W.2_.3L.=h//HI;1[,,1024W3,_.<U-1K-0e-5g.4I/5=g,197A+Q,0B@50K--S,6i,7a,>]0@c,1530?//a,4<?75e,4[,Dg.-10B:/,].9]-.O-;U2=S.?a,[,T,O,8a,X,U,.C:9a--E;D=;11A;7B9II`,--EI73>E,+Q,Y,/190355G+03],-49a,9:;?;W,0.7Q,1-7;0S,5[,M,K2a,5cP6_X/87-1_-G+L,cL0iN,aa.U,,T.T,Z,,Y,2<.388D1>6:/6L,`,60P-+-0L,63>42^-+1AJM,A,477+-7H=L,],2-,;<5+96-0S,9/L,367.C,44.-::<@,<514j-^,V,2H+23404/13N-C-CI2=3<.85/9I;X-D/E95?.G5J/S,I9-,87;=1`,4j,X,/II-D149M,;L,.2E].3;8+5O,3:1134:V,184N-,>=A3F?11M-2W,1R.5/3O,9i,1N,.99Y-.3-41O,-`-+79S,5M,+M,:H?I7:571O,+-2M,5A8Y,/,5U,761=14/D45.2.b,<J9K-W,O-E@.99U,9A0E;J4<15=EAA/:3[-9d,0.959[,3>3G9_-/h,1M,=S,817F//5L,.-3?5K,,@1Y,7?@.35169a-3N-1e,=?=C/+555Q,487O-?,B?CA3->:<E7;+8519M,,=3M,449H5a-5U,D-=U,;C743K,7M-6J:<@-2i-_,9.46-:E1??9+<31/_,-;.,0H6C,0DU,S,e,8?-54[,6X,8h--_,618E,5574S-,G3+5K-:02^,-=4Q-,4<40M,;U/2c.JY,@S-<;++1O,>Q,25F9.4DP-Jf-:T1AV,9@.,1\\-7>71/L-/[.X,<0[,2O,<14BBED3:.652S,.Y,BO-6M,31509\\,1P,C.5;/17c0R,?9C+R,O,+;U.M,[,EK-2G422O,2+;EE.=T,?G[,+;b,GO08],J+2T-0R,@U,8?<S,0U-59S,i,109E,a0U,E6?3B3i-EW,+V,05.8876V,4S.0/7I7S,1Q-0O-?c,3?::2,6S,093,;Q,+G=\\,Q,[,;]1>Y,<Q/BY,B],4S,Q,P,-D=29B3N,142073;?1033M,P,/5;8-=7c-ES-]-Y/.W-8:V,V,L,Y,>36,J863J,^,M-JH<.DH6Z,P,H,5<^,4@/?5V.-76],6Q/4;119c-G=EY,C,=@A7AM,3a-1],J.V,Q,8U--`-5.;37A/@U,T.AV-4L-139>E[,],\\,S,H9O,Ea-?/E<;Q,,965>H>,4;488G4c.2Y,8W,+1/P,-<;\\.=DAa,3W,6S,/47R,+O-?i,,_-<e,Bg-+3.:8T,6.:1668/6CIE-->@BE2,7G/;7P,O,EG,5@7L,/N,?\\-;4979D=5A_7?3.Z-B-2c,8\\,=U.Gj,GN,/E3_,.f-=E5W,0Q,=L,//1U,,M0Ii2C^-+E3a/-I,D6g,100U/AS-8@81+?3,7j,A]0,1/Z,/5567Y.Q,c-9O/@b.<[14L-F_--I9g0,i,:40W,+7:4.S,7=@=+<@P-=K,<[,2\\,FP1V,,4R.Hd,.P,<J,L-L,O,/[,=]-/S1M,X-1Q,9_-+@.74[,0S,-51037.C::6A2,<@876A,F7?;-5?3B5O,1]-1Q10K,2H+,8_-<]009-83S,.I9>;17S-3O->U,3-4=.I9Y,0a-@J8G,94`,6c,03228N.?W-T,?5;4R,0=.S,H],89/=8M,5IA7EG=M-JK-.e-;a.J01I1D/?9O,-G6[,/<7-7B/a,;j,,,7G5K.1F;5/g5H+0`-/Z,4?.c/1X,@2+97H10412V,+.67.c,3W-K,[/4M,:P-6Y.:N,:c,5S,0K,:@.[,2e1;]04Y-F16<F30O-63J?6JB;-IA,IS,;M-1S28M-9?45<K-6?>e,-I?DIF-A9+;]0<53i/,g0L,U-D+d2h-H\\,3b,CL,,W,.7240j,7j-<K.9=662Y-7/@;2A075IL,-6:07+14-336G4/24.?8FH`.=/7>+.270T0Z,b,0J><//4J4+0^.R,:HB1@CD5j.6f,N,439M,Z-D2:F9D4+1B-B:0HR-b,6BG@;9O,4HL,/FG21H<68-85E?B,40-4F4BP,CZ,H8`,+X,@8D7T,F3`,@<3340JDN,`-`,8E4S-:CN,_/5c,;S,c,Q,372?Q,-99S,,g,M,S,Q,e.M-??U.G43G?63E_,C7S,073j,9N-4>T,9842:5F.R.d,P,27EP,.M,g,Z,6B9P/:D8.6d,P,Z,>V,L,2>_,07.+6V,-H4R,5N,<J1j,469S-3d,Ab,.7/j,9P,452D-.49+:2H5Z,2h,7H>J;V.+\\-4^.f,@J\\.`,h,`,f/V-+8Q,2i,-0^,G+1905K,1>6K,4P,DW,/Q,C-4><7+99-O,S,2I/e,T,W,>-086@1E:2DC:2<F<D^,1X,460f,:L,Z,N,\\,^,:L,T,X,^.f-DL,h-d,`,:`,7+GB8/78,R,R,F-3228H2JH,b,X-X,f,@4N,g,L,O-R.+j,5++2@Z,X,0.8D5>.+:>1/6442//9@>4/86<C=+/36+2AAE21;98=,M,@1A9C6138;2Q,:1:2@;F<@995L,-CGK,3D3;I,;P,942<C:4F-^,<b,L,<.,2J4.7Q,7.375L,++5;1+9=1GO,DI22L,/X,V,N-HFN,T,2<5:08F1:A:g,45@4@A8I-K,M,K,5c,BG/Q,28@1260D3b,@:+166,0<8.052,0.72`,V,<HS-N,Q,Z-,BK,8/8GD-06+T-CJ4W,-/4c,J9DH2P,FB-:2?/36S,7G@E0P,BC312.B63<2;44,30665B@.216<8,10:>+6>>6F8,.9022/=FD<@/96=/+P,F-18>+.<<0-8N,+:498FD4+0:03626/FX,`,022>1@66308<++:B311BC+;0,669>+BD4.52>B287.8B1@<N,.H<43:D90.6724:D+-5>I=O,D9+4F0+5>-6=2+-<6/.2F.D8.862H//:8HN,@@h,;HS,N,,80-i-f-7-],h,K,L.,N,5V,0520-V,:R,Z.f,:;.:832.5,+4<-?66:HAGN,60L,G?D+6T,>BH@,35.a,/971.5B1DCB3<0.1796=6:6+,O,L,Y,.0^,Q,^,,/],B3N,8,V-`,`.1N-Q,-5V,=>;N-<O,06=DQ,>I+W.R.=P,,X.M,V,?\\,008;-4L,227N/a--CP,Y,//4A<Q.8IFG0I:-R,c,21640-.O,Ge-240U,EM-:-.e-B_,.:8g,3+870M-253M,@,6O,@?/B4>>8:=3@N,<BF,C4<:+,C:</Q,<D8.CM.@W-65,C0BFI?277BA13H52829/?86/549,<DK,:E6U-DM,:8<.<G.O,,6</?64L,7BDL,4-5=:2.11A6J:60K,-B46:5,9243<81040M,.H4,43,22+/K,:;9:8>`,>8:1N,8BB>2/,4T,8.7:2.4;-T,JV,`,X.V-2L,J8H+>P,>5B68T,;N.4902=82V,BV,4V,52+b,L,.BV,18C4F1N,6862L,L,<H9JQ,:M,.K,9D2ER,g-\\,W-N,g.FO,0Q,4/@[,HW/3C,326,3+97,812I;a,0G6;312+K,=P,.5=4+-7;/R,/16:<9<:Bh,DL,1L.g-1594e,=?M,`,@`,?DK,C=L,:0;,0:5>,:?4O,H3+A:A>.A.V.222P,9J..2`,-Z-4Z,74502f,5F.85L-1F3>M->?P,-h-T,D7L,-L-Q,8?b,;>;Dg,61,;JK,0=J4N,A918-4HB0J/7F6/:8A.[,R.G85>[,L,4-9B.82-/4Y,V-.S,;O,;7=:,B1H4D4.3.06=+;@=,M,7U-0A1;3AM,W-i,9G;30V,/R,=N,O,L,O.DU,b,C4+6F^,HBFX,:-.5<@4N,1T,j,<FZ,d,4D^,j,,h-L,@>,Jd,Fh.P,V,N,T,+P,DR,6R-2R,L,P-6F/<Q,/E6?4g,<=51,S-JK-R,O,d,[.L-S,FQ,<e,/Y,P,S-N,IB1@M,152?h.[0N,-AK.8<@Z-6<h,_,V,e-0,0>9>/Be,L-+>=D3L,Y-V/Q,L,:,,27`,W-d,/F?J02-`,=^-Q-Z,AR,Q,d.=D1AAHi,BIT,Q,B5B3+;@?.;F+@^,L,S,/S-P-U,,c,E[,0a,GU.1O-;U,GI24J/V,285376F,2d,h,h-\\,\\.P-V.d.L/T-T,V-h,Z.^.P,d,B.6HL,84R,R,X-<6Dd-/<U,V,:J5H2FAZ,/^,U,@;>20106J7\\-4@3,-R-30.>5/-><V,P,Z,6./4Z,L,P.P,N,FL,\\,4/+4D2d,^,<312,T,;@?`,-Z,/.1A/6-T,6`,5+0@FJT.P,N,D6@;<370Z,JT.L-b,b-f.P/Z.Z-T,^,,:<N,/668,d,7R-+\\,BZ-0J>X,5-3:5:,0=:+,:251IP,e,=/7;0[,b,_-P,g-L-M-BQ,8c,472]-@a,,[.L-M.h,i.V,g,,U/=AM,O/EU,G;=E5O-`,K/AC-?N,e-L,a,],;R,267.K,D[,N/Q/A0F7>I5+61:K,=>7/8//7<+@Y,90AA/W,36?295H18=7130,K,8/G_,3U-:G112+077-.98+,2F50I:1-02,+9>7-BR,,23:08518804?1@:,,3,2>,-384N,O,2K,736.63=1@-:CF?j,1=5B6L/:B@V,.Z/j,Z-C9+4948\\,7H.O,,Z-+0.?,`,2R.T,X,;b,IT-K-J;f,],\\,=-CB/2A>=7+77<.,=5-834E:3+E2.8=D14M,006=24.A42+36/,=C1@-05E7`,6-5D3/76,@;A54160-_,A4i,7j,2@O,534,BU,B1C7Q,_,1a,Cg,+K-2I<C732,9[,8G6,:I8:5O-Q,W,O,W-62/7K-c,3W,?[,e,Q,S,U-c-Ec-O-M,Y,+A8=/Y,IU,1I[,W,Q.Y,O,_,EK-U,3-<S,DY-+G73<g,,K-O,I9C,C?g,Ca-/C7_,3i,+M,:Y-GG6?/,39,I8e,5c,A5,+6-3?,1F3.M,A76R,R,1BE:3BFN,R,H;JE,+6;39BQ-DK-/e.JM,h,S/JQ-T,U,3EE5C8S,7EK,CK-AO,,e,<+<72Q.:AFW,1c,4]/R,U-E79M,1B4G/13G2A/;68326?657A8_-3O,EW-U0??.a,459G4?CA+521T,@V,;L-R,d,4D5@A\\,=P,/8P,Z,2H5:ET,1640,/3N,../M,1;7j,./59-HK,5/+;f,?5C;>I1:-4;;561-5459=\\,0/M,O,EM,/G23-215-3+,2M-+85O-9X,7-=Q/2O-S,O-?c-.;15,,276[,,ADC1=6_-:O-5_,2U-I==/;@],L.Y,T-_,L,3@=@+<=P,7?3815/A4G1,7?G5.15?+P,?29Y,-.5a,90;T.8Z,@h,0^,L,=7.5B:7JGBW,3E,4@f,-B<R,0N,@H77A.7N-?U-M,.5R-+R,755F3_,075L,-<O,5<,<@+-344R,.N,V,P,41B4JJ0-94+.D8<0\\,02@-68.FB<ID9Jc,@08\\,1V,2:<N-R,/;M,?V,+:9Z,5>4>1B8@-3@A034R,7;8,4J=7>X,I-7>0,HY,`,40+5:/,472J4W,8],L,+FL,AH4IF@0F7GP-FA<>@O,6<>A1=N,M,==;+55Q-B+1;3Z,;f,22744DM,A-+3@,H?HY,F;.C9S-B5L,K,R.O,W,4^,O,d,3^,U,./A-J?2K,<9:-FJ@S,;545D+f,@.6?<<:5JU-T,Gb,M,FS,>K-,:DO/`,K,F2D<36AH/85:,DX,Q,B/BN,60DHHD19Q,?3-7L,O-Z,;+947F.33F1>GR,+h-M-H1+5T,G>i,d-K,\\,N,Z,6V,JF2X,5@9@.T,9^,D8@=N,4218T-T,N-8>:70>0d,P-1HE>X,F<L,14P,.@6HP,Z/.>8H.8>:0D5@G5=6.HGh,<Z,3D07E.K-9+41D0,991;A@@@/1M,M,],5S,.g,2/1705772++A8,19>5/9a,917O,5S,6Y-1_-:g,3O,451c,2K,9;K-736,5c,M,L,8ID;5-2O,R,7>C/527E+Z,1/5@-+3L.7B9A383?-H/+5K.?M,>;3G.11M,,65,C:K,Q,+3>i,0O,5<//7Y-E75+K,77U.I],,\\,5a,.<37-:713GC?S,=-I?]-5C4215=E-C+7:55563IQ,,O,<^,C.?:-?;<;.S,J7-K-K,09;?./?2-@>J-AC_,/M,EU,5661>::+BU,666F,2@<,30F:/86:9,/6=248a,4=//08<O,.U-M,I.E:=+9@U,6,7R,/2;O,6_.AC=W,5a,3U,4>/EBO,+G;3=Y,7GM,0<FBQ,,/M,6A,_,W,g,a,5Y,R,C2Y,=.M,9O,D.@1<=73:3/=c,=O-//1e/855+9=075E+95i,2/1H9T,+D7453,-34/h.<-966D-/2<.\\/<F659<7F63AT-9.C3Q,1-@E1=:ACE7+27],1.3=9O-Ci,],Y,/./5/251?T,7.7L.0V,34<V,6-46/56F>E@J<<>T/V,<67+,0>2<1-83.T,2;::@16<-.43b,E4?/Q,@,0;.9<U0WP.gh-^,@L,.0:N,6-68-b,@41/46>:D0/:8,8Q,@5L,7?6`,;@Q-N-U,^,Y,>78^,0:P,/:8>6/0V,9Z,M-:_,P,_,6M/?3+80=,4S-/K-4=B3601AA,21-;J1-88=0A9S,98I+;4K,-.5C--7R,I@Q,\\,44:-L,BW,3c,V,3<=@--=HY,P,959S-0L,CEG].+D9AS,.=17:?F-@4f,=";var Ir=new Map,ka=(r,e)=>(Ir.set(r,e),r),Kr=[];function Ea(r,e,t){let a=new ut(null,e,t);return Kr.push({name:r,texture:a}),a}var Wr="",Zi=r=>{Wr=r};typeof self<"u"&&!("document"in self)&&self.addEventListener("message",r=>{let e=Ir.get(r.data);if(!e)throw Error("No pattern "+r.data);let t=e();self.postMessage([r.data,t],{transfer:[t.buffer]})});async function or(){let r=Kr;Kr=[];let e=(t,a)=>{for(let o of r)o.name===t&&!o.texture.image.data&&(o.texture.image.data=a,o.texture.needsUpdate=!0)};if(typeof Worker<"u"&&Wr)try{let t=new Worker(Wr,{type:"module"});try{await new Promise((a,o)=>{let l=r.length;t.onmessage=i=>{e(...i.data),--l||a()},t.onerror=i=>{i.preventDefault(),o(Error("No second thread"))};for(let i of r)t.postMessage(i.name)})}finally{t.terminate()}}catch{}for(let t of r)t.texture.image.data||(await new Promise(a=>setTimeout(a)),e(t.name,Ir.get(t.name)()))}var xn=ka("curtain",()=>{let a=new Uint8ClampedArray(2097152),o=41077,l=()=>(o=Math.imul(o,1664525)+1013904223>>>0)/4294967296;function i(u,f,h,T=new Float32Array(524288)){let k=Float32Array.from({length:u*(f+1)},l),_=L=>L*L*L*(L*(L*6-15)+10),b=new Int32Array(1024),v=new Int32Array(1024),A=new Float32Array(1024);for(let L=0;L<1024;L++){let z=L*u/1024,y=Math.floor(z);b[L]=y,v[L]=(y+1)%u,A[L]=_(z-y)}for(let L=0,z=0;L<512;L++){let y=L*f/512,S=Math.floor(y),P=_(y-S),R=S*u,E=Math.min(f,S+1)*u;for(let B=0;B<1024;B++,z++){let C=b[B],V=v[B],H=A[B];T[z]+=h*((k[R+C]*(1-H)+k[R+V]*H)*(1-P)+(k[E+C]*(1-H)+k[E+V]*H)*P-.5)}}return T}let c=i(3,2,.42);i(6,4,.3,c),i(13,8,.105,c),i(31,17,.03,c);for(let u=0,f=0;u<512;u++)for(let h=0;h<1024;h++,f++)c[f]+=u/512-.5;let n=i(9,3,1),g=i(26,5,1),d=i(420,6,.65,i(170,5,.6)),m=i(7,3,1,i(17,4,.5)),x=4.5,s=2.15;for(let u=0,f=0;u<512;u++)for(let h=0;h<1024;h++,f++){let T=u*1024,k=(c[T+(h+1)%1024]-c[T+(h+1024-1)%1024])/(2*x),_=(c[Math.min(511,u+1)*1024+h]-c[Math.max(0,u-1)*1024+h])/(2*s),b=Math.sqrt(k*k+_*_)+22e-5,v=c[f]/b,A=0;if(v>-60&&v<90)for(let y=0;y<5;y++){let S=(y-1.6)*13+16*n[f]*Math.sin(y*2.1+1)+9*g[f]*Math.cos(y*3.7),P=y===1?5.2:3.6+y*.5,R=(v-S)/P;if(R>3||R<-3)continue;let E=(y===1?1:.62)*Math.max(0,Math.min(1,.55+1.5*(y===1?m[f]*.4+.3:g[f]*Math.cos(y*5.1)+n[f]*Math.sin(y*2.9))));A=Math.max(A,E*Math.exp(-R*R))}let L=(v+150+40*n[f])/9;L>-3&&L<3&&(A=Math.max(A,.34*Math.exp(-L*L)*Math.max(0,.6+m[f]))),a[f*4]=255*A,a[f*4+1]=255*Math.max(0,Math.min(1,.5+1.35*d[f]));let z=Math.exp(-Math.abs(v)/110);a[f*4+2]=255*(.8*z*z*z+.2*z),a[f*4+3]=255*Math.max(0,Math.min(1,.55+1.1*m[f]))}return new Uint8Array(a.buffer)});function Ji(){let r=Ea(xn,1024,512);return r.wrapS=at,r.minFilter=Ve,r.magFilter=oe,r.anisotropy=16,r.generateMipmaps=!0,r}var $i=`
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
`;var es=`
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
`;var wn=ka("lamps",()=>{let t=new Uint8Array(4194304),a=70921,o=()=>(a=Math.imul(a,1664525)+1013904223>>>0)/4294967296;function l(n,g,d,m,x){let s=Math.ceil(n-d-.5),u=Math.floor(n+d+.5),f=Math.floor(g+d+.5);for(let h=Math.ceil(g-d-.5);h<=f;h++)for(let T=s;T<=u;T++){let k=d+.5-Math.sqrt((T-n)*(T-n)+(h-g)*(h-g));if(k<=0)continue;let _=m*(k<1?k:1),b=((h&1023)*1024+(T&1023))*4+x;_>t[b]&&(t[b]=_)}}function i(n,g,d,m,x,s,u,f){let h=1024/n,T=new Float32Array(n*n),k=new Float32Array(n*n);for(let _=0;_<n*n;_++)T[_]=(_%n+.5+g*(o()-.5))*h,k[_]=(Math.floor(_/n)+.5+g*(o()-.5))*h;for(let _=0;_<n;_++)for(let b=0;b<n;b++)for(let v=0;v<3;v++){let A=v===1?0:1,L=v===0?0:1;if(o()>(v===2?d*.16:d))continue;let z=_*n+b,y=(_+L)%n*n+(b+A)%n,S=T[z],P=k[z],R=T[y]+(b+A>=n?1024:0),E=k[y]+(_+L>=n?1024:0),B=u*h*(o()-.5),C=u*h*(o()-.5),V=255*(x+(s-x)*o()),H=Math.ceil(Math.hypot(R-S,E-P)*1.15);for(let q=0;q<=H;q++){let Z=q/H,lt=4*Z*(1-Z);l(S+(R-S)*Z+B*lt,P+(E-P)*Z+C*lt,m*.5,V,f)}}}function c(n,g,d,m,x,s,u){for(let f=0;f<n;f++){let h=o()**s;l(o()*1024,o()*1024,g+(d-g)*h**3,255*(m+(x-m)*h),u)}}i(128,.62,.66,.62,.1,.34,.12,0),i(58,.72,.82,.95,.3,.7,.2,0),c(6e4,.42,1.45,.12,1,1.8,0),i(44,.95,.62,.58,.2,.74,.42,1),i(19,.95,.8,.75,.5,.92,.46,1),c(5200,.5,1.35,.25,1,1.2,1),c(9e3,4,11,0,1,1,2);for(let n=0;n<128;n++){let g=n*8,d=n%4===0,m=255*(d?.8:.22+.34*o()),x=d?.62:.35;for(let s=0;s<1024;s++)!d&&(s>>5)%3===(n*7+(s>>7))%5||(l(s,g,x,m,3),l(g,s,x,m,3))}return c(26e3,.45,1.5,.12,1,1.7,3),t});function ts(){let r=Ea(wn,1024,1024);return r.wrapS=r.wrapT=at,r.minFilter=Ve,r.magFilter=oe,r.anisotropy=8,r.generateMipmaps=!0,r}var as={med:[.44,0,0],alps:[.52,0,0],cuba:[.4,0,1],japan:[.56,.8,.25],red:[.26,.05,.35],india:[.42,.1,0],africa:[.3,0,.4],australia:[.42,0,.9],north:[.6,0,0]},os=`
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
`;var rs=`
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
`;var is=`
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
`;var ss=64,rr=40,ns=4,na=240;function bn(){let r=new Float32Array(na*16*2*4),e=new Float32Array(16),t=new Float32Array(16),a=30211,o=()=>(a=Math.imul(a,1664525)+1013904223>>>0)/4294967296,l=c=>(o()*2-1)*c;for(let c=0;c<16;c++){let n=0,g=(s,u,f,h,T,k)=>{if(n>=na)return;let _=(c*2*na+n)*4,b=_+na*4;r.set([s,u,f,0],_),r.set([h,T,k,0],b),n++},d=(s,u,f,h,T)=>{g(s,u,f,h,h*(.9+o()*.35),h);for(let k=0;k<T;k++){let _=o()*6.283,b=-.25+o()*1.2,v=Math.sqrt(Math.max(0,1-Math.min(1,b)**2)),A=h*(.26+.36*o()),L=h*(.74+.24*o());g(s+Math.cos(_)*v*L,u+Math.min(1,b)*L*1.08,f+Math.sin(_)*v*L,A,A*(.85+.3*o()),A)}};if(c>=14){let s=c===14?3:4,u=.05+l(.06);for(let f=0;f<s;f++){let h=f/(s-1),T=.84-.3*h+l(.07);g(u*f+l(.04),.22+.17*f,l(.04),T,.115-.014*f,T*(.34+.06*f))}}else{let s=c>=12,u=s?.35:c/11,f=.56+o()*.24,h=f*(.5+o()*.38),T=l(.5),k=5+Math.floor(o()*5);for(let L=0;L<k;L++){let z=o()*6.283,y=Math.sqrt(o())*.8;g(Math.cos(z)*y*f+T*Math.sin(z)*y*h,.06+o()*.05,Math.sin(z)*y*h,.17+o()*.2,.075+o()*.06,.14+o()*.15)}let _=s?7:5+Math.floor(o()*3+u*5),b=s?.13:.09+.33*u+l(.04),v=l(.4)*f,A=l(.4)*h;for(let L=0;L<_;L++){let z=o()*6.283,y=L?.25+.75*Math.sqrt(o()):0,S=L?v*(1-y)+Math.cos(z)*y*f*.86:v,P=L?A*(1-y)+Math.sin(z)*y*h*.86:A,R=L?(1-.72*y)*(.55+.55*o()):1,E=(.165+.08*R+.11*u*R)*(s?.62:.88+.3*o()),B=b*R,C=1+Math.floor(B/(E*1.05));for(let V=0;V<=C;V++){let H=V/C;d(S+.12*B*H+l(.05),.07+B*H,P+l(.05),E*(1.3-.42*H+l(.1)),V===C?10:6)}}for(let L=0;L<(s?26:9);L++){let z=o()*6.283,y=.85+o()*.35,S=.028+o()*.055;g(Math.cos(z)*y*f,.05+o()*(s?.34:.13),Math.sin(z)*y*h,S*1.3,S*.8,S)}}let m=.01;for(let s=0;s<n;s++){let u=(c*2*na+s)*4,f=u+na*4;m=Math.max(m,Math.abs(r[u])+r[f],Math.abs(r[u+2])+r[f+2],(r[u+1]+r[f+1])/.92)}let x=Math.min(c>=14?1:1.25,.86/m);for(let s=0;s<n*4;s++)r[c*2*na*4+s]*=x,r[(c*2*na+na)*4+s]*=x;e[c]=n;for(let s=0;s<n;s++){let u=(c*2*na+s)*4,f=u+na*4;t[c]=Math.max(t[c],r[u+1]+r[f+1])}t[c]=Math.min(1,t[c]+.07)}let i=new ut(r,na,32,St,Eo);return i.needsUpdate=!0,{t:i,count:e,crown:t}}var yn=`precision highp float;precision highp int;precision highp sampler3D;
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
}`,ls=`
uniform highp sampler3D library;
float formAt(vec3 p,float form,float lod){
vec2 cell=vec2(mod(form,4.),floor(form*.25));
vec3 at=vec3((cell+clamp(p.xy*.5+.5,.03,.97))*.25,clamp(p.z*.8,.0125,.9875));
return textureLod(library,at,min(lod,2.5)).r*.5-.25;
}
`;function cs(r,e,t,a,o){let{t:l,count:i,crown:c}=bn(),n=new Yo(ss*ns,ss*ns,rr,{format:Gt,depthBuffer:!1});n.texture.minFilter=Ve,n.texture.magFilter=oe;let g=new mt({glslVersion:ft,uniforms:{layer:{value:0},lumps:{value:l},count:{value:i},puff:{value:o}},depthTest:!1,depthWrite:!1,blending:tt,vertexShader:"in vec3 position;in vec2 uv;out vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:yn});t.material=g;for(let d=0;d<rr;d++)g.uniforms.layer.value=(d+.5)/rr,n.texture.generateMipmaps=d===rr-1,r.setRenderTarget(n,d),r.render(e,a);return g.dispose(),l.dispose(),{library:n.texture,crown:c}}var jr=class{on=!1;log=["script "+(performance.now()/1e3).toFixed(1)];note(e){this.log.push(e+" "+(performance.now()/1e3).toFixed(1))}free=[];open=[];sums={};ext=null;gl;start(e){this.gl=e,this.ext=e.getExtension("EXT_disjoint_timer_query_webgl2"),this.on=!!this.ext,this.sums={}}run(e,t){if(!this.on||!this.gl||!this.ext){t();return}let a=this.gl,o=this.free.pop()??a.createQuery();a.beginQuery(this.ext.TIME_ELAPSED_EXT,o),t(),a.endQuery(this.ext.TIME_ELAPSED_EXT),this.open.push({name:e,query:o})}read(e){let t=this.gl;if(t)for(;this.open.length&&t.getQueryParameter(this.open[0].query,t.QUERY_RESULT_AVAILABLE);){let{name:a,query:o}=this.open.shift(),l=this.sums[a]??=[0,0];l[0]+=t.getQueryParameter(o,t.QUERY_RESULT)/1e6,l[1]++,this.free.push(o)}return{left:this.open.length,ms:Object.fromEntries(Object.entries(this.sums).map(([a,o])=>[a,o[0]/e]))}}},qa=new jr;var lr=`float turning(float r,float rm){
if(r<rm)return mix(.62,1.,r/rm);
float x=pow(rm/r,1.35);
return sqrt(x*exp(1.-x))*rm/r;
}
`,ds=`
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
`,fs=ls+ds+`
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
${lr}// The finest lumps on a hurricane, carried round by the same wind as the map.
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
`,us=ds+`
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
`,Tn=`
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
}`,hs=`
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
`,Mn=hs+`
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
}`,qo=1536,ms=12,kn=`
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
}`,_n=`
uniform sampler2D cap;
void main(){
vec2 v=vec2(-1.,40.);ivec2 from=ivec2(gl_FragCoord.xy)*12;
for(int j=0;j<12;j++)for(int i=0;i<12;i++){vec2 c=texelFetch(cap,from+ivec2(i,j),0).rg;v=vec2(max(v.x,c.x),min(v.y,c.y));}
gl_FragColor=vec4(v,0.,1.);
}`,An=hs+`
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
}`,Ln=`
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
}`,Sn=`precision highp float;precision highp int;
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
}`,ps={mixed:[.6,1,.3,.5],real:[.3,0,.22,.09],towers:[.3,1,.25,.09],flowing:[1,0,1,1]},vs={mixed:[1,3.6,1],real:[0,1,0],towers:[0,1,0],flowing:[0,1,0]},Fn={cumulus:[1,.5,0,.12,0,0],layers:[.45,1,0,.25,0,0],storm:[.62,.1,.66,.3,0,0],high:[.35,.2,0,1,0,0],fog:[0,0,0,.45,1,0],front:[.95,.55,0,.35,0,1],sea:[.95,.35,0,.1,0,0],world:[.9,.45,.34,.42,0,0]};function gs(r,e,t){if(r!=="natural")return Fn[r];let a=e/60,o=(i,c)=>Math.exp(-((((a-i+36)%24-12)/c)**2)),l=t==="june"?1:t==="september"?.6:t==="march"?.45:.15;return[.62+.3*l*o(15,5)+.08*l,.55*(1-.55*l)+.25*o(5,4),.6*Math.max(0,l-.5)*2*o(17.5,2.6),.55,t==="june"?0:.95*o(7,3.2),0]}var ir=[12,4,16,12,14,5,1],zn=ir.reduce((r,e)=>r+e),Hr=["map","alps","sea","lap"],sr=(r,e)=>r.replace("uniform float close,rise3d,ocean;",`uniform float rise3d;${e==="lap"?`
#define LAP`:""}
#define close ${e==="map"?"0.":"1."}
#define ocean ${e==="sea"?"1.":"0."}`),nr=class{constructor(e,t,a,o,l){this.cover=l;this.uniforms=Object.assign(e,{weather:{value:this.maps[0].weather.texture},weatherFar:{value:this.maps[0].far.texture},farBox:{value:new Me(0,0,1,1)},shadeFar:{value:new Me(0,0,1,1)},shadeMid:{value:new Me(0,0,1,1)},sunShip:{value:new pe},shadeShip:{value:new pe},shades:{value:this.maps[0].shades.texture},sheet:{value:this.sheets[0].texture},history:{value:this.sheets[1].texture},jitter:{value:new pe},beat:{value:0},skyBox:{value:new Me(0,0,1,1)},shadeBox:{value:new Me(0,0,1,1)},skyMix:{value:new Me},mist:{value:0},frontal:{value:0},pulse:{value:0},mapPulse:{value:0},rays:{value:1},quarters:{value:this.quarters.texture},past:{value:new ne},shift:{value:new ne},phases:{value:new Me},eyeAt:{value:new K},flat_:{value:new Me},look:{value:new Me(.65,.9,.55,.5)},build:{value:new K(1,2.6,1)},roof:{value:12.5},veils:{value:.55},veilmap:{value:null},tempests:{value:null},eyes:{value:[new Me(0,0,45,2.2),new Me(0,0,24,2.2)]},breeze:{value:new pe},sunPatch:{value:new Me(0,0,1,0)},shadeSun:{value:new Me(0,0,1,0)},puff:{value:null},library:{value:null},crown:{value:new Float32Array(16)},cap:{value:null},capFar:{value:null},capBox:{value:new Me(0,0,1,1)}});let i=Object.assign({},this.uniforms,o),c=d=>d==="lap"?i:this.uniforms,n=(d,m)=>new Ye({uniforms:c(m),depthTest:!1,depthWrite:!1,blending:tt,vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:sr(t+fs+d,m)}),g=d=>({weather:n(Tn,d),cap:n(kn,d),capFar:n(_n,d),shade:n(Mn,d),join:n(Ln,d),cloud:new Ye({uniforms:c(d),side:Wo,depthWrite:!1,blending:tt,vertexShader:a,fragmentShader:sr(t+fs+An,d)})});this.passes={alps:g("alps"),sea:g("sea"),lap:g("lap")},this.page=new me(new kt(2,2),this.passes.alps.weather),this.page.frustumCulled=!1,this.plain=this.page.geometry,this.flat.add(this.page),this.box=new me(new ho(2,2,2),this.passes.alps.cloud),this.box.frustumCulled=!1,this.view.add(this.box)}cover;uniforms;maps=[0,1].map(()=>({weather:new Ee(1536,1536,{depthBuffer:!1,generateMipmaps:!0,minFilter:Ve,magFilter:oe}),far:new Ee(1024,1024,{depthBuffer:!1,generateMipmaps:!0,minFilter:Ve,magFilter:oe}),shades:new Ee(4608,1536,{depthBuffer:!1,minFilter:oe,magFilter:oe}),cap:new Ee(qo,qo,{type:ot,format:jo,depthBuffer:!1,minFilter:We,magFilter:We}),capFar:new Ee(qo/ms,qo/ms,{type:ot,format:jo,depthBuffer:!1,minFilter:We,magFilter:We})}));job;sheets=[0,1].map(()=>new Ee(4,4,{type:ot,depthBuffer:!1,minFilter:oe,magFilter:oe}));quarters=new Ee(4,4,{type:ot,minFilter:We,magFilter:We});last=[];past=new ne;get place(){return this.past}seenFrom=0;time=0;count=0;outline;flat=new we;view=new we;page;plain;passes;camera=new vt;ready=!1;box;drawn="";share=1;most=525e3;seen=[];noise(e){let a=new Yo(96,96,96,{format:jo,depthBuffer:!1}),o=a.texture;o.wrapS=o.wrapT=o.wrapR=at,o.minFilter=Ve,o.magFilter=oe;let l=new mt({glslVersion:ft,uniforms:{layer:{value:0}},depthTest:!1,depthWrite:!1,blending:tt,vertexShader:"in vec3 position;in vec2 uv;out vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:Sn});this.page.material=l;for(let n=0;n<96;n++)l.uniforms.layer.value=(n+.5)/96,o.generateMipmaps=n===95,e.setRenderTarget(a,n),e.render(this.flat,this.camera);l.dispose(),this.uniforms.puff.value=o;let{library:i,crown:c}=cs(e,this.flat,this.page,this.camera,o);this.uniforms.library.value=i,this.uniforms.crown.value=c}draw(e,t,a,o,l,i,c=!1){let n=this.uniforms,g=e.getRenderTarget(),d=e.autoClear;this.ready||(this.noise(e),this.ready=!0);let m=n.region.value.x-n.patchAt.value.x,x=n.region.value.y,s=n.patchAt.value.y,u=Math.cos(x),f=Math.sin(s)*Math.sin(x)+Math.cos(s)*u*Math.cos(m),h=n.lap.value?"lap":n.ocean.value?"sea":"alps",T=h==="lap",k=T?n.lane.value:6371*u*Math.sin(m)/f,_=T?0:6371*(Math.cos(s)*Math.sin(x)-Math.sin(s)*u*Math.cos(m))/f,b=(n.R.value-1)*6371,v=(ke,Ie,ye,F,Ge)=>{let _e=32*ye/Ge,ve=32*F/Ge;ke.set(Math.round(k/_e)*_e,Math.round((_+Ie)/ve)*ve,ye,F)},A=Math.pow(2,Math.ceil(Math.max(0,Math.log2(b/100)*.55-.02)*2)/2),L=n.sun.value,z=Math.acos(1/n.R.value)+.355,y=L.y*Math.cos(z)+L.z*Math.sin(z),S=L.y*Math.sin(z)-L.z*Math.cos(z);n.sunPatch.value.set(L.x,S,y,0),n.sunShip.value.set(k,_);let P=n.opacity.value>0,R=n.skyMix.value,E=n.breeze.value,B=y<.3?600:260,C=[k%40030/3,_/3,Math.log(b)*60,L.x*900,S*900,y*900,E.x*6,E.y*6,R.x*90,R.y*90,R.z*90,n.frontal.value*90,n.mist.value*90,n.opacity.value*200,n.ocean.value,n.pulse.value*n.ocean.value*8,n.look.value.x*99,n.look.value.y*99,n.look.value.w*99,n.veils.value*120,n.build.value.x*99,n.build.value.y*9],V=[T?3/40:3/14,3/14,1,B/900,B/900,B/900],H=C.map((ke,Ie)=>ke*(V[Ie]??1)),q=this.seen.length!==H.length||H.some((ke,Ie)=>Math.abs(ke-this.seen[Ie])>=1),Z=!i;if(P){let ke=n.ocean.value,Ie=ke?2048:1536,ye=new Me,F=new Me,Ge=new Me,_e=new Me,ve=new Me,Qe=new Me,de=Math.acos(1/n.R.value),gt=T?2500:Math.min(7e3,Math.max(2600,6371*Math.tan(de)*1.35+500));v(Ge,0,gt,gt,1024),v(_e,0,Math.min(gt,6371*de*1.15+260),Math.min(gt,6371*de*1.15+260),1536),v(ye,430,Math.min(ke?1700:1100,640*A),Math.min(ke?1600:1e3,640*A),Ie),v(Qe,300,Math.min(780,430*A),Math.min(780,430*A),qo),v(F,(ke?290:190)*A,Math.min(ke?1e3:620,(ke?420:250)*A),Math.min(ke?900:560,(ke?370:225)*A),1536),v(ve,(ke?420:380)*A,F.z*2.7,F.w*2.7,1536);let Ft=n.skyBox.value,_t=h!==this.drawn||Math.hypot(Ft.x-ye.x,Ft.y-ye.y)>.12*ye.z||Math.abs(Math.log(Ft.z/ye.z))>.12;Z||=_t,q&&(Z||!this.job)&&(this.seen=H,this.job={step:0,kind:h,held:{capBox:Qe,skyBox:ye,farBox:Ge,shadeBox:F,shadeMid:ve,shadeFar:_e,sunPatch:n.sunPatch.value.clone(),sunShip:n.sunShip.value.clone(),breeze:E.clone(),pulse:n.pulse.value}},this.maps[1].weather.width!==Ie&&this.maps[1].weather.setSize(Ie,Ie)),this.job&&qa.run("weather maps",()=>{do this.strip(e);while(Z&&this.job)})}e.autoClear=!1;let lt=e.getDrawingBufferSize(new pe),U=lt.x,te=lt.y,re=Math.max(1,Math.sqrt(U*te/(this.most*(c?2:this.share)))),ht=Math.max(2,Math.ceil(U/re)),Tt=Math.max(2,Math.ceil(te/re));if(this.sheets[0].width!==U||this.sheets[0].height!==te){for(let ke of this.sheets)ke.setSize(U,te);Z=!0}if((this.quarters.width!==ht||this.quarters.height!==Tt)&&this.quarters.setSize(ht,Tt),(this.last.length!==C.length||C.some((ke,Ie)=>Math.abs(ke-this.last[Ie])>12))&&(Z=!0),this.last=C,P){let ke=Math.cos(z),Ie=Math.sin(z),ye=Math.sin(-m),F=Math.cos(-m),Ge=Math.sin(s),_e=Math.cos(s),ve=Math.sin(x),Qe=Math.cos(x),de=(ma,Oe,Sa)=>new K(ma,Oe*Ie+Sa*ke,-Oe*ke+Sa*Ie),gt=T?de(0,0,1):de(_e*ye,Qe*Ge-ve*_e*F,ve*Ge+Qe*_e*F),Ft=T?new K(1,0,0):de(F,ve*ye,-Qe*ye),_t=new K().crossVectors(gt,Ft),Ne=de(0,0,n.R.value);o.updateMatrixWorld(),a.updateMatrixWorld();let pa=new ne().extractRotation(a.matrixWorldInverse).multiply(new ne().extractRotation(o.matrixWorld)).clone().multiply(new ne().makeBasis(Ft,_t,gt)),ca=new K(Ne.dot(Ft),Ne.dot(_t),Ne.dot(gt)),_a=a.projectionMatrix.clone();n.eyeAt.value.copy(ca);let Je=_a.clone().multiply(pa);n.shift.value.copy(pa).transpose().multiply(a.projectionMatrixInverse),Je.multiply(new ne().makeTranslation(-ca.x,-ca.y,-ca.z)),this.outline||(this.outline=new Ye({vertexShader:"attribute vec3 offset;void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position+offset,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(0.,0.,0.,-1.);}",side:et}),Object.assign(this.outline.defaultAttributeValues,{offset:[0,0,0]}));let ct=l.map(ma=>ma.visible),At=t.overrideMaterial;this.box.quaternion.copy(o.quaternion);let Dt=this.passes[h];this.box.material=Dt.cloud;let Qt=this.quarters;Z&&(this.count=0);let ro=this.count++,Aa=(.5+ro*.7548776662466927)%1-.5,La=(.5+ro*.5698402909980532)%1-.5;n.jitter.value.set(Aa,La),n.beat.value=this.count*.61803%1,n.rays.value=re;let $e=ht*re/U,Ua=Tt*re/te,xt=a.projectionMatrix.elements;xt[0]/=$e,xt[4]/=$e,xt[8]=(xt[8]-1)/$e+1,xt[1]/=Ua,xt[5]/=Ua,xt[9]=(xt[9]-1)/Ua+1,xt[8]+=Aa*2/ht,xt[9]+=La*2/Tt;for(let ma of l)ma.visible=!1;o.visible=!1,t.overrideMaterial=this.outline,e.setRenderTarget(Qt),e.clear(),this.cover.block(e),e.render(t,a),e.getContext().clearBufferfv(6144,0,[0,0,0,-1]),t.overrideMaterial=At,l.forEach((ma,Oe)=>{ma.visible=ct[Oe]}),o.visible=!0,qa.run("clouds",()=>e.render(this.view,a)),n.phases.value.set(re,Z?1:0,n.pulse.value-this.time,ro<re*re*1.4?.95:Math.min(.85,.16+.05*re*re)),a.projectionMatrix.copy(_a);let fa=T?k/6371-this.seenFrom:0,Yt=Math.cos(fa),Na=Math.sin(fa);n.past.value.copy(this.past).multiply(new ne().set(Yt,0,Na,0,0,1,0,0,-Na,0,Yt,0,0,0,0,1)),this.past.copy(Je),this.time=n.pulse.value,this.seenFrom=T?k/6371:0,n.flat_.value.set(U,te,n.ocean.value?14:3,0),this.page.material=Dt.join,this.sheets.reverse(),n.sheet.value=this.sheets[0].texture,n.history.value=this.sheets[1].texture,e.setRenderTarget(this.sheets[0]),this.cover.on&&(this.page.geometry=this.cover.frame),qa.run("cloud picture",()=>e.render(this.flat,this.camera)),this.page.geometry=this.plain,this.cover.wipe(e)}else e.setRenderTarget(this.sheets[0]),e.getContext().clearBufferfv(6144,0,[0,0,0,0]);e.autoClear=d,e.setRenderTarget(g)}strip(e){let t=this.job,a=this.uniforms,o=this.maps[1],l=0,i=t.step;for(;i>=ir[l];)i-=ir[l++];let c=l>1,n=l>4,g=ir[l],d=l===6?o.capFar:n?o.cap:c?o.shades:l?o.far:o.weather,m={...t.held};l===1&&(m.skyBox=m.farBox),l===3&&(m.shadeBox=m.shadeFar),l===4&&(m.shadeBox=m.shadeMid);let x=Object.entries(m).map(([v,A])=>{let L=a[v].value;return a[v].value=A,[v,L]}),s=[a.weather.value,a.weatherFar.value],u=e.autoClear,f=a.cap.value;c&&(a.weather.value=o.weather.texture,a.weatherFar.value=o.far.texture),l===6&&(a.cap.value=o.cap.texture);let h=Math.round(d.height*i/g),T=Math.round(d.height*(i+1)/g),k=c&&!n?d.width/3:d.width,_=l===3?k*2:l===4?k:0;d.viewport.set(_,0,k,d.height),d.scissorTest=!0,d.scissor.set(_,h,k,T-h),c||(d.texture.generateMipmaps=i===g-1),e.autoClear=!1;let b=this.passes[t.kind];this.page.material=l===6?b.capFar:n?b.cap:c?b.shade:b.weather,e.setRenderTarget(d),e.render(this.flat,this.camera),e.autoClear=u,[a.weather.value,a.weatherFar.value]=s,a.cap.value=f;for(let[v,A]of x)a[v].value=A;++t.step<zn||(this.maps.reverse(),a.weather.value=o.weather.texture,a.weatherFar.value=o.far.texture,a.shades.value=o.shades.texture,a.cap.value=o.cap.texture,a.capFar.value=o.capFar.texture,a.capBox.value=t.held.capBox,a.skyBox.value=t.held.skyBox,a.farBox.value=t.held.farBox,a.shadeBox.value=t.held.shadeBox,a.shadeFar.value=t.held.shadeFar,a.shadeMid.value=t.held.shadeMid,a.shadeSun.value.copy(t.held.sunPatch),a.shadeShip.value.copy(t.held.sunShip),a.mapPulse.value=t.held.pulse,this.drawn=t.kind,this.job=void 0)}prepare(e,t){let a=e.getRenderTarget(),o=[],l=this.passes[t];for(let[i,c]of[["weather",this.maps[0].weather],["cap",this.maps[0].cap],["capFar",this.maps[0].capFar],["shade",this.maps[0].shades],["join",this.sheets[0]],["cloud",this.quarters]]){let n=new we,g=new me(i==="cloud"?this.box.geometry:this.page.geometry,l[i]);g.frustumCulled=!1,n.add(g),e.setRenderTarget(c),o.push(e.compileAsync(n,this.camera).then(()=>qa.note(i)))}return e.setRenderTarget(a),Promise.all(o)}warm(e){let t=e.getRenderTarget(),a=new we;for(let o of Object.values(this.passes))for(let l of Object.values(o)){if(o.cloud===this.box.material)break;let i=new me(this.page.geometry,l);i.frustumCulled=!1,a.add(i)}e.setRenderTarget(this.quarters),e.compileAsync(a,this.camera).catch(()=>{}),e.setRenderTarget(t)}read(e){let t=this.maps[0].weather,{width:a,height:o}=t,l=new Uint8Array(a*o*4);return e.readRenderTargetPixels(t,0,0,a,o,l),{width:a,height:o,data:l}}};var Pn=16,Cn=`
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
}`,cr=class{constructor(e,t,a){this.u=e;this.cover=a;Object.assign(this.outline.defaultAttributeValues,{offset:[0,0,0]}),e.nudge={value:new pe},e.sparse={value:new pe(1,1)},this.mix=new Ye({depthTest:!1,depthWrite:!1,blending:tt,uniforms:{now:{value:this.now.texture},was:{value:null},aim:{value:new ne},back:{value:new ne},backSky:{value:new ne},ground_:{value:new Qo},eyes:e.eyes,up:{value:new K},windStep:{value:new K},nudge:e.nudge,grid:{value:new pe(1,1)},R:e.R,lift:{value:0},share:{value:.1},stormTime:{value:0},fresh:{value:1},steady:{value:0}},vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:Cn.replace("TURNING",t)});let o=new me(new kt(2,2),this.mix);o.frustumCulled=!1,this.flat.add(o),this.page=o,this.plain=o.geometry,this.box=new me(new ho(2,2,2)),this.box.frustumCulled=!1,this.view.add(this.box)}u;cover;now=new Ee(4,4,{type:ot,minFilter:We,magFilter:We});kept=[0,1].map(()=>new Ee(4,4,{type:ot,depthBuffer:!1,minFilter:oe,magFilter:oe}));outline=new Ye({vertexShader:"attribute vec3 offset;void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position+offset,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(0.,0.,0.,-1.);}",side:et});mix;flat=new we;camera=new vt;view=new we;box;page;plain;last;count=0;most=46e5;share=1;ease=1;get picture(){return this.kept[0].texture}prepare(e,t,a){let o=e.getRenderTarget(),l=new we,i=new me(this.box.geometry,a),c=new Ht;i.frustumCulled=!1,c.setAttribute("position",this.box.geometry.getAttribute("position")),l.add(i,new me(c,this.outline)),e.setRenderTarget(this.now);let n=[e.compileAsync(l,t).then(()=>qa.note("ground"))];return e.setRenderTarget(this.kept[0]),n.push(e.compileAsync(this.flat,this.camera)),e.setRenderTarget(o),Promise.all(n)}draw(e,t,a,o,l,i,c=!1,n=0){let g=this.u,d=this.mix.uniforms,m=e.getRenderTarget(),x=e.autoClear,s=e.getDrawingBufferSize(new pe);if(this.now.width!==s.x||this.now.height!==s.y){for(let ve of[this.now,...this.kept])ve.setSize(s.x,s.y);c=!0}o.updateMatrixWorld(),a.updateMatrixWorld();let u=g.R.value,f=Math.acos(1/u)+.355,h=g.lap.value>0,T=h?g.lane.value/6371:g.region.value.x-g.patchAt.value.x,k=h?0:g.region.value.y,_=h?0:g.patchAt.value.y,b=(ve,Qe,de)=>new K(ve,Qe*Math.sin(f)+de*Math.cos(f),-Qe*Math.cos(f)+de*Math.sin(f)),v=Math.sin(-T),A=Math.cos(-T),L=Math.sin(_),z=Math.cos(_),y=Math.sin(k),S=Math.cos(k),P=h?b(v,0,A):b(z*v,S*L-y*z*A,y*L+S*z*A),R=h?b(A,0,-v):b(A,y*v,-S*v),E=new K().crossVectors(P,R),B=new ne().makeBasis(R,E,P).transpose(),C=b(0,0,1),V=C.clone().multiplyScalar(u),H=new ne().extractRotation(a.matrixWorldInverse).multiply(new ne().extractRotation(o.matrixWorld)),q=a.projectionMatrix.clone(),Z=q.clone().multiply(H),lt=[g.lap.value,g.ocean.value,g.close.value].join(),U=this.last;if(!U||U.kind!==lt||Math.abs(u/U.R-1)>.02)c=!0;else{let ve=U.frame.clone().transpose().multiply(B),Qe=V.clone().applyMatrix4(ve).sub(U.eye);Qe.length()>.02&&(c=!0),d.back.value.copy(U.camera).multiply(ve.setPosition(Qe)),d.backSky.value.copy(U.camera)}d.aim.value.copy(H).transpose().multiply(a.projectionMatrixInverse),d.up.value.copy(C),d.lift.value=u-1,d.ground_.value.setFromMatrix4(B),d.stormTime.value=g.ocean.value&&U?g.pulse.value-U.time:0,d.share.value=n||Math.min(.14,Math.max(.03,1-Math.exp(-i/.25))),d.fresh.value=c?1:0,d.steady.value=U&&U.turn.equals(a.matrixWorldInverse)&&Math.abs(T-U.lon)*6371<(u-1)*6371*.003?1:0;let te=g.windTravel.value;d.windStep.value.set(0,0,0),!g.close.value&&U&&d.windStep.value.copy(b(te.x-U.wind.x,te.y-U.wind.y,0)).multiplyScalar(.0705),this.last={lon:T,wind:te.clone(),turn:a.matrixWorldInverse.clone(),camera:Z,eye:V,frame:B,kind:lt,R:u,time:g.pulse.value};let re=(ve,Qe)=>{let de=1,gt=0;for(;ve;)de/=Qe,gt+=de*(ve%Qe),ve=Math.floor(ve/Qe);return gt};c&&(this.count=0);let ht=this.count++%Pn,Tt=ht?re(ht,2)-.5:0,ke=ht?re(ht,3)-.5:0;g.nudge.value.set(Tt,ke);let Ie=c||n||!g.close.value?1:Math.min(1,Math.sqrt(Math.min(this.share,this.most/(s.x*s.y))*this.ease)),ye=Math.round(s.x*Ie),F=Math.round(s.y*Ie);d.grid.value.set(ye,F),g.sparse.value.set(ye/s.x,F/s.y),this.now.viewport.set(0,0,ye,F),this.now.scissor.set(0,0,ye,F),this.now.scissorTest=!0,a.projectionMatrix.elements[8]+=Tt*2/ye,a.projectionMatrix.elements[9]+=ke*2/F;let Ge=l.map(ve=>ve.visible),_e=t.overrideMaterial;for(let ve of l)ve.visible=!1;o.visible=!1,t.overrideMaterial=this.outline,e.autoClear=!1,e.setRenderTarget(this.now),e.clear(),this.cover.block(e),e.render(t,a),e.getContext().clearBufferfv(6144,0,[0,0,0,-1]),t.overrideMaterial=_e,l.forEach((ve,Qe)=>{ve.visible=Ge[Qe]}),o.visible=!0,this.box.quaternion.copy(o.quaternion),this.box.material=o.material,qa.run("ground and air",()=>e.render(this.view,a)),a.projectionMatrix.copy(q),this.kept.reverse(),d.was.value=this.kept[1].texture,this.cover.on&&(this.page.geometry=this.cover.frame),e.setRenderTarget(this.kept[0]),qa.run("steadying",()=>e.render(this.flat,this.camera)),this.page.geometry=this.plain,this.cover.wipe(e),e.autoClear=x,e.setRenderTarget(m)}};var fr=class{on=!1;wipes=0;key="";corners=new Float32Array(24);at=new nt(this.corners,3);uv=new nt(new Float32Array(16),2);frame=new Ht;hole=new Ht;front=new we;lid;blank=new we;camera=new vt;constructor(){this.frame.setAttribute("position",this.at),this.frame.setAttribute("uv",this.uv),this.frame.setIndex([0,1,2,3].flatMap(t=>{let a=(t+1)%4;return[t,a,a+4,t,a+4,t+4]})),this.hole.setAttribute("position",this.at),this.hole.setIndex([4,5,6,4,6,7]);let e=(t,a,o,l)=>{let i=new me(this.hole,new Ye({side:et,blending:tt,vertexShader:`void main(){gl_Position=vec4(position.xy,${a},1.);}`,fragmentShader:`void main(){gl_FragColor=vec4(${o});}`,...l}));return i.frustumCulled=!1,t.add(i),i};this.lid=e(this.front,"-1.","0.,0.,0.,1.",{depthFunc:Ti}).clone(),this.lid.renderOrder=-1e9,this.lid.matrixAutoUpdate=!1,e(this.blank,"0.","0.,0.,0.,-1.",{depthTest:!1,depthWrite:!1})}set(e,t=1,a=1,o=0){let l=e?e.flat().map(m=>m.toFixed(5)).join()+[t,a,o].join():"";if(l===this.key||(this.key=l,this.on=!1,!e))return;let i=e.reduce((m,x)=>m+x[0],0)/4,c=e.reduce((m,x)=>m+x[1],0)/4,n=Math.min(...e.map(m=>Math.abs(m[0]-i)))*t/2,g=Math.min(...e.map(m=>Math.abs(m[1]-c)))*a/2,d=1-o/Math.min(n,g);!(d>.5)||e.some(m=>Math.abs(m[0])>1||Math.abs(m[1])>1)||([[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([m,x],s)=>{let u=i+(e[s][0]-i)*d,f=c+(e[s][1]-c)*d;this.at.setXYZ(s,m,x,0),this.uv.setXY(s,m*.5+.5,x*.5+.5),this.at.setXYZ(s+4,u,f,0),this.uv.setXY(s+4,u*.5+.5,f*.5+.5)}),this.at.needsUpdate=this.uv.needsUpdate=!0,this.on=!0,this.wipes=2)}block(e){this.on&&e.render(this.front,this.camera)}wipe(e){this.on&&this.wipes>0&&e.render(this.blank,this.camera)}done(){this.on&&this.wipes>0&&this.wipes--}prepare(e){let t=e.getRenderTarget(),a=new Ee(1,1);e.setRenderTarget(a);let o=[this.front,this.blank].map(l=>e.compileAsync(l,this.camera));return e.setRenderTarget(t),a.dispose(),Promise.all(o)}};var mr=40030.17,Qr=3127,dr=.5;function Rn(r){let e=0,t=()=>{let i=0,c=0,n;do n=r.charCodeAt(e++)-43,i|=(n&31)<<c,c+=5;while(n>31);return i>>>1^-(i&1)},a=[],o=0,l=0;for(;e<r.length;){let i=t(),c=i>>4,n=i&15;for(let g=0;g<c;g++){let d=o,m=l;o+=t(),l+=t(),g&&a.push(d*dr,m*dr,o*dr,l*dr,n)}}return a}function xs(r,e){let t=Math.min(16384,r.capabilities.maxTextureSize),a=1280,o=8,l=t/o,i=mr/t,c=Rn(e),n=c.length/5,g=Array.from({length:o},()=>[]);for(let S=0;S<n;S++){let P=S*5,R=Math.min(c[P],c[P+2])-3*i,E=Math.max(c[P],c[P+2])+3*i,B=mr/o;for(let C=Math.floor(R/B);C<=Math.floor(E/B);C++){let V=(C%o+o)%o,H=(V-C)*B;g[V].push(c[P]+H,c[P+1],c[P+2]+H,c[P+3],c[P+4])}}let d=`uniform vec2 from;const float cell=${i.toFixed(8)};
float rowTall(float y){float k=1.+y*y/4e6;return ${(Qr/a).toFixed(8)}*k*sqrt(k);}`,m=new ya;m.setAttribute("position",new nt(new Float32Array([0,0,0,1,0,0,0,1,0,1,1,0]),3)),m.setIndex([0,1,2,2,1,3]);let x=new mt({glslVersion:ft,uniforms:{from:{value:new pe}},side:et,blending:tt,vertexShader:`precision highp float;in vec3 position;in vec4 line;in float kind;flat out vec4 go;flat out float what;${d}
void main(){
vec2 lo=min(line.xy,line.zw),hi=max(line.xy,line.zw);
float far_=max(abs(lo.y),abs(hi.y)),wide=2.4*rowTall(far_);
vec2 p=mix(lo-vec2(2.4*cell,wide),hi+vec2(2.4*cell,wide),position.xy);
go=line;what=kind;
gl_Position=vec4((p.x-from.x)/from.y*2.-1.,p.y/(${Qr.toFixed(1)}*sqrt(1.+p.y*p.y/4e6))*2.,0.,1.);
}`,fragmentShader:`precision highp float;flat in vec4 go;flat in float what;out vec4 color;${d}
void main(){
float f=(gl_FragCoord.y/${a}.-.5)*${Qr.toFixed(1)};
vec2 p=vec2(from.x+gl_FragCoord.x*cell,f/sqrt(1.-f*f/4e6)),d=go.zw-go.xy;
vec2 off=go.xy+d*clamp(dot(p-go.xy,d)/max(1e-6,dot(d,d)),0.,1.)-p,range=2.25*vec2(cell,rowTall(p.y));
vec2 share=off/range;
if(max(abs(share.x),abs(share.y))>1.)discard;
color=vec4(share*.5+.5,mod(atan(d.y,d.x)/3.14159265+1.,1.),(what*15.+20.)/255.);
gl_FragDepth=clamp(length(share)*.69-what*.0004+.01,0.,1.);
}`}),s=new me(m,x),u=new we,f=new vt;s.frustumCulled=!1,u.add(s);let h=new Ee(l,a,{minFilter:We,magFilter:We}),T=new Ee(t,a,{depthBuffer:!1,minFilter:We,magFilter:We,wrapS:at}),k=new mt({glslVersion:ft,uniforms:{s:{value:h.texture},x:{value:0}},depthTest:!1,depthWrite:!1,blending:tt,vertexShader:"precision highp float;void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}",fragmentShader:"precision highp float;uniform sampler2D s;uniform float x;out vec4 color;void main(){color=texelFetch(s,ivec2(gl_FragCoord.xy)-ivec2(int(x),0),0);}"}),_=new Ht;_.setAttribute("position",new nt(new Float32Array(9),3));let b=new we,v=new me(_,k);v.frustumCulled=!1,b.add(v);let A=r.getRenderTarget(),L=r.getClearColor(new jt),z=r.getClearAlpha(),y=r.autoClear;return r.setClearColor(0,0),r.autoClear=!1,g.forEach((S,P)=>{let R=S.length/5,E=new Float32Array(R*4),B=new Float32Array(R);for(let C=0;C<R;C++)E.set(S.slice(C*5,C*5+4),C*4),B[C]=S[C*5+4];m.setAttribute("line",new sa(E,4)),m.setAttribute("kind",new sa(B,1)),m.instanceCount=R,x.uniforms.from.value.set(P*mr/o,mr/o),r.setRenderTarget(h),r.clear(),R&&r.render(u,f),k.uniforms.x.value=P*l,T.viewport.set(P*l,0,l,a),T.scissor.set(P*l,0,l,a),T.scissorTest=!0,r.setRenderTarget(T),r.render(b,f)}),r.setRenderTarget(A),r.setClearColor(L,z),r.autoClear=y,h.dispose(),m.dispose(),_.dispose(),x.dispose(),k.dispose(),T.texture}var Bn="alps-parent.png",En="alps-child.avif",qn="alps-day.avif",Gn="alps-cover.avif",Vn="alps-water.avif",On="alps-ice.avif",Dn="tempests.avif",Un="lap-day.avif",Nn="lap-height.avif",Kn="lap-cover.avif",Wn="lap-night.avif",In="lap-water.avif",jn="veils.avif",Ga={lon:10.5,lat:46.5,halfX:480,halfY:300,width:4096,height:2560},bs="out vec2 st;void main(){st=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(st*2.-1.,0.,1.);}",hr=()=>ys(Dn,!1),pr=()=>ys(jn,!0);async function ys(r,e){let t=new Ha(await Ta(r));return t.flipY=!1,t.minFilter=e?Ve:oe,t.magFilter=oe,t.generateMipmaps=e,t.needsUpdate=!0,t}var Go=Math.PI/180,Ts=(r,e)=>new K(Math.cos(e*Go)*Math.cos(r*Go),Math.cos(e*Go)*Math.sin(r*Go),Math.sin(e*Go)),ur=Ts(10,44.7),Hn=ur.clone().cross(Ts(85,26.5)).normalize(),ws=Hn.clone().cross(ur);function vo(r){let e=ur.clone().multiplyScalar(Math.cos(r)).addScaledVector(ws,Math.sin(r)),t=Math.atan2(e.y,e.x),a=Math.asin(e.z),o=ws.clone().multiplyScalar(Math.cos(r)).addScaledVector(ur,-Math.sin(r));return{lon:t,lat:a,bearing:Math.atan2(o.z/Math.cos(a),-Math.sin(t)*o.x+Math.cos(t)*o.y)}}async function Ms(r){let e=r.capabilities.maxTextureSize,t=async h=>{let T=await Ta(h),k=T;T.width>e&&(k=document.createElement("canvas"),k.width=e,k.height=Math.round(T.height*e/T.width),k.getContext("2d").drawImage(T,0,0,k.width,k.height));let _=new Ha(k);return _.flipY=!1,_.minFilter=_.magFilter=oe,_.generateMipmaps=!1,_.wrapS=at,_.needsUpdate=!0,{t:_,w:k.width,h:k.height,close:()=>{_.dispose(),T.close()}}},[a,o,l,i,c]=await Promise.all([Un,Nn,Kn,Wn,In].map(t)),n=new vt,g=new we,d=new Ht;d.setAttribute("position",new nt(new Float32Array(9),3));let m=(h,T,k,_,b,v)=>{let A=new Ee(h,T,{format:k,type:_,depthBuffer:!1,generateMipmaps:!0,minFilter:Ve,magFilter:oe,anisotropy:8,wrapS:at}),L=new mt({glslVersion:ft,uniforms:b,vertexShader:bs,fragmentShader:`precision highp float;precision highp int;
in vec2 st;out vec4 color;
`+v,depthTest:!1,depthWrite:!1,blending:tt}),z=new me(d,L);z.frustumCulled=!1,g.add(z);let y=r.getRenderTarget();return r.setRenderTarget(A),r.render(g,n),r.setRenderTarget(y),g.remove(z),L.dispose(),A.texture},x=m(o.w,o.h,St,ot,{p:{value:o.t}},`uniform sampler2D p;
float h(int x,int y){ivec2 n=textureSize(p,0),i=ivec2(gl_FragCoord.xy)+ivec2(x,y);float v=texelFetch(p,ivec2((i.x+n.x)%n.x,clamp(i.y,0,n.y-1)),0).r;v=max(0.,v*1.02-.02);return v*v*8.9;}
void main(){
float a=h(-1,-1),b=h(1,-1),c=h(-1,1),d=h(1,1);
float f=(st.y-.5)*3127.,k=1.-f*f/4e6,cell=40030.17/float(textureSize(p,0).x),tall=3127./float(textureSize(p,0).y)/(k*sqrt(k));
color=vec4((2.*(h(1,0)-h(-1,0))+b+d-a-c)/(8.*cell),(2.*(h(0,1)-h(0,-1))+c+d-a-b)/(8.*tall),h(0,0),0.);
}`),s=m(a.w,a.h,St,mo,{d:{value:a.t},w:{value:c.t}},"uniform sampler2D d,w;void main(){color=vec4(texture(d,st).rgb,texture(w,st).r);}"),u=m(l.w,l.h/2,St,mo,{k:{value:l.t}},"uniform sampler2D k;void main(){float y=clamp(st.y,.001,.999)*.5;color=vec4(texture(k,vec2(st.x,y+.5)).rgb,texture(k,vec2(st.x,y)).r);}"),f=m(i.w,i.h,Gt,mo,{n:{value:i.t}},"uniform sampler2D n;void main(){color=vec4(max(0.,texture(n,st).r*1.02-.02));}");for(let h of[a,o,l,i,c])h.close();return d.dispose(),{high:x,ground:s,land:u,lights:f,streams:xs(r,new TextDecoder().decode(await tr("rivers.txt")))}}async function ks(r){let e=async k=>{let _=new Ha(await Ta(k));return _.flipY=!1,_.minFilter=_.magFilter=oe,_.generateMipmaps=!1,_.needsUpdate=!0,_},[t,a,o,l,i,c]=await Promise.all([Bn,En,qn,Gn,Vn,On].map(e));if(t.minFilter=t.magFilter=We,!r.extensions.has("EXT_color_buffer_float")&&!r.extensions.has("EXT_color_buffer_half_float"))throw Error("Cannot build heights on this GPU");let n=new vt,g=new we,d=[],m=new Ht;m.setAttribute("position",new nt(new Float32Array(9),3));function x(k,_,b,v){let A=new Ee(Ga.width,Ga.height,{format:k,type:_,depthBuffer:!1,generateMipmaps:!0,minFilter:Ve,magFilter:oe,anisotropy:8}),L=new mt({glslVersion:ft,uniforms:b,vertexShader:bs,fragmentShader:`precision highp float;precision highp int;
in vec2 st;out vec4 color;
`+v,depthTest:!1,depthWrite:!1,blending:tt}),z=new me(m,L);z.frustumCulled=!1,g.add(z);let y=r.getRenderTarget();return r.setRenderTarget(A),r.render(g,n),r.setRenderTarget(y),g.remove(z),L.dispose(),d.push(A),A.texture}let s=x(Gt,ot,{p:{value:t},c:{value:a}},`uniform sampler2D p,c;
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
}`),u=(Ga.halfX*2/Ga.width).toFixed(8),f=x(St,ot,{high:{value:s}},`uniform sampler2D high;
float h(int x,int y){return texelFetch(high,clamp(ivec2(gl_FragCoord.xy)+ivec2(x,y),ivec2(0),textureSize(high,0)-1),0).r;}
void main(){
float a=h(-1,-1),b=h(1,-1),c=h(-1,1),d=h(1,1);
color=vec4(2.*(h(1,0)-h(-1,0))+b+d-a-c,2.*(h(0,1)-h(0,-1))+c+d-a-b,0.,0.)/(8.*${u});
color.b=h(0,0);
}`),h=x(St,mo,{d:{value:o},w:{value:i}},"uniform sampler2D d,w;void main(){color=vec4(texture(d,st).rgb,texture(w,st).r);}"),T=x(St,mo,{k:{value:l},i:{value:c}},"uniform sampler2D k,i;void main(){color=vec4(texture(k,st).rgb,texture(i,st).r);}");for(let k of[t,a,o,l,i,c])k.dispose();return d[0].dispose(),m.dispose(),{high:f,ground:h,land:T}}var Qn="clouds.avif",Yn="regimes.avif";async function _s(r,e,t){let a=new Ha(await Ta(r));a.flipY=!1,t&&(a.format=Gt),a.wrapS=at,a.minFilter=Ve,a.anisotropy=4,a.needsUpdate=!0,e.value.dispose(),e.value=a}async function As(r,e){await Promise.all([_s(Qn,r,!0),_s(Yn,e,!1)])}var Xn=ka("formations",()=>{let a=new Uint8ClampedArray(1048576),o=90823,l=()=>(o=Math.imul(o,1664525)+1013904223>>>0)/4294967296;function i(b){let v=Float32Array.from({length:b*b},l),A=new Float32Array(262144),L=new Int32Array(512),z=new Int32Array(512),y=new Float32Array(512);for(let S=0;S<512;S++){let P=S*b/512,R=P-Math.floor(P);L[S]=Math.floor(P),z[S]=(L[S]+1)%b,y[S]=R*R*(3-2*R)}for(let S=0,P=0;S<512;S++){let R=L[S]*b,E=z[S]*b,B=y[S];for(let C=0;C<512;C++,P++){let V=L[C],H=z[C],q=y[C];A[P]=(v[R+V]*(1-q)+v[R+H]*q)*(1-B)+(v[E+V]*(1-q)+v[E+H]*q)*B}}return A}let c=0,n=0;function g(b){let v=Float32Array.from({length:b*b*2},()=>.12+.76*l()),A=b/512;return(L,z)=>{let y=L*A,S=z*A,P=Math.floor(y),R=Math.floor(S);c=n=81;for(let E=R-1;E<=R+1;E++){let B=(E%b+b)%b*b;for(let C=P-1;C<=P+1;C++){let V=(B+(C%b+b)%b)*2,H=C+v[V]-y,q=E+v[V+1]-S,Z=H*H+q*q;Z<c?(n=c,c=Z):Z<n&&(n=Z)}}c=Math.sqrt(c),n=Math.sqrt(n)}}let d=(b,v,A)=>(A=(A-b)/(v-b),A=A<0?0:A>1?1:A,A*A*(3-2*A)),m=g(27),x=g(18),s=i(7),u=i(6),f=i(31),h=i(73),T=i(5),k=i(9),_=new Float32Array(262144);for(let b=0;b<120;b++){let v=l()*512,A=l()*512,L=5+34*l()**3.2;for(let z=0;z<26;z++){let y=Math.sqrt(z/26)*L,S=z*2.4+l(),P=v+y*Math.cos(S),R=A+y*Math.sin(S),E=L*(.55-.36*z/26)*(.55+.8*l()),B=(1-.6*z/26)*(.55+.45*Math.min(1,L/18))*(.75+.25*l());for(let C=Math.ceil(R-E);C<=R+E;C++)for(let V=Math.ceil(P-E);V<=P+E;V++){let H=1-((V-P)**2+(C-R)**2)/(E*E);if(H<=0)continue;let q=(C&511)*512+(V&511),Z=B*Math.sqrt(H);Z>_[q]&&(_[q]=Z)}}}for(let b=0,v=0;b<512;b++)for(let A=0;A<512;A++,v++){let L=A*512+b,z=A+34*(s[v]-.5)+15*(f[v]-.5)+7*(h[v]-.5),y=b+34*(u[v]-.5)+15*(f[L]-.5)+7*(h[L]-.5);m(z,y),a[v*4]=255*Math.sqrt(d(-.06,.62,n-c))*(1-.38*c)*(.72+.4*u[L]),x(z,y),a[v*4+1]=255*(1-d(0,.26+.42*f[v],n-c))*(.25+1.1*f[L])*(.6+.6*h[v])*d(.12,.6,T[L]+.12);let S=b*Math.PI*2*34/512+5.2*(s[v]-.5)+3*(k[v]-.5);a[v*4+2]=127.5+127.5*Math.sin(S)*d(.28,.66,T[v]),a[v*4+3]=255*_[v]}return new Uint8Array(a.buffer)});function Ls(){let r=Ea(Xn,512,512);return r.wrapS=r.wrapT=at,r.minFilter=Ve,r.magFilter=oe,r.anisotropy=4,r.generateMipmaps=!0,r}var Zn=ka("details",()=>{let a=53971,o=()=>(a=Math.imul(a,1664525)+1013904223>>>0)/4294967296;function l(n,g,d){let m=new Float32Array(262144),x=1;for(let s=0,u=n;s<g;s++,u*=2,x*=.54){let f=Float32Array.from({length:u*u},o),h=new Int32Array(512),T=new Int32Array(512),k=new Float32Array(512);for(let _=0;_<512;_++){let b=_*u/512,v=b-Math.floor(b);h[_]=Math.floor(b),T[_]=(h[_]+1)%u,k[_]=v*v*v*(v*(v*6-15)+10)}for(let _=0,b=0;_<512;_++){let v=h[_]*u,A=T[_]*u,L=k[_];for(let z=0;z<512;z++,b++){let y=h[z],S=T[z],P=k[z],R=(f[v+y]*(1-P)+f[v+S]*P)*(1-L)+(f[A+y]*(1-P)+f[A+S]*P)*L;m[b]+=x*(d?1-Math.abs(2*R-1):R)}}}return m}let i=new Float32Array(262144);for(let[n,g,d]of[[520,30,1],[2300,13,.62],[9e3,6,.36]]){let m=new Float32Array(262144);for(let x=0;x<n;x++){let s=g*(.45+.75*o()),u=o()*512,f=o()*512,h=.5+.5*o(),T=1/(s*s);for(let k=Math.ceil(f-s);k<=f+s;k++)for(let _=Math.ceil(u-s);_<=u+s;_++){let b=1-((_-u)**2+(k-f)**2)*T;if(b<=0)continue;let v=(k&511)*512+(_&511),A=h*Math.sqrt(b);A>m[v]&&(m[v]=A)}}for(let x=0;x<262144;x++)i[x]+=d*m[x]}let c=new Uint8Array(262144*4);return[l(8,6,!1),i,l(6,6,!0),l(5,6,!1)].forEach((n,g)=>{let d=0,m=0;for(let s of n)d+=s,m+=s*s;d/=262144;let x=255*.17/Math.sqrt(m/262144-d*d);for(let s=0;s<262144;s++)c[s*4+g]=Math.max(0,Math.min(255,127.5+(n[s]-d)*x))}),c});function Ss(){let r=Ea(Zn,512,512);return r.wrapS=r.wrapT=at,r.minFilter=Ve,r.magFilter=oe,r.anisotropy=4,r.generateMipmaps=!0,r}var Fs=`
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
`;function Jn(){let r=document.createElement("canvas");r.width=4096,r.height=2048;let e=r.getContext("2d",{alpha:!1}),t=0;function a(){let l=0,i=0,c;do c=Nr.charCodeAt(t++)-43,l|=(c&31)<<i,i+=5;while(c>31);return l>>>1^-(l&1)}for(e.fillStyle="white",e.beginPath();t<Nr.length;){let l=a(),i=0,c=0;for(let n=0;n<l;n++){i+=a(),c+=a();let g=2048+i*4096/(360*32),d=1024-c*4096/(360*32);n?e.lineTo(g,d):e.moveTo(g,d)}e.closePath()}e.fill("evenodd");let o=new Jo(r);return o.wrapS=at,o}var zs=Or+`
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
${Qi}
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
${Fs}
${es}
${$i}
${os}
${rs}
`,$n=zs+us+`
uniform vec4 eyes[2];
${lr}${is}#ifndef LAP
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
}`;function Ps(r){let e=new ut(new Uint8Array(16384),128,128,Gt);e.magFilter=e.minFilter=oe;let t=()=>{let S=new ut(new Uint8Array(4),1,1);return S.needsUpdate=!0,{value:S}},a=t(),o=t(),l=Xi(()=>As(a,o)),i=()=>{let S=new ut(new Uint8Array(4),1,1);return S.needsUpdate=!0,{value:S}},c=Math.PI/180,n={close:{value:0},ocean:{value:0},lap:{value:0},lane:{value:0},bearing:{value:0},rise3d:{value:1.35},high:i(),groundmap:i(),landmap:i(),patchAt:{value:new Me(Ga.lon*c,Ga.lat*c,Ga.halfX,Ga.halfY)},...l.uniforms,deck:a,regimes:o,detail:{value:Ss()},curtain:{value:Ji()},lampmap:{value:ts()},tone:{value:new K(.45,0,0)},aurora:{value:new pe(.6,0)},winter:{value:0},forms:{value:Ls()},front:{value:new pe},storm:{value:new Me},transmittance:{value:Hi()},lamps:{value:1},sun:{value:new K},windTravel:{value:new pe},solar:{value:0},origin:{value:new pe},elevation:{value:e},R:{value:1.165},lattice:{value:r},dimmer:{value:1},opacity:{value:1},coast:{value:null},region:{value:new pe(.228,.549)}},g=or(),d=`
varying vec3 ray;
void main(){
ray=position;
gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
ray=transpose(mat3(modelMatrix))*position;
gl_Position.z=gl_Position.w*.999999;
}`,m={high:i(),groundmap:i(),landmap:i(),lights:i(),streams:i(),projection:{value:new Me(0,34,1,1)}},x=new fr,s=new nr(n,zs,d,m,x),u=new cr(n,lr,x),f={};for(let S of Hr)f[S]=new Ye({uniforms:S==="lap"?Object.assign({},n,m):n,side:Wo,depthWrite:!1,vertexShader:d,fragmentShader:sr($n,S)});let h=new me(new ho(2,2,2),f.map),T=()=>{h.material=f[n.close.value<.5?"map":n.lap.value?"lap":n.ocean.value>.5?"sea":"alps"]},k=(S,P,R)=>Promise.all([x.prepare(S),u.prepare(S,P,f[R]),R==="map"?void 0:s.prepare(S,R)]).then(()=>!0,()=>!0),_=(S,P)=>{let R=new we;for(let E of Hr)if(f[E]!==h.material){let B=new me(h.geometry,f[E]);B.frustumCulled=!1,R.add(B)}S.compileAsync(R,P).catch(()=>{}),s.warm(S)};h.frustumCulled=!1,h.renderOrder=2;let b,v=()=>hr().then(S=>{s.uniforms.tempests.value=S}).catch(S=>console.warn("Hurricane map unavailable",S)),A=()=>pr().then(S=>{s.uniforms.veilmap.value=S}).catch(S=>{s.uniforms.veils.value=0,console.warn("Cirrus unavailable",S)}),L=S=>b??=Promise.all([ks(S),v(),A()]).then(([P])=>{n.high.value=P.high,n.groundmap.value=P.ground,n.landmap.value=P.land,n.close.value=1}).catch(P=>console.warn("Close-up maps unavailable",P)),z;return Object.assign(h,{geography:l,zoom:L,circle:S=>z??=Ms(S).then(P=>(m.high.value=P.high,m.groundmap.value=P.ground,m.landmap.value=P.land,m.lights.value=P.lights,m.streams.value=P.streams,!0)),sky:s,steady:u,cover:x,patterns:g,prepare:k,dress:T,warm:_,fallback:()=>{n.coast.value??=Jn()}})}var vr=34,Yr=62,el=`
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
km=position.xy*${Yr.toFixed(1)};
vec2 at=(heart.xy-skyBox.xy)/skyBox.zw*.5+.5;
float storm=textureLod(weather,at,2.5).a;
power=heart.z*(sea>.5?smoothstep(.80,.95,storm):smoothstep(.10,.35,storm)*(.30+.70*smoothstep(.49,.60,storm)));
vec3 n=onGlobe(heart.xy);
power*=1.-smoothstep(-.10,.05,dot(n,normalize(sunPatch.xyz)));
gl_Position=vec4(2.,2.,2.,1.);
if(power<.01||min(at.x,at.y)<.02||max(at.x,at.y)>.98||dot(n,eyeAt)<1.)return;
gl_Position=toPicture*vec4(onGlobe(heart.xy+km)*(1.+10.6/6371.),1.);
}`,tl=`
precision highp float;
uniform sampler2D sheet,earth;
uniform float dimmer;
varying vec2 km;
varying float power;
void main(){
ivec2 px=ivec2(gl_FragCoord.xy);
vec4 seen=texelFetch(earth,px,0);
if(seen.a<0.)discard;
float cloud=clamp(texelFetch(sheet,px,0).a,0.,1.),r=dot(km,km),rim=1.-smoothstep(.55,1.,r/${(Yr*Yr).toFixed(1)});
float relief=clamp(dot(seen.rgb,vec3(.3,.5,.2))/(.012+.085*cloud),.40,1.75);
vec3 glow=vec3(.80,.87,1.06)*(1.0*exp(-r/70.)+.34*exp(-r/430.))+vec3(.17,.09,.36)*exp(-r/900.);
gl_FragColor=vec4(min(vec3(.97),glow*power*rim*dimmer*(cloud*relief+.05)),1.);
}`,Cs=256,go=(r,e,t)=>{let a=Math.imul(r,374761393)^Math.imul(e,668265263)^Math.imul(t,1274126177);return a=Math.imul(a^a>>>13,1103515245),a=Math.imul(a^a>>>15,2246822519),((a^a>>>16)>>>0)/4294967296},gr=class{constructor(e,t){this.sky=e;let a=new kt(2,2),o=this.shape,l=e.uniforms;o.index=a.index,o.setAttribute("position",a.getAttribute("position")),o.setAttribute("heart",this.heart),this.heart.setUsage(Ho),this.material=new Ye({vertexShader:el,fragmentShader:tl,side:et,depthTest:!1,depthWrite:!1,blending:to,blendSrc:Ra,blendDst:Io,uniforms:{weather:l.weather,skyBox:l.skyBox,sunPatch:l.sunPatch,eyeAt:l.eyeAt,sheet:l.sheet,toPicture:{value:e.place},lane:{value:0},sea:{value:0},earth:{value:null},dimmer:t}});let i=new me(o,this.material);i.frustumCulled=!1,this.scene.add(i)}sky;heart=new sa(new Float32Array(Cs*3),3);shape=new ya;material;scene=new we;camera=new vt;ready=!1;prepare(e){e.compileAsync(this.scene,this.camera).catch(()=>{}).then(()=>{this.ready=!0})}draw(e,t,a){let o=this.sky.uniforms,l=o.sunPatch.value,i=o.sunShip.value,c=o.breeze.value;if(!this.ready||o.opacity.value<=0||!o.skyMix.value.z&&!o.ocean.value||l.z>.12)return;let n=Math.floor((i.x-c.x)/vr),g=Math.floor((i.y-c.y)/vr),d=19,m=this.heart.array,x=0;for(let f=g-d;f<=g+d;f++)for(let h=n-d;h<=n+d&&x<Cs;h++){let T=a*.5+go(h,f,-1)*19,k=Math.floor(T),_=T-k;if(_>.45||go(h,f,k*4)<.52)continue;let b=.17+.1*go(h,f,k*4+1),v=Math.exp(-26*_)+(_>.09?.8*Math.exp(-30*(_-.09)):0)+(_>b?Math.exp(-17*(_-b)):0);v<.02||(m[x*3]=(h+.2+.6*go(h,f,k*4+2))*vr+c.x,m[x*3+1]=(f+.2+.6*go(h,f,k*4+3))*vr+c.y,m[x*3+2]=v*(.55+.9*go(f,h,k)),x++)}if(!x)return;this.shape.instanceCount=x,this.heart.needsUpdate=!0;let s=this.material.uniforms,u=e.autoClear;s.toPicture.value=this.sky.place,s.lane.value=o.lap.value?o.lane.value:-1e9,s.sea.value=o.ocean.value,s.earth.value=t,e.autoClear=!1,e.render(this.scene,this.camera),e.autoClear=u}};var Xr=[[29.475,3.76,1.67,25.2],[84.83,.12,1,25.2],[19.275,4.025,1.67,23],[40.77,3.275,1.699,23],[12.75,5.705,1,18],[0,4.5,1,17.1],[-14.495,1.18,1.603,17],[40.77,6.065,1.658,20],[-20.385,.19,1,20],[437.065,3.22,1.717,20],[-39.73,5,1,20]],Rs=[[35.98738,1.21638,1.54,23.716],[11.69718,9.9957,1,17.996],[13.08714,5.12622,1.772,12.364],[-22.63294,1.76924,1.617,9.812],[71.05802,.8184,1,9.152],[0,2.27766,1,8.756],[-9.58584,2.43254,1.617,8.184],[-11.28864,.11506,1,9.152],[-166.7765,3.09606,1.713,10.648],[-7.5911,1.32682,1.805,11.44],[-16.7662,3.98068,1,12.276],[-7.70286,1.21638,1.617,13.42],[-11.97328,26,1,17.996]],Ya=(r,e,t)=>new K(r,e,t),ao=(r,e,t,a)=>new Me(r,e,t,a),Bs={photo:{glass:Rs,stop:.42,zoom:.62,blades:9,round:.1,coat:[520,610,470,560,640,500,590,450,660,530,600,480],coated:.3,ghosts:.24,level:.56,star:1,starSize:.95,turn:.21,rough:.05,glow:ao(3.2,.03,.2,.2),tint:Ya(1,.985,1.02),veil:.01,streak:0,squeeze:1,ring:0,dust:.5},cinema:{glass:Xr,stop:.62,zoom:1,blades:8,round:.3,coat:[590,470,640,520,450,560,610,490,660,540],coated:.45,ghosts:.2,level:.58,star:1.15,starSize:.8,turn:.39,rough:.012,glow:ao(2.8,.027,.26,.22),tint:Ya(1,.97,.93),veil:.022,streak:.1,squeeze:1,ring:.12,dust:.25},wide:{glass:Rs,stop:.7,zoom:.62,blades:11,round:.62,coat:[640,600,670,580,650,690,620,560,660,630,600,680],coated:.55,ghosts:.46,level:.55,star:.22,starSize:.6,turn:.1,rough:.01,glow:ao(2.8,.026,.22,.2),tint:Ya(.93,.98,1.06),veil:.016,streak:1,squeeze:.52,ring:0,dust:.1},seventies:{glass:Xr,stop:.8,zoom:1.15,blades:6,round:.05,coat:[430,470,410,700,450,480,720,430,460,690],coated:.95,ghosts:.2,level:.5,star:.8,starSize:.85,turn:.52,rough:.006,glow:ao(2.8,.032,.4,.34),tint:Ya(1.06,.93,.76),veil:.05,streak:0,squeeze:1,ring:.62,dust:.35},eye:{glass:Xr,stop:1,zoom:1,blades:40,round:1,coat:[550],coated:0,ghosts:0,level:1,star:1,starSize:.66,turn:0,rough:.03,glow:ao(3,.022,.3,.13),tint:Ya(1,.98,.95),veil:.012,streak:0,squeeze:1,ring:.3,dust:0}};function Zr(r,e,t,a,o=-1,l=-1){let[i,c]=a,n=[0,0],g=m=>m?e[m-1]:1,d=(m,x)=>{for(let s=m;s<x;s++){let[u,f]=r[s];u?c=(g(s)*c-(e[s]-g(s))*i/u)/e[s]:n=[i,c],s<r.length-1&&(i+=c*f)}};if(o<0)d(0,r.length);else{d(0,o),c+=2*i/r[o][0];for(let m=o-1;m>l;m--){i+=c*r[m][1];let x=r[m][0];x&&(c=(e[m]*c+(g(m)-e[m])*i/x)/g(m))}i+=c*r[l][1],c-=2*i/r[l][0],i+=c*r[l][1],d(l+1,r.length)}return{stop:n,film:[i+c*t,c]}}function Es(r,e,t,a,o){if(r>1&&e>1)return((r-e)/(r+e))**2;let l=Math.max(1.38,Math.sqrt(r*e)),i=(r-l)/(r+l),c=(l-e)/(l+e),n=2*i*c*Math.cos(Math.PI*a/t);return o*(i*i+c*c+n)/(1+i*i*c*c+n)}function al(r){let e=[615,540,460],t=[-.42,0,.62],a=r.glass,o=a.findIndex(f=>!f[0]),l=[],i=t.map(f=>a.map(([,,h])=>h>1?h+f*(h-1)/Math.min(64,Math.max(25,64-(h-1.5)*110)):1)),[c,n]=Zr(a,i[1],0,[1,0]).film,g=-c/n,d=-1/n,m=a[0][3]/2,x=a[o][3]/2*r.stop;for(let f=0;f<a.length;f++)for(let h=f+1;h<a.length;h++){if(f<o!=h<o||f===o||h===o)continue;let T={place:[],size:[],aPlace:[],aSize:[],colour:[],power:0};e.forEach((k,_)=>{let b=i[_],v=S=>S?b[S-1]:1,A=Zr(a,b,g,[1,0],h,f),L=Zr(a,b,g,[0,1],h,f),z=A.film[0],y=A.stop[0];T.place.push(L.film[0]/d),T.size.push(Math.abs(z)*m/d*r.zoom),T.aPlace.push((L.film[0]-z*L.stop[0]/y)/d),T.aSize.push(Math.abs(z/y)*x/d*r.zoom),T.colour.push(Es(v(h),b[h],k,r.coat[h%r.coat.length],r.coated)*Es(b[f],v(f),k,r.coat[f%r.coat.length],r.coated)/Math.max(.02,z*z))}),T.power=Math.max(...T.colour),T.aSize[1]<2.6&&T.aSize.every(isFinite)&&l.push(T)}l.sort((f,h)=>h.power-f.power);let s=l[Math.min(l.length-1,3)]?.power||1,u=[0,1,2].map(f=>l.reduce((h,T)=>h+T.colour[f]/T.power,0)/l.length);for(let f of l)f.colour=f.colour.map((h,T)=>h*(u[0]+u[1]+u[2])/3/u[T]);for(let f of l){let h=Math.min(1.5,(f.power/s)**r.level)/f.power;f.colour=f.colour.map(T=>T*h*r.ghosts)}return l}var ol="varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",rl=`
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
}`,il=`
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
}`,sl=`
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
}`,nl=`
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
}`,ll=`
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
}`,cl=`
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
}`,fl=`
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
}`,ml=`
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
}`,Jr=54,Va=48,qs=48,Gs=.0083,Vs=.0098,xr=class{probe=new Ee(qs,qs,{generateMipmaps:!1,minFilter:oe,magFilter:oe});seen=new Ee(2,1,{type:ot,depthBuffer:!1,minFilter:We,magFilter:We});star=new Ee(1024,1024,{type:ot,depthBuffer:!1,generateMipmaps:!1,minFilter:oe,magFilter:oe});lens=new Ee(4,4,{type:ot,depthBuffer:!1,minFilter:oe,magFilter:oe});eye=new er(2*Math.atan(Vs)*180/Math.PI,1,.025,90);solid=new Ye({side:et,fragmentShader:"void main(){gl_FragColor=vec4(0.,0.,0.,1.);}",vertexShader:`attribute vec3 offset;void main(){vec4 p=vec4(position+offset,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
gl_Position=projectionMatrix*viewMatrix*modelMatrix*p;}`});u={probe:{value:this.probe.texture},seen:{value:this.seen.texture},star:{value:this.star.texture},lens:{value:this.lens.texture},aim:{value:new Qo},up:{value:new K},R:{value:1.1},reach:{value:Vs},disc:{value:Gs},view_:{value:new ne},sun:{value:new pe},power:{value:1},squeeze:{value:1},blades:{value:9},round_:{value:0},turn_:{value:0},dust:{value:0},burst:{value:1},gain:{value:0},glow:{value:ao(0,1,0,1)},tint:{value:Ya(1,1,1)},veil:{value:0},streak:{value:0},ring:{value:0},edge:{value:Array.from({length:Jr},()=>ao(0,0,0,0))},edges:{value:0},speck:{value:Array.from({length:48},()=>Ya(0,0,0))},specks:{value:0},keep:{value:0},parts:{value:1},colour:{value:Ya(1,1,1)},scale:{value:1},slip:{value:new pe}};page;flatScene=new we;lensScene=new we;camera=new vt;ghosts;seenPass;starPass;overPass;name="off";baked=0;clearing=new jt;strength=1;constructor(){let e=(i,c={})=>new Ye({uniforms:this.u,vertexShader:ol,fragmentShader:i,depthTest:!1,depthWrite:!1,blending:tt,...c}),t={blending:to,blendSrc:Ra,blendDst:Ra};this.solid.defaultAttributeValues={...this.solid.defaultAttributeValues,offset:[0,0,0]},this.seenPass=e(rl),this.starPass=e(il.replace("MOST",String(Jr)),t),this.overPass=e(ml,{vertexShader:fl,blending:to,blendSrc:Ra,blendDst:Io});let a=new kt(2,2);this.page=new me(a,this.seenPass),this.page.frustumCulled=!1,this.flatScene.add(this.page);let o=new ya;o.index=a.index,o.setAttribute("position",a.getAttribute("position")),this.ghosts=new me(o,e(nl,{vertexShader:sl,...t})),this.ghosts.frustumCulled=!1;let l=new me(a,e(cl,{vertexShader:ll,...t}));l.frustumCulled=!1,this.lensScene.add(this.ghosts,l)}state="new";prepare(e,t=()=>{}){if(this.state!=="new")return;this.state="busy";let a=e.getRenderTarget(),o=new we,l=[];for(let c of[this.seenPass,this.starPass]){let n=new me(this.page.geometry,c);n.frustumCulled=!1,o.add(n)}e.setRenderTarget(this.lens),l.push(e.compileAsync(o,this.camera),e.compileAsync(this.lensScene,this.camera)),e.setRenderTarget(a);let i=new we;i.add(new me(this.page.geometry,this.overPass)),l.push(e.compileAsync(i,this.camera)),Promise.all(l).catch(()=>{}).then(()=>{this.state="ready",t()})}get ready(){return this.state==="ready"}get done(){return this.name==="off"||this.baked>=Va}choose(e){if(e===this.name||(this.name=e,e==="off"))return;let t=Bs[e],a=this.u;this.baked=0,a.squeeze.value=t.squeeze,a.blades.value=t.blades,a.round_.value=t.round,a.turn_.value=t.turn,a.dust.value=t.dust,a.burst.value=t.starSize,a.glow.value.copy(t.glow),a.tint.value.copy(t.tint),a.veil.value=t.veil,a.streak.value=t.streak,a.ring.value=t.ring;let o=t.ghosts?al(t):[],l=this.ghosts.geometry;for(let x of["place","size","aPlace","aSize"])l.setAttribute(x,new sa(new Float32Array(o.flatMap(s=>s[x])),3));l.setAttribute("tint",new sa(new Float32Array(o.flatMap(x=>x.colour)),3)),l.instanceCount=o.length,this.ghosts.visible=o.length>0;let i=7,c=()=>(i=i*16807%2147483647)/2147483647-.5,n=t.round<.99&&t.blades*3<=Jr?3:1,g=t.blades*n,d=[],m=Array.from({length:t.blades},()=>[1+c()*t.rough*2,c()*t.rough*2]);for(let x=0;x<t.blades;x++){let[s,u]=m[x],[f,h]=m[(x+1)%t.blades],T=2*Math.PI/t.blades,k=t.turn+x*T+u,_=t.turn+(x+1)*T+h;for(let b=0;b<n;b++){let v=b/n,A=(1-v)*s*Math.cos(k)+v*f*Math.cos(_),L=(1-v)*s*Math.sin(k)+v*f*Math.sin(_),z=Math.hypot(A,L),y=1+(1/z-1)*t.round*.35;d.push([A*y,L*y])}}d.forEach(([x,s],u)=>{let[f,h]=d[(u+1)%g];a.edge.value[u].set(x,s,f,h)}),a.edges.value=g,a.parts.value=n,a.keep.value=e==="eye"?1:.35,a.specks.value=e==="eye"?1:e==="photo"?.16:0,a.speck.value.forEach(x=>{let s=Math.sqrt(c()+.5)*.94,u=c()*2*Math.PI;x.set(s*Math.cos(u),s*Math.sin(u),.03+.055*(c()+.5))})}bake(e,t){let a=this.u;e.setRenderTarget(this.star),this.baked||(e.setClearColor(0,0),e.clear()),this.page.material=this.starPass;let o=Bs[this.name];for(let l=0;l<t&&this.baked<Va;l++){let i=this.baked++,c=(i*.618034+.5/Va)%1,n=400+300*c,g=(x,s)=>Math.exp(-(((n-x)/s)**2));a.colour.value.set((1.1*g(605,52)+.28*g(445,24))*.8,g(545,50)*.96,1.4*g(452,36)).multiplyScalar(1/Va),a.scale.value=(this.name==="eye"?250:this.name==="photo"?330:240)*540/n;let d=i*2.39996,m=(this.name==="eye"?.0085:.005)/o.starSize*Math.sqrt((i+.5)/Va);a.slip.value.set(m*Math.cos(d),m*Math.sin(d)),e.render(this.flatScene,this.camera)}a.gain.value=o.star*(this.name==="eye"?.013:this.name==="photo"?.115:.06)*Va/this.baked*st.smoothstep(this.baked,0,Va)}draw(e,t,a,o,l,i,c){if(this.name==="off"||this.strength<=0||!this.ready)return!1;let n=this.u,g=a.projectionMatrix.elements,d=Math.acos(1/i)+.355;n.up.value.set(0,Math.cos(d),Math.sin(d)),n.R.value=i;let m=-i*n.up.value.dot(l);if(m>0&&Math.sqrt(Math.max(0,i*i-m*m))<1-Gs*m*1.2)return!1;let x=l.clone().applyQuaternion(o.quaternion),s=x.clone().transformDirection(a.matrixWorldInverse);if(s.z>-.12)return!1;let u=-s.x/s.z,f=-s.y/s.z,h=Math.max(Math.abs(g[0]*u-g[8]),Math.abs(g[5]*f-g[9]))-1,T=1-st.smoothstep(h,.02,.42);if(T<=0)return!1;n.sun.value.set(u,f),n.view_.value.copy(a.projectionMatrix),n.power.value=this.strength*T;let k=e.getRenderTarget(),_=e.autoClear,b=e.getClearAlpha();e.getClearColor(this.clearing),e.autoClear=!1,this.baked<Va&&this.bake(e,c?Va:1),this.eye.position.setFromMatrixPosition(a.matrixWorld),this.eye.up.set(0,1,0).transformDirection(a.matrixWorld),this.eye.lookAt(x.clone().multiplyScalar(10).add(this.eye.position)),this.eye.updateMatrixWorld(),n.aim.value.setFromMatrix4(new ne().makeRotationFromQuaternion(o.quaternion.clone().invert()).multiply(new ne().extractRotation(this.eye.matrixWorld)));let v=[];t.traverseVisible(y=>{let S=y.material;(y===o||S&&(Array.isArray(S)?S.every(P=>P.transparent):S.transparent))&&v.push(y)});for(let y of v)y.visible=!1;let A=t.overrideMaterial,L=t.background;t.overrideMaterial=this.solid,t.background=null,e.setRenderTarget(this.probe),e.setClearColor(16777215,1),e.clear(),e.render(t,this.eye),t.overrideMaterial=A,t.background=L;for(let y of v)y.visible=!0;e.setRenderTarget(this.seen),this.page.material=this.seenPass,e.render(this.flatScene,this.camera);let z=e.getDrawingBufferSize(new pe).multiplyScalar(.5).ceil();return(this.lens.width!==z.x||this.lens.height!==z.y)&&this.lens.setSize(z.x,z.y),e.setRenderTarget(this.lens),e.setClearColor(0,1),e.clear(),e.render(this.lensScene,this.camera),e.setRenderTarget(k),this.page.material=this.overPass,e.render(this.flatScene,this.camera),e.setClearColor(this.clearing,b),e.autoClear=_,!0}read(e){let t=new Uint16Array(8);return e.readRenderTargetPixels(this.seen,0,0,2,1,t),Array.from(t,a=>+Pi.fromHalfFloat(a).toFixed(4))}};var dl=2*Math.PI*6371,$r={march:[0,.78],june:[23,0],september:[0,.12],december:[-23,1]};function Os(r,e,t,a,o,l=!1){let i=Ps(ji().noise),c=i.material.uniforms,n={value:1},g=new gr(i.sky,n),d=new xr;e.add(i);let m=[0,0,0,0,0,0],x=new K,s={flown:0,minutes:720,km:400,flight:0,speed:0,season:"june",clouds:55,pitch:0,near:!1,band:!1,built:!1,mapped:!1,begun:!1};c.look.value.fromArray(ps.mixed),c.build.value.fromArray(vs.mixed),c.veils.value=.55,c.aurora.value.x=.6,c.lamps.value=1;function u(){let v=vo(s.flown/6371);c.lap.value=Number(s.band),c.close.value=Number(s.band),c.ocean.value=0,c.roof.value=12.5,c.lane.value=s.flown,c.bearing.value=v.bearing,c.region.value.set(v.lon,v.lat),c.R.value=1+s.km/6371}function f(){let[v,A]=[13,30];c.tone.value.fromArray(as.med),c.front.value.set(0,0),c.winter.value=$r[s.season][1],c.storm.value.set(0,0,0,1),c.origin.value.set(v*Math.PI/180,A*Math.PI/180),s.mapped=!0,u(),a()}let h=()=>{let v=s.minutes*Math.PI/720-Math.PI,A=c.region.value.y,L=$r[s.season][0]*Math.PI/180,z=Math.cos(L),y=Math.sin(L),S=Math.cos(v)*z,P=y*Math.cos(A)-S*Math.sin(A),R=y*Math.sin(A)+S*Math.cos(A),E=Math.acos(1/c.R.value)+.355,B=c.bearing.value,C=-Math.sin(v)*z*Math.cos(B)+P*Math.sin(B),V=P*Math.cos(B)+Math.sin(v)*z*Math.sin(B);return c.sun.value.set(C,V*Math.sin(E)+R*Math.cos(E),R*Math.sin(E)-V*Math.cos(E)),c.solar.value=st.clamp(R+.16,0,1),R},T={sunWay:{value:new K(0,1,0)},sunTone:{value:new jt},earthWay:{value:new K},earthTone:{value:new jt}};function k(){let v=h(),A=c.R.value,L=Math.acos(1/A)+.355;x.copy(c.sun.value).applyQuaternion(i.quaternion).normalize(),T.sunWay.value.copy(x),T.earthWay.value.set(0,-Math.cos(L),-Math.sin(L)).applyQuaternion(i.quaternion);let z=Math.asin(st.clamp(v,-1,1))+Math.acos(1/A),y=z/.0093,S=st.smoothstep,P=S(y,-.5,.6),R=P*(.55+.45*S(y,0,3)),E=P*(.2+.8*S(y,.2,5)),B=P*(.06+.94*S(y,.8,8));T.sunTone.value.setRGB(2.5*R,2.42*E,2.28*B);let C=S(v,-.16,.75),V=S(v,-.22,.1)*(1-S(v,.05,.45));T.earthTone.value.setRGB(.0022+.3*C+.03*V,.0032+.4*C+.022*V,.0065+.56*C+.024*V)}let _=()=>l?Promise.all([hr().then(v=>{i.sky.uniforms.tempests.value=v}),pr().then(v=>{i.sky.uniforms.veilmap.value=v})]).then(()=>{c.close.value=1}):i.zoom(r),b=Promise.all([i.patterns,i.geography.select("med",f),i.prepare(r,t,"lap").then(()=>{s.built=!0,o("Earth shaders")}),_().then(()=>{s.near=!0,o("maps near")}),i.circle(r).then(v=>{s.band=v,u(),o("maps round")})]).then(a);return i.geography.ready()&&f(),{space:i,uniforms:c,state:s,light:T,flare:d,dimmer:n,jobs:b,shine:k,place:u,get ready(){return s.mapped&&i.geography.ready()&&s.built&&s.near&&s.band},jump(v,A){let L=v/360*dl,z=vo(s.flown/6371).lon,y=vo(L/6371).lon;s.minutes=A===void 0?(s.minutes+(y-z)*720/Math.PI+2880)%1440:A*60,s.flown=L,u()},setFlare(v,A=1){d.choose(v),d.strength=A},advance(v){if(v&&s.speed){s.flight+=v;let y=vo(s.flown/6371).lon;s.flown+=v*s.speed;let S=vo(s.flown/6371).lon-y;s.minutes=(s.minutes+(S<-1?S+2*Math.PI:S)*720/Math.PI+1440)%1440,u()}let A=s.flight;i.rotation.set(s.pitch*Math.PI/180+.006*Math.sin(A*.113),.01*Math.sin(A*.072),.008*Math.sin(A*.133)),i.updateMatrixWorld(),c.windTravel.value.set(A*16e-5,0),c.aurora.value.y=A,c.opacity.value=s.clouds*.01,c.winter.value=$r[s.season][1],k();let L=gs("world",s.minutes,s.season),z=s.begun&&v?1-Math.exp(-v*.6):1;L.forEach((y,S)=>{m[S]+=(y-m[S])*z}),c.skyMix.value.set(m[0],m[1],m[2],m[3]),c.mist.value=m[4]<.03?0:m[4],c.frontal.value=m[5]<.02?0:m[5],c.breeze.value.set(A*.022,-A*.007),c.pulse.value=11+A,s.begun=!0},draw(v,A,L,z,y){return i.sky.draw(r,e,t,i,v,A,y),i.dress(),i.steady.draw(r,e,t,i,v,L||.0167,y,z),i.cover.done(),i.steady.picture},after(v,A){return v&&g.draw(r,i.steady.picture,s.flight),d.draw(r,e,t,i,c.sun.value,c.R.value,A)},prepareLater(){d.prepare(r,a),g.prepare(r)}}}var Vo=[[0,3.12,6.5,0,2.4,-6,3.5],[.05,3.12,7,4,2.5,3],[.05,3.12,7.7,3,2.3,14],[0,3.12,8.9,0,1.9,16],[0,1.72,13.5,0,1.5,24],[0,1.62,15.8,0,1.6,27,.6],[-.5,1.62,17.9,-3.2,1.35,15.2,1.8],[.3,1.6,19.1,-.4,1.1,24],[1.1,1.6,20.5,2.6,.9,25,1.2],[1.8,1.6,20.5,1.9,.1,14],[1.8,-.1,16.9,1.8,-2.1,10.5],[1.75,-2.16,13.2,.2,-2.6,9.4,.8],[.5,-2.17,12.7,-.4,-2.5,19],[0,-2.17,14.8,0,-2.3,25],[0,-2.17,21.2,-1.2,-2.35,23.4],[-.55,-2.17,22.2,-3,-2.5,21.7],[-1.5,-2.15,22,-4.4,-2.9,20.8,2],[-.45,-2.17,22.1,.3,-2.3,18],[0,-2.17,20.6,0,-2.35,10],[0,-2.17,13,0,-2.4,0],[0,-2.17,8.3,0,-2.5,-3,1.2],[.9,-2.17,7.55,1.2,-2.6,0],[1.95,-2.15,6,.8,-2.9,-1],[1.95,-2.1,2.2,-.1,-3.9,-.9,3]],ul=1.25,hl=16,xo=Vo.map(r=>new K(r[0],r[1],r[2])),wr=Vo.map(r=>new K(r[3],r[4],r[5])),wo=[],Oa=[];{let r=0;Vo.forEach((e,t)=>{if(t){let a=xo[t].clone().sub(wr[t]).angleTo(xo[t-1].clone().sub(wr[t-1]));r+=Math.max(xo[t].distanceTo(xo[t-1])/ul,a*1.35,.5)}wo.push(r),r+=e[6]??0,Oa.push(r)})}var Vt=Oa[Oa.length-1],bo=Vt+hl;function Ds(r,e,t,a){let o=r[e],l=r[e+1],i=wo[e+1]-Oa[e],c=(s,u)=>s<=0||s>=r.length-1||Oa[s]>wo[s]?u.set(0,0,0):u.copy(r[s+1]).sub(r[s-1]).divideScalar(wo[s+1]-Oa[s-1]),n=c(e,new K),g=c(e+1,new K),d=t,m=d*d,x=m*d;return a.set(0,0,0).addScaledVector(o,2*x-3*m+1).addScaledVector(n,(x-2*m+d)*i).addScaledVector(l,-2*x+3*m).addScaledVector(g,(x-m)*i)}function Us(r,e,t){if(r>=Vt)return!1;let a=0;for(;a<Vo.length-1&&r>wo[a+1];)a++;if(r<=Oa[a]||a===Vo.length-1)return e.copy(xo[a]),t.copy(wr[a]),!0;let o=(r-Oa[a])/(wo[a+1]-Oa[a]);return Ds(xo,a,o,e),Ds(wr,a,o,t),!0}var ei=new WeakMap;function Ns(r,e){let t=ei.get(r);(!t||t.currentTime===null)&&(t=r.getAnimations().find(o=>o instanceof CSSAnimation&&o.animationName==="passFilm"),t?ei.set(r,t):ei.delete(r));let a=t?.effect?.getComputedTiming().progress;return a==null?Number(e.getPropertyValue("--flight")):a*2}var la=640,Da=413,ti=r=>st.smoothstep(r,0,1);function pl(r,e){let t=e/2,a=r%2?1:-1,o=Math.min(1,t/.61);return{x:a*(2.45+5.85*Math.sin(o*Math.PI/2)),y:r%4<2?3.92:1.55,z:-16+11*t+12*t*t,yaw:-a*1.52*ti((t-.18)/.67),fade:ti(t/.065)*ti((1-t)/.1)}}function vl(r,e,t,a){let o=new ne().multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse);o.multiply(r.matrixWorld).multiply(new ne().set(1/la,0,0,-.5,0,-1/Da,0,.5,0,0,1,0,0,0,0,1));let l=o.premultiply(new ne().set(t/2,0,0,t/2,0,-a/2,0,a/2,0,0,0,0,0,0,0,1)).elements;return l[8]=l[9]=l[11]=0,l[10]=1,"matrix3d("+l.join(",")+")"}var gl=`
varying vec2 tex;
void main(){
tex=uv;
gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`,xl=`
uniform sampler2D poster,cabin;
uniform float fade;
varying vec2 tex;
void main(){
vec4 front=texelFetch(cabin,ivec2(gl_FragCoord.xy),0);
vec4 card=texture2D(poster,tex);
if(front.a>=.998||card.a<.01)discard;
gl_FragColor=vec4(front.rgb+card.rgb*(1.-front.a),fade*card.a);
}`;function wl(r,e,t){let a=document.createElement("canvas");a.width=la,a.height=Da;let o=a.getContext("2d"),l=new Jo(a);l.anisotropy=4;let i={poster:{value:l},cabin:t.uniforms.moon,fade:{value:0}},c=new Ye({vertexShader:gl,fragmentShader:xl,uniforms:i,transparent:!0,depthTest:!1,depthWrite:!1,side:et});c.forceSinglePass=!0;let n=new me(e,c);n.scale.set(3.48,3.48*Da/la,1);let g="",d="",m,x=getComputedStyle(r);function s(u,f,h){let T=u.matches(".sidePick")?["",...Array.from(u.children,y=>y.textContent||"")]:Array.from(u.querySelectorAll("button:first-child > span"),y=>y.textContent||"");o.clearRect(0,0,la,Da),o.save(),o.beginPath(),o.roundRect(2,2,la-4,Da-4,24),o.clip(),o.fillStyle="#0a1326",o.fillRect(0,0,la,Da);let k=Math.round(Da*.79);if(m?.naturalWidth){let y=la*m.naturalHeight/m.naturalWidth;o.drawImage(m,0,(k-y)/2,la,y)}let _=o.createLinearGradient(0,0,0,k);_.addColorStop(0,"#03081bba"),_.addColorStop(.32,"#04092108"),_.addColorStop(.96,"#060c1df5"),o.fillStyle=_,o.fillRect(0,0,la,k);function b(y,S,P,R,E,B=la-48){o.font="bold "+R+"px system-ui",o.fillStyle=E;let C=y;if(o.measureText(C).width>B){for(;C.length&&o.measureText(C+"\u2026").width>B;)C=C.slice(0,-1);C+="\u2026"}o.fillText(C,S,P)}let[v="",A="",L="",z=""]=T;b(v.toUpperCase(),24,47,24,"#caffea",460),o.textAlign="right",b(A,la-24,47,24,"white",126),o.textAlign="left",b(L,24,k-60,40,"white"),b(z,24,k-21,25,"#d7e3f5"),f.forEach((y,S)=>{let P=y.getAttribute("aria-pressed")==="true",R=la/f.length;o.fillStyle=P||y.matches(":hover,:focus-visible")?"#204047":"#0e192c",o.fillRect(S*R,k,R,Da-k),o.save(),o.translate((S+.5)*R-19,(k+Da)/2-19),o.scale(38/24,38/24),o.lineWidth=1.8,o.lineJoin="round",o.lineCap="round",o.strokeStyle=o.fillStyle=P?"#bfffe2":"#dfedff";let E=new Path2D(y.querySelector("path")?.getAttribute("d")??"");y.querySelector("svg")?.getAttribute("fill")==="currentColor"&&o.fill(E),o.stroke(E),o.restore()}),o.strokeStyle=h?"#bcffe5":"#adbfdc95",o.lineWidth=h?10:4,o.stroke(),o.restore(),l.needsUpdate=!0}return{mesh:n,tile:r,css:x,update(u){n.position.set(u.x,u.y,u.z),n.rotation.y=u.yaw,n.updateMatrixWorld(),i.fade.value=u.fade;let f=r.querySelector("article,.sidePick");if(!f)return!1;let h=r.dataset.video+f.tagName;if(g!==h){g=h,d="",m&&(m.onload=null),m=new Image,m.onload=()=>{d=""};let b=f.style.getPropertyValue("--film-image").match(/\/thumbnails\/[\w-]{11}\.jpg/);b&&(m.src=b[0])}let T=Array.from(r.querySelectorAll("article div > button,.passActions > button")),k=r.matches(":hover,:focus-within"),_=(f.querySelector("small")?.textContent??"")+String(k)+T.map(b=>b.getAttribute("aria-pressed")+String(b.matches(":hover,:focus-visible"))).join();return _!==d&&(s(f,T,k),d=_),!0},dispose(){m&&(m.onload=null),l.dispose(),c.dispose(),r.style.removeProperty("z-index"),r.style.visibility="hidden"}}}function Ks(r,e,t){let a=r.closest?.(".asi-stage"),o=new we,l=new kt,i=new Map,c=new Zo,n=new ne,g=-1,d=-1,m=null,x=!1,s=-1/0,u,f=new pe,h=new Gi,T=[];a?.addEventListener("pointermove",b=>{let v=b;g=v.clientX,d=v.clientY},{capture:!0,signal:t}),a?.addEventListener("pointerleave",()=>{g=d=-1},{signal:t});function k(){m?.removeAttribute("data-pane"),m=null,u=void 0;for(let b of i.values())b.dispose();i.clear(),o.clear()}function _(b,v,A){let L=A&&a?.querySelector(".cinemaFlow");if(!L)return m&&k(),!1;L!==m&&(k(),m=L,u=getComputedStyle(L));let z=Number(u.opacity),y=!m.inert&&z>.2;if(y||m.removeAttribute("data-pane"),!z||m.dataset.browse==="true"&&m.inert)return!1;for(let[q,Z]of i)q.parentElement!==m&&(o.remove(Z.mesh),Z.dispose(),i.delete(q));for(let q of m.querySelectorAll(".filmPass"))if(!i.has(q)){let Z=wl(q,l,e);i.set(q,Z),o.add(Z.mesh)}let S=Array.from(i.values(),q=>{let Z=pl(Number(q.tile.dataset.pass),Ns(q.tile,q.css));return Z.fade*=z,Z});c.setFromProjectionMatrix(n.multiplyMatrices(v.projectionMatrix,v.matrixWorldInverse));let P=r.getBoundingClientRect(),R=0,E=!1;for(let{mesh:q,tile:Z,update:lt}of i.values()){let U=S[R++];if(q.visible=Z.dataset.playing!=="true"&&U.fade>0&&lt(U)&&c.intersectsObject(q),!q.visible){Z.style.visibility="hidden";continue}E=!0,Z.style.transform=vl(q,v,P.width,P.height),Z.style.zIndex=String(1e3-Math.round(v.position.distanceTo(q.position)*10)),Z.style.visibility=U.fade>.2?"visible":"hidden"}if(!E)return m.removeAttribute("data-pane"),!1;let B=b.autoClear;b.autoClear=!1;try{b.render(o,v)}finally{b.autoClear=B}if(!y)return!0;let C=(g-P.left)/P.width,V=(P.bottom-d)/P.height,H=performance.now();if(r.hasAttribute("data-free")||C<0||C>=1||V<0||V>=1)return m.removeAttribute("data-pane"),!0;if(!x&&H-s>64){if(h.setFromCamera(f.set(2*C-1,2*V-1),v),s=H,T.length=0,!o.children.some(q=>q.visible&&h.intersectObject(q,!1,T).length))return m.removeAttribute("data-pane"),!0;x=!0,e.throughPane(b,C,V).then(q=>{if(m===L&&!t.aborted){let Z=Math.abs(g-P.left-C*P.width)<12&&Math.abs(P.bottom-d-V*P.height)<12;L.toggleAttribute("data-pane",q&&Z&&!L.inert&&!r.hasAttribute("data-free"))}}).finally(()=>{x=!1})}return!0}return{draw:_,dispose(){k(),l.dispose()}}}var br=class{progress=0;manual=null;exploring=!1;home=new ha;offset=new ha;point=new K;inverse=new ha;facing=new ha;aim=new ne;middle=new K(be.x,be.y,be.z);up=new K(0,1,0);reset(e){this.home.copy(e).invert(),this.progress=0,this.manual=null,this.exploring=!1}look(){this.exploring=!0,this.manual=null}zoom(e){return this.exploring?!1:(this.manual=st.clamp((this.manual??this.progress)-Math.log(e)*1.65,0,1.05),!0)}get centered(){return!this.exploring}focus(){this.manual=1}playback(){this.manual=null}apply(e,t,a,o,l=0){let i=Math.tan(e.fov*Math.PI/360),c=Math.max(be.half/e.aspect,be.high)/(.93*i),n=this.manual??(t&&!this.exploring?1:0);if(l&&!t&&!this.exploring&&this.manual===null){let f=e.position.z-be.z,h=be.high*l/(224*i);if(f>h&&f>c){let T=Math.min(1,(f-h)/(f-c));n=.5-Math.sin(Math.asin(1-2*T)/3)}}let g=this.manual!==null?.36:t&&!this.exploring?.85:.58,d=a/g,m=this.progress=o?n:st.clamp(n,this.progress-d,this.progress+d);if(!m)return n!==m;let x=Math.min(1,m),s=x*x*(3-2*x),u=e.position;if(u.x*=1-s,u.y=be.y+(u.y-be.y)*(1-s)**3,u.z+=(be.z+c/Math.max(1,m)-u.z)*s,this.offset.multiplyQuaternions(this.home,e.quaternion),this.aim.lookAt(u,this.middle,this.up),this.facing.setFromRotationMatrix(this.aim).multiply(this.offset),e.quaternion.slerp(this.facing,1-(1-s)**5),!this.exploring&&s<1){this.inverse.copy(e.quaternion).invert();let f=Math.tan(e.fov*Math.PI/360)*.985,h=0;for(let T of[-be.half,be.half])for(let k of[-be.high,be.high]){let _=this.point.set(T,k,0).add(this.middle).sub(u).applyQuaternion(this.inverse);h=Math.max(h,_.z+Math.max(Math.abs(_.x)/e.aspect,Math.abs(_.y))/f)}e.translateZ(h)}return m!==n}};var yr="void main(){gl_Position=vec4(position.xy,0.,1.);}",bl=`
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
}`,yl=`
precision highp float;precision highp int;
uniform sampler2D once,before;uniform highp sampler2D depth;
uniform mat4 now,then_;uniform vec2 size,shake;uniform float share,scale,crowd;uniform bool moving,held;
vec4 one(ivec2 q){vec4 c=texelFetch(once,q,0);if(crowd>.5&&abs(c.a-.94510)<.003)c.a=1.5;return c;}
void main(){
ivec2 p=ivec2(gl_FragCoord.xy),last=ivec2(size)-1;vec4 c;float share=share;bool moving=moving,alive=false,fresh=false;
if(crowd>.5&&share<1.){
ivec2 e=textureSize(once,0)-1,m=scale<1.?clamp(ivec2(floor(gl_FragCoord.xy*scale-shake)),ivec2(0),e):p;bool was=texelFetch(before,ivec2(gl_FragCoord.xy),0).a>1.2;
for(int i=0;i<9&&!alive;i++)alive=one(clamp(m+ivec2(i%3-1,i/3-1),ivec2(0),e)).a>1.2;
fresh=alive||was;if(fresh){moving=true;share=max(share,.24);}
}
if(held&&!fresh){gl_FragColor=texelFetch(before,ivec2(gl_FragCoord.xy),0);return;}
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
}`,Tl=`
precision highp float;uniform sampler2D from;uniform vec2 size;
void main(){vec3 s=vec3(0.);ivec2 p=ivec2(gl_FragCoord.xy)*4;for(int i=0;i<4;i++){vec4 c=texelFetch(from,min(p+ivec2(i&1,i>>1)*2+ivec2(0,i&1),ivec2(size)-1),0);float m=c.a<.975?0.:clamp((1.-c.a)/.0196,0.,1.);s+=pow(max(c.rgb,0.),vec3(2.2))*m;}gl_FragColor=vec4(s*.25,1.);}`,Ml=`
precision highp float;uniform sampler2D from;uniform vec2 size;
void main(){vec2 uv=gl_FragCoord.xy/size;vec3 s=vec3(0.);float w[6]=float[6](.10,.17,.21,.21,.18,.13);
for(int l=1;l<7;l++){vec2 e=exp2(float(l))/size*.75;vec3 q=vec3(0.);for(int i=0;i<4;i++)q+=textureLod(from,uv+e*(vec2(i&1,i>>1)*2.-1.),float(l)).rgb;s+=q*.25*w[l-1];}
gl_FragColor=vec4(s,1.);}`;function Ws(r,e,t){let a=Math.max(0,Math.floor(e.x0*r.width)-t),o=Math.max(0,Math.floor(e.y0*r.height)-t);r.scissor.set(a,o,Math.min(r.width,Math.ceil(e.x1*r.width)+t)-a,Math.min(r.height,Math.ceil(e.y1*r.height)+t)-o),r.scissorTest=!0}var Tr=class{constructor(e,t,a){this.beat=a;this.uniforms={earth:{value:null},moon:{value:null},film:e,back:{value:new ne},eye:{value:new K},screenAt:{value:new K(t.x,t.y,t.z)},screenHalf:{value:new pe(t.half,t.high)},size:{value:new pe},dimmer:{value:1},shown:{value:1},crisp:{value:.35},scale:{value:1},halo:{value:null},glow:{value:.42}};let o={depthTest:!1,depthWrite:!1};this.lay=new Ye({vertexShader:yr,fragmentShader:bl,...o,blending:tt,uniforms:this.uniforms});let l=this.once;this.keep=new Ye({vertexShader:yr,fragmentShader:yl,...o,blending:tt,uniforms:{once:{value:l.texture},depth:{value:l.depthTexture},before:{value:null},now:{value:new ne},then_:{value:this.then_},size:{value:new pe},shake:{value:new pe},scale:{value:1},share:{value:1},moving:{value:!1},held:{value:!1},crowd:this.crowd}}),this.under=new me(new kt(2,2),new Ye({vertexShader:yr,fragmentShader:"uniform sampler2D calm;void main(){gl_FragColor=texelFetch(calm,ivec2(gl_FragCoord.xy),0);}",...o,blending:tt,uniforms:{calm:{value:null}}})),this.under.frustumCulled=!1,this.under.matrixAutoUpdate=!1,this.under.renderOrder=-2e9,this.halos=[Tl,Ml].map(i=>new Ye({vertexShader:yr,fragmentShader:i,...o,blending:tt,uniforms:{from:{value:null},size:{value:new pe}}})),this.uniforms.halo.value=this.small[1].texture,this.page=new me(new kt(2,2),this.lay),this.page.frustumCulled=!1,this.flat.add(this.page),this.plain=this.page.geometry}beat;piece=new Vi;once=new Ee(4,4,{samples:4,generateMipmaps:!1,minFilter:We,magFilter:We,stencilBuffer:!0,resolveStencilBuffer:!1,depthTexture:new $o(4,4,_i,void 0,void 0,void 0,void 0,void 0,void 0,Ai)});calm;kept=null;slow=0;under;means=[0,1].map(()=>new Ee(4,4,{type:ot,depthBuffer:!1,generateMipmaps:!1,minFilter:oe,magFilter:oe}));small=[0,1].map(e=>new Ee(4,4,{type:ot,depthBuffer:!1,generateMipmaps:e===0,minFilter:e===0?Ve:oe,magFilter:oe}));turn=0;beats=0;view=new ne;then_=new ne;crowd={value:0};steady=!0;uniforms;lay;keep;page;plain;cover;hid=!1;doubt=0;flat=new we;halos;camera=new vt;seen="";clearing=new jt;count=0;scale=1;longest=22;prepare(e,t,a){let o=e.getRenderTarget();e.setRenderTarget(this.once);let l=e.compileAsync(t,a);return e.setRenderTarget(o),l}ready(e){let t=e.getRenderTarget(),a=[[this.lay,null],[this.keep,this.means[0]],[this.halos[0],this.small[0]],[this.halos[1],this.small[1]]].map(([o,l])=>{let i=new we,c=new me(this.plain,o);return c.frustumCulled=!1,i.add(c),e.setRenderTarget(l),e.compileAsync(i,this.camera)});return e.setRenderTarget(t),Promise.all(a)}get span(){return Math.round(this.longest/(this.scale*this.scale))}get settled(){return this.count>=this.span}async throughPane(e,t,a){let o=this.once,l=new Uint8Array(4);try{return await e.readRenderTargetPixelsAsync(o,Math.floor(t*o.width),Math.floor(a*o.height),1,1,l),l[3]<204}catch{return!1}}draw(e,t,a,o,l,i=!1,c=!1,n=null,g=null){let d=e.getDrawingBufferSize(this.uniforms.size.value),m=this.uniforms,x=Math.ceil(d.x*this.scale),s=Math.ceil(d.y*this.scale);if(this.once.width!==x||this.once.height!==s){let v=x*s>6e6?2:4;v!==this.once.samples&&(this.once.samples=v,this.once.dispose()),this.once.setSize(x,s)}if(this.means[0].width!==d.x||this.means[0].height!==d.y){for(let v of this.means)v.setSize(d.x,d.y);for(let v of this.small)v.setSize(Math.ceil(d.x/4),Math.ceil(d.y/4));this.seen="",i=!0}a.updateMatrixWorld();let u=!!this.cover?.on;u!==this.hid&&(this.hid=u,this.doubt=u?0:12),this.doubt>0&&(this.doubt--,c=!0),this.page.geometry=u?this.cover.frame:this.plain;let f=[...a.matrixWorld.elements,...a.projectionMatrix.elements].join(),h=!1;f!==this.seen||i?(h=this.seen!==""&&!i&&this.steady,this.seen=f,this.count=h?Math.min(this.count,8):0):c&&this.steady&&(h=!0,this.count=Math.min(this.count,8));let T=e.getRenderTarget(),k=e.autoClear,_=e.getClearAlpha();e.getClearColor(this.clearing),e.autoClear=!1,this.view.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),m.back.value.copy(this.view).invert(),m.eye.value.setFromMatrixPosition(a.matrixWorld);let b=!l&&!h&&this.count>=this.span?n:null;if(this.count<this.span||l||b){let v=b??{x0:0,y0:0,x1:1,y1:1},A=this.kept,L=!!g&&!h,z=L&&(g.fresh||!A||!b||A.x0>v.x0||A.y0>v.y0||A.x1<v.x1||A.y1<v.y1),y=b?this.count:++this.count,S=++this.beats,P=a.projectionMatrix,R=P.elements[8],E=P.elements[9],B=(q,Z)=>{let lt=1,U=0;for(;q;)lt/=Z,U+=lt*(q%Z),q=Math.floor(q/Z);return U},C=this.keep.uniforms.shake.value;if(C.set(0,0),y>1){let q=(z?++this.slow:S)%128+1;C.set(B(q,2)-.5,B(q,3)-.5),P.elements[8]+=C.x*2/x,P.elements[9]+=C.y*2/s}if(this.beat.value=S*.61803%1,b&&Ws(this.once,b,3),e.setClearColor(0,0),e.setRenderTarget(this.once),u&&t.add(this.cover.lid),L){if(z){g.only("station"),this.once.resolveDepthBuffer=!1,e.clear(),e.render(t,a),this.once.resolveDepthBuffer=!0;let q=this.calm??=new Ee(4,4,{depthBuffer:!1,generateMipmaps:!1,minFilter:We,magFilter:We});(q.width!==x||q.height!==s)&&q.setSize(x,s),e.initRenderTarget(q);let Z=this.once.scissor;b?(this.piece.min.set(Z.x,Z.y),this.piece.max.set(Z.x+Z.z,Z.y+Z.w)):(this.piece.min.set(0,0),this.piece.max.set(x,s)),e.copyTextureToTexture(this.once.texture,q.texture,this.piece,this.piece.min),this.kept={...v},e.setRenderTarget(this.once)}this.under.material.uniforms.calm.value=this.calm.texture,t.add(this.under),g.only("guests"),e.clear(),e.render(t,a),t.remove(this.under),g.only("all")}else this.kept=null,e.clear(),e.render(t,a);u&&t.remove(this.cover.lid),P.elements[8]=R,P.elements[9]=E;let V=this.keep.uniforms,H=this.means[this.turn^1];if(b&&Ws(H,b,0),V.before.value=this.means[this.turn].texture,V.now.value.copy(m.back.value),V.size.value.copy(d),V.share.value=h?Math.max(.1,1/y):1/Math.min(y,this.span),V.moving.value=h,V.held.value=L&&!z,L&&z&&b&&(V.share.value=Math.max(V.share.value,.09)),V.scale.value=m.scale.value=x===d.x?1:x/d.x,this.page.material=this.keep,e.setRenderTarget(H),e.render(this.flat,this.camera),this.then_.copy(this.view),b){let q=H.scissor;this.piece.min.set(q.x,q.y),this.piece.max.set(q.x+q.z,q.y+q.w),e.copyTextureToTexture(H.texture,this.means[this.turn].texture,this.piece,this.piece.min),this.once.scissorTest=H.scissorTest=!1}else this.turn^=1;b||this.halos.forEach((q,Z)=>{q.uniforms.from.value=Z?this.small[0].texture:this.means[this.turn].texture,q.uniforms.size.value.set(Z?this.small[0].width:d.x,Z?this.small[0].height:d.y),this.page.material=q,e.setRenderTarget(this.small[Z]),e.render(this.flat,this.camera)})}m.earth.value=o,m.moon.value=this.means[this.turn].texture,e.setRenderTarget(T),e.setClearColor(this.clearing,_),this.again(e),e.autoClear=k}get waiting(){return this.count<this.span||this.doubt>0||!!this.cover?.on!==this.hid}again(e){let t=e.autoClear;e.autoClear=!1,this.page.material=this.lay,e.render(this.flat,this.camera),e.autoClear=t}};var Is=ka("grain",()=>{let e=new Uint8Array(4194304),t=(m,x,s=m)=>{let u=x*7919+13,f=()=>(u=Math.imul(u^u>>>15,2246822519)+2654435769|0,u^=u>>>13,(u>>>0)/4294967296),h=new Float32Array(m*s),T=new Float32Array(m*s);for(let k=0;k<h.length;k++){let _=f()*6.28318;h[k]=Math.cos(_),T[k]=Math.sin(_)}return(k,_)=>{let b=k*m/1024,v=_*s/1024,A=Math.floor(b),L=Math.floor(v),z=b-A,y=v-L,S=z*z*z*(z*(z*6-15)+10),P=y*y*y*(y*(y*6-15)+10),R=(C,V)=>{let H=(L+V)%s*m+(A+C)%m;return h[H]*(z-C)+T[H]*(y-V)},E=R(0,0),B=R(0,1);return(E+(R(1,0)-E)*S)*(1-P)+(B+(R(1,1)-B)*S)*P}},a=new Float32Array(1024*1024);{let m=77,x=()=>{m=m+1831565813|0;let u=Math.imul(m^m>>>15,1|m);return u=u+Math.imul(u^u>>>7,61|u)^u,((u^u>>>14)>>>0)/4294967296},s=66;for(let u=0;u<s*s;u++){let f=(u%s+1.1*x())*1024/s,h=(Math.floor(u/s)+1.1*x())*1024/s,T=7+x()*9,k=.55+x()*.45,_=x()*6.283,b=Math.cos(_),v=Math.sin(_),A=x()*6.283,L=3.4+x()*3.4,z=.12+.55*x(),y=Math.ceil(L*T/2.1),S=4.2+x()*1.2;for(let P=0;P<=y;P++){let R=A+L*P/y,E=T*(1-.45*P/y)*(1+.1*Math.sin(R*3+u)),B=E*Math.cos(R),C=E*k*Math.sin(R),V=f+B*b-C*v,H=h+B*v+C*b,q=z+.08*Math.sin(Math.PI*P/y),Z=Math.round(V),lt=Math.round(H),U=Math.ceil(S);for(let te=-U;te<=U;te++)for(let re=-U;re<=U;re++){let ht=((Z+re-V)**2+(lt+te-H)**2)/(S*S);if(ht>=1)continue;let Tt=q-.32+.32*Math.sqrt(1-ht)+.03*Math.sin(P*1.3+re*.9-te*.7),ke=(lt+te&1023)*1024+(Z+re&1023);Tt>a[ke]&&(a[ke]=Tt)}}}}let o=t(256,3),l=[4,8,16,32,64,128].map((m,x)=>t(m,10+x)),i=t(170,30,14),c=t(14,31,170),n=t(340,40),g=t(128,41),d=m=>Math.max(0,Math.min(255,m*255));for(let m=0,x=0;m<1024;m++)for(let s=0;s<1024;s++,x+=4){e[x]=d(a[m*1024+s]*1.27),e[x+1]=d(.5+.62*(i(s,m)+c(s,m)));let u=0,f=.62;for(let h of l)u+=h(s,m)*f,f*=.6;e[x+2]=d(.5+u*.95),e[x+3]=d(.5+.75*n(s,m)+.35*g(s,m))}return e}),js=ka("hide",()=>{let e=new Float32Array(262144),t=(i,c,n)=>{let g=Math.imul(i*374761393+c*668265263+n*1442695041|0,1274126177);return g=Math.imul(g^g>>>13,1103515245),((g^g>>>16)>>>0)/4294967296};for(let[i,c,n,g]of[[30,.74,1,.26],[67,.26,2,.22]]){let d=new Float32Array(i*i),m=new Float32Array(i*i),x=new Float32Array(i*i);for(let s=0;s<i;s++)for(let u=0;u<i;u++){let f=s*i+u;d[f]=.5+(t(u,s,n)-.5)*.92,m[f]=.5+(t(u,s,n+9)-.5)*.92,x[f]=.82+.18*t(u,s,n+5)}for(let s=0;s<512;s++)for(let u=0;u<512;u++){let f=(u+1.6*Math.sin(s*6.2832/512*5))*i/512,h=(s+1.6*Math.sin(u*6.2832/512*4))*i/512,T=Math.floor(f),k=Math.floor(h),_=9,b=9,v=1,A=0,L=0;for(let y=-1;y<=1;y++)for(let S=-1;S<=1;S++){let P=((k+y)%i+i)%i*i+((T+S)%i+i)%i,R=T+S+d[P]-f,E=k+y+m[P]-h,B=R*R+E*E;B<_&&(_=B,v=x[P],A=R,L=E)}for(let y=-1;y<=1;y++)for(let S=-1;S<=1;S++){let P=((k+y)%i+i)%i*i+((T+S)%i+i)%i,R=T+S+d[P]-f,E=k+y+m[P]-h,B=R-A,C=E-L,V=Math.hypot(B,C);V>1e-4&&(b=Math.min(b,((R+A)*B+(E+L)*C)/(2*V)))}let z=Math.min(1,Math.max(0,b/g));e[s*512+u]+=c*z*z*(3-2*z)*v}}let a=new Uint8Array(512*512*4),o=i=>Math.max(0,Math.min(255,i*255)),l=(i,c)=>e[(c&511)*512+(i&511)];for(let i=0,c=0;i<512;i++)for(let n=0;n<512;n++,c+=4)a[c]=o(.5+.9*(l(n-1,i)-l(n+1,i))),a[c+1]=o(.5+.9*(l(n,i-1)-l(n,i+1))),a[c+2]=o(l(n,i)),a[c+3]=255;return a}),ai=(r,e)=>{let t=Ea(r,e,e);return t.wrapS=t.wrapT=at,t.generateMipmaps=!0,t.minFilter=Ve,t.magFilter=oe,t.anisotropy=8,t};var yo=class r{constructor(e,t,a,o=a){this.size=e;this.middle=t;this.reach=a;this.deep=o;this.target=r.map(e)}size;middle;reach;deep;target;matrix=new ne;scene=new we;camera=new Ei(-1,1,1,-1,1,80);last=new K;plain=new mt({glslVersion:ft,colorWrite:!1,side:yi,vertexShader:"precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"precision highp float;void main(){}"});static map(e){let t=new Ee(e,e,{format:Gt,generateMipmaps:!1,minFilter:We,magFilter:We}),a=new $o(e,e,ki);return a.compareFunction=zi,a.minFilter=a.magFilter=oe,t.depthTexture=a,t}add(e,t=this.scene){let a=new me(e,this.plain);a.frustumCulled=!1,t.add(a)}again(){this.last.set(0,0,0)}draw(e,t){if(this.last.angleTo(t)<9e-4&&this.last.lengthSq())return!1;this.aim(t),this.matrix.copy(this.next);let a=e.getRenderTarget(),o=e.autoClear;return e.autoClear=!0,e.setRenderTarget(this.target),e.render(this.scene,this.camera),e.setRenderTarget(a),e.autoClear=o,!0}next=new ne;aim(e){this.last.copy(e);let t=this.camera,a=this.reach;t.left=t.bottom=-a,t.right=t.top=a,t.near=1,t.far=2*this.deep+2,t.updateProjectionMatrix(),t.up.set(0,0,1),Math.abs(e.z)>.9&&t.up.set(1,0,0),t.position.copy(this.middle).addScaledVector(e,this.deep+1),t.lookAt(this.middle),t.updateMatrixWorld(),this.next.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse)}steps=[];get busy(){return this.steps.length>0}begin(e,t,a){this.aim(e);let o=this.scene.children.filter(c=>c.visible),l=o.reduce((c,n)=>c+t(n),0);this.steps=[[]];let i=0;for(let c of o)i>l/a*this.steps.length&&this.steps.length<a&&this.steps.push([]),this.steps[this.steps.length-1].push(c),i+=t(c),c.visible=!1;this.fresh=!0}fresh=!1;step(e,t){let a=this.steps.shift(),o=e.getRenderTarget(),l=e.autoClear;for(let c of a)c.visible=!0;e.autoClear=this.fresh,this.fresh=!1,e.setRenderTarget(t),e.render(this.scene,this.camera),e.setRenderTarget(o),e.autoClear=l;for(let c of a)c.visible=!1;if(this.steps.length)return null;let i=this.target;return this.target=t,this.matrix.copy(this.next),i}stop(){this.steps=[]}};var oi={Backlight:[.16,.07,.022,0,.6,0,.05,0,0,17],Bark:[.16,.1,.065,0,.9,0,.05,0,0,7],"Bottle amber":[.33,.095,.012,0,.02,0,.05,0,0,21],"Bottle blue":[.1,.25,.55,0,.02,0,.05,0,0,21],"Bottle clear":[.93,.97,.96,0,.02,0,.05,0,0,21],"Bottle green":[.05,.17,.05,0,.02,0,.05,0,0,21],Boucle:[.46,.385,.3,0,.95,0,.05,.35,0,4],Brass:[.8,.52,.2,1,.22,0,.05,0,0,0],"Brass brushed":[.8,.55,.265,.92,.17,0,.05,0,0,2],"Cabin window":[.05,.05,.06,0,.45,0,.05,0,0,10],Carpet:[.2,.145,.1,0,.95,0,.05,.25,0,4],"Carpet blue":[.027,.046,.075,0,.95,0,.05,.25,0,4],China:[.84,.81,.765,0,.16,.7,.05,0,0,0],Coffee:[.03,.012,.006,0,.12,0,.05,0,0,0],Curtain:[.66,.57,.46,0,.85,0,.05,.3,0,18],"Deck floor":[.15,.168,.195,0,.5,.45,.1,0,0,25],"Denim blue":[.05,.1,.21,0,.86,0,.05,.3,0,5],"Door white":[.72,.7,.67,0,.42,.45,.2,0,0,0],"Drinking glass":[1,1,1,0,0,0,.05,0,0,21],Duvet:[.8,.76,.69,0,.88,0,.05,.3,0,18],"Enamel panel":[.7,.68,.65,0,.42,.45,.2,0,0,0],"Enamel shell":[.8,.765,.72,0,.32,1,.05,0,0,1],"Enamel white":[.8,.765,.72,0,.32,1,.05,0,0,1],"Felt dark":[.022,.024,.02,0,.95,0,.05,.3,0,18],"Frosted glass":[.86,.92,.94,0,.42,0,.05,0,0,23],"Fur cream":[.7,.56,.39,0,.7,0,.05,.3,0,0],Glass:[1,1,1,0,0,0,.05,0,0,24],"Glass blue":[.03,.09,.17,0,.06,1,.05,0,0,0],Hole:[.012,.012,.013,0,.5,0,.05,0,0,0],Insulation:[.6,.58,.55,0,.42,.45,.2,0,0,0],Label:[.72,.66,.54,0,.7,0,.05,0,0,26],"Label dark":[.03,.035,.05,0,.6,0,.05,0,0,0],"Lamp opal":[.55,.48,.4,0,.45,0,.05,0,0,10],"Lamp small":[.55,.48,.4,0,.45,0,.05,0,0,10],"Leaf broad":[.025,.085,.026,0,.24,0,.05,0,.45,8],"Leaf fern":[.085,.2,.03,0,.5,0,.05,0,.45,8],"Leaf grass":[.12,.215,.045,0,.45,0,.05,0,.45,8],"Leaf ivy":[.04,.11,.026,0,.33,0,.05,0,.34,8],"Leaf pothos":[.058,.155,.028,0,.38,0,.05,0,.32,8],"Leather tan":[.36,.17,.075,0,.45,0,.05,0,0,0],"Light amber":[1,.54,.22,0,.45,0,.05,0,0,10],"Light cool":[.62,.86,1,0,.45,0,.05,0,0,10],"Light position":[1,.86,.66,0,.5,0,.05,0,0,10],"Light warm":[1,.58,.23,0,.5,0,.05,0,0,10],Linen:[.7,.62,.51,0,.9,0,.05,.3,0,18],Mirror:[.9,.9,.9,1,.02,0,.05,0,0,0],Moss:[.08,.11,.02,0,.95,0,.05,0,0,9],Nozzle:[.075,.062,.055,.9,.34,0,.05,0,0,0],"Oak edge":[.5,.37,.265,0,.46,0,.05,0,0,20],"Oak light":[.5,.37,.265,0,.46,0,.05,0,0,20],"Olive leaf":[.17,.21,.075,0,.5,0,.05,0,.45,8],Orange:[.8,.13,.022,0,.34,.5,.05,0,0,0],Pastry:[.55,.28,.09,0,.6,0,.05,0,0,0],"Petal coral":[.62,.17,.085,0,.6,0,.05,0,.35,27],"Petal white":[.74,.7,.62,0,.6,0,.05,0,.35,27],"Rubber black":[.012,.012,.014,0,.42,0,.05,0,0,0],"Screen frame":[.012,.012,.013,0,.35,0,.05,0,0,0],"Screen picture (swap the image here)":[.02,.02,.02,0,.35,0,.05,0,0,0],"Ship steel":[.62,.61,.6,.95,.3,0,.05,0,0,15],"Ship tiles":[.018,.018,.02,0,.62,0,.05,0,0,14],Soil:[.03,.02,.013,0,1,0,.05,0,0,9],"Solar cells":[.008,.018,.06,0,.2,1,.04,0,0,13],"Star sky":[.004,.01,.032,0,.25,1,.05,0,0,16],"Steel brushed":[.565,.54,.505,.8,.3,0,.05,0,0,2],"Steel dark":[.17,.17,.175,1,.36,0,.05,0,0,0],"Steel polished":[.7,.685,.66,1,.1,0,.05,0,0,19],"Steel rope":[.6,.58,.55,.9,.36,0,.05,0,0,0],"Steel warm":[.6,.555,.49,.8,.2,0,.05,0,0,2],Stem:[.095,.13,.045,0,.6,0,.05,0,0,0],"Stone green":[.02,.055,.042,0,.12,.6,.05,0,0,11],"Stone pot":[.6,.52,.43,0,.8,0,.05,0,0,6],"Stone white":[.47,.435,.385,0,.2,.6,.05,0,0,11],"Stripe blue":[.035,.13,.3,0,.34,.5,.05,0,0,0],"Velvet ivory":[.76,.67,.55,0,.85,0,.05,.3,0,18],"Wall blue":[.045,.075,.115,0,.5,.3,.05,0,0,0],"Wall cream":[.68,.6,.5,0,.92,0,.05,.3,0,18],Champagne:[.83,.7,.55,1,.12,0,.05,0,0,19],"Leather ivory":[.62,.525,.41,0,.45,.22,.22,.05,0,28],"Leather cognac":[.3,.112,.034,0,.42,.25,.2,.05,0,28],"Leather blue":[.04,.078,.16,0,.42,.25,.2,.08,0,28],"Hull plate":[.8,.765,.72,0,.34,.8,.1,0,0,1],"Station black":[.03,.031,.034,.25,.42,0,.05,0,0,0],"Station plate":[.66,.66,.645,.2,.4,0,.05,0,0,1],"Beta cloth":[.7,.68,.64,0,.9,0,.05,.2,0,18],Yellow:[.8,.48,.02,0,.45,0,.05,0,0,0],"Rail blue":[.02,.1,.36,0,.35,.4,.05,0,0,0],"Kapton gold":[.72,.4,.12,.75,.36,0,.05,0,0,29],Walnut:[.185,.094,.048,0,.4,.25,.18,0,0,3,0],"Walnut along":[.185,.094,.048,0,.4,.25,.18,0,0,3,2],"Walnut floor":[.235,.128,.07,0,.4,.3,.16,0,0,12],"Walnut lying":[.185,.094,.048,0,.4,.25,.18,0,0,3,1],Water:[.93,.97,1,0,0,0,.05,0,0,22]},ze={plain:0,leather:28,foil:29,enamel:1,brushed:2,wood:3,loops:4,denim:5,pot:6,bark:7,leaf:8,moss:9,glow:10,marble:11,boards:12,cells:13,tiles:14,ship:15,stars:16,backlight:17,cloth:18,polished:19,oak:20,glass:21,water:22,frosted:23,pane:24,deck:25,label:26,petal:27},To=Object.keys(oi);var Ot=r=>{let e=To.indexOf(r);if(e<0)throw Error("No skin "+r);return String(e)},Hs=`uniform highp sampler2D copies;
void copyOf(float id,out vec4 a,out vec4 b,out vec4 c,out vec4 d){int i=int(id+.5);ivec2 t=ivec2((i&1023)<<2,i>>10);a=texelFetch(copies,t,0);b=texelFetch(copies,t+ivec2(1,0),0);c=texelFetch(copies,t+ivec2(2,0),0);d=texelFetch(copies,t+ivec2(3,0),0);}
`,Qs=`precision highp float;precision highp int;precision highp sampler2D;
in vec3 position;in vec2 oct,uv;in uint spot;in float id;
uniform mat4 projectionMatrix,viewMatrix;uniform highp sampler2D shapes;
${Hs}
vec3 open(vec2 e){vec2 a=e/2047.*2.-1.;vec3 n=vec3(a,1.-abs(a.x)-abs(a.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
`,ri=Qs+`uniform sampler2D baked,bakedLamps;uniform int guestN;uniform vec4 guestAt[23];
out vec3 P,G,L;out vec2 U;out vec4 A;out vec3 B;flat out float pick,mirrored;flat out ivec2 what;flat out vec4 grow;
void main(){
vec4 m0,m1,m2,m3;copyOf(id,m0,m1,m2,m3);int shape=int(m3.z+.5)<<1;vec4 box=texelFetch(shapes,ivec2(shape,0),0);vec4 v=vec4(box.xyz+position*box.w,1.);L=v.xyz;
P=vec3(dot(m0,v),dot(m1,v),dot(m2,v));vec3 n=open(oct);G=vec3(dot(m0.xyz,n),dot(m1.xyz,n),dot(m2.xyz,n));grow=vec4(normalize(vec3(m0.z,m1.z,m2.z)+1e-6),box.z+box.w*.5);U=uv/texelFetch(shapes,ivec2(shape+1,0),0).x;pick=id;
mirrored=dot(cross(m0.xyz,m1.xyz),m2.xyz)<0.?-1.:1.;what=ivec2(int(spot>>24u),int(m3.y+.5));
uint c=spot&0xffffffu;
if(m3.x<0.||c==0xffffffu){A=vec4(1.);B=vec3(0.);}
else{int k=int(m3.x+.5)+int(c);ivec2 at=ivec2(k&4095,k>>12);A=texelFetch(baked,at,0);B=texelFetch(bakedLamps,at,0).rgb;}
A*=A;B*=B*B;
if(guestN>0&&(${["Leather ivory","Leather cognac","Leather blue"].map(r=>"what.x=="+Ot(r)).join("||")})){
float open_=1.;for(int i=0;i<guestN;i++){vec3 d=P-guestAt[i].xyz;if(dot(d,d)>.9)continue;vec3 r=vec3(guestAt[i].w,.36,guestAt[i].w);float e=length(d/r);open_*=1.-.90*clamp(-dot(G,normalize(d/(r*r)+1e-5))*.55+.5,0.,1.)*exp(-max(e-1.,0.)*r.x/.13);}
A*=open_;B*=open_;
}
gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`,ii=Qs+"void main(){vec4 a,b,c,d;copyOf(id,a,b,c,d);vec4 box=texelFetch(shapes,ivec2(int(d.z+.5)<<1,0),0);vec4 v=vec4(box.xyz+position*box.w,1.);gl_Position=projectionMatrix*viewMatrix*vec4(dot(a,v),dot(b,v),dot(c,v),1.);}",Ys=`in vec3 P,G,L;in vec2 U;in vec4 A;in vec3 B;flat in float pick,mirrored;flat in ivec2 what;flat in vec4 grow;
layout(location=0) out vec4 pixel;
uniform vec4 look[${To.length*3}];
`,Xs=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
uniform vec3 cameraPosition;uniform float probing,debug;uniform sampler2D hide;
${ar}
${Ys}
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
if(what.x==${Ot("Mirror")}){vec3 f=normalize(cross(dFdx(P),dFdy(P)));N=dot(f,N)<0.?-f:f;}
vec3 base=l0.rgb;float metal=l0.a,rough=l1.x,coat=l1.y,coatRough=l1.z,soft=l1.w,through=l2.x;vec3 bend=vec3(0.),glow=vec3(0.);float dark=1.;
vec3 q=abs(N);vec3 ax=q.x>q.y&&q.x>q.z?vec3(0.,0.,1.):vec3(1.,0.,0.),ay=q.y>q.x&&q.y>q.z?vec3(0.,0.,1.):vec3(0.,1.,0.);
vec2 flat_=vec2(dot(P,ax),dot(P,ay));
if(kind==${ze.enamel}){
vec2 w=flat_*.42;float a=tileAt(w).b,b=tileAt(w+vec2(.012,0.)).b,c=tileAt(w+vec2(0.,.012)).b;bend=(ax*(a-b)+ay*(a-c))*(zone==7?.055:mix(.055,.004,smoothstep(.9,.985,-N.y)));
if(zone==7){float t=tileAt(flat_*.083+.3).b,s=tileAt(vec2(flat_.x*.55,flat_.y*.045)).a;base*=.86+.20*t+.05*s;rough+=.10*s;coatRough+=.10*t;}
}else if(kind==${ze.brushed}){
float a=tileAt(U*vec2(.9,34.)).a,b=tileAt(U*vec2(.35,11.)+.37).a;
base*=.86+.28*mix(a,b,.4);rough+=.16*a;
vec3 t=dFdx(P)*dFdy(U.y)-dFdy(P)*dFdx(U.y);float l=dot(t,t);if(l>1e-20)bend=cross(N,t*inversesqrt(l))*(a-.5)*.05*(1.-smoothstep(.05,.30,finer.x*fwidth(U.y)*34.*18.));
}else if(kind==${ze.polished})rough+=.05*tileAt(flat_*.9).b;
else if(kind==${ze.wood}){
vec2 g=l2.z<.5?vec2(L.x+L.y,L.z):l2.z<1.5?vec2(L.y+L.z,L.x):vec2(L.x+L.z,L.y);
base=walnut(g+vec2(hash(floor(pick))*7.,0.),base,rough);
}else if(kind==${ze.boards}){
float r=floor(P.x/.145),x=fract(P.x/.145),y=P.z+hash(r+.5)*1.9,b=floor(y/1.9),h=hash2(vec2(r,b));
base=walnut(vec2(P.x+h*9.,y+h*5.),base,rough)*(.72+.46*h);
float w=finer.x*fwidth(P.x)/.145,e=min(x,1.-x),gap=1.-smoothstep(.006,.012+w,e),e2=min(fract(y/1.9),1.-fract(y/1.9))*13.1;gap=max(gap*min(1.,.02/max(w,.001)),(1.-smoothstep(.006,.012+w,e2))*min(1.,.02/max(w,.001)));
base*=1.-.75*gap;rough-=.05;bend=vec3(e<.03?(x<.5?-1.:1.)*.05:0.,0.,0.)*(1.-min(1.,w*8.));
}else if(kind==${ze.oak}){
vec2 g=what.x==${Ot("Oak light")}?(P.z>8.4?P.xy:vec2(U.y,P.y)):vec2(q.y>.6?P.z:P.y,q.x>.8?P.z:P.x);
float a=tileAt(vec2(g.x*3.3,g.y*.16)).b,f=tileAt(vec2(g.x*12.,g.y*.24)+.4).a,w=tileAt(vec2(g.x*.15,g.y*.02)+.7).b;
base=mix(vec3(.41,.29,.20),vec3(.51,.375,.265),smoothstep(.25,.5,a));base=mix(base,vec3(.59,.45,.335),smoothstep(.5,.75,a));
base=mix(base,vec3(.33,.225,.15),smoothstep(.40,.22,f)*.55);base=mix(base,vec3(.63,.50,.38),smoothstep(.35,.7,w)*.3);
}else if(kind==${ze.loops}){
bool wool=what.x==${Ot("Boucle")};float k=wool?3.4:5.6;vec2 w=flat_*k;const float e=.0012;
float h=tileAt(w).r,hx=tileAt(w+vec2(e,0.)).r,hy=tileAt(w+vec2(0.,e)).r;
bend=(ax*(h-hx)+ay*(h-hy))*(wool?2.2:1.9);
float big=tileAt(flat_*.13).b;
base*=(wool?mix(.88,1.52,h):mix(1.0,1.80,h))*(.90+.2*big);dark=mix(.62,1.07,h);
}else if(kind==${ze.leather}){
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
vec3 thread=what.x==${Ot("Leather ivory")}?vec3(.30,.125,.045):vec3(.72,.61,.45);
base=mix(base,thread*(.82+.3*fract(a/.0011)),on);rough=mix(rough,.75,on);coat*=1.-on;dark*=1.-.45*shade*near_;bend+=way*side*clamp(v/.00105,-1.,1.)*on*.8*near_;
}
}else if(kind==${ze.foil}){
float a=tileAt(L.xy*.9+hash(pick)).b,b=tileAt(L.xy*.9+hash(pick)+vec2(.006,0.)).b,c=tileAt(L.xy*.9+hash(pick)+vec2(0.,.006)).b;bend=(ax*(a-b)+ay*(a-c))*1.3;
vec2 g=vec2(L.x/.085,(abs(L.y)-.44)/.084),f=abs(fract(g)-.5),w=finer.x*fwidth(g)+1e-4;float near_=1.-smoothstep(.2,.5,max(w.x,w.y));base*=(.80+.4*a)*(1.-.35*near_*max(smoothstep(.47-w.x,.485,f.x),smoothstep(.47-w.y,.485,f.y)));
}else if(kind==${ze.denim}){
vec4 t=tileAt(flat_*2.6);float s=t.g,big=tileAt(flat_*.31).b;
base=mix(vec3(.022,.041,.085),vec3(.042,.078,.155),smoothstep(.2,.6,s));base=mix(base,vec3(.09,.145,.24),smoothstep(.50,.95,s)*.5);base*=.82+.32*big;
bend=(ax*(s-tileAt(flat_*2.6+vec2(.0012,0.)).g)+ay*(s-tileAt(flat_*2.6+vec2(0.,.0012)).g))*.35;
}else if(kind==${ze.cloth}){
float s=tileAt(flat_*3.4).g,big=tileAt(flat_*.31).b;base*=(.86+.22*s)*(.92+.16*big);
bend=(ax*(s-tileAt(flat_*3.4+vec2(.0012,0.)).g)+ay*(s-tileAt(flat_*3.4+vec2(0.,.0012)).g))*.16;
}else if(kind==${ze.pot}){float a=tileAt(flat_*1.1).b;base=mix(vec3(.46,.39,.31),vec3(.68,.60,.50),smoothstep(.3,.7,a));bend=(ax*(a-tileAt(flat_*1.1+vec2(.004,0.)).b)+ay*(a-tileAt(flat_*1.1+vec2(0.,.004)).b))*.5;}
else if(kind==${ze.bark}){vec2 w=flat_*vec2(4.,1.1);float a=tileAt(w).b;base=mix(vec3(.045,.028,.018),vec3(.27,.18,.12),smoothstep(.3,.68,a));bend=(ax*(a-tileAt(w+vec2(.006,0.)).b)+ay*(a-tileAt(w+vec2(0.,.006)).b))*1.6;dark=smoothstep(.1,.5,a)*.5+.5;}
else if(kind==${ze.leaf}){
float r=hash(pick);
if(what.x==${Ot("Olive leaf")}){base=mix(vec3(.075,.115,.035),vec3(.17,.21,.075),smoothstep(0.,.55,r));base=mix(base,vec3(.36,.36,.16),smoothstep(.55,1.,r));if(!gl_FrontFacing)base=mix(base,vec3(.34,.37,.26),.6);}
else{float n=tileAt(L.xy*1.7+r).b;r=mix(r,n,.4);base=mix(base*.55,base*1.25,smoothstep(.1,.6,r));base=mix(base,base*vec3(2.0,1.55,1.5),smoothstep(.62,.95,r)*.7);float mid=abs(U.x-1.);base=mix(base*1.8+.02,base,smoothstep(0.,.07,mid));
if(L.z>0.)dark=mix(.16,1.,smoothstep(.0,.13,L.z))*(.40+.48*max(0.,dot(N,grow.xyz)));}
}else if(kind==${ze.deck}){
vec2 c=P.xz+vec2(0.,.75),g;float cut=1.;
if(zone==5){float r=length(c),k=(r-2.52)/.86;g=vec2(k,atan(c.y,c.x)*3.8197186*(k<0.?1.:1.)+.5*mod(floor(k),2.));cut=.86;if(r<2.52)g=vec2(.5,atan(c.y,c.x)*3.8197186);float w=finer.x*fwidth(r)/.86+.0035;vec2 e=vec2(min(fract(g.x),1.-fract(g.x)),min(fract(g.y),1.-fract(g.y))*r*.2618/.86);cut=smoothstep(.0,w,min(e.x-.0015,e.y-.0015));cut=mix(1.,cut,min(1.,.0055/w));}
else{g=P.xz/.72+vec2(.5,.02);vec2 w=finer.x*fwidth(g)+.0045,e=min(fract(g),1.-fract(g))-.0015;cut=min(smoothstep(0.,w.x,e.x),smoothstep(0.,w.y,e.y));cut=mix(1.,cut,min(1.,.007/max(w.x,w.y)));}
float px=finer.x*fwidth(P.x)+finer.x*fwidth(P.z),big=tileAt(P.xz*.23).b,flake=0.,tone=0.;vec2 wob=(tileAt(P.xz*2.1).bb-.5)*vec2(.016,-.013);
for(int i=0;i<2;i++){
float k=i==0?57.:93.,c_=i==0?.83:.54,s_=i==0?.56:-.84;vec2 f=mat2(c_,s_,-s_,c_)*(P.xz+wob)*k,id=floor(f),o=vec2(hash2(id),hash2(id+71.3));float h=hash2(id+13.7+float(i)*5.),r=.08+.34*h*h,d=length((fract(f)-.5-(o-.5)*(1.-2.*r))*vec2(1.,.75+.6*o.y))-r;
float m=(1.-smoothstep(-.06,.06+px*k,d))*step(.52,h);m=mix(m,.12,smoothstep(.3,1.,px*k));if(m>flake){flake=m;tone=o.x;}
}
base*=(.82+.36*big)*(.94+.12*hash2(floor(g)));base=mix(base,mix(vec3(.30,.33,.37),vec3(.62,.50,.34),step(.74,tone)),flake*.55);base*=mix(.35,1.,cut);coat*=cut;
}else if(kind==${ze.label}){
float r=hash(pick),a=atan(L.y,L.x)*.038,z=L.z-.045,w=finer.x*fwidth(z)+1e-5;vec3 ink=r<.3?vec3(.05,.10,.20):r<.55?vec3(.22,.05,.035):r<.8?vec3(.04,.11,.07):vec3(.05,.04,.035);
base=mix(base,base*vec3(.82,.76,.66),step(.6,fract(r*7.)));vec2 q=vec2(mod(a+.0597,.1194)-.0597,z);
float mark=1.-smoothstep(-w,w,abs(length(q-vec2(0.,.044))-.0085)-.0011),dot_=1.-smoothstep(-w,w,length(q-vec2(0.,.044))-.0042);
float band=1.-smoothstep(-w,w,abs(z-.0052)-.0030),rows=0.;for(int i=0;i<4;i++){float y=.0165+float(i)*.0045,half_=i==3?.017:.011-.002*float(i);rows=max(rows,(1.-smoothstep(-w,w,abs(z-y)-(i==3?.0016:.0006)))*step(abs(q.x),half_)*(i==3?step(.22,fract(q.x*330.+r*9.)):step(.3,hash2(vec2(floor(q.x*900.),float(i)+r)))));}
base=mix(base,ink,max(max(mark,dot_),max(band,rows))*.88);
}else if(kind==${ze.petal}){
float t=U.y-1.,x=U.x-1.,v=tileAt(vec2(x*3.1+hash(pick),t*.3)).a;base*=(.60+.55*t)*(.90+.18*v);base=mix(vec3(.60,.36,.045),base,smoothstep(.10,.36,t));dark=mix(.35,1.,smoothstep(.0,.55,t));
}else if(kind==${ze.moss}){float a=tileAt(flat_*3.).b;base*=mix(.5,2.1,smoothstep(.3,.7,a));dark=.5+a;}
else if(kind==${ze.marble}){
vec2 w=flat_*.42+tileAt(flat_*.21).bb*.35;float a=tileAt(w).b,b=tileAt(flat_*.9).b,v=abs(a-.5);bool green=what.x==${Ot("Stone green")};
base=mix(base,green?vec3(.010,.026,.021):vec3(.37,.33,.285),smoothstep(.35,.7,b)*.6);base=mix(base,green?vec3(.62,.66,.56):vec3(.17,.13,.10),(green?.45:.62)*(1.-smoothstep(.0,green?.03:.022,v)));rough=.14;
}else if(kind==${ze.cells}){
vec2 c=vec2(L.x/.085,(abs(L.y)-.44)/.084),f=abs(fract(c)-.5),w=finer.x*fwidth(c)+1e-4;float near_=1.-smoothstep(.10,.36,max(w.x,w.y)),own=hash(floor(pick)*.37+step(0.,L.y)),v=hash2(floor(c)+own*31.);
base=mix(vec3(.014,.021,.082),vec3(.034,.047,.165),mix(own,v,mix(.25,.75,near_)));
float e=max(max(f.x,f.y),f.x+f.y-.43),wd=max(w.x,w.y),line=smoothstep(.472-wd,.480+wd*.4,e);base=mix(base,vec3(.52,.40,.25),mix(.07,line*.92,near_));
float x=L.x/.0125,g=finer.x*fwidth(x);base=mix(base,vec3(.17,.14,.15),.26*smoothstep(.43-g,.46,abs(fract(x)-.5))*(1.-smoothstep(.2,.5,g))*(1.-line));rough=.24;bend=(ax*(v-.5)+ay*(fract(v*7.)-.5))*.012*near_;
}else if(kind==${ze.tiles}){
vec2 h=U*3.2,s=vec2(1.,1.7320508),a=mod(h,s)-s*.5,b=mod(h-s*.5,s)-s*.5,g=dot(a,a)<dot(b,b)?a:b;g=abs(g);float e=max(g.x,dot(g,vec2(.5,.8660254))),w=finer.x*fwidth(e)+.004;
float n=tileAt(U*.21).b;base=mix(vec3(.012),vec3(.036,.036,.039),n)*mix(1.,.25,smoothstep(.46-w,.475,e)*min(1.,.03/w));rough=.5+.2*n;
}else if(kind==${ze.ship}){
float n=tileAt(vec2(L.x*.23+L.y*.23,L.z*.04)).b,f=tileAt(vec2(L.x*.1,L.z*1.4)).a;base*=.78+.32*n;rough=.36+.14*n+.10*f;bend=ay*(f-.5)*.03;
}else if(kind==${ze.glow}){
float on=.10+2.6*globes;
if(what.x==${Ot("Light position")})glow=vec3(1.,.86,.66)*2.4;
else if(what.x==${Ot("Light warm")})glow=lampTone*on;
else if(what.x==${Ot("Light cool")})glow=base*(1.3+1.2*globes);
else if(what.x==${Ot("Lamp opal")}){float f=max(0.,dot(N,V));glow=mix(vec3(1.,.50,.22),vec3(1.,.74,.46),f)*(.12+1.15*globes)*mix(.30,1.,f*sqrt(f));}
else if(what.x==${Ot("Cabin window")})glow=vec3(1.,.74,.46)*.9;
else if(what.x==${Ot("Lamp small")})glow=vec3(1.,.52,.21)*(.2+1.8*globes);
else glow=vec3(1.,.54,.22)*(.25+2.2*globes);
base=vec3(.6);
}else if(kind==${ze.backlight}){float a=tileAt(flat_*.35+tileAt(flat_*.2).b*.3).b;vec3 c=mix(vec3(.72,.19,.03),vec3(.95,.36,.085),smoothstep(.25,.5,a));c=mix(c,vec3(1.,.54,.20),smoothstep(.5,.75,a));glow=c*(.05+.55*globes);}
else if(kind==${ze.stars}){vec3 c=floor(L*46.),o=vec3(hash2(c.xy+c.z*3.1),hash2(c.yz+c.x*7.7),hash2(c.zx+c.y*1.3))-.5;float d=length(fract(L*46.)-.5-o*.5),r=hash2(c.xz+c.y*5.3);glow=vec3(.75,.86,1.)*smoothstep(.16,.05,d)*step(.80,r)*(.4+1.6*fract(r*37.));}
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
if(kind==${ze.leaf}&&what.x!=${Ot("Olive leaf")}){vec3 to=normalize(V+normalize(grow.xyz+vec3(0.,.8,0.)));col+=(globes*B*lampMax*lampGain[zone]*5.*LAMPS+earthTone*A.rgb*.8)*dark*(.30*pow(max(0.,dot(M,to)),64.)+.008);}
col+=glow;
if(any(isnan(col))||any(isinf(col)))col=vec3(0.);
if(debug>.5){pixel=debug<1.5?vec4(A.rgb,1.):debug<2.5?vec4(vec3(A.a),1.):debug<3.5?vec4(develop(B*lampMax*LAMPS*3.),1.):debug<4.5?vec4(N*.5+.5,1.):vec4(vec3(float(zone&1),float((zone>>1)&1),float(zone>>2)),1.);return;}
pixel=vec4(develop(col),kind==${ze.glow}||kind==${ze.backlight}?.98039:1.);
}`,Zs=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
uniform vec3 cameraPosition;uniform float probing;
${ar}
${Ys}
void main(){
int kind=int(look[what.x*3+2].y+.5),zone=what.y;vec3 tint=look[what.x*3].rgb;
vec3 N=normalize(G),V=normalize(cameraPosition-P);if(dot(N,V)<0.)N=-N;
float nv=dot(N,V),f=.030+.97*pow(1.-nv,5.);bool pane=kind==${ze.pane};
if(pane)f=(gl_FrontFacing==(mirrored>0.))?1.6*f/(1.+f):0.;
else f=kind==${ze.water}?f*.6:f*1.3+.03;
if(f<=0.)discard;
vec3 R=reflect(-V,N),c=mirror(P+N*.03*(pane?0.:1.),R,.035,zone);
float s=max(0.,dot(R,sunWay));// The sun in the glass is a small spot. Everywhere else there is no need to ask whether something stands before it.
if(s>.985)c+=sunTone*sunAt(P+R*.02,sunWay)*(smoothstep(.99985,.99996,s)*14.+.05*pow(s,900.));
if(kind==${ze.glass}||kind==${ze.frosted}){
float clear=kind==${ze.frosted}?0.:step(.9,tint.r),edge=pow(1.-nv,2.);
vec3 lit=earthTone*.35+lampTone*globes*lampGain[zone]*.35+sunTone*.05;
float a=kind==${ze.frosted}?.62:clear>.5?.06+.25*edge:.45+.45*edge;
pixel=vec4(develop(c)*f+develop(tint*lit*(clear>.5?.5:1.))*a,min(1.,f+a));return;
}
pixel=vec4(develop(c)*f,f+(pane?.025:.05));
}`,Js=`precision highp float;precision highp int;precision highp sampler2D;
in vec3 position,next;in vec3 side;in float id,root;
uniform mat4 projectionMatrix,viewMatrix;uniform vec4 box;uniform vec3 cameraPosition;uniform sampler2D baked,bakedLamps;uniform float pixelSize;uniform vec2 part;
${Hs}
out vec3 P,D;out vec4 A;out vec3 B;out float along;
void main(){
vec4 m0,m1,m2,m3;copyOf(id,m0,m1,m2,m3);vec4 p=vec4(box.xyz+position*box.w,1.),n=vec4(box.xyz+next*box.w,1.);
vec3 a=vec3(dot(m0,p),dot(m1,p),dot(m2,p)),b=vec3(dot(m0,n),dot(m1,n),dot(m2,n));D=normalize(b-a)*side.z;P=a;along=side.y;
vec3 v=cameraPosition-a;float d=length(v),last=part.x<1.?smoothstep(0.,.18,1.-float(gl_VertexID/10)/(part.x*part.y)):1.,w=mix(.00135,.00025,along)/part.x*(part.x<1.?1.1:1.);w=max(w,pixelSize*d*.42)*last;
P+=normalize(cross(D,v))*side.x*w;
int k=int(m3.x+root+.5);ivec2 at=ivec2(k&4095,k>>12);A=texelFetch(baked,at,0);B=texelFetch(bakedLamps,at,0).rgb;A*=A;B*=B*B;
gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`,$s=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
uniform vec3 cameraPosition;uniform float probing;
${ar}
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
}`;function en(r,e){let t=new Uint32Array(e),a=e/3,o=r.length-16,l=new Uint32Array(32),i=new Uint32Array(16),c=1+a,n=0,g=0,d=0,m=0,x=0,s=()=>{let u=0,f=128;for(let h=0;f>127;h+=7)f=r[c++],u|=(f&127)<<h;return g=g+(u>>>1^-(u&1))>>>0};for(let u=1;u<=a;u++){let f=r[u],h=f>>4,T=f&15;if(h<15){let k=l[d-1-h*2&31],_=l[d-2-h*2&31],b;T?T<13?b=i[m-1-T&15]:b=i[m++&15]=T===13?--g:T===14?++g:s():b=i[m++&15]=n++,l[d++&31]=_,l[d++&31]=b,l[d++&31]=b,l[d++&31]=k,t[x++]=k,t[x++]=_,t[x++]=b}else{let k=T>13,_=k?r[c++]:r[o+T],b=_>>4,v=_&15;k&&!_&&(n=0);let A=T===15?s():n++,L=b?k&&b===15?s():i[m-b&15]:n++,z=v?k&&v===15?s():i[m-v&15]:n++;i[m++&15]=A,(!b||k&&b===15)&&(i[m++&15]=L),(!v||k&&v===15)&&(i[m++&15]=z),l[d++&31]=A,l[d++&31]=L,l[d++&31]=L,l[d++&31]=z,l[d++&31]=z,l[d++&31]=A,t[x++]=A,t[x++]=L,t[x++]=z}}return t}var kl="globe.jpg",tn=["cinema","passage","restaurant","stairs","hall","hotel","room","observatory","hull","ship","wing","screen"],si=["cinema passage restaurant stairs screen hull ship wing","cinema passage restaurant stairs hall screen hull ship wing","passage restaurant stairs hall hotel cinema screen hull ship wing","stairs hall hotel observatory room hull ship wing","stairs hall hotel room observatory hull ship wing","hall hotel stairs observatory hull ship wing","room hotel hull ship wing",tn.join(" ")].map(r=>{let e=r.split(" ");return tn.map(t=>e.includes(t))});async function an(){return Promise.all(["station-shape.bin","station-shape-2.bin","station-light.bin"].map(async r=>new Response(new Blob([await tr(r)]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()))}function on(){let r={tile:ai(Is,1024),hide:ai(js,512)},e=or(),t={},a=d=>d.replaceAll("LAMPS","1.0000"),o=new mt({name:"station",glslVersion:ft,side:et,vertexShader:ri,fragmentShader:a(Xs),uniforms:t}),l=new mt({name:"glass",glslVersion:ft,side:et,vertexShader:ri,fragmentShader:a(Zs),uniforms:t,transparent:!0,depthWrite:!1,blending:to,blendSrc:Ra,blendDst:qr,blendSrcAlpha:Ra,blendDstAlpha:qr}),i=new mt({name:"first",glslVersion:ft,colorWrite:!1,side:et,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:2,vertexShader:ii,fragmentShader:"precision highp float;void main(){}",uniforms:t});function c(){let d=new Ht,m=new we;d.setAttribute("position",new nt(new Float32Array(9),3));for(let x of[o,l,i]){let s=new me(d,x);s.frustumCulled=!1,m.add(s)}return m}async function n(d,m,x){let s=new Uint8Array(m[0].byteLength+m[1].byteLength);s.set(new Uint8Array(m[0])),s.set(new Uint8Array(m[1]),m[0].byteLength);let u=new DataView(s.buffer).getUint32(0,!0),f=JSON.parse(new TextDecoder().decode(s.subarray(4,4+u))),h=s.subarray(4+u),T=w=>h.subarray(w[0],w[0]+w[1]),k=(w,p,O,G=1)=>{let Y=T(w),W=new Uint16Array(p*O);for(let J=0;J<O;J++){let j=2*J*p,X=j+p,I=0;for(let ie=0;ie<p;ie++){let Q=Y[j+ie]|Y[X+ie]<<8;I+=Q>>>1^-(Q&1),W[ie*O+J]=(I&65535)*G}}return W},_=(w,p)=>{let O=T(w),G=new Uint32Array(p),Y=0;for(let W=0;W<p;W++){let J=O[W]|O[p+W]<<8|O[2*p+W]<<16;Y+=J>>>1^-(J&1),G[W]=Y}return G},b=f.patches,v=4096,A=Math.ceil(b/v),L=new Uint8Array(m[2]),z=new Uint8Array(v*A*4),y=new Uint8Array(v*A*4);{let w=[0,0,0,0,0,0,0];for(let p=0;p<b;p++){for(let G=0;G<7;G++)w[G]=w[G]+L[G*b+p]&255;let O=p*4;z[O+1]=w[1],z[O]=w[0]+w[1]&255,z[O+2]=w[2]+w[1]&255,z[O+3]=w[3],y[O+1]=w[5],y[O]=w[4]+w[5]&255,y[O+2]=w[6]+w[5]&255}}let S=w=>{let p=new ut(w,v,A);return p.needsUpdate=!0,p},P=new Ha(await Ta(kl));P.flipY=!1,P.needsUpdate=!0,P.colorSpace=Si,P.wrapS=at,P.generateMipmaps=!0,P.minFilter=Ve;let R=Ma.at.map((w,p)=>new Gr(p===0||p===2?384:256,{type:ot,generateMipmaps:!0,minFilter:Ve})),E=new Gr(4),B=[10.2,33],C=[new K(0,.7,1.7),new K(0,.7,21.3),new K(0,-1.5,11.5)],V=new yo(x,C[0].clone(),B[0],24),H=new yo(x,new K(0,-1,11.5),B[1],44),q=[];for(let w of To){let p=oi[w];q.push(new Me(p[0],p[1],p[2],p[3]),new Me(p[4],p[5],p[6],p[7]),new Me(p[8],p[9],p[10]??0,0))}let Z=w=>w.map(p=>new K(p[0],p[1],p[2])),lt=0;for(let w of f.parts)lt+=w.crowd?w.count:w.inst.length;let U=Math.ceil(lt/1024),te=new Float32Array(4096*U*4),re=new ut(te,4096,U,St,Eo),ht=new Float32Array(f.parts.length*8);f.parts.forEach((w,p)=>ht.set([w.lo[0],w.lo[1],w.lo[2],w.size,w.us],p*8));let Tt=new ut(ht,f.parts.length*2,1,St,Eo);Tt.needsUpdate=!0,Object.assign(t,{...d,baked:{value:S(z)},bakedLamps:{value:S(y)},lampMax:{value:f.lampmax},tile:{value:r.tile},hide:{value:r.hide},globe:{value:P},copies:{value:re},shapes:{value:Tt},look:{value:q},probing:{value:0},finer:{value:new pe(1,0)},expose:{value:1},night:{value:0},debug:{value:0},sunNear:{value:V.target.depthTexture},sunFar:{value:H.target.depthTexture},nearMatrix:{value:V.matrix},farMatrix:{value:H.matrix},shadowTexel:{value:new pe(1/x,1/x)},shadowReach:{value:new pe(...B)},pixelSize:{value:.001},boxAt:{value:Z(Ma.at)},boxLo:{value:Z(Ma.lo)},boxHi:{value:Z(Ma.hi)},lampGain:{value:[...Ma.lamps]},crowd:{value:0},crowdShade:{value:V.target.depthTexture},crowdMatrix:{value:new ne},guestN:{value:0},guestAt:{value:Array.from({length:23},()=>new Me)}}),R.forEach((w,p)=>t["room"+p]={value:w.texture});let ke=new mt({name:"shadow",glslVersion:ft,colorWrite:!1,side:et,vertexShader:ii,fragmentShader:"precision highp float;void main(){}",uniforms:t}),Ie=w=>(w.frustumCulled=!1,w.matrixAutoUpdate=!1,w),ye=new Xo,F=new Xo,Ge=[],_e=new Map,ve=(w,p,O)=>{let G=Ie(new me(w,p));return G.name=O.name,G},Qe=[],de=0,gt=0,Ft=0,_t=[],Ne=[],Xa=new Int32Array(512),pa,ca=performance.now(),_a=()=>new Promise(w=>{let p=new MessageChannel;p.port1.onmessage=()=>{p.port1.close(),ca=performance.now(),w()},p.port2.postMessage(0)});for(let[w,p]of f.parts.entries()){performance.now()-ca>10&&await _a();let O=T(p.skin),G=T(p.none),Y=_(p.spot,p.n),W=new Uint32Array(p.n),J=p.kind==="glass",j=f.mats.map(he=>To.indexOf(he));for(let he=0;he<p.n;he++)W[he]=(j[O[he]]<<24|(G[he>>3]>>7-(he&7)&1?16777215:Y[he]))>>>0;let X=new nt(k(p.pos,p.n,3,p.f),3,!0),I=new nt(k(p.nor,p.n,2),2),ie=new nt(k(p.uv,p.n,2),2),Q=new nt(W,1);Q.gpuType=Mi;let le=en(T(p.ix),p.ix[2]),Le=new nt(p.n<65536?new Uint16Array(le):le,1),Se=[],ce=[];{let he=0;for(let Ze of p.cn)ce.push(he),Se.push(Ze.map(se=>{let Ce=he;return he+=se,Ce}));ce.push(he)}let Ue=p.crowd?p.count:p.inst.length,wt=p.crowd?new Float32Array(T(p.m).slice().buffer):null,$=p.crowd?T(p.pz):null,ue=p.crowd?T(p.zn):null,ge=new K(...p.ball[0].slice(0,3)),rt=p.ball[0][3],it=[],je=new Map,Lt=[],ra=[],Wa=Le.array instanceof Uint16Array?5123:5125,Ar=Le.array.BYTES_PER_ELEMENT,Ia=(he,Ze,se,Ce)=>{let He=new ya;He.setAttribute("position",X),Ce&&(He.setAttribute("oct",I),He.setAttribute("uv",ie),He.setAttribute("spot",Q)),He.setAttribute("id",new sa(new Float32Array([Ze]),1)),He.setIndex(Le),He.instanceCount=1;let qe=he.length,Ke={mesh:ve(He,se,p),geometry:He,starts:new Int32Array(qe),counts:new Int32Array(qe),ones:new Int32Array(qe).fill(1),n:0,entries:he};return Ke.mesh.onAfterRender=Wt=>{if(Ke.n<2)return;let Rt=Wt.getContext();if(pa===void 0&&(pa=Rt.getExtension("WEBGL_multi_draw")),pa){for(let bt=1;bt<Ke.n;bt++)Xa[bt-1]=Ke.starts[bt]*Ar;pa.multiDrawElementsInstancedWEBGL(Rt.TRIANGLES,Ke.counts,1,Wa,Xa,0,Ke.ones,0,Ke.n-1)}else for(let bt=1;bt<Ke.n;bt++)Rt.drawElementsInstanced(Rt.TRIANGLES,Ke.counts[bt],Wa,Ke.starts[bt]*Ar,1)},_e.set(Ke.mesh,Ke),Ce&&(Ke.first=ve(He,i,p),Ke.first.visible=!1,Ke.first.onAfterRender=Ke.mesh.onAfterRender),Ke};for(let he=0;he<Ue;he++){let Ze=de++,se=Ze*16,Ce=p.crowd?null:p.inst[he],He,qe;if(Ce){for(let Fe=0;Fe<12;Fe++)te[se+Fe]=Ce[Fe];te[se+12]=Ce[12],He=Ce[13],qe=Ce[14];let pt=Ce[15];if(pt&&(pt[0]==="door"||pt[1]!=="Wing root")){let Fe=Ce.slice(0,12),It=new ne().set(Fe[0],Fe[1],Fe[2],Fe[3],Fe[4],Fe[5],Fe[6],Fe[7],Fe[8],Fe[9],Fe[10],Fe[11],0,0,0,1);Qe.push(pt[0]==="door"?{id:Ze,rest:It,door:pt[1]}:{id:Ze,rest:It,wing:{what:pt[1],k:pt[2],side:pt[3]}})}}else te.set(wt.subarray(he*12,he*12+12),se),te[se+12]=p.base<0?-1:p.base+he*p.nc,He=$[he],qe=ue[he];te[se+13]=He,te[se+14]=w;let Ke=Math.hypot(te[se],te[se+4],te[se+8]),Wt=te[se]*ge.x+te[se+1]*ge.y+te[se+2]*ge.z+te[se+3],Rt=te[se+4]*ge.x+te[se+5]*ge.y+te[se+6]*ge.z+te[se+7],bt=te[se+8]*ge.x+te[se+9]*ge.y+te[se+10]*ge.z+te[se+11],da=rt*Ke;if(w===f.fur.group&&Ne.push(Ze),p.cut){let pt=p.ball.map((Fe,It)=>({ids:[Ze],x:te[se]*Fe[0]+te[se+1]*Fe[1]+te[se+2]*Fe[2]+te[se+3],y:te[se+4]*Fe[0]+te[se+5]*Fe[1]+te[se+6]*Fe[2]+te[se+7],z:te[se+8]*Fe[0]+te[se+9]*Fe[1]+te[se+10]*Fe[2]+te[se+11],r:Fe[3]*Ke,one:Fe[3]*Ke,zone:qe,part:w,bit:Ft++,piece:It}));Lt.push(Ia(pt,Ze,o,!0)),ra.push(Ia(pt,Ze,ke,!1),Ia(pt,Ze,ke,!1)),it.push(...pt);continue}if(!p.crowd){it.push({ids:[Ze],x:Wt,y:Rt,z:bt,r:qe===10?da+(Math.abs(Wt)>9?1:0):da,one:da,zone:qe,part:w,bit:Ft++,piece:0});continue}let Uo=[Math.floor(Wt/2),Math.floor(Rt/2),Math.floor(bt/2),qe].join(),Mt=je.get(Uo);if(!Mt)je.set(Uo,{ids:[Ze],x:Wt,y:Rt,z:bt,r:da,one:da,zone:qe,part:w,bit:Ft++,piece:0});else{let pt=Math.hypot(Wt-Mt.x,Rt-Mt.y,bt-Mt.z);if(pt+da>Mt.r){let Fe=(Mt.r+pt+da)/2,It=(Fe-Mt.r)/Math.max(pt,1e-6);Mt.x+=(Wt-Mt.x)*It,Mt.y+=(Rt-Mt.y)*It,Mt.z+=(bt-Mt.z)*It,Mt.r=Fe}Mt.ids.push(Ze)}}it.push(...je.values()),gt+=p.k/3*Ue;let $a=(he,Ze,se)=>{let Ce=new ya;Ce.setAttribute("position",X),se&&(Ce.setAttribute("oct",I),Ce.setAttribute("uv",ie),Ce.setAttribute("spot",Q));let He=new sa(new Float32Array(Ue),1);He.setUsage(Ho),Ce.setAttribute("id",He),Ce.setIndex(Le),Ce.setDrawRange(ce[he],ce[he+1]-ce[he]),Ce.instanceCount=0;let qe=se&&!J?ve(Ce,i,p):void 0;return qe&&(qe.visible=!1),{geometry:Ce,id:He,mesh:ve(Ce,Ze,p),first:qe}},Po=p.name.startsWith("Screw"),ja={entries:it,sets:p.cut?[]:p.lv.map((he,Ze)=>$a(Ze,J?l:o,!0)),cuts:Lt,from:Se,glass:J,screw:Po,shape:p,care:J||/^\w+\/(?!outside)/.test(p.name)?6:1};for(let he of[...ja.sets,...Lt])(J?F:ye).add(he.mesh),he.first&&ye.add(he.first);if(!J&&!Po){let he=p.lv.reduce((se,Ce,He)=>Ce<=(p.crowd?.008:.0021)?He:se,0),Ze=p.lv.length;ja.shade=[{level:he,cuts:ra.filter((se,Ce)=>!(Ce&1)),set:p.cut?void 0:$a(he,ke,!1)},{level:Ze,cuts:ra.filter((se,Ce)=>Ce&1),set:p.cut?void 0:$a(Ze,ke,!1)}],[V,H].forEach((se,Ce)=>{let He=ja.shade[Ce];He.set&&se.scene.add(He.set.mesh);for(let qe of He.cuts)se.scene.add(qe.mesh)})}Ge.push(ja)}await _a();let Je=new ne,ct=new ne,At=Object.entries(f.doors).map(([w,[p,O,G]])=>{let Y=new ne().fromArray(p).transpose();return{k:Number(w),hinge:Y,back:Y.clone().invert(),open:O,slide:!!G,now:G?1:0,want:0,at:new K().setFromMatrixPosition(Y)}}),Dt=Object.fromEntries(Object.entries(f.wings).map(([w,p])=>[w,new ne().fromArray(p).transpose()])),Qt=(w,p)=>{let O=p.elements,G=w*16;for(let Y=0;Y<3;Y++)for(let W=0;W<4;W++)te[G+Y*4+W]=O[W*4+Y]},ro=new ne().set(1,0,0,0,0,0,1,0,0,-1,0,0,0,0,0,1),Aa=1,La=new Map;for(let w of Ge)for(let p of w.entries)p.ids.length===1&&La.set(p.ids[0],p);function $e(w){Aa=w;let p=1.02,O=12.85,G=2*p-.0016,Y=G/2,W=.016+(G-.016)*w,J=Math.sqrt(Math.max(0,p*p-W*W/4)),j=Math.atan2(J,W/2);for(let X of Qe)if(X.wing){let{what:I,k:ie,side:Q}=X.wing,le=[O+(ie-1)*W,0,0],Le=0,Se=4;I==="Panela"?Le=-j:I==="Panelb"?(le=[le[0]+W/2,0,J],Le=j):I==="Mast bay"?(le=[Math.max(O-1.24,O+(ie-1)*Y-(1-w)*(26*Y-.05)),0,0],Se=.9):le=[O+13*W,0,0],Je.makeRotationY(Le),Je.setPosition(le[0],le[1],le[2]),Je.premultiply(Dt[Q]),Qt(X.id,Je);let ce=La.get(X.id);ce&&(ce.x=Je.elements[12],ce.y=Je.elements[13],ce.z=Je.elements[14],ce.r=Se)}re.needsUpdate=!0,va=!0,V.again(),H.again()}function Ua(w,p){let O=!1;for(let G of At){if(w&&(G.want=Math.abs(w.y-1.4-G.at.y)<1.2&&Math.hypot(w.x-(G.slide?0:G.at.x),w.z-G.at.z)<(G.slide?2.3:1.45)?1:0),Math.abs(G.now-G.want)<.001)continue;let Y=p/(G.slide?1.15:.9);G.now+=st.clamp(G.want-G.now,-Y,Y),O=!0;let W=G.now*G.now*(3-2*G.now);G.slide?ct.makeTranslation(G.open*(W-1),0,0):ct.makeRotationZ(G.open*W),Je.copy(G.hinge).multiply(ct).multiply(G.back);for(let J of Qe)if(J.door===G.k){let j=Je.clone().multiply(J.rest);Qt(J.id,j);let X=La.get(J.id);X&&(X.r=2.6)}}return O&&(re.needsUpdate=!0,va=!0),O}for(let w of La.values())Qe.some(p=>p.id===w.ids[0]&&p.door)&&(w.r=2.6);{let w=f.fur,p=k(w.pos,w.n*5,3),O=T(w.root),G=w.n*10,Y=new Uint16Array(G*3),W=new Uint16Array(G*3),J=new Float32Array(G*3),j=new Float32Array(G),X=new Uint32Array(w.n*24),I=Math.floor(w.n*.6180339),ie=(Le,Se)=>Se?ie(Se,Le%Se):Le;for(;ie(I,w.n)>1;)I++;for(let Le=0,Se=0,ce=0;Le<w.n;Le++)for(let Ue=0,wt=Le*I%w.n;Ue<5;Ue++){let $=(wt*5+Ue)*3,ue=Ue<4?$+3:$-3;for(let ge of[-1,1]){for(let rt=0;rt<3;rt++)Y[Se*3+rt]=p[$+rt],W[Se*3+rt]=p[ue+rt];J.set([ge,Ue/4,Ue<4?1:-1],Se*3),j[Se]=O[wt]|O[w.n+wt]<<8,Se++}if(Ue<4){let ge=(Le*5+Ue)*2;X.set([ge,ge+1,ge+2,ge+1,ge+3,ge+2],ce),ce+=6}}let Q={position:new nt(Y,3,!0),next:new nt(W,3,!0),side:new nt(J,3),root:new nt(j,1)},le=new nt(X,1);gt+=w.n*8*Ne.length,g=Ie(new Xo);for(let[Le,Se]of Ne.entries()){let ce=new ya;for(let[ue,ge]of Object.entries(Q))ce.setAttribute(ue,ge);ce.setIndex(le),ce.setAttribute("id",new sa(new Float32Array([Se]),1)),ce.instanceCount=1;let Ue=new mt({name:"sheepskin",glslVersion:ft,side:et,vertexShader:Js,fragmentShader:a($s),uniforms:{...t,box:{value:new Me(...w.lo,w.size)},part:{value:new pe(1,w.n)}}}),wt=Ie(new me(ce,Ue)),$=Ge[w.group].entries[Le];wt.renderOrder=900,g.add(wt),_t.push({mesh:wt,entry:$,part:Ue.uniforms.part.value})}ye.add(g)}let xt=Ie(new me(new kt(be.half*2,be.high*2).translate(be.x,be.y,be.z),new mt({name:"film",glslVersion:ft,vertexShader:"precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"precision highp float;out vec4 pixel;void main(){pixel=vec4(0.);}"})));xt.renderOrder=901,xt.visible=!1,ye.add(xt);let fa=new Ht;fa.setAttribute("position",new nt(new Float32Array(T(f.proxy.pos).slice().buffer),3)),fa.addGroup(0,f.proxy.fixed,0),fa.addGroup(f.proxy.fixed,f.proxy.n-f.proxy.fixed,1);let Yt=()=>new Ri({color:0,side:et}),Na=Yt(),ma=Ie(new me(fa,[Yt(),Na])),Oe={ship:!0,screen:!1,small:!0,fine:!0,all:!1},Sa=new Zo,Ut=new ne,Xt=new Float32Array(17),io=[],va=!0,Zt=0,Jt=-1,Mo=1080,so=1250,ko=(w,p)=>{if(!w)return;let O=w.id.array,G=w.geometry.instanceCount===p.length;for(let Y=0;Y<p.length;Y++)O[Y]!==p[Y]&&(O[Y]=p[Y],G=!1);w.geometry.instanceCount=p.length,w.mesh.visible=p.length>0,G||(w.id.clearUpdateRanges(),w.id.addUpdateRange(0,p.length),w.id.needsUpdate=!0)},Nt=w=>(w!==9||Oe.ship)&&(w!==11||Oe.screen),Pt=f.see.wide,_o=f.see.rows,kr=new Uint16Array(T(f.see.map).slice().buffer),Pe=new Uint8Array(_o*Pt);{let w=T(f.see.bits);for(let p=0;p<_o;p++)for(let O=0;O<Pt;O++)Pe[p*Pt+O]=w[O*_o+p]^(p?Pe[(p-1)*Pt+O]:0)}function Ao(w){if(Oe.all)return null;let p=-1;if(Qa(w)!==7){let G=Math.floor((w.x+5.8)/1.45),Y=Math.floor((w.y+4)/1.45),W=Math.floor((w.z+5.8)/1.45);G>=0&&Y>=0&&W>=0&&G<8&&Y<7&&W<24&&(p=(W*7+Y)*8+G)}else{let G=[w.x,w.y-.3,w.z-11.5],Y=G.map(Math.abs),W=Y[0]>=Y[1]&&Y[0]>=Y[2]?0:Y[1]>=Y[2]?1:2;if(Math.hypot(...G)>=15){let J=j=>Math.min(5,Math.max(0,Math.floor((j/Y[W]+1)*3)));p=1344+((W*2+(G[W]>0?1:0))*6+J(G[(W+2)%3]))*6+J(G[(W+1)%3])}}let O=p<0?0:kr[p];return O?Pe.subarray((O-1)*Pt,O*Pt):null}let $t=!0,ga=new Set;function no(w){if(w!==$t){$t=w;for(let p of ga)p.visible=w}}l.stencilFunc=Fi,l.stencilRef=1,l.stencilWriteMask=0;let Kt=new Me,Za=new ne;function _r(w,p,O=[],G=!1){w&&p&&Za.multiplyMatrices(p.projectionMatrix,p.matrixWorldInverse);let Y=(p?.projectionMatrix.elements[5]??1)*.5,W=(p?.projectionMatrix.elements[0]??1)*.5,J=(j,X)=>{if(Kt.set(X.x,X.y,X.z,1).applyMatrix4(Za),Kt.w<X.r*1.5)return!0;let I=Kt.x/Kt.w*.5+.5,ie=Kt.y/Kt.w*.5+.5,Q=X.r*Y/(Kt.w-X.r),le=X.r*W/(Kt.w-X.r);return O.some(Le=>j<Le.far&&I+le>Le.x0&&I-le<Le.x1&&ie+Q>Le.y0&&ie-Q<Le.y1)};for(let j of io)if(j.first){let X=j.list;if("n"in j){if(w){if(!j.some||G){j.starts[0]=j.geometry.drawRange.start,j.whole={n:j.n,starts:j.starts,counts:j.counts};let I=[];X.forEach(([ie,Q],le)=>{J(ie,Q)&&I.push(le)}),j.some={n:I.length,starts:Int32Array.from(I,ie=>j.starts[ie]),counts:Int32Array.from(I,ie=>j.counts[ie])}}Object.assign(j,j.some)}else j.whole&&Object.assign(j,j.whole);j.n&&j.whole&&j.geometry.setDrawRange(j.starts[0],j.counts[0]),j.first.visible=j.n>0}else{if(w&&(j.near===void 0||G)){j.near=0;let I=0;for(let[ie,Q]of X)I+=Q.ids.length,J(ie,Q)&&(j.near=I)}j.geometry.instanceCount=w?j.near:X.reduce((I,ie)=>I+ie[1].ids.length,0),j.first.visible=j.geometry.instanceCount>0}j.mesh.visible=!w,w||(j.first.visible=$t&&ga.has(j.first))}for(let j of _t)j.mesh.material.colorWrite=!w,j.mesh.renderOrder=w?-1:900;i.polygonOffset=!w,l.stencilWrite=w}function Fa(w,p,O,G,Y=1e9){Zt=0;let W=O*Math.min(1,(Oe.fine?2200:so)/Mo),J=p?.planes,j=si[G],X=[],I=Ao(w),ie=(Q,le,Le)=>{let Se=Q.first;Se&&(p&&Q.mesh.visible&&le*O*O>=Le?ga.add(Se):ga.delete(Se),Se.visible=$t&&ga.has(Se))};for(let Q of Ge){let le=Q.shape.lv,Le=Q.care,Se=le.map(()=>[]),ce=le.map(()=>0),Ue=$=>{if(!j[$.zone]||!Nt($.zone)||I&&!(I[$.bit>>3]>>($.bit&7)&1))return-1;let ue=$.x-w.x,ge=$.y-w.y,rt=$.z-w.z,it=Math.max(.05,Math.sqrt(ue*ue+ge*ge+rt*rt)-$.r);if(it>Y||$.one*2*O/it<1.3)return-1;if(J){for(let je of J)if(je.normal.x*$.x+je.normal.y*$.y+je.normal.z*$.z+je.constant<-$.r)return-1}return it},wt=$=>{let ue=le.length-1;for(;ue&&le[ue]*Le*W/$>=(ue>1?1.05:.85);)ue--;return ue};if(!Q.screw||Oe.small){for(let $ of Q.cuts){let ue=[],ge=0,rt=0;for(let it of $.entries){let je=Ue(it);je>=0&&(ue.push([je,it]),ge+=Math.min(1,it.r/je)**2)}if(ue.sort((it,je)=>it[0]-je[0]),$.n=ue.length,$.mesh.visible=$.n>0,!$.n){ie($,0,1);continue}ue.forEach(([it,je],Lt)=>{let ra=wt(it),Wa=Q.shape.cn[ra][je.piece];Lt?$.starts[Lt]=Q.from[ra][je.piece]:$.geometry.setDrawRange(Q.from[ra][je.piece],Wa),$.counts[Lt]=Wa,rt+=Wa/3}),Zt+=rt,$.list=ue,$.some=$.whole=void 0,ie($,ge,rt),X.push([ue[0][0],$])}if(!Q.cuts.length)for(let $ of Q.entries){let ue=Ue($);if(ue>=0){let ge=wt(ue);Se[ge].push([ue,$]),ce[ge]+=$.ids.length*Math.min(1,$.one/ue)**2}}}else for(let $ of Q.cuts)$.n=0,$.mesh.visible=!1,ie($,0,1);Q.sets.forEach(($,ue)=>{let ge=Se[ue];ge.sort((je,Lt)=>je[0]-Lt[0]);let rt=[];for(let je of ge)for(let Lt of je[1].ids)rt.push(Lt);ko($,rt),$.list=ge,$.near=void 0;let it=rt.length*$.geometry.drawRange.count/3;Zt+=it,Q.glass||ie($,ce[ue],it),!Q.glass&&ge.length&&X.push([ge[0][0]+ue*.005,$])})}if(X.sort((Q,le)=>Q[0]-le[0]),X.forEach(([,Q],le)=>{Q.mesh.renderOrder=le,Q.first&&(Q.first.renderOrder=le-1e4)}),p&&(io=X.map(Q=>Q[1])),g.visible=j[0]&&Oe.small&&Math.hypot(w.x,w.y-2,w.z-4)<16,g.visible)for(let Q of _t){let le=Q.entry,Le=Math.max(.05,Math.hypot(le.x-w.x,le.y-w.y,le.z-w.z)-le.r);Q.mesh.visible=!(I&&!(I[le.bit>>3]>>(le.bit&7)&1))&&!J?.some(Se=>Se.normal.x*le.x+Se.normal.y*le.y+Se.normal.z*le.z+Se.constant<-le.r),Q.part.x=Math.min(1,Math.max(.12,.0014*O/Le)),Q.mesh.geometry.setDrawRange(0,Math.ceil(f.fur.n*Q.part.x)*24),Q.mesh.visible&&(Zt+=f.fur.n*Q.part.x*8)}xt.visible=Oe.screen&&j[11]}let za=new ne;function Lo(w,p,O,G=null){if(Ut.multiplyMatrices(w.projectionMatrix,w.matrixWorldInverse),G){let W=G.x1-G.x0,J=G.y1-G.y0;Ut.premultiply(za.set(1/W,0,0,(1-G.x0-G.x1)/W,0,1/J,0,(1-G.y0-G.y1)/J,0,0,1,0,0,0,0,1))}let Y=!va&&O===Jt&&Xt[16]===p;for(let W=0;W<16;W++)Math.abs(Xt[W]-Ut.elements[W])>1e-5&&(Y=!1,Xt[W]=Ut.elements[W]);Y||(Xt[16]=p,Jt=O,va=!1,Mo=p,Sa.setFromProjectionMatrix(Ut),Fa(w.position,Sa,p/(2*Math.tan(w.fov*Math.PI/360)),O))}let ea=-1,So="",Oo=!1,Fo,zo=w=>{let p=w.geometry,O=_e.get(w),G=p.drawRange.count*p.instanceCount;if(O)for(let Y=1;Y<O.n;Y++)G+=O.counts[Y];return G},ta=(w,p)=>{let O=w.last;return!(O.angleTo(p)<(w===H?.0018:9e-4)&&O.lengthSq())},xa=new K,De=new K;function aa(w,p,O,G){xa.set(0,0,1),Math.abs(p.z)>.9&&xa.set(1,0,0),De.crossVectors(p,xa).normalize(),xa.crossVectors(De,p).normalize();let Y=W=>{if(!Nt(W.zone))return!1;let J=W.x-O.x,j=W.y-O.y,X=W.z-O.z,I=G+W.r;return Math.abs(J*xa.x+j*xa.y+X*xa.z)<I&&Math.abs(J*De.x+j*De.y+X*De.z)<I};for(let W of Ge){let J=W.shade?.[w];if(!J)continue;if(J.set){let I=[];if(!(w&&W.shape.crowd&&W.shape.size<.05)){for(let ie of W.entries)if(Y(ie))for(let Q of ie.ids)I.push(Q)}ko(J.set,I)}let j=W.shape.cn[J.level],X=W.from[J.level];for(let I of J.cuts){I.n=0;let ie=-1;for(let Q of I.entries)Y(Q)&&(X[Q.piece]===ie?I.counts[I.n-1]+=j[Q.piece]:(I.starts[I.n]=X[Q.piece],I.counts[I.n++]=j[Q.piece]),ie=X[Q.piece]+j[Q.piece]);I.mesh.visible=I.n>0,I.geometry.setDrawRange(I.starts[0],I.counts[0])}}}function wa(w,p,O){let G=O===7?-2:O===0||O===5?0:O===3||O===1?2:1,Y=String(Oe.ship)+Oe.screen;(G!==-2&&G!==ea||Y!==So)&&(G!==-2?ea=G:ea<0&&(ea=0),So=Y,V.middle.copy(C[ea]),V.again(),H.again());let W=I=>{let ie=I.last;return!ie.lengthSq()||ie.angleTo(p)>.01},J=W(V);J&&(V.stop(),aa(0,p,C[ea],B[0]),V.draw(w,p));let j=(!J||!Oo)&&W(H);j&&(H.stop(),aa(1,p,C[2],B[1]),H.draw(w,p)),Oo=!0;let X=!1;if(!J&&!j){!V.busy&&!H.busy&&(ta(V,p)?(aa(0,p,C[ea],B[0]),V.begin(p,zo,5)):ta(H,p)&&(aa(1,p,C[2],B[1]),H.begin(p,zo,8)));let I=V.busy?V:H.busy?H:null;if(I){let ie=I.step(w,Fo??=yo.map(x));ie&&(Fo=ie,X=!0,t.sunNear.value=V.target.depthTexture,t.sunFar.value=H.target.depthTexture)}}return J||j||X}let oa=new qi(.05,60,R[0]),Ja=new we;Ja.background=null;let Ct=Ma.at.map(()=>({sun:new K,tone:-1,lamps:-1,screen:!1,room:-1})),zt=0,Do=[[0],[1],[2],[4],[4,5],[5],[6]];function ba(w,p,O,G=!1){if(p===6||p===4){let X=1e9;Vr.forEach((I,ie)=>{let Q=Math.hypot(O.x-I.side*2.4,O.z-(I.lo+I.hi)/2);Q<X&&(X=Q,zt=ie)})}let Y=t.sunWay.value,W=t.sunTone.value.g+t.earthTone.value.g*3,J=t.globes.value,j=G?Ma.at.map((X,I)=>I):[p,...[0,1,2,3,4,5,6].filter(X=>X!==p&&si[p][[0,1,2,4,5,7,6][X]])].filter(X=>X<7);for(let X of j){let I=Ct[X];if(!G&&Y.angleTo(I.sun)<.02&&Math.abs(W-I.tone)<.04+.06*I.tone&&Math.abs(J-I.lamps)<.08&&I.screen===Oe.screen&&(X!==6||I.room===zt))continue;if(I.sun.copy(Y),I.tone=W,I.lamps=J,I.screen=Oe.screen,I.room=zt,X===6){let ce=Vr[zt];t.boxAt.value[6].set(ce.side*2.4,-2.2,(ce.lo+ce.hi)/2),t.boxLo.value[6].set(ce.side>0?.8:-4.4,-3.8,ce.lo),t.boxHi.value[6].set(ce.side>0?4.4:-.8,-.95,ce.hi)}let ie=ye.parent,Q=w.autoClear,le=w.getClearColor(new jt),Le=w.getClearAlpha(),Se=Oe.small;oa.renderTarget=R[X],oa.position.copy(t.boxAt.value[X]),oa.updateMatrixWorld(),Oe.small=!1,Fa(oa.position,null,120,[0,1,2,3,4,5,6][X],14),Oe.small=Se,Ja.add(ye),t.probing.value=1;for(let ce=0;ce<7;ce++)t["room"+ce].value=E.texture;if(xt.visible=!1,g.visible=!1,w.autoClear=!0,w.setClearColor(0,0),oa.update(w,Ja),t.probing.value=0,R.forEach((ce,Ue)=>t["room"+Ue].value=ce.texture),w.autoClear=Q,w.setClearColor(le,Le),ie?.add(ye),va=!0,!G)return!0}return G}let Ka=new Ni({...f.nav,h:k(f.nav.at,f.nav.shape[0]*f.nav.shape[1]*f.nav.shape[2],1)});return re.needsUpdate=!0,{targets:[V,H,R,E],get spare(){return Fo},solidMat:o,define:a,solid:ye,glass:F,proxy:ma,chairs:w=>f.parts.filter(p=>p.name===w&&p.inst).slice(0,1).flatMap(p=>p.inst.map(O=>({at:new K(O[3],O[7],O[11]),ahead:new K(O[1],O[5],O[9]).normalize()}))),uniforms:t,triangles:gt,floor:Ka,shown:Oe,pick:Lo,first:no,bare:_r,shadows:wa,look:ba,foldWings:$e,openDoors:Ua,zoneAt:Qa,doors:At,groups:Ge,sees:w=>si[w][0],get count(){return Zt},get wings(){return Aa},again(){V.again(),H.again()},refresh(){Na.visible=Oe.ship,va=!0,So="x"}}}let g;return{shells:c,patterns:r,patterned:e,createModel:n}}function Mr(r){let e=new Set;function t(a){if(!(!a||typeof a!="object"||ArrayBuffer.isView(a)||e.has(a))){if(e.add(a),a.isTexture){a.image?.close?.(),a.dispose();return}if(a.isRenderTarget||a.isBufferGeometry){a.dispose();return}if(a.isMaterial){t(a.uniforms),t(a.map),a.dispose();return}if(a.isObject3D){t(a.geometry),t(a.material),t(a.children),a.sky&&t(a.sky),a.steady&&t(a.steady);return}if(a instanceof Map||a instanceof Set){for(let o of a.values())t(o);return}if(!(a instanceof ArrayBuffer||a instanceof EventTarget||a.isWebGLRenderer))for(let o of Object.values(a))t(o)}}t(r)}Zi(import.meta.url);var oo=st.clamp;function u0(r,e={}){let t=r.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"});if(!t)throw Error("WebGL 2 unavailable");let a=t,o=new Oi({canvas:r,context:a,antialias:!1}),l=new we,i=new er(60,1,.05,400),c=new AbortController,{signal:n}=c,g=Di.slice(),d=g,{createModel:m,shells:x,patterns:s,patterned:u}=on(),f=!1,h=!1,T=!1,k=!1,_=0,b=()=>{},v=[l],A=()=>n.throwIfAborted(),L=E=>(f&&(Mr(E),A()),v.push(E),E),z=()=>{},y,S=R().then(E=>{A(),y=E});function P(){if(!f){f=!0,h=!1,c.abort(),cancelAnimationFrame(_);try{b(),document.pointerLockElement===r&&document.exitPointerLock(),Mr(v)}finally{v.length=0,l.clear();try{o.dispose()}finally{o.forceContextLoss()}}}}return{ready:S,dispose:P,places:po,seats:g,camera:i,renderer:o,get film(){return y.film},get view(){return y.view},get frames(){return y?.frames??0},start(){!f&&y&&!h&&(h=!0,y.start())},stop(){h=!1,cancelAnimationFrame(_),_=0,y?.stop()},player(E){y?.player(E)},playing(E){k!==E&&(k=E,y?.playback())},calm(E){T=E,y?.calm(E)},creatures(E,B){return y?.invite(E,B)},moment(E){y?.goTo(E)},sit(E){y?.go("sit",E)},go(E,B,C=!1){y?.go(E,B,C)},press(E,B){y?.press(E,B)},center(){y?.center()},zoom(E){y?.zoom(E)},look(E,B){y?.turnBy(E,B)},redraw(){y?.redraw()}};async function R(){let B=()=>{!_&&h&&!document.hidden&&!f&&(_=requestAnimationFrame(M=>{try{Uo(M)}catch(D){h=!1,e.onError?.(D)}}))},C=L(Os(o,l,i,B,z,!0)),V=Ii(o,!!e.lite);b=()=>V.dispose();let H={...C.light,lampTone:{value:new jt(1,.6,.27)},globes:{value:0},filmGain:{value:1},filmOn:{value:0},beat:{value:0},film:{value:V.texture},tiltSin:{value:0},tiltCos:{value:1}},q=new Tr(H.film,be,H.beat);q.longest=22,q.steady=!0,q.cover=C.space.cover;let Z=L(x());L(s);let lt=q.prepare(o,Z,i);L(q);let[U]=await Promise.all([an().then(M=>(A(),m(H,M,4096))).then(L),C.jobs,lt,u,q.ready(o)]);if(A(),!C.ready)throw Error("Earth preparation failed");for(let[M,D,ee]of[["Dining chair | denim blue","Restaurant chair",1.17],["Bar stool | denim blue","Bar stool",1.42],["Club chair","Armchair",1.12]])for(let N of U.chairs(M))g.some(ae=>ae.at.distanceTo(N.at)<.5)||g.push({id:g.length,label:D,kind:"chair",at:N.at,turn:new ha().setFromAxisAngle(new K(0,1,0),Math.atan2(-N.ahead.x,-N.ahead.z)),eye:new K(0,ee,.04)});l.add(U.solid,U.glass,U.proxy);let te=new ut(new Uint8Array([0,0,0,255]),1,1);te.needsUpdate=!0,L(te),l.traverse(M=>{M.matrixAutoUpdate=M===C.space});let re=null,ht=!1,Tt=!1,ke;async function Ie(M,D){if(ke=D,ht=M,re){M&&re.retry(),D&&re.seating(D),re.show(M),p=!0,Fa="",U.refresh(),B();return}if(!M||Tt||f)return;Tt=!0;let ee;try{let{createGuests:N}=await import("./station-guests.js?v=cdd877c2d126e90d");if(A(),!ht)return;ee=await N(o,U.uniforms,V,B,{lite:!!e.lite}),A(),ee.onFailure(()=>{f||e.onGuestError?.()}),ee.settings.lively=!T,ee.show(!1),await q.prepare(o,ee.sample(),i),A(),l.add(ee.root),re=ee,ke&&ee.seating(ke),ee.show(ht),p=!0,Fa="",B()}catch(N){throw ee?.dispose(),ee&&Mr(ee.root),N}finally{Tt=!1}}let ye=new br,F={kind:"back",seat:Ui,place:"door",yaw:0,tilt:0,far:19,fov:58},Ge=new K(0,1.5,7.4),_e=new K,ve=new ha,Qe=new ha,de=new K,gt=new K(1,0,0),Ft=new K(0,1,0),_t=1.5,Ne=1,Xa=new K,pa=new ha,ca=58,_a=58,Je=new Set,ct={x:0,y:0},At={x:0,y:0},Dt=new K,Qt=(M,D)=>{Pe&&(M||D)&&ye.look(),ct.x+=M,ct.y=oo(F.tilt+ct.y+D,-1.5,1.5)-F.tilt,T&&ro(),B()},ro=()=>{F.yaw+=ct.x,F.tilt+=ct.y,ct.x=ct.y=At.x=At.y=0},Aa=()=>Math.abs(ct.x)+Math.abs(ct.y)>1e-5||Math.abs(At.x)+Math.abs(At.y)>2e-4;function La(M){if(!Aa()){ct.x=ct.y=At.x=At.y=0;return}let D=10.5,ee=Math.max(1,Math.ceil(M/.006)),N=M/ee;for(let ae=0;ae<ee;ae++)for(let fe of["x","y"]){At[fe]+=(ct[fe]*D*D-2*D*At[fe])*N;let Te=At[fe]*N;ct[fe]-=Te,fe==="x"?F.yaw+=Te:F.tilt=oo(F.tilt+Te,-1.5,1.5)}}let $e=0,Ua=new K,xt=new K(be.x,be.y,be.z),fa=(M,D)=>{de.copy(D).sub(M),F.yaw=Math.atan2(de.x,-de.z),F.tilt=Math.atan2(de.y,Math.hypot(de.x,de.z))};function Yt(){if(F.kind==="sit"){let M=g[F.seat];_e.copy(M.eye).applyQuaternion(M.turn).add(M.at)}else if(F.kind==="place")_e.set(...po[F.place].eye);else if(F.kind==="back")_e.set(0,3.24,7.95);else if(F.kind==="walk")_e.set(Ge.x,_t+1.66,Ge.z);else if(F.kind==="tour")if(Us($e,_e,Ua))fa(_e,Ua);else{let M=($e-Vt)/(bo-Vt);F.yaw=-.5-M*3.7,F.tilt=-.34+.3*M,de.set(0,0,1).applyAxisAngle(gt,F.tilt).applyAxisAngle(Ft,-F.yaw),_e.set(0,.2,11.5).addScaledVector(de,40-6*M)}ve.setFromAxisAngle(Ft,-F.yaw).multiply(Qe.setFromAxisAngle(gt,F.tilt)),F.kind==="outside"&&(de.set(0,0,1).applyQuaternion(ve),_e.set(0,.4,11.5).addScaledVector(de,F.far))}let Na=U.floor;function ma(){let M=F.kind==="outside"||F.kind==="back"||F.kind==="tour"&&$e>=Vt?new K(0,1.5,7.3):_e.clone();if(F.kind==="sit"){let N=g[F.seat];M.copy(N.at).addScaledVector(de.set(0,0,-1).applyQuaternion(N.turn),1)}let D=M.y===1.5?1.5:F.kind==="tour"?_e.y-1.62:F.kind==="sit"?g[F.seat].kind==="hanging"?g[F.seat].at.y-.92:g[F.seat].at.y:M.y>-.3?Math.max(0,M.y-1.6):-3.8,ee=Na.near(M.x,M.z,D)??new K(0,1.5,7.3);Ge.copy(ee),_t=ee.y}function Oe(M,D=M==="place"?F.place:F.seat,ee=!1){if(f||M==="place"&&(typeof D!="string"||!Object.hasOwn(po,D))||M==="sit"&&(typeof D!="number"||!g[D]||Pe&&(D===17||D===18)))return;let N=Qa(_e);ct.x=ct.y=At.x=At.y=0,Dt.set(0,0,0),(M==="outside"||M==="tour")&&Pt(),M==="walk"&&F.kind!=="walk"&&(ma(),F.tilt=oo(F.tilt,-.35,.3)),_e.lengthSq()&&(Xa.copy(i.position),pa.copy(i.quaternion),ca=i.fov,Ne=ee||T?1:0);let ae=F.kind;if(F.kind=M,typeof D=="string"?F.place=D:F.seat=D,F.fov=58,M==="sit"&&F.seat>=Ba){let Te=new K(0,0,-1).applyQuaternion(g[F.seat].turn);Yt(),F.yaw=Math.atan2(Te.x,-Te.z),F.tilt=-.12,F.fov=66}else if(M==="sit")Yt(),fa(_e,xt),F.tilt=V.film==="none"&&!Pe?-.05:F.tilt*.8,V.film==="none"&&!Pe&&(F.yaw*=.4),F.fov=62;else if(M==="place")Yt(),fa(_e,new K(...po[F.place].look)),F.fov=po[F.place].fov;else if(M==="tour")$e=0,Yt(),F.fov=64;else if(M==="back")F.yaw=0,F.tilt=-.1,F.fov=57;else if(M==="outside"){{let Te=C.light.sunWay.value;F.yaw=[-1.2,1.95,-1.95,1.2].map(Be=>[Be,-Math.sin(Be)*Te.x+Math.cos(Be)*Te.z]).sort((Be,xe)=>xe[1]-Be[1])[0][0]}F.tilt=-.19,F.far=45,F.fov=42}else F.fov=66,(ae==="outside"||ae==="back")&&(F.yaw=0);if(Yt(),ye.reset(ve),M==="sit"&&F.seat<Ba&&Pe){let Te=ve.clone().invert();for(let Be of[-be.half,be.half])for(let xe of[-be.high,be.high]){let Re=de.set(be.x+Be,be.y+xe,be.z).sub(_e).applyQuaternion(Te);if(Re.z>=-.3)continue;let yt=Math.max(Math.abs(Re.x)/1.45,Math.abs(Re.y))/(-Re.z*.96);F.fov=Math.max(F.fov,Math.min(108,st.radToDeg(2*Math.atan(yt))))}}let fe=Qa(_e);Ne<1&&fe!==N&&!(fe<3&&N<3&&Math.abs(Xa.x)<1&&Math.abs(_e.x)<1)&&(Ne=1,Ut=1),Ne>=1&&(p=!0),e.onView?.(M,F.seat),B()}function Sa(){if(Pt(),Pe&&ye.centered&&(F.kind==="back"||F.kind==="sit"&&F.seat<Ba)){ye.focus(),B();return}Oe(F.kind==="sit"&&(!Pe||F.seat<Ba)?"sit":"back"),Pe&&ye.focus()}let Ut=0,Xt=-1,io=0,va=0,Zt=0,Jt=!1,Mo=!1,so=null,ko=0,Nt=new pe;function Pt(){Jt&&(Jt=!1,Nt.set(0,0),delete r.dataset.free,document.pointerLockElement===r&&document.exitPointerLock())}function _o(){r.style.opacity="1",Oe($e>=Vt?"outside":"walk")}function kr(M){let D=(ae,fe)=>Number(Je.has(ae))-Number(Je.has(fe)),ee=D("d","a"),N=D("w","s");if(de.set(ee,0,-N),(ee||N)&&de.multiplyScalar((Je.has("shift")?3.6:1.7)/Math.hypot(ee,N)),Dt.lerp(de,1-Math.exp(-M*(ee||N?9:12))),!ee&&!N&&Dt.length()<.02&&Dt.set(0,0,0),Dt.lengthSq()>0){let ae=M*Dt.length();de.copy(Dt).applyAxisAngle(Ft,-F.yaw).multiplyScalar(M);let fe=Math.max(1,Math.ceil(ae/.03)),Te=(Be,xe)=>{let Re=Na.at(Ge.x+Be,Ge.z+xe,Ge.y);return Re===null?!1:(Ge.set(Ge.x+Be,Re,Ge.z+xe),!0)};for(let Be=0;Be<fe;Be++)if(!Te(de.x/fe,de.z/fe)&&!Te(de.x/fe,0)&&!Te(0,de.z/fe)){let xe=Math.hypot(de.x,de.z)/fe,Re=Math.atan2(de.z,de.x);Te(xe*.7*Math.cos(Re+.8),xe*.7*Math.sin(Re+.8))||Te(xe*.7*Math.cos(Re-.8),xe*.7*Math.sin(Re-.8))}}_t+=(Ge.y-_t)*(1-Math.exp(-M*11)),Math.abs(Ge.y-_t)<5e-4&&(_t=Ge.y)}let Pe=null,Ao="",$t=!1,ga=new ne,no=new ne,Kt=new Me,Za=new K;function _r(){let M=d.slice(0,Ba),D=M.map(N=>N.turn.clone().invert()),ee=0;for(let N=0;N<9;N++)for(let ae=0;ae<6;ae++){Za.set(be.x+be.half*(N/4-1),be.y+be.high*(ae/2.5-1),be.z).sub(i.position);let fe=Za.length();Za.divideScalar(fe),M.some((Te,Be)=>{if(F.kind==="sit"&&Be===F.seat)return!1;let xe=i.position.clone().sub(Te.at).applyQuaternion(D[Be]),Re=Za.clone().applyQuaternion(D[Be]);for(let[yt,Bt,dt,Et]of Te.kind==="hanging"?[[-.5,.1,.66,0]]:Te.kind==="daybed"?[[.1,.72,.6,.6]]:Te.kind==="sack"?re?.on&&re.taken(Be)?[[-.19,.36,.4,.25],[.1,.62,.27,0]]:[[-.19,.36,.4,.25]]:[[.1,.72,.48,.2]]){let qt=(Et-xe.z)/Re.z;if(qt<=0||qt>fe)continue;let ua=xe.x+Re.x*qt,ia=xe.y+Re.y*qt;if(Math.abs(ua)<dt&&ia>yt&&ia<Bt)return!0}return!1})&&ee++}return ee>2}let Fa="",za=null,Lo=!1,ea=-1;function So(){let M=Pe.querySelector("iframe,.embed"),D=Pe.closest(".asi-screen");if(!M||!za)return!1;let ee=getComputedStyle(Pe);if(ee.visibility!=="visible"||ee.opacity!=="1")return!1;let N=M.getBoundingClientRect(),ae=r.getBoundingClientRect(),fe=za.map(Et=>ae.left+(Et[0]+1)/2*ae.width),Te=za.map(Et=>ae.top+(1-Et[1])/2*ae.height),Be=Math.min(...fe),xe=Math.max(...fe),Re=Math.min(...Te),yt=Math.max(...Te),Bt=Et=>Math.abs(Et)>3;if(Bt(N.left-Be)||Bt(N.right-xe)||Bt(N.top-Re)||Bt(N.bottom-yt))return!1;if(!D)return!0;let dt=D.getBoundingClientRect();return dt.left<Be+3&&dt.right>xe-3&&dt.top<Re+3&&dt.bottom>yt-3}function Oo(){!!Pe&&k&&!$t&&!!za&&X>20?(ea<0||wa-ea>=30)&&(ea=wa,Lo=So()):(Lo=!1,ea=-1);let D=q.scale*q.scale*r.width*r.height/(C.space.sky.most*ta[De][0]);C.space.cover.set(Lo?za:null,r.width,r.height,Math.ceil(Math.max(12*o.getPixelRatio(),(2.5*Math.max(1,Math.sqrt(D))+6)/q.scale)))}function Fo(){if(!Pe){Fa="",za=null;return}let M=[...i.matrixWorld.elements,i.fov,r.clientWidth,r.clientHeight].join(),D=M!==Fa;Fa=M;let ee=r.clientWidth,N=r.clientHeight,{half:ae,high:fe,x:Te,y:Be,z:xe}=be;ga.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse);let Re=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([qt,ua])=>(Kt.set(Te+qt*ae,Be+ua*fe,xe,1).applyMatrix4(ga),[Kt.x,Kt.y,Kt.w]));if(D&&($t=i.position.z<=xe+.05||Re.some(([qt,ua,ia])=>ia<.3||Math.abs(qt)>ia||Math.abs(ua)>ia)||F.kind==="place"||F.kind==="outside"||qe>2||_r()),Pe.hasAttribute("data-corner")!==$t&&Pe.toggleAttribute("data-corner",$t),za=$t?null:[Re[3],Re[2],Re[1],Re[0]].map(([qt,ua,ia])=>[qt/ia,ua/ia]),$t)return;let yt=1920,Bt=1080;no.set(2*ae/yt,0,0,Te-ae,0,-2*fe/Bt,0,Be+fe,0,0,0,xe,0,0,0,1),ga.multiply(no),no.set(ee/2,0,0,ee/2,0,-N/2,0,N/2,0,0,0,0,0,0,0,1);let dt=no.multiply(ga).elements;dt[8]=dt[9]=dt[11]=dt[14]=dt[2]=dt[6]=0,dt[10]=1;let Et=`matrix3d(${dt.map(qt=>+qt.toPrecision(9)).join(",")})`;(Et!==Ao||!Pe.style.transform)&&(Ao=Et,Object.assign(Pe.style,{position:"absolute",left:"0",top:"0",width:yt+"px",height:Bt+"px",transformOrigin:"0 0",transform:Et}))}let zo=1920*1080,ta=[[1,1,1,46e5,1/0],[.72,1,1,31e5,1/0],[.5,1,1,zo,1/0],[.5,.82,1,15e5,4e6],[.42,.67,1,12e5,zo],[.36,.5,1,1e6,14e5],[.33,.5,.75,1e6,14e5],[.3,.5,.5,1e6,14e5]],xa=()=>Math.min(ta[De][1],Math.sqrt(ta[De][4]/(r.width*r.height))),De=0,aa=0,wa=0,oa=0,Ja=!1,Ct=0,zt=0,Do="",ba=0,Ka=0,Pa=-1,w=0,p=!0,O=-1,G=0,Y=0,W=16.7,J=0,j=new ha,X=0,I="",ie=!0,Q=!1,le=0,Le=new Float32Array(6);function Se(M,D){let ee=[M.r,M.g,M.b,D.r,D.g,D.b];return!(++le<10&&ee.every((N,ae)=>Math.abs(N-Le[ae])<=.004*Math.max(N,.05)))}let ce=[],Ue=a.getExtension("EXT_disjoint_timer_query_webgl2"),wt=Ue&&a.createQuery(),$=!1,ue=0,ge=!1,rt=!1,it=!1,je=0,Lt=-1,ra=a.getExtension("WEBGL_debug_renderer_info"),Wa=/apple|mali|adreno|powervr|videocore/i.test(String(a.getParameter(ra?ra.UNMASKED_RENDERER_WEBGL:a.RENDERER)));/intel(?!.*\barc\b)|radeon(\(tm\))? (vega \S+ )?graphics|mali|adreno|powervr|videocore|llvmpipe|basic render/i.test(String(a.getParameter(ra?ra.UNMASKED_RENDERER_WEBGL:a.RENDERER)))&&(De=2);let Ia=-1,$a=new Map,Po=!0,ja=-1,he=()=>De*16+qe;function Ze(){let M=$a.get(he());return M?.best!==void 0?M.best:Ue?!M||M.with_.length<=M.without.length:!Wa}function se(M){let D=$a.get(ja);if(D||$a.set(ja,D={with_:[],without:[]}),D.best!==void 0||((Po?D.with_:D.without).push(M),Math.min(D.with_.length,D.without.length)<9))return;let N=ae=>ae.sort((fe,Te)=>fe-Te)[ae.length>>1];D.best=N(D.with_)<=N(D.without)}let Ce=()=>({lamps:.8,hush:.45});function He(M){if(!M||wa<24||Ne<1||(ce.push(M),rt&&je++,ce.length<14))return;let D=[...ce].sort((Re,yt)=>Re-yt)[ce.length>>1],ee=Ka>0&&Ka<D*550;if(ce.length<60&&(D<.036||ee))return;let N=je*2>ce.length,ae=N||ue>0,fe=ue?ue<9&&(De-1>Ia||ue<5.5):N||De-1>Lt;ce.length=je=0;let Te=N&&ue>9&&ue>D*700;ba=Te&&D<=.025?Math.min(-1,ba-1):D<.0185||ee&&Ka<D*330?fe?Math.max(ae?1:0,ba+(ae?1:.34)):Math.max(0,ba):D>.025&&!ee?Math.min(-1,ba-1):0;let Be=ta.length-1,xe=D>.036&&!ee?Math.min(Be,De+(D>.09?4:D>.055?3:2)):ba<=-2?Math.min(Be,De+1):ba>=6?Math.max(0,De-1):De;xe>De&&N&&(Lt=Math.max(Lt,De)),xe>De&&Te&&(Ia=Math.max(Ia,De)),xe!==De&&(ta[xe][2]!==ta[De][2]&&(Ct=0),De=xe,ba=ue=0)}let qe=0,Ke=1,Wt=!1,Rt=0,bt=0,da=null;function Uo(M){if(_=0,Y){let Ae=M-Y;Ae>2&&Ae<40&&(W=Ae<W?W*.7+Ae*.3:W*.98+Ae*.02)}if(Y=M,!h||f||document.hidden||!r.clientWidth||!r.clientHeight)return;let D=!ie&&X>20&&C.state.speed>0&&!Je.size&&!Aa()&&!(Jt&&Nt.lengthSq()>0);if(aa&&M-aa<9.2&&!p&&Ne>=1&&Pe===da&&Ct===r.clientWidth&&zt===r.clientHeight&&(D||ue>W*.33)){Q&&(o.setRenderTarget(null),q.again(o),Q=Pr.draw(o,i,qe===0),C.after(!0,!1)),B();return}let ee=Ja;Ja=!1;let N=aa?Math.min(.2,Math.max(0,(M-aa)/1e3)):0,ae=Math.min(.05,N);aa=M;let fe=(Ae,Ca)=>Number(Je.has(Ae))-Number(Je.has(Ca));{let Ae=fe("arrowright","arrowleft"),Ca=fe("arrowup","arrowdown");(Ae||Ca)&&Qt(Ae*ae*1.5,Ca*ae*1.2)}if(Jt&&!document.pointerLockElement&&Nt.lengthSq()>0&&Qt(Nt.x*ae*1.9,-Nt.y*ae*1.3),La(ae),F.kind==="walk"&&kr(ae),F.kind==="tour"&&Ne>=1){let Ae=$e;$e+=Math.min(.1,N),Ae<Vt&&$e>=Vt||$e>bo?($e>bo&&($e=0),Ut=1,p=!0):($e<Vt&&$e>Vt-.45||$e>bo-.45)&&(r.style.opacity=String(Math.max(0,(($e<Vt?Vt:bo)-$e)/.45)))}Yt();let Te=U.openDoors(_e,ae);if(Ut>0&&(Ut=Math.max(0,Ut-N/.45),r.style.opacity=String(1-Ut)),Ke!==U.wings){let Ae=ae/9;U.foldWings(Math.abs(Ke-U.wings)<Ae?Ke:U.wings+Math.sign(Ke-U.wings)*Ae)}if(Ne<1){Ne=Math.min(1,Ne+N/1.5);let Ae=Ne*Ne*Ne*(Ne*(Ne*6-15)+10);i.position.copy(Xa).lerp(_e,Ae),i.quaternion.copy(pa).slerp(ve,Ae),_a=ca+(F.fov-ca)*Ae}else i.position.copy(_e),i.quaternion.copy(ve),_a=F.fov;if(Pe!==da||Ct!==r.clientWidth||zt!==r.clientHeight){da=Pe;let Ae=Pe?.closest?.(".watch");Rt=Ae?.querySelector(".watchStrip")?.offsetHeight??0,bt=Ae?.querySelector(".asi-dock")?.offsetHeight??0}if(Ct!==r.clientWidth||zt!==r.clientHeight){let Ae=Ct>0;Ct=r.clientWidth,zt=r.clientHeight,Ae&&(Lt=Ia=-1),o.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(84e5/(Ct*zt)))*ta[De][2]),o.setSize(Ct,zt,!1),p=!0}let Be=Math.max(zt*.5,zt-Rt-bt);i.aspect=Ct/Be,i.fov=Math.min(108,st.radToDeg(2*Math.atan(Math.tan(st.degToRad(_a/2))*Math.max(1,1.45/i.aspect)))),i.setViewOffset(Ct,Be,0,-Rt,Ct,zt);let xe=Ne>=1&&(F.kind==="back"||F.kind==="sit"&&F.seat<Ba)&&ye.apply(i,!!Pe&&k,N,T,Pe&&F.kind==="back"?Be:0);i.updateMatrixWorld();let Re=[...i.matrixWorld.elements,...i.projectionMatrix.elements,Ct,zt].join();X=Re===I&&!p?X+1:0,I=Re;let yt=-12,Bt=F.kind==="outside"||F.kind==="tour"&&$e>=Vt,dt=Bt?0:st.smoothstep(_e.z,8.9,14.3),Et=Bt?yt-28:yt+(-76-2*yt)*dt,qt=Math.abs(Et-C.state.pitch)>.01;C.state.pitch=Et;let ua=Ce();if(C.state.speed=T?0:7.8,C.advance(N),!C.ready)return;let ia=Pe&&k?ua.hush:0;w+=(ia-w)*(wa?1-Math.exp(-ae*1.6):1);let co=C.light.sunTone.value,Co=C.light.earthTone.value,Ro=1-st.smoothstep(co.g,.05,1.4),Cr=ua.lamps*(.55+.45*Ro);Pa=Pa<0?Cr:Pa+(Cr-Pa)*(1-Math.exp(-ae*1.4)),H.globes.value=Pa;let fi=U.uniforms.lampGain.value;Ma.lamps.forEach((Ae,Ca)=>{let Bo=[0,.8,0,1,1,.5,.5,0][Ca];fi[Ca]=Ae*(1+Bo*(ua.lamps*.72/Math.max(.02,Pa)-1))}),co.multiplyScalar(1-.8*w),Co.multiplyScalar(1-.6*w),C.dimmer.value=1-.58*w,q.uniforms.dimmer.value=C.dimmer.value,H.filmGain.value=1.5+1.2*w+3*Ro,H.filmOn.value=V.film==="none"&&!Pe?0:1;let mi=C.state.pitch*Math.PI/180;H.tiltSin.value=Math.sin(mi),H.tiltCos.value=Math.cos(mi);let cn=V.update(N),di=C.state.speed>0,Ko=xe||Ne<1||Je.size>0||Aa()||Dt.lengthSq()>0||Jt&&Nt.lengthSq()>0||F.kind==="tour"||qt||Te||Ke!==U.wings||Ut>0||F.kind==="walk"&&Math.abs(_t-Ge.y)>.001||Math.abs(ia-w)>.004||Math.abs(Cr-Pa)>.004,fo=Ko||di;ie=Ko,U.shown.fine!==De<2&&(U.shown.fine=De<2,U.refresh());let ui=r.height*Math.sqrt(xa());if(U.uniforms.pixelSize.value=2*Math.tan(i.fov*Math.PI/360)/r.height,qe=Qa(i.position),U.uniforms.expose.value=qe===7?.66+1.05*Ro:1,fi[7]=.2+.75*Ro,U.uniforms.night.value=Math.sqrt(Ro)*(qe===7||qe===1?1:.6),Ue&&$&&a.getQueryParameter(wt,a.QUERY_RESULT_AVAILABLE)){if(!a.getParameter(Ue.GPU_DISJOINT_EXT)){let Ae=a.getQueryParameter(wt,a.QUERY_RESULT)/1e6;Ka=Ka?Ka*.95+Ae*.05:Ae,it&&(ue=ue?ue*.9+Ae*.1:Ae,se(Ae))}$=!1}let hi=Ue&&!$;hi&&a.beginQuery(Ue.TIME_ELAPSED_EXT,wt);let pi=F.yaw.toFixed(5)+F.tilt.toFixed(5)+F.kind;(pi!==Do||Ne<1)&&(oa=0),Do=pi;let vi=!N||Ne<1?0:st.smoothstep(2*Math.acos(Math.min(1,Math.abs(j.dot(i.quaternion))))/N,.2,.7);j.copy(i.quaternion),J+=(vi-J)*(1-Math.exp(-ae*(vi>J?8:25))),C.space.sky.share=C.space.steady.share=ta[De][0],C.space.steady.most=ta[De][3],C.space.steady.ease=1-.45*J,U.solid.visible=U.glass.visible=!1,U.proxy.visible=!0,re&&(re.root.visible=!1),q.scale=xa(),U.uniforms.finer.value.set(q.scale,Math.log2(q.scale));let gi=o.getDrawingBufferSize;q.scale<1&&(o.getDrawingBufferSize=Ae=>gi.call(o,Ae).multiplyScalar(q.scale).ceil()),Oo();let Rr=!fo&&ee,fn=C.draw([U.solid,U.glass],fo||Rr,N,Rr?1/(oa+1):0,!fo&&!Rr);o.getDrawingBufferSize=gi,U.solid.visible=U.glass.visible=!0,U.proxy.visible=!1,C.space.visible=!1;{let Ae=U.shadows(o,C.light.sunWay.value,qe),Ca=U.look(o,qe,i.position,!wa),Bo=!!re?.on&&U.sees(qe),eo=!X||cn||Ae||Ca||Ko||!1||p||q.waiting||(di?Se(co,Co):!1);re&&Bo&&(re.root.visible=!0,re.update(ee&&!fo?0:Math.min(.1,N),i,ui,F.kind==="sit"&&Ne>=1?F.seat:-1,eo)),Wt=Bo&&re.busy,q.crowd.value=Bo?1:0,o.setRenderTarget(null),eo&&(le=0,Le.set([co.r,co.g,co.b,Co.r,Co.g,Co.b]));let Br=Wt&&!eo?re.part:null;(eo||Br)&&(U.first(Po=Ze()),U.pick(i,ui,qe,Br)),rt=ge,ge=eo;let xi=eo||M-O>46,wi=Wt&&!Ko&&X>20&&!p&&!q.waiting?{fresh:xi,only(Er){re.root.visible=Er!=="station";let bi=re.spots.length;U.bare(Er==="guests",i,re.spots,xi||bi!==G),Er==="guests"&&(G=bi)}}:null;wi?.fresh&&(O=M),q.draw(o,l,i,fn??te,eo,p,Te||Ke!==U.wings,Br,wi),Q=Pr.draw(o,i,qe===0),re&&(re.root.visible=!1)}C.space.visible=!0,U.solid.visible=U.glass.visible=!1,U.proxy.visible=!0,C.after(fo,!1),hi&&(a.endQuery(Ue.TIME_ELAPSED_EXT),$=!0,it=ge,ja=he()),p=!1,Fo(),++wa===1&&e.onFirst?.(),wa===2&&C.prepareLater(),He(N),fo||V.moving||Wt?(oa=0,B()):(oa=ee?oa+1:1,oa<q.span+2&&(Ja=!0,B()))}let Mt={day:[262,9.6],dawn:[96,5.2],evening:[262,17.6],noon:[53,11.5],dusk:[312,19.2],edge:[8,22.5],night:[83,.2],storm:[257,16.6]},pt=()=>{p=!0,Pa=-1,U.again(),C.state.begun=!1,B()};function Fe(M){let D=Mt[M];D&&(C.jump(D[0],D[1]),pt())}let It;function sn(M){if(M!==Pe){if(It?.(),It=void 0,Pe=M,Ao=Fa="",$t=!1,M){let ee=["position","left","top","width","height","transform-origin","transform"].map(N=>[N,M.style.getPropertyValue(N),M.style.getPropertyPriority(N)]);It=()=>{for(let[N,ae,fe]of ee)M.style.setProperty(N,ae,fe);M.removeAttribute("data-corner")},Oe(F.kind==="sit"&&F.seat<Ba&&![17,18].includes(F.seat)?"sit":"back",F.seat,!0)}else ye.playback();V.show(M?"player":"none"),p=!0,B()}}let No=()=>2.25/Math.max(420,r.clientHeight),Lr=0,ni=!1,Sr=()=>{clearTimeout(Lr),Lr=0};r.onpointerdown=M=>{Xt!==-1||!M.isPrimary||M.button!==0||(Sr(),r.focus({preventScroll:!0}),document.pointerLockElement?Pt():(Xt=M.pointerId,r.setPointerCapture(Xt)),io=M.clientX,va=M.clientY,Zt=0)},r.onpointermove=M=>{if(Jt&&Xt===-1){if(document.pointerLockElement){let N=ae=>oo(ae,-160,160);Qt(N(M.movementX)*No(),-N(M.movementY)*No())}else{let N=fe=>oo(fe,-90,90);so!==null&&Qt(N(M.clientX-so)*No(),-N(M.clientY-ko)*No()),so=M.clientX,ko=M.clientY;let ae=fe=>Math.sign(fe)*Math.max(0,Math.abs(fe)-.72)/.28;Nt.set(ae((M.clientX-r.getBoundingClientRect().left)/r.clientWidth*2-1),ae((M.clientY-r.getBoundingClientRect().top)/r.clientHeight*2-1)),B()}return}if(Xt!==M.pointerId)return;let D=M.clientX-io,ee=M.clientY-va;if(Zt+=Math.abs(D)+Math.abs(ee),!(Zt<3)){if(F.kind==="tour"){_o();return}io=M.clientX,va=M.clientY,Qt(D*.0025,-ee*.0025)}},r.onpointerleave=()=>Nt.set(0,0),document.addEventListener("pointerlockchange",()=>{!document.pointerLockElement&&Jt&&Mo&&Pt(),Mo=document.pointerLockElement===r},{signal:n});function nn(){Jt=!0,so=null,Nt.set(0,0),r.dataset.free="";try{r.requestPointerLock()?.catch?.(()=>{})}catch{}}r.onlostpointercapture=M=>{if(Xt=-1,!(Zt>5)){if(Jt){Pt();return}M.pointerType==="touch"||F.kind==="outside"?li(M):Lr=window.setTimeout(()=>li(M),320)}};function li(M){de.set((M.clientX-r.getBoundingClientRect().left)/r.clientWidth*2-1,1-(M.clientY-r.getBoundingClientRect().top)/r.clientHeight*2,.5).unproject(i).sub(i.position).normalize();let D=de.clone(),ee=90,N=-1,ae=new Ci,fe=new K,Te={chair:new uo(new K(-.56,0,-.6),new K(.56,.8,.6)),hanging:new uo(new K(-.72,-.58,-.52),new K(.72,.15,.52)),daybed:new uo(new K(-.7,0,-.9),new K(.7,.8,.9)),sack:new uo(new K(-.36,-.19,-.46),new K(.36,.34,.46))},Be=new uo(new K(-.31,-.12,-.36),new K(.31,.66,.36));g.forEach((xe,Re)=>{let yt=xe.turn.clone().invert();if(ae.origin.copy(i.position).sub(xe.at).applyQuaternion(yt),ae.direction.copy(D).applyQuaternion(yt),F.kind==="sit"&&Re===F.seat||xe.at.distanceTo(i.position)>12||Qa(xe.eye.clone().add(xe.at))!==qe&&!(qe<3&&xe.at.y>-1&&xe.at.distanceTo(i.position)<7))return;let Bt=!!re?.on&&re.taken(Re);if(ae.intersectBox(Bt?Be:Te[xe.kind],fe)){let dt=fe.distanceTo(ae.origin);dt<ee&&(ee=dt,N=Re)}}),N>=0&&re?.on&&re.taken(N)?(re.poke(N),B()):N>=0?Oe("sit",N):M.pointerType!=="touch"&&F.kind!=="outside"&&F.kind!=="tour"&&nn()}function Fr(M){M>0&&(F.kind==="outside"?F.far=oo(F.far*M,16,150):Pe&&(F.kind==="back"||F.kind==="sit"&&F.seat<Ba)&&ye.zoom(M)||(F.fov=oo(F.fov*M,14,108)),B())}r.addEventListener("wheel",M=>{M.ctrlKey||M.metaKey||(M.preventDefault(),Fr(Ki(M.deltaY)))},{passive:!1,signal:n}),r.addEventListener("click",M=>{M.detail===1&&(ni=Zt>5)},{signal:n}),r.ondblclick=M=>{if(Sr(),!(ni||Zt>5||M.button!==0||M.altKey||M.ctrlKey||M.metaKey||M.shiftKey||r.closest?.(".asi-stage")?.querySelector(".asi-panel:not([hidden])"))){if(F.kind==="outside"&&!Pe){Oe(F.kind);return}lo(),e.onReturnToFlow?.()}};let zr=(M,D)=>{D?(Je.add(M),B()):Je.delete(M)};function lo(){Sr(),Je.clear(),Nt.set(0,0),Pt(),Xt=-1,aa=0}r.addEventListener("keydown",M=>{if(M.ctrlKey||M.altKey||M.metaKey||!h||M.target!==r)return;let D=M.key.toLowerCase();if(D==="escape")Pt();else if(D==="g")M.repeat||e.onToggle?.();else if(D==="h")Sa();else if(["w","a","s","d","shift"].includes(D))D.length===1&&F.kind!=="walk"&&Oe("walk"),zr(D,!0);else if(!Wi(M,(ee,N)=>Qt(-ee,N),Fr,Sa))return;M.preventDefault(),M.stopPropagation()},{signal:n}),r.addEventListener("keyup",M=>zr(M.key.toLowerCase(),!1),{signal:n}),r.addEventListener("blur",lo,{signal:n}),window.addEventListener("blur",lo,{signal:n}),document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(_),_=0,lo()):B()},{signal:n});let Pr=Ks(r,q,n),ci=new ResizeObserver(B);ci.observe(r),b=()=>{ci.disconnect(),Pr.dispose(),r.onpointermove=r.onpointerdown=r.onlostpointercapture=r.onpointerleave=r.ondblclick=null,lo(),It?.(),Pe=null,wt&&a.deleteQuery(wt),re?.dispose(),V.dispose()},C.state.season="june",C.state.km=400,C.state.clouds=50,C.place(),Fe("day"),C.setFlare("photo",.8),U.shown.screen=!1,U.refresh(),q.uniforms.screenAt.value.z=1e6,Oe("back",void 0,!0),l.remove(C.space,U.proxy);let ln=q.prepare(o,l,i);return l.add(C.space,U.proxy),await ln,A(),{film:V,view:F,go:Oe,center:Sa,playback(){ye.playback(),B()},turnBy:Qt,press:zr,zoom:Fr,goTo:Fe,invite:Ie,redraw:B,player:sn,start(){aa=0,B()},stop:lo,calm(M){re&&(re.settings.lively=!M),B()},get frames(){return wa}}}}export{u0 as createStation,mn as setSource};
