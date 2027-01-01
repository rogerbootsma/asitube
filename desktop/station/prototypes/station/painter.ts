import * as T from 'three'
import type {Cover} from '../asinema/low/cover'

// Draws the station and lays it over the finished picture of the Earth.
//
// Every frame looks through a slightly different spot of each pixel, and the
// frames flow into one mean. While you sit still that mean is exact. While you
// move, the last picture is first shifted to where everything is now (depth and
// both camera positions tell how), and kept within what the new frame shows
// around each pixel. So thin rails, ropes and leaves stay calm.
//
// The film is not part of that mean. The screen is a hole in the station's picture,
// and the film is put into it at the very end, sharp and on time.
const flat='void main(){gl_Position=vec4(position.xy,0.,1.);}'
const layMain=`
precision highp float;
uniform sampler2D earth,moon,film;
uniform mat4 back;
uniform vec3 eye,screenAt;uniform vec2 screenHalf,size;
uniform sampler2D halo;uniform float dimmer,shown,crisp,glow,scale;
vec3 plain(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 display(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(.4166667))-.055,step(.0031308,c));}
void main(){
  ivec2 px=ivec2(gl_FragCoord.xy);
  vec4 near=texelFetch(moon,px,0);
  vec3 c=vec3(0.);
  vec4 w=back*vec4(gl_FragCoord.xy/size*2.-1.,1.,1.);vec3 d=w.xyz/w.w-eye;
  float t=(screenAt.z-eye.z)/d.z;vec2 q=(eye+d*t).xy-screenAt.xy;
  vec2 uv=q/screenHalf*.5+.5,dx=dFdx(uv),dy=dFdy(uv);
  if(near.a<.998){
    if(t>0.&&d.z<0.&&all(lessThan(abs(q),screenHalf+.03)))c=display(textureGrad(film,clamp(uv,.0005,.9995),dx,dy).rgb*shown)*(1.-near.a);
    else{
      // Below 0: hidden behind the moon when it was drawn, so near its edge the
      // neighbours have to help out.
      ivec2 last=textureSize(earth,0)-1;vec4 s=texelFetch(earth,px,0);vec3 sum=vec3(0.);float n=0.;
      for(int i=0;i<4;i++){ivec2 o=i<2?ivec2(i*2-1,0):ivec2(0,i*2-5);vec4 k=texelFetch(earth,clamp(px+o,ivec2(0),last),0);if(k.a>=0.){sum+=k.rgb;n++;}}
      if(s.a<0.)s.rgb=n>0.?sum/n:vec3(0.);else if(n>0.)s.rgb+=clamp((s.rgb-sum/n)*crisp,-.05,.05);
      // The Earth came in fewer points than the picture has: join them softly, and give back the bite that costs.
      if(scale<1.){
        vec2 at=gl_FragCoord.xy*scale-.5,f=fract(at);ivec2 i=ivec2(floor(at));s=vec4(0.);sum=vec3(0.);float w=0.;n=0.;
        for(int k=0;k<16;k++){ivec2 o=ivec2(k&3,k>>2)-1;vec4 e=texelFetch(earth,clamp(i+o,ivec2(0),last),0);if(e.a<0.)continue;vec2 r=vec2(o)-f;float g=exp(-1.9*dot(r,r)),b=exp(-.75*dot(r,r));s.rgb+=e.rgb*g;w+=g;sum+=e.rgb*b;n+=b;}
        if(w>1e-4){s.rgb/=w;sum/=n;s.rgb+=clamp((s.rgb-sum)*(crisp+.55),-.07,.07);}else s.rgb=vec3(0.);
      }
      c=max(vec3(0.),s.rgb)*dimmer*(1.-near.a);
    }
  }
  float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
  c+=near.rgb;
  // The glow of the lamps, added as light.
  vec3 g=texture2D(halo,gl_FragCoord.xy/size).rgb*glow;
  if(g.r+g.g+g.b>.0004)c=display(plain(clamp(c,0.,1.))+g);
  gl_FragColor=vec4(c+grain/255.,1.);
}`
const flowMain=`
precision highp float;precision highp int;
uniform sampler2D once,before;uniform highp sampler2D depth;
uniform mat4 now,then_;uniform vec2 size,shake;uniform float share,scale,crowd;uniform bool moving,held;
// The small guests carry a mark in the fourth channel (241 of 255, nothing else has that). In the mean it becomes 1.5: solid, and
// somebody who moves. Around them the picture is renewed faster, also when you sit still, so that a quick glance stays sharp.
vec4 one(ivec2 q){vec4 c=texelFetch(once,q,0);if(crowd>.5&&abs(c.a-.94510)<.003)c.a=1.5;return c;}
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy),last=ivec2(size)-1;vec4 c;float share=share;bool moving=moving,alive=false,fresh=false;
  if(crowd>.5&&share<1.){
    ivec2 e=textureSize(once,0)-1,m=scale<1.?clamp(ivec2(floor(gl_FragCoord.xy*scale-shake)),ivec2(0),e):p;bool was=texelFetch(before,ivec2(gl_FragCoord.xy),0).a>1.2;
    for(int i=0;i<9&&!alive;i++)alive=one(clamp(m+ivec2(i%3-1,i/3-1),ivec2(0),e)).a>1.2;
    fresh=alive||was;if(fresh){moving=true;share=max(share,.24);}
  }
  // The station behind them was not drawn this time: its mean stays what it is.
  if(held&&!fresh){gl_FragColor=texelFetch(before,ivec2(gl_FragCoord.xy),0);return;}
  if(scale<1.){
    // Drawn with fewer points than the picture has. Every frame they fall on other spots; each spot
    // counts for the pixel it hits, so the mean still fills in the whole fine picture.
    last=textureSize(once,0)-1;vec2 o=gl_FragCoord.xy*scale-shake;p=clamp(ivec2(floor(o)),ivec2(0),last);c=vec4(0.);float w=0.,best=0.;
    for(int i=0;i<9;i++){ivec2 q=p+ivec2(i%3-1,i/3-1);vec2 r=vec2(q)+.5-o;float d=dot(r,r),g=exp(-3.2*d);c+=one(clamp(q,ivec2(0),last))*g;w+=g;best=max(best,exp(-1.6*d/(scale*scale)));}
    c/=w;if(share<1.)share=clamp(share*best/(1.75*scale*scale+.02),moving?.02:0.,moving?.35:1.);
  }else c=one(p);
  if(alive&&c.a>.93)c.a=1.5;
  if(share>=1.){gl_FragColor=c;return;}
  if(!moving){gl_FragColor=mix(texelFetch(before,ivec2(gl_FragCoord.xy),0),c,share);return;}
  vec4 lo=c,hi=c,sum=c,sq=c*c;float d=texelFetch(depth,p,0).r;
  for(int i=0;i<9;i++){if(i==4)continue;ivec2 q=clamp(p+ivec2(i%3-1,i/3-1),ivec2(0),last);vec4 n=one(q);lo=min(lo,n);hi=max(hi,n);sum+=n;sq+=n*n;d=min(d,texelFetch(depth,q,0).r);}
  vec4 w=now*vec4(gl_FragCoord.xy/size*2.-1.,d*2.-1.,1.),o=then_*vec4(w.xyz/w.w,1.);vec2 uv=o.xy/o.w*.5+.5;
  if(o.w<=0.||any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.)))){gl_FragColor=c;return;}
  // The earlier picture, sampled sharply between its pixels.
  vec2 at=uv*size,m=floor(at-.5)+.5,f=at-m,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,t0=(m-1.)/size,t3=(m+2.)/size,t12=(m+w2/w12)/size;
  vec4 h=textureLod(before,vec2(t12.x,t0.y),0.)*w12.x*w0.y+textureLod(before,vec2(t0.x,t12.y),0.)*w0.x*w12.y+textureLod(before,t12,0.)*w12.x*w12.y+textureLod(before,vec2(t3.x,t12.y),0.)*w3.x*w12.y+textureLod(before,vec2(t12.x,t3.y),0.)*w12.x*w3.y;
  h/=w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y;
  vec4 mid=sum/9.,wide=sqrt(max(vec4(0.),sq/9.-mid*mid))*(fresh?1.05:1.35)+.004,h0=h;
  h=clamp(h,max(lo,mid-wide),min(hi,mid+wide));
  // What no longer looks like it did a moment ago goes at once; what stays as it was is calmed.
  if(fresh)share=max(share,mix(share,.7,smoothstep(.012,.10,length(h0.rgb-h.rgb))));
  gl_FragColor=mix(h,c,share);
}`
// What shines by itself, small; then blurred wide by summing ever coarser copies of it.
const pickMain=`
precision highp float;uniform sampler2D from;uniform vec2 size;
void main(){vec3 s=vec3(0.);ivec2 p=ivec2(gl_FragCoord.xy)*4;for(int i=0;i<4;i++){vec4 c=texelFetch(from,min(p+ivec2(i&1,i>>1)*2+ivec2(0,i&1),ivec2(size)-1),0);float m=c.a<.975?0.:clamp((1.-c.a)/.0196,0.,1.);s+=pow(max(c.rgb,0.),vec3(2.2))*m;}gl_FragColor=vec4(s*.25,1.);}`
const wideMain=`
precision highp float;uniform sampler2D from;uniform vec2 size;
void main(){vec2 uv=gl_FragCoord.xy/size;vec3 s=vec3(0.);float w[6]=float[6](.10,.17,.21,.21,.18,.13);
  for(int l=1;l<7;l++){vec2 e=exp2(float(l))/size*.75;vec3 q=vec3(0.);for(int i=0;i<4;i++)q+=textureLod(from,uv+e*(vec2(i&1,i>>1)*2.-1.),float(l)).rgb;s+=q*.25*w[l-1];}
  gl_FragColor=vec4(s,1.);}`
