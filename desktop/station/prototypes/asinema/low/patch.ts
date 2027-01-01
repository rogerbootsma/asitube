import * as T from 'three'
import {image,file} from '../../files'
const parent='alps-parent.png'
const child='alps-child.avif'
const day='alps-day.avif'
const cover='alps-cover.avif'
const water='alps-water.avif'
const ice='alps-ice.avif'
const storms='tempests.avif'
const bandDay='lap-day.avif'
const bandHigh='lap-height.avif'
const bandCover='lap-cover.avif'
const bandNight='lap-night.avif'
const bandWater='lap-water.avif'
const cirrus='veils.avif'
import {streamMap} from './streams'

// One close-up patch. It is a flat map touching the globe at its centre, so
// the shader turns a position into a map place with three dot products.
// Centre longitude and latitude, then half width and half height in km.
export const alps={lon:10.5,lat:46.5,halfX:480,halfY:300,width:4096,height:2560}

const screen=`out vec2 st;void main(){st=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(st*2.-1.,0.,1.);}`

// Two hurricanes side by side, 1,560 km across each, with the eye in the
// middle. Red top height over 17 km, green thickness, blue low cloud.
export const loadTempests=()=>picture(storms,false)
// Eight pieces of cirrus, four by two, from the VIIRS instrument.
export const loadVeils=()=>picture(cirrus,true)
async function picture(source:string,mips:boolean){
  const t=new T.Texture(await image(source));t.flipY=false
  t.minFilter=mips?T.LinearMipmapLinearFilter:T.LinearFilter;t.magFilter=T.LinearFilter
  t.generateMipmaps=mips
  t.needsUpdate=true
  return t
}

// Once around the Earth, as a band of 40,030 by 5,000 km that follows the
// flight. It starts south of the Alps at 10 E 44.7 N and passes the Black Sea,
// the Himalaya, Borneo, Australia, New Zealand, the Pacific, the Andes, the
// Amazon and Spain. Rows get wider away from the track; see patchUV.
const rad=Math.PI/180
const point=(lon:number,lat:number)=>new T.Vector3(Math.cos(lat*rad)*Math.cos(lon*rad),Math.cos(lat*rad)*Math.sin(lon*rad),Math.sin(lat*rad))
const start=point(10,44.7),left=start.clone().cross(point(85,26.5)).normalize(),onward=left.clone().cross(start)
// Longitude and latitude after an angle along the track, and how far the
// track climbs from due east there.
export function trackAt(angle:number){
  const p=start.clone().multiplyScalar(Math.cos(angle)).addScaledVector(onward,Math.sin(angle))
  const lon=Math.atan2(p.y,p.x),lat=Math.asin(p.z)
  const ahead=onward.clone().multiplyScalar(Math.cos(angle)).addScaledVector(start,-Math.sin(angle))
  return {lon,lat,bearing:Math.atan2(ahead.z/Math.cos(lat),-Math.sin(lon)*ahead.x+Math.cos(lon)*ahead.y)}
}
export async function loadBand(gl:T.WebGLRenderer){
  const most=gl.capabilities.maxTextureSize
  const open=async(source:string)=>{
    const img=await image(source)
    let picture:ImageBitmap|HTMLCanvasElement=img
    // Some phones cannot hold a picture this wide.
    if(img.width>most){
      picture=document.createElement('canvas');picture.width=most;picture.height=Math.round(img.height*most/img.width)
      picture.getContext('2d')!.drawImage(img,0,0,picture.width,picture.height)
    }
    const t=new T.Texture(picture);t.flipY=false
    t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.wrapS=T.RepeatWrapping;t.needsUpdate=true
    // Up to 80 MB a piece: given back at once, not when the browser gets round to it.
    return {t,w:picture.width,h:picture.height,close:()=>{t.dispose();img.close()}}
  }
  const [day,height,cover,night,water]=await Promise.all([bandDay,bandHigh,bandCover,bandNight,bandWater].map(open))
  const camera=new T.Camera(),scene=new T.Scene(),geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3))
  const pass=(w:number,h:number,format:T.PixelFormat,type:T.TextureDataType,uniforms:Record<string,T.IUniform>,body:string)=>{
    const target=new T.WebGLRenderTarget(w,h,{format,type,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,anisotropy:8,wrapS:T.RepeatWrapping})
    const material=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms,vertexShader:screen,fragmentShader:'precision highp float;precision highp int;\nin vec2 st;out vec4 color;\n'+body,depthTest:false,depthWrite:false,blending:T.NoBlending})
    const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false
    scene.add(mesh)
    const before=gl.getRenderTarget()
    gl.setRenderTarget(target);gl.render(scene,camera);gl.setRenderTarget(before)
    scene.remove(mesh);material.dispose()
    return target.texture
  }
  // The picture holds the square root of the height, so plains keep detail.
  const high=pass(height.w,height.h,T.RGBAFormat,T.HalfFloatType,{p:{value:height.t}},`uniform sampler2D p;
  float h(int x,int y){ivec2 n=textureSize(p,0),i=ivec2(gl_FragCoord.xy)+ivec2(x,y);float v=texelFetch(p,ivec2((i.x+n.x)%n.x,clamp(i.y,0,n.y-1)),0).r;v=max(0.,v*1.02-.02);return v*v*8.9;}
  void main(){
    float a=h(-1,-1),b=h(1,-1),c=h(-1,1),d=h(1,1);
    // Rows are further apart away from the track.
    float f=(st.y-.5)*3127.,k=1.-f*f/4e6,cell=40030.17/float(textureSize(p,0).x),tall=3127./float(textureSize(p,0).y)/(k*sqrt(k));
    color=vec4((2.*(h(1,0)-h(-1,0))+b+d-a-c)/(8.*cell),(2.*(h(0,1)-h(0,-1))+c+d-a-b)/(8.*tall),h(0,0),0.);
  }`)
  const ground=pass(day.w,day.h,T.RGBAFormat,T.UnsignedByteType,{d:{value:day.t},w:{value:water.t}},`uniform sampler2D d,w;void main(){color=vec4(texture(d,st).rgb,texture(w,st).r);}`)
  // Ice came along in the lower half of the cover picture.
  const land=pass(cover.w,cover.h/2,T.RGBAFormat,T.UnsignedByteType,{k:{value:cover.t}},`uniform sampler2D k;void main(){float y=clamp(st.y,.001,.999)*.5;color=vec4(texture(k,vec2(st.x,y+.5)).rgb,texture(k,vec2(st.x,y)).r);}`)
  const lights=pass(night.w,night.h,T.RedFormat,T.UnsignedByteType,{n:{value:night.t}},`uniform sampler2D n;void main(){color=vec4(max(0.,texture(n,st).r*1.02-.02));}`)
  for(const x of [day,height,cover,night,water])x.close()
  geometry.dispose()
  return {high,ground,land,lights,streams:streamMap(gl,new TextDecoder().decode(await file('rivers.txt')))}
}

