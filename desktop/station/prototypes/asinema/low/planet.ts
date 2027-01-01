import * as T from 'three'
import {randomField} from '../materials'
import {atmospheric,sunlight} from '../atmosphere'
import {geographicMaps} from '../earthAtlas'
import {coordinates} from '../land'
import {auroraField,curtainTile} from './aurora'
import {fill} from '../later'
import {terrainField} from '../terrain'
import {cityField,lampTile} from './cities'
import {closeField} from './closeup'
import {waterField} from './water'
import {cloudPickup,turning,Sky,kinds,tailor,type Kind} from './sky'
import {Steady} from './steady'
import {Cover} from './cover'
import {alps,loadBand,loadPatch,loadTempests,loadVeils} from './patch'
import {cloudField,detailTile,formationTile,loadDeck} from '../clouds'

// Compile public-domain vectors once per session. Red = coverage, mip levels =
// distance-filtered coastal shelf. No satellite tiles or requests at runtime.
function coastline(){
  const c=document.createElement('canvas')
  c.width=4096;c.height=2048
  const g=c.getContext('2d',{alpha:false})!
  let cursor=0
  function delta(){
    let n=0,shift=0,a
    do{
      a=coordinates.charCodeAt(cursor++)-43
      n|=(a&31)<<shift;shift+=5
    }while(a>31)
    return (n>>>1)^-(n&1)
  }
  g.fillStyle='white'
  g.beginPath()
  while(cursor<coordinates.length){
    const len=delta()
    let x=0,y=0
    for(let i=0;i<len;i++){
      x+=delta();y+=delta()
      const a=2048+x*4096/(360*32),b=1024-y*4096/(360*32)
      if(i)g.lineTo(a,b);else g.moveTo(a,b)
    }
    g.closePath()
  }
  g.fill('evenodd')
  const map=new T.CanvasTexture(c)
  map.wrapS=T.RepeatWrapping
  return map
}

