// Tornadoes, drawn at full resolution every frame, because they turn too fast
// to be gathered from older frames like the clouds.
//
// The shape is not modelled by hand. Wind around a vortex (Vatistas, n = 1):
//   v(x) = V 2x / (1 + x^2),  x = r / core radius
// Air on a circle needs a pressure drop to stay there, dp/dr = rho v^2 / r, so
// the pressure deficit is rho V^2 2 / (1 + x^2). Cloud forms where the pressure
// is as low as at the cloud base. With D = 2 V^2 / g, the height the wind can
// pull the cloud down, that surface is
//   r(y) = core * sqrt(D / (B - y) - 1)
// It hangs as a tip when D < B and stands on the sea when D > B.
import type {Graphics,Tex} from './gl'
import {cover} from './gl'
import {ground,vortex} from './ground'
import {fluid,grid} from './fluid'
const fs=(steps:number)=>`#define STEPS ${steps}\n`+ground+vortex+grid+`
uniform mat4 inverseView;uniform vec2 lens,full;uniform sampler2D skyMap,farMap,field;uniform float turn,spun;out vec4 o;
void over(inout vec3 sum,inout float T,vec3 c,float a){sum+=T*a*c;T*=1.-a;}
float unit(int i){return spout[i].w*(1.-.60*mood[i].y)*.030;} // km for one core radius
// Where a point lies in the simulated air. The others are the same air, seen from another side.
vec3 inside(int i,vec3 p,float k){
 vec2 e=(p.xz-spine(i,k))/unit(i);float a=float(i)*2.1;e=mat2(cos(a),sin(a),-sin(a),cos(a))*e;
 return vec3(e.x,-e.y,k*12.);
}
// Cloud: how far the pressure lies beyond the point where water condenses, as a distance in core radii.
float cloud(int i,vec3 p,int fine,out vec4 f,out vec3 q,out float lobe){
 float k=p.y/wall(i),D=mood[i].x,C=.80+.55*k,rough=smoothstep(.45,1.9,spout[i].w)*(1.-.6*mood[i].y);lobe=.5;
 q=inside(i,p,k);float r=length(q.xy),x=r/C,ri=rise(k),plain=2./(1.+x*x);
 f=S(field,vec3(q.xy/GH+float(GN)*.5-.5,q.z/GH-.5));
 float edge=smoothstep(3.0,3.8,max(abs(q.x),abs(q.y)));f*=vec4(1.,1.-edge,1.,1.);
 float low=mix(plain,mix(-f.x*.92,plain,edge),mix(.22,1.,rough));
 // However rough the air, a core stays connected as long as the wind is strong enough.
 low=max(low,plain*min(1.,1.13/D));
 float s=(low*D*.5-ri*(1.-mix(.08,.34,rough)*min(f.y,1.2)))*D*C/(2.*ri*ri*max(.45,sqrt(max(0.,D/ri-1.))));
 if(fine>0&&s<.9&&(s>-.55||(q.z<6.5&&f.y*exp(-q.z*.8)>.03))){
   // Finer than the grid: eddies that ride on the simulated wind, renewed in turns.
   float v=0.;
   for(int j=0;j<2;j++){
     float u=spun/4.2+float(j)*.5,t=(fract(u)-.5)*4.2,a=spun+(f.z-1.)*t,w=1.-abs(2.*fract(u)-1.);
     vec3 e=vec3(mat2(cos(a),-sin(a),sin(a),cos(a))*q.xy,q.z*.8-spun*.5-(f.w-.5)*t)+floor(u)*vec3(1.7,.6,2.3);
     v+=w*((M(e*.27,0.).g-.5)*1.1+(M(e.yxz*.71+.3,0.).g-.5)*.62+(M(e.zxy*1.9,0.).g-.5)*.36);
   }
   lobe=clamp(.5+v,0.,1.);s+=v*mix(.05,.26,rough)*mix(.8,1.25,min(1.,f.y));
 }
 return s;
}
float dense(int i,float s){return smoothstep(0.,mix(.16,.11,smoothstep(.45,1.9,spout[i].w)),s);}
void main(){
 vec2 st=gl_FragCoord.xy/full*2.-1.;vec3 d=normalize(mat3(inverseView)*vec3(st*lens,-1.));
 vec3 sum=vec3(0.);float T=1.;o=vec4(0.,0.,0.,1.);
 if(d.y<-.004)return;
 float jitter=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+turn*.61803399);
 float flat_=length(d.xz),slope=max(d.y,0.)/flat_,mu=dot(d,lamp);vec2 f=d.xz/flat_;
 float storm=smoothstep(.55,.88,cover);
 // Cloud that hangs in front of the funnel hides it.
 vec2 at=gl_FragCoord.xy/full;vec4 back=textureLod(skyMap,at,0.);float gap=back.a,front=textureLod(farMap,at,0.).r*6.;
 vec3 haze=clear(normalize(vec3(d.x,.06,d.z)));haze=mix(haze,vec3(grey(haze)),.5)*mix(1.,.55,storm);
 for(int i=0;i<count;i++){
   if(spout[i].z<.02||T<.01)continue;
   float B=wall(i),c0=core(i,0.),foot=c0*7.5,k0=slope*dot(spout[i].xy,f)/B;if(k0<0.||k0>2.2)continue;
   vec2 ax=spine(i,k0);float m=dot(ax,f),miss=abs(ax.x*f.y-ax.y*f.x);if(m<0.)continue;
   float W=flare(i,min(k0,.97)),k1=slope*(m+W)/B;
   W=max(W,flare(i,min(k1,.97)))*1.45+.02;if(slope*m<foot)W=max(W,c0*5.2);
   if(miss>W)continue;
   float fog=1.-exp(-m*(.030+.055*mist+.05*curtain));
   float half_=sqrt(W*W-miss*miss),t=max(.02,m-half_),end=m+half_,U=unit(i);
   // The sun reaches in under the cloud, the rest is light from the horizon.
   vec3 sun=lampColor*(.12+.88*direct)*mix(.62,.60,storm),up=mix(vec3(grey(zenith)),zenith,.55);
   vec3 kept=vec3(0.,1.,0.);float hush=0.;
   for(int n=0;n<STEPS;n++){
     if(t>end||T<.012)break;
     vec3 p=vec3(f.x*t,slope*t,f.y*t);if(p.y>B*.985)break;
     float k=p.y/B,lobe,rs=max(flare(i,k),c0*.25);vec4 f1,f2;vec3 q,q2;
     float s=cloud(i,p,1,f1,q,lobe),rho=dense(i,s),wet=0.;
     // Spray: water the simulated wind has torn loose, thinning as it rises.
     if(q.z<6.5){float torn=f1.y*exp(-q.z*mix(1.1,.80,smoothstep(.45,1.9,spout[i].w)))*smoothstep(6.5,3.5,q.z)*smoothstep(3.3,1.5,length(q.xy)+(.5-lobe)*1.2)*mix(.62,1.,smoothstep(.45,1.9,spout[i].w));wet=1.3*max(0.,torn*1.7-(1.-lobe)*.95)*smoothstep(.92,1.30,mood[i].x)*smoothstep(.5,1.,spout[i].z);}
     float ds=U*(s<-.5?max(.09,(-s-.42)*.62):.075);
     if(rho+wet>.003||s>-.12)ds*=mix(.55,1.6,smoothstep(1.,.25,T));
     if(q.z<5.)ds=min(ds,U*.16);
     ds*=.72+.56*jitter;
     if(rho+wet>.003){
       vec2 e=p.xz-spine(i,k);
       float melt=smoothstep(.70,1.,k),thickK=mix(mix(2.3,7.5,smoothstep(.022,.05,c0))/max(rs,.010),14.,melt)*(1.-smoothstep(mix(.66,.90,mood[i].y),mix(.97,.985,mood[i].y),k));
       // Thin funnels are hollow: bright rims, and you see through the middle.
       float hollow=mix(1.,(.10+.90*smoothstep(.45,.97,length(e)/rs))*mix(.55,1.35,smoothstep(.25,.75,lobe)),smoothstep(.055,.022,c0));
       // Slope of the surface, and how much cloud stands between here and the sun.
       // Deep inside little of it is seen, so the last answer is used again.
       float l0,h0=U*.14;vec3 nn=normalize(vec3(e.x,length(e)*.25,e.y));bool look=T>.42||n==0;
       if(rho>.01&&look){float s0=cloud(i,p,0,f2,q2,l0);kept=normalize(nn*.12-vec3(cloud(i,p+vec3(h0,0.,0.),0,f2,q2,l0)-s0,cloud(i,p+vec3(0.,h0,0.),0,f2,q2,l0)-s0,cloud(i,p+vec3(0.,0.,h0),0,f2,q2,l0)-s0)/.14);}
       if(rho>.01)nn=kept;
       float od=0.,step_=U*.16,at_=0.,wetter=0.;
       for(int j=0;j<(look?5:3);j++){at_+=step_;float v=dense(i,cloud(i,p+lamp*at_,j<2&&look?1:0,f2,q2,l0));od+=v*step_;wetter+=f2.y*exp(-q2.z*.42)*step_;step_*=look?1.75:2.6;}
       od*=thickK*2.0;
       if(look)hush=dense(i,cloud(i,p+nn*U*.30,0,f2,q2,l0))+dense(i,cloud(i,p+nn*U*.75,0,f2,q2,l0));
       float cave=exp(-hush*.95)*mix(.30,1.45,lobe);
       float g1=.0796*(1.-.30)*pow(1.+.30-1.10*mu,-1.5),lit=0.,A=1.,E=1.;
       for(int j=0;j<3;j++){lit+=A*exp(-od*E)*mix(.0796,g1,E);A*=.60;E*=.28;}
       lit*=mix(1.,.15+1.25*max(0.,.25+.75*dot(nn,lamp)),.90);
       vec3 side=clear(normalize(vec3(nn.x,.10+max(0.,nn.y)*.3,nn.z)));side=mix(side,vec3(grey(side)),.72);
       vec3 L=sun*lit*3.6+(side*mix(.34,.040,storm)+up*(.50+.40*nn.y+.2*k)*mix(.8,.15,storm))*cave;
       L*=mix(1.,mix(1.,.80,storm),melt);
       float r1=rho*thickK*hollow,r2=wet*1.15/c0,open_=exp(-wetter*1.4/c0);
       vec3 W3=sun*(.16+1.5*g1)*mix(.12,1.15,open_)+(side*mix(.62,.16,storm)+vec3(grey(up))*mix(.9,.22,storm))*mix(mix(.85,.45,storm),1.15,open_);
       vec3 mix_=(L*r1+W3*r2)/max(1e-4,r1+r2);
       // Towards the top it takes on the colour of the cloud it grows from.
       vec3 tone=mix(mix(mix_,haze,fog),back.rgb*mix(.72,1.18,lobe),smoothstep(.52,.93,k)*.86*(1.-gap));
       over(sum,T,tone,(1.-exp(-(r1+r2)*ds))*mix(1.,gap,smoothstep(front-.05,front+.35,t)));
     }
     t+=ds;
   }
 }
 o=vec4(max(vec3(0.),sum),T);
}`
export function twister(g:Graphics){
 const {gl}=g,draw=g.program(cover,fs(150)),wind=fluid(g)
 let w=0,h=0,map:Tex|undefined,frame:WebGLFramebuffer|undefined,n=0
 return {ready:()=>draw.done()&&wind.ready(),wind,get map(){return map!},
   // vr: rotation of the camera and its lens. Only the part of the picture with a tornado is drawn.
   run(W:number,H:number,sky:Record<string,any>,inverseView:any,lens:number[],vr:ArrayLike<number>,half:boolean,skyMap:Tex,farMap:Tex){
     // About a million and a half points are enough for something this soft.
     const scale=Math.min(half?.5:1,Math.sqrt(1.5e6/(W*H))),a=Math.ceil(W*scale),b=Math.ceil(H*scale)
     if(a!==w||b!==h){if(map){g.free(map);g.drop(frame)}w=a;h=b;map=g.texture(gl.TEXTURE_2D,gl.RGBA16F,w,h);frame=g.frame([[map]])}
     let x0=1,x1=-1,y0=1,y1=-1
     const S=sky.spout as Float32Array,Q=sky.mood as Float32Array
     for(let i=0;i<sky.count;i++){
       if(S[4*i+2]<.02)continue
       const size=S[4*i+3],wide=.36*size+.1,top=sky.base*1.05
       for(let c=0;c<8;c++){
         const up=c>>2&1,x=S[4*i]+(up?Q[4*i+2]:0)+(c&1?wide:-wide),z=S[4*i+1]+(up?Q[4*i+3]:0)+(c&2?wide:-wide),y=up?top:-.02
         const q=vr[3]*x+vr[7]*y+vr[11]*z+vr[15]
         if(q<.02){x0=y0=-1;x1=y1=1;continue}
         const u=(vr[0]*x+vr[4]*y+vr[8]*z)/q,v=(vr[1]*x+vr[5]*y+vr[9]*z)/q
         x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v)
       }
     }
     wind.run(sky.pace,sky.gust,sky.hurry,sky.still)
     gl.bindFramebuffer(gl.FRAMEBUFFER,frame!);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)
     const px=(v:number,s:number)=>Math.max(0,Math.min(s,Math.round((v*.5+.5)*s)))
     const l=px(x0,w),r=px(x1,w),d=px(y0,h),u=px(y1,h)
     if(r<=l||u<=d)return
     gl.enable(gl.SCISSOR_TEST);gl.scissor(l,d,r-l,u-d)
     g.pass(draw,frame!,w,h,{...sky,inverseView,lens,full:[w,h],skyMap,farMap,field:wind.field,spun:wind.time,turn:n++%64})
     gl.disable(gl.SCISSOR_TEST)
   }}
}
