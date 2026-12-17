// The steering rim's pivot, tilt and travel in the seated driver's local frame.
// Share the deformation between the skin vertices and their hair roots.
export const seatedPose = `
uniform vec2 seat;
uniform float seatRow;
uniform vec3 neckAngle, neckOffset;
// Breath, relaxed arm weight, tail travel and presence of a tail.
uniform vec4 limbs;
uniform vec4 settle; // lean, upper-body drift, hip shift, lift
mat2 swivel(float a){float s=sin(a), c=cos(a);return mat2(c,s,-s,c);}
vec3 turnNeck(vec3 v, float w){
  // The packed weights reach 0.1 across the upper chest. Transfer part of a
  // large turn there while preserving the rigid head seam and fixed paws.
  vec3 r=neckAngle*w;
  float big=smoothstep(.35,2.1,abs(neckAngle.y));
  float shoulder=w*(1.-w)/(w+.19)*big;
  r.y+=.64*neckAngle.y*shoulder;
  v.xy=swivel(r.z)*v.xy;
  v.yz=swivel(r.x)*v.yz;
  v.zx=swivel(r.y)*v.zx;
  return v;
}
vec3 drive(vec3 v,float arm,float neck){
  float grip=smoothstep(1.05,3.98,v.z)*arm;
  float rest=limbs.y*arm*smoothstep(.35,1.05,v.x);
  float torso=smoothstep(-5.3,-1.7,v.y)*(1.-neck)*(1.-grip);
  // The head offset contains the other half of the same neck blend.
  v.y+=(.057*limbs.x-.33*settle.x)*torso;
  v.x+=torso*(.014*limbs.x*v.x+.21*limbs.y-settle.y);
  v.z+=torso*(.034*limbs.x-.11*limbs.y-.22*settle.x);
  // Keep the loaded hip on the cushion and the paws fixed to the wheel.
  float hips=smoothstep(-6.48,-4.95,v.y)*(1.-smoothstep(-4.65,-1.92,v.y))
    *(1.-smoothstep(1.05,2.4,v.z))*(1.-arm);
  v.x-=.16*settle.z*hips;
  v.y+=.078*settle.w*(torso+hips)+.045*settle.z*v.x*torso;
  v.z+=.052*settle.z*v.x*torso;
  // The original tail curls past the outside hip before the tip slopes
  // down the seat. Exclude the nearer shin and keep the base fixed.
  float tip=limbs.w*smoothstep(1.43,1.74,v.x)*smoothstep(5.42,6.52,-v.y)
      *smoothstep(.17,2.4,v.z)*(1.-smoothstep(3.,3.45,v.z));
  v.x+=tip*limbs.z*.23;
  v.y+=tip*abs(limbs.z)*.056;
  v.z-=tip*limbs.z*.065;
  vec3 a=v-vec3(.064,-3.49,4.225);
  vec3 up=vec3(0.,.9359,.3523);
  vec2 p=vec2(a.x,dot(a,up));
  float angle=seat.x*.31*grip*(1.-rest);
  vec2 delta=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p-p;
  v+=vec3(delta.x,0.,0.)+up*delta.y;
  // Arc the outside arm around its shoulder, raising the paw over the
  // wheel. Ease the wrist back to align the digits with the door sill.
  if(rest>0.){
    vec2 pivot=vec2(1.17,.49);
    vec2 wrist=vec2(1.85,3.83);
    v.xz=wrist+swivel(.48*rest*grip)*(v.xz-wrist);
    v.xz=pivot+swivel(-.754*rest)*(v.xz-pivot);
    v.y+=grip*(.25*rest+.65*sin(3.141593*rest));
  }
  // Passengers rest both paws above their knees. Apply the same shoulder
  // rotation to the packed coat guides as to the skin beneath them.
  if(seatRow>=2. && arm>0.){
    vec2 joint=vec2(-1.91,.37);
    v.yz=joint+swivel(.59*arm)*(v.yz-joint);
    v.x*=1.-.24*grip;
  }
  // The actual front cushion is deeper than the original rig's bench.
  // Route the shins past its lip, keeping the feet on the floor. The
  // narrower rear footwell ends immediately behind the front seat.
  if(seatRow>0.){
    float lower=(1.-arm)*smoothstep(3.9,5.25,-v.y);
    float knee=smoothstep(.7,3.55,v.z)*lower;
    float foot=smoothstep(6.3,8.35,-v.y);
    float back=step(2.5,seatRow);
    v.z+=knee*mix(2.17,1.52-.82*foot,back);
    v.y+=knee*mix(seatRow==1.?.22:.58,.14,foot);
  }
  float lean=(1.-neck)*seat.y*smoothstep(-5.1,-.6,v.y)*(1.-grip);
  if(neck>0.)v=turnNeck(v,neck)+neckOffset*neck;
  v.x-=lean*.49;
  v.z-=lean*.23;
  return v;
}`

// Head coordinates are packed separately from the body. The muzzle, lids
// and ears use the same deformation on the textured skin and hair guides.
export const facePose = `
uniform vec4 expression; // ears, blink, sniff
uniform float gaze;
uniform vec4 eyesAt;     // eye centre on positive X, globe radius
uniform vec4 earAt;      // hinge and muzzle depth
vec3 animateFace(vec3 v,float eye){
  if(eyesAt.w<=0.)return v;
  float side=sign(v.x);
  vec3 q=vec3(abs(v.x),v.yz);
  vec3 ear=q-earAt.xyz;
  float earMask=smoothstep(-.075,.23,ear.y+ear.x*.85)
    *smoothstep(-.19,.015,ear.x)*(1.-smoothstep(.15,.43,abs(ear.z)));
  float flick=earMask*(side>0.?expression.x:expression.y);
  ear.yz=swivel(flick)*ear.yz;
  ear.xy=swivel(.42*flick)*ear.xy;
  v=(ear+earAt.xyz)*vec3(side,1.,1.);
  float nose=smoothstep(earAt.w-.34,earAt.w,v.z)*(1.-smoothstep(.15,.52,abs(v.x)));
  v.yz+=nose*expression.w*vec2(.029,.012);
  float r=eyesAt.w;
  if(eye>0.){
    vec2 pivot=vec2(eyesAt.z,side*eyesAt.x);
    v.zx=pivot+swivel(gaze)*(v.zx-pivot);
  }
  float lid=eye>0.?1.:(1.-smoothstep(1.22,2.1,length(q-eyesAt.xyz)/r));
  v.y=mix(v.y,eyesAt.y-.09*r,expression.z*lid*(eye>0.?1.:.96));
  v.z+=expression.z*lid*(eye>0.?-.32:.07)*r;
  return v;
}`