// World units in planet radii. Tilt the orbital plane to frame the limb in
// the arch. The camera can look anywhere, including straight down.
const common=randomField+`
uniform float dimmer,opacity,solar,R,winter;
uniform vec3 tone;
uniform vec2 sparse; // ground samples per screen pixel, across and up
uniform vec2 region,origin,windTravel;
uniform float bearing; // how far the track climbs from true east
uniform vec3 sun;
varying vec3 ray;
// Orbital frame. Set once per fragment instead of once per use.
// east and north are the directions of the ship: forward and to the left.
vec3 up,north,pole,trueE,trueN;
float horizon;
const vec3 east=vec3(1.,0.,0.);
void orient(float tilt){
  float ct=cos(tilt),st=sin(tilt),c=cos(bearing),s=sin(bearing);
  up=vec3(0.,ct,st);north=vec3(0.,st,-ct);
  trueE=c*east-s*north;trueN=s*east+c*north;
  pole=trueN*cos(region.y)+up*sin(region.y);
}
${atmospheric}
const mat2 turn=mat2(.8,.6,-.6,.8);
uniform sampler2D detail;
// Screen gradients taken before any branch, so every later fetch has a
// defined footprint even at the edge of a cloud or the limb.
mat2 gradLL,gradP;
vec4 tile(vec2 ll,float k){return textureGrad(detail,ll*k,gradLL[0]*k,gradLL[1]*k);}
vec2 ground(vec3 n){return vec2(n.x,dot(n,north));}
vec2 coordinatesAt(vec3 n){
  float sn=sin(region.y),cs=cos(region.y),alt=dot(n,up),y=dot(n,trueN);
  return vec2(atan(dot(n,trueE),cs*alt-sn*y)+region.x,asin(clamp(sn*alt+cs*y,-1.,1.)));
}
uniform sampler2D coast;
vec2 atlas(vec2 ll){return ll*vec2(.15915494,.31830989)+.5;}
// Each NOAA ETOPO5 tile is sampled at quarter-degree intervals. Return
// kilometres. Taper along the boundary to prevent a plateau at the edge.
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
  // The close-up build needs this texture slot, so the coarse stand-in is flat.
  return 0.;
}
// Broad geographic colour zones. Fine surface details are synthetic.
float desertZone(vec2 ll){
  float africa=smoothstep(.22,.40,ll.y)*(1.-smoothstep(.59,.635,ll.y));
  africa*=smoothstep(-.4,.04,ll.x)*(1.-smoothstep(.98,1.42,ll.x));
  float outback=1.-smoothstep(.12,.29,length(ll-vec2(2.28,-.43)));
  float namib=1.-smoothstep(.06,.22,length(ll-vec2(.30,-.39)));
  return max(africa,max(outback,namib));
}
// Light from the sky alone, by the height of the sun: deep night, the blue
// hour, a short rose glow as the sun sets, then ordinary daylight.
vec3 skylight(float c){
  vec3 v=mix(vec3(.031,.066,.138),vec3(.056,.088,.205),smoothstep(-.26,-.12,c));
  v=mix(v,vec3(.160,.132,.200),smoothstep(-.12,-.02,c));
  return mix(v,vec3(.131,.216,.350),smoothstep(-.005,.17,c));
}
// Direct sun in display space. Near the horizon the reddened light stays
// saturated instead of washing out to a pale cream.
vec3 sunbeam(float km,float c){
  vec3 low=directSun(km,c);
  vec3 hue=sqrt(low/max(.02,low.r))*vec3(1.04,.90,.80);
  return mix(hue*sqrt(min(1.,low.r*2.2)),sqrt(low),smoothstep(.01,.22,c));
}
vec3 illumination(vec3 n,float km){
  float c=dot(n,sun);
  return skylight(c)+vec3(1.,.945,.88)*sunbeam(km,c)*sqrt(sat(.47+c));
}
${cloudField}
${terrainField}
${auroraField}
${cityField}
${closeField}
`
const world=common+cloudPickup+`
uniform vec4 eyes[2];
${turning}${waterField}#ifndef LAP
vec3 surface(vec3 n,vec2 ll0,vec3 d,float mu,float light){
  vec3 e=normalize(cross(pole,n)),u=cross(n,e);
  float cosLat=max(.2,cos(ll0.y));
  vec2 lean=vec2(dot(d,e)/cosLat,dot(d,u));
  // Approximate intersection with the raised surface. One predictor
  // and a midpoint sample keep the parallax stable at grazing angles.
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
  // Under the close-up sky the shadows come from its own clouds.
  if(close>.5)beam=opacity>0.&&cosSun>-.03?cloudSun(patchPlace(n),0.):1.;
  else{Air air=airAt(n,ll0);beam=groundShade(air,n,cosSun);}
  // Open water: near-black indigo, lifted by plankton and shelf depth.
  float plankton=broad.r+.55*(broad.a-.5);
  vec3 sea=mix(vec3(.004,.034,.092),vec3(.014,.135,.262),smoothstep(.12,.98,plankton));
  vec3 bank=mix(vec3(.023,.352,.45),vec3(.030,.645,.735),smoothstep(.07,.53,.73-abs(lat)));
  float sediment=smoothstep(.024,.225,photo.g)*.62*mapped;
  sea=mix(sea,bank,sat(shelf*1.47)*(.50+.26*m));
  sea=mix(sea,photo.rgb*vec3(.62,1.18,1.28),sediment*(1.-land));
  // Arctic pack ice, split by dark leads. It reaches further in winter.
  float ice=smoothstep(0.,.045,lat-1.385+.105*winter+.07*(broad.r-.5)+.02*(fine.r-.5))*(1.-land);
  ice*=.30+.70*smoothstep(.36,.52,fine.b*.6+broad.b*.4);
  vec3 seaLit=vec3(0.);
  if(land<.996){
    vec2 k=(ll-origin)*vec2(cos(origin.y),1.)*6371.;
    float foot=max(.02,(-R*dot(up,d)-mu)*6371.*beamAngle),gale=0.;
    if(ocean>.5){
      // Under a hurricane the sea is torn white, except inside its eye.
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
    // Flat, bright, yellowish ground is sand.
    float sandy=mapped*smoothstep(.30,.52,photo.r)*smoothstep(.04,.16,photo.r-photo.b)*(1.-crag);
    Ground g=carveGround(ll,cosLat,peak,sandy);
    h=max(0.,peak+g.carve);
    crag=max(crag*.55,g.wild);
    vec3 normal=normalize(n-(g.slope.x*e+g.slope.y*u)*2.5);
    float direct=sat(dot(normal,normalize(sun+.22*n)));
    float shade=mountainShade(ll,cosLat,toSun,cosSun,h);
    // Narrow valleys see less of the sky than the ridges beside them.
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
    // Preserve actual forest boundaries, snowfields and cultivated valleys.
    // Gentle contrast around the local mean enhances only resolved features.
    vec3 localMean=textureLod(relief,tex,2.).rgb;
    vec3 crisp=(photo.rgb-localMean)*.42*smoothstep(.86,1.,land);
    albedo+=clamp(crisp,vec3(-.065),vec3(.065));
    // Satellite pixels run out around one kilometre. Continue with a little
    // synthetic texture that follows the local brightness.
    // Two unrelated scales, so the tile never reads as a pattern on sand.
    float grainy=(.055*(fine.a-.5)+.10*(rough.a-.5)+.06*(rough.b-.5)*crag)*(.35+1.3*broad.a);
    albedo*=1.+grainy*1.35;
    // Trees and meadow hold on to gentle slopes. Steep faces show rock.
    float face=smoothstep(.20,.52,g.steep)*crag;
    vec3 rock=mix(vec3(.335,.325,.31),vec3(.49,.40,.31),smoothstep(.02,.13,photo.r-photo.b))*(.86+.5*fine.a);
    albedo=mix(albedo,rock,face*(.34+.30*smoothstep(.9,2.4,h)));
    albedo*=1.+crag*clamp(g.carve*1.3,-.30,.20);
    groundColor=mix(groundColor,albedo,mapped);
    groundColor=mix(groundColor,vec3(.90,.94,1.),.80*smoothstep(2.55,3.45,cold)*mix(1.,smoothstep(.22,.5,photo.g),mapped)*(1.-.72*face));
    // Seasonal snow reaches further south and lower down as winter deepens.
    // Forest stays darker than open ground, so the land keeps its shape.
    snow=winter*smoothstep(.0,.13,lat-1.155+.255*winter+.085*h+.11*(broad.r-.5)+.03*(fine.a-.5));
    float wooded=1.-smoothstep(.16,.34,photo.g);
    groundColor=mix(groundColor,vec3(.86,.905,.965),snow*mix(.96,.76,wooded*mapped)*(1.-.45*face));
    // Snow is bright enough to clip. Hold it back so its faces keep form.
    float white=smoothstep(.50,.84,groundColor.g)*smoothstep(.55,.95,groundColor.b/max(.01,groundColor.r));
    groundColor*=mix(key,.02+1.16*key/(1.+.25*key),white*crag);
  }
  vec3 base=groundColor;
  base*=mix(vec3(.34,.42,.56),vec3(1.),beam);
  base*=illumination(n,h*land);
  base=mix(seaLit,base,land);
  // A soft lunar fill gives the dark ocean some surface definition. Vary
  // the faceted reflection with viewing angle, without drawing a second sun.
  float lunar=1.-smoothstep(-.23,.02,cosSun);
  if(lunar>0.){
    base+=vec3(.009,.021,.047)*lunar*(1.-land)*.63;
    base+=vec3(.02,.037,.057)*lunar*(land*(.5+.7*crag+1.9*snow)+1.6*ice);
  }
  // Towns light up one after another as dusk crosses them.
  float turnOn=-.015-.135*nv(ll*610.);
  float night=lamps*(1.-smoothstep(turnOn-.030,turnOn+.022,cosSun));
  if(night>.001&&mapped>.5){
    // NASA Black Marble places the light, generated lamps give it detail.
    vec3 emission=cityLights(ll,tex,dx,dy,photo,land,broad.gr-.5);
    base+=night*mix(.07,1.,land)*emission;
  }
  return base;
}
#endif
// Real ground inside the patch, the wider map around it, and a soft seam.
vec3 nearby(vec3 n,vec2 ll,vec3 d,float b,float mu,float x,float light){
  vec3 p=n-x*d,at=normalize(p);
  vec2 q=patchPlace(p);
  float inside=patchInside(q);
#ifndef LAP
  // Fade to the plain map where a pixel covers more than it can hold.
  if(inside<=0.)return surface(n,ll,d,mu,light);
#endif
  vec2 here=coordinatesAt(at);
  vec3 e=normalize(patchE-at*dot(at,patchE)),u=cross(at,e);
  float cosSun=dot(at,sun),height=textureLod(high,patchUV(q),0.).b;
  float open_=opacity>0.&&cosSun>-.03?cloudSun(q,height*rise3d):1.;
  float dist=(b-mu-x)*6371.;
  float foot=dist*beamAngle;
  vec3 col=closeSurface(at,d,here,q,height,dist,open_);
  // Moonlight: enough to tell sea from land once the eye is used to the dark.
  col*=illumination(at,height)*1.10+vec3(.050,.070,.112)*(1.-smoothstep(-.23,.02,cosSun));
  if(waterShare>.002){
    vec4 tint=hexed(q/9.,log2(max(1.,foot*57.)));
    vec3 body=mix(vec3(.010,.046,.098),vec3(.016,.092,.150),tint.r);
    float fetch=.5,shore=0.,lee=0.;
#ifdef LAP
    vec4 wide_=hexed(q/420.+.3,0.),gusts=hexed(turn*q/71.,log2(max(1.,foot*7.2)));
    // Near land the bottom shines through: turquoise in the warm seas, dull
    // green in the cold. The land map, read ever wider, says how near land is.
    vec2 uv=patchUV(q);
    float close_=1.-textureLod(groundmap,uv,2.4).a,coast_=1.-textureLod(groundmap,uv,4.6).a,far_=1.-textureLod(groundmap,uv,6.2).a;
    float warm_=smoothstep(.62,.30,abs(here.y));
    // Lakes and rivers are not shelf seas.
    float open_sea=smoothstep(.12,.45,1.-coast_)*(1.-smoothstep(.02,.20,height))*(1.-riverShare);
    float bed=open_sea*2.1*close_*(.45+1.1*tint.g)+.35*open_sea*coast_*smoothstep(.45,.75,gusts.g);
    body=mix(body,mix(vec3(.030,.130,.145),vec3(.026,.32,.37),warm_),sat(bed*mix(.62,.95,warm_)));
    // Plankton is drawn out by eddies of every size into curls and threads.
    float rich_=smoothstep(.50,.72,wide_.g+.45*coast_*open_sea-.18*warm_)*open_sea;
    if(rich_>0.){
      vec2 c=q/110.+wide_.rb;
      for(int i=0;i<3;i++){vec2 f=textureLod(detail,c*.31+float(i)*.37,4.2).ra-.5;c+=vec2(f.y,-f.x)*.62;}
      vec4 bloom=textureLod(detail,c*1.3,log2(max(1.,foot/max(.12,mu)*8.)));
      body=mix(body,vec3(.030,.170,.190),smoothstep(.42,.74,bloom.r*.62+bloom.a*.38)*rich_*.55);
    }
    body=mix(body,body*.55+shown(lakeBody)*.40,.55*(1.-open_sea));
    body=mix(body,shown(lakeBody)*vec3(.66,.50,.38),riverShare/max(.001,waterShare)); // water() adds blue again
    fetch=mix(mix(.5,1.,open_sea),0.,riverShare/max(.001,waterShare));
    shore=sat(far_*2.2)*open_sea;
    if(far_>.004&&open_sea>.05){
      // Behind an island the wind drops, and a calm lane trails downwind.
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
    // A river in the sun's path outshines its banks, on film and in the eye.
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
  // The eye opens up as the station's own ground goes dark.
  float dusk=1.-smoothstep(-.24,.16,dot(up,sun));
  vec3 d=normalize(ray);
  float b=-R*dot(up,d);
  float gap=b-horizon,disc=b*b-R*R;
  // The same footprint serves the ground and the clouds a few pixels above.
  float mu=sqrt(max(0.,disc+1.));
  vec3 n=R*up+(b-mu)*d;
  vec2 ll=coordinatesAt(n),plane=ground(n);
  // Detail is chosen for the pixels of the screen, not for the wider samples.
  gradLL=mat2(dFdx(ll)*sparse.x,dFdy(ll)*sparse.y);
  gradP=mat2(dFdx(plane)*sparse.x,dFdy(plane)*sparse.y);
  float light=sat(dot(d,sun));
  float dist=length(sun-d);
  beamAngle=.5*(length(dFdx(d))+length(dFdy(d)))*sparse.x;
  vec3 sky;
  float lift=0.;
  vec4 cloud;
  float x=0.;
  // How high the subject of this pixel lies, in km, so that it can be found
  // back in the next picture. Above 200: the sky, which goes with the ship.
  float km=300.;
  if(close>.5){
    // Meet the real ground first, so peaks can stand in front of clouds.
    patchFrame();
    if(gap>0.)x=meetGround(n,d,mu);
    cloud=pickClouds();
    // Stored premixed. Most of it sits a few kilometres up.
    cloud.rgb/=max(cloud.a,1e-4);lift=4.5;
  }else cloud=cloudLayer(d,b,disc,lift);
  if(gap>0.){
    // Opaque cloud hides the ground, so skip its shading completely.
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
  // From low orbit the eye looks through the haze at what is below it.
  if(close>.5&&gap>0.)sky=mix(sky,plain,.40*(1.-smoothstep(.02,.115,b-mu))*smoothstep(-.02,.2,dot(n,sun)));
  if(northern){
    // Emission sits above nearly all the air, so it is added after it. Past
    // the edge of the planet a ray meets the glowing layer twice.
    vec3 glow=b>0.?curtains(d,b,disc,-1.):vec3(0.);
    // The far half shows only over the limb, dimmed by the air it grazes.
    if(gap<=0.)glow+=curtains(d,b,disc,1.)*(b<=0.?1.:smoothstep(4.,46.,(sqrt(max(1.,-disc))-1.)*6371.));
    // Surrounded by light, the eye adapts, so strands stay visible.
    glow*=mix(.46,1.,smoothstep(1.018,1.060,R));
    // The brightest strands saturate to a pale, almost white green.
    float strong=max(0.,glow.g-.62);
    glow+=vec3(.62,.22,.50)*strong*strong/(strong+.55);
    glow=1.-exp(-glow*1.6);
    sky=sky+glow*(1.-.55*sky);
  }
  float sunGap=-R*dot(up,sun)-horizon;
  // Forward glow only while the solar disc clears Earth's shadow.
  float graze=exp(-abs(sunGap)*18.);
  // High above the air the sun is white and its light scatters nowhere. The glow
  // of a lens is added later, in flare.ts. Low down the air itself lights up.
  float low_=exp(-max(0.,-sunGap)*16.);
  sky+=mix(vec3(.10,.10,.105),vec3(1.,.57,.23),low_)*smoothstep(-.014,.01,-sunGap)*(.48*exp(-10.*dist)+1.15*exp(-38.*dist));
  // The red and orange of a sunrise come from the lowest, dustiest air. Higher
  // up the band turns gold, white and blue, so this must not reach there.
  float edge_=b<=0.?0.:gap<0.?exp(-(sqrt(max(0.,R*R-b*b))-1.)*6371./6.5):exp(-max(0.,gap)*92.);
  sky+=.80*vec3(1.,.37,.078)*graze*edge_*exp(-dist*4.2);
  sky+=.80*vec3(.52,.136,.021)*edge_*exp(-abs(dot(normalize(R*up+b*d),sun))*24.);
  // A thin oxygen airglow layer follows the radius of the dark limb.
  float limbNight=1.-smoothstep(-.22,.05,dot(normalize(R*up+b*d),sun));
  // Airglow is a shell near 90 km. Path length through it gives what every
  // night photograph shows: a bright line on top, a soft fill below it, and
  // a faint veil over the ground that fades towards the viewer.
  if(b>0.){
    float shellTop=sqrt(max(0.,disc+sq(1.+97./6371.))),shellLow=sqrt(max(0.,disc+sq(1.+83./6371.)));
    // Just above the layer it would fill the window, so it thins out there.
    float shell=(shellTop-shellLow)*(gap>0.?1.:2.)*6371.*smoothstep(80./6371.,330./6371.,R-1.);
    sky+=vec3(.120,.150,.052)*(1.-exp(-shell*.0019))*limbNight;
    sky+=vec3(.024,.068,.135)*exp(-abs(gap)*65.)*limbNight;
  }
  gl_FragColor=vec4(sky,km);
}`

