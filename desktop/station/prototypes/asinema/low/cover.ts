import * as T from 'three'

// While a film plays, its player is a web page that lies on top of the picture. What is under it nobody can see.
// Every pass leaves that part out: passes that look at depth find something right in front of the eye there, and
// passes over the whole page are drawn as a frame with a hole in it.
export class Cover{
  on=false
  // How often the hole has to be wiped still: every picture that is handed on exists twice.
  private wipes=0
  private key=''
  private corners=new Float32Array(8*3)
  private at=new T.BufferAttribute(this.corners,3)
  private uv=new T.BufferAttribute(new Float32Array(8*2),2)
  readonly frame=new T.BufferGeometry()
  private hole=new T.BufferGeometry()
  private front=new T.Scene()
  // For a target with several samples per point: goes into the scene itself, because every render() there costs a whole resolve.
  readonly lid:T.Mesh
  private blank=new T.Scene()
  private camera=new T.Camera()
  constructor(){
    this.frame.setAttribute('position',this.at);this.frame.setAttribute('uv',this.uv)
    // Four strips between the edge of the picture (0 to 3) and the hole (4 to 7).
    this.frame.setIndex([0,1,2,3].flatMap(i=>{const j=(i+1)%4;return [i,j,j+4,i,j+4,i+4]}))
    this.hole.setAttribute('position',this.at);this.hole.setIndex([4,5,6,4,6,7])
    const add=(scene:T.Scene,z:string,colour:string,rest:T.ShaderMaterialParameters)=>{
      const m=new T.Mesh(this.hole,new T.ShaderMaterial({side:T.DoubleSide,blending:T.NoBlending,vertexShader:`void main(){gl_Position=vec4(position.xy,${z},1.);}`,fragmentShader:`void main(){gl_FragColor=vec4(${colour});}`,...rest}))
      m.frustumCulled=false;scene.add(m);return m
    }
    this.lid=add(this.front,'-1.','0.,0.,0.,1.',{depthFunc:T.AlwaysDepth}).clone();this.lid.renderOrder=-1e9;this.lid.matrixAutoUpdate=false
    add(this.blank,'0.','0.,0.,0.,-1.',{depthTest:false,depthWrite:false})
  }
  // corners: the player in the picture, counter-clockwise from the lower left, from -1 to 1. margin: how much of its rim is still drawn, in points of the picture.
  set(corners:readonly (readonly number[])[]|null,w=1,h=1,margin=0){
    const key=corners?corners.flat().map(v=>v.toFixed(5)).join()+[w,h,margin].join():''
    if(key===this.key)return
    this.key=key;this.on=false
    if(!corners)return
    const cx=corners.reduce((a,c)=>a+c[0],0)/4,cy=corners.reduce((a,c)=>a+c[1],0)/4
    const wide=Math.min(...corners.map(c=>Math.abs(c[0]-cx)))*w/2,high=Math.min(...corners.map(c=>Math.abs(c[1]-cy)))*h/2,k=1-margin/Math.min(wide,high)
    // Too small to be worth it, or not wholly in the picture.
    if(!(k>.5)||corners.some(c=>Math.abs(c[0])>1||Math.abs(c[1])>1))return
    ;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([x,y],i)=>{
      const a=cx+(corners[i][0]-cx)*k,b=cy+(corners[i][1]-cy)*k
      this.at.setXYZ(i,x,y,0);this.uv.setXY(i,x*.5+.5,y*.5+.5);this.at.setXYZ(i+4,a,b,0);this.uv.setXY(i+4,a*.5+.5,b*.5+.5)
    })
    this.at.needsUpdate=this.uv.needsUpdate=true;this.on=true;this.wipes=2
  }
  // Into the target that is bound now: something black right in front of the eye.
  block(gl:T.WebGLRenderer){if(this.on)gl.render(this.front,this.camera)}
  // Old pictures of what is hidden must not come back later: mark them as never seen.
  wipe(gl:T.WebGLRenderer){if(this.on&&this.wipes>0)gl.render(this.blank,this.camera)}
  done(){if(this.on&&this.wipes>0)this.wipes--}
  prepare(gl:T.WebGLRenderer){
    // A shader for a target differs from one for the canvas.
    const before=gl.getRenderTarget(),target=new T.WebGLRenderTarget(1,1);gl.setRenderTarget(target)
    const jobs=[this.front,this.blank].map(s=>gl.compileAsync(s,this.camera));gl.setRenderTarget(before);target.dispose()
    return Promise.all(jobs)
  }
}
