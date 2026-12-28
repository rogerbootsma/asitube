// The clouds in this folder are the engine of the Cloud House (src/cinema/clouds in the ASITUBE SITE folder).
// They are not written here. To take over a newer version, from the OceanLab folder:
//   node desktop/sea/open/house/take.mjs "../src/cinema/clouds"
// It copies the files and makes the few changes that a sky seen from the sea needs. It stops if a place to change is gone.
import {readFileSync,writeFileSync} from 'node:fs'
const from=process.argv[2],to=new URL('./',import.meta.url)
const change={
 'march.ts':[
  // The sea draws the sun, moon and stars itself, so it must know what the clouds hide.
  ['vec3 c=v.rgb;if(v.a>.004)c+=beyond(d,true)*v.a;','vec3 c=v.rgb;if(v.a>.004)c+=beyond(d,false)*v.a;'],
  ['o=vec4(max(vec3(0.),c*(1.+g*.012)),1.);\n}`','o=vec4(max(vec3(0.),c*(1.+g*.012)),v.a);\n}`'],
  ['s.a+s.rgb)*gain,1.);\n}`','s.a+s.rgb)*gain,s.a);\n}`'],
  // Nothing below the horizon: there is the real sea.
  ['if(behindWall(d)){o=vec4(0.,0.,0.,1.);return;}','if(d.y<-.03){o=vec4(0.,0.,0.,1.);return;}'],
  [/   \/\/ The sea below: shadows of the clouds, and the sun on the waves\.\n[\s\S]*?c\+=w\*keep;reach_=t;\n/,'   reach_=2.*eye.y/(-d.y+sqrt(drop));\n'],
  ['if(night>0.&&d.y>-.03){\n   // Stars','if(false){\n   // Stars'],
 ],
 'clouds.ts':[
  ["import {ocean} from './sea'","import {ocean} from './nosea'"],
  ['size:[PW,PH],gain:light.gain','size:[PW,PH],gain:1',2],
  ['pixel:2*lens[1]/H,gain:light.gain})','pixel:2*lens[1]/H,gain:1})'],
  // The floats lie still on the water; the sky drives past.
  ['travelled[1]=.035*Math.sin(travelled[0]*1.9)+.02*Math.sin(travelled[0]*4.3);travelled[2]=.2*Math.sin(travelled[0]*.27)','travelled[1]=travelled[2]=0'],
  ['get kind(){return kind},get weather()','get kind(){return kind},get here(){return place([0,0,0])},get weather()'],
  // Every weather starts in another part of the sky.
  ['flat();kind=k;mapOn=0','flat();travelled[0]=seed%50*41;kind=k;mapOn=0'],
  // The water throws light up at the clouds.
  ['skyDown:light.down','skyDown:light.down.map(v=>v*1.7)'],
  // Deep under a closed deck the light is grey, not blue.
  ['skyUp:light.up,','skyUp:kinds[kind].roof?light.up.map(v=>v*.42+lum(light.up)*.58):light.up,'],
  // The same moon as over the sea.
  ['const me=Math.max(.30,Math.min(.8,-el*1.6))','const me=Math.max(.17,Math.min(.62,-el*.85))'],
 ],

 // Down here the haze is thick: taking its light away in the shade must not leave a blue hole near the sun.
 'beams.ts':[['-.8*phase(mu,.76)*s.g','-.22*min(phase(mu,.76),1.5)*s.g']],
 'window.ts':[],'seeds.ts':[],'grow.ts':[],'volume.ts':[],'noise.ts':[],'air.ts':[],'wings.ts':[],'wisps.ts':[],'banks.ts':[],'gl.ts':[],'NOTICE.txt':[],
}
for(const [file,list] of Object.entries(change)){
 let s=readFileSync(from+'/'+file,'utf8').replace(/\r\n/g,'\n')
 for(const [a,b,times=1] of list){const n=typeof a==='string'?s.split(a).length-1:(s.match(a)||[]).length;if(n!==times)throw Error(file+': '+n+' times: '+String(a).slice(0,70));s=typeof a==='string'?s.replaceAll(a,()=>b):s.replace(a,()=>b)}
 s=s.replaceAll("from './sea'","from './nosea'")
 writeFileSync(new URL(file,to),s)
}
console.log('taken',Object.keys(change).length,'files')
