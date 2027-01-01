import { vertex, fragment, POSE, RIG } from './skin'
import { lightGLSL } from '../classic/light'
import type { Shape } from './cast'

// The characters of the cinema in the open car and at sea: the same bodies, skin, grain, lids and eyes.
// Only the light is different, so only the light is replaced: what falls on them, and what a wet surface mirrors.
const lamps = `
uniform vec3 eye,film;
struct Light{vec4 r,g,b,n;};const vec3 lampTone=vec3(0.);
float facingLight(vec4 l,vec3 n){return max(0.,l.x+dot(l.yzw,n));}
vec3 matte(Light l,vec3 n){return vec3(facingLight(l.r,n),facingLight(l.g,n),facingLight(l.b,n));}
vec3 mean(Light l){return vec3(l.r.x,l.g.x,l.b.x);}
Light lamps(vec3 around,vec3 up,vec3 power,vec3 to){
  vec3 m=around+power*.27,d=power*.55;
  return Light(vec4(m.r,to*d.r+vec3(0.,up.r,0.)),vec4(m.g,to*d.g+vec3(0.,up.g,0.)),vec4(m.b,to*d.b+vec3(0.,up.b,0.)),vec4(0.));
}
// A soft window of light in the direction c.
float pane(vec3 d,vec3 c,vec2 size,float rough){
  vec3 x=normalize(vec3(c.z,0.,-c.x)),y=cross(c,x);float z=dot(d,c);if(z<.05)return 0.;
  vec2 q=abs(vec2(dot(d,x),dot(d,y))/z)-size;float e=length(max(q,0.))+min(max(q.x,q.y),0.);return 1.-smoothstep(-.02-rough*.6,.03+rough,e);
}`
const cabin = lamps + `
#define cameraPosition eye
#define FRONT gl_FrontFacing
const vec3 key=vec3(-.2996,.6163,-.7276);
Light lightAt(vec3 p,bool near){return lamps(vec3(.24,.25,.32),vec3(.18,.19,.22),vec3(.72,.62,.56)+film,key);}
vec3 roomSpace(vec3 o,vec3 d,float rough,vec3 soft){
  // Above the car the dark sky, below it pale leather, ahead the film, and a soft light in front and behind.
  vec3 c=mix(vec3(.15,.125,.11),vec3(.012,.018,.040),smoothstep(-.30-rough,-.02+rough,d.y));
  c+=vec3(.05,.08,.14)*(1.-smoothstep(.0,.16+rough,abs(d.y+.10)));
  float spread=1./(1.+9.*rough*rough);
  c+=(vec3(1.,.96,.90)+film)*spread*(11.*pane(d,key,vec2(.30,.20),rough)+5.*pane(d,vec3(.3244,.6489,.6882),vec2(.34,.16),rough));
  c+=film*5.*spread*pane(d,normalize(vec3(-o.x,1.5-o.y,-4.-o.z)),vec2(.46,.26),rough);
  return c+soft*.25;
}`
const sea = lamps + `
uniform mat4 viewMatrix;uniform vec3 sun,sky;uniform vec4 hearth;uniform int pass;
mat3 raft(){return mat3(normalize(viewMatrix[0].xyz),normalize(viewMatrix[1].xyz),normalize(viewMatrix[2].xyz));}
vec3 camera(){return transpose(mat3(viewMatrix))*(eye-viewMatrix[3].xyz)/dot(viewMatrix[0].xyz,viewMatrix[0].xyz);}
#define cameraPosition camera()
// Mirrored in the water everybody is inside out.
#define FRONT (gl_FrontFacing!=(pass==1))
Light lightAt(vec3 p,bool near){
  Light l=lamps(sky*.9,sky*.36,film,sun*raft());
  vec3 d=hearth.xyz-(viewMatrix*vec4(p,1.)).xyz;float far=dot(d,d);
  Light f=lamps(vec3(0.),vec3(0.),vec3(1.,.4,.105)*hearth.w/(far+1.5),d*inversesqrt(far+1e-4)*raft());
  l.r+=f.r;l.g+=f.g;l.b+=f.b;return l;
}
vec3 roomSpace(vec3 o,vec3 d,float rough,vec3 soft){
  vec3 to=sun*raft();float h=smoothstep(-.10-rough,.10+rough,d.y),s=max(0.,dot(d,to)),spread=1./(1.+9.*rough*rough);
  return sky*mix(vec3(.30,.42,.50),vec3(1.5,1.6,1.7)-d.y*.5,h)+film*spread*(pow(s,60.)*3.+pow(s,900.)*40.)+soft*.2;
}`
const change = (text: string, pairs: [string, string][]) => pairs.reduce((t, [from, to]) => {
  if (!t.includes(from)) throw Error('The character program has changed: ' + from.slice(0, 40))
  return t.replaceAll(from, to)
}, text)
const program_ = (open: boolean) => change(fragment, [
  ['gl_FrontFacing', 'FRONT'],
  ['uniform vec3 cameraPosition,palette[36];', 'uniform vec3 palette[36];'],
  ['uniform float eyeShine,seeForm;uniform int slot;', 'const float eyeShine=1.7,seeForm=1.;const int slot=-1;'],
  [lightGLSL, open ? sea : cabin],
  ['vec3 V=normalize(cameraPosition-world),', (open ? 'if(pass==2){pixel=vec4(0.);return;}' : '') + 'vec3 V=normalize(cameraPosition-world),'],
  ['pixel=vec4(clamp(col,0.,24.),distance(cameraPosition,world));', open
    ? 'pixel=vec4(clamp(col,0.,24.)*.62,pass==1?1.:length(eye-(viewMatrix*vec4(world,1.)).xyz));'
    // Bright parts run softly into white.
    : 'col=clamp(col,0.,24.)*.60;col=mix(col,1.-.30*exp((.70-col)/.30),step(.70,col));pixel=vec4(pow(col,vec3(.4545)),1.);'],
])

