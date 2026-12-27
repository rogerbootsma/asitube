import { helpers, patterns, workshop, craft } from './patterns'
import { categories, styles, type Style } from './styles'

export { categories, styles } from './styles'
export { preparePanels } from './preparation'
export { bakeHides } from './hides'

export type Upholstery = { id: string; shade: string; look: Style }

export const numberedStyles = Object.keys(categories)
  .flatMap(category => Object.entries(styles).filter(([, style]) => style.category === category))
  .map(([id, style], i) => ({ id, style, number: String(i + 1).padStart(2, '0') }))

export function shadeNumber(number: string, index: number) {
  return index === 0 ? number : number + '.' + (index + 1)
}

export const samples = ['00', ...numberedStyles.flatMap(({number, style}) =>
  Array.from({length: Math.max(1, Object.keys(style.shades ?? {}).length)}, (_, i) => shadeNumber(number, i)))]

export function numberedChoice(code: string) {
  if (code === '00') return { id: '', shade: '' }
  const [number] = code.split('.')
  const entry = numberedStyles.find(item => item.number === number)
  if (!entry) return
  const shades = Object.keys(entry.style.shades ?? {})
  const index = (shades.length ? shades : ['']).findIndex((_, i) => shadeNumber(number, i) === code)
  if (index >= 0) return { id: entry.id, shade: shades[index] ?? '' }
}

export function selectUpholstery(id: string, shade: string): Upholstery | undefined {
  if (!Object.hasOwn(styles, id) || !Object.hasOwn(patterns, id)) return
  const style = styles[id]
  const shades = style.shades ?? {}
  const selected = Object.hasOwn(shades, shade) ? shade : Object.keys(shades)[0] ?? ''
  return { id, shade: selected, look: { ...style, ...shades[selected] } }
}

// Keep Claude's patterns in car metres and run them inside the release's
// surface lighting, with the original indexed geometry and film light inputs.
export function upholsteryProgram(vertex: string, fragment: string, id: string) {
  const pattern = patterns[id]
  if (!Object.hasOwn(patterns, id)) throw Error('Unknown upholstery style')
  const source = `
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
${helpers}
${workshop}
${craft}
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
  ${pattern}
  ${id === 'neon' || id === 'tech' ? 'if(zone==17.)m.glow+=.66*side();' : ''}
  return m;
}
`
  return {
    vertex: vertex.replace('void main(){', `
attribute vec4 cabinWork;
varying vec3 restPoint,restAxis;
varying vec4 work;
void main(){
  restPoint=position;restAxis=normal;work=cabinWork;`),
    fragment: fragment
      .replace('acid,gloss,', 'acid,')
      .replace('vec3 base=diffuse*tint;', 'vec3 base=diffuse;')
      .replaceAll('normalize(n)', 'surfaceNormal')
      .replace('void main(){', source + 'void main(){')
      .replace('vec3 col=base;', `
  Skin skin=upholstery(base);
  base=max(vec3(0.),skin.base)*tint;
  vec3 rest=normalize(restAxis);
  vec3 bump=skin.bump-rest*dot(skin.bump,rest);
  vec3 surfaceNormal=normalize(normalMatrix*(rest+bump/(1.+length(bump))));
  float rough=clamp(skin.rough,.08,1.);
  float gloss=mix(104.,6.,sqrt(rough));
  vec3 col=base;`)
      .replace('if(acid>=0.){', `
  vec3 V=normalize(-viewPos), N=surfaceNormal*(gl_FrontFacing?1.:-1.);
  vec3 R=reflect(-V,N);
  float grazing=pow(1.-clamp(dot(N,V),0.,1.),2.);
  col+=skin.sheen*(.18+.48*grazing)*(1.-.6*cinemaDim);
  col+=reflectSky(R)*(.13*skin.coat+skin.metal*mix(.60,.11,rough))
       *mix(vec3(1.),skin.base,.75*skin.metal)*tint*(1.-.55*cinemaDim);
  col+=skin.glow*(1.-.58*cinemaDim);
  if(acid>=0.){`),
  }
}
