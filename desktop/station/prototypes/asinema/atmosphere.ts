import * as T from 'three'

// Kilometres. Precompute transmittance to space for a spherical atmosphere
// on a horizon-biased grid. The view integral below is evaluated per ray.
// Reference: Hillaire 2020 and 3merillon/mote's atmosphere notes.
export function sunlight(){
  const data=new Uint8Array(160*56*4)
  for(let y=0;y<56;y++){
    const h=100*(y/55)**2,r=6371+h
    const level=-Math.sqrt(1-(6371/r)**2)
    for(let x=0;x<160;x++){
      const mu=level+(1-level)*(x/159)**2
      const end=Math.sqrt((r*mu)**2+6471**2-r*r)-r*mu
      let gas=0,dust=0,ozone=0
      for(let j=0;j<40;j++){
        const s=(j+.5)/40,t=end*s*s,dt=2*end*s/40
        const alt=Math.max(0,Math.sqrt(r*r+t*t+2*r*mu*t)-6371)
        gas+=Math.exp(-alt/8)*dt
        dust+=Math.exp(-alt/1.2)*dt
        ozone+=Math.max(0,1-Math.abs(alt-25)/15)*dt
      }
      const i=4*(160*y+x)
      for(let k=0;k<3;k++){
        const optical=[.0058,.01355,.0331][k]*gas+.0044*dust+[.00065,.00188,.000085][k]*ozone
        data[i+k]=Math.round(255*Math.exp(-optical))
      }
      data[i+3]=255
    }
  }
  const lookup=new T.DataTexture(data,160,56)
  lookup.minFilter=lookup.magFilter=T.LinearFilter
  lookup.needsUpdate=true
  return lookup
}

export const atmospheric=`
uniform sampler2D transmittance,lights;
uniform float lamps;
vec3 directSun(float h,float cosine){
  h=max(h,0.);
  float edge=-sqrt(h*(12742.+h))/(6371.+h);
  vec2 st=sqrt(clamp(vec2((cosine-edge)/(1.-edge),h*.01),0.,1.));
  return textureLod(transmittance,(st*vec2(159.,55.)+.5)/vec2(160.,56.),0.).rgb*smoothstep(-.00465,.00465,cosine-edge);
}
// Integrate molecular and aerosol source terms through the visible air.
// The secondary, diffuse skylight contribution is an approximation.
// Lift is how much of the pixel is high cloud, which sits above most haze.
// Dusk is how far the eye has adapted to the night side.
vec3 scatter(vec3 behind,vec3 d,float b,float gap,float lift,float dusk){
  float disc=b*b-R*R+1.;
  float local=dot(normalize(R*up+b*d),sun);
  float outer=disc+.031638;
  if(b<0.||outer<=0.)return behind;
  float root=sqrt(outer);
  float nearT=b-root;
  float span=gap>0.?root-sqrt(max(0.,disc)):2.*root;
  float nu=dot(d,sun);
  float rayleigh=.05968*(1.+nu*nu);
  float mie=.01765*(1.+nu*nu)/pow(max(.0484,1.6084-1.56*nu),1.5);
  vec3 glow=vec3(0.),left=vec3(1.);
  int steps=gap>0.?8:16;
  float prev=0.;
  for(int j=0;j<16;j++){
    if(j>=steps)break;
    float s=float(j+1)/float(steps);
    float next=gap>0.?s*(2.-s):s;
    float t=nearT+span*(next+prev)*.5;
    float ds=6371.*span*(next-prev);
    prev=next;
    vec3 n=R*up+t*d;
    float rad=length(n),h=max(0.,6371.*(rad-1.));
    float cosine=dot(sun,n)/rad;
    vec3 gas=vec3(.0058,.01355,.0331)*exp(-h/8.);
    float dust=.004*exp(-h/1.2);
    vec3 loss=gas+1.1*dust+vec3(.00065,.00188,.000085)*max(0.,1.-abs(h-25.)/15.);
    vec3 trans=exp(-loss*ds);
    vec3 diffuse=vec3(.004,.008,.016)*smoothstep(-.16,.12,cosine);
    vec3 source=directSun(h,cosine)*(rayleigh*gas+mie*dust)+diffuse*(gas+dust);
    glow+=left*(1.-trans)*source/max(loss,vec3(1e-8));
    left*=trans;
  }
  left=mix(left,sqrt(left),lift);
  // Light scattered more than once refills most of the blue that a single
  // pass removes. Without this, distant cloud and desert turn pink.
  left=mix(left,vec3(left.g),.58*smoothstep(.05,.34,local));
  vec3 lit=behind*sqrt(left);
  // More path contrast at grazing angles than looking directly down.
  float limb=1.-smoothstep(.0,.24,max(0.,gap));
  vec3 haze=1.-exp(-glow*mix(vec3(1.02,2.35,3.05),vec3(2.4,6.6,8.8),limb));
  haze*=1.-.28*lift;
  // Twilight. The low sun reaches the limb already reddened, so an even gain
  // keeps its true order: orange at the ground, then gold, white and blue.
  float low=(1.-smoothstep(-.05,.17,local))*limb;
  vec3 even=1.-exp(-glow*vec3(8.2,7.3,6.2)*(1.+1.5*dusk));
  haze=mix(haze,even,low);
  return sqrt(lit*lit+haze);
}
`
