import * as T from 'three'

// A tileable 3D weather field, generated locally. Coarse and fine frequencies
// are packed together to keep density and sun-shadow sampling inexpensive.
export function volume(){
 const n=96,data=new Uint8Array(n**3*2)
 let seed=54764
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function lattice(m:number){
   const grid=Float32Array.from({length:m**3},rng)
   const coord=Array.from({length:n},(_,i)=>{
     const x=i*m/n,a=Math.floor(x),b=x-a
     return [a,(a+1)%m,b*b*(3-2*b)]
   })
   const result=new Float32Array(n**3)
   let k=0
   for(const [a,b,t] of coord)for(const [c,d,v] of coord){
     const x=m*(a*m+c),y=m*(a*m+d),z=m*(b*m+c),w=m*(b*m+d)
     for(const [i,j,u] of coord){
       const left=(grid[x+i]*(1-v)+grid[y+i]*v)*(1-t)+(grid[z+i]*(1-v)+grid[w+i]*v)*t
       const right=(grid[x+j]*(1-v)+grid[y+j]*v)*(1-t)+(grid[z+j]*(1-v)+grid[w+j]*v)*t
       result[k++]=left+(right-left)*u
     }
   }
   return result
 }
 const a=lattice(6),b=lattice(13),c=lattice(25),d=lattice(47)
 for(let i=0;i<a.length;i++){
   data[2*i]=255*(.67*a[i]+.33*b[i])
   data[2*i+1]=255*(.65*c[i]+.35*d[i])
 }
 const map=new T.Data3DTexture(data,n,n,n)
 map.format=T.RGFormat;map.wrapS=map.wrapT=map.wrapR=T.RepeatWrapping
 map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
export const march=`
precision highp sampler3D;
uniform sampler3D field;
uniform vec3 sun;
uniform float cover,plume,haze;
uniform int steps;
varying vec2 uv0;
vec2 tex(vec3 p){return texture(field,p).rg;}
float weather(vec3 p,float h){
 vec3 q=p*vec3(.098,.164,.098);
 vec2 a=tex(q);
 vec2 b=tex(q.zxy*2.37+a.r*.083+vec3(.77,.71,.18));
 float m=.48*a.r+.18*a.g+.24*b.r+.10*b.g;
 float height=1.18*abs(h-.5);
 return (m-.67+.31*cover-.67*height*height)*6.5;
}
float density(vec3 p,float h){
 float base=weather(p,h);
 if(base<-.17)return 0.;
 vec2 f=tex(p.yxz*.803);
 vec2 g=tex(p.zyx*2.2+f.x*.036);
 float ridges=abs(f.x-.43)+.55*abs(g.x-.52);
 return smoothstep(-.085,.69,base+.075-1.05*ridges+.4*(f.y-.5)+.19*(g.y-.5));
}
float shadow(vec3 p,float h,float dh){
 float s=0.,r=.056;
 for(int i=0;i<5;i++){
   s+=clamp(weather(p+sun*r,h+sun.y*r*dh)-.1,.0,1.)*r;
   r*=2.02;
 }
 return s;
}
void main(){
 float a=(uv0.x-.5)*6.2831853,el=(uv0.y-.5)*3.14159265;
 vec3 d=vec3(sin(a)*cos(el),sin(el),-cos(a)*cos(el));
 float mu=max(0.,dot(d,sun));
 float sunset=1.-smoothstep(.015,.39,sun.y);
 vec3 gold=mix(vec3(1.,.959,.86),vec3(1.34,.53,.215),sunset);
 vec3 horizon=mix(vec3(.64,.94,1.43),vec3(1.44,.52,.24),sunset*.77);
 vec3 blue=mix(vec3(.019,.105,.39),vec3(.069,.065,.185),sunset);
 vec3 sky=mix(blue,horizon,exp(-4.3*max(.0,d.y)));
 sky+=gold*(pow(mu,9.)*.23+pow(mu,65.)*.6+pow(mu,580.)*1.6);
 // Wind-stretched cirrus at a much higher altitude.
 vec3 p=d/max(.057,d.y);
 vec2 v=tex(p*vec3(.034,.12,.19)+.41);
 float wisps=tex(p*vec3(.108,.34,.47)+.095*v.x).x;
 float thin=smoothstep(.453,.88,.52*v.x+.16*v.y+.32*wisps);
 sky=mix(sky,1.67*gold,thin*smoothstep(.012,.22,d.y)*.45*plume);
 bool low=d.y<0.;
 float y=abs(d.y),dy=max(.053,y);
 float floorY=low?1.26:1.28,thick=low?1.38:.97;
 float start=floorY/dy,span=min(27.,thick/dy);
 float ds=span/float(steps);
 float jitter=fract(52.982*.999996*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec3 col=vec3(0.);
 float through=1.;
 vec3 ambient=mix(vec3(.063,.14,.302),vec3(.089,.053,.105),sunset);
 float highlight=1.+.51*pow(mu,7.)+2.7*pow(mu,96.);
 for(int i=0;i<72;i++){
   if(i>=steps||through<.009||start>27.)break;
   float t=start+(float(i)+jitter)*ds;
   vec3 x=d*t;
   float h=low?(floorY+thick+x.y)/thick:(x.y-floorY)/thick;
   // Higher bases on the upper layer leave windows of blue sky.
   float rho=density(x+vec3(0.,low?1.5:6.,0.),h);
   if(rho<.001)continue;
   float tau=shadow(x+vec3(0.,low?1.5:6.,0.),h,1./thick);
   float direct=exp(-12.*tau)+.13*exp(-2.9*tau);
   float side=tex(x*vec3(.71,.95,.71)).x;
   vec3 energy=ambient*(.36+.84*h)+gold*highlight*(1.14*direct+.008)*(.63+.64*side);
   energy*=.57+.43*exp(-1.6*rho);
   float fog=1.-exp(-t*(.016+.038*haze));
   energy=mix(energy,horizon,fog);
   float opacity=1.-exp(-rho*ds*18.);
   col+=energy*(through*opacity);
   through*=1.-opacity;
 }
 vec3 beyond=low?mix(vec3(.05,.124,.234),horizon,exp(-4.*y)):sky;
 vec3 light=col+through*beyond;
 if(low){
   vec3 distant=d*4.7/dy;
   float broken=tex(distant*.17).x+.44*tex(distant*.6).y;
   light+=through*gold*.39*smoothstep(.29,1.04,broken);
 }
 float farCloud=tex(d*13.+.7).x*.037+tex(d*5.).x*.048-.024;
 vec3 bank=mix(horizon,1.02*gold,smoothstep(.0,.042,farCloud-d.y)*.5);
 light=mix(bank,light,smoothstep(.025,.098,y));
 gl_FragColor=vec4(clamp(light/4.,0.,1.),through);
}`
export const lookup=`
uniform sampler2D clouds;
uniform float breeze;
uniform vec3 sunlight;
vec3 atmosphere(vec3 d){
 vec3 q=normalize(d+vec3(.0019,0.,-.00063)*breeze*abs(d.y));
 vec2 uv=vec2(atan(q.x,-q.z)*.15915494+.5,asin(clamp(q.y,-1.,1.))*.31830989+.5);
 vec4 a=texture2D(clouds,uv);
 float l=length(d-sunlight);
 return 4.*a.rgb+a.a*vec3(1.,.78,.44)*(14.*(1.-smoothstep(.007,.009,l))+.0015/(l*l+.00024));
}`
export function atmosphere(renderer:T.WebGLRenderer){
 const field=volume()
 const rt=new T.WebGLRenderTarget(1,1,{depthBuffer:false,wrapS:T.RepeatWrapping})
 const camera=new T.Camera()
 const sun=new T.Vector3(),quad=new T.PlaneGeometry(2,2)
 const uniforms={field:{value:field},sun:{value:sun},cover:{value:.56},plume:{value:1},haze:{value:.32},steps:{value:52}}
 const bake=new T.Mesh(quad,new T.ShaderMaterial({uniforms,vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:march,depthTest:false,depthWrite:false}))
 bake.frustumCulled=false
 const optics={clouds:{value:rt.texture},breeze:{value:0},sunlight:{value:sun}}
 const sky=new T.Mesh(quad,new T.ShaderMaterial({uniforms:optics,depthWrite:false,
 vertexShader:`varying vec3 dir;void main(){dir=vec3(position.xy/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.)*mat3(viewMatrix);gl_Position=vec4(position.xy,1.,1.);}`,
 fragmentShader:lookup+`varying vec3 dir;void main(){
 gl_FragColor=vec4(atmosphere(normalize(dir)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}))
 sky.frustumCulled=false;sky.renderOrder=10
 function refresh(elevation:number,azimuth:number,cover:number,plume:number,haze:number,eco:boolean,quick=false){
   const el=elevation*Math.PI/180,az=azimuth*Math.PI/180
   sun.set(Math.cos(el)*Math.sin(az),Math.sin(el),-Math.cos(el)*Math.cos(az))
   uniforms.cover.value=cover;uniforms.plume.value=plume;uniforms.haze.value=haze
   uniforms.steps.value=quick?18:eco?32:68
   const size=quick?768:eco?1536:3584
   rt.setSize(size,size/2)
   const old=renderer.getRenderTarget()
   renderer.setRenderTarget(rt);renderer.render(bake,camera);renderer.setRenderTarget(old)
 }
 return {sky,optics,refresh,dispose(){quad.dispose();rt.dispose();field.dispose();bake.material.dispose();sky.material.dispose()}}
}
