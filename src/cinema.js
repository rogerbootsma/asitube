import films from './catalog.json'
import {start} from './scene'
import {projectFlight} from './filmFlight'
import {autoEco} from './quality'
import {sampleThumbnail,edgeGradient} from './thumbnailGlow'
import {localTrack,lightBeat} from './avatars/subtitles'
import {cueAt} from './cues'
import {playbackMenus} from './playbackMenus'
import {loadPlaylists,observePlaylists} from './playlists'

const $=id=>document.getElementById(id)
const on=(id,fn)=>$(id).onclick=fn
const {body}=document,canvas=$('car'),screen=$('screen'),halo=screen.querySelector('.filmHalo')
let filmPaused=false
const menus=playbackMenus(body,value=>{filmPaused=value;syncSide()})
const root=new URL('/',location.origin)
const legacy=/^#(worlds|studios|branching|vision|follow|contact|hero-title|enquiry-form|world|motion|vision-title|worlds-title|studios-title|branching-title|follow-title|contact-title|story-visual|story-title|enquiry-message)$/
function redirect(){
  if(legacy.test(location.hash))location.replace(new URL('about.html'+location.search+location.hash,root))
}
redirect()
addEventListener('hashchange',redirect)

const v={seat:0,eye:.07,lens:26,yaw:0,pitch:0,guest:true,greeting:0,glow:2}
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let cruising=true
let flat=autoEco()||reduce.matches||innerWidth<900||innerHeight<560
let paused=reduce.matches,side=true,draw,failed=false,watch=false,frame,ready=false
let index=0,zones,stopSample,ms=0,playing=false,sheet,trackToken=0,noticeTimer
const queue=[],byKey=new Map(films.map(f=>['yt:'+f.id,f]))
let store,saved
function loadSaved(){
  store=loadPlaylists()
  saved=store.lists[0].keys.map(k=>byKey.get(k)).filter(Boolean)
  if(store.warning)notice(store.warning)
}
loadSaved()
observePlaylists(()=>{
  $('notice').hidden=true
  loadSaved()
  refresh()
  if($('drawer').open)library()
})
function notice(text){
  $('notice').textContent=text
  $('notice').hidden=false
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>$('notice').hidden=true,3600)
}
const current=()=>films[index]
// Film pages arrive with their own title.
const homeTitle='ASITube — Video Flow'
const filter=$('gridFilter')
let selection=films, gridOrigin
function runtime(film){
  const minutes=parseInt(film.time,10)
  return minutes<10?'Under 10 min':minutes<20?'10–19 min':'20+ min'
}
for(const name of new Set(films.map(f=>f.theme)))$('gridGenres').append(new Option(name,name))
for(const name of ['Under 10 min','10–19 min','20+ min']){
  if(films.some(f=>runtime(f)===name))$('gridTimes').append(new Option(name,name))
}
function filterGrid(value){
  filter.value=value
  selection=value?films.filter(f=>f.theme===value||runtime(f)===value):films
  gridOrigin=null
  const visible=new Set(selection)
  for(const [i,card] of [...$('list').children].entries())card.hidden=!visible.has(films[i])
}
filter.onchange=()=>{
  filterGrid(filter.value)
  select(selection.includes(current())?current():selection[0])
}
on('gridReturn',()=>{
  if(!gridOrigin)return
  const {card,top}=gridOrigin
  scrollTo(0,card.getBoundingClientRect().top+scrollY-top)
  card.focus({preventScroll:true})
  card.scrollIntoView({block:'nearest'})
})
function title(f){return f.theme+'  /  '+f.time}
function button(label,fn){
  const b=document.createElement('button')
  b.textContent=label;b.onclick=fn
  return b
}
function poster(el,f){
  const large=el.id==='art'||el.id==='permission'
  const path='/thumbnails/'+f.id+(large?'-large':'')+'.jpg'
  el.style.backgroundImage='url("'+path+'")'
}
function refresh(){
  const f=current()
  document.title=watch?f.title+' — ASITube':homeTitle
  $('title').textContent=$('chosen').textContent=f.title
  $('meta').textContent=f.creator+'  /  '+title(f)
  $('counter').textContent=String(selection.indexOf(f)+1).padStart(2,'0')+'  /  '+selection.length
  $('gridReturn').hidden=!gridOrigin
  $('save').textContent=saved.includes(f)?'♥ Saved':'♡ Save'
  $('queue').textContent=queue.includes(f)?'✓ Queued':'+ Queue'
  $('library').textContent='My list'+(queue.length?' · '+queue.length:'')
  $('source').href='https://www.youtube.com/watch?v='+f.id
  poster($('art'),f)
  poster($('permission'),f)
  for(const [i,el] of [...$('list').children].entries()) el.setAttribute('aria-current',i===index)
}
function toggle(list,f){
  const n=list.indexOf(f)
  if(n<0&&list===saved)list.unshift(f)
  else if(n<0)list.push(f)
  else list.splice(n,1)
  refresh()
  if(list===saved){
    // Change only this film. Keep custom playlists and unavailable entries.
    const later=store.lists[0],key='yt:'+f.id
    later.keys=n<0?[key,...later.keys]:later.keys.filter(k=>k!==key)
    const warning=store.save(store.lists)
    if(warning)return notice(warning)
  }
  notice(n>=0?'Removed from list':list===saved?'Saved on this device':'Added to queue')
}
on('save',()=>toggle(saved,current()))
on('queue',()=>toggle(queue,current()))
function library(){
  for(const [id,list] of [['upcoming',queue],['saved',saved],['all',films]]){
    const panel=$(id)
    panel.replaceChildren()
    if(!list.length)panel.textContent='No films yet'
    for(const f of list){
      const row=document.createElement('div')
      row.append(button(f.title,()=>{$('drawer').close();select(f,true)}))
      if(list!==films)row.append(button('Remove',()=>{toggle(list,f);library()}))
      else row.append(button(queue.includes(f)?'Queued':'+ Queue',()=>{toggle(queue,f);library()}))
      panel.append(row)
    }
  }
  if(!$('drawer').open)$('drawer').showModal()
}
on('library',library)
for(const close of document.querySelectorAll('.close'))close.onclick=()=>close.parentElement.close()
on('settings',()=>{$('camera').hidden=flat;$('captions').hidden=!watch;$('options').showModal()})
for(const f of films){
  const card=button("",()=>{
    gridOrigin={card,top:card.getBoundingClientRect().top}
    select(f,watch)
    if(!watch){
      $('title').focus({preventScroll:true})
      $('watch').scrollIntoView({block:'nearest'})
    }
  })
  const thumb=new Image()
  thumb.alt='';thumb.loading='lazy';thumb.src='/thumbnails/'+f.id+'.jpg'
  const name=document.createElement('span'),credit=document.createElement('small')
  name.textContent=f.title;credit.textContent=f.creator
  card.title=f.title
  card.append(thumb,name,credit)
  $('list').append(card)
}

