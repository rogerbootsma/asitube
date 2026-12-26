import { lampLight, mirrorView } from './lamps'
import { rimLight } from './rim'
import { styleOf } from '../venues/styles'
import { craft } from './looks/craft'
import { eras } from './looks/eras'
import { pastel, yarn } from './looks/soft'
import { living } from './looks/living'
import { cozy, comedy } from './looks/cozy'

// The car's own surface shader. Everything is worked out in the car's metres,
// so grain, seams and light tubes stay put when the passenger looks around.
// One program per interior style. Only the chosen style is ever compiled.
export const cabinVertex = `
attribute vec3 normal,color;
attribute vec2 uv;
uniform mat4 part;
varying vec3 restPoint,restAxis,P,axis,work;
varying vec2 tex;
varying float lay;
uniform float shells,furLength,time;
void main(){
  vec3 place=position;
  lay=0.;
  if(shells>1.5){
    // Fur: the seat is drawn many times, each copy a little further out.
    // Hair hangs down, leans its own way and sways a touch at the tips.
    lay=float(gl_InstanceID)/(shells-1.);
    float h=lay*furLength;
    vec3 comb=vec3(.55*sin(position.x*13.+position.y*9.),-.85,.45*cos(position.z*11.+position.y*7.));
    comb+=.16*vec3(sin(time*.9+position.y*8.),0.,cos(time*.7+position.x*9.));
    place+=normal*h*(1.-.22*lay)+comb*h*lay*.62;
  }
  restPoint=position;
  restAxis=normal;
  P=(part*vec4(place,1.)).xyz;
  axis=mat3(part)*normal;
  work=color;
  tex=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(place,1.);
}`

// Which kind of part a mesh is. See zoneOf in venues/Eldorado.ts.
export const zones = {
  back: 0, cushion: 1, bolster: 2, dash: 3, door: 4, vinyl: 5, carpet: 6, wood: 7, chrome: 8, satin: 9,
  paint: 10, rubber: 11, dial: 12, badge: 13, mirror: 14, dark: 15, wheel: 16, trim: 17, shell: 18, bodyline: 19, tube: 20, crystal: 21,
} as const

const common = `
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
${rimLight}
struct Skin{vec3 base,bump,glow,sheen;float rough,metal,coat,flake;};

vec3 encode(vec3 x){
  // Keep midtones as they are and roll bright light off softly.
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
// Blend three flat projections of one tile. Returns slope in car space, and
// height and mask through the second argument.
vec3 hide(float layer,float tile,out vec2 data){
  vec3 w=restAxis*restAxis;w*=w;
  // Large scales and cracks need one clear projection, not a blend of three.
  if(layer==1.){w*=w;w*=w;w+=1e-6;}w/=max(1e-4,w.x+w.y+w.z);
  vec3 p=restPoint/tile;
  vec4 a=texture(hides,vec3(p.zy,layer)),b=texture(hides,vec3(p.xz,layer)),c=texture(hides,vec3(p.xy,layer));
  data=w.x*a.ba+w.y*b.ba+w.z*c.ba;
  data=data.xy;
  return w.x*vec3(0.,a.g-.5,a.r-.5)+w.y*vec3(b.r-.5,0.,b.g-.5)+w.z*vec3(c.rg-.5,0.);
}
// The panel a part is cut from, laid out flat. Metres.
// Each part keeps its main direction until the surface turns well away from
// it. Then the next panel starts, as it does on a real seat, so nothing smears.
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

// The reflected surroundings: night sky, glass road, its two bright edges, a
// warm horizon and one broad soft light overhead. Rough skins see it blurred.
#ifdef SKY
uniform samplerCube space_;
uniform vec3 roadTone,roadEdge;
uniform mat3 turnSky;
${lampLight}
${mirrorView}
vec3 streaks(vec3 r,float rough){return passing(P,r,rough);}
#endif
vec3 space(vec3 r,float rough){
  float k=1./(1.+11.*rough*rough+3.*rough);
  vec3 c=mix(vec3(.018,.040,.082),vec3(.022,.028,.058),smoothstep(-.35,.6,r.y));
  // Dark glass, brightest just under the horizon, with a paler centre lane.
  float down=smoothstep(.05+.4*rough,-.10-.4*rough,r.y);
#ifdef SKY
  // The real sky of the chosen mood, and the colour of the road below.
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
// Light tubes run under the dashboard, along both doors, by the back seat and
// in the footwells. Each lights whatever is near it.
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
`

