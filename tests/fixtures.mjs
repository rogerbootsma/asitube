import {previewOrigin} from './venue.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import sharp from 'sharp'
import {readFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
const films=JSON.parse(await readFile('src/catalog.json'))
const origin=process.argv.includes('--cdn')?'https://asitube.com':previewOrigin
const browser=await chromium.launch({channel:'chrome'})
const poster=await sharp({create:{width:480,height:360,channels:3,background:'#ff4500'}}).jpeg().toBuffer()
const errors=[]
async function setup(width,height,options={}){
  const page=await browser.newPage({viewport:{width,height},...options})
  page.setDefaultTimeout(7500)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(/Content Security Policy|shader link failed/i.test(m.text())) errors.push(m.text())})
  await page.addInitScript(()=>{
    window.permissionRequests=0
    navigator.mediaDevices.getDisplayMedia=async()=>{window.permissionRequests++;throw Error('No capture')}
  })
  const requests=[]
  await page.route('**/*',r=>{
    const url=r.request().url()
    if(url.startsWith(origin+'/')){
      if(!process.argv.includes('--cdn'))return r.continue()
      const path=new URL(url).pathname
      return r.fulfill({path:'dist'+path+(path.endsWith('/')?'index.html':'')})
    }
    if(process.argv.includes('--cdn')&&url==='https://asitube-assets.pages.dev/'+manifest.filename)return r.continue()
    requests.push(url)
    if(url.startsWith('https://i.ytimg.com/vi/'))return r.fulfill({contentType:'image/jpeg',body:poster,headers:{'Access-Control-Allow-Origin':'*'}})
    if(url==='https://www.youtube.com/iframe_api')return r.fulfill({contentType:'application/javascript',body:`
      window.YT={Player:class {
        constructor(id,opts){
          this.id=opts.videoId
          this.events=opts.events
          const frame=document.createElement('iframe')
          frame.id=id
          frame.src='https://www.youtube.com/embed/test-pattern'
          document.getElementById(id).replaceWith(frame)
          window.provider=this
          this.events.onReady({target:this})
        }
        playVideo(){this.playRequests=(this.playRequests||0)+1}
        mute(){}
        loadVideoById(id){this.id=id}
        getVideoData(){return {video_id:this.id}}
        getCurrentTime(){return 2}
        getPlayerState(){return this.state ?? window.testInitialState ?? 1}
      }}
      window.onYouTubeIframeAPIReady()
    `})
    if(url==='https://www.youtube.com/embed/test-pattern')return r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#ff2200"><script>onmessage=e=>document.body.style.background=e.data</script>'})
    errors.push(url)
    return r.abort()
  })
  return {page,requests}
}

const manifest=JSON.parse(await readFile('desktop/asset-manifest.json'))
export {browser,films,origin,errors,setup,sharp,readFile,gzipSync,assert}
