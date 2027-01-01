import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'

export const sha = bytes => createHash('sha256').update(bytes).digest('hex')
export const names = ['light.bin','base.bin','mid.bin',
  ...'002 004 005 007 041 043 046 063 070 088 131 412 413 415 416 417 419 424 428 429 431 438 536 543 544 547 550'
    .split(' ').map(code=>'detail/'+code+'.bin')]
export const host = 'https://asitube-assets.pages.dev'
export function checkManifest(data) {
  if(data.host!==host || Object.keys(data.files).length!==names.length) throw Error('Unexpected Classic inventory')
  const seen=new Set()
  for(const name of names) {
    const {hash,filename,bytes}=data.files[name]||{}
    if(!/^[a-f0-9]{64}$/.test(hash)||filename!==hash.slice(0,24)+'.bin'||seen.has(filename)||
       !Number.isSafeInteger(bytes)||bytes<=0||bytes>25*1024*1024) throw Error('Invalid Classic asset '+name)
    seen.add(filename)
  }
  const light=data.files['light.bin']
  if(light.bytes!==974150||light.hash!=='08ca2853df0178b02f6b263c79ac449509270e1b8665670d74124db3958b86dd')throw Error('Incorrect baked lighting')
  if(sha(JSON.stringify(data))!=='df412fa495cf88c406931211a0ad8ba6cf66a90462fc9454f149f1cb84f418eb')throw Error('Review changed Classic binary inventory')
  return data
}
export async function readManifest(){
  return checkManifest(JSON.parse(await readFile('desktop/classic-manifest.json','utf8')))
}
export const stagePath = data => 'qa/classic-assets/'+sha(JSON.stringify(data)).slice(0,24)
export const classicFiles=['classic-core.js','classic.js','guests.js']
export function classicVersion(modules){
  return sha(classicFiles.map(name=>modules[name].replaceAll('\r\n','\n')
    .replace(/"\.\/classic-core\.js\?v=[a-f0-9]{16}"/g,'"./classic-core.js"')).join('\n')).slice(0,16)
}
export function checkClassicSizes(sizes){
  let total=0
  for(const name of classicFiles){
    if(!(sizes[name]>0&&sizes[name]<150000))throw Error('Classic scene budget exceeded '+name)
    total+=sizes[name]
  }
  if(total>=274000)throw Error('Combined Classic budget exceeded '+total)
  return total
}

export async function versionForSite(){
  const hash=createHash('sha256')
  // These text files can be checked out with CRLF on Windows. Hash the Pages representation.
  for(const name of ['boot.js','flow.js','flow.css','scene.js','ocean.js','island.js','skies.js','night.js','sound.js',...classicFiles,'cinema.js','cinema.css']){
    hash.update((await readFile('dist/'+name,'utf8')).replaceAll('\r\n','\n'))
  }
  return hash.digest('hex').slice(0,16)
}
