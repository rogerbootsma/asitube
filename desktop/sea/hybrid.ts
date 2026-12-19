// Open-water GLSL adaptations of IanCadle/gelatin-ultra-water-native v2.0.2,
// b65fd6de6ed5cb34e34c9e109b7c2a8f0b7ce17b. See Ultra-Water-LICENSE.txt.
// The spectra, F1 fields, projection and exposure stay in the local Claude study.
import * as T from 'three'
import {ProceduralOcean as Base, type OceanSettings} from './ocean'
export {defaults} from './ocean'

const profiles=`
uniform vec4 blend;
uniform float waterTime, gold;
// native/photo/waves.mjs: asymmetric narrow lip on a broad shoulder.
// For deep water, restrain the effect to the wind band. The second
// component is the phase derivative used by the normal calculation.
vec2 profile(float sn,float cn,float k){
  float gain=blend.x*smoothstep(.35,1.8,k/peakK);
  float c=.5+.5*sn,c2=c*c,c5=c2*c2*c;
  float skew=.24;
  float lip=1.8*c2+.34*c*c5-.7516992-skew*c*cn*cn*cn;
  float slope=(1.8*c+1.02*c5)*cn+skew*cn*cn*(3.*c*sn-.5*cn*cn);
  return mix(vec2(sn,cn),vec2(lip,slope),gain);
}`
// OceanSurface.js: sample a Poisson population of reflective facets.
// Crossfade adjacent time intervals and spatial levels in rest coordinates.
// Use a smooth approximation for dense cells where discrete events disappear.
const glitter=`
float population(float mean,float q){
  if(mean>7.)return 1.+(q-.5)*sqrt(12./mean);
  float p=exp(-mean),sum=p;
  for(int j=1;j<=16;j++){
    if(q<=sum)return float(j-1)/mean;
    p*=mean/float(j);
    sum+=p;
  }
  return 16./mean;
}
float flakes(vec2 pos,float footprint,float density){
  float level=log2(max(.005,footprint))+1.2;
  float total=0.;
  for(int i=0;i<2;i++){
    float width=exp2(floor(level)+float(i));
    float mean=max(.001,density*width*width);
    ivec2 tile=ivec2(floor(pos/width));
    float t=waterTime*3.+hash4(tile).x*64.;
    ivec2 code=tile+ivec2(11,7)*int(floor(t));
    float a=population(mean,hash4(code).w);
    float b=population(mean,hash4(code+ivec2(11,7)).w);
    total+=abs(1.-float(i)-fract(level))*min(14.,mix(a,b,smoothstep(0.,1.,fract(t))));
  }
  return total;
}`
// scripts/island/wave-light.mjs: distinguish illumination through a
// shoulder from shading at the interface, using local Hs in open water.
const volume=`
  if(blend.z>0.){
    vec3 wall=normalize(vec3(-broad.x,1.,-broad.y));
    float face=dot(wall,sun);
    float shoulder=smoothstep(.015,1.27,world.y/max(.12,hs*.35));
    float lee=smoothstep(-.18,.49,dot(wall.xz,wind));
    float shelter=1.-smoothstep(.045,.79,face);
    float core=(.35+.36*lee+.29*shelter)*(1.-shoulder);
    float crush=smoothstep(.02,.33,1.-J);
    float thin=max(crush,shoulder*(.68+.32*lee));
    float head=max(0.,.45*hs-world.y);
    float chord=.14+min(3.6,(head+.53*(1.-thin))/max(.24,.81*sun.y+.19*abs(face)))*(1.-.71*crush);
    vec3 beam=direct*exp(-vec3(.85,.28,.14)*chord);
    float low=1.-smoothstep(.05,.36,sun.y);
    vec3 scatter=mix(vec3(.015,.115,.15),vec3(.009,.015,.013),low);
    col*=1.-blend.z*(.22*core+.105*shelter)*(.3+.7*low)*smoothstep(.012,.22,V.y);
    col+=blend.z*(1.-F)*beam*thin*(.12+back)*scatter*(.42+.58*crush);
    col+=blend.z*low*(1.-F)*(1.-gold*.8)*vec3(.013,.015,.029)*(.37+.77*wall.y*nv+.49*dot(wall.xz,sun.xz))*day;
    // Wind tears the white edge into short streaks on the rising shoulder.
    if(foam>0. && thin>.01){
      vec2 uv=vec2(dot(wind,x),dot(across(wind),x));
      uv-=waterTime*vec2(.82,.09);
      vec4 wash=cloud(uv*vec2(4.,1.4)+cloud(uv*2.).xy*.78);
      float froth=.62*wash.x+.38*cloud(uv*vec2(17.,8.)+wash.zw).y;
      float air=smoothstep(.18,.75,thin)*smoothstep(.28,.92,shoulder)*smoothstep(.022,.31,1.-J);
      white=foam*air*mix(.086,smoothstep(.76-.27*air,.99-.27*air,froth),1.-smoothstep(.02,.12,footprint));
    }
  }`