// A part of the picture, from 0 to 1.
export type Part={x0:number;y0:number;x1:number;y1:number}
// While you sit still only the guests move. Then the station is drawn now and then, without them, and kept (fresh). In between it
// only says how far away it is, which costs little, and they are drawn in front of the kept picture, or behind a chair.
export type Layers={fresh:boolean;only(what:'station'|'guests'|'all'):void}
// Draw only there, and a few points around it.
function crop(t:T.WebGLRenderTarget,p:Part,rim:number){
  const x=Math.max(0,Math.floor(p.x0*t.width)-rim),y=Math.max(0,Math.floor(p.y0*t.height)-rim)
  t.scissor.set(x,y,Math.min(t.width,Math.ceil(p.x1*t.width)+rim)-x,Math.min(t.height,Math.ceil(p.y1*t.height)+rim)-y);t.scissorTest=true
}
export class Painter{
  private piece=new T.Box2()
  private once=new T.WebGLRenderTarget(4,4,{samples:4,generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter,stencilBuffer:true,resolveStencilBuffer:false,depthTexture:new T.DepthTexture(4,4,T.UnsignedInt248Type,undefined,undefined,undefined,undefined,undefined,undefined,T.DepthStencilFormat)})
  // The station without its guests, and which part of it is there.
  private calm?:T.WebGLRenderTarget
  private kept:Part|null=null
  private slow=0
  private under:T.Mesh<T.BufferGeometry,T.ShaderMaterial>
  private means=[0,1].map(()=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter}))
  private small=[0,1].map(i=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:i===0,minFilter:i===0?T.LinearMipmapLinearFilter:T.LinearFilter,magFilter:T.LinearFilter}))
  private turn=0
  private beats=0
  private view=new T.Matrix4()
  private then_=new T.Matrix4()
  // 1 while the small guests move (guests.ts).
  readonly crowd={value:0}
  // Off: a moving picture is the bare frame, as it was before.
  steady=true
  readonly uniforms
  private lay:T.ShaderMaterial
  private keep:T.ShaderMaterial
  private page:T.Mesh<T.BufferGeometry,T.ShaderMaterial>
  private plain:T.BufferGeometry
  // What the player of a film hides (cover.ts). After it has gone, the old picture there may not be trusted for a while.
  cover?:Cover
  private hid=false
  private doubt=0
  private flat=new T.Scene()
  private halos:T.ShaderMaterial[]
  private camera=new T.Camera()
  private seen=''
  private clearing=new T.Color()
  count=0
  // How many points are drawn for each one of the picture, along a side. Below 1 for slower cards.
  scale=1
  // How many frames the mean spans. Short where things move by themselves.
  longest=22
  constructor(film:T.IUniform,screen:{x:number;y:number;z:number;half:number;high:number},private beat:T.IUniform<number>){
    this.uniforms={earth:{value:null as T.Texture|null},moon:{value:null as T.Texture|null},film,back:{value:new T.Matrix4()},eye:{value:new T.Vector3()},screenAt:{value:new T.Vector3(screen.x,screen.y,screen.z)},screenHalf:{value:new T.Vector2(screen.half,screen.high)},size:{value:new T.Vector2()},dimmer:{value:1},shown:{value:1},crisp:{value:.35},scale:{value:1},halo:{value:null as T.Texture|null},glow:{value:.42}}
    const plain={depthTest:false,depthWrite:false}
    this.lay=new T.ShaderMaterial({vertexShader:flat,fragmentShader:layMain,...plain,blending:T.NoBlending,uniforms:this.uniforms})
    const p=this.once
    this.keep=new T.ShaderMaterial({vertexShader:flat,fragmentShader:flowMain,...plain,blending:T.NoBlending,uniforms:{once:{value:p.texture},depth:{value:p.depthTexture},before:{value:null},now:{value:new T.Matrix4()},then_:{value:this.then_},size:{value:new T.Vector2()},shake:{value:new T.Vector2()},scale:{value:1},share:{value:1},moving:{value:false},held:{value:false},crowd:this.crowd}})
    this.under=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:flat,fragmentShader:'uniform sampler2D calm;void main(){gl_FragColor=texelFetch(calm,ivec2(gl_FragCoord.xy),0);}',...plain,blending:T.NoBlending,uniforms:{calm:{value:null}}}))
    this.under.frustumCulled=false;this.under.matrixAutoUpdate=false;this.under.renderOrder=-2e9
    this.halos=[pickMain,wideMain].map(f=>new T.ShaderMaterial({vertexShader:flat,fragmentShader:f,...plain,blending:T.NoBlending,uniforms:{from:{value:null},size:{value:new T.Vector2()}}}))
    this.uniforms.halo.value=this.small[1].texture
    this.page=new T.Mesh(new T.PlaneGeometry(2,2),this.lay);this.page.frustumCulled=false;this.flat.add(this.page);this.plain=this.page.geometry
  }
  prepare(gl:T.WebGLRenderer,scene:T.Scene,camera:T.Camera){
    const before=gl.getRenderTarget();gl.setRenderTarget(this.once)
    const job=gl.compileAsync(scene,camera);gl.setRenderTarget(before)
    return job
  }
  // Its own small shaders, so that they need not be built in the first picture.
  ready(gl:T.WebGLRenderer){
    const before=gl.getRenderTarget(),jobs=([[this.lay,null],[this.keep,this.means[0]],[this.halos[0],this.small[0]],[this.halos[1],this.small[1]]] as const).map(([m,target])=>{
      const s=new T.Scene(),o=new T.Mesh(this.plain,m);o.frustumCulled=false;s.add(o);gl.setRenderTarget(target);return gl.compileAsync(s,this.camera)
    })
    gl.setRenderTarget(before)
    return Promise.all(jobs)
  }
  get span(){return Math.round(this.longest/(this.scale*this.scale))}
  get settled(){return this.count>=this.span}
  // loose: things in the station itself move, such as doors.
  // busy: something besides the view changes, such as the film or the sun.
  // again: start afresh, after something jumped.
  // part: only this part changes, everything else may stay as it is.
  async throughPane(gl:T.WebGLRenderer,u:number,v:number){
    const target=this.once,pixel=new Uint8Array(4)
    try{
      await gl.readRenderTargetPixelsAsync(target,Math.floor(u*target.width),Math.floor(v*target.height),1,1,pixel)
      return pixel[3]<204
    }catch{return false}
  }
  draw(gl:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,earth:T.Texture,busy:boolean,again=false,loose=false,part:Part|null=null,layers:Layers|null=null){
    const size=gl.getDrawingBufferSize(this.uniforms.size.value),u=this.uniforms
    const w=Math.ceil(size.x*this.scale),h=Math.ceil(size.y*this.scale)
    if(this.once.width!==w||this.once.height!==h){const n=w*h>6e6?2:4;if(n!==this.once.samples){this.once.samples=n;this.once.dispose()}this.once.setSize(w,h)}
    if(this.means[0].width!==size.x||this.means[0].height!==size.y){for(const m of this.means)m.setSize(size.x,size.y);for(const m of this.small)m.setSize(Math.ceil(size.x/4),Math.ceil(size.y/4));this.seen='';again=true}
    camera.updateMatrixWorld()
    const hid=!!this.cover?.on;if(hid!==this.hid){this.hid=hid;this.doubt=hid?0:12}
    if(this.doubt>0){this.doubt--;loose=true}
    this.page.geometry=hid?this.cover!.frame:this.plain
    const sign=[...camera.matrixWorld.elements,...camera.projectionMatrix.elements].join()
    // Moving: go on from the last picture. Jumped: start afresh.
    let moved=false;if(sign!==this.seen||again){moved=this.seen!==''&&!again&&this.steady;this.seen=sign;this.count=moved?Math.min(this.count,8):0}
    else if(loose&&this.steady){moved=true;this.count=Math.min(this.count,8)}
    const before=gl.getRenderTarget(),auto=gl.autoClear,alpha=gl.getClearAlpha()
    gl.getClearColor(this.clearing);gl.autoClear=false
    this.view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);u.back.value.copy(this.view).invert();u.eye.value.setFromMatrixPosition(camera.matrixWorld)
    const bit=!busy&&!moved&&this.count>=this.span?part:null
    if(this.count<this.span||busy||bit){
      const area=bit??{x0:0,y0:0,x1:1,y1:1},o=this.kept
      // layered: the guests in front of the kept station. fresh: and it has to be drawn anew first.
      const layered=!!layers&&!moved,fresh=layered&&(layers.fresh||!o||!bit||o.x0>area.x0||o.y0>area.y0||o.x1<area.x1||o.y1<area.y1)
      const k=bit?this.count:++this.count,beat=++this.beats,P=camera.projectionMatrix,x=P.elements[8],y=P.elements[9]
      const halton=(i:number,b:number)=>{let f=1,r=0;while(i){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r}
      const shake=this.keep.uniforms.shake.value as T.Vector2;shake.set(0,0);if(k>1){const i=(fresh?++this.slow:beat)%128+1;shake.set(halton(i,2)-.5,halton(i,3)-.5);P.elements[8]+=shake.x*2/w;P.elements[9]+=shake.y*2/h}
      this.beat.value=(beat*.61803)%1
      if(bit)crop(this.once,bit,3)
      gl.setClearColor(0,0);gl.setRenderTarget(this.once);if(hid)scene.add(this.cover!.lid)
      if(layered){
        if(fresh){
          // Nobody asks how far away things are in this one.
          layers.only('station');this.once.resolveDepthBuffer=false;gl.clear();gl.render(scene,camera);this.once.resolveDepthBuffer=true
          const c=this.calm??=new T.WebGLRenderTarget(4,4,{depthBuffer:false,generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});if(c.width!==w||c.height!==h)c.setSize(w,h)
          gl.initRenderTarget(c)
          const s=this.once.scissor;if(bit){this.piece.min.set(s.x,s.y);this.piece.max.set(s.x+s.z,s.y+s.w)}else{this.piece.min.set(0,0);this.piece.max.set(w,h)}
          gl.copyTextureToTexture(this.once.texture,c.texture,this.piece,this.piece.min);this.kept={...area}
          gl.setRenderTarget(this.once)
        }
        this.under.material.uniforms.calm.value=this.calm!.texture;scene.add(this.under);layers.only('guests')
        gl.clear();gl.render(scene,camera);scene.remove(this.under);layers.only('all')
      }else{this.kept=null;gl.clear();gl.render(scene,camera)}
      if(hid)scene.remove(this.cover!.lid)
      P.elements[8]=x;P.elements[9]=y
      const f=this.keep.uniforms,to=this.means[this.turn^1];if(bit)crop(to,bit,0);f.before.value=this.means[this.turn].texture;f.now.value.copy(u.back.value);f.size.value.copy(size);f.share.value=moved?Math.max(.1,1/k):1/Math.min(k,this.span);f.moving.value=moved;f.held.value=layered&&!fresh;if(layered&&fresh&&bit)f.share.value=Math.max(f.share.value as number,.09);f.scale.value=u.scale.value=w===size.x?1:w/size.x
      this.page.material=this.keep;gl.setRenderTarget(to);gl.render(this.flat,this.camera);this.then_.copy(this.view)
      if(bit){
        // Both means must stay the same outside this part, so it is copied back instead of taking turns.
        const s=to.scissor;this.piece.min.set(s.x,s.y);this.piece.max.set(s.x+s.z,s.y+s.w)
        gl.copyTextureToTexture(to.texture,this.means[this.turn].texture,this.piece,this.piece.min)
        this.once.scissorTest=to.scissorTest=false
      }else this.turn^=1
      if(!bit)this.halos.forEach((m,i)=>{m.uniforms.from.value=i?this.small[0].texture:this.means[this.turn].texture;m.uniforms.size.value.set(i?this.small[0].width:size.x,i?this.small[0].height:size.y);this.page.material=m;gl.setRenderTarget(this.small[i]);gl.render(this.flat,this.camera)})
    }
    u.earth.value=earth;u.moon.value=this.means[this.turn].texture
    gl.setRenderTarget(before);gl.setClearColor(this.clearing,alpha)
    this.again(gl);gl.autoClear=auto
  }
  // The station still has to catch up: its mean is not full yet, or a part of it may be old.
  get waiting(){return this.count<this.span||this.doubt>0||!!this.cover?.on!==this.hid}
  // The same picture once more on the canvas.
  again(gl:T.WebGLRenderer){
    const auto=gl.autoClear;gl.autoClear=false
    this.page.material=this.lay;gl.render(this.flat,this.camera);gl.autoClear=auto
  }
}
