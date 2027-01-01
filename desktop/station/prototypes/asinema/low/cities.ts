import * as T from 'three'
import {later,pattern} from '../later'

// Streets, lamps and highways that the satellite map is too coarse to hold.
// Grey stands for rank, not brightness: the shader lights everything whose
// rank beats the darkness of the NASA map at that spot. A dim valley shows
// only its few strongest points, a city centre fills in completely.
// R streets and lamps, G roads between towns, B lamp colour by neighbourhood,
// A the street grid used for American and Australian cities.
const lampnet=pattern('lamps',()=>{
  const side=1024,mask=side-1,data=new Uint8Array(side*side*4)
  let seed=70921
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // An antialiased dot that keeps the higher rank and wraps at the borders.
  // Lamps and streets are written straight into the texture, with no canvas.
  function dot(x:number,y:number,r:number,rank:number,channel:number){
    const x0=Math.ceil(x-r-.5),x1=Math.floor(x+r+.5),y1=Math.floor(y+r+.5)
    for(let j=Math.ceil(y-r-.5);j<=y1;j++)for(let i=x0;i<=x1;i++){
      const edge=r+.5-Math.sqrt((i-x)*(i-x)+(j-y)*(j-y))
      if(edge<=0)continue
      const v=rank*(edge<1?edge:1),k=((j&mask)*side+(i&mask))*4+channel
      if(v>data[k])data[k]=v
    }
  }
  // A net of jittered crossings joined to their neighbours by slight bends.
  function net(n:number,wobble:number,chance:number,width:number,low:number,high:number,bend:number,channel:number){
    const step=side/n,xs=new Float32Array(n*n),ys=new Float32Array(n*n)
    for(let i=0;i<n*n;i++){xs[i]=(i%n+.5+wobble*(rand()-.5))*step;ys[i]=(Math.floor(i/n)+.5+wobble*(rand()-.5))*step}
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let way=0;way<3;way++){
      const dx=way===1?0:1,dy=way===0?0:1
      if(rand()>(way===2?chance*.16:chance))continue
      const a=y*n+x,b=(y+dy)%n*n+(x+dx)%n
      const x0=xs[a],y0=ys[a],x1=xs[b]+(x+dx>=n?side:0),y1=ys[b]+(y+dy>=n?side:0)
      const mx=bend*step*(rand()-.5),my=bend*step*(rand()-.5),rank=255*(low+(high-low)*rand())
      const count=Math.ceil(Math.hypot(x1-x0,y1-y0)*1.15)
      for(let i=0;i<=count;i++){
        const u=i/count,v=4*u*(1-u)
        dot(x0+(x1-x0)*u+mx*v,y0+(y1-y0)*u+my*v,width*.5,rank,channel)
      }
    }
  }
  function scatter(count:number,small:number,large:number,low:number,high:number,curve:number,channel:number){
    for(let i=0;i<count;i++){
      const u=rand()**curve
      dot(rand()*side,rand()*side,small+(large-small)*u**3,255*(low+(high-low)*u),channel)
    }
  }
  // Organic streets with lamps.
  net(128,.62,.66,.62,.10,.34,.12,0)
  net(58,.72,.82,.95,.30,.70,.20,0)
  scatter(60000,.42,1.45,.12,1,1.8,0)
  // Roads that leave a town as thin arms, strung with villages. In the
  // photographs these join every bright centre to its neighbours.
  net(44,.95,.62,.58,.20,.74,.42,1)
  net(19,.95,.80,.75,.50,.92,.46,1)
  scatter(5200,.5,1.35,.25,1,1.2,1)
  scatter(9000,4,11,0,1,1,2)
  // The compass grid of North American and Australian cities: a fine mesh
  // with a brighter avenue every eighth line and lamps at the crossings.
  for(let line=0;line<128;line++){
    const at=line*8,major=line%4===0,rank=255*(major?.80:.22+.34*rand()),r=major?.62:.35
    for(let i=0;i<side;i++){
      if(!major&&(i>>5)%3===(line*7+(i>>7))%5)continue
      dot(i,at,r,rank,3);dot(at,i,r,rank,3)
    }
  }
  scatter(26000,.45,1.5,.12,1,1.7,3)
  return data
})
export function lampTile(){
  const t=later(lampnet,1024,1024)
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.minFilter=T.LinearMipmapLinearFilter
  t.magFilter=T.LinearFilter
  t.anisotropy=8
  t.generateMipmaps=true
  return t
}

// What the astronaut photographs show for each view. Share of white LED
// lamps, share of the green-white lamps typical of Japan, and how strictly
// streets follow the compass.
export const tones:Record<string,[number,number,number]>={
  med:[.44,0,0],alps:[.52,0,0],cuba:[.40,0,1],japan:[.56,.80,.25],red:[.26,.05,.35],
  india:[.42,.10,0],africa:[.30,0,.4],australia:[.42,0,.9],north:[.60,0,0]
}

