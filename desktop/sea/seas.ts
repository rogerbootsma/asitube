// Additional lighting for the Last light study. The same normal, wind,
// directional spectrum, soft F1 gradient and shelter are used in each look.
import * as T from 'three'
import type {HybridOcean} from './study'

const lighting=`
uniform float rolling;
uniform vec4 sea; // depth, overcast, caustic power, glint strength
uniform vec4 settingSun; // world direction and angular radius, zero radius disables
float solarDistance(vec3 ray){
  vec3 offset=ray-settingSun.xyz;
  offset.y*=1.14; // slight vertical compression at the horizon
  return length(offset)/settingSun.w;
}
float night(){return 1.-smoothstep(-.30,-.016,sun.y);}
float weight(){
  return sea.w<0.?0.:max(max(smoothstep(.06,.3,sun.y),night()),sea.y);
}
vec3 lamp(){return normalize(vec3(sun.x,abs(sun.y),sun.z));}
vec3 vault(vec3 d){
  float n=night(),u=max(.0,d.y),h=exp(-5.*u);
  vec3 c=mix(vec3(.045,.182,.45),vec3(.69,.94,1.21),h);
  c=mix(c,mix(vec3(.044,.067,.088),vec3(.39,.46,.54),h),sea.y);
  c=mix(c,vec3(.002,.006,.02)+vec3(.019,.032,.066)*h,n);
  float glare=max(.0,dot(d,lamp()));
  return c+(1.-.91*sea.y)*mix(vec3(.63,.67,.7),vec3(.046,.063,.102),n)*pow(glare,24.);
}
`

// A pair of animated nearest-neighbour searches. The difference in
// distances gives a soft fold, its gradient separates the wavelengths.
// Derived from the local Prism prototype in src/cinema/prototypes/ocean.ts.
const lens=`
vec3 netLight(vec2 p,float px,vec2 shift){
 vec2 a=vec2(0.),b=a;
 float f=5.,g=5.,j=5.;
 vec2 wobble=vec2(sin(waterTime*1.17),cos(waterTime*.93));
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
   ivec2 t=ivec2(x,y);
   vec4 q=hash4(ivec2(floor(p))+t);
   vec2 r=vec2(t)+.14+.72*q.xy-fract(p)+.21*wobble*(q.zw-.5);
   float d=dot(r,r);
   j=min(j,max(g,d));
   if(d<g)b=d<f?a:r;
   if(d<f)a=r;
   g=min(g,max(f,d)); f=min(f,d);
 }
 vec2 e=sqrt(max(vec2(f,g),vec2(.00001)));
 vec2 grad=a/e.x-b/e.y;
 float cusp=exp(-17.*(sqrt(j)-e.x));
 float width=.038+.58*px+.019*cusp;
 vec3 z=(e.y-e.x+vec3(-.45,0.,.55)*clamp(dot(grad,shift),-.044,.044))/width;
 return (.036/width)*(.45+.35*length(grad))/(1.+z*z)+.27*cusp;
}
`

