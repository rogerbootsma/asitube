// Water. One recipe for sea, lakes and rivers, in every view.
//
// From orbit nobody sees waves, only what they do together. Each wave is a
// small mirror. The sun shows wherever enough of them happen to be tilted the
// right way, so its image becomes a path that is wide on rough water and small
// and dazzling on calm water. How strongly the mirrors are tilted follows from
// the wind: Cox and Munk measured it in 1954 from photographs of the glitter.
// That is why wind, oil films, currents and the lee of islands all show inside
// the sun's path and nowhere else: near its centre calm water is brighter,
// outside it rough water is.
export const waterField=`
// Mean square of the slopes. film: 0 clean water, 1 under a film of oil, which
// smooths the smallest waves away.
float slopesOf(float wind,float film){return mix(.0030+.00512*wind,.0062+.00130*wind,film);}
// Sunlight thrown back by water with these slopes; white paper in full sun is 1.
float glitter(vec3 at,vec3 d,vec3 from,float slopes){
  vec3 h=normalize(from-d);
  float c=max(.05,dot(h,at)),c2=c*c,view=max(0.,-dot(at,d));
  float mirror=.02+.98*pow(1.-sat(-dot(h,d)),5.);
  // Close to the horizon waves hide each other.
  float open_=4.*sqrt(view*view+.9*slopes)*c2*c2*(1.+.5*slopes/max(.01,view*view+.02));
  return mirror*exp(-(1.-c2)/(c2*slopes))/(slopes*open_)*smoothstep(-.02,.03,dot(at,from));
}
// Light of the sky in the same mirrors. Rough water never becomes a full one.
float skyMirror(float view,float slopes){return .02+.98*pow(1.-view,5.)/(1.+28.*slopes+.9*sqrt(slopes));}
// Adds light to a colour that is already in screen values.
vec3 brighten(vec3 col,vec3 light){
  col=pow(pow(max(vec3(0.),col),vec3(1.6667))+2.05*light,vec3(.6));
  // The heart of the glint is brighter than any screen. Bend it over softly.
  vec3 over=max(vec3(0.),col-.58);
  return col-over+.42*(1.-exp(-over/.60));
}
// The surface as wind and swell shape it. Everything here is a line, never a
// patch, and lines only stay lines when a whole stretch of sea shares one wind.
// So the sea is laid out in cells of some 500 km, each with its own wind, and
// neighbours blend where they meet.
struct Sea{float streak,roll;vec2 tilt;};
Sea combed(vec2 k,float foot,float view,vec2 along_){
  Sea sea_=Sea(0.,0.,vec2(0.));
  float slant=foot/max(.12,view);
  // Slow bends, so that no line is drawn with a ruler.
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
    p=mat2(cs,-sn,sn,cs)*p; // x along the wind
    vec2 at_=h.xy*7.;
    // Foam and small waves gather in streaks.
    float streak=(textureLod(detail,p/vec2(46.,7.3)+at_,log2(max(1.,slant*70.))).r-.5)*1.2+(textureLod(detail,p/vec2(19.,2.9)+at_,log2(max(1.,slant*176.))).a-.5)*1.1;
    // Air over the sea turns in long rolls. Where they sink the wind is
    // fresher: narrow streaks two or three km apart, many times as long.
    vec4 r1=textureLod(detail,p/vec2(150.,14.)+at_,log2(max(1.,slant*36.))),r2=textureLod(detail,p/vec2(64.,5.6)+at_,log2(max(1.,slant*91.)));
    float roll=smoothstep(.36,.64,r1.g)-.5+.7*(smoothstep(.34,.66,r2.b)-.5);
    // Swell. Long waves from two storms far away cross each other in groups.
    // They are slopes, not colour: the light on them follows from the mirror.
    vec2 tilt=vec2(0.);
    if(foot<.5){
      vec4 g=textureLod(detail,p/31.+at_,max(2.6,log2(max(1.,slant*16.5))));
      vec2 look=mat2(cs,-sn,sn,cs)*along_;
      // One swell leads here, the other there. Equally strong everywhere, they
      // would weave a net.
      float leads=smoothstep(.40,.60,textureLod(detail,p/118.+at_.yx+.3,4.).b);
      for(int i=0;i<7;i++){
        float m=float(i),L=.40*pow(1.33,m),t=(i%2==0?-.35:.62)+.19*sin(m*2.4);
        vec2 dir=vec2(cos(t),sin(t));
        float seen_=foot*mix(1.,1./max(.12,view),abs(dot(dir,look))),fade=smoothstep(.46,.22,seen_/L);
        if(fade<=0.)continue;
        float phase=6.2831853*(dot(p,dir)/L+1.5*(g[(i+1)%4]-.5)),group=smoothstep(.36,.62,g[i%4])*mix(.10,1.12,i%2==0?1.-leads:leads);
        tilt+=dir*fade*group*(cos(phase)+.28*cos(2.*phase))*(i<3?.030:i<5?.019:.012);
      }
      // Here the swell runs high, there the sea lies almost still.
      tilt*=.25+1.0*smoothstep(.40,.60,textureLod(detail,p/210.+at_.yx,4.6).g);
      tilt=tilt*mat2(cs,-sn,sn,cs);
    }
    sea_.streak+=w[n]*streak;sea_.roll+=w[n]*roll;sea_.tilt+=w[n]*tilt;
  }
  return sea_;
}
// k place in km, fixed to the Earth; q the same on the map of the shadows. foot km that one pixel covers. body colour
// of the water itself. fetch: 1 open sea, .5 lake, 0 river. shore 0 to 1: how
// near land is. shadow: share of the sun that gets past the clouds.
vec3 waterLight(vec3 at,vec3 d,vec2 k,vec2 q,float foot,vec3 body,float fetch,float shore,float shadow,float km,float lee,float gale){
  float view=max(0.,-dot(at,d)),cosSun=dot(at,sun),slant=foot/max(.12,view);
  vec4 region_=hexed(k/420.+.3,0.),gust=hexed(turn*k/71.,log2(max(1.,slant*7.2))),paw=hexed(k/9.,log2(max(1.,slant*57.)));
  // Wind in metres per second: weather, gusts, cat's paws.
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
    // Natural oils gather in thin films. Eddies draw them out into threads that
    // curl up. A fresh wind tears them apart.
    float calm_=smoothstep(8.6,4.6,wind)*smoothstep(1.8,.35,slant);
    if(calm_>.01){
      vec2 c=k/64.+region_.gb;
      for(int i=0;i<3;i++){vec2 f=textureLod(detail,c*.29+float(i)*.37,4.6).ra-.5;c+=vec2(f.y,-f.x)*1.15;}
      vec4 t=textureLod(detail,c*.62,log2(max(1.,slant*5.5))),u=textureLod(detail,c*1.9+.4,log2(max(1.,slant*17.)));
      float thin=1.-smoothstep(.010,.045,abs(t.r-.5)),fine_=1.-smoothstep(.012,.06,abs(u.a-.5+.4*(t.g-.5)));
      film=calm_*sat(.85*thin*smoothstep(.30,.60,t.a)+.62*fine_*smoothstep(.42,.70,t.b)+.45*smoothstep(.56,.72,t.a));
    }
    // Tides push waves up from the deep, in packets of a dozen that run away
    // from shelves and straits in wide arcs, the spacing shrinking behind.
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
  // How well the water outside the path catches the glow of the sky. Rough
  // streaks catch a little more, threads of oil less.
  float marks_=max(.3,(1.+.45*(region_.r-.5)+.42*roll_+.34*streak_+.30*lines_)*(1.-.34*film)*(1.-.40*lee));
  wind+=1.3*roll_;
  wind*=1.-.72*lee;
  wind=mix(max(.6,wind)*mix(.22,1.,smoothstep(0.,.8,fetch)),gale,step(16.,gale));
  float slopes=slopesOf(min(wind,19.),film)*(1.+.58*lines_);
  // Whitecaps: only a full gale paints the sea white.
  float foam=1.-exp(-2.9e-6*pow(min(wind,34.),3.52)*3.4);
  foam*=foam_;
  body=mix(body*(1.+.35*(region_.r-.5)+.08*(gust.r-.5)),vec3(.62,.68,.72),min(.75,foam));
  // Water drinks light. What it gives back is its own colour, the sky, and sun.
  float dark_=1.-smoothstep(-.23,.02,cosSun);
  // Swell and currents tilt whole stretches of the surface a little. Their
  // relief shows where a change of roughness alone would not.
  vec3 e_=normalize(cross(at,vec3(.31,.17,.93))),u_=cross(at,e_);
  vec2 lean_=.016*(gust.gb-.5)+.012*(paw.gb-.5)*smoothstep(.55,.12,slant)+.026*(region_.gb-.5);
  // The mirror itself: this place on the slope of its waves.
  vec3 wave_=normalize(at-(close>.5?tilt.x*patchE+tilt.y*patchN:tilt.x*e_+tilt.y*u_));
  float face_=max(.02,-dot(wave_,d));
  at=normalize(wave_+(lean_.x*e_+lean_.y*u_)*mix(.45,.55,fetch));
  // Sunlight goes into the water and comes back blue. Under a cloud only the
  // light of the sky does. This is what shows a shadow away from the glitter.
  float high_=smoothstep(-.02,.42,cosSun);
  vec3 col=body*illumination(at,km)*mix(vec3(.26,.34,.48),mix(vec3(.66,.72,.80),vec3(1.12,1.54,1.84),high_),shadow);
  // The sky is not even either: at a low sun its far side is much darker.
  float side_=mix(1.,smoothstep(-.9,.75,dot(reflect(d,wave_),sun)),.62*(1.-smoothstep(.12,.62,cosSun)));
  vec3 light=skyMirror(face_,slopes)*skylight(cosSun)*vec3(.80,.95,1.10)*side_*marks_;
  // A low sun turns gold, then copper, and so does its path.
  vec3 beam=directSun(km,cosSun)*vec3(1.16,1.08,.98);
  beam=mix(beam,vec3(dot(beam,vec3(.30,.59,.11)))*vec3(1.02,1.,.97),.55*smoothstep(.10,.40,cosSun));
  // Patches of glitter of a few hundred metres, crisp only where the eye can
  // tell them apart.
  float sparkle=1.+.45*(1.0*(hexed(turn*k/4.3+.6*paw.gr,log2(max(1.,slant*119.))).a-.5)+.8*(paw.b-.5)+.7*(gust.a-.5))*smoothstep(.55,.10,slant);
  light+=1.45*glitter(at,d,sun,slopes)*sparkle*beam*shadow;
  // The path has no edge. The sky around a low sun glows too, and so does the
  // haze under it, and rough water mirrors both. From gold the sea fades over
  // half the view to bronze, warm grey and at last nearly black, and all the
  // way the marks of the wind stay faintly visible in it.
  light+=.20*glitter(at,d,sun,slopes*2.3)*beam*shadow;
  float low_=1.-smoothstep(.12,.62,cosSun);
  if(cosSun>-.10){
    // Salt haze lies on the sea, most of it below the clouds. Where the sun
    // gets through it glows; where a cloud stands in the way it is dark. So a
    // shadow is a shaft in the air as well as a patch on the water. Three looks
    // along the ray, from the water up to the cloud base.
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
    // How close to the sun one looks, straight and by way of the water.
    float near_=pow(sat(.5+.5*mirror_),mix(11.,9.,low_)),rough_=marks_;
    // The blue of the air in front is added later, so this leans to yellow.
    vec3 bronze=mix(warm,vec3(grey_)*vec3(1.00,1.06,.84),.62);
    light+=float(.150)*mix(.45,1.,low_)*near_*mix(.30,1.,pow(1.-face_,3.))*1.35*rough_*bronze*mix(.22,1.,lit);
    // Salt grains throw light mostly forwards: warm towards the sun, a thin
    // blue on the far side.
    float thick=mix(.066,.052,smoothstep(.10,.60,cosSun))/max(.20,view);
    float throw_=.34*(1.-.38)/pow(max(.05,1.38-1.2*mu),1.5)+mix(.24,.10,low_);
    vec3 glow=mix(vec3(grey_)*vec3(.46,.86,1.56),bronze,low_*smoothstep(.10,.78,mu));
    light+=thick*throw_*.42*glow*lit;
  }
  // At night a bright moon, on the other side of the Earth from the sun but
  // north of the equator when the sun is, lays a path of its own.
  if(dark_>0.)light+=glitter(at,d,2.*dot(sun,pole)*pole-sun,slopes)*vec3(.060,.076,.100)*dark_;
  return brighten(col,light);
}
`
