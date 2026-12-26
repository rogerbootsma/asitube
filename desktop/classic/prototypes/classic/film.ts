import * as THREE from 'three'

// What is on the screen. Everything ends up in one small picture with mipmaps:
// the screen shows it, the room is lit by it, and shiny seats mirror it.
export const films = { none: 'Nothing', orbit: 'First orbit', neon: 'Neon drive', aurora: 'Northern lights', fireworks: 'Fireworks' } as const
export type Film = keyof typeof films | 'video' | 'player'
const order: Film[] = ['none', 'orbit', 'neon', 'aurora', 'fireworks', 'video', 'player']

const fragment = `precision highp float;precision highp int;
in vec2 uv;out vec4 pixel;
uniform float time,aspect,shown;uniform int which;uniform sampler2D video;uniform vec2 fit;uniform vec3 zones[8];
float h(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=mat2(.8,.6,-.6,.8)*p*2.03+3.1;a*=.5;}return v;}
vec3 orbit(vec2 p){
  // A ship's window: sunrise creeping along the edge of a planet.
  vec2 c=vec2(.25,-2.75);float r=2.35,d=length(p-c),a=atan(p.x-c.x,p.y-c.y);
  float sun=-.55+.10*time*.25;sun=mix(-.42,.30,.5+.5*sin(time*.05-1.2));
  vec3 col=vec3(0.);
  for(int i=0;i<2;i++){vec2 g=p*(34.+30.*float(i))+time*.02,k=floor(g);float s=h(k+float(i)*9.);col+=step(.965,s)*exp(-dot(fract(g)-.5,fract(g)-.5)*170.)*vec3(.7,.82,1.)*(.4+.6*sin(time*2.+s*90.)*.3+.3);}
  float day=exp(-abs(a-sun)*2.4),edge=d-r;
  float air=exp(-max(edge,0.)*24.)*step(0.,edge);
  col=mix(col,vec3(0.),air*.8);
  col+=air*(vec3(.16,.42,1.)*(.12+1.6*day)+vec3(1.,.42,.12)*exp(-abs(a-sun)*9.)*1.5);
  if(edge<0.){
    vec2 q=vec2(a*2.6+time*.008,(r-d)*3.);
    float land=smoothstep(.50,.56,fb(q*2.2)),cloud=smoothstep(.46,.78,fb(q*vec2(3.,7.)+7.));
    vec3 g=mix(vec3(.010,.045,.12),vec3(.07,.075,.035),land);g=mix(g,vec3(.62,.68,.75),cloud);
    float city=land*(1.-cloud)*step(.80,n(q*70.))*n(q*16.);
    col=g*(.02+1.5*day*exp(-(-edge)*1.4))+vec3(1.,.62,.25)*city*.5*(1.-day)+vec3(.12,.36,.9)*exp(edge*9.)*(.10+1.2*day);
  }
  vec2 s=c+(r+.015)*vec2(sin(sun),cos(sun));float g=length(p-s);
  col+=vec3(1.,.86,.62)*(.008/(g*g+.004))*.55+vec3(1.,.50,.22)*.045/(g*1.6+.10)*exp(-g*1.1)+vec3(.5,.7,1.)*.05*exp(-abs(p.y-s.y)*60.)/(abs(p.x-s.x)+.2);
  return col;
}
vec3 neon(vec2 p){
  float y=p.y+.12;vec3 col=mix(vec3(.55,.05,.42),vec3(.03,.01,.12),smoothstep(-.05,.95,y));
  float r=length(p-vec2(0.,.26));
  float slit=step(.0,sin((p.y-.26)*70.+time*.6)+1.6+(p.y-.10)*5.);
  col=mix(col,mix(vec3(1.4,.16,.55),vec3(1.6,1.05,.22),smoothstep(-.05,.62,p.y)),smoothstep(.375,.365,r)*slit);
  col+=vec3(1.,.2,.5)*.09/(r+.16);
  float ridge=.10+.24*pow(abs(p.x)*.72,1.3)*(n(vec2(p.x*5.+9.,1.))+.5*n(vec2(p.x*14.,3.)));
  if(y<ridge&&y>0.)col=mix(vec3(.02,.005,.06),vec3(.25,.05,.5),smoothstep(ridge-.012,ridge,y));
  if(y<0.){
    float z=.24/(-y+.002),x=p.x*z*2.4;vec2 g=abs(fract(vec2(x,z*2.2+time*1.6))-.5);
    vec2 w=fwidth(vec2(x,z*2.2))*.9+.02;
    float l=max(smoothstep(.5-w.x,.5,g.x),smoothstep(.5-w.y,.5,g.y))*exp(-z*.12);
    col=vec3(.03,.0,.08)+vec3(.15,.95,1.3)*l*.85+vec3(1.2,.3,.6)*.5*exp(-abs(p.x)*5.)*exp(y*4.);
  }
  return col;
}
vec3 aurora(vec2 p){
  vec3 col=mix(vec3(.008,.03,.05),vec3(.004,.006,.03),smoothstep(-.3,.9,p.y));
  vec2 g=p*46.,k=floor(g);col+=step(.955,h(k))*exp(-dot(fract(g)-.5,fract(g)-.5)*36.)*.6;
  for(int i=0;i<3;i++){
    float f=float(i),x=p.x*(1.1+.25*f)+f*2.7,b=-.05+.20*f+.24*sin(x*1.4+time*.10+f)+.16*fb(vec2(x*1.6+time*.05,f));
    float d=p.y-b,ray=.45+.75*n(vec2(x*15.+3.*sin(time*.12+x),time*.25+f));
    float v=smoothstep(-.03,.05,d)*exp(-max(d,0.)*(2.4+f))*ray;
    col+=v*mix(vec3(.08,1.05,.45),vec3(.62,.16,.95),smoothstep(.05,.62,d))*(.85-.18*f);
  }
  float m=-.46+.20*fb(vec2(p.x*2.2+4.,1.))+.05*n(vec2(p.x*20.,2.));
  float lake=-.52;
  if(p.y<m)col=vec3(.004,.008,.014)+.03*vec3(.1,.5,.35)*smoothstep(m-.05,m,p.y);
  if(p.y<lake){float q=lake-p.y;vec2 r=vec2(p.x+.012*sin(p.y*90.+time)*q*8.,0.);col=vec3(.02,.12,.10)*(.6+.6*n(vec2(p.x*3.+time*.1,p.y*40.)))*exp(-q*1.4)+vec3(.03,.2,.13)*exp(-q*6.);}
  return col;
}
vec3 works(vec2 p){
  vec3 col=mix(vec3(.02,.012,.05),vec3(.004,.004,.02),p.y+.5);
  float city=-.62+.18*h(vec2(floor(p.x*13.),2.))*step(.2,h(vec2(floor(p.x*13.),5.)))+.03;
  vec3 light=vec3(0.);
  for(int i=0;i<7;i++){
    float f=float(i),T=time*.42+f*.53,id=floor(T),t=fract(T);
    vec2 c=vec2((h(vec2(id,f))-.5)*2.9,.12+.42*h(vec2(id,f+7.)));
    vec3 tone=.55+.45*cos(6.283*(h(vec2(id,f+3.))+vec3(0.,.33,.67)));tone=mix(tone,vec3(1.,.72,.35),.25);
    float e=1.-exp(-t*4.5),fade=pow(1.-t,1.6);
    light+=tone*fade*exp(-length(p-c)*3.4)*.5;
    // Each spark flies out, slows, falls, and drags a tail.
    for(int j=0;j<54;j++){
      float a=float(j)*2.39996+h(vec2(float(j),id))*.5,q=sqrt((float(j)+.5)/54.)*(.82+.3*h(vec2(float(j),f))),s=.46+.24*h(vec2(f,id));
      vec2 w=vec2(cos(a),sin(a))*q*s,d=w*e-vec2(0.,.22*t*t),tail=w*(e-(1.-exp(-max(0.,t-.07)*4.5)))-vec2(0.,.22*(t*t-pow(max(0.,t-.07),2.)));
      vec2 r=p-c-d;float k=clamp(-dot(r,tail)/(dot(tail,tail)+1e-6),0.,1.),l=length(r+tail*k);
      col+=mix(vec3(1.,.95,.85),tone,min(1.,t*5.+k))*fade*(.000022/(l*l+.000016))*(1.-.85*k)*(.75+.5*sin(time*30.+a*7.)*t);
    }
  }
  col+=light*.10;
  if(p.y<city){vec2 g=vec2(p.x*90.,p.y*70.);col=vec3(.006,.006,.012)+light*.10+vec3(1.,.7,.35)*.5*step(.90,h(floor(g)))*step(.4,fract(g.x))*step(.45,fract(g.y));}
  return col;
}
void main(){
  vec2 p=(uv-.5)*vec2(16./9.,1.)*2.;p*=.5*1.2;
  vec3 c;
  if(which==0)c=vec3(0.);
  else if(which==6){
    // Only the colors round the edge of a player are known: top left, top, top
    // right, left, right, bottom left, bottom, bottom right. Blend between them.
    vec3 sum=vec3(0.);float all=0.;
    for(int i=0;i<8;i++){int k=i<4?i:i+1;vec2 d=uv-vec2(k%3,2-k/3)*.5;float w=1./(dot(d,d)+.03);sum+=zones[i]*w;all+=w;}
    c=sum/all;
  }
  else if(which==7){
    // Downsample only the interior of the verified player crop. The lighting
    // field includes the middle of the film, unlike the eight edge samples.
    vec2 p=vec2(.04,.15)+uv*vec2(.92,.76),stepUV=vec2(.24/48.,.21/27.);
    vec3 sum=vec3(0.);
    for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2){
      vec3 s=texture(video,p+stepUV*vec2(float(i),float(j))).rgb;
      sum+=s*s;
    }
    c=sum*.25;
  }
  else if(which==8)c=texture(video,uv).rgb;
  else if(which==1)c=orbit(p*1.15);
  else if(which==2)c=neon(p*1.1);
  else if(which==3)c=aurora(p);
  else if(which==4)c=works(p*1.2);
  else{
    vec2 q=(uv-.5)/fit+.5;
    c=max(abs(q.x-.5),abs(q.y-.5))>.5?vec3(0.):texture(video,q).rgb;
    c=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));
  }
  pixel=vec4(min(c,vec3(3.))*shown,1.);
}`

