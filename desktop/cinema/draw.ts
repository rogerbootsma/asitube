import { rimLight } from './shaders/rim'
import * as T from 'three'
import { facePose, seatedPose } from './avatars/Seated'
import type { Frame } from './stage'
import { upholsteryBindings } from './upholsteryBindings'

// Dedicated WebGL2 draw path for the rooms' Three.js scene graphs. One camera at
// the origin, static float geometry, dynamic instance transforms and one canvas map.
// Keep the variant list closed so new material types cannot silently render black.
type Surface = T.MeshPhongMaterial | T.MeshBasicMaterial | T.PointsMaterial | T.ShaderMaterial
type Drawable = T.Mesh | T.Points

const vertex = `
attribute vec3 normal, color;
attribute vec2 uv;
attribute mat4 instanceMatrix;
attribute vec3 instanceColor;
uniform mat3 normalMatrix;
uniform bool instanced;
uniform float size, finish;
${seatedPose}
${facePose}
varying vec3 n, viewPos, tint;
varying vec2 tex;
void main(){
  vec4 v=vec4(position,1.);
  vec3 axis=normal;
  tint=color;
  if(finish==9. || finish==10.) v.xyz=animateFace(v.xyz,finish-9.);
  if(finish==12.){
    v.xyz=drive(v.xyz,color.x,color.y);
    if(color.y>0.)axis=turnNeck(axis,color.y);
    tint=vec3(1.);
  }
  if(instanced){
    v=instanceMatrix*v;
    axis=mat3(instanceMatrix)*normal;
    tint*=instanceColor;
  }
  tex=uv;
  n=normalMatrix*axis;
  viewPos=(modelViewMatrix*v).xyz;
  gl_Position=projectionMatrix*vec4(viewPos,1.);
  gl_PointSize=size;
}`

