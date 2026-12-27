// Tools shared by the larger style groups: panels, colour ramps, stitches,
// yarn, little shapes. They follow the helpers in shaders/cabin.ts.
export const craft = `
float pix(){return max(.00004,length(fwidth(restPoint))*.55);}
float hash2(vec2 p){return hash(vec3(p,1.7));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
// Metres sideways from the middle of the nearest seat.
float seatX(){return abs(restPoint.x)-.414;}
// Runs smoothly through the style's five colours and round again.
vec3 ramp(float t){
  t=fract(t)*5.;
  int i=int(t);
  return mix(pal[i],pal[(i+1)%5],smoothstep(0.,1.,fract(t)));
}
vec3 pick5(float h){return pal[int(min(4.,floor(h*5.)))];}
float ink(float d,float px){return 1.-smoothstep(-px,px,d);}
float segment(vec2 p,vec2 a,vec2 b){vec2 q=p-a,r=b-a;return length(q-r*clamp(dot(q,r)/dot(r,r),0.,1.));}
float triangle(vec2 p,float r){
  const float k=1.7320508;
  p.x=abs(p.x)-r;p.y=p.y+r/k;
  if(p.x+k*p.y>0.)p=vec2(p.x-k*p.y,-k*p.x-p.y)*.5;
  p.x-=clamp(p.x,-2.*r,0.);
  return -length(p)*sign(p.y);
}
// Pale cloth passes some light on instead of going grey in the dark.
void airy(inout Skin m,float k){m.glow+=m.base*k*(.35+.65*work.x);}
// Woollen halo: fibres catch the light round every edge.
void woolly(inout Skin m,float k){
  m.rough=.95;m.coat=0.;
  m.sheen=k*(m.base*.42+.035);
  airy(m,.10*k);
}
void satinWeave(inout Skin m,float k){
  vec2 d;m.bump+=k*hide(4.,.04,d);
  m.base*=.93+.14*d.x;
}
// Stocking stitch. Two leaning strands to a stitch, each row over the next.
// Returns height, and slope, stitch number and place along the strand.
float knit(vec2 u,vec2 size,out vec2 slope,out vec2 id,out vec2 strand){
  vec2 p=u/size;
  float x=fract(p.x)-.5,s=x<0.?-1.:1.,best=-9.;
  vec2 along=normalize(vec2(s*.46,1.)),across=vec2(along.y,-along.x);
  slope=vec2(0.);id=floor(p);strand=vec2(0.);
  for(int j=-1;j<=1;j++){
    float row=floor(p.y)+float(j);
    vec2 q=vec2(x-s*.235,p.y-row-.5);
    float a=dot(q,along)/.80,b=dot(q,across)/.225;
    float h=1.-a*a-b*b;
    if(h>best){
      best=h;
      slope=(a/.80*along+b/.225*across)*.32;
      id=vec2(floor(p.x),row);
      strand=vec2(a,b);
    }
  }
  return sqrt(max(0.,best));
}
// Fine fibres twisted round a strand of yarn.
float twist(vec2 strand,float turns){return .5+.5*sin(strand.x*turns+strand.y*4.);}
void yarnSkin(inout Skin m,vec3 tone,float h,vec2 slope,vec2 strand,float px,float size){
  float close=1.-smoothstep(size*.10,size*.42,px);
  float ply=mix(.5,twist(strand,26.),close);
  m.base=tone*mix(.72,(.30+.78*h)*(.80+.32*ply),close);
  m.bump+=close*lift(slope)*1.15;
  m.bump+=close*.10*lift(vec2(cos(strand.x*26.+strand.y*4.),0.));
  vec2 d;m.bump+=.30*hide(4.,.022,d);
  woolly(m,1.25);
}
// Specks of light thrown round the cabin by the mirror ball.
float flecks(){
  vec3 b=P-vec3(0.,1.127,-.449);
  float far=length(b);b/=far;
  vec2 g=vec2(atan(b.x,b.z)*5.1+time*1.4,b.y*13.),q=fract(g)-.5;
  float spot=(1.-smoothstep(.06,.20,length(q*vec2(1.,.8))))*step(.45,hash(vec3(floor(g),4.)));
  return spot*(1.-smoothstep(.9,2.4,far))*max(0.,.2-dot(normalize(axis),b))*.8;
}
// Scattered small shapes: squiggle, ring, triangle, zigzag, cross, dots, planet.
// Returns coverage, and which colour it wants.
float confetti(vec2 u,float size,float seed,float px,out float tone){
  vec2 g=u/size;
  g.x+=.5*mod(floor(g.y),2.);
  vec2 id=floor(g);
  float h=hash(vec3(id,seed)),h2=hash(vec3(id.yx,seed+4.)),h3=hash(vec3(id,seed+9.));
  vec2 p=(fract(g)-.5-.22*(vec2(h2,h3)-.5))*rot(h*6.283);
  float w=.040,d=9.;
  int kind=int(h2*7.);
  if(kind==0)d=max(abs(p.y-.085*sin(p.x*19.))*.62,abs(p.x)-.30)-w;
  else if(kind==1)d=abs(length(p)-.16)-w*.8;
  else if(kind==2)d=abs(triangle(p,.20))-w*.75;
  else if(kind==3){float z=abs(fract(p.x*4.6)-.5)*.22-.055;d=max(abs(p.y-z)*.72,abs(p.x)-.28)-w;}
  else if(kind==4)d=min(max(abs(p.x)-w,abs(p.y)-.18),max(abs(p.y)-w,abs(p.x)-.18));
  else if(kind==5)d=min(length(p-vec2(.13,.02)),min(length(p+vec2(.11,.09)),length(p+vec2(.02,-.15))))-.052;
  else{
    vec2 q=p*rot(.4);
    float ring=abs(length(q*vec2(1.,2.9))-.27)*.5-w*.42;
    d=min(length(q)-.135,max(ring,-(length(q)-.165)*step(0.,q.y)));
  }
  tone=h3;
  return ink(d,px/size)*step(.14,h);
}
`

const leather = 'm.base=second;hidePebble(m,.8);'
// Puts one style together from its parts.
export const look = (parts: { cloth: string; firm?: string; carpet?: string; paint?: string; wood?: string; seam?: number; all?: string }) => `
  ${parts.all ?? ''}
  if(soft){
    vec2 u=cloth();
    float px=pix();
    if(firm){${parts.firm ?? leather}}
    else{${parts.cloth}}
    ${parts.seam === 0 ? '' : `sew(m,${(parts.seam ?? 1).toFixed(2)});`}
  }
  ${parts.carpet ? `if(zone==6.){vec2 u=cloth();float px=pix();${parts.carpet}}` : ''}
  ${parts.paint ? `if(zone==10.){vec2 u=cloth();float px=pix();${parts.paint}}` : ''}
  ${parts.wood ? `if(zone==7.){${parts.wood}}` : ''}
`
