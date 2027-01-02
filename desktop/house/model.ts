import * as T from 'three'
import {file} from '../station/prototypes/files'
import {fill} from '../station/prototypes/asinema/later'
import {grain,hideGrain,tile} from '../station/prototypes/station/grain'
import {Sunshade} from '../station/prototypes/planetoid/sunshade'
import {fragment,glassFragment,shadowVertex,vertex} from '../station/prototypes/station/skins'
import {boxNumbers} from './light'
import {boxes,seats} from './plan'
import {names,skinTable} from './skins'

// Opens house.bin (make/pack.ts). Every shape is there once; chairs, bottles and leaves are copies of it.
type Span=[number,number]
type Part={name:string;glass:number;n:number;lo:number[];size:number;us:number;pos:Span;oct:Span;uv:Span;mats:string[];skin:Span;patch:Span;nc:number;base:number;levels:[number,number,number][];copies:Span;zones:Span;count:number;leaf:number;tree:number}
type Head={parts:Part[];patches:number;lampMax:number;light:Span}
type Entry={ids:number[];x:number;y:number;z:number;r:number;part:number}
type Draw={level:number;mesh:T.Mesh;first?:T.Mesh;geometry:T.InstancedBufferGeometry;id:T.InstancedBufferAttribute}
export type Guest={at:T.Vector4}
export function houseKit(guests:number){
  const patterns={tile:tile(grain,1024),hide:tile(hideGrain,512)},patterned=fill(),uniforms:Record<string,T.IUniform>={}
  const define=(s:string)=>s.replaceAll('LAMPS','1.0000')
  const solidMat=new T.RawShaderMaterial({name:'house',glslVersion:T.GLSL3,side:T.DoubleSide,vertexShader:vertex,fragmentShader:define(fragment),uniforms})
  const glassMat=new T.RawShaderMaterial({name:'house glass',glslVersion:T.GLSL3,side:T.DoubleSide,vertexShader:vertex,fragmentShader:define(glassFragment),uniforms,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor})
  // First only how far away everything is, so that the large shader never paints a point that something else covers.
  const firstMat=new T.RawShaderMaterial({name:'house first',glslVersion:T.GLSL3,colorWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2,vertexShader:shadowVertex,fragmentShader:'precision highp float;void main(){}',uniforms})
  // Leaves move in the wind, so there the same shader has to say where they are.
  const leafFirst=new T.RawShaderMaterial({name:'leaves first',glslVersion:T.GLSL3,colorWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2,vertexShader:vertex,fragmentShader:'precision highp float;void main(){}',uniforms})
  const darkMat=new T.RawShaderMaterial({name:'house shadow',glslVersion:T.GLSL3,colorWrite:false,side:T.DoubleSide,vertexShader:shadowVertex,fragmentShader:'precision highp float;void main(){}',uniforms})
  function shells(){
    const g=new T.BufferGeometry(),all=new T.Scene();g.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3))
    for(const m of [solidMat,glassMat,firstMat,leafFirst]){const o=new T.Mesh(g,m);o.frustumCulled=false;all.add(o)}
    return all
  }
  async function open(shared:Record<string,T.IUniform>,shadow:number){
    const raw=new Uint8Array(await new Response(new Blob([await file('house.bin')]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())
    const size=new DataView(raw.buffer).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(raw.subarray(4,4+size))) as Head,bytes=raw.subarray(4+size),cut=(r:readonly number[])=>bytes.subarray(r[0],r[0]+r[1])
    const planes=(r:Span,n:number,w:number)=>{const b=cut(r),out=new Uint16Array(n*w);for(let k=0;k<w;k++){const l=2*k*n,h=l+n;let v=0;for(let i=0;i<n;i++){const z=b[l+i]|b[h+i]<<8;v+=z>>>1^-(z&1);out[i*w+k]=v&65535}}return out}
    const order=(r:readonly number[],k:number)=>{const b=cut(r),out=new Uint32Array(k);let v=0;for(let i=0;i<k;i++){const z=b[i]|b[k+i]<<8|b[2*k+i]<<16;v+=z>>>1^-(z&1);out[i]=v}return out}
    // ---- the soft light. First above, horizon, below; then the lamps.
    const n=head.patches,w=4096,h=Math.ceil(n/w),lb=cut(head.light),A=new Uint8Array(w*h*4),B=new Uint8Array(w*h*4)
    {const v=[0,0,0,0,0,0];for(let i=0;i<n;i++){for(let k=0;k<6;k++)v[k]=v[k]+lb[k*n+i]&255;const a=i*4;A.set([v[0],v[1],v[2],255],a);B.set([v[3],v[4],v[5],255],a)}}
    const table=(d:Uint8Array<ArrayBuffer>)=>{const t=new T.DataTexture(d,w,h);t.needsUpdate=true;return t}
    const probes=boxes.map(()=>new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})),blankCube=new T.WebGLCubeRenderTarget(4)
    const reach=[7.2,16.5],nearShade=new Sunshade(shadow,new T.Vector3(0,1.2,2.6),reach[0],22),farShade=new Sunshade(shadow,new T.Vector3(0,1,2.4),reach[1],26)
    const look:T.Vector4[]=[];for(const k of names){const l=skinTable[k];look.push(new T.Vector4(l[0],l[1],l[2],l[3]),new T.Vector4(l[4],l[5],l[6],l[7]),new T.Vector4(l[8],l[9],l[10]??0,0))}
    const total=head.parts.reduce((s,p)=>s+p.count,0),rows=Math.ceil(total/1024),data=new Float32Array(4096*rows*4),copies=new T.DataTexture(data,4096,rows,T.RGBAFormat,T.FloatType)
    const sizes=new Float32Array(head.parts.length*8);head.parts.forEach((p,i)=>sizes.set([p.lo[0],p.lo[1],p.lo[2],p.size,p.us],i*8))
    const shapes=new T.DataTexture(sizes,head.parts.length*2,1,T.RGBAFormat,T.FloatType);shapes.needsUpdate=true
    Object.assign(uniforms,{...shared,baked:{value:table(A)},bakedLamps:{value:table(B)},lampMax:{value:head.lampMax},tile:{value:patterns.tile},hide:{value:patterns.hide},copies:{value:copies},shapes:{value:shapes},look:{value:look},probing:{value:0},finer:{value:new T.Vector2(1,0)},expose:{value:1},night:{value:0},breeze:{value:0},debug:{value:0},sunNear:{value:nearShade.target.depthTexture},sunFar:{value:farShade.target.depthTexture},nearMatrix:{value:nearShade.matrix},farMatrix:{value:farShade.matrix},shadowTexel:{value:new T.Vector2(1/shadow,1/shadow)},shadowReach:{value:new T.Vector2(...reach)},lampGain:{value:boxNumbers.lamps.slice()},crowd:{value:0},crowdShade:{value:nearShade.target.depthTexture},crowdMatrix:{value:new T.Matrix4()},guestN:{value:0},guestAt:{value:Array.from({length:guests},()=>new T.Vector4())}})
    probes.forEach((p,i)=>uniforms['room'+i]={value:p.texture})
    const still=<M extends T.Object3D>(m:M)=>{m.frustumCulled=false;m.matrixAutoUpdate=false;return m}
    const solid=new T.Group(),glass=new T.Group(),sets:{part:Part;entries:Entry[];lanes:[Draw[],Draw[]];lists:number[][]}[]=[],mirrored=new T.Group()
    let at=0,since=performance.now()
    for(const [gi,p] of head.parts.entries()){
      if(performance.now()-since>10){await new Promise<void>(done=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();done()};c.port2.postMessage(0)});since=performance.now()}
      const skin=cut(p.skin),patch=order(p.patch,p.n),spot=new Uint32Array(p.n),ids=p.mats.map(m=>names.indexOf(m));for(let i=0;i<p.n;i++)spot[i]=(ids[skin[i]]<<24|(p.glass?0xffffff:patch[i]))>>>0
      const pos=new T.BufferAttribute(planes(p.pos,p.n,3),3,true),oct=new T.BufferAttribute(planes(p.oct,p.n,2),2),uv=new T.BufferAttribute(planes(p.uv,p.n,2),2),sp=new T.BufferAttribute(spot,1);sp.gpuType=T.IntType
      const m=new Int16Array(planes(p.copies,p.count,12).buffer),zones=cut(p.zones),entries:Entry[]=[],mid=new T.Vector3(),a_=pos.array as Uint16Array
      {const hi=[0,0,0];for(let i=0;i<a_.length;i++)hi[i%3]=Math.max(hi[i%3],a_[i]);mid.set(p.lo[0]+hi[0]/131070*p.size,p.lo[1]+hi[1]/131070*p.size,p.lo[2]+hi[2]/131070*p.size);var rad=Math.hypot(...hi)/131070*p.size}
      const trees=new Map<string,Entry>()
      for(let c=0;c<p.count;c++){
        const id=at++,a=id*16;for(let k=0;k<12;k++)data[a+k]=m[c*12+k]/(k%4===3?2000:8192);data[a+12]=p.glass?-1:p.base+c*p.nc;data[a+13]=zones[c];data[a+14]=gi
        const s=Math.hypot(data[a],data[a+4],data[a+8]),at_=(k:number)=>data[a+k]*mid.x+data[a+k+1]*mid.y+data[a+k+2]*mid.z+data[a+k+3],x=at_(0),y=at_(4),z=at_(8)
        if(!p.tree){entries.push({ids:[id],x,y,z,r:rad*s,part:gi});continue}
        // The leaves of a tree belong together.
        const key=(x>0?1:0)+'/'+(z>3?1:0),e=trees.get(key);if(e){e.ids.push(id);e.x+=x;e.y+=y;e.z+=z}else trees.set(key,{ids:[id],x,y,z,r:1.9,part:gi})
      }
      for(const e of trees.values()){e.x/=e.ids.length;e.y/=e.ids.length;e.z/=e.ids.length;entries.push(e)}
      const corners=p.levels.map(l=>{const ix=order(l,l[2]);return new T.BufferAttribute(p.n<65536?new Uint16Array(ix):ix,1)})
      // The picture and the mirrors look from different places. Each keeps its own lists, so that none has to be sent again while nobody moves.
      const lane=(mirror:boolean)=>p.levels.map((_,level):Draw=>{
        const g=new T.InstancedBufferGeometry();g.setAttribute('position',pos);g.setAttribute('oct',oct);g.setAttribute('uv',uv);g.setAttribute('spot',sp);g.setIndex(corners[level])
        const id=new T.InstancedBufferAttribute(new Float32Array(p.count),1);id.setUsage(T.DynamicDrawUsage);g.setAttribute('id',id);g.instanceCount=0
        const mesh=still(new T.Mesh(g,p.glass?glassMat:solidMat));mesh.name=p.name;mesh.visible=false;(mirror?mirrored:p.glass?glass:solid).add(mesh);let first:T.Mesh|undefined;if(!mirror&&!p.glass){first=still(new T.Mesh(g,p.leaf?leafFirst:firstMat));first.renderOrder=-100;first.visible=false;solid.add(first)}
        return {level,mesh,first,geometry:g,id}
      })
      const lanes:[Draw[],Draw[]]=[lane(false),p.glass?[]:lane(true)]
      // In the shadow everything is there always, in its plainest shape.
      if(!p.glass){const g=new T.InstancedBufferGeometry();g.setAttribute('position',pos);g.setIndex(corners[corners.length-1]);const all=new Float32Array(p.count).map((_,i)=>at-p.count+i);g.setAttribute('id',new T.InstancedBufferAttribute(all,1));g.instanceCount=p.count;for(const q of [nearShade,farShade])q.scene.add(still(new T.Mesh(g,darkMat)))}
      sets.push({part:p,entries,lanes,lists:corners.map(()=>[])})
    }
    copies.needsUpdate=true
    // ---- choosing what to draw
    const cone=new T.Frustum(),pv=new T.Matrix4(),ball=new T.Sphere()
    let triangles=0
    // tall: how many points the picture is high. plain: one step plainer, for mirrors.
    const asked=['','']
    function pick(camera:T.PerspectiveCamera,tall:number,plain=0,mirror=false){
      const view=[...camera.matrixWorld.elements,...camera.projectionMatrix.elements,tall].join();if(asked[+mirror]===view)return;asked[+mirror]=view
      cone.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));const eye=camera.position,sharp=tall*camera.projectionMatrix.elements[5]*.5;if(!mirror)triangles=0
      for(const s of sets){
        if(mirror&&s.part.glass)continue
        for(const l of s.lists)l.length=0
        for(const e of s.entries){
          ball.center.set(e.x,e.y,e.z);ball.radius=e.r;if(!cone.intersectsSphere(ball))continue
          // How large it is in the picture decides how fine it has to be.
          const px=sharp*e.r/Math.max(.05,ball.center.distanceTo(eye)-e.r*.5),want=(s.part.tree?px>430?0:px>95?1:2:s.part.leaf?px>105?0:px>36?1:2:px>210?0:px>70?1:2)+plain
          const l=s.lists[Math.min(s.lists.length-1,want)];for(const id of e.ids)l.push(id)
        }
        s.lanes[+mirror].forEach((d,i)=>{
          const l=s.lists[i],a=d.id.array as Float32Array;d.mesh.visible=l.length>0;if(d.first)d.first.visible=l.length>0
          let same=d.geometry.instanceCount===l.length;for(let k=0;k<l.length;k++)if(a[k]!==l[k]){a[k]=l[k];same=false}
          d.geometry.instanceCount=l.length;if(!mirror)triangles+=l.length*s.part.levels[i][2]/3
          if(!same&&l.length){d.id.clearUpdateRanges();d.id.addUpdateRange(0,l.length);d.id.needsUpdate=true}
        })
      }
    }
    // ---- the sun's shadow: new only when the sun has moved
    function shadows(r:T.WebGLRenderer,sun:T.Vector3){const a=nearShade.draw(r,sun),b=farShade.draw(r,sun);return a||b}
    // ---- what shiny things see of the two rooms: one side of a cube for every picture, all at once in the beginning
    const cam=new T.PerspectiveCamera(90,1,.05,60),sides=[[1,0,0,0,-1,0],[-1,0,0,0,-1,0],[0,1,0,0,0,1],[0,-1,0,0,0,-1],[0,0,1,0,-1,0],[0,0,-1,0,-1,0]] as const,v=new T.Vector3(),inside=new T.Scene()
    let due=12,mark=''
    function mirrors(r:T.WebGLRenderer,all=false){
      while(due>0){
        const k=12-due,room=k<6?0:1,side=sides[k%6],target=probes[room],was=r.getRenderTarget(),color=new T.Color(),alpha=r.getClearAlpha();r.getClearColor(color)
        cam.position.set(...boxes[room].at);cam.up.set(side[3],side[4],side[5]);cam.lookAt(v.set(...boxes[room].at).add(new T.Vector3(side[0],side[1],side[2])));cam.updateMatrixWorld()
        // While a cube is drawn it cannot be looked into.
        const rooms=['room0','room1'].map(n=>uniforms[n].value);uniforms.room0.value=uniforms.room1.value=blankCube.texture;uniforms.probing.value=1
        const parent=mirrored.parent;inside.add(mirrored);pick(cam,256,1,true)
        target.texture.generateMipmaps=k%6===5;r.setClearColor(0,0);r.setRenderTarget(target,k%6);r.clear();r.render(inside,cam);r.setRenderTarget(was);r.setClearColor(color,alpha)
        uniforms.probing.value=0;uniforms.room0.value=rooms[0];uniforms.room1.value=rooms[1];if(parent)parent.add(mirrored);else inside.remove(mirrored)
        due--;if(!all)break
      }
      return due>0
    }
    // now: a few words about the light. When they change the rooms look different too.
    function glance(now:string){if(now!==mark){mark=now;if(!due)due=12}}
    return {head,uniforms,solid,glass,mirrored,sets,pick,shadows,mirrors,glance,again(){nearShade.again();farShade.again();due=12},probes,blankCube,nearShade,farShade,get triangles(){return triangles},get due(){return due},seats}
  }
  return {open,shells,patterns,patterned,uniforms}
}
export type HouseModel=Awaited<ReturnType<ReturnType<typeof houseKit>['open']>>
