import {createRoot} from 'react-dom/client'
import {CinemaApp} from './app'
import {recalledRoom} from './core/venue'
import {warmRide} from './cinema/ride'
import films from '../src/catalog.json'
import './orbit.css'
import './browse.css'
import './discussion.css'
import './cinema/classic.css'
import './cinema/station.css'

function channel(){
  const lanes=[...new Set(films.map(f=>f.lane))].map(id=>{
    const entries=films.filter(f=>f.lane===id).map(film=>{
      const [m,s]=film.time.split(':').map(Number)
      const own=film.channel.startsWith('@')
      return {video_key:'yt:'+film.id,title:film.title,duration_seconds:m*60+s,
        channel_title:film.creator,channel_id:film.channel,studio_slug:own?'asi-tube':film.channel,
        genre:film.theme,
      }
    })
    return {id,label:entries[0].genre,films:entries,axis:'genre' as const}
  })
  return {scope:'channel',title:'AI Film Night',lanes}
}
function start(){
  const data=channel()
  document.documentElement.dataset.rc2Desktop='true'
  const root=document.getElementById('root')!
  if(recalledRoom()==='desert')warmRide()
  createRoot(root).render(<CinemaApp data={data}/>)
}
try{start()}catch{location.replace(location.pathname+'?lite=1'+location.hash)}
