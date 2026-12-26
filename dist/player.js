// The parent creates this document only after consent. Direct visits stay inert.
(() => {
  if (parent === window) return
  const send = data => parent.postMessage(data, location.origin)
  let player, id, preview=false, play=false, ready=false, started=false
  const fail=()=>send({id,error:true})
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
        onError:fail,
        onStateChange:({data})=>{
          if(data===1) started=true
          if(data===0 && started){
            started=false
            send({id,ended:true})
          }
        }
      }
    })
  }
  window.addEventListener('message',e=>{
    if(e.origin!==location.origin || e.source!==parent || !/^[\w-]{11}$/.test(e.data?.film)) return
    if(e.data.pause===true){
      if(ready && id===e.data.film) player.pauseVideo()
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
      started=false
      id=e.data.film
      try {player.loadVideoById(id)} catch {fail()}
    }
  })
  setInterval(()=>{
    if(!ready || player.getVideoData()?.video_id!==id) return
    const state=player.getPlayerState()
    send({id,ms:Math.round(player.getCurrentTime()*1000),playing:state===1,state})
  },100)
  send({init:true})
})()
