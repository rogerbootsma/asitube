import * as T from 'three'

// A library of sixteen sculpted clouds in one 3D texture, four by four.
// Each is built the way a cumulus grows: a wide shelf where air starts to
// condense, then rising heads of unequal age, each covered in smaller heads.
// The noise that follows only breaks up a shape that is already there.
// Building families of clouds from seeded ellipsoids, with bent noise and
// clefts of dry air, is an idea from Lovis Odin's Cloud Lab (MIT licence).
// This implementation is original.
//
// Units: a cloud spans -1 to 1 across and 0 to 1.25 up, so 32 cells per unit
// in every direction and no stretching.
export const side=64,tall=40
const across=4,most=240

function sculpt(){
  const data=new Float32Array(most*16*2*4),count=new Float32Array(16),crown=new Float32Array(16)
  let seed=30211
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const swing=(a:number)=>(rand()*2-1)*a
  for(let form=0;form<16;form++){
    let n=0
    const lump=(x:number,y:number,z:number,rx:number,ry:number,rz:number)=>{
      if(n>=most)return
      const i=(form*2*most+n)*4,j=i+most*4
      data.set([x,y,z,0],i);data.set([rx,ry,rz,0],j)
      n++
    }
    // One rising head: a body, then smaller heads over its upper side.
    const head=(x:number,y:number,z:number,r:number,bumps:number)=>{
      lump(x,y,z,r,r*(.90+rand()*.35),r)
      for(let k=0;k<bumps;k++){
        const a=rand()*6.283,up=-.25+rand()*1.2,flat=Math.sqrt(Math.max(0,1-Math.min(1,up)**2))
        const s=r*(.26+.36*rand()),out=r*(.74+.24*rand())
        lump(x+Math.cos(a)*flat*out,y+Math.min(1,up)*out*1.08,z+Math.sin(a)*flat*out,s,s*(.85+.3*rand()),s)
      }
    }
    if(form>=14){
      // Lens clouds: smooth plates that air stacks up as it waves over ridges.
      const plates=form===14?3:4,drift=.05+swing(.06)
      for(let k=0;k<plates;k++){
        const f=k/(plates-1),r=.84-.30*f+swing(.07)
        lump(drift*k+swing(.04),.22+.17*k,swing(.04),r,.115-.014*k,r*(.34+.06*k))
      }
    }else{
      // From small and flat to tall. The last two are falling apart.
      const old=form>=12,grown=old?.35:form/11
      const length=.56+rand()*.24,width=length*(.50+rand()*.38),turn=swing(.5)
      const shelf=5+Math.floor(rand()*5)
      for(let k=0;k<shelf;k++){
        const a=rand()*6.283,q=Math.sqrt(rand())*.8
        lump(Math.cos(a)*q*length+turn*Math.sin(a)*q*width,.06+rand()*.05,Math.sin(a)*q*width,.17+rand()*.20,.075+rand()*.06,.14+rand()*.15)
      }
      // One head leads. Around it stand others, younger or already sinking,
      // lower the further out they are, so the whole builds up like a hill.
      const heads=old?7:5+Math.floor(rand()*3+grown*5),peak=old?.13:.09+.33*grown+swing(.04)
      const leadX=swing(.40)*length,leadZ=swing(.40)*width
      for(let k=0;k<heads;k++){
        const a=rand()*6.283,q=k?.25+.75*Math.sqrt(rand()):0
        const x=k?leadX*(1-q)+Math.cos(a)*q*length*.86:leadX,z=k?leadZ*(1-q)+Math.sin(a)*q*width*.86:leadZ
        const age=k?(1-.72*q)*(.55+.55*rand()):1
        const r=(.165+.080*age+.110*grown*age)*(old?.62:.88+.3*rand()),top=peak*age
        const levels=1+Math.floor(top/(r*1.05))
        for(let m=0;m<=levels;m++){
          const f=m/levels
          // Heads are widest near their foot and lean a little with the wind.
          head(x+.12*top*f+swing(.05),.07+top*f,z+swing(.05),r*(1.30-.42*f+swing(.10)),m===levels?10:6)
        }
      }
      // Scraps around the rim.
      for(let k=0;k<(old?26:9);k++){
        const a=rand()*6.283,q=.85+rand()*.35,s=.028+rand()*.055
        lump(Math.cos(a)*q*length,.05+rand()*(old?.34:.13),Math.sin(a)*q*width,s*1.3,s*.8,s)
      }
    }
    // Keep every cloud inside its own box.
    let reach=.01
    for(let k=0;k<n;k++){const i=(form*2*most+k)*4,j=i+most*4;reach=Math.max(reach,Math.abs(data[i])+data[j],Math.abs(data[i+2])+data[j+2],(data[i+1]+data[j+1])/.92)}
    const fit=Math.min(form>=14?1:1.25,.86/reach)
    for(let k=0;k<n*4;k++){data[(form*2*most)*4+k]*=fit;data[(form*2*most+most)*4+k]*=fit}
    count[form]=n
    // How high it reaches, in its own units, with room for the noise.
    for(let k=0;k<n;k++){const i=(form*2*most+k)*4,j=i+most*4;crown[form]=Math.max(crown[form],data[i+1]+data[j+1])}
    crown[form]=Math.min(1,crown[form]+.07)
  }
  const t=new T.DataTexture(data,most,32,T.RGBAFormat,T.FloatType)
  t.needsUpdate=true
  return {t,count,crown}
}

