// Run against preview.mjs. Intercept every identity request and refuse writes.
import {assert, browser, errors, origin, setup} from './fixtures.mjs'
try {
  assert.equal(new URL(origin).hostname,'127.0.0.1')
  const {page}=await setup(1600,900)
  page.setDefaultTimeout(15000)
  const btn=name=>page.getByRole('button',{name,exact:true})
  const panel=page.locator('form.ytComment')
  const connected=name=>panel.getByText('Posting publicly as '+name+'.',{exact:true}).waitFor()
  const ready=()=>panel.locator('.ytFeed[aria-busy=false]').waitFor()
  const channelRequests=[]
  let name='First'
  await page.route('https://accounts.google.com/gsi/client',route=>route.fulfill({
    contentType:'text/javascript',body:`window.google={accounts:{oauth2:{
      initTokenClient:o=>({requestAccessToken(){
        window.promptUsed=o.prompt
        o.callback({access_token:'test-memory-only',scope:o.scope,expires_in:3600})
      }})
    }}}`
  }))
  await page.route('https://youtube.googleapis.com/**',r=>{
    const request=r.request()
    const headers={'access-control-allow-origin':origin,'access-control-allow-headers':'authorization'}
    if(request.method()==='OPTIONS')return r.fulfill({headers,status:204})
    assert.equal(request.method(),'GET')
    if(request.url().includes('/channels?')){
      channelRequests.push(name)
      return r.fulfill({headers,json:{items:[{id:name,snippet:{title:name}}]}})
    }
    return r.fulfill({headers,json:{items:[]}})
  })
  await page.goto(origin+'/watch/yt/yKeJfKn0AWs/#drive-in')
  const open=async()=>{
    await page.mouse.move(10,890)
    await btn('Comments').click()
    await panel.waitFor()
  }
  await open()
  await btn('Connect YouTube').click()
  await connected(name)
  await ready()
  await panel.locator('textarea').fill('Keep this draft')
  await panel.getByRole('button',{name:'Close',exact:true}).click()
  await open()
  await connected(name)
  await ready()
  assert.equal(await panel.locator('textarea').inputValue(),'Keep this draft')
  await page.keyboard.press('Escape')
  await page.locator('.skipFilm').click()
  await page.waitForURL('**/watch/yt/C9fOAFTXx6M/#drive-in')
  await open()
  await connected(name)
  await ready()
  assert.equal(await panel.locator('textarea').inputValue(),'')
  assert.deepEqual(channelRequests,['First'])
  name='Second'
  await btn('Switch channel').click()
  await connected(name)
  await ready()
  assert.equal(await page.evaluate(()=>window.promptUsed),'select_account')
  assert(!await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]).includes('test-memory-only')))
  await page.reload()
  await open()
  await btn('Reconnect YouTube').click()
  await connected(name)
  assert.equal(await page.evaluate(()=>window.promptUsed),'')
  await btn('Disconnect').click()
  await btn('Connect YouTube').waitFor()
  assert.equal(await panel.locator('.ytFeed').count(),0)
  assert.deepEqual(channelRequests,['First','Second','Second'])
  assert.deepEqual(errors,[])
  console.log('PASS production session reuse, channel switch, refresh, reconnect, disconnect. All Google calls simulated.')
} finally { await browser.close() }
