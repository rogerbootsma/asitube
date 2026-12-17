import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import sharp from 'sharp'

const origin='http://127.0.0.1:'+Number(process.argv[2]||4179)
const widths=[320,360,390,768,899,900,1024,1120,1121,1280,1440,1600,1720,1920,2560,3840]
const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage()
const errors=[]
page.setDefaultTimeout(10000)
page.on('pageerror',err=>errors.push(err.message))
page.on('console',m=>{if(/Content Security Policy/i.test(m.text())) errors.push(m.text())})
page.on('request',req=>{if(/youtube\.com|ytimg\.com/.test(req.url())) errors.push(req.url())})
const logo=page.getByRole('link',{name:'ASITube home',exact:true})

async function check(path,width){
  await page.setViewportSize({width,height:844})
  await page.goto(origin+path)
  await logo.waitFor()
  if(path==='/')await page.waitForSelector(width<900?'#library':'#siteNav')
  const result=await logo.evaluate(async el=>{
    const img=el.querySelector('img')
    await img.decode()
    const b=el.getBoundingClientRect(), r=img.getBoundingClientRect()
    const hits=[...document.querySelectorAll('header a,header button,#siteNav')].filter(e=>{
      if(e===el)return false
      const t=e.getBoundingClientRect()
      return t.width&&t.height&&b.right>t.left&&t.right>b.left&&b.bottom>t.top&&t.bottom>b.top
    })
    return {
      href:el.getAttribute('href'),alt:img.alt,src:new URL(img.currentSrc).pathname,
      size:[img.naturalWidth,img.naturalHeight],ratio:r.width/r.height,backing:getComputedStyle(el).backgroundColor,
      usable:b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.height>=44&&r.width>=85&&
        el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)),
      overlaps:hits.map(e=>e.textContent)
    }
  })
  if(!result.usable||result.overlaps.length||[320,1440].includes(width)){
    const name=path==='/'?'home':path.slice(1).split('.')[0].replace(/\W/g,'')
    await page.screenshot({path:'qa/asit04-'+name+'-'+width+'.png',clip:{x:0,y:0,width,height:185}})
  }
  assert.equal(result.href,'/')
  assert.equal(result.alt,'')
  const wide=width>=900
  assert.equal(result.src,wide?'/art/asitube/asitube-header.webp':'/art/asitube/asit-header.webp')
  assert.deepEqual(result.size,wide?[828,204]:[960,432])
  assert(Math.abs(result.ratio-result.size[0]/result.size[1])<0.01)
  assert.equal(result.backing,'rgba(0, 0, 0, 0)')
  assert(result.usable&&result.overlaps.length===0,path+' '+width+' '+JSON.stringify(result))
}
try{
  await mkdir('qa',{recursive:true})
  for(const name of ['asit-header.webp','asitube-header.webp']){
    const image=sharp('dist/art/asitube/'+name)
    assert((await image.metadata()).hasAlpha)
    const alpha=await image.extractChannel('alpha').raw().toBuffer()
    assert.equal(alpha[0],0)
    assert.equal(alpha.at(-1),0)
  }
  for(const width of widths)await check('/',width)
  await check('/?lite=1',1440)
  for(const path of ['/about.html','/identity.html','/legal.html','/privacy.html']){
    for(const width of [320,1440])await check(path,width)
  }
  await check('/',1440)
  const cdp=await page.context().newCDPSession(page)
  const manifest=await cdp.send('Page.getAppManifest')
  assert.equal(manifest.url,origin+'/site.webmanifest')
  assert.deepEqual(manifest.errors.filter(e=>e.critical),[])
  const app=JSON.parse(manifest.data)
  assert.equal(app.start_url,'/')
  const icons=await page.locator('link[rel="icon"],link[rel="apple-touch-icon"]').evaluateAll(els=>els.map(el=>({src:el.getAttribute('href'),sizes:el.sizes.value})))
  assert.equal(icons.length,3)
  for(const {src,sizes} of [...icons,...app.icons]){
    const response=await page.request.get(origin+src)
    assert.equal(response.status(),200)
    const bytes=await response.body()
    if(src==='/favicon.ico?v=asit04'){
      assert.match(response.headers()['content-type'],/image\/(x-icon|vnd.microsoft.icon)/)
      assert.equal(bytes.readUInt16LE(4),3)
      assert.deepEqual([6,22,38].map(i=>bytes[i]+'x'+bytes[i+1]),sizes.split(' '))
    }else{
      const meta=await sharp(bytes).metadata()
      assert.equal(meta.format,'png')
      assert.equal(meta.width+'x'+meta.height,sizes)
    }
  }
  await logo.focus()
  await page.keyboard.press('Enter')
  assert.equal(page.url(),origin+'/')
  assert.deepEqual(errors,[])
  console.log('ASIT-04 passed at '+widths.length+' widths, Lite, four information pages, Chrome manifest and all icon sizes.')
}finally{await browser.close()}
