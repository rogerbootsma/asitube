var{sqrt:Co,sin:kr,cos:Fr,min:Pn,max:qn,floor:Kr,abs:wo,PI:qa,hypot:Nn}=Math,co={clamp:(r,o,t)=>qn(o,Pn(t,r)),lerp:(r,o,t)=>(1-t)*r+t*o,damp:(r,o,t,e)=>co.lerp(r,o,1-Math.exp(-t*e)),smoothstep:(r,o,t)=>r<=o?0:r>=t?1:(r=(r-o)/(t-o),r*r*(3-2*r)),smootherstep:(r,o,t)=>r<=o?0:r>=t?1:(r=(r-o)/(t-o),r*r*r*(r*(r*6-15)+10))},go=class{constructor(o=0,t=0){this.x=o;this.y=t}x;y;set(o,t){return this.x=o,this.y=t,this}addScaledVector(o,t){return this.x+=o.x*t,this.y+=o.y*t,this}},be=class r{constructor(o=0,t=0,e=0){this.x=o;this.y=t;this.z=e}x;y;z;set(o,t,e){return this.x=o,this.y=t,this.z=e,this}setScalar(o){return this.set(o,o,o)}copy(o){return this.set(o.x,o.y,o.z)}clone(){return new r(this.x,this.y,this.z)}add(o){return this.set(this.x+o.x,this.y+o.y,this.z+o.z)}sub(o){return this.set(this.x-o.x,this.y-o.y,this.z-o.z)}addScaledVector(o,t){return this.set(this.x+o.x*t,this.y+o.y*t,this.z+o.z*t)}multiplyScalar(o){return this.set(this.x*o,this.y*o,this.z*o)}divideScalar(o){return this.multiplyScalar(1/o)}lerp(o,t){return this.set(this.x+(o.x-this.x)*t,this.y+(o.y-this.y)*t,this.z+(o.z-this.z)*t)}dot(o){return this.x*o.x+this.y*o.y+this.z*o.z}cross(o){let{x:t,y:e,z:a}=this;return this.set(e*o.z-a*o.y,a*o.x-t*o.z,t*o.y-e*o.x)}length(){return Co(this.dot(this))}normalize(){return this.divideScalar(this.length()||1)}distanceTo(o){return Nn(this.x-o.x,this.y-o.y,this.z-o.z)}applyMatrix4(o){let{x:t,y:e,z:a}=this,n=o.elements,s=1/(n[3]*t+n[7]*e+n[11]*a+n[15]);return this.set((n[0]*t+n[4]*e+n[8]*a+n[12])*s,(n[1]*t+n[5]*e+n[9]*a+n[13])*s,(n[2]*t+n[6]*e+n[10]*a+n[14])*s)}transformDirection(o){let{x:t,y:e,z:a}=this,n=o.elements;return this.set(n[0]*t+n[4]*e+n[8]*a,n[1]*t+n[5]*e+n[9]*a,n[2]*t+n[6]*e+n[10]*a).normalize()}applyQuaternion(o){let{x:t,y:e,z:a}=this,{x:n,y:s,z:i,w:c}=o,f=2*(s*a-i*e),m=2*(i*t-n*a),d=2*(n*e-s*t);return this.set(t+c*f+s*d-i*m,e+c*m+i*f-n*d,a+c*d+n*m-s*f)}setFromMatrixPosition(o){let t=o.elements;return this.set(t[12],t[13],t[14])}toArray(){return[this.x,this.y,this.z]}},Vt=class{constructor(o=0,t=0,e=0,a=1){this.x=o;this.y=t;this.z=e;this.w=a}x;y;z;w;set(o,t,e,a){return this.x=o,this.y=t,this.z=e,this.w=a,this}copy(o){return this.set(o.x,o.y,o.z,o.w)}invert(){return this.set(-this.x,-this.y,-this.z,this.w)}setFromAxisAngle(o,t){let e=kr(t/2);return this.set(o.x*e,o.y*e,o.z*e,Fr(t/2))}setFromUnitVectors(o,t){let e=o.dot(t)+1;e<1e-8?(e=0,wo(o.x)>wo(o.z)?this.set(-o.y,o.x,0,e):this.set(0,-o.z,o.y,e)):this.set(o.y*t.z-o.z*t.y,o.z*t.x-o.x*t.z,o.x*t.y-o.y*t.x,e);let a=Nn(this.x,this.y,this.z,this.w);return a?this.set(this.x/a,this.y/a,this.z/a,this.w/a):this.set(0,0,0,1)}product(o,t){return this.set(o.x*t.w+o.w*t.x+o.y*t.z-o.z*t.y,o.y*t.w+o.w*t.y+o.z*t.x-o.x*t.z,o.z*t.w+o.w*t.z+o.x*t.y-o.y*t.x,o.w*t.w-o.x*t.x-o.y*t.y-o.z*t.z)}multiply(o){return this.product(this,o)}premultiply(o){return this.product(o,this)}setFromEuler(o){let t=Fr(o.x/2),e=Fr(o.y/2),a=Fr(o.z/2),n=kr(o.x/2),s=kr(o.y/2),i=kr(o.z/2);return o.order==="YXZ"?this.set(n*e*a+t*s*i,t*s*a-n*e*i,t*e*i-n*s*a,t*e*a+n*s*i):this.set(n*e*a+t*s*i,t*s*a-n*e*i,t*e*i+n*s*a,t*e*a-n*s*i)}setFromRotationMatrix(o){let t=o.elements,[e,a,n,,s,i,c,,f,m,d]=t,h=e+i+d,p;return h>0?(p=.5/Co(h+1),this.set((c-m)*p,(f-n)*p,(a-s)*p,.25/p)):e>i&&e>d?(p=2*Co(1+e-i-d),this.set(.25*p,(s+a)/p,(f+n)/p,(c-m)/p)):i>d?(p=2*Co(1+i-e-d),this.set((s+a)/p,.25*p,(m+c)/p,(f-n)/p)):(p=2*Co(1+d-e-i),this.set((f+n)/p,(m+c)/p,.25*p,(a-s)/p))}},Qo=class{constructor(o=0,t=0,e=0,a="XYZ"){this.order=a;this.a=o,this.b=t,this.c=e}order;moved;a;b;c;get x(){return this.a}set x(o){this.a=o,this.moved?.()}get y(){return this.b}set y(o){this.b=o,this.moved?.()}get z(){return this.c}set z(o){this.c=o,this.moved?.()}set(o,t,e,a=this.order){return this.a=o,this.b=t,this.c=e,this.order=a,this.moved?.(),this}toArray(){return[this.a,this.b,this.c,this.order]}},bt=class r{elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];copy(o){for(let t=0;t<16;t++)this.elements[t]=o.elements[t];return this}clone(){return new r().copy(this)}multiplyMatrices(o,t){let e=o.elements,a=t.elements,n=[];for(let s=0;s<4;s++)for(let i=0;i<4;i++)n[4*s+i]=e[i]*a[4*s]+e[4+i]*a[4*s+1]+e[8+i]*a[4*s+2]+e[12+i]*a[4*s+3];for(let s=0;s<16;s++)this.elements[s]=n[s];return this}multiply(o){return this.multiplyMatrices(this,o)}premultiply(o){return this.multiplyMatrices(o,this)}setPosition(o,t=0,e=0){let a=this.elements;return typeof o=="number"?(a[12]=o,a[13]=t,a[14]=e):(a[12]=o.x,a[13]=o.y,a[14]=o.z),this}compose(o,t,e){let{x:a,y:n,z:s,w:i}=t,c=a+a,f=n+n,m=s+s,d=a*c,h=a*f,p=a*m,u=n*f,E=n*m,y=s*m,x=i*c,T=i*f,S=i*m;return this.elements=[(1-u-y)*e.x,(h+S)*e.x,(p-T)*e.x,0,(h-S)*e.y,(1-d-y)*e.y,(E+x)*e.y,0,(p+T)*e.z,(E-x)*e.z,(1-d-u)*e.z,0,o.x,o.y,o.z,1],this}makeRotationFromEuler(o){return this.compose(new be,new Vt().setFromEuler(o),new be(1,1,1))}lookAt(o,t,e){let a=o.clone().sub(t);a.length()||(a.z=1),a.normalize();let n=e.clone().cross(a);n.length()||(wo(e.z)===1?a.x+=1e-4:a.z+=1e-4,a.normalize(),n.copy(e).cross(a)),n.normalize();let s=a.clone().cross(n),i=this.elements;return[n,s,a].forEach((c,f)=>{i[4*f]=c.x,i[4*f+1]=c.y,i[4*f+2]=c.z}),this}makeOrthographic(o,t,e,a,n,s){let i=1/(t-o),c=1/(e-a),f=1/(s-n);return this.elements=[2*i,0,0,0,0,2*c,0,0,0,0,-2*f,0,-(t+o)*i,-(e+a)*c,-(s+n)*f,1],this}invert(){let[o,t,e,a,n,s,i,c,f,m,d,h,p,u,E,y]=this.elements,x=o*s-t*n,T=o*i-e*n,S=o*c-a*n,M=t*i-e*s,w=t*c-a*s,P=e*c-a*i,q=f*u-m*p,j=f*E-d*p,N=f*y-h*p,G=m*E-d*u,F=m*y-h*u,k=d*y-h*E,B=x*k-T*F+S*G+M*N-w*j+P*q,z=B?1/B:0;return this.elements=[s*k-i*F+c*G,e*F-t*k-a*G,u*P-E*w+y*M,d*w-m*P-h*M,i*N-n*k-c*j,o*k-e*N+a*j,E*S-p*P-y*T,f*P-d*S+h*T,n*F-s*N+c*q,t*N-o*F-a*q,p*w-u*S+y*x,m*S-f*w-h*x,s*j-n*G-i*q,o*G-t*j+e*q,u*T-p*M-E*x,f*M-m*T+d*x].map(V=>V*z),this}},Qr=r=>r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4),Na=r=>r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055,zo=class{r=1;g=1;b=1;constructor(o){o!==void 0&&(this.r=Qr((o>>16&255)/255),this.g=Qr((o>>8&255)/255),this.b=Qr((o&255)/255))}multiplyScalar(o){return this.r*=o,this.g*=o,this.b*=o,this}getHex(){let o=t=>Math.round(co.clamp(Na(t)*255,0,255));return o(this.r)*65536+o(this.g)*256+o(this.b)}},To=class{name="";visible=!0;parent=null;children=[];position=new be;quaternion=new Vt;rotation=new Qo;scale=new be(1,1,1);matrixWorld=new bt;constructor(){this.rotation.moved=()=>this.quaternion.setFromEuler(this.rotation)}add(...o){for(let t of o)t.removeFromParent(),t.parent=this,this.children.push(t);return this}removeFromParent(){let o=this.parent?.children;return o&&(o.splice(o.indexOf(this),1),this.parent=null),this}traverse(o){o(this);for(let t of this.children)t.traverse(o)}traverseVisible(o){if(this.visible){o(this);for(let t of this.children)t.traverseVisible(o)}}getObjectByName(o){if(this.name===o)return this;for(let t of this.children){let e=t.getObjectByName(o);if(e)return e}}place(){this.matrixWorld.compose(this.position,this.quaternion,this.scale),this.parent&&this.matrixWorld.premultiply(this.parent.matrixWorld)}updateMatrixWorld(o=!1){this.place();for(let t of this.children)t.updateMatrixWorld()}above(){this.parent?.above(),this.place()}getWorldPosition(o){return this.above(),o.setFromMatrixPosition(this.matrixWorld)}getWorldDirection(o){this.above();let t=this.matrixWorld.elements;return o.set(t[8],t[9],t[10]).normalize()}},Ft=class extends To{},Ar=class extends To{},Bo=class extends To{constructor(t=50,e=1,a=.1,n=2e3){super();this.fov=t;this.aspect=e;this.near=a;this.far=n;this.updateProjectionMatrix()}fov;aspect;near;far;matrixWorldInverse=new bt;projectionMatrix=new bt;up=new be(0,1,0);updateProjectionMatrix(){let{near:t,far:e}=this,a=1/Math.tan(this.fov*qa/360);this.projectionMatrix.elements=[a/this.aspect,0,0,0,0,a,0,0,0,0,-(e+t)/(e-t),-1,0,0,-2*e*t/(e-t),0]}lookAt(t){this.above(),this.quaternion.setFromRotationMatrix(new bt().lookAt(this.position,t,this.up))}getWorldDirection(t){return super.getWorldDirection(t),t.multiplyScalar(-1)}},wt=class{constructor(o,t){this.array=o;this.itemSize=t;this.count=o.length/t}array;itemSize;count},Mo=class{attributes={};index=null;userData={};gone=new Set;setAttribute(o,t){return this.attributes[o]=t,this}getAttribute(o){return this.attributes[o]}setIndex(o){return this.index=o,this}addEventListener(o,t){this.gone.add(t)}removeEventListener(o,t){this.gone.delete(t)}dispose(){for(let o of[...this.gone])o()}},Sr=class{constructor(o){this.image=o}image;colorSpace="";needsUpdate=!1;dispose(){}},Rr=class{color=new zo;map=null;opacity=1;shininess;constructor(o={}){Object.assign(this,o,typeof o.color=="number"?{color:new zo(o.color)}:{})}dispose(){}},Vo=class extends Rr{constructor(o={}){super({shininess:30,...o})}},_r=class extends Rr{},Ht=class extends To{constructor(t,e){super();this.geometry=t;this.material=e}geometry;material},Eo=class extends To{constructor(t,e){super();this.geometry=t;this.material=e}geometry;material},Dn=2,Cn="srgb",Lr=class{ray={origin:new be,direction:new be};setFromCamera(o,t){this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(o.x,o.y,.5).applyMatrix4(t.projectionMatrix.clone().invert()).applyMatrix4(t.matrixWorld).sub(this.ray.origin).normalize()}},Jo=class{constructor(o,t=!1,e="centripetal",a=.5){this.points=o;this.closed=t;this.curveType=e;this.tension=a}points;closed;curveType;tension;way;getPoint(o,t=new be){let e=this.points,a=e.length,n=(a-(this.closed?0:1))*o,s=Kr(n),i=n-s;this.closed?s+=s>0?0:(Kr(wo(s)/a)+1)*a:i===0&&s===a-1&&(s=a-2,i=1);let c=this.closed||s>0?e[(s-1)%a]:e[0].clone().multiplyScalar(2).sub(e[1]),f=e[s%a],m=e[(s+1)%a],d=this.closed||s+2<a?e[(s+2)%a]:e[a-1].clone().multiplyScalar(2).sub(e[a-2]),h=0,p=0,u=0,E=this.curveType!=="catmullrom";if(E){let x=(T,S)=>Co(T.distanceTo(S));h=x(c,f),p=x(f,m),u=x(m,d),p<1e-4&&(p=1),h<1e-4&&(h=p),u<1e-4&&(u=p)}let y=(x,T,S,M)=>{let w=E?((T-x)/h-(S-x)/(h+p)+(S-T)/p)*p:this.tension*(S-x),P=E?((S-T)/p-(M-T)/(p+u)+(M-S)/u)*p:this.tension*(M-T);return T+i*(w+i*(-3*T+3*S-2*w-P+i*(2*T-2*S+w+P)))};return t.set(y(c.x,f.x,m.x,d.x),y(c.y,f.y,m.y,d.y),y(c.z,f.z,m.z,d.z))}lengths(){if(this.way)return this.way;let o=[0],t=this.getPoint(0),e=0;for(let a=1;a<=200;a++){let n=this.getPoint(a/200);e+=n.distanceTo(t),o.push(e),t=n}return this.way=o}getLength(){return this.lengths()[200]}even(o){let t=this.lengths(),e=o*t[200],a=0,n=200,s=0;for(;a<=n;){s=Kr(a+(n-a)/2);let i=t[s]-e;if(i<0)a=s+1;else if(i>0)n=s-1;else{n=s;break}}return s=n,t[s]===e?s/200:(s+(e-t[s])/(t[s+1]-t[s]))/200}getSpacedPoints(o){return Array.from({length:o+1},(t,e)=>this.getPoint(this.even(e/o)))}tangent(o){let t=this.even(o),e=qn(0,t-1e-4),a=Pn(1,t+1e-4);return this.getPoint(a).sub(this.getPoint(e)).normalize()}computeFrenetFrames(o,t=!1){let e=Array.from({length:o+1},(p,u)=>this.tangent(u/o)),a=[],n=[],s=wo(e[0].x),i=wo(e[0].y),c=wo(e[0].z),f=(p,u,E)=>p.applyQuaternion(new Vt().setFromAxisAngle(u,E)),m=new be,d=Number.MAX_VALUE;s<=d&&(d=s,m.set(1,0,0)),i<=d&&(d=i,m.set(0,1,0)),c<=d&&m.set(0,0,1);let h=e[0].clone().cross(m).normalize();a[0]=e[0].clone().cross(h),n[0]=e[0].clone().cross(a[0]);for(let p=1;p<=o;p++){a[p]=a[p-1].clone(),n[p]=n[p-1].clone();let u=e[p-1].clone().cross(e[p]);u.length()>Number.EPSILON&&(u.normalize(),f(a[p],u,Math.acos(co.clamp(e[p-1].dot(e[p]),-1,1)))),n[p].copy(e[p]).cross(a[p])}if(t){let p=Math.acos(co.clamp(a[0].dot(a[o]),-1,1))/o;e[0].dot(a[0].clone().cross(a[o]))>0&&(p=-p);for(let u=1;u<=o;u++)f(a[u],e[u],p*u),n[u].copy(e[u]).cross(a[u])}return{tangents:e,normals:a,binormals:n}}};var Bn="Drag or use arrow keys to look around. Scroll or press + / \u2212 to zoom. Press Home to center.",Vn=r=>Math.exp(Math.sign(r)*.08);function In(r,o,t,e){if(r.ctrlKey||r.metaKey||r.altKey)return!1;switch(r.key){case"Home":e();break;case"ArrowLeft":o(.08,0);break;case"ArrowRight":o(-.08,0);break;case"ArrowUp":o(0,.06);break;case"ArrowDown":o(0,-.06);break;case"+":case"=":t(.93);break;case"-":t(1.07);break;default:return!1}return!0}var Da=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler3D;precision highp sampler2DShadow;
`,De="void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}";function Gn(r){let o=[],t=new Set,e=new Set,a=new Set,n=new Set,s=0,i=r.createVertexArray(),c=r.getExtension("KHR_parallel_shader_compile");function f(M,w,P=""){let q=r.createProgram();for(let[k,B]of[[r.VERTEX_SHADER,M],[r.FRAGMENT_SHADER,w]]){let z=r.createShader(k);r.shaderSource(z,Da+P+B),r.compileShader(z),r.attachShader(q,z)}r.linkProgram(q);let j;function N(){if(j)return;if(!r.getProgramParameter(q,r.LINK_STATUS)){let B=(r.getAttachedShaders(q)||[]).map(z=>r.getShaderInfoLog(z)).join(" ")+r.getProgramInfoLog(q);throw Error("Sea shader "+B)}for(let B of r.getAttachedShaders(q)||[])r.detachShader(q,B),r.deleteShader(B);j=[],r.useProgram(q);let k=0;for(let B=0;B<r.getProgramParameter(q,r.ACTIVE_UNIFORMS);B++){let{name:z,type:V,size:I}=r.getActiveUniform(q,B),oe=r.getUniformLocation(q,z),J=[r.SAMPLER_2D,r.SAMPLER_3D,r.SAMPLER_2D_ARRAY,r.SAMPLER_2D_SHADOW].includes(V);J&&r.uniform1i(oe,k),j.push({key:z.replace("[0]",""),type:V,at:oe,size:I,unit:J?k++:-1})}}let G=!1,F={id:q,ready:N,done:()=>G||(G=!c||r.getProgramParameter(q,c.COMPLETION_STATUS_KHR)),use(k={}){N(),r.useProgram(q);for(let B of j){let z=k[B.key];if(z!==void 0){if(B.unit>=0){r.activeTexture(r.TEXTURE0+B.unit),r.bindTexture(z.kind,z.id);continue}switch(B.type){case r.FLOAT:typeof z=="number"?r.uniform1f(B.at,z):r.uniform1fv(B.at,z);break;case r.INT:case r.BOOL:r.uniform1i(B.at,+z);break;case r.FLOAT_VEC2:z.length?r.uniform2fv(B.at,z):r.uniform2f(B.at,z.x,z.y);break;case r.FLOAT_VEC3:z.length&&typeof z!="function"&&typeof z.length=="number"?r.uniform3fv(B.at,z):r.uniform3f(B.at,z.x,z.y,z.z);break;case r.FLOAT_VEC4:r.uniform4fv(B.at,z);break;case r.FLOAT_MAT4:r.uniformMatrix4fv(B.at,!1,z.elements??z);break;default:throw Error("Uniform "+B.key)}}}}};return o.push(F),F}let m=r.getExtension("EXT_texture_filter_anisotropic");function d(M,w,P,q,j=0,N={}){let G=r.createTexture();t.add(G),r.activeTexture(r.TEXTURE0),r.bindTexture(M,G);let F=N.mips?Math.floor(Math.log2(Math.max(P,q)))+1:1;j?r.texStorage3D(M,F,w,P,q,j):r.texStorage2D(M,F,w,P,q);let k=N.filter??r.LINEAR,B=N.wrap??r.CLAMP_TO_EDGE;r.texParameteri(M,r.TEXTURE_MAG_FILTER,k),r.texParameteri(M,r.TEXTURE_MIN_FILTER,N.mips?r.LINEAR_MIPMAP_LINEAR:k);for(let z of[r.TEXTURE_WRAP_S,r.TEXTURE_WRAP_T,r.TEXTURE_WRAP_R])(z!==r.TEXTURE_WRAP_R||M===r.TEXTURE_3D)&&r.texParameteri(M,z,B);return N.aniso&&m&&r.texParameterf(M,m.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(N.aniso,r.getParameter(m.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),{id:G,kind:M}}function h(M,w){let P=r.createFramebuffer();if(e.add(P),r.bindFramebuffer(r.FRAMEBUFFER,P),M.forEach(([q,j],N)=>{q.kind===r.TEXTURE_2D?r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+N,q.kind,q.id,0):r.framebufferTextureLayer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+N,q.id,0,j||0)}),w&&r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,w.id,0),r.drawBuffers(M.length?M.map((q,j)=>r.COLOR_ATTACHMENT0+j):[r.NONE]),s++<24&&r.checkFramebufferStatus(r.FRAMEBUFFER)!==r.FRAMEBUFFER_COMPLETE)throw Error("Sea target unavailable");return P}function p(M,w,P,q){let j=r.createRenderbuffer();return n.add(j),r.bindRenderbuffer(r.RENDERBUFFER,j),r.renderbufferStorageMultisample(r.RENDERBUFFER,M,w,P,q),j}function u(M,w,P,q,j,N=0,G=0){r.bindFramebuffer(r.FRAMEBUFFER,w),r.viewport(N,G,P,q),r.bindVertexArray(i),M.use(j),r.drawArrays(r.TRIANGLES,0,3)}function E(M){r.activeTexture(r.TEXTURE0),r.bindTexture(M.kind,M.id),r.generateMipmap(M.kind)}function y(...M){for(let w of M)w&&(r.deleteTexture(w.id),t.delete(w.id))}function x(...M){for(let w of M)w&&(r.deleteFramebuffer(w),e.delete(w))}function T(...M){for(let w of M)w&&(r.deleteRenderbuffer(w),n.delete(w))}function S(M,w){let P=r.createBuffer();return a.add(P),r.bindBuffer(M,P),r.bufferData(M,w,r.STATIC_DRAW),P}return{gl:r,programs:o,program:f,texture:d,frame:h,store:p,pass:u,mips:E,free:y,drop:x,shed:T,buffer:S,empty:i,textures:t,dispose(){for(let M of o)r.deleteProgram(M.id);for(let M of t)r.deleteTexture(M);for(let M of e)r.deleteFramebuffer(M);for(let M of a)r.deleteBuffer(M);for(let M of n)r.deleteRenderbuffer(M);r.deleteVertexArray(i)}}}function Un(r){let{gl:o}=r,t=`
uniform sampler2D a;
#ifdef DUAL
uniform sampler2D b;
layout(location=1) out vec4 o1;
#endif
layout(location=0) out vec4 o0;
uniform int N,P;uniform bool down;uniform float turn;
vec4 cm(vec4 z,vec2 w){return vec4(z.x*w.x-z.y*w.y,z.x*w.y+z.y*w.x,z.z*w.x-z.w*w.y,z.z*w.y+z.w*w.x);}
void main(){
 ivec2 f=ivec2(gl_FragCoord.xy);
 int base=down?0:(f.x/N)*N,o=down?f.y:f.x-base,k=o%P,q=(o/P)%RADIX,i=(o/(RADIX*P))*P+k,t=N/RADIX;
 float s=turn*6.283185307/float(RADIX);
 vec4 s0=vec4(0.),s1=vec4(0.);
 for(int j=0;j<RADIX;j++){
   int at=i+j*t;
   ivec2 c=down?ivec2(f.x,at):ivec2(base+at,f.y);
   float w=s*(float(j*k)/float(P)+float((j*q)%RADIX));
   vec2 e=vec2(cos(w),sin(w));
   s0+=cm(texelFetch(a,c,0),e);
#ifdef DUAL
   s1+=cm(texelFetch(b,c,0),e);
#endif
 }
 o0=s0;
#ifdef DUAL
 o1=s1;
#endif
}`,e=(n,s)=>r.program(De,t,"#define RADIX "+n+`
`+(s?`#define DUAL
`:"")),a=[e(4,!0),e(4,!1),e(2,!1)];return(n,s,i,c,f)=>{let m=n[0].t.length>1;for(let d of[!1,!0])for(let h=1;h<i;){let p=i/h>=4,u=p?a[m?0:1]:a[2],E=1-s,y=n[s].t;r.pass(u,n[E].frame,i*c,i,{a:y[0],b:y[1],N:i,P:h,down:d,turn:f}),h*=p?4:2,s=E}return s}}var On=[56,360],Ca=`
uniform sampler2DArray slope,shape;uniform sampler2D past,laceMap;uniform vec3 tiles;
uniform vec4 go;
uniform vec4 set;
uniform vec3 scale;
uniform vec2 centre;uniform float time;out vec4 o;
vec4 P(vec2 p){vec2 u=(p-centre)/scale.x+.5,e=abs(u-.5);return textureLod(past,u,0.)*step(max(e.x,e.y),.499);}
void main(){
vec2 u=gl_FragCoord.xy/vec2(textureSize(past,0)),p=(u-.5)*scale.x+centre;
vec4 a0=texture(shape,vec3(p/tiles.x,0.)),a1=texture(shape,vec3(p/tiles.y,1.)),d0=texture(slope,vec3(p/tiles.x,0.)),d1=texture(slope,vec3(p/tiles.y,1.));
float high=a0.y/scale.y,ride=clamp(.62+.42*high,.12,1.6);
vec3 E=vec3(d0.z,d0.w,a0.w)+ride*vec3(d1.z,d1.w,a1.w);
float m=.5*(E.x+E.y),r=.5*(E.x-E.y),steep=-m+sqrt(r*r+E.z*E.z);
vec2 w=go.zw,g=d0.xy+.5*ride*d1.xy;
float front=-dot(g,w),s=(steep+.30*front)*smoothstep(-.35,.75,high);
float dt=set.y,lim=set.x;
vec2 row=vec2(dot(p,w),dot(p,vec2(-w.y,w.x)));
vec4 n=textureLod(laceMap,p*.021+time*.0011,0.),q=textureLod(laceMap,p*.13-time*.004,1.);
float was=P(p-go.xy*dt).x;
float a=max(smoothstep(lim,lim+.09,s),was*smoothstep(lim-.17,lim-.05,s)*exp(-dt*.45));
vec2 side=vec2(-w.y,w.x)*min(.9,dt*9.);float beside=max(P(p-go.xy*dt+side).x,P(p-go.xy*dt-side).x);
a=min(a,max(was,beside*.97)+dt*(1.7+7.*smoothstep(lim+.05,lim+.22,s)))*step(.001,set.w);
float gale=smoothstep(6.,15.,set.z),phase=row.y*.82+2.6*(n.z-.5)*2.+1.7*sin(row.x*.021+n.w*3.)+1.3*sin(row.y*.11+row.x*.013);
vec2 v=go.xy*.42*a+vec2(-w.y,w.x)*(-sin(phase))*.52*gale+w*(.10+.018*set.z)+(q.zw-.5)*.9;
vec4 old=P(p-v*dt);
float y=old.y+(1.-old.y)*(1.-exp(-dt*11.*a));
float left=y*exp(-dt/1.7);
float z=max(min(1.,old.z*exp(dt*gale*(.30*cos(phase)*smoothstep(.25,.7,n.w)-.13))),.96*y);
z=max(0.,z*exp(-dt/scale.z)-dt*mix(.022,.006,gale));
o=vec4(a,left,z,s);
}`;function jn(r){let{gl:o}=r,t=r.program(De,Ca),e=[],a=[],n=0;function s(m){for(let h of e)r.free(...h);for(let h of a)r.drop(...h);n=m;let d={wrap:o.CLAMP_TO_EDGE,mips:!0,aniso:8};e=[0,1].map(()=>On.map(()=>r.texture(o.TEXTURE_2D,o.RGBA16F,m,m,0,d))),a=e.map(h=>h.map(p=>r.frame([[p]])));for(let h of a)for(let p of h)o.bindFramebuffer(o.FRAMEBUFFER,p),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT)}let i=[0,0],c=[0,0],f=0;return{get near(){return e[i[0]][0]},get wide(){return e[i[1]][1]},run(m,d,h,p){if(m!==n&&(s(m),i[0]=i[1]=c[0]=c[1]=0),!(d<=0)){f^=1;for(let u=0;u<2;u++){if(c[u]+=d,u&&f&&c[u]<.12)continue;let E=1-i[u];r.pass(t,a[E][u],m,m,{...p,past:e[i[u]][u],centre:[0,-4.97],time:h,set:[p.limit,c[u],p.windSpeed,p.amount],scale:[On[u],p.rise,p.life]}),r.mips(e[E][u]),i[u]=E,c[u]=0}}}}}var Me=256,qt=[250,41,5.3],Zt=2*Math.PI,Jt=9.81,Wn=Zt/600,Jr=[0,31*Zt/qt[0],84*Zt/qt[1],1e9],Zr=[31,24],Ba=`
uniform vec4 windSea;
uniform vec4 blow;
uniform vec4 swell;
float energy(vec2 k){
float l=length(k);
if(l<1e-5)return 0.;
float r=sqrt(l/windSea.x),s=l<windSea.x?.07:.09;
float S=.00405/(l*l*l)*exp(-1.25*pow(windSea.x/l,2.))*pow(3.3,exp(-.5*pow((r-1.)/s,2.)))*windSea.y;
S*=mix(1.,windSea.z,smoothstep(2.,12.,l))*exp(-l*l/90000.);
float beta=r<.95?2.61*pow(max(r,.56),1.3):r<1.6?2.28*pow(r,-1.3):pow(10.,-.4+.8393*exp(-.567*log(r*r)));
beta=max(beta,.62);
float c=dot(k,blow.xy)/l,a=acos(clamp(c,-1.,1.)),h=1./cosh(beta*a);
float E=S*beta*.5*h*h/l;
vec2 q=vec2(dot(k,blow.zw)-swell.x,dot(k,vec2(-blow.w,blow.z)));
return E+swell.y*exp(-.5*(q.x*q.x/(swell.z*swell.z)+q.y*q.y/(swell.w*swell.w)))/(6.2831853*swell.z*swell.w);
}`,Va=Ba+`
uniform sampler2D seeds;uniform float time;uniform vec3 tiles;uniform vec4 edges;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
const int N=${Me};
vec2 mul(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
void main(){
ivec2 f=ivec2(gl_FragCoord.xy);
int c=f.x/N;ivec2 q=ivec2(f.x%N,f.y),n=ivec2(q.x<N/2?q.x:q.x-N,q.y<N/2?q.y:q.y-N);
float dk=6.283185307/tiles[c];vec2 k=vec2(n)*dk;float l=length(k);
o0=o1=vec4(0.);
if(l<=edges[c]||l>edges[c+1]||n.x==-N/2||n.y==-N/2||l<1e-5)return;
vec4 s=texelFetch(seeds,f,0),m=texelFetch(seeds,ivec2(c*N+(N-q.x)%N,(N-q.y)%N),0);
float w=s.z*time;vec2 e=vec2(cos(w),sin(w));
vec2 h=mul(s.xy,vec2(e.x,-e.y))*sqrt(energy(k)*.25)*dk+mul(vec2(m.x,-m.y),e)*sqrt(energy(-k)*.25)*dk;
vec2 d=k/l*windSea.w,ih=vec2(-h.y,h.x);
vec2 Dx=ih*d.x,Dz=ih*d.y,Hx=ih*k.x,Hz=ih*k.y,xx=-h*k.x*d.x,zz=-h*k.y*d.y,xz=-h*k.x*d.y;
#define PACK(a,b) (a+vec2(-b.y,b.x))
o0=vec4(PACK(h,Dx),PACK(Dz,xz));o1=vec4(PACK(Hx,Hz),PACK(xx,zz));
}`,Ia=`
uniform sampler2D a,b;uniform int layer;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
void main(){
ivec2 p=ivec2(gl_FragCoord.xy)+ivec2(layer*${Me},0);vec4 u=texelFetch(a,p,0);
o0=vec4(u.y,u.x,u.z,u.w);o1=texelFetch(b,p,0);
}`,er=(r,o,t)=>{let e=Math.max(0,Math.min(1,(t-r)/(o-r)));return e*e*(3-2*e)},Hn=r=>.28-.032*er(.34,.62,r)+.03*er(.62,.95,r)+.35*Math.max(0,.34-r);function Xn(r,o){let{gl:t}=r,e=90211,a=()=>(e=Math.imul(e,1664525)+1013904223>>>0,(e+.5)/4294967296),n=new Float32Array(Me*Me*3*4);for(let z=0;z<3;z++)for(let V=0;V<Me;V++)for(let I=0;I<Me;I++){let oe=4*(V*Me*3+z*Me+I),J=Math.sqrt(-2*Math.log(a())),re=Zt*a(),X=I<Me/2?I:I-Me,b=V<Me/2?V:V-Me,le=Math.hypot(X,b)*Zt/qt[z];n[oe]=J*Math.cos(re),n[oe+1]=J*Math.sin(re),n[oe+2]=Math.max(1,Math.round(Math.sqrt(Jt*le*(1+(le/367)**2))/Wn))*Wn}let s=t.NEAREST,i=r.texture(t.TEXTURE_2D,t.RGBA32F,Me*3,Me,0,{filter:s});t.texSubImage2D(t.TEXTURE_2D,0,0,0,Me*3,Me,t.RGBA,t.FLOAT,n);let c=[0,1].map(()=>{let z=[0,1].map(()=>r.texture(t.TEXTURE_2D,t.RGBA32F,Me*3,Me,0,{filter:s}));return{t:z,frame:r.frame(z.map(V=>[V]))}}),f={wrap:t.REPEAT,mips:!0,aniso:8},m=[0,1].map(()=>r.texture(t.TEXTURE_2D_ARRAY,t.RGBA16F,Me,Me,3,f)),d=r.texture(t.TEXTURE_2D_ARRAY,t.RGBA16F,Me,Me,3,f),h=m.map(z=>[0,1,2].map(V=>r.frame([[z,V],[d,V]])));for(let z of h)for(let V of z)t.bindFramebuffer(t.FRAMEBUFFER,V),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT);let p=r.program(De,Va),u=r.program(De,Ia),E=jn(r),y=0,x,T={},S=[],M=new Float32Array(16),w=0,P=.1;function q(z){if(x&&Object.keys(z).every(R=>x[R]===z[R]))return;x={...z};let V=Math.max(.5,z.wind),I=Math.max(.1,z.fetch)*1e3,oe=Math.max(22*Math.cbrt(Jt*Jt/(V*I)),.855*Jt/V),J=oe**2/Jt;w=Math.min(.0016*V*Math.sqrt(I/Jt),.21*V*V/Jt)*z.height;let re=R=>.00405/R**3*Math.exp(-1.25*(J/R)**2)*3.3**Math.exp(-.5*((Math.sqrt(R/J)-1)/(R<J?.07:.09))**2),X=0;for(let R=0;R<400;R++){let te=.3*J*Math.exp(R*.025),se=te*.025;X+=re(te)*se}P=Math.max(.02,Math.sqrt((w/4)**2+(z.swell/4)**2));let b=(w/4)**2/X,le=Zt/z.swellLength,D=Math.PI/180,ae=Math.sin(z.direction*D),ce=-Math.cos(z.direction*D),ve=Math.sin(z.swellFrom*D),de=-Math.cos(z.swellFrom*D);T={windSea:[J,b,z.ripples,z.chop],blow:[ae,ce,ve,de],swell:[le,(z.swell/4)**2,.022+.12*le,.02+.16*le]};let Ce=0;for(let R=15;R>=0;R--){let te=.25*2**R;for(let se=11;se>=0;se--){let A=te*2**((se+.5)/12),$=A*Math.LN2/12;Ce+=re(A)*b*(1+(z.ripples-1)*er(2,12,A))*Math.exp(-A*A/9e4)*A*A*$}M[R]=Ce}let Ie=(R,te)=>{let se=Math.hypot(R,te),A=Math.sqrt(se/J),$=re(se)*b*(1+(z.ripples-1)*er(2,12,se)),ie=Math.max(.62,A<.95?2.61*Math.max(A,.56)**1.3:A<1.6?2.28*A**-1.3:10**(-.4+.8393*Math.exp(-.567*Math.log(A*A)))),W=1/Math.cosh(ie*Math.acos(Math.max(-1,Math.min(1,(R*ae+te*ce)/se)))),ne=R*ve+te*de-le,ue=-R*de+te*ve,[,C,_,U]=T.swell;return $*ie*.5*W*W/se+C*Math.exp(-.5*(ne*ne/(_*_)+ue*ue/(U*U)))/(Zt*_*U)};S=Zr.map((R,te)=>{let se=[],A=Zt/qt[te];for(let W=-R;W<=R;W++)for(let ne=-R;ne<=R;ne++){let ue=ne*A,C=W*A,_=Math.hypot(ue,C);if(_<=Jr[te]||_>Jr[te+1]||_<1e-5)continue;let U=4*((W+Me)%Me*Me*3+te*Me+(ne+Me)%Me),pe=Math.sqrt(Ie(ue,C)*.25)*A*2;pe>1e-4&&se.push([ne,W,n[U+2],pe*n[U],pe*n[U+1]])}let $=[];se.forEach((W,ne)=>{(!ne||se[ne-1][1]!==W[1])&&$.push(ne)}),$.push(se.length);let ie=W=>Float64Array.from(se,W);return{n:se.length,rows:Int32Array.from($),at:Int32Array.from(se,W=>W[0]+R),row:Int32Array.from(se,W=>W[1]),w:ie(W=>W[2]),a:ie(W=>W[3]),b:ie(W=>W[4]),l:ie(W=>1/Math.hypot(W[0],W[1])),nl:ie(W=>W[0]/Math.hypot(W[0],W[1]))}})}let j=new Float64Array(64),N=new Float64Array(64),G=new Float64Array(64),F=new Float64Array(64),k=Zr.map(z=>new Float64Array(2*(2*z+1)**2));function B(z,V,I){let oe=0,J=0,re=0;for(let X=0;X<2;X++){let b=S[X],le=Zr[X],D=Zt/qt[X],ae=k[X];for(let R=0;R<=2*le;R++){let te=(R-le)*D*z,se=(R-le)*D*V;j[R]=Math.cos(te),N[R]=Math.sin(te),G[R]=Math.cos(se),F[R]=Math.sin(se)}let{rows:ce,at:ve,row:de,l:Ce,nl:Ie}=b;for(let R=0;R<ce.length-1;R++){let te=0,se=0,A=0,$=0,ie=0,W=0;for(let _=ce[R],U=ce[R+1];_<U;_++){let pe=ve[_],ee=ae[2*_],xe=ae[2*_+1],Ee=ee*j[pe]-xe*N[pe],ke=ee*N[pe]+xe*j[pe];te+=Ee,se+=ke,A+=Ee*Ie[_],$+=ke*Ie[_],ie+=Ee*Ce[_],W+=ke*Ce[_]}let ne=de[ce[R]],ue=G[ne+le],C=F[ne+le];oe+=te*ue-se*C,J-=A*C+$*ue,re-=ne*(ie*C+W*ue)}}I.x=z+J*x.chop,I.y=oe,I.z=V+re*x.chop}return{tiles:qt,lost:M,slope:d,probe:B,tune:q,get shape(){return m[y]},get height(){return w},get windTo(){return T.blow},get peak(){return T.windSea[0]},foam:E,get surf(){return .8*Math.sqrt(Jt/T.windSea[0])},get limit(){return Hn(x.whitecaps)},get rise(){return P},run(z,V,I,oe=1024){let J=z%600;for(let X=0;X<2;X++){let b=S[X],le=k[X];for(let D=0;D<b.n;D++){let ae=b.w[D]*J,ce=Math.cos(ae),ve=Math.sin(ae);le[2*D]=b.a[D]*ce+b.b[D]*ve,le[2*D+1]=b.b[D]*ce-b.a[D]*ve}}r.pass(p,c[0].frame,Me*3,Me,{...T,seeds:i,time:J,tiles:qt,edges:Jr});let re=o(c,0,Me,3,1);y=1-y;for(let X=0;X<3;X++)r.pass(u,h[y][X],Me,Me,{a:c[re].t[0],b:c[re].t[1],layer:X});if(r.mips(m[y]),r.mips(d),I){let[X,b]=T.blow,le=.8*Math.sqrt(Jt/T.windSea[0]),D=x.whitecaps;E.run(oe,V,z%900,{slope:d,shape:m[y],laceMap:I,tiles:qt,go:[X*le,b*le,X,b],limit:Hn(D),amount:D,windSpeed:x.wind,rise:P,life:4+8*er(6,18,x.wind)})}}}}var ko=[0,-7.6,20],fo=`
uniform vec4 raft[5];
uniform vec4 lean[5];
float hull(int j,vec2 p,out float r){
vec2 d=p-raft[j].xz;r=length(d);
float y=raft[j].y-dot(lean[j].xz,d)/lean[j].y,q=r-.68;
return y+.050-(r<.66?.155:sqrt(max(0.,.0625-q*q)));
}`,Ga=fo+`
uniform sampler2D field,aux;uniform sampler2DArray shape;uniform vec3 tiles,window;uniform vec4 tap;uniform float dt,first,breeze,drive,slap[5];uniform vec2 wind;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
float sea(vec2 p){
vec3 s=vec3(0.);vec2 q=p;
for(int i=0;i<2;i++){s=textureLod(shape,vec3(q/tiles.x+.5/256.,0.),0.).xyz+textureLod(shape,vec3(q/tiles.y+.5/256.,1.),1.).xyz;q=p-s.xz;}
return s.y;
}
void main(){
ivec2 c=ivec2(gl_FragCoord.xy);vec2 size=vec2(textureSize(field,0)),uv=gl_FragCoord.xy/size,p=(uv-.5)*window.z+window.xy;
vec4 f=texelFetch(field,c,0);vec2 s=f.xy;
vec4 before=texelFetch(aux,c,0);
float pen=0.,rim=0.,grip=0.,stir=0.,h=-1e3,wash=0.;
for(int j=0;j<5;j++){
if(raft[j].w<.5||abs(p.x-raft[j].x)>1.3||abs(p.y-raft[j].z)>1.3)continue;
if(h<-900.)h=sea(p)+s.x*.7;
float r,b=hull(j,p,r);
float inside=1.-smoothstep(.86,.95,r);
pen=max(pen,clamp(h-b,0.,.34)*inside);
grip=max(grip,inside);
rim=max(rim,smoothstep(.12,.0,abs(r-.945)));
float side=.55+.45*sin(atan(p.x-raft[j].x,p.y-raft[j].z)*2.+float(j)*1.7);
wash+=slap[j]*side*smoothstep(.13,.0,abs(r-1.0));
stir=max(stir,lean[j].w*smoothstep(.16,.0,abs(r-.945)));
}
float change=first>.5?0.:clamp(pen-before.x,-.9*dt,.9*dt);
s.x-=change*drive;s.x+=wash;
float tall=max(0.,length(f.zw)-.55)+max(0.,abs(s.x)-.10)*4.;s*=exp(-dt*9.*tall);s.x=clamp(s.x,-.3,.3);
s*=mix(1.,exp(-3.*dt),grip);
if(tap.w!=0.){
float r=length(p-tap.xy)/tap.z;
s.x+=tap.w*(1.-r*r)*exp(-r*r)*1.2;
}
vec2 e=abs(uv-.5)*2.;float edge=smoothstep(.72,1.,max(e.x,e.y));
s*=exp(-dt*9.*edge*edge);
if(first>.5)s=vec2(0.);
vec2 flow=-vec2(0.);
float px=size.x/window.z;
flow=vec2(f.z,f.w)*-.6+wind*.05*breeze;
float old=texture(aux,uv-flow*dt/window.z).y;
float work=abs(change)/max(dt,.004);
float fresh=rim*smoothstep(.14,.95,work+stir*.45)*.62+smoothstep(.9,2.4,length(f.zw)*3.1)*.22;fresh*=min(1.,drive*.9);
if(tap.w!=0.)fresh+=exp(-pow(length(p-tap.xy)/tap.z,2.)*1.5)*.8;
float foam=clamp(old*exp(-dt*(.62+.6*old))+fresh*dt*3.6,0.,1.);
if(first>.5)foam=0.;
float busy=mix(before.z,min(1.,work*.9+stir*.5)*max(rim,grip*.4)+length(f.zw)*.8,1.-exp(-dt*5.));
o0=vec4(s,0.,0.);o1=vec4(pen,foam,first>.5?0.:busy,0.);
}`,Ua=`
uniform sampler2D a;uniform float dt,size;out vec4 o;
void main(){
int M=textureSize(a,0).x;ivec2 q=ivec2(gl_FragCoord.xy),n=ivec2(q.x<M/2?q.x:q.x-M,q.y<M/2?q.y:q.y-M);
vec2 k=vec2(n)*6.283185307/size;float l=length(k);
vec2 z=texelFetch(a,q,0).xy,m=texelFetch(a,(M-q)%M,0).xy;m.y=-m.y;
vec2 h=.5*(z+m),d=.5*(z-m),f=vec2(d.y,-d.x);
if(l<1e-4){o=vec4(0.);return;}
float w=sqrt(9.81*l*(1.+l*l*7.4e-6)),c=cos(w*dt),s=sin(w*dt),fade=exp(-dt*(.10+.0011*l*l));
vec2 H=(h*c+f*(l/w)*s)*fade,F=(f*c-h*(w/l)*s)*fade;
H/=float(M*M);F/=float(M*M);
vec2 gx=vec2(-H.y,H.x)*k.x,gz=vec2(-H.y,H.x)*k.y;
o=vec4(H+vec2(-F.y,F.x),gx+vec2(-gz.y,gz.x));
}`,Oa="uniform sampler2D a,b;out vec4 o;void main(){ivec2 c=ivec2(gl_FragCoord.xy);vec4 f=texelFetch(a,c,0),x=texelFetch(b,c,0);o=vec4(f.x,f.zw,x.y);}";function $n(r,o,t){let{gl:e}=r,a={filter:e.NEAREST},n=[0,1].map(()=>{let x=[r.texture(e.TEXTURE_2D,e.RGBA32F,t,t,0,a)];return{t:x,frame:r.frame([[x[0]]])}}),s=[0,1].map(()=>r.texture(e.TEXTURE_2D,e.RGBA16F,t,t)),i=[0,1].map(x=>[0,1].map(T=>r.frame([[n[x].t[0]],[s[T]]]))),c=r.texture(e.TEXTURE_2D,e.RGBA16F,t,t,0,{mips:!0,aniso:8}),f=r.frame([[c]]),m=r.program(De,Ga),d=r.program(De,Ua),h=r.program(De,Oa),p=0,u=0,E=!0,y=new Float32Array(4);return{map:c,get busy(){return s[u]},reset(){E=!0},splash(x,T,S,M){y.set([x,T,S,M])},run(x,T,S,M,w,P){if(w<=0&&!E)return;let q=p,j=1-p,N=1-u,[G,F]=x.windTo;r.pass(m,i[j][N],t,t,{field:n[q].t[0],aux:s[u],shape:x.shape,tiles:qt,window:ko,raft:T,lean:S,slap:M,tap:y,dt:w,first:+E,breeze:P,drive:1.6/(1+1.1*x.height),wind:[G,F]}),y.fill(0),u=N;let k=o(n,j,t,1,-1);r.pass(d,n[1-k].frame,t,t,{a:n[k].t[0],dt:w,size:ko[2]}),p=o(n,1-k,t,1,1),r.pass(h,f,t,t,{a:n[p].t[0],b:s[u]}),r.mips(c),E=!1}}}var Pr=`
uniform sampler2D air;uniform sampler3D matter;
uniform vec3 lamp,lampColor,zenith;uniform vec2 wind;
uniform float cover,towers,cirrus,mist,time,aurora,dim,base,curtain,direct,clock;uniform int count;
const float R=6360.;
vec3 clear(vec3 d){return texture(air,vec2(atan(d.x,-d.z)*.15915494+.5,sqrt(max(d.y,0.)))).rgb;}
vec4 M(vec3 p,float lod){return textureLod(matter,p,lod);}
float grey(vec3 c){return dot(c,vec3(.3,.5,.2));}
`,qr=`
uniform vec4 spout[3];
uniform vec4 mood[3];
float wall(int i){return base*(1.-spout[i].z*(.13+.10*min(2.,spout[i].w))*.80);}
float core(int i,float k){return spout[i].w*(1.-.60*mood[i].y)*(.024+.020*k);}
vec2 spine(int i,float k){
float s=float(i)*2.4,q=mood[i].y;k=clamp(k,0.,1.2);
vec2 b=(vec2(sin(k*(3.6+1.6*q)+clock*.23+s),cos(k*(2.9+2.2*q)-clock*.18+s*2.))*(.014+.062*q)+vec2(sin(k*11.+clock*.5+s),cos(k*13.-clock*.4))*.010*q)*min(spout[i].w,1.6)*smoothstep(0.,.35,k)*smoothstep(1.2,.7,k);
return spout[i].xy+mood[i].zw*k*sqrt(k)+b;
}
float rise(float k){float x=1.-k*.985;return .5*(x+.150+sqrt((x-.150)*(x-.150)+.014));}
float flare(int i,float k){return core(i,k)*sqrt(max(0.,mood[i].x/rise(k)-1.));}
`;var tr=96,Yn=144,Nr=12,en=`
const int GN=${tr},GM=${Yn},GT=${Nr};const float GH=${(8/tr).toFixed(6)};const vec2 GS=vec2(${tr*Nr}.);
vec4 F(sampler2D s,ivec3 c){c=clamp(c,ivec3(0),ivec3(GN-1,GN-1,GM-1));return texelFetch(s,c.xy+GN*ivec2(c.z%GT,c.z/GT),0);}
vec4 S(sampler2D s,vec3 p){
p=clamp(p,vec3(0.),vec3(float(GN-1),float(GN-1),float(GM)-1.001));float k=floor(p.z);int i=int(k);
vec2 a=(p.xy+.5+float(GN)*vec2(i%GT,i/GT))/GS;i++;vec2 b=(p.xy+.5+float(GN)*vec2(i%GT,i/GT))/GS;
return mix(textureLod(s,a,0.),textureLod(s,b,0.),p.z-k);
}
`,mo=en+`
uniform sampler2D u,v,w,p,d;uniform float dt,tt,gust;
#define CELL ivec3 c=ivec3(ivec2(gl_FragCoord.xy)%GN,0);{ivec2 t=ivec2(gl_FragCoord.xy)/GN;c.z=t.y*GT+t.x;}
vec3 place(ivec3 c){return (vec3(c)+.5)*GH-vec3(4.,4.,0.);}
float core(float k){return .80+.55*k;}
vec3 storm(vec3 q){
float r=length(q.xy)+1e-4,k=q.z/12.,X=r/core(k),t=2.*X/(1.+X*X)*(1.-.55*exp(-q.z/.25));
float up=1.05*(1.5*exp(-(X-1.05)*(X-1.05)/.30)-.45*exp(-X*X/.20))*(1.-exp(-q.z/.8)),in_=-.55*exp(-q.z/.45)*X/(1.+.35*X*X)*min(1.,X*2.);
return vec3(in_*q.x-t*q.y,in_*q.y+t*q.x,0.)/r+vec3(0.,0.,up);
}
`,ja=mo+`layout(location=0) out vec4 o;layout(location=1) out vec4 o1;
void main(){CELL vec3 q=place(c);float k=q.z/12.,C=core(k);
vec3 n=fract(sin(vec3(dot(vec3(c),vec3(12.99,78.23,37.72)),dot(vec3(c),vec3(39.35,11.14,83.16)),dot(vec3(c),vec3(73.16,52.24,9.15))))*43758.5453)-.5;
o=vec4(storm(q)+n*.12,0.);o1=vec4(-2./(1.+dot(q.xy,q.xy)/(C*C)));}`,Wa=mo+"out vec4 o;void main(){CELL vec4 a=F(u,c);o=S(u,vec3(c)-a.xyz*dt/GH);}",Ha=mo+`out vec4 o;void main(){CELL vec4 a=F(u,c);vec3 q=clamp(vec3(c)-a.xyz*dt/GH,vec3(0.),vec3(GN-1,GN-1,GM-1));vec4 lo=vec4(9.),hi=vec4(-9.);
ivec3 b=ivec3(q);for(int i=0;i<8;i++){vec4 e=F(u,b+ivec3(i&1,(i>>1)&1,i>>2));lo=min(lo,e);hi=max(hi,e);}
o=clamp(F(v,c)+.5*(a-S(v,vec3(c)+a.xyz*dt/GH)),lo,hi);}`,Xa=mo+`out vec4 o;void main(){CELL
vec3 a=F(v,c+ivec3(1,0,0)).xyz-F(v,c-ivec3(1,0,0)).xyz,b=F(v,c+ivec3(0,1,0)).xyz-F(v,c-ivec3(0,1,0)).xyz,e=F(v,c+ivec3(0,0,1)).xyz-F(v,c-ivec3(0,0,1)).xyz;
vec3 r=vec3(b.z-e.y,e.x-a.z,a.y-b.x)/(2.*GH);o=vec4(r,length(r));}`,$a=mo+`out vec4 o;void main(){CELL vec4 a=F(v,c),r=F(w,c);vec3 q=place(c);
vec3 g=vec3(F(w,c+ivec3(1,0,0)).w-F(w,c-ivec3(1,0,0)).w,F(w,c+ivec3(0,1,0)).w-F(w,c-ivec3(0,1,0)).w,F(w,c+ivec3(0,0,1)).w-F(w,c-ivec3(0,0,1)).w);g/=length(g)+1e-3;
float R=length(q.xy),k=q.z/12.,edge=clamp((R-2.88)/.8,0.,1.),top=clamp((k-.9)/.1,0.,1.),A=atan(q.y,q.x);
a.xyz+=dt*.5*GH*(1.-edge)*cross(g,r.xyz);
float G=gust*(exp(-q.z/1.2)*.9+.35)*exp(-(R-1.5)*(R-1.5)/1.2);
float n1=sin(3.*A-2.1*tt+1.7*q.z+sin(.7*tt))*sin(2.3*R+1.1*tt),n2=sin(2.*A+1.3*tt-2.3*q.z)*cos(3.1*R-.9*tt+q.z),n3=sin(5.*A-3.1*tt+3.3*q.z+2.*sin(.31*tt));
vec2 e=q.xy/(R+.2);a.xyz+=dt*G*vec3(n1*e+n3*.6*vec2(-e.y,e.x),n2);
a.w+=dt*1.8*clamp((n1+n2*.7+n3*.6)*1.2-.25,0.,1.)*(exp(-q.z/1.4)+.22)*exp(-(R-1.5)*(R-1.5)/.8);
a.xyz=mix(a.xyz,storm(q),1.-exp(-dt*(.06+4.*edge+1.5*top)));
if(c.z<2)a.w+=dt*4.*clamp(length(a.xy)-.75,0.,1.);
if(c.z==0)a.z=0.;
a.w=clamp(a.w*(1.-dt*.22),0.,2.);o=clamp(a,vec4(-5.),vec4(5.));}`,Ya=mo+`out vec4 o;void main(){CELL float under=c.z>0?F(v,c-ivec3(0,0,1)).z:-F(v,c).z;
o=vec4((F(v,c+ivec3(1,0,0)).x-F(v,c-ivec3(1,0,0)).x+F(v,c+ivec3(0,1,0)).y-F(v,c-ivec3(0,1,0)).y+F(v,c+ivec3(0,0,1)).z-under)*.5*GH/dt);}`,Ka=mo+`out vec4 o;void main(){CELL if(c.x==0||c.y==0||c.x==GN-1||c.y==GN-1){o=F(p,c);return;}
o=vec4((F(p,c+ivec3(1,0,0)).x+F(p,c-ivec3(1,0,0)).x+F(p,c+ivec3(0,1,0)).x+F(p,c-ivec3(0,1,0)).x+F(p,c+ivec3(0,0,1)).x+F(p,c-ivec3(0,0,1)).x-F(d,c).x)/6.);}`,Qa=mo+`layout(location=0) out vec4 o;layout(location=1) out vec4 o1;void main(){CELL vec4 a=F(v,c);
a.xyz-=.5*dt/GH*vec3(F(p,c+ivec3(1,0,0)).x-F(p,c-ivec3(1,0,0)).x,F(p,c+ivec3(0,1,0)).x-F(p,c-ivec3(0,1,0)).x,F(p,c+ivec3(0,0,1)).x-F(p,c-ivec3(0,0,1)).x);
o=a;vec3 q=place(c);
float P0=0.;for(int i=0;i<8;i++)P0+=S(p,vec3(c)+vec3(i&1,(i>>1)&1,i>>2)-.5).x;
o1=vec4(P0*.125,a.w,(q.x*a.y-q.y*a.x)/max(.06,dot(q.xy,q.xy)),a.z);}`;function Kn(r){let{gl:o}=r,t=tr*Nr,e=tr*Math.ceil(Yn/Nr),a=[ja,Wa,Ha,Xa,$a,Ya,Ka,Qa].map(G=>r.program(De,G)),[n,s,i,c,f,m,d,h]=a,p=!1,u=0,E=0,y=0,x=6,T=[],S=[],M,w,P={};function q(){let G=k=>r.texture(o.TEXTURE_2D,k,t,e),F=o.getExtension("OES_texture_float_linear");T=[0,1,2].map(()=>G(F?o.RGBA32F:o.RGBA16F)),S=[G(o.R32F),G(o.R32F)],M=G(o.R32F),w=G(o.RGBA16F),T.forEach((k,B)=>P["v"+B]=r.frame([[k]])),S.forEach((k,B)=>P["q"+B]=r.frame([[k]])),P.d=r.frame([[M]]),p=!0}function j(){p||q();let G=r.frame([[T[0]],[S[0]]]);r.pass(n,G,t,e,{dt:.04}),r.drop(G),u=0,y=0}function N(G,F){let k={dt:G,tt:y,gust:F};y+=G,r.pass(s,P.v1,t,e,{...k,u:T[0]}),r.pass(i,P.v2,t,e,{...k,u:T[0],v:T[1]}),r.pass(c,P.v1,t,e,{...k,v:T[2]}),r.pass(f,P.v0,t,e,{...k,v:T[2],w:T[1]}),r.pass(m,P.d,t,e,{...k,v:T[0]});for(let I=0;I<14;I++)r.pass(d,P["q"+(1-u)],t,e,{p:S[u],d:M}),u=1-u;r.pass(h,P.v1b??=r.frame([[T[1]],[w]]),t,e,{...k,v:T[0],p:S[u]});let B=T[0];T[0]=T[1],T[1]=B;let z=P.v0;P.v0=P.v1,P.v1=z;let V=P.v1b;P.v1b=P.v0b,P.v0b=V,E++}return{ready:()=>a.every(G=>G.done()),get field(){return w},get time(){return y},get steps(){return E},run(G,F,k,B){p||j(),k&&(x=240);for(let z=0;(z<14||B)&&x>0;z++,x--)N(.04,F);if(G>.002){let z=Math.min(.12,Math.max(.012,G)),V=Math.ceil(z/.042);for(let I=0;I<V;I++)N(z/V,F)}}}}var Ja=r=>`#define STEPS ${r}
`+Pr+qr+en+`
uniform mat4 inverseView;uniform vec2 lens,full;uniform sampler2D skyMap,farMap,field;uniform float turn,spun;out vec4 o;
void over(inout vec3 sum,inout float T,vec3 c,float a){sum+=T*a*c;T*=1.-a;}
float unit(int i){return spout[i].w*(1.-.60*mood[i].y)*.030;}
vec3 inside(int i,vec3 p,float k){
vec2 e=(p.xz-spine(i,k))/unit(i);float a=float(i)*2.1;e=mat2(cos(a),sin(a),-sin(a),cos(a))*e;
return vec3(e.x,-e.y,k*12.);
}
float cloud(int i,vec3 p,int fine,out vec4 f,out vec3 q,out float lobe){
float k=p.y/wall(i),D=mood[i].x,C=.80+.55*k,rough=smoothstep(.45,1.9,spout[i].w)*(1.-.6*mood[i].y);lobe=.5;
q=inside(i,p,k);float r=length(q.xy),x=r/C,ri=rise(k),plain=2./(1.+x*x);
f=S(field,vec3(q.xy/GH+float(GN)*.5-.5,q.z/GH-.5));
float edge=smoothstep(3.0,3.8,max(abs(q.x),abs(q.y)));f*=vec4(1.,1.-edge,1.,1.);
float low=mix(plain,mix(-f.x*.92,plain,edge),mix(.22,1.,rough));
low=max(low,plain*min(1.,1.13/D));
float s=(low*D*.5-ri*(1.-mix(.08,.34,rough)*min(f.y,1.2)))*D*C/(2.*ri*ri*max(.45,sqrt(max(0.,D/ri-1.))));
if(fine>0&&s<.9&&(s>-.55||(q.z<6.5&&f.y*exp(-q.z*.8)>.03))){
float v=0.;
for(int j=0;j<2;j++){
float u=spun/4.2+float(j)*.5,t=(fract(u)-.5)*4.2,a=spun+(f.z-1.)*t,w=1.-abs(2.*fract(u)-1.);
vec3 e=vec3(mat2(cos(a),-sin(a),sin(a),cos(a))*q.xy,q.z*.8-spun*.5-(f.w-.5)*t)+floor(u)*vec3(1.7,.6,2.3);
v+=w*((M(e*.27,0.).g-.5)*1.1+(M(e.yxz*.71+.3,0.).g-.5)*.62+(M(e.zxy*1.9,0.).g-.5)*.36);
}
lobe=clamp(.5+v,0.,1.);s+=v*mix(.05,.26,rough)*mix(.8,1.25,min(1.,f.y));
}
return s;
}
float dense(int i,float s){return smoothstep(0.,mix(.16,.11,smoothstep(.45,1.9,spout[i].w)),s);}
void main(){
vec2 st=gl_FragCoord.xy/full*2.-1.;vec3 d=normalize(mat3(inverseView)*vec3(st*lens,-1.));
vec3 sum=vec3(0.);float T=1.;o=vec4(0.,0.,0.,1.);
if(d.y<-.004)return;
float jitter=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+turn*.61803399);
float flat_=length(d.xz),slope=max(d.y,0.)/flat_,mu=dot(d,lamp);vec2 f=d.xz/flat_;
float storm=smoothstep(.55,.88,cover);
vec2 at=gl_FragCoord.xy/full;vec4 back=textureLod(skyMap,at,0.);float gap=back.a,front=textureLod(farMap,at,0.).r*6.;
vec3 haze=clear(normalize(vec3(d.x,.06,d.z)));haze=mix(haze,vec3(grey(haze)),.5)*mix(1.,.55,storm);
for(int i=0;i<count;i++){
if(spout[i].z<.02||T<.01)continue;
float B=wall(i),c0=core(i,0.),foot=c0*7.5,k0=slope*dot(spout[i].xy,f)/B;if(k0<0.||k0>2.2)continue;
vec2 ax=spine(i,k0);float m=dot(ax,f),miss=abs(ax.x*f.y-ax.y*f.x);if(m<0.)continue;
float W=flare(i,min(k0,.97)),k1=slope*(m+W)/B;
W=max(W,flare(i,min(k1,.97)))*1.45+.02;if(slope*m<foot)W=max(W,c0*5.2);
if(miss>W)continue;
float fog=1.-exp(-m*(.030+.055*mist+.05*curtain));
float half_=sqrt(W*W-miss*miss),t=max(.02,m-half_),end=m+half_,U=unit(i);
vec3 sun=lampColor*(.12+.88*direct)*mix(.62,.60,storm),up=mix(vec3(grey(zenith)),zenith,.55);
vec3 kept=vec3(0.,1.,0.);float hush=0.;
for(int n=0;n<STEPS;n++){
if(t>end||T<.012)break;
vec3 p=vec3(f.x*t,slope*t,f.y*t);if(p.y>B*.985)break;
float k=p.y/B,lobe,rs=max(flare(i,k),c0*.25);vec4 f1,f2;vec3 q,q2;
float s=cloud(i,p,1,f1,q,lobe),rho=dense(i,s),wet=0.;
if(q.z<6.5){float torn=f1.y*exp(-q.z*mix(1.1,.80,smoothstep(.45,1.9,spout[i].w)))*smoothstep(6.5,3.5,q.z)*smoothstep(3.3,1.5,length(q.xy)+(.5-lobe)*1.2)*mix(.62,1.,smoothstep(.45,1.9,spout[i].w));wet=1.3*max(0.,torn*1.7-(1.-lobe)*.95)*smoothstep(.92,1.30,mood[i].x)*smoothstep(.5,1.,spout[i].z);}
float ds=U*(s<-.5?max(.09,(-s-.42)*.62):.075);
if(rho+wet>.003||s>-.12)ds*=mix(.55,1.6,smoothstep(1.,.25,T));
if(q.z<5.)ds=min(ds,U*.16);
ds*=.72+.56*jitter;
if(rho+wet>.003){
vec2 e=p.xz-spine(i,k);
float melt=smoothstep(.70,1.,k),thickK=mix(mix(2.3,7.5,smoothstep(.022,.05,c0))/max(rs,.010),14.,melt)*(1.-smoothstep(mix(.66,.90,mood[i].y),mix(.97,.985,mood[i].y),k));
float hollow=mix(1.,(.10+.90*smoothstep(.45,.97,length(e)/rs))*mix(.55,1.35,smoothstep(.25,.75,lobe)),smoothstep(.055,.022,c0));
float l0,h0=U*.14;vec3 nn=normalize(vec3(e.x,length(e)*.25,e.y));bool look=T>.42||n==0;
if(rho>.01&&look){float s0=cloud(i,p,0,f2,q2,l0);kept=normalize(nn*.12-vec3(cloud(i,p+vec3(h0,0.,0.),0,f2,q2,l0)-s0,cloud(i,p+vec3(0.,h0,0.),0,f2,q2,l0)-s0,cloud(i,p+vec3(0.,0.,h0),0,f2,q2,l0)-s0)/.14);}
if(rho>.01)nn=kept;
float od=0.,step_=U*.16,at_=0.,wetter=0.;
for(int j=0;j<(look?5:3);j++){at_+=step_;float v=dense(i,cloud(i,p+lamp*at_,j<2&&look?1:0,f2,q2,l0));od+=v*step_;wetter+=f2.y*exp(-q2.z*.42)*step_;step_*=look?1.75:2.6;}
od*=thickK*2.0;
if(look)hush=dense(i,cloud(i,p+nn*U*.30,0,f2,q2,l0))+dense(i,cloud(i,p+nn*U*.75,0,f2,q2,l0));
float cave=exp(-hush*.95)*mix(.30,1.45,lobe);
float g1=.0796*(1.-.30)*pow(1.+.30-1.10*mu,-1.5),lit=0.,A=1.,E=1.;
for(int j=0;j<3;j++){lit+=A*exp(-od*E)*mix(.0796,g1,E);A*=.60;E*=.28;}
lit*=mix(1.,.15+1.25*max(0.,.25+.75*dot(nn,lamp)),.90);
vec3 side=clear(normalize(vec3(nn.x,.10+max(0.,nn.y)*.3,nn.z)));side=mix(side,vec3(grey(side)),.72);
vec3 L=sun*lit*3.6+(side*mix(.34,.040,storm)+up*(.50+.40*nn.y+.2*k)*mix(.8,.15,storm))*cave;
L*=mix(1.,mix(1.,.80,storm),melt);
float r1=rho*thickK*hollow,r2=wet*1.15/c0,open_=exp(-wetter*1.4/c0);
vec3 W3=sun*(.16+1.5*g1)*mix(.12,1.15,open_)+(side*mix(.62,.16,storm)+vec3(grey(up))*mix(.9,.22,storm))*mix(mix(.85,.45,storm),1.15,open_);
vec3 mix_=(L*r1+W3*r2)/max(1e-4,r1+r2);
vec3 tone=mix(mix(mix_,haze,fog),back.rgb*mix(.72,1.18,lobe),smoothstep(.52,.93,k)*.86*(1.-gap));
over(sum,T,tone,(1.-exp(-(r1+r2)*ds))*mix(1.,gap,smoothstep(front-.05,front+.35,t)));
}
t+=ds;
}
}
o=vec4(max(vec3(0.),sum),T);
}`;function Qn(r){let{gl:o}=r,t=r.program(De,Ja(150)),e=Kn(r),a=0,n=0,s,i,c=0;return{ready:()=>t.done()&&e.ready(),wind:e,get map(){return s},run(f,m,d,h,p,u,E,y,x){let T=Math.min(E?.5:1,Math.sqrt(15e5/(f*m))),S=Math.ceil(f*T),M=Math.ceil(m*T);(S!==a||M!==n)&&(s&&(r.free(s),r.drop(i)),a=S,n=M,s=r.texture(o.TEXTURE_2D,o.RGBA16F,a,n),i=r.frame([[s]]));let w=1,P=-1,q=1,j=-1,N=d.spout,G=d.mood;for(let I=0;I<d.count;I++){if(N[4*I+2]<.02)continue;let oe=N[4*I+3],J=.36*oe+.1,re=d.base*1.05;for(let X=0;X<8;X++){let b=X>>2&1,le=N[4*I]+(b?G[4*I+2]:0)+(X&1?J:-J),D=N[4*I+1]+(b?G[4*I+3]:0)+(X&2?J:-J),ae=b?re:-.02,ce=u[3]*le+u[7]*ae+u[11]*D+u[15];if(ce<.02){w=q=-1,P=j=1;continue}let ve=(u[0]*le+u[4]*ae+u[8]*D)/ce,de=(u[1]*le+u[5]*ae+u[9]*D)/ce;w=Math.min(w,ve),P=Math.max(P,ve),q=Math.min(q,de),j=Math.max(j,de)}}e.run(d.pace,d.gust,d.hurry,d.still),o.bindFramebuffer(o.FRAMEBUFFER,i),o.clearColor(0,0,0,1),o.clear(o.COLOR_BUFFER_BIT);let F=(I,oe)=>Math.max(0,Math.min(oe,Math.round((I*.5+.5)*oe))),k=F(w,a),B=F(P,a),z=F(q,n),V=F(j,n);B<=k||V<=z||(o.enable(o.SCISSOR_TEST),o.scissor(k,z,B-k,V-z),r.pass(t,i,a,n,{...d,inverseView:h,lens:p,full:[a,n],skyMap:y,farMap:x,field:e.field,spun:e.time,turn:c++%64}),o.disable(o.SCISSOR_TEST))}}}var tn=Pr+qr+`
float thick;
float field(vec2 p){
vec2 q=p-wind*time;
float a=M(vec3(q*.0165,.37),0.).b*.60+M(vec3(q.yx*.047+.3,.81),0.).b*.40;
float c=smoothstep(.84-.72*cover,1.10-.74*cover,a+.12);
for(int i=0;i<count;i++){vec2 e=p-spout[i].xy-mood[i].zw;c=max(c,min(1.,spout[i].z*1.4)*exp(-dot(e,e)/(1.1+1.6*spout[i].w)));}
return c;
}
float sink(vec3 p){
float s=0.;
for(int i=0;i<count;i++){
vec2 e=p.xz-spout[i].xy-mood[i].zw;float l=length(e)/(.17+.15*spout[i].w);if(l>2.2)continue;
float a=atan(e.x,e.y)*.15915494-clock*.016,w=log(l+.12),n=M(vec3(a*2.+w*.85,w*.30+l*.2,float(i)*.3+p.y*.9),0.).r+.6*M(vec3(a*3.+w*1.9+p.y*1.1,w*.9,.5+p.y*2.3),0.).g+.35*M(vec3(e*1.9,.2+p.y*1.9-clock*.004),0.).r+.25*M(vec3(e*5.3+.3,.6+p.y*5.3),0.).g-.12;
s=max(s,spout[i].z*(.17+.12*min(2.,spout[i].w))*(.80*smoothstep(1.75,.40,l+(.7-n)*.48)+.45*exp(-l*l*.9))*(.70+.26*n));
}
return s*base;
}
float body(vec3 p,float h,float lod,int fine){
float c=field(p.xz);
if(c<=0.)return 0.;
vec3 q=p;q.xz-=wind*time;q.xz+=h*.25*wind*40.;
float heavy=smoothstep(.55,.95,cover);
if(heavy>0.&&h<.5){
float k=(M(vec3(q.xz*.12,.13),0.).b-.5)*.62+(M(vec3(q.xz*.40+.2,.47+q.y*.42),0.).r-.45)*.40;
if(fine>0)k+=(M(vec3(q.zx*1.25,.7+q.y*1.3+clock*.0015),0.).r-.45)*.20;
else k+=.10;
if(fine>2)k+=(M(vec3(q.xz*3.7+.1,.2+q.y*3.9+clock*.003),0.).g-.5)*.085;
h+=heavy*k*smoothstep(.5,.05,h)/thick;
}
if(count>0&&h<.4)h+=sink(p)/thick;
if(h<0.)return 0.;
float grow=smoothstep(.15,.95,c);
float top=mix(.30,1.,grow*(.38+.62*towers)+.25*cover);
float anvil=towers*smoothstep(.66,.9,h)*grow;
float g=smoothstep(0.,.045,h)*smoothstep(top,top*mix(.42,.86,anvil),h);
float s=M(q*vec3(.205,.25,.205),lod).r*.74+M(q*vec3(.53,.60,.53)+.4,lod).r*.26;
float d=s*mix(.56,1.02,c)*g-(1.-c*.93)*mix(.60,.46,anvil);
d+=heavy*.34*smoothstep(0.,.05,h)*smoothstep(.62,.25,h);
for(int i=0;i<count;i++){vec2 e=p.xz-spout[i].xy-mood[i].zw;d+=spout[i].z*.24*exp(-dot(e,e)/(.09+.045*spout[i].w*spout[i].w))*smoothstep(0.,.05,h)*smoothstep(.55,.2,h);}
if(d<=0.)return 0.;
if(fine>0){
vec3 w=(M(q*.31,0.).bra-.5)*vec3(.13,.07,.13);
float turn=smoothstep(.05,.30,h);
float e=M(q*.83+w,lod).g,a=mix(e,1.-e,turn);
d-=(1.-smoothstep(.0,.66,d))*a*.40;
if(d<=0.)return 0.;
if(fine>1){
float e2=M(q*vec3(2.7,3.1,2.7)+w*2.+vec3(0.,-clock*.0022,0.),lod).g;
d-=(1.-smoothstep(.0,.60,d))*mix(e2,1.-e2,turn)*.26;
if(fine>2&&d>0.){float e3=M(q*8.9+w*5.,lod).g;d-=(1.-smoothstep(.0,.30,d))*mix(e3,1.-e3,turn*.7)*.125;}
}
}
return max(0.,d)*mix(3.0,1.7,cover);
}
float phase(float c,float g){return .0796*(1.-g*g)*pow(1.+g*g-2.*g*c,-1.5);}
void over(inout vec3 sum,inout float T,vec3 c,float a){sum+=T*a*c;T*=1.-a;}
void funnels(vec3 d,float jitter,inout vec3 sum,inout float T){
vec3 haze=clear(normalize(vec3(d.x,.06,d.z)));float storm=smoothstep(.55,.88,cover);haze=mix(haze,vec3(grey(haze)),.5)*mix(1.,.55,storm);
float flat_=length(d.xz),slope=d.y/flat_;vec2 f=d.xz/flat_;
for(int i=0;i<count;i++){
float B=wall(i),k=slope*dot(spout[i].xy,f)/B;if(spout[i].z<.02||k<0.||k>1.02)continue;
vec2 q=spine(i,k);float m=dot(q,f),miss=abs(q.x*f.y-q.y*f.x),r=min(flare(i,k),.4*spout[i].w)+.001;if(m<0.)continue;
float grain=M(vec3((q.x*f.y-q.y*f.x)/r*.16,k*1.3+(q.x*f.y-q.y*f.x)/r*.2,float(i)*.3),0.).g,fine_=M(vec3((q.x*f.y-q.y*f.x)/r*.5,k*4.1,.4),0.).g;r*=.72+.36*grain+.22*fine_;
float a=smoothstep(1.08,.80,miss/r)*(1.-smoothstep(.75,1.,k)*.8)*min(1.,spout[i].z*2.),c0=core(i,0.);
a=max(a,.8*exp(-pow(miss/(c0*1.9),2.)-k*B/(c0*1.8))*smoothstep(.92,1.3,mood[i].x));
vec3 L=lampColor*(.12+.88*direct)*.055+(haze*.4+zenith*.4)*mix(1.,.5,storm);L*=.35+.85*grain+.45*fine_;
over(sum,T,mix(L,haze,1.-exp(-m*(.030+.055*mist+.05*curtain))),a);
}
}
vec4 heaven(vec3 d,float jitter,out float solid){
float y=sqrt(max(d.y,0.));vec3 sky=clear(d);float mu=dot(d,lamp);
sky+=vec3(.0011,.0016,.0032)*dim;solid=0.;
if(aurora>.001){
vec3 glow=vec3(0.);
for(int i=0;i<3;i++){
float fi=float(i),H=100.+fi*4.;vec3 A=vec3(0.);
for(int k=0;k<34;k++){
float hh=H+(float(k)+jitter)*5.3;vec2 p=d.xz/max(.05,d.y+.04)*hh*.0042;
float t=clock*.012;vec2 w=M(vec3(p*.23+vec2(t,fi*.31),t*.35),0.).bg-.5;
float line=p.y*.55+1.4+fi*.95+1.5*sin(p.x*.55+fi*1.9+t*3.)+w.x*3.6;
float ray=.35+.65*M(vec3(p.x*.5+w.x*.8,fi*.27,t*2.),0.).r;
A+=exp(-line*line*26.)*ray*exp(-float(k)*.086)*.41*mix(vec3(.10,.95,.42),vec3(.42,.16,.75),smoothstep(7.,27.,float(k)));
}
glow+=A;
}
sky+=glow*aurora*.075*smoothstep(.015,.10,d.y);
}
float ice=0.;
if(cirrus>.01){
float th=8.6/max(.04,d.y+.02);vec2 ci=d.xz*th-wind*time*1.6,wn=normalize(wind+1e-5);
vec2 cw=vec2(dot(ci,wn),dot(ci,vec2(-wn.y,wn.x)));
float bend=M(vec3(cw*.011,.2),0.).b,sm=M(vec3(cw*.05+.3,.6),0.).b-.5,wisp=M(vec3(cw*vec2(.10,.17)+bend*.8,.45),0.).b;
float comb=M(vec3(cw.x*.018+bend*.35,cw.y*.10+bend*1.2+sm*.30,.55),0.).b*.44+M(vec3(cw.x*.045,cw.y*.30+bend*2.+sm*.8,.15),0.).b*.25+M(vec3(cw.x*.16+sm*.5,cw.y*.80+bend*4.+sm*1.6,.35),0.).b*.11+wisp*.20;
float ribs=M(vec3(cw.x*.55,cw.y*.09,.8),0.).g;
float patches=smoothstep(.40,.74,M(vec3(cw*.010+.4,.7),0.).b*.7+wisp*.3);
ice=smoothstep(.40,.80,comb+(ribs-.5)*.10*smoothstep(.45,.6,bend))*patches*min(1.4,cirrus)*smoothstep(.02,.20,y);
sky=mix(sky,lampColor*(.05+.5*phase(mu,.72))+zenith*1.6,min(.8,ice*.62));
}
vec3 sum=vec3(0.);float T=1.;
#ifdef FUNNEL
funnels(d,jitter,sum,T);solid=1.-T;
#endif
vec3 under=vec3(grey(zenith))*mix(1.2,.55,towers)+zenith*.25;
thick=mix(.80,4.2,towers)*mix(1.,.85,cover);
float dip=0.;for(int i=0;i<count;i++)dip=max(dip,spout[i].z*(.13+.10*min(2.,spout[i].w))*2.1);
float b0=base*(1.-dip)-.22*smoothstep(.55,.95,cover),b=R*d.y,t0=-b+sqrt(b*b+2.*R*b0+b0*b0),e=base+thick,t1=-b+sqrt(b*b+2.*R*e+e*e);
if(curtain>.01&&T>.02){
float far_=min(t0,16.);const int S=CURTAIN;float ds=(far_-1.2)/float(S);
if(ds>0.)for(int i=0;i<S;i++){
float t=1.2+(float(i)+jitter)*ds;vec3 p=vec3(d.x,0.,d.z)*t;p.y=d.y*t;if(p.y>base)break;
vec2 q=p.xz-wind*time;float slant=(base-p.y)*.25;q+=wind*30.*slant;
float cell=smoothstep(.50,.72,M(vec3(q*.050+.13,.62),0.).b);if(cell<=0.)continue;
float line=M(vec3(q.x*1.3,p.y*.10+clock*.05,q.y*1.3),0.).g*.6+M(vec3(q*.33,.4),0.).r*.6;
float rho=curtain*cell*smoothstep(.25,1.,line)*mix(1.,.55,p.y/base);
over(sum,T,mix(under*.62,clear(normalize(vec3(d.x,.06,d.z)))*.55,1.-exp(-t*.06)),1.-exp(-rho*ds*.55));
}
}
if(T>.01){
t1=min(t1,t0+mix(34.,10.,smoothstep(.0,.35,d.y)));
float seen=0.,wsum=0.,gloom=mix(1.,mix(.50,.17,towers),smoothstep(.52,.94,cover));
float glare=mix(phase(mu,.62),phase(mu,-.18),.36)+.45*pow(max(0.,mu),90.);
float t=t0,dsw=max(FINE,t0*.0105*FINE/.045);t+=jitter*dsw*3.;float leap=cover>.8&&count==0?3.:2.2;bool inside=false;int idle=0;vec3 cloud=vec3(0.);
for(int i=0;i<STEPS;i++){
if(t>t1||T<.012)break;
float ds=max(FINE,t*.0105*FINE/.045);vec3 p=vec3(0.,R,0.)+d*t;float r=length(p),h=(r-R-base)/thick;vec3 q=vec3(p.x,r-R,p.z);
float lod=clamp(log2(t*LODK),0.,3.5);
float rho=body(q,h,lod,!inside?0:t<9.?DETAIL:min(DETAIL,2));
if(!inside){if(rho>0.){inside=true;idle=0;t=max(t0,t-ds*leap);}else t+=ds*leap;continue;}
if(rho<=.002){if(++idle>5)inside=false;t+=ds;continue;}
idle=0;
float od=0.,s=.045,at=0.;
float open=0.,low=0.;
for(int j=0;j<LIGHT+2;j++){
bool ray=j<LIGHT;vec3 l;float hh,lo=lod+1.;int f=0;
if(ray){at+=s;l=q+lamp*at;hh=h+lamp.y*at/thick;lo=lod+.4;f=j<2?2:j<3?1:0;if(hh>=1.||hh<=-.9){s*=1.85;continue;}}
else{float k=j==LIGHT?.17:-.10;l=q+vec3(0.,k*thick,0.);hh=min(h+k,1.);}
float v=body(l,hh,lo,f);
if(ray){od+=v*s;s*=1.85;}else if(j==LIGHT)open=v;else low=v;
}
od*=9.5;
vec3 lit=vec3(0.);float A=1.,B=1.,C=1.;
for(int k=0;k<4;k++){lit+=A*exp(-od*B)*mix(.0796,glare,C);A*=.56;B*=.30;C*=.5;}
lit*=lampColor*2.9*mix(1.,.45+.65*(1.-exp(-rho*6.)),.85);
vec3 soft=mix(zenith,vec3(grey(zenith)),.42);
float hh0=clamp(h,0.,1.);vec3 amb=soft*((.72+1.6*hh0)*exp(-open*1.05)+.34)+lampColor*max(0.,lamp.y)*.026*exp(-low*.9)*(1.-hh0*.6);
vec3 L=(lit+amb*1.42)*gloom;
for(int s=0;s<count;s++){vec2 e=q.xz-spout[s].xy-mood[s].zw;float w=spout[s].w;L*=1.-spout[s].z*mix(.80,.58,smoothstep(.55,.9,cover))*exp(-dot(e,e)/(.10+.16*w*w))*smoothstep(.75,.05,h);}
float al=1.-exp(-rho*ds*14.);
cloud+=T*al*L;seen+=T*al*t;wsum+=T*al;T*=1.-al;t+=ds;
}
if(wsum>.05){float fill=T*smoothstep(.80,.93,cover)*smoothstep(.09,.26,d.y),m=1.+fill/wsum;cloud*=m;seen*=m;wsum*=m;T-=fill;}
if(wsum>1e-4){float far_=1.-exp(-(seen/wsum)*(.011+.032*mist));cloud=mix(cloud,sky*wsum,far_);}
sum+=cloud;
#ifndef FUNNEL
solid=wsum>.02?min(1.,seen/wsum/6.):1.;
#endif
}
vec4 o=vec4(sky*T+sum,T);
float gl=mix(1.,mix(.50,.17,towers),smoothstep(.52,.94,cover));
float low=exp(-y*(30.-min(27.6,mist*10.)))*(1.-exp(-mist*.8));
#ifdef FUNNEL
low*=1.-solid*.8;
#endif
vec3 veil=mix(clear(normalize(vec3(d.x,.10,d.z)))*(.9-.5*cover),(lampColor*.045*(1.+5.*pow(max(0.,mu),6.))+zenith*1.1)*mix(1.,.55,cover)*mix(1.,gl*1.6,smoothstep(.6,.95,cover)),.65);
o.rgb=mix(o.rgb,veil,low);o.a*=(1.-low*.85)*(1.-ice*.4);
return vec4(max(vec3(0.),o.rgb),o.a);
}`,on=(r,o,t,e,a,n,s)=>`#define STEPS ${r}
#define LIGHT ${o}
#define DETAIL ${t}
#define FINE ${e.toFixed(4)}
#define LODK ${a.toFixed(4)}
${n?`#define FUNNEL
`:""}#define CURTAIN ${s}
`,Jn=r=>on(r?56:80,r?4:5,1,r?.105:.08,.11,!0,6)+tn+`
uniform vec2 size;out vec4 o;
void main(){vec2 uv=gl_FragCoord.xy/size;float a=(uv.x-.5)*6.2831853,y=uv.y*uv.y,xz=sqrt(1.-y*y),s;
float j=.38+.24*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
o=heaven(vec3(sin(a)*xz,y,-cos(a)*xz),j,s);}`,Za=on(128,6,3,.04,.055,!1,12)+tn+`
uniform mat4 inverseView;uniform vec2 lens,full,nudge;uniform float every,turn;
layout(location=0) out vec4 o;layout(location=1) out vec4 o1;
void main(){
vec2 c=(floor(gl_FragCoord.xy)*every+nudge+.5)/full*2.-1.;vec3 d=normalize(mat3(inverseView)*vec3(c*lens,-1.));
if(d.y<-.006){o=vec4(clear(normalize(vec3(d.x,.0006,d.z))),1.);o1=vec4(0.);return;}
float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+turn*.61803399),s;
o=heaven(normalize(vec3(d.x,max(d.y,.0004),d.z)),j,s);o1=vec4(s);
}`,es=`
uniform sampler2D now,nowS,past,pastS;uniform mat4 inverseView,before;uniform vec2 lens,full,part,nudge;uniform float every,fresh;
layout(location=0) out vec4 o;layout(location=1) out vec4 o1;
vec4 cubic(sampler2D m,vec2 uv){
vec2 s=uv*full,c=floor(s-.5)+.5,f=s-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2;
vec2 a=(c-1.)/full,b=(c+w2/w)/full,e=(c+2.)/full;
vec4 r=textureLod(m,vec2(b.x,a.y),0.)*w.x*w0.y+textureLod(m,vec2(a.x,b.y),0.)*w0.x*w.y+textureLod(m,b,0.)*w.x*w.y+textureLod(m,vec2(e.x,b.y),0.)*w3.x*w.y+textureLod(m,vec2(b.x,e.y),0.)*w.x*w3.y;
return r/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y);
}
void main(){
vec2 at=gl_FragCoord.xy-.5,l=(at-nudge)/every;ivec2 q=ivec2(clamp(floor(l+.5),vec2(0.),part-1.));
vec4 mean=vec4(0.),sq=vec4(0.);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec4 v=texelFetch(now,clamp(q+ivec2(x,y),ivec2(0),ivec2(part)-1),0);mean+=v;sq+=v*v;}
mean/=9.;vec4 dev=sqrt(max(vec4(0.),sq/9.-mean*mean));
vec2 lu=(l+.5)/part;vec4 smooth_=textureLod(now,lu,0.);float ss=textureLod(nowS,lu,0.).r;
vec3 d=mat3(inverseView)*vec3((gl_FragCoord.xy/full*2.-1.)*lens,-1.);vec4 p=before*vec4(d,0.);vec2 u=p.xy/p.w*.5+.5;
bool lost=p.w<=0.||any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))||fresh>.5;
if(lost){o=smooth_;o1=vec4(ss);return;}
bool mine=all(equal(vec2(q)*every+nudge,at));
vec4 mem=clamp(cubic(past,u),mean-dev*1.6-.0005,mean+dev*1.6+.0005);
float a=mine?.26:.030;vec4 v=mine?texelFetch(now,q,0):smooth_;
o=max(vec4(0.),mix(mem,v,a));o1=vec4(mix(textureLod(pastS,u,0.).r,ss,.12));
}`,ts=on(1,1,1,.05,.1,!1,1)+tn+`
out vec4 o;
void main(){
vec2 p=(gl_FragCoord.xy/256.-.5)*32.;thick=mix(.80,4.2,towers)*mix(1.,.85,cover);
float od=0.,rise=max(.12,lamp.y);const int S=7;
for(int i=0;i<S;i++){float h=(float(i)+.5)/float(S)*.8,y=base+h*thick;od+=body(vec3(p.x+lamp.x/rise*y,y,p.y+lamp.z/rise*y),h,1.,0);}
o=vec4(exp(-od*thick*.8/float(S)/rise*4.2));
}`,os=`
uniform sampler2D a;uniform vec2 sun,size;uniform float ratio;out vec4 o;
void main(){
vec2 u=gl_FragCoord.xy/size,d=(sun-u)/28.;float s=0.,w=0.,k=1.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
for(int i=0;i<28;i++){vec2 q=u+d*(float(i)+j);float v=textureLod(a,clamp(q,vec2(.002),vec2(.998)),0.).a;s+=v*v*k;w+=k;k*=.965;}
vec2 e=(sun-u)*vec2(ratio,1.);s/=w;
o=vec4(s*exp(-dot(e,e)*1.5));
}`;function Zn(r){let{gl:o}=r,t=r.program(De,Za),e=r.program(De,es),a=r.program(De,ts),n=r.program(De,os),s=Qn(r),i=r.texture(o.TEXTURE_2D,o.RGBA8,256,256,0,{mips:!0}),c=r.frame([[i]]),f=(N,G)=>{let F=[r.texture(o.TEXTURE_2D,o.RGBA16F,N,G),r.texture(o.TEXTURE_2D,o.R8,N,G)];return{t:F,f:r.frame(F.map(k=>[k]))}},m=0,d=0,h=0,p=0,u=0,E,y=[],x=0,T=0,S=!0,M,w,P=new Float32Array(16);function q(N){N&&(r.free(...N.t),r.drop(N.f))}function j(N,G,F){(N!==m||G!==d)&&(y.forEach(q),M&&(r.free(M),r.drop(w)),y=[f(N,G),f(N,G)],S=!0,M=r.texture(o.TEXTURE_2D,o.RGBA16F,Math.ceil(N/4),Math.ceil(G/4)),w=r.frame([[M]])),(N!==m||G!==d||F!==h)&&(q(E),h=F,p=Math.ceil(N/F),u=Math.ceil(G/F),E=f(p,u)),m=N,d=G}return{shade:i,ready:()=>t.done()&&e.done()&&a.done()&&n.done()&&s.ready(),storm:s,get sky(){return y[x].t[0]},get solid(){return y[x].t[1]},get shaft(){return M},reset(){S=!0},shadow(N){r.pass(a,c,256,256,N),r.mips(i)},rays(N,G,F,k){j(G,F,h||2),r.pass(n,w,Math.ceil(m/4),Math.ceil(d/4),{a:k,sun:N,size:[Math.ceil(m/4),Math.ceil(d/4)],ratio:m/d})},run(N,G,F,k,B,z,V,I){j(N,G,F);for(let oe=0;oe<I;oe++){let J=F*F,re=(T*(F===3?4:F===4?7:F===2?3:1)+(F===2?(T&2)>>1:0))%J,X=F===2?[[0,0],[1,1],[1,0],[0,1]][T%4]:[re%F,Math.floor(re/F)],b={inverseView:B,lens:z,full:[N,G],part:[p,u],nudge:X,every:F};r.pass(t,E.f,p,u,{...k,...b,turn:T%64});let le=1-x;r.pass(e,y[le].f,N,G,{...b,now:E.t[0],nowS:E.t[1],past:y[x].t[0],pastS:y[x].t[1],before:P,fresh:+S}),x=le,T++,S=!1,P.set(V)}}}}var It=`
uniform sampler2D domeA,domeB;uniform float domeMix,domeWide;
vec4 domeAt(vec3 d,float lod){
vec2 uv=vec2(atan(d.x,-d.z)*.15915494+.5,sqrt(max(d.y,0.)/length(d)));
return mix(textureLod(domeA,uv,lod),textureLod(domeB,uv,lod),domeMix);
}
vec4 domeSoft(vec3 d,float spread){return domeAt(d,max(0.,log2(max(1e-5,spread*domeWide*.25))));}
`,rs=`
uniform vec3 lampA,lampB;uniform float powerA,powerB,mist;
const vec3 RAY=vec3(.0058,.0135,.0331),OZ=vec3(.00065,.00188,.000085);
vec3 depths(float h,float mu){
vec3 p=vec3(0.,6360.+h,0.),d=vec3(sqrt(max(0.,1.-mu*mu)),mu,0.);
float b=dot(p,d),c=dot(p,p)-6460.*6460.,t=-b+sqrt(max(0.,b*b-c)),x=0.;vec2 s=vec2(0.);float o=0.;
for(int i=0;i<8;i++){
float a=(float(i)+.5)/8.,w=t*2.*a/8.;x=t*a*a;
float y=max(0.,length(p+d*x)-6360.);
s+=vec2(exp(-y/8.),exp(-y/1.2))*w;o+=max(0.,1.-abs(y-25.)/15.)*w;
}
float close=smoothstep(-.012,.012,mu+sqrt(max(0.,2.*h/6360.)));
return RAY*s.x+.0044*(.95+1.6*mist)*s.y+OZ*o+(1.-close)*50.;
}
`,ns=rs+`
out vec4 o;
void main(){
vec2 uv=gl_FragCoord.xy/vec2(256.,128.);
float a=(uv.x-.5)*6.2831853,y=uv.y*uv.y;vec3 d=vec3(sin(a)*sqrt(1.-y*y),y,-cos(a)*sqrt(1.-y*y));
float b=6360.2*d.y,t=-b+sqrt(b*b-(6360.2*6360.2-6460.*6460.));
vec3 sum=vec3(0.),od=vec3(0.);float mist_=.0044*(.95+1.6*mist);
for(int i=0;i<18;i++){
float u=(float(i)+.5)/18.,w=t*2.*u/18.,x=t*u*u;
vec3 p=vec3(0.,6360.2,0.)+d*x;float r=length(p),h=max(0.,r-6360.);
float rr=exp(-h/8.),mm=exp(-h/1.2);
vec3 ext=(RAY*rr+mist_*mm*1.1+OZ*max(0.,1.-abs(h-25.)/15.))*w;
vec3 mid=od+ext*.5;od+=ext;
for(int j=0;j<2;j++){
vec3 L=j==0?lampA:lampB;float P=j==0?powerA:powerB;
if(P<1e-5)continue;
float c=dot(d,L),g=.78;
float pr=.0597*(1.+c*c),pm=.0796*(1.-g*g)*pow(1.+g*g-2.*g*c,-1.5)*.85+.012;
vec3 T=exp(-mid-depths(h,dot(p,L)/r));
vec3 more=exp(-(mid+depths(h,max(.02,dot(p,L)/r+.12))*.45))*.055*smoothstep(-.14,.12,L.y);
sum+=P*w*(RAY*rr*(pr*T+more)+mist_*mm*(pm*T+more));
}
}
o=vec4(sum,1.);
}`,as=`
uniform float slice;out vec4 o;
uint mixer(uvec3 q){uint n=q.x*1597334677u^q.y*3812015801u^q.z*2798796415u;n=(n^(n>>16u))*2246822519u;n=(n^(n>>13u))*3266489917u;return n^(n>>16u);}
vec3 h3(ivec3 c,int m){uint n=mixer(uvec3((c%m+m)%m)+uvec3(m*17));return vec3(uvec3(n,n>>10u,n>>20u)&1023u)/1023.;}
float worley(vec3 p,int m){
p*=float(m);ivec3 c=ivec3(floor(p));vec3 f=fract(p);float d=9.;
for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 r=vec3(x,y,z)+h3(c+ivec3(x,y,z),m)-f;d=min(d,dot(r,r));}
return 1.-sqrt(d);
}
float value(vec3 p,int m){
p*=float(m);ivec3 c=ivec3(floor(p));vec3 f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);float s=0.;
for(int i=0;i<8;i++){ivec3 q=ivec3(i&1,(i>>1)&1,i>>2);vec3 g=h3(c+q,m)*2.-1.,w=mix(1.-u,u,vec3(q));s+=dot(g,f-vec3(q))*w.x*w.y*w.z;}
return s;
}
void main(){
vec3 p=vec3(gl_FragCoord.xy,slice+.5)/128.;
float perlin=.5+.9*(value(p,4)+.5*value(p,8)+.25*value(p,16)+.12*value(p,32));
float w1=worley(p,4)*.6+worley(p,8)*.28+worley(p,16)*.12;
float w2=worley(p,10)*.58+worley(p,20)*.29+worley(p,38)*.13;
float billow=clamp((perlin-(1.-w1)*.62)/.72,0.,1.);
o=vec4(billow,w2,clamp(perlin,0.,1.),worley(p,5)*.65+worley(p,11)*.35);
}`;function ta(r,o){let{gl:t}=r,e=o?1024:2048,a=e/4,n=128,s=r.texture(t.TEXTURE_2D,t.RGBA16F,256,128,0),i=r.frame([[s]]);t.bindTexture(t.TEXTURE_2D,s.id),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.REPEAT);let c=r.texture(t.TEXTURE_3D,t.RGBA8,128,128,128,{wrap:t.REPEAT,mips:!0}),f=r.program(De,as),m=r.program(De,ns),d=r.program(De,Jn(o)),h=[0,1,2].map(()=>{let D=r.texture(t.TEXTURE_2D,t.RGBA16F,e,a,0,{mips:!0});return t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.REPEAT),{t:D,f:r.frame([[D]])}}),p=[0,1,2],u=-1,E=1,y=!1,x={};function T(D,ae){let ce=Math.max(-.05,D),ve=6360,de=ve*ce,Ce=-de+Math.sqrt(de*de-(ve*ve-6460*6460)),Ie=0,R=0,te=0;for(let A=0;A<24;A++){let $=(A+.5)/24,ie=Ce*2*$/24,W=Ce*$*$,ne=Math.sqrt(ve*ve+W*W+2*ve*W*ce)-ve;if(ne<-.5)return[0,0,0];Ie+=Math.exp(-Math.max(0,ne)/8)*ie,R+=Math.exp(-Math.max(0,ne)/1.2)*ie,te+=Math.max(0,1-Math.abs(ne-25)/15)*ie}let se=.0044*(.95+1.6*ae);return[[.0058,65e-5],[.0135,.00188],[.0331,85e-6]].map(([A,$])=>Math.exp(-(A*Ie+se*R+$*te)))}let S=new Float32Array(12),M=new Float32Array(12),w={sun:[0,1,0],lamp:[0,1,0],color:[1,1,1],zenith:[.1,.2,.4],night:0,direct:1};function P(D){let ae=Math.PI/180,ce=D.sun*ae,ve=D.azimuth*ae,de=[Math.cos(ce)*Math.sin(ve),Math.sin(ce),-Math.cos(ce)*Math.cos(ve)],Ce=Math.max(.17,Math.min(.62,-ce*.85)),Ie=[Math.cos(Ce)*Math.sin(ve),Math.sin(Ce),-Math.cos(Ce)*Math.cos(ve)],R=(_,U,pe)=>{let ee=Math.max(0,Math.min(1,(pe-_)/(U-_)));return ee*ee*(3-2*ee)},te=R(-4,-12,D.sun),se=D.sun>-5,A=20,$=.34*te,ie=T(se?de[1]:Ie[1],D.mist),W=se?A*R(-2.2,.6,D.sun):$;w.sun=de,w.lamp=se?de:Ie,w.night=te,w.color=ie.map((_,U)=>_*W*(se?1:[.66,.85,1.2][U]));let ne=T(se?de[1]+.02:Ie[1],D.mist*.5).map((_,U)=>_*(se?A*R(-5,-.5,D.sun):$)*(se?1:[.66,.85,1.2][U])),ue=Math.max(0,de[1]),C=se||te<1?20*(.0105*Math.sqrt(ue+.004)+.0016*R(-9,3,D.sun)):0;return w.zenith=[.5*C+.0016*$+8e-4*te,.95*C+.0034*$+.0011*te,1.75*C+.0068*$+.0021*te],w.direct=Math.exp(-5.2*Math.max(0,D.cover-.25)**1.25),x={lampA:de,lampB:Ie,powerA:D.sun>-19?A:0,powerB:$,mist:D.mist,lamp:w.lamp[1]<.02?[w.lamp[0],.02,w.lamp[2]]:w.lamp,lampColor:ne,zenith:w.zenith,cover:D.cover,towers:D.towers,cirrus:D.cirrus,aurora:D.aurora,dim:te,size:[e,a],air:s,matter:c,base:1.08-.46*R(.6,.95,D.cover)*(.35+.65*D.towers)*(1-.62*Math.min(1,D.spouts||0)),curtain:D.rain*R(.3,.7,D.towers)*1.2,direct:w.direct,spout:S,mood:M,pace:0,gust:0,hurry:!1,still:!1,count:S[10]>.01?3:S[6]>.01?2:S[2]>.01?1:0},w}function q(){if(!y){for(let D=0;D<128;D++)r.pass(f,r.frame([[c,D]]),128,128,{slice:D});r.mips(c),y=!0}r.pass(m,i,256,128,x)}let j=r.texture(t.TEXTURE_2D,t.RGBA32F,1,1,0,{filter:t.NEAREST}),N=r.frame([[j]]),G=r.program(De,"uniform sampler2D a;out vec4 o;void main(){vec3 s=vec3(0.);float w=0.;for(int i=0;i<8;i++){float v=(float(i)+.5)/8.;vec3 c=vec3(0.);for(int j=0;j<8;j++)c+=textureLod(a,vec2((float(j)+.5)/8.,v),7.).rgb;s+=c/8.*v;w+=v;}o=vec4(s/w,1.);}"),F=t.createBuffer();t.bindBuffer(t.PIXEL_PACK_BUFFER,F),t.bufferData(t.PIXEL_PACK_BUFFER,16,t.STREAM_READ),t.bindBuffer(t.PIXEL_PACK_BUFFER,null);let k=null,B=-1,z=-1,V=new Float32Array(4),I=()=>.2126*V[0]+.7152*V[1]+.0722*V[2];function oe(D,ae){if(!(k&&!ae)){if(r.pass(G,N,1,1,{a:D}),ae){t.readPixels(0,0,1,1,t.RGBA,t.FLOAT,V),z=B=I();return}t.bindBuffer(t.PIXEL_PACK_BUFFER,F),t.readPixels(0,0,1,1,t.RGBA,t.FLOAT,0),t.bindBuffer(t.PIXEL_PACK_BUFFER,null),k=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0)}}function J(D,ae){k&&t.clientWaitSync(k,0,0)!==t.TIMEOUT_EXPIRED&&(t.bindBuffer(t.PIXEL_PACK_BUFFER,F),t.getBufferSubData(t.PIXEL_PACK_BUFFER,0,V),t.bindBuffer(t.PIXEL_PACK_BUFFER,null),t.deleteSync(k),k=null,z=I()),B+=(z-B)*(1-Math.exp(-ae*D))}let re={},X=!1;function b(D){D=Math.min(D,n-u),t.enable(t.SCISSOR_TEST),t.scissor(u*e/n,0,D*e/n,a),r.pass(d,h[p[2]].f,e,a,re),t.disable(t.SCISSOR_TEST),u+=D,u>=n&&(r.mips(h[p[2]].t),oe(h[p[2]].t,!1),X=!0,u=-1)}function le(){p=[p[1],p[2],p[0]],X=!1,E=0}return{light:w,aim:P,measure:oe,rest:!1,spouts:S,moods:M,get current(){return x},get level(){return B},get uniforms(){return{domeA:h[p[0]].t,domeB:h[p[1]].t,domeMix:Math.min(1,E),domeWide:e}},matter:c,warm(){q(),re={...x,time:0,clock:0,wind:[.01,.006]},u=0,b(1),u=-1},now(D,ae,ce){q(),re={...x,time:D,clock:ae,wind:ce};for(let ve=0;ve<2;ve++)u=0,b(n),le();E=1,k&&(t.deleteSync(k),k=null),oe(h[p[1]].t,!0)},run(D,ae,ce,ve,de){let Ce=de?.7:3.6;if(this.rest){J(ce,de?3.6:1.1);return}if(E+=ce/Ce,J(ce,de?3.6:1.1),E>=1&&X){let Ie=Math.min(.2,E-1);le(),E=Ie}u<0&&!X&&(q(),re={...x,spout:S.slice(),mood:M.slice(),time:D+Ce*(2-Math.min(1,E)),clock:ae+Ce*(2-Math.min(1,E)),wind:ve},u=0),u>=0&&b(Math.max(1,Math.ceil(n*ce/(Ce*.85))))}}}var rn=r=>r.toFixed(4),zt=`
const vec3 TILE=vec3(${qt.map(rn).join()});
const vec3 WIN=vec3(${ko.map(rn).join()});
#define AT(p,i) vec3((p)/TILE[i]+${rn(.5/Me)},float(i))
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec2 hash2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
`,nn=`
uniform sampler2DShadow shadowMap;uniform mat4 shadowMatrix;uniform float shadowOn;
float shadowAt(vec3 p,float soft){
vec4 q=shadowMatrix*vec4(p,1.);vec3 s=q.xyz*.5+.5;
vec2 e=abs(s.xy-.5);if(max(e.x,e.y)>.495||s.z>1.)return 1.;
float t=0.,a=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
for(int i=0;i<9;i++){float r=sqrt((float(i)+.5)/9.),b=a+float(i)*2.39996;t+=texture(shadowMap,vec3(s.xy+vec2(cos(b),sin(b))*r*soft,s.z-.0011));}
return mix(1.,t/9.,shadowOn);
}`,oa=`
out vec4 o;
float h1(ivec2 c,int m){c=(c%m+m)%m;uint n=uint(c.x)*1597334677u^uint(c.y)*3812015801u^uint(m)*977u;n=(n^(n>>15u))*2246822519u;n^=n>>13u;n*=3266489917u;return float((n^(n>>16u))&65535u)/65535.;}
float value(vec2 p,int m){p*=float(m);ivec2 c=ivec2(floor(p));vec2 u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h1(c,m),h1(c+ivec2(1,0),m),u.x),mix(h1(c+ivec2(0,1),m),h1(c+ivec2(1,1),m),u.x),u.y);}
vec2 cells(vec2 p,int m){p*=float(m);ivec2 c=ivec2(floor(p));vec2 q=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 t=ivec2(x,y);vec2 r=vec2(t)+vec2(h1(c+t,m),h1(c+t+ivec2(71,13),m))-q;float d=dot(r,r);if(d<a){b=a;a=d;}else b=min(b,d);}return sqrt(vec2(a,b));}
void main(){
vec2 p=gl_FragCoord.xy/512.;
vec2 w=vec2(value(p,7)+.5*value(p,15),value(p+.37,7)+.5*value(p+.37,15))*.055;
vec2 a=cells(p+w,9),b=cells(p+w*1.6,21),c=cells(p+w,47);
float net=(1.-smoothstep(.0,.30,a.y-a.x))*.62+(1.-smoothstep(.0,.36,b.y-b.x))*.42+(1.-smoothstep(.0,.42,c.y-c.x))*.22;
float froth=.45*value(p,24)+.3*value(p,58)+.25*value(p,120);
float soft=.5*value(p,3)+.27*value(p,7)+.14*value(p,15)+.09*value(p,31);
float grain=.4*value(p+.21,5)+.3*value(p+.21,11)+.2*value(p+.21,23)+.1*value(p+.21,47);
o=vec4(clamp(net,0.,1.),froth,soft,grain);
}`,Fo=16,Ao=320,eo=26,an=zt+fo+`@v
layout(location=0) in vec2 grid;
uniform sampler2DArray shape;uniform sampler2D localMap,foamNear;uniform float hs;uniform mat4 viewProjection;uniform vec2 centre;uniform float turns[${Fo}];uniform float reach;
out vec3 world;out vec2 rest;
void main(){
float t=grid.x,curve=1.-exp(-t*18.),stretch=pow(t,16.);
float r=t<=0.?0.:.25*exp(3.8*t+1.98*curve+5.692103*t*stretch);
float step_=r*max((3.8+35.64*(1.-curve)+96.77*stretch)/${Ao}.,6.2832/${Fo*eo}.);
float a=(turns[gl_InstanceID]+grid.y)*6.28318530718/${Fo}.;
rest=centre+r*vec2(sin(a),-cos(a));@s
vec3 d=vec3(0.);
for(int i=0;i<3;i++){
float lod=max(0.,log2(step_*${Me}./TILE[i])+.35);
if(lod<7.5&&!(i==2&&lod>3.5))d+=textureLod(shape,AT(rest,i),lod).xyz*(1.-smoothstep(5.5,7.5,lod));
}
@a
world=vec3(rest.x,0.,rest.y)+d;
if(r<26.)world.y+=(.03+.036*hs)*smoothstep(.0,.9,textureLod(foamNear,(rest-vec2(0.,-4.97))/56.+.5,max(2.6,log2(step_*18.)+.5)).x)*smoothstep(26.,20.,r);
vec2 u=(world.xz-WIN.xy)/WIN.z+.5,e=abs(u-.5);
if(max(e.x,e.y)<.5){
world.y+=textureLod(localMap,u,max(0.,log2(step_*float(textureSize(localMap,0).x)/WIN.z))).x*smoothstep(.5,.42,max(e.x,e.y));
for(int j=0;j<5;j++)if(raft[j].w>.5){
vec2 q=world.xz-raft[j].xz;float R=length(q);
if(R<.93){float top=raft[j].y-dot(lean[j].xz,q)/lean[j].y+.10;world.y-=max(0.,world.y-top)*(1.-smoothstep(.60,.93,R));}
}
}
@t
gl_Position=viewProjection*vec4(world,1.);@u
}`,Io=`
uniform vec3 eye,lamp,lampColor,zenith,tint,absorb;uniform float depth;
`,sn=`
float dropSize(float a,float rain,float scale){return mix(.013,.058,pow(a,mix(3.,.9,smoothstep(.05,.8,rain))))*(.72+.4*rain)*scale;}
const float BUBBLE=.87;
vec4 dropWay(float c){
vec4 w=c<.30?vec4(1.,1.,.8,1.):c<.50?vec4(.38,.66,.5,1.45):c<.66?vec4(.50,1.42,.7,.55):c<BUBBLE?vec4(1.15,.88,3.0,.75):vec4(.42,.95,.5,0.);
float f=fract(c*37.7),g=fract(c*91.3);return w*vec4(.72+.56*f,.82+.36*g,.6+.8*f,.7+.6*g);
}
float crownLife(float S){return .12+1.5*S;}
float crownRing(float S,float x,vec4 way){return S*(.30+.85*sqrt(x))*way.y;}
vec2 jetTime(float S,float T,float b,vec4 way){return vec2((T-.085-1.1*S)/(3.*sqrt(S*(2.+2.6*b)*max(.2,way.w)/4.905)),step(.30,b)*step(.018,S)*step(.05,way.w));}
float swell(float r,float S,float T,float b,vec4 way){
float x=T/crownLife(S),d=0.;
if(x<1.){float e=sin(3.1416*pow(x,.55))*min(1.,.45+.6*way.x),R=crownRing(S,x,way),w=.55*S,s=(r-R)/w,c=.6*R;d+=(-.62*s*exp(-s*s)+.80*S*r/(c*c)*exp(-r*r/(c*c)))*e*(r<R?.8:1.);}
vec2 j=jetTime(S,T,b,way);
if(j.y>.5&&j.x>0.&&j.x<1.){float w=.62*S;d-=1.5*r/w*exp(-r*r/(w*w))*4.*j.x*(1.-j.x);}
return d;
}
`,ra=zt+fo+`
uniform sampler2DArray slope;uniform sampler2D localMap;uniform vec3 lamp;uniform float depth,sizeG;
out vec2 from,to;out float block;
void main(){
int q=gl_VertexID/6,k=gl_VertexID%6,G=int(sizeG);
vec2 c=vec2(q%G,q/G)+vec2(k==1||k==2||k==4?1.:0.,k>=2&&k!=3?1.:0.);
vec2 u=c/sizeG,p=(u-.5)*WIN.z+WIN.xy;
float lod=log2(WIN.z/sizeG*${Me}./TILE.z);
vec2 s=textureLod(slope,AT(p,0),0.).xy+textureLod(slope,AT(p,1),0.).xy+textureLod(slope,AT(p,2),max(0.,lod)).xy*.8+textureLod(localMap,u,0.).yz*1.15;
vec3 n=normalize(vec3(-s.x,1.,-s.y)),r=refract(-lamp,n,.75),flat_=refract(-lamp,vec3(0.,1.,0.),.75);
from=p;to=p+(r.xz/max(.2,-r.y)-flat_.xz/max(.2,-flat_.y))*depth;
block=1.;
gl_Position=vec4((to-WIN.xy)/WIN.z*2.,0.,1.);
}`,na=zt+fo+`
in vec2 from,to;in float block;out vec4 o;
void main(){
vec2 a=dFdx(from),b=dFdy(from),c=dFdx(to),d=dFdy(to);
float gain=min(14.,abs(a.x*b.y-a.y*b.x)/max(1e-9,abs(c.x*d.y-c.y*d.x))),shade=1.;
for(int j=0;j<5;j++)if(raft[j].w>.5){float r;hull(j,from,r);shade*=smoothstep(.86,.95,r);}
o=vec4(gain*shade,0.,0.,1.);
}`,ln=zt+fo+It+nn+Io+sn+`
in vec3 world;in vec2 rest;out vec4 o;
uniform sampler2DArray slope;uniform sampler2D foamNear,foamWide;uniform float surf;uniform sampler2D localMap,busy,laceMap,sceneMap,mirrorMap,causticMap;
uniform vec4 blow;uniform vec2 screen;uniform float lost[16];
uniform float time,hs,sparkle,mist,rain,glow,whitecaps,windSpeed,night,seabed,flash,ripples,far;uniform vec3 fogColor,flashDir,lampRaw;uniform sampler2D shadeMap;uniform vec4 spout[3];uniform float shaded;uniform mat4 view;
vec3 bedColor(vec2 p,out float rough){
vec4 a=texture(laceMap,p*.031),b=texture(laceMap,p*.17+a.zw*.3);
float marks=sin((p.x*.8+p.y*.6)*13.+a.z*21.+b.z*5.)*.5+.5;
vec3 sand=mix(vec3(.60,.50,.34),vec3(.86,.78,.60),.25+.55*b.z+.2*marks*(.4+a.w));
float weed=smoothstep(.56,.70,a.w+.16*(b.w-.5));
float reef=smoothstep(.60,.71,texture(laceMap,p*.047+.31).z+.2*(b.z-.5));
vec3 rock=mix(vec3(.16,.15,.10),vec3(.38,.29,.19),b.w)*(.55+.8*texture(laceMap,p*.61).w);
rough=reef;
return mix(mix(sand,vec3(.10,.17,.08)*(.6+.9*b.w),weed*.75),rock,reef);
}
vec2 drops(vec2 p,float w,out float crown){
vec2 s=vec2(0.);crown=0.;
for(int i=0;i<3;i++){
float size=i==0?.34:i==1?.21:.13;vec2 q=p/size+float(i)*17.3,c=floor(q);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
vec2 t=c+vec2(x,y);float ph=hash(t+3.7),k=time*(1.15+.5*ph)+ph*9.,n=floor(k),a=fract(k);
vec2 h=hash2(t+n*7.13);if(hash(t+n*3.1)>rain*1.1)continue;
vec2 d=q-t-.2-.6*h;float r=length(d),R=a*1.25,z=(r-R)*16.;
float amp=(1.-a)*(1.-a)*exp(-z*z*.09)*smoothstep(1.4,.9,r);
s+=d/max(r,.02)*sin(z)*amp;
if(i<2){
float m=r*size,T=a/(1.15+.5*ph);
if(m<.16&&T<.52){float S=dropSize(hash(t+n*5.71),rain,i==0?1.:.66);if(S>.009)s+=d/max(r,.001)*swell(m,S,T,hash(t+n*2.37),dropWay(hash(t+n*8.3)))*2.17;}
}else crown+=smoothstep(.13,.02,r)*smoothstep(.12,.0,a);
}
}
return s*.46*w;
}
vec3 spumeAt(vec2 x){
vec2 c=x-vec2(0.,-4.97),e=abs(c);float r=max(e.x,e.y),near=smoothstep(27.4,22.,r);
vec3 a=vec3(0.);
if(near>0.)a=texture(foamNear,c/56.+.5).xyz;
if(near<1.){
vec2 dx=dFdx(x)/360.,dy=dFdy(x)/360.;vec3 b;
if(r<150.)b=textureGrad(foamWide,c/360.+.5,dx,dy).xyz;
else{
vec2 q=c-250.*floor(c/250.+.5),k=smoothstep(95.,155.,abs(q))*.5,o=q-250.*sign(q);k*=step(abs(o),vec2(176.));
vec3 m0=mix(textureGrad(foamWide,q/360.+.5,dx,dy).xyz,textureGrad(foamWide,vec2(o.x,q.y)/360.+.5,dx,dy).xyz,k.x);
vec3 m1=k.y>0.?mix(textureGrad(foamWide,vec2(q.x,o.y)/360.+.5,dx,dy).xyz,textureGrad(foamWide,o/360.+.5,dx,dy).xyz,k.x):m0;
b=mix(m0,m1,k.y)*smoothstep(.12,.62,texture(laceMap,x*.0013).z+.25*texture(laceMap,x*.0047).w)*1.25;
}
a=mix(b,a,near);
}
return clamp(a,0.,1.);
}
@b
void main(){@j
for(int j=0;j<5;j++)if(raft[j].w>.5){vec2 q=world.xz-raft[j].xz;if(length(q)<.76&&raft[j].y-dot(lean[j].xz,q)/lean[j].y-world.y<.13)discard;}
vec3 toEye=eye-world;float dist=length(toEye);vec3 V=toEye/dist;
vec2 x=rest,dx=dFdx(x),dy=dFdy(x);float wide=max(length(dx),length(dy)),slim=min(length(dx),length(dy)),px=max(wide/8.,slim);
vec2 along=blow.xy,across=vec2(-along.y,along.x),w=vec2(dot(x,along),dot(x,across));
vec4 g1=texture(laceMap,(w-vec2(time*windSpeed*.55,0.))*vec2(.0042,.0075)),g2=texture(laceMap,(w-vec2(time*windSpeed*.35,0.))*vec2(.017,.034)+.4);
float gust=smoothstep(.27,.70,g1.z*.62+g2.z*.38),rough=mix(.48,1.34,gust);
vec4 s0=texture(slope,AT(x,0)),s1=texture(slope,AT(x,1)),s2=texture(slope,AT(x,2));
vec4 s3=texture(slope,AT(mat2(.80,.60,-.60,.80)*x*.43+1.7,2));
vec2 small=s2.xy*.78+(s3.xy*mat2(.80,.60,-.60,.80))*.44;
vec2 S=s0.xy+s1.xy*mix(.85,1.1,gust)+small*rough,D=s0.zw+s1.zw+s2.zw*.6;
vec2 broad=s0.xy+s1.xy*.8;
@c
S/=max(vec2(.42),1.+D);
vec2 u=(world.xz-WIN.xy)/WIN.z+.5,e=abs(u-.5);float inside=smoothstep(.5,.44,max(e.x,e.y));
vec4 loc=vec4(0.),work=vec4(0.);
if(inside>0.){loc=texture(localMap,u)*inside;work=texture(busy,u)*inside;S+=loc.yz*1.15;broad+=loc.yz;}
float crown=0.;
if(rain>.01){float fade=1.-smoothstep(.02,.075,px);if(fade>0.)S+=drops(world.xz,fade,crown);}
float band=clamp(log2(max(.25,3.1416/px))+2.,0.,15.);int b0=int(band);
float var=mix(lost[b0],lost[min(15,b0+1)],fract(band))*rough*rough*.75+.00008+rain*.004*smoothstep(.01,.1,px);
float sg=sqrt(var);
vec3 N=normalize(vec3(-S.x,1.,-S.y));
float nv=dot(N,V);
if(nv<.03){N=normalize(N+V*(.035-nv));nv=dot(N,V);}
vec3 R=reflect(-V,N);
float lift=sg*1.35*(1.-nv)*(1.-nv);
float under=smoothstep(.0,-.32,R.y);
R.y=abs(R.y)+lift;R=normalize(R);
float F=.02+.98*pow(max(0.,1.-nv),5.*exp(-2.4*sg))/(1.+20.*pow(sg,1.5));
vec3 sky=domeSoft(R,sg*1.7+.004).rgb;
sky+=flash*vec3(.55,.62,.85)*(.10+1.6*pow(max(0.,dot(R,flashDir)),9.));
vec3 mirror=sky*mix(1.,.38,under);
vec2 uv=gl_FragCoord.xy/screen,face=V.xz/max(1e-4,length(V.xz)),side=vec2(-face.y,face.x);
vec2 N2=N.xz;float k=.62/(1.+dist*.13);
vec2 mu=uv+vec2(-dot(N2,side),-abs(dot(N2,face))*.55-dot(N2,face)*.6)*k*vec2(screen.y/screen.x,1.);
vec4 twin=textureLod(mirrorMap,mu,clamp(log2(1.+sg*90.),0.,4.));
@d
mirror=mirror*(1.-twin.a)+twin.rgb;
float open=shadowAt(world+vec3(0.,.02,0.),.0035);
float sunUp=max(0.,lamp.y);
vec3 day=lampColor*sunUp*.318*mix(.55,1.,open)+zenith*3.+flash*.12;
float cloudy=shaded*smoothstep(35.,170.,dist);vec3 sunny=lampColor;
if(cloudy>0.){sunny=mix(lampColor,lampRaw*texture(shadeMap,world.xz/32000.+.5).r,cloudy);day+=(sunny-lampColor)*sunUp*.318*mix(.55,1.,open);}
vec3 body=tint*day*3.;
float high=clamp((world.y+loc.x)/max(.16,hs*.55),-.6,1.5),facing=pow(max(0.,dot(normalize(vec3(-lamp.x,.0,-lamp.z)+1e-5),V)),3.);
float thin=max(0.,high)*(.32+.9*facing)*(.35+1.3*length(broad));
vec3 bright=pow(tint,vec3(.62))*vec3(.55,1.15,.95);
body+=bright*(lampColor*.105*open*smoothstep(-.02,.25,lamp.y)+zenith*.36)*thin;
body*=.80+.26*dot(N,normalize(vec3(-V.x*.3,1.,-V.z*.3)));
vec3 soft=normalize(vec3(-S.x*.75,1.,-S.y*.75)),T=refract(-V,soft,.75);
float slant=1./max(.16,-T.y);vec3 below=body;
float seen_=smoothstep(.975,.90,F);
if(seabed>.5&&seen_>0.){
float d=max(SHALLOW,BED(world.xz)+world.y);
for(int i=0;i<2;i++){vec2 q=world.xz+T.xz*slant*d;d=max(SHALLOW,BED(q)+world.y-REEF*(1.1*smoothstep(.52,.85,texture(laceMap,q*.047+.31).z)+.6*(texture(laceMap,q*.013).z-.5)));}
vec2 bed=world.xz+T.xz*slant*d;float path=slant*d,rocky;vec3 ground=bedColor(bed,rocky);@e
vec2 cu=(bed-WIN.xy)/WIN.z+.5,ce=abs(cu-.5);float cin=smoothstep(.5,.40,max(ce.x,ce.y));
vec2 split=lamp.xz*.0016;float cl=clamp(log2(1.+px*slant*28.),0.,5.);
vec3 net=vec3(1.);
if(cin>0.&&sunUp>.04){net=vec3(textureLod(causticMap,cu+split,cl).r,textureLod(causticMap,cu,cl).r,textureLod(causticMap,cu-split,cl).r);net=mix(vec3(1.),net,cin);}
vec3 lightDown=lampColor*sunUp*.318*mix(vec3(1.),net,sparkle*smoothstep(.05,.45,sunUp))*exp(-absorb*d/max(.35,lamp.y+.3))+zenith*1.9;
vec3 through=exp(-absorb*path);
below=ground*lightDown*through*.92+(body*1.15+tint*lampColor*sunUp*.06)*(1.-exp(-absorb.ggg*path*1.7-.09*path));below=mix(body,below,seen_);
}
vec2 bent=uv+vec2(dot(N2-broad*-.3,-side),dot(N2,face)*.5)*(.10/(1.+dist*.35));
vec4 deep=textureLod(sceneMap,bent,0.);
if(deep.a<dist+.004)deep=textureLod(sceneMap,uv,0.);
if(deep.a>dist&&deep.a<900.){
float path=deep.a-dist;vec3 a=exp(-(absorb*1.6+.35)*path);
below=mix(below,deep.rgb*a*.94+body*(1.-a),smoothstep(3.5,1.5,path));
}
vec3 col=mix(below,mirror,F);
vec3 Hh=normalize(V+lamp);
float nl=dot(N,lamp);
if(nl>0.&&Hh.y>0.){
float v2=var+.0000216+.00002*mist;vec2 h=Hh.xz/Hh.y,m=-N.xz/N.y;
vec2 q=h+m*-1.;q=h-(N.xz/N.y);
float P=exp(-dot(q,q)/(2.*v2))/(6.2831853*v2),h4=Hh.y*Hh.y*Hh.y*Hh.y;
float FH=.02+.98*pow(max(0.,1.-max(0.,dot(V,Hh))),5.);
float spec=P*FH/(4.*h4*max(.12,nv+sg*.6));
vec2 cell=x*(px<.03?26.:9.)+vec2(0.,time*.7);vec2 id=floor(cell);
float tw=hash(id+floor(time*5.+hash(id)*7.)*1.7),fl=smoothstep(.45,1.,tw)*2.4;
spec*=mix(1.,.35+fl,sparkle*smoothstep(3.,14.,dist)*(1.-smoothstep(.5,3.,px)));
vec3 g=sunny*spec*smoothstep(0.,.05,nl)*mix(.12,1.,open);@i
float top=max(g.r,max(g.g,g.b));col+=g*(26./(26.+top));
}
vec3 f=spumeAt(x);@ffloat fresh=f.x,thick=f.y,old=f.z,foam=0.,relief=1.;
vec4 n1=texture(laceMap,x*.113+broad*.02),n2=texture(laceMap,x*.37+n1.zw*.16);
if(max(old,fresh)>.004){
float blur=smoothstep(.05,.7,px);
vec2 lw=vec2(w.x*.86,w.y)+broad*.12;
vec4 n3=texture(laceMap,lw*.62+n1.zw*.13),n4=texture(laceMap,lw*1.73+n2.zw*.05),n5=texture(laceMap,x*4.3);
float mesh=.52*n3.x+.40*n4.x+.26*(n1.z-.5)+.24*(n2.y-.5)+.12*n5.x;
float gone=1.-smoothstep(.0,.92,old),lace=smoothstep(gone*.86-.02,gone*.86+.30,mesh+.06)*smoothstep(.0,.16,old);
float clump=.5*n2.y+.3*n4.y+.2*n5.y;
vec4 pull=texture(laceMap,vec2(w.x*.047,w.y*.21)+n1.zw*.07);
float torn=1.5*(pull.w-.5)+.8*(n2.w-.5)+.9*(clump-.5),mat=smoothstep(.44,.92,thick*1.22+torn);
lace*=clamp(.72+1.5*(pull.w-.5)+.6*(n1.w-.5),.12,1.);
vec2 run=vec2(w.x-mod(time*surf,1000.)-world.y*1.3,w.y);float back=mod(time*surf*.22,1000.);
vec4 t1=texture(laceMap,(run+vec2(back,0.))*vec2(.093,.061)),t2=texture(laceMap,(run+vec2(back*1.5,0.))*.21+t1.zw*.09),t3=texture(laceMap,(run+vec2(back*2.,0.))*.67+t2.zw*.08);
float roll=.46*(1.-t1.x)*(.5+t1.y)+.34*(1.-t2.x)*(.5+t2.y)+.20*(1.-.8*t3.x),edge=smoothstep(.10,.46,fresh*1.15+(roll-.55)*.42+(t2.y-.5)*.16+(t3.y-.5)*.30+(n5.y-.5)*.16)*smoothstep(.02,.16,fresh);
foam=max(max(lace*(.40+.45*old),mat*.94),edge);
relief=mix(1.,.30+1.18*roll,edge*(1.-blur*.7))*mix(1.,.76+.52*clump+.16*pull.w,mat*(1.-edge)*(1.-blur*.6));
relief*=clamp(1.02+.55*dot(broad,normalize(lamp.xz+1e-4)*-1.)-.10*length(broad),.70,1.18);
float mean=clamp(max(fresh*1.1,max(thick*.85,old*old*.46)),0.,1.);
foam=mix(foam,mean,blur*.85);
float air=clamp(thick*.9+old*.32+fresh*.5,0.,1.)*(1.-foam);
col=mix(col,mix(bright,vec3(dot(bright,vec3(.33))),.25)*day*1.02,air*.42);
if(edge>0.&&dist<26.){
vec2 p=x-vec2(0.,-4.97),d=along*.30,s=across*.30;
float ahead=texture(foamNear,(p+d)/56.+.5).x-texture(foamNear,(p-d)/56.+.5).x,aside=texture(foamNear,(p+s)/56.+.5).x-texture(foamNear,(p-s)/56.+.5).x;
vec2 tip=-(along*ahead+across*aside)*.75;
N=normalize(N+vec3(tip.x,0.,tip.y)*edge);relief*=1.-.42*edge*smoothstep(0.,-.8,ahead)*(1.-roll*.6);
}
}
if(inside>0.){
vec4 m1=texture(laceMap,world.xz*.47+loc.yz*.03),m2=texture(laceMap,world.xz*1.63+m1.zw*.05),m3=texture(laceMap,world.xz*4.7);
float c=loc.w,ln=.46*m1.x+.46*m2.x+.30*m3.x+.25*(m2.y-.3);
foam=max(foam,smoothstep(1.02-c*.95,1.50-c*.6,ln+.20)*smoothstep(.02,.35,c)*(.62+.38*m3.y));
}
for(int i=0;i<3;i++)if(spout[i].z>.6){
vec2 e=world.xz-spout[i].xy*1000.;float r=length(e)/(30.*spout[i].w);
if(r<16.){
float a=atan(e.x,e.y),w=log(r+.3),arms=.5+.5*sin(a*3.+w*6.+time*1.9),fine_=.5+.5*sin(a*11.+w*17.+time*3.1+n1.x*4.);
float k=smoothstep(.6,1.,spout[i].z);
foam=max(foam,k*(.50*exp(-(r-1.8)*(r-1.8)*.694)+.55*exp(-r*.24))*arms*fine_*(.25+1.1*n1.x));
}
}
@g
foam=clamp(foam+crown*.22*(1.-old),0.,1.);
vec3 white=(sunny*max(0.,.25+.75*dot(N,lamp))*.27*mix(.4,1.,open)*smoothstep(-.03,.1,lamp.y)+mix(domeAt(vec3(0.,1.,0.),6.).rgb*.45+domeAt(vec3(0.,.4,.917),6.).rgb*.30+domeAt(vec3(0.,.4,-.917),6.).rgb*.30,vec3(dot(zenith,vec3(.3,.5,.2))),.88)*2.35+flash*.2)*.86;
white=mix(vec3(dot(white,vec3(.3,.5,.2))),white,.55)*1.72;
col=mix(col,white*relief,foam*.95);
if(glow>.001){
float stir=clamp(work.z*1.6+loc.w*1.4,0.,1.8)+foam*.45+smoothstep(.05,.30,length(loc.yz))*.9+smoothstep(.10,.34,length(S))*.16;
float dots=smoothstep(.55,.9,texture(laceMap,world.xz*2.3+time*.01).y)*1.7+.35+.8*n2.x;
col+=vec3(.010,.26,.42)*glow*stir*dots*(.65+.35*sin(time*2.+n1.w*20.));
}
float fog=1.-exp(-dist*(.000035+.0024*mist*mist+.0011*rain*rain));
vec3 away=vec3(-V.x,.012,-V.z);vec3 air=domeSoft(normalize(away),.035).rgb;
fog=max(fog,smoothstep(far*.45,far*.98,dist));
col=mix(col,air+flash*vec3(.05,.06,.085),fog);
o=vec4(min(col,vec3(60.)),0.);
}`,Dr="uniform mat4 inverseView;uniform vec2 lens;out vec3 dir;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);dir=mat3(inverseView)*vec3(p*lens,-1.);gl_Position=vec4(p,1.,1.);}",cn=zt+It+`
in vec3 dir;out vec4 o;uniform vec3 sun,lamp,lampColor;uniform float night,flash,time,bolt,crisp;uniform vec3 flashDir;uniform float seedB;uniform sampler2D skyMap,stormMap;uniform float twist;uniform vec2 screen;
float noise1(float x){float i=floor(x),u=fract(x);return mix(hash(vec2(i,seedB)),hash(vec2(i+1.,seedB)),u*u*(3.-2.*u))-.5;}
void main(){
vec3 d=normalize(dir);vec3 q=vec3(d.x,max(d.y,.0005),d.z);
vec4 s=crisp>.5?textureLod(skyMap,gl_FragCoord.xy/screen,0.):domeAt(q,.45);float solid=0.;if(twist>.5){vec4 t=textureLod(stormMap,gl_FragCoord.xy/screen,0.);s=vec4(s.rgb*t.a+t.rgb,s.a*t.a);solid=1.-t.a;}vec3 c=s.rgb;float clear=s.a*s.a;
if(night<.99&&sun.y>-.02){
float g=length(d-sun);
c+=lampColor*(420.*(1.-smoothstep(.0052,.0064,g))+.9*exp(-g*52.)+.10*exp(-g*11.))*clear*step(0.,d.y+.004);
}
if(night>.01){
@n
vec3 m=lamp;float g=length(d-m);
vec3 a=normalize(cross(m,vec3(0.,1.,0.))),b=cross(a,m);vec2 p=vec2(dot(d,a),dot(d,b))/.021;float r=dot(p,p);
if(r<1.3&&dot(d,m)>0.){
float z=sqrt(max(0.,1.-r)),maria=.0,am=1.,fr=1.4;
for(int i=0;i<4;i++){vec2 k=p*fr+3.7,i0=floor(k),u=fract(k);u=u*u*(3.-2.*u);maria+=am*mix(mix(hash(i0),hash(i0+vec2(1,0)),u.x),mix(hash(i0+vec2(0,1)),hash(i0+1.),u.x),u.y);am*=.5;fr*=2.1;}
float face=.58+.55*smoothstep(1.15,.62,maria)*.9;
c=mix(c,vec3(1.,.96,.88)*face*3.4*(.55+.45*z)*night,(1.-smoothstep(.93,1.02,r))*clear);
}
c+=vec3(.55,.68,.9)*night*clear*(.10*exp(-g*26.)+.018*exp(-g*7.));
@m
}
if(flash>.001){
vec3 c0=c;float near=dot(q,normalize(vec3(flashDir.x,max(.12,flashDir.y),flashDir.z)));
c+=flash*vec3(.55,.62,.85)*(.05+(1.-s.a*.7)*(1.5*pow(max(0.,near),14.)+.35*pow(max(0.,near),3.)));
if(bolt>.01&&d.y<.30&&dot(d.xz,flashDir.xz)>0.){
vec2 a=normalize(vec2(-flashDir.z,flashDir.x));float xx=dot(d.xz,a)/max(.2,dot(d.xz,normalize(flashDir.xz)));
float yy=d.y*40.,path=noise1(yy)*.055+noise1(yy*2.7+9.)*.026+noise1(yy*7.+3.)*.010;
float g=abs(xx-path*(1.-.3*smoothstep(.2,.3,d.y)));
float fork=abs(xx-path-.10*smoothstep(.17,.02,d.y)*(.5+noise1(yy*3.+20.)));
float wB=.0011;
c+=bolt*vec3(.8,.88,1.)*(24.*exp(-g*g/(wB*wB))+2.2*exp(-g/.010)+(10.*exp(-fork*fork/(wB*wB*.4))+.7*exp(-fork/.007))*step(d.y,.17))*smoothstep(.30,.26,d.y);
}
c=mix(c,c0+flash*vec3(.03,.035,.05),solid*.9);
}
o=vec4(min(c,vec3(60.)),0.);
}`,aa=zt+It+`
uniform mat4 viewProjection;uniform vec3 eye,push,moved,color,lampColor,lamp;uniform float time,snow,heavy,flash;
out vec2 st;out float fade;flat out vec3 tone;flat out vec2 trait;
void main(){
float id=float(gl_InstanceID);vec2 c=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:-1.);
vec3 h=vec3(hash2(vec2(id,1.7)),hash(vec2(id,9.1))),box=snow>.5?vec3(14.,8.,14.):vec3(15.,9.,15.);
float big=pow(hash(vec2(id,4.3)),3.4-1.6*heavy),v0=mix(5.4,9.3,big);
vec3 v=vec3(push.x,snow>.5?-(.75+.6*h.z):-v0,push.z);
vec3 p=h*box+vec3(moved.x,v.y*time,moved.z);
if(snow>.5)p.xz+=vec2(sin(time*1.3+id),cos(time*1.1+id*1.7))*.22;else v.xz*=1.25-.5*big;
p=mod(p-eye+box*.5,box)-box*.5+eye;p.y+=1.6;
vec3 view=p-eye;float dist=length(view);
vec3 up=snow>.5?vec3(0.,1.,0.):normalize(v),side=normalize(cross(up,view));
if(snow>.5)up=normalize(cross(view,side));
float real=mix(.0007,.0026,big),soft=real+.0052*smoothstep(1.5,.45,dist),w=max(soft,.00062*dist),l=length(v)*.0145+real;
if(snow>.5){w=.010+.013*h.x;l=w;}
st=c;trait=vec2(id,smoothstep(1.6,.7,dist));
fade=smoothstep(.30,.75,dist)*smoothstep(box.x*.5,box.x*.34,dist)*(snow>.5?1.:min(1.,real/w*1.25));
tone=snow>.5?color*(1.+flash*2.):domeSoft(normalize(vec3(-view.x,dist*.75,-view.z)),.8).rgb*1.12+domeSoft(normalize(vec3(view.x,.05*dist,view.z)),.2).rgb*.22+lampColor*step(0.,lamp.y)*.05*h.y*h.y+flash*.45;
gl_Position=viewProjection*vec4(p+side*c.x*w+up*c.y*l,1.);
}`,sa=`in vec2 st;in float fade;flat in vec3 tone;flat in vec2 trait;out vec4 o;uniform float snow;
void main(){
if(snow>.5){o=vec4(tone,smoothstep(1.,.25,length(st))*fade);return;}
float x=abs(st.x),body=1.-smoothstep(.55,1.,x),beat=.86+.14*sin(st.y*9.+trait.x),core=smoothstep(.55,.0,abs(st.x+.18));
float ends=1.-smoothstep(.55,1.,abs(st.y));
o=vec4(tone*mix(mix(.55,1.35,core)*beat,1.,trait.y),(mix((.42+.40*core)*body,.34*exp(-3.*x*x)*(1.-x*x),trait.y))*ends*fade);
}`,ia=`uniform sampler2D a;uniform vec2 texel;uniform float first;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy*texel;vec2 t=texel*.5;vec3 s=vec3(0.);float w=0.;
for(int i=0;i<4;i++){vec3 c=textureLod(a,u+t*vec2(i&1?1.:-1.,i>1?1.:-1.),0.).rgb;float k=first>.5?1./(1.+max(c.r,max(c.g,c.b))*.12):1.;s+=c*k;w+=k;}
o=vec4(s/w,1.);}`.replaceAll("i&1?","(i&1)==1?"),la=`uniform sampler2D a;uniform vec2 texel;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy*texel;vec3 s=vec3(0.);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=textureLod(a,u+vec2(x,y)*texel*1.1,0.).rgb*float((2-abs(x))*(2-abs(y)));
o=vec4(s/16.,1.);}`,ca=`uniform sampler2D a,b,rays;uniform vec3 rayColor;uniform float exposure;uniform vec2 size;uniform vec4 warm;out vec4 o;
vec3 film(vec3 v){
v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v;
v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);
return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
void main(){vec2 u=gl_FragCoord.xy/size;
if(warm.z>0.){vec2 k=(u-warm.xy)/warm.z;k.x*=size.x/size.y;float t=warm.w,m=smoothstep(.62+.12*k.y,.0,abs(k.x))*smoothstep(-.35,.35,k.y)*smoothstep(2.1,.5,k.y);
if(m>0.)u+=m*warm.z*.0065*vec2(sin(k.y*17.-t*9.+3.*sin(k.x*9.+t*1.7))+.6*sin(k.y*37.-t*15.+k.x*23.),.6*sin(k.x*25.+k.y*13.-t*11.));}
vec4 all4=textureLod(a,u,0.);vec3 c=min(max(all4.rgb,0.),60.);
if(rayColor.x+rayColor.y>0.)c+=rayColor*textureLod(rays,u,0.).r*(1.-clamp(all4.a*4.,0.,1.));c=mix(c,textureLod(b,u,0.).rgb*.2,.09);
vec2 q=u-.5;c*=1.-.22*dot(q,q);
c=film(c*exposure);c=mix(1.055*pow(c,vec3(.41666))-.055,c*12.92,lessThanEqual(c,vec3(.0031308)));
float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
o=vec4(c+(d-.5)/255.,1.);}`;var fa=zt+It+Io+`
in vec3 dir;out vec4 o;uniform sampler2D sceneMap,laceMap;uniform vec2 screen,lens;uniform vec4 blow;uniform float rain,time,flash,windSpeed;
void main(){
vec3 d=normalize(dir);float flat_=max(.02,length(d.xz)),tilt=d.y/flat_,az=atan(d.x,d.z)/6.2831853+.5;
float solid=textureLod(sceneMap,gl_FragCoord.xy/screen,0.).a,sea=d.y<-.0005?max(.3,eye.y)/-d.y:1e5,end=min(solid>900.?1e5:solid,sea);
float reach=min(min(end,62./max(d.y,.004)),6000.),wet=0.,from=0.,thickest=0.;
vec2 along=blow.xy,face=d.xz/flat_;float lean=dot(along,vec2(face.y,-face.x))*min(.9,windSpeed*.035);
for(int i=0;i<4;i++){
float to=i==0?70.:i==1?260.:i==2?900.:6000.,b=min(to,reach);if(b<=from)break;
float mid=i==0?45.:i==1?170.:i==2?560.:1700.,size=mid*2.1;
vec2 q=eye.xz+face*mid-along*(windSpeed*1.4*time+tilt*mid*.35);
float n=texture(laceMap,q/size+float(i)*.37).z*.68+texture(laceMap,q.yx/size*2.3+.2).z*.32;
float sheet=smoothstep(.33,.66,n);wet+=(b-from)*mix(.10+.35*rain*rain,2.1,sheet);thickest+=sheet*(i==0?.15:i==1?.30:i==2?.35:.20)*smoothstep(0.,1.,(b-from)/(to-from));from=to;
}
float fall=textureLod(laceMap,vec2(az*23.+tilt*lean*3.6,tilt*.33+time*.16),1.).z+textureLod(laceMap,vec2(az*61.+tilt*lean*9.7,tilt*.52+time*.31),1.).z;
float beta=.024*exp((rain-1.)*5.2)*smoothstep(0.,.12,rain);
float grain=smoothstep(.65,1.35,fall),veil=(1.-exp(-beta*wet))*(.80+.17*rain);
if(sea<solid)veil=1.-(1.-veil)*(1.-.42*rain*rain*rain*smoothstep(5.,60.,sea));
float px=2.*lens.y/screen.y,streak=0.;
for(int j=0;j<4;j++){
float r=j==0?6.5:j==1?13.:j==2?27.:58.;if(end<r*length(vec2(1.,tilt)))break;
float h=tilt*r,wide=.085+.0035*r,N=floor(6.2831853*r/wide),L=1.15+.012*r,u=az*N-h*lean*N/(6.2831853*r)+float(j)*.37,c=floor(u);
float cm=mod(c,N),k=hash(vec2(cm,float(j)*7.1+2.)),v=(h+(6.6+3.2*k)*time)/L+k*17.;
vec2 id=vec2(cm,mod(floor(v),4096.));float a=hash(id+float(j)*31.7);if(a>rain*.95)continue;
vec2 e=hash2(id*1.31+float(j));
float half_=.0011+.0012*e.y*e.y,blur=max(half_,px*r*.55),x=abs(fract(u)-.2-.6*e.x)*wide,y=(fract(v)-.5)*L,len=.10+.09*k;
streak+=smoothstep(blur*1.6,0.,x)*min(1.,half_/blur*(3.+1.4*rain))*smoothstep(len,len*.4,abs(y))*(.5+.5*e.y);
}
streak=min(.62,streak*.85)*smoothstep(3.2,1.2,abs(tilt));
vec3 tone=domeSoft(normalize(vec3(d.x,.16,d.z)),.22).rgb*.58+domeSoft(vec3(0.,1.,0.),.9).rgb*.42;
float grey=dot(tone,vec3(.3,.55,.15));tone=mix(vec3(grey)*vec3(.96,1.,1.05),tone,.55);
float away_=smoothstep(60.,500.,end);tone*=mix(1.,mix(1.22,.62,smoothstep(.05,.80,thickest))*(.92+.16*grain),away_)*mix(1.,.86+.22*exp(-max(0.,d.y)*5.),away_);
tone+=lampColor*max(0.,lamp.y)*.012*(1.+3.*pow(max(0.,dot(d,lamp)),6.))+flash*vec3(.10,.11,.14);
vec3 bead=domeSoft(vec3(-d.x*.4,.8,-d.z*.4),.9).rgb*1.45+flash*.3;
bead=max(bead,tone*1.42);
float through=(1.-veil)*(1.-streak);
o=vec4(tone*veil+bead*streak*(1.-veil),1.-through);
}`;var ma=[[.34,0,1],[.21,17.3,.66]],nr=24,So=64,Go=24,fn=5,dn=fn*2,or=10,rr=10,mn=16,Uo=(Go+1)*(dn+1),un=Uo+(or+1)*(rr+1);function ua(){let r=[],o=(t,e,a)=>{for(let n=0;n<a;n++)for(let s=0;s<e;s++){let i=t+n*(e+1)+s,c=i+e+1;r.push(i,i+1,c,c,i+1,c+1)}};o(0,Go,dn),o(Uo,or,rr);for(let t=0;t<=mn;t++){let e=un+t*4;r.push(e,e+1,e+2,e+2,e+1,e+3)}return new Uint16Array(r)}var da=zt+fo+Io+sn+`
uniform mat4 viewProjection;uniform sampler2DArray shape,slope;uniform sampler2D localMap;uniform vec4 blow;uniform float time,rain,windSpeed;uniform int far;uniform vec3 cell;
out vec3 pos,nor,aux;out vec2 turn;flat out vec3 kind;out float fade;
const vec2 Q[6]=vec2[6](vec2(-1.,-1.),vec2(1.,-1.),vec2(1.,1.),vec2(-1.,-1.),vec2(1.,1.),vec2(-1.,1.));
float level(vec2 p,out vec2 g){
vec3 s=vec3(0.);vec2 q=p;
for(int i=0;i<3;i++){s=textureLod(shape,AT(q,0),0.).xyz+textureLod(shape,AT(q,1),0.).xyz;q=p-s.xz;}
vec2 u=(p-WIN.xy)/WIN.z+.5,e=abs(u-.5);vec4 l=max(e.x,e.y)<.42?textureLod(localMap,u,0.):vec4(0.);
g=textureLod(slope,AT(q,0),0.).xy+textureLod(slope,AT(q,1),0.).xy*.9+l.yz;g/=1.+.35*length(g);
return s.y+textureLod(shape,AT(q,2),0.).y+l.x;
}
void put(vec3 q,float foot){
pos=q;gl_Position=viewProjection*vec4(q,1.);
vec4 c=viewProjection*vec4(q+normalize(eye-q)*(.006+.05*foot),1.);gl_Position.z=c.z/c.w*gl_Position.w;
}
void main(){
gl_Position=vec4(2.,2.,2.,1.);pos=nor=aux=vec3(0.);turn=vec2(0.);kind=vec3(0.);fade=0.;
int W=far>0?${So}:${nr};
vec2 t=floor(eye.xz/cell.x+cell.y)+vec2(gl_InstanceID%W-W/2,gl_InstanceID/W-W/2);
float ph=hash(t+3.7),pace=1.15+.5*ph,k=time*pace+ph*9.,n=floor(k),T=fract(k)/pace;
float c0=hash(t+n*8.3),end=fract(k);bool bubble=c0>BUBBLE;
if((T>.52&&(!bubble||far>0||end>.93))||hash(t+n*3.1)>rain*1.1)return;
vec4 way=dropWay(c0);
vec2 h=hash2(t+n*7.13),p=(t+.2+.6*h-cell.y)*cell.x;
float r=length(p-eye.xz),edge=float(${nr})*.5*cell.x-cell.x;
if(far>0?(r<edge||r>float(${So/2})*cell.x):r>=edge)return;
float a=hash(t+n*5.71),b=hash(t+n*2.37),S=dropSize(a,rain,cell.z),big=clamp((S-.01)/.05,0.,1.);
if(S<.009)return;
vec2 g;float y=level(p,g);bool skin=false;
for(int j=0;j<5;j++)if(raft[j].w>.5){float R;float u=hull(j,p,R);if(R<.98){
float q=(R-.68)/.25;if(abs(q)>.9)return;
skin=true;y=raft[j].y-dot(lean[j].xz,p-raft[j].xz)/lean[j].y+.05+.25*sqrt(1.-q*q);S*=.62;}}
vec3 at=vec3(p.x,y,p.y),toEye=normalize(eye-at);vec3 side=normalize(vec3(toEye.z,0.,-toEye.x)),up=normalize(cross(toEye,side));
vec2 tilt=(hash2(vec2(b*31.,a*17.))-.5)*way.z;
vec3 wind=vec3(blow.x,0.,blow.y)*min(1.,windSpeed*.045);
fade=smoothstep(.45,.9,r);
if(far>0){
vec2 c=Q[gl_VertexID];aux=vec3(c.x,c.y*.5+.5,0.);S*=.8+.2*way.y;kind=vec3(3.,a*91.+b,T);fade*=1.-smoothstep(float(${So/2})*cell.x*.6,float(${So/2})*cell.x,r);
float tall=max(T<.17?sin(3.1416*pow(T/.17,.62))*way.x:0.,b>.58&&way.w>.05&&T>.11?1.5*max(0.,1.-(T-.27)*(T-.27)*39.):0.);if(skin||tall<.05)return;
pos=at+side*c.x*S*2.1+vec3(0.,1.,0.)*(aux.y*S*2.3*tall-.004)+wind*aux.y*S;gl_Position=viewProjection*vec4(pos,1.);return;
}
int v=gl_VertexID;
if(v<${Uo}){
float x=T/crownLife(S);if(skin||x>1.)return;
int s=v%${Go+1},row=v/${Go+1};bool inner=row>${fn};
float u=float(inner?${dn}-row:row)/${fn}.,id=mod(float(s),${Go}.);
float ang=(id+.7*hash(vec2(id,a*57.)))*6.2831853/${Go}.,rag=hash(vec2(id*3.1,b*83.));
float broad=fract(c0*53.1)<.45?2.:1.,phase=1.-abs(1.-mod(id/broad,2.)),finger=mix(1.,.35,phase);
vec3 out_=vec3(cos(ang),0.,sin(ang));
float R=crownRing(S,x,way),H=way.x*S*2.1*sin(3.1416*pow(x,.55))*(.44+.52*rag*rag*finger+.20*finger)*max(.10,1.+1.3*dot(out_.xz,tilt)+.4*dot(out_,wind));
float f=1.-u,flare=R*(.10+(.35+.7*rag*finger)*x),skirt=inner?-min(.55*R,.7*S):.95*S,thin=S*.035*(1.-u*.6);
float away=R+skirt*f*f*f*f+flare*u*u+(inner?-thin:thin),dr=-4.*skirt*f*f*f+2.*flare*u,dz=1.6*H*pow(u,.6);
vec3 o=out_*away;o.y=H*pow(u,1.6)+dot(g,o.xz)+wind.y;o+=wind*S*u*u*x;
nor=(inner?-1.:1.)*(out_*dz-vec3(0.,dr,0.));nor=normalize(nor)-vec3(g.x,0.,g.y)*f;
aux=vec3(float(s)/broad+2.*floor(a*31.),u,pow(u,1.6));turn=out_.xz*(inner?-1.:1.);kind=vec3(0.,x,b);put(at+o,f);return;
}
v-=${Uo};
vec2 jump=jetTime(S,T,b,way);float x=jump.x,jet=S*(2.+2.6*b)*way.w;
vec3 bend=vec3(hash(vec2(a,1.))-.5,0.,hash(vec2(a,2.))-.5)*S*(1.2+2.*fract(c0*71.))+wind*S-vec3(tilt.x,0.,tilt.y)*S;
if(v<${un-Uo}){
int s=v%${or+1},row=v/${or+1};float ang=float(s)*6.2831853/${or}.;vec3 out_=vec3(cos(ang),0.,sin(ang));
if(bubble&&!skin&&T>.10){
float R=S*(.55+.75*fract(c0*17.9))*smoothstep(.10,.16,T)*(1.+.02*sin(T*40.+a*9.)),q=float(row)/${rr}.*1.5708;
vec3 o=out_*R*cos(q);o.y=R*.86*sin(q)-R*.06+dot(g,o.xz);o.xz+=blow.xy*(T-.1)*.03*windSpeed*.2;
nor=vec3(out_.x*cos(q),sin(q)*1.1,out_.z*cos(q));aux=vec3(0.,1.,sin(q));turn=out_.xz;kind=vec3(4.,end,b);put(at+o,.3*cos(q));return;
}
if(skin||jump.y<.5||x<0.||x>1.)return;
float u=min(1.,float(row)/${rr-3}.),top=max(0.,float(row-${rr-3}))*.5236,f=1.-u,H=jet*4.*x*(1.-x);
float neck=S*(.062+.10*smoothstep(.55,1.,u)+.034*sin(u*9.*max(1.,way.w)+a*20.+T*26.)*u)*(1.-.35*x)/sqrt(max(1.,way.w)),h_=min(H*.45,neck),w=1.1*S*min(1.,H/(S*1.2));
float away=w*f*f*f*f+neck*cos(top),dr=-4.*w*f*f*f,dz=1.7*(H-h_)*pow(u,.7);
vec3 o=out_*away;o.y=(H-h_)*pow(u,1.7)+h_*sin(top)+dot(g,o.xz)*f;o+=bend*u*u;o.xz+=vec2(sin(u*7.+a*31.+T*19.),cos(u*5.6+b*29.-T*23.))*S*.13*u*max(1.,way.w);
nor=top>0.?out_*cos(top)+vec3(0.,sin(top),0.):normalize(out_*dz-vec3(0.,dr,0.)+vec3(0.,1e-5,0.))-vec3(g.x,0.,g.y)*f*f;aux=vec3(0.,u,pow(u,1.7));turn=out_.xz;kind=vec3(1.,x,b);put(at+o,f);return;
}
v-=${un-Uo};
int i=v/4;vec2 c=vec2(v%2,(v%4)/2)*2.-1.;float f=float(i);vec3 q;float size;
if(i==${mn}){
if(skin||jump.y<.5||x<.08||x>1.15)return;
float H=jet*(1.12+.25*a)*4.*x*(1.15-x)/1.15;if(H<0.)return;
q=at+vec3(0.,H,0.)+bend;size=S*(.15+.10*b);
}else{
vec3 z=vec3(hash2(vec2(f*7.3,a*61.)),hash(vec2(f*3.9,b*47.)));
if(i<3&&way.w>1.05&&jump.y>.5&&!skin){
float e=x*(1.-.05*f),H=jet*(1.32+.26*f)*4.*e*(1.2-e)/1.2;if(x<.22+.08*f||H<0.||x>1.15)return;
size=S*(.13-.028*f)*(.8+.5*z.y);q=at+vec3(0.,H,0.)+bend*(1.1+.2*f);
}else{
if(z.x>(.60+.40*big)*(way.x<.6&&way.y<1.?.45:1.))return;
float ang=(f+z.y)*6.2831853/${mn}.,born=skin?0.:.018+.05*z.z,x=T-born;if(x<0.)return;
vec3 out_=vec3(cos(ang),0.,sin(ang));float V=sqrt(S*20.);
vec3 speed=(out_*(.30+.65*z.z)*way.y*(1.+way.z*.2)+vec3(tilt.x,0.,tilt.y)*.55)*V*(skin?1.5:1.)+vec3(0.,V*(.50+1.25*z.x*z.x+.35*z.y)*mix(.62,1.,min(1.,way.x)),0.)+wind*V*.8;
q=at+out_*S*way.y*(skin?.1:.7)+vec3(0.,skin?0.:S*.9*way.x,0.)+speed*x-vec3(0.,4.905*x*x,0.);if(q.y<y-.004)return;
size=S*(.050+.11*z.y*z.y);}
}
float least=.0011*r,thin=min(1.,size/least);size=max(size,least);fade*=thin;
aux=vec3(c,0.);kind=vec3(2.,a+f,b);pos=q+side*c.x*size+up*c.y*size;gl_Position=viewProjection*vec4(pos,1.);
}`,pa=zt+It+Io+`
in vec3 pos,nor,aux;in vec2 turn;flat in vec3 kind;in float fade;out vec4 o;uniform float flash;uniform sampler2D laceMap,mirrorMap;uniform sampler2DArray slope;uniform vec2 screen;
void main(){
vec3 V=eye-pos;float dist=length(V);V/=dist;vec3 N=nor;float cover=1.,thick=1.,lens=0.,gleam=0.,level=0.,w=clamp(aux.z,0.,1.),u=clamp(aux.y,0.,1.);
if(kind.x<1.5||kind.x>3.5){
if(dot(N,V)<-.05&&u>.25)discard;
vec2 s=texture(slope,AT(pos.xz,2)).xy*.8*(1.-u);N=normalize(N)-vec3(s.x,0.,s.y);
}
if(kind.x<.5){
float m=mod(aux.x,2.),reach=1.-abs(1.-m),edge=(.52+.48*exp(-reach*3.4))/(1.-.47*reach),y=w/max(.2,edge),x=kind.y;
float web=texture(laceMap,vec2(aux.x*.071,w*.11+x*.05)).y,hole=smoothstep(.30+.55*x,.12+.42*x,web*.9+.25*(y-.5)*x)*smoothstep(.2,.5,u);
float rim=smoothstep(.66,.98,y),rib=exp(-reach*3.);
vec3 along=vec3(-turn.y,0.,turn.x);
N+=along*(m<1.?1.:-1.)*sin(3.1416*min(1.,reach*1.6))*.55*smoothstep(.15,.7,u);
N=normalize(mix(normalize(N),normalize(vec3(turn.x*.4,1.,turn.y*.4)),rim*.55));
thick=mix(1.,.20+.45*rib*sqrt(w)+.62*rim,smoothstep(.10,.60,u));lens=smoothstep(.15,.7,u)*.55;gleam=rim*.75+.30*rib*w+.10*w;
cover=smoothstep(0.,.30,u)*(1.-.92*hole)*(1.-x*x*x)*(1.-smoothstep(.95,1.06,y));
}else if(kind.x<1.5){
N=normalize(N);thick=mix(1.,.62,smoothstep(.1,.5,u));lens=smoothstep(.10,.6,u);cover=smoothstep(0.,.42,u);
float lat=dot(N,normalize(vec3(V.z,0.,-V.x)));level=.62-.5*smoothstep(.3,.9,N.y);
gleam=w*(.62*smoothstep(.30,.04,abs(lat+.52))+.24*smoothstep(.16,.02,abs(lat-.72))+.12);
}else if(kind.x<2.5){
float r=dot(aux.xy,aux.xy);if(r>1.)discard;
vec3 side=normalize(vec3(V.z,0.,-V.x));N=normalize(side*aux.x+cross(V,side)*aux.y+V*sqrt(1.-r));lens=1.;w=1.;cover=smoothstep(1.,.80,r);thick=.85;
}else if(kind.x>3.5){
N=normalize(N);float side=1.-abs(dot(N,V));thick=.03+.10*side*side*side;cover=smoothstep(0.,.12,w);gleam=.7*smoothstep(.62,1.,side);w=.5;
}else{
float T=kind.z,x=aux.x,y=aux.y;
float q=(x+1.)*4.5+kind.y,i=floor(q),f=fract(q)-.5,n=mix(hash(vec2(i,kind.y)),1.,.15);
float top=(.25+.75*n)*(1.-.55*x*x),fan=T<.17?smoothstep(.0,.35,top*(1.-1.5*f*f)-y)*smoothstep(1.,.6,abs(x)-.25*y+.2)*(.45+.55*smoothstep(.1,.75,abs(x)+y)):0.;
vec2 g=vec2(f,(y-top-.08)*4.);if(T<.17)fan=max(fan,smoothstep(.30,.12,length(g))*step(.35,n));
float jet=T>.11?smoothstep(.09+.30*exp(-y*7.),.02,abs(x+.12*y*(n-.5)))*smoothstep(1.,.85,y):0.;
vec3 tone=domeSoft(normalize(vec3(-V.x,.10,-V.z)),.10).rgb*.42+domeSoft(vec3(0.,1.,0.),.9).rgb*.40;
float a=max(fan*(.34+.40*smoothstep(.45,1.,y/max(.1,top))),jet*(.40+.3*smoothstep(.0,.08,x)))*fade*smoothstep(0.,.22,y);if(a<.01)discard;
o=vec4((mix(tint*zenith*6.,tone,.6+.4*y)+flash*.3)*a,a);return;
}
float nv=clamp(dot(N,V),0.,1.),F=(kind.x>3.5?.07:.03)+.93*pow(1.-nv,mix(5.,3.6,w));
vec3 R=reflect(-V,N),across=N-V*dot(N,V);float under=smoothstep(0.,-.32,R.y);R.y=abs(R.y)+.004;
vec3 mirror=(domeSoft(normalize(R),.03+.05*w).rgb+flash*vec3(.55,.62,.85)*.3)*mix(1.,.38,under);
vec2 uv=gl_FragCoord.xy/screen,face=V.xz/max(1e-4,length(V.xz)),sd=vec2(-face.y,face.x);
vec4 twin=textureLod(mirrorMap,uv+vec2(-dot(N.xz,sd),-abs(dot(N.xz,face))*.55-dot(N.xz,face)*.6)*.62/(1.+dist*.13)*vec2(screen.y/screen.x,1.),1.);
mirror=mix(mirror,mirror*(1.-twin.a)+twin.rgb,1.-.75*w);
vec3 day=lampColor*max(0.,lamp.y)*.318+zenith*3.+flash*.12,body=tint*day*3.*(.80+.26*dot(N,normalize(vec3(-V.x*.3,1.,-V.z*.3))));
body+=pow(tint,vec3(.62))*vec3(.55,1.15,.95)*(lampColor*.05+zenith*.5)*w;
across.y*=1.-level;vec3 D=normalize(-V-across*1.7),behind=mix(body*.8,domeSoft(vec3(D.x,abs(D.y)+.01,D.z),.05).rgb*.92,smoothstep(-.30,.36,D.y));
vec3 below=mix(body,behind,lens);
if(gleam>0.)below+=domeSoft(vec3(-V.x,.45,-V.z),.5).rgb*gleam*1.25;
vec3 Hh=normalize(V+lamp);float spec=pow(max(0.,dot(N,Hh)),260.)*step(0.,dot(N,lamp))*smoothstep(.2,.6,w);vec3 glint=lampColor*spec*2.2;glint*=9./(9.+max(glint.r,max(glint.g,glint.b)));
float c=cover*fade,a=c*(F+(1.-F)*thick);if(c<.004)discard;
o=vec4(min((mirror*F+below*(1.-F)*thick+glint)*c,vec3(40.)),a);
}`;var ha=.62/255,va=`
layout(location=5) in float neck;
uniform vec3 neckAngle,neckOffset;
mat2 swivel(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
vec3 tiltJoint(vec3 v,vec3 r){
v.xy=swivel(r.z)*v.xy;
v.yz=swivel(r.x)*v.yz;
v.zx=swivel(r.y)*v.zx;
return v;
}
void pose(inout vec3 p,inout vec3 n,float a){
if(neck>0.){
vec3 r=neckAngle*neck;
r.y+=.64*neckAngle.y*neck*(1.-neck)/(neck+.19)*smoothstep(.35,2.1,abs(neckAngle.y));
p=tiltJoint(p,r)+neckOffset*neck;
n=tiltJoint(n,r);
}
if(a!=0.){
mat2 arm=swivel(a);vec2 h=vec2(-1.91,.37);
p.yz=arm*(p.yz-h)+h;n.yz=arm*n.yz;
}
}`;function xa(r){let o=r.userData.neckJoint;return o?{neckAngle:o.rotation,neckOffset:o.position}:{}}var is=va+`
layout(location=0) in vec3 position;layout(location=1) in vec3 normal;layout(location=2) in vec2 uv;layout(location=3) in vec3 color;layout(location=4) in vec4 aux;
uniform mat4 viewProjection,model;uniform float level,flip,limb;
out vec3 n,wp,rgb;out vec2 st;out vec4 ax;
void main(){
vec3 localPos=position;n=normal;pose(localPos,n,aux.x*limb);wp=(model*vec4(localPos,1.)).xyz;n=mat3(model)*n;st=uv;rgb=color;ax=aux;
vec3 p=wp;if(flip>.5)p.y=2.*level-p.y;
gl_Position=viewProjection*vec4(p,1.);
}`,ls=zt+It+nn+`
in vec3 n,wp,rgb;in vec2 st;in vec4 ax;out vec4 o;
uniform vec3 eye,realEye,lamp,lampColor,zenith,tint,diffuse;uniform float gloss,level,flip,time,fuzz,flash,alpha,wet,snowed;
uniform int kind,rider;uniform mat4 riderPose;uniform sampler2D decal;uniform sampler2DArray slope;uniform sampler2D laceMap;
uniform float studio,haze;uniform vec3 bounce;uniform vec4 hearth;
vec3 fire(vec3 N){vec3 d=hearth.xyz-wp;float r=dot(d,d);return vec3(1.,.40,.105)*hearth.w*max(0.,dot(N,d)/sqrt(r)*.8+.2)/(r+1.5);}
vec3 veil(vec3 c,vec3 p,float d){if(haze<1e-5)return c;vec3 v=normalize(p-realEye);return mix(c,domeSoft(normalize(vec3(v.x,.03,v.z)),.035).rgb,1.-exp(-d*haze));}
vec3 mirrorOf(vec3 R,float s){
if(studio>.5)return mix(vec3(.30,.36,.42),vec3(1.25),smoothstep(-.2,.7,R.y))+vec3(5.)*smoothstep(.93,.975,dot(R,normalize(vec3(-.45,.66,.6))));
return domeSoft(R,s).rgb;
}
vec3 ambient(vec3 N){
if(studio>.5)return mix(vec3(.42,.40,.40),vec3(.95),.5+.5*N.y);
vec3 up=domeAt(normalize(vec3(N.x*.8,max(.25,N.y+.45),N.z*.8)),7.5).rgb*1.75;
up=mix(up,vec3(dot(up,vec3(.2126,.7152,.0722))),.30)+lampColor*max(0.,lamp.y)*.012;
vec3 water=bounce+zenith*.55;
return mix(water,up,smoothstep(-.75,.55,N.y))+flash*vec3(.10,.12,.16);
}
float ball(vec3 c,float r){float a=max(0.,dot(c,vec3(0.,1.,0.)));vec3 m=c-vec3(0.,a,0.);float e=r+.45*a;return (1.-smoothstep(.1,1.3,dot(m,m)/(e*e)))*smoothstep(-r,.1,c.y);}
void main(){
if(flip>.5&&wp.y<level-.01)discard;
vec3 N=normalize(n),V=normalize(eye-wp);
if(kind==1||kind==2)N*=gl_FrontFacing==(flip<.5)?1.:-1.;
float range=length(realEye-vec3(wp.x,flip>.5?2.*level-wp.y:wp.y,wp.z));
float open=flip>.5?1.:shadowAt(wp+N*.022,.0016);
vec3 sunL=lampColor*.318*smoothstep(-.02,.03,lamp.y);
float near_=exp(-max(0.,wp.y-level)*2.1)*(.35+.65*smoothstep(.75,-.3,N.y));
vec4 c1=textureLod(slope,AT(wp.xz+N.xz*(wp.y-level+.3)*1.3+lamp.xz*.6,1),0.),c2=textureLod(slope,AT(wp.xz*.8+N.xz*(wp.y-level)*2.,2),2.);
float web=smoothstep(.02,.32,-(c1.z+c1.w)*.75-(c2.z+c2.w)*.40);
vec3 dance=sunL*max(0.,lamp.y)*near_*web*.62;
if(kind==2){
vec3 l=rgb*(ambient(N)*.95+sunL*max(0.,(dot(N,lamp)+.26)/1.26)*mix(open,1.,.1)+dance+fire(N));
o=vec4(l,alpha);return;
}
if(kind==1){
vec4 t=texture(decal,st);vec3 alb=t.rgb*diffuse;
float nl=dot(N,lamp),wrap=max(0.,(nl+.22)/1.22)*mix(open,1.,.08),nv=clamp(dot(N,V),0.,1.);
vec3 c=alb*(sunL*wrap+ambient(N)*.92+dance+fire(N));
if(gloss>40.){
vec3 R=reflect(-V,N);c+=mirrorOf(normalize(vec3(R.x,abs(R.y)+.02,R.z)),.05)*(.035+.6*pow(max(0.,1.-nv),5.));
c+=lampColor*open*min(8.,60.*pow(max(0.,dot(R,lamp)),400.))*.4;
}else{
float rim=pow(max(0.,1.-nv),3.);
c+=rim*fuzz*(ambient(N)*.42+sunL*open*.8*pow(max(0.,dot(-V,lamp)*.5+.5),3.))*(alb*.6+.12);
vec3 H=normalize(V+lamp);c+=sunL*open*max(0.,nl)*pow(max(0.,dot(N,H)),14.)*.10;
}
c=mix(c,(sunL*wrap+ambient(N))*.9,snowed*smoothstep(.55,.9,N.y+.35*(texture(laceMap,wp.xz*2.+wp.y).x-.4))*.75);
o=vec4(veil(c,wp,range),flip>.5?1.:range);return;
}
float e=ax.x,w=ax.y,ao=ax.z;int finish=int(ax.w+.5);
vec3 dpx=dFdx(wp),dpy=dFdy(wp);float fw=length(fwidth(vec2(e,w)));
if(finish!=5&&e<.3){
float soft=1.-smoothstep(.004,.022,fw);
float ph=w*62.+sin(w*23.)*1.9,q=w*131.+sin(w*41.+1.)*2.3;
float H=(exp(-e*26.)*(.0021*sin(ph)+.0010*sin(q))+exp(-e*9.)*.0011*sin(w*29.+sin(w*11.)*2.)-.0032*exp(-e*e*9000.))*soft;
vec3 r1=cross(dpy,N),r2=cross(N,dpx);float det=dot(dpx,r1);
vec3 g=sign(det)*(dFdx(H)*r1+dFdy(H)*r2);
vec3 M=normalize(abs(det)*N-g);if(all(lessThan(abs(M),vec3(2.))))N=M;
}
if(dot(N,V)<0.&&finish!=5)N=normalize(N-V*(dot(N,V)-.01));
vec3 alb=rgb;float rough=.16,metal=0.,coat=1.;vec3 f0=vec3(.045);
float nv=clamp(dot(N,V),.001,1.);
if(finish==1){rough=.42;coat=.6;}
if(finish==2){vec3 p=.5+.5*cos(6.2831853*(vec3(0.,.33,.67)+1.35*(1.-nv)+wp.y*.35+N.x*.25));alb=mix(alb,alb*(.70+.62*p),.42);f0=mix(vec3(.09),p*.30,.55);rough=.13;}
if(finish==4){f0=min(vec3(1.),alb*1.25+.04);metal=1.;rough=.24;}
if(finish==5){rough=.38;coat=.55;}
if(finish==6){rough=.75;coat=.18;alb*=.72+.4*sin(w*210.+e*160.)*(1.-smoothstep(.001,.004,fw));}
float drip=texture(laceMap,vec2(atan(N.x+1e-6,N.z)*.6,wp.y*.5)).z*.05;
float damp=max(smoothstep(.10+drip,.02,wp.y-level),wet*.7);
alb*=1.-.16*damp*(1.-metal);rough=mix(rough,.07,damp);
float occ=ao;
if(rider!=0){
vec3 h=riderPose[3].xyz-wp,up=normalize(riderPose[1].xyz),fr=normalize(riderPose[2].xyz);
if(rider==2){vec3 foot=h-.041*up-.031*fr;occ*=1.-.5*exp(-116.*dot(foot,foot));}
else{vec3 hip=h-.675*up+.073*fr,chest=h-.347*up;occ*=1.-.42*max(ball(chest,.2),ball(hip,.23));vec3 z=hip-.08*up;occ*=1.-.45*exp(-14.*dot(z,z));}
}
float nl=dot(N,lamp);
vec3 amb=ambient(N)*occ;
float back=smoothstep(.15,-.9,nl)*.20+.10*pow(max(0.,dot(-V,lamp)),3.);
vec3 c=alb*(sunL*max(0.,nl)*open*mix(1.,occ,.3)+amb+dance*occ)*(1.-metal);
c+=pow(alb,vec3(1.35))*sunL*back*(.35+.65*open)*(1.-metal);
if(finish==3){
vec2 k=vec2(w,e)*170.;vec2 id=floor(k);float r=hash(id);vec3 gN=normalize(N+(vec3(hash(id+1.),hash(id+2.),hash(id+3.))-.5)*1.1);
float s=pow(max(0.,dot(reflect(-V,gN),lamp)),60.)*step(.45,r)*(1.-smoothstep(.002,.008,fw));
c+=(.5+.5*cos(6.28*(r+vec3(0.,.33,.67))))*lampColor*open*s*1.4;
}
vec3 R=reflect(-V,N);vec3 fres=f0+(max(vec3(1.-rough),f0)-f0)*pow(max(0.,1.-nv),5.);
vec3 env=mirrorOf(normalize(vec3(R.x,max(.015,R.y),R.z)),rough*rough*2.4+.012);
if(finish==4)env=mix(env,vec3(dot(env,vec3(.3,.5,.2))),.8)*1.5+zenith*.5;
vec3 sea=bounce*.9+env*.32;
if(finish!=4)env=mix(sea,env,smoothstep(-.12,.10,R.y));
env*=mix(1.,occ,.75);
c+=env*fres*coat*(finish==4?1.:1.15);
vec3 H=normalize(V+lamp);float nh=max(0.,dot(N,H)),a=max(.0016,rough*rough);a*=a;
a=min(.25,a+min(.18,.35*(dot(dFdx(N),dFdx(N))+dot(dFdy(N),dFdy(N)))));
float D=a/(3.14159*pow(nh*nh*(a-1.)+1.,2.));
vec3 fh=f0+(1.-f0)*pow(max(0.,1.-max(0.,dot(V,H))),5.);
vec3 sp=lampColor*fh*D*.25/max(.1,mix(nv,1.,.4))*max(0.,nl)*open*coat;float top=max(sp.r,max(sp.g,sp.b));
c+=sp*(9./(9.+top));
c+=dance*fres*3.*coat;
float cap=snowed*smoothstep(.72,.97,N.y+.5*(texture(laceMap,wp.xz*1.3+wp.y).x-.45));
c=mix(c,(sunL*max(0.,nl*.8+.2)*open+ambient(N)*occ)*.92,cap*.85);
o=vec4(veil(c,wp,range),flip>.5?1.:range);
}`,cs=va+"layout(location=0) in vec3 position;layout(location=4) in vec4 aux;uniform float limb;uniform mat4 viewProjection,model;void main(){vec3 p=position,n=vec3(0.);pose(p,n,aux.x*limb);gl_Position=viewProjection*model*vec4(p,1.);}";function fs(r,o){let t=r.attributes.position.array,e=r.index.array,a=new Map,n=new Uint32Array(t.length/3);for(let i=0;i<n.length;i++){let c=(Math.round(t[3*i]/o)+2048)*16777216+(Math.round(t[3*i+1]/o)+2048)*4096+Math.round(t[3*i+2]/o)+2048,f=a.get(c);f===void 0?(a.set(c,i),n[i]=i):n[i]=f}let s=[];for(let i=0;i<e.length;i+=3){let c=n[e[i]],f=n[e[i+1]],m=n[e[i+2]];c!==f&&f!==m&&c!==m&&s.push(c,f,m)}return new Uint32Array(s)}function ya(r){let o=document.createElement("canvas"),t=o.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!t)throw Error("Open Sea requires WebGL 2");let e=t;if(!e.getExtension("EXT_color_buffer_float"))throw Error("Open Sea requires float targets");e.getExtension("KHR_parallel_shader_compile");let a=Gn(e),n=Un(a),s=Xn(a,n),i=$n(a,n,r?128:256),c=ta(a,r),f={water:a.program(an.replace(/@\w/g,""),ln.replace(/@\w/g,""),`#define SHALLOW .25
#define REEF 1.
#define BED(q) depth
`),model:a.program(is,ls),shadow:a.program(cs,"void main(){}"),sky:a.program(Dr,cn.replace(/@\w/g,"")),fall:a.program(aa,sa),splash:a.program(da,pa),air:a.program(Dr,fa),caustic:a.program(ra,na),lace:a.program(De,oa),down:a.program(De,ia),up:a.program(De,la),finish:a.program(De,ca)},m=a.programs.slice(),d=r?null:Zn(a),h=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0);e.flush();let p=()=>(h&&e.getSyncParameter(h,e.SYNC_STATUS)===e.SIGNALED&&(e.deleteSync(h),h=null),!h),u={render:{calls:0,triangles:0},memory:{geometries:0,get textures(){return a.textures.size+J.size}}},E=a.texture(e.TEXTURE_2D,e.RGBA8,512,512,0,{wrap:e.REPEAT,mips:!0,aniso:8}),y=[0,0,0],x=[0,0,0,0],T=!1,S=0,M=!1,w=r?1024:2048,P=a.texture(e.TEXTURE_2D,e.DEPTH_COMPONENT24,w,w);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_COMPARE_FUNC,e.LEQUAL);let q=a.frame([],P),j=r?512:1024,N=r?176:300,G=a.texture(e.TEXTURE_2D,e.RGBA16F,j,j,0,{mips:!0}),F=a.frame([[G]]),k=new Float32Array((Ao+1)*(eo+1)*2),B=new Uint32Array(Ao*eo*6);for(let C=0,_=0,U=0;C<=Ao;C++)for(let pe=0;pe<=eo;pe++)if(k[_++]=C/Ao,k[_++]=pe/eo,C<Ao&&pe<eo){let ee=C*(eo+1)+pe,xe=ee+eo+1;B.set([ee,xe,ee+1,ee+1,xe,xe+1],U),U+=6}let z=e.createVertexArray();e.bindVertexArray(z),a.buffer(e.ARRAY_BUFFER,k),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),a.buffer(e.ELEMENT_ARRAY_BUFFER,B),e.bindVertexArray(null);let V=e.createVertexArray(),I=ua();e.bindVertexArray(V),a.buffer(e.ELEMENT_ARRAY_BUFFER,I),e.bindVertexArray(null);let oe=new Map,J=new Map;function re(C){let _=oe.get(C);if(_)return _;let U=[],pe=[],ee=Ge=>{let Be=e.createVertexArray();return pe.push(Be),e.bindVertexArray(Be),{vao:Be,attach(){if(["position","normal","uv","color","aux","neck"].forEach((_e,$e)=>{let Ue=C.getAttribute(_e);Ue&&(e.bindBuffer(e.ARRAY_BUFFER,xe.get(_e)),e.enableVertexAttribArray($e),e.vertexAttribPointer($e,Ue.itemSize,e.FLOAT,!1,0,0))}),Ge){let _e=e.createBuffer();U.push(_e),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,_e),e.bufferData(e.ELEMENT_ARRAY_BUFFER,Ge,e.STATIC_DRAW)}return Be}}},xe=new Map;e.bindVertexArray(null);for(let Ge of["position","normal","uv","color","aux","neck"]){let Be=C.getAttribute(Ge);if(!Be)continue;let _e=e.createBuffer();U.push(_e),xe.set(Ge,_e),e.bindBuffer(e.ARRAY_BUFFER,_e),e.bufferData(e.ARRAY_BUFFER,Be.array,e.STATIC_DRAW)}let Ee=C.index?.array;if(_={vao:ee(Ee).attach(),count:Ee?Ee.length:C.attributes.position.count,type:Ee instanceof Uint16Array?e.UNSIGNED_SHORT:e.UNSIGNED_INT,release(){C.removeEventListener("dispose",_.release);for(let Ge of U)e.deleteBuffer(Ge);for(let Ge of pe)e.deleteVertexArray(Ge);oe.delete(C),u.memory.geometries--}},Ee&&Ee.length>6e3){let Ge=fs(C,C.userData.cell??.05);_.low={vao:ee(Ge).attach(),count:Ge.length}}return C.addEventListener("dispose",_.release),oe.set(C,_),u.memory.geometries++,e.bindVertexArray(null),_}function X(C){let _=J.get(C);return _||(_=e.createTexture(),J.set(C,_),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,_),e.texImage2D(e.TEXTURE_2D,0,e.SRGB8_ALPHA8,e.RGBA,e.UNSIGNED_BYTE,C.image),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.generateMipmap(e.TEXTURE_2D)),{id:_,kind:e.TEXTURE_2D}}let b;function le(C,_){if(b&&b.w===C&&b.h===_)return;b&&(a.free(b.scene,b.mirror,...b.bloom.map(He=>He.t)),a.drop(b.ms,b.sceneF,b.mirrorF,...b.bloom.map(He=>He.f)),a.shed(b.color,b.depth,b.mirrorD)),o.width=C,o.height=_;let U=e.getInternalformatParameter(e.RENDERBUFFER,e.RGBA16F,e.SAMPLES)[0]||0,pe=Math.min(r||C*_>45e5?2:4,U),ee=a.store(pe,e.RGBA16F,C,_),xe=a.store(pe,e.DEPTH_COMPONENT24,C,_),Ee=a.frame([[E]]);e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,null,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,ee),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,xe);let ke=a.texture(e.TEXTURE_2D,e.RGBA16F,C,_),Ge=r?.34:.5,Be=Math.max(1,Math.round(C*Ge)),_e=Math.max(1,Math.round(_*Ge)),$e=a.texture(e.TEXTURE_2D,e.RGBA16F,Be,_e,0,{mips:!0}),Ue=a.frame([[$e]]),me=a.store(0,e.DEPTH_COMPONENT24,Be,_e);e.bindFramebuffer(e.FRAMEBUFFER,Ue),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,me);let ot=[],We=C,qe=_;for(let He=0;He<5;He++){We=Math.max(2,We>>1),qe=Math.max(2,qe>>1);let Se=a.texture(e.TEXTURE_2D,e.RGBA16F,We,qe);ot.push({t:Se,f:a.frame([[Se]]),w:We,h:qe})}b={w:C,h:_,ms:Ee,color:ee,depth:xe,scene:ke,sceneF:a.frame([[ke]]),mirror:$e,mirrorF:Ue,mirrorD:me,mw:Be,mh:_e,bloom:ot}}let D=new bt,ae=new bt,ce=new bt,ve=new bt,de=new bt,Ce=new Float32Array(Fo),Ie=new be,R=new be,te=new be(ko[0],.3,ko[1]+.4),se=new be(0,1,0),A=new be,$=new Float32Array(20),ie=new Float32Array(20),W=new Float32Array(5);function ne(C,_,U){f.model.use(_);for(let{mesh:pe,boat:ee}of C){let xe=pe.material,Ee=pe instanceof Eo,ke=re(pe.geometry);if(Ee&&U==="mirror")continue;let Ge=ee.g.position.y-.01,Be=ee.rider,_e=!Ee&&!xe.map,$e={...xa(pe.geometry),model:pe.matrixWorld,level:_.seated?-9:Ge,limb:_.seated&&(Ee||xe.map)?ha:0,diffuse:[xe.color.r,xe.color.g,xe.color.b],kind:Ee?2:xe.map?1:0,gloss:xe.shininess??0,fuzz:xe.map?1:0,alpha:xe.opacity,flip:+(U==="mirror")};_e&&($e.rider=Be?Be.name==="frog"?2:1:0,$e.riderPose=(Be??ee.g).matrixWorld),U==="mirror"&&(Ie.copy(_.realEye),Ie.y=2*Ge-Ie.y,$e.eye=Ie),xe.map&&($e.decal=X(xe.map)),f.model.use($e);let Ue=U==="mirror"?ke.low??ke:ke;e.bindVertexArray(Ue.vao),Ee?(e.enable(e.BLEND),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE),e.depthMask(!1),e.drawArrays(e.LINES,0,Ue.count),e.depthMask(!0),e.disable(e.BLEND)):(e.drawElements(e.TRIANGLES,Ue.count,Ue===ke?ke.type:e.UNSIGNED_INT,0),u.render.triangles+=Ue.count/3),u.render.calls++}}function ue(){if(T)return;let C=a.frame([[E]]);a.pass(f.lace,C,512,512),a.mips(E),T=!0}return{domElement:o,gl:e,info:u,clouds:d,built(C){return p()?M?!0:(!m.every(_=>_.done())||C&&d&&!d.ready()||(e.disable(e.BLEND),e.disable(e.DEPTH_TEST),c.warm(),d?.ready()&&d.run(8,8,2,{...c.current,time:0,clock:0,wind:[.01,.006]},D,[1,1],D.elements,2),d?.ready()&&d.storm.run(8,8,{...c.current,time:0,clock:0,wind:[.01,.006],count:1,spout:new Float32Array(12).fill(1),mood:new Float32Array(12).fill(1)},D,[1,1],D.elements,!1,d.sky,d.solid),M=!0,h=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0),e.flush()),!1):!1},get lace(){return ue(),E},fineness:2,land:null,house:null,night:null,deck:0,graphics:a,kit:{lookup:It,waterVS:an,waterFS:ln,lace:()=>(ue(),E),skyVS:Dr,skyFS:cn,common:zt},sea:s,near:i,sky:c,setSize:le,shape:re,raft:$,lean:ie,slap:W,render(C,_,U,pe,ee,xe,Ee,ke=1){if(!b)return;ue(),u.render.calls=u.render.triangles=0,e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.depthMask(!0);let Ge=[1/_.projectionMatrix.elements[0],1/_.projectionMatrix.elements[5]],Be={...c.current,...Ee},_e=!!d&&d.ready()&&this.fineness>0,$e=_e&&this.deck>0&&!!this.house?.ready;d&&_e&&!$e&&(c.rest&&d.reset(),D.copy(_.matrixWorldInverse).setPosition(0,0,0).premultiply(_.projectionMatrix),d.run(b.w,b.h,c.current.cover>.82&&(!c.current.count||b.w*b.h>18e5)?Math.max(3,this.fineness):this.fineness,Be,_.matrixWorld,Ge,D.elements,ke)),c.rest=$e;let Ue=_e&&this.house?.run({width:b.w,height:b.h,aim:_.matrixWorld.elements,project:_.projectionMatrix.elements,eye:_.position.toArray(),dt:ee,wait:ee||.016,now:ke>1,fine:this.fineness},{sky:$e?null:d.sky,domes:c.uniforms})||null;Ue&&(c.light.direct=Ue.direct,Ue.fresh&&c.measure(Ue.domes.domeB,ke>1));let me=c.light,ot=Math.max(0,me.lamp[1]),We=me.color.map(K=>K*me.direct),qe=this.land,He=qe&&U.island>0?qe.aim(U.shore,U.side,U.island,s.height,U.along):null,Se=He?qe.depth(U.depth,He.rise):U.depth,Gt=He?U.island*.75:0,gt=[U.wr,U.wg,U.wb].map((K,Q)=>(K+([.003,.042,.062][Q]-K)*Gt)*(1-.6*me.night)),ho=Se<14,vr=[.34,.062,.048].map(K=>K+.06*(1-Math.min(1,gt[2]*14)));ho&&ot>.05&&U.light>0&&(e.bindFramebuffer(e.FRAMEBUFFER,F),e.viewport(0,0,j,j),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.bindVertexArray(a.empty),f.caustic.use({slope:s.slope,localMap:i.map,lamp:me.lamp,depth:Se,sizeG:N,raft:$,lean:ie}),e.drawArrays(e.TRIANGLES,0,N*N*6),e.disable(e.BLEND),a.mips(G),u.render.calls++);let rt=He&&U.seat>.5?qe.site:null;rt?.set(qe.floor,U.fire,pe);let jo=ot*.318,Wo=gt.map((K,Q)=>(K*1.7+(ho?.34*[.86,.78,.6][Q]*Math.exp(-vr[Q]*Se*2.1):0))*(We[Q]*jo+me.zenith[Q]*2)+(rt?[.5,.4,.26][Q]*(We[Q]*jo*.4+me.zenith[Q]):0)),Xt=[],Ye=[];for(let K of C)K.g.visible&&(K.g.updateMatrixWorld(!0),K.g.traverseVisible(Q=>{Q instanceof Ht?Xt.push({mesh:Q,boat:K}):Q instanceof Eo&&Ye.push({mesh:Q,boat:K})}));function vt(K,Q){for(let Xe of C){if(!Xe.g.visible||!Xe.guest)continue;let{model:Qe,face:Rt,art:lt}=Xe.guest,_t=Q===1?Qe.matrixWorld.elements.slice():Qe.matrixWorld.elements;if(Q===1){for(let Kt of[1,5,9,13])_t[Kt]*=-1;_t[13]+=2*(Xe.g.position.y-.01)}try{lt.draw(e,_t,K instanceof bt?K.elements:K,_.position.toArray(),{sun:me.lamp,sky:me.zenith.map((Kt,Wt)=>Kt*1.35+.44*Wo[Wt]+xe.flash*.1),direct:We.map(Kt=>Kt*jo),hearth:rt?.values.hearth??[0,0,0,0],pass:Q},pe,Rt.rotation.y,Rt.rotation.x),u.render.calls++}finally{e.activeTexture(e.TEXTURE0),e.bindVertexArray(null)}}}let xo=ot>.03&&me.direct>.05,yr=K=>{f.shadow.use({viewProjection:K});for(let{mesh:Q}of Xt){let Xe=re(Q.geometry),Qe=Xe.low??Xe;f.shadow.use({...xa(Q.geometry),model:Q.matrixWorld,limb:rt&&Q.material.map?ha:0}),e.bindVertexArray(Qe.vao),e.drawElements(e.TRIANGLES,Qe.count,Qe===Xe?Xe.type:e.UNSIGNED_INT,0),u.render.triangles+=Qe.count/3,u.render.calls++}vt(K,2)};if(e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),xo){te.y=rt?C[0].g.position.y+.5:.3,A.set(me.lamp[0],me.lamp[1],me.lamp[2]),R.copy(te).addScaledVector(A,20),ve.lookAt(R,te,se),ve.setPosition(R),ve.invert();let K=6.4;ce.makeOrthographic(-K,K,K,-K,8,34),ce.multiply(ve),e.bindFramebuffer(e.FRAMEBUFFER,q),e.viewport(0,0,w,w),e.clear(e.DEPTH_BUFFER_BIT),e.enable(e.POLYGON_OFFSET_FILL),e.polygonOffset(1.6,3),yr(ce),rt?.cast(ce.elements),e.disable(e.POLYGON_OFFSET_FILL)}if(rt?.shade(yr),rt){let K=rt.values.hearth;R.set(K[0],K[1]+.4,K[2]).sub(_.position);let Q=R.length(),Xe=_.projectionMatrix.elements;_.getWorldDirection(A),rt.burn(ee||(ke>1?.016:0),s.windTo.slice(0,2).map(Qe=>Qe*Math.min(.9,.12+U.wind*.05)),A.dot(R)>Q*Math.cos(Math.atan(Math.hypot(1/Xe[0],1/Xe[5]))+1.4/Q))}ae.multiplyMatrices(_.projectionMatrix,_.matrixWorldInverse);let Ho=!!d&&d.ready(),$t=Ho&&ot>.06;e.disable(e.DEPTH_TEST);let qo=!!d&&_e&&!c.rest&&Be.count>0;qo&&d.storm.run(b.w,b.h,Be,_.matrixWorld,Ge,D.elements,this.fineness>2,d.sky,d.solid),d&&$t&&!c.rest&&(ke>1||!S||S++%3===0)&&(d.shadow(Be),S||=1);let Ut=me.night>.01&&this.night,nt={...c.uniforms,...Ue?.domes};Ut&&Ut.prepare(ke>1);let yt=Ut&&Ut.ready,Mt=yt?Ut.domes(nt,me.night,U.galaxy):nt;e.enable(e.DEPTH_TEST),e.viewport(0,0,b.w,b.h);let Ke={...Mt,eye:_.position,realEye:_.position,viewProjection:ae,lamp:me.lamp,lampColor:We,zenith:me.zenith,tint:gt,absorb:vr,bounce:Wo,haze:.0024*U.mist**2+.0011*U.rain**2,shadowMap:P,shadowMatrix:ce,shadowOn:+xo,hearth:rt?.values.hearth??[0,0,0,0],seated:+!!rt,glow:U.glow*me.night,slope:s.slope,laceMap:E,time:pe,flash:xe.flash,wet:U.rain,snowed:U.snow,flashDir:xe.dir};e.bindFramebuffer(e.FRAMEBUFFER,b.mirrorF),e.viewport(0,0,b.mw,b.mh),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),rt||(ne(Xt,Ke,"mirror"),vt(ae,1)),a.mips(b.mirror),e.bindFramebuffer(e.FRAMEBUFFER,b.ms),e.viewport(0,0,b.w,b.h),e.clearColor(0,0,0,1e3),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT);let Ot={lampRaw:me.color,shadeMap:Ue?.shade??d?.shade??E,shaded:+$t};He&&(qe.paint({...Ke,...Ot,...He,breeze:s.windTo.slice(0,2),gust:Math.min(2.4,.2+U.wind/8)},ot>.02,b.h*(r||this.fineness<1?.05:.13)*_.projectionMatrix.elements[5],()=>{e.bindFramebuffer(e.FRAMEBUFFER,b.ms),e.viewport(0,0,b.w,b.h)}),u.render.calls+=qe.count.calls,u.render.triangles+=qe.count.triangles),ne(Xt,Ke,"full"),vt(ae,0),e.bindFramebuffer(e.READ_FRAMEBUFFER,b.ms),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,b.sceneF),e.blitFramebuffer(0,0,b.w,b.h,0,0,b.w,b.h,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.FRAMEBUFFER,b.ms),e.viewport(0,0,b.w,b.h);let Yt=_.projectionMatrix.elements,so=Math.atan(1/Yt[0]);_.getWorldDirection(R);let vo=Math.atan2(R.x,-R.z),Or=Math.abs(R.y)>.55,Xo=.12+Math.min(.5,s.height*.18),at=0,$o=2*Math.PI/Fo;for(let K=0;K<Fo;K++){let Q=(K+.5)*$o-vo;Q=Math.atan2(Math.sin(Q),Math.cos(Q)),(Or||Math.abs(Q)<so*1.12+$o*.5+Xo)&&(Ce[at++]=K)}if((He?qe.water:f.water).use({...Ke,...Ot,...He,shape:s.shape,foamNear:s.foam.near,foamWide:s.foam.wide,surf:s.surf,localMap:i.map,busy:i.busy,spout:c.spouts,sceneMap:b.scene,mirrorMap:b.mirror,causticMap:G,raft:$,lean:ie,turns:Ce,centre:[0,-4.97],blow:s.windTo,screen:[b.w,b.h],lost:s.lost,hs:s.height,sparkle:U.sparkle,mist:U.mist,rain:U.rain,whitecaps:U.whitecaps,windSpeed:U.wind,night:me.night,depth:U.depth,seabed:+(ho||!!He),far:23e3}),e.bindVertexArray(z),e.drawElementsInstanced(e.TRIANGLES,B.length,e.UNSIGNED_INT,0,at),u.render.triangles+=at*B.length/3,u.render.calls++,He?.strips&&(qe.edge(ot>.02),u.render.calls++,u.render.triangles+=qe.count.triangles),e.bindVertexArray(a.empty),(yt?Ut.sky:f.sky).use({...Ke,...nt,...Ut?.values,milky:U.galaxy,moonSize:.021*U.moon,pixel:2/Yt[5]/b.h,inverseView:_.matrixWorld,lens:[1/Yt[0],1/Yt[5]],sun:me.sun,screen:[b.w,b.h],crisp:+_e,skyMap:Ue?.sky??(_e?d.sky:E),stormMap:qo?d.storm.map:E,twist:+qo,night:me.night,bolt:xe.bolt,seedB:xe.seed}),e.drawArrays(e.TRIANGLES,0,3),u.render.calls++,Ye.length&&ne(Ye,Ke,"full"),yt&&Ut.life({...Ke,shape:s.shape,localMap:i.map,raft:$,ashore:+!!rt},b.h),rt?.flames({...Ke,breeze:s.windTo.slice(0,2),matter:c.matter},b.h),U.rain>.02||U.snow>.02){e.enable(e.BLEND),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE),e.depthMask(!1),e.bindVertexArray(a.empty);let K=U.snow>.02,Q=K?U.snow:U.rain,[Xe,Qe]=U.blow??s.windTo,Rt=We,lt=U.wind*(K?.16:.34);y[0]=(y[0]+Xe*lt*ee)%126,y[2]=(y[2]+Qe*lt*ee)%126;let _t=.3*me.zenith[0]+.5*me.zenith[1]+.2*me.zenith[2],Kt=[0,1,2].map(Wt=>(me.zenith[Wt]*.3+_t*.7)*(K?2.9:2.6)+Rt[Wt]*ot*(K?.25:.05));if(!K){let Wt={...Ke,shape:s.shape,localMap:i.map,raft:$,lean:ie,blow:s.windTo,rain:U.rain,windSpeed:U.wind,mirrorMap:b.mirror,screen:[b.w,b.h]};e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);for(let Yo of ma)f.splash.use({...Wt,cell:Yo,far:1}),e.bindVertexArray(a.empty),e.drawArraysInstanced(e.TRIANGLES,0,6,So*So),u.render.calls++,f.splash.use({...Wt,cell:Yo,far:0}),e.bindVertexArray(V),e.drawElementsInstanced(e.TRIANGLES,I.length,e.UNSIGNED_SHORT,0,nr*nr),u.render.calls++;e.bindVertexArray(a.empty),e.disable(e.DEPTH_TEST),f.air.use({...Wt,inverseView:_.matrixWorld,lens:[1/Yt[0],1/Yt[5]],sceneMap:b.scene,time:pe%900}),e.drawArrays(e.TRIANGLES,0,3),u.render.calls++,e.enable(e.DEPTH_TEST),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE)}f.fall.use({...Ke,viewProjection:ae,eye:_.position,push:[Xe*lt,0,Qe*lt],moved:y,time:pe%900,snow:+K,heavy:U.rain,flash:xe.flash,color:Kt}),e.drawArraysInstanced(e.TRIANGLES,0,6,Math.round(Q*(r?4e3:13e3))),e.depthMask(!0),e.disable(e.BLEND),u.render.calls++}e.bindFramebuffer(e.READ_FRAMEBUFFER,b.ms),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,b.sceneF),e.blitFramebuffer(0,0,b.w,b.h,0,0,b.w,b.h,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.READ_FRAMEBUFFER,b.ms),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,[e.COLOR_ATTACHMENT0,e.DEPTH_ATTACHMENT]),e.disable(e.DEPTH_TEST);let jt=b.scene;b.bloom.forEach((K,Q)=>{a.pass(f.down,K.f,K.w,K.h,{a:jt,texel:[1/K.w,1/K.h],first:+(Q===0)}),jt=K.t}),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE);for(let K=b.bloom.length-2;K>=0;K--){let Q=b.bloom[K];a.pass(f.up,Q.f,Q.w,Q.h,{a:b.bloom[K+1].t,texel:[1/Q.w,1/Q.h]})}e.disable(e.BLEND);let br=[0,0,0];if(_e&&me.lamp[1]>.01&&(A.set(me.lamp[0],me.lamp[1],me.lamp[2]).transformDirection(_.matrixWorldInverse),A.z<-.2)){let K=_.projectionMatrix.elements,Q=.5-.5*K[0]*A.x/A.z,Xe=.5-.5*K[5]*A.y/A.z,Qe=Math.max(0,Math.abs(Q-.5)-.5,Math.abs(Xe-.5)-.5),Rt=Math.max(0,1-Qe*1.6)*(.01+.03*Math.min(1,U.mist))*(1-.75*me.night)*Math.max(.15,1-me.lamp[1]);Rt>5e-4&&(d.rays([Q,Xe],b.w,b.h,Ue?.sky??d.sky),br=me.color.map(lt=>lt*Rt*Math.sqrt(me.direct)))}if(x.fill(0),rt&&rt.values.hearth[3]>.01){let K=rt.values.hearth,Q=ae.elements,Xe=lt=>{let _t=Q[3]*K[0]+Q[7]*lt+Q[11]*K[2]+Q[15];return[(Q[0]*K[0]+Q[4]*lt+Q[8]*K[2]+Q[12])/_t*.5+.5,(Q[1]*K[0]+Q[5]*lt+Q[9]*K[2]+Q[13])/_t*.5+.5,_t]},Qe=Xe(K[1]+.35),Rt=Xe(K[1]+1.35);Qe[2]>.4&&(x[0]=Qe[0],x[1]=Qe[1],x[2]=Rt[1]-Qe[1],x[3]=pe%1e3)}a.pass(f.finish,null,b.w,b.h,{warm:x,a:b.scene,b:b.bloom[0].t,rays:_e?d.shaft:E,rayColor:br,exposure:U.exposure,size:[b.w,b.h]})},portrait(C,_){let U=new Bo(27.5,1,.5,20),pe=new be(.13,.36,.05);U.position.set(-1.35,1.95,4.75),U.lookAt(pe),U.updateMatrixWorld(),U.matrixWorldInverse.copy(U.matrixWorld).invert();let ee=_*2,xe=a.texture(e.TEXTURE_2D,e.RGBA16F,ee,ee),Ee=a.store(0,e.DEPTH_COMPONENT24,ee,ee),ke=a.frame([[xe]]);e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,Ee);let Ge=a.texture(e.TEXTURE_2D,e.RGBA8,ee,ee),Be=a.frame([[Ge]]);e.bindFramebuffer(e.FRAMEBUFFER,ke),e.viewport(0,0,ee,ee),e.clearColor(0,0,0,0),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.depthMask(!0),e.disable(e.BLEND),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),ae.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse);let _e={g:new Ft,rider:null,index:0};C.updateMatrixWorld(!0),_e.g.position.y=-3,ue(),ne([{mesh:C,boat:_e}],{...c.uniforms,studio:1,eye:U.position,realEye:U.position,viewProjection:ae,haze:0,lamp:[-.42,.74,.52],lampColor:[4.4,4.3,4.1],zenith:[.4,.45,.5],tint:[.1,.1,.1],bounce:[.3,.3,.3],shadowMap:P,shadowMatrix:ce,shadowOn:0,slope:s.slope,laceMap:E,time:0,flash:0,wet:0,snowed:0},"full"),e.disable(e.DEPTH_TEST),a.pass(f.finish,Be,ee,ee,{warm:[0,0,0,0],a:xe,b:xe,rays:xe,rayColor:[0,0,0],exposure:.62,size:[ee,ee]});let $e=new Uint8Array(ee*ee*4),Ue=new Float32Array(ee*ee*4);e.readPixels(0,0,ee,ee,e.RGBA,e.UNSIGNED_BYTE,$e),e.bindFramebuffer(e.FRAMEBUFFER,ke),e.readPixels(0,0,ee,ee,e.RGBA,e.FLOAT,Ue);let me=new ImageData(ee,ee);for(let He=0;He<ee;He++)for(let Se=0;Se<ee;Se++){let Gt=4*(He*ee+Se),gt=4*((ee-1-He)*ee+Se);me.data[gt]=$e[Gt],me.data[gt+1]=$e[Gt+1],me.data[gt+2]=$e[Gt+2],me.data[gt+3]=Ue[Gt+3]>0?255:0}let ot=document.createElement("canvas"),We=document.createElement("canvas");ot.width=ot.height=ee,We.width=We.height=_,ot.getContext("2d").putImageData(me,0,0);let qe=We.getContext("2d");return qe.imageSmoothingQuality="high",qe.drawImage(ot,0,0,_,_),a.free(xe,Ge),a.drop(ke,Be),a.shed(Ee),f.model.use({studio:0}),We.toDataURL("image/webp",.86)},dispose(){for(let C of[...oe.values()])C.release();for(let C of J.values())e.deleteTexture(C);J.clear(),e.deleteVertexArray(z),e.deleteVertexArray(V),a.dispose(),e.isContextLost()||e.getExtension("WEBGL_lose_context")?.loseContext()}}}var{lerp:uo,clamp:Ro,smootherstep:Cr}=co,ms=new be(0,1,0),oo=new be,to=new be,_o=new be,ar=new Vt,us=new Vt,ct=new be,pn=["friend","water","sky","viewer","horizon","friend","water","viewer","sky","horizon","water"],ba=.36,wa=2.72;function Br(r,o,t){let e=Math.atan2(r,o);return Math.abs(e)>2.24&&e*t<0?e+t*2*Math.PI:e}function ga(r,o,t,e,a,n,s,i=!1,c=2.72){let{root:f,head:m}=r,d=f.parent,h=f.name==="frog",p=h?-1:d.position.x<t.x?1:-1,u=a*(.248+.027*o)+o*2.37+.123*Math.sin(.82*a+o),E=Math.floor(u),y=u-E,x=Cr(y,.012,.35),T=a*(.87+.09*o)+o*4.35,S=Cr(n,.015+.018*o,.34+.021*o),M=Cr(n,.042+.017*o,.44+.022*o);ar.copy(d.quaternion).invert(),_o.copy(f.position).applyQuaternion(d.quaternion).add(d.position);function w(re){let X=pn[(re+pn.length)%pn.length];if(X==="viewer")ct.copy(t).y+=.916;else if(X==="friend"&&e)ct.copy(e.position).y+=.84;else{let le=(i?Math.PI:0)+(X==="horizon"?-p*1.11:X==="sky"?p*.87:p*.31);ct.set(Math.sin(le)*2,X==="water"?-.9:X==="sky"?.78:.07,Math.cos(le)*2).applyQuaternion(d.quaternion).add(_o)}ct.sub(_o).applyQuaternion(ar);let b=Br(ct.x,ct.z,p);return[i?Math.PI+Ro(Math.atan2(-Math.sin(b),-Math.cos(b)),-1,1):Ro(b,-1.42,1.42),Ro(-Math.atan2(ct.y,Math.hypot(ct.x,ct.z)),h?-.78:-.37,.47)]}let[P,q]=w(E-1),[j,N]=w(E),G=uo(P,j,x),F=uo(q,N,x),k=s?Math.min(1,s.f*2.2)*Cr(Math.sin(a*.37+o*2.1),-.95,-.4):0;k>0&&(ct.copy(s.at).sub(_o).applyQuaternion(ar),G=uo(G,Ro(Br(ct.x,ct.z,p),-1.9,1.9),k),F=uo(F,Ro(-Math.atan2(ct.y,Math.hypot(ct.x,ct.z)),h?-.78:-.5,.47),k)),oo.copy(t),oo.y+=c,wa=c,oo.z-=8.7,to.copy(oo).sub(_o).applyQuaternion(ar);let B=Br(to.x,to.z,p);i&&B<0&&(B+=2*Math.PI);let z=i?uo(Math.PI,B,.6):uo(G*.32,B-p*.29,M);f.quaternion.setFromAxisAngle(ms,z),!h&&i&&f.quaternion.multiply(us.setFromAxisAngle(ct.set(1,0,0),-ba)),!h&&!i&&(f.position.x=-.18*Math.sin(z),f.position.z=-.18*Math.cos(z)),to.copy(oo).sub(d.position).applyQuaternion(ar).sub(f.position);let V=Br(to.x,to.z,p);i&&V<0&&(V+=2*Math.PI);let I=-Math.atan2(to.y,Math.hypot(to.x,to.z)),oe=uo(G,V,S)+(.084-.054*S)*Math.sin(T),J=uo(F,I,S)+.019*Math.cos(T*1.34);m.rotation.set(Ro(J+(i&&!h?ba:0),-.85,.56),Ro(oe-z,-1.13,1.13),.039*Math.cos(.74*T)-.026*p*S,"YXZ")}function za(r,o){return r.head.getWorldPosition(_o),r.head.getWorldDirection(ct),oo.copy(o),oo.y+=wa,oo.z-=8.7,ct.dot(oo.sub(_o).normalize())}var sr=["tiger","dog","monkey","gorilla","frog"];function Vr(r){r.removeFromParent(),r.traverse(o=>{let t=o;t.geometry?.dispose(),t.material?.map&&(t.material.map.image?.close?.(),t.material.map.dispose()),t.material?.dispose()})}function ds(r,o,t,e,a){let n=r[o]/a,s=r[o+1]/a,i=r[o+2]/a;for(let c of t)for(let f=0;f<c.length;f+=3)if((c[f]-n)**2+(c[f+1]-s)**2+(c[f+2]-i)**2<2e-7){for(let d=0;d<3;d++)r[o+d]=c[f+d]*e;return}for(let c=0;c<3;c++)r[o+c]*=e/a}function Ta(r,o,t,e,a,n){let s=1+(n-1)*a;for(let p=0;p<3;p++)r[t+p]*=s;if(!e)return;let i=.29*e,c=Math.cos(i),f=Math.sin(i),m=r[t+1]+1.91,d=r[t+2]-.37;r[t+1]=c*m-f*d-1.91,r[t+2]=f*m+c*d+.37;let h=o[t+1];o[t+1]=c*h-f*o[t+2],o[t+2]=f*h+c*o[t+2]}async function Ma(r,o){let t=await o(r),e=r==="frog",a=t.indexOf(10)+1,{parts:n,neck:s,strands:i,pelt:c}=JSON.parse(new TextDecoder().decode(t.subarray(0,a))),f=y=>t.slice(a,a+=y),m=new Ft,d=new Ft;m.add(d),m.name=r,d.scale.setScalar(e?1:r==="monkey"||r==="gorilla"?1.49:1.41);let h=r==="monkey"?1.23:r==="gorilla"?1.24:1.13,p=[];d.position.set(0,e?0:.124,e?0:r==="gorilla"?.22:.14);let u=e?.139:.128;m.scale.setScalar(u);let E=[1.55,2.4,1.25,4.6,1.35][sr.indexOf(r)];try{for(let[y,x,T,S,M]of n){let w=Float32Array.from(new Int16Array(f(y*6).buffer),I=>I/(M?2e3:1e4)),P=Float32Array.from(new Uint16Array(f(y*4).buffer),I=>I/65535),q=Float32Array.from(new Int8Array(f(y*3).buffer),I=>I/127),j=f(y),N=M&&s?Float32Array.from(f(y),I=>I/255):null;if(!M&&!T&&p.push(w),e&&f(y*15),M)for(let I=0;I<y;I++){let oe=N?.[I]??0;oe===1?ds(w,I*3,p,d.scale.x,h):Ta(w,q,I*3,j[I]/255,oe,d.scale.x/h)}let G=new Uint16Array(f(6*x).buffer),F=await createImageBitmap(new Blob([f(S)],{type:"image/webp"}),{imageOrientation:"flipY"}),k=new Sr(F);k.colorSpace=Cn,k.needsUpdate=!0;let B=new Mo;for(let[I,oe,J]of[["position",w,3],["normal",q,3],["uv",P,2]])B.setAttribute(I,new wt(oe,J));M&&B.setAttribute("aux",new wt(Float32Array.from(j),1)),B.setIndex(new wt(G,1));let z=new Vo({map:k,shininess:T?80:8,specular:T?12041674:1381657,side:Dn});z.color.multiplyScalar(T?1.64:E),r==="monkey"&&!M&&!T&&x<y/2&&(z.color.r*=1.65,z.color.g*=2.4,z.color.b*=3.8);let V=new Ht(B,z);N&&(B.setAttribute("neck",new wt(N,1)),B.userData.neckJoint=d),(M?m:d).add(V)}for(let y of[!1,!0]){let x=y?c:i;if(!x)continue;let T=y&&s?20:19,S=y||r==="monkey"?3:1,M=!y&&r==="gorilla"?.29:1,w=new DataView(f(x*T).buffer),P=x*S*2,q=new Float32Array(P*3),j=new Float32Array(P*3),N=new Float32Array(P*3),G=new Float32Array(P),F=new Float32Array(P);for(let z=0;z<x;z++){let V=T*z,I=w.getUint8(V+18),oe=I>127?92:210,J=T===20?w.getUint8(V+19)/255:0;for(let re=0;re<S;re++){let X=(z*S+re)*6;for(let b=0;b<3;b++){let le=w.getInt8(V+9+b)/oe,D=re?Math.sin(z*13.7+b*41+re*3.1):0;q[X+b]=w.getInt16(V+b*2,!0)/(y?2e3:1e4)+D*(y?.026:.007),N[X+b]=N[X+b+3]=w.getInt8(V+12+b)/127;let ae=y?.029:re?.016:0;q[X+b+3]=q[X+b]+le*(.8-.09*re)+D*.014+N[X+b]*ae;let ce=(w.getUint8(V+15+b)*M/255)**2.2*E;j[X+b]=ce*(y?.94:.76),j[X+b+3]=ce*(1.2+.22*Math.sin(z*23+re))}if(y)for(let b of[X,X+3])G[b/3]=J,F[b/3]=(I&127)*255/127,Ta(q,N,b,(I&127)/127,J,d.scale.x/h)}}let k=new Mo;k.setAttribute("position",new wt(q,3)),k.setAttribute("color",new wt(j,3)),k.setAttribute("normal",new wt(N,3));let B=new Eo(k,new _r({vertexColors:!0,transparent:!0,opacity:y?.36:.23,depthWrite:!1}));y&&(k.setAttribute("aux",new wt(F,1)),k.setAttribute("neck",new wt(G,1)),k.userData.neckJoint=d),(y?m:d).add(B)}if(a!==t.length)throw Error("Unknown seated model layout");return{root:m,head:d}}catch(y){throw Vr(m),y}}var Ir={wind:6,direction:-17,fetch:14,height:1,swell:.3,swellFrom:12,swellLength:46,chop:1.05,ripples:1,whitecaps:0,depth:60,light:1,sparkle:.6,sun:30,azimuth:-18,mist:.18,ev:0,cover:.35,towers:.25,cirrus:.6,drift:1,rain:0,snow:0,bolts:0,glow:0,aurora:0,spouts:0,spoutSize:1,dare:.7,island:0,shore:15,side:-14,along:-30,wr:.0032,wg:.0225,wb:.052,deck:0,cloudy:.5,sown:7,galaxy:1,moon:1.6,seat:0,fire:1},ro={wr:.003,wg:.042,wb:.062},Oo={wr:.006,wg:.025,wb:.03},ir={wr:.0024,wg:.013,wb:.03},Ze=(r,o)=>[r,{...Ir,...o}],ps={lagoon:Ze("Clear lagoon",{sown:18,deck:2,...ro,wind:4.6,fetch:5,height:1,swell:.1,swellLength:24,ripples:.95,chop:1,depth:2.3,light:1.15,ev:.3,sun:46,azimuth:-58,cover:.3,towers:.18,cirrus:.7,sparkle:.8}),glass:Ze("Glass",{sown:12,deck:2,...ro,wind:1.5,fetch:4,height:.5,swell:.07,swellLength:34,ripples:.34,chop:.8,sun:24,azimuth:-24,cover:.34,cirrus:1.1,towers:.35,depth:5.5,ev:.2,wg:.034,wb:.06}),island:Ze("Tropical island",{sown:23,deck:2,...ro,wind:4.4,fetch:7,height:.9,swell:.16,swellLength:30,ripples:.9,depth:3.4,light:1.1,ev:.62,sun:50,azimuth:-122,cover:.32,towers:.46,cirrus:.5,mist:.1,sparkle:.8,island:1,along:62,side:34}),beach:Ze("Tropical beach",{sown:27,deck:2,...ro,wind:4.4,fetch:7,height:.9,swell:.16,swellLength:30,ripples:.9,depth:3.4,light:1.1,ev:.62,sun:50,azimuth:-122,towers:.46,cirrus:.5,mist:.1,sparkle:.8,island:1,cover:.28}),camp:Ze("Night on the beach",{sown:12,deck:2,...ro,wind:4.2,fetch:7,height:.9,swell:.14,swellLength:30,ripples:.8,depth:3.4,sun:-17,azimuth:33,cover:.16,towers:.2,cirrus:.25,mist:.06,sparkle:.9,glow:.8,ev:-.4,island:1,seat:1,side:180,shore:-13,along:-22}),lounge:Ze("Beach chairs",{sown:27,deck:2,...ro,wind:4.4,fetch:7,height:.9,swell:.16,swellLength:30,ripples:.9,depth:3.4,light:1.1,ev:.5,sun:38,azimuth:-62,towers:.46,cirrus:.5,mist:.1,sparkle:.8,cover:.28,island:1,seat:1,side:180,shore:-13,along:-22,fire:0}),noon:Ze("Tropical noon",{sown:9,deck:1,...ro,wind:5.6,fetch:9,height:1,swell:.22,depth:4.2,light:1.1,ev:.25,sun:70,azimuth:-24,cover:.42,towers:.42,cirrus:.3}),golden:Ze("Golden hour",{sown:31,deck:2,wind:4.8,fetch:14,height:.95,swell:.35,sun:7.5,azimuth:-9,cover:.36,towers:.3,cirrus:1.3,mist:.35,sparkle:.9,wg:.024,wb:.04}),sunset:Ze("Last light",{sown:5,deck:4,wind:5.4,fetch:15,height:1.05,swell:.4,sun:1.4,azimuth:-10,cover:.34,towers:.22,cirrus:1.5,mist:.42,ev:-.08,sparkle:.9,...ir}),wind:Ze("Wind swell",{sown:16,deck:3,wind:9.2,fetch:40,direction:24,swellFrom:8,height:1,swell:.75,swellLength:58,ripples:1.15,chop:1.15,whitecaps:.34,sun:36,azimuth:42,cover:.42,towers:.2,cirrus:.8}),rain:Ze("Summer rain",{...Oo,wind:5.2,fetch:14,height:.85,swell:.22,sun:42,azimuth:25,cover:.9,towers:.45,mist:.95,rain:.75,ripples:.8,cirrus:0,wg:.034,wb:.04}),mist:Ze("Sea mist",{deck:0,...Oo,wind:2.6,fetch:12,height:.8,swell:.28,sun:13,azimuth:8,mist:2.6,cover:.45,towers:.1,cirrus:0,ripples:.7}),gale:Ze("Gale",{sown:3,deck:5,...Oo,wind:13.5,fetch:55,direction:30,swellFrom:14,height:.92,swell:1.15,swellLength:70,ripples:1.2,chop:1.15,whitecaps:.62,sun:27,azimuth:38,cover:.66,towers:.4,mist:.5,wg:.036,wb:.05}),storm:Ze("Wild storm",{...Oo,wind:17,fetch:75,direction:-26,swellFrom:-8,height:1,swell:2,swellLength:76,ripples:1.2,chop:1.22,whitecaps:.92,sun:31,azimuth:20,cover:.93,towers:.8,cirrus:0,mist:.9,rain:.5,ev:-.25,wg:.05,wb:.056}),thunder:Ze("Thunderstorm",{...Oo,wind:12,fetch:40,direction:-20,swellFrom:-4,height:.9,swell:.9,swellLength:66,whitecaps:.55,sun:4,azimuth:120,cover:.95,towers:1,cirrus:0,mist:.8,rain:.9,bolts:1,ev:-1,wg:.022,wb:.03}),spouts:Ze("Waterspouts",{...ro,wind:5.6,fetch:20,height:.9,swell:.35,direction:-20,sun:13,azimuth:-34,cover:.52,towers:.62,cirrus:.5,mist:.45,sparkle:.8,spouts:3,spoutSize:.75,dare:.8,ev:.1,wg:.034,wb:.052}),tornado:Ze("Tornado",{...Oo,wind:14,fetch:45,direction:-22,swellFrom:-6,height:.95,swell:1,swellLength:62,chop:1.18,whitecaps:.68,sun:8,azimuth:-62,cover:.94,towers:.95,cirrus:0,mist:.55,rain:.22,bolts:.5,spouts:1,spoutSize:2.4,dare:1,ev:-.25,wg:.034,wb:.04}),snow:Ze("Snowfall",{...ir,wind:3.4,fetch:9,height:.8,swell:.2,sun:16,azimuth:-22,cover:.88,towers:.1,mist:1.25,snow:.85,cirrus:0,ripples:.75,wg:.021,wb:.028}),night:Ze("Moonlit night",{sown:44,deck:2,...ir,wind:4.6,fetch:14,height:.95,swell:.35,sun:-14,azimuth:17,cover:.3,towers:.2,cirrus:.5,ev:-.05,sparkle:.9,glow:.3}),plankton:Ze("Glowing plankton",{...ir,wind:3,fetch:7,height:.7,swell:.14,sun:-44,azimuth:150,cover:.12,towers:.1,cirrus:.2,glow:1,ev:-.7}),aurora:Ze("Northern lights",{...ir,wind:2.4,fetch:7,height:.65,swell:.15,sun:-40,azimuth:165,cover:.1,towers:.1,cirrus:0,aurora:1,ripples:.6,ev:.05})},hn=[["beach","On the beach"],["shallow","In shallow water"],["deep","In deep water"]],lr={morning:["Morning",{sun:17,azimuth:-64,ev:.35},{sown:27,mist:.26,cirrus:.9,cover:.28}],day:["Midday",{sun:50,azimuth:-122,ev:.55},{}],golden:["Golden hour",{sun:7.5,azimuth:-9,ev:0},{sown:31,deck:2,cover:.36,towers:.3,cirrus:1.3,mist:.35}],sunset:["Sunset",{sun:1.4,azimuth:-10,ev:-.08},{sown:5,deck:4,cover:.34,towers:.22,cirrus:1.5,mist:.42}],night:["Night",{sun:-17,azimuth:33,ev:-.4},{sown:12,deck:2,cover:.16,towers:.2,cirrus:.25,mist:.06,glow:.8}]},cr=[["lagoon","Clear"],["glass","Calm and glassy"],["noon","Fair, with clouds"],["wind","Wind swell"],["rain","Summer rain"],["mist","Sea mist"],["gale","Gale"],["storm","Wild storm"],["thunder","Thunderstorm"],["spouts","Waterspouts"],["tornado","Tornado"],["snow","Snowfall"],["aurora","Northern lights"]],xn={golden:{preset:"lagoon",time:"golden"},sunset:{preset:"lagoon",time:"sunset"},night:{preset:"lagoon",time:"night"},plankton:{preset:"lagoon",time:"night"},island:{preset:"lagoon",place:"shallow",island:!0,time:"day"},beach:{preset:"lagoon",place:"shallow",island:!0,time:"day"},lounge:{preset:"lagoon",place:"beach",time:"day"},camp:{preset:"lagoon",place:"beach",time:"night"}};function fr({place:r,island:o,time:t,preset:e}){let a=ps[e][1],[,n,s]=lr[t],i={...a,...n},c=a.cover<.6&&a.rain+a.snow+a.bolts+a.spouts+a.aurora===0&&a.mist<1;c&&e!=="noon"?Object.assign(i,s):(i.ev=n.ev*(a.cover>.8?.4:1)+Math.max(-.6,a.ev<0?a.ev:0),c&&(i.glow=n.sun<-3?.8:0)),n.sun<-3&&!c&&(i.glow=.3);let f=o||r==="beach",m=r!=="deep",d=a.wind<7;return i.island=+f,i.seat=+(r==="beach"),Object.assign(i,r==="beach"?{side:180,shore:-13,along:-22}:m?{side:-14,shore:15,along:-30}:{side:22,shore:230,along:20}),m?(d&&c&&Object.assign(i,{fetch:Math.min(a.fetch,7),height:Math.min(a.height,.9),swell:Math.min(a.swell,.16),swellLength:30}),f?i.depth=Math.min(a.depth,3.4):(i.swell=Math.min(i.swell,.9),i.height=i.height*(a.wind>9?.7:1),i.depth=1.7+1.6*i.swell+.09*Math.max(0,a.wind-5))):(i.depth=60,a.wr===ro.wr&&Object.assign(i,{wr:Ir.wr,wg:Ir.wg,wb:Ir.wb}),d&&c&&e!=="glass"&&Object.assign(i,{fetch:14,height:1,swell:Math.max(a.swell,.3),swellLength:46})),i.fire=n.sun<5&&a.rain<.3?1:0,i}var Ea=0,tt=1,it=2,hs=3,mr=4,At=5,xs=6,fe=2*Math.PI,{sin:H,cos:Y,sqrt:ur,abs:St,min:et,max:pt,exp:ao,PI:ze,hypot:Nt,atan2:ka,sign:vs}=Math,Pe=(r,o,t)=>r+(o-r)*t,Po=(r,o,t)=>{let e=pt(0,et(1,(t-r)/(o-r)));return e*e*(3-2*e)},Gr=()=>[1,0],bn=class{p=[];n=[];c=[];a=[];i=[];solid=[];patch(o,t,e,a,n=Gr,s=[0,1,0,1],i=1){let c=this.p.length/3,[f,m,d,h]=s,p=new zo(a.color),u=.0015;for(let E=0;E<=e;E++)for(let y=0;y<=t;y++){let x=Pe(f,m,y/t),T=Pe(d,h,E/e),S=o(x,T),M=pt(.002,et(.998,x)),w=pt(.004,et(.996,T)),q=x<.002||x>.998||T<.004||T>.996?o(M,w):S,j=o(M+u,w),N=o(M,w+u),G=j[0]-q[0],F=j[1]-q[1],k=j[2]-q[2],B=N[0]-q[0],z=N[1]-q[1],V=N[2]-q[2],I=(F*V-k*z)*i,oe=(k*B-G*V)*i,J=(G*z-F*B)*i,re=Nt(I,oe,J)||1;this.p.push(...S),this.n.push(I/re,oe/re,J/re),this.c.push(p.r,p.g,p.b);let[X,b]=n(x,T);this.a.push(X,b,1,a.finish??Ea)}for(let E=0;E<e;E++)for(let y=0;y<t;y++){let x=c+E*(t+1)+y,T=x+1,S=x+t+1,M=S+1;this.i.push(x,T,S,T,M,S)}}ring(o,t,e={}){let a=e.R??.68,n=e.r??.25,s=e.bulge??.01,i=e.turn??0,c=fe/o,f=(p,u)=>{let E=((p-i)/c%1+1)%1,y=et(E,1-E)*c*a,x=1-s*ao(-y/.022)/n-s*.55*ao(-y/.09)/n+(e.puff?.(p)??0),T=u*fe,S=a+n*x*Y(T);return[S*H(p),n*x*H(T),S*Y(p)]},m=[...e.lines??[]].sort((p,u)=>p[0]-u[0]),d=[],h=0;for(let[p,u,E]of m)p>h&&d.push([h,p,null]),d.push([p,u,E]),h=u;h<1&&d.push([h,1,null]);for(let p=0;p<o;p++)for(let[u,E,y]of d){let T=(S,M)=>{let w=S-.13*H(fe*S);return f(i+(p+w)*c,M)};this.patch(T,18,pt(2,Math.round((E-u)*52)),y??t(p),(S,M)=>{let w=S-.13*H(fe*S);return[et(w,1-w)*c*a,(M+p*.37)*fe*n]},[0,1,u,E])}this.solid.push((p,u,E)=>Nt(Nt(p,E)-a,u)-n)}tube(o,t,e,a={}){let n=new Jo(o.map(x=>new be(...x)),!1,"centripetal"),s=64,i=n.computeFrenetFrames(s,!1),c=n.getLength(),f=a.flat??1,m=a.welds??0,d=n.getSpacedPoints(s),h=(x,T)=>{let S=x*s,M=et(s-1,Math.floor(S)),w=S-M,P=d[M],q=d[M+1],j=i.normals[M],N=i.normals[M+1],G=i.binormals[M],F=i.binormals[M+1],k=t(x),B=et(x,1-x)*c,z=B<k?ur(pt(0,1-(1-B/k)**2)):1,V=k*z;if(m){let re=x*m%1,X=et(re,1-re)*c/m;V*=1-.1*ao(-X/.012)-.05*ao(-X/.05)}let I=T*fe,oe=Y(I)*V,J=H(I)*V*f;return[Pe(P.x,q.x,w)+Pe(j.x,N.x,w)*oe+Pe(G.x,F.x,w)*J,Pe(P.y,q.y,w)+Pe(j.y,N.y,w)*oe+Pe(G.y,F.y,w)*J,Pe(P.z,q.z,w)+Pe(j.z,N.z,w)*oe+Pe(G.z,F.z,w)*J]},p=(x,T)=>{let S=et(T,1-T,St(T-.5))*fe*t(x);if(!m)return[a.seam===!1?1:S,x*c];let M=x*m%1,w=et(M,1-M)*c/m;return w<S||a.seam===!1?[w,T*fe*t(x)]:[S,x*c]},u=a.n??Math.max(10,Math.round(c*46)),E=a.sides??26,y=0;for(let[x,T,S]of[...a.lines??[],[1,1,e]])x>y&&this.patch(h,Math.max(2,Math.round(u*(x-y))),E,e,p,[y,x,0,1],-1),T>x&&this.patch(h,Math.max(2,Math.round(u*(T-x))),E,S,p,[x,T,0,1],-1),y=T;if(a.solid!==!1)for(let x=0;x<=8;x++){let T=d[Math.round(x/8*s)],S=t(x/8);this.solid.push((M,w,P)=>Nt(M-T.x,w-T.y,P-T.z)-S)}}blob(o,t,e,a={}){let n=new Qo(...a.turn??[0,0,0],"YXZ"),s=new bt().makeRotationFromEuler(n),i=a.n??22,c=new be,f=(d,h)=>{let p=d*fe,u=h*ze,E=[H(u)*H(p),-Y(u),H(u)*Y(p)],y=a.shape?.(E)??1;return c.set(E[0]*t[0]*y,E[1]*t[1]*y,E[2]*t[2]*y).applyMatrix4(s),[c.x+o[0],c.y+o[1],c.z+o[2]]},m=pt(...t);if(this.patch(f,i*2,i,e,a.seam===0?Gr:(d,h)=>{let p=d*fe,u=h*ze;return[St(H(u)*H(p))*t[0],ka(Y(u)*t[1],H(u)*Y(p)*t[2])*m]}),a.solid!==!1&&m>.03){let d=s.clone().invert(),h=new be,p=et(...t);this.solid.push((u,E,y)=>(h.set(u-o[0],E-o[1],y-o[2]).applyMatrix4(d),(Nt(h.x/t[0],h.y/t[1],h.z/t[2])-1)*p))}}pillow(o,t,e,a,n={}){let s=n.centre??[o.reduce((F,k)=>F+k[0],0)/o.length,o.reduce((F,k)=>F+k[1],0)/o.length],i=new Jo(o.map(F=>new be(F[0],F[1],0)),!0,"catmullrom",.55),c=i.getLength(),f=160,m=i.getSpacedPoints(f),d=new be,h=F=>{let k=(F%1+1)%1*f,B=Math.floor(k);return d.copy(m[B]).lerp(m[B+1]??m[0],k-B)},p=n.n??Math.max(36,Math.round(c*70)),u=n.hem??.012,E=a(s[0],s[1],0),y=h(.1).clone(),x=h(.12).clone(),T=a(y.x,y.y,0),S=a(x.x,x.y,0),M=a(s[0],s[1],.01),w=S.map((F,k)=>F-T[k]),P=T.map((F,k)=>F-E[k]),q=M.map((F,k)=>F-E[k]),j=vs((w[1]*P[2]-w[2]*P[1])*q[0]+(w[2]*P[0]-w[0]*P[2])*q[1]+(w[0]*P[1]-w[1]*P[0])*q[2])||1;for(let F of[1,-1]){let k=(z,V)=>{let I=h(z),oe=Pe(s[0],I.x,V),J=Pe(s[1],I.y,V),re=Nt(I.x-s[0],I.y-s[1]),X=t*ur(pt(0,1-V**2.3))*et(1,re/(t*1.2));return n.ribs&&(X*=1-.38*ao(-60*(((oe-s[0])*n.ribs%1+1.5)%1-.5)**2)),a(oe,J,X*F)};this.patch(k,p,12,e,(z,V)=>{let I=h(z);return[(1-V)*Nt(I.x-s[0],I.y-s[1]),z*c]},[0,1,0,1],F*j);let B=(z,V)=>{let I=h(z),oe=I.x-s[0],J=I.y-s[1],re=Nt(oe,J)||1;return a(I.x+oe/re*u*V,I.y+J/re*u*V,F*.0012)};this.patch(B,p,1,e,(z,V)=>[.02+V*.01,z*c],[0,1,0,1],F*j)}let N=a(s[0],s[1],0),G=et(...o.map(F=>Nt(F[0]-s[0],F[1]-s[1])))*.6;this.solid.push((F,k,B)=>Nt(F-N[0],k-N[1],B-N[2])-G)}torus(o,t,e,a,n={}){let s=n.a0??0,i=n.a1??fe;this.patch((c,f)=>{let m=Pe(s,i,c),d=f*fe,h=o+t*Y(d);return[h*H(m),e+t*H(d),h*Y(m)]},n.n??96,n.sides??8,a,(c,f)=>[1,c*o*fe])}seat(o,t,e={}){let a=e.spokes??12,n=e.y??-.02,s=(i,c)=>{let f=i*fe,m=c*.505,d=(i*a%1+1)%1,h=et(d,1-d)*fe*m/a,p=St(m-.19);return[m*H(f),n+.1*(m/.5)**3+.03*(1-ao(-h/.03))*Po(.02,.12,m)*(1-ao(-p/.03))*(1-Po(.42,.5,m)),m*Y(f)]};this.patch(s,a*12,20,o,(i,c)=>{let f=c*.505,m=(i*a%1+1)%1,d=et(m,1-m)*fe*f/a;return[et(d,St(f-.19)),f+i*3]},[0,1,.01,1],-1),this.torus(.19,.004,n+.006,t,{sides:6})}handle(o,t,e){let a=(n,s,i=.68)=>[i*H(o+n),s,i*Y(o+n)];for(let n of[-.19,.19]){let[s,i,c]=a(n,.236);this.blob([s,i,c],[.074,.017,.074],e,{n:12,seam:0,solid:!1}),this.blob([s,i+.012,c],[.05,.014,.05],{color:t.color,finish:At},{n:10,seam:0,solid:!1})}this.tube([a(-.19,.245),a(-.155,.3),a(-.06,.322),a(.06,.322),a(.155,.3),a(.19,.245)],()=>.0195,t,{sides:12,n:30,seam:!1,solid:!1});for(let n=-4;n<=4;n++){let s=n*.027,[i,c,f]=a(s,.3225);this.blob([i,c,f],[.0245,.0245,.0062],{color:t.color,finish:At},{turn:[0,o+s+ze/2,0],n:7,seam:0,solid:!1})}}valve(o,t){let e=.68*H(o),a=.68*Y(o);for(let[n,s,i,c]of[[.052,.01,.247,16053486],[.037,.016,.257,t],[.026,.012,.27,16053486]])this.patch((f,m)=>{let d=f*fe,h=m<.3?m/.3:1,p=m<.3?0:m<.7?(m-.3)/.4:1;return m<.7?[e+n*H(d),i+s*(m/.7),a+n*Y(d)]:[e+n*(1-(m-.7)/.3)*H(d),i+s,a+n*(1-(m-.7)/.3)*Y(d)]},24,10,{color:c,finish:At})}rope(o,t,e,a,n){for(let s=0;s<a;s++){let i=s*fe/a,c=i+fe/a,f=m=>{let d=Pe(i,c,m),h=.03*H(ze*m);return[(o+h)*H(d),t-.055*H(ze*m),(o+h)*Y(d)]};this.tube([f(0),f(.25),f(.5),f(.75),f(1)],()=>.0125,e,{sides:10,n:34,seam:!0,solid:!1}),this.blob([o*.995*H(i),t,o*.995*Y(i)],[.034,.05,.022],n,{turn:[0,i,0],n:9,seam:0,solid:!1})}}eye(o,t,e,a={}){let n=e,s=(c,f,m)=>[o[0]+c*Y(t)+m*H(t),o[1]+f,o[2]-c*H(t)+m*Y(t)],i=[a.tilt??0,t,0];if(a.white!==-1&&this.blob(o,[n,n*1.12,n*.42],{color:a.white??16777215,finish:tt},{turn:i,n:16,seam:0,solid:!1}),a.iris!==void 0&&this.blob(s(0,0,n*.16),[n*.78,n*.9,n*.36],{color:a.iris},{turn:i,n:14,seam:0,solid:!1}),this.blob(s(0,0,n*(a.iris!==void 0?.25:.18)),[n*.6,n*.74,n*.34],{color:724246},{turn:i,n:14,seam:0,solid:!1}),this.blob(s(n*.2,n*.28,n*.53),[n*.19,n*.21,n*.05],{color:16777215,finish:tt},{turn:i,n:8,seam:0,solid:!1}),this.blob(s(-n*.17,-n*.27,n*.52),[n*.09,n*.1,n*.04],{color:16777215,finish:tt},{turn:i,n:7,seam:0,solid:!1}),a.lid!==void 0&&this.blob(s(0,n*.62,-n*.04),[n*1.08,n*.62,n*.5],{color:a.lid},{turn:i,n:14,solid:!1}),a.lash)for(let c of[-1,0,1])this.tube([s(c*n*.42,n*.86,n*.14),s(c*n*.62,n*1.12,n*.26),s(c*n*.92,n*1.3,n*.24)],f=>n*.075*(1-.6*f),{color:1315356},{sides:7,n:8,seam:!1,solid:!1})}finish(){let{p:o,n:t,a:e,solid:a}=this;for(let s=0;s<o.length/3;s++){let i=0,c=o[3*s],f=o[3*s+1],m=o[3*s+2],d=t[3*s],h=t[3*s+1],p=t[3*s+2];for(let[u,E]of[[.045,1],[.17,.8]]){let y=u,x=c+d*u,T=f+h*u,S=m+p*u;for(let M of a)y=et(y,M(x,T,S));i+=E*(1-pt(0,y)/u)}e[4*s+2]=pt(.16,1-.72*et(1,i))}let n=new Mo;for(let[s,i,c]of[["position",o,3],["normal",t,3],["color",this.c,3],["aux",e,4]])n.setAttribute(s,new wt(new Float32Array(i),c));return n.setIndex(this.i.length>0?new wt(o.length/3>65535?new Uint32Array(this.i):new Uint16Array(this.i),1):null),n.userData.cell=.028,n}},dt=16644850,vn=1053471,Tt=(r,o,t)=>[r*H(o),t,r*Y(o)],ge=.79,no=r=>{let o=H(r),t=Y(r);return(e,a,n)=>[.68*o+e*t+n*o,a,.68*t-e*o+n*t]},po=(r,o,t,e,a={})=>{let n=a.size??1,s=a.lift??.12;for(let i=2;i>=0;i--){let c=(.62-.13*i)*n,f=(.15-.018*i)*n,m=[[-.1*n,-f*.1],[-.04*n,f*.85],[c*.3,f*1.05],[c*.72,f*.8],[c,f*.42],[c*.8,-f*.15],[c*.62,-f*.48],[c*.3,-f*.8],[0,-f*.72]];r.pillow(m,.04*n,i===1?e:t,(d,h,p)=>{let u=pt(0,(d+.1)/(c+.1)),E=o*(ze/2-.62+(d+.05)*1.18),y=.62-.17*i+h*3.1+u*u*.25,x=.262+.022*(2-i)+p+s*u*u;return[(.68+x*Y(y))*H(E),x*H(y)+s*.75*u*u,(.68+x*Y(y))*Y(E)]},{n:60,centre:[c*.3,0]})}},yn=(r,o,t={})=>{let e=t.size??1;for(let a of[-1,1,0])r.pillow([[0,-.055],[.1,.075],[.24,.085],[.36,.035],[.4,-.01],[.33,-.055],[.18,-.09]],.045*e,o,(n,s,i)=>{let c=ze+a*(.13+n*.35),f=.8+n*.62*e,m=.08+n*.72*e-n*n*.35+(a?0:.045)+i*.8;return[f*H(c)+s*Y(c)*e,m-St(s)*.25,f*Y(c)-s*H(c)*e-i*.5]},{ribs:0,centre:[.17,0]})},Lo=(r,o,t,e={})=>{r.ring(e.panels??16,e.paint??(()=>o),{lines:[[.956,.972,{color:t,finish:tt}]]}),r.seat({color:e.seat??o.color,finish:e.seatFinish},{color:t,finish:tt}),r.torus(.93,.0065,-.004,{color:t},{n:140});for(let a of e.handles??[-1.75,2.35])r.handle(a,{color:1777713,finish:At},{color:e.pad??t});r.valve(ze-.45,t)},dr={ring:{name:"Classic ring",colors:[["Lagoon",[506043,dt,674418,16763197]],["Cherry",[15214652,dt,9375780,16767392]],["Lemon",[16761370,dt,1855388,16742981]]],make(r,o){Lo(r,{color:o[0]},o[2],{panels:16,paint:t=>({color:t%4===0?o[1]:o[0]}),handles:[-.95,.95,ze-.55,ze+.55]});for(let t=0;t<4;t++)for(let e of[-1,1])for(let[a,n,s]of[[0,.016,o[2]],[.03,.016,o[3]]]){let i=(t*4+.5)*fe/16+e*(fe/32+a+.004);r.patch((c,f)=>{let m=i+(c-.5)*n,d=f*fe,h=.2465;return[(.68+h*Y(d))*H(m),h*H(d),(.68+h*Y(d))*Y(m)]},2,44,{color:s,finish:tt})}}},rescue:{name:"Rescue ring",colors:[["Harbour",[16730644,dt,15985362]],["Navy",[1194618,dt,15985362]],["Beach",[16736141,dt,16773304]]],make(r,o){r.ring(16,t=>({color:t%4<1?o[1]:o[0]}),{bulge:.007,turn:fe/32}),r.seat({color:o[1]},{color:o[0]}),r.rope(.93,.045,{color:o[2],finish:xs},8,{color:2304058,finish:At}),r.valve(ze-.45,o[0]),r.handle(-.62,{color:1777713,finish:At},{color:o[1]}),r.handle(.62,{color:1777713,finish:At},{color:o[1]})}},flamingo:{name:"Flamingo",colors:[["Rose",[16740252,16759245,14692975,dt]],["Coral",[16738893,16758170,14039594,dt]],["Pearl",[16759247,16769514,15891108,dt]]],make(r,o){let t=o[0]===16759247?it:Ea,e={color:o[0],finish:t},a=no(ge);Lo(r,e,o[2],{seat:o[1],seatFinish:t}),po(r,1,e,{color:o[1],finish:t}),po(r,-1,e,{color:o[1],finish:t}),yn(r,e),r.tube([a(0,.06,-.02),a(0,.3,.15),a(0,.53,.13),a(0,.75,-.02),a(0,.96,-.02),a(0,1.1,.1),a(0,1.09,.22)],n=>Pe(.135,.098,Po(0,.5,n)),e,{welds:9,sides:30,n:90}),r.blob(a(0,1.1,.2),[.142,.14,.172],e,{turn:[.12,ge,0],n:28}),r.tube([a(0,1.085,.3),a(0,1.075,.42),a(0,1,.525),a(0,.905,.545)],n=>Pe(.098,.04,n**1.4),{color:o[3]},{sides:24,n:34,lines:[[.56,1,{color:vn}]]});for(let n of[-1,1])r.eye(a(n*.118,1.135,.255),ge+n*1.12,.05,{lash:!0}),r.blob(a(n*.119,1.045,.285),[.034,.022,.012],{color:o[2]},{turn:[0,ge+n*1.1,0],n:9,seam:0,solid:!1});for(let n of[-1,0,1])r.tube([a(n*.02,1.21,.17),a(n*.05,1.31,.13),a(n*.075,1.36,.05-St(n)*.01)],s=>.036*(1-.35*s),{color:n?o[0]:o[1],finish:t},{sides:12,n:12})}},duck:{name:"Sailor duck",colors:[["Classic",[16761876,16769130,15763968,16738835,1523590]],["Bluebird",[3713520,10476799,1403320,16754204,12591151]],["Mint",[7332024,13171686,2071672,16747068,3878004]]],make(r,o){let t={color:o[0]},e=no(ge);Lo(r,t,o[2],{seat:o[1]}),po(r,1,t,{color:o[1]}),po(r,-1,t,{color:o[1]}),yn(r,t,{size:.9}),r.tube([e(0,.04,-.02),e(0,.28,.05),e(0,.48,.05)],a=>Pe(.19,.15,a),t,{sides:30,n:26}),r.blob(e(0,.62,.07),[.228,.215,.222],t,{turn:[0,ge,0],n:32});for(let[a,n,s,i]of[[.578,.04,.285,o[3]],[.548,.028,.268,o[3]]])r.blob(e(0,a,s),[.135,n,.128],{color:i},{turn:[a>.56?-.16:.1,ge,0],n:18,shape:c=>1+.22*pt(0,c[2])*St(c[0])});for(let a of[-1,1])r.eye(e(a*.142,.672,.225),ge+a*.72,.052),r.blob(e(a*.175,.59,.205),[.036,.024,.012],{color:16747888},{turn:[0,ge+a*.95,0],n:9,seam:0,solid:!1}),r.blob(e(a*.032,.604,.385),[.01,.006,.012],{color:10173192,finish:tt},{n:6,seam:0,solid:!1});r.patch((a,n)=>{let s=a*fe,i=.166,c=.785+n*.055;return e(i*H(s),c,.045+i*Y(s))},40,3,{color:o[4]}),r.blob(e(0,.875,.04),[.208,.062,.202],{color:dt},{turn:[.05,ge,0],n:24}),r.blob(e(0,.815,.214),[.03,.03,.01],{color:16765514,finish:mr},{turn:[0,ge,0],n:12,seam:0,solid:!1});for(let a of[-1,1])r.tube([e(a*.02,.8,-.125),e(a*.05,.74,-.165),e(a*.065,.66,-.175)],n=>.015,{color:o[4]},{flat:.35,sides:8,n:10,seam:!1,solid:!1})}},clownfish:{name:"Clownfish",colors:[["Reef",[16736786,dt,1512223,16757035]],["Midnight",[1911403,dt,724252,16762414]],["Maroon",[10688300,16771538,1772306,16747066]]],make(r,o){let t={color:o[0]},e=no(ge),a=o[1],n=o[2];Lo(r,t,n,{seat:o[3],panels:16,paint:i=>({color:i%4===2?a:o[0]}),handles:[-2.05,2.6],pad:o[3]});for(let i=0;i<4;i++)for(let c of[-1,1]){let f=(i*4+2.5)*fe/16+c*(fe/32+.012);r.patch((m,d)=>{let h=f+(m-.5)*.03,p=d*fe,u=.2465;return[(.68+u*Y(p))*H(h),u*H(p),(.68+u*Y(p))*Y(h)]},2,44,{color:n,finish:tt})}let s=[e(0,.1,-.14),e(0,.34,-.04),e(0,.43,.12),e(0,.42,.3),e(0,.405,.44)];r.tube(s,i=>Pe(.155,.195,Po(0,.7,i)),t,{sides:32,n:46,lines:[[.36,.385,{color:n}],[.385,.56,{color:a}],[.56,.585,{color:n}]]}),r.blob(e(0,.375,.405),[.105,.052,.055],{color:o[3]},{turn:[0,ge,0],n:16}),r.tube([e(-.085,.385,.44),e(0,.37,.462),e(.085,.385,.44)],()=>.007,{color:n,finish:tt},{sides:7,n:14,seam:!1,solid:!1});for(let i of[-1,1])r.eye(e(i*.15,.5,.29),ge+i*.85,.06,{iris:16751902}),r.pillow([[0,-.05],[.05,.09],[.17,.13],[.25,.05],[.23,-.07],[.11,-.12]],.04,{color:o[3]},(c,f,m)=>e(i*(.165+c*.82+m*.3),.34+f*.75-c*.25,.04-c*.55+m),{ribs:16}),r.pillow([[0,-.07],[.06,.1],[.2,.15],[.31,.06],[.28,-.09],[.13,-.14]],.045,t,(c,f,m)=>[i*(.86+c*.75+m*.4),.02+f*.35+m*.8-c*.2,-.12-c*.35+f*.8],{ribs:14});r.pillow([[-.16,0],[-.13,.12],[-.03,.19],[.09,.17],[.17,.07],[.15,-.01]],.038,t,(i,c,f)=>e(f,.575+c*.95,.06-i),{ribs:15});for(let i of[-1,1])r.pillow([[0,-.05],[.1,.05],[.26,.17],[.34,.13],[.3,0],[.16,-.09]],.045,{color:i>0?o[0]:o[3]},(c,f,m)=>[i*(f*.9+c*.35)+m*.2,.1+c*.95,-.82-c*.42+m],{ribs:13})}},turtle:{name:"Sea turtle",colors:[["Jade",[2866566,13232218,1010517,15857320]],["Ocean",[2789328,9433312,1198724,14221302]],["Sunset",[16747082,16767078,11678538,16773304]]],make(r,o){let t={color:o[0]},e=no(ge);r.ring(14,a=>({color:a%2?o[2]:o[0]}),{lines:[[.955,.973,{color:o[1],finish:tt}]]}),r.seat({color:o[3]},{color:o[2],finish:tt},{spokes:10}),r.torus(.93,.0065,-.004,{color:o[1]},{n:140});for(let a=0;a<14;a++){let n=(a+.5)*fe/14;r.blob([.735*H(n),.205,.735*Y(n)],[.095,.03,.085],{color:o[1]},{turn:[.32,n,0],n:14,seam:0,solid:!1})}r.tube([e(0,.06,-.03),e(0,.26,.13),e(0,.4,.22)],a=>Pe(.125,.115,a),t,{sides:26,n:26}),r.blob(e(0,.475,.285),[.175,.152,.195],t,{turn:[.05,ge,0],n:28}),r.tube([e(-.095,.432,.44),e(0,.408,.484),e(.095,.432,.44)],()=>.0065,{color:o[2],finish:tt},{sides:7,n:14,seam:!1,solid:!1});for(let a of[-1,1])r.eye(e(a*.118,.54,.4),ge+a*.62,.05,{lid:o[0]}),r.blob(e(a*.145,.445,.405),[.03,.02,.01],{color:16752518},{turn:[0,ge+a*.8,0],n:9,seam:0,solid:!1});for(let[a,n]of[[0,.24],[-.06,.18],[.06,.18],[0,.13]])r.blob(e(a,.612+(.24-n)*-.12,n),[.026,.01,.026],{color:o[1]},{turn:[0,ge,0],n:9,seam:0,solid:!1});for(let a of[-1,1])for(let n of[1,-1]){let s=n>0?.44:.3;r.pillow([[0,-.085],[.05,.1],[s*.5,.15],[s*.9,.1],[s,-.02],[s*.7,-.1],[s*.35,-.13]],.05,t,(i,c,f)=>{let m=a*(ze/2-n*.72),d=.82+i*.92;return[d*H(m)+(c+i*i*.7)*-n*Y(m)*a,-.035+f+.1*H(i*6),d*Y(m)+(c+i*i*.7)*n*St(H(m))*-1]},{centre:[s*.45,0]}),r.blob([(.82+s*.4)*H(a*(ze/2-n*.72)),.03,(.82+s*.4)*Y(a*(ze/2-n*.72))],[.05,.02,.05],{color:o[1]},{n:10,seam:0,solid:!1})}r.tube([Tt(.88,ze,.02),Tt(1,ze,.03),Tt(1.1,ze,.02)],a=>.055*(1-.65*a),t,{sides:14,n:12}),r.valve(ze-.6,o[2]);for(let a of[-1.57,2.45])r.handle(a,{color:1777713,finish:At},{color:o[1]})}},unicorn:{name:"Unicorn",colors:[["Rainbow",[dt,16740264,16762954,6084288,9403391]],["Lilac",[15326463,11832575,16752338,9427199,16769674]],["Night",[3813254,16743120,5890303,16766812,16777215]]],make(r,o){let t={color:o[0],finish:it},e=no(ge),a=[o[1],o[2],o[3],o[4]];Lo(r,t,o[1],{seat:o[0],pad:o[1],seatFinish:it}),po(r,1,t,{color:o[4],finish:it},{lift:.2}),po(r,-1,t,{color:o[4],finish:it},{lift:.2}),r.tube([e(0,.04,-.05),e(0,.3,.03),e(0,.55,.06),e(0,.76,.09)],n=>Pe(.165,.125,n),t,{sides:30,n:40}),r.blob(e(0,.83,.13),[.145,.15,.165],t,{turn:[.2,ge,0],n:28}),r.tube([e(0,.83,.18),e(0,.765,.3),e(0,.715,.395)],n=>Pe(.135,.105,n),t,{sides:26,n:24}),r.blob(e(0,.7,.372),[.1,.084,.06],{color:o[1]===16740264?16761816:o[1],finish:it},{turn:[.35,ge,0],n:16});for(let n of[-1,1])r.blob(e(n*.038,.722,.424),[.011,.016,.007],{color:9057632,finish:tt},{turn:[0,ge+n*.3,0],n:7,seam:0,solid:!1}),r.eye(e(n*.128,.855,.205),ge+n*1.05,.046,{lash:!0,iris:o[4]===16777215?5890303:o[4]}),r.pillow([[-.045,0],[-.055,.08],[0,.19],[.05,.08],[.04,0]],.026,t,(s,i,c)=>e(n*(.078+s*.7+i*.22),.945+i,.085+c-i*.1),{n:30});r.patch((n,s)=>{let i=n*.3,c=.04*(1-n)+.004,f=s*fe,m=1+.14*Y(f-n*34);return e(c*m*Y(f),.965+i*.93,.185+i*.36+c*m*H(f))},70,20,{color:16764759,finish:mr});for(let n=0;n<7;n++){let s=n/6,i=Pe(1,.22,s),c=Pe(.05,-.13,H(s*1.7)),f=n%2?1:-1;r.tube([e(0,i,c+.02),e(f*.05,i+.03,c-.09),e(f*.085,i-.07,c-.15),e(f*.05,i-.17,c-.13)],m=>.05*(1-.55*m),{color:a[n%4],finish:it},{sides:16,n:20})}r.tube([e(0,1,.09),e(.05,1.03,.17),e(.085,.96,.24)],n=>.042*(1-.5*n),{color:a[0],finish:it},{sides:14,n:14});for(let n=-1;n<=2;n++)r.tube([Tt(.84,ze,.1),Tt(.98,ze+n*.07,.26),Tt(1.1,ze+n*.15,.16),Tt(1.16,ze+n*.2,-.02)],s=>.052*(1-.5*s)*(1-.4*(s<.1?1-s*10:0)),{color:a[(n+4)%4],finish:it},{sides:14,n:22})}},swan:{name:"Swan",colors:[["Snow",[16777215,16052479,16762442,16745504]],["Black swan",[1776683,3224138,16762442,15018554]],["Champagne",[16178350,16773848,16762442,14251066]]],make(r,o){let t={color:o[0],finish:it},e=no(ge);Lo(r,t,o[2],{seat:o[1],pad:o[2],seatFinish:it}),po(r,1,t,{color:o[1],finish:it},{size:1.16,lift:.24}),po(r,-1,t,{color:o[1],finish:it},{size:1.16,lift:.24}),yn(r,t,{size:1.1}),r.tube([e(0,.04,-.04),e(0,.24,.15),e(0,.48,.17),e(0,.72,.02),e(0,.93,-.07),e(0,1.12,.02),e(0,1.13,.17)],n=>Pe(.145,.088,Po(0,.6,n)),t,{welds:8,sides:30,n:90}),r.blob(e(0,1.115,.195),[.112,.108,.15],t,{turn:[.18,ge,0],n:26}),r.tube([e(0,1.1,.29),e(0,1.065,.39),e(0,1.03,.475)],n=>Pe(.066,.03,n),{color:o[3]},{sides:20,n:22,flat:.75}),r.blob(e(0,1.15,.318),[.034,.034,.03],{color:vn},{n:12,seam:0});for(let n of[-1,1])r.eye(e(n*.094,1.14,.265),ge+n*1.05,.036,{white:o[0]===1776683?16777215:-1,lash:!0});let a=1.215;r.patch((n,s)=>{let i=n*fe,c=St(n*5%1-.5)*2,f=.078+.022*s;return e(f*H(i),a+s*(.045+.075*c**1.4),.155+f*Y(i)-s*.012)},120,6,{color:o[2],finish:mr});for(let n=0;n<5;n++){let s=n*fe/5;r.blob(e(.103*H(s),a+.128,.143+.103*Y(s)),[.013,.013,.013],{color:16774104,finish:it},{n:8,seam:0,solid:!1})}}},crocodile:{name:"Crocodile",colors:[["Swamp",[5221946,14085242,2846250,16765500]],["Pink croc",[16744368,16767208,13187960,16769642]],["Blue croc",[3117024,12905727,1397660,16765500]]],make(r,o){let t={color:o[0]},e=no(ge+.05);r.ring(16,()=>t,{lines:[[.6,.9,{color:o[1]}]]}),r.seat({color:o[1]},{color:o[2],finish:tt}),r.torus(.93,.0065,-.004,{color:o[2]},{n:140}),r.tube([e(0,.05,-.05),e(0,.19,.1),e(0,.24,.26)],n=>.15,t,{sides:28,n:26,flat:1.1});let a=(n,s,i,c,f)=>r.patch((m,d)=>{let h=m,p=Pe(.15,.098,Po(0,.75,h))*(1+.18*ao(-1*((h-.93)/.1)**2)),u=ur(pt(0,1-pt(0,(h-.84)/.16)**2))*ur(pt(0,1-pt(0,(.1-h)/.1)**2)),E=d*fe;return e(p*u*Y(E),n+c*h+s*u*H(E),.2+h*f)},44,26,{color:i},(m,d)=>[et(d,1-d,St(d-.5))*.5,m*f],[0,1,0,1],-1);a(.315,.072,o[0],.115,.56),a(.195,.052,o[1],-.005,.52),r.solid.push((n,s,i)=>{let c=e(0,.27,.44);return Nt(n-c[0],s-c[1],i-c[2])-.13});for(let n of[-1,1]){r.blob(e(n*.082,.405,.265),[.066,.07,.068],t,{turn:[0,ge,0],n:18}),r.eye(e(n*.092,.428,.318),ge+n*.28,.04,{white:o[3],lid:o[2]}),r.blob(e(n*.05,.49,.7),[.03,.022,.03],t,{n:10,seam:0}),r.blob(e(n*.05,.505,.716),[.011,.008,.012],{color:vn,finish:tt},{n:6,seam:0,solid:!1});for(let s=0;s<6;s++){let i=.34+s*.105,c=Pe(.128,.105,s/5);r.patch((f,m)=>{let d=f*fe,h=.016*(1-m);return e(n*c+h*Y(d),.315+.115*i-.03-m*.045,.2+i*.56+h*H(d))},9,2,{color:dt},Gr,[0,1,0,1],1)}for(let s of[1,-1])r.pillow([[0,-.055],[.03,.06],[.12,.075],[.21,.1],[.2,.045],[.26,.03],[.2,-.01],[.23,-.07],[.12,-.075]],.036,t,(i,c,f)=>{let m=n*(ze/2-s*.7),d=.86+i;return[d*H(m)-c*Y(m),-.045+f,d*Y(m)+c*H(m)]},{n:52})}for(let n=0;n<13;n++){let s=ge+.62+n*(fe-1.24)/12,i=.055+.014*H(n*1.9);r.patch((c,f)=>{let m=c*fe,d=i*(1-f)**.8,h=s+d*1.1*Y(m)/.7,p=.7+d*.55*H(m);return[p*H(h),.226+f*i*1.5,p*Y(h)]},14,5,{color:o[2]},(c,f)=>[f*.1,c*.3],[0,1,0,1],-1)}r.tube([Tt(.8,ze+.1,.04),Tt(1.02,ze+.18,.05),Tt(1.22,ze+.02,.07),Tt(1.34,ze-.16,.12)],n=>.13*(1-.78*n),t,{sides:22,n:34,welds:4}),r.valve(ze-.7,o[2]);for(let n of[-1.57,2.25])r.handle(n,{color:1777713,finish:At},{color:o[1]})}},orca:{name:"Orca",colors:[["Orca",[1382954,dt,5991046]],["Blue whale",[3108816,14676223,1393548]],["Narwhal",[9417929,15989759,5010056]]],make(r,o){let t={color:o[0]},e=no(ge);Lo(r,t,o[2],{seat:o[1],pad:o[1],paint:()=>t}),r.patch((a,n)=>{let s=a*fe,i=(.6+n*.3+.022*H(s*9))*fe,c=.2512;return[(.68+c*Y(i))*H(s),c*H(i),(.68+c*Y(i))*Y(s)]},150,10,{color:o[1]}),r.blob(e(0,.255,.12),[.235,.235,.33],t,{turn:[-.1,ge,0],n:34,shape:a=>1+.05*a[2]}),r.blob(e(0,.17,.165),[.205,.172,.305],{color:o[1]},{turn:[-.14,ge,0],n:28}),r.tube([e(-.15,.205,.375),e(-.08,.188,.445),e(0,.182,.47),e(.08,.188,.445),e(.15,.205,.375)],()=>.007,{color:o[2],finish:tt},{sides:7,n:20,seam:!1,solid:!1});for(let a of[-1,1])r.blob(e(a*.19,.355,.215),[.03,.044,.078],{color:o[1]},{turn:[-.35,ge+a*.3,a*-.42],n:16,seam:0,solid:!1}),r.eye(e(a*.206,.285,.285),ge+a*1,.036),r.pillow([[0,-.07],[.05,.08],[.19,.11],[.31,.04],[.29,-.05],[.13,-.11]],.046,t,(n,s,i)=>[a*(.87+n*.82),-.02+i+n*.12,.02-n*.42+s],{centre:[.15,0]});o[0]===9417929?r.patch((a,n)=>{let s=.026*(1-a)+.003,i=n*fe,c=1+.16*Y(i-a*46);return e(s*c*Y(i),.3+a*.16+s*c*H(i),.42+a*.46)},80,16,{color:16773327,finish:it},Gr,[0,1,0,1],-1):r.pillow([[-.1,-.02],[-.07,.13],[-.1,.27],[-.03,.28],[.07,.14],[.13,-.02]],.036,t,(a,n,s)=>e(s,.455+n,.09-a*-1),{n:52}),r.tube([Tt(.8,ze,.05),Tt(.98,ze,.13),Tt(1.1,ze,.28)],a=>.115*(1-.45*a),t,{sides:20,n:22});for(let a of[-1,1])r.pillow([[0,-.05],[.08,.07],[.22,.13],[.32,.08],[.24,0],[.12,-.07]],.036,t,(n,s,i)=>[a*n,.33+i+s*.55+n*.1,-1.12-s*.8+n*.12])}},doughnut:{name:"Doughnut",colors:[["Strawberry",[14722138,16744370]],["Chocolate",[14260818,4989973]],["Mint",[15118954,8382152]]],make(r,o){r.ring(24,()=>({color:o[0],finish:tt}),{bulge:.004}),r.seat({color:o[0],finish:tt},{color:o[1]}),r.torus(.931,.013,-.01,{color:16177052,finish:tt},{n:140});let t=i=>.03*H(i*5+.6)+.026*H(i*9+2.1)+.015*H(i*17),e=(i,c,f)=>{let m=-.055+t(i),d=.545-t(i+1.3)*.8,h=Pe(m,d,c)*fe,p=et(c,1-c),u=.252+f*.024*(1-ao(-p*24))+.004*H(i*13)*H(c*ze);return[(.68+u*Y(h))*H(i),u*H(h),(.68+u*Y(h))*Y(i)]};r.patch((i,c)=>e(i*fe,c,1),240,36,{color:o[1]},(i,c)=>[.5,0]);let a=o[1]===4989973?[16777215,16765773,16739215,8378111]:[16777215,16769357,5556479,8019199,16730955],n=7,s=()=>(n=n*16807%2147483647,n/2147483647);for(let i=0;i<120;i++){let c=s()*fe,f=.14+.72*s(),m=e(c,f,1),d=e(c+.01,f,1),h=e(c,f+.01,1),p=s()*fe,u=new be(d[0]-m[0],d[1]-m[1],d[2]-m[2]).normalize(),E=new be(h[0]-m[0],h[1]-m[1],h[2]-m[2]).normalize(),y=u.multiplyScalar(Y(p)).addScaledVector(E,H(p)).multiplyScalar(.026);r.tube([[m[0]-y.x,m[1]-y.y,m[2]-y.z],m,[m[0]+y.x,m[1]+y.y,m[2]+y.z]],()=>.0105,{color:a[i%a.length]},{sides:8,n:7,seam:!1,solid:!1})}for(let i of[-1.57,1.57])r.handle(i,{color:1777713,finish:At},{color:o[0]});r.valve(ze-.45,o[1])}},melon:{name:"Watermelon",colors:[["Watermelon",[16728662,16187360,3119679,1335340,1708566]],["Kiwi",[10345276,15925200,9071164,6243622,1512463]],["Orange",[16751135,16773327,16742925,14900480,16774364]]],make(r,o){r.ring(16,()=>({color:o[0]}),{lines:[[0,.055,{color:o[1]}],[.6,.93,{color:o[2]}],[.93,1,{color:o[1]}]]}),r.seat({color:o[0]},{color:o[1],finish:tt},{spokes:16});for(let a=0;a<32;a++){let n=(a+.5)*fe/32;r.patch((s,i)=>{let c=(.612+i*.306)*fe,f=.2512,m=n+(s-.5)*(.075+.03*H(i*19+a*2.1)+.02*H(i*41+a));return[(.68+f*Y(c))*H(m),f*H(c),(.68+f*Y(c))*Y(m)]},3,18,{color:o[3]})}let t=11,e=()=>(t=t*16807%2147483647,t/2147483647);for(let a=0;a<34;a++){let n=(a+.5)*fe/34+e()*.05,s=(.13+.2*(a%2)+.03*e())*fe,i=.247,c=.68+i*Y(s);r.blob([c*H(n),i*H(s),c*Y(n)],[.02,.01,.034],{color:o[4]},{turn:[-(ze/2-s),n,0],n:9,seam:0,solid:!1})}for(let a of[-1.57,1.57])r.handle(a,{color:1777713,finish:At},{color:o[2]});r.valve(ze-.45,o[2])}},palm:{name:"Palm island",colors:[["Island",[15979146,16773316,12155199,3518538,2793432]],["Sunset",[16757626,16769720,10115644,2072442,16736126]],["Party",[16769101,16774832,16743096,4645056,8019199]]],make(r,o){let t={color:o[0]},e=no(ge);r.ring(16,()=>t,{lines:[[.56,.93,{color:o[4]}],[.93,.965,{color:dt}]]}),r.seat({color:o[1]},{color:o[4],finish:tt}),r.torus(.93,.0065,-.004,{color:dt},{n:140}),r.tube([e(0,.1,0),e(.01,.36,.1),e(0,.66,.14),e(-.03,.95,.06),e(-.05,1.14,-.04)],a=>Pe(.115,.072,a),{color:o[2]},{welds:8,sides:26,n:90});for(let a=0;a<7;a++){let n=a*fe/7+.2,s=.5+.05*H(a*2.3);r.pillow([[0,-.03],[s*.25,.085],[s*.55,.095],[s*.85,.05],[s,0],[s*.85,-.05],[s*.55,-.095],[s*.25,-.085]],.032,{color:a%2?o[3]:new zo(o[3]).multiplyScalar(.78).getHex()},(i,c,f)=>{let m=1.19+.32*i-1.35*i*i+f-St(c)*.25;return e(-.05+i*H(n)+c*Y(n),m,-.04+i*Y(n)-c*H(n))},{ribs:11,centre:[s*.5,0],n:54})}for(let a=0;a<3;a++){let n=a*fe/3+.8;r.blob(e(-.05+.085*H(n),1.115,-.04+.085*Y(n)),[.06,.062,.06],{color:8014374},{n:14})}for(let a=0;a<3;a++)r.blob(e(.2+.1*a,.245-.012*a*a,-.1-.07*a),[.045,.028,.045],{color:[16744298,16777215,16762070][a]},{n:12,shape:n=>1+.12*Y(ka(n[0],n[2])*5)});for(let a of[-1.57,2.45])r.handle(a,{color:1777713,finish:At},{color:o[4]});r.valve(ze-.45,o[4])}},shell:{name:"Pearl shell",colors:[["Mermaid",[12560639,16767472,8381414]],["Rose gold",[16758944,16771548,16095925]],["Abyss",[2969520,9431295,5753048]]],make(r,o){let t={color:o[0],finish:it};r.ring(18,a=>({color:a%2?o[1]:o[0],finish:it}),{}),r.seat({color:o[1],finish:it},{color:o[2],finish:hs}),r.torus(.93,.0065,-.004,{color:16764779,finish:mr},{n:140});let e=11;for(let a of[1,-1])r.patch((n,s)=>{let i=(n-.5)*2.35,c=St(Y(n*e*ze)),f=(.86+.05*c)*s,m=(.075*c+.012)*ur(pt(0,1-s**6))*Po(0,.16,s)*a,d=f*Y(i),h=f*H(i),p=.34;return[h,.07+d*Y(p)-m*H(p)*-1,-.62-d*H(p)+m*Y(p)+.1*(h*h)*1.2]},e*12,26,{color:a>0?o[1]:o[0],finish:it},(n,s)=>{let i=(n*e+.5)%1;return[et(i,1-i)*.2*s+.004,s*.9]},[0,1,.02,1],a);r.solid.push((a,n,s)=>pt(St(s+.72+n*.3)-.07,Nt(a,n-.1)-.75)),r.tube([-1,-.66,-.33,0,.33,.66,1].map(a=>{let n=a*1.16,s=.9,i=s*H(n),c=s*Y(n);return[i,.07+c*Y(.34),-.62-c*H(.34)+.12*i*i]}),()=>.019,{color:16764779,finish:mr},{sides:10,n:70,seam:!1});for(let a=0;a<9;a++){let n=ge-.42+a*.105;r.blob([.7*H(n),.262,.7*Y(n)],[.03,.03,.03],{color:16774892,finish:it},{n:12,seam:0})}for(let a of[-1.57,1.57])r.handle(a,{color:15919359,finish:At},{color:o[2]});r.valve(ze-.95,o[2])}}},wn=Object.entries(dr).map(([r,o])=>[r,o.name]),gn=r=>dr[r]?.colors.map(([o,t])=>({name:o,color:"#"+t[0].toString(16).padStart(6,"0"),accent:"#"+t[1].toString(16).padStart(6,"0")}))??[],ys=r=>Object.hasOwn(dr,r);function pr(r,o){let[t,e]=(r??o).split(":");if(!ys(t))return pr(o,"ring");let a=dr[t].colors.length;return[t,Math.min(a-1,Math.max(0,Math.trunc(Number(e)||0)))]}function Ur(r,o){let t=new bn,e=dr[r];e.make(t,e.colors[o][1]);let a=new Ht(t.finish(),new Vo({color:16777215}));return a.name=r,a}var bs={you:"You",tiger:"Tiger",dog:"Dog",monkey:"Monkey",gorilla:"Gorilla"};function Fa(r,{places:o,times:t,weathers:e},a,n,s=!1){let{set:i,adjust:c}=n,f=document.createElement("div");Object.assign(f.style,{position:"absolute",top:"var(--sea-top,16px)",right:"var(--sea-right,16px)",pointerEvents:"auto",zIndex:"3"}),r.append(f);let m=f.attachShadow({mode:"open"}),d=new CSSStyleSheet;d.replaceSync(`
 :host{font:500 14px/1.35 system-ui;color:#f2f7ff;color-scheme:dark;--mint:#baffdb}
 *{box-sizing:border-box}
 button,select{cursor:pointer;font:inherit;color:inherit;background:#101b28ec;border:1px solid #ffffff47;border-radius:20px;padding:8px 14px;min-height:38px}
 button:hover,select:hover,header button[aria-expanded=true],header button[aria-pressed=true]{border-color:var(--mint);color:var(--mint)}
 :focus-visible{outline:2px solid var(--mint);outline-offset:2px}
 section{margin-top:7px;margin-left:auto;background:#07101ff5;border:1px solid #d5faff3b;box-shadow:0 12px 40px #02122536;border-radius:18px;padding:14px;width:min(296px,78vw);max-height:min(100dvh - 248px,600px);overflow:auto;overscroll-behavior:contain}
 #float-panel{width:min(372px,86vw)}
 header,nav,footer{display:flex;align-items:center;gap:6px}
 header{justify-content:end}
 nav button{border-radius:50%;width:38px;padding:0;font-size:21px}
 nav select{min-width:0;flex:1}
 footer{margin:10px 0;flex-wrap:wrap}
 footer button{font-size:13px;flex:auto;padding:6px 9px;border-radius:10px}
 details{border-top:1px solid #ffffff24}
 summary{cursor:pointer;padding:12px 2px;color:#d0dfec}
 details[open] summary{color:var(--mint)}
 label{display:block;font-size:13px;margin:0 3px 9px}
 output{float:right;color:var(--mint);font-variant-numeric:tabular-nums}
 input{display:block;width:100%;margin:4px 0 0;accent-color:var(--mint);cursor:pointer;height:21px}
 small{display:block;color:#b8c5d5;font-size:12px;margin:4px 2px 6px}
 .pick{margin:0 0 11px}.pick b,.title{display:block;font-weight:500;font-size:12px;color:#b8c5d5;margin:0 2px 5px}
 .pick div{display:flex;flex-wrap:wrap;gap:5px}.pick button{flex:auto;padding:5px 9px;min-height:34px;font-size:13px;border-radius:12px}
 .pick button[aria-pressed=true]{background:var(--mint);color:#06281d;border-color:var(--mint)}
 .who{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
 .who button{padding:5px 12px;min-height:34px;font-size:13px}
 .who button[aria-pressed=true]{background:var(--mint);color:#06281d;border-color:var(--mint)}
 .shelf{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
 .shelf button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 4px 8px;border-radius:14px;font-size:12.5px;line-height:1.2;text-align:center;background:#14233480;border-color:#ffffff1f}
 .shelf button[aria-pressed=true]{border-color:var(--mint);background:#17413680}
 .shelf img,.shelf i{display:block;width:100%;aspect-ratio:1;object-fit:contain}
 .dyes{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
 .dyes button{display:flex;align-items:center;gap:7px;padding:5px 11px 5px 7px;min-height:34px;font-size:13px}
 .dyes button[aria-pressed=true]{border-color:var(--mint);color:var(--mint)}
 .dyes i{width:20px;height:20px;border-radius:50%;border:1px solid #ffffff66}
 [hidden]{display:none!important}
 `),m.adoptedStyleSheets=[d];let h=(A,$,ie="")=>{let W=document.createElement(A);return W.textContent=ie,$.appendChild(W),W},p=h("header",m),u=h("button",p,"Sound"),E=h("button",p,"Floats"),y=h("button",p,"Sea  \u224B"),x=h("section",m),T=h("section",m),S=[[y,x],[E,T]];x.id="sea-panel",x.setAttribute("aria-label","Sea conditions"),y.setAttribute("aria-label","Sea conditions"),T.id="float-panel",T.setAttribute("aria-label","Choose floats"),E.setAttribute("aria-label","Choose floats");let M=!0,w="you";function P(A){for(let[$,ie]of S)ie.hidden=ie!==A,$.setAttribute("aria-expanded",String(ie===A)),$.setAttribute("aria-controls",ie.id);A&&(A.scrollTop=0),A===T&&te()}P(null);for(let[A,$]of S)A.onclick=()=>P($.hidden?$:null);f.onkeydown=A=>{let $=S.find(([,ie])=>!ie.hidden);A.key==="Escape"&&$&&(P(null),$[0].focus(),A.stopPropagation())};let q=A=>{S.some(([,$])=>!$.hidden)&&!A.composedPath().includes(f)&&P(null)};document.addEventListener("pointerdown",q,!0),document.addEventListener("focusin",q,!0),u.onclick=()=>c("sound",0);let j=(A,$,ie)=>{let W=h("div",x);W.className="pick",h("b",W,A);let ne=h("div",W);return ne.setAttribute("role","group"),ne.setAttribute("aria-label",A),$.map(([ue,C])=>{let _=h("button",ne,C);return _.onclick=()=>ie(ue),{id:ue,b:_}})},N=j("Where",o,A=>i({place:A})),G=j("Island",[["on","On"],["off","Off"]],A=>i({island:A==="on"}));G[0].b.closest(".pick").hidden=!o.some(A=>A[0]==="beach");let F=h("small",x,"The island couldn\u2019t load. Switch it on to try again.");F.setAttribute("role","status");let k=j("Time",t,A=>i({time:A}));h("b",x,"Weather").className="title";let B=h("nav",x);B.setAttribute("aria-label","Choose weather");let z=h("button",B,"\u2039"),V=h("select",B),I=h("button",B,"\u203A");z.setAttribute("aria-label","Previous sea preset"),I.setAttribute("aria-label","Next sea preset"),V.setAttribute("aria-label","Ocean setting");for(let[A,$]of e)h("option",V,$).value=A;V.onchange=()=>i({preset:V.value});let oe=A=>{let $=V.options.length;i({preset:V.options[(V.selectedIndex+A+$)%$].value})};z.onclick=()=>oe(-1),I.onclick=()=>oe(1);let J=h("footer",x),re=h("button",J),X=h("button",J);re.onclick=()=>c("pause",0),h("button",J,"Center view").onclick=()=>c("home",0),h("button",J,"Reset sea").onclick=()=>c("reset",0);let b=[["Weather",[["cover","Cloud cover",0,1,.01],["towers","Cloud height",0,1,.01],["cirrus","High clouds",0,2,.02],["drift","Cloud drift",0,6,.1],["rain","Rain",0,1,.01],["snow","Snow",0,1,.01],["mist","Mist",0,4,.02],["bolts","Lightning",0,1,.05],["spouts","Tornadoes",0,3,.05],["spoutSize","Tornado size",.4,3,.05],["dare","Tornado comes close",0,1,.05]]],["Sky and light",[["sun","Sun height",-60,85,.5,"\xB0"],["azimuth","Sun direction",-180,180,1,"\xB0"],["ev","Exposure",-2,2,.05],["galaxy","Galaxy",0,2,.05],["moon","Moon size",.4,3,.05],["aurora","Northern lights",0,2,.05],["glow","Glowing plankton",0,2,.05]]],["Wind and waves",[["wind","Wind",.5,20,.1," m/s"],["direction","Wind direction",-180,180,1,"\xB0"],["fetch","Open water",1,200,1," km"],["height","Wave height",0,1.6,.01],["swell","Swell",0,2.5,.05," m"],["swellLength","Swell length",15,120,1," m"],["chop","Sharp crests",0,1.3,.01],["whitecaps","Foam",0,1,.01],["ripples","Ripples",0,2,.01]]],["Water",[["depth","Depth",.8,30,.1," m"],["light","Seabed light",0,1.5,.01],["sparkle","Glints",0,1.4,.01],["wg","Green",.005,.08,.001],["wb","Blue",.005,.12,.001]]]];o.some(A=>A[0]==="beach")&&b.push(["Island",[["fire","Bonfire",0,1.5,.05],["shore","Distance",-20,420,1," m"],["along","Along the beach",-150,150,1," m"],["side","Direction",-180,180,1,"\xB0"]]]),b.push(["Sound",[["volume","Volume",0,1,.01]]]);let le=b.flatMap(([A,$],ie)=>{let W=h("details",x);return h("summary",W,A),W.open=ie===0,W.name="ocean",$.map(([ne,ue,C,_,U,pe])=>{let ee=h("label",W,ue),xe=h("output",ee),Ee=h("input",ee);return Ee.type="range",Ee.setAttribute("aria-label",ue),Ee.min=String(C),Ee.max=String(_),Ee.step=String(U),Ee.oninput=()=>c(ne,+Ee.value),{key:ne,input:Ee,out:xe,unit:pe??""}})}),D=h("label",x.querySelector("details"),"Clouds"),ae=h("select",D);ae.style.cssText="display:block;width:100%;margin-top:4px",D.hidden=!s,"Sea clouds,Fair weather,Angel wings,Cloud streets,Layered sky,Two layers,Veiled sun,Rolling ceiling,Lens clouds,Soft pancakes,Storm far away,Towers".split(",").forEach((A,$)=>h("option",ae,A).value=String($)),ae.onchange=()=>c("deck",+ae.value);let ce=h("div",T),ve=h("div",T),de=h("div",T);ce.className="who",ve.className="shelf",de.className="dyes",ce.setAttribute("role","group"),ce.setAttribute("aria-label","Whose float");let Ce=new Map,Ie=a.map(([A,$])=>{let ie=h("button",ve),W=h("i",ie);return h("span",ie,$),ie.onclick=()=>{i({floats:{[w]:A+(n.choice(w)[0]===A?":"+n.choice(w)[1]:"")}}),te()},{id:A,b:ie,holder:W,shown:""}}),R=0;function te(){let A=["you",...n.riders()];A.includes(w)||(w="you"),ce.replaceChildren(...A.map(W=>{let ne=document.createElement("button");return ne.textContent=bs[W]??n.name(W),ne.setAttribute("aria-pressed",String(W===w)),ne.onclick=()=>{w=W,te()},ne}));let[$,ie]=n.choice(w);for(let W of Ie)W.b.setAttribute("aria-pressed",String(W.id===$));de.replaceChildren(...n.color($).map((W,ne)=>{let ue=document.createElement("button"),C=document.createElement("i");return C.style.background="linear-gradient(135deg,"+W.color+" 55%,"+W.accent+" 55%)",ue.append(C,W.name),ue.setAttribute("aria-pressed",String(ne===ie)),ue.onclick=()=>{i({floats:{[w]:$+":"+ne}}),te()},ue})),clearTimeout(R),se()}function se(){if(!M||T.hidden)return;let[A,$]=n.choice(w),ie=_=>_.id+":"+(_.id===A?$:0),W=Ie.find(_=>_.shown!==ie(_));if(!W)return;let ne=ie(W),ue=Ce.get(ne);ue||(ue=n.picture(W.id,+ne.split(":")[1]),Ce.set(ne,ue));let C=document.createElement("img");C.alt="",C.src=ue,W.holder.replaceWith(C),W.holder=C,W.shown=ne,R=window.setTimeout(se,40)}return{dispose(){M=!1,clearTimeout(R),document.removeEventListener("pointerdown",q,!0),document.removeEventListener("focusin",q,!0)},sync(A,$,ie,W){f.hidden=A.controls===!1,f.hidden&&P(null),V.value=A.preset,u.hidden=le.find(ne=>ne.key==="volume").input.closest("details").hidden=!A.sounds,u.setAttribute("aria-pressed",String(!!A.sound)),u.textContent=A.sound?"Sound on":"Sound off",$={...$,volume:A.volume??.7},re.hidden=X.hidden=!!A.hostQuality,re.textContent=ie||A.reduced?"Play":"Pause";for(let[ne,ue]of[[N,A.place],[G,A.island||A.place==="beach"?"on":"off"],[k,A.time]])for(let C of ne)C.b.setAttribute("aria-pressed",String(C.id===ue));F.hidden=!W,X.textContent=A.eco?"ECO":"High",X.onclick=()=>i({eco:!A.eco}),ae.value=String($.deck),D.hidden=!s||!!A.eco;for(let{key:ne,input:ue,out:C,unit:_}of le)ue.value=String($[ne]),C.textContent=ue.value+_}}}var zn={you:"ring",tiger:"flamingo",dog:"duck",monkey:"clownfish",gorilla:"turtle"},{lerp:ft,clamp:xt,damp:hr,smootherstep:xr,smoothstep:Sa}=co;function Mi(r,o={}){let t={controls:!0,preset:"lagoon",reduced:matchMedia("(prefers-reduced-motion: reduce)").matches,...o};t.floats={...zn,...o.floats};let e=document.createElement("div");Object.assign(e.style,{position:"absolute",inset:"0",overflow:"hidden",pointerEvents:"none"});let a=!!t.eco,n=ya(a),s=n.domElement,i=new Ar,c=new Bo(64,1,.045,4e4);r.append(e),e.append(s),s.tabIndex=0,s.setAttribute("aria-label","Open Sea. "+Bn+" Click the water to make a splash."),Object.assign(s.style,{width:"100%",height:"100%",touchAction:"none",cursor:"grab",pointerEvents:"auto",display:"block"});let f=new Map,m=new Set,d=new Set,h=new Map,p=new Set,u=[0,1,2,3,4].map(l=>{let g=new Ft;return i.add(g),{g,index:l,rider:null,skin:"",at:new be,up:new be(0,1,0),fall:0,roll:new go,old:new be,speed:0,error:0,spin:0,turn:0,off:new go,drive:new go,gx:0,gz:0}}),E=0,y=!0,x=0,T=0,S=0,M=0,w=0,P=0,q=!1,j=!0,N=!0,G=!0,F=0,k=!1,B={},z=0,V=!1,I=!1,oe=!1,J=0,re=t.raised?1:0,X=[""],b=0,le=t.watching?1:0,D=[],ae=40,ce=t.land?hn:hn.slice(1),ve=l=>cr.some(g=>g[0]===l),de={place:"shallow",island:!!t.land,time:"day",preset:"lagoon"};function Ce(l){let g=l.preset!==void 0&&Object.hasOwn(xn,l.preset)?xn[l.preset]:{},v={...de};ve(l.preset)&&(v.preset=l.preset),Object.assign(v,g),ce.some(O=>O[0]===l.place)&&(v.place=l.place),l.time!==void 0&&Object.hasOwn(lr,l.time)&&(v.time=l.time),l.island!==void 0&&(v.island=!!l.island&&!!t.land,!v.island&&v.place==="beach"&&l.place===void 0&&(v.place="shallow")),ce.some(O=>O[0]===v.place)||(v.place="shallow"),v.preset==="aurora"&&v.time!=="night"&&(l.time!==void 0&&!ve(l.preset)?v.preset="lagoon":v.time="night");let L=["place","island","time","preset"].every(O=>v[O]===de[O]);return Object.assign(de,v),Object.assign(t,de),!L}Ce(t);let Ie=()=>({...de,shown:de.island||de.place==="beach",landMissing:k}),R=fr(de),te={...R},se=null,A=1,$=0;t.onPresets?.(cr),t.onChoices?.({places:ce,times:Object.entries(lr).map(([l,[g]])=>[l,g]),weathers:cr}),t.onCatalogue?.(wn.map(([l,g])=>({id:l,name:g,colors:gn(l)})));function ie(){t.onFriends?.(D.some(l=>d.has(l))?"missing":D.some(l=>m.has(l))?"loading":"ready")}function W(l,g){let v=l.index%2===1,[L,O]=pr(t.floats[g],zn[g]??"ring"),he=L+":"+O+(l.index?v?"L":"R":"");if(l.skin===he)return;l.g.getObjectByName("float")?.removeFromParent();let Fe=h.get(L+":"+O);if(!Fe){if(!We){p.add(L+":"+O);return}Fe=Ur(L,O),h.set(L+":"+O,Fe)}let ye=new Ft;ye.name="float",ye.position.y=.05;let Ve=new Ht(Fe.geometry,Fe.material);if(v&&(Ve.scale.x=-1),!l.index){let Z=L==="ring"||L==="rescue";Ve.scale.x=Z?1:-1,Ve.rotation.y=Z?Math.PI:2.95}ye.add(Ve),l.g.add(ye),l.skin=he}async function ne(l,g){if(sr.includes(l))return Ma(l,g);let v=await t.character(l),L=new Ft,O=new Ft,he=new Ft;return L.name=l,L.add(O,he),he.rotation.y=Math.PI,{root:L,head:O,model:he,guest:v}}function ue(){let l=t.animals||[],g=l.filter(v=>v!=="frog").slice(0,4);D=g.filter((v,L)=>!!v&&g.indexOf(v)===L&&(sr.includes(v)||Object.hasOwn(t.produce??{},v))),l.includes("frog")&&D.push("frog");for(let v of d)D.includes(v)||d.delete(v);for(let[v,L]of f)L.root.removeFromParent(),L.guest&&!D.includes(v)&&(L.guest.dispose(),f.delete(v));for(let v of u)v.rider=null,v.guest=void 0;W(u[0],"you");for(let v of D){let L=v==="frog"?0:g.indexOf(v)+1,O=f.get(v);L&&W(u[L],v),O?(u[L].g.add(O.root),u[L].rider=O.root,O.guest&&O.model&&(O.model.position.y=C?-.89:-.67,u[L].guest={model:O.model,face:O.head,art:O.guest}),C?O.root.position.set(L?0:.98,L?1.19:.43,L?.2:-.98):O.root.position.set(L?0:Math.min(.301,c.aspect*.287),L?.825:.287,L?-.18:-.695),O.root.rotation.y=L||C?0:-.51):!m.has(v)&&!d.has(v)&&t.resource&&(m.add(v),ne(v,t.resource).then(he=>{if(m.delete(v),!y||!D.includes(v)){he.guest?.dispose(),Vr(he.root);return}f.set(v,he),Ot=performance.now()+4e3,ue(),We&&Ye(0)},()=>{y&&(m.delete(v),D.includes(v)&&d.add(v),ie())}).catch(he=>{y&&t.onError?.(he)}))}u.forEach(({g:v},L)=>{v.visible=!L||D.includes(g[L-1])&&g.indexOf(g[L-1])===L-1;let O=v.getObjectByName("float");O&&(O.visible=!C)}),s.dataset.riders=D.filter(v=>f.has(v)).join(","),ie()}let C=!1,_=Array.from({length:5},()=>({x:0,y:0,z:0})),U=new Vt,pe=new Vt,ee=new be(0,1,0);function xe(l,g,v,L,O){let he=n.sea,[Fe,ye,Ve,Z,Re]=_,Oe=.62;he.probe(g,v,Fe),he.probe(g-Oe,v,ye),he.probe(g+Oe,v,Ve),he.probe(g,v-Oe,Z),he.probe(g,v+Oe,Re);let mt=n.land?Math.min(R.island,xr(F,0,1)):0;if(n.land&&mt>.01)for(let Je of _){let Ne=Je.y;n.land.lap(Je,ae%3600),Je.y=ft(Ne,Je.y,mt)}let we=.36*Fe.y+.16*(ye.y+Ve.y+Z.y+Re.y),Lt=xt((Ve.y-ye.y)/(Ve.x-ye.x),-.85,.85),Et=xt((Re.y-Z.y)/(Re.z-Z.z),-.85,.85),Le=l.index,lo=.01*Math.sin(x*(2.1+.3*Le)+Le*2)+.007*Math.sin(x*3.7+Le),Te=-Lt+lo+.3*l.gx,Ae=-Et+lo*.7+.3*l.gz;if(O<=0)j&&(l.at.set(Fe.x,we,Fe.z),l.up.set(Te,1,Ae),l.fall=0,l.roll.set(0,0));else{l.at.x=ft(l.at.x,Fe.x,1-Math.exp(-14*O)),l.at.z=ft(l.at.z,Fe.z,1-Math.exp(-14*O));let Je=Math.ceil(O/.012),Ne=O/Je,je=l.old.y||we;for(let ut=1;ut<=Je;ut++){let yo=ft(je,we,ut/Je),Do=(we-je)/O;l.fall+=(-62*(l.at.y-yo)-4.6*(l.fall-Do))*Ne,l.at.y+=l.fall*Ne,l.roll.x+=(-48*(l.up.x-Te)-4*l.roll.x)*Ne,l.roll.y+=(-48*(l.up.z-Ae)-4*l.roll.y)*Ne,l.up.x+=l.roll.x*Ne,l.up.z+=l.roll.y*Ne}l.at.y=xt(l.at.y,we-.11,we+.05+.3*Math.min(1,Math.hypot(l.gx,l.gz))),l.up.x=xt(l.up.x,-.8,.8),l.up.z=xt(l.up.z,-.8,.8),l.spin*=Math.exp(-1.3*O),l.turn=(l.turn+l.spin*O)*Math.exp(-.35*O)}l.old.y=we,l.error=l.at.y-we;let Dt=l.up;Dt.y=1,U.setFromUnitVectors(ee,ke.copy(Dt).normalize()),l.g.quaternion.copy(U).multiply(pe.setFromAxisAngle(ee,L+l.turn+.06*Math.sin(x*.71+g)))}function Ee(l,g,v){let L=1.55+.27*l,O=g/L+l*.37,he=Math.floor(O),Fe=Z=>{let Re=Math.sin((he+Z)*91.7+l*37.3)*43758.5453;return Re-Math.floor(Re)},ye=(O-he)*L-.2-.6*Fe(1),Ve=.085;return-ye/Ve*Math.exp(-ye*ye/(Ve*Ve))*(.35+.65*Fe(2))*1.25*v}let ke=new be,Ge=new be;function Be(){V||!t.land||!(te.island>0)||(V=!0,t.land().then(l=>{let g=y&&l.island(n.graphics,n.kit,a);(function v(){if(y){if(!g.ready()){setTimeout(v,16);return}n.land=g,Ot=performance.now()+4e3,(t.reduced||q)&&(F=1,Ye(0))}})()}).catch(l=>{y&&(console.warn("Island unavailable",l),k=!0,Ce({island:!1}),clearTimeout(io),io=0,Wr(fr(de)),Tn(),Ko.sync(t,te,q,k))}))}function _e(){!y||!t.reduced&&!q||(n.house?.ready?(N=!0,Ye(0)):setTimeout(_e,60))}function $e(l){if(Be(),!oe&&t.nights&&te.sun<-3&&(oe=!0,t.nights().then(v=>{if(y){n.night=v.night(n.graphics,n.kit,a);let L=()=>{if(!y)return;let O=n.night.ready;(t.reduced||q)&&Ye(0),O||setTimeout(L,200)};L()}},()=>{oe=!1})),n.deck=t.skies&&!t.eco?te.deck:0,n.deck&&!I&&n.fineness&&vo>=90&&(I=!0,t.skies().then(v=>{y&&(n.house=v.skies(n.gl,n.kit.lookup),_e())}).catch(()=>{})),(n.house&&(!n.house.ready||n.house.share<1)||se||n.land&&F<1)&&(Ot=Math.max(Ot,performance.now()+1500)),n.house?.aim(n.deck,{...R,sown:te.sown}),n.land&&(F=Math.min(1,F+l/7)),se){A=Math.min(1,A+l/7);let v=xr(A,0,1);for(let L in te)R[L]=ft(se[L]??te[L],te[L],v);A>=1&&(se=null),$=5}$=Math.max(0,$-l);let g=1-.7*xr(Math.round(J*40)/40,0,1);return n.sea.tune({wind:R.wind,direction:R.direction,fetch:R.fetch,height:R.height*g,swell:R.swell*g,swellFrom:R.swellFrom,swellLength:R.swellLength,chop:R.chop,ripples:R.ripples,whitecaps:R.whitecaps*g}),z=de.time==="sunset"&&!se?Math.min(90,z+(t.reduced?90:l)):0,z&&B.sun===void 0&&(R.sun=te.sun-1.32*(1-(1-z/90)**2)),n.sky.aim(R)}let Ue=0,me=!1,ot=0,We=!1,qe=0,He=[0,1,2].map(()=>({age:0,x:0,z:0,vx:0,vz:0,seen:!1})),Se={x:0,z:0,f:0,at:new be},Gt=[0,0],gt=(l,g)=>.5*Math.sin(l*2.3+g*1.9)+.32*Math.sin(l*4.1+g*4.7)+.24*Math.sin(l*7.3+g*2.3),ho=0;function vr(l){let{spouts:g,moods:v,current:L}=n.sky,O=L.base??1;Se.x=Se.z=Se.f=0;let he=(Z,Re,Oe)=>{let mt=xt((Oe-Z)/(Re-Z),0,1);return mt*mt*(3-2*mt)};for(let Z=0;Z<3;Z++){let Re=xt(R.spouts-Z,0,1),Oe=x+Z*61,mt=[-.3,.42,-.72][Z],we=He[Z],Lt=[120,85,100][Z];Re<.02?(we.age=0,we.seen=!1):E?we.age+=l:we.age=Lt*(.14+.13*Z);let Et=(t.reduced?.35:we.age/Lt)%1,lo=(we.age>Lt||Et>.12)&&we.age<Lt?1:he(0,.12,Et),Te=he(.66,.84,Et),Ae=he(.9,.99,Et),Dt=1.62+.22*Math.sin(Oe*.21)+.12*Math.sin(Oe*.53+1),Je=ft(ft(.25,Dt,lo),1.16,Te)*(1-.8*Ae)*he(0,1,Re),Ne=R.spoutSize*[1,.72,.86][Z]*ft(.62,1,lo)*(1-.1*Te),je=mt+.34*Math.sin(Oe*.023+Z)+.1*Math.sin(Oe*.071),ut=[1.02,1.75,2.3][Z]+(.36+.16*Z)*Math.sin(Oe*.031+1.1+Z),yo=t.reduced?0:Math.max(0,we.age-21-Z*13)/(40+7*Z)%1,Do=(he(0,.26,yo)-he(.52,.84,yo))*R.dare*(1-Te)*(Z&&R.spouts<1?0:1),Mr=.05*Ne*Do,Yr=ut*(.72+.24*R.spoutSize),Er=ft(Yr,.075+.09*Ne,Do),st=je+Do*(Z%2?-1:1)*(1.15*(yo/.84-.42)*2.2),Qt=Math.sin(st)*Er+Mr*(Math.sin(Oe*1.7+Z)+.6*Math.sin(Oe*3.1)),ht=-Math.cos(st)*Er+Mr*(Math.cos(Oe*1.3)+.5*Math.sin(Oe*2.7+2));if(l>0&&we.seen){let kt=1-Math.exp(-l*.6);we.vx+=((Qt-we.x)/l-we.vx)*kt,we.vz+=((ht-we.z)/l-we.vz)*kt}we.x=Qt,we.z=ht,we.seen=!0;let Pt=ft(9,15,Te);if(g.set([Qt,ht,Re,Ne],4*Z),v.set([Je,Te,xt(we.vx*Pt+.1*Ne,-.6,.6),xt(we.vz*Pt+.05*Ne,-.6,.6)],4*Z),Re>.7&&Je>.95){let kt=Math.hypot(Qt,ht)+1e-4,Ct=kt/(.026*Ne),bo=2*Ct/(1+Ct*Ct)*(1-.5*Te),Bt=xt((bo-.12)/.36,0,1.25)*Re;Se.x+=Bt*(-ht+.45*Qt)/kt,Se.z+=Bt*(Qt+.45*ht)/kt,Bt>=Se.f&&(Se.f=Bt,Se.at.set(Qt*1e3,240,ht*1e3))}}let Fe=g[3],ye=xt((Fe-.45)/1.45,0,1);L.pace=l*6.2832/((1.9+.55*Fe)*(1-.35*v[1])),L.gust=.1+.32*ye*(1-.6*v[1]),L.hurry=!E,L.still=!!t.reduced,L.count=g[10]>.01?3:g[6]>.01?2:g[2]>.01?1:0;let Ve=t.watching&&t.calm!==!1?.4:1;qe=l>0?hr(qe,Math.min(1.1,Se.f),1.6,l):0;for(let Z of u){let Re=Z.index,Oe=Re?1:.42,mt=gt(x,Re),we=Ve*Oe;if(Z.gx=Se.x*(1+1.1*mt)*we,Z.gz=Se.z*(1+1.1*gt(x+7,Re))*we,l<=0){Z.off.set(0,0),Z.drive.set(0,0);continue}let Lt=Math.ceil(l/.02),Et=l/Lt;for(let Le=0;Le<Lt;Le++)Z.drive.x+=(2.6*Z.gx-2.4*Z.off.x-1.5*Z.drive.x)*Et,Z.drive.y+=(2.6*Z.gz-2.4*Z.off.y-1.5*Z.drive.y)*Et,Z.off.addScaledVector(Z.drive,Et);Re&&(Z.spin+=Se.f*Ve*(1+2.6*mt)*l),Z.fall+=Se.f*Ve*Oe*3.4*Math.max(0,gt(x*1.3+3,Re*3)-.25)*l*10}if(ho-=l,Se.f>.35&&ho<0&&l>0){let Z=u[Math.floor(Math.random()*u.length)];ho=.16/Se.f,Z.g.visible&&n.near.splash(Z.g.position.x+(Math.random()-.5)*2.6,Z.g.position.z+(Math.random()-.5)*2.6,.35+.3*Math.random(),-.05*Se.f)}}function rt(){let[l,g]=n.sea.windTo,v=Math.min(1,qe*1.6),L=Math.hypot(Se.x,Se.z)+1e-4;return Gt[0]=ft(l,Se.x/L*1.6,v),Gt[1]=ft(g,Se.z/L*1.6,v),Gt}function jo(){if(R.bolts<.02||t.reduced)return{flash:0,bolt:0,dir:[0,.2,-1],seed:0};let l=Math.floor(x/7),g=Fe=>{let ye=Math.sin(l*127.1+Fe*311.7)*43758.5453;return ye-Math.floor(ye)},v=x-l*7-.8-3.6*g(1),L=(g(2)-.5)*1.5,O=(Fe,ye)=>v<Fe?0:Math.exp(-(v-Fe)/ye)*Math.min(1,(v-Fe)*30),he=(O(0,.1)+.55*O(.42,.16)+.35*O(.86,.3))*R.bolts*(.5+.5*g(3));return{flash:he*1.3,bolt:v>0&&v<.55?Math.min(1,he*1.3):0,dir:[Math.sin(L),.16,-Math.cos(L)],seed:l}}function Wo(l){let g=O=>.2126*O[0]+.7152*O[1]+.0722*O[2],v=Math.max(0,l.lamp[1]),L=.62*Math.max(5e-4,n.sky.level)+.3*g(l.color)*l.direct*v*.318+.002;return 2**R.ev*.35/L**.92*ft(1,.42,l.night)}function Xt(){c.fov=xt(82-15*Math.min(1,c.aspect/1.35)+P,t.watching?36:25,95);let l=[M,w,c.fov,s.height].join();l!==X[0]&&(X[0]=l,t.onLook?.(Math.atan2(Math.sin(M),Math.cos(M)),w,c.fov,!!P))}function Ye(l){if(!y||!We)return;x+=l,ae+=l;let g=$e(l),v=Math.min(1,c.aspect/1.35);n.sea.run(ae,j?0:l,n.lace,t.eco||n.fineness<1?512:1024),G&&(n.near.reset(),G=!1),vr(l);let L={time:Ue,clock:x,wind:[.01,.006]};Ue+=l*R.drift,N?(n.sky.now(L.time,L.clock,L.wind),N=!1,n.clouds?.reset()):l>0&&n.sky.run(L.time,L.clock,l,L.wind,$>0);let O=t.gathered?1:0;t.reduced?b=O:b+=xt(O-b,-l/4.7,l/4.2),le=t.reduced?+!!t.watching:hr(le,+!!t.watching,2.6,l);let he=t.gathered&&t.calm!==!1?1:0;J=t.reduced?he:hr(J,he,1.35,l),re=t.reduced?+!!t.raised:hr(re,+!!t.raised,4,l);let Fe=!!n.land&&R.seat>.5&&R.island>.5;Fe!==C&&(C=Fe,ue());let ye=.36+.105*re+.075*Sa(1.75-c.aspect,0,.55)+(de.time==="sunset"?.024:0),Ve=(C?1.06:.916)+8.7*Math.tan(ye+.11),Z=67+(1-v)*15,Re=Math.min(1,c.aspect*Math.tan(Z*Math.PI/360)/.92);for(let Te=0;Te<u.length;Te++){let Ae=u[Te],{g:Dt}=Ae;if(n.raft[4*Te+3]=0,!Dt.visible)continue;if(C){let[ht,Pt,kt,Ct]=n.land.site.spots[Te]??[0,0,-4.97,0];Dt.position.set(ht,Pt,kt),Ae.up.set(0,1,0),Ae.error=Ae.speed=0,Dt.quaternion.setFromAxisAngle(ee,-Ct),n.lean.set([0,1,0,0],4*Te),n.slap[Te]=0;continue}Ge.copy(Ae.at);let Je=Te%2?-1:1,Ne=Te>2,je=xr(b,(Te-1)*.045,.86+Te*.035),ut=Math.min(1,c.aspect/1.49),yo=Ne?1.24:1.5+le*.12,Mr=Te?Je*ft(yo,Ne?1.04:1.105,je)+(.145-.102*je)*Math.cos(x*.42+Te):0,Yr=Ne?4.5+(1-ut)*.5:2.26,Er=-4.97+(Te?-ft(Ne?5.65:3.23,Yr,je)/Math.max(.43,v)+(.17-.114*je)*Math.sin(x*.52+2*Te):0);xe(Ae,Mr+Ae.off.x,Er+Ae.off.y,Te?-Je*((Ne?.19:.36)+je*.24):0,j?0:l);let st=Dt.position.copy(Ae.at);if(Te&&je>0){let ht=u[0].g.position,Pt=ht.z-st.z-.89*Ae.up.z-.096,kt=Je*(st.x-ht.x+.89*Ae.up.x)+(Ne?.09:.062),Ct=Sa(1.7-c.aspect,0,.32),bo=Re*(Ne?.252:.5-.028*Ct),Bt=Re*(Ne?.025:.048)*(1-.5*Ct),Rn=Math.max(.06,Bt*Pt),_n=kt-bo*Pt;if(st.x+=Je*je*(Rn*Math.tanh(_n/Rn)-_n),u[Ne?4:2].g.visible){let Ln=Math.max(0,.97-Je*(st.x-ht.x))*je;st.x+=Je*Ln,st.z-=Ln/bo}}for(let ht=0;ht<3;ht++)for(let Pt=0;Pt<Te;Pt++){if(!u[Pt].g.visible)continue;let kt=u[Pt].g.position,Ct=st.x-kt.x,bo=st.z-kt.z,Bt=Math.hypot(Ct,bo);Bt<1.94&&Bt>0&&(st.x+=Ct*(1.94/Bt-1),st.z+=bo*(1.94/Bt-1))}let Qt=l>0&&!j?Math.min(1,Math.hypot(st.x-Ae.old.x,st.z-Ae.old.z)/l*.9):0;Ae.speed=hr(Ae.speed,Qt,4,l),Ae.old.x=st.x,Ae.old.z=st.z,n.raft.set([st.x,st.y,st.z,1],4*Te),n.lean.set([Ae.up.x,1,Ae.up.z,Ae.speed],4*Te),n.slap[Te]=l>0?Ee(Te,x,Math.min(l,.034))*(Te?1:.6):0}n.near.run(n.sea,n.raft,n.lean,n.slap,j?0:l,R.wind/10);let Oe=0;for(let Te of D){let Ae=f.get(Te);if(!Ae)continue;let Dt=u.find((je,ut)=>ut>0&&je.g.visible&&je.g!==Ae.root.parent),Je=Ae.guest?u.findIndex(je=>je.rider===Ae.root)-1:sr.indexOf(Te);ga(Ae,Je,u[0].g.position,Dt?.g,x,C?Math.max(b,.5+.5*Math.sin(x*.13+Je)):b,Se,C,ft(2.72,Ve,le));let Ne=Ae.root.parent;if(!C&&Ne&&Te!=="frog"&&le>0){let je=u[0].g.position;ke.copy(Ae.root.position).applyQuaternion(Ne.quaternion).add(Ne.position);let ut=Math.max(0,je.z-ke.z-.15);Oe=Math.max(Oe,ke.y+.22-(je.y+.916)-.048*ut)}if(Se.f>0){let je=u.find(ut=>ut.rider===Ae.root);if(je){ke.set(-je.gz,0,je.gx).applyQuaternion(pe.copy(je.g.quaternion).invert());let ut=ke.length();ut>1e-4&&Ae.root.quaternion.premultiply(U.setFromAxisAngle(ke.divideScalar(ut),-.2*Math.min(1.2,ut)))}}}let mt=u[0],we=ft(.16,.055,le)*(1-.75*J),Lt=ke.copy(mt.up).normalize();c.position.copy(mt.g.position),c.position.y+=C?1.06+.25*le:.916+Math.min(Oe,.4)*le,c.rotation.set(xt(ft(C?-.15:-.302,ye,le)+w-we*Lt.z,-1.47,1.46),M,-we*Lt.x,"YXZ");let Et=qe*qe*(t.watching?.25:1);c.rotation.x+=Et*.01*gt(x*1.6,11),c.rotation.z+=Et*.022*gt(x*1.1,23),Xt(),c.updateProjectionMatrix(),c.updateMatrixWorld(),c.matrixWorldInverse.copy(c.matrixWorld).invert();let Le=R,lo;n.render(u,c,{sun:Le.sun,mist:Le.mist,rain:Math.min(1,Le.rain+(Le.snow>.02?0:.5*qe)),snow:Le.snow,glow:Le.glow,depth:Le.depth,sparkle:Math.min(1.4,Le.sparkle),light:Le.light,ripples:Le.ripples*(1+.5*qe),whitecaps:Le.whitecaps,wind:Le.wind*(1+1.1*qe),island:n.land?Math.min(Le.island,xr(F,0,1)):0,shore:Le.shore,side:Le.side,along:Le.along,galaxy:Le.galaxy,moon:Le.moon,seat:+C,fire:Le.fire,blow:rt(),wr:Le.wr,wg:Le.wg,wb:Le.wb,exposure:Wo(g)},ae%3600,l,lo=jo(),L,t.reduced||jr?14:1),l>0&&Ut(lo.flash,g.night),E++,j=jr=!1,t.reduced&&n.clouds&&!me&&(clearTimeout(ot),ot=window.setTimeout(()=>{y&&t.reduced&&(me=n.clouds.ready(),Ye(0))},120))}let vt=null,xo=null,yr={fire:0,firePan:0,fireNear:0,crash:[0,0],wash:[0,0],shore:0,height:0,wind:0,gale:0,rain:0,snow:0,night:0,land:0,ashore:!1,flash:0,quiet:1,volume:.7};function Ho(){return q||t.filmPaused||t.reduced||document.hidden}function $t(){!t.sound||!t.sounds||!y||Ho()||(vt||(vt=new AudioContext({latencyHint:"playback"}),t.sounds().then(l=>{y&&(xo=l.sound(vt))},()=>{vt?.close(),vt=null})),vt.state==="suspended"&&vt.resume().catch(()=>{}))}function qo(){vt?.state==="running"&&vt.suspend().catch(()=>{})}function Ut(l,g){if(!xo||!t.sound||Ho())return;let v=yr,L=R,O=c.position,he=Math.cos(M),Fe=-Math.sin(M),ye=n.land&&L.island>.5?n.land:null;if(v.fire=v.shore=v.land=0,ye){let Ve=ye.hear(O.x-9*he,O.z-9*Fe,ae%3600),Z=ye.hear(O.x+9*he,O.z+9*Fe,ae%3600);if(v.crash[0]=Ve[0],v.crash[1]=Z[0],v.wash[0]=Ve[1],v.wash[1]=Z[1],v.shore=Math.max(Ve[2],Z[2])*F,v.land=C?1:.75*v.shore,C){let Re=ye.site.values.hearth,Oe=Re[0]-O.x,mt=Re[2]-O.z,we=Math.hypot(Oe,Re[1]-O.y,mt);v.fire=Re[3]/2.4,v.firePan=.8*(Oe*he+mt*Fe)/Math.max(.5,we),v.fireNear=1.35/(1+.38*we)}}v.height=n.sea.height,v.wind=L.wind,v.gale=qe,v.rain=L.rain,v.snow=L.snow,v.night=g,v.ashore=C,v.flash=l,v.quiet=t.watching?.4:1,v.volume=t.volume??.7,xo.tick(v)}let nt=1,yt=0,Mt=0,Ke=3500,Ot=0,Yt=!1,so=null,vo=0;function Or(){let{gl:l}=n;if(so)return;so=l.fenceSync(l.SYNC_GPU_COMMANDS_COMPLETE,0),l.flush();let g=performance.now();setTimeout(()=>{!y||!so||(Yt=!document.hidden&&(performance.now()-g>1700||l.getSyncParameter(so,l.SYNC_STATUS)!==l.SIGNALED),l.deleteSync(so),so=null)},300)}let Xo=[2,3,4,0],at=0,$o=!1,jt=null;function br(l){let{gl:g}=n,v=g.getExtension("EXT_disjoint_timer_query_webgl2");if(!v){l();return}if($o=!0,jt&&g.getQueryParameter(jt,g.QUERY_RESULT_AVAILABLE)){let O=g.getQueryParameter(jt,g.QUERY_RESULT)/1e6;O>.05&&!g.getParameter(v.GPU_DISJOINT_EXT)&&(at=at?at+(O-at)*.2:O),g.deleteQuery(jt),jt=null}let L=!jt&&E%5===0;L&&g.beginQuery(v.TIME_ELAPSED_EXT,jt=g.createQuery());try{l()}finally{L&&g.endQuery(v.TIME_ELAPSED_EXT)}}let K=()=>{let l=Math.max(1,r.clientWidth*r.clientHeight),g=Math.min(devicePixelRatio,2.5),v=Math.min(g,Math.sqrt((t.eco?921600:3686400)/l),2);return[v,t.eco?1:Math.max(1,Math.min(g,Math.sqrt(84e5/l))/v)]};function Q(){let l=Math.max(1,r.clientWidth),g=Math.max(1,r.clientHeight),[v,L]=K();nt=Math.min(nt,L);let O=v*nt;c.aspect=l/g,n.setSize(Math.max(2,Math.round(l*O)),Math.max(2,Math.round(g*O)))}function Xe(){Q(),Ye(0)}function Qe(l){if(l>900&&!Yt||performance.now()<Ot){vo=0;return}l=Math.min(l,900);let g=t.eco?46:24;vo=!t.eco&&l<=g?vo+1:0,yt=l>g?yt+l:Math.max(0,yt-l*.5),Mt=l<g*.76?Mt+l:0;let v=Xo.indexOf(n.fineness),L=n.clouds?.ready();if(yt>1200&&$o&&at<12&&(yt=0),l>=900&&yt>1200&&(v<3||nt>.5))n.fineness=0,nt=Math.max(.5,nt*.7),yt=Mt=0,Ke=Math.min(4e4,Ke*3),Q();else if(yt>1200&&L&&v<3)n.fineness=Xo[v+1],yt=Mt=0,Ke=Math.min(4e4,Ke*1.7);else if(yt>1200&&nt>.5)nt=Math.max(.5,nt*.86),yt=Mt=0,Ke=Math.min(4e4,Ke*1.7),Q();else if(Mt>Ke&&nt<1)nt=Math.min(1,nt*(at&&at<6?2:1.2)),Mt=at=0,Q();else if(Mt>Ke&&v>0)n.fineness=Xo[at&&at<6?0:v-1],Mt=at=0,n.clouds?.reset();else if(Mt>Ke&&at&&at<8){let O=Math.min(K()[1],nt*Math.sqrt(10/at));Mt=0,O>nt*1.05&&(nt=O,at=0,Ke*=1.5,Ot=performance.now()+1500,Q())}}function Rt(l){if(S=0,!(!y||q||t.reduced||document.hidden)){if(!T||l-T>=(t.eco?31:5)){try{let g=T?l-T:0;g&&Qe(g),br(()=>Ye(Math.min(.075,g/1e3))),g>600&&Or()}catch(g){t.onError?.(g),Tr();return}T=l}S=requestAnimationFrame(Rt)}}function lt(){cancelAnimationFrame(S),T=vo=0,Ho()||!t.sound?qo():vt&&$t(),We&&!q&&!t.reduced&&y&&!document.hidden&&(S=requestAnimationFrame(Rt))}function _t(l=45){if(We){j=G=N=!0,Ye(0);for(let g=40;g>0;g--)n.sea.run(ae-g*.2,.2,n.lace,t.eco||n.fineness<1?512:1024);for(let g=0;g<l;g++)x+=.033,ae+=.033,Kt();j=!0}}function Kt(){n.sea.run(ae,.033,n.lace,t.eco||n.fineness<1?512:1024);for(let l of u)if(l.g.visible){let g=l.g.position,v=g.y+.035*Math.sin(ae*3.1+l.index*2);n.raft.set([g.x,v,g.z,1],4*l.index),n.slap[l.index]=Ee(l.index,x,.033)}n.near.run(n.sea,n.raft,n.lean,n.slap,.033,R.wind/10)}function Wt(){t.reduced&&_t()}function Yo(l){if(!y)return;(l.island||l.place==="beach")&&Ra(),(l.center!==void 0||l.watching!==void 0&&l.watching!==t.watching)&&(M=w=P=0);let g=Ce(l);l={...l,...de};let v=l.eco!==void 0&&!!l.eco!==a,L=l.reduced!==void 0&&l.reduced!==t.reduced;if(l.floats&&(l={...l,floats:{...t.floats,...l.floats}}),Object.assign(t,l),v&&Q(),g){let{fire:O,galaxy:he,moon:Fe}=B;B=Object.fromEntries(Object.entries({fire:O,galaxy:he,moon:Fe}).filter(ye=>ye[1]!==void 0)),Wr({...fr(de),...B}),Tn()}l.retry!==void 0&&d.clear(),(l.animals||l.resource||l.floats||l.retry!==void 0)&&ue(),l.floats&&t.onFloats?.({...t.floats}),Ko.sync(t,te,q,k),t.reduced&&(g||L||l.floats||l.animals)&&Wt(),Xe(),lt()}function Tn(){t.onPreset?.(de.preset),t.onScene?.(Ie())}function Ra(){k&&(k=!1,V=!1)}let jr=!1,io=0;function Wr(l){let g=io||l.seat!==te.seat||l.shore!==te.shore;te=l,z=0,t.reduced||q?(R={...te},se=null,N=!0,Ye(0)):g?(clearTimeout(io),Hr()):(se={...R},A=0)}function Hr(){if(y){if(te.seat&&!n.land){Be(),io=window.setTimeout(Hr,90);return}s.style.opacity="0",io=window.setTimeout(()=>{io=0,R={...te},se=null,F=1,N=jr=!0,s.style.opacity="1"},520)}}function wr(){M=w=P=0,Xt(),Ye(0)}let Ko=Fa(e,{places:ce,times:Object.entries(lr).map(([l,[g]])=>[l,g]),weathers:cr},wn,{set:Yo,color:gn,picture:(l,g)=>Mn(l,g,112),riders:()=>D.filter(l=>l!=="frog"),name:l=>t.produce?.[l]??l,choice:l=>pr(t.floats[l],zn[l]??"ring"),adjust(l,g){l==="home"?wr():l==="reset"?(B={},Wr(fr(de)),wr()):l==="sound"?(t.sound=!t.sound,t.sound?$t():qo(),t.onSound?.(t.sound,t.volume??.7)):l==="volume"?(t.volume=g,t.onSound?.(!!t.sound,g)):l==="pause"?(q=!q,t.reduced=!1,lt()):(B[l]=te[l]=g,R[l]=g,se&&(se[l]=g),$=2,(t.reduced||q)&&(N=["sun","azimuth","cover","towers","cirrus","mist","aurora","rain","spouts","spoutSize"].includes(l),Ye(0))),Ko.sync(t,te,q,k)}},!!t.skies);t.onScene?.(Ie());function Mn(l,g=0,v=112){let L=h.get(l+":"+g);return L||(L=Ur(l,g),h.set(l+":"+g,L)),n.portrait(L,v)}let No=-1,gr=0,zr=0,Xr=0,En=new Lr,kn=new go;function _a(l){let g=s.getBoundingClientRect();kn.set((l.clientX-g.left)/g.width*2-1,1-(l.clientY-g.top)/g.height*2),En.setFromCamera(kn,c);let{origin:v,direction:L}=En.ray;for(let ye of u)if(ye.index&&ye.g.visible){let Ve=ke.copy(ye.g.position);Ve.y+=.35;let Z=Ve.clone().sub(v).dot(L),Re=Ve.distanceTo(v.clone().addScaledVector(L,Z));if(Z>0&&Re<.72){ye.fall-=1,ye.roll.x+=L.x*1.8,ye.roll.y+=L.z*1.8,ye.spin+=(l.clientX-g.left<g.width/2?1:-1)*.9,n.near.splash(ye.g.position.x,ye.g.position.z,.9,-.05);return}}if(L.y>-.02||C)return;let O=(u[0].g.position.y-v.y)/L.y,he=v.x+L.x*O,Fe=v.z+L.z*O;O<16&&n.near.splash(he,Fe,.16+.012*O,-.16)}function Fn(l,g){M+=l,w=xt(w+g,-1.26,1.57),Xt(),S||Ye(0)}function $r(l){P=xt(P+(l-1)*c.fov,-42,20),Xt(),S||Ye(0)}s.onpointerdown=l=>{!l.isPrimary||l.button||(s.focus({preventScroll:!0}),No=l.pointerId,Xr=0,s.setPointerCapture(No),gr=l.clientX,zr=l.clientY)},s.onpointermove=l=>{if(No===l.pointerId){if(!(l.buttons&1)){No=-1;return}Xr+=Math.abs(l.clientX-gr)+Math.abs(l.clientY-zr),Fn((gr-l.clientX)*.0025,(zr-l.clientY)*.0025),gr=l.clientX,zr=l.clientY}},s.onpointerup=l=>{No===l.pointerId&&Xr<6&&!q&&!t.reduced&&_a(l)},s.onlostpointercapture=()=>{No=-1},s.ondblclick=wr,s.onwheel=l=>{l.ctrlKey||l.metaKey||!l.deltaY||(l.preventDefault(),$r(Vn(l.deltaY)))},s.onkeydown=l=>{In(l,Fn,$r,wr)&&(l.preventDefault(),l.stopPropagation())};let An=new ResizeObserver(Xe);function Tr(){if(y){y=!1,clearTimeout(ot),clearTimeout(io),An.disconnect(),cancelAnimationFrame(S),document.removeEventListener("visibilitychange",lt),document.removeEventListener("pointerup",$t,!0),document.removeEventListener("keydown",$t,!0),xo?.dispose(),vt?.close().catch(()=>{});for(let l of f.values())l.guest?.dispose(),Vr(l.root);Ko.dispose(),f.clear();for(let l of h.values())l.geometry.dispose(),l.material.dispose();h.clear(),n.house?.dispose(),n.dispose(),e.remove()}}n.sky.aim(R);let La=performance.now();function Sn(){if(y)try{let l=p.values().next().value;if(l&&(p.delete(l),!h.has(l))){let[g,v]=pr(l,"ring");h.set(l,Ur(g,v))}if(!n.built(performance.now()-La<6e3)||p.size){ot=window.setTimeout(Sn,16);return}We=!0,Ot=performance.now()+6e3,ue(),t.reduced&&_t(20),Ye(0),s.style.opacity="1",te.seat&&!t.reduced&&(R.seat=R.island=0,Hr()),lt()}catch(l){t.onError?.(l),Tr()}}s.style.opacity="0",s.style.transition="opacity .5s";try{Be(),Q(),ue(),Ko.sync(t,te,q,k),An.observe(r),Sn(),document.addEventListener("visibilitychange",lt),t.sounds&&(document.addEventListener("pointerup",$t,!0),document.addEventListener("keydown",$t,!0))}catch(l){throw Tr(),l}return{canvas:s,set:Yo,zoomBy:$r,dispose:Tr,picture:Mn,inspect:()=>({frameCount:E,calmMix:J,scene:Ie(),skies:n.house?n.house.ready?n.house.share:0:null,land:F,spouts:Array.from(n.sky.spouts),built:We,fineness:n.fineness,sharp:!n.clouds||n.clouds.ready(),time:ae,level:n.sky.level,exposure:Wo(n.sky.light),approach:b,detail:nt,cost:at,blend:se?A:1,floats:{...t.floats},sight:D.map(l=>f.has(l)?za(f.get(l),u[0].g.position):null),draws:n.info.render.calls,triangles:Math.round(n.info.render.triangles),resources:{geometries:n.info.memory.geometries,textures:n.info.memory.textures},boats:u.filter(l=>l.g.visible).map(l=>[...l.g.position.toArray(),...ke.copy(l.up).normalize().toArray(),l.error]),view:c.rotation.toArray(),state:{...R}}),advance(l,g,v=!1){We||(We=!0,ue(),s.style.opacity="1");for(let L=0;L<g;L++)v&&L<g-1?Pa(l/g):Ye(l/g)},tune(l,g){B[l]=te[l]=R[l]=g,N=!0},look(l,g,v=0){M=l,w=g,P=v,Ye(0)}};function Pa(l){let g=n.render;n.render=(()=>{});try{Ye(l)}finally{n.render=g}}}export{Mi as mountOcean};
/*The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

MIT License

Copyright (c) 2026 Humpalumps

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

# Third-party notices

Ultra Water is MIT licensed (see [LICENSE](LICENSE)). A few small pieces of its code are adapted from the MIT-licensed projects below. Their copyright notices are kept here, as their licences require. The MIT licence text that applies to each of them is at the end of this file.

Gelatin provides the rendering engine and lil-gui provides the settings panel. The production build emits dependency licences in `dist/licenses.md` and copies this file into `dist/`. The three.js notice below credits earlier adaptations.

## Gelatin

- [Gelatin](https://github.com/IanCadle/Gelatin) provides the tiled radix-4 transform design adapted for the four water cascades in `src/water/OceanSim.js`.
- Copyright (c) 2026 Ian Cadle / Gelatin Contributors
- MIT License

## three.js

- Source: https://github.com/mrdoob/three.js
- Used in: `src/scene/sky.js` (cloud layer, adapted from `Sky.js`) and `src/engine/PostFX.js` (AgX tone mapping, same maths as three's `AgXToneMapping` chunk. That chunk is itself based on Filament's AgX, which follows Blender's).
- Copyright © 2010-2026 three.js authors
- MIT License

## Hash without Sine (Dave Hoskins)

- Source: https://www.shadertoy.com/view/4djSRW
- Used in: `src/engine/PostFX.js` (`hash33`), `src/scene/sky.js` (`gradient`), `src/scene/terrain.js` (`th`, `th3`), `src/water/OceanSurface.js` (`hash12`, shared with `src/water/Spray.js`) and `src/water/bakeTextures.js` (`hash22`)
- Copyright (c) 2014 David Hoskins
- MIT License

## UnrealEngineSkyAtmosphere (Sébastien Hillaire)

- Source: https://github.com/sebh/UnrealEngineSkyAtmosphere
- Used in: `src/scene/atmosphere.js`, which follows the structure of this reference implementation of Hillaire 2020, "A Scalable and Production Ready Sky and Atmosphere Rendering Technique".
- Copyright (c) 2020 Epic Games, Inc.
- MIT License

## MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
