import * as T from 'three'

// The real rivers along the flight. They are stored as lines. At the start the
// card draws them once into a map where every cell holds the piece of river
// nearest to it: how far away it is (red, green), which way it runs (blue) and
// how wide it is (alpha). closeup.ts turns that back into an exact line, so a
// river stays sharp although a cell measures 2.4 km.
const around=40030.17,tall=3127,step=.5
function decode(rivers:string){
  let at=0
  const next=()=>{let n=0,shift=0,a;do{a=rivers.charCodeAt(at++)-43;n|=(a&31)<<shift;shift+=5}while(a>31);return (n>>>1)^-(n&1)}
  const pieces:number[]=[];let x=0,y=0
  while(at<rivers.length){
    const head=next(),count=head>>4,kind=head&15
    for(let i=0;i<count;i++){
      const a=x,b=y
      x+=next();y+=next()
      if(i)pieces.push(a*step,b*step,x*step,y*step,kind)
    }
  }
  return pieces
}
export function streamMap(gl:T.WebGLRenderer,rivers:string){
  const w=Math.min(16384,gl.capabilities.maxTextureSize),h=1280,parts=8,part=w/parts,cell=around/w
  const pieces=decode(rivers),n=pieces.length/5,bins=Array.from({length:parts},()=>[] as number[])
  for(let i=0;i<n;i++){
    const k=i*5,lo=Math.min(pieces[k],pieces[k+2])-3*cell,hi=Math.max(pieces[k],pieces[k+2])+3*cell,size=around/parts
    for(let b=Math.floor(lo/size);b<=Math.floor(hi/size);b++){
      const bin=((b%parts)+parts)%parts,shift=(bin-b)*size
      bins[bin].push(pieces[k]+shift,pieces[k+1],pieces[k+2]+shift,pieces[k+3],pieces[k+4])
    }
  }
  const place=`uniform vec2 from;const float cell=${cell.toFixed(8)};
    float rowTall(float y){float k=1.+y*y/4e6;return ${(tall/h).toFixed(8)}*k*sqrt(k);}`
  const quad=new T.InstancedBufferGeometry()
  quad.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,0,1,0,0,0,1,0,1,1,0]),3));quad.setIndex([0,1,2,2,1,3])
  const material=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms:{from:{value:new T.Vector2()}},side:T.DoubleSide,blending:T.NoBlending,
    vertexShader:`precision highp float;in vec3 position;in vec4 line;in float kind;flat out vec4 go;flat out float what;${place}
    void main(){
      vec2 lo=min(line.xy,line.zw),hi=max(line.xy,line.zw);
      float far_=max(abs(lo.y),abs(hi.y)),wide=2.4*rowTall(far_);
      vec2 p=mix(lo-vec2(2.4*cell,wide),hi+vec2(2.4*cell,wide),position.xy);
      go=line;what=kind;
      gl_Position=vec4((p.x-from.x)/from.y*2.-1.,p.y/(${tall.toFixed(1)}*sqrt(1.+p.y*p.y/4e6))*2.,0.,1.);
    }`,
    fragmentShader:`precision highp float;flat in vec4 go;flat in float what;out vec4 color;${place}
    void main(){
      float f=(gl_FragCoord.y/${h}.-.5)*${tall.toFixed(1)};
      vec2 p=vec2(from.x+gl_FragCoord.x*cell,f/sqrt(1.-f*f/4e6)),d=go.zw-go.xy;
      vec2 off=go.xy+d*clamp(dot(p-go.xy,d)/max(1e-6,dot(d,d)),0.,1.)-p,range=2.25*vec2(cell,rowTall(p.y));
      vec2 share=off/range;
      if(max(abs(share.x),abs(share.y))>1.)discard;
      color=vec4(share*.5+.5,mod(atan(d.y,d.x)/3.14159265+1.,1.),(what*15.+20.)/255.);
      // Of several rivers the nearest wins; a tie goes to the wider one.
      gl_FragDepth=clamp(length(share)*.69-what*.0004+.01,0.,1.);
    }`})
  const mesh=new T.Mesh(quad,material),scene=new T.Scene(),camera=new T.Camera();mesh.frustumCulled=false;scene.add(mesh)
  const sheet=new T.WebGLRenderTarget(part,h,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  const map=new T.WebGLRenderTarget(w,h,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter,wrapS:T.RepeatWrapping})
  const copy=new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms:{s:{value:sheet.texture},x:{value:0}},depthTest:false,depthWrite:false,blending:T.NoBlending,
    vertexShader:'precision highp float;void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0.,1.);}',
    fragmentShader:'precision highp float;uniform sampler2D s;uniform float x;out vec4 color;void main(){color=texelFetch(s,ivec2(gl_FragCoord.xy)-ivec2(int(x),0),0);}'})
  const page=new T.BufferGeometry();page.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3))
  const flat=new T.Scene(),sheetOf=new T.Mesh(page,copy);sheetOf.frustumCulled=false;flat.add(sheetOf)
  const before=gl.getRenderTarget(),clear=gl.getClearColor(new T.Color()),alpha=gl.getClearAlpha(),auto=gl.autoClear
  gl.setClearColor(0,0);gl.autoClear=false
  bins.forEach((bin,i)=>{
    const m=bin.length/5,line=new Float32Array(m*4),kind=new Float32Array(m)
    for(let k=0;k<m;k++){line.set(bin.slice(k*5,k*5+4),k*4);kind[k]=bin[k*5+4]}
    quad.setAttribute('line',new T.InstancedBufferAttribute(line,4));quad.setAttribute('kind',new T.InstancedBufferAttribute(kind,1));quad.instanceCount=m
    material.uniforms.from.value.set(i*around/parts,around/parts)
    gl.setRenderTarget(sheet);gl.clear();if(m)gl.render(scene,camera)
    copy.uniforms.x.value=i*part
    map.viewport.set(i*part,0,part,h);map.scissor.set(i*part,0,part,h);map.scissorTest=true
    gl.setRenderTarget(map);gl.render(flat,camera)
  })
  gl.setRenderTarget(before);gl.setClearColor(clear,alpha);gl.autoClear=auto
  sheet.dispose();quad.dispose();page.dispose();material.dispose();copy.dispose()
  return map.texture
}
