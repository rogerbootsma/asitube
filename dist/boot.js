// The mobile path never downloads the desktop renderer or React.
(() => {
  // Keep old bookmarks working without the former channel path in the address bar.
  if(['/','/index.html','/@ASITube/flow/','/@ASITube/flow/index.html'].includes(location.pathname)){
    const film=location.hash.match(/^#film-(yt:[\w-]{11})$/)
    if(location.pathname!=='/'||film){
      history.replaceState(film?{resume:film[1]}:history.state,'','/'+location.search+(film?'':location.hash))
    }
  }
  const version=new URL(document.currentScript.src).search
  const params=new URLSearchParams(location.search)
  if(/^#(worlds|studios|branching|vision|follow|contact|hero-title|enquiry-form|world|motion|.+-title)$/.test(location.hash)){
    location.replace('/about.html'+location.search+location.hash)
    return
  }
  const compact=matchMedia('(max-width: 899px), (max-height: 649px), (pointer:coarse), (prefers-reduced-motion: reduce)').matches
  const weak=navigator.connection?.saveData||(navigator.deviceMemory??8)<=4||navigator.hardwareConcurrency<=4
  function supports3D(){
    try{
      const gl=document.createElement("canvas").getContext("webgl2")
      gl?.getExtension("WEBGL_lose_context")?.loseContext()
      return !!gl
    }catch{return false}
  }
  const light=params.has('lite')||compact||weak||!supports3D()
  function script(src){
    const tag=document.createElement('script')
    tag.async=false
    tag.src=src+version
    tag.onerror=()=>{
      if(!light)return location.replace(location.pathname+'?lite=1'+location.hash)
      // The page markup is already visible here, but none of its buttons work yet.
      const notice=document.getElementById('notice')
      if(!notice)return
      notice.textContent='ASITube couldn’t finish loading. Check your connection and reload the page.'
      notice.hidden=false
    }
    document.head.append(tag)
  }
  const style=document.createElement('link')
  style.rel='stylesheet'
  style.href=(light?'/cinema.css':'/flow.css')+version
  document.head.append(style)
  if(light){
    document.body.hidden=false
    script('/cinema.js')
    return
  }
  // Fetch the default 3D room next to the app instead of after it, and open the
  // connection for the models. Other venues bring their own files.
  function early(rel,href,as){
    const link=document.createElement('link')
    link.rel=rel
    link.href=href
    if(as)link.as=as
    else link.crossOrigin='anonymous'
    document.head.append(link)
  }
  let room='desert'
  try{room=sessionStorage.getItem('asi:venue')||room}catch{}
  const other=/^\/(station|clouds|cinema|sea)\//.test(location.pathname)||['station','clouds','cinema','sea'].some(v=>params.has(v))
  if(!other&&(room==='desert'||location.pathname==='/cadillac/'))early('preload','/scene.js'+version,'script')
  if(location.protocol==='https:')early('preconnect','https://asitube-assets.pages.dev')
  const root=document.createElement('main')
  root.id='root'
  const nav=document.createElement('nav')
  nav.id='siteNav'
  for(const [label,path] of [['About','/about.html'],['Contact','/about.html#contact'],['Legal','/legal.html'],['Privacy','/privacy.html'],['Lite','/?lite=1']]){
    const a=document.createElement('a')
    a.href=path;a.textContent=label;nav.append(a)
  }
  const help=document.getElementById('viewingHelp'), info=document.getElementById('aboutViewing')
  if(help && info) nav.prepend(help)
  document.body.replaceChildren(root,nav,...(info?[info]:[]))
  document.body.hidden=false
  script('/flow.js')
})()