// The images go straight to the GPU, which joins them. Heights arrive as a
// coarse 16-bit parent and an 8-bit child that refines it.
export async function loadPatch(gl:T.WebGLRenderer){
  const open=async(source:string)=>{
    const t=new T.Texture(await image(source));t.flipY=false
    t.minFilter=t.magFilter=T.LinearFilter
    t.generateMipmaps=false
    t.needsUpdate=true
    return t
  }
  const [p,c,d,k,w,i]=await Promise.all([parent,child,day,cover,water,ice].map(open))
  p.minFilter=p.magFilter=T.NearestFilter
  if(!gl.extensions.has('EXT_color_buffer_float')&&!gl.extensions.has('EXT_color_buffer_half_float'))throw Error('Cannot build heights on this GPU')
  const camera=new T.Camera(),scene=new T.Scene(),targets:T.WebGLRenderTarget[]=[]
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3))
  function pass(format:T.PixelFormat,type:T.TextureDataType,uniforms:Record<string,T.IUniform>,body:string){
    const target=new T.WebGLRenderTarget(alps.width,alps.height,{format,type,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,anisotropy:8})
    const material=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms,vertexShader:screen,fragmentShader:'precision highp float;precision highp int;\nin vec2 st;out vec4 color;\n'+body,depthTest:false,depthWrite:false,blending:T.NoBlending})
    const mesh=new T.Mesh(geometry,material)
    mesh.frustumCulled=false
    scene.add(mesh)
    const before=gl.getRenderTarget()
    gl.setRenderTarget(target)
    gl.render(scene,camera)
    gl.setRenderTarget(before)
    scene.remove(mesh)
    material.dispose()
    targets.push(target)
    return target.texture
  }
  // Kilometres. The cubic matches the one used when the child was cut.
  const high=pass(T.RedFormat,T.HalfFloatType,{p:{value:p},c:{value:c}},`uniform sampler2D p,c;
  float at(ivec2 i){vec4 t=texelFetch(p,clamp(i,ivec2(0),textureSize(p,0)-1),0);return (floor(t.r*255.+.5)*256.+floor(t.g*255.+.5))*.125;}
  vec4 cubic(float t){
    const float a=-.75;
    float u=1.-t;
    float w0=a*t*u*u,w1=(a+2.)*t*t*t-(a+3.)*t*t+1.;
    float w2=(a+2.)*u*u*u-(a+3.)*u*u+1.;
    return vec4(w0,w1,w2,1.-w0-w1-w2);
  }
  void main(){
    vec2 q=st*vec2(textureSize(p,0))-.5,f=fract(q);
    ivec2 i=ivec2(floor(q));
    vec4 x=cubic(f.x),y=cubic(f.y);
    float sum=0.;
    for(int k=0;k<4;k++){
      vec4 row=vec4(at(i+ivec2(-1,k-1)),at(i+ivec2(0,k-1)),at(i+ivec2(1,k-1)),at(i+ivec2(2,k-1)));
      sum+=y[k]*dot(x,row);
    }
    float t=texelFetch(c,ivec2(gl_FragCoord.xy),0).r*2.-1.;
    color=vec4(max(0.,sum+sign(t)*t*t*2000.)*.001);
  }`)
  const step=(alps.halfX*2/alps.width).toFixed(8)
  const slopes=pass(T.RGBAFormat,T.HalfFloatType,{high:{value:high}},`uniform sampler2D high;
  float h(int x,int y){return texelFetch(high,clamp(ivec2(gl_FragCoord.xy)+ivec2(x,y),ivec2(0),textureSize(high,0)-1),0).r;}
  void main(){
    float a=h(-1,-1),b=h(1,-1),c=h(-1,1),d=h(1,1);
    color=vec4(2.*(h(1,0)-h(-1,0))+b+d-a-c,2.*(h(0,1)-h(0,-1))+c+d-a-b,0.,0.)/(8.*${step});
    color.b=h(0,0);
  }`)
  const ground=pass(T.RGBAFormat,T.UnsignedByteType,{d:{value:d},w:{value:w}},`uniform sampler2D d,w;void main(){color=vec4(texture(d,st).rgb,texture(w,st).r);}`)
  const land=pass(T.RGBAFormat,T.UnsignedByteType,{k:{value:k},i:{value:i}},`uniform sampler2D k,i;void main(){color=vec4(texture(k,st).rgb,texture(i,st).r);}`)
  for(const t of [p,c,d,k,w,i])t.dispose()
  targets[0].dispose()
  geometry.dispose()
  return {high:slopes,ground,land}
}
