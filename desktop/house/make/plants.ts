// The plants of the garden, grown from a few rules each. z is up here, as in the station's own shapes.
// Every plant comes in three levels: for close by, for a few metres away, and for far and for shadows.
// uv: first 0 to 2 across a leaf with the middle vein at 1, then 0 to 1 along it (1 to 2 for petals).
import * as T from 'three'
import type {Shape} from './station'
type V=T.Vector3
const v3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),tau=Math.PI*2
class Grow{
  pos:number[]=[];nor:number[]=[];uv:number[]=[];skin:string[]=[];levels:number[][]=[];ix:number[]=[];s=1
  constructor(public seed:number){}
  r=()=>{this.s=(Math.imul(this.s,1664525)+1013904223)>>>0;return this.s/4294967296}
  between=(a:number,b:number)=>a+(b-a)*this.r()
  private put(p:V,n:V,u:number,v:number,skin:string){this.pos.push(p.x,p.y,p.z);this.nor.push(n.x,n.y,n.z);this.uv.push(u,v);this.skin.push(skin);return this.pos.length/3-1}
  // A sheet of points; its normals come from the points themselves.
  sheet(rows:V[][],uv:(i:number,j:number)=>[number,number],skin:string){
    const R=rows.length,C=rows[0].length,base=this.pos.length/3
    for(let i=0;i<R;i++)for(let j=0;j<C;j++){
      const a=rows[Math.min(R-1,i+1)][j].clone().sub(rows[Math.max(0,i-1)][j]),b=rows[i][Math.min(C-1,j+1)].clone().sub(rows[i][Math.max(0,j-1)])
      if(a.lengthSq()<1e-12)a.copy(rows[Math.min(R-1,i+1)][C>>1]).sub(rows[Math.max(0,i-1)][C>>1]);if(b.lengthSq()<1e-12){const k=i?i-1:1;b.copy(rows[k][Math.min(C-1,j+1)]).sub(rows[k][Math.max(0,j-1)])}
      const n=b.cross(a).normalize();this.put(rows[i][j],n.lengthSq()>.5?n:v3(0,0,1),...uv(i,j),skin)}
    for(let i=0;i<R-1;i++)for(let j=0;j<C-1;j++){const k=base+i*C+j;this.ix.push(k,k+1,k+C,k+1,k+C+1,k+C)}
  }
  // The line a leaf or stem follows: it sets out with a slope and bends down more and more.
  spine(from:V,yaw:number,pitch:number,length:number,droop:number,n:number,twist=0){
    const out:{p:V;t:V}[]=[],p=from.clone();for(let i=0;i<=n;i++){const u=i/n,a=pitch-droop*u*u,y=yaw+twist*u,t=v3(Math.cos(a)*Math.cos(y),Math.cos(a)*Math.sin(y),Math.sin(a));if(i)p.addScaledVector(t,length/n);out.push({p:p.clone(),t})}return out
  }
  blade(from:V,yaw:number,pitch:number,length:number,width:number,o:{droop:number;shape:(u:number)=>number;fold?:number;roll?:number;wave?:number;waves?:number;twist?:number;nu:number;nv:number;skin:string;petal?:boolean;curl?:number}){
    // Closer steps where a leaf begins and ends, for a round tip.
    const fine=this.spine(from,yaw,pitch,length,o.droop,o.nu*4,o.twist),where=Array.from({length:o.nu+1},(_,i)=>o.nu<3?i/o.nu:.45*i/o.nu+.55*(.5-.5*Math.cos(Math.PI*i/o.nu))),line=where.map(u=>{const q=u*o.nu*4,a=Math.min(o.nu*4-1,Math.floor(q));return {p:fine[a].p.clone().lerp(fine[a+1].p,q-a),t:fine[a].t}}),rows:V[][]=[],phase=this.r()*tau
    line.forEach(({p,t},i)=>{
      const u=where[i],s=v3(-Math.sin(yaw),Math.cos(yaw),0).applyAxisAngle(t,o.roll??0),n=s.clone().cross(t).negate(),w=width*o.shape(u),row:V[]=[]
      for(let j=0;j<=o.nv;j++){const x=(j/o.nv*2-1),a=Math.abs(x),lift=(o.fold??.2)*a-(o.curl??0)*a*a+(o.wave??0)*a*Math.sin(u*tau*(o.waves??2)+phase+(x>0?1.3:0));row.push(p.clone().addScaledVector(s,x*w).addScaledVector(n,lift*w))}
      rows.push(row)})
    this.sheet(rows,(i,j)=>[j/o.nv*2,(o.petal?1:0)+where[i]],o.skin);return line
  }
  stem(points:V[],r0:number,r1:number,sides:number,skin='Garden stem'){
    const rows:V[][]=points.map((p,i)=>{const t=(points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)])).normalize(),a=(Math.abs(t.z)>.8?v3(1,0,0):v3(0,0,1)).cross(t).normalize(),b=t.clone().cross(a),r=r0+(r1-r0)*i/(points.length-1);return Array.from({length:sides+1},(_,k)=>{const w=-k/sides*tau;return p.clone().addScaledVector(a,Math.cos(w)*r).addScaledVector(b,Math.sin(w)*r)})})
    this.sheet(rows,(i,j)=>[j/sides*2,i/(points.length-1)],skin)
  }
  // Runs the same rules once for every level, with the same dice.
  levelsOf(make:(level:number)=>void){for(let l=0;l<3;l++){this.s=this.seed;this.ix=[];make(l);this.levels.push(this.ix)}return this}
  shape(name:string):Shape{
    const box=[9,9,9,-9,-9,-9];this.pos.forEach((x,i)=>{box[i%3]=Math.min(box[i%3],x);box[i%3+3]=Math.max(box[i%3+3],x)})
    return {name,glass:false,pos:Float32Array.from(this.pos),nor:Float32Array.from(this.nor),uv:Float32Array.from(this.uv),skin:this.skin,levels:this.levels.map(l=>Uint32Array.from(l)),copies:[],box}
  }
}
const heart=(u:number)=>Math.min(1,(1-(1-Math.min(1,u/.30))**2.2))*(1-Math.max(0,(u-.28)/.72)**1.7)*1.02+.001
const lance=(u:number)=>Math.sin(Math.PI*Math.min(1,u*.97+.03)**.72)**.85+.001
const paddle=(u:number)=>Math.min(1,(u/.24))**.85*Math.sqrt(Math.max(0,1-Math.max(0,(u-.50)/.50)**2.2))+.001
const egg=(u:number)=>Math.sin(Math.PI*u**1.35)**.62*.98+.001
const strap=(u:number)=>Math.min(1,.55+u*2)*(1-u**3.2)+.001
// Swiss cheese plant: wide leaves, cut in fingers from the rim.
function cheese(seed:number){
  const g=new Grow(seed);return g.levelsOf(l=>{
    const n=9;for(let k=0;k<n;k++){
      const yaw=k*2.39996+g.between(-.3,.3),high=.22+.42*(k/n)+g.between(0,.12),out=g.between(.10,.24)+.18*(1-k/n),top=v3(Math.cos(yaw)*out,Math.sin(yaw)*out,high),size=g.between(.24,.37)
      g.stem(l===2?[v3(0,0,0),top]:[v3(0,0,0),v3(Math.cos(yaw)*out*.28,Math.sin(yaw)*out*.28,high*.62),top],.008,.0055,l?3:5)
      const droop=g.between(.6,1.0),pitch=g.between(-.15,.25),roll=g.between(-.25,.25),line=g.spine(top,yaw,pitch,size,droop,12),wide=size*.50,at=(u:number)=>{const x=Math.min(1,Math.max(0,u))*12,i=Math.min(11,Math.floor(x)),f=x-i;return {p:line[i].p.clone().lerp(line[i+1].p,f),t:line[i].t}}
      const spot=(u:number,x:number)=>{const {p,t}=at(u),s=v3(-Math.sin(yaw),Math.cos(yaw),0).applyAxisAngle(t,roll),n=s.clone().cross(t).negate(),a=Math.abs(x);return p.addScaledVector(s,x*wide).addScaledVector(n,(.34*a-.42*a*a)*wide).addScaledVector(t,-.06*size*Math.sin(Math.min(1,u*5)*Math.PI)*a)}
      const fingers=l===2?3:6,steps=l===0?4:l===1?3:2,cuts=l===0?3:2
      for(const side of [-1,1])for(let f=0;f<fingers;f++){
        const a=f/fingers,b=(f+1)/fingers,rows:V[][]=[],uv:[number,number][][]=[]
        for(let i=0;i<=steps;i++){const x=i/steps,gap=l===2?0:Math.max(0,x-.38)*.52,row:V[]=[],q:[number,number][]=[];for(let j=0;j<=cuts;j++){const w=j/cuts,lo=a+(b-a)*gap*.5,hi=b-(b-a)*gap*.5,u0=lo+(hi-lo)*w,tip=1-(1-4*(w-.5)**2)*.0,u=Math.min(1,u0*.80+.22*x*(1-u0*.45)),X=x*heart(u0*.93+.035)*(i===steps?1-.16*(4*(w-.5)**2)*tip:1);row.push(spot(u,side*X));q.push([1+side*x,u])}if(side>0){row.reverse();q.reverse()}rows.push(row);uv.push(q)}
        g.sheet(rows.map(r=>r.slice().reverse()),(i,j)=>uv[i][cuts-j],'Garden monstera')
      }
    }
  }).shape('Monstera '+seed)
}
// Bird of paradise: long stems with paddles that arch outward.
function paradise(seed:number){
  const g=new Grow(seed);return g.levelsOf(l=>{for(let k=0;k<8;k++){const yaw=k*2.39996+g.between(-.3,.3),lean=g.between(1.05,1.42)-.05*k,long=g.between(.42,.82),line=g.spine(v3(),yaw,lean,long,.18,l===2?1:4);g.stem(line.map(q=>q.p),.013,.007,l?3:5);const end=line.at(-1)!;g.blade(end.p,yaw,lean-.12,g.between(.48,.72),g.between(.085,.125),{droop:g.between(.9,1.5),shape:paddle,fold:.62,roll:g.between(-.5,.5),wave:.10,waves:3,nu:l===0?16:l===1?9:5,nv:l===0?6:l===1?4:2,skin:'Garden paradise'})}}).shape('Paradise '+seed)
}
function fern(seed:number){
  const g=new Grow(seed);return g.levelsOf(l=>{const n=15;for(let k=0;k<n;k++){
    const yaw=k*2.39996+g.between(-.2,.2),pitch=g.between(.75,1.25)-.35*(1-k/n),long=g.between(.36,.56),line=g.spine(v3(0,0,.01),yaw,pitch,long,g.between(1.3,1.9),16,g.between(-.25,.25));if(l<2)g.stem(line.filter((_,i)=>i%(l?4:2)===0).map(q=>q.p),.0032,.0012,3)
    const pairs=l===0?21:l===1?13:8,roll=g.between(-.25,.25);for(let i=0;i<pairs;i++)for(const s of [-1,1]){const u=.10+.89*(i+.25*(s>0?1:0))/pairs,x=u*16,a=Math.min(15,Math.floor(x)),p=line[a].p.clone().lerp(line[a+1].p,x-a),t=line[a].t,size=long*.235*Math.sin(Math.PI*(u*.86+.13))**.8,side=v3(-Math.sin(yaw),Math.cos(yaw),0).applyAxisAngle(t,roll).multiplyScalar(s),way=side.addScaledVector(t,.42).normalize()
      const wide=long*.021*(21/pairs)**.9;g.blade(p,Math.atan2(way.y,way.x),Math.asin(Math.max(-1,Math.min(1,way.z)))+.12,size,wide,{droop:.55,shape:lance,fold:.25,nu:l===0?4:l===1?2:1,nv:l===0?2:1,skin:'Garden fern'})}
  }}).shape('Fern '+seed)
}
function grass(seed:number){
  const g=new Grow(seed);return g.levelsOf(l=>{const n=l===0?84:l===1?50:22;for(let k=0;k<n;k++){const yaw=g.r()*tau,r=Math.sqrt(g.r())*.09,long=g.between(.34,.62);g.blade(v3(Math.cos(yaw)*r,Math.sin(yaw)*r,0),yaw+g.between(-.6,.6),g.between(1.0,1.5),long,.0052*(l===0?1:l===1?1.5:2.6),{droop:g.between(1.0,2.3),shape:strap,fold:.5,twist:g.between(-.5,.5),nu:l===0?8:l===1?5:3,nv:l===0?2:1,skin:'Garden grass'})}}).shape('Lily grass '+seed)
}
// Low cushions of small round leaves: between everything else, so that no bare earth shows.
function cushion(seed:number){
  const g=new Grow(seed);return g.levelsOf(l=>{const n=l===0?95:l===1?60:26,big=l===0?1:l===1?1.22:1.8;for(let k=0;k<n;k++){const a=k*2.39996,r=.25*Math.sqrt((k+.5)/n),x=Math.cos(a)*r+g.between(-.015,.015),y=Math.sin(a)*r+g.between(-.015,.015),z=.03+.085*(1-(r/.27)**2)+g.between(0,.035),yaw=a+g.between(-1,1),size=g.between(.030,.052)*big;g.blade(v3(x-Math.cos(yaw)*size*.4,y-Math.sin(yaw)*size*.4,z),yaw,g.between(-.05,.55),size,size*.46,{droop:.7,shape:egg,fold:.28,curl:.2,nu:l===0?5:l===1?3:2,nv:2,skin:'Garden cushion'})}}).shape('Cushion '+seed)
}
// Flowers on thin stems over a tuft of leaves.
function flowers(seed:number,petal:string){
  const g=new Grow(seed);return g.levelsOf(l=>{
    for(let k=0;k<14;k++){const yaw=k*2.39996+g.r();g.blade(v3(Math.cos(yaw)*.02,Math.sin(yaw)*.02,0),yaw,g.between(.5,1.2),g.between(.16,.28),.022,{droop:1.1,shape:lance,fold:.35,nu:l===0?6:l===1?4:2,nv:2,skin:'Garden cushion'})}
    for(let k=0;k<9;k++){const yaw=g.r()*tau,line=g.spine(v3(0,0,0),yaw,g.between(1.15,1.5),g.between(.26,.44),g.between(.1,.5),l===2?1:3);g.stem(line.map(q=>q.p),.0032,.0022,3)
      const top=line.at(-1)!.p,turn=g.r()*tau,size=g.between(.034,.050),n=6,tilt=g.between(.25,.75)
      for(const ring of l===2?[0]:[0,1])for(let i=0;i<n;i++)g.blade(top.clone().add(v3(0,0,ring*.006)),turn+(i+ring*.5)/n*tau,tilt+ring*.38,size*(1-ring*.22),size*.36*(l===2?1.5:1),{droop:.9,shape:egg,fold:.5,curl:.1,nu:l===0?4:2,nv:l===0?2:1,skin:petal,petal:true})}
  }).shape('Flowers '+seed)
}
// Drapes over the rim of the hull: out of the earth, across the top, round the edge and then straight down, just clear of it.
// y is outward, measured from `rim` before the outer side; z is up from the top of the rim.
export const rim=.165
const over:[number,number][]=[[-.10,-.06],[-.03,.012],[.05,.026],[.115,.024],[.165,.004],[.198,-.045],[.207,-.11]]
function trail(seed:number,long:number){
  const g=new Grow(seed);return g.levelsOf(l=>{for(let k=0;k<5;k++){
    const x=g.between(-.13,.13),size=long*g.between(.45,1),wind=g.r()*tau,n=12,line=over.map(([y,z],i)=>v3(x+.012*Math.sin(i*1.3+wind),y,z))
    for(let i=1;i<=n;i++){const u=i/n;line.push(v3(x+.030*Math.sin(u*6+wind)*Math.min(1,u*3),.207+.010*(1+Math.sin(u*7+wind))*Math.min(1,u*4),-.11-u*size))}
    g.stem(line.filter((_,i)=>i%(l===2?3:l===1?2:1)===0||i===line.length-1),l===2?.0042:.0030,.0014,3)
    const reach=[0];for(let i=1;i<line.length;i++)reach.push(reach[i-1]+line[i].distanceTo(line[i-1]));const all=reach.at(-1)!,many=Math.round(all*(l===0?34:l===1?28:19))
    for(let i=0;i<many;i++){
      const d=.10+(all-.10)*(i+.5)/many,a=Math.min(line.length-2,Math.max(0,reach.findIndex(q=>q>d)-1)),p=line[a].clone().lerp(line[a+1],(d-reach[a])/(reach[a+1]-reach[a])),s=i%2?1:-1,top=a<4,w=g.between(.042,.066)*(1-.40*i/many)*(l===2?1.45:1)
      // On top of the rim the leaves lie and look up; on the way down they turn outward.
      g.blade(p.add(v3(0,0,top?.006:0)),Math.PI/2+s*g.between(.05,top?1.5:1.25),top?g.between(.15,.6):g.between(-.35,.45),w*1.25,w*.56,{droop:top?.5:1.0,shape:heart,fold:.3,curl:.35,nu:l===0?6:l===1?4:2,nv:l===0?4:2,skin:'Garden vine'})
    }
  }}).shape('Trail '+seed)
}
// One twig of an olive tree: narrow leaves in pairs. Trees are hundreds of these.
function twig(seed:number){
  const g=new Grow(seed);return g.levelsOf(l=>{const line=g.spine(v3(),0,Math.PI/2-.08,.25,.35,8,1.2);if(l<2)g.stem(line.filter((_,i)=>i%(l?4:2)===0).map(q=>q.p),.0026,.0010,3,'Garden twig');const pairs=l===0?11:l===1?9:5,big=l===0?1:l===1?1.25:2.5
    for(let i=0;i<pairs;i++)for(const s of [0,1]){const u=.08+.92*(i+.5)/pairs,q=u*8,a=Math.min(7,Math.floor(q)),p=line[a].p.clone().lerp(line[a+1].p,q-a),yaw=i*1.72+s*Math.PI+g.between(-.35,.35);g.blade(p,yaw,g.between(.30,.95),g.between(.050,.072)*(l===2?1.3:1),.0066*big,{droop:g.between(0,.7),shape:lance,fold:.35,roll:g.between(-.6,.6),nu:l===0?4:l===1?2:1,nv:l===0?2:1,skin:'Garden olive'})}}).shape('Olive twig '+seed)
}
// A leaf of the fiddle-leaf fig, large and glossy.
function fig(seed:number){const g=new Grow(seed);return g.levelsOf(l=>{g.blade(v3(0,0,0),0,.30,.31,.108,{droop:.95,shape:u=>(.60+.75*u-.35*Math.sin(u*Math.PI))*Math.sin(Math.PI*Math.min(1,u*.965+.035)**.95)**.55*.95+.001,fold:.35,curl:.25,wave:.16,waves:2.5,nu:l===0?14:l===1?8:4,nv:l===0?6:l===1?4:2,skin:'Garden fig'})}).shape('Fig leaf '+seed)}
export const garden:Record<string,Shape[]>={
  monstera:[cheese(11),cheese(29)],paradise:[paradise(5),paradise(47)],fern:[fern(3),fern(17)],grass:[grass(7),grass(23)],cushion:[cushion(13),cushion(31)],
  rose:[flowers(19,'Garden petal rose')],white:[flowers(37,'Garden petal white')],violet:[flowers(53,'Garden petal violet')],trail:[trail(41,.75),trail(61,1.15)],twig:[twig(2),twig(9)],fig:[fig(4),fig(8)],
}
