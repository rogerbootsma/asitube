// Sunset optics for the separate reference study. The surface geometry,
// wetting, variance filtering and lighting hooks extend hybrid.ts.
import * as T from 'three'
import {HybridOcean as Copper} from './hybrid'
import {defaults,type OceanSettings} from './ocean'
import preset from './sunset.json'
import {potentials} from './capillary'

const response=`
// In open water the reflected ray sees a broad horizon band, then the
// darker vault. Below the tangent it sees an out-of-focus facing wave.
// Evaluate the broad and narrow lobes separately so direct glints need
// not be as wide or as saturated as the surrounding afterglow.
float lowSun=study*(1.-smoothstep(.064,.245,sun.y))*day;
float dusk=lowSun*smoothstep(.018,.19,V.y);
vec2 az=normalize(sun.xz);
vec2 along=normalize(R.xz+1.e-6);
float angle=dot(along-az,along-az);
float windLight=exp(-angle*palette[0].x);
float nearSun=exp(-angle*palette[0].y);
float h=hor-sun.y;
float band=exp(-palette[0].z*abs(h-.024));
float fringe=exp(-palette[0].w*abs(h));
float canopy=smoothstep(.02,.84,hor);
float side=smoothstep(-.30,.30,dot(N,sun));
float cool=pow(max(0.,1.-side),2.);
float orient=dot(broad,wind);

vec3 reflected=mix(vec3(.051,.052,.082),vec3(.092,.132,.224),canopy);
vec3 pad=vec3(.009,.011,.019)*palette[1].x*(.32+.34*cool+.53*canopy);
reflected+=vec3(.46,.20,.14)*palette[1].y*band*(.24+.76*windLight);
reflected+=vec3(1.,.29,.061)*palette[1].z*.78*fringe*nearSun;
vec3 medium=pad+(reflected*min(.66,roughF)+body)*(.56+.44*visible);
float glancing=exp(-abs(hor-.20)*6.);
float violet=exp(-abs(hor-.48)*7.);
medium+=palette[1].w*(vec3(.07,.033,.019)*glancing*(.31+.69*windLight)+
  vec3(.022,.023,.047)*violet);
medium+=vec3(.11,.047,.015)*pow(max(nearSun,0.),.48)*glancing;
medium+=vec3(.007,.009,.017)*smoothstep(-.12,.28,orient)*palette[2].x;
// More amber along the azimuth of the disk. Use view and sun, never
// screen position. The opposite sky remains visible on turned faces.
vec2 bearing=normalize(-V.xz+1.e-6)-az;
float forwardGlow=exp(-19.*dot(bearing,bearing));
float oblique=1.-smoothstep(.10,.74,V.y);

float shiftColor=seaShape[5].x*forwardGlow*(.72+.48*oblique);
medium*=1.-shiftColor*vec3(.11,.40,.73);
medium+=vec3(.052,.009,.001)*seaShape[5].y*forwardGlow*glancing;
float elevation=max(shelterReach.x,shelterReach.y);
float sunlit=smoothstep(-.18,.19,sun.y-elevation);
float sunSlope=smoothstep(-.19,.25,orient);
float swellShadow=1.-seaShape[7].x*(1.-sunlit);
float relief=seaShape[7].z*clamp(world.y/max(.1,hs),-.66,.66);
float facet=seaShape[7].y*(sunSlope-.47);
medium*=clamp(.65+.38*swellShadow+relief+facet,.32,1.56);
float skyward=smoothstep(.05,.56,hor);
medium*=1.-vec3(.09,.06,.21)*(1.-skyward)*seaShape[9].x;
float envelope=smoothstep(-.29,.29,orient);
medium+=vec3(.012,.009,.007)*seaShape[9].y*envelope;
// Indirect path across the opposite face. As the face turns away,
// reflection cools and gives way to deep water in the lee of a ridge.
float roll=smoothstep(-.08,.40,dot(wind,broad));
medium*=1.-seaShape[11].z*(1.-forwardGlow)*(.26+.5*cool)*vec3(.78,.28,.21);
medium+=vec3(.026,.023,.023)*seaShape[11].w*(roll-.28);
`
const glints=`
// Keep the rough sky response and the disk separate. The narrow lobe
// is normalised by the filtered slope variance before tone mapping.
float alignment=max(0.,dot(H,N));
float delta=max(0.,1.-alignment*alignment);
float slopePixel=sqrt(geoVar);
float aGold=clamp(sqrt(a2)*palette[2].y,.012,.23);
// The same reflected sun occupies several adjacent microfacets.
// Project its width onto the local slope distribution and integrate
// the central disk and broader forward scatter separately.
float aperture=seaShape[10].y+min(.039,.25*slopePixel);
float coneWidth=aperture*aperture;
float coreGlint=exp(-delta/coneWidth)*(.0025/coneWidth);
float sunFilm=exp(-delta/(coneWidth*9.));
float edgeFacing=dot(N,sun);
float beamMask=smoothstep(.03,.18,edgeFacing)*smoothstep(.06,.19,nv);
float density=exp(-delta/(aGold*aGold))/(.007+aGold*aGold);
float visibility=smoothstep(-.015,.15,dot(N,V))*smoothstep(-.035,.16,dot(N,sun));
float shallow=smoothstep(.025,.25,footprint)*(1.-smoothstep(.38,1.45,footprint));
// A sun glitter footprint covers more facets with range. Their sum
// converges towards average radiance as the solid angle gets smaller.
float scale=max(.009,min(length(dx),length(dy)));
float scatterGain=1.;
if(nearSun>.004&&visibility>.01&&delta<.075){
  float facets=flakes(x,scale,(.13+.74*visibility)/(scale*scale));
  scatterGain=mix(1.,facets,seaShape[8].w*(.31+.69*shallow));
}
vec3 tint=vec3(1.,.175,.012);
vec3 reflectedSun=tint*palette[2].z*density*.072*visibility*nearSun;
float crestLight=pow(max(0.,1.-nv),palette[2].w);
float ridgeWidth=seaShape[3].w;
// Pixel-integrated reflection of a narrow sky ribbon. The same
// projection gives an orange shoulder on either side of the hot core.
float footprintH=min(.25,.36*length(vec2(dFdx(h),dFdy(h))));
float edge=palette[3].x*sqrt(h*h+footprintH*footprintH*seaShape[4].y);
float lip=smoothstep(-.19,.25,orient+.34*(1.-J));
float rimField=exp(-edge)*(1.-ridgeWidth+ridgeWidth*lip);
rimField*=mix(1.,.25+1.6*pow(max(0.,1.-skyward),2.)*sunlit,seaShape[9].z);
float warmSky=exp(-5.3*abs(h-.13))*windLight;
reflectedSun+=vec3(.113,.029,.006)*seaShape[4].z*warmSky*(.13+.87*lip);
reflectedSun+=vec3(.016,.006,.003)*seaShape[4].w*(.27+windLight)*smoothstep(-.15,.22,orient);
reflectedSun+=vec3(1.,.25,.04)*seaShape[9].w*.4*ridgeWidth*sunlit*smoothstep(-.14,.42,orient)*exp(-9.*abs(h-.023))*windLight;
reflectedSun+=tint*palette[3].y*crestLight*rimField*windLight;
reflectedSun+=spec*vec3(1.,.53,.24)*palette[3].z;
float hot=seaShape[5].z*forwardGlow*(.43+.97*oblique);
reflectedSun*=1.+hot*vec3(1.,.8,.51);
reflectedSun*=mix(vec3(1.),vec3(1.,.77,.44),seaShape[5].w);
float focus=smoothstep(.44,.94,forwardGlow);
float gleam=focus*(.17+.83*oblique);
reflectedSun*=1.-seaShape[10].x*(1.-focus)*oblique;
vec2 sparkUV=vec2(dot(rest,wind),dot(rest,across(wind)));
sparkUV=vec2(4.2,3.16)*(sparkUV-waterTime*vec2(.73,.09));
float shred=mix(1.,smoothstep(.25,.65,cloud(sparkUV+.23*e2.yz).z),seaShape[10].z);
float cut=1.+seaShape[11].x*focus;
reflectedSun*=mix(1.,shred*cut,oblique);
vec3 edgeSun=vec3(1.,.21,.016)*(sunFilm*seaShape[10].w+.27*rimField);
vec3 diskSun=vec3(1.,.29,.061)*coreGlint*(1.+seaShape[11].y*oblique)*6.;
reflectedSun+=beamMask*gleam*(edgeSun+diskSun)*shred;
// Expose the hot centre of the solar path at grazing angles, with
// a slow rolloff. Suppress weak highlights in neighbouring troughs.
float hotCore=exp(-seaShape[6].z*dot(bearing,bearing))*(1.-smoothstep(.12,.59,V.y));
float glints=smoothstep(.22,2.2,reflectedSun.x);
reflectedSun*=1.+seaShape[6].w*hotCore*glints;
reflectedSun/=1.+max(0.,reflectedSun.r)*palette[3].w;
// Restrict the brightest flashes to the exposed fragments of a
// curling lip. A cooler and smoother band separates crest and shadow.
float pinched=smoothstep(-.17,.23,dot(wind,tail)+.24*(1.-J));
float edgeFalloff=exp(-mix(15.,43.,seaShape[15].z)*abs(h-.012));
float polished=edgeFalloff*(.11+.89*pinched)*sunlit;
reflectedSun+=seaShape[15].x*vec3(.86,.179,.012)*polished*mix(.7,1.,windLight);
reflectedSun*=1.+seaShape[15].y*(pinched-.5)*(1.-focus);
reflectedSun*=1.+seaShape[15].w*(glints-.35);
// A cone touching the slant of the longer crest can still catch a
// broken ribbon of sun when the ripple normal points above the disk.
vec3 facetN=normalize(vec3(-broad.x,1.,-broad.y));
float macro=dot(reflect(-V,facetN),vec3(0.,1.,0.));
float tangentLight=exp(-abs(macro-sun.y)*9.);
float raised=mix(.55,1.3,smoothstep(-.28,.29,world.y/max(.1,hs)));
float slantGlow=exp(-abs(h-.007)*11.)*raised;
float flash=tangentLight*slantGlow*sunlit;
reflectedSun*=mix(1.,.32+2.4*tangentLight*raised,seaShape[16].x*(1.-focus));
reflectedSun+=seaShape[16].y*vec3(1.,.19,.01)*flash*(.5+.64*pinched);
reflectedSun*=mix(vec3(1.),vec3(1.11,.88,.71),seaShape[16].z);
reflectedSun*=1.+seaShape[16].w*(forwardGlow-.18)*(1.-.94*oblique);
// A secondary reflection on the intermediate (gravity wave) normal.
vec2 averaged=broad+seaShape[17].w*(G-broad);
vec3 avgN=normalize(vec3(-averaged.x,1.,-averaged.y));
float tangent=reflect(-V,avgN).y-sun.y;
float arc=exp(-mix(16.,65.,seaShape[18].x)*abs(tangent));
float sideGlow=smoothstep(.04,.31,length(bearing));
float ribbon=exp(-abs(h)*7.);
float fragments=pow(ribbon,1.8)*sunlit*1.52;
float projected=smoothstep(.19,.42,V.y);
float breakup=.023+1.54*smoothstep(.31,.67,cloud(sparkUV*.72+.41*e1.yz).y);
fragments*=projected*breakup;
float lipGlow=arc*fragments*raised;
float accent=lipGlow*mix(.8,1.,sideGlow);
reflectedSun+=vec3(1.,.135,.006)*seaShape[17].x*accent;
reflectedSun*=mix(1.,.21+1.67*tangentLight,seaShape[17].y*sideGlow);
medium*=1.-seaShape[18].y*sideGlow*vec3(.11,.12,.19);
medium*=1.+seaShape[18].z*(raised-.87);
col=mix(col,medium,dusk);
reflectedSun*=1.+seaShape[18].w*glints*(1.-focus);
reflectedSun*=scatterGain*swellShadow*(1.+seaShape[7].w*.34*sunSlope);
col+=mix(spec*(limit*(1.-exp(-s/limit))/s),reflectedSun,dusk);
`
function edit(code:string,a:string,b:string){
  if(code.split(a).length!==2)throw new Error('Review shader anchor: '+a)
  return code.replace(a,()=>b)
}
// The same derivatives and crest shape in the mesh and the fragment stage.
function shape(src:string){
  let s='uniform vec4 seaShape[19];uniform float study;\n'+src
  // Multi-scale junctions. Modify lateral coverage and the smooth
  // minimum radius separately for the largest and the shorter basins.
  s=edit(s,'vec2 p=vec2(dot(d,x)',`
    float sizeFactor=i==0?seaShape[12].x:seaShape[12].y;
    float resolution=mix(1.,i==0?seaShape[12].z:seaShape[12].w,study);
    float precisionK=sharp*resolution;
    stretch*=mix(1.,sizeFactor,study);
    vec2 p=vec2(dot(d,x)`)
  s=edit(s,'exp(-sharp*dot(r,r))','exp(-precisionK*dot(r,r))')
  s=edit(s,'/sharp-(.151-.65/sharp)','/precisionK-(.151-.65/precisionK)')
  s=edit(s,'(.38/stretch)','(mix(.38,i==0?seaShape[13].x:seaShape[13].y,study)/stretch)')
  s=edit(s,'ivec2 base=ivec2(floor(p));',`
    // Bend each cell by a periodic flow around its own moving seed group.
    // 1024 cells must be an exact number of turns at the wrap boundary.
    vec2 k0=vec2(2.14143718,3.54656);
    vec2 k1=vec2(-3.17227,1.41126);
    k0=round(k0*162.97466)*.00613592315;
    k1=round(k1*162.97466)*.00613592315;
    vec2 t=vec2(dot(p,k0)+c.w,dot(p,k1)-c.w);
    vec2 gain=study*seaShape[0].x*vec2(.107,.057);
    p+=sin(t)*gain;
    mat2 jac=mat2(1.)+outerProduct(vec2(gain.x*cos(t.x),0.),k0)+outerProduct(vec2(0.,gain.y*cos(t.y)),k1);
    ivec2 base=ivec2(floor(p));`)
  s=edit(s,'vec2 slope=(d*',`total.yz=total.yz*jac;
    vec2 slope=(d*`)
  s=edit(s,'return c.y*vec3(h,slope);',`
    float ramp=seaShape[0].y*study*(i==0?seaShape[13].z:seaShape[13].w);
    float gainF=i==0?seaShape[0].z:i==1?seaShape[0].w:seaShape[1].x;
    return c.y*mix(1.,gainF,study)*vec3(h+ramp*(h*h-.013),slope*(1.+2.*ramp*h));`)
  return s
}

