// Builds the Cloud House as three lazy modules, the way build-station.mjs builds the Orbital Station. Its surfaces and its
// small guests are those of the station: where their code asks for the station's light, plan or list of surfaces, it gets those of the house.
import {build} from 'esbuild'
import {textureUnitsPlugin} from './texture-units.mjs'
import {createHash} from 'node:crypto'
import {readFile, writeFile} from 'node:fs/promises'
import {basename, resolve} from 'node:path'
import {gzipSync} from 'node:zlib'
export const houseFiles = ['house-core.js', 'house.js', 'house-guests.js']
const strip = t => t.replace(/`(?:[^`\\]|\\.)*`/g, s => /void main|vec[234]|float /.test(s)
  ? s.replace(/^[ \t]*\/\/[^\n]*\n/gm, '').replace(/[ \t]+\/\/ [^\n`$]*$/gm, '').replace(/\n[ \t]+/g, '\n') : s)
const own = {'./light': 'desktop/house/light.ts', './plan': 'desktop/house/plan.ts', './skintable': 'desktop/house/skins.ts'}
function change(text, list) {
  for (const [from, to] of list) {
    if (text.split(from).length !== 2) throw Error('The station has changed here: ' + from)
    text = text.replace(from, () => to)
  }
  return text
}
export const housePlugin = {name: 'house', setup(c) {
  c.onResolve({filter: /^\.\/(light|plan|skintable)$/}, ({path, importer}) =>
    /station[\\/]prototypes[\\/]station[\\/](skins|guests|filmView)\.ts$/.test(importer) ? {path: resolve(own[path])} : undefined)
  c.onLoad({filter: /\.ts$/}, async ({path}) => {
    let text = (await readFile(path, 'utf8')).replaceAll('\r\n', '\n')
    if (/station[\\/]prototypes[\\/]station[\\/]skins\.ts$/.test(path)) text = change(text, [
      // The baked light says how much comes from above, from the side and from below; here it gets the colours of the sky.
      ['  A*=A;B*=B*B;\n  // Leather', '  A*=A;B*=B*B;A=vec4((skyUp*A.r+skyMid*A.g+skyDown*A.b)*(m3.y<.5?1.35:1.),min(1.,A.r+A.g+A.b));\n  // Leather'],
      ['uniform sampler2D baked,bakedLamps;uniform int guestN;uniform vec4 guestAt[23];', 'uniform float breeze;uniform vec3 skyUp,skyMid,skyDown;uniform sampler2D baked,bakedLamps;uniform int guestN;uniform vec4 guestAt[28];'],
      ['precision highp samplerCube;\nuniform vec3 cameraPosition;uniform float probing,debug;', 'precision highp samplerCube;precision highp sampler3D;\nuniform vec3 cameraPosition;uniform float probing,debug;'],
      ['precision highp samplerCube;\nuniform vec3 cameraPosition;uniform float probing;\n${light}\n${inputs}', 'precision highp samplerCube;precision highp sampler3D;\nuniform vec3 cameraPosition;uniform float probing;\n${light}\n${inputs}'],
      ["else if(what.x==${S('Light cool')})", "else if(what.x==${S('Light cool')}||what.x==${S('Light lift')})"],
      // The garden moves a little in the wind: more the higher it grows, and every leaf by itself.
      ['grow=vec4(normalize(vec3(m0.z', "if(int(spot>>24u)>=${S('Garden monstera')}){float h=min(1.2,abs(L.z)),t=breeze+P.x*.55+P.z*.8,gust=.55+.45*sin(breeze*.43+P.x*.21-P.z*.17);P+=vec3(sin(t*1.25)+.45*sin(t*2.9+id),.25*sin(t*2.1+id*1.7),cos(t*1.07+.6)+.4*sin(t*2.5+id*.7))*gust*(.034*h*sqrt(h)+.0035*sin(breeze*5.1+id*2.4+uv.y*.004)*min(1.,h*8.));}\n  grow=vec4(normalize(vec3(m0.z"],
      ["else if(kind==${K.moss})", `else if(kind==30){
    // Leaves with a middle vein, side veins that lift the skin between them, some young and light, some older.
    float r=hash(pick+floor(L.x*9.)*.37+floor(L.y*9.)*.73),side=abs(U.x-1.),n=tileAt(L.xy*1.7+r).b,w_=U.y*(what.x==\${S('Garden fig')}?8.:11.)-side*2.1,px=finer.x*fwidth(w_),near_=1.-smoothstep(.12,.5,px);
    bool thin=what.x==\${S('Garden fern')}||what.x==\${S('Garden grass')}||what.x==\${S('Garden olive')};
    float mid=1.-smoothstep(.0,.055+finer.x*fwidth(U.x),side),vein=thin?0.:(1.-smoothstep(.02,.09+px,.5-abs(fract(w_)-.5)))*near_;
    base=mix(base*.62,base*1.42,smoothstep(.15,.85,n*.55+r*.5));base=mix(base,base*vec3(2.3,1.75,1.1),smoothstep(.78,1.,r)*.65);
    if(what.x==\${S('Garden olive')}&&(gl_FrontFacing!=(mirrored>0.)))base=mix(base,vec3(.235,.275,.175),.65);
    else if(gl_FrontFacing!=(mirrored>0.)){base=base*1.3+.012;coat*=.2;}
    base=mix(base,base*1.75+vec3(.022,.030,.008),max(mid*(thin?.35:.8),vein*.38));
    if(!thin){vec3 t=dFdx(P)*dFdy(U.x)-dFdy(P)*dFdx(U.x);float l=dot(t,t);if(l>1e-20)bend=t*inversesqrt(l)*cos(w_*6.2832)*.17*near_;}
    base=mix(base,vec3(.20,.125,.035),smoothstep(.90,1.,U.y)*step(.72,r)*.45);dark=.70+.30*smoothstep(0.,.5,U.y);
  }else if(kind==\${K.moss})`],
      // The outside of hull and roof gets no light that wanders about in the rooms.
      ["bool in_=indoors(P+N*.03);", "bool in_=zone!=7&&indoors(P+N*.03);"],
      ["pixel=vec4(develop(col),kind==", "pixel=vec4(develop(mist(col,P,cameraPosition)),kind=="],
    ])
    // On a stool the little stand for a drink would hang in the air. At the bar rail the cup stands on the counter; behind the bar and in the pool there is none.
    if (/station[\\/]prototypes[\\/]station[\\/]guests\.ts$/.test(path)) text = change(text, [
      ['const STAND=.30,CUP={x:-.52,ahead:.24}', 'const STAND=.30,CUP={x:-.52,ahead:.24},cupOf=(p:Spot)=>p.k===\'stool\'?{x:-.34,ahead:.50,y:.3575}:{...CUP,y:STAND}'],
      ['if(p.side>0)return false', "if(p.side>0||p.k==='stool'&&!(p.middle.z>8.6&&p.middle.z<9.4))return false"],
      ['const cup:V3=[x+CUP.x,p.floor+STAND,p.middle.z-kinds[p.k].ahead-CUP.ahead]', 'const own_=cupOf(p),cup:V3=[x+own_.x,p.floor+own_.y,p.middle.z-kinds[p.k].ahead-own_.ahead]'],
      ['if(!s?.drink)return;const p=spots[i];v.set(', "if(!s?.drink||spots[i].k==='stool')return;const p=spots[i];v.set("],
    ])
    return {contents: strip(text), loader: 'ts'}
  })
}}
export async function buildHouse(out = 'dist/') {
  if (JSON.parse(await readFile('node_modules/three/package.json')).version !== '0.187.0') throw Error('Review the Three version of the house')
  const result = await build({tsconfigRaw: {},
    entryPoints: {house: 'desktop/house/house.ts', 'house-guests': 'desktop/station/prototypes/station/guests.ts'},
    bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022', write: false, metafile: true,
    outdir: 'dist', chunkNames: 'house-core', plugins: [textureUnitsPlugin, housePlugin]})
  for (const name of Object.keys(result.metafile.inputs))
    if (name !== 'desktop/look.ts' && name !== 'desktop/classic/prototypes/audience/sharedSeats.ts' && !/^(desktop\/(house|station)\/|node_modules\/three\/)/.test(name)) throw Error('Unexpected input ' + name)
  const modules = Object.fromEntries(result.outputFiles.map(f => [basename(f.path), f.text]))
  if (result.outputFiles.length !== 3 || houseFiles.some(n => !modules[n])) throw Error('Expected two entries and one shared chunk')
  modules['house-core.js'] += '/*' + await readFile('node_modules/three/LICENSE', 'utf8') + '*/\n'
  modules['house.js'] += '/*' + (await readFile('desktop/house/clouds/NOTICE.txt', 'utf8')).replaceAll('*/', '* /') + '*/\n'
  const version = createHash('sha256').update(houseFiles.map(n => modules[n].replaceAll('\r\n', '\n')).join('\n')).digest('hex').slice(0, 16)
  let total = 0
  for (const name of houseFiles) {
    modules[name] = modules[name].replace(/"\.\/(house-core|house-guests)\.js"/g, '"./$1.js?v=' + version + '"')
    const size = gzipSync(modules[name], {level: 9}).length
    total += size
    console.log(name, Buffer.byteLength(modules[name]), size)
    if (size >= 150000) throw Error('House file too large ' + name)
  }
  if (total >= 340000) throw Error('House files together too large ' + total)
  for (const name of houseFiles) await writeFile(out + name, modules[name])
  return version
}
if (process.argv[1]?.endsWith('build-house.mjs')) console.log(await buildHouse(process.argv[2] ?? 'dist/'))