const fragment = `
varying vec3 n, viewPos, tint;
varying vec2 tex;
uniform vec3 diffuse, skyLight, groundLight, sun, sunDir, spill, lamp, fog;
uniform vec3 solarColor,solarDir;
uniform vec3 cabinLight, cabinRight, screenLight, screenRight, screenDir;
uniform float cinemaDim;
uniform float halo;
${rimLight}
uniform vec3 lowerLeft,lowerRight;
uniform float acid,gloss, radius, density, alpha, finish;
uniform bool particles;
vec3 reflectSky(vec3 r) {
  float stripe=exp(-abs(r.y-.13)*12.)+.45*exp(-abs(r.y+.65)*30.);
  vec3 horizon=mix(vec3(.016,.01,.024),vec3(.13,.25,.38),smoothstep(.08,.14,r.y));
  horizon+=vec3(1.,.55,.25)*stripe+vec3(.5,.83,1.)*pow(max(0.,dot(r,normalize(vec3(-.6,.33,-.9)))),24.);
  horizon+=vec3(1.6,1.1,.7)*pow(abs(sin(r.x*5.+r.z*1.6)),80.)*smoothstep(.0,.68,r.y);
  return horizon;
}
uniform sampler2D teak;
uniform vec2 repeatUV;
uniform bool textured;
vec3 encode(vec3 x){
  return mix(x*12.92,1.055*pow(max(x,vec3(0.)),vec3(.4166667))-.055,step(.0031308,x));
}
vec3 direct(vec3 normal,vec3 light,vec3 base,float shininess){
  float nl=max(dot(normal,light),0.);
  vec3 h=normalize(light-normalize(viewPos));
  float spec=pow(max(0.,dot(normal,h)),shininess)*(.01+.0017*shininess);
  return nl*(base*.31831+spec);
}
void main(){
  vec3 base=diffuse*tint;
  if(textured) base*=texture2D(teak,tex*repeatUV).rgb;
  vec3 col=base;
  if(finish==13.){
    // Glazing stays transparent. Grazing angles catch more of the lower
    // edge of the screen, with a thin soft reflection in the curved glass.
    float side=dot(normalize(viewPos),cabinRight);
    vec3 surface=normalize(n);
    float grazing=1.-abs(dot(surface,normalize(viewPos)));
    float across=smoothstep(-.4,.4,side);
    vec3 tint=mix(mix(screenLight,screenRight,across),mix(lowerLeft,lowerRight,across),.58);
    float energy=max(tint.r,max(tint.g,tint.b));
    float edge=exp(-55.*abs(abs(side)-.35));
    float reflection=cinemaDim*(.45+.55*halo)*(.029+.067*grazing+.046*edge);
    float opacity=alpha+energy*reflection;
    gl_FragColor=vec4((encode(base)*alpha+encode(tint)*energy*reflection)/opacity,opacity);
    return;
  }
  if(gloss>0.){
    vec3 normal=normalize(n)*(gl_FrontFacing?1.:-1.);
    col=base*mix(groundLight,skyLight,.5+.5*normal.y)*.31831;
    col+=direct(normal,sunDir,base,gloss)*sun;
    vec3 l=lamp-viewPos;
    float d=length(l);
    if(d<radius){
      float a=1.-pow(d/radius,4.);
      col+=direct(normal,l/d,base,gloss)*spill*a*a/max(.01,d*d);
    }
  }
  if(finish>0. && finish<7.){
    vec3 normal=normalize(n);
    vec3 v=normalize(-viewPos);
    vec3 r=reflect(-v,normal);
    float edge=pow(1.-clamp(dot(normal,v),0.,1.),3.);
    vec3 env=reflectSky(r);
    if(finish==1.) col=base*env*1.3+.04*base+.18*edge;
    if(finish==2.) col=col*.73+env*(.064+.53*edge)+base*.14;
    if(finish==3.) {
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
      col=col*(.875+grain*.125)+(.03+.04*edge)*env;
    }
    if(finish==4.) col=base+env*.045;
    if(finish==5.) col+=base*max(0.,(base.r-.52))*3.;
    if(finish==6.) col*=.58+.42*smoothstep(-5.3,-4.3,viewPos.z);
  }
  if(finish>=9.){
    vec3 N=normalize(n), V=normalize(-viewPos);
    float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
    vec3 H=normalize(V+vec3(-.46,.60,.72));
    float spec=max(dot(N,H),0.);
    col+=.115*base+(finish==12.?.036:.106)*rim*vec3(.46,.69,1.);
    if(finish==10.){
      col+=vec3(1.,.92,.76)*(2.8*pow(spec,64.)+.10*pow(spec,14.));
      col+=.65*vec3(.71,.85,1.)*pow(max(dot(N,normalize(V+vec3(.7,.19,.57))),0.),160.);
    }else if(finish==11.)col+=.41*pow(spec,58.);
  }
  if(cabinLight.z>0. && gloss>0. && length(viewPos)<3.5){
    // Let the night fill fall away before adding the moving key. Keep
    // faces readable and preserve the dashboard's own emissive lights.
    col*=finish>=9.?vec3(.76,.80,.88):vec3(.42,.49,.63);
    vec3 surface=normalize(n)*(gl_FrontFacing?1.:-1.);
    float side=dot(viewPos,cabinRight);
    float tilt=dot(surface,cabinRight);
    float glint=mix(cabinLight.x,cabinLight.y,smoothstep(-.56,.56,side+.2*tilt));
    float facing=max(0.,dot(surface,normalize(-viewPos)));
    float trim=finish==1.?.38:.095;
    col+=vec3(.52,.75,1.)*glint*(trim*(.17+.83*abs(tilt))+.12*pow(1.-min(1.,facing),3.));
    if(cinemaDim>.001){
      // Invisible rectangular emitter above the hood. Integrate the soft
      // diffuse wash separately from the narrower reflection on chrome.
      col*=1.-cinemaDim*(finish>=9.?.56:.71);
      vec3 V=normalize(-viewPos);
      vec3 R=reflect(-V,surface);
      vec3 offset=R-screenDir;
      float x=dot(offset,cabinRight);
      float y=dot(offset,cross(cabinRight,screenDir));
      float rect=(1.-smoothstep(.31,.67,abs(x)))*(1.-smoothstep(.12,.38,abs(y)))
                  *smoothstep(.35,.8,dot(R,screenDir));
      float wash=smoothstep(-.32,.94,dot(surface,screenDir));
      vec3 spill=mix(screenLight,screenRight,smoothstep(-1.,1.,1.43*side+.44*tilt));
      vec3 shine=mix(screenLight,screenRight,smoothstep(-.39,.39,x));
      float metal=finish==1.?1.:0.;
      float leather=finish==3.?1.:0.;
      vec3 lower=mix(lowerLeft,lowerRight,smoothstep(-.78,.78,side+.28*tilt));
      // Bring out reflected hues in neutral leather, preserving the
      // brightest channel and leaving black and white frames neutral.
      float peak=max(lower.r,max(lower.g,lower.b));
      lower*=mix(vec3(1.),lower/max(.001,peak),.46);
      float shoulder=smoothstep(-.15,.84,dot(surface,cross(cabinRight,screenDir)));
      float sheen=pow(1.-min(1.,facing),2.)+.5*shoulder;
      col+=cinemaDim*(spill*(base*(.081+.34*wash)+.034*wash+.016*metal)
          +shine*rect*(.055+.37*metal)
          +halo*lower*(base*(.062+.15*wash)+leather*(.026+.11*sheen)+metal*.062));
    }
  }
  if(gloss>0. && solarColor.r>0.){
    vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
    vec3 V=normalize(-viewPos);
    float incidence=max(0.,dot(N,solarDir));
    float edge=pow(1.-clamp(dot(N,V),0.,1.),3.);
    float spec=pow(max(0.,dot(reflect(-solarDir,N),V)),max(10.,gloss*.65));
    float metal=finish==1.?1.:.0;
    col+=solarColor*(base*incidence*(.91+.56*metal)+
      (.09+.58*edge)*smoothstep(-.25,.8,dot(N,solarDir))+spec*(.48+metal*1.6));
  }
  if(rimLight.x>0. && gloss>0. && length(viewPos)<3.5){
    vec3 surface=normalize(n)*(gl_FrontFacing?1.:-1.);
    float edge=pow(1.-clamp(dot(surface,normalize(-viewPos)),0.,1.),2.3);
    col+=rimColor(surface,edge)*(finish>=9.?1.:.56);
  }
  if(acid>=0.){
    vec2 p=viewPos.xy*11.+viewPos.z*6.;
    float swirl=sin(p.x+sin(1.6*p.y))+cos(p.y*.82+acid*.17)+.25*sin(2.4*p.x-p.y);
    vec3 silk=.5+.5*cos(vec3(.1,2.1,4.2)+swirl*2.7+acid*.34);
    col=col*.5+silk*silk*(.19+.45*length(col))+.025*silk;
  }
  if(finish==8.){
    vec3 p=viewPos*vec3(3.,180.,15.);
    col*=.83+.19*sin(p.y+sin(p.x*3.)+3.*sin(p.x+p.z))+.1*sin(p.y*4.5+p.x);
  }
  if(particles){
    float d=distance(gl_PointCoord,vec2(.5));
    float glow=exp(-d*10.)+.65*exp(-d*24.);gl_FragColor=vec4(encode(base),alpha*(finish==7.?glow:1.-smoothstep(.0,.5,d)));return;
  }
  float depth=viewPos.z*density*step(1.,alpha);
  gl_FragColor=vec4(encode(mix(col,fog,1.-exp(-depth*depth))),alpha);
}`

