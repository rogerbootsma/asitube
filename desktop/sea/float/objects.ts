import * as T from 'three'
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
   geometry.setIndex(new T.BufferAttribute(index,1))
   const mat=new T.MeshPhongMaterial({map,shininess:eye?80:8,specular:eye?0xb7bdca:0x151519,side:T.DoubleSide})
   mat.color.multiplyScalar(eye?1.64:gain)
   // The monkey's nape has its own darker atlas between the crown and
   // shoulders. Match its exposure to the golden coat on both sides.
   if(id==='monkey'&&!body&&!eye&&faces<count/2)mat.color.multiply(new T.Color(1.65,2.4,3.8))
   const mesh=new T.Mesh(geometry,mat)
   if(joint){
     geometry.setAttribute('neck',new T.BufferAttribute(joint,1))
     mesh.userData.neckJoint=head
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
   const normal=new Float32Array(size*3),joint=new Float32Array(size)
   for(let j=0;j<count;j++){
     const k=stride*j,flags=data.getUint8(k+18),unit=flags>127?92:210
     const w=stride===20?data.getUint8(k+19)/255:0
     for(let h=0;h<copies;h++){
       const m=(j*copies+h)*6
       for(let q=0;q<3;q++){
         const tip=data.getInt8(k+9+q)/unit
         const spread=h?Math.sin(j*13.7+q*37+h*3.1):0
         xyz[m+q]=data.getInt16(k+q*2,true)/(body?2000:10000)+spread*.007
         normal[m+q]=normal[m+q+3]=data.getInt8(k+12+q)/127
         const loft=body?.029:h?.016:0
         xyz[m+q+3]=xyz[m+q]+tip*(.8-.09*h)+spread*.019+normal[m+q]*loft
         const pigment=(data.getUint8(k+15+q)*tint/255)**2.2*gain
         color[m+q]=pigment*.76
         color[m+q+3]=pigment*(1.2+.22*Math.sin(j*23+h))
       }
       if(body)for(const v of [m,m+3]){
         joint[v/3]=w
         pose(xyz,normal,v,(flags&127)/127,w,head.scale.x/rest)
       }
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('color',new T.BufferAttribute(color,3))
   g.setAttribute('normal',new T.BufferAttribute(normal,3))
   const fur=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:body?.46:.23,depthWrite:false}))
   if(body){
     g.setAttribute('neck',new T.BufferAttribute(joint,1))
     fur.userData.neckJoint=head
   }
   ;(body?root:head).add(fur)
 }
 if(i!==raw.length)throw Error('Unknown seated model layout')
 return {root,head}
 }catch(e){clean(root);throw e}
}
type Point=[number,number,number]
// Bake the welded vinyl panels and embellishments together, one draw per toy.
export function toy(kind:number){
 const group=new T.Group(),positions:number[]=[],normals:number[]=[],colors:number[]=[],index:number[]=[]
 const white=0xfff6df,black=0x171933,pink=0xff4578,yellow=0xffbb17
 const base=[0x04bfbd,pink,yellow,0xff672c,0x37c28e][kind]
 const dark=[0x075876,0xc21858,0xff790e,0x372545,0x106559][kind]
 const glow=[0xf7cb50,0xff9aad,0xffdf55,0xffb528,0xbcdf59][kind]
 function attach(g:T.BufferGeometry,col:number,x=0,y=0,z=0){
   const start=positions.length/3,colour=new T.Color(col)
   g.translate(x,y,z)
   const {position:p,normal:n}=g.attributes
   for(let j=0;j<p.count;j++){
     positions.push(p.getX(j),p.getY(j),p.getZ(j));normals.push(n.getX(j),n.getY(j),n.getZ(j))
     const f=T.MathUtils.clamp(.89+.31*p.getY(j)+.14*n.getY(j),.42,1.05)
     colors.push(colour.r*f,colour.g*f,colour.b*f)
   }
   for(const v of g.index!.array)index.push(v+start)
   g.dispose()
 }
 function oval(col:number,x:number,y:number,z:number,a:number,b:number,c:number,tilt=0){
   attach(new T.SphereGeometry(1,24,16).scale(a,b,c).rotateX(tilt),col,x,y,z)
 }
 function tube(col:number,r:number,...pts:Point[]){
   attach(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),32,r,12),col)
 }
 const ring=(r:number,h:number,start:number,arc:number,c:number,y=0)=>attach(new T.TorusGeometry(r,h,8,Math.max(4,Math.round((r<.6?14:22)*arc)),arc).rotateZ(start).rotateX(-Math.PI/2),c,0,y,0)
 const tau=2*Math.PI
 // Individual pressure panels bulge away from their heat-welded ends.
 // Keep the rib, the two binding stripes and the vinyl in the same mesh.
 function panel(a:number,b:number,col:number) {
   const segments=Math.max(4,Math.round((b-a)*56))
   const g=new T.TorusGeometry(.68,.251,32,segments,b-a).rotateZ(a).rotateX(-Math.PI/2)
   const {position:p,normal:n}=g.attributes
   for(let j=0;j<p.count;j++){
     const u=(j%(segments+1))/segments,theta=a+(b-a)*u
     const edge=Math.min(u,1-u),fall=Math.exp(-22*edge)
     const dip=.006*fall+.0016*Math.cos(2*tau*u)
     const nx=n.getX(j),ny=n.getY(j),nz=n.getZ(j)
     p.setXYZ(j,p.getX(j)-dip*nx,p.getY(j)-dip*ny,p.getZ(j)-dip*nz)
     const slope=(u<.5?-1:1)*fall*.26
     const s=1/Math.sqrt(1+slope*slope)
     n.setXYZ(j,(nx-slope*Math.sin(theta))*s,ny*s,(nz-slope*Math.cos(theta))*s)
   }
   attach(g,col)
 }
 for(let j=0;j<16;j++){
   const start=(j-.5)*tau/16, end=start+tau/16
   const band=j%4===0
   panel(start,end,band && (kind===0||kind===3)?white:band&&kind===4?glow:base)
   const piping=kind===0?dark:kind===3?black:glow
   if(band && (kind===0||kind>2)){
     for(const a of [start,end]){
       for(const [delta,c] of [[0,piping],[.033,kind===0?glow:base]]){
         const theta=a+delta*(a===start?-1:1)
         const trim=new T.TorusGeometry(.68,.2526,32,3,.016).rotateZ(theta-.008).rotateX(-Math.PI/2)
         attach(trim,c)
       }
     }
   }
 }
 ring(.929,.006,0,tau,dark)
 ring(.911,.004,0,tau,glow,.098)
 ring(.905,.0034,0,tau,kind===4?dark:white,.114)
 // Shallow dished seat. The raised edge disappears into the inner wall
 // of the tube, and the dimples follow the surrounding welded chambers.
 const seat=new T.SphereGeometry(1,80,28)
 const surface=seat.attributes.position
 for(let i=0;i<surface.count;i++){
   const x=surface.getX(i),y=surface.getY(i),z=surface.getZ(i)
   const r2=x*x+z*z
   const groove=(.5+.5*Math.cos(16*Math.atan2(x,z)))**5
   const rise=y>=0?r2*(.097-.012*groove):0
   surface.setXYZ(i,x*.495,.064*y+rise,z*.495)
 }
 seat.computeVertexNormals()
 attach(seat,base)
 ring(.401,.005,0,tau,dark,.097)
 ring(.39,.004,0,tau,glow,.097)
 // Reinforced grab straps with ribbed grips and circular valve cap.
 for(const side of [-1,1]){
   const angle=kind===0?side*.83:side*1.57
   const strap=(u:number,y:number):Point=>[.68*Math.sin(angle+u),y,-.68*Math.cos(angle+u)]
   for(const u of [-.20,.20]){
     const [x,y,z]=strap(u,.244)
     oval(dark,x,y,z,.073,.014,.073)
     oval(black,x,y+.012,z,.051,.012,.051)
   }
   tube(black,.021,strap(-.20,.25),strap(-.15,.307),strap(0,.32),strap(.15,.307),strap(.20,.25))
   for(let i=-3;i<=3;i++){
     const a=angle+i*.036
     attach(new T.TorusGeometry(.0218,.0037,7,14).rotateY(Math.PI/2-a),i===-3||i===3?glow:0x374056,...strap(i*.036,.32-.0008*i*i))
   }
 }
 const capX=kind===0?-.234:.22,capZ=-Math.sqrt(.68*.68-capX*capX)
 for(const [r,y,c] of [[.055,.248,dark],[.043,.255,black],[.034,.267,white],[.026,.274,dark]]){
    attach(new T.CylinderGeometry(r,r,.012,28),c,capX,y,capZ)
 }
 oval(glow,capX,.28,capZ,.018,.002,.003)
 if(kind===1||kind===2){
   const bird=kind===1,q=bird?-.55:.55,r=bird?1.03:.64
   if(bird)tube(base,.097,[q,.15,.41],[q,.49,.49],[q,.74,.38],[q,.95,.44],[q,r,.6])
   else oval(base,q,.36,.48,.19,.28,.18)
   oval(base,q,r,.59,.19,.195,.215)
   oval(bird?white:0xff651a,q,r-.04,.803,.135,.077,.139,bird?.48:0)
   if(bird){
     oval(black,q,r-.116,.885,.10,.079,.075,.68)
     // Three curved crest plumes.
     for(const s of [-1,0,1]) oval(s===0?glow:base,q+.047*s,r+.175,.503,.041,.087,.049,-.68)
   }else{
     oval(0xff9c16,q,r-.073,.817,.137,.037,.103)
     tube(0xac4214,.006,[q-.106,r-.052,.869],[q,r-.058,.931],[q+.106,r-.052,.869])
     for(const s of [-1,1])oval(0xc85215,q+.042*s,r+.02,.854,.01,.004,.014)
     // Little sailor cap with a dark ribbon and badge.
     oval(white,q,r+.192,.571,.149,.095,.154)
     attach(new T.CylinderGeometry(.131,.137,.05,30),0x122e60,q,r+.165,.596)
     oval(0xffcb38,q,r+.165,.737,.027,.027,.006)
   }
   for(const side of [-1,1]){
     oval(white,q+side*.135,r+.031,.71,.043,.051,.045)
     oval(black,q+side*.15,r+.032,.727,.034,.042,.037)
     oval(white,q+side*.16,r+.048,.757,.011,.011,.011)
     oval(bird?0xff7693:0xff9a47,q+side*.155,r-.033,.69,.031,.023,.034)
     oval(base,side*.742,.153,-.125,.19,.149,.35,.27)
     for(let i=0;i<3;i++)oval(i===1?base:glow,side*(.834+i*.019),.199-.041*i,-.058-.078*i,.091,.065,.185,.32)
   }
   oval(base,0,.21,-.71,.155,.16,.28,.62)
 }
 if(kind===3||kind===4){
   const fish=kind===3,s=fish?-1:1,q=s*.52
   // Clownfish and sea turtle. Set their faces off-centre to keep the seat open.
   oval(base,q,.325,.435,.169,.237,.179,-.34)
   oval(base,q,.50,.559,.213,.171,.221)
   oval(fish?glow:0xd9e679,q,.429,.65,.174,.095,.148)
   tube(dark,.007,[q-.088,.473,.757],[q,.445,.797],[q+.088,.473,.757])
   for(const side of [-1,1]){
     const x=q+side*.139
     oval(white,x,.539,.685,.060,.064,.046)
     oval(black,x,.539,.719,.047,.05,.033)
     oval(white,x-.011,.556,.747,.012,.014,.007)
     oval(glow,q+side*.16,.481,.675,.029,.017,.025)
     // Fins sit on both sides of the tube.
     for(const end of [-1,1]){
       const fin=new T.SphereGeometry(1,20,12).scale(.15,.081,.271).rotateY(-side*end*.69)
       attach(fin,fish?glow:base,.803*side,.093,.24*end)
     }
     if(fish)oval(glow,side*.109,.296,-.825,.103,.19,.088,.63)
   }
   if(fish)oval(glow,q,.658,.495,.04,.088,.124,-.43)
   else{
     for(let j=-1;j<2;j++) oval(dark,q+j*.058,.663-.009*Math.abs(j),.55,.026,.008,.036)
     oval(glow,0,.187,-.734,.105,.094,.242,.54)
   }
 }
 const geometry=new T.BufferGeometry()
 for(const [k,v] of [['position',positions],['normal',normals],['color',colors]] as const)geometry.setAttribute(k,new T.Float32BufferAttribute(v,3))
 geometry.setIndex(index)
 group.add(new T.Mesh(geometry,new T.MeshPhongMaterial({vertexColors:true,shininess:51,specular:0x9398a7})))
 return group
}
