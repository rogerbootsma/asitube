import * as T from 'three'
import {later,pattern} from '../later'

// Astronaut photographs show one long ribbon, not scattered patches: a few
// bright strands running side by side inside a soft glow, folding back on
// itself in places. The tile stores that ribbon. It spans a quarter of the
// auroral oval by 1,100 km across it.
// R strands, G rays along them, B the glow around them, A slow brightening.
const curtain=pattern('curtain',()=>{
  const wide=1024,tall=512,area=wide*tall,data=new Uint8ClampedArray(area*4)
  let seed=41077
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function noise(nx:number,ny:number,amp:number,out=new Float32Array(area)){
    const grid=Float32Array.from({length:nx*(ny+1)},rand)
    const fade=(f:number)=>f*f*f*(f*(f*6-15)+10)
    const lo=new Int32Array(wide),hi=new Int32Array(wide),mix=new Float32Array(wide)
    for(let x=0;x<wide;x++){const a=x*nx/wide,p=Math.floor(a);lo[x]=p;hi[x]=(p+1)%nx;mix[x]=fade(a-p)}
    for(let y=0,i=0;y<tall;y++){
      const b=y*ny/tall,j=Math.floor(b),v=fade(b-j),r0=j*nx,r1=Math.min(ny,j+1)*nx
      for(let x=0;x<wide;x++,i++){
        const p=lo[x],q=hi[x],u=mix[x]
        out[i]+=amp*((grid[r0+p]*(1-u)+grid[r0+q]*u)*(1-v)+(grid[r1+p]*(1-u)+grid[r1+q]*u)*v-.5)
      }
    }
    return out
  }
  // Height above the ribbon's centre line, in tiles. Bending it with noise
  // that also varies across the ribbon is what makes real folds.
  const field=noise(3,2,.42)
  noise(6,4,.30,field);noise(13,8,.105,field);noise(31,17,.030,field)
  for(let y=0,i=0;y<tall;y++)for(let x=0;x<wide;x++,i++)field[i]+=y/tall-.5
  const weave=noise(9,3,1),lace=noise(26,5,1),rays=noise(420,6,.65,noise(170,5,.6)),slow=noise(7,3,1,noise(17,4,.5))
  const kmX=4.5,kmY=2.15
  for(let y=0,i=0;y<tall;y++)for(let x=0;x<wide;x++,i++){
    const row=y*wide
    const dx=(field[row+(x+1)%wide]-field[row+(x+wide-1)%wide])/(2*kmX)
    const dy=(field[Math.min(tall-1,y+1)*wide+x]-field[Math.max(0,y-1)*wide+x])/(2*kmY)
    // Distance in kilometres is the field over its slope, so a strand keeps
    // its width through every fold.
    const slope=Math.sqrt(dx*dx+dy*dy)+.00022,d=field[i]/slope
    let strand=0
    // Most of the tile is empty sky, far from any strand.
    if(d>-60&&d<90)for(let k=0;k<5;k++){
      // Strands drift apart, cross and fade as they run along.
      const offset=(k-1.6)*13+16*weave[i]*Math.sin(k*2.1+1)+9*lace[i]*Math.cos(k*3.7)
      const w=k===1?5.2:3.6+k*.5,e=(d-offset)/w
      if(e>3||e<-3)continue
      const gain=(k===1?1:.62)*Math.max(0,Math.min(1,.55+1.5*(k===1?slow[i]*.4+.3:lace[i]*Math.cos(k*5.1)+weave[i]*Math.sin(k*2.9))))
      strand=Math.max(strand,gain*Math.exp(-e*e))
    }
    // A fainter companion arc runs parallel on the poleward side.
    const far=(d+150+40*weave[i])/9
    if(far>-3&&far<3)strand=Math.max(strand,.34*Math.exp(-far*far)*Math.max(0,.6+slow[i]))
    data[i*4]=255*strand
    data[i*4+1]=255*Math.max(0,Math.min(1,.5+1.35*rays[i]))
    const near=Math.exp(-Math.abs(d)/110)
    data[i*4+2]=255*(.80*near*near*near+.20*near)
    data[i*4+3]=255*Math.max(0,Math.min(1,.55+1.1*slow[i]))
  }
  return new Uint8Array(data.buffer)
})
export function curtainTile(){
  const t=later(curtain,1024,512)
  t.wrapS=T.RepeatWrapping
  t.minFilter=T.LinearMipmapLinearFilter
  t.magFilter=T.LinearFilter
  // Long stretched footprints are the point here: see the note on steps.
  t.anisotropy=16
  t.generateMipmaps=true
  return t
}

