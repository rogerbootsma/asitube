import * as T from 'three'
import {later,pattern} from './later'
import {image} from '../files'
const globalDeck='clouds.avif'
const regimeMap='regimes.avif'

// Longitude and latitude added before reading the global cloud image, in
// degrees. Zero keeps the weather where the satellite saw it. The summer
// Mediterranean, Red Sea and Perth were almost cloudless in that composite,
// so those three borrow a system from the same latitude band elsewhere.
export const fronts:Record<string,[number,number]>={
  med:[-54,1],alps:[-31,2],cuba:[4,-8],japan:[-10,0],red:[-70,3],india:[-3,-3],africa:[-61,0],australia:[-41,1],
  north:[36,-3]
}

// Tropical cyclones at fixed places: longitude, latitude, radius in degrees
// and spin (+1 turns counterclockwise, as storms do north of the equator).
// The scene is always in northern summer, so only the north has a season.
// Remove an entry for calm water, or add one for another region.
export const storms:Record<string,[number,number,number,number]>={
  cuba:[-69.4,26.4,7.,1],japan:[147.,34.6,6.8,1]
}

// Upload the decoded images straight to the GPU. There is no canvas
// readback, so the main thread never touches the eight million pixels.
async function upload(src:string,uniform:{value:T.Texture},single:boolean){
  const t=new T.Texture(await image(src))
  t.flipY=false
  if(single)t.format=T.RedFormat
  t.wrapS=T.RepeatWrapping
  t.minFilter=T.LinearMipmapLinearFilter
  t.anisotropy=4
  t.needsUpdate=true
  uniform.value.dispose()
  uniform.value=t
}
export async function loadDeck(deck:{value:T.Texture},regimes:{value:T.Texture}){
  await Promise.all([upload(globalDeck,deck,true),upload(regimeMap,regimes,false)])
}

// Shapes that plain noise cannot make. One wrapping tile, 530 km across.
// R closed cells: bright domes parted by thin cracks, a stratocumulus deck.
// G open cells: rings of cloud around clear centres, behind cold fronts.
// B rows: cloud streets and mountain-wave ripples, breaking up in patches.
// A towers: scattered thunderstorm heads with cauliflower lobes.
const formations=pattern('formations',()=>{
  const side=512,mask=side-1,area=side*side,data=new Uint8ClampedArray(area*4)
  let seed=90823
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // Smooth wrapping noise, used to bend and break the regular patterns.
  // Each field is filled once, row by row, then read like a table.
  function soft(n:number){
    const grid=Float32Array.from({length:n*n},rand),out=new Float32Array(area)
    const lo=new Int32Array(side),hi=new Int32Array(side),mix=new Float32Array(side)
    for(let i=0;i<side;i++){
      const a=i*n/side,f=a-Math.floor(a)
      lo[i]=Math.floor(a);hi[i]=(lo[i]+1)%n;mix[i]=f*f*(3-2*f)
    }
    for(let y=0,i=0;y<side;y++){
      const a=lo[y]*n,b=hi[y]*n,v=mix[y]
      for(let x=0;x<side;x++,i++){
        const p=lo[x],q=hi[x],u=mix[x]
        out[i]=(grid[a+p]*(1-u)+grid[a+q]*u)*(1-v)+(grid[b+p]*(1-u)+grid[b+q]*u)*v
      }
    }
    return out
  }
  // Distances to the nearest and second nearest of a jittered set of points.
  let near=0,next=0
  function cells(n:number){
    const pts=Float32Array.from({length:n*n*2},()=>.12+.76*rand()),scale=n/side
    return (x:number,y:number)=>{
      const a=x*scale,b=y*scale,i=Math.floor(a),j=Math.floor(b)
      near=next=81
      for(let q=j-1;q<=j+1;q++){
        const row=((q%n+n)%n)*n
        for(let p=i-1;p<=i+1;p++){
          const k=(row+(p%n+n)%n)*2,dx=p+pts[k]-a,dy=q+pts[k+1]-b,d=dx*dx+dy*dy
          if(d<near){next=near;near=d}else if(d<next)next=d
        }
      }
      near=Math.sqrt(near);next=Math.sqrt(next)
    }
  }
  const step=(a:number,b:number,x:number)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)}
  const closed=cells(27),open=cells(18),bendX=soft(7),bendY=soft(6),fray=soft(31),grit=soft(73),patch=soft(5),drift=soft(9)
  const tower=new Float32Array(area)
  for(let k=0;k<120;k++){
    const cx=rand()*side,cy=rand()*side,size=5+34*rand()**3.2
    for(let m=0;m<26;m++){
      const spread=Math.sqrt(m/26)*size,angle=m*2.4+rand(),x0=cx+spread*Math.cos(angle),y0=cy+spread*Math.sin(angle)
      const r=size*(.55-.36*m/26)*(.55+.8*rand()),peak=(1-.6*m/26)*(.55+.45*Math.min(1,size/18))*(.75+.25*rand())
      for(let y=Math.ceil(y0-r);y<=y0+r;y++)for(let x=Math.ceil(x0-r);x<=x0+r;x++){
        const t=1-((x-x0)**2+(y-y0)**2)/(r*r)
        if(t<=0)continue
        const i=(y&mask)*side+(x&mask),h=peak*Math.sqrt(t)
        if(h>tower[i])tower[i]=h
      }
    }
  }
  for(let y=0,i=0;y<side;y++)for(let x=0;x<side;x++,i++){
    // The mirrored index gives a second, unrelated reading of each field.
    const j=x*side+y
    const wx=x+34*(bendX[i]-.5)+15*(fray[i]-.5)+7*(grit[i]-.5),wy=y+34*(bendY[i]-.5)+15*(fray[j]-.5)+7*(grit[j]-.5)
    closed(wx,wy)
    data[i*4]=255*Math.sqrt(step(-.06,.62,next-near))*(1-.38*near)*(.72+.4*bendY[j])
    open(wx,wy)
    data[i*4+1]=255*(1-step(0,.26+.42*fray[i],next-near))*(.25+1.1*fray[j])*(.6+.6*grit[i])*step(.12,.6,patch[j]+.12)
    const phase=y*Math.PI*2*34/side+5.2*(bendX[i]-.5)+3*(drift[i]-.5)
    data[i*4+2]=127.5+127.5*Math.sin(phase)*step(.28,.66,patch[i])
    data[i*4+3]=255*tower[i]
  }
  return new Uint8Array(data.buffer)
})
export function formationTile(){
  const t=later(formations,512,512)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.minFilter=T.LinearMipmapLinearFilter
  t.magFilter=T.LinearFilter
  t.anisotropy=4
  t.generateMipmaps=true
  return t
}

