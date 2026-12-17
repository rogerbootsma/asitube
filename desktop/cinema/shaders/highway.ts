import { places } from '../places'
import * as T from 'three'
import { mesh, sky, type Frame } from '../stage'
import { asteroidPasses, gasGiant } from './orbitalSky'
import { flybys, roadPath } from './flybys'

// The licensed car and this road use metres. Parent the road to the same body
// frame as the cabin, so the off-axis lens, eye height and look rotation agree.
export function highway(scene: T.Scene) {
  const stars = sky(scene, `
    // A continuous rear sky with no longitude cut down the rear road.
    vec3 sphere=normalize(dir);
    vec2 uv=vec2(atan(dir.x,abs(dir.z)+.0001),atan(dir.y,length(dir.xz)));
    vec2 cell=uv*124.;
    vec2 id=floor(cell);
    vec2 d=fract(cell)-.17-.66*vec2(hash(id),hash(id+2.7));
    float size=clamp(fwidth(cell.x)*.46,.035,.25);
    float stars=exp(-dot(d,d)/(size*size))*pow(hash(id+9.3),7.);
    vec3 col=vec3(.009,.015,.044)+vec3(.13,.21,.37)*stars;

    if(sphere.z>0.){
      float a=smoothstep(.0,.54,sphere.z);
      vec2 b=uv*vec2(3.2,8.);
      b.y+=.9*b.x-.85;
      float cloud=fbm(b*1.35+fbm(b*.7));
      float filament=exp(-abs(b.y+1.6*cloud-.86)*.87);
      vec3 dust=mix(vec3(.12,.29,.68),vec3(.76,.39,.2),smoothstep(.42,.91,cloud));
      col+=a*(dust*filament*cloud*cloud+.6*stars+.023*vec3(.38,.57,1.));
    }
    if(atmosphere>.5){
      vec2 g=uv*vec2(4.,12.);
      g.y-=1.4*g.x;
      float w=fbm(g+2.3*fbm(g*.68));
      float v=fbm(g*2.7+w*4.);
      float stripe=exp(-abs(g.y+1.4*w-1.)*.66);
      col+=mix(vec3(.24,.38,.84),vec3(.92,.58,.35),w)*stripe*w*w*1.65;
      col+=vec3(.92,.57,.79)*stripe*pow(v,4.)*2.;
    }
    ${gasGiant}
    if(atmosphere>1.5){
      for(int i=0;i<8;i++){
        if(eco && i==4)break;
        float id=float(i),age=time*(.34+.023*id)+id*.377+.25;
        float seed=hash(vec2(floor(age),id+5.)),a=fract(age);
        vec2 d=uv-vec2(seed*1.7-.85,.55-.23*fract(seed*7.31))+vec2(.55,.35)*a;
        vec2 axis=normalize(vec2(.55,.35));
        float u=dot(d,axis),v=abs(dot(d,vec2(axis.y,-axis.x)));
        float tail=smoothstep(-.003,0.,u)*exp(-max(0.,u)*17.);
        float ray=exp(-v*760.)+.12*exp(-v*145.);
        vec3 streak=vec3(.5,.8,1.)*ray*tail*2.+vec3(1.,.86,.68)*exp(-length(d)*320.)*2.4;
        col+=streak*smoothstep(0.,.16,a)*(1.-smoothstep(.38,.75,a));
      }
    }
  `, true)
  const skyMesh = scene.children.at(-1) as T.Mesh<T.PlaneGeometry,T.ShaderMaterial>
  const asteroids = asteroidPasses(scene)
  const ring = new T.Vector3()
  skyMesh.material.uniforms.ringCentre = { value: ring }
  skyMesh.material.fragmentShader = 'uniform vec3 ringCentre;\n' + skyMesh.material.fragmentShader
  const material = new T.ShaderMaterial({
    uniforms: { roadEye: { value: new T.Vector2() }, time: stars.time, drop: { value: 1.195 }, bend: stars.bend, eco: stars.eco },
    // Do not blend the underside of the downturned shoulder over the edge stripe.
    side: T.FrontSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 metres;
      varying vec3 incidence;
      uniform float bend,drop;
      uniform vec2 roadEye;
      ${roadPath}
      void main(){
        float z=position.y*300.+93.;
        float k=abs(position.x)*2.;
        float x=sign(position.x)*mix(4.95*k/.75,4.95+5.6*(k-.75),step(.75,k));
        float y=-.12*max(0.,abs(x)-4.95)-.52*max(0.,abs(x)-5.65);
        metres=vec2(x,z);
        float centre=roadCentre(z,bend);
        incidence=vec3(x+centre-roadEye.x,y-drop,-z-roadEye.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(x+centre,y,-z,1.);
      }`,
    fragmentShader: `
      varying vec2 metres;
      varying vec3 incidence;
      uniform float time,aspect;
      uniform vec3 solarColor,worldSun;
      float paint(float d,float w,float aa){
        return (1.-smoothstep(w-aa,w+aa,d))*min(1.,2.*w/aa);
      }
      void main(){
        float x=abs(metres.x),z=metres.y,s=z+time*8.;
        float aa=max(.002,.57*fwidth(metres.x)),az=max(.003,.5*fwidth(s));
        // The clear top, chamfer and sloping shoulder reflect different parts
        // of the same sky. A second fine highlight gives the bevel depth.
        float lip=paint(abs(x-4.95),.038,aa);
        float rim=paint(abs(x-5.65),.027,aa);
        float side=smoothstep(4.95-aa,4.95+aa,x);
        float bevel=smoothstep(5.65-aa,5.65+aa,x);
        float slope=sign(metres.x)*(.12*side+.52*bevel);
        vec3 n=normalize(vec3(slope,1.,0.));
        vec3 v=normalize(incidence);
        vec3 reflected=reflect(v,n);
        float fresnel=.04+.96*pow(1.-clamp(-dot(v,n),0.,1.),5.);
        vec3 skyLight=vec3(.11,.18,.31);

        float glint=pow(max(0.,dot(reflected,normalize(vec3(.29,.094,-1.)))),420.);
        float sheen=pow(max(0.,dot(reflected,normalize(vec3(-.21,.12,-1.)))),100.);
        float internal=exp(-abs(x-4.92)*5.)+.72*exp(-abs(x-5.6)*6.);
        vec3 glass=mix(vec3(.018,.074,.15),vec3(.035,.18,.31),fresnel);
        glass+=skyLight*(.42+.5*fresnel);
        glass+=vec3(.43,.64,.84)*(.61*glint+.31*sheen);
        float gleam=max(0.,dot(reflected,worldSun));
        glass+=solarColor*(.29*pow(gleam,58.)+1.6*pow(gleam,620.));
        glass*=1.-.53*bevel;
        glass+=vec3(.22,.58,.85)*(.26*internal+.67*lip+.42*rim);
        float white=paint(abs(x-4.67),.076,aa);
        float dash=paint(abs(x-1.67),.078,aa)*paint(abs(mod(s,7.6)-3.8),1.64,az);
        float highlight=exp(-abs(x-1.67)*8.)*dash;
        vec3 color=mix(glass,vec3(.75,.885,1.),.86*white);
        color=mix(color,vec3(1.,.72,.17)+.055*highlight,dash);
        float alpha=.33+.24*fresnel+.13*side+.15*internal;
        alpha=mix(alpha,.96,max(dash,.78*white));
        // Edge, lane paint and reflections dissolve together in projected depth.
        float fade=smoothstep(.022,.063,1./max(1.,abs(incidence.z)));
        gl_FragColor=vec4(color,fade*alpha);
      }`,
  })
  const road = mesh(scene, new T.PlaneGeometry(1, 1, 16, 162), material)
  road.name = 'Orbital highway'
  road.renderOrder = 12
  road.frustumCulled = false
  road.visible = false
  const passes = flybys(scene, ring, road)
  return {
    road,

    update(f: Frame) {
      asteroids(f)
      passes(f)
      skyMesh.visible = !f.twilight
      road.visible = !f.twilight && scene.name === 'eldorado'
      const eye = places[f.ride?.seat ?? 0]
      material.uniforms.roadEye.value.set(eye.x, eye.z)
      material.uniforms.drop.value = 1.125 + (f.eye ?? 0.07)
      stars.eco.value = f.eco
      stars.time.value = f.t
      stars.bend.value = f.bend
      stars.atmosphere.value = f.atmosphere ?? 0
    },
  }
}
