import * as T from 'three'
import {bakeDome} from './dome'
import {aces,transfer} from './color.mjs'
// A deliberately small WebGL2 backend for the two ocean shaders, Phong
// vinyl, mapped cast meshes and groom lines. Three.js owns the scene graph,
// matrices, geometry, material inputs, ACES and sRGB transfer functions.
const header='#version 300 es\nprecision highp float;precision highp int;\n'
const vertex=header+`
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in vec3 color;
uniform mat4 projectionMatrix,viewMatrix,modelMatrix;
uniform vec3 cameraPosition;
`
const fragment=header+aces+transfer+`
uniform vec3 cameraPosition;
uniform mat4 viewMatrix;
vec4 displayRGB(vec4 c){return sRGBTransferOETF(vec4(ACESFilmicToneMapping(c.rgb),c.a));}
`
const modelVS=`
layout(location=4) in float neck;
uniform vec3 neckAngle,neckOffset;
out vec3 n,wp,rgb;
out vec2 st;
mat2 swivel(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
vec3 turn(vec3 v,vec3 r){
 v.xy=swivel(r.z)*v.xy;
 v.yz=swivel(r.x)*v.yz;
 v.zx=swivel(r.y)*v.zx;
 return v;
}
void main(){
 vec3 p=position;
 n=normal;
 if(neck>0.){
   // Match the head's YXZ transform at the seam. Ease into the shoulders.
   vec3 r=neckAngle*neck;
   r.y+=.64*neckAngle.y*neck*(1.-neck)/(neck+.19)*smoothstep(.35,2.1,abs(neckAngle.y));
   p=turn(p,r)+neckOffset*neck;
   n=turn(n,r);
 }
 wp=(modelMatrix*vec4(p,1.)).xyz;
 n=mat3(modelMatrix)*n;
 st=uv;rgb=color;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`