// The oval circles the magnetic pole, not the geographic one. Storms push it
// towards the equator. Height sets the colour. Oxygen glows green from about
// 100 km, brightest near 110, then red from 200 km to beyond 400. Where the
// tops are still in sunlight, nitrogen turns them violet.
export const auroraField=`
uniform sampler2D curtain;
uniform vec2 aurora;
vec3 poleM,sideM,acrossM;
void magneticFrame(){
  // Geomagnetic dipole pole, 80.7 N 72.7 W, in the orbital frame.
  float dl=-1.26885-region.x,cp=cos(1.40848),sp=sin(1.40848),cr=cos(region.y),sr=sin(region.y);
  poleM=trueE*(cp*sin(dl))+trueN*(cr*sp-sr*cp*cos(dl))+up*(sr*sp+cr*cp*cos(dl));
  sideM=normalize(cross(poleM,up));
  acrossM=cross(sideM,poleM);
}
float ovalAngle(){return radians(21.5+14.5*aurora.x*sqrt(aurora.x));}
// x runs along the oval in quarter turns, y across it in 1,100 km tiles.
vec2 ovalPlace(vec3 n){
  return vec2(atan(dot(n,sideM),dot(n,acrossM))*.63662,(acos(clamp(dot(n,poleM),-1.,1.))-ovalAngle())*5.88);
}
float darkness(vec3 n){return 1.-smoothstep(-.17,-.035,dot(n,sun));}
// Slow waves travel along the ribbon. Whole turns, so the oval closes.
vec2 flow(vec2 q){
  float t=aurora.y;
  return vec2(q.x+t*.0008,q.y+.5
    +.050*sin(q.x*3.14159+t*.031)+.030*sin(q.x*9.42478-t*.083)
    +.0085*sin(q.x*28.27433+t*.27));
}
// Half of the ray's path through the glowing layer, from its lowest point
// outwards. Steps bunch up at the bright hem, and the same rule covers rays
// that hit the ground and rays that skim past the limb, so no edge shows.
vec3 curtains(vec3 d,float b,float disc,float side){
  vec3 total=vec3(0.);
  const float inner=1.+95./6371.,outer=1.+520./6371.;
  float far=disc+outer*outer;
  if(far<=0.)return total;
  float s0=sqrt(max(0.,disc+inner*inner)),s1=sqrt(far),t=aurora.y;
  // Inside the lights the ray starts at the window, also when looking up.
  if(side>0.)s0=max(s0,-b);
  // A low orbit sits inside the red layer. Start at the window, not behind it.
  if(side<0.)s1=min(s1,b);
  if(s1<=s0)return total;
  // With the ship among the lights, the near end needs fine steps as well.
  float amid=side<0.?1.-smoothstep(1.020,1.050,R):0.;
  vec2 last=vec2(0.);
  for(int i=0;i<16;i++){
    float x=(float(i)+.5)/16.,bunch=mix(x*x*(.45+.55*x),x*x*(3.-2.*x),amid);
    float s=s0+(s1-s0)*bunch,r=sqrt(max(1.,s*s-disc)),h=(r-1.)*6371.;
    vec3 n=(R*up+(b+side*s)*d)/r;
    vec2 q=ovalPlace(n);
    // The curtain extends straight up, so a slanted ray crosses its plan
    // view. Filtering along that crossing stands in for many more steps.
    vec2 along=q-last;
    along.x-=4.*floor(along.x*.25+.5);
    if(i==0)along=vec2(.003,0.);
    last=q;
    float dark=darkness(n);
    if(dark<=0.||abs(q.y)>.86)continue;
    float path=(s1-s0)*mix(.90*x+1.65*x*x,6.*x*(1.-x),amid)/16.*6371./62.;
    vec2 uv=flow(q);
    if(h<250.){
      // Bounded, because the ground footprint is infinite on the horizon.
      vec2 grain=clamp(gradP[1],-.004,.004)*vec2(.6,3.);
      vec4 c=textureGrad(curtain,uv,along,grain);
      float ray=textureGrad(curtain,vec2(uv.x+t*.0032,uv.y*.5+.2),along*vec2(1.,.5),grain).g;
      // Calm stretches are smooth. Active ones break into bright rays.
      float lively=smoothstep(.45,.85,c.a);
      float comb=mix(.80,.30+1.7*ray*ray,.35+.65*lively);
      float sheet=c.r*(.62+1.15*c.a)*comb+.105*c.b*(.5+.8*c.a);
      float reach=mix(17.,20.+58.*ray*ray,.3+.7*lively);
      float green=smoothstep(95.,107.,h)*(.75*exp(-max(0.,h-112.)/reach)+.85*exp(-abs(h-110.)/9.));
      float hem=exp(-sq((h-98.)/5.))*aurora.x*aurora.x*smoothstep(.4,.9,c.r)*lively;
      total+=(vec3(.20,1.,.42)*green*(.70+1.0*aurora.x)+vec3(1.,.30,.80)*.7*hem)*sheet*dark*path;
    }
    if(h>150.){
      // Red light lasts about a minute before it leaves the atom, so the wind
      // smears it out. It stays smooth however sharp the green is below.
      float broad=exp(-sq((q.y-.10)/(.20+.08*aurora.x)));
      vec4 soft=textureLod(curtain,vec2(uv.x,.5),3.2);
      float pillar=textureLod(curtain,vec2(uv.x*1.+t*.0006,.7),1.6).g;
      float red=smoothstep(140.,225.,h)*exp(-max(0.,h-225.)/62.);
      red*=broad*(.30+1.10*soft.a)*(.72+.55*pillar)*aurora.x*sqrt(aurora.x);
      float sunlit=smoothstep(-.30,-.13,dot(n,sun));
      total+=mix(vec3(1.,.045,.095),vec3(.42,.10,1.)*.8,sunlit)*red*.046*dark*path;
    }
  }
  return total;
}
// Soft light the curtains drop on cloud, snow and sea beneath them.
float auroraWash(vec3 n){
  vec2 q=ovalPlace(n);
  float dark=darkness(n);
  if(dark<=0.||abs(q.y)>.6)return 0.;
  vec4 c=textureLod(curtain,flow(q),3.5);
  return dark*(1.1*c.r+.8*c.b)*(.4+.9*aurora.x);
}
`
