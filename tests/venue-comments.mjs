import assert from 'node:assert/strict'

// Called only through the station host with non-local traffic blocked and mock venues.
export async function testComments(page,root,film){
  page.setDefaultTimeout(2500)
  const posts=[]
  await page.addInitScript(()=>localStorage.setItem('asi:sideFlow','off'))
  await page.route('https://accounts.google.com/gsi/client',r=>r.fulfill({contentType:'text/javascript',
    body:`window.google={accounts:{oauth2:{initTokenClient:o=>({requestAccessToken(){
      o.callback({access_token:'mock-only',scope:o.scope,expires_in:3600})
    }})}}}`}))
  await page.route('https://youtube.googleapis.com/**',r=>{
    const req=r.request()
    const headers={'access-control-allow-origin':root,'access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,POST'}
    if(req.method()==='OPTIONS')return r.fulfill({headers,status:204})
    if(req.method()==='POST'){
      posts.push(req.postDataJSON().snippet)
      return r.fulfill({headers,json:{id:'mock-comment'}})
    }
    const items=req.url().includes('/channels?')?[{id:'Tester',snippet:{title:'Tester'}}]:[]
    return r.fulfill({headers,json:{items}})
  })
  const press=name=>page.getByRole('button',{name,exact:true}).click()
  const panel=page.locator('.ytComment')
  const field=panel.locator('textarea')
  const sign=panel.getByRole('checkbox')
  for(const [path,id] of [['cadillac','desert'],['station','station'],['clouds','house'],['cinema','classic'],['sea','ocean']]){
    console.log('Checking',path)
    await page.goto(root+'/'+path+'/?film='+film,{waitUntil:'domcontentloaded'})
    await page.locator('.asi-cinema[data-venue='+id+']').waitFor()
    await press('Load YouTube')
    const frame=await page.locator('.embed iframe').elementHandle()
    const inner=await frame.contentFrame()
    await inner.waitForFunction(()=>window.current)
    await inner.evaluate(()=>window.change(2))
    await page.locator('.cinemaFlow[data-off=false]').waitFor({state:'attached'})
    await page.mouse.move(600,380)
    await page.waitForFunction(()=>+getComputedStyle(document.querySelector('.cinemaFlow')).opacity===1)
    await inner.evaluate(()=>window.change(1))
    await page.waitForFunction(()=>['.watchStrip','.watchBar','.asi-tools','.cinemaFlow'].every(s=>{
      const a=+getComputedStyle(document.querySelector(s)).opacity
      return a>0&&a<1
    })).catch(async err=>{
      console.log(await page.evaluate(()=>[document.querySelector('.watch').outerHTML.slice(0,200),...['.watchStrip','.watchBar','.asi-tools','.cinemaFlow'].map(s=>{
        const el=document.querySelector(s),style=getComputedStyle(el)
        return [s,style.opacity,style.transition,el.dataset.off,el.matches(':hover')]
      })]))
      throw err
    })
    await inner.evaluate(()=>window.change(2))
    await page.waitForFunction(()=>['.watchStrip','.watchBar','.asi-tools','.cinemaFlow'].every(s=>+getComputedStyle(document.querySelector(s)).opacity===1))
    await press('Comments')
    assert(!await sign.isChecked())
    const draft='Mock draft '+id
    await field.fill(draft)
    await field.press('Escape')
    await press('Comments')
    assert.equal(await field.inputValue(),draft)
    await sign.check()
    await press('Shuffle sign-off')
    const preview=await panel.locator('output').textContent()
    assert(preview.includes('AsiTube'))
    await press(posts.length?'Reconnect YouTube':'Connect YouTube')
    await panel.locator('.ytFeed[aria-busy=false]').waitFor()
    for(const [width,height] of [[960,660],[1366,768],[1920,1080]]){
      await page.setViewportSize({width,height})
      await page.waitForTimeout(490)
      const box=await page.evaluate(()=>{
        const rect=s=>document.querySelector(s).getBoundingClientRect()
        const d=rect('.ytComment'),p=rect('.embed iframe'),c=rect('.watchBar'),t=rect('.asi-tools')
        return [Math.round(d.right),Math.round(p.left),Math.round(d.bottom),Math.round(c.top),Math.round(t.right),Math.round(c.right),Math.round(t.left)]
      })
      console.log(width,box.join(' '))
      const [right,left,bottom,bar,end,comments,tools]=box
      if(right>left+1)console.log(await page.locator('.asi-screen').evaluate(el=>{
        const s=getComputedStyle(el)
        return [s.width,s.maxWidth,s.left,s.translate,s.transform,s.getPropertyValue('--player-view'),s.getPropertyValue('--discussion-left'),s.getPropertyValue('--film-entry'),el.getBoundingClientRect().toJSON()]
      }))
      assert(right<=left+1&&bottom<=bar+1&&end<=width+1&&comments<=tools+1)
    }
    assert.equal(await panel.locator('output').textContent(),preview)
    const n=posts.length
    const response=page.waitForResponse(r=>r.request().method()==='POST'&&r.url().startsWith('https://youtube.googleapis.com/'))
    await press('Post to YouTube with sign-off')
    await response
    assert.equal(posts.length,n+1)
    assert.equal(posts.at(-1).videoId,film)
    assert.equal(posts.at(-1).topLevelComment.snippet.textOriginal,preview)
    assert(await frame.evaluate(e=>e.isConnected&&e===document.querySelector('.embed iframe')))
  }
  console.log('PASS four simulated comments, opt-in, shuffle, preview, draft and player continuity')
}
