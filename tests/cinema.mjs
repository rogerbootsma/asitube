import {browser,films,origin,errors,setup,sharp,readFile,gzipSync,assert} from './fixtures.mjs'
try{
  const {page,requests}=await setup(1600,900)
  await page.goto(origin+'/@ASITube/flow/?lite=1')
  await page.waitForSelector('canvas[data-cabin=starlight]')
  assert.equal(page.url(),origin+'/?lite=1')
  const click=async id=>{
    if(await page.locator('body[data-film-playing]').count()) await page.mouse.move(10,10)
    await page.click('#'+id)
  }
  const metrics=await page.evaluate(()=>[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].map(e=>[e.name.split('/').pop()||'index.html',e.encodedBodySize,e.transferSize]))
  console.log('Cold boot [resource, body, transfer]',metrics)
  assert.equal(metrics.find(([n])=>n.split('?')[0]==='cinema.js')[1],(await readFile('dist/cinema.js')).length)
  assert((await readFile('dist/cinema.js').then(b=>gzipSync(b,{level:9}))).length<150000)
  assert(await page.isHidden('#feature'))
  await click('show')
  await click('hide')
  assert(await page.isHidden('#feature'))
  await click('show')
  const card=page.locator('[data-slot="0"]')
  const before=await card.boundingBox()
  await page.waitForTimeout(500)
  assert.notDeepEqual(await card.boundingBox(),before)
  const hit=await card.locator('.pick').boundingBox(); await page.mouse.move(hit.x+hit.width*.5,hit.y+hit.height*.5)
  await page.waitForTimeout(800)
  const held=await card.boundingBox()
  await page.waitForTimeout(150)
  assert(Math.abs(held.x-(await card.boundingBox()).x)<1)
  await card.locator('.pick').click()
  assert.equal(await page.textContent('#title'),films[1].title)
  await click('save');await click('queue');await click('prev')
  await click('watch');await click('decline');await click('watch')
  assert.deepEqual(requests,[])
  assert(page.url().replace('?lite=1','').endsWith('/watch/yt/'+films[0].id+'/#drive-in'))
  await click('allow')
  const film=page.frameLocator('#embed iframe').locator('iframe')
  // Compare the player only after its turn has finished.
  async function settle(target){
    let last,same=0
    for(let i=0;i<60;i++){
      const now=JSON.stringify(await target.boundingBox())
      same=now===last?same+1:0
      if(same===4)return page.waitForTimeout(100)
      last=now
      await page.waitForTimeout(120)
    }
    throw Error('Player kept moving')
  }
  await film.waitFor()
  const original=await film.elementHandle()
  await page.waitForSelector('.filmHalo[data-picture]')
  await page.waitForFunction(()=>document.querySelector('.filmHalo').style.getPropertyValue('--edges'))
  await click('side')
  await click('motion')
  const box=await film.boundingBox()
  async function sample(bg){
    await film.evaluate((el,color)=>el.contentWindow.postMessage(color,'https://www.youtube.com'),bg)
    await page.waitForTimeout(250)
    const {info,data}=await sharp(await page.screenshot()).raw().toBuffer({resolveWithObject:true})
    return (dist=10,row=.5)=>{
      const i=(Math.round(box.y+box.height*row)*info.width+Math.round(box.x-dist))*info.channels
      return [...data.subarray(i,i+3)]
    }
  }
  const red=(await sample('#ff2200'))(),blue=(await sample('#0044ff'))(),black=(await sample('black'))(5)
  async function band(pos){
    const read=await sample('linear-gradient(black '+pos+'%, #00e4ff '+pos+'% '+(pos+18)+'%, black '+(pos+18)+'%)')
    return [5,42].map(d=>[.24,.76].map(row=>read(d,row)[2]-read(d,row)[0]))
  }
  const upper=await band(15),lower=await band(67)
  console.log({red,blue,black,upper,lower})
  assert(black.every(c=>c<27))
  assert(red[0]>red[2]+40&&blue[2]>blue[0]+40)
  for(const [i,min] of [95,25].entries())assert(upper[i][0]-upper[i][1]>min&&lower[i][1]-lower[i][0]>min)
  await click('rim');assert(await page.isHidden('.filmHalo'));await click('rim')
  await click('settings')
  await page.selectOption('#glow',{label:'Subtle'})
  await page.setInputFiles('#srt',{name:'test.srt',mimeType:'text/plain',buffer:Buffer.from('1\n00:00:00,000 --> 00:00:01,000\nWhat a mystery?')})
  await page.waitForSelector('#track:not(:empty)')
  await page.click('#options .close')
  assert(await page.isVisible('#reaction'))
  await sample('#22edcf')
  for(const [lens,seat] of [[18,1],[26,0],[40,2]]){
    await click('settings')
    await page.selectOption('#seat',{index:seat})
    await page.locator('#lens').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))},lens)
    await page.click('#options .close')
    for(const direction of ['ArrowLeft','ArrowRight']){
      for(let i=0;i<8;i++)await page.keyboard.press(direction)
      await settle(film)
      const points=await page.evaluate(()=>{
        const pts=[]
        for(let x=45;x<innerWidth;x+=75)for(let y=120;y<690;y+=70){
          if(document.elementFromPoint(x,y)===document.querySelector('#embed iframe'))pts.push([x,y])
        }
        return pts
      })
      const {data,info}=await sharp(await page.screenshot()).raw().toBuffer({resolveWithObject:true})
      assert(points.length>0&&points.every(([x,y])=>data[(y*info.width+x)*info.channels+1]>100),'Blank angled player at '+lens)
      await page.keyboard.press('End')
      await page.waitForTimeout(120)
      const rect=await film.boundingBox()
      assert(!rect||rect.x>1600||rect.x+rect.width<0)
      await page.keyboard.press('Home')
    }
  }
  await click('next')
  await page.waitForFunction(()=>document.querySelector('#track').textContent==='')
  assert.equal(await page.textContent('#chosen'),films[1].title)
  assert(await original.evaluate(el=>el.isConnected))
  assert.equal(await page.evaluate(()=>window.permissionRequests),0)
  assert(page.url().replace('?lite=1','').endsWith('/watch/yt/'+films[1].id+'/#drive-in'))
  await page.waitForSelector('body[data-film-playing]',{state:'attached'})
  await click('back')
  assert.equal(page.url(),origin+'/?lite=1')
  assert.equal(await page.locator('iframe').count(),0)
  await page.reload()
  await click('library')
  assert((await page.textContent('#saved')).includes(films[1].title))
  await page.close()
  for(const width of [320,390,768,1440]){
    const {page,requests}=await setup(width,844,{hasTouch:width<900})
    if(width===1440)await page.addInitScript(()=>{
      const old=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:old.call(this,t,...a)}
    })
    await page.goto(origin+'/@ASITube/flow/#film-yt:v3jtZYGOrWw')
    await page.waitForSelector('.flat #list')
    assert.equal(page.url(),origin+'/')
    assert.equal(await page.locator('.brand').getAttribute('href'),'/')
    assert.equal(await page.locator('#list button').count(),films.length)
    assert((await page.textContent('#title')).includes('POISON IVY'))
    assert(!await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>/\.asi$|ocean\.js|scene\.js|flow\.js/.test(r.name))))
    await page.locator('#list button').last().click()
    await page.click('#watch')
    assert.deepEqual(requests,[])
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await page.click('#allow')
    await page.frameLocator('#embed iframe').locator('iframe').waitFor()
    await page.click('#back')
    assert.equal(page.url(),origin+'/')
    await page.goto(origin+'/watch/yt/'+films[1].id+'/?lite=1#drive-in')
    assert.equal(await page.textContent('#chosen'),films[1].title)
    assert.equal(await page.locator('iframe').count(),0)
    await page.click('#decline')
    assert.equal(await page.locator('footer a').first().evaluate(el=>el.href),origin+'/about.html')
    await page.goto(origin+'/index.html#contact')
    await page.waitForURL('**/about.html#contact')
    assert(await page.isVisible('#enquiry-form'))
    await page.close()
  }
  assert.deepEqual(errors,[])
  console.log('Cinema, mobile, WebGL failure, contact and consent checks passed.')
}finally{await browser.close()}
