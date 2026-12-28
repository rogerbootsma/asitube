// Sand with a shape. One repeating picture holds the relief of a beach that has been walked on for days: soft
// heaps, old dents, wind-blown edges. A second one, only for the place with the chairs, holds what happened
// there: fresh footprints and paw prints, sand pushed up around chair legs, stumps and the fire.
// Both are heights in metres, made once by the graphics card. Part of island.js.
import type {Graphics,Tex} from './gl'
import {cover} from './gl'
import {dice} from './shape'
import {SEATS,STUMPS,FIRE} from './camp'
export const TILE=6.4,PLOT=26,PLOTZ=-2 // metres; the plot lies around the chairs, its middle 2 m towards the sea
const {sin,cos,PI,hypot,atan2}=Math
// Relief: slope across and along, height, how hollow a place is.
const duneFS=(grains:string)=>grains+`
out vec4 o;uniform float size;
// Dents left by feet long ago, each with a worn rim, in cells of a grid that repeats.
float dents(vec2 p,int m,float keep){p*=float(m);ivec2 c=ivec2(floor(p));vec2 q=fract(p);float s=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 t=ivec2(x,y);float k=h1(c+t+ivec2(17,3),m);if(k>keep)continue;
  vec2 r=vec2(t)+.15+.7*vec2(h1(c+t,m),h1(c+t+ivec2(71,13),m))-q;float a=h1(c+t+ivec2(29,51),m)*6.283;r=vec2(r.x*cos(a)-r.y*sin(a),(r.x*sin(a)+r.y*cos(a))*(1.25+.9*h1(c+t+ivec2(5,37),m)));
  float d=length(r)/(.34+.26*h1(c+t+ivec2(43,7),m)),age=.35+.65*k/keep;s+=age*(-pow(max(0.,1.-d*d*.82),1.5)+.42*exp(-pow((d-1.12)/.24,2.)));}
 return s;}
float sand(vec2 p){
 vec2 w=p+vec2(value(p,7),value(p+.37,7))*.045;
 float h=.040*(value(w,3)-.5)+.032*(value(w,6)-.5)+.020*(value(w+.2,13)-.5);
 h+=.019*dents(w,13,.72)+.012*dents(w+.41,21,.70)+.0062*dents(w+.13,43,.62);
 h+=.0075*(value(w,37)-.5)+.0042*(value(p,83)-.5)+.0022*(value(p,167)-.5);
 // Loose sand does not stay steep: ridges are a little sharper than hollows.
 return h+.010*abs(value(w+.7,9)-.5);
}
void main(){vec2 p=gl_FragCoord.xy/size;float e=1./size,h=sand(p),b=0.;
 vec2 g=vec2(sand(p+vec2(e,0.))-sand(p-vec2(e,0.)),sand(p+vec2(0.,e))-sand(p-vec2(0.,e)))*.5/(e*${TILE.toFixed(1)});
 for(int i=0;i<8;i++){float a=float(i)*.7854;b+=sand(p+vec2(cos(a),sin(a))*.018);}
 o=vec4(.5+g*.5,.5+h*5.,clamp(.5+(h-b/8.)*28.,0.,1.));}`
