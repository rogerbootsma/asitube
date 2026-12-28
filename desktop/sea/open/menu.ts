import type {Options} from './main'
type Hooks={set:(o:Options)=>void,adjust:(k:string,v:number)=>void,picture:(id:string,color:number)=>string,riders:()=>string[],name:(id:string)=>string,choice:(who:string)=>[string,number],color:(id:string)=>{name:string,color:string,accent:string}[]}
const label:Record<string,string>={you:'You',tiger:'Tiger',dog:'Dog',monkey:'Monkey',gorilla:'Gorilla'}
export type Lists={places:[string,string][],times:[string,string][],weathers:[string,string][]}
export function controls(host:HTMLElement,{places,times,weathers}:Lists,floats:[string,string][],hooks:Hooks,skies=false){
 const {set,adjust}=hooks
 const container=document.createElement('div')
 Object.assign(container.style,{position:'absolute',top:'var(--sea-top,16px)',right:'var(--sea-right,16px)',pointerEvents:'auto',zIndex:'3'})
 host.append(container)
 const dom=container.attachShadow({mode:'open'}),style=new CSSStyleSheet()
 style.replaceSync(`
 :host{font:500 14px/1.35 system-ui;color:#f2f7ff;color-scheme:dark;--mint:#baffdb}
 *{box-sizing:border-box}
 button,select{cursor:pointer;font:inherit;color:inherit;background:#101b28ec;border:1px solid #ffffff47;border-radius:20px;padding:8px 14px;min-height:38px}
 button:hover,select:hover,header button[aria-expanded=true],header button[aria-pressed=true]{border-color:var(--mint);color:var(--mint)}
 :focus-visible{outline:2px solid var(--mint);outline-offset:2px}
 section{margin-top:7px;margin-left:auto;background:#07101ff5;border:1px solid #d5faff3b;box-shadow:0 12px 40px #02122536;border-radius:18px;padding:14px;width:min(296px,78vw);max-height:min(100dvh - 248px,600px);overflow:auto;overscroll-behavior:contain}
 #float-panel{width:min(372px,86vw)}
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
 small{display:block;color:#b8c5d5;font-size:12px;margin:4px 2px 6px}
 .pick{margin:0 0 11px}.pick b,.title{display:block;font-weight:500;font-size:12px;color:#b8c5d5;margin:0 2px 5px}
 .pick div{display:flex;flex-wrap:wrap;gap:5px}.pick button{flex:auto;padding:5px 9px;min-height:34px;font-size:13px;border-radius:12px}
 .pick button[aria-pressed=true]{background:var(--mint);color:#06281d;border-color:var(--mint)}
 .who{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
 .who button{padding:5px 12px;min-height:34px;font-size:13px}
 .who button[aria-pressed=true]{background:var(--mint);color:#06281d;border-color:var(--mint)}
 .shelf{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
 .shelf button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 4px 8px;border-radius:14px;font-size:12.5px;line-height:1.2;text-align:center;background:#14233480;border-color:#ffffff1f}
 .shelf button[aria-pressed=true]{border-color:var(--mint);background:#17413680}
 .shelf img,.shelf i{display:block;width:100%;aspect-ratio:1;object-fit:contain}
 .dyes{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
 .dyes button{display:flex;align-items:center;gap:7px;padding:5px 11px 5px 7px;min-height:34px;font-size:13px}
 .dyes button[aria-pressed=true]{border-color:var(--mint);color:var(--mint)}
 .dyes i{width:20px;height:20px;border-radius:50%;border:1px solid #ffffff66}
 [hidden]{display:none!important}
 `)
 dom.adoptedStyleSheets=[style]
 const mk=<K extends keyof HTMLElementTagNameMap>(tag:K,parent:Node,text='')=>{const el=document.createElement(tag);el.textContent=text;parent.appendChild(el);return el}
 const row=mk('header',dom),tone=mk('button',row,'Sound'),float=mk('button',row,'Floats'),sea=mk('button',row,'Sea  ≋'),box=mk('section',dom),rack=mk('section',dom)
 const panels:[HTMLButtonElement,HTMLElement][]=[[sea,box],[float,rack]]
 box.id='sea-panel';box.setAttribute('aria-label','Sea conditions');sea.setAttribute('aria-label','Sea conditions')
 rack.id='float-panel';rack.setAttribute('aria-label','Choose floats');float.setAttribute('aria-label','Choose floats')
 let alive=true,who='you'
 function show(which:HTMLElement|null){
   for(const [b,p] of panels){p.hidden=p!==which;b.setAttribute('aria-expanded',String(p===which));b.setAttribute('aria-controls',p.id)}
   if(which)which.scrollTop=0
   if(which===rack)stock()
 }
 show(null)
 for(const [b,p] of panels)b.onclick=()=>show(p.hidden?p:null)
 container.onkeydown=e=>{const open=panels.find(([,p])=>!p.hidden);if(e.key==='Escape'&&open){show(null);open[0].focus();e.stopPropagation()}}
 const away=(e:Event)=>{if(panels.some(([,p])=>!p.hidden)&&!e.composedPath().includes(container))show(null)}
 document.addEventListener('pointerdown',away,true);document.addEventListener('focusin',away,true)
 tone.onclick=()=>adjust('sound',0)
 // Weather
 // The four choices first: place, island, time, weather.
 const row_=(name:string,list:[string,string][],pick:(id:string)=>void)=>{const w=mk('div',box);w.className='pick';mk('b',w,name);const g=mk('div',w);g.setAttribute('role','group');g.setAttribute('aria-label',name);return list.map(([id,title])=>{const b=mk('button',g,title);b.onclick=()=>pick(id);return {id,b}})}
 const place=row_('Where',places,id=>set({place:id}))
 const land=row_('Island',[['on','On'],['off','Off']],id=>set({island:id==='on'}));land[0].b.closest<HTMLElement>('.pick')!.hidden=!places.some(p=>p[0]==='beach')
 const landStatus=mk('small',box,'The island couldn’t load. Switch it on to try again.')
 landStatus.setAttribute('role','status')
 const time=row_('Time',times,id=>set({time:id}))
 mk('b',box,'Weather').className='title'
 const nav=mk('nav',box);nav.setAttribute('aria-label','Choose weather')
 const back=mk('button',nav,'‹'),select=mk('select',nav),next=mk('button',nav,'›')
 back.setAttribute('aria-label','Previous sea preset');next.setAttribute('aria-label','Next sea preset');select.setAttribute('aria-label','Ocean setting')
 for(const [id,title] of weathers)mk('option',select,title).value=id
 select.onchange=()=>set({preset:select.value})
 const shift=(d:number)=>{const n=select.options.length;set({preset:select.options[(select.selectedIndex+d+n)%n].value})}
 back.onclick=()=>shift(-1);next.onclick=()=>shift(1)
 const footer=mk('footer',box),play=mk('button',footer),eco=mk('button',footer)
 play.onclick=()=>adjust('pause',0)
 mk('button',footer,'Center view').onclick=()=>adjust('home',0)
 mk('button',footer,'Reset sea').onclick=()=>adjust('reset',0)
 const groups:[string,[string,string,number,number,number,string?][]][]=[
  ['Weather',[['cover','Cloud cover',0,1,.01],['towers','Cloud height',0,1,.01],['cirrus','High clouds',0,2,.02],['drift','Cloud drift',0,6,.1],['rain','Rain',0,1,.01],['snow','Snow',0,1,.01],['mist','Mist',0,4,.02],['bolts','Lightning',0,1,.05],['spouts','Tornadoes',0,3,.05],['spoutSize','Tornado size',.4,3,.05],['dare','Tornado comes close',0,1,.05]]],
  ['Sky and light',[['sun','Sun height',-60,85,.5,'°'],['azimuth','Sun direction',-180,180,1,'°'],['ev','Exposure',-2,2,.05],['galaxy','Galaxy',0,2,.05],['moon','Moon size',.4,3,.05],['aurora','Northern lights',0,2,.05],['glow','Glowing plankton',0,2,.05]]],
  ['Wind and waves',[['wind','Wind',.5,20,.1,' m/s'],['direction','Wind direction',-180,180,1,'°'],['fetch','Open water',1,200,1,' km'],['height','Wave height',0,1.6,.01],['swell','Swell',0,2.5,.05,' m'],['swellLength','Swell length',15,120,1,' m'],['chop','Sharp crests',0,1.3,.01],['whitecaps','Foam',0,1,.01],['ripples','Ripples',0,2,.01]]],
  ['Water',[['depth','Depth',.8,30,.1,' m'],['light','Seabed light',0,1.5,.01],['sparkle','Glints',0,1.4,.01],['wg','Green',.005,.08,.001],['wb','Blue',.005,.12,.001]]]]
 if(places.some(p=>p[0]==='beach'))groups.push(['Island',[['fire','Bonfire',0,1.5,.05],['shore','Distance',-20,420,1,' m'],['along','Along the beach',-150,150,1,' m'],['side','Direction',-180,180,1,'°']]])
 groups.push(['Sound',[['volume','Volume',0,1,.01]]])
 const dials=groups.flatMap(([title,list],i)=>{
   const d=mk('details',box);mk('summary',d,title);d.open=i===0;d.name='ocean'
   return list.map(([key,name,lo,hi,step,unit])=>{
     const l=mk('label',d,name),out=mk('output',l),input=mk('input',l)
     input.type='range';input.setAttribute('aria-label',name);input.min=String(lo);input.max=String(hi);input.step=String(step)
     input.oninput=()=>adjust(key,+input.value)
     return {key,input,out,unit:unit??''}
   })
 })
 // Which clouds: our own, or those of the Cloud House.
 const kinds=mk('label',box.querySelector('details')!,'Clouds'),kind=mk('select',kinds);kind.style.cssText='display:block;width:100%;margin-top:4px';kinds.hidden=!skies
 'Sea clouds,Fair weather,Angel wings,Cloud streets,Layered sky,Two layers,Veiled sun,Rolling ceiling,Lens clouds,Soft pancakes,Storm far away,Towers'.split(',').forEach((n,i)=>mk('option',kind,n).value=String(i))
 kind.onchange=()=>adjust('deck',+kind.value)
 // Floats
 const people=mk('div',rack),shelf=mk('div',rack),dyes=mk('div',rack)
 people.className='who';shelf.className='shelf';dyes.className='dyes'
 people.setAttribute('role','group');people.setAttribute('aria-label','Whose float')
 const photos=new Map<string,string>()
 const cards=floats.map(([id,name])=>{
   const b=mk('button',shelf),i=mk('i',b);mk('span',b,name)
   b.onclick=()=>{set({floats:{[who]:id+(hooks.choice(who)[0]===id?':'+hooks.choice(who)[1]:'')}});stock()}
   return {id,b,holder:i as HTMLElement,shown:''}
 })
 let queue=0
 function stock(){
   const crew=['you',...hooks.riders()];if(!crew.includes(who))who='you'
   people.replaceChildren(...crew.map(p=>{const b=document.createElement('button');b.textContent=label[p]??hooks.name(p);b.setAttribute('aria-pressed',String(p===who));b.onclick=()=>{who=p;stock()};return b}))
   const [id,color]=hooks.choice(who)
   for(const c of cards)c.b.setAttribute('aria-pressed',String(c.id===id))
   dyes.replaceChildren(...hooks.color(id).map((c,k)=>{const b=document.createElement('button'),i=document.createElement('i');i.style.background='linear-gradient(135deg,'+c.color+' 55%,'+c.accent+' 55%)';b.append(i,c.name);b.setAttribute('aria-pressed',String(k===color));b.onclick=()=>{set({floats:{[who]:id+':'+k}});stock()};return b}))
   clearTimeout(queue);develop()
 }
 // One picture at a time, so that the sea keeps moving while the shelf fills.
 function develop(){
   if(!alive||rack.hidden)return
   const [id,color]=hooks.choice(who)
   const want=(c:typeof cards[0])=>c.id+':'+(c.id===id?color:0)
   const c=cards.find(c=>c.shown!==want(c))
   if(!c)return
   const key=want(c);let src=photos.get(key)
   if(!src){src=hooks.picture(c.id,+key.split(':')[1]);photos.set(key,src)}
   const img=document.createElement('img');img.alt='';img.src=src;c.holder.replaceWith(img);c.holder=img;c.shown=key
   queue=window.setTimeout(develop,40)
 }
 return {
   dispose(){alive=false;clearTimeout(queue);document.removeEventListener('pointerdown',away,true);document.removeEventListener('focusin',away,true)},
   sync(o:Options,state:Record<string,number>,paused:boolean,landMissing:boolean){
     container.hidden=o.controls===false
     if(container.hidden)show(null)
     select.value=o.preset!;tone.hidden=dials.find(d=>d.key==='volume')!.input.closest('details')!.hidden=!o.sounds;tone.setAttribute('aria-pressed',String(!!o.sound));tone.textContent=o.sound?'Sound on':'Sound off';state={...state,volume:o.volume??.7}
     play.hidden=eco.hidden=!!o.hostQuality
     play.textContent=paused||o.reduced?'Play':'Pause'
     for(const [all,id] of [[place,o.place],[land,o.island||o.place==='beach'?'on':'off'],[time,o.time]] as const)for(const c of all)c.b.setAttribute('aria-pressed',String(c.id===id))
     landStatus.hidden=!landMissing
     eco.textContent=o.eco?'ECO':'High';eco.onclick=()=>set({eco:!o.eco})
     kind.value=String(state.deck);kinds.hidden=!skies||!!o.eco
     for(const {key,input,out,unit} of dials){input.value=String(state[key]);out.textContent=input.value+unit}
   }
 }
}
