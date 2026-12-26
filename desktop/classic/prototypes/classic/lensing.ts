import * as THREE from 'three'
import { lens, screen } from './plan'

// From the drawn scene to the finished picture: the projector's beam in the
// air, a glow round bright things, and a film-like finish.
const vertexShader = 'precision highp float;in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position,1.);}'
const top = 'precision highp float;precision highp int;precision highp sampler2D;in vec2 uv;out vec4 pixel;\n'

export function createLens(renderer: THREE.WebGLRenderer, film: { value: THREE.Texture }, lite: boolean) {
  const half = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter } as const
  const main = new THREE.WebGLRenderTarget(4, 4, { ...half, samples: lite ? 2 : 4, resolveDepthBuffer: false })
  const rays = new THREE.WebGLRenderTarget(4, 4, { ...half, depthBuffer: false }), beam = rays.clone()
  const levels = Array.from({ length: 6 }, () => [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { ...half, depthBuffer: false })))
  const make = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader, fragmentShader: top + fragmentShader, uniforms, depthTest: false, depthWrite: false })
  const tex = () => ({ value: null as THREE.Texture | null }), v2 = () => ({ value: new THREE.Vector2() })
  const grains = new Uint8Array(32 ** 3); let seed = 5
  for (let i = 0; i < grains.length; i++) grains[i] = (seed = (seed * 16807) % 2147483647) >> 8
  const dust = new THREE.Data3DTexture(grains, 32, 32, 32)
  dust.format = THREE.RedFormat; dust.minFilter = dust.magFilter = THREE.LinearFilter; dust.wrapS = dust.wrapT = dust.wrapR = THREE.RepeatWrapping; dust.unpackAlignment = 1; dust.needsUpdate = true
  // Smooths the beam once, at its own small size.
  const soften = make(`uniform sampler2D from;void main(){vec2 p=.5/vec2(textureSize(from,0));pixel=(textureLod(from,uv+p,0.)+textureLod(from,uv-p,0.)+textureLod(from,uv+vec2(p.x,-p.y),0.)+textureLod(from,uv+vec2(-p.x,p.y),0.))*.25;}`, { from: { value: rays.texture } })
  const air = make(`
uniform sampler2D scene,film;uniform highp sampler3D dust;uniform mat4 unproject;uniform vec3 eye;uniform float gain,time,grain,wide;
// Drifting dust, looked up in a small block of ready-made noise.
float n(vec3 p){vec3 i=floor(p),f=fract(p);return textureLod(dust,(i+f*f*(3.-2.*f)+.5)/32.,0.).r;}
void main(){
  // How far one sees here is written next to the color.
  vec4 q=unproject*vec4(uv*2.-1.,0.,1.);float far=texture(scene,uv).a;if(far==1.)far=40.; // things that do not say how far
  vec3 d=normalize(q.xyz/q.w-eye),A=vec3(0.,${lens.y},${lens.z});
  // Where this line of sight runs inside the beam: a pyramid with its tip at the lens.
  float a=0.,b=far,Z=${(lens.z - screen.z).toFixed(3)};
  vec2 lo=vec2(-wide,${screen.low})-A.xy,hi=vec2(wide,${screen.high})-A.xy;
  vec3 pl[4]=vec3[4](vec3(1.,0.,lo.x/Z),vec3(-1.,0.,-hi.x/Z),vec3(0.,1.,lo.y/Z),vec3(0.,-1.,-hi.y/Z));
  vec3 o=eye-A;
  for(int i=0;i<4;i++){float s=dot(pl[i],o),r=dot(pl[i],d);if(abs(r)<1e-6){if(s<0.)b=-1.;}else{float t=-s/r;if(r>0.)a=max(a,t);else b=min(b,t);}}
  if(abs(d.z)>1e-5){float t=(-.12-o.z)/d.z;if(d.z>0.)b=min(b,t);else a=max(a,t);}else if(o.z>-.12)b=-1.;
  vec3 c=vec3(0.);
  if(b>a){
    const int N=${lite ? 14 : 28};
    float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+grain);
    // Small steps near the lens, where the light is dense.
    for(int i=0;i<N;i++){
      float f=(float(i)+j)/float(N),t=mix(a,b,f);
      vec3 p=o+d*t;float k=-p.z/Z;
      vec2 s=(p.xy/k+A.xy-vec2(0.,${((screen.low + screen.high) / 2).toFixed(3)}))/vec2(${2 * screen.half},${screen.high - screen.low})+.5;
      vec3 w=p+A+vec3(.05,.025,.03)*time;
      float dust=.45+.75*n(w*1.7)*n(w*3.9+4.)*2.2;
      c+=textureLod(film,clamp(s,0.,1.),${lite ? '4.' : '5.'}).rgb*dust*min(9.,1./(k*k+.012));
    }
    float g=dot(d,normalize(A-eye)),phase=.32+1.7*pow(max(0.,g),7.)+.25*pow(max(0.,-g),3.);
    c*=(b-a)/float(N)*phase*.0024*gain;
  }
  pixel=vec4(c,1.);
}`, { scene: { value: main.texture }, dust: { value: dust }, film, unproject: { value: new THREE.Matrix4() }, eye: { value: new THREE.Vector3() }, gain: { value: 1 }, time: { value: 0 }, grain: { value: 0 }, wide: { value: screen.half } })
  const shrink = make(`uniform sampler2D from,extra;uniform vec2 px;uniform bool first;vec3 mist;
vec3 s(vec2 o){vec3 c=textureLod(from,uv+o*px,0.).rgb;if(first){c+=mist;float m=max(c.r,max(c.g,c.b));c=min(c,vec3(8.))*smoothstep(.35,1.5,m);c/=1.+max(c.r,max(c.g,c.b))*.35;}return c;}
void main(){mist=first?textureLod(extra,uv,0.).rgb:vec3(0.);vec3 c=s(vec2(0.))*.125+(s(vec2(-2.,-2.))+s(vec2(2.,-2.))+s(vec2(-2.,2.))+s(vec2(2.,2.)))*.03125+(s(vec2(0.,-2.))+s(vec2(0.,2.))+s(vec2(-2.,0.))+s(vec2(2.,0.)))*.0625+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125;pixel=vec4(c,1.);}`, { from: tex(), extra: tex(), px: v2(), first: { value: false } })
  const grow = make(`uniform sampler2D from,keep;uniform vec2 px;uniform float mixing;
void main(){vec2 p=.5*px,q=vec2(p.x,-p.y);vec3 c=(textureLod(from,uv+p,0.).rgb+textureLod(from,uv-p,0.).rgb+textureLod(from,uv+q,0.).rgb+textureLod(from,uv-q,0.).rgb)*.25;pixel=vec4(textureLod(keep,uv,0.).rgb+c*mixing,1.);}`, { from: tex(), keep: tex(), px: v2(), mixing: { value: 1 } })
  const finish = make(`uniform sampler2D scene,beam,bloom;uniform float exposure,grain,black;uniform vec2 size;
vec3 curve(vec3 x){
  // Keeps deep reds red: roll off by the strongest channel, then let only very
  // bright light lose some of its colour.
  float m=max(x.r,max(x.g,x.b))+1e-5,k=m<.55?m:.55+.45*(1.-exp(-(m-.55)/.45));
  vec3 c=x*(k/m);return mix(c,vec3(k),smoothstep(.9,4.5,m)*.75);
}
void main(){
  vec3 c=texture(scene,uv).rgb+texture(beam,uv).rgb+texture(bloom,uv).rgb*.085;
  vec2 q=uv-.5;c*=exposure*(1.-.62*dot(q,q));
  // A little more depth in the shadows, as on film.
  float y=dot(c,vec3(.25,.6,.15));c*=mix(.62,1.10,smoothstep(0.,.16,y));
  c=curve(c);
  c=mix(c*12.92,1.055*pow(max(c,vec3(1e-6)),vec3(.41667))-.055,step(.0031308,c));
  vec2 g=gl_FragCoord.xy+grain*vec2(431.,217.);
  float r=fract(52.9829189*fract(dot(g,vec2(.06711056,.00583715))))-.5;
  pixel=vec4((c+r*(1.6/255.))*(1.-black),1.);
}`, { scene: { value: main.texture }, beam: { value: beam.texture }, bloom: { value: levels[0][1].texture }, exposure: { value: 1 }, grain: { value: 0 }, black: { value: 0 }, size: v2() })
  const page = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), air), flat = new THREE.Camera()
  page.frustumCulled = false
  const draw = (m: THREE.Material, to: THREE.WebGLRenderTarget | null) => { page.material = m as THREE.RawShaderMaterial; renderer.setRenderTarget(to); renderer.render(page, flat) }
  let n = 0
  return {
    main, air: air.uniforms, final: finish.uniforms, haze: true, glow: true,
    resize(w: number, h: number) {
      // Four looks at every edge, up to 4K. The beam is soft, so it is drawn small.
      main.samples = lite || w * h > 1.1e7 ? 2 : 4
      main.setSize(w, h)
      const k = Math.max(lite ? 3 : 2, w / 900)
      for (const t of [rays, beam]) t.setSize(Math.ceil(w / k), Math.ceil(h / k))
      levels.forEach((l, i) => l.forEach((t) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))))
    },
    // Every step from scene to picture, prepared beforehand.
    warm() {
      const was = renderer.getRenderTarget(), jobs = [air, soften, shrink, grow, finish].map((m) => { page.material = m; renderer.setRenderTarget(m === finish ? null : beam); return renderer.compileAsync(page, flat) })
      renderer.setRenderTarget(was); return Promise.all(jobs)
    },
    finish(camera: THREE.PerspectiveCamera, to: THREE.WebGLRenderTarget | null) {
      n = (n + 1) % 64
      if (this.haze) {
        air.uniforms.unproject.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse)
        air.uniforms.eye.value.setFromMatrixPosition(camera.matrixWorld)
      }
      if (this.haze) { draw(air, rays); draw(soften, beam) }
      else { renderer.setRenderTarget(beam); renderer.clear() }
      if (this.glow) {
        for (let i = 0; i < levels.length; i++) {
          const from = i ? levels[i - 1][0] : main
          shrink.uniforms.from.value = from.texture; shrink.uniforms.extra.value = beam.texture; shrink.uniforms.first.value = !i; shrink.uniforms.px.value.set(1 / from.width, 1 / from.height)
          draw(shrink, levels[i][0])
        }
        for (let i = levels.length - 2; i >= 0; i--) {
          const from = i === levels.length - 2 ? levels[i + 1][0] : levels[i + 1][1]
          grow.uniforms.from.value = from.texture; grow.uniforms.keep.value = levels[i][0].texture; grow.uniforms.px.value.set(1 / from.width, 1 / from.height); grow.uniforms.mixing.value = 0.95
          draw(grow, levels[i][1])
        }
      }
      finish.uniforms.grain.value = n
      draw(finish, to)
    },
    dispose() { [main, rays, beam, ...levels.flat()].forEach((t) => t.dispose()); [air, soften, shrink, grow, finish].forEach((m) => m.dispose()); dust.dispose(); page.geometry.dispose() },
  }
}
