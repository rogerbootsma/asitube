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
// The seated body and head use different grids. Snap the shared ring to
// the head before posing, including the larger head size used on the rafts.
function weld(xyz:Float32Array,k:number,faces:Float32Array[],scale:number,rest:number){
 const x=xyz[k]/rest,y=xyz[k+1]/rest,z=xyz[k+2]/rest
 for(const a of faces)for(let i=0;i<a.length;i+=3){
   const d=(a[i]-x)**2+(a[i+1]-y)**2+(a[i+2]-z)**2
   if(d<2e-7){
     for(let q=0;q<3;q++)xyz[k+q]=a[i+q]*scale
     return
   }
 }
 for(let q=0;q<3;q++)xyz[k+q]*=scale/rest
}
// Apply the same rest pose to each skin vertex and its groom.
function pose(xyz:Float32Array,normal:Float32Array,k:number,arm:number,w:number,ratio:number){
 const resize=1+(ratio-1)*w
 for(let q=0;q<3;q++)xyz[k+q]*=resize
 if(!arm)return
 const a=.29*arm,c=Math.cos(a),s=Math.sin(a)
 const y=xyz[k+1]+1.91,z=xyz[k+2]-.37
 xyz[k+1]=c*y-s*z-1.91;xyz[k+2]=s*y+c*z+.37
 const n=normal[k+1];normal[k+1]=c*n-s*normal[k+2];normal[k+2]=s*n+c*normal[k+2]
}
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
 const rest=id==='monkey'?1.23:id==='gorilla'?1.24:1.13
 const facesToJoin:Float32Array[]=[]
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
   const joint=body&&neck?Float32Array.from(take(count),v=>v/255):null
   if(!body&&!eye)facesToJoin.push(xyz)
   if(frog)take(count*15)
   // Relax both forelimbs over the tube. Keep the throat and shoulders.
   if(body)for(let j=0;j<count;j++){
     const w=joint?.[j]??0
     if(w===1)weld(xyz,j*3,facesToJoin,head.scale.x,rest)
     else pose(xyz,normal,j*3,weight[j]/255,w,head.scale.x/rest)
   }
   const index=new Uint16Array(take(6*faces).buffer)
   const bitmap=await createImageBitmap(new Blob([take(bytes)],{type:'image/webp'}),{imageOrientation:'flipY'})
   const map=new T.Texture(bitmap)
   map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
   const geometry=new T.BufferGeometry()
   for(const [key,arr,n] of [['position',xyz,3],['normal',normal,3],['uv',uv,2]] as const)geometry.setAttribute(key,new T.BufferAttribute(arr,n))
   if(body)geometry.setAttribute('aux',new T.BufferAttribute(Float32Array.from(weight),1))
   geometry.setIndex(new T.BufferAttribute(index,1))
   const mat=new T.MeshPhongMaterial({map,shininess:eye?80:8,specular:eye?0xb7bdca:0x151519,side:T.DoubleSide})
   mat.color.multiplyScalar(eye?1.64:gain)
   // The monkey's nape has its own darker atlas between the crown and
   // shoulders. Match its exposure to the golden coat on both sides.
   if(id==='monkey'&&!body&&!eye&&faces<count/2){mat.color.r*=1.65;mat.color.g*=2.4;mat.color.b*=3.8}
   const mesh=new T.Mesh(geometry,mat)
   if(joint){
     geometry.setAttribute('neck',new T.BufferAttribute(joint,1))
     geometry.userData.neckJoint=head
   }
   ;(body?root:head).add(mesh)
 }
 // Each guide supplies the direction, color, surface normal and joint
 // weights of the fur. Render a small fan along the body in one draw.
 for(const body of [false,true]){
   const count=body?pelt:strands
   if(!count)continue
   const stride=body&&neck?20:19,copies=body||id==='monkey'?3:1
   const tint=!body&&id==='gorilla'?.29:1
   const data=new DataView(take(count*stride).buffer)
   const size=count*copies*2
   const xyz=new Float32Array(size*3),color=new Float32Array(size*3)
   const normal=new Float32Array(size*3),joint=new Float32Array(size),arms=new Float32Array(size)
   for(let j=0;j<count;j++){
     const k=stride*j,flags=data.getUint8(k+18),unit=flags>127?92:210
     const w=stride===20?data.getUint8(k+19)/255:0
     for(let h=0;h<copies;h++){
       const m=(j*copies+h)*6
       for(let q=0;q<3;q++){
         const tip=data.getInt8(k+9+q)/unit
         const spread=h?Math.sin(j*13.7+q*41+h*3.1):0
         xyz[m+q]=data.getInt16(k+q*2,true)/(body?2000:10000)+spread*(body?.026:.007)
         normal[m+q]=normal[m+q+3]=data.getInt8(k+12+q)/127
         const loft=body?.029:h?.016:0
         xyz[m+q+3]=xyz[m+q]+tip*(.8-.09*h)+spread*.014+normal[m+q]*loft
         const pigment=(data.getUint8(k+15+q)*tint/255)**2.2*gain
         color[m+q]=pigment*(body?.94:.76)
         color[m+q+3]=pigment*(1.2+.22*Math.sin(j*23+h))
       }
       if(body)for(const v of [m,m+3]){
         joint[v/3]=w;arms[v/3]=(flags&127)*255/127
         pose(xyz,normal,v,(flags&127)/127,w,head.scale.x/rest)
       }
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('color',new T.BufferAttribute(color,3))
   g.setAttribute('normal',new T.BufferAttribute(normal,3))
   const fur=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:body?.36:.23,depthWrite:false}))
   if(body){
     g.setAttribute('aux',new T.BufferAttribute(arms,1))
     g.setAttribute('neck',new T.BufferAttribute(joint,1))
     g.userData.neckJoint=head
   }
   ;(body?root:head).add(fur)
 }
 if(i!==raw.length)throw Error('Unknown seated model layout')
 return {root,head}
 }catch(e){clean(root);throw e}
}
