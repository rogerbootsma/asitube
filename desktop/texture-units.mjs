import {readFile} from 'node:fs/promises'

// Three r187 allocates one sequence of texture slots for both shader stages,
// but checks it against MAX_TEXTURE_IMAGE_UNITS (fragment only). The linker
// enforces per-stage limits. Keep those capabilities and the warning intact.
// https://registry.khronos.org/OpenGL/specs/es/3.0/es_spec_3.0.pdf section 2.12.9.4
export function correctTextureUnits(source) {
  const start = source.indexOf('let textureUnits = 0;')
  const end = source.indexOf('function getTextureCacheKey(', start)
  const allocator = source.slice(start, end)
  if (start < 0 || end < 0 || !allocator.includes('textureUnit >= capabilities.maxTextures') ||
      allocator.split('capabilities.maxTextures').length !== 3) {
    throw Error('Review Three.js WebGLTextures allocator before building venues')
  }
  return source.slice(0, start) +
    'const maxCombinedUnits = _gl.getParameter( _gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS );\n' +
    allocator.replaceAll('capabilities.maxTextures', 'maxCombinedUnits') + source.slice(end)
}

export const textureUnitsPlugin = {
  name: 'venue-texture-units',
  setup(build) {
    let applied = false
    build.onLoad({filter: /[\\/]three[\\/]build[\\/]three\.module\.js$/}, async ({path}) => {
      const contents = correctTextureUnits(await readFile(path, 'utf8'))
      applied = true
      return {contents, loader: 'js'}
    })
    build.onEnd(result => {
      if (!applied && !result.errors.length) throw Error('Missing Three.js venue texture allocator')
    })
  }
}
