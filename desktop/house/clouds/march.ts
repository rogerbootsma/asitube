// Looking into the sky. One ray per pixel walks through the volume: long
// strides through clear air, short ones through the skin of a cloud.
import {field} from './volume'
import {airLook} from './air'
import {seaLook} from './sea'
import {beamLook} from './beams'
import {wingLook} from './wings'
export const look=field+airLook+`
uniform sampler2D cap,ice;
uniform vec3 eye;       // km, in the sky's own frame
uniform vec3 lamp,sunLow,sunHigh,skyUp,skyDown;
uniform float mist,time,crisp,rays,pixel,cirrus,night,sheet;
uniform vec2 ends; // where the volume fades out, km. Beyond it single clouds may take over
uniform vec2 zone; // which stretch of the ray to walk, km: all of it, only near, or only far
uniform float fall; // 1 where rain hangs from the upper clouds
uniform float roof,halo,ceiling; // dimmer under an upper deck at that height, km · ring around the sun
uniform vec4 bolt; // lightning: where in the sky, and how strong right now
uniform vec2 iceDrift;
const float CAPS=256.;
vec2 room_=vec2(0.,1e3); // a card narrows this to the square of its cloud
// Solid things in front of the sky: up to three flat shapes, a rectangle or an
// ellipse. What lies behind them is not worked out at all.
uniform vec4 wallAt[3],wallU[3],wallV[3];uniform vec3 wallEye; // middle, km, and kind: 1 rectangle, 2 ellipse · axes over half their size
bool behindWall(vec3 d){
 for(int i=0;i<3;i++){if(wallAt[i].w<.5)continue;vec3 u=wallU[i].xyz,v=wallV[i].xyz,n=cross(u,v),a=wallAt[i].xyz-wallEye;float k=dot(d,n);if(k==0.)continue;
   float t=dot(a,n)/k;if(t<=0.)continue;vec3 q=d*t-a;vec2 e=vec2(dot(q,u),dot(q,v));if(wallAt[i].w>1.5?dot(e,e)<1.:max(abs(e.x),abs(e.y))<1.)return true;}
 return false;
}
float phase(float c,float g){return (1.-g*g)*pow(1.+g*g-2.*g*c,-1.5);}
`+seaLook+beamLook+wingLook+`
// Relief on the skin of a cloud, from 600 m heads down to 10 m curls.
// d is the distance inside the smooth hull. foot is the size of a pixel, km.
// The mood of the place decides how it looks: hard cauliflower where the cloud
// is young, smoke and shreds where it dissolves, fine layers where it is ice.
struct Skin{float d,width,fold,body;};
vec3 moodAt(vec3 p){return textureLod(mood,vec3(p.xz/WIDE,p.y/HIGH),0.).rgb;}
Skin skin(vec3 p,float d,float foot,int fine,vec3 k){
 // Turned away from the axes, so the grid of the noise never shows.
 const mat3 turned=mat3(.00,.80,.60,-.80,.36,-.48,-.60,-.48,.64);
 vec3 q=turned*(p+vec3(0.,-time*.0045,0.));
 float lod=log2(max(1.,foot*53.));
 vec4 a=textureLod(raw,q/2.37,lod);
 float calm=textureLod(raw,p/vec3(9.7,5.,9.7)+.31,1.).b;
 // Even one cloud is not the same everywhere.
 float firm=clamp(k.r+(calm-.5)*.9+(a.b-.5)*.5,0.,1.),old=1.-smoothstep(.12,.62,firm),silk=k.g;
 float live=crisp*(1.-.88*silk);
 float e=d+live*mix(.36*(a.r-.67)+.17*(a.g-.65),.55*(a.b-.55)+.20*(a.r-.67)-.02,old);
 float fold=mix(a.r*.55+a.g*.45,.64+.8*(a.b-.5),old);
 if(silk>.04){
   // Thin sheets on top of each other, combed by the wind.
   float s1=textureLod(raw,vec3(p.x*.05+a.b*.02,p.y*.62,p.z*.16),max(0.,lod-1.)).b,s2=textureLod(raw,vec3(p.x*.13,p.y*1.3,p.z*.55),lod).b;
   e+=silk*crisp*((s1-.5)*.26+(s2-.5)*.12)*(1.-fall*(1.-smoothstep(.06,.2,k.r)));
   fold=mix(fold,.66+(s2-.5)*.35,silk);
 }
 // Clearly outside, whatever the finer relief may add.
 if(e<-.17*live-.03)fine=0;
 if(fine>0){
   float lod2=log2(max(1.,foot*205.));
   vec4 b=textureLod(raw,q/.623+vec3(a.b,a.a,a.g)*.10,lod2);
   float keep=1.-smoothstep(1.6,4.,lod2);
   // Some heads are smooth and swollen, others are covered in knobs.
   float busy=mix(.30,1.15,smoothstep(.42,.64,a.b*.5+calm*.5));
   e+=live*mix(.150*busy*(b.g-.65),.34*(b.b-.52)+.13*(b.a-.62)+.05*(b.g-.65),old)*keep;
   fold=mix(fold,fold*.70+mix(b.g,.64+.9*(b.b-.5),old)*.30,keep*(1.-silk));
   if(fine>1){
     float lod3=log2(max(1.,foot*730.)),near=1.-smoothstep(1.,3.6,lod3);
     if(near>0.){
       vec4 c=textureLod(raw,(q+time*vec3(.002,-.001,.0016))/.171+vec3(b.b,b.a,b.g)*.16,lod3);
       e+=live*mix(.030*busy*(c.g-.65),.10*(c.b-.51)+.050*(c.a-.62),old)*near;
       fold=mix(fold,fold*.90+mix(c.g,.64,old)*.10,near*(1.-silk));
       // Right next to you: curls and shreds of a few metres.
       float close=1.-smoothstep(.0005,.0016,foot);
       if(close>0.){
         vec4 h=textureLod(raw,(q+time*vec3(-.003,.002,.001))/.043+vec3(c.b,c.a,c.g)*.25,0.);
         e+=live*mix(.0085*(h.g-.65)+.012*(h.b-.52),.034*(h.b-.51)+.018*(h.a-.62),old)*close;
         fold=mix(fold,fold*.92+h.g*.08,close*(1.-silk));
       }
     }
   }
 }
 // No crumbs: what floats free of its cloud has already dried up.
 e-=.10*smoothstep(.015,.13,-d)*(1.-silk);
 float body=mix(.05,1.,k.b*k.b);
 return Skin(e,mix(.015,.115,old)*(1.-.3*silk)+foot*1.2,fold,body);
}
// Falling rain and ice: long threads that hang from the upper cloud.
float threads(vec3 p,vec3 k,float foot){
 float rain=(1.-smoothstep(.06,.2,k.r))*smoothstep(.6,.9,k.g)*(1.-smoothstep(6.2,6.5,p.y))*smoothstep(2.2,2.6,p.y);
 vec2 h=p.xz+vec2(p.y*.16,p.y*.07);float lod=log2(max(1.,foot*80.));
 float s1=textureLod(raw,vec3(h.x*.62,p.y*.045,h.y*.62),lod).b,s2=textureLod(raw,vec3(h.x*1.9,p.y*.07,h.y*1.9),lod+1.).b;
 return mix(1.,.12+2.1*smoothstep(.36,.72,s1*.6+s2*.4),rain);
}
float density(Skin s){return smoothstep(-s.width*.55,s.width,s.d)*s.body;}
// The stretch of the ray that lies inside the cloud layer of a round Earth.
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
uniform vec2 layerY;uniform float stride;uniform int beams,refine; // loop limits stay dynamic, so drivers do not unroll them
const float DENSE=48.; // extinction per km
// rgb light that reaches the eye, a what still shines through. far: km.
vec4 march(vec3 d,float jitter,int steps,out float far){
 far=80.;
 float range=ends.y;vec2 s=span(d.y,layerY.x,layerY.y,range);s=vec2(max(max(s.x,zone.x),room_.x),min(min(s.y,zone.y),room_.y));
 vec3 sum=vec3(0.);float T=1.,t=s.x,where_=0.,weight=0.;
 float mu=dot(d,lamp),bend=(1.-d.y*d.y)/12742.;
 // Three orders of scattering: sharp and forward, softer, nearly even.
 float p0=.76*phase(mu,.74)+.30*phase(mu,-.30)+.16*phase(mu,.93),p1=.62*phase(mu,.42)+.38*phase(mu,-.12),p2=1.;
 // With the sun behind the viewer, small heads hide their own shadows.
 float front=smoothstep(.35,-.75,mu);
 // Opposite the sun droplets send light straight back in small coloured rings,
 // the glory, and in a wide pale arc, the fog bow.
 float back=acos(clamp(-mu,-1.,1.));
 vec3 ring=vec3(0.);
 if(back<.85&&night<.5){
   vec3 g1=(back-vec3(.046,.040,.034))/.011,g2=(back-vec3(.084,.074,.063))/.013,bow=(back-vec3(.70,.685,.665))/.045;
   ring=1.1*exp(-g1*g1)+.55*exp(-g2*g2)+1.3*exp(-back*back*900.)+.16*exp(-bow*bow);
 }
 // Ice needles bend light by 22 degrees: a ring around the sun, red inside,
 // with a brighter spot left and right of it.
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
       // Nothing near. Above the highest cloud here, leap over the square.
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
     // A different fraction of the stride for every step and frame, so the
     // strides never line up into rings on a smooth slope.
     float dice=fract(jitter+float(i)*.7548777);
     float ds=least*(m>.22?1.9:1.)*(1.+1.4*(1.-T))*(.55+.9*dice); // longer strides once little shines through
     vec3 kind=moodAt(p);Skin k=skin(p,m,foot,foot<.005?2:foot<.04?1:0,kind);
     float rho=density(k);
     if(fall>0.&&rho>.0015)rho*=threads(p,kind,foot);
     if(rho<=.0015){last=t;inside=false;t+=max(least*(.4+1.2*dice),-k.d*(.46+.3*dice));continue;}
     if(!inside){
       // First touch: feel back to the true surface. Without this, long strides
       // land at random depths and the cloud looks grainy.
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
     ds*=T<.10?2.4:T<.3?1.5:1.; // what lies deep behind cloud needs few looks
     ds*=mix(2.4,1.,smoothstep(.05,.45,k.body)); // thin veils change slowly
     float a=1.-exp(-rho*DENSE*ds*fade);
     vec3 uvw=vec3(p.xz/WIDE,p.y/HIGH);
     vec4 l=textureLod(light,uvw,clamp(log2(foot*8.),0.,2.));
     // Solid cloud between here and the sun, km. The first 150 m are felt
     // out with the full relief, which is what gives heads their crisp shade.
     float od=(1./max(l.r,.012)-1.)/6.,face=.45;
     // What lies deeper is hardly seen, so there the coarse light will do.
     if(T>.22){
       vec3 q=p+lamp*.105;float h2=hull(q,0.);
       // Further along the smooth hull says enough, and its soft edge keeps
       // shadows on smooth heads from looking cut out of paper.
       od+=smoothstep(-.05,.11,h2-.035*crisp*(1.-kind.g))*k.body*.085*(1.-.25*front);
       q=p+lamp*.034;Skin n1=skin(q,hull(q,0.),max(foot,.004),foot<.012?1:0,kind);
       od+=smoothstep(-.012,.030,n1.d)*n1.body*.050*(1.-.6*front);
       face=(m-hull(p+lamp*.13,0.))/.13;
     }else od+=rho*.10;
     float tau=od*DENSE;
     vec3 sun=mix(sunLow,sunHigh,clamp(p.y/7.,0.,1.));
     float direct=p0*exp(-tau)+.55*p1*exp(-tau*.38)+.27*p2*exp(-tau*.11)+.08*exp(-tau*.024);
     // Light that arrives from the glowing cloud around this place.
     vec4 around=textureLod(light,uvw,2.4),wide_=textureLod(light,uvw,3.8);
     float glow=around.b*.5+wide_.b*.5;
     // Creases between heads see less of the sky.
     // Deep in its own shadow a cloud is smooth: there the light has been
     // scattered so often that small heads no longer show.
     float shade=exp(-tau*.10);
     float crease=mix(mix(.74,.42,shade),mix(1.04,1.16,shade),smoothstep(.42,.84,k.fold));
     crease=mix(crease,.94+.10*(crease-.9),front*.6);
     float sky=l.g*crease;
     // Hollows between big forms return less light than round fronts do.
     float form=mix(mix(.58,.22,front),mix(1.14,1.06,front),smoothstep(.15,.82,around.g*.55+l.g*.45));
     // A thin edge or a deep hollow returns less light than a thick, round head.
     // Seen with the sun behind you this is most of what gives a cloud its form.
     float solid=smoothstep(-.14,.22,hull(p-vec3(0.,.24,0.),1.)),bulge=1.-smoothstep(-.03,.24,hull(p,3.3));
     vec3 through=vec3(direct*mix(1.,mix(.60,1.05,solid)*mix(.66,1.07,bulge),.25+.75*front));
     if(halo>0.)through=mix(through,rim*exp(-tau*.45),halo*smoothstep(5.6,6.3,p.y));
     vec3 c=sun*(through*.0796*form*mix(.60,1.10,smoothstep(-.35,.95,face))*mix(.80,1.06,crease)+glow*.020*crease);
     // Single light on wet, thin outer cloud only: ice makes no glory.
     c+=sun*.0796*ring*exp(-tau*.8)*(1.-kind.g)*1.4;
     c+=skyUp*(1.-roof*(1.-smoothstep(ceiling-.3,ceiling+.3,p.y)))*(sky*.50+.035)+skyDown*crease*(.05+.15*(1.-l.a));
     if(bolt.w>0.){vec3 v=p-bolt.xyz;v.xz-=WIDE*floor(v.xz/WIDE+.5);float r2=dot(v*vec3(1.,.7,1.),v);
       c+=vec3(.62,.72,1.10)*bolt.w*(exp(-r2*.42)*.75+exp(-r2*.09)*.20)*(.45+.55*crease);}
     float w=T*a;
     sum+=w*c;where_+=w*t;weight+=w;T*=1.-a;
     t+=ds;
   }
 }
 // What little is left at the end is closed, or the sun would sparkle through.
 T=max(0.,(T-.021)/.979);
 float path=weight>1e-3?where_/weight:80.;
 if(weight>1e-3)far=path;
 // Air between the eye and the cloud: it dims the cloud and adds its own light.
 float h1=eye.y+d.y*path+bend*path*path;
 vec2 e0=exp(-max(0.,eye.y)*vec2(.125,.8333)),e1=exp(-max(0.,h1)*vec2(.125,.8333));
 vec2 mean=abs(h1-eye.y)<.05?e0:(e0-e1)/(vec2(.125,.8333)*(h1-eye.y));
 vec3 ext=(vec3(.0058,.0135,.0331)*mean.x+.0048*(.6+1.6*mist)*mean.y+.0016*mist)*path;
 vec3 keep=exp(-ext);
 vec3 haze=airAt(normalize(vec3(d.x,max(d.y,.012),d.z)));
 haze=mix(haze,airAt(vec3(d.x,.06,d.z)),.35);
 sum=sum*keep+weight*haze*(1.-keep);
 // Sunbeams: moist air that the sun reaches through the gaps.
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
// Everything behind the volume: air, sea, ice clouds, stars, sun or moon.
vec3 beyond(vec3 d,bool disc){
 vec3 c=airAt(d);float reach_=70.;
 float mu=dot(d,lamp),k=(1.-d.y*d.y)/12742.;
 float drop=d.y*d.y-4.*k*eye.y;
 if(d.y<0.&&drop>0.){
   // The sea below: shadows of the clouds, and the sun on the waves.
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
  // The dappled layer in between: small rounded cells in rows and patches,
 // white where thin, grey in the middle where thick, blue in the gaps.
 if(sheet>0.&&d.y>.0){
   float hi=7.9-eye.y,t=2.*hi/(d.y+sqrt(d.y*d.y+4.*k*hi));
   if(hi>0.&&t<150.){
     vec2 q=eye.xz+d.xz*t-iceDrift*.6;float px=pixel*t*1.2;
     vec2 warp=vec2(textureLod(ice,q/61.,4.5).a,textureLod(ice,q/61.+.43,4.5).a)-.5;
     // Where the layer is: broad patches with frayed rims.
     float where_=textureLod(ice,q/97.,4.).a*.5+textureLod(ice,q/37.,3.).a*.5;
     float patch_=smoothstep(.0,.42,where_-mix(.80,.38,sheet));
     float cells=textureLod(ice,q/6.3+warp*.10,log2(max(1.,px*162.))+1.6).b,small=textureLod(ice,q/2.7+warp*.2,log2(max(1.,px*380.))+1.8).b;
     // The side of each puff that faces the sun is brighter.
     float ahead=textureLod(ice,(q+normalize(lamp.xz+1e-4)*.22)/6.3+warp*.10,log2(max(1.,px*162.))+1.).b;
     float side=clamp((cells-ahead)*1.5,-.6,.6)*exp(-px*px*30.);
     // Rows, where the wind slides over itself.
     float row=.5+.5*sin(q.x*3.1+q.y*5.4+warp.y*14.+cells*1.5);row=mix(.5,row,exp(-px*px*9.));
     // The rim of a patch falls apart into loose tufts, its middle nearly closes.
     float puff=max(0.,cells*.62+small*.32+row*.20-mix(.86,.20,patch_)),thick=puff*puff*3.4*smoothstep(0.,.3,patch_)+.05*patch_*patch_;
     vec3 lit=sunHigh*.0796*((.55*phase(mu,.78)+.42*phase(mu,.35))*exp(-thick*.9)+(.66+.50*exp(-thick*1.3))*(1.+.55*side))+skyUp*.5;
     float cover_=(1.-exp(-thick*2.0))*smoothstep(.0,.05,d.y),away=1.-exp(-t*.0085*(1.+mist));
     c=mix(c,mix(lit,c,away),cover_*.94);
   }
 }
 if(d.y>-.03){if(ringed>0.)c=sunRings(c,d);if(wingCount>0&&d.y>.0)c=wingSky(c,d,0.);}
 {vec4 b=beamTo(d,reach_);c=c*b.a+b.rgb;}
 if(night>0.&&d.y>-.03){
   // Stars, kept steady by a grid on the sphere.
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
`
export const marchF=look+`
layout(location=0) out vec4 o;layout(location=1) out vec4 f;
uniform mat3 aim;uniform vec4 lens;uniform vec2 grid,offset;uniform float spin,hide;uniform int steps;
uniform sampler2D front,before,beforeRange;
// lens: ndc to view-ray, as scale and shift.
void main(){
 vec2 ndc=((floor(gl_FragCoord.xy)*grid.x+offset+.5)/lensSize)*2.-1.;
 vec3 d=normalize(aim*vec3(ndc*lens.xy+lens.zw,-1.));
 float j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))+spin);
 if(hide>0.&&max(texture(front,ndc*.5+.5).a,texture(front,ndc*.5+.5+4./lensSize).a)<.012){o=texture(before,ndc*.5+.5);f=vec4(texture(beforeRange,ndc*.5+.5).r,0.,0.,1.);return;}
 float far;o=march(d,j,steps,far);f=vec4(far,0.,0.,1.);
}`.replace('uniform mat3 aim','uniform vec2 lensSize;uniform mat3 aim')
// Rebuilds a full picture from a quarter of its pixels per frame, using where
// each piece of cloud was in the frames before.
export const steadyF=`
layout(location=0) out vec4 o;layout(location=1) out vec4 f;
uniform sampler2D fresh,range,old,oldRange;
uniform vec2 lensSize,small,offset;uniform float grid;uniform mat3 aim;uniform vec4 lens;
uniform mat3 wasAim;uniform vec4 wasLens;uniform vec3 step_;uniform float trust,still,leak;
vec4 crisp(sampler2D s,vec2 uv,vec2 size){ // Catmull-Rom in five reads
 vec2 p=uv*size,c=floor(p-.5)+.5,x=p-c,a=x*(-.5+x*(1.-.5*x)),b=1.+x*x*(-2.5+1.5*x),e=x*(.5+x*(2.-1.5*x)),g=x*x*(-.5+.5*x);
 vec2 m=b+e,u=(c+e/m)/size,l=(c-1.)/size,h=(c+2.)/size;
 vec4 r=textureLod(s,vec2(u.x,u.y),0.)*m.x*m.y+textureLod(s,vec2(l.x,u.y),0.)*a.x*m.y+textureLod(s,vec2(h.x,u.y),0.)*g.x*m.y+textureLod(s,vec2(u.x,l.y),0.)*m.x*a.y+textureLod(s,vec2(u.x,h.y),0.)*m.x*g.y;
 r/=m.x*m.y+(a.x+g.x)*m.y+m.x*(a.y+g.y);
 // Sharpening may not go beyond the four nearest pixels, or edges grow dark lines.
 ivec2 i=ivec2(c-.5),k=ivec2(size)-1;vec4 p0=texelFetch(s,clamp(i,ivec2(0),k),0),p1=texelFetch(s,clamp(i+ivec2(1,0),ivec2(0),k),0),p2=texelFetch(s,clamp(i+ivec2(0,1),ivec2(0),k),0),p3=texelFetch(s,clamp(i+1,ivec2(0),k),0);
 return clamp(r,min(min(p0,p1),min(p2,p3)),max(max(p0,p1),max(p2,p3)));
}
void main(){
 ivec2 at=ivec2(gl_FragCoord.xy);int k=int(grid);ivec2 cell=at/k,top=ivec2(small)-1;cell=min(cell,top);
 bool mine=all(equal(at-cell*k,ivec2(offset)));
 vec4 now=texelFetch(fresh,cell,0);float far=texelFetch(range,cell,0).r;
 vec2 uvSmall=((gl_FragCoord.xy-offset-.5)/grid+.5)/small;
 vec4 soft=mine?now:textureLod(fresh,uvSmall,0.);
 // Average and spread of the neighbours limit what the past may claim.
 vec4 m1=vec4(0.),m2=vec4(0.),lo=vec4(1e9),hi=vec4(-1e9);float close=1e9;
 for(int i=0;i<9;i++){
   ivec2 c=clamp(cell+ivec2(i%3,i/3)-1,ivec2(0),top);vec4 v=texelFetch(fresh,c,0);
   m1+=v;m2+=v*v;lo=min(lo,v);hi=max(hi,v);close=min(close,texelFetch(range,c,0).r);
 }
 m1/=9.;m2=sqrt(max(vec4(0.),m2/9.-m1*m1));
 vec2 ndc=gl_FragCoord.xy/lensSize*2.-1.;
 vec3 d=aim*vec3(ndc*lens.xy+lens.zw,-1.);d=normalize(d);
 // Where this piece of cloud was in the last picture.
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
 // How many good samples this pixel already holds decides how much a new one counts.
 float most=mix(14.,40.,still);age=min(age+(mine?1.:0.),most);
 age*=1.-.75*smoothstep(.0,.5,length((held-past).rgb)/(.02+length(past.rgb)));
 if(mine)age=max(age,1.);
 float w=mine?1./age:.6*exp(-age*2.2)+leak;
 o=mix(held,soft,clamp(w,0.,1.));f=vec4(far,age,0.,1.);
}`
// The whole sphere around the eye, for mirrors, water, glass and room light.
export const probeF=look+`
layout(location=0) out vec4 o;uniform vec2 size;uniform int steps;uniform float gain,herds;uniform sampler2D herd;
void main(){
 vec2 uv=gl_FragCoord.xy/size;float a=(uv.x-.5)*6.2831853,v=uv.y*2.-1.,y=sign(v)*v*v,c=sqrt(max(0.,1.-y*y));
 vec3 d=vec3(sin(a)*c,y,-cos(a)*c);float far;
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec4 s;
 if(herds>0.){
   // Four pictures side by side: ahead, right, behind, left.
   float k=mod(floor(a/1.5707963+.5),4.),b=a-k*1.5707963;vec2 q=vec2(tan(b),y/max(1e-3,c*cos(b))/1.4);
   s=abs(q.y)<1.?textureLod(herd,vec2((k+clamp(q.x*.5+.5,.003,.997))*.25,q.y*.5+.5),0.):vec4(0.,0.,0.,1.);s=mix(vec4(0.,0.,0.,1.),s,smoothstep(1.,.85,abs(q.y)));
 }else s=march(d,j,steps,far);
 o=vec4(max(vec3(0.),beyond(d,false)*s.a+s.rgb)*gain,1.);
}`

