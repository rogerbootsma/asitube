import * as T from 'three'
import {animals,arrange,type Plan} from '../../../classic/prototypes/audience/sharedSeats'
import {file} from '../files'
import {lightGLSL} from '../classic/light'
import {Guest,emotions,type Emotion} from '../audience/acting'
import {Limbs,holder,type Act} from '../audience/arms'
import {openPack,openShape,picture,type Member,type Script,type Shape} from '../audience/cast'
import {createProps} from '../audience/props'
import {POSE,RIG,skinMaterial} from '../audience/skin'
import type {Place} from './model'
import {base} from './light'
import {boxes,screen,seats} from './plan'
import sacks from './sacks.json'

// The small guests of the classic cinema, on the low leather sacks of the station.
//
// Everything that makes them alive comes from ../audience as it is: their models, faces,
// feelings, gaze, arms, popcorn and drinks. This file only does what is different here:
// who sits where, how a body sinks into a sack, the light of the station on their skin,
// and the shadows they throw. (Light and shadow of the classic cinema are swapped for the
// station's inside their shaders; `swap` complains when those shaders have changed.)
//
// Every guest thinks in a room that is not turned: the sacks look to -Z there, like the
// seats of the classic cinema. Only at the very end the whole guest is turned with its sack.
type Level=0|1|2
type V3=[number,number,number]
const PLACES=seats.map((s,i)=>({s,i})).filter(q=>q.s.kind==='sack').map(({s,i})=>({seat:i,name:s.label,at:s.at,couple:!!s.couple}))
const N=PLACES.length
// Who sits with whom. Everybody else in the cast shares the single sacks; two of these stay free for you.
const PAIRS:Record<string,[string,string]>={
  'nest for two 1':['043','536'],            // two romantics, in front of the screen
  'sack for two 3':['088','547'],            // two who cannot stop giggling
  'sack for two 8':['005','424'],            // two who have seen better films
  'nest for two cognac 10':['550','543'],    // waiting for the kiss, next to the star
  'nest for two 16':['416','412'],           // granny takes the baby to its first film
  'nest for two cognac 19':['041','428'],    // one tells the ending, one hears every whisper
}
const FREE=['sack ivory 5','nest 22']
// Numbers of the sacks: hollow above the floor, middle of the seat, outline.
const kinds={nest:{hollow:.19,ahead:0,a:.5,b:.47},'nest for two':{hollow:.19,ahead:0,a:.835,b:.49},sack:{hollow:.135,ahead:.06,a:.47,b:.47},'sack for two':{hollow:.135,ahead:.06,a:.80,b:.49}} as const
type Kind=keyof typeof kinds
const kindOf=(n:string)=>(n.startsWith('nest')?'nest':'sack')+(n.includes('for two')?' for two':'') as Kind
const heights=Object.fromEntries(Object.entries(sacks.at).map(([k,v])=>[k,Uint8Array.from(atob(v as string),c=>c.charCodeAt(0))])) as Record<Kind,Uint8Array>
// Height of a sack above the floor: x to its side, y ahead, from its middle.
function heightAt(k:Kind,x:number,y:number){
  const {nx,ny,cell,step}=sacks,u=x/cell+(nx>>1),v=y/cell+(ny>>1),i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=nx-1||j>=ny-1)return 0
  const h=heights[k],f=u-i,g=v-j,o=j*nx+i;return ((h[o]*(1-f)+h[o+1]*f)*(1-g)+(h[o+nx]*(1-f)+h[o+nx+1]*f)*g)*step
}
type Spot={k:Kind;turn:number;middle:T.Vector3;floor:number;off:number;partner:number;side:number;q:T.Quaternion}
const spots:Spot[]=PLACES.map((p,i)=>{
  const s=seats[p.seat],k=kindOf(p.name),{hollow,ahead}=kinds[k],a=new T.Vector3(0,0,-1).applyQuaternion(s.turn),turn=Math.atan2(-a.x,-a.z),first=p.couple&&p.name.endsWith('a'),off=p.couple?(first?-.33:.33):0
  const q=s.turn.clone(),middle=new T.Vector3(off,0,-ahead).applyQuaternion(q).negate().add(p.at);middle.y=p.at.y-hollow
  return {k,turn,middle,floor:p.at.y-hollow,off,partner:p.couple?first?i+1:i-1:-1,side:p.couple?first?-1:1:0,q}
})
const STAND=.30,CUP={x:-.52,ahead:.24}      // the little stand for a drink: how high, and where from the guest
// Room for a stand? Not inside a neighbour's sack.
const roomy=spots.map(p=>{
  if(p.side>0)return false
  const v=new T.Vector3(p.off+CUP.x,0,-kinds[p.k].ahead-CUP.ahead).applyQuaternion(p.q).add(p.middle)
  return spots.every(o=>{if(o.middle===p.middle||o.middle.distanceTo(p.middle)<.05)return true;const w=v.clone().sub(o.middle).applyQuaternion(o.q.clone().invert()),{a,b}=kinds[o.k];return Math.hypot(w.x/(a+.07),w.z/(b+.07))>1})
})

