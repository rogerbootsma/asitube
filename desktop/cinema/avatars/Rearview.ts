import * as T from 'three'
import { mesh } from '../stage'
import { facePose, seatedPose } from './Seated'

// Project the live head from a fixed rearward view onto the Eldorado glass.
// The mirror sees the driver through the same shared vertex buffers and maps.
// A change of viewing height shifts the reflection. Panning in place doesn't.
export function rearview(cabin: T.Scene, head: T.Group) {
  const reflection = new T.Group()
  reflection.name = head.name + '-rearview'
  reflection.position.set(-.001, 1.189, -.416)
  reflection.userData.face = head.userData.face
  reflection.visible = false
  cabin.add(reflection)
  const mirrorPose = new T.Matrix4()
  const fromGlass = new T.Matrix4()
  const lens = new T.Matrix4()
  const yaw = .68
  const s = Math.sin(yaw), c = Math.cos(yaw)
  // Align the glass for each driver's two seat heights. Independent turns
  // and nods still move the reflection across the glass.
  const aim = .118 + (head.userData.face.eyes[1] - .065) * .19
  const projection = `
    uniform mat4 mirrorPose;
    // Compress the reflected depth into the gap above the metal backing.
    // Skin, eyes, whiskers and fur must all use the same depth mapping.
    vec4 projectGlass(vec3 p,out vec2 glass){
      glass=p.xy*1.68/(1.87+p.z);
      return projectionMatrix*modelViewMatrix*vec4(glass,.014*(.62-p.z),1.);
    }
  `
  const aperture = `
    vec2 d=abs(glass)-vec2(.102-.22*glass.y,.0115);
    if(length(max(d,vec2(0.)))>.010)discard;
  `
  const backing = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, eco: { value: false } },
    vertexShader: `
      varying vec2 glass;
      void main(){
        glass=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 glass;
      void main(){
        ${aperture}
        float horizon=1.-smoothstep(.0,.034,abs(glass.y+.018));
        gl_FragColor=vec4(mix(vec3(.026,.05,.106),vec3(.155,.205,.28),horizon),1.);
      }`,
  })
  mesh(reflection, new T.PlaneGeometry(.236,.044), backing, 0,0,-.003).renderOrder = 12
  for (const part of head.children) {
    if (part instanceof T.InstancedMesh) {
      // Reuse the live hair guides, jaw motion, strand colors and ECO draw
      // range. Only the ribbon orientation changes for the reflected view.
      const source = part.material as T.ShaderMaterial
      const groom = new T.ShaderMaterial({
        side: T.DoubleSide,
        uniforms: { ...source.uniforms, mirrorPose: { value: mirrorPose } },
        vertexShader: `#define REARVIEW
          ${projection}
          ${source.vertexShader}`,
        fragmentShader: `
          varying vec2 glass;
          varying vec3 hair;
          void main(){
            ${aperture}
            gl_FragColor=vec4(.94*hair+vec3(.015,.028,.05),1.);
          }`,
      })
      const fur = new T.InstancedMesh(part.geometry, groom, 0)
      fur.instanceMatrix = part.instanceMatrix
      fur.instanceColor = part.instanceColor
      fur.count = part.count
      fur.frustumCulled = false
      fur.renderOrder = 14
      reflection.add(fur)
      continue
    }
    if (!(part instanceof T.Mesh) || !part.material.map) continue
    const material = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: {
        time: { value: 0 }, eco: { value: false }, plate: { value: part.material.map },
        mirrorPose: { value: mirrorPose }, eyePart: { value: +(part.material.userData.finish === 10) },
      },
      vertexShader: `
        ${seatedPose}
        ${facePose}
        attribute vec2 uv;
        attribute vec3 normal;
        ${projection}
        uniform float eyePart;
        varying vec2 uvFace, glass;
        varying vec3 faceNormal;
        void main(){
          vec3 q=animateFace(position,eyePart);
          vec3 p=(mirrorPose*vec4(q,1.)).xyz;
          uvFace=uv;
          faceNormal=mat3(mirrorPose)*normal;
          gl_Position=projectGlass(p,glass);
        }`,
      fragmentShader: `
        varying vec2 uvFace,glass;
        varying vec3 faceNormal;
        uniform sampler2D plate;
        uniform vec3 screenLight,screenRight;
        uniform float cinemaDim;
        uniform float eyePart;
        void main(){
          ${aperture}
          vec3 n=normalize(faceNormal);
          float light=.74+.48*max(0.,dot(n,normalize(vec3(.4,.6,-.7))));
          vec3 tint=pow(texture2D(plate,uvFace).rgb,vec3(.4545))*light;
          float shine=pow(max(0.,dot(n,normalize(vec3(.19,.28,-1.)))),48.);
          tint+=eyePart*(.68*shine+.045);
          vec3 glow=mix(screenLight,screenRight,.32);
          tint*=vec3(1.-.44*cinemaDim)+glow*cinemaDim*.55;
          tint+=eyePart*glow*cinemaDim*.06;
          gl_FragColor=vec4(tint*.94+vec3(.015,.028,.05),1.);
        }`,
    })
    mesh(reflection, part.geometry, material).renderOrder = 13
  }
  return (visible = head.visible) => {
    reflection.visible = visible
    if (!visible) return
    reflection.userData.life = head.userData.life
    const recline = head.userData.recline * .147 + (head.name === 'dog' ? .021*head.userData.life.cinema : 0)
    const tilt = aim - recline - Math.atan2(-cabin.position.y - 1.195, 1.681)
    const u = Math.sin(tilt), v = Math.cos(tilt)
    // Positive Z points out of the glass towards the seat. The image
    // reverses left and right compared with a rear-facing camera.
    lens.set(c,0,s,0, s*u,v,-c*u,0, -s*v,u,c*v,0, 0,0,0,1)
    const m = reflection.position
    fromGlass.makeTranslation(-m.x,-m.y,-m.z)
    head.updateMatrix()
    head.parent!.updateMatrix()
    mirrorPose.copy(lens).multiply(fromGlass).multiply(head.parent!.matrix).multiply(head.matrix)
  }
}
