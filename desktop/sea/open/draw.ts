// Puts a frame together: waves, ripples, seabed light, sky, shadow, mirror image,
// floats and friends, water, weather, picture finish. Three.js only supplies
// matrices, geometry and scene graph.
import {airFS} from './air'
import {splashVS,splashFS,splashIndex,NEAR,FAR,LAYERS} from './splash'
import * as T from './mini'
import {graphics,fourier,cover,type Tex} from './gl'
import {waves,TILES} from './waves'
import {local,WINDOW} from './local'
import {heavens,lookup} from './sky'
import * as W from './water'
import {viewer} from './clouds'
import type {Island} from './isle'
const LIMB=.62/255
// The same joint pose drives opaque skin, the coat, the reflection and shadows.
const jointVS=`
layout(location=5) in float neck;
uniform vec3 neckAngle,neckOffset;
mat2 swivel(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
vec3 tiltJoint(vec3 v,vec3 r){
 v.xy=swivel(r.z)*v.xy;
 v.yz=swivel(r.x)*v.yz;
 v.zx=swivel(r.y)*v.zx;
 return v;
}
void pose(inout vec3 p,inout vec3 n,float a){
 if(neck>0.){
   vec3 r=neckAngle*neck;
   r.y+=.64*neckAngle.y*neck*(1.-neck)/(neck+.19)*smoothstep(.35,2.1,abs(neckAngle.y));
   p=tiltJoint(p,r)+neckOffset*neck;
   n=tiltJoint(n,r);
 }
 if(a!=0.){
   mat2 arm=swivel(a);vec2 h=vec2(-1.91,.37);
   p.yz=arm*(p.yz-h)+h;n.yz=arm*n.yz;
 }
}`
function joint(geometry:T.BufferGeometry){
 const h=geometry.userData.neckJoint as T.Group|undefined
 return h?{neckAngle:h.rotation,neckOffset:h.position}:{}
}
const modelVS=jointVS+`
layout(location=0) in vec3 position;layout(location=1) in vec3 normal;layout(location=2) in vec2 uv;layout(location=3) in vec3 color;layout(location=4) in vec4 aux;
uniform mat4 viewProjection,model;uniform float level,flip,limb;
out vec3 n,wp,rgb;out vec2 st;out vec4 ax;
void main(){
 vec3 localPos=position;n=normal;pose(localPos,n,aux.x*limb);wp=(model*vec4(localPos,1.)).xyz;n=mat3(model)*n;st=uv;rgb=color;ax=aux;
 vec3 p=wp;if(flip>.5)p.y=2.*level-p.y;
 gl_Position=viewProjection*vec4(p,1.);
}`
const modelFS=W.common+lookup+W.shade+`
in vec3 n,wp,rgb;in vec2 st;in vec4 ax;out vec4 o;
uniform vec3 eye,realEye,lamp,lampColor,zenith,tint,diffuse;uniform float gloss,level,flip,time,fuzz,flash,alpha,wet,snowed;
uniform int kind,rider;uniform mat4 riderPose;uniform sampler2D decal;uniform sampler2DArray slope;uniform sampler2D laceMap;
uniform float studio,haze;uniform vec3 bounce;uniform vec4 hearth;
// The bonfire on the beach.
vec3 fire(vec3 N){vec3 d=hearth.xyz-wp;float r=dot(d,d);return vec3(1.,.40,.105)*hearth.w*max(0.,dot(N,d)/sqrt(r)*.8+.2)/(r+1.5);}
vec3 veil(vec3 c,vec3 p,float d){if(haze<1e-5)return c;vec3 v=normalize(p-realEye);return mix(c,domeSoft(normalize(vec3(v.x,.03,v.z)),.035).rgb,1.-exp(-d*haze));}
vec3 mirrorOf(vec3 R,float s){
 if(studio>.5)return mix(vec3(.30,.36,.42),vec3(1.25),smoothstep(-.2,.7,R.y))+vec3(5.)*smoothstep(.93,.975,dot(R,normalize(vec3(-.45,.66,.6))));
 return domeSoft(R,s).rgb;
}
vec3 ambient(vec3 N){
 if(studio>.5)return mix(vec3(.42,.40,.40),vec3(.95),.5+.5*N.y);
 vec3 up=domeAt(normalize(vec3(N.x*.8,max(.25,N.y+.45),N.z*.8)),7.5).rgb*1.75;
 up=mix(up,vec3(dot(up,vec3(.2126,.7152,.0722))),.30)+lampColor*max(0.,lamp.y)*.012;
 vec3 water=bounce+zenith*.55;
 return mix(water,up,smoothstep(-.75,.55,N.y))+flash*vec3(.10,.12,.16);
}
float ball(vec3 c,float r){float a=max(0.,dot(c,vec3(0.,1.,0.)));vec3 m=c-vec3(0.,a,0.);float e=r+.45*a;return (1.-smoothstep(.1,1.3,dot(m,m)/(e*e)))*smoothstep(-r,.1,c.y);}
void main(){
 if(flip>.5&&wp.y<level-.01)discard;
 vec3 N=normalize(n),V=normalize(eye-wp);
 if(kind==1||kind==2)N*=gl_FrontFacing==(flip<.5)?1.:-1.;
 float range=length(realEye-vec3(wp.x,flip>.5?2.*level-wp.y:wp.y,wp.z));
 float open=flip>.5?1.:shadowAt(wp+N*.022,.0016);
 vec3 sunL=lampColor*.318*smoothstep(-.02,.03,lamp.y);
 // Sunlight thrown back up by the waves dances over everything near the water.
 float near_=exp(-max(0.,wp.y-level)*2.1)*(.35+.65*smoothstep(.75,-.3,N.y));
 vec4 c1=textureLod(slope,AT(wp.xz+N.xz*(wp.y-level+.3)*1.3+lamp.xz*.6,1),0.),c2=textureLod(slope,AT(wp.xz*.8+N.xz*(wp.y-level)*2.,2),2.);
 float web=smoothstep(.02,.32,-(c1.z+c1.w)*.75-(c2.z+c2.w)*.40);
 vec3 dance=sunL*max(0.,lamp.y)*near_*web*.62;
 if(kind==2){
   // Light each guide from its surface normal, including the sunlit shoulders.
   vec3 l=rgb*(ambient(N)*.95+sunL*max(0.,(dot(N,lamp)+.26)/1.26)*mix(open,1.,.1)+dance+fire(N));
   o=vec4(l,alpha);return;
 }
 if(kind==1){
   vec4 t=texture(decal,st);vec3 alb=t.rgb*diffuse;
   float nl=dot(N,lamp),wrap=max(0.,(nl+.22)/1.22)*mix(open,1.,.08),nv=clamp(dot(N,V),0.,1.);
   vec3 c=alb*(sunL*wrap+ambient(N)*.92+dance+fire(N));
   if(gloss>40.){
     vec3 R=reflect(-V,N);c+=mirrorOf(normalize(vec3(R.x,abs(R.y)+.02,R.z)),.05)*(.035+.6*pow(max(0.,1.-nv),5.));
     c+=lampColor*open*min(8.,60.*pow(max(0.,dot(R,lamp)),400.))*.4;
   }else{
     float rim=pow(max(0.,1.-nv),3.);
     c+=rim*fuzz*(ambient(N)*.42+sunL*open*.8*pow(max(0.,dot(-V,lamp)*.5+.5),3.))*(alb*.6+.12);
     vec3 H=normalize(V+lamp);c+=sunL*open*max(0.,nl)*pow(max(0.,dot(N,H)),14.)*.10;
   }
   c=mix(c,(sunL*wrap+ambient(N))*.9,snowed*smoothstep(.55,.9,N.y+.35*(texture(laceMap,wp.xz*2.+wp.y).x-.4))*.75);
   o=vec4(veil(c,wp,range),flip>.5?1.:range);return;
 }
 // Inflated vinyl. aux: distance to the weld, place along the weld, open sky, finish.
 float e=ax.x,w=ax.y,ao=ax.z;int finish=int(ax.w+.5);
 vec3 dpx=dFdx(wp),dpy=dFdy(wp);float fw=length(fwidth(vec2(e,w)));
 if(finish!=5&&e<.3){
   float soft=1.-smoothstep(.004,.022,fw);
   float ph=w*62.+sin(w*23.)*1.9,q=w*131.+sin(w*41.+1.)*2.3;
   float H=(exp(-e*26.)*(.0021*sin(ph)+.0010*sin(q))+exp(-e*9.)*.0011*sin(w*29.+sin(w*11.)*2.)-.0032*exp(-e*e*9000.))*soft;
   vec3 r1=cross(dpy,N),r2=cross(N,dpx);float det=dot(dpx,r1);
   vec3 g=sign(det)*(dFdx(H)*r1+dFdy(H)*r2);
   vec3 M=normalize(abs(det)*N-g);if(all(lessThan(abs(M),vec3(2.))))N=M;
 }
 if(dot(N,V)<0.&&finish!=5)N=normalize(N-V*(dot(N,V)-.01));
 vec3 alb=rgb;float rough=.16,metal=0.,coat=1.;vec3 f0=vec3(.045);
 float nv=clamp(dot(N,V),.001,1.);
 if(finish==1){rough=.42;coat=.6;}
 if(finish==2){vec3 p=.5+.5*cos(6.2831853*(vec3(0.,.33,.67)+1.35*(1.-nv)+wp.y*.35+N.x*.25));alb=mix(alb,alb*(.70+.62*p),.42);f0=mix(vec3(.09),p*.30,.55);rough=.13;}
 if(finish==4){f0=min(vec3(1.),alb*1.25+.04);metal=1.;rough=.24;}
 if(finish==5){rough=.38;coat=.55;}
 if(finish==6){rough=.75;coat=.18;alb*=.72+.4*sin(w*210.+e*160.)*(1.-smoothstep(.001,.004,fw));}
 // The part that dips into the sea stays wet.
 float drip=texture(laceMap,vec2(atan(N.x+1e-6,N.z)*.6,wp.y*.5)).z*.05;
 float damp=max(smoothstep(.10+drip,.02,wp.y-level),wet*.7);
 alb*=1.-.16*damp*(1.-metal);rough=mix(rough,.07,damp);
 float occ=ao;
 if(rider!=0){
   vec3 h=riderPose[3].xyz-wp,up=normalize(riderPose[1].xyz),fr=normalize(riderPose[2].xyz);
   if(rider==2){vec3 foot=h-.041*up-.031*fr;occ*=1.-.5*exp(-116.*dot(foot,foot));}
   else{vec3 hip=h-.675*up+.073*fr,chest=h-.347*up;occ*=1.-.42*max(ball(chest,.2),ball(hip,.23));vec3 z=hip-.08*up;occ*=1.-.45*exp(-14.*dot(z,z));}
 }
 float nl=dot(N,lamp);
 vec3 amb=ambient(N)*occ;
 // Light glows through the thin skin on the far side.
 float back=smoothstep(.15,-.9,nl)*.20+.10*pow(max(0.,dot(-V,lamp)),3.);
 vec3 c=alb*(sunL*max(0.,nl)*open*mix(1.,occ,.3)+amb+dance*occ)*(1.-metal);
 c+=pow(alb,vec3(1.35))*sunL*back*(.35+.65*open)*(1.-metal);
 if(finish==3){
   vec2 k=vec2(w,e)*170.;vec2 id=floor(k);float r=hash(id);vec3 gN=normalize(N+(vec3(hash(id+1.),hash(id+2.),hash(id+3.))-.5)*1.1);
   float s=pow(max(0.,dot(reflect(-V,gN),lamp)),60.)*step(.45,r)*(1.-smoothstep(.002,.008,fw));
   c+=(.5+.5*cos(6.28*(r+vec3(0.,.33,.67))))*lampColor*open*s*1.4;
 }
 vec3 R=reflect(-V,N);vec3 fres=f0+(max(vec3(1.-rough),f0)-f0)*pow(max(0.,1.-nv),5.);
 vec3 env=mirrorOf(normalize(vec3(R.x,max(.015,R.y),R.z)),rough*rough*2.4+.012);
 if(finish==4)env=mix(env,vec3(dot(env,vec3(.3,.5,.2))),.8)*1.5+zenith*.5;
 vec3 sea=bounce*.9+env*.32;
 if(finish!=4)env=mix(sea,env,smoothstep(-.12,.10,R.y));
 // The tube mirrors itself low down, which reads as darker, saturated vinyl.
 env*=mix(1.,occ,.75);
 c+=env*fres*coat*(finish==4?1.:1.15);
 vec3 H=normalize(V+lamp);float nh=max(0.,dot(N,H)),a=max(.0016,rough*rough);a*=a;
 a=min(.25,a+min(.18,.35*(dot(dFdx(N),dFdx(N))+dot(dFdy(N),dFdy(N)))));
 float D=a/(3.14159*pow(nh*nh*(a-1.)+1.,2.));
 vec3 fh=f0+(1.-f0)*pow(max(0.,1.-max(0.,dot(V,H))),5.);
 vec3 sp=lampColor*fh*D*.25/max(.1,mix(nv,1.,.4))*max(0.,nl)*open*coat;float top=max(sp.r,max(sp.g,sp.b));
 c+=sp*(9./(9.+top));
 c+=dance*fres*3.*coat;
 float cap=snowed*smoothstep(.72,.97,N.y+.5*(texture(laceMap,wp.xz*1.3+wp.y).x-.45));
 c=mix(c,(sunL*max(0.,nl*.8+.2)*open+ambient(N)*occ)*.92,cap*.85);
 o=vec4(veil(c,wp,range),flip>.5?1.:range); // distance for the water, coverage in the mirror
}`
const shadowVS=jointVS+`layout(location=0) in vec3 position;layout(location=4) in vec4 aux;uniform float limb;uniform mat4 viewProjection,model;void main(){vec3 p=position,n=vec3(0.);pose(p,n,aux.x*limb);gl_Position=viewProjection*model*vec4(p,1.);}`
type Shape={vao:WebGLVertexArrayObject,count:number,type:number,low?:{vao:WebGLVertexArrayObject,count:number},release:()=>void}
// Fewer triangles for shadow and mirror image: merge points within a small cell.
function simplify(g:T.BufferGeometry,cell:number){
 const p=g.attributes.position.array as Float32Array,ix=g.index!.array,seen=new Map<number,number>(),to=new Uint32Array(p.length/3)
 for(let i=0;i<to.length;i++){
   const k=(Math.round(p[3*i]/cell)+2048)*16777216+(Math.round(p[3*i+1]/cell)+2048)*4096+Math.round(p[3*i+2]/cell)+2048
   const v=seen.get(k);if(v===undefined){seen.set(k,i);to[i]=i}else to[i]=v
 }
 const out:number[]=[]
 for(let i=0;i<ix.length;i+=3){const a=to[ix[i]],b=to[ix[i+1]],c=to[ix[i+2]];if(a!==b&&b!==c&&a!==c)out.push(a,b,c)}
 return new Uint32Array(out)
}
export type Look={sun:number,mist:number,rain:number,snow:number,glow:number,depth:number,sparkle:number,light:number,ripples:number,whitecaps:number,wind:number,island:number,shore:number,side:number,along:number,galaxy:number,moon:number,seat:number,fire:number,blow?:number[],wr:number,wg:number,wb:number,exposure:number}
export type Guest={
 draw(gl:WebGL2RenderingContext,world:number[],vp:number[]|Float32Array,eye:number[],
   light:{sun:number[],sky:number[],direct:number[],hearth:number[],pass:number},time:number,yaw:number,pitch:number):void
 dispose():void
}
export type Boat={g:T.Group,rider:T.Object3D|null,index:number,guest?:{model:T.Group,face:T.Group,art:Guest}}
export function createDraw(eco:boolean){
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'})
 if(!context)throw Error('Open Sea requires WebGL 2')
 const gl=context
 if(!gl.getExtension('EXT_color_buffer_float'))throw Error('Open Sea requires float targets')
 gl.getExtension('KHR_parallel_shader_compile')
 const g=graphics(gl),fft=fourier(g),sea=waves(g,fft),near=local(g,fft,eco?128:256),sky=heavens(g,eco)
 const P={
   water:g.program(W.waterVS.replace(/@\w/g,''),W.waterFS.replace(/@\w/g,''),'#define SHALLOW .25\n#define REEF 1.\n#define BED(q) depth\n'),model:g.program(modelVS,modelFS),shadow:g.program(shadowVS,'void main(){}'),
   sky:g.program(W.skyVS,W.skyFS.replace(/@\w/g,'')),fall:g.program(W.fallVS,W.fallFS),splash:g.program(splashVS,splashFS),air:g.program(W.skyVS,airFS),caustic:g.program(W.causticVS,W.causticFS),
   lace:g.program(cover,W.lace),down:g.program(cover,W.downFS),up:g.program(cover,W.upFS),finish:g.program(cover,W.finishFS)}
 // The scene needs these; the sharp clouds may follow later.
 const needed=g.programs.slice(),clouds=eco?null:viewer(g)
 // A fence tells when the driver has taken in all programs; asking the programs themselves would halt the page.
 let taken=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()
 const arrived=()=>{if(taken&&gl.getSyncParameter(taken,gl.SYNC_STATUS)===gl.SIGNALED){gl.deleteSync(taken);taken=null}return !taken}
 const info={render:{calls:0,triangles:0},memory:{geometries:0,get textures(){return g.textures.size+pictures.size}}}
 const laceMap=g.texture(gl.TEXTURE_2D,gl.RGBA8,512,512,0,{wrap:gl.REPEAT,mips:true,aniso:8})
 const fallen=[0,0,0],warm=[0,0,0,0]
 let laced=false,shades=0,warmed=false
 const SH=eco?1024:2048
 const shadowMap=g.texture(gl.TEXTURE_2D,gl.DEPTH_COMPONENT24,SH,SH)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
 const shadowF=g.frame([],shadowMap)
 const CA=eco?512:1024,GRID=eco?176:300
 const causticMap=g.texture(gl.TEXTURE_2D,gl.RGBA16F,CA,CA,0,{mips:true}),causticF=g.frame([[causticMap]])
 // One slice of the water disc.
 const grid=new Float32Array((W.RINGS+1)*(W.SPOKES+1)*2),gi=new Uint32Array(W.RINGS*W.SPOKES*6)
 for(let r=0,k=0,q=0;r<=W.RINGS;r++)for(let s=0;s<=W.SPOKES;s++){
   grid[k++]=r/W.RINGS;grid[k++]=s/W.SPOKES
   if(r<W.RINGS&&s<W.SPOKES){const a=r*(W.SPOKES+1)+s,b=a+W.SPOKES+1;gi.set([a,b,a+1,a+1,b,b+1],q);q+=6}
 }
 const disc=gl.createVertexArray()!;gl.bindVertexArray(disc)
 g.buffer(gl.ARRAY_BUFFER,grid);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
 g.buffer(gl.ELEMENT_ARRAY_BUFFER,gi);gl.bindVertexArray(null)
 const spray=gl.createVertexArray()!,si=splashIndex();gl.bindVertexArray(spray);g.buffer(gl.ELEMENT_ARRAY_BUFFER,si);gl.bindVertexArray(null)
 const shapes=new Map<T.BufferGeometry,Shape>(),pictures=new Map<T.Texture,WebGLTexture>()
 function shape(geo:T.BufferGeometry):Shape{
   let s=shapes.get(geo)
   if(s)return s
   const made:WebGLBuffer[]=[],vaos:WebGLVertexArrayObject[]=[]
   const build=(index?:ArrayBufferView)=>{
     const vao=gl.createVertexArray()!;vaos.push(vao);gl.bindVertexArray(vao)
     return {vao,attach(){
       ['position','normal','uv','color','aux','neck'].forEach((k,i)=>{
         const a=geo.getAttribute(k);if(!a)return
         gl.bindBuffer(gl.ARRAY_BUFFER,store.get(k)!);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,a.itemSize,gl.FLOAT,false,0,0)
       })
       if(index){const b=gl.createBuffer()!;made.push(b);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index as unknown as BufferSource,gl.STATIC_DRAW)}
       return vao
     }}
   }
   const store=new Map<string,WebGLBuffer>()
   gl.bindVertexArray(null)
   for(const k of ['position','normal','uv','color','aux','neck']){
     const a=geo.getAttribute(k);if(!a)continue
     const b=gl.createBuffer()!;made.push(b);store.set(k,b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a.array as BufferSource,gl.STATIC_DRAW)
   }
   const ix=geo.index?.array as Uint16Array|Uint32Array|undefined
   const main=build(ix).attach()
   s={vao:main,count:ix?ix.length:geo.attributes.position.count,type:ix instanceof Uint16Array?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,release(){
     geo.removeEventListener('dispose',s!.release)
     for(const b of made)gl.deleteBuffer(b)
     for(const v of vaos)gl.deleteVertexArray(v)
     shapes.delete(geo);info.memory.geometries--
   }}
   if(ix&&ix.length>6000){const l=simplify(geo,geo.userData.cell??.05);s.low={vao:build(l).attach(),count:l.length}}
   geo.addEventListener('dispose',s.release);shapes.set(geo,s);info.memory.geometries++
   gl.bindVertexArray(null)
   return s
 }
 function picture(t:T.Texture):Tex{
   let id=pictures.get(t)
   if(!id){
     id=gl.createTexture()!;pictures.set(t,id);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,id)
     gl.texImage2D(gl.TEXTURE_2D,0,gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,t.image as ImageBitmap)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D)
   }
   return {id,kind:gl.TEXTURE_2D}
 }
 type Set={w:number,h:number,ms:WebGLFramebuffer,color:WebGLRenderbuffer,depth:WebGLRenderbuffer,scene:Tex,sceneF:WebGLFramebuffer,mirror:Tex,mirrorF:WebGLFramebuffer,mirrorD:WebGLRenderbuffer,mw:number,mh:number,bloom:{t:Tex,f:WebGLFramebuffer,w:number,h:number}[]}
 let R:Set|undefined
 function setSize(w:number,h:number){
   if(R&&R.w===w&&R.h===h)return
   if(R){g.free(R.scene,R.mirror,...R.bloom.map(b=>b.t));g.drop(R.ms,R.sceneF,R.mirrorF,...R.bloom.map(b=>b.f));g.shed(R.color,R.depth,R.mirrorD)}
   canvas.width=w;canvas.height=h
   const most=(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES) as Int32Array)[0]||0,samples=Math.min(eco||w*h>4.5e6?2:4,most) // with every pixel of a sharp screen, two are as smooth as four
   const color=g.store(samples,gl.RGBA16F,w,h),depth=g.store(samples,gl.DEPTH_COMPONENT24,w,h)
   const ms=g.frame([[laceMap]])
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,null,0)
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,color);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
   const scene=g.texture(gl.TEXTURE_2D,gl.RGBA16F,w,h),part=eco?.34:.5,mw=Math.max(1,Math.round(w*part)),mh=Math.max(1,Math.round(h*part))
   const mirror=g.texture(gl.TEXTURE_2D,gl.RGBA16F,mw,mh,0,{mips:true}),mirrorF=g.frame([[mirror]]),mirrorD=g.store(0,gl.DEPTH_COMPONENT24,mw,mh)
   gl.bindFramebuffer(gl.FRAMEBUFFER,mirrorF);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,mirrorD)
   const bloom:Set['bloom']=[];let a=w,b=h
   for(let i=0;i<5;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);const t=g.texture(gl.TEXTURE_2D,gl.RGBA16F,a,b);bloom.push({t,f:g.frame([[t]]),w:a,h:b})}
   R={w,h,ms,color,depth,scene,sceneF:g.frame([[scene]]),mirror,mirrorF,mirrorD,mw,mh,bloom}
 }
 const VR=new T.Matrix4(),VP=new T.Matrix4(),SM=new T.Matrix4(),SV=new T.Matrix4(),flat=new T.Matrix4(),turns=new Float32Array(W.SECTORS),mEye=new T.Vector3(),tmp=new T.Vector3(),mid=new T.Vector3(WINDOW[0],.3,WINDOW[1]+.4),upY=new T.Vector3(0,1,0),ey=new T.Vector3()
 const raft=new Float32Array(20),lean=new Float32Array(20),slap=new Float32Array(5)
 type Item={mesh:T.Mesh|T.LineSegments,boat:Boat}
 function draw(items:Item[],common:Record<string,any>,how:'full'|'mirror'){
   P.model.use(common)
   for(const {mesh,boat} of items){
     const mat=mesh.material as T.MeshPhongMaterial,line=mesh instanceof T.LineSegments,s=shape(mesh.geometry)
     if(line&&how==='mirror')continue
     const level=boat.g.position.y-.01,rider=boat.rider,vinyl=!line&&!mat.map
     const v:Record<string,any>={...joint(mesh.geometry),model:mesh.matrixWorld,level:common.seated?-9:level,limb:common.seated&&(line||mat.map)?LIMB:0,diffuse:[mat.color.r,mat.color.g,mat.color.b],kind:line?2:mat.map?1:0,gloss:mat.shininess??0,fuzz:mat.map?1:0,alpha:mat.opacity,flip:+(how==='mirror')}
     if(vinyl){v.rider=rider?(rider.name==='frog'?2:1):0;v.riderPose=(rider??boat.g).matrixWorld}
     if(how==='mirror'){mEye.copy(common.realEye);mEye.y=2*level-mEye.y;v.eye=mEye}
     if(mat.map)v.decal=picture(mat.map)
     P.model.use(v)
     const l=how==='mirror'?s.low??s:s
     gl.bindVertexArray(l.vao)
     if(line){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);gl.drawArrays(gl.LINES,0,l.count);gl.depthMask(true);gl.disable(gl.BLEND)}
     else{gl.drawElements(gl.TRIANGLES,l.count,l===s?s.type:gl.UNSIGNED_INT,0);info.render.triangles+=l.count/3}
     info.render.calls++
   }
 }
 function pots(){
   if(laced)return
   const f=g.frame([[laceMap]]);g.pass(P.lace,f,512,512);g.mips(laceMap);laced=true
 }
 return {domElement:canvas,gl,info,clouds,built(all:boolean){
     if(!arrived())return false
     if(warmed)return true
     if(!needed.every(p=>p.done())||all&&clouds&&!clouds.ready())return false
     // Drivers do part of their work at the first use. Do that on a stamp-sized picture, out of sight.
     gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);sky.warm()
     if(clouds?.ready())clouds.run(8,8,2,{...sky.current,time:0,clock:0,wind:[.01,.006]},VR,[1,1],VR.elements as unknown as Float32Array,2)
     if(clouds?.ready())clouds.storm.run(8,8,{...sky.current,time:0,clock:0,wind:[.01,.006],count:1,spout:new Float32Array(12).fill(1),mood:new Float32Array(12).fill(1)},VR,[1,1],VR.elements,false,clouds.sky,clouds.solid)
     warmed=true;taken=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()
     return false
   },get lace(){pots();return laceMap},fineness:2,land:null as Island|null,house:null as any,night:null as any,deck:0,graphics:g,kit:{lookup,waterVS:W.waterVS,waterFS:W.waterFS,lace:()=>{pots();return laceMap},skyVS:W.skyVS,skyFS:W.skyFS,common:W.common},sea,near,sky,setSize,shape,raft,lean,slap,
   render(boats:Boat[],c:T.PerspectiveCamera,look:Look,time:number,dt:number,shot:{flash:number,bolt:number,dir:number[],seed:number},air:{time:number,clock:number,wind:number[]},passes=1){
     if(!R)return
     pots()
     info.render.calls=info.render.triangles=0
     gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);gl.depthMask(true)
     // The sky first: our own clouds, or those of skies.ts, which bring their own light and shade.
     const lens=[1/c.projectionMatrix.elements[0],1/c.projectionMatrix.elements[5]],over={...sky.current,...air},crisp=!!clouds&&clouds.ready()&&this.fineness>0,away=crisp&&this.deck>0&&!!this.house?.ready
     if(clouds&&crisp&&!away){
       if(sky.rest)clouds.reset()
       VR.copy(c.matrixWorldInverse).setPosition(0,0,0).premultiply(c.projectionMatrix)
       // A closed storm deck is soft: a coarser grid shows the same picture.
       clouds.run(R.w,R.h,sky.current.cover>.82&&(!sky.current.count||R.w*R.h>1.8e6)?Math.max(3,this.fineness):this.fineness,over,c.matrixWorld,lens,VR.elements as unknown as Float32Array,passes)
     }
     sky.rest=away
     const H=crisp&&this.house?.run({width:R.w,height:R.h,aim:c.matrixWorld.elements,project:c.projectionMatrix.elements,eye:c.position.toArray(),dt,wait:dt||.016,now:passes>1,fine:this.fineness},{sky:away?null:clouds!.sky,domes:sky.uniforms})||null
     if(H){sky.light.direct=H.direct;if(H.fresh)sky.measure(H.domes.domeB,passes>1)}
     const L=sky.light,lampOn=Math.max(0,L.lamp[1]),direct=L.color.map(v=>v*L.direct)
     const isle=this.land,shoal=isle&&look.island>0?isle.aim(look.shore,look.side,look.island,sea.height,look.along):null,under=shoal?isle!.depth(look.depth,shoal.rise):look.depth
     // Around the island the water is as clear as over any reef, whatever sea it stands in.
     const reef=shoal?look.island*.75:0,tint=[look.wr,look.wg,look.wb].map((v,i)=>(v+([.003,.042,.062][i]-v)*reef)*(1-.6*L.night)),clear=under<14
     const absorb=[.34,.062,.048].map(v=>v+.06*(1-Math.min(1,tint[2]*14)))
     // Light patterns on the seabed.
     if(clear&&lampOn>.05&&look.light>0){
       gl.bindFramebuffer(gl.FRAMEBUFFER,causticF);gl.viewport(0,0,CA,CA);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)
       gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(g.empty)
       P.caustic.use({slope:sea.slope,localMap:near.map,lamp:L.lamp,depth:under,sizeG:GRID,raft,lean})
       gl.drawArrays(gl.TRIANGLES,0,GRID*GRID*6);gl.disable(gl.BLEND);g.mips(causticMap);info.render.calls++
     }
     // On the beach: chairs and a fire.
     const site=shoal&&look.seat>.5?isle!.site:null;site?.set(isle!.floor,look.fire,time)
     // Light thrown up by the water: deep blue at sea, bright over sand.
     const lit=lampOn*.318,bounce=tint.map((v,i)=>(v*1.7+(clear?.34*[.86,.78,.60][i]*Math.exp(-absorb[i]*under*2.1):0))*(direct[i]*lit+L.zenith[i]*2)+(site?[.5,.4,.26][i]*(direct[i]*lit*.4+L.zenith[i]):0))
     const items:Item[]=[],lines:Item[]=[]
     for(const boat of boats){
       if(!boat.g.visible)continue
       boat.g.updateMatrixWorld(true)
       boat.g.traverseVisible(o=>{if(o instanceof T.Mesh)items.push({mesh:o,boat});else if(o instanceof T.LineSegments)lines.push({mesh:o,boat})})
     }
     // Render the shared cast in this context, under the same sun and fire.
     // The guest shader expects model and view-projection separately.
     function guests(vp:T.Matrix4|Float32Array,pass:number){
       for(const boat of boats){
         if(!boat.g.visible||!boat.guest)continue
         const {model,face,art}=boat.guest
         const world=pass===1?model.matrixWorld.elements.slice():model.matrixWorld.elements
         if(pass===1){
           for(const i of [1,5,9,13])world[i]*=-1
           world[13]+=2*(boat.g.position.y-.01)
         }
         try{
           art.draw(gl,world,vp instanceof T.Matrix4?vp.elements:vp,c.position.toArray(),{
             sun:L.lamp,sky:L.zenith.map((v,i)=>v*1.35+.44*bounce[i]+shot.flash*.1),
             direct:direct.map(v=>v*lit),hearth:site?.values.hearth??[0,0,0,0],pass
           },time,face.rotation.y,face.rotation.x)
           info.render.calls++
         }finally{
           gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(null)
         }
       }
     }
     // Shadow of the group.
     const shadowOn=lampOn>.03&&L.direct>.05,cast=(viewProjection:any)=>{
       P.shadow.use({viewProjection})
       for(const {mesh} of items){const q=shape(mesh.geometry),l=q.low??q;P.shadow.use({...joint(mesh.geometry),model:mesh.matrixWorld,limb:site&&(mesh.material as any).map?LIMB:0});gl.bindVertexArray(l.vao);gl.drawElements(gl.TRIANGLES,l.count,l===q?q.type:gl.UNSIGNED_INT,0);info.render.triangles+=l.count/3;info.render.calls++}
       guests(viewProjection,2)
     }
     gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
     if(shadowOn){
       mid.y=site?boats[0].g.position.y+.5:.3;ey.set(L.lamp[0],L.lamp[1],L.lamp[2]);tmp.copy(mid).addScaledVector(ey,20)
       SV.lookAt(tmp,mid,upY);SV.setPosition(tmp);SV.invert()
       const s=6.4;SM.makeOrthographic(-s,s,s,-s,8,34);SM.multiply(SV)
       gl.bindFramebuffer(gl.FRAMEBUFFER,shadowF);gl.viewport(0,0,SH,SH);gl.clear(gl.DEPTH_BUFFER_BIT)
       gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,3)
       cast(SM);site?.cast(SM.elements)
       gl.disable(gl.POLYGON_OFFSET_FILL)
     }
     site?.shade(cast)
     if(site){const h=site.values.hearth;tmp.set(h[0],h[1]+.4,h[2]).sub(c.position);const far=tmp.length(),f=c.projectionMatrix.elements;c.getWorldDirection(ey);site.burn(dt||(passes>1?.016:0),sea.windTo.slice(0,2).map(v=>v*Math.min(.9,.12+look.wind*.05)),ey.dot(tmp)>far*Math.cos(Math.atan(Math.hypot(1/f[0],1/f[5]))+1.4/far))}
     VP.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
     const sharp=!!clouds&&clouds.ready(),shaded=sharp&&lampOn>.06
     gl.disable(gl.DEPTH_TEST)
     const twist=!!clouds&&crisp&&!sky.rest&&(over as any).count>0
     if(twist)clouds!.storm.run(R.w,R.h,over,c.matrixWorld,lens,VR.elements,this.fineness>2,clouds!.sky,clouds!.solid)
     // Their shadows drift slowly over the sea, so three frames share one map.
     if(clouds&&shaded&&!sky.rest&&(passes>1||!shades||shades++%3===0)){clouds.shadow(over);shades||=1}
     // After dusk the galaxy shines on the water too.
     const N=L.night>.01&&this.night,domes={...sky.uniforms,...H?.domes};N&&N.prepare(passes>1)
     const dark=N&&N.ready,lit_=dark?N.domes(domes,L.night,look.galaxy):domes
     gl.enable(gl.DEPTH_TEST);gl.viewport(0,0,R.w,R.h)
     const common={...lit_,eye:c.position,realEye:c.position,viewProjection:VP,lamp:L.lamp,lampColor:direct,zenith:L.zenith,tint,absorb,bounce,haze:.0024*look.mist**2+.0011*look.rain**2,shadowMap,shadowMatrix:SM,shadowOn:+shadowOn,
       hearth:site?.values.hearth??[0,0,0,0],seated:+!!site,glow:look.glow*L.night,slope:sea.slope,laceMap,time,flash:shot.flash,wet:look.rain,snowed:look.snow,flashDir:shot.dir}
     gl.bindFramebuffer(gl.FRAMEBUFFER,R.mirrorF);gl.viewport(0,0,R.mw,R.mh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
     if(!site){draw(items,common,'mirror');guests(VP,1)}
     g.mips(R.mirror)
     gl.bindFramebuffer(gl.FRAMEBUFFER,R.ms);gl.viewport(0,0,R.w,R.h);gl.clearColor(0,0,0,1000);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
     const clouded={lampRaw:L.color,shadeMap:H?.shade??clouds?.shade??laceMap,shaded:+shaded}
     if(shoal){
       isle!.paint({...common,...clouded,...shoal,breeze:sea.windTo.slice(0,2),gust:Math.min(2.4,.2+look.wind/8)},lampOn>.02,R.h*(eco||this.fineness<1?.05:.13)*c.projectionMatrix.elements[5],()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,R!.ms);gl.viewport(0,0,R!.w,R!.h)})
       info.render.calls+=isle!.count.calls;info.render.triangles+=isle!.count.triangles
     }
     draw(items,common,'full');guests(VP,0)
     gl.bindFramebuffer(gl.READ_FRAMEBUFFER,R.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,R.sceneF)
     gl.blitFramebuffer(0,0,R.w,R.h,0,0,R.w,R.h,gl.COLOR_BUFFER_BIT,gl.NEAREST)
     gl.bindFramebuffer(gl.FRAMEBUFFER,R.ms);gl.viewport(0,0,R.w,R.h)
     // Water, only where the camera looks.
     const f=c.projectionMatrix.elements,half=Math.atan(1/f[0])
     c.getWorldDirection(tmp);const yaw=Math.atan2(tmp.x,-tmp.z),steep=Math.abs(tmp.y)>.55,extra=.12+Math.min(.5,sea.height*.18)
     let n=0;const slice=2*Math.PI/W.SECTORS
     for(let i=0;i<W.SECTORS;i++){let a=(i+.5)*slice-yaw;a=Math.atan2(Math.sin(a),Math.cos(a));if(steep||Math.abs(a)<half*1.12+slice*.5+extra)turns[n++]=i}
     ;(shoal?isle!.water:P.water).use({...common,...clouded,...shoal,shape:sea.shape,foamNear:sea.foam.near,foamWide:sea.foam.wide,surf:sea.surf,localMap:near.map,busy:near.busy,spout:sky.spouts,sceneMap:R.scene,mirrorMap:R.mirror,causticMap,raft,lean,turns,centre:[0,-4.97],
       blow:sea.windTo,screen:[R.w,R.h],lost:sea.lost,hs:sea.height,sparkle:look.sparkle,mist:look.mist,rain:look.rain,whitecaps:look.whitecaps,windSpeed:look.wind,night:L.night,
       depth:look.depth,seabed:+(clear||!!shoal),far:23000})
     gl.bindVertexArray(disc);gl.drawElementsInstanced(gl.TRIANGLES,gi.length,gl.UNSIGNED_INT,0,n);info.render.triangles+=n*gi.length/3;info.render.calls++
     if(shoal?.strips){isle!.edge(lampOn>.02);info.render.calls++;info.render.triangles+=isle!.count.triangles}
     gl.bindVertexArray(g.empty)
     ;(dark?N.sky:P.sky).use({...common,...domes,...N?.values,milky:look.galaxy,moonSize:.021*look.moon,pixel:2/f[5]/R.h,inverseView:c.matrixWorld,lens:[1/f[0],1/f[5]],sun:L.sun,screen:[R.w,R.h],crisp:+crisp,skyMap:H?.sky??(crisp?clouds!.sky:laceMap),stormMap:twist?clouds!.storm.map:laceMap,twist:+twist,night:L.night,bolt:shot.bolt,seedB:shot.seed})
     gl.drawArrays(gl.TRIANGLES,0,3);info.render.calls++
     if(lines.length)draw(lines,common,'full')
     if(dark)N.life({...common,shape:sea.shape,localMap:near.map,raft,ashore:+!!site},R.h)
     site?.flames({...common,breeze:sea.windTo.slice(0,2),matter:sky.matter},R.h)
     if(look.rain>.02||look.snow>.02){
       gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);gl.bindVertexArray(g.empty)
       const snow=look.snow>.02,k=snow?look.snow:look.rain,[wx,wz]=look.blow??sea.windTo,d=direct,force=look.wind*(snow?.16:.34)
       fallen[0]=(fallen[0]+wx*force*dt)%126;fallen[2]=(fallen[2]+wz*force*dt)%126
       const pale=.3*L.zenith[0]+.5*L.zenith[1]+.2*L.zenith[2],lum=[0,1,2].map(i=>(L.zenith[i]*.3+pale*.7)*(snow?2.9:2.6)+d[i]*lampOn*(snow?.25:.05))
       if(!snow){
         // Splashes where the drops come down: whole ones near by, small pictures further out.
         const s={...common,shape:sea.shape,localMap:near.map,raft,lean,blow:sea.windTo,rain:look.rain,windSpeed:look.wind,mirrorMap:R.mirror,screen:[R.w,R.h]}
         gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE)
         for(const cell of LAYERS){
           P.splash.use({...s,cell,far:1});gl.bindVertexArray(g.empty);gl.drawArraysInstanced(gl.TRIANGLES,0,6,FAR*FAR);info.render.calls++
           P.splash.use({...s,cell,far:0});gl.bindVertexArray(spray);gl.drawElementsInstanced(gl.TRIANGLES,si.length,gl.UNSIGNED_SHORT,0,NEAR*NEAR);info.render.calls++
         }
         gl.bindVertexArray(g.empty);gl.disable(gl.DEPTH_TEST)
         P.air.use({...s,inverseView:c.matrixWorld,lens:[1/f[0],1/f[5]],sceneMap:R.scene,time:time%900});gl.drawArrays(gl.TRIANGLES,0,3);info.render.calls++
         gl.enable(gl.DEPTH_TEST);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE)
       }
       P.fall.use({...common,viewProjection:VP,eye:c.position,push:[wx*force,0,wz*force],moved:fallen,time:time%900,snow:+snow,heavy:look.rain,flash:shot.flash,color:lum})
       gl.drawArraysInstanced(gl.TRIANGLES,0,6,Math.round(k*(eco?4000:13000)));gl.depthMask(true);gl.disable(gl.BLEND);info.render.calls++
     }
     gl.bindFramebuffer(gl.READ_FRAMEBUFFER,R.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,R.sceneF)
     gl.blitFramebuffer(0,0,R.w,R.h,0,0,R.w,R.h,gl.COLOR_BUFFER_BIT,gl.NEAREST)
     gl.bindFramebuffer(gl.READ_FRAMEBUFFER,R.ms);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT])
     gl.disable(gl.DEPTH_TEST)
     let from=R.scene
     R.bloom.forEach((b,i)=>{g.pass(P.down,b.f,b.w,b.h,{a:from,texel:[1/b.w,1/b.h],first:+(i===0)});from=b.t})
     gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
     for(let i=R.bloom.length-2;i>=0;i--){const b=R.bloom[i];g.pass(P.up,b.f,b.w,b.h,{a:R.bloom[i+1].t,texel:[1/b.w,1/b.h]})}
     gl.disable(gl.BLEND)
     // Shafts of sunlight, when the sun is in or near the picture and up.
     let rayColor=[0,0,0]
     if(crisp&&L.lamp[1]>.01){
       ey.set(L.lamp[0],L.lamp[1],L.lamp[2]).transformDirection(c.matrixWorldInverse)
       if(ey.z<-.2){
         const e=c.projectionMatrix.elements,sx=.5-.5*e[0]*ey.x/ey.z,sy=.5-.5*e[5]*ey.y/ey.z,off=Math.max(0,Math.abs(sx-.5)-.5,Math.abs(sy-.5)-.5)
         const k=Math.max(0,1-off*1.6)*(.010+.030*Math.min(1,look.mist))*(1-.75*L.night)*Math.max(.15,1-L.lamp[1])
         if(k>.0005){clouds!.rays([sx,sy],R.w,R.h,H?.sky??clouds!.sky);rayColor=L.color.map(v=>v*k*Math.sqrt(L.direct))}
       }
     }
     // Hot air above the fire bends what lies behind it.
     warm.fill(0);if(site&&site.values.hearth[3]>.01){const h=site.values.hearth,e=VP.elements,at=(y:number)=>{const w=e[3]*h[0]+e[7]*y+e[11]*h[2]+e[15];return [(e[0]*h[0]+e[4]*y+e[8]*h[2]+e[12])/w*.5+.5,(e[1]*h[0]+e[5]*y+e[9]*h[2]+e[13])/w*.5+.5,w]},p=at(h[1]+.35),q=at(h[1]+1.35);if(p[2]>.4){warm[0]=p[0];warm[1]=p[1];warm[2]=q[1]-p[1];warm[3]=time%1e3}}
     g.pass(P.finish,null,R.w,R.h,{warm,a:R.scene,b:R.bloom[0].t,rays:crisp?clouds!.shaft:laceMap,rayColor,exposure:look.exposure,size:[R.w,R.h]})
   },
   // A small studio picture of one float, for the menu.
   portrait(mesh:T.Mesh,size:number){
     const c=new T.PerspectiveCamera(27.5,1,.5,20),at=new T.Vector3(.13,.36,.05)
     c.position.set(-1.35,1.95,4.75);c.lookAt(at);c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert()
     const big=size*2,t=g.texture(gl.TEXTURE_2D,gl.RGBA16F,big,big),d=g.store(0,gl.DEPTH_COMPONENT24,big,big),f=g.frame([[t]])
     gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d)
     const p=g.texture(gl.TEXTURE_2D,gl.RGBA8,big,big),pf=g.frame([[p]])
     gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,big,big);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
     VP.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
     const boat={g:new T.Group(),rider:null,index:0};mesh.updateMatrixWorld(true);boat.g.position.y=-3
     pots()
     draw([{mesh,boat}],{...sky.uniforms,studio:1,eye:c.position,realEye:c.position,viewProjection:VP,haze:0,lamp:[-.42,.74,.52],lampColor:[4.4,4.3,4.1],zenith:[.4,.45,.5],tint:[.1,.1,.1],bounce:[.3,.3,.3],shadowMap,shadowMatrix:SM,shadowOn:0,slope:sea.slope,laceMap,time:0,flash:0,wet:0,snowed:0},'full')
     gl.disable(gl.DEPTH_TEST)
     g.pass(P.finish,pf,big,big,{warm:[0,0,0,0],a:t,b:t,rays:t,rayColor:[0,0,0],exposure:.62,size:[big,big]})
     const px=new Uint8Array(big*big*4),mask=new Float32Array(big*big*4)
     gl.readPixels(0,0,big,big,gl.RGBA,gl.UNSIGNED_BYTE,px)
     gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.readPixels(0,0,big,big,gl.RGBA,gl.FLOAT,mask)
     const image=new ImageData(big,big)
     for(let y=0;y<big;y++)for(let x=0;x<big;x++){const i=4*(y*big+x),j=4*((big-1-y)*big+x);image.data[j]=px[i];image.data[j+1]=px[i+1];image.data[j+2]=px[i+2];image.data[j+3]=mask[i+3]>0?255:0}
     const a=document.createElement('canvas'),b=document.createElement('canvas');a.width=a.height=big;b.width=b.height=size
     a.getContext('2d')!.putImageData(image,0,0);const q=b.getContext('2d')!;q.imageSmoothingQuality='high';q.drawImage(a,0,0,size,size)
     g.free(t,p);g.drop(f,pf);g.shed(d);P.model.use({studio:0})
     return b.toDataURL('image/webp',.86)
   },
   dispose(){
     for(const s of [...shapes.values()])s.release()
     for(const t of pictures.values())gl.deleteTexture(t)
     pictures.clear();gl.deleteVertexArray(disc);gl.deleteVertexArray(spray);g.dispose()
     if(!gl.isContextLost())gl.getExtension('WEBGL_lose_context')?.loseContext()
   }}
}
export type Draw=ReturnType<typeof createDraw>
