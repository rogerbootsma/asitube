import {useMemo, useState, type ReactNode} from 'react'
import {names,roomNames} from './avatars/dialogue'
import {produce,assignPassenger,isProduce} from './produce'
import {resource} from './ride'
import {isPerson,parsePerson,personId,personName,randomPerson,recolor,outfits,sexOf,mostPeople,type Person} from './people/list'
import {firstBody} from './crew'
import type {Plan} from '../classic/prototypes/audience/sharedSeats'

export type Seats = Record<number,string>
type Place = {id:number,label:string,disabled?:boolean}
export const seatNames:Record<string,string> = {...names,...produce, frog:'Tree frog',robot:'Robot',cat:'Four-tailed cat'}
// The cat only rides along in the Cadillac.
const eligible = (id:string) => id==='cat' || Object.hasOwn(names,id) || isProduce(id)
const classicPlaces=Array.from({length:60},(_,id)=>({id,label:'ABCDEF'[Math.floor(id/10)]+(id%10+1)}))
export const classicSeats=classicPlaces
export const places=(labels:string[],start=0)=>labels.map((label,i)=>({label,id:start+i}))
export function read<T>(name:string,fallback:T,test:(value:T)=>boolean){
  try{
    const raw=localStorage.getItem('asi:seating.1.'+name)
    if(raw){const value=JSON.parse(raw);if(test(value))return value}
  }catch{}
  return fallback
}
export function save(name:string,value:unknown){
  try{localStorage.setItem('asi:seating.1.'+name,JSON.stringify(value))}catch{}
}

declare const __SEAT_ANIMALS__:string
declare const __SEAT_PEOPLE__:string
let retry=0
async function body(code:string){
  const response=await fetch('/people/'+code+'.json?v='+__SEAT_PEOPLE__,{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(45000)})
  if(!response.ok)throw Error('Body unavailable')
  return response.json()
}
const load:Plan['load']=async (id,ctx)=>{
  if(isPerson(id)){
    const path='/people.js?v='+__SEAT_PEOPLE__+(retry?'&retry='+retry:'')
    const mod:typeof import('./seatPeople')=await import(path).catch(e=>{retry++;throw e})
    return mod.makePerson(id,body,ctx)
  }
  if(id!=='frog'&&!Object.hasOwn(roomNames,id))throw Error('Unknown animal')
  const path='/seat-animals.js?v='+__SEAT_ANIMALS__+(retry?'&retry='+retry:'')
  const mod:typeof import('./seatAnimals')=await import(path).catch(e=>{retry++;throw e})
  return mod.makeAnimal(id,resource,ctx)
}
export function useRoomSeats(name:'classic'|'station'|'house',crowd:boolean){
  const valid=(seats:Seats)=>{
    const seen=new Set<string>()
    if(seats&&typeof seats==='object'&&Object.values(seats).filter(isPerson).length>mostPeople)return false
    return seats && !Array.isArray(seats) && typeof seats==='object' && Object.entries(seats).every(([key,id])=>{
      const i=+key
      if(!Number.isInteger(i)||String(i)!==key||(name==='classic'?i<0||i>=60:(i<12||i>34)&&!(name==='house'&&i>=45&&i<=49)))return false
      if(id==='')return true
      if(id==='fox'||id==='cat'||(!eligible(id)&&id!=='frog'&&!(name==='classic'&&isPerson(id)))||seen.has(id))return false
      seen.add(id);return true
    })
  }
  const [seats,set]=useState<Seats>(()=>read(name,{},valid))
  // Anybody at all on a first visit, and the same person from then on. A saved empty string means "Not shown".
  const [you,become]=useState<string>(()=>{
    if(name!=='classic')return ''
    const known=read<string|null>('you',null,v=>v===''||v!==null&&isPerson(v)),id=known??firstBody()
    if(known===null)save('you',id)
    return id
  })
  const plan=useMemo<Plan>(()=>({seats,load,crowd,you}),[seats,crowd,you])
  return {plan,change(next:Seats){set(next);save(name,next)},become(id:string){become(id);save('you',id)},show:crowd||!!you||Object.values(seats).some(Boolean)}
}

// A missing key leaves that place available to the automatic audience.
// An empty string explicitly reserves an empty seat.
export function assignSeat(current:Seats, seat:number, id:string){
  const next={...current}
  if(id==='auto'){delete next[seat];return next}
  if(id==='random-produce')id=assignPassenger([...Object.values(next),''],Object.keys(next).length,id).at(-1)!
  const previous=Object.keys(next).find(key=>id&&next[+key]===id)
  if(previous!==undefined && +previous!==seat)next[+previous]=next[seat]==='robot'?'':next[seat]||''
  next[seat]=id
  return next
}