// One print, heap or groove on its own small square.
const markVS=`layout(location=0) in vec4 a0;layout(location=1) in vec4 a1;out vec2 q;flat out vec4 k;void main(){q=a0.zw;k=a1;gl_Position=vec4(a0.xy,0.,1.);}`
const markFS=`
in vec2 q;flat in vec4 k;out vec4 o; // k: kind, depth in metres, a number of its own, size of the square in metres
float blob(vec2 p,vec2 c,vec2 r){return length((p-c)/r);}
float join_(float a,float b,float s){float h=clamp(.5+.5*(b-a)/s,0.,1.);return mix(b,a,h)-s*h*(1.-h);}
void main(){
 float d,h=0.,calm=0.,fresh=0.;vec2 p=q*1.45;
 if(k.x<.5){ // a bare foot: heel, outer edge, ball, five toes
  d=join_(blob(p,vec2(-.02,-.66),vec2(.27,.31)),blob(p,vec2(.13,-.08),vec2(.20,.52)),.35);d=join_(d,blob(p,vec2(.02,.36),vec2(.38,.29)),.35);
  float t=min(blob(p,vec2(-.25,.86),vec2(.135,.17)),min(blob(p,vec2(-.02,.91),vec2(.095,.12)),min(blob(p,vec2(.14,.85),vec2(.085,.11)),min(blob(p,vec2(.27,.75),vec2(.08,.10)),blob(p,vec2(.37,.62),vec2(.075,.09))))));
  h=-smoothstep(1.12,.70,d)*(.80+.35*smoothstep(.1,.6,p.y)+.25*smoothstep(-.3,-.8,p.y))-.75*smoothstep(1.15,.55,t);
  h+=.42*exp(-pow((min(d,t)-1.32)/.20,2.))*(1.+.8*smoothstep(-.2,-1.1,p.y));
 }else if(k.x<1.5){ // a paw: one pad and four toes, with claws
  d=join_(blob(p,vec2(0.,-.34),vec2(.46,.36)),blob(p,vec2(0.,-.06),vec2(.26,.26)),.3);float t=9.,c=9.;
  for(int i=0;i<4;i++){float a=(float(i)-1.5)*.52;vec2 e=vec2(sin(a)*.70,.60*cos(a)+.02);t=min(t,blob(p,e,vec2(.17,.23)));c=min(c,blob(p,e*1.36+vec2(0.,.05),vec2(.045,.09)));}
  h=-smoothstep(1.12,.62,d)-.85*smoothstep(1.12,.55,t)-.5*smoothstep(1.2,.4,c)+.40*exp(-pow((min(d,t)-1.30)/.22,2.));
 }else if(k.x<2.5){d=length(q);h=exp(-d*d*5.5)-.35*exp(-d*d*2.2)*step(k.y,0.)-.30*exp(-pow((d-.62)/.16,2.));calm=1.3*exp(-d*d*6.);}  // a heap or a hollow
 else if(k.x<3.5){d=length(q)*${(1.7).toFixed(1)};h=exp(-pow((d-.86)/.13,2.))*(.75+.35*sin(atan(q.y,q.x)*5.+k.z*9.))-.45*smoothstep(.85,.5,d);calm=smoothstep(1.05,.75,d);fresh=.6*smoothstep(1.3,.8,d);} // the pit of the fire
 else{float y=abs(q.y),x=q.x+.06*sin(q.y*5.+k.z*20.);h=(-exp(-x*x*40.)+.45*exp(-pow((abs(x)-.30)/.12,2.)))*smoothstep(1.,.7,y);} // a line drawn by something heavy
 float edge=smoothstep(1.,.86,max(abs(q.x),abs(q.y)));fresh+=smoothstep(.15,.8,-h);
 o=vec4(h*k.y,calm,fresh,0.)*edge;
}`
const plotFS=`
out vec4 o;uniform sampler2D a;uniform float size;
void main(){ivec2 c=ivec2(gl_FragCoord.xy);vec4 m=texelFetch(a,c,0);float e=size/${PLOT.toFixed(1)}*.5;
 #define A(x,y) texelFetch(a,clamp(c+ivec2(x,y),ivec2(0),ivec2(int(size)-1)),0).r
 vec2 g=vec2(A(1,0)-A(-1,0),A(0,1)-A(0,-1))*e;o=vec4(.5+g*.42,.5+m.r*6.,.5+.5*clamp(m.g,0.,1.)-.5*clamp(m.b,0.,1.));}`
