// Seven tileable materials, drawn once by the graphics card into one texture
// array. No image files. RG holds slope, B height and A a second mask. Mipmaps
// average the slopes to flat, so nothing sparkles in the distance.
export const hideLayers = ['leather', 'croc', 'carbon', 'canvas', 'suede', 'carpet', 'brushed'] as const

export const bake = `#version 300 es
precision highp float;
uniform float layer,size;
out vec4 pixel;
vec2 hash2(vec2 p,float n){
  p=mod(p,n);
  vec3 a=fract(p.xyx*vec3(.1031,.103,.0973)+n*.0137);
  a+=dot(a,a.yzx+33.33);
  return fract((a.xx+a.yz)*a.zy);
}
float value(vec2 p,float n){
  vec2 i=floor(p),f=fract(p);
  f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash2(i,n).x,hash2(i+vec2(1,0),n).x,f.x),
             mix(hash2(i+vec2(0,1),n).x,hash2(i+1.,n).x,f.x),f.y);
}
float fbm(vec2 u,float n){
  float v=0.,a=.5;
  for(int i=0;i<5;i++){v+=a*value(u*n,n);n*=2.;a*=.5;}
  return v;
}
// Distance to the nearest border between cells, and that cell's own number.
vec3 cells(vec2 u,float n,float jitter){
  vec2 p=u*n,i=floor(p),f=fract(p),best,cell;
  float d=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 g=vec2(x,y),o=g+.5+(hash2(i+g,n)-.5)*jitter-f;
    float r=dot(o,o);
    if(r<d){d=r;best=o;cell=g;}
  }
  float border=9.;
  for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){
    vec2 g=cell+vec2(x,y),o=g+.5+(hash2(i+g,n)-.5)*jitter-f,e=o-best;
    if(dot(e,e)>1e-5)border=min(border,dot(.5*(best+o),normalize(e)));
  }
  return vec3(border,sqrt(d),hash2(i+cell,n+3.).y);
}
vec2 surface(vec2 u){
  if(layer<.5){
    vec2 warp=u+.012*vec2(value(u*9.,9.)-.5,value(u*9.+4.,9.)-.5);
    vec3 a=cells(warp,30.,.92),b=cells(warp+.37,67.,.95);
    float dome=smoothstep(0.,.26,a.x)*(.82+.18*a.z);
    float small=smoothstep(0.,.2,b.x);
    float pore=smoothstep(.0,.05,cells(u,41.,.9).y);
    return vec2(.74*dome+.17*small+.09*pore+.12*fbm(u,8.),smoothstep(.0,.11,a.x));
  }
  if(layer<1.5){
    vec2 warp=u+.02*vec2(value(u*5.,5.)-.5,value(u*5.+2.,5.)-.5);
    vec3 a=cells(warp*vec2(1.,1.),7.,.62);
    float dome=1.-pow(1.-smoothstep(0.,.34,a.x),2.4);
    float cracks=smoothstep(0.,.10,cells(u,29.,.95).x);
    return vec2(.86*dome+.10*cracks*dome+.10*fbm(u,16.),smoothstep(.012,.075,a.x));
  }
  if(layer<2.5){
    float n=16.;
    vec2 p=u*n,i=floor(p),f=fract(p)-.5;
    float over=step(1.5,mod(i.x+i.y,4.));
    vec2 q=over>.5?f:f.yx,along=over>.5?p.yx:p;
    float strands=.5+.5*sin(q.x*6.2831*7.);
    float roll=sqrt(max(0.,1.-3.3*q.x*q.x));
    return vec2(.78*roll+.10*strands+.12*(1.-2.*abs(q.y)),over*.8+.1+.1*strands);
  }
  if(layer<3.5){
    float n=64.;
    vec2 p=u*n,i=floor(p),f=fract(p)-.5;
    float over=mod(i.x+i.y,2.);
    vec2 q=over>.5?f:f.yx;
    float yarn=sqrt(max(0.,1.-3.4*q.x*q.x))*(1.-.9*q.y*q.y);
    vec2 rib=abs(fract(p/16.)-.5);
    float grid=smoothstep(.43,.47,max(rib.x,rib.y));
    return vec2(.62*yarn+.30*grid+.12*hash2(i,n).x,.55+.45*hash2(i+9.,n).y-.25*grid);
  }
  if(layer<4.5){
    float nap=fbm(u+.04*vec2(fbm(u,6.),fbm(u+.5,6.)),24.);
    float brush=fbm(u,5.);
    return vec2(.5*nap+.3*value(u*180.,180.),smoothstep(.36,.62,brush));
  }
  if(layer<5.5){
    vec3 a=cells(u,52.,.9);
    float loop=1.-smoothstep(.0,.62,a.y);
    return vec2(loop*(.7+.3*a.z)+.2*fbm(u,30.),a.z);
  }
  float line=value(vec2(u.x*6.,u.y*256.)+vec2(0.,0.),256.);
  float fine=value(vec2(u.x*22.,u.y*512.),512.);
  return vec2(.6*line+.4*fine,line);
}
void main(){
  vec2 u=gl_FragCoord.xy/size;
  float e=1./size;
  vec2 c=surface(u);
  vec2 slope=vec2(surface(u-vec2(e,0.)).x-surface(u+vec2(e,0.)).x,
                  surface(u-vec2(0.,e)).x-surface(u+vec2(0.,e)).x);
  pixel=vec4(clamp(.5+.9*slope,0.,1.),c);
}`