const response=`
// Use the resolved crest and its intermediate slope for transmitted
// colour. The full normal determines the narrow sky reflection.
float wSea=weight();
if(settingSun.w>0.){
 // A ripple catches the whole disc, but cannot reflect its submerged half.
 vec3 normal=normalize(N-N.y*vec3(seaSlope.x,0.,seaSlope.y));
 vec3 ray=reflect(-V,normal);
 float path=(1.-smoothstep(.65,1.25,solarDistance(ray)))*smoothstep(-.01,.018,ray.y);
 col+=vec3(6.,.32,.055)*path*(.19+.81*roughF);
 col.g*=1.-.52*smoothstep(.15,2.,col.r);
 // At grazing angles unfiltered sky reflection used to replace the entire
 // wave field. Carry the swell shading and broken glints to the skyline.
 if(dist>12.){
   float redPath=length(direction-settingSun.xz)/settingSun.w;
   float solar=exp(-.61*redPath*redPath);
   float lift=smoothstep(-.45,1.05,world.y);
   float haze=smoothstep(38.,240.,dist);
   // Broken streaks of reflected sky on the exposed shoulders. Let long
   // crests survive after the fine ripples fall below pixel resolution.
   vec2 along=vec2(dot(rest,across(wind)),dot(rest,wind));
   vec4 ripples=cloud(along*vec2(.34,1.36)-vec2(.08,1.95)*waterTime);
   float textureGain=1.-smoothstep(.65,3.8,footprint);
   float tilt=ray.y+.21*(ripples.r-.5)*textureGain;
   float shoulder=exp(-10.*abs(tilt-.04));
   float spark=exp(-34.*abs(tilt-.045));
   float film=.24+.76*shoulder;
   vec3 farSea=vec3(.031,.018,.036)+vec3(.29,.103,.112)*film*lift;
   farSea+=vec3(.32,.048,.026)*shoulder;
   farSea+=vec3(.85,.082,.022)*solar*(.23+.77*lift)*film;
   farSea+=vec3(4.3,.5,.054)*solar*(.56*shoulder+spark)*(.32+.68*lift);
   farSea+=vec3(2.8,.46,.085)*path;
   vec3 bank=vec3(.19,.072,.097)+vec3(2.8,.18,.045)*solar;
   col=mix(col,mix(farSea,bank,haze*.58),smoothstep(12.,43.,dist));
   horizon=mix(col,bank,haze);
 }
}
if(wSea>0.){
 float nightMix=night(),storm=sea.y,clear=1.-storm;
 vec3 L=lamp(),bent=reflect(-V,N);
 float h=bent.y;
 
 float facing=dot(broad,wind);
 float tilt=smoothstep(-.23,.23,facing);
 float head=world.y/max(.13,hs)+.35*shortHeight;
 float curl=smoothstep(.02,.56,head);
 float crush=smoothstep(.01,.38,1.-J);
 float film=smoothstep(-.17,.23,h);
 float ribbon=exp(-8.*abs(h-.113));
 float backlight=exp(-10.*abs(h-.015));
 float brightness=.24+.76*smoothstep(-.16,.19,L.y-max(shelterReach.x,shelterReach.y));
 float breeze=.61+.34*tilt+.18*curl;
 vec3 base=mix(vec3(.005,.031,.053),vec3(.001,.009,.009),storm);
 vec3 water=base*breeze*(.42+.7*brightness);
 vec3 transmitted=mix(vec3(.003,.042,.053),vec3(.001,.173,.104),storm);
 water+=transmitted*curl*(.19+.71*crush)*(.29+.78*tilt)*brightness;
 vec3 skyR=vault(bent);
 float skyAmount=(.013+ .39*roughF)*(.51+.72*tilt);
 water+=vec3(.005,.009,.014)*(.24+.76*tilt)*(1.-storm*.83);
 float facetFall=exp(-6.3*abs(reflect(-V,avgN).y-.12));
 water+=vec3(.087,.113,.139)*facetFall*(.12+.88*tilt)*brightness;
 water+=skyR*(.21+.79*film)*skyAmount*(.57+.43*brightness);
 water+=mix(vec3(.083,.141,.182),vec3(.118,.126,.129),storm)*ribbon*(.16+.84*film)*(.22+.78*tilt);
 water+=vec3(.085,.124,.152)*backlight*pow(max(0.,1.-nv),2.)*brightness;
 // A slant ray through blue-green water reaches a shallow moving focal net.
 float shallow=1.-smoothstep(.06,.55,sea.x);
 float coast=shallow*(1.-nightMix)*(1.-storm)*smoothstep(.045,.46,L.y);
 if(coast>.001){
   float depth=max(.27,.62+sea.x*5.+.53*world.y+.83*(.55-cloud(rest*.31).x));
   vec3 norm=normalize(mix(facetN,N,.64));
   vec3 ray=refract(-V,norm,.748);
   vec2 bed=world.xz+ray.xz/max(.33,-ray.y)*depth;
   float path=depth/max(.3,-ray.y);
   float px=min(.5,footprint);
   vec2 flow=cloud(.83*bed+.08*waterTime).xy-.5;
   vec2 flow2=cloud(bed*2.7-.115*waterTime).zw-.5;
   vec2 distort=cloud(bed*4.54+flow2+.16*waterTime).xz-.5;
   vec2 lensUV=mat2(.84,-.54,.54,.84)*(bed+.68*flow+.19*flow2+.088*distort);
   vec2 guide=.009*depth*(ray.xz+L.xz);
   vec3 shafts=netLight(lensUV*1.46,px*1.27,guide*1.46);
   #if NC > 2
   vec3 second=netLight(mat2(.8,.6,-.6,.8)*(bed+.42*flow-.16*flow2+.04*distort)*3.56+.06*waterTime,px*3.56,guide*3.56);
   shafts+=second*(.24+.19*flow.x)+1.2*second*shafts;
   #endif
   float reef=(.51+.65*cloud(bed*.21).y)*(.86+.27*cloud(bed*12.).x);
   float pathScale=smoothstep(.17,.8,V.y);
   path*=1.49-.74*pathScale;
   vec3 oceanFloor=vec3(.42,.42,.24)*exp(-path*vec3(2.08,.59,.56))*reef;
   vec3 prism=vec3(.73,.71,.36)*exp(-path*vec3(.53,.27,.39))*shafts*sea.z;
   prism*=smoothstep(.04,.65,V.y)*(1.-smoothstep(.021,.088,px))*(.44+flow.x*.76)*(.23+.94*smoothstep(-.31,.27,flow2.x+flow.y));
   vec3 tropic=oceanFloor+prism+vec3(.001,.092,.218)*(1.-exp(-path*.63));
   water=mix(water,tropic*(1.-roughF)*(.49+.33*tilt+.31*film)+skyR*roughF*(.21+.53*film)*(.62+.44*brightness)+vec3(.035,.081,.149)*ribbon,coast);
 }
 water=mix(water,water*vec3(.065,.092,.146)+vec3(.006,.009,.014)*breeze+skyR*.18*film,nightMix);
 // The small facets occupy less than a pixel at a distance.
 vec3 halfSun=normalize(V+L);
 float deltaSun=1.-clamp(dot(halfSun,N),0.,1.);
 float radius=.00034+min(.014,.22*geoVar+.48*variance);
 float sparkle=exp(-deltaSun/radius)*(.0085/radius)+.033*radius/pow(radius+deltaSun,1.45);
 sparkle*=sea.w*brightness*clear*clear*smoothstep(.01,.18,nv)*smoothstep(.02,.22,dot(N,L));
 vec3 solar=mix(vec3(1.,.94,.83),vec3(.78,.84,1.)*.31,nightMix);
 // Subpixel highlights survive in clusters around the solar reflection.
 float scatter=exp(-deltaSun/(.004+.21*geoVar));
 float glitter=mix(.07,1.73,smoothstep(.39,.8,cloud(x*12.+.46*e2.xz-.74*waterTime).x));
 water+=solar*(sparkle+scatter*coast*.56*glitter*sea.w);
 water+=solar*sea.w*coast*pow(max(0.,dot(bent,L)),143.)*glitter*1.44;
 // Moving crests pick up transmitted green and a sliver of sky.
 // Keep this response independent of the whitecaps slider.
 if(rolling>0.){
   float lip=crush*smoothstep(-.18,.34,head);
   float graze=exp(-11.*abs(reflect(-V,avgN).y-.083));
   float r=rolling*(1.-nightMix)*(1.-coast);
   water*=1.-r*vec3(.37,.26,.38)*(1.-film*.45);
   water+=r*(vec3(.001,.062,.025)*lip*(.37+.63*tilt)
     +vec3(.025,.027,.029)*(.025+.14*film+1.12*ribbon+1.7*graze)*(.36+.64*brightness));
 }
 // Compressed shoulders carry fresh foam. Wind stretches older foam in
 // the lee, where only the thinner boundaries of the bubbles survive.
 if(foam>.0){
   vec2 pos=vec2(dot(wind,x),dot(across(wind),x));
   vec2 drift=pos-vec2(.81,.06)*waterTime-.48*broad;
   vec4 pocket=cloud(drift*vec2(1.6,.84));
   vec4 tear=cloud(drift*vec2(4.,2.8)+pocket.xz);
   vec4 eddy=cloud(9.*drift+tear.zw);
   vec2 foamUV=drift+.77*pocket.xy+.24*tear.yz+.077*eddy.xy+.032*cloud(21.*drift+eddy.zy).yz;
   foamUV.y*=.43;
   // In heavy seas the foam follows the moving roller and is pulled
   // along its crest. Fade the cellular lace independently of caustics.
   vec3 lines=vec3(0.);
   if(rolling<1.)lines=netLight(foamUV*6.37,footprint*1.56,vec2(0.))*(1.-rolling);
   float spray=cloud(foamUV*23.+eddy.wy).z;
   float fine=cloud(41.*drift+eddy.xz).y;
   float froth=smoothstep(.33,.79,.43*spray+.19*eddy.y+.38*fine);
   float grain=smoothstep(.25,.72,spray*.66+.34*tear.x);
   float edge=clamp(.49*lines.y+.37*grain+.83*froth,0.,1.);
   float whiteTop=smoothstep(.39,.78,head*.7+.4*crush+.36*(pocket.y-.5)+.39*(tear.x-.5));
   float wake=smoothstep(-.14,.47,curl*.59+.59*crush+.49*pocket.x+.33*tear.x-.6);
   float coverage=whiteTop*(.14+.97*edge)*(.45+.53*tilt)+wake*(.006+.37*lines.y)*(.17+.84*grain);
   float bubbles=cloud(foamUV*8.+pocket.yx).w;
   float lace=1.-smoothstep(.0,.08+.14*footprint,abs(bubbles+.21*pocket.x-.58));
   float activeFoam=smoothstep(.21,.56,.59*head+.61*crush+.23*(pocket.w-.6));
   float comb=1.-smoothstep(.0,.08+.18*footprint,abs(.19*(spray-.5)+eddy.z*.31+.77*tear.x-.55));
   coverage+=.55*wake*lace*grain+.32*wake*comb*(.34+fine);
   coverage+=activeFoam*(.17+.54*froth)*(.19+.81*tilt);
   float billow=cloud(vec2(pos.x-.87*waterTime,pos.y)*vec2(4.,2.)+.54*tear.yz).y;
   float blown=smoothstep(.15,.83,head+.32*crush+.32*(billow-.51));
   coverage+=.48*blown*storm*(.11+fine)*smoothstep(.2,.82,foam);
   coverage*=1.-.53*storm*(1.-smoothstep(.22,.74,.5+.28*head+.51*(tear.w-.51)));
   vec3 surf=mix(vec3(.71,.81,.88),vec3(.04,.065,.09),nightMix)*(.49+.51*brightness);
   // The forward-facing sheet remains green under the thin lip.
   float faceMask=.44+.45*tilt+.17*grain;
   float veil=smoothstep(.0,.49,facing+.14*grain+.26*head);
   water+=vec3(.001,.017,.007)*storm*(1.-veil)*activeFoam;
   float cut=coverage*(.49+.53*faceMask)*(.36+.77*veil);
   if(rolling>0.){
     float crestBand=smoothstep(.33,.75,head*.66+.49*crush+.23*(billow-.5)+.19*(pocket.y-.5));
     float filament=cloud(foamUV*vec2(12.,2.8)+.5*eddy.yx).z;
     float crestHit=smoothstep(-.2,.39,tilt-.36+.34*(tear.w-.5));
     float plume=crestBand*(.26+.89*crestHit)*(.11+.49*grain+.54*filament+.34*froth)*(.31+.69*veil);
     float streak=(.033+1.06*wake)*(.89*comb+.67*lace)*(.21+.99*fine)*(.12+.88*filament);
     float fan=cloud(vec2(pos.x-.95*waterTime,pos.y)*vec2(4.5,1.66)+.39*tear.yz).z;
     streak+=wake*smoothstep(.43,.84,fan)*(.25+.49*grain)*(.13+.74*comb+.44*lace);

     float broken=smoothstep(.22,.74,.61*fine+.39*eddy.x);
     cut=mix(cut,plume*(.43+.56*broken+.28*fan)+streak,rolling);
   }
   water=mix(water,surf,clamp(cut*foam*foam,0.,.97));
 }
 col=mix(col,water,wSea);
 horizon=mix(horizon,vault(normalize(vec3(direction.x,.012,direction.y))),wSea);
 fog=mix(fog,1.-exp(-dist*.00056*(.18+mist+storm*1.1+mist*mist*.81)),wSea);
}
`
const air=`
uniform float waterTime;
float hazeNoise(vec2 p){
 vec2 i=floor(p),u=fract(p);
 u=u*u*(3.-2.*u);
 vec4 d=vec4(0.,1.,113.,114.)+dot(i,vec2(1.,113.));
 vec4 a=fract(sin(d)*43758.5);
 return mix(mix(a.x,a.y,u.x),mix(a.z,a.w,u.x),u.y);
}
float sheet(vec2 q){
 mat2 spin=mat2(1.64,-1.23,1.23,1.64);
 float f=.0,g=.52;
 for(int i=0;i<5;i++){
   f+=g*hazeNoise(q);
   q=spin*q+1.71;
   g*=.49;
 }
 return f;
}
// Drift two decks at different angular speeds. Use the same light
// bearing and low cloud tint as the water, with a veil at the horizon.
vec3 cloudSky(vec3 d,vec3 sky){
 float nightSky=night(),storm=sea.y,y=max(.0,d.y);
 vec2 p=d.xz/sqrt(y*y+.005);
 p=mat2(.91,.42,-.42,.91)*p*vec2(1.39,1.16)+vec2(.022,.032)*waterTime;
 float detail=sheet(p+sheet(p*.61)*1.14);
 float leading=sheet(p*.69+detail*1.22-vec2(.014,.019)*waterTime);
 float cloud=smoothstep(.57-.38*storm,.82-.21*storm,.54*detail+.54*leading);
 float edge=sheet(p+normalize(lamp().xz)*.18);
 float silver=clamp(.52+1.75*(detail-edge),.06,1.);
 float sunlit=pow(max(0.,dot(lamp(),d)),6.);
 vec3 dim=mix(vec3(.33,.48,.68),vec3(.014,.024,.041),storm);
 vec3 lit=mix(vec3(1.25,1.28,1.34),vec3(.32,.43,.48),storm);
 vec3 scattering=mix(dim,lit,silver)*(.91+.72*sunlit);
 scattering*=mix(vec3(1.),vec3(.029,.039,.068),nightSky);
 float lowHaze=exp(-y*(12.-min(7.,mist*1.5)));
 vec3 bank=mix(sky,scattering,cloud*(1.-lowHaze)*(.84+.15*storm));
 vec3 mistTint=vault(normalize(vec3(d.x,.012,d.z)));
 return mix(bank,mistTint,.67*lowHaze*smoothstep(.4,4.2,mist));
}
`

