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
      ['uniform sampler2D baked,bakedLamps;uniform int guestN;uniform vec4 guestAt[23];', 'uniform vec3 skyUp,skyMid,skyDown;uniform sampler2D baked,bakedLamps;uniform int guestN;uniform vec4 guestAt[28];'],
      ['precision highp samplerCube;\nuniform vec3 cameraPosition;uniform float probing,debug;', 'precision highp samplerCube;precision highp sampler3D;\nuniform vec3 cameraPosition;uniform float probing,debug;'],
      ['precision highp samplerCube;\nuniform vec3 cameraPosition;uniform float probing;\n${light}\n${inputs}', 'precision highp samplerCube;precision highp sampler3D;\nuniform vec3 cameraPosition;uniform float probing;\n${light}\n${inputs}'],
      ["else if(what.x==${S('Light cool')})", "else if(what.x==${S('Light cool')}||what.x==${S('Light lift')})"],
      ["pixel=vec4(develop(col),kind==", "pixel=vec4(develop(mist(col,P,cameraPosition)),kind=="],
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
