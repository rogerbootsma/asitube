// The same small WebGL 2 layer as the Open Sea scene uses: programs with typed uniforms, render targets, full-screen passes.
export type GL=WebGL2RenderingContext
export type Tex={id:WebGLTexture,kind:number}
export type Program={id:WebGLProgram,ready:()=>void,use:(values?:Record<string,any>)=>void}
const head='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler3D;precision highp sampler2DShadow;\n'
export const cover='void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}'
export function graphics(gl:GL){
 const waits:Record<string,number>={}
 const programs:Program[]=[],textures=new Set<WebGLTexture>(),frames=new Set<WebGLFramebuffer>(),buffers=new Set<WebGLBuffer>(),stores=new Set<WebGLRenderbuffer>()
 const side=gl.getExtension('KHR_parallel_shader_compile'),empty=gl.createVertexArray()!
 // Share of the programs that the driver has finished, without waiting for it.
 const compiled=()=>side?programs.filter(p=>gl.getProgramParameter(p.id,side.COMPLETION_STATUS_KHR)).length/programs.length:1
 // Drivers can build all programs side by side as long as no status is read here.
 function program(vertex:string,fragment:string,name=''):Program{
   const defs='',salt=(globalThis as any).coldStart
   // Tests only: makes every shader new to the driver, as on a first visit.
   if(salt)fragment=fragment.replace('void main(){',`void main(){if(gl_FragCoord.x<-${salt}.)discard;`)
   const id=gl.createProgram()!
   for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
     const s=gl.createShader(kind)!
     gl.shaderSource(s,head+defs+source);gl.compileShader(s);gl.attachShader(id,s)
   }
   gl.linkProgram(id)
   let slots:{key:string,type:number,at:WebGLUniformLocation,size:number,unit:number}[]|undefined
   function ready(){
     if(slots)return
     const began=performance.now()
     if(!gl.getProgramParameter(id,gl.LINK_STATUS)){
       const log=(gl.getAttachedShaders(id)||[]).map(s=>gl.getShaderInfoLog(s)).join(' ')+gl.getProgramInfoLog(id)
       throw Error('Cloud shader '+log)
     }
     for(const s of gl.getAttachedShaders(id)||[]){gl.detachShader(id,s);gl.deleteShader(s)}
     slots=[];gl.useProgram(id)
     if(name)waits[name]=Math.round(performance.now()-began)
     let unit=0
     for(let i=0;i<gl.getProgramParameter(id,gl.ACTIVE_UNIFORMS);i++){
       const {name,type,size}=gl.getActiveUniform(id,i)!,at=gl.getUniformLocation(id,name)!
       const sampler=([gl.SAMPLER_2D,gl.SAMPLER_3D,gl.SAMPLER_2D_ARRAY,gl.SAMPLER_2D_SHADOW] as number[]).includes(type)
       if(sampler)gl.uniform1i(at,unit)
       slots.push({key:name.replace('[0]',''),type,at,size,unit:sampler?unit++:-1})
     }
   }
   const p={id,ready,use(v:Record<string,any>={}){
     ready();gl.useProgram(id)
     for(const s of slots!){
       const x=v[s.key]
       if(x===undefined)continue
       if(s.unit>=0){gl.activeTexture(gl.TEXTURE0+s.unit);gl.bindTexture((x as Tex).kind,(x as Tex).id);continue}
       switch(s.type){
         case gl.FLOAT:typeof x==='number'?gl.uniform1f(s.at,x):gl.uniform1fv(s.at,x);break
         case gl.INT:case gl.BOOL:gl.uniform1i(s.at,+x);break
         case gl.FLOAT_VEC2:x.length?gl.uniform2fv(s.at,x):gl.uniform2f(s.at,x.x,x.y);break
         case gl.FLOAT_VEC3:x.length&&typeof x!=='function'&&typeof x.length==='number'?gl.uniform3fv(s.at,x):gl.uniform3f(s.at,x.x,x.y,x.z);break
         case gl.FLOAT_VEC4:gl.uniform4fv(s.at,x);break
         case gl.UNSIGNED_INT_VEC4:gl.uniform4uiv(s.at,x);break
         case gl.FLOAT_MAT3:gl.uniformMatrix3fv(s.at,false,x);break
         case gl.FLOAT_MAT4:gl.uniformMatrix4fv(s.at,false,x.elements??x);break
         default:throw Error('Uniform '+s.key)
       }
     }
   }}
   programs.push(p)
   return p
 }
 type Look={wrap?:number,filter?:number,mips?:boolean,aniso?:number}
 const anisotropic=gl.getExtension('EXT_texture_filter_anisotropic')
 function texture(kind:number,format:number,w:number,h:number,depth=0,look:Look={}):Tex{
   const id=gl.createTexture()!;textures.add(id)
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(kind,id)
   const levels=look.mips?Math.floor(Math.log2(Math.max(w,h)))+1:1
   if(depth)gl.texStorage3D(kind,levels,format,w,h,depth);else gl.texStorage2D(kind,levels,format,w,h)
   const f=look.filter??gl.LINEAR,r=look.wrap??gl.CLAMP_TO_EDGE
   gl.texParameteri(kind,gl.TEXTURE_MAG_FILTER,f)
   gl.texParameteri(kind,gl.TEXTURE_MIN_FILTER,look.mips?gl.LINEAR_MIPMAP_LINEAR:f)
   for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])if(k!==gl.TEXTURE_WRAP_R||kind===gl.TEXTURE_3D)gl.texParameteri(kind,k,r)
   if(look.aniso&&anisotropic)gl.texParameterf(kind,anisotropic.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(look.aniso,gl.getParameter(anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
   return {id,kind}
 }
 function frame(parts:[Tex,number?,number?][],depth?:Tex){
   const id=gl.createFramebuffer()!;frames.add(id)
   gl.bindFramebuffer(gl.FRAMEBUFFER,id)
   parts.forEach(([t,layer,level],i)=>{
     if(t.kind===gl.TEXTURE_2D)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,t.kind,t.id,level||0)
     else gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,t.id,level||0,layer||0)
   })
   if(depth)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth.id,0)
   gl.drawBuffers(parts.length?parts.map((_,i)=>gl.COLOR_ATTACHMENT0+i):[gl.NONE])
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Cloud target unavailable')
   return id
 }
 function store(samples:number,format:number,w:number,h:number){
   const id=gl.createRenderbuffer()!;stores.add(id);gl.bindRenderbuffer(gl.RENDERBUFFER,id)
   gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,format,w,h)
   return id
 }
 function pass(p:Program,target:WebGLFramebuffer|null,w:number,h:number,values?:Record<string,any>,x=0,y=0){
   gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(x,y,w,h)
   gl.bindVertexArray(empty);p.use(values);gl.drawArrays(gl.TRIANGLES,0,3)
 }
 function mips(t:Tex){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(t.kind,t.id);gl.generateMipmap(t.kind)}
 function free(...items:(Tex|undefined)[]){for(const t of items)if(t){gl.deleteTexture(t.id);textures.delete(t.id)}}
 function drop(...items:(WebGLFramebuffer|undefined)[]){for(const f of items)if(f){gl.deleteFramebuffer(f);frames.delete(f)}}
 function shed(...items:(WebGLRenderbuffer|undefined)[]){for(const s of items)if(s){gl.deleteRenderbuffer(s);stores.delete(s)}}
 function buffer(kind:number,data:BufferSource){
   const id=gl.createBuffer()!;buffers.add(id);gl.bindBuffer(kind,id);gl.bufferData(kind,data,gl.STATIC_DRAW)
   return id
 }
 function scrap(b:WebGLBuffer){gl.deleteBuffer(b);buffers.delete(b)}
 return {gl,compiled,waits,scrap,program,texture,frame,store,pass,mips,free,drop,shed,buffer,empty,textures,
   dispose(){
     for(const p of programs)gl.deleteProgram(p.id)
     for(const t of textures)gl.deleteTexture(t)
     for(const f of frames)gl.deleteFramebuffer(f)
     for(const b of buffers)gl.deleteBuffer(b)
     for(const s of stores)gl.deleteRenderbuffer(s)
     gl.deleteVertexArray(empty)
   }}
}
export type Graphics=ReturnType<typeof graphics>
