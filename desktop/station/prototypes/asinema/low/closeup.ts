// The ground from 100 to 400 km up. Real data goes down to 234 metres: height,
// colour without snow, and how much of each spot is forest, field or town.
// Everything finer is drawn here, by a recipe for each kind of land. Every
// recipe keeps the measured average, so the map stays true from further away.
export const closeField=`
uniform float close,rise3d,ocean;
uniform sampler2D high,groundmap,landmap; // high: slope east, slope north, height
uniform vec4 patchAt; // centre longitude and latitude, half size in km
vec3 patchE,patchN,patchU;
float beamAngle; // radians per pixel
#ifdef LAP
// Once around the Earth. The map is a band along the track of the ship. x is
// the distance flown in km, which only ever grows, so nothing along the way
// has a seam or an end. y is the distance to the left of the track.
uniform float lane;
const float cellKm=2.443,ceiling_=7.6;
// From a direction seen from the ship (forward, left, up) to a map place.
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
// Rows are 2.4 km apart below the ship and wider towards the horizon.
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
// Kilometres east and north of the patch centre.
vec2 patchPlace(vec3 p){return vec2(dot(p,patchE),dot(p,patchN))/max(.2,dot(p,patchU))*6371.;}
vec2 patchUV(vec2 q){return .5+.5*q/patchAt.zw;}
vec2 patchRate(vec2 q){return .5/patchAt.zw;}
vec3 patchPoint(vec2 q){return normalize(patchU+(q.x*patchE+q.y*patchN)/6371.);}
float patchInside(vec2 q){
  if(ocean>.5)return 0.; // open sea has no close-up ground
  vec2 edge=(patchAt.zw-abs(q))/vec2(34.,26.);
  return smoothstep(0.,1.,min(edge.x,edge.y));
}
#endif
float groundAt(vec2 q,float lod){return textureLod(high,patchUV(q),lod).b*rise3d*patchInside(q);}
// Walk down the ray until it meets the real surface. x is the distance left
// to sea level, in planet radii, which keeps full precision near the ground.
float meetGround(vec3 n,vec3 d,float mu){
  float top=ceiling_*rise3d/6371.;
  float x=sqrt(mu*mu+top*(2.+top))-mu;
#ifdef LAP
  // Over the sea and over low plains there is nothing to walk through.
  vec2 q0=patchUV(patchPlace(n)),q1=patchUV(patchPlace(n-x*d));
  float tall=max(textureLod(high,q0,3.5).b,max(textureLod(high,mix(q0,q1,.5),3.5).b,textureLod(high,q1,3.5).b));
  if(tall<.06)return 0.;
  top=min(top,(tall*2.6+.5)*rise3d/6371.);
  x=sqrt(mu*mu+top*(2.+top))-mu;
#endif
  // Skip the walk when the ray never comes near the patch.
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
    // The steepest slope that a step must still not jump over.
    x-=max(over/(slant+.62*rise3d*sqrt(1.-slant*slant)),.30*pixel)/6371.;
    x=max(0.,x);
  }
  if(over<0.&&last>over)x=mix(before,x,last/(last-over));
  return max(0.,x);
}
// How much of the sun the mountains let through, with a soft edge.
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
// Smooth noise with an even spread from 0 to 1, so that comparing it with a
// share of forest gives exactly that share of trees.
float even(float v){return smoothstep(.12,.88,v);}
// The noise tile without its repeat. The plane is cut into hexagons. Each one
// reads the tile at its own place and its own turn, and neighbours melt into
// each other. An idea of Heitz and Neyret (2018) in the simple form given by
// Mikkelsen (2022); dividing by the length of the weights keeps the contrast.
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
// Colours of land under the plough, as factors that average to one: ripe
// grain, green crop, bare soil, stubble.
vec3 crop(float h,float green){
  h=h*4.;
  vec3 c=h<1.?vec3(1.42,1.16,.84):h<2.?vec3(.58,.98,.62):h<3.?vec3(.80,.72,.80):vec3(1.20,1.14,1.14);
  return mix(c,vec3(.80,1.06,.80)*(.75+.5*fract(h*7.)),green);
}
// Farmland. A parish is one cell of a Voronoi pattern, with its own direction
// and custom. Inside, blocks are cut in two again and again, each time across
// the longer side, which gives fields of every size without any grid. What is
// too small to be seen fades into the block that it belongs to. Customs, after
// the NASA picture 'Agricultural Patterns': old patchwork, large square
// blocks, round fields under turning sprinklers, thin strips along canals,
// and wedges around a village.
// rgb factor for the colour, a a number of the parcel that woods can follow.
// town: distance to the village in km.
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
  // 0 patchwork, 1 blocks, 2 circles, 3 strips, 4 wedges
  float kind=y.x<.16?4.:region_+.35*(y.y-.5)>.56?1.:0.;
  if(dry>.45+.3*y.y)kind=y.z<.6?2.:1.;
  if(wetland>.35+.3*y.y)kind=3.;
  float a=kind==1.||kind==2.?.25*(region_-.5)+.06*(z.z-.5):z.z*6.2831853,cs=cos(a),sn=sin(a);
  // Straight fields: measured on the plain map, not on the bent one.
  g=mat2(cs,sn,-sn,cs)*(kind==4.?g:q-home*9.);
  vec3 colour=vec3(1.);
  float parcel=.5,line=0.;
  vec2 size=vec2(kind==1.?6.2:kind==3.?5.6:kind==2.?4.4:4.2),u,cell;
  if(kind==4.){
    // Wedges: the same cuts, but in angle and distance.
    float r=length(g);
    u=vec2((atan(g.y,g.x)/6.2831853+.5)*8.,r/3.);cell=floor(u);u-=cell;
    size=vec2(max(.25,r)*.785,3.);
  }else{
    // Rows of blocks do not line up with each other.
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
    // Some are only watered for part of the turn.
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
  // Hedges are dark, field tracks in open country are pale.
  colour*=1.+line*(kind==0.?-.34:.22);
  return vec4(max(vec3(.45),colour),parcel);
}
#endif
// Fields. Every village lays its strips out in its own direction. Returns a
// tint around zero, a second random number, and the hedge or track between.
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
  // Wide blocks on open plains, narrow strips elsewhere.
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
// The nearest real river: x km to its middle, y half its width in km, z 1 for
// one that only carries water after rain.
uniform sampler2D streams;
vec3 riverAt(vec2 q){
  vec2 size=vec2(textureSize(streams,0)),t=patchUV(q)*size-.5,c=floor(t),cell=1./(patchRate(q)*size),range=2.25*cell;
  // Each of the four cells around knows its own nearest point of a river.
  // Joined up they give one unbroken line, without corners that stick out.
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
    // Points of two different rivers are not joined.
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
// What closeSurface leaves to the recipe for water: how much of this pixel is
// water, how much of that is river, the colour of a lake, sun past the peaks.
float waterShare,riverShare,riverGlow,peakSun;
vec3 lakeBody;
vec3 shown(vec3 reflectance){return pow(max(vec3(0.),reflectance)*2.05,vec3(.60));}
// Shade one point of real ground. n is the direction from the planet centre.
vec3 closeSurface(vec3 n,vec3 d,vec2 ll,vec2 q,float height,float dist,float shadeCloud){
  vec2 uv=patchUV(q);
  vec3 e=normalize(patchE-n*dot(n,patchE)),u=cross(n,e);
  // The shape of a pixel on the ground, worked out rather than measured, so
  // it stays correct on the rim of a peak with a far valley behind it.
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
  // One pixel of the world map covers 2.4 km. Seen through a ragged lens its
  // soft borders become the frayed edges that land has at every scale.
  vec2 ragged=((mid.ga-.5)*3.4+(fine.rb-.5)*3.2+(grit.ra-.5)*1.7)*rate_;
  vec4 photo=textureGrad(groundmap,uv+ragged,ga,gs),kind=textureGrad(landmap,uv+ragged,ga,gs);
#else
  vec4 photo=textureGrad(groundmap,uv,ga,gs),kind=textureGrad(landmap,uv,ga,gs);
#endif
  vec2 slope=textureGrad(high,uv,ga,gs).rg;
#ifdef LAP
  // Averaged over two kilometres, slopes look flatter than they are.
  slope*=1.7;
#endif
  vec3 raw=photo.rgb*photo.rgb*.36;
  float cosSun=dot(n,sun);
  vec2 toSun=normalize(vec2(dot(e,sun),dot(u,sun))+1e-5);
  // Four unrelated readings of the noise tile: about 40, 9, 2.6 and .7 km.
#ifndef LAP
  vec4 wide=textureGrad(detail,q/163.,da/163.,ds/163.);
#endif
#ifndef LAP
  vec4 mid=textureGrad(detail,turn*q/37.+.3,turn*da/37.,turn*ds/37.);
  vec4 fine=textureGrad(detail,q/11.3+.2*mid.ra,da/11.3,ds/11.3);
  vec4 grit=textureGrad(detail,turn*q/3.7+.13*fine.gr,turn*da/3.7,turn*ds/3.7);
#endif
  // Water. Sharpen the shore that the map can only hold as a soft ramp.
  float shoreline=clamp(grainKm/cellKm,.10,.5);
  float wet=smoothstep(.5-shoreline,.5+shoreline,photo.a+.22*(fine.r-.5)*photo.a*(1.-photo.a)*4.);
#ifdef LAP
  // The world map is ten times coarser, so the coast bends more in between.
  {
    float bend_=(.62*(mid.r-.5)+.46*(fine.r-.5)+.22*(grit.r-.5))*photo.a*(1.-photo.a)*4.;
    wet=smoothstep(.5-shoreline,.5+shoreline,photo.a+bend_);
  }
  peakSun=1.;riverShare=0.;riverGlow=0.;waterShare=wet;
  lakeBody=raw;
  // Nothing but water here: the recipe for land is not needed.
  if(wet>.996){return vec3(0.);}
  // The photograph holds snow as a soft white patch. Take it off here and put
  // it back below, with an edge that follows the ravines.
  float white_=smoothstep(.20,.38,min(raw.r,min(raw.g,raw.b)))*(1.-smoothstep(.10,.5,photo.a));
  // White ground is snow only where it is high enough for snow in July.
  // Lower down it is salt, sand or dry clay, and stays as photographed.
  float snowy=smoothstep(4.7,5.7,height+5.2*smoothstep(.50,.98,abs(ll.y)));
  white_*=max(snowy,smoothstep(.10,.35,kind.a));
  raw=mix(raw,vec3(.105,.096,.086),smoothstep(0.,.35,white_));
  float lush=smoothstep(.92,1.22,raw.g/max(.004,raw.r));
  // High meadows and bare ridges in green country stay below the brightness
  // of the clouds above them, or they read as mist.
  float glow_=dot(raw,vec3(.30,.59,.11));
  raw*=mix(1.,1./(1.+1.5*max(0.,glow_-.050)/.050),smoothstep(.55,.72,abs(ll.y))*smoothstep(.5,1.1,height)*lush);
  // Sand is flat, bright and yellow. Long dunes run across the wind.
  float sandy=smoothstep(.10,.20,raw.r)*smoothstep(1.35,2.1,raw.r/max(.01,raw.b))*(1.-smoothstep(.05,.16,length(slope)))*(1.-wet);
  if(sandy>.01){
    vec2 wind_=normalize(vec2(.86,.5)+.9*(textureLod(detail,q/900.,0.).ra-.5));
    float k1=smoothstep(1.7,3.8,5.2/pixel*mu),k2=smoothstep(1.7,3.8,1.6/pixel*mu);
    // Bent, and stronger in some places than others, so that no rows show.
    vec2 bent=q+9.*(wide.ra-.5)+2.2*(mid.ra-.5);
    sandy*=smoothstep(.34,.68,wide.b*.6+mid.b*.4);
    if(k1>0.)slope+=ravines(turn*bent/6.7,turn*wind_).yz*turn*.026*sandy*k1;
    if(k2>0.)slope+=ravines(bent/2.1+7.,wind_).yz*.026*sandy*k2;
  }
#endif
#ifdef LAP
  // Plains are never quite flat: low swells, lit from the side.
  float plain=(1.-wet)*(1.-smoothstep(.05,.16,length(slope)));
  float swell_=0.,stream=0.,bank_=0.;
  if(plain>.01&&pixel<1.4){
    vec2 off=toSun*.55;
    swell_=(hexed(q/7.9+.4,da/7.9,ds/7.9).r-hexed((q+off)/7.9+.4,da/7.9,ds/7.9).r)*plain*(1.-smoothstep(.45,1.3,pixel/mu));
  }
  // Real rivers. The lines hold every bend of a kilometre and more; the
  // smaller meanders in flat country are drawn by the noise.
  float dryBed=0.;
  if(pixel<1.6){
    float loose=smoothstep(.10,.02,length(slope));
    // Smooth noise only: fine grain would put barbs on the banks.
    vec2 bend_=((textureLod(detail,q/47.+.3,4.4).gr-.5)*4.6+(textureLod(detail,turn*q/19.+.6,4.2).br-.5)*1.5)*mix(.30,1.,loose);
    vec3 river=riverAt(q+bend_);
    if(river.x<9.){
      // Narrow where the ground is firm, wide and split by islands where it
      // is soft.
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
  // Ravines below the size of a map cell, running down the real slope.
  float real=length(slope),wild=smoothstep(.07,.34,real);
#ifdef LAP
  wild=smoothstep(.040,.21,real);
#endif
  float carve=0.;
  if(wild>.01){
#ifdef LAP
    // The map holds only the great ranges. Side ridges come first, as sharp
    // crests of a slow noise at two sizes, across and along the slope alike.
    // The ravines then follow these new slopes, so they branch.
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
      // Water does not run in straight lines: every ravine wanders.
      vec3 cut=ravines((q+1.5*(fine.ra-.5)+.55*(grit.gb-.5))/size+float(i)*17.3,dir);
#else
      vec3 cut=ravines(q/size+float(i)*17.3,dir);
#endif
      float amount=size*min(s,.62)*.125*rough*keep;
#ifdef LAP
      // Sharp crests, wide floors.
      cut.yz*=.55+.95*max(0.,cut.x);
#endif
      carve+=amount*(cut.x-.22*(1.-cut.x*cut.x));
      slope+=amount/size*cut.yz*(.62+.38*cut.x)*1.25;
      size*=.5;
    }
  }
  float steep=length(slope);
  // Forest. The map says what share is wooded, the noise says which spots.
  float tree=kind.r,bushy=smoothstep(.02,.14,tree)*(1.-smoothstep(.90,1.,tree)*.0);
  float rank=even(.50*fine.r+.30*grit.r+.20*mid.a);
  // On farmland a wood is a parcel like any other, with straight sides.
  float tame=smoothstep(.10,.45,kind.g)*(1.-smoothstep(.05,.14,real));
  vec4 plot=vec4(0.,0.,0.,.5);
#ifdef LAP
  // The shape of a pixel lies between its short and its long side.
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
  // Clearings and felled blocks inside, copses and tree rows outside.
  float wood=smoothstep(rank-edge,rank+edge,tree*1.02)*bushy;
  wood=mix(wood,tree,smoothstep(.30,.75,grainKm));
  vec3 open_=vec3(.050,.041,.026)*mix(.72,1.05,smoothstep(.2,1.4,height));
  vec3 land=raw-open_*(wood-tree);
  float leaf=(grit.g-.5)*.50+(grit.b-.5)*.42+(fine.a-.5)*.34;
  land*=1.+wood*leaf*.95;
  // Broadleaf woods are lighter and yellower than spruce.
  land*=mix(vec3(1.),vec3(1.10,1.13,.92),wood*even(mid.r)*(1.-smoothstep(.7,1.5,height)));
  // Trees have height. At low sun the edge of a wood throws a shadow, and
  // the side that faces the sun lights up.
  if(cosSun<.75&&grainKm<.34&&tree>.03){
    vec2 look=q+toSun*mix(.16,.07,smoothstep(.1,.7,cosSun));
    vec4 f2=textureGrad(detail,look/11.3+.2*mid.ra,da/11.3,ds/11.3),g2=textureGrad(detail,turn*look/3.7+.13*f2.gr,turn*da/3.7,turn*ds/3.7);
    float r2=even(.50*f2.r+.30*g2.r+.20*mid.a);
    r2=mix(r2,rank,tame*.92);
    float next=smoothstep(r2-edge,r2+edge,tree*1.02)*bushy;
    land*=1.+clamp((wood-next)*.50,-.42,.30)*(1.-smoothstep(.5,.75,cosSun));
  }
  // Farmland. Ripe grain, green maize, stubble and ploughed soil.
  float spare=.45*max(0.,1.-tree-kind.g-kind.b-kind.a)*(1.-smoothstep(.5,1.1,height))*(1.-smoothstep(.05,.16,real));
#ifdef LAP
  spare*=smoothstep(.02,.25,kind.g)*lush;
#endif
  float farm=max(kind.g*(1.-wood),spare)*(1.-wet);
#ifdef LAP
  // Slopes carry pasture, not fields.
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
  // Towns: roofs and streets as bright specks between darker gardens.
#ifdef LAP
  // Towns: one grey patch where the parish has its centre, with ragged edges,
  // larger where the land map counts more buildings. No single bright roofs.
  float built=kind.b;
  if(built>.004){
    float reach_=.22+2.7*sqrt(built),rag=.5*reach_*(grit.r-.5)+.9*reach_*(fine.r-.5);
    float inside_=1.-smoothstep(-.12-footing*.5,.12+footing*.5,village+rag-reach_);
    inside_=max(inside_,smoothstep(.30,.62,built+.5*(fine.r-.5)));
    inside_*=smoothstep(.004,.02,built)*(1.-wet);
    // Greyer than the country around it, but no lighter: a pale patch beside a
    // cloud would read as its shadow turned inside out.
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
    // The class average is brighter than towns look between their trees.
    land*=1.-.24*town*(1.-wet);
  }
#endif
  // Steep faces are bare rock, banded along the ravines, with scree below.
  float bare=smoothstep(.42,.86,steep+.25*(fine.b-.5))*wild;
  float high_=smoothstep(2.15,3.0,height+.6*(mid.r-.5)+.5*(steep-.4));
#ifdef LAP
  // High ground is not bare rock everywhere: Tibet is a steppe.
  high_=0.;
#endif
  // Alpine meadows are green for a short summer.
  float meadow_=smoothstep(.7,1.4,height)*(1.-wood)*(1.-winter)*(1.-kind.b);
#ifdef LAP
  meadow_*=lush*.6;
#endif
  land*=mix(vec3(1.),vec3(.70,.93,.68),meadow_);
  float limestone=even(textureLod(detail,q/410.,2.).r);
  vec3 stone=mix(vec3(.118,.108,.098),vec3(.205,.192,.170),limestone)*(.76+.55*fine.a)*(1.+carve*2.6);
#ifdef LAP
  // Rock takes the colour of the country around it.
  stone=mix(stone,raw*(.70+.55*fine.a)*(1.+carve*.7),.62*(1.-lush*.6));
  // Between green slopes pale rock would look like mist, or a light shadow.
  stone*=mix(1.,.50,lush);
  land*=1.+clamp(carve*.75,-.30,.22);
  land=mix(land,stone,bare*mix(.62,.34,tree));
#else
  land=mix(land,stone,max(bare*(.22+.66*smoothstep(1.4,2.5,height)),high_*.72*(1.-wood)));
#endif
  land*=1.+.34*(grit.a-.5)*(1.-wood)+.20*(fine.b-.5);
#ifdef LAP
  land*=1.+clamp(swell_*mix(.26,.62,lush)*(1.-.65*farm)*(.35+1.3*smoothstep(.35,.7,wide.a)),-.26,.26);
  // Dry country: valleys that carry water once in years, branching and pale,
  // and dark gravel between them.
  float dry_=(1.-lush)*(1.-wood)*(1.-farm)*(1.-wet);
  if(dry_>.02&&pixel<1.2){
    vec2 m=q+7.*(mid.rg-.5)+2.6*(fine.gr-.5);
    float a1=abs(textureLod(detail,m/71.+.3,max(1.5,log2(max(1.,pixel*7.2)))).g-.5),a2=abs(textureLod(detail,turn*m/29.+.7,max(1.2,log2(max(1.,pixel*17.6)))).r-.5);
    float wadi=(1.-smoothstep(.0,.035,a1))*.7+(1.-smoothstep(.0,.05,a2))*.45*smoothstep(.35,.65,wide.b);
    land*=1.+dry_*(.30*wadi*(1.-sandy*.6)-.24*smoothstep(.44,.78,mid.b*.6+fine.a*.45)*(1.-sandy*.6)+.30*(wide.a-.5)+.22*(mid.r-.5));
    // Iron and salt: some country is redder, some greyer.
    land*=mix(vec3(1.),mix(vec3(1.08,.97,.86),vec3(.95,1.,1.07),smoothstep(.35,.65,wide.r)),dry_*.42);
  }
  // Fresher green along the banks where the country is dry, sand in dry beds.
  land=mix(land,land*vec3(.62,.95,.60),bank_*.45*(1.-lush)*(1.-dryBed));
  land=mix(land,vec3(.19,.165,.125)*(.8+.4*grit.r),dryBed*.55);
#endif
  // Snow lies longest in gullies, on shaded slopes and on gentle ground.
  float shadeSide=dot(slope,vec2(0.,1.)); // rising north means facing south
  float line=mix(2.72,.72,pow(winter,.8));
#ifdef LAP
  // The snow line: over five kilometres in the tropics, down to the plains
  // in a northern winter. The south has its winter when the north has summer.
  float far_=abs(ll.y),cool=mix(1.-winter,winter,smoothstep(-.05,.05,ll.y));
  line=mix(mix(5.7,2.85,smoothstep(.56,.86,far_)),mix(4.9,.62,smoothstep(.50,.82,far_)),pow(cool,.8));
  line-=2.2*smoothstep(.80,1.1,far_);
#endif
  float cold=height+.55*(mid.r-.5)+.42*(fine.r-.5)+.16*(grit.r-.5)-clamp(shadeSide,-.8,.8)*.62-carve*2.4-.75*max(0.,steep-.42);
#ifdef LAP
  cold+=carve*1.9;
#endif
  // As wide as the height that one pixel spans on a slope, or peaks sparkle.
  float span_=.9*steep*grainKm;
  float snow=smoothstep(line-.10-.35*edge-span_,line+.22+.35*edge+span_,cold);
  float glacier=smoothstep(.30,.62,kind.a+.30*(fine.r-.5));
#ifdef LAP
  float bias=.46+.62*clamp(steep-.62,-.45,.7)-.75*carve+.40*(fine.r-.5)+.34*(grit.r-.5);
  // By summer it has gone from everything but the highest crests and gullies.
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
  // What is left in summer is old snow: grey, and crossed by rock. Fresh white
  // between white clouds would look like their shadow turned inside out.
  float old_=(1.-cool)*(1.-smoothstep(4.2,5.4,height));
  white*=mix(1.,.88+.16*(grit.g-.5),old_);
  snow*=mix(1.,.30+.70*smoothstep(.36,.56,.5*grit.r+.5*fine.g+.55*carve),old_);
#endif
  col=mix(col,white*(.94+.12*(fine.a-.5)),snow*.95);
  // Light. Slopes are read a little steeper than they are, as the eye does.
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
  // Bright and dark sides swing around the light that level ground gets.
  float key=.34*skyOpen+1.02*mix(flat_,direct,.90)*sunny;
  key=mix(key,key/(1.+.30*max(0.,key-.55)),1.);
  float bounce=.10*snow*sunny;
  // Snow would clip. Hold its highlights back so its faces keep their form.
  key=mix(key*1.06,.05+1.02*key/(1.+.32*key),snow)+bounce;
  col*=key;
  // In rain forest one river is brown with silt and the next black as tea.
  // Elsewhere they are dark green, or milky blue with what glaciers grind.
#ifdef LAP
  lakeBody=mix(raw,mix(mix(vec3(.034,.044,.032),vec3(.052,.092,.082),smoothstep(.45,.65,textureLod(detail,q/910.+.2,4.).a)),mix(vec3(.016,.018,.012),vec3(.230,.142,.060),smoothstep(.40,.56,textureLod(detail,q/770.+.4,4.).r)),lush*smoothstep(.55,.25,abs(ll.y))),riverShare/max(.001,riverShare+wet));
  waterShare=max(wet,riverShare);
#endif
  return col*mix(vec3(.34,.42,.56),vec3(1.),shadeCloud);
}
`