// Each style fills in one function. m arrives as plain painted material. The
// larger groups live in shaders/looks.
const patterns: Record<string, string> = {
  ...eras, ...pastel, ...yarn, ...living, ...cozy, ...comedy,
  leather: `
  if(soft){hidePebble(m,1.);sew(m,1.);}
  `,
  quilt: `
  if(soft){
    hidePebble(m,.75);
    bool padded=zone<2.||zone==4.||zone==18.;
    if(padded)diamonds(m,.066,1.);
    sew(m,padded?.55:1.);
  }
  `,
  croc: `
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
  `,
  army: `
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
        // Rows of webbing across the seat backs, tacked down every 38 mm.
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
  `,
  safari: `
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
  `,
  seventies: `
  if(soft||zone==10.){
    vec2 u=cloth();
    float px=pix()*1.8;
    bool seat=zone<=2.||zone==18.;
    float x=seat?abs(restPoint.x)-.414:zone==10.?abs(restPoint.x)-.36:(zone==4.?u.y-.80:9.);
    if(zone==3.||zone==5.||zone==16.)x=9.;
    // Five bands with a whisper of cream between them.
    float w=zone==4.?.0125:zone==10.?.042:.026;
    float t=x/w+2.5,band=floor(t);
    vec3 hue=pal[int(clamp(band,0.,4.))];
    float inside=smoothstep(-px,px,2.5*w-abs(x));
    float gap=smoothstep(.0007-px,.0007+px,(.5-abs(fract(t)-.5))*w);
    if(zone==3.||zone==5.||zone==16.)m.base=second*1.1;
    m.base=mix(m.base,hue,inside*gap);
    if(zone!=10.){
      // Corduroy: soft round wales down every panel.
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
  `,
  lowrider: `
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
  `,
  psychedelic: `
  if(soft||zone==10.||zone==6.||zone==7.){
    float t=time*.11;
    vec3 q=restPoint*3.1;
    vec3 w=q+1.5*vec3(noise3(q*1.2+t),noise3(q*1.2+9.-t),noise3(q*1.2+23.+.7*t));
    w+=.75*vec3(noise3(w*1.9-t),noise3(w*1.9+5.),noise3(w*1.9+t+11.));
    float f=noise3(w*1.15)+.45*noise3(w*2.4+7.);
    vec3 ink=rainbow(1.45*f+.06*time);
    ink=pow(ink,vec3(1.55))*vec3(1.,.86,1.05);
    // Poster contours, like a melted concert print.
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
  `,
  galaxy: `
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
  `,
  tech: `
  if(soft||zone==7.){
    vec2 u=cloth(),d;
    float px=max(.00005,length(fwidth(u)));
    bool pad=zone<2.;
    if(pad||zone==18.){
      // Hexagon pads with a bevel. Data runs along the channels between them.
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
        // Twill flips from dark to bright as the light rolls over it.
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
  `,
  neon: `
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
      // Bodywork: long lines of light that run to the horizon.
      float x=abs(restPoint.x);
      float rib=min(abs(x-.30),abs(x-.62));
      m.base=vec3(.004,.005,.008);m.rough=.18;m.coat=1.;
      float on=step(.7,restAxis.y)*step(restPoint.z,-.8);
      m.glow+=tone*on*(line(rib,.0022,px)*(.7+.9*pow(fract(restPoint.z*.55+time*.33),9.))+.06*exp(-rib/.014));
    }
  }
  `,
  hologram: `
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
    // Pressed foil facets catch the light one at a time.
    vec2 g=u/.0095,id=floor(g+vec2(0.,.0));
    float flip=step(fract(g.x)+fract(g.y),1.);
    float h=hash(vec3(id,flip)),glint=pow(max(0.,sin(6.28318*(h+1.6*facing+.05*time))),18.);
    if(soft&&zone!=5.&&zone!=16.&&zone!=3.)m.glow+=film*glint*.50*(1.-smoothstep(.002,.008,px));
    m.rough=.24;m.coat=.9;m.metal=.15;m.sheen=vec3(0.);
    if(soft){hidePebble(m,.35);sew(m,.8);}
  }
  `,
}

