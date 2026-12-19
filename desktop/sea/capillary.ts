export const potentials=`// Gradient noise with analytic horizontal slopes from the same potential.
vec3 corner(ivec3 cell,vec3 p){
  uvec3 q=uvec3(cell)*uvec3(1597334677u,3812015801u,2798796415u);
  uint n=q.x^q.y^q.z;
  n=(n^(n>>16u))*2246822519u;
  n=(n^(n>>13u))*3266489917u;
  n^=n>>16u;
  vec3 g=normalize(vec3(uvec3(n,n>>8u,n>>16u)&255u)-127.5);
  return vec3(dot(g,p),g.xy);
}
vec3 plane(ivec3 c,vec3 f,vec2 a,vec2 da){
  vec3 x=corner(c,f),y=corner(c+ivec3(1,0,0),f-vec3(1.,0.,0.));
  vec3 z=corner(c+ivec3(0,1,0),f-vec3(0.,1.,0.)),w=corner(c+ivec3(1,1,0),f-vec3(1.,1.,0.));
  vec3 lo=mix(x,y,a.x),hi=mix(z,w,a.x);
  return mix(lo,hi,a.y)+vec3(0.,da*vec2(mix(y.x-x.x,w.x-z.x,a.y),hi.x-lo.x));
}
vec3 field(vec3 p){
  vec3 f=fract(p),a=f*f*f*(f*(6.*f-15.)+10.);
  vec2 da=30.*f.xy*f.xy*(f.xy-1.)*(f.xy-1.);
  ivec3 cell=ivec3(floor(p));
  return mix(plane(cell,f,a.xy,da),plane(cell+ivec3(0,0,1),f-vec3(0.,0.,1.),a.xy,da),a.z);
}
`
