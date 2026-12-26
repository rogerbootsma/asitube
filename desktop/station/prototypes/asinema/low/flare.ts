import * as T from 'three'

// The flare of the sun in a lens, worked out from the lens itself.
//
// Ghosts: a little light bounces back and forth between two glass surfaces and
// lands on the film as an image of the aperture. Every pair of surfaces gives one.
// Close to the axis all of this is linear, so one matrix per pair tells where the
// ghost lies and how large it is (Lee and Eisemann, "Practical Real-Time
// Lens-Flare Rendering", 2013). Colours come from the coating of each surface.
//
// Star: light bends at the edges of the aperture blades. The pattern far away is
// the Fourier transform of the opening, which has a closed form for a polygon.
//
// What hides the sun: a tiny picture of just the solar disc, 48 pixels wide, with
// every solid mesh of the scene drawn in black. Whatever is added to the scene
// later takes part by itself; only see-through materials let the sun pass.

export const flares=['off','photo','cinema','wide','seventies','eye'] as const
export type FlareName=typeof flares[number]

// Lenses as published: radius of curvature, distance to the next surface,
// refractive index behind the surface, diameter. A radius of 0 is the aperture.
type Glass=[number,number,number,number][]
const gauss:Glass=[[29.475,3.76,1.67,25.2],[84.83,.12,1,25.2],[19.275,4.025,1.67,23],[40.77,3.275,1.699,23],[12.75,5.705,1,18],[0,4.5,1,17.1],[-14.495,1.18,1.603,17],[40.77,6.065,1.658,20],[-20.385,.19,1,20],[437.065,3.22,1.717,20],[-39.73,5,1,20]]
const wideAngle:Glass=[[35.98738,1.21638,1.54,23.716],[11.69718,9.9957,1,17.996],[13.08714,5.12622,1.772,12.364],[-22.63294,1.76924,1.617,9.812],[71.05802,.8184,1,9.152],[0,2.27766,1,8.756],[-9.58584,2.43254,1.617,8.184],[-11.28864,.11506,1,9.152],[-166.7765,3.09606,1.713,10.648],[-7.5911,1.32682,1.805,11.44],[-16.7662,3.98068,1,12.276],[-7.70286,1.21638,1.617,13.42],[-11.97328,26,1,17.996]]

type Style={glass:Glass;stop:number;zoom:number;blades:number;round:number;coat:number[];coated:number;ghosts:number;level:number;star:number;starSize:number;turn:number;rough:number;glow:T.Vector4;tint:T.Vector3;veil:number;streak:number;squeeze:number;ring:number;dust:number}
const v3=(a:number,b:number,c:number)=>new T.Vector3(a,b,c),v4=(a:number,b:number,c:number,d:number)=>new T.Vector4(a,b,c,d)
// coat: wavelengths in nm at which the coatings work best, one surface after the
// other. coated: share of the reflection that they leave. glow: strength and
// width of the bright core, strength and width of the wide glow.
const styles:Record<Exclude<FlareName,'off'>,Style>={
  // A modern camera at f/16 behind the window of a space station.
  photo:{glass:wideAngle,stop:.42,zoom:.62,blades:9,round:.10,coat:[520,610,470,560,640,500,590,450,660,530,600,480],coated:.30,ghosts:.24,level:.56,star:1,starSize:.95,turn:.21,rough:.050,glow:v4(3.2,.030,.20,.20),tint:v3(1,.985,1.02),veil:.010,streak:0,squeeze:1,ring:0,dust:.5},
  // A cinema lens, wide open enough for soft ghosts in a long chain.
  cinema:{glass:gauss,stop:.62,zoom:1.0,blades:8,round:.30,coat:[590,470,640,520,450,560,610,490,660,540],coated:.45,ghosts:.20,level:.58,star:1.15,starSize:.80,turn:.39,rough:.012,glow:v4(2.8,.027,.26,.22),tint:v3(1,.97,.93),veil:.022,streak:.10,squeeze:1,ring:.12,dust:.25},
  // An anamorphic lens draws oval ghosts and one long blue line.
  wide:{glass:wideAngle,stop:.70,zoom:.62,blades:11,round:.62,coat:[640,600,670,580,650,690,620,560,660,630,600,680],coated:.55,ghosts:.46,level:.55,star:.22,starSize:.60,turn:.1,rough:.01,glow:v4(2.8,.026,.22,.20),tint:v3(.93,.98,1.06),veil:.016,streak:1,squeeze:.52,ring:0,dust:.1},
  // Glass of the seventies: one thin coat, much stray light, warm colours.
  seventies:{glass:gauss,stop:.80,zoom:1.15,blades:6,round:.05,coat:[430,470,410,700,450,480,720,430,460,690],coated:.95,ghosts:.20,level:.50,star:.8,starSize:.85,turn:.52,rough:.006,glow:v4(2.8,.032,.40,.34),tint:v3(1.06,.93,.76),veil:.050,streak:0,squeeze:1,ring:.62,dust:.35},
  // The human eye has no blades. Fibres and specks in its lens draw fine needles.
  eye:{glass:gauss,stop:1,zoom:1,blades:40,round:1,coat:[550],coated:0,ghosts:0,level:1,star:1,starSize:.66,turn:0,rough:.030,glow:v4(3.0,.022,.30,.13),tint:v3(1,.98,.95),veil:.012,streak:0,squeeze:1,ring:.30,dust:0}
}

