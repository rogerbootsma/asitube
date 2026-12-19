import type {Options} from './main'
export function controls(host:HTMLElement,looks:Record<string,[string,unknown]>,set:(o:Options)=>void,adjust:(k:string,v:number)=>void){
 const container=document.createElement('div')
 Object.assign(container.style,{position:'absolute',top:'var(--sea-top,16px)',right:'var(--sea-right,16px)',pointerEvents:'auto',zIndex:'3'})
 host.append(container)
 const dom=container.attachShadow({mode:'open'}),style=new CSSStyleSheet()
 style.replaceSync(`:host{font:500 14px/1.35 system-ui;color:#fff4e8;color-scheme:dark}button,select{cursor:pointer;font:inherit;color:inherit;background:#101b28ec;border:1px solid #ffffff47;border-radius:20px;padding:8px 14px}button:hover,select:hover{border-color:#ffbe72}details{width:260px;max-width:76vw}summary{cursor:pointer;list-style:none}section{margin-top:7px;background:#091422eb;border:1px solid #fff3;box-shadow:0 12px 40px #02122536;border-radius:18px;padding:14px;width:min(264px,72vw);max-height:min(65vh,490px);overflow:auto;overscroll-behavior:contain}header{display:flex;justify-content:end;gap:6px}label{display:block;margin:10px 0}output{float:right;color:#ffd196;font-variant-numeric:tabular-nums}input{width:100%;margin:7px 0 0;accent-color:#ffc075}select{width:100%}footer{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}footer button{padding:6px 11px;font-size:13px}`)
 dom.adoptedStyleSheets=[style]
 const mk=<K extends keyof HTMLElementTagNameMap>(tag:K,parent:Node,label='')=>{
   const el=document.createElement(tag);el.textContent=label;parent.appendChild(el);return el
 }
 const row=mk('header',dom),toggle=mk('button',row,'Sea  ≋'),box=mk('section',dom)
 box.hidden=true;toggle.setAttribute('aria-expanded','false')
 toggle.onclick=()=>{box.hidden=!box.hidden;toggle.setAttribute('aria-expanded',String(!box.hidden))}
 container.onkeydown=e=>{if(e.key==='Escape'&&!box.hidden){toggle.click();toggle.focus();e.stopPropagation()}}
 const select=mk('select',box)
 select.setAttribute('aria-label','Ocean setting')
 for(const [id,[title]] of Object.entries(looks))mk('option',select,title).value=id
 select.onchange=()=>set({preset:select.value})
 const footer=mk('footer',box),play=mk('button',footer),eco=mk('button',footer)
 play.onclick=()=>adjust('pause',0)
 mk('button',footer,'Center').onclick=()=>adjust('home',0)
 const sliders=[
  ['cover','Cloud cover',0,1,.01],['volume','Cloud depth',0,1,.01],['cirrus','Cirrus',0,2,.02],['drift','Cloud drift',0,4,.1],['sun','Sun elevation',-67.5,85,.1],['azimuth','Sun direction',-180,180,.1],
  ['mist','Mist',0,5,.02],['wind','Wind speed',1,18,.1],['direction','Wind angle',-180,180,1],
  ['height','Wave height',0,2,.01],['swell','Swell',0,3,.01],['chop','Choppiness',0,1.4,.01],
  ['whitecaps','Foam',0,1,.01],['crests','Voronoi crests',0,2,.01],['ripples','Ripples',0,2,.01],
  ['depth','Water depth',0,1,.01],['light','Seabed light',0,3,.01],['sparkle','Glints',0,2,.01],['fetch','Fetch',1,350,1],['ev','Exposure',-3,3,.01]
 ] as const
 const dials=sliders.map(([key,title,min,max,step])=>{
   const label=mk('label',box,title),out=mk('output',label),input=mk('input',label)
   input.setAttribute('aria-label',title);input.type='range';input.min=String(min);input.max=String(max);input.step=String(step)
   input.oninput=()=>adjust(key,+input.value)
   return {key,out,input}
 })
 mk('button',box,'Reset sea').onclick=()=>adjust('reset',0)
 return {sync(o:Options,state:Record<string,number>,paused:boolean){
   container.hidden=o.controls===false;select.value=o.preset!
   play.hidden=eco.hidden=!!o.hostQuality
   play.textContent=paused||o.reduced?'Play':'Pause'
   eco.textContent=o.eco?'ECO':'High';eco.onclick=()=>set({eco:!o.eco})
   for(const {key,input,out} of dials){
     input.disabled=!!o.eco&&['volume','cirrus','drift'].includes(key)
     input.value=String(state[key])
     out.textContent=input.value+(['sun','direction','azimuth'].includes(key)?'°':key==='wind'?' m/s':key==='swell'?' m':key==='fetch'?' km':'')
   }
 }}
}