const modelFS=`
in vec3 n,wp,rgb;
in vec2 st;
uniform vec3 lightDir,lightRGB,upper,lower,diffuse,specular;
uniform float gloss,alpha;
uniform int textureMode,rider;
uniform mat4 riderPose;
uniform sampler2D decal;
out vec4 outColor;
// Soft shadows from each seated rider, evaluated only on their own
// inflatable. No shadow map, second pass or light on the movie itself.
float shadeFrom(vec3 offset,float radius){
 float along=max(0.,dot(offset,lightDir));
 vec3 miss=offset-lightDir*along;
 float extent=radius+.21*along;
 return (1.-smoothstep(.15,1.14,dot(miss,miss)/(extent*extent)))*smoothstep(-radius,0.,dot(offset,lightDir));
}
void main(){
 vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
 vec3 V=normalize(cameraPosition-wp),H=normalize(lightDir+V);
 vec3 alb=diffuse*(textureMode==1?texture(decal,st).rgb:rgb);
 float nl=max(0.,dot(N,lightDir));
 vec3 hemi=mix(lower,upper,.5+.5*N.y);
 if(textureMode==2){
   outColor=displayRGB(vec4(rgb*(hemi+nl*lightRGB)*.318309886,alpha));
   return;
 }
 float h=max(.0,dot(N,H)),v=clamp(dot(V,H),.0,1.);
 vec3 fresnel=mix(specular,vec3(1.),exp2((-5.55473*v-6.98316)*v));
 vec3 lobe=.25*fresnel*(.5*gloss+1.)*pow(h,gloss);
 vec3 lit=(alb*hemi+nl*lightRGB*(alb+lobe))*.318309886;
 if(textureMode==0){
   // Glossy vinyl catches a broad sky reflection and a streak near the horizon.
   vec3 R=reflect(-V,N);
   float graze=pow(1.-clamp(dot(N,V),0.,1.),4.);
   float streak=exp(-19.*abs(R.y-.15))*(.61+.39*max(0.,dot(R,lightDir)));
   vec3 sky=mix(lower*vec3(.31,.67,.67),upper,smoothstep(-.2,.23,R.y));
   lit+=sky*(.022+.14*graze+.096*streak);
   lit+=lightRGB*.22*pow(max(0.,dot(lightDir,R)),76.);
   if(rider!=0){
     vec3 toHead=riderPose[3].xyz-wp;
     vec3 up=normalize(riderPose[1].xyz),forward=normalize(riderPose[2].xyz);
     float occlusion,contact;
     if(rider==2){
       vec3 foot=toHead-.041*up-.031*forward;
       occlusion=shadeFrom(foot,.069);
       contact=exp(-116.*dot(foot,foot));
     }else{
       vec3 hip=toHead-.675*up+.073*forward;
       vec3 chest=toHead-.347*up;
       occlusion=max(shadeFrom(toHead,.171),max(shadeFrom(chest,.212),shadeFrom(hip,.219)));
       vec3 footprint=hip-.08*up;
       contact=exp(-14.*dot(footprint,footprint));
     }
     lit*=1.-.56*contact;
     lit*=1.-occlusion*(.19+.44*nl);
   }
 }
 outColor=displayRGB(vec4(lit,alpha));
}`
export function createDraw(){
 const domElement=document.createElement('canvas')
 const context=domElement.getContext('webgl2',{alpha:false,antialias:true})
 if(!context)throw Error('Open Sea requires WebGL 2')
 const gl=context
 const materialCache=new Map<string,ReturnType<typeof link>>()
 const shapes=new Map<T.BufferGeometry,ReturnType<typeof geometry>>()
 const textures=new Map<T.Texture,WebGLTexture>()
 const info={render:{calls:0,triangles:0},memory:{geometries:0,textures:0}}
 function link(v:string,f:string){
   const program=gl.createProgram()!
   for(const [kind,source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]] as const){
     const shader=gl.createShader(kind)!
     gl.shaderSource(shader,source);gl.compileShader(shader)
     gl.attachShader(program,shader);gl.deleteShader(shader)
   }
   gl.linkProgram(program)
   if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
     const log=(gl.getAttachedShaders(program)||[]).map(s=>gl.getShaderInfoLog(s)).join(' ')
     gl.deleteProgram(program);throw Error('Water shader '+log)
   }
   const loc:Record<string,WebGLUniformLocation>={}
   const fields=[]
   for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++){
     const {name,type}=gl.getActiveUniform(program,i)!
     const key=name.replace('[0]','')
     const address=gl.getUniformLocation(program,name)!
     loc[key]=address
     fields.push({key,type,address})
   }
   return {program,loc,fields}
 }
 function pipeline(mat:T.Material){
   const shader=mat instanceof T.ShaderMaterial
   const id=shader?(mat.id+'-'+mat.defines.NW):'model'
   let pipeline=materialCache.get(id)
   if(!pipeline){
     const defs=shader?Object.entries(mat.defines).map(([k,v])=>'#define '+k+' '+v+'\n').join(''):''
     const v=shader?mat.vertexShader:modelVS
     const f=shader?mat.fragmentShader.replace('#include <tonemapping_fragment>','gl_FragColor=displayRGB(gl_FragColor);').replace('#include <colorspace_fragment>',''):modelFS
     pipeline=link(vertex+defs+v,fragment+defs+f)
     materialCache.set(id,pipeline)
   }
   return pipeline
 }
 function geometry(g:T.BufferGeometry){
   const vao=gl.createVertexArray()!,buffers:WebGLBuffer[]=[]
   gl.bindVertexArray(vao)
   const attrs=['position','normal','uv','color','neck','index']
   for(let i=0;i<attrs.length;i++){
     const indexed=attrs[i]==='index'
     const a=indexed?g.index:g.getAttribute(attrs[i])
     if(!a)continue
     const target=indexed?gl.ELEMENT_ARRAY_BUFFER:gl.ARRAY_BUFFER
     const b=gl.createBuffer()!
     buffers.push(b);gl.bindBuffer(target,b);gl.bufferData(target,a.array as BufferSource,gl.STATIC_DRAW)
     if(!indexed){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,a.itemSize,gl.FLOAT,false,0,0)}
   }
   info.memory.geometries++
   function release(){
     g.removeEventListener('dispose',release)
     for(const b of buffers)gl.deleteBuffer(b)
     gl.deleteVertexArray(vao);shapes.delete(g);info.memory.geometries--
   }
   g.addEventListener('dispose',release)
   return {vao,release}
 }
 function bind(tex:T.Texture){
   let id=textures.get(tex)
   if(id){gl.bindTexture(gl.TEXTURE_2D,id);return}
   id=gl.createTexture()!;textures.set(tex,id);info.memory.textures++
   gl.bindTexture(gl.TEXTURE_2D,id)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,tex.image as ImageBitmap)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   gl.generateMipmap(gl.TEXTURE_2D)
 }
 let sky:ReturnType<typeof bakeDome>|undefined
 const lightDir=new T.Vector3(),opaque:T.Mesh[]=[],lines:T.LineSegments[]=[]
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
 return {domElement,info,toneMappingExposure:1,
   weather(sun:T.Vector3,cover:number,plume:number,mist:number){
     if(!sky){sky=bakeDome(gl,link);info.memory.textures+=2}
     sky.paint(sun,cover,plume,mist)
   },
   setSize(w:number,h:number){
     if(domElement.width!==w||domElement.height!==h){domElement.width=w;domElement.height=h}
     gl.viewport(0,0,w,h)
   },
   render(scene:T.Scene,c:T.PerspectiveCamera){
     scene.updateMatrixWorld();c.updateMatrixWorld()
     gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT)
     info.render.calls=info.render.triangles=opaque.length=lines.length=0
     let hemi!:T.HemisphereLight,key!:T.DirectionalLight
     scene.traverseVisible(obj=>{
       if(obj instanceof T.HemisphereLight)hemi=obj
       if(obj instanceof T.DirectionalLight)key=obj
       if(obj instanceof T.Mesh)opaque.push(obj)
       if(obj instanceof T.LineSegments)lines.push(obj)
     })
     opaque.sort((a,b)=>a.renderOrder-b.renderOrder)
     lightDir.copy(key.position).normalize()
     for(const obj of [...opaque,...lines]){
       const g=obj.geometry,mat=obj.material as T.ShaderMaterial|T.MeshPhongMaterial|T.LineBasicMaterial
       const {program,loc:l,fields}=pipeline(mat)
       gl.useProgram(program)
       let shape=shapes.get(g)
       if(!shape){shape=geometry(g);shapes.set(g,shape)}
       gl.bindVertexArray(shape.vao)
       if(mat.transparent)gl.enable(gl.BLEND);else gl.disable(gl.BLEND)
       if(mat.side===T.DoubleSide)gl.disable(gl.CULL_FACE);else gl.enable(gl.CULL_FACE)
       gl.depthMask(mat.depthWrite)
       gl.uniformMatrix4fv(l.projectionMatrix,false,c.projectionMatrix.elements)
       gl.uniformMatrix4fv(l.viewMatrix,false,c.matrixWorldInverse.elements)
       gl.uniform3f(l.cameraPosition,c.position.x,c.position.y,c.position.z)
       gl.uniform1f(l.toneMappingExposure,this.toneMappingExposure)
       const line=obj instanceof T.LineSegments
       if(mat instanceof T.ShaderMaterial){
         if(l.upperSky)gl.uniform1i(l.upperSky,1)
         for(const {key:k,type,address:a} of fields){
           const v=mat.uniforms[k]?.value
           if(v===undefined)continue
           if(type===gl.FLOAT)gl.uniform1f(a,v)
           else if(type===gl.FLOAT_VEC2)gl.uniform2f(a,v.x,v.y)
           else if(type===gl.FLOAT_VEC3)gl.uniform3f(a,v.x,v.y,v.z)
           else if(type===gl.FLOAT_VEC4){
             if(v instanceof Float32Array)gl.uniform4fv(a,v)
             else gl.uniform4f(a,v.x,v.y,v.z,v.w)
           }else throw Error('Unknown ocean uniform '+k)
         }
       }else{
         const color=(k:string,v:T.Color,p=1)=>gl.uniform3f(l[k],v.r*p,v.g*p,v.b*p)
         gl.uniformMatrix4fv(l.modelMatrix,false,obj.matrixWorld.elements)
         const head=obj.userData.neckJoint as T.Group|undefined
         if(head){
           const r=head.rotation,p=head.position
           gl.uniform3f(l.neckAngle,r.x,r.y,r.z)
           gl.uniform3f(l.neckOffset,p.x,p.y,p.z)
         }
         gl.uniform3f(l.lightDir,lightDir.x,lightDir.y,lightDir.z)
         color('upper',hemi.color,hemi.intensity);color('lower',hemi.groundColor,hemi.intensity)
         color('lightRGB',key.color,key.intensity);color('diffuse',mat.color)
         gl.uniform1i(l.textureMode,line?2:mat.map?1:0);gl.uniform1f(l.alpha,mat.opacity)
         if(!line&&!mat.map){
           const passenger=obj.parent?.userData.rider as T.Group|undefined
           gl.uniform1i(l.rider,passenger?(passenger.name==='frog'?2:1):0)
           if(passenger)gl.uniformMatrix4fv(l.riderPose,false,passenger.matrixWorld.elements)
         }
         if(mat.map)bind(mat.map)
         if(mat instanceof T.MeshPhongMaterial){color('specular',mat.specular);gl.uniform1f(l.gloss,mat.shininess)}
       }
       if(g.index){
         gl.drawElements(gl.TRIANGLES,g.index.count,g.index.array instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,0)
         info.render.triangles+=g.index.count/3
       }else gl.drawArrays(gl.LINES,0,g.attributes.position.count)
       info.render.calls++
     }
     gl.bindVertexArray(null)
   },
   dispose(){
     for(const shape of shapes.values())shape.release()
     for(const {program} of materialCache.values())gl.deleteProgram(program)
     for(const tex of textures.values())gl.deleteTexture(tex)
     sky?.dispose();textures.clear();materialCache.clear();info.memory.textures=0
     // A venue change detaches this canvas permanently. Relinquish its context
     // now instead of waiting for the browser to collect the old scene.
     if(!gl.isContextLost())gl.getExtension('WEBGL_lose_context')?.loseContext()
   }
 }
}
