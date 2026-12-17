import {readdir,readFile,stat} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {checkThumbnail} from './thumbnails.mjs';
import {Script} from 'node:vm';
const root=resolve('dist');let refs=0;
const files=await readdir(root,{recursive:true});
for(const file of files){
  if(file.endsWith('.js'))new Script(await readFile(resolve(root,file),'utf8'),{filename:file});
  if(!file.endsWith('.html'))continue;
  const html=await readFile(resolve(root,file),'utf8');
  if(!html.includes('name="viewport"'))throw Error(`Missing viewport: ${file}`);
  for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    const link=match[1];if(/^(https?:|mailto:|tel:|data:)/.test(link))continue;
    const [path,hash]=link.split('#');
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
if(ids.length!==64||new Set(ids).size!==64||createHash('sha256').update(JSON.stringify(catalog)).digest('hex')!=='2f24378769e688075c3e844e4250b70b95d0491473b0e6dab475953552b7c0e1')throw Error('Review public catalog changes');
const photos=ids.flatMap(id=>['thumbnails/'+id+'.jpg','thumbnails/'+id+'-large.jpg']);
for(const photo of photos)checkThumbnail(await readFile(resolve(root,photo)));
const allow=new Set([
  ...photos,
  ...'boot.js scene.js flow.js flow.css featured.json react-license.txt 404.html about.html app.js cinema.css cinema.js CNAME contact.js identity.html index.html legal.html mark.svg player.css player.html player.js privacy.html robots.txt sitemap.xml style.css three-license.txt world.js'.split(' '),
  ...'asitube-logo.svg asitube-mark-transparent.png asitube-mark.svg social-card-1200x630.png social-card.svg video-watermark-150.png youtube-avatar-800.png youtube-avatar.svg youtube-banner-2560x1440.png youtube-banner-mobile-preview.png youtube-banner.svg'.split(' ').map(name=>'brand/'+name),
  '@ASITube/flow/index.html',...ids.map(id=>'watch/yt/'+id+'/index.html')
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
for(const route of ['@ASITube/flow',...ids.map(id=>'watch/yt/'+id)]){
  if(await readFile('dist/'+route+'/index.html','utf8')!==home)throw Error('Stale route '+route);
}
const ride=JSON.parse(await readFile('desktop/asset-manifest.json','utf8'))
if(ride.host!=='https://asitube-assets.pages.dev'||!home.includes("connect-src 'self' "+ride.host+";")||
  !/^[0-9a-f]{64}$/.test(ride.hash)||ride.filename!==ride.hash.slice(0,24)+'.asi'||ride.bytes>25*1024*1024)throw Error('Check scene delivery')
const featured=await readFile('dist/featured.json')
if(featured.length>120000||JSON.stringify(JSON.parse(featured).films.map(f=>f.video_key))!==JSON.stringify(ids.map(id=>'yt:'+id)))throw Error('Featured index mismatch')
const common=['index.html','boot.js','mark.svg','player.js','player.html','player.css']
for(const path of [['cinema.js','cinema.css'],['scene.js','flow.js','flow.css']]){
  let total=0
  for(const name of [...common,...path]){
    const buf=await readFile('dist/'+name)
    const text=buf.toString()
    if(/i\.ytimg\.com|genre-atlas|localhost|127\.0\.0\.1|localCabin|localCast|\.private\.|RC2_DESKTOP|file:\/\/|local_review_only|genres\.avif|review\.json|[A-Za-z0-9+/]{4096}/i.test(text)||
      name!=='flow.js'&&text.includes('getDisplayMedia'))throw Error('Unexpected dependency in '+name)
    const bytes=gzipSync(buf,{level:9}).length
    if((name==='scene.js'||name==='cinema.js')&&bytes>=150000)throw Error('Scene budget exceeded')
    if(name==='scene.js'&&(!text.includes(ride.hash)||!text.includes(ride.host)))throw Error('Outdated scene manifest')
    if(['flow.js','cinema.js'].includes(name)&&ids.some(id=>!text.includes(id)))throw Error('Outdated cinema bundle')
    total+=bytes
  }
  if(total>350000)throw Error('Boot budget exceeded')
  console.log(path[0],total,'bytes gzip including player shell')
}
console.log('Public files, CNAME, routes, scene manifest and consent markup passed.')