// ---- the light of the station, in the words of the audience's shaders
const NX=10,NY=4,NZ=10,LO:V3=[-4.4,.12,-2.4],HI:V3=[4.4,2.7,6]
const v3=(a:readonly number[])=>`vec3(${a.map(v=>v.toFixed(4)).join()})`,room=boxes[0]
// A fragment shader may use 16 pictures on many cards, and the skin alone takes 10: so no map of the far shadows for the guests.
const own_=(()=>{const far=/\n\s*else\{\s*q=\(farMatrix[\s\S]*?\n\s*\}\n/;if(!far.test(base))throw Error('sunAt in light.ts has changed');return base.replace(far,()=>'\n  else return smoothstep(0.,.04,k)*crowdSun(p);\n')})()
const mirror=`
// What is seen from p in the direction d: the dome with everything in it, and the Earth through its windows.
vec3 mirror0(vec3 p,vec3 d,float rough,float l){
  vec3 t=max((${v3(room.lo)}-p)/d,(${v3(room.hi)}-p)/d),e=p+d*max(0.,min(t.x,min(t.y,t.z)))-${v3(room.at)};
  vec4 c=textureLod(room0,e,l);return c.rgb+heaven(d,rough)*(1.-c.a);
}
`
// Mean light and main direction, for a grid of spots in the cinema: worked out anew in every picture, from what the dome looks like now.
const gridShader=`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
out vec4 pixel;
${own_}
${mirror}
void main(){
  ivec2 o=ivec2(gl_FragCoord.xy);int channel=o.y/${NZ};vec3 f=vec3(float(o.x%${NX}),float(o.x/${NX}),float(o.y%${NZ}))/vec3(${NX-1}.,${NY-1}.,${NZ-1}.),p=mix(${v3(LO)},${v3(HI)},f);
  vec4 sum=vec4(0.);
  for(int i=0;i<96;i++){
    float y=1.-(float(i)+.5)/48.,r=sqrt(1.-y*y),a=float(i)*2.3999632;vec3 d=vec3(r*cos(a),y,r*sin(a)),c;
    float t=(screenAt.z-p.z)/d.z;vec2 q=(p+d*t).xy-screenAt.xy;
    if(filmOn>.5&&d.z<0.&&all(lessThan(abs(q),screenHalf)))c=textureLod(film,q/screenHalf*.5+.5,6.).rgb*filmGain;
    else c=min(mirror0(p,d,.62,5.2),vec3(5.));
    sum+=vec4(1.,d)*c[channel];
  }
  pixel=sum/96.;
}`
const light=`${own_}
${mirror}
uniform sampler2D around;
struct Light{vec4 r,g,b,n;};
vec3 sunlight=vec3(0.);float inSun=0.;
vec4 slab(vec3 q,float k,float c){return textureLod(around,vec2((q.x+k*${NX}.)/${NX*NY}.,(q.z+c*${NZ}.)/${NZ*3}.),0.);}
Light lightAt(vec3 p,bool near){
  vec3 q=(p-${v3(LO)})/(${v3(HI)}-${v3(LO)})*vec3(${NX-1}.,${NY-1}.,${NZ-1}.)+vec3(.5,0.,.5);q.xz=clamp(q.xz,vec2(.5),vec2(${NX}.-.5,${NZ}.-.5));
  float y=clamp(q.y,0.,${NY-1}.-.001),k=floor(y),f=y-k;Light l;
  l.r=mix(slab(q,k,0.),slab(q,k+1.,0.),f);l.g=mix(slab(q,k,1.),slab(q,k+1.,1.),f);l.b=mix(slab(q,k,2.),slab(q,k+1.,2.),f);l.r*=GAIN;l.g*=GAIN;l.b*=GAIN;
  // The sun itself, with its shadow at the very spot of the skin.
  vec3 n=normalize(shape);if(!gl_FrontFacing)n=-n;
  inSun=near?sunAt(world+n*.012,normalize(n+sunWay*.35)):0.;sunlight=sunTone*.62;l.n=vec4(1.,sunWay*4.)*inSun;return l;
}
float facingLight(vec4 l,vec3 n){
  float m=length(l.yzw)+1e-9;
  if(m>l.x*2.)return l.x*max(0.,(dot(l.yzw/m,n)+.10)/1.10);   // the sun: from one side only, just a little round the edge
  float s=min(.96,m/(l.x+1e-9)),q=.5+.5*dot(l.yzw/m,n),a=(1.-s)/(1.+s),p=1.+2.*s;
  return l.x*(a+(1.-a)*(p+1.)*pow(max(q,1e-4),p));
}
vec3 matte(Light l,vec3 n){return vec3(facingLight(l.r,n),facingLight(l.g,n),facingLight(l.b,n))+sunlight*facingLight(l.n,n);}
vec3 mean(Light l){return vec3(l.r.x,l.g.x,l.b.x)+sunlight*l.n.x*.25;}
vec3 roomSpace(vec3 o,vec3 d,float rough,vec3 soft){
  vec3 c=mirror0(o,d,rough,min(7.,rough*rough*22.+rough*3.2));
  if(filmOn>.5&&d.z<-.02&&o.z>screenAt.z){
    float t=(screenAt.z-o.z)/d.z,blur=(rough*rough*1.4+.012)*t+.02;vec2 h=(o+d*t).xy-screenAt.xy,e=smoothstep(-blur,blur,screenHalf-abs(h));
    c=mix(c,textureLod(film,clamp(h/screenHalf*.5+.5,0.,1.),clamp(log2(blur*160.),0.,9.)).rgb*filmGain,e.x*e.y);
  }
  float r=max(rough,.10);return mix(c,soft*2.2,smoothstep(.45,.9,rough)*.6)+sunTone*inSun*min(30.,gloss(sqrt(max(0.,.5+.5*dot(d,sunWay))),r)*.25);
}
#define lampTone sunlight
`.replaceAll('GAIN','.74')
// The guests carry a mark in the picture's fourth channel, so that the painter knows what moves.
function swap(m:T.RawShaderMaterial){
  let f=m.fragmentShader;const put=(a:string|RegExp,b:string)=>{const g=f.replace(a,()=>b);if(g===f)throw Error('The shader of the audience has changed: '+String(a).slice(0,40));f=g}
  put(lightGLSL,light);put(/pixel=vec4\(clamp\((col|c),0\.,24\.\),1\.\);/,`pixel=vec4(develop(${/clamp\(col,0\.,24/.test(f)?'col':'c'}),.94510);`)
  f=f.replace('precision highp float;','precision highp float;precision highp samplerCube;precision highp sampler2D;')
  m.fragmentShader=f;return m
}
const get=(url:string)=>file(url.split('/').pop()!)
const cloud=()=>Array.from({length:60},()=>new T.Vector4())
type Seated={guest:Guest;who:number;member:Member;level:Level;look:number;seen:boolean;px:number;hue:number;seed:number;owed:number;fresh:boolean;limbs:Limbs;since:number;drink:boolean}
type Crew={mesh:T.Mesh<T.InstancedBufferGeometry,T.RawShaderMaterial>;crew:T.Vector4[];count:number;shape:Shape}

export async function createGuests(renderer:T.WebGLRenderer,station:Record<string,T.IUniform>,film:{texture:T.Texture;readonly film:string},redraw:()=>void,{url='./cast-',seed=Math.random()*1e9|0,lite=false}={}){
  const gl=renderer.getContext() as WebGL2RenderingContext
  const pack=openPack(await get(url+'base.bin')),script=pack.head.script as Script,cast=script.cast,morphs=script.morphs.length
  // ---- pictures in stacks: one layer for each character (as in audience.ts)
  const stack=(size:number,layers:number,color:boolean,repeat=false)=>{
    const t=new T.DataArrayTexture(null,size,size,layers),own=gl.createTexture()!,p=renderer.properties.get(t) as Record<string,unknown>,A=gl.TEXTURE_2D_ARRAY
    p.__webglTexture=own;p.__webglInit=true;renderer.state.bindTexture(A,own);gl.texStorage3D(A,Math.log2(size)+1,color?gl.SRGB8_ALPHA8:gl.RGBA8,size,size,layers)
    gl.texParameteri(A,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(A,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const w=repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(A,gl.TEXTURE_WRAP_S,w);gl.texParameteri(A,gl.TEXTURE_WRAP_T,w)
    const fine=gl.getExtension('EXT_texture_filter_anisotropic');if(fine)gl.texParameteri(A,fine.TEXTURE_MAX_ANISOTROPY_EXT,lite?2:4)
    return {texture:t,free(){gl.deleteTexture(own)},finish(){renderer.state.bindTexture(A,own);gl.generateMipmap(A)},put(layer:number,image:ImageBitmap){
      renderer.state.bindTexture(A,own);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
      gl.texSubImage3D(A,0,0,0,layer,size,size,1,gl.RGBA,gl.UNSIGNED_BYTE,image);image.close()}}
  }
  const skins=stack(512,cast.length,true),forms=stack(512,cast.length,false),grain=stack(512,4,false,true),armSkins=stack(256,cast.length,true),SHARP=lite?0:4
  let sharpSkins:ReturnType<typeof stack>|null=null,sharpForms:ReturnType<typeof stack>|null=null
  const sheet=async(name:string,color:boolean)=>Object.assign(new T.Texture(await picture(pack.read(name)) as unknown as HTMLImageElement),{colorSpace:color?T.SRGBColorSpace:T.NoColorSpace,flipY:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,anisotropy:lite?2:8,needsUpdate:true,premultiplyAlpha:false})
  const [lids,irisMap,veinMap]=await Promise.all([sheet('lids',true),sheet('iris',false),sheet('veins',false)])
  await Promise.all([...cast.flatMap((c,i)=>[picture(pack.read(c.code+'-skin')).then(b=>skins.put(i,b)),picture(pack.read(c.code+'-form')).then(b=>forms.put(i,b)),picture(pack.read(c.code+'-arms')).then(b=>armSkins.put(i,b))]),
    picture(pack.read('grain')).then(b=>Promise.all([0,1,2,3].map(i=>createImageBitmap(b,i*512,0,512,512).then(c=>grain.put(i,c)))))])
  for(const s of [skins,forms,grain,armSkins])s.finish()
  // ---- where everybody's joints are, once; and the table of poses
  const rigs=new Float32Array(RIG*cast.length*4)
  cast.forEach((c,i)=>{
    const put=(k:number,...v:number[])=>rigs.set(v,(i*RIG+k)*4)
    put(0,...c.head);put(1,...c.jawAt);put(2,...c.tuftAt);c.eyeAt.forEach((e,k)=>put(3+k,...e,c.radius[k]));put(6,c.rough[0],c.rough[1],c.iris,c.kind);put(220,...c.alpha);c.rims.forEach((r,e)=>r.forEach((v,k)=>put(160+e*17+k,...v)));put(7,...c.eyes.map(n=>n==='L'?1:n==='R'?-1:0));c.lids.forEach((l,k)=>put(8+k,...l));put(224,...c.arms.thumb)
  })
  const float=(a:Float32Array,w:number,h:number)=>{const t=new T.DataTexture(a,w,h,T.RGBAFormat,T.FloatType);t.needsUpdate=true;return t}
  const raw=new Float32Array(POSE*N*4),poses=new Float32Array(POSE*N*4),poseMap=float(poses,POSE,N),rigMap=float(rigs,RIG,cast.length)
  // ---- light: the grid, and the sun's view of the guests
  const grid=new T.WebGLRenderTarget(NX*NY,NZ*3,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter}),flat=new T.Camera()
  const uniforms:Record<string,T.IUniform>={}
  for(const k of ['sunWay','sunTone','earthWay','earthTone','night','expose','globes','filmGain','beat','filmOn','tiltSin','tiltCos','lampMax','film','globe','room0','sunNear','crowdShade','nearMatrix','crowdMatrix','shadowTexel','shadowReach','crowd'])uniforms[k]=station[k]
  const own:Record<string,T.IUniform>={...uniforms,around:{value:grid.texture},poses:{value:poseMap},rigs:{value:rigMap},skins:{value:skins.texture},forms:{value:forms.texture},lids:{value:lids},irisMap:{value:irisMap},veinMap:{value:veinMap},grain:{value:grain.texture},armSkins:{value:armSkins.texture},palette:{value:script.palette.flat().map(c=>new T.Vector3(...c))},sharpSkins:{value:skins.texture},sharpForms:{value:forms.texture},eyeShine:{value:1.35},seeForm:{value:1}}
  const page=new T.Mesh(new T.PlaneGeometry(2,2),new T.RawShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms,vertexShader:'in vec3 position;void main(){gl_Position=vec4(position,1.);}',fragmentShader:gridShader}));page.frustumCulled=false
  const shade=new T.WebGLRenderTarget(2048,2048,{generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),sunEye=new T.OrthographicCamera(-4.9,4.9,4.9,-4.9,1,13),shadeScene=new T.Scene()
  {const d=new T.DepthTexture(2048,2048,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter;shade.depthTexture=d
    // It has to exist on the card before the station looks into it: reflections may be drawn first, and by night nothing else ever fills it.
    const was=renderer.getRenderTarget();renderer.setRenderTarget(shade);renderer.clear();renderer.setRenderTarget(was)}
  const dark=(m:T.Mesh<T.BufferGeometry,T.RawShaderMaterial>)=>{const o=new T.Mesh(m.geometry,new T.RawShaderMaterial({name:'guest shadow',glslVersion:T.GLSL3,colorWrite:false,side:T.DoubleSide,vertexShader:m.material.vertexShader,fragmentShader:'precision highp float;void main(){}',uniforms:m.material.uniforms}));o.frustumCulled=false;o.matrixAutoUpdate=false;shadeScene.add(o);return o}
  // ---- the bodies
  const root=new T.Group();root.name='guests';root.matrixAutoUpdate=false;root.visible=false
  const material=swap(skinMaterial(own)),groups=new Map<string,Crew>()
  function add(who:number,level:Level,shape:Shape){
    const crew=cloud(),m=new T.RawShaderMaterial({name:'guests',glslVersion:T.GLSL3,vertexShader:material.vertexShader,fragmentShader:material.fragmentShader,side:T.DoubleSide,uniforms:{...own,moves:{value:shape.moves},crew:{value:crew},who:{value:who},cell:{value:cast[who].cell},unit:{value:1/script.steps[level][0]},slot:{value:-1}}})
    const mesh=new T.Mesh(shape.geometry,m);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=898;mesh.matrixAutoUpdate=false;groups.set(who+'/'+level,{mesh,crew,count:0,shape});root.add(mesh);return mesh
  }
  const shapes=await Promise.all(cast.map(c=>openShape(pack.read(c.code+'-far'),c.levels[2],script.steps[2],morphs)));shapes.forEach((s,i)=>add(i,2,s))
  // In the shadow map everybody is there in the light model, also those outside the picture. `lone`: a copy of the shape with a crew of one.
  const lone=new Map<number,{mesh:T.Mesh;crew:T.Vector4[]}>()
  function shadowOf(who:number,place:number){
    let l=lone.get(who);if(!l){const g=groups.get(who+'/2')!,copy=new T.InstancedBufferGeometry();for(const [k,a] of Object.entries(g.shape.geometry.attributes))copy.setAttribute(k,a);copy.setIndex(g.shape.geometry.index);copy.instanceCount=1
      const crew=cloud(),m=dark(new T.Mesh(copy,g.mesh.material));m.material.uniforms={...g.mesh.material.uniforms,crew:{value:crew}};lone.set(who,l={mesh:m,crew})}
    l.crew[0].set(place,0,0,0);l.mesh.visible=true
  }
  const props=createProps(own,own.poses);root.add(props.root);props.root.children.forEach((m,i)=>{const o=m as T.Mesh<T.InstancedBufferGeometry,T.RawShaderMaterial>;swap(o.material);o.renderOrder=898;if(i<4)dark(o).onBeforeRender=()=>{}})
  const propShades=shadeScene.children.slice() as T.Mesh<T.InstancedBufferGeometry>[]
  const fates=(props.root.children[4] as T.Mesh).geometry as T.InstancedBufferGeometry
  // ---- the stand for a drink: a foot, a stem and a small tray with a rim
  const stands=(()=>{
    const ring=[[0,.0001],[.050,.0001],[.054,.003],[.053,.007],[.040,.011],[.014,.018],[.0065,.034],[.0055,.10],[.0055,.20],[.0065,STAND-.045],[.013,STAND-.020],[.030,STAND-.009],[.041,STAND-.003],[.0435,STAND+.004],[.0435,STAND+.011],[.0425,STAND+.0125],[.0412,STAND+.011],[.0405,STAND+.002],[.037,STAND],[0,STAND]],seg=40,p:number[]=[],n:number[]=[],x:number[]=[]
    // Every edge of the profile has its own corners at sharp bends, soft ones elsewhere.
    for(let k=0;k<ring.length;k++){const a=ring[Math.max(0,k-1)],b=ring[Math.min(ring.length-1,k+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;for(let i=0;i<=seg;i++){const w=i/seg*Math.PI*2,c=Math.cos(w),s=Math.sin(w);p.push(ring[k][0]*c,ring[k][1],ring[k][0]*s);n.push(dy/l*c,-dx/l,dy/l*s);if(k&&i){const o=k*(seg+1)+i;x.push(o-1,o-seg-2,o,o,o-seg-2,o-seg-1)}}}
    const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(x);const at=new T.InstancedBufferAttribute(new Float32Array(N*3),3);g.setAttribute('at',at);g.instanceCount=0
    const m=new T.Mesh(g,new T.RawShaderMaterial({name:'drink stand',glslVersion:T.GLSL3,side:T.DoubleSide,uniforms:own,
      vertexShader:'precision highp float;in vec3 position,normal,at;uniform mat4 viewMatrix,projectionMatrix;out vec3 world,shape;out float high;void main(){world=position+at;shape=normal;high=position.y;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}',
      fragmentShader:`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;in vec3 world,shape;in float high;out vec4 pixel;uniform vec3 cameraPosition;
${light}
void main(){vec3 V=normalize(cameraPosition-world),N=normalize(shape);if(dot(N,V)<0.)N=-N;Light l=lightAt(world+N*.05,true);float nv=clamp(dot(N,V),.03,1.),f=pow(1.-nv,5.);vec3 F=mix(vec3(.80,.60,.42),vec3(1.),f),R=reflect(-V,N);float ao=mix(.35,1.,smoothstep(0.,.05,high));
  vec3 c=F*(roomSpace(world,R,.24,matte(l,R)*.6)*.85+matte(l,N)*.12)*ao;if(any(isnan(c)))c=vec3(0.);pixel=vec4(develop(c),1.);}`}));m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=897;root.add(m);dark(m)
    return {g,at,mesh:m}
  })()

  // ---- guests ---------------------------------------------------------------
  const chance=(()=>{let x=seed|0;for(let i=0;i<3;i++)x=(Math.imul(x,1664525)+1013904223)|0;return ()=>{x=(Math.imul(x,1664525)+1013904223)|0;return (x>>>0)/4294967296}})()
  const house:(Seated|null)[]=PLACES.map(()=>null),placeOf=new Map<Guest,number>(),settings={lively:true,auto:true,arms:true,hold:undefined as Level|undefined}
  // From the room into the guest's own unturned room, and back.
  const out=(i:number,v:T.Vector3)=>v.sub(spots[i].middle).applyQuaternion(spots[i].q).add(spots[i].middle)
  const back=(i:number,v:T.Vector3)=>v.sub(spots[i].middle).applyQuaternion(q.copy(spots[i].q).invert()).add(spots[i].middle)
  const q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),w=new T.Vector3()
  // How a body lies in its sack: as low as it goes without its belly sticking through the leather more than the leather gives.
  function fit(p:Spot,m:Member,scale:number){
    let best={y:9,ahead:0,cost:9}
    for(let a=0;a<.17;a+=.02){
      const need:number[]=[];for(let k=0;k<5;k++)for(let j=0;j<24;j++){const r=m.arms.hull[k][j]*scale,t=j/24*Math.PI*2;need.push(heightAt(p.k,p.off-r*Math.sin(t),kinds[p.k].ahead+a+r*Math.cos(t))-(.05+.1*k)*scale-.06-.03*Math.min(2,k))}
      need.sort((x,y)=>x-y);const y=Math.max(need[Math.floor(need.length*.92)],heightAt(p.k,p.off,kinds[p.k].ahead+a)-.085),cost=y+a*.15;if(cost<best.cost)best={y,ahead:a,cost}
    }
    return best
  }
  function invite(i:number,who:number){
    const p=spots[i],m=cast[who],scale=.69*(.96+.08*chance())*(m.size[0]>.93?.95:1),f=fit(p,m,scale),z=p.middle.z-kinds[p.k].ahead-f.ahead,x=p.middle.x+p.off
    const at={x,y:p.floor+f.y-m.low*scale,z},guest=new Guest(m.code,at,scale,i*31+who+1+(seed&1023)),drink=roomy[i]&&chance()<.62,popcorn=p.side>0?chance()<.7:!drink?chance()<.75:p.side?false:chance()<.35
    // `place` tells the arms where the cup stands; the armrests of the classic seat are not there, see below.
    const cup:V3=[x+CUP.x,p.floor+STAND,p.middle.z-kinds[p.k].ahead-CUP.ahead],place:V3=[cup[0]+holder.x,cup[1]-holder.y,cup[2]-holder.z],limbs=new Limbs(guest,m,place,{popcorn,drink},i*131+who*17+5)
    // Hands rest on the rolled rim of the sack. In a sack for two the inner hands lie on top of each other.
    const rest=(left:boolean):V3=>{
      const inner=p.side&&(p.side<0?!left:left)
      if(inner)return [p.middle.x-p.side*.012,at.y+.215*scale/.69+(p.side<0?0:.034),z-Math.max(m.size[2],.7)*scale*.5-.02]
      const s=left?-1:1,ahead=.13;let far=.36,h=0;for(let r=.28;r<.52;r+=.02){const y=heightAt(p.k,p.off+s*r,kinds[p.k].ahead+ahead);if(y>h){h=y;far=r}}
      return [x+s*Math.max(far,m.size[0]*scale*.5+.03),p.floor+Math.max(h,.12)+.012,p.middle.z-kinds[p.k].ahead-ahead]
    }
    const hands=[rest(true),rest(false)],arms=limbs as unknown as {inward(v:T.Vector3):T.Vector3;look:number},inward=arms.inward.bind(limbs)
    arms.inward=u=>{if(Math.abs(u.y-place[1]-.71)<1e-4)u.set(...hands[u.x<place[0]?0:1]);return inward(u)}
    if(p.side)arms.look=.35+.6*arms.look
    const lean=p.side*(m.code==='005'||m.code==='424'?-.1:.32)
    guest.extra=(want,dt,strong,lively)=>{if(settings.arms)limbs.think(want,dt,strong,lively);if(p.side&&!guest.asleep)want.Lean+=lean*(.6+.4*Math.sin(guest.clock*.21+i))}
    // Mates sit in rooms turned another way: look them in the eye all the same.
    type Focus=Guest['focus'];type P={x:number;y:number;z:number};const g=guest as unknown as {target(f:Focus,film:P,you:P):P},target=g.target.bind(guest)
    g.target=(focus,film,you)=>{if(focus==='mate'){const o=guest.chatting??guest.mates[0]?.guest,j=o&&placeOf.get(o);if(o&&j!==undefined){v.set(o.at.x,o.at.y+.62*o.scale,o.at.z-.12);back(i,out(j,v));return {x:v.x,y:v.y,z:v.z}}}return target(focus,film,you)}
    placeOf.set(guest,i);house[i]={guest,limbs,since:0,who,member:m,level:2,look:0,seen:true,px:0,hue:.94+.12*chance(),seed:chance(),fresh:true,owed:0,drink}
    shadowOf(who,i)
  }
  function meet(){
    const real=house.map((s,i)=>s?out(i,new T.Vector3(s.guest.at.x,s.guest.at.y,s.guest.at.z)):null)
    house.forEach((a,i)=>{if(a)a.guest.mates=house.flatMap((b,j)=>{if(!b||i===j)return [];const d=Math.hypot(real[i]!.x-real[j]!.x,(real[i]!.y-real[j]!.y)*.6,(real[i]!.z-real[j]!.z)*.8);return d<2.4?[{guest:b.guest,near:spots[i].partner===j?d*.5:d}]:[]}).sort((x,y)=>x.near-y.near)})
    let n=0;const at=stands.at.array as Float32Array;house.forEach((s,i)=>{if(!s?.drink)return;const p=spots[i];v.set(p.middle.x+p.off+CUP.x,p.floor,p.middle.z-kinds[p.k].ahead-CUP.ahead);out(i,v).toArray(at,3*n++)});stands.g.instanceCount=n;stands.mesh.visible=n>0;stands.at.needsUpdate=true
  }
  {
    const code=(c:string)=>cast.findIndex(m=>m.code===c),taken=new Set(Object.values(PAIRS).flat()),deck=cast.map((_,i)=>i).filter(i=>!taken.has(cast[i].code)).map(i=>[chance(),i]).sort((a,b)=>a[0]-b[0]).map(a=>a[1])
    PLACES.forEach((p,i)=>{if(FREE.includes(p.name))return;const pair=p.couple&&PAIRS[p.name.slice(0,-1)];const who=pair?code(pair[p.name.endsWith('a')?0:1]):deck.pop();if(who!==undefined&&who>=0)invite(i,who)});meet()
  }
  // ---- finer models and sharp skins arrive when you come close (as in audience.ts)
  let closed=false,notify=()=>{}
  let mid:'no'|'busy'|'yes'='no',failed=0
  const original=house.map(s=>s?.who??-1)
  const friends=animals({root,shade:shadeScene,uniforms:own,lighting:light},id=>{
    const seat=seats[id], p=spots[PLACES.findIndex(s=>s.seat===id)]
    return {id,x:seat.at.x,y:seat.at.y,z:seat.at.z,turn:p.turn}
  },redraw,()=>notify())
  let plan_:Plan|undefined
  function seating(plan:Plan){
    plan_=plan
    const next=arrange(plan,PLACES.map(p=>p.seat),cast.map(m=>'produce:'+m.code),original,PLACES.map((_,i)=>i),N)
    const points=station.guestAt.value as T.Vector4[]
    for(const l of lone.values())l.mesh.visible=false
    next.forEach((who,i)=>{
      const old=house[i]
      if(old&&old.who!==who){placeOf.delete(old.guest);house[i]=null}
      if(who>=0){
        if(!house[i])invite(i,who)
        else shadowOf(who,i)
      }else{
        const {seat,at}=PLACES[i]
        if(plan.seats[seat])points[i].set(at.x,at.y+.29,at.z,.22)
        else points[i].set(0,-100,0,.01)
      }
    })
    meet()
    friends.sync(plan)
    redraw()
  }
  async function fetchMid(){
    if(closed||mid!=='no'||failed)return;mid='busy'
    try{const p=openPack(await get(url+'mid.bin'));for(let i=0;i<cast.length;i++)if(!closed&&!groups.has(i+'/1')){add(i,1,await openShape(p.read(cast[i].code+'-mid'),cast[i].levels[1],script.steps[1],morphs));await new Promise(r=>setTimeout(r))}mid='yes';redraw()}catch{mid='no';failed++;if(!closed)notify()}
  }
  const slots:{who:number;used:number;ready:boolean}[]=[],asked=new Map<number,'busy'|'yes'|'no'>(),store=new Map<number,ReturnType<typeof openPack>>()
  async function fetchDetail(who:number){
    if(asked.get(who))return;asked.set(who,'busy')
    try{const p=openPack(await get(url+cast[who].code+'.bin'));store.set(who,p);add(who,0,await openShape(p.read('near'),cast[who].levels[0],script.steps[0],morphs));asked.set(who,'yes');redraw()}catch{asked.set(who,'no');if(!closed)notify()}
  }
  async function wear(who:number){
    let s=slots.find(q=>q.who===who);if(s){s.used=clock;return}
    const p=store.get(who);if(!p||!SHARP)return
    if(slots.length<SHARP)slots.push(s={who,used:clock,ready:false});else{s=slots.reduce((a,b)=>a.used<b.used?a:b);if(clock-s.used<1||!s.ready)return;Object.assign(s,{who,used:clock,ready:false})}
    if(!sharpSkins){sharpSkins=stack(2048,SHARP,true);sharpForms=stack(1024,SHARP,false);own.sharpSkins.value=sharpSkins.texture;own.sharpForms.value=sharpForms.texture}
    const layer=slots.indexOf(s),[a,b]=await Promise.all([picture(p.read('skin')),picture(p.read('form'))]);if(closed||s.who!==who){a.close();b.close();return}
    sharpSkins.put(layer,a);sharpForms!.put(layer,b);sharpSkins.finish();sharpForms!.finish();s.ready=true;redraw()
  }
  // ---- how bright is the film? Read back late and small, so nothing waits for it.
  const small=new T.WebGLRenderTarget(4,2,{depthBuffer:false}),seen=new Uint8Array(32),peek=new T.Mesh(new T.PlaneGeometry(2,2),new T.RawShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms:{film:own.film},vertexShader:'in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}',fragmentShader:'precision highp float;in vec2 uv;out vec4 o;uniform sampler2D film;void main(){o=vec4(sqrt(clamp(textureLod(film,uv,8.).rgb,0.,1.)),1.);}'}));peek.frustumCulled=false
  let reading=false,readAt=0,bright=0,slow=0,flash=false
  function watchFilm(){
    if(!own.filmOn.value){bright=slow=0;return}
    if(reading||clock-readAt<.09)return
    reading=true;readAt=clock;const was=renderer.getRenderTarget();renderer.setRenderTarget(small);renderer.render(peek,flat)
    renderer.readRenderTargetPixelsAsync(small,0,0,4,2,seen).then(()=>{let s=0;for(let i=0;i<32;i++)if(i%4<3)s+=seen[i]/255;bright=s/24;if(bright-slow>.16)flash=true;slow+=(bright-slow)*.25;reading=false},()=>{reading=false});renderer.setRenderTarget(was)
  }
  // ---- every picture ----------------------------------------------------------
  const more:Record<string,number>={Smile:1.3,Frown:1.35,Pout:1.25,Sneer:1.25,Smirk:1.2,'Cheek puff':1.2,'Lower lip':1.2},strong=script.morphs.map(m=>more[m]??1),edge=script.morphs.map(m=>/Brow|Cheek raise/.test(m)),mv=script.morphs
  let clock=0,turn=0,sun=new T.Vector3(),stood=true
  const put=(o:number,a:number,b:number,c:number,d:number)=>{raw[o]=a;raw[o+1]=b;raw[o+2]=c;raw[o+3]=d},quat=(o:number,x:number,y:number,z:number)=>{q.setFromEuler(e.set(x,y,z,'ZYX'));put(o,q.x,q.y,q.z,q.w)}
  // The face and body of one guest, as numbers for the graphics card (as in audience.ts).
  function write(i:number,s:Seated){
    const g=s.guest,f=g.v,l=g.look,m=s.member,o=i*POSE*4
    put(o,g.at.x,g.at.y,g.at.z-f.Slide,g.scale);quat(o+4,-.24*f.Nod-l.tip,.48*f.Turn+l.turn,-.19*f.Lean);put(o+8,m.jaw*Math.max(-.06,f['Jaw open']),.007*f.Smile,f['Brow slope'],f['Lid tilt']);quat(o+12,.37*f['Tuft lift'],0,-.31*f['Tuft sway'])
    const up=l.eyeY/.32,upper=.75*f['Heavy lid']+.41*f.Squint+.095*f['Brow knit']-.105*up-.157*f['Wide eyes'],lower=.59*f.Squint+.091*f['Cheek raise']+.055*up-.157*f['Wide eyes'],blink=Math.min(1,Math.max(0,f.Blink))
    for(let k=0;k<m.eyes.length;k++){const n=m.eyes[k],wink=Math.min(1,Math.max(0,n==='L'?f['Wink L']:n==='R'?f['Wink R']:Math.max(f['Wink L'],f['Wink R']))),side=n==='L'?1:n==='R'?-1:0;quat(o+16+4*k,-l.eyeY,l.eyeX-side*(.044+.2*f.Cross),0);put(o+28+4*k,upper,lower,blink+(1-blink)*wink,.092*Math.max(blink,wink)**2)}
    put(o+40,Math.max(0,f.Hop),1+f.Squash,-.045*f.Lean,.02*f.Nod);quat(o+44,0,Math.PI+l.body,0)
    for(let k=0;k<mv.length;k++){const x=(f as Record<string,number>)[mv[k]]*strong[k];raw[o+48+k]=edge[k]?Math.min(1,Math.max(0,x)):x}
    raw[o+50]*=m.seal*(1-Math.min(1,f['Jaw open']));put(o+72,f.Sick,f.Flush*.5,s.hue,0);put(o+80,Math.min(1,Math.max(0,f.Sore)),Math.min(1,Math.max(0,f.Tear)),Math.min(.62,Math.max(.15,.40+.22*f.Dilate-.25*f.Contract)),s.seed);put(o+76,(m.size[0]/2)*g.scale,m.size[1]*g.scale,1,(m.size[2]/2)*g.scale)
    s.limbs.move(Math.min(.1,s.since),raw,o);s.since=0
    for(const f of s.limbs.fling){out(i,f.from);f.speed.applyQuaternion(spots[i].q);fly(f.from,f.speed,f.life,f.size)}s.limbs.fling.length=0
    // The whole guest turns with its sack.
    poses.set(raw.subarray(o,o+POSE*4),o)
    const spot=(k:number)=>{const a=o+k*4;out(i,v.set(raw[a],raw[a+1],raw[a+2]));poses[a]=v.x;poses[a+1]=v.y;poses[a+2]=v.z},way=(k:number)=>{const a=o+k*4;q.set(raw[a],raw[a+1],raw[a+2],raw[a+3]).premultiply(spots[i].q);poses[a]=q.x;poses[a+1]=q.y;poses[a+2]=q.z;poses[a+3]=q.w}
    spot(0);way(11);for(const a of [24,32])for(let k=0;k<4;k++){spot(a+k);way(a+4+k)}for(const a of [40,42]){spot(a);way(a+1)}
    const c=(station.guestAt.value as T.Vector4[])[i];c.set(poses[o],g.at.y+.33,poses[o+2],m.size[0]*g.scale*.47)
  }
  let busy=false
  // Popcorn in the air: the box it flies through, and until when.
  const flights:{way:T.Box3;until:number}[]=[]
  // Popcorn in the air. props.ts works out where it lands in the classic cinema; here it lands on a sack or on the step below.
  function fly(from:T.Vector3,speed:T.Vector3,life:number,size:number){
    props.throw(from,speed,life,size,clock)
    const born=fates.getAttribute('born') as T.InstancedBufferAttribute,fate=fates.getAttribute('fate') as T.InstancedBufferAttribute,b=born.array as Float32Array
    const land=(y:number)=>{const t=(speed.y+Math.sqrt(Math.max(0,speed.y*speed.y+19.62*Math.max(0,from.y-y))))/9.81*1.02;return w.set(from.x+speed.x*t,y,from.z+speed.z*t)}
    let low=ground(from.z);for(let n=0;n<4;n++){const l=land(low);let h=ground(l.z);for(const p of spots){if(Math.abs(p.floor-h)>.1)continue;v.copy(l).sub(p.middle).applyQuaternion(q.copy(p.q).invert());h=Math.max(h,p.floor+heightAt(p.k,v.x,-v.z))}low=h}
    // It falls, hops once and lies still, as in props.ts.
    const end=Math.min(low,from.y)+.011,hit=(speed.y+Math.sqrt(speed.y*speed.y+19.62*Math.max(0,from.y-end)))/9.81,hop=2*.28*(9.81*hit-speed.y)/9.81,far=hit+.35*hop
    flights.push({way:new T.Box3().setFromPoints([from,w.set(from.x+speed.x*far,end,from.z+speed.z*far),v.set(from.x,from.y+Math.max(0,speed.y)**2/19.62,from.z)]).expandByScalar(.03),until:clock+Math.min(life,hit+hop)+.1})
    for(let a=90*4;a<b.length;a+=4)if(Math.abs(b[a]-from.x)<1e-5&&Math.abs(b[a+1]-from.y)<1e-5&&Math.abs(b[a+3]-clock)<1e-3){(fate.array as Float32Array)[a+1]=Math.min(low,from.y)+.011;fate.needsUpdate=true}
  }
  // The steps of the cinema: where the second and the third floor begin.
  const ground=(z:number)=>z<.95?0:z<4.15?.75:1.5
  let nextCue=2,nextPair=9
  function direct(dt:number){
    // With a film: something happens in it every few seconds. Without: they look at the Earth, and it is quieter.
    nextCue-=dt;nextPair-=dt;const on=own.filmOn.value>.5
    if(nextCue<0){
      nextCue=on?5+chance()*7:9+chance()*13;const list:Emotion[]=on?['laugh','gasp','wow','laugh','scared','cheer','cry','smitten','gross','laugh']:['wow','smitten','wow','giggle','yawn','wow'];cue(list[Math.floor(chance()*list.length)],on?.5+.45*chance():.22+.25*chance())
    }
    if(nextPair<0){
      nextPair=7+chance()*12;const l=spots.map((_,i)=>i).filter(i=>spots[i].side<0&&house[i]&&house[spots[i].partner]),i=l[Math.floor(chance()*l.length)];if(i===undefined)return
      const a=house[i]!.guest,b=house[spots[i].partner]!.guest;if(a.busy||b.busy||a.asleep||b.asleep)return
      if(a.temper.chat+b.temper.chat>.9&&chance()<.5)a.chat();else for(const [x,y] of [[a,b],[b,a]]){x.chatting=y;x.focus='mate';(x as unknown as {glanceEnd:number}).glanceEnd=x.clock+2.6+chance();if(x.temper.love+x.temper.giggle>.8)x.feel(x.temper.love>=x.temper.giggle?'smitten':'giggle',.85,.4+chance()*.5)}
    }
  }
  // A feeling runs through the cinema. Not everybody joins, and not at once (as in audience.ts).
  function cue(id:Emotion,share=.85){
    const ax=(chance()-.5)*5
    house.forEach((s,i)=>{
      if(!s)return
      const g=s.guest,m=g.temper,d=Math.hypot(spots[i].middle.x-ax,spots[i].middle.z+3),taste=id==='laugh'?.35+m.giggle:id==='scared'?1.25-m.brave:id==='smitten'||id==='cry'?.3+m.love:id==='gasp'?1.2-m.brave*.6:id==='bored'?.5+m.grump+m.sleep*.3:id==='angry'?.3+m.grump:.85
      if(chance()>share*(.55+.6*taste)){if(chance()<.5*share&&m.grump>.6)g.feel('skeptical',.9,.6+d*.08);return}
      g.calm();g.feel(id==='laugh'&&m.giggle<.25?'skeptical':id,Math.min(1.15,.65+.4*taste),.03+(id==='gasp'||id==='scared'?.03:.07)*d+.35*chance()**2)
    })
  }
  const ball=new T.Sphere(new T.Vector3(),.62),cone=new T.Frustum(),M=new T.Matrix4(),filmAt={x:0,y:0,z:0},you={x:0,y:0,z:0}
  function choose(px:number,s:Seated):Level{if(settings.hold!==undefined)return settings.hold;const near=lite?1e9:s.level===0?330:380,some=s.level<=1?105:125;return px>near?0:px>some?1:2}
  let near=false
  // Is anybody in the picture, or so close beside it that a hand or a kernel of popcorn may be?
  const about=new T.Sphere(new T.Vector3(),1.15)
  // part: the part of the picture they are in, from 0 to 1. Your own body may be anywhere in it.
  const part={x0:1,y0:1,x1:0,y1:0}
  // Where each of them is in the picture, and how far away at most.
  const spots_:Place[]=[]
  function company(camera:T.PerspectiveCamera,sitting:number){
    let some=false;spots_.length=0;part.x0=part.y0=1;part.x1=part.y1=0
    // A box in the room, as it lies in the picture.
    const box=(x0:number,y0:number,z0:number,x1:number,y1:number,z1:number)=>{
      const b={x0:1,y0:1,x1:0,y1:0,far:0};some=true;spots_.push(b)
      for(let k=0;k<8;k++){
        v.set(k&1?x1:x0,k&2?y1:y0,k&4?z1:z0);b.far=Math.max(b.far,camera.position.distanceTo(v));v.applyMatrix4(camera.matrixWorldInverse)
        if(v.z>-.12){b.x0=b.y0=0;b.x1=b.y1=1;b.far=Math.max(b.far,4);break}
        v.applyMatrix4(camera.projectionMatrix);const x=v.x*.5+.5,y=v.y*.5+.5
        b.x0=Math.min(b.x0,x);b.x1=Math.max(b.x1,x);b.y0=Math.min(b.y0,y);b.y1=Math.max(b.y1,y)
      }
      part.x0=Math.min(part.x0,b.x0);part.x1=Math.max(part.x1,b.x1);part.y0=Math.min(part.y0,b.y0);part.y1=Math.max(part.y1,b.y1)
    }
    PLACES.forEach((p,i)=>{
      if(!house[i]&&!(plan_&&Object.hasOwn(plan_.seats,p.seat)&&plan_.seats[p.seat]))return
      about.center.copy(p.at);about.center.y+=.4;if(!cone.intersectsSphere(about))return
      // Arms, drink and what falls out of the tub lie within. Friends from elsewhere may be taller.
      const tall=house[i]?.92:1.5,wide=house[i]?.7:.98
      box(p.at.x-wide,p.at.y-.35,p.at.z-wide,p.at.x+wide,p.at.y+tall,p.at.z+wide)
    })
    // Popcorn in the air: its whole way down.
    for(let i=flights.length;i--;){const f=flights[i];if(clock>f.until){flights.splice(i,1);continue}if(cone.intersectsBox(f.way))box(f.way.min.x,f.way.min.y,f.way.min.z,f.way.max.x,f.way.max.y,f.way.max.z)}
    if(plan_?.you&&sitting>=0){about.center.copy(seats[sitting].at);about.center.y+=.6;if(cone.intersectsSphere(about)){some=true;spots_.push({x0:0,y0:0,x1:1,y1:1,far:4});part.x0=part.y0=0;part.x1=part.y1=1}}
    part.x0=Math.max(0,part.x0-.004);part.y0=Math.max(0,part.y0-.004);part.x1=Math.min(1,part.x1+.004);part.y1=Math.min(1,part.y1+.004)
    return some&&part.x1>part.x0&&part.y1>part.y0
  }
  // dt: seconds since the last picture, 0 for the same moment again. sitting: the seat you are in.
  // due: the picture of the station is drawn anew in any case.
  function update(dt:number,camera:T.PerspectiveCamera,pixels:number,sitting:number,due=true){
    friends.update(settings.lively?dt:0,sitting)
    clock+=dt;watchFilm();const eye=camera.position,on=own.filmOn.value>.5,day=Math.min(1,.10+.35*(own.earthTone.value as T.Color).g+.10*(own.sunTone.value as T.Color).g+.12*(own.globes.value as number)),glow=on?Math.min(1,day*.5+bright*.8):day
    if(flash&&settings.lively){flash=false;for(const s of house)if(s&&!s.guest.busy&&chance()<.12)s.guest.feel(s.guest.temper.brave<.3?'gasp':'wow',.7,chance()*.5)}
    if(settings.auto&&settings.lively&&dt>0)direct(dt)
    turn++
    if(dt>0)house.forEach((s,i)=>{
      if(!s)return
      s.owed+=dt;const every=dt>.024?1:!s.seen?4:s.px<90?2:1;if((turn+i)%every)return
      // No film: they look out at the Earth, each at a place of its own.
      if(on)v.set(screen.x,screen.y,screen.z);else v.set((s.seed-.5)*16,-7+4*s.hue,-34);back(i,v);filmAt.x=v.x;filmAt.y=v.y;filmAt.z=v.z;back(i,v.copy(eye));you.x=v.x;you.y=v.y;you.z=v.z
      s.guest.step(Math.min(.1,s.owed),filmAt,you,glow,settings.lively);s.since+=s.owed;s.owed=0;s.fresh=true
    })
    for(const g of groups.values())g.count=0
    props.begin();M.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);cone.setFromProjectionMatrix(M);const tall=pixels*camera.projectionMatrix.elements[5]*.5
    house.forEach((s,i)=>{
      if(!s)return
      if(s.fresh){write(i,s);s.fresh=false}
      const o=i*POSE*4,mine=PLACES[i].seat===sitting;ball.center.set(poses[o],poses[o+1]+.36,poses[o+2]);const l=lone.get(s.who);if(l)l.mesh.visible=!mine
      s.seen=cone.intersectsSphere(ball)&&!mine;if(!s.seen)return
      s.px=tall*s.guest.scale/Math.max(.2,ball.center.distanceTo(eye));s.level=choose(s.px,s);if(s.level<2)void fetchMid();if(s.level===0)void fetchDetail(s.who)
      let level:Level=s.level;while(level<2&&!groups.has(s.who+'/'+level))level++;s.level=s.level===0&&level>0?0:level
      const g=groups.get(s.who+'/'+level)!;let slot=-1
      if(s.level===0&&asked.get(s.who)==='yes'){slot=slots.findIndex(x=>x.who===s.who&&x.ready);void wear(s.who)}
      s.look=slot>=0?Math.min(1,s.look+(dt?dt*3:1)):0;if(!g.count)g.mesh.material.uniforms.slot.value=slot
      g.crew[g.count++].set(i,s.look,0,0);props.place(i,s.px,s.limbs.table.popcorn,s.limbs.table.drink,s.limbs.hold?s.limbs.kernels:0)
    })
    for(const g of groups.values()){g.mesh.visible=g.count>0;g.mesh.geometry.instanceCount=g.count;g.mesh.material.uniformsNeedUpdate=true}
    props.end(clock,true);propShades.forEach((m,i)=>{m.visible=(props.root.children[i] as T.Mesh).visible})
    // They leave a mark of themselves, for the glass in front of them (painter.ts).
    root.traverse(o=>{const m=(o as T.Mesh).material as T.Material|undefined;if(m&&!Array.isArray(m)&&!m.stencilWrite&&m.depthWrite&&!m.transparent){m.stencilWrite=true;m.stencilRef=1;m.stencilZPass=T.ReplaceStencilOp}})
    near=company(camera,sitting);busy=settings.lively&&dt>0&&near
    // Nobody in the picture: they live on, but nothing has to be drawn for it.
    if(!near&&!due)return
    poseMap.needsUpdate=true
    // Light for them, then their shadow.
    const was=renderer.getRenderTarget(),auto=renderer.autoClear;renderer.autoClear=true;renderer.setRenderTarget(grid);renderer.render(page,flat)
    const tone=own.sunTone.value as T.Color
    if(Math.max(tone.r,tone.b)>0){
      sun.copy(own.sunWay.value as T.Vector3);sunEye.up.set(0,0,1);if(Math.abs(sun.z)>.9)sunEye.up.set(1,0,0);sunEye.position.set(0,.9,1.6).addScaledVector(sun,7);sunEye.lookAt(0,.9,1.6);sunEye.updateMatrixWorld();(station.crowdMatrix.value as T.Matrix4).multiplyMatrices(sunEye.projectionMatrix,sunEye.matrixWorldInverse)
      renderer.setRenderTarget(shade);renderer.render(shadeScene,sunEye)
    }
    renderer.setRenderTarget(was);renderer.autoClear=auto
  }
  sunEye.updateProjectionMatrix()
  function show(on:boolean){stood=on;root.visible=on;station.crowd.value=on?1:0;station.crowdShade.value=on?shade.depthTexture:station.sunNear.value;station.guestN.value=on?N:0}
  // Some seconds of their life, without pictures.
  function run(seconds:number){for(let t=0;t<seconds;t+=1/60){clock+=1/60;house.forEach((s,i)=>{if(!s)return;v.set(screen.x,screen.y,screen.z);if(!(own.filmOn.value>.5))v.set((s.seed-.5)*16,-7+4*s.hue,-34);back(i,v);s.guest.step(1/60,{x:v.x,y:v.y,z:v.z},{x:0,y:50,z:0},.4,settings.lively);s.since=1/60;write(i,s)})}}
  run(1.2)
  return {
    onFailure(callback:()=>void){notify=callback},
    retry(){failed=0;for(const [id,status] of asked)if(status==='no')asked.delete(id)},
    dispose(){
      friends.dispose();closed=true;notify=()=>{};store.clear()
      for(const layer of [skins,forms,grain,armSkins,sharpSkins,sharpForms])layer?.free()
      grid.dispose();shade.dispose();small.dispose()
      peek.geometry.dispose();peek.material.dispose();page.geometry.dispose();page.material.dispose()
    },
    part,seating,root,house:house as readonly (Readonly<Seated>|null)[],settings,emotions,cast,places:PLACES,cue,show,update,run,
    spots:spots_ as readonly Place[],
    get on(){return stood},get busy(){return busy&&stood},get loading(){return mid==='busy'||[...asked.values()].includes('busy')||slots.some(s=>!s.ready)},
    // For the painter: prepare the shaders in the background.
    sample(){const s=new T.Scene();s.add(groups.get('0/2')!.mesh.clone(),stands.mesh.clone(),...props.root.children.map(m=>m.clone()));s.add(page.clone(),peek.clone(),...shadeScene.children.slice(0,6).map(m=>m.clone()));for(const c of s.children)c.visible=true;return s},
    taken:(seat:number)=>{const i=PLACES.findIndex(p=>p.seat===seat);return i>=0&&(!!house[i]||friends.has(seat))},
    poke(seat:number){const s=house[PLACES.findIndex(p=>p.seat===seat)];if(!s)return;s.guest.feel('poke');s.guest.watched=1},
    tell(seat:number,id:Emotion,k=1){house[PLACES.findIndex(p=>p.seat===seat)]?.guest.feel(id,k)},
    act(id:Act,seat=-1){house.forEach((s,i)=>{if(s&&(seat<0||PLACES[i].seat===seat))s.limbs.start(id,null)})},
    async prepare(level:Level){if(level<2)await fetchMid();if(level===0)for(const s of house)if(s){await fetchDetail(s.who);await wear(s.who)}},
  }
}
export type Guests=Awaited<ReturnType<typeof createGuests>>