function replace(code:string,marker:string,value:string){
  if(code.split(marker).length!==2)throw Error('Ocean shader changed at '+marker)
  return code.replace(marker,()=>value)
}
export class HybridOcean extends Base{
  private readonly blend=new T.Vector4()
  private readonly gold={value:0}
  private readonly time={value:0}
  constructor(settings:Partial<OceanSettings>={}){
    super(settings)
    const mesh=this.object.children.find(m=>m.renderOrder===0) as T.Mesh<T.BufferGeometry,T.ShaderMaterial>
    const mat=mesh.material
    mat.uniforms.blend={value:this.blend}
    mat.uniforms.gold=this.gold
    mat.uniforms.waterTime=this.time
    const base=(code:string)=>replace(code,'void main(){',profiles+'\nvoid main(){')
    mat.vertexShader=replace(base(mat.vertexShader),'A*sin(t);','A*profile(sin(t),cos(t),w.z).x;')
    let code=base(mat.fragmentShader)
    const edit=(key:string,value:string)=>{code=replace(code,key,value)}
    edit('void main(){',glitter+'\nvoid main(){')
    edit('float shortHeight=0.;',`float shortHeight=0.;
    vec2 broad=vec2(0.);
    float slick=smoothstep(.3,.7,cloud(x*vec2(.054,.137)+waterTime*vec2(-.041,.013)).r);
    float mid=mix(.72,1.13,slick);
    float fine=mix(.53,1.38,slick);`)
    edit('float ak=A*w.z;',`float gain=mix(1.,mix(mid,fine,smoothstep(7.,32.,w.z)),blend.y*smoothstep(1.9,6.,w.z));
    A*=gain;
    float ak=A*w.z;`)
    edit('G+=f*A*cn*grad;',`vec2 longSlope=f*A*profile(sn,cn,w.z).y*grad;
      G+=longSlope;
      broad+=longSlope;`)
    edit('G+=f*cell.yz;',`G+=f*cell.yz;
      if(i==0)broad+=f*cell.yz;`)
    edit('float J=(1.-S.x)',`// Cross-ripples ride the sloping surface. Filter by their own
    // footprint before the reflected ray is constructed.
    if(blend.y>0.){
      vec2 uv=x-.21*broad;
      vec2 dir=across(wind);
      vec2 k0=wind*36.+dir*15., k1=wind*31.-dir*21.;
      vec2 filt=1.-smoothstep(.3,1.28,max(abs(vec2(dot(k0,dx),dot(k1,dx))),abs(vec2(dot(k0,dy),dot(k1,dy)))));
      vec2 ripple=filt*cos(vec2(dot(k0,uv)-19.*waterTime,dot(k1,uv)-18.1*waterTime)+4.*e2.xy);
      G+=blend.y*.00049*(k0*ripple.x+k1*ripple.y)*(.41+.73*slick);
      variance+=blend.y*.0005*(2.-dot(filt,filt));
    }
    if(blend.y>0.){
      // A slant ray still resolves structure along the horizon. Smooth
      // the grazing normal and keep some transverse variation.
      float farBand=smoothstep(.18,2.4,footprint);
      vec2 broadWind=cloud(.146*x+gustShift*2.).xy-.5;
      float limit=inversesqrt(1.+.08*footprint*footprint);
      G+=blend.y*farBand*(.066*limit*broadWind-.48*G);
    }
    if(gold>0.){
      // Broader coherent wind facets, sheltered capillaries. Warp
      // their coordinates by the longer slope to avoid fixed stripes.
      vec2 waterUV=x-.37*broad;
      vec2 q=vec2(dot(wind,waterUV),dot(across(wind),waterUV));
      float a=1.-smoothstep(.012,.092,footprint);
      vec2 tips=cloud(vec2(8.,3.8)*q-waterTime*vec2(4.,.27)+.48*e2.xz).rg-.5;
      float lee=smoothstep(-.16,.33,dot(broad,wind));
      G=mix(G,broad,(.24+.14*lee)*a)+a*(wind*tips.x+.44*across(wind)*tips.y)*.105;
    }
    float J=(1.-S.x)`)
    // OceanSurface.js: reduce grazing Fresnel for rough water. A ray
    // below the local horizon first sees the back of a neighbouring wave.
    edit('float dark=mix',`// native/photo/optics.mjs: integrate the solar cone at grazing angles.
    float windVar=min(1.,.72+dot(broad,broad))*(.0014+.0024*slick);
    float cone=sqrt(.000144+2.*variance+windVar);
    float hor=R.y+.052*min(world.y,0.);
    float visible=smoothstep(-.105-1.31*cone,.13+1.31*cone,hor);
    float dark=mix`)
    edit('vec3 col=mix(body,sky(normalize(R))*dark,F);',`float blendLight=blend.z*smoothstep(.002,.055,V.y);
    float grazing=1.-smoothstep(.12,.40,nv);
    float fCos=min(1.,sqrt(nv*nv+grazing*(.004*smoothstep(.025,.16,footprint)+.38*cone*cone)));
    float roughF=.02+(fresnel(fCos)-.02)*(1.-.54*sqrt(cone)/.98);
    vec3 incoming=sky(normalize(R));
    vec3 col=mix(body,incoming*dark,F);
    vec3 neighbour=body*(1.-.22*smoothstep(0.,.35,-hor));
    // Open ocean has no reflected props. Retain the warm sky bounce
    // of an opposite face, attenuated with the descent of the ray.
    vec3 adjacent=mix(neighbour+incoming*dark*.43,incoming,visible);
    col=mix(col,mix(body,adjacent,roughF),blendLight);
    if(gold>0.){
      float dusk=1.-smoothstep(.06,.3,sun.y);
      // A neighbouring wave on the dark side picks up reflected
      // skylight. Keep a narrow, bright solar footprint over it.
      float flash=exp(-78.*pow(length(R-sun),2.));
      float rim=exp(-11.*abs(hor));
      float grazingLight=smoothstep(.04,.3,V.y);
      float lightSide=smoothstep(-.24,.43,dot(N,sun));
      vec3 bounce=vec3(.01,.012,.026)*(.39+.61*lightSide);
      bounce+=vec3(.012,.012,.023)*pow(1.-lightSide,2.)*smoothstep(.3,.72,nv);
      bounce+=vec3(.065,.037,.03)*exp(-9.*abs(hor-.26))*(.2+.8*lightSide);
      float tip=exp(-15.*abs(hor-.17))*smoothstep(-.38,.33,dot(wind,N.xz));
      col=mix(col,col*vec3(1.,.72,.61)*(.74+.34*flash+.39*rim)+bounce+
        direct*vec3(.102,.07,.04)*tip*(.25+.75*flash),dusk*day*grazingLight);
    }`)
    edit('float a2=.012*.012+2.*variance;',`vec3 nx=dFdx(N),ny=dFdy(N);
    float geoVar=min(.25*(dot(nx,nx)+dot(ny,ny)),.18);
    float a2=.012*.012+2.*variance+blend.y*(.55*geoVar+windVar*.84);`)
    edit('float s=max(.0000001',`if(blend.w>0. && nl>0. && dot(spec,vec3(1.))>.02){
      float density=2e4*D*nh*6.8e-5/(4.*max(dot(V,H),.05));
      float m=flakes(rest,footprint,density);
      spec*=mix(1.,m,blend.w*smoothstep(3.,16.,length(world-cameraPosition))*(1.-smoothstep(.1,.45,footprint)));
    }
    spec*=1.+gold*1.7*exp(-.02*length(world-cameraPosition));
    spec*=mix(1.,(1.-.24*day*smoothstep(.018,.11,cone))*smoothstep(-.043,.064,dot(N,V)),blend.y);
    float s=max(.0000001`)
    edit('col=mix(col,(direct*.3+fill)',volume+'\n  col=mix(col,(direct*.3+fill)')
    mat.fragmentShader=code
    this.mode(5)
  }
  mode(i:number){
    const choices=[[0,0,0,0],[1,0,0,0],[0,1,0,.8],[.9,0,1,0],[.88,.84,.67,.54],[.68,.78,.62,.48]]
    this.gold.value=i===5?1:0
    this.blend.fromArray(choices[i]??choices[5])
  }
  override update(dt:number,camera:T.Camera){
    this.time.value+=dt
    super.update(dt,camera)
  }
}
