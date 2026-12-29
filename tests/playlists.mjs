import assert from 'node:assert/strict'
import {loadPlaylists} from '../src/playlists.ts'

const primary = 'asi:local-playlists:v1', legacy = 'asitube:saved:1'
const a = 'yt:ZjuxtxR-8dU', b = 'yt:0NdOPTZ0Yy4', missing = 'yt:-----------'
const custom = {name:'Festival', keys:[a, 'x:123']}
const entries = new Map()
globalThis.localStorage = {
  getItem: key => entries.get(key) ?? null,
  setItem: (key, value) => entries.set(key, value),
  removeItem: key => entries.delete(key)
}
assert.deepEqual(loadPlaylists().lists, [{name:'Watch later', keys:[]}])
entries.set(legacy, JSON.stringify([a.slice(3), b.slice(3), b.slice(3)]))
assert.deepEqual(loadPlaylists().lists[0].keys, [a,b])
entries.set(primary, JSON.stringify([{name:'Watch later', keys:[a,missing]}, custom]))
const before = new Map(entries)
const desktop = loadPlaylists(), lite = loadPlaylists()
assert.deepEqual(entries,before)
assert.deepEqual(desktop.lists[0].keys,[a,missing,b])
desktop.lists[0].keys.shift()
assert.equal(desktop.save(desktop.lists),'')
assert.equal(entries.has(legacy),false)
assert.match(lite.save(lite.lists),/another window/)
assert.deepEqual(loadPlaylists().lists,[{name:'Watch later',keys:[missing,b]},custom])
desktop.lists[0].keys.unshift(a)
assert.equal(desktop.save(desktop.lists),'')
assert.deepEqual(loadPlaylists().lists[0].keys,[a,missing,b])
for (const [key,invalid] of [[legacy,'["bad"]'],[primary,'{'],[primary,'[]']]) {
  entries.set(key,invalid)
  const damaged=loadPlaylists()
  assert.ok(damaged.warning)
  assert.ok(damaged.save(damaged.lists))
  assert.equal(entries.get(key),invalid)
  entries.set(key,before.get(key))
}
globalThis.localStorage.setItem=()=>{throw Error('Quota exceeded')}
const full=loadPlaylists()
assert.match(full.save(full.lists),/only on this page/)
assert.deepEqual(entries,before)
globalThis.localStorage.getItem=()=>{throw Error('Blocked')}
assert.match(loadPlaylists().warning,/only on this page/)
console.log('PASS saved films, merge, no resurrection, custom lists, stale tabs, corrupt data and storage failures')