// Playback stays in one child document until the viewer leaves the cinema.
function clearTrack(){
  trackToken++;sheet=null;$('srt').value='';$('track').textContent='';$('reaction').hidden=true
}
on('clear',clearTrack)
$('srt').onchange=async()=>{
  const token=++trackToken,file=$('srt').files[0]
  if(!file)return
  try{
    if(file.size>2e6)throw Error()
    const text=await file.text()
    if(token!==trackToken)return
    sheet=localTrack(text,'yt:'+current().id,true).sheet
    $('track').textContent=sheet.cues.length+' reactions ready'
  }catch{clearTrack();$('track').textContent='Check SRT format and size (2 MB maximum).'}
}
function resetPicture(){
  menus(-1)
  clearTrack()
  stopSample?.();zones=null;playing=false;ms=0
  halo.removeAttribute('data-picture')
  halo.style.removeProperty('--edges')
}
function sendFilm(){
  frame.contentWindow.postMessage({film:current().id},location.origin)
  stopSample=sampleThumbnail('yt:'+current().id,palette=>{
    zones=palette
    halo.style.setProperty('--edges',edgeGradient(zones))
  })
}
function unload(){
  frame?.remove();frame=null;ready=false
  resetPicture()
  $('permission').hidden=false;$('embed').hidden=true
  lighting()
}
const venueRoute=/^\/(cinema|sea|cadillac)\/$/.test(location.pathname)
function route(){
  const url=venueRoute?new URL(location.href):watch?new URL('watch/yt/'+current().id+'/#drive-in',root):new URL('/',root)
  url.search=location.search
  if(venueRoute){
    if(watch)url.searchParams.set('film',current().id)
    else url.searchParams.delete('film')
    url.hash=watch?'drive-in':''
  }
  history.replaceState(watch?null:{resume:'yt:'+current().id},'',url)
}
function enter(){
  cruising=false

  if(queue.includes(current()))queue.splice(queue.indexOf(current()),1)
  watch=true
  route()
  center()
  layout()
  refresh()
  if(!frame)$('allow').focus({preventScroll:true})
}
function select(f,open=false){
  if(f!==current()){
    if(frame&&!ready)return notice('Player is loading. Try again or return home.')
    if(!selection.includes(f))filterGrid('')
    index=films.indexOf(f)
    resetPicture()
    if(frame)sendFilm()
  }
  if(open)enter()
  else {cruising=false;center();layout();refresh()}
}
function leave(){
  unload();watch=false;route();center();layout();refresh();$('watch').focus({preventScroll:true})
}
on('watch',enter);on('back',leave);on('decline',leave)
on('allow',()=>{
  if(frame||!watch)return
  frame=document.createElement('iframe')
  frame.title='YouTube cinema'
  frame.allow='autoplay; fullscreen; picture-in-picture; encrypted-media'
  frame.src=new URL('player.html',root)
  $('permission').hidden=true;$('embed').hidden=false
  $('embed').append(frame)
  lighting()
})
addEventListener('message',e=>{
  if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin)return
  const data=e.data
  if(data?.init)return sendFilm()
  if(data?.id!==current().id)return
  if(data.error){
    if(!ready)unload()
    else resetPicture()
    return notice('Playback unavailable. Choose Next or use the YouTube link.')
  }
  if(data.ready)ready=true
  if(data.ended){menus(0);if(queue.length)next()}
  if(Number.isFinite(data.ms)){
    ms=data.ms;playing=data.playing
    menus(data.state ?? (playing?1:2))
    if(playing||ms>0)halo.setAttribute('data-picture','')
  }
})
function adjacent(step){
  return selection[(selection.indexOf(current())+step+selection.length)%selection.length]
}
function next(){
  const f=queue.find(f=>f!==current())||adjacent(1)
  select(f,true)
}
on('next',next)
on('prev',()=>select(adjacent(-1)))
on('forward',()=>select(adjacent(1)))
function lighting(){
  v.glow=$('glow').selectedIndex
  $('rim').setAttribute('aria-pressed',!!v.glow)
  halo.hidden=halo.nextElementSibling.hidden=!frame||!v.glow||flat
  const brightness=$('intensity').value/100
  screen.style.setProperty('--power',Math.min(1,brightness)*(v.glow===1?.48:1))
  screen.style.setProperty('--gain',Math.max(1,brightness))
  screen.style.setProperty('--color',$('saturation').value/100)
  screen.style.setProperty('--spread',$('distance').value/100)
}
for(const id of ['glow','intensity','saturation','distance'])$(id).oninput=lighting
let lastGlow=2
on('rim',()=>{
  if(v.glow)lastGlow=v.glow
  $('glow').selectedIndex=v.glow?0:lastGlow
  lighting()
})
on('reset',()=>{
  for(const id of ['intensity','saturation','distance'])$(id).value=100
  $('glow').selectedIndex=2;lighting()
})

