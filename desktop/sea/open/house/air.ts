// The air: sunlight scattered by a real atmosphere, seen from any height.
// A small picture of the whole sphere is redrawn when the sun moves.
export const R=6360,TOP=6460
export const scatter=`
uniform vec3 lampA,lampB;uniform float powerA,powerB,mist,altitude;
const vec3 RAY=vec3(.0058,.0135,.0331),OZ=vec3(.00065,.00188,.000085);
vec3 depths(float h,float mu){ // optical depth from height h (km) to space
 vec3 p=vec3(0.,6360.+h,0.),d=vec3(sqrt(max(0.,1.-mu*mu)),mu,0.);
 float b=dot(p,d),c=dot(p,p)-6460.*6460.,t=-b+sqrt(max(0.,b*b-c)),x=0.;vec2 s=vec2(0.);float o=0.;
 for(int i=0;i<8;i++){
   float a=(float(i)+.5)/8.,w=t*2.*a/8.;x=t*a*a;
   float y=max(0.,length(p+d*x)-6360.);
   s+=vec2(exp(-y/8.),exp(-y/1.2))*w;o+=max(0.,1.-abs(y-25.)/15.)*w;
 }
 float close=smoothstep(-.012,.012,mu+sqrt(max(0.,2.*h/6360.)));
 return RAY*s.x+.0044*(.6+1.6*mist)*s.y+OZ*o+(1.-close)*50.;
}
`
export const SKYW=256,SKYH=256
export const airF=scatter+`
out vec4 o;
void main(){
 vec2 uv=gl_FragCoord.xy/vec2(${SKYW}.,${SKYH}.);
 float a=(uv.x-.5)*6.2831853,v=uv.y*2.-1.,y=sign(v)*v*v,c=sqrt(max(0.,1.-y*y));vec3 d=vec3(sin(a)*c,y,-cos(a)*c);
 float r0=6360.+altitude,b=r0*y,q=b*b-(r0*r0-6460.*6460.),t=-b+sqrt(q),land=b*b-(r0*r0-6360.*6360.);
 bool ground=y<0.&&land>0.;
 if(ground)t=-b-sqrt(land);
 vec3 sum=vec3(0.),od=vec3(0.);float m=.0044*(.6+1.6*mist);
 for(int i=0;i<20;i++){
   float u=(float(i)+.5)/20.,w=ground?t/20.:t*2.*u/20.,x=ground?t*u:t*u*u;
   vec3 p=vec3(0.,r0,0.)+d*x;float r=length(p),h=max(0.,r-6360.);
   float rr=exp(-h/8.),mm=exp(-h/1.2);
   vec3 ext=(RAY*rr+m*mm*1.1+OZ*max(0.,1.-abs(h-25.)/15.))*w,mid=od+ext*.5;od+=ext;
   for(int j=0;j<2;j++){
     vec3 L=j==0?lampA:lampB;float P=j==0?powerA:powerB;
     if(P<1e-5)continue;
     float k=dot(d,L),g=.76;
     float pr=.0597*(1.+k*k),pm=.0796*(1.-g*g)*pow(1.+g*g-2.*g*k,-1.5)*.85+.012;
     vec3 T=exp(-mid-depths(h,dot(p,L)/r));
     vec3 more=exp(-(mid+depths(h,max(.02,dot(p,L)/r+.12))*.45))*.055*smoothstep(-.14,.12,L.y);
     sum+=P*w*(RAY*rr*(pr*T+more)+m*mm*(pm*T+more));
   }
 }
 // The sea itself is drawn in sea.ts. Below the horizon this is the haze over it.
 // Light that scatters many times turns the daytime horizon white, not green.
 float g=dot(sum,vec3(.2126,.7152,.0722));
 sum=mix(sum,g*vec3(.90,1.,1.13),.62*exp(-abs(y+.02)*9.)*smoothstep(.06,.30,lampA.y));
 sum*=mix(vec3(1.),vec3(1.07,.93,1.05),smoothstep(.15,.02,abs(lampA.y))*smoothstep(-.2,-.02,lampA.y));
 o=vec4(sum,1.);
}`
export const airLook=`
uniform sampler2D air;
vec2 sphere(vec3 d){return vec2(atan(d.x,-d.z)*.15915494+.5,.5+.5*sign(d.y)*sqrt(abs(d.y)));}
vec3 airAt(vec3 d){return textureLod(air,sphere(d),0.).rgb;}
`
// What is left of sunlight at height h (km) with the sun at height y.
export function transmission(y:number,h:number,mist:number){
 const r0=R+h,mu=Math.max(-Math.sqrt(2*h/R)-.004,y),b=r0*mu,t=-b+Math.sqrt(b*b-(r0*r0-TOP*TOP))
 let a=0,m=0,o=0
 for(let i=0;i<32;i++){
   const u=(i+.5)/32,w=t*2*u/32,x=t*u*u,z=Math.max(0,Math.sqrt(r0*r0+x*x+2*r0*x*mu)-R)
   a+=Math.exp(-z/8)*w;m+=Math.exp(-z/1.2)*w;o+=Math.max(0,1-Math.abs(z-25)/15)*w
 }
 const k=.0044*(.6+1.6*mist)
 return [[.0058,.00065],[.0135,.00188],[.0331,.000085]].map(([r,z])=>Math.exp(-(r*a+k*m+z*o)))
}