export const cityField=`
uniform sampler2D lampmap;
// One scale of the pattern. Mask is how much light the satellite saw here,
// link how close the next town is.
vec3 lampsAt(vec2 q,mat2 g,float k,float mask,float link,float grid){
  vec4 s=textureGrad(lampmap,q*k,g[0]*k*1.05,g[1]*k*1.05);
  // Filtering dims thin lines, so the threshold leans in their favour.
  float streets=smoothstep(.97-mask,1.32-mask,mix(s.r,s.a,grid)*1.86);
  float roads=smoothstep(1.02-link,1.40-link,s.g*2.05);
  return vec3(streets,roads,s.b);
}
// Sodium orange, warm white, then blue-white LED.
vec3 lampColour(float t){
  vec3 c=mix(vec3(1.,.47,.13),vec3(1.,.74,.42),smoothstep(.24,.48,t));
  c=mix(c,vec3(.80,.88,1.),smoothstep(.50,.76,t));
  return mix(c,vec3(.62,1.,.80),tone.y*smoothstep(.30,.70,t));
}
// Lamp colour changes from country to country and from town to town.
float lampAge(vec2 ll,float district){
  float country=textureLod(detail,ll*.83+.21,3.6).r;
  return tone.x+1.25*(country-.5)+(.62+.45*tone.y)*(district-.5);
}
// Returns emission in display space for one ground point.
vec3 cityLights(vec2 ll,vec2 tex,vec2 dx,vec2 dy,vec4 photo,float land,vec2 bend){
  float town=textureGrad(lights,tex,dx,dy).r;
  float halo=textureGrad(lights,tex,dx*3.4,dy*3.4).r;
  float outer=textureGrad(lights,tex,dx*10.,dy*10.).r;
  if(max(town,outer)<.012)return vec3(0.);
  // Fixed to the ground: the scale depends on the map, never on the camera.
  float shrink=cos(projection.y*.0174533);
  vec2 straight=ll*vec2(shrink,1.),q=straight+bend*.0011;
  mat2 g=mat2(gradLL[0]*vec2(shrink,1.),gradLL[1]*vec2(shrink,1.));
  float km=6371.*sqrt(max(1e-12,abs(g[0].x*g[1].y-g[0].y*g[1].x)));
  // Pick the pattern scale that a pixel can still resolve, blending between
  // neighbours. Beyond about five kilometres the plain map takes over.
  float level=clamp(log2(max(km,.01)/.48),0.,2.1),lower=floor(level);
  float sharp=1.-smoothstep(4.5,10.,km);
  // Peaks of the map are real towns. Lift them out of the glow around them,
  // because on a clear night the ground between towns is black.
  float peak=max(0.,town-.022+.95*(town-halo));
  float structure=smoothstep(.13,.41,photo.r+.21*photo.g);
  float downtown=smoothstep(.28,.92,halo);
  float base=(.40*peak+.62*peak*peak)*mix(1.,.45+.55*structure,downtown);
  float grid=tone.z*step(.5,land);
  // Within the Florida view only the mainland is laid out on a grid.
  if(projection.x<-60.)grid*=smoothstep(.420,.432,ll.y);
  vec3 made=vec3(0.,0.,.5);
  if(sharp>0.){
    float mask=.96*pow(smoothstep(.030,.78,town),.42);
    float link=.90*pow(smoothstep(.010,.34,max(outer*1.15,halo*.9)),.60)*land;
    float k=6371./225.*exp2(-lower);
    vec2 at=mix(q,straight,grid);
    made=lampsAt(at,g,k,mask,link,grid);
    float next=smoothstep(.2,.8,level-lower);
    if(next>0.)made=mix(made,lampsAt(at+.37,g,k*.5,mask,link,grid),next);
  }
  // The generated lights redistribute the measured energy: brighter points,
  // darker gaps. Nothing appears where the satellite saw nothing.
  float present=smoothstep(.024,.085,town);
  float points=made.x*present*(.80+.95*town);
  // Inside a town the roads drown in its own streets.
  float roads=made.y*smoothstep(.012,.06,halo)*(.20+.50*halo)*(1.-.72*smoothstep(.16,.50,halo));
  float core=mix(base*1.5,base+points+roads,sharp);
  // Only big cities light the air above them.
  float energy=core+.10*halo*halo+.05*max(0.,outer-.05);
  float age=lampAge(ll,made.z);
  // Centres burn out to white in every photograph.
  vec3 temp=mix(lampColour(age),vec3(1.,.95,.88),.42*smoothstep(.62,1.,town)*(1.-.7*tone.y));
  vec3 emission=1.-exp(-energy*temp*1.55);
  return emission+temp*.060*smoothstep(.22,.95,halo);
}
`
