import { look } from './craft'

export const cozy: Record<string, string> = {
  // Hairs live in the layers drawn by cabinVertex. Each layer keeps only the
  // spots a hair passes through, thinner towards the tip.
  'hairy-fur': look({ cloth: `
    float pitch=.0021;
    // Further away, draw fewer and thicker hairs instead of a grey shimmer.
    pitch*=exp2(max(0.,ceil(log2(px/.0011))));
    vec2 clump=vec2(noise3(restPoint*58.),noise3(restPoint*58.+17.))-.5;
    vec2 q=u+clump*.016*lay;
    vec2 g=q/pitch,id=floor(g);
    float h=hash2(id),len=.42+.58*h;
    vec2 p=fract(g)-.5-.36*(vec2(h,hash2(id+7.))-.5);
    if(lay>0.&&(lay>len||length(p)>.52*(1.-.82*lay/len)))discard;
    float tuft=fbm(restPoint*13.);
    m.base=mix(second,diffuse,smoothstep(.0,.75,lay+.15*tuft))*(.62+.62*h)*(.70+.6*tuft);
    m.base*=.20+.95*lay;
    m.bump+=lift(clump*1.3+vec2(0.,-.35));
    m.rough=.86;m.sheen=(diffuse*.55+.03)*lay*(.6+.6*h);
    airy(m,.26*lay);`,
    firm: `m.base=second;hidePebble(m,.7);`, seam: 0 }),

  'arcade-90s-carpet': look({ cloth: `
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
    m.glow+=pick5(hash2(id+5.))*dot1*pile*.34;`,
    carpet: `float tone;float a=confetti(u,.14,2.,px,tone);vec3 c=pick5(tone);m.base*=.3;m.glow+=c*a*.32;` }),

  'persian-kilim-rug': look({ cloth: `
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
    float fringe=step(work.y,hang)*step(tuft,.33)*smoothstep(1.9,1.3,length(slopeOf(work.z)));
    m.base=mix(m.base,thread*(.55+.8*(.5-tuft)),fringe);`, seam: 0 }),

  'emerald-tufted-velvet': look({ cloth: `
    vec2 d;m.bump+=.30*hide(4.,.05,d);
    float crush=fbm(restPoint*vec3(13.,18.,13.)+1.8*fbm(restPoint*8.));
    m.bump+=.55*slopeOf(.008*crush);
    m.base*=.40+1.05*smoothstep(.25,.75,crush);
    m.rough=.92;m.sheen=(diffuse*2.3+.02)*(.45+1.15*crush);
    diamonds(m,.104,2.);`, firm: `m.base=second*1.3;hidePebble(m,.7);` }),

  'washed-denim': look({ cloth: `
    float see=1.-smoothstep(.0005,.0018,px);
    float slub=noise3(vec3(u.x*70.,u.y*7.,1.))*.5+noise3(vec3(u.x*7.,u.y*70.,4.))*.5;
    float twill=.5+.5*cos(6.28318*(u.x+u.y*.72)/.00230);
    float wash=fbm(restPoint*vec3(5.,6.5,5.));
    // Colour rubs off where people sit, on edges and in puckers by the seams.
    float pucker=.5+.5*sin(work.z*330.+3.*noise3(restPoint*40.));
    float faded=clamp(.62*smoothstep(.30,.86,wash)+.55*tex.x+.42*exp(-work.y/.011)*pucker,0.,1.);
    vec3 blue=mix(diffuse,mix(diffuse,vec3(.62,.70,.80),.62),faded);
    m.base=mix(blue,vec3(.72,.76,.80),see*(1.-twill)*.42)*(.72+.52*slub);
    m.bump+=see*.42*lift(vec2(1.,.72)*sin(6.28318*(u.x+u.y*.72)/.00230));
    m.bump-=slopeOf(.0010*pucker*exp(-work.y/.012));
    m.rough=.94;m.sheen=.05*m.base+.012;`, firm: `m.base=second;hidePebble(m,.9);` }),
}

export const comedy: Record<string, string> = {
  'kintsugi-marble': look({ cloth: `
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
    m.glow+=thread*crack*shimmer*.16;`, seam: 0.15 }),

  'iridescent-soap-bubble': `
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
  }`,

  'bubble-wrap': look({ cloth: `
    const float size=.0225;
    vec2 k=u/size,r=vec2(1.,1.7320508),h=.5*r;
    vec2 a=mod(k,r)-h,b=mod(k-h,r)-h,c=dot(a,a)<dot(b,b)?a:b,id=k-c;
    float l=length(c),e=px/size,dome=ink(l-.43,e),h1=hash2(floor(id*4.+.5));
    // Popped: by a click nearby, or already flat when it arrived.
    vec3 centre=restPoint-lift(c*size);
    float flat1=step(.955,h1);
    for(int i=0;i<16;i++)if(pops[i].w>0.&&distance(centre,pops[i].xyz)<size*.62)flat1=1.;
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
    m.rough=mix(.30,.10,up);m.coat=1.;m.sheen=vec3(0.);`, seam: 0.2 }),

  'cardboard-duct-tape': look({ cloth: `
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
    m.sheen=.012*vec3(1.)*(1.-m.metal);`,
    firm: `m.base=diffuse*(.72+.25*noise3(restPoint*vec3(60.,300.,60.)));m.rough=.95;m.sheen=vec3(.01);
      float t=fract(restPoint.x*5.3+.2);
      if(t>.62){float w=abs(noise3(restPoint*vec3(40.,130.,130.))-.5);m.base=vec3(.44,.46,.48)*(.85+.5*w);m.metal=.6;m.rough=.38;m.bump=slopeOf(-.003*w);}`, seam: 0 }),

  'swiss-cheese': look({ cloth: `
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
    m.rough=metal1?.20:.44;m.metal=metal1?1.:0.;m.coat=metal1?0.:.30;m.sheen=metal1?vec3(0.):.06*diffuse;`, seam: 0 }),
}
