// The ocean, seen from kilometres up. The waves come from the Open Sea scene
// (OceanLab/desktop/sea/open/waves.ts): the same spectrum of wind sea and
// swell, summed on the graphics card with an FFT, but on larger tiles and only
// the slopes, because from here waves show by the light they mirror. How rough
// the water is in a place, and what wind and swell do to its light, follows the
// Earth scene (asinema/low/water.ts): Cox and Munk's measured glitter.
import {cover,type Graphics} from './gl'
export const N=256,TILES=[2917,431,67] // metres
const TAU=2*Math.PI,G=9.81,BASE=TAU/600
const EDGES=[0,100*TAU/TILES[0],110*TAU/TILES[1],1e9]
const spectrum=`
uniform vec4 windSea,blow,swell; // peak, energy, ripples, - · wind and swell direction · swell: number, variance, widths
float energy(vec2 k){
 float l=length(k);if(l<1e-5)return 0.;
 float r=sqrt(l/windSea.x),s=l<windSea.x?.07:.09;
 float S=.00405/(l*l*l)*exp(-1.25*pow(windSea.x/l,2.))*pow(3.3,exp(-.5*pow((r-1.)/s,2.)))*windSea.y;
 S*=exp(-l*l/90000.);
 float beta=r<.95?2.61*pow(max(r,.56),1.3):r<1.6?2.28*pow(r,-1.3):pow(10.,-.4+.8393*exp(-.567*log(r*r)));beta=max(beta,.62);
 float a=acos(clamp(dot(k,blow.xy)/l,-1.,1.)),h=1./cosh(beta*a),E=S*beta*.5*h*h/l;
 vec2 q=vec2(dot(k,blow.zw)-swell.x,dot(k,vec2(-blow.w,blow.z)));
 return E+swell.y*exp(-.5*(q.x*q.x/(swell.z*swell.z)+q.y*q.y/(swell.w*swell.w)))/(6.2831853*swell.z*swell.w);
}`
const evolveF=spectrum+`
uniform sampler2D seeds;uniform float time;uniform vec3 tiles;uniform vec4 edges;out vec4 o;
const int N=${N};
vec2 mul(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
void main(){
 ivec2 f=ivec2(gl_FragCoord.xy);int c=f.x/N;ivec2 q=ivec2(f.x%N,f.y),n=ivec2(q.x<N/2?q.x:q.x-N,q.y<N/2?q.y:q.y-N);
 float dk=6.283185307/tiles[c];vec2 k=vec2(n)*dk;float l=length(k);o=vec4(0.);
 if(l<=edges[c]||l>edges[c+1]||n.x==-N/2||n.y==-N/2||l<1e-5)return;
 vec4 s=texelFetch(seeds,f,0),m=texelFetch(seeds,ivec2(c*N+(N-q.x)%N,(N-q.y)%N),0);
 float w=s.z*time;vec2 e=vec2(cos(w),sin(w));
 vec2 h=mul(s.xy,vec2(e.x,-e.y))*sqrt(energy(k)*.25)*dk+mul(vec2(m.x,-m.y),e)*sqrt(energy(-k)*.25)*dk;
 vec2 ih=vec2(-h.y,h.x),Hx=ih*k.x,Hz=ih*k.y,squeeze=-h*l*1.1;
 // Two real pictures in one: slopes along x and z, and how far crests lean over.
 o=vec4(Hx+vec2(-Hz.y,Hz.x),squeeze);
}`
const fftF=`
uniform sampler2D a;out vec4 o;uniform int M,P;uniform bool down;
vec4 cm(vec4 z,vec2 w){return vec4(z.x*w.x-z.y*w.y,z.x*w.y+z.y*w.x,z.z*w.x-z.w*w.y,z.z*w.y+z.w*w.x);}
void main(){
 ivec2 f=ivec2(gl_FragCoord.xy);int base=down?0:(f.x/M)*M,n=down?f.y:f.x-base,k=n%P,q=(n/P)%RADIX,i=(n/(RADIX*P))*P+k,t=M/RADIX;
 float s=6.283185307/float(RADIX);o=vec4(0.);
 for(int j=0;j<RADIX;j++){int at=i+j*t;float w=s*(float(j*k)/float(P)+float((j*q)%RADIX));o+=cm(texelFetch(a,down?ivec2(f.x,at):ivec2(base+at,f.y),0),vec2(cos(w),sin(w)));}
}`
const unpackF=`uniform sampler2D a;uniform int layer;out vec4 o;void main(){o=texelFetch(a,ivec2(gl_FragCoord.xy)+ivec2(layer*${N},0),0);}`
export function ocean(g:Graphics){
 const {gl}=g;let seed=90211
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed+.5)/4294967296}
 const table=new Float32Array(N*N*3*4)
 for(let c=0;c<3;c++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const o=4*(y*N*3+c*N+x),r=Math.sqrt(-2*Math.log(random())),a=TAU*random(),n=x<N/2?x:x-N,m=y<N/2?y:y-N,k=Math.hypot(n,m)*TAU/TILES[c]
   table[o]=r*Math.cos(a);table[o+1]=r*Math.sin(a)
   table[o+2]=Math.max(1,Math.round(Math.sqrt(G*k*(1+(k/367)**2))/BASE))*BASE
 }
 const near={filter:gl.NEAREST},seeds=g.texture(gl.TEXTURE_2D,gl.RGBA32F,N*3,N,0,near);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N*3,N,gl.RGBA,gl.FLOAT,table)
 const pair=[0,1].map(()=>{const t=g.texture(gl.TEXTURE_2D,gl.RGBA32F,N*3,N,0,near);return {t,f:g.frame([[t]])}})
 const slope=g.texture(gl.TEXTURE_2D_ARRAY,gl.RGBA16F,N,N,3,{wrap:gl.REPEAT,mips:true,aniso:8}),layers=[0,1,2].map(i=>g.frame([[slope,i]]))
 const evolveP=g.program(cover,evolveF,'waves'),four=g.program(cover,fftF.replaceAll('RADIX','4'),'fft4'),two=g.program(cover,fftF.replaceAll('RADIX','2'),'fft2'),unpackP=g.program(cover,unpackF,'slopes')
 const lost=new Float32Array(16);let last='',set:Record<string,any>={},rest=9,wind=7
 function tune(U:number,direction:number,swell:number){
   const now=[U,direction,swell].join();if(now===last)return;last=now;wind=U
   const F=80000,peak=Math.max(22*Math.cbrt(G*G/(U*F)),.855*G/U),kp=peak**2/G,hs=Math.min(.0016*U*Math.sqrt(F/G),.21*U*U/G)
   const line=(k:number)=>.00405/k**3*Math.exp(-1.25*(kp/k)**2)*3.3**Math.exp(-.5*((Math.sqrt(k/kp)-1)/(k<kp?.07:.09))**2)
   let m0=0;for(let i=0;i<400;i++){const k=.3*kp*Math.exp(i*.025);m0+=line(k)*k*.025}
   const gain=(hs/4)**2/m0,ks=TAU/170,rad=Math.PI/180,to=(a:number)=>[Math.sin(a*rad),-Math.cos(a*rad)]
   set={windSea:[kp,gain,1,0],blow:[...to(direction),...to(direction+38)],swell:[ks,(swell/4)**2,.16*ks,.20*ks]}
   // Slope variance of everything finer than each octave: what a pixel cannot show.
   let sum=0;for(let j=15;j>=0;j--){const k0=.01*2**j;for(let q=11;q>=0;q--){const k=k0*2**((q+.5)/12);sum+=line(k)*gain*Math.exp(-k*k/90000)*k*k*k*Math.LN2/12}lost[j]=sum}
   rest=9
 }
 tune(7.5,28,1.6)
 return {slope,lost,tune,get blow(){return set.blow},get wind(){return wind},
   // Where the eye is on each tile, in tiles: worked out here, exactly.
   at(x:number,z:number){const o=new Float32Array(12);for(let i=0;i<3;i++){const u=x*1000/TILES[i],v=z*1000/TILES[i],a=(.7986*u-.6018*v)*.731+.37*i,b=(.6018*u+.7986*v)*.731+.37*i;o[i*2]=u-Math.floor(u);o[i*2+1]=v-Math.floor(v);o[6+i*2]=a-Math.floor(a);o[7+i*2]=b-Math.floor(b)}return o},
   // Waves hardly move in a twentieth of a second when seen from here.
   run(time:number,dt:number){
     rest+=dt;if(rest<.045)return;rest=0
     g.pass(evolveP,pair[0].f,N*3,N,{...set,seeds,time:time%600,tiles:TILES,edges:EDGES});let at=0
     for(const down of [false,true])for(let P=1;P<N;){const p=N/P>=4?four:two;g.pass(p,pair[1-at].f,N*3,N,{a:pair[at].t,M:N,P,down});P*=N/P>=4?4:2;at=1-at}
     for(let i=0;i<3;i++)g.pass(unpackP,layers[i],N,N,{a:pair[at].t,layer:i});g.mips(slope)
   }}
}
// Light of the open sea in the direction d. p: place, km, x and z in the sky's
// own frame. t: how far, km. down: how steeply the ray meets the water.
export const seaLook=`
uniform highp sampler2DArray waves;uniform vec2 seaAt[6];uniform vec4 blow;uniform float lost[16],seaWind;
uniform sampler2D sunMap,topMap;uniform vec3 mapAt,mapRight,mapUp,mapLamp;uniform vec2 mapHalf,topAt;uniform float mapOn,mapKind,topHalf;
// How much cloud lies between a place and the sun, km. q: x, height, z.
float cloudAt(vec3 q,float lod){
 vec3 r=q-mapAt;vec2 u=vec2(dot(r,mapRight),dot(r,mapUp))/mapHalf,e=smoothstep(1.,.86,abs(u));float in_=e.x*e.y*mapOn;if(in_<=0.)return 0.;
 vec4 m=textureLod(sunMap,u*.5+.5,lod);if(m.r<.002)return 0.;
 float near=m.g/m.r,far=max(near+.3,m.b/m.r);return m.r*in_*clamp((far-dot(r,mapLamp))/(far-near),0.,1.);
}
float sunAt(vec3 q,float lod){return exp(-6.*cloudAt(q,lod));}
// What stands above a place: how much cloud, km, and the height of its middle.
vec2 aboveAt(vec2 x,float lod){vec2 u=(x-topAt)/topHalf,e=smoothstep(1.,.86,abs(u));vec4 m=textureLod(topMap,u*.5+.5,lod);return vec2(m.r*e.x*e.y*mapOn,.5*(m.g+m.b)/max(m.r,1e-3));}
vec3 wingSky(vec3 c,vec3 d,float blur);
vec3 seaLight(vec3 d,vec3 p,float t,float down){
 vec2 ahead=normalize(d.xz+vec2(1e-6)),across=vec2(-ahead.y,ahead.x);
 float slim=pixel*t*1000.,wide=slim/max(.02,down),px=max(wide/8.,slim); // metres that a pixel covers
 // Wind is never the same everywhere: weather, gusts, cat's paws, and streaks
 // along the wind where the air over the sea turns in long rolls.
 vec2 along=blow.xy,k=p.xz,w=vec2(dot(k,along),dot(k,vec2(-along.y,along.x)));
 float lod=log2(max(1.,wide*.001*22.));
 vec4 region=textureLod(ice,k/61.+.3,max(3.,lod)),gust=textureLod(ice,k/13.7+region.rg*.2,max(3.4,lod+1.6)),roll=textureLod(ice,w/vec2(37.,3.9)+region.ba*.15,max(3.2,lod+2.8)),paw=textureLod(ice,k/3.1+.6,max(3.,lod+3.));
 float g_=(region.a-.5)*.9+(gust.a-.5)*.8+(roll.b-.45)*.55+(paw.a-.5)*.35;
 float rough=clamp(1.+1.5*g_,.30,2.1);
 // Slicks: broad calm bands where the wind is light, soft at the rim.
 float film=smoothstep(.62,.36,abs(gust.b-.5)*3.+paw.b*.5)*smoothstep(1.0,.5,rough)*.6;rough*=1.-.5*film;
 vec2 S=vec2(0.);float lean=0.;
 for(int i=0;i<3;i++){
   float T=vec3(${TILES.map(v=>v.toFixed(1)).join()})[i];if(wide>T*.5&&slim>T*.12)continue;
   vec2 q=seaAt[i]+d.xz*t*1000./T,a=ahead*wide/T,b=across*slim/T;
   vec4 s=textureGrad(waves,vec3(q,float(i)),a,b);
   // A second copy, turned and stretched, so that no tile ever repeats.
   const mat2 R=mat2(.7986,.6018,-.6018,.7986);vec2 q2=seaAt[i+3]+R*(d.xz*t*1000./T)*.731;
   vec4 s2=textureGrad(waves,vec3(q2,float(i)),R*a*.731,R*b*.731);
   float m=smoothstep(.35,.65,textureLod(ice,k/(i==0?7.3:2.1)+.17,4.).a),wa=sqrt(m),wb=sqrt(1.-m),z=i==0?1.:sqrt(rough);
   S+=(s.xy*wa+(s2.xy*R)*wb)*z;lean+=(s.z*wa+s2.z*wb)*z;
 }
 float band=clamp(log2(3.1416/(px*.01)),0.,15.);int b0=int(band);
 float var=mix(lost[b0],lost[min(15,b0+1)],fract(band))*rough+.0009;
 vec3 n=normalize(vec3(-S.x,1.,-S.y));float nv=dot(n,-d);if(nv<.04){n=normalize(n-d*(.045-nv));nv=dot(n,-d);}
 float sg=sqrt(var),veil=mapKind>.5?cloudAt(vec3(p.x,0.,p.z)+vec3(gust.b-.45,0.,paw.b-.45)*.12,clamp(log2(wide*.001*512./mapHalf.x),0.,4.)):0.,
  // Straight light ends soon in a cloud, but much finds its way through by
  // bouncing. So a shadow is grey under thin cloud and only deep in its core.
  lit=mapKind>.5?mix(exp(-11.*veil),1./(1.+4.5*veil),.5):smoothstep(.10,.8,textureLod(light,vec3(p.xz/WIDE,.35/HIGH),clamp(log2(pixel*t*8.),0.,3.)).r);
 vec2 roof_=mapKind>.5?aboveAt(p.xz,2.5):vec2(0.);float gloom=mapKind>.5?1.-.42*(1.-exp(-roof_.x*2.2)):.55+.45*textureLod(light,vec3(p.xz/WIDE,.35/HIGH),2.5).g;
 // The sky in the waves, and the clouds that stand in it.
 vec3 R=reflect(d,n);R.y=abs(R.y)+sg*1.35*(1.-nv)*(1.-nv);R=normalize(R);
 float F=.02+.98*pow(max(0.,1.-nv),5.*exp(-2.4*sg))/(1.+20.*pow(sg,1.5));
 vec3 sky=airAt(normalize(vec3(R.x,max(R.y,.05),R.z)));
 // High wisps are in it too, blurred by the waves.
 // Straight down the water mirrors two percent of it, which nobody can see.
 if(R.y>.05&&F>.026)sky=wingSky(sky,normalize(R),.05+sg*.55);
 float open_=1.;
 if(mapKind<.5)open_=smoothstep(.15,.85,textureLod(light,vec3((p.xz+R.xz/max(.12,R.y)*1.6)/WIDE,.35/HIGH),2.5).g);else
 for(int i=0;i<3;i++){
   float h=i==0?1.05:i==1?1.9:3.1,far=h/max(.09,R.y);vec2 m=aboveAt(p.xz+R.xz*far,clamp(log2(far*(sg*1.6+.02)*512./topHalf),0.,6.));
   open_*=1.-(1.-exp(-m.x*3.2))*smoothstep(-.5,.35,(2.*m.y-.95)-h)*(i==0?.75:.6);
 }
 float turned=.5-.5*dot(normalize(R.xz+1e-5),normalize(lamp.xz+1e-5));
 vec3 wall=skyUp*.55+skyDown*.35+sunHigh*.0796*(.22+1.25*turned*turned);
 sky=mix(wall,sky,open_);
 // The water itself: sunlight goes in and comes back blue.
 vec3 deep=mix(vec3(.0021,.0106,.0268),vec3(.0027,.0132,.0272),smoothstep(.3,.7,region.g)),day=sunLow*max(0.,lamp.y)*mix(.03,1.,lit)+skyUp*1.9*gloom;
 vec3 c=deep*day*(1.+.30*(region.r-.5)-.25*film)*max(.35,.92+2.4*dot(S,-ahead))+sky*F*max(.3,1.+2.2*dot(S,ahead));
 // The sun in countless small mirrors.
 vec3 h=normalize(lamp-d);
 if(h.y>0.&&lamp.y>0.){
   vec2 q=h.xz/h.y-n.xz/n.y;float v2=var+.00006,P=exp(-dot(q,q)/(2.*v2))/(6.2831853*v2),h4=h.y*h.y*h.y*h.y;
   float spec=P*(.02+.98*pow(max(0.,1.-dot(-d,h)),5.))/(4.*h4*max(.10,nv+sg*.6));
   // Patches of glitter: groups of waves light up together.
   spec*=1.+.9*(paw.a-.5)*smoothstep(300.,30.,wide)+.5*(roll.b-.45);
   vec3 s=sunLow*spec*mix(.02,1.,lit)*smoothstep(0.,.05,lamp.y);float top=max(s.r,max(s.g,s.b));c+=s*(3./(3.+top));
 }
 // Whitecaps: crests that lean too far, more of them where the gusts are.
 float white=smoothstep(.17,.32,-lean*.5*(.45+.65*rough))*smoothstep(24.,5.,px),mean_=2.9e-6*pow(seaWind*mix(.8,1.25,rough*.5),3.52)*2.;
 c=mix(c,(sunLow*max(.05,lamp.y)*mix(.12,1.,lit)*.24+skyUp*.75),clamp(max(white*.8,mean_),0.,.85));
 return c;
}
`
