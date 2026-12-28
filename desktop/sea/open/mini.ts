// The few parts of three.js that this sea needs, and nothing else: vectors, turns, matrices, a tree of things,
// curves through points. Same names and same results as three.js, whose formulas these are:
// Copyright © 2010-2026 three.js authors, MIT licence (the full text stands at the end of ocean.js).
const {sqrt,sin,cos,min,max,floor,abs,PI,hypot}=Math
export const MathUtils={
 clamp:(x:number,a:number,b:number)=>max(a,min(b,x)),lerp:(a:number,b:number,t:number)=>(1-t)*a+t*b,
 damp:(a:number,b:number,k:number,dt:number)=>MathUtils.lerp(a,b,1-Math.exp(-k*dt)),
 smoothstep:(x:number,a:number,b:number)=>{if(x<=a)return 0;if(x>=b)return 1;x=(x-a)/(b-a);return x*x*(3-2*x)},
 smootherstep:(x:number,a:number,b:number)=>{if(x<=a)return 0;if(x>=b)return 1;x=(x-a)/(b-a);return x*x*x*(x*(x*6-15)+10)}}
export class Vector2{constructor(public x=0,public y=0){}
 set(x:number,y:number){this.x=x;this.y=y;return this}
 addScaledVector(v:Vector2,s:number){this.x+=v.x*s;this.y+=v.y*s;return this}}
export class Vector3{constructor(public x=0,public y=0,public z=0){}
 set(x:number,y:number,z:number){this.x=x;this.y=y;this.z=z;return this}
 setScalar(s:number){return this.set(s,s,s)}
 copy(v:{x:number,y:number,z:number}){return this.set(v.x,v.y,v.z)}
 clone(){return new Vector3(this.x,this.y,this.z)}
 add(v:Vector3){return this.set(this.x+v.x,this.y+v.y,this.z+v.z)}
 sub(v:Vector3){return this.set(this.x-v.x,this.y-v.y,this.z-v.z)}
 addScaledVector(v:Vector3,s:number){return this.set(this.x+v.x*s,this.y+v.y*s,this.z+v.z*s)}
 multiplyScalar(s:number){return this.set(this.x*s,this.y*s,this.z*s)}
 divideScalar(s:number){return this.multiplyScalar(1/s)}
 lerp(v:Vector3,t:number){return this.set(this.x+(v.x-this.x)*t,this.y+(v.y-this.y)*t,this.z+(v.z-this.z)*t)}
 dot(v:Vector3){return this.x*v.x+this.y*v.y+this.z*v.z}
 cross(b:Vector3){const {x,y,z}=this;return this.set(y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x)}
 length(){return sqrt(this.dot(this))}
 normalize(){return this.divideScalar(this.length()||1)}
 distanceTo(v:Vector3){return hypot(this.x-v.x,this.y-v.y,this.z-v.z)}
 applyMatrix4(m:Matrix4){const {x,y,z}=this,e=m.elements,w=1/(e[3]*x+e[7]*y+e[11]*z+e[15]);return this.set((e[0]*x+e[4]*y+e[8]*z+e[12])*w,(e[1]*x+e[5]*y+e[9]*z+e[13])*w,(e[2]*x+e[6]*y+e[10]*z+e[14])*w)}
 transformDirection(m:Matrix4){const {x,y,z}=this,e=m.elements;return this.set(e[0]*x+e[4]*y+e[8]*z,e[1]*x+e[5]*y+e[9]*z,e[2]*x+e[6]*y+e[10]*z).normalize()}
 applyQuaternion(q:Quaternion){const {x:vx,y:vy,z:vz}=this,{x,y,z,w}=q,tx=2*(y*vz-z*vy),ty=2*(z*vx-x*vz),tz=2*(x*vy-y*vx);return this.set(vx+w*tx+y*tz-z*ty,vy+w*ty+z*tx-x*tz,vz+w*tz+x*ty-y*tx)}
 setFromMatrixPosition(m:Matrix4){const e=m.elements;return this.set(e[12],e[13],e[14])}
 toArray():[number,number,number]{return [this.x,this.y,this.z]}}
