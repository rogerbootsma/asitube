import * as T from 'three'
import {file,image} from '../files'
const globePicture='globe.jpg'
import {fill,later,pattern} from '../asinema/later'
import {Sunshade} from '../planetoid/sunshade'
import {fragment,furFragment,furVertex,glassFragment,shadowVertex,vertex} from './skins'
import {corners as unpack} from './corners'
import {names,skinTable} from './skintable'
import {boxNumbers} from './light'
import {Floor,rooms,screen,zoneAt} from './plan'

// Opens the model that bow/webst packed (sw3.py, cut.mjs, see.cpp, pack.mjs). Every shape
// is stored once; frames, windows, chairs, screws and leaves are copies of it. Large shapes
// are cut into pieces. Each frame only the pieces and copies that can be seen from where you
// are go to the graphics card, plainer ones when they are so far away that nobody can tell.
type Span=[number,number]
// ix: the triangles of all levels, level by level, piece by piece, the last for the wide shadow map. lv: how far each of the others is from the real shape, in metres.
// cn: how many corners each piece has in each level. ball: middle and radius of each piece. cut: drawn piece by piece. f: size of a step in pos.
type Part={name:string;kind:string;n:number;k:number;lo:number[];size:number;f?:number;pos:Span;nor:Span;uv:Span;us:number;skin:Span;spot:Span;none:Span;nc:number;ix:[number,number,number];lv:number[];cn:number[][];ball:number[][];cut?:1;crowd?:1;inst?:(number|[string,...(number|string)[]]|null)[][];m?:Span;base?:number;pz?:Span;zn?:Span;count?:number}
type Head={see:{rows:number;wide:number;map:Span;bits:Span};mats:string[];parts:Part[];patches:number;lampmax:number;fur:{n:number;lo:number[];size:number;pos:Span;root:Span;group:number};proxy:{pos:Span;n:number;fixed:number};doors:Record<string,[number[],number,number?]>;wings:Record<string,number[]>;nav:{at:Span;shape:[number,number,number];x0:number;y0:number;cell:number}}
const ZN=['cinema','passage','restaurant','stairs','hall','hotel','room','observatory','hull','ship','wing','screen']
// What can be seen from where: from each room (see plan.ts) the kinds of parts above.
const sees=[
  'cinema passage restaurant stairs screen hull ship wing','cinema passage restaurant stairs hall screen hull ship wing','passage restaurant stairs hall hotel cinema screen hull ship wing',
  'stairs hall hotel observatory room hull ship wing','stairs hall hotel room observatory hull ship wing','hall hotel stairs observatory hull ship wing','room hotel hull ship wing',ZN.join(' '),
].map(l=>{const w=l.split(' ');return ZN.map(z=>w.includes(z))})
export async function fetchModel(){
  // Three packed files; each unpacks by itself, side by side and off the page's own thread. The first two together are the shape.
  return Promise.all(['station-shape.bin','station-shape-2.bin','station-light.bin'].map(async n=>
    new Response(new Blob([await file(n)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()))
}
// The film, the Earth's glow and the grain of oak and wool, as four grey pictures in one that repeats.
const grain=pattern('grain',()=>{
  const N=1024,out=new Uint8Array(N*N*4),noise=(cells:number,seed:number,cy=cells)=>{
    let s=seed*7919+13;const r=()=>{s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0;s^=s>>>13;return (s>>>0)/4294967296}
    const gx=new Float32Array(cells*cy),gy=new Float32Array(cells*cy);for(let i=0;i<gx.length;i++){const a=r()*6.28318;gx[i]=Math.cos(a);gy[i]=Math.sin(a)}
    return (x:number,y:number)=>{const X=x*cells/N,Y=y*cy/N,i=Math.floor(X),j=Math.floor(Y),u=X-i,v=Y-j,a=u*u*u*(u*(u*6-15)+10),b=v*v*v*(v*(v*6-15)+10),g=(p:number,q:number)=>{const k=(j+q)%cy*cells+(i+p)%cells;return gx[k]*(u-p)+gy[k]*(v-q)},l=g(0,0),m=g(0,1);return (l+(g(1,0)-l)*a)*(1-b)+(m+(g(1,1)-m)*a)*b}
  }
  // Wool: some thousand loops of yarn, laid over each other.
  const wool=new Float32Array(N*N);{let s=77;const r=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296},side=66
for(let k=0;k<side*side;k++){const cx=(k%side+1.1*r())*N/side,cy=(Math.floor(k/side)+1.1*r())*N/side,R=7+r()*9,flat=.55+r()*.45,t=r()*6.283,ct=Math.cos(t),st=Math.sin(t),a0=r()*6.283,sweep=3.4+r()*3.4,h0=.12+.55*r(),n=Math.ceil(sweep*R/2.1),th=4.2+r()*1.2
 for(let i=0;i<=n;i++){const a=a0+sweep*i/n,q=R*(1-.45*i/n)*(1+.10*Math.sin(a*3+k)),u=q*Math.cos(a),v=q*flat*Math.sin(a),x=cx+u*ct-v*st,y=cy+u*st+v*ct,h=h0+.08*Math.sin(Math.PI*i/n),X=Math.round(x),Y=Math.round(y),E=Math.ceil(th)
 for(let j=-E;j<=E;j++)for(let l=-E;l<=E;l++){const d=((X+l-x)**2+(Y+j-y)**2)/(th*th);if(d>=1)continue;const z=h-.32+.32*Math.sqrt(1-d)+.03*Math.sin(i*1.3+l*.9-j*.7),o=(Y+j&N-1)*N+(X+l&N-1);if(z>wool[o])wool[o]=z}}}}
  const fine=noise(256,3),oct=[4,8,16,32,64,128].map((c,i)=>noise(c,10+i)),w1=noise(170,30,14),w2=noise(14,31,170),br=noise(340,40),br2=noise(128,41)
  const clamp=(v:number)=>Math.max(0,Math.min(255,v*255))
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i+=4){
    out[i]=clamp(wool[y*N+x]*1.27);out[i+1]=clamp(.5+.62*(w1(x,y)+w2(x,y)))
    let f=0,a=.62;for(const o of oct){f+=o(x,y)*a;a*=.60}out[i+2]=clamp(.5+f*.95);out[i+3]=clamp(.5+.75*br(x,y)+.35*br2(x,y))
  }
  return out
})
// Leather, after the one in the Cadillac: small plates in two sizes with fine folds between them. Slope in RG, height in B.
const hideGrain=pattern('hide',()=>{
  const N=512,h=new Float32Array(N*N),hash=(x:number,y:number,n:number)=>{let s=Math.imul(x*374761393+y*668265263+n*1442695041|0,1274126177);s=Math.imul(s^s>>>13,1103515245);return ((s^s>>>16)>>>0)/4294967296}
  for(const [cells,amount,seed,edge] of [[30,.74,1,.26],[67,.26,2,.22]] as const){
    const px=new Float32Array(cells*cells),py=new Float32Array(cells*cells),tall=new Float32Array(cells*cells);for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){const k=j*cells+i;px[k]=.5+(hash(i,j,seed)-.5)*.92;py[k]=.5+(hash(i,j,seed+9)-.5)*.92;tall[k]=.82+.18*hash(i,j,seed+5)}
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const X=(x+1.6*Math.sin(y*6.2832/N*5))*cells/N,Y=(y+1.6*Math.sin(x*6.2832/N*4))*cells/N,i=Math.floor(X),j=Math.floor(Y);let a=9,b=9,t=1,bx=0,by=0
      for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){const k=((j+q)%cells+cells)%cells*cells+((i+p)%cells+cells)%cells,dx=i+p+px[k]-X,dy=j+q+py[k]-Y,d=dx*dx+dy*dy;if(d<a){a=d;t=tall[k];bx=dx;by=dy}}
      for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){const k=((j+q)%cells+cells)%cells*cells+((i+p)%cells+cells)%cells,dx=i+p+px[k]-X,dy=j+q+py[k]-Y,ex=dx-bx,ey=dy-by,l=Math.hypot(ex,ey);if(l>1e-4)b=Math.min(b,((dx+bx)*ex+(dy+by)*ey)/(2*l))}
      const s=Math.min(1,Math.max(0,b/edge));h[y*N+x]+=amount*s*s*(3-2*s)*t
    }
  }
  const out=new Uint8Array(N*N*4),c=(v:number)=>Math.max(0,Math.min(255,v*255)),at=(x:number,y:number)=>h[(y&N-1)*N+(x&N-1)]
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i+=4){out[i]=c(.5+.9*(at(x-1,y)-at(x+1,y)));out[i+1]=c(.5+.9*(at(x,y-1)-at(x,y+1)));out[i+2]=c(at(x,y));out[i+3]=255}
  return out
})
const tile=(name:string,N:number)=>{
  const t=later(name,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=8
  return t
}
type Entry={ids:number[];x:number;y:number;z:number;r:number;one:number;zone:number;part:number;bit:number;piece:number}
// What was picked of a shape, from near to far; and for bare(): how much of it can stand in front of a guest.
type Pieces={n:number;starts:Int32Array;counts:Int32Array}
type Chosen={list?:[number,Entry][];some?:Pieces;whole?:Pieces;near?:number}
export type Place={x0:number;y0:number;x1:number;y1:number;far:number}
type Set_={geometry:T.InstancedBufferGeometry;id:T.InstancedBufferAttribute;mesh:T.Mesh;first?:T.Mesh}&Chosen
// One copy of a large shape, drawn as a list of pieces: three.js draws the first, the rest follow in one go.
type Cut={mesh:T.Mesh;first?:T.Mesh;geometry:T.InstancedBufferGeometry;starts:Int32Array;counts:Int32Array;ones:Int32Array;n:number;entries:Entry[]}&Chosen
type Group={entries:Entry[];sets:Set_[];cuts:Cut[];from:number[][];shade?:{level:number;set?:Set_;cuts:Cut[]}[];glass:boolean;screw:boolean;shape:Part;care:number}
export function modelKit(){
const patterns={tile:tile(grain,1024),hide:tile(hideGrain,512)},patterned=fill()
// The two large shaders are there before the model is, so that the graphics driver can work on them while the files come in.
const uniforms:Record<string,T.IUniform>={}
const define=(s:string)=>s.replaceAll('LAMPS','1.0000')
const solidMat=new T.RawShaderMaterial({name:'station',glslVersion:T.GLSL3,side:T.DoubleSide,vertexShader:vertex,fragmentShader:define(fragment),uniforms})
const glassMat=new T.RawShaderMaterial({name:'glass',glslVersion:T.GLSL3,side:T.DoubleSide,vertexShader:vertex,fragmentShader:define(glassFragment),uniforms,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor})
// Only how far away things are. The station is drawn with this first, so that its large shader never works on a point that
// something else covers afterwards: without it every point is painted two to three times. It lies a hair further away than
// the real thing, so that it can never hide it, however a card rounds off.
const firstMat=new T.RawShaderMaterial({name:'first',glslVersion:T.GLSL3,colorWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2,vertexShader:shadowVertex,fragmentShader:'precision highp float;void main(){}',uniforms})
function shells(){
  const g=new T.BufferGeometry(),all=new T.Scene();g.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3))
  for(const m of [solidMat,glassMat,firstMat]){const o=new T.Mesh(g,m);o.frustumCulled=false;all.add(o)}
  return all
}
async function createModel(shared:Record<string,T.IUniform>,raw:ArrayBuffer[],shadowSize:number){
  const both=new Uint8Array(raw[0].byteLength+raw[1].byteLength);both.set(new Uint8Array(raw[0]));both.set(new Uint8Array(raw[1]),raw[0].byteLength)
  const size=new DataView(both.buffer).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(both.subarray(4,4+size))) as Head,bytes=both.subarray(4+size)
  const cut=(r:readonly number[])=>bytes.subarray(r[0],r[0]+r[1])
  const planes=(r:Span,n:number,w:number,f=1)=>{ // the reverse of planes() in sw3.py
    const b=cut(r),out=new Uint16Array(n*w)
    for(let k=0;k<w;k++){const l=2*k*n,h=l+n;let v=0;for(let i=0;i<n;i++){const z=b[l+i]|b[h+i]<<8;v+=z>>>1^-(z&1);out[i*w+k]=(v&65535)*f}}
    return out
  }
  const order=(r:Span,k:number)=>{const b=cut(r),out=new Uint32Array(k);let v=0;for(let i=0;i<k;i++){const z=b[i]|b[k+i]<<8|b[2*k+i]<<16;v+=z>>>1^-(z&1);out[i]=v}return out}
  // ---- the soft light
  const n=head.patches,w=4096,h=Math.ceil(n/w),lb=new Uint8Array(raw[2]),A=new Uint8Array(w*h*4),B=new Uint8Array(w*h*4)
  {const v=[0,0,0,0,0,0,0];for(let i=0;i<n;i++){for(let k=0;k<7;k++)v[k]=v[k]+lb[k*n+i]&255;const a=i*4;A[a+1]=v[1];A[a]=v[0]+v[1]&255;A[a+2]=v[2]+v[1]&255;A[a+3]=v[3];B[a+1]=v[5];B[a]=v[4]+v[5]&255;B[a+2]=v[6]+v[5]&255}}
  const table=(d:Uint8Array)=>{const t=new T.DataTexture(d,w,h);t.needsUpdate=true;return t}
  const picture=new T.Texture(await image(globePicture));picture.flipY=false;picture.needsUpdate=true;picture.colorSpace=T.SRGBColorSpace;picture.wrapS=T.RepeatWrapping;picture.generateMipmaps=true;picture.minFilter=T.LinearMipmapLinearFilter
  const probes=boxNumbers.at.map((_,i)=>new T.WebGLCubeRenderTarget(i===0||i===2?384:256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})),blankCube=new T.WebGLCubeRenderTarget(4)
  const reach=[10.2,33],middles=[new T.Vector3(0,.7,1.7),new T.Vector3(0,.7,21.3),new T.Vector3(0,-1.5,11.5)]
  const nearShade=new Sunshade(shadowSize,middles[0].clone(),reach[0],24),farShade=new Sunshade(shadowSize,new T.Vector3(0,-1,11.5),reach[1],44)
  const look:T.Vector4[]=[];for(const k of names){const l=skinTable[k];look.push(new T.Vector4(l[0],l[1],l[2],l[3]),new T.Vector4(l[4],l[5],l[6],l[7]),new T.Vector4(l[8],l[9],l[10]??0,0))}
  const vecs=(l:readonly (readonly number[])[])=>l.map(a=>new T.Vector3(a[0],a[1],a[2]))
  // ---- copies: where each one is, its first patch of light, and the room it mirrors
  let total=0;for(const p of head.parts)total+=p.crowd?p.count!:p.inst!.length
  const rows=Math.ceil(total/1024),data=new Float32Array(4096*rows*4),copies=new T.DataTexture(data,4096,rows,T.RGBAFormat,T.FloatType)
  // Where each shape lies in its own box, and how fine its grain is.
  const sizes=new Float32Array(head.parts.length*8);head.parts.forEach((p,i)=>sizes.set([p.lo[0],p.lo[1],p.lo[2],p.size,p.us],i*8))
  const shapes=new T.DataTexture(sizes,head.parts.length*2,1,T.RGBAFormat,T.FloatType);shapes.needsUpdate=true
  Object.assign(uniforms,{...shared,baked:{value:table(A)},bakedLamps:{value:table(B)},lampMax:{value:head.lampmax},tile:{value:patterns.tile},hide:{value:patterns.hide},globe:{value:picture},copies:{value:copies},shapes:{value:shapes},look:{value:look},probing:{value:0},finer:{value:new T.Vector2(1,0)},expose:{value:1},night:{value:0},debug:{value:0},sunNear:{value:nearShade.target.depthTexture},sunFar:{value:farShade.target.depthTexture},nearMatrix:{value:nearShade.matrix},farMatrix:{value:farShade.matrix},shadowTexel:{value:new T.Vector2(1/shadowSize,1/shadowSize)},shadowReach:{value:new T.Vector2(...reach)},pixelSize:{value:.001},boxAt:{value:vecs(boxNumbers.at)},boxLo:{value:vecs(boxNumbers.lo)},boxHi:{value:vecs(boxNumbers.hi)},lampGain:{value:[...boxNumbers.lamps]},crowd:{value:0},crowdShade:{value:nearShade.target.depthTexture},crowdMatrix:{value:new T.Matrix4()},guestN:{value:0},guestAt:{value:Array.from({length:23},()=>new T.Vector4())}})
  probes.forEach((p,i)=>uniforms['room'+i]={value:p.texture})
  const darkMat=new T.RawShaderMaterial({name:'shadow',glslVersion:T.GLSL3,colorWrite:false,side:T.DoubleSide,vertexShader:shadowVertex,fragmentShader:'precision highp float;void main(){}',uniforms})
  const still=<M extends T.Object3D>(m:M)=>{m.frustumCulled=false;m.matrixAutoUpdate=false;return m}
  const solid=new T.Group(),glass=new T.Group(),groups:Group[]=[]
  // Which list of pieces belongs to a mesh.
  const heavy=new Map<T.Object3D,Cut>()
  const mesh=(g:T.InstancedBufferGeometry,m:T.RawShaderMaterial,p:Part)=>{const o=still(new T.Mesh(g,m));o.name=p.name;return o}
  type Moving={id:number;rest:T.Matrix4;door?:number;wing?:{what:string;k:number;side:string}}
  const moving:Moving[]=[];let at=0,triangles=0,bits=0
  const skins:{mesh:T.Mesh<T.BufferGeometry,T.RawShaderMaterial>;entry:Entry;part:T.Vector2}[]=[],furIds:number[]=[],offsets=new Int32Array(512);let many:WEBGL_multi_draw|null|undefined
  // Unpacking takes half a second or more. In between the page gets its turn, so that nothing on it stands still.
  let since=performance.now()
  const breathe=()=>new Promise<void>(done=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();since=performance.now();done()};c.port2.postMessage(0)})
  for(const [gi,p] of head.parts.entries()){
    if(performance.now()-since>10)await breathe()
    const skin=cut(p.skin),none=cut(p.none),spots=order(p.spot,p.n),spot=new Uint32Array(p.n),clear=p.kind==='glass',skins=head.mats.map(m=>names.indexOf(m))
    for(let i=0;i<p.n;i++)spot[i]=(skins[skin[i]]<<24|(none[i>>3]>>(7-(i&7))&1?0xffffff:spots[i]))>>>0
    const pos=new T.BufferAttribute(planes(p.pos,p.n,3,p.f),3,true),oct=new T.BufferAttribute(planes(p.nor,p.n,2),2),uv=new T.BufferAttribute(planes(p.uv,p.n,2),2),sp=new T.BufferAttribute(spot,1);sp.gpuType=T.IntType
    const corners=unpack(cut(p.ix),p.ix[2])
    const index=new T.BufferAttribute(p.n<65536?new Uint16Array(corners):corners,1),from:number[][]=[],whole:number[]=[];{let o=0;for(const l of p.cn){whole.push(o);from.push(l.map(c=>{const a=o;o+=c;return a}));}whole.push(o)}
    const count=p.crowd?p.count!:p.inst!.length,m=p.crowd?new Float32Array(cut(p.m!).slice().buffer):null,pz=p.crowd?cut(p.pz!):null,zn=p.crowd?cut(p.zn!):null
    const mid=new T.Vector3(...p.ball[0].slice(0,3)),rad=p.ball[0][3]
    const entries:Entry[]=[],cells=new Map<string,Entry>(),cuts:Cut[]=[],darks:Cut[]=[],kind_=index.array instanceof Uint16Array?0x1403:0x1405,wide=index.array.BYTES_PER_ELEMENT
    const pieces=(own:Entry[],id:number,mat:T.RawShaderMaterial,full:boolean)=>{
      const g=new T.InstancedBufferGeometry();g.setAttribute('position',pos);if(full){g.setAttribute('oct',oct);g.setAttribute('uv',uv);g.setAttribute('spot',sp)}g.setAttribute('id',new T.InstancedBufferAttribute(new Float32Array([id]),1));g.setIndex(index);g.instanceCount=1
      const N=own.length,c:Cut={mesh:mesh(g,mat,p),geometry:g,starts:new Int32Array(N),counts:new Int32Array(N),ones:new Int32Array(N).fill(1),n:0,entries:own}
      c.mesh.onAfterRender=gl_=>{
        if(c.n<2)return
        const gl=gl_.getContext() as WebGL2RenderingContext;if(many===undefined)many=gl.getExtension('WEBGL_multi_draw')
        if(many){for(let i=1;i<c.n;i++)offsets[i-1]=c.starts[i]*wide;many.multiDrawElementsInstancedWEBGL(gl.TRIANGLES,c.counts,1,kind_,offsets,0,c.ones,0,c.n-1)}
        else for(let i=1;i<c.n;i++)gl.drawElementsInstanced(gl.TRIANGLES,c.counts[i],kind_,c.starts[i]*wide,1)
      }
      heavy.set(c.mesh,c)
      if(full){c.first=mesh(g,firstMat,p);c.first.visible=false;c.first.onAfterRender=c.mesh.onAfterRender}
      return c
    }
    for(let c=0;c<count;c++){
      const id=at++,a=id*16,l=p.crowd?null:p.inst![c];let probe:number,zone:number
      if(l){for(let k=0;k<12;k++)data[a+k]=l[k] as number;data[a+12]=l[12] as number;probe=l[13] as number;zone=l[14] as number
        const d=l[15] as [string,...(number|string)[]]|null
        if(d&&(d[0]==='door'||d[1]!=='Wing root')){const f=(l.slice(0,12) as number[]),rest=new T.Matrix4().set(f[0],f[1],f[2],f[3],f[4],f[5],f[6],f[7],f[8],f[9],f[10],f[11],0,0,0,1);moving.push(d[0]==='door'?{id,rest,door:d[1] as number}:{id,rest,wing:{what:d[1] as string,k:d[2] as number,side:d[3] as string}})}
      }else{data.set(m!.subarray(c*12,c*12+12),a);data[a+12]=p.base!<0?-1:p.base!+c*p.nc;probe=pz![c];zone=zn![c]}
      data[a+13]=probe;data[a+14]=gi
      const s=Math.hypot(data[a],data[a+4],data[a+8]),x=data[a]*mid.x+data[a+1]*mid.y+data[a+2]*mid.z+data[a+3],y=data[a+4]*mid.x+data[a+5]*mid.y+data[a+6]*mid.z+data[a+7],z=data[a+8]*mid.x+data[a+9]*mid.y+data[a+10]*mid.z+data[a+11],r=rad*s
      if(gi===head.fur.group)furIds.push(id)
      if(p.cut){
        const own=p.ball.map((b,piece)=>({ids:[id],x:data[a]*b[0]+data[a+1]*b[1]+data[a+2]*b[2]+data[a+3],y:data[a+4]*b[0]+data[a+5]*b[1]+data[a+6]*b[2]+data[a+7],z:data[a+8]*b[0]+data[a+9]*b[1]+data[a+10]*b[2]+data[a+11],r:b[3]*s,one:b[3]*s,zone,part:gi,bit:bits++,piece}))
        cuts.push(pieces(own,id,solidMat,true));darks.push(pieces(own,id,darkMat,false),pieces(own,id,darkMat,false))
        entries.push(...own);continue
      }
      if(!p.crowd){entries.push({ids:[id],x,y,z,r:zone===10?r+(Math.abs(x)>9?1:0):r,one:r,zone,part:gi,bit:bits++,piece:0});continue}
      const key=[Math.floor(x/2),Math.floor(y/2),Math.floor(z/2),zone].join(),e=cells.get(key)
      if(!e)cells.set(key,{ids:[id],x,y,z,r,one:r,zone,part:gi,bit:bits++,piece:0})
      else{const d=Math.hypot(x-e.x,y-e.y,z-e.z);if(d+r>e.r){const R=(e.r+d+r)/2,k=(R-e.r)/Math.max(d,1e-6);e.x+=(x-e.x)*k;e.y+=(y-e.y)*k;e.z+=(z-e.z)*k;e.r=R}e.ids.push(id)}
    }
    entries.push(...cells.values());triangles+=p.k/3*count
    const make=(l:number,mat:T.RawShaderMaterial,full:boolean):Set_=>{
      const g=new T.InstancedBufferGeometry();g.setAttribute('position',pos);if(full){g.setAttribute('oct',oct);g.setAttribute('uv',uv);g.setAttribute('spot',sp)}
      const id=new T.InstancedBufferAttribute(new Float32Array(count),1);id.setUsage(T.DynamicDrawUsage);g.setAttribute('id',id);g.setIndex(index);g.setDrawRange(whole[l],whole[l+1]-whole[l]);g.instanceCount=0;const first=full&&!clear?mesh(g,firstMat,p):undefined;if(first)first.visible=false;return {geometry:g,id,mesh:mesh(g,mat,p),first}
    }
    const screw=p.name.startsWith('Screw'),g:Group={entries,sets:p.cut?[]:p.lv.map((_,l)=>make(l,clear?glassMat:solidMat,true)),cuts,from,glass:clear,screw,shape:p,care:clear||/^\w+\/(?!outside)/.test(p.name)?6:1}
    for(const q of [...g.sets,...cuts]){(clear?glass:solid).add(q.mesh);if(q.first)solid.add(q.first)}
    if(!clear&&!screw){
      // The near map has points of 5 mm; the last list of triangles is made for the wide one, with points of 16 mm.
      const a=p.lv.reduce((a,x,l)=>x<=(p.crowd?.008:.0021)?l:a,0),b=p.lv.length;g.shade=[{level:a,cuts:darks.filter((_,i)=>!(i&1)),set:p.cut?undefined:make(a,darkMat,false)},{level:b,cuts:darks.filter((_,i)=>i&1),set:p.cut?undefined:make(b,darkMat,false)}]
      ;[nearShade,farShade].forEach((q,i)=>{const w=g.shade![i];if(w.set)q.scene.add(w.set.mesh);for(const c of w.cuts)q.scene.add(c.mesh)})
    }
    groups.push(g)
  }
  await breathe()
  // ---- things that move: doors that open by themselves, wings that fold
  const M=new T.Matrix4(),R=new T.Matrix4(),doors=Object.entries(head.doors).map(([k,[m,open,slide]])=>{const hinge=new T.Matrix4().fromArray(m).transpose();return {k:Number(k),hinge,back:hinge.clone().invert(),open,slide:!!slide,now:slide?1:0,want:0,at:new T.Vector3().setFromMatrixPosition(hinge)}})
  const wing=Object.fromEntries(Object.entries(head.wings).map(([k,m])=>[k,new T.Matrix4().fromArray(m).transpose()]))
  const write=(id:number,m:T.Matrix4)=>{const e=m.elements,a=id*16;for(let r=0;r<3;r++)for(let c=0;c<4;c++)data[a+r*4+c]=e[c*4+r]}
  // Blender turns up into z; the page has y up.
  const turned=new T.Matrix4().set(1,0,0,0,0,0,1,0,0,-1,0,0,0,0,0,1)
  let wingOpen=1
  const entryOf=new Map<number,Entry>();for(const g of groups)for(const e of g.entries)if(e.ids.length===1)entryOf.set(e.ids[0],e)
  function foldWings(t:number){
    // As in bow/nasa.py: 13 folds of two sheets each, on a mast that comes out of its canister.
    wingOpen=t;const PH=1.02,X0=12.85,wide=2*PH-.0016,bay=wide/2,P=.016+(wide-.016)*t,up=Math.sqrt(Math.max(0,PH*PH-P*P/4)),lean=Math.atan2(up,P/2)
    for(const m of moving)if(m.wing){
      const {what,k,side}=m.wing;let l=[X0+(k-1)*P,0,0],ry=0,r=4
      if(what==='Panela')ry=-lean;else if(what==='Panelb'){l=[l[0]+P/2,0,up];ry=lean}
      else if(what==='Mast bay'){l=[Math.max(X0-1.24,X0+(k-1)*bay-(1-t)*(26*bay-.05)),0,0];r=.9}else l=[X0+13*P,0,0]
      M.makeRotationY(ry);M.setPosition(l[0],l[1],l[2]);M.premultiply(wing[side]);write(m.id,M);const e=entryOf.get(m.id);if(e){e.x=M.elements[12];e.y=M.elements[13];e.z=M.elements[14];e.r=r}
    }
    copies.needsUpdate=true;stale=true;nearShade.again();farShade.again()
  }
  function openDoors(who:T.Vector3|null,dt:number){
    let busy=false
    for(const d of doors){
      if(who)d.want=Math.abs(who.y-1.4-d.at.y)<1.2&&Math.hypot(who.x-(d.slide?0:d.at.x),who.z-d.at.z)<(d.slide?2.3:1.45)?1:0
      if(Math.abs(d.now-d.want)<.001)continue
      const v=dt/(d.slide?1.15:.9);d.now+=T.MathUtils.clamp(d.want-d.now,-v,v);busy=true;const e=d.now*d.now*(3-2*d.now)
      if(d.slide)R.makeTranslation(d.open*(e-1),0,0);else R.makeRotationZ(d.open*e);M.copy(d.hinge).multiply(R).multiply(d.back);for(const m of moving)if(m.door===d.k){const w=M.clone().multiply(m.rest);write(m.id,w);const q=entryOf.get(m.id);if(q)q.r=2.6}
    }
    if(busy){copies.needsUpdate=true;stale=true}
    return busy
  }
  for(const e of entryOf.values())if(moving.some(m=>m.id===e.ids[0]&&m.door))e.r=2.6
  // ---- sheepskin
  {
    const f=head.fur,q=planes(f.pos,f.n*5,3),rb=cut(f.root),V=f.n*10,pos=new Uint16Array(V*3),next=new Uint16Array(V*3),side=new Float32Array(V*3),own=new Float32Array(V),t=new Uint32Array(f.n*24)
    // The hairs lie shuffled, so that any first part of them covers the whole skin.
    let leap=Math.floor(f.n*.6180339);const common=(a:number,b:number):number=>b?common(b,a%b):a;while(common(leap,f.n)>1)leap++
    for(let i_=0,v=0,e=0;i_<f.n;i_++)for(let k=0,i=i_*leap%f.n;k<5;k++){const a=(i*5+k)*3,b=k<4?a+3:a-3;for(const s of [-1,1]){for(let c=0;c<3;c++){pos[v*3+c]=q[a+c];next[v*3+c]=q[b+c]}side.set([s,k/4,k<4?1:-1],v*3);own[v]=rb[i]|rb[f.n+i]<<8;v++}if(k<4){const o=(i_*5+k)*2;t.set([o,o+1,o+2,o+1,o+3,o+2],e);e+=6}}
    const attributes={position:new T.BufferAttribute(pos,3,true),next:new T.BufferAttribute(next,3,true),side:new T.BufferAttribute(side,3),root:new T.BufferAttribute(own,1)},corners=new T.BufferAttribute(t,1);triangles+=f.n*8*furIds.length
    fur=still(new T.Group())
    for(const [i,id] of furIds.entries()){
      const g=new T.InstancedBufferGeometry();for(const [k,a] of Object.entries(attributes))g.setAttribute(k,a);g.setIndex(corners);g.setAttribute('id',new T.InstancedBufferAttribute(new Float32Array([id]),1));g.instanceCount=1
      const mat=new T.RawShaderMaterial({name:'sheepskin',glslVersion:T.GLSL3,side:T.DoubleSide,vertexShader:furVertex,fragmentShader:define(furFragment),uniforms:{...uniforms,box:{value:new T.Vector4(...f.lo,f.size)},part:{value:new T.Vector2(1,f.n)}}}),m=still(new T.Mesh(g,mat)),e=groups[f.group].entries[i];m.renderOrder=900;fur.add(m);skins.push({mesh:m,entry:e,part:mat.uniforms.part.value as T.Vector2})
    }
    solid.add(fur)
  }
  // ---- the picture itself: a hole, the painter puts the film in at the very end
  const hole=still(new T.Mesh(new T.PlaneGeometry(screen.half*2,screen.high*2).translate(screen.x,screen.y,screen.z),new T.RawShaderMaterial({name:'film',glslVersion:T.GLSL3,vertexShader:'precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;out vec4 pixel;void main(){pixel=vec4(0.);}'})))
  hole.renderOrder=901;hole.visible=false;solid.add(hole)
  // ---- plain stand-ins: they tell the Earth and the lens flare what is out of sight
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(new Float32Array(cut(head.proxy.pos).slice().buffer),3));pg.addGroup(0,head.proxy.fixed,0);pg.addGroup(head.proxy.fixed,head.proxy.n-head.proxy.fixed,1);const plain=()=>new T.MeshBasicMaterial({color:0,side:T.DoubleSide}),guest=plain(),proxy=still(new T.Mesh(pg,[plain(),guest]))
  // ---- choosing what to draw
  const shown={ship:true,screen:false,small:true,fine:true,all:false},pickFrustum=new T.Frustum(),pv=new T.Matrix4(),lastView=new Float32Array(17)
  let picked:(Set_|Cut)[]=[]
  let stale=true,count=0,lastZone=-1,tall=1080
  // care: walls, floors and ceilings carry the soft light of the room on their corners, and glass lives from its curves: these stay whole much longer.
  const LOD=1250
  const fill=(s:Set_|undefined,ids:number[])=>{if(!s)return;const a=s.id.array as Float32Array;let same=s.geometry.instanceCount===ids.length;for(let i=0;i<ids.length;i++)if(a[i]!==ids[i]){a[i]=ids[i];same=false}s.geometry.instanceCount=ids.length;s.mesh.visible=ids.length>0;if(!same){s.id.clearUpdateRanges();s.id.addUpdateRange(0,ids.length);s.id.needsUpdate=true}}
  const exists=(zone:number)=>(zone!==9||shown.ship)&&(zone!==11||shown.screen)
  // ---- what can be seen from here, worked out beforehand by see.cpp: a bit for every piece, for every place 1.45 m wide
  // in the station and for 216 directions around it.
  const wide_=head.see.wide,rows_=head.see.rows,where=new Uint16Array(cut(head.see.map).slice().buffer),views=new Uint8Array(rows_*wide_)
  {const b=cut(head.see.bits);for(let r=0;r<rows_;r++)for(let k=0;k<wide_;k++)views[r*wide_+k]=b[k*rows_+r]^(r?views[(r-1)*wide_+k]:0)}
  function seenFrom(p:T.Vector3){
    if(shown.all)return null
    let k=-1
    if(zoneAt(p)!==7){const i=Math.floor((p.x+5.8)/1.45),j=Math.floor((p.y+4)/1.45),l=Math.floor((p.z+5.8)/1.45);if(i>=0&&j>=0&&l>=0&&i<8&&j<7&&l<24)k=(l*7+j)*8+i}
    else{const d=[p.x,p.y-.3,p.z-11.5],a=d.map(Math.abs),m=a[0]>=a[1]&&a[0]>=a[2]?0:a[1]>=a[2]?1:2;if(Math.hypot(...d)>=15){const q=(v:number)=>Math.min(5,Math.max(0,Math.floor((v/a[m]+1)*3)));k=1344+((m*2+(d[m]>0?1:0))*6+q(d[(m+2)%3]))*6+q(d[(m+1)%3])}}
    const row=k<0?0:where[k];return row?views.subarray((row-1)*wide_,row*wide_):null
  }
  // Shapes with many small triangles hide little and cost much: these are not drawn twice.
  let depthFirst=true;const pays=new Set<T.Mesh>()
  function first(on:boolean){if(on!==depthFirst){depthFirst=on;for(const m of pays)m.visible=on}}
  // on: of everything solid only how far away it is, and glass only in front of somebody (painter.ts, guests.ts).
  glassMat.stencilFunc=T.EqualStencilFunc;glassMat.stencilRef=1;glassMat.stencilWriteMask=0
  // before: where in the picture the guests are, and how far away at most. Only what may hide one of them is drawn.
  const spot=new T.Vector4(),sight=new T.Matrix4()
  function bare(on:boolean,camera?:T.PerspectiveCamera,before:readonly Place[]=[],again=false){
    if(on&&camera)sight.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    const tall=(camera?.projectionMatrix.elements[5]??1)*.5,wide=(camera?.projectionMatrix.elements[0]??1)*.5
    const matters=(d:number,e:Entry)=>{
      spot.set(e.x,e.y,e.z,1).applyMatrix4(sight);if(spot.w<e.r*1.5)return true
      const x=spot.x/spot.w*.5+.5,y=spot.y/spot.w*.5+.5,h=e.r*tall/(spot.w-e.r),w=e.r*wide/(spot.w-e.r)
      return before.some(b=>d<b.far&&x+w>b.x0&&x-w<b.x1&&y+h>b.y0&&y-h<b.y1)
    }
    for(const q of picked)if(q.first){
      const l=q.list!
      if('n' in q){
        if(on){
          if(!q.some||again){
            q.starts[0]=q.geometry.drawRange.start;q.whole={n:q.n,starts:q.starts,counts:q.counts}
            const keep:number[]=[];l.forEach(([d,e],i)=>{if(matters(d,e))keep.push(i)})
            q.some={n:keep.length,starts:Int32Array.from(keep,i=>q.starts[i]),counts:Int32Array.from(keep,i=>q.counts[i])}
          }
          Object.assign(q,q.some)
        }else if(q.whole)Object.assign(q,q.whole)
        if(q.n&&q.whole)q.geometry.setDrawRange(q.starts[0],q.counts[0])
        q.first.visible=q.n>0
      }else{
        // Copies are one list for the card: up to the last one that matters.
        if(on&&(q.near===undefined||again)){q.near=0;let n=0;for(const [d,e] of l){n+=e.ids.length;if(matters(d,e))q.near=n}}
        q.geometry.instanceCount=on?q.near!:l.reduce((n,x)=>n+x[1].ids.length,0)
        q.first.visible=q.geometry.instanceCount>0
      }
      q.mesh.visible=!on;if(!on)q.first.visible=depthFirst&&pays.has(q.first)
    }
    for(const s of skins){s.mesh.material.colorWrite=!on;s.mesh.renderOrder=on?-1:900}
    // Here it has to be exact: nothing is drawn on top of it that could be just as far away.
    firstMat.polygonOffset=!on;glassMat.stencilWrite=on
  }
  function choose(eye:T.Vector3,frustum:T.Frustum|null,pixels:number,zone:number,limit=1e9){
    // pixels: how many of them one metre takes up, one metre away
    // plain: the same for the choice of plainer shapes; on a very fine screen these may come a little sooner.
    count=0;const plain=pixels*Math.min(1,(shown.fine?2200:LOD)/tall),planes=frustum?.planes,mask=sees[zone],ranked:[number,Set_|Cut][]=[],row=seenFrom(eye)
    const worth=(q:Set_|Cut,wide:number,tri:number)=>{const m=q.first;if(!m)return;if(frustum&&q.mesh.visible&&wide*pixels*pixels>=tri)pays.add(m);else pays.delete(m);m.visible=depthFirst&&pays.has(m)}
    for(const g of groups){
      const lv=g.shape.lv,care=g.care,lists:[number,Entry][][]=lv.map(()=>[]),area:number[]=lv.map(()=>0)
      const test=(e:Entry)=>{
        if(!mask[e.zone]||!exists(e.zone)||row&&!(row[e.bit>>3]>>(e.bit&7)&1))return -1
        const dx=e.x-eye.x,dy=e.y-eye.y,dz=e.z-eye.z,d=Math.max(.05,Math.sqrt(dx*dx+dy*dy+dz*dz)-e.r)
        if(d>limit||e.one*2*pixels/d<1.3)return -1
        if(planes)for(const p of planes)if(p.normal.x*e.x+p.normal.y*e.y+p.normal.z*e.z+p.constant<-e.r)return -1
        return d
      }
      const level=(d:number)=>{let l=lv.length-1;while(l&&lv[l]*care*plain/d>=(l>1?1.05:.85))l--;return l}
      if(!g.screw||shown.small){
        for(const c of g.cuts){
          const l:[number,Entry][]=[];let wide=0,tri=0;for(const e of c.entries){const d=test(e);if(d>=0){l.push([d,e]);wide+=Math.min(1,e.r/d)**2}}
          l.sort((a,b)=>a[0]-b[0]);c.n=l.length;c.mesh.visible=c.n>0;if(!c.n){worth(c,0,1);continue}
          l.forEach(([d,e],i)=>{const q=level(d),n=g.shape.cn[q][e.piece];if(i)c.starts[i]=g.from[q][e.piece];else c.geometry.setDrawRange(g.from[q][e.piece],n);c.counts[i]=n;tri+=n/3});count+=tri;c.list=l;c.some=c.whole=undefined
          worth(c,wide,tri);ranked.push([l[0][0],c])
        }
        if(!g.cuts.length)for(const e of g.entries){const d=test(e);if(d>=0){const k=level(d);lists[k].push([d,e]);area[k]+=e.ids.length*Math.min(1,e.one/d)**2}}
      }else for(const c of g.cuts){c.n=0;c.mesh.visible=false;worth(c,0,1)}
      g.sets.forEach((s,k)=>{const l=lists[k];l.sort((a,b)=>a[0]-b[0]);const o:number[]=[];for(const q of l)for(const i of q[1].ids)o.push(i);fill(s,o);s.list=l;s.near=undefined;const tri=o.length*s.geometry.drawRange.count/3;count+=tri;if(!g.glass)worth(s,area[k],tri);if(!g.glass&&l.length)ranked.push([l[0][0]+k*.005,s])})
    }
    ranked.sort((a,b)=>a[0]-b[0]);ranked.forEach(([,q],i)=>{q.mesh.renderOrder=i;if(q.first)q.first.renderOrder=i-1e4})
    if(frustum)picked=ranked.map(r=>r[1])
    fur.visible=mask[0]&&shown.small&&Math.hypot(eye.x,eye.y-2,eye.z-4)<16
    // Hairs thinner than a point of the picture: fewer of them, as much wider. The last ones in the list grow thin before they go.
    if(fur.visible)for(const s of skins){const e=s.entry,d=Math.max(.05,Math.hypot(e.x-eye.x,e.y-eye.y,e.z-eye.z)-e.r);s.mesh.visible=!(row&&!(row[e.bit>>3]>>(e.bit&7)&1))&&!planes?.some(p=>p.normal.x*e.x+p.normal.y*e.y+p.normal.z*e.z+p.constant<-e.r);s.part.x=Math.min(1,Math.max(.12,.0014*pixels/d));s.mesh.geometry.setDrawRange(0,Math.ceil(head.fur.n*s.part.x)*24);if(s.mesh.visible)count+=head.fur.n*s.part.x*8}
    hole.visible=shown.screen&&mask[11]
  }
  // part: only what shows in this part of the picture (painter.ts).
  const crop=new T.Matrix4()
  function pick(camera:T.PerspectiveCamera,height:number,zone:number,part:{x0:number;y0:number;x1:number;y1:number}|null=null){
    pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    if(part){const w=part.x1-part.x0,h=part.y1-part.y0;pv.premultiply(crop.set(1/w,0,0,(1-part.x0-part.x1)/w,0,1/h,0,(1-part.y0-part.y1)/h,0,0,1,0,0,0,0,1))}
    let same=!stale&&zone===lastZone&&lastView[16]===height
    for(let i=0;i<16;i++)if(Math.abs(lastView[i]-pv.elements[i])>1e-5){same=false;lastView[i]=pv.elements[i]}
    if(same)return
    lastView[16]=height;lastZone=zone;stale=false;tall=height;pickFrustum.setFromProjectionMatrix(pv);choose(camera.position,pickFrustum,height/(2*Math.tan(camera.fov*Math.PI/360)),zone)
  }
  // ---- shadows: what stands in the light of the dome you are in, and of the whole station
  let shadeZone=-1,shadeKey='',shaded=false,spare:T.WebGLRenderTarget|undefined
  const load=(o:T.Object3D)=>{const g=(o as T.Mesh).geometry as T.InstancedBufferGeometry,c=heavy.get(o);let n=g.drawRange.count*g.instanceCount;if(c)for(let i=1;i<c.n;i++)n+=c.counts[i];return n}
  // The same question that Sunshade.draw asks itself. The wide map has points of 16 mm, so it can wait twice as long.
  const due=(s:Sunshade,sun:T.Vector3)=>{const l=(s as unknown as {last:T.Vector3}).last;return !(l.angleTo(sun)<(s===farShade?.0018:.0009)&&l.lengthSq())}
  // Only what lies in the column of light that falls on the map.
  const sideA=new T.Vector3(),sideB=new T.Vector3()
  function cast(which:0|1,sun:T.Vector3,m:T.Vector3,r:number){
    sideA.set(0,0,1);if(Math.abs(sun.z)>.9)sideA.set(1,0,0);sideB.crossVectors(sun,sideA).normalize();sideA.crossVectors(sideB,sun).normalize()
    const hits=(e:Entry)=>{if(!exists(e.zone))return false;const x=e.x-m.x,y=e.y-m.y,z=e.z-m.z,q=r+e.r;return Math.abs(x*sideA.x+y*sideA.y+z*sideA.z)<q&&Math.abs(x*sideB.x+y*sideB.y+z*sideB.z)<q}
    for(const g of groups){
      const w=g.shade?.[which];if(!w)continue
      if(w.set){const l:number[]=[];if(!(which&&g.shape.crowd&&g.shape.size<.05))for(const e of g.entries)if(hits(e))for(const i of e.ids)l.push(i);fill(w.set,l)}
      const n=g.shape.cn[w.level],from=g.from[w.level]
      for(const c of w.cuts){
        c.n=0;let end=-1
        // Neighbours in the list go in one draw.
        for(const e of c.entries)if(hits(e)){if(from[e.piece]===end)c.counts[c.n-1]+=n[e.piece];else{c.starts[c.n]=from[e.piece];c.counts[c.n++]=n[e.piece]}end=from[e.piece]+n[e.piece]}
        c.mesh.visible=c.n>0;c.geometry.setDrawRange(c.starts[0],c.counts[0])
      }
    }
  }
  function shadows(gl:T.WebGLRenderer,sun:T.Vector3,zone:number){
    const k=zone===7?-2:zone===0||zone===5?0:zone===3||zone===1?2:1,key=String(shown.ship)+shown.screen
    if(k!==-2&&k!==shadeZone||key!==shadeKey){if(k!==-2)shadeZone=k;else if(shadeZone<0)shadeZone=0;shadeKey=key;(nearShade as unknown as {middle:T.Vector3}).middle.copy(middles[shadeZone]);nearShade.again();farShade.again()}
    // At once after a jump; otherwise the sun creeps on, and one map at a time follows it in steps.
    const now=(s:Sunshade)=>{const l=(s as unknown as {last:T.Vector3}).last;return !l.lengthSq()||l.angleTo(sun)>.01}
    const a=now(nearShade);if(a){nearShade.stop();cast(0,sun,middles[shadeZone],reach[0]);nearShade.draw(gl,sun)}
    const b=(!a||!shaded)&&now(farShade);if(b){farShade.stop();cast(1,sun,middles[2],reach[1]);farShade.draw(gl,sun)}
    shaded=true
    let done=false
    if(!a&&!b){
      if(!nearShade.busy&&!farShade.busy){
        if(due(nearShade,sun)){cast(0,sun,middles[shadeZone],reach[0]);nearShade.begin(sun,load,5)}
        else if(due(farShade,sun)){cast(1,sun,middles[2],reach[1]);farShade.begin(sun,load,8)}
      }
      const s=nearShade.busy?nearShade:farShade.busy?farShade:null
      if(s){const old=s.step(gl,spare??=Sunshade.map(shadowSize));if(old){spare=old;done=true;uniforms.sunNear.value=nearShade.target.depthTexture;uniforms.sunFar.value=farShade.target.depthTexture}}
    }
    return a||b||done
  }
  // ---- what shiny things see
  const eye=new T.CubeCamera(.05,60,probes[0]),inside=new T.Scene();inside.background=null
  const seen=boxNumbers.at.map(()=>({sun:new T.Vector3(),tone:-1,lamps:-1,screen:false,room:-1}))
  let room=0
  const partsOf=[[0],[1],[2],[4],[4,5],[5],[6]]
  function look_(gl:T.WebGLRenderer,zone:number,spot:T.Vector3,force=false){
    if(zone===6||zone===4){let best=1e9;rooms.forEach((r,i)=>{const d=Math.hypot(spot.x-r.side*2.4,spot.z-(r.lo+r.hi)/2);if(d<best){best=d;room=i}})}
    const s=uniforms.sunWay.value as T.Vector3,tone=(uniforms.sunTone.value as T.Color).g+(uniforms.earthTone.value as T.Color).g*3,lamps=uniforms.globes.value as number
    const want=force?boxNumbers.at.map((_,i)=>i):[zone,...[0,1,2,3,4,5,6].filter(i=>i!==zone&&sees[zone][[0,1,2,4,5,7,6][i]])].filter(z=>z<7)
    for(const z of want){
      const q=seen[z];if(!force&&s.angleTo(q.sun)<.02&&Math.abs(tone-q.tone)<.04+.06*q.tone&&Math.abs(lamps-q.lamps)<.08&&q.screen===shown.screen&&(z!==6||q.room===room))continue
      q.sun.copy(s);q.tone=tone;q.lamps=lamps;q.screen=shown.screen;q.room=room
      if(z===6){const r=rooms[room],b=uniforms.boxAt.value as T.Vector3[];b[6].set(r.side*2.4,-2.2,(r.lo+r.hi)/2);(uniforms.boxLo.value as T.Vector3[])[6].set(r.side>0?.8:-4.4,-3.8,r.lo);(uniforms.boxHi.value as T.Vector3[])[6].set(r.side>0?4.4:-.8,-.95,r.hi)}
      const parent=solid.parent,auto=gl.autoClear,color=gl.getClearColor(new T.Color()),alpha=gl.getClearAlpha(),was=shown.small
      eye.renderTarget=probes[z];eye.position.copy((uniforms.boxAt.value as T.Vector3[])[z]);eye.updateMatrixWorld();shown.small=false;choose(eye.position,null,120,[0,1,2,3,4,5,6][z],14);shown.small=was
      inside.add(solid);uniforms.probing.value=1;for(let i=0;i<7;i++)uniforms['room'+i].value=blankCube.texture;hole.visible=false;fur.visible=false;gl.autoClear=true;gl.setClearColor(0,0);eye.update(gl,inside)
      uniforms.probing.value=0;probes.forEach((p,i)=>uniforms['room'+i].value=p.texture);gl.autoClear=auto;gl.setClearColor(color,alpha);parent?.add(solid);stale=true
      if(!force)return true
    }
    return force
  }
  void partsOf
  const floor=new Floor({...head.nav,h:planes(head.nav.at,head.nav.shape[0]*head.nav.shape[1]*head.nav.shape[2],1)})
  copies.needsUpdate=true
  // Every chair by name: where it stands and which way it looks (Blender's +Y).
  const chairs=(name:string)=>head.parts.filter(p=>p.name===name&&p.inst).slice(0,1).flatMap(p=>p.inst!.map(l=>({at:new T.Vector3(l[3] as number,l[7] as number,l[11] as number),ahead:new T.Vector3(l[1] as number,l[5] as number,l[9] as number).normalize()})))
  return {targets:[nearShade,farShade,probes,blankCube],get spare(){return spare},solidMat,define,solid,glass,proxy,chairs,uniforms,triangles,floor,shown,pick,first,bare,shadows,look:look_,foldWings,openDoors,zoneAt,doors,groups,sees:(zone:number)=>sees[zone][0],
    get count(){return count},get wings(){return wingOpen},again(){nearShade.again();farShade.again()},refresh(){guest.visible=shown.ship;stale=true;shadeKey='x'}}
}
let fur:T.Group
return {shells,patterns,patterned,createModel}
}