// What can be changed about one person. Every choice gives a new line of text, and that is the whole person.
function Wardrobe({id,change,yours}:{id:string,change:(id:string)=>void,yours?:boolean}){
  const p=parsePerson(id)
  if(!p)return null
  const set=(next:Partial<Person>)=>change(personId({...p,...next}))
  const whose=yours?'Your ':'Companion '
  return <details>
    <summary>{yours?'Your clothes and colors':'Clothes and colors'}</summary>
    <label>Clothes
      <select aria-label={whose+'clothes'} value={p.outfit} onChange={e=>set({outfit:e.target.value})}>
        {Object.entries(outfits[sexOf(p)]).map(([key,text])=><option value={key} key={key}>{text}</option>)}
      </select>
    </label>
    <label>Colors
      <select aria-label={whose+'colors'} value={p.tone} onChange={e=>set({tone:e.target.value as Person['tone']})}>
        <option value="b">Bright</option><option value="m">Mellow</option>
      </select>
    </label>
    <label>Finish
      <select aria-label={whose+'finish'} value={p.finish} onChange={e=>set({finish:e.target.value as Person['finish']})}>
        <option value="f">Facets</option><option value="c">Calm</option><option value="p">Painted</option>
      </select>
    </label>
    <div className="seatActions">
      <button type="button" onClick={()=>change(recolor(p))}>New colors</button>
      <button type="button" onClick={()=>change(randomPerson(sexOf(p),p))}>Someone else</button>
      <button type="button" aria-pressed={p.skin==='p'} onClick={()=>set({skin:p.skin==='p'?'n':'p'})}>Color patches on skin</button>
    </div>
  </details>
}