function compile(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const program = gl.createProgram()!
  const precision = 'precision highp float;\n'
  try {
    for (const [type, source] of [
      [
        gl.VERTEX_SHADER,
        'attribute vec3 position; uniform mat4 projectionMatrix, modelViewMatrix;\n' + vs,
      ],
      [gl.FRAGMENT_SHADER, fs],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(
        shader,
        '#version 300 es\n' +
          precision +
          (type === gl.FRAGMENT_SHADER
            ? '#define varying in\n#define texture2D texture\nout vec4 pixel;\n#define gl_FragColor pixel\n'
            : '#define attribute in\n#define varying out\n') +
          source,
      )
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    const attrs = ['position', 'normal', 'color', 'uv', 'instanceMatrix', '', '', '', 'instanceColor', 'cabinWork']
    attrs.forEach((name, index) => {
      if (name) gl.bindAttribLocation(program, index, name)
    })
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw Error(gl.getProgramInfoLog(program) || 'Room shader link failed')
    }
    const uniforms: Record<string, WebGLUniformLocation> = {}
    for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
      const name = gl.getActiveUniform(program, i)!.name
      uniforms[name] = gl.getUniformLocation(program, name)!
    }
    return { program, u: uniforms }
  } catch (e) {
    gl.deleteProgram(program)
    throw e
  }
}

