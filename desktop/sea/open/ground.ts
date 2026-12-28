// What clouds and tornadoes share: air, noise, and the shape of a vortex.
export const SPOUTS=3
export const ground=`
uniform sampler2D air;uniform sampler3D matter;
uniform vec3 lamp,lampColor,zenith;uniform vec2 wind;
uniform float cover,towers,cirrus,mist,time,aurora,dim,base,curtain,direct,clock;uniform int count;
const float R=6360.;
vec3 clear(vec3 d){return texture(air,vec2(atan(d.x,-d.z)*.15915494+.5,sqrt(max(d.y,0.)))).rgb;}
vec4 M(vec3 p,float lod){return textureLod(matter,p,lod);}
float grey(vec3 c){return dot(c,vec3(.3,.5,.2));}
`
export const vortex=`
uniform vec4 spout[${SPOUTS}];  // foot x, z in km, strength, size
uniform vec4 mood[${SPOUTS}];   // D / B, rope 0..1, top relative to the foot
float wall(int i){return base*(1.-spout[i].z*(.13+.10*min(2.,spout[i].w))*.80);} // B, where funnel and cloud meet
float core(int i,float k){return spout[i].w*(1.-.60*mood[i].y)*(.024+.020*k);}
vec2 spine(int i,float k){
 float s=float(i)*2.4,q=mood[i].y;k=clamp(k,0.,1.2);
 vec2 b=(vec2(sin(k*(3.6+1.6*q)+clock*.23+s),cos(k*(2.9+2.2*q)-clock*.18+s*2.))*(.014+.062*q)+vec2(sin(k*11.+clock*.5+s),cos(k*13.-clock*.4))*.010*q)*min(spout[i].w,1.6)*smoothstep(0.,.35,k)*smoothstep(1.2,.7,k);
 return spout[i].xy+mood[i].zw*k*sqrt(k)+b;
}
// Close to the cloud base the formula would spread without end. Ease into a limit.
float rise(float k){float x=1.-k*.985;return .5*(x+.150+sqrt((x-.150)*(x-.150)+.014));}
float flare(int i,float k){return core(i,k)*sqrt(max(0.,mood[i].x/rise(k)-1.));}
`
