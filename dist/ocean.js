var{sqrt:No,sin:Mr,cos:Er,min:_n,max:Ln,floor:Yr,abs:xo,PI:Aa,hypot:Pn}=Math,ao={clamp:(r,o,t)=>Ln(o,_n(t,r)),lerp:(r,o,t)=>(1-t)*r+t*o,damp:(r,o,t,e)=>ao.lerp(r,o,1-Math.exp(-t*e)),smoothstep:(r,o,t)=>r<=o?0:r>=t?1:(r=(r-o)/(t-o),r*r*(3-2*r)),smootherstep:(r,o,t)=>r<=o?0:r>=t?1:(r=(r-o)/(t-o),r*r*r*(r*(r*6-15)+10))},vo=class{constructor(o=0,t=0){this.x=o;this.y=t}x;y;set(o,t){return this.x=o,this.y=t,this}addScaledVector(o,t){return this.x+=o.x*t,this.y+=o.y*t,this}},be=class r{constructor(o=0,t=0,e=0){this.x=o;this.y=t;this.z=e}x;y;z;set(o,t,e){return this.x=o,this.y=t,this.z=e,this}setScalar(o){return this.set(o,o,o)}copy(o){return this.set(o.x,o.y,o.z)}clone(){return new r(this.x,this.y,this.z)}add(o){return this.set(this.x+o.x,this.y+o.y,this.z+o.z)}sub(o){return this.set(this.x-o.x,this.y-o.y,this.z-o.z)}addScaledVector(o,t){return this.set(this.x+o.x*t,this.y+o.y*t,this.z+o.z*t)}multiplyScalar(o){return this.set(this.x*o,this.y*o,this.z*o)}divideScalar(o){return this.multiplyScalar(1/o)}lerp(o,t){return this.set(this.x+(o.x-this.x)*t,this.y+(o.y-this.y)*t,this.z+(o.z-this.z)*t)}dot(o){return this.x*o.x+this.y*o.y+this.z*o.z}cross(o){let{x:t,y:e,z:a}=this;return this.set(e*o.z-a*o.y,a*o.x-t*o.z,t*o.y-e*o.x)}length(){return No(this.dot(this))}normalize(){return this.divideScalar(this.length()||1)}distanceTo(o){return Pn(this.x-o.x,this.y-o.y,this.z-o.z)}applyMatrix4(o){let{x:t,y:e,z:a}=this,n=o.elements,s=1/(n[3]*t+n[7]*e+n[11]*a+n[15]);return this.set((n[0]*t+n[4]*e+n[8]*a+n[12])*s,(n[1]*t+n[5]*e+n[9]*a+n[13])*s,(n[2]*t+n[6]*e+n[10]*a+n[14])*s)}transformDirection(o){let{x:t,y:e,z:a}=this,n=o.elements;return this.set(n[0]*t+n[4]*e+n[8]*a,n[1]*t+n[5]*e+n[9]*a,n[2]*t+n[6]*e+n[10]*a).normalize()}applyQuaternion(o){let{x:t,y:e,z:a}=this,{x:n,y:s,z:i,w:c}=o,f=2*(s*a-i*e),u=2*(i*t-n*a),p=2*(n*e-s*t);return this.set(t+c*f+s*p-i*u,e+c*u+i*f-n*p,a+c*p+n*u-s*f)}setFromMatrixPosition(o){let t=o.elements;return this.set(t[12],t[13],t[14])}toArray(){return[this.x,this.y,this.z]}},Lt=class{constructor(o=0,t=0,e=0,a=1){this.x=o;this.y=t;this.z=e;this.w=a}x;y;z;w;set(o,t,e,a){return this.x=o,this.y=t,this.z=e,this.w=a,this}copy(o){return this.set(o.x,o.y,o.z,o.w)}invert(){return this.set(-this.x,-this.y,-this.z,this.w)}setFromAxisAngle(o,t){let e=Mr(t/2);return this.set(o.x*e,o.y*e,o.z*e,Er(t/2))}setFromUnitVectors(o,t){let e=o.dot(t)+1;e<1e-8?(e=0,xo(o.x)>xo(o.z)?this.set(-o.y,o.x,0,e):this.set(0,-o.z,o.y,e)):this.set(o.y*t.z-o.z*t.y,o.z*t.x-o.x*t.z,o.x*t.y-o.y*t.x,e);let a=Pn(this.x,this.y,this.z,this.w);return a?this.set(this.x/a,this.y/a,this.z/a,this.w/a):this.set(0,0,0,1)}product(o,t){return this.set(o.x*t.w+o.w*t.x+o.y*t.z-o.z*t.y,o.y*t.w+o.w*t.y+o.z*t.x-o.x*t.z,o.z*t.w+o.w*t.z+o.x*t.y-o.y*t.x,o.w*t.w-o.x*t.x-o.y*t.y-o.z*t.z)}multiply(o){return this.product(this,o)}premultiply(o){return this.product(o,this)}setFromEuler(o){let t=Er(o.x/2),e=Er(o.y/2),a=Er(o.z/2),n=Mr(o.x/2),s=Mr(o.y/2),i=Mr(o.z/2);return o.order==="YXZ"?this.set(n*e*a+t*s*i,t*s*a-n*e*i,t*e*i-n*s*a,t*e*a+n*s*i):this.set(n*e*a+t*s*i,t*s*a-n*e*i,t*e*i+n*s*a,t*e*a-n*s*i)}setFromRotationMatrix(o){let t=o.elements,[e,a,n,,s,i,c,,f,u,p]=t,h=e+i+p,d;return h>0?(d=.5/No(h+1),this.set((c-u)*d,(f-n)*d,(a-s)*d,.25/d)):e>i&&e>p?(d=2*No(1+e-i-p),this.set(.25*d,(s+a)/d,(f+n)/d,(c-u)/d)):i>p?(d=2*No(1+i-e-p),this.set((s+a)/d,.25*d,(u+c)/d,(f-n)/d)):(d=2*No(1+p-e-i),this.set((f+n)/d,(u+c)/d,.25*d,(a-s)/d))}},Yo=class{constructor(o=0,t=0,e=0,a="XYZ"){this.order=a;this.a=o,this.b=t,this.c=e}order;moved;a;b;c;get x(){return this.a}set x(o){this.a=o,this.moved?.()}get y(){return this.b}set y(o){this.b=o,this.moved?.()}get z(){return this.c}set z(o){this.c=o,this.moved?.()}set(o,t,e,a=this.order){return this.a=o,this.b=t,this.c=e,this.order=a,this.moved?.(),this}toArray(){return[this.a,this.b,this.c,this.order]}},wt=class r{elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];copy(o){for(let t=0;t<16;t++)this.elements[t]=o.elements[t];return this}clone(){return new r().copy(this)}multiplyMatrices(o,t){let e=o.elements,a=t.elements,n=[];for(let s=0;s<4;s++)for(let i=0;i<4;i++)n[4*s+i]=e[i]*a[4*s]+e[4+i]*a[4*s+1]+e[8+i]*a[4*s+2]+e[12+i]*a[4*s+3];for(let s=0;s<16;s++)this.elements[s]=n[s];return this}multiply(o){return this.multiplyMatrices(this,o)}premultiply(o){return this.multiplyMatrices(o,this)}setPosition(o,t=0,e=0){let a=this.elements;return typeof o=="number"?(a[12]=o,a[13]=t,a[14]=e):(a[12]=o.x,a[13]=o.y,a[14]=o.z),this}compose(o,t,e){let{x:a,y:n,z:s,w:i}=t,c=a+a,f=n+n,u=s+s,p=a*c,h=a*f,d=a*u,m=n*f,M=n*u,w=s*u,v=i*c,b=i*f,k=i*u;return this.elements=[(1-m-w)*e.x,(h+k)*e.x,(d-b)*e.x,0,(h-k)*e.y,(1-p-w)*e.y,(M+v)*e.y,0,(d+b)*e.z,(M-v)*e.z,(1-p-m)*e.z,0,o.x,o.y,o.z,1],this}makeRotationFromEuler(o){return this.compose(new be,new Lt().setFromEuler(o),new be(1,1,1))}lookAt(o,t,e){let a=o.clone().sub(t);a.length()||(a.z=1),a.normalize();let n=e.clone().cross(a);n.length()||(xo(e.z)===1?a.x+=1e-4:a.z+=1e-4,a.normalize(),n.copy(e).cross(a)),n.normalize();let s=a.clone().cross(n),i=this.elements;return[n,s,a].forEach((c,f)=>{i[4*f]=c.x,i[4*f+1]=c.y,i[4*f+2]=c.z}),this}makeOrthographic(o,t,e,a,n,s){let i=1/(t-o),c=1/(e-a),f=1/(s-n);return this.elements=[2*i,0,0,0,0,2*c,0,0,0,0,-2*f,0,-(t+o)*i,-(e+a)*c,-(s+n)*f,1],this}invert(){let[o,t,e,a,n,s,i,c,f,u,p,h,d,m,M,w]=this.elements,v=o*s-t*n,b=o*i-e*n,k=o*c-a*n,z=t*i-e*s,y=t*c-a*s,L=e*c-a*i,P=f*m-u*d,W=f*M-p*d,q=f*w-h*d,D=u*M-p*m,A=u*w-h*m,F=p*w-h*M,N=v*F-b*A+k*D+z*q-y*W+L*P,g=N?1/N:0;return this.elements=[s*F-i*A+c*D,e*A-t*F-a*D,m*L-M*y+w*z,p*y-u*L-h*z,i*q-n*F-c*W,o*F-e*q+a*W,M*k-d*L-w*b,f*L-p*k+h*b,n*A-s*q+c*P,t*q-o*A-a*P,d*y-m*k+w*v,u*k-f*y-h*v,s*W-n*D-i*P,o*D-t*W+e*P,m*b-d*z-M*v,f*z-u*b+p*v].map(B=>B*g),this}},Kr=r=>r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4),Ra=r=>r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055,yo=class{r=1;g=1;b=1;constructor(o){o!==void 0&&(this.r=Kr((o>>16&255)/255),this.g=Kr((o>>8&255)/255),this.b=Kr((o&255)/255))}multiplyScalar(o){return this.r*=o,this.g*=o,this.b*=o,this}getHex(){let o=t=>Math.round(ao.clamp(Ra(t)*255,0,255));return o(this.r)*65536+o(this.g)*256+o(this.b)}},bo=class{name="";visible=!0;parent=null;children=[];position=new be;quaternion=new Lt;rotation=new Yo;scale=new be(1,1,1);matrixWorld=new wt;constructor(){this.rotation.moved=()=>this.quaternion.setFromEuler(this.rotation)}add(...o){for(let t of o)t.removeFromParent(),t.parent=this,this.children.push(t);return this}removeFromParent(){let o=this.parent?.children;return o&&(o.splice(o.indexOf(this),1),this.parent=null),this}traverse(o){o(this);for(let t of this.children)t.traverse(o)}traverseVisible(o){if(this.visible){o(this);for(let t of this.children)t.traverseVisible(o)}}getObjectByName(o){if(this.name===o)return this;for(let t of this.children){let e=t.getObjectByName(o);if(e)return e}}place(){this.matrixWorld.compose(this.position,this.quaternion,this.scale),this.parent&&this.matrixWorld.premultiply(this.parent.matrixWorld)}updateMatrixWorld(o=!1){this.place();for(let t of this.children)t.updateMatrixWorld()}above(){this.parent?.above(),this.place()}getWorldPosition(o){return this.above(),o.setFromMatrixPosition(this.matrixWorld)}getWorldDirection(o){this.above();let t=this.matrixWorld.elements;return o.set(t[8],t[9],t[10]).normalize()}},Vt=class extends bo{},kr=class extends bo{},Do=class extends bo{constructor(t=50,e=1,a=.1,n=2e3){super();this.fov=t;this.aspect=e;this.near=a;this.far=n;this.updateProjectionMatrix()}fov;aspect;near;far;matrixWorldInverse=new wt;projectionMatrix=new wt;up=new be(0,1,0);updateProjectionMatrix(){let{near:t,far:e}=this,a=1/Math.tan(this.fov*Aa/360);this.projectionMatrix.elements=[a/this.aspect,0,0,0,0,a,0,0,0,0,-(e+t)/(e-t),-1,0,0,-2*e*t/(e-t),0]}lookAt(t){this.above(),this.quaternion.setFromRotationMatrix(new wt().lookAt(this.position,t,this.up))}getWorldDirection(t){return super.getWorldDirection(t),t.multiplyScalar(-1)}},Pt=class{constructor(o,t){this.array=o;this.itemSize=t;this.count=o.length/t}array;itemSize;count},wo=class{attributes={};index=null;userData={};gone=new Set;setAttribute(o,t){return this.attributes[o]=t,this}getAttribute(o){return this.attributes[o]}setIndex(o){return this.index=o,this}addEventListener(o,t){this.gone.add(t)}removeEventListener(o,t){this.gone.delete(t)}dispose(){for(let o of[...this.gone])o()}},Fr=class{constructor(o){this.image=o}image;colorSpace="";needsUpdate=!1;dispose(){}},Sr=class{color=new yo;map=null;opacity=1;shininess;constructor(o={}){Object.assign(this,o,typeof o.color=="number"?{color:new yo(o.color)}:{})}dispose(){}},Co=class extends Sr{constructor(o={}){super({shininess:30,...o})}},Ar=class extends Sr{},It=class extends bo{constructor(t,e){super();this.geometry=t;this.material=e}geometry;material},go=class extends bo{constructor(t,e){super();this.geometry=t;this.material=e}geometry;material},qn=2,Nn="srgb",Rr=class{ray={origin:new be,direction:new be};setFromCamera(o,t){this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(o.x,o.y,.5).applyMatrix4(t.projectionMatrix.clone().invert()).applyMatrix4(t.matrixWorld).sub(this.ray.origin).normalize()}},Ko=class{constructor(o,t=!1,e="centripetal",a=.5){this.points=o;this.closed=t;this.curveType=e;this.tension=a}points;closed;curveType;tension;way;getPoint(o,t=new be){let e=this.points,a=e.length,n=(a-(this.closed?0:1))*o,s=Yr(n),i=n-s;this.closed?s+=s>0?0:(Yr(xo(s)/a)+1)*a:i===0&&s===a-1&&(s=a-2,i=1);let c=this.closed||s>0?e[(s-1)%a]:e[0].clone().multiplyScalar(2).sub(e[1]),f=e[s%a],u=e[(s+1)%a],p=this.closed||s+2<a?e[(s+2)%a]:e[a-1].clone().multiplyScalar(2).sub(e[a-2]),h=0,d=0,m=0,M=this.curveType!=="catmullrom";if(M){let v=(b,k)=>No(b.distanceTo(k));h=v(c,f),d=v(f,u),m=v(u,p),d<1e-4&&(d=1),h<1e-4&&(h=d),m<1e-4&&(m=d)}let w=(v,b,k,z)=>{let y=M?((b-v)/h-(k-v)/(h+d)+(k-b)/d)*d:this.tension*(k-v),L=M?((k-b)/d-(z-b)/(d+m)+(z-k)/m)*d:this.tension*(z-b);return b+i*(y+i*(-3*b+3*k-2*y-L+i*(2*b-2*k+y+L)))};return t.set(w(c.x,f.x,u.x,p.x),w(c.y,f.y,u.y,p.y),w(c.z,f.z,u.z,p.z))}lengths(){if(this.way)return this.way;let o=[0],t=this.getPoint(0),e=0;for(let a=1;a<=200;a++){let n=this.getPoint(a/200);e+=n.distanceTo(t),o.push(e),t=n}return this.way=o}getLength(){return this.lengths()[200]}even(o){let t=this.lengths(),e=o*t[200],a=0,n=200,s=0;for(;a<=n;){s=Yr(a+(n-a)/2);let i=t[s]-e;if(i<0)a=s+1;else if(i>0)n=s-1;else{n=s;break}}return s=n,t[s]===e?s/200:(s+(e-t[s])/(t[s+1]-t[s]))/200}getSpacedPoints(o){return Array.from({length:o+1},(t,e)=>this.getPoint(this.even(e/o)))}tangent(o){let t=this.even(o),e=Ln(0,t-1e-4),a=_n(1,t+1e-4);return this.getPoint(a).sub(this.getPoint(e)).normalize()}computeFrenetFrames(o,t=!1){let e=Array.from({length:o+1},(d,m)=>this.tangent(m/o)),a=[],n=[],s=xo(e[0].x),i=xo(e[0].y),c=xo(e[0].z),f=(d,m,M)=>d.applyQuaternion(new Lt().setFromAxisAngle(m,M)),u=new be,p=Number.MAX_VALUE;s<=p&&(p=s,u.set(1,0,0)),i<=p&&(p=i,u.set(0,1,0)),c<=p&&u.set(0,0,1);let h=e[0].clone().cross(u).normalize();a[0]=e[0].clone().cross(h),n[0]=e[0].clone().cross(a[0]);for(let d=1;d<=o;d++){a[d]=a[d-1].clone(),n[d]=n[d-1].clone();let m=e[d-1].clone().cross(e[d]);m.length()>Number.EPSILON&&(m.normalize(),f(a[d],m,Math.acos(ao.clamp(e[d-1].dot(e[d]),-1,1)))),n[d].copy(e[d]).cross(a[d])}if(t){let d=Math.acos(ao.clamp(a[0].dot(a[o]),-1,1))/o;e[0].dot(a[0].clone().cross(a[o]))>0&&(d=-d);for(let m=1;m<=o;m++)f(a[m],e[m],d*m),n[m].copy(e[m]).cross(a[m])}return{tangents:e,normals:a,binormals:n}}};var Dn="Drag or use arrow keys to look around. Scroll or press + / \u2212 to zoom. Press Home to center.",Cn=r=>Math.exp(Math.sign(r)*.08);function Bn(r,o,t,e){if(r.ctrlKey||r.metaKey||r.altKey)return!1;switch(r.key){case"Home":e();break;case"ArrowLeft":o(.08,0);break;case"ArrowRight":o(-.08,0);break;case"ArrowUp":o(0,.06);break;case"ArrowDown":o(0,-.06);break;case"+":case"=":t(.93);break;case"-":t(1.07);break;default:return!1}return!0}var _a=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler3D;precision highp sampler2DShadow;
`,qe="void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}";function Vn(r){let o=[],t=new Set,e=new Set,a=new Set,n=new Set,s=0,i=r.createVertexArray(),c=r.getExtension("KHR_parallel_shader_compile");function f(z,y,L=""){let P=r.createProgram();for(let[F,N]of[[r.VERTEX_SHADER,z],[r.FRAGMENT_SHADER,y]]){let g=r.createShader(F);r.shaderSource(g,_a+L+N),r.compileShader(g),r.attachShader(P,g)}r.linkProgram(P);let W;function q(){if(W)return;if(!r.getProgramParameter(P,r.LINK_STATUS)){let N=(r.getAttachedShaders(P)||[]).map(g=>r.getShaderInfoLog(g)).join(" ")+r.getProgramInfoLog(P);throw Error("Sea shader "+N)}for(let N of r.getAttachedShaders(P)||[])r.detachShader(P,N),r.deleteShader(N);W=[],r.useProgram(P);let F=0;for(let N=0;N<r.getProgramParameter(P,r.ACTIVE_UNIFORMS);N++){let{name:g,type:B,size:U}=r.getActiveUniform(P,N),re=r.getUniformLocation(P,g),Q=[r.SAMPLER_2D,r.SAMPLER_3D,r.SAMPLER_2D_ARRAY,r.SAMPLER_2D_SHADOW].includes(B);Q&&r.uniform1i(re,F),W.push({key:g.replace("[0]",""),type:B,at:re,size:U,unit:Q?F++:-1})}}let D=!1,A={id:P,ready:q,done:()=>D||(D=!c||r.getProgramParameter(P,c.COMPLETION_STATUS_KHR)),use(F={}){q(),r.useProgram(P);for(let N of W){let g=F[N.key];if(g!==void 0){if(N.unit>=0){r.activeTexture(r.TEXTURE0+N.unit),r.bindTexture(g.kind,g.id);continue}switch(N.type){case r.FLOAT:typeof g=="number"?r.uniform1f(N.at,g):r.uniform1fv(N.at,g);break;case r.INT:case r.BOOL:r.uniform1i(N.at,+g);break;case r.FLOAT_VEC2:g.length?r.uniform2fv(N.at,g):r.uniform2f(N.at,g.x,g.y);break;case r.FLOAT_VEC3:g.length&&typeof g!="function"&&typeof g.length=="number"?r.uniform3fv(N.at,g):r.uniform3f(N.at,g.x,g.y,g.z);break;case r.FLOAT_VEC4:r.uniform4fv(N.at,g);break;case r.FLOAT_MAT4:r.uniformMatrix4fv(N.at,!1,g.elements??g);break;default:throw Error("Uniform "+N.key)}}}}};return o.push(A),A}let u=r.getExtension("EXT_texture_filter_anisotropic");function p(z,y,L,P,W=0,q={}){let D=r.createTexture();t.add(D),r.activeTexture(r.TEXTURE0),r.bindTexture(z,D);let A=q.mips?Math.floor(Math.log2(Math.max(L,P)))+1:1;W?r.texStorage3D(z,A,y,L,P,W):r.texStorage2D(z,A,y,L,P);let F=q.filter??r.LINEAR,N=q.wrap??r.CLAMP_TO_EDGE;r.texParameteri(z,r.TEXTURE_MAG_FILTER,F),r.texParameteri(z,r.TEXTURE_MIN_FILTER,q.mips?r.LINEAR_MIPMAP_LINEAR:F);for(let g of[r.TEXTURE_WRAP_S,r.TEXTURE_WRAP_T,r.TEXTURE_WRAP_R])(g!==r.TEXTURE_WRAP_R||z===r.TEXTURE_3D)&&r.texParameteri(z,g,N);return q.aniso&&u&&r.texParameterf(z,u.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(q.aniso,r.getParameter(u.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),{id:D,kind:z}}function h(z,y){let L=r.createFramebuffer();if(e.add(L),r.bindFramebuffer(r.FRAMEBUFFER,L),z.forEach(([P,W],q)=>{P.kind===r.TEXTURE_2D?r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+q,P.kind,P.id,0):r.framebufferTextureLayer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+q,P.id,0,W||0)}),y&&r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,y.id,0),r.drawBuffers(z.length?z.map((P,W)=>r.COLOR_ATTACHMENT0+W):[r.NONE]),s++<24&&r.checkFramebufferStatus(r.FRAMEBUFFER)!==r.FRAMEBUFFER_COMPLETE)throw Error("Sea target unavailable");return L}function d(z,y,L,P){let W=r.createRenderbuffer();return n.add(W),r.bindRenderbuffer(r.RENDERBUFFER,W),r.renderbufferStorageMultisample(r.RENDERBUFFER,z,y,L,P),W}function m(z,y,L,P,W,q=0,D=0){r.bindFramebuffer(r.FRAMEBUFFER,y),r.viewport(q,D,L,P),r.bindVertexArray(i),z.use(W),r.drawArrays(r.TRIANGLES,0,3)}function M(z){r.activeTexture(r.TEXTURE0),r.bindTexture(z.kind,z.id),r.generateMipmap(z.kind)}function w(...z){for(let y of z)y&&(r.deleteTexture(y.id),t.delete(y.id))}function v(...z){for(let y of z)y&&(r.deleteFramebuffer(y),e.delete(y))}function b(...z){for(let y of z)y&&(r.deleteRenderbuffer(y),n.delete(y))}function k(z,y){let L=r.createBuffer();return a.add(L),r.bindBuffer(z,L),r.bufferData(z,y,r.STATIC_DRAW),L}return{gl:r,programs:o,program:f,texture:p,frame:h,store:d,pass:m,mips:M,free:w,drop:v,shed:b,buffer:k,empty:i,textures:t,dispose(){for(let z of o)r.deleteProgram(z.id);for(let z of t)r.deleteTexture(z);for(let z of e)r.deleteFramebuffer(z);for(let z of a)r.deleteBuffer(z);for(let z of n)r.deleteRenderbuffer(z);r.deleteVertexArray(i)}}}function In(r){let{gl:o}=r,t=`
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
}`,e=(n,s)=>r.program(qe,t,"#define RADIX "+n+`
`+(s?`#define DUAL
`:"")),a=[e(4,!0),e(4,!1),e(2,!1)];return(n,s,i,c,f)=>{let u=n[0].t.length>1;for(let p of[!1,!0])for(let h=1;h<i;){let d=i/h>=4,m=d?a[u?0:1]:a[2],M=1-s,w=n[s].t;r.pass(m,n[M].frame,i*c,i,{a:w[0],b:w[1],N:i,P:h,down:p,turn:f}),h*=d?4:2,s=M}return s}}var Un=[56,360],La=`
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
}`;function Gn(r){let{gl:o}=r,t=r.program(qe,La),e=[],a=[],n=0;function s(u){for(let h of e)r.free(...h);for(let h of a)r.drop(...h);n=u;let p={wrap:o.CLAMP_TO_EDGE,mips:!0,aniso:8};e=[0,1].map(()=>Un.map(()=>r.texture(o.TEXTURE_2D,o.RGBA16F,u,u,0,p))),a=e.map(h=>h.map(d=>r.frame([[d]])));for(let h of a)for(let d of h)o.bindFramebuffer(o.FRAMEBUFFER,d),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT)}let i=[0,0],c=[0,0],f=0;return{get near(){return e[i[0]][0]},get wide(){return e[i[1]][1]},run(u,p,h,d){if(u!==n&&(s(u),i[0]=i[1]=c[0]=c[1]=0),!(p<=0)){f^=1;for(let m=0;m<2;m++){if(c[m]+=p,m&&f&&c[m]<.12)continue;let M=1-i[m];r.pass(t,a[M][m],u,u,{...d,past:e[i[m]][m],centre:[0,-4.97],time:h,set:[d.limit,c[m],d.windSpeed,d.amount],scale:[Un[m],d.rise,d.life]}),r.mips(e[M][m]),i[m]=M,c[m]=0}}}}}var Me=256,At=[250,41,5.3],Xt=2*Math.PI,Ht=9.81,On=Xt/600,Qr=[0,31*Xt/At[0],84*Xt/At[1],1e9],Zr=[31,24],Pa=`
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
}`,qa=Pa+`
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
}`,Na=`
uniform sampler2D a,b;uniform int layer;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
void main(){
ivec2 p=ivec2(gl_FragCoord.xy)+ivec2(layer*${Me},0);vec4 u=texelFetch(a,p,0);
o0=vec4(u.y,u.x,u.z,u.w);o1=texelFetch(b,p,0);
}`,Zo=(r,o,t)=>{let e=Math.max(0,Math.min(1,(t-r)/(o-r)));return e*e*(3-2*e)},jn=r=>.28-.032*Zo(.34,.62,r)+.03*Zo(.62,.95,r)+.35*Math.max(0,.34-r);function Wn(r,o){let{gl:t}=r,e=90211,a=()=>(e=Math.imul(e,1664525)+1013904223>>>0,(e+.5)/4294967296),n=new Float32Array(Me*Me*3*4);for(let g=0;g<3;g++)for(let B=0;B<Me;B++)for(let U=0;U<Me;U++){let re=4*(B*Me*3+g*Me+U),Q=Math.sqrt(-2*Math.log(a())),se=Xt*a(),J=U<Me/2?U:U-Me,E=B<Me/2?B:B-Me,ue=Math.hypot(J,E)*Xt/At[g];n[re]=Q*Math.cos(se),n[re+1]=Q*Math.sin(se),n[re+2]=Math.max(1,Math.round(Math.sqrt(Ht*ue*(1+(ue/367)**2))/On))*On}let s=t.NEAREST,i=r.texture(t.TEXTURE_2D,t.RGBA32F,Me*3,Me,0,{filter:s});t.texSubImage2D(t.TEXTURE_2D,0,0,0,Me*3,Me,t.RGBA,t.FLOAT,n);let c=[0,1].map(()=>{let g=[0,1].map(()=>r.texture(t.TEXTURE_2D,t.RGBA32F,Me*3,Me,0,{filter:s}));return{t:g,frame:r.frame(g.map(B=>[B]))}}),f={wrap:t.REPEAT,mips:!0,aniso:8},u=[0,1].map(()=>r.texture(t.TEXTURE_2D_ARRAY,t.RGBA16F,Me,Me,3,f)),p=r.texture(t.TEXTURE_2D_ARRAY,t.RGBA16F,Me,Me,3,f),h=u.map(g=>[0,1,2].map(B=>r.frame([[g,B],[p,B]])));for(let g of h)for(let B of g)t.bindFramebuffer(t.FRAMEBUFFER,B),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT);let d=r.program(qe,qa),m=r.program(qe,Na),M=Gn(r),w=0,v,b={},k=[],z=new Float32Array(16),y=0,L=.1;function P(g){if(v&&Object.keys(g).every(R=>v[R]===g[R]))return;v={...g};let B=Math.max(.5,g.wind),U=Math.max(.1,g.fetch)*1e3,re=Math.max(22*Math.cbrt(Ht*Ht/(B*U)),.855*Ht/B),Q=re**2/Ht;y=Math.min(.0016*B*Math.sqrt(U/Ht),.21*B*B/Ht)*g.height;let se=R=>.00405/R**3*Math.exp(-1.25*(Q/R)**2)*3.3**Math.exp(-.5*((Math.sqrt(R/Q)-1)/(R<Q?.07:.09))**2),J=0;for(let R=0;R<400;R++){let Z=.3*Q*Math.exp(R*.025),ne=Z*.025;J+=se(Z)*ne}L=Math.max(.02,Math.sqrt((y/4)**2+(g.swell/4)**2));let E=(y/4)**2/J,ue=Xt/g.swellLength,C=Math.PI/180,ie=Math.sin(g.direction*C),fe=-Math.cos(g.direction*C),ve=Math.sin(g.swellFrom*C),pe=-Math.cos(g.swellFrom*C);b={windSea:[Q,E,g.ripples,g.chop],blow:[ie,fe,ve,pe],swell:[ue,(g.swell/4)**2,.022+.12*ue,.02+.16*ue]};let De=0;for(let R=15;R>=0;R--){let Z=.25*2**R;for(let ne=11;ne>=0;ne--){let S=Z*2**((ne+.5)/12),H=S*Math.LN2/12;De+=se(S)*E*(1+(g.ripples-1)*Zo(2,12,S))*Math.exp(-S*S/9e4)*S*S*H}z[R]=De}let Be=(R,Z)=>{let ne=Math.hypot(R,Z),S=Math.sqrt(ne/Q),H=se(ne)*E*(1+(g.ripples-1)*Zo(2,12,ne)),le=Math.max(.62,S<.95?2.61*Math.max(S,.56)**1.3:S<1.6?2.28*S**-1.3:10**(-.4+.8393*Math.exp(-.567*Math.log(S*S)))),O=1/Math.cosh(le*Math.acos(Math.max(-1,Math.min(1,(R*ie+Z*fe)/ne)))),ee=R*ve+Z*pe-ue,ae=-R*pe+Z*ve,[,G,_,I]=b.swell;return H*le*.5*O*O/ne+G*Math.exp(-.5*(ee*ee/(_*_)+ae*ae/(I*I)))/(Xt*_*I)};k=Zr.map((R,Z)=>{let ne=[],S=Xt/At[Z];for(let O=-R;O<=R;O++)for(let ee=-R;ee<=R;ee++){let ae=ee*S,G=O*S,_=Math.hypot(ae,G);if(_<=Qr[Z]||_>Qr[Z+1]||_<1e-5)continue;let I=4*((O+Me)%Me*Me*3+Z*Me+(ee+Me)%Me),he=Math.sqrt(Be(ae,G)*.25)*S*2;he>1e-4&&ne.push([ee,O,n[I+2],he*n[I],he*n[I+1]])}let H=[];ne.forEach((O,ee)=>{(!ee||ne[ee-1][1]!==O[1])&&H.push(ee)}),H.push(ne.length);let le=O=>Float64Array.from(ne,O);return{n:ne.length,rows:Int32Array.from(H),at:Int32Array.from(ne,O=>O[0]+R),row:Int32Array.from(ne,O=>O[1]),w:le(O=>O[2]),a:le(O=>O[3]),b:le(O=>O[4]),l:le(O=>1/Math.hypot(O[0],O[1])),nl:le(O=>O[0]/Math.hypot(O[0],O[1]))}})}let W=new Float64Array(64),q=new Float64Array(64),D=new Float64Array(64),A=new Float64Array(64),F=Zr.map(g=>new Float64Array(2*(2*g+1)**2));function N(g,B,U){let re=0,Q=0,se=0;for(let J=0;J<2;J++){let E=k[J],ue=Zr[J],C=Xt/At[J],ie=F[J];for(let R=0;R<=2*ue;R++){let Z=(R-ue)*C*g,ne=(R-ue)*C*B;W[R]=Math.cos(Z),q[R]=Math.sin(Z),D[R]=Math.cos(ne),A[R]=Math.sin(ne)}let{rows:fe,at:ve,row:pe,l:De,nl:Be}=E;for(let R=0;R<fe.length-1;R++){let Z=0,ne=0,S=0,H=0,le=0,O=0;for(let _=fe[R],I=fe[R+1];_<I;_++){let he=ve[_],te=ie[2*_],xe=ie[2*_+1],we=te*W[he]-xe*q[he],Ve=te*q[he]+xe*W[he];Z+=we,ne+=Ve,S+=we*Be[_],H+=Ve*Be[_],le+=we*De[_],O+=Ve*De[_]}let ee=pe[fe[R]],ae=D[ee+ue],G=A[ee+ue];re+=Z*ae-ne*G,Q-=S*G+H*ae,se-=ee*(le*G+O*ae)}}U.x=g+Q*v.chop,U.y=re,U.z=B+se*v.chop}return{tiles:At,lost:z,slope:p,probe:N,tune:P,get shape(){return u[w]},get height(){return y},get windTo(){return b.blow},get peak(){return b.windSea[0]},foam:M,get surf(){return .8*Math.sqrt(Ht/b.windSea[0])},get limit(){return jn(v.whitecaps)},get rise(){return L},run(g,B,U,re=1024){let Q=g%600;for(let J=0;J<2;J++){let E=k[J],ue=F[J];for(let C=0;C<E.n;C++){let ie=E.w[C]*Q,fe=Math.cos(ie),ve=Math.sin(ie);ue[2*C]=E.a[C]*fe+E.b[C]*ve,ue[2*C+1]=E.b[C]*fe-E.a[C]*ve}}r.pass(d,c[0].frame,Me*3,Me,{...b,seeds:i,time:Q,tiles:At,edges:Qr});let se=o(c,0,Me,3,1);w=1-w;for(let J=0;J<3;J++)r.pass(m,h[w][J],Me,Me,{a:c[se].t[0],b:c[se].t[1],layer:J});if(r.mips(u[w]),r.mips(p),U){let[J,E]=b.blow,ue=.8*Math.sqrt(Ht/b.windSea[0]),C=v.whitecaps;M.run(re,B,g%900,{slope:p,shape:u[w],laceMap:U,tiles:At,go:[J*ue,E*ue,J,E],limit:jn(C),amount:C,windSpeed:v.wind,rise:L,life:4+8*Zo(6,18,v.wind)})}}}}var zo=[0,-7.6,20],so=`
uniform vec4 raft[5];
uniform vec4 lean[5];
float hull(int j,vec2 p,out float r){
vec2 d=p-raft[j].xz;r=length(d);
float y=raft[j].y-dot(lean[j].xz,d)/lean[j].y,q=r-.68;
return y+.050-(r<.66?.155:sqrt(max(0.,.0625-q*q)));
}`,Da=so+`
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
}`,Ca=`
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
}`,Ba="uniform sampler2D a,b;out vec4 o;void main(){ivec2 c=ivec2(gl_FragCoord.xy);vec4 f=texelFetch(a,c,0),x=texelFetch(b,c,0);o=vec4(f.x,f.zw,x.y);}";function Hn(r,o,t){let{gl:e}=r,a={filter:e.NEAREST},n=[0,1].map(()=>{let v=[r.texture(e.TEXTURE_2D,e.RGBA32F,t,t,0,a)];return{t:v,frame:r.frame([[v[0]]])}}),s=[0,1].map(()=>r.texture(e.TEXTURE_2D,e.RGBA16F,t,t)),i=[0,1].map(v=>[0,1].map(b=>r.frame([[n[v].t[0]],[s[b]]]))),c=r.texture(e.TEXTURE_2D,e.RGBA16F,t,t,0,{mips:!0,aniso:8}),f=r.frame([[c]]),u=r.program(qe,Da),p=r.program(qe,Ca),h=r.program(qe,Ba),d=0,m=0,M=!0,w=new Float32Array(4);return{map:c,get busy(){return s[m]},reset(){M=!0},splash(v,b,k,z){w.set([v,b,k,z])},run(v,b,k,z,y,L){if(y<=0&&!M)return;let P=d,W=1-d,q=1-m,[D,A]=v.windTo;r.pass(u,i[W][q],t,t,{field:n[P].t[0],aux:s[m],shape:v.shape,tiles:At,window:zo,raft:b,lean:k,slap:z,tap:w,dt:y,first:+M,breeze:L,drive:1.6/(1+1.1*v.height),wind:[D,A]}),w.fill(0),m=q;let F=o(n,W,t,1,-1);r.pass(p,n[1-F].frame,t,t,{a:n[F].t[0],dt:y,size:zo[2]}),d=o(n,1-F,t,1,1),r.pass(h,f,t,t,{a:n[d].t[0],b:s[m]}),r.mips(c),M=!1}}}var _r=`
uniform sampler2D air;uniform sampler3D matter;
uniform vec3 lamp,lampColor,zenith;uniform vec2 wind;
uniform float cover,towers,cirrus,mist,time,aurora,dim,base,curtain,direct,clock;uniform int count;
const float R=6360.;
vec3 clear(vec3 d){return texture(air,vec2(atan(d.x,-d.z)*.15915494+.5,sqrt(max(d.y,0.)))).rgb;}
vec4 M(vec3 p,float lod){return textureLod(matter,p,lod);}
float grey(vec3 c){return dot(c,vec3(.3,.5,.2));}
`,Lr=`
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
`;var Jo=96,Xn=144,Pr=12,Jr=`
const int GN=${Jo},GM=${Xn},GT=${Pr};const float GH=${(8/Jo).toFixed(6)};const vec2 GS=vec2(${Jo*Pr}.);
vec4 F(sampler2D s,ivec3 c){c=clamp(c,ivec3(0),ivec3(GN-1,GN-1,GM-1));return texelFetch(s,c.xy+GN*ivec2(c.z%GT,c.z/GT),0);}
vec4 S(sampler2D s,vec3 p){
p=clamp(p,vec3(0.),vec3(float(GN-1),float(GN-1),float(GM)-1.001));float k=floor(p.z);int i=int(k);
vec2 a=(p.xy+.5+float(GN)*vec2(i%GT,i/GT))/GS;i++;vec2 b=(p.xy+.5+float(GN)*vec2(i%GT,i/GT))/GS;
return mix(textureLod(s,a,0.),textureLod(s,b,0.),p.z-k);
}
`,io=Jr+`
uniform sampler2D u,v,w,p,d;uniform float dt,tt,gust;
#define CELL ivec3 c=ivec3(ivec2(gl_FragCoord.xy)%GN,0);{ivec2 t=ivec2(gl_FragCoord.xy)/GN;c.z=t.y*GT+t.x;}
vec3 place(ivec3 c){return (vec3(c)+.5)*GH-vec3(4.,4.,0.);}
float core(float k){return .80+.55*k;}
vec3 storm(vec3 q){
float r=length(q.xy)+1e-4,k=q.z/12.,X=r/core(k),t=2.*X/(1.+X*X)*(1.-.55*exp(-q.z/.25));
float up=1.05*(1.5*exp(-(X-1.05)*(X-1.05)/.30)-.45*exp(-X*X/.20))*(1.-exp(-q.z/.8)),in_=-.55*exp(-q.z/.45)*X/(1.+.35*X*X)*min(1.,X*2.);
return vec3(in_*q.x-t*q.y,in_*q.y+t*q.x,0.)/r+vec3(0.,0.,up);
}
`,Va=io+`layout(location=0) out vec4 o;layout(location=1) out vec4 o1;
void main(){CELL vec3 q=place(c);float k=q.z/12.,C=core(k);
vec3 n=fract(sin(vec3(dot(vec3(c),vec3(12.99,78.23,37.72)),dot(vec3(c),vec3(39.35,11.14,83.16)),dot(vec3(c),vec3(73.16,52.24,9.15))))*43758.5453)-.5;
o=vec4(storm(q)+n*.12,0.);o1=vec4(-2./(1.+dot(q.xy,q.xy)/(C*C)));}`,Ia=io+"out vec4 o;void main(){CELL vec4 a=F(u,c);o=S(u,vec3(c)-a.xyz*dt/GH);}",Ua=io+`out vec4 o;void main(){CELL vec4 a=F(u,c);vec3 q=clamp(vec3(c)-a.xyz*dt/GH,vec3(0.),vec3(GN-1,GN-1,GM-1));vec4 lo=vec4(9.),hi=vec4(-9.);
ivec3 b=ivec3(q);for(int i=0;i<8;i++){vec4 e=F(u,b+ivec3(i&1,(i>>1)&1,i>>2));lo=min(lo,e);hi=max(hi,e);}
o=clamp(F(v,c)+.5*(a-S(v,vec3(c)+a.xyz*dt/GH)),lo,hi);}`,Ga=io+`out vec4 o;void main(){CELL
vec3 a=F(v,c+ivec3(1,0,0)).xyz-F(v,c-ivec3(1,0,0)).xyz,b=F(v,c+ivec3(0,1,0)).xyz-F(v,c-ivec3(0,1,0)).xyz,e=F(v,c+ivec3(0,0,1)).xyz-F(v,c-ivec3(0,0,1)).xyz;
vec3 r=vec3(b.z-e.y,e.x-a.z,a.y-b.x)/(2.*GH);o=vec4(r,length(r));}`,Oa=io+`out vec4 o;void main(){CELL vec4 a=F(v,c),r=F(w,c);vec3 q=place(c);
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
a.w=clamp(a.w*(1.-dt*.22),0.,2.);o=clamp(a,vec4(-5.),vec4(5.));}`,ja=io+`out vec4 o;void main(){CELL float under=c.z>0?F(v,c-ivec3(0,0,1)).z:-F(v,c).z;
o=vec4((F(v,c+ivec3(1,0,0)).x-F(v,c-ivec3(1,0,0)).x+F(v,c+ivec3(0,1,0)).y-F(v,c-ivec3(0,1,0)).y+F(v,c+ivec3(0,0,1)).z-under)*.5*GH/dt);}`,Wa=io+`out vec4 o;void main(){CELL if(c.x==0||c.y==0||c.x==GN-1||c.y==GN-1){o=F(p,c);return;}
o=vec4((F(p,c+ivec3(1,0,0)).x+F(p,c-ivec3(1,0,0)).x+F(p,c+ivec3(0,1,0)).x+F(p,c-ivec3(0,1,0)).x+F(p,c+ivec3(0,0,1)).x+F(p,c-ivec3(0,0,1)).x-F(d,c).x)/6.);}`,Ha=io+`layout(location=0) out vec4 o;layout(location=1) out vec4 o1;void main(){CELL vec4 a=F(v,c);
a.xyz-=.5*dt/GH*vec3(F(p,c+ivec3(1,0,0)).x-F(p,c-ivec3(1,0,0)).x,F(p,c+ivec3(0,1,0)).x-F(p,c-ivec3(0,1,0)).x,F(p,c+ivec3(0,0,1)).x-F(p,c-ivec3(0,0,1)).x);
o=a;vec3 q=place(c);
float P0=0.;for(int i=0;i<8;i++)P0+=S(p,vec3(c)+vec3(i&1,(i>>1)&1,i>>2)-.5).x;
o1=vec4(P0*.125,a.w,(q.x*a.y-q.y*a.x)/max(.06,dot(q.xy,q.xy)),a.z);}`;function $n(r){let{gl:o}=r,t=Jo*Pr,e=Jo*Math.ceil(Xn/Pr),a=[Va,Ia,Ua,Ga,Oa,ja,Wa,Ha].map(D=>r.program(qe,D)),[n,s,i,c,f,u,p,h]=a,d=!1,m=0,M=0,w=0,v=6,b=[],k=[],z,y,L={};function P(){let D=F=>r.texture(o.TEXTURE_2D,F,t,e),A=o.getExtension("OES_texture_float_linear");b=[0,1,2].map(()=>D(A?o.RGBA32F:o.RGBA16F)),k=[D(o.R32F),D(o.R32F)],z=D(o.R32F),y=D(o.RGBA16F),b.forEach((F,N)=>L["v"+N]=r.frame([[F]])),k.forEach((F,N)=>L["q"+N]=r.frame([[F]])),L.d=r.frame([[z]]),d=!0}function W(){d||P();let D=r.frame([[b[0]],[k[0]]]);r.pass(n,D,t,e,{dt:.04}),r.drop(D),m=0,w=0}function q(D,A){let F={dt:D,tt:w,gust:A};w+=D,r.pass(s,L.v1,t,e,{...F,u:b[0]}),r.pass(i,L.v2,t,e,{...F,u:b[0],v:b[1]}),r.pass(c,L.v1,t,e,{...F,v:b[2]}),r.pass(f,L.v0,t,e,{...F,v:b[2],w:b[1]}),r.pass(u,L.d,t,e,{...F,v:b[0]});for(let U=0;U<14;U++)r.pass(p,L["q"+(1-m)],t,e,{p:k[m],d:z}),m=1-m;r.pass(h,L.v1b??=r.frame([[b[1]],[y]]),t,e,{...F,v:b[0],p:k[m]});let N=b[0];b[0]=b[1],b[1]=N;let g=L.v0;L.v0=L.v1,L.v1=g;let B=L.v1b;L.v1b=L.v0b,L.v0b=B,M++}return{ready:()=>a.every(D=>D.done()),get field(){return y},get time(){return w},get steps(){return M},run(D,A,F,N){d||W(),F&&(v=240);for(let g=0;(g<14||N)&&v>0;g++,v--)q(.04,A);if(D>.002){let g=Math.min(.12,Math.max(.012,D)),B=Math.ceil(g/.042);for(let U=0;U<B;U++)q(g/B,A)}}}}var Xa=r=>`#define STEPS ${r}
`+_r+Lr+Jr+`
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
}`;function Yn(r){let{gl:o}=r,t=r.program(qe,Xa(150)),e=$n(r),a=0,n=0,s,i,c=0;return{ready:()=>t.done()&&e.ready(),wind:e,get map(){return s},run(f,u,p,h,d,m,M,w,v){let b=Math.min(M?.5:1,Math.sqrt(15e5/(f*u))),k=Math.ceil(f*b),z=Math.ceil(u*b);(k!==a||z!==n)&&(s&&(r.free(s),r.drop(i)),a=k,n=z,s=r.texture(o.TEXTURE_2D,o.RGBA16F,a,n),i=r.frame([[s]]));let y=1,L=-1,P=1,W=-1,q=p.spout,D=p.mood;for(let U=0;U<p.count;U++){if(q[4*U+2]<.02)continue;let re=q[4*U+3],Q=.36*re+.1,se=p.base*1.05;for(let J=0;J<8;J++){let E=J>>2&1,ue=q[4*U]+(E?D[4*U+2]:0)+(J&1?Q:-Q),C=q[4*U+1]+(E?D[4*U+3]:0)+(J&2?Q:-Q),ie=E?se:-.02,fe=m[3]*ue+m[7]*ie+m[11]*C+m[15];if(fe<.02){y=P=-1,L=W=1;continue}let ve=(m[0]*ue+m[4]*ie+m[8]*C)/fe,pe=(m[1]*ue+m[5]*ie+m[9]*C)/fe;y=Math.min(y,ve),L=Math.max(L,ve),P=Math.min(P,pe),W=Math.max(W,pe)}}e.run(p.pace,p.gust,p.hurry,p.still),o.bindFramebuffer(o.FRAMEBUFFER,i),o.clearColor(0,0,0,1),o.clear(o.COLOR_BUFFER_BIT);let A=(U,re)=>Math.max(0,Math.min(re,Math.round((U*.5+.5)*re))),F=A(y,a),N=A(L,a),g=A(P,n),B=A(W,n);N<=F||B<=g||(o.enable(o.SCISSOR_TEST),o.scissor(F,g,N-F,B-g),r.pass(t,i,a,n,{...p,inverseView:h,lens:d,full:[a,n],skyMap:w,farMap:v,field:e.field,spun:e.time,turn:c++%64}),o.disable(o.SCISSOR_TEST))}}}var en=_r+Lr+`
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
}`,tn=(r,o,t,e,a,n,s)=>`#define STEPS ${r}
#define LIGHT ${o}
#define DETAIL ${t}
#define FINE ${e.toFixed(4)}
#define LODK ${a.toFixed(4)}
${n?`#define FUNNEL
`:""}#define CURTAIN ${s}
`,Kn=r=>tn(r?56:80,r?4:5,1,r?.105:.08,.11,!0,6)+en+`
uniform vec2 size;out vec4 o;
void main(){vec2 uv=gl_FragCoord.xy/size;float a=(uv.x-.5)*6.2831853,y=uv.y*uv.y,xz=sqrt(1.-y*y),s;
float j=.38+.24*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
o=heaven(vec3(sin(a)*xz,y,-cos(a)*xz),j,s);}`,$a=tn(128,6,3,.04,.055,!1,12)+en+`
uniform mat4 inverseView;uniform vec2 lens,full,nudge;uniform float every,turn;
layout(location=0) out vec4 o;layout(location=1) out vec4 o1;
void main(){
vec2 c=(floor(gl_FragCoord.xy)*every+nudge+.5)/full*2.-1.;vec3 d=normalize(mat3(inverseView)*vec3(c*lens,-1.));
if(d.y<-.006){o=vec4(clear(normalize(vec3(d.x,.0006,d.z))),1.);o1=vec4(0.);return;}
float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+turn*.61803399),s;
o=heaven(normalize(vec3(d.x,max(d.y,.0004),d.z)),j,s);o1=vec4(s);
}`,Ya=`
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
}`,Ka=tn(1,1,1,.05,.1,!1,1)+en+`
out vec4 o;
void main(){
vec2 p=(gl_FragCoord.xy/256.-.5)*32.;thick=mix(.80,4.2,towers)*mix(1.,.85,cover);
float od=0.,rise=max(.12,lamp.y);const int S=7;
for(int i=0;i<S;i++){float h=(float(i)+.5)/float(S)*.8,y=base+h*thick;od+=body(vec3(p.x+lamp.x/rise*y,y,p.y+lamp.z/rise*y),h,1.,0);}
o=vec4(exp(-od*thick*.8/float(S)/rise*4.2));
}`,Qa=`
uniform sampler2D a;uniform vec2 sun,size;uniform float ratio;out vec4 o;
void main(){
vec2 u=gl_FragCoord.xy/size,d=(sun-u)/28.;float s=0.,w=0.,k=1.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
for(int i=0;i<28;i++){vec2 q=u+d*(float(i)+j);float v=textureLod(a,clamp(q,vec2(.002),vec2(.998)),0.).a;s+=v*v*k;w+=k;k*=.965;}
vec2 e=(sun-u)*vec2(ratio,1.);s/=w;
o=vec4(s*exp(-dot(e,e)*1.5));
}`;function Qn(r){let{gl:o}=r,t=r.program(qe,$a),e=r.program(qe,Ya),a=r.program(qe,Ka),n=r.program(qe,Qa),s=Yn(r),i=r.texture(o.TEXTURE_2D,o.RGBA8,256,256,0,{mips:!0}),c=r.frame([[i]]),f=(q,D)=>{let A=[r.texture(o.TEXTURE_2D,o.RGBA16F,q,D),r.texture(o.TEXTURE_2D,o.R8,q,D)];return{t:A,f:r.frame(A.map(F=>[F]))}},u=0,p=0,h=0,d=0,m=0,M,w=[],v=0,b=0,k=!0,z,y,L=new Float32Array(16);function P(q){q&&(r.free(...q.t),r.drop(q.f))}function W(q,D,A){(q!==u||D!==p)&&(w.forEach(P),z&&(r.free(z),r.drop(y)),w=[f(q,D),f(q,D)],k=!0,z=r.texture(o.TEXTURE_2D,o.RGBA16F,Math.ceil(q/4),Math.ceil(D/4)),y=r.frame([[z]])),(q!==u||D!==p||A!==h)&&(P(M),h=A,d=Math.ceil(q/A),m=Math.ceil(D/A),M=f(d,m)),u=q,p=D}return{shade:i,ready:()=>t.done()&&e.done()&&a.done()&&n.done()&&s.ready(),storm:s,get sky(){return w[v].t[0]},get solid(){return w[v].t[1]},get shaft(){return z},reset(){k=!0},shadow(q){r.pass(a,c,256,256,q),r.mips(i)},rays(q,D,A,F){W(D,A,h||2),r.pass(n,y,Math.ceil(u/4),Math.ceil(p/4),{a:F,sun:q,size:[Math.ceil(u/4),Math.ceil(p/4)],ratio:u/p})},run(q,D,A,F,N,g,B,U){W(q,D,A);for(let re=0;re<U;re++){let Q=A*A,se=(b*(A===3?4:A===4?7:A===2?3:1)+(A===2?(b&2)>>1:0))%Q,J=A===2?[[0,0],[1,1],[1,0],[0,1]][b%4]:[se%A,Math.floor(se/A)],E={inverseView:N,lens:g,full:[q,D],part:[d,m],nudge:J,every:A};r.pass(t,M.f,d,m,{...F,...E,turn:b%64});let ue=1-v;r.pass(e,w[ue].f,q,D,{...E,now:M.t[0],nowS:M.t[1],past:w[v].t[0],pastS:w[v].t[1],before:L,fresh:+k}),v=ue,b++,k=!1,L.set(B)}}}}var qt=`
uniform sampler2D domeA,domeB;uniform float domeMix,domeWide;
vec4 domeAt(vec3 d,float lod){
vec2 uv=vec2(atan(d.x,-d.z)*.15915494+.5,sqrt(max(d.y,0.)/length(d)));
return mix(textureLod(domeA,uv,lod),textureLod(domeB,uv,lod),domeMix);
}
vec4 domeSoft(vec3 d,float spread){return domeAt(d,max(0.,log2(max(1e-5,spread*domeWide*.25))));}
`,Za=`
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
`,Ja=Za+`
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
}`,es=`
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
}`;function Jn(r,o){let{gl:t}=r,e=o?1024:2048,a=e/4,n=128,s=r.texture(t.TEXTURE_2D,t.RGBA16F,256,128,0),i=r.frame([[s]]);t.bindTexture(t.TEXTURE_2D,s.id),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.REPEAT);let c=r.texture(t.TEXTURE_3D,t.RGBA8,128,128,128,{wrap:t.REPEAT,mips:!0}),f=r.program(qe,es),u=r.program(qe,Ja),p=r.program(qe,Kn(o)),h=[0,1,2].map(()=>{let C=r.texture(t.TEXTURE_2D,t.RGBA16F,e,a,0,{mips:!0});return t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.REPEAT),{t:C,f:r.frame([[C]])}}),d=[0,1,2],m=-1,M=1,w=!1,v={};function b(C,ie){let fe=Math.max(-.05,C),ve=6360,pe=ve*fe,De=-pe+Math.sqrt(pe*pe-(ve*ve-6460*6460)),Be=0,R=0,Z=0;for(let S=0;S<24;S++){let H=(S+.5)/24,le=De*2*H/24,O=De*H*H,ee=Math.sqrt(ve*ve+O*O+2*ve*O*fe)-ve;if(ee<-.5)return[0,0,0];Be+=Math.exp(-Math.max(0,ee)/8)*le,R+=Math.exp(-Math.max(0,ee)/1.2)*le,Z+=Math.max(0,1-Math.abs(ee-25)/15)*le}let ne=.0044*(.95+1.6*ie);return[[.0058,65e-5],[.0135,.00188],[.0331,85e-6]].map(([S,H])=>Math.exp(-(S*Be+ne*R+H*Z)))}let k=new Float32Array(12),z=new Float32Array(12),y={sun:[0,1,0],lamp:[0,1,0],color:[1,1,1],zenith:[.1,.2,.4],night:0,direct:1};function L(C){let ie=Math.PI/180,fe=C.sun*ie,ve=C.azimuth*ie,pe=[Math.cos(fe)*Math.sin(ve),Math.sin(fe),-Math.cos(fe)*Math.cos(ve)],De=Math.max(.17,Math.min(.62,-fe*.85)),Be=[Math.cos(De)*Math.sin(ve),Math.sin(De),-Math.cos(De)*Math.cos(ve)],R=(_,I,he)=>{let te=Math.max(0,Math.min(1,(he-_)/(I-_)));return te*te*(3-2*te)},Z=R(-4,-12,C.sun),ne=C.sun>-5,S=20,H=.34*Z,le=b(ne?pe[1]:Be[1],C.mist),O=ne?S*R(-2.2,.6,C.sun):H;y.sun=pe,y.lamp=ne?pe:Be,y.night=Z,y.color=le.map((_,I)=>_*O*(ne?1:[.66,.85,1.2][I]));let ee=b(ne?pe[1]+.02:Be[1],C.mist*.5).map((_,I)=>_*(ne?S*R(-5,-.5,C.sun):H)*(ne?1:[.66,.85,1.2][I])),ae=Math.max(0,pe[1]),G=ne||Z<1?20*(.0105*Math.sqrt(ae+.004)+.0016*R(-9,3,C.sun)):0;return y.zenith=[.5*G+.0016*H+8e-4*Z,.95*G+.0034*H+.0011*Z,1.75*G+.0068*H+.0021*Z],y.direct=Math.exp(-5.2*Math.max(0,C.cover-.25)**1.25),v={lampA:pe,lampB:Be,powerA:C.sun>-19?S:0,powerB:H,mist:C.mist,lamp:y.lamp[1]<.02?[y.lamp[0],.02,y.lamp[2]]:y.lamp,lampColor:ee,zenith:y.zenith,cover:C.cover,towers:C.towers,cirrus:C.cirrus,aurora:C.aurora,dim:Z,size:[e,a],air:s,matter:c,base:1.08-.46*R(.6,.95,C.cover)*(.35+.65*C.towers)*(1-.62*Math.min(1,C.spouts||0)),curtain:C.rain*R(.3,.7,C.towers)*1.2,direct:y.direct,spout:k,mood:z,pace:0,gust:0,hurry:!1,still:!1,count:k[10]>.01?3:k[6]>.01?2:k[2]>.01?1:0},y}function P(){if(!w){for(let C=0;C<128;C++)r.pass(f,r.frame([[c,C]]),128,128,{slice:C});r.mips(c),w=!0}r.pass(u,i,256,128,v)}let W=r.texture(t.TEXTURE_2D,t.RGBA32F,1,1,0,{filter:t.NEAREST}),q=r.frame([[W]]),D=r.program(qe,"uniform sampler2D a;out vec4 o;void main(){vec3 s=vec3(0.);float w=0.;for(int i=0;i<8;i++){float v=(float(i)+.5)/8.;vec3 c=vec3(0.);for(int j=0;j<8;j++)c+=textureLod(a,vec2((float(j)+.5)/8.,v),7.).rgb;s+=c/8.*v;w+=v;}o=vec4(s/w,1.);}"),A=t.createBuffer();t.bindBuffer(t.PIXEL_PACK_BUFFER,A),t.bufferData(t.PIXEL_PACK_BUFFER,16,t.STREAM_READ),t.bindBuffer(t.PIXEL_PACK_BUFFER,null);let F=null,N=-1,g=-1,B=new Float32Array(4),U=()=>.2126*B[0]+.7152*B[1]+.0722*B[2];function re(C,ie){if(!(F&&!ie)){if(r.pass(D,q,1,1,{a:C}),ie){t.readPixels(0,0,1,1,t.RGBA,t.FLOAT,B),g=N=U();return}t.bindBuffer(t.PIXEL_PACK_BUFFER,A),t.readPixels(0,0,1,1,t.RGBA,t.FLOAT,0),t.bindBuffer(t.PIXEL_PACK_BUFFER,null),F=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0)}}function Q(C,ie){F&&t.clientWaitSync(F,0,0)!==t.TIMEOUT_EXPIRED&&(t.bindBuffer(t.PIXEL_PACK_BUFFER,A),t.getBufferSubData(t.PIXEL_PACK_BUFFER,0,B),t.bindBuffer(t.PIXEL_PACK_BUFFER,null),t.deleteSync(F),F=null,g=U()),N+=(g-N)*(1-Math.exp(-ie*C))}let se={},J=!1;function E(C){C=Math.min(C,n-m),t.enable(t.SCISSOR_TEST),t.scissor(m*e/n,0,C*e/n,a),r.pass(p,h[d[2]].f,e,a,se),t.disable(t.SCISSOR_TEST),m+=C,m>=n&&(r.mips(h[d[2]].t),re(h[d[2]].t,!1),J=!0,m=-1)}function ue(){d=[d[1],d[2],d[0]],J=!1,M=0}return{light:y,aim:L,measure:re,rest:!1,spouts:k,moods:z,get current(){return v},get level(){return N},get uniforms(){return{domeA:h[d[0]].t,domeB:h[d[1]].t,domeMix:Math.min(1,M),domeWide:e}},matter:c,warm(){P(),se={...v,time:0,clock:0,wind:[.01,.006]},m=0,E(1),m=-1},now(C,ie,fe){P(),se={...v,time:C,clock:ie,wind:fe};for(let ve=0;ve<2;ve++)m=0,E(n),ue();M=1,F&&(t.deleteSync(F),F=null),re(h[d[1]].t,!0)},run(C,ie,fe,ve,pe){let De=pe?.7:3.6;if(this.rest){Q(fe,pe?3.6:1.1);return}if(M+=fe/De,Q(fe,pe?3.6:1.1),M>=1&&J){let Be=Math.min(.2,M-1);ue(),M=Be}m<0&&!J&&(P(),se={...v,spout:k.slice(),mood:z.slice(),time:C+De*(2-Math.min(1,M)),clock:ie+De*(2-Math.min(1,M)),wind:ve},m=0),m>=0&&E(Math.max(1,Math.ceil(n*fe/(De*.85))))}}}var on=r=>r.toFixed(4),gt=`
const vec3 TILE=vec3(${At.map(on).join()});
const vec3 WIN=vec3(${zo.map(on).join()});
#define AT(p,i) vec3((p)/TILE[i]+${on(.5/Me)},float(i))
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec2 hash2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
`,rn=`
uniform sampler2DShadow shadowMap;uniform mat4 shadowMatrix;uniform float shadowOn;
float shadowAt(vec3 p,float soft){
vec4 q=shadowMatrix*vec4(p,1.);vec3 s=q.xyz*.5+.5;
vec2 e=abs(s.xy-.5);if(max(e.x,e.y)>.495||s.z>1.)return 1.;
float t=0.,a=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
for(int i=0;i<9;i++){float r=sqrt((float(i)+.5)/9.),b=a+float(i)*2.39996;t+=texture(shadowMap,vec3(s.xy+vec2(cos(b),sin(b))*r*soft,s.z-.0011));}
return mix(1.,t/9.,shadowOn);
}`,ea=`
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
}`,To=16,Mo=320,$t=26,nn=gt+so+`@v
layout(location=0) in vec2 grid;
uniform sampler2DArray shape;uniform sampler2D localMap,foamNear;uniform float hs;uniform mat4 viewProjection;uniform vec2 centre;uniform float turns[${To}];uniform float reach;
out vec3 world;out vec2 rest;
void main(){
float t=grid.x,curve=1.-exp(-t*18.),stretch=pow(t,16.);
float r=t<=0.?0.:.25*exp(3.8*t+1.98*curve+5.692103*t*stretch);
float step_=r*max((3.8+35.64*(1.-curve)+96.77*stretch)/${Mo}.,6.2832/${To*$t}.);
float a=(turns[gl_InstanceID]+grid.y)*6.28318530718/${To}.;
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
}`,Bo=`
uniform vec3 eye,lamp,lampColor,zenith,tint,absorb;uniform float depth;
`,an=`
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
`,ta=gt+so+`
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
}`,oa=gt+so+`
in vec2 from,to;in float block;out vec4 o;
void main(){
vec2 a=dFdx(from),b=dFdy(from),c=dFdx(to),d=dFdy(to);
float gain=min(14.,abs(a.x*b.y-a.y*b.x)/max(1e-9,abs(c.x*d.y-c.y*d.x))),shade=1.;
for(int j=0;j<5;j++)if(raft[j].w>.5){float r;hull(j,from,r);shade*=smoothstep(.86,.95,r);}
o=vec4(gain*shade,0.,0.,1.);
}`,sn=gt+so+qt+rn+Bo+an+`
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
}`,qr="uniform mat4 inverseView;uniform vec2 lens;out vec3 dir;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);dir=mat3(inverseView)*vec3(p*lens,-1.);gl_Position=vec4(p,1.,1.);}",ln=gt+qt+`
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
}`,ra=gt+qt+`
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
}`,na=`in vec2 st;in float fade;flat in vec3 tone;flat in vec2 trait;out vec4 o;uniform float snow;
void main(){
if(snow>.5){o=vec4(tone,smoothstep(1.,.25,length(st))*fade);return;}
float x=abs(st.x),body=1.-smoothstep(.55,1.,x),beat=.86+.14*sin(st.y*9.+trait.x),core=smoothstep(.55,.0,abs(st.x+.18));
float ends=1.-smoothstep(.55,1.,abs(st.y));
o=vec4(tone*mix(mix(.55,1.35,core)*beat,1.,trait.y),(mix((.42+.40*core)*body,.34*exp(-3.*x*x)*(1.-x*x),trait.y))*ends*fade);
}`,aa=`uniform sampler2D a;uniform vec2 texel;uniform float first;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy*texel;vec2 t=texel*.5;vec3 s=vec3(0.);float w=0.;
for(int i=0;i<4;i++){vec3 c=textureLod(a,u+t*vec2(i&1?1.:-1.,i>1?1.:-1.),0.).rgb;float k=first>.5?1./(1.+max(c.r,max(c.g,c.b))*.12):1.;s+=c*k;w+=k;}
o=vec4(s/w,1.);}`.replaceAll("i&1?","(i&1)==1?"),sa=`uniform sampler2D a;uniform vec2 texel;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy*texel;vec3 s=vec3(0.);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=textureLod(a,u+vec2(x,y)*texel*1.1,0.).rgb*float((2-abs(x))*(2-abs(y)));
o=vec4(s/16.,1.);}`,ia=`uniform sampler2D a,b,rays;uniform vec3 rayColor;uniform float exposure;uniform vec2 size;uniform vec4 warm;out vec4 o;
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
o=vec4(c+(d-.5)/255.,1.);}`;var la=gt+qt+Bo+`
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
}`;var ca=[[.34,0,1],[.21,17.3,.66]],or=24,Eo=64,Vo=24,cn=5,un=cn*2,er=10,tr=10,fn=16,Io=(Vo+1)*(un+1),mn=Io+(er+1)*(tr+1);function fa(){let r=[],o=(t,e,a)=>{for(let n=0;n<a;n++)for(let s=0;s<e;s++){let i=t+n*(e+1)+s,c=i+e+1;r.push(i,i+1,c,c,i+1,c+1)}};o(0,Vo,un),o(Io,er,tr);for(let t=0;t<=fn;t++){let e=mn+t*4;r.push(e,e+1,e+2,e+2,e+1,e+3)}return new Uint16Array(r)}var ma=gt+so+Bo+an+`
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
int W=far>0?${Eo}:${or};
vec2 t=floor(eye.xz/cell.x+cell.y)+vec2(gl_InstanceID%W-W/2,gl_InstanceID/W-W/2);
float ph=hash(t+3.7),pace=1.15+.5*ph,k=time*pace+ph*9.,n=floor(k),T=fract(k)/pace;
float c0=hash(t+n*8.3),end=fract(k);bool bubble=c0>BUBBLE;
if((T>.52&&(!bubble||far>0||end>.93))||hash(t+n*3.1)>rain*1.1)return;
vec4 way=dropWay(c0);
vec2 h=hash2(t+n*7.13),p=(t+.2+.6*h-cell.y)*cell.x;
float r=length(p-eye.xz),edge=float(${or})*.5*cell.x-cell.x;
if(far>0?(r<edge||r>float(${Eo/2})*cell.x):r>=edge)return;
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
vec2 c=Q[gl_VertexID];aux=vec3(c.x,c.y*.5+.5,0.);S*=.8+.2*way.y;kind=vec3(3.,a*91.+b,T);fade*=1.-smoothstep(float(${Eo/2})*cell.x*.6,float(${Eo/2})*cell.x,r);
float tall=max(T<.17?sin(3.1416*pow(T/.17,.62))*way.x:0.,b>.58&&way.w>.05&&T>.11?1.5*max(0.,1.-(T-.27)*(T-.27)*39.):0.);if(skin||tall<.05)return;
pos=at+side*c.x*S*2.1+vec3(0.,1.,0.)*(aux.y*S*2.3*tall-.004)+wind*aux.y*S;gl_Position=viewProjection*vec4(pos,1.);return;
}
int v=gl_VertexID;
if(v<${Io}){
float x=T/crownLife(S);if(skin||x>1.)return;
int s=v%${Vo+1},row=v/${Vo+1};bool inner=row>${cn};
float u=float(inner?${un}-row:row)/${cn}.,id=mod(float(s),${Vo}.);
float ang=(id+.7*hash(vec2(id,a*57.)))*6.2831853/${Vo}.,rag=hash(vec2(id*3.1,b*83.));
float broad=fract(c0*53.1)<.45?2.:1.,phase=1.-abs(1.-mod(id/broad,2.)),finger=mix(1.,.35,phase);
vec3 out_=vec3(cos(ang),0.,sin(ang));
float R=crownRing(S,x,way),H=way.x*S*2.1*sin(3.1416*pow(x,.55))*(.44+.52*rag*rag*finger+.20*finger)*max(.10,1.+1.3*dot(out_.xz,tilt)+.4*dot(out_,wind));
float f=1.-u,flare=R*(.10+(.35+.7*rag*finger)*x),skirt=inner?-min(.55*R,.7*S):.95*S,thin=S*.035*(1.-u*.6);
float away=R+skirt*f*f*f*f+flare*u*u+(inner?-thin:thin),dr=-4.*skirt*f*f*f+2.*flare*u,dz=1.6*H*pow(u,.6);
vec3 o=out_*away;o.y=H*pow(u,1.6)+dot(g,o.xz)+wind.y;o+=wind*S*u*u*x;
nor=(inner?-1.:1.)*(out_*dz-vec3(0.,dr,0.));nor=normalize(nor)-vec3(g.x,0.,g.y)*f;
aux=vec3(float(s)/broad+2.*floor(a*31.),u,pow(u,1.6));turn=out_.xz*(inner?-1.:1.);kind=vec3(0.,x,b);put(at+o,f);return;
}
v-=${Io};
vec2 jump=jetTime(S,T,b,way);float x=jump.x,jet=S*(2.+2.6*b)*way.w;
vec3 bend=vec3(hash(vec2(a,1.))-.5,0.,hash(vec2(a,2.))-.5)*S*(1.2+2.*fract(c0*71.))+wind*S-vec3(tilt.x,0.,tilt.y)*S;
if(v<${mn-Io}){
int s=v%${er+1},row=v/${er+1};float ang=float(s)*6.2831853/${er}.;vec3 out_=vec3(cos(ang),0.,sin(ang));
if(bubble&&!skin&&T>.10){
float R=S*(.55+.75*fract(c0*17.9))*smoothstep(.10,.16,T)*(1.+.02*sin(T*40.+a*9.)),q=float(row)/${tr}.*1.5708;
vec3 o=out_*R*cos(q);o.y=R*.86*sin(q)-R*.06+dot(g,o.xz);o.xz+=blow.xy*(T-.1)*.03*windSpeed*.2;
nor=vec3(out_.x*cos(q),sin(q)*1.1,out_.z*cos(q));aux=vec3(0.,1.,sin(q));turn=out_.xz;kind=vec3(4.,end,b);put(at+o,.3*cos(q));return;
}
if(skin||jump.y<.5||x<0.||x>1.)return;
float u=min(1.,float(row)/${tr-3}.),top=max(0.,float(row-${tr-3}))*.5236,f=1.-u,H=jet*4.*x*(1.-x);
float neck=S*(.062+.10*smoothstep(.55,1.,u)+.034*sin(u*9.*max(1.,way.w)+a*20.+T*26.)*u)*(1.-.35*x)/sqrt(max(1.,way.w)),h_=min(H*.45,neck),w=1.1*S*min(1.,H/(S*1.2));
float away=w*f*f*f*f+neck*cos(top),dr=-4.*w*f*f*f,dz=1.7*(H-h_)*pow(u,.7);
vec3 o=out_*away;o.y=(H-h_)*pow(u,1.7)+h_*sin(top)+dot(g,o.xz)*f;o+=bend*u*u;o.xz+=vec2(sin(u*7.+a*31.+T*19.),cos(u*5.6+b*29.-T*23.))*S*.13*u*max(1.,way.w);
nor=top>0.?out_*cos(top)+vec3(0.,sin(top),0.):normalize(out_*dz-vec3(0.,dr,0.)+vec3(0.,1e-5,0.))-vec3(g.x,0.,g.y)*f*f;aux=vec3(0.,u,pow(u,1.7));turn=out_.xz;kind=vec3(1.,x,b);put(at+o,f);return;
}
v-=${mn-Io};
int i=v/4;vec2 c=vec2(v%2,(v%4)/2)*2.-1.;float f=float(i);vec3 q;float size;
if(i==${fn}){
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
float ang=(f+z.y)*6.2831853/${fn}.,born=skin?0.:.018+.05*z.z,x=T-born;if(x<0.)return;
vec3 out_=vec3(cos(ang),0.,sin(ang));float V=sqrt(S*20.);
vec3 speed=(out_*(.30+.65*z.z)*way.y*(1.+way.z*.2)+vec3(tilt.x,0.,tilt.y)*.55)*V*(skin?1.5:1.)+vec3(0.,V*(.50+1.25*z.x*z.x+.35*z.y)*mix(.62,1.,min(1.,way.x)),0.)+wind*V*.8;
q=at+out_*S*way.y*(skin?.1:.7)+vec3(0.,skin?0.:S*.9*way.x,0.)+speed*x-vec3(0.,4.905*x*x,0.);if(q.y<y-.004)return;
size=S*(.050+.11*z.y*z.y);}
}
float least=.0011*r,thin=min(1.,size/least);size=max(size,least);fade*=thin;
aux=vec3(c,0.);kind=vec3(2.,a+f,b);pos=q+side*c.x*size+up*c.y*size;gl_Position=viewProjection*vec4(pos,1.);
}`,ua=gt+qt+Bo+`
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
}`;var da=.62/255,os=`
layout(location=0) in vec3 position;layout(location=1) in vec3 normal;layout(location=2) in vec2 uv;layout(location=3) in vec3 color;layout(location=4) in vec4 aux;
uniform mat4 viewProjection,model;uniform float level,flip,limb;
out vec3 n,wp,rgb;out vec2 st;out vec4 ax;
void main(){
float a=aux.x*limb,c=cos(a),s=sin(a);mat3 arm=mat3(1.,0.,0.,0.,c,s,0.,-s,c);vec3 hinge=vec3(0.,-1.91,.37);wp=(model*vec4(arm*(position-hinge)+hinge,1.)).xyz;n=mat3(model)*arm*normal;st=uv;rgb=color;ax=aux;
vec3 p=wp;if(flip>.5)p.y=2.*level-p.y;
gl_Position=viewProjection*vec4(p,1.);
}`,rs=gt+qt+rn+`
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
vec3 l=rgb*(ambient(vec3(0.,.7,0.))*.42+sunL*.22*open+fire(V)*.4);o=vec4(l,alpha);return;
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
}`,ns="layout(location=0) in vec3 position;layout(location=4) in vec4 aux;uniform float limb;uniform mat4 viewProjection,model;void main(){float a=aux.x*limb,c=cos(a),s=sin(a);vec3 h=vec3(0.,-1.91,.37);gl_Position=viewProjection*model*vec4(mat3(1.,0.,0.,0.,c,s,0.,-s,c)*(position-h)+h,1.);}";function as(r,o){let t=r.attributes.position.array,e=r.index.array,a=new Map,n=new Uint32Array(t.length/3);for(let i=0;i<n.length;i++){let c=(Math.round(t[3*i]/o)+2048)*16777216+(Math.round(t[3*i+1]/o)+2048)*4096+Math.round(t[3*i+2]/o)+2048,f=a.get(c);f===void 0?(a.set(c,i),n[i]=i):n[i]=f}let s=[];for(let i=0;i<e.length;i+=3){let c=n[e[i]],f=n[e[i+1]],u=n[e[i+2]];c!==f&&f!==u&&c!==u&&s.push(c,f,u)}return new Uint32Array(s)}function pa(r){let o=document.createElement("canvas"),t=o.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!t)throw Error("Open Sea requires WebGL 2");let e=t;if(!e.getExtension("EXT_color_buffer_float"))throw Error("Open Sea requires float targets");e.getExtension("KHR_parallel_shader_compile");let a=Vn(e),n=In(a),s=Wn(a,n),i=Hn(a,n,r?128:256),c=Jn(a,r),f={water:a.program(nn.replace(/@\w/g,""),sn.replace(/@\w/g,""),`#define SHALLOW .25
#define REEF 1.
#define BED(q) depth
`),model:a.program(os,rs),shadow:a.program(ns,"void main(){}"),sky:a.program(qr,ln.replace(/@\w/g,"")),fall:a.program(ra,na),splash:a.program(ma,ua),air:a.program(qr,la),caustic:a.program(ta,oa),lace:a.program(qe,ea),down:a.program(qe,aa),up:a.program(qe,sa),finish:a.program(qe,ia)},u=a.programs.slice(),p=r?null:Qn(a),h=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0);e.flush();let d=()=>(h&&e.getSyncParameter(h,e.SYNC_STATUS)===e.SIGNALED&&(e.deleteSync(h),h=null),!h),m={render:{calls:0,triangles:0},memory:{geometries:0,get textures(){return a.textures.size+Q.size}}},M=a.texture(e.TEXTURE_2D,e.RGBA8,512,512,0,{wrap:e.REPEAT,mips:!0,aniso:8}),w=[0,0,0],v=[0,0,0,0],b=!1,k=0,z=!1,y=r?1024:2048,L=a.texture(e.TEXTURE_2D,e.DEPTH_COMPONENT24,y,y);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_COMPARE_FUNC,e.LEQUAL);let P=a.frame([],L),W=r?512:1024,q=r?176:300,D=a.texture(e.TEXTURE_2D,e.RGBA16F,W,W,0,{mips:!0}),A=a.frame([[D]]),F=new Float32Array((Mo+1)*($t+1)*2),N=new Uint32Array(Mo*$t*6);for(let G=0,_=0,I=0;G<=Mo;G++)for(let he=0;he<=$t;he++)if(F[_++]=G/Mo,F[_++]=he/$t,G<Mo&&he<$t){let te=G*($t+1)+he,xe=te+$t+1;N.set([te,xe,te+1,te+1,xe,xe+1],I),I+=6}let g=e.createVertexArray();e.bindVertexArray(g),a.buffer(e.ARRAY_BUFFER,F),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),a.buffer(e.ELEMENT_ARRAY_BUFFER,N),e.bindVertexArray(null);let B=e.createVertexArray(),U=fa();e.bindVertexArray(B),a.buffer(e.ELEMENT_ARRAY_BUFFER,U),e.bindVertexArray(null);let re=new Map,Q=new Map;function se(G){let _=re.get(G);if(_)return _;let I=[],he=[],te=Ne=>{let Ie=e.createVertexArray();return he.push(Ie),e.bindVertexArray(Ie),{vao:Ie,attach(){if(["position","normal","uv","color","aux"].forEach((Le,He)=>{let Ue=G.getAttribute(Le);Ue&&(e.bindBuffer(e.ARRAY_BUFFER,xe.get(Le)),e.enableVertexAttribArray(He),e.vertexAttribPointer(He,Ue.itemSize,e.FLOAT,!1,0,0))}),Ne){let Le=e.createBuffer();I.push(Le),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,Le),e.bufferData(e.ELEMENT_ARRAY_BUFFER,Ne,e.STATIC_DRAW)}return Ie}}},xe=new Map;e.bindVertexArray(null);for(let Ne of["position","normal","uv","color","aux"]){let Ie=G.getAttribute(Ne);if(!Ie)continue;let Le=e.createBuffer();I.push(Le),xe.set(Ne,Le),e.bindBuffer(e.ARRAY_BUFFER,Le),e.bufferData(e.ARRAY_BUFFER,Ie.array,e.STATIC_DRAW)}let we=G.index?.array;if(_={vao:te(we).attach(),count:we?we.length:G.attributes.position.count,type:we instanceof Uint16Array?e.UNSIGNED_SHORT:e.UNSIGNED_INT,release(){G.removeEventListener("dispose",_.release);for(let Ne of I)e.deleteBuffer(Ne);for(let Ne of he)e.deleteVertexArray(Ne);re.delete(G),m.memory.geometries--}},we&&we.length>6e3){let Ne=as(G,G.userData.cell??.05);_.low={vao:te(Ne).attach(),count:Ne.length}}return G.addEventListener("dispose",_.release),re.set(G,_),m.memory.geometries++,e.bindVertexArray(null),_}function J(G){let _=Q.get(G);return _||(_=e.createTexture(),Q.set(G,_),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,_),e.texImage2D(e.TEXTURE_2D,0,e.SRGB8_ALPHA8,e.RGBA,e.UNSIGNED_BYTE,G.image),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.generateMipmap(e.TEXTURE_2D)),{id:_,kind:e.TEXTURE_2D}}let E;function ue(G,_){if(E&&E.w===G&&E.h===_)return;E&&(a.free(E.scene,E.mirror,...E.bloom.map(de=>de.t)),a.drop(E.ms,E.sceneF,E.mirrorF,...E.bloom.map(de=>de.f)),a.shed(E.color,E.depth,E.mirrorD)),o.width=G,o.height=_;let I=e.getInternalformatParameter(e.RENDERBUFFER,e.RGBA16F,e.SAMPLES)[0]||0,he=Math.min(r||G*_>45e5?2:4,I),te=a.store(he,e.RGBA16F,G,_),xe=a.store(he,e.DEPTH_COMPONENT24,G,_),we=a.frame([[M]]);e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,null,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,te),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,xe);let Ve=a.texture(e.TEXTURE_2D,e.RGBA16F,G,_),Ne=r?.34:.5,Ie=Math.max(1,Math.round(G*Ne)),Le=Math.max(1,Math.round(_*Ne)),He=a.texture(e.TEXTURE_2D,e.RGBA16F,Ie,Le,0,{mips:!0}),Ue=a.frame([[He]]),me=a.store(0,e.DEPTH_COMPONENT24,Ie,Le);e.bindFramebuffer(e.FRAMEBUFFER,Ue),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,me);let Oe=[],je=G,$e=_;for(let de=0;de<5;de++){je=Math.max(2,je>>1),$e=Math.max(2,$e>>1);let xt=a.texture(e.TEXTURE_2D,e.RGBA16F,je,$e);Oe.push({t:xt,f:a.frame([[xt]]),w:je,h:$e})}E={w:G,h:_,ms:we,color:te,depth:xe,scene:Ve,sceneF:a.frame([[Ve]]),mirror:He,mirrorF:Ue,mirrorD:me,mw:Ie,mh:Le,bloom:Oe}}let C=new wt,ie=new wt,fe=new wt,ve=new wt,pe=new wt,De=new Float32Array(To),Be=new be,R=new be,Z=new be(zo[0],.3,zo[1]+.4),ne=new be(0,1,0),S=new be,H=new Float32Array(20),le=new Float32Array(20),O=new Float32Array(5);function ee(G,_,I){f.model.use(_);for(let{mesh:he,boat:te}of G){let xe=he.material,we=he instanceof go,Ve=se(he.geometry);if(we&&I==="mirror")continue;let Ne=te.g.position.y-.01,Ie=te.rider,Le=!we&&!xe.map,He={model:he.matrixWorld,level:_.seated?-9:Ne,limb:_.seated&&xe.map?da:0,diffuse:[xe.color.r,xe.color.g,xe.color.b],kind:we?2:xe.map?1:0,gloss:xe.shininess??0,fuzz:xe.map?1:0,alpha:xe.opacity,flip:+(I==="mirror")};Le&&(He.rider=Ie?Ie.name==="frog"?2:1:0,He.riderPose=(Ie??te.g).matrixWorld),I==="mirror"&&(Be.copy(_.realEye),Be.y=2*Ne-Be.y,He.eye=Be),xe.map&&(He.decal=J(xe.map)),f.model.use(He);let Ue=I==="mirror"?Ve.low??Ve:Ve;e.bindVertexArray(Ue.vao),we?(e.enable(e.BLEND),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE),e.depthMask(!1),e.drawArrays(e.LINES,0,Ue.count),e.depthMask(!0),e.disable(e.BLEND)):(e.drawElements(e.TRIANGLES,Ue.count,Ue===Ve?Ve.type:e.UNSIGNED_INT,0),m.render.triangles+=Ue.count/3),m.render.calls++}}function ae(){if(b)return;let G=a.frame([[M]]);a.pass(f.lace,G,512,512),a.mips(M),b=!0}return{domElement:o,gl:e,info:m,clouds:p,built(G){return d()?z?!0:(!u.every(_=>_.done())||G&&p&&!p.ready()||(e.disable(e.BLEND),e.disable(e.DEPTH_TEST),c.warm(),p?.ready()&&p.run(8,8,2,{...c.current,time:0,clock:0,wind:[.01,.006]},C,[1,1],C.elements,2),p?.ready()&&p.storm.run(8,8,{...c.current,time:0,clock:0,wind:[.01,.006],count:1,spout:new Float32Array(12).fill(1),mood:new Float32Array(12).fill(1)},C,[1,1],C.elements,!1,p.sky,p.solid),z=!0,h=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0),e.flush()),!1):!1},get lace(){return ae(),M},fineness:2,land:null,house:null,night:null,deck:0,graphics:a,kit:{lookup:qt,waterVS:nn,waterFS:sn,lace:()=>(ae(),M),skyVS:qr,skyFS:ln,common:gt},sea:s,near:i,sky:c,setSize:ue,shape:se,raft:H,lean:le,slap:O,render(G,_,I,he,te,xe,we,Ve=1){if(!E)return;ae(),m.render.calls=m.render.triangles=0,e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.depthMask(!0);let Ne=[1/_.projectionMatrix.elements[0],1/_.projectionMatrix.elements[5]],Ie={...c.current,...we},Le=!!p&&p.ready()&&this.fineness>0,He=Le&&this.deck>0&&!!this.house?.ready;p&&Le&&!He&&(c.rest&&p.reset(),C.copy(_.matrixWorldInverse).setPosition(0,0,0).premultiply(_.projectionMatrix),p.run(E.w,E.h,c.current.cover>.82&&(!c.current.count||E.w*E.h>18e5)?Math.max(3,this.fineness):this.fineness,Ie,_.matrixWorld,Ne,C.elements,Ve)),c.rest=He;let Ue=Le&&this.house?.run({width:E.w,height:E.h,aim:_.matrixWorld.elements,project:_.projectionMatrix.elements,eye:_.position.toArray(),dt:te,wait:te||.016,now:Ve>1,fine:this.fineness},{sky:He?null:p.sky,domes:c.uniforms})||null;Ue&&(c.light.direct=Ue.direct,Ue.fresh&&c.measure(Ue.domes.domeB,Ve>1));let me=c.light,Oe=Math.max(0,me.lamp[1]),je=me.color.map(Y=>Y*me.direct),$e=this.land,de=$e&&I.island>0?$e.aim(I.shore,I.side,I.island,s.height,I.along):null,xt=de?$e.depth(I.depth,de.rise):I.depth,kt=de?I.island*.75:0,Ft=[I.wr,I.wg,I.wb].map((Y,oe)=>(Y+([.003,.042,.062][oe]-Y)*kt)*(1-.6*me.night)),Go=xt<14,hr=[.34,.062,.048].map(Y=>Y+.06*(1-Math.min(1,Ft[2]*14)));Go&&Oe>.05&&I.light>0&&(e.bindFramebuffer(e.FRAMEBUFFER,A),e.viewport(0,0,W,W),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.bindVertexArray(a.empty),f.caustic.use({slope:s.slope,localMap:i.map,lamp:me.lamp,depth:xt,sizeG:q,raft:H,lean:le}),e.drawArrays(e.TRIANGLES,0,q*q*6),e.disable(e.BLEND),a.mips(D),m.render.calls++);let rt=de&&I.seat>.5?$e.site:null;rt?.set($e.floor,I.fire,he);let Oo=Oe*.318,Ro=Ft.map((Y,oe)=>(Y*1.7+(Go?.34*[.86,.78,.6][oe]*Math.exp(-hr[oe]*xt*2.1):0))*(je[oe]*Oo+me.zenith[oe]*2)+(rt?[.5,.4,.26][oe]*(je[oe]*Oo*.4+me.zenith[oe]):0)),Xe=[],vt=[];for(let Y of G)Y.g.visible&&(Y.g.updateMatrixWorld(!0),Y.g.traverseVisible(oe=>{oe instanceof It?Xe.push({mesh:oe,boat:Y}):oe instanceof go&&vt.push({mesh:oe,boat:Y})}));let fo=Oe>.03&&me.direct>.05,xr=Y=>{f.shadow.use({viewProjection:Y});for(let{mesh:oe}of Xe){let nt=se(oe.geometry),st=nt.low??nt;f.shadow.use({model:oe.matrixWorld,limb:rt&&oe.material.map?da:0}),e.bindVertexArray(st.vao),e.drawElements(e.TRIANGLES,st.count,st===nt?nt.type:e.UNSIGNED_INT,0),m.render.triangles+=st.count/3,m.render.calls++}};if(e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),fo){Z.y=rt?G[0].g.position.y+.5:.3,S.set(me.lamp[0],me.lamp[1],me.lamp[2]),R.copy(Z).addScaledVector(S,20),ve.lookAt(R,Z,ne),ve.setPosition(R),ve.invert();let Y=6.4;fe.makeOrthographic(-Y,Y,Y,-Y,8,34),fe.multiply(ve),e.bindFramebuffer(e.FRAMEBUFFER,P),e.viewport(0,0,y,y),e.clear(e.DEPTH_BUFFER_BIT),e.enable(e.POLYGON_OFFSET_FILL),e.polygonOffset(1.6,3),xr(fe),rt?.cast(fe.elements),e.disable(e.POLYGON_OFFSET_FILL)}if(rt?.shade(xr),rt){let Y=rt.values.hearth;R.set(Y[0],Y[1]+.4,Y[2]).sub(_.position);let oe=R.length(),nt=_.projectionMatrix.elements;_.getWorldDirection(S),rt.burn(te||(Ve>1?.016:0),s.windTo.slice(0,2).map(st=>st*Math.min(.9,.12+I.wind*.05)),S.dot(R)>oe*Math.cos(Math.atan(Math.hypot(1/nt[0],1/nt[5]))+1.4/oe))}ie.multiplyMatrices(_.projectionMatrix,_.matrixWorldInverse);let jo=!!p&&p.ready(),Ut=jo&&Oe>.06;e.disable(e.DEPTH_TEST);let _o=!!p&&Le&&!c.rest&&Ie.count>0;_o&&p.storm.run(E.w,E.h,Ie,_.matrixWorld,Ne,C.elements,this.fineness>2,p.sky,p.solid),p&&Ut&&!c.rest&&(Ve>1||!k||k++%3===0)&&(p.shadow(Ie),k||=1);let Nt=me.night>.01&&this.night,Je={...c.uniforms,...Ue?.domes};Nt&&Nt.prepare(Ve>1);let yt=Nt&&Nt.ready,Tt=yt?Nt.domes(Je,me.night,I.galaxy):Je;e.enable(e.DEPTH_TEST),e.viewport(0,0,E.w,E.h);let Ye={...Tt,eye:_.position,realEye:_.position,viewProjection:ie,lamp:me.lamp,lampColor:je,zenith:me.zenith,tint:Ft,absorb:hr,bounce:Ro,haze:.0024*I.mist**2+.0011*I.rain**2,shadowMap:L,shadowMatrix:fe,shadowOn:+fo,hearth:rt?.values.hearth??[0,0,0,0],seated:+!!rt,glow:I.glow*me.night,slope:s.slope,laceMap:M,time:he,flash:xe.flash,wet:I.rain,snowed:I.snow,flashDir:xe.dir};e.bindFramebuffer(e.FRAMEBUFFER,E.mirrorF),e.viewport(0,0,E.mw,E.mh),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),rt||ee(Xe,Ye,"mirror"),a.mips(E.mirror),e.bindFramebuffer(e.FRAMEBUFFER,E.ms),e.viewport(0,0,E.w,E.h),e.clearColor(0,0,0,1e3),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT);let Dt={lampRaw:me.color,shadeMap:Ue?.shade??p?.shade??M,shaded:+Ut};de&&($e.paint({...Ye,...Dt,...de,breeze:s.windTo.slice(0,2),gust:Math.min(2.4,.2+I.wind/8)},Oe>.02,E.h*(r||this.fineness<1?.05:.13)*_.projectionMatrix.elements[5],()=>{e.bindFramebuffer(e.FRAMEBUFFER,E.ms),e.viewport(0,0,E.w,E.h)}),m.render.calls+=$e.count.calls,m.render.triangles+=$e.count.triangles),ee(Xe,Ye,"full"),e.bindFramebuffer(e.READ_FRAMEBUFFER,E.ms),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,E.sceneF),e.blitFramebuffer(0,0,E.w,E.h,0,0,E.w,E.h,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.FRAMEBUFFER,E.ms),e.viewport(0,0,E.w,E.h);let Gt=_.projectionMatrix.elements,eo=Math.atan(1/Gt[0]);_.getWorldDirection(R);let mo=Math.atan2(R.x,-R.z),Ur=Math.abs(R.y)>.55,Wo=.12+Math.min(.5,s.height*.18),et=0,Ho=2*Math.PI/To;for(let Y=0;Y<To;Y++){let oe=(Y+.5)*Ho-mo;oe=Math.atan2(Math.sin(oe),Math.cos(oe)),(Ur||Math.abs(oe)<eo*1.12+Ho*.5+Wo)&&(De[et++]=Y)}if((de?$e.water:f.water).use({...Ye,...Dt,...de,shape:s.shape,foamNear:s.foam.near,foamWide:s.foam.wide,surf:s.surf,localMap:i.map,busy:i.busy,spout:c.spouts,sceneMap:E.scene,mirrorMap:E.mirror,causticMap:D,raft:H,lean:le,turns:De,centre:[0,-4.97],blow:s.windTo,screen:[E.w,E.h],lost:s.lost,hs:s.height,sparkle:I.sparkle,mist:I.mist,rain:I.rain,whitecaps:I.whitecaps,windSpeed:I.wind,night:me.night,depth:I.depth,seabed:+(Go||!!de),far:23e3}),e.bindVertexArray(g),e.drawElementsInstanced(e.TRIANGLES,N.length,e.UNSIGNED_INT,0,et),m.render.triangles+=et*N.length/3,m.render.calls++,de?.strips&&($e.edge(Oe>.02),m.render.calls++,m.render.triangles+=$e.count.triangles),e.bindVertexArray(a.empty),(yt?Nt.sky:f.sky).use({...Ye,...Je,...Nt?.values,milky:I.galaxy,moonSize:.021*I.moon,pixel:2/Gt[5]/E.h,inverseView:_.matrixWorld,lens:[1/Gt[0],1/Gt[5]],sun:me.sun,screen:[E.w,E.h],crisp:+Le,skyMap:Ue?.sky??(Le?p.sky:M),stormMap:_o?p.storm.map:M,twist:+_o,night:me.night,bolt:xe.bolt,seedB:xe.seed}),e.drawArrays(e.TRIANGLES,0,3),m.render.calls++,vt.length&&ee(vt,Ye,"full"),yt&&Nt.life({...Ye,shape:s.shape,localMap:i.map,raft:H,ashore:+!!rt},E.h),rt?.flames({...Ye,breeze:s.windTo.slice(0,2),matter:c.matter},E.h),I.rain>.02||I.snow>.02){e.enable(e.BLEND),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE),e.depthMask(!1),e.bindVertexArray(a.empty);let Y=I.snow>.02,oe=Y?I.snow:I.rain,[nt,st]=I.blow??s.windTo,Ot=je,ut=I.wind*(Y?.16:.34);w[0]=(w[0]+nt*ut*te)%126,w[2]=(w[2]+st*ut*te)%126;let to=.3*me.zenith[0]+.5*me.zenith[1]+.2*me.zenith[2],Gr=[0,1,2].map(oo=>(me.zenith[oo]*.3+to*.7)*(Y?2.9:2.6)+Ot[oo]*Oe*(Y?.25:.05));if(!Y){let oo={...Ye,shape:s.shape,localMap:i.map,raft:H,lean:le,blow:s.windTo,rain:I.rain,windSpeed:I.wind,mirrorMap:E.mirror,screen:[E.w,E.h]};e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);for(let Xo of ca)f.splash.use({...oo,cell:Xo,far:1}),e.bindVertexArray(a.empty),e.drawArraysInstanced(e.TRIANGLES,0,6,Eo*Eo),m.render.calls++,f.splash.use({...oo,cell:Xo,far:0}),e.bindVertexArray(B),e.drawElementsInstanced(e.TRIANGLES,U.length,e.UNSIGNED_SHORT,0,or*or),m.render.calls++;e.bindVertexArray(a.empty),e.disable(e.DEPTH_TEST),f.air.use({...oo,inverseView:_.matrixWorld,lens:[1/Gt[0],1/Gt[5]],sceneMap:E.scene,time:he%900}),e.drawArrays(e.TRIANGLES,0,3),m.render.calls++,e.enable(e.DEPTH_TEST),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE)}f.fall.use({...Ye,viewProjection:ie,eye:_.position,push:[nt*ut,0,st*ut],moved:w,time:he%900,snow:+Y,heavy:I.rain,flash:xe.flash,color:Gr}),e.drawArraysInstanced(e.TRIANGLES,0,6,Math.round(oe*(r?4e3:13e3))),e.depthMask(!0),e.disable(e.BLEND),m.render.calls++}e.bindFramebuffer(e.READ_FRAMEBUFFER,E.ms),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,E.sceneF),e.blitFramebuffer(0,0,E.w,E.h,0,0,E.w,E.h,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.READ_FRAMEBUFFER,E.ms),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,[e.COLOR_ATTACHMENT0,e.DEPTH_ATTACHMENT]),e.disable(e.DEPTH_TEST);let Ct=E.scene;E.bloom.forEach((Y,oe)=>{a.pass(f.down,Y.f,Y.w,Y.h,{a:Ct,texel:[1/Y.w,1/Y.h],first:+(oe===0)}),Ct=Y.t}),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE);for(let Y=E.bloom.length-2;Y>=0;Y--){let oe=E.bloom[Y];a.pass(f.up,oe.f,oe.w,oe.h,{a:E.bloom[Y+1].t,texel:[1/oe.w,1/oe.h]})}e.disable(e.BLEND);let vr=[0,0,0];if(Le&&me.lamp[1]>.01&&(S.set(me.lamp[0],me.lamp[1],me.lamp[2]).transformDirection(_.matrixWorldInverse),S.z<-.2)){let Y=_.projectionMatrix.elements,oe=.5-.5*Y[0]*S.x/S.z,nt=.5-.5*Y[5]*S.y/S.z,st=Math.max(0,Math.abs(oe-.5)-.5,Math.abs(nt-.5)-.5),Ot=Math.max(0,1-st*1.6)*(.01+.03*Math.min(1,I.mist))*(1-.75*me.night)*Math.max(.15,1-me.lamp[1]);Ot>5e-4&&(p.rays([oe,nt],E.w,E.h,Ue?.sky??p.sky),vr=me.color.map(ut=>ut*Ot*Math.sqrt(me.direct)))}if(v.fill(0),rt&&rt.values.hearth[3]>.01){let Y=rt.values.hearth,oe=ie.elements,nt=ut=>{let to=oe[3]*Y[0]+oe[7]*ut+oe[11]*Y[2]+oe[15];return[(oe[0]*Y[0]+oe[4]*ut+oe[8]*Y[2]+oe[12])/to*.5+.5,(oe[1]*Y[0]+oe[5]*ut+oe[9]*Y[2]+oe[13])/to*.5+.5,to]},st=nt(Y[1]+.35),Ot=nt(Y[1]+1.35);st[2]>.4&&(v[0]=st[0],v[1]=st[1],v[2]=Ot[1]-st[1],v[3]=he%1e3)}a.pass(f.finish,null,E.w,E.h,{warm:v,a:E.scene,b:E.bloom[0].t,rays:Le?p.shaft:M,rayColor:vr,exposure:I.exposure,size:[E.w,E.h]})},portrait(G,_){let I=new Do(27.5,1,.5,20),he=new be(.13,.36,.05);I.position.set(-1.35,1.95,4.75),I.lookAt(he),I.updateMatrixWorld(),I.matrixWorldInverse.copy(I.matrixWorld).invert();let te=_*2,xe=a.texture(e.TEXTURE_2D,e.RGBA16F,te,te),we=a.store(0,e.DEPTH_COMPONENT24,te,te),Ve=a.frame([[xe]]);e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,we);let Ne=a.texture(e.TEXTURE_2D,e.RGBA8,te,te),Ie=a.frame([[Ne]]);e.bindFramebuffer(e.FRAMEBUFFER,Ve),e.viewport(0,0,te,te),e.clearColor(0,0,0,0),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.depthMask(!0),e.disable(e.BLEND),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),ie.multiplyMatrices(I.projectionMatrix,I.matrixWorldInverse);let Le={g:new Vt,rider:null,index:0};G.updateMatrixWorld(!0),Le.g.position.y=-3,ae(),ee([{mesh:G,boat:Le}],{...c.uniforms,studio:1,eye:I.position,realEye:I.position,viewProjection:ie,haze:0,lamp:[-.42,.74,.52],lampColor:[4.4,4.3,4.1],zenith:[.4,.45,.5],tint:[.1,.1,.1],bounce:[.3,.3,.3],shadowMap:L,shadowMatrix:fe,shadowOn:0,slope:s.slope,laceMap:M,time:0,flash:0,wet:0,snowed:0},"full"),e.disable(e.DEPTH_TEST),a.pass(f.finish,Ie,te,te,{warm:[0,0,0,0],a:xe,b:xe,rays:xe,rayColor:[0,0,0],exposure:.62,size:[te,te]});let He=new Uint8Array(te*te*4),Ue=new Float32Array(te*te*4);e.readPixels(0,0,te,te,e.RGBA,e.UNSIGNED_BYTE,He),e.bindFramebuffer(e.FRAMEBUFFER,Ve),e.readPixels(0,0,te,te,e.RGBA,e.FLOAT,Ue);let me=new ImageData(te,te);for(let de=0;de<te;de++)for(let xt=0;xt<te;xt++){let kt=4*(de*te+xt),Ft=4*((te-1-de)*te+xt);me.data[Ft]=He[kt],me.data[Ft+1]=He[kt+1],me.data[Ft+2]=He[kt+2],me.data[Ft+3]=Ue[kt+3]>0?255:0}let Oe=document.createElement("canvas"),je=document.createElement("canvas");Oe.width=Oe.height=te,je.width=je.height=_,Oe.getContext("2d").putImageData(me,0,0);let $e=je.getContext("2d");return $e.imageSmoothingQuality="high",$e.drawImage(Oe,0,0,_,_),a.free(xe,Ne),a.drop(Ve,Ie),a.shed(we),f.model.use({studio:0}),je.toDataURL("image/webp",.86)},dispose(){for(let G of[...re.values()])G.release();for(let G of Q.values())e.deleteTexture(G);Q.clear(),e.deleteVertexArray(g),e.deleteVertexArray(B),a.dispose(),e.isContextLost()||e.getExtension("WEBGL_lose_context")?.loseContext()}}}var{lerp:lo,clamp:ko,smootherstep:Nr}=ao,ss=new be(0,1,0),Kt=new be,Yt=new be,Fo=new be,rr=new Lt,is=new Lt,it=new be,dn=["friend","water","sky","viewer","horizon","friend","water","viewer","sky","horizon","water"],ha=.36,xa=2.72;function Dr(r,o,t){let e=Math.atan2(r,o);return Math.abs(e)>2.24&&e*t<0?e+t*2*Math.PI:e}function va(r,o,t,e,a,n,s,i=!1,c=2.72){let{root:f,head:u}=r,p=f.parent,h=f.name==="frog",d=h?-1:p.position.x<t.x?1:-1,m=a*(.248+.027*o)+o*2.37+.123*Math.sin(.82*a+o),M=Math.floor(m),w=m-M,v=Nr(w,.012,.35),b=a*(.87+.09*o)+o*4.35,k=Nr(n,.015+.018*o,.34+.021*o),z=Nr(n,.042+.017*o,.44+.022*o);rr.copy(p.quaternion).invert(),Fo.copy(f.position).applyQuaternion(p.quaternion).add(p.position);function y(se){let J=dn[(se+dn.length)%dn.length];if(J==="viewer")it.copy(t).y+=.916;else if(J==="friend"&&e)it.copy(e.position).y+=.84;else{let ue=(i?Math.PI:0)+(J==="horizon"?-d*1.11:J==="sky"?d*.87:d*.31);it.set(Math.sin(ue)*2,J==="water"?-.9:J==="sky"?.78:.07,Math.cos(ue)*2).applyQuaternion(p.quaternion).add(Fo)}it.sub(Fo).applyQuaternion(rr);let E=Dr(it.x,it.z,d);return[i?Math.PI+ko(Math.atan2(-Math.sin(E),-Math.cos(E)),-1,1):ko(E,-1.42,1.42),ko(-Math.atan2(it.y,Math.hypot(it.x,it.z)),h?-.78:-.37,.47)]}let[L,P]=y(M-1),[W,q]=y(M),D=lo(L,W,v),A=lo(P,q,v),F=s?Math.min(1,s.f*2.2)*Nr(Math.sin(a*.37+o*2.1),-.95,-.4):0;F>0&&(it.copy(s.at).sub(Fo).applyQuaternion(rr),D=lo(D,ko(Dr(it.x,it.z,d),-1.9,1.9),F),A=lo(A,ko(-Math.atan2(it.y,Math.hypot(it.x,it.z)),h?-.78:-.5,.47),F)),Kt.copy(t),Kt.y+=c,xa=c,Kt.z-=8.7,Yt.copy(Kt).sub(Fo).applyQuaternion(rr);let N=Dr(Yt.x,Yt.z,d);i&&N<0&&(N+=2*Math.PI);let g=i?lo(Math.PI,N,.6):lo(D*.32,N-d*.29,z);f.quaternion.setFromAxisAngle(ss,g),!h&&i&&f.quaternion.multiply(is.setFromAxisAngle(it.set(1,0,0),-ha)),!h&&!i&&(f.position.x=-.18*Math.sin(g),f.position.z=-.18*Math.cos(g)),Yt.copy(Kt).sub(p.position).applyQuaternion(rr).sub(f.position);let B=Dr(Yt.x,Yt.z,d);i&&B<0&&(B+=2*Math.PI);let U=-Math.atan2(Yt.y,Math.hypot(Yt.x,Yt.z)),re=lo(D,B,k)+(.084-.054*k)*Math.sin(b),Q=lo(A,U,k)+.019*Math.cos(b*1.34);u.rotation.set(ko(Q+(i&&!h?ha:0),-.85,.56),ko(re-g,-1.13,1.13),.039*Math.cos(.74*b)-.026*d*k,"YXZ")}function ya(r,o){return r.head.getWorldPosition(Fo),r.head.getWorldDirection(it),Kt.copy(o),Kt.y+=xa,Kt.z-=8.7,it.dot(Kt.sub(Fo).normalize())}var nr=["tiger","dog","monkey","gorilla","frog"];function Cr(r){r.removeFromParent(),r.traverse(o=>{let t=o;t.geometry?.dispose(),t.material?.map&&(t.material.map.image?.close?.(),t.material.map.dispose()),t.material?.dispose()})}async function ba(r,o){let t=await o(r),e=r==="frog",a=t.indexOf(10)+1,{parts:n,neck:s,strands:i,pelt:c}=JSON.parse(new TextDecoder().decode(t.subarray(0,a))),f=m=>t.slice(a,a+=m),u=new Vt,p=new Vt;u.add(p),u.name=r,p.scale.setScalar(e?1:r==="monkey"||r==="gorilla"?1.49:1.41),p.position.set(0,e?0:.124,e?0:r==="gorilla"?.22:.14);let h=e?.139:.128;u.scale.setScalar(h);let d=[1.55,2.4,1.25,4.6,1.35][nr.indexOf(r)];try{for(let[m,M,w,v,b]of n){let k=Float32Array.from(new Int16Array(f(m*6).buffer),F=>F/(b?2e3:1e4)),z=Float32Array.from(new Uint16Array(f(m*4).buffer),F=>F/65535),y=Float32Array.from(new Int8Array(f(m*3).buffer),F=>F/127),L=f(m);if(b&&s&&f(m),e&&f(m*15),b)for(let F=0;F<m;F++){let N=.29*L[F]/255,g=Math.cos(N),B=Math.sin(N),U=F*3+1,re=k[U]+1.91,Q=k[U+1]-.37;k[U]=g*re-B*Q-1.91,k[U+1]=B*re+g*Q+.37;let se=y[U];y[U]=g*se-B*y[U+1],y[U+1]=B*se+g*y[U+1]}let P=new Uint16Array(f(6*M).buffer),W=await createImageBitmap(new Blob([f(v)],{type:"image/webp"}),{imageOrientation:"flipY"}),q=new Fr(W);q.colorSpace=Nn,q.needsUpdate=!0;let D=new wo;for(let[F,N,g]of[["position",k,3],["normal",y,3],["uv",z,2]])D.setAttribute(F,new Pt(N,g));b&&D.setAttribute("aux",new Pt(Float32Array.from(L),1)),D.setIndex(new Pt(P,1));let A=new Co({map:q,shininess:w?80:8,specular:w?12041674:1381657,side:qn});A.color.multiplyScalar(w?1.64:b?d*.78:d),(b?u:p).add(new It(D,A))}if(i){let m=new DataView(f(i*19).buffer),M=new Float32Array(i*6),w=new Float32Array(i*6);for(let b=0;b<i;b++)for(let k=0;k<3;k++){let z=19*b,y=b*6+k;M[y]=m.getInt16(z+k*2,!0)/1e4,M[y+3]=M[y]+m.getInt8(z+9+k)/(m.getUint8(z+18)>127?92:210)*.8,w[y]=w[y+3]=(m.getUint8(z+15+k)/255)**2.2*d}let v=new wo;v.setAttribute("position",new Pt(M,3)),v.setAttribute("color",new Pt(w,3)),p.add(new go(v,new Ar({vertexColors:!0,transparent:!0,opacity:.23,depthWrite:!1})))}if(a+(c||0)*(s?20:19)!==t.length)throw Error("Unknown seated model layout");return{root:u,head:p}}catch(m){throw Cr(u),m}}var Br={wind:6,direction:-17,fetch:14,height:1,swell:.3,swellFrom:12,swellLength:46,chop:1.05,ripples:1,whitecaps:0,depth:60,light:1,sparkle:.6,sun:30,azimuth:-18,mist:.18,ev:0,cover:.35,towers:.25,cirrus:.6,drift:1,rain:0,snow:0,bolts:0,glow:0,aurora:0,spouts:0,spoutSize:1,dare:.7,island:0,shore:15,side:-14,along:-30,wr:.0032,wg:.0225,wb:.052,deck:0,cloudy:.5,sown:7,galaxy:1,moon:1.6,seat:0,fire:1},Qt={wr:.003,wg:.042,wb:.062},Uo={wr:.006,wg:.025,wb:.03},ar={wr:.0024,wg:.013,wb:.03},Ke=(r,o)=>[r,{...Br,...o}],ls={lagoon:Ke("Clear lagoon",{sown:18,deck:2,...Qt,wind:4.6,fetch:5,height:1,swell:.1,swellLength:24,ripples:.95,chop:1,depth:2.3,light:1.15,ev:.3,sun:46,azimuth:-58,cover:.3,towers:.18,cirrus:.7,sparkle:.8}),glass:Ke("Glass",{sown:12,deck:2,...Qt,wind:1.5,fetch:4,height:.5,swell:.07,swellLength:34,ripples:.34,chop:.8,sun:24,azimuth:-24,cover:.34,cirrus:1.1,towers:.35,depth:5.5,ev:.2,wg:.034,wb:.06}),island:Ke("Tropical island",{sown:23,deck:2,...Qt,wind:4.4,fetch:7,height:.9,swell:.16,swellLength:30,ripples:.9,depth:3.4,light:1.1,ev:.62,sun:50,azimuth:-122,cover:.32,towers:.46,cirrus:.5,mist:.1,sparkle:.8,island:1,along:62,side:34}),beach:Ke("Tropical beach",{sown:27,deck:2,...Qt,wind:4.4,fetch:7,height:.9,swell:.16,swellLength:30,ripples:.9,depth:3.4,light:1.1,ev:.62,sun:50,azimuth:-122,towers:.46,cirrus:.5,mist:.1,sparkle:.8,island:1,cover:.28}),camp:Ke("Night on the beach",{sown:12,deck:2,...Qt,wind:4.2,fetch:7,height:.9,swell:.14,swellLength:30,ripples:.8,depth:3.4,sun:-17,azimuth:33,cover:.16,towers:.2,cirrus:.25,mist:.06,sparkle:.9,glow:.8,ev:-.4,island:1,seat:1,side:180,shore:-13,along:-22}),lounge:Ke("Beach chairs",{sown:27,deck:2,...Qt,wind:4.4,fetch:7,height:.9,swell:.16,swellLength:30,ripples:.9,depth:3.4,light:1.1,ev:.5,sun:38,azimuth:-62,towers:.46,cirrus:.5,mist:.1,sparkle:.8,cover:.28,island:1,seat:1,side:180,shore:-13,along:-22,fire:0}),noon:Ke("Tropical noon",{sown:9,deck:1,...Qt,wind:5.6,fetch:9,height:1,swell:.22,depth:4.2,light:1.1,ev:.25,sun:70,azimuth:-24,cover:.42,towers:.42,cirrus:.3}),golden:Ke("Golden hour",{sown:31,deck:2,wind:4.8,fetch:14,height:.95,swell:.35,sun:7.5,azimuth:-9,cover:.36,towers:.3,cirrus:1.3,mist:.35,sparkle:.9,wg:.024,wb:.04}),sunset:Ke("Last light",{sown:5,deck:4,wind:5.4,fetch:15,height:1.05,swell:.4,sun:1.4,azimuth:-10,cover:.34,towers:.22,cirrus:1.5,mist:.42,ev:-.08,sparkle:.9,...ar}),wind:Ke("Wind swell",{sown:16,deck:3,wind:9.2,fetch:40,direction:24,swellFrom:8,height:1,swell:.75,swellLength:58,ripples:1.15,chop:1.15,whitecaps:.34,sun:36,azimuth:42,cover:.42,towers:.2,cirrus:.8}),rain:Ke("Summer rain",{...Uo,wind:5.2,fetch:14,height:.85,swell:.22,sun:42,azimuth:25,cover:.9,towers:.45,mist:.95,rain:.75,ripples:.8,cirrus:0,wg:.034,wb:.04}),mist:Ke("Sea mist",{deck:0,...Uo,wind:2.6,fetch:12,height:.8,swell:.28,sun:13,azimuth:8,mist:2.6,cover:.45,towers:.1,cirrus:0,ripples:.7}),gale:Ke("Gale",{sown:3,deck:5,...Uo,wind:13.5,fetch:55,direction:30,swellFrom:14,height:.92,swell:1.15,swellLength:70,ripples:1.2,chop:1.15,whitecaps:.62,sun:27,azimuth:38,cover:.66,towers:.4,mist:.5,wg:.036,wb:.05}),storm:Ke("Wild storm",{...Uo,wind:17,fetch:75,direction:-26,swellFrom:-8,height:1,swell:2,swellLength:76,ripples:1.2,chop:1.22,whitecaps:.92,sun:31,azimuth:20,cover:.93,towers:.8,cirrus:0,mist:.9,rain:.5,ev:-.25,wg:.05,wb:.056}),thunder:Ke("Thunderstorm",{...Uo,wind:12,fetch:40,direction:-20,swellFrom:-4,height:.9,swell:.9,swellLength:66,whitecaps:.55,sun:4,azimuth:120,cover:.95,towers:1,cirrus:0,mist:.8,rain:.9,bolts:1,ev:-1,wg:.022,wb:.03}),spouts:Ke("Waterspouts",{...Qt,wind:5.6,fetch:20,height:.9,swell:.35,direction:-20,sun:13,azimuth:-34,cover:.52,towers:.62,cirrus:.5,mist:.45,sparkle:.8,spouts:3,spoutSize:.75,dare:.8,ev:.1,wg:.034,wb:.052}),tornado:Ke("Tornado",{...Uo,wind:14,fetch:45,direction:-22,swellFrom:-6,height:.95,swell:1,swellLength:62,chop:1.18,whitecaps:.68,sun:8,azimuth:-62,cover:.94,towers:.95,cirrus:0,mist:.55,rain:.22,bolts:.5,spouts:1,spoutSize:2.4,dare:1,ev:-.25,wg:.034,wb:.04}),snow:Ke("Snowfall",{...ar,wind:3.4,fetch:9,height:.8,swell:.2,sun:16,azimuth:-22,cover:.88,towers:.1,mist:1.25,snow:.85,cirrus:0,ripples:.75,wg:.021,wb:.028}),night:Ke("Moonlit night",{sown:44,deck:2,...ar,wind:4.6,fetch:14,height:.95,swell:.35,sun:-14,azimuth:17,cover:.3,towers:.2,cirrus:.5,ev:-.05,sparkle:.9,glow:.3}),plankton:Ke("Glowing plankton",{...ar,wind:3,fetch:7,height:.7,swell:.14,sun:-44,azimuth:150,cover:.12,towers:.1,cirrus:.2,glow:1,ev:-.7}),aurora:Ke("Northern lights",{...ar,wind:2.4,fetch:7,height:.65,swell:.15,sun:-40,azimuth:165,cover:.1,towers:.1,cirrus:0,aurora:1,ripples:.6,ev:.05})},pn=[["beach","On the beach"],["shallow","In shallow water"],["deep","In deep water"]],sr={morning:["Morning",{sun:17,azimuth:-64,ev:.35},{sown:27,mist:.26,cirrus:.9,cover:.28}],day:["Midday",{sun:50,azimuth:-122,ev:.55},{}],golden:["Golden hour",{sun:7.5,azimuth:-9,ev:0},{sown:31,deck:2,cover:.36,towers:.3,cirrus:1.3,mist:.35}],sunset:["Sunset",{sun:1.4,azimuth:-10,ev:-.08},{sown:5,deck:4,cover:.34,towers:.22,cirrus:1.5,mist:.42}],night:["Night",{sun:-17,azimuth:33,ev:-.4},{sown:12,deck:2,cover:.16,towers:.2,cirrus:.25,mist:.06,glow:.8}]},ir=[["lagoon","Clear"],["glass","Calm and glassy"],["noon","Fair, with clouds"],["wind","Wind swell"],["rain","Summer rain"],["mist","Sea mist"],["gale","Gale"],["storm","Wild storm"],["thunder","Thunderstorm"],["spouts","Waterspouts"],["tornado","Tornado"],["snow","Snowfall"],["aurora","Northern lights"]],hn={golden:{preset:"lagoon",time:"golden"},sunset:{preset:"lagoon",time:"sunset"},night:{preset:"lagoon",time:"night"},plankton:{preset:"lagoon",time:"night"},island:{preset:"lagoon",place:"shallow",island:!0,time:"day"},beach:{preset:"lagoon",place:"shallow",island:!0,time:"day"},lounge:{preset:"lagoon",place:"beach",time:"day"},camp:{preset:"lagoon",place:"beach",time:"night"}};function lr({place:r,island:o,time:t,preset:e}){let a=ls[e][1],[,n,s]=sr[t],i={...a,...n},c=a.cover<.6&&a.rain+a.snow+a.bolts+a.spouts+a.aurora===0&&a.mist<1;c&&e!=="noon"?Object.assign(i,s):(i.ev=n.ev*(a.cover>.8?.4:1)+Math.max(-.6,a.ev<0?a.ev:0),c&&(i.glow=n.sun<-3?.8:0)),n.sun<-3&&!c&&(i.glow=.3);let f=o||r==="beach",u=r!=="deep",p=a.wind<7;return i.island=+f,i.seat=+(r==="beach"),Object.assign(i,r==="beach"?{side:180,shore:-13,along:-22}:u?{side:-14,shore:15,along:-30}:{side:22,shore:230,along:20}),u?(p&&c&&Object.assign(i,{fetch:Math.min(a.fetch,7),height:Math.min(a.height,.9),swell:Math.min(a.swell,.16),swellLength:30}),f?i.depth=Math.min(a.depth,3.4):(i.swell=Math.min(i.swell,.9),i.height=i.height*(a.wind>9?.7:1),i.depth=1.7+1.6*i.swell+.09*Math.max(0,a.wind-5))):(i.depth=60,a.wr===Qt.wr&&Object.assign(i,{wr:Br.wr,wg:Br.wg,wb:Br.wb}),p&&c&&e!=="glass"&&Object.assign(i,{fetch:14,height:1,swell:Math.max(a.swell,.3),swellLength:46})),i.fire=n.sun<5&&a.rain<.3?1:0,i}var wa=0,Ze=1,ot=2,cs=3,cr=4,Mt=5,fs=6,ce=2*Math.PI,{sin:j,cos:X,sqrt:fr,abs:Et,min:Qe,max:mt,exp:Jt,PI:Te,hypot:Rt,atan2:ga,sign:ms}=Math,_e=(r,o,t)=>r+(o-r)*t,Ao=(r,o,t)=>{let e=mt(0,Qe(1,(t-r)/(o-r)));return e*e*(3-2*e)},Vr=()=>[1,0],yn=class{p=[];n=[];c=[];a=[];i=[];solid=[];patch(o,t,e,a,n=Vr,s=[0,1,0,1],i=1){let c=this.p.length/3,[f,u,p,h]=s,d=new yo(a.color),m=.0015;for(let M=0;M<=e;M++)for(let w=0;w<=t;w++){let v=_e(f,u,w/t),b=_e(p,h,M/e),k=o(v,b),z=mt(.002,Qe(.998,v)),y=mt(.004,Qe(.996,b)),P=v<.002||v>.998||b<.004||b>.996?o(z,y):k,W=o(z+m,y),q=o(z,y+m),D=W[0]-P[0],A=W[1]-P[1],F=W[2]-P[2],N=q[0]-P[0],g=q[1]-P[1],B=q[2]-P[2],U=(A*B-F*g)*i,re=(F*N-D*B)*i,Q=(D*g-A*N)*i,se=Rt(U,re,Q)||1;this.p.push(...k),this.n.push(U/se,re/se,Q/se),this.c.push(d.r,d.g,d.b);let[J,E]=n(v,b);this.a.push(J,E,1,a.finish??wa)}for(let M=0;M<e;M++)for(let w=0;w<t;w++){let v=c+M*(t+1)+w,b=v+1,k=v+t+1,z=k+1;this.i.push(v,b,k,b,z,k)}}ring(o,t,e={}){let a=e.R??.68,n=e.r??.25,s=e.bulge??.01,i=e.turn??0,c=ce/o,f=(d,m)=>{let M=((d-i)/c%1+1)%1,w=Qe(M,1-M)*c*a,v=1-s*Jt(-w/.022)/n-s*.55*Jt(-w/.09)/n+(e.puff?.(d)??0),b=m*ce,k=a+n*v*X(b);return[k*j(d),n*v*j(b),k*X(d)]},u=[...e.lines??[]].sort((d,m)=>d[0]-m[0]),p=[],h=0;for(let[d,m,M]of u)d>h&&p.push([h,d,null]),p.push([d,m,M]),h=m;h<1&&p.push([h,1,null]);for(let d=0;d<o;d++)for(let[m,M,w]of p){let b=(k,z)=>{let y=k-.13*j(ce*k);return f(i+(d+y)*c,z)};this.patch(b,18,mt(2,Math.round((M-m)*52)),w??t(d),(k,z)=>{let y=k-.13*j(ce*k);return[Qe(y,1-y)*c*a,(z+d*.37)*ce*n]},[0,1,m,M])}this.solid.push((d,m,M)=>Rt(Rt(d,M)-a,m)-n)}tube(o,t,e,a={}){let n=new Ko(o.map(v=>new be(...v)),!1,"centripetal"),s=64,i=n.computeFrenetFrames(s,!1),c=n.getLength(),f=a.flat??1,u=a.welds??0,p=n.getSpacedPoints(s),h=(v,b)=>{let k=v*s,z=Qe(s-1,Math.floor(k)),y=k-z,L=p[z],P=p[z+1],W=i.normals[z],q=i.normals[z+1],D=i.binormals[z],A=i.binormals[z+1],F=t(v),N=Qe(v,1-v)*c,g=N<F?fr(mt(0,1-(1-N/F)**2)):1,B=F*g;if(u){let se=v*u%1,J=Qe(se,1-se)*c/u;B*=1-.1*Jt(-J/.012)-.05*Jt(-J/.05)}let U=b*ce,re=X(U)*B,Q=j(U)*B*f;return[_e(L.x,P.x,y)+_e(W.x,q.x,y)*re+_e(D.x,A.x,y)*Q,_e(L.y,P.y,y)+_e(W.y,q.y,y)*re+_e(D.y,A.y,y)*Q,_e(L.z,P.z,y)+_e(W.z,q.z,y)*re+_e(D.z,A.z,y)*Q]},d=(v,b)=>{let k=Qe(b,1-b,Et(b-.5))*ce*t(v);if(!u)return[a.seam===!1?1:k,v*c];let z=v*u%1,y=Qe(z,1-z)*c/u;return y<k||a.seam===!1?[y,b*ce*t(v)]:[k,v*c]},m=a.n??Math.max(10,Math.round(c*46)),M=a.sides??26,w=0;for(let[v,b,k]of[...a.lines??[],[1,1,e]])v>w&&this.patch(h,Math.max(2,Math.round(m*(v-w))),M,e,d,[w,v,0,1],-1),b>v&&this.patch(h,Math.max(2,Math.round(m*(b-v))),M,k,d,[v,b,0,1],-1),w=b;if(a.solid!==!1)for(let v=0;v<=8;v++){let b=p[Math.round(v/8*s)],k=t(v/8);this.solid.push((z,y,L)=>Rt(z-b.x,y-b.y,L-b.z)-k)}}blob(o,t,e,a={}){let n=new Yo(...a.turn??[0,0,0],"YXZ"),s=new wt().makeRotationFromEuler(n),i=a.n??22,c=new be,f=(p,h)=>{let d=p*ce,m=h*Te,M=[j(m)*j(d),-X(m),j(m)*X(d)],w=a.shape?.(M)??1;return c.set(M[0]*t[0]*w,M[1]*t[1]*w,M[2]*t[2]*w).applyMatrix4(s),[c.x+o[0],c.y+o[1],c.z+o[2]]},u=mt(...t);if(this.patch(f,i*2,i,e,a.seam===0?Vr:(p,h)=>{let d=p*ce,m=h*Te;return[Et(j(m)*j(d))*t[0],ga(X(m)*t[1],j(m)*X(d)*t[2])*u]}),a.solid!==!1&&u>.03){let p=s.clone().invert(),h=new be,d=Qe(...t);this.solid.push((m,M,w)=>(h.set(m-o[0],M-o[1],w-o[2]).applyMatrix4(p),(Rt(h.x/t[0],h.y/t[1],h.z/t[2])-1)*d))}}pillow(o,t,e,a,n={}){let s=n.centre??[o.reduce((A,F)=>A+F[0],0)/o.length,o.reduce((A,F)=>A+F[1],0)/o.length],i=new Ko(o.map(A=>new be(A[0],A[1],0)),!0,"catmullrom",.55),c=i.getLength(),f=160,u=i.getSpacedPoints(f),p=new be,h=A=>{let F=(A%1+1)%1*f,N=Math.floor(F);return p.copy(u[N]).lerp(u[N+1]??u[0],F-N)},d=n.n??Math.max(36,Math.round(c*70)),m=n.hem??.012,M=a(s[0],s[1],0),w=h(.1).clone(),v=h(.12).clone(),b=a(w.x,w.y,0),k=a(v.x,v.y,0),z=a(s[0],s[1],.01),y=k.map((A,F)=>A-b[F]),L=b.map((A,F)=>A-M[F]),P=z.map((A,F)=>A-M[F]),W=ms((y[1]*L[2]-y[2]*L[1])*P[0]+(y[2]*L[0]-y[0]*L[2])*P[1]+(y[0]*L[1]-y[1]*L[0])*P[2])||1;for(let A of[1,-1]){let F=(g,B)=>{let U=h(g),re=_e(s[0],U.x,B),Q=_e(s[1],U.y,B),se=Rt(U.x-s[0],U.y-s[1]),J=t*fr(mt(0,1-B**2.3))*Qe(1,se/(t*1.2));return n.ribs&&(J*=1-.38*Jt(-60*(((re-s[0])*n.ribs%1+1.5)%1-.5)**2)),a(re,Q,J*A)};this.patch(F,d,12,e,(g,B)=>{let U=h(g);return[(1-B)*Rt(U.x-s[0],U.y-s[1]),g*c]},[0,1,0,1],A*W);let N=(g,B)=>{let U=h(g),re=U.x-s[0],Q=U.y-s[1],se=Rt(re,Q)||1;return a(U.x+re/se*m*B,U.y+Q/se*m*B,A*.0012)};this.patch(N,d,1,e,(g,B)=>[.02+B*.01,g*c],[0,1,0,1],A*W)}let q=a(s[0],s[1],0),D=Qe(...o.map(A=>Rt(A[0]-s[0],A[1]-s[1])))*.6;this.solid.push((A,F,N)=>Rt(A-q[0],F-q[1],N-q[2])-D)}torus(o,t,e,a,n={}){let s=n.a0??0,i=n.a1??ce;this.patch((c,f)=>{let u=_e(s,i,c),p=f*ce,h=o+t*X(p);return[h*j(u),e+t*j(p),h*X(u)]},n.n??96,n.sides??8,a,(c,f)=>[1,c*o*ce])}seat(o,t,e={}){let a=e.spokes??12,n=e.y??-.02,s=(i,c)=>{let f=i*ce,u=c*.505,p=(i*a%1+1)%1,h=Qe(p,1-p)*ce*u/a,d=Et(u-.19);return[u*j(f),n+.1*(u/.5)**3+.03*(1-Jt(-h/.03))*Ao(.02,.12,u)*(1-Jt(-d/.03))*(1-Ao(.42,.5,u)),u*X(f)]};this.patch(s,a*12,20,o,(i,c)=>{let f=c*.505,u=(i*a%1+1)%1,p=Qe(u,1-u)*ce*f/a;return[Qe(p,Et(f-.19)),f+i*3]},[0,1,.01,1],-1),this.torus(.19,.004,n+.006,t,{sides:6})}handle(o,t,e){let a=(n,s,i=.68)=>[i*j(o+n),s,i*X(o+n)];for(let n of[-.19,.19]){let[s,i,c]=a(n,.236);this.blob([s,i,c],[.074,.017,.074],e,{n:12,seam:0,solid:!1}),this.blob([s,i+.012,c],[.05,.014,.05],{color:t.color,finish:Mt},{n:10,seam:0,solid:!1})}this.tube([a(-.19,.245),a(-.155,.3),a(-.06,.322),a(.06,.322),a(.155,.3),a(.19,.245)],()=>.0195,t,{sides:12,n:30,seam:!1,solid:!1});for(let n=-4;n<=4;n++){let s=n*.027,[i,c,f]=a(s,.3225);this.blob([i,c,f],[.0245,.0245,.0062],{color:t.color,finish:Mt},{turn:[0,o+s+Te/2,0],n:7,seam:0,solid:!1})}}valve(o,t){let e=.68*j(o),a=.68*X(o);for(let[n,s,i,c]of[[.052,.01,.247,16053486],[.037,.016,.257,t],[.026,.012,.27,16053486]])this.patch((f,u)=>{let p=f*ce,h=u<.3?u/.3:1,d=u<.3?0:u<.7?(u-.3)/.4:1;return u<.7?[e+n*j(p),i+s*(u/.7),a+n*X(p)]:[e+n*(1-(u-.7)/.3)*j(p),i+s,a+n*(1-(u-.7)/.3)*X(p)]},24,10,{color:c,finish:Mt})}rope(o,t,e,a,n){for(let s=0;s<a;s++){let i=s*ce/a,c=i+ce/a,f=u=>{let p=_e(i,c,u),h=.03*j(Te*u);return[(o+h)*j(p),t-.055*j(Te*u),(o+h)*X(p)]};this.tube([f(0),f(.25),f(.5),f(.75),f(1)],()=>.0125,e,{sides:10,n:34,seam:!0,solid:!1}),this.blob([o*.995*j(i),t,o*.995*X(i)],[.034,.05,.022],n,{turn:[0,i,0],n:9,seam:0,solid:!1})}}eye(o,t,e,a={}){let n=e,s=(c,f,u)=>[o[0]+c*X(t)+u*j(t),o[1]+f,o[2]-c*j(t)+u*X(t)],i=[a.tilt??0,t,0];if(a.white!==-1&&this.blob(o,[n,n*1.12,n*.42],{color:a.white??16777215,finish:Ze},{turn:i,n:16,seam:0,solid:!1}),a.iris!==void 0&&this.blob(s(0,0,n*.16),[n*.78,n*.9,n*.36],{color:a.iris},{turn:i,n:14,seam:0,solid:!1}),this.blob(s(0,0,n*(a.iris!==void 0?.25:.18)),[n*.6,n*.74,n*.34],{color:724246},{turn:i,n:14,seam:0,solid:!1}),this.blob(s(n*.2,n*.28,n*.53),[n*.19,n*.21,n*.05],{color:16777215,finish:Ze},{turn:i,n:8,seam:0,solid:!1}),this.blob(s(-n*.17,-n*.27,n*.52),[n*.09,n*.1,n*.04],{color:16777215,finish:Ze},{turn:i,n:7,seam:0,solid:!1}),a.lid!==void 0&&this.blob(s(0,n*.62,-n*.04),[n*1.08,n*.62,n*.5],{color:a.lid},{turn:i,n:14,solid:!1}),a.lash)for(let c of[-1,0,1])this.tube([s(c*n*.42,n*.86,n*.14),s(c*n*.62,n*1.12,n*.26),s(c*n*.92,n*1.3,n*.24)],f=>n*.075*(1-.6*f),{color:1315356},{sides:7,n:8,seam:!1,solid:!1})}finish(){let{p:o,n:t,a:e,solid:a}=this;for(let s=0;s<o.length/3;s++){let i=0,c=o[3*s],f=o[3*s+1],u=o[3*s+2],p=t[3*s],h=t[3*s+1],d=t[3*s+2];for(let[m,M]of[[.045,1],[.17,.8]]){let w=m,v=c+p*m,b=f+h*m,k=u+d*m;for(let z of a)w=Qe(w,z(v,b,k));i+=M*(1-mt(0,w)/m)}e[4*s+2]=mt(.16,1-.72*Qe(1,i))}let n=new wo;for(let[s,i,c]of[["position",o,3],["normal",t,3],["color",this.c,3],["aux",e,4]])n.setAttribute(s,new Pt(new Float32Array(i),c));return n.setIndex(this.i.length>0?new Pt(o.length/3>65535?new Uint32Array(this.i):new Uint16Array(this.i),1):null),n.userData.cell=.028,n}},ft=16644850,xn=1053471,zt=(r,o,t)=>[r*j(o),t,r*X(o)],ze=.79,Zt=r=>{let o=j(r),t=X(r);return(e,a,n)=>[.68*o+e*t+n*o,a,.68*t-e*o+n*t]},co=(r,o,t,e,a={})=>{let n=a.size??1,s=a.lift??.12;for(let i=2;i>=0;i--){let c=(.62-.13*i)*n,f=(.15-.018*i)*n,u=[[-.1*n,-f*.1],[-.04*n,f*.85],[c*.3,f*1.05],[c*.72,f*.8],[c,f*.42],[c*.8,-f*.15],[c*.62,-f*.48],[c*.3,-f*.8],[0,-f*.72]];r.pillow(u,.04*n,i===1?e:t,(p,h,d)=>{let m=mt(0,(p+.1)/(c+.1)),M=o*(Te/2-.62+(p+.05)*1.18),w=.62-.17*i+h*3.1+m*m*.25,v=.262+.022*(2-i)+d+s*m*m;return[(.68+v*X(w))*j(M),v*j(w)+s*.75*m*m,(.68+v*X(w))*X(M)]},{n:60,centre:[c*.3,0]})}},vn=(r,o,t={})=>{let e=t.size??1;for(let a of[-1,1,0])r.pillow([[0,-.055],[.1,.075],[.24,.085],[.36,.035],[.4,-.01],[.33,-.055],[.18,-.09]],.045*e,o,(n,s,i)=>{let c=Te+a*(.13+n*.35),f=.8+n*.62*e,u=.08+n*.72*e-n*n*.35+(a?0:.045)+i*.8;return[f*j(c)+s*X(c)*e,u-Et(s)*.25,f*X(c)-s*j(c)*e-i*.5]},{ribs:0,centre:[.17,0]})},So=(r,o,t,e={})=>{r.ring(e.panels??16,e.paint??(()=>o),{lines:[[.956,.972,{color:t,finish:Ze}]]}),r.seat({color:e.seat??o.color,finish:e.seatFinish},{color:t,finish:Ze}),r.torus(.93,.0065,-.004,{color:t},{n:140});for(let a of e.handles??[-1.75,2.35])r.handle(a,{color:1777713,finish:Mt},{color:e.pad??t});r.valve(Te-.45,t)},mr={ring:{name:"Classic ring",colors:[["Lagoon",[506043,ft,674418,16763197]],["Cherry",[15214652,ft,9375780,16767392]],["Lemon",[16761370,ft,1855388,16742981]]],make(r,o){So(r,{color:o[0]},o[2],{panels:16,paint:t=>({color:t%4===0?o[1]:o[0]}),handles:[-.95,.95,Te-.55,Te+.55]});for(let t=0;t<4;t++)for(let e of[-1,1])for(let[a,n,s]of[[0,.016,o[2]],[.03,.016,o[3]]]){let i=(t*4+.5)*ce/16+e*(ce/32+a+.004);r.patch((c,f)=>{let u=i+(c-.5)*n,p=f*ce,h=.2465;return[(.68+h*X(p))*j(u),h*j(p),(.68+h*X(p))*X(u)]},2,44,{color:s,finish:Ze})}}},rescue:{name:"Rescue ring",colors:[["Harbour",[16730644,ft,15985362]],["Navy",[1194618,ft,15985362]],["Beach",[16736141,ft,16773304]]],make(r,o){r.ring(16,t=>({color:t%4<1?o[1]:o[0]}),{bulge:.007,turn:ce/32}),r.seat({color:o[1]},{color:o[0]}),r.rope(.93,.045,{color:o[2],finish:fs},8,{color:2304058,finish:Mt}),r.valve(Te-.45,o[0]),r.handle(-.62,{color:1777713,finish:Mt},{color:o[1]}),r.handle(.62,{color:1777713,finish:Mt},{color:o[1]})}},flamingo:{name:"Flamingo",colors:[["Rose",[16740252,16759245,14692975,ft]],["Coral",[16738893,16758170,14039594,ft]],["Pearl",[16759247,16769514,15891108,ft]]],make(r,o){let t=o[0]===16759247?ot:wa,e={color:o[0],finish:t},a=Zt(ze);So(r,e,o[2],{seat:o[1],seatFinish:t}),co(r,1,e,{color:o[1],finish:t}),co(r,-1,e,{color:o[1],finish:t}),vn(r,e),r.tube([a(0,.06,-.02),a(0,.3,.15),a(0,.53,.13),a(0,.75,-.02),a(0,.96,-.02),a(0,1.1,.1),a(0,1.09,.22)],n=>_e(.135,.098,Ao(0,.5,n)),e,{welds:9,sides:30,n:90}),r.blob(a(0,1.1,.2),[.142,.14,.172],e,{turn:[.12,ze,0],n:28}),r.tube([a(0,1.085,.3),a(0,1.075,.42),a(0,1,.525),a(0,.905,.545)],n=>_e(.098,.04,n**1.4),{color:o[3]},{sides:24,n:34,lines:[[.56,1,{color:xn}]]});for(let n of[-1,1])r.eye(a(n*.118,1.135,.255),ze+n*1.12,.05,{lash:!0}),r.blob(a(n*.119,1.045,.285),[.034,.022,.012],{color:o[2]},{turn:[0,ze+n*1.1,0],n:9,seam:0,solid:!1});for(let n of[-1,0,1])r.tube([a(n*.02,1.21,.17),a(n*.05,1.31,.13),a(n*.075,1.36,.05-Et(n)*.01)],s=>.036*(1-.35*s),{color:n?o[0]:o[1],finish:t},{sides:12,n:12})}},duck:{name:"Sailor duck",colors:[["Classic",[16761876,16769130,15763968,16738835,1523590]],["Bluebird",[3713520,10476799,1403320,16754204,12591151]],["Mint",[7332024,13171686,2071672,16747068,3878004]]],make(r,o){let t={color:o[0]},e=Zt(ze);So(r,t,o[2],{seat:o[1]}),co(r,1,t,{color:o[1]}),co(r,-1,t,{color:o[1]}),vn(r,t,{size:.9}),r.tube([e(0,.04,-.02),e(0,.28,.05),e(0,.48,.05)],a=>_e(.19,.15,a),t,{sides:30,n:26}),r.blob(e(0,.62,.07),[.228,.215,.222],t,{turn:[0,ze,0],n:32});for(let[a,n,s,i]of[[.578,.04,.285,o[3]],[.548,.028,.268,o[3]]])r.blob(e(0,a,s),[.135,n,.128],{color:i},{turn:[a>.56?-.16:.1,ze,0],n:18,shape:c=>1+.22*mt(0,c[2])*Et(c[0])});for(let a of[-1,1])r.eye(e(a*.142,.672,.225),ze+a*.72,.052),r.blob(e(a*.175,.59,.205),[.036,.024,.012],{color:16747888},{turn:[0,ze+a*.95,0],n:9,seam:0,solid:!1}),r.blob(e(a*.032,.604,.385),[.01,.006,.012],{color:10173192,finish:Ze},{n:6,seam:0,solid:!1});r.patch((a,n)=>{let s=a*ce,i=.166,c=.785+n*.055;return e(i*j(s),c,.045+i*X(s))},40,3,{color:o[4]}),r.blob(e(0,.875,.04),[.208,.062,.202],{color:ft},{turn:[.05,ze,0],n:24}),r.blob(e(0,.815,.214),[.03,.03,.01],{color:16765514,finish:cr},{turn:[0,ze,0],n:12,seam:0,solid:!1});for(let a of[-1,1])r.tube([e(a*.02,.8,-.125),e(a*.05,.74,-.165),e(a*.065,.66,-.175)],n=>.015,{color:o[4]},{flat:.35,sides:8,n:10,seam:!1,solid:!1})}},clownfish:{name:"Clownfish",colors:[["Reef",[16736786,ft,1512223,16757035]],["Midnight",[1911403,ft,724252,16762414]],["Maroon",[10688300,16771538,1772306,16747066]]],make(r,o){let t={color:o[0]},e=Zt(ze),a=o[1],n=o[2];So(r,t,n,{seat:o[3],panels:16,paint:i=>({color:i%4===2?a:o[0]}),handles:[-2.05,2.6],pad:o[3]});for(let i=0;i<4;i++)for(let c of[-1,1]){let f=(i*4+2.5)*ce/16+c*(ce/32+.012);r.patch((u,p)=>{let h=f+(u-.5)*.03,d=p*ce,m=.2465;return[(.68+m*X(d))*j(h),m*j(d),(.68+m*X(d))*X(h)]},2,44,{color:n,finish:Ze})}let s=[e(0,.1,-.14),e(0,.34,-.04),e(0,.43,.12),e(0,.42,.3),e(0,.405,.44)];r.tube(s,i=>_e(.155,.195,Ao(0,.7,i)),t,{sides:32,n:46,lines:[[.36,.385,{color:n}],[.385,.56,{color:a}],[.56,.585,{color:n}]]}),r.blob(e(0,.375,.405),[.105,.052,.055],{color:o[3]},{turn:[0,ze,0],n:16}),r.tube([e(-.085,.385,.44),e(0,.37,.462),e(.085,.385,.44)],()=>.007,{color:n,finish:Ze},{sides:7,n:14,seam:!1,solid:!1});for(let i of[-1,1])r.eye(e(i*.15,.5,.29),ze+i*.85,.06,{iris:16751902}),r.pillow([[0,-.05],[.05,.09],[.17,.13],[.25,.05],[.23,-.07],[.11,-.12]],.04,{color:o[3]},(c,f,u)=>e(i*(.165+c*.82+u*.3),.34+f*.75-c*.25,.04-c*.55+u),{ribs:16}),r.pillow([[0,-.07],[.06,.1],[.2,.15],[.31,.06],[.28,-.09],[.13,-.14]],.045,t,(c,f,u)=>[i*(.86+c*.75+u*.4),.02+f*.35+u*.8-c*.2,-.12-c*.35+f*.8],{ribs:14});r.pillow([[-.16,0],[-.13,.12],[-.03,.19],[.09,.17],[.17,.07],[.15,-.01]],.038,t,(i,c,f)=>e(f,.575+c*.95,.06-i),{ribs:15});for(let i of[-1,1])r.pillow([[0,-.05],[.1,.05],[.26,.17],[.34,.13],[.3,0],[.16,-.09]],.045,{color:i>0?o[0]:o[3]},(c,f,u)=>[i*(f*.9+c*.35)+u*.2,.1+c*.95,-.82-c*.42+u],{ribs:13})}},turtle:{name:"Sea turtle",colors:[["Jade",[2866566,13232218,1010517,15857320]],["Ocean",[2789328,9433312,1198724,14221302]],["Sunset",[16747082,16767078,11678538,16773304]]],make(r,o){let t={color:o[0]},e=Zt(ze);r.ring(14,a=>({color:a%2?o[2]:o[0]}),{lines:[[.955,.973,{color:o[1],finish:Ze}]]}),r.seat({color:o[3]},{color:o[2],finish:Ze},{spokes:10}),r.torus(.93,.0065,-.004,{color:o[1]},{n:140});for(let a=0;a<14;a++){let n=(a+.5)*ce/14;r.blob([.735*j(n),.205,.735*X(n)],[.095,.03,.085],{color:o[1]},{turn:[.32,n,0],n:14,seam:0,solid:!1})}r.tube([e(0,.06,-.03),e(0,.26,.13),e(0,.4,.22)],a=>_e(.125,.115,a),t,{sides:26,n:26}),r.blob(e(0,.475,.285),[.175,.152,.195],t,{turn:[.05,ze,0],n:28}),r.tube([e(-.095,.432,.44),e(0,.408,.484),e(.095,.432,.44)],()=>.0065,{color:o[2],finish:Ze},{sides:7,n:14,seam:!1,solid:!1});for(let a of[-1,1])r.eye(e(a*.118,.54,.4),ze+a*.62,.05,{lid:o[0]}),r.blob(e(a*.145,.445,.405),[.03,.02,.01],{color:16752518},{turn:[0,ze+a*.8,0],n:9,seam:0,solid:!1});for(let[a,n]of[[0,.24],[-.06,.18],[.06,.18],[0,.13]])r.blob(e(a,.612+(.24-n)*-.12,n),[.026,.01,.026],{color:o[1]},{turn:[0,ze,0],n:9,seam:0,solid:!1});for(let a of[-1,1])for(let n of[1,-1]){let s=n>0?.44:.3;r.pillow([[0,-.085],[.05,.1],[s*.5,.15],[s*.9,.1],[s,-.02],[s*.7,-.1],[s*.35,-.13]],.05,t,(i,c,f)=>{let u=a*(Te/2-n*.72),p=.82+i*.92;return[p*j(u)+(c+i*i*.7)*-n*X(u)*a,-.035+f+.1*j(i*6),p*X(u)+(c+i*i*.7)*n*Et(j(u))*-1]},{centre:[s*.45,0]}),r.blob([(.82+s*.4)*j(a*(Te/2-n*.72)),.03,(.82+s*.4)*X(a*(Te/2-n*.72))],[.05,.02,.05],{color:o[1]},{n:10,seam:0,solid:!1})}r.tube([zt(.88,Te,.02),zt(1,Te,.03),zt(1.1,Te,.02)],a=>.055*(1-.65*a),t,{sides:14,n:12}),r.valve(Te-.6,o[2]);for(let a of[-1.57,2.45])r.handle(a,{color:1777713,finish:Mt},{color:o[1]})}},unicorn:{name:"Unicorn",colors:[["Rainbow",[ft,16740264,16762954,6084288,9403391]],["Lilac",[15326463,11832575,16752338,9427199,16769674]],["Night",[3813254,16743120,5890303,16766812,16777215]]],make(r,o){let t={color:o[0],finish:ot},e=Zt(ze),a=[o[1],o[2],o[3],o[4]];So(r,t,o[1],{seat:o[0],pad:o[1],seatFinish:ot}),co(r,1,t,{color:o[4],finish:ot},{lift:.2}),co(r,-1,t,{color:o[4],finish:ot},{lift:.2}),r.tube([e(0,.04,-.05),e(0,.3,.03),e(0,.55,.06),e(0,.76,.09)],n=>_e(.165,.125,n),t,{sides:30,n:40}),r.blob(e(0,.83,.13),[.145,.15,.165],t,{turn:[.2,ze,0],n:28}),r.tube([e(0,.83,.18),e(0,.765,.3),e(0,.715,.395)],n=>_e(.135,.105,n),t,{sides:26,n:24}),r.blob(e(0,.7,.372),[.1,.084,.06],{color:o[1]===16740264?16761816:o[1],finish:ot},{turn:[.35,ze,0],n:16});for(let n of[-1,1])r.blob(e(n*.038,.722,.424),[.011,.016,.007],{color:9057632,finish:Ze},{turn:[0,ze+n*.3,0],n:7,seam:0,solid:!1}),r.eye(e(n*.128,.855,.205),ze+n*1.05,.046,{lash:!0,iris:o[4]===16777215?5890303:o[4]}),r.pillow([[-.045,0],[-.055,.08],[0,.19],[.05,.08],[.04,0]],.026,t,(s,i,c)=>e(n*(.078+s*.7+i*.22),.945+i,.085+c-i*.1),{n:30});r.patch((n,s)=>{let i=n*.3,c=.04*(1-n)+.004,f=s*ce,u=1+.14*X(f-n*34);return e(c*u*X(f),.965+i*.93,.185+i*.36+c*u*j(f))},70,20,{color:16764759,finish:cr});for(let n=0;n<7;n++){let s=n/6,i=_e(1,.22,s),c=_e(.05,-.13,j(s*1.7)),f=n%2?1:-1;r.tube([e(0,i,c+.02),e(f*.05,i+.03,c-.09),e(f*.085,i-.07,c-.15),e(f*.05,i-.17,c-.13)],u=>.05*(1-.55*u),{color:a[n%4],finish:ot},{sides:16,n:20})}r.tube([e(0,1,.09),e(.05,1.03,.17),e(.085,.96,.24)],n=>.042*(1-.5*n),{color:a[0],finish:ot},{sides:14,n:14});for(let n=-1;n<=2;n++)r.tube([zt(.84,Te,.1),zt(.98,Te+n*.07,.26),zt(1.1,Te+n*.15,.16),zt(1.16,Te+n*.2,-.02)],s=>.052*(1-.5*s)*(1-.4*(s<.1?1-s*10:0)),{color:a[(n+4)%4],finish:ot},{sides:14,n:22})}},swan:{name:"Swan",colors:[["Snow",[16777215,16052479,16762442,16745504]],["Black swan",[1776683,3224138,16762442,15018554]],["Champagne",[16178350,16773848,16762442,14251066]]],make(r,o){let t={color:o[0],finish:ot},e=Zt(ze);So(r,t,o[2],{seat:o[1],pad:o[2],seatFinish:ot}),co(r,1,t,{color:o[1],finish:ot},{size:1.16,lift:.24}),co(r,-1,t,{color:o[1],finish:ot},{size:1.16,lift:.24}),vn(r,t,{size:1.1}),r.tube([e(0,.04,-.04),e(0,.24,.15),e(0,.48,.17),e(0,.72,.02),e(0,.93,-.07),e(0,1.12,.02),e(0,1.13,.17)],n=>_e(.145,.088,Ao(0,.6,n)),t,{welds:8,sides:30,n:90}),r.blob(e(0,1.115,.195),[.112,.108,.15],t,{turn:[.18,ze,0],n:26}),r.tube([e(0,1.1,.29),e(0,1.065,.39),e(0,1.03,.475)],n=>_e(.066,.03,n),{color:o[3]},{sides:20,n:22,flat:.75}),r.blob(e(0,1.15,.318),[.034,.034,.03],{color:xn},{n:12,seam:0});for(let n of[-1,1])r.eye(e(n*.094,1.14,.265),ze+n*1.05,.036,{white:o[0]===1776683?16777215:-1,lash:!0});let a=1.215;r.patch((n,s)=>{let i=n*ce,c=Et(n*5%1-.5)*2,f=.078+.022*s;return e(f*j(i),a+s*(.045+.075*c**1.4),.155+f*X(i)-s*.012)},120,6,{color:o[2],finish:cr});for(let n=0;n<5;n++){let s=n*ce/5;r.blob(e(.103*j(s),a+.128,.143+.103*X(s)),[.013,.013,.013],{color:16774104,finish:ot},{n:8,seam:0,solid:!1})}}},crocodile:{name:"Crocodile",colors:[["Swamp",[5221946,14085242,2846250,16765500]],["Pink croc",[16744368,16767208,13187960,16769642]],["Blue croc",[3117024,12905727,1397660,16765500]]],make(r,o){let t={color:o[0]},e=Zt(ze+.05);r.ring(16,()=>t,{lines:[[.6,.9,{color:o[1]}]]}),r.seat({color:o[1]},{color:o[2],finish:Ze}),r.torus(.93,.0065,-.004,{color:o[2]},{n:140}),r.tube([e(0,.05,-.05),e(0,.19,.1),e(0,.24,.26)],n=>.15,t,{sides:28,n:26,flat:1.1});let a=(n,s,i,c,f)=>r.patch((u,p)=>{let h=u,d=_e(.15,.098,Ao(0,.75,h))*(1+.18*Jt(-1*((h-.93)/.1)**2)),m=fr(mt(0,1-mt(0,(h-.84)/.16)**2))*fr(mt(0,1-mt(0,(.1-h)/.1)**2)),M=p*ce;return e(d*m*X(M),n+c*h+s*m*j(M),.2+h*f)},44,26,{color:i},(u,p)=>[Qe(p,1-p,Et(p-.5))*.5,u*f],[0,1,0,1],-1);a(.315,.072,o[0],.115,.56),a(.195,.052,o[1],-.005,.52),r.solid.push((n,s,i)=>{let c=e(0,.27,.44);return Rt(n-c[0],s-c[1],i-c[2])-.13});for(let n of[-1,1]){r.blob(e(n*.082,.405,.265),[.066,.07,.068],t,{turn:[0,ze,0],n:18}),r.eye(e(n*.092,.428,.318),ze+n*.28,.04,{white:o[3],lid:o[2]}),r.blob(e(n*.05,.49,.7),[.03,.022,.03],t,{n:10,seam:0}),r.blob(e(n*.05,.505,.716),[.011,.008,.012],{color:xn,finish:Ze},{n:6,seam:0,solid:!1});for(let s=0;s<6;s++){let i=.34+s*.105,c=_e(.128,.105,s/5);r.patch((f,u)=>{let p=f*ce,h=.016*(1-u);return e(n*c+h*X(p),.315+.115*i-.03-u*.045,.2+i*.56+h*j(p))},9,2,{color:ft},Vr,[0,1,0,1],1)}for(let s of[1,-1])r.pillow([[0,-.055],[.03,.06],[.12,.075],[.21,.1],[.2,.045],[.26,.03],[.2,-.01],[.23,-.07],[.12,-.075]],.036,t,(i,c,f)=>{let u=n*(Te/2-s*.7),p=.86+i;return[p*j(u)-c*X(u),-.045+f,p*X(u)+c*j(u)]},{n:52})}for(let n=0;n<13;n++){let s=ze+.62+n*(ce-1.24)/12,i=.055+.014*j(n*1.9);r.patch((c,f)=>{let u=c*ce,p=i*(1-f)**.8,h=s+p*1.1*X(u)/.7,d=.7+p*.55*j(u);return[d*j(h),.226+f*i*1.5,d*X(h)]},14,5,{color:o[2]},(c,f)=>[f*.1,c*.3],[0,1,0,1],-1)}r.tube([zt(.8,Te+.1,.04),zt(1.02,Te+.18,.05),zt(1.22,Te+.02,.07),zt(1.34,Te-.16,.12)],n=>.13*(1-.78*n),t,{sides:22,n:34,welds:4}),r.valve(Te-.7,o[2]);for(let n of[-1.57,2.25])r.handle(n,{color:1777713,finish:Mt},{color:o[1]})}},orca:{name:"Orca",colors:[["Orca",[1382954,ft,5991046]],["Blue whale",[3108816,14676223,1393548]],["Narwhal",[9417929,15989759,5010056]]],make(r,o){let t={color:o[0]},e=Zt(ze);So(r,t,o[2],{seat:o[1],pad:o[1],paint:()=>t}),r.patch((a,n)=>{let s=a*ce,i=(.6+n*.3+.022*j(s*9))*ce,c=.2512;return[(.68+c*X(i))*j(s),c*j(i),(.68+c*X(i))*X(s)]},150,10,{color:o[1]}),r.blob(e(0,.255,.12),[.235,.235,.33],t,{turn:[-.1,ze,0],n:34,shape:a=>1+.05*a[2]}),r.blob(e(0,.17,.165),[.205,.172,.305],{color:o[1]},{turn:[-.14,ze,0],n:28}),r.tube([e(-.15,.205,.375),e(-.08,.188,.445),e(0,.182,.47),e(.08,.188,.445),e(.15,.205,.375)],()=>.007,{color:o[2],finish:Ze},{sides:7,n:20,seam:!1,solid:!1});for(let a of[-1,1])r.blob(e(a*.19,.355,.215),[.03,.044,.078],{color:o[1]},{turn:[-.35,ze+a*.3,a*-.42],n:16,seam:0,solid:!1}),r.eye(e(a*.206,.285,.285),ze+a*1,.036),r.pillow([[0,-.07],[.05,.08],[.19,.11],[.31,.04],[.29,-.05],[.13,-.11]],.046,t,(n,s,i)=>[a*(.87+n*.82),-.02+i+n*.12,.02-n*.42+s],{centre:[.15,0]});o[0]===9417929?r.patch((a,n)=>{let s=.026*(1-a)+.003,i=n*ce,c=1+.16*X(i-a*46);return e(s*c*X(i),.3+a*.16+s*c*j(i),.42+a*.46)},80,16,{color:16773327,finish:ot},Vr,[0,1,0,1],-1):r.pillow([[-.1,-.02],[-.07,.13],[-.1,.27],[-.03,.28],[.07,.14],[.13,-.02]],.036,t,(a,n,s)=>e(s,.455+n,.09-a*-1),{n:52}),r.tube([zt(.8,Te,.05),zt(.98,Te,.13),zt(1.1,Te,.28)],a=>.115*(1-.45*a),t,{sides:20,n:22});for(let a of[-1,1])r.pillow([[0,-.05],[.08,.07],[.22,.13],[.32,.08],[.24,0],[.12,-.07]],.036,t,(n,s,i)=>[a*n,.33+i+s*.55+n*.1,-1.12-s*.8+n*.12])}},doughnut:{name:"Doughnut",colors:[["Strawberry",[14722138,16744370]],["Chocolate",[14260818,4989973]],["Mint",[15118954,8382152]]],make(r,o){r.ring(24,()=>({color:o[0],finish:Ze}),{bulge:.004}),r.seat({color:o[0],finish:Ze},{color:o[1]}),r.torus(.931,.013,-.01,{color:16177052,finish:Ze},{n:140});let t=i=>.03*j(i*5+.6)+.026*j(i*9+2.1)+.015*j(i*17),e=(i,c,f)=>{let u=-.055+t(i),p=.545-t(i+1.3)*.8,h=_e(u,p,c)*ce,d=Qe(c,1-c),m=.252+f*.024*(1-Jt(-d*24))+.004*j(i*13)*j(c*Te);return[(.68+m*X(h))*j(i),m*j(h),(.68+m*X(h))*X(i)]};r.patch((i,c)=>e(i*ce,c,1),240,36,{color:o[1]},(i,c)=>[.5,0]);let a=o[1]===4989973?[16777215,16765773,16739215,8378111]:[16777215,16769357,5556479,8019199,16730955],n=7,s=()=>(n=n*16807%2147483647,n/2147483647);for(let i=0;i<120;i++){let c=s()*ce,f=.14+.72*s(),u=e(c,f,1),p=e(c+.01,f,1),h=e(c,f+.01,1),d=s()*ce,m=new be(p[0]-u[0],p[1]-u[1],p[2]-u[2]).normalize(),M=new be(h[0]-u[0],h[1]-u[1],h[2]-u[2]).normalize(),w=m.multiplyScalar(X(d)).addScaledVector(M,j(d)).multiplyScalar(.026);r.tube([[u[0]-w.x,u[1]-w.y,u[2]-w.z],u,[u[0]+w.x,u[1]+w.y,u[2]+w.z]],()=>.0105,{color:a[i%a.length]},{sides:8,n:7,seam:!1,solid:!1})}for(let i of[-1.57,1.57])r.handle(i,{color:1777713,finish:Mt},{color:o[0]});r.valve(Te-.45,o[1])}},melon:{name:"Watermelon",colors:[["Watermelon",[16728662,16187360,3119679,1335340,1708566]],["Kiwi",[10345276,15925200,9071164,6243622,1512463]],["Orange",[16751135,16773327,16742925,14900480,16774364]]],make(r,o){r.ring(16,()=>({color:o[0]}),{lines:[[0,.055,{color:o[1]}],[.6,.93,{color:o[2]}],[.93,1,{color:o[1]}]]}),r.seat({color:o[0]},{color:o[1],finish:Ze},{spokes:16});for(let a=0;a<32;a++){let n=(a+.5)*ce/32;r.patch((s,i)=>{let c=(.612+i*.306)*ce,f=.2512,u=n+(s-.5)*(.075+.03*j(i*19+a*2.1)+.02*j(i*41+a));return[(.68+f*X(c))*j(u),f*j(c),(.68+f*X(c))*X(u)]},3,18,{color:o[3]})}let t=11,e=()=>(t=t*16807%2147483647,t/2147483647);for(let a=0;a<34;a++){let n=(a+.5)*ce/34+e()*.05,s=(.13+.2*(a%2)+.03*e())*ce,i=.247,c=.68+i*X(s);r.blob([c*j(n),i*j(s),c*X(n)],[.02,.01,.034],{color:o[4]},{turn:[-(Te/2-s),n,0],n:9,seam:0,solid:!1})}for(let a of[-1.57,1.57])r.handle(a,{color:1777713,finish:Mt},{color:o[2]});r.valve(Te-.45,o[2])}},palm:{name:"Palm island",colors:[["Island",[15979146,16773316,12155199,3518538,2793432]],["Sunset",[16757626,16769720,10115644,2072442,16736126]],["Party",[16769101,16774832,16743096,4645056,8019199]]],make(r,o){let t={color:o[0]},e=Zt(ze);r.ring(16,()=>t,{lines:[[.56,.93,{color:o[4]}],[.93,.965,{color:ft}]]}),r.seat({color:o[1]},{color:o[4],finish:Ze}),r.torus(.93,.0065,-.004,{color:ft},{n:140}),r.tube([e(0,.1,0),e(.01,.36,.1),e(0,.66,.14),e(-.03,.95,.06),e(-.05,1.14,-.04)],a=>_e(.115,.072,a),{color:o[2]},{welds:8,sides:26,n:90});for(let a=0;a<7;a++){let n=a*ce/7+.2,s=.5+.05*j(a*2.3);r.pillow([[0,-.03],[s*.25,.085],[s*.55,.095],[s*.85,.05],[s,0],[s*.85,-.05],[s*.55,-.095],[s*.25,-.085]],.032,{color:a%2?o[3]:new yo(o[3]).multiplyScalar(.78).getHex()},(i,c,f)=>{let u=1.19+.32*i-1.35*i*i+f-Et(c)*.25;return e(-.05+i*j(n)+c*X(n),u,-.04+i*X(n)-c*j(n))},{ribs:11,centre:[s*.5,0],n:54})}for(let a=0;a<3;a++){let n=a*ce/3+.8;r.blob(e(-.05+.085*j(n),1.115,-.04+.085*X(n)),[.06,.062,.06],{color:8014374},{n:14})}for(let a=0;a<3;a++)r.blob(e(.2+.1*a,.245-.012*a*a,-.1-.07*a),[.045,.028,.045],{color:[16744298,16777215,16762070][a]},{n:12,shape:n=>1+.12*X(ga(n[0],n[2])*5)});for(let a of[-1.57,2.45])r.handle(a,{color:1777713,finish:Mt},{color:o[4]});r.valve(Te-.45,o[4])}},shell:{name:"Pearl shell",colors:[["Mermaid",[12560639,16767472,8381414]],["Rose gold",[16758944,16771548,16095925]],["Abyss",[2969520,9431295,5753048]]],make(r,o){let t={color:o[0],finish:ot};r.ring(18,a=>({color:a%2?o[1]:o[0],finish:ot}),{}),r.seat({color:o[1],finish:ot},{color:o[2],finish:cs}),r.torus(.93,.0065,-.004,{color:16764779,finish:cr},{n:140});let e=11;for(let a of[1,-1])r.patch((n,s)=>{let i=(n-.5)*2.35,c=Et(X(n*e*Te)),f=(.86+.05*c)*s,u=(.075*c+.012)*fr(mt(0,1-s**6))*Ao(0,.16,s)*a,p=f*X(i),h=f*j(i),d=.34;return[h,.07+p*X(d)-u*j(d)*-1,-.62-p*j(d)+u*X(d)+.1*(h*h)*1.2]},e*12,26,{color:a>0?o[1]:o[0],finish:ot},(n,s)=>{let i=(n*e+.5)%1;return[Qe(i,1-i)*.2*s+.004,s*.9]},[0,1,.02,1],a);r.solid.push((a,n,s)=>mt(Et(s+.72+n*.3)-.07,Rt(a,n-.1)-.75)),r.tube([-1,-.66,-.33,0,.33,.66,1].map(a=>{let n=a*1.16,s=.9,i=s*j(n),c=s*X(n);return[i,.07+c*X(.34),-.62-c*j(.34)+.12*i*i]}),()=>.019,{color:16764779,finish:cr},{sides:10,n:70,seam:!1});for(let a=0;a<9;a++){let n=ze-.42+a*.105;r.blob([.7*j(n),.262,.7*X(n)],[.03,.03,.03],{color:16774892,finish:ot},{n:12,seam:0})}for(let a of[-1.57,1.57])r.handle(a,{color:15919359,finish:Mt},{color:o[2]});r.valve(Te-.95,o[2])}}},bn=Object.entries(mr).map(([r,o])=>[r,o.name]),wn=r=>mr[r]?.colors.map(([o,t])=>({name:o,color:"#"+t[0].toString(16).padStart(6,"0"),accent:"#"+t[1].toString(16).padStart(6,"0")}))??[],us=r=>Object.hasOwn(mr,r);function ur(r,o){let[t,e]=(r??o).split(":");if(!us(t))return ur(o,"ring");let a=mr[t].colors.length;return[t,Math.min(a-1,Math.max(0,Math.trunc(Number(e)||0)))]}function Ir(r,o){let t=new yn,e=mr[r];e.make(t,e.colors[o][1]);let a=new It(t.finish(),new Co({color:16777215}));return a.name=r,a}var ds={you:"You",tiger:"Tiger",dog:"Dog",monkey:"Monkey",gorilla:"Gorilla"};function za(r,{places:o,times:t,weathers:e},a,n,s=!1){let{set:i,adjust:c}=n,f=document.createElement("div");Object.assign(f.style,{position:"absolute",top:"var(--sea-top,16px)",right:"var(--sea-right,16px)",pointerEvents:"auto",zIndex:"3"}),r.append(f);let u=f.attachShadow({mode:"open"}),p=new CSSStyleSheet;p.replaceSync(`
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
 `),u.adoptedStyleSheets=[p];let h=(S,H,le="")=>{let O=document.createElement(S);return O.textContent=le,H.appendChild(O),O},d=h("header",u),m=h("button",d,"Sound"),M=h("button",d,"Floats"),w=h("button",d,"Sea  \u224B"),v=h("section",u),b=h("section",u),k=[[w,v],[M,b]];v.id="sea-panel",v.setAttribute("aria-label","Sea conditions"),w.setAttribute("aria-label","Sea conditions"),b.id="float-panel",b.setAttribute("aria-label","Choose floats"),M.setAttribute("aria-label","Choose floats");let z=!0,y="you";function L(S){for(let[H,le]of k)le.hidden=le!==S,H.setAttribute("aria-expanded",String(le===S)),H.setAttribute("aria-controls",le.id);S&&(S.scrollTop=0),S===b&&Z()}L(null);for(let[S,H]of k)S.onclick=()=>L(H.hidden?H:null);f.onkeydown=S=>{let H=k.find(([,le])=>!le.hidden);S.key==="Escape"&&H&&(L(null),H[0].focus(),S.stopPropagation())};let P=S=>{k.some(([,H])=>!H.hidden)&&!S.composedPath().includes(f)&&L(null)};document.addEventListener("pointerdown",P,!0),document.addEventListener("focusin",P,!0),m.onclick=()=>c("sound",0);let W=(S,H,le)=>{let O=h("div",v);O.className="pick",h("b",O,S);let ee=h("div",O);return ee.setAttribute("role","group"),ee.setAttribute("aria-label",S),H.map(([ae,G])=>{let _=h("button",ee,G);return _.onclick=()=>le(ae),{id:ae,b:_}})},q=W("Where",o,S=>i({place:S})),D=W("Island",[["on","On"],["off","Off"]],S=>i({island:S==="on"}));D[0].b.closest(".pick").hidden=!o.some(S=>S[0]==="beach");let A=h("small",v,"The island couldn\u2019t load. Switch it on to try again.");A.setAttribute("role","status");let F=W("Time",t,S=>i({time:S}));h("b",v,"Weather").className="title";let N=h("nav",v);N.setAttribute("aria-label","Choose weather");let g=h("button",N,"\u2039"),B=h("select",N),U=h("button",N,"\u203A");g.setAttribute("aria-label","Previous sea preset"),U.setAttribute("aria-label","Next sea preset"),B.setAttribute("aria-label","Ocean setting");for(let[S,H]of e)h("option",B,H).value=S;B.onchange=()=>i({preset:B.value});let re=S=>{let H=B.options.length;i({preset:B.options[(B.selectedIndex+S+H)%H].value})};g.onclick=()=>re(-1),U.onclick=()=>re(1);let Q=h("footer",v),se=h("button",Q),J=h("button",Q);se.onclick=()=>c("pause",0),h("button",Q,"Center view").onclick=()=>c("home",0),h("button",Q,"Reset sea").onclick=()=>c("reset",0);let E=[["Weather",[["cover","Cloud cover",0,1,.01],["towers","Cloud height",0,1,.01],["cirrus","High clouds",0,2,.02],["drift","Cloud drift",0,6,.1],["rain","Rain",0,1,.01],["snow","Snow",0,1,.01],["mist","Mist",0,4,.02],["bolts","Lightning",0,1,.05],["spouts","Tornadoes",0,3,.05],["spoutSize","Tornado size",.4,3,.05],["dare","Tornado comes close",0,1,.05]]],["Sky and light",[["sun","Sun height",-60,85,.5,"\xB0"],["azimuth","Sun direction",-180,180,1,"\xB0"],["ev","Exposure",-2,2,.05],["galaxy","Galaxy",0,2,.05],["moon","Moon size",.4,3,.05],["aurora","Northern lights",0,2,.05],["glow","Glowing plankton",0,2,.05]]],["Wind and waves",[["wind","Wind",.5,20,.1," m/s"],["direction","Wind direction",-180,180,1,"\xB0"],["fetch","Open water",1,200,1," km"],["height","Wave height",0,1.6,.01],["swell","Swell",0,2.5,.05," m"],["swellLength","Swell length",15,120,1," m"],["chop","Sharp crests",0,1.3,.01],["whitecaps","Foam",0,1,.01],["ripples","Ripples",0,2,.01]]],["Water",[["depth","Depth",.8,30,.1," m"],["light","Seabed light",0,1.5,.01],["sparkle","Glints",0,1.4,.01],["wg","Green",.005,.08,.001],["wb","Blue",.005,.12,.001]]]];o.some(S=>S[0]==="beach")&&E.push(["Island",[["fire","Bonfire",0,1.5,.05],["shore","Distance",-20,420,1," m"],["along","Along the beach",-150,150,1," m"],["side","Direction",-180,180,1,"\xB0"]]]),E.push(["Sound",[["volume","Volume",0,1,.01]]]);let ue=E.flatMap(([S,H],le)=>{let O=h("details",v);return h("summary",O,S),O.open=le===0,O.name="ocean",H.map(([ee,ae,G,_,I,he])=>{let te=h("label",O,ae),xe=h("output",te),we=h("input",te);return we.type="range",we.setAttribute("aria-label",ae),we.min=String(G),we.max=String(_),we.step=String(I),we.oninput=()=>c(ee,+we.value),{key:ee,input:we,out:xe,unit:he??""}})}),C=h("label",v.querySelector("details"),"Clouds"),ie=h("select",C);ie.style.cssText="display:block;width:100%;margin-top:4px",C.hidden=!s,"Sea clouds,Fair weather,Angel wings,Cloud streets,Layered sky,Two layers,Veiled sun,Rolling ceiling,Lens clouds,Soft pancakes,Storm far away,Towers".split(",").forEach((S,H)=>h("option",ie,S).value=String(H)),ie.onchange=()=>c("deck",+ie.value);let fe=h("div",b),ve=h("div",b),pe=h("div",b);fe.className="who",ve.className="shelf",pe.className="dyes",fe.setAttribute("role","group"),fe.setAttribute("aria-label","Whose float");let De=new Map,Be=a.map(([S,H])=>{let le=h("button",ve),O=h("i",le);return h("span",le,H),le.onclick=()=>{i({floats:{[y]:S+(n.choice(y)[0]===S?":"+n.choice(y)[1]:"")}}),Z()},{id:S,b:le,holder:O,shown:""}}),R=0;function Z(){let S=["you",...n.riders()];S.includes(y)||(y="you"),fe.replaceChildren(...S.map(O=>{let ee=document.createElement("button");return ee.textContent=ds[O]??O,ee.setAttribute("aria-pressed",String(O===y)),ee.onclick=()=>{y=O,Z()},ee}));let[H,le]=n.choice(y);for(let O of Be)O.b.setAttribute("aria-pressed",String(O.id===H));pe.replaceChildren(...n.color(H).map((O,ee)=>{let ae=document.createElement("button"),G=document.createElement("i");return G.style.background="linear-gradient(135deg,"+O.color+" 55%,"+O.accent+" 55%)",ae.append(G,O.name),ae.setAttribute("aria-pressed",String(ee===le)),ae.onclick=()=>{i({floats:{[y]:H+":"+ee}}),Z()},ae})),clearTimeout(R),ne()}function ne(){if(!z||b.hidden)return;let[S,H]=n.choice(y),le=_=>_.id+":"+(_.id===S?H:0),O=Be.find(_=>_.shown!==le(_));if(!O)return;let ee=le(O),ae=De.get(ee);ae||(ae=n.picture(O.id,+ee.split(":")[1]),De.set(ee,ae));let G=document.createElement("img");G.alt="",G.src=ae,O.holder.replaceWith(G),O.holder=G,O.shown=ee,R=window.setTimeout(ne,40)}return{dispose(){z=!1,clearTimeout(R),document.removeEventListener("pointerdown",P,!0),document.removeEventListener("focusin",P,!0)},sync(S,H,le,O){f.hidden=S.controls===!1,f.hidden&&L(null),B.value=S.preset,m.hidden=ue.find(ee=>ee.key==="volume").input.closest("details").hidden=!S.sounds,m.setAttribute("aria-pressed",String(!!S.sound)),m.textContent=S.sound?"Sound on":"Sound off",H={...H,volume:S.volume??.7},se.hidden=J.hidden=!!S.hostQuality,se.textContent=le||S.reduced?"Play":"Pause";for(let[ee,ae]of[[q,S.place],[D,S.island||S.place==="beach"?"on":"off"],[F,S.time]])for(let G of ee)G.b.setAttribute("aria-pressed",String(G.id===ae));A.hidden=!O,J.textContent=S.eco?"ECO":"High",J.onclick=()=>i({eco:!S.eco}),ie.value=String(H.deck),C.hidden=!s||!!S.eco;for(let{key:ee,input:ae,out:G,unit:_}of ue)ae.value=String(H[ee]),G.textContent=ae.value+_}}}var gn={you:"ring",tiger:"flamingo",dog:"duck",monkey:"clownfish",gorilla:"turtle"},{lerp:lt,clamp:ht,damp:dr,smootherstep:pr,smoothstep:Ma}=ao;function yi(r,o={}){let t={controls:!0,preset:"lagoon",reduced:matchMedia("(prefers-reduced-motion: reduce)").matches,...o};t.floats={...gn,...o.floats};let e=document.createElement("div");Object.assign(e.style,{position:"absolute",inset:"0",overflow:"hidden",pointerEvents:"none"});let a=!!t.eco,n=pa(a),s=n.domElement,i=new kr,c=new Do(64,1,.045,4e4);r.append(e),e.append(s),s.tabIndex=0,s.setAttribute("aria-label","Open Sea. "+Dn+" Click the water to make a splash."),Object.assign(s.style,{width:"100%",height:"100%",touchAction:"none",cursor:"grab",pointerEvents:"auto",display:"block"});let f=new Map,u=new Set,p=new Set,h=new Map,d=new Set,m=[0,1,2,3,4].map(l=>{let x=new Vt;return i.add(x),{g:x,index:l,rider:null,skin:"",at:new be,up:new be(0,1,0),fall:0,roll:new vo,old:new be,speed:0,error:0,spin:0,turn:0,off:new vo,drive:new vo,gx:0,gz:0}}),M=0,w=!0,v=0,b=0,k=0,z=0,y=0,L=0,P=!1,W=!0,q=!0,D=!0,A=0,F=!1,N={},g=0,B=!1,U=!1,re=!1,Q=0,se=t.raised?1:0,J=[""],E=0,ue=t.watching?1:0,C=[],ie=40,fe=t.land?pn:pn.slice(1),ve=l=>ir.some(x=>x[0]===l),pe={place:"shallow",island:!!t.land,time:"day",preset:"lagoon"};function De(l){let x=l.preset!==void 0&&Object.hasOwn(hn,l.preset)?hn[l.preset]:{},T={...pe};ve(l.preset)&&(T.preset=l.preset),Object.assign(T,x),fe.some($=>$[0]===l.place)&&(T.place=l.place),l.time!==void 0&&Object.hasOwn(sr,l.time)&&(T.time=l.time),l.island!==void 0&&(T.island=!!l.island&&!!t.land,!T.island&&T.place==="beach"&&l.place===void 0&&(T.place="shallow")),fe.some($=>$[0]===T.place)||(T.place="shallow"),T.preset==="aurora"&&T.time!=="night"&&(l.time!==void 0&&!ve(l.preset)?T.preset="lagoon":T.time="night");let V=["place","island","time","preset"].every($=>T[$]===pe[$]);return Object.assign(pe,T),Object.assign(t,pe),!V}De(t);let Be=()=>({...pe,shown:pe.island||pe.place==="beach",landMissing:F}),R=lr(pe),Z={...R},ne=null,S=1,H=0;t.onPresets?.(ir),t.onChoices?.({places:fe,times:Object.entries(sr).map(([l,[x]])=>[l,x]),weathers:ir}),t.onCatalogue?.(bn.map(([l,x])=>({id:l,name:x,colors:wn(l)})));function le(){t.onFriends?.(C.some(l=>p.has(l))?"missing":C.some(l=>u.has(l))?"loading":"ready")}function O(l,x){let T=l.index%2===1,[V,$]=ur(t.floats[x],gn[x]??"ring"),Ae=V+":"+$+(l.index?T?"L":"R":"");if(l.skin===Ae)return;l.g.getObjectByName("float")?.removeFromParent();let ke=h.get(V+":"+$);if(!ke){if(!Oe){d.add(V+":"+$);return}ke=Ir(V,$),h.set(V+":"+$,ke)}let ye=new Vt;ye.name="float",ye.position.y=.05;let Ce=new It(ke.geometry,ke.material);if(T&&(Ce.scale.x=-1),!l.index){let K=V==="ring"||V==="rescue";Ce.scale.x=K?1:-1,Ce.rotation.y=K?Math.PI:2.95}ye.add(Ce),l.g.add(ye),l.skin=Ae}function ee(){C=(t.animals||[]).filter(x=>nr.includes(x)).filter((x,T,V)=>V.indexOf(x)===T);for(let x of f.values())x.root.removeFromParent();for(let x of m)x.rider=null;let l=0;O(m[0],"you");for(let x of C){let T=x==="frog"?0:++l,V=f.get(x);T&&O(m[T],x),V?(m[T].g.add(V.root),m[T].rider=V.root,ae?V.root.position.set(T?0:.98,T?1.19:.43,T?.2:-.98):V.root.position.set(T?0:Math.min(.301,c.aspect*.287),T?.825:.287,T?-.18:-.695),V.root.rotation.y=T||ae?0:-.51):!u.has(x)&&!p.has(x)&&t.resource&&(u.add(x),ba(x,t.resource).then($=>{if(!w){Cr($.root);return}u.delete(x),f.set(x,$),Dt=performance.now()+4e3,ee(),Xe(0)},()=>{w&&(u.delete(x),p.add(x),le())}).catch($=>{w&&t.onError?.($)}))}m.forEach(({g:x},T)=>{x.visible=T<=l;let V=x.getObjectByName("float");V&&(V.visible=!ae)}),s.dataset.riders=C.filter(x=>f.has(x)).join(","),le()}let ae=!1,G=Array.from({length:5},()=>({x:0,y:0,z:0})),_=new Lt,I=new Lt,he=new be(0,1,0);function te(l,x,T,V,$){let Ae=n.sea,[ke,ye,Ce,K,Re]=G,Ge=.62;Ae.probe(x,T,ke),Ae.probe(x-Ge,T,ye),Ae.probe(x+Ge,T,Ce),Ae.probe(x,T-Ge,K),Ae.probe(x,T+Ge,Re);let ct=n.land?Math.min(R.island,pr(A,0,1)):0;if(n.land&&ct>.01)for(let Pe of G){let We=Pe.y;n.land.lap(Pe,ie%3600),Pe.y=lt(We,Pe.y,ct)}let ge=.36*ke.y+.16*(ye.y+Ce.y+K.y+Re.y),St=ht((Ce.y-ye.y)/(Ce.x-ye.x),-.85,.85),Fe=ht((Re.y-K.y)/(Re.z-K.z),-.85,.85),Bt=l.index,Se=.01*Math.sin(v*(2.1+.3*Bt)+Bt*2)+.007*Math.sin(v*3.7+Bt),Ee=-St+Se+.3*l.gx,_t=-Fe+Se*.7+.3*l.gz;if($<=0)W&&(l.at.set(ke.x,ge,ke.z),l.up.set(Ee,1,_t),l.fall=0,l.roll.set(0,0));else{l.at.x=lt(l.at.x,ke.x,1-Math.exp(-14*$)),l.at.z=lt(l.at.z,ke.z,1-Math.exp(-14*$));let Pe=Math.ceil($/.012),We=$/Pe,Po=l.old.y||ge;for(let uo=1;uo<=Pe;uo++){let qo=lt(Po,ge,uo/Pe),po=(ge-Po)/$;l.fall+=(-62*(l.at.y-qo)-4.6*(l.fall-po))*We,l.at.y+=l.fall*We,l.roll.x+=(-48*(l.up.x-Ee)-4*l.roll.x)*We,l.roll.y+=(-48*(l.up.z-_t)-4*l.roll.y)*We,l.up.x+=l.roll.x*We,l.up.z+=l.roll.y*We}l.at.y=ht(l.at.y,ge-.11,ge+.05+.3*Math.min(1,Math.hypot(l.gx,l.gz))),l.up.x=ht(l.up.x,-.8,.8),l.up.z=ht(l.up.z,-.8,.8),l.spin*=Math.exp(-1.3*$),l.turn=(l.turn+l.spin*$)*Math.exp(-.35*$)}l.old.y=ge,l.error=l.at.y-ge;let at=l.up;at.y=1,_.setFromUnitVectors(he,we.copy(at).normalize()),l.g.quaternion.copy(_).multiply(I.setFromAxisAngle(he,V+l.turn+.06*Math.sin(v*.71+x)))}function xe(l,x,T){let V=1.55+.27*l,$=x/V+l*.37,Ae=Math.floor($),ke=K=>{let Re=Math.sin((Ae+K)*91.7+l*37.3)*43758.5453;return Re-Math.floor(Re)},ye=($-Ae)*V-.2-.6*ke(1),Ce=.085;return-ye/Ce*Math.exp(-ye*ye/(Ce*Ce))*(.35+.65*ke(2))*1.25*T}let we=new be,Ve=new be;function Ne(){B||!t.land||!(Z.island>0)||(B=!0,t.land().then(l=>{let x=w&&l.island(n.graphics,n.kit,a);(function T(){if(w){if(!x.ready()){setTimeout(T,16);return}n.land=x,Dt=performance.now()+4e3,(t.reduced||P)&&(A=1,Xe(0))}})()}).catch(l=>{w&&(console.warn("Island unavailable",l),F=!0,De({island:!1}),clearTimeout(ro),ro=0,jr(lr(pe)),zn(),$o.sync(t,Z,P,F))}))}function Ie(){!w||!t.reduced&&!P||(n.house?.ready?(q=!0,Xe(0)):setTimeout(Ie,60))}function Le(l){if(Ne(),!re&&t.nights&&Z.sun<-3&&(re=!0,t.nights().then(T=>{if(w){n.night=T.night(n.graphics,n.kit,a);let V=()=>{if(!w)return;let $=n.night.ready;(t.reduced||P)&&Xe(0),$||setTimeout(V,200)};V()}},()=>{re=!1})),n.deck=t.skies&&!t.eco?Z.deck:0,n.deck&&!U&&n.fineness&&mo>=90&&(U=!0,t.skies().then(T=>{w&&(n.house=T.skies(n.gl,n.kit.lookup),Ie())}).catch(()=>{})),(n.house&&(!n.house.ready||n.house.share<1)||ne||n.land&&A<1)&&(Dt=Math.max(Dt,performance.now()+1500)),n.house?.aim(n.deck,{...R,sown:Z.sown}),n.land&&(A=Math.min(1,A+l/7)),ne){S=Math.min(1,S+l/7);let T=pr(S,0,1);for(let V in Z)R[V]=lt(ne[V]??Z[V],Z[V],T);S>=1&&(ne=null),H=5}H=Math.max(0,H-l);let x=1-.7*pr(Math.round(Q*40)/40,0,1);return n.sea.tune({wind:R.wind,direction:R.direction,fetch:R.fetch,height:R.height*x,swell:R.swell*x,swellFrom:R.swellFrom,swellLength:R.swellLength,chop:R.chop,ripples:R.ripples,whitecaps:R.whitecaps*x}),g=pe.time==="sunset"&&!ne?Math.min(90,g+(t.reduced?90:l)):0,g&&N.sun===void 0&&(R.sun=Z.sun-1.32*(1-(1-g/90)**2)),n.sky.aim(R)}let He=0,Ue=!1,me=0,Oe=!1,je=0,$e=[0,1,2].map(()=>({age:0,x:0,z:0,vx:0,vz:0,seen:!1})),de={x:0,z:0,f:0,at:new be},xt=[0,0],kt=(l,x)=>.5*Math.sin(l*2.3+x*1.9)+.32*Math.sin(l*4.1+x*4.7)+.24*Math.sin(l*7.3+x*2.3),Ft=0;function Go(l){let{spouts:x,moods:T,current:V}=n.sky,$=V.base??1;de.x=de.z=de.f=0;let Ae=(K,Re,Ge)=>{let ct=ht((Ge-K)/(Re-K),0,1);return ct*ct*(3-2*ct)};for(let K=0;K<3;K++){let Re=ht(R.spouts-K,0,1),Ge=v+K*61,ct=[-.3,.42,-.72][K],ge=$e[K],St=[120,85,100][K];Re<.02?(ge.age=0,ge.seen=!1):M?ge.age+=l:ge.age=St*(.14+.13*K);let Fe=(t.reduced?.35:ge.age/St)%1,Se=(ge.age>St||Fe>.12)&&ge.age<St?1:Ae(0,.12,Fe),Ee=Ae(.66,.84,Fe),_t=Ae(.9,.99,Fe),at=1.62+.22*Math.sin(Ge*.21)+.12*Math.sin(Ge*.53+1),Pe=lt(lt(.25,at,Se),1.16,Ee)*(1-.8*_t)*Ae(0,1,Re),We=R.spoutSize*[1,.72,.86][K]*lt(.62,1,Se)*(1-.1*Ee),Po=ct+.34*Math.sin(Ge*.023+K)+.1*Math.sin(Ge*.071),uo=[1.02,1.75,2.3][K]+(.36+.16*K)*Math.sin(Ge*.031+1.1+K),qo=t.reduced?0:Math.max(0,ge.age-21-K*13)/(40+7*K)%1,po=(Ae(0,.26,qo)-Ae(.52,.84,qo))*R.dare*(1-Ee)*(K&&R.spouts<1?0:1),zr=.05*We*po,$r=uo*(.72+.24*R.spoutSize),tt=lt($r,.075+.09*We,po),Tr=Po+po*(K%2?-1:1)*(1.15*(qo/.84-.42)*2.2),dt=Math.sin(Tr)*tt+zr*(Math.sin(Ge*1.7+K)+.6*Math.sin(Ge*3.1)),pt=-Math.cos(Tr)*tt+zr*(Math.cos(Ge*1.3)+.5*Math.sin(Ge*2.7+2));if(l>0&&ge.seen){let bt=1-Math.exp(-l*.6);ge.vx+=((dt-ge.x)/l-ge.vx)*bt,ge.vz+=((pt-ge.z)/l-ge.vz)*bt}ge.x=dt,ge.z=pt,ge.seen=!0;let jt=lt(9,15,Ee);if(x.set([dt,pt,Re,We],4*K),T.set([Pe,Ee,ht(ge.vx*jt+.1*We,-.6,.6),ht(ge.vz*jt+.05*We,-.6,.6)],4*K),Re>.7&&Pe>.95){let bt=Math.hypot(dt,pt)+1e-4,Wt=bt/(.026*We),no=2*Wt/(1+Wt*Wt)*(1-.5*Ee),ho=ht((no-.12)/.36,0,1.25)*Re;de.x+=ho*(-pt+.45*dt)/bt,de.z+=ho*(dt+.45*pt)/bt,ho>=de.f&&(de.f=ho,de.at.set(dt*1e3,240,pt*1e3))}}let ke=x[3],ye=ht((ke-.45)/1.45,0,1);V.pace=l*6.2832/((1.9+.55*ke)*(1-.35*T[1])),V.gust=.1+.32*ye*(1-.6*T[1]),V.hurry=!M,V.still=!!t.reduced,V.count=x[10]>.01?3:x[6]>.01?2:x[2]>.01?1:0;let Ce=t.watching&&t.calm!==!1?.4:1;je=l>0?dr(je,Math.min(1.1,de.f),1.6,l):0;for(let K of m){let Re=K.index,Ge=Re?1:.42,ct=kt(v,Re),ge=Ce*Ge;if(K.gx=de.x*(1+1.1*ct)*ge,K.gz=de.z*(1+1.1*kt(v+7,Re))*ge,l<=0){K.off.set(0,0),K.drive.set(0,0);continue}let St=Math.ceil(l/.02),Fe=l/St;for(let Bt=0;Bt<St;Bt++)K.drive.x+=(2.6*K.gx-2.4*K.off.x-1.5*K.drive.x)*Fe,K.drive.y+=(2.6*K.gz-2.4*K.off.y-1.5*K.drive.y)*Fe,K.off.addScaledVector(K.drive,Fe);Re&&(K.spin+=de.f*Ce*(1+2.6*ct)*l),K.fall+=de.f*Ce*Ge*3.4*Math.max(0,kt(v*1.3+3,Re*3)-.25)*l*10}if(Ft-=l,de.f>.35&&Ft<0&&l>0){let K=m[Math.floor(Math.random()*m.length)];Ft=.16/de.f,K.g.visible&&n.near.splash(K.g.position.x+(Math.random()-.5)*2.6,K.g.position.z+(Math.random()-.5)*2.6,.35+.3*Math.random(),-.05*de.f)}}function hr(){let[l,x]=n.sea.windTo,T=Math.min(1,je*1.6),V=Math.hypot(de.x,de.z)+1e-4;return xt[0]=lt(l,de.x/V*1.6,T),xt[1]=lt(x,de.z/V*1.6,T),xt}function rt(){if(R.bolts<.02||t.reduced)return{flash:0,bolt:0,dir:[0,.2,-1],seed:0};let l=Math.floor(v/7),x=ke=>{let ye=Math.sin(l*127.1+ke*311.7)*43758.5453;return ye-Math.floor(ye)},T=v-l*7-.8-3.6*x(1),V=(x(2)-.5)*1.5,$=(ke,ye)=>T<ke?0:Math.exp(-(T-ke)/ye)*Math.min(1,(T-ke)*30),Ae=($(0,.1)+.55*$(.42,.16)+.35*$(.86,.3))*R.bolts*(.5+.5*x(3));return{flash:Ae*1.3,bolt:T>0&&T<.55?Math.min(1,Ae*1.3):0,dir:[Math.sin(V),.16,-Math.cos(V)],seed:l}}function Oo(l){let x=$=>.2126*$[0]+.7152*$[1]+.0722*$[2],T=Math.max(0,l.lamp[1]),V=.62*Math.max(5e-4,n.sky.level)+.3*x(l.color)*l.direct*T*.318+.002;return 2**R.ev*.35/V**.92*lt(1,.42,l.night)}function Ro(){c.fov=ht(82-15*Math.min(1,c.aspect/1.35)+L,t.watching?36:25,95);let l=[z,y,c.fov,s.height].join();l!==J[0]&&(J[0]=l,t.onLook?.(Math.atan2(Math.sin(z),Math.cos(z)),y,c.fov,!!L))}function Xe(l){if(!w||!Oe)return;v+=l,ie+=l;let x=Le(l),T=Math.min(1,c.aspect/1.35);n.sea.run(ie,W?0:l,n.lace,t.eco||n.fineness<1?512:1024),D&&(n.near.reset(),D=!1),Go(l);let V={time:He,clock:v,wind:[.01,.006]};He+=l*R.drift,q?(n.sky.now(V.time,V.clock,V.wind),q=!1,n.clouds?.reset()):l>0&&n.sky.run(V.time,V.clock,l,V.wind,H>0);let $=t.gathered?1:0;t.reduced?E=$:E+=ht($-E,-l/4.7,l/4.2),ue=t.reduced?+!!t.watching:dr(ue,+!!t.watching,2.6,l);let Ae=t.gathered&&t.calm!==!1?1:0;Q=t.reduced?Ae:dr(Q,Ae,1.35,l),se=t.reduced?+!!t.raised:dr(se,+!!t.raised,4,l);let ke=!!n.land&&R.seat>.5&&R.island>.5;ke!==ae&&(ae=ke,ee());let ye=.36+.105*se+.075*Ma(1.75-c.aspect,0,.55)+(pe.time==="sunset"?.024:0),Ce=(ae?1.06:.916)+8.7*Math.tan(ye+.11),K=67+(1-T)*15,Re=Math.min(1,c.aspect*Math.tan(K*Math.PI/360)/.92);for(let Se=0;Se<m.length;Se++){let Ee=m[Se],{g:_t}=Ee;if(n.raft[4*Se+3]=0,!_t.visible)continue;if(ae){let[dt,pt,jt,bt]=n.land.site.spots[Se]??[0,0,-4.97,0];_t.position.set(dt,pt,jt),Ee.up.set(0,1,0),Ee.error=Ee.speed=0,_t.quaternion.setFromAxisAngle(he,-bt),n.lean.set([0,1,0,0],4*Se),n.slap[Se]=0;continue}Ve.copy(Ee.at);let at=Se%2?-1:1,Pe=Se>2,We=pr(E,(Se-1)*.045,.86+Se*.035),Po=Math.min(1,c.aspect/1.49),uo=Pe?1.24+ue*1.65:1.5+ue*.47,po=Se?at*lt(uo,Pe?2.85:1.105,We)+(.145-.102*We)*Math.cos(v*.42+Se):0,zr=Pe?3.42+(1-Po)*.5:1.87,$r=-4.97+(Se?-lt(Pe?5.65:3.23,zr,We)/Math.max(.43,T)+(.17-.114*We)*Math.sin(v*.52+2*Se):0);te(Ee,po+Ee.off.x,$r+Ee.off.y,Se?-at*((Pe?.19:.36)+We*.24):0,W?0:l);let tt=_t.position.copy(Ee.at);if(Se&&We>0){let dt=m[0].g.position,pt=dt.z-tt.z-.89*Ee.up.z-.096,jt=at*(tt.x-dt.x+.89*Ee.up.x)+(Pe?.09:.062),bt=Ma(1.7-c.aspect,0,.32),Wt=Re*(Pe?.91-.047*bt:.77-.009*bt),no=Re*((Pe?.087:.103)-bt*.065),ho=Math.max(.06,no*pt),An=jt-Wt*pt;if(tt.x+=at*We*(ho*Math.tanh(An/ho)-An),!Pe&&m[2].g.visible){let Rn=Math.max(0,.97-at*(tt.x-dt.x))*We;tt.x+=at*Rn,tt.z-=Rn/Wt}}for(let dt=0;dt<3;dt++)for(let pt=0;pt<Se;pt++){let jt=m[pt].g.position,bt=tt.x-jt.x,Wt=tt.z-jt.z,no=Math.hypot(bt,Wt);no<1.94&&no>0&&(tt.x+=bt*(1.94/no-1),tt.z+=Wt*(1.94/no-1))}let Tr=l>0&&!W?Math.min(1,Math.hypot(tt.x-Ee.old.x,tt.z-Ee.old.z)/l*.9):0;Ee.speed=dr(Ee.speed,Tr,4,l),Ee.old.x=tt.x,Ee.old.z=tt.z,n.raft.set([tt.x,tt.y,tt.z,1],4*Se),n.lean.set([Ee.up.x,1,Ee.up.z,Ee.speed],4*Se),n.slap[Se]=l>0?xe(Se,v,Math.min(l,.034))*(Se?1:.6):0}n.near.run(n.sea,n.raft,n.lean,n.slap,W?0:l,R.wind/10);for(let Se of C){let Ee=f.get(Se);if(!Ee)continue;let _t=m.find((at,Pe)=>Pe>0&&at.g.visible&&at.g!==Ee.root.parent);if(va(Ee,nr.indexOf(Se),m[0].g.position,_t?.g,v,ae?Math.max(E,.5+.5*Math.sin(v*.13+nr.indexOf(Se))):E,de,ae,lt(2.72,Ce,ue)),de.f>0){let at=m.find(Pe=>Pe.rider===Ee.root);if(at){we.set(-at.gz,0,at.gx).applyQuaternion(I.copy(at.g.quaternion).invert());let Pe=we.length();Pe>1e-4&&Ee.root.quaternion.premultiply(_.setFromAxisAngle(we.divideScalar(Pe),-.2*Math.min(1.2,Pe)))}}}let Ge=m[0],ct=lt(.16,.055,ue)*(1-.75*Q),ge=we.copy(Ge.up).normalize();c.position.copy(Ge.g.position),c.position.y+=ae?1.06:.916,c.rotation.set(ht(lt(ae?-.15:-.302,ye,ue)+y-ct*ge.z,-1.47,1.46),z,-ct*ge.x,"YXZ");let St=je*je*(t.watching?.25:1);c.rotation.x+=St*.01*kt(v*1.6,11),c.rotation.z+=St*.022*kt(v*1.1,23),Ro(),c.updateProjectionMatrix(),c.updateMatrixWorld(),c.matrixWorldInverse.copy(c.matrixWorld).invert();let Fe=R,Bt;n.render(m,c,{sun:Fe.sun,mist:Fe.mist,rain:Math.min(1,Fe.rain+(Fe.snow>.02?0:.5*je)),snow:Fe.snow,glow:Fe.glow,depth:Fe.depth,sparkle:Math.min(1.4,Fe.sparkle),light:Fe.light,ripples:Fe.ripples*(1+.5*je),whitecaps:Fe.whitecaps,wind:Fe.wind*(1+1.1*je),island:n.land?Math.min(Fe.island,pr(A,0,1)):0,shore:Fe.shore,side:Fe.side,along:Fe.along,galaxy:Fe.galaxy,moon:Fe.moon,seat:+ae,fire:Fe.fire,blow:hr(),wr:Fe.wr,wg:Fe.wg,wb:Fe.wb,exposure:Oo(x)},ie%3600,l,Bt=rt(),V,t.reduced||Or?14:1),l>0&&Nt(Bt.flash,x.night),M++,W=Or=!1,t.reduced&&n.clouds&&!Ue&&(clearTimeout(me),me=window.setTimeout(()=>{w&&t.reduced&&(Ue=n.clouds.ready(),Xe(0))},120))}let vt=null,fo=null,xr={fire:0,firePan:0,fireNear:0,crash:[0,0],wash:[0,0],shore:0,height:0,wind:0,gale:0,rain:0,snow:0,night:0,land:0,ashore:!1,flash:0,quiet:1,volume:.7};function jo(){return P||t.filmPaused||t.reduced||document.hidden}function Ut(){!t.sound||!t.sounds||!w||jo()||(vt||(vt=new AudioContext({latencyHint:"playback"}),t.sounds().then(l=>{w&&(fo=l.sound(vt))},()=>{vt?.close(),vt=null})),vt.state==="suspended"&&vt.resume().catch(()=>{}))}function _o(){vt?.state==="running"&&vt.suspend().catch(()=>{})}function Nt(l,x){if(!fo||!t.sound||jo())return;let T=xr,V=R,$=c.position,Ae=Math.cos(z),ke=-Math.sin(z),ye=n.land&&V.island>.5?n.land:null;if(T.fire=T.shore=T.land=0,ye){let Ce=ye.hear($.x-9*Ae,$.z-9*ke,ie%3600),K=ye.hear($.x+9*Ae,$.z+9*ke,ie%3600);if(T.crash[0]=Ce[0],T.crash[1]=K[0],T.wash[0]=Ce[1],T.wash[1]=K[1],T.shore=Math.max(Ce[2],K[2])*A,T.land=ae?1:.75*T.shore,ae){let Re=ye.site.values.hearth,Ge=Re[0]-$.x,ct=Re[2]-$.z,ge=Math.hypot(Ge,Re[1]-$.y,ct);T.fire=Re[3]/2.4,T.firePan=.8*(Ge*Ae+ct*ke)/Math.max(.5,ge),T.fireNear=1.35/(1+.38*ge)}}T.height=n.sea.height,T.wind=V.wind,T.gale=je,T.rain=V.rain,T.snow=V.snow,T.night=x,T.ashore=ae,T.flash=l,T.quiet=t.watching?.4:1,T.volume=t.volume??.7,fo.tick(T)}let Je=1,yt=0,Tt=0,Ye=3500,Dt=0,Gt=!1,eo=null,mo=0;function Ur(){let{gl:l}=n;if(eo)return;eo=l.fenceSync(l.SYNC_GPU_COMMANDS_COMPLETE,0),l.flush();let x=performance.now();setTimeout(()=>{!w||!eo||(Gt=!document.hidden&&(performance.now()-x>1700||l.getSyncParameter(eo,l.SYNC_STATUS)!==l.SIGNALED),l.deleteSync(eo),eo=null)},300)}let Wo=[2,3,4,0],et=0,Ho=!1,Ct=null;function vr(l){let{gl:x}=n,T=x.getExtension("EXT_disjoint_timer_query_webgl2");if(!T){l();return}if(Ho=!0,Ct&&x.getQueryParameter(Ct,x.QUERY_RESULT_AVAILABLE)){let $=x.getQueryParameter(Ct,x.QUERY_RESULT)/1e6;$>.05&&!x.getParameter(T.GPU_DISJOINT_EXT)&&(et=et?et+($-et)*.2:$),x.deleteQuery(Ct),Ct=null}let V=!Ct&&M%5===0;V&&x.beginQuery(T.TIME_ELAPSED_EXT,Ct=x.createQuery());try{l()}finally{V&&x.endQuery(T.TIME_ELAPSED_EXT)}}let Y=()=>{let l=Math.max(1,r.clientWidth*r.clientHeight),x=Math.min(devicePixelRatio,2.5),T=Math.min(x,Math.sqrt((t.eco?921600:3686400)/l),2);return[T,t.eco?1:Math.max(1,Math.min(x,Math.sqrt(84e5/l))/T)]};function oe(){let l=Math.max(1,r.clientWidth),x=Math.max(1,r.clientHeight),[T,V]=Y();Je=Math.min(Je,V);let $=T*Je;c.aspect=l/x,n.setSize(Math.max(2,Math.round(l*$)),Math.max(2,Math.round(x*$)))}function nt(){oe(),Xe(0)}function st(l){if(l>900&&!Gt||performance.now()<Dt){mo=0;return}l=Math.min(l,900);let x=t.eco?46:24;mo=!t.eco&&l<=x?mo+1:0,yt=l>x?yt+l:Math.max(0,yt-l*.5),Tt=l<x*.76?Tt+l:0;let T=Wo.indexOf(n.fineness),V=n.clouds?.ready();if(yt>1200&&Ho&&et<12&&(yt=0),l>=900&&yt>1200&&(T<3||Je>.5))n.fineness=0,Je=Math.max(.5,Je*.7),yt=Tt=0,Ye=Math.min(4e4,Ye*3),oe();else if(yt>1200&&V&&T<3)n.fineness=Wo[T+1],yt=Tt=0,Ye=Math.min(4e4,Ye*1.7);else if(yt>1200&&Je>.5)Je=Math.max(.5,Je*.86),yt=Tt=0,Ye=Math.min(4e4,Ye*1.7),oe();else if(Tt>Ye&&Je<1)Je=Math.min(1,Je*(et&&et<6?2:1.2)),Tt=et=0,oe();else if(Tt>Ye&&T>0)n.fineness=Wo[et&&et<6?0:T-1],Tt=et=0,n.clouds?.reset();else if(Tt>Ye&&et&&et<8){let $=Math.min(Y()[1],Je*Math.sqrt(10/et));Tt=0,$>Je*1.05&&(Je=$,et=0,Ye*=1.5,Dt=performance.now()+1500,oe())}}function Ot(l){if(k=0,!(!w||P||t.reduced||document.hidden)){if(!b||l-b>=(t.eco?31:5)){try{let x=b?l-b:0;x&&st(x),vr(()=>Xe(Math.min(.075,x/1e3))),x>600&&Ur()}catch(x){t.onError?.(x),gr();return}b=l}k=requestAnimationFrame(Ot)}}function ut(){cancelAnimationFrame(k),b=mo=0,jo()||!t.sound?_o():vt&&Ut(),Oe&&!P&&!t.reduced&&w&&!document.hidden&&(k=requestAnimationFrame(Ot))}function to(l=45){if(Oe){W=D=q=!0,Xe(0);for(let x=40;x>0;x--)n.sea.run(ie-x*.2,.2,n.lace,t.eco||n.fineness<1?512:1024);for(let x=0;x<l;x++)v+=.033,ie+=.033,Gr();W=!0}}function Gr(){n.sea.run(ie,.033,n.lace,t.eco||n.fineness<1?512:1024);for(let l of m)if(l.g.visible){let x=l.g.position,T=x.y+.035*Math.sin(ie*3.1+l.index*2);n.raft.set([x.x,T,x.z,1],4*l.index),n.slap[l.index]=xe(l.index,v,.033)}n.near.run(n.sea,n.raft,n.lean,n.slap,.033,R.wind/10)}function oo(){t.reduced&&to()}function Xo(l){if(!w)return;(l.island||l.place==="beach")&&Ea(),(l.center!==void 0||l.watching!==void 0&&l.watching!==t.watching)&&(z=y=L=0);let x=De(l);l={...l,...pe};let T=l.eco!==void 0&&!!l.eco!==a,V=l.reduced!==void 0&&l.reduced!==t.reduced;if(l.floats&&(l={...l,floats:{...t.floats,...l.floats}}),Object.assign(t,l),T&&oe(),x){let{fire:$,galaxy:Ae,moon:ke}=N;N=Object.fromEntries(Object.entries({fire:$,galaxy:Ae,moon:ke}).filter(ye=>ye[1]!==void 0)),jr({...lr(pe),...N}),zn()}l.retry!==void 0&&p.clear(),(l.animals||l.resource||l.floats||l.retry!==void 0)&&ee(),l.floats&&t.onFloats?.({...t.floats}),$o.sync(t,Z,P,F),t.reduced&&(x||V||l.floats||l.animals)&&oo(),nt(),ut()}function zn(){t.onPreset?.(pe.preset),t.onScene?.(Be())}function Ea(){F&&(F=!1,B=!1)}let Or=!1,ro=0;function jr(l){let x=ro||l.seat!==Z.seat||l.shore!==Z.shore;Z=l,g=0,t.reduced||P?(R={...Z},ne=null,q=!0,Xe(0)):x?(clearTimeout(ro),Wr()):(ne={...R},S=0)}function Wr(){if(w){if(Z.seat&&!n.land){Ne(),ro=window.setTimeout(Wr,90);return}s.style.opacity="0",ro=window.setTimeout(()=>{ro=0,R={...Z},ne=null,A=1,q=Or=!0,s.style.opacity="1"},520)}}function yr(){z=y=L=0,Ro(),Xe(0)}let $o=za(e,{places:fe,times:Object.entries(sr).map(([l,[x]])=>[l,x]),weathers:ir},bn,{set:Xo,color:wn,picture:(l,x)=>Tn(l,x,112),riders:()=>C.filter(l=>l!=="frog"),choice:l=>ur(t.floats[l],gn[l]??"ring"),adjust(l,x){l==="home"?yr():l==="reset"?(N={},jr(lr(pe)),yr()):l==="sound"?(t.sound=!t.sound,t.sound?Ut():_o(),t.onSound?.(t.sound,t.volume??.7)):l==="volume"?(t.volume=x,t.onSound?.(!!t.sound,x)):l==="pause"?(P=!P,t.reduced=!1,ut()):(N[l]=Z[l]=x,R[l]=x,ne&&(ne[l]=x),H=2,(t.reduced||P)&&(q=["sun","azimuth","cover","towers","cirrus","mist","aurora","rain","spouts","spoutSize"].includes(l),Xe(0))),$o.sync(t,Z,P,F)}},!!t.skies);t.onScene?.(Be());function Tn(l,x=0,T=112){let V=h.get(l+":"+x);return V||(V=Ir(l,x),h.set(l+":"+x,V)),n.portrait(V,T)}let Lo=-1,br=0,wr=0,Hr=0,Mn=new Rr,En=new vo;function ka(l){let x=s.getBoundingClientRect();En.set((l.clientX-x.left)/x.width*2-1,1-(l.clientY-x.top)/x.height*2),Mn.setFromCamera(En,c);let{origin:T,direction:V}=Mn.ray;for(let ye of m)if(ye.index&&ye.g.visible){let Ce=we.copy(ye.g.position);Ce.y+=.35;let K=Ce.clone().sub(T).dot(V),Re=Ce.distanceTo(T.clone().addScaledVector(V,K));if(K>0&&Re<.72){ye.fall-=1,ye.roll.x+=V.x*1.8,ye.roll.y+=V.z*1.8,ye.spin+=(l.clientX-x.left<x.width/2?1:-1)*.9,n.near.splash(ye.g.position.x,ye.g.position.z,.9,-.05);return}}if(V.y>-.02||ae)return;let $=(m[0].g.position.y-T.y)/V.y,Ae=T.x+V.x*$,ke=T.z+V.z*$;$<16&&n.near.splash(Ae,ke,.16+.012*$,-.16)}function kn(l,x){z+=l,y=ht(y+x,-1.26,1.57),Ro(),k||Xe(0)}function Xr(l){L=ht(L+(l-1)*c.fov,-42,20),Ro(),k||Xe(0)}s.onpointerdown=l=>{!l.isPrimary||l.button||(s.focus({preventScroll:!0}),Lo=l.pointerId,Hr=0,s.setPointerCapture(Lo),br=l.clientX,wr=l.clientY)},s.onpointermove=l=>{if(Lo===l.pointerId){if(!(l.buttons&1)){Lo=-1;return}Hr+=Math.abs(l.clientX-br)+Math.abs(l.clientY-wr),kn((br-l.clientX)*.0025,(wr-l.clientY)*.0025),br=l.clientX,wr=l.clientY}},s.onpointerup=l=>{Lo===l.pointerId&&Hr<6&&!P&&!t.reduced&&ka(l)},s.onlostpointercapture=()=>{Lo=-1},s.ondblclick=yr,s.onwheel=l=>{l.ctrlKey||l.metaKey||!l.deltaY||(l.preventDefault(),Xr(Cn(l.deltaY)))},s.onkeydown=l=>{Bn(l,kn,Xr,yr)&&(l.preventDefault(),l.stopPropagation())};let Fn=new ResizeObserver(nt);function gr(){if(w){w=!1,clearTimeout(me),clearTimeout(ro),Fn.disconnect(),cancelAnimationFrame(k),document.removeEventListener("visibilitychange",ut),document.removeEventListener("pointerup",Ut,!0),document.removeEventListener("keydown",Ut,!0),fo?.dispose(),vt?.close().catch(()=>{});for(let l of f.values())Cr(l.root);$o.dispose(),f.clear();for(let l of h.values())l.geometry.dispose(),l.material.dispose();h.clear(),n.house?.dispose(),n.dispose(),e.remove()}}n.sky.aim(R);let Fa=performance.now();function Sn(){if(w)try{let l=d.values().next().value;if(l&&(d.delete(l),!h.has(l))){let[x,T]=ur(l,"ring");h.set(l,Ir(x,T))}if(!n.built(performance.now()-Fa<6e3)||d.size){me=window.setTimeout(Sn,16);return}Oe=!0,Dt=performance.now()+6e3,ee(),t.reduced&&to(20),Xe(0),s.style.opacity="1",Z.seat&&!t.reduced&&(R.seat=R.island=0,Wr()),ut()}catch(l){t.onError?.(l),gr()}}s.style.opacity="0",s.style.transition="opacity .5s";try{Ne(),oe(),ee(),$o.sync(t,Z,P,F),Fn.observe(r),Sn(),document.addEventListener("visibilitychange",ut),t.sounds&&(document.addEventListener("pointerup",Ut,!0),document.addEventListener("keydown",Ut,!0))}catch(l){throw gr(),l}return{canvas:s,set:Xo,zoomBy:Xr,dispose:gr,picture:Tn,inspect:()=>({frameCount:M,calmMix:Q,scene:Be(),skies:n.house?n.house.ready?n.house.share:0:null,land:A,spouts:Array.from(n.sky.spouts),built:Oe,fineness:n.fineness,sharp:!n.clouds||n.clouds.ready(),time:ie,level:n.sky.level,exposure:Oo(n.sky.light),approach:E,detail:Je,cost:et,blend:ne?S:1,floats:{...t.floats},sight:C.map(l=>f.has(l)?ya(f.get(l),m[0].g.position):null),draws:n.info.render.calls,triangles:Math.round(n.info.render.triangles),resources:{geometries:n.info.memory.geometries,textures:n.info.memory.textures},boats:m.filter(l=>l.g.visible).map(l=>[...l.g.position.toArray(),...we.copy(l.up).normalize().toArray(),l.error]),view:c.rotation.toArray(),state:{...R}}),advance(l,x,T=!1){Oe||(Oe=!0,ee(),s.style.opacity="1");for(let V=0;V<x;V++)T&&V<x-1?Sa(l/x):Xe(l/x)},tune(l,x){N[l]=Z[l]=R[l]=x,q=!0},look(l,x,T=0){z=l,y=x,L=T,Xe(0)}};function Sa(l){let x=n.render;n.render=(()=>{});try{Xe(l)}finally{n.render=x}}}export{yi as mountOcean};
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
