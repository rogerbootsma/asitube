// Everything you hear, made while you listen: no recordings, only filtered noise, short clicks and whistles.
// The scene tells what happens (how high the waves are, when one breaks, where the fire is) and this follows it.
export type Heard={fire:number,firePan:number,fireNear:number,crash:number[],wash:number[],shore:number,height:number,wind:number,gale:number,rain:number,snow:number,night:number,land:number,ashore:boolean,flash:number,quiet:number,volume:number}
const {random,exp,sin,min,max,pow,PI}=Math,between=(a:number,b:number)=>a+(b-a)*random()
export function sound(ctx:BaseAudioContext){
 const rate=ctx.sampleRate
 // Three kinds of noise, two different sides each, that repeat without a seam.
 const strip=(kind:number,seconds:number)=>{
  const n=Math.floor(rate*seconds),m=Math.floor(rate*.25),b=ctx.createBuffer(2,n,rate)
  for(let c=0;c<2;c++){const o=b.getChannelData(c),t=new Float32Array(n+m);let a=0,d=0,e=0,f=0,peak=0
   for(let i=0;i<n+m;i++){const w=random()*2-1
    if(kind===0)t[i]=w*.5
    else if(kind===1){a=.99765*a+w*.0990460;d=.96300*d+w*.2965164;e=.57000*e+w*1.0526913;t[i]=(a+d+e+w*.1848)*.16}
    else{f=(f+.02*w)/1.02;t[i]=f*3.2}}
   for(let i=0;i<n;i++){const k=i<m?i/m:1;o[i]=t[i]*Math.sqrt(k)+(i<m?t[n+i]*Math.sqrt(1-k):0);peak=max(peak,Math.abs(o[i]))}
   for(let i=0;i<n;i++)o[i]/=peak}
  return b}
 const white=strip(0,3.1),pink=strip(1,7.3),pale=strip(1,5.9),brown=strip(2,9.7)
 const gain=(v:number,to:AudioNode)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g}
 const filter=(type:BiquadFilterType,hz:number,q:number,to:AudioNode)=>{const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=q;f.connect(to);return f}
 const side=(v:number,to:AudioNode)=>{const p=ctx.createStereoPanner();p.pan.value=v;p.connect(to);return p}
 const loops:AudioBufferSourceNode[]=[]
 const loop=(b:AudioBuffer,to:AudioNode,speed=1)=>{const s=ctx.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=speed;s.connect(to);s.start(0,random()*b.duration);loops.push(s);return s}
 const limit=ctx.createDynamicsCompressor();limit.threshold.value=-14;limit.knee.value=12;limit.ratio.value=5;limit.attack.value=.004;limit.release.value=.22;limit.connect(ctx.destination)
 const all=gain(0,limit)
 // The shore, left and right: the thud and roar of a breaking wave, the wash up the sand, the fizz as it drains.
 const shore=[-.72,.72].map((x,i)=>{const p=side(x,all),crash=gain(0,p),dull=filter('lowpass',500,.3,crash),thud=gain(0,p),wash=gain(0,p),fizz=gain(0,p)
  loop(pink,dull,.93+.11*i);loop(brown,filter('lowpass',115,.6,thud),.9+.13*i);loop(pale,filter('bandpass',1500,.35,wash),1.13-.08*i);loop(white,filter('highpass',4200,.4,filter('lowpass',9500,.3,fizz)),.86+.09*i);return {crash,dull,thud,wash,fizz,last:0}})
 // The open sea, wind, leaves, rain.
 const deep=gain(0,all);loop(brown,filter('lowpass',260,.4,deep),.8)
 const slosh=gain(0,all),slosher=filter('bandpass',520,.5,slosh);loop(pink,slosher,.8)
 const air=gain(0,all),airy=filter('bandpass',330,.7,air);loop(pale,airy,.78)
 const howl=gain(0,all),howler=filter('bandpass',480,11,howl);loop(pale,howler,1.21)
 const leaves=gain(0,all);loop(white,filter('bandpass',3600,.5,leaves),.7)
 const rain=gain(0,all);loop(white,filter('highpass',1100,.2,filter('lowpass',8200,.2,rain)),1.03)
 // The fire: a deep flutter, a breath, and what cracks in it.
 const fire=side(0,all),roar=gain(0,fire),breath=gain(0,fire),snaps=gain(0,fire)
 loop(brown,filter('lowpass',210,.5,roar),1.35);loop(pale,filter('bandpass',620,.5,breath),.9)
 // Wood splits in tiny steps: every crack is a handful of clicks, each with the ring of its own piece.
 const cracks=Array.from({length:14},(_,k)=>{const big=k>10,mid=k>6,n=Math.floor(rate*(big?.16:mid?.07:.03)),b=ctx.createBuffer(1,n,rate),o=b.getChannelData(0),clicks=big?9+k%4*4:mid?3+k%4:1+k%2;let peak=1e-6
  for(let j=0;j<clicks;j++){const at=j?Math.floor(n*.55*pow(random(),big?1.7:1.2)):0,hz=big?between(500,2600):mid?between(1300,4800):between(2400,7800),T=rate*(big?between(.0012,.0045):between(.0004,.0018)),v=j?between(.2,.8):1,ph=random()*6;let y=0
   for(let i=at;i<min(n,at+T*9);i++){const e=exp(-(i-at)/T)*min(1,(i-at)/3);y+=(random()*2-1-y)*.6;o[i]+=v*e*(.62*y+.5*sin(2*PI*hz*(i-at)/rate+ph))}}
  if(big)for(let i=0;i<n;i++)o[i]+=.5*exp(-i/(rate*.011))*sin(2*PI*(150-60*i/n)*i/rate)
  for(const v of o)peak=max(peak,Math.abs(v));for(let i=0;i<n;i++)o[i]/=peak;return b})
 const strike=(b:AudioBuffer,when:number,v:number,speed:number,to:AudioNode)=>{const s=ctx.createBufferSource(),g=gain(v,to);s.buffer=b;s.playbackRate.value=speed;s.connect(g);s.start(when);s.onended=()=>g.disconnect()}
 // A tone that glides and swells: crickets, birds, bubbles under a float.
 const tone=(when:number,long:number,from:number,to_:number,v:number,to:AudioNode,bend=0)=>{const o=ctx.createOscillator(),g=gain(0,to);o.frequency.setValueAtTime(from,when);if(bend){o.frequency.linearRampToValueAtTime(bend,when+long*.45)}o.frequency.linearRampToValueAtTime(to_,when+long)
  g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(v,when+long*.25);g.gain.setValueAtTime(v,when+long*.55);g.gain.linearRampToValueAtTime(0,when+long);o.connect(g);o.start(when);o.stop(when+long+.01);o.onended=()=>g.disconnect()}
 const far=gain(1,all),echo=ctx.createDelay(.5),back=gain(.26,echo);echo.delayTime.value=.19;far.connect(echo);echo.connect(back);{const g=gain(.35,all);echo.connect(g)}
 const crickets=[-.8,.35,.9].map((x,i)=>({p:side(x,all),hz:[4380,4720,4130][i],next:0,v:[.034,.022,.015][i]}))
 const wander=(period:number)=>{let v=.5,goal=.5,left=0;return (dt:number)=>{left-=dt;if(left<0){left=period*between(.5,1.5);goal=random()}v+=(goal-v)*(1-exp(-dt*3/period));return v}}
 const gust=wander(2.6),swell=wander(3.4),flutter=wander(.11),mood=wander(2.2),veer=wander(5)
 let last=-1,until=0,burst=0,lit=0,tweet=0,alive=true,seen=0
 // When the picture stops, the sound does not go on alone.
 const watch=typeof setInterval==='function'?setInterval(()=>{if(seen&&performance.now()-seen>1500){all.gain.setTargetAtTime(0,ctx.currentTime,.25);last=-1}},500):0
 return {
  tick(h:Heard){
   if(!alive)return
   seen=performance.now()
   const t=ctx.currentTime;if(last>=0&&t-last<.05)return
   const dt=last<0?.05:min(.3,t-last),slow=.07,to=(p:AudioParam,v:number,s=slow)=>p.setTargetAtTime(v,t,s);last=t
   to(all.gain,1.25*h.volume*h.volume*h.quiet,.35)
   const g=gust(dt),w=min(1.6,h.wind/14),storm=min(1,h.gale)
   shore.forEach((s,i)=>{const c=h.crash[i]*h.shore,q=h.wash[i]*h.shore,out=max(0,s.last-q);s.last=q
    to(s.crash.gain,.02*h.shore+.80*pow(c,1.4));to(s.dull.frequency,380+3000*c);to(s.thud.gain,.42*c*c);to(s.wash.gain,.03*h.shore+.52*pow(q,1.3));to(s.fizz.gain,.012*h.shore+.13*pow(q,1.5)+min(.08,out*1.2),.12)})
   const high=min(1.5,h.height),sw=swell(dt)
   to(deep.gain,.03+.16*high+.32*storm);to(slosh.gain,(.08+.42*high)*(.25+1.4*sw*sw)*(1-.65*h.shore),.4);to(slosher.frequency,380+420*sw+260*w,.4)
   to(air.gain,(.05+.62*w*w)*(.5+g)+.7*storm,.25);to(airy.frequency,210+300*w+260*g*w+200*storm,.3)
   to(howl.gain,max(0,w-.62)*1.5*g+storm*.8*g,.3);to(howler.frequency,330+420*g+140*veer(dt),.3)
   to(leaves.gain,h.land*(.006+.085*w)*(.25+1.5*g*g)*(1-.8*h.snow),.25);to(rain.gain,.42*pow(h.rain,.75),.4)
   // The fire
   const f=min(1.6,h.fire)*h.fireNear,m=mood(dt),fl=flutter(dt)
   to(fire.pan,h.firePan,.1);to(roar.gain,f*(.12+.26*fl),.035);to(breath.gain,f*(.07+.17*fl+.09*m),.05);to(snaps.gain,1.3*f,.05)
   if(t>=until-.02){const a=max(t,until),span=.13;until=a+span
    if(f>.004){burst=max(0,burst-span);if(random()<span*.33)burst=between(.15,.7)
     const throw_=(per:number)=>{let n=0,x=random();const L=exp(-per);while(x>L&&n<9){n++;x*=random()}return n}
     for(let n=throw_(span*(5+9*m+(burst?26:0)));n>0;n--)strike(cracks[Math.floor(random()*7)],a+random()*span,.05+.20*pow(random(),3),between(.7,1.5),snaps)
     for(let n=throw_(span*(.9+1.5*m+(burst?7:0)));n>0;n--)strike(cracks[7+Math.floor(random()*4)],a+random()*span,.14+.36*pow(random(),2.5),between(.7,1.3),snaps)
     if(random()<span*(.16+.20*m))strike(cracks[11+Math.floor(random()*3)],a+random()*span,between(.35,.85),between(.75,1.2),snaps)}
    // Water plays against the float.
    if(!h.ashore&&random()<span*(.5+1.6*high)*(h.wind>13?.3:1)){const hz=between(170,420),v=between(.02,.065),p=side(between(-.6,.6),all);tone(a,between(.05,.12),hz,hz*between(1.5,2.3),v,p);if(random()<.5)tone(a+between(.07,.15),.06,hz*1.3,hz*2.4,v*.6,p);setTimeout(()=>p.disconnect(),900)}
    const calm=h.land*(1-min(1,h.rain*3))*max(0,1-w*1.1)*(1-h.snow)
    // Crickets after dusk
    if(h.night*calm>.05)for(const c of crickets){if(c.next<a)c.next=a+random()*.4;while(c.next<a+span){const n=c.hz>4600?2:3;for(let k=0;k<n;k++)tone(c.next+k*.036,.026,c.hz,c.hz*.985,c.v*h.night*calm*(.7+.6*g),c.p);c.next+=random()<.06?between(1.5,4):between(.42,.60)}}
    // Birds by day, one at a time, somewhere in the trees
    else if((1-h.night)*calm>.1&&a>tweet){tweet=a+between(2.5,9);const p=side(between(-.95,.95),far),hz=between(1900,3700),n=1+Math.floor(random()*5),v=between(.022,.060)*calm,up=random()<.5?1.22:.80,L=between(.07,.19),kind=random();let x=a
     for(let k=0;k<n;k++){kind<.4?tone(x,L,hz,hz*up,v,p):kind<.75?tone(x,L*1.3,hz*.92,hz*.88,v,p,hz*1.16):tone(x,L*.45,hz*1.25,hz*.95,v,p);x+=L*(kind<.75?1.5:.75)+between(0,.03)}setTimeout(()=>p.disconnect(),4000)}
   }
   // Thunder follows its flash; the farther, the later and the duller.
   if(h.flash>.25&&lit<.08){const off=between(.5,2.8),near=1-off/3.4,s=ctx.createBufferSource(),e=gain(0,all),l=filter('lowpass',90,.4,e),a=t+off;s.buffer=brown;s.playbackRate.value=between(.8,1.2);s.connect(l);s.start(a,random()*4,5.6)
    l.frequency.setValueAtTime(260+2200*near*near,a);l.frequency.exponentialRampToValueAtTime(75,a+3.5);e.gain.setValueAtTime(0,a);let x=a,v=between(2.4,3.6)*(.5+.6*near);while(x<a+4.6){e.gain.linearRampToValueAtTime(v*between(.5,1),x+=between(.03,.12));e.gain.linearRampToValueAtTime(v*between(.12,.4),x+=between(.15,.5));v*=.74}e.gain.linearRampToValueAtTime(0,a+5.5);s.onended=()=>e.disconnect()}
   lit=h.flash
  },
  dispose(){if(!alive)return;alive=false;clearInterval(watch);for(const s of loops)s.stop();limit.disconnect()}
 }
}