function windDetail(s:string){
  s=edit(s,'void main(){',potentials+'\nvoid main(){')
  s=edit(s,'centroid in vec3 world;', 'centroid in vec3 world;centroid in vec2 shelterReach;')
  // Compress the lateral wavenumber only in the short-wave tail. Use
  // the changed direction in both the gradient and the pixel footprint.
  s=edit(s,'float fp=w.z*max',`
    float shortness=study*smoothstep(2.52,10.,w.z);
    vec2 crossAxis=across(wind);
    float sideK=dot(w.xy,crossAxis);
    w.xy-=shortness*seaShape[1].y*sideK*crossAxis;
    float fp=w.z*max`)
  s=edit(s,'float A=amp(i,w,e0,e1,e2,gusts);',`
    float A=amp(i,w,e0,e1,e2,gusts)*mix(1.,seaShape[1].z,shortness);`)
  s=edit(s,'float t=phase(x,i,w,grad);',`
    float t=phase(x,i,w,grad);
    // Short waves meet the inclined face of a longer, travelling swell.
    // A slope-limited phase offset turns the fine ridges with it.
    t+=shortness*seaShape[1].w*min(w.z,42.)*dot(w.xy,broad);`)
  s=edit(s,'float J=(1.-S.x)',`
    vec2 tail=G-broad;
    float shelter=smoothstep(-.16,.22,dot(broad,wind));
    float lean=mix(seaShape[2].x,seaShape[2].y,shelter);
    G=mix(G,broad+lean*tail,study);
    if(study>0.){
      // Two capillary slope fields live in wind space. Distort the
      // texture coordinates using the swell and incident ripple slopes.
      // No random brightness, both fields only tilt the reflecting surface.
      vec2 right=across(wind);
      mat2 frame=mat2(wind,right);
      vec2 coord=(x-.34*broad-.053*tail)*frame;
      float shortAxis=min(length(dx),length(dy));
      // Wind facets integrated over the ray footprint keep their residual
      // variation across the shorter axis at grazing incidence.
      float aspectLimit=min(footprint,sqrt(footprint*shortAxis));
      float filterSpan=mix(footprint,aspectLimit,seaShape[8].x);
      float gustAmp=.46+.64*slick+.33*smoothstep(-.28,.22,dot(broad,wind));
      float a=1.-smoothstep(.021,.119,filterSpan*seaShape[3].x);
      float b=1.-smoothstep(.013,.085,filterSpan*seaShape[3].y);
      vec2 capUV=seaShape[3].x*vec2(6.7,2.38)*(coord-vec2(.73,.021)*waterTime);
      capUV.x+=.87*e2.x;
      vec3 ribs=field(vec3(capUV,waterTime*.9));
      // Secondary wind sea. Refract the short wave vector around a
      // sloping shoulder, then rotate the gradient back to wind space.
      float yaw=seaShape[14].x;
      float c=cos(yaw),s=sin(yaw);
      mat2 slant=mat2(c,s,-s,c);
      vec2 bend=seaShape[14].y*(broad*frame)*vec2(.15,-.21);
      vec2 smallUV=seaShape[3].y*vec2(14.1,4.76)*((coord+bend)*slant-vec2(.45,-.04)*waterTime);
      vec3 rippleD=field(vec3(smallUV+vec2(.74,-.45)*ribs.x,waterTime*1.52));
      vec2 capillary=a*seaShape[2].z*ribs.yz;
      vec2 crossRipples=b*seaShape[2].w*rippleD.yz;
      // The shortest crossing ripple bends around the higher one. Use
      // both capillary dispersion and the swell for its projected motion.
      vec2 gustUV=vec2(31.,14.)*vec2(coord.x+.22*coord.y-.317*waterTime,coord.y-.18*coord.x-.041*waterTime);
      float resolve=1.-smoothstep(.004,.037,filterSpan);
      vec3 small=field(vec3(gustUV+vec2(.78,.21)*rippleD.x,2.4*waterTime));
      capillary+=resolve*seaShape[6].x*.069*small.yz;
      capillary*=seaShape[6].y;
      float micro=smoothstep(.018,.087,footprint);
      vec2 atSea=vec2(4.5,2.1)*coord-waterTime*vec2(3.53,.17);
      vec3 cascade=field(vec3(atSea+.49*e1.zw,waterTime*.84));
      float resolveFar=micro*(1.-smoothstep(.048,.155,aspectLimit));
      capillary+=resolveFar*seaShape[8].y*cascade.yz;
      vec2 tear=vec2(7.7,4.6)*(coord-vec2(.58,-.06)*waterTime);
      capillary+=resolveFar*seaShape[8].z*field(vec3(tear+.73*cascade.x,waterTime*1.1)).yz;
      vec2 aspect=vec2(1.,seaShape[3].z);
      vec2 slope=capillary*aspect+slant*(crossRipples*aspect);
      // Sharper tips over the exposed shoulder. The lee of the wave is
      // smoother, but retains ripples travelling round from the side.
      float sheltering=clamp(.5+1.7*dot(tail,wind),0.,1.);
      float exposed=mix(1.,.51+1.04*sheltering,seaShape[14].z);
      float ridgeMotion=smoothstep(-.18,.18,dot(broad,wind));
      float rippleWind=mix(1.,.26+.73*ridgeMotion,seaShape[17].z);
      G=broad+rippleWind*(G-broad);
      G+=frame*slope*gustAmp*exposed*rippleWind;
      G+=seaShape[14].w*right*dot(tail,right);

    }
    float J=(1.-S.x)`)
  return s
}

