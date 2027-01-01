import * as T from 'three'

// The sun's own view of the little moon, or of the part round the seats: whatever it cannot see is in shadow.
// Drawn again only when the sun has moved by a twentieth of a degree.
export class Sunshade{
  target:T.WebGLRenderTarget
  readonly matrix=new T.Matrix4()
  scene=new T.Scene()
  private camera=new T.OrthographicCamera(-1,1,1,-1,1,80)
  private last=new T.Vector3()
  private plain=new T.RawShaderMaterial({glslVersion:T.GLSL3,colorWrite:false,side:T.FrontSide,vertexShader:'precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;void main(){}'})
  constructor(readonly size:number,private middle:T.Vector3,private reach:number,private deep=reach){
    this.target=Sunshade.map(size)
  }
  static map(size:number){
    // Only the depth counts. The colour that has to come with it is as small as it can be: in four channels it took 67 MB a map.
    const target=new T.WebGLRenderTarget(size,size,{format:T.RedFormat,generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
    const d=new T.DepthTexture(size,size,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter
    target.depthTexture=d
    return target
  }
  add(g:T.BufferGeometry,scene=this.scene){const m=new T.Mesh(g,this.plain);m.frustumCulled=false;scene.add(m)}
  again(){this.last.set(0,0,0)}
  draw(gl:T.WebGLRenderer,sun:T.Vector3){
    if(this.last.angleTo(sun)<.0009&&this.last.lengthSq())return false
    this.aim(sun);this.matrix.copy(this.next)
    const before=gl.getRenderTarget(),auto=gl.autoClear
    gl.autoClear=true;gl.setRenderTarget(this.target);gl.render(this.scene,this.camera);gl.setRenderTarget(before);gl.autoClear=auto
    return true
  }
  private next=new T.Matrix4()
  private aim(sun:T.Vector3){
    this.last.copy(sun)
    const c=this.camera,r=this.reach
    c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=2*this.deep+2;c.updateProjectionMatrix()
    c.up.set(0,0,1);if(Math.abs(sun.z)>.9)c.up.set(1,0,0)
    c.position.copy(this.middle).addScaledVector(sun,this.deep+1);c.lookAt(this.middle);c.updateMatrixWorld()
    this.next.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
  }
  // The same in some steps, one for every picture, on a spare map: a whole map is millions of triangles, and all of them in
  // one picture gave a little jolt every time. Gives back the map that is free again once the new one is complete.
  private steps:T.Object3D[][]=[]
  get busy(){return this.steps.length>0}
  begin(sun:T.Vector3,weight:(o:T.Object3D)=>number,count:number){
    this.aim(sun)
    const all=this.scene.children.filter(o=>o.visible),total=all.reduce((n,o)=>n+weight(o),0)
    this.steps=[[]];let n=0
    for(const o of all){if(n>total/count*this.steps.length&&this.steps.length<count)this.steps.push([]);this.steps[this.steps.length-1].push(o);n+=weight(o);o.visible=false}
    this.fresh=true
  }
  private fresh=false
  step(gl:T.WebGLRenderer,spare:T.WebGLRenderTarget){
    const part=this.steps.shift()!,before=gl.getRenderTarget(),auto=gl.autoClear
    for(const o of part)o.visible=true
    gl.autoClear=this.fresh;this.fresh=false;gl.setRenderTarget(spare);gl.render(this.scene,this.camera);gl.setRenderTarget(before);gl.autoClear=auto
    for(const o of part)o.visible=false
    if(this.steps.length)return null
    const old=this.target;this.target=spare;this.matrix.copy(this.next);return old
  }
  stop(){this.steps=[]}
}
