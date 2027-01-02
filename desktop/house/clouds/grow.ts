// Grows a sky full of clouds from a seed. Every cloud is built the way real
// ones are, after photos taken from aircraft: a flat, ragged base where the air
// starts to condense, turrets of unequal age and height that climb out of it,
// and heads covered in smaller heads. Young heads are hard and round, old parts
// fray and thin out, and air that spreads sideways leaves smooth, flat sheets.
// The result is a list of ellipsoids, which volume.ts turns into a 3D field.
//
// Units are km. The sky repeats every `wide` km in x and z. Nothing grows
// above the flight lane, a corridor along x through the middle of the tile,
// so a house or a jet can travel through the sky without hitting a cloud.
export const wide=32,high=8
export type Kind='valley'|'towers'|'fair'|'layers'|'fleece'|'carpet'|'storm'|'between'|'streets'|'honeycomb'|'lenses'|'veil'|'waves'|'horizon'|'angels'
// cells: 0 one sheet with openings, 1 separate pancakes. firm, silk, body: see lump().
export type Deck={level:number,relief:number,thick:number,open:number,roll:number,cells:number,firm:number,silk:number,body:number,comb?:number}
// A second deck above the flight lane, seen from below. relief: how far its
// waves hang down. roll: 0 cells, 1 long rows.
export type Upper={level:number,thick:number,relief:number,open:number,roll:number,firm:number,silk:number,body:number}
export type Sky={even?:number,upper?:Upper,lumps:Float32Array,count:number,deck:Deck,low:number,top:number,hearts:number[][]}
export const lane={z:wide/2,half:1.15,floor:2.75}
export const STRIDE=10
// sheet: how much of the high, dappled layer (altocumulus) this sky wears.
// roof: how much an upper deck dims the sky light below it. halo: ice in the
// high air that draws a ring around the sun.
export const kinds:Record<Kind,{title:string,deck:Deck,sheet:number,even?:number,fall?:number,scatter?:{alone?:boolean,chance:number,apart:number,rows?:number,along?:number,small?:number,big?:number},upper?:Upper,roof?:number,halo?:number,wings?:number}>={
 valley:{title:'Cloud valleys',sheet:.0,deck:{level:1.1,relief:1.0,thick:.55,open:.52,roll:.45,cells:0,firm:.50,silk:.16,body:1}},
 towers:{title:'Towers',sheet:.35,deck:{level:.95,relief:.62,thick:.42,open:.58,roll:.35,cells:.25,firm:.36,silk:.26,body:.85}},
 fair:{title:'Fair weather',scatter:{alone:true,chance:.36,apart:2.5},wings:.45,sheet:0,deck:{level:.6,relief:.2,thick:.2,open:2,roll:0,cells:0,firm:.5,silk:0,body:1}},
 // High ice, combed into wings and feathers, over a quiet sea of small clouds.
 angels:{title:'Angel wings',scatter:{alone:true,chance:.24,apart:2.6,big:.42},wings:1.25,sheet:0,deck:{level:.6,relief:.2,thick:.2,open:2,roll:0,cells:0,firm:.5,silk:0,body:1}},
 layers:{title:'Layered sky',sheet:0,roof:.25,deck:{level:1.25,relief:.18,thick:.28,open:.50,roll:.3,cells:1,firm:.24,silk:.4,body:.5},
   upper:{level:6.9,thick:.26,relief:.06,open:.66,roll:.15,firm:.42,silk:.25,body:.62}},
 fleece:{title:'Soft pancakes',sheet:.25,deck:{level:2.15,relief:.26,thick:.30,open:.52,roll:.5,cells:1,firm:.18,silk:.62,body:.46}},
 carpet:{title:'Cloud carpet',sheet:.2,deck:{level:2.05,relief:.46,thick:.75,open:-1,roll:1,cells:0,firm:.36,silk:.24,body:1}},
 // Two decks with the house in the clear air between them.
 between:{title:'Between two layers',fall:1,sheet:0,roof:.32,deck:{level:1.75,relief:.55,thick:.55,open:.36,roll:.6,cells:0,firm:.36,silk:.26,body:1},
   upper:{level:6.75,thick:.42,relief:.20,open:.40,roll:.55,firm:.40,silk:.35,body:.85}},
 // Rows of cumulus that line up with the wind, all the way to the horizon.
 streets:{title:'Cloud streets',scatter:{alone:true,chance:.66,apart:3.6,along:1.7,rows:1,big:.5},wings:.35,sheet:.15,deck:{level:.6,relief:.2,thick:.2,open:2,roll:0,cells:0,firm:.5,silk:0,body:1}},
 honeycomb:{title:'Honeycomb',sheet:0,deck:{level:1.6,relief:.34,thick:.36,open:.44,roll:0,cells:0,firm:.42,silk:.14,body:.95,comb:1}},
 // Air that flows over mountains far away: smooth discs, stacked like plates.
 lenses:{title:'Lens clouds',sheet:0,even:1,deck:{level:1.3,relief:.34,thick:.4,open:.44,roll:1,cells:0,firm:.18,silk:.6,body:.8}},
 // A thin, high sheet. The sun shines through it with a ring around it.
 veil:{title:'Veiled sun',sheet:0,roof:.2,halo:1,deck:{level:1.1,relief:.22,thick:.26,open:.72,roll:.2,cells:.8,firm:.30,silk:.3,body:.6},
   upper:{level:7.1,thick:.24,relief:.04,open:-.25,roll:.5,firm:.05,silk:1.2,body:.03}},
 // A ceiling like the sea seen from below.
 waves:{title:'Rolling ceiling',fall:1,sheet:0,roof:.75,deck:{level:1.25,relief:.26,thick:.5,open:.1,roll:.7,cells:0,firm:.22,silk:.5,body:.9},
   upper:{level:7.0,thick:.45,relief:.70,open:-.12,roll:.6,firm:.12,silk:1.2,body:1}},
 // Calm here, big weather far away.
 horizon:{title:'Storm on the horizon',sheet:.3,deck:{level:1.2,relief:.22,thick:.3,open:.62,roll:.4,cells:.7,firm:.28,silk:.35,body:.7}},
 storm:{title:'Thunderstorm',sheet:0,deck:{level:1.15,relief:.85,thick:.6,open:-.9,roll:.3,cells:0,firm:.38,silk:.16,body:1}},
}
// A cloud put somewhere by hand, for a scene that wants one in a set place.
export type Spot={shape:Shape,x:number,z:number,R:number,tall:number,base?:number}
export type Shape='puff'|'mound'|'tower'|'bank'|'chimney'|'wreck'|'storm'|'heap'
export function grow(kind:Kind,seed=7,spots?:Spot[]):Sky{
 let n=0,data=new Float32Array(STRIDE*8192),state=(seed*2654435761+97)>>>0,low=high,top=0
 const hearts:number[][]=[]
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const ease=(a:number,b:number,x:number)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
 const mix=(a:number,b:number,t:number)=>a+(b-a)*t,hold=(x:number)=>Math.max(0,Math.min(1,x))
 const swing=(a:number)=>(rand()*2-1)*a,pick=(a:number,b:number)=>a+(b-a)*rand()
 // What the cloud is like at this moment of building.
 // firm: 1 a hard young cauliflower, 0 old and torn. silk: 1 smooth and
 // layered, like ice or a lens cloud. body: how much water, 1 solid, .1 a veil.
 let firm=1,silk=0,body=1,cutting=false
 // Radius r across, ry up. Flat below `base`. reach: how far outside its own
 // surface the lump still tells rays how much room they have.
 function lump(x:number,y:number,z:number,r:number,ry:number,base:number,reach:number){
   // A sky of seeds has its clouds behind windows (window.ts), not in here.
   if(kinds[kind].scatter?.alone){low=1;top=3;return}
   if(r<.02||y+ry<base)return
   // Keep the flight lane free.
   const beside=Math.abs(z-lane.z)-r
   if(beside<lane.half&&y+ry>lane.floor&&y-ry<lane.floor+3.4)return
   if((n+1)*STRIDE>data.length){const next=new Float32Array(data.length*2);next.set(data);data=next}
   data.set([x,y,z,r,ry,base,reach,hold(firm),hold(silk),hold(body)],n++*STRIDE)
   if(cutting)return
   low=Math.min(low,Math.max(base,y-ry));top=Math.max(top,y+ry)
 }
 // Dry air that eats into a cloud: the same lump, but it takes away.
 // volume.ts knows it by its negative reach.
 function bite(x:number,y:number,z:number,r:number,ry:number){cutting=true;lump(x,y,z,r,ry,-9,-.35);cutting=false}
 // The wind of this sky. Towers bend with it, more so higher up.
 const blow=swing(.6),wx=Math.cos(blow),wz=Math.sin(blow)
 // Knobs on a rounded surface, and smaller knobs on those. They sit where the
 // air pushes outward: the upper side, and the side (ox,oz) that faces away.
 function knobs(x:number,y:number,z:number,r:number,base:number,ox:number,oz:number,depth:number){
   if(r<.10||firm<.22)return
   const many=Math.round((depth?4.5:8)*mix(.3,1,firm)*pick(.7,1.25))
   for(let k=0;k<many;k++){
     const a=rand()*6.2832,up=Math.min(1,pick(-.35,1.05)),flat=Math.sqrt(1-up*up)
     const dx=Math.cos(a)*flat+ox*.7,dz=Math.sin(a)*flat+oz*.7,l=Math.hypot(dx,up,dz)||1
     // Few big ones, many small ones.
     const s=r*(.20+.42*Math.pow(rand(),1.7)),out=r*pick(.72,.98)
     // The grid cannot hold anything smaller.
     if(s<.058)continue
     const u=x+dx/l*out,v=y+up/l*out,w=z+dz/l*out
     lump(u,v,w,s,s*pick(.82,1.05),base,Math.min(.12,s*.7));knobs(u,v,w,s,base,dx/l,dz/l,depth+1)
   }
 }
 const head=(x:number,y:number,z:number,r:number,base:number,ox:number,oz:number,_=0)=>{lump(x,y,z,r,r*pick(.82,1.06),base,.5);knobs(x,y,z,r,base,ox,oz,0)}
 // One bubble of rising air: never a ball, but a few unequal lobes that grew
 // out of each other, with the biggest on the side it is heading for.
 function bulb(x:number,y:number,z:number,r:number,base:number,ox:number,oz:number){
   lump(x,y,z,r*.70,r*pick(.60,.78),base,.5)
   const turn=rand()*6.2832,many=3+Math.floor(rand()*3)
   for(let k=0;k<many;k++){
     const a=turn+k*2.4+swing(.5),up=k?pick(-.35,.85):pick(.45,.95),flat=Math.sqrt(1-up*up)
     const dx=Math.cos(a)*flat+ox*.6,dz=Math.sin(a)*flat+oz*.6,l=Math.hypot(dx,up,dz)||1
     const s=r*(k?pick(.30,.58):pick(.56,.74)),out=r*pick(.50,.80)
     const u=x+dx/l*out,v=y+up/l*out,w=z+dz/l*out
     lump(u,v,w,s,s*pick(.8,1.1),base,.5);knobs(u,v,w,s,base,dx/l,dz/l,0)
   }
 }
 // A column of bubbles that rose one after another. Between two bubbles dry air
 // cuts in, so the column has deep, uneven waists. It bends with the wind.
 // gox,goz: km it drifts sideways for every km it climbs.
 function column(x:number,z:number,base:number,r0:number,tall:number,gox:number,goz:number,age:number,from=0){
   // Never a finger: a column that is too slim for its height gets wider.
   r0=Math.max(r0,(tall-from)/5)
   const hook=swing(.8)*r0*Math.min(1.3,tall/3),turn=rand()*6.2832,slim=pick(.55,1.05)
   let y=from+r0*.45,cx=x,cz=z,cy=base+y,r=r0,k=0
   for(;k<16&&y<tall-r0*.45;k++){
     const f=hold(y/tall)
     // Sizes jump. The top is as often a big crown as a thin finger.
     r=r0*mix(1.08,slim,f)*(.52+.86*Math.pow(rand(),.9));if(f>.6)r=Math.max(r,r0*pick(.62,.95));if(y+r>tall)r=Math.max(r0*.52,tall-y)
     const side=turn+k*2.1+swing(.7),off=r0*pick(.12,.62),bend=hook*f*f*f
     cx=x+gox*y+wx*bend+Math.cos(side)*off;cz=z+goz*y+wz*bend+Math.sin(side)*off;cy=base+y
     firm=age*mix(.55,1.1,ease(.15,.8,f))*pick(.8,1.1);body=mix(.7,1,ease(.1,.5,age))
     bulb(cx,cy,cz,r,base,Math.cos(side)*.7,Math.sin(side)*.7)
     // The waist: old, soft cloud that the next bubble has left behind.
     const go=r*pick(.72,1.22),keep=firm,ny=y+go*.55
     firm=age*.38;body*=.85
     lump(mix(cx,x+gox*ny+wx*bend,.6),base+ny,mix(cz,z+goz*ny+wz*bend,.6),r*pick(.52,.72),r*pick(.50,.70),base,.5)
     firm=keep
     // Dry air from the side.
     if(f>.08&&f<.72&&rand()<.85){
       const a=side+3.1416+swing(1.1),s=r*pick(.4,.95),q=r*pick(.85,1.2)
       bite(x+gox*ny+wx*bend+Math.cos(a)*q,base+ny+swing(r*.2),z+goz*ny+wz*bend+Math.sin(a)*q,s,s*pick(.45,.8))
     }
     y+=go
   }
   return [cx,cy,cz,r]
 }
 // Torn scraps that drift off a cloud and dissolve.
 function scraps(x:number,z:number,base:number,R:number,tall:number,count:number){
   for(let k=0;k<count;k++){
     const a=rand()*6.2832,q=R*pick(.85,1.5),s=pick(.11,.25)*Math.min(1,.5+R*.5),y=base+pick(.0,.55)*Math.min(1.4,tall)
     firm=pick(0,.3);body=pick(.08,.42);silk=0
     const u=x+Math.cos(a)*q,v=z+Math.sin(a)*q
     for(let m=0,k=3+Math.floor(rand()*3);m<k;m++)lump(u+swing(s*2.2),y+swing(s*.7),v+swing(s*1.4),s*pick(.8,1.9),s*pick(.45,.8),base-.05,.14)
   }
 }
 // The flat, ragged base that all turrets of one cloud share.
 function foot(x:number,z:number,base:number,R:number,oval:number,turn:number,age:number){
   const cs=Math.cos(turn),sn=Math.sin(turn)
   for(let k=0,m=Math.round(7+R*7);k<m;k++){
     const q=Math.sqrt(rand())*1.02,a=rand()*6.2832,u=Math.cos(a)*q*R,v=Math.sin(a)*q*R*oval,s=R*pick(.20,.42)*(1.15-.45*q)
     firm=age*mix(.6,.05,ease(.35,1,q));body=mix(1,.16,ease(.5,1.02,q))
     lump(x+cs*u-sn*v,base+s*.10+swing(.03),z+sn*u+cs*v,s,s*pick(.40,.62)*(1.1-.4*q),base+swing(.05)+.06*q,.5)
   }
 }
 // A thin smooth hood that a fast riser pushes up ahead of itself (pileus):
 // an arched veil just above the crown, sometimes with a second one inside.
 function hood(x:number,y:number,z:number,r:number){
   const f=firm,b=body;firm=.1;silk=1
   for(let k=0,m=1+(rand()<.4?1:0);k<m;k++){
     body=.17;const w=r*(1.25-.35*k),y0=y+r*.10+k*.13
     // The arch: one flat lens on top, a ring of lower ones around it.
     lump(x,y0,z,w*.62,Math.max(.07,w*.12),y-9,.4)
     for(let i=0;i<16;i++){const a=i*.3927+swing(.1),q=w*pick(.55,.92);body=.12;lump(x+Math.cos(a)*q,y0-q*q/w*.62,z+Math.sin(a)*q,w*.30,Math.max(.065,w*.09),y-9,.4)}
   }
   firm=f;silk=0;body=b
 }
 function cloud(shape:Shape,x:number,z:number,base:number,R:number,tall:number,lean=.16){
   const turn=rand()*6.2832,oval=pick(.5,1),cs=Math.cos(turn),sn=Math.sin(turn);silk=0
   const at=(q:number,a:number)=>{const u=Math.cos(a)*q*R,v=Math.sin(a)*q*R*oval;return [x+cs*u-sn*v,z+sn*u+cs*v]}
   const lx=wx*lean,lz=wz*lean
   let best:number[]|undefined
   if(shape==='heap')return heap(x,z,base,R,tall,lean)
   if(shape==='wreck'){
     // Nothing feeds it any more: loose, see-through heaps that drift apart.
     for(let k=0,m=Math.round(8+R*9);k<m;k++){
       const [a,b]=at(Math.sqrt(rand())*1.15,rand()*6.2832),s=R*pick(.14,.34),y=base+Math.pow(rand(),1.5)*tall,h=y-base
       firm=pick(0,.22);body=pick(.14,.55)
       lump(a+lx*h*2,y,b+lz*h*2,s*pick(1,1.6),s*pick(.5,.9),base-.05,.5)
       if(rand()<.5)lump(a+lx*h*2+swing(s),y+swing(s*.5),b+lz*h*2+swing(s),s*.7,s*.5,base-.05,.2)
     }
     return
   }
   const age=shape==='puff'?pick(.35,.95):shape==='mound'?pick(.55,1):pick(.8,1)
   foot(x,z,base,R*(shape==='chimney'?1.25:shape==='bank'?.8:shape==='puff'?.72:.9),oval,turn,age)
   // Low heaps around the foot, most of them past their best.
   const skirt=(count:number,high:number)=>{for(let k=0;k<count;k++){const [a,b]=at(pick(.45,1.15),rand()*6.2832);column(a,b,base,R*pick(.14,.30),high*pick(.35,1.1),lx+swing(.2),lz+swing(.2),age*pick(.3,1))}}
   // An arm that leaves the trunk halfway and climbs on its own, with sky between.
   const arm=(top:number[],high:number)=>{
     const a=rand()*6.2832,s=high*pick(.18,.45),r=R*pick(.15,.26),g=pick(.22,.62)
     column(top[0]*0+x+lx*s-Math.cos(a)*g*s*.55,z+lz*s-Math.sin(a)*g*s*.55,base,r,s+high*pick(.22,.5),lx+Math.cos(a)*g,lz+Math.sin(a)*g,age*pick(.55,1.05),s)
   }
   if(shape==='puff'){
     for(let k=0,m=2+Math.floor(R*5);k<m;k++){const [a,b]=at(rand()*.62,rand()*6.2832),r=R*pick(.24,.52);firm=age*pick(.6,1.1);body=pick(.6,1);bulb(a,base+r*.4+rand()*rand()*Math.max(0,tall-r*1.5),b,r,base,(a-x)/R,(b-z)/R)}
     if(rand()<.5){const [a,b]=at(pick(.4,.9),rand()*6.2832);bite(a,base+tall*pick(.3,.8),b,R*pick(.2,.4),R*pick(.15,.3))}
   }else if(shape==='mound'){
     const lead=at(rand()*.35,rand()*6.2832)
     for(let k=0,m=Math.round(3+R*2.4);k<m;k++){
       const [a,b]=k?at(Math.pow(rand(),.7)*.85,rand()*6.2832):lead,q=Math.hypot(a-x,b-z)/R
       column(a,b,base,R*pick(.20,.42)*(1.1-.35*q),tall*(k?mix(1,.35,q)*pick(.45,1):1),lx+(a-x)/R*.15,lz+(b-z)/R*.15,age*pick(.5,1.05))
     }
   }else if(shape==='chimney'){
     best=column(x,z,base,R*pick(.44,.62),Math.min(tall,R*3.4),lx*1.4,lz*1.4,age)
     skirt(3+Math.floor(rand()*3),tall*.38)
     if(rand()<.6)arm(best,tall*.8)
   }else if(shape==='bank'){
     // A wall of towers along the wind, each at its own height and age.
     for(let k=0,m=3+Math.round(R*1.4);k<m;k++){
       const t=(k+.5)/m*2-1+swing(.12),a=x+cs*t*R*1.25,b=z+sn*t*R*1.25,high=tall*(k===Math.floor(m*.4)?1:pick(.28,.92))
       const top=column(a+swing(R*.15),b+swing(R*.15),base,R*pick(.20,.36),high,lx,lz,rand()<.75?pick(.8,1.05):pick(.2,.5))
       if(!best||top[1]>best[1])best=top
     }
     skirt(3+Math.round(R*1.5),tall*.4)
   }else{
     // One leader, one or two that nearly match it, arms, and low heaps.
     const [a0,b0]=at(rand()*.25,rand()*6.2832),wideR=shape==='storm'?.40:.40
     if(shape==='tower')tall=Math.min(tall,R*2.7)
     best=column(a0,b0,base,R*pick(wideR,wideR+.14),tall,lx,lz,age)
     const twins=shape==='storm'?7:1+Math.floor(rand()*1.8+R*.3)
     for(let k=0;k<twins;k++){
       const near=rand()<.6,[a,b]=at(near?pick(.25,.5):pick(.5,.85),rand()*6.2832)
       column(a,b,base,R*pick(.24,.42),tall*(shape==='storm'?pick(.62,.98):near?pick(.62,.95):pick(.3,.65)),lx+(a-x)/R*(shape==='storm'?-.02:.10),lz+(b-z)/R*(shape==='storm'?-.02:.10),rand()<.7?pick(.75,1.05):pick(.2,.5))
     }
     // Steep on one side, stepping down in shoulders on the other: older
     // turrets that the wind has carried away from the place that feeds them.
     const away=rand()*6.2832,step=R*pick(.30,.46);let high=tall*pick(.62,.86)
     for(let k=1;k<=3+Math.floor(R)&&high>R*.25;k++){
       const a=away+swing(.45),q=step*k*pick(.85,1.15)
       column(a0+Math.cos(a)*q,b0+Math.sin(a)*q,base,R*pick(.24,.44)*(1-.06*k),high,lx+Math.cos(a)*.08,lz+Math.sin(a)*.08,age*mix(1.05,.45,k/5)*pick(.75,1.1))
       high*=pick(.52,.88)
     }
     for(let k=0,m=Math.floor(rand()*2.6);k<m;k++)arm(best,tall*pick(.6,.95))
     skirt(Math.round(3+R*2),tall*.36)
     // Whole pieces eaten away, so the outline has bays and overhangs.
     for(let k=0,m=2+Math.round(R*.8);k<m;k++){const [a,b]=at(pick(.75,1.1),rand()*6.2832),h=tall*pick(.25,.85),s=R*pick(.16,.34);bite(a+lx*h,base+h,b+lz*h,s*1.2,s*pick(.6,1.1))}
   }
   // The top of a tower that has come loose dissolves downwind.
   if(best&&tall>1.4&&rand()<.45){
     const s=best[3]*pick(.35,.7),h=best[1]+best[3]*pick(-.4,.7),far=best[3]*pick(1.3,2.2)
     for(let k=0;k<9;k++){firm=pick(.05,.35);body=pick(.2,.6);lump(best[0]+wx*far+swing(s*1.5),h+swing(s*.7),best[2]+wz*far+swing(s*1.2),s*pick(.35,.8),s*pick(.25,.55),-9,.3)}
   }
   // Where a head meets stable air it spreads into a soft shelf.
   if(tall>1.5&&rand()<.14){
     const y=base+tall*pick(.35,.6),h=y-base;firm=.12;silk=.55;body=.35
     const to=rand()*6.2832
     for(let k=0;k<9;k++){const q=R*pick(.3,1.1),s=pick(.25,.5)*Math.min(1.2,R),a=swing(.9)+to;body=mix(.30,.07,(q/R-.3));lump(x+lx*h+Math.cos(a)*q,y+swing(.12),z+lz*h+Math.sin(a)*q,s*1.6,Math.max(.09,s*.2),y-.14,.4)}
     silk=0
   }
   if(best&&shape!=='storm'&&tall>2.2&&rand()<.18)hood(best[0],best[1]+best[3]*.7,best[2],best[3]*1.1)
   scraps(x,z,base,R,tall,Math.round(shape==='puff'?1+R*3:3+R*4))
 }
 // A heap: the classic cumulus. Turrets stand shoulder to shoulder on one flat
 // base, highest in the middle, each one a pile of bubbles that ends in a
 // round crown. No necks, no arms: the outline is one mass with scallops.
 // lop: how far the summit stands to one side.
 function heap(x:number,z:number,base:number,R:number,tall:number,lean:number,lop=.25){
   const turn=rand()*6.2832,oval=pick(.62,1),cs=Math.cos(turn),sn=Math.sin(turn),steep=pick(.28,.85),age=pick(.88,1.08);silk=0
   const spot=(q:number,a:number)=>{const u=Math.cos(a)*q*R,v=Math.sin(a)*q*R*oval;return [x+cs*u-sn*v,z+sn*u+cs*v]}
   foot(x,z,base,R*.98,oval,turn,age)
   const peak=rand()*6.2832,[px,pz]=spot(lop*rand(),peak),many=Math.round(6+R*5+tall*1.5)
   // Often a second summit, lower and younger or older, with a saddle between.
   const twin=rand()<.6,[tx,tz]=spot(pick(.45,.75),peak+3.1416+swing(.9)),second=pick(.62,.92)
   for(let i=0;i<many;i++){
     const q=i?Math.pow((i+.3)/many,.62)*.90:0,[a,b]=i?spot(q,peak+i*2.39996+swing(.5)):[px,pz]
     const far=Math.min(1,Math.hypot(a-px,b-pz)/(R*(1+lop))),off2=twin?Math.min(1,Math.hypot(a-tx,b-tz)/(R*.75)):1
     const roof=Math.max(Math.pow(1-far*far,steep+(twin?.45:0)),second*Math.pow(1-off2*off2,steep))
     const high=i?Math.max(R*.22,tall*roof*(rand()<.22?pick(.3,.6):pick(.62,1))):tall
     const r0=Math.min(high*.62,Math.max(R*mix(.46,.20,far)*pick(.8,1.2),high/5.2)),drift=rand()*6.2832
     let y=r0*.5
     for(let k=0;k<14;k++){
       const f=Math.min(1,y/high),last=y+r0*.95>=high,r=r0*mix(1.06,.80,f)*(last?pick(.86,1.02):pick(.82,1.12))
       const off=r0*pick(.05,.30),h=last?Math.max(r*.5,high-r):y
       const u=a+lean*wx*h+(a-px)*.10*f+Math.cos(drift+k*2.2)*off,v=b+lean*wz*h+(b-pz)*.10*f+Math.sin(drift+k*2.2)*off
       firm=age*mix(.45,1.12,ease(.1,.7,h/tall))*pick(.85,1.1);body=mix(.75,1,ease(0,.3,f))
       const l=Math.hypot(a-px,b-pz)||1
       bulb(u,base+h,v,r,base,(a-px)/l*.6*far,(b-pz)/l*.6*far)
       if(last){
         // The crown boils: fresh heads all over its upper half.
         for(let c=0,m=4+Math.floor(rand()*4);c<m;c++){
           const t=rand()*6.2832,e=pick(.05,.98),g=Math.sqrt(1-e*e),s=r*pick(.30,.52)
           firm=age*pick(.95,1.2);head(u+Math.cos(t)*g*r*.72,base+h+e*r*.66,v+Math.sin(t)*g*r*.72,s,base,Math.cos(t)*g,Math.sin(t)*g)
         }
         break
       }
       y+=r*pick(.55,.80)
     }
   }
   // The lee side is older: it goes soft and comes apart.
   for(let k=0,m=Math.round(4+R*4);k<m;k++){
     const a=blow+swing(.9),q=R*pick(.70,1.18),h=tall*pick(.02,.42)*(1.25-q/R*.6),s=R*pick(.10,.22)
     firm=pick(0,.28);body=pick(.12,.5);lump(x+Math.cos(a)*q+wx*lean*h,base+h,z+Math.sin(a)*q+wz*lean*h,s*pick(1,1.7),s*pick(.5,.9),base-.03,.4)
   }
   scraps(x,z,base,R,tall*.6,Math.round(2+R*2))
 }
 // Rain or ice that falls from an upper cloud and dries up on the way down.
 // It lags behind in the slower air below, so every veil is a hooked curtain.
 function trail(x:number,y:number,z:number,wide_:number,drop:number){
   firm=.05;silk=1;const turn=blow+1.57+swing(.5),cx=Math.cos(turn),cz=Math.sin(turn)
   for(let s=0,m=Math.round(4+wide_*9);s<m;s++){
     const o=(s/(m-1)-.5)*2*wide_+swing(.12),len=drop*pick(.35,1.1)*(1-.45*Math.abs(o/wide_))
     let u=x+cx*o,v=z+cz*o
     for(let k=0;k<8;k++){const f=k/7;body=mix(.17,.0,f);lump(u-wx*f*f*len*.75,y-f*len,v-wz*f*f*len*.75,pick(.17,.24)*(1-.35*f),len*.17+.08,-9,.3)}
   }
   silk=0;body=1
 }
 // Smooth plates of cloud, stacked where the air rides over a standing wave.
 function lens(x:number,y:number,z:number,r:number,plates:number){
   const turn=blow+1.57+swing(.25),cx=Math.cos(turn),cz=Math.sin(turn)
   let up=y
   for(let k=0;k<plates;k++){
     const s=r*mix(1,.58,k/Math.max(1,plates-1||1))*pick(.86,1.14),deep=s*pick(.11,.17),ox=swing(r*.10),oz=swing(r*.10)
     // Long across the wind: a row of discs melted into one, thin at both ends.
     for(let j=-4;j<=4;j++){const f=j/4;firm=.55;silk=1;body=mix(1,.35,f*f)*(k%2?.85:1);const w=s*(1-.55*f*f);lump(x+ox+cx*f*s*1.05,up,z+oz+cz*f*s*1.05,w,Math.max(.075,deep*(1-.62*f*f)),-9,.5)}
     // A soft skirt where it is only just cloud.
     firm=.12;body=.20;lump(x+ox+wx*s*.3,up-deep*.2,z+oz+wz*s*.3,s*1.35,Math.max(.07,deep*.35),-9,.4)
     up+=deep*pick(1.25,2.0)+.05
   }
   silk=0;body=1;firm=1
 }
 const some=(...list:[Shape,number][])=>{let r=rand()*list.reduce((a,[,w])=>a+w,0);for(const [s,w] of list){r-=w;if(r<=0)return s}return list[0][0]}
 // Spread points evenly but not in rows.
 function places(count:number,apart:number,zone:(x:number,z:number)=>boolean=()=>true){
   const list:[number,number][]=[]
   for(let tries=0;tries<count*60&&list.length<count;tries++){
     const x=rand()*wide,z=rand()*wide
     if(!zone(x,z))continue
     if(list.every(([a,b])=>{const u=Math.abs(a-x),v=Math.abs(b-z);return Math.hypot(Math.min(u,wide-u),Math.min(v,wide-v))>apart}))list.push([x,z])
   }
   return list
 }
 // The clouds that small puffs gather around, as they do over warm ground.
 const near=(list:[number,number][],reach:number)=>(x:number,z:number)=>list.some(([a,b])=>Math.hypot(a-x,b-z)<reach)
 const beside=(a:number,b:number)=>(_:number,z:number)=>{const d=Math.abs(z-lane.z);return d>a&&d<b}
 const deck=kinds[kind].deck,b=deck.level-.35
 // Storms in stages: young and boiling, full grown, and one that is spent.
 function storms(list:[number,number][],stage:number){
   for(const [x,z] of list){
     const old=stage++%4===3,young=stage%4===0||stage===3,R=pick(2.5,3.1),tall=young?pick(4.6,5.3):5.75
     cloud('storm',x,z,b,R,tall,.10)
     hearts.push([x+.4,b+2.6,z])
     if(young)continue
     // The anvil: ice that hits the ceiling of the weather and spreads into one
     // wide, flat sheet, far downwind and thin at the rim.
     // It is thick where it leaves the trunk and thins out for kilometres.
     const y=b+5.55,L=R*pick(1.75,2.2)
     for(let k=0;k<210;k++){
       const a=rand()*6.2832,q=Math.sqrt(rand()),ragged=1+.22*Math.sin(a*3+x)+.13*Math.sin(a*7+z)
       const u=Math.cos(a)*q*L*1.5*ragged+L*.42,v=Math.sin(a)*q*L*(1-.15*Math.cos(a))*ragged,s=pick(.6,1.3)*(1.15-.5*q)
       const deep=mix(.80,.09,Math.pow(q,.62))*pick(.8,1.15)
       firm=mix(.5,.08,ease(.1,.6,q));silk=mix(.25,1,ease(.15,.65,q));body=mix(1,.12,ease(.35,1,q))
       // The top is level, all the thickness hangs down.
       lump(x+.4+u,y+.42-deep*.82+swing(.03)+.10*(1-q),z+v,s*1.35,deep,y-3,.5)
     }
     // Pouches of sinking ice under the thick part (mamma).
     for(let k=0;k<70;k++){
       const a=rand()*6.2832,q=pick(.25,.72),u=Math.cos(a)*q*L*1.5+L*.42,v=Math.sin(a)*q*L,s=pick(.16,.34)
       firm=.3;silk=.45;body=mix(.8,.3,q);lump(x+.4+u,y+.42-mix(.80,.09,Math.pow(q,.62))*1.75,z+v,s*1.2,s*.8,y-3,.2)
     }
     // The trunk widens into it like the crown of a tree.
     for(let k=0;k<70;k++){const a=rand()*6.2832,f=rand(),q=R*(.42+.80*f*f)*pick(.55,1);firm=old?.2:mix(.8,.4,f);silk=.3*f;body=1
       const u=x+.35+Math.cos(a)*q,v=z+Math.sin(a)*q,s=pick(.36,.62);lump(u,y-1.7+1.6*f,v,s,s*pick(.7,.95),b,.4);knobs(u,y-1.7+1.6*f,v,s,b,Math.cos(a),Math.sin(a),1)}
     // The updraught shoots a little through the ceiling.
     silk=0;firm=old?.3:1;body=1
     for(let k=0;k<(old?2:6);k++)head(x+.5+swing(R*.42),y+pick(.10,.30),z+swing(R*.42),pick(.30,.55),y-1,0,0,0)
     if(!old)hood(x+.5,y+.85,z,R*.40)
   }
 }
 if(spots)for(const p of spots)cloud(p.shape,p.x,p.z,p.base??b,p.R,p.tall)
 else if(kind==='valley'){
   for(const [x,z] of places(8,5,beside(3.1,9)))cloud(some(['heap',4],['tower',2.5],['bank',1]),x,z,b,pick(1.5,2.4),pick(2.1,2.9)+1.9*Math.pow(rand(),2))
   for(const [x,z] of places(24,2.6,beside(2.0,16)))cloud(some(['heap',5],['mound',1],['tower',1.5],['wreck',1.3]),x,z,b,pick(.7,1.6),.6+1.8*Math.pow(rand(),1.5))
   for(const [x,z] of places(34,1.1))cloud(some(['heap',3],['puff',2],['wreck',2]),x,z,b+.1,pick(.3,.8),pick(.4,1.1))
 }else if(kind==='towers'){
   for(const [x,z] of places(8,6,beside(4.1,16)))cloud(some(['tower',5],['heap',4],['bank',1]),x,z,b,pick(1.7,2.9),2.8+3.4*Math.pow(rand(),.9),.12)
   for(const [x,z] of places(24,2.2))cloud(some(['heap',5],['mound',1],['tower',1],['wreck',2]),x,z,b,pick(.6,1.5),.5+1.9*Math.pow(rand(),2.2))
   for(const [x,z] of places(46,1.))cloud(some(['puff',3],['wreck',2]),x,z,b+.05,pick(.3,.7),pick(.4,.9))
 }else if(kind==='fair'){
   const hearts=places(34,3.0)
   for(const [x,z] of hearts)cloud(some(['heap',8],['tower',1.5],['wreck',.6]),x,z,.95+swing(.06),pick(.8,1.6),.9+1.9*Math.pow(rand(),1.2),.2)
   for(const [x,z] of places(140,.8,near(hearts,3.2)))cloud(some(['heap',4],['puff',3],['wreck',1.5]),x,z,.95+swing(.06),pick(.25,.65),pick(.35,.95))
 }else if(kind==='layers'){
   // Some reach the upper deck, others stop halfway and spread.
   for(const [x,z] of places(10,5.2,beside(3.4,16)))cloud(some(['tower',3],['heap',2.5]),x,z,b-.1,pick(1.2,2.3),1.9+3.6*Math.pow(rand(),1.1),.18)
   for(const [x,z] of places(9,4,beside(2.6,16))){firm=.2;silk=.75;const y=pick(2.9,4.6);for(let k=0;k<16;k++){const q=Math.sqrt(rand()),a=rand()*6.2832,s=pick(.35,.8);body=mix(.6,.12,q);lump(x+Math.cos(a)*q*2.3,y+swing(.05),z+Math.sin(a)*q*1.3,s*1.4,pick(.07,.13),-9,.4)}silk=0}
   for(const [x,z] of places(16,3))cloud(some(['heap',3],['wreck',2]),x,z,b,pick(.6,1.3),pick(.6,1.3))
 }else if(kind==='between'){
   for(const [x,z] of places(7,6,beside(3.6,16)))cloud(some(['tower',3],['heap',3]),x,z,b-.2,pick(1.4,2.4),pick(2.4,4.9),.14)
   for(const [x,z] of places(16,3))cloud(some(['heap',4],['wreck',1]),x,z,b,pick(.8,1.6),pick(.7,1.5))
   for(const [x,z] of places(11,3.8,beside(7.5,16)))trail(x,6.42,z,pick(.7,1.8),pick(1.0,2.6))
 }else if(kind==='streets'){
   // Ten rows per block, along x. The house flies over the clear lane between two.
   for(let row=0;row<10;row++){
     let x=rand()*2;const z0=16+(row-4.5)*3.2+swing(.25)
     // Along a street the clouds grow, merge and thin out again.
     const beat=1+Math.floor(rand()*2.99),shift=rand()*6.28,strong=pick(.7,1.15)
     while(x<wide){
       const ripe=.5+.5*Math.sin(x/wide*6.2832*beat+shift),R=(pick(.30,.50)+.52*ripe*rand())*strong
       const z=z0+Math.sin(x/wide*6.2832*2+row*1.7)*.22+swing(.16)
       cloud(some(['heap',6],['puff',2],['wreck',.6]),x,z,.95+swing(.04),R,R*pick(.75,1.2)+1.1*ripe*Math.pow(rand(),2.2),.18)
       if(rand()<.35)cloud('puff',x+swing(.5),z+swing(.6),.95+swing(.05),pick(.14,.28),pick(.16,.34))
       x+=R*pick(1.0,1.5)+(rand()<.10+.22*(1-ripe)?pick(.7,2.2):0)
     }
   }
 }else if(kind==='honeycomb'){
   for(const [x,z] of places(9,5,beside(2.6,16)))cloud('heap',x,z,b-.05,pick(.8,1.5),pick(.8,1.9))
   for(const [x,z] of places(20,2))cloud(some(['puff',2],['wreck',1]),x,z,b+.1,pick(.3,.6),pick(.35,.7))
 }else if(kind==='lenses'){
   for(const [x,z] of places(9,6.4,beside(4.2,16)))lens(x,pick(3.0,5.1),z,pick(1.5,2.9),2+Math.floor(rand()*4))
   for(const [x,z] of places(9,4.6,beside(3.0,16)))lens(x,pick(2.5,6.4),z,pick(.7,1.5),1+Math.floor(rand()*2))
   // High ones may lie right over the house.
   for(const [x,z] of places(4,7))lens(x,pick(6.6,7.1),z,pick(1.4,2.4),1+Math.floor(rand()*2))
   for(const [x,z] of places(8,5,beside(3,16)))cloud('mound',x,z,b,pick(.8,1.5),pick(.6,1.1))
 }else if(kind==='veil'){
   for(const [x,z] of places(18,4))cloud(some(['heap',6],['puff',1]),x,z,b,pick(.8,1.7),.8+1.6*Math.pow(rand(),1.5),.2)
   for(const [x,z] of places(40,1.3))cloud(some(['puff',3],['wreck',2]),x,z,b+.05,pick(.25,.6),pick(.3,.8))
 }else if(kind==='waves'){
   for(const [x,z] of places(5,7,beside(4,16)))cloud(some(['tower',2],['heap',3]),x,z,b-.2,pick(1.4,2.2),pick(1.8,3.6),.2)
   for(const [x,z] of places(8,4.6,beside(7.5,16)))trail(x,6.1,z,pick(.6,1.4),pick(1.0,2.2))
 }else if(kind==='horizon'){
   for(const [x,z] of places(26,2.6,beside(0,9)))cloud(some(['heap',4],['puff',1],['wreck',1.5]),x,z,b,pick(.4,1),pick(.4,1.1))
   storms(places(2,14,beside(12,15)),1)
   for(const [x,z] of places(14,2.6,beside(9.5,16)))cloud(some(['heap',4],['tower',1.5]),x,z,b,pick(1,2),pick(1.2,3.6))
 }else if(kind==='fleece'){
   for(const [x,z] of places(4,8,beside(5,16)))cloud(some(['tower',1],['mound',1]),x,z,b-.4,pick(.9,1.5),pick(1.2,2.1))
 }else if(kind==='carpet'){
   for(const [x,z] of places(4,7,beside(6,16)))cloud('heap',x,z,b-.2,pick(1.3,2.1),pick(1.2,2.7))
   for(const [x,z] of places(12,3.5,beside(2.5,16)))cloud('mound',x,z,b-.1,pick(.9,1.9),pick(.5,.85))
 }else{
   storms(places(4,10.5,beside(6.0,16)),0)
   for(const [x,z] of places(26,2.4))cloud(some(['heap',5],['tower',1.5],['wreck',2]),x,z,b,pick(.9,1.8),pick(1.0,3.1))
   for(const [x,z] of places(50,1))cloud(some(['puff',2],['wreck',2],['mound',1]),x,z,b,pick(.3,.7),pick(.4,1.1))
 }
 const upper=spots?undefined:kinds[kind].upper
 if(upper)top=Math.max(top,upper.level+upper.thick+.25)
 return {even:kinds[kind].even,lumps:data.subarray(0,n*STRIDE),count:n,deck,upper,low,top,hearts}
}
