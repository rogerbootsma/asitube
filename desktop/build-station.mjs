// Builds the Orbital Station as three lazy modules, the way build-classic.mjs builds the Classic Cinema.
import {build} from 'esbuild'
import {textureUnitsPlugin} from './texture-units.mjs'
import {createHash} from 'node:crypto'
import {readFile, writeFile} from 'node:fs/promises'
import {basename} from 'node:path'
import {gzipSync} from 'node:zlib'
export const stationFiles = ['station-core.js', 'station.js', 'station-guests.js']
const strip = t => t.replace(/`(?:[^`\\]|\\.)*`/g, s => /void main|vec[234]|float /.test(s)
  ? s.replace(/^[ \t]*\/\/[^\n]*\n/gm, '').replace(/[ \t]+\/\/ [^\n`$]*$/gm, '').replace(/\n[ \t]+/g, '\n') : s)
export async function buildStation(entry = 'desktop/station/prototypes/station/station.ts') {
  if (JSON.parse(await readFile('node_modules/three/package.json')).version !== '0.187.0') throw Error('Review the Three version of the station')
  const result = await build({tsconfigRaw: {},
    entryPoints: {station: entry, 'station-guests': 'desktop/station/prototypes/station/guests.ts'},
    bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022', write: false, metafile: true,
    outdir: 'dist', chunkNames: 'station-core',
    plugins: [textureUnitsPlugin, {name: 'station-shaders', setup(c) { c.onLoad({filter: /\.ts$/}, async ({path}) => ({contents: strip(await readFile(path, 'utf8')), loader: 'ts'})) }}]})
  for (const name of Object.keys(result.metafile.inputs))
    if(name!=='desktop/look.ts'&&name!=='desktop/commerce/flightClock.ts'&&name!=='desktop/classic/prototypes/audience/sharedSeats.ts'&&!/^(desktop\/station\/|node_modules\/three\/)/.test(name)) throw Error('Unexpected input ' + name)
  const modules = Object.fromEntries(result.outputFiles.map(f => [basename(f.path), f.text]))
  if (result.outputFiles.length !== 3 || stationFiles.some(n => !modules[n])) throw Error('Expected two entries and one shared chunk')
  modules['station-core.js'] += '/*' + await readFile('node_modules/three/LICENSE', 'utf8') + '*/\n'
  const version = createHash('sha256').update(stationFiles.map(n => modules[n].replaceAll('\r\n', '\n')).join('\n')).digest('hex').slice(0, 16)
  let total = 0
  for (const name of stationFiles) {
    // The modules ask for each other with the same version, so an old and a new one never mix.
    modules[name] = modules[name].replace(/"\.\/(station-core|station-guests)\.js"/g, '"./$1.js?v=' + version + '"')
    const size = gzipSync(modules[name], {level: 9}).length
    total += size
    console.log(name, Buffer.byteLength(modules[name]), size)
    if (size >= 150000) throw Error('Station file too large ' + name)
  }
  if (total >= 340000) throw Error('Station files together too large ' + total)
  for (const name of stationFiles) await writeFile('dist/' + name, modules[name])
  return version
}