const shader=`precision highp float;precision highp int;precision highp sampler3D;
in vec2 st;out vec4 color;
uniform sampler2D lumps;uniform sampler3D puff;uniform float layer,count[16];
vec2 n3(vec3 p){return textureLod(puff,p,0.).rg-.5;}
void main(){
  vec2 cell=floor(st*4.);int form=int(cell.x+4.*cell.y);
  vec2 q=fract(st*4.)*2.-1.;
  vec3 p=vec3(q.x,layer*1.25,q.y);
  bool lens=form>=14;
  vec3 seat=vec3(cell*3.17,float(form)*1.73);
  // Bent noise: each layer moves the place where the next one is read.
  vec2 a=n3(p*.23+seat*.37),b=n3(p*.31+seat*.61+.5);
  vec3 bend=vec3(a.x,b.x*.7,a.y+b.y*.5);
  vec2 c=n3(p*.47+bend*.16+seat),e=n3(p*.93+vec3(c.y,a.x,c.x)*.13+seat*1.3);
  vec3 at=lens?p:p+bend*vec3(.17,.09,.17);
  float d=-.5;
  int n=int(count[form]);
  for(int i=0;i<n;i++){
    vec3 r=texelFetch(lumps,ivec2(i,form*2+1),0).xyz,v=(at-texelFetch(lumps,ivec2(i,form*2),0).xyz)/r;
    float s=min(r.x,min(r.y,r.z))*(1.-length(v)),k=lens?.03:.022;
    // Blend neighbours only a little, so creases between heads remain.
    float h=max(0.,k-abs(d-s));
    d=max(d,s)+h*h/(4.*k);
  }
  if(!lens){
    d+=.060*c.y+.052*e.y+.035*c.x;
    // Dry air sinks between the heads and tears clefts and holes.
    float cleft=abs(a.x*1.2+c.x*.55+.10)-.030;
    d=min(d,d*.25+cleft*.62+.050+.05*step(.0,.12-p.y)*0.);
    if(form>=12)d-=.022+.05*max(0.,b.x+c.y*.6);
    // Flat underneath, where condensation starts.
    d=min(d,(p.y-.030-.030*a.x)*1.1);
  }
  float rim=1.-smoothstep(.90,.985,max(abs(q.x),abs(q.y)));
  color=vec4(clamp(.5+d*2.*rim-(1.-rim)*.5,0.,1.),0.,0.,1.);
}`

// Shapes are read like a table: a cloud, a place in it, a level of detail.
export const formField=`
uniform highp sampler3D library;
// Signed distance to the surface in units of the cloud's own size.
float formAt(vec3 p,float form,float lod){
  vec2 cell=vec2(mod(form,4.),floor(form*.25));
  vec3 at=vec3((cell+clamp(p.xy*.5+.5,.03,.97))*.25,clamp(p.z*.8,.0125,.9875));
  return textureLod(library,at,min(lod,2.5)).r*.5-.25;
}
`

export function buildForms(gl:T.WebGLRenderer,scene:T.Scene,page:T.Mesh<T.PlaneGeometry,T.Material>,camera:T.Camera,puff:T.Texture){
  const {t,count,crown}=sculpt()
  const target=new T.WebGL3DRenderTarget(side*across,side*across,tall,{format:T.RedFormat,depthBuffer:false})
  target.texture.minFilter=T.LinearMipmapLinearFilter
  target.texture.magFilter=T.LinearFilter
  const material=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms:{layer:{value:0},lumps:{value:t},count:{value:count},puff:{value:puff}},depthTest:false,depthWrite:false,blending:T.NoBlending,
    vertexShader:'in vec3 position;in vec2 uv;out vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:shader})
  page.material=material
  for(let i=0;i<tall;i++){
    material.uniforms.layer.value=(i+.5)/tall
    target.texture.generateMipmaps=i===tall-1
    gl.setRenderTarget(target,i)
    gl.render(scene,camera)
  }
  material.dispose();t.dispose()
  return {library:target.texture,crown}
}
