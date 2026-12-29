import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import {correctTextureUnits} from '../desktop/texture-units.mjs'

// Exercise the installed allocator itself without creating a graphics context.
const three = await readFile('node_modules/three/build/three.module.js', 'utf8')
const fixed = correctTextureUnits(three)
assert.throws(() => correctTextureUnits(fixed), /Review Three/)
assert.throws(() => correctTextureUnits(''), /Review Three/)
const begin = three.indexOf('let textureUnits = 0;')
const end = 'function getTextureCacheKey('
assert.equal(fixed.slice(0, begin), three.slice(0, begin))
assert.equal(fixed.slice(fixed.indexOf(end, begin)), three.slice(three.indexOf(end, begin)))

function exercise(source, combined) {
  const warnings = []
  let queries = 0
  const code = source.slice(begin, source.indexOf(end, begin))
  const allocator = runInNewContext(code + '\n({allocateTextureUnit,resetTextureUnits})', {
    capabilities: Object.freeze({maxTextures:16, maxVertexTextures:16}),
    _gl: {MAX_COMBINED_TEXTURE_IMAGE_UNITS:0x8B4D, getParameter(key) {
      assert.equal(key, 0x8B4D)
      queries++
      return combined
    }},
    warn: message => warnings.push(message)
  })
  for (let i=0; i<combined; i++) assert.equal(allocator.allocateTextureUnit(), i)
  const beforeOverflow = warnings.length
  assert.equal(allocator.allocateTextureUnit(), combined)
  assert.match(warnings.at(-1), new RegExp('use ' + (combined+1) + ' texture units .* only ' + combined + '$'))
  allocator.resetTextureUnits()
  assert.equal(allocator.allocateTextureUnit(), 0)
  assert.equal(warnings.length, beforeOverflow+1)
  return {beforeOverflow, queries}
}
assert.deepEqual(exercise(three, 16), {beforeOverflow:0, queries:0})
for (const limit of [32, 48, 64]) {
  assert.deepEqual(exercise(fixed, limit), {beforeOverflow:0, queries:1})
}
console.log('Venue allocator passed boundary, overflow, reset and capability-query checks')