// Everybody has walked somewhere: to the fire, to the water, back up to the palms.
function marks():number[]{
 const o:number[]=[],r=dice(77)
 const put=(x:number,z:number,turn:number,half:number,kind:number,depth:number,wide=half)=>{const c=cos(turn),s=sin(turn),X=(u:number,v:number)=>2*(x+u*wide*c+v*half*s)/PLOT,Y=(u:number,v:number)=>2*(z-PLOTZ-v*half*c+u*wide*s)/PLOT,k=r()
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])o.push(X(u,v),Y(u,v),u,v,kind,depth,k,half)}
 const walk=(from:number[],to:number[],kind:number,stride:number,wide:number,half:number,depth:number,bow=0)=>{
  const dx=to[0]-from[0],dz=to[1]-from[1],l=hypot(dx,dz),n=Math.floor(l/stride)
  for(let i=1;i<n;i++){const t=(i+.3*(r()-.5))/n,b=bow*sin(t*PI),x=from[0]+dx*t-dz/l*b,z=from[1]+dz*t+dx/l*b,sl=bow*PI*cos(t*PI)/l,turn=atan2(dx-dz*sl,-(dz+dx*sl))+(r()-.5)*.24,side=i%2?1:-1
   // Nobody steps into a chair, onto a stump or into the fire.
   if(SEATS.some(s=>hypot(s[0]-x,s[1]-z)<.72)||STUMPS.some(s=>hypot(s[0]-x,s[1]-z)<.38)||hypot(FIRE[0]-x,FIRE[1]-z)<1.05)continue
   const X=x+cos(turn)*side*wide,Z=z+sin(turn)*side*wide
   put(X,Z,turn+side*.10,half,kind,depth*(.75+.5*r()),half*(kind?.95:.62)*(kind?1:side))}}
 const W=-11.5,[me,a,b,c,d]=SEATS,fire=[FIRE[0],FIRE[1]]
 // Bare feet: yours, down to the water and back, to the fire, and up to the trees.
 walk([.35,-.6],[2.6,W],0,.62,.10,.2,.030,.9);walk([1.5,W],[.1,-.7],0,.64,.10,.2,.028,-.7);walk([-.1,-.7],[fire[0]+.5,fire[1]+1],0,.5,.09,.2,.030,.15);walk([.5,8.5],[.55,.8],0,.62,.10,.2,.027,-.5)
 // Paws and hands of the others.
 walk([a[0]+.6,a[1]-.8],[-3.4,W],1,.52,.15,.155,.031,-.8);walk([-5.2,W],[c[0]-.7,c[1]-.9],1,.50,.13,.125,.026,.6);walk([-4.8,8.5],[a[0]-.5,a[1]+.9],1,.54,.15,.155,.029,.7)
 walk([b[0]-.5,b[1]-.9],[4.4,W],1,.44,.11,.115,.026,.9);walk([6.2,W],[d[0]+.6,d[1]-.8],1,.56,.17,.17,.033,-.5);walk([5.6,8.5],[d[0]+.8,d[1]+.9],1,.56,.17,.17,.031,.8);walk([b[0]-.7,b[1]-.8],[fire[0]+1.3,fire[1]+.4],1,.42,.11,.115,.026,-.3);walk([a[0]+.7,a[1]-.7],[fire[0]-.9,fire[1]+1.1],1,.46,.15,.155,.030,.2)
 // The frog came hopping from the sea.
 for(let i=0;i<22;i++){const t=i/21,x=3.0+(STUMPS[1][0]+.2-3.0)*t+.35*sin(t*7),z=W+(STUMPS[1][1]-.35-W)*t;for(const s of [-1,1])put(x+s*.07,z,PI+.3*sin(t*7)+s*.5,.055,1,.014)}
 // Older traces all over the place, half blown away.
 for(let i=0;i<9;i++){const x=(r()-.5)*24,z=6-r()*14,t=r()*6.28,l=5+6*r();walk([x,z],[x+l*cos(t),z+l*sin(t)],r()<.5?0:1,.55+.15*r(),.12,.15+.04*r(),.013+.007*r(),(r()-.5)*2)}
 // Sand pushed up around the feet of the chairs, and a line where each was dragged into place; a hollow for your feet.
 for(const [x,z] of SEATS){const y=-atan2(x,9.2+z),c=cos(y),s=sin(y),at=(u:number,v:number)=>[x+u*c-v*s,z+u*s+v*c]
  for(const [u,v] of [[-.565,.62],[.565,.62],[-.515,-.30],[.515,-.30]]){const [X,Z]=at(u,v);put(X,Z,0,.26,2,.030)}
  for(const u of [-.565,.565]){const [X,Z]=at(u,1.35);put(X,Z,y,.72,4,.016,.12)}
  const [X,Z]=at(0,-.92);put(X,Z,y,.42,2,-.030)}
 for(const [x,z] of STUMPS)put(x,z,0,.52,2,.034)
 put(FIRE[0],FIRE[1],0,1.55,3,.055)
 return o}
