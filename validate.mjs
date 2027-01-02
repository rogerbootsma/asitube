import {classicFiles, classicVersion, checkClassicSizes, readManifest, versionForSite} from './desktop/classic-delivery.mjs'
import {readdir,readFile,stat} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {checkThumbnail} from './thumbnails.mjs';
import {entryPages,pageHead,sitemap} from './pages.mjs';
import {Script} from 'node:vm';
import {execFileSync} from 'node:child_process';
const stationFiles=['station-core.js','station.js','station-guests.js']
const houseFiles=['house-core.js','house.js','house-guests.js']
// Standalone lazy modules, required exports and limits in gzip bytes.
const sceneModules={'seat-animals.js':['makeAnimal',17000],'people.js':['makePerson',60000],'fox.js':['cadillacFox',30000],'cat.js':['cadillacCat',33000],'ocean.js':['mountOcean',150000],'island.js':['island',60000],'skies.js':['skies',90000],'night.js':['night',20000],'sound.js':['sound',8000]}
// One shape file per body, fetched when the first person with that body comes in.
const peopleFiles=['01','02','03','04','05','06','07','08'].map(code=>'people/'+code+'.json')
// The white fox: body with the first hairs, and the finer coat that follows.
const foxFiles=['fox/fox.bin','fox/fox-coat.bin']
const root=resolve('dist');let refs=0;
const files=await readdir(root,{recursive:true});
for(const file of files){
  if(classicFiles.includes(file)||stationFiles.includes(file)||houseFiles.includes(file))continue
  if(Object.hasOwn(sceneModules,file)||file==='cadillac-upholstery.js') {
    // Pages checks committed assets without installing build-time dependencies.
    const source=await readFile(resolve(root,file),'utf8')
    execFileSync(process.execPath,['--input-type=module','--check'],{input:source})
    const exports=Object.hasOwn(sceneModules,file)?[sceneModules[file][0]]:['styles','selectUpholstery','upholsteryProgram']
    if(exports.some(name=>!new RegExp('export\\s*\\{[^}]*\\b'+name+'\\b').test(source))||
      /\bimport\b\s*[(\w{'"]/.test(source))throw Error('Invalid module '+file)
  } else if(file.endsWith('.js'))new Script(await readFile(resolve(root,file),'utf8'),{filename:file});
  if(!file.endsWith('.html'))continue;
  const html=await readFile(resolve(root,file),'utf8');
  if(!html.includes('name="viewport"'))throw Error(`Missing viewport: ${file}`);
  if(file!=='player.html'&&['/favicon.ico?v=asit04','/art/asitube/icon-96.png','/art/asitube/apple-touch-icon.png','/site.webmanifest'].some(path=>!html.includes('href="'+path+'"')))throw Error('Missing ASIT-04 metadata in '+file);
  for(const match of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)){
    const link=match[1];if(/^(https?:|mailto:|tel:|data:)/.test(link))continue;
    const [resource,hash]=link.split('#');
    const path=resource.split('?')[0];
    const base=path.startsWith('/')?root:dirname(resolve(root,file));
    const local=path.replace(/^\//,'');
    const target=path?resolve(base,path.endsWith('/')?local+'index.html':local):resolve(root,file);
    if(!(await stat(target)).isFile())throw Error(`Missing file ${link} in ${file}`);
    if(hash&&!new RegExp(`id=["']${hash}["']`).test(await readFile(target,'utf8')))throw Error(`Missing anchor ${link} in ${file}`);
    refs++;
  }
}
const about=await readFile(resolve(root,'about.html'),'utf8');
if(!about.includes('https://www.youtube.com/@ASI-Tube'))throw Error('Missing canonical YouTube channel');
if(!about.includes('https://asimulation.io'))throw Error('Missing ASimulation link');
if(!about.includes('IN DEVELOPMENT')||!about.includes('PLANNED EXPERIENCE'))throw Error('Missing concept-stage disclosures');
console.log(`Validated ${files.filter(x=>x.endsWith('.html')).length} pages, ${refs} local references and anchors, JavaScript syntax, channel link, and project status.`);

// GitHub Pages publishes every file in dist. Keep this explicit, including watch IDs.
const catalog=JSON.parse(await readFile('src/catalog.json','utf8'));
const ids=catalog.map(f=>f.id);
if(ids.length!==71||new Set(ids).size!==71||createHash('sha256').update(JSON.stringify(catalog)).digest('hex')!=='ae0976d528eeac9ca419d1327e67276ce1cb28df025561e4537ba3fac03605e2')throw Error('Review public catalog changes');
const photos=ids.flatMap(id=>['thumbnails/'+id+'.jpg','thumbnails/'+id+'-large.jpg']);
for(const photo of photos)checkThumbnail(await readFile(resolve(root,photo)));
// Only the approved ASIT-04 web exports belong in the site.
const brand={
  "art/asitube/asitube-header.webp": "701eb3d0831d3643bd4c1e4e00513c646e23f65aa170d9e2fe06e3c63b63f853",
  "art/asitube/asit-header.webp": "45d5ca8ab684211b795f52d1cb7f1e35936a14c295586df554d9999050807ad8",
  "favicon.ico": "fb1caeca2510281069e3a60c46617cd83b13d2943cab525eba937f47e5c47ae0",
  "art/asitube/icon-96.png": "91fa77c0f0522e1cc7e680420749ff7e0744ff36b687a3c62404264b4fc89aca",
  "art/asitube/apple-touch-icon.png": "c40f45760b2c28ee07d92383ddabe3028ae930a1a6ec0b8604f36a1337a8e854",
  "art/asitube/icon-192.png": "2cd4fa00ad833b2e29fff55e0693feca7a7d3aef208e7f227c0db4ae7848dc65",
  "art/asitube/icon-512.png": "ee60bf604d60153033be76dc0745929dde1ae1491633e559755229a555c23c85"
};
for(const [name,sha] of Object.entries(brand)){
  if(createHash('sha256').update(await readFile(resolve(root,name))).digest('hex')!==sha)throw Error('Unexpected artwork '+name);
}
const manifest=JSON.parse(await readFile(resolve(root,'site.webmanifest'),'utf8'));
if(manifest.start_url!=='/'||manifest.name!=='ASITube'||manifest.icons.length!==2||[192,512].some(n=>!manifest.icons.some(i=>i.src==='/art/asitube/icon-'+n+'.png'&&i.sizes===n+'x'+n&&i.type==='image/png')))throw Error('Check ASITube app icons');
const allow=new Set([
  ...classicFiles,...stationFiles,...houseFiles,'house/house.bin',...Object.keys(brand),'site.webmanifest','cadillac-upholstery.js','seat-animals.js','people.js',...peopleFiles,'fox.js',...foxFiles,'cat.js','cat/cat.bin','cabin-samples.webp',
  ...photos,
  ...'boot.js scene.js ocean.js island.js skies.js night.js sound.js flow.js flow.css featured.json react-license.txt 404.html about.html app.js cinema.css cinema.js CNAME contact.js identity.html index.html legal.html mark.svg player.css player.html player.js privacy.html robots.txt sitemap.xml style.css three-license.txt world.js'.split(' '),
  ...'asitube-logo.svg asitube-mark-transparent.png asitube-mark.svg social-card-1200x630.png social-card.svg video-watermark-150.png youtube-avatar-800.png youtube-avatar.svg youtube-banner-2560x1440.png youtube-banner-mobile-preview.png youtube-banner.svg'.split(' ').map(name=>'brand/'+name),
  'station/index.html','clouds/index.html','cinema/index.html','sea/index.html','cadillac/index.html','@ASITube/flow/index.html',...ids.map(id=>'watch/yt/'+id+'/index.html')
]);
for(const name of files){
  if(!(await stat(resolve(root,name))).isFile())continue;
  if(!allow.delete(name.replaceAll('\\','/')))throw Error('Unexpected public file '+name);
}
if(allow.size)throw Error('Missing public files '+[...allow]);
if((await readFile('dist/CNAME','utf8')).trim()!=='asitube.com')throw Error('Wrong destination');
const home=await readFile('dist/index.html','utf8');
if(home.includes("i.ytimg.com")||!home.includes('Load YouTube')||!home.includes('href="/about.html"')||
  /<iframe|(?:src|poster)="https?:|rel="(?:preconnect|dns-prefetch)"/i.test(home))throw Error('Check consent gate');
// Every entry page is the homepage with its own title, preview and address. Nothing else may differ.
const homeHead=pageHead('',catalog)
if(home.split(homeHead).length!==2)throw Error('Stale homepage metadata')
const seen=new Set()
for(const path of entryPages(catalog)){
  const head=pageHead(path,catalog)
  if(await readFile('dist/'+path+'index.html','utf8')!==home.replace(homeHead,()=>head))throw Error('Stale route '+path);
  const title=head.match(/<title>(.+)<\/title>/)?.[1]
  if(!title||(path.startsWith('watch/')&&seen.has(title)))throw Error('Repeated film title '+path)
  seen.add(title)
}
if(await readFile('dist/sitemap.xml','utf8')!==sitemap(catalog))throw Error('Stale sitemap')
const ride=JSON.parse(await readFile('desktop/asset-manifest.json','utf8'))
if(ride.host!=='https://asitube-assets.pages.dev'||!home.includes("http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; manifest-src 'self'; script-src 'self' https://accounts.google.com/gsi/client; style-src 'self' https://accounts.google.com/gsi/style; img-src 'self' data:; frame-src 'self' https://accounts.google.com/gsi/; connect-src 'self' https://accounts.google.com/gsi/ https://youtube.googleapis.com https://asitube-assets.pages.dev; media-src 'self' data:; base-uri 'none'; form-action 'none'\"")||
  !/<meta name="youtube-client-id" content="\d+-[a-z0-9_-]+\.apps\.googleusercontent\.com">/i.test(home)||
  !/^[0-9a-f]{64}$/.test(ride.hash)||ride.filename!==ride.hash.slice(0,24)+'.asi'||ride.bytes>25*1024*1024)throw Error('Check scene delivery')
const featured=await readFile('dist/featured.json')
if(featured.length>120000||JSON.stringify(JSON.parse(featured).films.map(f=>f.video_key))!==JSON.stringify(ids.map(id=>'yt:'+id)))throw Error('Featured index mismatch')
function checkSource(name,text){
    if(/i\.ytimg\.com|genre-atlas|localhost|127\.0\.0\.1|localCabin|localCast|\.private\.|RC2_DESKTOP|file:\/\/|local_review_only|genres\.avif|review\.json|[A-Za-z0-9+/]{4096}/i.test(text)||
      name!=='flow.js'&&text.includes('getDisplayMedia'))throw Error('Unexpected dependency in '+name)
}
if(!home.includes('/boot.js?v='+await versionForSite()+'"'))throw Error('Stale site version')
const delivery=await readManifest()
const modules={},sizes={}
for(const name of classicFiles){
  const buf=await readFile('dist/'+name)
  modules[name]=buf.toString()
  checkSource(name,modules[name])
  sizes[name]=gzipSync(buf,{level:9}).length
}
const flow=await readFile('dist/flow.js','utf8')
const samples=await readFile('dist/cabin-samples.webp')
if(createHash('sha256').update(samples).digest('hex')!=='c09ac2ad3bd1891a1c6cfd34143a740e0ffe3c9e4f6bd248cc3c980959507c09')throw Error('Unexpected cabin texture sheet')
const upholstery=await readFile('dist/cadillac-upholstery.js')
checkSource('cadillac-upholstery.js',upholstery.toString())
if(gzipSync(upholstery,{level:9}).length>=36000||
  !flow.includes('/cadillac-upholstery.js?v='+createHash('sha256').update(upholstery).digest('hex').slice(0,16)))
  throw Error('Invalid Cadillac upholstery delivery')
if(!flow.includes('?v='+classicVersion(modules))||!flow.includes('/classic.js')||!flow.includes('/guests.js')||
  Object.values(delivery.files).some(f=>!flow.includes(f.hash)||!flow.includes(f.filename)))
  throw Error('Stale Classic loader or inventory')
execFileSync(process.execPath,['--experimental-vm-modules','desktop/check-classic.mjs'],{stdio:'inherit'})
console.log('Lazy Classic gzip bytes',sizes,'combined',checkClassicSizes(sizes))
let stationTotal=0
for(const name of stationFiles){
  const buf=await readFile('dist/'+name)
  checkSource(name,buf.toString())
  const bytes=gzipSync(buf,{level:9}).length
  if(bytes>=150000)throw Error('Station module over budget '+name)
  stationTotal+=bytes
}
if(stationTotal>=340000)throw Error('Combined station budget exceeded')
execFileSync(process.execPath,['--experimental-vm-modules','desktop/check-station.mjs'],{stdio:'inherit'})
console.log('Lazy station gzip bytes',stationTotal)
// The Cloud House: its three modules carry one version, and its model is the one the page was built for.
const houseModules=Object.fromEntries(await Promise.all(houseFiles.map(async name=>[name,await readFile('dist/'+name,'utf8')]))),houseModel=await readFile('dist/house/house.bin')
const houseVersion=createHash('sha256').update(houseFiles.map(name=>houseModules[name].replace(/\?v=[0-9a-f]{16}"/g,'"').replaceAll('\r\n','\n')).join('\n')).digest('hex').slice(0,16)
let houseTotal=0
for(const name of houseFiles){
  checkSource(name,houseModules[name])
  execFileSync(process.execPath,['--input-type=module','--check'],{input:houseModules[name]})
  if([...houseModules[name].matchAll(/"\.\/house-(?:core|guests)\.js\?v=([0-9a-f]{16})"/g)].some(m=>m[1]!==houseVersion))throw Error('Mixed house modules '+name)
  const bytes=gzipSync(houseModules[name],{level:9}).length
  if(bytes>=150000)throw Error('House module over budget '+name)
  houseTotal+=bytes
}
if(houseTotal>=340000||houseModel.length>4e6)throw Error('House over budget')
if(!/export\s*\{[^}]*\bcreateHouse\b/.test(houseModules['house.js'])||!houseModules['house.js'].includes('Cloud Lab by Lovis Odin')||!flow.includes('/house.js?v=')||!flow.includes(houseVersion)||
  !flow.includes(createHash('sha256').update(houseModel).digest('hex').slice(0,16)))throw Error('Stale house loader')
console.log('Cloud House',houseTotal,'gzip bytes of code,',houseModel.length,'bytes of model, loaded only in that venue')
for(const [name,[,limit]] of Object.entries(sceneModules)){
  const buf=await readFile('dist/'+name)
  checkSource(name,buf.toString())
  const bytes=gzipSync(buf,{level:9}).length
  if(bytes>=limit)throw Error('Scene module over budget '+name+' '+bytes)
  console.log(name,bytes,'gzip bytes, limit',limit)
}
const peopleParts=[await readFile('dist/people.js')]
let peopleBytes=0
// Her module and both model files share one version, so an old and a new part never mix.
const foxParts=await Promise.all(['fox.js',...foxFiles].map(name=>readFile('dist/'+name)))
if(!flow.includes(createHash('sha256').update(Buffer.concat(foxParts)).digest('hex').slice(0,16))||!flow.includes('/fox.js')||
  foxParts.slice(1).some(b=>b[0]!==0x1f||b[1]!==0x8b||b.length>4e6)||!foxParts[0].includes('Copyright (c) 2026 Peter Gostev'))throw Error('Stale or oversized fox')
console.log('White fox',foxParts.map(b=>b.length).join(' + '),'bytes, loaded only when invited')
// The four-tailed cat of the opening crew: every visitor with a wide screen gets her, so she has to stay small.
const catParts=[await readFile('dist/cat.js'),await readFile('dist/cat/cat.bin')]
if(!flow.includes(createHash('sha256').update(Buffer.concat(catParts)).digest('hex').slice(0,16))||!flow.includes('/cat.js')||
  catParts[1][0]!==0x1f||catParts[1][1]!==0x8b||catParts[1].length>1.3e6||!catParts[0].includes('MakeHuman (CC0)'))throw Error('Stale or oversized cat')
console.log('Four-tailed cat',catParts.map(b=>b.length).join(' + '),'bytes, loaded after the page')
for(const name of peopleFiles){
  const buf=await readFile('dist/'+name)
  const body=JSON.parse(buf)
  if('people/'+body.code+'.json'!==name||!body.head.v.length||!body.hair.v.length)throw Error('Invalid body '+name)
  const bytes=gzipSync(buf,{level:9}).length
  if(bytes>=55000)throw Error('Body over budget '+name+' '+bytes)
  peopleBytes+=bytes
  peopleParts.push(buf)
}
if(!flow.includes(createHash('sha256').update(Buffer.concat(peopleParts)).digest('hex').slice(0,16)))throw Error('Stale people loader')
console.log('people bodies',peopleBytes,'gzip bytes in',peopleFiles.length,'files')
const common=['index.html','boot.js','player.js','player.html','player.css']
for(const path of [['cinema.js','cinema.css'],['scene.js','flow.js','flow.css'],['ocean.js','flow.js','flow.css']]){
  // The browser selects one image according to viewport width. Budget the larger of the two.
  let total=Math.max(...await Promise.all(['asit-header.webp','asitube-header.webp'].map(async name=>(await stat(resolve(root,'art/asitube',name))).size)))
  for(const name of [...common,...path]){
    const buf=await readFile('dist/'+name)
    const text=buf.toString()
    checkSource(name,text)
    const bytes=gzipSync(buf,{level:9}).length
    if(['scene.js','cinema.js','ocean.js'].includes(name)&&bytes>=150000)throw Error(name+' scene budget exceeded: '+bytes+' gzip bytes')
    if((name==='scene.js'||name==='flow.js')&&(!text.includes(ride.hash)||!text.includes(ride.host)))throw Error('Outdated scene manifest')
    if(['flow.js','cinema.js'].includes(name)&&ids.some(id=>!text.includes(id)))throw Error('Outdated cinema bundle')
    total+=bytes
  }
  if(total>350000)throw Error('Boot budget exceeded')
  console.log(path[0],total,'bytes including gzip code, player shell and WebP header')
}
console.log('Public files, CNAME, routes, scene manifest and consent markup passed.')
