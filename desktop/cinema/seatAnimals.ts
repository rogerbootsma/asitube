// Loaded for the first animal invitation in a room. Reuse its Three instance,
// light field, depth encoding and shadow pass, and the same repaired rig as Sea.
import {seated, clean, type Loader} from '../sea/open/friends'
import type {RoomContext, Position} from '../classic/prototypes/audience/sharedSeats'

const vertex = `precision highp float;
uniform mat4 modelMatrix,viewMatrix,projectionMatrix;
uniform vec3 turnHead,shiftHead;
in vec3 position,normal;
#ifdef PELT
in vec3 color;
#else
in vec2 uv;
#endif
#ifdef THROAT
in float neck;
#endif
out vec3 world,shape,pigment;
mat2 swivel(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
vec3 tilt(vec3 v,vec3 r){
 v.xy=swivel(r.z)*v.xy;v.yz=swivel(r.x)*v.yz;v.zx=swivel(r.y)*v.zx;return v;
}
void main(){
 vec3 p=position,n=normal;
 #ifdef THROAT
 vec3 r=turnHead*neck;
 p=tilt(p,r)+shiftHead*neck;
 n=tilt(n,r);
 #endif
 #ifdef PELT
 pigment=color;
 #else
 pigment=vec3(uv,0.);
 #endif
 world=(modelMatrix*vec4(p,1.)).xyz;
 shape=mat3(modelMatrix)*n;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`

export async function makeAnimal(id:string,load:Loader,ctx:RoomContext){
 const {T,root,shade,uniforms,lighting}=ctx
 const rig=await seated(id,load)
 const body=new T.Group(),head=new T.Group()
 const angle=new T.Vector3(),offset=new T.Vector3(rig.head.position.x,rig.head.position.y,rig.head.position.z)
 const frog=id==='frog'
 head.scale.setScalar(rig.head.scale.x)
 head.position.copy(offset)
 body.add(head)
 const depth=new T.Group()
 const release:Array<()=>void>=[]
 function dispose(){
   body.removeFromParent()
   depth.removeFromParent()
   for(const free of release)free()
   clean(rig.root)
 }
 try{
   for(const part of [rig.root,rig.head])for(const src of part.children){
     if(!('geometry' in src))continue
     const item=src as import('../sea/open/mini').Mesh
     const from=item.geometry, geo=new T.BufferGeometry()
     release.push(()=>geo.dispose())
     for(const [key,a] of Object.entries(from.attributes))if(key!=='aux')geo.setAttribute(key,new T.BufferAttribute(a.array,a.itemSize))
     if(from.index)geo.setIndex(new T.BufferAttribute(from.index.array,1))
     const mat=item.material as import('../sea/open/mini').MeshPhongMaterial
     const fur=!mat.map
     const map=fur?null:new T.Texture(mat.map!.image)
     if(map){
       map.colorSpace=T.SRGBColorSpace;map.flipY=false;map.needsUpdate=true
       release.push(()=>map.dispose())
     }
     const gain=fur?new T.Vector3(1,1,1):new T.Vector3(mat.color.r,mat.color.g,mat.color.b)
     const params={
       glslVersion:T.GLSL3,side:T.DoubleSide,
       defines:{PELT:fur,THROAT:!!from.attributes.neck},
       uniforms:{...uniforms,turnHead:{value:angle},shiftHead:{value:offset},coatMap:{value:map},coatGain:{value:gain}},
       vertexShader:vertex
     }
     const skin=new T.RawShaderMaterial({...params,fragmentShader:`precision highp float;precision highp int;
precision highp samplerCube;precision highp sampler2D;
uniform vec3 cameraPosition,coatGain;
uniform sampler2D coatMap;
in vec3 world,shape,pigment;
out vec4 pixel;
${lighting}
void main(){
 vec3 norm=normalize(shape);
 #ifdef PELT
 vec3 coat=pigment;
 #else
 vec3 coat=texture(coatMap,pigment.xy).rgb*coatGain;
 if(!gl_FrontFacing)norm=-norm;
 #endif
 Light lux=lightAt(world+norm*.07,true);
 vec3 irradiance=matte(lux,norm);
 vec3 col=coat*(max(irradiance,vec3(0.))*1.45+vec3(.014,.016,.02));
 float rim=1.-abs(dot(normalize(cameraPosition-world),norm));
 col+=.12*rim*rim*max(mean(lux),vec3(0.));
 pixel=${shade?'vec4(develop(col),.94510)':'vec4(clamp(col,0.,24.),distance(cameraPosition,world))'};
}`})
     release.push(()=>skin.dispose())
     const mesh=fur?new T.LineSegments(geo,skin):new T.Mesh(geo,skin)
     mesh.renderOrder=shade?898:-1
     ;(part===rig.head?head:body).add(mesh)
     if(shade&&!fur){
       const dark=new T.RawShaderMaterial({...params,colorWrite:false,fragmentShader:'precision highp float;void main(){}'})
       const proxy=new T.Mesh(geo,dark)
       proxy.matrixAutoUpdate=false
       proxy.matrix=mesh.matrixWorld
       proxy.frustumCulled=false
       depth.add(proxy)
       release.push(()=>dark.dispose())
     }
   }
 }catch(e){dispose();throw e}
 let seat=-1
 // Root is at the base of the skull. The hip lies 0.65 m below it.
 function move(p:Position){
   seat=p.id
   const scale=frog?1.25:shade?.74:.89
   body.scale.setScalar(scale*rig.root.scale.x)
   body.position.set(p.x,p.y+(frog?.018:.65*scale),p.z)
   body.rotation.y=Math.PI+p.turn
   body.translateZ(frog?.09:0)
   root.add(body)
   shade?.add(depth)
 }
 function update(clock:number,sitting:number){
   body.visible=depth.visible=seat!==sitting
   if(!body.visible)return
   const t=clock+seat*3.13
   angle.set(-.12+.05*Math.sin(t*.81),.17*Math.sin(t*.48)+.09*Math.sin(t*.91),.035*Math.sin(t*.67))
   head.rotation.set(angle.x,angle.y,angle.z,'YXZ')
   if(shade)body.updateMatrixWorld(true)
 }
 return {dispose,move,update}
}
