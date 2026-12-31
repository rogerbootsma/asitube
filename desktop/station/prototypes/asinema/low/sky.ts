import * as T from 'three'
import type {Cover} from './cover'
import {buildForms,formField} from './forms'
import {clock_} from './clock'

// Clouds as real volume: a density for every point in space, lit by marching
// towards the sun. They are drawn in a pass of their own, at a resolution of
// about two million pixels, and only where the cabin leaves the view open.
// Two small maps travel with the ship. One says which weather is where, the
// other holds the shadows that clouds and mountains throw.

// Speed of a storm at r km from its eye, 1 at the edge of the eye (rm).
export const turning=`float turning(float r,float rm){
  if(r<rm)return mix(.62,1.,r/rm);
  float x=pow(rm/r,1.35);
  return sqrt(x*exp(1.-x))*rm/r;
}
`

const shadeField=`
uniform sampler2D shades;
uniform vec4 shadeBox,shadeMid,shadeFar;
// Three shadow maps side by side, each three times as wide as the one before:
// sharp around the ship, still crisp to the left and right, and one that
// reaches the horizon on every side.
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
// The sun as seen from place q: towards east, north and up. The Earth is
// round, so a thousand kilometres nearer to the sun it stands nine degrees
// higher, and shadows are shorter there.
vec3 sunFrom(vec2 q,vec4 s,vec2 ship){
  vec2 v=(q-ship)/6371.;
  return vec3(s.xy-v*s.z,s.z*(1.-.5*dot(v,v))+dot(v,s.xy));
}
// How far a shadow moves for every km of height.
vec2 slantOf(vec3 s){return s.xy/max(.055,s.z);}
`

// Shared by every pass. a is a place: km east, km north, km up.
export const volumeField=formField+shadeField+`
uniform highp sampler3D puff;
uniform sampler2D weather,weatherFar;
uniform vec4 skyBox,farBox; // centre and half size, km on the patch map
uniform vec4 skyMix;          // cumulus, stratocumulus, thunderstorm, high
uniform float mist,roof;
uniform vec2 breeze;
// Tilted at odd angles, the noise never lines up with the ground, so its
// repeats cannot be seen.
const mat3 lean1=mat3(-0.75815,0.36239,0.54210,-0.52845,-0.82852,-0.18520,0.38203,-0.42689,0.81965);
const mat3 lean2=mat3(-0.76066,0.53084,0.37363,-0.03406,-0.60742,0.79365,0.64826,0.59097,0.48012);
// Highest plain and highest ridge that the maps can hold, in km.
#ifdef LAP
const float ridgeTop=12.,plainTop=8.;
#else
const float ridgeTop=8.,plainTop=4.;
#endif
// How far the wind has moved an ocean storm since the map was drawn, in km.
vec2 carry=vec2(0.);
vec4 weatherAt(vec2 q,float lod){
  vec2 st=(q+carry-skyBox.xy)/skyBox.zw*.5+.5;
  vec2 rim=smoothstep(vec2(.004),vec2(.07),min(st,1.-st));
  // Past the edge of the sharp map a wide one goes on to the horizon.
  float near_=rim.x*rim.y;
  vec4 w=vec4(0.);
  if(near_<1.)w=textureLod(weatherFar,(q+carry-farBox.xy)/farBox.zw*.5+.5,max(0.,lod-2.4));
  if(near_>0.)w=mix(w,textureLod(weather,st,lod),near_);
  return vec4(w.r,w.g*(ocean>.5?20.:plainTop),w.b,w.a);
}
// Place on the map of a point given in the axes of the older pictures.
#ifdef LAP
vec2 joinPlace(vec3 p){return bandPlace(p);}
#else
vec2 joinPlace(vec3 p){return p.xy/p.z*6371.;}
#endif
// Cloud bases sit higher over mountains than over the plains.
#ifdef LAP
float baseOf(vec4 w){return 1.5+rise3d*w.g;}
#else
float baseOf(vec4 w){return ocean>.5?.70:1.75+.62*w.g;}
#endif
float fogOf(vec4 w){return (.36+.52*w.g)*rise3d;}
// Three sizes of cumulus, in km from the middle to the rim. Moist air grows
// all of them, dry air shrinks them to nothing, so no cloud is ever cut off.
const vec3 plots=vec3(19.,10.3,5.1);
vec2 here; // place on the map, before the plan is bent
float wetHere; // how cloudy it is right here
float grown(float moist,float need){return smoothstep(0.,.34,moist-need);}
// No cloud above this height here.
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
// One size of cumulus. The sky is divided into plots, each with one cloud
// from the library, at its own place, turn, size and stage of life. Outside
// the cloud the answer is minus a distance that is safe to travel: no cloud
// leaves its plot, so the border is as far as anything can hide.
float heap(vec2 p,mat2 aim,float up_,float moist,float plot,float need,float foot,float salt,inout float size){
  float most=plot*.49*grown(moist,need);
  float above=up_-.95*most;
  if(above>0.||most<plot*.07)return -max(above,.12*plot);
  // Every row of plots starts somewhere else, so no columns line up.
  float row=floor(p.y/plot);
  p.x+=texelFetch(lattice,ivec2(row+salt,salt)&511,0).g*plot*7.;
  vec2 id=vec2(floor(p.x/plot),row),at=p-id*plot,edge=min(at,plot-at);
  float border=min(edge.x,edge.y)+.02*plot;
  vec4 z=texelFetch(lattice,ivec2(id+salt)&511,0);
  // The weather at the middle of the plot decides, for the whole cloud.
  // Sizes are uneven, with many small ones and a few that take all the room.
  vec2 home=(at-.5*plot)*aim;
  // Where that differs a lot from the weather right here, it shrinks. It must
  // stay below the lid, or its head would be sliced off.
  moist=min(weatherAt(here-home,0.).r,wetHere+.10);
  float s=plot*.49*mix(.42,1.,z.x*z.x*(.6+.4*z.x)+.55*smoothstep(.40,.90,moist))*grown(moist,need+.24*z.w);
  // The smallest ones melt away with distance, before they are too fine to
  // draw. They are never switched off.
  if(plot<6.)s*=1.-smoothstep(1.2,2.2,foot);
  s=min(s,plot*.49);
  if(s<plot*.07)return -border;
  vec2 off=at-.5*plot-(z.yz-.5)*(plot-2.*s);
  float gap=max(length(off)-s,up_-.95*s);
  if(gap>0.)return -min(gap,border)-.01;
  vec4 y=texelFetch(lattice,ivec2(id.yx+salt*3.+91.)&511,0);
  float a=y.x*6.2831853,cs=cos(a),sn=sin(a);
  off=mat2(cs,sn,-sn,cs)*off/s;
  // Clouds in small plots are young and flat, those in large ones have had
  // time to grow. The shape belongs to the plot and must not follow the size:
  // a cloud that grows a little would turn into a different one.
  float form=y.z>.90?12.+step(.95,y.z):floor(min(11.99,12.*mix(y.w,plot*(.030+.050*z.x),.50)));
  float d=formAt(vec3(off,up_/s),form,log2(max(1.,foot*32./s)))*s;
  size=s;
  return max(d,-border-.05*s);
}
uniform float pulse;
uniform vec4 look; // of a hurricane: twist noise, towers, grey in the grooves, eddies
uniform vec3 build; // embedded clouds and levels, height of towers, small lumps
uniform vec4 eyes[2]; // place on the map, radius of the strongest wind, spin
// How fast the air turns at a distance from the eye, 1 at the eyewall: the
// wind profile of Holland (1980). The eye itself turns almost as one piece.
${turning}// The finest lumps on a hurricane, carried round by the same wind as the map.
// x broad, y fine.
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
// The skin of a hurricane in km up or down, carried round by the wind. Rising
// towers boil: bulges with smaller bulges on their crests only, the smallest
// barely there. The deck between them is ice, combed into fibres.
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
// The skin found last, and how much of it is boiling tower. On the way to the
// sun it is handed over by the caller, so that bulges shade themselves.
float skinSeen=0.,proudSeen=0.;bool sameSkin=false;
// Relief of an ice shield: fibres drawn out by the wind at three sizes, broad
// swells, and here and there the waves that spread from the tower. In km.
float iceRelief(vec2 q,float foot,float rim){
  vec2 v=mat2(.96,-.28,.28,.96)*(q-breeze);
  vec4 slow=textureLod(detail,v/290.+.3,log2(max(1.,foot*12.)));
  v.y+=16.*(slow.r-.5);
  float a=textureLod(detail,v/vec2(150.,31.)+.3,log2(max(1.,foot*17.))).r-.5,b=textureLod(detail,v/vec2(74.,11.)+.7,log2(max(1.,foot*47.))).r-.5,c=textureLod(detail,v/vec2(33.,4.6)+.1,log2(max(1.,foot*110.))).r-.5;
  float waves=sin(rim*.95+9.*slow.g+5.*a)*smoothstep(.48,.66,slow.a)*(1.-smoothstep(.8,2.4,foot));
  return .75*(slow.r-.5)+.62*a+.34*b+.15*c+.045*waves;
}
// Density from 0 to 1 (x) and how strongly that kind of cloud blocks light
// per km (y). fine adds the small lobes, which only the eye needs.
vec2 cloudAt(vec3 a,vec4 w,float foot,bool fine){
  float h=a.z,base=baseOf(w),d=-1.,block=7.;
  bool lens=false,tempestuous=false,boiling=false,icy=false;
  float crisp_=.30,grownUp=0.,cutting=.175;
  vec3 s=vec3(a.xy-breeze,h);
  // Wind is stronger higher up, so tall clouds lean.
  s.x-=h*.35;
  float lod=log2(max(1.,foot*5.));
  float body=.5;
  vec2 bits=vec2(-1.);
  // Solid storm cloud does not show this noise, so it is not asked for there.
  if(w.b>.02||(w.a>.03&&(ocean<.5||w.a<.97))||(w.r>.12&&h>base&&h<base+2.3)){
    body=textureLod(puff,lean1*s/21.,max(0.,lod-.5)).r*.66+textureLod(puff,lean2*s/57.,max(0.,lod-1.9)).r*.34;
    body=sat((body-.5)*1.32+.5);
  }
  float away=-9.;
  if(w.r>.02&&h<=base-.04)away=0.;
  // Under the solid deck of a storm nobody can see separate heaps.
  if(w.r>.02&&h>base-.04&&(ocean<.5||w.a<.97)){
    float up_=h-base,size=1.;
    const mat2 t0=mat2(.788,.616,-.616,.788),t1=mat2(.921,-.390,.390,.921),t2=mat2(.545,-.839,.839,.545);
    here=a.xy;wetHere=w.r;
    // The plan of plots is bent as well: rows curve and open up.
    vec2 plan=s.xy+vec2(5.5,-3.)*sin(s.yx*vec2(.071,.063)+vec2(0.,1.7))+vec2(3.1,2.6)*sin(s.yx*vec2(-.029,.037)+s.xy*.021);
    float moistest=max(w.r,weatherAt(a.xy,3.5).r*1.3+.08);
    float big=moistest>.38?heap(t0*plan,t0,up_,moistest,plots.x,.38,foot,11.,size):-1.;
    float mid=heap(t1*plan,t1,up_,moistest,plots.y,.12,foot,47.,size);
    float low=foot<2.2?heap(t2*plan,t2,up_,moistest,plots.z,.03,foot,83.,size):-1.;
    away=max(big,max(mid,low));
    // From distance in km to density: a soft skin over a solid inside.
    // As thin as the pixels allow: a cumulus has a hard edge.
    crisp_=clamp(foot*2.2,.13,.30);grownUp=smoothstep(1.1,5.5,size);cutting=mix(.175,.105*size,grownUp);
    d=max(d,(away+.05)/crisp_);
    if(w.r>.12&&up_>0.&&up_<2.3){
      // In busy air the clouds share one base and grow together into banks.
      // These follow the streets, rings and arcs of the weather map closely.
      float rich=smoothstep(.12,.56,w.r),y=up_/(.55+1.75*rich*rich);
      float lumps_=textureLod(puff,lean2*s/12.5,max(0.,lod-.0)).r;
      float bank=rich*.90*smoothstep(0.,.05,y)*(1.-y*sqrt(max(0.,y)));
      if(y<1.)d=max(d,(mix(body,lumps_,.62)-1.+bank)/.24);
    }
  }
  if(w.b>.02&&h>base-.30&&h<base+.62){
    // Stratocumulus: a low sheet, broken into rolls and flat cells.
    float y=(h-base+.30)/(.55+.75*body);
    float cell=textureLod(puff,lean2*vec3(s.xy*vec2(1.,.62),s.z*.5)/23.,max(0.,lod-.7)).r;
    // Rows of cells with clear slots between them, bent by the wind.
    float rows=.5+.5*sin((s.y+.35*s.x)*.62+5.*body+2.4*cell);
    if(ocean>.5)rows=.5;
    float cover=w.b*(.80+.30*rows)*smoothstep(0.,.12,y)*(1.-smoothstep(.45,1.,y)*.75);
    d=max(d,(cell*.62+body*.38-1.+cover)/.30);
  }
  if(ocean>.5){
    // A hurricane. The satellite measured where the top is (w.g) and how
    // thick the cloud looks (w.a). Thick cloud reaches down to the sea, thin
    // cloud is a sheet of ice that floats at the top.
    if(w.a>.02){
      // Brightness from above is opacity, so it sets how much light a ray
      // straight down loses: a soft fade from white deck to thin veil.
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
        // In thin surroundings a tower has a soft, shallow base. A pillar down
        // to the sea would show through the ice around it.
        float among=smoothstep(.50,.86,weatherAt(a.xy,4.8).a);
        bottom=mix(max(bottom,w.g-3.2),bottom,among);soft_=mix(2.4,.55,among);
      }
      float skin=min((top-h)/mix(.55,.95,solid),(h-bottom)/soft_);
      float veil=-log(1.-.955*w.a)/(deep*.62)*mix(.62,1.,w.a);
      float sheet=min(skin,1.)+(1.-solid)*(body-.5)*.7*(1.-w.a);
      // Above the deck the way down to it is free.
      if(w.b<=.02)away=h>top?-.55*(h-top):h>bottom-.6?0.:max(away,-3.);
      if(sheet>d){d=sheet;block=mix(veil,6.,solid);tempestuous=true;}
    }
  }else if(w.a>.03&&h>base-.04){
    // How far inside the rim of the ice shield, in km, and how deep in the tower.
    float left=1.-2.*min(w.a,.5),rim=-13.*log(max(.012,left)),core=sat(2.*w.a-1.),over=smoothstep(.0,.42,core);
    float y=(h-base)/(10.2-base);
    // The tower: stacked bulges, narrow in the middle, that flare out on top.
    float tower=y<1.&&core>0.?((core-.30+.30*smoothstep(.55,1.,y)-.06*sin(y*9.+w.g*7.))*14.+(body-.5)*9.)/2.2:-1.;
    tower*=smoothstep(-.01,.03,y);
    if(tower>d){d=tower;block=8.;boiling=true;}
    // The anvil: air that hits the stratosphere can only spread sideways. Its
    // top is smooth ice with faint fibres. Only where the tower punches
    // through does a dome of boiling heads stand above it.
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
    // Lens clouds stand still over the ridges while the wind blows through.
    vec2 p=mat2(.94,-.34,.34,.94)*a.xy,id=floor(p/31.);
    vec4 z=texelFetch(lattice,ivec2(id+151.)&511,0);
    // Crests of the air wave follow the main ridge, west to east.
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
    // A rising tower boils: heads on heads on heads.
    vec3 v=lean1*s/13.1+.43;
    float big=textureLod(puff,v,log2(max(1.,foot*7.3))).g,mid=textureLod(puff,lean2*s/5.2+.21+.05*big,log2(max(1.,foot*18.))).g,small=fine?textureLod(puff,lean1*s/2.+.57,log2(max(1.,foot*48.))).g:.5;
    d-=(1.15*(1.-big)+.75*(1.-mid)+.40*(1.-small))*(1.-sat(d*.5)*.6);
  }else if(d>-.1&&d*crisp_<.42+3.*cutting*grownUp&&fine&&!lens&&!icy){
    // Cauliflower lobes bite into the outside and leave the core alone.
    if(bits.x<0.)bits=tempestuous?lumps(a,foot):vec2(textureLod(puff,lean2*s/5.6+.21,log2(max(1.,foot*17.))).g,textureLod(puff,lean1*s/1.9+.57,log2(max(1.,foot*48.))).g);
    float lobes=bits.x,shreds=bits.y;
    float bite=.66*(1.-lobes)+.52*(1.-shreds);
    // Large clouds carry large heads, with smaller ones on them.
    if(grownUp>0.&&!tempestuous)bite=mix(bite,1.5*(1.-textureLod(puff,lean1*s/12.4+.43,log2(max(1.,foot*7.7))).g)+1.05*(1.-lobes)+.62*(1.-shreds),grownUp);
    // The lobes are cut equally deep, however thin the skin.
    d-=bite*(tempestuous?.13+.11*look.x:cutting/crisp_)*(1.-sat(d*crisp_*mix(3.3,.45/cutting,grownUp))*.80);
  }
  // Without the lobes, at least as slim as with them.
  else if(!fine&&!lens&&!boiling&&!icy&&grownUp>0.&&d>-.1)d-=1.15*cutting/crisp_*grownUp*(1.-sat(d*crisp_*.45/cutting)*.8);
  // Below zero the answer is a distance to the nearest cumulus, for striding.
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
`