type Ray=[number,number]
// Follows a ray close to the axis through the lens. first, second: surfaces that
// throw it back. Returns height and slope at the aperture and on the film.
function trace(glass:Glass,n:number[],back:number,ray:Ray,first=-1,second=-1){
  let [y,u]=ray,stop:Ray=[0,0]
  const before=(k:number)=>k?n[k-1]:1
  const go=(from:number,to:number)=>{
    for(let k=from;k<to;k++){
      const [r,d]=glass[k]
      if(!r)stop=[y,u]
      else u=(before(k)*u-(n[k]-before(k))*y/r)/n[k]
      if(k<glass.length-1)y+=u*d
    }
  }
  if(first<0)go(0,glass.length)
  else{
    go(0,first)
    u+=2*y/glass[first][0]
    for(let k=first-1;k>second;k--){
      y+=u*glass[k][1]
      const r=glass[k][0]
      if(r)u=(n[k]*u+(before(k)-n[k])*y/r)/before(k)
    }
    y+=u*glass[second][1]
    u-=2*y/glass[second][0]
    y+=u*glass[second][1]
    go(second+1,glass.length)
  }
  return {stop,film:[y+u*back,u] as Ray}
}
// Share of the light that a surface with a quarter-wave coat for wave0 returns.
function mirror(a:number,b:number,wave:number,wave0:number,left:number){
  if(a>1&&b>1)return ((a-b)/(a+b))**2 // cemented
  const c=Math.max(1.38,Math.sqrt(a*b)),p=(a-c)/(a+c),q=(c-b)/(c+b),turn=2*p*q*Math.cos(Math.PI*wave0/wave)
  return left*(p*p+q*q+turn)/(1+p*p*q*q+turn)
}
// All ghosts of a lens, brightest first: per colour the place and size of the
// image of the front opening and of the aperture, in units of the view.
function ghostsOf(s:Style){
  const waves=[615,540,460],shift=[-.42,0,.62],g=s.glass,stopAt=g.findIndex(k=>!k[0]),out:{place:number[];size:number[];aPlace:number[];aSize:number[];colour:number[];power:number}[]=[]
  const index=shift.map(k=>g.map(([,,n])=>n>1?n+k*(n-1)/Math.min(64,Math.max(25,64-(n-1.5)*110)):1))
  // Focus at infinity for green light.
  const [y1,u1]=trace(g,index[1],0,[1,0]).film,back=-y1/u1,f=-1/u1
  const pupil=g[0][3]/2,hole=g[stopAt][3]/2*s.stop
  for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){
    if((i<stopAt)!==(j<stopAt)||i===stopAt||j===stopAt)continue
    const e={place:[] as number[],size:[] as number[],aPlace:[] as number[],aSize:[] as number[],colour:[] as number[],power:0}
    waves.forEach((wave,c)=>{
      const n=index[c],b=(k:number)=>k?n[k-1]:1
      const h=trace(g,n,back,[1,0],j,i),t=trace(g,n,back,[0,1],j,i)
      const m=h.film[0],a=h.stop[0]
      e.place.push(t.film[0]/f);e.size.push(Math.abs(m)*pupil/f*s.zoom)
      e.aPlace.push((t.film[0]-m*t.stop[0]/a)/f);e.aSize.push(Math.abs(m/a)*hole/f*s.zoom)
      e.colour.push(mirror(b(j),n[j],wave,s.coat[j%s.coat.length],s.coated)*mirror(n[i],b(i),wave,s.coat[i%s.coat.length],s.coated)/Math.max(.02,m*m))
    })
    e.power=Math.max(...e.colour)
    if(e.aSize[1]<2.6&&e.aSize.every(isFinite))out.push(e)
  }
  out.sort((a,b)=>b.power-a.power)
  // Real differences span a factor of ten thousand. Pull them together, so that
  // the faint ones still show and the bright ones do not burn out.
  const norm=out[Math.min(out.length-1,3)]?.power||1
  // A photographer sets the white balance for the scene, so no colour may win.
  const mean=[0,1,2].map(c=>out.reduce((a,e)=>a+e.colour[c]/e.power,0)/out.length)
  for(const e of out)e.colour=e.colour.map((c,i)=>c*(mean[0]+mean[1]+mean[2])/3/mean[i])
  for(const e of out){const k=Math.min(1.5,(e.power/norm)**s.level)/e.power;e.colour=e.colour.map(c=>c*k*s.ghosts)}
  return out
}

