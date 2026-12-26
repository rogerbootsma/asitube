import * as T from 'three'

// The sun's own view of the little moon, or of the part round the seats: whatever it cannot see is in shadow.
// Drawn again only when the sun has moved by a twentieth of a degree.
export class Sunshade{
  readonly target:T.WebGLRenderTarget
  readonly matrix=new T.Matrix4()
  scene=new T.Scene()
  private camera=new T.OrthographicCamera(-1,1,1,-1,1,80)
  private last=new T.Vector3()
  private plain=new T.RawShaderMaterial({glslVersion:T.GLSL3,colorWrite:false,side:T.FrontSide,vertexShader:'precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;void main(){}'})
  constructor(readonly size:number,private middle:T.Vector3,private reach:number,private deep=reach){
    this.target=new T.WebGLRenderTarget(size,size,{generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
    const d=new T.DepthTexture(size,size,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter
    this.target.depthTexture=d
  }
  add(g:T.BufferGeometry,scene=this.scene){const m=new T.Mesh(g,this.plain);m.frustumCulled=false;scene.add(m)}
  again(){this.last.set(0,0,0)}
  draw(gl:T.WebGLRenderer,sun:T.Vector3){
    if(this.last.angleTo(sun)<.0009&&this.last.lengthSq())return false
    this.last.copy(sun)
    const c=this.camera,r=this.reach
    c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=2*this.deep+2;c.updateProjectionMatrix()
    c.up.set(0,0,1);if(Math.abs(sun.z)>.9)c.up.set(1,0,0)
    c.position.copy(this.middle).addScaledVector(sun,this.deep+1);c.lookAt(this.middle);c.updateMatrixWorld()
    this.matrix.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
    const before=gl.getRenderTarget(),auto=gl.autoClear
    gl.autoClear=true;gl.setRenderTarget(this.target);gl.render(this.scene,c);gl.setRenderTarget(before);gl.autoClear=auto
    return true
  }
}
