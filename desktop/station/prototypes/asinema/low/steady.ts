import * as T from 'three'
import type {Cover} from './cover'
import {clock_} from './clock'

// Keeps the Earth still. Fields, waves, snow on ridges and city lights are finer
// than the pixels of a screen. Drawn afresh every frame, each pixel hits another
// part of them, and the picture sparkles.
//
// Here every frame looks through a slightly shifted spot of each pixel. Next to
// its colour each pixel stores how high its subject lies. With that, the subject
// can be found back exactly in the last picture, however the ship flies or the
// viewer turns, and the new sample flows into the old ones. After a quarter of a
// second every pixel is the mean of about twenty samples, spread over its area.
const samples=16
const steadyMain=`
precision highp float;
uniform sampler2D now,was;
uniform mat4 aim,back,backSky; // pixel to ray; place and direction to the last picture
uniform mat3 ground_; // ship to the map of the storms
uniform vec4 eyes[2];
uniform vec3 up,windStep; // windStep: how far the clouds of the wide map drifted since
uniform vec2 nudge,grid; // how far the samples lie off the middle; size of their grid
uniform float R,lift,share,stormTime,fresh,steady;
varying vec2 st;
// Speed of a storm at r km from its eye, as in sky.ts.
TURNING
// Luminance keeps single bright specks from outweighing everything else.
float calm(vec3 c){return 1./(1.+max(c.r,max(c.g,c.b)));}
void main(){
  // The samples may be sparser than the screen. Over time they still reach
  // every pixel, because they fall on other spots each time.
  ivec2 px=ivec2(gl_FragCoord.xy),last=ivec2(grid)-1;
  vec2 size=vec2(textureSize(was,0)),ratio=size/grid,mid_=gl_FragCoord.xy/ratio-nudge;
  ivec2 cell_=ivec2(floor(mid_));
  // The new samples around this pixel, weighed by how close they really are.
  vec3 sum=vec3(0.),mean=vec3(0.),square=vec3(0.),lo=vec3(1e3),hi=vec3(-1e3);
  float total=0.,n=0.,best=-1.,km=0.,low=1e3,top_=-1.;
  for(int i=0;i<9;i++){
    ivec2 o=ivec2(i%3-1,i/3-1),id=cell_+o;
    if(any(lessThan(id,ivec2(0)))||any(greaterThan(id,last)))continue;
    vec4 t=texelFetch(now,id,0);
    if(t.a<0.)continue;
    vec2 off=(vec2(id)+.5-mid_)*ratio;
    float w=exp(-3.2*dot(off,off));
    if(w>best){best=w;km=t.a;}
    float k=w*calm(t.rgb);
    sum+=k*t.rgb;total+=k;
    mean+=t.rgb;square+=t.rgb*t.rgb;n++;
    low=min(low,t.a);top_=max(top_,t.a);
    lo=min(lo,t.rgb);hi=max(hi,t.rgb);
  }
  // Nothing but cabin in this frame. Along its rim the next one may see past it,
  // so as long as the viewer sits still the old value stays.
  if(n<1.){gl_FragColor=fresh<.5&&steady>.5?texelFetch(was,px,0):vec4(0.,0.,0.,-1.);return;}
  vec3 colour=sum/total;
  if(fresh>.5){gl_FragColor=vec4(colour,km);return;}
  vec3 d=normalize((aim*vec4(st*2.-1.,1.,1.)).xyz);
  vec4 p;
  // Stars, air and aurora belong to the ship's view of the horizon.
  if(km>200.)p=backSky*vec4(d,0.);
  else{
    float top=km/6371.,b=-R*dot(up,d),c=(lift-top)*(R+1.+top);
    // Distance to that height. This form keeps its precision close by.
    float root=sqrt(max(0.,b*b-c)),far_=c/max(1e-5,b+root);
    vec3 rel=far_*d;
    rel-=windStep*smoothstep(0.,3.,km);
    if(stormTime!=0.&&km>1.){
      vec3 at=ground_*(R*up+rel);
      vec2 q=at.xy/at.z*6371.;
      vec4 eye=length(q-eyes[0].xy)<length(q-eyes[1].xy)?eyes[0]:eyes[1];
      vec2 off=q-eye.xy;float r=length(off);
      if(r<900.)rel+=vec3(smoothstep(1.,6.,km)*stormTime*eye.w/44.*turning(r,eye.z)*vec2(off.y,-off.x)/6371.*at.z,0.)*ground_;
    }
    p=back*vec4(rel,1.);
  }
  vec2 uv=p.xy/max(1e-6,p.w)*.5+.5;
  // In a rush single samples would show as teeth: use a softer mean of them.
  if(ratio.x>1.01)colour=mix(colour,mean/n,.75*smoothstep(8.,20.,length((uv-st)*size)));
  // At the very edge of the screen, make do with the outermost pixels.
  vec2 kept_=clamp(uv,.5/size,1.-.5/size);
  float moved=length((uv-st)*size);
  if(length((uv-kept_)*size)<2.5)uv=kept_;
  if(p.w<=0.||uv!=kept_){gl_FragColor=vec4(colour,km);return;}
  vec3 old;float then_;
  vec4 s=vec4(0.);float w=0.,whole=1.;
  {
    vec2 at=uv*size-.5,cell=floor(at),f=at-cell;
    for(int i=0;i<4;i++){
      vec2 o=vec2(float(i&1),float(i>>1));
      vec4 t=texelFetch(was,ivec2(cell+o),0);
      float held=step(0.,t.a),k=abs(1.-o.x-f.x)*abs(1.-o.y-f.y)*held;
      s+=k*t;w+=k;whole*=held;
    }
  }
  if(whole<.5){
    // Beside the cabin, use only the pixels that hold sky.
    if(w<.15){gl_FragColor=vec4(colour,km);return;}
    s/=w;old=s.rgb;then_=s.a;
  }else{
    // Between pixels a cubic keeps the picture sharp, however often it is
    // passed on. Nine bilinear reads, of which the corners do not count.
    vec2 at=uv*size,cell=floor(at-.5)+.5,f=at-cell;
    vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2;
    vec2 a=(cell-1.)/size,m=(cell+w2/w12)/size,z=(cell+2.)/size;
    vec4 c0=texture2D(was,vec2(m.x,a.y)),c1=texture2D(was,vec2(a.x,m.y)),c2=texture2D(was,m),c3=texture2D(was,vec2(z.x,m.y)),c4=texture2D(was,vec2(m.x,z.y));
    float k0=w12.x*w0.y*step(0.,c0.a),k1=w0.x*w12.y*step(0.,c1.a),k2=w12.x*w12.y,k3=w3.x*w12.y*step(0.,c3.a),k4=w12.x*w3.y*step(0.,c4.a);
    old=max(vec3(0.),(k0*c0.rgb+k1*c1.rgb+k2*c2.rgb+k3*c3.rgb+k4*c4.rgb)/(k0+k1+k2+k3+k4));
    then_=s.a/w;
  }
  // The same subject at the same height may differ a good deal from the new
  // samples: that is the sparkle to be averaged. Anything else has moved, and
  // must stay within what the new samples allow, so that nothing leaves a trail.
  float same=1.-smoothstep(.4,2.5,max(low-then_,then_-top_));
  mean/=n;vec3 spread=sqrt(max(vec3(0.),square/n-mean*mean));
  vec3 room=mix(spread*.25+.004,spread*1.6+.03,same);
  vec3 fair=clamp(old,min(lo,mean-spread)-room,max(hi,mean+spread)+room);
  // While the view is calm, even a real change fades in over a few frames, so
  // that nothing can blink. In a quick turn it has to be instant.
  old=mix(mix(old,fair,.22),fair,smoothstep(3.,14.,moved));
  // A pixel that no sample came close to mostly keeps what it has.
  float part=share*mix(1.,clamp(best*1.35,.12,1.),step(1.01,ratio.x));
  float a=part*calm(colour),z_=(1.-part)*calm(old);
  gl_FragColor=vec4((a*colour+z_*old)/(a+z_),km);
}`
export class Steady{
  private now=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  private kept=[0,1].map(()=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter}))
  private outline=new T.ShaderMaterial({vertexShader:'attribute vec3 offset;void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position+offset,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.,0.,0.,-1.);}',side:T.DoubleSide})
  private mix:T.ShaderMaterial
  private flat=new T.Scene()
  private camera=new T.Camera()
  private view=new T.Scene()
  private box:T.Mesh
  private page:T.Mesh
  private plain:T.BufferGeometry
  private last?:{lon:number;wind:T.Vector2;turn:T.Matrix4;camera:T.Matrix4;eye:T.Vector3;frame:T.Matrix4;kind:string;R:number;time:number}
  private count=0
  // Most ground samples per frame, and the share of the pixels a slow card gets.
  most=4600000
  share=1
  // The part of both that is left while the view moves.
  ease=1
  constructor(private u:Record<string,T.IUniform>,turning:string,private cover:Cover){
    Object.assign(this.outline.defaultAttributeValues,{offset:[0,0,0]})
    u.nudge={value:new T.Vector2()};u.sparse={value:new T.Vector2(1,1)}
    this.mix=new T.ShaderMaterial({depthTest:false,depthWrite:false,blending:T.NoBlending,
      uniforms:{now:{value:this.now.texture},was:{value:null},aim:{value:new T.Matrix4()},back:{value:new T.Matrix4()},backSky:{value:new T.Matrix4()},ground_:{value:new T.Matrix3()},eyes:u.eyes,up:{value:new T.Vector3()},windStep:{value:new T.Vector3()},nudge:u.nudge,grid:{value:new T.Vector2(1,1)},R:u.R,lift:{value:0},share:{value:.1},stormTime:{value:0},fresh:{value:1},steady:{value:0}},
      vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:steadyMain.replace('TURNING',turning)})
    const page=new T.Mesh(new T.PlaneGeometry(2,2),this.mix)
    page.frustumCulled=false;this.flat.add(page);this.page=page;this.plain=page.geometry
    this.box=new T.Mesh(new T.BoxGeometry(2,2,2));this.box.frustumCulled=false;this.view.add(this.box)
  }
  // The finished picture, for cabin.ts to lay behind the windows.
  get picture(){return this.kept[0].texture}
  prepare(gl:T.WebGLRenderer,camera:T.Camera,planet:T.ShaderMaterial){
    const before=gl.getRenderTarget(),scene=new T.Scene(),m=new T.Mesh(this.box.geometry,planet),bare=new T.BufferGeometry();m.frustumCulled=false;bare.setAttribute('position',this.box.geometry.getAttribute('position'));scene.add(m,new T.Mesh(bare,this.outline))
    gl.setRenderTarget(this.now);const jobs:Promise<unknown>[]=[gl.compileAsync(scene,camera).then(()=>clock_.note('ground'))]
    gl.setRenderTarget(this.kept[0]);jobs.push(gl.compileAsync(this.flat,this.camera))
    gl.setRenderTarget(before)
    return Promise.all(jobs)
  }
  // dt: seconds since the last picture. restart: this one has nothing to do with
  // it. share: weight of the new samples, if not to follow from dt.
  draw(gl:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,space:T.Mesh,hidden:T.Object3D[],dt:number,restart=false,share=0){
    const u=this.u,m=this.mix.uniforms,before=gl.getRenderTarget(),auto=gl.autoClear
    const size=gl.getDrawingBufferSize(new T.Vector2())
    if(this.now.width!==size.x||this.now.height!==size.y){for(const t of [this.now,...this.kept])t.setSize(size.x,size.y);restart=true}
    space.updateMatrixWorld();camera.updateMatrixWorld()
    const R=u.R.value as number,tilt=Math.acos(1/R)+.355,lap=u.lap.value>0
    const lon=lap?u.lane.value/6371:u.region.value.x-u.patchAt.value.x,lat=lap?0:u.region.value.y,at=lap?0:u.patchAt.value.y
    // Ship axes: ahead (east), left (north), up, as they point in the cabin.
    const ship=(a:number,b:number,c:number)=>new T.Vector3(a,b*Math.sin(tilt)+c*Math.cos(tilt),-b*Math.cos(tilt)+c*Math.sin(tilt))
    const sa=Math.sin(-lon),ca=Math.cos(-lon),sp=Math.sin(at),cp=Math.cos(at),sr=Math.sin(lat),cr=Math.cos(lat)
    const U=lap?ship(sa,0,ca):ship(cp*sa,cr*sp-sr*cp*ca,sr*sp+cr*cp*ca),E=lap?ship(ca,0,-sa):ship(ca,sr*sa,-cr*sa),N=new T.Vector3().crossVectors(U,E)
    // From the cabin to axes that stay with the Earth.
    const frame=new T.Matrix4().makeBasis(E,N,U).transpose(),up=ship(0,0,1),eye=up.clone().multiplyScalar(R)
    const turn=new T.Matrix4().extractRotation(camera.matrixWorldInverse).multiply(new T.Matrix4().extractRotation(space.matrixWorld))
    const straight=camera.projectionMatrix.clone(),picture=straight.clone().multiply(turn)
    const kind=[u.lap.value,u.ocean.value,u.close.value].join(),last=this.last
    if(!last||last.kind!==kind||Math.abs(R/last.R-1)>.02)restart=true
    else{
      // A place now, relative to the ship, to the same place relative to the
      // ship back then. Worked out here, in double precision.
      const change=last.frame.clone().transpose().multiply(frame),step=eye.clone().applyMatrix4(change).sub(last.eye)
      if(step.length()>.02)restart=true
      m.back.value.copy(last.camera).multiply(change.setPosition(step))
      m.backSky.value.copy(last.camera)
    }
    // The aim of the unshifted picture.
    m.aim.value.copy(turn).transpose().multiply(camera.projectionMatrixInverse)
    m.up.value.copy(up);m.lift.value=R-1;m.ground_.value.setFromMatrix4(frame)
    m.stormTime.value=u.ocean.value&&last?u.pulse.value-last.time:0
    // The same length of memory in seconds, whatever the frame rate.
    m.share.value=share||Math.min(.14,Math.max(.03,1-Math.exp(-dt/.25)));m.fresh.value=restart?1:0
    // What a post hides is out of date at once when the ship races.
    m.steady.value=last&&last.turn.equals(camera.matrixWorldInverse)&&Math.abs(lon-last.lon)*6371<(R-1)*6371*.003?1:0
    // From above 350 km the clouds are flat patterns that travel with the wind.
    const wind=u.windTravel.value as T.Vector2
    m.windStep.value.set(0,0,0)
    if(!u.close.value&&last)m.windStep.value.copy(ship(wind.x-last.wind.x,wind.y-last.wind.y,0)).multiplyScalar(.0705)
    this.last={lon,wind:wind.clone(),turn:camera.matrixWorldInverse.clone(),camera:picture,eye,frame,kind,R,time:u.pulse.value}
    const halton=(i:number,b:number)=>{let f=1,r=0;while(i){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r}
    if(restart)this.count=0
    const k=this.count++%samples,jx=k?halton(k,2)-.5:0,jy=k?halton(k,3)-.5:0
    u.nudge.value.set(jx,jy)
    // A still or new picture gets a sample for every pixel.
    const part=restart||share||!u.close.value?1:Math.min(1,Math.sqrt(Math.min(this.share,this.most/(size.x*size.y))*this.ease))
    const gw=Math.round(size.x*part),gh=Math.round(size.y*part)
    m.grid.value.set(gw,gh);u.sparse.value.set(gw/size.x,gh/size.y)
    this.now.viewport.set(0,0,gw,gh);this.now.scissor.set(0,0,gw,gh);this.now.scissorTest=true
    camera.projectionMatrix.elements[8]+=jx*2/gw;camera.projectionMatrix.elements[9]+=jy*2/gh
    // The cabin first, for its depth only: what it hides is never drawn.
    const shown=hidden.map(o=>o.visible),override=scene.overrideMaterial
    for(const o of hidden)o.visible=false
    space.visible=false;scene.overrideMaterial=this.outline
    gl.autoClear=false
    gl.setRenderTarget(this.now);gl.clear();this.cover.block(gl);gl.render(scene,camera)
    ;(gl.getContext() as WebGL2RenderingContext).clearBufferfv(6144,0,[0,0,0,-1])
    scene.overrideMaterial=override;hidden.forEach((o,i)=>{o.visible=shown[i]});space.visible=true
    this.box.quaternion.copy(space.quaternion);this.box.material=space.material
    clock_.run('ground and air',()=>gl.render(this.view,camera))
    camera.projectionMatrix.copy(straight)
    this.kept.reverse()
    m.was.value=this.kept[1].texture
    if(this.cover.on)this.page.geometry=this.cover.frame
    gl.setRenderTarget(this.kept[0]);clock_.run('steadying',()=>gl.render(this.flat,this.camera))
    this.page.geometry=this.plain;this.cover.wipe(gl)
    gl.autoClear=auto;gl.setRenderTarget(before)
  }
}