// Share the 26 mm / 60 degree lens between the sky, passing films and screen.
function center(){v.yaw=v.pitch=0}
on('center',center)
$('lens').oninput=e=>{$('mm').textContent=e.target.value+' mm';v.lens=+e.target.value}
$('seat').onchange=e=>{v.seat=e.target.selectedIndex;center()}
$('eye').oninput=e=>v.eye=e.target.value/100
$('guest').onchange=e=>v.guest=e.target.checked
on('greet',()=>{v.greeting++;$('options').close()})
function turn(yaw,pitch){
  v.yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw))
  v.pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,pitch))
}
let drag
canvas.onpointerdown=e=>{
  if(e.button||!e.isPrimary)return
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,a:v.yaw,b:v.pitch}
}
canvas.onpointermove=e=>{
  if(!drag||!canvas.hasPointerCapture(e.pointerId))return
  const scale=Math.PI*26/v.lens/Math.min(innerWidth,innerHeight)
  turn(drag.a+(e.clientX-drag.x)*scale,drag.b+(e.clientY-drag.y)*scale)
}
canvas.onlostpointercapture=()=>drag=null
canvas.ondblclick=center
addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='Escape'&&watch)return leave()
  if(flat)return
  if(e.key==='Home')center()
  else if(e.key==='End')turn(Math.PI,0)
  else if(e.key==='ArrowRight')turn(v.yaw-.105,v.pitch)
  else if(e.key==='ArrowLeft')turn(v.yaw+.105,v.pitch)
  else if(e.key==='ArrowUp')turn(v.yaw,v.pitch+.075)
  else if(e.key==='ArrowDown')turn(v.yaw,v.pitch-.075)
  else return
  e.preventDefault()
})
on('fullscreen',async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{notice('Fullscreen unavailable in this browser.')}
})
on('motion',()=>{paused=!paused;layout()})
on('side',()=>{side=!side;if(!side)cruising=false;layout()})
on('hide',()=>{cruising=true;side=true;layout()})
on('show',()=>{cruising=false;center();layout()})
on('flat',()=>{flat=true;center();layout()})
on('flow',()=>{filterGrid('');flat=false;center();layout();refresh()})
function fallback(){
  draw?.dispose()
  failed=true;flat=true;draw=null;lastStill=null;center();layout()
  notice('3D unavailable. Continue in Free 2D.')
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
canvas.addEventListener('webglcontextrestored',()=>{failed=false;layout()})
function syncSide(){
  const stream=$('stream')
  stream.hidden=flat||(!watch&&!side)
  stream.inert=!side&&!(watch&&filmPaused)
  $('side').setAttribute('aria-pressed',side)
  $('side').title=watch?(side?'Show cards only when paused':'Show cards during playback too'):'Toggle passing films'
}
function layout(){
  if(!flat&&!draw){
    try{draw=start(canvas)}catch(err){console.warn(err);return fallback()}
  }
  body.classList.toggle('flat',flat)
  body.classList.toggle('watch',watch)
  $('flow').disabled=failed
  $('flat').setAttribute('aria-pressed',flat)
  $('flow').setAttribute('aria-pressed',!flat)
  syncSide()
  $('motion').textContent=paused?'Resume':'Pause'
  if(flat||watch)cruising=false
  body.classList.toggle('cruise',cruising)
  $('show').hidden=!cruising
  $('feature').hidden=watch||cruising
  $('browse').hidden=watch
  screen.hidden=$('transport').hidden=!watch
  lighting()
  if(flat){
    screen.style.transform=$('feature').style.transform=''
    scrollTo(0,0)
  }
}
addEventListener('resize',()=>{
  if(!flat&&(innerWidth<900||innerHeight<560)){flat=true;center();layout()}
})
reduce.onchange=()=>{if(reduce.matches){paused=true;layout()}}
function projectAngle(a){
  const clamped=Math.max(-1.2,Math.min(1.2,a)),t=Math.tan(clamped)
  return t+(a-clamped)*(1+t*t)
}
function project(el,width,h){
  const {yaw,pitch,lens}=v
  const d=h*lens/26*Math.sqrt(3)/2
  const pivot=-width/2*Math.sin(Math.max(-Math.PI/2,Math.min(Math.PI/2,yaw*4)))
  const x=d*projectAngle(yaw+Math.atan2(pivot,d)),y=d*projectAngle(pitch)
  el.style.transform=yaw||pitch?
    'translate3d('+x+'px,'+y+'px,0) perspective('+Math.max(width*2.4,h*2)+'px) rotateX('+(.55*Math.sin(pitch))+'rad) rotateY('+(-.65*Math.sin(yaw))+'rad) translateX('+(-pivot)+'px)':''
  $('browse').style.visibility=yaw||pitch?'hidden':''
}
const flights=Array.from({length:8},(_,slot)=>{
  const tile=document.createElement('article')
  let pos=slot+1,film=films[pos]
  const pick=button(film.title,()=>select(film,watch))
  pick.className='pick'
  pick.tabIndex=-1
  poster(pick,film)
  const info=document.createElement('small')
  info.textContent=title(film)
  pick.prepend(info)
  const bar=document.createElement('div')
  bar.append(button('Watch',()=>select(film,true)),button('+ Queue',()=>toggle(queue,film)),button('Save',()=>toggle(saved,film)))
  // Keyboard users have the same films and actions in the stationary list.
  for(const b of bar.children)b.tabIndex=-1
  tile.append(pick,bar);tile.className='pass';tile.dataset.slot=slot
  $('stream').append(tile)
  return {tile,advance(){
    pos=(pos+8)%films.length
    film=films[pos]
    pick.textContent=film.title
    info.textContent=title(film)
    pick.prepend(info)
    poster(pick,film)
  },phase:[.66,.35,.32,.69,1.66,1.35,1.32,1.69][slot],hover:false,hold:0}
})
for(const item of flights){
  item.tile.onpointerenter=()=>item.hover=true
  item.tile.onpointerleave=()=>item.hover=false
}
function streams(w,h,width,dt){
  const wing=(w-width)/2,base=Math.min(.92*wing,.41*h)
  const idle=body.hasAttribute('data-card-idle')
  flights.forEach((card,slot)=>{
    const {tile}=card
    if(card.hover&&!tile.matches(':hover'))card.hover=false
    const held=card.hover&&!idle
    if(!held&&!paused){card.phase+=dt/(watch?36:24);if(card.phase>=2){card.phase-=2;card.advance()}}
    card.hold+=((held?1:0)-card.hold)*Math.min(1,dt*12)
    const p=projectFlight(slot,card.phase,card.hold,w,h,wing,.13*h,v.yaw,v.pitch,v.lens/26,.51*h)
    tile.hidden=!p
    if(!p)return
    tile.style.width=base+'px'
    tile.style.opacity=p.fade
    tile.style.transform='translate3d('+p.x+'px,'+p.y+'px,0) translate(-50%,-50%) perspective('+p.focal+'px) rotateY('+p.turn+'rad) rotateX('+p.tilt+'rad) scale('+p.scale+')'
  })
}
let t=2,last=0,slow=0,eco=autoEco(),lastStill
function animate(now){
  requestAnimationFrame(animate)
  if(document.hidden||now-last<(flat?90:eco?32:15))return
  const dt=Math.min(.1,(now-last)/1000);last=now
  if(!paused)t+=dt
  const cue=cueAt(sheet,'yt:'+current().id,ms)
  $('reaction').hidden=!cue
  if(cue&&$('reaction').textContent!==cue.text)$('reaction').textContent=cue.text
  if(flat)return
  if(!eco&&dt>.029&&++slow>50)eco=true
  const w=innerWidth,h=innerHeight,el=watch?screen:$('feature'),width=cruising?Math.min(w*.25,h*.43):el.offsetWidth
  if(!halo.hidden)halo.style.setProperty('--pulse',playing&&!paused?1+.055*Math.sin(ms*Math.PI/3400)+lightBeat(sheet,ms):1)
  project(el,width,h)
  if(side||filmPaused)streams(w,h,width,dt)
  // Pausing movement also suspends GPU draws until the view or cue changes.
  if(paused){
    const still=JSON.stringify([v,w,h,!!frame,!!zones,cue?.at_ms])
    if(still===lastStill)return
    lastStill=still
  }else lastStill=null
  try{draw(v,w,h,t,eco,paused,!!frame,zones,ms,cue)}catch(err){console.warn(err);fallback()}
}
const venueFilm=venueRoute&&new URLSearchParams(location.search).get('film')
const deep=films.find(f=>f.id===venueFilm||location.pathname==='/watch/yt/'+f.id+'/')
if(deep){index=films.indexOf(deep);watch=true}
else if(history.state?.resume){
  const selected=films.findIndex(f=>history.state.resume==='yt:'+f.id)
  if(selected!==-1){index=selected;cruising=false}
}
refresh()
layout()
requestAnimationFrame(animate)