// Each room owns static buffers. Cosmos rewrites a fixed pair of instance
// buffers, so catalog changes require no GPU allocations.
function storage(gl: WebGL2RenderingContext) {
  const buffers = new Map<T.BufferAttribute, WebGLBuffer>()
  const arrays = new Map<Drawable, WebGLVertexArrayObject>()
  const maps = new Map<T.Texture, WebGLTexture>()
  const styled = new WeakSet<Drawable>()
  function bind(attr: T.BufferAttribute, index: number, dynamic = false) {
    const target = index < 0 ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER
    let buffer = buffers.get(attr)
    if (!buffer) {
      buffer = gl.createBuffer()!
      buffers.set(attr, buffer)
      gl.bindBuffer(target, buffer)
      gl.bufferData(target, attr.array, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW)
    } else gl.bindBuffer(target, buffer)
    if (index < 0) return
    const columns = attr.itemSize === 16 ? 4 : 1
    for (let j = 0; j < columns; j++) {
      gl.enableVertexAttribArray(index + j)
      gl.vertexAttribPointer(
        index + j,
        attr.itemSize / columns,
        gl.FLOAT,
        false,
        attr.itemSize * 4,
        j * 16,
      )
      if (dynamic) gl.vertexAttribDivisor(index + j, 1)
    }
  }
  return {
    geometry(obj: Drawable, appearance = false) {
      const g = obj.geometry
      let vao = arrays.get(obj)
      if (!vao) {
        vao = gl.createVertexArray()!
        arrays.set(obj, vao)
        gl.bindVertexArray(vao)
        if (g.index) bind(g.index, -1)
        for (const [i, name] of ['position', 'normal', 'color', 'uv'].entries()) {
          if (g.attributes[name]) bind(g.attributes[name] as T.BufferAttribute, i)
        }
        if (obj instanceof T.InstancedMesh) {
          bind(obj.instanceMatrix, 4, true)
          if (obj.instanceColor) bind(obj.instanceColor, 8, true)
        }
      } else {
        gl.bindVertexArray(vao)
        const coords = g.attributes.position as T.BufferAttribute
        if (coords.version && buffers.has(coords) && obj.userData.uploadedVersion !== coords.version) {
          gl.bindBuffer(gl.ARRAY_BUFFER, buffers.get(coords)!)
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, coords.array)
          obj.userData.uploadedVersion = coords.version
        }
        if (obj instanceof T.InstancedMesh) {
          for (const attr of [obj.instanceMatrix, obj.instanceColor]) {
            if (!attr || !attr.version) continue
            gl.bindBuffer(gl.ARRAY_BUFFER, buffers.get(attr)!)
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, attr.array)
          }
        }
      }
      if (appearance && !styled.has(obj)) {
        bind(g.attributes.cabinWork as T.BufferAttribute, 9)
        styled.add(obj)
      }
      // Generic attribute constants are context state, not VAO state.
      if (!g.attributes.color) gl.vertexAttrib3f(2, 1, 1, 1)
      if (obj instanceof T.InstancedMesh && !obj.instanceColor) gl.vertexAttrib3f(8, 1, 1, 1)
    },
    texture(map: T.Texture) {
      if (maps.has(map)) {
        gl.bindTexture(gl.TEXTURE_2D, maps.get(map)!)
        return
      }
      const texture = gl.createTexture()!
      maps.set(map, texture)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1)
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.SRGB8_ALPHA8,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        map.image as HTMLCanvasElement,
      )
      gl.generateMipmap(gl.TEXTURE_2D)
      if (map.userData.coat || map.userData.trilinear)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      const ext = gl.getExtension('EXT_texture_filter_anisotropic')
      if (ext)
        gl.texParameterf(
          gl.TEXTURE_2D,
          ext.TEXTURE_MAX_ANISOTROPY_EXT,
          Math.min(map.anisotropy, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
        )
    },
    dispose() {
      arrays.forEach((vao) => gl.deleteVertexArray(vao))
      buffers.forEach((buffer) => gl.deleteBuffer(buffer))
      maps.forEach((map) => gl.deleteTexture(map))
    },
  }
}

