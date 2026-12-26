import * as T from 'three'
import {image} from '../files'
import {sources} from './imagery'

function texture(data:Uint8Array,w:number,h:number,format:typeof T.RedFormat|typeof T.RGBAFormat){
  const t=new T.DataTexture(data,w,h,format)
  t.magFilter=T.LinearFilter
  t.minFilter=T.LinearMipmapLinearFilter
  t.generateMipmaps=true
  t.anisotropy=4
  t.needsUpdate=true
  return t
}

export function geographicMaps(weather:()=>Promise<void>){
  const blank=()=>texture(new Uint8Array(1),1,1,T.RedFormat)
  const uniforms={
    lights:{value:blank()},relief:{value:blank()},projection:{value:new T.Vector4(0,0,1,1)},mapped:{value:0}
  }
  let current='',requested='',pending=false,overcast:Promise<void>|undefined
  const lastLoad={key:'',decodeMs:0,textureBytes:0,failures:0}
  // Keep the source PNG/JPEG reprojection outside the runtime. Decode just
  // one requested region. Never put a late request under a different camera.
  async function load(key:string){
    const start=performance.now()
    const [lon,lat,sx,sy,...assets]=sources[key]
    const images=await Promise.all(assets.map(src=>image(src,false)))
    // The cloud image is shared by every region. A clear sky is an
    // acceptable fallback, so a failure here never blocks the ground.
    await (overcast??=weather())
    if(key!==requested)return
    const canvas=document.createElement('canvas')
    const ctx=canvas.getContext('2d',{willReadFrequently:true})!
    function rgba(img:ImageBitmap){
      canvas.width=img.width;canvas.height=img.height
      ctx.drawImage(img,0,0)
      return ctx.getImageData(0,0,img.width,img.height).data
    }
    const [night,day,height]=images
    if(day.width!==height.width||day.height!==height.height)throw Error('Mismatched surface grids')
    const colour=rgba(day),altitude=rgba(height)
    for(let i=0;i<colour.length;i+=4)colour[i+3]=altitude[i]
    const mask=rgba(night)
    const luminance=new Uint8Array(night.width*night.height)
    for(let i=0;i<luminance.length;i++)luminance[i]=mask[i*4]
    canvas.width=canvas.height=1
    uniforms.lights.value.dispose()
    uniforms.relief.value.dispose()
    uniforms.lights.value=texture(luminance,night.width,night.height,T.RedFormat)
    uniforms.relief.value=texture(new Uint8Array(colour.buffer),day.width,day.height,T.RGBAFormat)
    uniforms.projection.value.set(lon,lat,sx,sy)
    current=key
    lastLoad.key=key
    lastLoad.decodeMs=performance.now()-start
    lastLoad.textureBytes=colour.byteLength+luminance.byteLength
  }
  async function select(key:string,redraw:()=>void){
    requested=key
    if(pending)return
    if(current===key){
      uniforms.mapped.value=1
      return
    }
    pending=true
    try{
      while(requested!==current){
        const id=requested
        try{await load(id)}catch(e){
          lastLoad.failures++
          throw e
        }
      }
    }finally{
      pending=false
      uniforms.mapped.value=Number(current===requested)
      redraw()
    }
  }
  return {uniforms,select,lastLoad,ready:()=>!pending}
}