// What the main picture needs: pick up the finished clouds, and the shadow
// on one point of ground.
export const cloudPickup=shadeField+`
uniform sampler2D sheet;
uniform vec2 nudge; // how far this frame looks beside the middle of each pixel
uniform vec4 shadeSun;
uniform vec2 shadeShip;
// The cloud picture has fewer pixels. Blend its neighbours, but leave out
// those that the cabin covered (alpha below zero).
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
  // A little contrast against the surroundings gives back what averaging took.
  vec4 c=sum/total;
  c+=clamp((c-wide_)*.75,-.12,.12);
  c.a=clamp(c.a,0.,1.);
  return vec4(clamp(c.rgb,vec3(0.),vec3(1.02*c.a+.02)),c.a);
}
// Sunlight left after the clouds above a place at this height (drawn km).
float cloudSun(vec2 q,float km){
  vec3 from_=sunFrom(q,shadeSun,shadeShip);
  vec2 slant=slantOf(from_);
  q-=slant*km;
  vec3 s;
  if(from_.z>.34)s=shadesAt(q).rgb;
  else{
    // The sun is a disc, not a point. When it is low, the end of a shadow is
    // drawn out over kilometres while its sides stay sharp.
    vec2 smear=slant*mix(.085,.03,smoothstep(.05,.34,from_.z));
    s=.30*(shadesAt(q-.38*smear).rgb+shadesAt(q+.38*smear).rgb)+.20*(shadesAt(q-smear).rgb+shadesAt(q+smear).rgb);
  }
  return mix(mix(s.r,s.g,smoothstep(1.5,2.3,km)),s.b,smoothstep(3.6,4.6,km));
}
`

