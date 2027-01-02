// How a person is coloured and drawn. Nothing is painted into the mesh: every
// triangle only knows its zone (skin, hair, top ...), and a seed picks colours.
import * as THREE from './engine.js'
import { toBuffers, ZONE } from './builder.js'
import { createCloth } from './cloth.js'

export function random(seed) { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const hsl = (h, s, l) => new THREE.Color().setHSL(((h % 1) + 1) % 1, s, l, THREE.SRGBColorSpace)
const hex = (c) => new THREE.Color(c)
const SKIN = ['#f3cdb2', '#e8b693', '#d9a077', '#c4875c', '#a56b45', '#7f4e33', '#5e3826']
const HAIR = ['#141013', '#2b1a14', '#4a2c1c', '#6d3f22', '#9a4a22', '#b98a4a', '#d9bd82', '#7d7672']
const IRIS = ['#5a3418', '#3b2312', '#4a2c17', '#4f7a3a', '#2f5f8c', '#4f626e', '#7a5a22']

export const STYLES = ['facets', 'calm', 'painterly']
// Colours that belong together, measured from the 23 colour concepts: six for the
// upper part and six for the lower part, the most used one first.
const PALETTES = [[["#194b6b", "#252939", "#0f1219", "#65afb3", "#f69819", "#3d7b95"], ["#2a2932", "#5e6271", "#ca3e22", "#888692", "#f2c8a7", "#f1933d"]], [["#362f33", "#bd242b", "#e84624", "#f8862d", "#777874", "#20abab"], ["#322e32", "#b7282c", "#8c7f79", "#f18335", "#f3bf9c", "#21a1a2"]], [["#211e48", "#477bae", "#f67517", "#181021", "#fcaf12", "#323b70"], ["#1e2f58", "#4d83b8", "#ca192c", "#264a79", "#fca73c", "#f47021"]], [["#0a30b2", "#161325", "#17286e", "#f9aa0f", "#ead5b8", "#644e4d"], ["#131734", "#1e2960", "#7eb9e3", "#dd4c22", "#fba324", "#95291c"]], [["#4c1c35", "#5c285d", "#b63327", "#80428a", "#220d18", "#ed6421"], ["#47404a", "#2c202a", "#6c316c", "#ed4534", "#f1c9a4", "#1f5daf"]], [["#144642", "#f05f53", "#343052", "#132028", "#578d9f", "#f7b00d"], ["#192746", "#50295d", "#e95848", "#127e95", "#f5a715", "#23454c"]], [["#1d2035", "#ef4023", "#6eb3e1", "#761920", "#567fa9", "#f9b528"], ["#262e49", "#171724", "#6da1d1", "#a8232e", "#ea4a21", "#f8b837"]], [["#aee5ec", "#fbdc12", "#5c637e", "#f77261", "#191b40", "#2a3468"], ["#191d43", "#323267", "#b3dce1", "#f87364", "#1c4be7", "#fcd90d"]], [["#640b22", "#9f2324", "#291016", "#e73c67", "#da4220", "#fadbb4"], ["#2d242b", "#c22230", "#237d75", "#f49914", "#f3c499", "#5d1425"]], [["#b7b37d", "#848961", "#f17e64", "#d05c40", "#f5d5ad", "#55583d"], ["#b64931", "#88312f", "#ef8470", "#f6ceab", "#718362", "#94b29a"]], [["#de6b70", "#682b42", "#7c4a69", "#411729", "#a62e44", "#d67b32"], ["#d26a6a", "#72233b", "#ef9c73", "#ebbc9d", "#a58bb6", "#e08242"]], [["#f7a75a", "#f9c798", "#79323b", "#30353d", "#375d62", "#e06744"], ["#da5d4a", "#f09653", "#a83d40", "#75273b", "#194f56", "#eecea0"]], [["#e1b797", "#a09f7f", "#f6e2c2", "#f1a83a", "#954d4d", "#565348"], ["#f5e0c5", "#d1b891", "#909171", "#dc7d67", "#983d48", "#47685f"]], [["#dbc1e6", "#bb9fce", "#975eb5", "#7f7faa", "#f8b151", "#70467b"], ["#6d799b", "#d3c1e0", "#5b557a", "#985bb1", "#f2a553", "#b884c5"]], [["#295249", "#38705f", "#f3d19f", "#7f401a", "#df8c28", "#302517"], ["#6b2d14", "#d3632a", "#2d564c", "#edc690", "#6c8145", "#a6491b"]], [["#5a2b3a", "#b4555d", "#d88a8d", "#8c393f", "#37171f", "#eda24d"], ["#753934", "#51242b", "#a25a57", "#c1714a", "#c1374e", "#ea9d47"]], [["#150d21", "#1a1b48", "#2b317d", "#f7620e", "#c41e22", "#701130"], ["#130f27", "#291950", "#2f2b8a", "#ea5714", "#faab40", "#1c4363"]], [["#371b43", "#871d45", "#b61d32", "#faad46", "#f7dec0", "#e05f06"], ["#291337", "#c52f2d", "#621943", "#f28a1d", "#efd1b2", "#344097"]], [["#48576c", "#8b7595", "#4293a5", "#a5bac3", "#302a36", "#f1d9ba"], ["#535163", "#6d718a", "#f5994b", "#38353f", "#b24955", "#85a983"]], [["#e86d73", "#f79194", "#84294b", "#bf4651", "#f8a62e", "#f9c5b3"], ["#7f7080", "#514854", "#da7166", "#382a37", "#7f9dc3", "#f6ab51"]], [["#5f2e35", "#86454e", "#cd858f", "#b56269", "#321619", "#d97946"], ["#8d4330", "#b65640", "#d47a57", "#70233c", "#471c1e", "#eb9d49"]], [["#8f995a", "#1d412f", "#f6af4c", "#d8cd90", "#d27c14", "#8c2c4c"], ["#49251b", "#f7ae59", "#a2a65f", "#883739", "#b45d20", "#1d100a"]], [["#f7b850", "#572142", "#1c4c45", "#892e47", "#281926", "#df7769"], ["#b06140", "#9b364a", "#df7c6f", "#58223a", "#f5b24e", "#213134"]]]
const TONES = [['#f3cdb2', '#e8b693', '#e3bfa2'], ['#d9a077', '#c4875c', '#d2935f'], ['#a56b45', '#8a5534', '#6b3f29']]
const HAIRS = [['#2b2328', '#3a251d', '#4f3020', '#6d3f22', '#9a4a22', '#b98a4a', '#d9bd82', '#7d7672'], ['#2b2328', '#3a251d', '#4f3020', '#5f3820'], ['#29222a', '#2c2024', '#3a261e']]
export function makeColours(seed, { tone = 'bright', patches = false, male = false } = {}) {
  const r = random(seed * 2654435761), pick = (a) => a[Math.floor(r() * a.length)], bright = tone === 'bright'
  const pal = Array.from({ length: 15 * 6 }, () => new THREE.Color())
  const set = (zone, six) => { for (let i = 0; i < 6; i++) pal[zone * 6 + i].copy(six[i % six.length]) }
  const vary = (c, k = 1) => [c.clone(), c.clone().offsetHSL(0.012 * k, 0.03, 0.035 * k), c.clone().offsetHSL(-0.015 * k, 0.05, -0.03 * k), c.clone().offsetHSL(0.0, -0.02, 0.015 * k)]
  const lift = (c) => { const h = c.getHSL({}); return h.l < 0.022 ? c.setHSL(h.h, Math.min(h.s, 0.25), 0.022) : c }
  const dusk = (c, k) => c.clone().lerp(hex('#14121a'), k)
  const depth = pick([0, 0, 1, 1, 2]), skin = hex(pick(TONES[depth]))
  // Mostly a palette from the pictures as it is; sometimes the hues move together, so no two evenings look the same.
  const [up, low] = pick(PALETTES), shift = r() < 0.6 ? 0 : (r() - 0.5) * 0.10
  const tint = (h) => { const c = hex(h).offsetHSL(shift, 0, 0); return bright ? c.offsetHSL(0, 0.06, 0.005) : c.lerp(hex('#a89f96'), 0.36).offsetHSL(0, -0.10, 0.02) }
  const cloth = up.map(tint), legs = low.map(tint)
  const swap = r(); if (swap < 0.25) [cloth[0], cloth[1]] = [cloth[1], cloth[0]]
  const lively = [...cloth, ...legs].sort((a, b) => { const s = (c) => { const h = c.getHSL({}); return h.s * (1 - Math.abs(2 * h.l - 0.9)) }; return s(b) - s(a) })
  const patchy = lively.slice(0, 4).map((c) => c.clone().offsetHSL(0, 0, 0.08))
  set(ZONE.skin, patches ? [skin, ...patchy.map((c, i) => skin.clone().lerp(c, [0.72, 0.66, 0.60, 0.5][i])), skin.clone().offsetHSL(0, 0.06, 0.08)] : vary(skin, 0.4))
  const hair = hex(pick(HAIRS[depth])), dyed = bright && !patches && r() < 0.10 ? lively[0].clone() : null, main = dyed ?? hair
  const hairSet = patches ? [main, main.clone().offsetHSL(0, 0.04, 0.05), main.clone().lerp(patchy[0], 0.75), main.clone().lerp(patchy[1], 0.7), dusk(main, 0.3), main.clone().lerp(patchy[2], 0.7)] : vary(main, 1.0)
  set(ZONE.hair, hairSet.map((c) => lift(c)))
  const lip = male ? skin.clone().lerp(hex('#8a3f38'), 0.42) : skin.clone().lerp(hex(pick(['#b32139', '#c2453f', '#8c2440', '#d2606a'])), 0.72)
  set(ZONE.lips, vary(lip, 0.3)); set(ZONE.brow, vary(dusk(hair, 0.35), 0.4)); set(ZONE.beard, vary(hair.clone().lerp(skin, 0.10), 1.0))
  set(ZONE.mouth, vary(hex('#3a1216'), 0)); set(ZONE.teeth, vary(hex('#e9e2d6'), 0)); set(ZONE.eye, vary(hex(pick(IRIS)), 0))
  set(ZONE.top, cloth); set(ZONE.bottom, legs)
  // collars and lapels wear the same cloth, led by its liveliest colour
  const lead = lively.find((c) => Math.abs(c.getHSL({}).h - cloth[0].getHSL({}).h) > 0.08) ?? lively[0]
  set(ZONE.accent, [lead, lead.clone().offsetHSL(0.02, 0, -0.07), cloth[0], lead.clone().offsetHSL(-0.02, 0, 0.07), cloth[2], cloth[3]])
  set(ZONE.shirt, vary(r() < 0.6 ? hex('#efe7d8') : dusk(legs[0], 0.35), 0.8)); set(ZONE.metal, vary(hex(r() < 0.7 ? '#d9a441' : '#c9ccd2'), 0.4))
  const shoe = r() < 0.5 ? dusk(lively[1], 0.35) : hex(pick(['#4a1418', '#3a1f16', '#20252e', '#6b2a1a']))
  set(ZONE.shoes, [shoe, shoe.clone().offsetHSL(0, 0, 0.05), dusk(shoe, 0.35), lively[0], shoe.clone().offsetHSL(0.01, 0, 0.09), lively[2]])
  set(ZONE.dark, vary(hex('#16121a'), 0.6))
  return { pal, seed: seed % 997, patches }
}

export const BONE_VECS = 44 * 3
// The shapes a face can take, in the order of the rows of its table.
export const FACE = ['blink', 'jaw', 'smile', 'brow', 'pucker', 'wide', 'press', 'frown', 'furrow', 'worry', 'squint']
const vertex = `precision highp float;precision highp int;precision highp sampler2D;
in vec3 position,nrm,aux;in vec4 skin;in vec2 info;
uniform mat4 viewMatrix,projectionMatrix;uniform vec4 bones[${BONE_VECS}];uniform float face[${FACE.length}],skew,seed;uniform sampler2D shapes;
out vec3 world,rest,eyeDir,softN;out float shade;flat out float zone,facet;
#ifdef OWN
out float ofHead;uniform float hide;uniform vec3 nape;
bool headBone(float b){return b>3.5&&b<7.5;}
#endif
vec4 row(int b,int k){return bones[b*3+k];}
// A point between two bones turns with both as one rigid movement (dual quaternions), so elbows,
// knees, hips and wrists keep their thickness instead of being pressed flat.
vec4 turnOf(vec4 a,vec4 b,vec4 c){
  float t=a.x+b.y+c.z;vec4 q;
  if(t>0.)q=vec4(c.y-b.z,a.z-c.x,b.x-a.y,1.+t);
  else if(a.x>b.y&&a.x>c.z)q=vec4(1.+a.x-b.y-c.z,a.y+b.x,a.z+c.x,c.y-b.z);
  else if(b.y>c.z)q=vec4(a.y+b.x,1.+b.y-a.x-c.z,b.z+c.y,a.z-c.x);
  else q=vec4(a.z+c.x,b.z+c.y,1.+c.z-a.x-b.y,b.x-a.y);
  return normalize(q);
}
vec4 mul(vec4 a,vec4 b){return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz));}
vec3 spin(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec3 move(int b,vec4 p){return vec3(dot(row(b,0),p),dot(row(b,1),p),dot(row(b,2),p));}
void main(){
  zone=skin.w;int z=int(zone+.5);
  vec3 p=position;eyeDir=vec3(0.);rest=aux;softN=vec3(0.);shade=0.;
  if(z==14){eyeDir=aux;rest=position;}
  if(skin.x<-.5){world=position;shade=nrm.x*2.;} // cloth: its points are already where they should be
  else{
    if(info.y>=0.){int v=int(info.y+.5);for(int k=0;k<${FACE.length};k++){float w=face[k];if(k==2)w*=1.+skew*sign(position.x);if(abs(w)>.002)p+=texelFetch(shapes,ivec2(v,k),0).xyz*w;}}
    vec4 v=vec4(p,1.);
    int ba=int(skin.x+.5),bb=int(skin.y+.5);bool joint=ba!=bb&&skin.z>.01&&skin.z<.99;vec4 turn=vec4(0.,0.,0.,1.);
    if(joint){
      vec4 a0=row(ba,0),a1=row(ba,1),a2=row(ba,2),b0=row(bb,0),b1=row(bb,1),b2=row(bb,2),qa=turnOf(a0,a1,a2),qb=turnOf(b0,b1,b2);
      if(dot(qa,qb)<0.)qb=-qb;
      vec4 da=mul(vec4(a0.w,a1.w,a2.w,0.),qa)*.5,db=mul(vec4(b0.w,b1.w,b2.w,0.),qb)*.5,d=mix(da,db,skin.z);
      turn=mix(qa,qb,skin.z);float l=1./length(turn);turn*=l;d*=l;
      world=spin(turn,p)+2.*(turn.w*d.xyz-d.w*turn.xyz+cross(turn.xyz,d.xyz));
    }else world=move(skin.z<.5?ba:bb,v);
    float nl=length(nrm.xyz);if(nl>.71){shade=(1.-nl)/.28*.62;vec4 n4=vec4(nrm,0.);softN=joint?spin(turn,nrm):move(skin.z<.5?ba:bb,n4);}else shade=nrm.x*2.;
    if(z==14)softN=move(int(skin.x+.5),vec4(eyeDir,0.));
  }
#ifdef OWN
  // how much this point belongs to the head: hair, face and neck do, a dress does not
  ofHead=(z>=1&&z<=4)||z==6||z==7||z==14?1.:skin.x<-.5?0.:(headBone(skin.x)?1.-skin.z:0.)+(headBone(skin.y)?skin.z:0.);
  // Without the head the neck would be an open pipe. Its skin is drawn together to one point between the shoulders and so closes the body.
  if(hide>=1.&&z==0&&ofHead>.5){world=move(4,vec4(nape,1.));softN=vec3(0.,.02,0.);ofHead=0.;}
#endif
  facet=fract(sin(info.x*91.7+seed*.37)*43758.5453);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`

// light(albedo, normal, view, rough) comes from whoever shows the person.
export const fragment = (lightGLSL) => `precision highp float;precision highp int;precision highp sampler2D;
in vec3 world,rest,eyeDir,softN;in float shade;flat in float zone,facet;out vec4 pixel;
uniform vec3 cameraPosition,pal[90];uniform float seed,style,patches;uniform vec2 gaze;
#ifdef OWN
in float ofHead;uniform float hide; // 0 the head is there, 1 it is gone, -1 a picture of its own for the mirror
#endif
${lightGLSL}
float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
// Cut-paper shards: straight cuts through space make big slanted triangles that run
// over folds and seams, as in the colour concepts. Gives a number for the shard and
// how close the nearest cut is.
vec3 fold(vec3 p){return abs(fract(p)-.5);}
float shard(vec3 p,out float cut){
  // bend space a little with straight kinks, then cut it into tetrahedra: their faces
  // meet the cloth as triangles and slivers
  vec3 sd=vec3(seed*.173,seed*.291,seed*.417);
  p=vec3(dot(p,vec3(.80,.52,-.30)),dot(p,vec3(-.42,.83,.36)),dot(p,vec3(.44,-.16,.88)))+sd;
  p+=.9*fold(p.yzx*.23+sd);
  vec3 s=floor(p),f=p-s;
  vec3 g=step(f.yzx,f.xyz);                         // which of the six tetrahedra
  float hi=max(f.x,max(f.y,f.z)),lo=min(f.x,min(f.y,f.z)),md=f.x+f.y+f.z-hi-lo;
  cut=min(min(1.-hi,lo),.7*min(hi-md,md-lo));
  return h3(s*1.37+g*vec3(3.1,5.7,7.9)+.17);
}
vec3 shards(int z,float size,float line){
  float cut,k=shard(rest*size,cut);
  int c=k<.32?0:k<.52?1:k<.68?2:k<.80?3:k<.91?4:5;
  vec3 col=pal[z*6+c]*(.88+.24*fract(k*57.));
  float w=fwidth(cut)*.8;
  return col*(1.-line*(1.-smoothstep(0.0007*size,0.0007*size+w+.002,cut))*(1.-smoothstep(.05,.22,w)));
}
// Paint: colour fields that swirl over the body, brush hairs along them, and a
// dark drawn line where two fields meet. All from the resting place of the point.
vec3 paint(vec3 base,int z){
  float s=seed*.173;
  vec3 p=rest*(z==1?17.:z==0?13.:8.5)+s;
  vec3 w=vec3(noise(p*.8),noise(p*.8+7.3),noise(p*.8+19.1))-.5;
  vec3 q=p+w*2.4;
  float f=q.y*.9+q.x*.7+q.z*.35+sin(q.x*1.9+q.y*1.1)*.9+noise(q*.9)*1.8;
  float cell=floor(f),t=fract(f);
  float a=h3(vec3(cell,z,s)),b=h3(vec3(cell+1.,z,s));
  bool wild=(z>=8&&z<=11)||z==1||(z==0&&patches>.5);
  vec3 c0,c1;
  if(wild){c0=pal[z*6+int(a*5.99)];c1=pal[z*6+int(b*5.99)];}
  if(z==0&&patches>.5){c0=mix(base,c0,step(.58,a)*.85);c1=mix(base,c1,step(.58,b)*.85);}
  if(!wild){c0=base*(.82+.4*a);c1=base*(.82+.4*b);if(z==0){c0=mix(c0,c0*vec3(1.14,.80,.76),step(.66,a));c1=mix(c1,c1*vec3(1.1,1.02,.76),step(.66,b));}}
  vec3 col=mix(c0,c1,smoothstep(.80,1.,t));
  // here and there a round eye of rings, as a painter puts one in
  vec3 o=rest*(z==0?9.:5.)+s,oc=floor(o),of=fract(o)-.5;
  if(h3(oc+4.7)>.72&&(z>=8||z==1)){float r=length(of+w*.35);float ring=floor(r*11.);
    if(r<.36){col=wild?pal[z*6+int(mod(ring+a*6.,6.))]:base*(.75+.55*h3(oc+ring));col*=1.-.7*smoothstep(.36,.5,abs(fract(r*11.)-.5));}
    col*=1.-.75*(1.-smoothstep(0.,.035,abs(r-.36)));}
  // bristle marks: short strokes lying along the flow
  vec3 sp=vec3(f*26.,dot(q,vec3(.62,-.55,.55))*3.2,q.z*1.3);
  float hair=noise(sp),fine=noise(sp*vec3(2.7,1.4,2.)+9.);
  float soft=z==0||z==2?.45:1.;
  col*=1.+soft*(-.38+.55*hair+.22*fine);
  col+=(noise(q*3.1)-.5)*.16*(col+.08);
  float aa=fwidth(f)+.02;
  float line=1.-smoothstep(.02,aa+.05,min(t,1.-t)*(.6+.8*noise(q*2.+5.)));
  col*=1.-line*(z==0?.26:wild?.72:.28);
  // thick light dabs
  float dab=smoothstep(.66,.74,noise(vec3(f*5.,dot(q,vec3(.6,-.5,.6))*1.5,q.z)+31.));
  col=mix(col,col*1.25+vec3(.09,.075,.05),dab*soft*(wild?.6:.3));
  // the polygons still show through the paint
  col*=(.88+.24*facet)*1.12;
  return col;
}
void main(){
  int z=int(zone+.5);
#ifdef OWN
  if(hide>0.){
    float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    float gone=max(step(.5,ofHead)*hide,hide*(1.-smoothstep(.07,.11,distance(cameraPosition,world))));
    if(gone>grain*.98+.01)discard;
  }
#endif
  vec3 V=normalize(cameraPosition-world);
  vec3 N=normalize(cross(dFdx(world),dFdy(world)));if(dot(N,V)<0.)N=-N;
  if(dot(softN,softN)>.25){vec3 s=normalize(softN);if(dot(s,N)<0.)s=-s;N=normalize(mix(N,s,.80));}
  vec3 base=pal[z*6];float rough=.8,gloss=.0;bool inside=!gl_FrontFacing;
  if(z==14){
    // Glossy eyes: a wet ball, an iris with fibres, a clear highlight.
    vec3 d=normalize(eyeDir),look=normalize(vec3(gaze,1.));
    N=normalize(softN);if(dot(N,V)<0.)N=normalize(N-1.05*dot(N,V)*V);
    float ang=acos(clamp(dot(d,look),-1.,1.));
    vec3 iris=pal[84];
    vec3 tu=normalize(cross(look,vec3(0,1,0))),tv=cross(tu,look);float around=atan(dot(d,tv),dot(d,tu));
    float fib=noise(vec3(around*9.,ang*26.,seed));
    vec3 ic=iris*(.55+1.0*fib)*(1.+.9*smoothstep(.52,.24,ang));
    vec3 white=vec3(.50,.47,.45)*(1.-.35*smoothstep(.55,1.2,ang));
    base=mix(ic,white,smoothstep(.575,.625,ang));
    base=mix(base,iris*.18,smoothstep(.45,.57,ang)*(1.-smoothstep(.575,.63,ang)));
    base=mix(vec3(.006),base,smoothstep(.23,.265,ang));
    base*=1.-.55*smoothstep(.12,.46,d.y);rough=.6;gloss=0.;
  }else{
    bool cloth=z>=8&&z<=11;
    if(style<.5&&(cloth||(patches>.5&&(z==0||z==1)))){
      if(z==0){float cut,k=shard(rest*15.,cut);int c=k<.56?0:k<.64?5:k<.73?1:k<.82?2:k<.91?3:4;base=pal[c]*(.95+.10*facet);}
      else base=shards(z,z==10?9.:z==1?12.:z==11?4.6:z==9?5.0:5.4,z==1?0.:.36);
    }else if(z==1){float cut,k=shard(rest*9.,cut);base=pal[6+int(k*3.99)]*(.94+.12*facet);}
    else if(z==0)base*=.965+.07*facet;
    else if(cloth)base*=.90+.20*facet;
    if(z==4)base*=.86+.28*facet;if(z==12||z==13)base*=.92+.16*facet;
    if(cloth&&z!=10)base*=.94+.12*facet;
    if(z==1||z==4){rough=.55;gloss=.12;}
    if(z==5){rough=.25;gloss=.9;}
    if(z==2){rough=.3;gloss=.30;}
    if(z==10){rough=.26;gloss=.45;}
    if(z==11){rough=.5;gloss=.10;}
    if(style>1.5&&(cloth||z<=1||z==4))base=paint(base,z);
    if(inside&&cloth)base*=.38;
    base*=1.-.72*clamp(shade,0.,1.);
  }
  vec3 col=light(base,N,V,rough,gloss);
  if(z==14){vec3 up=vec3(0,1,0),side=normalize(cross(up,V)),H1=normalize(2.*V+up*.62-side*.42),H2=normalize(2.*V-up*.5+side*.5);col+=vec3(.75,.72,.68)*smoothstep(.980,.988,dot(N,H1))*exposureHint()+vec3(.07)*smoothstep(.982,.998,dot(N,H2))*exposureHint();}
  if(any(isnan(col))||any(isinf(col)))col=vec3(0.);
  pixel=finish(col);
}`

const tables = new Map()
function shapesOf(person) { // one table of face shapes for each head, shared by everybody who has it
  let t = tables.get(person.base); if (t instanceof THREE.DataTexture) return t
  const n = person.headCount, d = new Float32Array(n * FACE.length * 4)
  FACE.forEach((k, r) => { for (const [v, q] of person.M[k] ?? []) { const i = v - person.headFrom; if (i >= 0 && i < n) d.set(q, (r * n + i) * 4) } })
  t = new THREE.DataTexture(d, n, FACE.length, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; tables.set(person.base, t); return t
}
// The last person has left the room.
export function forget() { for (const t of tables.values()) t.dispose(); tables.clear() }
// `own` is the body of whoever looks at this screen. Its head can be left out for one camera only; every other
// camera, a mirror or somebody else's screen, still gets the whole person. All others are drawn without that test.
export function makeMesh(person, colours, style, lightGLSL, lightUniforms, own = false) {
  const cloth = createCloth(person), b = toBuffers(person, cloth?.own), g = new THREE.BufferGeometry()
  const attr = (n, a, k) => { const q = new THREE.BufferAttribute(a, k); g.setAttribute(n, q); return q }
  const position = attr('position', b.position, 3); attr('nrm', b.nrm, 3); attr('aux', b.aux, 3); attr('skin', b.skin, 4); attr('info', b.info, 2)
  const bones = new Float32Array(BONE_VECS * 4)
  for (let i = 0; i < 44; i++) bones.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], i * 12)
  const m = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: vertex, fragmentShader: fragment(lightGLSL), defines: own ? { OWN: 1 } : {},
    uniforms: { ...lightUniforms, bones: { value: bones }, face: { value: new Float32Array(FACE.length) }, skew: { value: 0 }, shapes: { value: shapesOf(person) }, gaze: { value: new THREE.Vector2() }, pal: { value: colours.pal }, seed: { value: colours.seed }, style: { value: style }, patches: { value: colours.patches ? 1 : 0 }, ...(own ? { hide: { value: 0 }, nape: { value: new THREE.Vector3(person.P[4][0], person.P[4][1] - 0.012, person.P[4][2] + 0.012) } } : {}) },
  })
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false
  if (own) mesh.onBeforeRender = (_r, _s, camera) => { m.uniforms.hide.value = camera.userData.mirror ? -1 : camera.userData.own ? mesh.userData.hide ?? 0 : 0; m.uniformsNeedUpdate = true }
  mesh.userData.triangles = b.count / 3; mesh.userData.cloth = cloth
  if (cloth) {
    position.setUsage(THREE.DynamicDrawUsage); const part = b.position.subarray(b.clothFrom * 3), corners = Int32Array.from(b.corners)
    mesh.userData.moveCloth = (world, dt, sat, floor, chair, wholly) => { if (!cloth.update(world, dt, sat, floor, chair, wholly)) return; cloth.write(part, corners, world); position.clearUpdateRanges(); position.addUpdateRange(b.clothFrom * 3, part.length); position.needsUpdate = true }
  }
  return mesh
}

// A plain studio light, for the test page.
export const studioLight = `
float exposureHint(){return 1.;}
vec4 finish(vec3 c){return vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}
vec3 light(vec3 a,vec3 N,vec3 V,float rough,float gloss){
  vec3 L=normalize(vec3(.45,.7,.62)),F=normalize(vec3(-.7,.2,.5));
  float k=max(0.,dot(N,L)),f=max(0.,dot(N,F));
  vec3 c=a*(vec3(.34,.35,.40)*(.7+.3*N.y)+vec3(1.0,.95,.88)*k*.85+vec3(.25,.3,.45)*f*.35);
  c+=gloss*pow(max(0.,dot(N,normalize(L+V))),mix(80.,8.,rough))*.5;
  return c;
}`
