import{$ as ur,A as Tt,B as de,Ba as ho,C as Xa,Ca as Ht,D as U,E as no,F as ua,G as he,H as Le,J as lo,K as me,M as co,N as Pt,O as Me,P as Ba,Q as cr,R as ct,U as ha,V as fr,W as mr,X as ue,Y as Be,Z as qt,_ as dr,a as rr,aa as hr,b as ao,ba as fo,c as dt,ca as Ea,d as at,e as Aa,ea as kt,f as ea,fa as rt,g as oo,ga as it,h as qo,ha as gt,i as Ie,ia as mo,j as De,ja as pr,k as J,ka as jt,l as _e,la as vr,m as Ra,ma as Vo,n as ir,na as xr,o as ro,oa as zi,p as Ya,pa as uo,q as je,qa as Qt,r as yt,ra as We,s as Et,sa as gr,t as io,ta as Za,ua as wr,v as sr,w as nr,wa as Oo,x as lr,xa as pa,y as so,ya as br,z as ot,za as qa}from"./station-core.js?v=9101439bcaf2e219";var Pi=["none","orbit","neon","aurora","fireworks","video","player"],Ci=`precision highp float;precision highp int;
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
}`;function yr(i,t){let a=t?960:1920,e=Math.round(a*9/16),o=new Le(a,e,{type:je,depthBuffer:!1,generateMipmaps:!0,minFilter:_e,magFilter:J});o.texture.anisotropy=8;let c=new it({glslVersion:ot,depthTest:!1,depthWrite:!1,fragmentShader:Ci,vertexShader:"precision highp float;in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}",uniforms:{time:{value:0},which:{value:0},shown:{value:1},video:{value:null},fit:{value:new de(1,1)},zones:{value:Array.from({length:8},()=>new U)}}}),s=new ue(new kt(2,2),c),r=new gt;s.frustumCulled=!1;let n=new Float32Array(24),d=!1,p=0,x="none",b=null,l=!0,m=0;return{texture:o.texture,width:a,get film(){return x},get moving(){return x==="video"?!!b&&!b.paused:x==="player"?d||p>0:x!=="none"},show(f){x=f,d=!1,c.uniforms.which.value=Pi.indexOf(f),l=!0},video(f){b=f,c.uniforms.video.value?.dispose();let h=new ur(f);h.colorSpace=sr,h.minFilter=h.magFilter=J,h.generateMipmaps=!1,c.uniforms.video.value=h,this.show("video")},glow(f){for(let h=0;h<24;h++)n[h]=f[6+h];(x!=="player"||d)&&this.show("player"),p=1.2},mirror(f){this.video(f),x="player",d=!0},bright(f){c.uniforms.shown.value!==f&&(c.uniforms.shown.value=f,l=!0)},update(f){if(!l&&!this.moving)return!1;if(m+=f,c.uniforms.time.value=m,p>0){let h=c.uniforms.zones.value,w=1-Math.exp(-Math.max(f,.001)*9);p-=f,h.forEach((_,L)=>{_.x+=(n[L*3]-_.x)*w,_.y+=(n[L*3+1]-_.y)*w,_.z+=(n[L*3+2]-_.z)*w})}if(b){let h=(b.videoWidth||16)/(b.videoHeight||9)/(a/e);c.uniforms.fit.value.set(Math.min(1,h),Math.min(1,1/h))}return i.setRenderTarget(o),i.render(s,r),l=!1,!0},warm(){let f=i.getRenderTarget();i.setRenderTarget(o);let h=i.compileAsync(s,r);return i.setRenderTarget(f),h},seek(f){m=f,l=!0},dispose(){o.dispose(),c.uniforms.video.value?.dispose(),c.dispose(),s.geometry.dispose()}}}function Ri(){let i=new Uint8Array(1048576),t=250063;for(let e=0;e<i.length;e++)t^=t<<13,t^=t>>>17,t^=t<<5,i[e]=t&255;let a=new Be(i,512,512,yt);return a.magFilter=J,a.minFilter=_e,a.generateMipmaps=!0,a.wrapS=a.wrapT=Ie,a.needsUpdate=!0,a}var Go=`
uniform sampler2D lattice;
vec4 rnd(vec2 p){
vec2 i=floor(p),f=fract(p);
return texture2D(lattice,(i+f*f*(3.-2.*f)+.5)/512.);
}
float nv(vec2 p){return rnd(p).r;}
float grain(vec2 p){return texture2D(lattice,p/512.).g-.5;}
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
`,Bi=`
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
`,Do=Go+`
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
`,Ei=Do+`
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
`,qi=Do+`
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
`;function Tr(){let i=Ri(),t={lattice:{value:i},dimmer:{value:1}};function a(s){let r=new rt({uniforms:t,vertexShader:Bi,fragmentShader:s,side:dt});return Object.assign(r.defaultAttributeValues,{offset:[0,0,0]}),r}let e=a(Ei),o=a(qi);o.transparent=!0,o.depthWrite=!1,o.forceSinglePass=!0;let c=a(Do+`
void main(){
vec2 uv=local.xy/vec2(4.54,2.55375);
float d=min(2.27-abs(local.x),1.276875-abs(local.y));
float a=1.-smoothstep(.007,.013,d);
vec3 c=vec3(.131,.13,.142)*(.78+.36*exp(-dot(uv,uv)*3.));
c+=.006*grain(local.xy*690.);
gl_FragColor=vec4(mix(c,vec3(.055,.05,.058)+vec3(.43,.39,.33)*exp(-600.*abs(d-.006)),a),1.);
}`);return{solid:e,glass:o,film:c,noise:i}}function Mr(){let i=new Uint8Array(35840);for(let a=0;a<56;a++){let e=100*(a/55)**2,o=6371+e,c=-Math.sqrt(1-(6371/o)**2);for(let s=0;s<160;s++){let r=c+(1-c)*(s/159)**2,n=Math.sqrt((o*r)**2+6471**2-o*o)-o*r,d=0,p=0,x=0;for(let l=0;l<40;l++){let m=(l+.5)/40,f=n*m*m,h=2*n*m/40,w=Math.max(0,Math.sqrt(o*o+f*f+2*o*r*f)-6371);d+=Math.exp(-w/8)*h,p+=Math.exp(-w/1.2)*h,x+=Math.max(0,1-Math.abs(w-25)/15)*h}let b=4*(160*a+s);for(let l=0;l<3;l++){let m=[.0058,.01355,.0331][l]*d+.0044*p+[65e-5,.00188,85e-6][l]*x;i[b+l]=Math.round(255*Math.exp(-m))}i[b+3]=255}}let t=new Be(i,160,56);return t.minFilter=t.magFilter=J,t.needsUpdate=!0,t}var kr=`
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
`;var _r={med:[13,41,8.5,10,"med-night.avif","med-day.avif","med-height.avif"]};function Uo(i,t,a,e){let o=new Be(i,t,a,e);return o.magFilter=J,o.minFilter=_e,o.generateMipmaps=!0,o.anisotropy=4,o.needsUpdate=!0,o}function Ar(i){let t=()=>Uo(new Uint8Array(1),1,1,Et),a={lights:{value:t()},relief:{value:t()},projection:{value:new he(0,0,1,1)},mapped:{value:0}},e="",o="",c=!1,s,r={key:"",decodeMs:0,textureBytes:0,failures:0};async function n(p){let x=performance.now(),[b,l,m,f,...h]=_r[p],w=await Promise.all(h.map(P=>Qt(P,!1)));if(await(s??=i()),p!==o)return;let _=document.createElement("canvas"),L=_.getContext("2d",{willReadFrequently:!0});function M(P){return _.width=P.width,_.height=P.height,L.drawImage(P,0,0),L.getImageData(0,0,P.width,P.height).data}let[g,y,S]=w;if(y.width!==S.width||y.height!==S.height)throw Error("Mismatched surface grids");let v=M(y),F=M(S);for(let P=0;P<v.length;P+=4)v[P+3]=F[P];let T=M(g),R=new Uint8Array(g.width*g.height);for(let P=0;P<R.length;P++)R[P]=T[P*4];_.width=_.height=1,a.lights.value.dispose(),a.relief.value.dispose(),a.lights.value=Uo(R,g.width,g.height,Et),a.relief.value=Uo(new Uint8Array(v.buffer),y.width,y.height,yt),a.projection.value.set(b,l,m,f),e=p,r.key=p,r.decodeMs=performance.now()-x,r.textureBytes=v.byteLength+R.byteLength}async function d(p,x){if(o=p,!c){if(e===p){a.mapped.value=1;return}c=!0;try{for(;o!==e;){let b=o;try{await n(b)}catch(l){throw r.failures++,l}}}finally{c=!1,a.mapped.value=+(e===o),x()}}}return{uniforms:a,select:d,lastLoad:r,ready:()=>!c}}var No="=KS6TK,FH+2C9+8Z,-H:8715]=Wi3hB.@=>AX.92K,;_,X,5h-?H5,9X,0T,?<-D[,F=-ADK-J3662],j,;`,1/56/EK,D17361d,?>W,@O-^-+:;<,X-GN-/FP,b.0b,BP,0DT,HL,V,+@DN,.JR,`,:V.H:P.4L-X,R,.363/.>:=8,4;B333.56+>::57+9;87J8;0R-P,N-GZ,1<0F?R,5P,U,/Q,2=Z,],?,+;Z,<@-?Q,+=DQ,Dj,^,03AE+1[,GO,0E518M,+:L,^,^,DL,R,/>612.L,A11908S,JY,D18E3-+5N,AF-H9L,,N-K,X/6R.N,d-.T.V,Z,d,`-003T,/N.4DDL,0L-P,`-/L,9FAN,7+[,A2AG+K.R,S-8e-V,O-2[,`,U-3.-5;H;/+5FS,-3=:+<335>1033+G^,e-1O,;I-K,0=A[,1--R,93AM,[,?[-a,W,.a-IA;K,,e-GA=K,a,K,A6O,1GY,W,Q,P--K,;0-9BE31,73-3673[,4B1;G4029/;;9C4+34+.575?24EE;-9-<5/1433-M,765352AEO,<Y,X,2P,1310.=C;K,05</=A:+=9+:711>5AG3EE;0A;=9-+9;2+7E?58_,150159+,Ib,A537271A<=19>Y-@?1?87,Y,E8D=-1:5+-?;5EBDF/82861@6-R,N,^,/6_,R,G2/89-Y,@M,J[,6;F],@I/A9O,a-9K-4[-5c,?7:E7C107S-?93,,29:1V,9]O6bM,?</FV,4T,7.7;A=WS5ZS,K-L,IJ]-^,-8J/L.i,N,M,@O,Y,Yj2a,5+AO,I5+HFBU,Jf,;041N,IT,D7@I-M,6A/94=7Y,EA4@34+@@@Q,WU/RM.E5/4:.3.],7;26:81D0O,462h,7@4/M,019E38.87ci.WL0`,3O.7I7S,,;85i^.SK0R,-@?[/2`,,;f],eX/-:^,6B1f-.EEK-,_,57[j4\\=94C-IHj,36=?_U2g;0.3Ac.[.1K,;A3^,JFD4@T,=K`2SBA,/4;1,:@H^,B3Y-67ASa2O=N,E4AG=,E5C=3;./4Dd,5P,EOd2aAC-14,F=H2247-@:3+S,278,0Q,?[e2MD=@,P,;L,L,1672917N,E4E=Y\\2iEI,A>+J<D>=<U,>;/3=ib4V8:6B54EFC,K,C6CL,A8?i\\4Z4.0490K,BM,L.a,/7Y-V,K-`,1:7M`3\\;:2R,-G_,W,79>E[N3b0_,:?F.<h,M,@,,2P,9@6D=8@,=?A7ch2P1A>+8L,6R,E-?I]`2R<Z.>H3T,,05/=[,5_,>M,1A4M,?/14-511:=K[2b=O,@;BB66-T,IJ/27?5O,[W2^;C-12917@T,60564R-:<1/I?5E.E<=3F;.7C-9UT2R<.:Z,19-+?A9?2;gQ2T;=:N,F0=F749I,93EM_1T.A^,G06@-4T,;8S,T,5AI3-16-77-;SX,S`.W,6f,8B<79>11303M,QV,Qh/G,=@S-.>4].:P/HB-;;Z.0.1?/I?R,3J;-1@/7Ug.aL008j,8d--B3G=9gi-aL0K-,;6h,3N.>63N-/I]O.gL0g-:^0>8.=,+2P,.R,+2-A1h,,@3[-9W-+5==[O.WU/,22/H:X,2H/493?O,59gc.gV/+8X,+85N,-HCQ,77WX/Q]/\\,+1=A1W,-Q,<5Wd0Wj/L,+P-=S-/S.25cM2e_/P,>\\-;C-975Ke3K_/P,0>=a,/50EaZ,MR-?/.0;2c-,/8M,74<`-0@9b,1,=73CeY,iX-34Q,45F=.-28+@AB/DCB/C5CiO-QR-L,>3<B,V,DN,52;+3O,1/7U,,i,?=OQ,a^.:2,:3.Z,J3767-=E=IOD]Z.@>76>0,B6,8EB->K,A-?97</=A5C.7U@SZ.5>6:R,147-57U1]Z-?0DBB9>-],EAN\\2Z^/=:X,4+4\\-0T,17123;3X,3A5I`g2\\]/Q,2K,:P,2_--K,22.A2,4Z--T-=@;R,.8=535VO/NK0R.M,_.0E416G`^.NK/C1;:6.30F162D1=/25<,59A15.9Vi.hK/00G+d,<L,5],G=.=X^/RX/50Z-<h-283c-;55C6795j`/XV/O,8D:h,535W,PO1dZ/.89+399-3220;0IAK,+;.`,>]-556,4L,.-0P/+T3IQ/;G6U-=A`_/P]/>6=664`-=67_,1F7A/M-030;jR/hQ/^,<>;],W,S,7:D=2N,89bP6OZ/M,,a,>>4`-2`,/+M,Q,``.\\Q.E,.490-5=-544.7,d,>-4L,/34@22/2317K,;,7;PU-NW.C,/4A+K,J<2\\,M,T-AA\\^/`a-P,35A7Q-K,21<02/4>2A@>8?\\c.hQ.K--R,L,@,24P,1Y,=@/A1>=O,h_/TM.+L,2>4+2=5=:00>J/-57+-345C/23=7-;C.5j\\/\\d-D+,37?I49^f.QM.X-3h-U,C/]-8M-F34Q,Pe.gf-9-6:?-=9:+EA12A,.23.b,BP,,45-GM,S,C9584JAha5Sj.M-/c,>a,.24L,+>625X,;Z-/-;7RW5cc.E.3DN,4h,;>99hQ5iX.C>h,,L,8>3GCU,5=Ze/iO,e,>3:R,/B:N,5N,E35A19RO/gO,K,.+2@<X--.C13c,d\\4_^.I+,0;460L,-;4L-</0>60-=7H52.7040BG79E1G@4?5-83/1A4=//7?.9d[4c_.=+52h,:F1Q,7.3?hP3KZ.8<8/,3B6,777-;A3=:S,NV3a[.C,18K,6EF>3229+;4.0;+.JP-Q,51.7T,7G323B.97;bU3K].E2,:@95BD+0A<7AhX3a].AR,.J<?15H359<9@:+=C;?VX3U_.G+GL,JECF-8L,>6/3AFc,K,XZ3[_.3002/,=3C2+6B,C.-:R,72:8-T,M,;;52;NL3gT./D6:.I4.<?5=E4GTT3SW.A,52B>A-/AI3@d,L,.83?-D5:K,-5EZR3WU.3:@.K,620A6.05,.2f,S,051/B3K,^j.ig-31O,2Q-,J8/6@,813/4111:4@/`,IEC0<;j[/K]-00W,5\\-D`,,I=g,1A5S,eZ4\\39/=2.HB:7<02N,0<@Z,@^,,^-S,17e-.;M,1L,Y,1EIA1.W,?]i2f;\\,HP-Bh,b,P,6:/3U,U-U,??].AU-MM4\\\\-]-BE13055I+K,9;.3b-2;6<2D/J6.2751:1262;.F://26@`,/,79/@-BA>Y,=</5670,+5HU,2E/=GML1OM0_-:+2X,.00C88.^1:`/A]-=G5R,-Y,9i/;S,WN1UK0A2D6-0W,3;7a-83.<40>T,,],632J2b.,Z,7L/1N,?T-1g.Q,U,cX1[i/HDM,9c,1_,>M,,78P,:L24b-8N,/[,?CEO,-2399M,9U,0.39/W,2e,Oc3ab/[,87AK,5U-:M-+W.@`-JX-;25?7.1R,,8,1:g,FT,4H7X.4P,3P,>j,5T-K,A-+EG+49U,5W,/7Wg3e^/U-@5>^27W,-Y,E?]P4ca/U.-54Y/08:L.2h,-f.C=C?.c.]e5fP-51U,>/45/=L,6,EJ0L,Q,4/85-.Y,?<?d,W-@Y,GM,2:b,>4.L,B7H42@72<Hb,N-T,D49<,+9:.M,U,1A05d-_,17[,A9c,31@Y,329345>+<G90+AB329;D0.T,a,99>269/7HO,?-.0g/Se5\\]-_,A2@7=?,<8A5>@-870.0j,R-P,>3.82M,8-4P,+1/2/64:758f,@0T,4+32FT,16F2T,N,P,.X,-69@+>9V,.217560+780+5K,16/73<+73,1=0/3659-.197/4-7=73..5M,E_,7,3[-Q,01G/9?/4+7=97W,G;A],C9=+8++2=6c-Kg2_=7,3@6@;21<3f,DD+L,BM-20>N,98/J>B2I<6`,M,0Q,9EN,E4+0D>=:4.74-H^,6-,9?[,U,95=C=E<,BC59C?,5E=0/5=,,[,S.Q]2SP,[,@E70^,CL,Df,L,:+<6@=N,.45FG8,9G5?25F91+9K,8+2:.;B,4C00H63/9R,34EN,I2,7H.88AP,EF<J98.+C?I@9+D4+6?4/>e-//?:9/,K.;c,]2iU3X,U,23L,4@1P,=L,+;5//D5-->92E+[,[,3?W,7/;],Cc.b,a,034G,c-P,g,8O,BE+_-j,,P,W.N,C@+DV,+48=L,c,R,3H725BQ,-/H[,6:236i,:D.98@2N,?h.=Z,W,.?@3P,c,L.K,@6J==HD.16P-2>3;6U,0;<+8X,@F5P-.R-M-3;64N,029><01;O,@AG/P,;=1FK,4E116-53:,,;\\,M,^-E\\,1JA-35-P,+256,<A5E>@2J44<,8C352=\\,K,;1K,0IAK,6992337f,6T,-<;0Gf,3;Q,U-K,G.S/cd2K-FL,V,4J+:7d/-D:6H/BQ,^,K,-EK,E0?7Q,+,1?1=8.8H1T,T,P,@>-g,L-3<4FGH5--@Z,20>F1053K,X,O,5C+ED1D<7\\,4f-5FX,04/6?;]-4M,H,230W,?;9M,+M,7K,99362],O,O-?2=E9/K,:a,,E691c,0W-a,16Q-ca1j6=8W,.AJ[.4EK,A:A-O,:G,;B+:90O--A4,R,9B`-K,N,2V-1X/Q,b-+R,;^,1/?@3f,137127?3+1A79[,697W.KL1Y5O-+W,^,/>e-d,_,j,A:,?7+GN,O,:AP,U,:,6F6],=A818@:+B=>U,45\\,?<6J?9G+S,X,6L,-b-2^,D;:6H9,BZ,_,^-g,DO,L,GX,e,,?L,S-T,a,J?N,M.d,I0K,R,Y,L,;`,a,BS,+=E-K,>Y1_T2W8,0GA/:E@,@42K,73644C1;8U,82<b,0.4C@+2N,2>168=FX,.=6+:=2.2K,R,<<Y-N-H4@/<9/8848H-L-T,F47+<HH5+2@90-6:4-@6.14<H\\-N,4],6.+7R,80=<.>?.:82H+F:4W,Z,6,56243>.4i,23+Q,<AD119:73I>?,G/A532+/;?G;1;<a-@65;O,.;9+/CK.Eg,Q-/?G1O,C-2E/596977=-e,c-_-[R/[c/d7f,N->90Z,4.2F/86J+1<`,8142.F/96d,@R.5V,2631/H;e,7W,G],1L,3e,AV,5[,,?5,1[,+I?_,7e-;U,,;9].,K.3O1S,i,.G8,4Q-_Y._]/S-2:4.8D,>8,4568<U-`,U-BH2d,3?22,X0;@/;--7K,-Z,90/13h-.@1495=U,/C7=A@3_,32/+9O.7W-[h3eW.9:.BE^,2L-S,T.M,P-A>-:T,S,h,.L,R-+>U,h,=,1B4@4M,X,3J\\,8M,7W,.I9E>[,=_,0O-5Q,JM,1-45+A7K,,O,A5C.7IBCM-_j3Sc-e,6U,C:T,9@K,/f,Bf,2L,H6Dd-Q,F,D8<9:+4<a,HJ+B@:+/G:C-?O,C,AY,2;1-CA_,4W,/;=1g,`,W0Ye3c]-;-,V,CF7J,@.>BB.@B.26-L-Fd,?JD82>J<,C=?:/6:-:F34F:8,A1/61L,L,R-+97>/02-?0-<BA:,2J2FR,8.:/>G,=?AT,3J,P-D`,+4HD9`,0,=35A+Q.Q-M-+Y-;38Q,/77,AS,S,5S,I5DD3<90O-IO,S,K,;G],;[,.9:/;A,G?51C;,3@C-3AF0+33;Q,aW3[O-=,3DB86@N,;@2HR,4+/58+0M,B0S,A=E;4E1+9A1M-WQ3QN-K,+4>C,1B@D>N-<--6D:1Y,84-BF95727+?GM,2-/7>A20/:3+-4<1<8-52A?8DES-W,;.=K]2SX,4V,0-T,S--O,e,c-O,;A>L,\\.Gch1KS,3@@B8L,B>L,8`,?,],S,G0-/1e,7G0/5M,ij/_>=,IDU,f,K,T-+B:Hd,HF-658W,4a--1-:?M.A0D7U.MN.fCER,?T.7F,H8@<K,:.7h,.>@F.P-V/f7HBN,.T,@B-P-M,BW,/],HU-;M-?5Q,[--K,DU-.c,GY,/IG-?;C.17I/;6.939I=58+=;C3/+<?C7.6?9E.??.M,G3G2CGC5WO.ad-61-11/04=Ni4^j/^01`.=N,75;c,=c,,W0T,S,<?`W/Vj/V-/:7??g,;O1K,[,+L0`,F8,6i,Xe-^h/Q.,U,R,,@<4H.;.,0T6HP,2b3063+7g,IQ-.e.U,3/01@/9A;12/57S-M,S.;Y-+U.8_,>4:R-.<2K,Xb.`K00B\\,8N/1J;R-4j/IU5.G1D-07Q-=Y,,50.8I0S.NW/VU/,2C+?<Q-^-/d,<@V,BT12V,9?5c.0U,5f-,:3Q-9j,1L,7P,<`,/;6H2\\,1P,;-5;1W,.,571],81/87c-+`,9A/K-0a-9K,6+;^-9c,=W,,V,;^,,P,3453I@5,5;7i-5?6i-TU/TT.C192?D6-.6A.5:Y,JM-HO-4<8L-2X.9b,0R,7\\,0d-915Y,+=336C,N,E+;9/,1515B:+C@K,-C2/2=3h,A49/5[,;.1^,,:7/7=1:7G.G?M.`N0UY,W-.a,8M,HQ,,O-N,3/A88,34539:U-8322<a,.Y,B+2h,:,120b,1N.4S,O,2;d,1B?8M,R,+b,=<;L,.4904N,185A327d,+R,HL,.28H4+5B0O,9.?A=],?g,eT,[K0U,+Y,65AO,/?,6:]-5i/6=0-4V-<@8X.8Z-57/Z01F1Q-5N/+H7Q,1f,3g-,7-@7O,2/1651+Y/]L,ej/O-030>@[,9E426Y-6Y,-5,<0c,8V.2L,:4<N,.8JP,2H@10<414B.^/U,B;W,-95S/321^02>/07S,,./M.;e-1Z,1A5b-64337@4@18,,670h-4\\.W,M--F/.3732+Z,4HE/321K-/Q,0.1i-/92`-6],+S,8/;_,7e,P,Q,8L,[,GAK,S>c\\-7B480R-J10<>,:=5S,4//C<C-;A.U,EE8Ai=_`-1V,BZ,B9/1:;/52;;;K,3/?COJYW-HZ,7D4BR,3:9R.O,69?C54C5K,8EXT.gV/W,238`.@F5M,/4/P-739I+L,7I7Q-0g,Vi2SP.Y.>S,\\,a,>Y,Z,<4h-E01=9-728P,.>571</+5R,+-7E1D-B98.2;R,+,?E,-7P,0<7G7K-hZ/YR,E7Q,+],<9/9BM,,D4g,8AB@>:7@-J+V,863B.DT,R,Q,^,.R,1B8P,C195-g-8E3-3HC1CX,=O,9M,RN.8K,/Y,4FN-6241,6<1088.:/F.:M,75873S,E5U2R1K`.06\\,@,27,<:Y,5a-,=8^,d,X,6G-74V,8D/Y,4I1G2K,@G`,S-P,20AF\\,3C,O,@/6>:;0=5K,+Q,81<4@B4,4F054H0i,0+6F:Z,6R.5/0V,0+2h,3D0<BJ5L,2D:J-g-S-O--W,M,`,BR,9@,51<1L,2:3,7i,A;;2CP,0EAM,5U,..51-?2>7390779>+FG39G5j.64;K,K,87-7=/:3-1D<+7950,>64R,4,9I2++;GW,H8H7E34/??85754359G+:7/7A+,?i./Y.V9OY.;3_,-ED44=+346//<Z,<?N-FP,50N,001P-F@/+4b,8N,,;9L,0M,=Z,.G?F1O,-25=5a,38/d,6G;5=C3T-7,5E-63?1>//9:/-1M.+01K,?R,-C71=S,11204AEA2Q0^R6gT/g,6A48//2Q,0-6=1P,9a,<..[/L,3:40C1500:5>44G016?3-:=9F79505H5e-,40/2/5U,.H3Y-2_-R,2.=-/2M,0^,62:\\,5C80.Z,+b,7O,806@,C,/4`,8;.04M,6L,1+4:08//7D4`,Ab,1D7+9:;h,5`-20;F=7,9E@88-.560-2B-0<GBT,H+e2O0LJYO/g,5L,<G.2<E-1042?1M,266;<<.6:@+:@X-8\\,>V-426X,2L.5>313:.F7N.2,=K,.Y,AP,.51,1A3J0B;`-,83S/753Z,+U,;N-5j,6N,3S,+:;_,,N,1?-:5A+4/51K-<+5J5G/R,/;1G+M-D2.9..4<,M,F?AA.3I3/Y,>3=M,3W,H4G[,6E9U,+,;=1;,1_5cU.2-E-1]L,]a-@-I+1\\b.gb-@-E-1fM/QO,2-=+1ZL/]N,5,<.1LM0Y\\,0+7-3Ti5TU,/-.2851WT.ee-2/1/1f_.jR.+00/1O[-QK,/02-1Qb2X.2-/71OP/MX/41-51dW0cK,8.C31iR5``/83I33aT5LR/8-/;945UZ5Tg/b-4<9c,0S,7?QY5^e/[/8^,4R--V,6J?E5831/K,+3a^5P^/B/?9765iT1VN/V,1?7K,+523_V0hP/J7K,+321MX0\\P/>/G+1eV/dZ/220/1iS/^[/797.1SL1LO/E2X,,5K[/RX/@3+531=<1SP5hO/>/+51[S1XO/6-9/1aP1hO/:1A,3eY1fM/8,F?C,1ZM4Xb/d,5E/3PP4hd/J,,3i,.1PT4jd/X,1c,.1`U4Xd/M-.T--3NQ3P`/P-5E3],05NZ2R_/@-;147g,.1ZT2T_/T,-[-93bi2R`/L,189i,41XU4`e/=,X,/3jN5RQ0L--Z,;U/61XW4\\d/T,-],+1\\P4Rd/N,+911hK5PN0h17i-11dW4be/P-1I/1XU4Re/N.5e,11jf4PO0j,?U-:3d6NX/:.<7I-1M1PX/F/S,31h0XY/@-035_-ZW/428=I//07L0\\X/G,V,@,763N,55M4hW/@-25G-321ML.\\P/:-K,-5YK,jV/T,3A5Y,,>05a`,bW/J.B7A7=,9Ri,^j/=-/3U-:^,0N.=?11fN-^i/T0-O-75\\1LX/8-?7K,..2?PT,b^/.<94.6>-@Ab,-e,5G?503PK,V\\/8+857/1jCV[/H37/3`K-Vj/:-93G,1Xf-Ld.M,6\\,31NW.^e.2/533ZQ/fi/^-+M,9i,.1TY.Xe.<3],,9LZ.Vi.C,10\\,+L,221I71bZ.Lj.B/M,,1Z].NL/61M,35h^.df.A2f,8F-?91ff.NK/0,933jf.XV/N,M,?+G61^i.bL/:,C57^g.fK/H,=92373C21N[.Pi.<.<37Rd.Nh.],.B243\\,+A51b].^j.=,P,-1Te.hV/:-;/3Zd.XX/4-,5K,+1Nd.NY/B1?/3Td.bj.>-;75,9Ta0V]/@+5=>=a,+06363L\\1T]/@,:75/3Li0T\\/:+Y,7343VZ/ZW/A.@2051jZ/VV/h,5K,13b^/`]/<-?7?+3`N/`N/@-9;A+3PP/VO/<0159-3`Q/\\R/@-.1Q,+3bQ/dP/8-53701KS6hL,0+171_`4_M.6,7C1eW.iK0P,+/31Ue.gL0P-/K./3MV.WK0^-/i,5U,27Q].aK0-422\\--=3-33Wb.ij/\\,-S,3C29ja/ZL.2+,53;,=5-;P,3^a/VP.2.+=?,5b_/fT.Y,2M,<T-;FAGVV/dX.Y-./.82A09D^,9+7>144548-N,=1=5Pa/`L.<><,510;1Rc.dQ.439,5[V.SD[,.\\,:D9971aU.[[,4-933Y`.YS,.39A/47W[.e`,88V,.I7+3M,+5K_-YL,/11:@9/95U[-WJ;0F-1/073QP.c^,21+;3-3]K.Sf,6715561g[5\\L,:,.71][5`K,@3933g[5LN,54.2B11eZ5fI8+?5;[X5^H/@;93J04@,29.[,7eY5PK,G@D20E6/-95cj4L<f,K,HK,i,JE<5Kf4`9.0@3T,W,Q,<1U]2O7;2L,+1Ra/`j-21?-1R^/^d-4;3.3N`/PL.B,>Q,G73NL/XX.[,+^,6213Le.\\R.5+.481Ef\\/hU.I2;866H20/97<-.42+0=L,7E37PQ/TY.:241N,,:;O-+7jX/bX.70E/184.h,?1\\Q/\\Z.</735N`/\\Q..2F+883A5Na/\\O.B.3AG2-.7^`/RR.-6;44>4+:K,;bY/LW.A0-242>5H0<;97?Z^/dc-:6;V,@,+3L,M,37E11;=41^_/Vf-B-CI1N^/ie-D,K,=1V^/Qf-4,=31hd.Kf-2/7+5df.]i-3,8,/9M,71LY/ch-0+?31ZP/Wd-4.171VS/ac-8.175aN2P9X,2D5A7K-05`e4a.50D55.+71La3V>9.>05^U4VN,36D3,7;-3Nc3d<4,,37+3`c5hE3@>-:;1`i4g2/4213ha5LGF-25G,1X`5`G0-;-1^^5PQ,2-111QX3c9.5371[L4[E07971U_3K>00371KZ5dF03//1K^5LR,400=3a]5fP,@/-93-7K[5fU,3++64,4;7/5eY5TU,@53721;+1SW5Z@@,;39[L5^;;>.6949T,P,U,6Q,;YN5b?C0=@P,1:5,78/-13ON5R>+441,A1Wi4R=4/1/1UK5j<;2>-7[f4Z;5:02:A@-==3Qg4V<4.,77-1ce4X<45553Wd4f:69/5;43We4P;81/35.1ab4P94+/33_g4_82+.35+1Mj5\\S-6/-51ef5b\\-2,77;VK6Zb-62417:4021/7<-5YW5ZP.-0B-9=7,7U[5bh-2.92X,6=A,91Q]3\\J4//31QT3^A2=3/1MU4\\S,0+-31]O4XO,-<8;1]g3X@0,.35Kb3NL,@63=?/101ia3RM,-3/0;Y\\3^F7-4<72,0N,/1A971[[3^F2+151Q\\3bA..;G1a[3PB40=93iO3VB32N,-;G7SP3bAU,7;:P,JF?2G1We2PH0+/31gQ2\\T,2.371WM2N_,8=,;3aQ4da-,08/751gQ4Za-41//3gj3R[-095?5B3_S4^[-52..D35KS4ZZ-?:+68.>C=Q^3ZR-M,0H.84V,-8513Y,5;,1M^4fa,0<+?9O]4Z^,07/C77.7111@1UY4jY,1<8;1QU2c:2--53eZ2K@2,/55.1cZ2MB,42/5Q[2UC3/18>+2?1M[2YB4;5.3U`2i?2,+5555ca2g=+M,U,_-,b,><7Qd2]>H66-27M,A921Wb2[=.4211[[2[5F6A=5Q_2g72,2;91;41Og2]>+=3:1Wf2e>695?3e^2MF9.2:435Q_2aC0:.;/;5/1U`2_C855-1]a2aD14DE1]b2iC+04?7Yb2]C?>+8N,I><1U,5ac2SF40437E761M_2KI0@0C1e^2eP,0.351M^2cQ,+04/3MS4^6:7+3=21WQ4f563331MO4X44/333OQ4h.C0d,43;3U`4f52?13181U\\4R1+0231[V4N.81/35gW4T0<+67;1905QY4L?7/.8:16C1aW4j=83153MX4`=;.3:H-1QY4X<07333S\\4h<?0-4H93M^4hA92H/.97cY3T,M,.IBH04C0.1iY3P.g-8V,01e`3b;@/933aO3V./<40J73KQ3^-8/0=A/1SP3L,4-51A_P3+I4/2@0B==:40.520>5355iK3O/6,.=C=-B3[i2J2,+;5+1_i2\\,4-/3;Oj2>3404=62.</4?+53UK3T.P,.43;;;[X3X6,N,<.<=79233+9=5MX3f78D8+1C.=1gT3d600=W,1_T3`62..?1OL3P24,-31]K3V2@+E5CWa2N4+:2/0B988.4:4+.57=/Q,9;7U`2\\500</1M,?5/>3M_2f58717303[a2R36007;-1Og2f/6C/13Mg2\\.?,b,2017id2X.9+34d,2.5/7?Ya2T--873/68+06,?<<.51;1c^2D+08,5_h2M30-17.?5<1Uf2g14-,;1M\\2^7,4,W,3cP3^;0,;;5,7_Q3j:6++?M,O,1.2F3aN3h:2.299+1UL3V92/1/1_j2P;?.001ei2R:,31,7_h2T:@<F/825AU,11ea2^?0/535g`2d@2+-5M,=-61c^2P@4-=35Od2T;K,,/2Z,0/93]c2`;2681?95gb2\\;B<@-;9.-1_a2`;<.751iY2Z<,?301cQ2h821=.1gV2O36.0;1UV2]1053,3_S2b2:2+M,993Yf1V-:0+==,1cd1e00,137_c1W28-51:5;;581[^1c0.7503YV1Q/+>8.0?3gW1K-4/,A761KX1i-+2H;1MY1[,L,1+;1UY1c,H7-11]Y1M,4-/33M[1W-1,.42/5Q\\1Y-,B296.373]\\1690N,1193i[1@3286271[Z1@<+137Yc1j0488382-U,O,21[]1R82+315iM1i-IJ2DX,c,;11cW1h5:5;.3gS1V1-4<O,=81YS1Z08.+=1aR1`/:1,97UQ1\\.@58G19;+AT,5iO1L,4+3?299:3iK1c/T,=057/1UU2U901713KK-Yg-5.P,1.39gX,_`.D227@/Q,5;0141aY,O`.</=-1_R-WM/,8:71c`,Uh/H3Q,01Oe,eh/S,+^..1OO.OK0J1[,-1eQ.gj/^--a,31ML-SK0N-,U/39_^.MN0[,2X,,52N,2X./:33YX.SM0i0@^.4^.71[P.OM0B/O,,5S`.MM0?6j,.X,;a,11Uj.QN0N.1W.,3]_.YN0B+91]-+5[ASh/c,Dj,;N,GE.1YQ,e_/D1C-5UU.[Y//066\\,AM,15U`/c\\/N,5?1O,.8,1Kb/i]/4,Y,33Sf/][/Z,-Y,?],43Kj/Y\\/b,3M,;C61[T0i_/B+K,-3UX0i`/I,60V,/3WO0ea/84H3M,31ML1]c/84j,11]K1Me/j,+]-31K^0We/@-M,/3[c/Uj/a-4f,+P,53MK0aL0N-+;3Y-,1]_1Yg/:+W,/1ea1[e/2-E+1iK2Sd/72V,31Md2a^/61?.3gZ3ea/J,;II:1UU4Ud/Z,+K-33W[3e^/^,AU,4901i^3KZ/:.T,13W]5QV/d-;O,7O-67SR5Q`.6.==-7_,9/@5UX5aX.+4d,Q,M,-,41ec4UP.:/?55eb4_O.J<89K,5EC1Q_4]L.0+931K[4eh-<.O,?3WV4Uf-:.M,GQ,7?QT4_e-f,@Z,N,AGS,C/532;-K,9-21QX4Ma.2-;/7g^3QY.=.JB:9:0AE1W]3QY.24@-1YP4[b-0/=+7YO4Kd-A.T,@>:,6211]c2M\\,46,13cb2][,6-115,1ge2[\\,4,+59[K3U`,B8.<4.;Q,7,593gM3Yc,.083M,=1SP3[g,:3=+1iP3eg,0-7E1UL3]L-;28.3QO3YK-2--=5+1cO3gK-2-9/7a_3_V-2--;;9,:1+1ia3Q_-,13/3gX3]O-2041A;3OM3aL-.137/21KN3YM-2,771]N3[N-0+-11]M3SO-.73,1cM3aO-0-5?1]S3gN-5,8,1eW2M\\,-24-1[L3_P-:/933OK3_P-+06-,35_g2YM-4175O,-,41Yg2cO-0/911Mh2[V-.2051c^2Kj,@/>;3]_2if,:-.5?01_Z2i],2,-73cg1QU,5+,28-1Qb1YU,62/71Mb1gT,2,531O[1e?,B6A1gW1KC2,,71iZ1a->,531]S1]50+/73aR1i7/240051OS1Q>06,51eO1e:22-C3cf0a8,06=593Kd0O@2+,7551Wd0cA0+-3?Yd0MB6A;A.?3_,97+>6<3D201YO1g@/6631WO1g>..571MP1eB.7523OP1[B,80-.93eO1QD/242+A1_O1QE+4.;1ON1[K,0//73ig0gJ.0,5991Wf0WP,67;+1Kf0eR,+4071Ke0gR,-02;3Yf0OR,92,04,1cb0aV,,0+71Ua0WW,20/G1Ob0cW,41/57]`0QW,<,7;6M,1-=B3h<aX/2+[,=C+9Pb4KQ,</6W,;;,=U,<CH3Xe4YU,K,.40D/7jc4gT,9+=6D4<A115^f4iU,74J+4=?13bi4gV,D177;+1`d4]T,837+1YR6eR.8/3/1eM6cR.4-E71Yf5cS.>-C13_d5KU.S,4J0F73Zd5ic.M,4`,7315VL5_Y.3//6<,.71^O5aX.217-3bj4SY.@6-7=51ji4UY.40151X`5QT.0+9/1`V5OW.:1E.1NV5SW.03;.7hZ5aU.R-JEC?/19I+ARX5eV.E-@:;+H8`,86/O-E>/-5A/3hc5]S.4+515,1Nf5SS.M,,h,-9Vh5MS.P,+i,721=13.083PL6cR.52L,4=E1TM6YR.J,M,;5bN6UR.6-//63M,.3Y^/RU.:.89Q,41]U/NM.279+1aV-fh-:-7/5ab,gR-2-+7K,=2B1Wa,iQ-23591M^,iT-41531]],OU-6,531i],eS-0.-31_`,_V-;0H+1c^,]T-2+?31K],[V->9=.5Q_,YW-6-1149?,9e_,aY-5@D-358081?71W\\,_X-4,,73g],iZ-04<-+51]\\,S\\-:/711i^,S[->+;31RK,OA2/7/1bK,YR,.21=3VM,cL-K,2@0635`K,cc,.8:4:A],95XFed,4,17?7+:7VGUc,>.=39K,5-0J1LDg9D3?/5dIUc,,@8.433=5T],gL,4+,5?1/01b\\,_L,8-513VM,Mc,21/1501dJiA2+/31jJcB,2231bN,_b,24413dX,[K,90,2:+3^[,aH2+.35/3`N,Kd,4;/1921P[,SL,82031fY,KI<,,C1ic-PC-:<71]b-^C/.833We-hD2/-;301ia-dB:51C1YZ-h:2-?=5KZ-V7/600<=3I3U^.jS,@/AG387_Z.`U,F/4915A+783aK.bE2+,33/1gN.dL,269E1V6jJ0+/13cZ-d42L,0/-G1MZ.V4+0477[<[25+-28D:-+73U832..5971g9O.0-/11_9e36+131PL.d_,.3331jK.\\b,,9351Ze-bZ,6,373i@YN-:--3=.1d3WW.B2AA3P5gY.:-,77-7\\6a[.L,.796/91A47R7gZ.-<8.+760151h6_Z.01A93L-Kd.21/31,9^-Md.;0:N,-=B3=/651\\,_d.42-33V3_U.3+>66;1N0Ya.0+;11f0[`.0/3+3N1Ma.?.P,/131V9Sg.3.B/5R8Yg.,26-36HA1d7[g.2,,3AV7c_.B<3.L,<2/;38/-9?,.3M,7;T7K^.-6I0@6,5<+F;E93X9W^.3.00>/3Z9S].2+,;3+9KS,ac.;084<+.75.,53YU,[i.9+60431UQ,g^.2,?/5ML,][.2-+;Q,[,3+3QIMY.D/-5E07YFcW.+0@,83-5;51ODiX.F.557cAeX.C0-2>.F5-51O?cX.:-,51Y@[X.01??1OA[].6+?/3_;]X.1=,4;+1V-ef-,04;3N-WP.60>/;31c4OU.4,551e?a`-+2</1i;OY-.0.31];M]-.,133]3aZ-D3,1C,3g-eX-8+37=+1Ri,eY-4+-11Na,UX->3;+1Td,MX-6/5-3Tc,gW-1,D+033T^,aV-I+:2D71OHaR-2,051_Hid-B3331cIib-/.411KHUd-6;-;1QN,]`-50D13ST,cW-3>D39=5cT,_V-306.67/11WT,QX-2+3;5OS,gY-6-8?=+021OY,WS-4--51g2[R.30B/5jP.OV/8+2=U,+803LU-MN/4+,5=,3LV.MY/F1C7541LY.]\\/L,8T,51VR.aX/H/7/3\\g-]d.02D3O,51Pg2aM.-04-1d_2ei-0.+57N`2UK.78B=35104.3Th2QN.<3+37+3Ve2QO.49-1921L[2eN-817-1bZ2QO-?.:.3`W2cM--.2+251XL/]K-4+911jW/c]-@,931ZY/K^-0,371hV/[]-:-733Lb/[Q-4,5/-K,1TM1U_,:U,-C1dT0Uf,8,C11X]0Qg,2,511\\b0Kf,833-7Tf/[[,007,+B8+8I1Tf/gV,:5=,;Xe/e^,6353+E:=F/E+IB1N_/YX,8+,31f_/O[,20-37L]/WU,28L,+59=,751X_/YW,CK,+6;Td/K^,M,B,H451+/?R,?/33``/eX,B;136C3^a/W[,6.15>E1bf/SW,4/-39Zf/Y\\,+:<629<37-1M,9NP0OV,D2859+2715=.7jg/Y`,O,,^,6:770991bK0U],86AC1`Z0gM,043;1Vb0WP,2+=/1fX0_S,,7913dd._F,025595^d.KH:,/38;=09jd.S?d,.E9-?63[,3261XS/UC,22=3ja.QE2+,9941`j.SA.:J11Xf.MM,4///3\\e.[I0,0E703^e.YK,8+/==:3Pf.KK,4/+=7.1Ve.UE035/1L]/gW,=2D/1ZT/OC:1491`[/aV,7.6,1dL5O`.81E33j\\4S].B.13C,1j[4K`.2-;11Nb4_Z.6-511V`4g[.0+A31X_4K\\.0/7-3dO4gc.?,J2033ZR4_b.2-W,K,9.1LS4Oc.:+C-1TR4gc.4:031fR4_d.6-115bT3eX.;+08X,S,A0=jV3a\\.;66L,:.+A1/630;911^U3MZ.@:093`Q3QY.36B3+93ZT3M\\.6-19=87RS3S[.+6:+>;???:1\\T3[[.:3C/1fP3iW.-55+3ZO3iV.22@/=75`N3UU.V,C31I6761fj2iQ.875/1bK3eS..=711TM3SU.4-/71La3OV/:-E+3jd.c<./53-23RK0h04,/;?-7`R.f-0+E],=3122B1dh/[-0-111^d.S=2,731jc-f0003?1ZX-PE19/23ZN.=4>F//73^O.g.4,,95-3TP.2<601753fM.2D-A7303fO.3+26/;M,3TO.E0.,7913`_0\\,67;1141d]0d,6-?71PN0a9:3-33fa0H6-,57-=\\a0-I\\,><<-03C?>M,4-931N`0@>/131\\e1Ra,4,/11j_1SV,0.,31dh1[P,4-/11Nh1K],-0473TM2Oe,@;0;E:1TQ2Oc,6-3=5VK2Ke,088//C5-3NK2M\\,8;3K,,F1iX5Ve-/22/1Qd2KB853-1i`2L<0.=31OV2b;.75-1MW/KP/N,9Q,,3aL1Wc/0-139,1SS1Sj/8,E/7iM5eT/@9,=E912:21[]2Qc,2-111KO2YW,4-71K?PX0KY/g,5a,23Q,T,/N,?Q,9M-6N,=9/X,->?E;K-6X-?O-CS,.23K,1_./;07<O,6+6?4f,HQ,3>8;28,,4[,??,85;1a,4+:E4<97;U-4Z,761-1W,5a,+W-4U,:+0b,J],Ac,,,6d,2M,,>HK,GS,35.H>I7M,>0;C5[-4I:f-Fc,9O-+.<R-@Q,/4BIIc,;Q.85022P.B]-78:;,M,70/73=,I:7<`,-X-<c.,W,820R-1P-4S,1U,42:f-/Q-4=4Y-0>270049//0-7E/.::6Q,9/2C-,630+7G53,68E/],<8./4V,+1,[,.;3O,2T,F_-1;3_,B80P,1O,:>0V,15020M,6R,+;6<8J->7/2:.?,,D8<Z,;/9<<`,S,i,O,N,:^,.59D0f,K,>.1:T,5W,F40H-T,=<.M,0-8?0.8C1G880K,<5:/7E4+2=5K,450:2I.42B,G:I+22;+564,/F4+L,K,3JC>H+/>R-I+06-:9,6X-U,7<\\,=D+[,L,I0.0].\\,42/6:,^/EJ5HAT,,`,;53D.T,AS,7d,317>0h,Q,77R,+44.5@/87809:L--.2N-4f,3D;3AW,90553i-:?4.45.15H?[/76=T,Cc-O,;?O,9R-M-//L,-,?<+32F-H9518/;/2-Z.B-?Q,-?7b,??3b,,;5Z,/6EJ,\\,C@6Q,8+6<.N05S,672..T,9X,0b,5R0-L,36713j-8f,=R,M,a/.N0G4/6GC961-9IA3=K,?K-?g,3]..-0R-FN,JA<1N,W-N,M6jU/MQ0O10L/<O2;E2K-+4.O,442O./I4h,>j7Z,e29\\4R-T-5I>^.0K..\\,49.:0N-.h.7:,W-0=4^/6d-1_-:S-,.4N3+Y,2S./_.<F6L.,Y-6\\,>L/..DF4N/.P-9C4\\,0O00=:g,-=2<<L0B6-5521Z,-^,9?:T.+@9.@N-,R-=88T,/45+8d,-0C221:L-1/?g,;[.3b,;D=//]-1U-DQ-0e,/K-O,V-HP-,D/+7<7g,;E+V,/3=^,DR,,?;j,8T,//9W,C_.3Y.2M.7T0-4/K-+X.Q,R-78=33]0,M/L,Y-0A/b,-j.S,S7O,`./G9e-=^/>N,<Z-6b.0U,9f0:h-1c-Ci.5j/2f.BL.;]03M.;V4:@1[,3H1;-a.5X02<-],7b.+[,7c0=M-2E1Q.0P.;Y.9_-2i,:?-F19/Q1Dj0O,[,3F1_-,B57-[/0d-9=-e/.i-@G/N.EY0+[.<\\,9c-5S-6J3i-1ON/^g0[Z/K,-/4Y,<5<08S,8=>?+72Z,/64M,.d,Bi,2Y,3:2M-.J6@+],D0D?6A9;K,C;9-M-H9JL,,-@i,Z,],=5AI;;Q,_,38/99J52S,S16B4G014a,.P,>Y,2T,<T,,A<9-.:],F6Ff.V,R-Q,>/<2C-M,:AHZ,+h,AR-,-4Y,:h-\\,L,+\\.Q,V.+K.4i,Fg.4:B^,R,X,6B3/4d,776>+5442T,0L.7`-C3<=,01Y-:>2S,3S-B.@T,4f,+G8R,.84;8V,9?4F6+0:+=4P,>-28,-6FL,:0102R-68W,@.D9Gg,,[,d-BBW.?M,,].Da-\\,].FI:4:?7U--K.:7:8N,=F+N,28W,P,88A+_,H9BD:C7C,[,L,BC-9C=EF7?:=M,I>E-7B_,5721//:13/P,K,g.S,M-Y,9K,,W,@O,T,K,f,E/;W,I0139C0419A>/5/:=71<177P,+W,[,L,=0G[,=W.>0.G3Y,6,1g,;M-@0<=1=07460Q,-867,0.?6U-0=8M,5/4@@/Fh,,g,2380@A,6F:1B8C.K,7Q,-?45:2@V,:S,5CG5864?=/D39a,=A==218/30;U,;>5=1.5G0B5,;E+23AG?.12B4K,//>5/?>62E,34N,2Y,+,69+76T,@?3S,+8<F6[,576A.+<L,2Q,0.4S,:,>R-3[,<60K,.<4A+/42.A2A/789/.296FDc,;?2DBQ,C;,9>_,-O,<X-L,V-8@::/?4:8W.W,Y,3B-+/e,,=BD474_,?O,>5:081@J2O,.,08-?8\\-X,L.6P.L-R.463^,1\\20F8FT,d,4d-j,`-=[-B8@\\-h,f,8Z,@JHN,:<-A6Z,@U-GEO,O-O,O.IO-g,U,EY/[,O-5i,6A8<,;4+2j,L,V,5\\,4c,2;:Q,7=26@D<I,.6CR,S,0/.8.],<Q,+.0=,K,;78G0/26.G0\\/R,<-,8B7046/+8V-^,T,=.A?E<2//U.a,?>-7Y,5j-,O,K,>1-266P-D:111D>V,/-<1.62T,286B30:<1/9HN,D2,3484/8.T,h,96D<=2?HG/:=5+5DX,4,7H8+;2.014Dd-0N-L,3?07-@>B=22R,-9BR,JF-9R,A3=A7D60>IV,0654d,\\-,;?O,6++E8065+59->1736/9721C72-316/@@4/342.5V,:5?FT,A8,7I<HO-J084+R,I_,P,/88.<9IF2.89R,3Q,45<K,+IP-Da,.67@@5+2D449+:U,+,<;=12,6D>>/.360<1M,:<<<512K,,1..0`,:23-6B:6@,9,:D+F6@H,5.<T,>+4V,45.248538F@.@661062.>=L-Y,\\-/P,2S,064E],f..h,BR,R,0+77.FQ,@3:M,3762-E<0FS,?A83,:637M-L-O-@5\\-D,7@;1542X,;A+21f,471+3<8X,29/8E2>\\,-V,:L,980.490G51.427093/8B6W,F248..9X,A10.>B7:6L,53-0;:+D=@<f,9R,.,;,<b,>97:+-7<.5>DDN,@D2;3F,639:<20/.8>,14B4564>@3167,.<3H?HL,T.6Z.1L,GL,0<-=BIO,^-Y,`,7L,K,L,2+Y,2Y,L,e,=W,-G9I-/6C.;5.=0,W,I/C795O-M,=a-=Y-2/16-A-96+DP,\\,,@::;,8:+05-@j,8;-?>J9+-26P,,j,P,X,?4+7I:G9],4O,-E7./M,2K,1E6?+K,D8322A6;+45=29::69H>P,+`-2/-;48/H0-.6788@M,j,O,T,E8-85,.470=-25C>I+g,EO,CG.S,2U,@O-R-+C2;S,G;CE/1],6.IS,EAK,26232;O,a,,M-Q,5?M,;A03><<N,6?N,.+3@L,`,K,Z,C157-CF_,-G[-E35=.+9B.0;1971CX,_,,E<=T,c.3EBY,6g,EI-P,3g/3J6L,,9:.873;D;7?@,771_,L,:88N,B+?6K,7U,-a-b,AF8d,=GG.[,P,-T,9IY,2A6/=K..=00H?Gg,@S,J,41154/B7=5N,1;A8K,h.;<K,6/J`,f,L,>V,\\-V,6Y,,M-U,9^,=:E5=0E9>f,E[,K,E;2352/-;?EO,152+5g.X,3B=;A:.03/3>861299/8862T,==9I3,0>_,GS-DC-E4K.-K.`,]-V-Q,6S-.9DEh-+f,JZ-DH4+-4L,R,\\,P,4@+5@`,N,Z,:26A4412@V,1,.D3+2R,7X->^--L,JL,2^-V-V.,Z,X,>:<.@f,,6;.<V,0.-=/61Z,4/8Z,>48J-d,HR-\\,/2::+18-.4:/?8::-@207d,.b,6Jf,^,N,N-P,^,R-b,,=C/E?3A7-=C,=3+-7H2<A5@2B./4DH<8J/<L,h,Z,T,BP,B<Z,<\\,5J2h,IV,,N,O,,7/M,=90K,-J<42L,5L,20;DY,@E@8L,?BA0+P,`,R-R,@T.D\\-4X-7/F922+30.@<B5J48N,8T,,Z-E6.0<5j,I4,45,?--34/G154+DD6HCH4.0Y,8L,8DB+X,DB-@N,-Z,<T,^,1BY,N,g,4/DF:E2T.j,FN-@0DA+6>.C+74L,8DT,5-3N,D,K,0O,R,`,1B:T->8j,>0b,;8=I3->3--=I7/94/d,B<@J9AK,;.A5S,/X-/DL,L,9E339H6D/,9:=G055G0I99:44710;1=R,;O,@f,88;F1;/+Ab,9<CE-0731=2;>?27=,5>>87+3;+V,?=9C,@9-7G+:55E<H41-_,A3H+2IW-4850A8<<,F=33=231@5?;4E60J3-;N,61:<9],O,2=e,1-=515,8R,B4G/1?3--:8H1,;U,49-9G3A0J7-5Y,K,-5P,=;M,.??=0C/55+4;5/960E>/G;/586D7><B+2-356/4E?U-;77O,>Y,/I6A+A/5C-1IM,g,,5EK,9g,AK,0O,?G<M//=;71K,8Y,AO,M,M/.O,=M,2Q,5Q-6?;E;a-.W.8e-h,Y,6EN2c.`,],F[,3/-GR,M->=.EDCR-U0Z-a.T-Y,+79-/9Hi,3GEK,],K,?S,2M,0J0+-9<BV,M,9;4a,A;1;7,6;GM,.S,W-G-;45;99.,O,],C[,W-6+,5.2.?2,;K,0Q,49=;8E1C\\,i,:M,;?E:@C2061+40=H?H/:4.:X,BIX,`,<8W,8<818Eh,76.+6DQ,6/7>>/25172A`,E2AL,A+4C<68N,?8C7A:=57d._./3;04E>/8:T,370^-CT,Ad,1b,O,T.K.H9C:T,5-54.23229.V.N,Z-?j,O,f,7T-IN-],L.AHM,L-IL,U,6EE9:9;?-CFK,2S,T-[-^,Q,90-3F3@I9,X,I:.5;>263.?;=/.4=67<,6EL,94A19P,1L-O-d,S.-M,P,5296/82\\,E5:0J?R-_,T,;F=23>9.5R,C<I`,700=94=f,Q,d,-L,=:3;a,b,0>J:BW,V.[-+Y,>U,T,C2A24>.:;P,;09H?,1Y,-;68;9K,b,e,Z,EBO-P,[,-=FK,Dg,R,G>-0=T,1F=N-7+M,X-Y-/K,P,C0?/=C@:M,],/b,12@H717\\,Y,4c,JQ,=Q-Ha-Cc,9c..U,],.`,3-?14/9:9=1<+:W,<?.E[,8W-,3:HL,7/2/M,G4<3@8..368E-=9.E59:315:55/,;<=:.,50-,1A5D.1A@<D3.97491</,93301<D:+<7BG79+;6BD+.526F-@1M,3P,,354-+704F,T,=-7=;Y,3T,+>:693?2+/7A57/M,@HE;;.3.6\\,D:H:C?519@49M,>04AN,9.5?7.4i,<<7H1.791F+:6,:>4\\,I?EE1H,@91;],_,81<J-_,283@6B>6>/8A?5BU,13Z,84>6+07CE=/R,7>C>3+5T,3-58?M,0D=A-L,,>95I@>F5HI:O,28Ef,^,5-54;918,27.>\\,=.4G.92..E6L,6f,Ah,O,^-C?5+=50/:/79-F5h,<j,73123:4\\-3X-.,3X,79?N,<T,197b,/5181-5?/P-8R,-;=P,43,268,?2B6K,/5.80+::4`,+216>23.48--082D+@>j,+e,M,D2D3GK,1Ic,=c-4j,=Y,A<+@8T,-h,@f,X,J-C4+2N,47...N,.F<08],61022`,F-4Z,2\\,HT,6-488\\.N,42=2622366Z,62629d-H<+/59+@1L,J>.:7.:F/+48./=C/Y-Y,I3?,027213G.:79?e-O,90-;A=I9C,87/CG3>/,5O,A5C@:L-:>9/5A,@3B2-L,4,X,K,:0H;j,D\\,+G3.;31>-3GN,W,IE6+N,D50,6`-6Z,K,D1-1>-M,CK,2.6C7=6?5J1?/L.-;7H//1066+>;-7:,.5A-<3I/09M,CG-01;360,=G34131I-?220I+U,;A;],.O,7558GJ7O,5/7:5R,2h,FJ=0.;.00N,5Z-2V-3>3/9L,9],3Z-5V,9W.K,],,65a-?a,,<+3,:>A2[..I;G005X,-Z,M,9-A438?0c-.49J-L,0F39=0/^./P,K,T0],E/5Ge./],9C99CO-Q,30>0O-5c,=5,289./9G-X,1E5].1g-M,0.i,8N,670_,;i,<i,3e,046W,042U0/O.<e..W-6e-5_.HY/4_-DS0DT,;A1@197E+35W,+/9M,6>:M-7?9G+4-//c-5I9i,/50^-FP-2h-V,9041S,,7/8/-5_,735Y,+18a,K,Y-;:4?.O,AQ,5H555],<Q,N,e,@O,/69O,A8-G33,-@=0@:3._,+?57=]-+S.Fe0HU-.63_,,_,6U,@22T,+V,B?0S02g/?G<Q,,7:95S,@+4J+[-V,HA,9Q,0^,g,91.3c-5-3U,=X,.26L-+04P,,D5C=W/?I.?FY,654M-/U-Be2/>511M-FG1B;T,,HGc,+431-K,.C8M,/<<[,9DZ,98G-.2C,+4L-/U,F:?S,+5?DK,7=Y,-_-O,8+,;4388L,-K,?4-+5S,126?585R,.@760Z-=F=,7?9A-2/3/H+83-?I=K,.55H/W,AS,/5XL0[T.^-?73Y,-C<7R^/]R/`,-<9C/g,2-63bf/ii.A:D0P,?7jN0ih.2>d,FT,.8=M,I9Lj/eg.;8BL,4.F9+=9;7N\\1Ue/T,-`,M,],.[,>/07hi0]f/c.+I2X,8T/-<59\\P1ij/+64.N-523E5W,,7`^0]e/T-/69A1U,.I4=Lf0Ma//606h,,N/ES,EQ-7i,6E>5^f1Uh/A036f2,e/E3^W2Qb/P--],=S-77\\]1e\\/T.Q,?7S-1e,8,:g-jR1g^/a,8K.5M,032R,4A2J0T,>_,/M,<,2Q,//:@2906656h,8P,-274.=@H2J/f-],R-5j,G59A1g,@],/17=.27<1Y,-N,3J.T,9O,1G4H?K--1/>-a,dT0[M/E9E:M/N,CF66M-/=40,E0\\,@`-;09`,9^-`,\\,6BO,d-0;?W,92G?i,;?;/?25442=Vb/_S/S,22X,P,6d,,>-89+AIC?Lj/U^/[-+O-4S-R,d12F3:AP,30?I1Y-VN1ic/.298.<<0I./<>1809:D-/4X/,:7?/N,1M.A`16<1U,=W-.>,83/1F1?5N,-A5e.J7-F5Q,-b,1G/f,5a,5W-445?/O-fY1_i/M,0;2.25053W,1W,402S-0E4:212[,>44^,.R,3H=L./23\\.0J;g-+1/N,-U,3^,-?3<1Z,6.-97`,197Q/bb0SM0Y-L,e-03..6A0U,,F3,33-a,,/6>0[,.92>>g,-A4A5S,@f.>T,<>/,5538,8>=4\\,/5688X-EM,Dh,56,A2P-+f-=i,/d-/@5I-j,7a0Ej-/\\/4R,3/3[-9f-.R,5>=S/.E3T-.j,7a,/P,7-37-K/4N.=95M/3f,3+1U-+W/\\g0ed/O-4>>M,7W./],6b,,S/422j.-S/F/,F6[,01-,37-I4U,+=3_-821S/?].-K0D56b,8i,2f,+7226T.2j,14;F17464d,0R,1..>/B0R0+2/996/>4@/+2B.j,/D111:4B+H38=3/>3,5A;27d,K,V/0Z,;C1Z-5K,/@5e,1CXK1Mh/_-4F4E4N/:T,=Y,/R-5:5;1<7i,-=hg1Qg/a,,Z-8Y,0,8Z.6X-72=i,7K-NR2ce/1.b,6M,6F,?6N-68:\\,39C0-d,>52B8P,54692B4J,FCB8V-,8/-5>,I;c,1i/a,[/-3->1M,1i.\\c1Oc/O,.>6_,1?8936371],,?.3:DJ80N-4^-+B3V2T,h,-b,9M.?W-/S,7V0427C5N,-26@-520.P,2B5>4b.?A7W--e,7j.,U/;T.//3C1g-+N-1a,9_,.C8S-,_,:60K,,K,:i..71,1f,;G5b,?i-EC.44K,B<2O,Te0U_/g,6S--[,2X-R,3.V,FP/+G0;8R,FL--.I@C,_,g,,F955K,fM1UV/S->O,FI0^-@b,/f-E@.>5O-=,;K,0<797E+=0g/LP2Q\\/i,/39C3].<R,B9,i-AFAU,,[-DO,`,C0K,=B;N,K-?/03O.4O-DM,^,K,D2Je,FM,2+5c-B34I+7>24F764N,5B2,4^,1C6.:i,=7..6;..4N-8V/1/7R-/6/.7:-\\,FL/>N28L,?2E^0;P,C0;Q0;i0+R/C`2.\\,AO,7K0AR00</I7Z-1/;Y,;:711_.M,g.?E.5D],ZZ2S_/M,/16Q,;M-,Q/X,N2^,L,BV,0FX,R-.P-@H/V,M,`.=9=S,A-;E1:7K-U,B3JGW17g.>3Lh0[b/B7E/981bi/gR.</C13^h/U[.0,1;5/Efh/][.:D0/1=>@:.9?H8K,E-9.@;E?61Xj/K^.2,131hj/Y[.0/I71NK0]b.0,;13\\L1g\\/>/-3I.1`M1M`/D,A31\\O1c^/R--[.51V_0eU/04831j_0YU/<37-3b`/aS/L,;G/561Lh/Yd.2+E13hh/WS/8/-1?.3Vd/ei.V,7;1I63^L/Oh.E.:2>11Vh.OQ/6+I33XS/[c.4/9;A23`W/Oh.F-F=],43`L/ce.P,=U,+3.1dR/MV/>1I+7fi/]V//.60J+12^,71Lg/YV/+2^,23RQ0]O/7,2.655Xi/aT/61[,EG,R,D3jd/UU/>-,9W,,1LM/cf.72D51dX0SW/E0^,/7XR0]N/K,0d,1,3>7W,29PX0[R/>1/521=9=2+>5VT0ON/D7.;E456=XW1Kc/9.^-6=5Z,+8-71P,/W.91XU1Qd/D+a-33L[1Qd/K-4^-0:;1jX1Ug/<+K,/5VV1Wf/V,-05a,-S,47X^0Kd/F-D9S,1;0225PK1Kb/Z,261U,7E01^i0K`/L,1A-5`N2[f/Z,-F7W,1Y,81N]2[b/6+C73NN2[d/\\--g,3C05R[1Ma/Z,3M,=K,.76[0hY.MR.24F,-47++4d,L-0BS,K,-6U,-R,@;-88Y,/-2332Da,G/6I1A2/4P,B?-20;.D:Q-908Z,B;,:872EAE3<B+:9/5938Db,L,.+M,D>6-AO,4?63>H-5B6HHH,25E3Y,K,P,+66N,-;1-9f,:N.5P,2>-0?K-Q,^,-?7.07.?K,E00/358-,375;,47K,_,;32/;5-5AAU,91LZ.YP.0-5-3PW.[N.30>.+31\\[.ah-0,+=1XW.gi-0,7;3XS1_T/B,,9=+1jR1KU/:/1/1^S1KX/B5E.;ji0OV/3.248+,9480/371TU1eU/65A03`V1QT/H1I3303L\\1eS/L,5I+505db1eQ/,083-73+1Pc1KQ/=+241jd.M[.6-111Zf.O^.34B51TU/Ma.6.-73WW,cc.9.,4>31gU,Md.2.031dK/cc.@+033K\\/b94314+71a\\,KM/<-G+3if,]V/8+139.1i4Qe.4++11Q;ai.</;/1i;Uj.6-M,11KDeN/.-A/3eCMO/0+555+3]R,YW/?2>,693gY,_X/P,<J,@53]T,QW/B-;15+1Q^,UY/O,2`,+1SZ,OX/@<B15M[,OX/8,45?+3,3cF[S/;+d,:151iDcR/4.?;?KN,QV/O,628F+D6</5/-;C+419[Q,OW/A,^,FX,+S,7C;/9C[JOT/M,?=4P,>X.8U-G5;2--3U,;>:3>7YIgT/7464`,1G/991YAcL/H+=11Q5_c.02,;1Ni/gb/R,.a,91TZ/_e/`,/O--7bd-QO0b.;P,;g,1K.85.3TP,aN0B,P,=?-7RN,_j/L-0H3O,5Q--/05jP,if/2,6EC1/>5PP,Mc/0+DE-;A,5jN,ea/36I6j--/;3hN,Uf/:+M,7,2_Fff,OR0U3>X74,2e87U,<g.0K-6P.<h74<0A2W.3W0.c,>],1O,;Q.-92,:@:N.J20/.K2a,U/8a-Cc.-_0@V.B^-092<2Z/6_,2N,6f0+X,:18Y,..BE4R/L,50Z,`,A,K,9c-692d--I:e,4c,-52.8:4d.5R-8X,1:0Y,2C<S,-K-602I:1:-642h,3T-<N,1M,4W,19::45,IAE+Y,F+6`.8`,39981+6B05.449.[.42@2,X.6b,3f,AL,4`,;[,>\\-<X-7[,6L-29.Y1AQ/J,J8.+8\\.CN,M,L/>a.73DL,0U,+Q0T,L,:-2/217O,-9f,`,..E:FR,+T,9P,O,^-AX-/+0[-.78N->V./G466d,8O0,^,6>6;,A7K.5_1:b,8-0^,,34L,++4d,610b-HX2JL,/12@.`-C366,98f,@j,f,L,<N,6V,7;>Z,<4528D1V,<:3Y,Q,b,/E2B@D1?<h.4S,8V,<`,,34?-IFP,:^,1i,6/D86<,,8<8^,5O,:<8L-,],44D7>H2=,Dd,>:d,/Y,61@62T,1?6:,J37AD:Z,5+7E197R,8T,725=Gj,D^-,,/G5P,+.7J12;8/1167M,9\\,0,51/Z,;+;M,?P,8P-a,0A_-9:+/1P-863K,AM,3A+A:2=D/FE;BJ6152,V,L,474[,<7e,CM,/h->R,31C>1W/_,^.V,P,,+;9;C5U,/^-363/=_-Ac.8L,5=10-\\,.P,1d-<Q,U,O.4G?L-4V-1A?G1i,6K,/?7F,5C],-Z,/;GI34571f.-Z.AL,=C3a-.]->a,,R,7/;L,5[,+@3R./23a-CT.0=96,HK,51<.IDN,:/6X,0d,7.3AGI9Z,4,3A->3U,173+7>3P,+,3E745>0@7;7BCj,+K,1+9I1^/_,?5<7T0IP/7P/8P,3R-.E82+j-3T-?a-;Z.577f,6L,;O,3S.+a,7[.0.351L,7b,4f,/X,2X-;G3T-,L.C9121;1_,5U09,1U,1O05M,;K,O,Q,1T0,@9O,;S/I],/U,669;3O.0A=0A[,5U-,U0JT0Q,Y4Ce,61JM,91541/7S/Dc-+V-A<9i,+U-.U3R,7/0;C=.1Z-=W3+P57i1?W.4i,;W/@95^,9U/5gZ,L].bi.7:<+,5>,\\,:Z,F700.36V,76:>5P-L,R,,36B+84E8:,>:?<Q-9A.F41.24D7><B9N,,..9>00R,IJ,10D<?8f,/6810:090V,.1<683242],+P,8G.:61,O-4.791K-/`,6G628c,F7@G>,48/44c,2J8-6U,-ABj,D[,190,4X-8M.,+BN,,+2[,05>C/2@F/L,2d,7C@M,,?6F:H-40_,0^,4S-,T,6b,/E@<4N-;+8Z,0Q,,32N-2M-22,j0N,f0@d,@P..h15j.0M-P,c,6M02D>\\,6b-.V5Ej,0[2JE0+2F6d/.^/EV-GO,FL,.K,>Q.>[,DC+-7A-g207:L,<P10i-4]./W,<U,JM/,a/=e,@W-+G4Q0@Y107.L0,f,.K.4j.0=,.670_,0c37X/@a,FW,,-0D:5.e..Y2K-_.=S6=K-0S-/98J>[,,S/9Y/i,U0GO.6[-5U,;K39?3i-3i6953L8;<1-725V0.L0=X,5+5[,Q,g,?K,=g-=O,+S1],U4Q,i6AF7_-c,[.,S-I.1P..=5P,119a,A]-,?3>=Q-.Y.CM,K,,5T-36;E1S-<],G>1/1O-:O,Jg,53?<=31_.3A2J>,4K2+S,2g,7M,HO-Gc-=K6K,=5a,2S,=_.JY,0[-O,>5G+[,<K/-O,5A:e-2?;O,/7.4DC8U./U,Q,U,808W,2G1E?9+A2+6C6[.2K2Y,S0?CCFO,17_,9Y,,BD],+[,P,[-/M,6U,1Q-F,5c,O,5IA5W/IO,;g1I09;3],086C4Y,-5>=9,;Q,?J+:7],1[,:O,+,C<915M.E].7S.2e.T,B0T,1?8T,@A.Q,7c,/S-8K,<Y-3Y/<K-5S4B[-3-<CFF<1HX,4,0?608d,-d,FU,4Q-392.<>>`,BP,P,L,f,D6_,6U,9+AG;U-3Y.[,K,_,i,E/?K,;S,1S,2O--K,AW.GW,G/9I9]3Q,W-IY-,[/CY.,c/?M/6[,7W,2O.3S,0M,3Q,6M,+K.?K,C_-1]8L-U-C,9?;W/;S,2S,Fi,6?8@:\\-6043.W0CK/0U.7h-@9.c/=W,9].=a,0O-?],29:U,>e,._,1K,O,a,;a03[,696g,AY->],1g,8W2:Y,6M-378G/=2T,X,U-;a,+a,@+>=0c-0i/33,/B5.=3M.4S,3/C3-S.X,g.<I3a.@A61:_,@EJ[,81/:M,U,3U,>O-3U1>S,Bi.F=9EHR,.66.<=-,6\\.7e-@>@J2T,3X-0X,9E<c,6`.694Z,28K,>,.49B60S,L,T.+@7^,F6Fj-0]-2/4O,8B>=.1:20/6>8U,.K,@7>Y,<L,:U,0],=;<e-8+4f/1j.>h,C44G@N-,D27:V,4C0H0W,8\\.<84O/+04?2P,.I2+<:4a/L,c,>L0830Y.,[.7c/HI:K-+f,8I0e0.c,8K:N,Q,2+T6jZA++U6];6Y3>MA@j,=i,-2-j;G2-K./f,5W,5f,7b0-`-AP5U,W-2[-/e1B]0+W-:_-3g,6[0+K/7E3T,1Y/5i/M,X.K,[,;N1CK,5K<?R-3.3`-;A7e.123?-.3b0?L-9,3d/1P.=@3W/Cj0/j,;85==+A9/c,4e,5e-,e,0G6[.,K/BO.AP,30//5Y-6S,/c,:I-87=1F3A129L-;b03a-=c0>f,?C9]--U-=Y-/i-:@9O/CM.1i,0G?a,5Q.4Y./]/2[09K6.a.1a-=S12Q,Q,S-6:<E0N,68>g/71-671/2971_-6+@T-D30O/-U04Y.9].-e-,W,<]/173d.?I9:7j,,HIT-;/3E-W.2_.3L.=h//HI;1[,,1024W3,_.<U-1K-0e-5g.4I/5=g,197A+Q,0B@50K--S,6i,7a,>]0@c,1530?//a,4<?75e,4[,Dg.-10B:/,].9]-.O-;U2=S.?a,[,T,O,8a,X,U,.C:9a--E;D=;11A;7B9II`,--EI73>E,+Q,Y,/190355G+03],-49a,9:;?;W,0.7Q,1-7;0S,5[,M,K2a,5cP6_X/87-1_-G+L,cL0iN,aa.U,,T.T,Z,,Y,2<.388D1>6:/6L,`,60P-+-0L,63>42^-+1AJM,A,477+-7H=L,],2-,;<5+96-0S,9/L,367.C,44.-::<@,<514j-^,V,2H+23404/13N-C-CI2=3<.85/9I;X-D/E95?.G5J/S,I9-,87;=1`,4j,X,/II-D149M,;L,.2E].3;8+5O,3:1134:V,184N-,>=A3F?11M-2W,1R.5/3O,9i,1N,.99Y-.3-41O,-`-+79S,5M,+M,:H?I7:571O,+-2M,5A8Y,/,5U,761=14/D45.2.b,<J9K-W,O-E@.99U,9A0E;J4<15=EAA/:3[-9d,0.959[,3>3G9_-/h,1M,=S,817F//5L,.-3?5K,,@1Y,7?@.35169a-3N-1e,=?=C/+555Q,487O-?,B?CA3->:<E7;+8519M,,=3M,449H5a-5U,D-=U,;C743K,7M-6J:<@-2i-_,9.46-:E1??9+<31/_,-;.,0H6C,0DU,S,e,8?-54[,6X,8h--_,618E,5574S-,G3+5K-:02^,-=4Q-,4<40M,;U/2c.JY,@S-<;++1O,>Q,25F9.4DP-Jf-:T1AV,9@.,1\\-7>71/L-/[.X,<0[,2O,<14BBED3:.652S,.Y,BO-6M,31509\\,1P,C.5;/17c0R,?9C+R,O,+;U.M,[,EK-2G422O,2+;EE.=T,?G[,+;b,GO08],J+2T-0R,@U,8?<S,0U-59S,i,109E,a0U,E6?3B3i-EW,+V,05.8876V,4S.0/7I7S,1Q-0O-?c,3?::2,6S,093,;Q,+G=\\,Q,[,;]1>Y,<Q/BY,B],4S,Q,P,-D=29B3N,142073;?1033M,P,/5;8-=7c-ES-]-Y/.W-8:V,V,L,Y,>36,J863J,^,M-JH<.DH6Z,P,H,5<^,4@/?5V.-76],6Q/4;119c-G=EY,C,=@A7AM,3a-1],J.V,Q,8U--`-5.;37A/@U,T.AV-4L-139>E[,],\\,S,H9O,Ea-?/E<;Q,,965>H>,4;488G4c.2Y,8W,+1/P,-<;\\.=DAa,3W,6S,/47R,+O-?i,,_-<e,Bg-+3.:8T,6.:1668/6CIE-->@BE2,7G/;7P,O,EG,5@7L,/N,?\\-;4979D=5A_7?3.Z-B-2c,8\\,=U.Gj,GN,/E3_,.f-=E5W,0Q,=L,//1U,,M0Ii2C^-+E3a/-I,D6g,100U/AS-8@81+?3,7j,A]0,1/Z,/5567Y.Q,c-9O/@b.<[14L-F_--I9g0,i,:40W,+7:4.S,7=@=+<@P-=K,<[,2\\,FP1V,,4R.Hd,.P,<J,L-L,O,/[,=]-/S1M,X-1Q,9_-+@.74[,0S,-51037.C::6A2,<@876A,F7?;-5?3B5O,1]-1Q10K,2H+,8_-<]009-83S,.I9>;17S-3O->U,3-4=.I9Y,0a-@J8G,94`,6c,03228N.?W-T,?5;4R,0=.S,H],89/=8M,5IA7EG=M-JK-.e-;a.J01I1D/?9O,-G6[,/<7-7B/a,;j,,,7G5K.1F;5/g5H+0`-/Z,4?.c/1X,@2+97H10412V,+.67.c,3W-K,[/4M,:P-6Y.:N,:c,5S,0K,:@.[,2e1;]04Y-F16<F30O-63J?6JB;-IA,IS,;M-1S28M-9?45<K-6?>e,-I?DIF-A9+;]0<53i/,g0L,U-D+d2h-H\\,3b,CL,,W,.7240j,7j-<K.9=662Y-7/@;2A075IL,-6:07+14-336G4/24.?8FH`.=/7>+.270T0Z,b,0J><//4J4+0^.R,:HB1@CD5j.6f,N,439M,Z-D2:F9D4+1B-B:0HR-b,6BG@;9O,4HL,/FG21H<68-85E?B,40-4F4BP,CZ,H8`,+X,@8D7T,F3`,@<3340JDN,`-`,8E4S-:CN,_/5c,;S,c,Q,372?Q,-99S,,g,M,S,Q,e.M-??U.G43G?63E_,C7S,073j,9N-4>T,9842:5F.R.d,P,27EP,.M,g,Z,6B9P/:D8.6d,P,Z,>V,L,2>_,07.+6V,-H4R,5N,<J1j,469S-3d,Ab,.7/j,9P,452D-.49+:2H5Z,2h,7H>J;V.+\\-4^.f,@J\\.`,h,`,f/V-+8Q,2i,-0^,G+1905K,1>6K,4P,DW,/Q,C-4><7+99-O,S,2I/e,T,W,>-086@1E:2DC:2<F<D^,1X,460f,:L,Z,N,\\,^,:L,T,X,^.f-DL,h-d,`,:`,7+GB8/78,R,R,F-3228H2JH,b,X-X,f,@4N,g,L,O-R.+j,5++2@Z,X,0.8D5>.+:>1/6442//9@>4/86<C=+/36+2AAE21;98=,M,@1A9C6138;2Q,:1:2@;F<@995L,-CGK,3D3;I,;P,942<C:4F-^,<b,L,<.,2J4.7Q,7.375L,++5;1+9=1GO,DI22L,/X,V,N-HFN,T,2<5:08F1:A:g,45@4@A8I-K,M,K,5c,BG/Q,28@1260D3b,@:+166,0<8.052,0.72`,V,<HS-N,Q,Z-,BK,8/8GD-06+T-CJ4W,-/4c,J9DH2P,FB-:2?/36S,7G@E0P,BC312.B63<2;44,30665B@.216<8,10:>+6>>6F8,.9022/=FD<@/96=/+P,F-18>+.<<0-8N,+:498FD4+0:03626/FX,`,022>1@66308<++:B311BC+;0,669>+BD4.52>B287.8B1@<N,.H<43:D90.6724:D+-5>I=O,D9+4F0+5>-6=2+-<6/.2F.D8.862H//:8HN,@@h,;HS,N,,80-i-f-7-],h,K,L.,N,5V,0520-V,:R,Z.f,:;.:832.5,+4<-?66:HAGN,60L,G?D+6T,>BH@,35.a,/971.5B1DCB3<0.1796=6:6+,O,L,Y,.0^,Q,^,,/],B3N,8,V-`,`.1N-Q,-5V,=>;N-<O,06=DQ,>I+W.R.=P,,X.M,V,?\\,008;-4L,227N/a--CP,Y,//4A<Q.8IFG0I:-R,c,21640-.O,Ge-240U,EM-:-.e-B_,.:8g,3+870M-253M,@,6O,@?/B4>>8:=3@N,<BF,C4<:+,C:</Q,<D8.CM.@W-65,C0BFI?277BA13H52829/?86/549,<DK,:E6U-DM,:8<.<G.O,,6</?64L,7BDL,4-5=:2.11A6J:60K,-B46:5,9243<81040M,.H4,43,22+/K,:;9:8>`,>8:1N,8BB>2/,4T,8.7:2.4;-T,JV,`,X.V-2L,J8H+>P,>5B68T,;N.4902=82V,BV,4V,52+b,L,.BV,18C4F1N,6862L,L,<H9JQ,:M,.K,9D2ER,g-\\,W-N,g.FO,0Q,4/@[,HW/3C,326,3+97,812I;a,0G6;312+K,=P,.5=4+-7;/R,/16:<9<:Bh,DL,1L.g-1594e,=?M,`,@`,?DK,C=L,:0;,0:5>,:?4O,H3+A:A>.A.V.222P,9J..2`,-Z-4Z,74502f,5F.85L-1F3>M->?P,-h-T,D7L,-L-Q,8?b,;>;Dg,61,;JK,0=J4N,A918-4HB0J/7F6/:8A.[,R.G85>[,L,4-9B.82-/4Y,V-.S,;O,;7=:,B1H4D4.3.06=+;@=,M,7U-0A1;3AM,W-i,9G;30V,/R,=N,O,L,O.DU,b,C4+6F^,HBFX,:-.5<@4N,1T,j,<FZ,d,4D^,j,,h-L,@>,Jd,Fh.P,V,N,T,+P,DR,6R-2R,L,P-6F/<Q,/E6?4g,<=51,S-JK-R,O,d,[.L-S,FQ,<e,/Y,P,S-N,IB1@M,152?h.[0N,-AK.8<@Z-6<h,_,V,e-0,0>9>/Be,L-+>=D3L,Y-V/Q,L,:,,27`,W-d,/F?J02-`,=^-Q-Z,AR,Q,d.=D1AAHi,BIT,Q,B5B3+;@?.;F+@^,L,S,/S-P-U,,c,E[,0a,GU.1O-;U,GI24J/V,285376F,2d,h,h-\\,\\.P-V.d.L/T-T,V-h,Z.^.P,d,B.6HL,84R,R,X-<6Dd-/<U,V,:J5H2FAZ,/^,U,@;>20106J7\\-4@3,-R-30.>5/-><V,P,Z,6./4Z,L,P.P,N,FL,\\,4/+4D2d,^,<312,T,;@?`,-Z,/.1A/6-T,6`,5+0@FJT.P,N,D6@;<370Z,JT.L-b,b-f.P/Z.Z-T,^,,:<N,/668,d,7R-+\\,BZ-0J>X,5-3:5:,0=:+,:251IP,e,=/7;0[,b,_-P,g-L-M-BQ,8c,472]-@a,,[.L-M.h,i.V,g,,U/=AM,O/EU,G;=E5O-`,K/AC-?N,e-L,a,],;R,267.K,D[,N/Q/A0F7>I5+61:K,=>7/8//7<+@Y,90AA/W,36?295H18=7130,K,8/G_,3U-:G112+077-.98+,2F50I:1-02,+9>7-BR,,23:08518804?1@:,,3,2>,-384N,O,2K,736.63=1@-:CF?j,1=5B6L/:B@V,.Z/j,Z-C9+4948\\,7H.O,,Z-+0.?,`,2R.T,X,;b,IT-K-J;f,],\\,=-CB/2A>=7+77<.,=5-834E:3+E2.8=D14M,006=24.A42+36/,=C1@-05E7`,6-5D3/76,@;A54160-_,A4i,7j,2@O,534,BU,B1C7Q,_,1a,Cg,+K-2I<C732,9[,8G6,:I8:5O-Q,W,O,W-62/7K-c,3W,?[,e,Q,S,U-c-Ec-O-M,Y,+A8=/Y,IU,1I[,W,Q.Y,O,_,EK-U,3-<S,DY-+G73<g,,K-O,I9C,C?g,Ca-/C7_,3i,+M,:Y-GG6?/,39,I8e,5c,A5,+6-3?,1F3.M,A76R,R,1BE:3BFN,R,H;JE,+6;39BQ-DK-/e.JM,h,S/JQ-T,U,3EE5C8S,7EK,CK-AO,,e,<+<72Q.:AFW,1c,4]/R,U-E79M,1B4G/13G2A/;68326?657A8_-3O,EW-U0??.a,459G4?CA+521T,@V,;L-R,d,4D5@A\\,=P,/8P,Z,2H5:ET,1640,/3N,../M,1;7j,./59-HK,5/+;f,?5C;>I1:-4;;561-5459=\\,0/M,O,EM,/G23-215-3+,2M-+85O-9X,7-=Q/2O-S,O-?c-.;15,,276[,,ADC1=6_-:O-5_,2U-I==/;@],L.Y,T-_,L,3@=@+<=P,7?3815/A4G1,7?G5.15?+P,?29Y,-.5a,90;T.8Z,@h,0^,L,=7.5B:7JGBW,3E,4@f,-B<R,0N,@H77A.7N-?U-M,.5R-+R,755F3_,075L,-<O,5<,<@+-344R,.N,V,P,41B4JJ0-94+.D8<0\\,02@-68.FB<ID9Jc,@08\\,1V,2:<N-R,/;M,?V,+:9Z,5>4>1B8@-3@A034R,7;8,4J=7>X,I-7>0,HY,`,40+5:/,472J4W,8],L,+FL,AH4IF@0F7GP-FA<>@O,6<>A1=N,M,==;+55Q-B+1;3Z,;f,22744DM,A-+3@,H?HY,F;.C9S-B5L,K,R.O,W,4^,O,d,3^,U,./A-J?2K,<9:-FJ@S,;545D+f,@.6?<<:5JU-T,Gb,M,FS,>K-,:DO/`,K,F2D<36AH/85:,DX,Q,B/BN,60DHHD19Q,?3-7L,O-Z,;+947F.33F1>GR,+h-M-H1+5T,G>i,d-K,\\,N,Z,6V,JF2X,5@9@.T,9^,D8@=N,4218T-T,N-8>:70>0d,P-1HE>X,F<L,14P,.@6HP,Z/.>8H.8>:0D5@G5=6.HGh,<Z,3D07E.K-9+41D0,991;A@@@/1M,M,],5S,.g,2/1705772++A8,19>5/9a,917O,5S,6Y-1_-:g,3O,451c,2K,9;K-736,5c,M,L,8ID;5-2O,R,7>C/527E+Z,1/5@-+3L.7B9A383?-H/+5K.?M,>;3G.11M,,65,C:K,Q,+3>i,0O,5<//7Y-E75+K,77U.I],,\\,5a,.<37-:713GC?S,=-I?]-5C4215=E-C+7:55563IQ,,O,<^,C.?:-?;<;.S,J7-K-K,09;?./?2-@>J-AC_,/M,EU,5661>::+BU,666F,2@<,30F:/86:9,/6=248a,4=//08<O,.U-M,I.E:=+9@U,6,7R,/2;O,6_.AC=W,5a,3U,4>/EBO,+G;3=Y,7GM,0<FBQ,,/M,6A,_,W,g,a,5Y,R,C2Y,=.M,9O,D.@1<=73:3/=c,=O-//1e/855+9=075E+95i,2/1H9T,+D7453,-34/h.<-966D-/2<.\\/<F659<7F63AT-9.C3Q,1-@E1=:ACE7+27],1.3=9O-Ci,],Y,/./5/251?T,7.7L.0V,34<V,6-46/56F>E@J<<>T/V,<67+,0>2<1-83.T,2;::@16<-.43b,E4?/Q,@,0;.9<U0WP.gh-^,@L,.0:N,6-68-b,@41/46>:D0/:8,8Q,@5L,7?6`,;@Q-N-U,^,Y,>78^,0:P,/:8>6/0V,9Z,M-:_,P,_,6M/?3+80=,4S-/K-4=B3601AA,21-;J1-88=0A9S,98I+;4K,-.5C--7R,I@Q,\\,44:-L,BW,3c,V,3<=@--=HY,P,959S-0L,CEG].+D9AS,.=17:?F-@4f,=";function Lr(){let e=new Uint8ClampedArray(2097152),o=41077,c=()=>(o=Math.imul(o,1664525)+1013904223>>>0)/4294967296;function s(f,h,w,_=new Float32Array(524288)){let L=Float32Array.from({length:f*(h+1)},c),M=v=>v*v*v*(v*(v*6-15)+10),g=new Int32Array(1024),y=new Int32Array(1024),S=new Float32Array(1024);for(let v=0;v<1024;v++){let F=v*f/1024,T=Math.floor(F);g[v]=T,y[v]=(T+1)%f,S[v]=M(F-T)}for(let v=0,F=0;v<512;v++){let T=v*h/512,R=Math.floor(T),P=M(T-R),E=R*f,B=Math.min(h,R+1)*f;for(let O=0;O<1024;O++,F++){let j=g[O],Y=y[O],ce=S[O];_[F]+=w*((L[E+j]*(1-ce)+L[E+Y]*ce)*(1-P)+(L[B+j]*(1-ce)+L[B+Y]*ce)*P-.5)}}return _}let r=s(3,2,.42);s(6,4,.3,r),s(13,8,.105,r),s(31,17,.03,r);for(let f=0,h=0;f<512;f++)for(let w=0;w<1024;w++,h++)r[h]+=f/512-.5;let n=s(9,3,1),d=s(26,5,1),p=s(420,6,.65,s(170,5,.6)),x=s(7,3,1,s(17,4,.5)),b=4.5,l=2.15;for(let f=0,h=0;f<512;f++)for(let w=0;w<1024;w++,h++){let _=f*1024,L=(r[_+(w+1)%1024]-r[_+(w+1024-1)%1024])/(2*b),M=(r[Math.min(511,f+1)*1024+w]-r[Math.max(0,f-1)*1024+w])/(2*l),g=Math.sqrt(L*L+M*M)+22e-5,y=r[h]/g,S=0;if(y>-60&&y<90)for(let T=0;T<5;T++){let R=(T-1.6)*13+16*n[h]*Math.sin(T*2.1+1)+9*d[h]*Math.cos(T*3.7),P=T===1?5.2:3.6+T*.5,E=(y-R)/P;if(E>3||E<-3)continue;let B=(T===1?1:.62)*Math.max(0,Math.min(1,.55+1.5*(T===1?x[h]*.4+.3:d[h]*Math.cos(T*5.1)+n[h]*Math.sin(T*2.9))));S=Math.max(S,B*Math.exp(-E*E))}let v=(y+150+40*n[h])/9;v>-3&&v<3&&(S=Math.max(S,.34*Math.exp(-v*v)*Math.max(0,.6+x[h]))),e[h*4]=255*S,e[h*4+1]=255*Math.max(0,Math.min(1,.5+1.35*p[h]));let F=Math.exp(-Math.abs(y)/110);e[h*4+2]=255*(.8*F*F*F+.2*F),e[h*4+3]=255*Math.max(0,Math.min(1,.55+1.1*x[h]))}let m=new Be(new Uint8Array(e.buffer),1024,512);return m.wrapS=Ie,m.minFilter=_e,m.magFilter=J,m.anisotropy=16,m.generateMipmaps=!0,m.needsUpdate=!0,m}var Sr=`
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
`;var Fr=`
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
`;function zr(){let a=new Uint8Array(4194304),e=70921,o=()=>(e=Math.imul(e,1664525)+1013904223>>>0)/4294967296;function c(d,p,x,b,l){let m=Math.ceil(d-x-.5),f=Math.floor(d+x+.5),h=Math.floor(p+x+.5);for(let w=Math.ceil(p-x-.5);w<=h;w++)for(let _=m;_<=f;_++){let L=x+.5-Math.sqrt((_-d)*(_-d)+(w-p)*(w-p));if(L<=0)continue;let M=b*(L<1?L:1),g=((w&1023)*1024+(_&1023))*4+l;M>a[g]&&(a[g]=M)}}function s(d,p,x,b,l,m,f,h){let w=1024/d,_=new Float32Array(d*d),L=new Float32Array(d*d);for(let M=0;M<d*d;M++)_[M]=(M%d+.5+p*(o()-.5))*w,L[M]=(Math.floor(M/d)+.5+p*(o()-.5))*w;for(let M=0;M<d;M++)for(let g=0;g<d;g++)for(let y=0;y<3;y++){let S=y===1?0:1,v=y===0?0:1;if(o()>(y===2?x*.16:x))continue;let F=M*d+g,T=(M+v)%d*d+(g+S)%d,R=_[F],P=L[F],E=_[T]+(g+S>=d?1024:0),B=L[T]+(M+v>=d?1024:0),O=f*w*(o()-.5),j=f*w*(o()-.5),Y=255*(l+(m-l)*o()),ce=Math.ceil(Math.hypot(E-R,B-P)*1.15);for(let ze=0;ze<=ce;ze++){let Ae=ze/ce,C=4*Ae*(1-Ae);c(R+(E-R)*Ae+O*C,P+(B-P)*Ae+j*C,b*.5,Y,h)}}}function r(d,p,x,b,l,m,f){for(let h=0;h<d;h++){let w=o()**m;c(o()*1024,o()*1024,p+(x-p)*w**3,255*(b+(l-b)*w),f)}}s(128,.62,.66,.62,.1,.34,.12,0),s(58,.72,.82,.95,.3,.7,.2,0),r(6e4,.42,1.45,.12,1,1.8,0),s(44,.95,.62,.58,.2,.74,.42,1),s(19,.95,.8,.75,.5,.92,.46,1),r(5200,.5,1.35,.25,1,1.2,1),r(9e3,4,11,0,1,1,2);for(let d=0;d<128;d++){let p=d*8,x=d%4===0,b=255*(x?.8:.22+.34*o()),l=x?.62:.35;for(let m=0;m<1024;m++)!x&&(m>>5)%3===(d*7+(m>>7))%5||(c(m,p,l,b,3),c(p,m,l,b,3))}r(26e3,.45,1.5,.12,1,1.7,3);let n=new Be(a,1024,1024);return n.wrapS=n.wrapT=Ie,n.minFilter=_e,n.magFilter=J,n.anisotropy=8,n.generateMipmaps=!0,n.needsUpdate=!0,n}var Pr={med:[.44,0,0],alps:[.52,0,0],cuba:[.4,0,1],japan:[.56,.8,.25],red:[.26,.05,.35],india:[.42,.1,0],africa:[.3,0,.4],australia:[.42,0,.9],north:[.6,0,0]},Cr=`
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
`;var Rr=`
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
`;var Br=`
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
`;var Er=64,po=40,qr=4,Vt=240;function Vi(){let i=new Float32Array(Vt*16*2*4),t=new Float32Array(16),a=new Float32Array(16),e=30211,o=()=>(e=Math.imul(e,1664525)+1013904223>>>0)/4294967296,c=r=>(o()*2-1)*r;for(let r=0;r<16;r++){let n=0,d=(l,m,f,h,w,_)=>{if(n>=Vt)return;let L=(r*2*Vt+n)*4,M=L+Vt*4;i.set([l,m,f,0],L),i.set([h,w,_,0],M),n++},p=(l,m,f,h,w)=>{d(l,m,f,h,h*(.9+o()*.35),h);for(let _=0;_<w;_++){let L=o()*6.283,M=-.25+o()*1.2,g=Math.sqrt(Math.max(0,1-Math.min(1,M)**2)),y=h*(.26+.36*o()),S=h*(.74+.24*o());d(l+Math.cos(L)*g*S,m+Math.min(1,M)*S*1.08,f+Math.sin(L)*g*S,y,y*(.85+.3*o()),y)}};if(r>=14){let l=r===14?3:4,m=.05+c(.06);for(let f=0;f<l;f++){let h=f/(l-1),w=.84-.3*h+c(.07);d(m*f+c(.04),.22+.17*f,c(.04),w,.115-.014*f,w*(.34+.06*f))}}else{let l=r>=12,m=l?.35:r/11,f=.56+o()*.24,h=f*(.5+o()*.38),w=c(.5),_=5+Math.floor(o()*5);for(let S=0;S<_;S++){let v=o()*6.283,F=Math.sqrt(o())*.8;d(Math.cos(v)*F*f+w*Math.sin(v)*F*h,.06+o()*.05,Math.sin(v)*F*h,.17+o()*.2,.075+o()*.06,.14+o()*.15)}let L=l?7:5+Math.floor(o()*3+m*5),M=l?.13:.09+.33*m+c(.04),g=c(.4)*f,y=c(.4)*h;for(let S=0;S<L;S++){let v=o()*6.283,F=S?.25+.75*Math.sqrt(o()):0,T=S?g*(1-F)+Math.cos(v)*F*f*.86:g,R=S?y*(1-F)+Math.sin(v)*F*h*.86:y,P=S?(1-.72*F)*(.55+.55*o()):1,E=(.165+.08*P+.11*m*P)*(l?.62:.88+.3*o()),B=M*P,O=1+Math.floor(B/(E*1.05));for(let j=0;j<=O;j++){let Y=j/O;p(T+.12*B*Y+c(.05),.07+B*Y,R+c(.05),E*(1.3-.42*Y+c(.1)),j===O?10:6)}}for(let S=0;S<(l?26:9);S++){let v=o()*6.283,F=.85+o()*.35,T=.028+o()*.055;d(Math.cos(v)*F*f,.05+o()*(l?.34:.13),Math.sin(v)*F*h,T*1.3,T*.8,T)}}let x=.01;for(let l=0;l<n;l++){let m=(r*2*Vt+l)*4,f=m+Vt*4;x=Math.max(x,Math.abs(i[m])+i[f],Math.abs(i[m+2])+i[f+2],(i[m+1]+i[f+1])/.92)}let b=Math.min(r>=14?1:1.25,.86/x);for(let l=0;l<n*4;l++)i[r*2*Vt*4+l]*=b,i[(r*2*Vt+Vt)*4+l]*=b;t[r]=n;for(let l=0;l<n;l++){let m=(r*2*Vt+l)*4,f=m+Vt*4;a[r]=Math.max(a[r],i[m+1]+i[f+1])}a[r]=Math.min(1,a[r]+.07)}let s=new Be(i,Vt,32,yt,Ya);return s.needsUpdate=!0,{t:s,count:t,crown:a}}var Oi=`precision highp float;precision highp int;precision highp sampler3D;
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
}`,Vr=`
uniform highp sampler3D library;
float formAt(vec3 p,float form,float lod){
vec2 cell=vec2(mod(form,4.),floor(form*.25));
vec3 at=vec3((cell+clamp(p.xy*.5+.5,.03,.97))*.25,clamp(p.z*.8,.0125,.9875));
return textureLod(library,at,min(lod,2.5)).r*.5-.25;
}
`;function Or(i,t,a,e,o){let{t:c,count:s,crown:r}=Vi(),n=new lo(Er*qr,Er*qr,po,{format:Et,depthBuffer:!1});n.texture.minFilter=_e,n.texture.magFilter=J;let d=new it({glslVersion:ot,uniforms:{layer:{value:0},lumps:{value:c},count:{value:s},puff:{value:o}},depthTest:!1,depthWrite:!1,blending:at,vertexShader:"in vec3 position;in vec2 uv;out vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:Oi});a.material=d;for(let p=0;p<po;p++)d.uniforms.layer.value=(p+.5)/po,n.texture.generateMipmaps=p===po-1,i.setRenderTarget(n,p),i.render(t,e);return d.dispose(),c.dispose(),{library:n.texture,crown:r}}var Ko=class{on=!1;log=["script "+(performance.now()/1e3).toFixed(1)];note(t){this.log.push(t+" "+(performance.now()/1e3).toFixed(1))}free=[];open=[];sums={};ext=null;gl;start(t){this.gl=t,this.ext=t.getExtension("EXT_disjoint_timer_query_webgl2"),this.on=!!this.ext,this.sums={}}run(t,a){if(!this.on||!this.gl||!this.ext){a();return}let e=this.gl,o=this.free.pop()??e.createQuery();e.beginQuery(this.ext.TIME_ELAPSED_EXT,o),a(),e.endQuery(this.ext.TIME_ELAPSED_EXT),this.open.push({name:t,query:o})}read(t){let a=this.gl;if(a)for(;this.open.length&&a.getQueryParameter(this.open[0].query,a.QUERY_RESULT_AVAILABLE);){let{name:e,query:o}=this.open.shift(),c=this.sums[e]??=[0,0];c[0]+=a.getQueryParameter(o,a.QUERY_RESULT)/1e6,c[1]++,this.free.push(o)}return{left:this.open.length,ms:Object.fromEntries(Object.entries(this.sums).map(([e,o])=>[e,o[0]/t]))}}},ta=new Ko;var wo=`float turning(float r,float rm){
if(r<rm)return mix(.62,1.,r/rm);
float x=pow(rm/r,1.35);
return sqrt(x*exp(1.-x))*rm/r;
}
`,Ur=`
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
`,Gr=Vr+Ur+`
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
${wo}// The finest lumps on a hurricane, carried round by the same wind as the map.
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
`,Nr=Ur+`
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
`,Gi=`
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
}`,Kr=`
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
`,Di=Kr+`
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
}`,Ja=1536,Dr=12,Ui=`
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
}`,Ni=`
uniform sampler2D cap;
void main(){
vec2 v=vec2(-1.,40.);ivec2 from=ivec2(gl_FragCoord.xy)*12;
for(int j=0;j<12;j++)for(int i=0;i<12;i++){vec2 c=texelFetch(cap,from+ivec2(i,j),0).rg;v=vec2(max(v.x,c.x),min(v.y,c.y));}
gl_FragColor=vec4(v,0.,1.);
}`,Ki=Kr+`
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
}`,Wi=`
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
}`,Ii=`precision highp float;precision highp int;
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
}`,Wr={mixed:[.6,1,.3,.5],real:[.3,0,.22,.09],towers:[.3,1,.25,.09],flowing:[1,0,1,1]},Ir={mixed:[1,3.6,1],real:[0,1,0],towers:[0,1,0],flowing:[0,1,0]},ji={cumulus:[1,.5,0,.12,0,0],layers:[.45,1,0,.25,0,0],storm:[.62,.1,.66,.3,0,0],high:[.35,.2,0,1,0,0],fog:[0,0,0,.45,1,0],front:[.95,.55,0,.35,0,1],sea:[.95,.35,0,.1,0,0],world:[.9,.45,.34,.42,0,0]};function jr(i,t,a){if(i!=="natural")return ji[i];let e=t/60,o=(s,r)=>Math.exp(-((((e-s+36)%24-12)/r)**2)),c=a==="june"?1:a==="september"?.6:a==="march"?.45:.15;return[.62+.3*c*o(15,5)+.08*c,.55*(1-.55*c)+.25*o(5,4),.6*Math.max(0,c-.5)*2*o(17.5,2.6),.55,a==="june"?0:.95*o(7,3.2),0]}var vo=[12,4,16,12,14,5,1],Qi=vo.reduce((i,t)=>i+t),Wo=["map","alps","sea","lap"],xo=(i,t)=>i.replace("uniform float close,rise3d,ocean;",`uniform float rise3d;${t==="lap"?`
#define LAP`:""}
#define close ${t==="map"?"0.":"1."}
#define ocean ${t==="sea"?"1.":"0."}`),go=class{uniforms;maps=[0,1].map(()=>({weather:new Le(1536,1536,{depthBuffer:!1,generateMipmaps:!0,minFilter:_e,magFilter:J}),far:new Le(1024,1024,{depthBuffer:!1,generateMipmaps:!0,minFilter:_e,magFilter:J}),shades:new Le(4608,1536,{depthBuffer:!1,minFilter:J,magFilter:J}),cap:new Le(Ja,Ja,{type:je,format:io,depthBuffer:!1,minFilter:De,magFilter:De}),capFar:new Le(Ja/Dr,Ja/Dr,{type:je,format:io,depthBuffer:!1,minFilter:De,magFilter:De})}));job;sheets=[0,1].map(()=>new Le(4,4,{type:je,depthBuffer:!1,minFilter:J,magFilter:J}));quarters=new Le(4,4,{type:je,minFilter:De,magFilter:De});last=[];past=new me;get place(){return this.past}seenFrom=0;time=0;count=0;outline;flat=new Me;view=new Me;page;passes;camera=new gt;ready=!1;box;drawn="";share=1;most=525e3;seen="";constructor(t,a,e,o){this.uniforms=Object.assign(t,{weather:{value:this.maps[0].weather.texture},weatherFar:{value:this.maps[0].far.texture},farBox:{value:new he(0,0,1,1)},shadeFar:{value:new he(0,0,1,1)},shadeMid:{value:new he(0,0,1,1)},sunShip:{value:new de},shadeShip:{value:new de},shades:{value:this.maps[0].shades.texture},sheet:{value:this.sheets[0].texture},history:{value:this.sheets[1].texture},jitter:{value:new de},beat:{value:0},skyBox:{value:new he(0,0,1,1)},shadeBox:{value:new he(0,0,1,1)},skyMix:{value:new he},mist:{value:0},frontal:{value:0},pulse:{value:0},mapPulse:{value:0},rays:{value:1},quarters:{value:this.quarters.texture},past:{value:new me},shift:{value:new me},phases:{value:new he},eyeAt:{value:new U},flat_:{value:new he},look:{value:new he(.65,.9,.55,.5)},build:{value:new U(1,2.6,1)},roof:{value:12.5},veils:{value:.55},veilmap:{value:null},tempests:{value:null},eyes:{value:[new he(0,0,45,2.2),new he(0,0,24,2.2)]},breeze:{value:new de},sunPatch:{value:new he(0,0,1,0)},shadeSun:{value:new he(0,0,1,0)},puff:{value:null},library:{value:null},crown:{value:new Float32Array(16)},cap:{value:null},capFar:{value:null},capBox:{value:new he(0,0,1,1)}});let c=Object.assign({},this.uniforms,o),s=d=>d==="lap"?c:this.uniforms,r=(d,p)=>new rt({uniforms:s(p),depthTest:!1,depthWrite:!1,blending:at,vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:xo(a+Gr+d,p)}),n=d=>({weather:r(Gi,d),cap:r(Ui,d),capFar:r(Ni,d),shade:r(Di,d),join:r(Wi,d),cloud:new rt({uniforms:s(d),side:ao,depthWrite:!1,blending:at,vertexShader:e,fragmentShader:xo(a+Gr+Ki,d)})});this.passes={alps:n("alps"),sea:n("sea"),lap:n("lap")},this.page=new ue(new kt(2,2),this.passes.alps.weather),this.page.frustumCulled=!1,this.flat.add(this.page),this.box=new ue(new Ea(2,2,2),this.passes.alps.cloud),this.box.frustumCulled=!1,this.view.add(this.box)}noise(t){let e=new lo(96,96,96,{format:io,depthBuffer:!1}),o=e.texture;o.wrapS=o.wrapT=o.wrapR=Ie,o.minFilter=_e,o.magFilter=J;let c=new it({glslVersion:ot,uniforms:{layer:{value:0}},depthTest:!1,depthWrite:!1,blending:at,vertexShader:"in vec3 position;in vec2 uv;out vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:Ii});this.page.material=c;for(let n=0;n<96;n++)c.uniforms.layer.value=(n+.5)/96,o.generateMipmaps=n===95,t.setRenderTarget(e,n),t.render(this.flat,this.camera);c.dispose(),this.uniforms.puff.value=o;let{library:s,crown:r}=Or(t,this.flat,this.page,this.camera,o);this.uniforms.library.value=s,this.uniforms.crown.value=r}draw(t,a,e,o,c,s,r=!1){let n=this.uniforms,d=t.getRenderTarget(),p=t.autoClear;this.ready||(this.noise(t),this.ready=!0);let x=n.region.value.x-n.patchAt.value.x,b=n.region.value.y,l=n.patchAt.value.y,m=Math.cos(b),f=Math.sin(l)*Math.sin(b)+Math.cos(l)*m*Math.cos(x),h=n.lap.value?"lap":n.ocean.value?"sea":"alps",w=h==="lap",_=w?n.lane.value:6371*m*Math.sin(x)/f,L=w?0:6371*(Math.cos(l)*Math.sin(b)-Math.sin(l)*m*Math.cos(x))/f,M=(n.R.value-1)*6371,g=(pe,Pe,k,ge,se)=>{let $e=32*k/se,ft=32*ge/se;pe.set(Math.round(_/$e)*$e,Math.round((L+Pe)/ft)*ft,k,ge)},y=Math.pow(2,Math.ceil(Math.max(0,Math.log2(M/100)*.55-.02)*2)/2),S=n.sun.value,v=Math.acos(1/n.R.value)+.355,F=S.y*Math.cos(v)+S.z*Math.sin(v),T=S.y*Math.sin(v)-S.z*Math.cos(v);n.sunPatch.value.set(S.x,T,F,0),n.sunShip.value.set(_,L);let R=n.opacity.value>0,P=n.skyMix.value,E=n.breeze.value,B=F<.3?600:260,O=[_%40030/3,L/3,Math.log(M)*60,S.x*900,T*900,F*900,E.x*6,E.y*6,P.x*90,P.y*90,P.z*90,n.frontal.value*90,n.mist.value*90,n.opacity.value*200,n.ocean.value,n.pulse.value*n.ocean.value*8,n.look.value.x*99,n.look.value.y*99,n.look.value.w*99,n.veils.value*120,n.build.value.x*99,n.build.value.y*9],j=[3/14,3/14,1,B/900,B/900,B/900],Y=O.map((pe,Pe)=>Math.round(pe*(j[Pe]??1))).join(),ce=!s;if(R){let pe=n.ocean.value,Pe=pe?2048:1536,k=new he,ge=new he,se=new he,$e=new he,ft=new he,ee=new he,Ce=Math.acos(1/n.R.value),He=w?2500:Math.min(7e3,Math.max(2600,6371*Math.tan(Ce)*1.35+500));g(se,0,He,He,1024),g($e,0,Math.min(He,6371*Ce*1.15+260),Math.min(He,6371*Ce*1.15+260),1536),g(k,430,Math.min(pe?1700:1100,640*y),Math.min(pe?1600:1e3,640*y),Pe),g(ee,300,Math.min(780,430*y),Math.min(780,430*y),Ja),g(ge,(pe?290:190)*y,Math.min(pe?1e3:620,(pe?420:250)*y),Math.min(pe?900:560,(pe?370:225)*y),1536),g(ft,(pe?420:380)*y,ge.z*2.7,ge.w*2.7,1536);let Ze=n.skyBox.value,Ee=h!==this.drawn||Math.hypot(Ze.x-k.x,Ze.y-k.y)>.12*k.z||Math.abs(Math.log(Ze.z/k.z))>.12;ce||=Ee,Y!==this.seen&&(ce||!this.job)&&(this.seen=Y,this.job={step:0,kind:h,held:{capBox:ee,skyBox:k,farBox:se,shadeBox:ge,shadeMid:ft,shadeFar:$e,sunPatch:n.sunPatch.value.clone(),sunShip:n.sunShip.value.clone(),breeze:E.clone(),pulse:n.pulse.value}},this.maps[1].weather.width!==Pe&&this.maps[1].weather.setSize(Pe,Pe)),this.job&&ta.run("weather maps",()=>{do this.strip(t);while(ce&&this.job)})}t.autoClear=!1;let ze=t.getDrawingBufferSize(new de),Ae=ze.x,C=ze.y,Se=Math.max(1,Math.sqrt(Ae*C/(this.most*(r?2:this.share)))),le=Math.max(2,Math.ceil(Ae/Se)),Qe=Math.max(2,Math.ceil(C/Se));if(this.sheets[0].width!==Ae||this.sheets[0].height!==C){for(let pe of this.sheets)pe.setSize(Ae,C);ce=!0}if((this.quarters.width!==le||this.quarters.height!==Qe)&&this.quarters.setSize(le,Qe),(this.last.length!==O.length||O.some((pe,Pe)=>Math.abs(pe-this.last[Pe])>12))&&(ce=!0),this.last=O,R){let pe=Math.cos(v),Pe=Math.sin(v),k=Math.sin(-x),ge=Math.cos(-x),se=Math.sin(l),$e=Math.cos(l),ft=Math.sin(b),ee=Math.cos(b),Ce=(Je,ht,pt)=>new U(Je,ht*Pe+pt*pe,-ht*pe+pt*Pe),He=w?Ce(0,0,1):Ce($e*k,ee*se-ft*$e*ge,ft*se+ee*$e*ge),Ze=w?new U(1,0,0):Ce(ge,ft*k,-ee*k),Ee=new U().crossVectors(He,Ze),Kt=Ce(0,0,n.R.value);o.updateMatrixWorld(),e.updateMatrixWorld();let wt=new me().extractRotation(e.matrixWorldInverse).multiply(new me().extractRotation(o.matrixWorld)).clone().multiply(new me().makeBasis(Ze,Ee,He)),Ct=new U(Kt.dot(Ze),Kt.dot(Ee),Kt.dot(He)),Mt=e.projectionMatrix.clone();n.eyeAt.value.copy(Ct);let et=Mt.clone().multiply(wt);n.shift.value.copy(wt).transpose().multiply(e.projectionMatrixInverse),et.multiply(new me().makeTranslation(-Ct.x,-Ct.y,-Ct.z)),this.outline||(this.outline=new rt({vertexShader:"attribute vec3 offset;void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position+offset,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(0.,0.,0.,-1.);}",side:dt}),Object.assign(this.outline.defaultAttributeValues,{offset:[0,0,0]}));let bt=c.map(Je=>Je.visible),Ot=a.overrideMaterial;this.box.quaternion.copy(o.quaternion);let Lt=this.passes[h];this.box.material=Lt.cloud;let sa=this.quarters;ce&&(this.count=0);let na=this.count++,Fa=(.5+na*.7548776662466927)%1-.5,qe=(.5+na*.5698402909980532)%1-.5;n.jitter.value.set(Fa,qe),n.beat.value=this.count*.61803%1,n.rays.value=Se;let Gt=le*Se/Ae,la=Qe*Se/C,ut=e.projectionMatrix.elements;ut[0]/=Gt,ut[4]/=Gt,ut[8]=(ut[8]-1)/Gt+1,ut[1]/=la,ut[5]/=la,ut[9]=(ut[9]-1)/la+1,ut[8]+=Fa*2/le,ut[9]+=qe*2/Qe;for(let Je of c)Je.visible=!1;o.visible=!1,a.overrideMaterial=this.outline,t.setRenderTarget(sa),t.clear(),t.render(a,e),t.getContext().clearBufferfv(6144,0,[0,0,0,-1]),a.overrideMaterial=Ot,c.forEach((Je,ht)=>{Je.visible=bt[ht]}),o.visible=!0,ta.run("clouds",()=>t.render(this.view,e)),n.phases.value.set(Se,ce?1:0,n.pulse.value-this.time,na<Se*Se*1.4?.95:Math.min(.85,.16+.05*Se*Se)),e.projectionMatrix.copy(Mt);let Dt=w?_/6371-this.seenFrom:0,Ye=Math.cos(Dt),xa=Math.sin(Dt);n.past.value.copy(this.past).multiply(new me().set(Ye,0,xa,0,0,1,0,0,-xa,0,Ye,0,0,0,0,1)),this.past.copy(et),this.time=n.pulse.value,this.seenFrom=w?_/6371:0,n.flat_.value.set(Ae,C,n.ocean.value?14:3,0),this.page.material=Lt.join,this.sheets.reverse(),n.sheet.value=this.sheets[0].texture,n.history.value=this.sheets[1].texture,t.setRenderTarget(this.sheets[0]),ta.run("cloud picture",()=>t.render(this.flat,this.camera))}else t.setRenderTarget(this.sheets[0]),t.getContext().clearBufferfv(6144,0,[0,0,0,0]);t.autoClear=p,t.setRenderTarget(d)}strip(t){let a=this.job,e=this.uniforms,o=this.maps[1],c=0,s=a.step;for(;s>=vo[c];)s-=vo[c++];let r=c>1,n=c>4,d=vo[c],p=c===6?o.capFar:n?o.cap:r?o.shades:c?o.far:o.weather,x={...a.held};c===1&&(x.skyBox=x.farBox),c===3&&(x.shadeBox=x.shadeFar),c===4&&(x.shadeBox=x.shadeMid);let b=Object.entries(x).map(([g,y])=>{let S=e[g].value;return e[g].value=y,[g,S]}),l=[e.weather.value,e.weatherFar.value],m=t.autoClear,f=e.cap.value;r&&(e.weather.value=o.weather.texture,e.weatherFar.value=o.far.texture),c===6&&(e.cap.value=o.cap.texture);let h=Math.round(p.height*s/d),w=Math.round(p.height*(s+1)/d),_=r&&!n?p.width/3:p.width,L=c===3?_*2:c===4?_:0;p.viewport.set(L,0,_,p.height),p.scissorTest=!0,p.scissor.set(L,h,_,w-h),r||(p.texture.generateMipmaps=s===d-1),t.autoClear=!1;let M=this.passes[a.kind];this.page.material=c===6?M.capFar:n?M.cap:r?M.shade:M.weather,t.setRenderTarget(p),t.render(this.flat,this.camera),t.autoClear=m,[e.weather.value,e.weatherFar.value]=l,e.cap.value=f;for(let[g,y]of b)e[g].value=y;++a.step<Qi||(this.maps.reverse(),e.weather.value=o.weather.texture,e.weatherFar.value=o.far.texture,e.shades.value=o.shades.texture,e.cap.value=o.cap.texture,e.capFar.value=o.capFar.texture,e.capBox.value=a.held.capBox,e.skyBox.value=a.held.skyBox,e.farBox.value=a.held.farBox,e.shadeBox.value=a.held.shadeBox,e.shadeFar.value=a.held.shadeFar,e.shadeMid.value=a.held.shadeMid,e.shadeSun.value.copy(a.held.sunPatch),e.shadeShip.value.copy(a.held.sunShip),e.mapPulse.value=a.held.pulse,this.drawn=a.kind,this.job=void 0)}prepare(t,a){let e=t.getRenderTarget(),o=[],c=this.passes[a];for(let[s,r]of[["weather",this.maps[0].weather],["cap",this.maps[0].cap],["capFar",this.maps[0].capFar],["shade",this.maps[0].shades],["join",this.sheets[0]],["cloud",this.quarters]]){let n=new Me,d=new ue(s==="cloud"?this.box.geometry:this.page.geometry,c[s]);d.frustumCulled=!1,n.add(d),t.setRenderTarget(r),o.push(t.compileAsync(n,this.camera).then(()=>ta.note(s)))}return t.setRenderTarget(e),Promise.all(o)}warm(t){let a=t.getRenderTarget(),e=new Me;for(let o of Object.values(this.passes))for(let c of Object.values(o)){if(o.cloud===this.box.material)break;let s=new ue(this.page.geometry,c);s.frustumCulled=!1,e.add(s)}t.setRenderTarget(this.quarters),t.compileAsync(e,this.camera).catch(()=>{}),t.setRenderTarget(a)}read(t){let a=this.maps[0].weather,{width:e,height:o}=a,c=new Uint8Array(e*o*4);return t.readRenderTargetPixels(a,0,0,e,o,c),{width:e,height:o,data:c}}};var Hi=16,Yi=`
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
}`,bo=class{constructor(t,a){this.u=t;Object.assign(this.outline.defaultAttributeValues,{offset:[0,0,0]}),t.nudge={value:new de},t.sparse={value:new de(1,1)},this.mix=new rt({depthTest:!1,depthWrite:!1,blending:at,uniforms:{now:{value:this.now.texture},was:{value:null},aim:{value:new me},back:{value:new me},backSky:{value:new me},ground_:{value:new no},eyes:t.eyes,up:{value:new U},windStep:{value:new U},nudge:t.nudge,grid:{value:new de(1,1)},R:t.R,lift:{value:0},share:{value:.1},stormTime:{value:0},fresh:{value:1},steady:{value:0}},vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:Yi.replace("TURNING",a)});let e=new ue(new kt(2,2),this.mix);e.frustumCulled=!1,this.flat.add(e),this.box=new ue(new Ea(2,2,2)),this.box.frustumCulled=!1,this.view.add(this.box)}u;now=new Le(4,4,{type:je,minFilter:De,magFilter:De});kept=[0,1].map(()=>new Le(4,4,{type:je,depthBuffer:!1,minFilter:J,magFilter:J}));outline=new rt({vertexShader:"attribute vec3 offset;void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position+offset,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(0.,0.,0.,-1.);}",side:dt});mix;flat=new Me;camera=new gt;view=new Me;box;last;count=0;most=46e5;share=1;get picture(){return this.kept[0].texture}prepare(t,a,e){let o=t.getRenderTarget(),c=new Me,s=new ue(this.box.geometry,e);s.frustumCulled=!1,c.add(s),t.setRenderTarget(this.now);let r=[t.compileAsync(c,a).then(()=>ta.note("ground"))];return t.setRenderTarget(this.kept[0]),r.push(t.compileAsync(this.flat,this.camera)),t.setRenderTarget(o),Promise.all(r)}draw(t,a,e,o,c,s,r=!1,n=0){let d=this.u,p=this.mix.uniforms,x=t.getRenderTarget(),b=t.autoClear,l=t.getDrawingBufferSize(new de);if(this.now.width!==l.x||this.now.height!==l.y){for(let ee of[this.now,...this.kept])ee.setSize(l.x,l.y);r=!0}o.updateMatrixWorld(),e.updateMatrixWorld();let m=d.R.value,f=Math.acos(1/m)+.355,h=d.lap.value>0,w=h?d.lane.value/6371:d.region.value.x-d.patchAt.value.x,_=h?0:d.region.value.y,L=h?0:d.patchAt.value.y,M=(ee,Ce,He)=>new U(ee,Ce*Math.sin(f)+He*Math.cos(f),-Ce*Math.cos(f)+He*Math.sin(f)),g=Math.sin(-w),y=Math.cos(-w),S=Math.sin(L),v=Math.cos(L),F=Math.sin(_),T=Math.cos(_),R=h?M(g,0,y):M(v*g,T*S-F*v*y,F*S+T*v*y),P=h?M(y,0,-g):M(y,F*g,-T*g),E=new U().crossVectors(R,P),B=new me().makeBasis(P,E,R).transpose(),O=M(0,0,1),j=O.clone().multiplyScalar(m),Y=new me().extractRotation(e.matrixWorldInverse).multiply(new me().extractRotation(o.matrixWorld)),ce=e.projectionMatrix.clone(),ze=ce.clone().multiply(Y),Ae=[d.lap.value,d.ocean.value,d.close.value].join(),C=this.last;if(!C||C.kind!==Ae||Math.abs(m/C.R-1)>.02)r=!0;else{let ee=C.frame.clone().transpose().multiply(B),Ce=j.clone().applyMatrix4(ee).sub(C.eye);Ce.length()>.02&&(r=!0),p.back.value.copy(C.camera).multiply(ee.setPosition(Ce)),p.backSky.value.copy(C.camera)}p.aim.value.copy(Y).transpose().multiply(e.projectionMatrixInverse),p.up.value.copy(O),p.lift.value=m-1,p.ground_.value.setFromMatrix4(B),p.stormTime.value=d.ocean.value&&C?d.pulse.value-C.time:0,p.share.value=n||Math.min(.14,Math.max(.03,1-Math.exp(-s/.25))),p.fresh.value=r?1:0,p.steady.value=C&&C.turn.equals(e.matrixWorldInverse)&&Math.abs(w-C.lon)*6371<(m-1)*6371*.003?1:0;let Se=d.windTravel.value;p.windStep.value.set(0,0,0),!d.close.value&&C&&p.windStep.value.copy(M(Se.x-C.wind.x,Se.y-C.wind.y,0)).multiplyScalar(.0705),this.last={lon:w,wind:Se.clone(),turn:e.matrixWorldInverse.clone(),camera:ze,eye:j,frame:B,kind:Ae,R:m,time:d.pulse.value};let le=(ee,Ce)=>{let He=1,Ze=0;for(;ee;)He/=Ce,Ze+=He*(ee%Ce),ee=Math.floor(ee/Ce);return Ze};r&&(this.count=0);let Qe=this.count++%Hi,pe=Qe?le(Qe,2)-.5:0,Pe=Qe?le(Qe,3)-.5:0;d.nudge.value.set(pe,Pe);let k=r||n||!d.close.value?1:Math.min(1,Math.sqrt(Math.min(this.share,this.most/(l.x*l.y)))),ge=Math.round(l.x*k),se=Math.round(l.y*k);p.grid.value.set(ge,se),d.sparse.value.set(ge/l.x,se/l.y),this.now.viewport.set(0,0,ge,se),this.now.scissor.set(0,0,ge,se),this.now.scissorTest=!0,e.projectionMatrix.elements[8]+=pe*2/ge,e.projectionMatrix.elements[9]+=Pe*2/se;let $e=c.map(ee=>ee.visible),ft=a.overrideMaterial;for(let ee of c)ee.visible=!1;o.visible=!1,a.overrideMaterial=this.outline,t.autoClear=!1,t.setRenderTarget(this.now),t.clear(),t.render(a,e),t.getContext().clearBufferfv(6144,0,[0,0,0,-1]),a.overrideMaterial=ft,c.forEach((ee,Ce)=>{ee.visible=$e[Ce]}),o.visible=!0,this.box.quaternion.copy(o.quaternion),this.box.material=o.material,ta.run("ground and air",()=>t.render(this.view,e)),e.projectionMatrix.copy(ce),this.kept.reverse(),p.was.value=this.kept[1].texture,t.setRenderTarget(this.kept[0]),ta.run("steadying",()=>t.render(this.flat,this.camera)),t.autoClear=b,t.setRenderTarget(x)}};var yo=40030.17,Io=3127,To=.5;function Xi(i){let t=0,a=()=>{let s=0,r=0,n;do n=i.charCodeAt(t++)-43,s|=(n&31)<<r,r+=5;while(n>31);return s>>>1^-(s&1)},e=[],o=0,c=0;for(;t<i.length;){let s=a(),r=s>>4,n=s&15;for(let d=0;d<r;d++){let p=o,x=c;o+=a(),c+=a(),d&&e.push(p*To,x*To,o*To,c*To,n)}}return e}function Qr(i,t){let a=Math.min(16384,i.capabilities.maxTextureSize),e=1280,o=8,c=a/o,s=yo/a,r=Xi(t),n=r.length/5,d=Array.from({length:o},()=>[]);for(let T=0;T<n;T++){let R=T*5,P=Math.min(r[R],r[R+2])-3*s,E=Math.max(r[R],r[R+2])+3*s,B=yo/o;for(let O=Math.floor(P/B);O<=Math.floor(E/B);O++){let j=(O%o+o)%o,Y=(j-O)*B;d[j].push(r[R]+Y,r[R+1],r[R+2]+Y,r[R+3],r[R+4])}}let p=`uniform vec2 from;const float cell=${s.toFixed(8)};
float rowTall(float y){float k=1.+y*y/4e6;return ${(Io/e).toFixed(8)}*k*sqrt(k);}`,x=new jt;x.setAttribute("position",new ct(new Float32Array([0,0,0,1,0,0,0,1,0,1,1,0]),3)),x.setIndex([0,1,2,2,1,3]);let b=new it({glslVersion:ot,uniforms:{from:{value:new de}},side:dt,blending:at,vertexShader:`precision highp float;in vec3 position;in vec4 line;in float kind;flat out vec4 go;flat out float what;${p}
void main(){
vec2 lo=min(line.xy,line.zw),hi=max(line.xy,line.zw);
float far_=max(abs(lo.y),abs(hi.y)),wide=2.4*rowTall(far_);
vec2 p=mix(lo-vec2(2.4*cell,wide),hi+vec2(2.4*cell,wide),position.xy);
go=line;what=kind;
gl_Position=vec4((p.x-from.x)/from.y*2.-1.,p.y/(${Io.toFixed(1)}*sqrt(1.+p.y*p.y/4e6))*2.,0.,1.);
}`,fragmentShader:`precision highp float;flat in vec4 go;flat in float what;out vec4 color;${p}
void main(){
float f=(gl_FragCoord.y/${e}.-.5)*${Io.toFixed(1)};
vec2 p=vec2(from.x+gl_FragCoord.x*cell,f/sqrt(1.-f*f/4e6)),d=go.zw-go.xy;
vec2 off=go.xy+d*clamp(dot(p-go.xy,d)/max(1e-6,dot(d,d)),0.,1.)-p,range=2.25*vec2(cell,rowTall(p.y));
vec2 share=off/range;
if(max(abs(share.x),abs(share.y))>1.)discard;
color=vec4(share*.5+.5,mod(atan(d.y,d.x)/3.14159265+1.,1.),(what*15.+20.)/255.);
gl_FragDepth=clamp(length(share)*.69-what*.0004+.01,0.,1.);
}`}),l=new ue(x,b),m=new Me,f=new gt;l.frustumCulled=!1,m.add(l);let h=new Le(c,e,{minFilter:De,magFilter:De}),w=new Le(a,e,{depthBuffer:!1,minFilter:De,magFilter:De,wrapS:Ie}),_=new it({glslVersion:ot,uniforms:{s:{value:h.texture},x:{value:0}},depthTest:!1,depthWrite:!1,blending:at,vertexShader:"precision highp float;void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}",fragmentShader:"precision highp float;uniform sampler2D s;uniform float x;out vec4 color;void main(){color=texelFetch(s,ivec2(gl_FragCoord.xy)-ivec2(int(x),0),0);}"}),L=new ha;L.setAttribute("position",new ct(new Float32Array(9),3));let M=new Me,g=new ue(L,_);g.frustumCulled=!1,M.add(g);let y=i.getRenderTarget(),S=i.getClearColor(new Pt),v=i.getClearAlpha(),F=i.autoClear;return i.setClearColor(0,0),i.autoClear=!1,d.forEach((T,R)=>{let P=T.length/5,E=new Float32Array(P*4),B=new Float32Array(P);for(let O=0;O<P;O++)E.set(T.slice(O*5,O*5+4),O*4),B[O]=T[O*5+4];x.setAttribute("line",new qt(E,4)),x.setAttribute("kind",new qt(B,1)),x.instanceCount=P,b.uniforms.from.value.set(R*yo/o,yo/o),i.setRenderTarget(h),i.clear(),P&&i.render(m,f),_.uniforms.x.value=R*c,w.viewport.set(R*c,0,c,e),w.scissor.set(R*c,0,c,e),w.scissorTest=!0,i.setRenderTarget(w),i.render(M,f)}),i.setRenderTarget(y),i.setClearColor(S,v),i.autoClear=F,h.dispose(),x.dispose(),L.dispose(),b.dispose(),_.dispose(),w.texture}var Zi="alps-parent.png",Ji="alps-child.avif",$i="alps-day.avif",es="alps-cover.avif",ts="alps-water.avif",as="alps-ice.avif",os="tempests.avif",rs="lap-day.avif",is="lap-height.avif",ss="lap-cover.avif",ns="lap-night.avif",ls="lap-water.avif",cs="veils.avif",aa={lon:10.5,lat:46.5,halfX:480,halfY:300,width:4096,height:2560},Yr="out vec2 st;void main(){st=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(st*2.-1.,0.,1.);}",ko=()=>Xr(os,!1),_o=()=>Xr(cs,!0);async function Xr(i,t){let a=new ua(await Qt(i));return a.flipY=!1,a.minFilter=t?_e:J,a.magFilter=J,a.generateMipmaps=t,a.needsUpdate=!0,a}var $a=Math.PI/180,Zr=(i,t)=>new U(Math.cos(t*$a)*Math.cos(i*$a),Math.cos(t*$a)*Math.sin(i*$a),Math.sin(t*$a)),Mo=Zr(10,44.7),fs=Mo.clone().cross(Zr(85,26.5)).normalize(),Hr=fs.clone().cross(Mo);function Va(i){let t=Mo.clone().multiplyScalar(Math.cos(i)).addScaledVector(Hr,Math.sin(i)),a=Math.atan2(t.y,t.x),e=Math.asin(t.z),o=Hr.clone().multiplyScalar(Math.cos(i)).addScaledVector(Mo,-Math.sin(i));return{lon:a,lat:e,bearing:Math.atan2(o.z/Math.cos(e),-Math.sin(a)*o.x+Math.cos(a)*o.y)}}async function Jr(i){let t=i.capabilities.maxTextureSize,a=async h=>{let w=await Qt(h),_=w;w.width>t&&(_=document.createElement("canvas"),_.width=t,_.height=Math.round(w.height*t/w.width),_.getContext("2d").drawImage(w,0,0,_.width,_.height));let L=new ua(_);return L.flipY=!1,L.minFilter=L.magFilter=J,L.generateMipmaps=!1,L.wrapS=Ie,L.needsUpdate=!0,{t:L,w:_.width,h:_.height}},[e,o,c,s,r]=await Promise.all([rs,is,ss,ns,ls].map(a)),n=new gt,d=new Me,p=new ha;p.setAttribute("position",new ct(new Float32Array(9),3));let x=(h,w,_,L,M,g)=>{let y=new Le(h,w,{format:_,type:L,depthBuffer:!1,generateMipmaps:!0,minFilter:_e,magFilter:J,anisotropy:8,wrapS:Ie}),S=new it({glslVersion:ot,uniforms:M,vertexShader:Yr,fragmentShader:`precision highp float;precision highp int;
in vec2 st;out vec4 color;
`+g,depthTest:!1,depthWrite:!1,blending:at}),v=new ue(p,S);v.frustumCulled=!1,d.add(v);let F=i.getRenderTarget();return i.setRenderTarget(y),i.render(d,n),i.setRenderTarget(F),d.remove(v),S.dispose(),y.texture},b=x(o.w,o.h,yt,je,{p:{value:o.t}},`uniform sampler2D p;
float h(int x,int y){ivec2 n=textureSize(p,0),i=ivec2(gl_FragCoord.xy)+ivec2(x,y);float v=texelFetch(p,ivec2((i.x+n.x)%n.x,clamp(i.y,0,n.y-1)),0).r;v=max(0.,v*1.02-.02);return v*v*8.9;}
void main(){
float a=h(-1,-1),b=h(1,-1),c=h(-1,1),d=h(1,1);
float f=(st.y-.5)*3127.,k=1.-f*f/4e6,cell=40030.17/float(textureSize(p,0).x),tall=3127./float(textureSize(p,0).y)/(k*sqrt(k));
color=vec4((2.*(h(1,0)-h(-1,0))+b+d-a-c)/(8.*cell),(2.*(h(0,1)-h(0,-1))+c+d-a-b)/(8.*tall),h(0,0),0.);
}`),l=x(e.w,e.h,yt,Ra,{d:{value:e.t},w:{value:r.t}},"uniform sampler2D d,w;void main(){color=vec4(texture(d,st).rgb,texture(w,st).r);}"),m=x(c.w,c.h/2,yt,Ra,{k:{value:c.t}},"uniform sampler2D k;void main(){float y=clamp(st.y,.001,.999)*.5;color=vec4(texture(k,vec2(st.x,y+.5)).rgb,texture(k,vec2(st.x,y)).r);}"),f=x(s.w,s.h,Et,Ra,{n:{value:s.t}},"uniform sampler2D n;void main(){color=vec4(max(0.,texture(n,st).r*1.02-.02));}");for(let h of[e,o,c,s,r])h.t.dispose();return p.dispose(),{high:b,ground:l,land:m,lights:f,streams:Qr(i,new TextDecoder().decode(await uo("rivers.txt")))}}async function $r(i){let t=async _=>{let L=new ua(await Qt(_));return L.flipY=!1,L.minFilter=L.magFilter=J,L.generateMipmaps=!1,L.needsUpdate=!0,L},[a,e,o,c,s,r]=await Promise.all([Zi,Ji,$i,es,ts,as].map(t));if(a.minFilter=a.magFilter=De,!i.extensions.has("EXT_color_buffer_float")&&!i.extensions.has("EXT_color_buffer_half_float"))throw Error("Cannot build heights on this GPU");let n=new gt,d=new Me,p=[],x=new ha;x.setAttribute("position",new ct(new Float32Array(9),3));function b(_,L,M,g){let y=new Le(aa.width,aa.height,{format:_,type:L,depthBuffer:!1,generateMipmaps:!0,minFilter:_e,magFilter:J,anisotropy:8}),S=new it({glslVersion:ot,uniforms:M,vertexShader:Yr,fragmentShader:`precision highp float;precision highp int;
in vec2 st;out vec4 color;
`+g,depthTest:!1,depthWrite:!1,blending:at}),v=new ue(x,S);v.frustumCulled=!1,d.add(v);let F=i.getRenderTarget();return i.setRenderTarget(y),i.render(d,n),i.setRenderTarget(F),d.remove(v),S.dispose(),p.push(y),y.texture}let l=b(Et,je,{p:{value:a},c:{value:e}},`uniform sampler2D p,c;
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
}`),m=(aa.halfX*2/aa.width).toFixed(8),f=b(yt,je,{high:{value:l}},`uniform sampler2D high;
float h(int x,int y){return texelFetch(high,clamp(ivec2(gl_FragCoord.xy)+ivec2(x,y),ivec2(0),textureSize(high,0)-1),0).r;}
void main(){
float a=h(-1,-1),b=h(1,-1),c=h(-1,1),d=h(1,1);
color=vec4(2.*(h(1,0)-h(-1,0))+b+d-a-c,2.*(h(0,1)-h(0,-1))+c+d-a-b,0.,0.)/(8.*${m});
color.b=h(0,0);
}`),h=b(yt,Ra,{d:{value:o},w:{value:s}},"uniform sampler2D d,w;void main(){color=vec4(texture(d,st).rgb,texture(w,st).r);}"),w=b(yt,Ra,{k:{value:c},i:{value:r}},"uniform sampler2D k,i;void main(){color=vec4(texture(k,st).rgb,texture(i,st).r);}");for(let _ of[a,e,o,c,s,r])_.dispose();return p[0].dispose(),x.dispose(),{high:f,ground:h,land:w}}var ms="clouds.avif",ds="regimes.avif";async function ei(i,t,a){let e=new ua(await Qt(i));e.flipY=!1,a&&(e.format=Et),e.wrapS=Ie,e.minFilter=_e,e.anisotropy=4,e.needsUpdate=!0,t.value.dispose(),t.value=e}async function ti(i,t){await Promise.all([ei(ms,i,!0),ei(ds,t,!1)])}function ai(){let e=new Uint8ClampedArray(1048576),o=90823,c=()=>(o=Math.imul(o,1664525)+1013904223>>>0)/4294967296;function s(g){let y=Float32Array.from({length:g*g},c),S=new Float32Array(262144),v=new Int32Array(512),F=new Int32Array(512),T=new Float32Array(512);for(let R=0;R<512;R++){let P=R*g/512,E=P-Math.floor(P);v[R]=Math.floor(P),F[R]=(v[R]+1)%g,T[R]=E*E*(3-2*E)}for(let R=0,P=0;R<512;R++){let E=v[R]*g,B=F[R]*g,O=T[R];for(let j=0;j<512;j++,P++){let Y=v[j],ce=F[j],ze=T[j];S[P]=(y[E+Y]*(1-ze)+y[E+ce]*ze)*(1-O)+(y[B+Y]*(1-ze)+y[B+ce]*ze)*O}}return S}let r=0,n=0;function d(g){let y=Float32Array.from({length:g*g*2},()=>.12+.76*c()),S=g/512;return(v,F)=>{let T=v*S,R=F*S,P=Math.floor(T),E=Math.floor(R);r=n=81;for(let B=E-1;B<=E+1;B++){let O=(B%g+g)%g*g;for(let j=P-1;j<=P+1;j++){let Y=(O+(j%g+g)%g)*2,ce=j+y[Y]-T,ze=B+y[Y+1]-R,Ae=ce*ce+ze*ze;Ae<r?(n=r,r=Ae):Ae<n&&(n=Ae)}}r=Math.sqrt(r),n=Math.sqrt(n)}}let p=(g,y,S)=>(S=(S-g)/(y-g),S=S<0?0:S>1?1:S,S*S*(3-2*S)),x=d(27),b=d(18),l=s(7),m=s(6),f=s(31),h=s(73),w=s(5),_=s(9),L=new Float32Array(262144);for(let g=0;g<120;g++){let y=c()*512,S=c()*512,v=5+34*c()**3.2;for(let F=0;F<26;F++){let T=Math.sqrt(F/26)*v,R=F*2.4+c(),P=y+T*Math.cos(R),E=S+T*Math.sin(R),B=v*(.55-.36*F/26)*(.55+.8*c()),O=(1-.6*F/26)*(.55+.45*Math.min(1,v/18))*(.75+.25*c());for(let j=Math.ceil(E-B);j<=E+B;j++)for(let Y=Math.ceil(P-B);Y<=P+B;Y++){let ce=1-((Y-P)**2+(j-E)**2)/(B*B);if(ce<=0)continue;let ze=(j&511)*512+(Y&511),Ae=O*Math.sqrt(ce);Ae>L[ze]&&(L[ze]=Ae)}}}for(let g=0,y=0;g<512;g++)for(let S=0;S<512;S++,y++){let v=S*512+g,F=S+34*(l[y]-.5)+15*(f[y]-.5)+7*(h[y]-.5),T=g+34*(m[y]-.5)+15*(f[v]-.5)+7*(h[v]-.5);x(F,T),e[y*4]=255*Math.sqrt(p(-.06,.62,n-r))*(1-.38*r)*(.72+.4*m[v]),b(F,T),e[y*4+1]=255*(1-p(0,.26+.42*f[y],n-r))*(.25+1.1*f[v])*(.6+.6*h[y])*p(.12,.6,w[v]+.12);let R=g*Math.PI*2*34/512+5.2*(l[y]-.5)+3*(_[y]-.5);e[y*4+2]=127.5+127.5*Math.sin(R)*p(.28,.66,w[y]),e[y*4+3]=255*L[y]}let M=new Be(new Uint8Array(e.buffer),512,512);return M.wrapS=M.wrapT=Ie,M.minFilter=_e,M.magFilter=J,M.anisotropy=4,M.generateMipmaps=!0,M.needsUpdate=!0,M}function oi(){let e=53971,o=()=>(e=Math.imul(e,1664525)+1013904223>>>0)/4294967296;function c(d,p,x){let b=new Float32Array(262144),l=1;for(let m=0,f=d;m<p;m++,f*=2,l*=.54){let h=Float32Array.from({length:f*f},o),w=new Int32Array(512),_=new Int32Array(512),L=new Float32Array(512);for(let M=0;M<512;M++){let g=M*f/512,y=g-Math.floor(g);w[M]=Math.floor(g),_[M]=(w[M]+1)%f,L[M]=y*y*y*(y*(y*6-15)+10)}for(let M=0,g=0;M<512;M++){let y=w[M]*f,S=_[M]*f,v=L[M];for(let F=0;F<512;F++,g++){let T=w[F],R=_[F],P=L[F],E=(h[y+T]*(1-P)+h[y+R]*P)*(1-v)+(h[S+T]*(1-P)+h[S+R]*P)*v;b[g]+=l*(x?1-Math.abs(2*E-1):E)}}}return b}let s=new Float32Array(262144);for(let[d,p,x]of[[520,30,1],[2300,13,.62],[9e3,6,.36]]){let b=new Float32Array(262144);for(let l=0;l<d;l++){let m=p*(.45+.75*o()),f=o()*512,h=o()*512,w=.5+.5*o(),_=1/(m*m);for(let L=Math.ceil(h-m);L<=h+m;L++)for(let M=Math.ceil(f-m);M<=f+m;M++){let g=1-((M-f)**2+(L-h)**2)*_;if(g<=0)continue;let y=(L&511)*512+(M&511),S=w*Math.sqrt(g);S>b[y]&&(b[y]=S)}}for(let l=0;l<262144;l++)s[l]+=x*b[l]}let r=new Uint8Array(262144*4);[c(8,6,!1),s,c(6,6,!0),c(5,6,!1)].forEach((d,p)=>{let x=0,b=0;for(let m of d)x+=m,b+=m*m;x/=262144;let l=255*.17/Math.sqrt(b/262144-x*x);for(let m=0;m<262144;m++)r[m*4+p]=Math.max(0,Math.min(255,127.5+(d[m]-x)*l))});let n=new Be(r,512,512);return n.wrapS=n.wrapT=Ie,n.minFilter=_e,n.magFilter=J,n.anisotropy=4,n.generateMipmaps=!0,n.needsUpdate=!0,n}var ri=`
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
`;function us(){let i=document.createElement("canvas");i.width=4096,i.height=2048;let t=i.getContext("2d",{alpha:!1}),a=0;function e(){let c=0,s=0,r;do r=No.charCodeAt(a++)-43,c|=(r&31)<<s,s+=5;while(r>31);return c>>>1^-(c&1)}for(t.fillStyle="white",t.beginPath();a<No.length;){let c=e(),s=0,r=0;for(let n=0;n<c;n++){s+=e(),r+=e();let d=2048+s*4096/(360*32),p=1024-r*4096/(360*32);n?t.lineTo(d,p):t.moveTo(d,p)}t.closePath()}t.fill("evenodd");let o=new hr(i);return o.wrapS=Ie,o}var ii=Go+`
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
${kr}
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
${ri}
${Fr}
${Sr}
${Cr}
${Rr}
`,hs=ii+Nr+`
uniform vec4 eyes[2];
${wo}${Br}#ifndef LAP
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
}`;function si(i){let t=new Be(new Uint8Array(16384),128,128,Et);t.magFilter=t.minFilter=J;let a=()=>{let v=new Be(new Uint8Array(4),1,1);return v.needsUpdate=!0,{value:v}},e=a(),o=a(),c=Ar(()=>ti(e,o)),s=()=>{let v=new Be(new Uint8Array(4),1,1);return v.needsUpdate=!0,{value:v}},r=Math.PI/180,n={close:{value:0},ocean:{value:0},lap:{value:0},lane:{value:0},bearing:{value:0},rise3d:{value:1.35},high:s(),groundmap:s(),landmap:s(),patchAt:{value:new he(aa.lon*r,aa.lat*r,aa.halfX,aa.halfY)},...c.uniforms,deck:e,regimes:o,detail:{value:oi()},curtain:{value:Lr()},lampmap:{value:zr()},tone:{value:new U(.45,0,0)},aurora:{value:new de(.6,0)},winter:{value:0},forms:{value:ai()},front:{value:new de},storm:{value:new he},transmittance:{value:Mr()},lamps:{value:1},sun:{value:new U},windTravel:{value:new de},solar:{value:0},origin:{value:new de},elevation:{value:t},R:{value:1.165},lattice:{value:i},dimmer:{value:1},opacity:{value:1},coast:{value:null},region:{value:new de(.228,.549)}},d=`
varying vec3 ray;
void main(){
ray=position;
gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
ray=transpose(mat3(modelMatrix))*position;
gl_Position.z=gl_Position.w*.999999;
}`,p={high:s(),groundmap:s(),landmap:s(),lights:s(),streams:s(),projection:{value:new he(0,34,1,1)}},x=new go(n,ii,d,p),b=new bo(n,wo),l={};for(let v of Wo)l[v]=new rt({uniforms:v==="lap"?Object.assign({},n,p):n,side:ao,depthWrite:!1,vertexShader:d,fragmentShader:xo(hs,v)});let m=new ue(new Ea(2,2,2),l.map),f=()=>{m.material=l[n.close.value<.5?"map":n.lap.value?"lap":n.ocean.value>.5?"sea":"alps"]},h=(v,F,T)=>Promise.all([b.prepare(v,F,l[T]),T==="map"?void 0:x.prepare(v,T)]).then(()=>!0,()=>!0),w=(v,F)=>{let T=new Me;for(let R of Wo)if(l[R]!==m.material){let P=new ue(m.geometry,l[R]);P.frustumCulled=!1,T.add(P)}v.compileAsync(T,F).catch(()=>{}),x.warm(v)};m.frustumCulled=!1,m.renderOrder=2;let _,L=()=>ko().then(v=>{x.uniforms.tempests.value=v}).catch(v=>console.warn("Hurricane map unavailable",v)),M=()=>_o().then(v=>{x.uniforms.veilmap.value=v}).catch(v=>{x.uniforms.veils.value=0,console.warn("Cirrus unavailable",v)}),g=v=>_??=Promise.all([$r(v),L(),M()]).then(([F])=>{n.high.value=F.high,n.groundmap.value=F.ground,n.landmap.value=F.land,n.close.value=1}).catch(F=>console.warn("Close-up maps unavailable",F)),y;return Object.assign(m,{geography:c,zoom:g,circle:v=>y??=Jr(v).then(F=>(p.high.value=F.high,p.groundmap.value=F.ground,p.landmap.value=F.land,p.lights.value=F.lights,p.streams.value=F.streams,!0)),sky:x,steady:b,prepare:h,dress:f,warm:w,fallback:()=>{n.coast.value??=us()}})}var Ao=34,jo=62,ps=`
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
km=position.xy*${jo.toFixed(1)};
vec2 at=(heart.xy-skyBox.xy)/skyBox.zw*.5+.5;
float storm=textureLod(weather,at,2.5).a;
power=heart.z*(sea>.5?smoothstep(.80,.95,storm):smoothstep(.10,.35,storm)*(.30+.70*smoothstep(.49,.60,storm)));
vec3 n=onGlobe(heart.xy);
power*=1.-smoothstep(-.10,.05,dot(n,normalize(sunPatch.xyz)));
gl_Position=vec4(2.,2.,2.,1.);
if(power<.01||min(at.x,at.y)<.02||max(at.x,at.y)>.98||dot(n,eyeAt)<1.)return;
gl_Position=toPicture*vec4(onGlobe(heart.xy+km)*(1.+10.6/6371.),1.);
}`,vs=`
precision highp float;
uniform sampler2D sheet,earth;
uniform float dimmer;
varying vec2 km;
varying float power;
void main(){
ivec2 px=ivec2(gl_FragCoord.xy);
vec4 seen=texelFetch(earth,px,0);
if(seen.a<0.)discard;
float cloud=clamp(texelFetch(sheet,px,0).a,0.,1.),r=dot(km,km),rim=1.-smoothstep(.55,1.,r/${(jo*jo).toFixed(1)});
float relief=clamp(dot(seen.rgb,vec3(.3,.5,.2))/(.012+.085*cloud),.40,1.75);
vec3 glow=vec3(.80,.87,1.06)*(1.0*exp(-r/70.)+.34*exp(-r/430.))+vec3(.17,.09,.36)*exp(-r/900.);
gl_FragColor=vec4(min(vec3(.97),glow*power*rim*dimmer*(cloud*relief+.05)),1.);
}`,ni=256,Oa=(i,t,a)=>{let e=Math.imul(i,374761393)^Math.imul(t,668265263)^Math.imul(a,1274126177);return e=Math.imul(e^e>>>13,1103515245),e=Math.imul(e^e>>>15,2246822519),((e^e>>>16)>>>0)/4294967296},Lo=class{constructor(t,a){this.sky=t;let e=new kt(2,2),o=this.shape,c=t.uniforms;o.index=e.index,o.setAttribute("position",e.getAttribute("position")),o.setAttribute("heart",this.heart),this.heart.setUsage(so),this.material=new rt({vertexShader:ps,fragmentShader:vs,side:dt,depthTest:!1,depthWrite:!1,blending:Aa,blendSrc:ea,blendDst:oo,uniforms:{weather:c.weather,skyBox:c.skyBox,sunPatch:c.sunPatch,eyeAt:c.eyeAt,sheet:c.sheet,toPicture:{value:t.place},lane:{value:0},sea:{value:0},earth:{value:null},dimmer:a}});let s=new ue(o,this.material);s.frustumCulled=!1,this.scene.add(s)}sky;heart=new qt(new Float32Array(ni*3),3);shape=new jt;material;scene=new Me;camera=new gt;ready=!1;prepare(t){t.compileAsync(this.scene,this.camera).catch(()=>{}).then(()=>{this.ready=!0})}draw(t,a,e){let o=this.sky.uniforms,c=o.sunPatch.value,s=o.sunShip.value,r=o.breeze.value;if(!this.ready||o.opacity.value<=0||!o.skyMix.value.z&&!o.ocean.value||c.z>.12)return;let n=Math.floor((s.x-r.x)/Ao),d=Math.floor((s.y-r.y)/Ao),p=19,x=this.heart.array,b=0;for(let f=d-p;f<=d+p;f++)for(let h=n-p;h<=n+p&&b<ni;h++){let w=e*.5+Oa(h,f,-1)*19,_=Math.floor(w),L=w-_;if(L>.45||Oa(h,f,_*4)<.52)continue;let M=.17+.1*Oa(h,f,_*4+1),g=Math.exp(-26*L)+(L>.09?.8*Math.exp(-30*(L-.09)):0)+(L>M?Math.exp(-17*(L-M)):0);g<.02||(x[b*3]=(h+.2+.6*Oa(h,f,_*4+2))*Ao+r.x,x[b*3+1]=(f+.2+.6*Oa(h,f,_*4+3))*Ao+r.y,x[b*3+2]=g*(.55+.9*Oa(f,h,_)),b++)}if(!b)return;this.shape.instanceCount=b,this.heart.needsUpdate=!0;let l=this.material.uniforms,m=t.autoClear;l.toPicture.value=this.sky.place,l.lane.value=o.lap.value?o.lane.value:-1e9,l.sea.value=o.ocean.value,l.earth.value=a,t.autoClear=!1,t.render(this.scene,this.camera),t.autoClear=m}};var Qo=[[29.475,3.76,1.67,25.2],[84.83,.12,1,25.2],[19.275,4.025,1.67,23],[40.77,3.275,1.699,23],[12.75,5.705,1,18],[0,4.5,1,17.1],[-14.495,1.18,1.603,17],[40.77,6.065,1.658,20],[-20.385,.19,1,20],[437.065,3.22,1.717,20],[-39.73,5,1,20]],li=[[35.98738,1.21638,1.54,23.716],[11.69718,9.9957,1,17.996],[13.08714,5.12622,1.772,12.364],[-22.63294,1.76924,1.617,9.812],[71.05802,.8184,1,9.152],[0,2.27766,1,8.756],[-9.58584,2.43254,1.617,8.184],[-11.28864,.11506,1,9.152],[-166.7765,3.09606,1.713,10.648],[-7.5911,1.32682,1.805,11.44],[-16.7662,3.98068,1,12.276],[-7.70286,1.21638,1.617,13.42],[-11.97328,26,1,17.996]],va=(i,t,a)=>new U(i,t,a),La=(i,t,a,e)=>new he(i,t,a,e),ci={photo:{glass:li,stop:.42,zoom:.62,blades:9,round:.1,coat:[520,610,470,560,640,500,590,450,660,530,600,480],coated:.3,ghosts:.24,level:.56,star:1,starSize:.95,turn:.21,rough:.05,glow:La(3.2,.03,.2,.2),tint:va(1,.985,1.02),veil:.01,streak:0,squeeze:1,ring:0,dust:.5},cinema:{glass:Qo,stop:.62,zoom:1,blades:8,round:.3,coat:[590,470,640,520,450,560,610,490,660,540],coated:.45,ghosts:.2,level:.58,star:1.15,starSize:.8,turn:.39,rough:.012,glow:La(2.8,.027,.26,.22),tint:va(1,.97,.93),veil:.022,streak:.1,squeeze:1,ring:.12,dust:.25},wide:{glass:li,stop:.7,zoom:.62,blades:11,round:.62,coat:[640,600,670,580,650,690,620,560,660,630,600,680],coated:.55,ghosts:.46,level:.55,star:.22,starSize:.6,turn:.1,rough:.01,glow:La(2.8,.026,.22,.2),tint:va(.93,.98,1.06),veil:.016,streak:1,squeeze:.52,ring:0,dust:.1},seventies:{glass:Qo,stop:.8,zoom:1.15,blades:6,round:.05,coat:[430,470,410,700,450,480,720,430,460,690],coated:.95,ghosts:.2,level:.5,star:.8,starSize:.85,turn:.52,rough:.006,glow:La(2.8,.032,.4,.34),tint:va(1.06,.93,.76),veil:.05,streak:0,squeeze:1,ring:.62,dust:.35},eye:{glass:Qo,stop:1,zoom:1,blades:40,round:1,coat:[550],coated:0,ghosts:0,level:1,star:1,starSize:.66,turn:0,rough:.03,glow:La(3,.022,.3,.13),tint:va(1,.98,.95),veil:.012,streak:0,squeeze:1,ring:.3,dust:0}};function Ho(i,t,a,e,o=-1,c=-1){let[s,r]=e,n=[0,0],d=x=>x?t[x-1]:1,p=(x,b)=>{for(let l=x;l<b;l++){let[m,f]=i[l];m?r=(d(l)*r-(t[l]-d(l))*s/m)/t[l]:n=[s,r],l<i.length-1&&(s+=r*f)}};if(o<0)p(0,i.length);else{p(0,o),r+=2*s/i[o][0];for(let x=o-1;x>c;x--){s+=r*i[x][1];let b=i[x][0];b&&(r=(t[x]*r+(d(x)-t[x])*s/b)/d(x))}s+=r*i[c][1],r-=2*s/i[c][0],s+=r*i[c][1],p(c+1,i.length)}return{stop:n,film:[s+r*a,r]}}function fi(i,t,a,e,o){if(i>1&&t>1)return((i-t)/(i+t))**2;let c=Math.max(1.38,Math.sqrt(i*t)),s=(i-c)/(i+c),r=(c-t)/(c+t),n=2*s*r*Math.cos(Math.PI*e/a);return o*(s*s+r*r+n)/(1+s*s*r*r+n)}function xs(i){let t=[615,540,460],a=[-.42,0,.62],e=i.glass,o=e.findIndex(f=>!f[0]),c=[],s=a.map(f=>e.map(([,,h])=>h>1?h+f*(h-1)/Math.min(64,Math.max(25,64-(h-1.5)*110)):1)),[r,n]=Ho(e,s[1],0,[1,0]).film,d=-r/n,p=-1/n,x=e[0][3]/2,b=e[o][3]/2*i.stop;for(let f=0;f<e.length;f++)for(let h=f+1;h<e.length;h++){if(f<o!=h<o||f===o||h===o)continue;let w={place:[],size:[],aPlace:[],aSize:[],colour:[],power:0};t.forEach((_,L)=>{let M=s[L],g=T=>T?M[T-1]:1,y=Ho(e,M,d,[1,0],h,f),S=Ho(e,M,d,[0,1],h,f),v=y.film[0],F=y.stop[0];w.place.push(S.film[0]/p),w.size.push(Math.abs(v)*x/p*i.zoom),w.aPlace.push((S.film[0]-v*S.stop[0]/F)/p),w.aSize.push(Math.abs(v/F)*b/p*i.zoom),w.colour.push(fi(g(h),M[h],_,i.coat[h%i.coat.length],i.coated)*fi(M[f],g(f),_,i.coat[f%i.coat.length],i.coated)/Math.max(.02,v*v))}),w.power=Math.max(...w.colour),w.aSize[1]<2.6&&w.aSize.every(isFinite)&&c.push(w)}c.sort((f,h)=>h.power-f.power);let l=c[Math.min(c.length-1,3)]?.power||1,m=[0,1,2].map(f=>c.reduce((h,w)=>h+w.colour[f]/w.power,0)/c.length);for(let f of c)f.colour=f.colour.map((h,w)=>h*(m[0]+m[1]+m[2])/3/m[w]);for(let f of c){let h=Math.min(1.5,(f.power/l)**i.level)/f.power;f.colour=f.colour.map(w=>w*h*i.ghosts)}return c}var gs="varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",ws=`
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
}`,bs=`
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
}`,ys=`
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
}`,Ts=`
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
}`,Ms=`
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
}`,ks=`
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
}`,_s=`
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
}`,As=`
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
}`,Yo=54,oa=48,mi=48,di=.0083,ui=.0098,So=class{probe=new Le(mi,mi,{generateMipmaps:!1,minFilter:J,magFilter:J});seen=new Le(2,1,{type:je,depthBuffer:!1,minFilter:De,magFilter:De});star=new Le(1024,1024,{type:je,depthBuffer:!1,generateMipmaps:!1,minFilter:J,magFilter:J});lens=new Le(4,4,{type:je,depthBuffer:!1,minFilter:J,magFilter:J});eye=new mo(2*Math.atan(ui)*180/Math.PI,1,.025,90);solid=new rt({side:dt,fragmentShader:"void main(){gl_FragColor=vec4(0.,0.,0.,1.);}",vertexShader:`attribute vec3 offset;void main(){vec4 p=vec4(position+offset,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
gl_Position=projectionMatrix*viewMatrix*modelMatrix*p;}`});u={probe:{value:this.probe.texture},seen:{value:this.seen.texture},star:{value:this.star.texture},lens:{value:this.lens.texture},aim:{value:new no},up:{value:new U},R:{value:1.1},reach:{value:ui},disc:{value:di},view_:{value:new me},sun:{value:new de},power:{value:1},squeeze:{value:1},blades:{value:9},round_:{value:0},turn_:{value:0},dust:{value:0},burst:{value:1},gain:{value:0},glow:{value:La(0,1,0,1)},tint:{value:va(1,1,1)},veil:{value:0},streak:{value:0},ring:{value:0},edge:{value:Array.from({length:Yo},()=>La(0,0,0,0))},edges:{value:0},speck:{value:Array.from({length:48},()=>va(0,0,0))},specks:{value:0},keep:{value:0},parts:{value:1},colour:{value:va(1,1,1)},scale:{value:1},slip:{value:new de}};page;flatScene=new Me;lensScene=new Me;camera=new gt;ghosts;seenPass;starPass;overPass;name="off";baked=0;clearing=new Pt;strength=1;constructor(){let t=(s,r={})=>new rt({uniforms:this.u,vertexShader:gs,fragmentShader:s,depthTest:!1,depthWrite:!1,blending:at,...r}),a={blending:Aa,blendSrc:ea,blendDst:ea};this.solid.defaultAttributeValues={...this.solid.defaultAttributeValues,offset:[0,0,0]},this.seenPass=t(ws),this.starPass=t(bs.replace("MOST",String(Yo)),a),this.overPass=t(As,{vertexShader:_s,blending:Aa,blendSrc:ea,blendDst:oo});let e=new kt(2,2);this.page=new ue(e,this.seenPass),this.page.frustumCulled=!1,this.flatScene.add(this.page);let o=new jt;o.index=e.index,o.setAttribute("position",e.getAttribute("position")),this.ghosts=new ue(o,t(Ts,{vertexShader:ys,...a})),this.ghosts.frustumCulled=!1;let c=new ue(e,t(ks,{vertexShader:Ms,...a}));c.frustumCulled=!1,this.lensScene.add(this.ghosts,c)}state="new";prepare(t,a=()=>{}){if(this.state!=="new")return;this.state="busy";let e=t.getRenderTarget(),o=new Me,c=[];for(let r of[this.seenPass,this.starPass]){let n=new ue(this.page.geometry,r);n.frustumCulled=!1,o.add(n)}t.setRenderTarget(this.lens),c.push(t.compileAsync(o,this.camera),t.compileAsync(this.lensScene,this.camera)),t.setRenderTarget(e);let s=new Me;s.add(new ue(this.page.geometry,this.overPass)),c.push(t.compileAsync(s,this.camera)),Promise.all(c).catch(()=>{}).then(()=>{this.state="ready",a()})}get ready(){return this.state==="ready"}get done(){return this.name==="off"||this.baked>=oa}choose(t){if(t===this.name||(this.name=t,t==="off"))return;let a=ci[t],e=this.u;this.baked=0,e.squeeze.value=a.squeeze,e.blades.value=a.blades,e.round_.value=a.round,e.turn_.value=a.turn,e.dust.value=a.dust,e.burst.value=a.starSize,e.glow.value.copy(a.glow),e.tint.value.copy(a.tint),e.veil.value=a.veil,e.streak.value=a.streak,e.ring.value=a.ring;let o=a.ghosts?xs(a):[],c=this.ghosts.geometry;for(let b of["place","size","aPlace","aSize"])c.setAttribute(b,new qt(new Float32Array(o.flatMap(l=>l[b])),3));c.setAttribute("tint",new qt(new Float32Array(o.flatMap(b=>b.colour)),3)),c.instanceCount=o.length,this.ghosts.visible=o.length>0;let s=7,r=()=>(s=s*16807%2147483647)/2147483647-.5,n=a.round<.99&&a.blades*3<=Yo?3:1,d=a.blades*n,p=[],x=Array.from({length:a.blades},()=>[1+r()*a.rough*2,r()*a.rough*2]);for(let b=0;b<a.blades;b++){let[l,m]=x[b],[f,h]=x[(b+1)%a.blades],w=2*Math.PI/a.blades,_=a.turn+b*w+m,L=a.turn+(b+1)*w+h;for(let M=0;M<n;M++){let g=M/n,y=(1-g)*l*Math.cos(_)+g*f*Math.cos(L),S=(1-g)*l*Math.sin(_)+g*f*Math.sin(L),v=Math.hypot(y,S),F=1+(1/v-1)*a.round*.35;p.push([y*F,S*F])}}p.forEach(([b,l],m)=>{let[f,h]=p[(m+1)%d];e.edge.value[m].set(b,l,f,h)}),e.edges.value=d,e.parts.value=n,e.keep.value=t==="eye"?1:.35,e.specks.value=t==="eye"?1:t==="photo"?.16:0,e.speck.value.forEach(b=>{let l=Math.sqrt(r()+.5)*.94,m=r()*2*Math.PI;b.set(l*Math.cos(m),l*Math.sin(m),.03+.055*(r()+.5))})}bake(t,a){let e=this.u;t.setRenderTarget(this.star),this.baked||(t.setClearColor(0,0),t.clear()),this.page.material=this.starPass;let o=ci[this.name];for(let c=0;c<a&&this.baked<oa;c++){let s=this.baked++,r=(s*.618034+.5/oa)%1,n=400+300*r,d=(b,l)=>Math.exp(-(((n-b)/l)**2));e.colour.value.set((1.1*d(605,52)+.28*d(445,24))*.8,d(545,50)*.96,1.4*d(452,36)).multiplyScalar(1/oa),e.scale.value=(this.name==="eye"?250:this.name==="photo"?330:240)*540/n;let p=s*2.39996,x=(this.name==="eye"?.0085:.005)/o.starSize*Math.sqrt((s+.5)/oa);e.slip.value.set(x*Math.cos(p),x*Math.sin(p)),t.render(this.flatScene,this.camera)}e.gain.value=o.star*(this.name==="eye"?.013:this.name==="photo"?.115:.06)*oa/this.baked*Tt.smoothstep(this.baked,0,oa)}draw(t,a,e,o,c,s,r){if(this.name==="off"||this.strength<=0||!this.ready)return!1;let n=this.u,d=e.projectionMatrix.elements,p=Math.acos(1/s)+.355;n.up.value.set(0,Math.cos(p),Math.sin(p)),n.R.value=s;let x=-s*n.up.value.dot(c);if(x>0&&Math.sqrt(Math.max(0,s*s-x*x))<1-di*x*1.2)return!1;let b=c.clone().applyQuaternion(o.quaternion),l=b.clone().transformDirection(e.matrixWorldInverse);if(l.z>-.12)return!1;let m=-l.x/l.z,f=-l.y/l.z,h=Math.max(Math.abs(d[0]*m-d[8]),Math.abs(d[5]*f-d[9]))-1,w=1-Tt.smoothstep(h,.02,.42);if(w<=0)return!1;n.sun.value.set(m,f),n.view_.value.copy(e.projectionMatrix),n.power.value=this.strength*w;let _=t.getRenderTarget(),L=t.autoClear,M=t.getClearAlpha();t.getClearColor(this.clearing),t.autoClear=!1,this.baked<oa&&this.bake(t,r?oa:1),this.eye.position.setFromMatrixPosition(e.matrixWorld),this.eye.up.set(0,1,0).transformDirection(e.matrixWorld),this.eye.lookAt(b.clone().multiplyScalar(10).add(this.eye.position)),this.eye.updateMatrixWorld(),n.aim.value.setFromMatrix4(new me().makeRotationFromQuaternion(o.quaternion.clone().invert()).multiply(new me().extractRotation(this.eye.matrixWorld)));let g=[];a.traverseVisible(F=>{let T=F.material;(F===o||T&&(Array.isArray(T)?T.every(R=>R.transparent):T.transparent))&&g.push(F)});for(let F of g)F.visible=!1;let y=a.overrideMaterial,S=a.background;a.overrideMaterial=this.solid,a.background=null,t.setRenderTarget(this.probe),t.setClearColor(16777215,1),t.clear(),t.render(a,this.eye),a.overrideMaterial=y,a.background=S;for(let F of g)F.visible=!0;t.setRenderTarget(this.seen),this.page.material=this.seenPass,t.render(this.flatScene,this.camera);let v=t.getDrawingBufferSize(new de).multiplyScalar(.5).ceil();return(this.lens.width!==v.x||this.lens.height!==v.y)&&this.lens.setSize(v.x,v.y),t.setRenderTarget(this.lens),t.setClearColor(0,1),t.clear(),t.render(this.lensScene,this.camera),t.setRenderTarget(_),this.page.material=this.overPass,t.render(this.flatScene,this.camera),t.setClearColor(this.clearing,M),t.autoClear=L,!0}read(t){let a=new Uint16Array(8);return t.readRenderTargetPixels(this.seen,0,0,2,1,a),Array.from(a,e=>+cr.fromHalfFloat(e).toFixed(4))}};var Ls=2*Math.PI*6371,Xo={march:[0,.78],june:[23,0],september:[0,.12],december:[-23,1]};function hi(i,t,a,e,o,c=!1){let s=si(Tr().noise),r=s.material.uniforms,n={value:1},d=new Lo(s.sky,n),p=new So;t.add(s);let x=[0,0,0,0,0,0],b=new U,l={flown:0,minutes:720,km:400,flight:0,speed:0,season:"june",clouds:55,pitch:0,near:!1,band:!1,built:!1,mapped:!1,begun:!1};r.look.value.fromArray(Wr.mixed),r.build.value.fromArray(Ir.mixed),r.veils.value=.55,r.aurora.value.x=.6,r.lamps.value=1;function m(){let g=Va(l.flown/6371);r.lap.value=Number(l.band),r.close.value=Number(l.band),r.ocean.value=0,r.roof.value=12.5,r.lane.value=l.flown,r.bearing.value=g.bearing,r.region.value.set(g.lon,g.lat),r.R.value=1+l.km/6371}function f(){let[g,y]=[13,30];r.tone.value.fromArray(Pr.med),r.front.value.set(0,0),r.winter.value=Xo[l.season][1],r.storm.value.set(0,0,0,1),r.origin.value.set(g*Math.PI/180,y*Math.PI/180),l.mapped=!0,m(),e()}let h=()=>{let g=l.minutes*Math.PI/720-Math.PI,y=r.region.value.y,S=Xo[l.season][0]*Math.PI/180,v=Math.cos(S),F=Math.sin(S),T=Math.cos(g)*v,R=F*Math.cos(y)-T*Math.sin(y),P=F*Math.sin(y)+T*Math.cos(y),E=Math.acos(1/r.R.value)+.355,B=r.bearing.value,O=-Math.sin(g)*v*Math.cos(B)+R*Math.sin(B),j=R*Math.cos(B)+Math.sin(g)*v*Math.sin(B);return r.sun.value.set(O,j*Math.sin(E)+P*Math.cos(E),P*Math.sin(E)-j*Math.cos(E)),r.solar.value=Tt.clamp(P+.16,0,1),P},w={sunWay:{value:new U(0,1,0)},sunTone:{value:new Pt},earthWay:{value:new U},earthTone:{value:new Pt}};function _(){let g=h(),y=r.R.value,S=Math.acos(1/y)+.355;b.copy(r.sun.value).applyQuaternion(s.quaternion).normalize(),w.sunWay.value.copy(b),w.earthWay.value.set(0,-Math.cos(S),-Math.sin(S)).applyQuaternion(s.quaternion);let v=Math.asin(Tt.clamp(g,-1,1))+Math.acos(1/y),F=v/.0093,T=Tt.smoothstep,R=T(F,-.5,.6),P=R*(.55+.45*T(F,0,3)),E=R*(.2+.8*T(F,.2,5)),B=R*(.06+.94*T(F,.8,8));w.sunTone.value.setRGB(2.5*P,2.42*E,2.28*B);let O=T(g,-.16,.75),j=T(g,-.22,.1)*(1-T(g,.05,.45));w.earthTone.value.setRGB(.0022+.3*O+.03*j,.0032+.4*O+.022*j,.0065+.56*O+.024*j)}let L=()=>c?Promise.all([ko().then(g=>{s.sky.uniforms.tempests.value=g}),_o().then(g=>{s.sky.uniforms.veilmap.value=g})]).then(()=>{r.close.value=1}):s.zoom(i),M=Promise.all([s.geography.select("med",f),s.prepare(i,a,"lap").then(()=>{l.built=!0,o("Earth shaders")}),L().then(()=>{l.near=!0,o("maps near")}),s.circle(i).then(g=>{l.band=g,m(),o("maps round")})]).then(e);return s.geography.ready()&&f(),{space:s,uniforms:r,state:l,light:w,flare:p,dimmer:n,jobs:M,shine:_,place:m,get ready(){return l.mapped&&s.geography.ready()&&l.built&&l.near&&l.band},jump(g,y){let S=g/360*Ls,v=Va(l.flown/6371).lon,F=Va(S/6371).lon;l.minutes=y===void 0?(l.minutes+(F-v)*720/Math.PI+2880)%1440:y*60,l.flown=S,m()},setFlare(g,y=1){p.choose(g),p.strength=y},advance(g){if(g&&l.speed){l.flight+=g;let F=Va(l.flown/6371).lon;l.flown+=g*l.speed;let T=Va(l.flown/6371).lon-F;l.minutes=(l.minutes+(T<-1?T+2*Math.PI:T)*720/Math.PI+1440)%1440,m()}let y=l.flight;s.rotation.set(l.pitch*Math.PI/180+.006*Math.sin(y*.113),.01*Math.sin(y*.072),.008*Math.sin(y*.133)),s.updateMatrixWorld(),r.windTravel.value.set(y*16e-5,0),r.aurora.value.y=y,r.opacity.value=l.clouds*.01,r.winter.value=Xo[l.season][1],_();let S=jr("world",l.minutes,l.season),v=l.begun&&g?1-Math.exp(-g*.6):1;S.forEach((F,T)=>{x[T]+=(F-x[T])*v}),r.skyMix.value.set(x[0],x[1],x[2],x[3]),r.mist.value=x[4]<.03?0:x[4],r.frontal.value=x[5]<.02?0:x[5],r.breeze.value.set(y*.022,-y*.007),r.pulse.value=11+y,l.begun=!0},draw(g,y,S,v,F){return s.sky.draw(i,t,a,s,g,y,F),s.dress(),s.steady.draw(i,t,a,s,g,S||.0167,F,v),s.steady.picture},after(g,y){return g&&d.draw(i,s.steady.picture,l.flight),p.draw(i,t,a,s,r.sun.value,r.R.value,y)},prepareLater(){p.prepare(i,e),d.prepare(i)}}}var eo=[[0,3.12,6.5,0,2.4,-6,3.5],[.05,3.12,7,4,2.5,3],[.05,3.12,7.7,3,2.3,14],[0,3.12,8.9,0,1.9,16],[0,1.72,13.5,0,1.5,24],[0,1.62,15.8,0,1.6,27,.6],[-.5,1.62,17.9,-3.2,1.35,15.2,1.8],[.3,1.6,19.1,-.4,1.1,24],[1.1,1.6,20.5,2.6,.9,25,1.2],[1.8,1.6,20.5,1.9,.1,14],[1.8,-.1,16.9,1.8,-2.1,10.5],[1.75,-2.16,13.2,.2,-2.6,9.4,.8],[.5,-2.17,12.7,-.4,-2.5,19],[0,-2.17,14.8,0,-2.3,25],[0,-2.17,21.2,-1.2,-2.35,23.4],[-.55,-2.17,22.2,-3,-2.5,21.7],[-1.5,-2.15,22,-4.4,-2.9,20.8,2],[-.45,-2.17,22.1,.3,-2.3,18],[0,-2.17,20.6,0,-2.35,10],[0,-2.17,13,0,-2.4,0],[0,-2.17,8.3,0,-2.5,-3,1.2],[.9,-2.17,7.55,1.2,-2.6,0],[1.95,-2.15,6,.8,-2.9,-1],[1.95,-2.1,2.2,-.1,-3.9,-.9,3]],Ss=1.25,Fs=16,Ga=eo.map(i=>new U(i[0],i[1],i[2])),Fo=eo.map(i=>new U(i[3],i[4],i[5])),Da=[],ra=[];{let i=0;eo.forEach((t,a)=>{if(a){let e=Ga[a].clone().sub(Fo[a]).angleTo(Ga[a-1].clone().sub(Fo[a-1]));i+=Math.max(Ga[a].distanceTo(Ga[a-1])/Ss,e*1.35,.5)}Da.push(i),i+=t[6]??0,ra.push(i)})}var _t=ra[ra.length-1],Ua=_t+Fs;function pi(i,t,a,e){let o=i[t],c=i[t+1],s=Da[t+1]-ra[t],r=(l,m)=>l<=0||l>=i.length-1||ra[l]>Da[l]?m.set(0,0,0):m.copy(i[l+1]).sub(i[l-1]).divideScalar(Da[l+1]-ra[l-1]),n=r(t,new U),d=r(t+1,new U),p=a,x=p*p,b=x*p;return e.set(0,0,0).addScaledVector(o,2*b-3*x+1).addScaledVector(n,(b-2*x+p)*s).addScaledVector(c,-2*b+3*x).addScaledVector(d,(b-x)*s)}function vi(i,t,a){if(i>=_t)return!1;let e=0;for(;e<eo.length-1&&i>Da[e+1];)e++;if(i<=ra[e]||e===eo.length-1)return t.copy(Ga[e]),a.copy(Fo[e]),!0;let o=(i-ra[e])/(Da[e+1]-ra[e]);return pi(Ga,e,o,t),pi(Fo,e,o,a),!0}var Zo="void main(){gl_Position=vec4(position.xy,0.,1.);}",zs=`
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
}`,Ps=`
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
}`,Cs=`
precision highp float;uniform sampler2D from;uniform vec2 size;
void main(){vec3 s=vec3(0.);ivec2 p=ivec2(gl_FragCoord.xy)*4;for(int i=0;i<4;i++){vec4 c=texelFetch(from,min(p+ivec2(i&1,i>>1)*2+ivec2(0,i&1),ivec2(size)-1),0);float m=c.a<.975?0.:clamp((1.-c.a)/.0196,0.,1.);s+=pow(max(c.rgb,0.),vec3(2.2))*m;}gl_FragColor=vec4(s*.25,1.);}`,Rs=`
precision highp float;uniform sampler2D from;uniform vec2 size;
void main(){vec2 uv=gl_FragCoord.xy/size;vec3 s=vec3(0.);float w[6]=float[6](.10,.17,.21,.21,.18,.13);
for(int l=1;l<7;l++){vec2 e=exp2(float(l))/size*.75;vec3 q=vec3(0.);for(int i=0;i<4;i++)q+=textureLod(from,uv+e*(vec2(i&1,i>>1)*2.-1.),float(l)).rgb;s+=q*.25*w[l-1];}
gl_FragColor=vec4(s,1.);}`,zo=class{constructor(t,a,e){this.beat=e;this.uniforms={earth:{value:null},moon:{value:null},film:t,back:{value:new me},eye:{value:new U},screenAt:{value:new U(a.x,a.y,a.z)},screenHalf:{value:new de(a.half,a.high)},size:{value:new de},dimmer:{value:1},shown:{value:1},crisp:{value:.35},scale:{value:1},halo:{value:null},glow:{value:.42}};let o={depthTest:!1,depthWrite:!1};this.lay=new rt({vertexShader:Zo,fragmentShader:zs,...o,blending:at,uniforms:this.uniforms});let c=this.once;this.keep=new rt({vertexShader:Zo,fragmentShader:Ps,...o,blending:at,uniforms:{once:{value:c.texture},depth:{value:c.depthTexture},before:{value:null},now:{value:new me},then_:{value:this.then_},size:{value:new de},shake:{value:new de},scale:{value:1},share:{value:1},moving:{value:!1},crowd:this.crowd}}),this.halos=[Cs,Rs].map(s=>new rt({vertexShader:Zo,fragmentShader:s,...o,blending:at,uniforms:{from:{value:null},size:{value:new de}}})),this.uniforms.halo.value=this.small[1].texture,this.page=new ue(new kt(2,2),this.lay),this.page.frustumCulled=!1,this.flat.add(this.page)}beat;once=new Le(4,4,{samples:4,generateMipmaps:!1,minFilter:De,magFilter:De,depthTexture:new fo(4,4,ro)});means=[0,1].map(()=>new Le(4,4,{type:je,depthBuffer:!1,generateMipmaps:!1,minFilter:J,magFilter:J}));small=[0,1].map(t=>new Le(4,4,{type:je,depthBuffer:!1,generateMipmaps:t===0,minFilter:t===0?_e:J,magFilter:J}));turn=0;beats=0;view=new me;then_=new me;crowd={value:0};steady=!0;uniforms;lay;keep;page;flat=new Me;halos;camera=new gt;seen="";clearing=new Pt;count=0;scale=1;longest=22;prepare(t,a,e){let o=t.getRenderTarget();t.setRenderTarget(this.once);let c=t.compileAsync(a,e);return t.setRenderTarget(o),c}get span(){return Math.round(this.longest/(this.scale*this.scale))}get settled(){return this.count>=this.span}draw(t,a,e,o,c,s=!1,r=!1){let n=t.getDrawingBufferSize(this.uniforms.size.value),d=this.uniforms,p=Math.ceil(n.x*this.scale),x=Math.ceil(n.y*this.scale);if(this.once.width!==p||this.once.height!==x){let w=p*x>6e6?2:4;w!==this.once.samples&&(this.once.samples=w,this.once.dispose()),this.once.setSize(p,x)}if(this.means[0].width!==n.x||this.means[0].height!==n.y){for(let w of this.means)w.setSize(n.x,n.y);for(let w of this.small)w.setSize(Math.ceil(n.x/4),Math.ceil(n.y/4));this.seen="",s=!0}e.updateMatrixWorld();let b=[...e.matrixWorld.elements,...e.projectionMatrix.elements].join(),l=!1;b!==this.seen||s?(l=this.seen!==""&&!s&&this.steady,this.seen=b,this.count=l?Math.min(this.count,8):0):r&&this.steady&&(l=!0,this.count=Math.min(this.count,8));let m=t.getRenderTarget(),f=t.autoClear,h=t.getClearAlpha();if(t.getClearColor(this.clearing),t.autoClear=!1,this.view.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d.back.value.copy(this.view).invert(),d.eye.value.setFromMatrixPosition(e.matrixWorld),this.count<this.span||c){let w=++this.count,_=++this.beats,L=e.projectionMatrix,M=L.elements[8],g=L.elements[9],y=(T,R)=>{let P=1,E=0;for(;T;)P/=R,E+=P*(T%R),T=Math.floor(T/R);return E},S=this.keep.uniforms.shake.value;if(S.set(0,0),w>1){let T=_%128+1;S.set(y(T,2)-.5,y(T,3)-.5),L.elements[8]+=S.x*2/p,L.elements[9]+=S.y*2/x}this.beat.value=_*.61803%1,t.setClearColor(0,0),t.setRenderTarget(this.once),t.clear(),t.render(a,e),L.elements[8]=M,L.elements[9]=g;let v=this.keep.uniforms,F=this.means[this.turn^1];v.before.value=this.means[this.turn].texture,v.now.value.copy(d.back.value),v.size.value.copy(n),v.share.value=l?Math.max(.1,1/w):1/Math.min(w,this.span),v.moving.value=l,v.scale.value=d.scale.value=p===n.x?1:p/n.x,this.page.material=this.keep,t.setRenderTarget(F),t.render(this.flat,this.camera),this.turn^=1,this.then_.copy(this.view),this.halos.forEach((T,R)=>{T.uniforms.from.value=R?this.small[0].texture:this.means[this.turn].texture,T.uniforms.size.value.set(R?this.small[0].width:n.x,R?this.small[0].height:n.y),this.page.material=T,t.setRenderTarget(this.small[R]),t.render(this.flat,this.camera)})}d.earth.value=o,d.moon.value=this.means[this.turn].texture,t.setRenderTarget(m),t.setClearColor(this.clearing,h),this.page.material=this.lay,t.render(this.flat,this.camera),t.autoClear=f}};var to=class{constructor(t,a,e,o=e){this.size=t;this.middle=a;this.reach=e;this.deep=o;this.target=new Le(t,t,{generateMipmaps:!1,minFilter:De,magFilter:De});let c=new fo(t,t,ro);c.compareFunction=lr,c.minFilter=c.magFilter=J,this.target.depthTexture=c}size;middle;reach;deep;target;matrix=new me;scene=new Me;camera=new pr(-1,1,1,-1,1,80);last=new U;plain=new it({glslVersion:ot,colorWrite:!1,side:rr,vertexShader:"precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"precision highp float;void main(){}"});add(t,a=this.scene){let e=new ue(t,this.plain);e.frustumCulled=!1,a.add(e)}again(){this.last.set(0,0,0)}draw(t,a){if(this.last.angleTo(a)<9e-4&&this.last.lengthSq())return!1;this.last.copy(a);let e=this.camera,o=this.reach;e.left=e.bottom=-o,e.right=e.top=o,e.near=1,e.far=2*this.deep+2,e.updateProjectionMatrix(),e.up.set(0,0,1),Math.abs(a.z)>.9&&e.up.set(1,0,0),e.position.copy(this.middle).addScaledVector(a,this.deep+1),e.lookAt(this.middle),e.updateMatrixWorld(),this.matrix.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse);let c=t.getRenderTarget(),s=t.autoClear;return t.autoClear=!0,t.setRenderTarget(this.target),t.render(this.scene,e),t.setRenderTarget(c),t.autoClear=s,!0}};var Jo={Backlight:[.16,.07,.022,0,.6,0,.05,0,0,17],Bark:[.16,.1,.065,0,.9,0,.05,0,0,7],"Bottle amber":[.33,.095,.012,0,.02,0,.05,0,0,21],"Bottle blue":[.1,.25,.55,0,.02,0,.05,0,0,21],"Bottle clear":[.93,.97,.96,0,.02,0,.05,0,0,21],"Bottle green":[.05,.17,.05,0,.02,0,.05,0,0,21],Boucle:[.46,.385,.3,0,.95,0,.05,.35,0,4],Brass:[.8,.52,.2,1,.22,0,.05,0,0,0],"Brass brushed":[.8,.55,.265,.92,.17,0,.05,0,0,2],"Cabin window":[.05,.05,.06,0,.45,0,.05,0,0,10],Carpet:[.2,.145,.1,0,.95,0,.05,.25,0,4],"Carpet blue":[.027,.046,.075,0,.95,0,.05,.25,0,4],China:[.84,.81,.765,0,.16,.7,.05,0,0,0],Coffee:[.03,.012,.006,0,.12,0,.05,0,0,0],Curtain:[.66,.57,.46,0,.85,0,.05,.3,0,18],"Deck floor":[.15,.168,.195,0,.5,.45,.1,0,0,25],"Denim blue":[.05,.1,.21,0,.86,0,.05,.3,0,5],"Door white":[.72,.7,.67,0,.42,.45,.2,0,0,0],"Drinking glass":[1,1,1,0,0,0,.05,0,0,21],Duvet:[.8,.76,.69,0,.88,0,.05,.3,0,18],"Enamel panel":[.7,.68,.65,0,.42,.45,.2,0,0,0],"Enamel shell":[.8,.765,.72,0,.32,1,.05,0,0,1],"Enamel white":[.8,.765,.72,0,.32,1,.05,0,0,1],"Felt dark":[.022,.024,.02,0,.95,0,.05,.3,0,18],"Frosted glass":[.86,.92,.94,0,.42,0,.05,0,0,23],"Fur cream":[.7,.56,.39,0,.7,0,.05,.3,0,0],Glass:[1,1,1,0,0,0,.05,0,0,24],"Glass blue":[.03,.09,.17,0,.06,1,.05,0,0,0],Hole:[.012,.012,.013,0,.5,0,.05,0,0,0],Insulation:[.6,.58,.55,0,.42,.45,.2,0,0,0],Label:[.72,.66,.54,0,.7,0,.05,0,0,26],"Label dark":[.03,.035,.05,0,.6,0,.05,0,0,0],"Lamp opal":[.55,.48,.4,0,.45,0,.05,0,0,10],"Lamp small":[.55,.48,.4,0,.45,0,.05,0,0,10],"Leaf broad":[.025,.085,.026,0,.24,0,.05,0,.45,8],"Leaf fern":[.085,.2,.03,0,.5,0,.05,0,.45,8],"Leaf grass":[.12,.215,.045,0,.45,0,.05,0,.45,8],"Leaf ivy":[.04,.11,.026,0,.33,0,.05,0,.34,8],"Leaf pothos":[.058,.155,.028,0,.38,0,.05,0,.32,8],"Leather tan":[.36,.17,.075,0,.45,0,.05,0,0,0],"Light amber":[1,.54,.22,0,.45,0,.05,0,0,10],"Light cool":[.62,.86,1,0,.45,0,.05,0,0,10],"Light position":[1,.86,.66,0,.5,0,.05,0,0,10],"Light warm":[1,.58,.23,0,.5,0,.05,0,0,10],Linen:[.7,.62,.51,0,.9,0,.05,.3,0,18],Mirror:[.9,.9,.9,1,.02,0,.05,0,0,0],Moss:[.08,.11,.02,0,.95,0,.05,0,0,9],Nozzle:[.075,.062,.055,.9,.34,0,.05,0,0,0],"Oak edge":[.5,.37,.265,0,.46,0,.05,0,0,20],"Oak light":[.5,.37,.265,0,.46,0,.05,0,0,20],"Olive leaf":[.17,.21,.075,0,.5,0,.05,0,.45,8],Orange:[.8,.13,.022,0,.34,.5,.05,0,0,0],Pastry:[.55,.28,.09,0,.6,0,.05,0,0,0],"Petal coral":[.62,.17,.085,0,.6,0,.05,0,.35,27],"Petal white":[.74,.7,.62,0,.6,0,.05,0,.35,27],"Rubber black":[.012,.012,.014,0,.42,0,.05,0,0,0],"Screen frame":[.012,.012,.013,0,.35,0,.05,0,0,0],"Screen picture (swap the image here)":[.02,.02,.02,0,.35,0,.05,0,0,0],"Ship steel":[.62,.61,.6,.95,.3,0,.05,0,0,15],"Ship tiles":[.018,.018,.02,0,.62,0,.05,0,0,14],Soil:[.03,.02,.013,0,1,0,.05,0,0,9],"Solar cells":[.008,.018,.06,0,.2,1,.04,0,0,13],"Star sky":[.004,.01,.032,0,.25,1,.05,0,0,16],"Steel brushed":[.565,.54,.505,.8,.3,0,.05,0,0,2],"Steel dark":[.17,.17,.175,1,.36,0,.05,0,0,0],"Steel polished":[.7,.685,.66,1,.1,0,.05,0,0,19],"Steel rope":[.6,.58,.55,.9,.36,0,.05,0,0,0],"Steel warm":[.6,.555,.49,.8,.2,0,.05,0,0,2],Stem:[.095,.13,.045,0,.6,0,.05,0,0,0],"Stone green":[.02,.055,.042,0,.12,.6,.05,0,0,11],"Stone pot":[.6,.52,.43,0,.8,0,.05,0,0,6],"Stone white":[.47,.435,.385,0,.2,.6,.05,0,0,11],"Stripe blue":[.035,.13,.3,0,.34,.5,.05,0,0,0],"Velvet ivory":[.76,.67,.55,0,.85,0,.05,.3,0,18],"Wall blue":[.045,.075,.115,0,.5,.3,.05,0,0,0],"Wall cream":[.68,.6,.5,0,.92,0,.05,.3,0,18],Champagne:[.83,.7,.55,1,.12,0,.05,0,0,19],"Leather ivory":[.62,.525,.41,0,.45,.22,.22,.05,0,28],"Leather cognac":[.3,.112,.034,0,.42,.25,.2,.05,0,28],"Leather blue":[.04,.078,.16,0,.42,.25,.2,.08,0,28],"Hull plate":[.8,.765,.72,0,.34,.8,.1,0,0,1],"Station black":[.03,.031,.034,.25,.42,0,.05,0,0,0],"Station plate":[.66,.66,.645,.2,.4,0,.05,0,0,1],"Beta cloth":[.7,.68,.64,0,.9,0,.05,.2,0,18],Yellow:[.8,.48,.02,0,.45,0,.05,0,0,0],"Rail blue":[.02,.1,.36,0,.35,.4,.05,0,0,0],"Kapton gold":[.72,.4,.12,.75,.36,0,.05,0,0,29],Walnut:[.185,.094,.048,0,.4,.25,.18,0,0,3,0],"Walnut along":[.185,.094,.048,0,.4,.25,.18,0,0,3,2],"Walnut floor":[.235,.128,.07,0,.4,.3,.16,0,0,12],"Walnut lying":[.185,.094,.048,0,.4,.25,.18,0,0,3,1],Water:[.93,.97,1,0,0,0,.05,0,0,22]},xe={plain:0,leather:28,foil:29,enamel:1,brushed:2,wood:3,loops:4,denim:5,pot:6,bark:7,leaf:8,moss:9,glow:10,marble:11,boards:12,cells:13,tiles:14,ship:15,stars:16,backlight:17,cloth:18,polished:19,oak:20,glass:21,water:22,frosted:23,pane:24,deck:25,label:26,petal:27},Na=Object.keys(Jo);var At=i=>{let t=Na.indexOf(i);if(t<0)throw Error("No skin "+i);return String(t)},xi=`uniform highp sampler2D copies;
void copyOf(float id,out vec4 a,out vec4 b,out vec4 c,out vec4 d){int i=int(id+.5);ivec2 t=ivec2((i&1023)<<2,i>>10);a=texelFetch(copies,t,0);b=texelFetch(copies,t+ivec2(1,0),0);c=texelFetch(copies,t+ivec2(2,0),0);d=texelFetch(copies,t+ivec2(3,0),0);}
`,gi=`precision highp float;precision highp int;precision highp sampler2D;
in vec3 position;in vec2 oct,uv;in uint spot;in float id;
uniform mat4 projectionMatrix,viewMatrix;uniform highp sampler2D shapes;
${xi}
vec3 open(vec2 e){vec2 a=e/2047.*2.-1.;vec3 n=vec3(a,1.-abs(a.x)-abs(a.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
`,$o=gi+`uniform sampler2D baked,bakedLamps;uniform int guestN;uniform vec4 guestAt[23];
out vec3 P,G,L;out vec2 U;out vec4 A;out vec3 B;flat out float pick,mirrored;flat out ivec2 what;flat out vec4 grow;
void main(){
vec4 m0,m1,m2,m3;copyOf(id,m0,m1,m2,m3);int shape=int(m3.z+.5)<<1;vec4 box=texelFetch(shapes,ivec2(shape,0),0);vec4 v=vec4(box.xyz+position*box.w,1.);L=v.xyz;
P=vec3(dot(m0,v),dot(m1,v),dot(m2,v));vec3 n=open(oct);G=vec3(dot(m0.xyz,n),dot(m1.xyz,n),dot(m2.xyz,n));grow=vec4(normalize(vec3(m0.z,m1.z,m2.z)+1e-6),box.z+box.w*.5);U=uv/texelFetch(shapes,ivec2(shape+1,0),0).x;pick=id;
mirrored=dot(cross(m0.xyz,m1.xyz),m2.xyz)<0.?-1.:1.;what=ivec2(int(spot>>24u),int(m3.y+.5));
uint c=spot&0xffffffu;
if(m3.x<0.||c==0xffffffu){A=vec4(1.);B=vec3(0.);}
else{int k=int(m3.x+.5)+int(c);ivec2 at=ivec2(k&4095,k>>12);A=texelFetch(baked,at,0);B=texelFetch(bakedLamps,at,0).rgb;}
A*=A;B*=B*B;
if(guestN>0&&(${["Leather ivory","Leather cognac","Leather blue"].map(i=>"what.x=="+At(i)).join("||")})){
float open_=1.;for(int i=0;i<guestN;i++){vec3 d=P-guestAt[i].xyz;if(dot(d,d)>.9)continue;vec3 r=vec3(guestAt[i].w,.36,guestAt[i].w);float e=length(d/r);open_*=1.-.90*clamp(-dot(G,normalize(d/(r*r)+1e-5))*.55+.5,0.,1.)*exp(-max(e-1.,0.)*r.x/.13);}
A*=open_;B*=open_;
}
gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`,wi=gi+"void main(){vec4 a,b,c,d;copyOf(id,a,b,c,d);vec4 box=texelFetch(shapes,ivec2(int(d.z+.5)<<1,0),0);vec4 v=vec4(box.xyz+position*box.w,1.);gl_Position=projectionMatrix*viewMatrix*vec4(dot(a,v),dot(b,v),dot(c,v),1.);}",bi=`in vec3 P,G,L;in vec2 U;in vec4 A;in vec3 B;flat in float pick,mirrored;flat in ivec2 what;flat in vec4 grow;
layout(location=0) out vec4 pixel;
uniform vec4 look[${Na.length*3}];
`,yi=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
uniform vec3 cameraPosition;uniform float probing,debug;uniform sampler2D hide;
${ho}
${bi}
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
if(kind==${xe.enamel}){
vec2 w=flat_*.42;float a=tileAt(w).b,b=tileAt(w+vec2(.012,0.)).b,c=tileAt(w+vec2(0.,.012)).b;bend=(ax*(a-b)+ay*(a-c))*(zone==7?.055:mix(.055,.004,smoothstep(.9,.985,-N.y)));
if(zone==7){float t=tileAt(flat_*.083+.3).b,s=tileAt(vec2(flat_.x*.55,flat_.y*.045)).a;base*=.86+.20*t+.05*s;rough+=.10*s;coatRough+=.10*t;}
}else if(kind==${xe.brushed}){
float a=tileAt(U*vec2(.9,34.)).a,b=tileAt(U*vec2(.35,11.)+.37).a;
base*=.86+.28*mix(a,b,.4);rough+=.16*a;
vec3 t=dFdx(P)*dFdy(U.y)-dFdy(P)*dFdx(U.y);float l=dot(t,t);if(l>1e-20)bend=cross(N,t*inversesqrt(l))*(a-.5)*.05*(1.-smoothstep(.05,.30,finer.x*fwidth(U.y)*34.*18.));
}else if(kind==${xe.polished})rough+=.05*tileAt(flat_*.9).b;
else if(kind==${xe.wood}){
vec2 g=l2.z<.5?vec2(L.x+L.y,L.z):l2.z<1.5?vec2(L.y+L.z,L.x):vec2(L.x+L.z,L.y);
base=walnut(g+vec2(hash(floor(pick))*7.,0.),base,rough);
}else if(kind==${xe.boards}){
float r=floor(P.x/.145),x=fract(P.x/.145),y=P.z+hash(r+.5)*1.9,b=floor(y/1.9),h=hash2(vec2(r,b));
base=walnut(vec2(P.x+h*9.,y+h*5.),base,rough)*(.72+.46*h);
float w=finer.x*fwidth(P.x)/.145,e=min(x,1.-x),gap=1.-smoothstep(.006,.012+w,e),e2=min(fract(y/1.9),1.-fract(y/1.9))*13.1;gap=max(gap*min(1.,.02/max(w,.001)),(1.-smoothstep(.006,.012+w,e2))*min(1.,.02/max(w,.001)));
base*=1.-.75*gap;rough-=.05;bend=vec3(e<.03?(x<.5?-1.:1.)*.05:0.,0.,0.)*(1.-min(1.,w*8.));
}else if(kind==${xe.oak}){
vec2 g=what.x==${At("Oak light")}?(P.z>8.4?P.xy:vec2(U.y,P.y)):vec2(q.y>.6?P.z:P.y,q.x>.8?P.z:P.x);
float a=tileAt(vec2(g.x*3.3,g.y*.16)).b,f=tileAt(vec2(g.x*12.,g.y*.24)+.4).a,w=tileAt(vec2(g.x*.15,g.y*.02)+.7).b;
base=mix(vec3(.41,.29,.20),vec3(.51,.375,.265),smoothstep(.25,.5,a));base=mix(base,vec3(.59,.45,.335),smoothstep(.5,.75,a));
base=mix(base,vec3(.33,.225,.15),smoothstep(.40,.22,f)*.55);base=mix(base,vec3(.63,.50,.38),smoothstep(.35,.7,w)*.3);
}else if(kind==${xe.loops}){
bool wool=what.x==${At("Boucle")};float k=wool?3.4:5.6;vec2 w=flat_*k;const float e=.0012;
float h=tileAt(w).r,hx=tileAt(w+vec2(e,0.)).r,hy=tileAt(w+vec2(0.,e)).r;
bend=(ax*(h-hx)+ay*(h-hy))*(wool?2.2:1.9);
float big=tileAt(flat_*.13).b;
base*=(wool?mix(.88,1.52,h):mix(1.0,1.80,h))*(.90+.2*big);dark=mix(.62,1.07,h);
}else if(kind==${xe.leather}){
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
}else if(kind==${xe.foil}){
float a=tileAt(L.xy*.9+hash(pick)).b,b=tileAt(L.xy*.9+hash(pick)+vec2(.006,0.)).b,c=tileAt(L.xy*.9+hash(pick)+vec2(0.,.006)).b;bend=(ax*(a-b)+ay*(a-c))*1.3;
vec2 g=vec2(L.x/.085,(abs(L.y)-.44)/.084),f=abs(fract(g)-.5),w=finer.x*fwidth(g)+1e-4;float near_=1.-smoothstep(.2,.5,max(w.x,w.y));base*=(.80+.4*a)*(1.-.35*near_*max(smoothstep(.47-w.x,.485,f.x),smoothstep(.47-w.y,.485,f.y)));
}else if(kind==${xe.denim}){
vec4 t=tileAt(flat_*2.6);float s=t.g,big=tileAt(flat_*.31).b;
base=mix(vec3(.022,.041,.085),vec3(.042,.078,.155),smoothstep(.2,.6,s));base=mix(base,vec3(.09,.145,.24),smoothstep(.50,.95,s)*.5);base*=.82+.32*big;
bend=(ax*(s-tileAt(flat_*2.6+vec2(.0012,0.)).g)+ay*(s-tileAt(flat_*2.6+vec2(0.,.0012)).g))*.35;
}else if(kind==${xe.cloth}){
float s=tileAt(flat_*3.4).g,big=tileAt(flat_*.31).b;base*=(.86+.22*s)*(.92+.16*big);
bend=(ax*(s-tileAt(flat_*3.4+vec2(.0012,0.)).g)+ay*(s-tileAt(flat_*3.4+vec2(0.,.0012)).g))*.16;
}else if(kind==${xe.pot}){float a=tileAt(flat_*1.1).b;base=mix(vec3(.46,.39,.31),vec3(.68,.60,.50),smoothstep(.3,.7,a));bend=(ax*(a-tileAt(flat_*1.1+vec2(.004,0.)).b)+ay*(a-tileAt(flat_*1.1+vec2(0.,.004)).b))*.5;}
else if(kind==${xe.bark}){vec2 w=flat_*vec2(4.,1.1);float a=tileAt(w).b;base=mix(vec3(.045,.028,.018),vec3(.27,.18,.12),smoothstep(.3,.68,a));bend=(ax*(a-tileAt(w+vec2(.006,0.)).b)+ay*(a-tileAt(w+vec2(0.,.006)).b))*1.6;dark=smoothstep(.1,.5,a)*.5+.5;}
else if(kind==${xe.leaf}){
float r=hash(pick);
if(what.x==${At("Olive leaf")}){base=mix(vec3(.075,.115,.035),vec3(.17,.21,.075),smoothstep(0.,.55,r));base=mix(base,vec3(.36,.36,.16),smoothstep(.55,1.,r));if(!gl_FrontFacing)base=mix(base,vec3(.34,.37,.26),.6);}
else{float n=tileAt(L.xy*1.7+r).b;r=mix(r,n,.4);base=mix(base*.55,base*1.25,smoothstep(.1,.6,r));base=mix(base,base*vec3(2.0,1.55,1.5),smoothstep(.62,.95,r)*.7);float mid=abs(U.x-1.);base=mix(base*1.8+.02,base,smoothstep(0.,.07,mid));
if(L.z>0.)dark=mix(.16,1.,smoothstep(.0,.13,L.z))*(.40+.48*max(0.,dot(N,grow.xyz)));}
}else if(kind==${xe.deck}){
vec2 c=P.xz+vec2(0.,.75),g;float cut=1.;
if(zone==5){float r=length(c),k=(r-2.52)/.86;g=vec2(k,atan(c.y,c.x)*3.8197186*(k<0.?1.:1.)+.5*mod(floor(k),2.));cut=.86;if(r<2.52)g=vec2(.5,atan(c.y,c.x)*3.8197186);float w=finer.x*fwidth(r)/.86+.0035;vec2 e=vec2(min(fract(g.x),1.-fract(g.x)),min(fract(g.y),1.-fract(g.y))*r*.2618/.86);cut=smoothstep(.0,w,min(e.x-.0015,e.y-.0015));cut=mix(1.,cut,min(1.,.0055/w));}
else{g=P.xz/.72+vec2(.5,.02);vec2 w=finer.x*fwidth(g)+.0045,e=min(fract(g),1.-fract(g))-.0015;cut=min(smoothstep(0.,w.x,e.x),smoothstep(0.,w.y,e.y));cut=mix(1.,cut,min(1.,.007/max(w.x,w.y)));}
float px=finer.x*fwidth(P.x)+finer.x*fwidth(P.z),big=tileAt(P.xz*.23).b,flake=0.,tone=0.;vec2 wob=(tileAt(P.xz*2.1).bb-.5)*vec2(.016,-.013);
for(int i=0;i<2;i++){
float k=i==0?57.:93.,c_=i==0?.83:.54,s_=i==0?.56:-.84;vec2 f=mat2(c_,s_,-s_,c_)*(P.xz+wob)*k,id=floor(f),o=vec2(hash2(id),hash2(id+71.3));float h=hash2(id+13.7+float(i)*5.),r=.08+.34*h*h,d=length((fract(f)-.5-(o-.5)*(1.-2.*r))*vec2(1.,.75+.6*o.y))-r;
float m=(1.-smoothstep(-.06,.06+px*k,d))*step(.52,h);m=mix(m,.12,smoothstep(.3,1.,px*k));if(m>flake){flake=m;tone=o.x;}
}
base*=(.82+.36*big)*(.94+.12*hash2(floor(g)));base=mix(base,mix(vec3(.30,.33,.37),vec3(.62,.50,.34),step(.74,tone)),flake*.55);base*=mix(.35,1.,cut);coat*=cut;
}else if(kind==${xe.label}){
float r=hash(pick),a=atan(L.y,L.x)*.038,z=L.z-.045,w=finer.x*fwidth(z)+1e-5;vec3 ink=r<.3?vec3(.05,.10,.20):r<.55?vec3(.22,.05,.035):r<.8?vec3(.04,.11,.07):vec3(.05,.04,.035);
base=mix(base,base*vec3(.82,.76,.66),step(.6,fract(r*7.)));vec2 q=vec2(mod(a+.0597,.1194)-.0597,z);
float mark=1.-smoothstep(-w,w,abs(length(q-vec2(0.,.044))-.0085)-.0011),dot_=1.-smoothstep(-w,w,length(q-vec2(0.,.044))-.0042);
float band=1.-smoothstep(-w,w,abs(z-.0052)-.0030),rows=0.;for(int i=0;i<4;i++){float y=.0165+float(i)*.0045,half_=i==3?.017:.011-.002*float(i);rows=max(rows,(1.-smoothstep(-w,w,abs(z-y)-(i==3?.0016:.0006)))*step(abs(q.x),half_)*(i==3?step(.22,fract(q.x*330.+r*9.)):step(.3,hash2(vec2(floor(q.x*900.),float(i)+r)))));}
base=mix(base,ink,max(max(mark,dot_),max(band,rows))*.88);
}else if(kind==${xe.petal}){
float t=U.y-1.,x=U.x-1.,v=tileAt(vec2(x*3.1+hash(pick),t*.3)).a;base*=(.60+.55*t)*(.90+.18*v);base=mix(vec3(.60,.36,.045),base,smoothstep(.10,.36,t));dark=mix(.35,1.,smoothstep(.0,.55,t));
}else if(kind==${xe.moss}){float a=tileAt(flat_*3.).b;base*=mix(.5,2.1,smoothstep(.3,.7,a));dark=.5+a;}
else if(kind==${xe.marble}){
vec2 w=flat_*.42+tileAt(flat_*.21).bb*.35;float a=tileAt(w).b,b=tileAt(flat_*.9).b,v=abs(a-.5);bool green=what.x==${At("Stone green")};
base=mix(base,green?vec3(.010,.026,.021):vec3(.37,.33,.285),smoothstep(.35,.7,b)*.6);base=mix(base,green?vec3(.62,.66,.56):vec3(.17,.13,.10),(green?.45:.62)*(1.-smoothstep(.0,green?.03:.022,v)));rough=.14;
}else if(kind==${xe.cells}){
vec2 c=vec2(L.x/.085,(abs(L.y)-.44)/.084),f=abs(fract(c)-.5),w=finer.x*fwidth(c)+1e-4;float near_=1.-smoothstep(.10,.36,max(w.x,w.y)),own=hash(floor(pick)*.37+step(0.,L.y)),v=hash2(floor(c)+own*31.);
base=mix(vec3(.014,.021,.082),vec3(.034,.047,.165),mix(own,v,mix(.25,.75,near_)));
float e=max(max(f.x,f.y),f.x+f.y-.43),wd=max(w.x,w.y),line=smoothstep(.472-wd,.480+wd*.4,e);base=mix(base,vec3(.52,.40,.25),mix(.07,line*.92,near_));
float x=L.x/.0125,g=finer.x*fwidth(x);base=mix(base,vec3(.17,.14,.15),.26*smoothstep(.43-g,.46,abs(fract(x)-.5))*(1.-smoothstep(.2,.5,g))*(1.-line));rough=.24;bend=(ax*(v-.5)+ay*(fract(v*7.)-.5))*.012*near_;
}else if(kind==${xe.tiles}){
vec2 h=U*3.2,s=vec2(1.,1.7320508),a=mod(h,s)-s*.5,b=mod(h-s*.5,s)-s*.5,g=dot(a,a)<dot(b,b)?a:b;g=abs(g);float e=max(g.x,dot(g,vec2(.5,.8660254))),w=finer.x*fwidth(e)+.004;
float n=tileAt(U*.21).b;base=mix(vec3(.012),vec3(.036,.036,.039),n)*mix(1.,.25,smoothstep(.46-w,.475,e)*min(1.,.03/w));rough=.5+.2*n;
}else if(kind==${xe.ship}){
float n=tileAt(vec2(L.x*.23+L.y*.23,L.z*.04)).b,f=tileAt(vec2(L.x*.1,L.z*1.4)).a;base*=.78+.32*n;rough=.36+.14*n+.10*f;bend=ay*(f-.5)*.03;
}else if(kind==${xe.glow}){
float on=.10+2.6*globes;
if(what.x==${At("Light position")})glow=vec3(1.,.86,.66)*2.4;
else if(what.x==${At("Light warm")})glow=lampTone*on;
else if(what.x==${At("Light cool")})glow=base*(1.3+1.2*globes);
else if(what.x==${At("Lamp opal")}){float f=max(0.,dot(N,V));glow=mix(vec3(1.,.50,.22),vec3(1.,.74,.46),f)*(.12+1.15*globes)*mix(.30,1.,f*sqrt(f));}
else if(what.x==${At("Cabin window")})glow=vec3(1.,.74,.46)*.9;
else if(what.x==${At("Lamp small")})glow=vec3(1.,.52,.21)*(.2+1.8*globes);
else glow=vec3(1.,.54,.22)*(.25+2.2*globes);
base=vec3(.6);
}else if(kind==${xe.backlight}){float a=tileAt(flat_*.35+tileAt(flat_*.2).b*.3).b;vec3 c=mix(vec3(.72,.19,.03),vec3(.95,.36,.085),smoothstep(.25,.5,a));c=mix(c,vec3(1.,.54,.20),smoothstep(.5,.75,a));glow=c*(.05+.55*globes);}
else if(kind==${xe.stars}){vec3 c=floor(L*46.),o=vec3(hash2(c.xy+c.z*3.1),hash2(c.yz+c.x*7.7),hash2(c.zx+c.y*1.3))-.5;float d=length(fract(L*46.)-.5-o*.5),r=hash2(c.xz+c.y*5.3);glow=vec3(.75,.86,1.)*smoothstep(.16,.05,d)*step(.80,r)*(.4+1.6*fract(r*37.));}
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
if(kind==${xe.leaf}&&what.x!=${At("Olive leaf")}){vec3 to=normalize(V+normalize(grow.xyz+vec3(0.,.8,0.)));col+=(globes*B*lampMax*lampGain[zone]*5.*LAMPS+earthTone*A.rgb*.8)*dark*(.30*pow(max(0.,dot(M,to)),64.)+.008);}
col+=glow;
if(any(isnan(col))||any(isinf(col)))col=vec3(0.);
if(debug>.5){pixel=debug<1.5?vec4(A.rgb,1.):debug<2.5?vec4(vec3(A.a),1.):debug<3.5?vec4(develop(B*lampMax*LAMPS*3.),1.):debug<4.5?vec4(N*.5+.5,1.):vec4(vec3(float(zone&1),float((zone>>1)&1),float(zone>>2)),1.);return;}
pixel=vec4(develop(col),kind==${xe.glow}||kind==${xe.backlight}?.98039:1.);
}`,Ti=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
uniform vec3 cameraPosition;uniform float probing;
${ho}
${bi}
void main(){
int kind=int(look[what.x*3+2].y+.5),zone=what.y;vec3 tint=look[what.x*3].rgb;
vec3 N=normalize(G),V=normalize(cameraPosition-P);if(dot(N,V)<0.)N=-N;
float nv=dot(N,V),f=.030+.97*pow(1.-nv,5.);bool pane=kind==${xe.pane};
if(pane)f=(gl_FrontFacing==(mirrored>0.))?1.6*f/(1.+f):0.;
else f=kind==${xe.water}?f*.6:f*1.3+.03;
if(f<=0.)discard;
vec3 R=reflect(-V,N),c=mirror(P+N*.03*(pane?0.:1.),R,.035,zone);
float s=max(0.,dot(R,sunWay));c+=sunTone*sunAt(P+R*.02,sunWay)*(smoothstep(.99985,.99996,s)*14.+.05*pow(s,900.));
if(kind==${xe.glass}||kind==${xe.frosted}){
float clear=kind==${xe.frosted}?0.:step(.9,tint.r),edge=pow(1.-nv,2.);
vec3 lit=earthTone*.35+lampTone*globes*lampGain[zone]*.35+sunTone*.05;
float a=kind==${xe.frosted}?.62:clear>.5?.06+.25*edge:.45+.45*edge;
pixel=vec4(develop(c)*f+develop(tint*lit*(clear>.5?.5:1.))*a,min(1.,f+a));return;
}
pixel=vec4(develop(c)*f,f+(pane?.025:.05));
}`,Mi=`precision highp float;precision highp int;precision highp sampler2D;
in vec3 position,next;in vec3 side;in float id,root;
uniform mat4 projectionMatrix,viewMatrix;uniform vec4 box;uniform vec3 cameraPosition;uniform sampler2D baked,bakedLamps;uniform float pixelSize;uniform vec2 part;
${xi}
out vec3 P,D;out vec4 A;out vec3 B;out float along;
void main(){
vec4 m0,m1,m2,m3;copyOf(id,m0,m1,m2,m3);vec4 p=vec4(box.xyz+position*box.w,1.),n=vec4(box.xyz+next*box.w,1.);
vec3 a=vec3(dot(m0,p),dot(m1,p),dot(m2,p)),b=vec3(dot(m0,n),dot(m1,n),dot(m2,n));D=normalize(b-a)*side.z;P=a;along=side.y;
vec3 v=cameraPosition-a;float d=length(v),last=part.x<1.?smoothstep(0.,.18,1.-float(gl_VertexID/10)/(part.x*part.y)):1.,w=mix(.00135,.00025,along)/part.x*(part.x<1.?1.1:1.);w=max(w,pixelSize*d*.42)*last;
P+=normalize(cross(D,v))*side.x*w;
int k=int(m3.x+root+.5);ivec2 at=ivec2(k&4095,k>>12);A=texelFetch(baked,at,0);B=texelFetch(bakedLamps,at,0).rgb;A*=A;B*=B*B;
gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`,ki=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
uniform vec3 cameraPosition;uniform float probing;
${ho}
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
}`;function _i(i,t){let a=new Uint32Array(t),e=t/3,o=i.length-16,c=new Uint32Array(32),s=new Uint32Array(16),r=1+e,n=0,d=0,p=0,x=0,b=0,l=()=>{let m=0,f=128;for(let h=0;f>127;h+=7)f=i[r++],m|=(f&127)<<h;return d=d+(m>>>1^-(m&1))>>>0};for(let m=1;m<=e;m++){let f=i[m],h=f>>4,w=f&15;if(h<15){let _=c[p-1-h*2&31],L=c[p-2-h*2&31],M;w?w<13?M=s[x-1-w&15]:M=s[x++&15]=w===13?--d:w===14?++d:l():M=s[x++&15]=n++,c[p++&31]=L,c[p++&31]=M,c[p++&31]=M,c[p++&31]=_,a[b++]=_,a[b++]=L,a[b++]=M}else{let _=w>13,L=_?i[r++]:i[o+w],M=L>>4,g=L&15;_&&!L&&(n=0);let y=w===15?l():n++,S=M?_&&M===15?l():s[x-M&15]:n++,v=g?_&&g===15?l():s[x-g&15]:n++;s[x++&15]=y,(!M||_&&M===15)&&(s[x++&15]=S),(!g||_&&g===15)&&(s[x++&15]=v),c[p++&31]=y,c[p++&31]=S,c[p++&31]=S,c[p++&31]=v,c[p++&31]=v,c[p++&31]=y,a[b++]=y,a[b++]=S,a[b++]=v}}return a}var Bs="globe.jpg",Ai=["cinema","passage","restaurant","stairs","hall","hotel","room","observatory","hull","ship","wing","screen"],er=["cinema passage restaurant stairs screen hull ship wing","cinema passage restaurant stairs hall screen hull ship wing","passage restaurant stairs hall hotel cinema screen hull ship wing","stairs hall hotel observatory room hull ship wing","stairs hall hotel room observatory hull ship wing","hall hotel stairs observatory hull ship wing","room hotel hull ship wing",Ai.join(" ")].map(i=>{let t=i.split(" ");return Ai.map(a=>t.includes(a))});async function Li(){return Promise.all(["station-shape.bin","station-shape-2.bin","station-light.bin"].map(async i=>new Response(new Blob([await uo(i)]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()))}function Es(){let t=new Uint8Array(4194304),a=(b,l,m=b)=>{let f=l*7919+13,h=()=>(f=Math.imul(f^f>>>15,2246822519)+2654435769|0,f^=f>>>13,(f>>>0)/4294967296),w=new Float32Array(b*m),_=new Float32Array(b*m);for(let L=0;L<w.length;L++){let M=h()*6.28318;w[L]=Math.cos(M),_[L]=Math.sin(M)}return(L,M)=>{let g=L*b/1024,y=M*m/1024,S=Math.floor(g),v=Math.floor(y),F=g-S,T=y-v,R=F*F*F*(F*(F*6-15)+10),P=T*T*T*(T*(T*6-15)+10),E=(j,Y)=>{let ce=(v+Y)%m*b+(S+j)%b;return w[ce]*(F-j)+_[ce]*(T-Y)},B=E(0,0),O=E(0,1);return(B+(E(1,0)-B)*R)*(1-P)+(O+(E(1,1)-O)*R)*P}},e=new Float32Array(1024*1024);{let b=77,l=()=>{b=b+1831565813|0;let f=Math.imul(b^b>>>15,1|b);return f=f+Math.imul(f^f>>>7,61|f)^f,((f^f>>>14)>>>0)/4294967296},m=66;for(let f=0;f<m*m;f++){let h=(f%m+1.1*l())*1024/m,w=(Math.floor(f/m)+1.1*l())*1024/m,_=7+l()*9,L=.55+l()*.45,M=l()*6.283,g=Math.cos(M),y=Math.sin(M),S=l()*6.283,v=3.4+l()*3.4,F=.12+.55*l(),T=Math.ceil(v*_/2.1),R=4.2+l()*1.2;for(let P=0;P<=T;P++){let E=S+v*P/T,B=_*(1-.45*P/T)*(1+.1*Math.sin(E*3+f)),O=B*Math.cos(E),j=B*L*Math.sin(E),Y=h+O*g-j*y,ce=w+O*y+j*g,ze=F+.08*Math.sin(Math.PI*P/T),Ae=Math.round(Y),C=Math.round(ce),Se=Math.ceil(R);for(let le=-Se;le<=Se;le++)for(let Qe=-Se;Qe<=Se;Qe++){let pe=((Ae+Qe-Y)**2+(C+le-ce)**2)/(R*R);if(pe>=1)continue;let Pe=ze-.32+.32*Math.sqrt(1-pe)+.03*Math.sin(P*1.3+Qe*.9-le*.7),k=(C+le&1023)*1024+(Ae+Qe&1023);Pe>e[k]&&(e[k]=Pe)}}}}let o=a(256,3),c=[4,8,16,32,64,128].map((b,l)=>a(b,10+l)),s=a(170,30,14),r=a(14,31,170),n=a(340,40),d=a(128,41),p=b=>Math.max(0,Math.min(255,b*255));for(let b=0,l=0;b<1024;b++)for(let m=0;m<1024;m++,l+=4){t[l]=p(e[b*1024+m]*1.27),t[l+1]=p(.5+.62*(s(m,b)+r(m,b)));let f=0,h=.62;for(let w of c)f+=w(m,b)*h,h*=.6;t[l+2]=p(.5+f*.95),t[l+3]=p(.5+.75*n(m,b)+.35*d(m,b))}let x=new Be(t,1024,1024);return x.wrapS=x.wrapT=Ie,x.generateMipmaps=!0,x.minFilter=_e,x.magFilter=J,x.anisotropy=8,x.needsUpdate=!0,x}function qs(){let t=new Float32Array(262144),a=(r,n,d)=>{let p=Math.imul(r*374761393+n*668265263+d*1442695041|0,1274126177);return p=Math.imul(p^p>>>13,1103515245),((p^p>>>16)>>>0)/4294967296};for(let[r,n,d,p]of[[30,.74,1,.26],[67,.26,2,.22]]){let x=new Float32Array(r*r),b=new Float32Array(r*r),l=new Float32Array(r*r);for(let m=0;m<r;m++)for(let f=0;f<r;f++){let h=m*r+f;x[h]=.5+(a(f,m,d)-.5)*.92,b[h]=.5+(a(f,m,d+9)-.5)*.92,l[h]=.82+.18*a(f,m,d+5)}for(let m=0;m<512;m++)for(let f=0;f<512;f++){let h=(f+1.6*Math.sin(m*6.2832/512*5))*r/512,w=(m+1.6*Math.sin(f*6.2832/512*4))*r/512,_=Math.floor(h),L=Math.floor(w),M=9,g=9,y=1,S=0,v=0;for(let T=-1;T<=1;T++)for(let R=-1;R<=1;R++){let P=((L+T)%r+r)%r*r+((_+R)%r+r)%r,E=_+R+x[P]-h,B=L+T+b[P]-w,O=E*E+B*B;O<M&&(M=O,y=l[P],S=E,v=B)}for(let T=-1;T<=1;T++)for(let R=-1;R<=1;R++){let P=((L+T)%r+r)%r*r+((_+R)%r+r)%r,E=_+R+x[P]-h,B=L+T+b[P]-w,O=E-S,j=B-v,Y=Math.hypot(O,j);Y>1e-4&&(g=Math.min(g,((E+S)*O+(B+v)*j)/(2*Y)))}let F=Math.min(1,Math.max(0,g/p));t[m*512+f]+=n*F*F*(3-2*F)*y}}let e=new Uint8Array(512*512*4),o=r=>Math.max(0,Math.min(255,r*255)),c=(r,n)=>t[(n&511)*512+(r&511)];for(let r=0,n=0;r<512;r++)for(let d=0;d<512;d++,n+=4)e[n]=o(.5+.9*(c(d-1,r)-c(d+1,r))),e[n+1]=o(.5+.9*(c(d,r-1)-c(d,r+1))),e[n+2]=o(c(d,r)),e[n+3]=255;let s=new Be(e,512,512);return s.wrapS=s.wrapT=Ie,s.generateMipmaps=!0,s.minFilter=_e,s.magFilter=J,s.anisotropy=8,s.needsUpdate=!0,s}function Si(){let i,t=()=>i??={tile:Es(),hide:qs()},a={},e=d=>d.replaceAll("LAMPS","1.0000"),o=new it({name:"station",glslVersion:ot,side:dt,vertexShader:$o,fragmentShader:e(yi),uniforms:a}),c=new it({name:"glass",glslVersion:ot,side:dt,vertexShader:$o,fragmentShader:e(Ti),uniforms:a,transparent:!0,depthWrite:!1,blending:Aa,blendSrc:ea,blendDst:qo,blendSrcAlpha:ea,blendDstAlpha:qo});function s(){let d=new ha,p=new Me;d.setAttribute("position",new ct(new Float32Array(9),3));for(let x of[o,c]){let b=new ue(d,x);b.frustumCulled=!1,p.add(b)}return p}async function r(d,p,x){let b=new Uint8Array(p[0].byteLength+p[1].byteLength);b.set(new Uint8Array(p[0])),b.set(new Uint8Array(p[1]),p[0].byteLength);let l=new DataView(b.buffer).getUint32(0,!0),m=JSON.parse(new TextDecoder().decode(b.subarray(4,4+l))),f=b.subarray(4+l),h=u=>f.subarray(u[0],u[0]+u[1]),w=(u,z,V,q=1)=>{let W=h(u),K=new Uint16Array(z*V);for(let $=0;$<V;$++){let we=2*$*z,oe=we+z,Q=0;for(let ae=0;ae<z;ae++){let ie=W[we+ae]|W[oe+ae]<<8;Q+=ie>>>1^-(ie&1),K[ae*V+$]=(Q&65535)*q}}return K},_=(u,z)=>{let V=h(u),q=new Uint32Array(z),W=0;for(let K=0;K<z;K++){let $=V[K]|V[z+K]<<8|V[2*z+K]<<16;W+=$>>>1^-($&1),q[K]=W}return q},L=m.patches,M=4096,g=Math.ceil(L/M),y=new Uint8Array(p[2]),S=new Uint8Array(M*g*4),v=new Uint8Array(M*g*4);{let u=[0,0,0,0,0,0,0];for(let z=0;z<L;z++){for(let q=0;q<7;q++)u[q]=u[q]+y[q*L+z]&255;let V=z*4;S[V+1]=u[1],S[V]=u[0]+u[1]&255,S[V+2]=u[2]+u[1]&255,S[V+3]=u[3],v[V+1]=u[5],v[V]=u[4]+u[5]&255,v[V+2]=u[6]+u[5]&255}}let F=u=>{let z=new Be(u,M,g);return z.needsUpdate=!0,z},T=new ua(await Qt(Bs));T.flipY=!1,T.needsUpdate=!0,T.colorSpace=nr,T.wrapS=Ie,T.generateMipmaps=!0,T.minFilter=_e;let R=Ht.at.map((u,z)=>new Vo(z===0||z===2?384:256,{type:je,generateMipmaps:!0,minFilter:_e})),P=new Vo(4),E=[10.2,33],B=[new U(0,.7,1.7),new U(0,.7,21.3),new U(0,-1.5,11.5)],O=new to(x,B[0].clone(),E[0],24),j=new to(x,new U(0,-1,11.5),E[1],44),Y=[];for(let u of Na){let z=Jo[u];Y.push(new he(z[0],z[1],z[2],z[3]),new he(z[4],z[5],z[6],z[7]),new he(z[8],z[9],z[10]??0,0))}let ce=u=>u.map(z=>new U(z[0],z[1],z[2])),ze=0;for(let u of m.parts)ze+=u.crowd?u.count:u.inst.length;let Ae=Math.ceil(ze/1024),C=new Float32Array(4096*Ae*4),Se=new Be(C,4096,Ae,yt,Ya),le=new Float32Array(m.parts.length*8);m.parts.forEach((u,z)=>le.set([u.lo[0],u.lo[1],u.lo[2],u.size,u.us],z*8));let Qe=new Be(le,m.parts.length*2,1,yt,Ya);Qe.needsUpdate=!0,Object.assign(a,{...d,baked:{value:F(S)},bakedLamps:{value:F(v)},lampMax:{value:m.lampmax},tile:{value:t().tile},hide:{value:t().hide},globe:{value:T},copies:{value:Se},shapes:{value:Qe},look:{value:Y},probing:{value:0},finer:{value:new de(1,0)},expose:{value:1},night:{value:0},debug:{value:0},sunNear:{value:O.target.depthTexture},sunFar:{value:j.target.depthTexture},nearMatrix:{value:O.matrix},farMatrix:{value:j.matrix},shadowTexel:{value:new de(1/x,1/x)},shadowReach:{value:new de(...E)},pixelSize:{value:.001},boxAt:{value:ce(Ht.at)},boxLo:{value:ce(Ht.lo)},boxHi:{value:ce(Ht.hi)},lampGain:{value:[...Ht.lamps]},crowd:{value:0},crowdShade:{value:O.target.depthTexture},crowdMatrix:{value:new me},guestN:{value:0},guestAt:{value:Array.from({length:23},()=>new he)}}),R.forEach((u,z)=>a["room"+z]={value:u.texture});let pe=new it({name:"shadow",glslVersion:ot,colorWrite:!1,side:dt,vertexShader:wi,fragmentShader:"precision highp float;void main(){}",uniforms:a}),Pe=u=>(u.frustumCulled=!1,u.matrixAutoUpdate=!1,u),k=new co,ge=new co,se=[],$e=(u,z,V)=>{let q=Pe(new ue(u,z));return q.name=V.name,q},ft=[],ee=0,Ce=0,He=0,Ze=[],Ee=[],Kt=new Int32Array(512),ia;m.parts.forEach((u,z)=>{let V=h(u.skin),q=h(u.none),W=_(u.spot,u.n),K=new Uint32Array(u.n),$=u.kind==="glass",we=m.mats.map(D=>Na.indexOf(D));for(let D=0;D<u.n;D++)K[D]=(we[V[D]]<<24|(q[D>>3]>>7-(D&7)&1?16777215:W[D]))>>>0;let oe=new ct(w(u.pos,u.n,3,u.f),3,!0),Q=new ct(w(u.nor,u.n,2),2),ae=new ct(w(u.uv,u.n,2),2),ie=new ct(K,1);ie.gpuType=ir;let ke=_i(h(u.ix),u.ix[2]),ve=new ct(u.n<65536?new Uint16Array(ke):ke,1),Ve=[],fe=[];{let D=0;for(let Z of u.cn)fe.push(D),Ve.push(Z.map(N=>{let H=D;return D+=N,H}));fe.push(D)}let X=u.crowd?u.count:u.inst.length,Te=u.crowd?new Float32Array(h(u.m).slice().buffer):null,Ue=u.crowd?h(u.pz):null,Oe=u.crowd?h(u.zn):null,be=new U(...u.ball[0].slice(0,3)),Re=u.ball[0][3],It=[],Ca=new Map,ka=[],Jt=[],Qa=ve.array instanceof Uint16Array?5123:5125,A=ve.array.BYTES_PER_ELEMENT,G=(D,Z,N,H)=>{let re=new jt;re.setAttribute("position",oe),H&&(re.setAttribute("oct",Q),re.setAttribute("uv",ae),re.setAttribute("spot",ie)),re.setAttribute("id",new qt(new Float32Array([Z]),1)),re.setIndex(ve),re.instanceCount=1;let Ne=D.length,Ge={mesh:$e(re,N,u),geometry:re,starts:new Int32Array(Ne),counts:new Int32Array(Ne),ones:new Int32Array(Ne).fill(1),n:0,entries:D};return Ge.mesh.onAfterRender=Ke=>{if(Ge.n<2)return;let nt=Ke.getContext();if(ia===void 0&&(ia=nt.getExtension("WEBGL_multi_draw")),ia){for(let Fe=1;Fe<Ge.n;Fe++)Kt[Fe-1]=Ge.starts[Fe]*A;ia.multiDrawElementsInstancedWEBGL(nt.TRIANGLES,Ge.counts,1,Qa,Kt,0,Ge.ones,0,Ge.n-1)}else for(let Fe=1;Fe<Ge.n;Fe++)nt.drawElementsInstanced(nt.TRIANGLES,Ge.counts[Fe],Qa,Ge.starts[Fe]*A,1)},Ge};for(let D=0;D<X;D++){let Z=ee++,N=Z*16,H=u.crowd?null:u.inst[D],re,Ne;if(H){for(let ye=0;ye<12;ye++)C[N+ye]=H[ye];C[N+12]=H[12],re=H[13],Ne=H[14];let tt=H[15];if(tt&&(tt[0]==="door"||tt[1]!=="Wing root")){let ye=H.slice(0,12),Nt=new me().set(ye[0],ye[1],ye[2],ye[3],ye[4],ye[5],ye[6],ye[7],ye[8],ye[9],ye[10],ye[11],0,0,0,1);ft.push(tt[0]==="door"?{id:Z,rest:Nt,door:tt[1]}:{id:Z,rest:Nt,wing:{what:tt[1],k:tt[2],side:tt[3]}})}}else C.set(Te.subarray(D*12,D*12+12),N),C[N+12]=u.base<0?-1:u.base+D*u.nc,re=Ue[D],Ne=Oe[D];C[N+13]=re,C[N+14]=z;let Ge=Math.hypot(C[N],C[N+4],C[N+8]),Ke=C[N]*be.x+C[N+1]*be.y+C[N+2]*be.z+C[N+3],nt=C[N+4]*be.x+C[N+5]*be.y+C[N+6]*be.z+C[N+7],Fe=C[N+8]*be.x+C[N+9]*be.y+C[N+10]*be.z+C[N+11],lt=Re*Ge;if(z===m.fur.group&&Ee.push(Z),u.cut){let tt=u.ball.map((ye,Nt)=>({ids:[Z],x:C[N]*ye[0]+C[N+1]*ye[1]+C[N+2]*ye[2]+C[N+3],y:C[N+4]*ye[0]+C[N+5]*ye[1]+C[N+6]*ye[2]+C[N+7],z:C[N+8]*ye[0]+C[N+9]*ye[1]+C[N+10]*ye[2]+C[N+11],r:ye[3]*Ge,one:ye[3]*Ge,zone:Ne,part:z,bit:He++,piece:Nt}));ka.push(G(tt,Z,o,!0)),Jt.push(G(tt,Z,pe,!1),G(tt,Z,pe,!1)),It.push(...tt);continue}if(!u.crowd){It.push({ids:[Z],x:Ke,y:nt,z:Fe,r:Ne===10?lt+(Math.abs(Ke)>9?1:0):lt,one:lt,zone:Ne,part:z,bit:He++,piece:0});continue}let zt=[Math.floor(Ke/2),Math.floor(nt/2),Math.floor(Fe/2),Ne].join(),mt=Ca.get(zt);if(!mt)Ca.set(zt,{ids:[Z],x:Ke,y:nt,z:Fe,r:lt,one:lt,zone:Ne,part:z,bit:He++,piece:0});else{let tt=Math.hypot(Ke-mt.x,nt-mt.y,Fe-mt.z);if(tt+lt>mt.r){let ye=(mt.r+tt+lt)/2,Nt=(ye-mt.r)/Math.max(tt,1e-6);mt.x+=(Ke-mt.x)*Nt,mt.y+=(nt-mt.y)*Nt,mt.z+=(Fe-mt.z)*Nt,mt.r=ye}mt.ids.push(Z)}}It.push(...Ca.values()),Ce+=u.k/3*X;let te=(D,Z,N)=>{let H=new jt;H.setAttribute("position",oe),N&&(H.setAttribute("oct",Q),H.setAttribute("uv",ae),H.setAttribute("spot",ie));let re=new qt(new Float32Array(X),1);return re.setUsage(so),H.setAttribute("id",re),H.setIndex(ve),H.setDrawRange(fe[D],fe[D+1]-fe[D]),H.instanceCount=0,{geometry:H,id:re,mesh:$e(H,Z,u)}},I=u.name.startsWith("Screw"),ne={entries:It,sets:u.cut?[]:u.lv.map((D,Z)=>te(Z,$?c:o,!0)),cuts:ka,from:Ve,glass:$,screw:I,shape:u,care:$||/^\w+\/(?!outside)/.test(u.name)?6:1};for(let D of[...ne.sets,...ka])($?ge:k).add(D.mesh);if(!$&&!I){let D=u.lv.reduce((N,H,re)=>H<=(u.crowd?.008:.0021)?re:N,0),Z=u.lv.length;ne.shade=[{level:D,cuts:Jt.filter((N,H)=>!(H&1)),set:u.cut?void 0:te(D,pe,!1)},{level:Z,cuts:Jt.filter((N,H)=>H&1),set:u.cut?void 0:te(Z,pe,!1)}],[O,j].forEach((N,H)=>{let re=ne.shade[H];re.set&&N.scene.add(re.set.mesh);for(let Ne of re.cuts)N.scene.add(Ne.mesh)})}se.push(ne)});let wt=new me,Ct=new me,Mt=Object.entries(m.doors).map(([u,[z,V,q]])=>{let W=new me().fromArray(z).transpose();return{k:Number(u),hinge:W,back:W.clone().invert(),open:V,slide:!!q,now:q?1:0,want:0,at:new U().setFromMatrixPosition(W)}}),et=Object.fromEntries(Object.entries(m.wings).map(([u,z])=>[u,new me().fromArray(z).transpose()])),bt=(u,z)=>{let V=z.elements,q=u*16;for(let W=0;W<3;W++)for(let K=0;K<4;K++)C[q+W*4+K]=V[K*4+W]},Ot=new me().set(1,0,0,0,0,0,1,0,0,-1,0,0,0,0,0,1),Lt=1,sa=new Map;for(let u of se)for(let z of u.entries)z.ids.length===1&&sa.set(z.ids[0],z);function na(u){Lt=u;let z=1.02,V=12.85,q=2*z-.0016,W=q/2,K=.016+(q-.016)*u,$=Math.sqrt(Math.max(0,z*z-K*K/4)),we=Math.atan2($,K/2);for(let oe of ft)if(oe.wing){let{what:Q,k:ae,side:ie}=oe.wing,ke=[V+(ae-1)*K,0,0],ve=0,Ve=4;Q==="Panela"?ve=-we:Q==="Panelb"?(ke=[ke[0]+K/2,0,$],ve=we):Q==="Mast bay"?(ke=[Math.max(V-1.24,V+(ae-1)*W-(1-u)*(26*W-.05)),0,0],Ve=.9):ke=[V+13*K,0,0],wt.makeRotationY(ve),wt.setPosition(ke[0],ke[1],ke[2]),wt.premultiply(et[ie]),bt(oe.id,wt);let fe=sa.get(oe.id);fe&&(fe.x=wt.elements[12],fe.y=wt.elements[13],fe.z=wt.elements[14],fe.r=Ve)}Se.needsUpdate=!0,pt=!0,O.again(),j.again()}function Fa(u,z){let V=!1;for(let q of Mt){if(u&&(q.want=Math.abs(u.y-1.4-q.at.y)<1.2&&Math.hypot(u.x-(q.slide?0:q.at.x),u.z-q.at.z)<(q.slide?2.3:1.45)?1:0),Math.abs(q.now-q.want)<.001)continue;let W=z/(q.slide?1.15:.9);q.now+=Tt.clamp(q.want-q.now,-W,W),V=!0;let K=q.now*q.now*(3-2*q.now);q.slide?Ct.makeTranslation(q.open*(K-1),0,0):Ct.makeRotationZ(q.open*K),wt.copy(q.hinge).multiply(Ct).multiply(q.back);for(let $ of ft)if($.door===q.k){let we=wt.clone().multiply($.rest);bt($.id,we);let oe=sa.get($.id);oe&&(oe.r=2.6)}}return V&&(Se.needsUpdate=!0,pt=!0),V}for(let u of sa.values())ft.some(z=>z.id===u.ids[0]&&z.door)&&(u.r=2.6);{let u=m.fur,z=w(u.pos,u.n*5,3),V=h(u.root),q=u.n*10,W=new Uint16Array(q*3),K=new Uint16Array(q*3),$=new Float32Array(q*3),we=new Float32Array(q),oe=new Uint32Array(u.n*24),Q=Math.floor(u.n*.6180339),ae=(ve,Ve)=>Ve?ae(Ve,ve%Ve):ve;for(;ae(Q,u.n)>1;)Q++;for(let ve=0,Ve=0,fe=0;ve<u.n;ve++)for(let X=0,Te=ve*Q%u.n;X<5;X++){let Ue=(Te*5+X)*3,Oe=X<4?Ue+3:Ue-3;for(let be of[-1,1]){for(let Re=0;Re<3;Re++)W[Ve*3+Re]=z[Ue+Re],K[Ve*3+Re]=z[Oe+Re];$.set([be,X/4,X<4?1:-1],Ve*3),we[Ve]=V[Te]|V[u.n+Te]<<8,Ve++}if(X<4){let be=(ve*5+X)*2;oe.set([be,be+1,be+2,be+1,be+3,be+2],fe),fe+=6}}let ie={position:new ct(W,3,!0),next:new ct(K,3,!0),side:new ct($,3),root:new ct(we,1)},ke=new ct(oe,1);Ce+=u.n*8*Ee.length,n=Pe(new co);for(let[ve,Ve]of Ee.entries()){let fe=new jt;for(let[Oe,be]of Object.entries(ie))fe.setAttribute(Oe,be);fe.setIndex(ke),fe.setAttribute("id",new qt(new Float32Array([Ve]),1)),fe.instanceCount=1;let X=new it({name:"sheepskin",glslVersion:ot,side:dt,vertexShader:Mi,fragmentShader:e(ki),uniforms:{...a,box:{value:new he(...u.lo,u.size)},part:{value:new de(1,u.n)}}}),Te=Pe(new ue(fe,X)),Ue=se[u.group].entries[ve];Te.renderOrder=900,n.add(Te),Ze.push({mesh:Te,entry:Ue,part:X.uniforms.part.value})}k.add(n)}let qe=Pe(new ue(new kt(We.half*2,We.high*2).translate(We.x,We.y,We.z),new it({name:"film",glslVersion:ot,vertexShader:"precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fragmentShader:"precision highp float;out vec4 pixel;void main(){pixel=vec4(0.);}"})));qe.renderOrder=901,qe.visible=!1,k.add(qe);let Gt=new ha;Gt.setAttribute("position",new ct(new Float32Array(h(m.proxy.pos).slice().buffer),3)),Gt.addGroup(0,m.proxy.fixed,0),Gt.addGroup(m.proxy.fixed,m.proxy.n-m.proxy.fixed,1);let la=()=>new mr({color:0,side:dt}),ut=la(),Dt=Pe(new ue(Gt,[la(),ut])),Ye={ship:!0,screen:!1,small:!0,fine:!0,all:!1},xa=new dr,Je=new me,ht=new Float32Array(17),pt=!0,Yt=0,za=-1,ga=1080,Wt=1250,Ka=(u,z)=>{if(!u)return;let V=u.id.array,q=u.geometry.instanceCount===z.length;for(let W=0;W<z.length;W++)V[W]!==z[W]&&(V[W]=z[W],q=!1);u.geometry.instanceCount=z.length,u.mesh.visible=z.length>0,q||(u.id.clearUpdateRanges(),u.id.addUpdateRange(0,z.length),u.id.needsUpdate=!0)},wa=u=>(u!==9||Ye.ship)&&(u!==11||Ye.screen),Xt=m.see.wide,St=m.see.rows,ca=new Uint16Array(h(m.see.map).slice().buffer),Wa=new Uint8Array(St*Xt);{let u=h(m.see.bits);for(let z=0;z<St;z++)for(let V=0;V<Xt;V++)Wa[z*Xt+V]=u[V*St+z]^(z?Wa[(z-1)*Xt+V]:0)}function Co(u){if(Ye.all)return null;let z=-1;if(pa(u)!==7){let q=Math.floor((u.x+5.8)/1.45),W=Math.floor((u.y+4)/1.45),K=Math.floor((u.z+5.8)/1.45);q>=0&&W>=0&&K>=0&&q<8&&W<7&&K<24&&(z=(K*7+W)*8+q)}else{let q=[u.x,u.y-.3,u.z-11.5],W=q.map(Math.abs),K=W[0]>=W[1]&&W[0]>=W[2]?0:W[1]>=W[2]?1:2;if(Math.hypot(...q)>=15){let $=we=>Math.min(5,Math.max(0,Math.floor((we/W[K]+1)*3)));z=1344+((K*2+(q[K]>0?1:0))*6+$(q[(K+2)%3]))*6+$(q[(K+1)%3])}}let V=z<0?0:ca[z];return V?Wa.subarray((V-1)*Xt,V*Xt):null}function vt(u,z,V,q,W=1e9){Yt=0;let K=V*Math.min(1,(Ye.fine?2200:Wt)/ga),$=z?.planes,we=er[q],oe=[],Q=Co(u);for(let ae of se){let ie=ae.shape.lv,ke=ae.care,ve=ie.map(()=>[]),Ve=X=>{if(!we[X.zone]||!wa(X.zone)||Q&&!(Q[X.bit>>3]>>(X.bit&7)&1))return-1;let Te=X.x-u.x,Ue=X.y-u.y,Oe=X.z-u.z,be=Math.max(.05,Math.sqrt(Te*Te+Ue*Ue+Oe*Oe)-X.r);if(be>W||X.one*2*V/be<1.3)return-1;if($){for(let Re of $)if(Re.normal.x*X.x+Re.normal.y*X.y+Re.normal.z*X.z+Re.constant<-X.r)return-1}return be},fe=X=>{let Te=ie.length-1;for(;Te&&ie[Te]*ke*K/X>=(Te>1?1.05:.85);)Te--;return Te};if(!ae.screw||Ye.small){for(let X of ae.cuts){let Te=[];for(let Ue of X.entries){let Oe=Ve(Ue);Oe>=0&&Te.push([Oe,Ue])}Te.sort((Ue,Oe)=>Ue[0]-Oe[0]),X.n=Te.length,X.mesh.visible=X.n>0,X.n&&(Te.forEach(([Ue,Oe],be)=>{let Re=fe(Ue),It=ae.shape.cn[Re][Oe.piece];be?X.starts[be]=ae.from[Re][Oe.piece]:X.geometry.setDrawRange(ae.from[Re][Oe.piece],It),X.counts[be]=It,Yt+=It/3}),oe.push([Te[0][0],X.mesh]))}if(!ae.cuts.length)for(let X of ae.entries){let Te=Ve(X);Te>=0&&ve[fe(Te)].push([Te,X.ids])}}else for(let X of ae.cuts)X.n=0,X.mesh.visible=!1;ae.sets.forEach((X,Te)=>{let Ue=ve[Te];Ue.sort((be,Re)=>be[0]-Re[0]);let Oe=[];for(let be of Ue)for(let Re of be[1])Oe.push(Re);Ka(X,Oe),Yt+=Oe.length*X.geometry.drawRange.count/3,!ae.glass&&Ue.length&&oe.push([Ue[0][0]+Te*.005,X.mesh])})}if(oe.sort((ae,ie)=>ae[0]-ie[0]),oe.forEach((ae,ie)=>ae[1].renderOrder=ie),n.visible=we[0]&&Ye.small&&Math.hypot(u.x,u.y-2,u.z-4)<16,n.visible)for(let ae of Ze){let ie=ae.entry,ke=Math.max(.05,Math.hypot(ie.x-u.x,ie.y-u.y,ie.z-u.z)-ie.r);ae.mesh.visible=!(Q&&!(Q[ie.bit>>3]>>(ie.bit&7)&1))&&!$?.some(ve=>ve.normal.x*ie.x+ve.normal.y*ie.y+ve.normal.z*ie.z+ve.constant<-ie.r),ae.part.x=Math.min(1,Math.max(.12,.0014*V/ke)),ae.mesh.geometry.setDrawRange(0,Math.ceil(m.fur.n*ae.part.x)*24),ae.mesh.visible&&(Yt+=m.fur.n*ae.part.x*8)}qe.visible=Ye.screen&&we[11]}function Ia(u,z,V){Je.multiplyMatrices(u.projectionMatrix,u.matrixWorldInverse);let q=!pt&&V===za&&ht[16]===z;for(let W=0;W<16;W++)Math.abs(ht[W]-Je.elements[W])>1e-5&&(q=!1,ht[W]=Je.elements[W]);q||(ht[16]=z,za=V,pt=!1,ga=z,xa.setFromProjectionMatrix(Je),vt(u.position,xa,z/(2*Math.tan(u.fov*Math.PI/360)),V))}let Rt=-1,fa="",ba=!1,ya=(u,z)=>{let V=u.last;return!(V.angleTo(z)<9e-4&&V.lengthSq())},Bt=new U,Ta=new U;function Zt(u,z,V,q){Bt.set(0,0,1),Math.abs(z.z)>.9&&Bt.set(1,0,0),Ta.crossVectors(z,Bt).normalize(),Bt.crossVectors(Ta,z).normalize();let W=K=>{if(!wa(K.zone))return!1;let $=K.x-V.x,we=K.y-V.y,oe=K.z-V.z,Q=q+K.r;return Math.abs($*Bt.x+we*Bt.y+oe*Bt.z)<Q&&Math.abs($*Ta.x+we*Ta.y+oe*Ta.z)<Q};for(let K of se){let $=K.shade?.[u];if(!$)continue;if($.set){let Q=[];if(!(u&&K.shape.crowd&&K.shape.size<.05)){for(let ae of K.entries)if(W(ae))for(let ie of ae.ids)Q.push(ie)}Ka($.set,Q)}let we=K.shape.cn[$.level],oe=K.from[$.level];for(let Q of $.cuts){Q.n=0;let ae=-1;for(let ie of Q.entries)W(ie)&&(oe[ie.piece]===ae?Q.counts[Q.n-1]+=we[ie.piece]:(Q.starts[Q.n]=oe[ie.piece],Q.counts[Q.n++]=we[ie.piece]),ae=oe[ie.piece]+we[ie.piece]);Q.mesh.visible=Q.n>0,Q.geometry.setDrawRange(Q.starts[0],Q.counts[0])}}}function Ro(u,z,V){let q=V===7?-2:V===0||V===5?0:V===3||V===1?2:1,W=String(Ye.ship)+Ye.screen;(q!==-2&&q!==Rt||W!==fa)&&(q!==-2?Rt=q:Rt<0&&(Rt=0),fa=W,O.middle.copy(B[Rt]),O.again(),j.again());let K=ya(O,z);K&&(Zt(0,z,B[Rt],E[0]),O.draw(u,z));let $=(!K||!ba)&&ya(j,z);return $&&(Zt(1,z,B[2],E[1]),j.draw(u,z)),ba=!0,K||$}let Ft=new vr(.05,60,R[0]),xt=new Me;xt.background=null;let Ma=Ht.at.map(()=>({sun:new U,tone:-1,lamps:-1,screen:!1,room:-1})),Ut=0,ma=[[0],[1],[2],[4],[4,5],[5],[6]];function ja(u,z,V,q=!1){if(z===6||z===4){let oe=1e9;Oo.forEach((Q,ae)=>{let ie=Math.hypot(V.x-Q.side*2.4,V.z-(Q.lo+Q.hi)/2);ie<oe&&(oe=ie,Ut=ae)})}let W=a.sunWay.value,K=a.sunTone.value.g+a.earthTone.value.g*3,$=a.globes.value,we=q?Ht.at.map((oe,Q)=>Q):[z,...[0,1,2,3,4,5,6].filter(oe=>oe!==z&&er[z][[0,1,2,4,5,7,6][oe]])].filter(oe=>oe<7);for(let oe of we){let Q=Ma[oe];if(!q&&W.angleTo(Q.sun)<.02&&Math.abs(K-Q.tone)<.04+.06*Q.tone&&Math.abs($-Q.lamps)<.08&&Q.screen===Ye.screen&&(oe!==6||Q.room===Ut))continue;if(Q.sun.copy(W),Q.tone=K,Q.lamps=$,Q.screen=Ye.screen,Q.room=Ut,oe===6){let fe=Oo[Ut];a.boxAt.value[6].set(fe.side*2.4,-2.2,(fe.lo+fe.hi)/2),a.boxLo.value[6].set(fe.side>0?.8:-4.4,-3.8,fe.lo),a.boxHi.value[6].set(fe.side>0?4.4:-.8,-.95,fe.hi)}let ae=k.parent,ie=u.autoClear,ke=u.getClearColor(new Pt),ve=u.getClearAlpha(),Ve=Ye.small;Ft.renderTarget=R[oe],Ft.position.copy(a.boxAt.value[oe]),Ft.updateMatrixWorld(),Ye.small=!1,vt(Ft.position,null,120,[0,1,2,3,4,5,6][oe],14),Ye.small=Ve,xt.add(k),a.probing.value=1;for(let fe=0;fe<7;fe++)a["room"+fe].value=P.texture;if(qe.visible=!1,n.visible=!1,u.autoClear=!0,u.setClearColor(0,0),Ft.update(u,xt),a.probing.value=0,R.forEach((fe,X)=>a["room"+X].value=fe.texture),u.autoClear=ie,u.setClearColor(ke,ve),ae?.add(k),pt=!0,!q)return!0}return q}let da=new br({...m.nav,h:w(m.nav.at,m.nav.shape[0]*m.nav.shape[1]*m.nav.shape[2],1)});return Se.needsUpdate=!0,{targets:[O,j,R,P],solidMat:o,define:e,solid:k,glass:ge,proxy:Dt,chairs:u=>m.parts.filter(z=>z.name===u&&z.inst).slice(0,1).flatMap(z=>z.inst.map(V=>({at:new U(V[3],V[7],V[11]),ahead:new U(V[1],V[5],V[9]).normalize()}))),uniforms:a,triangles:Ce,floor:da,shown:Ye,pick:Ia,shadows:Ro,look:ja,foldWings:na,openDoors:Fa,zoneAt:pa,doors:Mt,groups:se,sees:u=>er[u][0],get count(){return Yt},get wings(){return Lt},again(){O.again(),j.again()},refresh(){ut.visible=Ye.ship,pt=!0,fa="x"}}}let n;return{shells:s,preparePatterns:t,createModel:r}}function Po(i){let t=new Set;function a(e){if(!(!e||typeof e!="object"||ArrayBuffer.isView(e)||t.has(e))){if(t.add(e),e.isTexture){e.image?.close?.(),e.dispose();return}if(e.isRenderTarget||e.isBufferGeometry){e.dispose();return}if(e.isMaterial){a(e.uniforms),a(e.map),e.dispose();return}if(e.isObject3D){a(e.geometry),a(e.material),a(e.children),e.sky&&a(e.sky),e.steady&&a(e.steady);return}if(e instanceof Map||e instanceof Set){for(let o of e.values())a(o);return}if(!(e instanceof ArrayBuffer||e instanceof EventTarget||e.isWebGLRenderer))for(let o of Object.values(e))a(o)}}a(i)}var Sa=Tt.clamp;function il(i,t={}){let a=i.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"});if(!a)throw Error("WebGL 2 unavailable");let e=a,o=new xr({canvas:i,context:e,antialias:!1}),c=new Me,s=new mo(60,1,.05,400),r=new AbortController,{signal:n}=r,d=gr.slice(),p=d,{createModel:x,shells:b,preparePatterns:l}=Si(),m=!1,f=!1,h=!1,w=!1,_=0,L=()=>{},M=[c],g=()=>n.throwIfAborted(),y=P=>(m&&(Po(P),g()),M.push(P),P),S=()=>{},v,F=R().then(P=>{g(),v=P});function T(){if(!m){m=!0,f=!1,r.abort(),cancelAnimationFrame(_);try{L(),document.pointerLockElement===i&&document.exitPointerLock(),Po(M)}finally{M.length=0,c.clear();try{o.dispose()}finally{o.forceContextLoss()}}}}return{ready:F,dispose:T,places:qa,seats:d,camera:s,renderer:o,get film(){return v.film},get view(){return v.view},get frames(){return v?.frames??0},start(){!m&&v&&!f&&(f=!0,v.start())},stop(){f=!1,cancelAnimationFrame(_),_=0,v?.stop()},player(P){v?.player(P)},playing(P){w!==P&&(w=P,v?.redraw())},calm(P){h=P,v?.calm(P)},creatures(P){return v?.invite(P)},moment(P){v?.goTo(P)},sit(P){v?.go("sit",P)},go(P,E,B=!1){v?.go(P,E,B)},press(P,E){v?.press(P,E)},zoom(P){v?.zoom(P)},look(P,E){v?.turnBy(P,E)},redraw(){v?.redraw()}};async function R(){let E=()=>{!_&&f&&!document.hidden&&!m&&(_=requestAnimationFrame(A=>{try{fe(A)}catch(G){f=!1,t.onError?.(G)}}))},B=y(hi(o,c,s,E,S,!0)),O=yr(o,!!t.lite);L=()=>O.dispose();let j={...B.light,lampTone:{value:new Pt(1,.6,.27)},globes:{value:0},filmGain:{value:1},filmOn:{value:0},beat:{value:0},film:{value:O.texture},tiltSin:{value:0},tiltCos:{value:1}},Y=new zo(j.film,We,j.beat);Y.longest=22,Y.steady=!0;let ce=y(b()),ze=setTimeout(()=>{m||y(l())},30),Ae=Y.prepare(o,ce,s);L=()=>{clearTimeout(ze),O.dispose()},y(Y);let[C]=await Promise.all([Li().then(A=>(g(),x(j,A,4096))).then(y),B.jobs,Ae]);if(g(),!B.ready)throw Error("Earth preparation failed");for(let[A,G,te]of[["Dining chair | denim blue","Restaurant chair",1.17],["Bar stool | denim blue","Bar stool",1.42],["Club chair","Armchair",1.12]])for(let I of C.chairs(A))d.some(ne=>ne.at.distanceTo(I.at)<.5)||d.push({id:d.length,label:G,kind:"chair",at:I.at,turn:new Xa().setFromAxisAngle(new U(0,1,0),Math.atan2(-I.ahead.x,-I.ahead.z)),eye:new U(0,te,.04)});c.add(C.solid,C.glass,C.proxy);let Se=new Be(new Uint8Array([0,0,0,255]),1,1);Se.needsUpdate=!0,y(Se),c.traverse(A=>{A.matrixAutoUpdate=A===B.space});let le=null,Qe=!1,pe=!1;async function Pe(A){if(Qe=A,le){A&&le.retry(),le.show(A),K=!0,Zt="",C.refresh(),E();return}if(!A||pe||m)return;pe=!0;let G;try{let{createGuests:te}=await import("./station-guests.js?v=9101439bcaf2e219");if(g(),!Qe)return;G=await te(o,C.uniforms,O,E,{lite:!!t.lite}),g(),G.onFailure(()=>{m||t.onGuestError?.()}),G.settings.lively=!h,G.show(!1),await Y.prepare(o,G.sample(),s),g(),c.add(G.root),le=G,G.show(Qe),K=!0,Zt="",E()}catch(te){throw G?.dispose(),G&&Po(G.root),te}finally{pe=!1}}let k={kind:"back",seat:wr,place:"door",yaw:0,tilt:0,far:19,fov:58},ge=new U(0,1.5,7.4),se=new U,$e=new Xa,ft=new Xa,ee=new U,Ce=new U(1,0,0),He=new U(0,1,0),Ze=1.5,Ee=1,Kt=new U,ia=new Xa,wt=58,Ct=58,Mt=new Set,et={x:0,y:0},bt={x:0,y:0},Ot=new U,Lt=(A,G)=>{et.x+=A,et.y=Sa(k.tilt+et.y+G,-1.5,1.5)-k.tilt,h&&sa(),E()},sa=()=>{k.yaw+=et.x,k.tilt+=et.y,et.x=et.y=bt.x=bt.y=0},na=()=>Math.abs(et.x)+Math.abs(et.y)>1e-5||Math.abs(bt.x)+Math.abs(bt.y)>2e-4;function Fa(A){if(!na()){et.x=et.y=bt.x=bt.y=0;return}let G=10.5,te=Math.max(1,Math.ceil(A/.006)),I=A/te;for(let ne=0;ne<te;ne++)for(let D of["x","y"]){bt[D]+=(et[D]*G*G-2*G*bt[D])*I;let Z=bt[D]*I;et[D]-=Z,D==="x"?k.yaw+=Z:k.tilt=Sa(k.tilt+Z,-1.5,1.5)}}let qe=0,Gt=new U,la=new U(We.x,We.y,We.z),ut=(A,G)=>{ee.copy(G).sub(A),k.yaw=Math.atan2(ee.x,-ee.z),k.tilt=Math.atan2(ee.y,Math.hypot(ee.x,ee.z))};function Dt(){if(k.kind==="sit"){let A=d[k.seat];se.copy(A.eye).applyQuaternion(A.turn).add(A.at)}else if(k.kind==="place")se.set(...qa[k.place].eye);else if(k.kind==="back")se.set(0,3.24,7.95);else if(k.kind==="walk")se.set(ge.x,Ze+1.66,ge.z);else if(k.kind==="tour")if(vi(qe,se,Gt))ut(se,Gt);else{let A=(qe-_t)/(Ua-_t);k.yaw=-.5-A*3.7,k.tilt=-.34+.3*A,ee.set(0,0,1).applyAxisAngle(Ce,k.tilt).applyAxisAngle(He,-k.yaw),se.set(0,.2,11.5).addScaledVector(ee,40-6*A)}$e.setFromAxisAngle(He,-k.yaw).multiply(ft.setFromAxisAngle(Ce,k.tilt)),k.kind==="outside"&&(ee.set(0,0,1).applyQuaternion($e),se.set(0,.4,11.5).addScaledVector(ee,k.far))}let Ye=C.floor;function xa(){let A=k.kind==="outside"||k.kind==="back"||k.kind==="tour"&&qe>=_t?new U(0,1.5,7.3):se.clone();if(k.kind==="sit"){let I=d[k.seat];A.copy(I.at).addScaledVector(ee.set(0,0,-1).applyQuaternion(I.turn),1)}let G=A.y===1.5?1.5:k.kind==="tour"?se.y-1.62:k.kind==="sit"?d[k.seat].kind==="hanging"?d[k.seat].at.y-.92:d[k.seat].at.y:A.y>-.3?Math.max(0,A.y-1.6):-3.8,te=Ye.near(A.x,A.z,G)??new U(0,1.5,7.3);ge.copy(te),Ze=te.y}function Je(A,G=A==="place"?k.place:k.seat,te=!1){if(m||A==="place"&&(typeof G!="string"||!Object.hasOwn(qa,G))||A==="sit"&&(typeof G!="number"||!d[G]||vt&&(G===17||G===18)))return;let I=pa(se);et.x=et.y=bt.x=bt.y=0,Ot.set(0,0,0),(A==="outside"||A==="tour")&&ca(),A==="walk"&&k.kind!=="walk"&&(xa(),k.tilt=Sa(k.tilt,-.35,.3)),se.lengthSq()&&(Kt.copy(s.position),ia.copy(s.quaternion),wt=s.fov,Ee=te||h?1:0);let ne=k.kind;if(k.kind=A,typeof G=="string"?k.place=G:k.seat=G,k.fov=58,A==="sit"&&k.seat>=Za){let Z=new U(0,0,-1).applyQuaternion(d[k.seat].turn);Dt(),k.yaw=Math.atan2(Z.x,-Z.z),k.tilt=-.12,k.fov=66}else if(A==="sit")Dt(),ut(se,la),k.tilt=O.film==="none"&&!vt?-.05:k.tilt*.8,O.film==="none"&&!vt&&(k.yaw*=.4),k.fov=62;else if(A==="place")Dt(),ut(se,new U(...qa[k.place].look)),k.fov=qa[k.place].fov;else if(A==="tour")qe=0,Dt(),k.fov=64;else if(A==="back")k.yaw=0,k.tilt=-.1,k.fov=57;else if(A==="outside"){{let Z=B.light.sunWay.value;k.yaw=[-1.2,1.95,-1.95,1.2].map(N=>[N,-Math.sin(N)*Z.x+Math.cos(N)*Z.z]).sort((N,H)=>H[1]-N[1])[0][0]}k.tilt=-.19,k.far=45,k.fov=42}else k.fov=66,(ne==="outside"||ne==="back")&&(k.yaw=0);if(Dt(),A==="sit"&&k.seat<Za&&vt){let Z=$e.clone().invert();for(let N of[-We.half,We.half])for(let H of[-We.high,We.high]){let re=ee.set(We.x+N,We.y+H,We.z).sub(se).applyQuaternion(Z);if(re.z>=-.3)continue;let Ne=Math.max(Math.abs(re.x)/1.45,Math.abs(re.y))/(-re.z*.96);k.fov=Math.max(k.fov,Math.min(108,Tt.radToDeg(2*Math.atan(Ne))))}}let D=pa(se);Ee<1&&D!==I&&!(D<3&&I<3&&Math.abs(Kt.x)<1&&Math.abs(se.x)<1)&&(Ee=1,ht=1),Ee>=1&&(K=!0),t.onView?.(A,k.seat),E()}let ht=0,pt=-1,Yt=0,za=0,ga=0,Wt=!1,Ka=!1,wa=null,Xt=0,St=new de;function ca(){Wt&&(Wt=!1,St.set(0,0),delete i.dataset.free,document.pointerLockElement===i&&document.exitPointerLock())}function Wa(){i.style.opacity="1",Je(qe>=_t?"outside":"walk")}function Co(A){let G=(ne,D)=>Number(Mt.has(ne))-Number(Mt.has(D)),te=G("d","a"),I=G("w","s");if(ee.set(te,0,-I),(te||I)&&ee.multiplyScalar((Mt.has("shift")?3.6:1.7)/Math.hypot(te,I)),Ot.lerp(ee,1-Math.exp(-A*(te||I?9:12))),!te&&!I&&Ot.length()<.02&&Ot.set(0,0,0),Ot.lengthSq()>0){let ne=A*Ot.length();ee.copy(Ot).applyAxisAngle(He,-k.yaw).multiplyScalar(A);let D=Math.max(1,Math.ceil(ne/.03)),Z=(N,H)=>{let re=Ye.at(ge.x+N,ge.z+H,ge.y);return re===null?!1:(ge.set(ge.x+N,re,ge.z+H),!0)};for(let N=0;N<D;N++)if(!Z(ee.x/D,ee.z/D)&&!Z(ee.x/D,0)&&!Z(0,ee.z/D)){let H=Math.hypot(ee.x,ee.z)/D,re=Math.atan2(ee.z,ee.x);Z(H*.7*Math.cos(re+.8),H*.7*Math.sin(re+.8))||Z(H*.7*Math.cos(re-.8),H*.7*Math.sin(re-.8))}}Ze+=(ge.y-Ze)*(1-Math.exp(-A*11)),Math.abs(ge.y-Ze)<5e-4&&(Ze=ge.y)}let vt=null,Ia="",Rt=!1,fa=new me,ba=new me,ya=new he,Bt=new U;function Ta(){let A=p.slice(0,Za),G=A.map(I=>I.turn.clone().invert()),te=0;for(let I=0;I<9;I++)for(let ne=0;ne<6;ne++){Bt.set(We.x+We.half*(I/4-1),We.y+We.high*(ne/2.5-1),We.z).sub(se);let D=Bt.length();Bt.divideScalar(D),A.some((Z,N)=>{if(k.kind==="sit"&&N===k.seat)return!1;let H=se.clone().sub(Z.at).applyQuaternion(G[N]),re=Bt.clone().applyQuaternion(G[N]);for(let[Ne,Ge,Ke,nt]of Z.kind==="hanging"?[[-.5,.1,.66,0]]:Z.kind==="daybed"?[[.1,.72,.6,.6]]:Z.kind==="sack"?le?.on&&le.taken(N)?[[-.19,.36,.4,.25],[.1,.62,.27,0]]:[[-.19,.36,.4,.25]]:[[.1,.72,.48,.2]]){let Fe=(nt-H.z)/re.z;if(Fe<=0||Fe>D)continue;let lt=H.x+re.x*Fe,zt=H.y+re.y*Fe;if(Math.abs(lt)<Ke&&zt>Ne&&zt<Ge)return!0}return!1})&&te++}return te>2}let Zt="";function Ro(){if(!vt){Zt="";return}let A=[...s.matrixWorld.elements,s.fov,i.clientWidth,i.clientHeight].join(),G=A!==Zt;Zt=A;let te=i.clientWidth,I=i.clientHeight,{half:ne,high:D,x:Z,y:N,z:H}=We;fa.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse);let re=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([Fe,lt])=>(ya.set(Z+Fe*ne,N+lt*D,H,1).applyMatrix4(fa),[ya.x,ya.y,ya.w]));if(G&&(Rt=s.position.z<=H+.05||re.some(([Fe,lt,zt])=>zt<.3||Math.abs(Fe)>zt||Math.abs(lt)>zt)||k.kind==="place"||k.kind==="outside"||ke>2||Ta()),vt.hasAttribute("data-corner")!==Rt&&vt.toggleAttribute("data-corner",Rt),Rt)return;let Ne=1920,Ge=1080;ba.set(2*ne/Ne,0,0,Z-ne,0,-2*D/Ge,0,N+D,0,0,0,H,0,0,0,1),fa.multiply(ba),ba.set(te/2,0,0,te/2,0,-I/2,0,I/2,0,0,0,0,0,0,0,1);let Ke=ba.multiply(fa).elements;Ke[8]=Ke[9]=Ke[11]=Ke[14]=Ke[2]=Ke[6]=0,Ke[10]=1;let nt=`matrix3d(${Ke.map(Fe=>+Fe.toPrecision(9)).join(",")})`;(nt!==Ia||!vt.style.transform)&&(Ia=nt,Object.assign(vt.style,{position:"absolute",left:"0",top:"0",width:Ne+"px",height:Ge+"px",transformOrigin:"0 0",transform:nt}))}let Ft=[[1,1,1],[.72,1,1],[.5,1,1],[.5,.82,1],[.42,.67,1],[.36,.5,1],[.33,.5,.75],[.3,.5,.5]],xt=0,Ma=0,Ut=0,ma=0,ja=!1,da=0,Pa=0,u="",z=0,V=0,q=-1,W=0,K=!0,$=[],we=e.getExtension("EXT_disjoint_timer_query_webgl2"),oe=we&&e.createQuery(),Q=!1,ae=()=>({lamps:.8,hush:.45});function ie(A){if(!A||Ut<24||Ee<1||($.push(A),$.length<14))return;let G=[...$].sort((D,Z)=>D-Z)[$.length>>1],te=V>0&&V<G*550;if($.length<60&&(G<.036||te))return;$.length=0,z=G<.0185||te&&V<G*330?Math.max(1,z+1):G>.025&&!te?Math.min(-1,z-1):0;let I=Ft.length-1,ne=G>.036&&!te?Math.min(I,xt+(G>.09?4:G>.055?3:2)):z<=-2?Math.min(I,xt+1):z>=6?Math.max(0,xt-1):xt;ne!==xt&&(Ft[ne][2]!==Ft[xt][2]&&(da=0),xt=ne,z=0)}let ke=0,ve=1,Ve=!1;function fe(A){if(_=0,!f||m||document.hidden||!i.clientWidth||!i.clientHeight)return;let G=ja;ja=!1;let te=Ma?Math.min(.2,Math.max(0,(A-Ma)/1e3)):0,I=Math.min(.05,te);Ma=A;let ne=(Xe,$t)=>Number(Mt.has(Xe))-Number(Mt.has($t));{let Xe=ne("arrowright","arrowleft"),$t=ne("arrowup","arrowdown");(Xe||$t)&&Lt(Xe*I*1.5,$t*I*1.2)}if(Wt&&!document.pointerLockElement&&St.lengthSq()>0&&Lt(St.x*I*1.9,-St.y*I*1.3),Fa(I),k.kind==="walk"&&Co(I),k.kind==="tour"&&Ee>=1){let Xe=qe;qe+=Math.min(.1,te),Xe<_t&&qe>=_t||qe>Ua?(qe>Ua&&(qe=0),ht=1,K=!0):(qe<_t&&qe>_t-.45||qe>Ua-.45)&&(i.style.opacity=String(Math.max(0,((qe<_t?_t:Ua)-qe)/.45)))}Dt();let D=C.openDoors(se,I);if(ht>0&&(ht=Math.max(0,ht-te/.45),i.style.opacity=String(1-ht)),ve!==C.wings){let Xe=I/9;C.foldWings(Math.abs(ve-C.wings)<Xe?ve:C.wings+Math.sign(ve-C.wings)*Xe)}if(Ee<1){Ee=Math.min(1,Ee+te/1.5);let Xe=Ee*Ee*Ee*(Ee*(Ee*6-15)+10);s.position.copy(Kt).lerp(se,Xe),s.quaternion.copy(ia).slerp($e,Xe),Ct=wt+(k.fov-wt)*Xe}else s.position.copy(se),s.quaternion.copy($e),Ct=k.fov;(da!==i.clientWidth||Pa!==i.clientHeight)&&(da=i.clientWidth,Pa=i.clientHeight,o.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(84e5/(da*Pa)))*Ft[xt][2]),o.setSize(da,Pa,!1),K=!0),s.aspect=da/Pa,s.fov=Math.min(108,Tt.radToDeg(2*Math.atan(Math.tan(Tt.degToRad(Ct/2))*Math.max(1,1.45/s.aspect)))),s.updateProjectionMatrix(),s.updateMatrixWorld();let Z=-12,N=k.kind==="outside"||k.kind==="tour"&&qe>=_t,H=N?0:Tt.smoothstep(se.z,8.9,14.3),re=N?Z-28:Z+(-76-2*Z)*H,Ne=Math.abs(re-B.state.pitch)>.01;B.state.pitch=re;let Ge=ae();if(B.state.speed=h?0:7.8,B.advance(te),!B.ready)return;let Ke=vt&&w?Ge.hush:0;W+=(Ke-W)*(Ut?1-Math.exp(-I*1.6):1);let nt=B.light.sunTone.value,Fe=B.light.earthTone.value,lt=1-Tt.smoothstep(nt.g,.05,1.4),zt=Ge.lamps*(.55+.45*lt);q=q<0?zt:q+(zt-q)*(1-Math.exp(-I*1.4)),j.globes.value=q;let mt=C.uniforms.lampGain.value;Ht.lamps.forEach((Xe,$t)=>{let Ha=[0,.8,0,1,1,.5,.5,0][$t];mt[$t]=Xe*(1+Ha*(Ge.lamps*.72/Math.max(.02,q)-1))}),nt.multiplyScalar(1-.8*W),Fe.multiplyScalar(1-.6*W),B.dimmer.value=1-.58*W,Y.uniforms.dimmer.value=B.dimmer.value,j.filmGain.value=1.5+1.2*W+3*lt,j.filmOn.value=O.film==="none"&&!vt?0:1,Y.uniforms.screenAt.value.z=j.filmOn.value?We.z:1e6;let tt=B.state.pitch*Math.PI/180;j.tiltSin.value=Math.sin(tt),j.tiltCos.value=Math.cos(tt);let ye=O.update(te),Nt=B.state.speed>0,_a=Nt||Ee<1||Mt.size>0||na()||Ot.lengthSq()>0||Wt&&St.lengthSq()>0||k.kind==="tour"||Ne||D||ve!==C.wings||ht>0||k.kind==="walk"&&Math.abs(Ze-ge.y)>.001||Math.abs(Ke-W)>.004||Math.abs(zt-q)>.004;C.shown.fine!==xt<2&&(C.shown.fine=xt<2,C.refresh());let Bo=i.height*Math.sqrt(Ft[xt][1]);if(C.uniforms.pixelSize.value=2*Math.tan(s.fov*Math.PI/360)/i.height,ke=pa(s.position),C.pick(s,Bo,ke),C.uniforms.expose.value=ke===7?.66+1.05*lt:1,mt[7]=.2+.75*lt,C.uniforms.night.value=Math.sqrt(lt)*(ke===7||ke===1?1:.6),we&&Q&&e.getQueryParameter(oe,e.QUERY_RESULT_AVAILABLE)){if(!e.getParameter(we.GPU_DISJOINT_EXT)){let Xe=e.getQueryParameter(oe,e.QUERY_RESULT)/1e6;V=V?V*.95+Xe*.05:Xe}Q=!1}let tr=we&&!Q;tr&&e.beginQuery(we.TIME_ELAPSED_EXT,oe);let ar=k.yaw.toFixed(5)+k.tilt.toFixed(5)+k.kind;(ar!==u||Ee<1)&&(ma=0),u=ar,B.space.sky.share=B.space.steady.share=Ft[xt][0],C.solid.visible=C.glass.visible=!1,C.proxy.visible=!0,le&&(le.root.visible=!1),Y.scale=Ft[xt][1],C.uniforms.finer.value.set(Y.scale,Math.log2(Y.scale));let or=o.getDrawingBufferSize;Y.scale<1&&(o.getDrawingBufferSize=Xe=>or.call(o,Xe).multiplyScalar(Y.scale).ceil());let Eo=!_a&&G,Fi=B.draw([C.solid,C.glass],_a||Eo,te,Eo?1/(ma+1):0,!_a&&!Eo);o.getDrawingBufferSize=or,C.solid.visible=C.glass.visible=!0,C.proxy.visible=!1,B.space.visible=!1;{let Xe=C.shadows(o,B.light.sunWay.value,ke),$t=C.look(o,ke,s.position,!Ut);C.pick(s,Bo,ke);let Ha=!!le?.on&&C.sees(ke);le&&Ha&&(le.root.visible=!0,le.update(G&&!_a?0:Math.min(.1,te),s,Bo,k.kind==="sit"&&Ee>=1?k.seat:-1)),Ve=Ha&&le.busy,Y.crowd.value=Ha?1:0,o.setRenderTarget(null),Y.draw(o,c,s,Fi??Se,ye||Nt||Xe||$t||_a||!1||Ve,K,D||ve!==C.wings),le&&(le.root.visible=!1)}B.space.visible=!0,C.solid.visible=C.glass.visible=!1,C.proxy.visible=!0,B.after(_a,!1),tr&&(e.endQuery(we.TIME_ELAPSED_EXT),Q=!0),K=!1,Ro(),++Ut===1&&t.onFirst?.(),Ut===2&&B.prepareLater(),ie(te),_a||O.moving||Ve?(ma=0,E()):(ma=G?ma+1:1,ma<Y.span+2&&(ja=!0,E()))}let X={day:[262,9.6],dawn:[96,5.2],evening:[262,17.6],noon:[53,11.5],dusk:[312,19.2],edge:[8,22.5],night:[83,.2],storm:[257,16.6]},Te=()=>{K=!0,q=-1,C.again(),B.state.begun=!1,E()};function Ue(A){let G=X[A];G&&(B.jump(G[0],G[1]),Te())}let Oe;function be(A){if(A!==vt){if(Oe?.(),Oe=void 0,vt=A,Ia=Zt="",Rt=!1,A){let te=["position","left","top","width","height","transform-origin","transform"].map(I=>[I,A.style.getPropertyValue(I),A.style.getPropertyPriority(I)]);Oe=()=>{for(let[I,ne,D]of te)A.style.setProperty(I,ne,D);A.removeAttribute("data-corner")},k.kind==="sit"&&k.seat<Za&&Je([17,18].includes(k.seat)?"back":"sit",k.seat,!0)}O.show(A?"player":"none"),C.shown.screen=!!A,C.refresh(),K=!0,E()}}let Re=()=>2.25/Math.max(420,i.clientHeight);i.onpointerdown=A=>{pt===-1&&(i.focus({preventScroll:!0}),document.pointerLockElement?ca():(pt=A.pointerId,i.setPointerCapture(pt)),Yt=A.clientX,za=A.clientY,ga=0)},i.onpointermove=A=>{if(Wt&&pt===-1){if(document.pointerLockElement){let I=ne=>Sa(ne,-160,160);Lt(I(A.movementX)*Re(),-I(A.movementY)*Re())}else{let I=D=>Sa(D,-90,90);wa!==null&&Lt(I(A.clientX-wa)*Re(),-I(A.clientY-Xt)*Re()),wa=A.clientX,Xt=A.clientY;let ne=D=>Math.sign(D)*Math.max(0,Math.abs(D)-.72)/.28;St.set(ne((A.clientX-i.getBoundingClientRect().left)/i.clientWidth*2-1),ne((A.clientY-i.getBoundingClientRect().top)/i.clientHeight*2-1)),E()}return}if(pt!==A.pointerId)return;let G=A.clientX-Yt,te=A.clientY-za;if(ga+=Math.abs(G)+Math.abs(te),!(ga<3)){if(k.kind==="tour"){Wa();return}if(Yt=A.clientX,za=A.clientY,k.kind==="outside"){let I=3.4/Math.max(360,i.clientHeight);Lt(G*I,-te*I)}else{let I=A.pointerType==="touch"?-1.7/Math.max(360,i.clientHeight):Re();Lt(G*I,-te*I)}}},i.onpointerleave=()=>St.set(0,0),document.addEventListener("pointerlockchange",()=>{!document.pointerLockElement&&Wt&&Ka&&ca(),Ka=document.pointerLockElement===i},{signal:n});function It(){Wt=!0,wa=null,St.set(0,0),i.dataset.free="";try{i.requestPointerLock()?.catch?.(()=>{})}catch{}}i.onlostpointercapture=A=>{if(pt=-1,ga>5)return;if(Wt){ca();return}ee.set((A.clientX-i.getBoundingClientRect().left)/i.clientWidth*2-1,1-(A.clientY-i.getBoundingClientRect().top)/i.clientHeight*2,.5).unproject(s).sub(s.position).normalize();let G=ee.clone(),te=90,I=-1,ne=new fr,D=new U,Z={chair:new Ba(new U(-.56,0,-.6),new U(.56,.8,.6)),hanging:new Ba(new U(-.72,-.58,-.52),new U(.72,.15,.52)),daybed:new Ba(new U(-.7,0,-.9),new U(.7,.8,.9)),sack:new Ba(new U(-.36,-.19,-.46),new U(.36,.34,.46))},N=new Ba(new U(-.31,-.12,-.36),new U(.31,.66,.36));d.forEach((H,re)=>{let Ne=H.turn.clone().invert();if(ne.origin.copy(s.position).sub(H.at).applyQuaternion(Ne),ne.direction.copy(G).applyQuaternion(Ne),k.kind==="sit"&&re===k.seat||H.at.distanceTo(s.position)>12||pa(H.eye.clone().add(H.at))!==ke&&!(ke<3&&H.at.y>-1&&H.at.distanceTo(s.position)<7))return;let Ge=!!le?.on&&le.taken(re);if(ne.intersectBox(Ge?N:Z[H.kind],D)){let Ke=D.distanceTo(ne.origin);Ke<te&&(te=Ke,I=re)}}),I>=0&&le?.on&&le.taken(I)?(le.poke(I),E()):I>=0?Je("sit",I):A.pointerType!=="touch"&&k.kind!=="outside"&&k.kind!=="tour"&&It()};function Ca(A){A>0&&(k.kind==="outside"?k.far=Sa(k.far*A,16,150):k.fov=Sa(k.fov*A,14,95),E())}i.addEventListener("wheel",A=>{A.ctrlKey||A.metaKey||(A.preventDefault(),Ca(Math.exp(A.deltaY*(k.kind==="outside"?.0011:9e-4))))},{passive:!1,signal:n}),i.ondblclick=()=>{k.kind==="outside"&&Je(k.kind)};let ka=(A,G)=>{G?(Mt.add(A),E()):Mt.delete(A)};function Jt(){Mt.clear(),St.set(0,0),ca(),pt=-1,Ma=0}i.addEventListener("keydown",A=>{if(A.ctrlKey||A.altKey||A.metaKey||!f||A.target!==i)return;let G=A.key.toLowerCase();if(G==="escape")ca();else if(G==="g")A.repeat||t.onToggle?.();else if(G==="home"||G==="h")Je("back");else if(["w","a","s","d","arrowright","arrowleft","arrowup","arrowdown","shift"].includes(G))G.length===1&&k.kind!=="walk"&&Je("walk"),ka(G,!0);else return;A.preventDefault(),A.stopPropagation()},{signal:n}),i.addEventListener("keyup",A=>ka(A.key.toLowerCase(),!1),{signal:n}),i.addEventListener("blur",Jt,{signal:n}),window.addEventListener("blur",Jt,{signal:n}),document.addEventListener("visibilitychange",()=>{document.hidden?(cancelAnimationFrame(_),_=0,Jt()):E()},{signal:n});let Qa=new ResizeObserver(E);return Qa.observe(i),L=()=>{clearTimeout(ze),Qa.disconnect(),i.onpointermove=i.onpointerdown=i.onlostpointercapture=i.onpointerleave=i.ondblclick=null,Jt(),Oe?.(),vt=null,oe&&e.deleteQuery(oe),le?.dispose(),O.dispose()},B.state.season="june",B.state.km=400,B.state.clouds=50,B.place(),Ue("day"),B.setFlare("photo",.8),C.shown.screen=!1,C.refresh(),Je("back",void 0,!0),await Y.prepare(o,c,s),g(),{film:O,view:k,go:Je,turnBy:Lt,press:ka,zoom:Ca,goTo:Ue,invite:Pe,redraw:E,player:be,start(){Ma=0,E()},stop:Jt,calm(A){le&&(le.settings.lively=!A),E()},get frames(){return Ut}}}}export{il as createStation,zi as setSource};