// The large pattern. Two slow fields decide what kind of sky a place has:
// how moist the air is, and how strongly the wind combs it. Every formation
// is a stretch of that two-way scale, so one always fades into the next:
//   dry          clear, then a dusting of the smallest cumulus
//   moist, calm  scattered heaps, arcs around cold pools, honeycomb rings
//   moist, windy cloud streets along the wind, bars of lee waves behind ridges
//   wettest      closed cells, a deck with thin cracks
// On top of that the Alps grow their own clouds over the ridges and keep the
// large valleys clear, and a front can cross everything.
const weatherMain=`
varying vec2 st;
uniform float frontal;
uniform sampler2D tempests;
vec4 pick(vec2 c){return texelFetch(lattice,ivec2(c)&511,0);}
vec4 wide(vec2 w,float km,float salt){return textureLod(detail,turn*w/km+salt,0.)-.5;}
// Distance to the nearest and second nearest of scattered points, and the
// random number of the nearest.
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
// Scattered clouds seen from above, their height from 0 to about 1. Few are
// large, many small, and height goes with size. Neighbours merge, so there
// are no seams. flat_ gives them the level top and steep rim of an anvil.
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
// Twist noise. Round spots of the plan are stirred like coffee: most turn with
// the storm, some against it, and they wind up further as they age.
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
// The spiral itself, as in a galaxy: along a logarithmic spiral the bearing
// grows with the logarithm of the distance, so arms look alike at every size
// and get finer towards the eye. Each layer bends the next, which folds the
// filaments into each other. x arms, y filaments, z fine threads.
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
  // Threads thinner than the map can hold would turn into beads.
  float fit=smoothstep(70.,170.,size),finest=smoothstep(170.,420.,size);
  return vec3(arm*arm*.8+crest(c)*.6-.62,crest(e)*.45+(crest(f)*.65-.30)*fit-.25,(crest(g)-.5)*finest);
}
// A real hurricane, set in motion. Every ring turns at its own speed. That
// would wind the picture up, so two copies start over in turn while the
// other one is in full view. Red height, green thickness, blue low cloud.
// grain: arms, filaments and threads of the spiral, and in w the bubbling of
// the tops. They ride along with the wind, or the storm would seem still.
vec3 tempest(vec2 off,float which,vec4 eye,out vec4 grain,out vec3 heat){
  grain=vec4(0.);heat=vec3(0.);
  float r=length(off);
  if(r>775.)return vec3(0.);
  float speed=turning(r,eye.z);
  // Small whirls ride around inside the eyewall and dent it.
  float round_=atan(off.y,off.x),near_=exp(-sq((r-eye.z*.75)/(eye.z*.33)));
  off*=1.+near_*(.085*cos(5.*round_-pulse*.13)+.06*cos(3.*round_-pulse*.085+1.)+.04*cos(8.*round_-pulse*.23+2.));
  vec3 sum=vec3(0.);
  float texel=skyBox.z*2.*dFdx(st.x),power=0.;
  for(int i=0;i<2;i++){
    float p=fract(pulse/44.+.5*float(i)+which*.27),t=p-.5,a=-t*speed*eye.w;
    // One copy is alone in view half of the time, so real relief stays crisp,
    // and the other one costs nothing.
    float share=smoothstep(.22,.78,1.-abs(2.*p-1.)),seed=.37*float(i)+.19*which;
    if(share<=0.)continue;
    float cs=cos(a),sn=sin(a);
    vec2 v=mat2(cs,sn,-sn,cs)*off;
    // Aloft the air streams outwards, and it churns as it goes.
    v*=1.-.055*t*smoothstep(50.,260.,r);
    v+=t*26.*(textureLod(detail,v/170.+float(i)*.37,1.).ra-.5)*smoothstep(12.,120.,r);
    // Eddies of three sizes. The largest also curl the edges of the storm.
    float loose=smoothstep(90.,230.,r);
    v=stir(v,118.,31.+7.*which,(.8+1.9*p)*loose*look.w);
    v=stir(v+17.,53.,63.+7.*which,look.w*(1.+2.6*p)*smoothstep(70.,190.,r))-17.;
    vec2 uv=v/1560.+.5;
    sum+=share*textureLod(tempests,vec2((clamp(uv.x,.001,.999)+which)*.5,uv.y),0.).rgb;
    v=stir(v+9.,23.,97.+7.*which,look.w*(1.2+2.8*p)*smoothstep(80.,240.,r))-9.;
    float swell=textureLod(puff,vec3(v/21.,seed),max(0.,log2(max(1.,texel*5.))-.5)).r-.5;
    float knob=textureLod(puff,vec3(v/6.3,seed+.5),log2(max(1.,texel*14.))).g-.5;
    // Hot towers: young thunderstorms that push through the deck in groups,
    // beside the eye and along the bands further out.
    float hot=0.;
    if(look.y>0.){
      float far_=length(v),group=textureLod(detail,v/430.+seed,0.).r+.35*textureLod(detail,v/130.+seed,0.).a;
      float where=smoothstep(eye.z*.7,eye.z*1.1,far_)*(1.-smoothstep(330.,520.,far_));
      group=smoothstep(.78,.90,group+.10*exp(-sq((far_-eye.z*1.5)/34.)))*where;
      if(group>.01){
        vec3 big=cells(v/27.+seed*9.),small=cells(v/6.1+seed*23.);
        hot=group*(max(0.,1.-1.5*big.x*big.x)*(.55+.45*big.z)+.42*max(0.,1.-1.6*small.x*small.x));
        // The oldest ones have hit the ceiling and spread: a flat top with a
        // steep rim, and a dome where the air still shoots through.
        if(build.x>0.)hot=mix(hot,group*(crowd(v/27.+seed*9.,1.)+.14*crowd(v/6.1+seed*23.,0.)),min(1.,build.x));
      }
    }
    // The streaks come and go. Where they stop, separate clouds stand in the
    // deck, each with its own height, and whole areas lie higher or lower.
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
  // Two mixed patterns are flatter than one: give the contrast back.
  grain/=sqrt(max(power,.25));
  return sum;
}
// Levels were chosen on the map of the Alps. This finds the same on another.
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
  // Bend the ground plan at three sizes, so nothing runs straight for long.
  vec4 bend=wide(w,760.,.2),kink=wide(w,190.,.7),fray=wide(w,47.,.4);
  vec2 v=w+95.*bend.ra+26.*kink.ra+5.*fray.ra;
  vec4 a=wide(w,230.,0.),b=wide(w,83.,.3),e=wide(w+3.*fray.ga,31.,.1);
  float cover=opacity*1.75;
  // Moisture and wind. Wide swings, because a sky needs room to breathe.
  float moist=.52+.20*(skyMix.x-.6)+.34*(cover-.95)+1.55*wide(v,1500.,.35).r+.85*wide(v,620.,.6).a+.40*a.r+.30*(real-.25);
#ifdef LAP
  // Around the world the measured cloud cover decides what climate this is:
  // clear over deserts, busy along the equator and in the storm tracks.
  moist=.40+.20*(skyMix.x-.6)+.34*(cover-.95)+1.05*wide(v,1500.,.35).r+.70*wide(v,620.,.6).a+.36*a.r+1.25*(real-.24);
#endif
  float comb=.5+2.1*wide(v,1900.,.8).r+1.2*wide(w,900.,.15).a;
  float windy=smoothstep(.38,.66,comb);
  // One wind direction for the whole map. The bent ground plan turns it.
  const vec2 along=vec2(.882,.471),cross_=vec2(-.471,.882);
  vec2 flow=w+75.*bend.ra+13.*kink.ra+2.*fray.ra;

  // Dusting: fine, even, hardly organised.
  float dust=.27+.55*e.g+.40*b.g;
  // Scattered heaps in loose groups of very different size.
  float heaps=.40+1.25*a.g+1.15*b.g+.80*b.r+.75*e.g;
  // Streets. Spacing changes slowly, lines end, split and start again.
  float lane=dot(flow,cross_)/17.+1.2*bend.b+.25*kink.b;
  float gaps=textureLod(detail,vec2(dot(flow,along)/230.,(floor(lane)+.5)*.137),0.).r-.5;
  float streets=smoothstep(.30,.92,.5-.5*cos(6.2831853*lane))*(.88+2.4*gaps+.9*e.g+.5*b.r)+.08;
  // Honeycomb: rings of cloud around clear middles.
  vec3 ring=cells(v/47.+.8*kink.gb);
  float wall=1.-smoothstep(.0,.20+.16*ring.z,ring.y-ring.x);
  float honey=wall*(1.02+1.1*b.r+.8*e.g);
  // Cold pools: rain has pushed cool air outwards, heaps stand on its rim.
  float pools=0.,hush=0.;
  vec2 pc=floor(v/112.);
  for(int i=0;i<9;i++){
    vec2 id=pc+vec2(float(i%3-1),float(i/3-1));
    vec4 z=pick(id+vec2(19.,57.));
    if(z.w>.72)continue;
    vec2 off=v-(id+.1+.8*z.xy)*112.;
    float size=17.+38.*z.z,r=length(off)*(1.+.5*kink.r)/size;
    // Strongest on one side, where it runs into the wind.
    float side=.55+.45*dot(normalize(off+1e-3),normalize(z.yx-.5));
    pools=max(pools,exp(-sq((r-1.)*size/6.5))*side*1.5);
    hush=max(hush,1.-smoothstep(.72,1.02,r));
  }
  pools=max(pools*(.75+1.2*e.g+.6*b.r),(heaps-.12)*(1.-hush)*.8);
  // Lee waves: bars across the wind, fading downstream of high ground.
  float upwind=0.;
  for(int i=1;i<=4;i++)upwind=max(upwind,textureLod(high,patchUV(q-along*float(i)*24.),lodOf(5.)).b*patchInside(q-along*float(i)*24.)*(1.-.16*float(i)));
  float lee=smoothstep(.55,1.5,upwind-.55*plain);
  float bar=smoothstep(.35,.95,.5+.5*sin(dot(flow,along)*.40+1.2*bend.b));

  // Along the moisture scale, one after the other.
  float some=smoothstep(.10,.34,moist),plenty=smoothstep(.40,.68,moist),full=smoothstep(.76,1.02,moist);
  float calm=mix(heaps,mix(pools,honey,smoothstep(-.10,.12,wide(w,1050.,.9).r)),plenty);
  float combed=streets*(.72+.40*plenty);
  float cumulus=mix(dust,mix(calm,combed,windy),smoothstep(.22,.50,moist))*some;
  cumulus*=1.-.80*full;

  // The Alps. By day air climbs the ridges and sinks over the wide valleys.
  float ridge=textureLod(high,at,lodOf(2.6)).b-textureLod(high,at,lodOf(5.4)).b;
  float alpine=smoothstep(.45,1.1,plain)*inside;
  float perched=smoothstep(-.12,.62,ridge+.55*b.r+.5*e.g)*(.62+.9*a.g+.5*b.r)*smoothstep(-.05,.35,moist+.12);
  cumulus=mix(cumulus,max(cumulus*.35,perched),alpine*.85);
  cumulus=skyMix.x*clamp(cumulus,0.,1.)*min(1.15,.45+cover*.55);
  cumulus*=smoothstep(.10,.30,cumulus);

  // Sheets: closed cells with thin cracks, or bars of lee waves.
  vec3 tile_=cells(v/29.+.7*kink.ab);
  float deckCells=smoothstep(.015,.20,tile_.y-tile_.x)*(1.02+.5*b.r+.35*e.r)+.10;
  float wet=smoothstep(.52-.30*skyMix.y,.92-.30*skyMix.y,moist+.18*b.r);
  float sheet_=skyMix.y*wet*mix(deckCells,mix(deckCells,bar*1.05,.75),windy*.6);
  sheet_=max(sheet_,min(1.,skyMix.y+.6*skyMix.x)*lee*bar*smoothstep(.12,.40,moist)*.92*step(.3,windy+.4*lee));

  // Thunderstorms. Two families: single ones, and giants whose ice shields run
  // for hundreds of kilometres. What is stored: up to .5 how far a place lies
  // inside the rim of the shield, above that how deep in the rising tower.
  float storm_=0.;
  if(skyMix.z>0.){
    for(int n=0;n<18;n++){
      bool giant=n>8;
      int i=giant?n-9:n;
      float room=giant?330.:104.;
      vec2 slide=giant?vec2(61.,-117.):vec2(0.),id=floor((w+slide)/room)+vec2(float(i%3-1),float(i/3-1));
      vec4 z=pick(id+(giant?vec2(5.,307.):vec2(211.,37.))),y=pick(id+(giant?vec2(401.,83.):vec2(23.,171.)));
      vec2 heart=(id+.08+.84*z.xy)*room-slide,off=w-heart;
      // Storms keep each other company along unsettled air.
      float odds=skyMix.z*min(1.,.35+cover*.6)*(giant?1.15:1.55)*smoothstep(-.17,.16,busy(heart));
#ifdef LAP
      // Thunderstorms belong to the warm, cloudy parts of the world.
      vec2 there=coordinatesAt(patchPoint(heart+breeze));
      odds*=1.5*smoothstep(.22,.55,textureLod(deck,atlas(there),3.).r)*mix(1.,.25,smoothstep(.35,.75,abs(there.y)));
      odds*=1.-smoothstep(1.8,3.2,textureLod(high,patchUV(heart+breeze),lodOf(6.)).b);
#endif
      // A storm is born small. First its tower rises, then the anvil spreads,
      // and it goes the same way back. It never appears at once.
      float age=sat((odds+.05-z.z)/.15);
      if(age<=0.)continue;
      float rises=smoothstep(0.,.65,age),spreads=smoothstep(.20,1.,age);
      float inner=(giant?mix(13.,23.,y.x):mix(7.,14.,y.x))*mix(.6,1.,rises),outer=max(inner*1.35,(giant?mix(85.,165.,y.y*y.y):mix(20.,44.,y.y))*mix(.35,1.,spreads));
      // Downwind the ice streams away, and thins out slowly. Upwind and at the
      // sides it ends in a steep rim with rounded lobes.
      float turn_=-.28+1.1*(y.z-.5),cs=cos(turn_),sn=sin(turn_);
      vec2 v=mat2(cs,-sn,sn,cs)*off;
      float down=v.x/outer;
      v.x-=.36*outer;
      float scale_=sqrt(outer/50.);
      // Some are round, others drawn out by the wind.
      float slim=y.w*y.w;
      float rim=outer-length(v*vec2(mix(.90,.66,slim),mix(1.02,1.75,slim)))+scale_*(26.*b.r+13.*e.r+7.*fray.r)+outer*.55*a.r;
      rim*=mix(1.,.20,smoothstep(.15,1.25,down));
      // An old storm has no tower left. Its ice hangs on as a thinning veil.
      float old_=smoothstep(.45,.15,fract(z.w*7.+y.x*3.));
      rim*=mix(1.,.24,old_);rises*=1.-.9*old_;
      float shield=1.-exp(-max(0.,rim)/13.);
      off+=9.*e.ra+5.*fray.ga;
      float r=length(off),core=max(0.,1.-r/inner)*rises;
      storm_=max(storm_,.5*shield+.5*core*smoothstep(.35,.8,shield));
      cumulus=max(cumulus*(1.-.55*skyMix.z*rises*smoothstep(outer*2.,outer*.7,r)),.90*rises*(1.-smoothstep(inner*.9,inner*2.+20.,r))*(.77+.9*e.g));
    }
  }

  // A front: a long bowed band. High veil ahead of it, a thick bright edge,
  // then a sharp clearing, and showers in honeycombs behind.
  if(frontal>0.){
    vec2 dir=vec2(.80,-.60),side=vec2(.60,.80);
    float run=dot(q,side),f=dot(q-breeze*3.,dir)+run*run*.00042+70.*bend.r+24.*kink.r+6.*fray.r;
    f=mod(f+1010.,1900.)-950.;
    float edge=smoothstep(-34.,-14.,f+7.*e.r),ahead=1.-smoothstep(70.,250.,f+60.*kink.a);
    float band=edge*ahead*frontal;
    // Folds and embedded lines run along the front.
    float folds=.5+.5*sin(f*.085+3.*kink.g+1.5*fray.r);
    float bulk=edge*(1.-smoothstep(40.,120.,f+20.*kink.g));
    storm_=max(storm_*(1.-band),band*(.15+.17*folds+.30*a.r+.16*bulk));
    sheet_=mix(sheet_,.95*max(bulk,ahead*(.35+.6*folds)),band);
    float line=exp(-sq((f+6.)/9.));
    cumulus=mix(cumulus,.25+.6*bulk,band);
    cumulus=max(cumulus,line*frontal*(.95+.8*b.r));
    // Dry air pours in right behind the edge, then the showers follow.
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
        // Arms, filaments and bubbles finer than the satellite saw. They shape
        // the height, and the grooves between them let less light back out.
        float outer=smoothstep(22.,85.,r),wild=smoothstep(60.,240.,r);
        float relief=grain.x*mix(.062,.068,wild)+grain.y*mix(.066,.070,wild)+grain.z*.036;
        t.r+=(relief*outer+mix(.006,.026,wild)*(1.+look.x)*grain.w*smoothstep(10.,50.,r))*smoothstep(.2,.7,t.g);
        float veil=1.-smoothstep(.62,.95,t.g),lift=.42*grain.x+.50*grain.y+.26*grain.z;
        // A tower stands on its own feet: thick, bright and higher.
        float deck=smoothstep(.40,.85,t.g)*smoothstep(eyes[i].z*.9,eyes[i].z*1.7,r)*build.x;
        t.r+=deck*(.062*heat.y+.060*heat.z);
        t.g=sat(t.g+deck*(.16*heat.y-.05));
        float hot=heat.x*look.y*smoothstep(.15,.6,t.g);
        // Only thick cloud is lifted. A raised veil would hang like a curtain.
        t.g=max(t.g,min(1.,1.5*hot));t.r+=hot*build.y/17.*mix(1.,smoothstep(.45,.85,t.g),min(1.,build.x));
        t.g=sat(t.g+lift*outer*t.g*mix(.52,.95,veil));
      }
      // Inside the eye only low cloud remains, no shells of thin ice.
      t.g*=mix(1.,smoothstep(.20,.42,t.r),1.-smoothstep(45.,90.,r));
      if(r<60.){
        // Low cloud in the eye is stirred into curls by the wall around it.
        float turn=atan(off.y,off.x)-pulse*.05-r*.085;
        vec2 arm=vec2(cos(turn),sin(turn));
        float curl=textureLod(puff,vec3(arm*(.12+r*.011),r*.021),0.).r*.6+textureLod(puff,vec3(arm*(.3+r*.03),r*.05+.4),0.).r*.4;
        eyeDeck=max(eyeDeck,(.35+.65*t.b)*smoothstep(.35,.60,curl)*.85*(1.-smoothstep(34.,58.,r)));
      }
      t.b*=smoothstep(38.,58.,r);
      best=max(best,t);
      // The sky around a hurricane is swept clean by sinking air.
      calm_*=mix(1.,smoothstep(330.,900.,r),.78);
    }
    float trade=cumulus*calm_*(1.-.8*smoothstep(.1,.5,best.g));
    gl_FragColor=vec4(sat(max(trade,best.b*.85*(1.-smoothstep(.12,.4,best.g)))),best.r*.85,sat(max(eyeDeck*.95,sheet_*.9*calm_*(1.-smoothstep(.05,.4,best.g)))),best.g);
    return;
  }
  gl_FragColor=vec4(sat(cumulus),plain/plainTop,sat(sheet_)*.90,sat(storm_));
}`

