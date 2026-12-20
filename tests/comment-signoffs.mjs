// Run with preview.mjs or --live. Only the website and its scene asset can reach the network.
// Google identity, clipboard and every YouTube request are simulated in an isolated browser.
import {assert, browser, errors, origin, setup} from './fixtures.mjs'
import {general, aiCompanions, cinemaExperience, venueAware} from '../desktop/cinema/signoffPool.js'
const live=process.argv.includes('--live')
const site=live?'https://asitube.com':origin
const historyKey='asitube.signoffs.v2.recent'
const common=[...general,...aiCompanions,...cinemaExperience]
const catalog=[...common,...Object.values(venueAware).flat()]
try {
  assert.deepEqual([general.length,aiCompanions.length,cinemaExperience.length],[30,15,15])
  assert.equal(Object.keys(venueAware).length,8)
  for(const phrases of Object.values(venueAware))assert.equal(phrases.length,5)
  assert.equal(catalog.length,100)
  assert.equal(new Set(catalog.map(s=>s.toLowerCase().replace(/[^a-z0-9]/g,''))).size,100)
  for(const phrase of catalog){
    assert.deepEqual(phrase.match(/asitube/gi),['AsiTube'],phrase)
    assert(phrase.split(' ').includes('AsiTube') && phrase.split(/[ -]+/).length<=5,phrase)
  }
  assert(!process.argv.includes('--cdn'))
  const {page}=await setup(1600,900,{serviceWorkers:'block'})
  page.setDefaultTimeout(20000)
  if(live) {
    for(const url of [site+'/**','https://asitube-assets.pages.dev/*.asi']) {
      await page.route(url,r=>r.request().method()==='GET'?r.continue():r.abort())
    }
  }
  await page.addInitScript(()=>{
    sessionStorage.setItem('asitube.comment-signoff.v1.Test','on')
    localStorage.setItem('asitube.signoffs.v1.recent','[1,150,199]')
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}})
  })
  let google=0
  const posts=[]
  await page.route('https://accounts.google.com/gsi/client',r=>{
    google++
    return r.fulfill({contentType:'text/javascript',body:`window.google={accounts:{oauth2:{
      initTokenClient:o=>({requestAccessToken(){
        o.callback({access_token:'mock-only',scope:o.scope,expires_in:3600})
      }})
    }}}`})
  })
  let pending
  await page.route('https://youtube.googleapis.com/**',r=>{
    const req=r.request()
    const headers={'access-control-allow-origin':site,'access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,POST'}
    if(req.method()==='OPTIONS')return r.fulfill({headers,status:204})
    if(req.method()==='POST'){
      posts.push(req.postDataJSON().snippet)
      pending=(status)=>r.fulfill({headers,status,json:status===200?{id:'confirmed'}:{}})
      return
    }
    const items=req.url().includes('/channels?')?[{id:'Test',snippet:{title:'Tester'}}]:[]
    return r.fulfill({headers,json:{items}})
  })
  const panel=page.locator('.ytComment')
  const btn=name=>page.getByRole('button',{name,exact:true})
  const check=panel.getByRole('checkbox')
  const shuffle=btn('Shuffle sign-off')
  const field=panel.locator('textarea')
  const preview=panel.locator('output')
  const add=panel.locator('.ytSignoff small')
  const post=btn('Post to YouTube with sign-off')
  const submit=async button=>{
    const request=page.waitForRequest(r=>r.method()==='POST' && r.url().startsWith('https://youtube.googleapis.com/youtube/v3/commentThreads?'))
    await button.click()
    await request
    await panel.getByText('Posting to YouTube…',{exact:true}).waitFor()
  }
  const ready=()=>panel.locator('.ytFeed[aria-busy=false]').waitFor()
  const history=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||'[]'),historyKey)
  const video='yKeJfKn0AWs'
  await page.goto(site+'/watch/yt/'+video+'/#drive-in')
  await btn('Comments').click()
  assert(!await check.isChecked())
  assert.equal(await shuffle.count(),0)
  assert.deepEqual(await history(),[])
  await check.check()
  assert(await btn('Copy comment').isDisabled())
  const allowed=[...common,...venueAware.cosmic_convertible]
  const shown=[]
  let previous=''
  for(let i=0;i<24;i++){
    if(i)await shuffle.click()
    const label=await add.textContent()
    const phrase=allowed.find(p=>label==='Will add “— '+p+'”')
    assert(phrase && phrase!==previous,label)
    shown.push(phrase)
    if(!i)assert.deepEqual(await history(),[catalog.indexOf(phrase)])
    previous=phrase
  }
  const recent=await history()
  assert.equal(recent.length,20)
  assert.deepEqual(recent.map(i=>catalog[i]),shown.slice(-20))
  assert.equal(await page.evaluate(()=>localStorage.getItem('asitube.signoffs.v1.recent')),'[1,150,199]')
  await check.uncheck()
  await check.check()
  await field.fill('  Nice work  ')
  const expected='Nice work\n— '+previous
  assert.equal(await preview.textContent(),expected)
  await btn('Copy with sign-off').click()
  assert.equal(await page.evaluate(()=>window.copied),expected)
  assert.equal(google,0)
  await btn('Connect YouTube').click()
  await ready()
  assert.equal(posts.length,0)
  assert.equal(await preview.textContent(),expected)
  await field.fill(expected)
  assert.equal(await add.textContent(),'Already in your comment')
  assert.equal(await preview.textContent(),expected)
  await field.fill('x'.repeat(10000))
  assert(await post.isDisabled() && await btn('Copy with sign-off').isDisabled())
  await field.fill('x'.repeat(10000-previous.length-3))
  assert.equal((await preview.textContent()).length,10000)
  assert(await post.isEnabled())
  await field.fill('Nice work')
  for(const [width,height] of [[900,650],[1366,768],[1600,900]]){
    await page.setViewportSize({width,height})
    assert(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1))
    assert.equal(await preview.textContent(),expected)
  }
  for(const status of [401,200]){
    await submit(post)
    assert(await shuffle.isDisabled() && await check.isDisabled() && await field.isDisabled())
    assert.equal(await preview.textContent(),expected)
    assert.equal(posts.at(-1).videoId,video)
    assert.equal(posts.at(-1).topLevelComment.snippet.textOriginal,expected)
    await pending(status)
    if(status===401){
      await btn('Reconnect YouTube').click()
      await ready()
      assert.deepEqual(await history(),recent)
      assert.equal(await preview.textContent(),expected)
    }
  }
  await btn('New comment').click()
  await ready()
  assert(!await check.isChecked())
  assert.equal(await shuffle.count(),0)
  await field.fill('  Unsigned  ')
  await submit(btn('Post to YouTube'))
  assert.equal(posts.length,3)
  assert.equal(posts.at(-1).topLevelComment.snippet.textOriginal,'Unsigned')
  await pending(200)
  await btn('New comment').waitFor()
  assert.deepEqual(errors,[])
  console.log('PASS',site,'100 unique AsiTube phrases, opt-in, shuffle, isolated v2 history, preview, copy, length, reconnect, signed and unsigned mock payloads')
} finally { await browser.close() }
