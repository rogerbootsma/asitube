import * as T from 'three'
import type {Sky} from './sky'

// Lightning in the thunderstorms of the night side, as astronauts see it: not
// the bolt itself but a storm that lights up from inside, a hot heart with a
// wide violet glow in the ice above it, a few strokes in quick succession.
//
// It is laid over the finished picture. The clouds themselves are refined over
// several frames, which is far too slow for something that lasts a tenth of a
// second. So a flash is a patch lying flat on top of the clouds. The card looks
// up in the weather map whether there is a storm at that spot, and drops the
// patch if not. By day, and where nothing flashes, this costs nothing.
const room=34,wide=62 // km between possible hearts; half the size of a patch
const vertex=`
uniform sampler2D weather;
uniform vec4 skyBox,sunPatch;
uniform mat4 toPicture;
uniform vec3 eyeAt;
uniform float lane,sea;
attribute vec3 heart; // place on the map in km, brightness
varying vec2 km;
varying float power;
vec3 onGlobe(vec2 q){
  if(lane>-1e8){float a=(q.x-lane)/6371.,s=q.y/6371.;return vec3(sqrt(1.-s*s)*sin(a),s,sqrt(1.-s*s)*cos(a));}
  return normalize(vec3(q,6371.));
}
void main(){
  km=position.xy*${wide.toFixed(1)};
  vec2 at=(heart.xy-skyBox.xy)/skyBox.zw*.5+.5;
  float storm=textureLod(weather,at,2.5).a;
  power=heart.z*(sea>.5?smoothstep(.80,.95,storm):smoothstep(.10,.35,storm)*(.30+.70*smoothstep(.49,.60,storm)));
  vec3 n=onGlobe(heart.xy);
  power*=1.-smoothstep(-.10,.05,dot(n,normalize(sunPatch.xyz)));
  gl_Position=vec4(2.,2.,2.,1.);
  // Nothing to see by day, without a storm, or behind the horizon.
  if(power<.01||min(at.x,at.y)<.02||max(at.x,at.y)>.98||dot(n,eyeAt)<1.)return;
  gl_Position=toPicture*vec4(onGlobe(heart.xy+km)*(1.+10.6/6371.),1.);
}`
const fragment=`
precision highp float;
uniform sampler2D sheet,earth;
uniform float dimmer;
varying vec2 km;
varying float power;
void main(){
  ivec2 px=ivec2(gl_FragCoord.xy);
  vec4 seen=texelFetch(earth,px,0);
  if(seen.a<0.)discard; // the cabin is in front
  float cloud=clamp(texelFetch(sheet,px,0).a,0.,1.),r=dot(km,km),rim=1.-smoothstep(.55,1.,r/${(wide*wide).toFixed(1)});
  // Folds that the moon shows are thick, so the light within shows them too.
  float relief=clamp(dot(seen.rgb,vec3(.3,.5,.2))/(.012+.085*cloud),.40,1.75);
  vec3 glow=vec3(.80,.87,1.06)*(1.0*exp(-r/70.)+.34*exp(-r/430.))+vec3(.17,.09,.36)*exp(-r/900.);
  gl_FragColor=vec4(min(vec3(.97),glow*power*rim*dimmer*(cloud*relief+.05)),1.);
}`
const most=256
const dice=(x:number,y:number,k:number)=>{
  let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(k,1274126177)
  h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,2246822519)
  return ((h^h>>>16)>>>0)/4294967296
}
export class Lightning{
  private heart=new T.InstancedBufferAttribute(new Float32Array(most*3),3)
  private shape=new T.InstancedBufferGeometry()
  private material:T.ShaderMaterial
  private scene=new T.Scene()
  private camera=new T.Camera()
  constructor(private sky:Sky,dimmer:T.IUniform){
    const plane=new T.PlaneGeometry(2,2),g=this.shape,u=sky.uniforms
    g.index=plane.index;g.setAttribute('position',plane.getAttribute('position'));g.setAttribute('heart',this.heart)
    this.heart.setUsage(T.DynamicDrawUsage)
    this.material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,depthTest:false,depthWrite:false,
      blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcColorFactor,
      uniforms:{weather:u.weather,skyBox:u.skyBox,sunPatch:u.sunPatch,eyeAt:u.eyeAt,sheet:u.sheet,toPicture:{value:sky.place},lane:{value:0},sea:{value:0},earth:{value:null},dimmer}})
    const m=new T.Mesh(g,this.material);m.frustumCulled=false;this.scene.add(m)
  }
  private ready=false
  prepare(gl:T.WebGLRenderer){void gl.compileAsync(this.scene,this.camera).catch(()=>{}).then(()=>{this.ready=true})}
  // Call it after the cabin. seconds: time in flight.
  draw(gl:T.WebGLRenderer,earth:T.Texture,seconds:number){
    const u=this.sky.uniforms,sun=u.sunPatch.value as T.Vector4,ship=u.sunShip.value as T.Vector2,breeze=u.breeze.value as T.Vector2
    if(!this.ready||u.opacity.value<=0||(!(u.skyMix.value as T.Vector4).z&&!u.ocean.value)||sun.z>.12)return
    const x=Math.floor((ship.x-breeze.x)/room),y=Math.floor((ship.y-breeze.y)/room),far=19,to=this.heart.array as Float32Array
    let n=0
    for(let j=y-far;j<=y+far;j++)for(let i=x-far;i<=x+far&&n<most;i++){
      const beat=seconds*.5+dice(i,j,-1)*19,turn=Math.floor(beat),at=beat-turn
      if(at>.45||dice(i,j,turn*4)<.52)continue
      const third=.17+.1*dice(i,j,turn*4+1)
      const strokes=Math.exp(-26*at)+(at>.09?.8*Math.exp(-30*(at-.09)):0)+(at>third?Math.exp(-17*(at-third)):0)
      if(strokes<.02)continue
      to[n*3]=(i+.2+.6*dice(i,j,turn*4+2))*room+breeze.x;to[n*3+1]=(j+.2+.6*dice(i,j,turn*4+3))*room+breeze.y
      to[n*3+2]=strokes*(.55+.9*dice(j,i,turn));n++
    }
    if(!n)return
    this.shape.instanceCount=n;this.heart.needsUpdate=true
    const m=this.material.uniforms,auto=gl.autoClear
    m.toPicture.value=this.sky.place;m.lane.value=u.lap.value?u.lane.value:-1e9;m.sea.value=u.ocean.value;m.earth.value=earth
    gl.autoClear=false;gl.render(this.scene,this.camera);gl.autoClear=auto
  }
}