const flat='varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}'
// First pixel: colour of the part of the sun that shows, and its share. Second:
// where the middle of that part lies.
const seenMain=`
precision highp float;
uniform sampler2D probe;
uniform mat3 aim; // from the probe's view to the axes of the planet
uniform vec3 up;
uniform float R,reach,disc;
void main(){
  vec4 sum=vec4(0.);vec2 mid=vec2(0.);float all=0.;
  for(int i=0;i<576;i++){
    vec2 p=(vec2(float(i%24),float(i/24))+.5)/12.-1.;
    float r=length(p)*reach/disc;
    float w=smoothstep(1.06,.94,r)*(.45+.55*sqrt(max(0.,1.-r*r)));
    if(w<=0.)continue;
    all+=w;
    float open_=textureLod(probe,p*.5+.5,0.).r;
    if(open_<=0.)continue;
    vec3 d=normalize(aim*vec3(p*reach,-1.));
    float b=-R*dot(up,d);
    vec3 air=vec3(1.);
    if(b>0.){
      // How deep the ray dips into the air, in km. Blue light is lost first.
      float km=(sqrt(max(0.,R*R-b*b))-1.)*6371.;
      air=km<=0.?vec3(0.):exp(-70.7*vec3(.040,.099,.222)*exp(-km/8.)-10.*exp(-km/1.5))*smoothstep(1.,9.,km);
    }
    w*=open_;
    sum+=w*vec4(air,1.);
    mid+=w*dot(air,vec3(.4,.5,.1))*p;
  }
  float bright=dot(sum.rgb,vec3(.4,.5,.1));
  gl_FragColor=gl_FragCoord.x<1.?sum/max(all,1e-4):vec4(mid/max(bright,1e-4)*reach,0.,1.);
}`
// One wavelength of the star at a time, added up over 48 frames.
const starMain=`
precision highp float;
varying vec2 st;
uniform vec4 edge[MOST]; // corners of the opening, two in a row
uniform vec3 speck[48];
uniform vec3 colour;
uniform float scale,specks,keep;
uniform int edges,parts;
uniform vec2 slip;
void main(){
  vec2 k=((st*2.-1.)+slip)*scale;
  float k2=max(dot(k,k),1e-4);
  vec2 f=vec2(0.);
  // The sun is wider than the rings that light from two blades would draw, so
  // near the core their light adds up as it is. Further out some of the fine
  // grain of the interference stays.
  vec2 blade=vec2(0.);float apart=0.,grain=mix(smoothstep(.10,.55,length(st*2.-1.)),1.,step(.9,keep))*keep;
  for(int i=0;i<edges;i++){
    vec2 a=edge[i].xy,b=edge[i].zw,e=b-a,m=.5*(a+b);
    float h=.5*dot(k,e),s=abs(h)<1e-3?1.:sin(h)/h,c=(k.x*e.y-k.y*e.x)*s/k2,t=dot(k,m);
    vec2 g=c*vec2(cos(t),sin(t));
    f+=g;blade+=g;
    if((i+1)%parts==0){apart+=dot(blade,blade)*(.35+1.3*fract(sin(float(i/parts)*78.233+4.1)*43758.5453));blade=vec2(0.);}
  }
  if(specks>0.)for(int i=0;i<48;i++){
    vec3 q=speck[i];
    float x=q.z*q.z*k2,t=dot(k,q.xy);
    f-=specks*3.1416*q.z*q.z*exp(-x*.125)*vec2(sin(t),-cos(t));
  }
  // Times the square of the distance, so that the long rays keep their steps in
  // sixteen bits. Taken out again when drawn.
  gl_FragColor=vec4(colour*mix(apart,dot(f,f),grain)*k2,1.);
}`
const lensVertex=`
uniform sampler2D seen;
uniform mat4 view_;
uniform vec2 sun;
uniform float power,squeeze;
attribute vec3 place,size,aPlace,aSize,tint;
varying vec2 at;
varying vec3 c_,s_,ca_,sa_,t_;
void main(){
  vec4 light=texelFetch(seen,ivec2(0),0);
  c_=place;s_=size;ca_=aPlace;sa_=aSize;t_=tint*light.rgb*power;
  float big=max(aSize.x,max(aSize.y,aSize.z))*1.06+.004;
  vec2 lo=min(min(aPlace.x,aPlace.y),aPlace.z)*sun,hi=max(max(aPlace.x,aPlace.y),aPlace.z)*sun;
  vec2 mid=.5*(lo+hi),half_=abs(hi-lo)*.5+big*vec2(squeeze,1.);
  at=mid+position.xy*half_;
  // Nothing left where the front of the lens no longer lights the opening.
  bool dark=light.a<=0.||max(t_.r,max(t_.g,t_.b))<.0004||length((aPlace.y-place.y)*sun)>size.y+aSize.y;
  gl_Position=dark?vec4(2.,2.,2.,1.):vec4(view_[0][0]*at.x-view_[2][0],view_[1][1]*at.y-view_[2][1],0.,1.);
}`
const lensMain=`
precision highp float;
uniform vec2 sun;
uniform float blades,round_,turn_,squeeze,dust;
varying vec2 at;
varying vec3 c_,s_,ca_,sa_,t_;
// 1 at the edge of the opening: blades, bent more or less into a circle.
float opening(vec2 p){
  float r=length(p),a=atan(p.y,p.x)+turn_,w=6.2831853/blades;
  float flat_=r*cos(mod(a,w)-.5*w)/cos(.5*w*.72);
  return mix(flat_,r,round_);
}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec3 light=vec3(0.);
  vec2 thin=vec2(1./squeeze,1.);
  for(int i=0;i<3;i++){
    vec2 a=(at-ca_[i]*sun)*thin/sa_[i],p=(at-c_[i]*sun)*thin/s_[i];
    float e=opening(a),r=length(p);
    // The sun is a disc, so no edge is ever quite sharp.
    float soft=clamp(.0052*(1.+abs(ca_[i]))/sa_[i],.010,.5);
    float in_=(1.-smoothstep(1.-soft,1.+soft*.4,e))*(1.-smoothstep(.90,1.02,r));
    if(in_<=0.)continue;
    // Brighter towards the rim, with the fine rings of diffraction beside it.
    float x=max(0.,1.-e);
    float rim=.62+.55*e*e*e+.20*cos(sqrt(x)*46.)*exp(-x*9.);
    light[i]=in_*rim;
  }
  if(dust>0.&&light.g>0.){
    // Specks on the glass show in the larger ghosts.
    vec2 q=(at-ca_.g*sun)/sa_.g*7.+ca_.g*13.,c=floor(q);
    float h=hash(c),r=length(fract(q)-.5-.28*(vec2(hash(c+3.),hash(c+7.))-.5));
    light*=1.-dust*.30*step(.80,h)*smoothstep(.05+.16*h*h,.02,r)*smoothstep(.06,.2,sa_.g);
  }
  gl_FragColor=vec4(light*t_,1.);
}`
const burstVertex=`
uniform sampler2D seen;
uniform mat4 view_;
uniform vec2 sun;
uniform float power,burst;
varying vec2 st;
varying vec3 light;
void main(){
  vec4 s=texelFetch(seen,ivec2(0),0);
  // A sliver of the sun still makes a full star, only a weaker one.
  light=s.rgb*power/pow(max(s.a,.02),.35);
  st=position.xy;
  vec2 at=sun+texelFetch(seen,ivec2(1,0),0).xy+position.xy*burst;
  gl_Position=s.a<=0.?vec4(2.,2.,2.,1.):vec4(view_[0][0]*at.x-view_[2][0],view_[1][1]*at.y-view_[2][1],0.,1.);
}`
const burstMain=`
precision highp float;
uniform sampler2D star;
uniform float gain,burst;
varying vec2 st;
varying vec3 light;
void main(){
  float r=length(st);
  vec3 s=textureLod(star,st*.5+.5,0.).rgb/max(pow(r,1.5),.0009);
  // Close to the core the rings of the pattern drown in the glow.
  s*=mix(.4,1.,smoothstep(.0,.05,r*burst));
  gl_FragColor=vec4(s*light*gain*(1.-smoothstep(.72,1.,r)),1.);
}`
// The finished layers over the picture: ghosts and star, drawn at half size, plus
// everything that is smooth and wide.
const overVertex=`
uniform sampler2D seen;
uniform mat4 view_;
varying vec2 st,at;
varying vec3 light;
varying vec2 mid_;
varying float share_;
void main(){
  vec4 s=texelFetch(seen,ivec2(0),0);
  light=s.rgb/pow(max(s.a,.02),.35);share_=s.a;
  mid_=texelFetch(seen,ivec2(1,0),0).xy;
  st=uv;
  at=vec2((position.x+view_[2][0])/view_[0][0],(position.y+view_[2][1])/view_[1][1]);
  gl_Position=s.a<=0.?vec4(2.,2.,2.,1.):vec4(position.xy,0.,1.);
}`
const overMain=`
precision highp float;
uniform sampler2D lens;
uniform vec2 sun;
uniform vec4 glow;
uniform vec3 tint;
uniform float power,veil,streak,ring,squeeze;
varying vec2 st,at,mid_;
varying vec3 light;
varying float share_;
void main(){
  vec2 o=at-sun-mid_;
  o.x*=mix(1.,.82,step(squeeze,.99));
  float r2=dot(o,o),r=sqrt(r2);
  vec3 sum=textureLod(lens,st,0.).rgb;
  // The core burns out to white. Around it the glow falls with the square of
  // the distance, as it does in glass and in the eye.
  float core=glow.x*exp(-r2/(glow.y*glow.y))+glow.x*.30*exp(-r/(glow.y*1.5));
  float wide=glow.z*glow.w*glow.w*.20/(r2+glow.w*glow.w*.20)*exp(-r*1.5);
  sum+=light*tint*power*(core+wide+veil);
  if(streak>0.){
    // One line through the sun, bright and thin in the middle, and faint ones
    // where the ghosts lie.
    float x=abs(o.x),y=abs(o.y);
    float line=exp(-y/.0032)*1.15/(1.+x*2.6)+exp(-y/.016)*.20/(1.+x*4.);
    vec3 blue=mix(vec3(1.),vec3(.16,.42,1.),smoothstep(.0,.16,x));
    for(int i=0;i<3;i++){
      float c=i<1?-.55:i<2?-1.25:.45,q=abs(at.y-c*sun.y);
      line+=(i<1?.10:.055)*exp(-q/.0042)*exp(-abs(at.x-c*sun.x)*2.4);
    }
    sum+=light*power*streak*line*blue*(1.-smoothstep(1.2,2.6,x));
  }
  if(ring>0.){
    // A faint rainbow around the sun, from stray light at the rim of the lens.
    vec3 w=(r-vec3(.452,.430,.408))/.017;
    float a=atan(o.y,o.x),part=.55+.45*sin(a*3.+1.7)*sin(a*7.-.6);
    sum+=light*power*ring*.085*part*exp(-w*w);
  }
  // A soft shoulder instead of a hard limit, laid over the picture as light.
  sum=1.-exp(-sum);
  float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
  gl_FragColor=vec4(max(vec3(0.),sum+grain/255.),1.);
}`