// One wrapping tile replaces every multi-octave noise loop in the old shader.
// R soft fractal noise, G overlapping cumulus domes, B ridges, A second noise.
// The mip chain filters fine octaves with distance, so nothing shimmers.
const details=pattern('details',()=>{
  const side=512,mask=side-1,area=side*side
  let seed=53971
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function octaves(base:number,count:number,fold:boolean){
    const out=new Float32Array(area)
    let amp=1
    for(let o=0,n=base;o<count;o++,n*=2,amp*=.54){
      const grid=Float32Array.from({length:n*n},rand)
      const lo=new Int32Array(side),hi=new Int32Array(side),mix=new Float32Array(side)
      for(let i=0;i<side;i++){
        const a=i*n/side,f=a-Math.floor(a)
        lo[i]=Math.floor(a);hi[i]=(lo[i]+1)%n;mix[i]=f*f*f*(f*(f*6-15)+10)
      }
      for(let y=0,i=0;y<side;y++){
        const a=lo[y]*n,b=hi[y]*n,v=mix[y]
        for(let x=0;x<side;x++,i++){
          const p=lo[x],q=hi[x],u=mix[x]
          const s=(grid[a+p]*(1-u)+grid[a+q]*u)*(1-v)+(grid[b+p]*(1-u)+grid[b+q]*u)*v
          out[i]+=amp*(fold?1-Math.abs(2*s-1):s)
        }
      }
    }
    return out
  }
  const domes=new Float32Array(area)
  for(const [count,size,weight] of [[520,30,1],[2300,13,.62],[9000,6,.36]]){
    const sheet=new Float32Array(area)
    for(let k=0;k<count;k++){
      const radius=size*(.45+.75*rand()),cx=rand()*side,cy=rand()*side,peak=.5+.5*rand(),inv=1/(radius*radius)
      for(let y=Math.ceil(cy-radius);y<=cy+radius;y++)for(let x=Math.ceil(cx-radius);x<=cx+radius;x++){
        const t=1-((x-cx)**2+(y-cy)**2)*inv
        if(t<=0)continue
        const i=(y&mask)*side+(x&mask),h=peak*Math.sqrt(t)
        if(h>sheet[i])sheet[i]=h
      }
    }
    for(let i=0;i<area;i++)domes[i]+=weight*sheet[i]
  }
  // Centre every channel on one half with a known spread, so the shader can
  // treat the lowest mip as neutral instead of brightening with distance.
  const data=new Uint8Array(area*4)
  ;[octaves(8,6,false),domes,octaves(6,6,true),octaves(5,6,false)].forEach((field,c)=>{
    let mean=0,square=0
    for(const v of field){mean+=v;square+=v*v}
    mean/=area
    const gain=255*.17/Math.sqrt(square/area-mean*mean)
    for(let i=0;i<area;i++)data[i*4+c]=Math.max(0,Math.min(255,127.5+(field[i]-mean)*gain))
  })
  return data
})
export function detailTile(){
  const t=later(details,512,512)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.minFilter=T.LinearMipmapLinearFilter
  t.magFilter=T.LinearFilter
  t.anisotropy=4
  t.generateMipmaps=true
  return t
}

