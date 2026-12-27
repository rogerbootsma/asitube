import { look } from './craft'

// Slow, breathing surfaces. audio runs from 0 to 1 and is 0 without sound.
export const living: Record<string, string> = {
  'living-lava': `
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
  }`,

  'liquid-mercury': `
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
  }`,

  'bioluminescent-coral': look({ cloth: `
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
    m.rough=.30;m.coat=.55;m.sheen=vec3(0.);`, seam: 0.25 }),

  'audio-eq-velvet': look({ cloth: `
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
    m.glow+=tone*bar*strands*(on*(.42+.55*audio)+.70*cap+.018);`, seam: 0.8 }),

  'alien-goo': look({ cloth: `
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
    m.rough=.10;m.coat=1.;m.sheen=vec3(0.);`,
    firm: `m.base=second;hidePebble(m,.5);m.rough=.22;m.coat=.8;`, seam: 0.2 }),

  'crt-scanline': look({ cloth: `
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
    m.rough=.14;m.coat=1.;m.sheen=vec3(0.);`,
    firm: `m.base=second;hidePebble(m,.7);m.rough=.55;`, seam: 0.3 }),
}
