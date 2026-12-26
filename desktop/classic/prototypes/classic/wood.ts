// Polished walnut, cut from an imagined log. The growth rings of the log give
// long flames and arches, and thin pores and silk between the fibres do the
// rest. Used by the columns, the cornice, the stage and the armrests.
export const woodGLSL = `
float wh(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float wn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);
  return mix(mix(mix(wh(i),wh(i+e.yxx),f.x),mix(wh(i+e.xyx),wh(i+e.yyx),f.x),f.y),mix(mix(wh(i+e.xxy),wh(i+e.yxy),f.x),mix(wh(i+e.xyy),wh(i+1.),f.x),f.y),f.z);}
// a: metres across the grain, l: metres along it, seed: which plank. silk
// returns how the fibres lean, so the shine can wander as you move.
vec3 walnut(float a,float l,float seed,vec3 tone,out float silk){
  float px=max(length(vec2(dFdx(a),dFdy(a))),1e-6);
  float sway=(wn(vec3(l*.8,seed,1.))-.5)*.11+(wn(vec3(l*2.7,seed,4.))-.5)*.03;
  vec2 c=vec2(a+sway+(wh(vec3(seed,2.,3.))-.5)*.10,.030+.070*wn(vec3(l*.55,seed,8.))+.018*wn(vec3(l*2.,a*9.,seed)));
  float r=length(c)*58.;
  // Good and lean years: rings crowd together, then open up.
  r+=2.6*wn(vec3(r*.33,seed*3.1,2.))+.55*wn(vec3(a*34.,l*2.4,seed+3.))+.20*wn(vec3(a*120.,l*9.,seed));
  float e=px*75.;
  float f=fract(r),ring=smoothstep(.02,.86,f)*(1.-smoothstep(.88,1.,f));
  ring=mix(ring,.42,smoothstep(.25,.9,e));
  float wide=wn(vec3(floor(r)*.37,seed,5.));
  float fine=1.-smoothstep(.0002,.0012,px),mid=1.-smoothstep(.001,.006,px);
  float fibre=.5,streak=.5,pore=0.;
  if(mid>0.)streak=mix(.5,wn(vec3(a*190.,l*3.,seed+7.)),mid);
  // Too fine to see from further away, so only worked out up close.
  if(fine>0.){fibre=mix(.5,wn(vec3(a*1500.,l*22.,seed)),fine);pore=fine*smoothstep(.70,.86,wn(vec3(a*1100.,l*46.,seed+11.)))*(.35+.65*ring);}
  silk=wn(vec3(a*26.,l*5.5,seed+17.))-.5;
  vec3 light=tone*vec3(1.22,1.16,1.06),dark=tone*vec3(.34,.27,.24);
  // Broad clouds of darker heartwood
  light*=.72+.52*wn(vec3(a*5.,l*.9,seed+23.));
  vec3 wood=mix(light,dark,clamp(ring*(.18+.72*wide)+.62*(streak-.5)+.30*(fibre-.5)+.08,0.,1.));
  return wood*(1.-.62*pore);
}
`
