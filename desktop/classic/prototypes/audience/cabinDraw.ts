import { vertex, POSE, RIG } from './skin'
import type { Shape } from './cast'

// Reuse the audience deformation shader. The open car has skylight and a film
// in front of it, rather than the theatre's baked light field.
const fragment = `precision highp float;precision highp int;
in vec3 world,shape,rest;in vec2 uv;in float hollow;
flat in vec4 turn,mood,skin;flat in int part,eyeNo;flat in float alpha;
uniform sampler2D paint,arms,lids,form;
uniform vec3 eye,film;
#ifdef OPEN_SEA
uniform mat4 viewMatrix;
uniform vec3 sun,sky;
uniform vec4 hearth;
uniform int pass;
#endif
out vec4 pixel;
void main(){
#ifdef OPEN_SEA
  if(pass==2){pixel=vec4(0.);return;}
  vec3 point=(viewMatrix*vec4(world,1.)).xyz;
  vec3 n=normalize(shape),v=normalize(eye-point);
#else
  vec3 n=normalize(shape),v=normalize(eye-world);
#endif
#ifdef OPEN_SEA
  if(gl_FrontFacing==(pass==1)&&part!=2)n=-n;
#else
  if(!gl_FrontFacing&&part!=2)n=-n;
#endif
  vec3 base;
  float shine=.12;
  if(part==2){
    vec3 d=normalize(rest);
    float r=acos(clamp(d.z,-1.,1.))/max(.05,alpha);
    float fibre=.83+.17*sin(atan(d.y,d.x)*64.);
    vec3 iris=skin.z<.5?vec3(.11,.29,.34):skin.z<1.5?vec3(.23,.29,.072):vec3(.29,.112,.03);
    iris*=fibre*(1.-smoothstep(.72,1.,r));
    base=mix(mix(vec3(.006,.004,.01),iris,smoothstep(mood.z-.02,mood.z+.02,r)),vec3(.94,.89,.82),smoothstep(.96,1.02,r));
    shine=1.35;
  }else if(part==3)base=vec3(.024,.005,.009);
  else if(part==1)base=texture(lids,uv).rgb;
  else if(eyeNo==3)base=texture(arms,uv).rgb;
  else{
    base=texture(paint,uv).rgb;
    vec3 delta=normalize(texture(form,uv).xyz*2.-1.)-normalize(rest);
    delta+=2.*cross(turn.xyz,cross(turn.xyz,delta)+turn.w*delta);
    n=normalize(n+clamp(delta,vec3(-.32),vec3(.32))*(gl_FrontFacing?.86:-.86));
  }
#ifdef OPEN_SEA
  n=normalize(mat3(viewMatrix)*n);
  vec3 d=hearth.xyz-point;
  vec3 fire=vec3(1.,.4,.105)*hearth.w*max(0.,dot(n,normalize(d))*.8+.2)/(dot(d,d)+1.5);
  vec3 light=sky*(.9+.38*n.y)+film*max(0.,dot(n,sun)*.82+.18)+fire;
  vec3 lit=base*light*max(.08,hollow)+film*shine*pow(max(0.,dot(n,normalize(sun+v))),part==2?140.:42.);
  pixel=vec4(lit,pass==1?1.:length(eye-point));
#else
  vec3 key=normalize(vec3(-.35,.72,-.85));
  float facing=max(0.,dot(n,key)),rim=pow(1.-abs(dot(n,v)),3.);
  vec3 lit=base*(vec3(.24,.25,.32)+.22*n.y+facing*(vec3(.72,.62,.56)+film)) * max(.08,hollow);
  lit+=vec3(.46,.69,1.)*rim*(.06+.21*max(0.,n.y));
  lit+=shine*pow(max(0.,dot(n,normalize(key+v))),part==2?140.:42.)*(vec3(1.)+film);
  pixel=vec4(pow(max(vec3(0.),lit),vec3(.4545)),1.);
#endif
}`

type GL = WebGL2RenderingContext
export type SeaLight = { sun: number[], sky: number[], direct: number[], hearth: number[], pass: number }
export function cabinDraw(gl: GL, sea = false) {
  const program = gl.createProgram()!
  try {
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, '#version 300 es\n' + (sea ? '#define OPEN_SEA\n' : '') + source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader) || 'Cast shader failed')
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program) || 'Cast link failed')
  } catch (e) { gl.deleteProgram(program); throw e }
  const names = ['poses','rigs','moves','paint','arms','lids','form']
  const loc = (k: string) => gl.getUniformLocation(program,k)
  const u = Object.fromEntries([...names,'viewMatrix','projectionMatrix','cell','unit','eye','film','sun','sky','hearth','pass'].map(k => [k,loc(k)]))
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
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,0)
      names.forEach((_,i)=>{
        const tex=gl.createTexture()!
        textures.push(tex)
        gl.bindTexture(target,tex)
        if(i<2) gl.texImage2D(target,0,gl.RGBA32F,i?RIG:POSE,1,0,gl.RGBA,gl.FLOAT,i?rigs:null)
        else if(i===2){
          const {width,height,data}=shape.moves.image
          gl.texImage2D(target,0,gl.RGBA32I,width,height,0,gl.RGBA_INTEGER,gl.INT,data)
        }else{
          gl.texImage2D(target,0,i===6?gl.RGBA8:gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,images[i-3])
          gl.generateMipmap(target)
        }
        gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,i<3?gl.NEAREST:gl.LINEAR_MIPMAP_LINEAR)
        gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,i<3?gl.NEAREST:gl.LINEAR)
      })
    } catch(e){dispose();throw e}
    return {dispose, draw(poses: Float32Array){
      gl.bindVertexArray(vao)
      textures.forEach((tex,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(target,tex)})
      gl.activeTexture(gl.TEXTURE0)
      gl.texSubImage2D(target,0,0,0,POSE,1,gl.RGBA,gl.FLOAT,poses)
      gl.uniform1i(u.cell,cell)
      gl.uniform1f(u.unit,unit)
      gl.drawElements(gl.TRIANGLES,index.count,gl.UNSIGNED_SHORT,0)
    }}
  }
  return {begin,upload,dispose:()=>gl.deleteProgram(program)}
}
