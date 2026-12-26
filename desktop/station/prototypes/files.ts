// Every file of the scene comes in through here. The host page says where from, once, before the scene starts.
let source:(name:string)=>Promise<ArrayBuffer>=async name=>{throw Error('No source for '+name)}
export const setSource=(load:typeof source)=>{source=load}
export const file=async(name:string)=>{
  const visit=source, bytes=await visit(name)
  if(visit!==source)throw new DOMException('Venue changed','AbortError')
  return bytes
}
const types:Record<string,string>={avif:'image/avif',png:'image/png',jpg:'image/jpeg'}
// A picture without <img>, so the img-src rule of the site stays as strict as it is. Textures made from it need flipY=false:
// the graphics card ignores flipY for these, so the picture is turned here instead.
export async function image(name:string,flip=true){
  const type=types[name.split('.').pop()!]
  const visit=source
  const bitmap=await createImageBitmap(new Blob([await file(name)],{type}),{imageOrientation:flip?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'})
  if(visit!==source){bitmap.close();throw new DOMException('Venue changed','AbortError')}
  return bitmap
}
