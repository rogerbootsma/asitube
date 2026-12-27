var _=`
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
`,ae="m.base=second;hidePebble(m,.8);",s=e=>`
  ${e.all??""}
  if(soft){
    vec2 u=cloth();
    float px=pix();
    if(firm){${e.firm??ae}}
    else{${e.cloth}}
    ${e.seam===0?"":`sew(m,${(e.seam??1).toFixed(2)});`}
  }
  ${e.carpet?`if(zone==6.){vec2 u=cloth();float px=pix();${e.carpet}}`:""}
  ${e.paint?`if(zone==10.){vec2 u=cloth();float px=pix();${e.paint}}`:""}
  ${e.wood?`if(zone==7.){${e.wood}}`:""}
`;var te=`
  float rib=u.x/.0042,see=1.-smoothstep(.0005,.0014,px),wale=cos(6.28318*rib);
  m.base*=1.-.26*see*(.5-.5*wale);
  m.bump+=lift(vec2(-.55*see*sin(6.28318*rib),0.));
  satinWeave(m,.35);
  m.rough=.88;m.sheen=.16*m.base+.035;`,W={deco:s({cloth:`
    vec2 q=u/.082;
    float d=.5,start=floor((q.y-.5)/.35)+1.;
    vec2 c=vec2(0.),id=vec2(0.);
    for(int k=0;k<4;k++){
      float row=start+float(k),off=.5*mod(row,2.);
      c=q-vec2(floor(q.x-off+.5)+off,row*.35);
      id=vec2(floor(q.x-off+.5),row);
      d=length(c);
      if(d<.5)break;
    }
    float e=px/.082,a=atan(c.x,c.y);
    float arcs=max(max(line(d-.487,.012,e),line(d-.37,.007,e)),max(line(d-.25,.007,e),line(d-.12,.007,e)));
    float ray=abs(fract(a*2.55+.5)-.5)/2.55*d;
    float rays=line(ray,.006,e)*step(.12,d)*step(d,.37);
    float gold=max(arcs,rays);
    m.base=mix(pal[0],pal[1],smoothstep(.25,.37,d)*step(d,.49));
    m.base*=.72+.5*d;
    m.sheen=.5*m.base+.012;m.rough=.86;
    satinWeave(m,.35);
    m.bump+=lift(normalize(c+1e-4))*.35*smoothstep(.40,.5,d)*(1.-smoothstep(.002,.006,px));
    m.base=mix(m.base,pal[2],gold);
    m.metal=.92*gold;m.rough=mix(m.rough,.30,gold);m.sheen*=1.-gold;`}),diner:s({cloth:`
    float x=abs(seatX()),edge=x-.165;
    bool seat=zone<2.;
    float inner=seat?ink(edge,px):zone==18.?ink(x-.235,px):0.;
    m.base=mix(pal[0],pal[1],inner);
    if(zone==4.){
      float v=u.y-.815;
      vec2 g=floor(u/.021);
      m.base=mix(m.base,mix(pal[1],pal[3],mod(g.x+g.y,2.)),ink(abs(v)-.021,px));
      m.base=mix(m.base,pal[2],line(abs(v)-.0255,.0022,px));
    }
    if(seat)m.base=mix(m.base,pal[2],line(edge,.0042,px));
    vec3 g=restPoint*620.,id=floor(g);
    float star=step(.90,hash(id)),roll=pow(max(0.,sin(hash(id+3.)*6.28+dot(eye-P,vec3(9.,13.,7.)))),9.);
    m.glow+=star*roll*.34*(m.base+.25)*(1.-smoothstep(.0006,.0022,px));
    m.base*=1.+.10*star;
    hidePebble(m,.42);
    m.rough=.30;m.coat=.55;m.sheen=vec3(0.);`,firm:"m.base=zone==16.?pal[1]:pal[0];hidePebble(m,.5);m.rough=.32;m.coat=.45;",carpet:"vec2 g=floor(u/.085);m.base=mix(pal[1]*.9,pal[3],mod(g.x+g.y,2.));m.bump=vec3(0.);m.rough=.24;m.coat=.9;m.sheen=vec3(0.);"}),atomic:s({cloth:`
    vec2 g=u/.118;g.x+=.5*mod(floor(g.y),2.);
    vec2 id=floor(g);
    float h=hash(vec3(id,2.)),h2=hash(vec3(id,6.)),e=px/.118;
    vec2 p=(fract(g)-.5-.12*(vec2(h2,h)-.5))*rot(h*6.283);
    float a=atan(p.x,p.y),r=length(p),d=9.;
    vec3 tone=pal[1+int(h2*3.99)];
    if(h<.52){
      // Two tapering arms that meet in a soft elbow.
      vec2 q=vec2(abs(p.x),p.y),arm=vec2(.30,-.20),from=vec2(0.,.13);
      float k=clamp(dot(q-from,arm)/dot(arm,arm),0.,1.);
      d=length(q-from-arm*k)-mix(.098,.030,k);
    }else{
      float n=8.,s=(fract(a/6.28318*n+.5)-.5)*6.28318/n*r,major=mod(floor(a/6.28318*n+.5),2.);
      float tip=mix(.24,.36,major);
      d=max(abs(s)-.014*(1.-r/tip)-.004,r-tip);
      d=min(d,length(vec2(s,r-tip))-.026);
      d=min(d,r-.045);
    }
    m.base=pal[0];
    float t1=line(abs(p.x*.8+p.y-.30)+max(0.,abs(p.x)-.12),.006,e);
    m.base=mix(m.base,pal[4]*.4,t1*.7);
    m.base=mix(m.base,tone,ink(d,e));
    m.base=mix(m.base,pal[4]*.16,h<.52?line(d+.022,.006,e):0.);
    vec2 n;m.bump+=.55*hide(3.,.075,n);m.base*=.78+.34*n.y;
    m.rough=.9;m.sheen=.08*m.base+.012;`}),mod:s({cloth:`
    vec2 g=u/.108,id=floor(g),p=fract(g)-.5;
    float e=px/.108,odd=mod(id.x+id.y,2.);
    vec2 q=abs(p);
    float round=length(p),square=pow(q.x*q.x*q.x*q.x+q.y*q.y*q.y*q.y,.25);
    float d=mix(square,round,odd);
    float k=odd>.5?0.:2.;
    m.base=pal[int(mod(k,4.))];
    m.base=mix(m.base,pal[int(mod(k+1.,4.))],ink(d-.43,e));
    m.base=mix(m.base,pal[int(mod(k+2.,4.))],ink(d-.30,e));
    m.base=mix(m.base,pal[int(mod(k+3.,4.))],ink(d-.17,e));
    m.base=mix(m.base,pal[4],ink(d-.065,e));
    hidePebble(m,.32);m.rough=.24;m.coat=.8;m.sheen=vec3(0.);`,firm:"m.base=pal[4];hidePebble(m,.4);m.rough=.28;m.coat=.6;"}),flower:s({cloth:`
    m.base=pal[0];
    for(int i=0;i<2;i++){
      float size=i==0?.066:.118;
      vec2 g=u/size+float(i)*vec2(.37,.61);g.x+=.5*mod(floor(g.y),2.);
      vec2 id=floor(g);
      float h=hash(vec3(id,float(i)*5.+1.)),h2=hash(vec3(id,float(i)*5.+3.)),e=px/size;
      if(h<.24)continue;
      vec2 p=fract(g)-.5-.09*(vec2(h,h2)-.5);
      float n=h2<.4?5.:h2<.75?7.:9.,a=atan(p.x,p.y)+h*6.28,r=length(p);
      float s=(fract(a/6.28318*n+.5)-.5)*6.28318/n;
      float petal=length(vec2(r*sin(s),r*cos(s)-.255)/vec2(n<6.?.150:n<8.?.108:.082,.165))-1.;
      vec3 tone=i==0?pal[1]:pal[1+int(h2*2.99)];
      m.base*=1.-.26*exp(-max(0.,petal)*7.);
      m.base=mix(m.base,tone*(.80+.42*r/.4),ink(petal*.09,e));
      float heart=r-.088;
      m.base=mix(m.base,pal[4],ink(heart,e));
      m.base*=1.-.4*line(heart,.010,e);
      m.bump+=.45*lift(p/max(r,.05))*ink(petal*.09,.02)*(1.-smoothstep(.001,.004,px));
    }
    satinWeave(m,.5);m.rough=.88;m.sheen=.10*m.base+.02;`}),sunset:s({cloth:`
    bool back=zone==0.||zone==2.||zone==18.;
    float y=restPoint.y-.70,w=.0305;
    float d=zone==4.?u.y-.80-.030*sin(u.x*8.)+.080:zone==1.||y<0.?abs(seatX()):length(vec2(seatX(),y));
    float from=zone==4.?0.:.135;
    m.base=diffuse;
    ${te}
    float t=(d-from)/w,band=floor(t);
    float inside=ink(max(from-d,d-from-5.*w),px);
    float gap=smoothstep(.0008-px,.0008+px,(.5-abs(fract(t)-.5))*w);
    float shade=dot(m.base,vec3(.33))/max(.01,dot(diffuse,vec3(.33)));
    m.base=mix(m.base,pal[int(clamp(4.-band,0.,4.))]*shade,inside*gap);
    if(back&&zone!=2.){
      float sun=ink(length(vec2(seatX(),y))-.082,px)*step(0.,y+.004);
      m.base=mix(m.base,mix(pal[3],pal[2],smoothstep(.09,0.,y))*shade,sun);
    }`,firm:"m.base=second;hidePebble(m,1.);",paint:`
    float x=abs(restPoint.x)-.36,t=x/.042+2.5;
    float inside=ink(abs(x)-.105,px),gap=smoothstep(.0007-px,.0007+px,(.5-abs(fract(t)-.5))*.042);
    m.base=mix(m.base,pal[int(clamp(floor(t),0.,4.))],inside*gap);m.rough=.3;`}),wallpaper:s({cloth:`
    vec2 g=u/vec2(.128,.110);g.y+=.5*mod(floor(g.x),2.);
    vec2 p=fract(g)-.5;
    float e=px/.115;
    vec2 q=abs(p)*vec2(1.,.93);
    float d=pow(pow(q.x,2.7)+pow(q.y,2.7),.37);
    float ring=0.;
    m.base=pal[0];
    m.base=mix(m.base,pal[1],ink(d-.475,e));
    m.base=mix(m.base,pal[2],ink(d-.385,e));
    m.base=mix(m.base,pal[3],ink(d-.275,e));
    m.base=mix(m.base,pal[1],ink(d-.175,e));
    m.base=mix(m.base,pal[4],ink(d-.085,e));
    float edge=min(min(abs(d-.475),abs(d-.385)),min(min(abs(d-.275),abs(d-.175)),abs(d-.085)));
    m.base*=1.-.30*exp(-edge/.010);
    float flock=ink(d-.475,e)*(1.-ink(d-.385,e))+ink(d-.275,e)*(1.-ink(d-.175,e));
    vec2 n;m.bump+=(.35+.5*flock)*hide(4.,.045,n);m.base*=.84+.3*n.x;
    m.bump+=lift(sign(p)*q/max(d,.05))*.45*exp(-edge/.012)*(1.-smoothstep(.0008,.003,px));
    m.rough=.92;m.sheen=(.12+.38*flock)*m.base+.02;`}),disco:s({cloth:`
    vec2 g=u/vec2(.0088,.0074);g.x+=.5*mod(floor(g.y),2.);
    vec2 id=floor(g),p=fract(g)-.5;
    float h=hash(vec3(id,3.)),h2=hash(vec3(id,8.)),e=px/.008;
    float close=1.-smoothstep(.12,.45,e),r=length(p*vec2(1.,.86));
    float wave=.5+.5*sin(u.x*7.+3.*noise3(restPoint*4.)+u.y*11.);
    float two=smoothstep(.44,.56,wave+.10*(h-.5));
    m.base=mix(pal[0],pal[1],two);
    float disc=ink(r-.49,max(e,.02));
    m.base*=mix(.75,mix(.12,1.,disc)*(1.-.5*ink(length(p-vec2(0.,.34))-.055,e)),close);
    vec2 tilt=vec2(h-.5,h2-.5);
    m.bump+=lift(tilt*(1.5*close+.35)+close*vec2(0.,-.5)*p.y);
    m.metal=.95;m.rough=mix(.34,.13,close);m.sheen=vec3(0.);
    float flash=pow(max(0.,sin(6.283*h+dot(eye-P,vec3(7.,11.,5.))*(1.+h2)+time*.35)),34.);
    m.glow+=flash*(m.base*1.3+.22)*(.4+.6*close);`,all:"if(soft||zone==6.)m.glow+=flecks()*(m.base*.8+.05);",seam:.4}),memphis:s({cloth:`
    m.base=zone==1.?pal[1]:zone==2.?pal[2]:pal[0];
    float tone,a=confetti(u+.31,.044,3.,px,tone);
    m.base=mix(m.base,vec3(.012),a*step(.45,tone));
    float b=confetti(u,.128,1.,px,tone);
    vec3 hue=tone<.34?pal[3]:tone<.62?pal[4]:tone<.82?vec3(.012):pal[2];
    float c=confetti(u-vec2(.004,-.004),.128,1.,px,tone);
    m.base=mix(m.base,vec3(.012),c*step(tone,.62));
    m.base=mix(m.base,hue,b);
    satinWeave(m,.35);m.rough=.7;m.sheen=.05*m.base+.01;`,firm:"m.base=pal[3];hidePebble(m,.5);",carpet:"vec2 g=fract(u/.045)-.5;m.base=mix(m.base,vec3(.012),ink((length(g)-.17)*.045,px));"}),miami:s({cloth:`
    bool back=zone==0.||zone==2.||zone==18.;
    m.rough=.42;m.coat=.35;
    if(back){
      float y=clamp((restPoint.y-.50)/.56,0.,1.);
      m.base=mix(pal[0],pal[1],smoothstep(.12,.55,y));
      m.base=mix(m.base,pal[2],smoothstep(.55,1.,y));
      vec2 p=vec2(seatX(),restPoint.y-.80);
      float cut=(.5-abs(fract(p.y/.030)-.5))*.030-.0125*smoothstep(.10,-.15,p.y);
      float sun=ink(length(p)-.150,px)*mix(1.,smoothstep(-px,px,cut),step(p.y,.06));
      vec3 hot=mix(pal[4],pal[3],smoothstep(.13,-.13,p.y));
      m.base=mix(m.base,hot,sun);m.glow+=hot*sun*.42*(1.-.4*smoothstep(0.,-.15,p.y));
      hidePebble(m,.35);
    }else{
      m.base=pal[2]*.30;hidePebble(m,.35);
      vec2 g=u/.052,e=(.5-abs(fract(g)-.5))*.052;
      float near=min(e.x,e.y),run=.75+.25*sin(u.y*14.-time*1.2);
      m.glow+=side()*run*(.75*line(near,.0010,px)+.16*exp(-near/.0045));
    }`,firm:"m.base=pal[2]*.35;hidePebble(m,.7);m.glow+=side()*.5*line(work.y,.0010,px);",carpet:"vec2 e=(.5-abs(fract(u/.09)-.5))*.09;float near=min(e.x,e.y);m.base*=.4;m.glow+=side()*(.5*line(near,.0011,px)+.08*exp(-near/.008));"}),windbreaker:s({cloth:`
    float zig=abs(fract(u.x*3.6+.25)-.5)*.16;
    float t=(u.y*1.15+u.x*.55+zig)/.125,band=floor(t),h=hash(vec3(band,4.,1.));
    float edge=(.5-abs(fract(t)-.5))*.125;
    m.base=pick5(fract(band*.4+.1));
    m.base=mix(vec3(.80,.82,.85),m.base,smoothstep(.0022-px,.0022+px,edge));
    m.base*=1.-.35*exp(-max(0.,edge-.0022)/.0022);
    vec3 q=restPoint*vec3(30.,34.,30.);
    float fold=abs(noise3(q+1.7*noise3(q*.5))-.5)+.5*abs(noise3(q*2.3+4.)-.5);
    m.bump+=slopeOf(-.0085*fold);
    m.base*=.80+.62*fold;
    float grid=max(line((.5-abs(fract(u.x/.0042)-.5))*.0042,.00012,px),line((.5-abs(fract(u.y/.0042)-.5))*.0042,.00012,px));
    m.base*=1.-.14*grid;
    m.rough=.36;m.coat=.10;m.sheen=.12*m.base+.02;`}),y2k:s({cloth:`
    vec3 v=normalize(eye-P),n=normalize(axis);
    float f=1.-abs(dot(n,v));
    vec3 inside=P-v*.012;
    float rib=.5+.5*cos(6.28318*inside.y/.0072),see=1.-smoothstep(.0008,.003,px);
    float cloud=noise3(inside*22.);
    m.base=diffuse*(.42+.30*rib*see+.20*cloud);
    m.glow+=diffuse*(.10+.16*rib*see*(1.-f)+.20*f*f)+.05*f;
    float speck=step(.965,hash(floor(inside*420.)))*(1.-smoothstep(.0007,.0025,px));
    m.glow+=speck*(diffuse+.2)*.20;
    m.rough=.16;m.coat=1.;m.sheen=vec3(0.);`,firm:"vec2 d;m.bump+=.14*hide(6.,.06,d);m.base=vec3(.62,.65,.69);m.metal=.85;m.rough=.33;",seam:.6})};var F="m.rough=.94;m.coat=0.;m.base=mix(m.base,vec3(1.),.10);m.sheen=m.base*.34+.05;airy(m,.25);",I={"pastel-cloud-ombre":s({cloth:`
    float drift=fbm(restPoint*1.7+vec3(0.,.012*time,0.));
    m.base=ramp(restPoint.y*.72+restPoint.z*.16+abs(restPoint.x)*.20+.34*drift+.004*time);
    vec2 d;m.bump+=.42*hide(4.,.06,d);
    m.bump+=slopeOf(-.0045*noise3(restPoint*19.));
    m.base*=.94+.10*d.x;${F}`,firm:`m.base=ramp(restPoint.y*.72+restPoint.z*.16+abs(restPoint.x)*.20)*.92;hidePebble(m,.5);${F}`,seam:.5}),"pastel-watercolor":s({cloth:`
    float t=time*.022;
    vec3 q=restPoint*3.4;
    vec3 w=q+1.3*vec3(noise3(q*1.1+t),noise3(q*1.1+9.-t),noise3(q*1.1+21.));
    float a=noise3(w*1.05),b=noise3(w*1.35+31.),c=noise3(w*.9+57.);
    vec3 paper=vec3(.90,.87,.82);
    m.base=paper;
    // Three washes. Pigment settles in a darker line where each one dried.
    for(int i=0;i<3;i++){
      float f=i==0?a:i==1?b:c;
      float wash=smoothstep(.44,.56,f),rim=exp(-pow((f-.465)/.014,2.));
      vec3 dye=mix(pal[i],pal[(i+2)%5],.5+.5*sin(time*.11+float(i)*2.1));
      m.base=mix(m.base,dye,wash*(.74+.22*noise3(q*7.+float(i)*5.))+.34*rim);
    }
    vec2 d;m.bump+=.36*hide(3.,.11,d);
    float grain=noise3(restPoint*260.);
    m.base=mix(m.base,paper,.16*smoothstep(.62,.9,grain+.3*(d.x-.5)));
    ${F}`,seam:.6}),"pastel-macaron":s({cloth:`
    vec2 d;m.bump+=.5*hide(4.,.032,d);
    float sugar=step(.955,hash(floor(restPoint*900.)))*(1.-smoothstep(.0004,.0014,px));
    m.base=diffuse*(zone==2.?1.10:1.)*(.90+.16*d.x);
    // The ruffled cream foot of the biscuit, all along the piping.
    float foot=1.-smoothstep(.0030,.0062,work.y+.0011*(noise3(restPoint*520.)-.5));
    m.base=mix(m.base,thread*(.78+.40*noise3(restPoint*430.)),foot);
    m.bump+=foot*slopeOf(-.0010*noise3(restPoint*430.));
    ${F}m.base+=sugar*.10;m.glow+=sugar*.05;`,firm:`m.base=second;hidePebble(m,.5);${F}`,seam:0}),"pastel-aurora-silk":s({cloth:`
    m.base=pal[0];
    float t=time*.05;
    for(int i=0;i<4;i++){
      float k=float(i);
      float wave=.075*sin(restPoint.x*4.3+t*(1.+.3*k)+k*1.9)+.060*sin(restPoint.z*5.1-t*1.3+k*2.7)+.05*(noise3(restPoint*2.6+vec3(t,k*7.,0.))-.5);
      float y=fract(restPoint.y*1.45+k*.25+wave+.02*t)-.5;
      m.base=mix(m.base,pal[1+i],.80*exp(-y*y/.0150));
    }
    // Silk threads all lie one way and catch a long soft sheen.
    float thread1=noise3(vec3(u.x*620.,u.y*22.,1.));
    m.base*=.95+.09*thread1*(1.-smoothstep(.0006,.0022,px));
    vec2 d;m.bump+=.18*hide(4.,.05,d);
    ${F}m.rough=.84;m.sheen*=1.5;`,firm:`m.base=pal[0]*.92;hidePebble(m,.5);${F}`,seam:.5})},$={"yarn-self-knitting":s({cloth:`
    vec2 size=vec2(.0235,.0170),slope,id,strand;
    // Rows creep upwards while a slow wave of new stitches runs across.
    vec2 q=u+vec2(0.,-.0022*time);
    float h=knit(q,size,slope,id,strand);
    float front=id.x*.32+id.y*.85-time*.95;
    float work1=pow(.5+.5*sin(front*.21),14.);
    float t=(id.y*.013+.035*sin(id.x*.21+id.y*.05));
    vec3 tone=ramp(t);
    yarnSkin(m,tone,h,slope*(1.+1.1*work1),strand,px,.017);
    m.base*=1.+.22*work1;m.sheen*=1.+.9*work1;m.glow+=m.base*(.04+.07*work1);`,seam:.35}),"yarn-cable-knit":s({cloth:`
    vec2 size=vec2(.0112,.0084),slope,id,strand;
    float wide=.092,x=(fract(u.x/wide)-.5)*wide,v=u.y*46.;
    float best=-1.,cx=0.,lean=0.;
    if(abs(x)<.031){
      for(int k=0;k<3;k++){
        float a=v*.5+2.0944*float(k);
        float c=.0165*sin(a),z=.30*sin(2.*a),r=(x-c)/.0118;
        float b=1.-r*r;
        if(b>0.&&sqrt(b)+z>best){best=sqrt(b)+z;cx=r;lean=.0165*cos(a)*23.;}
      }
    }
    m.base=diffuse;
    if(best>-1.){
      // Three fat ropes, plaited. Each is itself knitted.
      vec2 q=vec2(cx*.0118,u.y);
      float h=knit(q,size,slope,id,strand);
      yarnSkin(m,diffuse,h,slope*.75,strand,px,.0084);
      m.base*=.62+.40*clamp(best,0.,1.2);
      m.bump+=lift(vec2(cx,-lean*cx*.6))*1.25*(1.-smoothstep(.004,.012,px));
    }else{
      vec2 g=u/vec2(.0098,.0082);g.x+=.5*mod(floor(g.y),2.);
      vec2 p=fract(g)-.5;
      float h=1.-smoothstep(.05,.52,length(p));
      yarnSkin(m,diffuse*.80,h,p*.9,p*2.,px,.0084);
      m.base*=.72+.28*smoothstep(.031,.036,abs(x));
    }
    m.glow+=m.base*.03;`,seam:.3}),"yarn-granny-square":s({cloth:`
    vec2 g=u/.112,id=floor(g),p=fract(g)-.5;
    float e=px/.112,h1=hash(vec3(id,2.));
    float r=max(abs(p.x),abs(p.y)),a=length(p);
    float d=mix(a,r,smoothstep(.10,.24,r));
    float ring=min(4.,floor(d/.098)),f=fract(d/.098);
    float along=abs(p.x)>abs(p.y)?p.y:p.x;
    // Clusters of three trebles with a gap after each.
    float n=ring<.5?0.:ring*2.+1.,c=fract(along/(2.*max(ring+.5,1.)*.098)*n+.5);
    float gap=ring<.5||ring>3.5?0.:1.-smoothstep(.06,.15,abs(c-.5)*-1.+.5);
    float post=.5+.5*cos(6.28318*c*3.);
    vec3 tone=ring>3.5?thread:pal[int(mod(h1*5.+ring*(1.+floor(h1*3.)),5.))];
    tone*=1.+.10*sin(time*.42+h1*30.+ring);
    float round=sqrt(max(0.,1.-pow(2.*f-1.,2.)));
    vec2 s=vec2(2.*f-1.)*(abs(p.x)>abs(p.y)?vec2(sign(p.x),0.):vec2(0.,sign(p.y)));
    yarnSkin(m,tone,(.55+.45*round)*(.72+.28*post),s*.55,vec2(along*30.,f),px,.012);
    m.base*=1.-.80*gap*(1.-smoothstep(.002,.006,px));
    float joint=ink(.5-r-.012,e);
    m.base=mix(m.base,thread*(.62+.30*sin(along*260.)),joint);
    m.glow+=m.base*.035;`,seam:.3}),"yarn-rainbow-loom":s({cloth:`
    vec2 g=u/.0062,id=floor(g),p=fract(g)-.5;
    float over=mod(id.x+id.y,2.);
    vec2 q=over>.5?p:p.yx;
    float yarnNo=over>.5?id.x:id.y+500.,run=over>.5?u.y:u.x;
    float h=hash(vec3(yarnNo,1.,1.));
    // Coloured picks travel along their own thread, left to right and up.
    float head=fract(run*.55-time*.035*(.6+.8*h)+h*7.);
    float dyed=step(.42,hash(vec3(yarnNo,5.,2.)))*smoothstep(.0,.05,head)*(1.-smoothstep(.40,.62,head));
    vec3 tone=mix(diffuse,ramp(h*3.+head*.35),dyed);
    float round=sqrt(max(0.,1.-3.6*q.x*q.x))*(1.-.75*q.y*q.y);
    vec2 s=over>.5?vec2(q.x*2.2,q.y*.7):vec2(q.y*.7,q.x*2.2);
    yarnSkin(m,tone,round,s*.55,vec2(run*160.,q.x),px,.0062);
    m.glow+=m.base*(.03+.05*dyed);`,seam:.5}),"felt-embroidered-stars":s({cloth:`
    vec2 n1;m.bump+=.75*hide(4.,.034,n1);
    float fibre=noise3(vec3(u*rot(.6)*vec2(900.,120.),1.))+noise3(vec3(u*rot(-.8)*vec2(900.,120.),4.));
    m.base=(zone==2.?pal[1]:zone==4.?pal[2]:diffuse)*(.76+.16*fibre+.12*n1.x);
    float size=.088,e=px/size,best=9.,stitch=0.;
    vec2 g=u/size,id=floor(g),f=fract(g);
    vec2 here=.5+.32*(vec2(hash2(id),hash2(id+31.))-.5)*2.*.5;
    float thread2=9.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      vec2 c=id+vec2(x,y);
      vec2 at=vec2(x,y)+.5+.32*(vec2(hash2(c),hash2(c+31.))-.5);
      vec2 q=f-at;
      float w=hash2(c+7.),len=.09+.11*w,a=atan(q.x,q.y)+w*1.5,r=length(q);
      float points=w<.5?5.:4.,s=abs(fract(a/6.28318*points)-.5)*2.;
      float star=r-len*mix(.36,1.,pow(s,1.7));
      if(star<best){best=star;stitch=sin(a*34.+r*30.);thread2=w;}
    }
    // Running stitch joins some neighbours into constellations.
    vec2 a0=.5+.32*(vec2(hash2(id),hash2(id+31.))-.5);
    float joinD=9.,dash=0.;
    for(int i=0;i<3;i++){
      vec2 o=i==0?vec2(1.,0.):i==1?vec2(0.,1.):vec2(-1.,0.);
      vec2 lo=i==2?id+o:id;
      if(hash2(lo+(i==1?53.:17.))<.50)continue;
      vec2 c=id+o,b=o+.5+.32*(vec2(hash2(c),hash2(c+31.))-.5);
      float d=segment(f,a0,b);
      if(d<joinD){joinD=d;dash=dot(f-a0,normalize(b-a0));}
    }
    float sewn=line(joinD,.010,e)*step(.36,fract(dash*11.));
    float star=ink(best,e),twinkle=.5+.5*sin(time*(.5+thread2)+thread2*40.);
    m.base*=1.-.30*exp(-max(0.,best)/.030);
    vec3 gold=mix(thread,vec3(.95,.93,.88),step(.55,thread2));
    m.base=mix(m.base,gold*(.70+.30*stitch),max(star,.8*sewn));
    m.bump+=.5*lift(vec2(stitch,-stitch)*.4)*star*(1.-smoothstep(.0006,.002,px));
    woolly(m,1.2);
    m.glow+=m.base*.03+gold*star*(.05+.30*twinkle*twinkle);`,seam:.8})};var G={"living-lava":`
  if(soft||zone==10.){
    vec2 d,e,g;
    vec3 s=hide(1.,.33,d),fine=hide(1.,.125,e),grit=hide(4.,.05,g);
    // Heat drifts through the rock. The cracks breathe with it.
    float flow=fbm(restPoint*4.2+vec3(.02*time,-.05*time,.015*time));
    float beat=.5+.5*sin(time*.55+7.*noise3(restPoint*2.6));
    float heat=smoothstep(.32,.74,flow)*(.62+.38*beat)*(1.+.5*audio);
    if(firm||zone==10.)heat*=.55;
    float wide=mix(.42,.80,heat);
    float open=1.-smoothstep(.08,wide,d.y),vein=(1.-smoothstep(.05,.40,e.y))*smoothstep(.45,.9,heat);
    // Streaks of brighter melt travel along inside each crack.
    float melt=.62+.75*noise3(restPoint*24.+vec3(0.,-.55*time,.35*time));
    float hot=max(open*(.18+.82*heat)*melt,.6*vein);
    m.bump+=(1.5+.5*heat)*s+.75*fine+.55*grit;
    float glassy=smoothstep(.45,.7,noise3(restPoint*7.));
    m.base=diffuse*(.45+1.1*d.x*e.x)*(.7+.6*g.x);
    m.base*=1.-.8*open;
    vec3 fire=mix(vec3(.62,.020,.002),vec3(1.5,.30,.025),smoothstep(.12,.55,hot));
    fire=mix(fire,vec3(2.1,1.15,.30),smoothstep(.55,1.,hot));
    m.glow+=fire*smoothstep(.02,.62,hot)*1.15+vec3(.34,.040,.005)*heat*(1.-d.y)*.8;
    m.rough=mix(.78,.26,glassy);m.coat=.6*glassy;m.sheen=vec3(0.);
    m.glow+=vec3(1.3,.24,.02)*exp(-work.y/.0011)*heat*.55;
  }`,"liquid-mercury":`
  if(soft){
    // Rings and swells roll over a mirror. Slopes come straight from the waves.
    vec3 q=restPoint*8.5;float t=time*.42,h=.006;
    vec3 k=vec3(0.,t,.6*t);
    float a=noise3(q+k)+.42*noise3(q*2.3-k);
    vec3 grad=vec3(noise3(q+k+vec3(.15,0.,0.))+.42*noise3(q*2.3-k+vec3(.345,0.,0.)),
                   noise3(q+k+vec3(0.,.15,0.))+.42*noise3(q*2.3-k+vec3(0.,.345,0.)),
                   noise3(q+k+vec3(0.,0.,.15))+.42*noise3(q*2.3-k+vec3(0.,0.,.345)))-a;
    m.bump-=grad*(1.65+1.2*audio);
    m.base=diffuse;m.metal=1.;m.rough=.045;m.sheen=vec3(0.);
    m.base*=1.-.55*exp(-work.y/.0022);
    m.glow+=diffuse*.018;
  }`,"bioluminescent-coral":s({cloth:`
    vec3 q=restPoint*7.5;
    vec3 w=q+.9*vec3(noise3(q*.8),noise3(q*.8+7.),noise3(q*.8+19.));
    float a=abs(2.*noise3(w)-1.),b=abs(2.*noise3(w*2.2+5.)-1.),c=abs(2.*noise3(w*4.6+11.)-1.);
    float thick=1.-smoothstep(.0,.11,a),mid=1.-smoothstep(.0,.13,b),thin=1.-smoothstep(.0,.15,c);
    float reachOut=length(restPoint-vec3(0.,.6,.3));
    float pulse=pow(.5+.5*sin(reachOut*13.-time*1.15),3.);
    float breath=.55+.45*sin(time*.5);
    vec3 hue=mix(pal[0],pal[1],smoothstep(.36,.64,noise3(q*.42+vec3(0.,.03*time,0.))));
    float veins=thick+.55*mid*(.4+.6*thick+.35*breath)+.26*thin*breath;
    float power1=(.22+.95*pulse+1.3*audio*pulse)*(.7+.3*breath);
    m.base=diffuse*(.5+.8*noise3(q*2.));
    m.glow+=hue*veins*power1+hue*.050*smoothstep(.45,0.,a)*(.6+pulse);
    // Polyps: dots that open as the pulse goes by.
    vec2 g=u/.021,id=floor(g),p=fract(g)-.5-.4*(vec2(hash2(id),hash2(id+5.))-.5);
    float polyp=step(.66,hash2(id+9.))*exp(-dot(p,p)*(130.-85.*pulse))*(1.-smoothstep(.003,.009,px));
    m.glow+=mix(hue,vec3(1.),.4)*polyp*(.25+1.2*pulse+audio);
    vec2 d;m.bump+=.5*hide(4.,.055,d)+.35*hide(0.,.09,d);
    m.rough=.30;m.coat=.55;m.sheen=vec3(0.);`,seam:.25}),"audio-eq-velvet":s({cloth:`
    vec2 d;m.bump+=.30*hide(4.,.05,d);
    float crush=fbm(restPoint*vec3(14.,19.,14.));
    m.base=diffuse*(.45+.9*crush);m.rough=.93;m.sheen=(diffuse*2.2+.02)*(.4+1.2*crush);
    // Woven level meters. Without sound they idle low and slow.
    float col=floor(u.x/.021),x=(fract(u.x/.021)-.5)*.021;
    float v=zone==4.?(u.y-.56)/.34:facing()==1?fract(u.y/.46+.1):(u.y-.52)/.50;
    float band=hash2(vec2(col,3.));
    float bass=noise3(vec3(col*.31,time*1.7,2.)),tick=noise3(vec3(col*.9,time*4.2,7.));
    float level=.12+.20*bass+audio*(.08+1.05*pow(mix(bass,tick,.6),1.4));
    float row=fract(v*34.),on=step(v,level)*step(0.,v),cap=line(floor(v*34.)-floor(level*34.)-1.,.5,.01)*step(0.,v);
    float bar=ink(abs(x)-.0066,px)*ink(abs(row-.5)*.0147-.0044,px);
    vec3 tone=mix(pal[0],mix(pal[1],pal[2],smoothstep(.45,.9,v)),smoothstep(.12,.5,v));
    float strands=.72+.28*sin(x*5200.)*(1.-smoothstep(.0002,.0008,px));
    m.base=mix(m.base,tone*.10,bar*.35);
    m.glow+=tone*bar*strands*(on*(.42+.55*audio)+.70*cap+.018);`,seam:.8}),"alien-goo":s({cloth:`
    vec3 v=normalize(eye-P),n=normalize(axis);
    float f=1.-abs(dot(n,v));
    float breathe=.5+.5*sin(time*.6+3.*noise3(restPoint*2.));
    vec3 q=restPoint*vec3(4.6,2.6,4.6)+vec3(0.,.05*time,0.);
    float body=noise3(q+1.5*noise3(q*1.3));
    vec3 deep=mix(pal[0],pal[1],smoothstep(.36,.62,body+.06*sin(time*.2)));
    m.base=deep*.30;
    m.glow+=deep*(.12+.16*body+.10*breathe+.30*pow(f,2.5));
    // Bubbles at three depths. Deeper ones shift more as you move.
    for(int i=0;i<3;i++){
      if(eco&&i==2)break;
      float depth=.006+.012*float(i),size=.030+.016*float(i);
      vec3 inside=restPoint-v*depth;
      vec2 c=facing()==1?inside.xz:facing()==2?inside.zy:inside.xy;
      vec2 g=c/size;g.y-=time*(.16-.035*float(i));
      vec2 id=floor(g),p=fract(g)-.5;
      float h=hash(vec3(id,float(i)*3.)),h2=hash(vec3(id,float(i)*3.+1.));
      p-=vec2(.22*(h2-.5)+.05*sin(time*.9+h*40.),.2*(h-.5));
      float r=(.08+.22*h*h)*step(.58,h2),l=length(p);
      float rimB=exp(-pow((l-r)/.026,2.))*step(.01,r),fill=step(l,r);
      float glint=exp(-dot(p-vec2(-.35,.35)*r,p-vec2(-.35,.35)*r)/max(1e-4,r*r*.05))*step(.01,r);
      float fade=1.-.26*float(i);
      m.glow+=(mix(deep,vec3(.8,1.,.7),.4)*rimB*.26+glint*.75)*fade;
      m.glow*=1.-.22*fill*fade;
    }
    float swell=noise3(restPoint*10.+vec3(0.,-.10*time,0.));
    m.bump+=slopeOf(-.0085*swell-.0020*noise3(restPoint*31.));
    m.rough=.10;m.coat=1.;m.sheen=vec3(0.);`,firm:"m.base=second;hidePebble(m,.5);m.rough=.22;m.coat=.8;",seam:.2}),"crt-scanline":s({cloth:`
    float t=floor(time*12.)/12.;
    // Now and then one band of the picture slips sideways for a moment.
    float when=step(.86,hash2(vec2(floor(time*.7),4.))),at=hash2(vec2(floor(time*.7),9.))*1.2;
    float slip=when*exp(-pow((u.y-at)/.030,2.))*.022*(hash2(vec2(floor(time*14.),2.))-.3);
    vec2 q=u+vec2(slip,0.);
    float scan=.5+.5*cos(6.28318*q.y/.0044),see=1.-smoothstep(.0006,.0020,px);
    // Rows of terminal text, typed out block by block.
    vec2 g=q/vec2(.0125,.0220);
    vec2 id=floor(g),cell=fract(g);
    vec2 bit=floor(cell*vec2(6.,8.));
    float rowLen=6.+20.*hash2(vec2(id.y,1.)),pos=mod(id.x+400.,30.);
    float typed=step(pos,mod(time*5.+hash2(vec2(id.y,8.))*60.,60.));
    float glyph=step(.52,hash(vec3(id*7.+bit,3.)))*step(bit.x,4.)*step(1.,bit.y)*step(bit.y,6.)*step(pos,rowLen)*typed;
    float roll=.90+.10*smoothstep(.0,.25,abs(fract(u.y*.8-time*.07)-.5));
    float snow=hash(vec3(floor(q/.0022),t))*.16;
    vec3 on=pal[0];
    float fringe=step(.52,hash(vec3(floor((q.x+.0011)/.0125)*7.+bit.x,id.y,3.)))*0.;
    float lumin=(.035+.95*glyph+.7*snow)*mix(.80,.35+.75*scan,see)*roll;
    float triad=fract(u.x/.0030);
    vec3 mask=mix(vec3(1.),vec3(step(triad,.34),step(.33,triad)*step(triad,.67),step(.66,triad))*2.4+.25,.38*(1.-smoothstep(.0003,.0010,px)));
    m.base=vec3(.006,.008,.007);
    m.glow+=on*lumin*mask*(.62+.5*audio);
    m.glow+=on*when*.10*exp(-pow((u.y-at)/.012,2.));
    m.rough=.14;m.coat=1.;m.sheen=vec3(0.);`,firm:"m.base=second;hidePebble(m,.7);m.rough=.55;",seam:.3})};var X={"hairy-fur":s({cloth:`
    float pitch=.0021;
    // Further away, draw fewer and thicker hairs instead of a grey shimmer.
    pitch*=exp2(max(0.,ceil(log2(px/.0011))));
    vec2 clump=vec2(noise3(restPoint*58.),noise3(restPoint*58.+17.))-.5;
    float lay=.2+.6*hash2(floor(u/pitch)+19.);
    vec2 q=u+clump*.016*lay;
    vec2 g=q/pitch,id=floor(g);
    float h=hash2(id),len=.42+.58*h;
    vec2 p=fract(g)-.5-.36*(vec2(h,hash2(id+7.))-.5);
    float pile=1.-smoothstep(.15,.55,length(p));
    float tuft=fbm(restPoint*13.);
    m.base=mix(second,diffuse,smoothstep(.0,.75,lay+.15*tuft))*(.62+.62*h)*(.66+.6*tuft+.13*pile);
    m.base*=.20+.95*lay;
    m.bump+=lift(clump*1.3+vec2(0.,-.35));
    m.rough=.86;m.sheen=(diffuse*.55+.03)*lay*(.6+.6*h);
    airy(m,.26*lay);`,firm:"m.base=second;hidePebble(m,.7);",seam:0}),"arcade-90s-carpet":s({cloth:`
    vec2 d;m.bump+=.55*hide(5.,.040,d);
    m.base=vec3(.010,.009,.016)*(.6+.8*d.x);
    m.rough=.95;m.sheen=vec3(.012,.010,.022);
    float pile=.62+.55*d.x,tone;
    float a=confetti(u,.112,2.,px,tone);
    vec3 c=pick5(tone);
    m.base=mix(m.base,c*.55,a);m.glow+=c*a*pile*(.40+.05*sin(time*.6+tone*30.));
    float b=confetti(u*rot(.5)+.7,.046,8.,px,tone);
    c=pick5(fract(tone+.37));
    m.base=mix(m.base,c*.4,b*(1.-a)*.8);m.glow+=c*b*(1.-a)*pile*.26;
    vec2 g=u/.017,id=floor(g),p=fract(g)-.5-.5*(vec2(hash2(id),hash2(id+3.))-.5);
    float dot1=ink(length(p)-.10,px/.017)*step(.72,hash2(id+8.))*(1.-a);
    m.glow+=pick5(hash2(id+5.))*dot1*pile*.34;`,carpet:"float tone;float a=confetti(u,.14,2.,px,tone);vec3 c=pick5(tone);m.base*=.3;m.glow+=c*a*.32;"}),"persian-kilim-rug":s({cloth:`
    // Work on whole knots, so every edge steps like real tapestry.
    vec2 knot=vec2(.0034,.0030),k=floor(u/knot),q=(k+.5)*knot;
    float see=1.-smoothstep(.0009,.0030,px);
    q=mix(u,q,see);
    float wide=zone==4.?.30:.40,x=mod(q.x+wide*.5,wide)-wide*.5,y=q.y;
    vec3 c=pal[0];
    vec2 g=vec2(abs(fract(q.x/.130+.5)-.5)*.130,abs(fract(q.y/.170)-.5)*.170);
    float dia=g.x*1.25+g.y;
    float ring=floor((.105-dia)/.0135);
    if(dia<.105)c=ring<1.?pal[2]:ring<2.?pal[1]:ring<3.?pal[3]:ring<4.?pal[0]:ring<5.?pal[2]:pal[4];
    // Hooks along the diamond, small stars in the corners.
    float hook=step(abs(dia-.112),.0055)*step(.5,fract(g.x/.0160));
    c=mix(c,pal[2],hook);
    vec2 s=abs(g-vec2(.065,.085));
    float star=min(max(s.x*2.6,s.y),max(s.x,s.y*2.6));
    c=star<.0135?pal[3]:star<.0195?pal[1]:c;
    // Woven border bands.
    float b=abs(mod(y+.13,.34)-.17);
    if(b<.030){
      float zig=abs(fract(q.x/.036)-.5)*.036;
      c=b<.0245?(zig+b*.55<.0135?pal[2]:pal[1]):pal[3];
      if(b<.006)c=pal[0];
    }
    float worn=fbm(restPoint*6.);
    m.base=c*(.70+.42*worn)*(.86+.24*hash2(k));
    vec2 p=fract(u/knot)-.5;
    m.base*=mix(1.,.62+.45*sqrt(max(0.,1.-3.2*p.y*p.y)),see);
    m.bump+=lift(vec2(.25*p.x,1.35*p.y))*see*.8;
    vec2 d;m.bump+=.35*hide(4.,.03,d);
    woolly(m,.7);
    // Cream fringe hanging out of the seams.
    float tuft=abs(fract(work.z/.0068)-.5),hang=.010+.004*hash2(vec2(floor(work.z/.0068),2.));
    float fringe=step(work.y,hang)*step(tuft,.33)*(1.-smoothstep(1.3,1.9,length(slopeOf(work.z))));
    m.base=mix(m.base,thread*(.55+.8*(.5-tuft)),fringe);`,seam:0}),"emerald-tufted-velvet":s({cloth:`
    vec2 d;m.bump+=.30*hide(4.,.05,d);
    float crush=fbm(restPoint*vec3(13.,18.,13.)+1.8*fbm(restPoint*8.));
    m.bump+=.55*slopeOf(.008*crush);
    m.base*=.40+1.05*smoothstep(.25,.75,crush);
    m.rough=.92;m.sheen=(diffuse*2.3+.02)*(.45+1.15*crush);
    diamonds(m,.104,2.);`,firm:"m.base=second*1.3;hidePebble(m,.7);"}),"washed-denim":s({cloth:`
    float see=1.-smoothstep(.0005,.0018,px);
    float slub=noise3(vec3(u.x*70.,u.y*7.,1.))*.5+noise3(vec3(u.x*7.,u.y*70.,4.))*.5;
    float twill=.5+.5*cos(6.28318*(u.x+u.y*.72)/.00230);
    float wash=fbm(restPoint*vec3(5.,6.5,5.));
    // Colour rubs off where people sit, on edges and in puckers by the seams.
    float pucker=.5+.5*sin(work.z*330.+3.*noise3(restPoint*40.));
    float faded=clamp(.62*smoothstep(.30,.86,wash)+.55*work.w+.42*exp(-work.y/.011)*pucker,0.,1.);
    vec3 blue=mix(diffuse,mix(diffuse,vec3(.62,.70,.80),.62),faded);
    m.base=mix(blue,vec3(.72,.76,.80),see*(1.-twill)*.42)*(.72+.52*slub);
    m.bump+=see*.42*lift(vec2(1.,.72)*sin(6.28318*(u.x+u.y*.72)/.00230));
    m.bump-=slopeOf(.0010*pucker*exp(-work.y/.012));
    m.rough=.94;m.sheen=.05*m.base+.012;`,firm:"m.base=second;hidePebble(m,.9);"})},H={"kintsugi-marble":s({cloth:`
    vec3 q=restPoint*3.3;
    vec3 w=q+1.6*vec3(fbm(q),fbm(q+7.),fbm(q+15.));
    float v=abs(2.*noise3(w*1.3)-1.),v2=abs(2.*noise3(w*3.1+4.)-1.);
    float smoke=fbm(w*.8);
    m.base=mix(diffuse,second,.55*smoothstep(.35,.75,smoke));
    m.base=mix(m.base,second,.62*(1.-smoothstep(.0,.10,v))+.24*(1.-smoothstep(.0,.08,v2)));
    vec2 d;vec3 s=hide(1.,.62,d);
    float seam1=smoothstep(.33,.50,noise3(restPoint*3.1+40.));
    float crack=(1.-smoothstep(.10,.26,d.y))*seam1;
    float shimmer=.55+.45*sin(dot(restPoint,vec3(31.,23.,27.))-time*.9);
    m.base=mix(m.base,thread,crack);m.metal=crack;
    m.rough=mix(.12,.24,crack);m.coat=1.-crack;m.sheen=vec3(0.);
    m.bump+=(-.9*s+slopeOf(-.0016*noise3(restPoint*90.)))*crack;
    m.glow+=thread*crack*shimmer*.16;`,seam:.15}),"iridescent-soap-bubble":`
  if(soft||zone==10.||zone==7.){
    vec3 v=normalize(eye-P),n=normalize(axis);
    float c=abs(dot(n,v));
    // Film thickness drains down and swirls. Light crosses it at an angle and
    // each colour cancels at its own thickness.
    vec3 q=restPoint*5.5+vec3(0.,.09*time,0.);
    float swirl=noise3(q+1.7*noise3(q*1.2+.12*time))+.4*noise3(q*3.1-.1*time);
    float thick=260.+520.*swirl+260.*(1.05-restPoint.y);
    float path=2.*1.33*thick*sqrt(1.-(1.-c*c)/1.77);
    vec3 film=.5-.5*cos(6.28318*path/vec3(650.,540.,445.));
    float f=.10+.90*pow(1.-c,2.4);
    vec3 r=reflect(-v,n);
    m.base=vec3(.012,.014,.022)+.05*film;
    m.glow+=film*(f*.85+.055)*(.55+1.5*space(r,.12));
    m.glow+=pow(max(0.,dot(r,normalize(vec3(-.42,.86,.28)))),90.)*1.1;
    m.glow+=.07*pow(max(0.,dot(-r,normalize(vec3(-.42,.86,.28)))),30.);
    m.rough=.05;m.coat=.8;m.sheen=vec3(0.);
    m.bump+=slopeOf(-.0030*swirl);
    if(soft)m.glow+=film*.45*exp(-work.y/.0016);
  }`,"bubble-wrap":s({cloth:`
    const float size=.0225;
    vec2 k=u/size,r=vec2(1.,1.7320508),h=.5*r;
    vec2 a=mod(k,r)-h,b=mod(k-h,r)-h,c=dot(a,a)<dot(b,b)?a:b,id=k-c;
    float l=length(c),e=px/size,dome=ink(l-.43,e),h1=hash2(floor(id*4.+.5));
    // Popped: by a click nearby, or already flat when it arrived.
    vec3 centre=restPoint-lift(c*size);
    float flat1=step(.955,h1);
    float up=dome*(1.-flat1);
    vec2 s=c/.43;
    float z=sqrt(max(.04,1.-dot(s,s)));
    m.bump+=lift(s/z)*up*.9*(1.-smoothstep(.004,.012,px));
    vec3 crease=slopeOf(-.0022*noise3(centre*900.+vec3(c*7.,0.)));
    m.bump+=crease*dome*flat1*1.6;
    vec2 d;m.bump+=.10*hide(0.,.12,d);
    m.base=diffuse*(.40+.14*up);
    m.base*=1.-.34*exp(-pow((l-.44)/.040,2.));
    float glint=exp(-dot(s-vec2(-.34,.40),s-vec2(-.34,.40))*17.)+.35*exp(-dot(s-vec2(.36,-.46),s-vec2(.36,-.46))*12.);
    m.glow+=up*(glint*.62+diffuse*.05*(1.-z))*(1.-smoothstep(.003,.009,px));
    m.glow+=diffuse*(.10+.07*up);
    m.rough=mix(.30,.10,up);m.coat=1.;m.sheen=vec3(0.);`,seam:.2}),"cardboard-duct-tape":s({cloth:`
    float see=1.-smoothstep(.0008,.0030,px);
    bool cut=facing()==2&&zone!=4.;
    float pulp=noise3(vec3(u*vec2(60.,340.),1.)),spots=step(.90,noise3(vec3(u*210.,6.)));
    float flute=cos(6.28318*u.x/.0078);
    m.base=diffuse*(.80+.22*pulp+.10*fbm(restPoint*6.));
    m.base*=1.-.35*spots;
    m.base*=1.-.10*see*(.5-.5*flute);
    m.bump+=lift(vec2(-.24*see*sin(6.28318*u.x/.0078),0.));
    if(cut){
      // The sawn edge shows the wavy sheet between two flat ones.
      float w=(fract(u.y/.0120)-.5)*.0120,wave=.0036*sin(u.x*800.);
      float sheet=max(line(w-wave,.0007,px),line(abs(w)-.0052,.0008,px));
      m.base=mix(diffuse*.16,diffuse*1.1,mix(.5,sheet,see));
    }
    // Marker doodles, one in every few squares.
    vec2 g=u/.155,id=floor(g),p=(fract(g)-.5)*.155;
    float h=hash2(id+3.),n=1.;
    p=p*rot((hash2(id+8.)-.5)*.9)+.0022*vec2(noise3(vec3(u*60.,2.))-.5,noise3(vec3(u*60.,8.))-.5);
    float doodle=9.;
    if(h<.20){doodle=min(abs(length(p)-.034),min(length(p-vec2(.012,.010))-.0022,length(p+vec2(.012,-.010))-.0022));
      doodle=min(doodle,max(abs(length(p)-.019),p.y+.004));}
    else if(h<.36){float a1=atan(p.x,p.y),s1=abs(fract(a1/6.28318*5.)-.5)*2.;doodle=abs(length(p)-mix(.014,.037,pow(s1,1.3)));}
    else if(h<.50){doodle=min(segment(p,vec2(-.036,0.),vec2(.030,0.)),min(segment(p,vec2(.032,0.),vec2(.014,.014)),segment(p,vec2(.032,0.),vec2(.014,-.014))));}
    else if(h<.62){vec2 o=vec2(abs(p.x),p.y);doodle=abs(length(vec2(o.x-.0125,o.y-.006))-.0155);doodle=o.y<.0?segment(o,vec2(.0262,-.001),vec2(0.,-.030)):max(doodle,-(o.x-.0005)*0.);}
    m.base=mix(m.base,vec3(.020,.020,.028),.88*ink(doodle-.0013,px));
    // Duct tape: strips at odd angles, wrinkled, torn at the ends.
    vec2 g2=u/vec2(.23,.19)+vec2(.3,.1),id2=floor(g2);
    float h2=hash2(id2+21.);
    if(h2>.40){
      vec2 t=(fract(g2)-.5)*vec2(.23,.19)*rot((hash2(id2+2.)-.5)*2.2);
      float torn=.0028*(noise3(vec3(t.y*420.,h2*9.,0.))-.5);
      float d2=max(abs(t.x)-.076-torn,abs(t.y)-.0235);
      float tape=ink(d2,px);
      m.base*=1.-.45*exp(-max(0.,d2)/.0026);
      float weave=(.5+.5*cos(t.x*3600.))*(.5+.5*cos(t.y*3600.));
      float wrinkle=abs(noise3(vec3(t*vec2(130.,38.),h2*30.))-.5);
      m.base=mix(m.base,vec3(.46,.48,.50)*(.84+.22*weave*see+.5*wrinkle),tape);
      m.metal=.62*tape;m.rough=mix(.93,.36,tape);
      m.bump=mix(m.bump,slopeOf(-.0040*wrinkle),tape);
    }else m.rough=.93;
    m.sheen=.012*vec3(1.)*(1.-m.metal);`,firm:`m.base=diffuse*(.72+.25*noise3(restPoint*vec3(60.,300.,60.)));m.rough=.95;m.sheen=vec3(.01);
      float t=fract(restPoint.x*5.3+.2);
      if(t>.62){float w=abs(noise3(restPoint*vec3(40.,130.,130.))-.5);m.base=vec3(.44,.46,.48)*(.85+.5*w);m.metal=.6;m.rough=.38;m.bump=slopeOf(-.003*w);}`,seam:0}),"swiss-cheese":s({cloth:`
    float px2=px;vec3 warm=diffuse;
    float hole=-9.;vec2 at=vec2(0.);
    for(int i=0;i<2;i++){
      float size=i==0?.092:.043;
      vec2 g=u/size+float(i)*.37,id=floor(g),f=fract(g);
      for(int y=0;y<=1;y++)for(int x=0;x<=1;x++){
        vec2 o=vec2(x,y)-step(f,vec2(.5)),c=id+o;
        float h=hash2(c+float(i)*11.);
        if(h<.38)continue;
        vec2 p=(f-o-.5-.42*(vec2(hash2(c+3.),hash2(c+6.))-.5))*vec2(1.,1.+.25*(h-.6));
        float r=.16+.25*(h-.38);
        float d=(r-length(p))*size;
        if(d>hole){hole=d;at=p/r;}
      }
    }
    float inHole=ink(-hole,px2),depth=sqrt(max(0.,1.-min(1.,dot(at,at))));
    float mottled=fbm(restPoint*11.);
    m.base=diffuse*(.86+.24*mottled);
    float pits=step(.93,noise3(restPoint*260.))*(1.-smoothstep(.0005,.002,px));
    m.base*=1.-.18*pits;
    float shade=.34+.66*smoothstep(-.9,.9,-at.y*.9+at.x*.25);
    m.base=mix(m.base,second*(.40+.55*shade)*(1.-.32*depth),inHole);
    m.bump-=lift(at)*inHole*1.15*(1.-smoothstep(.004,.014,px));
    m.bump+=slopeOf(-.0028*mottled);
    float lipped=exp(-pow((hole+.0012)/.0016,2.));
    m.base=mix(m.base,diffuse*1.16+.02,.55*lipped);
    bool metal1=second.b<.005&&diffuse.r>.85;
    m.glow+=diffuse*diffuse*(.075+.09*inHole*depth);
    m.rough=metal1?.20:.44;m.metal=metal1?1.:0.;m.coat=metal1?0.:.30;m.sheen=metal1?vec3(0.):.06*diffuse;`,seam:0})};var V=`
struct Skin{vec3 base,bump,glow,sheen;float rough,metal,coat,flake;};

float hash(vec3 p){
  p=fract(p*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float noise3(vec3 p){
  vec3 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  vec2 e=vec2(0.,1.);
  return mix(mix(mix(hash(i),hash(i+e.yxx),f.x),mix(hash(i+e.xyx),hash(i+e.yyx),f.x),f.y),
             mix(mix(hash(i+e.xxy),hash(i+e.yxy),f.x),mix(hash(i+e.xyy),hash(i+1.),f.x),f.y),f.z);
}
float fbm(vec3 p){
  float v=0.,a=.53;
  for(int i=0;i<4;i++){
    if(eco && i==2)break;
    v+=a*noise3(p);p=p.yzx*2.03+13.4;a*=.5;
  }
  return v;
}
// Blend three flat projections of one tile. Returns slope in car space, and
// height and mask through the second argument.
vec3 hide(float layer,float tile,out vec2 data){
  vec3 w=restAxis*restAxis;w*=w;
  // Large scales and cracks need one clear projection, not a blend of three.
  if(layer==1.){w*=w;w*=w;w+=1e-6;}w/=max(1e-4,w.x+w.y+w.z);
  vec3 p=restPoint/tile;
  vec4 a=texture(hides,vec3(p.zy,layer)),b=texture(hides,vec3(p.xz,layer)),c=texture(hides,vec3(p.xy,layer));
  data=w.x*a.ba+w.y*b.ba+w.z*c.ba;
  data=data.xy;
  return w.x*vec3(0.,a.g-.5,a.r-.5)+w.y*vec3(b.r-.5,0.,b.g-.5)+w.z*vec3(c.rg-.5,0.);
}
// The panel a part is cut from, laid out flat. Metres.
// Each part keeps its main direction until the surface turns well away from
// it. Then the next panel starts, as it does on a real seat, so nothing smears.
int facing(){
  vec3 a=abs(normalize(restAxis));
  if(zone==1.)return a.y>.42?1:a.x>a.z?2:0;
  if(zone==4.)return a.x>.45?2:a.y>a.z?1:0;
  if(zone==6.||zone==10.)return a.y>a.x&&a.y>a.z?1:a.x>a.z?2:0;
  return a.z>.42||a.z>max(a.x,a.y)?0:a.x>a.y?2:1;
}
vec2 cloth(){
  int f=facing();
  return f==1?restPoint.xz:f==2?restPoint.zy:restPoint.xy;
}
vec3 lift(vec2 s){
  int f=facing();
  return f==1?vec3(s.x,0.,s.y):f==2?vec3(0.,s.y,s.x):vec3(s,0.);
}
vec3 slopeOf(float f){
  vec3 dx=dFdx(restPoint),dy=dFdy(restPoint),n=normalize(restAxis);
  vec3 r1=cross(dy,n),r2=cross(n,dx);
  float d=dot(dx,r1);
  return (dFdx(f)*r1+dFdy(f)*r2)/(abs(d)<1e-12?1e-12:d);
}
float line(float d,float w,float px){return (1.-smoothstep(w-px,w+px,abs(d)))*min(1.,2.*w/px);}
vec3 rainbow(float t){return .5+.5*cos(6.28318*(t+vec3(0.,.33,.67)));}
vec3 side(){return mix(glowA,glowB,smoothstep(-.05,.05,P.x));}

`,M={...W,...I,...$,...G,...X,...H,leather:`
  if(soft){hidePebble(m,1.);sew(m,1.);}
  `,quilt:`
  if(soft){
    hidePebble(m,.75);
    bool padded=zone<2.||zone==4.||zone==18.;
    if(padded)diamonds(m,.066,1.);
    sew(m,padded?.55:1.);
  }
  `,croc:`
  if(soft){
    vec2 d;
    vec3 s=hide(1.,zone==2.||zone==0.?.19:.15,d);
    m.bump+=1.55*s;
    float tone=noise3(restPoint*19.);
    float skin=smoothstep(.0,.55,d.y);
    m.base*=mix(.34,1.,skin)*mix(.42,1.12,d.x*d.x)*(.78+.40*tone);
    m.rough=mix(.60,.24,skin);
    m.coat=.55*d.y;
    m.sheen=vec3(0.);
    sew(m,1.);
  }
  `,army:`
  if(soft||zone==6.||zone==10.||zone==7.){
    vec3 q=restPoint*vec3(8.6,10.4,8.6);
    vec3 w=q+1.25*vec3(noise3(q*1.35),noise3(q*1.35+17.),noise3(q*1.35+31.));
    float a=noise3(w)*.8+.2*noise3(w*3.1),b=noise3(w*1.12+41.)*.8+.2*noise3(w*3.4+3.),c=noise3(w*1.5+83.)*.78+.22*noise3(w*4.+7.);
    vec3 camo=vec3(.36,.345,.185);
    camo=mix(camo,vec3(.170,.098,.046),smoothstep(-1.,1.,(a-.57)/max(.004,fwidth(a))));
    camo=mix(camo,vec3(.085,.130,.050),smoothstep(-1.,1.,(b-.53)/max(.004,fwidth(b))));
    camo=mix(camo,vec3(.016,.018,.013),smoothstep(-1.,1.,(c-.645)/max(.004,fwidth(c))));
    if(zone==10.){m.base=camo*1.15;m.rough=.62;m.coat=0.;m.flake=0.;}
    else if(zone==7.){m.base=vec3(.082,.090,.048)*(.9+.2*noise3(restPoint*60.));m.rough=.55;m.coat=.05;}
    else if(zone==6.)m.base*=.75+.5*noise3(restPoint*8.);
    else{
      vec2 d;
      m.bump+=.62*hide(3.,.052,d);
      m.base=(zone==5.||zone==16.?vec3(.060,.068,.038):camo)*(.66+.48*d.y);
      m.rough=.86;m.sheen=vec3(.020,.022,.014);
      if(zone==18.){
        // Rows of webbing across the seat backs, tacked down every 38 mm.
        float v=restPoint.y/.052,row=abs(fract(v)-.5)*.052;
        float px=fwidth(restPoint.y);
        float strap=1.-smoothstep(.0118-px,.0132+px,row);
        float weave=.5+.5*sin(restPoint.y*4200.)*(1.-smoothstep(.0002,.0009,px));
        float tack=line((abs(fract(restPoint.x/.038)-.5)-.0)*.038,.0012,fwidth(restPoint.x))*strap;
        m.base=mix(m.base,vec3(.185,.165,.088)*(.78+.3*weave),strap);
        m.base=mix(m.base,vec3(.022,.024,.014),tack);
        m.base*=1.-.6*exp(-pow((row-.0142)/.0021,2.));
        m.bump+=vec3(0.,1.,0.)*.9*sign(fract(v)-.5)*exp(-pow((row-.0125)/.0012,2.));
      }
      sew(m,1.);
    }
  }
  `,safari:`
  if(soft||zone==10.){
    hidePebble(m,zone==10.?0.:.55);
    vec2 u=cloth();
    float bendy=2.6*fbm(vec3(u*6.5,restPoint.z*3.))+.5*noise3(vec3(u*34.,1.));
    float run=zone==4.||zone==18.?u.x:u.x*1.05;
    float s=sin(run*78.+bendy*3.4+sin(u.y*17.)*.6);
    float width=mix(-.10,1.12,smoothstep(.22,.74,noise3(vec3(u*vec2(12.,7.)+4.,2.))));
    float edge=max(.05,fwidth(s)*1.2);
    float ink=smoothstep(width-edge,width+edge,s+.09*(noise3(vec3(u*280.,3.))-.5));
    float belly=smoothstep(.30,.72,noise3(vec3(u*5.,8.)));
    vec3 coat=mix(diffuse*vec3(.92,.74,.62),diffuse*vec3(1.05,1.45,2.9),.85*belly);
    if(zone==5.||zone==16.||zone==3.){ink*=0.;coat=second*1.35;}
    if(zone==10.)coat=diffuse;
    float hair=noise3(vec3(u*vec2(900.,130.),2.));
    m.base=mix(coat*(.86+.26*hair),vec3(.018,.011,.007),ink);
    m.rough=zone==10.?.3:.68;
    m.sheen=zone==10.?vec3(0.):mix(vec3(.20,.12,.05),vec3(.03),ink);
    if(soft)sew(m,1.);
  }
  `,seventies:`
  if(soft||zone==10.){
    vec2 u=cloth();
    float px=pix()*1.8;
    bool seat=zone<=2.||zone==18.;
    float x=seat?abs(restPoint.x)-.414:zone==10.?abs(restPoint.x)-.36:(zone==4.?u.y-.80:9.);
    if(zone==3.||zone==5.||zone==16.)x=9.;
    // Five bands with a whisper of cream between them.
    float w=zone==4.?.0125:zone==10.?.042:.026;
    float t=x/w+2.5,band=floor(t);
    vec3 hue=pal[int(clamp(band,0.,4.))];
    float inside=smoothstep(-px,px,2.5*w-abs(x));
    float gap=smoothstep(.0007-px,.0007+px,(.5-abs(fract(t)-.5))*w);
    if(zone==3.||zone==5.||zone==16.)m.base=second*1.1;
    m.base=mix(m.base,hue,inside*gap);
    if(zone!=10.){
      // Corduroy: soft round wales down every panel.
      float rib=u.x/.0042,see=1.-smoothstep(.0009,.0026,px);
      if(zone<3.||zone==4.||zone==18.){
        float c=cos(6.28318*rib);
        m.base*=1.-.26*see*(.5-.5*c);
        m.bump+=lift(vec2(-.55*see*sin(6.28318*rib),0.));
        vec2 d;m.bump+=.35*hide(4.,.03,d);
        m.rough=.88;m.sheen=.16*m.base+.035;
      }else hidePebble(m,1.);
      sew(m,1.);
    }else{m.rough=.3;}
  }
  `,lowrider:`
  if(soft){
    vec2 d;
    m.bump+=.35*hide(4.,.05,d);
    float crush=fbm(restPoint*vec3(15.,21.,15.)+2.2*fbm(restPoint*9.));
    m.bump+=.8*slopeOf(.010*crush);
    m.base*=.35+1.2*smoothstep(.25,.75,crush);
    m.rough=.92;
    m.sheen=(diffuse*2.1+.02)*(.35+1.3*crush);
    if(zone<2.||zone==4.||zone==18.)diamonds(m,.094,2.);
    if(zone==3.||zone==5.||zone==16.){m.base=second*1.2;m.rough=.42;m.sheen=vec3(0.);hidePebble(m,.7);}
    sew(m,1.);
  }
  if(zone==10.){m.flake=1.;m.base=diffuse*(.75+.5*noise3(restPoint*2.4));m.coat=1.;m.rough=.32;}
  `,psychedelic:`
  if(soft||zone==10.||zone==6.||zone==7.){
    float t=time*.11;
    vec3 q=restPoint*3.1;
    vec3 w=q+1.5*vec3(noise3(q*1.2+t),noise3(q*1.2+9.-t),noise3(q*1.2+23.+.7*t));
    w+=.75*vec3(noise3(w*1.9-t),noise3(w*1.9+5.),noise3(w*1.9+t+11.));
    float f=noise3(w*1.15)+.45*noise3(w*2.4+7.);
    vec3 ink=rainbow(1.45*f+.06*time);
    ink=pow(ink,vec3(1.55))*vec3(1.,.86,1.05);
    // Poster contours, like a melted concert print.
    float c=f*11.,aa=max(.02,fwidth(c));
    float ring=1.-smoothstep(.055,.055+aa,abs(fract(c)-.5)-.0);
    float dark=mod(floor(c+.5),4.)<1.?1.:0.;
    ink=mix(ink,ink*.10+vec3(.018,.0,.040),.92*dark*(1.-smoothstep(.36,.36+aa,abs(fract(c+.5)-.5))));
    ink=mix(ink,vec3(1.,.93,.78),.55*ring*(1.-min(1.,aa)));
    if(zone==5.||zone==16.||zone==3.)ink=mix(ink,second*.6,.38);
    if(zone==6.)ink*=.32;
    m.base=ink*.92;
    m.glow+=ink*ink*(zone==10.?.05:.13);
    m.glow+=flecks()*(.10+.5*ink);
    m.rough=zone==10.?.25:.36;m.coat=zone==10.?1.:.35;
    if(zone==7.){m.coat=1.;m.rough=.2;}
    if(soft){hidePebble(m,.55);sew(m,1.);}
  }
  `,galaxy:`
  if(soft||zone==10.||zone==7.){
    vec3 q=restPoint*vec3(2.3,2.9,2.3)+vec3(0.,0.,.012*time);
    float a=fbm(q+1.6*fbm(q*1.4)),b=fbm(q*1.7+4.1+1.4*a);
    float arm=smoothstep(.40,.78,a);
    vec3 cloud=mix(vec3(.045,.10,.46),vec3(.62,.10,.52),smoothstep(.36,.66,b));
    cloud=mix(cloud,vec3(1.,.52,.26),smoothstep(.62,.86,b*a*1.7));
    float lane=smoothstep(.42,.56,fbm(q*3.3+9.));
    vec3 sky=vec3(.006,.007,.022)+cloud*arm*arm*(.30+.85*lane);
    vec2 u=(abs(restAxis.y)>.7?restPoint.xz:abs(restAxis.x)>.7?restPoint.zy:restPoint.xy);
    float px=max(.00006,length(fwidth(u))*.7);
    float stars=0.;
    for(int i=0;i<2;i++){
      float cell=i==0?.0135:.031;
      vec2 g=u/cell,id=floor(g);
      float h=hash(vec3(id,float(i)*7.+3.)),h2=hash(vec3(id.yx,19.+float(i)));
      vec2 o=(fract(g)-.2-.6*vec2(h,h2))*cell;
      float size=(i==0?.00030:.00070)*(.35+1.1*h2*h2*h2);
      float r=max(size,px*.62);
      float twinkle=.62+.38*sin(time*(1.+2.5*h2)+h*60.);
      stars+=step(i==0?.52:.70,h)*exp(-dot(o,o)/(r*r))*min(1.,size*size/(r*r)*1.6)*twinkle*(i==0?1.5:3.4);
    }
    vec3 tint=mix(vec3(.62,.76,1.),vec3(1.,.84,.62),hash(vec3(floor(u/.031),5.)));
    m.base=vec3(.012,.012,.030)+.35*sky;
    m.glow+=sky*.62+tint*stars;
    if(zone==5.||zone==16.||zone==3.)m.glow*=.62;
    m.rough=zone==10.?.2:.34;m.coat=zone==10.||zone==7.?1.:.4;
    if(soft){hidePebble(m,.6);sew(m,.7);}
  }
  `,tech:`
  if(soft||zone==7.){
    vec2 u=cloth(),d;
    float px=max(.00005,length(fwidth(u)));
    bool pad=zone<2.;
    if(pad||zone==18.){
      // Hexagon pads with a bevel. Data runs along the channels between them.
      vec2 k=u/.029,r=vec2(1.,1.7320508),h=.5*r;
      vec2 a=mod(k,r)-h,b=mod(k-h,r)-h;
      vec2 c=dot(a,a)<dot(b,b)?a:b,id=k-c,q=abs(c);
      float edge=(.5-max(q.x,dot(q,.5*r)))*.029;
      vec2 out2=q.x>dot(q,.5*r)?vec2(sign(c.x),0.):.5*r*sign(c);
      float bevel=1.-smoothstep(.0008,.0044,edge);
      m.bump+=lift(out2*bevel*.85);
      vec2 n;m.bump+=.32*hide(4.,.04,n);
      m.base=vec3(.021,.024,.028)*(1.-.72*(1.-smoothstep(.0,.0016,edge)));
      m.rough=.62;m.sheen=vec3(.012,.016,.020);
      float lane=hash(vec3(floor(id*vec2(2.,1.16)+.5),2.));
      float beat=fract(time*.21+lane*5.+id.y*.045);
      float live=step(.80,lane)*(.10+.90*exp(-beat*4.2));
      m.glow+=side()*live*(line(edge-.0004,.00032,px)*1.5+.13*exp(-edge/.0022));
    }else{
      vec3 s=hide(2.,.034,d);
      bool weave=zone==7.||zone==2.||zone==4.;
      if(weave){
        m.bump+=.55*s;
        m.base=vec3(.010,.011,.013)+.030*d.y*d.x;
        m.rough=.40;m.coat=1.;
        // Twill flips from dark to bright as the light rolls over it.
        vec3 v=normalize(eye-P);
        m.base*=.45+1.7*mix(abs(v.x),abs(v.y),step(.5,d.y));
      }else{
        m.base=vec3(.028,.031,.035);
        hidePebble(m,.7);
      }
    }
    if(soft)sew(m,1.);
    if(soft)m.glow+=side()*.55*line(work.y,.0010,px)*float(zone==2.||zone==3.);
  }
  `,neon:`
  if(soft||zone==7.||zone==6.||zone==10.){
    vec2 d;
    float px=max(.00005,length(fwidth(restPoint))*.55);
    vec3 tone=side();
    if(soft){
      m.bump+=.34*hide(0.,.075,d);
      m.base=vec3(.0065,.0080,.0105);m.rough=.30;m.coat=.85;m.sheen=vec3(0.);
      float run=.70+.30*sin(work.z*9.-time*1.7);
      float comet=pow(fract(work.z*1.1-time*.16),14.);
      float core=line(work.y,.00115,px),haze=.42*exp(-work.y/.0034)+.10*exp(-work.y/.013);
      float cut=1.-smoothstep(.030,.043,work.y);
      m.glow+=tone*(core*(1.05*run+1.3*comet)+haze*(run+comet)*cut);
      m.glow+=(.30+tone*.5)*line(work.y,.0005,px)*(.75+.9*comet);
    }else if(zone==6.){
      vec2 g=(abs(restAxis.y)>.6?restPoint.xz:abs(restAxis.x)>.6?restPoint.zy:restPoint.xy)/.09;
      vec2 e=(.5-abs(fract(g)-.5))*.09;
      float near=min(e.x,e.y);
      m.base=vec3(.004,.005,.007);m.rough=.25;m.coat=1.;m.bump=vec3(0.);
      m.glow+=tone*(.62*line(near,.0011,px)+.07*exp(-near/.007));
    }else if(zone==7.){m.base=vec3(.004,.005,.007);m.rough=.16;m.coat=1.;}
    else{
      // Bodywork: long lines of light that run to the horizon.
      float x=abs(restPoint.x);
      float rib=min(abs(x-.30),abs(x-.62));
      m.base=vec3(.004,.005,.008);m.rough=.18;m.coat=1.;
      float on=step(.7,restAxis.y)*step(restPoint.z,-.8);
      m.glow+=tone*on*(line(rib,.0022,px)*(.7+.9*pow(fract(restPoint.z*.55+time*.33),9.))+.06*exp(-rib/.014));
    }
  }
  `,hologram:`
  if(soft||zone==10.||zone==7.||zone==6.){
    vec3 v=normalize(eye-P),n=normalize(axis);
    float facing=abs(dot(n,v));
    float shift=1.35*facing+1.1*dot(restPoint,vec3(.8,1.3,.6))+.35*fbm(restPoint*2.6+.03*time)+.012*time;
    vec3 film=rainbow(shift);
    vec3 pearl=mix(vec3(.80,.84,.94),film*1.10+.08,.58);
    m.base=pearl*(zone==6.?.32:.66);
    m.glow+=film*film*(.035+.12*pow(1.-facing,2.));
    vec2 u=cloth();
    float px=max(.00005,length(fwidth(u)));
    // Pressed foil facets catch the light one at a time.
    vec2 g=u/.0095,id=floor(g+vec2(0.,.0));
    float flip=step(fract(g.x)+fract(g.y),1.);
    float h=hash(vec3(id,flip)),glint=pow(max(0.,sin(6.28318*(h+1.6*facing+.05*time))),18.);
    if(soft&&zone!=5.&&zone!=16.&&zone!=3.)m.glow+=film*glint*.50*(1.-smoothstep(.002,.008,px));
    m.rough=.24;m.coat=.9;m.metal=.15;m.sheen=vec3(0.);
    if(soft){hidePebble(m,.35);sew(m,.8);}
  }
  `},Y=`
void hidePebble(inout Skin m,float k){
  vec2 d,e;
  vec3 s=hide(0.,.072,d);
  m.bump+=k*.62*s;
  // Creases gather near the seams, where the hide is pulled tight.
  float pull=exp(-work.y/.016);
  vec3 q=restPoint*vec3(46.,58.,46.);
  if(!eco){
    float fold=noise3(q+2.*noise3(q*.4));
    m.bump-=k*slopeOf(.0011*fold*(.35+1.2*pull));
  }
  float dye=fbm(restPoint*8.);
  m.base*=(1.-.34*k*(1.-d.y))*(.90+.20*dye);
  m.rough=mix(m.rough+.10,m.rough-.05,d.x);
  // Handled edges go slightly lighter and glossier.
  float worn=work.w*smoothstep(.30,.75,dye+.25*d.x);
  m.base=mix(m.base,m.base*1.22+.012,.6*k*worn);
  m.rough-=.09*worn;
}
void sew(inout Skin m,float k){
  // The seam itself, then a row of thread 5 mm to each side of it.
  float px=max(.00004,length(fwidth(restPoint))*.55);
  float d=work.y;
  // Slopes come before any branch, so every graphics driver agrees on them.
  vec3 flow=slopeOf(work.z),grad=slopeOf(d);
  if(d>.03)return;
  m.base*=1.-.55*k*exp(-d/.0016);
  const float gap=.0050,pitch=.0062;
  float across=d-gap,run=(fract(work.z/pitch)-.5)*pitch;
  float len=length(vec2(max(0.,abs(run)-.0018),across));
  float r=.00072;
  float show=1.-smoothstep(r-px,r+px,len);
  // Below a pixel the dashes merge into one quiet line of the same weight.
  float merged=line(across,r,px)*.72;
  show=mix(show,merged,smoothstep(.0006,.0018,px));
  // Where two seams meet the measure along them jumps. Leave that spot plain.
  show*=1.-smoothstep(1.25,1.9,length(flow));
  float close=1.-smoothstep(.0004,.0011,px);
  m.bump+=k*close*show*grad*(across/r)*.85;
  m.bump-=k*close*grad*sign(across)*.55*exp(-pow((abs(across)-.0013)/.0006,2.))*(1.-show);
  // Needle holes and the pucker each stitch pulls into the hide.
  float hole=1.-smoothstep(.0002,.0009,length(vec2(abs(run)-.0029,across)));
  m.base*=1.-.7*k*close*hole*(1.-show);
  m.bump+=k*close*.16*flow*step(length(flow),1.6)*sin(6.28318*work.z/pitch)*exp(-abs(across)/.004);
  float twist=.8+.2*sin((run+across*1.6)*7500.)*close;
  m.base=mix(m.base,thread*twist,k*show);
  m.rough=mix(m.rough,.62,k*show);
  m.coat*=1.-k*show;
}
// Quilting. style 1 is stitched, style 2 is buttoned velvet.
void diamonds(inout Skin m,float size,float style){
  vec2 u=cloth();
  if(zone<2.)u.x-=.414*sign(u.x);
  float px=max(.00004,length(fwidth(u)));
  vec2 g=vec2(u.x*1.25+u.y,u.x*1.25-u.y)/size;
  vec2 f=fract(g)-.5,e=(.5-abs(f))*size*.62;
  float d=min(e.x,e.y);
  vec2 s=-sign(f)*exp(-e/(style>1.5?.0105:.0062));
  vec2 slope=vec2(1.25*(s.x+s.y),s.x-s.y)*(style>1.5?.52:.85);
  float keep=smoothstep(.0,.016,work.y);
  m.bump-=lift(slope)*keep*(1.-smoothstep(.006,.02,px));
  m.base*=1.-keep*(style>1.5?.46:.62)*exp(-d/(style>1.5?.0028:.0040));
  m.sheen*=1.-keep*.6*exp(-d/.004);
  if(style<1.5){
    float a=e.x<e.y?g.y:g.x,run=(fract(a*size*.62/.0062)-.5)*.0062;
    float r=.00070,len=length(vec2(max(0.,abs(run)-.0018),d));
    float show=mix(1.-smoothstep(r-px,r+px,len),.7*line(d,r,px),smoothstep(.0006,.0018,px))*keep;
    m.base=mix(m.base,thread,show);
  }else{
    vec2 c=.5-abs(f);
    float r=length(c)*size*.62;
    float button=1.-smoothstep(.0052-px,.0060+px,r);
    m.base=mix(m.base,thread*.55,button*keep);
    m.metal=mix(m.metal,.9,button*keep);
    m.rough=mix(m.rough,.28,button*keep);
    m.bump+=lift(vec2(1.25*(f.x>0.?-1.:1.)+0.,0.))*0.;
    m.base*=1.-.55*keep*exp(-pow((r-.0068)/.0016,2.));
  }
}`;var j={signature:"Signature",eras:"Eras",pastel:"Pastel",yarn:"Yarn",living:"Living",cozy:"Cozy",comedy:"Comedy"},t=e=>({category:"signature",main:13221015,second:10983023,thread:15326400,carpet:6964274,wood:16770766,metal:16181720,glow:[16752704,16752704],...e}),T={leather:t({name:"Classic leather",tint:!0}),quilt:t({name:"Diamond quilt",thread:16761466,tint:!0}),croc:t({name:"Crocodile",thread:14197324,wood:9071192,metal:16762218,tint:!0}),army:t({name:"Army",main:7039813,second:3093796,thread:10129251,carpet:2829344,wood:5857343,metal:4934980}),safari:t({name:"Safari",main:14256686,second:2759184,thread:15778426,carpet:3678735,wood:14262378,metal:16763768}),seventies:t({name:"Seventies",category:"eras",main:15257503,second:8011032,thread:16773327,carpet:11818012,wood:16763024,metal:16773338,palette:[6893338,12536858,15372073,15648879,2716531],shades:{Sunset:{},Avocado:{main:15326382,second:4868636,carpet:6054952,palette:[4012564,6253346,9740346,14856764,11818012]},Ocean:{main:15262415,second:1915468,carpet:2052200,palette:[1389130,2058890,6009016,15785120,14711354]},Plum:{main:15654348,second:4069944,carpet:6563918,palette:[4069944,8006234,13127802,15771768,15255642]}}}),lowrider:t({name:"Lowrider",main:7999536,second:3802648,thread:16765562,carpet:4852256,wood:9054773,metal:16765066,glow:[16726634,16753210]}),psychedelic:t({name:"Psychedelic",main:16777215,second:5904538,thread:16777215,carpet:3805280,wood:16748752,metal:16769279,glow:[16728e3,3596543]}),galaxy:t({name:"Galaxy",main:1841216,second:855074,thread:10466559,carpet:789276,wood:5921434,metal:13621503,glow:[6970623,3586303]}),tech:t({name:"Carbon tech",main:2303788,second:1184791,thread:5232895,carpet:1053204,wood:3356733,metal:10134701,glow:[3066111,3066111]}),neon:t({name:"Neon grid",main:461069,second:263431,thread:3073791,carpet:197638,wood:658706,metal:790806,glow:[1629439,16742938]}),hologram:t({name:"Hologram",main:14673650,second:12109020,thread:16777215,carpet:9082036,wood:14213375,metal:16777215,glow:[11832575,7012330]}),"living-lava":t({name:"Living lava",category:"living",main:1906453,second:1183245,thread:16742954,carpet:1314059,wood:4861992,metal:6970456,glow:[16730640,16747038]}),deco:t({name:"Art Deco",category:"eras",main:997940,second:663838,thread:14727264,carpet:794396,wood:6965818,metal:16764794,palette:[666150,1331274,14857304,16777215,0],shades:{Emerald:{},Midnight:{second:791088,carpet:659238,palette:[791088,1845864,14857304,16777215,0]},Blush:{second:6961724,carpet:4859432,palette:[13208970,15252658,10119722,16777215,0]}}}),diner:t({name:"Diner",category:"eras",main:3125416,second:3125416,thread:16777215,carpet:2236962,wood:15790320,metal:16777215,palette:[2795680,16183780,14823994,1052690,16777215],shades:{Turquoise:{},Cherry:{palette:[12853292,16183780,1052690,1052690,16777215]},Pink:{palette:[15763628,16315630,3816e3,1579036,16777215]}}}),atomic:t({name:"Atomic",category:"eras",main:15327172,second:2060144,thread:2763304,carpet:2382170,wood:16767144,palette:[15392706,2064256,14196778,14177070,2894890]}),mod:t({name:"Mod",category:"eras",main:16777215,second:1315862,thread:16777215,carpet:1579034,wood:3158068,metal:16777215,palette:[15884842,16774370,14689914,16760878,1577500],shades:{Pop:{},"Black and white":{palette:[1052690,16052972,1052690,16052972,1052690]},Mint:{palette:[2792070,16052960,1854560,15775802,1057836]}}}),flower:t({name:"Flower power",category:"eras",main:15235614,second:8010258,thread:16773848,carpet:9059348,palette:[14182428,16773852,16172090,15223416,8010258],shades:{Tangerine:{},Lilac:{second:4860508,carpet:4860508,palette:[9067184,16774896,16177226,15764144,15245344]},Lime:{second:2906664,carpet:2906664,palette:[8827954,16776168,16179274,15757354,15769630]}}}),sunset:t({name:"Seventies sunset",category:"eras",main:15257503,second:8011032,thread:16773327,carpet:10111516,wood:16763024,metal:16773338,palette:[7024404,12075036,15235114,15904832,16178330],shades:{Desert:{},Lagoon:{main:15525072,second:2115674,carpet:2054762,palette:[1523802,2062984,6076584,15779936,15237178]},Grape:{main:15785934,second:4857928,carpet:6040152,palette:[4857928,9058938,14180474,15769712,16177296]}}}),wallpaper:t({name:"Seventies wallpaper",category:"eras",main:12084510,second:5909522,thread:15784096,carpet:8010260,wood:16763024,palette:[5909522,15239714,16048304,12076570,5909522],shades:{Brown:{},Olive:{second:3816468,carpet:4869660,palette:[3816468,10002484,15787704,14192670,3816468]},Teal:{second:1195076,carpet:1723476,palette:[1195076,3840664,15786688,14706218,1195076]}}}),disco:t({name:"Disco",category:"eras",main:14211300,second:1839140,thread:13680864,carpet:1707556,wood:5257824,metal:16777215,glow:[16730816,6974207],palette:[14080228,13122200,0,0,0],shades:{"Silver and pink":{},Gold:{second:2758664,carpet:2758664,glow:[16752688,16734768],palette:[15775818,11028508,0,0,0]},Ocean:{second:530476,carpet:530476,glow:[3191039,8018687],palette:[5818592,2771648,0,0,0]}}}),memphis:t({name:"Memphis",category:"eras",main:16051420,second:1579036,thread:1579036,carpet:15774920,wood:16765040,metal:16777215,palette:[16183005,9428178,16233414,16171566,15222842]}),miami:t({name:"Miami nights",category:"eras",main:5905018,second:2755648,thread:16743120,carpet:1443358,wood:5909120,metal:16767231,glow:[16726696,2808063],palette:[15749258,9054874,2756704,16730762,16764992]}),windbreaker:t({name:"Tracksuit",category:"eras",main:2074784,second:3811960,thread:15790324,carpet:2761816,wood:5917328,metal:16777215,palette:[1483676,5910704,15218826,1841736,16039978]}),y2k:t({name:"Y2K",category:"eras",main:2798800,second:10134704,thread:16777215,carpet:5925496,wood:11583696,metal:16777215,glow:[4249855,4249855],shades:{Aqua:{},Tangerine:{main:15759900,glow:[16748592,16748592]},Lime:{main:8045596,glow:[10551104,10551104]},Grape:{main:9062608,glow:[11563263,11563263]}}}),"pastel-cloud-ombre":t({name:"Cloud ombr\xE9",category:"pastel",main:14865646,second:14208230,thread:16775922,carpet:12101832,wood:16771806,metal:16774378,palette:[13153506,15909550,16178368,11982526,11455464]}),"pastel-watercolor":t({name:"Watercolor",category:"pastel",main:15261908,second:13945048,thread:16775920,carpet:11581636,wood:16771806,metal:16774378,palette:[15764644,8827116,10280110,16301180,11834604]}),"pastel-macaron":t({name:"Macaron",category:"pastel",main:12111766,second:11059080,thread:16773850,carpet:9084016,wood:16773340,metal:16774372,shades:{Pistachio:{},"Rose milk":{main:15643322,second:14458536,carpet:11565700},Buttercream:{main:15916196,second:14862992,carpet:11573864},Periwinkle:{main:11450086,second:10265812,carpet:7634088}}}),"pastel-aurora-silk":t({name:"Aurora silk",category:"pastel",main:15789286,second:14736610,thread:16777215,carpet:12104900,wood:16774380,metal:16775924,palette:[15789028,10935492,15774908,12889314,11325414]}),"yarn-self-knitting":t({name:"Self-knitting yarn",category:"yarn",main:15251648,second:9072776,thread:16773344,carpet:8022656,wood:16771284,metal:16774378,palette:[15771828,16173210,16049840,11064500,11057380]}),"yarn-cable-knit":t({name:"Cable knit",category:"yarn",main:15392712,second:9075298,thread:16774884,carpet:6970440,wood:16769208,metal:16773340,shades:{Oat:{},Rust:{main:12081708,second:5909528,carpet:4858900},Forest:{main:4880986,second:2112042,carpet:1847330},Blush:{main:15381688,second:9067108,carpet:7226960}}}),"yarn-granny-square":t({name:"Granny squares",category:"yarn",main:16049872,second:6965852,thread:16773854,carpet:5915218,wood:16769216,metal:16773340,palette:[15765660,16170104,15916164,9226408,9742560],shades:{Pastel:{},Seventies:{second:4859924,thread:16048824,carpet:4859924,palette:[13127708,15243816,15782e3,8030764,8010264]}}}),"yarn-rainbow-loom":t({name:"Rainbow loom",category:"yarn",main:15787730,second:12100748,thread:16777215,carpet:9075304,wood:16771276,metal:16774372,palette:[15630222,16101473,15785074,7652508,8362208]}),"felt-embroidered-stars":t({name:"Felt and stars",category:"yarn",main:9083600,second:5923988,thread:16174178,carpet:4870264,wood:15259880,metal:16770736,palette:[9083600,13148360,10142916,0,0]}),"liquid-mercury":t({name:"Liquid mercury",category:"living",main:15133424,second:14212324,thread:16777215,carpet:1711136,wood:6318192,metal:16777215,shades:{Mercury:{},Gold:{main:16760912,second:15773768,metal:16767120},Rose:{main:16036e3,second:15246484,metal:16767180}}}),"bioluminescent-coral":t({name:"Deep-sea coral",category:"living",main:662052,second:397336,thread:2803928,carpet:264720,wood:2771546,metal:9089216,glow:[1630463,16726736],palette:[1367284,15741640,0,0,0]}),"audio-eq-velvet":t({name:"Equalizer velvet",category:"living",main:2363438,second:1181720,thread:15249488,carpet:919060,wood:4862032,metal:16767120,glow:[16752688,16726656],palette:[16758330,16734842,9067775,0,0]}),"alien-goo":t({name:"Alien goo",category:"living",main:4900922,second:1313822,thread:11599728,carpet:788500,wood:3824186,metal:13172672,glow:[6356784,10502399],palette:[3984424,8006864,0,0,0]}),"crt-scanline":t({name:"CRT terminal",category:"living",main:528392,second:9077872,thread:3866474,carpet:2763302,wood:6973018,metal:13157560,glow:[3211104,3211104],palette:[3473250,0,0,0,0],shades:{Green:{},Amber:{thread:16756784,glow:[16751136,16751136],palette:[16753182,0,0,0,0]},Blue:{thread:7389439,glow:[4231423,4231423],palette:[6599935,0,0,0,0]}}}),"hairy-fur":t({name:"Shaggy fur",category:"cozy",main:5913124,second:1839114,thread:3810326,carpet:1839628,wood:13146736,metal:16769208,shades:{Bear:{},Flokati:{main:16446176,second:12891284,carpet:9067060},Yeti:{main:16299212,second:10508408,carpet:8012896},Monster:{main:4886752,second:1585258,carpet:1714776}}}),"arcade-90s-carpet":t({name:"Arcade carpet",category:"cozy",main:657936,second:920598,thread:4251903,carpet:657938,wood:3811936,metal:14207231,glow:[9056511,16724160],palette:[16722592,2156799,16769056,5308240,16742938]}),"persian-kilim-rug":t({name:"Kilim rug",category:"cozy",main:10100514,second:4854808,thread:15785136,carpet:3805204,wood:14723192,metal:16767120,palette:[9576479,1978210,14393404,15523e3,3037778]}),"emerald-tufted-velvet":t({name:"Tufted velvet",category:"cozy",main:743998,second:403484,thread:15777888,carpet:401432,wood:11040856,metal:16766088,shades:{Emerald:{},"Midnight blue":{main:1452138,second:660016,carpet:527910},Plum:{main:5380688,second:2361892,carpet:1837084}}}),"washed-denim":t({name:"Washed denim",category:"cozy",main:2902650,second:8014372,thread:15243834,carpet:1845828,wood:14725256,metal:15251592,shades:{Classic:{},Black:{main:2369068,second:1840144,carpet:1184536},Bleached:{main:8035524,second:11040842,carpet:5928086}}}),"kintsugi-marble":t({name:"Kintsugi marble",category:"comedy",main:1184534,second:6974580,thread:15906890,carpet:789518,wood:4867136,metal:16764016,shades:{Obsidian:{},White:{main:15789544,second:9079956,carpet:6973540,wood:15260876}}}),"iridescent-soap-bubble":t({name:"Soap bubble",category:"comedy",main:1053728,second:1053728,thread:16777215,carpet:658452,wood:2107448,metal:15266047,glow:[16748768,8450303]}),"bubble-wrap":t({name:"Bubble wrap",category:"comedy",main:12113124,second:6978184,thread:15792383,carpet:5924980,wood:13162724,metal:16777215,shades:{Clear:{},Pink:{main:15770820,second:9067120,carpet:8015972},Green:{main:10017952,second:4880984,carpet:4090442}}}),"cardboard-duct-tape":t({name:"Cardboard",category:"comedy",main:12886132,second:9729100,thread:4864032,carpet:8018484,wood:13146720,metal:11054256}),"swiss-cheese":t({name:"Swiss cheese",category:"comedy",main:16040508,second:12089368,thread:13142560,carpet:10119708,wood:16767104,metal:16773312,shades:{Cheese:{},"Melted gold":{main:16760906,second:11036682,metal:16767120}}})};function K(e,i,n,p=60){let f=e.length/3,b=new Map,g=new Uint32Array(f),q=[];for(let a=0;a<f;a++){let r=Math.round(e[3*a]*2e4)+32768,o=Math.round(e[3*a+1]*2e4)+32768,u=Math.round(e[3*a+2]*2e4)+65536,x=(r*65536+o)*131072+u,l=b.get(x);l===void 0&&b.set(x,l=q.push(a)-1),g[a]=l}let c=q.length,v=new Float32Array(3*c),A=new Float32Array(3*c);q.forEach((a,r)=>{for(let o=0;o<3;o++)v[3*r+o]=e[3*a+o]});for(let a=0;a<f;a++)for(let r=0;r<3;r++)A[3*g[a]+r]+=i[3*a+r];for(let a=0;a<c;a++){let r=Math.hypot(A[3*a],A[3*a+1],A[3*a+2])||1;A[3*a]/=r,A[3*a+1]/=r,A[3*a+2]/=r}let m=new Uint32Array(c+1);for(let a=0;a<n.length;a++)m[g[n[a]]+1]+=2;for(let a=0;a<c;a++)m[a+1]+=m[a];let y=new Uint32Array(m[c]),R=m.slice();for(let a=0;a<n.length;a+=3){let r=g[n[a]],o=g[n[a+1]],u=g[n[a+2]];y[R[r]++]=o,y[R[r]++]=u,y[R[o]++]=r,y[R[o]++]=u,y[R[u]++]=r,y[R[u]++]=o}let z=new Float32Array(c),P=new Float32Array(c);for(let a=0;a<c;a++){let r=0,o=0;for(let u=m[a];u<m[a+1];u++){let x=y[u];if(x===a)continue;let l=0,h=0;for(let d=0;d<3;d++){let k=v[3*x+d]-v[3*a+d];h+=k*k,l+=k*(A[3*x+d]-A[3*a+d])}h<1e-9||(l/=h,l<r&&(r=l),l>o&&(o=l))}z[a]=r,P[a]=o}let E=new Uint8Array(c);for(let a=0;a<c;a++){if(z[a]>-p)continue;let r=1;for(let o=m[a];o<m[a+1];o++)if(z[y[o]]<1.22*z[a]){r=0;break}E[a]=r}let w=new Float32Array(c).fill(-1),S=[];for(let a=0;a<c;a++){if(!E[a]||w[a]>=0)continue;let r=a,o=[],u=0;for(let x=0;x<2;x++){for(let l of o)w[l]=-1;o=[r],w[r]=0;for(let l=0;l<o.length;l++){let h=o[l];for(let d=m[h];d<m[h+1];d++){let k=y[d];!E[k]||w[k]>=0||(w[k]=w[h]+Math.hypot(v[3*k]-v[3*h],v[3*k+1]-v[3*h+1],v[3*k+2]-v[3*h+2]),o.push(k))}}r=o[o.length-1],u=w[r]}if(u<.05)for(let x of o)E[x]=0;else for(let x of o)for(let l=m[x];l<m[x+1];l++){let h=y[l];h>x&&E[h]&&S.push(x,h)}}let O=new Float32Array(c).fill(.045),B=new Float32Array(c),U=new Int32Array(c).fill(-1),C=Array.from({length:91},()=>[]);function L(a,r){let o=S[r],u=S[r+1],x=0,l=0;for(let d=0;d<3;d++){let k=v[3*u+d]-v[3*o+d];x+=k*k,l+=k*(v[3*a+d]-v[3*o+d])}l=Math.min(1,Math.max(0,x?l/x:0));let h=0;for(let d=0;d<3;d++)h+=(v[3*o+d]+l*(v[3*u+d]-v[3*o+d])-v[3*a+d])**2;h=Math.sqrt(h),!(h>=O[a]-1e-7)&&(O[a]=h,U[a]=r,B[a]=w[o]+l*(w[u]-w[o]),C[Math.min(90,Math.floor(h/.045*90))].push(a))}for(let a=0;a<S.length;a+=2)L(S[a],a),L(S[a+1],a);for(let a of C)for(let r=0;r<a.length;r++){let o=a[r],u=U[o];for(let x=m[o];x<m[o+1];x++)L(y[x],u)}let D=new Float32Array(2*f),N=new Float32Array(f);for(let a=0;a<f;a++)D[2*a]=O[g[a]],D[2*a+1]=B[g[a]],N[a]=Math.min(1,Math.max(0,(P[g[a]]-25)/160));return{seam:D,edge:N,lines:S.length/2}}function Q({position:e,normal:i,color:n,index:p,zone:f}){let b=new Float32Array(4*e.length/3),q=f<=5||f===16||f===18?K(e,i,p):void 0;for(let c=0;c<e.length/3;c++)b[4*c]=n[3*c],b[4*c+1]=q?.seam[2*c]??.045,b[4*c+2]=q?.seam[2*c+1]??0,b[4*c+3]=q?.edge[c]??0;return b}typeof self<"u"&&!("document"in self)&&self.addEventListener("message",e=>{let i=e.data.map(Q);self.postMessage(i,{transfer:i.map(n=>n.buffer)})});async function oe(e,i){if(i.throwIfAborted(),typeof Worker<"u"){let p,f;try{p=new Worker(import.meta.url,{type:"module"});let b=p;return await new Promise((g,q)=>{f=()=>q(i.reason),i.addEventListener("abort",f,{once:!0}),b.onmessage=c=>g(c.data),b.onerror=c=>{c.preventDefault(),q(Error("Upholstery worker unavailable"))},b.postMessage(e)})}catch{i.throwIfAborted()}finally{f&&i.removeEventListener("abort",f),p?.terminate()}}let n=[];for(let p of e)await new Promise(f=>setTimeout(f,0)),i.throwIfAborted(),n.push(Q(p));return n}var J=["leather","croc","carbon","canvas","suede","carpet","brushed"],se=`#version 300 es
precision highp float;
uniform float layer,size;
out vec4 pixel;
vec2 hash2(vec2 p,float n){
  p=mod(p,n);
  vec3 a=fract(p.xyx*vec3(.1031,.103,.0973)+n*.0137);
  a+=dot(a,a.yzx+33.33);
  return fract((a.xx+a.yz)*a.zy);
}
float value(vec2 p,float n){
  vec2 i=floor(p),f=fract(p);
  f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash2(i,n).x,hash2(i+vec2(1,0),n).x,f.x),
             mix(hash2(i+vec2(0,1),n).x,hash2(i+1.,n).x,f.x),f.y);
}
float fbm(vec2 u,float n){
  float v=0.,a=.5;
  for(int i=0;i<5;i++){v+=a*value(u*n,n);n*=2.;a*=.5;}
  return v;
}
// Distance to the nearest border between cells, and that cell's own number.
vec3 cells(vec2 u,float n,float jitter){
  vec2 p=u*n,i=floor(p),f=fract(p),best,cell;
  float d=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 g=vec2(x,y),o=g+.5+(hash2(i+g,n)-.5)*jitter-f;
    float r=dot(o,o);
    if(r<d){d=r;best=o;cell=g;}
  }
  float border=9.;
  for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){
    vec2 g=cell+vec2(x,y),o=g+.5+(hash2(i+g,n)-.5)*jitter-f,e=o-best;
    if(dot(e,e)>1e-5)border=min(border,dot(.5*(best+o),normalize(e)));
  }
  return vec3(border,sqrt(d),hash2(i+cell,n+3.).y);
}
vec2 surface(vec2 u){
  if(layer<.5){
    vec2 warp=u+.012*vec2(value(u*9.,9.)-.5,value(u*9.+4.,9.)-.5);
    vec3 a=cells(warp,30.,.92),b=cells(warp+.37,67.,.95);
    float dome=smoothstep(0.,.26,a.x)*(.82+.18*a.z);
    float small=smoothstep(0.,.2,b.x);
    float pore=smoothstep(.0,.05,cells(u,41.,.9).y);
    return vec2(.74*dome+.17*small+.09*pore+.12*fbm(u,8.),smoothstep(.0,.11,a.x));
  }
  if(layer<1.5){
    vec2 warp=u+.02*vec2(value(u*5.,5.)-.5,value(u*5.+2.,5.)-.5);
    vec3 a=cells(warp*vec2(1.,1.),7.,.62);
    float dome=1.-pow(1.-smoothstep(0.,.34,a.x),2.4);
    float cracks=smoothstep(0.,.10,cells(u,29.,.95).x);
    return vec2(.86*dome+.10*cracks*dome+.10*fbm(u,16.),smoothstep(.012,.075,a.x));
  }
  if(layer<2.5){
    float n=16.;
    vec2 p=u*n,i=floor(p),f=fract(p)-.5;
    float over=step(1.5,mod(i.x+i.y,4.));
    vec2 q=over>.5?f:f.yx,along=over>.5?p.yx:p;
    float strands=.5+.5*sin(q.x*6.2831*7.);
    float roll=sqrt(max(0.,1.-3.3*q.x*q.x));
    return vec2(.78*roll+.10*strands+.12*(1.-2.*abs(q.y)),over*.8+.1+.1*strands);
  }
  if(layer<3.5){
    float n=64.;
    vec2 p=u*n,i=floor(p),f=fract(p)-.5;
    float over=mod(i.x+i.y,2.);
    vec2 q=over>.5?f:f.yx;
    float yarn=sqrt(max(0.,1.-3.4*q.x*q.x))*(1.-.9*q.y*q.y);
    vec2 rib=abs(fract(p/16.)-.5);
    float grid=smoothstep(.43,.47,max(rib.x,rib.y));
    return vec2(.62*yarn+.30*grid+.12*hash2(i,n).x,.55+.45*hash2(i+9.,n).y-.25*grid);
  }
  if(layer<4.5){
    float nap=fbm(u+.04*vec2(fbm(u,6.),fbm(u+.5,6.)),24.);
    float brush=fbm(u,5.);
    return vec2(.5*nap+.3*value(u*180.,180.),smoothstep(.36,.62,brush));
  }
  if(layer<5.5){
    vec3 a=cells(u,52.,.9);
    float loop=1.-smoothstep(.0,.62,a.y);
    return vec2(loop*(.7+.3*a.z)+.2*fbm(u,30.),a.z);
  }
  float line=value(vec2(u.x*6.,u.y*256.)+vec2(0.,0.),256.);
  float fine=value(vec2(u.x*22.,u.y*512.),512.);
  return vec2(.6*line+.4*fine,line);
}
void main(){
  vec2 u=gl_FragCoord.xy/size;
  float e=1./size;
  vec2 c=surface(u);
  vec2 slope=vec2(surface(u-vec2(e,0.)).x-surface(u+vec2(e,0.)).x,
                  surface(u-vec2(0.,e)).x-surface(u+vec2(0.,e)).x);
  pixel=vec4(clamp(.5+.9*slope,0.,1.),c);
}`;function ie(e,i=512){let n=e.createTexture(),p=Math.log2(i)+1,f=e.getParameter(e.FRAMEBUFFER_BINDING),b=e.getParameter(e.VIEWPORT),g=e.getParameter(e.ACTIVE_TEXTURE),q=e.getParameter(e.TEXTURE_BINDING_2D_ARRAY),c=e.getParameter(e.CURRENT_PROGRAM),v=e.getParameter(e.VERTEX_ARRAY_BINDING),A=[e.BLEND,e.DEPTH_TEST,e.CULL_FACE].map(z=>[z,e.isEnabled(z)]),m=e.createProgram(),y=e.createFramebuffer(),R=e.createVertexArray();try{if(!n||!m||!y||!R)throw Error("Upholstery texture allocation failed");e.bindTexture(e.TEXTURE_2D_ARRAY,n),e.texStorage3D(e.TEXTURE_2D_ARRAY,p,e.RGBA8,i,i,J.length);for(let[P,E]of[[e.VERTEX_SHADER,`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);}`],[e.FRAGMENT_SHADER,se]]){let w=e.createShader(P);e.shaderSource(w,E),e.compileShader(w),e.attachShader(m,w),e.deleteShader(w)}if(e.linkProgram(m),!e.getProgramParameter(m,e.LINK_STATUS))throw Error(e.getProgramInfoLog(m)||"Upholstery bake");e.bindVertexArray(R),e.bindFramebuffer(e.FRAMEBUFFER,y),e.useProgram(m),e.viewport(0,0,i,i),A.forEach(([P])=>e.disable(P)),e.uniform1f(e.getUniformLocation(m,"size"),i);let z=e.getUniformLocation(m,"layer");for(let P=0;P<J.length;P++){if(e.framebufferTextureLayer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,n,0,P),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Upholstery framebuffer incomplete");e.uniform1f(z,P),e.drawArrays(e.TRIANGLES,0,3)}return e.generateMipmap(e.TEXTURE_2D_ARRAY),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),n}catch(z){throw e.deleteTexture(n),z}finally{e.activeTexture(g),e.bindTexture(e.TEXTURE_2D_ARRAY,q),e.bindFramebuffer(e.FRAMEBUFFER,f),e.deleteFramebuffer(y),e.bindVertexArray(v),e.deleteVertexArray(R),e.useProgram(c),e.deleteProgram(m),A.forEach(([z,P])=>P?e.enable(z):e.disable(z)),e.viewport(b[0],b[1],b[2],b[3])}}var Z=Object.keys(j).flatMap(e=>Object.entries(T).filter(([,i])=>i.category===e)).map(([e,i],n)=>({id:e,style:i,number:String(n+1).padStart(2,"0")}));function ee(e,i){return i===0?e:e+"."+(i+1)}var Ee=["00",...Z.flatMap(({number:e,style:i})=>Array.from({length:Math.max(1,Object.keys(i.shades??{}).length)},(n,p)=>ee(e,p)))];function Se(e){if(e==="00")return{id:"",shade:""};let[i]=e.split("."),n=Z.find(b=>b.number===i);if(!n)return;let p=Object.keys(n.style.shades??{}),f=(p.length?p:[""]).findIndex((b,g)=>ee(i,g)===e);if(f>=0)return{id:n.id,shade:p[f]??""}}function Fe(e,i){if(!Object.hasOwn(T,e)||!Object.hasOwn(M,e))return;let n=T[e],p=n.shades??{},f=Object.hasOwn(p,i)?i:Object.keys(p)[0]??"";return{id:e,shade:f,look:{...n,...p[f]}}}function Te(e,i,n){let p=M[n];if(!Object.hasOwn(M,n))throw Error("Unknown upholstery style");let f=`
precision highp sampler2DArray;
varying vec3 restPoint,restAxis;
varying vec4 work;
uniform sampler2DArray hides;
uniform vec3 pal[5],thread,second,glowA,glowB,eye;
uniform mat3 normalMatrix;
uniform float zone,time;
uniform bool eco;
const float audio=0.;
#define P restPoint
#define axis restAxis
vec3 space(vec3 r,float rough){return reflectSky(r)*mix(1.,.52,rough);}
${V}
${Y}
${_}
Skin upholstery(vec3 seatBase){
  bool soft=zone<=5.||zone==16.||zone==18.;
  bool firm=zone==3.||zone==5.||zone==16.;
  Skin m;
  m.base=seatBase;m.bump=vec3(0.);m.glow=vec3(0.);m.sheen=vec3(0.);
  m.rough=.52;m.metal=0.;m.coat=0.;m.flake=0.;
  if(soft)m.sheen=.045*diffuse+.010;
  if(zone==6.){
    vec2 d;m.bump=.85*hide(5.,.075,d);
    m.base*=(.45+.80*d.x)*(.8+.4*d.y);m.rough=.95;m.sheen=.10*diffuse+.004;
  }else if(zone==7.){m.rough=.36;m.coat=.72;}
  else if(zone==17.){m.rough=.19;m.metal=1.;}
  ${p}
  ${n==="neon"||n==="tech"?"if(zone==17.)m.glow+=.66*side();":""}
  return m;
}
`;return{vertex:e.replace("void main(){",`
attribute vec4 cabinWork;
varying vec3 restPoint,restAxis;
varying vec4 work;
void main(){
  restPoint=position;restAxis=normal;work=cabinWork;`),fragment:i.replace("acid,gloss,","acid,").replace("vec3 base=diffuse*tint;","vec3 base=diffuse;").replaceAll("normalize(n)","surfaceNormal").replace("void main(){",f+"void main(){").replace("vec3 col=base;",`
  Skin skin=upholstery(base);
  base=max(vec3(0.),skin.base)*tint;
  vec3 rest=normalize(restAxis);
  vec3 bump=skin.bump-rest*dot(skin.bump,rest);
  vec3 surfaceNormal=normalize(normalMatrix*(rest+bump/(1.+length(bump))));
  float rough=clamp(skin.rough,.08,1.);
  float gloss=mix(104.,6.,sqrt(rough));
  vec3 col=base;`).replace("if(acid>=0.){",`
  vec3 V=normalize(-viewPos), N=surfaceNormal*(gl_FrontFacing?1.:-1.);
  vec3 R=reflect(-V,N);
  float grazing=pow(1.-clamp(dot(N,V),0.,1.),2.);
  col+=skin.sheen*(.18+.48*grazing)*(1.-.6*cinemaDim);
  col+=reflectSky(R)*(.13*skin.coat+skin.metal*mix(.60,.11,rough))
       *mix(vec3(1.),skin.base,.75*skin.metal)*tint*(1.-.55*cinemaDim);
  col+=skin.glow*(1.-.58*cinemaDim);
  if(acid>=0.){`)}}export{ie as bakeHides,j as categories,Se as numberedChoice,Z as numberedStyles,oe as preparePanels,Ee as samples,Fe as selectUpholstery,ee as shadeNumber,T as styles,Te as upholsteryProgram};