// Large systems come from the NASA image. A second small map, derived from
// it, says which kind of weather each place has, and every kind has its own
// structure, height and light:
//   marine cells  low flat honeycomb decks, opening into rings where thin
//   convection    tall towers under smooth ice anvils
//   fronts        deep layered cloud with wave ripples
//   elsewhere     fair-weather cumulus lined up in streets, broken decks
//   cyclones      eye, eyewall, spiral rain bands and an ice outflow
// Six samples between 13 and 1 km integrate the deck with real parallax,
// then two samples towards the sun shade it.
export const cloudField=`
uniform sampler2D deck,regimes,forms;
uniform vec2 front;
uniform vec4 storm;
const float RE=6371.;
struct Air{vec2 ll,p;vec3 e,nn;float cosLat;vec4 warp;vec3 kind;float mean,peak,gale;};
vec2 deckUV(vec2 ll,float cosLat){
  return atlas(ll+front-windTravel*vec2(.0725/cosLat,.0725));
}
// Position in the storm's own frame, one at the rim. It wanders slowly
// instead of leaving with the wind, so the region keeps its landmark.
vec2 stormPlace(vec2 ll){
  vec2 v=ll-storm.xy-.012*sin(windTravel.x*vec2(.31,.23));
  return v*vec2(cos(storm.y),1.)/storm.z;
}
// Cloud amount (x) and the rotated noise coordinate (yz) inside a cyclone.
vec3 cyclone(vec2 v,vec4 warp){
  float r=length(v)+1e-4;
  v+=(warp.ra-.5)*.10*smoothstep(.05,.5,r);
  r=length(v)+1e-4;
  float wind=storm.w*(2.05*log(r+.035)-windTravel.x*1.7);
  float cs=cos(wind),sn=sin(wind);
  // Combed along the spiral, so noise stretches into curved filaments.
  vec2 q=mat2(cs,sn,-sn,cs)*v;
  float angle=atan(q.y,q.x);
  float arms=.5+.5*cos(2.*angle+1.1*sin(angle)+3.*(warp.g-.5));
  float fine=.5+.5*cos(5.*angle+2.2*warp.b+9.*r);
  float core=1.-smoothstep(.16,.40,r+.10*(warp.a-.5));
  float bands=mix(.16,1.,smoothstep(.30,.92,arms*.74+fine*.34))*(1.-smoothstep(.50,1.,r));
  float amount=max(core*.74,bands*.70);
  // A thin clear moat, the bright eyewall and the eye itself.
  amount+=.30*exp(-sq((r-.078)/.030));
  amount*=smoothstep(.030,.058,r);
  // Five whole tiles around the circle once doubled, so there is no seam.
  return vec3(amount,vec2(angle*.397887,log(r+.035)*1.25));
}
// Shape of the deck at a displacement (planet radii) from the reference point.
float shape(Air a,vec3 delta,float blur){
  vec2 move=vec2(dot(delta,a.e),dot(delta,a.nn));
  vec2 ll=a.ll+move*vec2(1./a.cosLat,1.);
  vec2 p=a.p+vec2(delta.x,dot(delta,north));
  vec2 w=a.warp.ra-.5;
  float c=textureGrad(deck,deckUV(ll,a.cosLat)+w*vec2(.0021,.0034),gradLL[0]*.15915*blur,gradLL[1]*.3183*blur).r;
  vec2 uv=(p-windTravel*.0651)*31.+w*.16;
  vec4 d=textureGrad(detail,uv,gradP[0]*31.*blur,gradP[1]*31.*blur);
  vec4 f=textureGrad(detail,turn*uv*3.83+.31*d.ra,gradP[0]*118.7*blur,gradP[1]*118.7*blur);
  float crisp=.26*(f.g-.5)+.24*(f.b-.5);
  float extra=.42*(opacity-.78);
  float result=0.;
  if(a.gale<1.){
    vec4 g=textureGrad(forms,turn*(p-windTravel*.0690)*12.+w*.07+(d.ra-.5)*.030,gradP[0]*12.*blur,gradP[1]*12.*blur);
    float room=smoothstep(.01,.26,c)*(1.-.45*smoothstep(.40,.85,c));
    float some=smoothstep(.02,.16,c);
    // Broken cumulus. Thin areas gather into rows along the wind.
    float street=(1.-smoothstep(.10,.34,a.mean))*smoothstep(.015,.10,a.mean+.4*c);
    float loose=c*1.22+(.34*(d.g-.5)+.46*(d.r-.5)+.38*(d.b-.5)+crisp)*room*1.12;
    loose+=street*(.60*smoothstep(.52,.88,.62*d.g+.22*g.b+.34*f.g)-.03);
    float rest=max(0.,1.-dot(a.kind,vec3(1.)));
    result=loose*rest;
    if(a.kind.r>.01){
      // Marine deck. Closed honeycomb where thick, open rings where thin.
      float full=mix(.0,.60,smoothstep(.06,.46,c))+.42*(g.r-.58)+.95*crisp+.34*(d.r-.5)+.20*(d.g-.5);
      float rings=c*.95+.80*(g.g-.20)+1.05*crisp+.44*(d.g-.5)+.16*(d.r-.5);
      float solid=smoothstep(.15,.33,a.mean+.10*(a.warp.g-.5));
      result+=a.kind.r*(mix(rings,full,solid)-.35*(1.-smoothstep(.015,.11,c+.5*a.mean)));
    }
    if(a.kind.g>.01)
      result+=a.kind.g*(c*1.02+.74*(g.a-.30)*smoothstep(.04,.40,c)+.34*(d.g-.5)*room+.36*(d.r-.5)*room+crisp*room*1.5);
    if(a.kind.b>.01)
      result+=a.kind.b*(c*1.06+.55*(a.warp.g-.5)*some+some*(.44*(d.r-.5)+.42*(d.b-.5)+.17*(g.b-.5)+1.15*crisp));
    result+=extra*some;
  }
  if(a.gale>0.){
    vec2 v=stormPlace(ll);
    vec3 y=cyclone(v,a.warp);
    float foot=length(gradLL[0])+length(gradLL[1]);
    float level=clamp(log2(foot/storm.z*512.*1.7*blur/max(.12,length(v))),0.,7.);
    vec4 s=textureLod(detail,y.yz*vec2(2.,2.6),level);
    float gust=.46*(s.r-.5)+.62*(s.b-.5)+.40*(s.g-.5)+.9*crisp;
    float turning=y.x*1.04+gust*smoothstep(.02,.4,y.x)*.92+extra*y.x*.6;
    result=mix(result,turning,a.gale);
  }
  return result;
}
float thickness(float s){return smoothstep(.03,.80,s)*(.10+2.5*s*s);}
// Height of the cloud top in kilometres. The span depends on the regime.
float topOf(Air a,float s){return 1.1+a.peak*smoothstep(.26,1.12,s);}
Air airAt(vec3 n,vec2 ll){
  Air a;
  a.ll=ll;a.p=ground(n);
  a.e=normalize(cross(pole,n));a.nn=cross(n,a.e);
  a.cosLat=max(.2,cos(ll.y));
  a.warp=textureGrad(detail,(a.p-windTravel*.0725)*6.1,gradP[0]*6.1,gradP[1]*6.1);
  vec2 uv=deckUV(ll,a.cosLat);
  a.kind=textureLod(regimes,uv+(a.warp.gb-.5)*.012,0.).rgb;
  // Marine decks stop at the coast. Heated ground breaks them into cumulus.
  if(mapped>.5)a.kind.r*=1.-.94*isLand(textureLod(relief,projectMap(ll+(a.warp.gb-.5)*.02),3.).a);
  a.kind*=.90/max(1.,dot(a.kind,vec3(1.)));
  a.mean=textureLod(deck,uv,4.).r;
  a.peak=dot(a.kind,vec3(1.7,14.5,8.))+5.2*max(0.,1.-dot(a.kind,vec3(1.)));
  a.gale=0.;
  if(storm.z>0.){
    a.gale=1.-smoothstep(.62,1.12,length(stormPlace(ll))+.16*(a.warp.r-.5));
    a.peak=mix(a.peak,13.5,a.gale);
  }
  return a;
}
// Fraction of direct sunlight reaching the ground. Two levels of the same
// moving field, displaced along the true solar ray over the curved shell.
float groundShade(Air a,vec3 n,float mu){
  if(opacity<=0.||mu<=.0)return 1.;
  vec3 slant=sun-n*mu;
  float depth=0.;
  for(int i=0;i<2;i++){
    float km=i==0?1.9:8.5;
    if(i==1&&a.peak<6.)break;
    float h=km/RE,t=h*(2.+h)/(mu+sqrt(mu*mu+h*(2.+h)));
    float s=shape(a,slant*t,1.7);
    depth+=thickness(s)*(i==0?1.:smoothstep(-1.5,2.5,topOf(a,s)-km));
  }
  return exp(-depth*1.35*smoothstep(0.,.35,opacity));
}
vec4 cloudLayer(vec3 d,float b,float disc,out float lift){
  lift=0.;
  float rm=1.+5.5/RE,span=disc+rm*rm;
  if(opacity<=0.||b<=0.||span<=0.)return vec4(0.);
  float tm=b-sqrt(span);
  vec3 n=normalize(R*up+tm*d);
  vec2 ll=coordinatesAt(n);
  float c0=max(.2,cos(ll.y));
  float near=textureLod(deck,deckUV(ll,c0),3.).r;
  if(near<.012&&(storm.z<=0.||length(stormPlace(ll))>1.25))return vec4(0.);
  Air a=airAt(n,ll);
  float mu=max(.045,-dot(n,d));
  float clear=1.,sumS=0.,sumL=0.,total=0.;
  vec3 where=vec3(0.);
  float km=12.6,gap=1.;
  // Ice filaments, combed along the upper wind over the edges of systems.
  // They slide faster than the deck below and cast no hard shadow.
  vec2 comb=turn*(a.p-windTravel*.110);
  comb.y+=.010*(a.warp.r-.5);
  float moist=smoothstep(.02,.30,textureLod(deck,deckUV(ll,c0)+vec2(.006,-.004),4.).r);
  float fibre=textureGrad(detail,comb*vec2(5.,31.),gradP[0]*17.,gradP[1]*17.).b;
  float veil=moist*smoothstep(.40,.92,fibre*.62+a.warp.g*.5)*mix(.42,.14,a.kind.r)*smoothstep(.012,.085,near);
  if(a.kind.g>.02){
    // Anvils: the towers' tops, smeared downwind and frayed at the rim.
    vec2 tip=turn*(a.p-windTravel*.0690)*12.+(a.warp.ra-.5)*.05-vec2(.050,.018);
    float head=textureGrad(forms,tip,gradP[0]*12.+vec2(.030,0.),gradP[1]*12.+vec2(0.,.022)).a;
    float sheet=smoothstep(.20,.62,head*.92+.42*(fibre-.5))*smoothstep(.10,.42,near);
    veil=max(veil,sheet*a.kind.g*.74);
  }
  if(a.gale>0.){
    // High outflow spreads from the core and turns the other way.
    vec2 v=stormPlace(ll);
    float r=length(v)+1e-4,angle=atan(v.y,v.x)-storm.w*(.9*log(r+.05)-windTravel.x*.5);
    float plume=textureLod(detail,vec2(angle*.955,r*.7),clamp(log2((length(gradLL[0])+length(gradLL[1]))/storm.z*400.),0.,6.)).b;
    float cap=smoothstep(.06,.16,r)*(1.-smoothstep(.34,1.02,r+.5*(plume-.5)));
    veil=mix(veil,cap*(.06+.46*smoothstep(.42,.85,plume)),a.gale);
  }
  veil*=smoothstep(.0,.5,opacity+.12);
  for(int i=0;i<6;i++){
    float r=1.+km/RE,q=disc+r*r;
    // Skip levels that this kind of cloud never reaches.
    if(q>0.&&km<a.peak+3.2){
      vec3 delta=(b-sqrt(q)-tm)*d;
      float s=shape(a,delta,1.);
      float full=smoothstep(-2.1,1.1,topOf(a,s)-km);
      float alpha=1.-exp(-thickness(s)*full*min(3.2,.62+.20*gap/mu));
      float w=clear*alpha;
      sumS+=w*s;sumL+=w*min(km,topOf(a,s));where+=w*delta;total+=w;
      clear*=1.-alpha;
      if(clear<.03)break;
    }
    gap=km*.30+.35;
    km-=gap;
  }
  if(total+veil<.004)return vec4(0.);
  sumS=mix(.32,sumS/max(total,1e-4),step(1e-4,total));
  sumL=mix(9.,sumL/max(total,1e-4),step(1e-4,total));
  where/=max(total,1e-4);
  lift=mix(sumL,12.,veil*(1.-total));
  float cosine=dot(n,sun);
  vec3 slant=sun-n*cosine;
  // Neighbours nearer the sun: one for the texture of the tops, one for the
  // long shadow a tall system throws over the lower deck. Low decks have
  // finer texture, so they look closer by.
  float reach=mix(5.5,3.4,a.kind.r*(1.-a.gale));
  float s1=shape(a,where+slant*(reach/RE),1.),s2=s1;
  if(a.peak>4.)s2=shape(a,where+slant*(19./RE),1.4);
  float relief=sumS-s1;
  float umbra=smoothstep(-.4,5.,topOf(a,s1)-sumL-reach*max(0.,cosine))*.45
             +smoothstep(0.,6.,topOf(a,s2)-sumL-19.*max(0.,cosine))*.55;
  float key=clamp(.80+mix(mix(2.1,1.35,a.kind.r),3.3,a.gale)*relief+.22*(sumS-.6),.16,1.18)*(1.-.62*umbra);
  // Close to sunset the tallest tops throw shadows across whole decks.
  if(cosine<.30&&cosine>-.08){
    float s3=shape(a,where+slant*(58./RE),2.4);
    float rise=smoothstep(.0,7.,topOf(a,s3)-sumL-58.*max(0.,cosine));
    key*=1.-.55*rise*(1.-smoothstep(.14,.30,cosine));
  }
  vec3 beam=sunbeam(sumL,cosine)*smoothstep(-.10,.17,cosine);
  vec3 ambient=mix(skylight(cosine)*vec3(.62,.50,.42),vec3(.24,.315,.43),smoothstep(.0,.22,cosine))*(.80+.28*smoothstep(.2,1.,sumS));
  vec3 col=ambient+vec3(.80,.785,.765)*beam*key;
  // Translucent edges scatter light forward when the sun is behind them.
  float forward=pow(sat(dot(d,sun)),7.);
  col+=vec3(.62,.44,.26)*beam*forward*clear*1.5;
  float night=1.-smoothstep(-.19,.015,cosine);
  if(night>.001){
    col+=vec3(.040,.056,.088)*night*(.22+1.35*key*smoothstep(.2,1.,sumS));
    if(lamps*mapped>.5){
      // Towns under cloud show as soft round glows, brightest where thin.
      vec2 place=projectMap(ll);
      float spot=textureLod(lights,place,2.5).r,source=textureLod(lights,place,4.2).r;
      float leak=.62*smoothstep(.02,.62,source)+1.05*spot*spot;
      col+=mix(vec3(1.,.58,.30),vec3(.86,.88,.96),smoothstep(.45,.75,tone.x))*night*leak*(.42+.40*key+.35*clear);
    }
    // Rare lightning inside deep convection. It needs the drift clock, so
    // paused, reduced-motion and still views never flash.
    if(windTravel.x>0.&&sumL>8.2){
      vec2 site=(a.p-windTravel*.0725)*58.+.5*(a.warp.gb-.5);
      // Every cell keeps its own time, so storms never blink in unison.
      float beat=windTravel.x*690.+textureLod(lattice,(floor(site)+.5)/512.,0.).a;
      vec4 dice=textureLod(lattice,(floor(site)+vec2(37.,91.)*floor(beat)+.5)/512.,0.);
      vec2 off=fract(site)-.3-.4*dice.xy;
      float strike=step(.986,dice.z)*exp(-7.*fract(beat))*exp(-22.*dot(off,off));
      col+=vec3(.55,.62,.82)*strike*night*(.3+sumS);
    }
  }
  vec3 excess=max(vec3(0.),col-.80);
  col-=excess*excess/(excess+.21);
  // Lay the ice over the deck and return one premixed result.
  float cover=1.-clear,all=1.-(1.-cover)*(1.-veil);
  vec3 ice=ambient*1.05+vec3(.66,.67,.68)*beam*(1.+.6*forward);
  col=mix(col,ice,veil*(1.-.75*cover)/max(all,.001));
  return vec4(col,all*smoothstep(0.,.35,opacity));
}
`
