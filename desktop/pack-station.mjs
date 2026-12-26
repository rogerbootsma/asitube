// Collects the files of the Orbital Station for Cloudflare. Local only: it uploads nothing.
// node desktop/pack-station.mjs "<studio root>" <output folder> <classic-manifest.json> <station-manifest.json>
import {createHash} from 'node:crypto'
import {mkdir, readFile, writeFile} from 'node:fs/promises'
import {join} from 'node:path'
const [studio, out, classicPath, manifestPath] = process.argv.slice(2)
if (!manifestPath) throw Error('Four arguments needed, see the first lines of this file')
const from = join(studio, 'src/cinema/prototypes'), sha = b => createHash('sha256').update(b).digest('hex')
const classic = JSON.parse(await readFile(classicPath, 'utf8'))
const sources = {
  'station-shape.bin': 'station/station-shape.bin', 'station-shape-2.bin': 'station/station-shape-2.bin', 'station-light.bin': 'station/station-light.bin',
  'globe.jpg': 'station/globe.jpg', 'clouds.avif': 'asinema/atlas/clouds.avif', 'regimes.avif': 'asinema/atlas/regimes.avif',
  ...Object.fromEntries(['med-night', 'med-day', 'med-height'].map(n => [n + '.avif', 'asinema/atlas/' + n + '.avif'])),
  ...Object.fromEntries(['lap-day', 'lap-height', 'lap-cover', 'lap-night', 'lap-water', 'tempests', 'veils'].map(n => [n + '.avif', 'asinema/low/atlas/' + n + '.avif'])),
}
const files = {}
await mkdir(join(out, 'station'), {recursive: true})
async function add(name, bytes) {
  const hash = sha(bytes), path = 'station/' + hash.slice(0, 24) + '.bin'
  if (bytes.length > 25 * 1024 * 1024) throw Error(name + ' is larger than Cloudflare Pages allows')
  files[name] = {path, hash, bytes: bytes.length}
  await writeFile(join(out, path), bytes)
}
for (const [name, path] of Object.entries(sources)) await add(name, await readFile(join(from, path)))
// The rivers are a long line of text inside a source file. As a file of their own they stay out of the program.
const text = (await readFile(join(from, 'asinema/low/rivers.ts'), 'utf8')).match(/export const rivers=("(?:[^"\\]|\\.)*")/)
if (!text) throw Error('rivers.ts has changed')
await add('rivers.txt', Buffer.from(JSON.parse(text[1])))
// The creatures are already on Cloudflare since the Classic Cinema: point at the same files, upload nothing twice.
for (const [name, f] of Object.entries(classic.files)) if (name !== 'light.bin') {
  const bytes = await readFile(join(from, 'audience/cast', name))
  if (sha(bytes) !== f.hash) throw Error(name + ' differs from the live Classic Cinema')
  files['cast-' + name.split('/').pop()] = {path: f.filename, hash: f.hash, bytes: f.bytes}
}
await writeFile(manifestPath, JSON.stringify({host: classic.host, local: '', files}, null, 2) + '\n')
const fresh = Object.values(files).filter(f => f.path.startsWith('station/'))
console.log(fresh.length, 'new files,', fresh.reduce((a, f) => a + f.bytes, 0), 'bytes;', Object.keys(files).length - fresh.length, 'reused from the Classic Cinema')