const most=54,waveCount=48,probeSize=48
// Half the width of the disc as planet.ts draws it, and how far the probe looks.
const disc=.0083,reach=.0098
export class Flare{
  private probe=new T.WebGLRenderTarget(probeSize,probeSize,{generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
  private seen=new T.WebGLRenderTarget(2,1,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  private star=new T.WebGLRenderTarget(1024,1024,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
  private lens=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
  private eye=new T.PerspectiveCamera(2*Math.atan(reach)*180/Math.PI,1,.025,90)
  // Same shape as in steady.ts, so seats that share one mesh land in their place.
  private solid=new T.ShaderMaterial({side:T.DoubleSide,fragmentShader:'void main(){gl_FragColor=vec4(0.,0.,0.,1.);}',vertexShader:`attribute vec3 offset;void main(){vec4 p=vec4(position+offset,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
gl_Position=projectionMatrix*viewMatrix*modelMatrix*p;}`})
  private u={
    probe:{value:this.probe.texture},seen:{value:this.seen.texture},star:{value:this.star.texture},lens:{value:this.lens.texture},
    aim:{value:new T.Matrix3()},up:{value:new T.Vector3()},R:{value:1.1},reach:{value:reach},disc:{value:disc},
    view_:{value:new T.Matrix4()},sun:{value:new T.Vector2()},power:{value:1},squeeze:{value:1},blades:{value:9},round_:{value:0},turn_:{value:0},dust:{value:0},
    burst:{value:1},gain:{value:0},glow:{value:v4(0,1,0,1)},tint:{value:v3(1,1,1)},veil:{value:0},streak:{value:0},ring:{value:0},
    edge:{value:Array.from({length:most},()=>v4(0,0,0,0))},edges:{value:0},speck:{value:Array.from({length:48},()=>v3(0,0,0))},specks:{value:0},keep:{value:0},parts:{value:1},colour:{value:v3(1,1,1)},scale:{value:1},slip:{value:new T.Vector2()}
  }
  private page:T.Mesh<T.BufferGeometry,T.ShaderMaterial>
  private flatScene=new T.Scene()
  private lensScene=new T.Scene()
  private camera=new T.Camera()
  private ghosts:T.Mesh<T.InstancedBufferGeometry,T.ShaderMaterial>
  private seenPass:T.ShaderMaterial
  private starPass:T.ShaderMaterial
  private overPass:T.ShaderMaterial
  private name:FlareName='off'
  private baked=0
  private clearing=new T.Color()
  strength=1
  constructor(){
    const flatOne=(fragmentShader:string,more:T.ShaderMaterialParameters={})=>new T.ShaderMaterial({uniforms:this.u,vertexShader:flat,fragmentShader,depthTest:false,depthWrite:false,blending:T.NoBlending,...more})
    const add={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor} as const
    this.solid.defaultAttributeValues={...this.solid.defaultAttributeValues,offset:[0,0,0]} as never
    this.seenPass=flatOne(seenMain)
    this.starPass=flatOne(starMain.replace('MOST',String(most)),add)
    // Light on light: the brighter the picture, the less a flare can add.
    this.overPass=flatOne(overMain,{vertexShader:overVertex,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcColorFactor})
    const plane=new T.PlaneGeometry(2,2)
    this.page=new T.Mesh(plane as T.BufferGeometry,this.seenPass);this.page.frustumCulled=false;this.flatScene.add(this.page)
    const g=new T.InstancedBufferGeometry();g.index=plane.index;g.setAttribute('position',plane.getAttribute('position'))
    this.ghosts=new T.Mesh(g,flatOne(lensMain,{vertexShader:lensVertex,...add}));this.ghosts.frustumCulled=false
    const burst=new T.Mesh(plane,flatOne(burstMain,{vertexShader:burstVertex,...add}));burst.frustumCulled=false
    this.lensScene.add(this.ghosts,burst)
  }
  // Compiles in the background. Until then nothing is drawn.
  private state:'new'|'busy'|'ready'='new'
  prepare(gl:T.WebGLRenderer,then=()=>{}){
    if(this.state!=='new')return
    this.state='busy'
    const before=gl.getRenderTarget(),all=new T.Scene(),jobs:Promise<unknown>[]=[]
    for(const m of [this.seenPass,this.starPass]){const o=new T.Mesh(this.page.geometry,m);o.frustumCulled=false;all.add(o)}
    gl.setRenderTarget(this.lens);jobs.push(gl.compileAsync(all,this.camera),gl.compileAsync(this.lensScene,this.camera))
    gl.setRenderTarget(before)
    const top=new T.Scene();top.add(new T.Mesh(this.page.geometry,this.overPass));jobs.push(gl.compileAsync(top,this.camera))
    void Promise.all(jobs).catch(()=>{}).then(()=>{this.state='ready';then()})
  }
  get ready(){return this.state==='ready'}
  // Nothing more to come for a picture that stands still?
  get done(){return this.name==='off'||this.baked>=waveCount}
  choose(name:FlareName){
    if(name===this.name)return
    this.name=name
    if(name==='off')return
    const s=styles[name],u=this.u
    this.baked=0
    u.squeeze.value=s.squeeze;u.blades.value=s.blades;u.round_.value=s.round;u.turn_.value=s.turn;u.dust.value=s.dust
    u.burst.value=s.starSize;u.glow.value.copy(s.glow);u.tint.value.copy(s.tint);u.veil.value=s.veil;u.streak.value=s.streak;u.ring.value=s.ring
    const list=s.ghosts?ghostsOf(s):[],g=this.ghosts.geometry
    for(const key of ['place','size','aPlace','aSize'] as const)g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(list.flatMap(e=>e[key])),3))
    g.setAttribute('tint',new T.InstancedBufferAttribute(new Float32Array(list.flatMap(e=>e.colour)),3))
    g.instanceCount=list.length;this.ghosts.visible=list.length>0
    // The opening: every blade bends a little and none sits exactly right, which
    // is why real stars have longer and shorter rays.
    let seed=7;const dice=()=>(seed=seed*16807%2147483647)/2147483647-.5
    const parts=s.round<.99&&s.blades*3<=most?3:1,n=s.blades*parts,corner:[number,number][]=[]
    const base=Array.from({length:s.blades},()=>[1+dice()*s.rough*2,dice()*s.rough*2])
    for(let i=0;i<s.blades;i++){
      const [r0,t0]=base[i],[r1,t1]=base[(i+1)%s.blades],w=2*Math.PI/s.blades,a0=s.turn+i*w+t0,a1=s.turn+(i+1)*w+t1
      for(let k=0;k<parts;k++){
        const f=k/parts,x=(1-f)*r0*Math.cos(a0)+f*r1*Math.cos(a1),y=(1-f)*r0*Math.sin(a0)+f*r1*Math.sin(a1),len=Math.hypot(x,y),bend=1+(1/len-1)*s.round*.35
        corner.push([x*bend,y*bend])
      }
    }
    corner.forEach(([x,y],i)=>{const [a,b]=corner[(i+1)%n];u.edge.value[i].set(x,y,a,b)})
    u.edges.value=n;u.parts.value=parts;u.keep.value=name==='eye'?1:.35;u.specks.value=name==='eye'?1:name==='photo'?.16:0
    u.speck.value.forEach(q=>{const r=Math.sqrt(dice()+.5)*.94,a=dice()*2*Math.PI;q.set(r*Math.cos(a),r*Math.sin(a),.030+.055*(dice()+.5))})
  }
  // Adds wavelengths of the star that are still missing.
  private bake(gl:T.WebGLRenderer,count:number){
    const u=this.u
    gl.setRenderTarget(this.star)
    if(!this.baked){gl.setClearColor(0,0);gl.clear()}
    this.page.material=this.starPass
    const s=styles[this.name as Exclude<FlareName,'off'>]
    for(let k=0;k<count&&this.baked<waveCount;k++){
      const i=this.baked++,t=(i*.6180340+.5/waveCount)%1,wave=400+300*t
      const bell=(m:number,w:number)=>Math.exp(-(((wave-m)/w)**2))
      u.colour.value.set((1.10*bell(605,52)+.28*bell(445,24))*.80,bell(545,50)*.96,1.40*bell(452,36)).multiplyScalar(1/waveCount)
      u.scale.value=(this.name==='eye'?250:this.name==='photo'?330:240)*540/wave
      // The solar disc blurs the pattern.
      const a=i*2.39996,r=(this.name==='eye'?.0085:.0050)/s.starSize*Math.sqrt((i+.5)/waveCount);u.slip.value.set(r*Math.cos(a),r*Math.sin(a))
      gl.render(this.flatScene,this.camera)
    }
    u.gain.value=s.star*(this.name==='eye'?.013:this.name==='photo'?.115:.060)*waveCount/this.baked*T.MathUtils.smoothstep(this.baked,0,waveCount)
  }
  // Call it after everything else has been drawn. sun, up: in the axes of the
  // planet mesh. whole: finish the star at once, for a picture that stands still.
  draw(gl:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,space:T.Object3D,sun:T.Vector3,R:number,whole:boolean){
    if(this.name==='off'||this.strength<=0)return false
    if(!this.ready)return false
    const u=this.u,p=camera.projectionMatrix.elements
    const tilt=Math.acos(1/R)+.355
    u.up.value.set(0,Math.cos(tilt),Math.sin(tilt));u.R.value=R
    // Behind the Earth?
    const b=-R*u.up.value.dot(sun)
    if(b>0&&Math.sqrt(Math.max(0,R*R-b*b))<1-disc*b*1.2)return false
    const way=sun.clone().applyQuaternion(space.quaternion),v=way.clone().transformDirection(camera.matrixWorldInverse)
    if(v.z>-.12)return false
    const x=-v.x/v.z,y=-v.y/v.z
    // Just outside the picture it still shines into the lens, up to the hood.
    const off=Math.max(Math.abs(p[0]*x-p[8]),Math.abs(p[5]*y-p[9]))-1
    const kept=1-T.MathUtils.smoothstep(off,.02,.42)
    if(kept<=0)return false
    u.sun.value.set(x,y);u.view_.value.copy(camera.projectionMatrix)
    u.power.value=this.strength*kept
    const before=gl.getRenderTarget(),auto=gl.autoClear,alpha=gl.getClearAlpha();gl.getClearColor(this.clearing);gl.autoClear=false
    if(this.baked<waveCount)this.bake(gl,whole?waveCount:1)
    // A close look at the sun, with everything solid in the way. Upright like
    // the view, so that both agree on left and right.
    this.eye.position.setFromMatrixPosition(camera.matrixWorld)
    this.eye.up.set(0,1,0).transformDirection(camera.matrixWorld)
    this.eye.lookAt(way.clone().multiplyScalar(10).add(this.eye.position));this.eye.updateMatrixWorld()
    u.aim.value.setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(space.quaternion.clone().invert()).multiply(new T.Matrix4().extractRotation(this.eye.matrixWorld)))
    const glass:T.Object3D[]=[]
    scene.traverseVisible(o=>{const m=(o as T.Mesh).material as T.Material|T.Material[]|undefined;if(o===space||(m&&(Array.isArray(m)?m.every(k=>k.transparent):m.transparent)))glass.push(o)})
    for(const o of glass)o.visible=false
    const override=scene.overrideMaterial,behind=scene.background;scene.overrideMaterial=this.solid;scene.background=null
    gl.setRenderTarget(this.probe);gl.setClearColor(0xffffff,1);gl.clear();gl.render(scene,this.eye)
    scene.overrideMaterial=override;scene.background=behind;for(const o of glass)o.visible=true
    gl.setRenderTarget(this.seen);this.page.material=this.seenPass;gl.render(this.flatScene,this.camera)
    const size=gl.getDrawingBufferSize(new T.Vector2()).multiplyScalar(.5).ceil()
    if(this.lens.width!==size.x||this.lens.height!==size.y)this.lens.setSize(size.x,size.y)
    gl.setRenderTarget(this.lens);gl.setClearColor(0,1);gl.clear();gl.render(this.lensScene,this.camera)
    gl.setRenderTarget(before);this.page.material=this.overPass;gl.render(this.flatScene,this.camera)
    gl.setClearColor(this.clearing,alpha);gl.autoClear=auto
    return true
  }
  // For tests: colour and share of the sun that shows.
  read(gl:T.WebGLRenderer){const px=new Uint16Array(8);gl.readRenderTargetPixels(this.seen,0,0,2,1,px);return Array.from(px,v=>+T.DataUtils.fromHalfFloat(v).toFixed(4))}
}