// Cirrus: ice about ten kilometres up. The shapes are real ones, measured by a
// satellite in the one colour of light that only high ice sends back. Eight of
// them, cut free, are strewn over the sky, each at its own size and turn. The
// picture ends at about a kilometre per point. Finer hairs are drawn by
// smearing noise along the fibres, whose direction comes with the picture.
const veilField=`
uniform float veils;
uniform sampler2D veilmap; // R ice, G and B twice the angle of the fibres
float shake=.5; // where the smearing starts, changed from frame to frame
vec4 strewn(vec2 c){return texelFetch(lattice,ivec2(c)&511,0);}
// x how much ice, y how much of it is bright threads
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
    // Upper winds blow roughly one way over a whole region.
    float a=.35+1.5*(textureLod(detail,(id+.5)/23.,0.).r-.5)+.8*(y.x-.5),cs=cos(a),sn=sin(a);
    vec2 flip=vec2(y.y>.5?1.:-1.,y.w>.5?1.:-1.);
    // Bent a little, so that the same shape never comes back quite the same.
    vec2 bend=textureLod(detail,off/690.+y.xw,2.).ra-.5;
    vec2 v=flip*(mat2(cs,-sn,sn,cs)*(off+34.*bend))/half_;
    if(max(abs(v.x),abs(v.y))>=.995)continue;
    float k=floor(y.z*7.999);
    vec2 uv=(vec2(mod(k,4.),floor(k*.25))+clamp(v*.5+.5,.004,.996))*vec2(.25,.5);
    vec3 t=textureLod(veilmap,uv,log2(max(1.,foot*320./half_))).rgb;
    float ice_=t.r;
    if(fine&&ice_>.008&&foot<.9){
      // Falling ice is drawn out into threads by the wind. In the stored pieces
      // they lie flat, so noise stretched that way gives threads of any
      // fineness. They sway, and lean with the direction that was measured.
      vec2 two=t.gb*2.-1.,k_=v*half_;
      float lean_=clamp(.5*two.y/max(.35,1.+two.x),-.6,.6);
      vec4 slow=textureLod(detail,k_/vec2(420.,300.)+y.xz,5.),quick=textureLod(detail,k_/vec2(190.,90.)+y.zw,4.6);
      // Edges fray: some places far more than others.
      vec4 fray=textureLod(detail,k_/vec2(64.,27.)+y.xz,max(1.6,log2(max(1.,foot*19.))));
      float over=k_.y+25.*(slow.r-.5)+6.*(quick.g-.5)+(.4+3.4*smoothstep(.45,.75,quick.r))*(fray.r-.5);
      vec2 along=mat2(cs,sn,-sn,cs)*(flip*vec2(1.,lean_));
      vec4 n1=textureLod(detail,vec2(k_.x/170.,over/15.)+y.wx,log2(max(1.,foot*34.)));
      vec4 n2=textureLod(detail,vec2(k_.x/83.,over/6.1)+y.yz,log2(max(1.,foot*84.)));
      vec4 n3=textureLod(detail,vec2(k_.x/37.,over/2.7)+y.xy,log2(max(1.,foot*190.)));
      float show=1.-smoothstep(.45,1.1,foot);
      float broad_=(n1.r-.5)*2.5,thin=((n2.a-.5)*1.7+(n2.r-.5)*1.+(n3.r-.5)*1.05)*(1.-smoothstep(.16,.5,foot));
      // Tufts: threads start somewhere and end somewhere, with clear air between.
      vec4 tuft=textureLod(detail,w/53.+.6,log2(max(1.,foot*10.)));
      float gap=(tuft.r-.5)*1.7+(tuft.a-.5)*.8+(fray.a-.5)*1.1;
      float hair=clamp((broad_+thin)*mix(.55,1.15,smoothstep(.35,.65,slow.g))+gap,-1.1,2.2)*show;
      // Here and there the sheet breaks up into rows of small round puffs.
      float rows_=smoothstep(.50,.80,textureLod(detail,w/290.+.35,0.).r+.5*(tuft.g-.5))*(1.-smoothstep(.12,.34,foot));
      if(rows_>0.){
        float cell=textureLod(puff,lean2*vec3(w+2.*(tuft.gr-.5),4.)/9.5,log2(max(1.,foot*12.))).g,line=.5+.5*sin(dot(w,along)*2.6+6.*tuft.g+2.*cell);
        hair=mix(hair,clamp((cell-.50)*2.6+(line-.5)*.8+.3*broad_,-.9,1.2),rows_*.75);
      }
      ice_=max(0.,ice_*(1.+.95*hair)+hair*.09*smoothstep(.0,.12,ice_));
    }
    // Two veils on top of each other let through what both let through.
    ice=ice+ice_-ice*ice_*.5;
    bright=max(bright,ice_);
  }
  // A hurricane has its own ice. Nothing may cover its eye.
  if(ocean>.5)ice*=smoothstep(380.,760.,min(length(q-eyes[0].xy),length(q-eyes[1].xy)));
  return vec2(ice,bright);
}
`

