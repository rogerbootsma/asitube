// Foam that the waves make themselves. Two maps lie on the water around you,
// a fine one (56 m) and a wide one (360 m). They are drawn on the resting
// water, so whatever lies in them rides up and down and stays where it was left.
//
//   x  breaker: water tumbling down the front of a crest. Runs with the crest.
//   y  thick foam, fresh from a breaker. Stays behind in the water.
//   z  lace: what is left when the bubbles burst. Drawn into rows by the wind.
//
// A crest breaks when its steepness, all waves taken together, passes a limit.
// Once it breaks it goes on until it has become clearly gentler than that.
import type {Graphics,Tex} from './gl'
import {cover} from './gl'
export const WIDE=[56,360]
const gather=`
uniform sampler2DArray slope,shape;uniform sampler2D past,laceMap;uniform vec3 tiles;
uniform vec4 go;      // breaker velocity, wind direction
uniform vec4 set;     // limit, dt, wind speed, amount
uniform vec3 scale;   // window, height deviation of the long waves, lifetime of lace
uniform vec2 centre;uniform float time;out vec4 o;
vec4 P(vec2 p){vec2 u=(p-centre)/scale.x+.5,e=abs(u-.5);return textureLod(past,u,0.)*step(max(e.x,e.y),.499);}
void main(){
 vec2 u=gl_FragCoord.xy/vec2(textureSize(past,0)),p=(u-.5)*scale.x+centre;
 vec4 a0=texture(shape,vec3(p/tiles.x,0.)),a1=texture(shape,vec3(p/tiles.y,1.)),d0=texture(slope,vec3(p/tiles.x,0.)),d1=texture(slope,vec3(p/tiles.y,1.));
 // Short waves are steepest on the crests of the long ones, and flat in the troughs.
 float high=a0.y/scale.y,ride=clamp(.62+.42*high,.12,1.6);
 vec3 E=vec3(d0.z,d0.w,a0.w)+ride*vec3(d1.z,d1.w,a1.w);
 float m=.5*(E.x+E.y),r=.5*(E.x-E.y),steep=-m+sqrt(r*r+E.z*E.z);
 vec2 w=go.zw,g=d0.xy+.5*ride*d1.xy;
 // Only on the upper part of a wave, and leaning to the front, which falls ahead of the crest.
 float front=-dot(g,w),s=(steep+.30*front)*smoothstep(-.35,.75,high);
 float dt=set.y,lim=set.x;
 vec2 row=vec2(dot(p,w),dot(p,vec2(-w.y,w.x)));
 vec4 n=textureLod(laceMap,p*.021+time*.0011,0.),q=textureLod(laceMap,p*.13-time*.004,1.);
 // Breaker: carried along with the crest while the crest stays steep.
 float was=P(p-go.xy*dt).x;
 float a=max(smoothstep(lim,lim+.09,s),was*smoothstep(lim-.17,lim-.05,s)*exp(-dt*.45));
 // It starts where the crest is steepest and runs along it from there.
 vec2 side=vec2(-w.y,w.x)*min(.9,dt*9.);float beside=max(P(p-go.xy*dt+side).x,P(p-go.xy*dt-side).x);
 a=min(a,max(was,beside*.97)+dt*(1.7+7.*smoothstep(lim+.05,lim+.22,s)))*step(.001,set.w);
 // The rest drifts: pushed forward under a breaker, gathered into rows along the wind, torn by eddies.
 float gale=smoothstep(6.,15.,set.z),phase=row.y*.82+2.6*(n.z-.5)*2.+1.7*sin(row.x*.021+n.w*3.)+1.3*sin(row.y*.11+row.x*.013);
 vec2 v=go.xy*.42*a+vec2(-w.y,w.x)*(-sin(phase))*.52*gale+w*(.10+.018*set.z)+(q.zw-.5)*.9;
 vec4 old=P(p-v*dt);
 float y=old.y+(1.-old.y)*(1.-exp(-dt*11.*a));
 float left=y*exp(-dt/1.7);
 // Where the water flows together foam piles up, where it spreads it thins out.
 float z=max(min(1.,old.z*exp(dt*gale*(.30*cos(phase)*smoothstep(.25,.7,n.w)-.13))),.96*y);
 z=max(0.,z*exp(-dt/scale.z)-dt*mix(.022,.006,gale));
 o=vec4(a,left,z,s);
}`
export function spume(g:Graphics){
 const {gl}=g,P=g.program(cover,gather)
 let maps:Tex[][]=[],frames:WebGLFramebuffer[][]=[],size=0
 function make(n:number){
   for(const l of maps)g.free(...l);for(const l of frames)g.drop(...l)
   size=n;const look={wrap:gl.CLAMP_TO_EDGE,mips:true,aniso:8}
   maps=[0,1].map(()=>WIDE.map(()=>g.texture(gl.TEXTURE_2D,gl.RGBA16F,n,n,0,look)))
   frames=maps.map(l=>l.map(t=>g.frame([[t]])))
   for(const l of frames)for(const f of l){gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
 }
 // The wide map changes slowly on screen, so it takes turns: every other frame, with twice the time.
 const at=[0,0],owed=[0,0];let turn=0
 return {get near(){return maps[at[0]][0]},get wide(){return maps[at[1]][1]},
   run(n:number,dt:number,time:number,values:Record<string,any>){
     if(n!==size){make(n);at[0]=at[1]=owed[0]=owed[1]=0}
     if(dt<=0)return
     turn^=1
     for(let i=0;i<2;i++){
       owed[i]+=dt
       if(i&&turn&&owed[i]<.12)continue
       const to=1-at[i]
       g.pass(P,frames[to][i],n,n,{...values,past:maps[at[i]][i],centre:[0,-4.97],time,set:[values.limit,owed[i],values.windSpeed,values.amount],scale:[WIDE[i],values.rise,values.life]})
       g.mips(maps[to][i]);at[i]=to;owed[i]=0
     }
   }}
}
