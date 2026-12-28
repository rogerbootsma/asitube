// Isolate the same-origin bridge. No browser, network or provider account.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'

const source=await readFile(new URL('../dist/player.js',import.meta.url),'utf8')
const id='EglFyAtzmv4',next='o8ntbC9vnKM'
function playback(preview=false){
  const messages=[],loads=[],timers=new Set()
  const origin='https://example.test'
  const parent={postMessage:(data,target)=>{assert.equal(target,origin);messages.push(data)}}
  const window={addEventListener:(_,f)=>window.receive=f}
  const player={
    id,state:1,time:42.3,playVideo(){},mute(){},pauseVideo(){this.state=2},
    getVideoData(){return {video_id:this.id}},
    getPlayerState(){return this.state},
    getCurrentTime(){return this.time},
    loadVideoById(...args){this.id=args[0];loads.push(args)}
  }
  let events,tick
  runInNewContext(source,{parent,window,location:{origin},
    setInterval:f=>tick=f,setTimeout:f=>{timers.add(f);return f},clearTimeout:f=>timers.delete(f),
    document:{createElement:()=>({}),head:{append(){}}},
    YT:{Player:class {constructor(_,opts){events=opts.events;return player}}}
  })
  const send=data=>window.receive({source:parent,origin,data})
  send({film:id,preview})
  window.onYouTubeIframeAPIReady()
  events.onReady({target:player})
  const state=data=>{player.state=data;events.onStateChange({data});tick()}
  state(1)
  return {player,messages,loads,timers,tick,send,state,error:data=>events.onError({data})}
}
{
  const p=playback()
  p.player.time=0
  p.state(-1)
  p.error(5)
  assert.deepEqual(p.loads,[[id,42.3]])
  assert.equal(p.messages.at(-1).recovering,true)
  p.state(0)
  assert(!p.messages.some(m=>m.ended))
  p.player.time=43
  p.state(1)
  assert.equal(p.timers.size,0)
  assert.equal(p.messages.at(-1).ms,43000)
  p.error(5)
  p.tick()
  assert.equal(p.messages.at(-1).code,5)
  assert(p.messages.at(-1).error)
  assert.equal(p.loads.length,1)
}
for(const code of [2,100,101,150,153]){
  const p=playback()
  p.error(code)
  assert.equal(p.loads.length,0)
  assert.equal(p.messages.at(-1).code,code)
}
for(const kind of ['preview','pause','ended','command','no progress','stale']){
  const p=playback(kind==='preview')
  if(kind==='pause')p.state(2)
  if(kind==='ended')p.state(0)
  if(kind==='command')p.send({film:id,pause:true})
  if(kind==='no progress'){p.player.time=0;p.tick()}
  if(kind==='stale')p.player.id=next
  p.error(5)
  assert.equal(p.loads.length,0,kind)
}
{
  const p=playback()
  p.error(5)
  assert.equal(p.timers.size,1)
  for(const fire of p.timers)fire()
  assert(p.messages.at(-1).error)
  assert.equal(p.loads.length,1)
}
{
  const p=playback()
  p.error(5)
  p.send({film:next})
  assert.equal(p.timers.size,0)
  p.player.time=8
  p.state(1)
  p.error(5)
  assert.deepEqual(p.loads,[[id,42.3],[next],[next,8]])
  p.state(1)
  p.state(0)
  assert.equal(p.messages.filter(m=>m.ended).length,1)
}
console.log('PASS provider recovery, exclusions, timeout, switching and queue')