export class Quaternion{constructor(public x=0,public y=0,public z=0,public w=1){}
 set(x:number,y:number,z:number,w:number){this.x=x;this.y=y;this.z=z;this.w=w;return this}
 copy(q:Quaternion){return this.set(q.x,q.y,q.z,q.w)}
 invert(){return this.set(-this.x,-this.y,-this.z,this.w)}
 setFromAxisAngle(a:Vector3,t:number){const s=sin(t/2);return this.set(a.x*s,a.y*s,a.z*s,cos(t/2))}
 setFromUnitVectors(a:Vector3,b:Vector3){let r=a.dot(b)+1;if(r<1e-8){r=0;abs(a.x)>abs(a.z)?this.set(-a.y,a.x,0,r):this.set(0,-a.z,a.y,r)}else this.set(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x,r)
  const l=hypot(this.x,this.y,this.z,this.w);return l?this.set(this.x/l,this.y/l,this.z/l,this.w/l):this.set(0,0,0,1)}
 product(a:Quaternion,b:Quaternion){return this.set(a.x*b.w+a.w*b.x+a.y*b.z-a.z*b.y,a.y*b.w+a.w*b.y+a.z*b.x-a.x*b.z,a.z*b.w+a.w*b.z+a.x*b.y-a.y*b.x,a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z)}
 multiply(q:Quaternion){return this.product(this,q)}
 premultiply(q:Quaternion){return this.product(q,this)}
 setFromEuler(e:Euler){const a=cos(e.x/2),b=cos(e.y/2),c=cos(e.z/2),d=sin(e.x/2),f=sin(e.y/2),g=sin(e.z/2);
  return e.order==='YXZ'?this.set(d*b*c+a*f*g,a*f*c-d*b*g,a*b*g-d*f*c,a*b*c+d*f*g):this.set(d*b*c+a*f*g,a*f*c-d*b*g,a*b*g+d*f*c,a*b*c-d*f*g)}
 setFromRotationMatrix(m:Matrix4){const e=m.elements,[a,b,c,,d,f,g,,h,i,j]=e,t=a+f+j;let s;
  if(t>0){s=.5/sqrt(t+1);return this.set((g-i)*s,(h-c)*s,(b-d)*s,.25/s)}
  if(a>f&&a>j){s=2*sqrt(1+a-f-j);return this.set(.25*s,(d+b)/s,(h+c)/s,(g-i)/s)}
  if(f>j){s=2*sqrt(1+f-a-j);return this.set((d+b)/s,.25*s,(i+g)/s,(h-c)/s)}
  s=2*sqrt(1+j-a-f);return this.set((h+c)/s,(i+g)/s,.25*s,(b-d)/s)}}
// Turning by three angles. Tells its owner whenever one of them changes.
export class Euler{moved?:()=>void;private a:number;private b:number;private c:number
 constructor(x=0,y=0,z=0,public order='XYZ'){this.a=x;this.b=y;this.c=z}
 get x(){return this.a}set x(v){this.a=v;this.moved?.()}get y(){return this.b}set y(v){this.b=v;this.moved?.()}get z(){return this.c}set z(v){this.c=v;this.moved?.()}
 set(x:number,y:number,z:number,order=this.order){this.a=x;this.b=y;this.c=z;this.order=order;this.moved?.();return this}
 toArray(){return [this.a,this.b,this.c,this.order]}}
