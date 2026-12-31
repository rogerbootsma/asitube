import{$ as zo,A as ft,Aa as ur,B as nt,Ba,C as fe,Ca as oi,D as fa,Da as $a,E as D,F as Lo,Fa as Eo,G as Ra,Ga as ua,H as we,I as Re,K as So,L as re,N as Fo,O as Dt,P as xe,Q as Za,R as jr,S as rt,V as oa,W as Hr,X as Qr,Y as le,Z as De,_ as Xt,a as Dr,b as To,ba as Yr,c as at,ca as Po,d as ot,da as Co,e as Ka,ea as Ja,f as Ma,g as Mo,ga as At,h as mr,ha as Ye,i as Ur,ia as mt,j as Je,ja as pt,k as Ue,ka as Ro,l as J,la as Xr,m as Pe,ma,n as Xa,na as Zr,o as Kr,oa as Jr,p as ko,pa as $r,q as xo,qa as dr,r as $e,ra as ei,s as _t,sa as bs,t as Yt,ta as Bo,u as _o,ua as da,va as ue,w as Nr,wa as ti,x as Wr,xa as ka,y as Ir,ya as ai,z as Ao}from"./station-core.js?v=63baf850d68d63bb";var ri=r=>Math.exp(Math.sign(r)*.08);function ii(r,e,o,t){if(r.ctrlKey||r.metaKey||r.altKey)return!1;switch(r.key){case"Home":t();break;case"ArrowLeft":e(.08,0);break;case"ArrowRight":e(-.08,0);break;case"ArrowUp":e(0,.06);break;case"ArrowDown":e(0,-.06);break;case"+":case"=":o(.93);break;case"-":o(1.07);break;default:return!1}return!0}var ys=["none","orbit","neon","aurora","fireworks","video","player"],Ts=`precision highp float;precision highp int;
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
}`;function si(r,e){let o=e?960:1920,t=Math.round(o*9/16),a=new Re(o,t,{type:$e,depthBuffer:!1,generateMipmaps:!0,minFilter:Pe,magFilter:J});a.texture.anisotropy=8;let n=new mt({glslVersion:ft,depthTest:!1,depthWrite:!1,fragmentShader:Ts,vertexShader:"precision highp float;in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}",uniforms:{time:{value:0},which:{value:0},shown:{value:1},video:{value:null},fit:{value:new fe(1,1)},zones:{value:Array.from({length:8},()=>new D)}}}),s=new le(new At(2,2),n),i=new pt;s.frustumCulled=!1;let c=new Float32Array(24),u=!1,p=0,d="none",g=null,f=!0,m=0;return{texture:a.texture,width:o,get film(){return d},get moving(){return d==="video"?!!g&&!g.paused:d==="player"?u||p>0:d!=="none"},show(l){d=l,u=!1,n.uniforms.which.value=ys.indexOf(l),f=!0},video(l){g=l,n.uniforms.video.value?.dispose();let h=new Yr(l);h.colorSpace=Nr,h.minFilter=h.magFilter=J,h.generateMipmaps=!1,n.uniforms.video.value=h,this.show("video")},glow(l){for(let h=0;h<24;h++)c[h]=l[6+h];(d!=="player"||u)&&this.show("player"),p=1.2},mirror(l){this.video(l),d="player",u=!0},bright(l){n.uniforms.shown.value!==l&&(n.uniforms.shown.value=l,f=!0)},update(l){if(!f&&!this.moving)return!1;if(m+=l,n.uniforms.time.value=m,p>0){let h=n.uniforms.zones.value,w=1-Math.exp(-Math.max(l,.001)*9);p-=l,h.forEach((_,A)=>{_.x+=(c[A*3]-_.x)*w,_.y+=(c[A*3+1]-_.y)*w,_.z+=(c[A*3+2]-_.z)*w})}if(g){let h=(g.videoWidth||16)/(g.videoHeight||9)/(o/t);n.uniforms.fit.value.set(Math.min(1,h),Math.min(1,1/h))}return r.setRenderTarget(a),r.render(s,i),f=!1,!0},warm(){let l=r.getRenderTarget();r.setRenderTarget(a);let h=r.compileAsync(s,i);return r.setRenderTarget(l),h},seek(l){m=l,f=!0},dispose(){a.dispose(),n.uniforms.video.value?.dispose(),n.dispose(),s.geometry.dispose()}}}function Ms(){let r=new Uint8Array(1048576),e=250063;for(let t=0;t<r.length;t++)e^=e<<13,e^=e>>>17,e^=e<<5,r[t]=e&255;let o=new De(r,512,512,_t);return o.magFilter=J,o.minFilter=Pe,o.generateMipmaps=!0,o.wrapS=o.wrapT=Je,o.needsUpdate=!0,o}var hr=`
uniform sampler2D lattice;
vec4 rnd(vec2 p){
vec2 i=floor(p),f=fract(p);
return texture2D(lattice,(i+f*f*(3.-2.*f)+.5)/512.);
}
float nv(vec2 p){return rnd(p).r;}
float grain(vec2 p){return texture2D(lattice,p/512.).g-.5;}
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
`,ks=`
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
`,pr=hr+`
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
`,_s=pr+`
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
`,As=pr+`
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
`;function ni(){let r=Ms(),e={lattice:{value:r},dimmer:{value:1}};function o(s){let i=new Ye({uniforms:e,vertexShader:ks,fragmentShader:s,side:at});return Object.assign(i.defaultAttributeValues,{offset:[0,0,0]}),i}let t=o(_s),a=o(As);a.transparent=!0,a.depthWrite=!1,a.forceSinglePass=!0;let n=o(pr+`
void main(){
vec2 uv=local.xy/vec2(4.54,2.55375);
float d=min(2.27-abs(local.x),1.276875-abs(local.y));
float a=1.-smoothstep(.007,.013,d);
vec3 c=vec3(.131,.13,.142)*(.78+.36*exp(-dot(uv,uv)*3.));
c+=.006*grain(local.xy*690.);
gl_FragColor=vec4(mix(c,vec3(.055,.05,.058)+vec3(.43,.39,.33)*exp(-600.*abs(d-.006)),a),1.);
}`);return{solid:t,glass:a,film:n,noise:r}}function li(){let r=new Uint8Array(35840);for(let o=0;o<56;o++){let t=100*(o/55)**2,a=6371+t,n=-Math.sqrt(1-(6371/a)**2);for(let s=0;s<160;s++){let i=n+(1-n)*(s/159)**2,c=Math.sqrt((a*i)**2+6471**2-a*a)-a*i,u=0,p=0,d=0;for(let f=0;f<40;f++){let m=(f+.5)/40,l=c*m*m,h=2*c*m/40,w=Math.max(0,Math.sqrt(a*a+l*l+2*a*i*l)-6371);u+=Math.exp(-w/8)*h,p+=Math.exp(-w/1.2)*h,d+=Math.max(0,1-Math.abs(w-25)/15)*h}let g=4*(160*o+s);for(let f=0;f<3;f++){let m=[.0058,.01355,.0331][f]*u+.0044*p+[65e-5,.00188,85e-6][f]*d;r[g+f]=Math.round(255*Math.exp(-m))}r[g+3]=255}}let e=new De(r,160,56);return e.minFilter=e.magFilter=J,e.needsUpdate=!0,e}var ci=`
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
`;var fi={med:[13,41,8.5,10,"med-night.avif","med-day.avif","med-height.avif"]};function vr(r,e,o,t){let a=new De(r,e,o,t);return a.magFilter=J,a.minFilter=Pe,a.generateMipmaps=!0,a.anisotropy=4,a.needsUpdate=!0,a}function mi(r){let e=()=>vr(new Uint8Array(1),1,1,Yt),o={lights:{value:e()},relief:{value:e()},projection:{value:new we(0,0,1,1)},mapped:{value:0}},t="",a="",n=!1,s,i={key:"",decodeMs:0,textureBytes:0,failures:0};async function c(p){let d=performance.now(),[g,f,m,l,...h]=fi[p],w=await Promise.all(h.map(z=>da(z,!1)));if(await(s??=r()),p!==a)return;let _=document.createElement("canvas"),A=_.getContext("2d",{willReadFrequently:!0});function y(z){return _.width=z.width,_.height=z.height,A.drawImage(z,0,0),A.getImageData(0,0,z.width,z.height).data}let[x,b,F]=w;if(b.width!==F.width||b.height!==F.height)throw Error("Mismatched surface grids");let M=y(b),T=y(F);for(let z=0;z<M.length;z+=4)M[z+3]=T[z];let L=y(x),R=new Uint8Array(x.width*x.height);for(let z=0;z<R.length;z++)R[z]=L[z*4];_.width=_.height=1,o.lights.value.dispose(),o.relief.value.dispose(),o.lights.value=vr(R,x.width,x.height,Yt),o.relief.value=vr(new Uint8Array(M.buffer),b.width,b.height,_t),o.projection.value.set(g,f,m,l),t=p,i.key=p,i.decodeMs=performance.now()-d,i.textureBytes=M.byteLength+R.byteLength}async function u(p,d){if(a=p,!n){if(t===p){o.mapped.value=1;return}n=!0;try{for(;a!==t;){let g=a;try{await c(g)}catch(f){throw i.failures++,f}}}finally{n=!1,o.mapped.value=+(t===a),d()}}}return{uniforms:o,select:u,lastLoad:i,ready:()=>!n}}var xr="=KS6TK,FH+2C9+8Z,-H:8715]=Wi3hB.@=>AX.92K,;_,X,5h-?H5,9X,0T,?<-D[,F=-ADK-J3662],j,;`,1/56/EK,D17361d,?>W,@O-^-+:;<,X-GN-/FP,b.0b,BP,0DT,HL,V,+@DN,.JR,`,:V.H:P.4L-X,R,.363/.>:=8,4;B333.56+>::57+9;87J8;0R-P,N-GZ,1<0F?R,5P,U,/Q,2=Z,],?,+;Z,<@-?Q,+=DQ,Dj,^,03AE+1[,GO,0E518M,+:L,^,^,DL,R,/>612.L,A11908S,JY,D18E3-+5N,AF-H9L,,N-K,X/6R.N,d-.T.V,Z,d,`-003T,/N.4DDL,0L-P,`-/L,9FAN,7+[,A2AG+K.R,S-8e-V,O-2[,`,U-3.-5;H;/+5FS,-3=:+<335>1033+G^,e-1O,;I-K,0=A[,1--R,93AM,[,?[-a,W,.a-IA;K,,e-GA=K,a,K,A6O,1GY,W,Q,P--K,;0-9BE31,73-3673[,4B1;G4029/;;9C4+34+.575?24EE;-9-<5/1433-M,765352AEO,<Y,X,2P,1310.=C;K,05</=A:+=9+:711>5AG3EE;0A;=9-+9;2+7E?58_,150159+,Ib,A537271A<=19>Y-@?1?87,Y,E8D=-1:5+-?;5EBDF/82861@6-R,N,^,/6_,R,G2/89-Y,@M,J[,6;F],@I/A9O,a-9K-4[-5c,?7:E7C107S-?93,,29:1V,9]O6bM,?</FV,4T,7.7;A=WS5ZS,K-L,IJ]-^,-8J/L.i,N,M,@O,Y,Yj2a,5+AO,I5+HFBU,Jf,;041N,IT,D7@I-M,6A/94=7Y,EA4@34+@@@Q,WU/RM.E5/4:.3.],7;26:81D0O,462h,7@4/M,019E38.87ci.WL0`,3O.7I7S,,;85i^.SK0R,-@?[/2`,,;f],eX/-:^,6B1f-.EEK-,_,57[j4\\=94C-IHj,36=?_U2g;0.3Ac.[.1K,;A3^,JFD4@T,=K`2SBA,/4;1,:@H^,B3Y-67ASa2O=N,E4AG=,E5C=3;./4Dd,5P,EOd2aAC-14,F=H2247-@:3+S,278,0Q,?[e2MD=@,P,;L,L,1672917N,E4E=Y\\2iEI,A>+J<D>=<U,>;/3=ib4V8:6B54EFC,K,C6CL,A8?i\\4Z4.0490K,BM,L.a,/7Y-V,K-`,1:7M`3\\;:2R,-G_,W,79>E[N3b0_,:?F.<h,M,@,,2P,9@6D=8@,=?A7ch2P1A>+8L,6R,E-?I]`2R<Z.>H3T,,05/=[,5_,>M,1A4M,?/14-511:=K[2b=O,@;BB66-T,IJ/27?5O,[W2^;C-12917@T,60564R-:<1/I?5E.E<=3F;.7C-9UT2R<.:Z,19-+?A9?2;gQ2T;=:N,F0=F749I,93EM_1T.A^,G06@-4T,;8S,T,5AI3-16-77-;SX,S`.W,6f,8B<79>11303M,QV,Qh/G,=@S-.>4].:P/HB-;;Z.0.1?/I?R,3J;-1@/7Ug.aL008j,8d--B3G=9gi-aL0K-,;6h,3N.>63N-/I]O.gL0g-:^0>8.=,+2P,.R,+2-A1h,,@3[-9W-+5==[O.WU/,22/H:X,2H/493?O,59gc.gV/+8X,+85N,-HCQ,77WX/Q]/\\,+1=A1W,-Q,<5Wd0Wj/L,+P-=S-/S.25cM2e_/P,>\\-;C-975Ke3K_/P,0>=a,/50EaZ,MR-?/.0;2c-,/8M,74<`-0@9b,1,=73CeY,iX-34Q,45F=.-28+@AB/DCB/C5CiO-QR-L,>3<B,V,DN,52;+3O,1/7U,,i,?=OQ,a^.:2,:3.Z,J3767-=E=IOD]Z.@>76>0,B6,8EB->K,A-?97</=A5C.7U@SZ.5>6:R,147-57U1]Z-?0DBB9>-],EAN\\2Z^/=:X,4+4\\-0T,17123;3X,3A5I`g2\\]/Q,2K,:P,2_--K,22.A2,4Z--T-=@;R,.8=535VO/NK0R.M,_.0E416G`^.NK/C1;:6.30F162D1=/25<,59A15.9Vi.hK/00G+d,<L,5],G=.=X^/RX/50Z-<h-283c-;55C6795j`/XV/O,8D:h,535W,PO1dZ/.89+399-3220;0IAK,+;.`,>]-556,4L,.-0P/+T3IQ/;G6U-=A`_/P]/>6=664`-=67_,1F7A/M-030;jR/hQ/^,<>;],W,S,7:D=2N,89bP6OZ/M,,a,>>4`-2`,/+M,Q,``.\\Q.E,.490-5=-544.7,d,>-4L,/34@22/2317K,;,7;PU-NW.C,/4A+K,J<2\\,M,T-AA\\^/`a-P,35A7Q-K,21<02/4>2A@>8?\\c.hQ.K--R,L,@,24P,1Y,=@/A1>=O,h_/TM.+L,2>4+2=5=:00>J/-57+-345C/23=7-;C.5j\\/\\d-D+,37?I49^f.QM.X-3h-U,C/]-8M-F34Q,Pe.gf-9-6:?-=9:+EA12A,.23.b,BP,,45-GM,S,C9584JAha5Sj.M-/c,>a,.24L,+>625X,;Z-/-;7RW5cc.E.3DN,4h,;>99hQ5iX.C>h,,L,8>3GCU,5=Ze/iO,e,>3:R,/B:N,5N,E35A19RO/gO,K,.+2@<X--.C13c,d\\4_^.I+,0;460L,-;4L-</0>60-=7H52.7040BG79E1G@4?5-83/1A4=//7?.9d[4c_.=+52h,:F1Q,7.3?hP3KZ.8<8/,3B6,777-;A3=:S,NV3a[.C,18K,6EF>3229+;4.0;+.JP-Q,51.7T,7G323B.97;bU3K].E2,:@95BD+0A<7AhX3a].AR,.J<?15H359<9@:+=C;?VX3U_.G+GL,JECF-8L,>6/3AFc,K,XZ3[_.3002/,=3C2+6B,C.-:R,72:8-T,M,;;52;NL3gT./D6:.I4.<?5=E4GTT3SW.A,52B>A-/AI3@d,L,.83?-D5:K,-5EZR3WU.3:@.K,620A6.05,.2f,S,051/B3K,^j.ig-31O,2Q-,J8/6@,813/4111:4@/`,IEC0<;j[/K]-00W,5\\-D`,,I=g,1A5S,eZ4\\39/=2.HB:7<02N,0<@Z,@^,,^-S,17e-.;M,1L,Y,1EIA1.W,?]i2f;\\,HP-Bh,b,P,6:/3U,U-U,??].AU-MM4\\\\-]-BE13055I+K,9;.3b-2;6<2D/J6.2751:1262;.F://26@`,/,79/@-BA>Y,=</5670,+5HU,2E/=GML1OM0_-:+2X,.00C88.^1:`/A]-=G5R,-Y,9i/;S,WN1UK0A2D6-0W,3;7a-83.<40>T,,],632J2b.,Z,7L/1N,?T-1g.Q,U,cX1[i/HDM,9c,1_,>M,,78P,:L24b-8N,/[,?CEO,-2399M,9U,0.39/W,2e,Oc3ab/[,87AK,5U-:M-+W.@`-JX-;25?7.1R,,8,1:g,FT,4H7X.4P,3P,>j,5T-K,A-+EG+49U,5W,/7Wg3e^/U-@5>^27W,-Y,E?]P4ca/U.-54Y/08:L.2h,-f.C=C?.c.]e5fP-51U,>/45/=L,6,EJ0L,Q,4/85-.Y,?<?d,W-@Y,GM,2:b,>4.L,B7H42@72<Hb,N-T,D49<,+9:.M,U,1A05d-_,17[,A9c,31@Y,329345>+<G90+AB329;D0.T,a,99>269/7HO,?-.0g/Se5\\]-_,A2@7=?,<8A5>@-870.0j,R-P,>3.82M,8-4P,+1/2/64:758f,@0T,4+32FT,16F2T,N,P,.X,-69@+>9V,.217560+780+5K,16/73<+73,1=0/3659-.197/4-7=73..5M,E_,7,3[-Q,01G/9?/4+7=97W,G;A],C9=+8++2=6c-Kg2_=7,3@6@;21<3f,DD+L,BM-20>N,98/J>B2I<6`,M,0Q,9EN,E4+0D>=:4.74-H^,6-,9?[,U,95=C=E<,BC59C?,5E=0/5=,,[,S.Q]2SP,[,@E70^,CL,Df,L,:+<6@=N,.45FG8,9G5?25F91+9K,8+2:.;B,4C00H63/9R,34EN,I2,7H.88AP,EF<J98.+C?I@9+D4+6?4/>e-//?:9/,K.;c,]2iU3X,U,23L,4@1P,=L,+;5//D5-->92E+[,[,3?W,7/;],Cc.b,a,034G,c-P,g,8O,BE+_-j,,P,W.N,C@+DV,+48=L,c,R,3H725BQ,-/H[,6:236i,:D.98@2N,?h.=Z,W,.?@3P,c,L.K,@6J==HD.16P-2>3;6U,0;<+8X,@F5P-.R-M-3;64N,029><01;O,@AG/P,;=1FK,4E116-53:,,;\\,M,^-E\\,1JA-35-P,+256,<A5E>@2J44<,8C352=\\,K,;1K,0IAK,6992337f,6T,-<;0Gf,3;Q,U-K,G.S/cd2K-FL,V,4J+:7d/-D:6H/BQ,^,K,-EK,E0?7Q,+,1?1=8.8H1T,T,P,@>-g,L-3<4FGH5--@Z,20>F1053K,X,O,5C+ED1D<7\\,4f-5FX,04/6?;]-4M,H,230W,?;9M,+M,7K,99362],O,O-?2=E9/K,:a,,E691c,0W-a,16Q-ca1j6=8W,.AJ[.4EK,A:A-O,:G,;B+:90O--A4,R,9B`-K,N,2V-1X/Q,b-+R,;^,1/?@3f,137127?3+1A79[,697W.KL1Y5O-+W,^,/>e-d,_,j,A:,?7+GN,O,:AP,U,:,6F6],=A818@:+B=>U,45\\,?<6J?9G+S,X,6L,-b-2^,D;:6H9,BZ,_,^-g,DO,L,GX,e,,?L,S-T,a,J?N,M.d,I0K,R,Y,L,;`,a,BS,+=E-K,>Y1_T2W8,0GA/:E@,@42K,73644C1;8U,82<b,0.4C@+2N,2>168=FX,.=6+:=2.2K,R,<<Y-N-H4@/<9/8848H-L-T,F47+<HH5+2@90-6:4-@6.14<H\\-N,4],6.+7R,80=<.>?.:82H+F:4W,Z,6,56243>.4i,23+Q,<AD119:73I>?,G/A532+/;?G;1;<a-@65;O,.;9+/CK.Eg,Q-/?G1O,C-2E/596977=-e,c-_-[R/[c/d7f,N->90Z,4.2F/86J+1<`,8142.F/96d,@R.5V,2631/H;e,7W,G],1L,3e,AV,5[,,?5,1[,+I?_,7e-;U,,;9].,K.3O1S,i,.G8,4Q-_Y._]/S-2:4.8D,>8,4568<U-`,U-BH2d,3?22,X0;@/;--7K,-Z,90/13h-.@1495=U,/C7=A@3_,32/+9O.7W-[h3eW.9:.BE^,2L-S,T.M,P-A>-:T,S,h,.L,R-+>U,h,=,1B4@4M,X,3J\\,8M,7W,.I9E>[,=_,0O-5Q,JM,1-45+A7K,,O,A5C.7IBCM-_j3Sc-e,6U,C:T,9@K,/f,Bf,2L,H6Dd-Q,F,D8<9:+4<a,HJ+B@:+/G:C-?O,C,AY,2;1-CA_,4W,/;=1g,`,W0Ye3c]-;-,V,CF7J,@.>BB.@B.26-L-Fd,?JD82>J<,C=?:/6:-:F34F:8,A1/61L,L,R-+97>/02-?0-<BA:,2J2FR,8.:/>G,=?AT,3J,P-D`,+4HD9`,0,=35A+Q.Q-M-+Y-;38Q,/77,AS,S,5S,I5DD3<90O-IO,S,K,;G],;[,.9:/;A,G?51C;,3@C-3AF0+33;Q,aW3[O-=,3DB86@N,;@2HR,4+/58+0M,B0S,A=E;4E1+9A1M-WQ3QN-K,+4>C,1B@D>N-<--6D:1Y,84-BF95727+?GM,2-/7>A20/:3+-4<1<8-52A?8DES-W,;.=K]2SX,4V,0-T,S--O,e,c-O,;A>L,\\.Gch1KS,3@@B8L,B>L,8`,?,],S,G0-/1e,7G0/5M,ij/_>=,IDU,f,K,T-+B:Hd,HF-658W,4a--1-:?M.A0D7U.MN.fCER,?T.7F,H8@<K,:.7h,.>@F.P-V/f7HBN,.T,@B-P-M,BW,/],HU-;M-?5Q,[--K,DU-.c,GY,/IG-?;C.17I/;6.939I=58+=;C3/+<?C7.6?9E.??.M,G3G2CGC5WO.ad-61-11/04=Ni4^j/^01`.=N,75;c,=c,,W0T,S,<?`W/Vj/V-/:7??g,;O1K,[,+L0`,F8,6i,Xe-^h/Q.,U,R,,@<4H.;.,0T6HP,2b3063+7g,IQ-.e.U,3/01@/9A;12/57S-M,S.;Y-+U.8_,>4:R-.<2K,Xb.`K00B\\,8N/1J;R-4j/IU5.G1D-07Q-=Y,,50.8I0S.NW/VU/,2C+?<Q-^-/d,<@V,BT12V,9?5c.0U,5f-,:3Q-9j,1L,7P,<`,/;6H2\\,1P,;-5;1W,.,571],81/87c-+`,9A/K-0a-9K,6+;^-9c,=W,,V,;^,,P,3453I@5,5;7i-5?6i-TU/TT.C192?D6-.6A.5:Y,JM-HO-4<8L-2X.9b,0R,7\\,0d-915Y,+=336C,N,E+;9/,1515B:+C@K,-C2/2=3h,A49/5[,;.1^,,:7/7=1:7G.G?M.`N0UY,W-.a,8M,HQ,,O-N,3/A88,34539:U-8322<a,.Y,B+2h,:,120b,1N.4S,O,2;d,1B?8M,R,+b,=<;L,.4904N,185A327d,+R,HL,.28H4+5B0O,9.?A=],?g,eT,[K0U,+Y,65AO,/?,6:]-5i/6=0-4V-<@8X.8Z-57/Z01F1Q-5N/+H7Q,1f,3g-,7-@7O,2/1651+Y/]L,ej/O-030>@[,9E426Y-6Y,-5,<0c,8V.2L,:4<N,.8JP,2H@10<414B.^/U,B;W,-95S/321^02>/07S,,./M.;e-1Z,1A5b-64337@4@18,,670h-4\\.W,M--F/.3732+Z,4HE/321K-/Q,0.1i-/92`-6],+S,8/;_,7e,P,Q,8L,[,GAK,S>c\\-7B480R-J10<>,:=5S,4//C<C-;A.U,EE8Ai=_`-1V,BZ,B9/1:;/52;;;K,3/?COJYW-HZ,7D4BR,3:9R.O,69?C54C5K,8EXT.gV/W,238`.@F5M,/4/P-739I+L,7I7Q-0g,Vi2SP.Y.>S,\\,a,>Y,Z,<4h-E01=9-728P,.>571</+5R,+-7E1D-B98.2;R,+,?E,-7P,0<7G7K-hZ/YR,E7Q,+],<9/9BM,,D4g,8AB@>:7@-J+V,863B.DT,R,Q,^,.R,1B8P,C195-g-8E3-3HC1CX,=O,9M,RN.8K,/Y,4FN-6241,6<1088.:/F.:M,75873S,E5U2R1K`.06\\,@,27,<:Y,5a-,=8^,d,X,6G-74V,8D/Y,4I1G2K,@G`,S-P,20AF\\,3C,O,@/6>:;0=5K,+Q,81<4@B4,4F054H0i,0+6F:Z,6R.5/0V,0+2h,3D0<BJ5L,2D:J-g-S-O--W,M,`,BR,9@,51<1L,2:3,7i,A;;2CP,0EAM,5U,..51-?2>7390779>+FG39G5j.64;K,K,87-7=/:3-1D<+7950,>64R,4,9I2++;GW,H8H7E34/??85754359G+:7/7A+,?i./Y.V9OY.;3_,-ED44=+346//<Z,<?N-FP,50N,001P-F@/+4b,8N,,;9L,0M,=Z,.G?F1O,-25=5a,38/d,6G;5=C3T-7,5E-63?1>//9:/-1M.+01K,?R,-C71=S,11204AEA2Q0^R6gT/g,6A48//2Q,0-6=1P,9a,<..[/L,3:40C1500:5>44G016?3-:=9F79505H5e-,40/2/5U,.H3Y-2_-R,2.=-/2M,0^,62:\\,5C80.Z,+b,7O,806@,C,/4`,8;.04M,6L,1+4:08//7D4`,Ab,1D7+9:;h,5`-20;F=7,9E@88-.560-2B-0<GBT,H+e2O0LJYO/g,5L,<G.2<E-1042?1M,266;<<.6:@+:@X-8\\,>V-426X,2L.5>313:.F7N.2,=K,.Y,AP,.51,1A3J0B;`-,83S/753Z,+U,;N-5j,6N,3S,+:;_,,N,1?-:5A+4/51K-<+5J5G/R,/;1G+M-D2.9..4<,M,F?AA.3I3/Y,>3=M,3W,H4G[,6E9U,+,;=1;,1_5cU.2-E-1]L,]a-@-I+1\\b.gb-@-E-1fM/QO,2-=+1ZL/]N,5,<.1LM0Y\\,0+7-3Ti5TU,/-.2851WT.ee-2/1/1f_.jR.+00/1O[-QK,/02-1Qb2X.2-/71OP/MX/41-51dW0cK,8.C31iR5``/83I33aT5LR/8-/;945UZ5Tg/b-4<9c,0S,7?QY5^e/[/8^,4R--V,6J?E5831/K,+3a^5P^/B/?9765iT1VN/V,1?7K,+523_V0hP/J7K,+321MX0\\P/>/G+1eV/dZ/220/1iS/^[/797.1SL1LO/E2X,,5K[/RX/@3+531=<1SP5hO/>/+51[S1XO/6-9/1aP1hO/:1A,3eY1fM/8,F?C,1ZM4Xb/d,5E/3PP4hd/J,,3i,.1PT4jd/X,1c,.1`U4Xd/M-.T--3NQ3P`/P-5E3],05NZ2R_/@-;147g,.1ZT2T_/T,-[-93bi2R`/L,189i,41XU4`e/=,X,/3jN5RQ0L--Z,;U/61XW4\\d/T,-],+1\\P4Rd/N,+911hK5PN0h17i-11dW4be/P-1I/1XU4Re/N.5e,11jf4PO0j,?U-:3d6NX/:.<7I-1M1PX/F/S,31h0XY/@-035_-ZW/428=I//07L0\\X/G,V,@,763N,55M4hW/@-25G-321ML.\\P/:-K,-5YK,jV/T,3A5Y,,>05a`,bW/J.B7A7=,9Ri,^j/=-/3U-:^,0N.=?11fN-^i/T0-O-75\\1LX/8-?7K,..2?PT,b^/.<94.6>-@Ab,-e,5G?503PK,V\\/8+857/1jCV[/H37/3`K-Vj/:-93G,1Xf-Ld.M,6\\,31NW.^e.2/533ZQ/fi/^-+M,9i,.1TY.Xe.<3],,9LZ.Vi.C,10\\,+L,221I71bZ.Lj.B/M,,1Z].NL/61M,35h^.df.A2f,8F-?91ff.NK/0,933jf.XV/N,M,?+G61^i.bL/:,C57^g.fK/H,=92373C21N[.Pi.<.<37Rd.Nh.],.B243\\,+A51b].^j.=,P,-1Te.hV/:-;/3Zd.XX/4-,5K,+1Nd.NY/B1?/3Td.bj.>-;75,9Ta0V]/@+5=>=a,+06363L\\1T]/@,:75/3Li0T\\/:+Y,7343VZ/ZW/A.@2051jZ/VV/h,5K,13b^/`]/<-?7?+3`N/`N/@-9;A+3PP/VO/<0159-3`Q/\\R/@-.1Q,+3bQ/dP/8-53701KS6hL,0+171_`4_M.6,7C1eW.iK0P,+/31Ue.gL0P-/K./3MV.WK0^-/i,5U,27Q].aK0-422\\--=3-33Wb.ij/\\,-S,3C29ja/ZL.2+,53;,=5-;P,3^a/VP.2.+=?,5b_/fT.Y,2M,<T-;FAGVV/dX.Y-./.82A09D^,9+7>144548-N,=1=5Pa/`L.<><,510;1Rc.dQ.439,5[V.SD[,.\\,:D9971aU.[[,4-933Y`.YS,.39A/47W[.e`,88V,.I7+3M,+5K_-YL,/11:@9/95U[-WJ;0F-1/073QP.c^,21+;3-3]K.Sf,6715561g[5\\L,:,.71][5`K,@3933g[5LN,54.2B11eZ5fI8+?5;[X5^H/@;93J04@,29.[,7eY5PK,G@D20E6/-95cj4L<f,K,HK,i,JE<5Kf4`9.0@3T,W,Q,<1U]2O7;2L,+1Ra/`j-21?-1R^/^d-4;3.3N`/PL.B,>Q,G73NL/XX.[,+^,6213Le.\\R.5+.481Ef\\/hU.I2;866H20/97<-.42+0=L,7E37PQ/TY.:241N,,:;O-+7jX/bX.70E/184.h,?1\\Q/\\Z.</735N`/\\Q..2F+883A5Na/\\O.B.3AG2-.7^`/RR.-6;44>4+:K,;bY/LW.A0-242>5H0<;97?Z^/dc-:6;V,@,+3L,M,37E11;=41^_/Vf-B-CI1N^/ie-D,K,=1V^/Qf-4,=31hd.Kf-2/7+5df.]i-3,8,/9M,71LY/ch-0+?31ZP/Wd-4.171VS/ac-8.175aN2P9X,2D5A7K-05`e4a.50D55.+71La3V>9.>05^U4VN,36D3,7;-3Nc3d<4,,37+3`c5hE3@>-:;1`i4g2/4213ha5LGF-25G,1X`5`G0-;-1^^5PQ,2-111QX3c9.5371[L4[E07971U_3K>00371KZ5dF03//1K^5LR,400=3a]5fP,@/-93-7K[5fU,3++64,4;7/5eY5TU,@53721;+1SW5Z@@,;39[L5^;;>.6949T,P,U,6Q,;YN5b?C0=@P,1:5,78/-13ON5R>+441,A1Wi4R=4/1/1UK5j<;2>-7[f4Z;5:02:A@-==3Qg4V<4.,77-1ce4X<45553Wd4f:69/5;43We4P;81/35.1ab4P94+/33_g4_82+.35+1Mj5\\S-6/-51ef5b\\-2,77;VK6Zb-62417:4021/7<-5YW5ZP.-0B-9=7,7U[5bh-2.92X,6=A,91Q]3\\J4//31QT3^A2=3/1MU4\\S,0+-31]O4XO,-<8;1]g3X@0,.35Kb3NL,@63=?/101ia3RM,-3/0;Y\\3^F7-4<72,0N,/1A971[[3^F2+151Q\\3bA..;G1a[3PB40=93iO3VB32N,-;G7SP3bAU,7;:P,JF?2G1We2PH0+/31gQ2\\T,2.371WM2N_,8=,;3aQ4da-,08/751gQ4Za-41//3gj3R[-095?5B3_S4^[-52..D35KS4ZZ-?:+68.>C=Q^3ZR-M,0H.84V,-8513Y,5;,1M^4fa,0<+?9O]4Z^,07/C77.7111@1UY4jY,1<8;1QU2c:2--53eZ2K@2,/55.1cZ2MB,42/5Q[2UC3/18>+2?1M[2YB4;5.3U`2i?2,+5555ca2g=+M,U,_-,b,><7Qd2]>H66-27M,A921Wb2[=.4211[[2[5F6A=5Q_2g72,2;91;41Og2]>+=3:1Wf2e>695?3e^2MF9.2:435Q_2aC0:.;/;5/1U`2_C855-1]a2aD14DE1]b2iC+04?7Yb2]C?>+8N,I><1U,5ac2SF40437E761M_2KI0@0C1e^2eP,0.351M^2cQ,+04/3MS4^6:7+3=21WQ4f563331MO4X44/333OQ4h.C0d,43;3U`4f52?13181U\\4R1+0231[V4N.81/35gW4T0<+67;1905QY4L?7/.8:16C1aW4j=83153MX4`=;.3:H-1QY4X<07333S\\4h<?0-4H93M^4hA92H/.97cY3T,M,.IBH04C0.1iY3P.g-8V,01e`3b;@/933aO3V./<40J73KQ3^-8/0=A/1SP3L,4-51A_P3+I4/2@0B==:40.520>5355iK3O/6,.=C=-B3[i2J2,+;5+1_i2\\,4-/3;Oj2>3404=62.</4?+53UK3T.P,.43;;;[X3X6,N,<.<=79233+9=5MX3f78D8+1C.=1gT3d600=W,1_T3`62..?1OL3P24,-31]K3V2@+E5CWa2N4+:2/0B988.4:4+.57=/Q,9;7U`2\\500</1M,?5/>3M_2f58717303[a2R36007;-1Og2f/6C/13Mg2\\.?,b,2017id2X.9+34d,2.5/7?Ya2T--873/68+06,?<<.51;1c^2D+08,5_h2M30-17.?5<1Uf2g14-,;1M\\2^7,4,W,3cP3^;0,;;5,7_Q3j:6++?M,O,1.2F3aN3h:2.299+1UL3V92/1/1_j2P;?.001ei2R:,31,7_h2T:@<F/825AU,11ea2^?0/535g`2d@2+-5M,=-61c^2P@4-=35Od2T;K,,/2Z,0/93]c2`;2681?95gb2\\;B<@-;9.-1_a2`;<.751iY2Z<,?301cQ2h821=.1gV2O36.0;1UV2]1053,3_S2b2:2+M,993Yf1V-:0+==,1cd1e00,137_c1W28-51:5;;581[^1c0.7503YV1Q/+>8.0?3gW1K-4/,A761KX1i-+2H;1MY1[,L,1+;1UY1c,H7-11]Y1M,4-/33M[1W-1,.42/5Q\\1Y-,B296.373]\\1690N,1193i[1@3286271[Z1@<+137Yc1j0488382-U,O,21[]1R82+315iM1i-IJ2DX,c,;11cW1h5:5;.3gS1V1-4<O,=81YS1Z08.+=1aR1`/:1,97UQ1\\.@58G19;+AT,5iO1L,4+3?299:3iK1c/T,=057/1UU2U901713KK-Yg-5.P,1.39gX,_`.D227@/Q,5;0141aY,O`.</=-1_R-WM/,8:71c`,Uh/H3Q,01Oe,eh/S,+^..1OO.OK0J1[,-1eQ.gj/^--a,31ML-SK0N-,U/39_^.MN0[,2X,,52N,2X./:33YX.SM0i0@^.4^.71[P.OM0B/O,,5S`.MM0?6j,.X,;a,11Uj.QN0N.1W.,3]_.YN0B+91]-+5[ASh/c,Dj,;N,GE.1YQ,e_/D1C-5UU.[Y//066\\,AM,15U`/c\\/N,5?1O,.8,1Kb/i]/4,Y,33Sf/][/Z,-Y,?],43Kj/Y\\/b,3M,;C61[T0i_/B+K,-3UX0i`/I,60V,/3WO0ea/84H3M,31ML1]c/84j,11]K1Me/j,+]-31K^0We/@-M,/3[c/Uj/a-4f,+P,53MK0aL0N-+;3Y-,1]_1Yg/:+W,/1ea1[e/2-E+1iK2Sd/72V,31Md2a^/61?.3gZ3ea/J,;II:1UU4Ud/Z,+K-33W[3e^/^,AU,4901i^3KZ/:.T,13W]5QV/d-;O,7O-67SR5Q`.6.==-7_,9/@5UX5aX.+4d,Q,M,-,41ec4UP.:/?55eb4_O.J<89K,5EC1Q_4]L.0+931K[4eh-<.O,?3WV4Uf-:.M,GQ,7?QT4_e-f,@Z,N,AGS,C/532;-K,9-21QX4Ma.2-;/7g^3QY.=.JB:9:0AE1W]3QY.24@-1YP4[b-0/=+7YO4Kd-A.T,@>:,6211]c2M\\,46,13cb2][,6-115,1ge2[\\,4,+59[K3U`,B8.<4.;Q,7,593gM3Yc,.083M,=1SP3[g,:3=+1iP3eg,0-7E1UL3]L-;28.3QO3YK-2--=5+1cO3gK-2-9/7a_3_V-2--;;9,:1+1ia3Q_-,13/3gX3]O-2041A;3OM3aL-.137/21KN3YM-2,771]N3[N-0+-11]M3SO-.73,1cM3aO-0-5?1]S3gN-5,8,1eW2M\\,-24-1[L3_P-:/933OK3_P-+06-,35_g2YM-4175O,-,41Yg2cO-0/911Mh2[V-.2051c^2Kj,@/>;3]_2if,:-.5?01_Z2i],2,-73cg1QU,5+,28-1Qb1YU,62/71Mb1gT,2,531O[1e?,B6A1gW1KC2,,71iZ1a->,531]S1]50+/73aR1i7/240051OS1Q>06,51eO1e:22-C3cf0a8,06=593Kd0O@2+,7551Wd0cA0+-3?Yd0MB6A;A.?3_,97+>6<3D201YO1g@/6631WO1g>..571MP1eB.7523OP1[B,80-.93eO1QD/242+A1_O1QE+4.;1ON1[K,0//73ig0gJ.0,5991Wf0WP,67;+1Kf0eR,+4071Ke0gR,-02;3Yf0OR,92,04,1cb0aV,,0+71Ua0WW,20/G1Ob0cW,41/57]`0QW,<,7;6M,1-=B3h<aX/2+[,=C+9Pb4KQ,</6W,;;,=U,<CH3Xe4YU,K,.40D/7jc4gT,9+=6D4<A115^f4iU,74J+4=?13bi4gV,D177;+1`d4]T,837+1YR6eR.8/3/1eM6cR.4-E71Yf5cS.>-C13_d5KU.S,4J0F73Zd5ic.M,4`,7315VL5_Y.3//6<,.71^O5aX.217-3bj4SY.@6-7=51ji4UY.40151X`5QT.0+9/1`V5OW.:1E.1NV5SW.03;.7hZ5aU.R-JEC?/19I+ARX5eV.E-@:;+H8`,86/O-E>/-5A/3hc5]S.4+515,1Nf5SS.M,,h,-9Vh5MS.P,+i,721=13.083PL6cR.52L,4=E1TM6YR.J,M,;5bN6UR.6-//63M,.3Y^/RU.:.89Q,41]U/NM.279+1aV-fh-:-7/5ab,gR-2-+7K,=2B1Wa,iQ-23591M^,iT-41531]],OU-6,531i],eS-0.-31_`,_V-;0H+1c^,]T-2+?31K],[V->9=.5Q_,YW-6-1149?,9e_,aY-5@D-358081?71W\\,_X-4,,73g],iZ-04<-+51]\\,S\\-:/711i^,S[->+;31RK,OA2/7/1bK,YR,.21=3VM,cL-K,2@0635`K,cc,.8:4:A],95XFed,4,17?7+:7VGUc,>.=39K,5-0J1LDg9D3?/5dIUc,,@8.433=5T],gL,4+,5?1/01b\\,_L,8-513VM,Mc,21/1501dJiA2+/31jJcB,2231bN,_b,24413dX,[K,90,2:+3^[,aH2+.35/3`N,Kd,4;/1921P[,SL,82031fY,KI<,,C1ic-PC-:<71]b-^C/.833We-hD2/-;301ia-dB:51C1YZ-h:2-?=5KZ-V7/600<=3I3U^.jS,@/AG387_Z.`U,F/4915A+783aK.bE2+,33/1gN.dL,269E1V6jJ0+/13cZ-d42L,0/-G1MZ.V4+0477[<[25+-28D:-+73U832..5971g9O.0-/11_9e36+131PL.d_,.3331jK.\\b,,9351Ze-bZ,6,373i@YN-:--3=.1d3WW.B2AA3P5gY.:-,77-7\\6a[.L,.796/91A47R7gZ.-<8.+760151h6_Z.01A93L-Kd.21/31,9^-Md.;0:N,-=B3=/651\\,_d.42-33V3_U.3+>66;1N0Ya.0+;11f0[`.0/3+3N1Ma.?.P,/131V9Sg.3.B/5R8Yg.,26-36HA1d7[g.2,,3AV7c_.B<3.L,<2/;38/-9?,.3M,7;T7K^.-6I0@6,5<+F;E93X9W^.3.00>/3Z9S].2+,;3+9KS,ac.;084<+.75.,53YU,[i.9+60431UQ,g^.2,?/5ML,][.2-+;Q,[,3+3QIMY.D/-5E07YFcW.+0@,83-5;51ODiX.F.557cAeX.C0-2>.F5-51O?cX.:-,51Y@[X.01??1OA[].6+?/3_;]X.1=,4;+1V-ef-,04;3N-WP.60>/;31c4OU.4,551e?a`-+2</1i;OY-.0.31];M]-.,133]3aZ-D3,1C,3g-eX-8+37=+1Ri,eY-4+-11Na,UX->3;+1Td,MX-6/5-3Tc,gW-1,D+033T^,aV-I+:2D71OHaR-2,051_Hid-B3331cIib-/.411KHUd-6;-;1QN,]`-50D13ST,cW-3>D39=5cT,_V-306.67/11WT,QX-2+3;5OS,gY-6-8?=+021OY,WS-4--51g2[R.30B/5jP.OV/8+2=U,+803LU-MN/4+,5=,3LV.MY/F1C7541LY.]\\/L,8T,51VR.aX/H/7/3\\g-]d.02D3O,51Pg2aM.-04-1d_2ei-0.+57N`2UK.78B=35104.3Th2QN.<3+37+3Ve2QO.49-1921L[2eN-817-1bZ2QO-?.:.3`W2cM--.2+251XL/]K-4+911jW/c]-@,931ZY/K^-0,371hV/[]-:-733Lb/[Q-4,5/-K,1TM1U_,:U,-C1dT0Uf,8,C11X]0Qg,2,511\\b0Kf,833-7Tf/[[,007,+B8+8I1Tf/gV,:5=,;Xe/e^,6353+E:=F/E+IB1N_/YX,8+,31f_/O[,20-37L]/WU,28L,+59=,751X_/YW,CK,+6;Td/K^,M,B,H451+/?R,?/33``/eX,B;136C3^a/W[,6.15>E1bf/SW,4/-39Zf/Y\\,+:<629<37-1M,9NP0OV,D2859+2715=.7jg/Y`,O,,^,6:770991bK0U],86AC1`Z0gM,043;1Vb0WP,2+=/1fX0_S,,7913dd._F,025595^d.KH:,/38;=09jd.S?d,.E9-?63[,3261XS/UC,22=3ja.QE2+,9941`j.SA.:J11Xf.MM,4///3\\e.[I0,0E703^e.YK,8+/==:3Pf.KK,4/+=7.1Ve.UE035/1L]/gW,=2D/1ZT/OC:1491`[/aV,7.6,1dL5O`.81E33j\\4S].B.13C,1j[4K`.2-;11Nb4_Z.6-511V`4g[.0+A31X_4K\\.0/7-3dO4gc.?,J2033ZR4_b.2-W,K,9.1LS4Oc.:+C-1TR4gc.4:031fR4_d.6-115bT3eX.;+08X,S,A0=jV3a\\.;66L,:.+A1/630;911^U3MZ.@:093`Q3QY.36B3+93ZT3M\\.6-19=87RS3S[.+6:+>;???:1\\T3[[.:3C/1fP3iW.-55+3ZO3iV.22@/=75`N3UU.V,C31I6761fj2iQ.875/1bK3eS..=711TM3SU.4-/71La3OV/:-E+3jd.c<./53-23RK0h04,/;?-7`R.f-0+E],=3122B1dh/[-0-111^d.S=2,731jc-f0003?1ZX-PE19/23ZN.=4>F//73^O.g.4,,95-3TP.2<601753fM.2D-A7303fO.3+26/;M,3TO.E0.,7913`_0\\,67;1141d]0d,6-?71PN0a9:3-33fa0H6-,57-=\\a0-I\\,><<-03C?>M,4-931N`0@>/131\\e1Ra,4,/11j_1SV,0.,31dh1[P,4-/11Nh1K],-0473TM2Oe,@;0;E:1TQ2Oc,6-3=5VK2Ke,088//C5-3NK2M\\,8;3K,,F1iX5Ve-/22/1Qd2KB853-1i`2L<0.=31OV2b;.75-1MW/KP/N,9Q,,3aL1Wc/0-139,1SS1Sj/8,E/7iM5eT/@9,=E912:21[]2Qc,2-111KO2YW,4-71K?PX0KY/g,5a,23Q,T,/N,?Q,9M-6N,=9/X,->?E;K-6X-?O-CS,.23K,1_./;07<O,6+6?4f,HQ,3>8;28,,4[,??,85;1a,4+:E4<97;U-4Z,761-1W,5a,+W-4U,:+0b,J],Ac,,,6d,2M,,>HK,GS,35.H>I7M,>0;C5[-4I:f-Fc,9O-+.<R-@Q,/4BIIc,;Q.85022P.B]-78:;,M,70/73=,I:7<`,-X-<c.,W,820R-1P-4S,1U,42:f-/Q-4=4Y-0>270049//0-7E/.::6Q,9/2C-,630+7G53,68E/],<8./4V,+1,[,.;3O,2T,F_-1;3_,B80P,1O,:>0V,15020M,6R,+;6<8J->7/2:.?,,D8<Z,;/9<<`,S,i,O,N,:^,.59D0f,K,>.1:T,5W,F40H-T,=<.M,0-8?0.8C1G880K,<5:/7E4+2=5K,450:2I.42B,G:I+22;+564,/F4+L,K,3JC>H+/>R-I+06-:9,6X-U,7<\\,=D+[,L,I0.0].\\,42/6:,^/EJ5HAT,,`,;53D.T,AS,7d,317>0h,Q,77R,+44.5@/87809:L--.2N-4f,3D;3AW,90553i-:?4.45.15H?[/76=T,Cc-O,;?O,9R-M-//L,-,?<+32F-H9518/;/2-Z.B-?Q,-?7b,??3b,,;5Z,/6EJ,\\,C@6Q,8+6<.N05S,672..T,9X,0b,5R0-L,36713j-8f,=R,M,a/.N0G4/6GC961-9IA3=K,?K-?g,3]..-0R-FN,JA<1N,W-N,M6jU/MQ0O10L/<O2;E2K-+4.O,442O./I4h,>j7Z,e29\\4R-T-5I>^.0K..\\,49.:0N-.h.7:,W-0=4^/6d-1_-:S-,.4N3+Y,2S./_.<F6L.,Y-6\\,>L/..DF4N/.P-9C4\\,0O00=:g,-=2<<L0B6-5521Z,-^,9?:T.+@9.@N-,R-=88T,/45+8d,-0C221:L-1/?g,;[.3b,;D=//]-1U-DQ-0e,/K-O,V-HP-,D/+7<7g,;E+V,/3=^,DR,,?;j,8T,//9W,C_.3Y.2M.7T0-4/K-+X.Q,R-78=33]0,M/L,Y-0A/b,-j.S,S7O,`./G9e-=^/>N,<Z-6b.0U,9f0:h-1c-Ci.5j/2f.BL.;]03M.;V4:@1[,3H1;-a.5X02<-],7b.+[,7c0=M-2E1Q.0P.;Y.9_-2i,:?-F19/Q1Dj0O,[,3F1_-,B57-[/0d-9=-e/.i-@G/N.EY0+[.<\\,9c-5S-6J3i-1ON/^g0[Z/K,-/4Y,<5<08S,8=>?+72Z,/64M,.d,Bi,2Y,3:2M-.J6@+],D0D?6A9;K,C;9-M-H9JL,,-@i,Z,],=5AI;;Q,_,38/99J52S,S16B4G014a,.P,>Y,2T,<T,,A<9-.:],F6Ff.V,R-Q,>/<2C-M,:AHZ,+h,AR-,-4Y,:h-\\,L,+\\.Q,V.+K.4i,Fg.4:B^,R,X,6B3/4d,776>+5442T,0L.7`-C3<=,01Y-:>2S,3S-B.@T,4f,+G8R,.84;8V,9?4F6+0:+=4P,>-28,-6FL,:0102R-68W,@.D9Gg,,[,d-BBW.?M,,].Da-\\,].FI:4:?7U--K.:7:8N,=F+N,28W,P,88A+_,H9BD:C7C,[,L,BC-9C=EF7?:=M,I>E-7B_,5721//:13/P,K,g.S,M-Y,9K,,W,@O,T,K,f,E/;W,I0139C0419A>/5/:=71<177P,+W,[,L,=0G[,=W.>0.G3Y,6,1g,;M-@0<=1=07460Q,-867,0.?6U-0=8M,5/4@@/Fh,,g,2380@A,6F:1B8C.K,7Q,-?45:2@V,:S,5CG5864?=/D39a,=A==218/30;U,;>5=1.5G0B5,;E+23AG?.12B4K,//>5/?>62E,34N,2Y,+,69+76T,@?3S,+8<F6[,576A.+<L,2Q,0.4S,:,>R-3[,<60K,.<4A+/42.A2A/789/.296FDc,;?2DBQ,C;,9>_,-O,<X-L,V-8@::/?4:8W.W,Y,3B-+/e,,=BD474_,?O,>5:081@J2O,.,08-?8\\-X,L.6P.L-R.463^,1\\20F8FT,d,4d-j,`-=[-B8@\\-h,f,8Z,@JHN,:<-A6Z,@U-GEO,O-O,O.IO-g,U,EY/[,O-5i,6A8<,;4+2j,L,V,5\\,4c,2;:Q,7=26@D<I,.6CR,S,0/.8.],<Q,+.0=,K,;78G0/26.G0\\/R,<-,8B7046/+8V-^,T,=.A?E<2//U.a,?>-7Y,5j-,O,K,>1-266P-D:111D>V,/-<1.62T,286B30:<1/9HN,D2,3484/8.T,h,96D<=2?HG/:=5+5DX,4,7H8+;2.014Dd-0N-L,3?07-@>B=22R,-9BR,JF-9R,A3=A7D60>IV,0654d,\\-,;?O,6++E8065+59->1736/9721C72-316/@@4/342.5V,:5?FT,A8,7I<HO-J084+R,I_,P,/88.<9IF2.89R,3Q,45<K,+IP-Da,.67@@5+2D449+:U,+,<;=12,6D>>/.360<1M,:<<<512K,,1..0`,:23-6B:6@,9,:D+F6@H,5.<T,>+4V,45.248538F@.@661062.>=L-Y,\\-/P,2S,064E],f..h,BR,R,0+77.FQ,@3:M,3762-E<0FS,?A83,:637M-L-O-@5\\-D,7@;1542X,;A+21f,471+3<8X,29/8E2>\\,-V,:L,980.490G51.427093/8B6W,F248..9X,A10.>B7:6L,53-0;:+D=@<f,9R,.,;,<b,>97:+-7<.5>DDN,@D2;3F,639:<20/.8>,14B4564>@3167,.<3H?HL,T.6Z.1L,GL,0<-=BIO,^-Y,`,7L,K,L,2+Y,2Y,L,e,=W,-G9I-/6C.;5.=0,W,I/C795O-M,=a-=Y-2/16-A-96+DP,\\,,@::;,8:+05-@j,8;-?>J9+-26P,,j,P,X,?4+7I:G9],4O,-E7./M,2K,1E6?+K,D8322A6;+45=29::69H>P,+`-2/-;48/H0-.6788@M,j,O,T,E8-85,.470=-25C>I+g,EO,CG.S,2U,@O-R-+C2;S,G;CE/1],6.IS,EAK,26232;O,a,,M-Q,5?M,;A03><<N,6?N,.+3@L,`,K,Z,C157-CF_,-G[-E35=.+9B.0;1971CX,_,,E<=T,c.3EBY,6g,EI-P,3g/3J6L,,9:.873;D;7?@,771_,L,:88N,B+?6K,7U,-a-b,AF8d,=GG.[,P,-T,9IY,2A6/=K..=00H?Gg,@S,J,41154/B7=5N,1;A8K,h.;<K,6/J`,f,L,>V,\\-V,6Y,,M-U,9^,=:E5=0E9>f,E[,K,E;2352/-;?EO,152+5g.X,3B=;A:.03/3>861299/8862T,==9I3,0>_,GS-DC-E4K.-K.`,]-V-Q,6S-.9DEh-+f,JZ-DH4+-4L,R,\\,P,4@+5@`,N,Z,:26A4412@V,1,.D3+2R,7X->^--L,JL,2^-V-V.,Z,X,>:<.@f,,6;.<V,0.-=/61Z,4/8Z,>48J-d,HR-\\,/2::+18-.4:/?8::-@207d,.b,6Jf,^,N,N-P,^,R-b,,=C/E?3A7-=C,=3+-7H2<A5@2B./4DH<8J/<L,h,Z,T,BP,B<Z,<\\,5J2h,IV,,N,O,,7/M,=90K,-J<42L,5L,20;DY,@E@8L,?BA0+P,`,R-R,@T.D\\-4X-7/F922+30.@<B5J48N,8T,,Z-E6.0<5j,I4,45,?--34/G154+DD6HCH4.0Y,8L,8DB+X,DB-@N,-Z,<T,^,1BY,N,g,4/DF:E2T.j,FN-@0DA+6>.C+74L,8DT,5-3N,D,K,0O,R,`,1B:T->8j,>0b,;8=I3->3--=I7/94/d,B<@J9AK,;.A5S,/X-/DL,L,9E339H6D/,9:=G055G0I99:44710;1=R,;O,@f,88;F1;/+Ab,9<CE-0731=2;>?27=,5>>87+3;+V,?=9C,@9-7G+:55E<H41-_,A3H+2IW-4850A8<<,F=33=231@5?;4E60J3-;N,61:<9],O,2=e,1-=515,8R,B4G/1?3--:8H1,;U,49-9G3A0J7-5Y,K,-5P,=;M,.??=0C/55+4;5/960E>/G;/586D7><B+2-356/4E?U-;77O,>Y,/I6A+A/5C-1IM,g,,5EK,9g,AK,0O,?G<M//=;71K,8Y,AO,M,M/.O,=M,2Q,5Q-6?;E;a-.W.8e-h,Y,6EN2c.`,],F[,3/-GR,M->=.EDCR-U0Z-a.T-Y,+79-/9Hi,3GEK,],K,?S,2M,0J0+-9<BV,M,9;4a,A;1;7,6;GM,.S,W-G-;45;99.,O,],C[,W-6+,5.2.?2,;K,0Q,49=;8E1C\\,i,:M,;?E:@C2061+40=H?H/:4.:X,BIX,`,<8W,8<818Eh,76.+6DQ,6/7>>/25172A`,E2AL,A+4C<68N,?8C7A:=57d._./3;04E>/8:T,370^-CT,Ad,1b,O,T.K.H9C:T,5-54.23229.V.N,Z-?j,O,f,7T-IN-],L.AHM,L-IL,U,6EE9:9;?-CFK,2S,T-[-^,Q,90-3F3@I9,X,I:.5;>263.?;=/.4=67<,6EL,94A19P,1L-O-d,S.-M,P,5296/82\\,E5:0J?R-_,T,;F=23>9.5R,C<I`,700=94=f,Q,d,-L,=:3;a,b,0>J:BW,V.[-+Y,>U,T,C2A24>.:;P,;09H?,1Y,-;68;9K,b,e,Z,EBO-P,[,-=FK,Dg,R,G>-0=T,1F=N-7+M,X-Y-/K,P,C0?/=C@:M,],/b,12@H717\\,Y,4c,JQ,=Q-Ha-Cc,9c..U,],.`,3-?14/9:9=1<+:W,<?.E[,8W-,3:HL,7/2/M,G4<3@8..368E-=9.E59:315:55/,;<=:.,50-,1A5D.1A@<D3.97491</,93301<D:+<7BG79+;6BD+.526F-@1M,3P,,354-+704F,T,=-7=;Y,3T,+>:693?2+/7A57/M,@HE;;.3.6\\,D:H:C?519@49M,>04AN,9.5?7.4i,<<7H1.791F+:6,:>4\\,I?EE1H,@91;],_,81<J-_,283@6B>6>/8A?5BU,13Z,84>6+07CE=/R,7>C>3+5T,3-58?M,0D=A-L,,>95I@>F5HI:O,28Ef,^,5-54;918,27.>\\,=.4G.92..E6L,6f,Ah,O,^-C?5+=50/:/79-F5h,<j,73123:4\\-3X-.,3X,79?N,<T,197b,/5181-5?/P-8R,-;=P,43,268,?2B6K,/5.80+::4`,+216>23.48--082D+@>j,+e,M,D2D3GK,1Ic,=c-4j,=Y,A<+@8T,-h,@f,X,J-C4+2N,47...N,.F<08],61022`,F-4Z,2\\,HT,6-488\\.N,42=2622366Z,62629d-H<+/59+@1L,J>.:7.:F/+48./=C/Y-Y,I3?,027213G.:79?e-O,90-;A=I9C,87/CG3>/,5O,A5C@:L-:>9/5A,@3B2-L,4,X,K,:0H;j,D\\,+G3.;31>-3GN,W,IE6+N,D50,6`-6Z,K,D1-1>-M,CK,2.6C7=6?5J1?/L.-;7H//1066+>;-7:,.5A-<3I/09M,CG-01;360,=G34131I-?220I+U,;A;],.O,7558GJ7O,5/7:5R,2h,FJ=0.;.00N,5Z-2V-3>3/9L,9],3Z-5V,9W.K,],,65a-?a,,<+3,:>A2[..I;G005X,-Z,M,9-A438?0c-.49J-L,0F39=0/^./P,K,T0],E/5Ge./],9C99CO-Q,30>0O-5c,=5,289./9G-X,1E5].1g-M,0.i,8N,670_,;i,<i,3e,046W,042U0/O.<e..W-6e-5_.HY/4_-DS0DT,;A1@197E+35W,+/9M,6>:M-7?9G+4-//c-5I9i,/50^-FP-2h-V,9041S,,7/8/-5_,735Y,+18a,K,Y-;:4?.O,AQ,5H555],<Q,N,e,@O,/69O,A8-G33,-@=0@:3._,+?57=]-+S.Fe0HU-.63_,,_,6U,@22T,+V,B?0S02g/?G<Q,,7:95S,@+4J+[-V,HA,9Q,0^,g,91.3c-5-3U,=X,.26L-+04P,,D5C=W/?I.?FY,654M-/U-Be2/>511M-FG1B;T,,HGc,+431-K,.C8M,/<<[,9DZ,98G-.2C,+4L-/U,F:?S,+5?DK,7=Y,-_-O,8+,;4388L,-K,?4-+5S,126?585R,.@760Z-=F=,7?9A-2/3/H+83-?I=K,.55H/W,AS,/5XL0[T.^-?73Y,-C<7R^/]R/`,-<9C/g,2-63bf/ii.A:D0P,?7jN0ih.2>d,FT,.8=M,I9Lj/eg.;8BL,4.F9+=9;7N\\1Ue/T,-`,M,],.[,>/07hi0]f/c.+I2X,8T/-<59\\P1ij/+64.N-523E5W,,7`^0]e/T-/69A1U,.I4=Lf0Ma//606h,,N/ES,EQ-7i,6E>5^f1Uh/A036f2,e/E3^W2Qb/P--],=S-77\\]1e\\/T.Q,?7S-1e,8,:g-jR1g^/a,8K.5M,032R,4A2J0T,>_,/M,<,2Q,//:@2906656h,8P,-274.=@H2J/f-],R-5j,G59A1g,@],/17=.27<1Y,-N,3J.T,9O,1G4H?K--1/>-a,dT0[M/E9E:M/N,CF66M-/=40,E0\\,@`-;09`,9^-`,\\,6BO,d-0;?W,92G?i,;?;/?25442=Vb/_S/S,22X,P,6d,,>-89+AIC?Lj/U^/[-+O-4S-R,d12F3:AP,30?I1Y-VN1ic/.298.<<0I./<>1809:D-/4X/,:7?/N,1M.A`16<1U,=W-.>,83/1F1?5N,-A5e.J7-F5Q,-b,1G/f,5a,5W-445?/O-fY1_i/M,0;2.25053W,1W,402S-0E4:212[,>44^,.R,3H=L./23\\.0J;g-+1/N,-U,3^,-?3<1Z,6.-97`,197Q/bb0SM0Y-L,e-03..6A0U,,F3,33-a,,/6>0[,.92>>g,-A4A5S,@f.>T,<>/,5538,8>=4\\,/5688X-EM,Dh,56,A2P-+f-=i,/d-/@5I-j,7a0Ej-/\\/4R,3/3[-9f-.R,5>=S/.E3T-.j,7a,/P,7-37-K/4N.=95M/3f,3+1U-+W/\\g0ed/O-4>>M,7W./],6b,,S/422j.-S/F/,F6[,01-,37-I4U,+=3_-821S/?].-K0D56b,8i,2f,+7226T.2j,14;F17464d,0R,1..>/B0R0+2/996/>4@/+2B.j,/D111:4B+H38=3/>3,5A;27d,K,V/0Z,;C1Z-5K,/@5e,1CXK1Mh/_-4F4E4N/:T,=Y,/R-5:5;1<7i,-=hg1Qg/a,,Z-8Y,0,8Z.6X-72=i,7K-NR2ce/1.b,6M,6F,?6N-68:\\,39C0-d,>52B8P,54692B4J,FCB8V-,8/-5>,I;c,1i/a,[/-3->1M,1i.\\c1Oc/O,.>6_,1?8936371],,?.3:DJ80N-4^-+B3V2T,h,-b,9M.?W-/S,7V0427C5N,-26@-520.P,2B5>4b.?A7W--e,7j.,U/;T.//3C1g-+N-1a,9_,.C8S-,_,:60K,,K,:i..71,1f,;G5b,?i-EC.44K,B<2O,Te0U_/g,6S--[,2X-R,3.V,FP/+G0;8R,FL--.I@C,_,g,,F955K,fM1UV/S->O,FI0^-@b,/f-E@.>5O-=,;K,0<797E+=0g/LP2Q\\/i,/39C3].<R,B9,i-AFAU,,[-DO,`,C0K,=B;N,K-?/03O.4O-DM,^,K,D2Je,FM,2+5c-B34I+7>24F764N,5B2,4^,1C6.:i,=7..6;..4N-8V/1/7R-/6/.7:-\\,FL/>N28L,?2E^0;P,C0;Q0;i0+R/C`2.\\,AO,7K0AR00</I7Z-1/;Y,;:711_.M,g.?E.5D],ZZ2S_/M,/16Q,;M-,Q/X,N2^,L,BV,0FX,R-.P-@H/V,M,`.=9=S,A-;E1:7K-U,B3JGW17g.>3Lh0[b/B7E/981bi/gR.</C13^h/U[.0,1;5/Efh/][.:D0/1=>@:.9?H8K,E-9.@;E?61Xj/K^.2,131hj/Y[.0/I71NK0]b.0,;13\\L1g\\/>/-3I.1`M1M`/D,A31\\O1c^/R--[.51V_0eU/04831j_0YU/<37-3b`/aS/L,;G/561Lh/Yd.2+E13hh/WS/8/-1?.3Vd/ei.V,7;1I63^L/Oh.E.:2>11Vh.OQ/6+I33XS/[c.4/9;A23`W/Oh.F-F=],43`L/ce.P,=U,+3.1dR/MV/>1I+7fi/]V//.60J+12^,71Lg/YV/+2^,23RQ0]O/7,2.655Xi/aT/61[,EG,R,D3jd/UU/>-,9W,,1LM/cf.72D51dX0SW/E0^,/7XR0]N/K,0d,1,3>7W,29PX0[R/>1/521=9=2+>5VT0ON/D7.;E456=XW1Kc/9.^-6=5Z,+8-71P,/W.91XU1Qd/D+a-33L[1Qd/K-4^-0:;1jX1Ug/<+K,/5VV1Wf/V,-05a,-S,47X^0Kd/F-D9S,1;0225PK1Kb/Z,261U,7E01^i0K`/L,1A-5`N2[f/Z,-F7W,1Y,81N]2[b/6+C73NN2[d/\\--g,3C05R[1Ma/Z,3M,=K,.76[0hY.MR.24F,-47++4d,L-0BS,K,-6U,-R,@;-88Y,/-2332Da,G/6I1A2/4P,B?-20;.D:Q-908Z,B;,:872EAE3<B+:9/5938Db,L,.+M,D>6-AO,4?63>H-5B6HHH,25E3Y,K,P,+66N,-;1-9f,:N.5P,2>-0?K-Q,^,-?7.07.?K,E00/358-,375;,47K,_,;32/;5-5AAU,91LZ.YP.0-5-3PW.[N.30>.+31\\[.ah-0,+=1XW.gi-0,7;3XS1_T/B,,9=+1jR1KU/:/1/1^S1KX/B5E.;ji0OV/3.248+,9480/371TU1eU/65A03`V1QT/H1I3303L\\1eS/L,5I+505db1eQ/,083-73+1Pc1KQ/=+241jd.M[.6-111Zf.O^.34B51TU/Ma.6.-73WW,cc.9.,4>31gU,Md.2.031dK/cc.@+033K\\/b94314+71a\\,KM/<-G+3if,]V/8+139.1i4Qe.4++11Q;ai.</;/1i;Uj.6-M,11KDeN/.-A/3eCMO/0+555+3]R,YW/?2>,693gY,_X/P,<J,@53]T,QW/B-;15+1Q^,UY/O,2`,+1SZ,OX/@<B15M[,OX/8,45?+3,3cF[S/;+d,:151iDcR/4.?;?KN,QV/O,628F+D6</5/-;C+419[Q,OW/A,^,FX,+S,7C;/9C[JOT/M,?=4P,>X.8U-G5;2--3U,;>:3>7YIgT/7464`,1G/991YAcL/H+=11Q5_c.02,;1Ni/gb/R,.a,91TZ/_e/`,/O--7bd-QO0b.;P,;g,1K.85.3TP,aN0B,P,=?-7RN,_j/L-0H3O,5Q--/05jP,if/2,6EC1/>5PP,Mc/0+DE-;A,5jN,ea/36I6j--/;3hN,Uf/:+M,7,2_Fff,OR0U3>X74,2e87U,<g.0K-6P.<h74<0A2W.3W0.c,>],1O,;Q.-92,:@:N.J20/.K2a,U/8a-Cc.-_0@V.B^-092<2Z/6_,2N,6f0+X,:18Y,..BE4R/L,50Z,`,A,K,9c-692d--I:e,4c,-52.8:4d.5R-8X,1:0Y,2C<S,-K-602I:1:-642h,3T-<N,1M,4W,19::45,IAE+Y,F+6`.8`,39981+6B05.449.[.42@2,X.6b,3f,AL,4`,;[,>\\-<X-7[,6L-29.Y1AQ/J,J8.+8\\.CN,M,L/>a.73DL,0U,+Q0T,L,:-2/217O,-9f,`,..E:FR,+T,9P,O,^-AX-/+0[-.78N->V./G466d,8O0,^,6>6;,A7K.5_1:b,8-0^,,34L,++4d,610b-HX2JL,/12@.`-C366,98f,@j,f,L,<N,6V,7;>Z,<4528D1V,<:3Y,Q,b,/E2B@D1?<h.4S,8V,<`,,34?-IFP,:^,1i,6/D86<,,8<8^,5O,:<8L-,],44D7>H2=,Dd,>:d,/Y,61@62T,1?6:,J37AD:Z,5+7E197R,8T,725=Gj,D^-,,/G5P,+.7J12;8/1167M,9\\,0,51/Z,;+;M,?P,8P-a,0A_-9:+/1P-863K,AM,3A+A:2=D/FE;BJ6152,V,L,474[,<7e,CM,/h->R,31C>1W/_,^.V,P,,+;9;C5U,/^-363/=_-Ac.8L,5=10-\\,.P,1d-<Q,U,O.4G?L-4V-1A?G1i,6K,/?7F,5C],-Z,/;GI34571f.-Z.AL,=C3a-.]->a,,R,7/;L,5[,+@3R./23a-CT.0=96,HK,51<.IDN,:/6X,0d,7.3AGI9Z,4,3A->3U,173+7>3P,+,3E745>0@7;7BCj,+K,1+9I1^/_,?5<7T0IP/7P/8P,3R-.E82+j-3T-?a-;Z.577f,6L,;O,3S.+a,7[.0.351L,7b,4f,/X,2X-;G3T-,L.C9121;1_,5U09,1U,1O05M,;K,O,Q,1T0,@9O,;S/I],/U,669;3O.0A=0A[,5U-,U0JT0Q,Y4Ce,61JM,91541/7S/Dc-+V-A<9i,+U-.U3R,7/0;C=.1Z-=W3+P57i1?W.4i,;W/@95^,9U/5gZ,L].bi.7:<+,5>,\\,:Z,F700.36V,76:>5P-L,R,,36B+84E8:,>:?<Q-9A.F41.24D7><B9N,,..9>00R,IJ,10D<?8f,/6810:090V,.1<683242],+P,8G.:61,O-4.791K-/`,6G628c,F7@G>,48/44c,2J8-6U,-ABj,D[,190,4X-8M.,+BN,,+2[,05>C/2@F/L,2d,7C@M,,?6F:H-40_,0^,4S-,T,6b,/E@<4N-;+8Z,0Q,,32N-2M-22,j0N,f0@d,@P..h15j.0M-P,c,6M02D>\\,6b-.V5Ej,0[2JE0+2F6d/.^/EV-GO,FL,.K,>Q.>[,DC+-7A-g207:L,<P10i-4]./W,<U,JM/,a/=e,@W-+G4Q0@Y107.L0,f,.K.4j.0=,.670_,0c37X/@a,FW,,-0D:5.e..Y2K-_.=S6=K-0S-/98J>[,,S/9Y/i,U0GO.6[-5U,;K39?3i-3i6953L8;<1-725V0.L0=X,5+5[,Q,g,?K,=g-=O,+S1],U4Q,i6AF7_-c,[.,S-I.1P..=5P,119a,A]-,?3>=Q-.Y.CM,K,,5T-36;E1S-<],G>1/1O-:O,Jg,53?<=31_.3A2J>,4K2+S,2g,7M,HO-Gc-=K6K,=5a,2S,=_.JY,0[-O,>5G+[,<K/-O,5A:e-2?;O,/7.4DC8U./U,Q,U,808W,2G1E?9+A2+6C6[.2K2Y,S0?CCFO,17_,9Y,,BD],+[,P,[-/M,6U,1Q-F,5c,O,5IA5W/IO,;g1I09;3],086C4Y,-5>=9,;Q,?J+:7],1[,:O,+,C<915M.E].7S.2e.T,B0T,1?8T,@A.Q,7c,/S-8K,<Y-3Y/<K-5S4B[-3-<CFF<1HX,4,0?608d,-d,FU,4Q-392.<>>`,BP,P,L,f,D6_,6U,9+AG;U-3Y.[,K,_,i,E/?K,;S,1S,2O--K,AW.GW,G/9I9]3Q,W-IY-,[/CY.,c/?M/6[,7W,2O.3S,0M,3Q,6M,+K.?K,C_-1]8L-U-C,9?;W/;S,2S,Fi,6?8@:\\-6043.W0CK/0U.7h-@9.c/=W,9].=a,0O-?],29:U,>e,._,1K,O,a,;a03[,696g,AY->],1g,8W2:Y,6M-378G/=2T,X,U-;a,+a,@+>=0c-0i/33,/B5.=3M.4S,3/C3-S.X,g.<I3a.@A61:_,@EJ[,81/:M,U,3U,>O-3U1>S,Bi.F=9EHR,.66.<=-,6\\.7e-@>@J2T,3X-0X,9E<c,6`.694Z,28K,>,.49B60S,L,T.+@7^,F6Fj-0]-2/4O,8B>=.1:20/6>8U,.K,@7>Y,<L,:U,0],=;<e-8+4f/1j.>h,C44G@N-,D27:V,4C0H0W,8\\.<84O/+04?2P,.I2+<:4a/L,c,>L0830Y.,[.7c/HI:K-+f,8I0e0.c,8K:N,Q,2+T6jZA++U6];6Y3>MA@j,=i,-2-j;G2-K./f,5W,5f,7b0-`-AP5U,W-2[-/e1B]0+W-:_-3g,6[0+K/7E3T,1Y/5i/M,X.K,[,;N1CK,5K<?R-3.3`-;A7e.123?-.3b0?L-9,3d/1P.=@3W/Cj0/j,;85==+A9/c,4e,5e-,e,0G6[.,K/BO.AP,30//5Y-6S,/c,:I-87=1F3A129L-;b03a-=c0>f,?C9]--U-=Y-/i-:@9O/CM.1i,0G?a,5Q.4Y./]/2[09K6.a.1a-=S12Q,Q,S-6:<E0N,68>g/71-671/2971_-6+@T-D30O/-U04Y.9].-e-,W,<]/173d.?I9:7j,,HIT-;/3E-W.2_.3L.=h//HI;1[,,1024W3,_.<U-1K-0e-5g.4I/5=g,197A+Q,0B@50K--S,6i,7a,>]0@c,1530?//a,4<?75e,4[,Dg.-10B:/,].9]-.O-;U2=S.?a,[,T,O,8a,X,U,.C:9a--E;D=;11A;7B9II`,--EI73>E,+Q,Y,/190355G+03],-49a,9:;?;W,0.7Q,1-7;0S,5[,M,K2a,5cP6_X/87-1_-G+L,cL0iN,aa.U,,T.T,Z,,Y,2<.388D1>6:/6L,`,60P-+-0L,63>42^-+1AJM,A,477+-7H=L,],2-,;<5+96-0S,9/L,367.C,44.-::<@,<514j-^,V,2H+23404/13N-C-CI2=3<.85/9I;X-D/E95?.G5J/S,I9-,87;=1`,4j,X,/II-D149M,;L,.2E].3;8+5O,3:1134:V,184N-,>=A3F?11M-2W,1R.5/3O,9i,1N,.99Y-.3-41O,-`-+79S,5M,+M,:H?I7:571O,+-2M,5A8Y,/,5U,761=14/D45.2.b,<J9K-W,O-E@.99U,9A0E;J4<15=EAA/:3[-9d,0.959[,3>3G9_-/h,1M,=S,817F//5L,.-3?5K,,@1Y,7?@.35169a-3N-1e,=?=C/+555Q,487O-?,B?CA3->:<E7;+8519M,,=3M,449H5a-5U,D-=U,;C743K,7M-6J:<@-2i-_,9.46-:E1??9+<31/_,-;.,0H6C,0DU,S,e,8?-54[,6X,8h--_,618E,5574S-,G3+5K-:02^,-=4Q-,4<40M,;U/2c.JY,@S-<;++1O,>Q,25F9.4DP-Jf-:T1AV,9@.,1\\-7>71/L-/[.X,<0[,2O,<14BBED3:.652S,.Y,BO-6M,31509\\,1P,C.5;/17c0R,?9C+R,O,+;U.M,[,EK-2G422O,2+;EE.=T,?G[,+;b,GO08],J+2T-0R,@U,8?<S,0U-59S,i,109E,a0U,E6?3B3i-EW,+V,05.8876V,4S.0/7I7S,1Q-0O-?c,3?::2,6S,093,;Q,+G=\\,Q,[,;]1>Y,<Q/BY,B],4S,Q,P,-D=29B3N,142073;?1033M,P,/5;8-=7c-ES-]-Y/.W-8:V,V,L,Y,>36,J863J,^,M-JH<.DH6Z,P,H,5<^,4@/?5V.-76],6Q/4;119c-G=EY,C,=@A7AM,3a-1],J.V,Q,8U--`-5.;37A/@U,T.AV-4L-139>E[,],\\,S,H9O,Ea-?/E<;Q,,965>H>,4;488G4c.2Y,8W,+1/P,-<;\\.=DAa,3W,6S,/47R,+O-?i,,_-<e,Bg-+3.:8T,6.:1668/6CIE-->@BE2,7G/;7P,O,EG,5@7L,/N,?\\-;4979D=5A_7?3.Z-B-2c,8\\,=U.Gj,GN,/E3_,.f-=E5W,0Q,=L,//1U,,M0Ii2C^-+E3a/-I,D6g,100U/AS-8@81+?3,7j,A]0,1/Z,/5567Y.Q,c-9O/@b.<[14L-F_--I9g0,i,:40W,+7:4.S,7=@=+<@P-=K,<[,2\\,FP1V,,4R.Hd,.P,<J,L-L,O,/[,=]-/S1M,X-1Q,9_-+@.74[,0S,-51037.C::6A2,<@876A,F7?;-5?3B5O,1]-1Q10K,2H+,8_-<]009-83S,.I9>;17S-3O->U,3-4=.I9Y,0a-@J8G,94`,6c,03228N.?W-T,?5;4R,0=.S,H],89/=8M,5IA7EG=M-JK-.e-;a.J01I1D/?9O,-G6[,/<7-7B/a,;j,,,7G5K.1F;5/g5H+0`-/Z,4?.c/1X,@2+97H10412V,+.67.c,3W-K,[/4M,:P-6Y.:N,:c,5S,0K,:@.[,2e1;]04Y-F16<F30O-63J?6JB;-IA,IS,;M-1S28M-9?45<K-6?>e,-I?DIF-A9+;]0<53i/,g0L,U-D+d2h-H\\,3b,CL,,W,.7240j,7j-<K.9=662Y-7/@;2A075IL,-6:07+14-336G4/24.?8FH`.=/7>+.270T0Z,b,0J><//4J4+0^.R,:HB1@CD5j.6f,N,439M,Z-D2:F9D4+1B-B:0HR-b,6BG@;9O,4HL,/FG21H<68-85E?B,40-4F4BP,CZ,H8`,+X,@8D7T,F3`,@<3340JDN,`-`,8E4S-:CN,_/5c,;S,c,Q,372?Q,-99S,,g,M,S,Q,e.M-??U.G43G?63E_,C7S,073j,9N-4>T,9842:5F.R.d,P,27EP,.M,g,Z,6B9P/:D8.6d,P,Z,>V,L,2>_,07.+6V,-H4R,5N,<J1j,469S-3d,Ab,.7/j,9P,452D-.49+:2H5Z,2h,7H>J;V.+\\-4^.f,@J\\.`,h,`,f/V-+8Q,2i,-0^,G+1905K,1>6K,4P,DW,/Q,C-4><7+99-O,S,2I/e,T,W,>-086@1E:2DC:2<F<D^,1X,460f,:L,Z,N,\\,^,:L,T,X,^.f-DL,h-d,`,:`,7+GB8/78,R,R,F-3228H2JH,b,X-X,f,@4N,g,L,O-R.+j,5++2@Z,X,0.8D5>.+:>1/6442//9@>4/86<C=+/36+2AAE21;98=,M,@1A9C6138;2Q,:1:2@;F<@995L,-CGK,3D3;I,;P,942<C:4F-^,<b,L,<.,2J4.7Q,7.375L,++5;1+9=1GO,DI22L,/X,V,N-HFN,T,2<5:08F1:A:g,45@4@A8I-K,M,K,5c,BG/Q,28@1260D3b,@:+166,0<8.052,0.72`,V,<HS-N,Q,Z-,BK,8/8GD-06+T-CJ4W,-/4c,J9DH2P,FB-:2?/36S,7G@E0P,BC312.B63<2;44,30665B@.216<8,10:>+6>>6F8,.9022/=FD<@/96=/+P,F-18>+.<<0-8N,+:498FD4+0:03626/FX,`,022>1@66308<++:B311BC+;0,669>+BD4.52>B287.8B1@<N,.H<43:D90.6724:D+-5>I=O,D9+4F0+5>-6=2+-<6/.2F.D8.862H//:8HN,@@h,;HS,N,,80-i-f-7-],h,K,L.,N,5V,0520-V,:R,Z.f,:;.:832.5,+4<-?66:HAGN,60L,G?D+6T,>BH@,35.a,/971.5B1DCB3<0.1796=6:6+,O,L,Y,.0^,Q,^,,/],B3N,8,V-`,`.1N-Q,-5V,=>;N-<O,06=DQ,>I+W.R.=P,,X.M,V,?\\,008;-4L,227N/a--CP,Y,//4A<Q.8IFG0I:-R,c,21640-.O,Ge-240U,EM-:-.e-B_,.:8g,3+870M-253M,@,6O,@?/B4>>8:=3@N,<BF,C4<:+,C:</Q,<D8.CM.@W-65,C0BFI?277BA13H52829/?86/549,<DK,:E6U-DM,:8<.<G.O,,6</?64L,7BDL,4-5=:2.11A6J:60K,-B46:5,9243<81040M,.H4,43,22+/K,:;9:8>`,>8:1N,8BB>2/,4T,8.7:2.4;-T,JV,`,X.V-2L,J8H+>P,>5B68T,;N.4902=82V,BV,4V,52+b,L,.BV,18C4F1N,6862L,L,<H9JQ,:M,.K,9D2ER,g-\\,W-N,g.FO,0Q,4/@[,HW/3C,326,3+97,812I;a,0G6;312+K,=P,.5=4+-7;/R,/16:<9<:Bh,DL,1L.g-1594e,=?M,`,@`,?DK,C=L,:0;,0:5>,:?4O,H3+A:A>.A.V.222P,9J..2`,-Z-4Z,74502f,5F.85L-1F3>M->?P,-h-T,D7L,-L-Q,8?b,;>;Dg,61,;JK,0=J4N,A918-4HB0J/7F6/:8A.[,R.G85>[,L,4-9B.82-/4Y,V-.S,;O,;7=:,B1H4D4.3.06=+;@=,M,7U-0A1;3AM,W-i,9G;30V,/R,=N,O,L,O.DU,b,C4+6F^,HBFX,:-.5<@4N,1T,j,<FZ,d,4D^,j,,h-L,@>,Jd,Fh.P,V,N,T,+P,DR,6R-2R,L,P-6F/<Q,/E6?4g,<=51,S-JK-R,O,d,[.L-S,FQ,<e,/Y,P,S-N,IB1@M,152?h.[0N,-AK.8<@Z-6<h,_,V,e-0,0>9>/Be,L-+>=D3L,Y-V/Q,L,:,,27`,W-d,/F?J02-`,=^-Q-Z,AR,Q,d.=D1AAHi,BIT,Q,B5B3+;@?.;F+@^,L,S,/S-P-U,,c,E[,0a,GU.1O-;U,GI24J/V,285376F,2d,h,h-\\,\\.P-V.d.L/T-T,V-h,Z.^.P,d,B.6HL,84R,R,X-<6Dd-/<U,V,:J5H2FAZ,/^,U,@;>20106J7\\-4@3,-R-30.>5/-><V,P,Z,6./4Z,L,P.P,N,FL,\\,4/+4D2d,^,<312,T,;@?`,-Z,/.1A/6-T,6`,5+0@FJT.P,N,D6@;<370Z,JT.L-b,b-f.P/Z.Z-T,^,,:<N,/668,d,7R-+\\,BZ-0J>X,5-3:5:,0=:+,:251IP,e,=/7;0[,b,_-P,g-L-M-BQ,8c,472]-@a,,[.L-M.h,i.V,g,,U/=AM,O/EU,G;=E5O-`,K/AC-?N,e-L,a,],;R,267.K,D[,N/Q/A0F7>I5+61:K,=>7/8//7<+@Y,90AA/W,36?295H18=7130,K,8/G_,3U-:G112+077-.98+,2F50I:1-02,+9>7-BR,,23:08518804?1@:,,3,2>,-384N,O,2K,736.63=1@-:CF?j,1=5B6L/:B@V,.Z/j,Z-C9+4948\\,7H.O,,Z-+0.?,`,2R.T,X,;b,IT-K-J;f,],\\,=-CB/2A>=7+77<.,=5-834E:3+E2.8=D14M,006=24.A42+36/,=C1@-05E7`,6-5D3/76,@;A54160-_,A4i,7j,2@O,534,BU,B1C7Q,_,1a,Cg,+K-2I<C732,9[,8G6,:I8:5O-Q,W,O,W-62/7K-c,3W,?[,e,Q,S,U-c-Ec-O-M,Y,+A8=/Y,IU,1I[,W,Q.Y,O,_,EK-U,3-<S,DY-+G73<g,,K-O,I9C,C?g,Ca-/C7_,3i,+M,:Y-GG6?/,39,I8e,5c,A5,+6-3?,1F3.M,A76R,R,1BE:3BFN,R,H;JE,+6;39BQ-DK-/e.JM,h,S/JQ-T,U,3EE5C8S,7EK,CK-AO,,e,<+<72Q.:AFW,1c,4]/R,U-E79M,1B4G/13G2A/;68326?657A8_-3O,EW-U0??.a,459G4?CA+521T,@V,;L-R,d,4D5@A\\,=P,/8P,Z,2H5:ET,1640,/3N,../M,1;7j,./59-HK,5/+;f,?5C;>I1:-4;;561-5459=\\,0/M,O,EM,/G23-215-3+,2M-+85O-9X,7-=Q/2O-S,O-?c-.;15,,276[,,ADC1=6_-:O-5_,2U-I==/;@],L.Y,T-_,L,3@=@+<=P,7?3815/A4G1,7?G5.15?+P,?29Y,-.5a,90;T.8Z,@h,0^,L,=7.5B:7JGBW,3E,4@f,-B<R,0N,@H77A.7N-?U-M,.5R-+R,755F3_,075L,-<O,5<,<@+-344R,.N,V,P,41B4JJ0-94+.D8<0\\,02@-68.FB<ID9Jc,@08\\,1V,2:<N-R,/;M,?V,+:9Z,5>4>1B8@-3@A034R,7;8,4J=7>X,I-7>0,HY,`,40+5:/,472J4W,8],L,+FL,AH4IF@0F7GP-FA<>@O,6<>A1=N,M,==;+55Q-B+1;3Z,;f,22744DM,A-+3@,H?HY,F;.C9S-B5L,K,R.O,W,4^,O,d,3^,U,./A-J?2K,<9:-FJ@S,;545D+f,@.6?<<:5JU-T,Gb,M,FS,>K-,:DO/`,K,F2D<36AH/85:,DX,Q,B/BN,60DHHD19Q,?3-7L,O-Z,;+947F.33F1>GR,+h-M-H1+5T,G>i,d-K,\\,N,Z,6V,JF2X,5@9@.T,9^,D8@=N,4218T-T,N-8>:70>0d,P-1HE>X,F<L,14P,.@6HP,Z/.>8H.8>:0D5@G5=6.HGh,<Z,3D07E.K-9+41D0,991;A@@@/1M,M,],5S,.g,2/1705772++A8,19>5/9a,917O,5S,6Y-1_-:g,3O,451c,2K,9;K-736,5c,M,L,8ID;5-2O,R,7>C/527E+Z,1/5@-+3L.7B9A383?-H/+5K.?M,>;3G.11M,,65,C:K,Q,+3>i,0O,5<//7Y-E75+K,77U.I],,\\,5a,.<37-:713GC?S,=-I?]-5C4215=E-C+7:55563IQ,,O,<^,C.?:-?;<;.S,J7-K-K,09;?./?2-@>J-AC_,/M,EU,5661>::+BU,666F,2@<,30F:/86:9,/6=248a,4=//08<O,.U-M,I.E:=+9@U,6,7R,/2;O,6_.AC=W,5a,3U,4>/EBO,+G;3=Y,7GM,0<FBQ,,/M,6A,_,W,g,a,5Y,R,C2Y,=.M,9O,D.@1<=73:3/=c,=O-//1e/855+9=075E+95i,2/1H9T,+D7453,-34/h.<-966D-/2<.\\/<F659<7F63AT-9.C3Q,1-@E1=:ACE7+27],1.3=9O-Ci,],Y,/./5/251?T,7.7L.0V,34<V,6-46/56F>E@J<<>T/V,<67+,0>2<1-83.T,2;::@16<-.43b,E4?/Q,@,0;.9<U0WP.gh-^,@L,.0:N,6-68-b,@41/46>:D0/:8,8Q,@5L,7?6`,;@Q-N-U,^,Y,>78^,0:P,/:8>6/0V,9Z,M-:_,P,_,6M/?3+80=,4S-/K-4=B3601AA,21-;J1-88=0A9S,98I+;4K,-.5C--7R,I@Q,\\,44:-L,BW,3c,V,3<=@--=HY,P,959S-0L,CEG].+D9AS,.=17:?F-@4f,=";function di(){let t=new Uint8ClampedArray(2097152),a=41077,n=()=>(a=Math.imul(a,1664525)+1013904223>>>0)/4294967296;function s(l,h,w,_=new Float32Array(524288)){let A=Float32Array.from({length:l*(h+1)},n),y=M=>M*M*M*(M*(M*6-15)+10),x=new Int32Array(1024),b=new Int32Array(1024),F=new Float32Array(1024);for(let M=0;M<1024;M++){let T=M*l/1024,L=Math.floor(T);x[M]=L,b[M]=(L+1)%l,F[M]=y(T-L)}for(let M=0,T=0;M<512;M++){let L=M*h/512,R=Math.floor(L),z=y(L-R),P=R*l,B=Math.min(h,R+1)*l;for(let q=0;q<1024;q++,T++){let U=x[q],W=b[q],Z=F[q];_[T]+=w*((A[P+U]*(1-Z)+A[P+W]*Z)*(1-z)+(A[B+U]*(1-Z)+A[B+W]*Z)*z-.5)}}return _}let i=s(3,2,.42);s(6,4,.3,i),s(13,8,.105,i),s(31,17,.03,i);for(let l=0,h=0;l<512;l++)for(let w=0;w<1024;w++,h++)i[h]+=l/512-.5;let c=s(9,3,1),u=s(26,5,1),p=s(420,6,.65,s(170,5,.6)),d=s(7,3,1,s(17,4,.5)),g=4.5,f=2.15;for(let l=0,h=0;l<512;l++)for(let w=0;w<1024;w++,h++){let _=l*1024,A=(i[_+(w+1)%1024]-i[_+(w+1024-1)%1024])/(2*g),y=(i[Math.min(511,l+1)*1024+w]-i[Math.max(0,l-1)*1024+w])/(2*f),x=Math.sqrt(A*A+y*y)+22e-5,b=i[h]/x,F=0;if(b>-60&&b<90)for(let L=0;L<5;L++){let R=(L-1.6)*13+16*c[h]*Math.sin(L*2.1+1)+9*u[h]*Math.cos(L*3.7),z=L===1?5.2:3.6+L*.5,P=(b-R)/z;if(P>3||P<-3)continue;let B=(L===1?1:.62)*Math.max(0,Math.min(1,.55+1.5*(L===1?d[h]*.4+.3:u[h]*Math.cos(L*5.1)+c[h]*Math.sin(L*2.9))));F=Math.max(F,B*Math.exp(-P*P))}let M=(b+150+40*c[h])/9;M>-3&&M<3&&(F=Math.max(F,.34*Math.exp(-M*M)*Math.max(0,.6+d[h]))),t[h*4]=255*F,t[h*4+1]=255*Math.max(0,Math.min(1,.5+1.35*p[h]));let T=Math.exp(-Math.abs(b)/110);t[h*4+2]=255*(.8*T*T*T+.2*T),t[h*4+3]=255*Math.max(0,Math.min(1,.55+1.1*d[h]))}let m=new De(new Uint8Array(t.buffer),1024,512);return m.wrapS=Je,m.minFilter=Pe,m.magFilter=J,m.anisotropy=16,m.generateMipmaps=!0,m.needsUpdate=!0,m}var ui=`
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
`;var hi=`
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
`;function pi(){let o=new Uint8Array(4194304),t=70921,a=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296;function n(u,p,d,g,f){let m=Math.ceil(u-d-.5),l=Math.floor(u+d+.5),h=Math.floor(p+d+.5);for(let w=Math.ceil(p-d-.5);w<=h;w++)for(let _=m;_<=l;_++){let A=d+.5-Math.sqrt((_-u)*(_-u)+(w-p)*(w-p));if(A<=0)continue;let y=g*(A<1?A:1),x=((w&1023)*1024+(_&1023))*4+f;y>o[x]&&(o[x]=y)}}function s(u,p,d,g,f,m,l,h){let w=1024/u,_=new Float32Array(u*u),A=new Float32Array(u*u);for(let y=0;y<u*u;y++)_[y]=(y%u+.5+p*(a()-.5))*w,A[y]=(Math.floor(y/u)+.5+p*(a()-.5))*w;for(let y=0;y<u;y++)for(let x=0;x<u;x++)for(let b=0;b<3;b++){let F=b===1?0:1,M=b===0?0:1;if(a()>(b===2?d*.16:d))continue;let T=y*u+x,L=(y+M)%u*u+(x+F)%u,R=_[T],z=A[T],P=_[L]+(x+F>=u?1024:0),B=A[L]+(y+M>=u?1024:0),q=l*w*(a()-.5),U=l*w*(a()-.5),W=255*(f+(m-f)*a()),Z=Math.ceil(Math.hypot(P-R,B-z)*1.15);for(let te=0;te<=Z;te++){let Be=te/Z,E=4*Be*(1-Be);n(R+(P-R)*Be+q*E,z+(B-z)*Be+U*E,g*.5,W,h)}}}function i(u,p,d,g,f,m,l){for(let h=0;h<u;h++){let w=a()**m;n(a()*1024,a()*1024,p+(d-p)*w**3,255*(g+(f-g)*w),l)}}s(128,.62,.66,.62,.1,.34,.12,0),s(58,.72,.82,.95,.3,.7,.2,0),i(6e4,.42,1.45,.12,1,1.8,0),s(44,.95,.62,.58,.2,.74,.42,1),s(19,.95,.8,.75,.5,.92,.46,1),i(5200,.5,1.35,.25,1,1.2,1),i(9e3,4,11,0,1,1,2);for(let u=0;u<128;u++){let p=u*8,d=u%4===0,g=255*(d?.8:.22+.34*a()),f=d?.62:.35;for(let m=0;m<1024;m++)!d&&(m>>5)%3===(u*7+(m>>7))%5||(n(m,p,f,g,3),n(p,m,f,g,3))}i(26e3,.45,1.5,.12,1,1.7,3);let c=new De(o,1024,1024);return c.wrapS=c.wrapT=Je,c.minFilter=Pe,c.magFilter=J,c.anisotropy=8,c.generateMipmaps=!0,c.needsUpdate=!0,c}var vi={med:[.44,0,0],alps:[.52,0,0],cuba:[.4,0,1],japan:[.56,.8,.25],red:[.26,.05,.35],india:[.42,.1,0],africa:[.3,0,.4],australia:[.42,0,.9],north:[.6,0,0]},xi=`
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
`;var gi=`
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
`;var wi=`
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
`;var bi=64,qo=40,yi=4,Zt=240;function Ls(){let r=new Float32Array(Zt*16*2*4),e=new Float32Array(16),o=new Float32Array(16),t=30211,a=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296,n=i=>(a()*2-1)*i;for(let i=0;i<16;i++){let c=0,u=(f,m,l,h,w,_)=>{if(c>=Zt)return;let A=(i*2*Zt+c)*4,y=A+Zt*4;r.set([f,m,l,0],A),r.set([h,w,_,0],y),c++},p=(f,m,l,h,w)=>{u(f,m,l,h,h*(.9+a()*.35),h);for(let _=0;_<w;_++){let A=a()*6.283,y=-.25+a()*1.2,x=Math.sqrt(Math.max(0,1-Math.min(1,y)**2)),b=h*(.26+.36*a()),F=h*(.74+.24*a());u(f+Math.cos(A)*x*F,m+Math.min(1,y)*F*1.08,l+Math.sin(A)*x*F,b,b*(.85+.3*a()),b)}};if(i>=14){let f=i===14?3:4,m=.05+n(.06);for(let l=0;l<f;l++){let h=l/(f-1),w=.84-.3*h+n(.07);u(m*l+n(.04),.22+.17*l,n(.04),w,.115-.014*l,w*(.34+.06*l))}}else{let f=i>=12,m=f?.35:i/11,l=.56+a()*.24,h=l*(.5+a()*.38),w=n(.5),_=5+Math.floor(a()*5);for(let F=0;F<_;F++){let M=a()*6.283,T=Math.sqrt(a())*.8;u(Math.cos(M)*T*l+w*Math.sin(M)*T*h,.06+a()*.05,Math.sin(M)*T*h,.17+a()*.2,.075+a()*.06,.14+a()*.15)}let A=f?7:5+Math.floor(a()*3+m*5),y=f?.13:.09+.33*m+n(.04),x=n(.4)*l,b=n(.4)*h;for(let F=0;F<A;F++){let M=a()*6.283,T=F?.25+.75*Math.sqrt(a()):0,L=F?x*(1-T)+Math.cos(M)*T*l*.86:x,R=F?b*(1-T)+Math.sin(M)*T*h*.86:b,z=F?(1-.72*T)*(.55+.55*a()):1,P=(.165+.08*z+.11*m*z)*(f?.62:.88+.3*a()),B=y*z,q=1+Math.floor(B/(P*1.05));for(let U=0;U<=q;U++){let W=U/q;p(L+.12*B*W+n(.05),.07+B*W,R+n(.05),P*(1.3-.42*W+n(.1)),U===q?10:6)}}for(let F=0;F<(f?26:9);F++){let M=a()*6.283,T=.85+a()*.35,L=.028+a()*.055;u(Math.cos(M)*T*l,.05+a()*(f?.34:.13),Math.sin(M)*T*h,L*1.3,L*.8,L)}}let d=.01;for(let f=0;f<c;f++){let m=(i*2*Zt+f)*4,l=m+Zt*4;d=Math.max(d,Math.abs(r[m])+r[l],Math.abs(r[m+2])+r[l+2],(r[m+1]+r[l+1])/.92)}let g=Math.min(i>=14?1:1.25,.86/d);for(let f=0;f<c*4;f++)r[i*2*Zt*4+f]*=g,r[(i*2*Zt+Zt)*4+f]*=g;e[i]=c;for(let f=0;f<c;f++){let m=(i*2*Zt+f)*4,l=m+Zt*4;o[i]=Math.max(o[i],r[m+1]+r[l+1])}o[i]=Math.min(1,o[i]+.07)}let s=new De(r,Zt,32,_t,xo);return s.needsUpdate=!0,{t:s,count:e,crown:o}}var Ss=`precision highp float;precision highp int;precision highp sampler3D;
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
}`,Ti=`
uniform highp sampler3D library;
float formAt(vec3 p,float form,float lod){
vec2 cell=vec2(mod(form,4.),floor(form*.25));
vec3 at=vec3((cell+clamp(p.xy*.5+.5,.03,.97))*.25,clamp(p.z*.8,.0125,.9875));
return textureLod(library,at,min(lod,2.5)).r*.5-.25;
}
`;function Mi(r,e,o,t,a){let{t:n,count:s,crown:i}=Ls(),c=new So(bi*yi,bi*yi,qo,{format:Yt,depthBuffer:!1});c.texture.minFilter=Pe,c.texture.magFilter=J;let u=new mt({glslVersion:ft,uniforms:{layer:{value:0},lumps:{value:n},count:{value:s},puff:{value:a}},depthTest:!1,depthWrite:!1,blending:ot,vertexShader:"in vec3 position;in vec2 uv;out vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:Ss});o.material=u;for(let p=0;p<qo;p++)u.uniforms.layer.value=(p+.5)/qo,c.texture.generateMipmaps=p===qo-1,r.setRenderTarget(c,p),r.render(e,t);return u.dispose(),n.dispose(),{library:c.texture,crown:i}}var gr=class{on=!1;log=["script "+(performance.now()/1e3).toFixed(1)];note(e){this.log.push(e+" "+(performance.now()/1e3).toFixed(1))}free=[];open=[];sums={};ext=null;gl;start(e){this.gl=e,this.ext=e.getExtension("EXT_disjoint_timer_query_webgl2"),this.on=!!this.ext,this.sums={}}run(e,o){if(!this.on||!this.gl||!this.ext){o();return}let t=this.gl,a=this.free.pop()??t.createQuery();t.beginQuery(this.ext.TIME_ELAPSED_EXT,a),o(),t.endQuery(this.ext.TIME_ELAPSED_EXT),this.open.push({name:e,query:a})}read(e){let o=this.gl;if(o)for(;this.open.length&&o.getQueryParameter(this.open[0].query,o.QUERY_RESULT_AVAILABLE);){let{name:t,query:a}=this.open.shift(),n=this.sums[t]??=[0,0];n[0]+=o.getQueryParameter(a,o.QUERY_RESULT)/1e6,n[1]++,this.free.push(a)}return{left:this.open.length,ms:Object.fromEntries(Object.entries(this.sums).map(([t,a])=>[t,a[0]/e]))}}},_a=new gr;var Do=`float turning(float r,float rm){
if(r<rm)return mix(.62,1.,r/rm);
float x=pow(rm/r,1.35);
return sqrt(x*exp(1.-x))*rm/r;
}
`,Ai=`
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
`,ki=Ti+Ai+`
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
${Do}// The finest lumps on a hurricane, carried round by the same wind as the map.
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
`,Li=Ai+`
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
`,Fs=`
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
}`,Si=`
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
`,zs=Si+`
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
}`,go=1536,_i=12,Ps=`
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
}`,Cs=`
uniform sampler2D cap;
void main(){
vec2 v=vec2(-1.,40.);ivec2 from=ivec2(gl_FragCoord.xy)*12;
for(int j=0;j<12;j++)for(int i=0;i<12;i++){vec2 c=texelFetch(cap,from+ivec2(i,j),0).rg;v=vec2(max(v.x,c.x),min(v.y,c.y));}
gl_FragColor=vec4(v,0.,1.);
}`,Rs=Si+`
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
}`,Bs=`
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
}`,Es=`precision highp float;precision highp int;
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
}`,Fi={mixed:[.6,1,.3,.5],real:[.3,0,.22,.09],towers:[.3,1,.25,.09],flowing:[1,0,1,1]},zi={mixed:[1,3.6,1],real:[0,1,0],towers:[0,1,0],flowing:[0,1,0]},qs={cumulus:[1,.5,0,.12,0,0],layers:[.45,1,0,.25,0,0],storm:[.62,.1,.66,.3,0,0],high:[.35,.2,0,1,0,0],fog:[0,0,0,.45,1,0],front:[.95,.55,0,.35,0,1],sea:[.95,.35,0,.1,0,0],world:[.9,.45,.34,.42,0,0]};function Pi(r,e,o){if(r!=="natural")return qs[r];let t=e/60,a=(s,i)=>Math.exp(-((((t-s+36)%24-12)/i)**2)),n=o==="june"?1:o==="september"?.6:o==="march"?.45:.15;return[.62+.3*n*a(15,5)+.08*n,.55*(1-.55*n)+.25*a(5,4),.6*Math.max(0,n-.5)*2*a(17.5,2.6),.55,o==="june"?0:.95*a(7,3.2),0]}var Vo=[12,4,16,12,14,5,1],Vs=Vo.reduce((r,e)=>r+e),wr=["map","alps","sea","lap"],Go=(r,e)=>r.replace("uniform float close,rise3d,ocean;",`uniform float rise3d;${e==="lap"?`
#define LAP`:""}
#define close ${e==="map"?"0.":"1."}
#define ocean ${e==="sea"?"1.":"0."}`),Oo=class{constructor(e,o,t,a,n){this.cover=n;this.uniforms=Object.assign(e,{weather:{value:this.maps[0].weather.texture},weatherFar:{value:this.maps[0].far.texture},farBox:{value:new we(0,0,1,1)},shadeFar:{value:new we(0,0,1,1)},shadeMid:{value:new we(0,0,1,1)},sunShip:{value:new fe},shadeShip:{value:new fe},shades:{value:this.maps[0].shades.texture},sheet:{value:this.sheets[0].texture},history:{value:this.sheets[1].texture},jitter:{value:new fe},beat:{value:0},skyBox:{value:new we(0,0,1,1)},shadeBox:{value:new we(0,0,1,1)},skyMix:{value:new we},mist:{value:0},frontal:{value:0},pulse:{value:0},mapPulse:{value:0},rays:{value:1},quarters:{value:this.quarters.texture},past:{value:new re},shift:{value:new re},phases:{value:new we},eyeAt:{value:new D},flat_:{value:new we},look:{value:new we(.65,.9,.55,.5)},build:{value:new D(1,2.6,1)},roof:{value:12.5},veils:{value:.55},veilmap:{value:null},tempests:{value:null},eyes:{value:[new we(0,0,45,2.2),new we(0,0,24,2.2)]},breeze:{value:new fe},sunPatch:{value:new we(0,0,1,0)},shadeSun:{value:new we(0,0,1,0)},puff:{value:null},library:{value:null},crown:{value:new Float32Array(16)},cap:{value:null},capFar:{value:null},capBox:{value:new we(0,0,1,1)}});let s=Object.assign({},this.uniforms,a),i=p=>p==="lap"?s:this.uniforms,c=(p,d)=>new Ye({uniforms:i(d),depthTest:!1,depthWrite:!1,blending:ot,vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:Go(o+ki+p,d)}),u=p=>({weather:c(Fs,p),cap:c(Ps,p),capFar:c(Cs,p),shade:c(zs,p),join:c(Bs,p),cloud:new Ye({uniforms:i(p),side:To,depthWrite:!1,blending:ot,vertexShader:t,fragmentShader:Go(o+ki+Rs,p)})});this.passes={alps:u("alps"),sea:u("sea"),lap:u("lap")},this.page=new le(new At(2,2),this.passes.alps.weather),this.page.frustumCulled=!1,this.plain=this.page.geometry,this.flat.add(this.page),this.box=new le(new Ja(2,2,2),this.passes.alps.cloud),this.box.frustumCulled=!1,this.view.add(this.box)}cover;uniforms;maps=[0,1].map(()=>({weather:new Re(1536,1536,{depthBuffer:!1,generateMipmaps:!0,minFilter:Pe,magFilter:J}),far:new Re(1024,1024,{depthBuffer:!1,generateMipmaps:!0,minFilter:Pe,magFilter:J}),shades:new Re(4608,1536,{depthBuffer:!1,minFilter:J,magFilter:J}),cap:new Re(go,go,{type:$e,format:_o,depthBuffer:!1,minFilter:Ue,magFilter:Ue}),capFar:new Re(go/_i,go/_i,{type:$e,format:_o,depthBuffer:!1,minFilter:Ue,magFilter:Ue})}));job;sheets=[0,1].map(()=>new Re(4,4,{type:$e,depthBuffer:!1,minFilter:J,magFilter:J}));quarters=new Re(4,4,{type:$e,minFilter:Ue,magFilter:Ue});last=[];past=new re;get place(){return this.past}seenFrom=0;time=0;count=0;outline;flat=new xe;view=new xe;page;plain;passes;camera=new pt;ready=!1;box;drawn="";share=1;most=525e3;seen=[];noise(e){let t=new So(96,96,96,{format:_o,depthBuffer:!1}),a=t.texture;a.wrapS=a.wrapT=a.wrapR=Je,a.minFilter=Pe,a.magFilter=J;let n=new mt({glslVersion:ft,uniforms:{layer:{value:0}},depthTest:!1,depthWrite:!1,blending:ot,vertexShader:"in vec3 position;in vec2 uv;out vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:Es});this.page.material=n;for(let c=0;c<96;c++)n.uniforms.layer.value=(c+.5)/96,a.generateMipmaps=c===95,e.setRenderTarget(t,c),e.render(this.flat,this.camera);n.dispose(),this.uniforms.puff.value=a;let{library:s,crown:i}=Mi(e,this.flat,this.page,this.camera,a);this.uniforms.library.value=s,this.uniforms.crown.value=i}draw(e,o,t,a,n,s,i=!1){let c=this.uniforms,u=e.getRenderTarget(),p=e.autoClear;this.ready||(this.noise(e),this.ready=!0);let d=c.region.value.x-c.patchAt.value.x,g=c.region.value.y,f=c.patchAt.value.y,m=Math.cos(g),l=Math.sin(f)*Math.sin(g)+Math.cos(f)*m*Math.cos(d),h=c.lap.value?"lap":c.ocean.value?"sea":"alps",w=h==="lap",_=w?c.lane.value:6371*m*Math.sin(d)/l,A=w?0:6371*(Math.cos(f)*Math.sin(g)-Math.sin(f)*m*Math.cos(d))/l,y=(c.R.value-1)*6371,x=(he,Fe,Se,S,Ge)=>{let pe=32*Se/Ge,be=32*S/Ge;he.set(Math.round(_/pe)*pe,Math.round((A+Fe)/be)*be,Se,S)},b=Math.pow(2,Math.ceil(Math.max(0,Math.log2(y/100)*.55-.02)*2)/2),F=c.sun.value,M=Math.acos(1/c.R.value)+.355,T=F.y*Math.cos(M)+F.z*Math.sin(M),L=F.y*Math.sin(M)-F.z*Math.cos(M);c.sunPatch.value.set(F.x,L,T,0),c.sunShip.value.set(_,A);let R=c.opacity.value>0,z=c.skyMix.value,P=c.breeze.value,B=T<.3?600:260,q=[_%40030/3,A/3,Math.log(y)*60,F.x*900,L*900,T*900,P.x*6,P.y*6,z.x*90,z.y*90,z.z*90,c.frontal.value*90,c.mist.value*90,c.opacity.value*200,c.ocean.value,c.pulse.value*c.ocean.value*8,c.look.value.x*99,c.look.value.y*99,c.look.value.w*99,c.veils.value*120,c.build.value.x*99,c.build.value.y*9],U=[w?3/40:3/14,3/14,1,B/900,B/900,B/900],W=q.map((he,Fe)=>he*(U[Fe]??1)),Z=this.seen.length!==W.length||W.some((he,Fe)=>Math.abs(he-this.seen[Fe])>=1),te=!s;if(R){let he=c.ocean.value,Fe=he?2048:1536,Se=new we,S=new we,Ge=new we,pe=new we,be=new we,je=new we,ie=Math.acos(1/c.R.value),xt=w?2500:Math.min(7e3,Math.max(2600,6371*Math.tan(ie)*1.35+500));x(Ge,0,xt,xt,1024),x(pe,0,Math.min(xt,6371*ie*1.15+260),Math.min(xt,6371*ie*1.15+260),1536),x(Se,430,Math.min(he?1700:1100,640*b),Math.min(he?1600:1e3,640*b),Fe),x(je,300,Math.min(780,430*b),Math.min(780,430*b),go),x(S,(he?290:190)*b,Math.min(he?1e3:620,(he?420:250)*b),Math.min(he?900:560,(he?370:225)*b),1536),x(be,(he?420:380)*b,S.z*2.7,S.w*2.7,1536);let Lt=c.skyBox.value,St=h!==this.drawn||Math.hypot(Lt.x-Se.x,Lt.y-Se.y)>.12*Se.z||Math.abs(Math.log(Lt.z/Se.z))>.12;te||=St,Z&&(te||!this.job)&&(this.seen=W,this.job={step:0,kind:h,held:{capBox:je,skyBox:Se,farBox:Ge,shadeBox:S,shadeMid:be,shadeFar:pe,sunPatch:c.sunPatch.value.clone(),sunShip:c.sunShip.value.clone(),breeze:P.clone(),pulse:c.pulse.value}},this.maps[1].weather.width!==Fe&&this.maps[1].weather.setSize(Fe,Fe)),this.job&&_a.run("weather maps",()=>{do this.strip(e);while(te&&this.job)})}e.autoClear=!1;let Be=e.getDrawingBufferSize(new fe),E=Be.x,Ie=Be.y,ae=Math.max(1,Math.sqrt(E*Ie/(this.most*(i?2:this.share)))),tt=Math.max(2,Math.ceil(E/ae)),dt=Math.max(2,Math.ceil(Ie/ae));if(this.sheets[0].width!==E||this.sheets[0].height!==Ie){for(let he of this.sheets)he.setSize(E,Ie);te=!0}if((this.quarters.width!==tt||this.quarters.height!==dt)&&this.quarters.setSize(tt,dt),(this.last.length!==q.length||q.some((he,Fe)=>Math.abs(he-this.last[Fe])>12))&&(te=!0),this.last=q,R){let he=Math.cos(M),Fe=Math.sin(M),Se=Math.sin(-d),S=Math.cos(-d),Ge=Math.sin(f),pe=Math.cos(f),be=Math.sin(g),je=Math.cos(g),ie=(Rt,lt,Nt)=>new D(Rt,lt*Fe+Nt*he,-lt*he+Nt*Fe),xt=w?ie(0,0,1):ie(pe*Se,je*Ge-be*pe*S,be*Ge+je*pe*S),Lt=w?new D(1,0,0):ie(S,be*Se,-je*Se),St=new D().crossVectors(xt,Lt),Oe=ie(0,0,c.R.value);a.updateMatrixWorld(),t.updateMatrixWorld();let ha=new re().extractRotation(t.matrixWorldInverse).multiply(new re().extractRotation(a.matrixWorld)).clone().multiply(new re().makeBasis(Lt,St,xt)),$t=new D(Oe.dot(Lt),Oe.dot(St),Oe.dot(xt)),za=t.projectionMatrix.clone();c.eyeAt.value.copy($t);let gt=za.clone().multiply(ha);c.shift.value.copy(ha).transpose().multiply(t.projectionMatrixInverse),gt.multiply(new re().makeTranslation(-$t.x,-$t.y,-$t.z)),this.outline||(this.outline=new Ye({vertexShader:"attribute vec3 offset;void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position+offset,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(0.,0.,0.,-1.);}",side:at}),Object.assign(this.outline.defaultAttributeValues,{offset:[0,0,0]}));let vt=n.map(Rt=>Rt.visible),wt=o.overrideMaterial;this.box.quaternion.copy(a.quaternion);let bt=this.passes[h];this.box.material=bt.cloud;let ea=this.quarters;te&&(this.count=0);let qa=this.count++,Ut=(.5+qa*.7548776662466927)%1-.5,pa=(.5+qa*.5698402909980532)%1-.5;c.jitter.value.set(Ut,pa),c.beat.value=this.count*.61803%1,c.rays.value=ae;let He=tt*ae/E,va=dt*ae/Ie,Ct=t.projectionMatrix.elements;Ct[0]/=He,Ct[4]/=He,Ct[8]=(Ct[8]-1)/He+1,Ct[1]/=va,Ct[5]/=va,Ct[9]=(Ct[9]-1)/va+1,Ct[8]+=Ut*2/tt,Ct[9]+=pa*2/dt;for(let Rt of n)Rt.visible=!1;a.visible=!1,o.overrideMaterial=this.outline,e.setRenderTarget(ea),e.clear(),this.cover.block(e),e.render(o,t),e.getContext().clearBufferfv(6144,0,[0,0,0,-1]),o.overrideMaterial=wt,n.forEach((Rt,lt)=>{Rt.visible=vt[lt]}),a.visible=!0,_a.run("clouds",()=>e.render(this.view,t)),c.phases.value.set(ae,te?1:0,c.pulse.value-this.time,qa<ae*ae*1.4?.95:Math.min(.85,.16+.05*ae*ae)),t.projectionMatrix.copy(za);let Xe=w?_/6371-this.seenFrom:0,Kt=Math.cos(Xe),ta=Math.sin(Xe);c.past.value.copy(this.past).multiply(new re().set(Kt,0,ta,0,0,1,0,0,-ta,0,Kt,0,0,0,0,1)),this.past.copy(gt),this.time=c.pulse.value,this.seenFrom=w?_/6371:0,c.flat_.value.set(E,Ie,c.ocean.value?14:3,0),this.page.material=bt.join,this.sheets.reverse(),c.sheet.value=this.sheets[0].texture,c.history.value=this.sheets[1].texture,e.setRenderTarget(this.sheets[0]),this.cover.on&&(this.page.geometry=this.cover.frame),_a.run("cloud picture",()=>e.render(this.flat,this.camera)),this.page.geometry=this.plain,this.cover.wipe(e)}else e.setRenderTarget(this.sheets[0]),e.getContext().clearBufferfv(6144,0,[0,0,0,0]);e.autoClear=p,e.setRenderTarget(u)}strip(e){let o=this.job,t=this.uniforms,a=this.maps[1],n=0,s=o.step;for(;s>=Vo[n];)s-=Vo[n++];let i=n>1,c=n>4,u=Vo[n],p=n===6?a.capFar:c?a.cap:i?a.shades:n?a.far:a.weather,d={...o.held};n===1&&(d.skyBox=d.farBox),n===3&&(d.shadeBox=d.shadeFar),n===4&&(d.shadeBox=d.shadeMid);let g=Object.entries(d).map(([x,b])=>{let F=t[x].value;return t[x].value=b,[x,F]}),f=[t.weather.value,t.weatherFar.value],m=e.autoClear,l=t.cap.value;i&&(t.weather.value=a.weather.texture,t.weatherFar.value=a.far.texture),n===6&&(t.cap.value=a.cap.texture);let h=Math.round(p.height*s/u),w=Math.round(p.height*(s+1)/u),_=i&&!c?p.width/3:p.width,A=n===3?_*2:n===4?_:0;p.viewport.set(A,0,_,p.height),p.scissorTest=!0,p.scissor.set(A,h,_,w-h),i||(p.texture.generateMipmaps=s===u-1),e.autoClear=!1;let y=this.passes[o.kind];this.page.material=n===6?y.capFar:c?y.cap:i?y.shade:y.weather,e.setRenderTarget(p),e.render(this.flat,this.camera),e.autoClear=m,[t.weather.value,t.weatherFar.value]=f,t.cap.value=l;for(let[x,b]of g)t[x].value=b;++o.step<Vs||(this.maps.reverse(),t.weather.value=a.weather.texture,t.weatherFar.value=a.far.texture,t.shades.value=a.shades.texture,t.cap.value=a.cap.texture,t.capFar.value=a.capFar.texture,t.capBox.value=o.held.capBox,t.skyBox.value=o.held.skyBox,t.farBox.value=o.held.farBox,t.shadeBox.value=o.held.shadeBox,t.shadeFar.value=o.held.shadeFar,t.shadeMid.value=o.held.shadeMid,t.shadeSun.value.copy(o.held.sunPatch),t.shadeShip.value.copy(o.held.sunShip),t.mapPulse.value=o.held.pulse,this.drawn=o.kind,this.job=void 0)}prepare(e,o){let t=e.getRenderTarget(),a=[],n=this.passes[o];for(let[s,i]of[["weather",this.maps[0].weather],["cap",this.maps[0].cap],["capFar",this.maps[0].capFar],["shade",this.maps[0].shades],["join",this.sheets[0]],["cloud",this.quarters]]){let c=new xe,u=new le(s==="cloud"?this.box.geometry:this.page.geometry,n[s]);u.frustumCulled=!1,c.add(u),e.setRenderTarget(i),a.push(e.compileAsync(c,this.camera).then(()=>_a.note(s)))}return e.setRenderTarget(t),Promise.all(a)}warm(e){let o=e.getRenderTarget(),t=new xe;for(let a of Object.values(this.passes))for(let n of Object.values(a)){if(a.cloud===this.box.material)break;let s=new le(this.page.geometry,n);s.frustumCulled=!1,t.add(s)}e.setRenderTarget(this.quarters),e.compileAsync(t,this.camera).catch(()=>{}),e.setRenderTarget(o)}read(e){let o=this.maps[0].weather,{width:t,height:a}=o,n=new Uint8Array(t*a*4);return e.readRenderTargetPixels(o,0,0,t,a,n),{width:t,height:a,data:n}}};var Gs=16,Os=`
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
}`,Uo=class{constructor(e,o,t){this.u=e;this.cover=t;Object.assign(this.outline.defaultAttributeValues,{offset:[0,0,0]}),e.nudge={value:new fe},e.sparse={value:new fe(1,1)},this.mix=new Ye({depthTest:!1,depthWrite:!1,blending:ot,uniforms:{now:{value:this.now.texture},was:{value:null},aim:{value:new re},back:{value:new re},backSky:{value:new re},ground_:{value:new Lo},eyes:e.eyes,up:{value:new D},windStep:{value:new D},nudge:e.nudge,grid:{value:new fe(1,1)},R:e.R,lift:{value:0},share:{value:.1},stormTime:{value:0},fresh:{value:1},steady:{value:0}},vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:Os.replace("TURNING",o)});let a=new le(new At(2,2),this.mix);a.frustumCulled=!1,this.flat.add(a),this.page=a,this.plain=a.geometry,this.box=new le(new Ja(2,2,2)),this.box.frustumCulled=!1,this.view.add(this.box)}u;cover;now=new Re(4,4,{type:$e,minFilter:Ue,magFilter:Ue});kept=[0,1].map(()=>new Re(4,4,{type:$e,depthBuffer:!1,minFilter:J,magFilter:J}));outline=new Ye({vertexShader:"attribute vec3 offset;void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position+offset,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(0.,0.,0.,-1.);}",side:at});mix;flat=new xe;camera=new pt;view=new xe;box;page;plain;last;count=0;most=46e5;share=1;get picture(){return this.kept[0].texture}prepare(e,o,t){let a=e.getRenderTarget(),n=new xe,s=new le(this.box.geometry,t);s.frustumCulled=!1,n.add(s),e.setRenderTarget(this.now);let i=[e.compileAsync(n,o).then(()=>_a.note("ground"))];return e.setRenderTarget(this.kept[0]),i.push(e.compileAsync(this.flat,this.camera)),e.setRenderTarget(a),Promise.all(i)}draw(e,o,t,a,n,s,i=!1,c=0){let u=this.u,p=this.mix.uniforms,d=e.getRenderTarget(),g=e.autoClear,f=e.getDrawingBufferSize(new fe);if(this.now.width!==f.x||this.now.height!==f.y){for(let be of[this.now,...this.kept])be.setSize(f.x,f.y);i=!0}a.updateMatrixWorld(),t.updateMatrixWorld();let m=u.R.value,l=Math.acos(1/m)+.355,h=u.lap.value>0,w=h?u.lane.value/6371:u.region.value.x-u.patchAt.value.x,_=h?0:u.region.value.y,A=h?0:u.patchAt.value.y,y=(be,je,ie)=>new D(be,je*Math.sin(l)+ie*Math.cos(l),-je*Math.cos(l)+ie*Math.sin(l)),x=Math.sin(-w),b=Math.cos(-w),F=Math.sin(A),M=Math.cos(A),T=Math.sin(_),L=Math.cos(_),R=h?y(x,0,b):y(M*x,L*F-T*M*b,T*F+L*M*b),z=h?y(b,0,-x):y(b,T*x,-L*x),P=new D().crossVectors(R,z),B=new re().makeBasis(z,P,R).transpose(),q=y(0,0,1),U=q.clone().multiplyScalar(m),W=new re().extractRotation(t.matrixWorldInverse).multiply(new re().extractRotation(a.matrixWorld)),Z=t.projectionMatrix.clone(),te=Z.clone().multiply(W),Be=[u.lap.value,u.ocean.value,u.close.value].join(),E=this.last;if(!E||E.kind!==Be||Math.abs(m/E.R-1)>.02)i=!0;else{let be=E.frame.clone().transpose().multiply(B),je=U.clone().applyMatrix4(be).sub(E.eye);je.length()>.02&&(i=!0),p.back.value.copy(E.camera).multiply(be.setPosition(je)),p.backSky.value.copy(E.camera)}p.aim.value.copy(W).transpose().multiply(t.projectionMatrixInverse),p.up.value.copy(q),p.lift.value=m-1,p.ground_.value.setFromMatrix4(B),p.stormTime.value=u.ocean.value&&E?u.pulse.value-E.time:0,p.share.value=c||Math.min(.14,Math.max(.03,1-Math.exp(-s/.25))),p.fresh.value=i?1:0,p.steady.value=E&&E.turn.equals(t.matrixWorldInverse)&&Math.abs(w-E.lon)*6371<(m-1)*6371*.003?1:0;let Ie=u.windTravel.value;p.windStep.value.set(0,0,0),!u.close.value&&E&&p.windStep.value.copy(y(Ie.x-E.wind.x,Ie.y-E.wind.y,0)).multiplyScalar(.0705),this.last={lon:w,wind:Ie.clone(),turn:t.matrixWorldInverse.clone(),camera:te,eye:U,frame:B,kind:Be,R:m,time:u.pulse.value};let ae=(be,je)=>{let ie=1,xt=0;for(;be;)ie/=je,xt+=ie*(be%je),be=Math.floor(be/je);return xt};i&&(this.count=0);let tt=this.count++%Gs,dt=tt?ae(tt,2)-.5:0,he=tt?ae(tt,3)-.5:0;u.nudge.value.set(dt,he);let Fe=i||c||!u.close.value?1:Math.min(1,Math.sqrt(Math.min(this.share,this.most/(f.x*f.y)))),Se=Math.round(f.x*Fe),S=Math.round(f.y*Fe);p.grid.value.set(Se,S),u.sparse.value.set(Se/f.x,S/f.y),this.now.viewport.set(0,0,Se,S),this.now.scissor.set(0,0,Se,S),this.now.scissorTest=!0,t.projectionMatrix.elements[8]+=dt*2/Se,t.projectionMatrix.elements[9]+=he*2/S;let Ge=n.map(be=>be.visible),pe=o.overrideMaterial;for(let be of n)be.visible=!1;a.visible=!1,o.overrideMaterial=this.outline,e.autoClear=!1,e.setRenderTarget(this.now),e.clear(),this.cover.block(e),e.render(o,t),e.getContext().clearBufferfv(6144,0,[0,0,0,-1]),o.overrideMaterial=pe,n.forEach((be,je)=>{be.visible=Ge[je]}),a.visible=!0,this.box.quaternion.copy(a.quaternion),this.box.material=a.material,_a.run("ground and air",()=>e.render(this.view,t)),t.projectionMatrix.copy(Z),this.kept.reverse(),p.was.value=this.kept[1].texture,this.cover.on&&(this.page.geometry=this.cover.frame),e.setRenderTarget(this.kept[0]),_a.run("steadying",()=>e.render(this.flat,this.camera)),this.page.geometry=this.plain,this.cover.wipe(e),e.autoClear=g,e.setRenderTarget(d)}};var Ko=class{on=!1;wipes=0;key="";corners=new Float32Array(24);at=new rt(this.corners,3);uv=new rt(new Float32Array(16),2);frame=new oa;hole=new oa;front=new xe;lid;blank=new xe;camera=new pt;constructor(){this.frame.setAttribute("position",this.at),this.frame.setAttribute("uv",this.uv),this.frame.setIndex([0,1,2,3].flatMap(o=>{let t=(o+1)%4;return[o,t,t+4,o,t+4,o+4]})),this.hole.setAttribute("position",this.at),this.hole.setIndex([4,5,6,4,6,7]);let e=(o,t,a,n)=>{let s=new le(this.hole,new Ye({side:at,blending:ot,vertexShader:`void main(){gl_Position=vec4(position.xy,${t},1.);}`,fragmentShader:`void main(){gl_FragColor=vec4(${a});}`,...n}));return s.frustumCulled=!1,o.add(s),s};this.lid=e(this.front,"-1.","0.,0.,0.,1.",{depthFunc:Ur}).clone(),this.lid.renderOrder=-1e9,this.lid.matrixAutoUpdate=!1,e(this.blank,"0.","0.,0.,0.,-1.",{depthTest:!1,depthWrite:!1})}set(e,o=1,t=1,a=0){let n=e?e.flat().map(d=>d.toFixed(5)).join()+[o,t,a].join():"";if(n===this.key||(this.key=n,this.on=!1,!e))return;let s=e.reduce((d,g)=>d+g[0],0)/4,i=e.reduce((d,g)=>d+g[1],0)/4,c=Math.min(...e.map(d=>Math.abs(d[0]-s)))*o/2,u=Math.min(...e.map(d=>Math.abs(d[1]-i)))*t/2,p=1-a/Math.min(c,u);!(p>.5)||e.some(d=>Math.abs(d[0])>1||Math.abs(d[1])>1)||([[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([d,g],f)=>{let m=s+(e[f][0]-s)*p,l=i+(e[f][1]-i)*p;this.at.setXYZ(f,d,g,0),this.uv.setXY(f,d*.5+.5,g*.5+.5),this.at.setXYZ(f+4,m,l,0),this.uv.setXY(f+4,m*.5+.5,l*.5+.5)}),this.at.needsUpdate=this.uv.needsUpdate=!0,this.on=!0,this.wipes=2)}block(e){this.on&&e.render(this.front,this.camera)}wipe(e){this.on&&this.wipes>0&&e.render(this.blank,this.camera)}done(){this.on&&this.wipes>0&&this.wipes--}prepare(e){return Promise.all([this.front,this.blank].map(o=>e.compileAsync(o,this.camera)))}};var No=40030.17,br=3127,Wo=.5;function Ds(r){let e=0,o=()=>{let s=0,i=0,c;do c=r.charCodeAt(e++)-43,s|=(c&31)<<i,i+=5;while(c>31);return s>>>1^-(s&1)},t=[],a=0,n=0;for(;e<r.length;){let s=o(),i=s>>4,c=s&15;for(let u=0;u<i;u++){let p=a,d=n;a+=o(),n+=o(),u&&t.push(p*Wo,d*Wo,a*Wo,n*Wo,c)}}return t}function Ci(r,e){let o=Math.min(16384,r.capabilities.maxTextureSize),t=1280,a=8,n=o/a,s=No/o,i=Ds(e),c=i.length/5,u=Array.from({length:a},()=>[]);for(let L=0;L<c;L++){let R=L*5,z=Math.min(i[R],i[R+2])-3*s,P=Math.max(i[R],i[R+2])+3*s,B=No/a;for(let q=Math.floor(z/B);q<=Math.floor(P/B);q++){let U=(q%a+a)%a,W=(U-q)*B;u[U].push(i[R]+W,i[R+1],i[R+2]+W,i[R+3],i[R+4])}}let p=`uniform vec2 from;const float cell=${s.toFixed(8)};
float rowTall(float y){float k=1.+y*y/4e6;return ${(br/t).toFixed(8)}*k*sqrt(k);}`,d=new ma;d.setAttribute("position",new rt(new Float32Array([0,0,0,1,0,0,0,1,0,1,1,0]),3)),d.setIndex([0,1,2,2,1,3]);let g=new mt({glslVersion:ft,uniforms:{from:{value:new fe}},side:at,blending:ot,vertexShader:`precision highp float;in vec3 position;in vec4 line;in float kind;flat out vec4 go;flat out float what;${p}
void main(){
vec2 lo=min(line.xy,line.zw),hi=max(line.xy,line.zw);
float far_=max(abs(lo.y),abs(hi.y)),wide=2.4*rowTall(far_);
vec2 p=mix(lo-vec2(2.4*cell,wide),hi+vec2(2.4*cell,wide),position.xy);
go=line;what=kind;
gl_Position=vec4((p.x-from.x)/from.y*2.-1.,p.y/(${br.toFixed(1)}*sqrt(1.+p.y*p.y/4e6))*2.,0.,1.);
}`,fragmentShader:`precision highp float;flat in vec4 go;flat in float what;out vec4 color;${p}
void main(){
float f=(gl_FragCoord.y/${t}.-.5)*${br.toFixed(1)};
vec2 p=vec2(from.x+gl_FragCoord.x*cell,f/sqrt(1.-f*f/4e6)),d=go.zw-go.xy;
vec2 off=go.xy+d*clamp(dot(p-go.xy,d)/max(1e-6,dot(d,d)),0.,1.)-p,range=2.25*vec2(cell,rowTall(p.y));
vec2 share=off/range;
if(max(abs(share.x),abs(share.y))>1.)discard;
color=vec4(share*.5+.5,mod(atan(d.y,d.x)/3.14159265+1.,1.),(what*15.+20.)/255.);
gl_FragDepth=clamp(length(share)*.69-what*.0004+.01,0.,1.);
}`}),f=new le(d,g),m=new xe,l=new pt;f.frustumCulled=!1,m.add(f);let h=new Re(n,t,{minFilter:Ue,magFilter:Ue}),w=new Re(o,t,{depthBuffer:!1,minFilter:Ue,magFilter:Ue,wrapS:Je}),_=new mt({glslVersion:ft,uniforms:{s:{value:h.texture},x:{value:0}},depthTest:!1,depthWrite:!1,blending:ot,vertexShader:"precision highp float;void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}",fragmentShader:"precision highp float;uniform sampler2D s;uniform float x;out vec4 color;void main(){color=texelFetch(s,ivec2(gl_FragCoord.xy)-ivec2(int(x),0),0);}"}),A=new oa;A.setAttribute("position",new rt(new Float32Array(9),3));let y=new xe,x=new le(A,_);x.frustumCulled=!1,y.add(x);let b=r.getRenderTarget(),F=r.getClearColor(new Dt),M=r.getClearAlpha(),T=r.autoClear;return r.setClearColor(0,0),r.autoClear=!1,u.forEach((L,R)=>{let z=L.length/5,P=new Float32Array(z*4),B=new Float32Array(z);for(let q=0;q<z;q++)P.set(L.slice(q*5,q*5+4),q*4),B[q]=L[q*5+4];d.setAttribute("line",new Xt(P,4)),d.setAttribute("kind",new Xt(B,1)),d.instanceCount=z,g.uniforms.from.value.set(R*No/a,No/a),r.setRenderTarget(h),r.clear(),z&&r.render(m,l),_.uniforms.x.value=R*n,w.viewport.set(R*n,0,n,t),w.scissor.set(R*n,0,n,t),w.scissorTest=!0,r.setRenderTarget(w),r.render(y,l)}),r.setRenderTarget(b),r.setClearColor(F,M),r.autoClear=T,h.dispose(),d.dispose(),A.dispose(),g.dispose(),_.dispose(),w.texture}var Us="alps-parent.png",Ks="alps-child.avif",Ns="alps-day.avif",Ws="alps-cover.avif",Is="alps-water.avif",js="alps-ice.avif",Hs="tempests.avif",Qs="lap-day.avif",Ys="lap-height.avif",Xs="lap-cover.avif",Zs="lap-night.avif",Js="lap-water.avif",$s="veils.avif",Aa={lon:10.5,lat:46.5,halfX:480,halfY:300,width:4096,height:2560},Bi="out vec2 st;void main(){st=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(st*2.-1.,0.,1.);}",jo=()=>Ei(Hs,!1),Ho=()=>Ei($s,!0);async function Ei(r,e){let o=new Ra(await da(r));return o.flipY=!1,o.minFilter=e?Pe:J,o.magFilter=J,o.generateMipmaps=e,o.needsUpdate=!0,o}var wo=Math.PI/180,qi=(r,e)=>new D(Math.cos(e*wo)*Math.cos(r*wo),Math.cos(e*wo)*Math.sin(r*wo),Math.sin(e*wo)),Io=qi(10,44.7),en=Io.clone().cross(qi(85,26.5)).normalize(),Ri=en.clone().cross(Io);function eo(r){let e=Io.clone().multiplyScalar(Math.cos(r)).addScaledVector(Ri,Math.sin(r)),o=Math.atan2(e.y,e.x),t=Math.asin(e.z),a=Ri.clone().multiplyScalar(Math.cos(r)).addScaledVector(Io,-Math.sin(r));return{lon:o,lat:t,bearing:Math.atan2(a.z/Math.cos(t),-Math.sin(o)*a.x+Math.cos(o)*a.y)}}async function Vi(r){let e=r.capabilities.maxTextureSize,o=async h=>{let w=await da(h),_=w;w.width>e&&(_=document.createElement("canvas"),_.width=e,_.height=Math.round(w.height*e/w.width),_.getContext("2d").drawImage(w,0,0,_.width,_.height));let A=new Ra(_);return A.flipY=!1,A.minFilter=A.magFilter=J,A.generateMipmaps=!1,A.wrapS=Je,A.needsUpdate=!0,{t:A,w:_.width,h:_.height}},[t,a,n,s,i]=await Promise.all([Qs,Ys,Xs,Zs,Js].map(o)),c=new pt,u=new xe,p=new oa;p.setAttribute("position",new rt(new Float32Array(9),3));let d=(h,w,_,A,y,x)=>{let b=new Re(h,w,{format:_,type:A,depthBuffer:!1,generateMipmaps:!0,minFilter:Pe,magFilter:J,anisotropy:8,wrapS:Je}),F=new mt({glslVersion:ft,uniforms:y,vertexShader:Bi,fragmentShader:`precision highp float;precision highp int;
in vec2 st;out vec4 color;
`+x,depthTest:!1,depthWrite:!1,blending:ot}),M=new le(p,F);M.frustumCulled=!1,u.add(M);let T=r.getRenderTarget();return r.setRenderTarget(b),r.render(u,c),r.setRenderTarget(T),u.remove(M),F.dispose(),b.texture},g=d(a.w,a.h,_t,$e,{p:{value:a.t}},`uniform sampler2D p;
float h(int x,int y){ivec2 n=textureSize(p,0),i=ivec2(gl_FragCoord.xy)+ivec2(x,y);float v=texelFetch(p,ivec2((i.x+n.x)%n.x,clamp(i.y,0,n.y-1)),0).r;v=max(0.,v*1.02-.02);return v*v*8.9;}
void main(){
float a=h(-1,-1),b=h(1,-1),c=h(-1,1),d=h(1,1);
float f=(st.y-.5)*3127.,k=1.-f*f/4e6,cell=40030.17/float(textureSize(p,0).x),tall=3127./float(textureSize(p,0).y)/(k*sqrt(k));
color=vec4((2.*(h(1,0)-h(-1,0))+b+d-a-c)/(8.*cell),(2.*(h(0,1)-h(0,-1))+c+d-a-b)/(8.*tall),h(0,0),0.);
}`),f=d(t.w,t.h,_t,Xa,{d:{value:t.t},w:{value:i.t}},"uniform sampler2D d,w;void main(){color=vec4(texture(d,st).rgb,texture(w,st).r);}"),m=d(n.w,n.h/2,_t,Xa,{k:{value:n.t}},"uniform sampler2D k;void main(){float y=clamp(st.y,.001,.999)*.5;color=vec4(texture(k,vec2(st.x,y+.5)).rgb,texture(k,vec2(st.x,y)).r);}"),l=d(s.w,s.h,Yt,Xa,{n:{value:s.t}},"uniform sampler2D n;void main(){color=vec4(max(0.,texture(n,st).r*1.02-.02));}");for(let h of[t,a,n,s,i])h.t.dispose();return p.dispose(),{high:g,ground:f,land:m,lights:l,streams:Ci(r,new TextDecoder().decode(await Bo("rivers.txt")))}}async function Gi(r){let e=async _=>{let A=new Ra(await da(_));return A.flipY=!1,A.minFilter=A.magFilter=J,A.generateMipmaps=!1,A.needsUpdate=!0,A},[o,t,a,n,s,i]=await Promise.all([Us,Ks,Ns,Ws,Is,js].map(e));if(o.minFilter=o.magFilter=Ue,!r.extensions.has("EXT_color_buffer_float")&&!r.extensions.has("EXT_color_buffer_half_float"))throw Error("Cannot build heights on this GPU");let c=new pt,u=new xe,p=[],d=new oa;d.setAttribute("position",new rt(new Float32Array(9),3));function g(_,A,y,x){let b=new Re(Aa.width,Aa.height,{format:_,type:A,depthBuffer:!1,generateMipmaps:!0,minFilter:Pe,magFilter:J,anisotropy:8}),F=new mt({glslVersion:ft,uniforms:y,vertexShader:Bi,fragmentShader:`precision highp float;precision highp int;
in vec2 st;out vec4 color;
`+x,depthTest:!1,depthWrite:!1,blending:ot}),M=new le(d,F);M.frustumCulled=!1,u.add(M);let T=r.getRenderTarget();return r.setRenderTarget(b),r.render(u,c),r.setRenderTarget(T),u.remove(M),F.dispose(),p.push(b),b.texture}let f=g(Yt,$e,{p:{value:o},c:{value:t}},`uniform sampler2D p,c;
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
}`),m=(Aa.halfX*2/Aa.width).toFixed(8),l=g(_t,$e,{high:{value:f}},`uniform sampler2D high;
float h(int x,int y){return texelFetch(high,clamp(ivec2(gl_FragCoord.xy)+ivec2(x,y),ivec2(0),textureSize(high,0)-1),0).r;}
void main(){
float a=h(-1,-1),b=h(1,-1),c=h(-1,1),d=h(1,1);
color=vec4(2.*(h(1,0)-h(-1,0))+b+d-a-c,2.*(h(0,1)-h(0,-1))+c+d-a-b,0.,0.)/(8.*${m});
color.b=h(0,0);
}`),h=g(_t,Xa,{d:{value:a},w:{value:s}},"uniform sampler2D d,w;void main(){color=vec4(texture(d,st).rgb,texture(w,st).r);}"),w=g(_t,Xa,{k:{value:n},i:{value:i}},"uniform sampler2D k,i;void main(){color=vec4(texture(k,st).rgb,texture(i,st).r);}");for(let _ of[o,t,a,n,s,i])_.dispose();return p[0].dispose(),d.dispose(),{high:l,ground:h,land:w}}var tn="clouds.avif",an="regimes.avif";async function Oi(r,e,o){let t=new Ra(await da(r));t.flipY=!1,o&&(t.format=Yt),t.wrapS=Je,t.minFilter=Pe,t.anisotropy=4,t.needsUpdate=!0,e.value.dispose(),e.value=t}async function Di(r,e){await Promise.all([Oi(tn,r,!0),Oi(an,e,!1)])}function Ui(){let t=new Uint8ClampedArray(1048576),a=90823,n=()=>(a=Math.imul(a,1664525)+1013904223>>>0)/4294967296;function s(x){let b=Float32Array.from({length:x*x},n),F=new Float32Array(262144),M=new Int32Array(512),T=new Int32Array(512),L=new Float32Array(512);for(let R=0;R<512;R++){let z=R*x/512,P=z-Math.floor(z);M[R]=Math.floor(z),T[R]=(M[R]+1)%x,L[R]=P*P*(3-2*P)}for(let R=0,z=0;R<512;R++){let P=M[R]*x,B=T[R]*x,q=L[R];for(let U=0;U<512;U++,z++){let W=M[U],Z=T[U],te=L[U];F[z]=(b[P+W]*(1-te)+b[P+Z]*te)*(1-q)+(b[B+W]*(1-te)+b[B+Z]*te)*q}}return F}let i=0,c=0;function u(x){let b=Float32Array.from({length:x*x*2},()=>.12+.76*n()),F=x/512;return(M,T)=>{let L=M*F,R=T*F,z=Math.floor(L),P=Math.floor(R);i=c=81;for(let B=P-1;B<=P+1;B++){let q=(B%x+x)%x*x;for(let U=z-1;U<=z+1;U++){let W=(q+(U%x+x)%x)*2,Z=U+b[W]-L,te=B+b[W+1]-R,Be=Z*Z+te*te;Be<i?(c=i,i=Be):Be<c&&(c=Be)}}i=Math.sqrt(i),c=Math.sqrt(c)}}let p=(x,b,F)=>(F=(F-x)/(b-x),F=F<0?0:F>1?1:F,F*F*(3-2*F)),d=u(27),g=u(18),f=s(7),m=s(6),l=s(31),h=s(73),w=s(5),_=s(9),A=new Float32Array(262144);for(let x=0;x<120;x++){let b=n()*512,F=n()*512,M=5+34*n()**3.2;for(let T=0;T<26;T++){let L=Math.sqrt(T/26)*M,R=T*2.4+n(),z=b+L*Math.cos(R),P=F+L*Math.sin(R),B=M*(.55-.36*T/26)*(.55+.8*n()),q=(1-.6*T/26)*(.55+.45*Math.min(1,M/18))*(.75+.25*n());for(let U=Math.ceil(P-B);U<=P+B;U++)for(let W=Math.ceil(z-B);W<=z+B;W++){let Z=1-((W-z)**2+(U-P)**2)/(B*B);if(Z<=0)continue;let te=(U&511)*512+(W&511),Be=q*Math.sqrt(Z);Be>A[te]&&(A[te]=Be)}}}for(let x=0,b=0;x<512;x++)for(let F=0;F<512;F++,b++){let M=F*512+x,T=F+34*(f[b]-.5)+15*(l[b]-.5)+7*(h[b]-.5),L=x+34*(m[b]-.5)+15*(l[M]-.5)+7*(h[M]-.5);d(T,L),t[b*4]=255*Math.sqrt(p(-.06,.62,c-i))*(1-.38*i)*(.72+.4*m[M]),g(T,L),t[b*4+1]=255*(1-p(0,.26+.42*l[b],c-i))*(.25+1.1*l[M])*(.6+.6*h[b])*p(.12,.6,w[M]+.12);let R=x*Math.PI*2*34/512+5.2*(f[b]-.5)+3*(_[b]-.5);t[b*4+2]=127.5+127.5*Math.sin(R)*p(.28,.66,w[b]),t[b*4+3]=255*A[b]}let y=new De(new Uint8Array(t.buffer),512,512);return y.wrapS=y.wrapT=Je,y.minFilter=Pe,y.magFilter=J,y.anisotropy=4,y.generateMipmaps=!0,y.needsUpdate=!0,y}function Ki(){let t=53971,a=()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296;function n(u,p,d){let g=new Float32Array(262144),f=1;for(let m=0,l=u;m<p;m++,l*=2,f*=.54){let h=Float32Array.from({length:l*l},a),w=new Int32Array(512),_=new Int32Array(512),A=new Float32Array(512);for(let y=0;y<512;y++){let x=y*l/512,b=x-Math.floor(x);w[y]=Math.floor(x),_[y]=(w[y]+1)%l,A[y]=b*b*b*(b*(b*6-15)+10)}for(let y=0,x=0;y<512;y++){let b=w[y]*l,F=_[y]*l,M=A[y];for(let T=0;T<512;T++,x++){let L=w[T],R=_[T],z=A[T],P=(h[b+L]*(1-z)+h[b+R]*z)*(1-M)+(h[F+L]*(1-z)+h[F+R]*z)*M;g[x]+=f*(d?1-Math.abs(2*P-1):P)}}}return g}let s=new Float32Array(262144);for(let[u,p,d]of[[520,30,1],[2300,13,.62],[9e3,6,.36]]){let g=new Float32Array(262144);for(let f=0;f<u;f++){let m=p*(.45+.75*a()),l=a()*512,h=a()*512,w=.5+.5*a(),_=1/(m*m);for(let A=Math.ceil(h-m);A<=h+m;A++)for(let y=Math.ceil(l-m);y<=l+m;y++){let x=1-((y-l)**2+(A-h)**2)*_;if(x<=0)continue;let b=(A&511)*512+(y&511),F=w*Math.sqrt(x);F>g[b]&&(g[b]=F)}}for(let f=0;f<262144;f++)s[f]+=d*g[f]}let i=new Uint8Array(262144*4);[n(8,6,!1),s,n(6,6,!0),n(5,6,!1)].forEach((u,p)=>{let d=0,g=0;for(let m of u)d+=m,g+=m*m;d/=262144;let f=255*.17/Math.sqrt(g/262144-d*d);for(let m=0;m<262144;m++)i[m*4+p]=Math.max(0,Math.min(255,127.5+(u[m]-d)*f))});let c=new De(i,512,512);return c.wrapS=c.wrapT=Je,c.minFilter=Pe,c.magFilter=J,c.anisotropy=4,c.generateMipmaps=!0,c.needsUpdate=!0,c}var Ni=`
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
`;function on(){let r=document.createElement("canvas");r.width=4096,r.height=2048;let e=r.getContext("2d",{alpha:!1}),o=0;function t(){let n=0,s=0,i;do i=xr.charCodeAt(o++)-43,n|=(i&31)<<s,s+=5;while(i>31);return n>>>1^-(n&1)}for(e.fillStyle="white",e.beginPath();o<xr.length;){let n=t(),s=0,i=0;for(let c=0;c<n;c++){s+=t(),i+=t();let u=2048+s*4096/(360*32),p=1024-i*4096/(360*32);c?e.lineTo(u,p):e.moveTo(u,p)}e.closePath()}e.fill("evenodd");let a=new Po(r);return a.wrapS=Je,a}var Wi=hr+`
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
${ci}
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
${Ni}
${hi}
${ui}
${xi}
${gi}
`,rn=Wi+Li+`
uniform vec4 eyes[2];
${Do}${wi}#ifndef LAP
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
}`;function Ii(r){let e=new De(new Uint8Array(16384),128,128,Yt);e.magFilter=e.minFilter=J;let o=()=>{let T=new De(new Uint8Array(4),1,1);return T.needsUpdate=!0,{value:T}},t=o(),a=o(),n=mi(()=>Di(t,a)),s=()=>{let T=new De(new Uint8Array(4),1,1);return T.needsUpdate=!0,{value:T}},i=Math.PI/180,c={close:{value:0},ocean:{value:0},lap:{value:0},lane:{value:0},bearing:{value:0},rise3d:{value:1.35},high:s(),groundmap:s(),landmap:s(),patchAt:{value:new we(Aa.lon*i,Aa.lat*i,Aa.halfX,Aa.halfY)},...n.uniforms,deck:t,regimes:a,detail:{value:Ki()},curtain:{value:di()},lampmap:{value:pi()},tone:{value:new D(.45,0,0)},aurora:{value:new fe(.6,0)},winter:{value:0},forms:{value:Ui()},front:{value:new fe},storm:{value:new we},transmittance:{value:li()},lamps:{value:1},sun:{value:new D},windTravel:{value:new fe},solar:{value:0},origin:{value:new fe},elevation:{value:e},R:{value:1.165},lattice:{value:r},dimmer:{value:1},opacity:{value:1},coast:{value:null},region:{value:new fe(.228,.549)}},u=`
varying vec3 ray;
void main(){
ray=position;
gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
ray=transpose(mat3(modelMatrix))*position;
gl_Position.z=gl_Position.w*.999999;
}`,p={high:s(),groundmap:s(),landmap:s(),lights:s(),streams:s(),projection:{value:new we(0,34,1,1)}},d=new Ko,g=new Oo(c,Wi,u,p,d),f=new Uo(c,Do,d),m={};for(let T of wr)m[T]=new Ye({uniforms:T==="lap"?Object.assign({},c,p):c,side:To,depthWrite:!1,vertexShader:u,fragmentShader:Go(rn,T)});let l=new le(new Ja(2,2,2),m.map),h=()=>{l.material=m[c.close.value<.5?"map":c.lap.value?"lap":c.ocean.value>.5?"sea":"alps"]},w=(T,L,R)=>Promise.all([d.prepare(T),f.prepare(T,L,m[R]),R==="map"?void 0:g.prepare(T,R)]).then(()=>!0,()=>!0),_=(T,L)=>{let R=new xe;for(let z of wr)if(m[z]!==l.material){let P=new le(l.geometry,m[z]);P.frustumCulled=!1,R.add(P)}T.compileAsync(R,L).catch(()=>{}),g.warm(T)};l.frustumCulled=!1,l.renderOrder=2;let A,y=()=>jo().then(T=>{g.uniforms.tempests.value=T}).catch(T=>console.warn("Hurricane map unavailable",T)),x=()=>Ho().then(T=>{g.uniforms.veilmap.value=T}).catch(T=>{g.uniforms.veils.value=0,console.warn("Cirrus unavailable",T)}),b=T=>A??=Promise.all([Gi(T),y(),x()]).then(([L])=>{c.high.value=L.high,c.groundmap.value=L.ground,c.landmap.value=L.land,c.close.value=1}).catch(L=>console.warn("Close-up maps unavailable",L)),F;return Object.assign(l,{geography:n,zoom:b,circle:T=>F??=Vi(T).then(L=>(p.high.value=L.high,p.groundmap.value=L.ground,p.landmap.value=L.land,p.lights.value=L.lights,p.streams.value=L.streams,!0)),sky:g,steady:f,cover:d,prepare:w,dress:h,warm:_,fallback:()=>{c.coast.value??=on()}})}var Qo=34,yr=62,sn=`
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
km=position.xy*${yr.toFixed(1)};
vec2 at=(heart.xy-skyBox.xy)/skyBox.zw*.5+.5;
float storm=textureLod(weather,at,2.5).a;
power=heart.z*(sea>.5?smoothstep(.80,.95,storm):smoothstep(.10,.35,storm)*(.30+.70*smoothstep(.49,.60,storm)));
vec3 n=onGlobe(heart.xy);
power*=1.-smoothstep(-.10,.05,dot(n,normalize(sunPatch.xyz)));
gl_Position=vec4(2.,2.,2.,1.);
if(power<.01||min(at.x,at.y)<.02||max(at.x,at.y)>.98||dot(n,eyeAt)<1.)return;
gl_Position=toPicture*vec4(onGlobe(heart.xy+km)*(1.+10.6/6371.),1.);
}`,nn=`
precision highp float;
uniform sampler2D sheet,earth;
uniform float dimmer;
varying vec2 km;
varying float power;
void main(){
ivec2 px=ivec2(gl_FragCoord.xy);
vec4 seen=texelFetch(earth,px,0);
if(seen.a<0.)discard;
float cloud=clamp(texelFetch(sheet,px,0).a,0.,1.),r=dot(km,km),rim=1.-smoothstep(.55,1.,r/${(yr*yr).toFixed(1)});
float relief=clamp(dot(seen.rgb,vec3(.3,.5,.2))/(.012+.085*cloud),.40,1.75);
vec3 glow=vec3(.80,.87,1.06)*(1.0*exp(-r/70.)+.34*exp(-r/430.))+vec3(.17,.09,.36)*exp(-r/900.);
gl_FragColor=vec4(min(vec3(.97),glow*power*rim*dimmer*(cloud*relief+.05)),1.);
}`,ji=256,to=(r,e,o)=>{let t=Math.imul(r,374761393)^Math.imul(e,668265263)^Math.imul(o,1274126177);return t=Math.imul(t^t>>>13,1103515245),t=Math.imul(t^t>>>15,2246822519),((t^t>>>16)>>>0)/4294967296},Yo=class{constructor(e,o){this.sky=e;let t=new At(2,2),a=this.shape,n=e.uniforms;a.index=t.index,a.setAttribute("position",t.getAttribute("position")),a.setAttribute("heart",this.heart),this.heart.setUsage(Ao),this.material=new Ye({vertexShader:sn,fragmentShader:nn,side:at,depthTest:!1,depthWrite:!1,blending:Ka,blendSrc:Ma,blendDst:Mo,uniforms:{weather:n.weather,skyBox:n.skyBox,sunPatch:n.sunPatch,eyeAt:n.eyeAt,sheet:n.sheet,toPicture:{value:e.place},lane:{value:0},sea:{value:0},earth:{value:null},dimmer:o}});let s=new le(a,this.material);s.frustumCulled=!1,this.scene.add(s)}sky;heart=new Xt(new Float32Array(ji*3),3);shape=new ma;material;scene=new xe;camera=new pt;ready=!1;prepare(e){e.compileAsync(this.scene,this.camera).catch(()=>{}).then(()=>{this.ready=!0})}draw(e,o,t){let a=this.sky.uniforms,n=a.sunPatch.value,s=a.sunShip.value,i=a.breeze.value;if(!this.ready||a.opacity.value<=0||!a.skyMix.value.z&&!a.ocean.value||n.z>.12)return;let c=Math.floor((s.x-i.x)/Qo),u=Math.floor((s.y-i.y)/Qo),p=19,d=this.heart.array,g=0;for(let l=u-p;l<=u+p;l++)for(let h=c-p;h<=c+p&&g<ji;h++){let w=t*.5+to(h,l,-1)*19,_=Math.floor(w),A=w-_;if(A>.45||to(h,l,_*4)<.52)continue;let y=.17+.1*to(h,l,_*4+1),x=Math.exp(-26*A)+(A>.09?.8*Math.exp(-30*(A-.09)):0)+(A>y?Math.exp(-17*(A-y)):0);x<.02||(d[g*3]=(h+.2+.6*to(h,l,_*4+2))*Qo+i.x,d[g*3+1]=(l+.2+.6*to(h,l,_*4+3))*Qo+i.y,d[g*3+2]=x*(.55+.9*to(l,h,_)),g++)}if(!g)return;this.shape.instanceCount=g,this.heart.needsUpdate=!0;let f=this.material.uniforms,m=e.autoClear;f.toPicture.value=this.sky.place,f.lane.value=a.lap.value?a.lane.value:-1e9,f.sea.value=a.ocean.value,f.earth.value=o,e.autoClear=!1,e.render(this.scene,this.camera),e.autoClear=m}};var Tr=[[29.475,3.76,1.67,25.2],[84.83,.12,1,25.2],[19.275,4.025,1.67,23],[40.77,3.275,1.699,23],[12.75,5.705,1,18],[0,4.5,1,17.1],[-14.495,1.18,1.603,17],[40.77,6.065,1.658,20],[-20.385,.19,1,20],[437.065,3.22,1.717,20],[-39.73,5,1,20]],Hi=[[35.98738,1.21638,1.54,23.716],[11.69718,9.9957,1,17.996],[13.08714,5.12622,1.772,12.364],[-22.63294,1.76924,1.617,9.812],[71.05802,.8184,1,9.152],[0,2.27766,1,8.756],[-9.58584,2.43254,1.617,8.184],[-11.28864,.11506,1,9.152],[-166.7765,3.09606,1.713,10.648],[-7.5911,1.32682,1.805,11.44],[-16.7662,3.98068,1,12.276],[-7.70286,1.21638,1.617,13.42],[-11.97328,26,1,17.996]],Ea=(r,e,o)=>new D(r,e,o),Na=(r,e,o,t)=>new we(r,e,o,t),Qi={photo:{glass:Hi,stop:.42,zoom:.62,blades:9,round:.1,coat:[520,610,470,560,640,500,590,450,660,530,600,480],coated:.3,ghosts:.24,level:.56,star:1,starSize:.95,turn:.21,rough:.05,glow:Na(3.2,.03,.2,.2),tint:Ea(1,.985,1.02),veil:.01,streak:0,squeeze:1,ring:0,dust:.5},cinema:{glass:Tr,stop:.62,zoom:1,blades:8,round:.3,coat:[590,470,640,520,450,560,610,490,660,540],coated:.45,ghosts:.2,level:.58,star:1.15,starSize:.8,turn:.39,rough:.012,glow:Na(2.8,.027,.26,.22),tint:Ea(1,.97,.93),veil:.022,streak:.1,squeeze:1,ring:.12,dust:.25},wide:{glass:Hi,stop:.7,zoom:.62,blades:11,round:.62,coat:[640,600,670,580,650,690,620,560,660,630,600,680],coated:.55,ghosts:.46,level:.55,star:.22,starSize:.6,turn:.1,rough:.01,glow:Na(2.8,.026,.22,.2),tint:Ea(.93,.98,1.06),veil:.016,streak:1,squeeze:.52,ring:0,dust:.1},seventies:{glass:Tr,stop:.8,zoom:1.15,blades:6,round:.05,coat:[430,470,410,700,450,480,720,430,460,690],coated:.95,ghosts:.2,level:.5,star:.8,starSize:.85,turn:.52,rough:.006,glow:Na(2.8,.032,.4,.34),tint:Ea(1.06,.93,.76),veil:.05,streak:0,squeeze:1,ring:.62,dust:.35},eye:{glass:Tr,stop:1,zoom:1,blades:40,round:1,coat:[550],coated:0,ghosts:0,level:1,star:1,starSize:.66,turn:0,rough:.03,glow:Na(3,.022,.3,.13),tint:Ea(1,.98,.95),veil:.012,streak:0,squeeze:1,ring:.3,dust:0}};function Mr(r,e,o,t,a=-1,n=-1){let[s,i]=t,c=[0,0],u=d=>d?e[d-1]:1,p=(d,g)=>{for(let f=d;f<g;f++){let[m,l]=r[f];m?i=(u(f)*i-(e[f]-u(f))*s/m)/e[f]:c=[s,i],f<r.length-1&&(s+=i*l)}};if(a<0)p(0,r.length);else{p(0,a),i+=2*s/r[a][0];for(let d=a-1;d>n;d--){s+=i*r[d][1];let g=r[d][0];g&&(i=(e[d]*i+(u(d)-e[d])*s/g)/u(d))}s+=i*r[n][1],i-=2*s/r[n][0],s+=i*r[n][1],p(n+1,r.length)}return{stop:c,film:[s+i*o,i]}}function Yi(r,e,o,t,a){if(r>1&&e>1)return((r-e)/(r+e))**2;let n=Math.max(1.38,Math.sqrt(r*e)),s=(r-n)/(r+n),i=(n-e)/(n+e),c=2*s*i*Math.cos(Math.PI*t/o);return a*(s*s+i*i+c)/(1+s*s*i*i+c)}function ln(r){let e=[615,540,460],o=[-.42,0,.62],t=r.glass,a=t.findIndex(l=>!l[0]),n=[],s=o.map(l=>t.map(([,,h])=>h>1?h+l*(h-1)/Math.min(64,Math.max(25,64-(h-1.5)*110)):1)),[i,c]=Mr(t,s[1],0,[1,0]).film,u=-i/c,p=-1/c,d=t[0][3]/2,g=t[a][3]/2*r.stop;for(let l=0;l<t.length;l++)for(let h=l+1;h<t.length;h++){if(l<a!=h<a||l===a||h===a)continue;let w={place:[],size:[],aPlace:[],aSize:[],colour:[],power:0};e.forEach((_,A)=>{let y=s[A],x=L=>L?y[L-1]:1,b=Mr(t,y,u,[1,0],h,l),F=Mr(t,y,u,[0,1],h,l),M=b.film[0],T=b.stop[0];w.place.push(F.film[0]/p),w.size.push(Math.abs(M)*d/p*r.zoom),w.aPlace.push((F.film[0]-M*F.stop[0]/T)/p),w.aSize.push(Math.abs(M/T)*g/p*r.zoom),w.colour.push(Yi(x(h),y[h],_,r.coat[h%r.coat.length],r.coated)*Yi(y[l],x(l),_,r.coat[l%r.coat.length],r.coated)/Math.max(.02,M*M))}),w.power=Math.max(...w.colour),w.aSize[1]<2.6&&w.aSize.every(isFinite)&&n.push(w)}n.sort((l,h)=>h.power-l.power);let f=n[Math.min(n.length-1,3)]?.power||1,m=[0,1,2].map(l=>n.reduce((h,w)=>h+w.colour[l]/w.power,0)/n.length);for(let l of n)l.colour=l.colour.map((h,w)=>h*(m[0]+m[1]+m[2])/3/m[w]);for(let l of n){let h=Math.min(1.5,(l.power/f)**r.level)/l.power;l.colour=l.colour.map(w=>w*h*r.ghosts)}return n}var cn="varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fn=`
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
}`,mn=`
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
}`,dn=`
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
}`,un=`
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
}`,hn=`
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
}`,pn=`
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
}`,vn=`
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
}`,xn=`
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
}`,kr=54,La=48,Xi=48,Zi=.0083,Ji=.0098,Xo=class{probe=new Re(Xi,Xi,{generateMipmaps:!1,minFilter:J,magFilter:J});seen=new Re(2,1,{type:$e,depthBuffer:!1,minFilter:Ue,magFilter:Ue});star=new Re(1024,1024,{type:$e,depthBuffer:!1,generateMipmaps:!1,minFilter:J,magFilter:J});lens=new Re(4,4,{type:$e,depthBuffer:!1,minFilter:J,magFilter:J});eye=new Ro(2*Math.atan(Ji)*180/Math.PI,1,.025,90);solid=new Ye({side:at,fragmentShader:"void main(){gl_FragColor=vec4(0.,0.,0.,1.);}",vertexShader:`attribute vec3 offset;void main(){vec4 p=vec4(position+offset,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
gl_Position=projectionMatrix*viewMatrix*modelMatrix*p;}`});u={probe:{value:this.probe.texture},seen:{value:this.seen.texture},star:{value:this.star.texture},lens:{value:this.lens.texture},aim:{value:new Lo},up:{value:new D},R:{value:1.1},reach:{value:Ji},disc:{value:Zi},view_:{value:new re},sun:{value:new fe},power:{value:1},squeeze:{value:1},blades:{value:9},round_:{value:0},turn_:{value:0},dust:{value:0},burst:{value:1},gain:{value:0},glow:{value:Na(0,1,0,1)},tint:{value:Ea(1,1,1)},veil:{value:0},streak:{value:0},ring:{value:0},edge:{value:Array.from({length:kr},()=>Na(0,0,0,0))},edges:{value:0},speck:{value:Array.from({length:48},()=>Ea(0,0,0))},specks:{value:0},keep:{value:0},parts:{value:1},colour:{value:Ea(1,1,1)},scale:{value:1},slip:{value:new fe}};page;flatScene=new xe;lensScene=new xe;camera=new pt;ghosts;seenPass;starPass;overPass;name="off";baked=0;clearing=new Dt;strength=1;constructor(){let e=(s,i={})=>new Ye({uniforms:this.u,vertexShader:cn,fragmentShader:s,depthTest:!1,depthWrite:!1,blending:ot,...i}),o={blending:Ka,blendSrc:Ma,blendDst:Ma};this.solid.defaultAttributeValues={...this.solid.defaultAttributeValues,offset:[0,0,0]},this.seenPass=e(fn),this.starPass=e(mn.replace("MOST",String(kr)),o),this.overPass=e(xn,{vertexShader:vn,blending:Ka,blendSrc:Ma,blendDst:Mo});let t=new At(2,2);this.page=new le(t,this.seenPass),this.page.frustumCulled=!1,this.flatScene.add(this.page);let a=new ma;a.index=t.index,a.setAttribute("position",t.getAttribute("position")),this.ghosts=new le(a,e(un,{vertexShader:dn,...o})),this.ghosts.frustumCulled=!1;let n=new le(t,e(pn,{vertexShader:hn,...o}));n.frustumCulled=!1,this.lensScene.add(this.ghosts,n)}state="new";prepare(e,o=()=>{}){if(this.state!=="new")return;this.state="busy";let t=e.getRenderTarget(),a=new xe,n=[];for(let i of[this.seenPass,this.starPass]){let c=new le(this.page.geometry,i);c.frustumCulled=!1,a.add(c)}e.setRenderTarget(this.lens),n.push(e.compileAsync(a,this.camera),e.compileAsync(this.lensScene,this.camera)),e.setRenderTarget(t);let s=new xe;s.add(new le(this.page.geometry,this.overPass)),n.push(e.compileAsync(s,this.camera)),Promise.all(n).catch(()=>{}).then(()=>{this.state="ready",o()})}get ready(){return this.state==="ready"}get done(){return this.name==="off"||this.baked>=La}choose(e){if(e===this.name||(this.name=e,e==="off"))return;let o=Qi[e],t=this.u;this.baked=0,t.squeeze.value=o.squeeze,t.blades.value=o.blades,t.round_.value=o.round,t.turn_.value=o.turn,t.dust.value=o.dust,t.burst.value=o.starSize,t.glow.value.copy(o.glow),t.tint.value.copy(o.tint),t.veil.value=o.veil,t.streak.value=o.streak,t.ring.value=o.ring;let a=o.ghosts?ln(o):[],n=this.ghosts.geometry;for(let g of["place","size","aPlace","aSize"])n.setAttribute(g,new Xt(new Float32Array(a.flatMap(f=>f[g])),3));n.setAttribute("tint",new Xt(new Float32Array(a.flatMap(g=>g.colour)),3)),n.instanceCount=a.length,this.ghosts.visible=a.length>0;let s=7,i=()=>(s=s*16807%2147483647)/2147483647-.5,c=o.round<.99&&o.blades*3<=kr?3:1,u=o.blades*c,p=[],d=Array.from({length:o.blades},()=>[1+i()*o.rough*2,i()*o.rough*2]);for(let g=0;g<o.blades;g++){let[f,m]=d[g],[l,h]=d[(g+1)%o.blades],w=2*Math.PI/o.blades,_=o.turn+g*w+m,A=o.turn+(g+1)*w+h;for(let y=0;y<c;y++){let x=y/c,b=(1-x)*f*Math.cos(_)+x*l*Math.cos(A),F=(1-x)*f*Math.sin(_)+x*l*Math.sin(A),M=Math.hypot(b,F),T=1+(1/M-1)*o.round*.35;p.push([b*T,F*T])}}p.forEach(([g,f],m)=>{let[l,h]=p[(m+1)%u];t.edge.value[m].set(g,f,l,h)}),t.edges.value=u,t.parts.value=c,t.keep.value=e==="eye"?1:.35,t.specks.value=e==="eye"?1:e==="photo"?.16:0,t.speck.value.forEach(g=>{let f=Math.sqrt(i()+.5)*.94,m=i()*2*Math.PI;g.set(f*Math.cos(m),f*Math.sin(m),.03+.055*(i()+.5))})}bake(e,o){let t=this.u;e.setRenderTarget(this.star),this.baked||(e.setClearColor(0,0),e.clear()),this.page.material=this.starPass;let a=Qi[this.name];for(let n=0;n<o&&this.baked<La;n++){let s=this.baked++,i=(s*.618034+.5/La)%1,c=400+300*i,u=(g,f)=>Math.exp(-(((c-g)/f)**2));t.colour.value.set((1.1*u(605,52)+.28*u(445,24))*.8,u(545,50)*.96,1.4*u(452,36)).multiplyScalar(1/La),t.scale.value=(this.name==="eye"?250:this.name==="photo"?330:240)*540/c;let p=s*2.39996,d=(this.name==="eye"?.0085:.005)/a.starSize*Math.sqrt((s+.5)/La);t.slip.value.set(d*Math.cos(p),d*Math.sin(p)),e.render(this.flatScene,this.camera)}t.gain.value=a.star*(this.name==="eye"?.013:this.name==="photo"?.115:.06)*La/this.baked*nt.smoothstep(this.baked,0,La)}draw(e,o,t,a,n,s,i){if(this.name==="off"||this.strength<=0||!this.ready)return!1;let c=this.u,u=t.projectionMatrix.elements,p=Math.acos(1/s)+.355;c.up.value.set(0,Math.cos(p),Math.sin(p)),c.R.value=s;let d=-s*c.up.value.dot(n);if(d>0&&Math.sqrt(Math.max(0,s*s-d*d))<1-Zi*d*1.2)return!1;let g=n.clone().applyQuaternion(a.quaternion),f=g.clone().transformDirection(t.matrixWorldInverse);if(f.z>-.12)return!1;let m=-f.x/f.z,l=-f.y/f.z,h=Math.max(Math.abs(u[0]*m-u[8]),Math.abs(u[5]*l-u[9]))-1,w=1-nt.smoothstep(h,.02,.42);if(w<=0)return!1;c.sun.value.set(m,l),c.view_.value.copy(t.projectionMatrix),c.power.value=this.strength*w;let _=e.getRenderTarget(),A=e.autoClear,y=e.getClearAlpha();e.getClearColor(this.clearing),e.autoClear=!1,this.baked<La&&this.bake(e,i?La:1),this.eye.position.setFromMatrixPosition(t.matrixWorld),this.eye.up.set(0,1,0).transformDirection(t.matrixWorld),this.eye.lookAt(g.clone().multiplyScalar(10).add(this.eye.position)),this.eye.updateMatrixWorld(),c.aim.value.setFromMatrix4(new re().makeRotationFromQuaternion(a.quaternion.clone().invert()).multiply(new re().extractRotation(this.eye.matrixWorld)));let x=[];o.traverseVisible(T=>{let L=T.material;(T===a||L&&(Array.isArray(L)?L.every(R=>R.transparent):L.transparent))&&x.push(T)});for(let T of x)T.visible=!1;let b=o.overrideMaterial,F=o.background;o.overrideMaterial=this.solid,o.background=null,e.setRenderTarget(this.probe),e.setClearColor(16777215,1),e.clear(),e.render(o,this.eye),o.overrideMaterial=b,o.background=F;for(let T of x)T.visible=!0;e.setRenderTarget(this.seen),this.page.material=this.seenPass,e.render(this.flatScene,this.camera);let M=e.getDrawingBufferSize(new fe).multiplyScalar(.5).ceil();return(this.lens.width!==M.x||this.lens.height!==M.y)&&this.lens.setSize(M.x,M.y),e.setRenderTarget(this.lens),e.setClearColor(0,1),e.clear(),e.render(this.lensScene,this.camera),e.setRenderTarget(_),this.page.material=this.overPass,e.render(this.flatScene,this.camera),e.setClearColor(this.clearing,y),e.autoClear=A,!0}read(e){let o=new Uint16Array(8);return e.readRenderTargetPixels(this.seen,0,0,2,1,o),Array.from(o,t=>+jr.fromHalfFloat(t).toFixed(4))}};var gn=2*Math.PI*6371,_r={march:[0,.78],june:[23,0],september:[0,.12],december:[-23,1]};function $i(r,e,o,t,a,n=!1){let s=Ii(ni().noise),i=s.material.uniforms,c={value:1},u=new Yo(s.sky,c),p=new Xo;e.add(s);let d=[0,0,0,0,0,0],g=new D,f={flown:0,minutes:720,km:400,flight:0,speed:0,season:"june",clouds:55,pitch:0,near:!1,band:!1,built:!1,mapped:!1,begun:!1};i.look.value.fromArray(Fi.mixed),i.build.value.fromArray(zi.mixed),i.veils.value=.55,i.aurora.value.x=.6,i.lamps.value=1;function m(){let x=eo(f.flown/6371);i.lap.value=Number(f.band),i.close.value=Number(f.band),i.ocean.value=0,i.roof.value=12.5,i.lane.value=f.flown,i.bearing.value=x.bearing,i.region.value.set(x.lon,x.lat),i.R.value=1+f.km/6371}function l(){let[x,b]=[13,30];i.tone.value.fromArray(vi.med),i.front.value.set(0,0),i.winter.value=_r[f.season][1],i.storm.value.set(0,0,0,1),i.origin.value.set(x*Math.PI/180,b*Math.PI/180),f.mapped=!0,m(),t()}let h=()=>{let x=f.minutes*Math.PI/720-Math.PI,b=i.region.value.y,F=_r[f.season][0]*Math.PI/180,M=Math.cos(F),T=Math.sin(F),L=Math.cos(x)*M,R=T*Math.cos(b)-L*Math.sin(b),z=T*Math.sin(b)+L*Math.cos(b),P=Math.acos(1/i.R.value)+.355,B=i.bearing.value,q=-Math.sin(x)*M*Math.cos(B)+R*Math.sin(B),U=R*Math.cos(B)+Math.sin(x)*M*Math.sin(B);return i.sun.value.set(q,U*Math.sin(P)+z*Math.cos(P),z*Math.sin(P)-U*Math.cos(P)),i.solar.value=nt.clamp(z+.16,0,1),z},w={sunWay:{value:new D(0,1,0)},sunTone:{value:new Dt},earthWay:{value:new D},earthTone:{value:new Dt}};function _(){let x=h(),b=i.R.value,F=Math.acos(1/b)+.355;g.copy(i.sun.value).applyQuaternion(s.quaternion).normalize(),w.sunWay.value.copy(g),w.earthWay.value.set(0,-Math.cos(F),-Math.sin(F)).applyQuaternion(s.quaternion);let M=Math.asin(nt.clamp(x,-1,1))+Math.acos(1/b),T=M/.0093,L=nt.smoothstep,R=L(T,-.5,.6),z=R*(.55+.45*L(T,0,3)),P=R*(.2+.8*L(T,.2,5)),B=R*(.06+.94*L(T,.8,8));w.sunTone.value.setRGB(2.5*z,2.42*P,2.28*B);let q=L(x,-.16,.75),U=L(x,-.22,.1)*(1-L(x,.05,.45));w.earthTone.value.setRGB(.0022+.3*q+.03*U,.0032+.4*q+.022*U,.0065+.56*q+.024*U)}let A=()=>n?Promise.all([jo().then(x=>{s.sky.uniforms.tempests.value=x}),Ho().then(x=>{s.sky.uniforms.veilmap.value=x})]).then(()=>{i.close.value=1}):s.zoom(r),y=Promise.all([s.geography.select("med",l),s.prepare(r,o,"lap").then(()=>{f.built=!0,a("Earth shaders")}),A().then(()=>{f.near=!0,a("maps near")}),s.circle(r).then(x=>{f.band=x,m(),a("maps round")})]).then(t);return s.geography.ready()&&l(),{space:s,uniforms:i,state:f,light:w,flare:p,dimmer:c,jobs:y,shine:_,place:m,get ready(){return f.mapped&&s.geography.ready()&&f.built&&f.near&&f.band},jump(x,b){let F=x/360*gn,M=eo(f.flown/6371).lon,T=eo(F/6371).lon;f.minutes=b===void 0?(f.minutes+(T-M)*720/Math.PI+2880)%1440:b*60,f.flown=F,m()},setFlare(x,b=1){p.choose(x),p.strength=b},advance(x){if(x&&f.speed){f.flight+=x;let T=eo(f.flown/6371).lon;f.flown+=x*f.speed;let L=eo(f.flown/6371).lon-T;f.minutes=(f.minutes+(L<-1?L+2*Math.PI:L)*720/Math.PI+1440)%1440,m()}let b=f.flight;s.rotation.set(f.pitch*Math.PI/180+.006*Math.sin(b*.113),.01*Math.sin(b*.072),.008*Math.sin(b*.133)),s.updateMatrixWorld(),i.windTravel.value.set(b*16e-5,0),i.aurora.value.y=b,i.opacity.value=f.clouds*.01,i.winter.value=_r[f.season][1],_();let F=Pi("world",f.minutes,f.season),M=f.begun&&x?1-Math.exp(-x*.6):1;F.forEach((T,L)=>{d[L]+=(T-d[L])*M}),i.skyMix.value.set(d[0],d[1],d[2],d[3]),i.mist.value=d[4]<.03?0:d[4],i.frontal.value=d[5]<.02?0:d[5],i.breeze.value.set(b*.022,-b*.007),i.pulse.value=11+b,f.begun=!0},draw(x,b,F,M,T){return s.sky.draw(r,e,o,s,x,b,T),s.dress(),s.steady.draw(r,e,o,s,x,F||.0167,T,M),s.cover.done(),s.steady.picture},after(x,b){return x&&u.draw(r,s.steady.picture,f.flight),p.draw(r,e,o,s,i.sun.value,i.R.value,b)},prepareLater(){p.prepare(r,t),u.prepare(r)}}}var bo=[[0,3.12,6.5,0,2.4,-6,3.5],[.05,3.12,7,4,2.5,3],[.05,3.12,7.7,3,2.3,14],[0,3.12,8.9,0,1.9,16],[0,1.72,13.5,0,1.5,24],[0,1.62,15.8,0,1.6,27,.6],[-.5,1.62,17.9,-3.2,1.35,15.2,1.8],[.3,1.6,19.1,-.4,1.1,24],[1.1,1.6,20.5,2.6,.9,25,1.2],[1.8,1.6,20.5,1.9,.1,14],[1.8,-.1,16.9,1.8,-2.1,10.5],[1.75,-2.16,13.2,.2,-2.6,9.4,.8],[.5,-2.17,12.7,-.4,-2.5,19],[0,-2.17,14.8,0,-2.3,25],[0,-2.17,21.2,-1.2,-2.35,23.4],[-.55,-2.17,22.2,-3,-2.5,21.7],[-1.5,-2.15,22,-4.4,-2.9,20.8,2],[-.45,-2.17,22.1,.3,-2.3,18],[0,-2.17,20.6,0,-2.35,10],[0,-2.17,13,0,-2.4,0],[0,-2.17,8.3,0,-2.5,-3,1.2],[.9,-2.17,7.55,1.2,-2.6,0],[1.95,-2.15,6,.8,-2.9,-1],[1.95,-2.1,2.2,-.1,-3.9,-.9,3]],wn=1.25,bn=16,ao=bo.map(r=>new D(r[0],r[1],r[2])),Zo=bo.map(r=>new D(r[3],r[4],r[5])),oo=[],Sa=[];{let r=0;bo.forEach((e,o)=>{if(o){let t=ao[o].clone().sub(Zo[o]).angleTo(ao[o-1].clone().sub(Zo[o-1]));r+=Math.max(ao[o].distanceTo(ao[o-1])/wn,t*1.35,.5)}oo.push(r),r+=e[6]??0,Sa.push(r)})}var Et=Sa[Sa.length-1],ro=Et+bn;function es(r,e,o,t){let a=r[e],n=r[e+1],s=oo[e+1]-Sa[e],i=(f,m)=>f<=0||f>=r.length-1||Sa[f]>oo[f]?m.set(0,0,0):m.copy(r[f+1]).sub(r[f-1]).divideScalar(oo[f+1]-Sa[f-1]),c=i(e,new D),u=i(e+1,new D),p=o,d=p*p,g=d*p;return t.set(0,0,0).addScaledVector(a,2*g-3*d+1).addScaledVector(c,(g-2*d+p)*s).addScaledVector(n,-2*g+3*d).addScaledVector(u,(g-d)*s)}function ts(r,e,o){if(r>=Et)return!1;let t=0;for(;t<bo.length-1&&r>oo[t+1];)t++;if(r<=Sa[t]||t===bo.length-1)return e.copy(ao[t]),o.copy(Zo[t]),!0;let a=(r-Sa[t])/(oo[t+1]-Sa[t]);return es(ao,t,a,e),es(Zo,t,a,o),!0}var Ar=new WeakMap;function as(r,e){let o=Ar.get(r);(!o||o.currentTime===null)&&(o=r.getAnimations().find(a=>a instanceof CSSAnimation&&a.animationName==="passFilm"),o?Ar.set(r,o):Ar.delete(r));let t=o?.effect?.getComputedTiming().progress;return t==null?Number(e.getPropertyValue("--flight")):t*2}var Jt=640,Fa=413,Lr=r=>nt.smoothstep(r,0,1);function yn(r,e){let o=e/2,t=r%2?1:-1,a=Math.min(1,o/.61);return{x:t*(2.45+5.85*Math.sin(a*Math.PI/2)),y:r%4<2?3.92:1.55,z:-16+11*o+12*o*o,yaw:-t*1.52*Lr((o-.18)/.67),fade:Lr(o/.065)*Lr((1-o)/.1)}}function Tn(r,e,o,t){let a=new re().multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse);a.multiply(r.matrixWorld).multiply(new re().set(1/Jt,0,0,-.5,0,-1/Fa,0,.5,0,0,1,0,0,0,0,1));let n=a.premultiply(new re().set(o/2,0,0,o/2,0,-t/2,0,t/2,0,0,0,0,0,0,0,1)).elements;return n[8]=n[9]=n[11]=0,n[10]=1,"matrix3d("+n.join(",")+")"}var Mn=`
varying vec2 tex;
void main(){
tex=uv;
gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`,kn=`
uniform sampler2D poster,cabin;
uniform float fade;
varying vec2 tex;
void main(){
vec4 front=texelFetch(cabin,ivec2(gl_FragCoord.xy),0);
vec4 card=texture2D(poster,tex);
if(front.a>=.998||card.a<.01)discard;
gl_FragColor=vec4(front.rgb+card.rgb*(1.-front.a),fade*card.a);
}`;function _n(r,e,o){let t=document.createElement("canvas");t.width=Jt,t.height=Fa;let a=t.getContext("2d"),n=new Po(t);n.anisotropy=4;let s={poster:{value:n},cabin:o.uniforms.moon,fade:{value:0}},i=new Ye({vertexShader:Mn,fragmentShader:kn,uniforms:s,transparent:!0,depthTest:!1,depthWrite:!1,side:at});i.forceSinglePass=!0;let c=new le(e,i);c.scale.set(3.48,3.48*Fa/Jt,1);let u="",p="",d,g=getComputedStyle(r);function f(m,l,h){let w=m.matches(".sidePick")?["",...Array.from(m.children,T=>T.textContent||"")]:Array.from(m.querySelectorAll("button:first-child > span"),T=>T.textContent||"");a.clearRect(0,0,Jt,Fa),a.save(),a.beginPath(),a.roundRect(2,2,Jt-4,Fa-4,24),a.clip(),a.fillStyle="#0a1326",a.fillRect(0,0,Jt,Fa);let _=Math.round(Fa*.79);if(d?.naturalWidth){let T=Jt*d.naturalHeight/d.naturalWidth;a.drawImage(d,0,(_-T)/2,Jt,T)}let A=a.createLinearGradient(0,0,0,_);A.addColorStop(0,"#03081bba"),A.addColorStop(.32,"#04092108"),A.addColorStop(.96,"#060c1df5"),a.fillStyle=A,a.fillRect(0,0,Jt,_);function y(T,L,R,z,P,B=Jt-48){a.font="bold "+z+"px system-ui",a.fillStyle=P;let q=T;if(a.measureText(q).width>B){for(;q.length&&a.measureText(q+"\u2026").width>B;)q=q.slice(0,-1);q+="\u2026"}a.fillText(q,L,R)}let[x="",b="",F="",M=""]=w;y(x.toUpperCase(),24,47,24,"#caffea",460),a.textAlign="right",y(b,Jt-24,47,24,"white",126),a.textAlign="left",y(F,24,_-60,40,"white"),y(M,24,_-21,25,"#d7e3f5"),l.forEach((T,L)=>{let R=T.getAttribute("aria-pressed")==="true",z=Jt/l.length;a.fillStyle=R||T.matches(":hover,:focus-visible")?"#204047":"#0e192c",a.fillRect(L*z,_,z,Fa-_),a.save(),a.translate((L+.5)*z-19,(_+Fa)/2-19),a.scale(38/24,38/24),a.lineWidth=1.8,a.lineJoin="round",a.lineCap="round",a.strokeStyle=a.fillStyle=R?"#bfffe2":"#dfedff";let P=new Path2D(T.querySelector("path")?.getAttribute("d")??"");T.querySelector("svg")?.getAttribute("fill")==="currentColor"&&a.fill(P),a.stroke(P),a.restore()}),a.strokeStyle=h?"#bcffe5":"#adbfdc95",a.lineWidth=h?10:4,a.stroke(),a.restore(),n.needsUpdate=!0}return{mesh:c,tile:r,css:g,update(m){c.position.set(m.x,m.y,m.z),c.rotation.y=m.yaw,c.updateMatrixWorld(),s.fade.value=m.fade;let l=r.querySelector("article,.sidePick");if(!l)return!1;let h=r.dataset.video+l.tagName;if(u!==h){u=h,p="",d&&(d.onload=null),d=new Image,d.onload=()=>{p=""};let y=l.style.getPropertyValue("--film-image").match(/\/thumbnails\/[\w-]{11}\.jpg/);y&&(d.src=y[0])}let w=Array.from(r.querySelectorAll("article div > button,.passActions > button")),_=r.matches(":hover,:focus-within"),A=(l.querySelector("small")?.textContent??"")+String(_)+w.map(y=>y.getAttribute("aria-pressed")+String(y.matches(":hover,:focus-visible"))).join();return A!==p&&(f(l,w,_),p=A),!0},dispose(){d&&(d.onload=null),n.dispose(),i.dispose(),r.style.removeProperty("z-index"),r.style.visibility="hidden"}}}function os(r,e,o){let t=r.closest?.(".asi-stage"),a=new xe,n=new At,s=new Map,i=new zo,c=new re,u=-1,p=-1,d=null,g=!1,f=-1/0,m,l=new fe,h=new Jr,w=[];t?.addEventListener("pointermove",y=>{let x=y;u=x.clientX,p=x.clientY},{capture:!0,signal:o}),t?.addEventListener("pointerleave",()=>{u=p=-1},{signal:o});function _(){d?.removeAttribute("data-pane"),d=null,m=void 0;for(let y of s.values())y.dispose();s.clear(),a.clear()}function A(y,x,b){let F=b&&t?.querySelector(".cinemaFlow");if(!F)return d&&_(),!1;F!==d&&(_(),d=F,m=getComputedStyle(F));let M=Number(m.opacity),T=!d.inert&&M>.2;if(T||d.removeAttribute("data-pane"),!M||d.dataset.browse==="true"&&d.inert)return!1;for(let[Z,te]of s)Z.parentElement!==d&&(a.remove(te.mesh),te.dispose(),s.delete(Z));for(let Z of d.querySelectorAll(".filmPass"))if(!s.has(Z)){let te=_n(Z,n,e);s.set(Z,te),a.add(te.mesh)}let L=Array.from(s.values(),Z=>{let te=yn(Number(Z.tile.dataset.pass),as(Z.tile,Z.css));return te.fade*=M,te});i.setFromProjectionMatrix(c.multiplyMatrices(x.projectionMatrix,x.matrixWorldInverse));let R=r.getBoundingClientRect(),z=0,P=!1;for(let{mesh:Z,tile:te,update:Be}of s.values()){let E=L[z++];if(Z.visible=te.dataset.playing!=="true"&&E.fade>0&&Be(E)&&i.intersectsObject(Z),!Z.visible){te.style.visibility="hidden";continue}P=!0,te.style.transform=Tn(Z,x,R.width,R.height),te.style.zIndex=String(1e3-Math.round(x.position.distanceTo(Z.position)*10)),te.style.visibility=E.fade>.2?"visible":"hidden"}if(!P)return d.removeAttribute("data-pane"),!1;let B=y.autoClear;y.autoClear=!1;try{y.render(a,x)}finally{y.autoClear=B}if(!T)return!0;let q=(u-R.left)/R.width,U=(R.bottom-p)/R.height,W=performance.now();if(r.hasAttribute("data-free")||q<0||q>=1||U<0||U>=1)return d.removeAttribute("data-pane"),!0;if(!g&&W-f>64){if(h.setFromCamera(l.set(2*q-1,2*U-1),x),f=W,w.length=0,!a.children.some(Z=>Z.visible&&h.intersectObject(Z,!1,w).length))return d.removeAttribute("data-pane"),!0;g=!0,e.throughPane(y,q,U).then(Z=>{if(d===F&&!o.aborted){let te=Math.abs(u-R.left-q*R.width)<12&&Math.abs(R.bottom-p-U*R.height)<12;F.toggleAttribute("data-pane",Z&&te&&!F.inert&&!r.hasAttribute("data-free"))}}).finally(()=>{g=!1})}return!0}return{draw:A,dispose(){_(),n.dispose()}}}var Jo=class{progress=0;manual=null;exploring=!1;home=new fa;offset=new fa;point=new D;inverse=new fa;facing=new fa;aim=new re;middle=new D(ue.x,ue.y,ue.z);up=new D(0,1,0);reset(e){this.home.copy(e).invert(),this.progress=0,this.manual=null,this.exploring=!1}look(){this.exploring=!0,this.manual=null}zoom(e){return this.exploring?!1:(this.manual=nt.clamp((this.manual??this.progress)-Math.log(e)*1.65,0,1.05),!0)}get centered(){return!this.exploring}focus(){this.manual=1}playback(){this.manual=null}apply(e,o,t,a,n=0){let s=Math.tan(e.fov*Math.PI/360),i=Math.max(ue.half/e.aspect,ue.high)/(.93*s),c=this.manual??(o&&!this.exploring?1:0);if(n&&!o&&!this.exploring&&this.manual===null){let l=e.position.z-ue.z,h=ue.high*n/(224*s);if(l>h&&l>i){let w=Math.min(1,(l-h)/(l-i));c=.5-Math.sin(Math.asin(1-2*w)/3)}}let u=this.manual!==null?.36:o&&!this.exploring?.85:.58,p=t/u,d=this.progress=a?c:nt.clamp(c,this.progress-p,this.progress+p);if(!d)return c!==d;let g=Math.min(1,d),f=g*g*(3-2*g),m=e.position;if(m.x*=1-f,m.y=ue.y+(m.y-ue.y)*(1-f)**3,m.z+=(ue.z+i/Math.max(1,d)-m.z)*f,this.offset.multiplyQuaternions(this.home,e.quaternion),this.aim.lookAt(m,this.middle,this.up),this.facing.setFromRotationMatrix(this.aim).multiply(this.offset),e.quaternion.slerp(this.facing,1-(1-f)**5),!this.exploring&&f<1){this.inverse.copy(e.quaternion).invert();let l=Math.tan(e.fov*Math.PI/360)*.985,h=0;for(let w of[-ue.half,ue.half])for(let _ of[-ue.high,ue.high]){let A=this.point.set(w,_,0).add(this.middle).sub(m).applyQuaternion(this.inverse);h=Math.max(h,A.z+Math.max(Math.abs(A.x)/e.aspect,Math.abs(A.y))/l)}e.translateZ(h)}return d!==c}};var Sr="void main(){gl_Position=vec4(position.xy,0.,1.);}",An=`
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
}`,Ln=`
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
}`,Sn=`
precision highp float;uniform sampler2D from;uniform vec2 size;
void main(){vec3 s=vec3(0.);ivec2 p=ivec2(gl_FragCoord.xy)*4;for(int i=0;i<4;i++){vec4 c=texelFetch(from,min(p+ivec2(i&1,i>>1)*2+ivec2(0,i&1),ivec2(size)-1),0);float m=c.a<.975?0.:clamp((1.-c.a)/.0196,0.,1.);s+=pow(max(c.rgb,0.),vec3(2.2))*m;}gl_FragColor=vec4(s*.25,1.);}`,Fn=`
precision highp float;uniform sampler2D from;uniform vec2 size;
void main(){vec2 uv=gl_FragCoord.xy/size;vec3 s=vec3(0.);float w[6]=float[6](.10,.17,.21,.21,.18,.13);
for(int l=1;l<7;l++){vec2 e=exp2(float(l))/size*.75;vec3 q=vec3(0.);for(int i=0;i<4;i++)q+=textureLod(from,uv+e*(vec2(i&1,i>>1)*2.-1.),float(l)).rgb;s+=q*.25*w[l-1];}
gl_FragColor=vec4(s,1.);}`;function rs(r,e,o){let t=Math.max(0,Math.floor(e.x0*r.width)-o),a=Math.max(0,Math.floor(e.y0*r.height)-o);r.scissor.set(t,a,Math.min(r.width,Math.ceil(e.x1*r.width)+o)-t,Math.min(r.height,Math.ceil(e.y1*r.height)+o)-a),r.scissorTest=!0}var $o=class{constructor(e,o,t){this.beat=t;this.uniforms={earth:{value:null},moon:{value:null},film:e,back:{value:new re},eye:{value:new D},screenAt:{value:new D(o.x,o.y,o.z)},screenHalf:{value:new fe(o.half,o.high)},size:{value:new fe},dimmer:{value:1},shown:{value:1},crisp:{value:.35},scale:{value:1},halo:{value:null},glow:{value:.42}};let a={depthTest:!1,depthWrite:!1};this.lay=new Ye({vertexShader:Sr,fragmentShader:An,...a,blending:ot,uniforms:this.uniforms});let n=this.once;this.keep=new Ye({vertexShader:Sr,fragmentShader:Ln,...a,blending:ot,uniforms:{once:{value:n.texture},depth:{value:n.depthTexture},before:{value:null},now:{value:new re},then_:{value:this.then_},size:{value:new fe},shake:{value:new fe},scale:{value:1},share:{value:1},moving:{value:!1},crowd:this.crowd}}),this.halos=[Sn,Fn].map(s=>new Ye({vertexShader:Sr,fragmentShader:s,...a,blending:ot,uniforms:{from:{value:null},size:{value:new fe}}})),this.uniforms.halo.value=this.small[1].texture,this.page=new le(new At(2,2),this.lay),this.page.frustumCulled=!1,this.flat.add(this.page),this.plain=this.page.geometry}beat;piece=new $r;once=new Re(4,4,{samples:4,generateMipmaps:!1,minFilter:Ue,magFilter:Ue,depthTexture:new Co(4,4,ko)});means=[0,1].map(()=>new Re(4,4,{type:$e,depthBuffer:!1,generateMipmaps:!1,minFilter:J,magFilter:J}));small=[0,1].map(e=>new Re(4,4,{type:$e,depthBuffer:!1,generateMipmaps:e===0,minFilter:e===0?Pe:J,magFilter:J}));turn=0;beats=0;view=new re;then_=new re;crowd={value:0};steady=!0;uniforms;lay;keep;page;plain;cover;hid=!1;doubt=0;flat=new xe;halos;camera=new pt;seen="";clearing=new Dt;count=0;scale=1;longest=22;prepare(e,o,t){let a=e.getRenderTarget();e.setRenderTarget(this.once);let n=e.compileAsync(o,t);return e.setRenderTarget(a),n}get span(){return Math.round(this.longest/(this.scale*this.scale))}get settled(){return this.count>=this.span}async throughPane(e,o,t){let a=this.once,n=new Uint8Array(4);try{return await e.readRenderTargetPixelsAsync(a,Math.floor(o*a.width),Math.floor(t*a.height),1,1,n),n[3]<204}catch{return!1}}draw(e,o,t,a,n,s=!1,i=!1,c=null){let u=e.getDrawingBufferSize(this.uniforms.size.value),p=this.uniforms,d=Math.ceil(u.x*this.scale),g=Math.ceil(u.y*this.scale);if(this.once.width!==d||this.once.height!==g){let y=d*g>6e6?2:4;y!==this.once.samples&&(this.once.samples=y,this.once.dispose()),this.once.setSize(d,g)}if(this.means[0].width!==u.x||this.means[0].height!==u.y){for(let y of this.means)y.setSize(u.x,u.y);for(let y of this.small)y.setSize(Math.ceil(u.x/4),Math.ceil(u.y/4));this.seen="",s=!0}t.updateMatrixWorld();let f=!!this.cover?.on;f!==this.hid&&(this.hid=f,this.doubt=f?0:12),this.doubt>0&&(this.doubt--,i=!0),this.page.geometry=f?this.cover.frame:this.plain;let m=[...t.matrixWorld.elements,...t.projectionMatrix.elements].join(),l=!1;m!==this.seen||s?(l=this.seen!==""&&!s&&this.steady,this.seen=m,this.count=l?Math.min(this.count,8):0):i&&this.steady&&(l=!0,this.count=Math.min(this.count,8));let h=e.getRenderTarget(),w=e.autoClear,_=e.getClearAlpha();e.getClearColor(this.clearing),e.autoClear=!1,this.view.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),p.back.value.copy(this.view).invert(),p.eye.value.setFromMatrixPosition(t.matrixWorld);let A=!n&&!l&&this.count>=this.span?c:null;if(this.count<this.span||n||A){let y=A?this.count:++this.count,x=++this.beats,b=t.projectionMatrix,F=b.elements[8],M=b.elements[9],T=(P,B)=>{let q=1,U=0;for(;P;)q/=B,U+=q*(P%B),P=Math.floor(P/B);return U},L=this.keep.uniforms.shake.value;if(L.set(0,0),y>1){let P=x%128+1;L.set(T(P,2)-.5,T(P,3)-.5),b.elements[8]+=L.x*2/d,b.elements[9]+=L.y*2/g}this.beat.value=x*.61803%1,A&&rs(this.once,A,3),e.setClearColor(0,0),e.setRenderTarget(this.once),e.clear(),f&&o.add(this.cover.lid),e.render(o,t),f&&o.remove(this.cover.lid),b.elements[8]=F,b.elements[9]=M;let R=this.keep.uniforms,z=this.means[this.turn^1];if(A&&rs(z,A,0),R.before.value=this.means[this.turn].texture,R.now.value.copy(p.back.value),R.size.value.copy(u),R.share.value=l?Math.max(.1,1/y):1/Math.min(y,this.span),R.moving.value=l,R.scale.value=p.scale.value=d===u.x?1:d/u.x,this.page.material=this.keep,e.setRenderTarget(z),e.render(this.flat,this.camera),this.then_.copy(this.view),A){let P=z.scissor;this.piece.min.set(P.x,P.y),this.piece.max.set(P.x+P.z,P.y+P.w),e.copyTextureToTexture(z.texture,this.means[this.turn].texture,this.piece,this.piece.min),this.once.scissorTest=z.scissorTest=!1}else this.turn^=1;A||this.halos.forEach((P,B)=>{P.uniforms.from.value=B?this.small[0].texture:this.means[this.turn].texture,P.uniforms.size.value.set(B?this.small[0].width:u.x,B?this.small[0].height:u.y),this.page.material=P,e.setRenderTarget(this.small[B]),e.render(this.flat,this.camera)})}p.earth.value=a,p.moon.value=this.means[this.turn].texture,e.setRenderTarget(h),e.setClearColor(this.clearing,_),this.again(e),e.autoClear=w}get waiting(){return this.count<this.span||this.doubt>0||!!this.cover?.on!==this.hid}again(e){let o=e.autoClear;e.autoClear=!1,this.page.material=this.lay,e.render(this.flat,this.camera),e.autoClear=o}};var yo=class{constructor(e,o,t,a=t){this.size=e;this.middle=o;this.reach=t;this.deep=a;this.target=new Re(e,e,{generateMipmaps:!1,minFilter:Ue,magFilter:Ue});let n=new Co(e,e,ko);n.compareFunction=Ir,n.minFilter=n.magFilter=J,this.target.depthTexture=n}size;middle;reach;deep;target;matrix=new re;scene=new xe;camera=new Xr(-1,1,1,-1,1,80);last=new D;plain=new mt({glslVersion:ft,colorWrite:!1,side:Dr,vertexShader:"precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"precision highp float;void main(){}"});add(e,o=this.scene){let t=new le(e,this.plain);t.frustumCulled=!1,o.add(t)}again(){this.last.set(0,0,0)}draw(e,o){if(this.last.angleTo(o)<9e-4&&this.last.lengthSq())return!1;this.last.copy(o);let t=this.camera,a=this.reach;t.left=t.bottom=-a,t.right=t.top=a,t.near=1,t.far=2*this.deep+2,t.updateProjectionMatrix(),t.up.set(0,0,1),Math.abs(o.z)>.9&&t.up.set(1,0,0),t.position.copy(this.middle).addScaledVector(o,this.deep+1),t.lookAt(this.middle),t.updateMatrixWorld(),this.matrix.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse);let n=e.getRenderTarget(),s=e.autoClear;return e.autoClear=!0,e.setRenderTarget(this.target),e.render(this.scene,t),e.setRenderTarget(n),e.autoClear=s,!0}};var Fr={Backlight:[.16,.07,.022,0,.6,0,.05,0,0,17],Bark:[.16,.1,.065,0,.9,0,.05,0,0,7],"Bottle amber":[.33,.095,.012,0,.02,0,.05,0,0,21],"Bottle blue":[.1,.25,.55,0,.02,0,.05,0,0,21],"Bottle clear":[.93,.97,.96,0,.02,0,.05,0,0,21],"Bottle green":[.05,.17,.05,0,.02,0,.05,0,0,21],Boucle:[.46,.385,.3,0,.95,0,.05,.35,0,4],Brass:[.8,.52,.2,1,.22,0,.05,0,0,0],"Brass brushed":[.8,.55,.265,.92,.17,0,.05,0,0,2],"Cabin window":[.05,.05,.06,0,.45,0,.05,0,0,10],Carpet:[.2,.145,.1,0,.95,0,.05,.25,0,4],"Carpet blue":[.027,.046,.075,0,.95,0,.05,.25,0,4],China:[.84,.81,.765,0,.16,.7,.05,0,0,0],Coffee:[.03,.012,.006,0,.12,0,.05,0,0,0],Curtain:[.66,.57,.46,0,.85,0,.05,.3,0,18],"Deck floor":[.15,.168,.195,0,.5,.45,.1,0,0,25],"Denim blue":[.05,.1,.21,0,.86,0,.05,.3,0,5],"Door white":[.72,.7,.67,0,.42,.45,.2,0,0,0],"Drinking glass":[1,1,1,0,0,0,.05,0,0,21],Duvet:[.8,.76,.69,0,.88,0,.05,.3,0,18],"Enamel panel":[.7,.68,.65,0,.42,.45,.2,0,0,0],"Enamel shell":[.8,.765,.72,0,.32,1,.05,0,0,1],"Enamel white":[.8,.765,.72,0,.32,1,.05,0,0,1],"Felt dark":[.022,.024,.02,0,.95,0,.05,.3,0,18],"Frosted glass":[.86,.92,.94,0,.42,0,.05,0,0,23],"Fur cream":[.7,.56,.39,0,.7,0,.05,.3,0,0],Glass:[1,1,1,0,0,0,.05,0,0,24],"Glass blue":[.03,.09,.17,0,.06,1,.05,0,0,0],Hole:[.012,.012,.013,0,.5,0,.05,0,0,0],Insulation:[.6,.58,.55,0,.42,.45,.2,0,0,0],Label:[.72,.66,.54,0,.7,0,.05,0,0,26],"Label dark":[.03,.035,.05,0,.6,0,.05,0,0,0],"Lamp opal":[.55,.48,.4,0,.45,0,.05,0,0,10],"Lamp small":[.55,.48,.4,0,.45,0,.05,0,0,10],"Leaf broad":[.025,.085,.026,0,.24,0,.05,0,.45,8],"Leaf fern":[.085,.2,.03,0,.5,0,.05,0,.45,8],"Leaf grass":[.12,.215,.045,0,.45,0,.05,0,.45,8],"Leaf ivy":[.04,.11,.026,0,.33,0,.05,0,.34,8],"Leaf pothos":[.058,.155,.028,0,.38,0,.05,0,.32,8],"Leather tan":[.36,.17,.075,0,.45,0,.05,0,0,0],"Light amber":[1,.54,.22,0,.45,0,.05,0,0,10],"Light cool":[.62,.86,1,0,.45,0,.05,0,0,10],"Light position":[1,.86,.66,0,.5,0,.05,0,0,10],"Light warm":[1,.58,.23,0,.5,0,.05,0,0,10],Linen:[.7,.62,.51,0,.9,0,.05,.3,0,18],Mirror:[.9,.9,.9,1,.02,0,.05,0,0,0],Moss:[.08,.11,.02,0,.95,0,.05,0,0,9],Nozzle:[.075,.062,.055,.9,.34,0,.05,0,0,0],"Oak edge":[.5,.37,.265,0,.46,0,.05,0,0,20],"Oak light":[.5,.37,.265,0,.46,0,.05,0,0,20],"Olive leaf":[.17,.21,.075,0,.5,0,.05,0,.45,8],Orange:[.8,.13,.022,0,.34,.5,.05,0,0,0],Pastry:[.55,.28,.09,0,.6,0,.05,0,0,0],"Petal coral":[.62,.17,.085,0,.6,0,.05,0,.35,27],"Petal white":[.74,.7,.62,0,.6,0,.05,0,.35,27],"Rubber black":[.012,.012,.014,0,.42,0,.05,0,0,0],"Screen frame":[.012,.012,.013,0,.35,0,.05,0,0,0],"Screen picture (swap the image here)":[.02,.02,.02,0,.35,0,.05,0,0,0],"Ship steel":[.62,.61,.6,.95,.3,0,.05,0,0,15],"Ship tiles":[.018,.018,.02,0,.62,0,.05,0,0,14],Soil:[.03,.02,.013,0,1,0,.05,0,0,9],"Solar cells":[.008,.018,.06,0,.2,1,.04,0,0,13],"Star sky":[.004,.01,.032,0,.25,1,.05,0,0,16],"Steel brushed":[.565,.54,.505,.8,.3,0,.05,0,0,2],"Steel dark":[.17,.17,.175,1,.36,0,.05,0,0,0],"Steel polished":[.7,.685,.66,1,.1,0,.05,0,0,19],"Steel rope":[.6,.58,.55,.9,.36,0,.05,0,0,0],"Steel warm":[.6,.555,.49,.8,.2,0,.05,0,0,2],Stem:[.095,.13,.045,0,.6,0,.05,0,0,0],"Stone green":[.02,.055,.042,0,.12,.6,.05,0,0,11],"Stone pot":[.6,.52,.43,0,.8,0,.05,0,0,6],"Stone white":[.47,.435,.385,0,.2,.6,.05,0,0,11],"Stripe blue":[.035,.13,.3,0,.34,.5,.05,0,0,0],"Velvet ivory":[.76,.67,.55,0,.85,0,.05,.3,0,18],"Wall blue":[.045,.075,.115,0,.5,.3,.05,0,0,0],"Wall cream":[.68,.6,.5,0,.92,0,.05,.3,0,18],Champagne:[.83,.7,.55,1,.12,0,.05,0,0,19],"Leather ivory":[.62,.525,.41,0,.45,.22,.22,.05,0,28],"Leather cognac":[.3,.112,.034,0,.42,.25,.2,.05,0,28],"Leather blue":[.04,.078,.16,0,.42,.25,.2,.08,0,28],"Hull plate":[.8,.765,.72,0,.34,.8,.1,0,0,1],"Station black":[.03,.031,.034,.25,.42,0,.05,0,0,0],"Station plate":[.66,.66,.645,.2,.4,0,.05,0,0,1],"Beta cloth":[.7,.68,.64,0,.9,0,.05,.2,0,18],Yellow:[.8,.48,.02,0,.45,0,.05,0,0,0],"Rail blue":[.02,.1,.36,0,.35,.4,.05,0,0,0],"Kapton gold":[.72,.4,.12,.75,.36,0,.05,0,0,29],Walnut:[.185,.094,.048,0,.4,.25,.18,0,0,3,0],"Walnut along":[.185,.094,.048,0,.4,.25,.18,0,0,3,2],"Walnut floor":[.235,.128,.07,0,.4,.3,.16,0,0,12],"Walnut lying":[.185,.094,.048,0,.4,.25,.18,0,0,3,1],Water:[.93,.97,1,0,0,0,.05,0,0,22]},Te={plain:0,leather:28,foil:29,enamel:1,brushed:2,wood:3,loops:4,denim:5,pot:6,bark:7,leaf:8,moss:9,glow:10,marble:11,boards:12,cells:13,tiles:14,ship:15,stars:16,backlight:17,cloth:18,polished:19,oak:20,glass:21,water:22,frosted:23,pane:24,deck:25,label:26,petal:27},io=Object.keys(Fr);var qt=r=>{let e=io.indexOf(r);if(e<0)throw Error("No skin "+r);return String(e)},is=`uniform highp sampler2D copies;
void copyOf(float id,out vec4 a,out vec4 b,out vec4 c,out vec4 d){int i=int(id+.5);ivec2 t=ivec2((i&1023)<<2,i>>10);a=texelFetch(copies,t,0);b=texelFetch(copies,t+ivec2(1,0),0);c=texelFetch(copies,t+ivec2(2,0),0);d=texelFetch(copies,t+ivec2(3,0),0);}
`,ss=`precision highp float;precision highp int;precision highp sampler2D;
in vec3 position;in vec2 oct,uv;in uint spot;in float id;
uniform mat4 projectionMatrix,viewMatrix;uniform highp sampler2D shapes;
${is}
vec3 open(vec2 e){vec2 a=e/2047.*2.-1.;vec3 n=vec3(a,1.-abs(a.x)-abs(a.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
`,zr=ss+`uniform sampler2D baked,bakedLamps;uniform int guestN;uniform vec4 guestAt[23];
out vec3 P,G,L;out vec2 U;out vec4 A;out vec3 B;flat out float pick,mirrored;flat out ivec2 what;flat out vec4 grow;
void main(){
vec4 m0,m1,m2,m3;copyOf(id,m0,m1,m2,m3);int shape=int(m3.z+.5)<<1;vec4 box=texelFetch(shapes,ivec2(shape,0),0);vec4 v=vec4(box.xyz+position*box.w,1.);L=v.xyz;
P=vec3(dot(m0,v),dot(m1,v),dot(m2,v));vec3 n=open(oct);G=vec3(dot(m0.xyz,n),dot(m1.xyz,n),dot(m2.xyz,n));grow=vec4(normalize(vec3(m0.z,m1.z,m2.z)+1e-6),box.z+box.w*.5);U=uv/texelFetch(shapes,ivec2(shape+1,0),0).x;pick=id;
mirrored=dot(cross(m0.xyz,m1.xyz),m2.xyz)<0.?-1.:1.;what=ivec2(int(spot>>24u),int(m3.y+.5));
uint c=spot&0xffffffu;
if(m3.x<0.||c==0xffffffu){A=vec4(1.);B=vec3(0.);}
else{int k=int(m3.x+.5)+int(c);ivec2 at=ivec2(k&4095,k>>12);A=texelFetch(baked,at,0);B=texelFetch(bakedLamps,at,0).rgb;}
A*=A;B*=B*B;
if(guestN>0&&(${["Leather ivory","Leather cognac","Leather blue"].map(r=>"what.x=="+qt(r)).join("||")})){
float open_=1.;for(int i=0;i<guestN;i++){vec3 d=P-guestAt[i].xyz;if(dot(d,d)>.9)continue;vec3 r=vec3(guestAt[i].w,.36,guestAt[i].w);float e=length(d/r);open_*=1.-.90*clamp(-dot(G,normalize(d/(r*r)+1e-5))*.55+.5,0.,1.)*exp(-max(e-1.,0.)*r.x/.13);}
A*=open_;B*=open_;
}
gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`,ns=ss+"void main(){vec4 a,b,c,d;copyOf(id,a,b,c,d);vec4 box=texelFetch(shapes,ivec2(int(d.z+.5)<<1,0),0);vec4 v=vec4(box.xyz+position*box.w,1.);gl_Position=projectionMatrix*viewMatrix*vec4(dot(a,v),dot(b,v),dot(c,v),1.);}",ls=`in vec3 P,G,L;in vec2 U;in vec4 A;in vec3 B;flat in float pick,mirrored;flat in ivec2 what;flat in vec4 grow;
layout(location=0) out vec4 pixel;
uniform vec4 look[${io.length*3}];
`,cs=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
uniform vec3 cameraPosition;uniform float probing,debug;uniform sampler2D hide;
${Eo}
${ls}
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
if(what.x==${qt("Mirror")}){vec3 f=normalize(cross(dFdx(P),dFdy(P)));N=dot(f,N)<0.?-f:f;}
vec3 base=l0.rgb;float metal=l0.a,rough=l1.x,coat=l1.y,coatRough=l1.z,soft=l1.w,through=l2.x;vec3 bend=vec3(0.),glow=vec3(0.);float dark=1.;
vec3 q=abs(N);vec3 ax=q.x>q.y&&q.x>q.z?vec3(0.,0.,1.):vec3(1.,0.,0.),ay=q.y>q.x&&q.y>q.z?vec3(0.,0.,1.):vec3(0.,1.,0.);
vec2 flat_=vec2(dot(P,ax),dot(P,ay));
if(kind==${Te.enamel}){
vec2 w=flat_*.42;float a=tileAt(w).b,b=tileAt(w+vec2(.012,0.)).b,c=tileAt(w+vec2(0.,.012)).b;bend=(ax*(a-b)+ay*(a-c))*(zone==7?.055:mix(.055,.004,smoothstep(.9,.985,-N.y)));
if(zone==7){float t=tileAt(flat_*.083+.3).b,s=tileAt(vec2(flat_.x*.55,flat_.y*.045)).a;base*=.86+.20*t+.05*s;rough+=.10*s;coatRough+=.10*t;}
}else if(kind==${Te.brushed}){
float a=tileAt(U*vec2(.9,34.)).a,b=tileAt(U*vec2(.35,11.)+.37).a;
base*=.86+.28*mix(a,b,.4);rough+=.16*a;
vec3 t=dFdx(P)*dFdy(U.y)-dFdy(P)*dFdx(U.y);float l=dot(t,t);if(l>1e-20)bend=cross(N,t*inversesqrt(l))*(a-.5)*.05*(1.-smoothstep(.05,.30,finer.x*fwidth(U.y)*34.*18.));
}else if(kind==${Te.polished})rough+=.05*tileAt(flat_*.9).b;
else if(kind==${Te.wood}){
vec2 g=l2.z<.5?vec2(L.x+L.y,L.z):l2.z<1.5?vec2(L.y+L.z,L.x):vec2(L.x+L.z,L.y);
base=walnut(g+vec2(hash(floor(pick))*7.,0.),base,rough);
}else if(kind==${Te.boards}){
float r=floor(P.x/.145),x=fract(P.x/.145),y=P.z+hash(r+.5)*1.9,b=floor(y/1.9),h=hash2(vec2(r,b));
base=walnut(vec2(P.x+h*9.,y+h*5.),base,rough)*(.72+.46*h);
float w=finer.x*fwidth(P.x)/.145,e=min(x,1.-x),gap=1.-smoothstep(.006,.012+w,e),e2=min(fract(y/1.9),1.-fract(y/1.9))*13.1;gap=max(gap*min(1.,.02/max(w,.001)),(1.-smoothstep(.006,.012+w,e2))*min(1.,.02/max(w,.001)));
base*=1.-.75*gap;rough-=.05;bend=vec3(e<.03?(x<.5?-1.:1.)*.05:0.,0.,0.)*(1.-min(1.,w*8.));
}else if(kind==${Te.oak}){
vec2 g=what.x==${qt("Oak light")}?(P.z>8.4?P.xy:vec2(U.y,P.y)):vec2(q.y>.6?P.z:P.y,q.x>.8?P.z:P.x);
float a=tileAt(vec2(g.x*3.3,g.y*.16)).b,f=tileAt(vec2(g.x*12.,g.y*.24)+.4).a,w=tileAt(vec2(g.x*.15,g.y*.02)+.7).b;
base=mix(vec3(.41,.29,.20),vec3(.51,.375,.265),smoothstep(.25,.5,a));base=mix(base,vec3(.59,.45,.335),smoothstep(.5,.75,a));
base=mix(base,vec3(.33,.225,.15),smoothstep(.40,.22,f)*.55);base=mix(base,vec3(.63,.50,.38),smoothstep(.35,.7,w)*.3);
}else if(kind==${Te.loops}){
bool wool=what.x==${qt("Boucle")};float k=wool?3.4:5.6;vec2 w=flat_*k;const float e=.0012;
float h=tileAt(w).r,hx=tileAt(w+vec2(e,0.)).r,hy=tileAt(w+vec2(0.,e)).r;
bend=(ax*(h-hx)+ay*(h-hy))*(wool?2.2:1.9);
float big=tileAt(flat_*.13).b;
base*=(wool?mix(.88,1.52,h):mix(1.0,1.80,h))*(.90+.2*big);dark=mix(.62,1.07,h);
}else if(kind==${Te.leather}){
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
vec3 thread=what.x==${qt("Leather ivory")}?vec3(.30,.125,.045):vec3(.72,.61,.45);
base=mix(base,thread*(.82+.3*fract(a/.0011)),on);rough=mix(rough,.75,on);coat*=1.-on;dark*=1.-.45*shade*near_;bend+=way*side*clamp(v/.00105,-1.,1.)*on*.8*near_;
}
}else if(kind==${Te.foil}){
float a=tileAt(L.xy*.9+hash(pick)).b,b=tileAt(L.xy*.9+hash(pick)+vec2(.006,0.)).b,c=tileAt(L.xy*.9+hash(pick)+vec2(0.,.006)).b;bend=(ax*(a-b)+ay*(a-c))*1.3;
vec2 g=vec2(L.x/.085,(abs(L.y)-.44)/.084),f=abs(fract(g)-.5),w=finer.x*fwidth(g)+1e-4;float near_=1.-smoothstep(.2,.5,max(w.x,w.y));base*=(.80+.4*a)*(1.-.35*near_*max(smoothstep(.47-w.x,.485,f.x),smoothstep(.47-w.y,.485,f.y)));
}else if(kind==${Te.denim}){
vec4 t=tileAt(flat_*2.6);float s=t.g,big=tileAt(flat_*.31).b;
base=mix(vec3(.022,.041,.085),vec3(.042,.078,.155),smoothstep(.2,.6,s));base=mix(base,vec3(.09,.145,.24),smoothstep(.50,.95,s)*.5);base*=.82+.32*big;
bend=(ax*(s-tileAt(flat_*2.6+vec2(.0012,0.)).g)+ay*(s-tileAt(flat_*2.6+vec2(0.,.0012)).g))*.35;
}else if(kind==${Te.cloth}){
float s=tileAt(flat_*3.4).g,big=tileAt(flat_*.31).b;base*=(.86+.22*s)*(.92+.16*big);
bend=(ax*(s-tileAt(flat_*3.4+vec2(.0012,0.)).g)+ay*(s-tileAt(flat_*3.4+vec2(0.,.0012)).g))*.16;
}else if(kind==${Te.pot}){float a=tileAt(flat_*1.1).b;base=mix(vec3(.46,.39,.31),vec3(.68,.60,.50),smoothstep(.3,.7,a));bend=(ax*(a-tileAt(flat_*1.1+vec2(.004,0.)).b)+ay*(a-tileAt(flat_*1.1+vec2(0.,.004)).b))*.5;}
else if(kind==${Te.bark}){vec2 w=flat_*vec2(4.,1.1);float a=tileAt(w).b;base=mix(vec3(.045,.028,.018),vec3(.27,.18,.12),smoothstep(.3,.68,a));bend=(ax*(a-tileAt(w+vec2(.006,0.)).b)+ay*(a-tileAt(w+vec2(0.,.006)).b))*1.6;dark=smoothstep(.1,.5,a)*.5+.5;}
else if(kind==${Te.leaf}){
float r=hash(pick);
if(what.x==${qt("Olive leaf")}){base=mix(vec3(.075,.115,.035),vec3(.17,.21,.075),smoothstep(0.,.55,r));base=mix(base,vec3(.36,.36,.16),smoothstep(.55,1.,r));if(!gl_FrontFacing)base=mix(base,vec3(.34,.37,.26),.6);}
else{float n=tileAt(L.xy*1.7+r).b;r=mix(r,n,.4);base=mix(base*.55,base*1.25,smoothstep(.1,.6,r));base=mix(base,base*vec3(2.0,1.55,1.5),smoothstep(.62,.95,r)*.7);float mid=abs(U.x-1.);base=mix(base*1.8+.02,base,smoothstep(0.,.07,mid));
if(L.z>0.)dark=mix(.16,1.,smoothstep(.0,.13,L.z))*(.40+.48*max(0.,dot(N,grow.xyz)));}
}else if(kind==${Te.deck}){
vec2 c=P.xz+vec2(0.,.75),g;float cut=1.;
if(zone==5){float r=length(c),k=(r-2.52)/.86;g=vec2(k,atan(c.y,c.x)*3.8197186*(k<0.?1.:1.)+.5*mod(floor(k),2.));cut=.86;if(r<2.52)g=vec2(.5,atan(c.y,c.x)*3.8197186);float w=finer.x*fwidth(r)/.86+.0035;vec2 e=vec2(min(fract(g.x),1.-fract(g.x)),min(fract(g.y),1.-fract(g.y))*r*.2618/.86);cut=smoothstep(.0,w,min(e.x-.0015,e.y-.0015));cut=mix(1.,cut,min(1.,.0055/w));}
else{g=P.xz/.72+vec2(.5,.02);vec2 w=finer.x*fwidth(g)+.0045,e=min(fract(g),1.-fract(g))-.0015;cut=min(smoothstep(0.,w.x,e.x),smoothstep(0.,w.y,e.y));cut=mix(1.,cut,min(1.,.007/max(w.x,w.y)));}
float px=finer.x*fwidth(P.x)+finer.x*fwidth(P.z),big=tileAt(P.xz*.23).b,flake=0.,tone=0.;vec2 wob=(tileAt(P.xz*2.1).bb-.5)*vec2(.016,-.013);
for(int i=0;i<2;i++){
float k=i==0?57.:93.,c_=i==0?.83:.54,s_=i==0?.56:-.84;vec2 f=mat2(c_,s_,-s_,c_)*(P.xz+wob)*k,id=floor(f),o=vec2(hash2(id),hash2(id+71.3));float h=hash2(id+13.7+float(i)*5.),r=.08+.34*h*h,d=length((fract(f)-.5-(o-.5)*(1.-2.*r))*vec2(1.,.75+.6*o.y))-r;
float m=(1.-smoothstep(-.06,.06+px*k,d))*step(.52,h);m=mix(m,.12,smoothstep(.3,1.,px*k));if(m>flake){flake=m;tone=o.x;}
}
base*=(.82+.36*big)*(.94+.12*hash2(floor(g)));base=mix(base,mix(vec3(.30,.33,.37),vec3(.62,.50,.34),step(.74,tone)),flake*.55);base*=mix(.35,1.,cut);coat*=cut;
}else if(kind==${Te.label}){
float r=hash(pick),a=atan(L.y,L.x)*.038,z=L.z-.045,w=finer.x*fwidth(z)+1e-5;vec3 ink=r<.3?vec3(.05,.10,.20):r<.55?vec3(.22,.05,.035):r<.8?vec3(.04,.11,.07):vec3(.05,.04,.035);
base=mix(base,base*vec3(.82,.76,.66),step(.6,fract(r*7.)));vec2 q=vec2(mod(a+.0597,.1194)-.0597,z);
float mark=1.-smoothstep(-w,w,abs(length(q-vec2(0.,.044))-.0085)-.0011),dot_=1.-smoothstep(-w,w,length(q-vec2(0.,.044))-.0042);
float band=1.-smoothstep(-w,w,abs(z-.0052)-.0030),rows=0.;for(int i=0;i<4;i++){float y=.0165+float(i)*.0045,half_=i==3?.017:.011-.002*float(i);rows=max(rows,(1.-smoothstep(-w,w,abs(z-y)-(i==3?.0016:.0006)))*step(abs(q.x),half_)*(i==3?step(.22,fract(q.x*330.+r*9.)):step(.3,hash2(vec2(floor(q.x*900.),float(i)+r)))));}
base=mix(base,ink,max(max(mark,dot_),max(band,rows))*.88);
}else if(kind==${Te.petal}){
float t=U.y-1.,x=U.x-1.,v=tileAt(vec2(x*3.1+hash(pick),t*.3)).a;base*=(.60+.55*t)*(.90+.18*v);base=mix(vec3(.60,.36,.045),base,smoothstep(.10,.36,t));dark=mix(.35,1.,smoothstep(.0,.55,t));
}else if(kind==${Te.moss}){float a=tileAt(flat_*3.).b;base*=mix(.5,2.1,smoothstep(.3,.7,a));dark=.5+a;}
else if(kind==${Te.marble}){
vec2 w=flat_*.42+tileAt(flat_*.21).bb*.35;float a=tileAt(w).b,b=tileAt(flat_*.9).b,v=abs(a-.5);bool green=what.x==${qt("Stone green")};
base=mix(base,green?vec3(.010,.026,.021):vec3(.37,.33,.285),smoothstep(.35,.7,b)*.6);base=mix(base,green?vec3(.62,.66,.56):vec3(.17,.13,.10),(green?.45:.62)*(1.-smoothstep(.0,green?.03:.022,v)));rough=.14;
}else if(kind==${Te.cells}){
vec2 c=vec2(L.x/.085,(abs(L.y)-.44)/.084),f=abs(fract(c)-.5),w=finer.x*fwidth(c)+1e-4;float near_=1.-smoothstep(.10,.36,max(w.x,w.y)),own=hash(floor(pick)*.37+step(0.,L.y)),v=hash2(floor(c)+own*31.);
base=mix(vec3(.014,.021,.082),vec3(.034,.047,.165),mix(own,v,mix(.25,.75,near_)));
float e=max(max(f.x,f.y),f.x+f.y-.43),wd=max(w.x,w.y),line=smoothstep(.472-wd,.480+wd*.4,e);base=mix(base,vec3(.52,.40,.25),mix(.07,line*.92,near_));
float x=L.x/.0125,g=finer.x*fwidth(x);base=mix(base,vec3(.17,.14,.15),.26*smoothstep(.43-g,.46,abs(fract(x)-.5))*(1.-smoothstep(.2,.5,g))*(1.-line));rough=.24;bend=(ax*(v-.5)+ay*(fract(v*7.)-.5))*.012*near_;
}else if(kind==${Te.tiles}){
vec2 h=U*3.2,s=vec2(1.,1.7320508),a=mod(h,s)-s*.5,b=mod(h-s*.5,s)-s*.5,g=dot(a,a)<dot(b,b)?a:b;g=abs(g);float e=max(g.x,dot(g,vec2(.5,.8660254))),w=finer.x*fwidth(e)+.004;
float n=tileAt(U*.21).b;base=mix(vec3(.012),vec3(.036,.036,.039),n)*mix(1.,.25,smoothstep(.46-w,.475,e)*min(1.,.03/w));rough=.5+.2*n;
}else if(kind==${Te.ship}){
float n=tileAt(vec2(L.x*.23+L.y*.23,L.z*.04)).b,f=tileAt(vec2(L.x*.1,L.z*1.4)).a;base*=.78+.32*n;rough=.36+.14*n+.10*f;bend=ay*(f-.5)*.03;
}else if(kind==${Te.glow}){
float on=.10+2.6*globes;
if(what.x==${qt("Light position")})glow=vec3(1.,.86,.66)*2.4;
else if(what.x==${qt("Light warm")})glow=lampTone*on;
else if(what.x==${qt("Light cool")})glow=base*(1.3+1.2*globes);
else if(what.x==${qt("Lamp opal")}){float f=max(0.,dot(N,V));glow=mix(vec3(1.,.50,.22),vec3(1.,.74,.46),f)*(.12+1.15*globes)*mix(.30,1.,f*sqrt(f));}
else if(what.x==${qt("Cabin window")})glow=vec3(1.,.74,.46)*.9;
else if(what.x==${qt("Lamp small")})glow=vec3(1.,.52,.21)*(.2+1.8*globes);
else glow=vec3(1.,.54,.22)*(.25+2.2*globes);
base=vec3(.6);
}else if(kind==${Te.backlight}){float a=tileAt(flat_*.35+tileAt(flat_*.2).b*.3).b;vec3 c=mix(vec3(.72,.19,.03),vec3(.95,.36,.085),smoothstep(.25,.5,a));c=mix(c,vec3(1.,.54,.20),smoothstep(.5,.75,a));glow=c*(.05+.55*globes);}
else if(kind==${Te.stars}){vec3 c=floor(L*46.),o=vec3(hash2(c.xy+c.z*3.1),hash2(c.yz+c.x*7.7),hash2(c.zx+c.y*1.3))-.5;float d=length(fract(L*46.)-.5-o*.5),r=hash2(c.xz+c.y*5.3);glow=vec3(.75,.86,1.)*smoothstep(.16,.05,d)*step(.80,r)*(.4+1.6*fract(r*37.));}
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
if(kind==${Te.leaf}&&what.x!=${qt("Olive leaf")}){vec3 to=normalize(V+normalize(grow.xyz+vec3(0.,.8,0.)));col+=(globes*B*lampMax*lampGain[zone]*5.*LAMPS+earthTone*A.rgb*.8)*dark*(.30*pow(max(0.,dot(M,to)),64.)+.008);}
col+=glow;
if(any(isnan(col))||any(isinf(col)))col=vec3(0.);
if(debug>.5){pixel=debug<1.5?vec4(A.rgb,1.):debug<2.5?vec4(vec3(A.a),1.):debug<3.5?vec4(develop(B*lampMax*LAMPS*3.),1.):debug<4.5?vec4(N*.5+.5,1.):vec4(vec3(float(zone&1),float((zone>>1)&1),float(zone>>2)),1.);return;}
pixel=vec4(develop(col),kind==${Te.glow}||kind==${Te.backlight}?.98039:1.);
}`,fs=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
uniform vec3 cameraPosition;uniform float probing;
${Eo}
${ls}
void main(){
int kind=int(look[what.x*3+2].y+.5),zone=what.y;vec3 tint=look[what.x*3].rgb;
vec3 N=normalize(G),V=normalize(cameraPosition-P);if(dot(N,V)<0.)N=-N;
float nv=dot(N,V),f=.030+.97*pow(1.-nv,5.);bool pane=kind==${Te.pane};
if(pane)f=(gl_FrontFacing==(mirrored>0.))?1.6*f/(1.+f):0.;
else f=kind==${Te.water}?f*.6:f*1.3+.03;
if(f<=0.)discard;
vec3 R=reflect(-V,N),c=mirror(P+N*.03*(pane?0.:1.),R,.035,zone);
float s=max(0.,dot(R,sunWay));c+=sunTone*sunAt(P+R*.02,sunWay)*(smoothstep(.99985,.99996,s)*14.+.05*pow(s,900.));
if(kind==${Te.glass}||kind==${Te.frosted}){
float clear=kind==${Te.frosted}?0.:step(.9,tint.r),edge=pow(1.-nv,2.);
vec3 lit=earthTone*.35+lampTone*globes*lampGain[zone]*.35+sunTone*.05;
float a=kind==${Te.frosted}?.62:clear>.5?.06+.25*edge:.45+.45*edge;
pixel=vec4(develop(c)*f+develop(tint*lit*(clear>.5?.5:1.))*a,min(1.,f+a));return;
}
pixel=vec4(develop(c)*f,f+(pane?.025:.05));
}`,ms=`precision highp float;precision highp int;precision highp sampler2D;
in vec3 position,next;in vec3 side;in float id,root;
uniform mat4 projectionMatrix,viewMatrix;uniform vec4 box;uniform vec3 cameraPosition;uniform sampler2D baked,bakedLamps;uniform float pixelSize;uniform vec2 part;
${is}
out vec3 P,D;out vec4 A;out vec3 B;out float along;
void main(){
vec4 m0,m1,m2,m3;copyOf(id,m0,m1,m2,m3);vec4 p=vec4(box.xyz+position*box.w,1.),n=vec4(box.xyz+next*box.w,1.);
vec3 a=vec3(dot(m0,p),dot(m1,p),dot(m2,p)),b=vec3(dot(m0,n),dot(m1,n),dot(m2,n));D=normalize(b-a)*side.z;P=a;along=side.y;
vec3 v=cameraPosition-a;float d=length(v),last=part.x<1.?smoothstep(0.,.18,1.-float(gl_VertexID/10)/(part.x*part.y)):1.,w=mix(.00135,.00025,along)/part.x*(part.x<1.?1.1:1.);w=max(w,pixelSize*d*.42)*last;
P+=normalize(cross(D,v))*side.x*w;
int k=int(m3.x+root+.5);ivec2 at=ivec2(k&4095,k>>12);A=texelFetch(baked,at,0);B=texelFetch(bakedLamps,at,0).rgb;A*=A;B*=B*B;
gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`,ds=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
uniform vec3 cameraPosition;uniform float probing;
${Eo}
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
}`;function us(r,e){let o=new Uint32Array(e),t=e/3,a=r.length-16,n=new Uint32Array(32),s=new Uint32Array(16),i=1+t,c=0,u=0,p=0,d=0,g=0,f=()=>{let m=0,l=128;for(let h=0;l>127;h+=7)l=r[i++],m|=(l&127)<<h;return u=u+(m>>>1^-(m&1))>>>0};for(let m=1;m<=t;m++){let l=r[m],h=l>>4,w=l&15;if(h<15){let _=n[p-1-h*2&31],A=n[p-2-h*2&31],y;w?w<13?y=s[d-1-w&15]:y=s[d++&15]=w===13?--u:w===14?++u:f():y=s[d++&15]=c++,n[p++&31]=A,n[p++&31]=y,n[p++&31]=y,n[p++&31]=_,o[g++]=_,o[g++]=A,o[g++]=y}else{let _=w>13,A=_?r[i++]:r[a+w],y=A>>4,x=A&15;_&&!A&&(c=0);let b=w===15?f():c++,F=y?_&&y===15?f():s[d-y&15]:c++,M=x?_&&x===15?f():s[d-x&15]:c++;s[d++&15]=b,(!y||_&&y===15)&&(s[d++&15]=F),(!x||_&&x===15)&&(s[d++&15]=M),n[p++&31]=b,n[p++&31]=F,n[p++&31]=F,n[p++&31]=M,n[p++&31]=M,n[p++&31]=b,o[g++]=b,o[g++]=F,o[g++]=M}}return o}var zn="globe.jpg",hs=["cinema","passage","restaurant","stairs","hall","hotel","room","observatory","hull","ship","wing","screen"],Pr=["cinema passage restaurant stairs screen hull ship wing","cinema passage restaurant stairs hall screen hull ship wing","passage restaurant stairs hall hotel cinema screen hull ship wing","stairs hall hotel observatory room hull ship wing","stairs hall hotel room observatory hull ship wing","hall hotel stairs observatory hull ship wing","room hotel hull ship wing",hs.join(" ")].map(r=>{let e=r.split(" ");return hs.map(o=>e.includes(o))});async function ps(){return Promise.all(["station-shape.bin","station-shape-2.bin","station-light.bin"].map(async r=>new Response(new Blob([await Bo(r)]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()))}function Pn(){let e=new Uint8Array(4194304),o=(g,f,m=g)=>{let l=f*7919+13,h=()=>(l=Math.imul(l^l>>>15,2246822519)+2654435769|0,l^=l>>>13,(l>>>0)/4294967296),w=new Float32Array(g*m),_=new Float32Array(g*m);for(let A=0;A<w.length;A++){let y=h()*6.28318;w[A]=Math.cos(y),_[A]=Math.sin(y)}return(A,y)=>{let x=A*g/1024,b=y*m/1024,F=Math.floor(x),M=Math.floor(b),T=x-F,L=b-M,R=T*T*T*(T*(T*6-15)+10),z=L*L*L*(L*(L*6-15)+10),P=(U,W)=>{let Z=(M+W)%m*g+(F+U)%g;return w[Z]*(T-U)+_[Z]*(L-W)},B=P(0,0),q=P(0,1);return(B+(P(1,0)-B)*R)*(1-z)+(q+(P(1,1)-q)*R)*z}},t=new Float32Array(1024*1024);{let g=77,f=()=>{g=g+1831565813|0;let l=Math.imul(g^g>>>15,1|g);return l=l+Math.imul(l^l>>>7,61|l)^l,((l^l>>>14)>>>0)/4294967296},m=66;for(let l=0;l<m*m;l++){let h=(l%m+1.1*f())*1024/m,w=(Math.floor(l/m)+1.1*f())*1024/m,_=7+f()*9,A=.55+f()*.45,y=f()*6.283,x=Math.cos(y),b=Math.sin(y),F=f()*6.283,M=3.4+f()*3.4,T=.12+.55*f(),L=Math.ceil(M*_/2.1),R=4.2+f()*1.2;for(let z=0;z<=L;z++){let P=F+M*z/L,B=_*(1-.45*z/L)*(1+.1*Math.sin(P*3+l)),q=B*Math.cos(P),U=B*A*Math.sin(P),W=h+q*x-U*b,Z=w+q*b+U*x,te=T+.08*Math.sin(Math.PI*z/L),Be=Math.round(W),E=Math.round(Z),Ie=Math.ceil(R);for(let ae=-Ie;ae<=Ie;ae++)for(let tt=-Ie;tt<=Ie;tt++){let dt=((Be+tt-W)**2+(E+ae-Z)**2)/(R*R);if(dt>=1)continue;let he=te-.32+.32*Math.sqrt(1-dt)+.03*Math.sin(z*1.3+tt*.9-ae*.7),Fe=(E+ae&1023)*1024+(Be+tt&1023);he>t[Fe]&&(t[Fe]=he)}}}}let a=o(256,3),n=[4,8,16,32,64,128].map((g,f)=>o(g,10+f)),s=o(170,30,14),i=o(14,31,170),c=o(340,40),u=o(128,41),p=g=>Math.max(0,Math.min(255,g*255));for(let g=0,f=0;g<1024;g++)for(let m=0;m<1024;m++,f+=4){e[f]=p(t[g*1024+m]*1.27),e[f+1]=p(.5+.62*(s(m,g)+i(m,g)));let l=0,h=.62;for(let w of n)l+=w(m,g)*h,h*=.6;e[f+2]=p(.5+l*.95),e[f+3]=p(.5+.75*c(m,g)+.35*u(m,g))}let d=new De(e,1024,1024);return d.wrapS=d.wrapT=Je,d.generateMipmaps=!0,d.minFilter=Pe,d.magFilter=J,d.anisotropy=8,d.needsUpdate=!0,d}function Cn(){let e=new Float32Array(262144),o=(i,c,u)=>{let p=Math.imul(i*374761393+c*668265263+u*1442695041|0,1274126177);return p=Math.imul(p^p>>>13,1103515245),((p^p>>>16)>>>0)/4294967296};for(let[i,c,u,p]of[[30,.74,1,.26],[67,.26,2,.22]]){let d=new Float32Array(i*i),g=new Float32Array(i*i),f=new Float32Array(i*i);for(let m=0;m<i;m++)for(let l=0;l<i;l++){let h=m*i+l;d[h]=.5+(o(l,m,u)-.5)*.92,g[h]=.5+(o(l,m,u+9)-.5)*.92,f[h]=.82+.18*o(l,m,u+5)}for(let m=0;m<512;m++)for(let l=0;l<512;l++){let h=(l+1.6*Math.sin(m*6.2832/512*5))*i/512,w=(m+1.6*Math.sin(l*6.2832/512*4))*i/512,_=Math.floor(h),A=Math.floor(w),y=9,x=9,b=1,F=0,M=0;for(let L=-1;L<=1;L++)for(let R=-1;R<=1;R++){let z=((A+L)%i+i)%i*i+((_+R)%i+i)%i,P=_+R+d[z]-h,B=A+L+g[z]-w,q=P*P+B*B;q<y&&(y=q,b=f[z],F=P,M=B)}for(let L=-1;L<=1;L++)for(let R=-1;R<=1;R++){let z=((A+L)%i+i)%i*i+((_+R)%i+i)%i,P=_+R+d[z]-h,B=A+L+g[z]-w,q=P-F,U=B-M,W=Math.hypot(q,U);W>1e-4&&(x=Math.min(x,((P+F)*q+(B+M)*U)/(2*W)))}let T=Math.min(1,Math.max(0,x/p));e[m*512+l]+=c*T*T*(3-2*T)*b}}let t=new Uint8Array(512*512*4),a=i=>Math.max(0,Math.min(255,i*255)),n=(i,c)=>e[(c&511)*512+(i&511)];for(let i=0,c=0;i<512;i++)for(let u=0;u<512;u++,c+=4)t[c]=a(.5+.9*(n(u-1,i)-n(u+1,i))),t[c+1]=a(.5+.9*(n(u,i-1)-n(u,i+1))),t[c+2]=a(n(u,i)),t[c+3]=255;let s=new De(t,512,512);return s.wrapS=s.wrapT=Je,s.generateMipmaps=!0,s.minFilter=Pe,s.magFilter=J,s.anisotropy=8,s.needsUpdate=!0,s}function vs(){let r,e=()=>r??={tile:Pn(),hide:Cn()},o={},t=u=>u.replaceAll("LAMPS","1.0000"),a=new mt({name:"station",glslVersion:ft,side:at,vertexShader:zr,fragmentShader:t(cs),uniforms:o}),n=new mt({name:"glass",glslVersion:ft,side:at,vertexShader:zr,fragmentShader:t(fs),uniforms:o,transparent:!0,depthWrite:!1,blending:Ka,blendSrc:Ma,blendDst:mr,blendSrcAlpha:Ma,blendDstAlpha:mr});function s(){let u=new oa,p=new xe;u.setAttribute("position",new rt(new Float32Array(9),3));for(let d of[a,n]){let g=new le(u,d);g.frustumCulled=!1,p.add(g)}return p}async function i(u,p,d){let g=new Uint8Array(p[0].byteLength+p[1].byteLength);g.set(new Uint8Array(p[0])),g.set(new Uint8Array(p[1]),p[0].byteLength);let f=new DataView(g.buffer).getUint32(0,!0),m=JSON.parse(new TextDecoder().decode(g.subarray(4,4+f))),l=g.subarray(4+f),h=v=>l.subarray(v[0],v[0]+v[1]),w=(v,C,G,V=1)=>{let H=h(v),O=new Uint16Array(C*G);for(let Q=0;Q<G;Q++){let Ce=2*Q*C,ee=Ce+C,j=0;for(let Y=0;Y<C;Y++){let $=H[Ce+Y]|H[ee+Y]<<8;j+=$>>>1^-($&1),O[Y*G+Q]=(j&65535)*V}}return O},_=(v,C)=>{let G=h(v),V=new Uint32Array(C),H=0;for(let O=0;O<C;O++){let Q=G[O]|G[C+O]<<8|G[2*C+O]<<16;H+=Q>>>1^-(Q&1),V[O]=H}return V},A=m.patches,y=4096,x=Math.ceil(A/y),b=new Uint8Array(p[2]),F=new Uint8Array(y*x*4),M=new Uint8Array(y*x*4);{let v=[0,0,0,0,0,0,0];for(let C=0;C<A;C++){for(let V=0;V<7;V++)v[V]=v[V]+b[V*A+C]&255;let G=C*4;F[G+1]=v[1],F[G]=v[0]+v[1]&255,F[G+2]=v[2]+v[1]&255,F[G+3]=v[3],M[G+1]=v[5],M[G]=v[4]+v[5]&255,M[G+2]=v[6]+v[5]&255}}let T=v=>{let C=new De(v,y,x);return C.needsUpdate=!0,C},L=new Ra(await da(zn));L.flipY=!1,L.needsUpdate=!0,L.colorSpace=Wr,L.wrapS=Je,L.generateMipmaps=!0,L.minFilter=Pe;let R=ua.at.map((v,C)=>new dr(C===0||C===2?384:256,{type:$e,generateMipmaps:!0,minFilter:Pe})),z=new dr(4),P=[10.2,33],B=[new D(0,.7,1.7),new D(0,.7,21.3),new D(0,-1.5,11.5)],q=new yo(d,B[0].clone(),P[0],24),U=new yo(d,new D(0,-1,11.5),P[1],44),W=[];for(let v of io){let C=Fr[v];W.push(new we(C[0],C[1],C[2],C[3]),new we(C[4],C[5],C[6],C[7]),new we(C[8],C[9],C[10]??0,0))}let Z=v=>v.map(C=>new D(C[0],C[1],C[2])),te=0;for(let v of m.parts)te+=v.crowd?v.count:v.inst.length;let Be=Math.ceil(te/1024),E=new Float32Array(4096*Be*4),Ie=new De(E,4096,Be,_t,xo),ae=new Float32Array(m.parts.length*8);m.parts.forEach((v,C)=>ae.set([v.lo[0],v.lo[1],v.lo[2],v.size,v.us],C*8));let tt=new De(ae,m.parts.length*2,1,_t,xo);tt.needsUpdate=!0,Object.assign(o,{...u,baked:{value:T(F)},bakedLamps:{value:T(M)},lampMax:{value:m.lampmax},tile:{value:e().tile},hide:{value:e().hide},globe:{value:L},copies:{value:Ie},shapes:{value:tt},look:{value:W},probing:{value:0},finer:{value:new fe(1,0)},expose:{value:1},night:{value:0},debug:{value:0},sunNear:{value:q.target.depthTexture},sunFar:{value:U.target.depthTexture},nearMatrix:{value:q.matrix},farMatrix:{value:U.matrix},shadowTexel:{value:new fe(1/d,1/d)},shadowReach:{value:new fe(...P)},pixelSize:{value:.001},boxAt:{value:Z(ua.at)},boxLo:{value:Z(ua.lo)},boxHi:{value:Z(ua.hi)},lampGain:{value:[...ua.lamps]},crowd:{value:0},crowdShade:{value:q.target.depthTexture},crowdMatrix:{value:new re},guestN:{value:0},guestAt:{value:Array.from({length:23},()=>new we)}}),R.forEach((v,C)=>o["room"+C]={value:v.texture});let dt=new mt({name:"shadow",glslVersion:ft,colorWrite:!1,side:at,vertexShader:ns,fragmentShader:"precision highp float;void main(){}",uniforms:o}),he=v=>(v.frustumCulled=!1,v.matrixAutoUpdate=!1,v),Fe=new Fo,Se=new Fo,S=[],Ge=(v,C,G)=>{let V=he(new le(v,C));return V.name=G.name,V},pe=[],be=0,je=0,ie=0,xt=[],Lt=[],St=new Int32Array(512),Oe;m.parts.forEach((v,C)=>{let G=h(v.skin),V=h(v.none),H=_(v.spot,v.n),O=new Uint32Array(v.n),Q=v.kind==="glass",Ce=m.mats.map(ve=>io.indexOf(ve));for(let ve=0;ve<v.n;ve++)O[ve]=(Ce[G[ve]]<<24|(V[ve>>3]>>7-(ve&7)&1?16777215:H[ve]))>>>0;let ee=new rt(w(v.pos,v.n,3,v.f),3,!0),j=new rt(w(v.nor,v.n,2),2),Y=new rt(w(v.uv,v.n,2),2),$=new rt(O,1);$.gpuType=Kr;let ze=us(h(v.ix),v.ix[2]),Me=new rt(v.n<65536?new Uint16Array(ze):ze,1),Ke=[],ce=[];{let ve=0;for(let Qe of v.cn)ce.push(ve),Ke.push(Qe.map(oe=>{let Ae=ve;return ve+=oe,Ae}));ce.push(ve)}let X=v.crowd?v.count:v.inst.length,ke=v.crowd?new Float32Array(h(v.m).slice().buffer):null,Ne=v.crowd?h(v.pz):null,Ze=v.crowd?h(v.zn):null,me=new D(...v.ball[0].slice(0,3)),Ee=v.ball[0][3],Bt=[],Pa=new Map,lo=[],co=[],Tt=Me.array instanceof Uint16Array?5123:5125,ba=Me.array.BYTES_PER_ELEMENT,Da=(ve,Qe,oe,Ae)=>{let qe=new ma;qe.setAttribute("position",ee),Ae&&(qe.setAttribute("oct",j),qe.setAttribute("uv",Y),qe.setAttribute("spot",$)),qe.setAttribute("id",new Xt(new Float32Array([Qe]),1)),qe.setIndex(Me),qe.instanceCount=1;let Ft=ve.length,ct={mesh:Ge(qe,oe,v),geometry:qe,starts:new Int32Array(Ft),counts:new Int32Array(Ft),ones:new Int32Array(Ft).fill(1),n:0,entries:ve};return ct.mesh.onAfterRender=Ht=>{if(ct.n<2)return;let Vt=Ht.getContext();if(Oe===void 0&&(Oe=Vt.getExtension("WEBGL_multi_draw")),Oe){for(let ut=1;ut<ct.n;ut++)St[ut-1]=ct.starts[ut]*ba;Oe.multiDrawElementsInstancedWEBGL(Vt.TRIANGLES,ct.counts,1,Tt,St,0,ct.ones,0,ct.n-1)}else for(let ut=1;ut<ct.n;ut++)Vt.drawElementsInstanced(Vt.TRIANGLES,ct.counts[ut],Tt,ct.starts[ut]*ba,1)},ct};for(let ve=0;ve<X;ve++){let Qe=be++,oe=Qe*16,Ae=v.crowd?null:v.inst[ve],qe,Ft;if(Ae){for(let de=0;de<12;de++)E[oe+de]=Ae[de];E[oe+12]=Ae[12],qe=Ae[13],Ft=Ae[14];let it=Ae[15];if(it&&(it[0]==="door"||it[1]!=="Wing root")){let de=Ae.slice(0,12),Qt=new re().set(de[0],de[1],de[2],de[3],de[4],de[5],de[6],de[7],de[8],de[9],de[10],de[11],0,0,0,1);pe.push(it[0]==="door"?{id:Qe,rest:Qt,door:it[1]}:{id:Qe,rest:Qt,wing:{what:it[1],k:it[2],side:it[3]}})}}else E.set(ke.subarray(ve*12,ve*12+12),oe),E[oe+12]=v.base<0?-1:v.base+ve*v.nc,qe=Ne[ve],Ft=Ze[ve];E[oe+13]=qe,E[oe+14]=C;let ct=Math.hypot(E[oe],E[oe+4],E[oe+8]),Ht=E[oe]*me.x+E[oe+1]*me.y+E[oe+2]*me.z+E[oe+3],Vt=E[oe+4]*me.x+E[oe+5]*me.y+E[oe+6]*me.z+E[oe+7],ut=E[oe+8]*me.x+E[oe+9]*me.y+E[oe+10]*me.z+E[oe+11],ya=Ee*ct;if(C===m.fur.group&&Lt.push(Qe),v.cut){let it=v.ball.map((de,Qt)=>({ids:[Qe],x:E[oe]*de[0]+E[oe+1]*de[1]+E[oe+2]*de[2]+E[oe+3],y:E[oe+4]*de[0]+E[oe+5]*de[1]+E[oe+6]*de[2]+E[oe+7],z:E[oe+8]*de[0]+E[oe+9]*de[1]+E[oe+10]*de[2]+E[oe+11],r:de[3]*ct,one:de[3]*ct,zone:Ft,part:C,bit:ie++,piece:Qt}));lo.push(Da(it,Qe,a,!0)),co.push(Da(it,Qe,dt,!1),Da(it,Qe,dt,!1)),Bt.push(...it);continue}if(!v.crowd){Bt.push({ids:[Qe],x:Ht,y:Vt,z:ut,r:Ft===10?ya+(Math.abs(Ht)>9?1:0):ya,one:ya,zone:Ft,part:C,bit:ie++,piece:0});continue}let mo=[Math.floor(Ht/2),Math.floor(Vt/2),Math.floor(ut/2),Ft].join(),ht=Pa.get(mo);if(!ht)Pa.set(mo,{ids:[Qe],x:Ht,y:Vt,z:ut,r:ya,one:ya,zone:Ft,part:C,bit:ie++,piece:0});else{let it=Math.hypot(Ht-ht.x,Vt-ht.y,ut-ht.z);if(it+ya>ht.r){let de=(ht.r+it+ya)/2,Qt=(de-ht.r)/Math.max(it,1e-6);ht.x+=(Ht-ht.x)*Qt,ht.y+=(Vt-ht.y)*Qt,ht.z+=(ut-ht.z)*Qt,ht.r=de}ht.ids.push(Qe)}}Bt.push(...Pa.values()),je+=v.k/3*X;let Ua=(ve,Qe,oe)=>{let Ae=new ma;Ae.setAttribute("position",ee),oe&&(Ae.setAttribute("oct",j),Ae.setAttribute("uv",Y),Ae.setAttribute("spot",$));let qe=new Xt(new Float32Array(X),1);return qe.setUsage(Ao),Ae.setAttribute("id",qe),Ae.setIndex(Me),Ae.setDrawRange(ce[ve],ce[ve+1]-ce[ve]),Ae.instanceCount=0,{geometry:Ae,id:qe,mesh:Ge(Ae,Qe,v)}},fo=v.name.startsWith("Screw"),Ca={entries:Bt,sets:v.cut?[]:v.lv.map((ve,Qe)=>Ua(Qe,Q?n:a,!0)),cuts:lo,from:Ke,glass:Q,screw:fo,shape:v,care:Q||/^\w+\/(?!outside)/.test(v.name)?6:1};for(let ve of[...Ca.sets,...lo])(Q?Se:Fe).add(ve.mesh);if(!Q&&!fo){let ve=v.lv.reduce((oe,Ae,qe)=>Ae<=(v.crowd?.008:.0021)?qe:oe,0),Qe=v.lv.length;Ca.shade=[{level:ve,cuts:co.filter((oe,Ae)=>!(Ae&1)),set:v.cut?void 0:Ua(ve,dt,!1)},{level:Qe,cuts:co.filter((oe,Ae)=>Ae&1),set:v.cut?void 0:Ua(Qe,dt,!1)}],[q,U].forEach((oe,Ae)=>{let qe=Ca.shade[Ae];qe.set&&oe.scene.add(qe.set.mesh);for(let Ft of qe.cuts)oe.scene.add(Ft.mesh)})}S.push(Ca)});let Pt=new re,ha=new re,$t=Object.entries(m.doors).map(([v,[C,G,V]])=>{let H=new re().fromArray(C).transpose();return{k:Number(v),hinge:H,back:H.clone().invert(),open:G,slide:!!V,now:V?1:0,want:0,at:new D().setFromMatrixPosition(H)}}),za=Object.fromEntries(Object.entries(m.wings).map(([v,C])=>[v,new re().fromArray(C).transpose()])),gt=(v,C)=>{let G=C.elements,V=v*16;for(let H=0;H<3;H++)for(let O=0;O<4;O++)E[V+H*4+O]=G[O*4+H]},vt=new re().set(1,0,0,0,0,0,1,0,0,-1,0,0,0,0,0,1),wt=1,bt=new Map;for(let v of S)for(let C of v.entries)C.ids.length===1&&bt.set(C.ids[0],C);function ea(v){wt=v;let C=1.02,G=12.85,V=2*C-.0016,H=V/2,O=.016+(V-.016)*v,Q=Math.sqrt(Math.max(0,C*C-O*O/4)),Ce=Math.atan2(Q,O/2);for(let ee of pe)if(ee.wing){let{what:j,k:Y,side:$}=ee.wing,ze=[G+(Y-1)*O,0,0],Me=0,Ke=4;j==="Panela"?Me=-Ce:j==="Panelb"?(ze=[ze[0]+O/2,0,Q],Me=Ce):j==="Mast bay"?(ze=[Math.max(G-1.24,G+(Y-1)*H-(1-v)*(26*H-.05)),0,0],Ke=.9):ze=[G+13*O,0,0],Pt.makeRotationY(Me),Pt.setPosition(ze[0],ze[1],ze[2]),Pt.premultiply(za[$]),gt(ee.id,Pt);let ce=bt.get(ee.id);ce&&(ce.x=Pt.elements[12],ce.y=Pt.elements[13],ce.z=Pt.elements[14],ce.r=Ke)}Ie.needsUpdate=!0,lt=!0,q.again(),U.again()}function qa(v,C){let G=!1;for(let V of $t){if(v&&(V.want=Math.abs(v.y-1.4-V.at.y)<1.2&&Math.hypot(v.x-(V.slide?0:V.at.x),v.z-V.at.z)<(V.slide?2.3:1.45)?1:0),Math.abs(V.now-V.want)<.001)continue;let H=C/(V.slide?1.15:.9);V.now+=nt.clamp(V.want-V.now,-H,H),G=!0;let O=V.now*V.now*(3-2*V.now);V.slide?ha.makeTranslation(V.open*(O-1),0,0):ha.makeRotationZ(V.open*O),Pt.copy(V.hinge).multiply(ha).multiply(V.back);for(let Q of pe)if(Q.door===V.k){let Ce=Pt.clone().multiply(Q.rest);gt(Q.id,Ce);let ee=bt.get(Q.id);ee&&(ee.r=2.6)}}return G&&(Ie.needsUpdate=!0,lt=!0),G}for(let v of bt.values())pe.some(C=>C.id===v.ids[0]&&C.door)&&(v.r=2.6);{let v=m.fur,C=w(v.pos,v.n*5,3),G=h(v.root),V=v.n*10,H=new Uint16Array(V*3),O=new Uint16Array(V*3),Q=new Float32Array(V*3),Ce=new Float32Array(V),ee=new Uint32Array(v.n*24),j=Math.floor(v.n*.6180339),Y=(Me,Ke)=>Ke?Y(Ke,Me%Ke):Me;for(;Y(j,v.n)>1;)j++;for(let Me=0,Ke=0,ce=0;Me<v.n;Me++)for(let X=0,ke=Me*j%v.n;X<5;X++){let Ne=(ke*5+X)*3,Ze=X<4?Ne+3:Ne-3;for(let me of[-1,1]){for(let Ee=0;Ee<3;Ee++)H[Ke*3+Ee]=C[Ne+Ee],O[Ke*3+Ee]=C[Ze+Ee];Q.set([me,X/4,X<4?1:-1],Ke*3),Ce[Ke]=G[ke]|G[v.n+ke]<<8,Ke++}if(X<4){let me=(Me*5+X)*2;ee.set([me,me+1,me+2,me+1,me+3,me+2],ce),ce+=6}}let $={position:new rt(H,3,!0),next:new rt(O,3,!0),side:new rt(Q,3),root:new rt(Ce,1)},ze=new rt(ee,1);je+=v.n*8*Lt.length,c=he(new Fo);for(let[Me,Ke]of Lt.entries()){let ce=new ma;for(let[Ze,me]of Object.entries($))ce.setAttribute(Ze,me);ce.setIndex(ze),ce.setAttribute("id",new Xt(new Float32Array([Ke]),1)),ce.instanceCount=1;let X=new mt({name:"sheepskin",glslVersion:ft,side:at,vertexShader:ms,fragmentShader:t(ds),uniforms:{...o,box:{value:new we(...v.lo,v.size)},part:{value:new fe(1,v.n)}}}),ke=he(new le(ce,X)),Ne=S[v.group].entries[Me];ke.renderOrder=900,c.add(ke),xt.push({mesh:ke,entry:Ne,part:X.uniforms.part.value})}Fe.add(c)}let Ut=he(new le(new At(ue.half*2,ue.high*2).translate(ue.x,ue.y,ue.z),new mt({name:"film",glslVersion:ft,vertexShader:"precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"precision highp float;out vec4 pixel;void main(){pixel=vec4(0.);}"})));Ut.renderOrder=901,Ut.visible=!1,Fe.add(Ut);let pa=new oa;pa.setAttribute("position",new rt(new Float32Array(h(m.proxy.pos).slice().buffer),3)),pa.addGroup(0,m.proxy.fixed,0),pa.addGroup(m.proxy.fixed,m.proxy.n-m.proxy.fixed,1);let He=()=>new Qr({color:0,side:at}),va=He(),Ct=he(new le(pa,[He(),va])),Xe={ship:!0,screen:!1,small:!0,fine:!0,all:!1},Kt=new zo,ta=new re,Rt=new Float32Array(17),lt=!0,Nt=0,ra=-1,ia=1080,so=1250,Ia=(v,C)=>{if(!v)return;let G=v.id.array,V=v.geometry.instanceCount===C.length;for(let H=0;H<C.length;H++)G[H]!==C[H]&&(G[H]=C[H],V=!1);v.geometry.instanceCount=C.length,v.mesh.visible=C.length>0,V||(v.id.clearUpdateRanges(),v.id.addUpdateRange(0,C.length),v.id.needsUpdate=!0)},xa=v=>(v!==9||Xe.ship)&&(v!==11||Xe.screen),yt=m.see.wide,ja=m.see.rows,Ha=new Uint16Array(h(m.see.map).slice().buffer),Qa=new Uint8Array(ja*yt);{let v=h(m.see.bits);for(let C=0;C<ja;C++)for(let G=0;G<yt;G++)Qa[C*yt+G]=v[G*ja+C]^(C?Qa[(C-1)*yt+G]:0)}function Wt(v){if(Xe.all)return null;let C=-1;if(Ba(v)!==7){let V=Math.floor((v.x+5.8)/1.45),H=Math.floor((v.y+4)/1.45),O=Math.floor((v.z+5.8)/1.45);V>=0&&H>=0&&O>=0&&V<8&&H<7&&O<24&&(C=(O*7+H)*8+V)}else{let V=[v.x,v.y-.3,v.z-11.5],H=V.map(Math.abs),O=H[0]>=H[1]&&H[0]>=H[2]?0:H[1]>=H[2]?1:2;if(Math.hypot(...V)>=15){let Q=Ce=>Math.min(5,Math.max(0,Math.floor((Ce/H[O]+1)*3)));C=1344+((O*2+(V[O]>0?1:0))*6+Q(V[(O+2)%3]))*6+Q(V[(O+1)%3])}}let G=C<0?0:Ha[C];return G?Qa.subarray((G-1)*yt,G*yt):null}function sa(v,C,G,V,H=1e9){Nt=0;let O=G*Math.min(1,(Xe.fine?2200:so)/ia),Q=C?.planes,Ce=Pr[V],ee=[],j=Wt(v);for(let Y of S){let $=Y.shape.lv,ze=Y.care,Me=$.map(()=>[]),Ke=X=>{if(!Ce[X.zone]||!xa(X.zone)||j&&!(j[X.bit>>3]>>(X.bit&7)&1))return-1;let ke=X.x-v.x,Ne=X.y-v.y,Ze=X.z-v.z,me=Math.max(.05,Math.sqrt(ke*ke+Ne*Ne+Ze*Ze)-X.r);if(me>H||X.one*2*G/me<1.3)return-1;if(Q){for(let Ee of Q)if(Ee.normal.x*X.x+Ee.normal.y*X.y+Ee.normal.z*X.z+Ee.constant<-X.r)return-1}return me},ce=X=>{let ke=$.length-1;for(;ke&&$[ke]*ze*O/X>=(ke>1?1.05:.85);)ke--;return ke};if(!Y.screw||Xe.small){for(let X of Y.cuts){let ke=[];for(let Ne of X.entries){let Ze=Ke(Ne);Ze>=0&&ke.push([Ze,Ne])}ke.sort((Ne,Ze)=>Ne[0]-Ze[0]),X.n=ke.length,X.mesh.visible=X.n>0,X.n&&(ke.forEach(([Ne,Ze],me)=>{let Ee=ce(Ne),Bt=Y.shape.cn[Ee][Ze.piece];me?X.starts[me]=Y.from[Ee][Ze.piece]:X.geometry.setDrawRange(Y.from[Ee][Ze.piece],Bt),X.counts[me]=Bt,Nt+=Bt/3}),ee.push([ke[0][0],X.mesh]))}if(!Y.cuts.length)for(let X of Y.entries){let ke=Ke(X);ke>=0&&Me[ce(ke)].push([ke,X.ids])}}else for(let X of Y.cuts)X.n=0,X.mesh.visible=!1;Y.sets.forEach((X,ke)=>{let Ne=Me[ke];Ne.sort((me,Ee)=>me[0]-Ee[0]);let Ze=[];for(let me of Ne)for(let Ee of me[1])Ze.push(Ee);Ia(X,Ze),Nt+=Ze.length*X.geometry.drawRange.count/3,!Y.glass&&Ne.length&&ee.push([Ne[0][0]+ke*.005,X.mesh])})}if(ee.sort((Y,$)=>Y[0]-$[0]),ee.forEach((Y,$)=>Y[1].renderOrder=$),c.visible=Ce[0]&&Xe.small&&Math.hypot(v.x,v.y-2,v.z-4)<16,c.visible)for(let Y of xt){let $=Y.entry,ze=Math.max(.05,Math.hypot($.x-v.x,$.y-v.y,$.z-v.z)-$.r);Y.mesh.visible=!(j&&!(j[$.bit>>3]>>($.bit&7)&1))&&!Q?.some(Me=>Me.normal.x*$.x+Me.normal.y*$.y+Me.normal.z*$.z+Me.constant<-$.r),Y.part.x=Math.min(1,Math.max(.12,.0014*G/ze)),Y.mesh.geometry.setDrawRange(0,Math.ceil(m.fur.n*Y.part.x)*24),Y.mesh.visible&&(Nt+=m.fur.n*Y.part.x*8)}Ut.visible=Xe.screen&&Ce[11]}let tr=new re;function ar(v,C,G,V=null){if(ta.multiplyMatrices(v.projectionMatrix,v.matrixWorldInverse),V){let O=V.x1-V.x0,Q=V.y1-V.y0;ta.premultiply(tr.set(1/O,0,0,(1-V.x0-V.x1)/O,0,1/Q,0,(1-V.y0-V.y1)/Q,0,0,1,0,0,0,0,1))}let H=!lt&&G===ra&&Rt[16]===C;for(let O=0;O<16;O++)Math.abs(Rt[O]-ta.elements[O])>1e-5&&(H=!1,Rt[O]=ta.elements[O]);H||(Rt[16]=C,ra=G,lt=!1,ia=C,Kt.setFromProjectionMatrix(ta),sa(v.position,Kt,C/(2*Math.tan(v.fov*Math.PI/360)),G))}let ge=-1,Va="",na=!1,Ga=(v,C)=>{let G=v.last;return!(G.angleTo(C)<(v===U?.0018:9e-4)&&G.lengthSq())},It=new D,la=new D;function Oa(v,C,G,V){It.set(0,0,1),Math.abs(C.z)>.9&&It.set(1,0,0),la.crossVectors(C,It).normalize(),It.crossVectors(la,C).normalize();let H=O=>{if(!xa(O.zone))return!1;let Q=O.x-G.x,Ce=O.y-G.y,ee=O.z-G.z,j=V+O.r;return Math.abs(Q*It.x+Ce*It.y+ee*It.z)<j&&Math.abs(Q*la.x+Ce*la.y+ee*la.z)<j};for(let O of S){let Q=O.shade?.[v];if(!Q)continue;if(Q.set){let j=[];if(!(v&&O.shape.crowd&&O.shape.size<.05)){for(let Y of O.entries)if(H(Y))for(let $ of Y.ids)j.push($)}Ia(Q.set,j)}let Ce=O.shape.cn[Q.level],ee=O.from[Q.level];for(let j of Q.cuts){j.n=0;let Y=-1;for(let $ of j.entries)H($)&&(ee[$.piece]===Y?j.counts[j.n-1]+=Ce[$.piece]:(j.starts[j.n]=ee[$.piece],j.counts[j.n++]=Ce[$.piece]),Y=ee[$.piece]+Ce[$.piece]);j.mesh.visible=j.n>0,j.geometry.setDrawRange(j.starts[0],j.counts[0])}}}function or(v,C,G){let V=G===7?-2:G===0||G===5?0:G===3||G===1?2:1,H=String(Xe.ship)+Xe.screen;(V!==-2&&V!==ge||H!==Va)&&(V!==-2?ge=V:ge<0&&(ge=0),Va=H,q.middle.copy(B[ge]),q.again(),U.again());let O=Ga(q,C);O&&(Oa(0,C,B[ge],P[0]),q.draw(v,C));let Q=(!O||!na)&&Ga(U,C);return Q&&(Oa(1,C,B[2],P[1]),U.draw(v,C)),na=!0,O||Q}let jt=new Zr(.05,60,R[0]),aa=new xe;aa.background=null;let no=ua.at.map(()=>({sun:new D,tone:-1,lamps:-1,screen:!1,room:-1})),ga=0,rr=[[0],[1],[2],[4],[4,5],[5],[6]];function ir(v,C,G,V=!1){if(C===6||C===4){let ee=1e9;ur.forEach((j,Y)=>{let $=Math.hypot(G.x-j.side*2.4,G.z-(j.lo+j.hi)/2);$<ee&&(ee=$,ga=Y)})}let H=o.sunWay.value,O=o.sunTone.value.g+o.earthTone.value.g*3,Q=o.globes.value,Ce=V?ua.at.map((ee,j)=>j):[C,...[0,1,2,3,4,5,6].filter(ee=>ee!==C&&Pr[C][[0,1,2,4,5,7,6][ee]])].filter(ee=>ee<7);for(let ee of Ce){let j=no[ee];if(!V&&H.angleTo(j.sun)<.02&&Math.abs(O-j.tone)<.04+.06*j.tone&&Math.abs(Q-j.lamps)<.08&&j.screen===Xe.screen&&(ee!==6||j.room===ga))continue;if(j.sun.copy(H),j.tone=O,j.lamps=Q,j.screen=Xe.screen,j.room=ga,ee===6){let ce=ur[ga];o.boxAt.value[6].set(ce.side*2.4,-2.2,(ce.lo+ce.hi)/2),o.boxLo.value[6].set(ce.side>0?.8:-4.4,-3.8,ce.lo),o.boxHi.value[6].set(ce.side>0?4.4:-.8,-.95,ce.hi)}let Y=Fe.parent,$=v.autoClear,ze=v.getClearColor(new Dt),Me=v.getClearAlpha(),Ke=Xe.small;jt.renderTarget=R[ee],jt.position.copy(o.boxAt.value[ee]),jt.updateMatrixWorld(),Xe.small=!1,sa(jt.position,null,120,[0,1,2,3,4,5,6][ee],14),Xe.small=Ke,aa.add(Fe),o.probing.value=1;for(let ce=0;ce<7;ce++)o["room"+ce].value=z.texture;if(Ut.visible=!1,c.visible=!1,v.autoClear=!0,v.setClearColor(0,0),jt.update(v,aa),o.probing.value=0,R.forEach((ce,X)=>o["room"+X].value=ce.texture),v.autoClear=$,v.setClearColor(ze,Me),Y?.add(Fe),lt=!0,!V)return!0}return V}let sr=new oi({...m.nav,h:w(m.nav.at,m.nav.shape[0]*m.nav.shape[1]*m.nav.shape[2],1)});return Ie.needsUpdate=!0,{targets:[q,U,R,z],solidMat:a,define:t,solid:Fe,glass:Se,proxy:Ct,chairs:v=>m.parts.filter(C=>C.name===v&&C.inst).slice(0,1).flatMap(C=>C.inst.map(G=>({at:new D(G[3],G[7],G[11]),ahead:new D(G[1],G[5],G[9]).normalize()}))),uniforms:o,triangles:je,floor:sr,shown:Xe,pick:ar,shadows:or,look:ir,foldWings:ea,openDoors:qa,zoneAt:Ba,doors:$t,groups:S,sees:v=>Pr[v][0],get count(){return Nt},get wings(){return wt},again(){q.again(),U.again()},refresh(){va.visible=Xe.ship,lt=!0,Va="x"}}}let c;return{shells:s,preparePatterns:e,createModel:i}}function er(r){let e=new Set;function o(t){if(!(!t||typeof t!="object"||ArrayBuffer.isView(t)||e.has(t))){if(e.add(t),t.isTexture){t.image?.close?.(),t.dispose();return}if(t.isRenderTarget||t.isBufferGeometry){t.dispose();return}if(t.isMaterial){o(t.uniforms),o(t.map),t.dispose();return}if(t.isObject3D){o(t.geometry),o(t.material),o(t.children),t.sky&&o(t.sky),t.steady&&o(t.steady);return}if(t instanceof Map||t instanceof Set){for(let a of t.values())o(a);return}if(!(t instanceof ArrayBuffer||t instanceof EventTarget||t.isWebGLRenderer))for(let a of Object.values(t))o(a)}}o(r)}var Wa=nt.clamp;function mc(r,e={}){let o=r.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"});if(!o)throw Error("WebGL 2 unavailable");let t=o,a=new ei({canvas:r,context:t,antialias:!1}),n=new xe,s=new Ro(60,1,.05,400),i=new AbortController,{signal:c}=i,u=ti.slice(),p=u,{createModel:d,shells:g,preparePatterns:f}=vs(),m=!1,l=!1,h=!1,w=!1,_=0,A=()=>{},y=[n],x=()=>c.throwIfAborted(),b=z=>(m&&(er(z),x()),y.push(z),z),F=()=>{},M,T=R().then(z=>{x(),M=z});function L(){if(!m){m=!0,l=!1,i.abort(),cancelAnimationFrame(_);try{A(),document.pointerLockElement===r&&document.exitPointerLock(),er(y)}finally{y.length=0,n.clear();try{a.dispose()}finally{a.forceContextLoss()}}}}return{ready:T,dispose:L,places:$a,seats:u,camera:s,renderer:a,get film(){return M.film},get view(){return M.view},get frames(){return M?.frames??0},start(){!m&&M&&!l&&(l=!0,M.start())},stop(){l=!1,cancelAnimationFrame(_),_=0,M?.stop()},player(z){M?.player(z)},playing(z){w!==z&&(w=z,M?.playback())},calm(z){h=z,M?.calm(z)},creatures(z,P){return M?.invite(z,P)},moment(z){M?.goTo(z)},sit(z){M?.go("sit",z)},go(z,P,B=!1){M?.go(z,P,B)},press(z,P){M?.press(z,P)},center(){M?.center()},zoom(z){M?.zoom(z)},look(z,P){M?.turnBy(z,P)},redraw(){M?.redraw()}};async function R(){let P=()=>{!_&&l&&!document.hidden&&!m&&(_=requestAnimationFrame(k=>{try{ve(k)}catch(K){l=!1,e.onError?.(K)}}))},B=b($i(a,n,s,P,F,!0)),q=si(a,!!e.lite);A=()=>q.dispose();let U={...B.light,lampTone:{value:new Dt(1,.6,.27)},globes:{value:0},filmGain:{value:1},filmOn:{value:0},beat:{value:0},film:{value:q.texture},tiltSin:{value:0},tiltCos:{value:1}},W=new $o(U.film,ue,U.beat);W.longest=22,W.steady=!0,W.cover=B.space.cover;let Z=b(g()),te=setTimeout(()=>{m||b(f())},30),Be=W.prepare(a,Z,s);A=()=>{clearTimeout(te),q.dispose()},b(W);let[E]=await Promise.all([ps().then(k=>(x(),d(U,k,4096))).then(b),B.jobs,Be]);if(x(),!B.ready)throw Error("Earth preparation failed");for(let[k,K,I]of[["Dining chair | denim blue","Restaurant chair",1.17],["Bar stool | denim blue","Bar stool",1.42],["Club chair","Armchair",1.12]])for(let N of E.chairs(k))u.some(se=>se.at.distanceTo(N.at)<.5)||u.push({id:u.length,label:K,kind:"chair",at:N.at,turn:new fa().setFromAxisAngle(new D(0,1,0),Math.atan2(-N.ahead.x,-N.ahead.z)),eye:new D(0,I,.04)});n.add(E.solid,E.glass,E.proxy);let Ie=new De(new Uint8Array([0,0,0,255]),1,1);Ie.needsUpdate=!0,b(Ie),n.traverse(k=>{k.matrixAutoUpdate=k===B.space});let ae=null,tt=!1,dt=!1,he;async function Fe(k,K){if(he=K,tt=k,ae){k&&ae.retry(),K&&ae.seating(K),ae.show(k),ze=!0,jt="",E.refresh(),P();return}if(!k||dt||m)return;dt=!0;let I;try{let{createGuests:N}=await import("./station-guests.js?v=63baf850d68d63bb");if(x(),!tt)return;I=await N(a,E.uniforms,q,P,{lite:!!e.lite}),x(),I.onFailure(()=>{m||e.onGuestError?.()}),I.settings.lively=!h,I.show(!1),await W.prepare(a,I.sample(),s),x(),n.add(I.root),ae=I,he&&I.seating(he),I.show(tt),ze=!0,jt="",P()}catch(N){throw I?.dispose(),I&&er(I.root),N}finally{dt=!1}}let Se=new Jo,S={kind:"back",seat:ai,place:"door",yaw:0,tilt:0,far:19,fov:58},Ge=new D(0,1.5,7.4),pe=new D,be=new fa,je=new fa,ie=new D,xt=new D(1,0,0),Lt=new D(0,1,0),St=1.5,Oe=1,Pt=new D,ha=new fa,$t=58,za=58,gt=new Set,vt={x:0,y:0},wt={x:0,y:0},bt=new D,ea=(k,K)=>{ge&&(k||K)&&Se.look(),vt.x+=k,vt.y=Wa(S.tilt+vt.y+K,-1.5,1.5)-S.tilt,h&&qa(),P()},qa=()=>{S.yaw+=vt.x,S.tilt+=vt.y,vt.x=vt.y=wt.x=wt.y=0},Ut=()=>Math.abs(vt.x)+Math.abs(vt.y)>1e-5||Math.abs(wt.x)+Math.abs(wt.y)>2e-4;function pa(k){if(!Ut()){vt.x=vt.y=wt.x=wt.y=0;return}let K=10.5,I=Math.max(1,Math.ceil(k/.006)),N=k/I;for(let se=0;se<I;se++)for(let ne of["x","y"]){wt[ne]+=(vt[ne]*K*K-2*K*wt[ne])*N;let ye=wt[ne]*N;vt[ne]-=ye,ne==="x"?S.yaw+=ye:S.tilt=Wa(S.tilt+ye,-1.5,1.5)}}let He=0,va=new D,Ct=new D(ue.x,ue.y,ue.z),Xe=(k,K)=>{ie.copy(K).sub(k),S.yaw=Math.atan2(ie.x,-ie.z),S.tilt=Math.atan2(ie.y,Math.hypot(ie.x,ie.z))};function Kt(){if(S.kind==="sit"){let k=u[S.seat];pe.copy(k.eye).applyQuaternion(k.turn).add(k.at)}else if(S.kind==="place")pe.set(...$a[S.place].eye);else if(S.kind==="back")pe.set(0,3.24,7.95);else if(S.kind==="walk")pe.set(Ge.x,St+1.66,Ge.z);else if(S.kind==="tour")if(ts(He,pe,va))Xe(pe,va);else{let k=(He-Et)/(ro-Et);S.yaw=-.5-k*3.7,S.tilt=-.34+.3*k,ie.set(0,0,1).applyAxisAngle(xt,S.tilt).applyAxisAngle(Lt,-S.yaw),pe.set(0,.2,11.5).addScaledVector(ie,40-6*k)}be.setFromAxisAngle(Lt,-S.yaw).multiply(je.setFromAxisAngle(xt,S.tilt)),S.kind==="outside"&&(ie.set(0,0,1).applyQuaternion(be),pe.set(0,.4,11.5).addScaledVector(ie,S.far))}let ta=E.floor;function Rt(){let k=S.kind==="outside"||S.kind==="back"||S.kind==="tour"&&He>=Et?new D(0,1.5,7.3):pe.clone();if(S.kind==="sit"){let N=u[S.seat];k.copy(N.at).addScaledVector(ie.set(0,0,-1).applyQuaternion(N.turn),1)}let K=k.y===1.5?1.5:S.kind==="tour"?pe.y-1.62:S.kind==="sit"?u[S.seat].kind==="hanging"?u[S.seat].at.y-.92:u[S.seat].at.y:k.y>-.3?Math.max(0,k.y-1.6):-3.8,I=ta.near(k.x,k.z,K)??new D(0,1.5,7.3);Ge.copy(I),St=I.y}function lt(k,K=k==="place"?S.place:S.seat,I=!1){if(m||k==="place"&&(typeof K!="string"||!Object.hasOwn($a,K))||k==="sit"&&(typeof K!="number"||!u[K]||ge&&(K===17||K===18)))return;let N=Ba(pe);vt.x=vt.y=wt.x=wt.y=0,bt.set(0,0,0),(k==="outside"||k==="tour")&&sa(),k==="walk"&&S.kind!=="walk"&&(Rt(),S.tilt=Wa(S.tilt,-.35,.3)),pe.lengthSq()&&(Pt.copy(s.position),ha.copy(s.quaternion),$t=s.fov,Oe=I||h?1:0);let se=S.kind;if(S.kind=k,typeof K=="string"?S.place=K:S.seat=K,S.fov=58,k==="sit"&&S.seat>=ka){let ye=new D(0,0,-1).applyQuaternion(u[S.seat].turn);Kt(),S.yaw=Math.atan2(ye.x,-ye.z),S.tilt=-.12,S.fov=66}else if(k==="sit")Kt(),Xe(pe,Ct),S.tilt=q.film==="none"&&!ge?-.05:S.tilt*.8,q.film==="none"&&!ge&&(S.yaw*=.4),S.fov=62;else if(k==="place")Kt(),Xe(pe,new D(...$a[S.place].look)),S.fov=$a[S.place].fov;else if(k==="tour")He=0,Kt(),S.fov=64;else if(k==="back")S.yaw=0,S.tilt=-.1,S.fov=57;else if(k==="outside"){{let ye=B.light.sunWay.value;S.yaw=[-1.2,1.95,-1.95,1.2].map(Ve=>[Ve,-Math.sin(Ve)*ye.x+Math.cos(Ve)*ye.z]).sort((Ve,_e)=>_e[1]-Ve[1])[0][0]}S.tilt=-.19,S.far=45,S.fov=42}else S.fov=66,(se==="outside"||se==="back")&&(S.yaw=0);if(Kt(),Se.reset(be),k==="sit"&&S.seat<ka&&ge){let ye=be.clone().invert();for(let Ve of[-ue.half,ue.half])for(let _e of[-ue.high,ue.high]){let Le=ie.set(ue.x+Ve,ue.y+_e,ue.z).sub(pe).applyQuaternion(ye);if(Le.z>=-.3)continue;let zt=Math.max(Math.abs(Le.x)/1.45,Math.abs(Le.y))/(-Le.z*.96);S.fov=Math.max(S.fov,Math.min(108,nt.radToDeg(2*Math.atan(zt))))}}let ne=Ba(pe);Oe<1&&ne!==N&&!(ne<3&&N<3&&Math.abs(Pt.x)<1&&Math.abs(pe.x)<1)&&(Oe=1,ra=1),Oe>=1&&(ze=!0),e.onView?.(k,S.seat),P()}function Nt(){if(sa(),ge&&Se.centered&&(S.kind==="back"||S.kind==="sit"&&S.seat<ka)){Se.focus(),P();return}lt(S.kind==="sit"&&(!ge||S.seat<ka)?"sit":"back"),ge&&Se.focus()}let ra=0,ia=-1,so=0,Ia=0,xa=0,yt=!1,ja=!1,Ha=null,Qa=0,Wt=new fe;function sa(){yt&&(yt=!1,Wt.set(0,0),delete r.dataset.free,document.pointerLockElement===r&&document.exitPointerLock())}function tr(){r.style.opacity="1",lt(He>=Et?"outside":"walk")}function ar(k){let K=(se,ne)=>Number(gt.has(se))-Number(gt.has(ne)),I=K("d","a"),N=K("w","s");if(ie.set(I,0,-N),(I||N)&&ie.multiplyScalar((gt.has("shift")?3.6:1.7)/Math.hypot(I,N)),bt.lerp(ie,1-Math.exp(-k*(I||N?9:12))),!I&&!N&&bt.length()<.02&&bt.set(0,0,0),bt.lengthSq()>0){let se=k*bt.length();ie.copy(bt).applyAxisAngle(Lt,-S.yaw).multiplyScalar(k);let ne=Math.max(1,Math.ceil(se/.03)),ye=(Ve,_e)=>{let Le=ta.at(Ge.x+Ve,Ge.z+_e,Ge.y);return Le===null?!1:(Ge.set(Ge.x+Ve,Le,Ge.z+_e),!0)};for(let Ve=0;Ve<ne;Ve++)if(!ye(ie.x/ne,ie.z/ne)&&!ye(ie.x/ne,0)&&!ye(0,ie.z/ne)){let _e=Math.hypot(ie.x,ie.z)/ne,Le=Math.atan2(ie.z,ie.x);ye(_e*.7*Math.cos(Le+.8),_e*.7*Math.sin(Le+.8))||ye(_e*.7*Math.cos(Le-.8),_e*.7*Math.sin(Le-.8))}}St+=(Ge.y-St)*(1-Math.exp(-k*11)),Math.abs(Ge.y-St)<5e-4&&(St=Ge.y)}let ge=null,Va="",na=!1,Ga=new re,It=new re,la=new we,Oa=new D;function or(){let k=p.slice(0,ka),K=k.map(N=>N.turn.clone().invert()),I=0;for(let N=0;N<9;N++)for(let se=0;se<6;se++){Oa.set(ue.x+ue.half*(N/4-1),ue.y+ue.high*(se/2.5-1),ue.z).sub(s.position);let ne=Oa.length();Oa.divideScalar(ne),k.some((ye,Ve)=>{if(S.kind==="sit"&&Ve===S.seat)return!1;let _e=s.position.clone().sub(ye.at).applyQuaternion(K[Ve]),Le=Oa.clone().applyQuaternion(K[Ve]);for(let[zt,Gt,st,Ot]of ye.kind==="hanging"?[[-.5,.1,.66,0]]:ye.kind==="daybed"?[[.1,.72,.6,.6]]:ye.kind==="sack"?ae?.on&&ae.taken(Ve)?[[-.19,.36,.4,.25],[.1,.62,.27,0]]:[[-.19,.36,.4,.25]]:[[.1,.72,.48,.2]]){let Mt=(Ot-_e.z)/Le.z;if(Mt<=0||Mt>ne)continue;let ca=_e.x+Le.x*Mt,kt=_e.y+Le.y*Mt;if(Math.abs(ca)<st&&kt>zt&&kt<Gt)return!0}return!1})&&I++}return I>2}let jt="",aa=null,no=!1,ga=-1;function rr(){let k=ge.querySelector("iframe,.embed"),K=ge.closest(".asi-screen");if(!k||!aa)return!1;let I=getComputedStyle(ge);if(I.visibility!=="visible"||I.opacity!=="1")return!1;let N=k.getBoundingClientRect(),se=r.getBoundingClientRect(),ne=aa.map(Ot=>se.left+(Ot[0]+1)/2*se.width),ye=aa.map(Ot=>se.top+(1-Ot[1])/2*se.height),Ve=Math.min(...ne),_e=Math.max(...ne),Le=Math.min(...ye),zt=Math.max(...ye),Gt=Ot=>Math.abs(Ot)>3;if(Gt(N.left-Ve)||Gt(N.right-_e)||Gt(N.top-Le)||Gt(N.bottom-zt))return!1;if(!K)return!0;let st=K.getBoundingClientRect();return st.left<Ve+3&&st.right>_e-3&&st.top<Le+3&&st.bottom>zt-3}function ir(){!!ge&&w&&!na&&!!aa&&Me>20?(ga<0||G-ga>=30)&&(ga=G,no=rr()):(no=!1,ga=-1);let K=W.scale*W.scale*r.width*r.height/(B.space.sky.most*wa[v][0]);B.space.cover.set(no?aa:null,r.width,r.height,Math.ceil(Math.max(12*a.getPixelRatio(),(2.5*Math.max(1,Math.sqrt(K))+6)/W.scale)))}function sr(){if(!ge){jt="",aa=null;return}let k=[...s.matrixWorld.elements,s.fov,r.clientWidth,r.clientHeight].join(),K=k!==jt;jt=k;let I=r.clientWidth,N=r.clientHeight,{half:se,high:ne,x:ye,y:Ve,z:_e}=ue;Ga.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse);let Le=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([Mt,ca])=>(la.set(ye+Mt*se,Ve+ca*ne,_e,1).applyMatrix4(Ga),[la.x,la.y,la.w]));if(K&&(na=s.position.z<=_e+.05||Le.some(([Mt,ca,kt])=>kt<.3||Math.abs(Mt)>kt||Math.abs(ca)>kt)||S.kind==="place"||S.kind==="outside"||Tt>2||or()),ge.hasAttribute("data-corner")!==na&&ge.toggleAttribute("data-corner",na),aa=na?null:[Le[3],Le[2],Le[1],Le[0]].map(([Mt,ca,kt])=>[Mt/kt,ca/kt]),na)return;let zt=1920,Gt=1080;It.set(2*se/zt,0,0,ye-se,0,-2*ne/Gt,0,Ve+ne,0,0,0,_e,0,0,0,1),Ga.multiply(It),It.set(I/2,0,0,I/2,0,-N/2,0,N/2,0,0,0,0,0,0,0,1);let st=It.multiply(Ga).elements;st[8]=st[9]=st[11]=st[14]=st[2]=st[6]=0,st[10]=1;let Ot=`matrix3d(${st.map(Mt=>+Mt.toPrecision(9)).join(",")})`;(Ot!==Va||!ge.style.transform)&&(Va=Ot,Object.assign(ge.style,{position:"absolute",left:"0",top:"0",width:zt+"px",height:Gt+"px",transformOrigin:"0 0",transform:Ot}))}let wa=[[1,1,1],[.72,1,1],[.5,1,1],[.5,.82,1],[.42,.67,1],[.36,.5,1],[.33,.5,.75],[.3,.5,.5]],v=0,C=0,G=0,V=0,H=!1,O=0,Q=0,Ce="",ee=0,j=0,Y=-1,$=0,ze=!0,Me=0,Ke="",ce=!0,X=!1,ke=0,Ne=new Float32Array(6);function Ze(k,K){let I=[k.r,k.g,k.b,K.r,K.g,K.b];return!(++ke<10&&I.every((N,se)=>Math.abs(N-Ne[se])<=.004*Math.max(N,.05)))}let me=[],Ee=t.getExtension("EXT_disjoint_timer_query_webgl2"),Bt=Ee&&t.createQuery(),Pa=!1,lo=()=>({lamps:.8,hush:.45});function co(k){if(!k||G<24||Oe<1||(me.push(k),me.length<14))return;let K=[...me].sort((ne,ye)=>ne-ye)[me.length>>1],I=j>0&&j<K*550;if(me.length<60&&(K<.036||I))return;me.length=0,ee=K<.0185||I&&j<K*330?Math.max(1,ee+1):K>.025&&!I?Math.min(-1,ee-1):0;let N=wa.length-1,se=K>.036&&!I?Math.min(N,v+(K>.09?4:K>.055?3:2)):ee<=-2?Math.min(N,v+1):ee>=6?Math.max(0,v-1):v;se!==v&&(wa[se][2]!==wa[v][2]&&(O=0),v=se,ee=0)}let Tt=0,ba=1,Da=!1,Ua=0,fo=0,Ca=null;function ve(k){if(_=0,!l||m||document.hidden||!r.clientWidth||!r.clientHeight)return;if(C&&k-C<9.2&&!ce&&!ze&&Me>20&&B.state.speed>0&&ge===Ca&&O===r.clientWidth&&Q===r.clientHeight&&!gt.size&&!Ut()&&!(yt&&Wt.lengthSq()>0)){X&&(a.setRenderTarget(null),W.again(a),X=Qt.draw(a,s,Tt===0),B.after(!0,!1)),P();return}let K=H;H=!1;let I=C?Math.min(.2,Math.max(0,(k-C)/1e3)):0,N=Math.min(.05,I);C=k;let se=(We,Ta)=>Number(gt.has(We))-Number(gt.has(Ta));{let We=se("arrowright","arrowleft"),Ta=se("arrowup","arrowdown");(We||Ta)&&ea(We*N*1.5,Ta*N*1.2)}if(yt&&!document.pointerLockElement&&Wt.lengthSq()>0&&ea(Wt.x*N*1.9,-Wt.y*N*1.3),pa(N),S.kind==="walk"&&ar(N),S.kind==="tour"&&Oe>=1){let We=He;He+=Math.min(.1,I),We<Et&&He>=Et||He>ro?(He>ro&&(He=0),ra=1,ze=!0):(He<Et&&He>Et-.45||He>ro-.45)&&(r.style.opacity=String(Math.max(0,((He<Et?Et:ro)-He)/.45)))}Kt();let ne=E.openDoors(pe,N);if(ra>0&&(ra=Math.max(0,ra-I/.45),r.style.opacity=String(1-ra)),ba!==E.wings){let We=N/9;E.foldWings(Math.abs(ba-E.wings)<We?ba:E.wings+Math.sign(ba-E.wings)*We)}if(Oe<1){Oe=Math.min(1,Oe+I/1.5);let We=Oe*Oe*Oe*(Oe*(Oe*6-15)+10);s.position.copy(Pt).lerp(pe,We),s.quaternion.copy(ha).slerp(be,We),za=$t+(S.fov-$t)*We}else s.position.copy(pe),s.quaternion.copy(be),za=S.fov;if(ge!==Ca||O!==r.clientWidth||Q!==r.clientHeight){Ca=ge;let We=ge?.closest?.(".watch");Ua=We?.querySelector(".watchStrip")?.offsetHeight??0,fo=We?.querySelector(".asi-dock")?.offsetHeight??0}(O!==r.clientWidth||Q!==r.clientHeight)&&(O=r.clientWidth,Q=r.clientHeight,a.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(84e5/(O*Q)))*wa[v][2]),a.setSize(O,Q,!1),ze=!0);let ye=Math.max(Q*.5,Q-Ua-fo);s.aspect=O/ye,s.fov=Math.min(108,nt.radToDeg(2*Math.atan(Math.tan(nt.degToRad(za/2))*Math.max(1,1.45/s.aspect)))),s.setViewOffset(O,ye,0,-Ua,O,Q);let Ve=Oe>=1&&(S.kind==="back"||S.kind==="sit"&&S.seat<ka)&&Se.apply(s,!!ge&&w,I,h,ge&&S.kind==="back"?ye:0);s.updateMatrixWorld();let _e=[...s.matrixWorld.elements,...s.projectionMatrix.elements,O,Q].join();Me=_e===Ke&&!ze?Me+1:0,Ke=_e;let Le=-12,zt=S.kind==="outside"||S.kind==="tour"&&He>=Et,Gt=zt?0:nt.smoothstep(pe.z,8.9,14.3),st=zt?Le-28:Le+(-76-2*Le)*Gt,Ot=Math.abs(st-B.state.pitch)>.01;B.state.pitch=st;let Mt=lo();if(B.state.speed=h?0:7.8,B.advance(I),!B.ready)return;let ca=ge&&w?Mt.hush:0;$+=(ca-$)*(G?1-Math.exp(-N*1.6):1);let kt=B.light.sunTone.value,uo=B.light.earthTone.value,ho=1-nt.smoothstep(kt.g,.05,1.4),nr=Mt.lamps*(.55+.45*ho);Y=Y<0?nr:Y+(nr-Y)*(1-Math.exp(-N*1.4)),U.globes.value=Y;let Rr=E.uniforms.lampGain.value;ua.lamps.forEach((We,Ta)=>{let po=[0,.8,0,1,1,.5,.5,0][Ta];Rr[Ta]=We*(1+po*(Mt.lamps*.72/Math.max(.02,Y)-1))}),kt.multiplyScalar(1-.8*$),uo.multiplyScalar(1-.6*$),B.dimmer.value=1-.58*$,W.uniforms.dimmer.value=B.dimmer.value,U.filmGain.value=1.5+1.2*$+3*ho,U.filmOn.value=q.film==="none"&&!ge?0:1;let Br=B.state.pitch*Math.PI/180;U.tiltSin.value=Math.sin(Br),U.tiltCos.value=Math.cos(Br);let gs=q.update(I),Er=B.state.speed>0,lr=Ve||Oe<1||gt.size>0||Ut()||bt.lengthSq()>0||yt&&Wt.lengthSq()>0||S.kind==="tour"||Ot||ne||ba!==E.wings||ra>0||S.kind==="walk"&&Math.abs(St-Ge.y)>.001||Math.abs(ca-$)>.004||Math.abs(nr-Y)>.004,Ya=lr||Er;ce=lr,E.shown.fine!==v<2&&(E.shown.fine=v<2,E.refresh());let qr=r.height*Math.sqrt(wa[v][1]);if(E.uniforms.pixelSize.value=2*Math.tan(s.fov*Math.PI/360)/r.height,Tt=Ba(s.position),E.uniforms.expose.value=Tt===7?.66+1.05*ho:1,Rr[7]=.2+.75*ho,E.uniforms.night.value=Math.sqrt(ho)*(Tt===7||Tt===1?1:.6),Ee&&Pa&&t.getQueryParameter(Bt,t.QUERY_RESULT_AVAILABLE)){if(!t.getParameter(Ee.GPU_DISJOINT_EXT)){let We=t.getQueryParameter(Bt,t.QUERY_RESULT)/1e6;j=j?j*.95+We*.05:We}Pa=!1}let Vr=Ee&&!Pa;Vr&&t.beginQuery(Ee.TIME_ELAPSED_EXT,Bt);let Gr=S.yaw.toFixed(5)+S.tilt.toFixed(5)+S.kind;(Gr!==Ce||Oe<1)&&(V=0),Ce=Gr,B.space.sky.share=B.space.steady.share=wa[v][0],E.solid.visible=E.glass.visible=!1,E.proxy.visible=!0,ae&&(ae.root.visible=!1),W.scale=wa[v][1],E.uniforms.finer.value.set(W.scale,Math.log2(W.scale));let Or=a.getDrawingBufferSize;W.scale<1&&(a.getDrawingBufferSize=We=>Or.call(a,We).multiplyScalar(W.scale).ceil()),ir();let cr=!Ya&&K,ws=B.draw([E.solid,E.glass],Ya||cr,I,cr?1/(V+1):0,!Ya&&!cr);a.getDrawingBufferSize=Or,E.solid.visible=E.glass.visible=!0,E.proxy.visible=!1,B.space.visible=!1;{let We=E.shadows(a,B.light.sunWay.value,Tt),Ta=E.look(a,Tt,s.position,!G),po=!!ae?.on&&E.sees(Tt),vo=!Me||gs||We||Ta||lr||!1||ze||W.waiting||(Er?Ze(kt,uo):!1);ae&&po&&(ae.root.visible=!0,ae.update(K&&!Ya?0:Math.min(.1,I),s,qr,S.kind==="sit"&&Oe>=1?S.seat:-1,vo)),Da=po&&ae.busy,W.crowd.value=po?1:0,a.setRenderTarget(null),vo&&(ke=0,Ne.set([kt.r,kt.g,kt.b,uo.r,uo.g,uo.b]));let fr=Da&&!vo?ae.part:null;(vo||fr)&&E.pick(s,qr,Tt,fr),W.draw(a,n,s,ws??Ie,vo,ze,ne||ba!==E.wings,fr),X=Qt.draw(a,s,Tt===0),ae&&(ae.root.visible=!1)}B.space.visible=!0,E.solid.visible=E.glass.visible=!1,E.proxy.visible=!0,B.after(Ya,!1),Vr&&(t.endQuery(Ee.TIME_ELAPSED_EXT),Pa=!0),ze=!1,sr(),++G===1&&e.onFirst?.(),G===2&&B.prepareLater(),co(I),Ya||q.moving||Da?(V=0,P()):(V=K?V+1:1,V<W.span+2&&(H=!0,P()))}let Qe={day:[262,9.6],dawn:[96,5.2],evening:[262,17.6],noon:[53,11.5],dusk:[312,19.2],edge:[8,22.5],night:[83,.2],storm:[257,16.6]},oe=()=>{ze=!0,Y=-1,E.again(),B.state.begun=!1,P()};function Ae(k){let K=Qe[k];K&&(B.jump(K[0],K[1]),oe())}let qe;function Ft(k){if(k!==ge){if(qe?.(),qe=void 0,ge=k,Va=jt="",na=!1,k){let I=["position","left","top","width","height","transform-origin","transform"].map(N=>[N,k.style.getPropertyValue(N),k.style.getPropertyPriority(N)]);qe=()=>{for(let[N,se,ne]of I)k.style.setProperty(N,se,ne);k.removeAttribute("data-corner")},lt(S.kind==="sit"&&S.seat<ka&&![17,18].includes(S.seat)?"sit":"back",S.seat,!0)}else Se.playback();q.show(k?"player":"none"),ze=!0,P()}}let ct=()=>2.25/Math.max(420,r.clientHeight),Ht=0,Vt=!1,ut=()=>{clearTimeout(Ht),Ht=0};r.onpointerdown=k=>{ia!==-1||!k.isPrimary||k.button!==0||(ut(),r.focus({preventScroll:!0}),document.pointerLockElement?sa():(ia=k.pointerId,r.setPointerCapture(ia)),so=k.clientX,Ia=k.clientY,xa=0)},r.onpointermove=k=>{if(yt&&ia===-1){if(document.pointerLockElement){let N=se=>Wa(se,-160,160);ea(N(k.movementX)*ct(),-N(k.movementY)*ct())}else{let N=ne=>Wa(ne,-90,90);Ha!==null&&ea(N(k.clientX-Ha)*ct(),-N(k.clientY-Qa)*ct()),Ha=k.clientX,Qa=k.clientY;let se=ne=>Math.sign(ne)*Math.max(0,Math.abs(ne)-.72)/.28;Wt.set(se((k.clientX-r.getBoundingClientRect().left)/r.clientWidth*2-1),se((k.clientY-r.getBoundingClientRect().top)/r.clientHeight*2-1)),P()}return}if(ia!==k.pointerId)return;let K=k.clientX-so,I=k.clientY-Ia;if(xa+=Math.abs(K)+Math.abs(I),!(xa<3)){if(S.kind==="tour"){tr();return}so=k.clientX,Ia=k.clientY,ea(K*.0025,-I*.0025)}},r.onpointerleave=()=>Wt.set(0,0),document.addEventListener("pointerlockchange",()=>{!document.pointerLockElement&&yt&&ja&&sa(),ja=document.pointerLockElement===r},{signal:c});function ya(){yt=!0,Ha=null,Wt.set(0,0),r.dataset.free="";try{r.requestPointerLock()?.catch?.(()=>{})}catch{}}r.onlostpointercapture=k=>{if(ia=-1,!(xa>5)){if(yt){sa();return}k.pointerType==="touch"||S.kind==="outside"?mo(k):Ht=window.setTimeout(()=>mo(k),320)}};function mo(k){ie.set((k.clientX-r.getBoundingClientRect().left)/r.clientWidth*2-1,1-(k.clientY-r.getBoundingClientRect().top)/r.clientHeight*2,.5).unproject(s).sub(s.position).normalize();let K=ie.clone(),I=90,N=-1,se=new Hr,ne=new D,ye={chair:new Za(new D(-.56,0,-.6),new D(.56,.8,.6)),hanging:new Za(new D(-.72,-.58,-.52),new D(.72,.15,.52)),daybed:new Za(new D(-.7,0,-.9),new D(.7,.8,.9)),sack:new Za(new D(-.36,-.19,-.46),new D(.36,.34,.46))},Ve=new Za(new D(-.31,-.12,-.36),new D(.31,.66,.36));u.forEach((_e,Le)=>{let zt=_e.turn.clone().invert();if(se.origin.copy(s.position).sub(_e.at).applyQuaternion(zt),se.direction.copy(K).applyQuaternion(zt),S.kind==="sit"&&Le===S.seat||_e.at.distanceTo(s.position)>12||Ba(_e.eye.clone().add(_e.at))!==Tt&&!(Tt<3&&_e.at.y>-1&&_e.at.distanceTo(s.position)<7))return;let Gt=!!ae?.on&&ae.taken(Le);if(se.intersectBox(Gt?Ve:ye[_e.kind],ne)){let st=ne.distanceTo(se.origin);st<I&&(I=st,N=Le)}}),N>=0&&ae?.on&&ae.taken(N)?(ae.poke(N),P()):N>=0?lt("sit",N):k.pointerType!=="touch"&&S.kind!=="outside"&&S.kind!=="tour"&&ya()}function ht(k){k>0&&(S.kind==="outside"?S.far=Wa(S.far*k,16,150):ge&&(S.kind==="back"||S.kind==="sit"&&S.seat<ka)&&Se.zoom(k)||(S.fov=Wa(S.fov*k,14,108)),P())}r.addEventListener("wheel",k=>{k.ctrlKey||k.metaKey||(k.preventDefault(),ht(ri(k.deltaY)))},{passive:!1,signal:c}),r.addEventListener("click",k=>{k.detail===1&&(Vt=xa>5)},{signal:c}),r.ondblclick=k=>{if(ut(),!(Vt||xa>5||k.button!==0||k.altKey||k.ctrlKey||k.metaKey||k.shiftKey||r.closest?.(".asi-stage")?.querySelector(".asi-panel:not([hidden])"))){if(S.kind==="outside"&&!ge){lt(S.kind);return}de(),e.onReturnToFlow?.()}};let it=(k,K)=>{K?(gt.add(k),P()):gt.delete(k)};function de(){ut(),gt.clear(),Wt.set(0,0),sa(),ia=-1,C=0}r.addEventListener("keydown",k=>{if(k.ctrlKey||k.altKey||k.metaKey||!l||k.target!==r)return;let K=k.key.toLowerCase();if(K==="escape")sa();else if(K==="g")k.repeat||e.onToggle?.();else if(K==="h")Nt();else if(["w","a","s","d","shift"].includes(K))K.length===1&&S.kind!=="walk"&&lt("walk"),it(K,!0);else if(!ii(k,(I,N)=>ea(-I,N),ht,Nt))return;k.preventDefault(),k.stopPropagation()},{signal:c}),r.addEventListener("keyup",k=>it(k.key.toLowerCase(),!1),{signal:c}),r.addEventListener("blur",de,{signal:c}),window.addEventListener("blur",de,{signal:c}),document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(_),_=0,de()):P()},{signal:c});let Qt=os(r,W,c),Cr=new ResizeObserver(P);return Cr.observe(r),A=()=>{clearTimeout(te),Cr.disconnect(),Qt.dispose(),r.onpointermove=r.onpointerdown=r.onlostpointercapture=r.onpointerleave=r.ondblclick=null,de(),qe?.(),ge=null,Bt&&t.deleteQuery(Bt),ae?.dispose(),q.dispose()},B.state.season="june",B.state.km=400,B.state.clouds=50,B.place(),Ae("day"),B.setFlare("photo",.8),E.shown.screen=!1,E.refresh(),W.uniforms.screenAt.value.z=1e6,lt("back",void 0,!0),await W.prepare(a,n,s),x(),{film:q,view:S,go:lt,center:Nt,playback(){Se.playback(),P()},turnBy:ea,press:it,zoom:ht,goTo:Ae,invite:Fe,redraw:P,player:Ft,start(){C=0,P()},stop:de,calm(k){ae&&(ae.settings.lively=!k),P()},get frames(){return G}}}}export{mc as createStation,bs as setSource};
