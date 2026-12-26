// Visit-owned render targets, geometries, materials and image bitmaps.
// Walk scene children and shader uniforms without following parent links or typed arrays.
export function release(root:unknown){
  const seen=new Set<object>()
  function visit(o:any){
    if(!o || typeof o!=='object' || ArrayBuffer.isView(o) || seen.has(o))return
    seen.add(o)
    if(o.isTexture){o.image?.close?.();o.dispose();return}
    if(o.isRenderTarget||o.isBufferGeometry){o.dispose();return}
    if(o.isMaterial){visit(o.uniforms);visit(o.map);o.dispose();return}
    if(o.isObject3D){
      visit(o.geometry);visit(o.material);visit(o.children)
      if(o.sky)visit(o.sky)
      if(o.steady)visit(o.steady)
      return
    }
    if(o instanceof Map || o instanceof Set){for(const item of o.values())visit(item);return}
    if(o instanceof ArrayBuffer||o instanceof EventTarget||o.isWebGLRenderer)return
    for(const entry of Object.values(o))visit(entry)
  }
  visit(root)
}