// Reallocate the polar grid to near water without raising the draw or
// vertex count. Log spacing remains continuous through the far transition.
function geometry(src:string){
  let s=edit(src,'void main(){',`uniform vec3 sun;
    centroid out vec2 shelterReach;
    void main(){`)
  s=edit(s,'vec3 displacement=vec3(0.);',`
    vec3 displacement=vec3(0.);
    // Two probes along the sun ray. Carry the elevation of the visible
    // horizon at the swell scale, plus the short-range crest, to the pixel.
    vec2 gaps=clamp(peakLength,.9,28.)*vec2(.086,.287);
    vec2 east=normalize(sun.xz+1.e-5);
    vec2 neighbour=vec2(0.);`)
  s=edit(s,'    displacement.xz+=w.xy',`
    if(study>0.){
      vec2 ahead=t+dot(grad,east)*gaps;
      vec2 sh=sin(ahead);
      vec2 ss=cos(ahead);
      neighbour+=A*vec2(profile(sh.x,ss.x,w.z).x,profile(sh.y,ss.y,w.z).x);
    }
    displacement.xz+=w.xy`)
  s=edit(s,'rest=cameraPosition.xz+position.xz;',`float initial=length(position.xz);
    float t=clamp(log(max(.25,initial)*4.)/11.472103,0.,1.);
    float curve=1.-exp(-t*18.);
    float stretch=pow(t,16.);
    float distance=initial==0.?0.:.25*exp(3.8*t+1.98*curve+5.692103*t*stretch);
    rest=cameraPosition.xz+position.xz*mix(1.,distance/max(.25,initial),study);`)
  s=edit(s,'float spacing=SPACING*length(position.xz)+.02;',`
    float spacing=SPACING*initial+.02;
    float radial=SPACING*(3.8+35.64*(1.-curve)+96.765751*stretch)/11.472103;
    spacing=mix(spacing,max(SPACING*.425,radial)*distance+.004,study);`)
  s=edit(s,'world=vec3(rest.x,0.,rest.y)+displacement;',`
    if(study>0.){
      // A second F1 layer only where four or more vertices span a cell.
      displacement.y+=f1(x,1).x*(1.-smoothstep(.064,.228,spacing/cells[1].x))*seaShape[4].x;
    }
    world=vec3(rest.x,0.,rest.y)+displacement;
    if(study>0.){
      float cellFade=1.-smoothstep(.04,.2,spacing/cells[0].x);
      neighbour+=vec2(f1(x+east*gaps.x,0).x,f1(x+east*gaps.y,0).x)*cellFade;
    }
    shelterReach=(neighbour-displacement.y)/gaps;`)
  return s
}