type Props={
  people?:boolean, you?:string, become?:(id:string)=>void,
  venue:string, yours:number, views:Place[], sit?:(place:number)=>void,
  guests:Place[], seats:Seats, change:(next:Seats)=>void, selected?:number, reserve?:string,
  automatic?:boolean, children?:ReactNode, room?:boolean, extras?:(seat:number,id:string)=>ReactNode
}
export function SeatsPanel({venue,yours,views,sit,guests,seats,change,selected,reserve,automatic,room,children,extras,people,you,become}:Props){
  const [choice,select]=useState(selected)
  const [query,search]=useState('')
  const [filter,show]=useState('All')
  const [stars,setStars]=useState<string[]>(()=>read('favorites',[],v=>Array.isArray(v)&&v.every(eligible)))
  const [undo,setUndo]=useState<{before:Seats,after:Seats}|null>(null)
  const [notice,say]=useState('')
  const spot=guests.find(p=>p.id===choice&&p.id!==yours)??guests.find(p=>p.id!==yours)
  const index=spot?.id??-1,id=seats[index]||''
  const auto=room&&!Object.hasOwn(seats,index)
  const label=(key:string)=>seatNames[key]||personName(key)||'Empty'
  const title=(p:Place)=>p.label+' · '+(p.id===yours?'You':!Object.hasOwn(seats,p.id)&&automatic?'Audience':label(seats[p.id]))
  const occupied=(key:string)=>guests.find(p=>seats[p.id]===key&&p.id!==yours&&p.id!==index)
  const entries=(group:Record<string,string>)=>Object.entries(group).filter(([key,text])=>
    (filter!=='Favorites'||stars.includes(key))&&text.toLowerCase().includes(query.toLowerCase().trim()))
  const animals=filter==='Fruit & veg'||filter==='People'?[]:entries(room?{...roomNames,frog:'Tree frog'}:venue==='Cadillac'?{...names,cat:seatNames.cat}:roomNames)
  const food=filter==='Animals'||filter==='People'?[]:entries(produce)
  const starred=stars.includes(id)
  const canUndo=undo&&JSON.stringify(undo.after)===JSON.stringify(seats)
  function pick(key:string){
    if(!spot||key==='choose')return
    if(key==='woman'||key==='man'){
      if(!isPerson(id)&&Object.values(seats).filter(isPerson).length>=mostPeople){say('Up to '+mostPeople+' people for now');return}
      key=randomPerson(key==='woman'?'f':'m',parsePerson(id))
    }
    const next=assignSeat(seats,index,key)
    const result=next[index]
    change(next);setUndo({before:seats,after:next})
    say(spot.label+' · '+(result===undefined?'Automatic':label(result)))
    search('');show('All')
  }
  function options(list:[string,string][]){
    return list.map(([key,text])=>{
      const other=occupied(key)
      return <option value={key} key={key} disabled={key===reserve}>
        {text}{key===reserve?' · Chauffeur':other?' · '+(id?'Swap with ':'Move from ')+other.label:''}
      </option>
    })
  }
  function choose(n:number){select(n);say('');search('');show('All')}
  return <section className="castSeats" aria-label={venue+' seating'}>
    <label>Your seat
      <select aria-label="Your seat" value={yours} disabled={!sit} onChange={e=>{
        sit?.(+e.target.value);say('');setUndo(null)
      }}>
        {views.map(p=><option key={p.id} value={p.id} disabled={p.disabled}>
          {p.label}{p.disabled?' · unavailable during film':seats[p.id]&&p.id!==yours?' · '+label(seats[p.id]):''}
        </option>)}
      </select>
    </label>
    {become&&<label>Your own body
      <select aria-label="Your own body" value="choose" onChange={e=>become(e.target.value==='none'?'':randomPerson(e.target.value==='woman'?'f':'m',parsePerson(you)))}>
        <option value="choose" disabled>{you?personName(you):'Not shown'}</option>
        <option value="woman">Random woman</option>
        <option value="man">Random man</option>
        <option value="none">Not shown</option>
      </select>
    </label>}
    {become&&you&&<Wardrobe yours id={you} change={become}/>}
    {spot&&<>
      <label>Companion seat
        <select aria-label="Companion seat" value={index} onChange={e=>choose(+e.target.value)}>
          {guests.map(p=><option key={p.id} value={p.id} disabled={p.id===yours}>{title(p)}</option>)}
        </select>
      </label>
      <details>
        <summary>Seat map</summary>
        <div className="seatGrid" data-room={venue}>
          {guests.map((p,i)=><button type="button" key={p.id} title={title(p)} aria-label={title(p)}
            aria-pressed={p.id===index} disabled={p.id===yours} data-full={!!seats[p.id]} onClick={()=>choose(p.id)}>
            {p.id===yours?'You':venue==='Classic Cinema'?p.label:venue==='Station'||venue==='Cloud House'?i+1:p.label}
          </button>)}
        </div>
      </details>
      <div className="seatFilters" role="group" aria-label="Character type">
        {['All',...people?['People']:[],'Animals','Fruit & veg','Favorites'].map(s=><button type="button" key={s}
          aria-pressed={filter===s} onClick={()=>show(s)}>{s}</button>)}
      </div>
      <input type="search" aria-label="Search companions" placeholder="Find a companion" value={query} onChange={e=>search(e.target.value)}/>
      <label>Companion
        <select aria-label="Companion" value="choose" onChange={e=>pick(e.target.value)}>
          <option value="choose" disabled>{id?label(id):auto&&automatic?'Automatic audience':'Choose a companion'}</option>
          {people&&(filter==='All'||filter==='People')&&!query.trim()&&<optgroup label="People">
            <option value="woman">Random woman</option>
            <option value="man">Random man</option>
          </optgroup>}
          {!!animals.length&&<optgroup label="Animals">{options(animals)}</optgroup>}
          {!!food.length&&<optgroup label="Fruit and vegetables">{options(food)}</optgroup>}
          <optgroup label="Seat options">
            <option value="random-produce">Random fruit or vegetable</option>
            <option value="">Leave empty</option>
            {room&&<option value="auto">Return to automatic audience</option>}
          </optgroup>
        </select>
      </label>
      {people&&isPerson(id)&&<Wardrobe id={id} change={pick}/>}
      {!animals.length&&!food.length&&!(people&&filter==='People')&&<small>{filter==='Favorites'&&!stars.length?'Star a companion to find them in every venue.':'No matching companions.'}</small>}
      <div className="seatActions">
        <button type="button" title="Random fruit or vegetable" onClick={()=>pick('random-produce')}>{isProduce(id)?'Reroll':'Random fruit or veg'}</button>
        {eligible(id)&&<button type="button" aria-label="Favorite" aria-pressed={starred} title={starred?'Remove favorite':'Save favorite'} onClick={()=>{
          const next=starred?stars.filter(v=>v!==id):[...stars,id]
          save('favorites',next);setStars(next)
        }}>{starred?'★':'☆'}</button>}
        {id&&<button type="button" onClick={()=>pick('')}>Remove</button>}
        {canUndo&&<button type="button" onClick={()=>{change(undo.before);setUndo(null);say('Undone')}}>Undo</button>}
      </div>
      <small role="status">{notice}</small>
      {extras?.(index,id)}
    </>}
    {children}
  </section>
}