// R sunlight that passes all cloud, G only cloud above 2 km, B above 4 km.
// A the height below which mountains block the sun, over 8 km.
const shadeMain=veilField+`
varying vec2 st;
uniform vec4 sunPatch; // sun towards east, north and up at the ship
uniform vec2 sunShip; // where the ship is
void main(){
  vec2 q=shadeBox.xy+(st*2.-1.)*shadeBox.zw;
  vec3 sun_=sunFrom(q,sunPatch,sunShip);
  float rise=max(.055,sun_.z);
  vec2 slant=slantOf(sun_);
  // Size of a texel in km: the wider the map, the coarser the clouds it needs.
  float grain_=shadeBox.z/768.,rough_=clamp(1.+.8*log2(grain_/.46),1.,2.2),soft_=clamp(grain_*.48,.22,1.1);
  // Thin slices where the cumulus is, or its shadow shows them as stairs.
  float foot_=ocean>.5||mist>0.?.15:max(.15,baseOf(weatherAt(q,2.))-.55);
  float all_=0.,mid=0.,top=0.,was=foot_;
  // At a low sun the slices show as stairs. Every texel starts a little higher
  // or lower than its neighbour; fixed to the ground, so nothing flickers.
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
    // Without the small lobes a cloud reads slightly too full.
    float depth=max(0.,c.x-.10)*c.y*slab/max(rise,.22)*.62;
    all_+=depth;
    if(km>2.)mid+=depth;
    if(km>4.)top+=depth;
  }
  // Even thin ice takes the edge off the sun.
  if(sun_.z>.03&&veils>0.)all_+=.36*veilAt(q+slant*10.1,2.,false).x;
  float hidden=0.,away=cellKm>1.?1.7:.6;
  vec2 ahead=normalize(sun_.xy+1e-5);
  float climb=max(-.02,sun_.z)/sqrt(max(.03,1.-sun_.z*sun_.z));
  // Over an ocean storm the clouds themselves are the mountains: the tallest
  // towers throw their shadow far across the deck.
  // A different start for every texel hides the steps.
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
}`

// The skyline of the clouds. For each square of the map: how high any cloud
// in it can reach (R) and how low (G), in km. A ray that stays above or below
// that can leap over the whole square at once.
const capSide=1536,capStep=12
const capMain=`
varying vec2 st;
uniform vec4 capBox;
uniform float crown[16];
// Each cloud keeps to its plot, so only the plots that touch the square count.
float crownOf(vec2 p,mat2 aim,float moist,float plot,float need,float salt,float room){
  if(plot*.49*grown(moist,need)<plot*.07)return -1.;
  float top=-1.;
  // Beside a storm the sky changes within the width of one cloud: leave room.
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
    // The plan is bent and leans with height: leave room for both.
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
}`
// The same for squares twelve times as wide.
const capFarMain=`
uniform sampler2D cap;
void main(){
  vec2 v=vec2(-1.,40.);ivec2 from=ivec2(gl_FragCoord.xy)*12;
  for(int j=0;j<12;j++)for(int i=0;i<12;i++){vec2 c=texelFetch(cap,from+ivec2(i,j),0).rg;v=vec2(max(v.x,c.x),min(v.y,c.y));}
  gl_FragColor=vec4(v,0.,1.);
}`

const cloudMain=veilField+`
uniform vec2 sunShip;
uniform highp sampler2D cap,capFar;
uniform vec4 capBox;
uniform vec4 sunPatch;
uniform float rays; // screen pixels per ray
uniform float mapPulse,beat;
float lobe(float mu,float g){return (1.-g*g)/pow(1.+g*g-2.*g*mu,1.5);}
// Thin high cloud is one bent sheet, not a volume. Ripples of altocumulus.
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
  // Mostly a soft veil with a fine grain. Hard little cells on their own look
  // like confetti from above.
  float veil=textureLod(puff,lean2*vec3(p*vec2(1.,1.35),7.)/47.,max(0.,lod-1.6)).r;
  float s=veil*.62+cells*.34+.13*wave+.40*(where_-1.);
  return vec2(.72*smoothstep(.46,1.02,s),s);
}
void main(){
  orient(acos(1./R)+.355);
  horizon=sqrt(R*R-1.);
  vec3 d=normalize(ray);
  float b=-R*dot(up,d),gap=b-horizon,disc=b*b-R*R;
  // Detail is chosen for the pixels of the screen, not for the wider grid of rays.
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
  // Direction in patch terms, where the clouds live.
  vec3 middle=normalize(R*up+(b-.6*rootFar)*d);
  float cosine=dot(middle,sun);
  vec3 toSun=vec3(sunPatch.xy,max(cosine,.02));
  toSun/=max(1e-3,length(toSun));
  float mus=dot(d,sun);
  // Forward and backward peaks, softened, one set for each bounce of light.
  vec3 phase=vec3(mix(1.,.72*lobe(mus,.62)+.28*lobe(mus,-.22),.62),mix(1.,lobe(mus,.30),.5),1.);
  float day=smoothstep(-.09,.13,cosine);
  float night=1.-smoothstep(-.19,.015,cosine);
  vec3 skyAbove=mix(skylight(cosine)*vec3(.66,.60,.56),vec3(.235,.325,.470),smoothstep(0.,.22,cosine));
  vec3 colour=vec3(0.);
  float clear=1.;
  // Sheets first: cirrus near 10 km, altocumulus near 5.3 km.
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
          // Seen at a slant there is more ice in the way: far veils are dense.
          float mu_=max(.24,dot(-d,normalize(p)));
          float c=1.-exp(-v.x*(.75+.75*v.x)/mu_);
          // Ice throws light forwards. Against the sun the threads light up.
          vec3 ice=skyAbove*1.12+vec3(.74,.755,.77)*sunbeam(10.1,cosine)*day*(.74+.10*v.y+.20*min(2.2,lobe(mus,.62)));
          ice+=vec3(.080,.108,.165)*night;
          c*=mix(.45,1.,smoothstep(-.16,.05,cosine));
          colour+=ice*c;clear*=1.-c;
        }
      }
    }
  }
  // Ripples of small high clouds, only under the Sky menu's own setting.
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
  // Small shifts between neighbours, smoothed away when the picture is
  // picked up, hide the steps of the march.
  vec2 pixel=floor(gl_FragCoord.xy);
  // They change from frame to frame, so over time they average out.
  float dither=fract(52.9829189*fract(dot(pixel,vec2(.06711056,.00583715)))+beat);
  if(ocean>.5&&pulse!=mapPulse){
    // The storm map is a few frames old. Turn it on along the same wind.
    // Measured where the ray meets the cloud top, just as in joinMain.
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
  // A graphics card works on 32 rays in step, so what costs time is not how
  // much one ray does but how different they are. First every ray only looks
  // for cloud and adds up how dense it is. Light is worked out afterwards, at
  // up to three places per ray: where the first, the middle and the last part
  // of what the eye sees of the cloud lies.
  float t=t0;
  bool dense=false;
  float touch=-1.,leap=0.,creep=0.;
  float square=2.*capBox.z/1536.;
  vec2 go=vec2(dot(d,patchE),dot(d,patchN))/square,way=vec2(go.x>0.?1.:0.,go.y>0.?1.:0.);
  go+=vec2(go.x<0.?-1e-5:1e-5,go.y<0.?-1e-5:1e-5);
  // Share of the picture, where along the ray, and how dense.
  vec3 partA=vec3(0.),partB=vec3(0.),partC=vec3(0.);
  int slot=0;
  float behind=clear;
  for(int i=0;i<150;i++){
    if(t>=t1||clear<.02)break;
    float s,h;vec2 q;
    if(!dense&&t>=touch){
      // Leap over squares of the skyline map, large or small, as long as the
      // ray passes above or below everything in them.
      for(int k=0;k<7;k++){
        s=b-t/6371.;h=6371.*(sqrt(max(0.,s*s-disc))-1.);
        q=patchPlace(R*up+t/6371.*d);
        vec2 at=(q+carry-capBox.xy+capBox.zw)/square;
        if(t>=t1||min(at.x,at.y)<=1.||max(at.x,at.y)>=1535.)break;
        vec2 far_=((floor(at/12.)+way)*12.-at)/go;
        float e=min(far_.x,far_.y)+.24*square,fall=s/max(.9,1.+h/6371.),h1=h-fall*e+e*e/12742.;
        vec2 span=texelFetch(capFar,ivec2(at/12.),0).rg;
        if(min(h,h1)<=span.x&&max(h,h1)>=span.y){
          // Something is there. Down to its height, or on to the small squares.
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
    // Past the lowest point of a ray over the horizon, nothing new appears.
    if(s<0.&&h>4.)break;
    if(midSheet.a>0.&&t>=tMid){
      colour+=clear*midSheet.rgb*midSheet.a;clear*=1.-midSheet.a;midSheet.a=0.;
    }
    float slope=max(.02,abs(s)),lean=sqrt(max(.02,1.-slope*slope)),foot=max(.05,t*beamAngle);
    q=patchPlace(R*up+t/6371.*d);
    vec4 w=weatherAt(q,log2(max(ocean>.5?1.16:1.,foot*(ocean>.5?1.6:1.1))));
    float lid=lidOf(w);
    // Short steps through the skin, longer ones once little light is left.
    float fineStep=max(.075,foot*.45)*(1.+3.2*(1.-clear));
    vec2 c=vec2(-9.,0.);
    if(h<=lid)c=cloudAt(vec3(q,h),w,foot,true);
    if(c.x<=.004){
      // Open air. Drop towards the lid, but look around on the way.
      if(t<touch)leap=max(fineStep,creep);
      else if(h>lid)leap=max(.18+foot,min((h-lid)/slope,max(lid>0.?2.2:3.4,foot*5.)/lean+max(0.,h-roof)/slope));
      else leap=dense?fineStep*1.3:max(max(.24,foot*1.1),-.70*c.x);
      t+=leap;
      // What lies behind a gap gets a light of its own.
      if(dense&&slot<2&&(slot<1?partA.x:partB.x)>.04)slot++;
      dense=false;
      continue;
    }
    if(!dense&&t>touch+.02){
      // First touch: go back a little and find the skin of the cloud.
      dense=true;touch=t+fineStep;
      // Over an ocean storm the last step may have jumped into a steep wall.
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
  // A faint part next to a strong one borrows its light. Working that out for
  // each costs far more than anyone can see.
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
    // Light that arrives here: how much cloud stands towards the sun.
    float depth=0.,reach=.13,was=0.,own=0.,next=0.;
    if(ocean>.5&&build.z>0.&&abs(h-w.g)<1.5){
      float solid_=build.z*smoothstep(.25,.8,w.a);
      proudSeen=smoothstep(.05,.95,w.g-weatherAt(q,4.3).g);
      own=skinOf(a,foot,proudSeen)*solid_;
      next=n<2?skinOf(a+toSun*.62,foot*1.4,proudSeen)*solid_:own;
    }
    for(int j=0;j<6;j++){
      // The last one looks straight up: folds between the heads see little
      // sky. That is what models them.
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
    // Three bounces: each one travels deeper and in more directions.
    // Water drops hardly swallow any light: it wanders on through the cloud and
    // comes out softened. So the shaded side glows instead of going grey.
    float lit=ocean>.5?.66*exp(-depth*.80)*phase.x+.36*exp(-depth*.22)*phase.y+.20*exp(-depth*.055)
      :.56*exp(-depth*.80)*phase.x+.33*exp(-depth*.26)*phase.y+.21*exp(-depth*.085)+.14*exp(-depth*.022);
    float crease=.6,ice=0.,moonlit=1.;
    if(ocean<.5&&w.a>.03&&h>8.6){
      // The top of a storm is a shield of ice with low, long relief. The slopes
      // that face the sun are brighter, more so the lower it stands.
      float rim=-13.*log(max(.012,1.-2.*min(w.a,.5))),dome=smoothstep(.52,.70,w.a),step_=max(1.1,foot*1.5);
      vec2 to=toSun.xy/max(.12,length(toSun.xy));
      float here_=iceRelief(q,foot,rim),there=iceRelief(q+to*step_,foot,rim);
      float tilt_=(here_-there)/step_*min(4.,length(toSun.xy)/max(.12,toSun.z));
      // Deep ice is the whitest. Towards the rim it thins and turns grey.
      float deep_=smoothstep(2.,30.,rim);
      lit*=mix(clamp(mix(.50,.74,deep_)+1.15*tilt_+.42*here_,.30,1.08)*mix(.60,1.,smoothstep(.06,.50,cosine)),1.,dome);
      ice=1.-dome;
      moonlit=mix(clamp(.42+.75*here_+1.6*(here_-there)/step_,.10,1.),1.,dome);
    }
    if(ocean<.5&&foot<1.2){
      // Creases between the lobes are darker than their crowns, down to the
      // smallest ones that the screen can show.
      vec3 v=vec3(a.xy-breeze-vec2(h*.35,0.),h);
      crease=sat(1.25*textureLod(puff,lean2*v/5.6+.21,log2(max(1.,foot*17.))).g+.95*textureLod(puff,lean1*v/1.9+.57,log2(max(1.,foot*48.))).g-.62);
      crease=mix(crease,.72,h>8.6&&w.a>.03?max(ice,.6):0.);
      lit*=mix(.80,1.10,crease);
    }
    // Thin skins scatter less light back than the bulk behind them.
    // Against the sun it is the other way round: thin rims light up.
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
    // Light that the ground or the sea throws back up into the folds.
    if(ocean<.5)tone+=vec3(.060,.066,.060)*sunbeam(0.,cosine)*day*(1.-.65*inner)*max(0.,cosine);
    // The deck of a hurricane is not evenly white. Its real brightness shows
    // where fresh towers push up and where old ice thins out.
    if(ocean>.5&&w.a>.2)tone*=mix(vec3(.93,.955,.98),vec3(.985,.99,1.),smoothstep(.25,.75,w.a))*mix(.86,1.,smoothstep(.80,1.,w.a+.25*(1.-smoothstep(.5,.75,w.a))))*mix(1.,mix(.60,.96,smoothstep(.34,.98,w.a)),look.z);
    if(night>.001){
      // Moonlight, from high up: crowns shine, folds stay dark.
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
      // Lightning comes on top of the finished picture, in lightning.ts.
    }
    colour+=share*tone;
  }
  if(midSheet.a>0.){colour+=clear*midSheet.rgb*midSheet.a;clear*=1.-midSheet.a;}
  float cover=1.-clear;
  if(cover<.003)return;
  vec3 excess=max(vec3(0.),colour/cover-.84);
  colour-=cover*excess*excess/(excess+.22);
  gl_FragColor=vec4(colour,cover);
}`

