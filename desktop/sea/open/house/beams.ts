// Sunbeams. The space in front of the eye is cut into cells: a coarse grid over
// the picture, in slices that get longer with distance. Each cell asks the map
// of light (window.ts) how much sun gets there past the clouds, and a second
// pass adds up the haze from the eye outward. Sea, clouds and sky then read how
// much haze lies in front of them with one look, so shade between beams is as
// real as the beams are.
import {cover,type Graphics} from './gl'
const FAR=70,NEAR=2,K=Math.log(FAR/NEAR+1)
// Used by everything that is seen through the haze.
export const beamLook=`
uniform sampler2D beam;uniform vec4 beamGrid;uniform vec3 beamDense;uniform mat3 beamAim;uniform vec4 beamLens; // cells across, up, slices, tiles across
const float BK=${K.toFixed(6)};
float beamDepth(float z){return ${NEAR.toFixed(1)}*(exp(z*BK)-1.);}
// The moist air lies under a lid, about as high as the lower clouds grow.
float moist(float h){return .06*exp(-max(h,0.)/2.5)+1./(1.+exp((h-1.9)*4.));}
vec4 beamTile(vec2 uv,float slice){vec2 c=clamp(uv*beamGrid.xy,vec2(.5),beamGrid.xy-.5);float w=beamGrid.w,k=max(0.,slice);
 return textureLod(beam,(vec2(mod(k,w),floor(k/w))*beamGrid.xy+c)/(beamGrid.xy*vec2(w,ceil(beamGrid.z/w))),0.);}
// rgb: light of the haze up to t km in direction d, a: what still comes through.
vec4 beamTo(vec3 d,float t){
 if(beamDense.x<=0.)return vec4(0.,0.,0.,1.);
 vec3 v=d*beamAim;vec2 uv=((v.xy/max(1e-4,-v.z))-beamLens.zw)/beamLens.xy*.5+.5;
 float z=clamp(log(t/${NEAR.toFixed(1)}+1.)/BK,0.,1.)*beamGrid.z-1.,i=floor(z);
 vec4 a=i<0.?vec4(0.,0.,1.,1.):beamTile(uv,i),b=beamTile(uv,min(i+1.,beamGrid.z-1.)),s=mix(a,b,z-i);
 float mu=dot(d,lamp);vec3 sun=mix(sunLow,sunHigh,.35);
 // Away from the sun the haze has the colour of the horizon there, not of the sun.
 vec3 far_=airAt(normalize(vec3(d.x,.05,d.z)));
 vec3 c=sun*.0796*((1.15*phase(mu,.68)+.06*phase(mu,.93))*s.r-.22*min(phase(mu,.76),1.5)*s.g)+far_*(.24*s.r+.07*(1.-s.b));
 return vec4(c,s.b);
}
`
const castF=(look:string)=>look+`
uniform sampler2D past;uniform mat3 aim,wasAim;uniform vec4 lens,wasLens;uniform vec3 step_;uniform float dice,trust;uniform int looks;out vec4 o;
void main(){
 vec2 at=floor(gl_FragCoord.xy),tile=floor(at/beamGrid.xy),cell=at-tile*beamGrid.xy;float slice=tile.x+tile.y*beamGrid.w;
 vec2 uv=(cell+.5)/beamGrid.xy;float j=fract(52.9829189*fract(dot(at,vec2(.06711056,.00583715)))+dice),k=fract(j*7.13+dice*3.);
 vec3 d=normalize(aim*vec3(((cell+vec2(k,fract(k*5.7+j)))/beamGrid.xy*2.-1.)*lens.xy+lens.zw,-1.));float sum=0.,all_=0.;
 for(int i=0;i<looks;i++){
   float t=beamDepth((slice+(float(i)+j)/float(looks))/beamGrid.z);vec3 p=eye+d*t;p.y+=t*t*(1.-d.y*d.y)/12742.;
   if(p.y<-.02||p.y>9.)continue;
   float w=moist(p.y),lit=mapKind>.5?sunAt(p,clamp(log2(t*1.2/beamGrid.x/(2.*mapHalf.x/1024.)),0.,4.)):smoothstep(.14,.9,textureLod(light,vec3(p.xz/WIDE,min(p.y/HIGH,.98)),1.).r);
   sum+=w*lit;all_+=w;
 }
 float v=all_>0.?sum/all_:1.;
 if(trust>0.){
   vec3 c=normalize(aim*vec3((uv*2.-1.)*lens.xy+lens.zw,-1.)),q=(c*beamDepth((slice+.5)/beamGrid.z)+step_)*wasAim;vec2 was=((q.xy/-q.z)-wasLens.zw)/wasLens.xy*.5+.5;
   float z=log(length(q)/${NEAR.toFixed(1)}+1.)/BK*beamGrid.z-.5,i=floor(z);
   if(q.z<0.&&all(greaterThan(was,vec2(0.)))&&all(lessThan(was,vec2(1.)))){
     vec2 e=clamp(was*beamGrid.xy,vec2(.5),beamGrid.xy-.5),all2=beamGrid.xy*vec2(beamGrid.w,ceil(beamGrid.z/beamGrid.w));float a=clamp(i,0.,beamGrid.z-1.),b=clamp(i+1.,0.,beamGrid.z-1.);
     float old=mix(textureLod(past,(vec2(mod(a,beamGrid.w),floor(a/beamGrid.w))*beamGrid.xy+e)/all2,0.).r,textureLod(past,(vec2(mod(b,beamGrid.w),floor(b/beamGrid.w))*beamGrid.xy+e)/all2,0.).r,z-i);
     v=mix(old,v,all_>0.?.10:1.);
   }
 }
 o=vec4(v,0.,0.,1.);
}`
const sumF=(look:string)=>look+`
uniform sampler2D cells;uniform mat3 aim;uniform vec4 lens;out vec4 o;
void main(){
 ivec2 at=ivec2(gl_FragCoord.xy),g=ivec2(beamGrid.xy),tile=at/g,cell=at-tile*g;int w=int(beamGrid.w),slice=tile.x+tile.y*w;
 vec3 d=normalize(aim*vec3(((vec2(cell)+.5)/beamGrid.xy*2.-1.)*lens.xy+lens.zw,-1.));
 float lit=0.,lack=0.,T=1.,native=1.,from=0.;
 for(int i=0;i<=slice;i++){
   float to=beamDepth(float(i+1)/beamGrid.z),t=.5*(from+to),ds=to-from,h=eye.y+d.y*t+t*t*(1.-d.y*d.y)/12742.;from=to;
   if(h<-.05||h>14.)continue;
   float v=texelFetch(cells,ivec2(i%w,i/w)*g+cell,0).r,rho=beamDense.x*moist(h),a=1.-exp(-rho*ds);
   lit+=T*native*a*v;T*=1.-a;
   float m=.0044*(.6+1.6*mist)*exp(-max(h,0.)/1.2);lack+=native*T*m*ds*(1.-v);native*=exp(-(m*1.1+.012*exp(-max(h,0.)/8.))*ds);
 }
 o=vec4(lit,lack,T,1.);
}`
export function beams(g:Graphics,look:string,plan:{grid:number[],looks:number}){
 const {gl}=g,[X,Y,S]=plan.grid,A=8,w=X*A,h=Y*Math.ceil(S/A)
 const castP=g.program(cover,castF(look),'beams'),sumP=g.program(cover,sumF(look),'beam sum')
 const near=[0,1].map(()=>{const t=g.texture(gl.TEXTURE_2D,gl.R16F,w,h);return {t,f:g.frame([[t]])}}),out=g.texture(gl.TEXTURE_2D,gl.RGBA16F,w,h),outF=g.frame([[out]])
 let flip=0,dice=0,was:{aim:number[],lens:number[],eye:number[]}|undefined
 const grid=[X,Y,S,A]
 return {
   values(aim:number[],lens:number[],dense:number){return {beam:out,beamGrid:grid,beamDense:[dense,0,0],beamAim:aim,beamLens:lens}},
   reset(){was=undefined},
   draw(values:Record<string,any>,eye:number[],aim:number[],lens:number[]){
     dice=(dice+.618034)%1
     const step=was?[0,1,2].map(i=>eye[i]-was!.eye[i]):[0,0,0];if(Math.hypot(...step)>1.5)was=undefined
     g.pass(castP,near[1-flip].f,w,h,{...values,eye,aim,lens,past:near[flip].t,wasAim:was?.aim??aim,wasLens:was?.lens??lens,step_:step,dice,trust:was?1:0,looks:was?plan.looks:plan.looks*3});flip=1-flip
     g.pass(sumP,outF,w,h,{...values,eye,aim,lens,cells:near[flip].t});was={aim,lens,eye}
   }}
}
