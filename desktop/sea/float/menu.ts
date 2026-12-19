import type {Options} from './main'

export function controls(host:HTMLElement,looks:Record<string,[string,unknown]>,set:(o:Options)=>void,adjust:(k:string,v:number)=>void){
 const container=document.createElement('div')
 Object.assign(container.style,{position:'absolute',top:'var(--sea-top,16px)',right:'var(--sea-right,16px)',pointerEvents:'auto',zIndex:'3'})
 host.append(container)
 const dom=container.attachShadow({mode:'open'}),style=new CSSStyleSheet()
 style.replaceSync(`
 :host{font:500 14px/1.35 system-ui;color:#f2f7ff;color-scheme:dark;--mint:#baffdb}
 button,select{cursor:pointer;font:inherit;color:inherit;background:#101b28ec;border:1px solid #ffffff47;border-radius:20px;padding:8px 14px;min-height:38px}
 button:hover,select:hover,header button[aria-expanded=true]{border-color:var(--mint);color:var(--mint)}
 :focus-visible{outline:2px solid var(--mint);outline-offset:2px}
 section{margin-top:7px;background:#07101ff5;border:1px solid #d5faff3b;box-shadow:0 12px 40px #02122536;border-radius:18px;padding:14px;width:min(282px,72vw);max-height:min(100dvh - 248px,580px);overflow:auto;overscroll-behavior:contain}
 header,nav,footer{display:flex;align-items:center;gap:6px}
 header{justify-content:end}
 nav button{border-radius:50%;width:38px;padding:0;font-size:21px}
 nav select{min-width:0;flex:1}
 footer{margin:10px 0;flex-wrap:wrap}
 footer button{font-size:13px;flex:auto;padding:6px 9px;border-radius:10px}
 details{border-top:1px solid #ffffff24}
 summary{cursor:pointer;padding:12px 2px;color:#d0dfec}
 details[open] summary{color:var(--mint)}
 label{display:block;font-size:13px;margin:0 3px 9px}
 output{float:right;color:var(--mint);font-variant-numeric:tabular-nums}
 input{display:block;width:100%;margin:4px 0 0;accent-color:var(--mint);cursor:pointer;height:21px}
 input:disabled{cursor:default}
 small{display:block;color:#b8c5d5;font-size:12px;margin:4px 2px 6px}
 [hidden]{display:none}
 `)
 dom.adoptedStyleSheets=[style]
 const mk=<K extends keyof HTMLElementTagNameMap>(tag:K,parent:Node,label='')=>{
   const el=document.createElement(tag);el.textContent=label;parent.appendChild(el);return el
 }
 const row=mk('header',dom),toggle=mk('button',row,'Sea  ≋'),box=mk('section',dom)
 box.id='sea-panel'
 box.setAttribute('aria-label','Sea conditions')
 toggle.setAttribute('aria-controls',box.id)
 toggle.setAttribute('aria-label','Sea conditions')
 function show(open:boolean){
   box.hidden=!open
   toggle.setAttribute('aria-expanded',String(open))
   if(open)box.scrollTop=0
 }
 show(false)
 toggle.onclick=()=>show(box.hidden)
 container.onkeydown=e=>{if(e.key==='Escape'&&!box.hidden){show(false);toggle.focus();e.stopPropagation()}}
 const away=(e:Event)=>{if(!box.hidden&&!e.composedPath().includes(container))show(false)}
 document.addEventListener('pointerdown',away,true)
 document.addEventListener('focusin',away,true)
 const nav=mk('nav',box)
 nav.setAttribute('aria-label','Choose weather')
 const back=mk('button',nav,'‹'),select=mk('select',nav),next=mk('button',nav,'›')
 back.setAttribute('aria-label','Previous sea preset')
 next.setAttribute('aria-label','Next sea preset')
 select.setAttribute('aria-label','Ocean setting')
 for(const [id,[title]] of Object.entries(looks))mk('option',select,title).value=id
 select.onchange=()=>set({preset:select.value})
 function shift(delta:number){
   const count=select.options.length
   set({preset:select.options[(select.selectedIndex+delta+count)%count].value})
 }
 back.onclick=()=>shift(-1)
 next.onclick=()=>shift(1)
 const footer=mk('footer',box),play=mk('button',footer),eco=mk('button',footer)
 play.onclick=()=>adjust('pause',0)
 mk('button',footer,'Center view').onclick=()=>adjust('home',0)
 mk('button',footer,'Reset sea').onclick=()=>adjust('reset',0)
 const sliders=[
  ['cover','Cloud cover',0,1,.01],['volume','Cloud depth',0,1,.01],['cirrus','Cirrus',0,2,.02],['drift','Cloud drift',0,4,.1],
  ['sun','Sun elevation',-67.5,85,.1],['azimuth','Sun direction',-180,180,.1],['mist','Mist',0,5,.02],['ev','Exposure',-3,3,.01],
  ['wind','Wind speed',1,18,.1],['direction','Wind angle',-180,180,1],['fetch','Wind fetch',1,350,1],
  ['height','Wave height',0,2,.01],['swell','Swell',0,3,.01],['chop','Choppiness',0,1.4,.01],
  ['whitecaps','Foam',0,1,.01],['crests','Breaking crests',0,2,.01],['ripples','Ripples',0,2,.01],
  ['depth','Water depth',0,1,.01],['light','Seabed light',0,3,.01],['sparkle','Glints',0,2,.01]
 ] as const
 const groups=['Clouds','Sky and light','Wind and waves','Water surface'].map((title,i)=>{
   const details=mk('details',box)
   mk('summary',details,title)
   details.open=i===0
   details.name='ocean'
   return details
 })
 const dials=sliders.map(([key,title,min,max,step],i)=>{
   const group=groups[i<4?0:i<8?1:i<14?2:3]
   const label=mk('label',group,title),out=mk('output',label),input=mk('input',label)
   input.setAttribute('aria-label',title);input.type='range';input.min=String(min);input.max=String(max);input.step=String(step)
   input.oninput=()=>adjust(key,+input.value)
   return {key,out,input}
 })
 const tip=mk('small',groups[0],'Choose High in Settings to adjust cloud depth, cirrus and drift.')
 return {
   dispose(){
     document.removeEventListener('pointerdown',away,true)
     document.removeEventListener('focusin',away,true)
   },
   sync(o:Options,state:Record<string,number>,paused:boolean){
     container.hidden=o.controls===false
     if(container.hidden)show(false)
     select.value=o.preset!
     tip.hidden=!o.eco
     play.hidden=eco.hidden=!!o.hostQuality
     play.textContent=paused||o.reduced?'Play':'Pause'
     eco.textContent=o.eco?'ECO':'High';eco.onclick=()=>set({eco:!o.eco})
     for(const {key,input,out} of dials){
       input.disabled=!!o.eco&&['volume','cirrus','drift'].includes(key)
       input.value=String(state[key])
       out.textContent=input.value+(['sun','direction','azimuth'].includes(key)?'°':key==='wind'?' m/s':key==='swell'?' m':key==='fetch'?' km':'')
     }
   }
 }
}
