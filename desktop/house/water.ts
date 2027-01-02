import * as T from 'three'
import {base} from './light'
import {bankGLSL} from './clouds/banks'
import {pool,screen} from './plan'

// The pool between the front seats and the film: small waves, a bed of jade tiles with the net of light that waves throw
// on it, and a mirror: the house, the creatures and the film are drawn once more, seen from under the water.
// Before a film is chosen: the sun comes up behind a planet, as in the first Cloud House.
const idle=`vec3 idle(vec2 v,float t){
  vec2 p=(v-.5)*vec2(1.7778,1.);float d=length(p+vec2(0.,.287)),h=max(0.,d-.461),rise=.29*sin(t*.17),light=length(p-vec2(rise,.16-rise*rise)),rnd=fract(sin(dot(floor(p*670.),vec2(91.4,49.1)))*41563.);
  vec3 c=vec3(.014,.036,.091)+vec3(.085,.44,.99)*exp(-17.*h);c+=vec3(.97,.64,.27)*exp(-8.*light)*2.+.82*smoothstep(.998,1.,rnd);
  c=mix(vec3(.006,.009,.033),c,smoothstep(.455,.462,d));return min(c+vec3(1.,.62,.16)*exp(-220.*abs(d-.461))*.17/(light+.012),vec3(1.));
}`
const f=(v:number)=>v.toFixed(4)
export function createPool(uniforms:Record<string,T.IUniform>,film:T.IUniform<T.Texture>,lite:boolean){
  const target=new T.WebGLRenderTarget(lite?512:1024,lite?288:576,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),view=new T.Matrix4(),time={value:0},glow={value:1}
  const [a,b]=pool.half,r=pool.round
  const surface=new T.Mesh(new T.PlaneGeometry(2*(a+r),2*(b+r)).rotateX(-Math.PI/2).translate(0,pool.water,pool.z),new T.RawShaderMaterial({name:'pool',glslVersion:T.GLSL3,uniforms:{...uniforms,mirrorMap:{value:target.texture},poolView:{value:view},time,glow},
    vertexShader:'precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;out vec3 P;void main(){P=position;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}',
    fragmentShader:`precision highp float;precision highp int;precision highp sampler2D;precision highp samplerCube;
in vec3 P;layout(location=0) out vec4 pixel;uniform vec3 cameraPosition,skyUp,skyMid,skyDown;uniform mat4 poolView;uniform sampler2D mirrorMap;uniform float time,glow,probing;
${base}${bankGLSL}
uniform float bankScale;
float waves(vec2 p){return texture(tile,p*.16+time*vec2(.011,.016)).b*.62+texture(tile,p*.37-time*vec2(.021,.012)).b*.26+texture(tile,p*.95+time*vec2(-.03,.041)).b*.085;}
// Where many rays meet on the bed the water draws bright, wandering lines.
float net(vec2 p,float blur){
  vec2 q=p+.24*(texture(tile,p*.21+time*vec2(.010,-.013)).bb-.5);float v=0.;
  for(int i=0;i<2;i++){float s=i==0?.33:.52;vec4 t=textureLod(tile,q*s+(i==0?1.:-1.)*time*vec2(.013,.017)+float(i)*.37,2.5+blur);v+=pow(1.-min(1.,abs(t.b-.5)*(i==0?7.:8.5)),3.);}
  return v;
}
void main(){
  vec2 o=abs(P.xz-vec2(0.,${f(pool.z)}))-vec2(${f(a)},${f(b)});if(length(max(o,0.))>${f(r)})discard;
  vec3 V=cameraPosition-P;float far=length(V);V/=far;
  const float e=.05;float h=waves(P.xz);vec2 g=vec2(waves(P.xz+vec2(e,0.))-h,waves(P.xz+vec2(0.,e))-h)/e;
  vec3 N=normalize(vec3(-g.x*.062,1.,-g.y*.062));float nv=max(.02,dot(N,V));
  vec3 ray=refract(-V,N,.7502);float deep=.96/max(.36,-ray.y);vec2 bed=P.xz+ray.xz*deep;
  // Near the rim one sees its side instead of the bed.
  vec2 side=abs(bed-vec2(0.,${f(pool.z)}))-vec2(${f(a)},${f(b)});float out_=length(max(side,0.))-${f(r)},up=clamp(out_/max(length(ray.xz),.02)*max(.36,-ray.y),0.,.92);
  vec2 cell=(up>.01?vec2(bed.x+bed.y,up):bed)*6.25,t=abs(fract(cell)-.5);float px=length(fwidth(bed))*6.25;
  float line=smoothstep(.455-px,.49,max(t.x,t.y))*(1.-smoothstep(.15,.7,px)),tone=texture(tile,floor(cell)*.0371).b;
  vec3 stone=mix(vec3(.022,.150,.165),vec3(.050,.27,.27),smoothstep(.3,.7,tone));stone=mix(stone,vec3(.34,.52,.49),line*.55);
  vec3 sunny=sunTone*max(0.,sunWay.y)*sunAt(P+vec3(0.,.02,0.),vec3(0.,1.,0.));
  vec3 soft=skyUp*.50+skyMid*.25;
  vec3 in_=stone*(soft+sunny*(.50+.95*net(bed*.72+sunWay.xz*.3,1.+px*.3)));
  // The ring of light under the rim, and the film overhead.
  float rim=smoothstep(.75,.0,-(length(max(o,0.))+min(max(o.x,o.y),0.)-${f(r)}));
  in_+=globes*.36*(stone*.9+.035)*vec3(.55,.92,1.)*(.20+.85*rim*rim)*(.85+.3*net(bed*.9,1.6));
  vec3 arrow=filmArrow(P+vec3(0.,.05,0.));if(filmOn>.5)in_+=stone*textureLod(film,vec2(.5),8.).rgb*filmGain*wide(arrow,vec3(0.,1.,0.))*1.3;
  in_*=exp(-vec3(.62,.10,.13)*(deep*(1.-up*.6)));
  vec3 R=reflect(-V,N);vec4 q=poolView*vec4(P+vec3(N.x,0.,N.z)*min(far,4.)*.55,1.);vec2 uv=q.xy/q.w*.5+.5;
  vec3 back=textureLod(mirrorMap,clamp(uv,.002,.998),0.).rgb;float edge=smoothstep(.44,.5,max(abs(uv.x-.5),abs(uv.y-.5)));back=mix(back,heaven(R,.15),edge);
  float F=.035+.965*pow(1.-nv,4.);vec3 c=mix(in_,back,F)+sunTone*sunAt(P+vec3(0.,.02,0.),vec3(0.,1.,0.))*min(60.,gloss(max(0.,dot(N,normalize(V+sunWay))),.075)*.06);
  if(banks[0].w>0.&&probing<.5){vec3 v=P-cameraPosition;vec4 m=bankOver(cameraPosition*bankScale,v/far,far*bankScale,fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));c=c*m.a+m.rgb;}
  pixel=vec4(probing>.5?c:develop(c),1.);
}`}))
  surface.frustumCulled=false;surface.matrixAutoUpdate=false
  // The film as the water sees it.
  const picture=new T.Mesh(new T.PlaneGeometry(screen.half*2,screen.high*2).translate(screen.x,screen.y,screen.z+.004),new T.RawShaderMaterial({name:'film in the pool',glslVersion:T.GLSL3,uniforms:{film,filmGain:uniforms.filmGain,filmOn:uniforms.filmOn,time},vertexShader:'precision highp float;in vec3 position;in vec2 uv;uniform mat4 projectionMatrix,viewMatrix;out vec2 v;void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;in vec2 v;out vec4 o;uniform sampler2D film;uniform float filmGain,filmOn,time;'+idle+'void main(){o=vec4(filmOn>.5?texture(film,v).rgb*filmGain*.62:pow(idle(v,time),vec3(2.2))*.8,1.);}'}))
  picture.frustumCulled=false;picture.matrixAutoUpdate=false
  // And as a picture in the room, for when the player itself cannot lie there: seen from the side, past heads, or from behind the bar.
  const shown=new T.Mesh(picture.geometry,new T.RawShaderMaterial({name:'film in the room',glslVersion:T.GLSL3,uniforms:{film,filmOn:uniforms.filmOn,time},vertexShader:picture.material.vertexShader,fragmentShader:'precision highp float;in vec2 v;out vec4 o;uniform sampler2D film;uniform float filmOn,time;'+idle+'void main(){if(filmOn<.5){o=vec4(idle(v,time),1.);return;}vec3 c=clamp(texture(film,v).rgb,0.,1.);o=vec4(mix(c*12.92,1.055*pow(c,vec3(.4166667))-.055,step(.0031308,c)),1.);}'}))
  shown.frustumCulled=false;shown.matrixAutoUpdate=false;shown.visible=false
  const eye=new T.PerspectiveCamera(),plane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4(),aim=new T.Vector3(),box=new T.Box3(new T.Vector3(-a-r,0,pool.z-b-r),new T.Vector3(a+r,.1,pool.z+b+r)),cone=new T.Frustum(),both=new T.Matrix4()
  return {surface,picture,shown,target,time,glow,
    seen(camera:T.PerspectiveCamera){return camera.position.y>pool.water&&cone.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).intersectsBox(box)},
    // draw: paints the house for this eye.
    reflect(renderer:T.WebGLRenderer,camera:T.PerspectiveCamera,draw:(eye:T.PerspectiveCamera)=>void){
      const y=pool.water*2;eye.copy(camera);camera.getWorldDirection(aim).add(camera.position);aim.y=y-aim.y;eye.position.y=y-camera.position.y;eye.up.set(0,1,0).applyQuaternion(camera.quaternion);eye.up.y*=-1;eye.lookAt(aim);eye.updateMatrixWorld()
      plane.set(new T.Vector3(0,1,0),-pool.water).applyMatrix4(eye.matrixWorldInverse);clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
      const m=eye.projectionMatrix.elements;q.set((Math.sign(clip.x)+m[8])/m[0],(Math.sign(clip.y)+m[9])/m[5],-1,(1+m[10])/m[14]);clip.multiplyScalar(2/clip.dot(q));m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w
      view.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
      const was=renderer.getRenderTarget();renderer.setRenderTarget(target);draw(eye);renderer.setRenderTarget(was)
    },
    dispose(){target.dispose();surface.geometry.dispose();surface.material.dispose();picture.geometry.dispose();picture.material.dispose();shown.material.dispose()},
  }
}