// Puts the cloud picture together. It is as fine as the screen, but each frame
// only draws a coarse grid of rays, every time at other spots. This follows
// each piece of cloud back to where it was in the last picture and lets the new
// samples flow into the pixels they fall on. Within a few frames every pixel
// has had its own, so the cloud is as sharp as if all had been drawn.
const joinMain=`
uniform sampler2D quarters,history;
uniform mat4 past,shift; // place on the globe to the last picture; ray to globe
uniform vec4 phases; // x screen pixels per ray, y 1: no use for the last picture, z storm time since then, w share of new samples
uniform vec2 jitter; // how far the rays lie off the middle of their grid, in rays
uniform vec3 eyeAt; // the ship on the globe
uniform vec4 flat_; // size of the picture, usual height of a cloud
varying vec2 st;
// The last picture between its pixels. A cubic keeps it sharp however often it
// is passed on; beside the cabin only the pixels that hold sky count.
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
  // Where the ray meets the usual cloud top, or passes closest to it.
  float b=-dot(eyeAt,d),c=dot(eyeAt,eyeAt),km=flat_.z;
  // Out in space, above every cloud, there is nothing to look up.
  if(b<=0.||b*b-c+sq(1.+roof/6371.)<=0.){gl_FragColor=vec4(0.);return;}
  // The new samples around this pixel, and the range of colours they span.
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
    // The weather map knows how high the cloud is. Two steps settle it.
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
    // Newly in view: borrow from the neighbours that were just drawn.
    gl_FragColor=total>0.?wide_/total:vec4(0.,0.,0.,-1.);
    return;
  }
  if(total<=0.){gl_FragColor=length(at*flat_.xy-full-.5)>5.?vec4(-1.):was;return;}
  // What the new samples rule out has moved away, so nothing leaves a trail.
  // But a few rays around a small cloud often all miss it, and that says
  // nothing. So in calm flight, when places are found back exactly, the past
  // gives way slowly; a pixel changes once a ray of its own has fallen on it.
  vec4 room=(hi-lo)*.15+.012;
  // In very fast flight the past is worth less.
  float moved=length(at*flat_.xy-full-.5),hurry=smoothstep(5.,18.,moved);
  was=mix(was,clamp(was,lo-room,hi+room),mix(.08,1.,smoothstep(3.,9.,moved)));
  vec4 now_=sure>0.?fresh/sure:was;
  gl_FragColor=mix(mix(was,now_,min(1.,sure)*phases.w),wide_/total,hurry);
}`

// Wrapping 3D noise, made on the GPU once. R big round masses, G small lobes.
const noiseShader=`precision highp float;precision highp int;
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
}`

type Mix=[number,number,number,number,number,number]
// How a hurricane looks: twist noise, towers, grey in the grooves, eddies.
export const looks={mixed:[.60,1,.30,.5],real:[.30,0,.22,.09],towers:[.30,1,.25,.09],flowing:[1,0,1,1]} as const
// What is built on the deck: embedded clouds and levels, towers in km, skin.
export const builds={mixed:[1,3.6,1],real:[0,1,0],towers:[0,1,0],flowing:[0,1,0]}
export type LookName=keyof typeof looks
export type SkyName='natural'|'cumulus'|'layers'|'storm'|'high'|'fog'|'front'|'sea'|'world'
const fixed:Record<Exclude<SkyName,'natural'>,Mix>={
  cumulus:[1,.50,0,.12,0,0],layers:[.45,1,0,.25,0,0],storm:[.62,.10,.66,.30,0,0],high:[.35,.2,0,1,0,0],fog:[0,0,0,.45,1,0],front:[.95,.55,0,.35,0,1],sea:[.95,.35,0,.10,0,0],world:[.90,.45,.34,.42,0,0]
}
// The usual course of a day: fog at sunrise in the cooler half of the year,
// heaps that grow through the afternoon, storms on summer evenings.
export function skyFor(name:SkyName,minutes:number,season:string):Mix{
  if(name!=='natural')return fixed[name]
  const hour=minutes/60,near=(at:number,width:number)=>Math.exp(-((((hour-at+36)%24-12)/width)**2))
  const warm=season==='june'?1:season==='september'?.6:season==='march'?.45:.15
  return [.62+.30*warm*near(15,5)+.08*warm,.55*(1-.55*warm)+.25*near(5,4),.60*Math.max(0,warm-.5)*2*near(17.5,2.6),.55,season==='june'?0:.95*near(7,3.2),0]
}

// The maps are redrawn in strips, one per frame: the weather around the ship,
// the weather out to the horizon, then the shadows of each.
const strips=[12,4,16,12,14,5,1],allStrips=strips.reduce((a,b)=>a+b)

// The wide map, the Alps and the ocean each get a program of their own. A
// graphics card sets room aside for the most demanding line in a program, for
// every pixel, so no view should carry the code of another. (A lesson from
// 3merillon's Mote, docs/performance-pass.md.)
export const kinds=['map','alps','sea','lap'] as const
export type Kind=typeof kinds[number]
export const tailor=(glsl:string,kind:Kind)=>glsl.replace('uniform float close,rise3d,ocean;',`uniform float rise3d;${kind==='lap'?'\n#define LAP':''}
#define close ${kind==='map'?'0.':'1.'}
#define ocean ${kind==='sea'?'1.':'0.'}`)
type Passes={weather:T.ShaderMaterial;cap:T.ShaderMaterial;capFar:T.ShaderMaterial;shade:T.ShaderMaterial;join:T.ShaderMaterial;cloud:T.ShaderMaterial}