// The first four vec4s control the sky palette and the solar lobe.
// Remaining vec4s describe F1, short waves, shoulder light and glints,
// in the same order as seaShape[] in the vertex and fragment shaders.
export const art=Array.from({length:92},(_,i)=>{
  const n=(preset as Record<string,number>)['p'+i]
  if(!Number.isFinite(n))throw Error('Missing Last light coefficient '+i)
  return n
})
const {wind,direction,fetch,height,swell,chop,crests,ripples,azimuth}=preset
export const waterDefaults:OceanSettings={
  ...defaults,wind,direction,fetch,height,swell,chop,crests,ripples,azimuth
}
export class HybridOcean extends Copper{
  private readonly colors=new Float32Array(art)
  private readonly enabled={value:1}
  constructor(options:Partial<OceanSettings>={}){
    super({...waterDefaults,...options})
    const plane=this.object.children.find(m=>m.renderOrder===0) as T.Mesh<T.BufferGeometry,T.ShaderMaterial>
    const mat=plane.material
    mat.uniforms.palette={value:this.colors.subarray(0,16)}
    mat.uniforms.seaShape={value:this.colors.subarray(16)}
    mat.uniforms.study=this.enabled
    let s=mat.fragmentShader
    s=edit(s,'uniform vec4 blend;', 'uniform vec4 palette[4];uniform vec4 blend;')
    s=edit(s,'vec3 H=normalize(V+sun);',response+'\nvec3 H=normalize(V+sun);')
    s=edit(s,'col+=spec*(limit*(1.-exp(-s/limit))/s);',glints)
    mat.vertexShader=geometry(shape(mat.vertexShader))
    mat.fragmentShader=windDetail(shape(s))
    this.mode(6)
  }
  override mode(i:number){
    super.mode(i===6?5:i)
    if(this.enabled)this.enabled.value=i===6?1:0
  }
  tune(settings:Record<string,number>){
    for(let i=0;i<art.length;i++)this.colors[i]=settings['p'+i]??art[i]
  }
}