export const wholeF=look+`
out vec4 o;uniform sampler2D view,card,herd;uniform float cards,herds,views;uniform sampler2D soft;uniform float softs;uniform mat3 aim;uniform vec4 lens;uniform vec2 lensSize;uniform float gain;
void main(){
 vec2 n=gl_FragCoord.xy/lensSize*2.-1.;vec3 d=normalize(aim*vec3(n*lens.xy+lens.zw,-1.));if(behindWall(d)){o=vec4(0.,0.,0.,1.);return;}
 vec4 v=views>0.?texelFetch(view,ivec2(gl_FragCoord.xy),0):vec4(0.,0.,0.,1.);
 if(cards>0.&&v.a>.004){vec4 w=texelFetch(card,ivec2(gl_FragCoord.xy),0);v=vec4(v.rgb+w.rgb*v.a,v.a*w.a);}
 if(herds>0.&&v.a>.004){vec4 w=texelFetch(herd,ivec2(gl_FragCoord.xy),0);v=vec4(v.rgb+w.rgb*v.a,v.a*w.a);}
 vec3 c=v.rgb;if(v.a>.004)c+=beyond(d,true)*v.a;
 // Fine grain hides the steps between neighbouring tones in a smooth sky.
 float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
 c=c*gain;if(softs>0.){vec4 b=textureLod(soft,gl_FragCoord.xy/lensSize,0.);c=c*b.a+b.rgb;}
 o=vec4(max(vec3(0.),c*(1.+g*.012)),1.);
}`
