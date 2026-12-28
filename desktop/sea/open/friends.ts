// Seated friends from the approved package: heads, bodies, whiskers and fur strands.
import * as T from './mini'
export const names=['tiger','dog','monkey','gorilla','frog']
export function clean(g:T.Object3D){
 g.removeFromParent()
 g.traverse(o=>{
   const m=o as T.Mesh<T.BufferGeometry,T.MeshPhongMaterial>
   m.geometry?.dispose()
   if(m.material?.map){(m.material.map.image as ImageBitmap)?.close?.();m.material.map.dispose()}
   m.material?.dispose()
 })
}
export type Loader=(name:string)=>Promise<Uint8Array>
// All actor bytes arrive from the host's integrity-checked ride. Nothing
// private, no pack origin and no fallback fetch are included in this module.
export async function seated(id:string,load:Loader){
 const raw=await load(id),frog=id==='frog'
 let i=raw.indexOf(10)+1
 const {parts,neck,strands,pelt}=JSON.parse(new TextDecoder().decode(raw.subarray(0,i)))
 const take=(size:number)=>raw.slice(i,(i+=size))
 const root=new T.Group(),head=new T.Group()
 root.add(head);root.name=id
 head.scale.setScalar(frog?1:id==='monkey'||id==='gorilla'?1.49:1.41)
 head.position.set(0,frog?0:.124,frog?0:id==='gorilla'?.22:.14)
 const scale=frog?.139:.128
 root.scale.setScalar(scale)
 const gain=[1.55,2.4,1.25,4.6,1.35][names.indexOf(id)]
 try{
 for(const [count,faces,eye,bytes,body] of parts){
   const xyz=Float32Array.from(new Int16Array(take(count*6).buffer),n=>n/(body?2000:10000))
   const uv=Float32Array.from(new Uint16Array(take(count*4).buffer),n=>n/65535)
   const normal=Float32Array.from(new Int8Array(take(count*3).buffer),n=>n/127)
   const weight=take(count)
   if(body&&neck)take(count)
   if(frog)take(count*15)
   // Relax both forelimbs over the tube. Keep the throat and shoulders.
   if(body)for(let j=0;j<count;j++){
     const a=.29*weight[j]/255,c=Math.cos(a),s=Math.sin(a),k=j*3+1
     const y=xyz[k]+1.91,z=xyz[k+1]-.37
     xyz[k]=c*y-s*z-1.91;xyz[k+1]=s*y+c*z+.37
     const n=normal[k];normal[k]=c*n-s*normal[k+1];normal[k+1]=s*n+c*normal[k+1]
   }
   const index=new Uint16Array(take(6*faces).buffer)
   const bitmap=await createImageBitmap(new Blob([take(bytes)],{type:'image/webp'}),{imageOrientation:'flipY'})
   const map=new T.Texture(bitmap)
   map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
   const geometry=new T.BufferGeometry()
   for(const [key,arr,n] of [['position',xyz,3],['normal',normal,3],['uv',uv,2]] as const)geometry.setAttribute(key,new T.BufferAttribute(arr,n))
   // How much a point belongs to the arms: on a chair they lie lower.
   if(body)geometry.setAttribute('aux',new T.BufferAttribute(Float32Array.from(weight),1))
   geometry.setIndex(new T.BufferAttribute(index,1))
   const mat=new T.MeshPhongMaterial({map,shininess:eye?80:8,specular:eye?0xb7bdca:0x151519,side:T.DoubleSide})
   mat.color.multiplyScalar(eye?1.64:body?gain*.78:gain)
   ;(body?root:head).add(new T.Mesh(geometry,mat))
 }
 // Fine silhouette strands on the face. Keep the body on its own UV atlas.
 if(strands){
   const data=new DataView(take(strands*19).buffer)
   const xyz=new Float32Array(strands*6),color=new Float32Array(strands*6)
   for(let j=0;j<strands;j++)for(let q=0;q<3;q++){
     const k=19*j,m=j*6+q
     xyz[m]=data.getInt16(k+q*2,true)/10000
     xyz[m+3]=xyz[m]+data.getInt8(k+9+q)/(data.getUint8(k+18)>127?92:210)*.8
     color[m]=color[m+3]=(data.getUint8(k+15+q)/255)**2.2*gain
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('color',new T.BufferAttribute(color,3))
   head.add(new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.23,depthWrite:false})))
 }
 if(i+(pelt||0)*(neck?20:19)!==raw.length)throw Error('Unknown seated model layout')
 return {root,head}
 }catch(e){clean(root);throw e}
}
