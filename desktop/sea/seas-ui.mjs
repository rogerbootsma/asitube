// Build only the optional multi-condition lab. Reuse the same camera,
// time stepping, sliders and playback as the approved Last light viewer.
export const cases={
  wind: ['Wind swell', {frame:3,p21:0.13,p22:0.86,p26:0.07,p27:0.1,p30:0.46,p68:0.37,p69:0.49,wind:7.1,fetch:18,direction:29,height:1.34,swell:0.48,crests:1.24,ripples:1.37,chop:1.38,whitecaps:0.08,sun:26.2,azimuth:56.5,ev:-0.03,p24:1.04,sparkle:0.33}],
  lagoon:['Clear lagoon',{frame:1315,p21:0.1,p22:1.02,p26:0.108,p27:0.092,p30:0.72,p68:0.73,p69:0.67,wind:5.8,fetch:9,direction:-17,height:1.64,swell:0.17,crests:0.6,ripples:1.02,chop:1.04,sun:26.3,azimuth:-19.7,depth:0.07,light:1.36,sparkle:0.21,ev:-0.24}],
  storm:['Wild storm',{frame:793,p21:0.27,p22:0.96,p26:0.097,p27:0.081,p30:0.67,p68:0.35,p69:0.32,wind:11.2,fetch:26,direction:-40,height:1.65,swell:1.2,crests:1.21,ripples:1.29,chop:1.38,whitecaps:0.94,sun:28,azimuth:19.5,cover:0.91,ev:-0.47,mist:1.85}],
  noon:['Tropical noon',{wind:5.9,fetch:11,p68:.54,p69:.63,p21:.14,p22:.78,height:1.23,swell:.24,crests:.78,ripples:1,depth:.207,light:1.55,sparkle:.67,sun:72,azimuth:-17,ev:-.28}],
  glass:['Glass',{wind:3.3,fetch:10,height:.69,swell:.21,crests:.43,ripples:.46,chop:.74,sun:18,azimuth:-12,sparkle:.31,ev:-.47}],
  gale:['Gale',{frame:54,wind:9.4,fetch:21,direction:34,height:1.43,swell:.91,chop:1.34,p30:.69,p26:.1,p21:.31,ripples:1.39,crests:1.1,whitecaps:.79,cover:.44,sun:33,azimuth:39,ev:-.47}],
  mist:['Sea mist',{wind:5.4,fetch:24,height:1.17,swell:.39,sun:12,azimuth:6,mist:4.85,cover:.75,ev:-.47}],
  night:['Moonlit night',{wind:6.4,fetch:18,height:1.12,swell:.31,crests:.75,ripples:.91,sun:-17,azimuth:-8,sparkle:.47,ev:-.14}],
}
export function withSeas(template,source,ev){
 const select=Object.entries(cases).map(([v,[label]])=>'<option value="'+v+'">'+label+'</option>').join('')
 const html=template.replace('Open water · Last light','Ocean studies').replace('LAST LIGHT','OCEAN')
    .replace('Water model','Ocean setting').replace('<option value="5">',select+'<option value="5">')
    .replace('max="1096"','max="1350"')
 const set=Object.fromEntries(Object.entries(cases).map(([v,[,opts]])=>[v,opts]))
 const init=`
   const colors=installWater(ocean)
   ocean.setSettings({rollingSea:true})
   const start={...defaults,ev:${ev},depth:1,cover:0,light:1,sparkle:1}
   const looks=${JSON.stringify(set)}
   let offset=0
   function clock(){
     const minutes=Math.round(1080-4*Number($('sun').value))
     $('clock').value=String(minutes)
     $('time').textContent=Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0')
   }
   function choose(){
     const id=$('model').value
     const values={...start,...looks[id]}
     const next=(values.frame||0)/60
     ocean.update(next-offset,camera);offset=next
     ocean.setSettings({...values,eco,rollingSea:id!=='5'})
     ocean.mode(id==='5'?5:6)
     ocean.tune(values)
     ev=values.ev
     for(const [key,,,,,unit] of controls){
        $(key).value=String(values[key])
        $(key).parentElement.querySelector('output').textContent=$(key).value+unit
     }
     clock()
     draw()
   }
   $('model').onchange=choose`
 const code="import {installWater} from './seas'\n"+source
   .replace("$('model').onchange=()=>{ocean.mode(+$('model').value);draw()}",()=>init)
   .replace("['sun','Sun elevation',-4","['depth','Water depth',0,1,.01,''],['light','Seabed light',0,3,.01,''],['sparkle','Glints',0,2,.01,''],['cover','Storm cover',0,1,.01,''],['sun','Sun elevation',-67.5")
   .replace("id==='ev'?ev:defaults[id]","start[id]")
   .replace("else ocean.setSettings({[id]:+input.value})","else if(!['depth','light','sparkle','cover'].includes(id))ocean.setSettings({[id]:+input.value})")
   .replace(/if\(id==='sun'\)\{[^}]*\}/,"if(id==='sun')clock()")
   .replace(/ ocean.setSettings\(\{\.\.\.defaults,eco\}\)[\s\S]*?\n\}/," yaw=tilt=0;choose()\n}")
   .replace('ocean.setExposureHint(renderer.toneMappingExposure)',`
   const a=+$('sun').value
   const c=+$('cover').value
   const d=+$('depth').value
   const enabled=$('model').value!=='5'&&($('model').value!=='6'||a>3.4||a<-.8||c>0||d<1||+$('sparkle').value!==1)
   const mix=enabled?Math.max(c,T.MathUtils.smoothstep(Math.sin(a*Math.PI/180),.06,.3),1-T.MathUtils.smoothstep(Math.sin(a*Math.PI/180),-.3,-.016)):0
   colors.set(d,c,+$('light').value,enabled?+$('sparkle').value:-1)
   renderer.toneMappingExposure=T.MathUtils.lerp(renderer.toneMappingExposure,2**ev,mix)
   ocean.setExposureHint(renderer.toneMappingExposure)`)
   .replace(/resize\(\)\s*$/,`resize()
   if(looks[location.hash.slice(1)]){
     $('model').value=location.hash.slice(1)
     choose()
   }`)
 return {html,code}
}
