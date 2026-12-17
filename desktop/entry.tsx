import {createRoot} from 'react-dom/client'
import {CinemaApp} from './app'
import {poster} from './commerce/flowPoster'
import films from '../src/catalog.json'
import './orbit.css'

async function channel(){
  const sheet=new Image(), canvas=document.createElement('canvas')
  canvas.width=3*480;canvas.height=6*270
  const ctx=canvas.getContext('2d')!
  const columns=[0,1,2,0,2,1,0,1,2,1]
  const lanes=[...new Set(films.map(f=>f.lane))].map((id,row)=>{
    const entries=films.filter(f=>f.lane===id).map((film,i)=>{
      const [m,s]=film.time.split(':').map(Number)
      const own=film.channel.startsWith('@')
      const url='https://www.youtube.com/'+(own?'':'channel/')+film.channel
      return {video_key:'yt:'+film.id,title:film.title,duration_seconds:m*60+s,
        channel_title:film.creator,channel_id:film.channel,studio_slug:own?'asi-tube':film.channel,
        illustration:{sheet,col:columns[i%columns.length],row:row%6},genre:film.theme,
        details:{summary:film.theme+' · '+film.time+' · '+film.creator,tools:[],socials:[{label:film.creator,url}]}}
    })
    return {id,label:id==='asi-tube'?'ASI Tube':entries[0].genre,films:entries,axis:'genre' as const}
  })
  // Draw the 18 genre covers locally, with stable assignments across runtime filters.
  lanes.slice(0,6).forEach((lane,row)=>{
    for(let col=0;col<3;col++)ctx.drawImage(poster(lane,col,true,true,true),col*480,row*270,480,270)
  })
  sheet.src=canvas.toDataURL('image/jpeg',.9)
  await sheet.decode()
  return {sheet,data:{scope:'channel',title:'AI Film Night',lanes}}
}
async function start(){
  const {sheet,data}=await channel()
  document.documentElement.dataset.rc2Desktop='true'
  document.documentElement.style.setProperty('--genre-atlas','url("'+sheet.src+'")')
  const root=document.getElementById('root')!
  createRoot(root).render(<CinemaApp data={data}/>)
}
start().catch(()=>location.replace(location.pathname+'?lite=1'+location.hash))