const workshop = `
void hidePebble(inout Skin m,float k){
  vec2 d,e;
  vec3 s=hide(0.,.072,d);
  m.bump+=k*.62*s;
  // Creases gather near the seams, where the hide is pulled tight.
  float pull=exp(-work.y/.016);
  vec3 q=restPoint*vec3(46.,58.,46.);
  if(!eco){
    float fold=noise3(q+2.*noise3(q*.4));
    m.bump-=k*slopeOf(.0011*fold*(.35+1.2*pull));
  }
  float dye=fbm(restPoint*8.);
  m.base*=(1.-.34*k*(1.-d.y))*(.90+.20*dye);
  m.rough=mix(m.rough+.10,m.rough-.05,d.x);
  // Handled edges go slightly lighter and glossier.
  float worn=textured?0.:tex.x*smoothstep(.30,.75,dye+.25*d.x);
  m.base=mix(m.base,m.base*1.22+.012,.6*k*worn);
  m.rough-=.09*worn;
}
void sew(inout Skin m,float k){
  // The seam itself, then a row of thread 5 mm to each side of it.
  float px=max(.00004,length(fwidth(restPoint))*.55);
  float d=work.y;
  // Slopes come before any branch, so every graphics driver agrees on them.
  vec3 flow=slopeOf(work.z),grad=slopeOf(d);
  if(d>.03)return;
  m.base*=1.-.55*k*exp(-d/.0016);
  const float gap=.0050,pitch=.0062;
  float across=d-gap,run=(fract(work.z/pitch)-.5)*pitch;
  float len=length(vec2(max(0.,abs(run)-.0018),across));
  float r=.00072;
  float show=1.-smoothstep(r-px,r+px,len);
  // Below a pixel the dashes merge into one quiet line of the same weight.
  float merged=line(across,r,px)*.72;
  show=mix(show,merged,smoothstep(.0006,.0018,px));
  // Where two seams meet the measure along them jumps. Leave that spot plain.
  show*=1.-smoothstep(1.25,1.9,length(flow));
  float close=1.-smoothstep(.0004,.0011,px);
  m.bump+=k*close*show*grad*(across/r)*.85;
  m.bump-=k*close*grad*sign(across)*.55*exp(-pow((abs(across)-.0013)/.0006,2.))*(1.-show);
  // Needle holes and the pucker each stitch pulls into the hide.
  float hole=1.-smoothstep(.0002,.0009,length(vec2(abs(run)-.0029,across)));
  m.base*=1.-.7*k*close*hole*(1.-show);
  m.bump+=k*close*.16*flow*step(length(flow),1.6)*sin(6.28318*work.z/pitch)*exp(-abs(across)/.004);
  float twist=.8+.2*sin((run+across*1.6)*7500.)*close;
  m.base=mix(m.base,thread*twist,k*show);
  m.rough=mix(m.rough,.62,k*show);
  m.coat*=1.-k*show;
}
// Quilting. style 1 is stitched, style 2 is buttoned velvet.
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
}`