export function planet(noise:T.Texture){
  const elevation=new T.DataTexture(new Uint8Array(128*128),128,128,T.RedFormat)
  elevation.magFilter=elevation.minFilter=T.LinearFilter
  const blank=()=>{const t=new T.DataTexture(new Uint8Array(4),1,1);t.needsUpdate=true;return {value:t as T.Texture}}
  const deck=blank(),regimes=blank()
  const geography=geographicMaps(()=>loadDeck(deck,regimes))
  const empty=()=>{const t=new T.DataTexture(new Uint8Array(4),1,1);t.needsUpdate=true;return {value:t as T.Texture}}
  const rad=Math.PI/180
  const uniforms={close:{value:0},ocean:{value:0},lap:{value:0},lane:{value:0},bearing:{value:0},rise3d:{value:1.35},high:empty(),groundmap:empty(),landmap:empty(),
    patchAt:{value:new T.Vector4(alps.lon*rad,alps.lat*rad,alps.halfX,alps.halfY)},...geography.uniforms,deck,regimes,detail:{value:detailTile()},curtain:{value:curtainTile()},lampmap:{value:lampTile()},tone:{value:new T.Vector3(.45,0,0)},aurora:{value:new T.Vector2(.6,0)},winter:{value:0},forms:{value:formationTile()},front:{value:new T.Vector2()},storm:{value:new T.Vector4()},transmittance:{value:sunlight()},lamps:{value:1},sun:{value:new T.Vector3()},windTravel:{value:new T.Vector2()},solar:{value:0},origin:{value:new T.Vector2()},elevation:{value:elevation},R:{value:1.165},lattice:{value:noise},dimmer:{value:1},opacity:{value:1},
    coast:{value:null as T.Texture|null},region:{value:new T.Vector2(.228,.549)}}
  const patterns=fill()
  // Ground, clouds, air and sky resolve in one opaque draw. The cabin is
  // drawn first, so hidden pixels are rejected before this shader runs.
  const vertexShader=`
    varying vec3 ray;
    void main(){
      ray=position;
      gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      ray=transpose(mat3(modelMatrix))*position;
      gl_Position.z=gl_Position.w*.999999;
    }`
  // The flight around the Earth has its own maps in the same slots.
  const band={high:empty(),groundmap:empty(),landmap:empty(),lights:empty(),streams:empty(),projection:{value:new T.Vector4(0,34,1,1)}}
  const cover=new Cover()
  const sky=new Sky(uniforms,common,vertexShader,band,cover)
  // Before the programs below: it adds uniforms that they copy.
  const steady=new Steady(uniforms,turning,cover)
  const suits={} as Record<Kind,T.ShaderMaterial>
  for(const kind of kinds)suits[kind]=new T.ShaderMaterial({uniforms:kind==='lap'?Object.assign({},uniforms,band):uniforms,side:T.BackSide,depthWrite:false,vertexShader,fragmentShader:tailor(world,kind)})
  const mesh=new T.Mesh<T.BoxGeometry,T.ShaderMaterial>(new T.BoxGeometry(2,2,2),suits.map)
  // Each view has its own program; see tailor() in sky.ts.
  const dress=()=>{mesh.material=suits[uniforms.close.value<.5?'map':uniforms.lap.value?'lap':uniforms.ocean.value>.5?'sea':'alps']}
  // Everything the first view needs, built side by side while the maps load.
  const prepare=(gl:T.WebGLRenderer,camera:T.Camera,kind:Kind)=>Promise.all([cover.prepare(gl),steady.prepare(gl,camera,suits[kind]),kind==='map'?undefined:sky.prepare(gl,kind)]).then(()=>true,()=>true)
  const warm=(gl:T.WebGLRenderer,camera:T.Camera)=>{
    const scene=new T.Scene()
    for(const kind of kinds)if(suits[kind]!==mesh.material){const m=new T.Mesh(mesh.geometry,suits[kind]);m.frustumCulled=false;scene.add(m)}
    void gl.compileAsync(scene,camera).catch(()=>{})
    sky.warm(gl)
  }
  mesh.frustumCulled=false
  mesh.renderOrder=2
  let loading:Promise<void>|undefined
  // Without the patch the wider map still works, so a failure is not fatal.
  const tempests=()=>loadTempests().then(t=>{sky.uniforms.tempests.value=t}).catch(e=>console.warn('Hurricane map unavailable',e))
  const cirrus=()=>loadVeils().then(t=>{sky.uniforms.veilmap.value=t}).catch(e=>{sky.uniforms.veils.value=0;console.warn('Cirrus unavailable',e)})
  const zoom=(gl:T.WebGLRenderer)=>loading??=Promise.all([loadPatch(gl),tempests(),cirrus()]).then(([t])=>{
    uniforms.high.value=t.high
    uniforms.groundmap.value=t.ground;uniforms.landmap.value=t.land
    uniforms.close.value=1
  }).catch(e=>console.warn('Close-up maps unavailable',e))
  let circling:Promise<boolean>|undefined
  const circle=(gl:T.WebGLRenderer)=>circling??=loadBand(gl).then(t=>{
    band.high.value=t.high;band.groundmap.value=t.ground;band.landmap.value=t.land;band.lights.value=t.lights;band.streams.value=t.streams
    return true
  })
  return Object.assign(mesh,{geography,zoom,circle,sky,steady,cover,patterns,prepare,dress,warm,fallback:()=>{uniforms.coast.value??=coastline()}})
}
