// The clouds of the Cloud House over this sea: living cumulus, layers high above them, wisps of ice, haze with
// sunbeams. A file of its own (skies.js) that is only fetched once a weather wants it. The engine is in ./house.
// It draws one picture for the eye; here that also becomes the light, the mirror image and the shade on the water.
import {createClouds,type Kind,type Weather} from './house/clouds'
import {look} from './house/march'
import {cover} from './house/gl'
import type {Tex} from './gl'
export const skyNames:[Kind|'',string,Partial<Weather>][]=[['','Sea clouds',{}],['fair','Fair weather',{}],['angels','Angel wings',{}],['streets','Cloud streets',{}],
 ['layers','Layered sky',{}],['between','Two layers',{}],['veil','Veiled sun',{}],['waves','Rolling ceiling',{}],['lenses','Lens clouds',{}],['fleece','Soft pancakes',{}],['horizon','Storm far away',{}],['towers','Towers',{}]]
type Own={sky:Tex|null,domes:Record<string,any>}
export type Frame={width:number,height:number,aim:ArrayLike<number>,project:ArrayLike<number>,eye:number[],dt:number,wait:number,now:boolean,fine:number}
const WIDE=2048
export function skies(gl:WebGL2RenderingContext,lookup:string,light=false){
 const clouds=createClouds(gl,light?'eco':'high'),{g}=clouds
 // A half dome as the sea reads it: the old sky, and the new one growing into it.
 const domeP=g.program(cover,lookup+`
uniform sampler2D ball,old;uniform float share,house;out vec4 o;
void main(){
 vec2 uv=gl_FragCoord.xy/vec2(${WIDE}.,${WIDE/4}.);float y=uv.y*uv.y,a=(uv.x-.5)*6.2831853;
 vec4 fresh=house>.5?textureLod(ball,vec2(uv.x,.5+.5*uv.y),0.):domeAt(vec3(sin(a)*sqrt(1.-y*y),y,-cos(a)*sqrt(1.-y*y)),0.);
 o=mix(textureLod(old,uv,0.),fresh,share);
}`)
 // The same for what the eye sees, while one sky turns into another.
 const blendP=g.program(cover,`
uniform sampler2D view,old;uniform float share;uniform vec2 size;uniform mat3 aim;uniform vec4 lens;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/size;vec3 d=normalize(aim*vec3((u*2.-1.)*lens.xy+lens.zw,-1.));
 o=mix(textureLod(old,vec2(atan(d.x,-d.z)*.15915494+.5,sqrt(max(d.y,0.))),0.),textureLod(view,u,0.),share);}`)
 // How much sun reaches the water, 32 km wide around the floats.
 const shadeP=g.program(cover,look+`
out vec4 o;uniform vec2 here;
void main(){
 vec2 p=here+(gl_FragCoord.xy/256.-.5)*32.;float v=mapKind>.5?cloudAt(vec3(p.x,0.,p.y),0.):0.;
 // Much light finds its way through a cloud by bouncing, so only the core of a shadow is dark.
 o=vec4(mapKind>.5?mix(exp(-11.*v),1./(1.+4.5*v),.5):smoothstep(.10,.8,textureLod(light,vec3(p/WIDE,.35/HIGH),0.).r));
}`)
 const dome=()=>{const t=g.texture(gl.TEXTURE_2D,gl.RGBA16F,WIDE,WIDE/4,0,{mips:true});gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);return {t,f:g.frame([[t]])}}
 const pair=[dome(),dome()],past=dome(),shade=g.texture(gl.TEXTURE_2D,gl.RGBA8,256,256),shadeF=g.frame([[shade]])
 let on=0,share=1,want=0,seed=7,sown=7,ready=false,dead=false,seen:Tex[]=[],mixed:{t:Tex,f:WebGLFramebuffer,w:number,h:number}|undefined,shades=0,since=9,direct=1,fresh=false
 let air:Partial<Weather>={},set_=''
 const domes=()=>({domeA:pair[0].t,domeB:pair[1].t,domeMix:clouds.probe.mix,domeWide:WIDE})
 function tidy(){gl.depthMask(true);gl.bindVertexArray(null);gl.disable(gl.SCISSOR_TEST)}
 return {clouds,
   get ready(){return !dead&&(ready||=clouds.compiled()===1)},get kind(){return on},get share(){return share},
   // The weather of the sea, in the words of the engine.
   aim(kind:number,s:Record<string,number>){
     want=kind
     air={sun:s.sun,azimuth:s.azimuth,cover:s.cloudy??.5,cirrus:Math.min(1.4,s.cirrus),mist:s.mist+.2,rays:.12+.5*Math.min(1,s.mist),level:.02,speed:.012*s.drift,stir:s.drift,banks:0,flash:0,halo:.6};seed=s.sown||7
   },
   // Null when the sea's own sky is all there is to see.
   run(v:Frame,own:Own){
     // Should anything fail here, the sea goes on under its own sky.
     try{return this.paint(v,own)}catch(e){dead=true;console.warn('Clouds unavailable',e);tidy();return null}
   },
   paint(v:Frame,own:Own){
     if(!this.ready||!want&&!on&&share>=1)return null
     if(want!==on||want&&seed!==sown){
       // Keep the sky of this moment, and let the next one grow into it.
       g.pass(domeP,past.f,WIDE,WIDE/4,{...(on?domes():own.domes),old:past.t===pair[0].t?pair[1].t:pair[0].t,ball:pair[0].t,house:0,share:1});g.mips(past.t)
       on=want;sown=seed;share=0;since=9;set_='';seen=[]
       if(on){clouds.set(air);clouds.grow(skyNames[on][0] as Kind,sown)}
     }
     share=v.now?1:Math.min(1,share+v.dt/3)
     const house=on>0,k=Math.min(1,Math.sqrt(3.2e6/(v.width*v.height)))*2/v.fine,w=Math.round(v.width*k),h=Math.round(v.height*k),p=v.project,lens=[1/p[0],1/p[5],p[8]/p[0],p[9]/p[5]],aim=[0,1,2,4,5,6,8,9,10].map(i=>v.aim[i])
     let view=own.sky
     if(house){
       since+=v.wait;const key=JSON.stringify(air)
       if(key!==set_&&(since>.35||v.now)){set_=key;since=0;clouds.set(air)}
       const eye=v.eye.map(x=>x*.001);clouds.draw({width:w,height:h,aim,lens,eye},v.dt,v.wait)
       if(v.now){for(let i=0;i<5;i++)clouds.draw({width:w,height:h,aim,lens,eye},0,0);clouds.ballNow()}
       view=clouds.picture!
     }
     // Light and mirror image.
     const b=clouds.probe,now=[b.a,b.b];fresh=false
     if(v.now||!house||share<1)seen=[]
     // The later of two spheres becomes the earlier one: turn the pair around instead of drawing it again.
     else if(seen[1]&&seen[1]===now[0]&&seen[0]!==now[0]){pair.reverse();seen=[now[0]]}
     for(let i=0;i<2;i++)if(seen[i]!==now[i]){g.pass(domeP,pair[i].f,WIDE,WIDE/4,{...own.domes,old:past.t,ball:now[i],house:+house,share});g.mips(pair[i].t);seen[i]=now[i];fresh=true}
     if(share<1)seen=[]
     if(house&&(v.now||shades++%3===0)){const p=clouds.here;g.pass(shadeP,shadeF,256,256,{...clouds.uniforms,here:[p[0],p[2]]})}
     direct+=((house?.16+.84*clouds.shade:1)-direct)*(v.now?1:1-Math.exp(-1.5*v.wait))
     let out=view
     if(view&&share<1){
       if(!mixed||mixed.w!==w||mixed.h!==h){if(mixed){g.free(mixed.t);g.drop(mixed.f)}const t=g.texture(gl.TEXTURE_2D,gl.RGBA16F,w,h);mixed={t,f:g.frame([[t]]),w,h}}
       g.pass(blendP,mixed.f,w,h,{view,old:past.t,share:share*share*(3-2*share),size:[w,h],aim,lens});out=mixed.t
     }
     tidy()
     return {sky:out,domes:domes(),shade:house?shade:null,direct,own:!house,fresh}
   },
   dispose(){clouds.dispose()}}
}