const lighting = (glows: boolean) => `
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
    // Lit glass tube: a white-hot middle inside coloured glass.
    vec3 t=side();
    float core=pow(abs(dot(normalize(axis),normalize(eye-P))),2.2);
    float beat=.86+.14*sin(P.z*6.+P.x*5.-time*1.9);
    gl_FragColor=vec4(encode((t*1.1+core*(.42+.55*t))*beat*min(1.,.35+power)*(1.-.35*cinemaDim)),alpha);
    return;
  }
  if(zone==21.){
    // Cut stone: light bends in, bounces off the back facets and leaves tinted.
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
    // The dials light themselves.
    vec3 col=m.base*(.92+.08*sin(time*.6));
    gl_FragColor=vec4(encode(col*(1.-.42*cinemaDim)),alpha);
    return;
  }
  ${glows ? `
  if(zone==17.||zone==19.){
    float run=.80+.20*sin(P.z*7.+P.x*5.-time*1.6);
    vec3 tone=side();
    float lit=LINES;
    m.glow+=(tone*.95+.04+.38*pow(abs(dot(normalize(axis),normalize(eye-P))),3.))*run*lit;
    m.base*=1.-.8*lit;
  }` : ''}
#ifdef SKY
  if(zone==14.&&(P.y>1.165||abs(P.x)>.4)){
    // The view behind, spread over each glass: the inside mirror and the two on the doors.
    bool inside=abs(P.x)<.4;
    float way=sign(P.x);
    vec2 g=inside?vec2(P.x*2.7,(P.y-1.188)*2.7):vec2((P.x-way*.969)*3.1+way*.13,(P.y-1.014)*2.5-.015);
    vec3 r=normalize(vec3(g+(inside?vec2(-eye.x*.10,.0):vec2(0.)),1.));
    vec3 c=behind(P,r)*vec3(.88,.94,1.)+solarColor*2.*smoothstep(.985,.995,dot(r,worldSun));
    if(inside){
      // Back seat and rear deck along the lower edge.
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
  // Less light from everywhere, more from one side.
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
  // Cloth and velvet glow softly at grazing angles.
  float fuzz=pow(1.-nv,2.6);
  col+=m.sheen*(fuzz*1.7+.10)*(skyLight*.42+sun*.22*kl)*hollow;
  // Mirror-like part: the surroundings, blurred by roughness.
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
    // Metal flakes under the lacquer, each tilted its own way.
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
      // The film lights the cabin: a broad wash plus the screen's reflection.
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
    // The road is a light source of its own.
    float outer=max(smoothstep(.74,.98,P.y)*.55,smoothstep(.93,1.0,abs(P.x)));
    col+=bounce*(body*(.30+.70*max(0.,-N.y)+.30*(1.-abs(N.y)))+m.sheen*fuzz*.4)*outer*ao;
    // Sunlight that has bounced around inside the cabin once.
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
  ${glows ? `
  if(power>0.){
    // Light tubes: soft light on the skin and a streak in anything glossy.
    vec3 wash=tubes(N);
    float dark=1.-.35*cinemaDim;
    col+=power*dark*wash*(body*1.15+m.sheen*.8+.020)*mix(.45,1.,ao);
    col+=power*dark*tubes(R)*(F*(1.05-m.rough)*.85+m.coat*.10);
  }` : ''}
  if(acid>=0.){
    vec3 p=P*vec3(11.,11.,6.);
    float swirl=sin(p.x+p.z+sin(1.6*p.y))+cos(p.y*.82+acid*.17)+.25*sin(2.4*p.x-p.y);
    vec3 silk=.5+.5*cos(vec3(.1,2.1,4.2)+swirl*2.7+acid*.34);
    col=col*.5+silk*silk*(.19+.45*length(col))+.025*silk;
  }
  col+=m.glow*(1.-.38*cinemaDim);
  gl_FragColor=vec4(encode(col),alpha);
}`

const cache = new Map<string, string>()
export function cabinShader(style: string) {
  const key = patterns[style] ? style : 'leather'
  if (!cache.has(key)) {
    const glows = styleOf(key).power > 0
    // Which of the car's own chrome lines turn into light tubes.
    const lines = key === 'neon' ? '1.' : key === 'tech' ? '(zone==17.?.55:0.)' : '0.'
    cache.set(key, common + workshop + craft + lighting(glows).replace('LINES', lines).replace('STYLE', patterns[key]))
  }
  return cache.get(key)!
}
