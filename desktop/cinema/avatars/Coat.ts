import { rimLight } from '../shaders/rim'
import { facePose, seatedPose } from './Seated'
import * as T from 'three'

// One static instanced mesh per coat. Each parent guide carries the rest pose,
// bend, tip, source normal, jaw weight and sampled hair colour. Daughters grow
// in the shader. Vary width in view space so a strand never turns edge-on.
export function coat(root: T.Group, packed: Uint8Array, body = false, neck = false) {
  const stride = neck ? 20 : 19,
    count = packed.length / stride,
    data = new DataView(packed.buffer, packed.byteOffset, packed.byteLength)
  const geometry = new T.BufferGeometry(),
    verts: number[] = [],
    indices: number[] = []
  for (let strand = 0; strand < 3; strand++) {
    const i = 6 * strand
    verts.push(
      -1,
      0,
      strand,
      1,
      0,
      strand,
      -1,
      0.49,
      strand,
      1,
      0.49,
      strand,
      -1,
      1,
      strand,
      1,
      1,
      strand,
    )
    indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2, i + 2, i + 3, i + 4, i + 3, i + 5, i + 4)
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geometry.setIndex(indices)
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { time: { value: 0 }, eco: { value: false }, drop: { value: 0 }, bend: { value: 1 } },
    vertexShader: `
    ${seatedPose}
    ${facePose}
    attribute mat4 instanceMatrix;
    attribute vec3 instanceColor;
    uniform float drop, bend;
    uniform bool eco;
    varying vec3 hair;
    uniform vec3 solarColor,solarDir;
    uniform vec3 cabinLight,cabinRight;
    uniform vec3 screenLight,screenRight,screenDir;
    uniform float cinemaDim;
    ${rimLight}
    #ifdef REARVIEW
    varying vec2 glass;
    #endif
    void main(){
      vec4 root=instanceMatrix[0],mid=instanceMatrix[1],tip=instanceMatrix[2],axis=instanceMatrix[3];
      float t=position.y;
      float child=position.z;
      float noise=fract(float(gl_InstanceID)*.618034+child*.412);
      vec3 n=axis.xyz;
      vec3 strand=tip.xyz;
      vec3 tang=normalize(strand+vec3(.0001));
      vec3 bitan=normalize(cross(tang,n)+vec3(.0001));
      float side=child==1.?1.:child==2.?-1.:0.;
      float thin=mid.w;
      // Trade the two daughter fibres for a smoother six-segment whisker.
      if(thin>0.){if(!eco)t=(child+t)/3.;side=0.;noise=.5;}
      float shortHair=smoothstep(.03,.18,length(strand));
      float loft=(.62+.21*noise)*(child==1.?.75:1.);
      float bulge=smoothstep(.35,.76,abs(root.x));
      vec3 off=bitan*side*(.005+.019*noise)*(.71+.55*t);
      float a=drop*.165*root.w;
      vec3 start=root.xyz;
      vec2 pivot=vec2(-.32,.03);
      start.yz=pivot+mat2(cos(a),sin(a),-sin(a),cos(a))*(start.yz-pivot);
      vec3 control=mid.xyz*1.72-.36*strand+n*(.007+.04*bulge*shortHair);
      if(thin>0.)control=mid.xyz*2.15-.93*strand;
      vec3 d=mix(control,strand-control,t);
      vec3 p=start+(mix(control,strand,t)*t+control*t*(1.-t))*mix((loft-.16*abs(side)*noise)*bend,1.,thin)+off;
      if(axis.w>0.){
        p=drive(p,root.w,tip.w);
        if(tip.w>0.){
          n=turnNeck(n,tip.w);
          d=turnNeck(d,tip.w);
        }
      }
      else {
        p=animateFace(p,0.);
        p.y+=thin*t*t*expression.w*.083;
      }
      #ifdef REARVIEW
      mat4 pose=mirrorPose;
      #else
      mat4 pose=modelViewMatrix;
      #endif
      vec3 view=(pose*vec4(p,1.)).xyz;
      vec3 tangent=mat3(pose)*d;
      #ifdef REARVIEW
      view.z+=1.87;
      #endif
      vec2 perp=normalize(cross(view,tangent).xy+vec2(.000001));
      float width=mix((eco?.007:.0036)*(.60+.54*noise)*(.55+.55*shortHair),.0019,thin);
      width*=mix(1.,1.95+.47*tip.w,axis.w)*length(pose[0].xyz)*(1.-mix(.98,.68,thin)*t)*position.x;
      #ifdef REARVIEW
      // The glass is only a few dozen pixels high. Preserve fine guard
      // hairs and pale whiskers at that scale without changing the groom.
      view.xy+=perp*width*mix(1.7,2.4,thin);
      gl_Position=projectGlass(view-vec3(0.,0.,1.87),glass);
      #else
      view.xy+=perp*width;
      gl_Position=projectionMatrix*vec4(view,1.);
      #endif
      vec3 N=normalize(mat3(pose)*n);
      #ifdef REARVIEW
      N.z=-N.z;
      view.z=-view.z;
      #endif
      float rim=pow(1.-min(1.,abs(dot(normalize(view),N))),3.);
      float light=.64+.24*dot(N,normalize(vec3(-.5,.9,.42)));
      vec3 fibre=mix(instanceColor,vec3(.97,.89,.76),thin*.88);
      hair=fibre*(light+.16*noise+.13*t)+rim*(.09+.11*t)*vec3(.73,.82,1.);
      // Soft anisotropic sheen along each guide, strongest near the tips.
      vec3 strandDir=normalize(tangent+vec3(.00001));
      vec3 halfVector=normalize(normalize(vec3(-.5,.9,.42))-normalize(view));
      float along=dot(strandDir,halfVector);
      hair+=fibre*(.055+.085*t)*pow(max(0.,1.-along*along),7.)*(1.-thin);
      #ifndef REARVIEW
      if(cabinLight.z>0.){
        float side=smoothstep(-.56,.56,dot(view,cabinRight));
        float glint=mix(cabinLight.x,cabinLight.y,side);
        hair*=vec3(.865,.9,.95);
        hair+=glint*rim*vec3(.07,.1,.15);
      }
      float scatter=smoothstep(-.22,.91,dot(N,solarDir));
      hair+=solarColor*scatter*(.42*fibre+.48*rim*(.42+t));
      #endif
      if(cinemaDim>.001){
        #ifdef REARVIEW
        float sideLight=.32;
        float wrap=smoothstep(-.38,.8,dot(N,vec3(.39,.42,.81)));
        #else
        float sideLight=smoothstep(-1.,1.,1.35*dot(view,cabinRight)+.38*dot(N,cabinRight));
        float wrap=smoothstep(-.42,.84,dot(N,screenDir));
        #endif
        vec3 glow=mix(screenLight,screenRight,sideLight);
        hair*=1.-.55*cinemaDim;
        hair+=glow*cinemaDim*(fibre*(.23+.40*wrap)+(.16+.27*t)*rim*(.46+.54*wrap)+.024);
      }
      if(rimLight.x>0.)hair+=rimColor(N,rim)*(.72+.56*t);
      if(axis.w==0.)hair*=.71+.29*smoothstep(-.85,-.22,root.y);
    }`,
    fragmentShader: `varying vec3 hair;
    void main(){gl_FragColor=vec4(hair,1.);}`,
  })
  const fur = new T.InstancedMesh(geometry, mat, count)
  fur.frustumCulled = false
  fur.instanceColor = new T.InstancedBufferAttribute(new Float32Array(count * 3), 3)
  const a = fur.instanceMatrix.array
  const factor = body
    ? 1
    : root.name.startsWith('gorilla')
      ? 0.24
      : root.name === 'dog'
        ? 1.02
        : root.name === 'monkey'
          ? 0.93
          : 1.0
  for (let i = 0; i < count; i++) {
    const k = i * stride,
      j = i * 16,
      flags = packed[k + 18],
      scale = flags > 127 ? 92 : 210
    for (let c = 0; c < 3; c++) {
      a[j + c] = data.getInt16(k + 2 * c, true) / (body ? 2000 : 1e4)
      a[j + c + 4] = data.getInt8(k + 6 + c) / scale
      a[j + c + 8] = data.getInt8(k + 9 + c) / scale
      a[j + c + 12] = data.getInt8(k + 12 + c) / 127
      fur.instanceColor.array[i * 3 + c] = (packed[k + 15 + c] * factor) / 255
    }
    a[j + 3] = (flags & 127) / 127
    a[j + 7] = flags >> 7
    a[j + 11] = neck ? packed[k + 19] / 255 : 0
    a[j + 15] = Number(body)
  }
  root.add(fur)
  return (open: number, eco: boolean) => {
    mat.uniforms.drop.value = open
    mat.uniforms.eco.value = eco
    geometry.setDrawRange(0, eco ? 12 : 36)
  }
}