export function createDraw(gl: WebGL2RenderingContext) {
  const rooms = new Map<T.Scene, ReturnType<typeof storage>>()
  const shaders = new Map<string, ReturnType<typeof compile>>()
  const upholstery = upholsteryBindings(gl)
  let hides: WebGLTexture | undefined
  let styledProgram: ReturnType<typeof compile> | undefined
  let styledId = ''
  const rejectedStyles = new Set<string>()
  const frustum = new T.Frustum(),
    direction = new T.Vector3()
  const objects: Drawable[] = []
  const solar = new T.Vector3()
  const right = new T.Vector3()
  const screen = new T.Vector3()
  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE)
  function render(scene: T.Scene, camera: T.PerspectiveCamera, ratio: number,
    include?: (node: T.Object3D) => boolean, matricesReady = false) {
    if (!rooms.has(scene)) rooms.set(scene, storage(gl))
    const gpu = rooms.get(scene)!
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.depthMask(true)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    if (!matricesReady) scene.updateMatrixWorld()
    const pass = scene.userData.flyby
    if(pass) solar.copy(pass.direction).transformDirection(scene.matrixWorld)
    if(pass) right.set(1,0,0).transformDirection(scene.matrixWorld)
    if(pass) screen.set(0,.32,-1).transformDirection(scene.matrixWorld)
    frustum.setFromProjectionMatrix(camera.projectionMatrix)
    let sun!: T.DirectionalLight, hemi!: T.HemisphereLight, lamp: T.PointLight | undefined
    objects.length = 0
    scene.traverseVisible((obj) => {
      if (obj instanceof T.Mesh || obj instanceof T.Points) {
        if ((!include || include(obj)) && (!obj.frustumCulled || frustum.intersectsObject(obj))) objects.push(obj)
      } else if (obj instanceof T.DirectionalLight) sun = obj
      else if (obj instanceof T.HemisphereLight) hemi = obj
      else if (obj instanceof T.PointLight) lamp = obj
    })
    objects.sort((a, b) => a.renderOrder - b.renderOrder)
    const frame = scene.userData.cabinAppearance as Frame | undefined
    const appearance = frame?.appearance
    if (appearance && objects.some(obj => obj.userData.upholsteryZone !== undefined)) {
      const { materials, selection } = appearance
      if (styledId !== selection.id) {
        if (styledProgram) gl.deleteProgram(styledProgram.program)
        styledProgram = undefined
        styledId = selection.id
        if (!rejectedStyles.has(styledId)) {
          try {
            const sources = materials.upholsteryProgram(vertex, fragment, styledId)
            hides ??= materials.bakeHides(gl, 256)
            styledProgram = compile(gl, sources.vertex, sources.fragment)
          } catch (error) {
            rejectedStyles.add(styledId)
            console.warn('Using original Cadillac upholstery', error)
          }
        }
      }
      if (!styledProgram) appearance.fail(styledId)
    }
    let active: WebGLProgram | undefined
    for (const obj of objects) {
      if (obj.userData.drawPassengers) {
        obj.userData.drawPassengers(gl, obj.matrixWorld.elements, camera.projectionMatrix.elements, pass && {
          solar: solar.toArray(), solarColor: pass.color.toArray(), cabin: pass.cabin.toArray(), dim: pass.dim,
          screenL: pass.screen.toArray(), screenR: pass.screenRight.toArray(), screenDir: screen.toArray(), rightDir: right.toArray(),
          rim: scene.userData.rim,
        } || {})
        active = undefined
        continue
      }
      const mat = obj.material as Surface
      const custom = mat instanceof T.ShaderMaterial
      if (
        !custom &&
        !(
          mat instanceof T.MeshPhongMaterial ||
          mat instanceof T.MeshBasicMaterial ||
          mat instanceof T.PointsMaterial
        )
      )
        throw Error('Unsupported room surface')
      const styled = appearance && styledProgram && styledId === appearance.selection.id &&
        obj.userData.upholsteryZone !== undefined ? appearance : undefined
      const fs = custom ? mat.fragmentShader : fragment
      if (!styled && !shaders.has(fs)) shaders.set(fs, compile(gl, custom ? mat.vertexShader : vertex, fs))
      const { program, u } = styled ? styledProgram! : shaders.get(fs)!
      if (program !== active) {
        active = program
        gl.useProgram(program)
        gl.uniformMatrix4fv(u.projectionMatrix, false, camera.projectionMatrix.elements)
        if (u.rimLight) {
          const rim = scene.userData.rim
          gl.uniform2f(u.rimLight, rim ? rim.intensity * .012 : 0, rim ? rim.saturation * .01 : 0)
        }
        if (u.cabinLight) {
          if (pass) {
            gl.uniform3f(u.cabinLight,pass.cabin.x,pass.cabin.y,pass.cabin.z)
            gl.uniform3f(u.cabinRight,right.x,right.y,right.z)
          } else gl.uniform3f(u.cabinLight,0,0,0)
        }
        if (u.cinemaDim) {
          gl.uniform1f(u.cinemaDim,pass?.dim ?? 0)
          if (pass) {
            gl.uniform3f(u.screenLight,pass.screen.r,pass.screen.g,pass.screen.b)
            gl.uniform3f(u.screenRight,pass.screenRight.r,pass.screenRight.g,pass.screenRight.b)
            if (u.halo) {
              gl.uniform1f(u.halo,pass.halo)
              gl.uniform3f(u.lowerLeft,pass.lowerLeft.r,pass.lowerLeft.g,pass.lowerLeft.b)
              gl.uniform3f(u.lowerRight,pass.lowerRight.r,pass.lowerRight.g,pass.lowerRight.b)
            }
            if (u.screenDir) gl.uniform3f(u.screenDir,screen.x,screen.y,screen.z)
          }
        }
        if (u.solarColor) {
          if (pass) {
            gl.uniform3f(u.solarColor,pass.color.r,pass.color.g,pass.color.b)
            gl.uniform3f(u.solarDir,solar.x,solar.y,solar.z)
            if(u.worldSun) gl.uniform3f(u.worldSun,pass.direction.x,pass.direction.y,pass.direction.z)
          } else gl.uniform3f(u.solarColor,0,0,0)
        }
        if (!custom) {
          function color(loc: WebGLUniformLocation, c: T.Color, k = 1) {
            gl.uniform3f(loc, c.r * k, c.g * k, c.b * k)
          }
          color(u.skyLight, hemi.color, hemi.intensity)
          color(u.groundLight, hemi.groundColor, hemi.intensity)
          color(u.sun, sun.color, sun.intensity)
          direction.copy(sun.position).normalize()
          gl.uniform3f(u.sunDir, direction.x, direction.y, direction.z)
          gl.uniform1f(u.radius, lamp?.distance ?? 0)
          if (lamp) {
            color(u.spill, lamp.color, lamp.intensity)
            gl.uniform3f(u.lamp, lamp.position.x, lamp.position.y, lamp.position.z)
          }
          const fog = scene.fog
          if (fog) color(u.fog, fog.color)
          gl.uniform1f(u.density, fog instanceof T.FogExp2 ? fog.density : 0)
          if (styled) upholstery.shared(u, frame!, styled.selection, hides!)
        }
      }
      gl.uniformMatrix4fv(u.modelViewMatrix, false, obj.matrixWorld.elements)
      const rig = obj.parent?.userData
      const life = rig?.life
      if (u.settle && (custom || mat.userData.finish === 12))
        gl.uniform4f(u.settle, life ? life.sink + 2.26 * life.cinema : 0, life?.sway || 0, life?.wiggle || 0, life?.lift || 0)
      if (u.limbs && (custom || mat.userData.finish === 12))
        gl.uniform4f(u.limbs, life?.breath || 0, life?.rest || 0, life?.tail || 0, rig?.tail ? 1 : 0)
      if (u.expression && (custom || mat.userData.finish === 9 || mat.userData.finish === 10)) {
        if (u.gaze) gl.uniform1f(u.gaze, life?.gaze || 0)
        gl.uniform4f(u.expression, life?.left || 0, life?.right || 0, life?.blink || 0, life?.quiver || 0)
        if (rig?.face) {
          gl.uniform4fv(u.eyesAt, rig.face.eyes)
          gl.uniform4fv(u.earAt, rig.face.ears)
        } else gl.uniform4f(u.eyesAt, 0, 0, 0, 0)
      }
      const head = obj.parent?.userData.head as T.Group | undefined
      if (head && u.neckAngle) {
        const back = obj.parent!.rotation.y
        gl.uniform3f(u.neckAngle, head.rotation.x, head.rotation.y - back, head.rotation.z)
        const sign = back === 0 ? 1 : -1
        gl.uniform3f(u.neckOffset, sign * head.position.x, head.position.y, sign * head.position.z)
      }
      if (u.seat && (custom || mat.userData.finish === 12)) {
        const row = rig?.row ?? 0
        const rider = row >= 2
        if (u.seatRow) gl.uniform1f(u.seatRow, row)
        gl.uniform2f(u.seat, rider ? 0 : mat.userData.steer || 0, rider ? 0 : mat.userData.turn || 0)
      }
      if (u.roadEye && custom) {
        const eye = mat.uniforms.roadEye.value
        gl.uniform2f(u.roadEye, eye.x, eye.y)
      }
      if (custom) {
        gl.uniform1f(u.time, mat.uniforms.time.value)
        gl.uniform1i(u.eco, +mat.uniforms.eco.value)
        if (u.plate) gpu.texture(mat.uniforms.plate.value)
        if (u.kind) gl.uniform1f(u.kind, mat.uniforms.kind.value)
        if (u.seed) gl.uniform1f(u.seed, mat.uniforms.seed.value)
        if (u.ringCentre) {
          const center = mat.uniforms.ringCentre.value
          gl.uniform3f(u.ringCentre,center.x,center.y,center.z)
        }
        if (u.mirrorPose) {
          gl.uniformMatrix4fv(u.mirrorPose, false, mat.uniforms.mirrorPose.value.elements)
          if (u.mirrorLens) gl.uniformMatrix4fv(u.mirrorLens, false, mat.uniforms.mirrorLens.value.elements)
          if (u.eyePart) gl.uniform1f(u.eyePart, mat.uniforms.eyePart.value)
        }
        if (u.drop) gl.uniform1f(u.drop, mat.uniforms.drop.value)
        if (u.brightness) gl.uniform1f(u.brightness, mat.uniforms.brightness.value)
        if (u.atmosphere) gl.uniform1f(u.atmosphere, mat.uniforms.atmosphere.value)
        if (u.bend) gl.uniform1f(u.bend, mat.uniforms.bend.value)
        if (u.aspect) gl.uniform1f(u.aspect, camera.aspect)
      } else {
        gl.uniform1f(u.acid, mat.userData.acid ?? -1)
        gl.uniform1f(u.finish, mat.userData.finish || 0)
        gl.uniform1i(u.particles, +(obj instanceof T.Points))
        const c = mat.color
        if (styled) upholstery.surface(u, styled.selection, obj.userData.upholsteryZone, c)
        else {
          gl.uniform3f(u.diffuse, c.r, c.g, c.b)
          gl.uniform1f(u.gloss, mat instanceof T.MeshPhongMaterial ? mat.shininess : 0)
        }
        gl.uniform1f(u.alpha, mat.opacity)
        gl.uniform1f(u.size, mat instanceof T.PointsMaterial ? mat.size * ratio : 1)
        gl.uniform1i(u.instanced, +(obj instanceof T.InstancedMesh))
        gl.uniform1i(u.textured, +!!mat.map)
        if (mat.map) {
          gpu.texture(mat.map)
          gl.uniform2f(u.repeatUV, mat.map.repeat.x, mat.map.repeat.y)
        }
        gl.uniformMatrix3fv(
          u.normalMatrix,
          false,
          obj.normalMatrix.getNormalMatrix(obj.matrixWorld).elements,
        )
      }
      if (mat.side === T.DoubleSide) gl.disable(gl.CULL_FACE)
      else gl.enable(gl.CULL_FACE)
      if (mat.transparent) {
        gl.enable(gl.BLEND)
        gl.blendFuncSeparate(
          gl.SRC_ALPHA,
          mat.blending === T.AdditiveBlending ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA,
          gl.ONE, gl.ONE_MINUS_SRC_ALPHA,
        )
      } else gl.disable(gl.BLEND)
      gl.depthMask(mat.depthWrite)
      gpu.geometry(obj, !!styled)
      const g = obj.geometry
      const count = Math.min(g.drawRange.count, g.index?.count ?? g.attributes.position.count)
      const type = g.index?.array instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT
      if (obj instanceof T.InstancedMesh) {
        if (g.index) gl.drawElementsInstanced(gl.TRIANGLES, count, type, 0, obj.count)
        else gl.drawArraysInstanced(gl.TRIANGLES, 0, count, obj.count)
      } else if (g.index) gl.drawElements(gl.TRIANGLES, count, type, 0)
      else gl.drawArrays(obj instanceof T.Points ? gl.POINTS : gl.TRIANGLES, 0, count)
    }
    objects.length = 0
  }
  return {
    render,
    dispose() {
      gl.bindVertexArray(null)
      gl.useProgram(null)
      rooms.forEach((room) => room.dispose())
      if (hides) gl.deleteTexture(hides)
      if (styledProgram) gl.deleteProgram(styledProgram.program)
      shaders.forEach(({ program }) => gl.deleteProgram(program))
      rooms.clear()
      shaders.clear()
    },
  }
}