type GL = WebGL2RenderingContext
export type SeaLight = { sun: number[], sky: number[], direct: number[], hearth: number[], pass: number }
// `shared`: what all of them have in common. Lids, iris, veins, then the four kinds of skin grain.
export function cabinDraw(gl: GL, sea = false, irises: number[][][] = [], shared: ImageBitmap[] = []) {
  const program = gl.createProgram()!
  try {
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, program_(sea)]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, '#version 300 es\n' + source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader) || 'Cast shader failed')
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program) || 'Cast link failed')
  } catch (e) { gl.deleteProgram(program); throw e }
  const names = ['poses','rigs','moves','skins','armSkins','forms','lids','irisMap','veinMap','grain']
  const loc = (k: string) => gl.getUniformLocation(program,k)
  const u = Object.fromEntries([...names,'viewMatrix','projectionMatrix','cell','unit','eye','film','sun','sky','hearth','pass','palette','sharpSkins','sharpForms'].map(k => [k,loc(k)]))
  const sharp = gl.getExtension('EXT_texture_filter_anisotropic'), stack = gl.TEXTURE_2D_ARRAY
  const common: WebGLTexture[] = []
  // Pictures in layers, as the cinema keeps them. Only skin and lids hold colors.
  function picture(target: number, images: ImageBitmap[], color: boolean, close: boolean) {
    const tex = gl.createTexture()!, format = color ? gl.SRGB8_ALPHA8 : gl.RGBA8, { width, height } = images[0] ?? { width: 1, height: 1 }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,0)
    gl.bindTexture(target,tex)
    if (target === stack) {
      gl.texImage3D(target,0,format,width,height,images.length || 1,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      images.forEach((image,i)=>gl.texSubImage3D(target,0,0,0,i,width,height,1,gl.RGBA,gl.UNSIGNED_BYTE,image))
    } else gl.texImage2D(target,0,format,gl.RGBA,gl.UNSIGNED_BYTE,images[0])
    gl.generateMipmap(target)
    gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    if (close) { gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE) }
    if (sharp) gl.texParameterf(target,sharp.TEXTURE_MAX_ANISOTROPY_EXT,8)
    return tex
  }
  if (shared.length) common.push(picture(gl.TEXTURE_2D,[shared[0]],true,false),picture(gl.TEXTURE_2D,[shared[1]],false,false),picture(gl.TEXTURE_2D,[shared[2]],false,false),picture(stack,shared.slice(3),false,false))
  function begin(view: number[], projection: number[] | Float32Array, eye: number[], color: number, light?: SeaLight) {
    gl.useProgram(program)
    gl.disable(gl.CULL_FACE)
    gl.disable(gl.BLEND)
    gl.depthMask(true)
    gl.uniformMatrix4fv(u.viewMatrix,false,view)
    gl.uniformMatrix4fv(u.projectionMatrix,false,projection)
    gl.uniform3fv(u.eye,eye)
    if (light) {
      gl.uniform3fv(u.sun, light.sun)
      gl.uniform3fv(u.sky, light.sky)
      gl.uniform3fv(u.film, light.direct)
      gl.uniform4fv(u.hearth, light.hearth)
      gl.uniform1i(u.pass, light.pass)
    } else gl.uniform3f(u.film,(color>>16&255)/512,(color>>8&255)/512,(color&255)/512)
    names.forEach((key,i)=>gl.uniform1i(u[key],i))
    // The cinema's extra sharp pictures are not used here, but they may not point at a picture of another kind.
    gl.uniform1i(u.sharpSkins,3)
    gl.uniform1i(u.sharpForms,5)
    if (irises.length) gl.uniform3fv(u.palette,irises.flat(2))
  }
  function upload(shape: Shape, images: ImageBitmap[], rigs: Float32Array, cell: number, unit: number) {
    const vao=gl.createVertexArray(), buffers: WebGLBuffer[]=[], textures: WebGLTexture[]=[]
    function dispose(){
      gl.deleteVertexArray(vao)
      buffers.forEach(b=>gl.deleteBuffer(b))
      textures.forEach(t=>gl.deleteTexture(t))
    }
    const index=shape.geometry.index!
    const target=gl.TEXTURE_2D
    try {
      gl.bindVertexArray(vao)
      for (const [name,attr] of Object.entries(shape.geometry.attributes)) {
        const slot=gl.getAttribLocation(program,name)
        if(slot<0)continue
        const buffer=gl.createBuffer()!
        buffers.push(buffer)
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
        gl.bufferData(gl.ARRAY_BUFFER,attr.array,gl.STATIC_DRAW)
        gl.enableVertexAttribArray(slot)
        if(name==='list')gl.vertexAttribIPointer(slot,1,gl.UNSIGNED_INT,0,0)
        else gl.vertexAttribPointer(slot,4,attr.array instanceof Int16Array?gl.SHORT:gl.UNSIGNED_BYTE,attr.normalized,0,0)
      }
      const ib=gl.createBuffer()!
      buffers.push(ib)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index.array,gl.STATIC_DRAW)
      // Also turns plain numbers upside down, and with them every face.
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,0)
      names.slice(0,3).forEach((_,i)=>{
        const tex=gl.createTexture()!
        textures.push(tex)
        gl.bindTexture(target,tex)
        if(i<2) gl.texImage2D(target,0,gl.RGBA32F,i?RIG:POSE,1,0,gl.RGBA,gl.FLOAT,i?rigs:null)
        else {
          const {width,height,data}=shape.moves.image
          gl.texImage2D(target,0,gl.RGBA32I,width,height,0,gl.RGBA_INTEGER,gl.INT,data)
        }
        gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
        gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
      })
      // Skin, arms and the fine form of the skin.
      images.forEach((image,i)=>textures.push(picture(stack,[image],i<2,true)))
    } catch(e){dispose();throw e}
    return {dispose, draw(poses: Float32Array){
      gl.bindVertexArray(vao)
      ;[...textures,...common].forEach((tex,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(i>2&&i<6||i===9?stack:target,tex)})
      gl.activeTexture(gl.TEXTURE0)
      gl.texSubImage2D(target,0,0,0,POSE,1,gl.RGBA,gl.FLOAT,poses)
      gl.uniform1i(u.cell,cell)
      gl.uniform1f(u.unit,unit)
      gl.drawElements(gl.TRIANGLES,index.count,gl.UNSIGNED_SHORT,0)
    }}
  }
  return {begin,upload,dispose(){gl.deleteProgram(program);common.forEach(t=>gl.deleteTexture(t))}}
}
