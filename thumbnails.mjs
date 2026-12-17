// Release-time fetch only. Keep the creators' original JPEGs out of Git history.
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {setTimeout as delay} from 'node:timers/promises'
import {pathToFileURL} from 'node:url'

export function checkThumbnail(data) {
  if(data.length<1200 || data.length>4_000_000 || data.readUInt16BE()!==0xffd8 ||
     data.readUInt16BE(data.length-2)!==0xffd9)throw Error('Invalid thumbnail JPEG')
  for(let offset=2;offset<data.length-9;){
    if(data[offset]!==255)break
    const marker=data[offset+1], length=data.readUInt16BE(offset+2)
    if(length<2||offset+2+length>data.length)break
    if([192,193,194].includes(marker)){
      const width=data.readUInt16BE(offset+7),height=data.readUInt16BE(offset+5)
      if(width>=320 && height>=180 && width<=4096 && height<=4096)return width
      break
    }
    offset+=2+length
  }
  throw Error('Missing or undersized thumbnail')
}

async function download(id,size) {
  for(let attempt=1;attempt<=3;attempt++){
    try{
      const response=await fetch('https://i.ytimg.com/vi/'+id+'/'+size+'.jpg',{
        redirect:'error',signal:AbortSignal.timeout(15000)
      })
      if(response.status===404){await response.body?.cancel();return null}
      if(!response.ok||response.headers.get('content-type')!=='image/jpeg')throw Error('HTTP '+response.status)
      const data=Buffer.from(await response.arrayBuffer())
      checkThumbnail(data)
      return data
    }catch(error){
      if(attempt===3)throw new Error(id+' '+size+': '+error.message)
      await delay(800*attempt)
    }
  }
}

async function refresh(){
  const films=JSON.parse(await readFile('src/catalog.json'))
  const queue=films.map(f=>f.id)
  if(!queue.every(id=>/^[\w-]{11}$/.test(id)))throw Error('Invalid video ID')
  const directory='dist/thumbnails'
  await mkdir(directory,{recursive:true})
  const hashes=new Set()
  let small=0,large=0,hd=0
  async function worker(){
    while(queue.length){
      const id=queue.shift()
      const card=await download(id,'hqdefault')??await download(id,'mqdefault')
      if(!card)throw Error('No thumbnail for '+id)
      const poster=await download(id,'maxresdefault')??card
      hashes.add(createHash('sha256').update(card).digest('hex'))
      await writeFile(directory+'/'+id+'.jpg',card)
      await writeFile(directory+'/'+id+'-large.jpg',poster)
      small+=card.length
      large+=poster.length
      if(checkThumbnail(poster)>=1000)hd++
    }
  }
  await Promise.all(Array.from({length:4},worker))
  console.log({films:films.length,distinct:hashes.size,hd,cardBytes:small,posterBytes:large})
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)await refresh()