export class Sky{
  uniforms:Record<string,T.IUniform>
  // Two of each map: one is on show while the next is drawn in strips.
  private maps=[0,1].map(()=>({
    weather:new T.WebGLRenderTarget(1536,1536,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter}),
    far:new T.WebGLRenderTarget(1024,1024,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter}),
    shades:new T.WebGLRenderTarget(4608,1536,{depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter}),
    cap:new T.WebGLRenderTarget(capSide,capSide,{type:T.HalfFloatType,format:T.RGFormat,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),
    capFar:new T.WebGLRenderTarget(capSide/capStep,capSide/capStep,{type:T.HalfFloatType,format:T.RGFormat,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  }))
  private job?:{step:number;kind:'alps'|'sea'|'lap';held:Record<'capBox'|'skyBox'|'farBox'|'shadeBox'|'shadeMid'|'shadeFar'|'sunPatch'|'sunShip'|'breeze'|'pulse',unknown>}
  private sheets=[0,1].map(()=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter}))
  // The rays of this frame, with their depth.
  private quarters=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  private last:number[]=[]
  // The last picture: how it was seen, from where, and at what storm time.
  private past=new T.Matrix4()
  // The same, for whoever lays something over the clouds.
  get place(){return this.past}
  private seenFrom=0
  private time=0
  private count=0
  // Draws nothing but depth: the clouds only need to know what hides them.
  private outline?:T.ShaderMaterial
  private flat=new T.Scene()
  private view=new T.Scene()
  private page:T.Mesh<T.PlaneGeometry,T.Material>
  private plain:T.PlaneGeometry
  private passes:Record<'alps'|'sea'|'lap',Passes>
  private camera=new T.Camera()
  private ready=false
  private box:T.Mesh
  private drawn=''
  // Share of the usual half a million rays per frame. A slow card gets fewer,
  // one with time to spare up to twice as many while the viewer turns.
  share=1
  most=525000
  // What the maps were last drawn for, each in steps that would show.
  private seen:number[]=[]
  constructor(shared:Record<string,T.IUniform>,common:string,vertexShader:string,band:Record<string,T.IUniform>,private cover:Cover){
    this.uniforms=Object.assign(shared,{
      weather:{value:this.maps[0].weather.texture},weatherFar:{value:this.maps[0].far.texture},farBox:{value:new T.Vector4(0,0,1,1)},shadeFar:{value:new T.Vector4(0,0,1,1)},shadeMid:{value:new T.Vector4(0,0,1,1)},sunShip:{value:new T.Vector2()},shadeShip:{value:new T.Vector2()},shades:{value:this.maps[0].shades.texture},sheet:{value:this.sheets[0].texture},history:{value:this.sheets[1].texture},jitter:{value:new T.Vector2()},beat:{value:0},
      skyBox:{value:new T.Vector4(0,0,1,1)},shadeBox:{value:new T.Vector4(0,0,1,1)},skyMix:{value:new T.Vector4()},mist:{value:0},frontal:{value:0},pulse:{value:0},mapPulse:{value:0},rays:{value:1},quarters:{value:this.quarters.texture},past:{value:new T.Matrix4()},shift:{value:new T.Matrix4()},phases:{value:new T.Vector4()},eyeAt:{value:new T.Vector3()},flat_:{value:new T.Vector4()},look:{value:new T.Vector4(.65,.9,.55,.5)},build:{value:new T.Vector3(1,2.6,1)},roof:{value:12.5},veils:{value:.55},veilmap:{value:null},tempests:{value:null},eyes:{value:[new T.Vector4(0,0,45,2.2),new T.Vector4(0,0,24,2.2)]},
      breeze:{value:new T.Vector2()},sunPatch:{value:new T.Vector4(0,0,1,0)},shadeSun:{value:new T.Vector4(0,0,1,0)},puff:{value:null},library:{value:null},crown:{value:new Float32Array(16)},cap:{value:null},capFar:{value:null},capBox:{value:new T.Vector4(0,0,1,1)}
    })
    const around=Object.assign({},this.uniforms,band),given=(kind:Kind)=>kind==='lap'?around:this.uniforms
    const page=(main:string,kind:Kind)=>new T.ShaderMaterial({uniforms:given(kind),depthTest:false,depthWrite:false,blending:T.NoBlending,
      vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:tailor(common+volumeField+main,kind)})
    const set=(kind:Kind):Passes=>({weather:page(weatherMain,kind),cap:page(capMain,kind),capFar:page(capFarMain,kind),shade:page(shadeMain,kind),join:page(joinMain,kind),
      cloud:new T.ShaderMaterial({uniforms:given(kind),side:T.BackSide,depthWrite:false,blending:T.NoBlending,vertexShader,fragmentShader:tailor(common+volumeField+cloudMain,kind)})})
    this.passes={alps:set('alps'),sea:set('sea'),lap:set('lap')}
    this.page=new T.Mesh(new T.PlaneGeometry(2,2),this.passes.alps.weather)
    this.page.frustumCulled=false
    this.plain=this.page.geometry
    this.flat.add(this.page)
    this.box=new T.Mesh(new T.BoxGeometry(2,2,2),this.passes.alps.cloud)
    this.box.frustumCulled=false
    this.view.add(this.box)
  }
  private noise(gl:T.WebGLRenderer){
    const n=96,target=new T.WebGL3DRenderTarget(n,n,n,{format:T.RGFormat,depthBuffer:false})
    const t=target.texture
    t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping
    t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
    const material=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms:{layer:{value:0}},depthTest:false,depthWrite:false,blending:T.NoBlending,
      vertexShader:'in vec3 position;in vec2 uv;out vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:noiseShader})
    this.page.material=material
    for(let i=0;i<n;i++){
      material.uniforms.layer.value=(i+.5)/n
      t.generateMipmaps=i===n-1
      gl.setRenderTarget(target,i)
      gl.render(this.flat,this.camera)
    }
    material.dispose()
    this.uniforms.puff.value=t
    const {library,crown}=buildForms(gl,this.flat,this.page,this.camera,t)
    this.uniforms.library.value=library;this.uniforms.crown.value=crown
  }
  // Call before the main picture. turn is how the ship leans.
  draw(gl:T.WebGLRenderer,scene:T.Scene,camera:T.Camera,space:T.Object3D,hidden:T.Object3D[],moving:boolean,still=false){
    const u=this.uniforms,before=gl.getRenderTarget(),auto=gl.autoClear
    if(!this.ready){this.noise(gl);this.ready=true}
    // The ship's place on the patch map, and the sun as seen from there.
    const lon=u.region.value.x-u.patchAt.value.x,lat=u.region.value.y,at=u.patchAt.value.y
    const c=Math.cos(lat),up=Math.sin(at)*Math.sin(lat)+Math.cos(at)*c*Math.cos(lon)
    const kind=u.lap.value?'lap':u.ocean.value?'sea':'alps',lap=kind==='lap'
    const x=lap?u.lane.value:6371*c*Math.sin(lon)/up,y=lap?0:6371*(Math.cos(at)*Math.sin(lat)-Math.sin(at)*c*Math.cos(lon))/up
    const km=(u.R.value-1)*6371
    const place=(box:T.Vector4,ahead:number,w:number,h:number,texels:number)=>{
      // Move in whole texels, so nothing shimmers while gliding.
      // Sixteen at a time, so that the smaller copies stay in place as well.
      const a=32*w/texels,b=32*h/texels
      box.set(Math.round(x/a)*a,Math.round((y+ahead)/b)*b,w,h)
    }
    // The size changes in steps, for the same reason.
    const wide=Math.pow(2,Math.ceil(Math.max(0,Math.log2(km/100)*.55-.02)*2)/2)
    // Both maps are fixed to the ground, so they stay right for a few frames.
    // Redraw them only once something has moved, and never every frame.
    const s=u.sun.value as T.Vector3,tilt=Math.acos(1/u.R.value)+.355
    const uz=s.y*Math.cos(tilt)+s.z*Math.sin(tilt),nz=s.y*Math.sin(tilt)-s.z*Math.cos(tilt)
    u.sunPatch.value.set(s.x,nz,uz,0);u.sunShip.value.set(x,y)
    const cloudy=u.opacity.value>0,mix=u.skyMix.value,breeze=u.breeze.value
    // In calm flight they stay right for a few seconds: 14 km of ground, a third
    // of a degree of sun. A low sun moves shadows faster, so it counts for more.
    // Round the Earth the maps reach so far along the track that 40 km make no difference (checked against a finished picture).
    const fine_=uz<.3?600:260
    const now=[x%40030/3,y/3,Math.log(km)*60,s.x*900,nz*900,uz*900,breeze.x*6,breeze.y*6,mix.x*90,mix.y*90,mix.z*90,u.frontal.value*90,u.mist.value*90,u.opacity.value*200,u.ocean.value,u.pulse.value*u.ocean.value*8,u.look.value.x*99,u.look.value.y*99,u.look.value.w*99,u.veils.value*120,u.build.value.x*99,u.build.value.y*9]
    const slow=[lap?3/40:3/14,3/14,1,fine_/900,fine_/900,fine_/900],steps=now.map((v,i)=>v*(slow[i]??1))
    // Drawn anew once one of them has moved by a whole step. Not at every line one of them happens to cross: that is three times as often.
    const old=this.seen.length!==steps.length||steps.some((v,i)=>Math.abs(v-this.seen[i])>=1)
    let whole=!moving
    if(cloudy){
      const ocean=u.ocean.value as number,size=ocean?2048:1536,sky=new T.Vector4(),shade=new T.Vector4(),wideSky=new T.Vector4(),wideShade=new T.Vector4(),midShade=new T.Vector4(),capBox=new T.Vector4()
      // Out to the horizon on every side, and a little further.
      const reach=Math.acos(1/u.R.value),most=lap?2500:Math.min(7000,Math.max(2600,6371*Math.tan(reach)*1.35+500))
      place(wideSky,0,most,most,1024);place(wideShade,0,Math.min(most,6371*reach*1.15+260),Math.min(most,6371*reach*1.15+260),1536)
      place(sky,430,Math.min(ocean?1700:1100,640*wide),Math.min(ocean?1600:1000,640*wide),size)
      place(capBox,300,Math.min(780,430*wide),Math.min(780,430*wide),capSide)
      place(shade,(ocean?290:190)*wide,Math.min(ocean?1000:620,(ocean?420:250)*wide),Math.min(ocean?900:560,(ocean?370:225)*wide),1536)
      place(midShade,(ocean?420:380)*wide,shade.z*2.7,shade.w*2.7,1536)
      // After a jump to another place or height the maps on show are useless:
      // draw both at once. Otherwise spread the work evenly over frames.
      const shown=u.skyBox.value as T.Vector4,jump=kind!==this.drawn||Math.hypot(shown.x-sky.x,shown.y-sky.y)>.12*sky.z||Math.abs(Math.log(shown.z/sky.z))>.12
      whole||=jump
      if(old&&(whole||!this.job)){
        this.seen=steps
        this.job={step:0,kind,held:{capBox,skyBox:sky,farBox:wideSky,shadeBox:shade,shadeMid:midShade,shadeFar:wideShade,sunPatch:u.sunPatch.value.clone(),sunShip:u.sunShip.value.clone(),breeze:breeze.clone(),pulse:u.pulse.value}}
        if(this.maps[1].weather.width!==size)this.maps[1].weather.setSize(size,size)
      }
      if(this.job)clock_.run('weather maps',()=>{do this.strip(gl);while(whole&&this.job)})
    }
    gl.autoClear=false
    // The picture is as fine as the screen. The number of rays is not: about
    // half a million, whatever the screen.
    const size=gl.getDrawingBufferSize(new T.Vector2()),w=size.x,h=size.y,rays=Math.max(1,Math.sqrt(w*h/(this.most*(still?2:this.share))))
    const gw=Math.max(2,Math.ceil(w/rays)),gh=Math.max(2,Math.ceil(h/rays))
    if(this.sheets[0].width!==w||this.sheets[0].height!==h){for(const sheet of this.sheets)sheet.setSize(w,h);whole=true}
    if(this.quarters.width!==gw||this.quarters.height!==gh)this.quarters.setSize(gw,gh)
    // Anything that changes at a stroke makes the older quarters useless.
    if(this.last.length!==now.length||now.some((v,i)=>Math.abs(v-this.last[i])>12))whole=true
    this.last=now
    if(cloudy){
      // From a place on the globe, east, north and up at the patch centre, to
      // the picture: first relative to the ship, then through the camera.
      const ct=Math.cos(tilt),st=Math.sin(tilt),sa=Math.sin(-lon),ca=Math.cos(-lon),sp=Math.sin(at),cp=Math.cos(at),sr=Math.sin(lat),cr=Math.cos(lat)
      const globe=(a:number,b:number,c:number)=>new T.Vector3(a,b*st+c*ct,-b*ct+c*st)
      const U=lap?globe(0,0,1):globe(cp*sa,cr*sp-sr*cp*ca,sr*sp+cr*cp*ca),E=lap?new T.Vector3(1,0,0):globe(ca,sr*sa,-cr*sa),N=new T.Vector3().crossVectors(U,E),ship=globe(0,0,u.R.value)
      // three.js only does this once it renders, which is a frame too late.
      space.updateMatrixWorld();camera.updateMatrixWorld()
      const view=new T.Matrix4().extractRotation(camera.matrixWorldInverse).multiply(new T.Matrix4().extractRotation(space.matrixWorld))
      const seen=view.clone().multiply(new T.Matrix4().makeBasis(E,N,U))
      const eye=new T.Vector3(ship.dot(E),ship.dot(N),ship.dot(U))
      const straight=camera.projectionMatrix.clone()
      u.eyeAt.value.copy(eye)
      const toPicture=straight.clone().multiply(seen)
      // The direction through a pixel, turned back to the globe.
      u.shift.value.copy(seen).transpose().multiply(camera.projectionMatrixInverse)
      toPicture.multiply(new T.Matrix4().makeTranslation(-eye.x,-eye.y,-eye.z))
      if(!this.outline){
        this.outline=new T.ShaderMaterial({vertexShader:'attribute vec3 offset;void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position+offset,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.,0.,0.,-1.);}',side:T.DoubleSide})
        Object.assign(this.outline.defaultAttributeValues,{offset:[0,0,0]})
      }
      const shown=hidden.map(o=>o.visible),override=(scene as T.Scene).overrideMaterial
      this.box.quaternion.copy(space.quaternion)
      const passes=this.passes[kind]
      this.box.material=passes.cloud
      const target=this.quarters
      // The rays wander through their grid so that every new one falls into the
      // largest gap left by those before it (the R2 sequence).
      if(whole)this.count=0
      const n=this.count++,jx=(.5+n*.7548776662466927)%1-.5,jy=(.5+n*.5698402909980532)%1-.5
      u.jitter.value.set(jx,jy);u.beat.value=(this.count*.61803)%1;u.rays.value=rays
      // The grid is a little wider than the screen, by part of a ray.
      const px=gw*rays/w,py=gh*rays/h,P=camera.projectionMatrix.elements
      // From the screen's own frame to that of the grid: same corner, wider.
      P[0]/=px;P[4]/=px;P[8]=(P[8]-1)/px+1;P[1]/=py;P[5]/=py;P[9]=(P[9]-1)/py+1
      P[8]+=jx*2/gw;P[9]+=jy*2/gh
      // The cabin goes in first, for its depth only. It blocks everything
      // that is hidden behind walls, seats and the cinema screen.
      for(const o of hidden)o.visible=false
      space.visible=false
      ;(scene as T.Scene).overrideMaterial=this.outline
      gl.setRenderTarget(target)
      gl.clear()
      this.cover.block(gl)
      gl.render(scene,camera)
      ;(gl.getContext() as WebGL2RenderingContext).clearBufferfv(6144,0,[0,0,0,-1])
      ;(scene as T.Scene).overrideMaterial=override
      hidden.forEach((o,i)=>{o.visible=shown[i]})
      space.visible=true
      clock_.run('clouds',()=>gl.render(this.view,camera))
      // The rarer the rays, the more each has to count, or the picture blurs
      // while it waits. Where every pixel has its own, a long mean is calmer.
      u.phases.value.set(rays,whole?1:0,u.pulse.value-this.time,n<rays*rays*1.4?.95:Math.min(.85,.16+.05*rays*rays))
      camera.projectionMatrix.copy(straight)
      // On the way around the Earth the axes turn along with the ship.
      const angle=lap?x/6371-this.seenFrom:0,ca_=Math.cos(angle),sa_=Math.sin(angle)
      u.past.value.copy(this.past).multiply(new T.Matrix4().set(ca_,0,sa_,0,0,1,0,0,-sa_,0,ca_,0,0,0,0,1))
      this.past.copy(toPicture);this.time=u.pulse.value;this.seenFrom=lap?x/6371:0
      u.flat_.value.set(w,h,u.ocean.value?14:3,0)
      this.page.material=passes.join
      this.sheets.reverse()
      u.sheet.value=this.sheets[0].texture;u.history.value=this.sheets[1].texture
      gl.setRenderTarget(this.sheets[0])
      if(this.cover.on)this.page.geometry=this.cover.frame as unknown as T.PlaneGeometry
      clock_.run('cloud picture',()=>gl.render(this.flat,this.camera))
      this.page.geometry=this.plain;this.cover.wipe(gl)
    }else{
      gl.setRenderTarget(this.sheets[0])
      ;(gl.getContext() as WebGL2RenderingContext).clearBufferfv(6144,0,[0,0,0,0])
    }
    gl.autoClear=auto
    gl.setRenderTarget(before)
  }
  // Draw the next strip of the maps: first the weather, then its shadows. All
  // strips use the place, wind and sun of the moment the first one was drawn.
  private strip(gl:T.WebGLRenderer){
    const job=this.job!,u=this.uniforms,next=this.maps[1]
    let part=0,k=job.step
    while(k>=strips[part])k-=strips[part++]
    const shading=part>1,line=part>4,count=strips[part],target=part===6?next.capFar:line?next.cap:shading?next.shades:part?next.far:next.weather
    const held={...job.held}
    // Each wide map is drawn by the same program as the sharp one.
    if(part===1)held.skyBox=held.farBox
    if(part===3)held.shadeBox=held.shadeFar
    if(part===4)held.shadeBox=held.shadeMid
    const keep=Object.entries(held).map(([name,value])=>{const was=u[name].value;u[name].value=value;return [name,was] as const})
    const shown=[u.weather.value,u.weatherFar.value],auto=gl.autoClear
    const capped=u.cap.value
    if(shading){u.weather.value=next.weather.texture;u.weatherFar.value=next.far.texture}
    if(part===6)u.cap.value=next.cap.texture
    const from=Math.round(target.height*k/count),to=Math.round(target.height*(k+1)/count)
    const wide=shading&&!line?target.width/3:target.width,left=part===3?wide*2:part===4?wide:0
    target.viewport.set(left,0,wide,target.height)
    target.scissorTest=true;target.scissor.set(left,from,wide,to-from)
    if(!shading)target.texture.generateMipmaps=k===count-1
    gl.autoClear=false
    const passes=this.passes[job.kind]
    this.page.material=part===6?passes.capFar:line?passes.cap:shading?passes.shade:passes.weather
    gl.setRenderTarget(target);gl.render(this.flat,this.camera)
    gl.autoClear=auto
    ;[u.weather.value,u.weatherFar.value]=shown;u.cap.value=capped
    for(const [name,was] of keep)u[name].value=was
    if(++job.step<allStrips)return
    this.maps.reverse()
    u.weather.value=next.weather.texture;u.weatherFar.value=next.far.texture;u.shades.value=next.shades.texture
    u.cap.value=next.cap.texture;u.capFar.value=next.capFar.texture;u.capBox.value=job.held.capBox
    u.skyBox.value=job.held.skyBox;u.farBox.value=job.held.farBox;u.shadeBox.value=job.held.shadeBox;u.shadeFar.value=job.held.shadeFar;u.shadeMid.value=job.held.shadeMid
    u.shadeSun.value.copy(job.held.sunPatch);u.shadeShip.value.copy(job.held.sunShip);u.mapPulse.value=job.held.pulse
    this.drawn=job.kind;this.job=undefined
  }
  // Let the driver build everything one view needs at once, side by side.
  prepare(gl:T.WebGLRenderer,kind:'alps'|'sea'|'lap'){
    const before=gl.getRenderTarget(),jobs:Promise<unknown>[]=[],p=this.passes[kind]
    for(const [name,target] of [['weather',this.maps[0].weather],['cap',this.maps[0].cap],['capFar',this.maps[0].capFar],['shade',this.maps[0].shades],['join',this.sheets[0]],['cloud',this.quarters]] as const){
      const scene=new T.Scene(),m=new T.Mesh(name==='cloud'?this.box.geometry:this.page.geometry,p[name]);m.frustumCulled=false;scene.add(m)
      gl.setRenderTarget(target);jobs.push(gl.compileAsync(scene,this.camera).then(()=>clock_.note(name)))
    }
    gl.setRenderTarget(before)
    return Promise.all(jobs)
  }
  // Have the programs of the other view ready before anyone asks for it.
  warm(gl:T.WebGLRenderer){
    const before=gl.getRenderTarget(),scene=new T.Scene()
    for(const other of Object.values(this.passes))for(const material of Object.values(other)){
      if(other.cloud===this.box.material)break
      const m=new T.Mesh(this.page.geometry,material);m.frustumCulled=false;scene.add(m)}
    gl.setRenderTarget(this.quarters)
    void gl.compileAsync(scene,this.camera).catch(()=>{})
    gl.setRenderTarget(before)
  }
  // The weather map as pixels, for tests.
  read(gl:T.WebGLRenderer){
    const map=this.maps[0].weather,{width,height}=map,data=new Uint8Array(width*height*4)
    gl.readRenderTargetPixels(map,0,0,width,height,data)
    return {width,height,data}
  }
}