export class Matrix4{elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]
 copy(m:Matrix4){for(let i=0;i<16;i++)this.elements[i]=m.elements[i];return this}
 clone(){return new Matrix4().copy(this)}
 multiplyMatrices(p:Matrix4,q:Matrix4){const a=p.elements,b=q.elements,o=[] as number[];for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[4*c+r]=a[r]*b[4*c]+a[4+r]*b[4*c+1]+a[8+r]*b[4*c+2]+a[12+r]*b[4*c+3];for(let i=0;i<16;i++)this.elements[i]=o[i];return this}
 multiply(m:Matrix4){return this.multiplyMatrices(this,m)}
 premultiply(m:Matrix4){return this.multiplyMatrices(m,this)}
 setPosition(x:number|Vector3,y=0,z=0){const e=this.elements;if(typeof x==='number'){e[12]=x;e[13]=y;e[14]=z}else{e[12]=x.x;e[13]=x.y;e[14]=x.z}return this}
 compose(p:Vector3,q:Quaternion,s:Vector3){const {x,y,z,w}=q,a=x+x,b=y+y,c=z+z,xx=x*a,xy=x*b,xz=x*c,yy=y*b,yz=y*c,zz=z*c,wx=w*a,wy=w*b,wz=w*c
  this.elements=[(1-yy-zz)*s.x,(xy+wz)*s.x,(xz-wy)*s.x,0,(xy-wz)*s.y,(1-xx-zz)*s.y,(yz+wx)*s.y,0,(xz+wy)*s.z,(yz-wx)*s.z,(1-xx-yy)*s.z,0,p.x,p.y,p.z,1];return this}
 makeRotationFromEuler(e:Euler){return this.compose(new Vector3(),new Quaternion().setFromEuler(e),new Vector3(1,1,1))}
 lookAt(eye:Vector3,at:Vector3,up:Vector3){const z=eye.clone().sub(at);if(!z.length())z.z=1;z.normalize();const x=up.clone().cross(z);if(!x.length()){abs(up.z)===1?z.x+=1e-4:z.z+=1e-4;z.normalize();x.copy(up).cross(z)}x.normalize();const y=z.clone().cross(x),e=this.elements;[x,y,z].forEach((v,i)=>{e[4*i]=v.x;e[4*i+1]=v.y;e[4*i+2]=v.z});return this}
 makeOrthographic(l:number,r:number,t:number,b:number,n:number,f:number){const w=1/(r-l),h=1/(t-b),d=1/(f-n);this.elements=[2*w,0,0,0,0,2*h,0,0,0,0,-2*d,0,-(r+l)*w,-(t+b)*h,-(f+n)*d,1];return this}
 invert(){const [a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p]=this.elements,A=a*f-b*e,B=a*g-c*e,C=a*h-d*e,D=b*g-c*f,E=b*h-d*f,F=c*h-d*g,G=i*n-j*m,H=i*o-k*m,I=i*p-l*m,J=j*o-k*n,K=j*p-l*n,L=k*p-l*o,t=A*L-B*K+C*J+D*I-E*H+F*G,s=t?1/t:0
  this.elements=[f*L-g*K+h*J,c*K-b*L-d*J,n*F-o*E+p*D,k*E-j*F-l*D,g*I-e*L-h*H,a*L-c*I+d*H,o*C-m*F-p*B,i*F-k*C+l*B,e*K-f*I+h*G,b*I-a*K-d*G,m*E-n*C+p*A,j*C-i*E-l*A,f*H-e*J-g*G,a*J-b*H+c*G,n*B-m*D-o*A,i*D-j*B+k*A].map(v=>v*s);return this}}
const linear=(c:number)=>c<.04045?c*.0773993808:Math.pow(c*.9478672986+.0521327014,2.4),screen_=(c:number)=>c<.0031308?c*12.92:1.055*Math.pow(c,.41666)-.055
export class Color{r=1;g=1;b=1
 constructor(hex?:number){if(hex!==undefined){this.r=linear((hex>>16&255)/255);this.g=linear((hex>>8&255)/255);this.b=linear((hex&255)/255)}}
 multiplyScalar(s:number){this.r*=s;this.g*=s;this.b*=s;return this}
 getHex(){const f=(c:number)=>Math.round(MathUtils.clamp(screen_(c)*255,0,255));return f(this.r)*65536+f(this.g)*256+f(this.b)}}
