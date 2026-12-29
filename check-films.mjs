// Asks YouTube whether every film in the catalog may still be embedded, and whether its title changed.
// Run by hand or on a schedule: node check-films.mjs. Reads public pages only and changes nothing.
import {readFile} from 'node:fs/promises'
const films=JSON.parse(await readFile('src/catalog.json','utf8')),queue=[...films],blocked=[],renamed=[],unknown=[]
async function check(film){
  const address='https://www.youtube.com/watch?v='+film.id
  for(let attempt=0;attempt<3;attempt++){
    try{
      const res=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent(address),{signal:AbortSignal.timeout(15000)})
      // 401 and 403: embedding refused or private. 404 and 400: removed.
      if([400,401,403,404].includes(res.status))return blocked.push([film.id,res.status,film.title])
      if(res.ok){
        const {title}=await res.json(),same=s=>s.replace(/\s+/g,' ').trim()
        if(same(title)!==same(film.title))renamed.push([film.id,film.title,title])
        return
      }
    }catch{}
    await new Promise(done=>setTimeout(done,1500*(attempt+1)))
  }
  unknown.push([film.id,film.title])
}
await Promise.all(Array.from({length:4},async()=>{while(queue.length)await check(queue.shift())}))
for(const [name,list] of [['Cannot be embedded',blocked],['Renamed on YouTube',renamed],['No clear answer',unknown]])
  if(list.length)console.log(name+':\n'+list.map(row=>'  '+row.join(' | ')).join('\n'))
console.log(films.length-blocked.length-unknown.length+' of '+films.length+' films can be embedded.')
if(blocked.length||unknown.length)process.exitCode=1
