// The parent creates this document only after consent. Direct visits stay inert.
(() => {
  if (parent === window) return
  const send = data => parent.postMessage(data, location.origin)
  let player, id, preview=false, play=false, ready=false, started=false
  let seconds=0, active=false, retried=false, recovery, failed=false
  const stopRecovery=()=>{
    clearTimeout(recovery)
    recovery=undefined
  }
  const fail=(code)=>{
    stopRecovery()
    if(failed)return
    active=started=false
    failed=true
    send({id,error:true,code:Number.isInteger(code)?code:null})
  }
  function onError({data}){
    const film=player?.getVideoData?.()?.video_id
    if(film && film!==id)return
    // A media failure can leave the official player unstarted. Resume once
    // from a known playing sample. Never retry restrictions or previews.
    if(data===5 && ready && film===id && active && seconds>0 && !preview && !retried){
      retried=true
      active=started=false
      recovery=setTimeout(()=>fail(5),12000)
      send({id,recovering:true,code:data})
      try {player.loadVideoById(id,seconds);return} catch {}
    }
    fail(data)
  }
  const timeout=setTimeout(fail,18000)
  window.onYouTubeIframeAPIReady=()=>{
    player=new YT.Player('target',{
      videoId:id, width:'100%',height:'100%',
      playerVars:{origin:location.origin,playsinline:1},
      events:{
        onReady:({target}={})=>{
          ready=true
          clearTimeout(timeout)
          send({id,ready})
          if(preview&&target){target.mute();target.playVideo()}
          else if(play&&target) target.playVideo()
        },
        onError,
        onStateChange:({data})=>{
          const film=player?.getVideoData?.()?.video_id
          if(film && film!==id)return
          if(data===1){
            stopRecovery()
            started=active=true
            if(failed){failed=false;send({id,ready:true})}
          }
          if(data===2){active=false;stopRecovery()}
          if(data===0 && started){
            active=started=false
            send({id,ended:true})
          }
        }
      }
    })
  }
  window.addEventListener('message',e=>{
    if(e.origin!==location.origin || e.source!==parent || !/^[\w-]{11}$/.test(e.data?.film)) return
    if(e.data.pause===true){
      if(ready && id===e.data.film){
        active=false
        stopRecovery()
        player.pauseVideo()
      }
      return
    }
    if(!id){
      id=e.data.film
      preview=e.data.preview===true
      play=e.data.play===true
      const tag=document.createElement('script')
      tag.src='https://www.youtube.com/iframe_api'
      tag.onerror=fail
      document.head.append(tag)
    }else if(ready && id!==e.data.film){
      stopRecovery()
      active=started=retried=failed=false
      seconds=0
      id=e.data.film
      try {player.loadVideoById(id)} catch {fail()}
    }
  })
  setInterval(()=>{
    if(!ready || failed || recovery || player.getVideoData()?.video_id!==id) return
    const state=player.getPlayerState()
    const now=player.getCurrentTime()
    if(state===1 && Number.isFinite(now)){
      active=true
      seconds=now
    }else if(state===2 || state===0)active=false
    send({id,ms:Math.round(now*1000),playing:state===1,state})
  },100)
  send({init:true})
})()