export class Object3D{name='';visible=true;parent:Object3D|null=null;children:Object3D[]=[];position=new Vector3();quaternion=new Quaternion();rotation=new Euler();scale=new Vector3(1,1,1);matrixWorld=new Matrix4()
 constructor(){this.rotation.moved=()=>this.quaternion.setFromEuler(this.rotation)}
 add(...o:Object3D[]){for(const c of o){c.removeFromParent();c.parent=this;this.children.push(c)}return this}
 removeFromParent(){const l=this.parent?.children;if(l){l.splice(l.indexOf(this),1);this.parent=null}return this}
 traverse(f:(o:Object3D)=>void){f(this);for(const c of this.children)c.traverse(f)}
 traverseVisible(f:(o:Object3D)=>void){if(this.visible){f(this);for(const c of this.children)c.traverseVisible(f)}}
 getObjectByName(n:string):Object3D|undefined{if(this.name===n)return this;for(const c of this.children){const o=c.getObjectByName(n);if(o)return o}}
 place(){this.matrixWorld.compose(this.position,this.quaternion,this.scale);if(this.parent)this.matrixWorld.premultiply(this.parent.matrixWorld)}
 updateMatrixWorld(_=false){this.place();for(const c of this.children)c.updateMatrixWorld()}
 above(){this.parent?.above();this.place()}
 getWorldPosition(v:Vector3){this.above();return v.setFromMatrixPosition(this.matrixWorld)}
 getWorldDirection(v:Vector3){this.above();const e=this.matrixWorld.elements;return v.set(e[8],e[9],e[10]).normalize()}}
export class Group extends Object3D{}
export class Scene extends Object3D{}
export class PerspectiveCamera extends Object3D{matrixWorldInverse=new Matrix4();projectionMatrix=new Matrix4();up=new Vector3(0,1,0)
 constructor(public fov=50,public aspect=1,public near=.1,public far=2000){super();this.updateProjectionMatrix()}
 updateProjectionMatrix(){const {near:n,far:f}=this,t=1/Math.tan(this.fov*PI/360);this.projectionMatrix.elements=[t/this.aspect,0,0,0,0,t,0,0,0,0,-(f+n)/(f-n),-1,0,0,-2*f*n/(f-n),0]}
 lookAt(at:Vector3){this.above();this.quaternion.setFromRotationMatrix(new Matrix4().lookAt(this.position,at,this.up))}
 getWorldDirection(v:Vector3){super.getWorldDirection(v);return v.multiplyScalar(-1)}}
export class BufferAttribute{count:number;constructor(public array:Float32Array|Uint16Array|Uint32Array,public itemSize:number){this.count=array.length/itemSize}}
export class BufferGeometry{attributes:Record<string,BufferAttribute>={};index:BufferAttribute|null=null;userData:Record<string,any>={};private gone=new Set<()=>void>()
 setAttribute(k:string,a:BufferAttribute){this.attributes[k]=a;return this}getAttribute(k:string){return this.attributes[k]}setIndex(i:BufferAttribute|null){this.index=i;return this}
 addEventListener(_:'dispose',f:()=>void){this.gone.add(f)}removeEventListener(_:'dispose',f:()=>void){this.gone.delete(f)}dispose(){for(const f of [...this.gone])f()}}
export class Texture{colorSpace='';needsUpdate=false;constructor(public image:any){}dispose(){}}
export class Material{color=new Color();map:Texture|null=null;opacity=1;shininess?:number;constructor(o:Record<string,any>={}){Object.assign(this,o,typeof o.color==='number'?{color:new Color(o.color)}:{})}dispose(){}}
export class MeshPhongMaterial extends Material{constructor(o:Record<string,any>={}){super({shininess:30,...o})}}
export class LineBasicMaterial extends Material{}
export class Mesh<G=BufferGeometry,M=Material> extends Object3D{constructor(public geometry:G,public material:M){super()}}
export class LineSegments<G=BufferGeometry,M=Material> extends Object3D{constructor(public geometry:G,public material:M){super()}}
export const DoubleSide=2,SRGBColorSpace='srgb'
export class Raycaster{ray={origin:new Vector3(),direction:new Vector3()}
 setFromCamera(p:{x:number,y:number},c:PerspectiveCamera){this.ray.origin.setFromMatrixPosition(c.matrixWorld);this.ray.direction.set(p.x,p.y,.5).applyMatrix4(c.projectionMatrix.clone().invert()).applyMatrix4(c.matrixWorld).sub(this.ray.origin).normalize()}}