export function createFilm(renderer: THREE.WebGLRenderer, lite: boolean) {
  const W = lite ? 960 : 1920, H = Math.round(W * 9 / 16)
  const target = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter })
  target.texture.anisotropy = 8
  const material = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, fragmentShader: fragment,
    vertexShader: 'precision highp float;in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}',
    uniforms: { time: { value: 0 }, which: { value: 0 }, shown: { value: 1 }, video: { value: null as THREE.Texture | null }, fit: { value: new THREE.Vector2(1, 1) }, zones: { value: Array.from({ length: 8 }, () => new THREE.Vector3()) } },
  })
  const page = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material), camera = new THREE.Camera()
  page.frustumCulled = false
  const aim = new Float32Array(24)
  // A real VideoTexture feeds a small, soft field of light, never a second
  // visible movie. The existing room, probes and specular shaders share it.
  let field: THREE.WebGLRenderTarget | null = null
  let mirrored = false, settling = 0, sampledFrame = -1
  function frameNumber() {
    return picture && 'requestVideoFrameCallback' in picture
      ? material.uniforms.video.value?.version : picture?.currentTime
  }
  function releaseVideo() {
    material.uniforms.video.value?.dispose()
    material.uniforms.video.value = null
    field?.dispose()
    field = null
    picture = null
    mirrored = false
    sampledFrame = -1
  }
  let now: Film = 'none', picture: HTMLVideoElement | null = null, stale = true, clock = 0
  return {
    texture: target.texture, width: W,
    get film() { return now },
    // Changes only when there is something new to show.
    get moving() { return now === 'video' ? !!picture && !picture.paused : now === 'player' ? (mirrored ? frameNumber() !== sampledFrame : settling > 0) : now !== 'none' },
    show(film: Film) { if (picture && film !== 'video') releaseVideo(); now = film; mirrored = false; material.uniforms.which.value = order.indexOf(film); stale = true },
    // Any <video> on the page. Its picture then also lights the room.
    video(v: HTMLVideoElement) {
      releaseVideo()
      picture = v
      const t = new THREE.VideoTexture(v); t.colorSpace = THREE.NoColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false
      t.needsUpdate = true
      material.uniforms.video.value = t
      this.show('video')
    },
    // For a YouTube player, whose picture a page may not read. Takes the 30
    // numbers the site already makes in thumbnailGlow.ts and liveGlow.ts: two
    // cabin washes, then eight zones round the edge. They light the room.
    glow(zones: ArrayLike<number>) {
      for (let i = 0; i < 24; i++) aim[i] = zones[6 + i]
      if (now !== 'player' || mirrored) this.show('player')
      settling = 1.2
    },
    // The real moving picture of the player, if the page has it: the cropped tab
    // capture that liveGlow.ts already makes. Then surfaces mirror the film itself.
    mirror(v: HTMLVideoElement) {
      if (mirrored && picture === v) return
      this.video(v)
      field = new THREE.WebGLRenderTarget(48, 27, { depthBuffer: false, generateMipmaps: false })
      now = 'player'
      mirrored = true
      settling = 0
    },
    get synced() { return mirrored },
    bright(k: number) { if (material.uniforms.shown.value !== k) { material.uniforms.shown.value = k; stale = true } },
    update(dt: number) {
      if (!stale && !this.moving) return false
      if (mirrored && field && picture) {
        if (picture.readyState < 2 || !picture.videoWidth) return false
        const video = material.uniforms.video.value
        sampledFrame = frameNumber() ?? -1
        material.uniforms.which.value = 7
        renderer.setRenderTarget(field)
        renderer.render(page, camera)
        // Keep the original mip scale for the ceiling, curtains and light volume.
        material.uniforms.which.value = 8
        material.uniforms.video.value = field.texture
        renderer.setRenderTarget(target)
        renderer.render(page, camera)
        material.uniforms.video.value = video
        stale = false
        return true
      }
      clock += dt; material.uniforms.time.value = clock
      if (settling > 0) {
        // Colors glide for a moment, so a cut in the film is quick but never harsh.
        const z = material.uniforms.zones.value as THREE.Vector3[], k = 1 - Math.exp(-Math.max(dt, 0.001) * 9)
        settling -= dt
        z.forEach((v, i) => { v.x += (aim[i * 3] - v.x) * k; v.y += (aim[i * 3 + 1] - v.y) * k; v.z += (aim[i * 3 + 2] - v.z) * k })
      }
      if (picture) { const a = (picture.videoWidth || 16) / (picture.videoHeight || 9) / (W / H); material.uniforms.fit.value.set(Math.min(1, a), Math.min(1, 1 / a)) }
      renderer.setRenderTarget(target); renderer.render(page, camera)
      stale = false
      return true
    },
    warm() { const was = renderer.getRenderTarget(); renderer.setRenderTarget(target); const p = renderer.compileAsync(page, camera); renderer.setRenderTarget(was); return p },
    seek(t: number) { clock = t; stale = true },
    dispose() { target.dispose(); releaseVideo(); material.dispose(); page.geometry.dispose() },
  }
}
