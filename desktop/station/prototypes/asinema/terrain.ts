// Mountain detail with no extra texture. The height map resolves shapes of
// four kilometres and more. It knows which way every slope faces, and that is
// enough to grow the rest: ravines that run downhill, each one cut by smaller
// ravines on its own flanks. The idea of a coarse parent refined by octaves it
// was too coarse to hold, smooth in valleys and rough on peaks, follows
// 3merillon's Mote. The implementation is original and uses none of its code.
export const terrainField=`
// Waves running along dir, blended from the four corners of a cell. Every
// corner has its own phase, so neighbouring ravines fork and merge. Returns
// height from -1 to 1 and its gradient per cell.
vec3 ravines(vec2 p,vec2 dir){
  vec2 cell=floor(p),f=p-cell,w=f*f*f*(f*(f*6.-15.)+10.);
  vec2 side=vec2(-dir.y,dir.x);
  vec3 sum=vec3(0.);
  for(int i=0;i<4;i++){
    vec2 corner=vec2(float(i&1),float(i>>1));
    vec4 dice=texelFetch(lattice,ivec2(cell+corner)&511,0);
    // Measured from the corner. From far away a small turn of the slope
    // would swing the phase wildly.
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
// The map stores lakes at sea level, which would turn every shore into a
// cliff. Beside water, allow a bank of 200 metres at most.
float heightBeside(vec2 ll,float height){
  if(mapped<.5)return heightKm(ll);
  float a=textureLod(relief,projectMap(ll),.8).a;
  return mix(max(altitudeOf(a),height-.2),altitudeOf(a),isLand(a));
}
struct Ground{vec2 slope;float carve,steep,wild;};
// Slope in kilometres per kilometre, east and north, with the detail added.
Ground carveGround(vec2 ll,float cosLat,float height,float sandy){
  Ground g;
  float reach=mix(.0036,.00040,mapped);
  vec2 ew=vec2(reach/cosLat,0.),ns=vec2(0.,reach);
  g.slope=vec2(heightBeside(ll+ew,height)-heightBeside(ll-ew,height),heightBeside(ll+ns,height)-heightBeside(ll-ns,height))/(12742.*reach);
  float real=length(g.slope);
  g.wild=smoothstep(.014,.075,real);
  g.carve=0.;
  // Kilometres on the ground, with a fixed origin, and the size of a pixel.
  vec2 scale=vec2(cos(projection.y*.0174533),1.)*6371.;
  vec2 q=ll*scale,across=gradLL[0]*scale,down=gradLL[1]*scale;
  if(g.wild>.001){
    // Valley floors fill with sediment and stay smooth. Peaks are rough.
    float rough=g.wild*(.45+.75*smoothstep(.2,2.2,height));
    float size=9.4;
    for(int i=0;i<4;i++){
      float s=length(g.slope);
      vec2 dir=g.slope/max(s,1e-4),side=vec2(-dir.y,dir.x);
      // Leave out what a pixel cannot hold, and fade in what it nearly can.
      // Pixels are long and thin near the horizon, so measure them across
      // the ravine: one that points away from us survives much further out.
      float pixel=abs(dot(across,side))+abs(dot(down,side));
      float keep=smoothstep(1.9,4.0,size/pixel);
      if(keep<=0.){size*=.47;continue;}
      vec3 cut=ravines(q/size+float(i)*17.3,dir);
      // Sharpen crests and widen the floors between them.
      float edge=.62+.38*cut.x;
      float amount=size*min(s,.42)*.175*rough*keep;
      g.carve+=amount*(cut.x-.22*(1.-cut.x*cut.x));
      g.slope+=amount/size*cut.yz*edge*1.35;
      size*=.47;
    }
  }
  if(sandy>.01){
    // Sand seas: long dunes across the wind, a few kilometres apart.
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
// How much of the sun a mountain in the way takes. Four looks along the
// true direction of the sun, further apart as they go, over a curved Earth.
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
`
