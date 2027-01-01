import * as T from 'three'

// Patterns that are worked out from a seed: wood, wool, leather, clouds, city lights. Together they take a second or so,
// and the page would stand still for all of it. So a second thread makes them, from this same module, while the files of
// the station are still on their way. The textures are there from the start, and empty until their pattern comes in.
type Pattern=Uint8Array<ArrayBuffer>
const makers=new Map<string,()=>Pattern>()
export const pattern=(name:string,make:()=>Pattern)=>{makers.set(name,make);return name}

let waiting:{name:string;texture:T.DataTexture}[]=[]
export function later(name:string,wide:number,tall:number){
  const texture=new T.DataTexture(null,wide,tall)
  waiting.push({name,texture})
  return texture
}

// The module in which all patterns are known: the one that the page has loaded.
let home=''
export const livesIn=(url:string)=>{home=url}
if(typeof self!=='undefined'&&!('document' in self))(self as unknown as Worker).addEventListener('message',(e:MessageEvent<string>)=>{
  const make=makers.get(e.data);if(!make)throw Error('No pattern '+e.data)
  const data=make();self.postMessage([e.data,data],{transfer:[data.buffer]})
})

// Fills every texture asked for since the last time. Never fails: without a second thread the page makes them itself, one at a time.
export async function fill(){
  const list=waiting;waiting=[]
  const put=(name:string,data:Pattern)=>{for(const w of list)if(w.name===name&&!w.texture.image.data){w.texture.image.data=data;w.texture.needsUpdate=true}}
  if(typeof Worker!=='undefined'&&home)try{
    const worker=new Worker(home,{type:'module'})
    try{
      await new Promise<void>((done,fail)=>{
        let left=list.length
        worker.onmessage=(e:MessageEvent<[string,Pattern]>)=>{put(...e.data);if(!--left)done()}
        worker.onerror=e=>{e.preventDefault();fail(Error('No second thread'))}
        for(const w of list)worker.postMessage(w.name)
      })
    }finally{worker.terminate()}
  }catch{}
  for(const w of list)if(!w.texture.image.data){await new Promise(r=>setTimeout(r));put(w.name,makers.get(w.name)!())}
}
