// Same linear-light layout as measureGlow: two cabin washes followed by
// TL, T, TR, L, R, BL, B, BR. Only perimeter pixels contribute.
const width = 48, height = 36

export function edgePalette(pixels: Uint8ClampedArray) {
  // hqdefault often letterboxes a 16:9 picture inside a 4:3 JPEG.
  const dark = (row: number) => {
    let bright = 0
    for (let x=0; x<width; x++) {
      const i = (row*width+x)*4
      if (Math.max(pixels[i],pixels[i+1],pixels[i+2]) > 25) bright++
    }
    return bright < 3
  }
  let pad = 0
  while (pad<8 && dark(pad) && dark(height-1-pad)) pad++
  // A small RGB histogram per region avoids averaging two distinct
  // colors into a muddy midtone. Discount black bars and white lettering.
  const bins = new Float32Array(8*64*4)
  for (let y=pad; y<height-pad; y++) {
    for (let x=0; x<width; x++) {
      const zone = y<pad+4 ? x>>4 : y>=height-pad-4 ? 5+(x>>4) : x<6 ? 3 : x>=42 ? 4 : -1
      if (zone<0) continue
      const i = (y*width+x)*4
      const r=pixels[i], g=pixels[i+1], b=pixels[i+2], peak=Math.max(r,g,b)
      if (peak<22) continue
      const weight = (.3+peak/255) * (1+(peak-Math.min(r,g,b))/110)
      const j = (zone*64 + (r>>6)*16 + (g>>6)*4 + (b>>6))*4
      bins[j]+=weight
      bins[j+1]+=r*weight
      bins[j+2]+=g*weight
      bins[j+3]+=b*weight
    }
  }
  const out = new Float32Array(30)
  for (let z=0; z<8; z++) {
    let best=z*256
    for (let j=best+4; j<(z+1)*256; j+=4) if (bins[j]>bins[best]) best=j
    if (!bins[best]) continue
    for (let c=0; c<3; c++) {
      const v=bins[best+c+1]/bins[best]/255
      out[6+z*3+c]=Math.min(1,2.4*v*v/(1+1.4*v*v))
    }
  }
  const peak=Math.max(...out)
  if (!peak) return
  const exposure=Math.min(3,1/peak)
  for (let i=6; i<30; i++) out[i]*=exposure
  for (let c=0; c<3; c++) {
    out[c]   = .25*out[6+c]  + .5*out[15+c] + .25*out[21+c]
    out[3+c] = .25*out[12+c] + .5*out[18+c] + .25*out[27+c]
  }
  return out
}

// The poster is not a live frame. Keep its lighting soft and symmetric in
// the hall, while preserving the original directional zones for the cabin.
export function roomAmbience(zones: Float32Array) {
  const out = new Float32Array(30)
  for (let c = 0; c < 3; c++) {
    const wash = (zones[c] + zones[3+c]) * .5
    for (let i = c; i < out.length; i += 3) out[i] = Math.min(.13, wash * .24)
  }
  return out
}

export function edgeGradient(zones: Float32Array) {
  const color = (zone:number) => {
    const rgb=zones.slice(6+3*zone,9+3*zone).map(v=>Math.round(255*Math.sqrt(v)))
    return 'rgb('+rgb.join(' ')+')'
  }
  // Corners of a 16:9 rectangle fall at about 61° from vertical.
  return 'conic-gradient('+[1,2,4,7,6,5,3,0,1].map((z,i)=>
    color(z)+' '+[0,61,90,119,180,241,270,299,360][i]+'deg').join(',')+')'
}

export function sampleThumbnail(key:string, ready:(zones:Float32Array)=>void) {
  if (!/^yt:[a-zA-Z0-9_-]{11}$/.test(key)) return
  const img = new Image()
  img.crossOrigin='anonymous'
  img.referrerPolicy='no-referrer'
  img.decoding='async'
  img.onload=()=>{
    if (img.naturalWidth<320) return
    const canvas=document.createElement('canvas')
    canvas.width=width
    canvas.height=height
    const ctx=canvas.getContext('2d')
    if (!ctx) return
    try {
      ctx.drawImage(img,0,0,width,height)
      const zones=edgePalette(ctx.getImageData(0,0,width,height).data)
      if (zones) ready(zones)
    } catch { /* Leave the existing live rim and artwork fallback intact. */ }
  }
  img.src='/thumbnails/'+key.slice(3)+'.jpg'
  return ()=>{ img.onload=null }
}