// For the ground: where the sand lies at a place on the island, and how it leans.
export const relief=`
uniform sampler2D duneMap,plotMap;uniform vec4 plot;uniform float patchy; // plot: middle of the plot in the sea's axes, 1 while someone sits here
vec2 PL; // place on the plot, 0 to 1
void plotAt(vec2 st){vec2 w=toSea(st)-plot.xy;PL=w/${PLOT.toFixed(1)}+.5;}
bool onPlot(float in_){vec2 e=abs(PL-.5)*${PLOT.toFixed(1)};return plot.z>.5&&e.x<12.2-in_&&e.y<10.7-in_;}
float plotShare(){vec2 e=abs(PL-.5)*${PLOT.toFixed(1)};return plot.z*smoothstep(12.2,11.2,e.x)*smoothstep(10.7,9.7,e.y);}
// The picture without the repetition: two of its pieces, chosen by a slow noise, melt into each other,
// and a second, larger one lies across them.
vec2 DA,DB;float DF;
// Alpha: above one half how smooth the sand lies, below it how fresh a trace is.
float calmOf(float a){return clamp(a*2.-1.,0.,1.);}
float whereAt(vec2 st,sampler2D lace){return textureLod(lace,st*.0113,2.).z+textureLod(lace,st*.0291+.3,2.).w;}
void duneFrom(float where){float i=where*11.,f=fract(i);i=floor(i);DA=sin(vec2(3.1,7.7)*i)*.5;DB=sin(vec2(3.1,7.7)*(i+1.))*.5;DF=smoothstep(.2,.8,f);}
const mat2 DT=mat2(.788,.616,-.616,.788);
float duneHeight(vec2 st,float lod){vec2 p=st/${TILE.toFixed(1)};return (mix(textureLod(duneMap,p+DA,lod).b,textureLod(duneMap,p+DB,lod).b,DF)-.5)*.2;}
float highAt(vec2 st,float lod){
 vec2 w=(toSea(st)-plot.xy)/${PLOT.toFixed(1)}+.5;vec4 m=plot.z>.5?textureLod(plotMap,w,max(0.,lod-1.)):vec4(.5,.5,.5,0.);float s=plotShare();
 return duneHeight(st,lod)*.85*(1.-s*calmOf(m.a))+(m.b-.5)/6.*s;}
`
export function dune(g:Graphics,batch:(d:Float32Array,s:number[],i:Uint32Array,n:number)=>any,grains:string,eco:boolean){
 const {gl}=g,D=eco?512:1024,M=eco?1024:2048,P={dune:g.program(cover,duneFS(grains)),mark:g.program(markVS,markFS),plot:g.program(cover,plotFS)}
 const duneMap=g.texture(gl.TEXTURE_2D,gl.RGBA8,D,D,0,{wrap:gl.REPEAT,mips:true,aniso:8}),plotMap=g.texture(gl.TEXTURE_2D,gl.RGBA8,M,M,0,{mips:true,aniso:8})
 return {programs:Object.values(P),values:{duneMap,plotMap} as Record<string,any>,
  *build(){
   while(!Object.values(P).every(p=>p.done()))yield
   gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);g.pass(P.dune,g.frame([[duneMap]]),D,D,{size:D});g.mips(duneMap);yield
   const v=marks(),b=batch(new Float32Array(v),[4,4],Uint32Array.from({length:v.length/8},(_,i)=>i),1),raw:Tex=g.texture(gl.TEXTURE_2D,gl.RGBA16F,M,M),f=g.frame([[raw]]);yield
   gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,M,M);gl.clearColor(0,0,0,0);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
   P.mark.use();gl.bindVertexArray(b.vao);gl.drawElements(gl.TRIANGLES,b.count,b.type,0);gl.disable(gl.BLEND);gl.bindVertexArray(null)
   g.pass(P.plot,g.frame([[plotMap]]),M,M,{a:raw,size:M});g.mips(plotMap);g.drop(f);g.free(raw)
  },
  // A finer piece of ground for the place with the chairs, so that heaps and hollows have an outline.
  ground(){const S=eco?.2:.095,w=Math.round(24.6/S),h=Math.round(21.6/S),v=new Float32Array((w+1)*(h+1)*2),ix=new Uint32Array(w*h*6);let k=0,q=0
   for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){v[k++]=-12.3+i*S;v[k++]=-10.8+j*S;if(i<w&&j<h){const a=j*(w+1)+i,b=a+w+1;ix.set([a,b,a+1,a+1,b,b+1],q);q+=6}}
   const b=batch(v,[2],ix,1);b.n=1;return b}}
}
