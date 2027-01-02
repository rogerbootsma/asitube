// The cloud engine inside a three.js scene. The sky is one full-screen quad:
// the main camera sees the full picture, every other camera (a mirror, a
// pool) sees the sphere that the engine keeps up to date for reflections.
import * as T from 'three'
import {bankGLSL} from './banks'
import {createClouds,type Kind,type Tier,type Weather} from './clouds'
export const lookup=`
uniform sampler2D probeA,probeB;uniform float probeMix;
vec3 atmosphereSoft(vec3 d,float lod){
 d=normalize(d);vec2 uv=vec2(atan(d.x,-d.z)*.15915494+.5,.5+.5*sign(d.y)*sqrt(abs(d.y)));
 return mix(textureLod(probeA,uv,lod),textureLod(probeB,uv,lod),probeMix).rgb;
}
vec3 atmosphere(vec3 d){return atmosphereSoft(d,0.);}
`
// For any material: the cloud banks between the eye and this point.
export const bankFog=bankGLSL+`
uniform float bankScale;
vec4 bankSeen(vec3 world){vec3 v=world-cameraPosition;float l=length(v);return bankOver(cameraPosition*bankScale,v/l,l*bankScale,fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));}
vec3 bankMist(vec3 c,vec3 world){if(banks[0].w<=0.)return c;vec4 b=bankSeen(world);
#ifndef TONE_MAPPING
b.rgb=b.rgb/(1.+.55*b.rgb);
#endif
return c*b.a+b.rgb;}
`
export async function cloudSky(r:T.WebGLRenderer,options:{tier?:Tier,kind?:Kind,scale?:number,progress?:(share:number)=>void}={}){
 const gl=r.getContext() as WebGL2RenderingContext
 // scale: km of sky for every metre the camera moves in the scene.
 const scale=options.scale??.012
 let clouds=createClouds(gl,options.tier),kind=options.kind??'valley'
 // The driver builds the shaders on the side. Meanwhile the page stays alive.
 async function ready(c:typeof clouds){
   r.resetState()
   for(let share=0;(share=c.compiled())<1;){options.progress?.(share);await new Promise(f=>setTimeout(f,40))}
   options.progress?.(1)
 }
 await ready(clouds);clouds.grow(kind);r.resetState()
 let asked=0
 type Wall={at:number[],u:number[],v:number[],round?:boolean}
 let walls:Wall[]=[];const small=()=>walls.map(w=>({at:w.at.map(x=>x*scale),u:w.u.map(x=>x*scale),v:w.v.map(x=>x*scale),round:w.round}))
 const outside=()=>{const t=new T.ExternalTexture();t.colorSpace=T.NoColorSpace;return t}
 const screen=outside(),a=outside(),b=outside()
 // The engine's own noise block, seen by three.js as one of its textures.
 const noise=new T.Data3DTexture(null,1,1,1);noise.colorSpace=T.NoColorSpace
 const wayside:Record<string,{value:any}>={bankNoise:{value:noise},banks:{value:new Float32Array(16)},bankWay:{value:new Float32Array(16)},bankLamp:{value:new T.Vector3()},bankSun:{value:new T.Vector3()},bankSky:{value:new T.Vector3()},bankMore:{value:new T.Vector4()},bankScale:{value:scale}}
 const optics={probeA:{value:a},probeB:{value:b},probeMix:{value:1},sunlight:{value:new T.Vector3(0,1,0)},...wayside}
 const uniforms={...optics,screen:{value:screen},main:{value:true},size:{value:new T.Vector2()}}
 const material=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:true,
   vertexShader:`varying vec3 ray;void main(){
     ray=vec3((position.xy+projectionMatrix[2].xy)/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.)*mat3(viewMatrix);
     gl_Position=vec4(position.xy,1.,1.);}`,
   fragmentShader:lookup+bankFog+`varying vec3 ray;uniform sampler2D screen;uniform bool main_;uniform vec2 size;
   void main(){
     gl_FragColor=vec4(main_?texture2D(screen,gl_FragCoord.xy/size).rgb:bankMist(atmosphere(ray),cameraPosition+normalize(ray)*900.),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`})
 ;(uniforms as any).main_=uniforms.main
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),material)
 sky.frustumCulled=false;sky.renderOrder=10
 let eye:T.Camera|undefined
 sky.onBeforeRender=(_r,_s,camera)=>{const is=camera===eye;if(uniforms.main.value!==is){uniforms.main.value=is}material.uniformsNeedUpdate=true}
 const point=(t:T.ExternalTexture,x?:{id:WebGLTexture})=>{if(x&&t.sourceTexture!==x.id)t.sourceTexture=x.id as any}
 function hand(){
   point(screen,clouds.picture);point(a,clouds.probe.a);point(b,clouds.probe.b)
   optics.probeMix.value=clouds.probe.mix
   const w=clouds.way;(r.properties.get(noise) as any).__webglTexture=w.bankNoise.id
   wayside.banks.value=w.banks;wayside.bankWay.value=w.bankWay
   for(const k of ['bankLamp','bankSun','bankSky','bankMore'])wayside[k].value.fromArray(w[k])
   optics.sunlight.value.fromArray(clouds.light.lamp)
 }
 hand()
 const size=new T.Vector2()
 return {sky,optics,get clouds(){return clouds},get light(){return clouds.light},get kind(){return kind},
   // Lets the cloud banks drift around and through everything in a scene.
   drift(root:T.Object3D){root.traverse(o=>{const m=(o as T.Mesh).material;for(const x of Array.isArray(m)?m:m?[m]:[]){
     if((x as any).isShaderMaterial||x.userData.banks)continue
     x.userData.banks=true;const before=x.onBeforeCompile,key=x.customProgramCacheKey.bind(x)
     x.onBeforeCompile=(s,g)=>{before.call(x,s,g);Object.assign(s.uniforms,wayside)
       s.vertexShader='varying vec3 bankView;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nbankView=mvPosition.xyz;')
       s.fragmentShader='varying vec3 bankView;\n'+bankFog+s.fragmentShader.replace('#include <tonemapping_fragment>','gl_FragColor.rgb=bankMist(gl_FragColor.rgb,cameraPosition+(vec4(bankView,0.)*viewMatrix).xyz);\n#include <tonemapping_fragment>')}
     x.customProgramCacheKey=()=>key()+'banks';x.needsUpdate=true}})},
   // Solid, flat things in the scene that hide the sky, in metres. See clouds.ts.
   set walls(list:Wall[]){walls=list;clouds.walls=small()},
   set(w:Partial<Weather>){clouds.set(w)},
   grow(k:Kind,seed?:number){kind=k;clouds.grow(k,seed);r.resetState();hand()},
   // Another level of detail means new volumes.
   async tier(t:Tier){
     if(t===clouds.tier)return
     const mine=++asked,next=createClouds(gl,t);await ready(next)
     // A later choice wins.
     if(mine!==asked){next.dispose();return}
     next.set(clouds.weather);next.grow(kind);clouds.dispose();clouds=next;clouds.walls=small();r.resetState();hand()
   },
   // Call before the scene is drawn. dt: seconds of weather, wait: real seconds.
   draw(camera:T.PerspectiveCamera,dt:number,wait=dt){
     eye=camera;camera.updateMatrixWorld()
     r.getDrawingBufferSize(size);uniforms.size.value.copy(size)
     const m=camera.matrixWorld.elements,p=camera.projectionMatrix.elements
     clouds.draw({width:size.x,height:size.y,aim:[m[0],m[1],m[2],m[4],m[5],m[6],m[8],m[9],m[10]],
       lens:[1/p[0],1/p[5],p[8]/p[0],p[9]/p[5]],eye:[m[12]*scale,m[13]*scale,m[14]*scale]},dt,wait)
     r.resetState();hand()
   },
   dispose(){clouds.dispose();sky.geometry.dispose();material.dispose()}}
}
export type CloudSky=Awaited<ReturnType<typeof cloudSky>>