// A smooth line through points (Catmull-Rom), measured along its length.
export class CatmullRomCurve3{private way?:number[]
 constructor(public points:Vector3[],public closed=false,public curveType='centripetal',public tension=.5){}
 getPoint(t:number,out=new Vector3()){
  const p=this.points,l=p.length,q=(l-(this.closed?0:1))*t;let i=floor(q),w=q-i
  if(this.closed)i+=i>0?0:(floor(abs(i)/l)+1)*l;else if(w===0&&i===l-1){i=l-2;w=1}
  const a=this.closed||i>0?p[(i-1)%l]:p[0].clone().multiplyScalar(2).sub(p[1]),b=p[i%l],c=p[(i+1)%l],d=this.closed||i+2<l?p[(i+2)%l]:p[l-1].clone().multiplyScalar(2).sub(p[l-2])
  let e=0,f=0,g=0;const free=this.curveType!=='catmullrom';if(free){const s=(u:Vector3,v:Vector3)=>sqrt(u.distanceTo(v));e=s(a,b);f=s(b,c);g=s(c,d);if(f<1e-4)f=1;if(e<1e-4)e=f;if(g<1e-4)g=f}
  const one=(a:number,b:number,c:number,d:number)=>{const s=free?((b-a)/e-(c-a)/(e+f)+(c-b)/f)*f:this.tension*(c-a),t=free?((c-b)/f-(d-b)/(f+g)+(d-c)/g)*f:this.tension*(d-b);return b+w*(s+w*(-3*b+3*c-2*s-t+w*(2*b-2*c+s+t)))}
  return out.set(one(a.x,b.x,c.x,d.x),one(a.y,b.y,c.y,d.y),one(a.z,b.z,c.z,d.z))}
 private lengths(){if(this.way)return this.way;const o=[0];let a=this.getPoint(0),s=0;for(let i=1;i<=200;i++){const b=this.getPoint(i/200);s+=b.distanceTo(a);o.push(s);a=b}return this.way=o}
 getLength(){return this.lengths()[200]}
 private even(u:number){const o=this.lengths(),goal=u*o[200];let lo=0,hi=200,i=0;while(lo<=hi){i=floor(lo+(hi-lo)/2);const c=o[i]-goal;if(c<0)lo=i+1;else if(c>0)hi=i-1;else{hi=i;break}}i=hi;if(o[i]===goal)return i/200;return (i+(goal-o[i])/(o[i+1]-o[i]))/200}
 getSpacedPoints(n:number){return Array.from({length:n+1},(_,i)=>this.getPoint(this.even(i/n)))}
 private tangent(u:number){const t=this.even(u),a=max(0,t-1e-4),b=min(1,t+1e-4);return this.getPoint(b).sub(this.getPoint(a)).normalize()}
 computeFrenetFrames(n:number,closed=false){
  const T=Array.from({length:n+1},(_,i)=>this.tangent(i/n)),N:Vector3[]=[],B:Vector3[]=[],x=abs(T[0].x),y=abs(T[0].y),z=abs(T[0].z),turn=(v:Vector3,a:Vector3,t:number)=>v.applyQuaternion(new Quaternion().setFromAxisAngle(a,t)),e=new Vector3();let m=Number.MAX_VALUE
  if(x<=m){m=x;e.set(1,0,0)}if(y<=m){m=y;e.set(0,1,0)}if(z<=m)e.set(0,0,1)
  const v=T[0].clone().cross(e).normalize();N[0]=T[0].clone().cross(v);B[0]=T[0].clone().cross(N[0])
  for(let i=1;i<=n;i++){N[i]=N[i-1].clone();B[i]=B[i-1].clone();const v=T[i-1].clone().cross(T[i]);if(v.length()>Number.EPSILON){v.normalize();turn(N[i],v,Math.acos(MathUtils.clamp(T[i-1].dot(T[i]),-1,1)))}B[i].copy(T[i]).cross(N[i])}
  if(closed){let t=Math.acos(MathUtils.clamp(N[0].dot(N[n]),-1,1))/n;if(T[0].dot(N[0].clone().cross(N[n]))>0)t=-t;for(let i=1;i<=n;i++){turn(N[i],T[i],t*i);B[i].copy(T[i]).cross(N[i])}}
  return {tangents:T,normals:N,binormals:B}}}
