import { look } from './craft'

// Matte cloth with a soft bright nap: rough, no metal, sheen just above the
// base colour. A breath of its own light keeps pastels from greying at night.
const matte = `m.rough=.94;m.coat=0.;m.base=mix(m.base,vec3(1.),.10);m.sheen=m.base*.34+.05;airy(m,.25);`

export const pastel: Record<string, string> = {
  'pastel-cloud-ombre': look({ cloth: `
    float drift=fbm(restPoint*1.7+vec3(0.,.012*time,0.));
    m.base=ramp(restPoint.y*.72+restPoint.z*.16+abs(restPoint.x)*.20+.34*drift+.004*time);
    vec2 d;m.bump+=.42*hide(4.,.06,d);
    m.bump+=slopeOf(-.0045*noise3(restPoint*19.));
    m.base*=.94+.10*d.x;${matte}`,
    firm: `m.base=ramp(restPoint.y*.72+restPoint.z*.16+abs(restPoint.x)*.20)*.92;hidePebble(m,.5);${matte}`, seam: 0.5 }),

  'pastel-watercolor': look({ cloth: `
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
    ${matte}`, seam: 0.6 }),

  'pastel-macaron': look({ cloth: `
    vec2 d;m.bump+=.5*hide(4.,.032,d);
    float sugar=step(.955,hash(floor(restPoint*900.)))*(1.-smoothstep(.0004,.0014,px));
    m.base=diffuse*(zone==2.?1.10:1.)*(.90+.16*d.x);
    // The ruffled cream foot of the biscuit, all along the piping.
    float foot=1.-smoothstep(.0030,.0062,work.y+.0011*(noise3(restPoint*520.)-.5));
    m.base=mix(m.base,thread*(.78+.40*noise3(restPoint*430.)),foot);
    m.bump+=foot*slopeOf(-.0010*noise3(restPoint*430.));
    ${matte}m.base+=sugar*.10;m.glow+=sugar*.05;`, firm: `m.base=second;hidePebble(m,.5);${matte}`, seam: 0 }),

  'pastel-aurora-silk': look({ cloth: `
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
    ${matte}m.rough=.84;m.sheen*=1.5;`,
    firm: `m.base=pal[0]*.92;hidePebble(m,.5);${matte}`, seam: 0.5 }),
}

export const yarn: Record<string, string> = {
  'yarn-self-knitting': look({ cloth: `
    vec2 size=vec2(.0235,.0170),slope,id,strand;
    // Rows creep upwards while a slow wave of new stitches runs across.
    vec2 q=u+vec2(0.,-.0022*time);
    float h=knit(q,size,slope,id,strand);
    float front=id.x*.32+id.y*.85-time*.95;
    float work1=pow(.5+.5*sin(front*.21),14.);
    float t=(id.y*.013+.035*sin(id.x*.21+id.y*.05));
    vec3 tone=ramp(t);
    yarnSkin(m,tone,h,slope*(1.+1.1*work1),strand,px,.017);
    m.base*=1.+.22*work1;m.sheen*=1.+.9*work1;m.glow+=m.base*(.04+.07*work1);`, seam: 0.35 }),

  'yarn-cable-knit': look({ cloth: `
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
    m.glow+=m.base*.03;`, seam: 0.3 }),

  'yarn-granny-square': look({ cloth: `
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
    m.glow+=m.base*.035;`, seam: 0.3 }),

  'yarn-rainbow-loom': look({ cloth: `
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
    m.glow+=m.base*(.03+.05*dyed);`, seam: 0.5 }),

  'felt-embroidered-stars': look({ cloth: `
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
    m.glow+=m.base*.03+gold*star*(.05+.30*twinkle*twinkle);`, seam: 0.8 }),
}
