// First-visit loading: one release only, each file once, and nothing for other venues.
import {assert,browser,errors,origin,setup} from './fixtures.mjs'
const cases={'/':['scene','flow'],'/watch/yt/v3jtZYGOrWw/':['scene','flow'],'/cadillac/':['scene','flow'],'/cinema/':['flow','classic'],'/sea/':['flow','ocean'],'/?lite=1':['cinema']}
try{
  for(const [path,needed] of Object.entries(cases)){
    const {page}=await setup(1600,900),scripts=[],models=[]
    page.on('request',r=>{const u=new URL(r.url());if(/^\/[\w-]+\.js$/.test(u.pathname))scripts.push([u.pathname.slice(1,-3),u.searchParams.get('v')]);if(/\.(asi|bin)$/.test(u.pathname))models.push(u.pathname)})
    await page.goto(origin+path)
    for(const name of needed)for(let i=0;!scripts.some(s=>s[0]===name);i++){assert(i<100,name+' was not requested on '+path);await page.waitForTimeout(150)}
    await page.waitForTimeout(1200)
    const names=scripts.map(s=>s[0]),site=scripts.find(s=>s[0]==='boot')[1]
    assert.equal(new Set(names).size,names.length,'Requested twice on '+path+': '+names)
    assert(scripts.every(s=>/^[0-9a-f]{16}$/.test(s[1])),'Unversioned script on '+path+': '+JSON.stringify(scripts))
    // These belong to the site release. Classic, guests and seat modules have their own.
    for(const [name,v] of scripts)if(['flow','scene','ocean','island','cinema'].includes(name))assert.equal(v,site,name)
    if(!needed.includes('scene'))assert(!names.includes('scene'),'Cadillac loaded on '+path)
    if(path.includes('lite'))assert.deepEqual([names,models],[['boot','cinema'],[]])
    console.log('PASS',path,names.join(' '))
    await page.close()
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
