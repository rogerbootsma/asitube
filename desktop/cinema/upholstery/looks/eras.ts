import { look } from './craft'

const corduroy = `
  float rib=u.x/.0042,see=1.-smoothstep(.0005,.0014,px),wale=cos(6.28318*rib);
  m.base*=1.-.26*see*(.5-.5*wale);
  m.bump+=lift(vec2(-.55*see*sin(6.28318*rib),0.));
  satinWeave(m,.35);
  m.rough=.88;m.sheen=.16*m.base+.035;`

// The decades. Each one borrows what its cars, diners and living rooms wore.
export const eras: Record<string, string> = {
  // 1920s: gilded fans, overlapping like fish scales.
  deco: look({ cloth: `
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
    m.metal=.92*gold;m.rough=mix(m.rough,.30,gold);m.sheen*=1.-gold;` }),

  // 1950s: two-tone sparkle vinyl and a checkerboard floor.
  diner: look({ cloth: `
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
    m.rough=.30;m.coat=.55;m.sheen=vec3(0.);`,
    firm: `m.base=zone==16.?pal[1]:pal[0];hidePebble(m,.5);m.rough=.32;m.coat=.45;`,
    carpet: `vec2 g=floor(u/.085);m.base=mix(pal[1]*.9,pal[3],mod(g.x+g.y,2.));m.bump=vec3(0.);m.rough=.24;m.coat=.9;m.sheen=vec3(0.);` }),

  // 1950s space age: boomerangs and starbursts on nubby cloth.
  atomic: look({ cloth: `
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
    m.rough=.9;m.sheen=.08*m.base+.012;` }),

  // 1960s: op-art squares and circles in high-gloss vinyl.
  mod: look({ cloth: `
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
    hidePebble(m,.32);m.rough=.24;m.coat=.8;m.sheen=vec3(0.);`,
    firm: `m.base=pal[4];hidePebble(m,.4);m.rough=.28;m.coat=.6;` }),

  // 1960s: daisies everywhere.
  flower: look({ cloth: `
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
    satinWeave(m,.5);m.rough=.88;m.sheen=.10*m.base+.02;` }),

  // 1970s: a sunset arch on every backrest that runs on down the cushion.
  sunset: look({ cloth: `
    bool back=zone==0.||zone==2.||zone==18.;
    float y=restPoint.y-.70,w=.0305;
    float d=zone==4.?u.y-.80-.030*sin(u.x*8.)+.080:zone==1.||y<0.?abs(seatX()):length(vec2(seatX(),y));
    float from=zone==4.?0.:.135;
    m.base=diffuse;
    ${corduroy}
    float t=(d-from)/w,band=floor(t);
    float inside=ink(max(from-d,d-from-5.*w),px);
    float gap=smoothstep(.0008-px,.0008+px,(.5-abs(fract(t)-.5))*w);
    float shade=dot(m.base,vec3(.33))/max(.01,dot(diffuse,vec3(.33)));
    m.base=mix(m.base,pal[int(clamp(4.-band,0.,4.))]*shade,inside*gap);
    if(back&&zone!=2.){
      float sun=ink(length(vec2(seatX(),y))-.082,px)*step(0.,y+.004);
      m.base=mix(m.base,mix(pal[3],pal[2],smoothstep(.09,0.,y))*shade,sun);
    }`, firm: `m.base=second;hidePebble(m,1.);`,
    paint: `
    float x=abs(restPoint.x)-.36,t=x/.042+2.5;
    float inside=ink(abs(x)-.105,px),gap=smoothstep(.0007-px,.0007+px,(.5-abs(fract(t)-.5))*.042);
    m.base=mix(m.base,pal[int(clamp(floor(t),0.,4.))],inside*gap);m.rough=.3;` }),

  // 1970s: the living-room wall. Flocked, nested and very brown.
  wallpaper: look({ cloth: `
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
    m.rough=.92;m.sheen=(.12+.38*flock)*m.base+.02;` }),

  // 1970s after dark: every seat covered in sequins.
  disco: look({ cloth: `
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
    m.glow+=flash*(m.base*1.3+.22)*(.4+.6*close);`,
    all: `if(soft||zone==6.)m.glow+=flecks()*(m.base*.8+.05);`, seam: 0.4 }),

  // 1980s: squiggles, dots and bright shapes with no reason at all.
  memphis: look({ cloth: `
    m.base=zone==1.?pal[1]:zone==2.?pal[2]:pal[0];
    float tone,a=confetti(u+.31,.044,3.,px,tone);
    m.base=mix(m.base,vec3(.012),a*step(.45,tone));
    float b=confetti(u,.128,1.,px,tone);
    vec3 hue=tone<.34?pal[3]:tone<.62?pal[4]:tone<.82?vec3(.012):pal[2];
    float c=confetti(u-vec2(.004,-.004),.128,1.,px,tone);
    m.base=mix(m.base,vec3(.012),c*step(tone,.62));
    m.base=mix(m.base,hue,b);
    satinWeave(m,.35);m.rough=.7;m.sheen=.05*m.base+.01;`,
    firm: `m.base=pal[3];hidePebble(m,.5);`,
    carpet: `vec2 g=fract(u/.045)-.5;m.base=mix(m.base,vec3(.012),ink((length(g)-.17)*.045,px));` }),

  // 1980s nights: a slatted sun over a glowing grid.
  miami: look({ cloth: `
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
    }`, firm: `m.base=pal[2]*.35;hidePebble(m,.7);m.glow+=side()*.5*line(work.y,.0010,px);`,
    carpet: `vec2 e=(.5-abs(fract(u/.09)-.5))*.09;float near=min(e.x,e.y);m.base*=.4;m.glow+=side()*(.5*line(near,.0011,px)+.08*exp(-near/.008));` }),

  // 1990s: a crinkled nylon tracksuit.
  windbreaker: look({ cloth: `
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
    m.rough=.36;m.coat=.10;m.sheen=.12*m.base+.02;` }),

  // 2000: see-through sweets and brushed silver.
  y2k: look({ cloth: `
    vec3 v=normalize(eye-P),n=normalize(axis);
    float f=1.-abs(dot(n,v));
    vec3 inside=P-v*.012;
    float rib=.5+.5*cos(6.28318*inside.y/.0072),see=1.-smoothstep(.0008,.003,px);
    float cloud=noise3(inside*22.);
    m.base=diffuse*(.42+.30*rib*see+.20*cloud);
    m.glow+=diffuse*(.10+.16*rib*see*(1.-f)+.20*f*f)+.05*f;
    float speck=step(.965,hash(floor(inside*420.)))*(1.-smoothstep(.0007,.0025,px));
    m.glow+=speck*(diffuse+.2)*.20;
    m.rough=.16;m.coat=1.;m.sheen=vec3(0.);`,
    firm: `vec2 d;m.bump+=.14*hide(6.,.06,d);m.base=vec3(.62,.65,.69);m.metal=.85;m.rough=.33;`, seam: 0.6 }),
}