export function installWater(ocean:HybridOcean,settingSun=new T.Vector4(0,0,0,0)){
 const sea=new T.Vector4(1,0,1,-1)
 const [surface,sky]=ocean.object.children as T.Mesh<T.BufferGeometry,T.ShaderMaterial>[]
 const a=surface.material,b=sky.material
 a.uniforms.sea=b.uniforms.sea={value:sea}
 a.uniforms.settingSun=b.uniforms.settingSun={value:settingSun}
 b.uniforms.waterTime=a.uniforms.waterTime
 const insert=(s:string,key:string,v:string)=>{
   if(s.split(key).length!==2)throw Error('Missing sea anchor '+key)
   return s.replace(key,()=>v)
 }
 // A crossed train of deep-water swells carries the silhouette past the
 // short-wave cutoff. The transition begins beyond all boat positions.
 const surfacePoint='world=vec3(rest.x,0.,rest.y)+displacement;'
 a.vertexShader='uniform vec4 settingSun;\ncentroid out vec2 seaSlope;\n'+insert(a.vertexShader,surfacePoint,`
   seaSlope=vec2(0.);
   if(settingSun.w>0. && distance>17. && distance<320.){
     vec2 q=vec2(dot(rest,wind),dot(rest,across(wind)));
     vec3 kx=vec3(.118,.15,.25),kz=vec3(-.053,.091,-.125);
     vec3 k=vec3(.129,.175,.28);
     vec3 phaseLong=kx*q.x+kz*q.y-sqrt(9.81*k)*waterTime;
     vec3 resolved=1.-smoothstep(.85,2.25,k*spacing);
     float reach=smoothstep(17.,76.,distance);
     vec3 heights=vec3(.76,.57,.34)*resolved*reach;
     displacement.y+=dot(heights,sin(phaseLong));
     seaSlope=dot(heights*kx,cos(phaseLong))*wind+dot(heights*kz,cos(phaseLong))*across(wind);
   }
   `+surfacePoint)
 a.fragmentShader='centroid in vec2 seaSlope;\n'+a.fragmentShader
 a.fragmentShader=insert(a.fragmentShader,'void main(){',lighting+lens+'\nvoid main(){')
 a.fragmentShader=insert(a.fragmentShader,'float rim=(1.-smoothstep(.00045',response+'\nfloat rim=(1.-smoothstep(.00045')
 b.fragmentShader=insert(b.fragmentShader,'void main(){',lighting+air+'\nvoid main(){')
 b.fragmentShader=insert(b.fragmentShader,'finishColor(c+direct*(disk*180.+1.9*exp(-65.*length(d-sun))));',`
 vec3 ordinary;
 if(settingSun.w>0.){
   // Measure the limb in view rays so the real horizon and wave crests
   // occlude it as the camera moves. Keep a soft edge at either quality.
   float r=solarDistance(d);
   float aa=max(.014,.95*fwidth(r));
   float limb=1.-smoothstep(1.-aa,1.+aa,r);
   float altitude=d.y/settingSun.w;
   float heat=smoothstep(-.1,1.1,altitude);
   vec3 ember=mix(vec3(7.7,.052,.11),vec3(14.5,.87,.13),heat);
   ember*=1.-.11*pow(min(1.,r),6.);
   vec3 halo=vec3(2.4,.067,.019)*(.76*exp(-1.2*r*r)+.46*exp(-9.*abs(r-1.)));
   // Thin sea haze softens the lowest sliver and merges it with the reflection.
   float haze=.31*exp(-10.*max(0.,altitude));
   ordinary=mix(c+halo,ember,limb*(1.-haze));
 }else ordinary=c+direct*(disk*180.+1.9*exp(-65.*length(d-sun)));
 float gap=length(d-lamp());
 vec3 beam=mix(vec3(6.,5.,4.),vec3(.59,.79,1.),night());
 vec3 clouds=vault(d)+beam*pow(1.-sea.y,3.)*(exp(-44.*gap)+5.*(1.-smoothstep(.006,.0075,gap)));
 finishColor(mix(ordinary,cloudSky(d,clouds),weight()));`)
 return sea
}