export function bakeHides(gl: WebGL2RenderingContext, size = 512) {
  const texture = gl.createTexture()!
  const levels = Math.log2(size) + 1
  const target = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null
  const view = gl.getParameter(gl.VIEWPORT) as Int32Array
  const active = gl.getParameter(gl.ACTIVE_TEXTURE) as number
  const bound = gl.getParameter(gl.TEXTURE_BINDING_2D_ARRAY) as WebGLTexture | null
  const priorProgram = gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram | null
  const priorVao = gl.getParameter(gl.VERTEX_ARRAY_BINDING) as WebGLVertexArrayObject | null
  const flags = [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE].map(flag => [flag, gl.isEnabled(flag)] as const)
  const program = gl.createProgram()!
  const frame = gl.createFramebuffer()
  const empty = gl.createVertexArray()
  try {
    if (!texture || !program || !frame || !empty) throw Error('Upholstery texture allocation failed')
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture)
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, size, size, hideLayers.length)
    for (const [type, source] of [
      [gl.VERTEX_SHADER, '#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);}'],
      [gl.FRAGMENT_SHADER, bake],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program) || 'Upholstery bake')
    gl.bindVertexArray(empty)
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
    gl.useProgram(program)
    gl.viewport(0, 0, size, size)
    flags.forEach(([flag]) => gl.disable(flag))
    gl.uniform1f(gl.getUniformLocation(program, 'size'), size)
    const layer = gl.getUniformLocation(program, 'layer')
    for (let i = 0; i < hideLayers.length; i++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, texture, 0, i)
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('Upholstery framebuffer incomplete')
      gl.uniform1f(layer, i)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    return texture
  } catch (error) {
    gl.deleteTexture(texture)
    throw error
  } finally {
    gl.activeTexture(active)
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, bound)
    gl.bindFramebuffer(gl.FRAMEBUFFER, target)
    gl.deleteFramebuffer(frame)
    gl.bindVertexArray(priorVao)
    gl.deleteVertexArray(empty)
    gl.useProgram(priorProgram)
    gl.deleteProgram(program)
    flags.forEach(([flag, enabled]) => enabled ? gl.enable(flag) : gl.disable(flag))
    gl.viewport(view[0], view[1], view[2], view[3])
  }
}
